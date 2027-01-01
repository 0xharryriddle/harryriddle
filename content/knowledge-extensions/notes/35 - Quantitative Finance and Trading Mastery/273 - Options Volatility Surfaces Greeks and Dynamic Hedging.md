---
title: 273 - Options Volatility Surfaces Greeks and Dynamic Hedging
tags: [quant/options, volatility-surface, svi, greeks, gamma-scalping, breeden-litzenberger, rough-vol, deep-hedging]
aliases: ["Volatility Surfaces", "Options Dynamic Hedging", "SVI and Greeks"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L2, L3, L4]
---

# Mặt cong biến động quyền chọn, Greeks bậc cao và phòng hộ động

## 1. Tiên quyết, phạm vi và tài liệu tham chiếu

Bài viết này nâng cấp từ nền định giá cơ bản [[165 - Derivatives Options Greeks and Exotic Payoffs|165]] và định giá số [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing|213]] lên tầm **institutional volatility desk** (tham khảo danh mục [`quantleak.zip/options`](https://quantleak.zip/options), Natenberg, Sinclair, Taleb, Gatheral và các paper gốc: [Gatheral & Jacquier `arXiv:1204.0646` — *Arbitrage-free SVI*](https://arxiv.org/abs/1204.0646), [Gatheral, Jaisson & Rosenbaum `arXiv:1410.3394` — *Volatility is Rough*](https://arxiv.org/abs/1410.3394), [Buehler et al. `arXiv:1802.03042` — *Deep Hedging*](https://arxiv.org/abs/1802.03042)).

---

## 2. Ràng buộc không kinh doanh chênh lệch giá tĩnh (Static No-Arbitrage)

Trước khi khớp bất kỳ mô hình biến động nào, bề mặt giá quyền chọn $C(K, T)$ (không cổ tức) bắt buộc phải thỏa mãn 4 ràng buộc **không phụ thuộc mô hình**:

1. **Put–Call Parity (quyền chọn kiểu Âu):** $C(K,T) - P(K,T) = S_0 - K e^{-rT}$. Vi phạm vượt phí tạo ra arbitrage ngay (và **Box spread** $(C_{K_1} - C_{K_2}) + (P_{K_2} - P_{K_1})$ chính là một khoản vay/cho vay lãi suất ngụ ý cố định).
2. **Đơn điệu theo strike (Vertical Spread $\ge 0$):** $-e^{-rT} \le \frac{\partial C}{\partial K} \le 0$.
3. **Tính lồi theo strike (Butterfly Spread $\ge 0$):** $\frac{\partial^2 C}{\partial K^2} \ge 0$ — bảo đảm mật độ xác suất trung lập rủi ro $q(K) \ge 0$.
4. **Không giảm theo tổng phương sai (Calendar Spread $\ge 0$):** Với $k = \ln(K/F_T)$ cố định, tổng phương sai $w(k, T) = \sigma_{\text{imp}}^2(k, T)\cdot T$ phải thỏa $\frac{\partial w}{\partial T} \ge 0$.

### Bảng cấu trúc vị thế Multi-Leg và dấu Greeks

| Chiến lược | Chân vị thế | Delta ($\Delta$) | Gamma ($\Gamma$) | Vega ($\mathcal{V}$) | Theta ($\Theta$) | Đặt cược chính |
|---|---|---:|---:|---:|---:|---|
| **Long Call / Put Vertical** | Long ATM, Short OTM | $\pm$ | Thấp | Thấp | Thấp | Hướng giá có trần lỗ/lãi |
| **Long Straddle / Strangle** | Long Call + Long Put | $\approx 0$ | **+** | **+** | **-** | Biến động thực tế $> \sigma_{\text{imp}}$ |
| **Long Butterfly / Short Iron Condor** | Short giữa, Long hai cánh | $\approx 0$ | **-** (quanh ATM) | **-** | **+** | Giá nằm yên trong biên, cắt đuôi rủi ro |
| **Calendar Spread** | Short gần, Long xa (cùng $K$) | $\approx 0$ | **-** ngắn hạn | **+** dài hạn | **+** ngắn hạn | Đường cong term structure phẳng/dốc lên |
| **Covered Call / PutWrite** | Long cổ phiếu + Short call (hoặc Short put đủ tiền mặt) | **+** | **-** | **-** | **+** | Thu phí biến động hàm ý (chịu rủi ro giảm sâu) |

---

## 3. Greeks bậc 1 và bậc 2 (Vanna, Volga, Charm)

Trong mô hình Black–Scholes–Merton (BSM), Greeks bậc 1 đo độ nhạy cục bộ, còn **Greeks bậc 2** đo cách hàng rào phòng hộ (*hedge ratio*) tự trôi khi thị trường biến động:

- **$\Delta = \frac{\partial V}{\partial S}$** (Delta) và **$\Gamma = \frac{\partial^2 V}{\partial S^2}$** (Gamma — độ cong của delta).
- **$\mathcal{V} = \frac{\partial V}{\partial \sigma}$** (Vega — độ nhạy theo implied vol).
- **$\Theta = \frac{\partial V}{\partial t}$** (Theta — hao mòn thời gian, đối trọng với Gamma).
- **Vanna** $= \frac{\partial \Delta}{\partial \sigma} = \frac{\partial \mathcal{V}}{\partial S} = -\phi(d_1)\frac{d_2}{\sigma}$: đo việc delta thay đổi ra sao khi **implied vol dịch chuyển** (cực quan trọng cho rủi ro skew).
- **Volga (Vomma)** $= \frac{\partial^2 V}{\partial \sigma^2} = \mathcal{V}\frac{d_1 d_2}{\sigma}$: đo độ lồi theo vol; quyền chọn xa tiền (*OTM wings*) có Volga dương lớn, là lý do các quỹ quản lý rủi ro sụp đổ chú ý đến cả skew lẫn kurtosis.
- **Charm (Delta Bleed)** $= \frac{\partial \Delta}{\partial t}$: tốc độ delta tự trôi về `0` hoặc `1` theo thời gian gần đáo hạn, tạo dòng tiền phòng hộ kỹ thuật của market maker quanh ngày hết hạn (*opex*).

### Ví dụ định lượng BSM & Greeks (*synthetic worked-theory, Python-verified*)

Xét quyền chọn mua/bán kiểu Âu với $S = 100, K = 100, T = 0.25\text{y}, r = 3\%, \sigma = 22\%$:
- $C = 4.7535$, $P = 4.0063$. Kiểm chứng Put–Call Parity: $C - P = 0.7472$ khớp chính xác với $S - K e^{-rT} = 0.7472$.
- $\Delta_C = 0.5490$, $\Gamma = 0.03599$, $\mathcal{V}_{\text{1 vol pt}} = 0.1980$, $\Theta_{\text{ngày}} = -0.0280$, $\text{Vanna} = -0.0237$, $\text{Volga}_{\text{1 pt}^2} = 0.00001$ (rất nhỏ tại ATM, tăng vọt tại hai cánh OTM).

---

## 4. Mô hình hóa Mặt cong Biến động (Volatility Surface)

Thực tế thị trường phủ nhận giả định $\sigma = \text{const}$ của BSM: **equity index có skew âm mạnh** (put OTM đắt hơn call OTM do nhu cầu bảo hiểm sụp đổ và đòn bẩy), còn **FX/crypto thường có smile cân hơn** với hai cánh béo (*fat tails*).

### 4.1. Công thức Breeden–Litzenberger (1978)

Đạo hàm bậc hai giá call theo strike cho ta trực tiếp **mật độ xác suất trung lập rủi ro** ngụ ý từ thị trường:

$$q(K) = e^{rT} \frac{\partial^2 C(K, T)}{\partial K^2} \approx e^{rT} \frac{C(K+\Delta K) - 2C(K) + C(K-\Delta K)}{\Delta K^2}$$

Trong Hình `25` (panel 2), khi áp dụng SVI skew $\rho = -0.70$ cho kỳ hạn `3m` ($S_0 = 100, r = 3\%$), tích phân mật độ $\int q(K)dK = 0.9982$ trên miền $[62, 138]$, giá trị nhỏ nhất $\min q(K) = 0.000093 > 0$ (xác nhận **không có butterfly arbitrage**), và xác suất đuôi trái $P(K \le 85)$ nhảy từ **`5.47%` (flat BSM)** lên **`7.14%` (SVI skew)**.

### 4.2. Raw SVI Parameterization (Gatheral & Jacquier)

Dưới biến log-moneyness $k = \ln(K / F_T)$, **Raw SVI** tham số hóa tổng phương sai $w(k) = \sigma_{\text{imp}}^2(k) T$ bằng đúng 5 tham số có ý nghĩa hình học rõ rệt:

$$w(k) = a + b\left\{\rho(k - m) + \sqrt{(k - m)^2 + \sigma_{\text{SVI}}^2}\right\}$$

- $a$: nâng/hạ mức phương sai tổng.
- $b \ge 0$: độ dốc hai cánh (khống chế độ béo đuôi).
- $\rho \in (-1, 1)$: độ lệch (*skew*) — $\rho < 0$ đẩy cánh trái put lên cao.
- $m$: dịch tâm smile theo trục ngang.
- $\sigma_{\text{SVI}} > 0$: độ bo tròn tại đáy ATM.

> **Ràng buộc Lee's Moment Formula:** Tốc độ tăng của $w(k)$ khi $|k| \to \infty$ không được vượt quá $2|k|$; tức $b(1 + |\rho|) \le 2$ (cần thiết để loại arbitrage bậc lớn và bảo đảm moment hữu hạn). Tham khảo điều kiện đủ *g(k) ≥ 0* trong [`arXiv:1204.0646`](https://arxiv.org/abs/1204.0646).

### 4.3. Local Volatility, Stochastic Volatility và Rough Volatility

| Họ mô hình | Động lực học cốt lõi | Ưu điểm | Điểm yếu / Lưu ý thực chiến |
|---|---|---|---|
| **Dupire Local Vol** | $\sigma_{\text{loc}}(S, t)$ là hàm tất định của giá & thời gian suy từ toàn bề mặt $C(K, T)$ | Khớp **chính xác 100%** giá mọi vanilla market option | Dự báo smile *phẳng dần* quá nhanh trong tương lai → định giá sai *cliquet/barrier* và skew hedge |
| **Heston (1993)** | Phương sai CIR: $dv_t = \kappa(\theta - v_t)dt + \xi\sqrt{v_t}dW_t^v$, corr $\rho$ | Có công thức bán giải tích (characteristic function), tái hiện skew động tự nhiên | Khó khớp chính xác độ dốc *short-dated skew* ($T < 1\text{m}$) do mũ $T^{0}$ vs $T^{-0.4}$ |
| **SABR (Hagan)** | $dF = \alpha F^\beta dW_1$, $d\alpha = \nu \alpha dW_2$, corr $\rho$ | Chuẩn công nghiệp cho **rates/swaptions & FX**, có xấp xỉ giải tích nhanh | Công thức Hagan có thể tạo $q(K) < 0$ ở cánh trái rất xa nếu không chỉnh sửa |
| **Rough Volatility** | Log-volatility dẫn dắt bởi fractional Brownian motion với chỉ số Hurst $H \approx 0.1$ ([`arXiv:1410.3394`](https://arxiv.org/abs/1410.3394)) | Tái tạo đúng quy luật lũy thừa ATM skew $\psi(T) \propto T^{H - 0.5} \approx T^{-0.4}$ của thị trường thật | Tốn chi phí mô phỏng do quá trình **không Markovian**; cần xấp xỉ kernel đa nhân tố |

---

## 5. Phòng hộ động (Dynamic Hedging), Gamma Scalping và Deep Hedging

### 5.1. Phương trình PnL tức thời của danh mục Delta-Hedged

Với vị thế long option được phòng hộ delta liên tục (giả định $r = 0$, implied vol cố định $\sigma_{\text{imp}}$, thị trường thực hiện biến động $\sigma_{\text{real}}$), khai triển Itô rút gọn cho:

$$d\text{PnL}_t \approx \frac{1}{2}\Gamma(S_t, t) S_t^2 \left(\sigma_{\text{real}}^2 - \sigma_{\text{imp}}^2\right) dt$$

- **Long Gamma** lãi khi **realized vol vượt implied vol** (ta liên tục bán khi giá tăng, mua khi giá giảm để giữ $\Delta = 0$).
- **Short Gamma** lãi khi thị trường êm hơn mức định giá hàm ý, nhưng chịu lỗ bậc hai khi xuất hiện bước nhảy (*jump risk*).

### 5.2. Kết quả mô phỏng phòng hộ rời rạc (*synthetic worked-theory, Python-verified*)

Dựa trên Hình `25` (panel 3 — `2,500` đường GBM cho call `3m` ATM, $S_0 = K = 100, r = 0, \sigma_{\text{imp}} = 22\%, C_0 = 4.3862, \Gamma_0 = 0.03621$):

| $\sigma_{\text{real}}$ | Carry lý thuyết $\frac{1}{2}\Gamma_0 S_0^2(\sigma_r^2 - \sigma_i^2)T$ | Phòng hộ hàng ngày ($N = 63$) | Phòng hộ hàng tuần ($N = 13$) |
|---:|---:|---:|---:|
| **14%** | -1.304 | -1.582 ± 0.559 | -1.606 ± 0.793 |
| **22%** (hòa vốn) | 0.000 | +0.006 ± 0.475 | -0.030 ± 0.986 |
| **28%** | +1.358 | +1.195 ± 0.791 | +1.151 ± 1.325 |

> **Hai tinh tế rất đáng nhớ cho phỏng vấn QT/QR:**
> 1. **Giảm sai số theo $1/\sqrt{N}$:** Phòng hộ hàng ngày ($N=63$) giảm gần một nửa độ lệch chuẩn PnL so với hàng tuần ($N=13$) tại điểm hòa vốn (`0.475` vs `0.986`), đúng tỷ lệ $\sqrt{13/63} \approx 0.454$.
> 2. **Tại sao mean MC lệch nhẹ khỏi xấp xỉ $\Gamma_0$ cố định?** Khi $\sigma_r = 14\% < 22\%$, giá lưu lại gần mức ATM $K = 100$ lâu hơn nên **dollar gamma trung bình thực tế lớn hơn $\Gamma_0$** → lỗ lớn hơn (`-1.582` so với `-1.304`). Ngược lại khi $\sigma_r = 28\% > 22\%$, giá khuếch tán xa ATM nhanh hơn → lãi nhỏ hơn (`+1.195` so với `+1.358`).

### 5.3. Carr–Madan Static Replication, Variance Swaps và Deep Hedging

- **Variance Swap & VIX:** Tổ hợp tĩnh các quyền chọn out-of-the-money có trọng số $1/K^2$ sao chép chính xác payoff **log-contract** $-2\ln(S_T/F)$, định giá phương sai kỳ vọng không phụ thuộc đường đi (miễn không có jumps lớn).
- **Dispersion Trading:** Short biến động chỉ số (*index vol*) + long biến động các cổ phiếu thành phần (*single-stock vol*) để đặt cược **tương quan ngụ ý** (*implied correlation*) đang cao hơn tương quan thực tế.
- **Deep Hedging ([`arXiv:1802.03042`](https://arxiv.org/abs/1802.03042)):** Thay vì lấy đạo hàm delta BSM không xét phí, mạng nơ-ron học chính sách phòng hộ trực tiếp trên mô phỏng có **chi phí giao dịch, giới hạn thanh khoản và thước đo rủi ro lồi (CVaR / entropic risk)**, tạo vùng *no-trade band* tự động.

---

## 6. Minh họa trực quan và Mô phỏng tương tác

- ![SVI Vol Surface, Breeden-Litzenberger & Gamma PnL](../assets/figures/25_quant_vol_surface_and_gamma_pnl.svg)
- [Visual Lab — SVI Vol Smile, Greeks & Gamma Scalping](../docs/visual-lab/index.html#sim=quant-vol-surface-hedging)

---

## 7. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Nếu $q(K) < 0$ tại một strike $K$, cấu trúc quyền chọn tĩnh nào cho phép kinh doanh chênh lệch giá không rủi ro?
2. Tại sao Vanna cực kỳ quan trọng đối với một bàn giao dịch quyền chọn cổ phiếu khi thị trường giảm mạnh kèm theo implied vol tăng vọt?
3. Trong bảng phòng hộ rời rạc ở Mục 5.2, nếu bổ sung phí giao dịch tỷ lệ trên mỗi lần rebalance cổ phiếu, tần suất phòng hộ tối ưu ($N^*$) sẽ thay đổi ra sao (liên hệ *Leland / Whalley–Wilmott*)?
