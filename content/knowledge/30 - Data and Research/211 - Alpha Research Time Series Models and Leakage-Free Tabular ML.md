---
title: 211 - Alpha Research Time Series Models and Leakage-Free Tabular ML
tags: [quant/alpha, time-series, kalman-filter, gbdt, leakage-defense, tabular-ml]
aliases: [Alpha Research Time Series and Tabular ML, Group A Quant Algorithms]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Nghiên cứu Alpha: Mô hình Chuỗi Thời gian và Tabular ML Chống Rò rỉ (Group A)

## Tiên quyết, cấp độ và phạm vi nguồn

- **Tiên quyết:** Đọc tổng đồ tại [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Blueprint Hub]], đại số tuyến tính và phân rã ma trận ([[202 - Linear Algebra and Matrix Calculus for Quant and AI|202]]), thống kê ứng dụng và kiểm định đa giả thuyết ([[204 - Applied Statistics Multiple Testing and ML Theory|204]]), tối ưu hóa bậc hai ([[206 - Convex and Non-Convex Optimization for Finance and Deep Learning|206]]), chuỗi thời gian căn bản ([[208 - Time Series Analysis and Numerical Methods|208]]), và cơ chế thanh hoạt động tại [[47 - Alternative Bars Tick Volume Dollar Imbalance|47 - Alternative Bars]].
- **Nguồn đã đăng ký tại [[140 - Verified Source Register|140]]:** Nền tảng mô hình hóa chuỗi thời gian, tính dừng và sai phân ARIMA [S155]; Bộ lọc Kalman và suy luận Bayes trạng thái ẩn [S156]; Kiến trúc GBDT bậc hai XGBoost [S158]; Khung giải thích SHAP theo giá trị Shapley [S159]; Các phương pháp nghiên cứu định lượng tài chính hiện đại gồm Fractional Differentiation, Triple-Barrier, Purged/Embargoed CV và phân tích tầm quan trọng đặc trưng [S160]. Các mô hình bổ trợ như HAR-RV (Corsi) hoặc LightGBM/CatBoost được trình bày như tổng hợp kỹ thuật chuẩn ngành, tách biệt với tuyên bố trích dẫn trực tiếp.
- **Lưu ý bằng chứng:** Mọi ví dụ số học dưới đây là **dữ liệu tổng hợp (synthetic worked examples)** đã kiểm tra bằng Python để minh họa cơ chế toán học, không phải tín hiệu giao dịch thực nghiệm hay bằng chứng sinh lời.

---

## 1. Bộ lọc Kalman cho Tỷ lệ Phòng hộ Động (Kalman Filter for Dynamic Hedge Ratio)

Trong giao dịch cặp (pairs trading), hồi quy OLS tĩnh giả định tỷ lệ phòng hộ $\beta$ bất biến theo thời gian. Khi cấu trúc kinh tế hoặc hệ số nhạy yếu tố (factor exposure) của hai tài sản dịch chuyển dần, OLS tĩnh hoặc cửa sổ trượt (rolling OLS) đều có nhược điểm: cửa sổ dài phản ứng chậm (lag), cửa sổ ngắn bị nhiễu và nhạy với điểm rời khỏi cửa sổ (edge drop-off effect). Bộ lọc Kalman (Kalman Filter) giải quyết bài toán này trong khung không gian trạng thái tuyến tính–Gauss (linear-Gaussian state-space model) bằng cập nhật Bayes đệ quy [S156].

### 1.1. Mô hình không gian trạng thái

Đặt vector trạng thái ẩn ở bước $t$ là hệ số chặn và tỷ lệ phòng hộ động:

$$\theta_t = \begin{bmatrix} \alpha_t \\ \beta_t \end{bmatrix} \in \mathbb{R}^2$$

Phương trình chuyển trạng thái (state transition — bước đi ngẫu nhiên có nhiễu quá trình $Q$) và phương trình quan sát (observation equation — với $H_t = [1, x_t]$):

$$\theta_t = \theta_{t-1} + \omega_t, \qquad \omega_t \sim \mathcal{N}(0, Q)$$

$$y_t = H_t \theta_t + \epsilon_t = \alpha_t + \beta_t x_t + \epsilon_t, \qquad \epsilon_t \sim \mathcal{N}(0, R)$$

Trong đó $Q \in \mathbb{R}^{2 \times 2}$ (đối xứng nửa xác định dương) là hiệp phương sai nhiễu quá trình (process noise covariance), còn $R > 0$ là phương sai nhiễu quan sát (measurement noise variance) [S156].

### 1.2. Chu trình Dự báo – Cập nhật (Predict–Update)

Tại thời điểm $t$, từ ước lượng hậu nghiệm trước đó $(\hat{\theta}_{t-1|t-1}, P_{t-1|t-1})$:

1. **Bước Dự báo (Predict):**
   $$\hat{\theta}_{t|t-1} = \hat{\theta}_{t-1|t-1}, \qquad P_{t|t-1} = P_{t-1|t-1} + Q$$
2. **Sai số đổi mới (Innovation / Prediction Residual) và phương sai đổi mới:**
   $$e_t = y_t - H_t \hat{\theta}_{t|t-1}, \qquad S_t = H_t P_{t|t-1} H_t^T + R$$
   Lưu ý cực kỳ quan trọng trong nghiên cứu alpha: $e_t$ chính là tín hiệu spread trực tuyến không rò rỉ tương lai, còn $z_t = e_t / \sqrt{S_t}$ là điểm chuẩn hóa (innovation z-score) đã tự động điều chỉnh theo độ bất định hiện hành của tham số $\beta_t$.
3. **Hệ số khuếch đại Kalman (Kalman Gain) và Bước Cập nhật (Update):**
   $$K_t = P_{t|t-1} H_t^T S_t^{-1}$$
   $$\hat{\theta}_{t|t} = \hat{\theta}_{t|t-1} + K_t e_t$$
   $$P_{t|t} = (I - K_t H_t) P_{t|t-1}$$
   *(Trong cài đặt số học sản xuất, dùng dạng Joseph $P_{t|t} = (I - K_t H_t) P_{t|t-1} (I - K_t H_t)^T + K_t R K_t^T$ để bảo toàn tính đối xứng và xác định dương trước sai số làm tròn dấu phẩy động [S156].)*

### 1.3. Cơ chế tinh chỉnh tỷ số $Q/R$: Theo dõi thích nghi vs Chạy theo nhiễu

Hành vi của bộ lọc phụ thuộc quyết định vào **tỷ số $Q/R$** (tín hiệu-trên-nhiễu của tốc độ trôi tham số) chứ không chỉ giá trị tuyệt đối của $Q$ hay $R$:

- **$Q/R$ quá nhỏ ($Q \to 0$):** $P_{t|t}$ co nhanh về $0$, $K_t \to 0$. Bộ lọc hội tụ về OLS đệ quy (Recursive Least Squares), trở nên "điếc" trước dịch chuyển cấu trúc mới (structural break).
- **$Q/R$ quá lớn:** $K_t$ lớn liên tục; bộ lọc hấp thụ ngay cả nhiễu nhất thời $\epsilon_t$ vào $\hat{\beta}_t$ (noise chasing). Hậu quả chết người trong pairs trading: khi spread thật sự giãn ra do sai lệch định giá tạm thời (cơ hội mean-reversion), bộ lọc lại điều chỉnh $\hat{\beta}_t$ chạy theo giá để ép $e_t \to 0$, tự triệt tiêu tín hiệu alpha!
- **Hiệu chỉnh thực dụng:** Ước lượng $(Q, R)$ bằng Maximum Likelihood trên chuỗi đổi mới $\ell(Q, R) = -\frac{1}{2} \sum_t (\ln S_t + e_t^2 / S_t)$ chỉ trong tập huấn luyện, hoặc cố định $Q = \frac{\delta}{1 - \delta} P_{t-1|t-1}$ (hệ số chiết khấu forgetting factor $\delta \in [10^{-5}, 10^{-3}]$).

### 1.4. Ví dụ tính toán tổng hợp 1 bước (Python-verified)

Giả sử (dữ liệu tổng hợp) trạng thái hậu nghiệm bước $t-1$ là $\hat{\theta}_{t-1|t-1} = [0.0, 1.50]^T$, $P_{t-1|t-1} = \text{diag}(0.01, 0.04)$, nhiễu quá trình $Q = \text{diag}(0.001, 0.004)$, nhiễu quan sát $R = 0.25$. Tại bước $t$, ta quan sát $x_t = 2.0$ (tức $H_t = [1.0, 2.0]$) và $y_t = 3.60$:

1. Dự báo hiệp phương sai: $P_{t|t-1} = \text{diag}(0.011, 0.044)$.
2. Giá trị dự báo và đổi mới: $\hat{y}_{t|t-1} = 1.0 \cdot 0.0 + 2.0 \cdot 1.50 = 3.0000 \implies e_t = 3.60 - 3.0000 = 0.6000$.
3. Phương sai đổi mới: $S_t = 1.0^2(0.011) + 2.0^2(0.044) + 0.25 = 0.011 + 0.176 + 0.25 = 0.4370$.
4. Hệ số Kalman:
   $$K_t = \frac{1}{0.4370} \begin{bmatrix} 0.011 \cdot 1.0 \\ 0.044 \cdot 2.0 \end{bmatrix} = \begin{bmatrix} 0.025172 \\ 0.201373 \end{bmatrix}$$
5. Cập nhật trạng thái:
   $$\hat{\theta}_{t|t} = \begin{bmatrix} 0.0 \\ 1.50 \end{bmatrix} + \begin{bmatrix} 0.025172 \\ 0.201373 \end{bmatrix} (0.6000) = \begin{bmatrix} 0.015103 \\ 1.620824 \end{bmatrix}$$
6. Cập nhật hiệp phương sai:
   $$P_{t|t} = \begin{bmatrix} 0.010723 & -0.002215 \\ -0.002215 & 0.026279 \end{bmatrix}$$

Chú ý hai hiện tượng tự nhiên: phương sai của $\beta_t$ giảm mạnh từ $0.044$ xuống $0.026279$ vì $x_t = 2.0$ cung cấp đòn bẩy thông tin gấp 4 lần cho độ dốc so với hệ số chặn, đồng thời xuất hiện hiệp phương sai âm $-0.002215$ giữa $\alpha_t$ và $\beta_t$ do phép chiếu chung lên đường thẳng $y_t = \alpha + 2\beta$.

---

## 2. Đồng tích hợp (Cointegration), Pairs Trading và Chu kỳ bán rã Ornstein–Uhlenbeck

### 2.1. Tương quan ≠ Đồng tích hợp

Hai chuỗi giá không dừng bậc một $I(1)$, ví dụ $X_t, Y_t$, có thể có tương quan tỷ suất sinh lợi ngày rất cao ($\rho(\Delta X, \Delta Y) = 0.90$) nhưng mức giá của chúng vẫn phân kỳ vô hạn theo thời gian (hai bước đi ngẫu nhiên cùng hướng nhưng có trôi lệch nhỏ). Ngược lại, $X_t$ và $Y_t$ được gọi là **đồng tích hợp (cointegrated)** nếu tồn tại tổ hợp tuyến tính khác không $S_t = Y_t - \beta X_t - \alpha$ là một chuỗi **dừng $I(0)$** [S155].

### 2.2. Kiểm định Engle–Granger vs Kiểm định Johansen

| Tiêu chí | Engle–Granger (2 bước) | Johansen (Trace & Max-Eigenvalue trên VECM) |
| :--- | :--- | :--- |
| **Cơ chế** | Bước 1: OLS $Y_t = \alpha + \beta X_t + u_t$. Bước 2: chạy kiểm định nghiệm đơn vị ADF trên phần dư $\hat{u}_t$. | Ước lượng mô hình Vector Error Correction $\Delta \mathbf{Z}_t = \Pi \mathbf{Z}_{t-1} + \sum_{i=1}^{p-1} \Gamma_i \Delta \mathbf{Z}_{t-i} + \varepsilon_t$; kiểm định hạng $\text{rank}(\Pi) = r$. |
| **Số lượng tài sản** | Chỉ tối ưu cho cặp ($k = 2$). | Xử lý đồng thời rổ $k \ge 2$ tài sản và tìm toàn bộ $r$ vector đồng tích hợp độc lập. |
| **Tính bất biến theo thứ tự biến** | **Không bất biến:** hồi quy $Y$ lên $X$ cho $\hat{\beta}_{Y|X} \neq 1/\hat{\beta}_{X|Y}$ trong mẫu hữu hạn. | **Bất biến theo thứ tự** vì ước lượng đồng thời bằng Maximum Likelihood trên không gian $\mathbf{Z}_t$. |
| **Bẫy thống kê bắt buộc nhớ** | **Không bao giờ dùng giá trị tới hạn ADF chuẩn (Dickey–Fuller)!** Vì $\hat{\beta}$ đã được chọn để cực tiểu hóa phương sai phần dư $\hat{u}_t$, thống kê ADF bị đẩy về phía âm hơn; phải dùng bảng giá trị tới hạn Engle–Granger / MacKinnon chặt hơn. | Nhạy với số độ trễ $p$ của VECM và giả định sai số chuẩn đa biến; dễ ước lượng quá nhiều vector đồng tích hợp giả khi $k$ lớn so với chiều dài mẫu $T$. |

### 2.3. Chu kỳ bán rã Ornstein–Uhlenbeck (Half-Life of Mean Reversion)

Giả sử spread dừng $S_t$ tuân theo quá trình Ornstein–Uhlenbeck (OU) thời gian liên tục:

$$dS_t = \theta (\mu - S_t)\,dt + \sigma\,dW_t, \qquad \theta > 0$$

Nghiệm chính xác trên lưới rời rạc bước $\Delta t$ là một quá trình AR(1):

$$S_t - \mu = \phi (S_{t-1} - \mu) + \varepsilon_t, \qquad \phi = e^{-\theta \Delta t} \in (0, 1)$$

Kỳ vọng có điều kiện tại thời điểm $t + h$ là $\mathbb{E}[S_{t+h} - \mu \mid S_t] = (S_t - \mu) e^{-\theta h} = (S_t - \mu) \phi^{h/\Delta t}$. **Chu kỳ bán rã $t_{1/2}$** — thời gian kỳ vọng để độ lệch spread thu hẹp còn đúng một nửa — thỏa mãn $e^{-\theta t_{1/2}} = \frac{1}{2}$:

$$t_{1/2} = \frac{\ln 2}{\theta} = -\frac{\ln 2}{\ln \phi} \cdot \Delta t$$

Khi ước lượng hồi quy sai phân $\Delta S_t = \lambda S_{t-1} + c + \varepsilon_t$ (với $\lambda = \phi - 1 < 0$), cần cẩn trọng: xấp xỉ tuyến tính $-\ln(2)/\lambda$ chỉ chính xác khi $|\lambda| \ll 1$; công thức chính xác trên dữ liệu rời rạc luôn là $t_{1/2} = -\frac{\ln 2}{\ln(1 + \lambda)} \Delta t$ (yêu cầu $-1 < \lambda < 0$, tức $0 < \phi < 1$).

#### Ví dụ tính toán tổng hợp (Python-verified, $\Delta t = 1$ ngày)

- **Cặp A (hồi quy nhanh):** $\phi = 0.90 \implies \theta = -\ln(0.90) = 0.105361\text{ ngày}^{-1} \implies t_{1/2} = -\frac{\ln 2}{\ln 0.90} = \mathbf{6.5788\text{ ngày}}$. Trong một năm giao dịch (~252 ngày), cặp có hàng chục chu kỳ khép kín độc lập về mặt thống kê.
- **Cặp B (gần nghiệm đơn vị):** $\phi = 0.99 \implies \theta = -\ln(0.99) = 0.010050\text{ ngày}^{-1} \implies t_{1/2} = -\frac{\ln 2}{\ln 0.99} = \mathbf{68.9676\text{ ngày}}$.

#### Tại sao cặp có $t_{1/2} > \text{holding horizon}$ hoặc spread không dừng lại gây cháy danh mục?

1. **Vòng quay vốn chết và chi phí tài trợ (Carry & Borrow Drag):** Nếu $t_{1/2} = 69$ ngày nhưng giới hạn giữ vị thế là 10 ngày hoặc phí vay cổ phiếu bán khống (short borrow fee) tích lũy hàng ngày, phần lớn kỳ vọng hồi quy chưa kịp hiện thực hóa trước khi vị thế bị buộc đóng hoặc bị chi phí tài trợ ăn mòn.
2. **Rủi ro trôi chế độ vượt tốc độ hồi quy (Regime Drift vs Mean Reversion):** Với $\phi \approx 0.99$, lực kéo hồi quy yếu đến mức một cú sốc cơ bản (M&A, thay đổi biên lợi nhuận, phá sản một nhánh) làm dịch chuyển vĩnh viễn cân bằng $\mu$ trước khi spread kịp quay lại.
3. **Bẫy hồi quy biên (Unit-Root Blowup):** Nếu quá trình thực chất là $I(1)$ ($\phi = 1$, không dừng), phương sai spread tăng tuyến tính theo thời gian $\text{Var}(S_t) \propto t$. Việc "nhồi lệnh trung bình giá" (doubling down) theo ngưỡng z-score trên một chuỗi không dừng là hành vi bán quyền chọn đuôi vô hạn không có trần lỗ.

---

## 3. Dự báo Biến động (Volatility Forecasting): GARCH(1,1) vs HAR-RV

Dự báo phương sai có điều kiện $\sigma_t^2$ phục vụ trực tiếp cho định cỡ vị thế theo biến động (volatility targeting), định giá quyền chọn ([[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing|213]]) và thiết lập rào cản Triple-Barrier. Nền tảng chuỗi thời gian động và chẩn đoán phần dư chuẩn hóa tuân theo nguyên lý chung trong [S155].

### 3.1. GARCH(1,1) trên chuỗi tỷ suất sinh lợi đóng cửa (Daily Returns)

Với $r_t = \mu_t + \epsilon_t$, $\epsilon_t = \sigma_t z_t$, $z_t \stackrel{\text{i.i.d.}}{\sim} (0, 1)$:

$$\sigma_t^2 = \omega + \alpha \epsilon_{t-1}^2 + \beta \sigma_{t-1}^2, \qquad \omega > 0,\ \alpha \ge 0,\ \beta \ge 0$$

- **Điều kiện dừng hiệp phương sai:** $\alpha + \beta < 1$, khi đó phương sai dài hạn vô điều kiện là $\bar{\sigma}^2 = \frac{\omega}{1 - \alpha - \beta}$.
- **Hạn chế cấu trúc:** (i) Chỉ dùng một điểm giá đóng cửa mỗi ngày nên bỏ phí toàn bộ thông tin biến động trong ngày (intraday path) — nếu giá biến động dữ dội 5% trong phiên rồi đóng cửa gần tham chiếu, $\epsilon_{t-1}^2 \approx 0$ khiến GARCH mù trước cú sốc; (ii) suy giảm tương quan tự thân theo hàm mũ $(\alpha+\beta)^k$, khó mô tả trí nhớ dài hạn (long memory) của biến động thực tế; (iii) phản ứng đối xứng với cú sốc dương và âm trừ khi mở rộng sang GJR-GARCH hoặc EGARCH (leverage effect).

### 3.2. HAR-RV (Heterogeneous Autoregressive Realized Volatility)

Mô hình HAR-RV (Corsi, 2009) thay bình phương tỷ suất sinh lợi ngày bằng **Realized Volatility (RV)** tính từ dữ liệu tần suất cao trong ngày (ví dụ lưới 5 phút để cân bằng sai số lấy mẫu và nhiễu vi cấu trúc bid-ask bounce):

$$RV_t^{(d)} = \sqrt{\sum_{j=1}^{M} r_{t,j}^2}$$

Dựa trên giả thuyết thị trường dị thể (tồn tại đồng thời nhóm giao dịch trong ngày, theo tuần và tổ chức theo tháng), HAR-RV hồi quy tuyến tính $RV$ ngày kế tiếp trên ba thành phần đa thang thời gian:

$$RV_{t+1}^{(d)} = c + \beta^{(d)} RV_t^{(d)} + \beta^{(w)} RV_t^{(w)} + \beta^{(m)} RV_t^{(m)} + \eta_{t+1}$$

trong đó $RV_t^{(w)} = \frac{1}{5}\sum_{i=0}^{4} RV_{t-i}^{(d)}$ (trung bình 5 ngày) và $RV_t^{(m)} = \frac{1}{22}\sum_{i=0}^{21} RV_{t-i}^{(d)}$ (trung bình 22 ngày). Thường ước lượng trên $\ln(RV)$ để bảo đảm dự báo luôn dương và giảm dị phương sai đuôi.

| Khía cạnh | GARCH(1,1) | HAR-RV |
| :--- | :--- | :--- |
| **Nguồn thông tin** | Tỷ suất sinh lợi đóng cửa tần suất thấp | Dữ liệu intraday tần suất cao ($RV_t$) |
| **Cấu trúc trí nhớ** | Suy giảm hàm mũ đơn thang | Xấp xỉ trí nhớ dài hạn nhờ chồng lấn 3 thang ngày/tuần/tháng |
| **Ước lượng** | Phi tuyến (QMLE), dễ kẹt cực tiểu địa phương khi $\alpha+\beta \approx 1$ | OLS tuyến tính đơn giản (hoặc WLS/Ridge), ổn định số học cao |
| **Rủi ro dữ liệu** | Bỏ sót nhảy giá trong ngày | Nhạy với nhiễu vi cấu trúc nếu lưới intraday quá dày (< 1 phút) hoặc thiếu dữ liệu nhảy giá (cần tách thành phần Jump / Bipower Variation) |

---

## 4. Vi phân Phân số (Fractional Differentiation — FFD): Giải bài toán Đánh đổi Tính dừng vs Trí nhớ

Một nghịch lý kinh điển trong học máy tài chính: hầu hết mô hình thống kê và ML giả định chuỗi đặc trưng có tính dừng (stationary) [S155], nhưng chuỗi giá gốc ($d = 0$) không dừng, còn chuỗi sai phân bậc một $r_t = \Delta P_t = (1 - B)P_t$ ($d = 1$) tuy dừng nhưng lại **xóa sạch trí nhớ dài hạn** về mức giá tích lũy [S160]. Nếu mô hình chỉ nhìn thấy $r_t$, nó không thể phân biệt một cổ phiếu đang hồi phục sau khi giảm 60% với một cổ phiếu đang ở đỉnh lịch sử.

### 4.1. Khai triển nhị thức và Toán tử trễ $B$

Định nghĩa toán tử lùi (backshift operator) $B X_t = X_{t-1}$. Với bậc vi phân thực $d \in (0, 1)$, phép vi phân phân số được định nghĩa qua chuỗi nhị thức [S160]:

$$\tilde{X}_t = (1 - B)^d X_t = \sum_{k=0}^{\infty} \omega_k X_{t-k}$$

với công thức truy hồi trọng số chính xác:

$$\omega_0 = 1, \qquad \omega_k = -\omega_{k-1} \frac{d - k + 1}{k} \quad (k \ge 1)$$

- Khi $d = 0$: $\omega_0 = 1$, $\omega_k = 0\ (\forall k \ge 1)$ → giữ toàn bộ trí nhớ nhưng không dừng.
- Khi $d = 1$: $\omega_0 = 1, \omega_1 = -1$, $\omega_k = 0\ (\forall k \ge 2)$ → dừng nhưng mất trí nhớ về mức giá.
- Khi $d \in (0, 1)$: các trọng số $\omega_k$ mang dấu âm với $k \ge 1$ và tắt chậm theo luật lũy thừa $O(k^{-d-1})$, tạo ra bộ lọc trừ đi một phần trung bình quá khứ vừa đủ để đạt tính dừng (vượt kiểm định ADF ở mức ý nghĩa chọn trước, ví dụ $p < 0.05$) trong khi vẫn giữ tương quan cao với chuỗi gốc $X_t$ [S160].

### 4.2. Cửa sổ độ rộng cố định (Fixed-Width Window FracDiff — FFD)

Trong thực tế, chuỗi có độ dài hữu hạn. Nếu dùng cửa sổ mở rộng (expanding window) và cắt theo khối lượng trọng số bị mất, độ rộng cửa sổ thay đổi theo thời gian $t$ sẽ gây ra trôi phân phối phi dừng ngay trong đặc trưng (drift). Phương pháp **FFD** cố định một ngưỡng cắt $\tau > 0$ (ví dụ $\tau = 10^{-4}$ hoặc $10^{-5}$), tìm chỉ số $L$ lớn nhất sao cho $|\omega_L| \ge \tau$, rồi bỏ mọi $k > L$:

$$\tilde{X}_t^{\text{FFD}} = \sum_{k=0}^{L} \omega_k X_{t-k}$$

Nhược điểm cần chấp nhận: mất $L$ quan sát đầu tiên (burn-in window) và cần chọn bậc tối thiểu $d^*$ trên tập huấn luyện (không được quét $d^*$ bằng kiểm định ADF trên toàn bộ cả tập test vì đó là một dạng rò rỉ siêu tham số).

### 4.3. Ví dụ tính toán trọng số FFD cho $d = 0.4$ (Python-verified)

Áp dụng $\omega_k = -\omega_{k-1} \frac{0.4 - k + 1}{k}$:

- $k = 0$: $\omega_0 = \mathbf{1.0}$
- $k = 1$: $\omega_1 = -1.0 \cdot \frac{0.4}{1} = \mathbf{-0.4}$
- $k = 2$: $\omega_2 = -(-0.4) \cdot \frac{-0.6}{2} = \mathbf{-0.12}$
- $k = 3$: $\omega_3 = -(-0.12) \cdot \frac{-1.6}{3} = \mathbf{-0.064}$
- $k = 4$: $\omega_4 = -(-0.064) \cdot \frac{-2.6}{4} = \mathbf{-0.0416}$
- $k = 5$: $\omega_5 = -(-0.0416) \cdot \frac{-3.6}{5} = \mathbf{-0.029952}$

Tổng 5 trọng số đầu tiên $\sum_{k=0}^{4} \omega_k = 0.3744$ (và tới $k=5$ là $0.344448$), giảm dần rất chậm về $0$ thay vì nhảy lập tức về $0$ như sai phân bậc một ($1 + (-1) = 0$). Nếu đặt ngưỡng cắt minh họa $\tau = 0.05$, cửa sổ FFD dừng tại $L = 3$ ($\omega_0 \dots \omega_3$); còn với $\tau = 0.03$, cửa sổ kéo tới $L = 4$.

---

## 5. Tabular ML bậc hai (GBDT) và Phòng thủ Rò rỉ trong Tài chính

### 5.1. Khai triển Taylor bậc hai của XGBoost: Dẫn xuất Trọng số Lá và Split Gain

Xét mô hình cây tăng cường cộng tính (additive tree boosting) ở vòng lặp $t$: $\hat{y}_i^{(t)} = \hat{y}_i^{(t-1)} + f_t(x_i)$. Với hàm mất mát lồi khả vi bậc hai $l(y_i, \hat{y}_i)$ và thành phần điều chuẩn cấu trúc cây $\Omega(f_t) = \gamma T + \frac{1}{2}\lambda \sum_{j=1}^T w_j^2$ ($T$ là số lá, $w_j$ là điểm dự báo ở lá $j$), hàm mục tiêu được xấp xỉ bậc hai theo Taylor quanh $\hat{y}_i^{(t-1)}$ [S158]:

$$\tilde{\mathcal{L}}^{(t)} = \sum_{i=1}^n \left[ g_i f_t(x_i) + \frac{1}{2} h_i f_t(x_i)^2 \right] + \gamma T + \frac{1}{2}\lambda \sum_{j=1}^T w_j^2$$

trong đó $g_i = \partial_{\hat{y}^{(t-1)}} l(y_i, \hat{y}^{(t-1)})$ là gradient bậc nhất và $h_i = \partial^2_{\hat{y}^{(t-1)}} l(y_i, \hat{y}^{(t-1)}) > 0$ là Hessian bậc hai. Gom các mẫu thuộc tập chỉ số $I_j$ của lá $j$, đặt $G_j = \sum_{i \in I_j} g_i$ và $H_j = \sum_{i \in I_j} h_i$:

$$\tilde{\mathcal{L}}^{(t)} = \sum_{j=1}^T \left[ G_j w_j + \frac{1}{2} (H_j + \lambda) w_j^2 \right] + \gamma T$$

Vì từng số hạng theo $w_j$ là hàm bậc hai lồi chặt ($H_j + \lambda > 0$), đặt đạo hàm theo $w_j$ bằng $0$ cho ngay **trọng số lá tối ưu dạng đóng** và **giá trị hàm mục tiêu tối ưu** [S158]:

$$w_j^* = -\frac{G_j}{H_j + \lambda}, \qquad \tilde{\mathcal{L}}^{(t)}(q) = -\frac{1}{2} \sum_{j=1}^T \frac{G_j^2}{H_j + \lambda} + \gamma T$$

Khi xem xét chia một nút cha $(G_L + G_R, H_L + H_R)$ thành hai nhánh trái $(G_L, H_L)$ và phải $(G_R, H_R)$, số lá tăng thêm 1 nên độ giảm mất mát ròng (**Split Gain**) là [S158]:

$$\text{Gain} = \frac{1}{2} \left[ \frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda} \right] - \gamma$$

Nhánh chia chỉ được chấp nhận khi $\text{Gain} > 0$. Vai trò của hai siêu tham số điều chuẩn mang ý nghĩa hình học rõ rệt: $\lambda$ thu nhỏ (shrink) trọng số lá như một bước Newton được giảm chấn (damped Newton step), đặc biệt hữu ích khi $H_j$ nhỏ (ít mẫu ở lá); còn $\gamma$ đặt ngưỡng cải thiện tối thiểu để thêm một lá mới (tương đương cắt tỉa hậu kỳ — post-pruning).

#### Ví dụ tính toán XGBoost Split Gain tổng hợp (Python-verified)

Giả sử tại một nút ứng viên ta có nhánh trái $G_L = -10.0, H_L = 5.0$, nhánh phải $G_R = 6.0, H_R = 4.0$, với $\lambda = 1.0, \gamma = 2.0$:

- Tổng tại nút cha: $G = G_L + G_R = -4.0$, $H = H_L + H_R = 9.0$.
- Trọng số lá tối ưu:
  - $w_P^* = -\frac{-4.0}{9.0 + 1.0} = \mathbf{0.400000}$
  - $w_L^* = -\frac{-10.0}{5.0 + 1.0} = \mathbf{1.666667}$
  - $w_R^* = -\frac{6.0}{4.0 + 1.0} = \mathbf{-1.200000}$
- Giá trị Gain chính xác:
  $$\text{Gain} = \frac{1}{2} \left[ \frac{(-10.0)^2}{6.0} + \frac{6.0^2}{5.0} - \frac{(-4.0)^2}{10.0} \right] - 2.0 = \frac{1}{2} \left[ 16.666667 + 7.200000 - 1.600000 \right] - 2.0 = 11.133333 - 2.0 = \mathbf{9.133333}$$

Vì $\text{Gain} = 9.133333 > 0$, phép tách được chấp nhận.

### 5.2. So sánh kiến trúc XGBoost vs LightGBM vs CatBoost trên dữ liệu tài chính

| Thuật toán | Chiến lược mọc cây & tìm ngưỡng | Điểm mạnh trên Tabular Alpha | Rủi ro & lưu ý thực chiến |
| :--- | :--- | :--- | :--- |
| **XGBoost** [S158] | Depth-wise (mặc định) hoặc Lossguide; hỗ trợ exact, weighted quantile sketch và histogram (`hist`). | Xử lý tự động giá trị thiếu bằng default direction học từ Gain; kiểm soát độ sâu đồng đều, dễ suy luận. | Tốn bộ nhớ hơn với tập đặc trưng cực lớn nếu dùng `exact`; nhạy với nhiễu nếu `max_depth` lớn và `min_child_weight` (ngưỡng $\sum h_i$) quá thấp. |
| **LightGBM** | Leaf-wise (chia lá có Gain lớn nhất); dùng GOSS (lấy mẫu theo gradient lớn) và EFB (gom đặc trưng thưa). | Tốc độ huấn luyện rất nhanh trên hàng chục triệu thanh tick/bar. | **Rất dễ overfit** trên dữ liệu tài chính có tỷ số tín hiệu/nhiễu (SNR) thấp nếu không giới hạn chặt `num_leaves`, `min_data_in_leaf` và `max_depth`. |
| **CatBoost** | Oblivious (symmetric) trees — mọi nút cùng độ sâu dùng chung một điều kiện chia; Ordered Boosting. | Cây đối xứng hoạt động như bảng tra cứu toàn cục, có tính điều chuẩn tự nhiên mạnh trước nhiễu; giảm prediction shift / target leakage với biến phân loại (ví dụ mã ngành, sàn). | Độ biểu đạt cục bộ kém linh hoạt hơn cây bất đối xứng khi ranh giới quyết định phức tạp nhưng sạch nhiễu. |

---

## 6. Gán nhãn Triple-Barrier, Meta-Labeling, Purged/Embargoed CV và Giải thích Đặc trưng

Trong dữ liệu tài chính, nguyên nhân phổ biến nhất khiến mô hình GBDT đạt Sharpe backtest 4.0 nhưng lỗ ngay ngày đầu chạy thật không phải do mô hình yếu, mà do **thiết kế nhãn và quy trình kiểm định chéo bị rò rỉ**.

### 6.1. Triple-Barrier Labeling & Meta-Labeling

Thay vì gán nhãn bằng tỷ suất sinh lợi cố định theo thời gian (fixed-time horizon) — vốn bỏ qua đường đi giá (path dependence) và coi mức biến động 1% ở môi trường yên tĩnh giống hệt 1% ở giữa khủng hoảng — phương pháp **Triple-Barrier** đặt ba rào cản quanh thời điểm vào lệnh $t_0$ [S160]:

1. **Rào trên (Upper Profit-Take Barrier):** $P_{t_0} \cdot (1 + k_{\text{up}} \sigma_{t_0})$, kích hoạt nhãn $+1$.
2. **Rào dưới (Lower Stop-Loss Barrier):** $P_{t_0} \cdot (1 - k_{\text{dn}} \sigma_{t_0})$, kích hoạt nhãn $-1$.
3. **Rào dọc (Vertical Expiry Barrier):** Thời điểm đáo hạn $t_0 + \Delta T_{\max}$, kích hoạt nhãn $0$ (hoặc theo dấu tỷ suất sinh lợi tại thời điểm hết hạn).

Trong đó $\sigma_{t_0}$ là độ biến động ước lượng tại thời điểm $t_0$ (tính hoàn toàn từ quá khứ, ví dụ EWMA volatility hoặc dự báo HAR-RV/GARCH).

**Meta-Labeling** tách rời hai quyết định có cấu trúc thống kê khác nhau [S160]:
- **Mô hình chính (Primary Model):** Chỉ quyết định **hướng giao dịch** (side $\in \{-1, +1\}$), có thể là một quy tắc kinh tế/định lượng đơn giản có độ phủ cao (high recall) nhưng độ chính xác trung bình (low precision), ví dụ tín hiệu phá ngưỡng z-score Kalman.
- **Mô hình phụ (Meta-Model — thường là GBDT phân loại nhị phân):** Nhận các đặc trưng bối cảnh (chế độ biến động, thanh khoản, độ tin cậy tín hiệu) để dự đoán xác suất $p \in [0, 1]$ xem tín hiệu từ mô hình chính có thắng hay không (nhãn $\in \{0, 1\}$). Xác suất $p$ sau đó được dùng để **lọc nhiễu (tăng precision/F1)** và **định cỡ vị thế (bet sizing)** mà không làm hỏng trực giác kinh tế của mô hình chính.

### 6.2. Purged & Embargoed K-Fold Cross-Validation

Tại sao K-Fold CV chuẩn (kể cả không xáo trộn ngẫu nhiên) lại **gây rò rỉ nghiêm trọng** trên nhãn Triple-Barrier hoặc nhãn lợi suất đa kỳ?

Mỗi mẫu $i$ có khoảng thời gian tồn tại nhãn $[t_{i,\text{start}}, t_{i,\text{end}}]$ (từ lúc mở vị thế tới lúc chạm rào cản đầu tiên). Xét một mẫu huấn luyện $i$ ngay trước biên tập kiểm định $[T_{\text{test,start}}, T_{\text{test,end}}]$: nếu $t_{i,\text{end}} > T_{\text{test,start}}$, thông tin đường đi giá nằm bên trong tập kiểm định đã lọt vào nhãn $y_i$ của tập huấn luyện! Ngoài ra, do chuỗi tài chính có tương quan chuỗi (serial correlation), các mẫu huấn luyện ngay sau khi tập kiểm định kết thúc vẫn chia sẻ trạng thái thị trường gần kề với đuôi của tập kiểm định.

Giải pháp bắt buộc gồm hai bước [S160]:
1. **Purging (Thanh lọc chồng lấn):** Loại bỏ khỏi tập huấn luyện mọi mẫu $i$ có khoảng nhãn $[t_{i,\text{start}}, t_{i,\text{end}}]$ giao với bất kỳ khoảng nhãn nào thuộc tập kiểm định ($t_{i,\text{end}} \ge T_{\text{test,start}}$ và $t_{i,\text{start}} \le T_{\text{test,end}}$).
2. **Embargoing (Vùng đệm cấm vận):** Loại bỏ thêm một tỷ lệ nhỏ $h$ (ví dụ 1%–5% chiều dài chuỗi, tương ứng tối thiểu vài lần độ dài đường chân trời nhãn) các mẫu huấn luyện nằm **ngay sau** $T_{\text{test,end}}$ để cắt đứt rò rỉ qua tương quan chuỗi.
3. **Trọng số duy nhất mẫu (Sample Uniqueness):** Khi nhiều khoảng nhãn đồng thời chồng lấn tại cùng một thanh giá, các mẫu không độc lập; mỗi mẫu cần được gán trọng số tỷ lệ nghịch với số lượng nhãn đồng thời (average uniqueness) khi huấn luyện và lấy mẫu bootstrap (Sequential Bootstrap) để không đánh giá quá cao cỡ mẫu hiệu dụng [S160].

### 6.3. Đánh giá Tầm quan trọng Đặc trưng: MDA & SHAP vs Thiên lệch của MDI

Trong nghiên cứu alpha, chọn sai thước đo tầm quan trọng đặc trưng (feature importance) dẫn đến giữ lại biến nhiễu và loại bỏ biến thật:

- **MDI (Mean Decrease Impurity — mặc định trong cây quyết định / thư viện chuẩn):** Tổng mức giảm impurity (hoặc tổng Gain) trên tập huấn luyện. Có ba sai lệch chí mạng [S160]:
  1. *Thiên lệch in-sample:* Một biến nhiễu hoàn toàn ngẫu nhiên vẫn có thể nhận điểm MDI cao nếu cây mọc sâu và khớp vào tập train.
  2. *Thiên lệch số lượng giá trị (Cardinality Bias):* Biến liên tục hoặc biến phân loại nhiều mức có nhiều điểm cắt ứng viên hơn nên dễ được chọn chia nút hơn biến nhị phân dù chứa ít thông tin thật hơn.
  3. *Hiệu ứng thay thế (Substitution Effect):* Nếu hai đặc trưng mạnh có tương quan tuyến tính cao (collinear), MDI chia đôi điểm cho cả hai, làm cả hai trông có vẻ tầm thường hơn một biến độc lập yếu hơn.
- **MDA (Mean Decrease Accuracy — Permutation Importance out-of-sample):** Huấn luyện mô hình trên tập train, đo điểm hiệu năng out-of-sample (ví dụ log-loss hoặc negative Brier score — ưu tiên hàm điểm chính tắc hơn accuracy thô) trên tập test đã purge/embargo, sau đó xáo trộn ngẫu nhiên một cột đặc trưng (hoặc một cụm đặc trưng tương quan — Clustered Feature Importance) và đo mức suy giảm điểm [S160]. Nếu đặc trưng là nhiễu, hiệu năng out-of-sample không giảm (thậm chí cải thiện).
- **SHAP (SHapley Additive exPlanations):** Phân bổ mức đóng góp $\phi_k(x)$ của từng đặc trưng $k$ cho dự báo $f(x)$ dựa trên lý thuyết trò chơi hợp tác Shapley [S159]:
  $$\phi_k(x) = \sum_{S \subseteq F \setminus \{k\}} \frac{|S|!(|F| - |S| - 1)!}{|F|!} \left[ f_{S \cup \{k\}}(x_{S \cup \{k\}}) - f_S(x_S) \right]$$
  SHAP là phương pháp phân bổ cộng tính duy nhất thỏa mãn đồng thời ba tiên đề: **Local Accuracy** ($f(x) = \phi_0 + \sum_k \phi_k(x)$), **Missingness**, và **Consistency** [S159]. Với cây GBDT, TreeSHAP tính chính xác trong thời gian đa thức thay vì hàm mũ. Tuy vậy, cần cẩn trọng: SHAP (nhất là dạng interventional vs tree-path-dependent) vẫn giải thích *hành vi của mô hình đã khớp* chứ không tự chứng minh quan hệ nhân quả kinh tế, và phải luôn đánh giá trên tập out-of-sample đã purge.

---

## 7. Chế độ Hỏng hóc và Đánh đổi Sản xuất (Failure Modes & Production Trade-offs)

1. **Rò rỉ tiền xử lý (Preprocessing Leakage):** Chuẩn hóa z-score toàn cục, chọn bậc FFD $d^*$, tìm cặp đồng tích hợp (Engle–Granger/Johansen), hay khớp ngưỡng PCA trên toàn bộ dữ liệu trước khi chia Purged CV sẽ làm sụp đổ giá trị kiểm định out-of-sample. Mọi tham số biến đổi phải được khớp *bên trong từng fold train*.
2. **Backtest Overfitting & Chọn lọc đa giả thuyết:** Thử 200 cấu hình $(Q/R, d^*, \text{max\_depth}, k_{\text{up}}, k_{\text{dn}})$ rồi chọn cấu hình có Sharpe cao nhất mà không điều chỉnh theo số phép thử (Deflated Sharpe Ratio / Probability of Backtest Overfitting [S160], xem thêm [[204 - Applied Statistics Multiple Testing and ML Theory|204]]) gần như chắc chắn đang giao dịch trên nhiễu.
3. **Sai lệch thời gian thanh (Event Time vs Wall Clock):** Chạy HAR-RV cần lưới thời gian đều có xử lý phiên mở/đóng cửa, trong khi GBDT với Triple-Barrier thường cho phân phối lợi suất gần đồng phương sai hơn trên Dollar Bars hoặc Imbalance Bars ([[47 - Alternative Bars Tick Volume Dollar Imbalance|47]]).
4. **Dịch chuyển hệ số phòng hộ trong sự kiện doanh nghiệp:** Cổ tức đặc biệt, chia tách cổ phiếu (splits) hoặc sáp nhập tạo cú nhảy rời rạc khiến giả định nhiễu Gauss $\epsilon_t \sim \mathcal{N}(0, R)$ của bộ lọc Kalman thất bại tức thì nếu không có bước phát hiện ngoại lai (innovation gating $|e_t| > c \sqrt{S_t}$).

---

## 8. Thang năng lực L0–L4

- **L0:** Phân biệt được tương quan với đồng tích hợp, vai trò $Q/R$ trong Kalman, lý do GARCH(1,1) khác HAR-RV, tại sao $d \in (0, 1)$ giữ trí nhớ, và nguyên nhân K-Fold chuẩn gây rò rỉ nhãn tài chính.
- **L1:** Tính tay chính xác một bước Kalman 2D, chu kỳ bán rã OU từ $\phi$, chuỗi trọng số FFD $\omega_0 \dots \omega_5$, trọng số lá tối ưu $w_j^*$ và Split Gain bậc hai của XGBoost [S158].
- **L2:** Tự cài đặt không thư viện bộ lọc Kalman, FFD, bộ chia cây GBDT bậc hai tối giản và bộ chia Purged + Embargoed K-Fold CV (xem đề dự án tại [[253 - Master Zero-Library and Systems Project Briefs|253]]).
- **L3:** Chẩn đoán và phản biện được các lỗi ẩn trong pipeline nghiên cứu: dùng bảng giá trị tới hạn ADF sai cho Engle–Granger, rò rỉ chọn cặp đồng tích hợp toàn mẫu, MDI cardinality bias, hiệu ứng thay thế giữa đặc trưng đa cộng tuyến trong MDA/SHAP.
- **L4:** Thiết kế quy trình nghiên cứu alpha khép kín có tính kỷ luật thống kê: tách biệt hoàn toàn không gian tìm kiếm giả thuyết, tập hiệu chỉnh meta-labeling và tập kiểm định mù cuối cùng (holdout) dưới ràng buộc chi phí giao dịch và độ trễ.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo chuỗi sự kiện kết hợp khung nghiên cứu Alpha không rò rỉ dữ liệu.*

```mermaid
flowchart LR
    Raw["Raw Price Series"] --> Frac["Fractional Diff / ADF"]
    Frac --> TB["Triple-Barrier Labeling"]
    TB --> Split["Purged & Embargoed K-Fold"]
    Split --> Tree["GBDT / Kalman / OU Model"]
    Tree --> OOS["SHAP + Realistic Cost Eval"]
```

![Hình tham khảo chuỗi sự kiện kết hợp khung nghiên cứu Alpha không rò rỉ dữ liệu.](../assets/figures/13_hawkes_intensity_and_xgb_gain.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`hawkes-intensity`)](../docs/visual-lab/index.html#sim=hawkes-intensity)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Câu hỏi Tự kiểm tra (Learner Self-Check)

1. Trong bộ lọc Kalman phòng hộ động, điều gì xảy ra với chuỗi sai số đổi mới $e_t$ và với tín hiệu pairs trading nếu bạn tăng tỷ số $Q/R$ lên 100 lần?
2. Tại sao hồi quy sai phân $\Delta S_t = \lambda S_{t-1} + c + \varepsilon_t$ với $\lambda = -0.005$ trên dữ liệu ngày gần như vô dụng cho một chiến lược giao dịch giới hạn nắm giữ 5 ngày, ngay cả khi kiểm định đồng tích hợp có $p$-value nhỏ?
3. Giải thích vì sao một phép chia cây trong XGBoost có thể làm giảm lỗi huấn luyện ($\frac{G_L^2}{H_L+\lambda} + \frac{G_R^2}{H_R+\lambda} > \frac{(G_L+G_R)^2}{H_L+H_R+\lambda}$) nhưng vẫn bị từ chối.
4. Một đồng nghiệp đề xuất dùng 5-Fold Cross-Validation theo thứ tự thời gian (Walk-Forward / TimeSeriesSplit) với nhãn lợi suất 20 ngày mà không purge biên giao thoa. Hãy chỉ rõ chính xác những mẫu nào gây rò rỉ và tác động của chúng lên chỉ số đánh giá.
5. Nếu bạn nhân bản một đặc trưng mạnh $X_1$ thành $X_2 = X_1 + 10^{-6}\varepsilon$ rồi chạy cả MDI lẫn MDA từng cột đơn lẻ, điểm tầm quan trọng của $X_1$ sẽ thay đổi thế nào ở mỗi phương pháp?

---

## Từ khóa tìm kiếm (Keywords)

- `Kalman filter dynamic hedge ratio state space Q R ratio Joseph form`
- `Engle Granger Johansen cointegration VECM Ornstein Uhlenbeck half life`
- `GARCH(1,1) vs HAR-RV realized volatility Corsi heterogeneous autoregressive`
- `Fractional differentiation FFD fixed width window stationarity memory trade-off`
- `XGBoost second order Taylor expansion optimal leaf weight split gain LightGBM CatBoost`
- `Triple barrier labeling meta-labeling purged embargoed K-Fold CV sample uniqueness`
- `Mean Decrease Accuracy MDA permutation importance TreeSHAP vs MDI cardinality substitution bias`

---

## Điều hướng tiếp theo

- Quay lại Hub: [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Quantitative Algorithms & AI Blueprint Hub]]
- Học tiếp Group B: [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives|212 - Microstructure Alpha, Hawkes Processes & Streaming O(1) Primitives]]
- Bài tập & dự án liên quan: [[252 - Math Quant Distributed and Inference Practice Problems|252 - Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs|253 - Zero-Library Projects]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions|251 - Onsite Diagnostic Questions]]
