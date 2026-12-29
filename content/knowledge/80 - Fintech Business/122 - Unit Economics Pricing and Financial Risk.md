---
title: 122 - Unit Economics Pricing and Financial Risk
tags: [fintech/business, finance/unit-economics]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Unit economics, pricing và rủi ro tài chính

## Mục tiêu và phạm vi

Tiên quyết [[111 - Money Accounting and Financial Mathematics]], [[121 - Fintech Value Chain and Business Models]]. [S36] và [S37] là ví dụ disclosure để phân biệt volume, fees và interest. Các formulas quản trị và số minh họa dưới đây là mô hình giáo trình, không phải benchmark ngành, forecast hoặc chuẩn kế toán. Nguồn: [[140 - Verified Source Register]].

## 1. Chốt unit trước metric

Unit có thể là payment attempt, authorized payment, settled transaction, active merchant-month, loan vintage hoặc trading session. Chọn khác unit có thể đổi câu chuyện hoàn toàn.

Conversion per attempt khác per customer intent khi có retries. Một payment retry bị tính nhiều attempts khiến approval rate khác, trong khi chỉ một đơn vị sales. Lưu cả intent và attempt, định nghĩa denominator.

TPV/processed volume đo giá trị xử lý theo definition. Revenue đo phần thu nhập ghi nhận theo accounting policy. Gross revenue, net revenue, contribution và profit khác nhau. Chỉ lấy số trong annual report sau khi đọc definitions/notes, không dựa tên chart. [S36][S37]

## 2. Những công thức phải ghi điều kiện

| Metric | Quy ước học tập | Điều cần chốt |
|---|---|---|
| Take rate | Revenue được chọn / volume cùng scope | Gross/net, kỳ, currency, transaction set |
| Contribution | Revenue giữ lại − variable costs đã định nghĩa | Pass-through có bị trừ hai lần không? |
| Contribution per unit | Contribution / units cùng scope | Failed/retried/refunded units xử lý thế nào? |
| CAC | Acquisition costs đã phân bổ / acquired customers | Cohort, attribution, sales effort |
| Payback | Thời gian contribution tích lũy bù CAC | Retention, lag, cost allocation |
| LTV | Discounted expected future contribution theo cohort | Churn, loss, support, horizon, assumptions |

Không có một LTV/CAC “chuẩn tốt” áp dụng cho mọi model từ core-banking license tới consumer credit. Không đưa ngưỡng thần kỳ nếu thiếu nguồn và context.

## 3. Ví dụ payments tự tạo

Giả định một kỳ có TPV 1.000.000.000 VND; platform thu gross fee 20 bps; trả rail/processor 12 bps; chịu loss 3 bps; variable support 100.000 VND. Không có phí cố định khác trong mô hình.

| Hạng mục | Số tiền VND |
|---|---:|
| Gross revenue giả định | 2.000.000 |
| Rail/processor cost | 1.200.000 |
| Loss | 300.000 |
| Variable support | 100.000 |
| Contribution | 400.000 |

Chưa trừ salaries cố định, office, compliance cố định, capital/funding, taxes và những khoản bị loại khỏi giả định. Không gọi contribution là net profit. Nếu revenue đầu vào đã net rail cost, trừ rail lần nữa là double counting.

Đây là fixture số học đã kiểm tra, không phải biểu phí thị trường Việt Nam. Các đề bài sẽ dùng dữ liệu khác và không cung cấp đáp án.

## 4. Payment mix và routing

Average take rate có thể đổi vì merchant/product/country/payment-method mix, không chỉ do tăng giá. Phân rã theo cohort và weighted volume, không mean đơn giản các tỷ lệ có mẫu số khác nhau.

Một route rẻ hơn có thể có approval thấp, support cao hoặc settlement chậm; một route approval cao có thể làm fraud losses tăng. Objective nên bao gồm net economics và hard constraints như legality, limits, exposure và data permissions.

Không A/B test tiền thật khi chưa được phê duyệt. Bài học dùng offline scenario; giả định provider fees/failures có nhãn. Offline model không chứng minh uplift causal production.

## 5. Lending economics

Interest revenue không phải contribution. Trừ cost of funds, credit losses, acquisition, servicing và collections theo phạm vi; chú ý timing và recoveries. Net interest income là interest income trừ interest expense, không phải net profit. [S37]

EAD, PD/LGD, term và prepayment có thể đổi cash flow. Pricing cao hơn không chắc tăng lợi nhuận nếu adverse selection/default tăng. Muốn kết luận causal phải có data và thiết kế kiểm định phù hợp, không chỉ regression đẹp.

Theo cohort/vintage đủ maturity; không so loan mới giải ngân với loan đã đủ thời gian default. Expected loss khác realized loss; cash collections khác accrual income. Liên kết [[117 - Lending Credit and Model Risk]].

## 6. Trading/HFT economics

Các nguồn và costs có thể gồm spread capture, directional/inventory PnL, fees/rebates, adverse selection, hedge/borrow/funding, market data, connectivity, colocation, clearing/capital và nhân sự. Không cộng gross fill markouts thành net profit nếu còn inventory và financing.

Một thay đổi giảm latency có giá trị khi cải thiện outcomes trong regime hợp lệ sau costs/risk. “Nhanh gấp đôi” ở queue primitive không tự suy ra “lợi nhuận gấp đôi”. Capacity hữu hạn và market impact làm scaling khác với SaaS request throughput.

Hypothesis cần falsifier: sau cost/sensitivity hoặc giữ risk ngang nhau, lợi ích biến mất thì không được gọi là alpha. Xem [[119 - HFT Research and Performance Evidence]].

## 7. Cash và profit có thể khác hướng

Revenue có thể đã ghi nhận nhưng chưa thu; payouts có thể phải trả trước khi receipts available; reserves bị giữ; refund/chargeback có thể đến muộn. Profit-positive không đồng nghĩa treasury có cash đúng hạn.

Mô hình phải có cash-flow timing, restricted/unrestricted funds, prefunding và stress. Đừng dùng customer liabilities làm vốn không bị hạn chế. [[115 - Reconciliation Settlement and Treasury]] là prerequisite cho financial resilience, không chỉ bookkeeping.

## 8. Pricing và hợp đồng

Chốt billing event, currency, FX treatment, tiers, minimums, refunds, failed attempts, dispute fees, rounding, billing period và tax scope. Pricing page là summary; contract/usage definitions có thể quyết định việc thực thu.

Với usage tiers, làm rõ graduated vs volume pricing; threshold inclusive/exclusive; credits/adjustments áp vào kỳ nào. Một invoice tính sai tạo business incident dù payment gateway hoàn toàn khỏe.

Revenue recognition principal/agent, thuế và báo cáo pháp lý cần accounting expertise; không tự áp một gross/net policy từ doanh nghiệp khác. Disclosure công khai giúp học câu hỏi, không thay lời kết luận chuyên môn.

## 9. Sensitivity và unknowns

Thử các drivers như approval, fee, loss, delayed settlement, churn, review labor và volume concentration. Thay từng driver lẫn stress kết hợp có cơ sở; đừng gán xác suất cho scenario chưa có evidence.

Báo ba nhãn: observed từ nguồn, derived bằng formula, assumed để mô phỏng. Một spreadsheet tự nhất quán không chứng minh assumptions thật.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp tăng trưởng kép và biến động lợi nhuận đơn vị.*

```mermaid
flowchart LR
    Rev["Gross Revenue / Tx"] --> Sub["Minus Rail & FX Cost"]
    Sub --> Loss["Minus Fraud & Credit Loss"]
    Loss --> Supp["Minus Variable Support"]
    Supp --> CM["Contribution Margin"]
    CM --> Payback["CAC Payback & Stress Test"]
```

![Hình tổng hợp tăng trưởng kép và biến động lợi nhuận đơn vị.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Failure modes / chuẩn học

TPV được trình bày là doanh thu; double-count pass-through; denominator bỏ failed cases; cohort chưa mature; support cost coi bằng zero; loss bps trộn count với value; không mô hình payment lag; một top customer che concentration risk.

L0 hiểu units; L1 tính một scenario; L2 cohort/rail analysis; L3 economics của reliability/risk; L4 quyết định với uncertainty và stakeholder ownership.

Keywords: “TPV revenue take rate gross net”, “risk adjusted contribution margin payments”, “cohort LTV CAC payback”, “net interest income cost of funds credit losses”, “working capital prefunding settlement lag”, “principal versus agent revenue recognition”.

Thực hành PR-L0-05, PR-L3-03, PR-L4-02 tại [[131 - Practice Problems by Level]]. Đọc tiếp [[124 - Product Discovery and Build Buy Decisions]], [[123 - Vietnam and Global Regulatory Reading Map]].
