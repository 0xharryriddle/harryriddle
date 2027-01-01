---
title: 271 - Cross-Sectional Factor Models Asset Pricing and Formulaic Alphas
tags: [quant/factors, asset-pricing, grinold-kahn, formulaic-alpha, barra, risk-attribution]
aliases: ["Factor Models", "Fundamental Law of Active Management", "Formulaic Alphas"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L1, L2, L3, L4]
---

# Mô hình nhân tố cắt ngang, định giá tài sản và Formulaic Alphas

## 1. Tiên quyết, phạm vi và vị trí trong chương trình

Bài chuyên khảo này mở rộng nền đại số tuyến tính [[202 - Linear Algebra and Matrix Calculus for Quant and AI|202]], thống kê [[204 - Applied Statistics Multiple Testing and ML Theory|204]] và quy trình ML chống rò rỉ [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML|211]] sang lĩnh vực cốt lõi của mọi quỹ định lượng cổ phiếu/crypto trung lập thị trường (*market-neutral*): **Cross-Sectional Factor Models, Grinold–Kahn Fundamental Law và Formulaic Alphas**.

Tham khảo học thuật chính: cấu trúc các bài kinh điển trên [`quantleak.zip/papers`](https://quantleak.zip/papers) (nhóm *Factors* gồm 50 bài báo gốc: Sharpe, Fama–French, Carhart, Novy-Marx, Frazzini–Pedersen, Asness–Frazzini–Pedersen, Grinold, Gu–Kelly–Xiu) và [`arXiv:1601.00991` — *101 Formulaic Alphas* (Kakushadze, 2016)](https://arxiv.org/abs/1601.00991).

---

## 2. Từ CAPM đến Fama–French 5 nhân tố và các dị thường thực nghiệm

### 2.1. Thang tiến hóa các mô hình định giá tài sản

Mọi mô hình nhân tố đều phân tách lợi suất vượt phi rủi ro $r_{i,t}^e = r_{i,t} - r_{f,t}$ thành phần thưởng từ rủi ro hệ thống (*beta/factor exposure*) và phần dư riêng lẻ (*idiosyncratic alpha + noise*):

$$r_{i,t}^e = \alpha_i + \sum_{k=1}^{K} \beta_{i,k} f_{k,t} + \varepsilon_{i,t}, \qquad \mathbb{E}[\varepsilon_{i,t} \mid f_t] = 0$$

| Thế hệ mô hình | Tập nhân tố cốt lõi | Giả thuyết kinh tế / hành vi | Giới hạn chính |
|---|---|---|---|
| **CAPM (1964)** | Market (`MKT-RF`) | Nhà đầu tư đòi phần bù tuyến tính theo $\beta$ thị trường | Thất bại trước size, value, profitability và low-vol |
| **APT (Ross, 1976)** | $K$ nhân tố ẩn không cho phép arbitrage | Tương quan chéo bị chi phối bởi ít nguồn rủi ro chung | Không chỉ định rõ danh tính các nhân tố kinh tế |
| **Fama–French 3F (1993)** | `MKT`, `SMB` (Size), `HML` (Value) | Bù đắp rủi ro kiệt quệ tài chính và định giá rẻ | Không giải thích được momentum và cổ phiếu chất lượng |
| **Carhart 4F (1997)** | FF3 + `MOM` (12–1 tháng) | Phản ứng chậm với tin tức, hành vi chạy theo xu hướng | Có *momentum crash* dữ dội khi thị trường bật đáy chữ V |
| **Fama–French 5F (2015)** | FF3 + `RMW` (Profitability) + `CMA` (Investment) | Từ phương trình cổ tức chiết khấu: lợi nhuận cao & đầu tư thận trọng cho lợi suất cao hơn | Bỏ qua `MOM`, `HML` trở nên dư thừa trên một số mẫu Mỹ |

### 2.2. Các dị thường (*anomalies*) cắt ngang phổ biến trong thực chiến

- **Cross-Sectional Momentum (12–1):** Mua nhóm dẫn đầu 12 tháng gần nhất **bỏ qua tháng cuối cùng**, bán nhóm kém nhất. Việc bỏ tháng `t-1` là bắt buộc để tránh **Short-Term Reversal (1-month reversal)** do áp lực thanh khoản và vi cấu trúc.
- **Gross Profitability (`GP/A`, Novy-Marx):** Lợi nhuận gộp chia tổng tài sản ít bị thao túng kế toán hơn thu nhập ròng; thường có tương quan âm với Value (`HML`), giúp giảm sụt giảm khi kết hợp.
- **Betting Against Beta (`BAB`) & Low Volatility:** Khi nhà đầu tư bị ràng buộc đòn bẩy (*leverage constraints*), họ trả giá quá đắt cho cổ phiếu beta cao để kiếm tỷ suất tuyệt đối cao, khiến cổ phiếu beta thấp có Sharpe cao hơn.
- **Quality Minus Junk (`QMJ`):** Tổ hợp lợi nhuận ổn định, tăng trưởng, đòn bẩy thấp và trả vốn tốt cho cổ đông.
- **Post-Earnings Announcement Drift (`PEAD`):** Giá tiếp tục trôi theo hướng bất ngờ lợi nhuận (*earnings surprise*) trong nhiều tuần do thị trường hấp thụ thông tin không tức thời.

> **Cảnh báo:** Phần lớn các dị thường công bố trong paper suy yếu mạnh sau ngày công bố do đông đúc (*crowding*), chi phí bán khống và bộ lọc dữ liệu (*t-stat > 3.0* — xem [[274 - Point-in-Time Data Filings Backtest Falsification and Live Deployment|274]]).

---

## 3. Định luật cơ bản của quản trị chủ động (Grinold–Kahn Fundamental Law)

Công thức mở rộng của Grinold & Kahn (có **Transfer Coefficient** của Clarke, de Silva & Thorley) giải thích chính xác vì sao một bàn quant tần suất cao với tín hiệu rất yếu vẫn thắng một nhà quản lý chọn vài mã cổ phiếu mỗi năm:

$$\text{IR} \approx \text{TC} \cdot \text{IC} \cdot \sqrt{\text{BR}_{\text{eff}}}$$

Trong đó:
- **$\text{IC}$ (Information Coefficient):** Tương quan hạng (*rank correlation* Spearman) giữa dự báo alpha và lợi suất thực tế kỳ sau. Một tín hiệu cắt ngang mạnh thường chỉ đạt $\text{IC} \in [0.02, 0.06]$.
- **$\text{TC} \in [0, 1]$ (Transfer Coefficient):** Tương quan giữa trọng số tối ưu không ràng buộc và trọng số thực thi được sau khi vướng giới hạn long-only, chi phí giao dịch, giới hạn thanh khoản và thanh lý rủi ro.
- **$\text{BR}_{\text{eff}}$ (Effective Breadth):** Số lần đặt cược **độc lập** trong một năm. Nếu $N$ cổ phiếu có tương quan sai số trung bình $\bar{\rho} > 0$, số cược độc lập bị co lại nghiêm trọng:

$$\text{BR}_{\text{eff}} = \frac{N}{1 + (N - 1)\bar{\rho}}$$

### Ví dụ tính toán tổng hợp (*synthetic worked-theory, Python-verified*)

Giả sử một quỹ có tín hiệu $\text{IC} = 0.05$, $\text{TC} = 0.65$:

| Quy mô danh mục $N$ | Tương quan giữa các cược $\bar{\rho}$ | Breadth hiệu dụng $\text{BR}_{\text{eff}}$ | Information Ratio $\text{IR}$ |
|---:|---:|---:|---:|
| 100 | 0.00 | 100.00 | 0.325 |
| 100 | 0.05 | 16.81 | 0.133 |
| 100 | 0.20 | 4.81 | 0.071 |
| 400 | 0.05 | 19.09 | 0.142 |

Tăng số mã giao dịch từ `100` lên `400` nhưng nếu cả `400` mã cùng phơi nhiễm một rủi ro ngành ($\bar{\rho} = 0.05$), $\text{BR}_{\text{eff}}$ chỉ tăng từ `16.81` lên `19.09` và $\text{IR}$ nhích vỏn vẹn `0.133 → 0.142`. Đó là lý do **trung hòa nhân tố (factor neutralization)** là điều kiện sống còn để khai thác quy luật $\sqrt{\text{BR}}$.

---

## 4. Mô hình rủi ro đa nhân tố (Barra-style) và trung hòa nhân tố

Với $M$ tài sản và $K \ll M$ nhân tố (phong cách + ngành):

$$r_t = B_t f_t + u_t, \qquad \Sigma_t = B_t F_t B_t^T + D_t$$

- **$B_t \in \mathbb{R}^{M \times K}$:** Ma trận độ phơi nhiễm (*exposures / factor loadings*).
- **$F_t \in \mathbb{R}^{K \times K}$:** Ma trận hiệp phương sai giữa các nhân tố (giảm số tham số ước lượng từ $\mathcal{O}(M^2)$ xuống $\mathcal{O}(K^2)$).
- **$D_t = \text{diag}(\sigma_{u,1}^2, \dots, \sigma_{u,M}^2)$:** Phương sai rủi ro riêng (*specific / idiosyncratic risk*).

Để danh mục $w$ có **zero exposure** tới các nhân tố rủi ro mà ta không muốn đánh cược (thị trường, ngành, lãi suất):

$$B_t^T w = 0$$

### Ví dụ thực chiến: Dollar-neutral chưa chắc đã Beta-neutral (*synthetic worked-theory, Python-verified*)

Xét cặp vị thế cân bằng tiền mặt (`dollar-neutral`): long `$0.60` tài sản A ($\beta_A = 1.2$), short `$0.60` tài sản B ($\beta_B = 0.8$):
- **Ngây thơ (`w = [0.60, -0.60]`):** Net beta là $0.60(1.2) - 0.60(0.8) = +0.24$. Danh mục vẫn thua lỗ nặng khi thị trường sụp đổ!
- **Trung hòa beta:** Đặt $w_B = -w_A \frac{\beta_A}{\beta_B} = -0.60 \times \frac{1.2}{0.8} = -0.90$. Lúc này $w = [0.60, -0.90]$ có net beta $= 0.0000$, nhưng **gross leverage** tăng lên `1.50×` (kéo theo chi phí vay và rủi ro margin).

### Phân rã PnL (Factor vs Idiosyncratic Attribution)

Tại cuối ngày, lợi suất thực tế của danh mục phải được phân rã:

$$\text{PnL}_t = \underbrace{(w_{t-1}^T B_{t-1}) f_t}_{\text{Factor PnL (Unintended if } \neq 0)} + \underbrace{w_{t-1}^T u_t}_{\text{Idiosyncratic / Alpha PnL}} - \text{Costs}_t$$

Một chiến lược "alpha" mà `80%` phương sai PnL đến từ Factor PnL thực chất chỉ là đặt cược ngành/beta đội lốt.

---

## 5. Kỹ nghệ Formulaic Alphas & ML Asset Pricing

### 5.1. Giải phẫu một biểu thức trong *101 Formulaic Alphas*

Theo [Kakushadze (`arXiv:1601.00991`)](https://arxiv.org/abs/1601.00991), các alpha cắt ngang tần suất ngày được ghép từ **toán tử chuỗi thời gian** (`ts_rank`, `delta`, `decay_linear`, `correlation`) và **toán tử cắt ngang** (`rank`, `scale`, `indneutralize`). Ví dụ minh họa cấu trúc alpha hồi quy ngắn hạn có điều chỉnh khối lượng:

$$\text{alpha}(t) = -\,\text{rank}\!\left(\text{ts\_corr}\!\left(\text{rank}(\text{open}),\, \text{rank}(\text{volume}),\, 10\right)\right)$$

Quy trình làm sạch bắt buộc trước khi đưa alpha vào optimizer:
1. **Winsorize / MAD clipping:** Cắt ngoại lai ở $\pm 3\sigma$ hoặc $5\times\text{MAD}$ để một mã penny stock không bẻ cong cả danh mục.
2. **Cross-sectional Rank / Gaussianize:** Chuyển về phân vị $[0, 1]$ hoặc phân phối chuẩn $\mathcal{N}(0, 1)$ để giữ ổn định phương sai qua các chế độ thị trường.
3. **Neutralize theo ngành & market beta:** Hồi quy WLS tín hiệu thô trên ma trận $B_t$ rồi lấy **phần dư** (*residual alpha*).
4. **Tính Half-life & Turnover Penalty:** Alpha ngắn hạn (turnover `> 60%/ngày`) rất dễ âm lợi suất ròng sau khi trừ chi phí impact — cần trộn nhiều horizon và dùng *exponential decay smoothing* trên vị thế thay vì đổi trắng tay mỗi ngày.

### 5.2. Từ hồi quy tuyến tính sang ML Asset Pricing (Gu–Kelly–Xiu)

So với hồi quy tuyến tính cộng tính, mô hình cây tăng cường (GBDT) và mạng nơ-ron học được **tương tác phi tuyến** (ví dụ: *value* chỉ hoạt động tốt ở nhóm thanh khoản trung bình hoặc biến động thấp). Tuy nhiên, tỷ số tín hiệu trên nhiễu (*SNR*) trong tài chính cực thấp, nên:
- Ưu tiên mục tiêu dự báo **xếp hạng cắt ngang** (hoặc *excess return* trung hòa beta) thay vì giá thô.
- Bắt buộc kiểm định qua **walk-forward / purged CV** theo [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML|211]] và tính đủ số phép thử cho DSR.

---

## 6. Chế độ hỏng hóc và đánh đổi sản xuất

| Chế độ hỏng hóc | Triệu chứng | Biện pháp phòng thủ |
|---|---|---|
| **Dollar-neutral nhưng không Factor-neutral** | Tương quan âm/dương mạnh với index khi biến động tăng | Ràng buộc $B^T w = 0$ trong QP và theo dõi live factor exposure |
| **Multicollinearity giữa các nhân tố** | Hệ số $f_t$ nhảy ngược dấu đột ngột mỗi ngày | Kiểm tra condition number $\kappa(B^T B)$ (xem [[202 - Linear Algebra and Matrix Calculus for Quant and AI|202]]), gộp/orthogonalize nhân tố |
| **Overcrowding (Factor Unwind)** | Nhiều quỹ cùng đóng vị thế làm tương quan ngắn hạn tăng vọt | Giám sát *pairwise correlation*, giới hạn tỷ trọng thanh khoản (% ADV), chuẩn bị kịch bản giảm gross |
| **Turnover ăn mòn Alpha** | Gross Sharpe `2.5` nhưng Net Sharpe `< 0.3` | Tích hợp phí bậc hai/căn bậc hai trực tiếp vào objective tối ưu hóa danh mục |

---

## 7. Thang năng lực L0–L4

- **L0:** Phân biệt được lợi suất hệ thống (*beta*) và lợi suất riêng (*alpha*).
- **L1:** Tính được $\text{IR} = \text{TC}\cdot\text{IC}\sqrt{\text{BR}}$, hiểu tác hại của tương quan $\bar{\rho}$ lên $\text{BR}_{\text{eff}}$.
- **L2:** Tự viết pipeline winsorize → rank → industry-neutralize trên Polars/NumPy không dùng lookahead.
- **L3:** Xây mô hình rủi ro đa nhân tố $\Sigma = BFB^T + D$ và báo cáo phân rã Factor vs Idiosyncratic PnL hàng ngày.
- **L4:** Thiết kế bộ kết hợp hàng chục alpha có mô hình decay, tối ưu có ràng buộc chi phí thực thi và theo dõi độ đông đúc (*crowding*).

---

## 8. Minh họa trực quan và Mô phỏng tương tác

- ![Grinold-Kahn, DSR & Kelly](../assets/figures/26_quant_factor_ir_and_dsr_pbo.svg)
- [Visual Lab — Fundamental Law, DSR & Binary Kelly](../docs/visual-lab/index.html#sim=quant-factor-dsr-kelly)

---

## 9. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Vì sao tín hiệu momentum 12–1 lại bỏ tháng gần nhất? Nếu đưa cả tháng `t-1` vào thì hiệu ứng nào sẽ triệt tiêu momentum?
2. Một tín hiệu có $\text{IC} = 0.04$, $\text{TC} = 0.80$, chạy trên $N = 200$ tài sản nhưng sai số giữa các tài sản có tương quan $\bar{\rho} = 0.10$. Tính $\text{BR}_{\text{eff}}$ và $\text{IR}$ kỳ vọng.
3. Khi kiểm tra phân rã PnL của một quỹ market-neutral thấy 70% lợi nhuận đến từ yếu tố `SIZE`, bạn có nên trả phí quản lý *alpha fee* cho kết quả đó không? Vì sao?
