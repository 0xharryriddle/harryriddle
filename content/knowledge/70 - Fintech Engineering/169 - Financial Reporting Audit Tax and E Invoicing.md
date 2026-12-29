---
title: 169 - Financial Reporting Audit Tax and E Invoicing
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Financial reporting, kiểm toán, thuế và hóa đơn

## Tiên quyết, level và nguồn

Đọc [[111 - Money Accounting and Financial Mathematics]], [[113 - Ledger Design and Invariants]], [[115 - Reconciliation Settlement and Treasury]]. L0 statements/cash; L1 postings; L2 close/tax workflow; L3 multi-entity/valuation/audit; L4 accounting-policy và control ownership. IFRS9/15/17/IAS21/IAS7 được đọc từ bản Issued2021 [S86]–[S90]; các trang lịch sử sửa đổi [S53]–[S57]/[S80] không phải consolidated full text hiện hành. Nguồn Việt Nam [S106][S107], auditing Mỹ [S109]; chi tiết [[140 - Verified Source Register]].

## 1. Subledger đến financial statements

Operational event → domain subledger → accounting mapping → GL → trial balance → adjustments/consolidation → statements/disclosures. Source amount, currency, posting date, effective date, legal entity, account và dimensions phải trace được. Cân debit/credit là necessary không sufficient: posting cùng sai vào hai accounts vẫn cân.

Balance sheet là stock tại reporting date; income statement là flows của kỳ; cash-flow statement giải thích cash/cash equivalents movements; statement of equity và notes giải thích owners/other changes/policies. Không cộng stock across days như revenue.

Intercompany elimination không xóa source books; giữ entity-level records và consolidation layer. Một group có cash không có nghĩa mọi entity được tự sử dụng: legal restrictions, currency và ring-fencing quan trọng.

## 2. Accrual và revenue

Thu tiền trước khi cung cấp dịch vụ có thể tạo obligation, không auto revenue. IFRS15 dùng contract, performance obligations, transaction price, allocation và recognition khi/as obligation satisfied. Principal/agent, variable consideration và contract modifications cần judgment theo facts, không chọn gross revenue cho dashboard đẹp. [S87]

Billing invoice, receivable, recognized revenue và cash receipt là các states riêng. Refund/cancellation ảnh hưởng contract, tax document, accounting và payment khác thời điểm; không một status refunded thay hết.

Ví dụ giả lập prepaid service 12 triệu cho 12 tháng đồng đều, giả định một obligation satisfied evenly và không yếu tố khác: sau một tháng recognized 1 triệu, remaining obligation 11 triệu. Đây là assumption-based worked example, không rule cho mọi SaaS/insurance contract.

## 3. Financial instruments và ECL

IFRS9 bản đọc phân loại dựa business model và contractual cash-flow characteristics. Amortised cost/FVOCI/FVTPL không tùy đặt label theo ý muốn; SPPI và exceptions/designations phải đánh giá theo hợp đồng. [S86]

12-month ECL không có nghĩa chỉ tính cash shortfalls trong 12 tháng: nó là phần lifetime shortfalls do default có thể xảy ra trong 12 tháng sau reporting date, probability-weighted. Lifetime ECL mở horizon default qua expected life. SICR, credit-impaired, staging và simplified approaches cần scope đúng. [S86, B5.5.43]

PD×LGD×EAD một kỳ là simplified loss calculation, không toàn bộ implementation IFRS9. Scenario weighting, discounting, forward-looking information, contractual terms, modifications và validation vẫn cần.

## 4. FX và cash-flow presentation

Functional currency phản ánh primary economic environment; presentation currency có thể khác. IAS21 bản đọc: monetary items dùng closing rate; non-monetary historical cost dùng transaction-date rate; fair-value non-monetary dùng rate tại valuation date. Không revalue mọi historical item cùng closing FX. [S89]

IAS7 phân cash flows operating/investing/financing; noncash transactions không trở thành cash chỉ vì journal balanced. Indirect bridge điều chỉnh profit cho noncash/working-capital và classification effects. [S90]

IFRS18 và amendments IAS7 thay một số presentation requirements; trước áp thực tế phải pin applicable annual period, adoption và bản chuẩn cập nhật. Không quảng bá bản2021 là toàn bộ chuẩn hiện hành2026. [S57][S80]

## 5. Period close và audit evidence

Close checklist: completeness/cutoff của source events; reconciliations; accrued/estimated items; FX/valuation; exception review; trial balance; authorized adjustments; period lock; report lineage. Late event cần chính sách correction/reopen/next-period, không âm thầm sửa báo cáo đã issued.

Assertions gồm existence/occurrence, completeness, valuation, rights/obligations và presentation. PCAOB AS1105 bàn sufficiency/appropriateness và reliability của audit evidence trong scope auditing Mỹ. [S109] Một hash chỉ chứng minh bytes không đổi, không chứng minh economic event có thật.

System-generated report cần kiểm completeness/accuracy của information, access/change controls và source reconciliation. “Log có dòng success” không đủ evidence asset thuộc entity; external confirmation cũng cần provenance và đúng counterparty.

## 6. Tax engine không phải accounting engine đổi rate

Taxable event/base/rate, place/time of supply, taxpayer status, exemption/deduction, withholding, filing/payment và adjustments phụ thuộc luật. Accounting profit có thể khác taxable income; temporary/permanent differences không tự triệt tiêu. VAT collected không mặc định revenue; payroll withholding không chỉ company expense.

Lưu jurisdiction, rule version, effective interval, actor classification và provenance quyết định. Bài tập dùng rates synthetic ghi rõ, không lấy một VAT rate áp mọi ngành. Commercial invoice, tax invoice, receipt và credit note không tự tương đương về pháp lý.

## 7. Việt Nam: đọc đúng generation pháp luật

Đã đọc signed PDF Luật108/2025/QH15 Điều52–53: hiệu lực chung 01/07/2026, riêng Điều13 và việc dùng hóa đơn điện tử hộ/cá nhân kinh doanh tại Điều26 từ 01/01/2026; có chuyển tiếp riêng. [S107] Không chỉ dùng một effective_date global cho mọi clause.

Đã đọc NĐ254/2026/NĐ-CP Điều43–44: hiệu lực 01/07/2026; nêu hết hiệu lực NĐ123/2020, Điều1 NĐ41/2022 và NĐ70/2025, cùng chuyển tiếp về biên lai/hóa đơn giấy. [S106] Vì vậy NĐ70 chỉ là historical layer, không current implementation contract duy nhất.

NĐ254 quy định actors, issuance, storage, coded/non-coded invoices, failures và provider responsibilities. Invoice timing theo activity/circumstance, không luôn payment completion. Không suy việc API thuế timeout cho phép bỏ issuance; phải đọc failure procedures và lưu trạng thái pending/accepted/rejected với evidence. Chi tiết thông tư/schema kỹ thuật cần pin theo deployment; giáo trình không tự phát minh field names nhà cung cấp.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo số học kế toán cho báo cáo tài chính và hóa đơn điện tử.*

```mermaid
flowchart LR
    Evt["Source Business Event"] --> SubL["Subledger & Invoice Rule"]
    SubL --> GL["General Ledger Close"]
    GL --> Tax["Taxable Event & FX Adj"]
    Tax --> Evid["Immutable Audit Evidence"]
```

![Hình tham khảo số học kế toán cho báo cáo tài chính và hóa đơn điện tử.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Engineering failure scenarios

| Failure | Hậu quả | Control mục tiêu |
|---|---|---|
| Event late/duplicate | Kỳ sai hoặc double revenue | Event identity, cutoff/reconciliation |
| Rule đổi hồi tố | Sai tax/statement | Effective-version và adjustment lineage |
| GL cân nhưng mapping sai | Misstatement ẩn | Domain-to-account checks, independent review |
| Invoice đã issued bị overwrite | Mất audit chain | Correction lifecycle, giữ original |
| Multi-currency net lẫn | Che FX/settlement break | Currency/entity separate ledgers |

Keywords: “subledger GL trial balance close cutoff”, “IFRS15 performance obligation principal agent”, “IFRS9 SPPI 12 month lifetime ECL”, “IAS21 functional presentation currency monetary items”, “IAS7 operating investing financing”, “audit evidence completeness accuracy”, “Luật108 2025 Điều52 53”, “Nghị định254 2026 Điều43 44 hóa đơn”.

Tự kiểm: giải thích một transaction có thể đã trả tiền nhưng chưa revenue; trace adjustment tới event; phân biệt đủ chứng cứ kế toán với chuẩn API. Đề tại [[108 - Industry Coverage Matrix]].
