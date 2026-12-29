---
title: 213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing
tags: [quant/portfolio, risk-management, hrp, kelly, derivatives/pricing, numerical-methods]
aliases: [Portfolio Optimization Risk and Derivatives Pricing, Group C Quant Algorithms]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Tối ưu hóa Danh mục, Phân bổ Rủi ro và Định giá Số Phái sinh (Group C)

## Tiên quyết, cấp độ và phạm vi nguồn

- **Tiên quyết:** Đọc [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Blueprint Hub]], đại số tuyến tính và phân rã trị riêng ([[202 - Linear Algebra and Matrix Calculus for Quant and AI|202]]), tối ưu hóa lồi ([[206 - Convex and Non-Convex Optimization for Finance and Deep Learning|206]]), giải tích ngẫu nhiên và phương trình SDE ([[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory|207]]), cùng phương pháp số và chuỗi thời gian ([[208 - Time Series Analysis and Numerical Methods|208]]).
- **Nguồn đã đăng ký tại [[140 - Verified Source Register|140]]:** Nền tảng phương trình vi phân ngẫu nhiên (SDE) [S83]; Phân bổ phân cấp không nghịch đảo HRP và đổi mới nghiên cứu định lượng [S160]; Ước lượng co cụm phi tuyến (nonlinear shrinkage) ma trận hiệp phương sai chiều cao Ledoit–Wolf [S161]; Hiệu chỉnh nhanh và ổn định mô hình biến động ngẫu nhiên Heston [S166]; Bài toán Kelly có ràng buộc rủi ro lồi (Risk-Constrained Kelly) [S223]. Các chuẩn kinh điển như Black–Litterman, tiên đề rủi ro nhất quán Artzner, SABR (Hagan), Crank–Nicolson, Carr–Madan FFT và QMC Sobol được trình bày theo nền tảng học thuật chuẩn ngành, tách biệt với tuyên bố trích dẫn trực tiếp.
- **Lưu ý bằng chứng:** Mọi ví dụ số học dưới đây là **dữ liệu tổng hợp (synthetic)** đã kiểm chứng bằng Python để minh họa định lượng tính bất ổn ma trận, cơ chế HRP, Kelly, tính cộng dưới của VaR/CVaR và điều kiện Feller — không phải khuyến nghị phân bổ tài sản hay mô hình định giá sản xuất.

---

## 1. Bất ổn của Markowitz và Co cụm Ma trận Hiệp phương sai Ledoit–Wolf

### 1.1. Tại sao Markowitz trở thành "cỗ máy khuếch đại sai số ước lượng"

Bài toán tối ưu Trung bình–Phương sai (Mean–Variance Optimization — MVO) cổ điển tìm trọng số $w \in \mathbb{R}^p$ cực tiểu hóa $\frac{1}{2} w^T \Sigma w - \gamma^{-1} \mu^T w$ (với ràng buộc $\mathbf{1}^T w = 1$), cho nghiệm tỷ lệ với $\Sigma^{-1} \mu$ và $\Sigma^{-1} \mathbf{1}$.

Khi thay ma trận thật $\Sigma$ bằng ma trận hiệp phương sai mẫu $\hat{\Sigma}$ ước lượng từ $n$ quan sát của $p$ tài sản (tỷ số chiều $c = p / n$ không nhỏ, ví dụ $p = 200$ cổ phiếu trên $n = 252$ ngày giao dịch), lý thuyết ma trận ngẫu nhiên (định luật Marchenko–Pastur) chỉ ra hiện tượng **giãn phổ trị riêng (eigenvalue spreading)** [S161]:
- Các trị riêng lớn nhất bị đẩy lớn lên giả tạo.
- Các trị riêng nhỏ nhất $\hat{\lambda}_{\min}$ bị ép tiệm cận $0$ (thậm chí bằng đúng $0$ khi $p > n$, khiến $\hat{\Sigma}$ suy biến không khả nghịch!).

Khi lấy nghịch đảo $\hat{\Sigma}^{-1} = \sum_{k=1}^p \frac{1}{\hat{\lambda}_k} v_k v_k^T$, thành phần nhiễu dọc theo các vector riêng ứng với $\hat{\lambda}_{\min}$ bị **khuếch đại theo nghịch đảo $1/\hat{\lambda}_{\min}$**. Hậu quả là Markowitz đặt cược đòn bẩy mua/bán khống cực đoan vào chính các tổ hợp tài sản chứa nhiều sai số ước lượng nhất (vốn được gọi là *error maximization*).

### 1.2. Co cụm Tuyến tính (Linear Shrinkage) vs Co cụm Phi tuyến (Nonlinear Shrinkage)

**Co cụm tuyến tính (Linear Shrinkage):** Kéo toàn bộ ma trận mẫu về một đích có cấu trúc $F$ (ví dụ ma trận đơn vị nhân phương sai trung bình $F = \bar{\lambda} I_p$, hoặc mô hình tương quan hằng số / mô hình 1 nhân tố):

$$\hat{\Sigma}_{\text{shrunk}} = (1 - \delta)\hat{\Sigma} + \delta F, \qquad \delta \in [0, 1]$$

Cường độ co cụm tối ưu $\delta^*$ được ước lượng dạng đóng bằng cách cực tiểu hóa sai số bình phương trung bình kỳ vọng (Frobenius risk) $\mathbb{E}[\|\hat{\Sigma}_{\text{shrunk}} - \Sigma\|_F^2]$. Tuy nhiên, co cụm tuyến tính kéo **mọi trị riêng** với cùng một hệ số $\delta$ hướng về trị trung bình $\bar{\lambda}$, nên kém tối ưu khi phổ trị riêng thật có nhiều cụm phân tách xa nhau (ví dụ yếu tố thị trường lớn kèm các yếu tố ngành).

**Co cụm phi tuyến (Ledoit–Wolf Nonlinear Shrinkage):** Bảo toàn các vector riêng mẫu $V$ nhưng áp dụng một phép biến đổi phi tuyến riêng biệt lên *từng trị riêng mẫu* $\hat{\lambda}_i \mapsto \tilde{\lambda}_i = \psi(\hat{\lambda}_i)$ dựa trên biến đổi Hilbert của mật độ phổ giới hạn (limiting spectral density) trong chế độ tiệm cận lớn $p/n \to c > 0$ [S161]:

$$\hat{\Sigma}_{\text{NL}} = V \operatorname{diag}(\tilde{\lambda}_1, \dots, \tilde{\lambda}_p) V^T$$

Co cụm phi tuyến nâng mạnh các trị riêng nhỏ bị ép về 0, giữ gần nguyên các trị riêng lớn tách biệt (nhân tố thị trường), và đạt tính tối ưu tiệm cận đồng đều trong lớp mọi bộ ước lượng bất biến theo phép quay (rotation-equivariant estimators) [S161].

#### Ví dụ minh họa cải thiện số điều kiện (Python-verified, synthetic)

Xét 2 tài sản tương quan rất cao $\rho = 0.98$, cùng độ biến động $\sigma = 0.20$ ($\sigma^2 = 0.04$):

$$\hat{\Sigma} = \begin{bmatrix} 0.04 & 0.0392 \\ 0.0392 & 0.04 \end{bmatrix}$$

- **Trước co cụm:** Trị riêng là $\hat{\lambda}_1 = \mathbf{0.0008}$, $\hat{\lambda}_2 = \mathbf{0.0792}$. Số điều kiện $\kappa(\hat{\Sigma}) = \frac{0.0792}{0.0008} = \mathbf{99.00}$ — bất kỳ sai số nhỏ nào dọc theo hướng spread $(1, -1)^T$ đều bị khuếch đại gần 100 lần khi nghịch đảo!
- **Sau co cụm tuyến tính ($\delta = 0.20$, đích $F = 0.04 I_2$):** Trị riêng mới là $\tilde{\lambda}_1 = \mathbf{0.00864}$, $\tilde{\lambda}_2 = \mathbf{0.07136}$. Số điều kiện giảm mạnh từ **99.00** xuống còn **8.26** (giảm gần 12 lần độ nhạy khuếch đại nhiễu!).

---

## 2. Phân bổ Rủi ro Phân cấp (Hierarchical Risk Parity — HRP)

Thay vì cố sửa một phép nghịch đảo $\Sigma^{-1}$ vốn bất ổn về mặt toán học khi tồn tại tương quan cụm (block-correlated assets), Marcos López de Prado đề xuất **Hierarchical Risk Parity (HRP)** — một thuật toán phân bổ dựa trên lý thuyết đồ thị và học máy **hoàn toàn không bao giờ nghịch đảo ma trận $\Sigma$** [S160].

### 2.1. Quy trình chính xác 3 bước của HRP

1. **Bước 1 — Phân cụm phân cấp trên không gian khoảng cách tương quan (Tree Clustering):**
   Chuyển ma trận tương quan $\rho \in [-1, 1]^{p \times p}$ sang ma trận khoảng cách metric thật sự (thỏa tính không âm, đối xứng, đồng nhất và bất đẳng thức tam giác):
   $$d_{ij} = \sqrt{\frac{1}{2}(1 - \rho_{ij})} \in [0, 1]$$
   Tính thêm khoảng cách Euclidean giữa các cột của ma trận $D = [d_{ij}]$: $\tilde{d}_{ij} = \sqrt{\sum_{k=1}^p (d_{ki} - d_{kj})^2}$ để nắm bắt cấu trúc tương đồng toàn cục với phần còn lại của danh mục, rồi chạy phân cụm phân cấp (Single linkage trong bản gốc [S160]; Ward hoặc Average linkage thường được so sánh trong thực hành để giảm hiệu ứng chuỗi dài — chaining).
2. **Bước 2 — Giả chéo hóa ma trận (Quasi-Diagonalization / Seriation):**
   Duyệt cây dendrogram từ gốc xuống lá để sắp xếp lại thứ tự các hàng và cột của $\Sigma$. Sau khi sắp xếp, các tài sản có tương quan cao nằm liền kề nhau dọc theo đường chéo chính, còn các tương quan nhỏ bị đẩy ra xa đường chéo.
3. **Bước 3 — Phân đôi Đệ quy (Recursive Bisection):**
   Khởi tạo trọng số mọi tài sản $w_i = 1$. Bắt đầu với toàn bộ danh sách tài sản đã sắp xếp $C$:
   - Chia đôi danh sách thành hai nửa liên tiếp trái $L$ và phải $R$ (bảo toàn cấu trúc kề nhau từ Bước 2).
   - Với mỗi cụm con $c \in \{L, R\}$, tính danh mục nghịch đảo phương sai cục bộ (Inverse-Variance Portfolio — IVP, chỉ dùng đường chéo của $\Sigma_c$, không nghịch đảo toàn khối):
     $$\tilde{w}_c = \frac{\operatorname{diag}(\Sigma_c)^{-1}}{\operatorname{tr}(\operatorname{diag}(\Sigma_c)^{-1})}$$
   - Tính phương sai thực sự của cụm (có tính đến toàn bộ hiệp phương sai nội cụm!):
     $$V_c = \tilde{w}_c^T \Sigma_c \tilde{w}_c$$
   - Phân bổ ngân sách tỷ lệ nghịch với phương sai cụm:
     $$\alpha = 1 - \frac{V_L}{V_L + V_R} = \frac{V_R}{V_L + V_R}$$
     Nhân toàn bộ trọng số trong cụm $L$ với $\alpha$ và toàn bộ trọng số trong cụm $R$ với $1 - \alpha$.
   - Lặp đệ quy cho đến khi mọi cụm con chỉ còn 1 tài sản.

### 2.2. Ví dụ tính toán HRP 4 tài sản (Python-verified, synthetic)

Giả sử sau Bước 2 (giả chéo hóa), 4 tài sản được sắp thành hai cụm rõ rệt $L = \{A, B\}$ (nhóm cổ phiếu biến động cao: $\sigma_A = 0.20, \sigma_B = 0.25, \rho_{AB} = 0.80$) và $R = \{C, D\}$ (nhóm trái phiếu biến động thấp: $\sigma_C = 0.10, \sigma_D = 0.12, \rho_{CD} = 0.60$), tương quan liên cụm bằng $0.10$.

- Khoảng cách tương quan: $d_{AB} = \sqrt{0.5(1 - 0.80)} = \mathbf{0.316228}$, $d_{CD} = \sqrt{0.5(1 - 0.60)} = \mathbf{0.447214}$, còn $d_{AC} = \sqrt{0.5(1 - 0.10)} = \mathbf{0.670820}$ → cây gom đúng $\{A, B\}$ và $\{C, D\}$.
- **Phân đôi cấp 1 ($L$ vs $R$):**
  - Trong $L$: $\operatorname{diag}(\Sigma_L) = [0.04, 0.0625] \implies \tilde{w}_L = [0.609756,\ 0.390244]^T$. Phương sai cụm $V_L = \tilde{w}_L^T \Sigma_L \tilde{w}_L = \mathbf{0.043427}$.
  - Trong $R$: $\operatorname{diag}(\Sigma_R) = [0.01, 0.0144] \implies \tilde{w}_R = [0.590164,\ 0.409836]^T$. Phương sai cụm $V_R = \tilde{w}_R^T \Sigma_R \tilde{w}_R = \mathbf{0.009385}$.
  - Hệ số phân bổ lên cụm $L$: $\alpha_{\text{top}} = 1 - \frac{0.043427}{0.043427 + 0.009385} = \mathbf{0.177701}$; cụm $R$ nhận $1 - \alpha_{\text{top}} = \mathbf{0.822299}$.
- **Phân đôi cấp 2 ($A$ vs $B$ và $C$ vs $D$):**
  - Trong $L$: $\alpha_L = 1 - \frac{0.04}{0.04 + 0.0625} = \mathbf{0.609756}$.
  - Trong $R$: $\alpha_R = 1 - \frac{0.01}{0.01 + 0.0144} = \mathbf{0.590164}$.
- **Trọng số HRP cuối cùng (tổng = `1.000000`):**
  - $w_A = 0.177701 \times 0.609756 = \mathbf{0.108354}$
  - $w_B = 0.177701 \times 0.390244 = \mathbf{0.069347}$
  - $w_C = 0.822299 \times 0.590164 = \mathbf{0.485291}$
  - $w_D = 0.822299 \times 0.409836 = \mathbf{0.337008}$

**Đánh đổi của HRP:** HRP đạt phương sai ngoài mẫu (out-of-sample variance) ổn định hơn hẳn MVO không điều chuẩn [S160] và có độ phức tạp tốt ngay cả khi $\Sigma$ suy biến. Tuy nhiên, HRP chuẩn **không sử dụng kỳ vọng lợi suất $\mu$** (nó thuần phân bổ rủi ro) và phép chia đôi theo chỉ số mảng ở Bước 3 đôi khi cắt ngang cấu trúc cây thực sự (phiên bản HERC — Hierarchical Equal Risk Contribution — khắc phục bằng cách chia theo đúng nhánh dendrogram).

---

## 3. Mô hình Black–Litterman: Kết hợp Cân bằng Thị trường và Quan điểm Bayes

Markowitz nhạy với lỗi ước lượng $\hat{\mu}$ thậm chí **gấp hàng chục lần** so với lỗi $\hat{\Sigma}$. Mô hình Black–Litterman giải quyết bằng suy luận Bayes với hai nguồn thông tin:

1. **Tiên nghiệm cân bằng thị trường (Implied Equilibrium Returns — Reverse Optimization):**
   Thay vì đoán $\mu$ từ trung bình lịch sử nhiễu, giả sử danh mục trọng số vốn hóa thị trường $w_{\text{mkt}}$ là tối ưu dưới hệ số ngại rủi ro $\delta$ (ví dụ $\delta = \frac{\mathbb{E}[r_m] - r_f}{\sigma_m^2}$). Từ điều kiện bậc nhất $\Pi - \delta \Sigma w_{\text{mkt}} = 0$, ta suy ngược ra vector lợi suất vượt trội cân bằng:
   $$\Pi = \delta \Sigma w_{\text{mkt}}$$
   và đặt phân phối tiên nghiệm cho lợi suất kỳ vọng thật $\mu \sim \mathcal{N}(\Pi, \tau \Sigma)$, với $\tau \in (0, 1)$ phản ánh độ bất định của tiên nghiệm cân bằng.
2. **Quan điểm nhà phân tích (Views):**
   Biểu diễn $K$ quan điểm tuyệt đối hoặc tương đối dưới dạng tuyến tính:
   $$P \mu = Q + \epsilon, \qquad \epsilon \sim \mathcal{N}(0, \Omega)$$
   trong đó $P \in \mathbb{R}^{K \times p}$ là ma trận chọn tài sản (hàng tổng bằng 0 cho quan điểm tương đối, bằng 1 cho tuyệt đối), $Q \in \mathbb{R}^K$ là mức lợi suất kỳ vọng của quan điểm, và $\Omega$ là ma trận hiệp phương sai độ bất định quan điểm (thường chéo, ví dụ quy ước He–Litterman $\Omega = \operatorname{diag}(P(\tau \Sigma)P^T)$ khi không có thang đo tin cậy riêng).
3. **Hậu nghiệm Bayes có trọng số theo độ chính xác (Precision-Weighted Posterior):**
   $$\mu_{\text{BL}} = \left[ (\tau \Sigma)^{-1} + P^T \Omega^{-1} P \right]^{-1} \left[ (\tau \Sigma)^{-1} \Pi + P^T \Omega^{-1} Q \right]$$
   $$\Sigma_{\text{BL}} = \Sigma + \left[ (\tau \Sigma)^{-1} + P^T \Omega^{-1} P \right]^{-1}$$

Khi không có quan điểm nào ($\Omega^{-1} \to 0$), $\mu_{\text{BL}} = \Pi$ và danh mục tối ưu trả về đúng $w_{\text{mkt}}$. Khi đưa vào một quan điểm tương đối (ví dụ "Cổ phiếu A vượt Cổ phiếu B 2%"), trọng số chỉ dịch chuyển cục bộ vào hai tài sản liên quan (và các tài sản tương quan với chúng qua $\Sigma$) thay vì làm đảo lộn toàn bộ danh mục như MVO truyền thống.

---

## 4. Tiêu chuẩn Kelly Phân số (Fractional Kelly) và Kelly Ràng buộc Rủi ro

### 4.1. Công thức Kelly rời rạc và liên tục

- **Cược nhị phân rời rạc:** Xác suất thắng $p$, thua $q = 1 - p$, tỷ lệ thưởng ròng $b$ trên 1 đơn vị cược (thua mất 1). Cực đại hóa tốc độ tăng trưởng logarit kỳ vọng $g(f) = p \ln(1 + b f) + q \ln(1 - f)$ cho:
  $$f^* = \frac{p b - q}{b}$$
- **Xấp xỉ thời gian liên tục (chuyển động Brown hình học với lợi suất vượt trội $\mu$ và độ biến động $\sigma$):**
  $$g(f) = r_f + f \mu - \frac{1}{2} f^2 \sigma^2 \implies f^* = \frac{\mu}{\sigma^2}, \qquad g_{\max} - r_f = \frac{\mu^2}{2 \sigma^2} = \frac{1}{2} \text{SR}^2$$
  Đa tài sản không ràng buộc: $\mathbf{f}^* = \Sigma^{-1} \boldsymbol{\mu}$.

### 4.2. Tại sao Full Kelly gần như luôn thất bại trong thực tế & Định lý Half-Kelly

1. **Bất đối xứng chết người khi đặt cược quá mức (Overbetting Asymmetry):** Hàm parabol $g(f) - r_f = f\mu - \frac{1}{2} f^2 \sigma^2$ đối xứng quanh $f^*$ và **bằng $0$ tại $f = 2 f^*$**. Nếu bạn ước lượng quá cao $\hat{\mu} = 2\mu_{\text{thật}}$ hoặc quá thấp $\hat{\sigma}^2 = \frac{1}{2}\sigma^2_{\text{thật}}$ rồi đánh Full Kelly theo ước lượng, tốc độ tăng trưởng kép dài hạn lập tức rơi về $0$ hoặc âm (tài sản tiệm cận $0$ với xác suất 1 dù chiến lược gốc có kỳ vọng dương!).
2. **Sụt giảm cực đoan (Severe Drawdowns):** Dưới Full Kelly liên tục, xác suất tài sản từng rơi xuống dưới mức tỷ lệ $\alpha \in (0, 1)$ so với đỉnh cũ bằng đúng $\alpha$ (ví dụ 50% khả năng chạm drawdown -50%, 20% khả năng chạm drawdown -80%).
3. **Sức mạnh của Half-Kelly ($f = \frac{1}{2} f^*$):** Thay $f = c f^*$ vào $g(f) - r_f = c(1 - \frac{c}{2}) \frac{\mu^2}{\sigma^2}$ và phương sai tỷ suất sinh lợi $(f\sigma)^2 = c^2 (f^*\sigma)^2$. Tại $c = 0.5$:
   - Tốc độ tăng trưởng kép đạt $0.5(1 - 0.25) / 0.5 = \mathbf{75\%}$ mức tối đa lý thuyết.
   - Phương sai lợi suất giảm xuống chỉ còn $0.5^2 = \mathbf{25\%}$ (độ biến động giảm một nửa!).

#### Ví dụ tính toán Kelly tổng hợp (Python-verified, $r_f = 0$)

Với $\mu = 0.12$, $\sigma = 0.20$ ($\sigma^2 = 0.04$, Sharpe $= 0.60$):
- **Full Kelly ($f^* = 3.00$):** $g(3.00) = \mathbf{0.1800}$, $\text{Var} = (3.00 \times 0.20)^2 = \mathbf{0.3600}$.
- **Half Kelly ($f = 1.50$):** $g(1.50) = \mathbf{0.1350}$ (đúng $75\%$ của $0.1800$), $\text{Var} = \mathbf{0.0900}$ (đúng $25\%$ của $0.3600$).
- **Double Kelly ($f = 6.00$ — hậu quả của ước lượng $\hat{\mu}$ cao gấp đôi thật):** $g(6.00) = \mathbf{0.0000}$, $\text{Var} = \mathbf{1.4400}$ (chịu rủi ro gấp 4 lần Full Kelly mà tăng trưởng kép bằng 0!).

### 4.3. Kelly Ràng buộc Rủi ro Lồi (Risk-Constrained Kelly — Busseti, Ryu & Boyd)

Thay vì chọn hệ số co $c$ theo cảm tính, bài toán **Risk-Constrained Kelly** bổ sung trực tiếp ràng buộc xác suất drawdown vào khung tối ưu hóa lồi [S223]:

$$\max_{f \in \mathcal{F}} \ \mathbb{E}[\ln(r^T f)] \qquad \text{subject to} \qquad \mathbb{E}\left[(r^T f)^{-\lambda}\right] \le 1$$

trong đó $\lambda > 0$ là tham số kiểm soát rủi ro đuôi. Theo bất đẳng thức martingale (Ville's inequality), điều kiện lồi $\mathbb{E}[(r^T f)^{-\lambda}] \le 1$ bảo đảm chặn trên xác suất drawdown mọi thời điểm:

$$\mathbb{P}\left(\inf_{t \ge 0} W_t < \alpha \right) \le \alpha^\lambda \qquad \forall \alpha \in (0, 1)$$

(ví dụ, để chặn xác suất tài sản từng giảm dưới $\alpha = 0.70$ ở mức $\le 10\%$, chọn $\lambda \ge \frac{\ln 0.10}{\ln 0.70} \approx 6.46$). Vì hàm $u \mapsto u^{-\lambda}$ lồi với $\lambda > 0$, toàn bộ bài toán vẫn là **tối ưu hóa lồi (convex program)** giải chính xác được bằng phương pháp điểm trong [S223] (xem [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning|206]]).

---

## 5. Thước đo Rủi ro: VaR vs CVaR (Expected Shortfall)

Một thước đo rủi ro $\rho(\cdot)$ (tính trên biến lỗ $L$) được gọi là **nhất quán (coherent risk measure — Artzner et al.)** nếu thỏa mãn bốn tiên đề: (1) Đơn điệu (Monotonicity), (2) Bất biến tịnh tiến (Translation invariance: thêm tiền mặt $m$ làm giảm rủi ro đúng $m$), (3) Thuần nhất dương ($\rho(\lambda L) = \lambda \rho(L)$ với $\lambda \ge 0$), và (4) **Tính cộng dưới (Subadditivity):** $\rho(L_1 + L_2) \le \rho(L_1) + \rho(L_2)$ — phản ánh nguyên lý nền tảng rằng *đa dạng hóa không bao giờ được làm tăng rủi ro*.

### 5.1. Định nghĩa và Công thức Lồi hóa CVaR

Ở mức tin cậy $\alpha \in (0, 1)$ (ví dụ $\alpha = 0.95$ hay $0.99$):
- **Value-at-Risk (VaR):** Phân vị dưới mức $\alpha$ của phân phối lỗ:
  $$\text{VaR}_\alpha(L) = \inf \{ x \in \mathbb{R} : \mathbb{P}(L \le x) \ge \alpha \}$$
- **Conditional Value-at-Risk (CVaR / Expected Shortfall):** Trung bình lỗ có trọng số trên toàn bộ đuôi $1 - \alpha$ tệ nhất:
  $$\text{CVaR}_\alpha(L) = \frac{1}{1 - \alpha} \int_\alpha^1 \text{VaR}_u(L)\,du = \min_{\zeta \in \mathbb{R}} \left\{ \zeta + \frac{1}{1 - \alpha} \mathbb{E}\left[(L - \zeta)_+\right] \right\}$$

Biểu diễn biến phân Rockafellar–Uryasev ở vế phải biến bài toán cực tiểu hóa CVaR của danh mục trên $S$ kịch bản lịch sử/Monte Carlo thành một **bài toán Quy hoạch Tuyến tính (Linear Program — LP)** lồi toàn cục, trong khi bài toán tối ưu VaR trên kịch bản rời rạc là không lồi và đa cực tiểu địa phương!

### 5.2. Phản ví dụ Định lượng: VaR Vi phạm Tính cộng dưới, CVaR Nhất quán (Python-verified)

Xét hai trái phiếu độc lập $X$ và $Y$ có cùng cấu trúc rủi ro đuôi lệch: mỗi trái phiếu có xác suất vỡ nợ $p = 0.04$ (lỗ $100$) và xác suất an toàn $1 - p = 0.96$ (lỗ $0$). Đánh giá rủi ro ở mức tin cậy $\alpha = 0.95$ (đuôi $1 - \alpha = 0.05$):

1. **Rủi ro từng trái phiếu riêng lẻ ($X$ hoặc $Y$):**
   - Vì $\mathbb{P}(L_X \le 0) = 0.96 \ge 0.95$, ta có $\text{VaR}_{0.95}(X) = \mathbf{0}$, $\text{VaR}_{0.95}(Y) = \mathbf{0}$.
   - Với $\text{CVaR}_{0.95}(X)$: phần đuôi $0.05$ gồm $0.04$ khối xác suất ở mức lỗ $100$ và $0.01$ khối xác suất ở mức lỗ $0$:
     $$\text{CVaR}_{0.95}(X) = \frac{0.04 \times 100 + 0.01 \times 0}{0.05} = \mathbf{80.0000}$$
2. **Rủi ro danh mục gộp $X + Y$:**
   - $\mathbb{P}(L_{X+Y} = 0) = 0.96^2 = \mathbf{0.9216}$
   - $\mathbb{P}(L_{X+Y} = 100) = 2(0.04)(0.96) = \mathbf{0.0768}$
   - $\mathbb{P}(L_{X+Y} = 200) = 0.04^2 = \mathbf{0.0016}$
   - **VaR bị vỡ:** Vì $\mathbb{P}(L_{X+Y} \le 0) = 0.9216 < 0.95$ và $\mathbb{P}(L_{X+Y} \le 100) = 0.9984 \ge 0.95$, ta có:
     $$\text{VaR}_{0.95}(X + Y) = \mathbf{100} > 0 + 0 = \text{VaR}_{0.95}(X) + \text{VaR}_{0.95}(Y)$$
     VaR **vi phạm tính cộng dưới** — báo rằng gộp hai rủi ro độc lập làm tăng rủi ro từ `0` lên `100`! (Và một nhà quản trị bị kiểm soát bằng VaR có động cơ lệch lạc là bán quyền chọn đuôi xa có xác suất vỡ nợ $4\%$ để báo cáo $\text{VaR}_{0.95} = 0$!).
   - **CVaR nhất quán:** Phần đuôi $0.05$ của $X + Y$ gồm $0.0016$ khối xác suất ở mức lỗ $200$ và $0.05 - 0.0016 = 0.0484$ khối ở mức lỗ $100$:
     $$\text{CVaR}_{0.95}(X + Y) = \frac{0.0016 \times 200 + 0.0484 \times 100}{0.05} = \mathbf{103.2000} \le 160.0000 = \text{CVaR}_{0.95}(X) + \text{CVaR}_{0.95}(Y)$$

---

## 6. Định giá Phái sinh và Phương pháp Số (Derivatives Pricing & Numerics)

Black–Scholes giả định độ biến động $\sigma$ hằng số không thể giải thích được **độ nghiêng biến động (volatility skew)** và **độ cong nụ cười (volatility smile)** quan sát thấy trên thị trường quyền chọn cổ phiếu, FX và lãi suất. Các mô hình biến động ngẫu nhiên (stochastic volatility) và thuật toán số giải quyết trực tiếp bài toán hiệu chỉnh mặt cong biến động (surface calibration) và tính nhạy cảm Greeks [S83][S166].

### 6.1. Mô hình Biến động Ngẫu nhiên Heston (1993)

Dưới độ đo trung hòa rủi ro $\mathbb{Q}$, giá tài sản $S_t$ và phương sai tức thời $v_t$ tuân theo hệ SDE ghép [S83][S166]:

$$dS_t = r S_t\,dt + \sqrt{v_t} S_t\,dW_t^S$$
$$dv_t = \kappa (\theta - v_t)\,dt + \xi \sqrt{v_t}\,dW_t^v, \qquad d\langle W^S, W^v \rangle_t = \rho\,dt$$

- $\kappa > 0$: tốc độ hồi quy phương sai về dài hạn $\theta > 0$.
- $\xi > 0$: độ biến động của phương sai (vol-of-vol — quyết định độ cong smile / kurtosis).
- $\rho \in [-1, 1]$: tương quan giữa giá và biến động (thường $\rho < 0$ trên cổ phiếu — leverage effect — tạo độ nghiêng skew).

**Hai thách thức số học cốt tử của Heston:**
1. **Điều kiện Feller ($2\kappa\theta > \xi^2$):** Quá trình $v_t$ (CIR / square-root process) giữ dương chặt $v_t > 0$ mọi thời điểm với xác suất 1 *khi và chỉ khi* $2\kappa\theta > \xi^2$. Ví dụ (Python-verified): với $\kappa = 2.0, \theta = 0.04 \implies 2\kappa\theta = \mathbf{0.1600}$; khi $\xi = 0.30$ ($\xi^2 = \mathbf{0.0900} < 0.1600$) điều kiện Feller thỏa mãn; nhưng trong hiệu chỉnh thị trường thực tế trên quyền chọn kỳ hạn ngắn, $\xi$ thường lớn (ví dụ $\xi = 0.50 \implies \xi^2 = \mathbf{0.2500} > 0.1600$), làm **vi phạm điều kiện Feller** — $v_t$ có thể chạm $0$! Khi mô phỏng Monte Carlo bằng sơ đồ Euler–Maruyama ngây thơ, $v_t$ bị nhảy xuống giá trị âm làm sập $\sqrt{v_t}$; bắt buộc phải dùng **Full Truncation** ($v_t^+$ trong cả drift/diffusion) hoặc sơ đồ bậc cao **Andersen QE (Quadratic Exponential)**.
2. **Ổn định nhánh cắt của hàm đặc trưng ("Little Heston Trap"):** Nghiệm bán đóng của Heston dùng hàm đặc trưng $\varphi(u) = \mathbb{E}[e^{iu \ln S_T}]$ chứa phép lấy logarit số phức $\ln(\cdot)$. Trong công thức gốc Heston (1993), biểu thức bên trong logarit có thể cắt trục thực âm nhiều lần khi đáo hạn $T$ dài, gây **nhảy gián đoạn nhánh cắt (branch-cut discontinuity)** làm sai hoàn toàn tích phân định giá. Các dạng tái tham số hóa hiện đại (Albrecher et al. / Cui, del Baño Rollin & Germano [S166]) đảm bảo đối số logarit không cắt nhánh chính trên toàn trục tích phân và cho đạo hàm giải tích (analytical gradient) phục vụ hiệu chỉnh siêu nhanh bằng Levenberg–Marquardt [S166].

### 6.2. Mô hình SABR (Stochastic Alpha-Beta-Rho)

Chuẩn mực công nghiệp trên thị trường lãi suất (swaptions, caps/floors) và FX cho giá kỳ hạn $F_t$:

$$dF_t = \sigma_t F_t^\beta\,dW_t^{(1)}, \qquad d\sigma_t = \alpha \sigma_t\,dW_t^{(2)}, \qquad d\langle W^{(1)}, W^{(2)} \rangle_t = \rho\,dt$$

- $\beta \in [0, 1]$: tham số xương sống (backbone — quyết định biến động ATM dịch chuyển thế nào khi giá kỳ hạn $F$ dịch chuyển: $\beta = 0$ là Normal/Bachelier cho phép lãi suất âm, $\beta = 1$ là Lognormal).
- $\rho$: kiểm soát độ nghiêng (skew).
- $\alpha$: vol-of-vol, kiểm soát độ cong cánh (smile curvature).
- **Chế độ hỏng hóc nổi tiếng:** Công thức xấp xỉ biến động ngầm định giải tích Hagan (2002) rất nhanh nhưng có thể tạo **mật độ xác suất ngầm định âm (negative implied density / vi phạm không kinh doanh chênh lệch giá butterfly arbitrage)** tại các mức strike sâu OTM hoặc đáo hạn dài; khi đó phải dùng phiên bản Shifted SABR (cho lãi suất âm) hoặc giải PDE 2D không arbitrage (Hagan–Kumar–Lesniewski–Woodward arbitrage-free SABR).

### 6.3. Ba trụ cột Giải số (Numerical Pricers) và Đánh đổi

| Phương pháp số | Cơ chế cốt lõi | Độ phức tạp & Tốc độ hội tụ | Chế độ hỏng hóc & Biện pháp khắc phục |
| :--- | :--- | :--- | :--- |
| **Crank–Nicolson PDE** (Sai phân hữu hạn) | Trung bình trọng số $\theta = 0.5$ giữa lược đồ hiện (Explicit) và ẩn (Implicit) trên lưới $(S, t)$. Hệ phương trình tại mỗi bước thời gian là ma trận ba đường chéo (tridiagonal), giải bằng thuật toán Thomas. | $O(M)$ mỗi bước thời gian ($M$ điểm không gian); hội tụ bậc hai $O((\Delta t)^2 + (\Delta x)^2)$; ổn định vô điều kiện theo von Neumann. | **Dao động gần điểm gãy payoff (Kink Oscillations):** Vì payoff quyền chọn $(S - K)_+$ không trơn ở $S = K$, Crank–Nicolson thuần có thể tạo dao động giả làm hỏng Gamma! Khắc phục bằng **Rannacher time-stepping** (chạy 2–4 nửa bước Fully Implicit $\theta = 1$ ngay tại $t = T$ để làm mượt trước khi chuyển sang Crank–Nicolson). Phá sản ở chiều cao ($d > 3$ — curse of dimensionality). |
| **Carr–Madan FFT** (Biến đổi Fourier nhanh) | Nhân giá quyền chọn mua $C_T(k)$ (với $k = \ln K$) với hệ số giảm chấn $e^{\alpha k}$ ($\alpha > 0$) để hàm $c_T(k) = e^{\alpha k} C_T(k) \in L^2$ khả tích bình phương, rồi nghịch đảo Fourier trên lưới log-strike đều với trọng số cầu phương Simpson. | **$O(N \log N)$** để định giá đồng thời toàn bộ $N$ mức strike trong một lần gọi FFT! Ràng buộc lưới $\Delta v \cdot \Delta k = \frac{2\pi}{N}$. | Cần tồn tại hàm đặc trưng dạng đóng (như Heston [S166], Variance Gamma, CGMY); chọn $\alpha$ quá nhỏ gây cực ở $v = 0$, chọn $\alpha$ quá lớn gây tràn số học $e^{\alpha k}$ (thường dùng $\alpha \in [1.0, 2.0]$ cho call và kiểm tra điều kiện tồn tại mô-men $\mathbb{E}[S_T^{\alpha+1}] < \infty$). |
| **Monte Carlo + Giảm phương sai (Variance Reduction)** | Mô phỏng đường đi SDE cho quyền chọn phụ thuộc đường đi (path-dependent) hoặc nhiều tài sản ($d \gg 3$). | MC chuẩn: $O(M^{-1/2})$ độc lập số chiều $d$. **Antithetic Variates** (cặp $Z, -Z$) giảm phương sai khi payoff đơn điệu. **Control Variates** trừ biến phụ biết trước kỳ vọng giải tích với hệ số tối ưu $\beta^* = \frac{\text{Cov}(X, Y)}{\text{Var}(Y)}$. **Sobol QMC** đạt tiệm cận $O((\log M)^d / M)$. | **Bẫy chiều hiệu dụng của Sobol QMC:** Chuỗi bán ngẫu nhiên Sobol mất ưu thế khi chiều hiệu dụng lớn (nhiều bước thời gian); phải kết hợp **Brownian Bridge** (sinh giá trị cuối $W_T$ trước rồi nội suy nhị phân các điểm giữa) để dồn phần lớn phương sai vào các chiều đầu tiên có chất lượng phủ đều cao nhất! |

---

## 7. Chế độ Hỏng hóc Tổng hợp và Lưu ý Quản trị Rủi ro

1. **Tương quan nhảy về 1 trong khủng hoảng (Correlation Breakdown):** Cả Ledoit–Wolf [S161], HRP [S160] lẫn Black–Litterman đều dựa vào ma trận $\hat{\Sigma}$ ước lượng từ lịch sử. Trong cú sốc thanh khoản hệ thống (tail regime), tương quan liên cụm đột ngột nhảy vọt làm phá vỡ phân tách cụm của HRP; vì thế bắt buộc kết hợp kiểm tra sức chịu đựng (stress testing) và giới hạn đòn bẩy gộp (gross exposure cap).
2. **Định giá sai rủi ro mô hình (Model Risk trong Derivatives):** Hai mô hình Heston và Local Volatility có thể khớp hoàn hảo cùng một bề mặt quyền chọn vanilla tại $t = 0$, nhưng cho giá **khác hẳn nhau** đối với quyền chọn rào cản (barrier) hoặc cliquet phụ thuộc biến động kỳ hạn tương lai (forward smile).
3. **Bỏ qua chi phí tái cân bằng và tác động thị trường:** Các thuật toán tối ưu danh mục ở bài này giả định tái cân bằng không ma sát; trong triển khai thực tế phải thêm hình phạt doanh thu $L_1$ ($\lambda_{\text{tc}} \|w - w_{\text{prev}}\|_1$) hoặc kết nối thẳng sang tầng thực thi ở [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives|212]] và [[172 - HFT Quant Models Inventory Execution and Queues|172]].

---

## 8. Thang năng lực L0–L4

- **L0:** Giải thích được nguyên nhân bất ổn $\hat{\Sigma}^{-1}$ của Markowitz, 3 bước cốt lõi của HRP [S160], khác biệt giữa VaR và CVaR, ý nghĩa điều kiện Feller trong Heston [S166] và vai trò các tham số SABR.
- **L1:** Tính tay được số điều kiện sau co cụm tuyến tính, trọng số HRP cho 4 tài sản, tỷ suất tăng trưởng và phương sai của Full/Half/Double Kelly, phản ví dụ vi phạm subadditivity của VaR vs CVaR, và kiểm tra điều kiện Feller.
- **L2:** Tự lập trình từ đầu bộ giải HRP 3 bước, Ledoit–Wolf linear shrinkage, Risk-Constrained Kelly dạng lồi, bộ định giá Heston qua Carr–Madan FFT (dùng công thức hàm đặc trưng tránh Little Heston Trap [S166]) và bộ giải Crank–Nicolson kèm Rannacher startup (xem [[253 - Master Zero-Library and Systems Project Briefs|253]]).
- **L3:** Chẩn đoán các lỗi số học và thống kê sâu: butterfly arbitrage mật độ âm trong SABR, dao động Gamma do thiếu Rannacher trong Crank–Nicolson, mất ưu thế QMC Sobol nếu thiếu Brownian Bridge, và bẫy ước lượng sai $\hat{\mu}$ vượt $2 f^*$ trong Kelly.
- **L4:** Thiết kế kiến trúc phân bổ vốn và kiểm soát rủi ro đa lớp (kết hợp covariance shrinkage, risk-constrained sizing [S223], CVaR optimization và kiểm định độc lập rủi ro mô hình phái sinh) phù hợp ràng buộc thanh khoản và vốn pháp định.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp đường giá BSM và độ nhạy Delta cho định giá và phân bổ rủi ro.*

```mermaid
flowchart LR
    Cov["Returns Covariance"] --> LW["Ledoit-Wolf Shrinkage"]
    LW --> Port["HRP / Black-Litterman / CVaR"]
    Port --> Size["Fractional Kelly Sizing"]
    Opt["Vol Surface"] --> Pricer["Heston / SABR / CN-PDE / FFT"]
```

![Hình tổng hợp đường giá BSM và độ nhạy Delta cho định giá và phân bổ rủi ro.](../assets/figures/06_options_payoff_and_bsm_value.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Câu hỏi Tự kiểm tra (Learner Self-Check)

1. Khi số tài sản $p = 150$ và số ngày quan sát $n = 120$, điều gì xảy ra chính xác với hạng và các trị riêng của ma trận hiệp phương sai mẫu $\hat{\Sigma}$? Tại sao HRP vẫn chạy được trong khi Markowitz chuẩn không khả nghịch?
2. Trong mô hình Black–Litterman, điều gì xảy ra với hậu nghiệm $\mu_{\text{BL}}$ trong hai giới hạn: (a) $\Omega \to 0$ (tin chắc 100% vào quan điểm) và (b) $\tau \to 0$ (tin chắc 100% vào cân bằng thị trường)?
3. Một chiến lược có Sharpe dự kiến 1.0 nhưng bạn nghi ngờ sai số ước lượng $\hat{\mu}$ có thể lệch $\pm 40\%$. Dựa trên hình dạng parabol của $g(f)$, tại sao Fractional Kelly (ví dụ $0.25$–$0.50$ Kelly) hoặc ràng buộc $\mathbb{E}[(r^T f)^{-\lambda}] \le 1$ [S223] vượt trội hơn Full Kelly?
4. Tại sao một nhà giao dịch bị kiểm soát chỉ bằng hạn mức $\text{VaR}_{0.99}$ lại có thể tạo ra rủi ro phá sản ẩn bằng cách bán sâu quyền chọn put OTM có xác suất lỗ $0.5\%$? CVaR ngăn chặn hành vi này như thế nào?
5. Khi định giá quyền chọn kiểu châu Âu dưới Heston bằng Carr–Madan FFT với lưới $N = 4096$, nếu bạn muốn bước log-strike $\Delta k$ nhỏ hơn một nửa để tăng độ mịn quanh ATM, điều gì xảy ra với bước tần số $\Delta v$ và vùng tích phân $[0, N \Delta v]$?

---

## Từ khóa tìm kiếm (Keywords)

- `Markowitz error maximization Marchenko Pastur Ledoit Wolf nonlinear shrinkage covariance`
- `Hierarchical Risk Parity HRP correlation distance quasi-diagonalization recursive bisection`
- `Black Litterman reverse optimization equilibrium returns Bayesian precision weighting`
- `Fractional Kelly Half Kelly 75 percent growth 25 percent variance risk constrained Kelly convex`
- `Coherent risk measure Artzner VaR subadditivity violation CVaR Expected Shortfall Rockafellar Uryasev`
- `Heston stochastic volatility Feller condition Little Heston Trap SABR negative implied density`
- `Crank Nicolson Thomas algorithm Rannacher damping Carr Madan FFT Sobol QMC Brownian bridge control variates`

---

## Điều hướng tiếp theo

- Quay lại Hub: [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Quantitative Algorithms & AI Blueprint Hub]]
- Ôn lại Group B: [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives|212 - Microstructure Alpha, Hawkes & Streaming O(1)]]
- Học tiếp Group D: [[214 - Reinforcement Learning and Post-Training AI Algorithms|214 - Reinforcement Learning & Post-Training AI Algorithms]]
- Dự án & bài tập: [[252 - Math Quant Distributed and Inference Practice Problems|252]], [[253 - Master Zero-Library and Systems Project Briefs|253]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions|251]]
