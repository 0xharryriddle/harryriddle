---
title: 101 - Level 0 Financial and Engineering Foundations
tags: [learning/levels, fintech/engineering]
aliases: []
created: 2026-09-14
updated: 2026-09-15
status: review
levels: [L0]
---

# Nền tảng tài chính và engineering


## Điều kiện bắt đầu

Không giả định bạn đã học finance. Cần biết biến, hàm, cấu trúc dữ liệu đơn giản và đọc được bảng. Nếu chưa biết Rust, học một ngôn ngữ đủ để đọc/ghi dữ liệu; không để ownership hoặc lifetime chặn việc hiểu dòng tiền.

## Kiến thức theo thứ tự

1. Đơn vị và đại lượng: amount/currency/scale, price/quantity/notional, basis points. Đọc [[111 - Money Accounting and Financial Mathematics]]. Bạn phải biết một số có thể cộng với số nào, ai quyết định rounding và vì sao binary float không phải money contract.
2. Kế toán: asset/liability/equity/income/expense; debit/credit theo góc nhìn người ghi sổ; journal cân nhưng vẫn sai. Không học thuộc “debit là trừ”.
3. Vai trò ngành: payer/payee, bank, issuer/acquirer, PSP, lender, broker, exchange, custodian, CCP. Đọc [[121 - Fintech Value Chain and Business Models]]. Hãy theo dấu quyền, không chỉ luồng API.
4. Vòng đời payments: initiation, authentication, authorization, capture, clearing, settlement, payout, refund/dispute. Đọc [[112 - Payment Lifecycles and Rails]]. Phân biệt confirmed request với final funds.
5. Thị trường: bid/ask, spread, limit/market, maker/taker, execution/settlement, spot/futures/options. Đọc [[118 - Capital Markets and HFT Mechanics]]. Leverage không làm risk biến mất; giá khớp khác giá đánh dấu.
6. Toán nền: tỷ lệ/phần trăm, lãi đơn/lãi kép, expected value, variance, conditional probability, sample vs population. Đọc [[107 - Probability Statistics and Evidence Foundations]]. Không cần stochastic calculus để bắt đầu.
7. Engineering nền: immutable identifiers, parsing, exact arithmetic, state machine, UTC vs timezone, HTTP request/response, persistence vs memory, test vs benchmark.
8. Business nền: customer là ai, ai trả phí, volume khác revenue thế nào, chi phí và losses do ai chịu. Đọc [[122 - Unit Economics Pricing and Financial Risk]].

## Cơ chế cần tự diễn giải

Một người gửi tiền làm xuất hiện tài sản ở phía người gửi và nghĩa vụ ở phía tổ chức giữ tiền; cùng số tiền nhưng hai góc nhìn khác nhau. Một giao dịch mua tài sản khớp xong tạo nghĩa vụ giao tiền/giao tài sản, chưa có nghĩa mọi hệ thống đã settlement. Một request timeout chưa biết tiền có di chuyển chưa. Đây là ba mental model phải vững trước khi viết service.

## Những thứ chưa cần tối ưu

Không bắt đầu bằng DPDK, FPGA, lock-free linked list, tự phát minh matching algorithm hoặc mô hình AI dự báo giá. Chưa hiểu journal, queue priority và timestamp thì tối ưu tốc độ chỉ giúp sai nhanh hơn.

## Bài tự làm

Làm PR-L0-01 đến PR-L0-05 trong [[131 - Practice Problems by Level]]. Chọn PJ-L0-01 hoặc PJ-L0-02 trong [[132 - Project Briefs by Level]]. Các đề dùng dữ liệu tự tạo có nhãn, không cần tài khoản ngân hàng hay sàn.

## Cửa qua L0

Với các miền mở rộng ở [[108 - Industry Coverage Matrix]], đọc definitions/actors của mỗi bài và làm câu L0 trong [[155 - Specialist Interview Questions by Level]]. Trước khi đọc công thức, tự vẽ ai có quyền/nghĩa vụ, đơn vị, sự kiện bắt đầu/kết thúc và một failure case. Ví dụ học insurance không cần bắt đầu bằng reserving; học trái phiếu bắt đầu bằng cash-flow timeline. Đây là phần ngành của L0, không nằm ngoài giáo trình.

- Giải thích được ít nhất một payment và một trade từ đầu đến nghĩa vụ cuối.
- Gắn đơn vị và perspective cho từng con số trong bài.
- Nêu được journal cân nhưng sai, HTTP thành công nhưng chưa settlement, và biểu phí giả định khác biểu phí thật.
- Tự tra được một định nghĩa trong nguồn sơ cấp và chỉ ra đoạn hỗ trợ.
- Trả lời bộ [[150 - Level 0 Interview Questions]] bằng lời mình, không chép ngân hàng đáp án cũ.

Nếu còn nhầm cả hai phía debit/credit hoặc không phân biệt customer funds/revenue, ở lại L0 làm lại dữ liệu khác. Đây là gate giáo trình, không phải đánh giá năng lực con người.

## Keywords

“money as liability bank deposits”, “accounting equation debit credit”, “payment clearing settlement difference”, “limit order market order spread”, “basis point percentage point”, “state machine event command”.

Nguồn và giới hạn của khái niệm nằm ở các bài chuyên đề được liên kết; level này là tổ chức sư phạm, không phải tiêu chuẩn tuyển dụng. Tiếp theo [[102 - Level 1 Junior Fintech Engineer]].
