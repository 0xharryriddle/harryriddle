---
title: 272 - Systematic Trading Strategies Trend Carry Volatility Targeting and Relative Value
tags: [quant/strategies, tsmom, carry, volatility-targeting, risk-parity, relative-value, arbitrage]
aliases: ["Systematic Strategies", "Trend and Carry", "Volatility Targeting and Relative Value"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L1, L2, L3, L4]
---

# Chiến lược giao dịch có hệ thống: Trend, Carry, Volatility Targeting và Relative Value

## 1. Tiên quyết, phạm vi và bản đồ chiến lược

Tổng hợp và sàng lọc học thuật từ danh mục 78 công thức chiến lược trên [`quantleak.zip/strategies`](https://quantleak.zip/strategies) cùng các bài báo gốc (Moskowitz–Ooi–Pedersen, Koijen et al., Moreira–Muir, Maillard–Roncalli–Teïletche). Bài viết này nối tiếp [[271 - Cross-Sectional Factor Models Asset Pricing and Formulaic Alphas|271]] và [[69 - Funding Rates Deep Dive|69]] bằng cách phân loại **ai đang trả phần bù rủi ro (*economic premia*)** trong từng gia đình chiến lược thay vì coi chúng là "mẫu hình ma thuật".

```text
  Systematic Strategy Taxonomy (Ai trả tiền cho lợi nhuận?)
  ├── 1. Trend / TSMOM         ← Hành vi phản ứng chậm, rebalancing bắt buộc, crisis convexity
  ├── 2. Carry & Roll Yield    ← Phí bảo hiểm rủi ro sụp đổ (FX, VIX, Funding, Term structure)
  ├── 3. Vol Targeting / RP    ← Kỷ luật kiểm soát drawdown & giảm volatility drag
  ├── 4. Relative Value / Arb  ← Chi phí vốn, giới hạn bảng cân đối & rủi ro sự kiện (deal break)
  └── 5. Retail Tech Indicators← Thường là biến thể có trễ của (1)/(2) — phải chứng minh OOS
```

---

## 2. Time-Series Momentum (Trend Following)

### 2.1. Định thức toán học cốt lõi

Khác với Cross-Sectional Momentum (so sánh tương đối giữa các mã), **Time-Series Momentum (TSMOM)** chỉ nhìn lịch sử của chính tài sản $i$ và chuẩn hóa kích thước vị thế theo nghịch đảo biến động thực hiện $\hat{\sigma}_{i,t}$:

$$w_{i,t} = \text{sign}\!\left(r_{i, t-L:t}\right) \cdot \frac{\sigma_{\text{target}}}{\hat{\sigma}_{i,t}}$$

Trong thực tế tổ chức, hàm `sign(.)` gián đoạn gây giao dịch quá mức quanh `0` nên thường được thay bằng **tổ hợp mượt đa khung thời gian** (*multi-horizon EWMA crossover* hoặc *Donchian breakout* chuẩn hóa theo `ATR`), sau đó giới hạn trong $[-c, +c]$:

$$s_{i,t} = \sum_{k} \alpha_k \tanh\!\left(\frac{\text{EMA}_{\text{fast}_k}(P) - \text{EMA}_{\text{slow}_k}(P)}{\hat{\sigma}_P}\right)$$

### 2.2. Dual Momentum và đặc tính Convexity (*Crisis Alpha*)

- **Dual Momentum:** Kết hợp *relative momentum* (chọn nhóm mạnh hơn giữa các lớp tài sản) với bộ lọc *absolute momentum* (chỉ giữ rủi ro khi lợi suất tuyệt đối vượt phi rủi ro $r_f$, ngược lại chuyển về T-bills).
- **Vì sao Trend có "Crisis Alpha"?** Khi có cú sốc vĩ mô kéo dài (lãi suất tăng sốc, suy thoái kéo dài), chiến lược trend tự động xoay sang short cổ phiếu/trái phiếu hoặc long hàng hóa/USD, tạo **độ lồi dương (positive convexity)** trong đuôi phân phối.
- **Chi phí phải trả:** Trong thị trường đi ngang dao động hẹp (*range-bound whipsaw*), chiến lược liên tục mua đỉnh bán đáy nhỏ (*bleeding*), tạo chuỗi lỗ âm rỉ rả nhưng thường được bù đắp bởi vài đợt xu hướng lớn.

---

## 3. Cross-Asset Carry và Cấu trúc kỳ hạn (Term Structure)

**Carry** được định nghĩa tổng quát (Koijen–Moskowitz–Pedersen–Vrugt) là **lợi suất kỳ vọng nếu giá giao ngay (spot) hoàn toàn đứng yên** từ hôm nay đến kỳ hạn tới.

### 3.1. Công thức chuẩn cho 4 lớp tài sản

| Lớp tài sản | Cơ chế Carry chính | Công thức / Dạng gần đúng | Nguồn rủi ro đuôi (*Tail Risk*) |
|---|---|---|---|
| **FX Spot / Forward** | Chênh lệch lãi suất hai đồng tiền | $C_{\text{FX}} \approx r_{\text{quote}} - r_{\text{base}} = \frac{S - F}{F}$ | *Carry crash*: đồng lãi cao sụp đổ mạnh khi risk-off |
| **Futures Hàng hóa** | Convenience yield trừ chi phí lưu kho | $F_T = S e^{(r + u - y)T}$, roll yield $\propto \frac{F_{\text{near}} - F_{\text{far}}}{F_{\text{far}}}$ | *Contango bleed* khi lưu kho cao; *squeeze* khi backwardation |
| **VIX Futures** | Độ dốc đường cong biến động | Short VIX futures khi đường cong *contango* ($F_1 > \text{VIX}$) | Tăng vọt 3–5× trong vài ngày hoảng loạn (Volmageddon 2018) |
| **Crypto Perpetuals** | Funding rate trả giữa long và short | Short perp + Long spot (cash-and-carry), xem [[69 - Funding Rates Deep Dive|69]] | Funding đảo dấu âm kéo dài + rủi ro thanh lý/ADL trên sàn |

> **Chốt kiểm tra:** Một đường lợi suất Carry mượt suốt 3 năm với skewness âm sâu (`γ₃ < -1`) **không phải alpha miễn phí** — nó giống hành vi bán bảo hiểm thiên tai (*picking up pennies in front of a steamroller*).

---

## 4. Volatility Targeting, Volatility Drag và Phân bổ Rủi ro

### 4.1. Toán học của Volatility Drag

Theo khai triển Itô cho quá trình lợi suất hình học $dS/S = \mu\,dt + \sigma\,dW_t$:

$$g = \mathbb{E}\!\left[\frac{\ln(S_T / S_0)}{T}\right] = \mu - \frac{1}{2}\sigma^2$$

Ví dụ số học tổng hợp (*synthetic worked-theory, Python-verified*, cố định $\mu = 10\%/\text{năm}$):

| Biến động $\sigma$ | Volatility drag $\frac{1}{2}\sigma^2$ | Tốc độ tăng trưởng kép $g$ |
|---:|---:|---:|
| 15% | 1.12% | +8.88% |
| 30% | 4.50% | +5.50% |
| 50% | 12.50% | **-2.50%** (lỗ kép dù $\mu > 0$!) |

### 4.2. Volatility Targeting (Moreira–Muir)

Do biến động có tính **tụ cụm (volatility clustering)** mạnh hơn nhiều so với lợi suất kỳ vọng, ta điều chỉnh đòn bẩy theo nghịch đảo biến động dự báo $\hat{\sigma}_t$:

$$w_t = \min\!\left(L_{\max},\; \frac{\sigma_{\text{target}}}{\hat{\sigma}_t}\right)$$

Tác dụng: cắt giảm đòn bẩy khi thị trường hỗn loạn, làm phẳng phân phối đuôi và giảm *volatility drag*. **Cạm bẫy thực chiến:** (1) Khi biến động tăng từ đáy cực thấp (`vol = 6%`), không có trần $L_{\max}$ sẽ bơm đòn bẩy quá mức đúng trước cú shock bất ngờ (*gap risk*); (2) rebalance quá dày đặc khi vol dao động sẽ tốn phí giao dịch đáng kể.

### 4.3. Từ 60/40 đến Risk Parity và CPPI

- **60/40 truyền thống:** Cổ phiếu chỉ chiếm `60%` vốn nhưng thường chiếm **`> 85–90%` phương sai rủi ro** danh mục vì $\sigma_{\text{eq}} \gg \sigma_{\text{bond}}$.
- **Risk Parity (ERC):** Chọn $w_i$ sao cho đóng góp rủi ro biên bằng nhau: $w_i (\Sigma w)_i = \frac{1}{N} w^T \Sigma w$. Khi tương quan cổ phiếu–trái phiếu chuyển từ âm sang dương (như giai đoạn lạm phát cao), lợi ích đa dạng hóa sụt giảm mạnh. Xem thêm [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing|213]] cho HRP và Black–Litterman.
- **CPPI (*Constant Proportion Portfolio Insurance*):** Bảo vệ sàn vốn $F_t$ bằng cách đặt phần rủi ro $E_t = m \cdot \max(0, V_t - F_t)$ với hệ số nhân $m$. Rủi ro lớn nhất là **gap risk**: nếu thị trường giảm $> 1/m$ trong một bước mở cửa, quỹ xuyên thủng sàn $F_t$ và bị "cash-locked" vĩnh viễn ở tài sản phi rủi ro.

---

## 5. Relative Value và Event Arbitrage

### 5.1. Merger Arbitrage (Kinh doanh chênh lệch sáp nhập)

Khi công ty A đề nghị mua công ty B bằng tiền mặt ở giá $P_{\text{offer}}$ và B đang giao dịch ở $P_{\text{mkt}} < P_{\text{offer}}$ (chênh lệch spread $s = (P_{\text{offer}} - P_{\text{mkt}})/P_{\text{mkt}}$), nếu thương vụ đổ vỡ B rơi về giá nền gây lỗ $\ell > 0$, giá trị kỳ vọng là:

$$\text{EV} = (1 - p_{\text{fail}}) s - p_{\text{fail}} \ell \implies p_{\text{breakeven}} = \frac{s}{s + \ell}$$

Ví dụ tổng hợp (*synthetic worked-theory, Python-verified*): thương vụ có $s = 4\%$ và rủi ro sụp đổ $\ell = 22\%$ cho ngưỡng hòa vốn **$p_{\text{breakeven}} = 15.38\%$**:
- Nếu xác suất đổ vỡ $p_{\text{fail}} = 8\%$: $\text{EV} = +1.92\%$.
- Nếu $p_{\text{fail}} = 12\%$: $\text{EV} = +0.88\%$.
- Nếu $p_{\text{fail}} = 20\%$: $\text{EV} = -1.20\%$.

### 5.2. Các dạng chênh lệch cấu trúc khác

- **Convertible Arbitrage:** Long trái phiếu chuyển đổi (được hưởng quyền chọn call nhúng *embedded call*) + short cổ phiếu cơ sở theo delta, kiếm lãi từ coupon + gamma scalping khi realized vol vượt implied vol.
- **Index / ETF Basis & Cash-and-Carry:** Khai thác chênh lệch giá giữa rổ tài sản và hợp đồng tương lai/ETF (bị giới hạn bởi chi phí tài trợ `repo`, chi phí tạo/hủy chứng chỉ quỹ và độ trễ khớp đồng thời hai chân).
- **Triangular FX Arbitrage:** Ràng buộc chu trình tỷ giá $R_{A/B} \cdot R_{B/C} \cdot R_{C/A} = 1$; trong thực tế hiếm khi tồn tại vượt chi phí taker ngoài các khoảnh khắc mất đồng bộ cực ngắn (*microsecond race* — xem [[29 - Arbitrage and Lead-Lag Deep Dive|29]]).

---

## 6. Phê bình định lượng các chỉ báo kỹ thuật bán lẻ (Retail Technical Indicators)

Nhiều chỉ báo xuất hiện phổ biến trên [`quantleak.zip/strategies`](https://quantleak.zip/strategies) như *Ichimoku cloud, Williams %R, OBV, MFI, Fibonacci retracement, Floor pivots, Parabolic SAR, Renko/Heikin-Ashi, RSI, Bollinger bands, MACD* **không nên bị coi là vô giá trị lẫn thần thánh**. Đánh giá dưới góc độ quant:

1. **Tất cả đều là hàm trễ (causal nonlinear filters) của `OHLCV`:** Hai chỉ báo khác tên (ví dụ `RSI` vs `Stochastic` vs `Williams %R`) thường có tương quan tín hiệu `> 0.85` — đếm chúng như nhiều "bằng chứng xác nhận độc lập" là lỗi nhân đôi thông tin.
2. **Kiểm định bằng chi phí và OOS:** `MACD/Donchian/MA-cross` thực chất là bộ lọc thô của *Time-Series Momentum*; `RSI/Bollinger extremes` là bộ lọc thô của *Mean Reversion*. Chỉ khi **đo được IC sau phí, tính đủ số lần thử chọn ngưỡng (DSR) và kiểm chứng OOS**, ta mới biết biến thể đó còn edge hay không.
3. **Bẫy *lookahead/painting* đặc thù:** `Heikin-Ashi`, `Renko` và `ZigZag/Fibonacci` tự động vẽ lại điểm xoay trên dữ liệu lịch sử — đưa trực tiếp vào backtest sẽ tạo lợi suất ảo phi thực tế.
4. **Quy tắc "Dumb Baseline":** Chiến lược Martingale gấp thếp (*martingale staking*) hay các lịch mùa vụ (*Sell in May, January effect*) luôn phải bị đặt lên bàn cân với giả thuyết ngẫu nhiên và quản trị rủi ro đuôi trước khi chấp nhận.

---

## 7. Minh họa trực quan và Mô phỏng tương tác

- ![Grinold-Kahn, DSR & Kelly](../assets/figures/26_quant_factor_ir_and_dsr_pbo.svg)
- [Visual Lab — Fundamental Law, DSR & Binary Kelly](../docs/visual-lab/index.html#sim=quant-factor-dsr-kelly)

---

## 8. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. So sánh phân phối skewness của chiến lược *Trend Following* so với *FX/VIX Carry*. Khi ghép hai chiến lược này với nhau trong cùng một quỹ, rủi ro đuôi thay đổi ra sao?
2. Một tài sản có $\mu = 10\%$ nhưng $\sigma = 50\%$. Vì sao tăng trưởng kép kỳ vọng lại âm (`-2.50%`), và áp dụng đòn bẩy $0.5\times$ thay đổi con số này thế nào?
3. Vì sao nhiều backtest dùng `Renko` hoặc `Heikin-Ashi` cho Sharpe cao bất thường nhưng sụp đổ ngay khi chạy paper-trade thời gian thực?
