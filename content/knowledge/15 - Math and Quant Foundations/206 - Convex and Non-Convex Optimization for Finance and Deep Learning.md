---
title: 206 - Convex and Non-Convex Optimization for Finance and Deep Learning
tags: [math/optimization, math/convex, ml/optimizers, quant/portfolio]
aliases: [Convex and Non-Convex Optimization for Finance and Deep Learning, KKT QP AdamW L-BFGS Muon Optimizer]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Tối ưu hóa Lồi và Phi lồi cho Tài chính và Deep Learning (Convex & Non-Convex Optimization)

## 1. Tiên quyết, Phạm vi và Bản đồ Nguồn

Bài này là **Pillar 5** trong trục toán cốt lõi [[201 - Core Math for Quant and AI Hub]] (thuộc [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]). Người học cần đã nắm vững đạo hàm ma trận, SVD và ma trận xác định dương tại [[202 - Linear Algebra and Matrix Calculus for Quant and AI]], điều chuẩn Ridge/Lasso tại [[204 - Applied Statistics Multiple Testing and ML Theory]], và hình học KL/Fisher tại [[205 - Information Theory Entropy KL Divergence and Fisher Information]].

Tối ưu hóa phân nhánh thành hai thế giới với nguyên lý vận hành rất khác nhau nhưng cùng chung ngôn ngữ hình học độ cong (Hessian và số điều kiện $\kappa$):
1. **Thế giới Tối ưu hóa Lồi (Convex Optimization)** [S143]: Trọng tâm của phân bổ danh mục Markowitz, thực thi lệnh tối ưu (optimal execution QP), và hồi quy có điều chuẩn — nơi mọi cực tiểu cục bộ là cực tiểu toàn cục, và bộ điều kiện **KKT** cùng **Đối ngẫu Lagrange** định hình nghiệm chính xác cùng giá bóng (shadow prices) kinh tế.
2. **Thế giới Tối ưu hóa Phi lồi Chiều cao (Non-Convex Deep Learning)** [S144][S145][S146]: Nơi bài toán không còn tìm cực tiểu toàn cục tuyệt đối mà xoay quanh điều hướng thung lũng xấu điều kiện, thoát điểm yên ngựa, tách rời weight decay trong **AdamW**, tận dụng độ cong gần bậc hai trong **L-BFGS**, và trực giao hóa ma trận động lượng bằng phép lặp **Newton–Schulz** trong **Muon**.

Tất cả các ví dụ số học trong bài đều là dữ liệu tổng hợp đã được kiểm chứng chính xác bằng Python; phạm vi chứng cứ của các nguồn [S143][S144][S145][S146] được lưu tại [[140 - Verified Source Register]].

---

## 2. Nền tảng Tính Lồi (Convexity): Tập hợp, Hàm số và Cực tiểu Toàn cục

### 2.1. Tập Lồi và Hàm Lồi

- **Tập lồi (Convex Set)** [S143]: Tập $C \subseteq \mathbb{R}^d$ là tập lồi nếu đoạn thẳng nối hai điểm bất kỳ trong $C$ nằm hoàn toàn trong $C$:
  $$\forall x, y \in C,\; \forall \theta \in [0, 1] \implies \theta x + (1 - \theta) y \in C$$
  Các tập lồi phổ biến nhất trong tài chính định lượng: siêu phẳng ngân sách $\{w : \mathbf{1}^T w = 1\}$, đa diện ràng buộc tuyến tính $\{w : A w = b, G w \le h\}$, đơn hình xác suất (probability simplex), hình cầu chuẩn $\ell_1/\ell_2$, và nón ma trận nửa xác định dương $\mathbb{S}_+^n = \{M = M^T : M \succeq 0\}$. Giao của một họ bất kỳ các tập lồi luôn là tập lồi.
- **Hàm lồi (Convex Function)**: Hàm $f : C \to \mathbb{R}$ xác định trên tập lồi $C$ là hàm lồi nếu dây cung luôn nằm trên hoặc trùng đồ thị:
  $$f(\theta x + (1 - \theta) y) \le \theta f(x) + (1 - \theta) f(y), \qquad \forall x, y \in C,\; \theta \in [0, 1]$$
  Nếu bất đẳng thức là nghiêm ngặt ($<$) với mọi $x \neq y, \theta \in (0, 1)$, ta có hàm **lồi chặt (strictly convex)**. Nếu tồn tại $\mu > 0$ sao cho $f(x) - \frac{\mu}{2}\|x\|_2^2$ vẫn lồi, ta có hàm **$\mu$-lồi mạnh ($\mu$-strongly convex)**.

### 2.2. Điều kiện Bậc 1, Điều kiện Bậc 2 và Đẳng cấp Cực tiểu Toàn cục

Với hàm khả vi trên miền lồi mở [S143]:
1. **Điều kiện bậc 1 (Supporting Hyperplane)**: $f$ lồi **khi và chỉ khi** tiếp tuyến tuyến tính tại mọi điểm $x$ luôn là **chặn dưới toàn cục** của hàm số:
   $$f(y) \ge f(x) + \nabla f(x)^T (y - x), \qquad \forall x, y \in \text{dom}\,f$$
   Hệ quả trực tiếp: nếu $\nabla f(x^*) = 0$, lập tức có $f(y) \ge f(x^*)$ với mọi $y$ — điều kiện dừng bậc nhất trở thành **điều kiện đủ** cho cực tiểu toàn cục!
2. **Điều kiện bậc 2 (PSD Hessian)**: Với $f$ khả vi hai lần, $f$ lồi **khi và chỉ khi** ma trận Hessian đối xứng nửa xác định dương khắp miền xác định:
   $$\nabla^2 f(x) \succeq 0, \qquad \forall x \in \text{dom}\,f$$
   Tương ứng, $\mu$-lồi mạnh tương đương $\nabla^2 f(x) \succeq \mu I$, và tính trơn $L$-smoothness (gradient Lipschitz hằng số $L$) tương đương $\nabla^2 f(x) \preceq L I$. Tỷ số $\kappa = L / \mu \ge 1$ là **số điều kiện (condition number)** chi phối trực tiếp tốc độ hội tụ của các thuật toán bậc nhất.

**Chứng minh từ nguyên lý gốc: Mọi cực tiểu cục bộ của bài toán lồi đều là cực tiểu toàn cục** [S143]:
Giả sử $x^* \in C$ là một cực tiểu cục bộ (tồn tại bán kính $r > 0$ sao cho $f(x^*) \le f(z)$ với mọi $z \in C$ thỏa $\|z - x^*\|_2 \le r$). Giả sử phản chứng rằng tồn tại một điểm $y \in C$ tốt hơn nghiêm ngặt: $f(y) < f(x^*)$. Xét điểm trên đoạn nối $z_\theta = (1 - \theta) x^* + \theta y$ với $\theta \in (0, 1)$:
1. Vì $C$ là tập lồi, $z_\theta \in C$.
2. Khoảng cách $\|z_\theta - x^*\|_2 = \theta \|y - x^*\|_2$; chọn $\theta > 0$ đủ nhỏ sao cho $\theta \|y - x^*\|_2 \le r$ để $z_\theta$ rơi vào lân cận cục bộ của $x^*$.
3. Vì $f$ là hàm lồi và $f(y) < f(x^*)$:
   $$f(z_\theta) \le (1 - \theta) f(x^*) + \theta f(y) = f(x^*) + \theta \underbrace{(f(y) - f(x^*))}_{< 0} < f(x^*)$$
Điều này mâu thuẫn với giả thiết $x^*$ là cực tiểu cục bộ trên bán kính $r$! Vậy $x^*$ bắt buộc phải là **cực tiểu toàn cục**. Hơn nữa, nếu $f$ **lồi chặt**, cực tiểu toàn cục (nếu tồn tại) là **duy nhất**.

---

## 3. Đối ngẫu Lagrange và Điều kiện KKT (Karush–Kuhn–Tucker)

### 3.1. Bài toán Gốc (Primal), Hàm Đối ngẫu (Dual) và Điều kiện Slater

Xét bài toán tối ưu tổng quát dạng chuẩn [S143]:
$$\min_{x \in \mathbb{R}^d} \; f_0(x) \qquad \text{s.t.} \qquad g_i(x) \le 0 \; (i = 1, \dots, m), \qquad h_j(x) = 0 \; (j = 1, \dots, p)$$

Định nghĩa **Hàm Lagrange** bằng cách đưa các ràng buộc vào hàm mục tiêu kèm các nhân tử đối ngẫu $\lambda \in \mathbb{R}_{\ge 0}^m$ và $\nu \in \mathbb{R}^p$:
$$\mathcal{L}(x, \lambda, \nu) = f_0(x) + \sum_{i=1}^m \lambda_i g_i(x) + \sum_{j=1}^p \nu_j h_j(x)$$

**Hàm đối ngẫu Lagrange (Lagrange Dual Function)** được xác định bằng cận dưới trên toàn miền $x$:
$$d(\lambda, \nu) = \inf_{x \in \mathcal{D}} \mathcal{L}(x, \lambda, \nu)$$

Hai tính chất nền tảng của đối ngẫu [S143]:
1. **$d(\lambda, \nu)$ luôn là hàm lõm (concave)** ngay cả khi bài toán gốc $f_0, g_i, h_j$ hoàn toàn **phi lồi**, bởi vì nó là infimum theo điểm của một họ các hàm affine theo $(\lambda, \nu)$! Do đó bài toán đối ngẫu $\max_{\lambda \ge 0, \nu} d(\lambda, \nu)$ luôn là bài toán tối ưu lồi.
2. **Đối ngẫu yếu (Weak Duality)**: Với mọi điểm khả thi $x$ (thỏa $g_i(x) \le 0, h_j(x) = 0$) và mọi $\lambda \ge 0$, ta có $\sum \lambda_i g_i(x) \le 0$ và $\sum \nu_j h_j(x) = 0$, nên $d(\lambda, \nu) \le \mathcal{L}(x, \lambda, \nu) \le f_0(x)$. Lấy cực đại vế trái và cực tiểu vế phải suy ra luôn có:
   $$d^* \le p^*$$
   Hiệu $p^* - d^* \ge 0$ gọi là **khe đối ngẫu (duality gap)**.
3. **Đối ngẫu mạnh (Strong Duality, $d^* = p^*$) và Điều kiện Slater**: Không tự động đúng với mọi bài toán, nhưng với **bài toán lồi** ($f_0, g_i$ lồi và $h_j$ affine), **Điều kiện Slater** khẳng định nếu tồn tại ít nhất một điểm khả thi chặt $x_{\text{Slater}} \in \text{relint}(\mathcal{D})$ thỏa $g_i(x_{\text{Slater}}) < 0$ đối với các ràng buộc bất đẳng thức phi tuyến (riêng các ràng buộc bất đẳng thức affine chỉ cần thỏa $\le 0$ là đủ!) và $A x_{\text{Slater}} = b$, thì đối ngẫu mạnh $d^* = p^*$ được bảo đảm chặt chẽ!

### 3.2. Bộ 4 Điều kiện KKT Chính xác

Với các hàm khả vi thỏa đối ngẫu mạnh, cặp nghiệm tối ưu gốc–đối ngẫu $(x^*, \lambda^*, \nu^*)$ bắt buộc thỏa **đúng 4 điều kiện KKT** [S143] (và với bài toán lồi + điều kiện Slater, 4 điều kiện KKT là **điều kiện cần và đủ** cho tối ưu toàn cục!):

1. **Điều kiện Dừng (Stationarity)**:
   $$\nabla f_0(x^*) + \sum_{i=1}^m \lambda_i^* \nabla g_i(x^*) + \sum_{j=1}^p \nu_j^* \nabla h_j(x^*) = 0$$
2. **Tính khả thi Gốc (Primal Feasibility)**:
   $$g_i(x^*) \le 0 \; (i = 1, \dots, m), \qquad h_j(x^*) = 0 \; (j = 1, \dots, p)$$
3. **Tính khả thi Đối ngẫu (Dual Feasibility)**:
   $$\lambda_i^* \ge 0 \; (i = 1, \dots, m)$$
4. **Tính bù lỏng (Complementary Slackness)**:
   $$\lambda_i^* g_i(x^*) = 0 \; (i = 1, \dots, m)$$
   Ý nghĩa cực kỳ sắc nét: tại điểm tối ưu, mỗi ràng buộc bất đẳng thức chỉ rơi vào một trong hai trạng thái: hoặc **không chặt** ($g_i(x^*) < 0$, ràng buộc thừa) kéo theo nhân tử bắt buộc $\lambda_i^* = 0$, hoặc **chặt/kích hoạt (active)** ($g_i(x^*) = 0$, nghiệm bị ép vào biên) cho phép $\lambda_i^* \ge 0$.

**Diễn giải Giá bóng Kinh tế (Shadow Price)**: Nếu ta nới lỏng ràng buộc thứ $i$ thành $g_i(x) \le u_i$ với $u_i$ nhỏ, đạo hàm của giá trị tối ưu $p^*(u)$ tại $u = 0$ thỏa:
$$\left.\frac{\partial p^*(u)}{\partial u_i}\right|_{u = 0} = -\lambda_i^*$$
Nhân tử $\lambda_i^*$ đo chính xác mức cải thiện hàm mục tiêu trên mỗi đơn vị nới lỏng ràng buộc thứ $i$ (ví dụ chi phí cơ hội của lệnh cấm bán khống hay trần đòn bẩy trong quản lý danh mục!).

### 3.3. Ví dụ Số Tổng hợp 1 (đã kiểm chứng Python): Giải KKT Chính xác cho Bài toán QP 2 Biến

Xét bài toán phân bổ danh mục 2 tài sản chỉ mua (long-only) tối thiểu hóa hàm mục tiêu bậc hai:
$$\min_{w_1, w_2} \; f_0(w) = \frac{1}{2} w^T Q w - c^T w, \qquad Q = \begin{pmatrix} 2 & 1 \\ 1 & 4 \end{pmatrix}, \quad c = \begin{pmatrix} 3 \\ 0 \end{pmatrix}$$
với ràng buộc đẳng thức ngân sách $h(w) = w_1 + w_2 - 1 = 0$ và hai ràng buộc không âm $g_1(w) = -w_1 \le 0$, $g_2(w) = -w_2 \le 0$.

**Bước 1 — Kiểm tra tính lồi chặt và Slater**:
Ma trận $Q$ đối xứng có định thức $\det(Q) = 2(4) - 1(1) = 7.0 > 0$ và hai giá trị riêng dương $(4.4142, 1.5858)$, nên $Q \succ 0$ ($f_0$ lồi chặt, nghiệm toàn cục duy nhất). Các ràng buộc đều tuyến tính và điểm $w = (0.5, 0.5)$ khả thi chặt $\implies$ Slater thỏa mãn, KKT là điều kiện cần và đủ.

**Bước 2 — Kiểm tra nghiệm khi bỏ qua ràng buộc không âm**:
Thay $w_2 = 1 - w_1$ vào $f_0(w) = w_1^2 + w_1 w_2 + 2 w_2^2 - 3 w_1 = 2 w_1^2 - 6 w_1 + 2$. Đạo hàm $4 w_1 - 6 = 0 \implies w = (1.5, -0.5)$ với $f_0 = -2.500000$. Nhưng $w_2 = -0.5 < 0$ vi phạm ràng buộc $g_2(w) = -w_2 \le 0$! Điều này cho thấy ràng buộc $g_2$ sẽ **kích hoạt (active)** tại nghiệm tối ưu.

**Bước 3 — Lập hệ KKT và giải chính xác**:
Gradient hàm mục tiêu là $\nabla f_0(w) = Q w - c = \begin{pmatrix} 2 w_1 + w_2 - 3 \\ w_1 + 4 w_2 \end{pmatrix}$. Điều kiện dừng Stationarity:
$$\begin{pmatrix} 2 w_1^* + w_2^* - 3 \\ w_1^* + 4 w_2^* \end{pmatrix} + \nu^* \begin{pmatrix} 1 \\ 1 \end{pmatrix} + \lambda_1^* \begin{pmatrix} -1 \\ 0 \end{pmatrix} + \lambda_2^* \begin{pmatrix} 0 \\ -1 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix}$$
Thử chế độ $g_2$ kích hoạt ($w_2^* = 0$) và $g_1$ không kích hoạt ($w_1^* = 1 > 0 \implies \lambda_1^* = 0$ theo Complementary Slackness):
- Thay $w^* = (1.0, 0.0)$ vào $\nabla f_0(w^*) = (-1.0, 1.0)^T$.
- Phương trình dòng 1: $-1.0 + \nu^* - 0 = 0 \implies \nu^* = 1.0$.
- Phương trình dòng 2: $1.0 + \nu^* - \lambda_2^* = 0 \implies \lambda_2^* = 1.0 + 1.0 = 2.0$.

**Bước 4 — Kiểm chứng cả 4 điều kiện KKT và Đối ngẫu mạnh**:
1. *Stationarity*: $(-1 + 1 - 0, \; 1 + 1 - 2) = (0, 0)$ (Đạt).
2. *Primal Feasibility*: $w_1^* + w_2^* = 1.0$, $-w_1^* = -1.0 \le 0$, $-w_2^* = 0.0 \le 0$ (Đạt).
3. *Dual Feasibility*: $\lambda_1^* = 0.0 \ge 0$, $\lambda_2^* = 2.0 \ge 0$ (Đạt).
4. *Complementary Slackness*: $\lambda_1^*(-w_1^*) = 0.0 \cdot (-1.0) = 0$ và $\lambda_2^*(-w_2^*) = 2.0 \cdot 0.0 = 0$ (Đạt).
5. *Đối ngẫu mạnh*: Giá trị gốc $p^* = f_0(1.0, 0.0) = 1.0 - 3.0 = -2.000000$. Với hàm đối ngẫu bậc hai $d(\nu, \lambda) = -\frac{1}{2} b^T Q^{-1} b - \nu$ trong đó $b = c - \nu \mathbf{1} + \lambda = (2.0, 1.0)^T = Q w^*$, ta thu được $d(1.0, [0.0, 2.0]) = -\frac{1}{2} b^T w^* - 1.0 = -1.0 - 1.0 = -2.000000 = p^*$ (khe đối ngẫu bằng chính xác $0$!).

**Bước 5 — Kiểm chứng Giá bóng $\lambda_2^* = 2.0$**: Nếu nới lỏng lệnh cấm bán khống tài sản 2 thêm $\epsilon = 0.01$ (cho phép $w_2 \ge -0.01$), nghiệm dịch sang $w = (1.01, -0.01)$ cho giá trị mục tiêu mới $f_0 = -2.019800$, giảm đi $\Delta f = -0.019800$, khớp sát với dự báo bậc nhất $-\lambda_2^* \cdot \epsilon = -2.0 \times 0.01 = -0.0200$!

---

## 4. Quy hoạch Toàn phương (Quadratic Programming — QP) trong Tài chính

### 4.1. Dạng Chuẩn và Các Mô hình Tài chính Cốt lõi

Bài toán **Quadratic Programming (QP)** có dạng chuẩn [S143]:
$$\min_{w \in \mathbb{R}^n} \; \frac{1}{2} w^T Q w + c^T w \qquad \text{s.t.} \qquad A w = b, \qquad G w \le h$$
Khi $Q \succeq 0$, đây là bài toán tối ưu lồi. Hai trụ cột ứng dụng trong tài chính định lượng:

1. **Tối ưu hóa Danh mục Markowitz (Mean–Variance QP)** (xem sâu tại [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]]):
   $$\min_{w \in \mathbb{R}^n} \; \frac{\gamma}{2} w^T \Sigma w - \mu^T w \qquad \text{s.t.} \qquad \mathbf{1}^T w = 1, \quad l \le w \le u, \quad B^T w = 0$$
   trong đó $\Sigma \succeq 0$ là ma trận hiệp phương sai, $\mu$ là lợi suất kỳ vọng, $\gamma > 0$ là hệ số e ngại rủi ro, $B^T w = 0$ áp đặt trung lập nhân tố/ngành (factor neutrality). Chi phí giao dịch tuyến tính $\sum c_i |w_i - w_{i,0}|$ cũng có thể tuyến tính hóa gọn vào QP bằng cách tách biến không âm $w_i - w_{i,0} = \Delta_i^+ - \Delta_i^-$ với $\Delta_i^+, \Delta_i^- \ge 0$!
   *Cảnh báo số học*: Nếu ước lượng ma trận hiệp phương sai mẫu $\hat{\Sigma}$ có nhiều tài sản hơn số quan sát ($n > T$) hoặc số điều kiện $\kappa(\hat{\Sigma})$ cực lớn, QP sẽ trở thành "cỗ máy khuếch đại sai số ước lượng" (error maximizer) đẩy trọng số vào các góc cực đoan; giải pháp bắt buộc là kết hợp điều chuẩn phổ/shrinkage $\hat{\Sigma}_{\text{reg}} = (1 - \alpha)\hat{\Sigma} + \alpha \bar{\sigma}^2 I$ (cùng cơ chế với Ridge ở [[204 - Applied Statistics Multiple Testing and ML Theory]]).
2. **Thực thi Lệnh Tối ưu (Optimal Execution QP — Khung Almgren–Chriss)**:
   Thanh lý khối lượng $X$ trong $N$ bước thời gian $\Delta t$ với quỹ đạo tồn kho $x_0 = X, x_N = 0$ và tốc độ giao dịch $v_k = (x_k - x_{k+1})/\Delta t$. Mục tiêu đánh đổi chi phí tác động thị trường tạm thời bậc hai ($\eta v_k^2$) và phương sai rủi ro giữ hàng ($\lambda \sigma^2 x_k^2$):
   $$\min_{x_1, \dots, x_{N-1}} \; \sum_{k=0}^{N-1} \left(\eta \frac{(x_k - x_{k+1})^2}{\Delta t} + \lambda \sigma^2 x_k^2 \Delta t\right) \qquad \text{s.t.} \qquad 0 \le x_k - x_{k+1} \le v_{\max} \Delta t$$
   Ma trận Hessian $Q$ có cấu trúc **ba đường chéo (tridiagonal)** cực thưa và xác định dương, cho phép giải trong thời gian $O(N)$ hoặc cực nhanh bằng QP solver.

### 4.2. So sánh Đánh đổi giữa Các Lớp Bộ giải QP (QP Solvers)

| Bộ giải | Cơ chế cốt lõi | Độ chính xác | Khả năng Warm-Start | Phù hợp nhất khi | Điểm yếu |
|---|---|---|---|---|---|
| **Active-Set** | Duyệt đoán tập ràng buộc kích hoạt; mỗi bước giải một hệ KKT đẳng thức tuyến tính | Rất cao (chính xác máy, biên tuyệt đối sắc nét) | **Xuất sắc** (cực mạnh khi tái cân bằng tuần tự vì tập ràng buộc kích hoạt ít đổi) | Danh mục nhỏ–trung bình ($n \lesssim 500$), Model Predictive Control | Trường hợp xấu nhất lý thuyết cần số bước hàm mũ; chậm khi số ràng buộc bất đẳng thức quá lớn |
| **Interior-Point (Primal-Dual IPM)** | Thêm hàm rào cản logarit $-\frac{1}{t}\sum \log(-g_i(w))$ đi xuyên bên trong miền khả thi bằng bước Newton [S143] | **Rất cao** ($10^{-8}$–$10^{-12}$) | **Kém** (điểm warm-start gần biên làm Hessian rào cản xấu điều kiện) | Bài toán trung bình–lớn cần độ chính xác cao, cấu trúc thưa có factorization tốt | Mỗi vòng giải hệ KKT thay đổi theo bước $t$, không tận dụng lại thừa số hóa Cholesky/LDL cũ |
| **ADMM / First-Order (như OSQP)** | Tách biến $z = G w$, lặp luân phiên cập nhật $w$ (hệ tuyến tính cố định) và chiếu $z$ lên hộp ràng buộc | Trung bình ($10^{-3}$–$10^{-5}$) | **Rất tốt** | Danh mục quy mô rất lớn (hàng nghìn tài sản), tái cân bằng thời gian thực cần độ trễ thấp | Đuôi hội tụ tuyến tính chậm nếu đòi độ chính xác $10^{-10}$ hoặc ma trận $Q$ cực xấu điều kiện |

---

## 5. Động lực Các Bộ Tối ưu hóa Phi lồi trong Deep Learning

Trong mạng nơ-ron sâu, hàm mất mát $L(\theta)$ không lồi (do đối xứng hoán vị nơ-ron và tích tầng phi tuyến). Nghiên cứu hình học chiều cao chỉ ra rào cản chính không phải cực tiểu cục bộ tệ hại mà là: (i) **điểm yên ngựa (saddle points)** áp đảo mạnh trong chiều $d$ lớn (Hessian có cả giá trị riêng dương và âm), (ii) **độ cong dị hướng cực đoan (ill-conditioned ravines)** nơi một số hướng có độ cong gấp hàng nghìn lần hướng khác, và (iii) **nhiễu gradient mini-batch**.

### 5.1. SGD + Momentum: Heavy Ball vs. Nesterov và Số điều kiện $\kappa$

Trên hàm toàn phương $\mu$-lồi mạnh và $L$-trơn có số điều kiện $\kappa = L / \mu \gg 1$, Gradient Descent (GD) thuần buộc phải giữ bước học $\eta < 2 / L$ để không bị dao động phân kỳ dọc theo hướng độ cong lớn nhất ($L$). Chính giới hạn đó làm GD bò cực chậm dọc theo đáy thung lũng phẳng ($\mu$), đạt tốc độ co tối ưu chỉ là:
$$\rho_{\text{GD}} = \frac{\kappa - 1}{\kappa + 1}$$

1. **Polyak Heavy Ball Momentum**: Tích lũy vận tốc theo trung bình trượt lũy thừa:
   $$v_{t+1} = \beta v_t + g_t, \qquad \theta_{t+1} = \theta_t - \eta v_{t+1}$$
   Dọc theo hướng dao động bậc cao (nơi dấu của $g_t$ đổi chiều liên tục), các gradient ngược dấu tự triệt tiêu trong $v_t$; dọc theo đáy thung lũng phẳng (nơi $g_t$ cùng chiều ổn định), vận tốc tích lũy khuếch đại lên tới $\frac{1}{1 - \beta}$ lần! Trên hàm toàn phương lồi mạnh, Heavy Ball giảm tỷ lệ co xuống:
   $$\rho_{\text{HB}} = \frac{\sqrt{\kappa} - 1}{\sqrt{\kappa} + 1}$$
   *Ví dụ số tổng hợp 2 (đã kiểm chứng Python)*: Với số điều kiện $\kappa = 100.0$:
   - GD thuần: $\rho_{\text{GD}} = \frac{99}{101} = 0.980198 \implies$ cần $\frac{\ln(10^{-6})}{\ln(0.980198)} = 690.8$ bước để giảm sai số $10^6$ lần.
   - Heavy Ball tối ưu: $\rho_{\text{HB}} = \frac{9}{11} = 0.818182 \implies$ chỉ cần $68.8$ bước — **tăng tốc chính xác `10.03x`** nhờ biến $\kappa$ thành $\sqrt{\kappa}$!
2. **Nesterov Accelerated Gradient (NAG)**: Thay vì tính gradient tại vị trí hiện tại $\theta_t$, NAG tính gradient tại **điểm nhìn trước (look-ahead point)** $\theta_t - \eta \beta v_t$:
   $$v_{t+1} = \beta v_t + \nabla f(\theta_t - \eta \beta v_t), \qquad \theta_{t+1} = \theta_t - \eta v_{t+1}$$
   Bằng phép khai triển bậc nhất $\nabla f(\theta_t - \eta \beta v_t) \approx \nabla f(\theta_t) - \eta \beta \nabla^2 f(\theta_t) v_t$, ta thấy NAG âm thầm bổ sung một **số hạng giảm chấn theo độ cong (curvature damping)** giúp phanh sớm trước khi lao quá đà qua đáy thung lũng, đạt tốc độ tối ưu toàn cục $O(1/t^2)$ cho mọi hàm lồi trơn (không chỉ toàn phương).

### 5.2. Adam vs. AdamW: Chứng minh Chính xác tại sao $L_2$ Regularization $\neq$ Decoupled Weight Decay

Bộ tối ưu **Adam** duy trì ước lượng mô-men bậc nhất $m_t$ và bậc hai $v_t$ theo từng tọa độ (elementwise) kèm hiệu chỉnh sai lệch khởi tạo:
$$m_t = \beta_1 m_{t-1} + (1 - \beta_1) g_t, \qquad v_t = \beta_2 v_{t-1} + (1 - \beta_2) g_t^{\odot 2}$$
$$\hat{m}_t = \frac{m_t}{1 - \beta_1^t}, \qquad \hat{v}_t = \frac{v_t}{1 - \beta_2^t}$$

**Chứng minh sự đứt gãy giữa $L_2$ và Weight Decay dưới Adaptive Preconditioner** [S144]:
- Trong **SGD thuần**, nếu thêm số hạng phạt $L_2$ vào hàm mất mát $\tilde{f}(\theta) = f(\theta) + \frac{\lambda}{2}\|\theta\|_2^2$, gradient trở thành $\tilde{g}_t = g_t + \lambda \theta_{t-1}$, kéo theo bước cập nhật:
  $$\theta_t = \theta_{t-1} - \eta (g_t + \lambda \theta_{t-1}) = (1 - \eta \lambda)\theta_{t-1} - \eta g_t$$
  Nên với SGD thuần, **$L_2$ regularization và weight decay tương đương hoàn toàn** (chỉ cần đổi tỷ lệ $\lambda$).
- Ngược lại, trong **Adam + $L_2$**, thành phần $\lambda \theta_{t-1}$ được cộng thẳng vào gradient $\tilde{g}_t = g_t + \lambda \theta_{t-1}$ **trước khi** đưa vào cả $m_t$ lẫn $v_t$. Giả sử tại bước $t$, mẫu số thích nghi $\sqrt{\hat{v}_t} + \epsilon$ được chi phối bởi lịch sử biên độ gradient của từng tọa độ; bước cập nhật có dạng:
  $$\theta_t = \theta_{t-1} - \eta_t \frac{\hat{m}_t^{(g)} + \lambda \hat{\theta}_t^{\text{ema}}}{\sqrt{\hat{v}_t} + \epsilon}$$
  Hãy nhìn vào hệ số suy giảm tác động lên $\theta_{t-1}$: nó bị **chia cho $\sqrt{\hat{v}_t} + \epsilon$**!
  - Các trọng số có lịch sử gradient lớn ($\sqrt{\hat{v}_t}$ lớn) bị chia nhỏ hệ số phạt nên **gần như không được điều chuẩn**!
  - Các trọng số có lịch sử gradient nhỏ ($\sqrt{\hat{v}_t}$ nhỏ) lại bị khuếch đại lực kéo về $0$ quá mức!
  - Hơn nữa, siêu tham số tối ưu của $\lambda$ bị trói chặt vào bước học $\eta_t$, làm hỏng quy trình tìm siêu tham số và cosine learning-rate decay.
- **Giải pháp AdamW (Decoupled Weight Decay)** của Loshchilov & Hutter [S144]: Giữ nguyên $g_t = \nabla f(\theta_{t-1})$ thuần túy là gradient hàm mất mát khi cập nhật $(m_t, v_t)$, và tách riêng bước suy giảm trọng số ra **bên ngoài** bộ tiền điều kiện thích nghi:
  $$\theta_t = (1 - \eta_t \lambda)\,\theta_{t-1} - \eta_t \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$$
  Nhờ đó, mọi trọng số (được áp decay) đều chịu cùng tỷ lệ co đồng đều $\eta_t \lambda$ độc lập với lịch sử biên độ gradient của nó!

#### Ví dụ số tổng hợp 3 (đã kiểm chứng Python): Sai lệch $100\times$ giữa Adam + $L_2$ và AdamW

Xét hai tham số đều đang có giá trị $\theta_1 = \theta_2 = 1.0$, với $\eta = 0.01$, $\lambda = 0.1$, nhưng lịch sử gradient rất khác nhau: $\sqrt{\hat{v}_1} = 10.0$ và $\sqrt{\hat{v}_2} = 0.1$ (xét thành phần suy giảm thuần ở trạng thái dừng khi gradient tác vụ $g_t = 0$ và $\hat{m}^{(L_2)} = \lambda \theta$):

| Bộ tối ưu | Bước giảm trên $\theta_1$ ($\sqrt{\hat{v}_1} = 10.0$) | Bước giảm trên $\theta_2$ ($\sqrt{\hat{v}_2} = 0.1$) | Tỷ lệ $\Delta \theta_2 / \Delta \theta_1$ |
|---|---|---|---|
| **Adam + $L_2$** | `0.000100` (`0.0100%`) | `0.010000` (`1.0000%`) | **`100.0x`** (méo mó hoàn toàn!) |
| **AdamW** | `0.001000` (`0.1000%`) | `0.001000` (`0.1000%`) | **`1.0x`** (đồng đều chính xác!) |

*Lưu ý kỹ thuật production*: Trong Transformer LLM, không áp decoupled weight decay của AdamW lên các tham số 1D như `LayerNorm`/`RMSNorm` gains và `bias` (vì kéo scale của chuẩn hóa về $0$ làm hỏng phân bố kích hoạt).

### 5.3. L-BFGS (Limited-Memory BFGS): Tựa Newton $O(m d)$

Phương pháp Newton đầy đủ $\theta_{k+1} = \theta_k - (\nabla^2 f(\theta_k))^{-1} g_k$ hội tụ bậc hai cực nhanh nhưng tốn $O(d^2)$ bộ nhớ và $O(d^3)$ tính toán mỗi bước — bất khả thi khi $d \ge 10^4$. Các thuật toán **Quasi-Newton** xây dựng xấp xỉ ma trận Hessian $B_k \approx \nabla^2 f(\theta_k)$ (hoặc nghịch đảo $H_k = B_k^{-1}$) chỉ từ lịch sử bước dịch chuyển và hiệu gradient:
$$s_k = \theta_{k+1} - \theta_k, \qquad y_k = g_{k+1} - g_k$$

Ràng buộc nền tảng là **Phương trình Cát tuyến (Secant Equation)** bảo đảm $B_{k+1}$ khớp chính xác độ cong trung bình dọc theo bước vừa đi:
$$B_{k+1} s_k = y_k \quad \Longleftrightarrow \quad H_{k+1} y_k = s_k$$

Để $H_{k+1}$ duy trì tính **đối xứng xác định dương ($H_{k+1} \succ 0$)** (bảo đảm $p_k = -H_k g_k$ luôn là hướng đi xuống $p_k^T g_k < 0$), cần **điều kiện độ cong (curvature condition)** $s_k^T y_k > 0$ — luôn được bảo đảm bởi phép tìm kiếm đường mạnh Wolfe (Strong Wolfe line search). Với $\rho_k = (y_k^T s_k)^{-1}$, công thức cập nhật **BFGS hạng 2** là nghiệm gần $H_k$ nhất theo chuẩn có trọng số:
$$H_{k+1} = V_k^T H_k V_k + \rho_k s_k s_k^T, \qquad V_k = I - \rho_k y_k s_k^T$$

**Đệ quy Hai vòng L-BFGS (Two-Loop Recursion)**: Thay vì lưu ma trận $H_k \in \mathbb{R}^{d \times d}$, **L-BFGS** chỉ giữ đúng $m$ cặp vector gần nhất $\{(s_i, y_i)\}_{i=k-m}^{k-1}$ (thường $m \in [5, 20]$) và tính trực tiếp tích $r = H_k g_k$ mà không bao giờ tạo ma trận $d \times d$:
1. *Vòng ngược (Backward loop)*: Bắt đầu từ $q \leftarrow g_k$; với $i = k-1, \dots, k-m$, tính $\alpha_i = \rho_i (s_i^T q)$ và cập nhật $q \leftarrow q - \alpha_i y_i$.
2. *Khởi tạo đường chéo tỷ lệ*: Đặt $r \leftarrow \gamma_k q$ với $\gamma_k = \frac{s_{k-1}^T y_{k-1}}{y_{k-1}^T y_{k-1}}$ (ước lượng bước tỷ lệ Hessian hiện thời).
3. *Vòng xuôi (Forward loop)*: Với $i = k-m, \dots, k-1$, tính $\beta_i = \rho_i (y_i^T r)$ và cập nhật $r \leftarrow r + s_i (\alpha_i - \beta_i)$.

Tổng chi phí cho mỗi bước chỉ còn **$O(m d)$ bộ nhớ và $O(m d)$ phép tính** (tuyến tính theo $d$!). L-BFGS là lựa chọn số một cho bài toán tối ưu trơn toàn lô (full-batch) trong hiệu chuẩn mô hình tài chính, hồi quy logistic/MLE quy mô lớn và tối ưu spline/PINN; nhưng nó kém bền vững trên mini-batch nhiễu nặng (stochastic setting) vì nhiễu làm $y_k$ sai lệch và dễ phá vỡ điều kiện $s_k^T y_k > 0$.

### 5.4. Bộ Tối ưu Muon: Trực giao hóa Động lượng bằng Newton–Schulz và Mở rộng cho LLM

**Muon (MomentUm Orthogonalized by Newton-Schulz)** [S145][S146] được thiết kế riêng cho các **ma trận trọng số 2D ở các lớp ẩn** $W \in \mathbb{R}^{A \times B}$ của mạng nơ-ron sâu và Transformer.

**Động lực hình học (Spectral-Norm Steepest Descent)** [S145]: Trong quá trình huấn luyện mạng sâu, ma trận động lượng $M_t \in \mathbb{R}^{A \times B}$ (tích lũy theo SGD/Nesterov momentum $M_t = \beta M_{t-1} + G_t$) thường có **hạng thấp hiệu dụng và số điều kiện rất lớn**: vài hướng trị kỳ dị áp đảo lấn át hoàn toàn các hướng nhỏ nhưng thiết yếu cho biểu diễn đặc trưng. Nếu phân rã SVD $M_t = U \Sigma V^T$, phép **trực giao hóa cực (polar factor)** thay toàn bộ trị kỳ dị dương bằng $1$:
$$\text{Orth}(M_t) = U V^T = \arg\min_{O:\, O^T O = I \text{ hoặc } O O^T = I} \|O - M_t\|_F$$
Về mặt tối ưu hóa, cập nhật theo $-U V^T$ chính là **bước dốc nhất dưới chuẩn phổ (spectral norm)** $\| \Delta W \|_2 \le 1$, buộc mọi phương trực giao trong không gian đặc trưng cùng tiến hóa ở tốc độ cân bằng thay vì bị một vài phương lớn thống trị!

**Tại sao dùng 5 bước Newton–Schulz thay cho SVD?**
Tính SVD chính xác cho hàng trăm ma trận lớn tại mỗi bước tối ưu quá chậm trên GPU và kém song song. Muon chuẩn hóa $X_0 = \frac{M_t}{\|M_t\|_F + \epsilon}$ để đưa toàn bộ trị kỳ dị vào khoảng $(0, 1]$, rồi chạy **5 bước lặp đa thức lẻ bậc 5 (Quintic Newton–Schulz)** chỉ gồm các phép nhân ma trận thuần (tận dụng tối đa Tensor Core ở BF16!) [S145]:
$$X_{k+1} = a X_k + b (X_k X_k^T) X_k + c (X_k X_k^T)^2 X_k, \qquad (a, b, c) = (3.4445,\; -4.7750,\; 2.0315)$$

Bí mật đại số: Nếu $X_k = U \Sigma_k V^T$, thì $(X_k X_k^T) X_k = U \Sigma_k^3 V^T$ và $(X_k X_k^T)^2 X_k = U \Sigma_k^5 V^T$. Vì vậy phép lặp **giữ nguyên hoàn toàn $U$ và $V$**, chỉ tác động độc lập lên từng trị kỳ dị qua đa thức vô hướng $\phi(\sigma) = a \sigma + b \sigma^3 + c \sigma^5$!

#### Ví dụ số tổng hợp 4 (đã kiểm chứng Python): 5 bước Newton–Schulz Bậc 5 (Muon) vs. Bậc 3 Cổ điển

Xét ma trận động lượng đối xứng xác định dương xấu điều kiện $M = \begin{pmatrix} 3.0 & 1.0 \\ 1.0 & 0.5 \end{pmatrix}$ có trị kỳ dị $(3.350781, 0.149219)$, số điều kiện $\kappa(M) = 22.4555$, chuẩn Frobenius $\|M\|_F = 3.354102$, và nhân tử cực chính xác là $U V^T = I_2$. Sau chuẩn hóa $X_0 = M / \|M\|_F$, trị kỳ dị ban đầu là `(0.9990, 0.0445)`:

| Bước $k$ | **Muon Quintic NS** $(3.4445, -4.7750, 2.0315)$ — $(\sigma_1, \sigma_2)$ | **Classic Cubic NS** $(\frac{3}{2} X - \frac{1}{2} X X^T X)$ — $(\sigma_1, \sigma_2)$ |
|---|---|---|
| $k = 0$ | `(0.9990, 0.0445)` ($\kappa = 22.4555$) | `(0.9990, 0.0445)` ($\kappa = 22.4555$) |
| $k = 1$ | `(0.7017, 0.1528)` | `(1.0000, 0.0667)` |
| $k = 2$ | `(1.1128, 0.5095)` | `(1.0000, 0.0999)` |
| $k = 3$ | `(1.1932, 0.7196)` | `(1.0000, 0.1493)` |
| $k = 4$ | `(1.0913, 0.9116)` | `(1.0000, 0.2223)` |
| **$k = 5$** | **`(0.8016, 0.6975)` ($\kappa = 1.1493$!)** | **`(1.0000, 0.3280)` ($\kappa = 3.0488$)** |

Chi tiết sâu sắc rất đáng chú ý: Tại sao ở bước $5$, Muon Quintic dừng ở `(0.8016, 0.6975)` thay vì đúng `(1.0000, 1.0000)`? Bởi vì đa thức bậc 3 cổ điển có hệ số góc tại $0$ chỉ là $\phi'(0) = 1.5$, nên trị kỳ dị nhỏ $0.0445$ tăng rất chậm (sau 5 bước mới đạt $0.3280$, số điều kiện vẫn là $3.0488$). Các hệ số $(3.4445, -4.7750, 2.0315)$ của Muon được thiết kế có chủ đích để **cực đại hóa độ dốc gần $0$** ($\phi'(0) = 3.4445$), bắn vọt trị kỳ dị nhỏ từ $0.0445 \to 0.6975$ chỉ trong 5 lần nhân ma trận — đánh sập số điều kiện từ **`22.4555` xuống `1.1493`** — chấp nhận các trị kỳ dị dao động nhẹ trong vùng khoảng $[0.7, 1.3]$ vốn hoàn toàn đủ tốt về mặt thực nghiệm cho tối ưu hóa mạng nơ-ron [S145]!

**Hai hiệu chỉnh bắt buộc để mở rộng Muon cho huấn luyện LLM quy mô lớn** [S146]:
Khi mở rộng Muon lên hàng tỷ tham số và hàng nghìn tỷ token (như nghiên cứu Moonlight [S146]), Muon nguyên bản dễ gặp hai vấn đề: (i) chuẩn trọng số và attention logits phình to dần gây bất ổn định ở giai đoạn cuối, và (ii) tốc độ học tối ưu lệch nhau giữa các ma trận hình vuông và hình chữ nhật cũng như lệch so với AdamW dùng cho tầng embedding/head. Giải pháp gồm hai trụ cột:
1. **Decoupled Weight Decay (kiểu AdamW)**: Áp dụng suy giảm trọng số tách rời $-\eta \lambda W$ cho cả các tham số cập nhật bằng Muon để chặn sự phát triển vô hạn của chuẩn trọng số [S146].
2. **Tỷ lệ hóa RMS Cập nhật theo Kích thước Ma trận (Per-Parameter Update RMS Scaling)**: Với một ma trận bán trực giao $O \in \mathbb{R}^{A \times B}$ có hạng $\min(A, B)$ và mọi trị kỳ dị bằng $1$, tổng bình phương phần tử là $\|O\|_F^2 = \min(A, B)$, nên chuẩn **RMS trên từng phần tử** là:
   $$\text{RMS}(O) = \sqrt{\frac{\|O\|_F^2}{A \cdot B}} = \sqrt{\frac{\min(A, B)}{A \cdot B}} = \frac{1}{\sqrt{\max(A, B)}}$$
   Nếu không nhân bù hệ số kích thước, các lớp FFN chữ nhật rộng hơn sẽ nhận bước cập nhật nhỏ hơn đáng kể so với lớp Attention vuông! Nhân bước cập nhật trực giao với hệ số **`0.2 * sqrt(max(A, B))`** đưa RMS cập nhật của mọi hình dạng ma trận về đúng hằng số `0.2000` (khớp vùng RMS cập nhật thực nghiệm của AdamW!).
   *Kiểm chứng Python*:
   - Ma trận Attention vuông `(4096, 4096)`: $\text{RMS}(O) = 0.015625$, hệ số nhân $0.2\sqrt{4096} = 12.8000 \implies \text{RMS sau chuẩn hóa} = 0.2000$.
   - Ma trận FFN chữ nhật `(11008, 4096)`: $\text{RMS}(O) = 0.009531$, hệ số nhân $0.2\sqrt{11008} = 20.9838 \implies \text{RMS sau chuẩn hóa} = 0.2000$.
   Nhờ đó, kiến trúc lai **Muon (cho ma trận ẩn 2D) + AdamW (cho Embedding, LM Head, LayerNorm/RMSNorm và tham số 1D)** có thể tái sử dụng trực tiếp chung một learning-rate schedule và weight decay mà không phải tinh chỉnh lại toàn bộ từ đầu [S146]!

---

## 6. Giả định Ẩn, Chế độ Thất bại và Đánh đổi Kỹ thuật

| Chủ đề | Chế độ thất bại kinh điển | Nguyên nhân toán học | Cách khắc phục kỹ sư |
|---|---|---|---|
| **KKT & Đối ngẫu** | Áp dụng KKT cho bài toán phi lồi rồi tin điểm thỏa KKT là tối ưu toàn cục | Với bài toán phi lồi, KKT chỉ là điều kiện cần (ở điểm chính quy); nghiệm có thể là cực tiểu cục bộ hoặc điểm yên ngựa | Kiểm tra $\nabla^2 f_0 \succeq 0$ và tính lồi của miền ràng buộc trước; nếu phi lồi phải dùng đa khởi tạo hoặc relaxation lồi |
| **Markowitz QP** | Trọng số danh mục nhảy dữ dội $100\%$ vào hai tài sản kỳ lạ chỉ sau một ngày dữ liệu mới | Ma trận hiệp phương sai mẫu $\hat{\Sigma}$ xấu điều kiện ($\kappa \gg 1$); QP đảo ngược các trị riêng nhiễu gần $0$ | Shrinkage $\hat{\Sigma}$ (Ledoit–Wolf / nhân tố), ràng buộc box/turnover, đánh giá độ nhạy giá bóng $\lambda_i^*$ |
| **Adam + $L_2$** | Chuyển từ SGD sang Adam nhưng vẫn giữ `weight_decay` kiểu cộng $L_2$ vào loss | Thành phần phạt bị chia cho $\sqrt{\hat{v}_t}$, làm yếu điều chuẩn ở trọng số có gradient lớn và gắn chặt $\lambda$ với $\eta_t$ | Luôn dùng **AdamW** tách rời weight decay; loại trừ LayerNorm/RMSNorm/bias khỏi danh sách weight decay [S144] |
| **Điểm yên ngựa & Không lồi** | Gradient chuẩn gần $0$ làm tối ưu hóa kẹt lâu trên mặt phẳng yên ngựa | Tại điểm yên ngựa $\nabla f = 0$ nhưng Hessian có trị riêng âm; GD thuần thoát rất chậm dọc theo phương âm | Thêm nhiễu ngẫu nhiên (SGD mini-batch), dùng momentum, hoặc theo dõi độ cong bậc hai |
| **Muon Optimizer** | Áp dụng Muon cho tầng Embedding, LM Head hoặc vector 1D (bias/norm); thiếu RMS scaling khi mở rộng kích thước mô hình | Embedding có cập nhật thưa theo token (không phải ma trận dày đặc cùng tỷ lệ); thiếu `0.2 * sqrt(max(A, B))` và weight decay làm lệch bước cập nhật giữa các lớp có hình dạng khác nhau và phình chuẩn trọng số | Chỉ dùng Muon cho ma trận ẩn 2D; dùng AdamW cho Embedding, LM Head và tham số 1D; bắt buộc kèm decoupled weight decay và RMS scaling [S145][S146] |

---

## 7. Thang Năng lực L0–L4

| Cấp độ | Năng lực mục tiêu | Dấu hiệu lỗ hổng cần học lại |
|---|---|---|
| **L0** | Kiểm tra tập lồi, hàm lồi qua Hessian $\nabla^2 f \succeq 0$, và chứng minh mọi cực tiểu cục bộ của bài toán lồi là toàn cục | Dùng đạo hàm bậc nhất bằng $0$ để khẳng định tối ưu cho hàm phi lồi không kiểm tra cực trị biên |
| **L1** | Viết chính xác hàm Lagrange, 4 điều kiện KKT, giải tay bài toán QP nhỏ có ràng buộc kích hoạt và giải thích giá bóng $\lambda_i^*$ | Quên điều kiện dấu $\lambda_i \ge 0$ hoặc quên kiểm tra Complementary Slackness; bỏ sót ràng buộc kích hoạt ở biên |
| **L2** | Mô hình hóa Markowitz QP / Execution QP và chọn đúng solver (Active-Set vs. IPM vs. ADMM) theo bài toán; hiểu tốc độ co $\kappa$ vs. $\sqrt{\kappa}$ của Momentum | Chọn IPM cho vòng lặp tái cân bằng cần warm-start nhanh, hoặc đưa ma trận $\hat{\Sigma}$ kỳ dị thẳng vào QP không điều chuẩn |
| **L3** | Chứng minh đại số Adam + $L_2 \neq$ AdamW; trình bày đệ quy 2 vòng L-BFGS $O(m d)$ và giải thích điều kiện độ cong $s_k^T y_k > 0$ | Dùng L-BFGS trên mini-batch nhiễu không sửa line search; trộn lẫn $L_2$ vào gradient của Adam khi cấu hình training |
| **L4** | Phân tích toán học Muon (phép chiếu cực $U V^T$, đa thức Newton–Schulz bậc 5, điều kiện phổ, RMS scaling $0.2\sqrt{\max(A, B)}$ + decoupled weight decay) để thiết kế cấu hình tối ưu hóa lai cho LLM quy mô lớn | Áp Muon bừa bãi cho tầng Embedding/1D; không hiểu vì sao hệ số $(3.4445, -4.7750, 2.0315)$ không hội tụ về đúng $1.0$ nhưng vẫn vượt trội đa thức bậc 3 |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp quỹ đạo hội tụ GD vs Momentum vs Adam trên mặt bát dị hướng.*

```mermaid
flowchart LR
    Obj["Objective f(x) + Constraints"] --> Conv{"Convex?"}
    Conv -->|Yes| KKT["KKT Conditions / QP"]
    Conv -->|No| Grad["AdamW / L-BFGS / Muon"]
    Grad --> Guard["Curvature Check (s^T y > 0)"]
    Guard --> Step["Line Search / Decoupled Decay"]
```

![Hình tổng hợp quỹ đạo hội tụ GD vs Momentum vs Adam trên mặt bát dị hướng.](../assets/figures/11_optimizers_adamw_vs_gd_bowl.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`optimizer-bowl`)](../docs/visual-lab/index.html#sim=optimizer-bowl)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Tự Kiểm tra (Learner Self-Checks)

1. **Tính lõm phổ quát của hàm đối ngẫu**: Cho bài toán gốc hoàn toàn **phi lồi** $\min_x f_0(x)$ với ràng buộc $g_i(x) \le 0$. Hãy chứng minh trong 3 dòng đại số rằng hàm đối ngẫu $d(\lambda) = \inf_x \{f_0(x) + \lambda^T g(x)\}$ vẫn luôn là hàm **lõm** theo $\lambda$, và giải thích khi nào khe đối ngẫu $p^* - d^*$ lớn hơn $0$.
2. **Đảo dấu ràng buộc KKT**: Trong bài toán ví dụ ở Mục 3.3, nếu bạn viết nhầm ràng buộc không âm thành $w_2 \ge 0$ và đưa $+\lambda_2 w_2$ vào hàm Lagrange thay vì $-\lambda_2 w_2$, điều kiện dấu của $\lambda_2^*$ sẽ bị sai lệch thế nào và dẫn tới lỗi nghiệm nào?
3. **Thay đổi mục tiêu trong bài toán KKT 2 biến**: Với cùng ma trận $Q = \begin{pmatrix} 2 & 1 \\ 1 & 4 \end{pmatrix}$ và ràng buộc $w_1 + w_2 = 1, w_1, w_2 \ge 0$, hãy tìm giá trị ngưỡng lớn nhất của $c_1$ (với $c_2 = 0$) sao cho nghiệm tối ưu vẫn nằm hoàn toàn bên trong đơn hình ($w_1^* > 0, w_2^* > 0$, cả hai $\lambda_1^* = \lambda_2^* = 0$).
4. **Cắt đứt ghép cặp LR–WD trong AdamW**: Tại sao khi tăng bước học $\eta$ lên gấp đôi trong **Adam + $L_2$** (giữ nguyên $\lambda$), ảnh hưởng lên tỷ lệ suy giảm trọng số lại hoàn toàn khác với việc làm điều tương tự trong **AdamW**?
5. **Đa thức Newton–Schulz trong Muon**: Chứng minh rằng với mọi ma trận $X = U \Sigma V^T$ và mọi đa thức lẻ $\phi(t) = a t + b t^3 + c t^5$, ma trận $a X + b (X X^T) X + c (X X^T)^2 X$ có đúng phân rã $U\,\phi(\Sigma)\,V^T$. Tại sao phép lặp này **bắt buộc** phải chỉ chứa các số hạng **bậc lẻ**?

---

## 9. Từ khóa Tra cứu (Search Keywords) và Liên kết Tiếp theo

- **Search Keywords**: `Boyd Vandenberghe convex optimization supporting hyperplane PSD Hessian`, `Lagrange duality Slater condition KKT complementary slackness shadow price`, `Markowitz quadratic programming Almgren-Chriss active-set interior-point ADMM OSQP`, `Polyak heavy ball Nesterov accelerated gradient condition number`, `AdamW Loshchilov Hutter decoupled weight decay vs L2 regularization`, `L-BFGS secant equation curvature condition two-loop recursion`, `Muon optimizer Jordan Newton-Schulz orthogonalization spectral norm`, `Moonlight Muon scalable LLM training RMS update scaling weight decay`.
- **Lộ trình kế tiếp**:
  - Ứng dụng QP và KKT trực tiếp vào phân bổ tài sản và tối ưu rủi ro tại [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].
  - Kết nối tối ưu hóa không lồi với các thuật toán RL & Post-Training tại [[214 - Reinforcement Learning and Post-Training AI Algorithms]].
  - Ôn lại nền tảng SVD/Hessian tại [[202 - Linear Algebra and Matrix Calculus for Quant and AI]], điều chuẩn tại [[204 - Applied Statistics Multiple Testing and ML Theory]], và hình học Fisher/Natural Gradient tại [[205 - Information Theory Entropy KL Divergence and Fisher Information]].
  - Tự giải các bài tập KKT, QP và xây dựng bộ tối ưu hóa từ đầu (zero-library) tại [[252 - Math Quant Distributed and Inference Practice Problems]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], và [[253 - Master Zero-Library and Systems Project Briefs]].
