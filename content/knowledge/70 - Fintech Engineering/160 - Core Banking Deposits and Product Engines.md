---
title: 160 - Core Banking Deposits and Product Engines
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Ngân hàng lõi, tiền gửi và product engine

## Mục tiêu, tiên quyết và nguồn

Đọc [[111 - Money Accounting and Financial Mathematics]], [[113 - Ledger Design and Invariants]], [[121 - Fintech Value Chain and Business Models]]. Bài đi từ balance sheet và vòng đời account đến product configuration, accrual, booking và kết nối hệ thống. Nguồn nền [S44] Bank of England; [S04]/[S18] về accounting/money; [S21] credit governance. Các kiến trúc là tổng hợp engineering, không khẳng định mọi core-banking vendor đều triển khai như nhau. URL ở [[140 - Verified Source Register]].

## 1. Ngân hàng không phải một ví có bảng balance lớn hơn

Bank of England giải thích khi ngân hàng cho vay, nó đồng thời tạo khoản tiền gửi tương ứng; mô tả “chỉ lấy tiền người gửi rồi cho người khác vay” không đủ giải thích money creation. Điều này không có nghĩa cho vay vô hạn: khả năng sinh lời, vốn, liquidity, rủi ro, quy định và chính sách tiền tệ vẫn ràng buộc. Đây là mô tả cơ chế của modern banking, không một API cho phép app fintech tự tạo bank money. [S44]

Core phải biểu diễn legal entity, customer/party, account, product/contract, money/claim và operational state. Một người có nhiều accounts; một joint account có nhiều parties/mandates; quyền đăng nhập không tự là quyền rút mọi funds.

Ví dụ balance sheet tự tạo, đơn vị tỷ VND: loans 80 + cash/securities 20 = deposits 90 + equity 10. Tổng assets và tổng liabilities/equity đều 100. “Deposits 90” không phải doanh thu 90; “loan book 80” không phải cash có thể payout ngay.

## 2. Phân biệt product, account và contract

Product definition là tập quy tắc áp cho nhóm sản phẩm: currency, interest convention, fee schedule, eligibility, limits, statements, overdraft và closure rules. Account là instance gắn owner và trạng thái. Contract/terms version quyết định điều kiện khách đã đồng ý; thay product defaults không được tự viết lại history.

Một tiered-interest product cần định nghĩa tiers là marginal hay toàn balance, balance đo cuối ngày hay average, làm tròn từng ngày hay khi post, timezone/calendar và trường hợp negative balance. Từ “lãi 4%/năm” một mình không đủ để implement.

Rate table có effective_from/effective_to và approval trail. Recorded_at khác effective_at: correction nhập muộn không được làm audit tưởng đã biết rate đó từ trước.

## 3. Vòng đời account

| Trạng thái/hoạt động | Câu hỏi domain | Kiểm tra engineering |
|---|---|---|
| Application/onboarding | Ai là customer, mandate và eligibility gì? | Identity references, permissions, decision evidence |
| Open/active | Dịch vụ nào được phép dùng? | Product/version, limits, currency |
| Restricted/frozen | Cấm toàn bộ hay một số actions, ai quyết định? | Rule scope; không biến hold thành closure |
| Dormant/inactive | Quy tắc hoạt động và thông báo nào áp dụng? | Calendar và reactivation authority |
| Closing | Có funds, pending items, fees, disputes không? | Closure workflow, external reconciliation |
| Closed | History/retention và late adjustments ra sao? | Không xóa audit hoặc reuse IDs |

Tên trạng thái là model đề xuất. Quy tắc pháp lý về frozen/dormant/closed phụ thuộc jurisdiction/product; không lấy bảng này làm authority phong tỏa tài khoản thật.

Một account bị chặn spending vẫn có thể phải nhận external return hoặc correction theo policy. State machine cần action-level permissions, không một boolean enabled phủ hết nghiệp vụ.

## 4. Accrual, capitalization và booking

Accrual tính khoản đã phát sinh theo thời gian; posting ghi khoản đó vào sổ; capitalization có thể nhập lãi vào gốc theo contract. Ba bước có thể khác ngày. Cash payment lại là một sự kiện khác.

Mô hình lãi đơn một interval: accrued_interest = eligible_balance × annual_rate × year_fraction. Nó cần đủ inputs của contract: day count, balance timing, start/end inclusion, rate resets, holidays và rounding. Không hard-code Actual/365 cho mọi product.

Daily accrual process phải tái chạy được không double-book; missed run phải bắt kịp đúng periods. Tách ledger event identity khỏi batch run ID: một batch retry có thể có run ID mới nhưng không là quyền tạo accrual thứ hai.

Nếu correction làm thay balance của ngày cũ, cần policy recompute/adjust và bounded affected range. Giữ original calculation/version, adjustment và approval; không overwrite để xóa chênh lệch.

## 5. Core, payment hub, loan engine và general ledger

Operational subledger giữ granular customer obligations; payment hub điều phối rails; loan engine giữ schedules/servicing; GL tổng hợp accounts theo accounting policy. Sự phân tách có thể logical hoặc physical, không bắt buộc microservices.

Mỗi boundary cần event contract, sequencing, dedupe, monetary units và reconciliation. Một core DB commit không chứng minh interbank transfer đã final. Một payment hub received ACK không tự làm GL nhận revenue.

End-of-day không có nghĩa mọi sản phẩm ngừng hoạt động vào midnight. Có thể dùng business-date windows, cutoffs và snapshots trong khi transaction processing tiếp tục. Khó nhất là nhất quán time/period, không phải viết cron job.

## 6. Customer 360 và reference data

Party IDs, tax identity references, beneficial ownership, contacts, accounts và mandates là entities khác nhau. Merge duplicate customer records cần review vì có thể trộn permissions/credit exposures hoặc reports. Không lấy matching tên làm identity proof.

Reference data: branches/legal entities, currency scale, calendars, rates, fee plans, product codes, GL mapping và account restrictions. Những bảng nhỏ này ảnh hưởng tiền thật; thay đổi cần version, approvals và tests giống code.

## 7. Controls, operations và kinh doanh

| Vấn đề | Business impact | Control cần chứng minh |
|---|---|---|
| Lãi/phí tính sai | Khách bị thiệt, complaints và remediation | Golden contract scenarios, reconciliation accrual/posting |
| Product migration âm thầm | Sai điều khoản đã chấp nhận | Versioned terms, migration eligibility/evidence |
| Duplicate posting | Tạo/giảm nghĩa vụ sai | Business IDs + atomicity + replay tests |
| Core outage | Không cung cấp critical services | Recovery runbook, external-effect reconciliation |
| Customer merge sai | Lộ dữ liệu/quyền hoặc credit aggregation sai | Scoped identity review and audit |

Revenue ngân hàng có interest và fees, nhưng costs gồm funding, credit losses, operations, capital và compliance. Product engine cần hỗ trợ economics reporting mà không trộn customer funds với income. Đào sâu [[161 - Bank ALM Capital and Liquidity]].

## 8. Từ L0 đến L4

L0: giải thích balance sheet và product/account/contract bằng ví dụ.

L1: mô hình một deposit product một currency, exact amounts và accrual trong assumptions rõ.

L2: account lifecycle xuyên payment/loan/GL, idempotent batches và reconciliation.

L3: product/rate migration, backdated corrections, outage và permission boundaries.

L4: banking operating model, core replacement/build-buy, economic/control ownership và vendor exit.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp lãi kép cho sản phẩm tiền gửi và lãi dồn tích ngân hàng lõi.*

```mermaid
flowchart LR
    Prod["Versioned Product Terms"] --> Acct["Account & Contract"]
    Acct --> Accr["Daily Accrual Engine"]
    Accr --> Post["GL & Customer Ledger Post"]
    Post --> EOD["End-of-Day Close & Reconciliation"]
```

![Hình tổng hợp lãi kép cho sản phẩm tiền gửi và lãi dồn tích ngân hàng lõi.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Tự kiểm và keywords

Bạn phải phân biệt loan creation với unrestricted spending authority; accrued với posted/cash; product default với customer contract; core balance với external funds. Nếu chưa giải thích được cách replay không thay terms cũ, chưa qua L2.

Keywords: “core banking product factory account contract version”, “deposit interest accrual capitalization posting”, “bank lending creates deposits constraints”, “business date end of day banking”, “customer party mandate account relationship”, “core banking migration subledger general ledger”.

Bài nhánh và interview được ánh xạ tại [[108 - Industry Coverage Matrix]]; bài nền ở [[131 - Practice Problems by Level]]. Liên hệ [[114 - Reliable Financial APIs and Events]], [[115 - Reconciliation Settlement and Treasury]].
