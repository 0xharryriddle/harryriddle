---
title: 223 - Consensus Replication and State Machine Engines
tags: [distributed-systems/consensus, distributed-systems/raft, distributed-systems/replication]
aliases: ["Consensus Replication and State Machine Engines", "Đồng thuận Sao lưu và Động cơ Máy trạng thái"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Đồng thuận (Consensus), Sao lưu (Replication) và Động cơ Máy trạng thái (RSM)

## 1. Mục tiêu, Tiên quyết và Khung năng lực L0–L4

Sau khi xác định ranh giới bất khả thi ([[221 - Time Clocks Ordering and Impossibility Results]]) và hợp đồng tính đúng đắn Linearizability / Strict Serializability ([[222 - Consistency Models Linearizability and Isolation Levels]]), bài học này đi thẳng vào **cơ chế lõi xây dựng một cụm chịu lỗi vận hành như một máy đơn không bao giờ hỏng**: kiến trúc **Replicated State Machine (RSM)**, thuật toán **Raft** `[S168]` (từ bầu cử, lỗi an toàn Figure 8, thay đổi thành viên cụm, PreVote cho đến Linearizable Read), đối chiếu cấu trúc với **Multi-Paxos / Viewstamped Replication (VSR)** `[S178]` và **etcd** `[S186]`, toán học Quorum, và bài toán chống **Split-Brain** bằng **Fencing Tokens** `[S179]`.

- **Tiên quyết:** Nắm chắc [[221 - Time Clocks Ordering and Impossibility Results]] và [[222 - Consistency Models Linearizability and Isolation Levels]]; đọc song song [[74 - Consensus and Execution Separation]] và [[75 - State Management and Snapshotting]] cho bối cảnh sàn giao dịch. Nguồn `[S168]`, `[S178]`, `[S179]`, `[S186]` được đăng ký tại [[140 - Verified Source Register]].
- **Lộ trình cấp độ:**
  - **L0:** Hiểu mô hình Replicated State Machine (cùng trạng thái đầu + cùng chuỗi lệnh tất định $\implies$ cùng trạng thái cuối) và công thức quorum đa số cơ bản.
  - **L1:** Nắm vững luồng Raft `[S168]` gồm 3 vai trò (Follower/Candidate/Leader), Term, `RequestVote`, `AppendEntries` và log conflict backtracking.
  - **L2:** Chứng minh trọn vẹn **Raft Figure 8 Safety Bug** `[S168]`, giải thích **PreVote**, **ReadIndex** vs **Leader Leases**, và chỉ ra tại sao naive Dynamo $R + W > N$ không đủ cho Linearizability.
  - **L3:** Phân tích toán học split-brain khi đổi cấu hình cụm ($C_{\text{old}} \to C_{\text{new}}$), triển khai **Joint Consensus** hoặc **Single-Server Step Change**, phân tích **Flexible Quorums** trong VSR/TigerBeetle `[S178]` và thiết kế hệ khóa phân tán an toàn với **Fencing Tokens** `[S179]`.
  - **L4:** Đánh giá tương đương cấu trúc giữa Raft, Multi-Paxos và VSR; thiết kế pipeline consensus–execution tách rời (`74`), phục hồi lỗi lưu trữ cục bộ (Protocol Aware Recovery `[S178]`), và kiểm chứng toàn diện dưới deterministic simulation (`227`, `241`).

---

## 2. Kiến trúc Replicated State Machine (RSM)

Một **Replicated State Machine** biến bài toán đồng bộ trạng thái phức tạp (B-Tree, sổ cái kế toán, order book) thành bài toán đơn giản hơn: **đồng thuận một chuỗi nhật ký chỉ nối thêm (replicated append-only log)** `[S168]`:

```
  Client Commands ──► [ Consensus Module (Raft / Paxos / VSR) ]
                               │
                               ▼  (Replicated Log: index 1, 2, 3, ... giống hệt nhau)
                      [ Deterministic State Machine ]
                               │
                               ▼
                      Same Initial State + Same Ordered Log ══► Bit-Identical State
```

**Ba điều kiện bất biến bắt buộc của RSM:**
1. **Tính tất định tuyệt đối của State Machine:** Không được gọi wall clock (`SystemTime::now()`), không sinh số ngẫu nhiên chưa cố định seed trong log, không duyệt hash map theo thứ tự bất định, không phụ thuộc phép làm tròn floating-point khác CPU (xem [[74 - Consensus and Execution Separation]]).
2. **Thứ tự và nội dung log đồng nhất:** Nếu hai nút đều đã áp dụng (apply) mục log tại vị trí `index` lên máy trạng thái, thì hai mục đó phải chứa đúng cùng một lệnh (State Machine Safety `[S168]`).
3. **Bền vững trước khi xác nhận (Durability before Ack):** Trạng thái bỏ phiếu (`currentTerm`, `votedFor`) và các mục log phải được ghi bền vững (fsync) xuống ổ đĩa trước khi nút gửi phản hồi RPC xác nhận — nếu không, một nút khởi động lại có thể bỏ phiếu lần thứ hai trong cùng term và phá vỡ an toàn đồng thuận!

---

## 3. Thuật toán Đồng thuận Raft `[S168]`

Diego Ongaro và John Ousterhout thiết kế Raft `[S168]` nhằm đạt tính dễ hiểu tương đương hiệu năng của Multi-Paxos bằng cách tách bài toán đồng thuận thành các thành phần trực giao: **Leader Election**, **Log Replication**, **Safety**, và **Membership Changes**. *(Lưu ý phạm vi `[S168]`: Raft chuẩn thuộc mô hình **Crash-Fault Tolerant — CFT**, không chịu lỗi Byzantine độc hại.)*

### 3.1. Terms, Vai trò và Bầu cử Lãnh đạo (Leader Election)
Thời gian logic trong Raft được chia thành các **Terms** đánh số tăng đơn điệu $1, 2, 3, \dots$; mỗi term có tối đa **1 Leader** (Election Safety) `[S168]`. Mỗi nút luôn ở một trong 3 trạng thái: `Follower`, `Candidate`, hoặc `Leader`.

- **Vượt qua FLP trong thực tế bằng Randomized Election Timeouts:** Khi một Follower không nhận được heartbeat (`AppendEntries`) từ Leader trong khoảng `electionTimeout` (chọn ngẫu nhiên, ví dụ trong dải `[150 ms, 300 ms]`), nó tăng `currentTerm`, chuyển thành `Candidate`, tự bỏ phiếu cho mình và gửi `RequestVote` tới các nút khác. Tính ngẫu nhiên giúp tránh chia phiếu vô hạn (split-vote livelock) mà không cần phần cứng đồng bộ tuyệt đối `[S168]`.
- **Điều kiện Log Up-to-Date (chìa khóa của Leader Completeness) `[S168]`:** Một cử tri (voter) chỉ đồng ý bỏ phiếu cho Candidate nếu log của Candidate **ít nhất là mới ngang bằng (at least as up-to-date)** với log của chính cử tri đó. So sánh cặp `(lastLogTerm, lastLogIndex)` theo thứ tự từ điển:
  $$\text{UpToDate}(C, V) \iff (C.\text{lastTerm} > V.\text{lastTerm}) \lor \big(C.\text{lastTerm} = V.\text{lastTerm} \land C.\text{lastIndex} \ge V.\text{lastIndex}\big)$$
  Vì mọi mục log đã commit đều nằm trên ít nhất một đa số nút ($Q_{\text{commit}}$) và mọi Leader mới đều phải gom đủ phiếu từ một đa số nút ($Q_{\text{vote}}$), hai đa số bắt buộc giao nhau ít nhất 1 nút — nút giao nhau đó sẽ từ chối mọi Candidate thiếu mục đã commit!

### 3.2. Log Replication và Tối ưu Conflict Backtracking
Leader nhận lệnh từ client, nối vào log cục bộ với `(index, term)` hiện tại, rồi phát RPC `AppendEntries(term, leaderId, prevLogIndex, prevLogTerm, entries[], leaderCommit)` tới các Follower `[S168]`:
- **Kiểm tra nhất quán (Consistency Check):** Follower chỉ chấp nhận `entries[]` nếu tại vị trí `prevLogIndex`, log của nó có mục mang đúng `prevLogTerm`. Nhờ kiểm tra quy nạp này, Raft duy trì **Log Matching Property**: nếu hai log có cùng `(index, term)` tại một vị trí thì toàn bộ tiền tố (prefix) từ vị trí $1$ đến `index` là hoàn toàn giống hệt nhau `[S168]`.
- **Conflict Backtracking tối ưu:** Trong bản mô tả tối giản, khi `AppendEntries` bị từ chối, Leader lùi `nextIndex` từng bước $1$ — rất chậm nếu Follower bị tụt hàng trăm nghìn mục log. Trong cài đặt production, Follower trả thêm bộ ba `(XTerm, XIndex, XLen)`: term của mục xung đột tại `prevLogIndex`, chỉ số đầu tiên của `XTerm` trong log Follower, và độ dài log Follower. Nhờ đó Leader nhảy lùi **nguyên cả một term trong 1 RTT** thay vì từng mục một!

### 3.3. Lỗi An toàn Kinh điển: Raft Figure 8 Safety Bug `[S168]`
Đây là điểm dễ cài đặt sai nhất trong toàn bộ Raft: **Leader TUYỆT ĐỐI KHÔNG ĐƯỢC phép commit một mục log thuộc term cũ chỉ bằng cách đếm thấy nó đã có mặt trên đa số nút!** Leader chỉ được phép commit bằng quy tắc đếm đa số đối với **mục log thuộc chính `currentTerm` của mình**; khi mục ở `currentTerm` được commit, toàn bộ các mục term cũ đứng trước nó sẽ được **commit gián tiếp** nhờ *Log Matching Property* `[S168]`.

**Chứng minh bằng trace 5 nút ($S_1..S_5$, đa số $Q = 3$, đã kiểm chứng bằng Python theo `[S168]` §5.4.2):**
1. **Term 1:** Mọi nút đều có mục `(index=1, term=1)` đã commit.
2. **Term 2:** $S_1$ làm Leader, ghi mục `(2, 2)` và sao chép được sang $S_2$ (có trên $\{S_1, S_2\}$), rồi $S_1$ crash.
3. **Term 3:** $S_5$ đắc cử Leader từ đa số $\{S_3, S_4, S_5\}$, nhận lệnh mới ghi cục bộ `(2, 3)` rồi $S_5$ crash trước khi kịp sao chép.
4. **Term 4 (Bẫy chết người — Figure 8c):** $S_1$ khởi động lại, thắng cử từ $\{S_1, S_2, S_3, S_4\}$ (vì `(2, 2)` mới hơn `(1, 1)`), và sao chép tiếp mục cũ `(2, 2)` sang $S_3$. Lúc này log của 5 nút là:
   - $S_1, S_2, S_3$: `[(1,1), (2,2)]` — **mục `(2, 2)` đã nằm trên 3/5 nút (đa số)!**
   - $S_4$: `[(1,1)]`
   - $S_5$: `[(1,1), (2,3)]`
   Nếu $S_1$ **ngây thơ đánh dấu `(2, 2)` đã commit** và trả `OK` cho client rồi crash, thì ở **Term 5**, $S_5$ đứng ra tranh cử với mục cuối `(2, 3)`. Vì `lastTerm` của $S_5$ là $3 > 2$, kiểm tra `UpToDate` cho thấy **$S_5$ đủ điều kiện lấy phiếu từ cả 5 nút** ($\{S_1, S_2, S_3, S_4, S_5\}$ đều có `lastTerm <= 2`), $S_5$ đắc cử và **GHI ĐÈ `(2, 3)` xóa sổ mục `(2, 2)` đã báo commit cho client!**
5. **Cách sửa của Raft (Figure 8e):** Ở Term 4, $S_1$ **không** commit `(2, 2)` ngay. $S_1$ chỉ commit khi sao chép được một mục mới thuộc Term 4 (ví dụ `(3, 4)`, hoặc một lệnh *no-op* ngay đầu nhiệm kỳ!) tới đa số $\{S_1, S_2, S_3\}$. Lúc đó log của $\{S_1, S_2, S_3\}$ kết thúc bằng `(3, 4)` (`lastTerm = 4 > 3`). Khi $S_5$ (`lastTerm = 3`) tranh cử, $S_5$ chỉ có thể nhận tối đa $2$ phiếu ($\{S_4, S_5\}$) $< 3$ — **bị chặn đứng hoàn toàn**, bảo vệ vĩnh viễn cả `(3, 4)` lẫn `(2, 2)`!

### 3.4. Thay đổi Thành viên Cụm (Membership Changes) và Toán học Split-Brain
Không thể chuyển cấu hình cụm từ $C_{\text{old}}$ sang $C_{\text{new}}$ bằng cách đẩy file cấu hình mới cùng lúc lên mọi máy, vì các máy áp dụng cấu hình tại các thời điểm khác nhau.

**Chứng minh tổ hợp lỗi Split-Brain khi chuyển thẳng $C_{\text{old}} = \{S_1, S_2, S_3\}$ ($Q_{\text{old}} = 2$) sang $C_{\text{new}} = \{S_1, S_2, S_3, S_4, S_5\}$ ($Q_{\text{new}} = 3$) (synthetic, đã kiểm chứng bằng Python):**
- Tổng số cặp quorum `(Q_old, Q_new)` có thể chọn là $\binom{3}{2} \times \binom{5}{3} = 3 \times 10 = 30$ cặp.
- Trong đó có đúng **3 cặp rời nhau hoàn toàn (10.0% số cặp quorum)**:
  $$(\{S_1, S_2\},\; \{S_3, S_4, S_5\}), \quad (\{S_1, S_3\},\; \{S_2, S_4, S_5\}), \quad (\{S_2, S_3\},\; \{S_1, S_4, S_5\})$$
- Nếu trong quá trình rollout chưa đồng bộ, mỗi nút trong 5 nút độc lập đang ở $C_{\text{old}}$ hay $C_{\text{new}}$ với xác suất $0.5$, thì trong $2^5 = 32$ cấu hình trạng thái chuyển tiếp, có **3 cấu hình** mà $\ge 2$ nút của $C_{\text{old}}$ chưa nâng cấp đồng thời $\ge 3$ nút của $C_{\text{new}}$ đã nâng cấp — tương đương xác suất rơi vào vùng **Split-Brain là $3 / 32 = 9.375\%$** ($\approx 9.38\%$), cho phép **2 Leader cùng tồn tại trong cùng một Term**!

**Hai cơ chế an toàn tuyệt đối (đều đã kiểm chứng $0$ cặp rời nhau bằng Python):**
1. **Joint Consensus ($C_{\text{old,new}}$) `[S168]`:** Chuyển qua 2 pha: Leader ghi mục cấu hình chung $C_{\text{old,new}}$ vào log; trong pha chuyển tiếp này, mọi quyết định bầu cử và commit bắt buộc phải đạt **đồng thời đa số của $C_{\text{old}}$ VÀ đa số của $C_{\text{new}}$**. Chỉ sau khi $C_{\text{old,new}}$ đã commit mới ghi tiếp mục $C_{\text{new}}$. Mọi cặp $(Q_{\text{old}}, Q_{\text{joint}})$, $(Q_{\text{joint}}, Q_{\text{joint}})$, $(Q_{\text{joint}}, Q_{\text{new}})$ đều có **0 cặp rời nhau**.
2. **Single-Server Step Change (thêm/bớt đúng 1 nút mỗi lần commit):** Mở rộng $3 \to 4 \to 5$ từng bước một. Bước $3 \to 4$ ($Q_3 = 2, Q_4 = 3$): vì $2 + 3 - 4 = 1 \ge 1$, **0 cặp rời nhau**! Bước $4 \to 5$ ($Q_4 = 3, Q_5 = 3$): vì $3 + 3 - 5 = 1 \ge 1$, **0 cặp rời nhau**! Đơn giản hơn nhiều so với Joint Consensus, nhưng phải chờ cấu hình trước commit xong mới được thêm/bớt nút kế tiếp.

### 3.5. PreVote và Linearizable Reads (`ReadIndex` vs Leader Leases)
- **PreVote (chống Disruption từ nút bị cô lập):** Nếu một nút bị chia cắt mạng (partitioned), nó không nhận được heartbeat nên liên tục tăng `currentTerm` rất cao. Khi mạng nối lại, chỉ cần 1 gói `RequestVote` mang term cao đó lọt vào cụm khỏe mạnh, Leader đương nhiệm sẽ lập tức thoái vị (`step down`) dù nút cô lập kia có log cũ không bao giờ thắng cử! **PreVote** thêm một vòng hỏi thăm không tăng term trước khi thực sự ứng cử: các nút khỏe mạnh còn đang nhận heartbeat từ Leader hợp lệ sẽ từ chối PreVote, ngăn chặn hoàn toàn gián đoạn cụm.
- **Tại sao đọc trực tiếp từ bộ nhớ Leader KHÔNG đảm bảo Linearizability?** Giả sử Leader cũ $L_1$ vừa bị chia cắt mạng (partitioned) mà chưa biết cụm đa số đã bầu Leader mới $L_2$ và commit dữ liệu mới $v_2$. Nếu client gửi lệnh đọc tới $L_1$ và $L_1$ trả ngay $v_1$ từ RAM cục bộ, hệ thống đã trả **stale read — vi phạm Linearizability**!
- **Hai giải pháp đọc tuyến tính hóa:**
  1. **`ReadIndex` (an toàn không phụ thuộc đồng hồ — chuẩn trong etcd `[S186]`):** Khi nhận yêu cầu đọc, Leader ghi nhận `readIndex = commitIndex` (yêu cầu Leader đã commit ít nhất 1 mục trong term hiện tại, ví dụ no-op đầu nhiệm kỳ), sau đó phát 1 vòng heartbeat tới đa số nút để xác nhận mình *vẫn là Leader hợp lệ tại thời điểm đó*, rồi chờ máy trạng thái cục bộ chạy tới `lastApplied >= readIndex` trước khi trả dữ liệu. Tốn 1 RTT nhẹ (không cần ghi đĩa như ghi log!).
  2. **Leader Leases (nhanh 0 RTT nhưng phụ thuộc đồng hồ!):** Leader giả định trong khoảng `electionTimeout` sau lần nhận heartbeat quorum gần nhất, không nút nào có thể bầu Leader mới, nên tự trả đọc cục bộ. **Rủi ro chết người:** Nếu Leader bị GC pause, OS scheduling stall hoặc clock drift lớn hơn giả định tốc độ đồng hồ, lease hết hạn mà Leader không biết $\implies$ **vi phạm Linearizability!**
- **Đánh đổi đọc trong thực tế (etcd v3.7 `[S186]`):** Mặc định mọi KV API của etcd bảo đảm **durability và strict serializability (linearizability)** trên global revision thông qua Raft `ReadIndex`; tuy nhiên etcd cung cấp tùy chọn **`Serializable` read** cho phép đọc thẳng từ trạng thái cục bộ một thành viên để cắt bỏ 1 RTT consensus, chấp nhận rủi ro đọc dữ liệu hơi cũ so với quorum `[S186]`. Ngoài ra, Watch API của etcd bảo đảm các sự kiện được giao **có thứ tự (ordered), duy nhất (unique), tin cậy (reliable) và nguyên tử (atomic)** trong cửa sổ revision chưa bị compaction `[S186]`.

---

## 4. Tương đương Cấu trúc: Multi-Paxos, Raft và Viewstamped Replication (VSR — TigerBeetle)

Dù thuật ngữ khác nhau, **Multi-Paxos**, **Raft** `[S168]` và **Viewstamped Replication (VSR)** `[S178]` đều là các hiện thân của cùng một bản chất toán học về đồng thuận CFT trong mô hình partial synchrony:

| Khái niệm cốt lõi | Multi-Paxos | Raft `[S168]` | Viewstamped Replication (VSR / TigerBeetle `[S178]`) |
|---|---|---|---|
| Kỷ nguyên lãnh đạo | Ballot / Proposal Number | Term | View Number |
| Vai trò nút | Proposer / Acceptor / Learner | Leader / Candidate / Follower | Primary / Backup |
| Chọn Leader & đồng bộ lịch sử | Phase 1 (`Prepare` / `Promise`) | `RequestVote` (Log Up-to-Date restriction) | `StartViewChange` / `DoViewChange` / `StartView` |
| Sao chép mục log bình thường | Phase 2 (`Accept` / `Accepted`) | `AppendEntries` | `Prepare` / `PrepareOk` |
| Xác nhận áp dụng | `Commit` / `Learn` | `leaderCommit` trong `AppendEntries` | `Commit` (piggybacked trên `Prepare` hoặc heartbeat) |
| Xử lý lỗ hổng log | Cho phép lỗ hổng (out-of-order fill) | **Cấm lỗ hổng** (chỉ nối liên tiếp từ Leader) | Liên tiếp theo `op` number trên Primary |

### Điểm nhấn kiến trúc TigerBeetle (VSR + Flexible Quorums + Storage Fault Tolerance) `[S178]`
Trong hệ CSDL kế toán hiệu năng cực cao như TigerBeetle `[S178]`:
1. **Strict Serializability trên một core duy nhất** kết hợp end-to-end idempotency, loại bỏ hoàn toàn contention khóa đa luồng trên hot path `[S178]`.
2. **Flexible Quorums trên cụm số chẵn (ví dụ $N = 6$):** Theo nguyên lý Howard et al., đồng thuận không nhất thiết yêu cầu $Q_{\text{replication}} = Q_{\text{view\_change}} = \lfloor N/2 \rfloor + 1$; chỉ cần thỏa **hai bất đẳng thức giao nhau**:
   $$Q_{\text{rep}} + Q_{\text{vc}} > N \quad \text{và} \quad 2 \cdot Q_{\text{vc}} > N$$
   Với cụm $N = 6$ (đã kiểm chứng bằng Python): chọn **$Q_{\text{rep}} = 3$ và $Q_{\text{vc}} = 4$** cho $3 + 4 = 7 > 6$ (mọi view change chắc chắn thấy mọi mục đã commit!) và $4 + 4 = 8 > 6$ (không bao giờ có 2 view change đồng thời tách rời!). Ngược lại, chọn ngược lại $Q_{\text{rep}} = 4, Q_{\text{vc}} = 3$ là **SAI AN TOÀN** vì $2 \times 3 = 6 \not> 6$ (hai nhóm 3 nút rời nhau có thể cùng bầu 2 Primary song song!). Với $Q_{\text{rep}} = 3$ trên $N = 6$, hot path ghi chỉ cần chờ 2 backup nhanh nhất (cộng Primary = 3) giúp giảm mạnh p99 tail latency!
3. **Storage Fault Tolerance & Protocol Aware Recovery (PAR) `[S178]`:** Mô hình CFT cổ điển giả định đĩa không bao giờ bị lỗi cục bộ (bit-rot, misdirected write, torn write). TigerBeetle gắn checksum và **hash-chain** xuyên suốt toàn bộ nhật ký lẫn dữ liệu lưu trữ để phát hiện tức thời mọi hỏng hóc hoặc giả mạo (`no corruption or tampering`), kết hợp **Protocol Aware Recovery** để sửa sector hỏng từ các replica khỏe mà không cắt ngắn (truncate) mù quáng dữ liệu đã commit, và kiểm chứng bằng bộ mô phỏng tất định **VOPR ở tốc độ 1000x** `[S178]`.

---

## 5. Toán học Quorum, Tại sao Naive $R + W > N$ Thất bại và Fencing Tokens

### 5.1. Bảng Toán học Quorum và Ngưỡng Chịu lỗi (đã kiểm chứng bằng Python)

| Quy mô cụm $N$ | CFT Majority Quorum $Q = \lfloor N/2 \rfloor + 1$ | Số nút crash chịu được $f = N - Q$ | Tỷ lệ chịu lỗi CFT | BFT tương ứng ($N = 3f+1, Q = 2f+1$) | Ghi chú vận hành |
|---|---|---|---|---|---|
| $N = 3$ | $Q = 2$ | $f = 1$ | $33.33\%$ | Không đủ cho $f=1$ BFT | Cụm tối thiểu production; mất 1 nút là hết dự phòng bảo trì |
| $N = 4$ | $Q = 3$ | $f = 1$ | $25.00\%$ | $f = 1,\; Q = 3$ | CFT **tệ hơn $N=3$**: chịu lỗi vẫn chỉ $1$ nút nhưng phải chờ $3$ nút thay vì $2$! |
| $N = 5$ | $Q = 3$ | $f = 2$ | $40.00\%$ | $f = 1,\; Q = 3$ | Chuẩn vàng CFT: chịu được 1 nút bảo trì + 1 nút crash bất ngờ |
| $N = 6$ | $Q = 4$ (hoặc Flexible $Q_{\text{rep}}=3, Q_{\text{vc}}=4$) | $f = 2$ (chuẩn) | $33.33\%$ | $f = 1,\; Q = 3$ | Số chẵn chỉ có lợi khi dùng Flexible Quorums (như VSR/TigerBeetle) |
| $N = 7$ | $Q = 4$ | $f = 3$ | $42.86\%$ | $f = 2,\; Q = 5$ | Dùng cho cụm liên vùng chịu mất cả 1 AZ + thêm 1 nút hỏng |

### 5.2. Tại sao Dynamo Quorum Ngây thơ $R + W > N$ KHÔNG Bảo đảm Linearizability?
Nhiều tài liệu phổ thông viết nhầm: *"Chỉ cần cấu hình $R + W > N$ (ví dụ $N=3, W=2, R=2$) là đạt Strong Consistency / Linearizability."* **Khẳng định này SAI** vì ít nhất 4 lý do kỹ thuật:

1. **Đọc đồng thời khi lệnh ghi đang lan truyền dở dang (In-flight Partial Write — đã kiểm chứng bằng Python):**
   Xét cụm $N = 3$ ($\{N_1, N_2, N_3\}$) ban đầu đều giữ `(val=0, ver=0)`. Một Writer bắt đầu ghi `(val=1, ver=1)` với $W = 2$: gói ghi đã chạm $N_1$, nhưng đang bị trễ trên đường tới $N_2$ và $N_3$. Trạng thái tức thời: `N1=(1,1), N2=(0,0), N3=(0,0)`.
   - **Reader 1** đọc với $R = 2$ trúng tập $\{N_1, N_2\}$ $\implies$ thấy `max version = (1, 1)` $\implies$ trả về **`1`** và kết thúc!
   - **Reader 2** bắt đầu **SAU** khi Reader 1 đã kết thúc (trước khi ghi tới $N_2$, và không có synchronous read-repair chặn trước khi trả lời) đọc với $R = 2$ trúng tập $\{N_2, N_3\}$ $\implies$ chỉ thấy `(0, 0)` $\implies$ trả về **`0`**!
   - Giá trị bị "giật lùi" từ `1` về `0` sau khi `1` đã được quan sát theo thời gian thực $\implies$ **vi phạm trắng trợn Linearizability**! (Thuật toán **ABD** — Attiya, Bar-Noy, Dolev — sửa lỗi này bằng cách bắt Reader phải **ghi lại (write-back / synchronous read-repair)** giá trị mới nhất tới một quorum trước khi trả kết quả về client!)
2. **Sloppy Quorums và Hinted Handoff:** Khi có partition, nút ghi tạm sang một nút ngoài tập sở hữu chính; lúc này tập $W$ và tập $R$ thực tế **không còn giao nhau** dù $R + W > N$.
3. **Ghi đồng thời không có thứ tự toàn cục (Concurrent Writers):** Hai lệnh ghi song song dựa vào wall clock LWW có thể âm thầm xóa mất nhau (`221`).
4. **Hỏng một nút có dữ liệu mới nhất trước khi phục hồi đủ $W$:** Nếu nút $N_1$ giữ giá trị mới nhất chết và được thay bằng ổ đĩa trống hoặc snapshot cũ, số bản sao chứa giá trị mới giảm xuống dưới $W$, làm mất giao điểm với $R$.

### 5.3. Khóa Phân tán (Distributed Locks) và Fencing Tokens `[S179]`
Martin Kleppmann `[S179]` phân biệt hai mục đích hoàn toàn khác nhau của khóa phân tán:
- **Efficiency (hiệu quả):** Tránh hai worker làm lặp cùng một công việc tốn kém (ví dụ gửi email báo cáo) — nếu khóa thỉnh thoảng lọt, hậu quả nhỏ chấp nhận được.
- **Correctness (tính đúng đắn):** Ngăn hai tiến trình cùng ghi đè một tệp sổ cái hoặc giải ngân hai lần — **nếu khóa bị lọt là hỏng dữ liệu hoặc mất tiền!**

**Tại sao TTL/Lease thuần túy (và các giao thức dựa vào giả định đồng hồ như Redlock) có thể vi phạm Safety `[S179]`:**
```
Client 1: ──[Lấy Lock, token=33, TTL=10s]──► t=2s: === STOP-THE-WORLD GC PAUSE (15s!) ===► t=17s: Ghi Storage (token=33) ❌ BỊ TỪ CHỐI!
Lock Svc:    t=0: Cấp token=33              t=10s: Hết TTL!   t=11s: Cấp token=34 cho C2
Client 2:                                                     ──[Lấy Lock, token=34]──► t=12s: Ghi Storage (token=34) ✅ THÀNH CÔNG
Storage :                                                                               last_token = 34       Kiểm tra 33 < 34 ──► REJECT!
```

1. Tại $t = 0\text{ s}$, Client 1 lấy được khóa hợp lệ với thời hạn TTL $= 10\text{ s}$.
2. Tại $t = 2\text{ s}$, ngay trước khi gửi lệnh ghi xuống storage server, Client 1 rơi vào **stop-the-world GC pause** (hoặc swap page fault / trễ mạng) kéo dài $15\text{ s}$!
3. Tại $t = 10\text{ s}$, lease của Client 1 hết hạn; tại $t = 11\text{ s}$, Client 2 lấy được khóa hợp lệ và tại $t = 12\text{ s}$ ghi dữ liệu mới xuống storage.
4. Tại $t = 17\text{ s}$, Client 1 tỉnh dậy — **hoàn toàn không hay biết mình vừa ngủ quên $15\text{ s}$** — và gửi gói ghi cũ xuống storage, **phá hủy dữ liệu của Client 2**!

**Cơ chế phòng thủ duy nhất đúng chuẩn Safety — Fencing Tokens `[S179]`:**
- Dịch vụ khóa (chạy trên consensus như Raft/ZooKeeper/etcd, không phải cụm bất đồng bộ dựa vào wall clock `[S179]`) phải cấp kèm mỗi lần nhận khóa một **fencing token** (số nguyên tăng đơn điệu nghiêm ngặt, ví dụ `33`, rồi `34`, `35` — chính là Raft log index / etcd revision!).
- **Tài nguyên đích (Storage Server / Ledger DB) bắt buộc phải tự kiểm tra token:** Storage lưu `max_seen_token` (hiện là `34` từ Client 2). Khi gói ghi trễ của Client 1 mang token `33` tới, storage thấy `33 < 34` và **từ chối tuyệt đối** `[S179]`.
- **Hệ quả kiến trúc sâu sắc:** Nếu storage server đã có khả năng kiểm tra điều kiện nguyên tử (`Compare-And-Swap` theo token/version), bản thân nó đã tham gia thực thi tính đúng đắn; không bao giờ có thể bảo vệ correctness chỉ bằng một lock service đứng ngoài mà storage hoàn toàn "mù" với token!

---

## 6. Tóm tắt Trade-offs và Failure Modes Thực chiến

| Điểm rủi ro | Nguyên nhân gốc | Cách phát hiện & khắc phục |
|---|---|---|
| **Mất dữ liệu đã commit sau failover (Figure 8)** | Commit nhầm mục log của term cũ bằng đếm đa số `[S168]` | Chỉ commit mục thuộc `currentTerm`; phát ngay 1 entry `no-op` khi Leader vừa nhậm chức |
| **Split-brain khi thay đổi quy mô cụm** | Chuyển thẳng $C_{\text{old}} \to C_{\text{new}}$ tạo các cặp quorum rời nhau ($9.375\%$ cấu hình rollout ở $3 \to 5$) | Dùng **Joint Consensus** ($C_{\text{old,new}}$) hoặc **Single-Server Step Change** |
| **Bão bầu cử (Election Storm)** | Nút bị cô lập tăng term vô hạn rồi làm rớt Leader khi nối lại mạng | Bật **PreVote** và `CheckQuorum` |
| **Stale Read từ Leader cũ bị cô lập** | Trả đọc cục bộ không xác minh quyền Leader hoặc dùng Leader Lease khi có GC pause / clock drift | Dùng **`ReadIndex`** (quorum heartbeat) cho đường đọc cần Linearizability `[S186]` |
| **Zombie Writer ghi đè sổ cái** | Dựa vào lock TTL không có kiểm tra token phía storage `[S179]` | Bắt buộc **monotonically increasing fencing token** (ví dụ Raft/etcd revision) được storage kiểm tra nguyên tử |
| **Silent Disk Corruption trên cụm CFT** | Giả định ổ đĩa chỉ crash-stop chứ không hỏng dữ liệu cục bộ | End-to-end checksums + hash-chained log + Protocol Aware Recovery `[S178]` |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo xác suất trễ đuôi kết hợp mô phỏng phân vùng cụm Raft 5 nút.*

```mermaid
stateDiagram-v2
    [*] --> Follower
    Follower --> Candidate: Election Timeout (PreVote)
    Candidate --> Leader: Majority Quorum Votes
    Candidate --> Follower: Higher Term Seen
    Leader --> Follower: Higher Term / Step Down
```

![Hình tham khảo xác suất trễ đuôi kết hợp mô phỏng phân vùng cụm Raft 5 nút.](../assets/figures/16_lsm_bloom_and_tail_fanout.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`raft-consensus`)](../docs/visual-lab/index.html#sim=raft-consensus)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Câu hỏi Tự kiểm tra (Learner Self-Checks)

1. Hãy chứng minh bằng phản chứng: trong Raft `[S168]`, tại sao nếu hai nút có cùng `(index, term)` trong log thì toàn bộ phần log trước `index` của chúng chắc chắn giống hệt nhau? Giả định nào của `AppendEntries` có thể bị phá vỡ nếu đĩa ghi lại thứ tự sai?
2. Trong tình huống Raft Figure 8(c) với 5 nút đã phân tích ở Mục 3.3, tại sao Leader $S_1$ phát một mục `no-op` ngay khi vừa thắng cử ở Term 4 không chỉ giải quyết được vấn đề an toàn commit mục cũ `(2, 2)`, mà còn là điều kiện tiên quyết cho cơ chế đọc **`ReadIndex`**?
3. Với cụm $N = 6$ nút dùng Flexible Quorums (VSR / TigerBeetle `[S178]`), hãy chứng minh cặp $(Q_{\text{rep}} = 3, Q_{\text{vc}} = 4)$ đảm bảo an toàn trong khi cặp $(Q_{\text{rep}} = 4, Q_{\text{vc}} = 3)$ có thể gây split-brain.
4. Một hệ thống cấu hình cụm 4 nút Raft thay vì 3 nút với kỳ vọng "thêm 1 nút để chịu lỗi tốt hơn". Hãy dùng toán học quorum phân tích tại sao cụm 4 nút thực chất **kém sẵn sàng hơn** cụm 3 nút trong mô hình CFT majority.
5. Một kỹ sư nói: *"Tôi đã kiểm tra `now < lock_expiry_time - 2s` ngay trước câu lệnh `storage.write()` của Client 1 để tạo khoảng đệm 2 giây, vậy không cần fencing token nữa."* Hãy chỉ ra chính xác 2 tình huống vật lý khiến khoảng đệm 2 giây này vẫn thất bại theo phân tích của Kleppmann `[S179]`.

---

## Từ khóa tìm kiếm và bước tiếp theo

**Search keywords:** `"Ongaro Ousterhout Raft Figure 8 Leader Completeness"`, `"Raft Joint Consensus vs single-server membership change"`, `"Raft PreVote ReadIndex vs Leader Leases"`, `"Viewstamped Replication Revisited TigerBeetle flexible quorums PAR"`, `"etcd API guarantees strict serializability ReadIndex Serializable read"`, `"why Dynamo R+W>N is not linearizable ABD algorithm"`, `"Kleppmann how to do distributed locking fencing tokens Redlock"`.

**Bước tiếp theo:** Khám phá tầng lưu trữ đĩa thực thi độ bền vững phía dưới consensus log tại [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]], mở rộng sang giao dịch đa phân mảnh tại [[225 - Distributed Transactions Sharding and Partitioning Engines]], và liên hệ với thiết kế sàn giao dịch tại [[74 - Consensus and Execution Separation]] và [[75 - State Management and Snapshotting]]. Thử thách xây dựng Raft / RSM engine từ đầu tại [[253 - Master Zero-Library and Systems Project Briefs]] và luyện câu hỏi chẩn đoán sâu tại [[251 - Master Onsite Diagnostic and Specialist Interview Questions]].
