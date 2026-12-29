---
title: 166 - Wealth Portfolios Funds and Corporate Actions
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Wealthtech, portfolios, quỹ và corporate actions

## Mục tiêu và nguồn

Tiên quyết [[111 - Money Accounting and Financial Mathematics]], [[118 - Capital Markets and HFT Mechanics]], [[164 - Fixed Income Curves Duration and Credit]]. Nguồn [S51] CFA asset allocation, [S60] DTCC corporate actions, [S18] custody/settlement. Thiết kế workflow là tổng hợp engineering, không một chuẩn suitability chung mọi jurisdiction. Xem [[140 - Verified Source Register]].

## 1. Wealthtech là quản lý mục tiêu/nghĩa vụ, không chỉ chart giá

Một portfolio có beneficial owner, investment mandate, objectives, horizon, liquidity needs, risk constraints, legal/tax context và eligible instruments. Risk willingness khác financial ability to absorb losses. Bảng hỏi ngắn không tự chứng minh advice suitability.

CFA phân biệt strategic asset allocation với implementation lựa chọn instruments/funds; asset-only, liability-relative và goals-based approaches giải những câu hỏi khác nhau. [S51]

Robo-advisor vẫn phải xử lý dữ liệu/consent, constraints, trade authorization, fees, corporate actions, execution và reporting. Model weights không tự là lệnh hợp lệ.

## 2. Portfolio accounting

Positions phải trace lots/transactions/corporate events theo policy. Cash bao gồm settled/unsettled/restricted; trade-date và settlement-date views khác nhau. Holdings snapshot thiếu history không đủ giải thích cost basis hoặc gains.

NAV = giá trị assets − liabilities trong measurement scope, trước/chọn fee/accrual treatment theo policy. NAV per unit chia cho units outstanding tại valuation cut-off. Không chia cho user count hay subscribed units chưa có hiệu lực.

Subscriptions/redemptions có dealing cut-off, pricing point, settlement và eligibility; fund order acceptance không có nghĩa biết final NAV ngay. ETF market price cũng không luôn bằng NAV. Bài thiết kế phải chốt loại quỹ/instrument, không dùng một flow cho tất cả.

## 3. Return đo ở đâu?

Time-weighted return nhằm loại tác động timing external flows theo phương pháp xác định; money-weighted return/IRR phản ánh timing/amount các flows của investor. Profit tiền không thay performance percentage.

NAV return cần distributions và unit-price adjustments phù hợp. Chia cổ tức làm giá giảm không tự là economic loss nếu cash received được tính đúng. Hai metrics khác cash-flow convention không so trực tiếp.

Ví dụ giả lập portfolio weights 60%/40%, one-period asset returns 10%/2%, không fees/cash flows/rebalancing: portfolio return 6,8%. Nếu volatilities 20%/10%, correlation 0,25, variance theo covariance formula là 0,0184. Đây là model arithmetic, không forecast hay recommended allocation.

## 4. Allocation, constraints và estimation error

MVO có objective expected return trừ risk penalty với covariance matrix và constraints. Outputs có thể nhạy mạnh với small input changes và concentrated; CFA nêu đây là limitations quan trọng. [S51]

Expected returns, correlations, liquidity và tail behavior là estimates. Constraints có thể gồm long-only, max weights, eligible assets, turnover, liability matching và cash reserve. Không coi solver status optimal là “portfolio tối ưu cho khách” nếu objective hoặc inputs sai.

Risk budget, factor exposures và stress scenarios giúp nhìn risk không chỉ weights. Nhiều assets tên khác nhau có thể cùng một risk factor; diversification không được suy từ số ticker.

## 5. Rebalancing là một workflow có chi phí

Policy có thể theo calendar, drift bands hoặc cash flows, nhưng cần define tolerances và transaction/FX/tax costs. Không trade mỗi lần weights chệch chút nếu benefit không bù costs.

Chuyển target weights thành orders cần current holdings, pending orders, prices, lot sizes, available cash, settlement constraints và investor mandate. Nếu prices đổi giữa plan và execution thì cần revalidation policy, không blind execute.

Rerun planner sau timeout có thể tạo overlapping orders nếu pending state không rõ. Trade execution cần cùng order identity/risk principles như [[114 - Reliable Financial APIs and Events]].

## 6. Corporate actions

DTCC mô tả announcement, entitlement information, instructions và payment collection/allocation/reporting cho distributions, redemptions và reorganizations. Đây là lifecycle service, không chỉ adjust historical prices. [S60]

| Nhóm | Điều cần lưu | Failure nguy hiểm |
|---|---|---|
| Distribution/dividend | Record/ex/pay dates, entitlement, currency | Cộng tiền hai lần hoặc sai eligible holdings |
| Split/consolidation | Ratio, fractional treatment, security identity | Quantity đổi nhưng cost history sai |
| Voluntary election | Options, customer instruction, deadline | Miss election hoặc default không công bố |
| Redemption/reorganization | Old/new instruments, cash/security legs | Mất linked positions/obligations |
| Corrections/cancellations | Event version và supersession | Apply cả original và corrected event |

Dates/terms theo market/instrument event source; không nói record date luôn ex-date cho mọi jurisdiction. Keep raw announcement, source/version, eligible positions snapshot, elections và allocations.

## 7. Custody, beneficial owner và segregation

Broker/wealth app ledger hiển thị beneficial entitlements có thể khác omnibus account tại custodian. Đối soát số lượng securities và cash ở các layers; không chỉ net asset value.

Custodian record, settlement instructions, corporate actions và customer subledger phải reconcile. Một total shares đúng có thể che phân bổ sai giữa customers. Asset segregation/legal protection không tự chứng minh từ một database tenant_id; cần legal/custody structure.

## 8. Fees, advisory value và business

AUM, net inflows, active funded accounts, fees và revenue là các metrics khác nhau. Market tăng có thể làm AUM tăng dù không có net flows; không gán toàn growth cho acquisition.

Pricing theo AUM/subscription/performance/transactions có incentives khác nhau; performance fee cần benchmark/hurdle/high-water-mark và agreement đúng nếu product sử dụng. Không áp các cơ chế này như mặc định mọi quỹ.

Explainability của recommendation phải nói assumptions/risk, không hứa returns. Human review không giải quyết model issue nếu reviewer chỉ bấm approve mà không thấy evidence.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp lãi kép và độ kéo giảm biến động đối với danh mục đầu tư.*

```mermaid
flowchart LR
    Hold["Custody Holdings"] --> CA["Corporate Actions Engine"]
    CA --> NAV["NAV & Cash-Flow Separation"]
    NAV --> Opt["Constrained Rebalancing"]
    Opt --> Rep["Client Return Attribution"]
```

![Hình tổng hợp lãi kép và độ kéo giảm biến động đối với danh mục đầu tư.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. L0–L4 và keywords

L0: holdings/cash/NAV/returns. L1: portfolio book và một synthetic rebalance contract. L2: subscriptions/redemptions/corporate actions/custody reconciliation. L3: risk attribution, optimizer stability, constraints và execution costs. L4: operating model, advice scope, custody/fees và control ownership.

Keywords: “investment policy statement suitability risk capacity”, “NAV fund subscription redemption dealing cut off”, “time weighted money weighted return”, “mean variance optimization estimation error constraints”, “portfolio rebalancing turnover transaction costs”, “corporate actions entitlement election record date”, “omnibus custody beneficial owner reconciliation”.

Đề chuyên ngành tại [[108 - Industry Coverage Matrix]]. Liên hệ [[115 - Reconciliation Settlement and Treasury]], [[122 - Unit Economics Pricing and Financial Risk]], [[123 - Vietnam and Global Regulatory Reading Map]].
