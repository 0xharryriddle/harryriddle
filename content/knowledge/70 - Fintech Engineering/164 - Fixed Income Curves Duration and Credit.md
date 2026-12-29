---
title: 164 - Fixed Income Curves Duration and Credit
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Fixed income: cash flows, đường cong lãi suất và độ nhạy

## Mục tiêu và nguồn

Đọc [[111 - Money Accounting and Financial Mathematics]], [[107 - Probability Statistics and Evidence Foundations]], [[118 - Capital Markets and HFT Mechanics]]. Nguồn [S50]/[S70] CFA Institute về valuation/duration, [S45] IRRBB; formulas được định nghĩa theo assumptions. Xem [[140 - Verified Source Register]]. Đây không phải lời khuyên mua trái phiếu.

## 1. Instrument dictionary trước pricer

Một bond cần issuer/security ID, face value, currency, coupon structure, schedule, accrual/day count, issue/maturity dates, settlement convention, redemption, option features và credit terms. Ticker không đủ identity; price quote có thể trên 100 face hoặc monetary amount cho một position.

Fixed coupon, floating rate, zero coupon, inflation-linked và callable bonds khác cash-flow logic. Không đưa tất cả vào cùng `coupon_rate` rồi kỳ vọng một công thức PV giải được.

Schedule generation cần calendar và business-day adjustment; payment date và accrual period không nhất thiết cùng cách dịch. Preserve unadjusted/adjusted dates khi contract cần, không chỉ final timestamp.

## 2. Discounted cash flows

Nếu cash flows CF_i đã xác định tại times t_i và discount factors D(0,t_i) phù hợp, P_dirty=ΣCF_i D(0,t_i). Đây là valuation theo curve/model assumptions, không bảo đảm observable executable price.

Trong mô hình flat annual yield y, yearly payments: P=ΣCF_t/(1+y)^t. Với frequency m phải đổi periodic rate và số kỳ nhất quán, không chia lãi rồi quên fractional periods.

Ví dụ giả lập zero coupon trả 1.000 sau hai năm, annual yield 5%: giá khoảng 907,029478. Với annual coupon 50 và principal 1.000 sau hai năm, y=5% thì giá 1.000; nếu y=6%, giá khoảng 981,666073. Không coi y này là market quote.

## 3. YTM không phải return chắc chắn

YTM là một rate nội tại equate PV cash flows với price theo convention. CFA nêu realized return bằng YTM chỉ khi các assumptions như giữ tới maturity, cash flows đầy đủ đúng hạn và reinvest coupons ở YTM được đáp ứng. [S50]

YTM gộp term structure thành một số nên không thay discount curve cho derivatives hoặc multiple cash-flow valuations nhất quán. Hai bonds cùng YTM có thể khác duration/credit/liquidity/call risk.

Finding yield là root-finding problem. Phải chốt domain, compounding, price definition, settlement/accrual và monotonicity assumptions; failure không được trả y=0 như “ước lượng”.

## 4. Clean, dirty và accrued interest

Dirty/full price bao gồm accrued interest; clean/flat quote thường loại phần đó. Accrued interest theo coupon fraction và day count của contract; không tự dùng Actual/Actual vì “có ngày”. [S50]

Nếu pricer dùng clean nhưng risk report dùng dirty, quantities phải được chuyển rõ. Quote 99 không phải 99 currency units cho mọi position: cần face/notional multiplier và quote basis.

Ex-coupon conventions, irregular stubs và settlement dates làm accrued khác simple elapsed-day guess. Bài L1 có thể giới hạn coupon dates; bài L2 cần mô hình interval và calendar có contract rõ.

## 5. Discount, spot, forward curves

Discount factor D(0,t) là PV của một đơn vị trả tại t trong model. Zero/spot rates là một cách biểu diễn D theo compounding convention. Forward rate giữa hai maturities có thể derived từ tỷ lệ discount factors trong mô hình no-arbitrage đã chọn.

Ví dụ formula đơn giản continuously compounded forward f(t1,t2)=−ln[D(0,t2)/D(0,t1)]/(t2−t1). Không dùng rate arithmetic average thay log/discount relation. Discount và projection curves có thể khác trong collateralized multi-curve markets; không mặc định một curve dùng cho mọi leg.

Bootstrap cần instruments, quote conventions, calendars và interpolation/extrapolation policy. Giá output tái khớp input instruments trong tolerance là kiểm tra cần, chưa đủ chứng minh extrapolation hay risk đúng.

## 6. Duration, DV01 và convexity

Macaulay duration của fixed positive cash flows là PV-weighted average payment time. Modified duration cho annual yield: D_mod=D_mac/(1+y), hoặc tổng quát D_mac/(1+y/m) khi D_mac/y convention tương thích.

Derivative definition cần nói rõ: D_mod=−(1/P)(dP/dy), không phải unnormalized dP/dy. First-order ΔP≈−P D_mod Δy. DV01 theo magnitude convention ≈P D_mod×0,0001; signed sensitivity có thể âm, phải ghi convention. [S70]

Bond coupon example ở trên tại y=5%: D_mac≈1,952381 năm, D_mod≈1,859410, DV01≈0,185941 monetary units per bp. Đây là derivative của valuation model giả lập, không hedge ratio cho futures thật.

Convexity C=(1/P)d²P/dy²: ΔP/P≈−D_mod Δy+0,5 C(Δy)². Nó là local expansion, không exact cho large shocks; callable/option-dependent cash flows cần effective/curve measures, không áp fixed-flow formulas mù.

Key-rate duration phân rã sensitivities vào tenor shocks; hedge dùng tổng duration có thể bỏ curve-shape risk. Không cộng risk chỉ theo notional mà bỏ units/correlation/basis.

## 7. Credit và liquidity

Promised cash flows khác expected/default-adjusted flows. Credit spread, recovery assumptions, seniority, covenants, collateral và liquidity có thể ảnh hưởng price. Default-free discount model không làm corporate bond default-free.

Spread-to-benchmark không luôn thuần credit loss: liquidity, options, conventions/model cũng góp phần. Không biến yield difference thành PD mà không loss/recovery/horizon assumptions.

Repo/collateral financing và margin calls tạo cash-flow/risk layer riêng. Cheap funding có thể mất trong stress; mark-to-market loss có thể đòi funds ngay dù intend hold-to-maturity.

## 8. Controls và data quality

| Lỗi | Dấu hiệu | Check cần |
|---|---|---|
| Quote basis sai | Position PV lệch theo factor cố định | Face/price multiplier/scale |
| Schedule sai | Accrual/coupon mismatch | Calendar/stub/day-count version |
| Curve units sai | DV01/yield không hợp lý | Percent vs decimal/bp, compounding |
| Missing credit assumptions | PV “chắc chắn” của issuer rủi ro | Model scope và expected vs promised |
| Risk bump không nhất quán | Sensitivity đổi mạnh theo epsilon | Finite-difference convergence, analytic comparison |

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp đường cong giá–lợi suất, Modified Duration và Convexity.*

```mermaid
flowchart LR
    CF["Coupon & Principal Schedule"] --> Curve["Discount Curve"]
    Curve --> Price["Clean / Dirty Price"]
    Price --> Sens["DV01, Duration, Convexity"]
    Sens --> Spread["Credit Spread & Liquidity Risk"]
```

![Hình tổng hợp đường cong giá–lợi suất, Modified Duration và Convexity.](../assets/figures/05_bond_duration_convexity.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. L0–L4 và keywords

L0: đọc cash-flow timeline và price/yield. L1: một fixed/zero bond pricer trong conventions rõ. L2: schedule/curves/quotes và risk reports. L3: multi-curve/key-rate/credit/option sensitivity, numerical validation. L4: valuation governance, model reserves, liquidity/funding và reporting ownership.

Keywords: “bond clean dirty price accrued interest day count”, “discount factor zero forward yield curve bootstrap”, “Macaulay modified duration DV01 PVBP”, “convexity key rate duration”, “credit spread recovery liquidity risk”, “curve interpolation calibration residual”.

Assessment theo miền tại [[108 - Industry Coverage Matrix]]. Liên hệ [[161 - Bank ALM Capital and Liquidity]], [[119 - HFT Research and Performance Evidence]], [[122 - Unit Economics Pricing and Financial Risk]].
