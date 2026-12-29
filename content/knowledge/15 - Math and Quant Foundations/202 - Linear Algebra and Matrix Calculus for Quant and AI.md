---
title: 202 - Linear Algebra and Matrix Calculus for Quant and AI
tags: [math/linear-algebra, math/matrix-calculus, quant/foundations, ai/foundations]
aliases: [Pillar 1 Linear Algebra, Matrix Calculus, SVD Cholesky QR VJP]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Trụ cột 1: Đại số Tuyến tính Số học và Giải tích Ma trận cho Quant & AI

## Tiên quyết, phạm vi và nguồn gốc

Đọc [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] (6 tiền đề phổ thông, đặc biệt Chain Rule và nhân ma trận cơ bản) và [[201 - Core Math for Quant and AI Hub]]. Đối chiếu bổ sung phần hiệp phương sai và conditioning trong [[176 - Numerical Finance and Stochastic Methods]].

Nguồn đối chiếu trọng tâm: Gilbert Strang MIT 18.06 [S136], Terence Parr & Jeremy Howard (*The Matrix Calculus You Need For Deep Learning*) [S135], và MIT 18.S096 Linear Algebra [S82] (chi tiết phạm vi tại [[140 - Verified Source Register]]). Mọi ví dụ số học dưới đây là **dữ liệu tổng hợp (synthetic worked examples)** đã được tính toán kiểm chứng bằng Python trên chuẩn IEEE-754 `float64`, tách biệt hoàn toàn với các bài tập chưa có lời giải.

---

## 1. Bốn Không gian Con Cơ bản (The Four Fundamental Subspaces)

Xét một ma trận $A \in \mathbb{R}^{m \times n}$ có hạng (rank) là $r \le \min(m, n)$. Ma trận $A$ không chỉ là một bảng số: nó là một ánh xạ tuyến tính $x \mapsto Ax$ từ $\mathbb{R}^n$ sang $\mathbb{R}^m$ phân rã hai không gian nguồn–đích thành **4 không gian con trực giao theo cặp** [S136]:

| Không gian con | Định nghĩa | Nằm trong | Số chiều | Ý nghĩa kỹ thuật |
|---|---|---|---|---|
| **Column Space** $\mathcal{C}(A)$ | $\{Ax : x \in \mathbb{R}^n\}$ | $\mathbb{R}^m$ | $r$ | Tập mọi giá trị dự báo $\hat{y} = X\beta$ mà mô hình tuyến tính có thể tạo ra |
| **Row Space** $\mathcal{C}(A^T)$ | $\{A^T y : y \in \mathbb{R}^m\}$ | $\mathbb{R}^n$ | $r$ | Không gian các tổ hợp tham số thực sự làm thay đổi đầu ra |
| **Nullspace** $\mathcal{N}(A)$ | $\{x \in \mathbb{R}^n : Ax = 0\}$ | $\mathbb{R}^n$ | $n - r$ | Các hướng tham số “vô hình” (đa cộng tuyến hoàn hảo — thay đổi $\beta$ theo $\mathcal{N}(A)$ không đổi $X\beta$) |
| **Left Nullspace** $\mathcal{N}(A^T)$ | $\{y \in \mathbb{R}^m : A^T y = 0\}$ | $\mathbb{R}^m$ | $m - r$ | Không gian chứa vector phần dư (residual) $e = y - X\hat{\beta}$ của bài toán bình phương tối thiểu |

### Định lý Cơ bản của Đại số Tuyến tính & Phép chiếu OLS

Hai cặp không gian con trực giao bù nhau (orthogonal complements) hoàn hảo [S136]:

$$\mathcal{C}(A^T) \perp \mathcal{N}(A) \quad \text{trong } \mathbb{R}^n, \qquad \mathcal{C}(A) \perp \mathcal{N}(A^T) \quad \text{trong } \mathbb{R}^m$$

**Hệ quả hình học cho Hồi quy Tuyến tính (OLS):** Khi $b \notin \mathcal{C}(A)$ (hệ quá xác định $m > n$, có nhiễu), bài toán $\min_x \|Ax - b\|_2^2$ tìm hình chiếu trực giao $p = A\hat{x} \in \mathcal{C}(A)$ gần $b$ nhất. Khoảng cách ngắn nhất đạt được khi và chỉ khi vector sai số $e = b - A\hat{x}$ vuông góc với mọi cột của $A$, tức là $e \in \mathcal{N}(A^T)$:

$$A^T (b - A\hat{x}) = 0 \iff A^T A \hat{x} = A^T b$$

Khi $A$ đủ hạng cột ($r = n \implies \mathcal{N}(A) = \{0\}$), ma trận $A^T A$ khả nghịch và nghiệm $\hat{x}$ là duy nhất. Tuy nhiên, như mục 2 dưới đây chứng minh, **việc trực tiếp lập và giải $A^T A$ bằng số học dấu phẩy động là một cái bẫy điều kiện số nghiêm trọng**.

---

## 2. Trực giao, Phân rã QR và Cái bẫy Bình phương Điều kiện số của $X^T X$

### Tại sao ma trận trực giao là chuẩn vàng số học?

Một ma trận $Q \in \mathbb{R}^{m \times n}$ có các cột trực chuẩn ($Q^T Q = I_n$) bảo toàn chuẩn Euclid và tích vô hướng:

$$\|Qx\|_2^2 = x^T Q^T Q x = \|x\|_2^2, \qquad \kappa_2(Q) = \frac{\sigma_{\max}(Q)}{\sigma_{\min}(Q)} = 1$$

Do đó, mọi phép nhân với ma trận trực giao $Q$ (như phép phản xạ Householder hay phép quay Givens) **không hề khuếch đại sai số làm tròn** của số dấu phẩy động.

### Gram-Schmidt cổ điển (CGS), Gram-Schmidt cải tiến (MGS) và Householder QR

Phân rã QR viết $X = QR$ với $Q \in \mathbb{R}^{m \times n}$ trực chuẩn cột và $R \in \mathbb{R}^{n \times n}$ tam giác trên. Khi đó bài toán bình phương tối thiểu rút gọn thành hệ tam giác trên $R \hat{\beta} = Q^T y$ mà không bao giờ phải nhân $X^T X$:

1. **Classical Gram-Schmidt (CGS):** Tính toàn bộ hình chiếu lên các cột $q_1, \dots, q_{j-1}$ đồng thời từ vector gốc $x_j$: $v_j = x_j - \sum_{i=1}^{j-1} (q_i^T x_j) q_i$. Khi các cột của $X$ gần phụ thuộc tuyến tính, phép trừ các đại lượng lớn gần bằng nhau gây **triệt tiêu thảm họa (catastrophic cancellation)**, khiến các cột của $Q$ mất hoàn toàn tính trực giao.
2. **Modified Gram-Schmidt (MGS):** Cập nhật liên tiếp trực tiếp lên vector phần dư $v \leftarrow v - (q_i^T v) q_i$ sau mỗi bước $i$. Toán học tương đương CGS trên $\mathbb{R}$, nhưng trên `float64` sai số mất trực giao giảm xuống tỷ lệ với $\kappa_2(X) \cdot \epsilon_{\text{mach}}$ — tốt hơn CGS nhưng vẫn mất trực giao khi $\kappa_2(X)$ rất lớn.
3. **Householder Reflections:** Áp dụng chuỗi phép phản xạ trực giao $H_k = I - 2\frac{u_k u_k^T}{u_k^T u_k}$ để triệt tiêu các phần tử dưới đường chéo từng cột một. Vì tích các ma trận trực giao luôn gần trực giao ở mức máy, $\|Q_{\text{HH}}^T Q_{\text{HH}} - I\|_F = O(\epsilon_{\text{mach}})$ **bất kể $\kappa_2(X)$ lớn đến đâu**.

**Ví dụ tổng hợp 2.1 (đã kiểm chứng Python `float64`) — So sánh mất trực giao trên ma trận Läuchli $4 \times 3$ với $\varepsilon = 10^{-8}$:**

Xét ma trận gần đa cộng tuyến:

$$X = \begin{bmatrix} 1 & 1 & 1 \\ \varepsilon & 0 & 0 \\ 0 & \varepsilon & 0 \\ 0 & 0 & \varepsilon \end{bmatrix}, \qquad \varepsilon = 10^{-8}$$

Sai số mất trực giao $\|Q^T Q - I\|_F$ đo được trong `float64`:
- **Classical Gram-Schmidt (CGS):** $\|Q_{\text{CGS}}^T Q_{\text{CGS}} - I\|_F \approx 7.071 \times 10^{-1}$ (mất sạch tính trực giao!)
- **Modified Gram-Schmidt (MGS):** $\|Q_{\text{MGS}}^T Q_{\text{MGS}} - I\|_F \approx 1.155 \times 10^{-8}$ (tỷ lệ với $\kappa_2(X)\epsilon_{\text{mach}}$)
- **Householder QR:** $\|Q_{\text{HH}}^T Q_{\text{HH}} - I\|_F \approx 4.644 \times 10^{-16}$ (đạt độ chính xác máy!)

### Chứng minh Normal Equations bình phương Condition Number

Nếu $X$ có các giá trị kỳ dị (singular values) $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_n > 0$ thì các trị riêng của $X^T X$ đúng bằng $\sigma_1^2 \ge \dots \ge \sigma_n^2$. Do đó điều kiện số chuẩn-2 bị **bình phương**:

$$\kappa_2(X^T X) = \frac{\sigma_1^2}{\sigma_n^2} = \left(\frac{\sigma_1}{\sigma_n}\right)^2 = \kappa_2(X)^2$$

Với IEEE-754 `float64` có sai số máy $\epsilon_{\text{mach}} \approx 2.22 \times 10^{-16}$ (~16 chữ số thập phân): chỉ cần $\kappa_2(X) \approx 10^8$ là $\kappa_2(X^T X) \approx 10^{16}$, khiến hệ phương trình chuẩn mất toàn bộ chữ số có nghĩa [S82].

**Ví dụ tổng hợp 2.2 (đã kiểm chứng Python `float64`) — QR vs Normal Equations:**

Xét $X = \begin{bmatrix} 1 & 1 \\ \varepsilon & 0 \\ 0 & \varepsilon \end{bmatrix}$, nghiệm thật $\beta_{\text{true}} = \begin{bmatrix} 1.0 \\ 2.0 \end{bmatrix}$ và $y = X\beta_{\text{true}} = \begin{bmatrix} 3.0 \\ \varepsilon \\ 2\varepsilon \end{bmatrix}$. Giải tích cho $\sigma_1 = \sqrt{2 + \varepsilon^2}$ và $\sigma_2 = \varepsilon$:

| Tham số $\varepsilon$ | $\kappa_2(X)$ | $\kappa_2(X^T X)$ | Sai số Householder QR $\lVert\hat{\beta}_{\text{QR}} - \beta_{\text{true}}\rVert_2$ | Sai số Normal Eq $\lVert\hat{\beta}_{\text{NE}} - \beta_{\text{true}}\rVert_2$ |
|---|---|---|---|---|
| `1e-4` | `1.414214e+04` | `2.000000e+08` | `6.280e-16` | `1.570e-08` (mất 8 chữ số chính xác) |
| `1e-8` | `1.414214e+08` | Suy biến (`float64` làm tròn $1 + 10^{-16} \to 1.0$) | `0.000e+00` (khôi phục đúng `[1.0, 2.0]`) | **Thất bại hoàn toàn (`Singular matrix`)** |

Ở $\varepsilon = 10^{-8}$, trong `float64` ta có $\varepsilon^2 = 10^{-16} < \epsilon_{\text{mach}}/2$, nên $X^T X$ làm tròn thành $\begin{bmatrix} 1.0 & 1.0 \\ 1.0 & 1.0 \end{bmatrix}$ có trị riêng `[0.0, 2.0]`! Đó là lý do mọi bộ giải hồi quy nghiêm túc dùng **QR hoặc SVD** thay vì tính $(X^T X)^{-1} X^T y$.

---

## 3. Trị riêng, Vector riêng và Định lý Phổ cho Ma trận Đối xứng PSD

Với ma trận vuông $A \in \mathbb{R}^{n \times n}$, một vector $v \neq 0$ và số $\lambda$ thỏa $Av = \lambda v$ gọi là vector riêng và trị riêng [S136]. Không phải mọi ma trận vuông đều chéo hóa được (ma trận defective có số chiều không gian riêng nhỏ hơn bội đại số, và ma trận bất đối xứng có thể có trị riêng phức).

### Định lý Phổ (Spectral Theorem)

Nếu $S \in \mathbb{R}^{n \times n}$ là ma trận **thực đối xứng ($S = S^T$)** — ví dụ ma trận hiệp phương sai $\Sigma$, ma trận tương quan hay ma trận Hessian của hàm trơn — thì $S$ luôn sở hữu hai tính chất cực mạnh [S136][S82]:
1. Mọi trị riêng $\lambda_1, \dots, \lambda_n$ đều là **số thực**.
2. Tồn tại một cơ sở **trực chuẩn** các vector riêng $Q = [q_1, \dots, q_n]$ ($Q^T Q = I$) sao cho:

$$S = Q \Lambda Q^T = \sum_{i=1}^n \lambda_i q_i q_i^T$$

### Thương số Rayleigh và Đặc trưng PSD / SPD

Với mọi $x \neq 0$, đổi biến $y = Q^T x$ ($\|y\|_2 = \|x\|_2$) cho thương số Rayleigh:

$$R(x) = \frac{x^T S x}{x^T x} = \frac{\sum_{i=1}^n \lambda_i y_i^2}{\sum_{i=1}^n y_i^2} \implies \lambda_{\min}(S) \le \frac{x^T S x}{x^T x} \le \lambda_{\max}(S)$$

Từ đây suy ra ngay điều kiện tương đương giữa hình học dạng toàn phương và phổ trị riêng:
- **Positive Semidefinite (PSD, $S \succeq 0$):** $x^T S x \ge 0 \;\forall x \iff \lambda_i \ge 0 \;\forall i$. Mọi ma trận hiệp phương sai hợp lệ $\Sigma = \mathbb{E}[(r - \mu)(r - \mu)^T]$ bắt buộc phải PSD vì phương sai danh mục $w^T \Sigma w = \mathrm{Var}(w^T r) \ge 0$.
- **Positive Definite (SPD, $S \succ 0$):** $x^T S x > 0 \;\forall x \neq 0 \iff \lambda_i > 0 \;\forall i$. Điều kiện này đảm bảo $\Sigma$ khả nghịch, bài toán tối ưu toàn phương lồi chặt (strictly convex) và phân rã Cholesky tồn tại duy nhất.

---

## 4. Phân rã Giá trị Kỳ dị (SVD) và Phân tích Thành phần Chính (PCA)

Trong khi phân rã phổ chỉ áp dụng cho ma trận vuông đối xứng, **SVD tồn tại cho MỌI ma trận chữ nhật $A \in \mathbb{R}^{m \times n}$** [S136][S82]:

$$A = U \Sigma V^T = \sum_{i=1}^r \sigma_i u_i v_i^T$$

trong đó:
- $U \in \mathbb{R}^{m \times m}$ trực giao (các cột $u_1, \dots, u_r$ tạo cơ sở trực chuẩn cho $\mathcal{C}(A)$, các cột $u_{r+1}, \dots, u_m$ cho $\mathcal{N}(A^T)$),
- $V \in \mathbb{R}^{n \times n}$ trực giao (các cột $v_1, \dots, v_r$ tạo cơ sở trực chuẩn cho $\mathcal{C}(A^T)$, các cột $v_{r+1}, \dots, v_n$ cho $\mathcal{N}(A)$),
- $\Sigma \in \mathbb{R}^{m \times n}$ đường chéo với các giá trị kỳ dị $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0$.

**Ý nghĩa hình học:** Mọi phép biến đổi tuyến tính $A$ bất kỳ đều phân rã thành 3 bước trực quan: (1) xoay/phản xạ theo cơ sở trực chuẩn đầu vào ($V^T$), (2) kéo giãn độc lập dọc các trục tọa độ ($\Sigma$), (3) xoay/phản xạ sang cơ sở trực chuẩn đầu ra ($U$).

### Định lý Eckart–Young–Mirsky (Xấp xỉ Hạng Thấp Tối ưu)

Cắt cụt SVD tại hạng $k < r$ tạo ra $A_k = \sum_{i=1}^k \sigma_i u_i v_i^T$. Trong tất cả các ma trận $B$ có $\mathrm{rank}(B) \le k$, $A_k$ là xấp xỉ tối ưu đồng thời theo cả chuẩn phổ lẫn chuẩn Frobenius:

$$\min_{\mathrm{rank}(B) \le k} \|A - B\|_2 = \|A - A_k\|_2 = \sigma_{k+1}, \qquad \min_{\mathrm{rank}(B) \le k} \|A - B\|_F = \|A - A_k\|_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}$$

### PCA: Tại sao phải tính qua SVD của $X_c$ thay vì phân rã trị riêng của $S$?

Cho ma trận dữ liệu đã trừ trung bình theo cột $X_c \in \mathbb{R}^{n \times d}$ ($n$ quan sát, $d$ đặc trưng). Ma trận hiệp phương sai mẫu là $S = \frac{1}{n - 1} X_c^T X_c$. Nếu $X_c = U \Sigma V^T$ (economy SVD), thay trực tiếp vào $S$:

$$S = \frac{1}{n - 1} (V \Sigma^T U^T)(U \Sigma V^T) = V \left(\frac{\Sigma^2}{n - 1}\right) V^T$$

Như vậy các trục thành phần chính (principal directions) chính là các vector kỳ dị phải $v_i$, và phương sai dọc trục $i$ chính là $\lambda_i = \frac{\sigma_i^2}{n - 1}$. Tính PCA trực tiếp qua SVD của $X_c$ tránh hoàn toàn bước tạo $X_c^T X_c$, do đó **không bị bình phương condition number** và giữ nguyên độ chính xác của các thành phần phương sai nhỏ (rất quan trọng khi ước lượng nhân tố rủi ro nhỏ hoặc statistical arbitrage residuals) [S82].

**Ví dụ tổng hợp 2.3 (đã kiểm chứng Python) — SVD, PCA và Sai số Xấp xỉ Hạng 1:**

Xét ma trận $4 \times 2$ đã căn giữa ($n = 4$, trung bình mỗi cột bằng `0.0`):

$$X_c = \begin{bmatrix} 3.0 & 2.0 \\ 1.0 & 1.0 \\ -1.0 & -1.0 \\ -3.0 & -2.0 \end{bmatrix}$$

Kết quả SVD kiểm chứng bằng Python:
- Các giá trị kỳ dị: $\sigma_1 \approx 5.464986$, $\sigma_2 \approx 0.365966$.
- Đối chiếu với trị riêng của hiệp phương sai mẫu $S = \frac{1}{3} X_c^T X_c$:
  $$\lambda_1 = \frac{\sigma_1^2}{3} \approx 9.955356, \qquad \lambda_2 = \frac{\sigma_2^2}{3} \approx 0.044644$$
- Tỷ lệ phương sai giải thích: thành phần chính thứ nhất giữ $\frac{\sigma_1^2}{\sigma_1^2 + \sigma_2^2} \approx 99.5536\%$, thành phần thứ hai giữ `0.4464%`.
- Trục chính thứ nhất: $v_1 \approx [-0.817416, -0.576048]^T$ (xác định sai khác dấu $\pm v_1$).
- Sai số Frobenius của xấp xỉ hạng 1: $\|X_c - X_1\|_F \approx 0.365966$, khớp chính xác với $\sigma_2$.

---

## 5. Phân rã Cholesky ($A = L L^T$): Tốc độ Gấp đôi LU và Bộ Phát hiện Vi phạm PSD

Với mọi ma trận đối xứng xác định dương (SPD) $A \in \mathbb{R}^{n \times n}$, tồn tại duy nhất một ma trận tam giác dưới $L$ có các phần tử đường chéo dương ($L_{jj} > 0$) sao cho $A = L L^T$.

### Công thức đệ quy theo cột

Từ đồng nhất thức $A_{ij} = \sum_{k=1}^{\min(i,j)} L_{ik} L_{jk}$, ta tính từng cột $j = 1, \dots, n$:

$$L_{jj} = \sqrt{A_{jj} - \sum_{k=1}^{j-1} L_{jk}^2}, \qquad L_{ij} = \frac{1}{L_{jj}} \left(A_{ij} - \sum_{k=1}^{j-1} L_{ik} L_{jk}\right) \quad (i > j)$$

### Tại sao Cholesky vượt trội LU cho ma trận SPD?

1. **Giảm một nửa chi phí tính toán và bộ nhớ:** Phân rã LU chuẩn tốn $\approx \frac{2}{3} n^3$ FLOPs và phải lưu cả $L$ lẫn $U$. Cholesky khai thác triệt để tính đối xứng nên chỉ tốn **$\approx \frac{1}{3} n^3$ FLOPs** và chỉ lưu một nửa tam giác dưới $L$.
2. **Ổn định số học không cần pivoting:** Với ma trận SPD, tổng bình phương mỗi hàng của $L$ bị chặn bởi phần tử đường chéo gốc: $\sum_{k=1}^i L_{ik}^2 = A_{ii}$, nên các phần tử của $L$ không bao giờ bùng nổ — không cần đổi hàng (partial pivoting) như LU.
3. **Bộ phát hiện Non-SPD tức thì (Built-in SPD Detector):** Ma trận đối xứng $A$ là SPD khi và chỉ khi mọi biểu thức dưới dấu căn $A_{jj} - \sum_{k=1}^{j-1} L_{jk}^2 > 0$. Ngay khi gặp giá trị $\le 0$, thuật toán lập tức báo lỗi chứng minh ma trận không xác định dương. Trong mô phỏng Monte Carlo đa tài sản ($Z_{\text{corr}} = L Z_{\text{iid}}$ với $Z_{\text{iid}} \sim \mathcal{N}(0, I)$ thì $\mathrm{Cov}(Z_{\text{corr}}) = L I L^T = \Sigma$), Cholesky là bước kiểm định sống còn.

**Ví dụ tổng hợp 2.4 (đã kiểm chứng Python) — Cholesky chính xác $3 \times 3$ và giải hệ $Ax = b$:**

Xét ma trận đối xứng $A$ (trị riêng $\approx 2.690807, 9.305598, 23.003596 > 0 \implies$ SPD):

$$A = \begin{bmatrix} 4 & 2 & -2 \\ 2 & 10 & 5 \\ -2 & 5 & 21 \end{bmatrix}$$

Tính từng cột theo công thức Cholesky:
- Cột 1: $L_{11} = \sqrt{4} = 2$; $L_{21} = 2/2 = 1$; $L_{31} = -2/2 = -1$.
- Cột 2: $L_{22} = \sqrt{10 - 1^2} = \sqrt{9} = 3$; $L_{32} = (5 - (-1)(1))/3 = 6/3 = 2$.
- Cột 3: $L_{33} = \sqrt{21 - (-1)^2 - 2^2} = \sqrt{16} = 4$.

Thu được nhân tử tam giác dưới chính xác:

$$L = \begin{bmatrix} 2 & 0 & 0 \\ 1 & 3 & 0 \\ -1 & 2 & 4 \end{bmatrix}$$

Để giải $Ax = b$ với $b = [10, 17, -13]^T$ mà **không** tính $A^{-1}$:
1. Thế xuôi $Ly = b$: $2y_1 = 10 \Rightarrow y_1 = 5$; $y_1 + 3y_2 = 17 \Rightarrow y_2 = 4$; $-y_1 + 2y_2 + 4y_3 = -13 \Rightarrow y_3 = -4$.
2. Thế ngược $L^T x = y$: $4x_3 = -4 \Rightarrow x_3 = -1$; $3x_2 + 2x_3 = 4 \Rightarrow x_2 = 2$; $2x_1 + x_2 - x_3 = 5 \Rightarrow x_1 = 1$. Nghiệm chính xác $x = [1.0, 2.0, -1.0]^T$.

**Ví dụ tổng hợp 2.5 (đã kiểm chứng Python) — Cholesky phát hiện ma trận tương quan bất khả thi:**

Một lỗi thực tế rất hay gặp trong định lượng là ghép các hệ số tương quan cặp (pairwise correlations) ước lượng từ các cửa sổ dữ liệu khác nhau, ví dụ $\rho_{12} = 0.9$, $\rho_{13} = 0.9$, nhưng $\rho_{23} = -0.5$:

$$C_{\text{bad}} = \begin{bmatrix} 1.0 & 0.9 & 0.9 \\ 0.9 & 1.0 & -0.5 \\ 0.9 & -0.5 & 1.0 \end{bmatrix}$$

Mọi phần tử đều nằm trong $[-1, 1]$ và ma trận đối xứng, nhưng chạy Cholesky lập tức tính được:
- $L_{11} = 1.0$, $L_{21} = 0.9$, $L_{22} = \sqrt{1.0 - 0.9^2} = \sqrt{0.19} \approx 0.435890$.
- $L_{31} = 0.9$, $L_{32} = (-0.5 - 0.9 \times 0.9) / 0.435890 \approx -3.005346$.
- Pivot đường chéo thứ 3: $L_{33}^2 = 1.0 - 0.9^2 - (-3.005346)^2 \approx -8.842105 < 0 \implies$ **dừng khẩn cấp**. Kiểm tra phổ xác nhận $C_{\text{bad}}$ có trị riêng âm (`-0.547112`, `1.5`, `2.047112`), nghĩa là tồn tại một danh mục $w$ có “phương sai âm” — vô nghĩa về mặt toán học!

---

## 6. Giải tích Ma trận (Matrix Calculus) và Lan truyền Ngược (Reverse-Mode Autodiff / VJP)

### Quy ước Bố cục (Layout Conventions): Nguồn gốc của 80% lỗi Transpose

Trong giải tích đa biến tồn tại hai quy ước ký hiệu đối lập nhau [S135]:
- **Denominator Layout (quy ước Gradient trong Deep Learning & Tối ưu):** Với hàm vô hướng $f: \mathbb{R}^n \to \mathbb{R}$, gradient $\nabla_x f \in \mathbb{R}^n$ có **cùng hình dạng (shape)** với biến $x$, nhờ đó quy tắc cập nhật $x \leftarrow x - \eta \nabla_x f$ khớp chiều trực tiếp. Tương tự với ma trận tham số $W \in \mathbb{R}^{p \times q}$, $\nabla_W f \in \mathbb{R}^{p \times q}$ có đúng shape $(p, q)$.
- **Numerator Layout (quy ước Jacobian chuẩn giải tích):** Với hàm vector $g: \mathbb{R}^n \to \mathbb{R}^m$, ma trận Jacobian $J_g(x) \in \mathbb{R}^{m \times n}$ có phần tử $(J_g)_{ij} = \frac{\partial g_i}{\partial x_j}$.

**Nguyên tắc an toàn kỹ thuật:** Không bao giờ trộn hai quy ước trong cùng một dẫn xuất. Khi tính gradient của hàm mất mát vô hướng $\mathcal{L}$ theo ma trận $X$, cách sạch nhất và ít lỗi dấu nhất là **phương pháp vi phân toàn phần (Total Differential + Trace Trick)**:

$$d\mathcal{L} = \mathrm{tr}\!\left((\nabla_X \mathcal{L})^T dX\right)$$

Mọi quy tắc trace chỉ cần 3 đồng nhất thức: $\mathrm{tr}(A + B) = \mathrm{tr}(A) + \mathrm{tr}(B)$, $\mathrm{tr}(A^T) = \mathrm{tr}(A)$, và tính hoán vị vòng $\mathrm{tr}(ABC) = \mathrm{tr}(CAB)$.

### Các Dẫn xuất Cốt lõi phải Thuộc lòng từ Nguyên lý Đầu

1. **Dạng tuyến tính $f(x) = a^T x$:** $df = a^T dx \implies \nabla_x (a^T x) = a$.
2. **Dạng toàn phương $f(x) = x^T A x$ (với $A$ bất kỳ, KHÔNG tự giả định đối xứng!):**
   $$df = (dx)^T A x + x^T A \, dx = x^T A^T dx + x^T A \, dx = \left((A + A^T) x\right)^T dx$$
   Suy ra:
   $$\nabla_x (x^T A x) = (A + A^T) x, \qquad \nabla_x^2 (x^T A x) = A + A^T$$
   Chỉ khi $A = A^T$ (ma trận đối xứng) thì gradient mới rút gọn thành $2Ax$ và Hessian thành $2A$. Quên hệ số $A + A^T$ khi $A$ bất đối xứng là lỗi kinh điển trong phỏng vấn và bài toán tối ưu.
3. **Tầng tuyến tính theo mini-batch (Linear Layer):** $Y = X W + \mathbf{1} b^T$ với $X \in \mathbb{R}^{B \times d_{\text{in}}}$, $W \in \mathbb{R}^{d_{\text{in}} \times d_{\text{out}}}$, $b \in \mathbb{R}^{d_{\text{out}}}$, $\mathbf{1} \in \mathbb{R}^B$. Cho upstream gradient $G = \nabla_Y \mathcal{L} \in \mathbb{R}^{B \times d_{\text{out}}}$. Ta có $dY = (dX) W + X (dW) + \mathbf{1} (db)^T$:
   $$d\mathcal{L} = \mathrm{tr}(G^T dY) = \mathrm{tr}(W G^T dX) + \mathrm{tr}(G^T X \, dW) + \mathrm{tr}(G^T \mathbf{1} \, (db)^T)$$
   Đọc thẳng hệ số bên trái của từng vi phân cho ra ba công thức VJP chính xác:
   $$\nabla_X \mathcal{L} = G W^T, \qquad \nabla_W \mathcal{L} = X^T G, \qquad \nabla_b \mathcal{L} = G^T \mathbf{1} = \sum_{i=1}^B G_{i, :}^T$$
4. **Tổ hợp Softmax + Cross-Entropy (Fused Gradient):** Với logit $z \in \mathbb{R}^K$, xác suất $p_k = \frac{e^{z_k}}{\sum_j e^{z_j}}$ và nhãn phân phối đích $y \in \mathbb{R}^K$ ($\sum_k y_k = 1$), hàm mất mát là:
   $$\mathcal{L}(z) = -\sum_{k=1}^K y_k \ln p_k = -\sum_{k=1}^K y_k z_k + \left(\sum_{k=1}^K y_k\right) \ln \sum_{j=1}^K e^{z_j} = -\sum_{k=1}^K y_k z_k + \ln \sum_{j=1}^K e^{z_j}$$
   Lấy đạo hàm riêng theo từng $z_m$:
   $$\frac{\partial \mathcal{L}}{\partial z_m} = -y_m + \frac{e^{z_m}}{\sum_{j=1}^K e^{z_j}} = p_m - y_m \implies \nabla_z \mathcal{L} = p - y$$
   *Ghi chú ổn định số học:* Để tránh tràn `exp(z)` khi $z_k$ lớn, luôn trừ $c = \max_j z_j$ trước khi mũ hóa: $\ln \sum_j e^{z_j} = c + \ln \sum_j e^{z_j - c}$ (log-sum-exp trick). Công thức đạo hàm $p - y$ giữ nguyên hoàn toàn!

### Forward-Mode (JVP) vs Reverse-Mode Autodiff (VJP)

Xét hàm hợp $f: \mathbb{R}^{d_{\text{in}}} \to \mathbb{R}^{d_{\text{out}}}$ gồm nhiều tầng $h_L \circ \dots \circ h_1$ [S135]:
- **Forward-mode (Jacobian-Vector Product, $Jv$):** Truyền đạo hàm tiến cùng luồng tính toán theo một hướng đầu vào $v \in \mathbb{R}^{d_{\text{in}}}$. Cần $d_{\text{in}}$ lượt chạy để lấy đủ Jacobian — hiệu quả khi $d_{\text{in}} \ll d_{\text{out}}$.
- **Reverse-mode (Vector-Jacobian Product, $v^T J$):** Lưu các giá trị trung gian (activations) ở lượt xuôi, rồi nhân ngược từ đầu ra về đầu vào theo quy tắc chuỗi: $g_{k-1}^T = g_k^T J_{h_k}$. Cần $d_{\text{out}}$ lượt chạy ngược. Vì hàm mất mát trong huấn luyện mạng sâu là **vô hướng ($d_{\text{out}} = 1$)** trong khi số tham số $d_{\text{in}}$ có thể lên tới hàng tỷ, **Reverse-mode tính toàn bộ gradient chỉ trong $O(1)$ lượt ngược** (chi phí xấp xỉ $2\text{–}3\times$ lượt xuôi), đổi lại phải trả chi phí bộ nhớ để lưu activations!

**Ví dụ tổng hợp 2.6 (đã kiểm chứng Python) — VJP tầng Linear + Softmax + Cross-Entropy đối chiếu Sai phân Hữu hạn Trung tâm:**

Xét 1 mẫu với $d_{\text{in}} = 2$, $K = 3$ lớp, nhãn one-hot $y = [0.0, 1.0, 0.0]^T$:

$$W = \begin{bmatrix} 0.5 & -0.4 \\ -0.2 & 0.8 \\ 0.3 & 0.1 \end{bmatrix}, \qquad b = \begin{bmatrix} 0.1 \\ -0.1 \\ 0.2 \end{bmatrix}, \qquad x = \begin{bmatrix} 2.0 \\ -1.0 \end{bmatrix}$$

1. **Forward pass:**
   - $z = Wx + b = [1.5, -1.3, 0.7]^T$.
   - $p = \mathrm{softmax}(z) \approx [0.662191, 0.040268, 0.297541]^T$.
   - $\mathcal{L} = -\ln(p_2) \approx 3.212202$.
2. **Backward pass (VJP):**
   - $\nabla_z \mathcal{L} = p - y \approx [0.662191, -0.959732, 0.297541]^T$.
   - $\nabla_b \mathcal{L} = \nabla_z \mathcal{L}$.
   - $\nabla_W \mathcal{L} = (\nabla_z \mathcal{L}) x^T \approx \begin{bmatrix} 1.324381 & -0.662191 \\ -1.919464 & 0.959732 \\ 0.595083 & -0.297541 \end{bmatrix}$.
   - $\nabla_x \mathcal{L} = W^T (\nabla_z \mathcal{L}) \approx [0.612304, -1.002908]^T$.
3. **Kiểm chứng bằng Sai phân Trung tâm** $\frac{\mathcal{L}(\theta + h e_i) - \mathcal{L}(\theta - h e_i)}{2h}$ với bước $h = 10^{-6}$:
   - $\max_{i,j} |\nabla_W \mathcal{L} - \nabla_W^{\text{FD}}| \approx 1.581 \times 10^{-10}$.
   - $\max_j |\nabla_x \mathcal{L} - \nabla_x^{\text{FD}}| \approx 2.044 \times 10^{-10}$.

Sai số cấp $10^{-10}$ (đến từ sai số cắt cụt $O(h^2)$ và sai số làm tròn của finite difference) xác nhận công thức giải tích VJP đúng từng phần tử.

---

## 7. Giả định Ẩn, Failure Modes và Đánh đổi Thực tế

| Failure Mode | Cơ chế xảy ra | Cách phòng ngừa & Kiểm định |
|---|---|---|
| **Hiệp phương sai thiếu hạng ($T < N$)** | Ước lượng $\hat{\Sigma}$ cho $N = 500$ cổ phiếu chỉ từ $T = 250$ ngày giao dịch $\implies$ tối đa hạng $249$, ít nhất $251$ trị riêng bằng `0` | Dùng shrinkage (Ledoit–Wolf), mô hình nhân tố hạng thấp hoặc regularization; không bao giờ nghịch đảo thẳng $\hat{\Sigma}$ |
| **Truyền ma trận hơi bất đối xứng vào `eig`** | Sai số làm tròn $10^{-15}$ làm $S_{ij} \neq S_{ji}$; hàm `eig` tổng quát có thể trả về trị riêng phức ảo nhỏ $10^{-16}i$ hoặc vector riêng không trực giao | Khẳng định đối xứng bằng `0.5 * (S + S.T)` và gọi chuyên biệt bộ giải đối xứng (`eigh`) |
| **Gọi `inv(A) @ b` thay vì `solve(A, b)`** | Tính nghịch đảo tường minh vừa tốn gấp $3\times$ chi phí tính toán vừa kém ổn định sai số ngược hơn giải hệ trực tiếp qua Cholesky/LU/QR | Luôn giải hệ tuyến tính bằng phân rã phù hợp cấu trúc (SPD $\to$ Cholesky, tổng quát $\to$ LU, quá xác định $\to$ QR/SVD) |
| **Lỗi Broadcasting & Shape trong Backprop** | Quên cộng dồn theo chiều batch cho $\nabla_b$; hoặc cộng vô tình mảng shape `(n,)` với `(n, 1)` trong NumPy tạo ra ma trận `(n, n)` âm thầm mà không báo lỗi | Kiểm tra cứng `assert grad.shape == param.shape` ở mọi nút VJP và luôn chạy finite-difference gradient check trên tensor nhỏ kích thước không vuông (ví dụ $B = 2, d_{\text{in}} = 3, d_{\text{out}} = 5$) |

---

## 8. Thang Năng lực L0–L4 cho Trụ cột 1

| Level | Năng lực cần chứng minh |
|---|---|
| **L0** | Kiểm tra chiều nhân ma trận, hiểu ý nghĩa hình học của biến đổi tuyến tính, phép chiếu vuông góc và phân biệt PSD với ma trận bất kỳ |
| **L1** | Chứng minh trên giấy trắng 4 không gian con, $\kappa_2(X^T X) = \kappa_2(X)^2$, công thức Cholesky và gradient Linear + Softmax + CE; tự cài đặt Zero-Library khớp chuẩn `1e-6` |
| **L2** | Cài đặt Householder QR, Cholesky có phát hiện non-PSD và mini-autograd (VJP) đạt kiểm định finite-difference `< 1e-8`; chẩn đoán được lỗi điều kiện số trên ma trận Läuchli |
| **L3** | Phân tích đánh đổi bộ nhớ–tính toán của checkpointing trong Reverse-Mode Autodiff, chọn đúng phương pháp phân rã/regularization cho ma trận hiệp phương sai chiều cao ($N \gg T$) |
| **L4** | Thiết kế pipeline tính toán tuyến tính quy mô lớn (mixed precision, low-rank updates, điều hòa phổ Hessian) với chứng minh bất biến sai số số học và cơ chế fallback |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp hình học SVD (ellipse) và sai số trực giao QR trên ma trận Läuchli (float64).*

```mermaid
flowchart LR
    X["Input Matrix A"] --> QR["Householder QR (Stable)"]
    X --> SVD["SVD: U * Sigma * Vt"]
    X --> Chol["Cholesky (SPD Only)"]
    QR --> OLS["Safe Least Squares"]
    SVD --> PCA["PCA Without X^T X"]
    Chol --> Fail["Early Non-SPD Detection"]
```

![Hình tổng hợp hình học SVD (ellipse) và sai số trực giao QR trên ma trận Läuchli (float64).](../assets/figures/08_linalg_svd_lauchli_conditioning.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`matrix-svd`)](../docs/visual-lab/index.html#sim=matrix-svd)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Tự kiểm tra người học (Learner Self-Checks)

1. Cho $A \in \mathbb{R}^{100 \times 10}$ có hạng $r = 8$. Xác định số chiều của cả 4 không gian con $\mathcal{C}(A)$, $\mathcal{C}(A^T)$, $\mathcal{N}(A)$ và $\mathcal{N}(A^T)$. Tại sao nghiệm bình phương tối thiểu $\hat{x}$ trong trường hợp này không duy nhất?
2. Giải thích vì sao một ma trận tương quan có mọi phần tử nằm trong $[-1, 1]$ vẫn có thể thất bại ở bước lấy căn trong phân rã Cholesky.
3. Không nhìn ghi chú, dùng trace trick để dẫn xuất $\nabla_X \mathrm{tr}(A X^T B X)$ với $X \in \mathbb{R}^{m \times n}$.
4. Tại sao khi kiểm tra đạo hàm số học (gradient checking), sai phân trung tâm $\frac{f(\theta + h) - f(\theta - h)}{2h}$ chính xác hơn sai phân tiến $\frac{f(\theta + h) - f(\theta)}{h}$, và điều gì xảy ra nếu bạn chọn $h = 10^{-15}$ trên `float64`?

---

## Từ khóa tra cứu (Search Keywords)

`"four fundamental subspaces Gilbert Strang"`, `"Householder QR versus modified Gram-Schmidt orthogonality"`, `"normal equations condition number squared Lauchli matrix"`, `"spectral theorem Rayleigh quotient positive semidefinite"`, `"Eckart-Young-Mirsky SVD low rank approximation"`, `"Cholesky decomposition SPD numerical stability"`, `"matrix calculus denominator numerator layout VJP reverse mode autodiff"`, `"softmax cross-entropy gradient log-sum-exp numerical stability"`.

## Điều hướng tiếp theo

- Trụ cột kế tiếp: [[203 - Discrete Probability First-Step Analysis and Martingales]]
- Liên kết ứng dụng trực tiếp: [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]], [[176 - Numerical Finance and Stochastic Methods]]
- Thực hành & dự án: [[252 - Math Quant Distributed and Inference Practice Problems]] và [[253 - Master Zero-Library and Systems Project Briefs]]
- Trở về Hub Toán: [[201 - Core Math for Quant and AI Hub]]
