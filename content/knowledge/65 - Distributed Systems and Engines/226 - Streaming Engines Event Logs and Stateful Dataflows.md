---
title: 226 - Streaming Engines Event Logs and Stateful Dataflows
tags: [distributed-systems/streaming, systems/kafka, systems/flink, systems/event-log, systems/stream-processing]
aliases: [Streaming Engines and Event Logs, Kafka Redpanda and Flink Stateful Dataflows]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Streaming Engines, Event Logs và Stateful Dataflows

## 1. Mục tiêu, tiên quyết và phạm vi bằng chứng

Trong hệ thống tài chính, thị trường giao dịch và hạ tầng dữ liệu thời gian thực, dòng sự kiện (lệnh giao dịch, tick thị trường, biến động số dư, cảnh báo gian lận) liên tục chảy không có điểm kết thúc. Thay vì chờ gom theo lô cuối ngày (batch ETL), kiến trúc hiện đại đặt **Distributed Append-Only Event Log** làm xương sống truyền thông và phục hồi, kết hợp với **Stateful Stream Processing Engine** để tính toán cửa sổ thời gian, phát hiện bất thường và tổng hợp trạng thái với độ trễ thấp và khả năng khôi phục nhất quán sau sự cố.

- **Tiên quyết:** Đọc trước [[220 - Distributed Systems and Engines Hub]], [[221 - Time Clocks Ordering and Impossibility Results]], [[223 - Consensus Replication and State Machine Engines]], [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]] và [[225 - Distributed Transactions Sharding and Partitioning Engines]].
- **Liên kết thực hành tài chính & replay:** Đối chiếu với [[114 - Reliable Financial APIs and Events]], [[75 - State Management and Snapshotting]] và [[77 - Deterministic Replay and Test Harness]].
- **Phạm vi nguồn:** [S181] cho kiến trúc log phân vùng, giao thức nhân bản ISR, zero-copy và đảm bảo độ bền kiểu Apache Kafka; [S182] cho mô hình xử lý dòng có trạng thái, Event-Time Watermarks và Asynchronous Barrier Snapshotting kiểu Apache Flink. Các bảng trạng thái phân tích và ví dụ cửa sổ thời gian/checkpoint là mô hình tổng hợp (synthetic/analytical), được kiểm chứng bằng Python — không phải số liệu benchmark thực nghiệm của cụm sản xuất. Xem [[140 - Verified Source Register]].

---

## 2. Kiến trúc Log-Centric (Kafka / Redpanda) [S181]

### 2.1 Append-Only Partitioned Log và Vật lý Zero-Copy

Khác với hàng đợi thông điệp cổ điển (message queue xóa bản ghi ngay khi consumer đọc xong), một **Event Log phân tán** như Kafka hay Redpanda lưu trữ các sự kiện theo từng **Topic** chia thành nhiều **Partition** độc lập [S181]:
- Mỗi **Partition** là một chuỗi bản ghi **bất biến, chỉ nối đuôi (append-only)** được gán một số nguyên tăng đơn điệu gọi là **Offset** ($0, 1, 2, \dots$). Thứ tự tổng (total order) chỉ được đảm bảo **trong phạm vi một partition**, không đảm bảo giữa các partition khác nhau.
- Consumer tự giữ con trỏ `offset` của riêng mình: nhiều consumer group độc lập (ví dụ dịch vụ risk, kho dữ liệu, hệ thống audit) có thể cùng đọc lại lịch sử từ bất kỳ offset nào mà không xóa dữ liệu của nhau.
- **Tối ưu đường dẫn dữ liệu (Data Path Physics):**
  - **Kafka (OS Page Cache + Zero-Copy `sendfile`):** Thay vì cấp phát bộ đệm khổng lồ trong JVM Heap (dễ kích hoạt GC pause), Kafka ghi thẳng vào OS Page Cache và dùng lời gọi hệ thống **`sendfile()`** (Linux) đẩy trực tiếp byte từ Page Cache sang NIC socket buffer qua DMA — loại bỏ 2 lần sao chép qua user-space và giảm context switch [S181].
  - **Redpanda (Thread-per-Core + Direct I/O):** Tương thích giao thức Kafka nhưng viết bằng C++ (Seastar), dùng `O_DIRECT` + `io_uring`/AIO và mô hình share-nothing pinned-core để tránh tranh chấp khóa nhân Linux và biến động tail latency của OS Page Cache (liên hệ cơ chế `O_DIRECT` tại [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]] và [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]]).
  - **Tiered Storage:** Tách tầng lưu trữ nóng (NVMe cục bộ cho dữ liệu mới vài giờ/ngày) khỏi tầng lưu trữ lạnh giá rẻ trên Object Storage (S3/GCS), cho phép giữ lịch sử log vô hạn và mở rộng broker mà không phải sao chép hàng terabyte dữ liệu cũ khi rebalance.

### 2.2 Giao thức Nhân bản ISR, `acks` và Bất biến Độ bền

Mỗi Partition có $N$ bản sao (replicas): $1$ **Leader** nhận mọi yêu cầu ghi (và thường cả đọc) và $N - 1$ **Followers** liên tục kéo (pull/fetch) dữ liệu từ Leader [S181]:
- **ISR (In-Sync Replicas):** Tập con các replica đang theo kịp Leader trong ngưỡng độ trễ/nhịp tim cho phép (`replica.lag.time.max.ms`). Một Follower bị chậm quá ngưỡng sẽ bị loại khỏi ISR; khi bắt kịp lại sẽ được nạp vào ISR.
- **Ba chế độ xác nhận của Producer (`acks`):**
  - `acks=0`: Bắn và quên (fire-and-forget); mất dữ liệu ngay nếu gói tin rớt mạng hoặc broker đang khởi động lại.
  - `acks=1`: Leader chỉ ghi vào log cục bộ của chính nó rồi trả ACK ngay **trước khi** Follower kịp nhân bản. Nếu Leader chết ngay sau khi trả ACK, bản ghi **mất vĩnh viễn** khi Follower lên làm Leader mới!
  - `acks=all` (hoặc `acks=-1`): Leader chỉ trả ACK khi **tất cả** replica hiện nằm trong **ISR** đã xác nhận ghi bản ghi đó [S181].

**Bất biến độ bền vàng (Durability Invariant):**
Chỉ đặt `acks=all` thôi là **CHƯA ĐỦ**! Nếu $2$ Follower chết và ISR thu hẹp chỉ còn đúng $1$ mình Leader, thì `acks=all` suy biến thành `acks=1`! Để thực sự bảo toàn dữ liệu trước lỗi mất đĩa đơn lẻ, bắt buộc phải cấu hình đồng thời bộ ba:
1. Hệ số nhân bản $N = 3$ (`replication.factor = 3`).
2. `acks = all` phía Producer.
3. `min.insync.replicas = 2` và `unclean.leader.election.enable = false` phía Broker/Topic.

### 2.3 Ví dụ phân tích (Analytical Matrix — đã kiểm chứng logic): Độ bền và Tính sẵn sàng với $N = 3$, `min.insync.replicas = 2`, `acks = all`, `unclean.leader.election = false`

| Số broker hỏng ($f$) | Kích thước ISR còn lại | Ghi (`acks=all`) có thành công không? | Đọc từ Leader có hoạt động không? | Dữ liệu đã ACK có thể bị mất không? | Phân tích CAP / Trade-off |
|---|---|---|---|---|---|
| `f = 0` | `3` | **Có** (chờ cả 3 replica trong ISR xác nhận) | **Có** | **Không** | Trạng thái khỏe mạnh bình thường |
| `f = 1` | `2` | **Có** (còn đủ `2 >= min.insync.replicas`) | **Có** (nếu Leader cũ chết, 1 trong 2 replica trong ISR lên làm Leader mới) | **Không** (mọi bản ghi đã ACK nằm trên ít nhất 2 đĩa độc lập) | Chịu lỗi 1 broker hoàn toàn không mất dữ liệu, không gián đoạn |
| `f = 2` | `1` | **KHÔNG** — Broker trả lỗi `NotEnoughReplicasException` (từ chối ghi!) | **Có** (nếu 1 replica sống sót thuộc ISR cuối cùng và lên làm Leader, consumer vẫn đọc được dữ liệu đã commit) | **Không** (miễn `unclean.leader.election = false`, không bầu replica lạc hậu lên ghi đè lịch sử) | **Ưu tiên Consistency/Durability (CP):** Chủ động từ chối ghi mới thay vì chấp nhận ghi đơn lẻ dễ mất dữ liệu |
| `f = 3` | `0` | **KHÔNG** | **KHÔNG** | Phục thuộc khả năng phục hồi đĩa vật lý của ít nhất 1 replica từng nằm trong ISR cuối | Ngừng toàn bộ phân vùng |

**Cảnh báo cấu hình sai chết người:** Nếu bật `unclean.leader.election.enable = true` khi $f = 2$ và replica duy nhất còn sống **không nằm trong ISR**, cụm sẽ bầu replica lạc hậu lên làm Leader mới để cứu tính sẵn sàng (Availability) — dẫn đến **mất trắng mọi bản ghi đã từng trả `acks=all`** và gây hiện tượng offset quay ngược (log divergence) phá hỏng toàn bộ consumer hạ nguồn!

### 2.4 High Watermark, Leader Epoch và KRaft

- **High Watermark (HW):** Là offset cao nhất đã được **toàn bộ ISR** nhân bản thành công. Consumer **chỉ được phép đọc các bản ghi có `offset < HW`**, nhằm tránh đọc phải dữ liệu chưa nhân bản có thể biến mất nếu Leader đột ngột sập [S181].
- **Lỗ hổng Log Truncation khi chỉ dùng High Watermark và vai trò của Leader Epoch:**
  - Trong các phiên bản Kafka cũ, Follower chỉ cập nhật HW trong vòng fetch **kế tiếp** (trễ 1 RTT so với bản ghi vừa append). Nếu Follower vừa ghi offset $10$, chưa kịp nhận HW $= 10$ mới từ Leader thì crash và khởi động lại, Follower sẽ tự **cắt đuôi log (truncate)** về HW cũ (ví dụ offset $9$). Nếu đúng lúc đó Leader cũ chết và Follower vừa bị cắt đuôi kia lên làm Leader, **bản ghi đã commit ở offset $10$ bị xóa mất**, hoặc hai replica sau failover giữ hai bản ghi khác nhau tại cùng offset $10$!
  - **Giải pháp — Leader Epoch (KIP-101):** Mỗi lần bầu Leader mới, controller tăng số nguyên đơn điệu `leader_epoch` (tương tự `term` trong Raft, xem [[223 - Consensus Replication and State Machine Engines]]). Mỗi replica lưu ánh xạ `(leader_epoch -> start_offset)`. Khi Follower phục hồi, nó hỏi Leader hiện tại `OffsetsForLeaderEpoch` để cắt log chính xác tại điểm phân kỳ của epoch cũ thay vì dựa mù quáng vào HW cục bộ đã cũ — triệt tiêu hoàn toàn hai lỗi mất dữ liệu và phân kỳ log.
- **KRaft thay thế ZooKeeper:** Kiến trúc Kafka cổ điển phụ thuộc ZooKeeper bên ngoài cho bầu chọn Controller và lưu metadata cụm (tạo ra hai hệ thống phân tán tách biệt, giới hạn số partition khi failover vì Controller phải tải lại hàng trăm nghìn znodes). **KRaft (Kafka Raft Metadata Mode)** nhúng thẳng một nhóm đồng thuận Raft nội bộ quản lý một topic metadata `__cluster_metadata` dạng event log, rút ngắn thời gian chuyển đổi Controller và đơn giản hóa mô hình vận hành.

---

## 3. Ngữ nghĩa Giao nhận (Delivery Semantics) và Sự thật về "Exactly-Once"

### 3.1 Vì sao "Exactly-Once Delivery qua mạng" là bất khả thi vật lý

Từ bài toán Hai Vị Tướng (Two Generals Problem — xem [[221 - Time Clocks Ordering and Impossibility Results]]), trên một mạng không đáng tin cậy có thể rơi gói hoặc trì hoãn tùy ý:
- Producer gửi tin nhắn $M$ tới Broker; Broker ghi thành công $M$ rồi gửi `ACK` về; gói `ACK` bị rơi trên đường mạng.
- Producer không thể phân biệt hai thế giới: (1) Broker chưa từng nhận $M$, hay (2) Broker đã ghi $M$ nhưng `ACK` bị mất.
  - Nếu Producer **không gửi lại**: ta rơi vào **At-Most-Once** (không bao giờ trùng, nhưng có thể mất dữ liệu).
  - Nếu Producer **gửi lại**: Broker nhận $M$ hai lần $\implies$ **At-Least-Once** (không mất dữ liệu, nhưng có thể trùng lặp).

Do đó, **chính xác 1 lần ở tầng truyền tải gói tin là bất khả thi**. Điều mà các hệ thống hiện đại (như Kafka EOS hay Flink end-to-end EOS) thực sự đạt được là **Effectively-Once State Transitions** (Chuyển đổi trạng thái tương đương đúng 1 lần): gói tin vẫn truyền At-Least-Once nhưng trạng thái cuối cùng tại đích **chỉ phản ánh tác động đúng 1 lần duy nhất**!

### 3.2 Ba mảnh ghép bắt buộc cho Effectively-Once

1. **Idempotent Producer (`enable.idempotence = true`):** Broker cấp cho mỗi Producer một `Producer ID (PID)` và Producer gắn `sequence_number` tăng dần ($0, 1, 2, \dots$) cho mỗi batch gửi tới từng partition [S181]. Broker theo dõi `last_seq` của từng PID: nếu nhận lại batch có `seq <= last_seq`, Broker biết đây là gói gửi lại do mất ACK nên **âm thầm bỏ qua không ghi trùng** và trả lại ACK thành công.
2. **Transactional Coordinator (Atomic Read-Process-Write trong Kafka):** Khi một ứng dụng stream đọc từ Topic A, tính toán rồi ghi sang Topic B và cập nhật consumer offset vào `__consumer_offsets`, Kafka chạy một giao thức **2PC nội bộ** (dùng Transaction Coordinator + Transaction Log + control marker `COMMIT`/`ABORT` chèn thẳng vào log các partition đích). Consumer ở chế độ `isolation.level = read_committed` sẽ bỏ qua mọi bản ghi thuộc giao dịch đã bị `ABORT` hoặc chưa hoàn tất.
3. **Idempotent Downstream Sink (khi thoát khỏi biên giới Kafka):** Ngay khi kết quả đi ra hệ thống bên ngoài (PostgreSQL, Redis, API ngân hàng), giao dịch nội bộ Kafka **không bảo vệ được ranh giới ngoài**! Bạn buộc phải chọn một trong hai:
   - Ghi dữ liệu **và** `(topic, partition, offset)` cuối cùng vào đích trong **cùng một ACID transaction cục bộ** (hoặc upsert theo khóa idempotency nghiệp vụ duy nhất, xem [[114 - Reliable Financial APIs and Events]]).
   - Hoặc sử dụng giao thức **Two-Phase Commit Sink** (như Flink `TwoPhaseCommitSinkFunction` với hệ đích hỗ trợ giao dịch chuẩn bị trước), đồng thời lưu ý cửa sổ timeout của 2PC.

---

## 4. Stateful Stream Processing (Apache Flink) [S182]

Một Event Log chỉ lưu chuỗi sự kiện thô; để tính trung bình trượt giá khớp lệnh, phát hiện rửa tiền theo cửa sổ 5 phút, hoặc nối hai dòng sự kiện (stream-stream join) trên hàng triệu sự kiện mỗi giây mà không mất trạng thái khi worker crash, ta cần một **Stateful Stream Processing Engine** như Apache Flink [S182].

### 4.1 Ba trục thời gian: Event-Time, Ingestion-Time và Processing-Time

| Trục thời gian | Định nghĩa | Ưu điểm | Failure Mode khi chọn sai |
|---|---|---|---|
| **Processing-Time** | Đồng hồ tường (wall clock) của máy worker tại thời điểm xử lý bản ghi | Độ trễ nhỏ nhất, không cần chờ dữ liệu trễ, không cần watermark | **Không tất định (Non-deterministic):** Replay lại cùng file log lịch sử cho ra kết quả khác hoàn toàn; một đợt nghẽn mạng làm các sự kiện của 10 phút trước bị đổ dồn vào cửa sổ phút hiện tại |
| **Ingestion-Time** | Thời điểm sự kiện đi vào nguồn (source operator / broker) | Ổn định hơn processing-time trước hiện tượng chậm giữa các operator nội bộ | Vẫn sai lệch nếu thiết bị/sàn phát sự kiện bị rớt mạng từ trước khi đẩy lên broker |
| **Event-Time** | Timestamp gốc do nguồn sinh sự kiện đóng dấu lúc sự kiện thực sự xảy ra [S182] | **Tất định tuyệt đối** khi replay lại lịch sử; phản ánh đúng thực tế nghiệp vụ bất chấp độ trễ mạng hay backpressure | Phải đối mặt với **dữ liệu đến sai thứ tự (out-of-order)** và không bao giờ biết chắc 100% liệu còn sự kiện cũ nào đang kẹt trên mạng hay không |

### 4.2 Watermarks: Heuristic Đánh đổi Giữa Độ trễ và Tính Đầy đủ

Vì dòng sự kiện Event-Time có thể đến đảo lộn thứ tự, engine không thể chờ vô hạn mới đóng một cửa sổ `[10:00, 10:01)`. **Watermark $WM(t)$** là một bản ghi siêu dữ liệu đặc biệt chảy cùng dòng dữ liệu mang phát biểu: *"Hệ thống ước lượng rằng không còn sự kiện nào có $\text{event\_time} \le t$ sẽ đến nữa (ngoại trừ dữ liệu quá trễ — late data)"* [S182].
- Chiến lược phổ biến nhất là **Bounded-Out-Of-Orderness Watermark**:
  $$WM(t) = \max_{\text{đã thấy}}(\text{event\_time}) - D$$
  trong đó $D$ là độ trễ lệch thứ tự tối đa cho phép (ví dụ $D = 10\text{ s}$).
- **Đánh đổi cốt lõi (Latency vs Completeness):**
  - Chọn $D$ nhỏ $\implies$ cửa sổ kích hoạt nhanh (độ trễ thấp), nhưng nhiều sự kiện đến hơi trễ bị xếp vào **late data** làm kết quả ban đầu kém đầy đủ.
  - Chọn $D$ lớn $\implies$ kết quả đầy đủ hơn, nhưng độ trễ đầu ra và kích thước trạng thái cửa sổ giữ trong RAM/RocksDB tăng tương ứng.
- **Xử lý Late Data sau khi Watermark vượt mốc đóng cửa sổ:**
  1. **Drop (mặc định):** Bỏ qua sự kiện đến sau mốc watermark.
  2. **Allowed Lateness ($A$):** Giữ trạng thái cửa sổ sống thêm một khoảng $A$ sau khi cửa sổ kích hoạt lần đầu; mỗi sự kiện đến trễ trong vùng $[W_{\text{end}}, W_{\text{end}} + A)$ sẽ cập nhật lại trạng thái và phát ra **bản ghi cập nhật điều chỉnh (retraction / updated firing)**.
  3. **Side Output:** Sau khi $WM \ge W_{\text{end}} + A$, trạng thái cửa sổ bị xóa để tránh rò rỉ bộ nhớ (OOM); các sự kiện quá trễ hơn nữa được chuyển hướng sang một luồng riêng (**Side Output**) để ghi vào kho kiểm toán hoặc kích hoạt quy trình đối soát/điều chỉnh kế toán (xem [[113 - Ledger Design and Invariants]]).

**Ví dụ chạy tay (Synthetic Trace — đã kiểm chứng Python):** Cửa sổ nhảy (Tumbling Window) $[0\text{ s}, 60\text{ s})$ với $D = 10\text{ s}$ và Allowed Lateness $A = 30\text{ s}$ (cửa sổ kích hoạt lần đầu khi $WM \ge 60\text{ s}$, xóa trạng thái khi $WM \ge 60 + 30 = 90\text{ s}$):

| Sự kiện | `event_time` | `processing_time` | $\max(\text{et})$ tích lũy | Watermark $WM = \max(\text{et}) - 10\text{ s}$ | Hành động đối với cửa sổ $[0\text{ s}, 60\text{ s})$ |
|---|---|---|---|---|---|
| `e1` | `12 s` | `13 s` | `12 s` | `2 s` | Tích lũy vào trạng thái cửa sổ $[0, 60)$ |
| `e2` | `55 s` | `57 s` | `55 s` | `45 s` | Tích lũy vào trạng thái cửa sổ $[0, 60)$ |
| `e3` | `72 s` | `74 s` | `72 s` | `62 s` | $WM = 62\text{ s} \ge 60\text{ s} \implies$ **Kích hoạt phát kết quả đầu tiên** của $[0, 60)$ (`e3` vào cửa sổ $[60, 120)$) |
| `e4` | `48 s` | `76 s` | `72 s` | `62 s` | Đến trễ nhưng $WM = 62\text{ s} < 90\text{ s}$ (trong Allowed Lateness) $\implies$ **Cập nhật trạng thái và phát lại kết quả điều chỉnh** |
| `e5` | `102 s` | `104 s` | `102 s` | `92 s` | $WM = 92\text{ s} \ge 90\text{ s} \implies$ **Xóa (purge) hoàn toàn trạng thái** cửa sổ $[0, 60)$ |
| `e6` | `51 s` | `106 s` | `102 s` | `92 s` | Quá hạn Allowed Lateness $\implies$ **Chuyển sang Side Output** (không tính lại cửa sổ đã xóa) |

- **Bẫy vận hành Watermark — Idle Partition Problem:** Khi một operator nhận dữ liệu từ nhiều partition Kafka, watermark tổng của operator là $\min_i WM_i$ (lấy theo kênh chậm nhất). Nếu **chỉ 1 partition bị rỗng không có sự kiện mới**, $WM$ của partition đó đứng im vĩnh viễn, kéo toàn bộ pipeline đóng băng không bao giờ đóng cửa sổ! Giải pháp bắt buộc: cấu hình **idle source detection (`withIdleness`)** để tạm loại partition rỗng khỏi phép `min`.

### 4.3 Chandy–Lamport & Asynchronous Barrier Snapshotting (ABS) [S182]

Làm sao chụp một **ảnh cắt toàn cục nhất quán (Consistent Global Snapshot)** của hàng trăm operator đang xử lý song song hàng triệu sự kiện/giây **mà không phải dừng toàn bộ hệ thống (stop-the-world)**? Flink hiện thực hóa một biến thể của thuật toán **Chandy–Lamport** tối ưu cho đồ thị có hướng không chu trình (DAG), gọi là **Asynchronous Barrier Snapshotting (ABS)** [S182]:

1. **Tiêm Checkpoint Barrier:** JobManager định kỳ yêu cầu các Source operator chèn một dấu mốc đặc biệt gọi là **Checkpoint Barrier $n$** vào đúng dòng dữ liệu FIFO (đồng thời ghi lại offset nguồn tương ứng). Barrier $n$ chia rành mạch dòng sự kiện thành phần **trước snapshot $n$** và phần **sau snapshot $n$**.
2. **Lan truyền và Alignment (Aligned Checkpoints):**
   - Với operator có nhiều kênh đầu vào (ví dụ `keyBy` / `join`), khi barrier $n$ đến sớm trên kênh $A$ nhưng chưa đến trên kênh $B$, ở chế độ **Aligned Checkpoint**, operator **tạm chặn đọc từ kênh $A$** (đệm dữ liệu sau barrier $n$ của kênh $A$ vào bộ nhớ) và chỉ tiếp tục xử lý kênh $B$ cho tới khi barrier $n$ đến đủ trên **tất cả** các kênh đầu vào (**Barrier Alignment**).
   - Ngay khi căn hàng xong, operator phát nhanh snapshot trạng thái cục bộ (từ RocksDB/Heap state backend) bất đồng bộ xuống bộ lưu trữ bền vững (S3/HDFS), rồi đẩy tiếp barrier $n$ xuống các operator hạ nguồn.
3. **Bệnh lý dưới Backpressure và Unaligned Checkpoints:**
   - Khi hạ nguồn bị chậm, áp lực ngược (**Backpressure**) làm các bộ đệm mạng giữa các operator chứa đầy hàng trăm megabyte sự kiện. Vì barrier $n$ phải xếp hàng đi tuần tự sau toàn bộ dữ liệu đang ứ đọng (FIFO), thời gian **Barrier Alignment** có thể kéo dài hàng chục giây đến hàng phút $\implies$ checkpoint timeout liên tục!
   - **Unaligned Checkpoints** giải quyết triệt để điều này theo đúng tinh thần nguyên thủy của Chandy–Lamport: ngay khi barrier $n$ chạm vào **kênh đầu vào đầu tiên**, operator cho barrier $n$ **nhảy cóc (overtake)** lên đầu bộ đệm đầu ra để đẩy ngay xuống hạ nguồn, đồng thời **lưu luôn toàn bộ các bản ghi đang nằm trên đường ống (in-flight buffers)** giữa vị trí cũ của barrier và các kênh chưa tới vào chung với file checkpoint!

**Ví dụ tính toán (Synthetic Analytical — đã kiểm chứng Python): Đánh đổi Aligned vs Unaligned Checkpoint dưới Backpressure:**
Giả sử một stage xử lý có tổng thông lượng đường ống $50\text{ MB/s}$ đang chịu backpressure khiến thời gian chờ barrier chạy xuyên hàng đợi (alignment delay) là $4\text{ s}$:
- Với **Aligned Checkpoint**: operator bị đình trệ căn hàng mất `4 s` (tăng đột biến tail latency và nguy cơ timeout nếu chuỗi gồm nhiều stage nối tiếp), nhưng kích thước file checkpoint không chứa dữ liệu in-flight.
- Với **Unaligned Checkpoint**: thời gian căn hàng giảm xuống gần tức thời, đổi lại kích thước file checkpoint phải lưu thêm phần dữ liệu đang bay trong mạng là $50\text{ MB/s} \times 4\text{ s} = \mathbf{200\text{ MB}}$ cho mỗi checkpoint, tăng dung lượng I/O ghi xuống Object Storage.

### 4.4 Lan truyền Backpressure bằng Credit-Based Flow Control

Để tránh một producer/source nhanh làm tràn RAM (OOM) của operator chậm phía sau, Flink sử dụng **Credit-Based Flow Control** ở tầng vận chuyển mạng (giữa các TaskManager):
- Mỗi kênh đầu vào tại hạ nguồn thông báo số lượng buffer rỗng khả dụng (**credits**) ngược về thượng nguồn.
- Thượng nguồn chỉ được phép gửi dữ liệu khi còn credit > 0. Khi hạ nguồn xử lý chậm (ví dụ do compaction stall của RocksDB state backend hoặc gọi DB ngoài chậm), credit về `0` $\implies$ bộ đệm đầu ra của thượng nguồn đầy dần $\implies$ áp lực ngược lan truyền nhịp nhàng ngược về tận Source operator làm chậm tốc độ `poll()` từ Kafka mà không gây rớt gói hay tràn bộ nhớ!

---

## 5. Failure Modes trọng yếu và Biện pháp Phòng thủ

| Failure Mode | Cơ chế gốc | Hệ quả nghiệp vụ | Biện pháp phòng thủ |
|---|---|---|---|
| **Mất dữ liệu dù cấu hình `acks=all`** | Quên đặt `min.insync.replicas=2` hoặc bật `unclean.leader.election=true` [S181] | ISR co về 1 hoặc replica cũ lên làm Leader $\implies$ mất bản ghi giao dịch đã ACK | Khóa cứng bộ ba `N=3`, `acks=all`, `min.insync.replicas=2`, `unclean.leader.election=false` |
| **Duplicate Side Effects tại Sink** | Tin vào marketing "Kafka/Flink Exactly-Once" cho webhook hoặc lệnh chuyển tiền ngân hàng | Chạy lại checkpoint sau crash gửi lệnh chuyển tiền **2 lần** | Thiết kế đích hỗ trợ **Idempotency Key** bền vững hoặc ghi state + offset trong 1 giao dịch cục bộ (xem [[114 - Reliable Financial APIs and Events]]) |
| **Watermark đóng băng (Idle Partition)** | Một partition Kafka không có traffic nên $\min_i WM_i$ đứng im | Cửa sổ không bao giờ kích hoạt; trạng thái tích tụ vô hạn dẫn tới OOM | Bật `Idle Source Detection` và giám sát metric `currentInputWatermark` theo từng subtask |
| **Checkpoint Timeout Loop dưới Backpressure** | Aligned Checkpoint bị kẹt sau hàng đợi backpressure lớn | Mọi checkpoint liên tục hết hạn; nếu crash phải replay từ snapshot rất cũ gây sóng trễ kép | Xử lý nút thắt gốc (data skew / state backend I/O), bật **Unaligned Checkpoints** khi cần ổn định phục hồi [S182] |
| **Data Skew (Hot Key trong `keyBy`)** | Một mã chứng khoán/tài khoản chiếm 70% lưu lượng dồn vào 1 subtask duy nhất | 1 CPU 100% gây backpressure ngược toàn DAG trong khi 31 subtask khác rảnh rỗi | Local pre-aggregation (2-phase aggregation với salt key) trước khi gộp cuối cùng |

---

## 6. Thang năng lực L0–L4 (Competency Ladder)

- **L0 (Nền tảng):** Phân biệt được Event Log (offset-based, bất biến) với Message Queue truyền thống; giải thích được sự khác nhau giữa `acks=0`, `acks=1`, `acks=all` và ba trục thời gian (Event/Ingestion/Processing-Time).
- **L1 (Thực hành cơ bản):** Xây dựng được bảng độ bền/sẵn sàng cho cụm Kafka $N=3$, cấu hình đúng bộ ba bất biến ISR [S181], và tính tay được sự tiến triển của Watermark cùng ngưỡng Allowed Lateness trên chuỗi sự kiện có dữ liệu đến trễ.
- **L2 (Kỹ sư hệ thống):** Giải thích được vì sao "exactly-once delivery" trên mạng bất khả thi, phân biệt Idempotent Producer vs Transactional Producer vs Idempotent Sink, và giải thích cách Leader Epoch ngăn lỗi cắt log của High Watermark.
- **L3 (Kỹ sư Senior / Specialist):** Chẩn đoán được nút thắt Backpressure, Idle Partition Watermark, Hot-Key Skew trong Flink; phân tích đánh đổi giữa Aligned vs Unaligned Checkpoints [S182] và tuning RocksDB state backend (liên hệ [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]]).
- **L4 (Principal / Kiến trúc sư Streaming):** Thiết kế kiến trúc End-to-End Deterministic Replay & Stateful Streaming kết nối Event Log, Ledger bất biến và hệ thống kiểm toán tài chính có thể chứng minh tính tương đương khi tái dựng lịch sử (xem [[77 - Deterministic Replay and Test Harness]] và [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo kết hợp mô phỏng Event-Time Watermark và gói đến trễ.*

```mermaid
flowchart LR
    Prod["Producers"] --> Log["Partitioned Append-Only Log"]
    Log --> Cons["Stateful Operators"]
    Cons --> WM["Watermark (Event Time)"]
    WM --> Win["Window Emit / Late Drop"]
    Cons --> CP["ABS / Chandy-Lamport Checkpoint"]
```

![Hình tham khảo kết hợp mô phỏng Event-Time Watermark và gói đến trễ.](../assets/figures/16_lsm_bloom_and_tail_fanout.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`stream-watermark`)](../docs/visual-lab/index.html#sim=stream-watermark)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Tự kiểm tra người học (Learner Self-Checks)

1. Trong Kafka với $N=3$, `acks=all`, `min.insync.replicas=2` và `unclean.leader.election=false`, vì sao khi $2$ broker chết cùng lúc hệ thống **từ chối nhận ghi mới** nhưng vẫn có thể cho phép đọc từ broker còn lại (nếu nó nằm trong ISR cuối)?
2. Hãy mô tả kịch bản cụ thể khiến cơ chế **High Watermark** đơn thuần (không có Leader Epoch) dẫn đến mất bản ghi đã commit hoặc log divergence sau khi Leader và Follower lần lượt restart [S181].
3. Một nhóm kỹ sư dùng Flink đọc lệnh thanh toán từ Kafka, tính phí rồi gọi REST API của ngân hàng đối tác. Họ bật `enable.idempotence=true` trên Kafka và bật Flink Checkpoint ở chế độ `EXACTLY_ONCE`. Liệu lệnh gọi REST API sang ngân hàng đã đảm bảo không bao giờ bị gọi trùng chưa? Vì sao?
4. Vì sao trong một DAG có nhiều partition đầu vào, chỉ cần **1 partition không có dữ liệu mới** là toàn bộ các cửa sổ Event-Time có thể ngừng đóng vĩnh viễn?
5. So sánh trực tiếp **Aligned Checkpoint** và **Unaligned Checkpoint** trong Apache Flink [S182]: trong tình huống nào Unaligned Checkpoint cứu sống hệ thống, và chi phí ẩn của nó là gì?

---

## 8. Từ khóa tra cứu (Search Keywords) và bước tiếp

- **Search Keywords:** `Apache Kafka partitioned log ISR min.insync.replicas unclean.leader.election`, `Kafka High Watermark Leader Epoch KIP-101 log truncation`, `Kafka KRaft Raft metadata zero-copy sendfile tiered storage Redpanda`, `Effectively-once semantics idempotent producer PID sequence transactional 2PC`, `Apache Flink Event-Time Processing-Time Bounded-Out-Of-Orderness Watermark Allowed Lateness Side Output`, `Chandy-Lamport Asynchronous Barrier Snapshotting Aligned vs Unaligned Checkpoints`, `Flink credit-based flow control backpressure idle source watermark`.
- **Đọc tiếp:** [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]], [[225 - Distributed Transactions Sharding and Partitioning Engines]], [[174 - Operational Resilience Platforms and Third Party Risk]].
- **Thực hành & Kiểm tra:** [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]].
