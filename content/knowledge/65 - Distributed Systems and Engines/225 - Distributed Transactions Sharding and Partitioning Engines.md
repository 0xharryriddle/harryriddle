---
title: 225 - Distributed Transactions Sharding and Partitioning Engines
tags: [distributed-systems/transactions, systems/2pc, systems/sharding, systems/consistent-hashing, systems/spanner]
aliases: [Distributed Transactions and Sharding, 2PC Spanner FoundationDB Calvin and Partitioning]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Distributed Transactions, Sharding và Partitioning Engines

## 1. Mục tiêu, tiên quyết và phạm vi bằng chứng

Khi một cơ sở dữ liệu vượt quá sức chứa lưu trữ, băng thông ghi hoặc phạm vi địa lý của một máy đơn (hay một nhóm nhân bản đơn lẻ), ta buộc phải **phân mảnh dữ liệu (sharding / partitioning)** sang nhiều phân vùng độc lập. Ngay khi một thao tác nghiệp vụ (ví dụ chuyển tiền giữa hai tài khoản nằm trên hai shard khác nhau) chạm vào nhiều phân vùng, bài toán **giao dịch phân tán (distributed transactions)** lập tức xuất hiện: làm sao đảm bảo **tính nguyên tử (Atomic Commit)** và **cô lập chặt (Serializability / Strict Serializability)** trước lỗi mạng, phân vùng mạng và sập máy đồng thời?

- **Tiên quyết:** Đọc trước [[220 - Distributed Systems and Engines Hub]], [[221 - Time Clocks Ordering and Impossibility Results]], [[222 - Consistency Models Linearizability and Isolation Levels]], [[223 - Consensus Replication and State Machine Engines]] và [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]].
- **Liên kết thực hành tài chính:** Đối chiếu mô hình bút toán đa tài khoản và giao dịch hai pha tài chính tại [[113 - Ledger Design and Invariants]] và [[114 - Reliable Financial APIs and Events]].
- **Phạm vi nguồn:** [S175] cho kiến trúc Google Spanner (Paxos + 2PC + TrueTime Commit Wait); [S177] cho kiến trúc phân tách tầng của FoundationDB (Sequencer, Proxies, Transaction Logs, Storage Servers, OCC + MVCC); [S183] cho kiến trúc giao dịch tất định Calvin. Các ví dụ số học về Consistent Hashing, độ lệch chuẩn Virtual Nodes và giới hạn thông lượng Commit Wait là mô hình giải tích tổng hợp (synthetic/analytical), được kiểm chứng bằng Python — không phải số liệu benchmark thực địa. Xem [[140 - Verified Source Register]].

---

## 2. Two-Phase Commit (2PC): Cơ chế, Cửa sổ Blocking và Giới hạn 3PC

### 2.1 Giao thức 2PC từng bước

**Two-Phase Commit (2PC)** giải bài toán **Atomic Commit** giữa một **Coordinator** và nhiều **Participants** (các shard tham gia giao dịch):

1. **Giai đoạn 1 — Prepare (Voting Phase):**
   - Coordinator gửi thông điệp `PREPARE(tx_id, ops)` tới mọi Participant.
   - Mỗi Participant thực thi kiểm tra ràng buộc, **chiếm giữ mọi khóa (locks)** cần thiết, ghi toàn bộ thay đổi và trạng thái `PREPARED` bền vững xuống WAL cục bộ (xem [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]]), rồi trả về `VOTE-YES` (hoặc `VOTE-NO` nếu vi phạm ràng buộc/xung đột khóa/lỗi đĩa).
   - **Điểm không thể quay lui của Participant:** Một khi Participant đã trả `VOTE-YES`, nó đã từ bỏ quyền đơn phương hủy bỏ (unilateral abort) và **bắt buộc phải tuân theo quyết định cuối cùng của Coordinator**.
2. **Giai đoạn 2 — Commit / Abort (Decision Phase):**
   - Nếu **tất cả** Participant trả `VOTE-YES`, Coordinator ghi quyết định `COMMIT` xuống WAL bền vững của chính nó (**commit point**), rồi gửi `COMMIT` tới tất cả Participant.
   - Nếu **chỉ một** Participant trả `VOTE-NO` hoặc timeout trước khi nhận đủ phiếu, Coordinator ghi `ABORT` và gửi `ABORT` tới toàn bộ Participant.
   - Mỗi Participant áp dụng quyết định, ghi log hoàn tất, **nhả khóa** và gửi `ACK` cho Coordinator.

### 2.2 Cửa sổ Blocking chính xác (The Exact Blocking Window)

Điểm yếu chí tử của 2PC cổ điển là **2PC là một giao thức blocking (chặn đứng)**:
- Xét cửa sổ thời gian giữa lúc Participant $P_i$ đã gửi `VOTE-YES` (và ghi `PREPARED` vào WAL) và lúc $P_i$ nhận được `COMMIT` hoặc `ABORT` từ Coordinator.
- Nếu Coordinator **crash vĩnh viễn** (hoặc bị cô lập bởi network partition) ngay trong cửa sổ này, Participant $P_i$ rơi vào **trạng thái bất định (in-doubt / uncertain state)**:
  - $P_i$ **không được phép tự Abort**, vì có thể Coordinator đã kịp ghi `COMMIT` và đã thông báo `COMMIT` cho một Participant $P_j$ khác trước khi sập!
  - $P_i$ **không được phép tự Commit**, vì có thể một Participant $P_k$ khác đã trả `VOTE-NO` và Coordinator đã quyết định `ABORT`!
- Hậu quả: $P_i$ buộc phải **ôm chặt toàn bộ row/range locks** của giao dịch in-doubt cho tới khi Coordinator sống lại và đọc lại WAL của nó — kéo dài vô hạn nếu máy Coordinator cháy đĩa (single point of failure)!

### 2.3 Vì sao Three-Phase Commit (3PC) thất bại dưới phân vùng mạng thật

**3PC** chèn thêm một pha `PRE-COMMIT` giữa `PREPARE` và `COMMIT` với giả định rằng khi có timeout, Participant ở trạng thái `PREPARED` có thể tự `ABORT`, còn Participant ở trạng thái `PRE-COMMITTED` có thể tự `COMMIT`.
- Tuy nhiên, 3PC **chỉ an toàn trong mô hình mạng đồng bộ không phân vùng (synchronous fail-stop without network partitions)** — một giả định không tồn tại trong thực tế (xem [[221 - Time Clocks Ordering and Impossibility Results]]).
- Khi xảy ra **network partition** ngay sau khi một nửa Participant nhận được `PRE-COMMIT` còn nửa kia chưa nhận và bị timeout: nửa nhận được `PRE-COMMIT` sẽ tự động tiến tới `COMMIT`, trong khi nửa bị cô lập ở trạng thái `PREPARED` (hoặc Coordinator mới bầu ở phân vùng kia) có thể quyết định `ABORT` $\implies$ **vi phạm trực tiếp tính nguyên tử (Split-Brain Commit/Abort)**!
- Do đó, trong thực tế sản xuất, người ta **không dùng 3PC**, mà giải quyết cửa sổ blocking của 2PC bằng cách **nhân bản trạng thái Coordinator trên một nhóm đồng thuận chịu lỗi (Raft/Paxos)** (như Google Spanner) hoặc thay đổi hoàn toàn kiến trúc giao dịch.

### 2.4 XA 2PC (Heterogeneous) vs Internal Database 2PC

- **XA / JTA 2PC (giữa các hệ quản trị dị thể như PostgreSQL + Oracle + Message Broker):** Coordinator nằm ở tầng ứng dụng/middleware ngoài database, thường lưu log cục bộ không nhân bản, hiệu năng thấp vì thêm nhiều network round-trip, và khi giao dịch treo ở trạng thái `PREPARED TRANSACTION` (`in-doubt`), quản trị viên phải can thiệp thủ công (`COMMIT/ROLLBACK PREPARED`) — cực kỳ rủi ro về vận hành.
- **Internal Distributed DB 2PC (Spanner, CockroachDB, TiDB):** Tích hợp chặt 2PC với nhóm đồng thuận Raft/Paxos ở từng shard (nên cả Coordinator lẫn Participant đều có tính sẵn sàng cao — high availability), loại bỏ Single Point of Failure của Coordinator máy đơn và tự động dọn khóa theo cơ chế lease/transaction-record.

---

## 3. Bốn kiến trúc Giao dịch Phân tán Kinh điển

### 3.1 Kiến trúc 1: Google Spanner — Paxos + 2PC + TrueTime Commit Wait [S175]

Spanner đạt được **External Consistency (Strict Serializability)** trên quy mô toàn cầu bằng cách ghép ba khối cơ bản [S175]:
1. **Nhân bản chịu lỗi cho mỗi shard:** Mỗi phân vùng (tablet/split) là một **Paxos group** gồm nhiều replica xuyên datacenter; Paxos leader quản lý lock table và đóng vai trò đại diện cho shard.
2. **2PC trên đỉnh Paxos:** Khi một giao dịch ghi đụng nhiều Paxos group, một Paxos group đóng vai trò **Coordinator group** chạy 2PC với các Participant groups. Vì trạng thái Coordinator được ghi qua Paxos chứ không phải đĩa đơn lẻ, Coordinator không bao giờ mất trạng thái quyết định khi một máy đơn sập.
3. **TrueTime API và Commit Wait:**
   - Spanner dùng đồng hồ nguyên tử + GPS để cung cấp hàm `TT.now()` trả về một **khoảng bất định có chặn trên** $[t_{\text{earliest}}, t_{\text{latest}}]$ với bán kính sai số $\epsilon = (t_{\text{latest}} - t_{\text{earliest}}) / 2$ (xem [[221 - Time Clocks Ordering and Impossibility Results]]) [S175].
   - Khi giao dịch $T_1$ hoàn tất pha Prepare tại thời điểm chọn commit timestamp $s = \text{TT.now().latest}$, Coordinator **chủ động ngủ chờ (Commit Wait)** cho đến khi `TT.now().earliest > s` (tức là chờ ít nhất $2\epsilon$ trong trường hợp xấu nhất) rồi mới **nhả khóa** và báo thành công về cho client [S175].
   - **Bất biến External Consistency:** Bất kỳ giao dịch $T_2$ nào bắt đầu trong thời gian thực *sau* khi $T_1$ đã trả kết quả cho client chắc chắn có thời điểm bắt đầu tuyệt đối $> s$, nên timestamp gán cho $T_2$ luôn thỏa $s_2 > s_1$. Nhờ đó, **giao dịch chỉ đọc (lock-free read-only transaction)** tại timestamp hiện tại `TT.now().latest` có thể đọc thẳng từ bất kỳ replica nào đã cập nhật tới mốc đó **mà không cần lấy bất kỳ lock nào hay chạy 2PC**!

**Ví dụ tính toán (Synthetic Analytical — đã kiểm chứng Python): Tác động của TrueTime Commit Wait lên khóa nóng (Hot-Key Write Contention):**
Giả sử nhiều giao dịch cùng cập nhật nối tiếp vào **một dòng dữ liệu nóng duy nhất** (ví dụ tài khoản tổng thanh toán của sàn) với thời gian đồng thuận Paxos + 2PC RTT tổng hợp là $20\text{ ms}$, và bán kính sai số TrueTime $\epsilon \in \{1\text{ ms}, 4\text{ ms}, 7\text{ ms}\}$:

| Bán kính sai số $\epsilon$ | Thời gian Commit Wait ($2\epsilon$) | Giới hạn thuần Commit Wait ($1 / 2\epsilon$) | Tổng thời gian giữ lock ($20\text{ ms} + 2\epsilon$) | Thông lượng tối đa trên 1 hot key |
|---|---|---|---|---|
| `1 ms` | `2 ms` | `500.0 tx/s` | `22 ms` | `45.45 tx/s` |
| `4 ms` | `8 ms` | `125.0 tx/s` | `28 ms` | `35.71 tx/s` |
| `7 ms` | `14 ms` | `71.4 tx/s` | `34 ms` | `29.41 tx/s` |

Bài học thiết kế: Commit Wait không cản trở thông lượng **tổng** của cụm (vì hàng triệu khóa độc lập chạy song song), nhưng nó đặt ra trần cứng cho **độ trễ commit** và **tốc độ ghi tuần tự trên cùng một khóa nóng**. Đó là lý do các ứng dụng fintech trên Spanner tránh dùng 1 dòng tổng duy nhất mà phân tán thành nhiều bucket/shard counter.

### 3.2 Kiến trúc 2: FoundationDB — Tách tầng (Unbundled Architecture) với OCC + MVCC [S177]

Thay vì đóng gói Storage + Transaction + Consensus thành một khối nguyên khối ở từng shard, **FoundationDB** tách hệ thống thành các vai trò độc lập có thể mở rộng riêng biệt [S177]:
- **Sequencer (Master):** Dịch vụ nhẹ cấp phát **Read Version** và **Commit Version** tăng đơn điệu toàn cục (không lưu dữ liệu người dùng, chỉ cấp số thứ tự phiên bản).
- **Commit Proxies (GrvProxy / CommitProxy):** Nhận lô yêu cầu giao dịch từ client, gom batch, lấy phiên bản từ Sequencer, điều phối kiểm tra xung đột và ghi log.
- **Resolvers:** Lưu trạng thái lịch sử khóa vừa sửa trong RAM (trong cửa sổ vài giây gần nhất — ví dụ 5 giây) để chạy **Optimistic Concurrency Control (OCC)** cực nhanh: kiểm tra xem `read_set` của giao dịch ứng viên có giao cắt với `write_set` của bất kỳ giao dịch nào đã commit sau `read_version` của nó hay không. Nếu không giao cắt $\implies$ chấp nhận commit; nếu xung đột $\implies$ abort và client tự retry!
- **Transaction Logs (TLogs):** Chỉ thực hiện nhiệm vụ duy nhất là append-only WAL bền vững phân tán theo đường dẫn tuần tự siêu nhanh rồi trả xác nhận `COMMIT` cho client.
- **Storage Servers:** Bất đồng bộ (asynchronously) kéo các mutation từ TLogs về áp dụng vào storage engine B-Tree/LSM cục bộ có **MVCC** để phục vụ truy vấn đọc tại đúng `read_version` [S177].

**Tại sao FoundationDB đạt Strict Serializability mà KHÔNG cần 2PC qua các Storage Servers?**
1. Quyết định thứ tự toàn cục (total order) và kiểm tra xung đột OCC diễn ra tập trung cực nhanh ở tầng **Sequencer + Resolvers** (tất cả hoàn toàn trong RAM, không đụng đĩa ngẫu nhiên).
2. Độ bền vững (Durability) chỉ cần chạm tới **TLogs** tuần tự — Storage Servers chỉ là bản chiếu vật lý (materialized views) của log.
3. **Đánh đổi:** Giao dịch bị giới hạn thời gian sống ngắn (thường khoảng 5 giây để giữ cửa sổ conflict history trong RAM của Resolvers nhỏ gọn) và gặp tỷ lệ abort/retry cao nếu có tranh chấp cực nặng (high contention) trên cùng một khóa.

### 3.3 Kiến trúc 3: Calvin — Giao dịch Tất định (Deterministic Execution) [S183]

Cả Spanner lẫn FoundationDB đều thực thi giao dịch **trước** (hoặc song song) rồi mới quyết định commit/abort. **Calvin** đảo ngược hoàn toàn trình tự này [S183]:
1. **Tầng Sequencing (Consensus Ordering trước khi chạy):** Toàn bộ yêu cầu giao dịch đầu vào (input commands) được gom lô và sắp xếp vào một **log toàn cục duy nhất (global deterministic log)** bằng giao thức đồng thuận (Paxos/Raft) **trước khi chạm vào dữ liệu**.
2. **Tầng Scheduling (Deterministic Locking):** Mỗi phân vùng đọc chung một chuỗi giao dịch đã sắp thứ tự đó và cấp khóa theo **đúng thứ tự trong log** một cách hoàn toàn tất định.
3. **Tầng Execution:** Vì mọi replica và mọi shard đều chạy đúng cùng một chuỗi đầu vào theo cùng thứ tự khóa tất định, kết quả commit hay abort tại từng shard là **hoàn toàn xác định mà KHÔNG cần chạy giao thức 2PC giữa các shard** [S183]!

**Ưu điểm và cái giá phải trả của Calvin:**
- **Loại bỏ hoàn toàn 2PC network round-trips** và loại bỏ luôn cửa sổ blocking khi một shard bị chậm trong quá trình giữ khóa (vì không chờ phiếu bầu xuyên mạng trong lúc ôm lock).
- **Cái giá chí tử:** Hệ thống phải **biết trước toàn bộ Read Set và Write Set** trước khi đưa giao dịch vào log sắp thứ tự!
  - Điều này cực kỳ lý tưởng cho các lệnh giao dịch có cấu trúc rõ ràng (ví dụ: chuyển tiền `transfer(from_id, to_id, amount)` hoặc khớp lệnh `order(symbol, account)`).
  - Tuy nhiên nó rất khó xử lý **giao dịch tương tác (interactive SQL)** dạng `BEGIN; SELECT ...; (ứng dụng tính toán ở client) UPDATE ...; COMMIT;` hoặc các truy vấn phụ thuộc dữ liệu động (ví dụ `UPDATE accounts SET ... WHERE owner_email = ?` khi chưa biết `account_id`). Để xử lý trường hợp phụ thuộc khóa động, Calvin phải chạy pha **Reconnaissance Query** (đọc trước để khám phá khóa rồi mới đóng gói giao dịch và kiểm tra lại điều kiện khi chạy thật — nếu khóa đã đổi thì chạy lại).

### 3.4 Kiến trúc 4: Saga, Transactional Outbox và CDC (Cross-Service Workflows)

Khi một quy trình nghiệp vụ vắt ngang **nhiều microservice độc lập hoặc các đối tác tài chính bên ngoài** (ví dụ: trừ ví nội bộ $\to$ gọi cổng thanh toán thẻ $\to$ phát hành biên lai $\to$ gửi yêu cầu thanh toán ngân hàng), 2PC/Spanner/Calvin đều **bất khả thi** vì các bên không cùng chung một database engine hay miền quyền hạn (authority). Khi đó ta dùng mô hình **Saga**:
- Chia giao dịch lớn thành chuỗi các giao dịch cục bộ $T_1, T_2, \dots, T_n$, mỗi bước $T_i$ có một **giao dịch bù trừ (compensating transaction)** $C_i$ tương ứng (về mặt ngữ nghĩa tài chính, bù trừ là tạo bút toán đảo ngược / refund, **không xóa lịch sử**, xem [[113 - Ledger Design and Invariants]]).
- Nếu $T_k$ thất bại, trình điều phối (Orchestrator) hoặc luồng sự kiện (Choreography) chạy ngược $C_{k-1}, \dots, C_1$.
- **Bản chất mất Isolation — ACD không có I:** Vì mỗi $T_i$ đã commit thật vào DB cục bộ trước khi $T_{i+1}$ chạy, các giao dịch khác **nhìn thấy được trạng thái trung gian** (Dirty Read ở cấp nghiệp vụ!) và có thể tiêu mất số dư vừa được cộng hoặc sửa bản ghi trước khi $C_i$ kịp chạy bù trừ.
- **Ba biện pháp đối phó bắt buộc khi dùng Saga:**
  1. **Semantic Locks (Khóa ngữ nghĩa):** Chuyển trạng thái bản ghi sang `PENDING` / `RESERVED` ở bước $T_1$ (ví dụ hold số dư tài khoản) và chỉ chuyển sang `POSTED` ở bước cuối, ngăn quy trình khác tác động trái phép lên dòng đang dở dang.
  2. **Transactional Outbox + CDC (Change Data Capture):** Để không bao giờ xảy ra lỗi "ghi DB thành công nhưng crash trước khi gửi event sang Kafka" (dual-write inconsistency), ứng dụng ghi cả **thay đổi nghiệp vụ lẫn bản ghi event vào bảng `outbox` trong cùng 1 local ACID transaction**; sau đó một relay hoặc CDC đọc WAL/binlog đẩy event sang broker (xem [[114 - Reliable Financial APIs and Events]] và [[226 - Streaming Engines Event Logs and Stateful Dataflows]]).
  3. **Idempotent Consumers & Pivot Transaction:** Mọi bước $T_i$ và $C_i$ đều phải thiết kế **idempotent** theo khóa định danh nghiệp vụ (vì mạng giao nhận at-least-once). Quy trình luôn có một **Pivot Transaction** (điểm không thể hoàn tác tự động, ví dụ lệnh chuyển khoản ngân hàng đã settle); mọi bước sau pivot buộc phải là **retriable** cho tới khi thành công thay vì rollback.

### 3.5 Bảng so sánh bốn kiến trúc giao dịch phân tán

| Tiêu chí | Google Spanner [S175] | FoundationDB [S177] | Calvin [S183] | Saga + Outbox |
|---|---|---|---|---|
| Mức cô lập | Strict Serializability | Strict Serializability | Strict Serializability | **Không có Isolation toàn cục (ACD)** |
| Cơ chế điều phối | Paxos + 2PC + TrueTime Commit Wait | Unbundled Sequencer + OCC + TLogs | Consensus order trước + Deterministic Locking | Chuỗi local ACID + bù trừ $C_i$ |
| Giao dịch tương tác (Interactive) | Hỗ trợ đầy đủ | Hỗ trợ (giới hạn thời gian ngắn ~5s) | Kém (cần biết trước Read/Write Set hoặc Reconnaissance) | Tách thành các bước bất đồng bộ |
| Điểm nghẽn chính | Độ trễ Commit Wait $2\epsilon$ & 2PC trên khóa nóng | Tỷ lệ abort OCC khi tranh chấp cao | Khóa động phức tạp & pha consensus lô | Xử lý race condition ngữ nghĩa & vận hành bù trừ |
| Khi nào chọn | Hệ thống tài chính/toàn cầu cần SQL + read-only không khóa | Core metadata/ledger throughput cao, transaction ngắn gọn | Workload OLTP định sẵn khóa, tranh chấp đa shard cao | Quy trình đa dịch vụ / gọi API ngân hàng ngoài miền DB |

---

## 4. Sharding và Partitioning Engines

### 4.1 Range Partitioning vs Hash Partitioning

| Chiến lược | Cơ chế định tuyến | Ưu điểm | Failure Mode & Đánh đổi |
|---|---|---|---|
| **Range Partitioning** | Chia không gian khóa thành các khoảng liên tiếp `[A..F)`, `[F..M)`, `[M..Z]` | **Range scan cực nhanh** (chỉ chạm 1 hoặc vài shard liên tiếp); dễ tách/gộp theo dải | **Hot-Key & Monotonic Timestamp Skew:** Nếu khóa chính là `timestamp` hoặc ID tăng dần, 100% lưu lượng ghi đổ dồn vào **đúng 1 shard cuối cùng** trong khi $N-1$ shard khác ngồi chơi! |
| **Hash Partitioning** | Ánh xạ `shard = f(hash(key))` phân bổ khóa đều giả ngẫu nhiên | Phân tải ghi đồng đều, triệt tiêu hoàn toàn hot-spot theo timestamp | **Phá vỡ tính cục bộ dải khóa:** Mọi range scan trở thành truy vấn **scatter-gather** gửi tới tất cả $N$ shard (chịu khuếch đại tail latency, xem [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]) |
| **Composite Key (Hash Prefix + Range Suffix)** | Ví dụ `(hash(tenant_id), timestamp)` | Cô lập dữ liệu từng tenant vào đúng 1 shard (range scan theo thời gian trong cùng tenant nhanh) mà vẫn trải đều nhiều tenant | Vẫn gặp **whale tenant hot-shard** nếu một khách hàng lớn chiếm 40% tổng lưu lượng |

### 4.2 Consistent Hashing và Virtual Nodes (Vnodes)

Nếu dùng công thức phân mảnh ngây thơ `shard = hash(key) % N`, bất kỳ thay đổi nào về số lượng node ($N \to N + 1$ khi scale-out hoặc $N \to N - 1$ khi một node hỏng) sẽ làm đổi gần như toàn bộ kết quả phép chia lấy dư, kích hoạt bão di chuyển dữ liệu (rebalancing storm) phá sập băng thông mạng và cache!

**Consistent Hashing** đặt cả khóa lẫn định danh node lên cùng một **vòng băm (hash ring)** $[0, 2^{64})$ theo chiều kim đồng hồ: mỗi khóa thuộc về node đầu tiên gặp phải khi đi thuận chiều kim đồng hồ từ vị trí `hash(key)`.
- Khi thêm 1 node mới vào cụm $N$ node, chỉ các khóa nằm trong cung đứng ngay trước node mới phải di chuyển sang node mới $\implies$ kỳ vọng chỉ di chuyển đúng $\frac{1}{N + 1}$ tổng số khóa ($O(K/N)$ với $K$ là tổng số khóa).

**Ví dụ tính toán (Exact Analytical — đã kiểm chứng Python): So sánh di chuyển khóa khi thêm 1 node vào cụm $N = 10$ node ($10 \to 11$):**
- **Consistent Hashing lý tưởng:** Tỷ lệ khóa phải di chuyển đúng bằng $\frac{1}{N + 1} = \frac{1}{11} \approx \mathbf{9.09\%}$.
- **Modulo Hashing ngây thơ (`hash % 10` $\to$ `hash % 11`):** Một khóa giữ nguyên shard nếu và chỉ nếu $h \bmod 10 = h \bmod 11$. Trên mỗi chu kỳ $\text{lcm}(10, 11) = 110$ giá trị băm liên tiếp, chỉ duy nhất $10$ giá trị ($0, 1, \dots, 9$) giữ nguyên shard và tới $100$ giá trị đổi shard:
  $$\text{Tỷ lệ di chuyển}_{\text{mod}} = \frac{100}{110} = \frac{10}{11} \approx \mathbf{90.91\%}$$
  Tức là thêm chỉ $1$ máy nhưng phải bơm lại hơn **90% toàn bộ dữ liệu cụm** (gấp **10 lần** chi phí mạng so với Consistent Hashing)!

**Vấn đề lệch tải và Virtual Nodes (Vnodes):**
Nếu mỗi máy vật lý chỉ đặt đúng **$V = 1$** điểm trên vòng băm, các khoảng cung ngẫu nhiên giữa $N$ điểm phân bố cực kỳ không đều (có node ôm gấp $3\text{–}4\times$ trung bình, node khác gần như rỗng). Giải pháp là gán cho mỗi máy vật lý **$V$ nút ảo (virtual nodes)** phân tán ngẫu nhiên trên vòng băm.

Dưới mô hình toán học chính xác của $N \cdot V$ điểm cắt đều ngẫu nhiên trên vòng tròn đơn vị, tỷ trọng cung mà một node vật lý sở hữu tuân theo phân bố biên của $\text{Dirichlet}(V, V, \dots, V)$ với giá trị kỳ vọng $\mu = 1/N$ và **hệ số biến thiên (Coefficient of Variation — độ lệch chuẩn tương đối so với tải trung bình)**:
$$\text{CV} = \frac{\sigma}{\mu} = \sqrt{\frac{N - 1}{N V + 1}} \approx \frac{1}{\sqrt{V}}$$

**Ví dụ tính toán (Analytical — đã kiểm chứng Python) cho cụm $N = 10$ node vật lý:**

| Số Vnodes trên mỗi node ($V$) | Độ lệch chuẩn tương đối chính xác ($\text{CV}$) | Xấp xỉ $1/\sqrt{V}$ | Đánh giá cân bằng tải |
|---|---|---|---|
| `1` | `90.45%` | `100.00%` | Cực lệch — không thể dùng thực tế |
| `10` | `29.85%` | `31.62%` | Vẫn lệch lớn giữa các node |
| `100` | `9.48%` | `10.00%` | Cân bằng tốt trong thực tế |
| `256` | `5.93%` | `6.25%` | Rất đều, nhưng tăng kích thước bảng định tuyến (metadata) $256\times$ |

**Lợi ích phụ quan trọng của Vnodes:** Khi một node vật lý chết, dữ liệu và tải của nó được san sẻ đồng đều lên **nhiều** node khỏe mạnh khác nhau (giảm thời gian phục hồi và tránh sập dây chuyền node kế cận), đồng thời cho phép máy phần cứng mạnh hơn nhận số $V$ lớn hơn (heterogeneous capacity). Đánh đổi: $V$ quá lớn làm tăng kích thước metadata vòng băm và làm tăng xác suất một cặp hai node bất kỳ có dải dữ liệu chạm nhau khi chạy repair/anti-entropy.

### 4.3 Giao thức Rebalancing, Split/Merge và Secondary Indexes

- **Fixed Partitions (Pre-sharding):** Một phương án thay thế phổ biến cho vnodes ngẫu nhiên (dùng trong Elasticsearch, Riak, Kafka) là tạo trước số phân vùng logic cố định rất lớn $P \gg N$ (ví dụ $P = 1024$ phân vùng cho cụm $10$ node) rồi chỉ di chuyển nguyên các phân vùng giữa các node. Điểm yếu: không thể tự co giãn khi tổng dữ liệu tăng gấp $100\times$ vượt quá kích thước hợp lý của một phân vùng.
- **Dynamic Split & Merge (Spanner, CockroachDB, TiKV):** Dùng **Range Partitioning** kết hợp theo dõi kích thước hoặc QPS mỗi range (ví dụ ngưỡng $64\text{ MB}$ hoặc $512\text{ MB}$). Khi vượt ngưỡng, leader thực hiện split bằng một lệnh đồng thuận metadata tách 1 Raft/Paxos group thành 2 group độc lập, rồi di chuyển replica mới bằng snapshot + catch-up WAL **không dừng dịch vụ (online rebalancing)**.

**Đánh đổi Secondary Indexes trên hệ thống đã Shard:**

| Loại Secondary Index | Cách tổ chức | Đường ghi (Write Path) | Đường đọc theo Secondary Key (Read Path) |
|---|---|---|---|
| **Local Secondary Index (Document-Partitioned)** | Mỗi shard chỉ lập chỉ mục cho các bản ghi nằm **ngay trên shard đó** | **Nhanh (Single-Shard):** Ghi dữ liệu chính và cập nhật index trong cùng 1 local transaction | **Chậm (Scatter-Gather):** Phải gửi truy vấn tới **tất cả $N$ shard** rồi gộp kết quả $\implies$ chi phí CPU nhân $N$ và chịu hiệu ứng khuếch đại tail latency |
| **Global Secondary Index (Term-Partitioned)** | Tự phân mảnh bảng index theo chính giá trị của secondary key | **Chậm / Phức tạp (Cross-Shard):** Một lệnh ghi bản ghi có thể phải cập nhật nhiều shard index khác nhau $\implies$ buộc dùng **giao dịch phân tán (2PC)** nếu cần đồng bộ mạnh, hoặc **cập nhật bất đồng bộ (eventual consistency)** chấp nhận đọc stale index | **Nhanh (Targeted Lookup):** Chỉ truy vấn đúng $1$ shard chứa secondary key cần tìm (tốt cho truy vấn điểm có độ chọn lọc cao) |

---

## 5. Failure Modes trọng yếu và Biện pháp Phòng thủ

1. **Coordinator Crash trong cửa sổ In-Doubt của 2PC:** Nếu dùng XA 2PC với Coordinator đơn lẻ, ổ đĩa hỏng trên Coordinator làm khóa hàng loạt dòng tài khoản vĩnh viễn. **Phòng thủ:** Đặt trạng thái Coordinator trong nhóm Raft/Paxos (internal DB 2PC) hoặc chuyển sang kiến trúc Saga + Outbox cho giao tiếp xuyên ranh giới dịch vụ.
2. **Hot-Shard do Khóa Đơn điệu (Monotonic Key Skew):** Dùng `AUTO_INCREMENT` hoặc timestamp làm shard key trong Range Partitioning khiến 1 shard gánh 100% lưu lượng ghi trong khi cụm còn trống 90% tài nguyên. **Phòng thủ:** Băm tiền tố (hash prefix / salt) hoặc phân mảnh theo `account_id` / `tenant_id` với load-based splitting.
3. **Bão Di chuyển Dữ liệu (Rebalancing Storm) & Cascading OOM:** Thêm/bớt node làm di chuyển dữ liệu ồ ạt, chiếm trọn băng thông đĩa/mạng của storage engine và gây write stall trên LSM-Tree (xem [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]]). **Phòng thủ:** Consistent Hashing / Fixed Partitions, giới hạn băng thông dòng rebalance (throttling) và **không tự động rebalance ngay khi node mới mất tín hiệu vài giây** (tránh phản ứng nhầm với GC pause hoặc reboot ngắn).
4. **Mất Isolation trong Saga (Double-Spend trung gian):** Hai quy trình rút tiền song song đọc cùng trạng thái trước khi Saga đầu kịp hoàn tất hoặc bù trừ. **Phòng thủ:** Dùng **Semantic Locks** (`PENDING` reservation) tại ledger gốc (xem [[113 - Ledger Design and Invariants]]), khóa lạc quan (optimistic version check) và thiết kế bước bù trừ idempotent có khả năng chạy lại vô hạn.
5. **Dual-Write giữa Database và Event Broker:** Ứng dụng commit DB rồi gửi message lên Kafka trong mã nguồn rời rạc $\implies$ crash ở giữa làm mất sự kiện, hoặc DB rollback sau khi đã gửi message tạo sự kiện ma. **Phòng thủ:** Bắt buộc dùng **Transactional Outbox** hoặc CDC từ WAL database.

---

## 6. Thang năng lực L0–L4 (Competency Ladder)

- **L0 (Nền tảng):** Vẽ được sơ đồ trình tự 2PC (`Prepare`, `Vote`, `Commit/Abort`), phân biệt được Range vs Hash Partitioning và hiểu lý do `hash % N` gây di chuyển dữ liệu lớn khi scale.
- **L1 (Thực hành cơ bản):** Tính được tỷ lệ khóa di chuyển của Consistent Hashing so với `hash % N`, hiểu vai trò của Virtual Nodes trong việc giảm độ lệch tải, và phân biệt được Local vs Global Secondary Index.
- **L2 (Kỹ sư hệ thống):** Chỉ ra chính xác cửa sổ blocking của 2PC, giải thích vì sao 3PC hỏng dưới phân vùng mạng, và triển khai đúng mẫu Transactional Outbox + Idempotent Consumer cho Saga.
- **L3 (Kỹ sư Senior / Specialist):** So sánh sâu đánh đổi giữa Spanner (Paxos + 2PC + TrueTime [S175]), FoundationDB (Unbundled OCC + MVCC [S177]) và Calvin (Deterministic Ordering [S183]) cho một bài toán nghiệp vụ cụ thể; phân tích tác động Commit Wait $2\epsilon$ lên khóa nóng và thiết kế chiến lược phòng chống hot-shard.
- **L4 (Principal / Kiến trúc sư Distributed Engine):** Thiết kế giao thức Online Split/Merge không mất tính tuyến tính (linearizable range splits), phối hợp transaction manager với deterministic simulation testing để chứng minh không có split-brain commit hay deadlock phân tán (xem [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]] và [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]]).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo khuếch đại fan-out kết hợp mô phỏng vòng Consistent Hashing.*

```mermaid
flowchart LR
    Client["Multi-Shard Tx"] --> Coord["Coordinator (2PC / OCC)"]
    Coord --> P1["Prepare Shard 1"]
    Coord --> P2["Prepare Shard 2"]
    P1 --> Dec{"All Prepared?"}
    P2 --> Dec
    Dec -->|Yes| Commit["Durable Commit"]
    Dec -->|No| Abort["Abort & Rollback"]
```

![Hình tham khảo khuếch đại fan-out kết hợp mô phỏng vòng Consistent Hashing.](../assets/figures/16_lsm_bloom_and_tail_fanout.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`consistent-hash`)](../docs/visual-lab/index.html#sim=consistent-hash)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Tự kiểm tra người học (Learner Self-Checks)

1. Trong 2PC, nếu một Participant đã ghi `PREPARED` vào WAL và trả `VOTE-YES`, sau đó Coordinator crash trước khi gửi quyết định, tại sao Participant không thể hỏi các Participant khác để tự quyết định `COMMIT` ngay cả khi mọi Participant còn lại đều nói "tôi cũng đã trả `VOTE-YES`"? (Gợi ý: xét trường hợp chính Coordinator đã timeout một Participant trước lúc crash hoặc quyết định `ABORT` vì lỗi nội bộ).
2. Vì sao Google Spanner phải chờ đủ `TT.now().earliest > s` (Commit Wait) **trước khi nhả khóa** chứ không phải sau khi nhả khóa [S175]? Điều gì sẽ vỡ nếu nhả khóa trước rồi mới chờ?
3. Trong FoundationDB, nếu một giao dịch đọc một bản ghi từ 10 giây trước rồi mới cố gắng commit, điều gì xảy ra và vì sao kiến trúc Resolver chọn giới hạn cửa sổ conflict ngắn như vậy [S177]?
4. Tại sao kiến trúc Calvin có thể xóa bỏ hoàn toàn pha 2PC giữa các shard nhưng lại gặp khó khăn với câu lệnh SQL `UPDATE orders SET status='CANCELLED' WHERE user_id = 42 AND price > 100` [S183]?
5. Một sàn giao dịch lưu sổ lệnh lịch sử theo `created_at` trên hệ thống 16 shard dùng Range Partitioning gặp hiện tượng độ trễ ghi tăng vọt dù CPU trung bình toàn cụm chỉ 8%. Hãy giải thích nguyên nhân và đề xuất cấu trúc composite key cân bằng giữa ghi đều và đọc lịch sử nhanh theo từng tài khoản.

---

## 8. Từ khóa tra cứu (Search Keywords) và bước tiếp

- **Search Keywords:** `Two-Phase Commit 2PC blocking window in-doubt transactions`, `Why Three-Phase Commit 3PC fails under network partition`, `Google Spanner Paxos 2PC TrueTime Commit Wait External Consistency`, `FoundationDB unbundled architecture Sequencer Proxy Resolver TLog OCC MVCC`, `Calvin deterministic database transaction ordering reconnaissance query`, `Saga pattern compensating transactions semantic lock transactional outbox CDC`, `Consistent Hashing virtual nodes Dirichlet load variance`, `Range vs Hash partitioning hot key skew local vs global secondary index`.
- **Đọc tiếp:** [[226 - Streaming Engines Event Logs and Stateful Dataflows]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]], [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].
- **Thực hành & Kiểm tra:** [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]].
