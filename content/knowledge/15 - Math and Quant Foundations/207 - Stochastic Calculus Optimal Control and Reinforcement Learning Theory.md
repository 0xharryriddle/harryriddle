---
title: 207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory
tags: [math/stochastic-calculus, math/optimal-control, ai/reinforcement-learning, quant/sde]
aliases: [Stochastic Calculus Optimal Control and RL Theory, Pillar 6 Math]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Giải tích ngẫu nhiên, Điều khiển tối ưu và Lý thuyết Học tăng cường (Pillar 6)

## Tiên quyết, phạm vi và bản đồ liên kết

- **Tiên quyết**: Nắm vững xác suất điều kiện, kỳ vọng, phương sai tại [[107 - Probability Statistics and Evidence Foundations]], chuỗi Markov, martingale và Optional Stopping tại [[203 - Discrete Probability First-Step Analysis and Martingales]], cùng tối ưu hóa lồi/gradient tại [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]].
- **Quan hệ với ghi chú nền tảng trước đó**: [[176 - Numerical Finance and Stochastic Methods]] đã giới thiệu sơ lược các khái niệm mở đầu về Brownian motion và SDE trong bối cảnh định giá. Ghi chú này không lặp lại định nghĩa cơ bản mà đi thẳng vào cơ chế toán học cấp bậc Master: từ **Quadratic Variation** và chứng minh giải tích của **Itô's Lemma**, nghiệm đóng cho **GBM** và **Ornstein-Uhlenbeck (OU)**, đến sự thống nhất sâu xa giữa **Bellman Optimality**, **Banach Fixed-Point Contraction**, phương trình đạo hàm riêng **Hamilton-Jacobi-Bellman (HJB)**, **Policy Gradient / GAE / PPO** và lý thuyết **Bandit Regret**.
- **Bản đồ kết nối trong hệ thống**: Thuộc trụ cột Toán học tại [[201 - Core Math for Quant and AI Hub]] và [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]; dẫn thẳng sang ứng dụng HFT tại [[172 - HFT Quant Models Inventory Execution and Queues]], định giá phái sinh tại [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]], và thuật toán RL/post-training hiện đại tại [[214 - Reinforcement Learning and Post-Training AI Algorithms]]. Nguồn học thuật tham chiếu ([S81], [S83], [S147], [S148], [S149], [S150]) được ghi nhận phạm vi tại [[140 - Verified Source Register]].

---

## 1. Brownian Motion và Quadratic Variation

### 1.1. Định nghĩa chuẩn của Wiener Process

Một quá trình ngẫu nhiên thời gian liên tục $\{W_t\}_{t \ge 0}$ trên không gian xác suất có lọc $(\Omega, \mathcal{F}, \{\mathcal{F}_t\}_{t \ge 0}, \mathbb{P})$ là một **Standard Brownian Motion** (Wiener process) khi thỏa mãn đồng thời bốn tiên đề [S81][S83]:

1. $W_0 = 0$ hầu chắc chắn (almost surely).
2. **Independent increments**: với mọi $0 \le s < t$, gia số $W_t - W_s$ độc lập với toàn bộ lịch sử $\mathcal{F}_s$.
3. **Stationary Gaussian increments**: $W_t - W_s \sim \mathcal{N}(0, t - s)$, đặc biệt $\mathbb{E}[W_t - W_s] = 0$ và $\text{Var}(W_t - W_s) = t - s$.
4. **Continuous sample paths**: ánh xạ $t \mapsto W_t(\omega)$ liên tục trên $[0, \infty)$ hầu chắc chắn.

Từ tính chất Gaussian, $W_t$ tuân theo luật bất biến tỷ lệ (**self-similarity**): với mọi $c > 0$, quá trình $\tilde{W}_t = \frac{1}{\sqrt{c}} W_{c t}$ cũng là một Standard Brownian Motion. Chính hệ số $\sqrt{\Delta t}$ này là nguồn gốc vật lý của mọi sự khác biệt giữa giải tích cổ điển Newton-Leibniz và giải tích ngẫu nhiên Itô.

### 1.2. Tại sao quỹ đạo liên tục nhưng không khả vi ở bất kỳ đâu?

Xét thương sai phân của $W_t$ trên khoảng $[t, t + \Delta t]$:

$$\frac{W_{t + \Delta t} - W_t}{\Delta t} \sim \mathcal{N}\!\left(0, \frac{1}{\Delta t}\right) \stackrel{d}{=} \frac{Z}{\sqrt{\Delta t}}, \quad Z \sim \mathcal{N}(0, 1)$$

Khi $\Delta t \to 0^+$, độ lệch chuẩn tỷ lệ với $(\Delta t)^{-1/2} \to +\infty$, nên thương sai phân dao động phân kỳ không có giới hạn hữu hạn. Theo định lý Paley-Wiener-Zygmund, gần như mọi quỹ đạo của $W_t$ đều **liên tục khắp nơi nhưng không khả vi tại bất kỳ điểm nào** (nowhere differentiable) [S81].

Hệ quả trực tiếp: **Total Variation** (tổng biến thiên bậc nhất) trên mọi đoạn $[0, T]$ đều bằng vô hạn:

$$V^{(1)}_T(W) = \lim_{\|\Pi\| \to 0} \sum_{i=0}^{n-1} |W_{t_{i+1}} - W_{t_i}| \approx \sum_{i=0}^{n-1} \sqrt{\frac{2}{\pi}} \sqrt{\Delta t_i} \to +\infty$$

Do biến thiên bậc nhất vô hạn, ta **không thể** định nghĩa tích phân $\int_0^T H_t\,dW_t$ theo nghĩa Riemann-Stieltjes cổ điển cho từng quỹ đạo riêng lẻ; thay vào đó phải xây dựng tích phân Itô trong không gian $L^2(\Omega)$ bằng đẳng cự Itô (**Itô Isometry**):

$$\mathbb{E}\!\left[\left(\int_0^T H_t\,dW_t\right)^2\right] = \mathbb{E}\!\left[\int_0^T H_t^2\,dt\right]$$

với điều kiện $H_t$ là quá trình thích nghi ($\mathcal{F}_t$-adapted, tức chỉ dùng thông tin đến thời điểm $t$, không nhìn trước tương lai) và $\mathbb{E}[\int_0^T H_t^2\,dt] < \infty$.

### 1.3. Quadratic Variation và chứng minh $(dW_t)^2 = dt$ theo nghĩa $L^2$

Xét phân hoạch $\Pi_n = \{0 = t_0 < t_1 < \dots < t_n = T\}$ với bước lớn nhất $\|\Pi_n\| = \max_i \Delta t_i \to 0$, trong đó $\Delta t_i = t_{i+1} - t_i$ và $\Delta W_i = W_{t_{i+1}} - W_{t_i} \sim \mathcal{N}(0, \Delta t_i)$. Định nghĩa tổng bình phương gia số (**Quadratic Variation**):

$$Q_n = \sum_{i=0}^{n-1} (\Delta W_i)^2$$

Ta tính trực tiếp kỳ vọng và phương sai của $Q_n$ dựa trên tính độc lập của các gia số và momen bậc 4 của phân phối chuẩn ($\mathbb{E}[Z^4] = 3 \implies \text{Var}(Z^2) = \mathbb{E}[Z^4] - (\mathbb{E}[Z^2])^2 = 3 - 1 = 2$):

1. **Kỳ vọng**:
   $$\mathbb{E}[Q_n] = \sum_{i=0}^{n-1} \mathbb{E}[(\Delta W_i)^2] = \sum_{i=0}^{n-1} \Delta t_i = T$$
2. **Phương sai** (do các gia số độc lập nhau):
   $$\text{Var}(Q_n) = \sum_{i=0}^{n-1} \text{Var}\!\left((\Delta W_i)^2\right) = \sum_{i=0}^{n-1} 2 (\Delta t_i)^2 \le 2 \|\Pi_n\| \sum_{i=0}^{n-1} \Delta t_i = 2 T \|\Pi_n\|$$

Khi $\|\Pi_n\| \to 0$, ta có:

$$\mathbb{E}\!\left[(Q_n - T)^2\right] = \text{Var}(Q_n) \le 2 T \|\Pi_n\| \longrightarrow 0$$

Nghĩa là $Q_n \xrightarrow{L^2} T$ — biến ngẫu nhiên $Q_n$ hội tụ về một **hằng số tất định** $T$ trong không gian $L^2$ [S81][S83]. Tương tự, có thể chứng minh $\sum (\Delta t_i)^2 \le T \|\Pi_n\| \to 0$ và $\mathbb{E}\big[\big(\sum \Delta t_i \Delta W_i\big)^2\big] = \sum (\Delta t_i)^3 \le T \|\Pi_n\|^2 \to 0$. Từ đó hình thành **bảng nhân vi phân Itô** (được hiểu chặt chẽ ở dạng tích phân $L^2$):

| Tích vi phân | Giá trị trong giải tích Itô | Cơ chế hội tụ $L^2$ |
|---|---|---|
| $(dt)^2$ | $0$ | $\sum (\Delta t_i)^2 = O(\|\Pi\|) \to 0$ |
| $dt\,dW_t$ | $0$ | $\text{Var}\big(\sum \Delta t_i \Delta W_i\big) = \sum (\Delta t_i)^3 = O(\|\Pi\|^2) \to 0$ |
| $(dW_t)^2$ | $dt$ | $\sum (\Delta W_i)^2 \xrightarrow{L^2} T$ với phương sai $O(\|\Pi\|)$ |

---

## 2. Itô's Lemma, Các SDE Cốt lõi và Discretization

### 2.1. Chứng minh phác thảo Itô's Lemma qua khai triển Taylor bậc 2

Xét một quá trình Itô tổng quát $dX_t = \mu_t\,dt + \sigma_t\,dW_t$ và hàm $f(t, x) \in C^{1,2}([0,\infty) \times \mathbb{R})$ (khả vi liên tục bậc 1 theo $t$ và bậc 2 theo $x$). Khai triển Taylor bậc hai cho $df(t, X_t)$ trên bước nhỏ $(\Delta t, \Delta X_t)$:

$$\Delta f = f_t\,\Delta t + f_x\,\Delta X_t + \frac{1}{2} f_{tt}\,(\Delta t)^2 + f_{tx}\,\Delta t\,\Delta X_t + \frac{1}{2} f_{xx}\,(\Delta X_t)^2 + o(\Delta t)$$

Trong giải tích cổ điển, mọi hạng tử bậc hai đều là $O((\Delta t)^2)$ và triệt tiêu khi lấy giới hạn. Trong giải tích ngẫu nhiên, thay $\Delta X_t = \mu_t \Delta t + \sigma_t \Delta W_t$ ta được:

$$(\Delta X_t)^2 = \mu_t^2 (\Delta t)^2 + 2 \mu_t \sigma_t \Delta t \Delta W_t + \sigma_t^2 (\Delta W_t)^2$$

Áp dụng bảng nhân Itô (bỏ các hạng tử có tổng $L^2$ về $0$ và thay $(dW_t)^2 = dt$), số hạng bậc hai $\frac{1}{2} f_{xx} \sigma_t^2 dt$ **sống sót ở cùng bậc $O(dt)$ với phần drift**! Thu gọn lại ta nhận được **Itô's Lemma** [S81][S83]:

$$df(t, X_t) = \left(\frac{\partial f}{\partial t} + \mu_t \frac{\partial f}{\partial x} + \frac{1}{2} \sigma_t^2 \frac{\partial^2 f}{\partial x^2}\right) dt + \sigma_t \frac{\partial f}{\partial x}\,dW_t$$

- **Ý nghĩa trực giác hình học (Convexity/Jensen Effect)**: Nếu $f$ là hàm lồi theo $x$ ($f_{xx} > 0$), dao động ngẫu nhiên đối xứng quanh $X_t$ tạo ra một phần drift dương $\frac{1}{2}\sigma_t^2 f_{xx} dt$ (nguồn gốc toán học của **gamma PnL** trong giao dịch quyền chọn!). Ngược lại, nếu $f$ là hàm lõm ($f_{xx} < 0$, như $\ln x$), biến động ngẫu nhiên tạo ra lực kéo âm xuống drift.

### 2.2. Giải Geometric Brownian Motion (GBM) và hiệu ứng Volatility Drag

Xét phương trình GBM chuẩn cho giá tài sản dương $S_t > 0$:

$$dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$$

Áp dụng Itô's Lemma cho hàm lõm $f(S) = \ln S$, có $f_t = 0$, $f_S = \frac{1}{S}$, và $f_{SS} = -\frac{1}{S^2}$:

$$d(\ln S_t) = \left(0 + \mu S_t \cdot \frac{1}{S_t} + \frac{1}{2} \sigma^2 S_t^2 \left(-\frac{1}{S_t^2}\right)\right) dt + \sigma S_t \cdot \frac{1}{S_t}\,dW_t = \left(\mu - \frac{1}{2}\sigma^2\right) dt + \sigma\,dW_t$$

Tích phân trực tiếp hai vế từ $0$ đến $t$ với điều kiện đầu $S_0 > 0$ cho nghiệm đóng duy nhất [S81][S83]:

$$S_t = S_0 \exp\!\left(\left(\mu - \frac{1}{2}\sigma^2\right)t + \sigma W_t\right)$$

Điểm cốt lõi cần nắm sâu: **Volatility Drag** ($-\frac{1}{2}\sigma^2$):
- Kỳ vọng số học của giá tại thời điểm $T$: $\mathbb{E}[S_T] = S_0 e^{\mu T}$ (do $\mathbb{E}[e^{\sigma W_T}] = e^{\frac{1}{2}\sigma^2 T}$ triệt tiêu đúng $-\frac{1}{2}\sigma^2 T$).
- Nhưng **trung vị** (median — quỹ đạo điển hình mà nhà đầu tư thực sự trải nghiệm) là $\text{Median}(S_T) = S_0 \exp((\mu - \frac{1}{2}\sigma^2)T)$, tăng trưởng theo tốc độ kép $g = \mu - \frac{1}{2}\sigma^2$.
- Hệ quả sống còn trong quản trị đòn bẩy: nếu dùng đòn bẩy $L$, drift nhân $L\mu$ nhưng phương sai nhân $L^2\sigma^2$, nên tốc độ tăng trưởng kép trở thành $g(L) = L\mu - \frac{1}{2}L^2\sigma^2$. Tối ưu hóa $g(L)$ cho $L^* = \mu/\sigma^2$ (**Kelly Criterion** trong thời gian liên tục); vượt quá $2L^*$ sẽ khiến tài khoản hội tụ về $0$ hầu chắc chắn dù kỳ vọng số học vẫn dương!

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Giả sử $S_0 = 100.0$, $\mu = 0.08$ (8%/năm), $T = 1.0$ năm.
> - Kỳ vọng toán học không đổi theo $\sigma$: $\mathbb{E}[S_1] = 100.0 \cdot e^{0.08} \approx 108.3287$.
> - Trường hợp 1 ($\sigma = 0.40$): volatility drag $\frac{1}{2}\sigma^2 = 0.08 = \mu$, nên log-drift $\mu - \frac{1}{2}\sigma^2 = 0.0000$. Khi đó $\text{Median}(S_1) = 100.0000$ và xác suất lỗ $P(S_1 < S_0) = 0.5000$ (50%), dù lợi suất kỳ vọng là $+8.33\%$.
> - Trường hợp 2 ($\sigma = 0.50$): log-drift $\mu - \frac{1}{2}\sigma^2 = 0.08 - 0.125 = -0.0450 < 0$. Khi đó $\text{Median}(S_1) = 100.0 \cdot e^{-0.045} \approx 95.5997$ và xác suất lỗ $P(S_1 < S_0) = \Phi(0.045 / 0.50) = \Phi(0.09) \approx 0.5359$ (53.59% quỹ đạo thua lỗ!).

### 2.3. Quá trình Ornstein-Uhlenbeck (OU): Nghiệm đóng, Phân phối dừng và Half-Life

Quá trình **Ornstein-Uhlenbeck (OU)** là mô hình chuẩn mực cho các đại lượng hồi quy về trung bình (**mean-reverting**) như pairs spread đồng liên kết, lãi suất ngắn hạn (Vasicek) hoặc tồn kho ròng có kiểm soát [S83]:

$$dX_t = \theta(\mu - X_t)\,dt + \sigma\,dW_t, \quad \theta > 0, \; \sigma > 0$$

**Giải bằng nhân tử tích phân (Integrating Factor)**: Đặt $f(t, X_t) = e^{\theta t} X_t$. Vì $f_{xx} = 0$, Itô's Lemma cho:

$$d(e^{\theta t} X_t) = \theta e^{\theta t} X_t\,dt + e^{\theta t}\left[\theta(\mu - X_t)\,dt + \sigma\,dW_t\right] = \theta \mu e^{\theta t}\,dt + \sigma e^{\theta t}\,dW_t$$

Tích phân từ $0$ đến $t$ rồi nhân hai vế với $e^{-\theta t}$:

$$X_t = \mu + (X_0 - \mu)e^{-\theta t} + \sigma \int_0^t e^{-\theta(t - s)}\,dW_s$$

Do phần tích phân có hàm dưới dấu tích phân tất định $e^{-\theta(t-s)}$, tích phân Itô tuân theo phân phối chuẩn với kỳ vọng $0$ và phương sai tính bằng Itô Isometry:

$$\mathbb{E}[X_t \mid X_0] = \mu + (X_0 - \mu)e^{-\theta t}$$

$$\text{Var}(X_t \mid X_0) = \sigma^2 \int_0^t e^{-2\theta(t - s)}\,ds = \frac{\sigma^2}{2\theta}\left(1 - e^{-2\theta t}\right)$$

Các tính chất định lượng quan trọng:
1. **Phân phối dừng (Stationary Distribution)**: Khi $t \to \infty$, $e^{-\theta t} \to 0$ nên $X_t \xrightarrow{d} \mathcal{N}\!\left(\mu, \frac{\sigma^2}{2\theta}\right)$.
2. **Half-life của độ lệch trung bình**: Thời gian $t_{1/2}$ để độ lệch kỳ vọng $| \mathbb{E}[X_t \mid X_0] - \mu |$ giảm còn một nửa giá trị ban đầu $|X_0 - \mu|$:
   $$e^{-\theta t_{1/2}} = \frac{1}{2} \implies t_{1/2} = \frac{\ln 2}{\theta}$$
3. **Ánh xạ rời rạc AR(1) chính xác**: Lấy mẫu trên lưới đều bước $\Delta t$, quá trình OU **chính xác 100%** là một chuỗi $AR(1)$ (kết nối trực tiếp sang [[208 - Time Series Analysis and Numerical Methods]]):
   $$X_{t+\Delta t} = \mu(1 - e^{-\theta\Delta t}) + e^{-\theta\Delta t} X_t + \sqrt{\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})}\,\varepsilon_{t+\Delta t}, \quad \varepsilon \sim \mathcal{N}(0,1)$$

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Cho quá trình OU với $\theta = 0.2$, $\mu = 10.0$, $\sigma = 0.5$, trạng thái đầu $X_0 = 15.0$ (lệch $+5.0$ đơn vị trên cân bằng).
> - **Half-life**: $t_{1/2} = \frac{\ln 2}{0.2} \approx 3.4657$ đơn vị thời gian. Tại $t = t_{1/2}$, $\mathbb{E}[X_{t_{1/2}} \mid X_0] = 12.5000$ và $\text{Var}(X_{t_{1/2}} \mid X_0) = 0.75 \times 0.625 = 0.46875$.
> - **Phương sai và độ lệch chuẩn dừng**: $\text{Var}_\infty = \frac{0.5^2}{2 \times 0.2} = 0.6250$, $\sigma_\infty = \sqrt{0.625} \approx 0.7906$.
> - **Tại $t = 5.0$**: $\mathbb{E}[X_5 \mid X_0] = 10.0 + 5.0 e^{-1.0} \approx 11.8394$; $\text{Var}(X_5 \mid X_0) = 0.625(1 - e^{-2.0}) \approx 0.5404$ (độ lệch chuẩn $\approx 0.7351$).
> - **So sánh rời rạc hóa tại bước thô $\Delta t = 1.0$**: Hệ số tự hồi quy chính xác $\phi_{\text{exact}} = e^{-0.2} \approx 0.8187$ so với Euler-Maruyama $\phi_{\text{EM}} = 1 - 0.2 = 0.8000$; phương sai nhiễu bước chính xác $0.2061$ so với Euler-Maruyama $\sigma^2 \Delta t = 0.2500$ (phóng đại phương sai nhiễu $+21.3\%$ ở bước thô!).

### 2.4. Euler-Maruyama vs Milstein: Strong Order và Weak Order

Đa số SDE phi tuyến $dX_t = a(t, X_t)\,dt + b(t, X_t)\,dW_t$ không có nghiệm đóng [S83] và phải mô phỏng rời rạc trên bước $\Delta t$ với $\Delta W_n \sim \mathcal{N}(0, \Delta t)$:

- **Lược đồ Euler-Maruyama**:
  $$\hat{X}_{n+1} = \hat{X}_n + a(t_n, \hat{X}_n)\,\Delta t + b(t_n, \hat{X}_n)\,\Delta W_n$$
- **Lược đồ Milstein** (khai triển Itô-Taylor giữ thêm số hạng $b\,b_x \int \int dW\,dW = \frac{1}{2} b\,b_x ((\Delta W_n)^2 - \Delta t)$):
  $$\hat{X}_{n+1} = \hat{X}_n + a(t_n, \hat{X}_n)\,\Delta t + b(t_n, \hat{X}_n)\,\Delta W_n + \frac{1}{2} b(t_n, \hat{X}_n) \frac{\partial b}{\partial x}(t_n, \hat{X}_n)\left((\Delta W_n)^2 - \Delta t\right)$$

Hai chuẩn hội tụ hoàn toàn khác nhau cần phân biệt rõ trong thực hành định lượng:
1. **Strong Convergence (bậc $\gamma_s$)**: Đo sai số *theo từng quỹ đạo*: $\mathbb{E}[|\hat{X}_T - X_T|] \le C (\Delta t)^{\gamma_s}$. Cần thiết khi mô phỏng hedging theo quỹ đạo, barrier/lookback options nhạy với từng path, hoặc coupling/filtering.
   - Euler-Maruyama chỉ đạt **strong order $0.5$** (vì bỏ sót số hạng bậc $O(\Delta t)$ chứa $(\Delta W_n)^2 - \Delta t$ tích lũy sai số pathwise $O(\sqrt{\Delta t})$).
   - Milstein nâng **strong order lên $1.0$** cho SDE 1 chiều (hoặc đa chiều có điều kiện giao hoán; tổng quát đa chiều cần mô phỏng tích phân Lévy area phức tạp hơn).
   - Lưu ý: khi diffusion là cộng tính ($b_x \equiv 0$, như trong quá trình OU), số hạng Milstein triệt tiêu nên Euler-Maruyama tự động đạt strong order $1.0$.
2. **Weak Convergence (bậc $\gamma_w$)**: Đo sai số *kỳ vọng hàm trơn* $|\mathbb{E}[g(\hat{X}_T)] - \mathbb{E}[g(X_T)]| \le C (\Delta t)^{\gamma_w}$ (đủ cho định giá quyền chọn kiểu Âu không phụ thuộc đường đi). Cả Euler-Maruyama và Milstein đều đạt **weak order $1.0$** dưới điều kiện trơn tiêu chuẩn.

---

## 3. MDP và POMDP Formalism

### 3.1. Markov Decision Process (MDP)

Một **MDP** thời gian rời rạc được xác định bởi bộ năm $(S, A, P, R, \gamma)$ [S148]:
- $S$: không gian trạng thái (state space).
- $A$: không gian hành động (action space).
- $P(s' \mid s, a) = \mathbb{P}(S_{t+1} = s' \mid S_t = s, A_t = a)$: hạt nhân chuyển trạng thái thỏa mãn tính chất Markov (phân phối tương lai chỉ phụ thuộc $(s_t, a_t)$ hiện tại, không phụ thuộc lịch sử xa hơn).
- $R(s, a) = \mathbb{E}[R_{t+1} \mid S_t = s, A_t = a]$: hàm phần thưởng kỳ vọng (có thể mở rộng $R(s, a, s')$).
- $\gamma \in [0, 1)$: hệ số chiết khấu (discount factor) đảm bảo tổng phần thưởng vô hạn hội tụ và tạo tính co của toán tử Bellman.

Với một chính sách (policy) ngẫu nhiên $\pi(a \mid s) = \mathbb{P}(A_t = a \mid S_t = s)$ và tổng phần thưởng chiết khấu $G_t = \sum_{k=0}^{\infty} \gamma^k R_{t+k+1}$, ta định nghĩa ba hàm giá trị cốt lõi [S148]:

$$V^\pi(s) = \mathbb{E}_\pi\!\left[G_t \mid S_t = s\right], \qquad Q^\pi(s, a) = \mathbb{E}_\pi\!\left[G_t \mid S_t = s, A_t = a\right]$$

$$A^\pi(s, a) = Q^\pi(s, a) - V^\pi(s)$$

Hàm **Advantage** $A^\pi(s, a)$ đo lường hành động $a$ tốt hơn hay tệ hơn mức trung bình của chính sách hiện tại tại trạng thái $s$. Một bất biến đại số cực kỳ quan trọng:

$$\mathbb{E}_{a \sim \pi(\cdot \mid s)}\!\left[A^\pi(s, a)\right] = \sum_{a \in A} \pi(a \mid s) Q^\pi(s, a) - V^\pi(s) = V^\pi(s) - V^\pi(s) = 0$$

### 3.2. POMDP và Belief State dưới Quan sát không đầy đủ

Trong thị trường tài chính thực tế, trạng thái chân thật $s_t$ (như ý định ẩn của các quỹ lớn, chế độ biến động ẩn, tồn kho đối thủ, hay ẩn thanh khoản ngoài sổ lệnh) **không quan sát trực tiếp được**. Bài toán thực chất là một **Partially Observable MDP (POMDP)** gồm bộ bảy $(S, A, P, R, \Omega, O, \gamma)$, bổ sung không gian quan sát $\Omega$ và mô hình quan sát $O(o \mid s', a) = \mathbb{P}(O_{t+1} = o \mid S_{t+1} = s', A_t = a)$.

Nếu chỉ dùng quan sát gần nhất $o_t$ làm state, tính chất Markov bị phá vỡ ($P(o_{t+1} \mid o_t, a_t) \neq P(o_{t+1} \mid o_{0:t}, a_{0:t})$). Cách khôi phục tính Markov chuẩn xác về mặt lý thuyết là chuyển sang không gian **Belief State** $b_t(s) = \mathbb{P}(S_t = s \mid o_{0:t}, a_{0:t-1}) \in \Delta(S)$ — phân phối hậu nghiệm trên toàn bộ các trạng thái ẩn — được cập nhật đệ quy bằng bộ lọc Bayes:

$$b_{t+1}(s') = \frac{O(o_{t+1} \mid s', a_t) \sum_{s \in S} P(s' \mid s, a_t)\, b_t(s)}{\sum_{\tilde{s} \in S} O(o_{t+1} \mid \tilde{s}, a_t) \sum_{s \in S} P(\tilde{s} \mid s, a_t)\, b_t(s)}$$

(Trong trường hợp tuyến tính-Gaussian liên tục, cập nhật belief state này rút gọn chính xác thành **Kalman Filter** được trình bày tại [[208 - Time Series Analysis and Numerical Methods]]!)

- **Trade-off tính toán**: POMDP tương đương với một Belief-MDP liên tục trên đơn hình xác suất $\Delta(S)$ có số chiều $|S| - 1$, khiến bài toán giải chính xác trở nên PSPACE-hard ở chân trời hữu hạn và không quyết định được ở chân trời vô hạn. Trong thực tế Deep RL, người ta xấp xỉ belief state bằng trạng thái ẩn của mạng hồi quy (RNN/GRU/Transformer) hoặc ghép chuỗi lịch sử quan sát (frame stacking).

---

## 4. Phương trình Bellman và Chứng minh Banach Fixed-Point Contraction

### 4.1. Toán tử Bellman Kỳ vọng và Toán tử Bellman Tối ưu

Giả sử không gian trạng thái hữu hạn $|S| < \infty$ (hoặc tổng quát không gian Banach $\mathcal{B}(S)$ các hàm bị chặn với chuẩn cực đại $\|V\|_\infty = \sup_{s \in S} |V(s)|$), phần thưởng bị chặn $|R(s, a)| \le R_{\max}$, và $\gamma \in [0, 1)$ [S148].

1. **Bellman Expectation Operator** $\mathcal{T}^\pi$:
   $$(\mathcal{T}^\pi V)(s) = \sum_{a \in A} \pi(a \mid s)\left[R(s, a) + \gamma \sum_{s' \in S} P(s' \mid s, a) V(s')\right]$$
   Ở dạng ma trận vector, $\mathcal{T}^\pi V = R^\pi + \gamma P^\pi V$. Điểm bất động $V^\pi = \mathcal{T}^\pi V^\pi$ là nghiệm hệ tuyến tính $(I - \gamma P^\pi) V^\pi = R^\pi$ (luôn khả nghịch vì bán kính phổ $\rho(\gamma P^\pi) = \gamma < 1$).

2. **Bellman Optimality Operator** $\mathcal{T}^*$:
   $$(\mathcal{T}^* V)(s) = \max_{a \in A}\left[R(s, a) + \gamma \sum_{s' \in S} P(s' \mid s, a) V(s')\right]$$
   Toán tử này **phi tuyến** do phép lấy $\max_a$, nhưng vẫn là một ánh xạ co chặt.

### 4.2. Chứng minh chính xác: $\mathcal{T}^*$ là ánh xạ $\gamma$-contraction trong không gian Banach $L_\infty$

**Bổ đề phụ**: Với hai hàm bị chặn bất kỳ $f, g : A \to \mathbb{R}$, ta luôn có $|\max_a f(a) - \max_a g(a)| \le \max_a |f(a) - g(a)|$.
*(Chứng minh ngắn: Với mọi $a$, $f(a) = g(a) + (f(a) - g(a)) \le \max_{a'} g(a') + \max_{a'} |f(a') - g(a')|$. Lấy $\max_a$ vế trái được $\max_a f(a) - \max_a g(a) \le \max_a |f(a) - g(a)|$; đổi vai trò $f, g$ cho bất đẳng thức còn lại.)*

**Định lý (Banach Contraction của $\mathcal{T}^*$)**: Với mọi $V_1, V_2 \in \mathcal{B}(S)$ và $\gamma \in [0, 1)$,

$$\|\mathcal{T}^* V_1 - \mathcal{T}^* V_2\|_\infty \le \gamma \|V_1 - V_2\|_\infty$$

**Chứng minh**: Xét một trạng thái tùy ý $s \in S$. Áp dụng bổ đề phụ cho hai hàm theo $a$:

$$\begin{aligned}
\left|(\mathcal{T}^* V_1)(s) - (\mathcal{T}^* V_2)(s)\right|
&= \left|\max_{a \in A}\!\left(R(s,a) + \gamma \sum_{s'} P(s' \mid s, a) V_1(s')\right) - \max_{a \in A}\!\left(R(s,a) + \gamma \sum_{s'} P(s' \mid s, a) V_2(s')\right)\right| \\
&\le \max_{a \in A}\left|\gamma \sum_{s'} P(s' \mid s, a)\left(V_1(s') - V_2(s')\right)\right| \\
&\le \gamma \max_{a \in A} \sum_{s'} P(s' \mid s, a)\left|V_1(s') - V_2(s')\right| \\
&\le \gamma \max_{a \in A} \sum_{s'} P(s' \mid s, a)\,\|V_1 - V_2\|_\infty \\
&= \gamma \|V_1 - V_2\|_\infty \quad \left(\text{do } P(s' \mid s, a) \ge 0 \text{ và } \sum_{s'} P(s' \mid s, a) = 1\right)
\end{aligned}$$

Vì bất đẳng thức đúng đồng đều với mọi $s \in S$, lấy $\sup_{s \in S}$ ở vế trái ta thu được điều phải chứng minh:

$$\|\mathcal{T}^* V_1 - \mathcal{T}^* V_2\|_\infty \le \gamma \|V_1 - V_2\|_\infty$$

(Bằng lập luận tương tự thay $\max_a$ bằng trung bình trọng số $\sum_a \pi(a \mid s)$, $\mathcal{T}^\pi$ cũng là một $\gamma$-contraction trong $L_\infty$.)

### 4.3. Hệ quả từ Định lý Điểm bất động Banach và tốc độ hội tụ Value Iteration

Vì $(\mathcal{B}(S), \|\cdot\|_\infty)$ là không gian định chuẩn đầy đủ (**Banach space**) và $\mathcal{T}^*$ là $\gamma$-contraction với $0 \le \gamma < 1$, Định lý Điểm bất động Banach bảo đảm đồng thời bốn tính chất mạnh:
1. **Tồn tại và duy nhất** đúng một điểm bất động $V^*$ thỏa $\mathcal{T}^* V^* = V^*$.
2. **Hội tụ toàn cục với tốc độ hình học (geometric rate)**: Xuất phát từ mọi khởi tạo $V_0 \in \mathcal{B}(S)$, chuỗi lặp Value Iteration $V_{k+1} = \mathcal{T}^* V_k$ thỏa:
   $$\|V_k - V^*\|_\infty \le \gamma^k \|V_0 - V^*\|_\infty$$
3. **Chặn sai số hậu nghiệm (a posteriori stopping bound)**: Do ta không biết $V^*$ khi chạy thuật toán, áp dụng bất đẳng thức tam giác cho chuỗi lặp cho phép dừng dựa trên **Bellman residual** $\|V_k - V_{k-1}\|_\infty$:
   $$\|V_k - V^*\|_\infty \le \sum_{j=0}^{\infty} \|V_{k+j+1} - V_{k+j}\|_\infty \le \sum_{j=1}^{\infty} \gamma^j \|V_k - V_{k-1}\|_\infty = \frac{\gamma}{1 - \gamma} \|V_k - V_{k-1}\|_\infty$$
4. **Cảnh báo chuẩn $L_2$ vs $L_\infty$**: Toán tử $\mathcal{T}^*$ là contraction theo chuẩn $L_\infty$, **không** tự động là contraction theo chuẩn $L_2$ có trọng số khi kết hợp với phép chiếu hàm xấp xỉ $\Pi$ (neural network / linear function approximation) trên phân phối off-policy — đây chính là căn nguyên toán học của **Deadly Triad** (function approximation + bootstrapping + off-policy) gây phân kỳ Q-learning!

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Xét MDP có $\gamma = 0.9$, phần thưởng $|R(s, a)| \le 1.0 \implies \|V^*\|_\infty \le \frac{1.0}{1 - 0.9} = 10.0$. Khởi tạo $V_0 \equiv 0$, nên sai số ban đầu thỏa $\|V_0 - V^*\|_\infty \le 10.0$.
> - Sau $k = 10$ vòng lặp: $\gamma^{10} \approx 0.3487 \implies \|V_{10} - V^*\|_\infty \le 3.4868$.
> - Sau $k = 20$ vòng lặp: $\gamma^{20} \approx 0.1216 \implies \|V_{20} - V^*\|_\infty \le 1.2158$.
> - Để bảo đảm $\|V_k - V^*\|_\infty \le \epsilon$: cần $k \ge \frac{\ln(\epsilon / 10.0)}{\ln(0.9)}$.
>   - Với $\epsilon = 0.01$: $k \ge 65.5630 \implies$ cần $k = 66$ bước (cho chặn $0.009550 \le 0.01$).
>   - Với $\epsilon = 0.0001$: $k \ge 109.2717 \implies$ cần $k = 110$ bước.
> - Hệ số khuếch đại hậu nghiệm $\frac{\gamma}{1-\gamma}$: tại $\gamma = 0.9$, hệ số là $9.0$ (Bellman residual $0.001$ chỉ bảo đảm sai số thực $\le 0.009$). Khi tăng $\gamma = 0.99$, hệ số này vọt lên $99.0$ — giải thích tại sao các bài toán RL chân trời dài ($\gamma \approx 0.99$–$0.999$) cực kỳ nhạy với sai số xấp xỉ Bellman!

---

## 5. Điều khiển tối ưu thời gian liên tục và Phương trình HJB

### 5.1. Từ nguyên lý tối ưu Bellman rời rạc sang phương trình đạo hàm riêng HJB

Xét hệ động lực ngẫu nhiên thời gian liên tục có điều khiển $u_t \in \mathcal{U}$ trên chân trời $[0, T]$ [S81][S83]:

$$dX_t = \mu(t, X_t, u_t)\,dt + \sigma(t, X_t, u_t)\,dW_t$$

Mục tiêu tìm chính sách phản hồi $u$ cực đại hóa tổng phần thưởng kỳ vọng (với lợi ích dòng $r$ và lợi ích cuối kỳ $g$):

$$V(t, x) = \sup_{u} \mathbb{E}_{t, x}\!\left[\int_t^T r(s, X_s, u_s)\,ds + g(X_T)\right]$$

Áp dụng **Dynamic Programming Principle** trên bước thời gian vô cùng nhỏ $[t, t + \Delta t]$:

$$V(t, x) = \sup_{u \in \mathcal{U}} \mathbb{E}_{t, x}\!\left[r(t, x, u)\,\Delta t + V(t + \Delta t, X_{t + \Delta t})\right] + o(\Delta t)$$

Giả sử $V \in C^{1,2}$, khai triển $V(t + \Delta t, X_{t + \Delta t}) - V(t, x)$ bằng **Itô's Lemma** rồi lấy kỳ vọng (phần tích phân Itô $\int \sigma V_x\,dW_s$ là martingale nên có kỳ vọng bằng $0$ dưới điều kiện khả tích vuông):

$$0 = \sup_{u \in \mathcal{U}} \left\{ \left(\frac{\partial V}{\partial t} + \mathcal{L}^u V(t, x) + r(t, x, u)\right) \Delta t + o(\Delta t) \right\}$$

Chia hai vế cho $\Delta t$ và lấy giới hạn $\Delta t \to 0^+$, ta nhận được **Hamilton-Jacobi-Bellman (HJB) PDE**:

$$0 = \frac{\partial V}{\partial t} + \sup_{u \in \mathcal{U}} \left\{ \mathcal{L}^u V(t, x) + r(t, x, u) \right\}, \qquad V(T, x) = g(x)$$

Trong đó **Infinitesimal Generator** (toán tử sinh vô cùng bé) của quá trình khuếch tán có điều khiển là:

$$\mathcal{L}^u V(t, x) = \mu(t, x, u) \cdot \nabla_x V + \frac{1}{2} \text{Tr}\!\left(\sigma(t, x, u)\sigma(t, x, u)^T \nabla_x^2 V\right)$$

Với bài toán vô hạn chân trời có tỷ lệ chiết khấu liên tục $\rho > 0$ ($\gamma = e^{-\rho \Delta t}$), $V$ không phụ thuộc $t$ và phương trình HJB dừng có dạng đối xứng trực tiếp với Bellman rời rạc:

$$\rho V(x) = \sup_{u \in \mathcal{U}} \left\{ \mathcal{L}^u V(x) + r(x, u) \right\}$$

### 5.2. Cầu nối trực tiếp tới Market Making và Optimal Execution

Phương trình HJB chính là nền móng toán học đứng sau các mô hình HFT kinh điển tại [[172 - HFT Quant Models Inventory Execution and Queues]]:

1. **Avellaneda-Stoikov Market Making**:
   - Trạng thái gồm tiền mặt $x$, tồn kho $q$, và giá mid-price $s_t$ theo Arithmetic Brownian Motion $ds_t = \sigma\,dW_t$; điều khiển là hai khoảng cách đặt lệnh giới hạn $(\delta^b, \delta^a)$ tính từ $s_t$.
   - Khớp lệnh đến theo quá trình nhảy Poisson với cường độ suy giảm mũ $\lambda(\delta) = A e^{-k\delta}$, nên toán tử sinh $\mathcal{L}^u V$ gồm cả phần khuếch tán $\frac{1}{2}\sigma^2 V_{ss}$ lẫn hai toán tử sai phân bước nhảy cho khớp bid/ask:
     $$V_t + \frac{1}{2}\sigma^2 V_{ss} + \max_{\delta^b} \lambda(\delta^b)\!\left[V(x - s + \delta^b, q + 1, s, t) - V\right] + \max_{\delta^a} \lambda(\delta^a)\!\left[V(x + s + \delta^a, q - 1, s, t) - V\right] = 0$$
   - Với hữu dụng mũ $V(x, q, s, T) = -\exp(-\gamma(x + q s))$, dùng ansatz tách biến $V = -\exp(-\gamma x)\exp(-\gamma \theta(s, q, t))$ và xấp xỉ khai triển theo $\gamma$ sinh ra đúng công thức **reservation price** và **optimal spread** tại [[172 - HFT Quant Models Inventory Execution and Queues]].
2. **Almgren-Chriss Optimal Execution**:
   - Trạng thái là tồn kho còn lại $q_t$ với $dq_t = -v_t\,dt$ (tốc độ thanh lý $v_t$ là biến điều khiển) và giá chịu tác động vĩnh viễn + tạm thời; hàm mục tiêu kết hợp chi phí tác động bậc hai $\eta v_t^2$ và phạt phương sai tồn kho $\lambda \sigma^2 q_t^2$.
   - HJB (hoặc phương trình Euler-Lagrange tương đương trong trường hợp xác định) thuộc lớp **Linear-Quadratic (LQ) Control**: nghiệm hàm giá trị là đa thức bậc hai theo $q$, cho ra quỹ đạo thanh lý tối ưu dạng hàm sinh hyperbolic ($\sinh(\kappa(T-t)) / \sinh(\kappa T)$).
3. **Cầu nối sang Reinforcement Learning**: Khi động lực học thị trường ($\mu, \sigma, \lambda$) hoặc cấu trúc tác động giá phi tuyến không thể viết tường minh để giải HJB PDE (nhất là ở số chiều cao bị **Curse of Dimensionality**), RL thay thế việc giải HJB giải tích bằng việc học trực tiếp hàm giá trị $V_\phi$ hoặc chính sách $\pi_\theta$ từ tương tác/mô phỏng!

---

## 6. Policy Gradient Theorem, Baselines, GAE và PPO

### 6.1. Policy Gradient Theorem và Log-Derivative Trick

Với không gian hành động liên tục hoặc số chiều cao, tối ưu $\max_a Q(s, a)$ ở từng bước trở nên đắt đỏ. Nhóm phương pháp **Policy Gradient** tham số hóa trực tiếp chính sách khả vi $\pi_\theta(a \mid s)$ và cực đại hóa kỳ vọng lợi nhuận trên phân phối quỹ đạo $\tau = (s_0, a_0, r_0, \dots, s_T)$ [S147]:

$$J(\theta) = \mathbb{E}_{\tau \sim p_\theta(\tau)}\!\left[R(\tau)\right] = \int p_\theta(\tau) R(\tau)\,d\tau$$

Do xác suất quỹ đạo $p_\theta(\tau) = \rho_0(s_0) \prod_{t=0}^{T} \pi_\theta(a_t \mid s_t) P(s_{t+1} \mid s_t, a_t)$ phụ thuộc vào động lực môi trường $P$ chưa biết, ta không thể lấy đạo hàm trực tiếp $P$. Sử dụng đồng nhất thức **log-derivative trick** $\nabla_\theta p_\theta(\tau) = p_\theta(\tau) \nabla_\theta \log p_\theta(\tau)$:

$$\nabla_\theta \log p_\theta(\tau) = \underbrace{\nabla_\theta \log \rho_0(s_0)}_{= 0} + \sum_{t=0}^{T} \nabla_\theta \log \pi_\theta(a_t \mid s_t) + \underbrace{\sum_{t=0}^{T} \nabla_\theta \log P(s_{t+1} \mid s_t, a_t)}_{= 0}$$

Mọi thành phần liên quan đến môi trường $P$ và phân phối đầu $\rho_0$ **triệt tiêu hoàn toàn**! Áp dụng thêm tính nhân quả (hành động $a_t$ không thể ảnh hưởng phần thưởng quá khứ $r_{t'}$ với $t' < t$), ta có dạng tổng quát của **Policy Gradient Theorem** [S147][S148]:

$$\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}\!\left[\sum_{t=0}^{T} \nabla_\theta \log \pi_\theta(a_t \mid s_t)\,\Psi_t\right]$$

Trong đó $\Psi_t$ có thể là tổng reward-to-go $G_t = \sum_{k=t}^T \gamma^{k-t} r_k$, hàm $Q^\pi(s_t, a_t)$, hoặc tốt nhất là hàm Advantage $A^\pi(s_t, a_t) = Q^\pi(s_t, a_t) - V^\pi(s_t)$.

### 6.2. Tại sao trừ State-Only Baseline $b(s_t)$ giữ nguyên Unbiasedness nhưng giảm Variance?

Xét phép trừ một hàm bất kỳ $b(s_t)$ **chỉ phụ thuộc trạng thái $s_t$** (tuyệt đối không phụ thuộc hành động $a_t$):

$$\begin{aligned}
\mathbb{E}_{a_t \sim \pi_\theta(\cdot \mid s_t)}\!\left[\nabla_\theta \log \pi_\theta(a_t \mid s_t)\,b(s_t)\right]
&= b(s_t) \sum_{a_t \in A} \pi_\theta(a_t \mid s_t) \frac{\nabla_\theta \pi_\theta(a_t \mid s_t)}{\pi_\theta(a_t \mid s_t)} \\
&= b(s_t) \nabla_\theta \!\left(\sum_{a_t \in A} \pi_\theta(a_t \mid s_t)\right) = b(s_t)\,\nabla_\theta (1) = 0
\end{aligned}$$

*(Điều kiện regularity: hoán đổi đạo hàm và tổng/tích phân hợp lệ.)*

**Tại sao nó giảm mạnh phương sai?**
- Không có baseline, nếu mọi phần thưởng đều dương (ví dụ $G_t \in [100, 105]$), gradient đẩy xác suất của *mọi* hành động tăng lên theo tỷ lệ $100$–$105$; phương sai của ước lượng gradient tỷ lệ với $\mathbb{E}[G_t^2] \approx 10000$, khiến tín hiệu chênh lệch thực chất ($+5$ vs $0$) chìm trong nhiễu Monte Carlo!
- Khi trừ $b(s_t) = V^\pi(s_t)$, trọng số trở thành $A^\pi(s_t, a_t)$ có tâm quanh $0$: hành động tốt hơn trung bình nhận tín hiệu dương, hành động tệ hơn trung bình nhận tín hiệu âm. Về lý thuyết, baseline tối ưu cực tiểu hóa phương sai của từng thành phần gradient còn có trọng số theo $\|\nabla_\theta \log \pi_\theta\|^2$, nhưng $b(s_t) = V^\pi(s_t)$ rất gần mức tối ưu và ổn định thực tế.
- **Lỗi phổ biến (Bias Trap)**: Nếu đưa thông tin phụ thuộc hành động $a_t$ vào baseline $b(s_t, a_t)$ một cách tùy tiện, không thể kéo $b$ ra ngoài tổng $\sum_{a_t}$, làm $\mathbb{E}[\nabla_\theta \log \pi_\theta \cdot b] \neq 0$ và gây **chệch gradient** (trừ khi bù chính xác bằng hiệu chỉnh có kiểm soát kiểu Q-Prop/control variates).

### 6.3. Generalized Advantage Estimation (GAE) và Bias-Variance Trade-off

Để ước lượng $A^\pi(s_t, a_t)$ khi chỉ có mạng critic xấp xỉ $V \approx V^\pi$, ta định nghĩa **TD(0) residual** tại bước $t$ [S149]:

$$\delta_t^V = r_t + \gamma V(s_{t+1}) - V(s_t)$$

Ta có thể xây dựng dãy các bộ ước lượng $k$-step advantage theo tổng rút gọn (telescoping sum):

$$\hat{A}_t^{(1)} = \delta_t^V, \qquad \hat{A}_t^{(2)} = \delta_t^V + \gamma \delta_{t+1}^V, \qquad \hat{A}_t^{(k)} = \sum_{l=0}^{k-1} \gamma^l \delta_{t+l}^V = -V(s_t) + \sum_{l=0}^{k-1}\gamma^l r_{t+l} + \gamma^k V(s_{t+k})$$

- Khi $k = 1$: phương sai rất nhỏ nhưng **chệch (bias) lớn** nếu $V(s_{t+1})$ xấp xỉ chưa chuẩn.
- Khi $k \to \infty$: $\hat{A}_t^{(\infty)} = G_t - V(s_t)$ **không chệch** (vì $V(s_t)$ chỉ là state baseline), nhưng tích lũy nhiễu của toàn bộ quỹ đạo tương lai nên **phương sai rất lớn**.

**GAE** [S149] lấy trung bình trọng số hàm mũ theo tham số $\lambda \in [0, 1]$ trên toàn bộ họ $\hat{A}_t^{(k)}$:

$$\hat{A}_t^{\text{GAE}(\gamma, \lambda)} = (1 - \lambda) \sum_{k=1}^{\infty} \lambda^{k-1} \hat{A}_t^{(k)} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}^V$$

- $\lambda = 0 \implies \hat{A}_t = \delta_t^V$ (TD(0): phương sai thấp nhất, bias cao nhất).
- $\lambda = 1 \implies \hat{A}_t = \sum_{l=0}^{\infty} \gamma^l \delta_{t+l}^V = G_t - V(s_t)$ (Monte Carlo: không chệch, phương sai cao nhất).
- **Ý nghĩa trực giác**: Tham số $\lambda$ đóng vai trò **giảm chiết khấu hiệu dụng** lên sai số bootstrap của critic, thu ngắn chân trời hiệu dụng $H_{\text{eff}} = \frac{1}{1 - \gamma\lambda}$ xuống mức cân bằng tối ưu giữa bias của $V$ và phương sai quỹ đạo.

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Xét cặp siêu tham số tiêu chuẩn trong PPO/RL: $\gamma = 0.99$, $\lambda = 0.95$.
> - Hệ số suy giảm mỗi bước: $\gamma\lambda = 0.99 \times 0.95 = 0.9405$.
> - Chân trời hiệu dụng: $H_{\text{eff}} = \frac{1}{1 - 0.9405} \approx 16.8067$ bước (giảm gần $6\times$ so với chân trời $\frac{1}{1 - 0.99} = 100.0$ của Monte Carlo $\lambda = 1$, nhưng dài hơn nhiều so với $1.0$ bước của TD(0) $\lambda = 0$).
> - Bảng suy giảm trọng số $w_l = (\gamma\lambda)^l$:
>
> | Độ trễ $l$ | $0$ | $1$ | $5$ | $10$ | $20$ | $50$ |
> |---|---|---|---|---|---|---|
> | Trọng số $(\gamma\lambda)^l$ | $1.000000$ | $0.940500$ | $0.735858$ | $0.541487$ | $0.293208$ | $0.046552$ |
>
> - Trên một đoạn quỹ đạo tổng hợp 4 bước với TD residuals $\delta_0 = 1.0$, $\delta_1 = -0.5$, $\delta_2 = 0.8$, $\delta_3 = 0.2$:
>   - $\text{TD}(0)\;(\lambda = 0)$: $\hat{A}_0 = 1.000000$.
>   - $\text{GAE}(0.99, 0.95)$: $\hat{A}_0 = 1.0 + 0.9405(-0.5) + 0.9405^2(0.8) + 0.9405^3(0.2) \approx 1.403764$.
>   - $\text{MC}\;(\lambda = 1)$: $\hat{A}_0 = 1.0 + 0.99(-0.5) + 0.99^2(0.8) + 0.99^3(0.2) \approx 1.483140$.

### 6.4. Động cơ Trust-Region và hàm mục tiêu PPO

Trong học có giám sát, một bước cập nhật gradient hơi quá lớn chỉ làm tăng loss tạm thời và vòng sau tự hồi phục. Trong RL, **chính sách sinh ra chính dữ liệu huấn luyện của nó**: một bước cập nhật quá mạnh làm chính sách rơi vào vùng trạng thái tệ khiến toàn bộ batch quỹ đạo sau đó mang phần thưởng thấp và không thể tự phục hồi (**policy collapse**). Hơn nữa, khoảng cách Euclide $\|\theta_{\text{new}} - \theta_{\text{old}}\|_2$ nhỏ trong không gian tham số không hề bảo đảm phân phối xác suất hành động $\pi_{\theta_{\text{new}}}(\cdot \mid s)$ gần $\pi_{\theta_{\text{old}}}(\cdot \mid s)$ theo độ đo $D_{\text{KL}}$.

Từ định lý cải thiện đơn điệu (Kakade-Langford / TRPO), **Proximal Policy Optimization (PPO)** [S150] tái sử dụng dữ liệu cũ qua tỷ số lấy mẫu quan trọng $r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}$ và thay ràng buộc bậc hai KL của TRPO bằng hàm mục tiêu cắt chặn bậc nhất:

$$L^{\text{CLIP}}(\theta) = \mathbb{E}_t\!\left[\min\!\left(r_t(\theta)\hat{A}_t, \; \text{clip}\!\left(r_t(\theta), 1 - \epsilon, 1 + \epsilon\right)\hat{A}_t\right)\right]$$

- Nếu $\hat{A}_t > 0$ (hành động tốt): mục tiêu khuyến khích tăng $r_t(\theta)$, nhưng khi $r_t(\theta) > 1 + \epsilon$ độ dốc lập tức bằng $0$ — ngăn chặn bước nhảy quá xa khỏi chính sách cũ.
- Nếu $\hat{A}_t < 0$ (hành động tệ): mục tiêu khuyến khích giảm $r_t(\theta)$, nhưng bị chặn dưới tại $1 - \epsilon$.
- Phép lấy $\min$ tạo ra **cận dưới bi quan** (pessimistic lower bound) trên hàm mục tiêu gốc: nó chỉ bỏ qua sự thay đổi của $r_t(\theta)$ khi sự thay đổi đó làm mục tiêu có vẻ *tốt hơn một cách quá đáng*, chứ không bao giờ bỏ qua khi $r_t(\theta)$ làm mục tiêu *tệ đi*. Chi tiết mở rộng sang GRPO/DPO/RLHF cho LLM nằm tại [[214 - Reinforcement Learning and Post-Training AI Algorithms]].

---

## 7. Concentration Inequalities và Lý thuyết Bandit Regret

### 7.1. Bất đẳng thức Hoeffding

Làm sao định lượng sai số hữu hạn mẫu (finite-sample uncertainty) mà **không cần giả định phân phối chuẩn**? **Hoeffding's Inequality** giải quyết điều này cho mọi biến ngẫu nhiên bị chặn độc lập.

Cho $X_1, \dots, X_n$ độc lập với $X_i \in [a_i, b_i]$ hầu chắc chắn, $\bar{X}_n = \frac{1}{n}\sum_{i=1}^n X_i$ và $\mu = \mathbb{E}[\bar{X}_n]$. Khi $a_i = a, b_i = b$:

$$\mathbb{P}\!\left(\bar{X}_n - \mu \ge \epsilon\right) \le \exp\!\left(-\frac{2 n \epsilon^2}{(b - a)^2}\right), \qquad \mathbb{P}\!\left(|\bar{X}_n - \mu| \ge \epsilon\right) \le 2\exp\!\left(-\frac{2 n \epsilon^2}{(b - a)^2}\right)$$

**Ý tưởng chứng minh (Chernoff + Hoeffding's Lemma)**:
1. Áp dụng bất đẳng thức Markov cho hàm mũ với mọi $s > 0$: $\mathbb{P}(\sum (X_i - \mu_i) \ge n\epsilon) \le e^{-s n \epsilon} \prod_{i=1}^n \mathbb{E}[e^{s(X_i - \mu_i)}]$.
2. **Hoeffding's Lemma** chứng minh mọi biến ngẫu nhiên trung bình $0$ nằm trong $[a, b]$ là **sub-Gaussian** với tham số phương sai $\frac{(b-a)^2}{4}$, tức $\mathbb{E}[e^{s(X_i - \mu_i)}] \le \exp\!\left(\frac{s^2 (b - a)^2}{8}\right)$.
3. Tối ưu theo $s > 0$ tại $s^* = \frac{4\epsilon}{(b-a)^2}$ thu được đúng số mũ $-\frac{2 n \epsilon^2}{(b-a)^2}$.

**Giới hạn áp dụng**: Nếu phân phối có đuôi nặng không bị chặn (ví dụ lợi suất thị trường hay độ trễ đuôi dày — tail risk), Hoeffding không áp dụng trực tiếp được; cần Bernstein (dùng thêm phương sai $\sigma^2$ để chặt hơn khi $\sigma \ll b-a$) hoặc các bộ ước lượng chịu đuôi nặng (median-of-means, Catoni).

### 7.2. Multi-Armed Bandit, Thất bại của Pure Greedy và Dẫn xuất UCB1

Trong bài toán $K$-armed Stochastic Bandit, mỗi vòng $t = 1, \dots, T$, agent chọn tay $A_t \in \{1, \dots, K\}$ và nhận phần thưởng $r_t \in [0, 1]$ với trung bình chưa biết $\mu_a$. Đặt $\mu^* = \max_a \mu_a$ và khoảng cách tối ưu $\Delta_a = \mu^* - \mu_a$. **Expected Cumulative Regret** sau $T$ vòng là:

$$R_T = T\mu^* - \mathbb{E}\!\left[\sum_{t=1}^T r_t\right] = \sum_{a : \Delta_a > 0} \Delta_a\,\mathbb{E}[N_T(a)]$$

trong đó $N_T(a)$ là số lần kéo tay $a$ đến vòng $T$.

- **Tại sao Pure Greedy chịu Linear Regret $\Omega(T)$?**: Nếu tay tối ưu $a^*$ không may nhận vài kết quả thấp ngay đầu (xác suất dương cố định $p > 0$), ước lượng $\hat{\mu}_{a^*}$ rơi xuống dưới trung bình thực của một tay kém hơn $a'$. Thuật toán pure greedy sẽ ngừng kéo $a^*$ vĩnh viễn và mắc kẹt ở $a'$ suốt $T$ vòng, tạo regret tăng tuyến tính $\ge p \Delta_{a'} T = \Omega(T)$!
- **Dẫn xuất UCB1 (Optimism in the Face of Uncertainty) từ Hoeffding**: Tại vòng $t$, với phần thưởng trong $[0, 1]$ ($b - a = 1$), áp dụng Hoeffding một phía cho sai số ước lượng của tay $a$ đã kéo $N_t(a)$ lần:
  $$\mathbb{P}\!\left(\mu_a - \hat{\mu}_t(a) \ge \epsilon_{t,a}\right) \le \exp\!\left(-2 N_t(a) \epsilon_{t,a}^2\right)$$
  Chọn mức xác suất lỗi co rất nhanh theo thời gian $\delta_t = t^{-4}$ (để tổng $\sum_{t=1}^{\infty} t^{-2} < \infty$ trong phép chứng minh union bound):
  $$\exp\!\left(-2 N_t(a) \epsilon_{t,a}^2\right) = t^{-4} \iff 2 N_t(a) \epsilon_{t,a}^2 = 4 \ln t \iff \epsilon_{t,a} = \sqrt{\frac{2 \ln t}{N_t(a)}}$$
  Từ đó thu được quy tắc chọn hành động **UCB1**:
  $$A_t = \arg\max_{a \in \{1, \dots, K\}} \left( \hat{\mu}_t(a) + \sqrt{\frac{2 \ln t}{N_t(a)}} \right)$$
- **Định lý Regret của UCB1**: Số lần kéo kỳ vọng một tay dưới tối ưu $a$ ($\Delta_a > 0$) bị chặn bởi $\mathbb{E}[N_T(a)] \le \frac{8 \ln T}{\Delta_a^2} + 1 + \frac{\pi^2}{3}$, nên tổng regret thỏa:
  $$R_T \le \sum_{a : \Delta_a > 0} \left(\frac{8 \ln T}{\Delta_a} + \left(1 + \frac{\pi^2}{3}\right)\Delta_a\right) = \mathcal{O}(\log T)$$
  Đây là tốc độ tối ưu về bậc tăng trưởng theo cận dưới Lai-Robbins ($\Omega(\log T)$ phụ thuộc bài toán, hoặc cận worst-case không phụ thuộc $\Delta$ là $\mathcal{O}(\sqrt{K T \ln T})$).

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Xét phần thưởng nằm trong $[0, 1]$ ($b - a = 1$).
> - **Chặn đuôi Hoeffding**:
>   - Với $n = 100, \epsilon = 0.1$: xác suất một phía $\le e^{-2(100)(0.01)} = e^{-2} \approx 0.135335$ (hai phía $\le 0.270671$).
>   - Với $n = 1000, \epsilon = 0.05$: xác suất một phía $\le e^{-2(1000)(0.0025)} = e^{-5} \approx 0.006738$ (hai phía $\le 0.013476$).
>   - Cỡ mẫu cần để bảo đảm sai số hai phía $|\bar{X}_n - \mu| \le 0.05$ với mức tin cậy $95\%$ ($\delta = 0.05$): $n \ge \frac{\ln(2 / 0.05)}{2 \times 0.05^2} \approx 737.7759 \implies n = 738$ mẫu độc lập.
> - **Quyết định UCB1 tại vòng $t = 1000$** ($\ln 1000 \approx 6.907755$):
>   - Tay A (đã khai thác nhiều): $\hat{\mu}_A = 0.60$, $N_t(A) = 800 \implies \text{bonus}_A = \sqrt{\frac{2 \ln 1000}{800}} \approx 0.131413 \implies \text{UCB}_A \approx 0.731413$.
>   - Tay B (ít dữ liệu, bất định cao): $\hat{\mu}_B = 0.45$, $N_t(B) = 20 \implies \text{bonus}_B = \sqrt{\frac{2 \ln 1000}{20}} \approx 0.831129 \implies \text{UCB}_B \approx 1.281129$.
>   - Dù $\hat{\mu}_B = 0.45 < \hat{\mu}_A = 0.60$, UCB1 **vẫn chọn khám phá Tay B** vì cận trên lạc quan của B ($1.281129$) vượt xa A ($0.731413$); chỉ khi $N_t(B)$ tăng đủ lớn khiến khoảng tin cậy thu hẹp xác nhận B thực sự kém hơn thì UCB1 mới giảm dần tần suất kéo B xuống mức $\mathcal{O}(\log T)$.

---

## 8. Giả định, Trade-offs và Failure Modes trong Thực tế

| Mô hình / Định lý | Giả định cốt lõi | Failure Mode khi phá vỡ giả định | Biện pháp kỹ thuật |
|---|---|---|---|
| **GBM & Itô's Lemma** [S81][S83] | Đường đi liên tục, $\sigma$ hằng số hoặc trơn, không có bước nhảy (jumps) | Thị trường có gap/jump (flash crash, tin vĩ mô), volatility smile, rough volatility làm đuôi dày hơn log-normal | Bổ sung jump-diffusion (Merton), stochastic volatility (Heston) hoặc local vol |
| **OU Mean Reversion** [S83] | Tham số $(\theta, \mu, \sigma)$ cố định theo thời gian | Thay đổi chế độ (structural break) phá vỡ cân bằng $\mu$ khiến chiến lược mean-reversion chịu lỗ kéo dài | Kiểm định đồng liên kết động ([[208 - Time Series Analysis and Numerical Methods]]), dừng lỗ theo chế độ, lọc Kalman |
| **Bellman Contraction** [S148] | Bảng giá trị đầy đủ (tabular) hoặc toán tử co trong $L_\infty$, $\gamma < 1$ | **Deadly Triad** (off-policy + bootstrap + neural network) gây phân kỳ Q-value; $\gamma \to 1$ làm sai số $\frac{\gamma}{1-\gamma}$ bùng nổ | Target network, Double Q-learning, conservative/regularized Bellman updates |
| **Policy Gradient / GAE / PPO** [S147][S149][S150] | Môi trường stationary, hàm reward phản ánh đúng mục tiêu thực | **Reward hacking** (tối ưu proxy metric nhưng vi phạm ràng buộc thực), sim-to-real gap khi simulator thiếu adverse selection/impact | Thiết kế simulator có market impact & queue dynamics, KL penalty, kiểm định out-of-distribution |
| **Hoeffding & UCB1** | Phần thưởng độc lập đồng phân phối (i.i.d.) và bị chặn chặt trong $[a, b]$ | Phần thưởng phi dừng (non-stationary alpha decay) hoặc đối thủ thích nghi (adversarial market) khiến UCB1 phản ứng quá chậm | Discounted / Sliding-Window UCB, EXP3 cho adversarial bandits, Thompson Sampling có quên dần |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp quỹ đạo quá trình ngẫu nhiên OU (Euler-Maruyama) và lọc Kalman.*

```mermaid
flowchart LR
    BM["Brownian Increment dW"] --> Ito["Ito's Lemma (Quadratic Var)"]
    Ito --> SDE["OU / GBM Simulation"]
    SDE --> Ctrl["Bellman / HJB Value Function"]
    Ctrl --> RL["MDP Policy & RL Objective"]
```

![Hình tổng hợp quỹ đạo quá trình ngẫu nhiên OU (Euler-Maruyama) và lọc Kalman.](../assets/figures/12_sde_ou_kalman_tracking.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`sde-kalman`)](../docs/visual-lab/index.html#sim=sde-kalman)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Thang năng lực L0–L4 và Tự kiểm tra

### Thang năng lực (Competency Ladder)

| Level | Chuẩn năng lực cốt lõi | Dấu hiệu lỗ hổng cần quay lại củng cố |
|---|---|---|
| **L0** | Phân biệt được biến thiên bậc hai $(dW_t)^2 = dt$ với giải tích thường; giải thích trực giác volatility drag $-\frac{1}{2}\sigma^2$, half-life OU, MDP vs POMDP | Tính log-return GBM quên trừ $\frac{1}{2}\sigma^2$ hoặc nhầm kỳ vọng số học với tăng trưởng trung vị |
| **L1** | Tự dẫn xuất được Itô's Lemma cho $\ln S_t$ và $e^{\theta t} X_t$; viết đúng phương trình Bellman, TD residual $\delta_t$, và tính tay UCB1 bonus | Không giải thích được tại sao trạng thái thị trường là POMDP hay nhầm $V^\pi$ với $Q^\pi$ |
| **L2** | Chứng minh trọn vẹn $\gamma$-contraction của $\mathcal{T}^*$ trong $L_\infty$; phân biệt strong vs weak order của Euler-Maruyama/Milstein; cài đặt GAE và kiểm định không chệch của state baseline | Đưa thông tin hành động vào baseline gây chệch gradient hoặc dùng bước Euler thô làm méo phương sai OU |
| **L3** | Dẫn xuất HJB từ Bellman + Itô's Lemma và đọc hiểu cơ chế Avellaneda-Stoikov/Almgren-Chriss; chẩn đoán Deadly Triad, tuning $(\gamma, \lambda, \epsilon)$ trong PPO dựa trên bias-variance & KL divergence | Tin kết quả backtest RL chưa có market impact hoặc đánh giá hội tụ Value Iteration bằng residual mà quên nhân $\frac{\gamma}{1-\gamma}$ |
| **L4** | Thiết kế kiến trúc điều khiển/RL phù hợp ngân sách rủi ro: chọn giữa nghiệm đóng HJB, mô hình lai (model-based + residual RL), hoặc contextual/non-stationary bandits với cơ chế guardrails kiểm soát đuôi rủi ro | Áp dụng black-box Deep RL vào bài toán có thể giải minh bạch bằng LQ/HJB hoặc bỏ qua kiểm chứng phi dừng |

### Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Nếu ta thay phân phối chuẩn của $\Delta W_i$ bằng bước ngẫu nhiên nhị phân $\pm \sqrt{\Delta t}$ (random walk chuẩn hóa), tổng bình phương $\sum (\Delta W_i)^2$ bằng bao nhiêu và điều đó nói gì về tính phổ quát của Quadratic Variation?
2. Tại sao với một chiến lược giao dịch có drift dương $\mu = 0.10$ và volatility $\sigma = 0.50$, việc giữ đòn bẩy $L = 1$ hay $L = 2$ lại cho xác suất lỗ dài hạn rất khác nhau dù kỳ vọng toán học $\mathbb{E}[W_T]$ đều tăng theo $L$?
3. Trong chứng minh $\|\mathcal{T}^* V_1 - \mathcal{T}^* V_2\|_\infty \le \gamma \|V_1 - V_2\|_\infty$, bước nào dùng giả thiết $\sum_{s'} P(s' \mid s, a) = 1$ và $P \ge 0$? Điều gì xảy ra nếu $\gamma = 1$ (không chiết khấu)?
4. Hãy chỉ rõ vì sao toán tử sinh $\mathcal{L}^u V$ trong HJB của Avellaneda-Stoikov có thêm số hạng sai phân $\lambda(\delta)[V(\dots) - V]$ bên cạnh đạo hàm bậc hai $\frac{1}{2}\sigma^2 V_{ss}$.
5. Giả sử một kỹ sư dùng baseline $b(s_t, a_t) = Q^\pi(s_t, a_t)$ thay vì $V^\pi(s_t)$ trong công thức Policy Gradient thô $\mathbb{E}[\nabla_\theta \log \pi_\theta(a_t \mid s_t)(G_t - b)]$. Ước lượng gradient thu được sẽ như thế nào về mặt kỳ vọng và phương sai?
6. Trong UCB1, điều gì xảy ra với độ cân bằng exploration-exploitation nếu đổi hệ số $\sqrt{\frac{2 \ln t}{N_t(a)}}$ thành hằng số $\sqrt{\frac{2}{N_t(a)}}$ (bỏ yếu tố $\ln t$)?

---

## 10. Từ khóa tìm kiếm và Lộ trình tiếp theo

**Search Keywords**: `Wiener process quadratic variation L2 convergence`, `Ito lemma Taylor expansion volatility drag GBM`, `Ornstein Uhlenbeck integrating factor half life stationary variance`, `Euler Maruyama strong order weak order Milstein scheme`, `MDP POMDP belief state Bayes filter`, `Bellman optimality operator Banach fixed point contraction L-infinity`, `Hamilton Jacobi Bellman HJB PDE infinitesimal generator Avellaneda Stoikov Almgren Chriss`, `Policy Gradient Theorem log derivative trick unbiased state baseline`, `Generalized Advantage Estimation GAE bias variance tradeoff`, `PPO clipped surrogate trust region KL divergence`, `Hoeffding inequality sub-Gaussian UCB1 logarithmic regret`.

**Đọc tiếp và luyện tập**:
- Tiếp tục trụ cột toán kế tiếp tại [[208 - Time Series Analysis and Numerical Methods]].
- Xem ứng dụng HFT và phái sinh tại [[172 - HFT Quant Models Inventory Execution and Queues]] và [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].
- Chuyển sang thuật toán RL hiện đại và post-training LLM tại [[214 - Reinforcement Learning and Post-Training AI Algorithms]].
- Luyện bài tập tự giải, phỏng vấn chẩn đoán và dự án zero-library tại [[252 - Math Quant Distributed and Inference Practice Problems]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]] và [[253 - Master Zero-Library and Systems Project Briefs]].
