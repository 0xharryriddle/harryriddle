---
title: 222 - Consistency Models Linearizability and Isolation Levels
tags: [distributed-systems/consistency, distributed-systems/isolation, databases/transactions]
aliases: ["Consistency Models Linearizability and Isolation Levels", "Mô hình Nhất quán Linearizability và Cấp độ Cô lập"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Mô hình Nhất quán (Consistency Models), Linearizability và Cấp độ Cô lập Giao dịch

## 1. Mục tiêu, Tiên quyết và Khung năng lực L0–L4

Trong kỹ nghệ hệ thống, từ *"consistency"* bị lạm dụng tới mức trở nên mơ hồ: chữ **C** trong ACID (bất biến nghiệp vụ ứng dụng), chữ **C** trong CAP (Linearizability) và *"consistent read"* của một cụm replica mang ba ý nghĩa hoàn toàn khác nhau. Bài học này trình bày chính xác hai nhánh trong hệ phân cấp **Jepsen Consistency Models** `[S169]`: **mô hình nhất quán đơn đối tượng (Single-Object / Data-Centric)** và **cấp độ cô lập giao dịch đa đối tượng (Multi-Object Isolation)**, kèm định nghĩa hình thức, phản ví dụ trace cụ thể và lý do sổ cái tài chính ([[113 - Ledger Design and Invariants]]) không thể thỏa hiệp tùy tiện.

- **Tiên quyết:** Đọc [[221 - Time Clocks Ordering and Impossibility Results]] (quan hệ *happens-before*, định lý CAP) và [[114 - Reliable Financial APIs and Events]]. Mọi nguồn `[S05]`, `[S169]`, `[S170]` được ghi đầy đủ tại [[140 - Verified Source Register]].
- **Lộ trình cấp độ:**
  - **L0:** Phân biệt Linearizability (đơn đối tượng) với Serializability (giao dịch đa đối tượng) và hiểu Consistency Model bản chất là một **safety property** định nghĩa tập lịch sử hợp lệ `[S169]`.
  - **L1:** Phân biệt Read-Your-Writes, Monotonic Reads, Eventual Consistency; nhận diện Dirty Read, Lost Update và Write Skew trong giao dịch SQL `[S05]`.
  - **L2:** Chứng minh bằng trace sự khác nhau giữa Linearizability và Sequential Consistency; giải thích toán học của CvRDT/CmRDT và giới hạn bất biến không đơn điệu (non-monotonic invariants).
  - **L3:** Phân tích trọn vẹn hệ phân loại anomaly của Adya (`G0`, `G1a/b/c`, `G2-item`, `G2`), cơ chế phát hiện *dangerous structures* (`rw-antidependency`) của Serializable Snapshot Isolation (SSI) và vòng lặp retry trên serialization failure `[S05]`.
  - **L4:** Lựa chọn mô hình nhất quán tối ưu chi phí/độ trễ cho từng đường dẫn nghiệp vụ (hot-path ledger vs read-only analytics vs CRDT edge state) và thiết kế checker kiểm chứng lịch sử tự động ([[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]]).

---

## 2. Hệ phân cấp Consistency Models theo Jepsen `[S169]`

Về mặt hình thức, một **consistency model** là một *safety property* quy định tập hợp tất cả các **histories** (chuỗi các sự kiện gọi `invoke` và trả về `response` của client) được coi là hợp lệ mà hệ thống phân tán được phép tạo ra `[S169]`. Mô hình càng mạnh thì tập histories hợp lệ càng nhỏ (cấm nhiều anomaly hơn), dễ lập trình ứng dụng hơn nhưng thường đắt đỏ hơn về độ trễ đồng bộ và tính sẵn sàng khi có phân mảnh mạng.

```
         SINGLE-OBJECT (Data-Centric)                  MULTI-OBJECT (Transactional)
         ────────────────────────────                  ────────────────────────────
                                       ┌──────────────────────────┐
                                       │  Strict Serializability  │  = Linearizability + Serializability
                                       │  (External Consistency)  │
                                       └────────┬────────┬────────┘
                      ┌─────────────────────────┘        └─────────────────────────┐
                      ▼                                                            ▼
            ┌───────────────────┐                                        ┌───────────────────┐
            │  Linearizability  │  (Real-time order)                     │  Serializability  │  (Global serial tx order)
            └─────────┬─────────┘                                        └─────────┬─────────┘
                      ▼                                                            ▼
         ┌────────────────────────┐                                   ┌────────────────────────┐
         │ Sequential Consistency │  (Global order, no real-time)     │ Snapshot Isolation (SI)│  (Cho phép Write Skew!)
         └────────────┬───────────┘                                   └────────────┬───────────┘
                      ▼                                                            ▼
           ┌──────────────────────┐                                      ┌───────────────────┐
           │  Causal Consistency  │  ◄── Mạnh nhất đạt được cùng         │  Repeatable Read  │
           │  + Session Guarantees│      Total Availability dưới P!      └─────────┬─────────┘
           └──────────┬───────────┘                                                ▼
                      ▼                                                   ┌──────────────────┐
           ┌──────────────────────┐                                       │  Read Committed  │
           │ Eventual Consistency │                                       └──────────────────┘
           │       / CRDTs        │
           └──────────────────────┘
```

*(Lưu ý kỹ thuật: Trên thực tế, chuẩn SQL-92 định nghĩa Repeatable Read yếu hơn Snapshot Isolation ở một số điểm và cho phép Phantom, nhưng các hệ CSDL MVCC hiện đại như PostgreSQL cài đặt `REPEATABLE READ` bằng chính Snapshot Isolation `[S05]`.)*

---

## 3. Các Mô hình Nhất quán Đơn đối tượng (Single-Object / Data-Centric)

### 3.1. Linearizability (Atomic Consistency / Strong Consistency) `[S170]`
Được hình thức hóa bởi Herlihy & Wing (1990) và tổng hợp tại Jepsen `[S170]`, **Linearizability** là mô hình nhất quán mạnh nhất cho thao tác trên **một đối tượng đơn lẻ** (ví dụ một thanh ghi đọc/ghi, một khóa key-value, hoặc một hàng đợi):

1. **Điểm tuyến tính hóa nguyên tử (Atomic Linearization Point):** Mỗi thao tác $op$ có khoảng thời gian thực từ lúc gọi $t_{\text{inv}}(op)$ đến lúc nhận kết quả $t_{\text{res}}(op)$. Lịch sử là *linearizable* nếu và chỉ nếu với mọi thao tác hoàn tất (và một tập con các thao tác đang dang dở), tồn tại một điểm thời gian $t^*(op) \in [t_{\text{inv}}(op), t_{\text{res}}(op)]$ sao cho toàn bộ thao tác có vẻ thực thi **tức thời tại $t^*(op)$** theo đúng đặc tả tuần tự của đối tượng đó `[S170]`.
2. **Tôn trọng thứ tự thời gian thực (Real-Time Ordering):** Nếu $t_{\text{res}}(op_1) < t_{\text{inv}}(op_2)$ (tức $op_1$ đã hoàn tất trước khi $op_2$ bắt đầu theo đồng hồ vật lý bên ngoài), thì bắt buộc $t^*(op_1) < t^*(op_2)$ — ngay cả khi hai client không hề giao tiếp qua hệ thống! Một khi giá trị mới đã được bất kỳ client nào quan sát thấy (hoặc một thao tác ghi đã trả về thành công), **không một client nào sau đó được phép đọc lại giá trị cũ (no stale reads / recency guarantee)**.
3. **Tính hợp thành (Composability / Locality):** Đây là thuộc tính toán học quý giá nhất của Linearizability: nếu đối tượng $X$ là linearizable và đối tượng $Y$ là linearizable độc lập nhau, thì hệ thống gộp $\{X, Y\}$ **vẫn là linearizable** (thuộc tính mà Sequential Consistency *không* có!). Tuy nhiên, Linearizability chỉ ràng buộc từng thao tác đơn lẻ; nó **không** gom nhiều thao tác trên nhiều khóa thành một giao dịch nguyên tử (muốn vậy phải lên Strict Serializability `[S170]`).
4. **Cái giá theo định lý CAP `[S170]`:** Linearizability **không thể** đồng thời duy trì *total availability* (hay *sticky availability*) khi xảy ra network partition, và độ trễ tối thiểu của các thao tác tỷ lệ với độ trễ truyền tin giữa các nút trong cụm (Attiya–Welch lower bound).

### 3.2. Sequential Consistency
Được định nghĩa bởi Lamport (1979): một lịch sử là **sequentially consistent** nếu tồn tại một **thứ tự toàn phần** (global total order) trên mọi thao tác sao cho:
- Phù hợp với đặc tả tuần tự của đối tượng; và
- Tôn trọng **program order** của từng tiến trình/client riêng lẻ ($op_1 <_{\text{po}} op_2$ trên cùng client $\implies op_1$ đứng trước $op_2$ trong thứ tự toàn phần).

Khác biệt chí tử so với Linearizability: **Sequential Consistency bỏ ràng buộc thời gian thực ($t_{\text{res}}(op_1) < t_{\text{inv}}(op_2)$)!** Một client B hoàn toàn có thể bị "trễ nhịp" so với client A theo đồng hồ ngoài, miễn là lịch sử toàn cụm vẫn sắp xếp được thành một dây chuyền hợp lý không đảo thứ tự nội bộ của từng client. Ngoài ra, Sequential Consistency **không có tính hợp thành** (hai thanh ghi sequentially consistent riêng lẻ ghép lại có thể tạo chu trình vi phạm sequential consistency!).

#### Ví dụ trace minh họa: Sequentially Consistent nhưng KHÔNG Linearizable (synthetic, đã kiểm chứng bằng Python)
Xét một thanh ghi $x$ khởi tạo bằng $0$ với 3 thao tác từ hai client độc lập:

| Thao tác | Client | Loại | Khoảng thời gian thực `[invoke, response]` | Kết quả |
|---|---|---|---|---|
| `W1` | Client A | `Write(x, 1)` | `[1, 2]` | `ok` |
| `R1` | Client B | `Read(x)` | `[3, 4]` | `0` |
| `R2` | Client B | `Read(x)` | `[5, 6]` | `1` |

```
Thời gian thực t:  1     2     3     4     5     6
Client A:          ├──W1(x=1)──┤
Client B:                      ├──R1(x)->0─┤     ├──R2(x)->1─┤
```

Kiểm chứng toàn bộ $3! = 6$ hoán vị thứ tự toàn phần (đã xác minh bằng Python):
- **Linearizable?** **KHÔNG (tập thứ tự hợp lệ = $\emptyset$)!** Vì $t_{\text{res}}(W_1) = 2 < 3 = t_{\text{inv}}(R_1)$, ràng buộc thời gian thực ép `W1` phải đứng trước `R1`. Nếu `W1` đứng trước `R1`, giá trị thanh ghi lúc `R1` đọc bắt buộc phải là $1$, mâu thuẫn với kết quả `R1 -> 0`.
- **Sequentially Consistent?** **CÓ (duy nhất 1 thứ tự hợp lệ: `[R1, W1, R2]`)!** Trong thứ tự `[R1(x)->0, W1(x=1), R2(x)->1]`, đặc tả thanh ghi hoàn toàn đúng (đọc $0$, ghi $1$, đọc $1$), và program order của Client B (`R1` trước `R2`) được tôn trọng trọn vẹn!

### 3.3. Causal Consistency và Bốn Bảo đảm Phiên (Session Guarantees)
**Causal Consistency** chỉ yêu cầu mọi nút quan sát các thao tác có quan hệ nhân quả *happens-before* ($a \to b$, xem [[221 - Time Clocks Ordering and Impossibility Results]]) theo đúng thứ tự đó; các thao tác đồng thời ($a \parallel b$) có thể được các nút khác nhau quan sát theo thứ tự khác nhau.

**Định lý nền tảng (Mahajan et al. / Attiya et al.):** **Causal Consistency là mô hình nhất quán mạnh nhất có thể đạt được đồng thời với Total Availability dưới Network Partition (CAP-available)!** Nếu muốn mạnh hơn Causal (lên Sequential hoặc Linearizable), hệ thống buộc phải chấp nhận từ chối phục vụ (block/abort) ở phía thiểu số khi chia cắt mạng.

Ở góc độ lập trình viên ứng dụng, các hệ thống không linearizable thường cung cấp 4 **Session Guarantees** (Terry et al., 1994) để tránh trải nghiệm "điên rồ" cho người dùng trên cùng một phiên:
1. **Read-Your-Writes (RYW):** Sau khi client ghi giá trị $v$, mọi lần đọc tiếp theo trong cùng phiên đó phải thấy $v$ hoặc giá trị mới hơn $v$ (tránh cảnh người dùng vừa cập nhật hồ sơ/chuyển tiền xong nhấn F5 lại thấy biến mất).
2. **Monotonic Reads:** Nếu client đã đọc được phiên bản $v_2$, lần đọc sau trong cùng phiên không bao giờ bị "quay ngược thời gian" về phiên bản cũ $v_1$ (thường xảy ra khi load balancer trỏ lần đọc 1 tới replica nhanh, lần đọc 2 tới replica trễ).
3. **Monotonic Writes:** Hai lệnh ghi liên tiếp $W_1, W_2$ của cùng một client phải được áp dụng theo đúng thứ tự $W_1$ trước $W_2$ trên mọi replica.
4. **Writes-Follow-Reads (Session Causality):** Nếu client đọc được giá trị từ $W_1$ rồi phát sinh lệnh ghi $W_2$ (ví dụ đọc câu hỏi rồi đăng bình luận trả lời), mọi replica phải áp dụng $W_1$ trước $W_2$ (tránh thấy câu trả lời trước câu hỏi).

*(Tổ hợp cả 4 Session Guarantees tương đương với **Causal+ / Causal Consistency trên phiên** nếu mở rộng xuyên tiến trình qua context propagation.)*

### 3.4. Eventual Consistency và CRDTs (Conflict-Free Replicated Data Types)
**Eventual Consistency** chỉ là một **liveness property** yếu: *nếu ngừng mọi lệnh ghi mới đủ lâu, cuối cùng mọi replica sẽ hội tụ về cùng một giá trị*. Nó không nói gì về giá trị trả về trong quá trình hội tụ (Strong Eventual Consistency — SEC — bổ sung điều kiện safety: hai replica nhận cùng một tập cập nhật theo bất kỳ thứ tự nào đều có trạng thái tức thì giống hệt nhau).

**CRDTs** đạt được Strong Eventual Consistency hoàn toàn không cần đồng thuận (coordination-free) bằng cấu trúc đại số:
- **State-based CRDT (CvRDT — Convergent):** Trạng thái các replica tạo thành một **join-semilattice** $(S, \sqcup)$ với phép hợp nhất (merge) $\sqcup$ thỏa 3 tiên đề toán học:
  1. **Giao hoán (Commutativity):** $a \sqcup b = b \sqcup a$ (không phụ thuộc thứ tự gói tin đến).
  2. **Kết hợp (Associativity):** $(a \sqcup b) \sqcup c = a \sqcup (b \sqcup c)$ (không phụ thuộc cách gom nhóm).
  3. **Lũy đẳng (Idempotence):** $a \sqcup a = a$ (an toàn hoàn toàn trước trùng lặp gói tin mạng!).
  Ví dụ: **G-Counter** lưu vector đếm theo từng nút $c = (c_1, \dots, c_N)$ với phép hợp nhất lấy $\max$ theo từng tọa độ; **PN-Counter** ghép hai G-Counter $(P, N)$ có giá trị $\sum_i P[i] - \sum_i N[i]$.
- **Op-based CRDT (CmRDT — Commutative):** Thay vì gửi toàn bộ trạng thái (tốn băng thông), nút chỉ phát sóng phép toán (operations) có tính **giao hoán** ($op_1 \circ op_2 = op_2 \circ op_1$). Đánh đổi: CmRDT đòi hỏi tầng truyền tin cung cấp **causal broadcast không trùng lặp** (nếu phép toán không lũy đẳng, gửi trùng sẽ cộng hai lần!).

#### Tại sao CRDT KHÔNG THỂ bảo vệ bất biến số dư không âm (Non-Negative Balance Invariant)?
Theo **Định lý CALM (Consistency As Logical Monotonicity)**, chỉ những bài toán **đơn điệu** mới giải được mà không cần phối hợp (coordination-free). Ràng buộc số dư không âm $B \ge 0$ (hoặc tổng số dư hai tài khoản $A + B \ge 1000$ trong [[113 - Ledger Design and Invariants]]) là một bất biến **không đơn điệu**: một khoản rút mới có thể biến trạng thái hợp lệ thành bất hợp lệ.

**Ví dụ số minh họa (synthetic, đã kiểm chứng bằng Python):** Giả sử tài khoản có số dư ban đầu $100$ được nhân bản bằng PN-Counter trên 2 vùng bị chia cắt mạng (Partition):
- Vùng 1 nhận lệnh rút $70$: kiểm tra cục bộ $100 - 70 = 30 \ge 0$ (hợp lệ!) $\implies$ ghi nhận $N_1 = 70$.
- Vùng 2 đồng thời nhận lệnh rút $70$: kiểm tra cục bộ $100 - 70 = 30 \ge 0$ (hợp lệ!) $\implies$ ghi nhận $N_2 = 70$.
- Khi mạng nối lại, PN-Counter hợp nhất hoàn toàn sạch sẽ không xung đột cú pháp về giá trị: $100 - 70 - 70 = -40 < 0$!
CRDT đảm bảo **hội tụ (convergence)**, tuyệt đối **không** đảm bảo **bất biến giới hạn xuyên replica (global invariant preservation)**. Để bảo vệ $B \ge 0$ không cần khóa toàn cục trên mọi giao dịch, hệ thống phải tách ngân sách cục bộ (*escrow / bounded counter* — cấp trước cho Vùng 1 hạn mức $50$, Vùng 2 hạn mức $50$) hoặc bắt buộc chạy qua đồng thuận/giao dịch chặt (`223`, `225`).

---

## 4. Cấp độ Cô lập Giao dịch Đa đối tượng (Transactional Isolation Levels)

Khi một nghiệp vụ đọc và ghi **nhiều đối tượng/khóa** trong một giao dịch (ví dụ chuyển tiền ghi Nợ tài khoản A và ghi Có tài khoản B, hay kiểm tra tổng ký quỹ chéo), Linearizability đơn lẻ là không đủ. Ta bước sang không gian các cấp độ cô lập giao dịch `[S169]`, `[S05]`.

### 4.1. Hệ phân loại Anomaly của Adya (Đồ thị Phụ thuộc DSG) `[S169]`
Chuẩn SQL-92 cũ định nghĩa các cấp độ cô lập bằng 3 hiện tượng mô tả bằng lời (Dirty Read, Non-repeatable Read, Phantom) vốn mơ hồ với cơ sở dữ liệu MVCC. Atul Adya (1999) — được Jepsen chuẩn hóa `[S169]` — thay thế bằng **Direct Serialization Graph (DSG)** với 3 loại cạnh phụ thuộc giữa giao dịch $T_i$ và $T_j$:
- **Write-Write (`ww`):** $T_i$ ghi phiên bản $x_i$, sau đó $T_j$ ghi đè phiên bản kế tiếp $x_j$.
- **Write-Read (`wr`):** $T_i$ ghi $x_i$, sau đó $T_j$ đọc chính phiên bản $x_i$ đó.
- **Read-Write (`rw` — Anti-dependency):** $T_i$ đọc phiên bản $x_i$, sau đó $T_j$ ghi đè phiên bản mới $x_j$ (tức $T_i$ đã "lỡ mất" thay đổi của $T_j$, nên trong mọi thứ tự tuần tự tương đương, $T_i$ bắt buộc phải đứng trước $T_j$!).

Từ DSG, Adya định nghĩa chính xác các bất thường (phenomena) `[S169]`:

| Mã Adya | Tên hiện tượng | Định nghĩa chính xác | Cấp tối thiểu cấm được |
|---|---|---|---|
| **`G0`** | Dirty Write | Chu trình chỉ gồm cạnh `ww` ($T_1 \xrightarrow{ww} T_2 \xrightarrow{ww} T_1$): hai giao dịch đan xen ghi đè lên các khóa của nhau, phá vỡ khả năng rollback và gây trạng thái lai | Read Committed (PL-2) |
| **`G1a`** | Aborted Read | $T_2$ đọc dữ liệu do $T_1$ ghi, nhưng sau đó $T_1$ bị abort `[S169]` | Read Committed |
| **`G1b`** | Intermediate Read | $T_2$ đọc một phiên bản trung gian của $x$ do $T_1$ ghi trước khi $T_1$ cập nhật lần cuối và commit | Read Committed |
| **`G1c`** | Circular Information Flow | Chu trình chỉ gồm cạnh `ww` và `wr` (ví dụ $T_1$ ghi $x$, $T_2$ ghi $y$, rồi $T_1$ đọc $y$ của $T_2$ và $T_2$ đọc $x$ của $T_1$) | Read Committed |
| **`G-single`** | Read Skew (Single anti-dep) | Chu trình chứa đúng 1 cạnh `rw` (ví dụ đọc $A$ trước khi chuyển tiền, đọc $B$ sau khi chuyển tiền $\implies$ tổng sai lệch!) | Snapshot Isolation / Repeatable Read (MVCC) |
| **`G2-item`** | Item Anti-dependency Cycle (Write Skew / Lost Update) | Chu trình trên từng item chứa $\ge 2$ cạnh `rw` (như $T_1 \xrightarrow{rw} T_2 \xrightarrow{rw} T_1$) | Serializability (SSI / 2PL) |
| **`G2`** | Anti-dependency Cycle (Phantoms) | Chu trình có cạnh `rw` dựa trên tập kết quả truy vấn điều kiện (predicate `WHERE ...`), kể cả khi các bản ghi mới chèn vào chưa tồn tại lúc đọc | Serializability (SSI predicate locks / 2PL range locks) |

### 4.2. Snapshot Isolation (SI) và Bất thường Kinh điển: Write Skew
Trong **Snapshot Isolation** (cơ chế mặc định cho `REPEATABLE READ` trong PostgreSQL `[S05]`, Oracle, InnoDB có biến thể):
- Mỗi giao dịch đọc một **snapshot nhất quán tại thời điểm bắt đầu** $t_{\text{start}}$ (thường qua MVCC), nên hoàn toàn loại bỏ `G0`, `G1a/b/c`, và `G-single` (Read Skew), đồng thời người đọc không bao giờ chặn người ghi và ngược lại.
- Khi commit, hệ thống kiểm tra quy tắc **First-Committer-Wins (FCW)**: nếu hai giao dịch đồng thời có **tập ghi giao nhau** ($\text{WriteSet}(T_1) \cap \text{WriteSet}(T_2) \neq \emptyset$), giao dịch commit sau bị abort (ngăn được *Lost Update* trên cùng một hàng).

**Lỗ hổng chí tử — Write Skew (`G2-item`):** Khi hai giao dịch đồng thời **đọc tập dữ liệu chồng lấn** để kiểm tra cùng một bất biến liên hàng, nhưng **ghi vào hai khóa rời nhau** ($\text{WriteSet}(T_1) \cap \text{WriteSet}(T_2) = \emptyset$), quy tắc First-Committer-Wins **không phát hiện xung đột** và cho cả hai cùng commit!

#### Ví dụ trace 1: Bất biến số dư kép trong Fintech Ledger (synthetic, đã kiểm chứng bằng Python)
Một khách hàng có hai tài khoản liên kết: `A` (checking) $= 600$ và `B` (savings) $= 600$. Quy định tín dụng/ký quỹ yêu cầu bất biến tổng số dư hai tài khoản không được xuống dưới $1000$: $A + B \ge 1000$.
- Trạng thái tại snapshot $t_0$: $A = 600,\; B = 600 \implies A + B = 1200 \ge 1000$.
- **$T_1$ (rút $200$ từ `A`):** Đọc snapshot $t_0$ thấy $A=600, B=600$. Kiểm tra $(600 - 200) + 600 = 1000 \ge 1000$ (hợp lệ!). Ghi `A = 400`. Commit thành công.
- **$T_2$ (rút $200$ từ `B`, chạy đồng thời trên cùng snapshot $t_0$):** Đọc snapshot $t_0$ thấy $A=600, B=600$. Kiểm tra $600 + (600 - 200) = 1000 \ge 1000$ (hợp lệ!). Ghi `B = 400`. Vì $\{A\} \cap \{B\} = \emptyset$, Snapshot Isolation cho $T_2$ **commit thành công**!
- **Kết quả cuối cùng trên đĩa:** $A = 400,\; B = 400 \implies A + B = 800 < 1000$ — **bất biến tài chính bị phá vỡ với mức thiếu hụt đúng $200$!**
- **Đồ thị phụ thuộc:** $T_1$ đọc $B=600$ trước khi $T_2$ sửa $B \implies T_1 \xrightarrow{rw} T_2$; đồng thời $T_2$ đọc $A=600$ trước khi $T_1$ sửa $A \implies T_2 \xrightarrow{rw} T_1$. Chu trình $T_1 \xrightarrow{rw} T_2 \xrightarrow{rw} T_1$ chính là **`G2-item` Write Skew**!

*(Phiên bản kinh điển tương đương trong giáo trình là bài toán **Bác sĩ trực bệnh viện (On-Call Doctors)**: có 2 bác sĩ đang trực `d1 = 1, d2 = 1` với bất biến `d1 + d2 >= 1`. Cả hai bác sĩ cùng lúc nhấn xin nghỉ trực: $T_1$ đọc thấy tổng là $2$ nên cập nhật `d1 = 0`; $T_2$ cũng đọc cùng snapshot thấy tổng là $2$ nên cập nhật `d2 = 0`. Cả hai ghi hai hàng khác nhau nên SI cho phép cả hai commit $\implies$ cuối cùng còn $0$ bác sĩ trực!)*

### 4.3. Serializability, Serializable Snapshot Isolation (SSI) và Strict Serializability
- **Serializability:** Kết quả thực thi của tập các giao dịch đồng thời tương đương với **một thứ tự nối tiếp tuần tự nào đó** (cấm toàn bộ chu trình trong DSG, kể cả `G2-item` và `G2`). Lưu ý quan trọng: Serializability thuần túy **không** ép thứ tự tuần tự đó phải khớp thời gian thực bên ngoài (ví dụ một giao dịch chỉ đọc bắt đầu sau khi $T_1$ đã commit vẫn có thể bị xếp logic trước $T_1$).
- **Strict Serializability (External Consistency):** Giao điểm mạnh nhất: **Strict Serializability = Serializability + Linearizability (Real-Time Ordering)** `[S170]`. Nếu giao dịch $T_1$ đã hoàn tất commit trước khi $T_2$ bắt đầu theo thời gian thực, thì trong thứ tự tuần tự tương đương $T_1$ bắt buộc phải đứng trước $T_2$. Đây là mức đảm bảo của Google Spanner, FoundationDB và TigerBeetle.
- **Cơ chế Serializable Snapshot Isolation (SSI — Cahill et al. / PostgreSQL `SERIALIZABLE` `[S05]`):** Thay vì dùng Two-Phase Locking (2PL) chặn đọc/ghi gây suy giảm mạnh thông lượng, SSI chạy trên nền MVCC Snapshot Isolation nhưng theo dõi các **SIREAD predicate locks** (không chặn thực thi, chỉ ghi dấu vết truy cập đọc) để phát hiện **dangerous structures** trong DSG:
  - Định lý Fekete et al. (2005) chứng minh mọi chu trình phi-tuần tự dưới Snapshot Isolation đều chứa ít nhất **hai cạnh `rw-antidependency` liên tiếp** dạng $T_1 \xrightarrow{rw} T_2 \xrightarrow{rw} T_3$ trong đó $T_3$ commit trước $T_1$ (ở ví dụ Write Skew 2 giao dịch, $T_3 \equiv T_1$).
  - Khi phát hiện cấu trúc nguy hiểm này, SSI **chủ động abort** một trong các giao dịch và trả lỗi `serialization_failure` (SQLSTATE `40001` trong PostgreSQL).
  - **Hợp đồng bắt buộc ở tầng ứng dụng `[S05]`:** Tài liệu PostgreSQL nhấn mạnh rõ ứng dụng dùng `SERIALIZABLE` bắt buộc phải bắt lỗi serialization failure và **thử lại toàn bộ giao dịch từ đầu (`retry the whole transaction from the beginning`)** `[S05]` — không bao giờ được chỉ chạy lại câu lệnh SQL cuối, và tuyệt đối không đặt lệnh gọi HTTP/chuyển tiền bên ngoài vào trong vòng lặp retry không idempotent ([[114 - Reliable Financial APIs and Events]]).

---

## 5. Bảng So sánh Trade-offs Kỹ thuật và Failure Modes

| Mô hình / Cấp cô lập | Bảo vệ được | Lỗi còn lọt (Anomalies / Failure Modes) | Đánh đổi hiệu năng & vận hành |
|---|---|---|---|
| **Eventual / CRDT** | Hội tụ cuối cùng, Total Availability dưới P | Đọc stale, vi phạm bất biến giới hạn (như số dư âm $-40$) | Độ trễ cục bộ thấp nhất; thiết kế domain hạn chế ở bài toán đơn điệu |
| **Causal Consistency** | Tôn trọng nhân quả $a \to b$, Session guarantees, Total Availability dưới P | Ghi đồng thời không có thứ tự toàn cục; cần giải quyết xung đột | Cần truyền causal metadata (HLC/version vectors) kèm request |
| **Read Committed `[S05]`** | Chặn Dirty Read (`G1a/b/c`), Dirty Write (`G0`) | Read Skew (`G-single`), Non-repeatable read, Lost Update, Write Skew (`G2-item`), Phantom (`G2`) | Khóa ghi ngắn, rất ít abort; **nguy hiểm** cho mọi logic đọc-kiểm-tra-ghi trong tài chính |
| **Snapshot Isolation (`REPEATABLE READ` PG `[S05]`)** | Chặn Read Skew (`G-single`) và Lost Update trên cùng 1 dòng | **Write Skew (`G2-item`)** và Phantom (`G2`) | Đọc không chặn ghi; phải xử lý lỗi `40001` khi đụng First-Committer-Wins |
| **SSI (`SERIALIZABLE` PG `[S05]`)** | Chặn mọi chu trình `G0`, `G1`, `G2-item`, `G2` (Serializability đầy đủ) | Có thể gặp **false-positive abort** (vì SSI chặn mọi dangerous structure 2 cạnh `rw` dù chưa chắc tạo chu trình thực) và không tự đảm bảo real-time order trên cụm phân tán nếu thiếu phối hợp thời gian | Tốn RAM theo dõi SIREAD locks; tỷ lệ abort tăng nhanh khi hotspot tranh chấp cao; ứng dụng buộc phải có retry loop `[S05]` |
| **Strict Serializability** | Chặn mọi anomaly giao dịch + tôn trọng thời gian thực bên ngoài `[S170]` | Hy sinh Availability ở phía thiểu số khi có Network Partition | Trả chi phí đồng thuận quorum (`223`) và/hoặc Commit Wait (`221`) |

### Các bẫy thực chiến phổ biến
1. **"Bật `REPEATABLE READ` là an toàn cho ví điện tử":** Sai! Nếu hệ thống cho phép hạn mức tín dụng chung xuyên nhiều ví hoặc kiểm tra tổng dư nợ qua truy vấn `SUM()`, `REPEATABLE READ` (SI) vẫn cho phép Write Skew phá vỡ hạn mức. Cách sửa: dùng `SERIALIZABLE` + retry `[S05]`, hoặc khóa tường minh một bản ghi cha chung (`SELECT ... FOR UPDATE` trên tài khoản gốc để cưỡng bức giao nhau `WriteSet`), hoặc dùng single-core strict serializable engine như TigerBeetle (`223`).
2. **Quên retry hoặc retry sai khi bật `SERIALIZABLE`:** Chỉ retry câu `UPDATE` bị lỗi mà dùng lại biến số dư đã đọc trong RAM ở đầu giao dịch sẽ vô hiệu hóa toàn bộ bảo vệ của SSI `[S05]`.
3. **Tin vào nhãn "Linearizable" của vendor mà bỏ qua phạm vi đối tượng:** Một KV store tuyến tính hóa từng khóa đơn lẻ (`PUT(k1)`, `PUT(k2)`) vẫn có thể làm hỏng giao dịch chuyển tiền 2 khóa nếu không có lớp multi-key transaction!

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo bất định đồng hồ kết nối trực tiếp với mô phỏng Write Skew.*

```mermaid
flowchart TD
    SS["Strict Serializability (External)"] --> S["Serializability (SSI)"]
    SS --> Lin["Linearizability (Single Object)"]
    S --> SI["Snapshot Isolation (Write Skew!)"]
    Lin --> Seq["Sequential Consistency"]
    Seq --> Caus["Causal Consistency"]
    SI --> RC["Read Committed"]
```

![Hình tham khảo bất định đồng hồ kết nối trực tiếp với mô phỏng Write Skew.](../assets/figures/15_distributed_clocks_truetime_wait.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`consistency-skew`)](../docs/visual-lab/index.html#sim=consistency-skew)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Câu hỏi Tự kiểm tra (Learner Self-Checks)

1. Cho lịch sử trên thanh ghi $x$ (khởi tạo $0$): Client A gọi `Write(x, 5)` từ $t=10$ đến $t=20$; Client B gọi `Read(x)` từ $t=12$ đến $t=18$ trả về $5$; Client C gọi `Read(x)` từ $t=21$ đến $t=25$ trả về $0$. Lịch sử này có **Linearizable** không? Có **Sequentially Consistent** không? Giải thích chặt chẽ bằng khoảng `[invoke, response]` và thứ tự toàn phần.
2. Tại sao **Linearizability** có tính hợp thành (composability) còn **Sequential Consistency** thì không? Hãy thử dựng một ví dụ 2 tiến trình, 2 thanh ghi $x, y$ mà từng thanh ghi riêng đều sequentially consistent nhưng ghép lại không tồn tại thứ tự toàn phần chung.
3. Trong bài toán đặt phòng khách sạn (chặn đặt trùng cùng phòng `room_id = 101` vào cùng ngày `2026-12-20` bằng câu truy vấn `SELECT COUNT(*) FROM bookings WHERE ...` rồi `INSERT`), Snapshot Isolation có ngăn được double-booking không? Đây là anomaly nào trong phân loại của Adya (`G1c`, `G2-item`, hay `G2`)?
4. Vì sao PostgreSQL SSI `[S05]` có thể hủy nhầm (false positive) một giao dịch dù đồ thị phụ thuộc thực tế không tạo thành chu trình? Đổi lại lợi ích gì so với việc duyệt chu trình đầy đủ trên toàn bộ DSG?
5. Một kỹ sư đề xuất dùng **PN-Counter CRDT** để lưu tồn kho Flash Sale (100 sản phẩm) trên 3 datacenter cho độ trễ thấp và chịu partition. Hãy phân tích kịch bản bán vượt tồn kho (overselling) và đề xuất 2 thiết kế thay thế rõ ràng về đánh đổi Safety/Liveness.

---

## Từ khóa tìm kiếm và bước tiếp theo

**Search keywords:** `"Jepsen consistency models linearizability sequential causal"`, `"Herlihy Wing 1990 linearizability composability"`, `"Adya 1999 weak consistency DSG G0 G1 G2-item G2"`, `"Snapshot Isolation Write Skew Serializable Snapshot Isolation Cahill"`, `"PostgreSQL transaction isolation 40001 retry loop"`, `"CRDT CvRDT CmRDT CALM theorem non-monotonic invariants"`.

**Bước tiếp theo:** Tìm hiểu động cơ thực thi bảo đảm Linearizability và Strict Serializability trên nhiều máy chủ qua đồng thuận tại [[223 - Consensus Replication and State Machine Engines]], và xem cách áp dụng cô lập giao dịch vào sổ cái kế toán tại [[113 - Ledger Design and Invariants]]. Luyện phân tích lịch sử và chứng minh anomaly tại [[252 - Math Quant Distributed and Inference Practice Problems]].
