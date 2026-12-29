---
title: 150 - Level 0 Interview Questions
tags: [learning/interview, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0]
---

# Interview L0 — chỉ câu hỏi

Đây là câu hỏi do giáo trình biên soạn, không phải câu hỏi được xác nhận của một công ty hay chuẩn chức danh chung. Không có đáp án hoặc lời giải mẫu. Đọc [[101 - Level 0 Financial and Engineering Foundations]]; cách tự luyện tại [[133 - Submission and Assessment Rubric]]. Nguồn học cơ chế nằm trong [[140 - Verified Source Register]], không phải đáp án cần học thuộc.

Với mỗi câu, trả lời bằng lời mình, dùng ví dụ tự tạo có nhãn, nói assumptions và điều chưa biết. Reviewer chấm reasoning/evidence theo level, không chấm số lượng buzzwords. Keywords dùng khi kẹt, không phải danh sách đáp án.

## IQ-L0-01 — Tiền và kế toán

Một app hiển thị số dư của khách 500.000 VND. Từ góc nhìn khách và đơn vị giữ tiền, số này thuộc loại tài khoản nào? Bạn cần biết thêm điều gì trước khi kết luận nó là tiền được phép chi?

Keywords: account perspective liability available balance.

## IQ-L0-02 — Tiền và kế toán

Debit và credit khác số âm/dương như thế nào? Hãy tự tạo một tình huống trong đó debit làm tăng một account nhưng giảm một loại account khác theo normal-balance convention.

Keywords: debit credit normal balance.

## IQ-L0-03 — Tiền và kế toán

Một journal có tổng debit bằng credit. Bạn có thể kết luận giao dịch đúng không? Hãy đưa một phản ví dụ không cần lỗi số học.

Keywords: balanced journal reconciliation.

## IQ-L0-04 — Toán tài chính

Phân biệt basis points, phần trăm tương đối và điểm phần trăm. Một biểu phí theo bps cần những inputs và rounding rules nào để implement?

Keywords: basis points percentage points rounding.

## IQ-L0-05 — Toán tài chính

Vì sao integer amount vẫn có thể sai dù không dùng float? Giải thích currency, scale, overflow và conversion bằng một ví dụ do bạn chọn.

Keywords: money type fixed point overflow.

## IQ-L0-06 — Payments

Authentication, authorization, capture, clearing, settlement và payout giải quyết các câu hỏi khác nhau nào? Hãy kể một lifecycle mà chúng không xảy ra cùng lúc.

Keywords: payment lifecycle clearing settlement.

## IQ-L0-07 — Payments

Khách đóng browser sau khi gửi payment rồi thấy timeout. Bạn có thể nói gì chắc chắn, và nguồn nào cần kiểm tra trước khi cho họ thanh toán lại?

Keywords: payment timeout ambiguous outcome.

## IQ-L0-08 — Payments

Refund, cancel authorization và dispute khác nhau ra sao? Vì sao một boolean refunded có thể không đủ cho partial/refused/pending outcomes?

Keywords: refund void chargeback.

## IQ-L0-09 — Payments

Issuer, acquirer, network và gateway đứng ở đâu trong một card payment? Một công ty có thể kiêm vai nào và bạn xác minh ở đâu?

Keywords: issuer acquirer card network.

## IQ-L0-10 — Payments

ISO 20022 và QR code có phải là payment rails không? Làm sao xác định chúng cung cấp lớp thông tin hay chuyển giá trị trong hệ thống đang xét?

Keywords: ISO 20022 messaging payment rail.

## IQ-L0-11 — Thị trường

Bid, ask, spread và midpoint là gì? Giá midpoint có thể dùng như một giá chắc chắn khớp được không, và với size nào?

Keywords: bid ask midpoint executable price.

## IQ-L0-12 — Thị trường

Limit order và market order đánh đổi điều gì? Những điều kiện nào của venue phải đọc trước khi nói “market order luôn fill hết”?

Keywords: limit market order liquidity price protection.

## IQ-L0-13 — Thị trường

Maker và taker khác nhau ở hành vi nào? Tại sao nhìn spread dương chưa đủ kết luận market making có lợi nhuận?

Keywords: maker taker adverse selection.

## IQ-L0-14 — Thị trường

Execution, clearing và settlement khác nhau thế nào khi mua chứng khoán? T+1 có phải đúng 24 giờ ở mọi nước và mọi tài sản không?

Keywords: trade lifecycle business day T+1.

## IQ-L0-15 — Thị trường

Spot, dated futures, perpetuals và options tạo quyền/nghĩa vụ khác nhau nào? Những fields nào cần có trong instrument dictionary?

Keywords: instrument multiplier expiry option exercise.

## IQ-L0-16 — Engineering

Command, event và state khác nhau thế nào? Hãy mô tả chúng trong một payment hoặc order mà outcome vẫn chưa biết.

Keywords: command event state machine.

## IQ-L0-17 — Engineering

Một timestamp có chữ ns có nghĩa phép đo chính xác nanosecond không? Cần phân biệt những thuộc tính nào của clock?

Keywords: clock resolution precision accuracy.

## IQ-L0-18 — Business

TPV, revenue, contribution và profit khác nhau ra sao? Tại sao tiền khách hàng đang giữ không được mặc định là doanh thu?

Keywords: TPV revenue contribution customer funds.

## IQ-L0-19 — Rủi ro

Credit risk khác liquidity risk thế nào? Một doanh nghiệp có tài sản lớn vẫn có thể không trả được payout đúng hạn trong tình huống nào?

Keywords: credit risk liquidity risk.

## IQ-L0-20 — Tra cứu

Bạn đọc được một bài khẳng định một quy định mới áp dụng cho mọi fintech. Bạn kiểm tra actor, jurisdiction, số hiệu, hiệu lực và nguồn bằng cách nào?

Keywords: primary source legal scope effective date.

Đọc và luyện theo thứ tự ở [[149 - Interview Track Hub]]. Gắn câu trả lời với bài tự làm ở [[131 - Practice Problems by Level]] hoặc [[132 - Project Briefs by Level]], không nhận kết quả project cũ của repo là evidence của mình.
