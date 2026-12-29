---
title: 115 - Reconciliation Settlement and Treasury
tags: [fintech/reconciliation, fintech/treasury]
aliases: []
created: 2026-09-14
updated: 2026-09-14
status: review
levels: [L1, L2, L3, L4]
---

# Đối soát, settlement và treasury

## Vì sao engineer phải biết

Đọc [[112 - Payment Lifecycles and Rails]] và [[113 - Ledger Design and Invariants]]. Nguồn [S12] là payout report của Stripe, [S18] là glossary CPMI, [S01] giới thiệu phạm vi PFMI. Các control bên dưới là thiết kế học tập, không phải bản sao regulation. URL ở [[140 - Verified Source Register]].

Ledger nội bộ và dashboard provider có thể cùng nhìn đẹp trong khi tài khoản ngân hàng thiếu tiền. Đối soát tìm khác biệt giữa các record có căn cứ độc lập. Treasury bảo đảm nghĩa vụ thanh toán có đúng loại funds, đúng nơi, đúng thời điểm. Hai việc liên quan nhưng không thay nhau.

## 1. Chọn các bên để đối chiếu

Một mô hình payments có thể đối chiếu order/payment intent, provider balance transactions và bank statement; một mô hình brokerage thêm executions, clearing/custodian records và client subledger. Đừng mặc định mọi tổ chức có cùng “ba sổ”.

Nguồn chỉ độc lập nếu provenance độc lập. Hai CSV xuất từ cùng database không phải bằng chứng funds thực sự tồn tại bên ngoài. Một reconcile job dùng chung phép tính sai với producer có thể cùng cho ra con số sai.

## 2. Matching không phải join amount

| Trường | Cần làm rõ | Lỗi nếu bỏ qua |
|---|---|---|
| Reference/ID | Scope, provider, tính duy nhất, truncation | Ghép nhầm nhiều khoản cùng amount |
| Amount/currency | Gross, fee, net; signed direction | Offset sai hoặc cộng nhiều đồng tiền |
| Time | Event time, booking date, value date, timezone | Đánh false missing vì lệch kỳ |
| Status | Pending, booked, returned, reversed | Tưởng settled vì đã initiated |
| Batch/payout | One-to-many/many-to-one và membership | Ép mapping một-một không tồn tại |
| Source version | File replacement/correction sequence | Double-import file sửa đổi |

Fuzzy matching nên tạo candidate cần kiểm tra, không tự động ghi authoritative money nếu không có policy và evidence đủ. Mức tolerance phải gắn currency/rounding rule, không dùng “dưới 1% coi như đúng”.

## 3. Phân loại break

Break là chênh lệch cần giải thích. Các loại hữu ích: missing internal, missing external, duplicate, amount mismatch, currency mismatch, timing, fee difference, returned/reversed, unidentified deposit và stale pending.

Mỗi break cần ID, source references, expected/observed, currency, amount, tuổi, owner, action state và evidence resolution. “Closed” không chỉ là bấm nút; phải biết khoản nào được điều chỉnh, ai duyệt, và tại sao.

Suspense account giúp giữ khoản chưa phân loại mà không ép vào doanh thu/khách hàng sai. Nó không phải nơi giấu chênh lệch vĩnh viễn. Theo dõi tuổi và value của suspense, không chỉ số lượng.

## 4. Roll-forward kiểm tra cái gì?

Đối với một account theo convention đã chọn: opening balance + signed movements = closing balance. Đây là identity kiểm tra completeness trong một kỳ, không phải bằng chứng từng movement hợp lệ.

Ví dụ tự tạo: opening 1.000.000 VND, receipts 500.000 VND, payouts 300.000 VND, fees 10.000 VND; closing kỳ vọng là 1.190.000 VND. Nếu statement bằng số đó, vẫn cần kiểm tra có hai errors bù nhau hay không.

Dùng cả record-level matching và aggregate controls. Báo cáo count, gross amounts, net amounts và monetary totals theo currency. Chênh ròng bằng zero có thể che một khoản thiếu và một khoản thừa cùng kích thước.

Stripe payout report được thiết kế cho automatic payouts và có giới hạn với instant/manual payouts. Đọc đúng loại report trước khi gọi mọi chênh lệch là bug. [S12]

## 5. Settlement finality và sự kiện sau settlement

Final settlement theo CPMI là chuyển giao irrevocable và unconditional theo hệ thống liên quan. Điều này không có nghĩa mọi tranh chấp thương mại, fraud claim hay obligation tương lai biến mất. Có thể có nghiệp vụ mới hoàn/thu lại tiền theo rulebook mà không sửa lịch sử settlement ban đầu. [S18]

Phân biệt application finality, ledger finality, scheme finality và legal finality. Chỉ viết “final” khi chỉ rõ loại nào, căn cứ nào và các ngoại lệ. Không lấy số confirmations blockchain làm bảo đảm legal finality trong mọi sản phẩm.

## 6. Treasury: đúng tiền nhưng sai thời điểm vẫn có thể ngừng thanh toán

Credit risk là không thu đủ nghĩa vụ; liquidity risk là không đáp ứng được đúng hạn dù có thể trả sau. Một công ty có tài sản lớn vẫn có thể thiếu cash ở tài khoản settlement cụ thể. [S18]

Các biến cần mô hình: balances theo bank/currency, available vs encumbered funds, incoming/outgoing obligations, cut-off, calendar, prefunding, reserves, concentration, FX timing và credit facilities được phép dùng.

Không coi customer safeguarded funds là vốn kinh doanh tự do. Khả năng sử dụng funds phụ thuộc cấu trúc pháp lý/hợp đồng và account control. Treasury forecast phải tách phần bị hạn chế khỏi phần công ty có quyền sử dụng.

Ví dụ stress giả định: payout vẫn chạy cuối tuần trong khi rail nạp liquidity của đối tác nghỉ. Rủi ro đến từ mismatch availability, không từ CPU thiếu tốc độ. Đây là scenario học tập, không khẳng định hệ thống cụ thể có lịch này.

## 7. Credit, liquidity, market và operational risk không gộp

| Loại rủi ro | Câu hỏi | Control cần cân nhắc |
|---|---|---|
| Credit | Đối tác có trả đủ không? | Exposure limits, collateral, due diligence |
| Liquidity | Có funds đúng hạn/đúng nơi không? | Forecast, buffer, settlement calendar |
| Market / FX | Giá trị nghĩa vụ đổi theo thị trường thế nào? | Position visibility, hedge policy, stress |
| Operational | Dữ liệu/process/person/system sai gì? | Reconciliation, access control, recovery |

PFMI là chuẩn cho các FMIs thuộc phạm vi; dùng nó để học khung tư duy rủi ro không đồng nghĩa startup đã chịu hoặc đã đáp ứng mọi principle. [S01]

## 8. Operations phải sửa được mà không phá audit

Control plane cần phân quyền cho rerun import, approve match, post adjustment, release hold và reopen break. Read-only analyst không được tự chuyển tiền chỉ vì đang điều tra.

Runbook nên nêu stop criteria, khách hàng/tiền bị ảnh hưởng, action reversible hay không và audit evidence. “Retry tất cả” nguy hiểm nếu import không idempotent hoặc source report đã thay thế bản cũ.

Incident recovery kiểm tra cả hai trục: dữ liệu đã phục hồi và nghĩa vụ đối ngoại đã đối chiếu. Restore database thành công không chứng minh không bỏ sót payment đã ra ngoài trước crash.

## 9. Chuẩn đầu ra

L1 phân loại được break có lý do; L2 xây workflow resolution tái chạy không double-adjust; L3 có closing/reopening policy, segregation of duties và stress treasury; L4 định nghĩa accountable owner giữa finance, ops, product và engineering.

Không đặt một tỷ lệ match mục tiêu chung cho mọi dataset. Dataset học tập có ground truth thì yêu cầu không auto-match sai. Dataset thực có unknown phải giữ unknown và công bố coverage; không “làm sạch” chúng để đạt dashboard xanh.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo sổ kép phục vụ đối soát và kiểm soát số dư.*

```mermaid
flowchart LR
    IL["Internal Ledger"] --> M["3-Way Matcher"]
    PR["Processor Report"] --> M
    BS["Bank Statement"] --> M
    M --> OK["Matched Cleared"]
    M --> EX["Break / Exception Queue"]
    EX --> RES["Manual or Auto Adjustment"]
```

![Hình tham khảo sổ kép phục vụ đối soát và kiểm soát số dư.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords

“three way reconciliation payment bank statement”, “reconciliation break aging suspense account”, “gross net settlement liquidity prefunding”, “booking date value date cut off business day”, “settlement finality irrevocable unconditional CPMI”, “treasury liquidity risk versus solvency”.

Thực hành PR-L2-03, PR-L3-03; project PJ-L2-01. Liên kết [[131 - Practice Problems by Level]], [[132 - Project Briefs by Level]], [[122 - Unit Economics Pricing and Financial Risk]].
