---
title: 165 - Derivatives Options Greeks and Exotic Payoffs
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Phái sinh, options, Greeks và payoffs phụ thuộc đường đi

## Tiên quyết và nguồn

Đọc [[164 - Fixed Income Curves Duration and Credit]], [[107 - Probability Statistics and Evidence Foundations]], [[118 - Capital Markets and HFT Mechanics]]. Nguồn [S71] CFA no-arbitrage/options, [S64] MIT BSM derivation, [S52] OCC disclosure overview; tra [[140 - Verified Source Register]]. Công thức minh họa chỉ đúng trong model assumptions, không live trading advice.

## 1. Forward, future, swap, option

Forward khóa terms cho giao dịch tương lai giữa các bên theo contract. Futures có standardization/margin/settlement machinery của venue/CCP. Swap trao đổi streams of cash flows. Option cho holder quyền theo terms, writer có nghĩa vụ khi exercised/assigned hợp lệ.

Notional không đồng nghĩa capital paid hoặc max loss. Một swap có large notional nhưng current PV nhỏ vẫn có future exposure; một option premium nhỏ vẫn tạo large writer risk. Contract multiplier, settlement type, currency, fixing source/date, calendars và fallback clauses là dữ liệu bắt buộc.

No-arbitrage trong model không có nghĩa mọi price gap có thể khai thác: costs, funding, shorting/access, latency và model errors có thể làm apparent opportunity biến mất.

## 2. Payoff, value và PnL

European call payoff tại expiry là max(S_T−K,0); put là max(K−S_T,0), trước multiplier và fees. Option value trước expiry khác payoff hiện tại; PnL còn initial premium, hedge costs/funding và mark convention.

American exercise có thể xảy ra trước expiry theo terms; European chỉ tại exercise time quy định. Cash vs physical settlement khác obligations. OCC overview chỉ là entry point disclosure, chưa đủ pin tất cả exercise/assignment rules cho một product. [S52]

Risk-neutral expectation là pricing measure trong no-arbitrage framework, không dự báo thực-world xác suất thắng của người giao dịch. [S71]

## 3. Replication và risk-neutral pricing

Nếu hai portfolios có cash flows giống nhau ở mọi state trong model, law of one price dẫn đến cùng current value dưới assumptions. Pricing cần tradable replicating instruments, financing/shorting assumptions và distribution/process. [S71]

Một European contingent claim trong model đơn giản V_0=discount×E_Q[payoff]. P và Q measures phục vụ câu hỏi khác nhau; historical mean drift không tự đi vào discounting equation thay risk-free rate.

Put–call parity cho European options không dividend trong mô hình: C−P=S_0−K e^(−rT). Đây là consistency condition của assumptions; American/dividend/settlement/funding khác cần điều chỉnh. Không dùng parity thiếu contract details làm tín hiệu live.

## 4. BSM: biết công thức cùng assumptions

Mô hình no-dividend European call với S,K>0; T>0; σ>0; constant r,σ; geometric Brownian motion và frictionless continuous-hedging assumptions:

C=S N(d1)−K e^(−rT)N(d2)

d1=[ln(S/K)+(r+σ²/2)T]/(σ√T); d2=d1−σ√T.

N là standard normal CDF. Put có thể dùng parity hoặc công thức đối xứng. T=0/σ=0 là boundary cases phải định nghĩa riêng, không chia zero. [S64][S71]

Ví dụ tự tạo S=100, K=100, r=5% continuous annual, σ=20% annual, T=1 năm, không dividend: call≈10,450584; put≈5,573526; call delta≈0,636831. Không là option quote thực, không kỳ vọng return.

BSM assumptions không mô tả hết jumps, stochastic volatility, discrete hedging, transaction costs, funding/counterparty risk. Implied volatility là parameter khớp price trong model, không observed future volatility chắc chắn. Smile/surface không phẳng là cảnh báo model simplification. [S71]

## 5. Greeks là local sensitivities

| Greek | Định nghĩa ý nghĩa | Dễ nhầm |
|---|---|---|
| Delta | Đạo hàm value theo underlying | Hedge ratio không loại mọi risk |
| Gamma | Đạo hàm delta theo underlying | Delta-neutral vẫn chịu nonlinear moves |
| Vega | Sensitivity theo volatility parameter | Per 1.0 vol hay 1 vol-point phải chốt |
| Theta | Sensitivity theo passage of time convention | Calendar time và time-to-expiry có dấu khác |
| Rho | Sensitivity theo rate | %/bp basis và curve bump khác nhau |

ΔV≈Δ ΔS+0,5Γ(ΔS)²+Vega Δσ+Theta Δt+Rho Δr chỉ là local approximation, bỏ cross terms/higher orders. Thay một parameter và giữ mọi thứ khác cố định không luôn mô phỏng market move thật. [S71]

Finite differences cần step size/error trade-off và consistent recalibration rule. “Bump vol” phải định nghĩa frozen surface hay strike/delta coordinates; nếu không, hai correct calculators có thể trả sensitivities khác do contract khác.

## 6. Swaps, caps/floors và swaptions

Interest rate swap so PV các legs theo schedules/projection/discount curves; reset/fixing chưa biết khác historical fixing đã có. Một swaption là option trên swap; payer/receiver khác quyền pay-fixed/receive-fixed. Cap/floor có thể phân thành caplets/floorlets theo terms. [S71]

Không dùng equity BSM pricer nguyên xi cho mọi rate option: underlying, day-count adjustment, notional, discounting và model assumptions thay đổi. Negative rates có thể làm lognormal model không áp trực tiếp; chọn model phải có scope và calibration, không clamp rates về zero để hết lỗi.

## 7. Exotic/path-dependent payoff taxonomy

Asian payoff phụ thuộc average theo fixing schedule; barrier phụ thuộc chạm mức theo monitoring rule; lookback phụ thuộc extrema; digital có discontinuity theo event; basket phụ thuộc nhiều underlyings/correlation. Đây là definitions của payoff families, không một product contract duy nhất.

Mô hình ví dụ barrier phải chốt knock-in/out, up/down, observation times, inclusivity tại barrier, rebates và settlement. Discrete observation khác continuous monitoring; missing fixing không được auto-fill bằng giá cuối nếu contract không nói vậy.

Autocallable/structured products kết hợp conditional redemption/coupons/barriers và issuer credit. Một spreadsheet payoff đẹp không chứng minh suitability hay hedgeability; counterparty/issuer risk và liquidity cần riêng.

Numerical methods có tree, Monte Carlo, PDE hoặc analytical special cases. MC vanilla European estimator không tự xử lý optimal early exercise; path discretization và regression/decision error phải đánh giá tách khỏi sampling error.

## 8. Engineering controls và business

Version contract trước pricing: terms, schedules, fixings, market snapshot, curves/surface, model, numerical parameters. Kết quả cần PV/Greeks, status/error, uncertainty/residuals và provenance.

Sales margin, hedging PnL, funding/credit adjustments, margin liquidity và capital costs khác nhau. “Được giá theoretical” không chứng minh trade có lời sau hedging/costs. No-arbitrage checks là model-consistency tests, không replacement cho independent valuation.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp payoff quyền chọn Call, giá trị BSM và độ nhạy Delta.*

```mermaid
flowchart LR
    Spec["Payoff & Fixing Schedule"] --> Model["BSM / Local Vol / MC"]
    Model --> PV["Present Value & PnL"]
    Model --> Gr["Greeks (Delta, Gamma, Vega)"]
    PV --> Val["Numerical Convergence Check"]
    Gr --> Val
```

![Hình tổng hợp payoff quyền chọn Call, giá trị BSM và độ nhạy Delta.](../assets/figures/06_options_payoff_and_bsm_value.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Level progression và keywords

L0 phân biệt rights/obligations/payoff. L1 implement một payoff/pricer giả lập với boundary tests. L2 calendars/fixings/Greeks/position aggregation. L3 smile, early exercise, path dependence, numerical convergence và model risk. L4 chọn scope sản phẩm, valuation control và business/risk ownership.

Keywords: “no arbitrage replication risk neutral measure”, “Black Scholes Merton assumptions put call parity”, “delta gamma vega theta rho units”, “implied volatility smile surface”, “Asian barrier digital lookback basket option”, “Monte Carlo discretization early exercise”, “swaption caplet projection discount curve”.

Đề nhánh/interview tại [[108 - Industry Coverage Matrix]]. Liên hệ [[119 - HFT Research and Performance Evidence]], [[117 - Lending Credit and Model Risk]], [[122 - Unit Economics Pricing and Financial Risk]].
