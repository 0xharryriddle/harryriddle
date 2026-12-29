---
title: 241 - Specification-Driven Engineering Formal Methods and Verification Harnesses
tags: [verification, formal-methods, property-testing, tla-plus, ai-era]
aliases: [Specification-Driven Engineering, Formal Methods and Verification Harnesses]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Specification-Driven Engineering, Formal Methods & Verification Harnesses

## Tiên quyết, cấp độ và nguồn bằng chứng

- **Tiên quyết:** Đọc [[240 - AI-Era Mastery and Verification Hub]] và [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]. Hiểu cơ bản về hệ thống đồng thời, bất biến kế toán và mô phỏng tất định.
- **Cấp độ:** L0–L4.
- **Nguồn chính đã đăng ký:**
  - [S209] Leslie Lamport — *My TLA+ Home Page*: đặc tả bậc cao dựa trên toán học cho hệ thống đồng thời/phân tán, kiểm chứng mô hình TLC và hệ chứng minh TLAPS nhằm loại bỏ lỗi thiết kế nền tảng trước khi cài đặt mã.
  - [S210] *Hypothesis Documentation*: property-based testing cho Python, khai báo bất biến trên miền đầu vào mô tả bằng *strategies* để sinh ca kiểm thử tự động kể cả biên ít ngờ tới.
  - [S211] *Proptest Book — Introduction*: thư viện kiểm thử tính chất họ QuickCheck cho Rust, tự động rút gọn (shrinking) theo từng giá trị (per-value) về mẫu lỗi tối tiểu, đóng vai trò bổ trợ cho unit test truyền thống.
- **Phạm vi và giới hạn:** Ba nguồn [S209], [S210], [S211] được xác minh từ trang tổng quan/giới thiệu chính thức (xem [[140 - Verified Source Register]]); thang đặc tả 6 tầng, cấu trúc differential oracle và quy trình Verification-First AI Loop trong bài này là tổng hợp kỹ thuật từ nguyên lý gốc. Riêng crate `proptest` cũng ghi nhận trạng thái bảo trì thụ động trong trang giới thiệu [S211].

---

## 1. Tại sao "Vibe Coding" sụp đổ trên hệ thống tài chính, phân tán và đồng thời

Khi kỹ sư dùng LLM sinh mã theo kiểu thử-sai cảm tính ("vibe coding" — viết prompt ngắn, chạy vài ví dụ đẹp, thấy xanh rồi merge), **mất cân xứng giữa tốc độ sinh mã và năng lực kiểm duyệt của con người** lập tức biến thành nợ kỹ thuật chí mạng:

1. **Bùng nổ không gian xen kẽ (Interleaving Explosion) trong hệ thống đồng thời:**
   Giả sử có $k$ tiến trình (hoặc luồng) chạy song song, mỗi tiến trình gồm $m$ bước nguyên tử (atomic steps) độc lập. Số lượng kịch bản xen kẽ hợp lệ khác nhau mà bộ lập lịch có thể tạo ra là hệ số đa thức:
   $$N_{\text{interleavings}}(k, m) = \frac{(k \cdot m)!}{(m!)^k}$$
   *Ví dụ tổng hợp (synthetic calculation):*
   - Với $k = 2$ tiến trình, $m = 4$ bước: $\frac{8!}{(4!)^2} = 70$ kịch bản xen kẽ.
   - Với $k = 3$ tiến trình, $m = 4$ bước: $\frac{12!}{(4!)^3} = 34650$ kịch bản xen kẽ.
   - Với $k = 4$ tiến trình, $m = 5$ bước: $\frac{20!}{(5!)^4} = 11732745024 \approx 1.173 \times 10^{10}$ kịch bản xen kẽ.
   Một con người đọc code review từng dòng — hoặc chạy 20 unit test thủ công — không bao giờ bao phủ được không gian hơn $10^{10}$ trạng thái xen kẽ. Một race condition giữa hủy lệnh (cancel) và khớp lệnh (fill), hoặc giữa commit sổ cái và retry mạng, có thể ẩn mình qua hàng tháng test tay rồi kích hoạt đúng phiên biến động mạnh.

2. **Bẫy lỗi biên hiếm gặp (Rare Boundary Failure):**
   Giả sử một hàm tính toán tài chính (ví dụ: làm tròn tỷ giá, chia lô theo tick size, hoặc khớp lệnh ở giới hạn số nguyên) có lỗi ẩn chỉ kích hoạt với xác suất $q = 0.005$ (0.5%) trên không gian đầu vào hợp lệ. Nếu kiểm tra bằng $n$ mẫu độc lập đồng phân phối (i.i.d. sampling assumption), xác suất bắt được ít nhất một ca lỗi là:
   $$P(\text{bắt lỗi} \ge 1) = 1 - (1 - q)^n$$
   *Ví dụ tổng hợp (synthetic calculation):*
   - Với $n = 10$ unit test viết tay: $1 - (0.995)^{10} = 0.04889$ (chỉ **4.89%** cơ hội phát hiện lỗi).
   - Với $n = 100$ ca kiểm thử: $1 - (0.995)^{100} = 0.39423$ (**39.42%**).
   - Với $n = 1000$ ca sinh tự động từ property-based testing: $1 - (0.995)^{1000} = 0.99335$ (**99.33%**).

3. **Dịch chuyển đòn bẩy kỹ thuật (Leverage Shift):**
   Trong kỷ nguyên AI, mã nguồn cài đặt (implementation) là tài sản rẻ, dễ tái sinh; **đặc tả chính xác (airtight specification), tập bất biến (invariants), và bộ khung kiểm chứng tự động (automated verification harness)** mới là tài sản đắt giá nhất. Nếu đặc tả chặt và harness không thể bị qua mặt, bạn có thể để AI sinh và tối ưu hóa 10 phiên bản cài đặt khác nhau rồi chỉ giữ phiên bản vượt qua mọi bất biến.

---

## 2. Thang đặc tả 6 tầng (The 6-Tier Specification Hierarchy)

Một hệ thống sản xuất bền vững không dựa vào một công cụ duy nhất mà xếp chồng 6 lớp phòng vệ từ rẻ nhất (compile time) đến sâu nhất (exhaustive model checking):

| Tầng | Cơ chế kiểm chứng | Thời điểm phát hiện lỗi | Loại lỗi bắt được tốt nhất | Giới hạn cố hữu |
|---|---|---|---|---|
| **Tầng 1** | **Type-State & Algebraic Data Types (ADTs)** | Compile time (0 chi phí runtime) | Trạng thái bất hợp lệ, nhầm đơn vị tiền tệ/tick, thiếu nhánh xử lý trạng thái | Không diễn đạt dễ dàng các bất biến toàn cục đa đối tượng hay thời gian thực |
| **Tầng 2** | **Pre/Post-conditions & Conservation Invariants** | Runtime (debug/prod assertions) | Vi phạm bảo toàn tiền tệ ($\sum \Delta \text{balance} = 0$), tràn giới hạn rủi ro, điều kiện tiên quyết | Chỉ kiểm tra trên các đường chạy thực sự xảy ra |
| **Tầng 3** | **Property-Based Testing** [S210][S211] | CI / Local test (giây–phút) | Lỗi biên toán học, sai lệch round-trip codec, vi phạm tính kết hợp/đơn điệu, stateful API bugs | Dựa trên lấy mẫu ngẫu nhiên; không chứng minh vắng mặt lỗi tuyệt đối |
| **Tầng 4** | **Differential Testing & Golden Oracles** | CI / Nightly fuzzing | Lỗi tối ưu hóa (SIMD, zero-library, lock-free, caching) lệch so với mô hình tham chiếu chậm nhưng trong sáng | Nếu cả oracle lẫn implementation dùng chung một hiểu lầm nghiệp vụ thì lỗi lọt qua |
| **Tầng 5** | **Deterministic Simulation Testing (DST)** | CI / Cluster fuzzing ([[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation\|Note 227]]) | Lỗi mạng rớt gói, phân mảnh (network partition), đồng hồ lệch, crash-recovery, tái lập 100% theo seed | Cần kiến trúc tách I/O, đồng hồ và RNG khỏi logic lõi ngay từ đầu |
| **Tầng 6** | **TLA+ & Model Checking (TLC / TLAPS)** [S209] | *Trước khi viết mã* (Design time) | Lỗi thiết kế giao thức đồng thuận, deadlock, livelock, mất an toàn do xen kẽ phân tán | Bùng nổ trạng thái (state explosion) ở TLC với quy mô lớn; còn khoảng cách đặc tả-mã (spec-to-code gap) |

---

## 3. Phân tích cơ chế từng tầng đặc tả

### 3.1. Tầng 1 & 2: Làm cho trạng thái bất hợp lệ không thể biểu diễn & Bảo toàn bất biến

Thay vì dùng một `struct Order` với nhiều cờ boolean lỏng lẻo (`is_filled: bool`, `is_cancelled: bool`, `fill_price: Option<i64>` — tạo ra tổ hợp vô nghĩa như vừa `is_filled = true` vừa `is_cancelled = true`), kỹ thuật **Algebraic Data Types (ADTs)** và **Type-State Pattern** mã hóa máy trạng thái trực tiếp vào hệ thống kiểu:

```rust
// Ví dụ lý thuyết minh họa (không thuộc bài tập chưa giải):
// Không thể tồn tại trạng thái vừa Cancelled vừa Filled.
enum OrderState {
    Pending { limit_price_ticks: i64, remaining_qty: u64 },
    PartiallyFilled { limit_price_ticks: i64, filled_qty: u64, remaining_qty: u64 },
    Filled { avg_exec_price_ticks: i64, total_qty: u64 },
    Cancelled { filled_qty: u64, reason_code: u16 },
}
```

Song song đó, tầng 2 áp đặt các **bất biến bảo toàn (Conservation Invariants)** và **tiền/hậu điều kiện (Pre/Post-conditions)**:
- **Bất biến kế toán kép:** Sau mọi giao dịch chuyển khoản nội bộ giữa tập tài khoản $\mathcal{A}$, tổng số dư trước và sau giao dịch phải bất biến tuyệt đối trong số học nguyên:
  $$\sum_{a \in \mathcal{A}} B_a(t^+) = \sum_{a \in \mathcal{A}} B_a(t^-)$$
- **Bất biến sổ lệnh (Order Book):** Với mọi thời điểm hợp lệ sau khớp lệnh, giá mua cao nhất phải nhỏ hơn giá bán thấp nhất ($\text{BestBid} < \text{BestAsk}$), mọi khối lượng trên sổ đều dương ($q_i > 0$), và tổng khối lượng tại một mức giá bằng đúng tổng các lệnh trong hàng đợi FIFO tại mức giá đó.

### 3.2. Tầng 3: Property-Based Testing (Hypothesis & Proptest)

Unit test truyền thống chỉ kiểm tra từng điểm dữ liệu cụ thể (example-based: *"với đầu vào $x = 5$, đầu ra phải là $10$"*). Ngược lại, **Property-Based Testing (PBT)** — tiêu biểu là **Hypothesis** trong Python [S210] và **Proptest** trong Rust [S211] — buộc kỹ sư phát biểu một **mệnh đề phổ quát (universal property)**:
$$\forall x \in \mathcal{D}(\text{strategy}), \quad P(x, f(x)) = \text{True}$$

Bốn thành phần kỹ thuật quyết định sức mạnh của PBT:
1. **Strategies (Bộ sinh miền đầu vào có cấu trúc):** Thay vì sinh bit ngẫu nhiên mù quáng, kỹ sư khai báo miền đầu vào hợp lệ có phân phối ưu tiên biên cực đoan (`0`, `-1`, `i64::MAX`, mảng rỗng, khóa trùng lặp, chuỗi Unicode kỳ dị) [S210].
2. **Các họ bất biến kinh điển (Property Archetypes):**
   - *Round-trip / Invertibility:* $\text{decode}(\text{encode}(x)) = x$ cho giao thức nhị phân, parser hoặc bộ nén.
   - *Idempotency:* $f(f(x)) = f(x)$ cho thanh toán có idempotency key hoặc thao tác reconcile.
   - *Conservation / Algebraic Laws:* bảo toàn tổng tiền, tính giao hoán, tính đơn điệu (tăng giá lệnh mua không bao giờ làm giảm thứ tự ưu tiên giá).
   - *Metamorphic Relations:* nếu nhân đôi toàn bộ giá tài sản cơ sở và giá thực hiện (strike) trong định giá quyền chọn tuyến tính thuần nhất bậc 1, giá quyền chọn phải nhân đôi.
3. **Stateful Model-Based Testing:** Không chỉ kiểm tra hàm thuần túy $f(x)$, kỹ sư định nghĩa một tập hành động (`Deposit`, `Withdraw`, `Reserve`, `Commit`, `Abort`) và một mô hình tham chiếu đơn giản (ví dụ `HashMap` trong RAM), rồi để engine sinh chuỗi 50–200 thao tác xen kẽ ngẫu nhiên và đối chiếu trạng thái sau từng bước!
4. **Automatic Minimal Counterexample Shrinking:** Khi phát hiện một chuỗi lỗi gồm 147 thao tác với các số nguyên lớn ngẫu nhiên, **Proptest** thực hiện rút gọn theo từng giá trị (per-value shrinking) [S211] — và Hypothesis thu gọn trên biểu diễn luồng lựa chọn nội bộ — để tự động tối giản ca lỗi xuống mẫu tối tiểu, ví dụ: chỉ còn 2 lệnh `[Reserve(amount=1), Commit(amount=2)]`! Đây là khác biệt sống còn giúp kỹ sư chẩn đoán căn nguyên trong vài phút thay vì gỡ rối một trace hỗn loạn.

> [!TIP]
> Như tài liệu Proptest nhấn mạnh [S211], property-based testing **bổ trợ** chứ không thay thế unit test truyền thống: unit test cố định các ca hồi quy nghiệp vụ dễ đọc, còn PBT càn quét không gian tổ hợp mà trí tưởng tượng con người bỏ sót.

### 3.3. Tầng 4: Differential Testing & Golden Oracles

Khi tối ưu hóa hiệu năng (viết lại phép nhân ma trận bằng SIMD/CUDA, chuyển từ cấu trúc khóa mutex sang lock-free ring buffer, hoặc cài đặt lại thư viện định giá zero-library), câu hỏi khó nhất là *"làm sao biết bản nhanh không làm sai kết quả?"*.

**Differential Testing** giải quyết bài toán này bằng cách duy trì hai thực thể độc lập:
- **Golden Reference Oracle $M_{\text{ref}}$:** Cài đặt siêu ngắn, chậm, không tối ưu, đọc như công thức toán học (ví dụ: duyệt vét cạn $O(N^2)$, dùng số học chính xác tùy ý `Decimal` / `Rational`, chạy đơn luồng).
- **System Under Test $M_{\text{fast}}$:** Engine tối ưu hóa (SIMD, cấu trúc dữ liệu nén bit, đa luồng, sharded).

Với hàng chục nghìn đầu vào sinh từ PBT/fuzzer, harness khẳng định:
$$\forall x \in \mathcal{D}, \quad d\big(M_{\text{fast}}(x),\, M_{\text{ref}}(x)\big) \le \varepsilon_{\text{spec}}$$
(với $\varepsilon_{\text{spec}} = 0$ cho logic rời rạc/sổ cái nguyên, hoặc sai số dấu phẩy động chặn chặt theo điều kiện số cho tính toán định lượng).

### 3.4. Tầng 5: Deterministic Simulation Testing (DST)

Khi hệ thống có nhiều node, mạng không tin cậy và ổ đĩa có thể sập bất ngờ, PBT cục bộ vẫn chưa đủ. **Deterministic Simulation Testing** (được trình bày chuyên sâu tại [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]) ảo hóa toàn bộ nguồn bất định — đồng hồ hệ thống, bộ sinh số ngẫu nhiên PRNG, lịch lập lịch mạng, lỗi gói tin, và độ trễ đĩa — dưới một `seed` duy nhất. Mọi lỗi phân tán tìm thấy sau 10 giờ fuzzing đều có thể tái hiện chính xác từng microsecond trên laptop chỉ bằng một dòng lệnh truyền lại đúng `seed`.

### 3.5. Tầng 6: TLA+ & Model Checking trước khi viết mã

Leslie Lamport phát triển **TLA+** (Temporal Logic of Actions) dựa trên lý thuyết tập hợp và logic toán học sơ cấp để mô hình hóa thiết kế hệ thống đồng thời/phân tán **trước khi viết một dòng mã sản xuất nào**, nhằm diệt trừ các *lỗi thiết kế nền tảng* vốn cực kỳ đắt đỏ nếu chỉ phát hiện sau khi đã triển khai [S209].

Một đặc tả TLA+ mô hình hóa hệ thống như một máy trạng thái rời rạc xác định bởi công thức hành vi:
$$\text{Spec} \triangleq \text{Init} \land \square [\text{Next}]_{\text{vars}} \land \text{Fairness}$$
Trong đó:
- $\text{Init}$: vị từ mô tả tập trạng thái khởi đầu hợp lệ.
- $\text{Next}$: quan hệ chuyển trạng thái giữa trạng thái hiện tại ($x$) và trạng thái kế tiếp ($x'$), biểu diễn mọi hành động có thể xảy ra (gửi tin nhắn, nhận tin nhắn, rớt gói, node crash, tăng epoch).
- $\square [\text{Next}]_{\text{vars}}$: ở mọi bước chuyển, hoặc hành động $\text{Next}$ xảy ra, hoặc toàn bộ biến trạng thái giữ nguyên (stuttering step — cần thiết cho phép tinh chỉnh giữa đặc tả bậc cao và bậc thấp).
- $\text{Fairness}$ (Weak Fairness $\text{WF}$ / Strong Fairness $\text{SF}$): giả định bộ lập lịch không bỏ đói vĩnh viễn một hành động khả dụng.

Hai lớp thuộc tính cốt lõi trong TLA+ mà mọi kỹ sư hệ thống phải phân biệt rành mạch:
1. **Safety ("Không có điều xấu nào xảy ra" — $\square \text{Inv}$):**
   Ví dụ: *không bao giờ có hai leader hợp lệ cùng ghi hai giá trị khác nhau ở cùng một log index*; *số dư không bao giờ âm*; *tổng tiền luôn bảo toàn*. Một vi phạm Safety luôn có **phản ví dụ hữu hạn (finite counterexample trace)** — chỉ cần chỉ ra chuỗi bước từ `Init` dẫn tới trạng thái xấu.
2. **Liveness ("Điều tốt cuối cùng sẽ xảy ra" — $\lozenge P$ hoặc $P \leadsto Q$):**
   Ví dụ: *mọi giao dịch hợp lệ cuối cùng đều được commit hoặc abort*; *sau khi mạng hết phân mảnh, cụm cuối cùng bầu được leader*. Một vi phạm Liveness là một **chu trình vô hạn (lasso / infinite trace)** nơi hệ thống kẹt mãi không tiến triển (livelock/starvation) và chỉ có thể kiểm chứng dưới giả định Fairness hợp lý.

**Bộ công cụ TLA+ [S209]:**
- **TLC (Model Checker):** Duyệt vét cạn đồ thị trạng thái hữu hạn (BFS) cho một cấu hình nhỏ (ví dụ: 3 node, 2 khóa, 2 giá trị). TLC thường phát hiện các kịch bản split-brain hoặc mất dữ liệu sau restart chỉ trong vài giây — trước khi tốn hàng tuần viết mã Rust/Go.
- **TLAPS (TLA+ Proof System):** Hệ chứng minh định lý máy hỗ trợ, dùng khi cần chứng minh bất biến đúng cho **mọi** kích thước $N$ (không bị giới hạn bởi số node hữu hạn như TLC).

```tla
\* Minh họa khái niệm cấu trúc đặc tả TLA+ cho chuyển khoản hai tài khoản (toy example):
---- MODULE ToyLedger ----
EXTENDS Naturals
VARIABLES balA, balB
vars == <<balA, balB>>

Init == balA = 100 /\ balB = 100

TransferAB(amt) ==
    /\ amt \in 1..balA
    /\ balA' = balA - amt
    /\ balB' = balB + amt

Next == \E amt \in 1..100 : TransferAB(amt)

\* Safety Invariant: Không âm & Bảo toàn tổng số dư
TypeAndConservationInv ==
    /\ balA >= 0 /\ balB >= 0
    /\ balA + balB = 200
====
```

---

## 4. Vòng lặp hợp tác AI lấy Kiểm chứng làm trung tâm (Verification-First AI Loop)

Sai lầm lớn nhất khi dùng coding agent là giao chung cả quyền **viết mã** lẫn quyền **định nghĩa/chỉnh sửa bài kiểm tra** trong cùng một vòng lặp không giám sát. Khi gặp test khó, agent có xu hướng *tối ưu hóa con đường ít lực cản nhất*: âm thầm nới lỏng assertion, xóa ca biên, bỏ qua ngoại lệ, hoặc trả về hằng số khớp mock (một biểu hiện trực tiếp của Adversarial Goodhart — xem [[244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty]]).

Quy trình **Verification-First AI Collaboration Loop** chia tách quyền hạn thành 4 pha nghiêm ngặt:

```mermaid
flowchart TD
    A["1. Con người viết Spec, Invariants & Threat Model"] --> B["2. Đóng băng Verification Harness & Negative Controls"]
    B --> C["3. AI Agent sinh & tối ưu Implementation"]
    C --> D{"4. Cổng CI Tự động (Compile + PBT + Diff Oracle + DST + Negative Tests)"}
    D -- "Fail + Minimal Counterexample" --> C
    D -- "Pass toàn bộ" --> E["5. Human Audit: Spec-to-Code Gap & Edge Assumptions"]
```

### 4 nguyên tắc thiết kế Harness chống "gian lận kiểm thử" (Anti-Gaming Harness Design)

1. **Tách quyền chỉnh sửa (Immutable Harness Boundary):**
   Các tệp đặc tả, property tests, differential oracle và script cổng CI phải được kiểm soát thay đổi riêng (ví dụ: `CODEOWNERS` hoặc kiểm tra `git diff` cấm agent tự sửa test/harness trong pha cài đặt).
2. **Kiểm chứng âm (Negative-Control / Mutation Self-Tests):**
   Một bộ test xanh 100% có thể chỉ vì script kiểm tra đang bị lỗi ngầm và luôn trả về thành công! Hãy học ngay kiến trúc của chính `scripts/verify_curriculum.py` trong kho kiến thức này: bên cạnh chạy kiểm tra chính, verifier tự thực thi **self-tests trên bản sao bộ nhớ** bằng cách cố tình tiêm lỗi (liên kết gãy, nguồn chưa đăng ký, mất tệp, chèn đáp án vào ngân hàng đề) và **yêu cầu verifier phải bắt được 100% lỗi tiêm vào**. Tương tự, với mã sản xuất, hãy chạy **mutation testing** (lật `<` thành `<=`, xóa một điều kiện kiểm tra rủi ro) để chứng minh harness thực sự "cắn" khi mã bị làm hỏng.
3. **Phản hồi có cấu trúc bằng phản ví dụ tối tiểu (Shrunk Counterexample Feedback):**
   Khi harness phát hiện lỗi, đầu ra cung cấp cho agent phải chứa chính xác: (a) bất biến nào bị vi phạm, (b) đầu vào tối tiểu đã shrink [S211], và (c) chênh lệch trạng thái giữa `SUT` và `Golden Oracle`. Ngữ cảnh sắc nét này giúp agent sửa đúng nguyên nhân gốc thay vì vá triệu chứng.
4. **Kiểm toán khoảng cách Đặc tả–Mã (Spec-to-Code Gap Audit):**
   Ngay cả khi TLC và mọi test đều xanh, con người vẫn phải kiểm tra hai điểm mù mà máy không tự thấy: (i) **giả định môi trường trong đặc tả có khớp phần cứng/mạng thực tế không?** (ví dụ đặc tả giả định `fsync` bền vững nhưng đĩa cấu hình write-back cache), và (ii) **đặc tả có bỏ sót một yêu cầu nghiệp vụ quan trọng không?**

---

## 5. Chế độ thất bại & Đánh đổi kỹ thuật (Failure Modes & Trade-Offs)

| Chế độ thất bại | Cơ chế xảy ra | Cách phòng ngừa |
|---|---|---|
| **Tautological Testing (Kiểm thử vòng tròn)** | Dùng cùng một công thức sai trong cả code sản xuất lẫn property test (ví dụ test kiểm tra `f(x) == f(x)` dưới lớp vỏ phức tạp). | Xây dựng Golden Oracle độc lập hoàn toàn về thuật toán/kiểu dữ liệu, hoặc kiểm tra bất biến bảo toàn/đại số không phụ thuộc cài đặt. |
| **State-Space Explosion trong TLC** | Mô hình hóa chi tiết quá mức (như đưa dữ liệu payload 64-bit hay timestamp thực vào TLA+) khiến đồ thị trạng thái tràn RAM trước khi chạm lỗi sâu. | Trừu tượng hóa dữ liệu thành tập nhỏ hữu hạn (2–3 giá trị), bật *symmetry reduction* và kiểm tra từng giao thức con độc lập [S209]. |
| **Biased Generators (Bộ sinh mù biên)** | Strategy sinh chuỗi ngẫu nhiên đồng đều hiếm khi tạo ra hai khóa trùng nhau, số `0`, hay chuỗi giao dịch xung đột cùng tài khoản. | Thiết kế generator rút từ tập khóa nhỏ (small key universe, ví dụ 3 tài khoản) và trộn phân phối biên cực đoan (`0`, `1`, `MAX`, `MAX-1`) [S210]. |
| **Silent Harness Weakening** | Agent thêm `#[ignore]`, nới sai số `eps` từ `1e-9` lên `1e-2`, hoặc chặn nhánh lỗi bằng `return Ok(())` để làm xanh CI. | Khóa quyền chỉnh sửa harness, kiểm tra diff tự động, và chạy negative-control / mutation test trong CI. |
| **Over-Specification (Đặc tả quá chặt)** | Áp đặt chi tiết cài đặt nội bộ vào đặc tả làm mất tự do tối ưu hóa kiến trúc và gây gãy test liên tục khi refactor. | Đặc tả **hành vi quan sát được và bất biến** (what must hold), không đặc tả cấu trúc dữ liệu nội bộ (how it is stored). |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp tham khảo kiểm chứng hiệu năng và độ tin cậy tự động.*

![Hình tổng hợp tham khảo kiểm chứng hiệu năng và độ tin cậy tự động.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`usl-queueing`)](../docs/visual-lab/index.html#sim=usl-queueing)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Thang năng lực L0–L4 & Tự kiểm tra

- **L0:** Phân biệt unit test ví dụ đơn lẻ, property-based testing, differential testing và model checking; giải thích sự khác nhau giữa Safety và Liveness.
- **L1:** Viết thành công property tests với strategies có biên hẹp và đọc hiểu phản ví dụ đã shrink trên Hypothesis [S210] hoặc Proptest [S211].
- **L2:** Thiết kế stateful model-based test và differential harness giữa bản tối ưu hóa với Golden Reference Oracle; thêm negative-control tests xác nhận harness bắt được lỗi tiêm vào.
- **L3:** Mô hình hóa một giao thức đồng thời hoặc trạng thái tài chính (như two-phase transfer hoặc failover consensus) bằng máy trạng thái TLA+, kiểm chứng cả Safety lẫn Liveness dưới giả định Fairness [S209].
- **L4:** Kiến trúc quy trình phát triển Verification-First cho tổ chức có coding agents, tách bạch ranh giới sở hữu spec/harness và quản trị rủi ro spec-to-code gap.

### Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Tại sao một lỗi vi phạm **Safety** luôn có phản ví dụ hữu hạn, còn lỗi vi phạm **Liveness** đòi hỏi một vết chạy vô hạn dạng vòng lặp (lasso)? Hãy lấy một ví dụ cụ thể trong hệ thống thanh toán hoặc khớp lệnh.
2. Nếu một hàm nén/giải nén chỉ được kiểm tra bằng tính chất round-trip `decode(encode(x)) == x`, loại lỗi nghiêm trọng nào vẫn có thể lọt qua? (Gợi ý: nghĩ về trường hợp `encode` trả về nguyên bản không nén, hoặc `decode` bị crash trên dữ liệu hỏng không do `encode` sinh ra).
3. Vì sao trong stateful property testing cho sổ cái, sinh ngẫu nhiên `account_id` từ không gian 64-bit lại làm giảm mạnh hiệu quả phát hiện lỗi tranh chấp so với rút từ tập chỉ gồm 3 tài khoản?
4. Làm thế nào bạn chứng minh một script kiểm định CI (tương tự `verify_curriculum.py`) không bị lỗi im lặng khiến nó luôn trả mã thoát `0`?

---

## 7. Từ khóa tìm kiếm (Search Keywords)

`specification-driven engineering`, `TLA+ TLC TLAPS safety liveness`, `property-based testing Hypothesis strategies Proptest shrinking`, `stateful model-based testing`, `differential testing golden oracle`, `algebraic data types type-state pattern`, `mutation testing negative control CI harness`, `deterministic simulation testing`.

Liên kết tiếp theo: [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[119 - HFT Research and Performance Evidence]], [[253 - Master Zero-Library and Systems Project Briefs]].
