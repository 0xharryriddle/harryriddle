---
title: 111 - Money Accounting and Financial Mathematics
tags: [fintech/accounting, foundations/mathematics]
aliases: []
created: 2026-09-14
updated: 2026-09-15
status: review
levels: [L0, L1, L2]
---

# Tiền, kế toán và toán tài chính cho engineer

## Mục tiêu và tiên quyết

Level bắt đầu: L0. Chỉ cần số học, bảng tính và khái niệm biến/kiểu dữ liệu. Sau bài này bạn phải đọc được một số dư từ góc nhìn của pháp nhân, chỉ ra đơn vị của từng con số và phát hiện một phép cộng tiền vô nghĩa.

Nguồn chính: [S04] về double-entry; [S18] về tiền ngân hàng và settlement; [S35] về exact numeric và rounding trong PostgreSQL 18. Công thức phía dưới là định nghĩa/mô hình toán được chỉ rõ giả định, không phải biểu phí hay quy định kế toán bắt buộc. Tra URL và phạm vi ở [[140 - Verified Source Register]].

## 1. Số dư là một lời khẳng định về quyền và nghĩa vụ

Một con số trên app có thể là tiền đã ghi sổ, tiền được phép chi, tiền đang giữ, hoặc số tiền dự kiến nhận. Đặt tất cả vào `balance` sẽ che mất ý nghĩa.

Từ góc nhìn ngân hàng, tiền gửi khách hàng là nghĩa vụ phải trả khách hàng; từ góc nhìn khách hàng đó là tài sản. CPMI gọi commercial bank money là một liability của ngân hàng thương mại. Tiền dự trữ ở ngân hàng trung ương và tiền gửi ở ngân hàng thương mại không phải cùng một loại claim. [S18]

Một PSP hiển thị tiền cho merchant không có nghĩa PSP được tự do dùng khoản tiền đó làm doanh thu. Quyền sở hữu, tài khoản bảo đảm, thời điểm phải trả và quyền khấu trừ phí thuộc hợp đồng và pháp luật áp dụng. Engineering phải biểu diễn được chúng, không tự kết luận legal ownership từ tên bảng SQL.

Luôn bắt đầu bằng ba câu: sổ của ai, tài sản/tiền tệ nào, ở thời điểm nào?

## 2. Các loại tài khoản

| Loại | Nghĩa từ góc nhìn đơn vị ghi sổ | Tăng thông thường bằng |
|---|---|---|
| Asset — tài sản | Nguồn lực/quyền có giá trị của đơn vị | Debit |
| Liability — nợ phải trả | Nghĩa vụ đối với bên khác | Credit |
| Equity — vốn chủ | Quyền lợi còn lại sau liabilities | Credit |
| Income — thu nhập | Khoản thu nhập ghi nhận theo chính sách | Credit |
| Expense — chi phí | Chi phí ghi nhận theo chính sách | Debit |

Debit và credit là hai phía của bút toán, không đồng nghĩa tốt/xấu, tiền vào/tiền ra cho mọi account. Contra-account có thể mang đặc tính ngược tài khoản chính. Thiết kế chart of accounts phải được kế toán/domain owner phê duyệt. [S04]

Double-entry yêu cầu tổng debit bằng tổng credit trong đơn vị hạch toán của journal. Một giao dịch nghiệp vụ có thể có nhiều hơn hai dòng; không nhầm mô hình transfer hai account của một database với mọi journal kế toán.

## 3. Ví dụ đọc bút toán, không phải lời giải bài tập

Ví dụ minh họa tự tạo: một đơn vị nhận 1.000.000 VND từ khách để giữ hộ, chưa thu phí và chưa ghi doanh thu.

| Bước | Debit | Credit | Diễn giải |
|---|---|---|---|
| Nhận tiền | Cash asset 1.000.000 VND | Customer liability 1.000.000 VND | Tài sản và nghĩa vụ cùng tăng |
| Chuyển nội bộ A sang B, 200.000 VND | Liability của A 200.000 VND | Liability của B 200.000 VND | Đổi chủ thể được đòi tiền, cash không tăng |
| Trả B 200.000 VND | Liability của B 200.000 VND | Cash asset 200.000 VND | Nghĩa vụ và cash cùng giảm |

Đây là mô hình đơn giản để hiểu dấu, bỏ qua phí, thời gian clearing và settlement. Không phải chart of accounts đủ điều kiện cho tổ chức cung ứng dịch vụ thanh toán.

Journal cân chỉ chứng minh một bất biến nội bộ. Nếu ghi nhầm khách hàng, nhầm currency, ghi hai lần một sự kiện hoặc nhập một khoản tiền chưa hề tồn tại, journal vẫn có thể cân. Vì vậy cần [[115 - Reconciliation Settlement and Treasury]].

## 4. Money type

Một lượng tiền tối thiểu cần amount, currency/asset, scale và miền sử dụng. “100” không có đơn vị là dữ liệu thiếu. Price, quantity và notional cũng là các đại lượng khác nhau.

Với số nguyên fixed-point: giá trị = integer × 10^(−scale). Scale là quy ước được chốt theo asset và API; không mặc định mọi currency đều có hai chữ số lẻ. Precision nội bộ, minor unit của currency và precision nhà cung cấp chấp nhận có thể khác nhau.

Với USD scale 2 trong ví dụ tự tạo, integer 12345 biểu diễn 123,45 USD. Một price feed có thể cần scale lớn hơn dù settlement cuối cùng làm tròn về đơn vị khác.

Các phép toán cần hợp đồng riêng:

- Cộng/trừ: cùng currency, cùng semantics, scale tương thích.
- Nhân giá với quantity: ghi rõ contract multiplier và đơn vị đầu ra.
- Chia: chỉ rõ precision, rounding mode, remainder.
- So sánh: không chuyển âm sang unsigned hoặc im lặng saturate khi overflow.
- Parse: phân biệt dấu phân cách theo locale với wire format chuẩn.
- Serialize: bảo toàn giá trị, không round-trip qua binary float ngoài ý muốn.

Decimal arithmetic không tự chọn đúng chính sách làm tròn. Integer arithmetic không tự tránh overflow. Tiền thuộc miền số học exact; thống kê/ước lượng giá có thể dùng float nếu không được nhầm với sổ tiền.

## 5. Phí và basis points

Một basis point (bp) = 0,01 điểm phần trăm = 0,0001 ở dạng tỷ lệ. Phải phân biệt thay đổi 1% tương đối với tăng 1 điểm phần trăm.

Phí minh họa = notional × rate + fixed_fee, sau đó áp dụng rounding policy đã khai báo. Với notional 2.000.000 VND và rate 15 bps, phần phí tỷ lệ là 3.000 VND. Đây là số tự tạo, không phải mức phí thị trường.

Nếu tính fee từng item rồi cộng, kết quả có thể khác cộng notional rồi tính fee một lần. Hợp đồng xác định thứ tự; không “sửa” lệch bằng epsilon tùy ý.

Khi chia một khoản cho nhiều người, tổng allocation phải bằng khoản gốc theo chính sách phân bổ phần dư. Bảo toàn tổng không chứng minh phân bổ công bằng; hai yêu cầu phải tách nhau.

## 6. Giá trị thời gian của tiền

Lãi đơn: I = P × r × t, trong đó P là gốc, r là tỷ lệ theo một đơn vị thời gian, t dùng đúng đơn vị đó. Với một year fraction τ do hợp đồng định nghĩa, I = P × r × τ.

Lãi kép: FV = P × (1 + r_per_period)^n. Present value của một cash flow cố định: PV = FV / (1 + r_per_period)^n. Các công thức này giả định lãi suất/chu kỳ như đã nêu, chưa gồm phí, default hay thuế.

Ví dụ minh họa: 1.000.000 VND, lãi 1% mỗi tháng, hai tháng, lãi kép: FV = 1.020.100 VND. Đây không phải APR công bố cho sản phẩm tín dụng.

Nominal annual rate, effective annual rate, APR và APY không dùng thay nhau. Các tên APR/APY có cách định nghĩa công bố theo jurisdiction và loại sản phẩm; không biến một công thức giáo khoa thành hướng dẫn compliance.

Day-count convention quyết định year fraction: không mặc định một tháng có 30 ngày hay năm luôn có 365 ngày. Calendar, business day và cut-off cũng ảnh hưởng lịch trả tiền. Khi chưa xác minh convention của instrument, phải ghi “chưa biết”, không tự điền.

## 7. Return và PnL

Simple return của tài sản không có cash flow trong kỳ: r_t = (P_t − P_(t−1)) / P_(t−1). Khi có deposits, withdrawals, dividends hay leverage, cần định nghĩa lại denominator và cash-flow treatment.

Cumulative return của chuỗi simple returns: tích (1 + r_t) rồi trừ 1. Không cộng các tỷ suất rồi gọi đó là tăng trưởng tài sản.

PnL tiền và return phần trăm không thay nhau. Lợi nhuận có thể khác tiền sẵn sàng rút vì realized/unrealized, unsettled trades, collateral và reserves.

CAGR chỉ có nghĩa khi mô hình vốn và thời gian phù hợp. Với giá trị vốn dương, không dòng tiền ngoài và Y năm, CAGR = (V_end / V_start)^(1/Y) − 1. Với vốn âm hoặc cash flows ngoài, không ép công thức này cho ra một số “đẹp”.

## 8. FX và nhiều đồng tiền

Exchange rate cần chiều rõ ràng và phải phân biệt ký hiệu cặp thị trường với thứ nguyên toán học: theo quy ước thị trường FX (`BASE/QUOTE`), cặp `USD/VND` nghĩa là số VND cho 1 USD (thứ nguyên toán học là VND trên mỗi USD). Đảo chiều quote (`USD/VND` sang `VND/USD`) là phép nghịch đảo; trong schema/API nên lưu rõ `base_currency`, `quote_currency` và quy ước `quote_per_base` thay vì chỉ dựa vào dấu gạch chéo trần.

Không cộng debit USD với credit VND rồi kiểm tra tổng bằng không. Theo dõi từng currency/ledger và các FX legs; báo cáo functional currency cần exchange rate, thời điểm, rounding và chính sách đánh giá lại.

Ví dụ học tập có thể dùng tỷ giá cố định tự chọn để kiểm tra đơn vị. Không trình bày nó thành spot rate hiện tại. Funding cost, FX spread và revaluation PnL là các khoản khác nhau.

## 9. Khi dùng và khi chưa dùng

| Công cụ | Phù hợp | Giới hạn |
|---|---|---|
| Spreadsheet | Theo dấu journal và cash flow nhỏ | Dễ sửa công thức/nhầm locale, phải khóa input và lưu version |
| Integer/fixed-point | Tiền theo scale cố định, đối soát exact | Phải kiểm soát overflow và conversion |
| Decimal | Tính phí/lãi nhiều bước có rounding policy | Không tự cung cấp chart of accounts hay atomicity |
| Floating point | Thống kê, tối ưu, mô hình | Không dùng sai số tùy ý để xóa chênh lệch sổ tiền |

## 10. Lỗi dễ gặp và cách phát hiện

- Balance tăng nhưng không có external reference: có thể ghi doanh thu hoặc nợ khi chưa có căn cứ; đối chiếu nguồn độc lập.
- Journal cân nhưng cash thiếu: cân nội bộ không đồng nghĩa tài sản có thật; kiểm tra ngân hàng/custodian.
- Fee tổng khác fee theo từng dòng: kiểm tra thứ tự làm tròn trước khi quy lỗi float.
- Loan interest bất ngờ lệch: kiểm tra day count, ngày bắt đầu/kết thúc, compounding và payments trước.
- Transfer đa tiền tệ “cân” nhờ quy đổi tùy ý: kiểm tra ledgers, FX rate source và clearing accounts.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp lãi kép theo chu kỳ và bất đối xứng lợi suất.*

```mermaid
flowchart LR
    M["Integer Minor Units"] --> R["Rounding Policy"]
    R --> E["Double-Entry Posting"]
    E --> TV["TVM / Compounding"]
    TV --> A["Balanced Trial Total"]
```

![Hình tổng hợp lãi kép theo chu kỳ và bất đối xứng lợi suất.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 11. Chuẩn tự kiểm tra

Bạn phải giải thích được account perspective, units, scale, rounding và thời điểm ghi nhận cho mỗi con số; đưa được ví dụ journal cân nhưng sai; phân biệt lợi nhuận với cash. Để tự làm, chọn PR-L0-01 và PR-L0-02 trong [[131 - Practice Problems by Level]].

## Keywords để tìm tiếp

- “double entry bookkeeping debit credit normal balance chart of accounts”
- “commercial bank money central bank money CPMI glossary”
- “fixed point money rounding allocation remainder”
- “day count convention actual actual actual 360 interest accrual”
- “time weighted return money weighted return cash flows”
- “functional currency foreign currency revaluation accounting”

Đọc tiếp: [[113 - Ledger Design and Invariants]], [[117 - Lending Credit and Model Risk]], [[122 - Unit Economics Pricing and Financial Risk]].
