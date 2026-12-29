---
title: 221 - Time Clocks Ordering and Impossibility Results
tags: [distributed-systems/time, distributed-systems/clocks, distributed-systems/impossibility]
aliases: ["Time Clocks Ordering and Impossibility Results", "Thời gian Đồng hồ Thứ tự và Định lý Bất khả thi"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Thời gian, Đồng hồ, Thứ tự Sự kiện và Các Định lý Bất khả thi

## 1. Mục tiêu, Tiên quyết và Khung năng lực L0–L4

Bài học này xây dựng nền móng vật lý và toán học cho toàn bộ nhánh [[220 - Distributed Systems and Engines Hub]]: vì sao **không tồn tại đồng hồ toàn cục chính xác tuyệt đối** giữa các máy chủ, cách tái dựng quan hệ nhân quả (causality) bằng đồng hồ logic/lai, và tại sao ba định lý bất khả thi — **Two Generals**, **FLP** `[S172]`, và **CAP** `[S173]` — đặt ra biên giới cứng mà không có thủ thuật kỹ thuật nào vượt qua được nếu giữ nguyên giả định.

- **Tiên quyết:** Nền tảng hệ điều hành và mạng cơ bản; đọc cùng [[79 - Hardware Timestamping and PTP Deep Dive]] cho tầng phần cứng NIC/PTP và [[114 - Reliable Financial APIs and Events]] để thấy tác động trực tiếp lên API tài chính.
- **Lộ trình cấp độ:**
  - **L0:** Phân biệt time-of-day (wall clock) và monotonic clock; hiểu tại sao không được dùng wall clock để đo timeout hay sắp thứ tự sự kiện giữa hai máy.
  - **L1:** Tính toán sai số trôi thạch anh (quartz drift); triển khai được Lamport Logical Clock `[S171]` và Vector Clock; chỉ ra phản ví dụ $C(a) < C(b) \not\Rightarrow a \to b$.
  - **L2:** Triển khai thuật toán cập nhật Hybrid Logical Clock (HLC) 64-bit `[S174]` và giải thích cơ chế Commit Wait của TrueTime `[S175]`.
  - **L3:** Phân tích chính xác giả định và cơ chế vượt qua (workaround) của Two Generals, FLP `[S172]`, CAP `[S173]` và PACELC trong thiết kế cơ sở dữ liệu thực tế.
  - **L4:** Thiết kế ngân sách sai số đồng hồ ($\epsilon$) cho giao dịch phân tán toàn cầu, nhận diện lỗi ẩn do clock step/slew trong hệ thống phân tán và gắn vào kiểm chứng hình thức tại [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]].

---

## 2. Đồng hồ Vật lý (Physical Clocks) vs Đồng hồ Đơn điệu (Monotonic Clocks)

### 2.1. Vật lý của bộ dao động thạch anh (Quartz Oscillator Drift)
Mỗi máy chủ đo thời gian bằng cách đếm dao động của một tinh thể thạch anh (quartz crystal). Tần số dao động phụ thuộc vào dung sai chế tạo, lão hóa và đặc biệt là **nhiệt độ** trong rack server. Độ trôi tần số (clock drift rate $\rho$) của thạch anh thương mại phổ biến nằm trong khoảng $10\text{ ppm}$ đến $50\text{ ppm}$ (parts per million, tức $10 \times 10^{-6}$ đến $50 \times 10^{-6}$ giây sai lệch mỗi giây trôi qua).

**Ví dụ số minh họa (synthetic, đã kiểm chứng bằng Python):** Giả sử một máy chủ chạy tự do (không đồng bộ) trong 1 ngày ($86400\text{ s}$):
- Ở mức trôi $10\text{ ppm}$: sai lệch tích lũy đạt $86400 \times 10 \times 10^{-6} = 0.864\text{ s/day}$ ($864.000\text{ ms/day}$); đồng hồ trôi đủ $1\text{ ms}$ sau $100\text{ s}$ và trôi $100\text{ }\mu\text{s}$ sau $10\text{ s}$.
- Ở mức trôi $50\text{ ppm}$: sai lệch tích lũy đạt $86400 \times 50 \times 10^{-6} = 4.32\text{ s/day}$ ($4320.00\text{ ms/day}$); đồng hồ trôi đủ $1\text{ ms}$ chỉ sau $20\text{ s}$ và trôi $100\text{ }\mu\text{s}$ chỉ sau $2\text{ s}$.
- Giữa **hai nút lệch ngược chiều** (nút A chạy nhanh $+50\text{ ppm}$, nút B chạy chậm $-50\text{ ppm}$), tốc độ tách rời tương đối là $100\text{ ppm}$: sau 1 ngày hai máy lệch nhau $8.64\text{ s/day}$ ($8640.00\text{ ms/day}$); chúng tách nhau $1\text{ ms}$ chỉ sau $10\text{ s}$ và $100\text{ }\mu\text{s}$ chỉ sau $1\text{ s}$!

### 2.2. Hai loại đồng hồ trong hệ điều hành và cơ chế NTP Step / Slew
Mọi hệ điều hành hiện đại (như Linux `clock_gettime`) cung cấp hai loại đồng hồ hoàn toàn khác mục đích:

| Thuộc tính | Wall Clock / Time-of-Day (`CLOCK_REALTIME`) | Monotonic Clock (`CLOCK_MONOTONIC`) |
|---|---|---|
| Ý nghĩa | Số giây kể từ Unix epoch (UTC), phục vụ hiển thị lịch và liên kết dấu thời gian giữa các máy | Bộ đếm tăng đơn điệu kể từ một mốc cục bộ bất kỳ (như thời điểm boot) |
| Có thể nhảy ngược? | **Có!** NTP step, leap second hoặc quản trị viên chỉnh giờ có thể làm `t2 < t1` | **Không** (chỉ tiến tới; `CLOCK_MONOTONIC_RAW` bỏ qua cả hiệu chỉnh tần số NTP) |
| Dùng để đo duration / timeout? | **Tuyệt đối không!** Nhảy ngược hoặc nhảy tiến gây timeout âm hoặc hết hạn lease tức thì | **Bắt buộc dùng** cho đo latency cục bộ, retry timer và lease duration trên cùng 1 máy |
| So sánh giữa hai máy khác nhau? | Chỉ có ý nghĩa trong phạm vi sai số đồng bộ $\pm\epsilon$ | **Vô nghĩa** giữa hai máy (mốc 0 độc lập nhau) |

Khi **NTP (Network Time Protocol)** đồng bộ `CLOCK_REALTIME` qua mạng không đối xứng (asymmetric routing delay và jitter hàng đợi):
- **Slewing (chỉnh tốc độ mềm):** Nếu sai lệch nhỏ (thường dưới ngưỡng vài trăm mili-giây tùy daemon), NTP làm chậm hoặc tăng tốc tần số đồng hồ nhẹ (ví dụ tối đa ~500 ppm) để đồng hồ dần hội tụ mà không nhảy ngược — tuy nhiên tốc độ thực của thời gian bị bóp méo trong giai đoạn hội tụ.
- **Stepping (nhảy cóc):** Nếu sai lệch lớn vượt ngưỡng, NTP buộc đặt lại đồng hồ tức thì, có thể nhảy **ngược về quá khứ** hoặc nhảy **vọt về tương lai**.
- **Leap second (giây nhuận):** Có thể tạo ra giây thứ `23:59:60` hoặc lặp lại cùng một mốc giây; kỹ thuật *leap smear* dàn trải giây nhuận trong nhiều giờ nhưng làm hai hệ thống dùng chiến lược khác nhau (smear vs step) lệch nhau tới $1\text{ s}$.

Để giảm sai số xuống cấp dưới micro-giây trong trung tâm dữ liệu tài chính/HFT, kỹ sư phải chuyển từ NTP sang **PTP (IEEE 1588) với NIC hardware timestamping** và đồng hồ nguồn GPS/atomic — xem chi tiết tại [[79 - Hardware Timestamping and PTP Deep Dive]].

### 2.3. Tại sao Wall Clock KHÔNG THỂ dùng để sắp thứ tự sự kiện phân tán (Last-Write-Wins Bug)
Giả sử một cơ sở dữ liệu phân tán dùng chiến lược **Last-Write-Wins (LWW)** dựa trên `CLOCK_REALTIME` của client hoặc node:
1. Tại thời điểm vật lý thực $t = 100.000\text{ s}$, Client 1 ghi `x = 1` vào Node A (có đồng hồ đang chạy nhanh $+15\text{ ms}$, nên gán timestamp `100.015`).
2. Sau khi ghi thành công, Client 1 báo cho Client 2 (quan hệ nhân quả rõ ràng!). Tại $t = 100.005\text{ s}$, Client 2 ghi `x = 2` vào Node B (có đồng hồ chuẩn xác, gán timestamp `100.005`).
3. Khi Node A và Node B hợp nhất trạng thái bằng quy tắc "giữ timestamp lớn hơn", `100.015 > 100.005` khiến **bản ghi mới hơn về mặt nhân quả (`x = 2`) bị âm thầm xóa sổ** mà không báo lỗi!

Kết luận nguyên lý: Trong hệ phân tán, nếu chỉ có wall clock với sai số không được kiểm soát chặt, **hai sự kiện cách nhau nhỏ hơn biên sai số đồng hồ không thể phân biệt được thứ tự thời gian thực**.

---

## 3. Đồng hồ Logic Lamport (Lamport Logical Clocks) `[S171]`

Năm 1978, Leslie Lamport `[S171]` chứng minh rằng khái niệm "thời gian vật lý" không cần thiết để định nghĩa thứ tự nhân quả; thay vào đó, thứ tự trong hệ phân tán được xác định bởi quan hệ **happens-before** (ký hiệu $\to$).

### 3.1. Quan hệ thứ tự bộ phận (Partial Order) *Happens-Before*
Với hai sự kiện $a, b$ trong một hệ phân tán, $a \to b$ ("$a$ xảy ra trước $b$") là quan hệ nhỏ nhất thỏa ba tiên đề `[S171]`:
1. **Thứ tự chương trình cục bộ:** Nếu $a$ và $b$ xảy ra trên cùng một tiến trình $P_i$ và $a$ đứng trước $b$, thì $a \to b$.
2. **Truyền thông điệp:** Nếu $a$ là sự kiện gửi thông điệp $m$ và $b$ là sự kiện nhận chính thông điệp $m$ đó, thì $a \to b$.
3. **Tính bắc cầu (Transitivity):** Nếu $a \to b$ và $b \to c$, thì $a \to c$.

Nếu không có $a \to b$ và cũng không có $b \to a$, ta nói $a$ và $b$ là **đồng thời (concurrent)**, ký hiệu $a \parallel b$. Do tồn tại các cặp sự kiện đồng thời, $\to$ chỉ là một **strict partial ordering**, không phải total ordering `[S171]`.

### 3.2. Thuật toán Lamport Clock và Điều kiện Đồng hồ (Clock Condition)
Mỗi tiến trình $P_i$ duy trì một bộ đếm nguyên $C_i$ (khởi tạo bằng $0$):
- **Quy tắc 1 (Sự kiện cục bộ hoặc gửi tin):** Trước mỗi sự kiện trên $P_i$, tăng $C_i \leftarrow C_i + 1$. Nếu gửi thông điệp $m$, đính kèm nhãn thời gian $T_m = C_i$.
- **Quy tắc 2 (Nhận tin $m$ mang nhãn $T_m$):** Khi $P_j$ nhận $m$, cập nhật $C_j \leftarrow \max(C_j, T_m) + 1$.

Nhờ hai quy tắc này, Lamport Clock thỏa **Clock Condition** `[S171]`:
$$a \to b \implies C(a) < C(b)$$

**Cảnh báo cốt lõi — Chiều đảo là SAI:**
$$C(a) < C(b) \not\Rightarrow a \to b$$
Một số nguyên đơn lẻ $C(e)$ nén một đồ thị nhân quả nhiều chiều xuống trục một chiều $\mathbb{N}$. Nếu $C(a) < C(b)$, ta chỉ biết chắc chắn $b \not\to a$, nhưng **không thể phân biệt** giữa $a \to b$ (có nhân quả) với $a \parallel b$ (hoàn toàn đồng thời).

### 3.3. Mở rộng sang Thứ tự Toàn phần (Total Ordering)
Để mọi tiến trình nhất trí cùng một thứ tự toàn phần $\Rightarrow$ mở rộng từ $\to$ (ví dụ dùng trong thuật toán loại trừ tương hỗ phân tán hoặc xếp hàng lệnh), Lamport `[S171]` dùng kỹ thuật phá hòa tất định bằng định danh nút duy nhất `node_id`:
$$a \Rightarrow b \iff \big(C(a) < C(b)\big) \lor \big(C(a) = C(b) \land \text{id}(P_a) < \text{id}(P_b)\big)$$
Thứ tự toàn phần $(C(e), \text{node\_id})$ là **nhất quán với nhân quả** ($a \to b \implies a \Rightarrow b$), nhưng thứ tự giữa các sự kiện đồng thời $a \parallel b$ là tùy ý theo `node_id`, không nhất thiết khớp với đồng hồ vật lý bên ngoài.

---

## 4. Đồng hồ Vector (Vector Clocks) và Đẳng cấu Nhân quả

Để đạt được chiều đảo — tức phát hiện chính xác xung đột đồng thời ($a \parallel b$) — Fidge và Mattern độc lập đề xuất **Vector Clocks**, gán cho mỗi tiến trình trong hệ $N$ nút một vector $V_i \in \mathbb{N}^N$:
- Khởi tạo $V_i = (0, 0, \dots, 0)$.
- **Sự kiện cục bộ / gửi tin trên $P_i$:** $V_i[i] \leftarrow V_i[i] + 1$; đính kèm toàn bộ $V_i$ vào thông điệp.
- **Nhận tin mang vector $V_m$ tại $P_j$:** Cập nhật theo từng thành phần $V_j[k] \leftarrow \max(V_j[k], V_m[k])$ với mọi $k \in \{1, \dots, N\}$, rồi tăng $V_j[j] \leftarrow V_j[j] + 1$.

Định nghĩa thứ tự bộ phận trên vector:
$$V(a) \le V(b) \iff \forall k,\; V(a)[k] \le V(b)[k]$$
$$V(a) < V(b) \iff V(a) \le V(b) \land \exists k,\; V(a)[k] < V(b)[k]$$

Khi đó, Vector Clock tạo ra một **đẳng cấu chính xác (exact isomorphism)** với quan hệ *happens-before*:
$$a \to b \iff V(a) < V(b)$$
$$a \parallel b \iff \neg(V(a) \le V(b)) \land \neg(V(b) \le V(a))$$

### 4.1. Ví dụ số minh họa: Lamport Clock vs Vector Clock (synthetic, đã kiểm chứng bằng Python)
Xét hệ 3 tiến trình $P_1, P_2, P_3$ thực thi 7 sự kiện theo trình tự sau:

| Bước | Tiến trình | Sự kiện & tác động | Lamport $L$ | Vector Clock $VC = (P_1, P_2, P_3)$ |
|---|---|---|---|---|
| 1 | $P_1$ | `a`: sự kiện cục bộ | $1$ | $(1, 0, 0)$ |
| 2 | $P_1$ | `b`: gửi tin $m_1$ tới $P_2$ | $2$ | $(2, 0, 0)$ |
| 3 | $P_3$ | `c`: sự kiện cục bộ | $1$ | $(0, 0, 1)$ |
| 4 | $P_2$ | `d`: nhận $m_1$ từ $P_1$ | $\max(0, 2) + 1 = 3$ | $(\max(0,2), 1, 0) = (2, 1, 0)$ |
| 5 | $P_2$ | `e`: gửi tin $m_2$ tới $P_3$ | $4$ | $(2, 2, 0)$ |
| 6 | $P_1$ | `f`: sự kiện cục bộ | $3$ | $(3, 0, 0)$ |
| 7 | $P_3$ | `g`: nhận $m_2$ từ $P_2$ | $\max(1, 4) + 1 = 5$ | $(2, 2, \max(1,0)+1) = (2, 2, 2)$ |

Kiểm tra các cặp sự kiện từ trace đã xác minh trên:
- **Nhân quả thực (`a` $\to$ `g`):** Chuỗi `a` $\to$ `b` $\to$ `d` $\to$ `e` $\to$ `g`. Cả hai đồng hồ đều ghi nhận: $L(a) = 1 < 5 = L(g)$ và $VC(a) = (1,0,0) < (2,2,2) = VC(g)$.
- **Phản ví dụ chiều đảo Lamport (`c` $\parallel$ `f`):** Ta có $L(c) = 1 < 3 = L(f)$, nhìn vào Lamport Clock có thể lầm tưởng `c` gây ra `f`. Nhưng kiểm tra Vector Clock: $VC(c) = (0,0,1)$ và $VC(f) = (3,0,0)$ không so sánh được với nhau ($0 < 3$ ở tọa độ 1 nhưng $1 > 0$ ở tọa độ 3) $\implies$ **`c` và `f` đồng thời (`c` $\parallel$ `f`)!**
- **Tương tự với (`f` $\parallel$ `e`):** $L(f) = 3 < 4 = L(e)$, nhưng $VC(f) = (3,0,0)$ và $VC(e) = (2,2,0)$ không so sánh được ($3 > 2$ ở tọa độ 1 nhưng $0 < 2$ ở tọa độ 2) $\implies$ **`f` $\parallel$ `e`!**

### 4.2. Giới hạn mở rộng $O(N)$ của Vector Clocks
Theo định lý Charron-Bost (1991), để biểu diễn chính xác hoàn toàn quan hệ đồng thời trong hệ $N$ tiến trình, kích thước vector **tối thiểu phải là $\Theta(N)$**. Nếu $N$ là số client (hàng triệu client di động như trong hệ Dynamo/Riak cũ), kích thước metadata phình to theo số actor từng ghi dữ liệu, đòi hỏi cơ chế cắt tỉa (pruning) — mà cắt tỉa lại làm mất tính đẳng cấu nhân quả (false conflicts). Vì vậy các hệ CSDL phân tán hiện đại chuyển sang **Hybrid Logical Clocks (HLC)** hoặc **Version Vectors giới hạn theo số replica** (ví dụ $N=3$ hoặc $5$).

---

## 5. Hybrid Logical Clocks (HLC) `[S174]` và Google TrueTime `[S175]`

Cả HLC và TrueTime đều giải quyết khoảng trống giữa hai thế giới: Lamport Clock giữ nhân quả nhưng mù thời gian thực (không trả lời được câu hỏi "đọc snapshot tại 10:00:00 UTC"), còn Physical Clock biết gần đúng thời gian thực nhưng phá vỡ nhân quả khi lệch giờ.

### 5.1. Hybrid Logical Clocks (HLC) `[S174]`
Được đề xuất bởi Kulkarni, Demirbas et al. `[S174]` (và ứng dụng rộng rãi trong CockroachDB, YugabyteDB, MongoDB), HLC biểu diễn mỗi dấu thời gian bằng một cặp $(l, c)$ gói gọn trong **64 bit** (ví dụ: 48 bit phần vật lý $l$ tương thích NTP và 16 bit bộ đếm logic $c$, cho phép tối đa $65535$ bước logic trong cùng một đơn vị thời gian vật lý $l$):
- $pt_j$: thời gian vật lý hiện tại từ NTP trên nút $j$.
- $l_j$: ước lượng thời gian vật lý tối đa đã biết qua giao tiếp nhân quả ($l_j \ge pt_j$).
- $c_j$: bộ đếm logic ghi nhận chuỗi sự kiện nhân quả xảy ra khi $l_j$ không đổi (do $pt_j$ chưa bắt kịp $l_j$).

**Thuật toán cập nhật HLC chuẩn `[S174]`:**
- **Khởi tạo:** $l_j = 0,\; c_j = 0$.
- **Khi có sự kiện cục bộ hoặc gửi tin tại nút $j$:**
  $$l'_j \leftarrow l_j; \qquad l_j \leftarrow \max(l'_j, pt_j)$$
  $$\text{Nếu } l_j = l'_j \text{ thì } c_j \leftarrow c_j + 1, \quad \text{ngược lại } c_j \leftarrow 0$$
- **Khi nút $j$ nhận tin mang $(l_m, c_m)$:**
  $$l'_j \leftarrow l_j; \qquad l_j \leftarrow \max(l'_j, l_m, pt_j)$$
  $$c_j \leftarrow \begin{cases} \max(c_j, c_m) + 1 & \text{nếu } l_j = l'_j = l_m \\ c_j + 1 & \text{nếu } l_j = l'_j \neq l_m \\ c_m + 1 & \text{nếu } l_j = l_m \neq l'_j \\ 0 & \text{ngược lại } (l_j = pt_j > \max(l'_j, l_m)) \end{cases}$$

**Tính chất bất biến của HLC `[S174]`:**
1. **Bảo toàn nhân quả như Lamport Clock:** $e \to f \implies (l_e, c_e) < (l_f, c_f)$ theo thứ tự từ điển.
2. **Bám sát đồng hồ vật lý có chặn trên:** Nếu sai lệch đồng hồ vật lý giữa mọi cặp nút bị chặn bởi $\epsilon$, thì $|l_j - pt_j| \le \epsilon$ và bộ đếm $c_j$ bị chặn trên (không trôi vô hạn như Lamport Clock).
3. **Giới hạn cần nhớ `[S174]`:** HLC vẫn chỉ là một chiều nên $(l_e, c_e) < (l_f, c_f) \not\Rightarrow e \to f$, và HLC không tự giải quyết tranh chấp ghi hay thay thế kiểm soát đồng thời (concurrency control); nếu một nút lỗi có đồng hồ nhảy vọt tương lai quá ngưỡng `max_offset`, các nút nhận phải từ chối/cách ly nút lỗi đó để tránh "đầu độc" $l$ của toàn cụm.

**Ví dụ số minh họa HLC (synthetic, đã kiểm chứng bằng Python):**
- Nút A đang ở $(l=1005, c=0)$ với $pt_A = 1005\text{ ms}$, gửi tin $m_1$: $l_A = \max(1005, 1005) = 1005 = l'_A \implies c_A = 1$, gửi nhãn $(1005, 1)$.
- Nút B bị chậm hơn $5\text{ ms}$: trạng thái $(1000, 0)$ tại $pt_B = 1000\text{ ms}$, nhận $(1005, 1)$: $l_B = \max(1000, 1005, 1000) = 1005 = l_m \implies c_B = 1 + 1 = 2$. Trạng thái mới $(1005, 2)$, độ lệch $l_B - pt_B = 5\text{ ms}$ (vẫn giữ nhân quả $(1005, 1) < (1005, 2)$!).
- Nút B thực hiện sự kiện cục bộ tại $pt_B = 1001\text{ ms}$ (vẫn nhỏ hơn $1005$): $l_B = 1005, c_B = 3$ (độ lệch co về $4\text{ ms}$).
- Nút B thực hiện sự kiện cục bộ tại $pt_B = 1006\text{ ms}$ (đồng hồ vật lý bắt kịp): $l_B = 1006 > 1005 \implies c_B = 0$ (độ lệch về $0\text{ ms}$!).

### 5.2. Google TrueTime và Cơ chế Commit Wait `[S175]`
Thay vì giả vờ đồng hồ vật lý là một điểm thời gian chính xác, Google Spanner `[S175]` trang bị máy chủ thời gian GPS và đồng hồ nguyên tử (atomic clocks — hai công nghệ có chế độ lỗi độc lập nhau) trong từng datacenter để cung cấp **TrueTime API** phơi bày tường minh **khoảng bất định đồng hồ (bounded clock uncertainty)**:

- `TT.now()` trả về khoảng $[\text{earliest}, \text{latest}]$ đảm bảo thời gian vật lý tuyệt đối $t_{\text{abs}}$ nằm trong $[\text{earliest}, \text{latest}]$ với bán độ rộng sai số $\epsilon = (\text{latest} - \text{earliest}) / 2$.
- `TT.after(t)` đúng khi và chỉ khi $t < \text{TT.now().earliest}$ (chắc chắn $t$ đã nằm trong quá khứ).
- `TT.before(t)` đúng khi và chỉ khi $t > \text{TT.now().latest}$ (chắc chắn $t$ nằm trong tương lai).

**Quy tắc Commit Wait bảo đảm External Consistency (Strict Serializability) `[S175]`:**
Để bảo đảm nếu giao dịch $T_2$ bắt đầu sau khi $T_1$ đã commit theo thời gian thực ($t_{\text{abs}}(e_1^{\text{commit}}) < t_{\text{abs}}(e_2^{\text{start}})$) thì dấu thời gian commit phải thỏa $s_1 < s_2$:
1. **Start (gán timestamp):** Coordinator chọn dấu thời gian commit $s_1 \ge \text{TT.now().latest}$ tại thời điểm bắt đầu pha commit.
2. **Commit Wait (chờ xóa bất định):** Coordinator **không được phép** thả khóa hay công bố dữ liệu cho client cho đến khi `TT.after(s_1)` trả về `true` (tức $\text{TT.now().earliest} > s_1$).

**Chứng minh nhanh:** Khi $T_1$ hoàn tất Commit Wait, ta có $s_1 < \text{TT.now().earliest} \le t_{\text{abs}}(e_1^{\text{commit}})$. Vì $T_2$ bắt đầu sau đó, $t_{\text{abs}}(e_1^{\text{commit}}) < t_{\text{abs}}(e_2^{\text{start}}) \le \text{TT.now().latest}_{T_2} \le s_2$. Suy ra chắc chắn $s_1 < s_2$!

**Ví dụ số minh họa tác động độ trễ của Commit Wait (synthetic, đã kiểm chứng bằng Python):**
- Giả sử sai số cận trên là $\epsilon = 4.0\text{ ms}$, nên bề rộng khoảng bất định là $2\epsilon = 8.0\text{ ms}$.
- Xét giao dịch $T_1$ bắt đầu pha commit ở thời gian thực $t_{\text{real}} = 100.0\text{ ms}$. **Ngay cả khi độ lệch thực tế của đồng hồ bằng đúng $0$**, `TT.now()` vẫn phải báo khoảng an toàn $[96.0, 104.0]\text{ ms}$, do đó $T_1$ gán $s_1 = 104.0\text{ ms}$.
- Để `TT.now().earliest` ($= t_{\text{real}} - 4.0$) vượt quá $104.0\text{ ms}$, hệ thống phải đợi đến khi $t_{\text{real}} > 108.0\text{ ms}$ — tức **thời gian chờ Commit Wait đúng bằng $2\epsilon = 8.0\text{ ms}$**!
- Tác động lên thông lượng trên một khóa nóng duy nhất (single hot key serial contention):
  - Với $\epsilon = 4\text{ ms}$ ($2\epsilon = 8\text{ ms}$): thông lượng tối đa trên một khóa tranh chấp là $1000 / 8 = 125\text{ tx/s}$.
  - Với $\epsilon = 7\text{ ms}$ ($2\epsilon = 14\text{ ms}$): giảm xuống còn $\approx 71.43\text{ tx/s}$.
  - Nếu dùng NTP thông thường với cận an toàn $\epsilon = 100\text{ ms}$ ($2\epsilon = 200\text{ ms}$): độ trễ commit tối thiểu nhảy lên $200\text{ ms}$ và thông lượng trên khóa nóng tụt thảm hại xuống chỉ còn $1000 / 200 = 5\text{ tx/s}$!
- **Bài học kiến trúc:** Đó là lý do Spanner đầu tư phần cứng GPS + atomic clocks để ép $\epsilon$ xuống vài mili-giây `[S175]`, còn các hệ thống chạy trên cloud phổ thông không có TrueTime (như CockroachDB dùng HLC `[S174]`) buộc phải chấp nhận *read uncertainty restarts* hoặc đánh đổi độ trễ đọc thay vì chờ $200\text{ ms}$ cho mọi giao dịch ghi.

---

## 6. Ba Định lý Bất khả thi Cốt lõi (Impossibility Results)

### 6.1. Bài toán Hai Vị Tướng (Two Generals Problem)
Hai vị tướng đóng quân trên hai ngọn đồi phải đồng thuận cùng tấn công vào cùng một giờ qua kênh truyền liên lạc **không đáng tin cậy** (sứ giả có thể bị bắt bất kỳ lúc nào — omission fault).

**Chứng minh quy nạp theo số thông điệp tối thiểu:** Giả sử tồn tại một giao thức giải được bài toán và gọi $k$ là số thông điệp tối thiểu mà giao thức đó cần gửi để cả hai cùng tấn công. Xét thông điệp thứ $k$ (cuối cùng) gửi từ tướng A sang tướng B:
- Vì A không chờ xác nhận cho thông điệp thứ $k$ (nếu chờ sẽ có thông điệp $k+1$), quyết định tấn công của A **không phụ thuộc** vào việc thông điệp $k$ có đến được B hay không.
- Nếu thông điệp $k$ bị mất giữa đường, A vẫn tấn công. Để tránh thảm bại (A tấn công một mình), B **bắt buộc vẫn phải tấn công** ngay cả khi không nhận được thông điệp $k$.
- Như vậy thông điệp thứ $k$ hoàn toàn thừa thãi $\implies$ tồn tại giao thức chỉ cần $k - 1$ thông điệp, mâu thuẫn với tính tối thiểu của $k$! Bằng quy nạp về $k = 0$: không thể đạt **Common Knowledge** (kiến thức chung vô hạn cấp) qua kênh truyền mất gói.

**Ý nghĩa thực chiến:** Đây là lý do trong [[114 - Reliable Financial APIs and Events]] không thể có "exactly-once network delivery" qua HTTP/TCP: bên gửi không bao giờ chắc chắn 100% gói ACK cuối cùng đã được đối tác xử lý mà không có thêm trạng thái bền vững + idempotency key ở tầng ứng dụng.

### 6.2. Định lý Bất khả thi FLP (Fischer–Lynch–Paterson, 1985) `[S172]`
**Phát biểu `[S172]`:** Trong một hệ thống **hoàn toàn bất đồng bộ (asynchronous model)** — không có cận trên cho độ trễ thông điệp và không có cận trên cho tốc độ xử lý của tiến trình — **không tồn tại bất kỳ giao thức đồng thuận tất định (deterministic consensus protocol) nào luôn kết thúc đúng (totally correct) dù chỉ có 1 tiến trình có thể bị crash (fail-stop)**.

**Ý tưởng chứng minh (bivalent configurations) `[S172]`:**
Một cấu hình (configuration) gọi là *0-valent* nếu mọi nhánh thực thi từ đó chỉ có thể quyết định $0$, *1-valent* nếu chỉ quyết định $1$, và *bivalent* nếu còn có thể dẫn tới cả $0$ lẫn $1$. Chứng minh gồm 2 bổ đề:
1. Tồn tại ít nhất một cấu hình khởi đầu *bivalent* (nếu không, lật 1 bit input ban đầu của 1 nút sẽ nhảy thẳng từ 0-valent sang 1-valent, nhưng nếu nút đó crash ngay từ đầu thì hệ thống không thể phân biệt hai trạng thái!).
2. Từ bất kỳ cấu hình *bivalent* nào, kẻ thù điều phối lịch mạng bất đồng bộ (adversary scheduler) luôn có thể trì hoãn một thông điệp cụ thể sao cho bước tiếp theo vẫn rơi vào một cấu hình *bivalent* khác — kéo dài vô hạn không bao giờ quyết định (*possibility of nontermination* `[S172]`).

**Hệ thống thực vượt qua FLP bằng cách nào?** Không ai "phá vỡ" FLP; mọi giao thức thực đều **nới lỏng ít nhất một giả định của FLP** `[S172]`:
- **Partial Synchrony (Đồng bộ cục bộ — Raft, Paxos, VSR):** Giả định sau một thời điểm chưa biết (Global Stabilization Time — GST), độ trễ mạng tạm ổn định dưới một ngưỡng $\Delta$ đủ lâu để bầu leader và commit. Khi mạng hỗn loạn trước GST, hệ thống **hy sinh Liveness để bảo vệ tuyệt đối Safety**.
- **Randomization (Ngẫu nhiên hóa — Ben-Or, Raft randomized election timeout):** Phá vỡ tính tất định để kẻ thù không thể giữ hệ thống trong trạng thái bivalent mãi mãi; thuật toán kết thúc với xác suất $1$ (almost sure termination).
- **Unreliable Failure Detectors (Chandra–Toueg, ví dụ $\diamond S$):** Bổ sung oracle nghi ngờ lỗi đủ yếu để giải đồng thuận (xem $\phi$ Accrual Failure Detector ở bài `227`).

### 6.3. Định lý CAP `[S173]` và Mở rộng PACELC
**Phát biểu hình thức (Gilbert & Lynch `[S173]`):** Trong mô hình bất đồng bộ với khả năng mất thông điệp (Network Partition — **P**), một dịch vụ đọc/ghi phân tán không thể đồng thời bảo đảm cả hai tính chất:
- **Consistency (C — trong chứng minh CAP chính là Linearizability):** Một **safety property** đảm bảo mọi phản hồi gửi về client đều tuân theo thứ tự nguyên tử hợp lệ theo thời gian thực `[S173]`.
- **Availability (A — Total Availability):** Một **liveness property** yêu cầu **mọi** nút không bị crash đều phải trả phản hồi hoàn tất (không báo lỗi/treo vô hạn) cho mọi request nhận được `[S173]`.

**Chứng minh 3 dòng:** Giả sử mạng bị cắt thành hai nửa $G_1$ và $G_2$ không thể giao tiếp với nhau. Client gửi `Write(x = v1)` tới nút ở $G_1$. Để đảm bảo **A**, $G_1$ buộc phải trả `OK` mà không thể báo cho $G_2$. Ngay sau đó, Client khác gửi `Read(x)` tới nút ở $G_2$. Để đảm bảo **A**, $G_2$ buộc phải trả kết quả — nhưng $G_2$ chỉ có giá trị cũ $v_0$, **vi phạm Linearizability (C)**! Ngược lại, nếu $G_2$ từ chối trả lời hoặc chờ kết nối lại để giữ **C**, hệ thống **vi phạm A**.

**Mở rộng PACELC (Daniel Abadi, 2012):**
CAP chỉ mô tả hành vi *khi có phân mảnh mạng* (P). Nhưng trong phần lớn thời gian vận hành bình thường (**E** — *Else*, khi không có partition), kiến trúc sư vẫn phải chọn giữa **Latency (L)** và **Consistency (C)**:
- **PC/EC (như Spanner, etcd, TigerBeetle, H-Store/VoltDB):** Khi partition chọn Consistency; lúc bình thường vẫn chấp nhận trả độ trễ đồng bộ quorum/Commit Wait để giữ Consistency mạnh.
- **PA/EL (như Dynamo, Cassandra cấu hình mặc định):** Khi partition chọn Availability; lúc bình thường ưu tiên độ trễ thấp bằng replication bất đồng bộ hoặc sloppy quorum.
- **PC/EL (như PNUTS hoặc đọc local stale ở một số hệ Raft có cờ `Serializable` read):** Giữ nhất quán mạnh trên ghi khi có partition, nhưng đánh đổi cho phép đọc cục bộ độ trễ thấp (có thể cũ nhẹ) lúc bình thường.

---

## 7. Failure Modes, Giả định và Bẫy Kỹ thuật Thực chiến

| Chế độ lỗi (Failure Mode) | Nguyên nhân vật lý / lý thuyết | Hệ quả thực tế | Biện pháp phòng thủ |
|---|---|---|---|
| **Timeout âm / Lease hết hạn sớm** | Dùng `CLOCK_REALTIME` đo thời lượng; NTP step nhảy tiến/lùi | False failover, hủy giao dịch hợp lệ hoặc phá lock | Dùng `CLOCK_MONOTONIC` cho mọi timer cục bộ; dùng fencing tokens ở server (`223`) |
| **Silent Data Loss trên LWW** | Sắp thứ tự ghi liên máy bằng wall clock không có cận $\epsilon$ | Ghi mới hơn về nhân quả bị ghi đè âm thầm | Dùng consensus log (`223`), version vectors hoặc HLC kết hợp OCC/locks |
| **HLC Poisoning (đầu độc đồng hồ)** | Một nút hỏng phần cứng có wall clock nhảy vọt +1 năm phát tán $l_m$ ra cả cụm | Toàn cụm có $l \gg pt$, đóng băng hoặc phá TTL dữ liệu | Kiểm tra ngưỡng `max_clock_offset` (ví dụ từ chối/cách ly nút lệch quá $250\text{ ms}$–$500\text{ ms}$) |
| **TrueTime $\epsilon$ phình to** | Mất tín hiệu GPS đồng thời lỗi đồng bộ atomic clock | $2\epsilon$ tăng vọt kéo theo Commit Wait tăng và nghẽn toàn cụm | Giám sát chặt $\epsilon$ như metric hạng nhất; dự phòng đa nguồn thời gian độc lập |
| **Livelock bầu cử (FLP thực chiến)** | Timeout bầu cử cố định giống nhau trên mọi nút | Các nút liên tục chia phiếu không bao giờ chọn được leader | Randomized election timeouts (`223`) + PreVote |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp độ trôi tinh thể thạch anh và độ trễ Commit Wait 2ε của TrueTime.*

```mermaid
flowchart LR
    Phys["Physical Clock (Drift + NTP Step)"] --> Mono["Monotonic (Local Timer Only)"]
    Phys --> HLC["HLC (l, c) Causal + Bounded"]
    Phys --> TT["TrueTime [earliest, latest]"]
    TT --> CW["Commit Wait 2*eps"]
    HLC --> Cap["FLP / CAP / PACELC Limits"]
```

![Hình tổng hợp độ trôi tinh thể thạch anh và độ trễ Commit Wait 2ε của TrueTime.](../assets/figures/15_distributed_clocks_truetime_wait.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`clocks-ntp`)](../docs/visual-lab/index.html#sim=clocks-ntp)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Câu hỏi Tự kiểm tra (Learner Self-Checks)

1. Một hệ thống HFT cần độ chính xác dấu thời gian trong phạm vi $100\text{ }\mu\text{s}$ giữa các máy chủ. Với tinh thể thạch anh trôi $50\text{ ppm}$ ở mỗi máy và lệch ngược chiều nhau, hai máy không đồng bộ sẽ vượt ngưỡng $100\text{ }\mu\text{s}$ sau bao lâu? Tại sao NTP qua WAN không giải quyết được yêu cầu này?
2. Cho 2 sự kiện $x$ và $y$ trên hai nút khác nhau với nhãn Lamport $L(x) = 7$ và $L(y) = 12$. Ta có thể kết luận gì và **không thể** kết luận gì về quan hệ giữa $x$ và $y$? Làm sao Vector Clock giải quyết điểm mù này và cái giá phải trả về kích thước metadata là gì?
3. Trong thuật toán HLC `[S174]`, điều gì xảy ra với thành phần $c$ khi một nút nhận liên tiếp 5 thông điệp từ một nút khác có đồng hồ vật lý chạy nhanh hơn nó $20\text{ ms}$? Khi nào $c$ được đặt lại về $0$?
4. Giải thích bằng công thức tại sao trong Spanner `[S175]`, ngay cả khi sai lệch đồng hồ thực tế tại thời điểm commit bằng đúng $0$, giao dịch ghi vẫn phải chịu thời gian Commit Wait xấp xỉ $2\epsilon$.
5. Một đồng nghiệp khẳng định: *"Hệ thống Raft của chúng ta giải được đồng thuận khi 1 nút bị crash, vậy định lý FLP `[S172]` đã bị bác bỏ trong thực tế."* Hãy phản biện lập luận này bằng cách chỉ rõ chính xác giả định nào của FLP mà Raft đã thay đổi và điều gì xảy ra với Raft khi mạng mất tính partial synchrony.

---

## Từ khóa tìm kiếm và bước tiếp theo

**Search keywords:** `"CLOCK_REALTIME vs CLOCK_MONOTONIC NTP slew step"`, `"Lamport 1978 happens-before logical clocks"`, `"Vector Clocks Charron-Bost lower bound"`, `"Hybrid Logical Clocks Kulkarni Demirbas 2014"`, `"Google Spanner TrueTime Commit Wait external consistency"`, `"Two Generals FLP impossibility Gilbert Lynch CAP PACELC"`.

**Bước tiếp theo:** Tiếp tục học các mô hình nhất quán dữ liệu và cấp độ cô lập giao dịch tại [[222 - Consistency Models Linearizability and Isolation Levels]], và đối chiếu phần cứng đồng bộ thời gian thực tại [[79 - Hardware Timestamping and PTP Deep Dive]]. Luyện tập định lượng trace đồng hồ và định lý bất khả thi tại [[252 - Math Quant Distributed and Inference Practice Problems]].
