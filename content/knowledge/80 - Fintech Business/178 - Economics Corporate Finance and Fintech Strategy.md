---
title: 178 - Economics Corporate Finance and Fintech Strategy
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Kinh tế học, corporate finance và chiến lược fintech

## Tiên quyết và evidence

Đọc [[111 - Money Accounting and Financial Mathematics]], [[121 - Fintech Value Chain and Business Models]], [[122 - Unit Economics Pricing and Financial Risk]]. [S74] Federal Reserve monetary-policy transmission (US scope); [S75] MIT capital budgeting; [S44] Bank of England money creation. Không biến mandates Mỹ/Anh thành quy định NHNN. [[140 - Verified Source Register]].

## 1. Rates, inflation và transmission

Policy rate ảnh hưởng short-term funding và broader financial conditions qua nhiều channels; lending/asset prices/FX/demand còn kỳ vọng, risk premia và balance-sheet conditions. [S74] Không có deterministic rule “rate tăng thì mọi asset giảm”.

Nominal cash flows/rates cần nhất quán; real returns điều chỉnh inflation. Inflation index đo basket/period cụ thể, không giá mọi người cùng trải nghiệm. Currency depreciation, domestic inflation và relative purchasing power khác nhau.

Bank lending tạo deposit trong cơ chế BOE giải thích, nhưng bị constrained bởi capital, liquidity, profitability, risk và policy; không “nhận100 gửi rồi tự do cho vay vô hạn”. [S44]

## 2. Firm value và capital budgeting

Dự án được đánh giá theo incremental cash flows so with/without project; sunk cost không cash flow tương lai do quyết định mới, opportunity cost và working capital phải có. Accounting earnings khác cash timing. [S75]

NPV=CF0+ΣCF_t/(1+r_t)^t khi r_t biểu diễn discount rate phù hợp cho maturity/risk, hoặc dùng discount factors theo model. Ví dụ giả lập đầu tư100 hôm nay, nhận40 mỗi cuối năm trong3 năm, flat rate10%: NPV≈−0,525920. Không phải project thật hay projection đã validate.

Payback bỏ cash flows sau cutoff; IRR có thể multiple/no root hoặc ranking sai khi scale/timing khác. MIT nhấn không dùng company-wide cost of capital cho mọi project khác risk. [S75]

## 3. Capital structure và funding

Debt có repayment/interest/covenants; equity residual claim và dilution; convertible/venture terms có contingencies. Raise tiền không revenue. Funding runway khác profitability; fast growth cần working capital và loss reserves có thể làm cash runway ngắn dù gross margin dương.

Textbook WACC với market weights và deductible debt-interest assumption: E/(D+E)r_e+D/(D+E)r_d(1−tax rate). Ví dụ synthetic60% equity cost12%,40% debt cost6%,tax20% cho9,12%. Không rate mặc định startup/fintech, không chứng minh tax deductibility thực tế. [S112]

WACC này dùng với free cash flows tới tất cả capital suppliers, sau operating tax nhưng trước interest/debt repayments; không trừ interest khỏi cash flows rồi lại discount bằng WACC có tax shield vì sẽ trộn valuation bases. Cash flows riêng cho equity cần cost of equity và debt-flow treatment tương ứng. [S112] Weights phải là target market-value structure phù hợp risk của project, không tự là tỷ lệ của khoản funding mới hoặc book balance sheet. Nếu leverage/risk thay đổi mạnh qua thời gian, một constant WACC có thể không phù hợp; APV tách unlevered value và financing side effects trong assumptions của nó.

CAPM là model expected return theo systematic beta trong assumptions, không universal startup valuation method. Tail/funding/liquidity risks và capital constraints có thể làm simple discount-rate approach thiếu thông tin quyết định.

## 4. Business model phải đi theo value chain

PSP/acquirer, lender, broker, custodian, insurer, data provider và SaaS bán khác services, chịu khác liabilities. “Fintech platform” không xác định buyer, budget hoặc regulated actor. Chốt ai chịu loss, ai có float, ai settle và ai support khi partner outage.

Revenue unit có thể transaction, account, AUM, premium commission hoặc software usage. GMV/TPV/AUM/premiums không revenue; net vs gross recognition cần accounting policy. Market-size analysis dùng source-defined population/activity, không cộng overlapping segments.

## 5. Strategy và discovery

Pain evidence: observed workflow, documented costs/failures, budget ownership và switching constraints. Interview statements là self-report; không fabrication quotations/traction. Hypothesis cần test plan và kill criterion riêng, không “nguồn uy tín chứng minh khách sẽ mua”.

Build/buy/partner so capability, total operating costs, integration, data rights, compliance responsibilities, concentration và exit. Moat có thể distribution, trust, licenses/relationships, workflow integration hoặc proprietary permitted data; “AI/blockchain” tự nó không moat.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp độ nhạy chiết khấu tương tự phân tích NPV/WACC doanh nghiệp.*

```mermaid
flowchart LR
    Macro["Monetary Policy & Rates"] --> CF["Project Cash Flows & Timing"]
    CF --> Disc["WACC / Discount Factor"]
    Disc --> NPV["NPV & Downside Stress"]
    NPV --> Stop["Decision Packet & Kill Gate"]
```

![Hình tổng hợp độ nhạy chiết khấu tương tự phân tích NPV/WACC doanh nghiệp.](../assets/figures/05_bond_duration_convexity.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Decision under uncertainty

Scenario/base/downside/sensitivity không probability forecast nếu chưa estimate probabilities. NPV positive trong base không trả lời liquidity in downside. Value-of-information giúp quyết định nghiên cứu thêm ở assumption làm đổi decision, không kéo dài research vô hạn.

L0 money/inflation/flows. L1 unit economics. L2 NPV/cohort/funding bridge. L3 scenario/constraint/partner risk. L4 phân bổ vốn, strategic trade-offs, product scope và stop criteria có evidence.

Keywords: “monetary transmission policy rate risk premium”, “incremental cash flows NPV working capital sunk cost”, “WACC CAPM project cost of capital assumptions”, “fintech value chain unit economics funding liquidity”, “build buy partner switching cost customer discovery”.

Đề tại [[108 - Industry Coverage Matrix]], học cùng [[161 - Bank ALM Capital and Liquidity]], [[169 - Financial Reporting Audit Tax and E Invoicing]].
