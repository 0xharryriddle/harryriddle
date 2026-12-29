---
title: 208 - Time Series Analysis and Numerical Methods
tags: [math/time-series, math/numerical-methods, quant/volatility, quant/filtering, systems/floating-point]
aliases: [Time Series Analysis and Numerical Methods, Pillar 7 Math]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Phân tích Chuỗi thời gian và Phương pháp Số (Pillar 7)

## Tiên quyết, phạm vi và bản đồ liên kết

- **Tiên quyết**: Nắm vững nền tảng thống kê/autocorrelation tại [[107 - Probability Statistics and Evidence Foundations]], sai số số học/biểu diễn định giá căn bản tại [[176 - Numerical Finance and Stochastic Methods]], và phương trình vi phân ngẫu nhiên (GBM, Ornstein-Uhlenbeck) tại [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]].
- **Phạm vi**: Ghi chú này cung cấp chiều sâu toán học và cơ chế tính toán cho hai mảng sống còn nối lý thuyết với production quant & AI:
  1. **Kinh tế lượng chuỗi thời gian & Lọc trạng thái**: Stationarity, Unit Roots (**ADF/KPSS**), **ACF/PACF**, **Cointegration** (**Engle-Granger/Johansen/VECM**), mô hình cụm biến động (**GARCH(1,1)**, **Corsi HAR-RV**) và **Kalman Filter** (kèm dạng ổn định số **Joseph Stabilized Form**).
  2. **Phương pháp số & Số học dấu phẩy động hiện đại**: Chuẩn **IEEE 754** từ **FP64** xuống **BF16/FP8**, hủy số thảm họa (**Catastrophic Cancellation**), **Kahan Summation**, sai phân hữu hạn (**FTCS/BTCS/Crank-Nicolson + Rannacher Damping**) và giảm phương sai **Monte Carlo / Sobol QMC**.
- **Bản đồ kết nối trong hệ thống**: Thuộc trụ cột Toán tại [[201 - Core Math for Quant and AI Hub]] và [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]; cấp trực tiếp nền tảng cho nghiên cứu alpha chuỗi thời gian tại [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]], định giá phái sinh số tại [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]], và phần cứng/lượng tử hóa LLM tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[234 - Quantization Speculative Decoding and Constrained Generation]]. Phạm vi nguồn tham chiếu ([S155], [S156], [S165], [S167], [S83]) được quản lý tại [[140 - Verified Source Register]].

---

## 1. Stationarity, Unit Roots và Cấu trúc ARMA

### 1.1. Strict Stationarity vs Weak (Covariance) Stationarity

Hầu hết định lý hội tụ thống kê (Luật số lớn, Định lý giới hạn trung tâm cho chuỗi phụ thuộc) đòi hỏi cấu trúc xác suất của chuỗi thời gian $\{y_t\}$ không trôi nổi vô định theo thời gian [S155]:

- **Strict Stationarity**: Phân phối đồng thời của $(y_{t_1}, \dots, y_{t_k})$ bất biến dưới mọi phép dịch thời gian $h \in \mathbb{Z}$: $(y_{t_1+h}, \dots, y_{t_k+h}) \stackrel{d}{=} (y_{t_1}, \dots, y_{t_k})$. Đây là điều kiện rất mạnh, gần như không thể kiểm chứng trực tiếp bằng hữu hạn dữ liệu.
- **Weak (Covariance) Stationarity**: Ba điều kiện trên momen bậc 1 và bậc 2:
  1. $\mathbb{E}[y_t] = \mu$ (hằng số không phụ thuộc $t$).
  2. $\text{Var}(y_t) = \gamma_0 < \infty$ (hữu hạn và không đổi theo $t$).
  3. $\text{Cov}(y_t, y_{t-h}) = \gamma_h$ chỉ phụ thuộc độ trễ $h$, không phụ thuộc thời điểm $t$.

*(Lưu ý: Strict stationarity không tự kéo theo weak stationarity nếu phân phối không có phương sai hữu hạn, ví dụ i.i.d. Cauchy! Ngược lại, với quá trình Gaussian thì weak $\iff$ strict.)*

### 1.2. Random Walk và bản chất Unit Root $I(1)$

Xét **Random Walk** không drift:

$$y_t = y_{t-1} + \epsilon_t, \qquad \epsilon_t \stackrel{\text{i.i.d.}}{\sim} (0, \sigma^2), \quad y_0 = 0$$

Khai triển đệ quy cho $y_t = \sum_{j=1}^t \epsilon_j$. Khi đó:
- $\mathbb{E}[y_t] = 0$, nhưng **phương sai tăng tuyến tính theo thời gian**: $\text{Var}(y_t) = t\sigma^2 \to +\infty$ khi $t \to \infty$.
- $\text{Cov}(y_t, y_{t-h}) = (t - h)\sigma^2$ phụ thuộc tường minh vào $t$, nên hệ số tự tương quan $\text{Corr}(y_t, y_{t-h}) = \sqrt{\frac{t-h}{t}} \to 1$.
- **Ý nghĩa vật lý**: Mọi cú sốc $\epsilon_j$ trong quá khứ đều tồn tại **vĩnh viễn** (không bao giờ suy giảm); chuỗi có nghiệm đơn vị (unit root) và gọi là tích hợp bậc 1, ký hiệu $y_t \sim I(1)$, vì sai phân bậc một $\Delta y_t = y_t - y_{t-1} = \epsilon_t$ là chuỗi dừng $I(0)$. (Mở rộng với drift $y_t = c + y_{t-1} + \epsilon_t$ sẽ tạo xu hướng ngẫu nhiên $ct + \sum \epsilon_j$.)

### 1.3. Kiểm định bổ trợ: ADF vs KPSS

Trong thực hành, không bao giờ chỉ chạy một kiểm định đơn lẻ vì sức mạnh kiểm định (statistical power) rất thấp khi hệ số tự hồi quy $\phi$ gần $1$ (ví dụ $\phi = 0.97$) trên mẫu hữu hạn [S155]:

1. **Augmented Dickey-Fuller (ADF)** — **$H_0$: Có Unit Root (không dừng)**:
   $$\Delta y_t = \alpha + \beta t + \gamma y_{t-1} + \sum_{j=1}^{k} \delta_j \Delta y_{t-j} + \epsilon_t, \qquad \gamma = \phi - 1$$
   - Kiểm định $H_0: \gamma = 0$ (unit root) chống lại $H_1: \gamma < 0$ (dừng). Các độ trễ $\Delta y_{t-j}$ làm sạch tương quan chuỗi trong phần dư $\epsilon_t$.
   - **Cảnh báo phân phối**: Dưới $H_0$, thống kê $t_\gamma = \hat{\gamma}/\text{SE}(\hat{\gamma})$ **không** tuân theo phân phối chuẩn hay Student-$t$ mà hội tụ về phiếm hàm của Brownian Motion (phân phối Dickey-Fuller lệch trái mạnh hơn nhiều, ví dụ giá trị tới hạn $5\%$ là khoảng $-2.86$ khi có hằng số thay vì $-1.645$!).
2. **KPSS (Kwiatkowski-Phillips-Schmidt-Shin)** — **$H_0$: Chuỗi dừng (level hoặc trend stationary)**:
   - Phân rã $y_t = \xi t + r_t + \epsilon_t$ với $r_t = r_{t-1} + u_t$, kiểm định $H_0: \sigma_u^2 = 0$ (không có thành phần random walk) bằng thống kê LM trên tổng tích lũy phần dư $S_t = \sum_{i=1}^t \hat{e}_i$ chuẩn hóa bởi ước lượng phương sai dài hạn (Newey-West / Bartlett kernel).

| Kết quả ADF ($H_0$: Unit Root) | Kết quả KPSS ($H_0$: Stationary) | Diễn giải kỹ thuật & Hành động |
|---|---|---|
| Bác bỏ $H_0$ ($p$ nhỏ) | Không bác bỏ $H_0$ ($p$ lớn) | **Bằng chứng nhất quán: Chuỗi dừng $I(0)$** |
| Không bác bỏ $H_0$ | Bác bỏ $H_0$ | **Bằng chứng nhất quán: Có Unit Root $I(1)$** — cần lấy sai phân hoặc kiểm tra cointegration |
| Bác bỏ $H_0$ | Bác bỏ $H_0$ | Mâu thuẫn: thường do **trend-stationarity**, **structural break**, hoặc **fractional integration** ($0 < d < 1$) |
| Không bác bỏ $H_0$ | Không bác bỏ $H_0$ | **Thiếu bằng chứng / Power quá thấp** (cỡ mẫu nhỏ hoặc $\phi$ sát $1$) — không vội kết luận dừng |

### 1.4. Nhận diện AR($p$), MA($q$), ARMA($p,q$) qua ACF và PACF

Xét mô hình **ARMA($p, q$)** dùng toán tử trễ $L y_t = y_{t-1}$:

$$\Phi(L) y_t = c + \Theta(L) \epsilon_t, \qquad \Phi(L) = 1 - \sum_{i=1}^p \phi_i L^i, \quad \Theta(L) = 1 + \sum_{j=1}^q \theta_j L^j$$

- **Điều kiện dừng (Stationarity)**: Mọi nghiệm phức của đa thức đặc trưng $\Phi(z) = 0$ phải nằm **ngoài đường tròn đơn vị** ($|z| > 1$). Với AR(1) ($1 - \phi z = 0 \implies z = 1/\phi$), điều kiện là $|\phi| < 1$.
- **Điều kiện khả nghịch (Invertibility)**: Mọi nghiệm của $\Theta(z) = 0$ nằm ngoài đường tròn đơn vị ($|z| > 1$), bảo đảm biểu diễn AR($\infty$) duy nhất ổn định.
- **ACF** $\rho_k = \gamma_k / \gamma_0$ đo tổng tương quan (trực tiếp + gián tiếp qua các bước trung gian), còn **PACF** $\alpha_k = \text{Corr}(y_t, y_{t-k} \mid y_{t-1}, \dots, y_{t-k+1})$ (giải qua hệ **Yule-Walker**) cô lập tương quan trực tiếp ở đúng độ trễ $k$ [S155]:

| Mô hình | Dấu hiệu của **ACF** | Dấu hiệu của **PACF** |
|---|---|---|
| **AR($p$)** | Suy giảm dần theo hàm mũ hoặc hình sin tắt dần | **Cắt cụt về $0$** sau độ trễ $p$ ($\alpha_k = 0$ với mọi $k > p$) |
| **MA($q$)** | **Cắt cụt về $0$** sau độ trễ $q$ ($\rho_k = 0$ với mọi $k > q$) | Suy giảm dần theo hàm mũ hoặc hình sin tắt dần |
| **ARMA($p, q$)** | Suy giảm dần sau độ trễ $q - p$ | Suy giảm dần sau độ trễ $p - q$ |

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**:
> - **AR(1)** với $\phi = 0.8, \sigma_\epsilon = 1.0$: phương sai dừng $\gamma_0 = \frac{1.0}{1 - 0.8^2} \approx 2.777778$ ($\text{std} \approx 1.666667$). ACF suy giảm hình học $\rho_k = 0.8^k$: $\rho_1 = 0.8, \rho_2 = 0.64, \rho_3 = 0.512, \rho_5 = 0.32768, \rho_{10} = 0.107374$; trong khi PACF có $\alpha_1 = 0.8$ và $\alpha_k = 0$ với mọi $k \ge 2$.
> - **MA(1)** với $\theta = 0.6, \sigma_\epsilon = 1.0$: phương sai $\gamma_0 = 1 + 0.6^2 = 1.3600$. ACF có đúng một đỉnh $\rho_1 = \frac{0.6}{1.36} \approx 0.441176$ và $\rho_k = 0$ với mọi $k \ge 2$; trong khi PACF suy giảm dao động dấu vô hạn.

---

## 2. Cointegration: Từ Spurious Regression đến Engle-Granger và Johansen

### 2.1. Hồi quy giả mạo (Spurious Regression)

Giả sử hai chuỗi $X_t \sim I(1)$ và $Y_t \sim I(1)$ là **hai random walk hoàn toàn độc lập nhau** (không có bất kỳ quan hệ kinh tế hay nhân quả nào). Nếu chạy hồi quy OLS trực tiếp $Y_t = \alpha + \beta X_t + u_t$, định lý Granger-Newbold và Phillips chứng minh một hiện tượng thảm họa [S155]:
- Hệ số ước lượng $\hat{\beta}$ **không hội tụ về $0$** mà hội tụ về một biến ngẫu nhiên không suy biến (tỷ số tích phân Brownian Motion).
- Thống kê $|t_\beta|$ **phân kỳ với tốc độ $O_p(\sqrt{T})$** — mẫu càng dài, $p$-value càng tiến về $0$ khiến bạn bác bỏ $H_0: \beta = 0$ gần như chắc chắn dù hai chuỗi vô quan hệ!
- $R^2$ không hội tụ về $0$ (thường rất cao, tiến sát $1$), trong khi thống kê Durbin-Watson tiến về $DW \to 0$ (phần dư $\hat{u}_t$ vẫn là $I(1)$ có tự tương quan gần $1$).

### 2.2. Định nghĩa Cointegration và Cầu nối tới Mean Reversion

Hai chuỗi $X_t, Y_t \sim I(1)$ được gọi là **đồng liên kết (Cointegrated)** bậc $(1, 1)$ nếu tồn tại một tổ hợp tuyến tính không tầm thường ($\beta \neq 0$) sao cho phần dư là **chuỗi dừng**:

$$u_t = Y_t - \alpha - \beta X_t \sim I(0)$$

Về mặt định lượng, $X_t$ và $Y_t$ cùng chia sẻ chung một xu hướng ngẫu nhiên (common stochastic trend) và không thể trôi xa nhau vô hạn; khoảng chênh lệch $u_t$ chính là phiên bản rời rạc của quá trình hồi quy trung bình Ornstein-Uhlenbeck ([[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]]) — nền tảng toán học của **Statistical Arbitrage / Pairs Trading**.
*(Lưu ý quan trọng: **Correlation $\neq$ Cointegration**! Hai chuỗi lợi suất có thể có correlation $0.95$ ở từng ngày nhưng giá tích lũy vẫn trôi xa nhau vô hạn; ngược lại hai chuỗi đồng liên kết có thể có tương quan ngắn hạn thấp nhưng vẫn bị ràng buộc cân bằng dài hạn.)*

### 2.3. Kiểm định Engle-Granger 2 bước và bẫy giá trị tới hạn MacKinnon

Quy trình **Engle-Granger** kiểm định cointegration cho cặp hai biến [S155]:
1. **Bước 1 (Static OLS)**: Kiểm tra cả $X_t, Y_t$ đều là $I(1)$, sau đó ước lượng $Y_t = \hat{\alpha} + \hat{\beta} X_t + \hat{u}_t$ (dưới cointegration, $\hat{\beta}$ hội tụ **super-consistent** với tốc độ $O_p(T^{-1})$ thay vì $O_p(T^{-1/2})$).
2. **Bước 2 (ADF trên phần dư $\hat{u}_t$)**: Chạy kiểm định ADF không có hằng số/xu hướng trên $\hat{u}_t$ để bác bỏ unit root.
- **Bẫy nghiêm trọng**: Tuyệt đối **không dùng bảng giá trị tới hạn ADF tiêu chuẩn** ở Bước 2! Vì Bước 1 chọn $\hat{\beta}$ bằng OLS nhằm cực tiểu hóa phương sai phần dư $\sum \hat{u}_t^2$, phần dư $\hat{u}_t$ bị ép trông có vẻ dừng hơn bản chất thật — phải dùng **bảng giá trị tới hạn MacKinnon / Engle-Granger** nghiêm ngặt hơn (âm hơn đáng kể, phụ thuộc số biến hồi quy $n$ và điều khoản tất định).
- **Hạn chế của Engle-Granger**: (i) **Bất đối xứng** — hồi quy $Y$ theo $X$ có thể cho kết luận khác $X$ theo $Y$ trên mẫu hữu hạn; (ii) Chỉ tìm được tối đa một vector đồng liên kết ngay cả khi danh mục có $n \ge 3$ tài sản.

### 2.4. Kiểm định Johansen và Mô hình VECM đa biến

Với vector $\mathbf{y}_t \in \mathbb{R}^n$ gồm $n$ chuỗi $I(1)$, ta viết lại VAR($p$) dưới dạng **Vector Error Correction Model (VECM)** [S155]:

$$\Delta \mathbf{y}_t = \boldsymbol{\Pi}\,\mathbf{y}_{t-1} + \sum_{i=1}^{p-1} \boldsymbol{\Gamma}_i\,\Delta \mathbf{y}_{t-i} + \boldsymbol{\epsilon}_t$$

Bản chất cointegration nằm trọn trong **hạng (rank) $r$ của ma trận tác động dài hạn $\boldsymbol{\Pi} \in \mathbb{R}^{n \times n}$**:
- $r = 0$: $\boldsymbol{\Pi} = \mathbf{0}$, không có cointegration (mọi chuỗi chỉ là VAR theo sai phân $\Delta \mathbf{y}_t$).
- $r = n$: $\boldsymbol{\Pi}$ đủ hạng, mọi thành phần của $\mathbf{y}_t$ vốn đã dừng $I(0)$ ngay từ đầu.
- $0 < r < n$: Tồn tại đúng **$r$ vector đồng liên kết độc lập tuyến tính**, và ta phân tích được $\boldsymbol{\Pi} = \boldsymbol{\alpha}\boldsymbol{\beta}^T$ với $\boldsymbol{\alpha}, \boldsymbol{\beta} \in \mathbb{R}^{n \times r}$:
  - Các cột của $\boldsymbol{\beta}$ là các **cointegrating vectors** (trọng số danh mục dừng $\boldsymbol{\beta}^T \mathbf{y}_t \sim I(0)$).
  - Các phần tử của $\boldsymbol{\alpha}$ là **tốc độ điều chỉnh (error-correction speeds)** đo lực kéo từng tài sản quay về cân bằng khi lệch khỏi $\boldsymbol{\beta}^T \mathbf{y}_{t-1} = 0$.

Phương pháp **Johansen** giải bài toán giá trị riêng tổng quát bằng hồi quy tương quan chính tắc (canonical correlation) cho các giá trị riêng xếp giảm dần $\hat{\lambda}_1 \ge \hat{\lambda}_2 \ge \dots \ge \hat{\lambda}_n \ge 0$, và cung cấp hai thống kê tỷ số hợp lý (Likelihood Ratio):
1. **Trace Test** ($H_0: \text{rank}(\boldsymbol{\Pi}) \le r$ vs $H_1: \text{rank}(\boldsymbol{\Pi}) > r$):
   $$\lambda_{\text{trace}}(r) = -T \sum_{i = r + 1}^{n} \ln(1 - \hat{\lambda}_i)$$
2. **Max-Eigenvalue Test** ($H_0: \text{rank}(\boldsymbol{\Pi}) = r$ vs $H_1: \text{rank}(\boldsymbol{\Pi}) = r + 1$):
   $$\lambda_{\max}(r, r + 1) = -T \ln(1 - \hat{\lambda}_{r + 1})$$

Johansen bất biến với thứ tự biến, phát hiện đồng thời nhiều rổ đồng liên kết ($r > 1$), nhưng nhạy với lựa chọn bậc trễ $p$ và mất độ ổn định nhanh khi số tài sản $n$ lớn so với chiều dài mẫu $T$.

---

## 3. Volatility Clustering: GARCH(1,1) và HAR-RV

### 3.1. Mô hình GARCH(1,1)

Dữ liệu lợi suất tài chính thể hiện ba quy luật thực nghiệm nổi bật: tự tương quan của lợi suất thô $r_t$ gần $0$, nhưng tự tương quan của $r_t^2$ và $|r_t|$ dương mạnh và kéo dài (**volatility clustering** — biến động lớn đi liền biến động lớn), kèm phân phối đuôi dày (leptokurtosis). Mô hình **GARCH(1,1)** (Bollerslev) nắm bắt hiện tượng này bằng phương trình phương sai có điều kiện $\sigma_t^2 = \text{Var}(\epsilon_t \mid \mathcal{F}_{t-1})$ [S155]:

$$r_t = \mu + \epsilon_t, \qquad \epsilon_t = \sigma_t z_t, \quad z_t \stackrel{\text{i.i.d.}}{\sim} (0, 1)$$

$$\sigma_t^2 = \omega + \alpha \epsilon_{t-1}^2 + \beta \sigma_{t-1}^2$$

Các tính chất giải tích cốt lõi:
1. **Điều kiện dương phương sai**: $\omega > 0, \alpha \ge 0, \beta \ge 0$ (đảm bảo $\sigma_t^2 > 0$ mọi thời điểm).
2. **Điều kiện dừng hiệp phương sai (Covariance Stationarity)**: Lấy kỳ vọng vô điều kiện hai vế với $\mathbb{E}[\epsilon_{t-1}^2] = \mathbb{E}[\sigma_{t-1}^2] = \bar{\sigma}^2$:
   $$\bar{\sigma}^2 = \omega + (\alpha + \beta)\bar{\sigma}^2 \implies \bar{\sigma}^2 = \frac{\omega}{1 - \alpha - \beta}, \qquad \text{điều kiện cần và đủ: } \alpha + \beta < 1$$
   *(Nếu $\alpha + \beta = 1$ ta có IGARCH: phương sai vô điều kiện vô hạn, cú sốc biến động không bao giờ tan hết.)*
3. **Dự báo $h$ bước và Half-Life của cú sốc biến động**: Do $\mathbb{E}_{t-1}[\epsilon_t^2] = \sigma_t^2$, bằng quy nạp ta có dự báo phương sai hội tụ hàm mũ về mức dài hạn $\bar{\sigma}^2$:
   $$\mathbb{E}_{t}\!\left[\sigma_{t + h}^2\right] = \bar{\sigma}^2 + (\alpha + \beta)^{h} \left(\sigma_t^2 - \bar{\sigma}^2\right) \quad (h \ge 0)$$
   Thời gian bán rã (**volatility half-life**) để độ lệch phương sai giảm một nửa:
   $$(\alpha + \beta)^{h_{1/2}} = 0.5 \implies h_{1/2} = \frac{\ln(0.5)}{\ln(\alpha + \beta)}$$
4. **Mở rộng bất đối xứng**: GARCH(1,1) chuẩn đối xứng theo $\epsilon_{t-1}^2$, bỏ qua **leverage effect** ở cổ phiếu (cú sốc giá giảm $\epsilon_{t-1} < 0$ kích hoạt biến động mạnh hơn cú sốc giá tăng cùng biên độ) — được khắc phục bởi **GJR-GARCH** (thêm số hạng $\gamma \mathbb{I}(\epsilon_{t-1} < 0)\epsilon_{t-1}^2$) hoặc **EGARCH** (mô hình hóa $\ln \sigma_t^2$ bỏ ràng buộc không âm).

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Giả sử mô hình GARCH(1,1) trên lợi suất ngày có tham số $\omega = 0.00001$, $\alpha = 0.08$, $\beta = 0.88$.
> - **Độ bền biến động (Persistence)**: $\alpha + \beta = 0.96 < 1$ (thỏa điều kiện dừng).
> - **Phương sai và độ biến động dài hạn**:
>   - $\bar{\sigma}^2 = \frac{0.00001}{1 - 0.96} = 0.00025000$.
>   - Độ biến động ngày dài hạn: $\bar{\sigma} = \sqrt{0.00025} \approx 0.015811$ ($1.5811\%$/ngày).
>   - Quy năm (giả định $252$ phiên giao dịch độc lập): $\bar{\sigma}_{\text{ann}} = \bar{\sigma}\sqrt{252} \approx 25.0998\%$.
> - **Half-life của cú sốc biến động**: $h_{1/2} = \frac{\ln(0.5)}{\ln(0.96)} \approx 16.9797$ phiên giao dịch.
> - **Dự báo 1 bước sau cú sốc thị trường $-5\%$**: Giả sử phiên $t-1$ đang ở cân bằng $\sigma_{t-1}^2 = 0.00025$ nhưng xảy ra cú sốc $\epsilon_{t-1} = -0.05$ ($\epsilon_{t-1}^2 = 0.0025$, lớn gấp $10\times$ phương sai nền):
>   - $\sigma_t^2 = 0.00001 + 0.08(0.0025) + 0.88(0.00025) = 0.00001 + 0.00020 + 0.00022 = 0.00043000$.
>   - Độ biến động dự báo ngày hôm sau: $\sigma_t = \sqrt{0.00043} \approx 0.020736$ ($2.0736\%$/ngày, tương đương $32.9181\%$ quy năm).
>   - Dự báo sau $10$ phiên nữa: $\mathbb{E}_t[\sigma_{t+10}^2] = 0.00025 + 0.96^{10}(0.00043 - 0.00025) \approx 0.00036967$ ($\approx 30.5216\%$ quy năm) — phản ánh sự hồi quy chậm về $25.10\%$.

### 3.2. Corsi HAR-RV (Heterogeneous Autoregressive Realized Volatility)

GARCH ước lượng biến động ẩn chỉ từ lợi suất đóng cửa cuối ngày ($r_t^2$ cực kỳ nhiễu — một cú giảm sâu rồi hồi phục trong ngày tạo $r_t \approx 0$ dù rủi ro trong ngày rất cao!). Khi có dữ liệu tần số cao trong ngày (intraday returns $r_{t, i}$), ta đo trực tiếp **Realized Variance** (tổng bình phương gia số, chính là ước lượng thực nghiệm của Quadratic Variation tại [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]]):

$$RV_t^{(d)} = \sum_{i=1}^{M} r_{t, i}^2$$

Mô hình **HAR-RV** (Corsi) lấy cảm hứng từ giả thuyết thị trường dị nhất (Heterogeneous Market Hypothesis: nhà giao dịch HFT/intraday phản ứng ở chân trời ngày, quỹ ngắn hạn ở chân trời tuần $5$ phiên, quỹ tổ chức/hưu trí ở chân trời tháng $22$ phiên):

$$RV_{t+1}^{(d)} = c + \beta^{(d)} RV_t^{(d)} + \beta^{(w)} RV_t^{(w)} + \beta^{(m)} RV_t^{(m)} + \eta_{t+1}$$

trong đó $RV_t^{(w)} = \frac{1}{5}\sum_{j=0}^{4} RV_{t-j}^{(d)}$ và $RV_t^{(m)} = \frac{1}{22}\sum_{j=0}^{21} RV_{t-j}^{(d)}$ (thường chạy trên $\sqrt{RV}$ hoặc $\ln RV$ để phân phối gần chuẩn hơn và bảo đảm dương).
- **Ưu thế kỹ thuật**: Chỉ cần ước lượng bằng OLS đơn giản (tránh tối ưu phi lồi MLE như FIGARCH) nhưng tái tạo cực tốt đặc tính **long-memory decay** (tự tương quan giảm chậm dạng lũy thừa) của biến động thực tế.
- **Trade-off tần số lấy mẫu (Microstructure Noise)**: Nếu lấy mẫu quá dày (từng tick/1 giây), hiện tượng **bid-ask bounce** làm $RV_t^{(d)}$ bị chệch tăng mạnh ($O(M)$ thay vì hội tụ về integrated variance); thực tế cần chọn tần số cân bằng (ví dụ lưới 5 phút) hoặc dùng bộ ước lượng **Two-Scale / Kernel Realized Variance**.

---

## 4. State-Space Models và Kalman Filter

### 4.1. Mô hình Không gian Trạng thái Tuyến tính-Gaussian

Nhiều biến cốt lõi trong tài chính và hệ thống điều khiển là **trạng thái ẩn** $x_t \in \mathbb{R}^n$ (như giá hợp lý ẩn giữa nhiều sàn, hệ số hedge $\beta_t$ biến thiên theo thời gian, hay tốc độ trượt thực của hệ thống) chỉ được quan sát gián tiếp qua tín hiệu nhiễu $z_t \in \mathbb{R}^m$ [S156]:

$$\text{State Transition:} \quad x_t = F_t x_{t-1} + B_t u_t + w_t, \qquad w_t \sim \mathcal{N}(0, Q_t)$$

$$\text{Observation:} \quad z_t = H_t x_t + v_t, \qquad v_t \sim \mathcal{N}(0, R_t)$$

với $w_t, v_t$ độc lập nhau và độc lập trạng thái đầu $x_0 \sim \mathcal{N}(\hat{x}_{0|0}, P_{0|0})$, trong đó $Q_t \succeq 0$ (process noise covariance) và $R_t \succ 0$ (measurement noise covariance).

### 4.2. Các phương trình Predict và Update chính xác

Dưới giả định tuyến tính-Gaussian, phân phối hậu nghiệm $p(x_t \mid z_{1:t}) = \mathcal{N}(\hat{x}_{t|t}, P_{t|t})$ hoàn toàn đặc trưng bởi vector trung bình và ma trận hiệp phương sai, được cập nhật đệ quy tối ưu theo tiêu chuẩn MMSE (Minimum Mean Square Error) [S156]:

**Bước 1 — Predict (Time Update)**:

$$\hat{x}_{t|t-1} = F_t \hat{x}_{t-1|t-1} + B_t u_t$$

$$P_{t|t-1} = F_t P_{t-1|t-1} F_t^T + Q_t$$

**Bước 2 — Update (Measurement Update)**:
1. Innovation (sai số dự đoán quan sát) và hiệp phương sai innovation:
   $$y_t = z_t - H_t \hat{x}_{t|t-1}, \qquad S_t = H_t P_{t|t-1} H_t^T + R_t$$
2. **Optimal Kalman Gain** (nghiệm cực tiểu hóa $\text{Tr}(P_{t|t})$ theo $K_t$):
   $$K_t = P_{t|t-1} H_t^T S_t^{-1} = P_{t|t-1} H_t^T \left(H_t P_{t|t-1} H_t^T + R_t\right)^{-1}$$
3. Cập nhật trạng thái và hiệp phương sai (dạng rút gọn):
   $$\hat{x}_{t|t} = \hat{x}_{t|t-1} + K_t y_t$$
   $$P_{t|t} = (I - K_t H_t) P_{t|t-1}$$

- **Trực giác của Kalman Gain**: $K_t$ là tỷ trọng tin cậy tối ưu giữa mô hình dự báo và dữ liệu đo mới. Khi nhiễu đo $R_t \to 0$ (cảm biến/sàn thanh khoản rất sạch), $K_t \to H_t^{-1}$ (tin hoàn toàn vào đo đạc mới $z_t$). Khi $Q_t$ rất nhỏ so với $R_t$ (trạng thái ẩn ít đổi còn đo đạc rất nhiễu), $K_t \to 0$ (lọc mượt mạnh, giữ sát dự báo cũ).

### 4.3. Dạng ổn định số Joseph Stabilized Form

Dạng rút gọn $P_{t|t} = (I - K_t H_t) P_{t|t-1}$ chỉ bằng chính xác biểu thức tổng quát khi $K_t$ là Kalman Gain tối ưu *chính xác tuyệt đối*. Trong tính toán dấu phẩy động thực tế (đặc biệt khi $R_t$ rất nhỏ so với $P_{t|t-1}$ hoặc ma trận điều kiện xấu), phép trừ $I - K_t H_t$ gây **catastrophic cancellation**, khiến ma trận $P_{t|t}$ đánh mất tính đối xứng và xuất hiện **giá trị riêng âm** (vi phạm Positive Semidefiniteness — PSD), dẫn đến phân kỳ bộ lọc!

**Joseph Stabilized Form** thay thế bằng biểu thức tổng quát đúng cho *mọi* ma trận gain $K_t$ (kể cả $K_t$ bị làm tròn hay không tối ưu):

$$P_{t|t} = (I - K_t H_t) P_{t|t-1} (I - K_t H_t)^T + K_t R_t K_t^T$$

Hai ưu điểm toán học vượt trội của Joseph Form:
1. **Bảo toàn tuyệt đối đối xứng và PSD**: Vì $P_{t|t-1} \succeq 0$ và $R_t \succeq 0$, cả hai hạng tử dạng đồng dạng $A P A^T$ và $K R K^T$ đều tự động đối xứng và nửa xác định dương ($\mathbf{v}^T P_{t|t} \mathbf{v} = \|P_{t|t-1}^{1/2}(I - K_t H_t)^T \mathbf{v}\|^2 + \|R_t^{1/2} K_t^T \mathbf{v}\|^2 \ge 0$ với mọi $\mathbf{v}$).
2. **Độ nhạy bậc nhất bằng 0 với sai số trong $K_t$**: Vì $K_t^*$ là điểm dừng cực tiểu của $P_{t|t}(K)$ ($\partial P_{t|t}/\partial K = 0$), sai số làm tròn $O(\epsilon)$ trong $K_t$ chỉ gây sai số $O(\epsilon^2)$ lên $P_{t|t}$ ở dạng Joseph (thay vì $O(\epsilon)$ ở dạng rút gọn!). *(Trong các hệ thống cực kỳ ill-conditioned, người ta tiến thêm một bước sang Square-Root Kalman Filter bằng phân rã Cholesky/QR.)*

> **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Lọc giá hợp lý ẩn 1 chiều theo bước đi ngẫu nhiên với $F = 1.0, H = 1.0$, phương sai nhiễu quá trình $Q = 0.04$, phương sai nhiễu đo $R = 0.25$. Tại bước $t-1$, ước lượng trước đó là $\hat{x}_{t-1|t-1} = 100.0$, phương sai $P_{t-1|t-1} = 0.16$. Tại bước $t$, nhận quan sát nhiễu $z_t = 100.90$.
> - **Predict**:
>   - $\hat{x}_{t|t-1} = 1.0 \times 100.0 = 100.0000$.
>   - $P_{t|t-1} = 0.16 + 0.04 = 0.2000$.
> - **Update**:
>   - Innovation: $y_t = 100.90 - 100.00 = 0.9000$.
>   - Innovation variance: $S_t = 0.20 + 0.25 = 0.4500$.
>   - **Kalman Gain**: $K_t = \frac{0.20}{0.45} = \frac{4}{9} \approx 0.444444$.
>   - Trạng thái cập nhật: $\hat{x}_{t|t} = 100.0 + \frac{4}{9}(0.90) = 100.4000$.
>   - Hiệp phương sai (dạng rút gọn): $P_{t|t} = \left(1 - \frac{4}{9}\right) \times 0.20 = \frac{5}{9} \times 0.20 = \frac{1}{9} \approx 0.111111$.
>   - **Kiểm chéo Joseph Form**: $P_{t|t} = \left(\frac{5}{9}\right)^2(0.20) + \left(\frac{4}{9}\right)^2(0.25) = \frac{5}{81} + \frac{4}{81} = \frac{9}{81} = \frac{1}{9} \approx 0.111111$ (khớp tuyệt đối!).
> - **Trạng thái dừng (Algebraic Riccati)**: Khi $t \to \infty$, $P_{\text{pred},\infty}^2 - Q P_{\text{pred},\infty} - Q R = 0$ cho $P_{\text{pred},\infty} \approx 0.121980$, $K_\infty \approx 0.327922$, và $P_{\text{upd},\infty} \approx 0.081980$.

*(Lưu ý phòng tránh leakage: Trong backtest giao dịch, luôn dùng **Kalman Filtering** $p(x_t \mid z_{1:t})$ — tuyệt đối không nhầm với **Kalman Smoothing / RTS Smoother** $p(x_t \mid z_{1:T})$ vì smoother sử dụng dữ liệu tương lai $z_{t+1:T}$!)*

---

## 5. Floating-Point Arithmetic và Low-Precision Numerics

### 5.1. Chuẩn IEEE 754 và bảng so sánh FP64 / FP32 / FP16 / BF16 / FP8

Một số dấu phẩy động nhị phân chuẩn hóa có $1$ bit dấu $s$, $E$ bit số mũ $e$ (với offset $\text{bias} = 2^{E-1} - 1$), và $M$ bit phần định trị (mantissa/significand) biểu diễn số thực chuẩn (normal number) dạng [S165]:

$$x = (-1)^s \times \left(1 + \sum_{k=1}^{M} b_k 2^{-k}\right) \times 2^{e - \text{bias}}$$

- **Machine Epsilon** $\epsilon_{\text{mach}} = 2^{-M}$ là khoảng cách giữa $1.0$ và số dấu phẩy động lớn hơn kế tiếp ($\text{ULP}(1.0)$). Với làm tròn gần nhất (round-to-nearest-even), sai số tương đối của mỗi phép toán đơn lẻ bị chặn bởi **unit roundoff** $u = \frac{1}{2}\epsilon_{\text{mach}} = 2^{-(M+1)}$.
- **Subnormal (Denormal) Numbers**: Khi toàn bộ bit mũ $e = 0$ nhưng mantissa $\neq 0$, bit ẩn đổi từ $1$ thành $0$ và số mũ cố định ở $1 - \text{bias}$, giúp suy giảm tiệm tiến (**gradual underflow**) về $0$ thay vì nhảy đột ngột về $0$ (đảm bảo $x - y = 0 \iff x = y$), nhưng thường chạy chậm hơn nhiều trên phần cứng nếu không bật chế độ flush-to-zero (FTZ).
- **Special values**: Trong IEEE 754 chuẩn (FP64/FP32/FP16/BF16/FP8 E5M2), toàn bộ bit mũ bằng $1$ dành cho $\pm\infty$ (mantissa $= 0$) và $\text{NaN}$ (mantissa $\neq 0$). Riêng **FP8 E4M3 (định dạng OCP cho deep learning)** bỏ $\pm\infty$ và chỉ giữ mã toàn $1$ làm $\text{NaN}$ để mở rộng thêm một bậc giá trị hữu hạn tối đa lên $448$ [S165].

**Bảng so sánh thông số kỹ thuật (đã kiểm chứng chính xác bằng Python)**:

| Định dạng | Bố cục (S/E/M) | Bias | Machine Epsilon $\epsilon_{\text{mach}} = 2^{-M}$ | Max Finite Normal | Min Positive Normal | Vai trò điển hình |
|---|---|---|---|---|---|---|
| **FP64** | 1 / 11 / 52 | $1023$ | $2^{-52} \approx 2.2204 \times 10^{-16}$ | $1.7977 \times 10^{308}$ | $2.2251 \times 10^{-308}$ | PDE/SDE, covariance, Kalman, kiểm chứng số |
| **FP32** | 1 / 8 / 23 | $127$ | $2^{-23} \approx 1.1921 \times 10^{-7}$ | $3.4028 \times 10^{38}$ | $1.1755 \times 10^{-38}$ | Master weights, accumulator, thống kê ML |
| **FP16** | 1 / 5 / 10 | $15$ | $2^{-10} = 9.765625 \times 10^{-4}$ | $65504.0$ | $6.1035 \times 10^{-5}$ | Inference/training cũ (dễ tràn ở $65504$, cần loss scaling) |
| **BF16** | 1 / 8 / 7 | $127$ | $2^{-7} = 0.0078125$ | $3.3895 \times 10^{38}$ | $1.1755 \times 10^{-38}$ | Chuẩn huấn luyện LLM (dải động FP32, precision thấp) |
| **FP8 E4M3** | 1 / 4 / 3 | $7$ | $2^{-3} = 0.125$ | $448.0$ | $0.015625$ | Forward activations & weights LLM (cần scaling) |
| **FP8 E5M2** | 1 / 5 / 2 | $15$ | $2^{-2} = 0.25$ | $57344.0$ | $6.1035 \times 10^{-5}$ | Backward gradients LLM (ưu tiên dải động rộng) |

### 5.2. Catastrophic Cancellation, Swamping và Kahan Summation

Hai cơ chế phá hủy độ chính xác phổ biến nhất trong tính toán tài chính và AI [S165]:

1. **Catastrophic Cancellation (Hủy số thảm họa)**: Trừ hai số rất gần nhau đã bị làm tròn làm các chữ số có nghĩa dẫn đầu triệt tiêu hết, để lại toàn bộ nhiễu làm tròn!
   > **Ví dụ số tổng hợp trong FP32 (kiểm chứng trực tiếp bằng Python/NumPy `float32`)**: Tính phương sai quần thể của $3$ quan sát $x = [10000.0, 10001.0, 10002.0]$ (trung bình đúng $10001.0$, phương sai đúng $\frac{2}{3} \approx 0.666667$).
   > - Dùng công thức một vòng ngây thơ $\frac{1}{n}\sum x_i^2 - \bar{x}^2$ trong **FP32**: quanh $10^8$, bước nhảy biểu diễn $\text{ULP}(10^8) = 8.0$. Do đó trong FP32: $10000.0^2 = 100000000.0$, nhưng $10001.0^2$ (đúng là $100020001$) bị làm tròn về $100020000.0$, và $10002.0^2$ (đúng là $100040004$) bị làm tròn về $100040000.0$!
   > - Kết quả: trung bình bình phương $= 100020000.0$, bình phương trung bình $\bar{x}^2 = 100020000.0 \implies$ **phương sai tính ra bằng $0.0$** (sai số tương đối $100\%$, thậm chí trên dữ liệu khác có thể ra **phương sai âm** làm vỡ căn bậc hai!).
   > - **Khắc phục**: Dùng thuật toán dịch tâm / **Welford's online algorithm** tính trực tiếp trên độ lệch $[-1.0, 0.0, 1.0]$, trả về chính xác $0.666667$ ngay trong FP32!

2. **Swamping & Kahan Compensated Summation**: Khi cộng lặp nhiều số rất nhỏ vào một tổng tích lũy lớn $S$, các bit thấp của số hạng nhỏ bị dịch mất (swamped) hoặc làm tròn lệch có hệ thống. **Kahan Summation** duy trì biến bù sai số $c$ giữ lại các bit thấp bị mất ở mỗi bước:
   ```text
   sum = initial; c = 0.0
   for x in stream:
       y = x - c
       t = sum + y
       c = (t - sum) - y   # nắm bắt phần bị làm tròn mất (lưu ý: không để compiler tái kết hợp tối ưu -ffast-math!)
       sum = t
   ```
   > **Ví dụ số tổng hợp trong FP32 (kiểm chứng trực tiếp bằng Python/NumPy `float32`)**: Bắt đầu từ $1000.0$ (tại đây $\text{ULP}(1000.0) = 2^{-14} = 6.103515625 \times 10^{-5}$) và cộng dồn $1000000$ lần giá trị `float32(0.0001)` (giá trị nhị phân chính xác $\approx 9.999999747 \times 10^{-5}$).
   > - Tổng toán học đúng: $1099.999997$.
   > - **Cộng ngây thơ FP32**: mỗi phép `1000.0 + float32(0.0001)` bị làm tròn lên thành $1000.0001220703125$ (tăng thừa $+22.07\%$ ở mỗi bước!). Sau $1000000$ bước, tổng trôi tới **$1122.070312$** (sai lệch $+22.07$!).
   > - **Kahan Summation FP32**: khôi phục tổng về **$1100.000000$** (chính xác tới bit cuối cùng của FP32!).

### 5.3. Bẫy Overflow, Underflow và Weight-Update Swamping trong BF16 / FP8

Hiểu bảng IEEE 754 ở mục 5.1 giải thích trực tiếp thiết kế kiến trúc phần cứng và hệ thống huấn luyện/suy luận tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] và [[234 - Quantization Speculative Decoding and Constrained Generation]] [S165]:

- **FP16 Overflow & Underflow**: Giá trị cực đại chỉ là $65504.0$ (activation lớn dễ tràn thành `Inf` $\to$ `NaN`), còn min normal là $6.10 \times 10^{-5}$ (gradient nhỏ $10^{-6}$ bị underflow mất tín hiệu), buộc phải dùng **Dynamic Loss Scaling**.
- **BF16 Weight-Update Swamping**: BF16 thừa hưởng đủ 8 bit số mũ của FP32 nên hầu như loại bỏ overflow, nhưng chỉ còn $7$ bit mantissa ($\epsilon_{\text{mach}} = 2^{-7} = 0.0078125$, unit roundoff $u = 0.00390625$). Nếu một trọng số $w = 1.0$ nhận cập nhật SGD/Adam nhỏ $\Delta w = 0.002 < 0.00390625$, phép cộng trực tiếp trong BF16 làm tròn $1.0 + 0.002 \to 1.0$ — **mạng hoàn toàn ngừng học!** Đây là lý do sống còn bắt buộc lưu **FP32 Master Weights** (hoặc stochastic rounding) trong mixed-precision training, và cộng dồn phép nhân ma trận Tensor Core vào thanh ghi tích lũy **FP32 accumulator**.
- **FP8 (E4M3 / E5M2) Scaling**: Vì E4M3 chạm trần ở $448.0$ còn E5M2 chỉ có $2$ bit mantissa ($\epsilon_{\text{mach}} = 0.25$), mọi tensor trước khi nén sang FP8 bắt buộc phải gắn hệ số tỉ lệ **per-tensor / per-channel / microscaling (MXFP8)** dựa trên lịch sử `amax` để kéo phân phối vào đúng vùng động có ích, tránh cắt cụt (clipping) hoặc dưới chuẩn (underflow) đồng loạt.

---

## 6. Finite Difference Methods (PDEs) và Monte Carlo Variance Reduction

### 6.1. Sai phân hữu hạn cho Parabolic PDE: FTCS, BTCS và Crank-Nicolson

Bằng phép đổi biến log-giá $x = \ln S$ và thời gian ngược $\tau = T - t$, phương trình Black-Scholes PDE và nhiều phương trình HJB tuyến tính hóa quy về phương trình truyền nhiệt (parabolic diffusion PDE) mẫu [S83]:

$$\frac{\partial u}{\partial \tau} = \alpha \frac{\partial^2 u}{\partial x^2}, \qquad \alpha > 0$$

Rời rạc hóa trên lưới đều $x_i = i\,\Delta x$, $\tau_n = n\,\Delta \tau$ với hệ số lưới không thứ nguyên $\nu = \frac{\alpha \Delta \tau}{(\Delta x)^2}$, ta có họ **$\theta$-scheme** ($\theta \in [0, 1]$):

$$\frac{u_i^{n+1} - u_i^n}{\Delta \tau} = \alpha \left[ (1 - \theta)\frac{u_{i+1}^n - 2 u_i^n + u_{i-1}^n}{(\Delta x)^2} + \theta \frac{u_{i+1}^{n+1} - 2 u_i^{n+1} + u_{i-1}^{n+1}}{(\Delta x)^2} \right]$$

| Lược đồ | $\theta$ | Sai số cắt cụt (Truncation) | Điều kiện ổn định von Neumann | Chi phí mỗi bước thời gian |
|---|---|---|---|---|
| **Explicit FTCS** | $0$ | $O(\Delta \tau, (\Delta x)^2)$ | **Có điều kiện (CFL)**: $\nu = \frac{\alpha \Delta \tau}{(\Delta x)^2} \le 0.5$ | $O(N)$ tường minh, không giải hệ |
| **Implicit BTCS** | $1$ | $O(\Delta \tau, (\Delta x)^2)$ | **Ổn định vô điều kiện** với mọi $\nu > 0$ | $O(N)$ giải hệ 3 đường chéo (Thomas) |
| **Crank-Nicolson** | $0.5$ | **$O((\Delta \tau)^2, (\Delta x)^2)$** | **Ổn định vô điều kiện ($L^2$)** với mọi $\nu > 0$ | $O(N)$ giải hệ 3 đường chéo (Thomas) |

- **Bẫy CFL bậc hai của Explicit FTCS**: Để kiểm chứng độ chính xác, nếu bạn chia đôi bước không gian $\Delta x \to \Delta x / 2$, điều kiện $\Delta \tau \le \frac{(\Delta x)^2}{2\alpha}$ ép bạn phải giảm $\Delta \tau$ đi **$4\times$**, làm tổng chi phí tính toán tăng **$8\times$**!
  > **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**: Với hệ số khuếch tán $\alpha = 0.05$: tại $\Delta x = 0.02$, bước thời gian lớn nhất giữ ổn định là $\Delta \tau_{\max} = \frac{0.5 \times 0.02^2}{0.05} = 0.004000$. Khi tinh lưới lên $\Delta x = 0.01$, giới hạn sụp xuống $\Delta \tau_{\max} = \frac{0.5 \times 0.01^2}{0.05} = 0.001000$ ($4\times$ nhỏ hơn!).
- **Thomas Algorithm ($O(N)$)**: Ma trận hệ số của Implicit BTCS và Crank-Nicolson là **ma trận ba đường chéo chéo trội chặt** (strictly diagonally dominant: $|b_i| > |a_i| + |c_i|$), nên khử Gauss không cần chọn trục (no pivoting) chạy ổn định tuyệt đối trong đúng $O(N)$ phép tính và bộ nhớ $O(N)$.
- **Rannacher Damping cho điểm gãy Payoff**: Phân tích khuếch đại Fourier cho thấy hệ số khuếch đại của Crank-Nicolson là $G(\xi) = \frac{1 - 2\nu \sin^2(\xi/2)}{1 + 2\nu \sin^2(\xi/2)}$. Khi $\nu$ lớn và thành phần tần số cao $\xi \to \pi$ tồn tại (do điểm gãy đạo hàm tại giá thực hiện $K$ của quyền chọn call/put hoặc bước nhảy gián đoạn của digital/barrier option), $G(\pi) \to -1$: sai số không nổ tung nhưng **dao động đổi dấu liên tục** làm hỏng nặng Greeks ($\Delta, \Gamma$)! **Rannacher Damping** khắc phục hoàn toàn bằng cách chạy $2$–$4$ nửa bước **Implicit BTCS** ($G_{\text{BTCS}}(\pi) = \frac{1}{1+4\nu} \to 0$, dập tắt tức thời tần số cao) ngay sau thời điểm đáo hạn / điểm gián đoạn rồi mới chuyển sang Crank-Nicolson bậc hai.

### 6.2. Hội tụ Monte Carlo và Các kỹ thuật Giảm phương sai (Variance Reduction)

Khi số chiều tài sản $d \ge 4$, lưới PDE chịu **Curse of Dimensionality** ($O(N^d)$ điểm lưới). **Monte Carlo** ước lượng $\mu = \mathbb{E}[X]$ bằng trung bình mẫu $\hat{\mu}_N = \frac{1}{N}\sum_{i=1}^N X_i$ với sai số chuẩn $\text{SE} = \frac{\sigma}{\sqrt{N}} = O(N^{-1/2})$ **độc lập với số chiều $d$** [S83][S167]. Tuy nhiên tốc độ $N^{-1/2}$ rất chậm: muốn giảm sai số đi $10\times$ (thêm $1$ chữ số thập phân) phải tăng số quỹ đạo lên **$100\times$**. Bốn kỹ thuật giảm phương sai chủ lực giải quyết nút thắt này [S167]:

1. **Antithetic Variates (Biến đối xứng)**:
   - Với mỗi vector chuẩn $Z_i \sim \mathcal{N}(0, I)$, đánh giá cặp $(X_i, \tilde{X}_i) = (f(Z_i), f(-Z_i))$ và lấy trung bình cặp $Y_i = \frac{X_i + \tilde{X}_i}{2}$.
   - Phương sai của mỗi cặp: $\text{Var}(Y_i) = \frac{1}{2}\text{Var}(X)(1 + \rho(X, \tilde{X}))$.
   - Khi hàm payoff $f$ đơn điệu theo $Z$ (ví dụ call/put tiêu chuẩn, Asian option), $\rho < 0$ bảo đảm giảm phương sai thực sự. **Failure mode**: với payoff đối xứng không đơn điệu (như ATM straddle $|S_T - K|$), $f(Z)$ và $f(-Z)$ tương quan *dương* ($\rho > 0$), khiến Antithetic Variates **làm tăng phương sai** so với MC độc lập!

2. **Control Variates (Biến kiểm soát)**:
   - Chọn biến phụ $Y$ tương quan mạnh với $X$ nhưng có kỳ vọng giải tích $\mathbb{E}[Y]$ biết chính xác (ví dụ: dùng giá quyền chọn kiểu Âu Black-Scholes hoặc Geometric Asian option làm control cho Arithmetic Asian option).
   - Bộ ước lượng không chệch với hệ số $\beta \in \mathbb{R}$:
     $$\hat{X}_{\text{CV}} = X - \beta(Y - \mathbb{E}[Y])$$
   - Phương sai: $\text{Var}(\hat{X}_{\text{CV}}) = \text{Var}(X) - 2\beta\,\text{Cov}(X, Y) + \beta^2\,\text{Var}(Y)$. Lấy đạo hàm theo $\beta$ bằng $0$ cho hệ số tối ưu duy nhất:
     $$\beta^* = \frac{\text{Cov}(X, Y)}{\text{Var}(Y)} \implies \text{Var}(\hat{X}_{\text{CV}}^*) = \left(1 - \rho_{XY}^2\right)\text{Var}(X)$$
   - *(Thực hành: Ước lượng $\hat{\beta}$ trên một tập pilot độc lập thay vì chính mẫu định giá để tránh chệch mẫu nhỏ.)*
   > **Ví dụ số tổng hợp (Synthetic — kiểm chứng bằng Python)**:
   > - Nếu tìm được biến kiểm soát đạt hệ số tương quan $\rho_{XY} = 0.9$: tỷ lệ phương sai còn lại là $1 - 0.9^2 = 1 - 0.81 = 0.1900 \implies$ **giảm $81.00\%$ phương sai**, sai số chuẩn giảm xuống còn $\sqrt{0.19} \approx 0.4359$ ($-56.41\%$), tương đương tăng tốc tính toán gấp $\frac{1}{0.19} \approx 5.2632\times$ số quỹ đạo MC!
   > - Nếu biến kiểm soát gần khớp mạnh như Geometric Asian cho Arithmetic Asian đạt $\rho_{XY} = 0.99$: phương sai còn lại chỉ $1 - 0.99^2 = 0.0199$ (**giảm $98.01\%$ phương sai**, tương đương tăng tốc **$50.2513\times$**)!

3. **Importance Sampling (Lấy mẫu theo độ quan trọng)**:
   - Đổi độ đo xác suất từ $P$ sang phân phối đề xuất $Q$ có mật độ dày hơn ở vùng sự kiện hiếm (quyền chọn deep OTM, tổn thất đuôi danh mục tín dụng VaR/CVaR):
     $$\mathbb{E}_P[h(X)] = \mathbb{E}_Q\!\left[h(X)\,\frac{dP}{dQ}(X)\right]$$
   - Bằng cách dịch trung bình $Z \sim \mathcal{N}(\mu, I)$ sang vùng payoff khác $0$ (dùng tỷ số hợp lý $\frac{dP}{dQ} = \exp(-\mu^T Z + \frac{1}{2}\|\mu\|^2)$), ta thu được hàng nghìn mẫu đuôi thay vì gần như toàn bộ mẫu bằng $0$. **Failure mode**: chọn $Q$ có đuôi mỏng hơn $P$ làm tỷ số trọng số $\frac{dP}{dQ}$ có **phương sai vô hạn** (weight degeneracy — một mẫu đơn lẻ chi phối toàn bộ ước lượng!).

4. **Quasi-Monte Carlo (Sobol Low-Discrepancy Sequences)**:
   - Thay chuỗi giả ngẫu nhiên (PRNG) hay bị vón cục và tạo lỗ hổng bằng dãy điểm phân bố đồng đều tất định (**Low-Discrepancy Sequences** như Sobol, Halton, Niederreiter) [S167].
   - Theo bất đẳng thức **Koksma-Hlawka**, sai số tích phân bị chặn bởi tích độ lệch chuẩn hình học (star discrepancy $D_N^*$) và biến thiên Hardy-Krause $V_{\text{HK}}(f)$:
     $$\left|\frac{1}{N}\sum_{i=1}^{N} f(u_i) - \int_{[0,1]^d} f(u)\,du\right| \le V_{\text{HK}}(f)\,D_N^* = \mathcal{O}\!\left(\frac{(\log N)^d}{N}\right)$$
   - Ở số chiều hiệu dụng thấp/trung bình, QMC tiệm cận tốc độ gần $O(N^{-1})$ (nhanh vượt bậc so với $O(N^{-1/2})$). Với bài toán đa bước thời gian có $d$ lớn (ví dụ $252$ bước ngày), kết hợp **Brownian Bridge** hoặc **PCA path construction** để dồn phần lớn phương sai vào những tọa độ đầu tiên (nơi dãy Sobol đồng đều nhất), và áp dụng **Randomized QMC (Owen scrambling)** để vừa giữ hội tụ nhanh vừa khôi phục khả năng ước lượng sai số chuẩn không chệch!

---

## 7. Giả định, Trade-offs và Failure Modes trong Production Quant & AI

| Kỹ thuật | Giả định nền | Failure Mode thực tế nguy hiểm nhất | Biện pháp phòng thủ |
|---|---|---|---|
| **ADF / KPSS & Cointegration** [S155] | Cấu trúc tuyến tính bất biến theo thời gian, không có structural break | **Cointegration breakdown** (ví dụ M&A, đổi mô hình kinh doanh làm hai cổ phiếu tách rời vĩnh viễn); **look-ahead bias** khi ước lượng $\beta$ hay chuẩn hóa z-score trên toàn mẫu | Rolling/expanding out-of-sample estimation, kiểm định structural break, kết hợp hard stop-loss & time stop |
| **GARCH(1,1) & HAR-RV** [S155] | Phân phối phần dư chuẩn/Student-$t$ dừng; intraday price sạch | GARCH phản ứng chậm sau cú nhảy bất ngờ nếu $\alpha$ nhỏ; HAR-RV bị chệch tăng mạnh bởi bid-ask bounce ở tần số siêu cao | Dùng Student-$t$ innovations, kiểm tra residual diagnostics (Ljung-Box trên $z_t^2$), lọc nhiễu vi cấu trúc trước khi tính RV |
| **Kalman Filter** [S156] | Động lực tuyến tính, nhiễu Gaussian độc lập, biết trước $(Q, R)$ | Mất PSD của $P_{t|t}$ khi dùng công thức rút gọn; dùng **smoother** thay vì **filter** gây look-ahead leakage; sai tỷ số $Q/R$ gây bám nhiễu hoặc trễ pha | Bắt buộc dùng **Joseph Stabilized Form** (hoặc Square-Root KF), hiệu chỉnh $(Q, R)$ bằng MLE out-of-sample theo causal walk-forward |
| **Low-Precision (BF16/FP8)** [S165] | Dải giá trị nằm trong dynamic range và bước cập nhật vượt unit roundoff | **Swamping** trong BF16 đóng băng trọng số; tràn FP16 ở $65504$; `NaN` âm thầm lan truyền qua Attention/Softmax | FP32 master weights & accumulators, log-sum-exp trick cho Softmax, dynamic/per-block scaling cho FP8, assert finite tensors |
| **PDE & Monte Carlo** [S83][S167] | Điều kiện biên đủ xa, payoff trơn hoặc đã xử lý điểm gãy, chiều hiệu dụng phù hợp | Crank-Nicolson dao động sai Greeks quanh strike; Antithetic làm tăng phương sai trên payoff đối xứng; Importance Sampling nổ trọng số | **Rannacher damping** 2–4 bước BTCS, pilot estimation cho $\beta^*$ của Control Variate, Brownian Bridge + Scrambled Sobol QMC |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp ước lượng trạng thái ẩn bằng bộ lọc Kalman dạng Joseph.*

```mermaid
flowchart LR
    Pred["Predict (F, Q)"] --> Inn["Innovation (z - H x_hat)"]
    Inn --> Gain["Kalman Gain K"]
    Gain --> Jos["Joseph Update (PSD Safe)"]
    Jos --> Pred
```

![Hình tổng hợp ước lượng trạng thái ẩn bằng bộ lọc Kalman dạng Joseph.](../assets/figures/12_sde_ou_kalman_tracking.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`sde-kalman`)](../docs/visual-lab/index.html#sim=sde-kalman)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Thang năng lực L0–L4 và Tự kiểm tra

### Thang năng lực (Competency Ladder)

| Level | Chuẩn năng lực cốt lõi | Dấu hiệu lỗ hổng cần quay lại củng cố |
|---|---|---|
| **L0** | Phân biệt chuỗi dừng vs random walk; phân biệt correlation với cointegration; nhận diện sự khác nhau giữa FP32, FP16, BF16 | Chạy hồi quy trực tiếp hai chuỗi giá $I(1)$ thấy $R^2 = 0.95$ rồi tin là tín hiệu alpha thật |
| **L1** | Đọc được bảng ACF/PACF cho AR(1)/MA(1); tính tay phương sai dài hạn/half-life GARCH(1,1); thực hiện 1 bước Predict/Update Kalman 1D và hiểu $\epsilon_{\text{mach}}$ | Dùng giá trị tới hạn ADF chuẩn cho phần dư Engle-Granger hoặc nhầm phương sai ngày với volatility năm |
| **L2** | Phối hợp đúng ma trận quyết định ADF + KPSS; cài đặt Kalman Filter dùng **Joseph Form**; dùng thuật toán Welford & Kahan tránh hủy số; cài đặt Control Variate $\beta^*$ và kiểm chứng giảm phương sai | Dùng công thức $P = (I-KH)P$ làm ma trận mất đối xứng PSD hoặc dùng `float16` tích lũy tổng dài |
| **L3** | Triển khai Johansen/VECM đa biến và HAR-RV; xây bộ giải Crank-Nicolson + Thomas $O(N)$ + Rannacher damping; kết hợp Brownian Bridge với Scrambled Sobol QMC; thiết kế mixed-precision scaling cho BF16/FP8 | Gặp dao động Gamma quanh strike mà không nhận ra nguyên nhân tần số cao của Crank-Nicolson, hoặc để BF16 swamping xảy ra khi learning rate nhỏ |
| **L4** | Kiến trúc hóa toàn bộ pipeline nghiên cứu định lượng/AI có kiểm soát lỗi hệ thống: chọn đúng phương pháp số (PDE vs QMC vs analytic proxy) theo số chiều và ngân sách sai số, kết nối chặt chẽ thống kê thời gian với phần cứng số học | Chạy mô phỏng chậm tốn kém chỉ vì không dùng Control Variate/QMC hoặc bỏ qua rủi ro phá vỡ đồng liên kết trong production |

### Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Tại sao trong một chuỗi random walk $y_t = y_{t-1} + \epsilon_t$, trung bình mẫu $\bar{y}_T = \frac{1}{T}\sum_{t=1}^T y_t$ **không** hội tụ về hằng số $0$ khi $T \to \infty$ dù $\mathbb{E}[y_t] = 0$ với mọi $t$?
2. Nếu bạn kiểm định hai chuỗi cổ phiếu và thấy ADF trên phần dư OLS cho thống kê $t = -3.05$ (vượt ngưỡng $5\%$ là $-2.86$ của ADF thông thường nhưng chưa vượt ngưỡng MacKinnon khoảng $-3.34$), vì sao kết luận "đồng liên kết ở mức $5\%$" lại sai về mặt thống kê?
3. Giả sử ước lượng GARCH(1,1) trên một tài sản cho $\hat{\alpha} = 0.12$ và $\hat{\beta} = 0.89$ ($\hat{\alpha} + \hat{\beta} = 1.01 > 1$). Phương sai dự báo dài hạn sẽ hành xử ra sao và điều đó gợi ý vấn đề gì về mô hình hoặc chế độ dữ liệu?
4. Trong Kalman Filter 1D, hãy kiểm tra hành vi của $K_t$ ở hai giới hạn cực đoan: $R \to 0^+$ (đo đạc tuyệt đối chính xác) và $R \to +\infty$ (đo đạc hoàn toàn là nhiễu trắng). Tại sao dạng Joseph $(I - KH)P(I - KH)^T + KRK^T$ vẫn bảo đảm $P_{t|t} \ge 0$ ngay cả khi $K$ bị làm tròn sai lệch nhỏ?
5. Tại sao trong huấn luyện LLM, định dạng **BF16** lại thắng thế trước **FP16** dù có ít hơn tới $3$ bit mantissa ($7$ bit so với $10$ bit)? Và tại sao khi dùng BF16 ta vẫn cần bản sao trọng số **FP32** trong bộ tối ưu Adam?
6. Một kỹ sư định giá một quyền chọn ATM straddle (payoff $|S_T - K|$) bằng Monte Carlo và bật **Antithetic Variates** $(Z, -Z)$ nhưng thấy sai số chuẩn *tăng* lên thay vì giảm. Hãy giải thích cơ chế toán học đứng sau hiện tượng này và đề xuất phương pháp giảm phương sai thay thế hiệu quả hơn.

---

## 9. Từ khóa tìm kiếm và Lộ trình tiếp theo

**Search Keywords**: `strict vs weak stationarity random walk unit root`, `ADF vs KPSS complementary stationarity testing`, `ACF PACF Yule Walker ARMA invertibility`, `spurious regression Granger Newbold Engle Granger MacKinnon critical values`, `Johansen cointegration trace max eigenvalue VECM`, `GARCH 1 1 persistence unconditional variance half life`, `Corsi HAR-RV realized volatility microstructure noise`, `state space model Kalman filter Kalman gain Joseph stabilized form PSD`, `IEEE 754 FP64 FP32 FP16 BF16 FP8 E4M3 E5M2 machine epsilon`, `catastrophic cancellation Welford variance Kahan summation BF16 swamping`, `explicit FTCS CFL stability implicit BTCS Crank Nicolson Thomas algorithm Rannacher damping`, `Monte Carlo antithetic control variates importance sampling Sobol Quasi Monte Carlo Koksma Hlawka`.

**Đọc tiếp và luyện tập**:
- Ôn lại mạch liên tục Stochastic Calculus & Control tại [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]] và khung tổng thể tại [[201 - Core Math for Quant and AI Hub]].
- Ứng dụng trực tiếp chuỗi thời gian không leakage vào nghiên cứu alpha tại [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]] và định giá phái sinh số tại [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].
- Nối phần số học dấu phẩy động BF16/FP8 xuống phần cứng GPU & lượng tử hóa LLM tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] và [[234 - Quantization Speculative Decoding and Constrained Generation]].
- Luyện bài tập, phỏng vấn chuyên sâu và dự án zero-library tại [[252 - Math Quant Distributed and Inference Practice Problems]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]] và [[253 - Master Zero-Library and Systems Project Briefs]].
