---
title: 154 - Level 4 Interview Questions
tags: [learning/interview, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L4]
---

# Interview L4 — chỉ câu hỏi

Đây là câu hỏi do giáo trình biên soạn, không phải câu hỏi được xác nhận của một công ty hay chuẩn chức danh chung. Không có đáp án hoặc lời giải mẫu. Đọc [[105 - Level 4 Staff and Business Systems Engineer]]; cách tự luyện tại [[133 - Submission and Assessment Rubric]]. Nguồn học cơ chế nằm trong [[140 - Verified Source Register]], không phải đáp án cần học thuộc.

Với mỗi câu, trả lời bằng lời mình, dùng ví dụ tự tạo có nhãn, nói assumptions và điều chưa biết. Reviewer chấm reasoning/evidence theo level, không chấm số lượng buzzwords. Keywords dùng khi kẹt, không phải danh sách đáp án.

## IQ-L4-01 — Actor/business

Một fintech nói mình “chỉ là tech platform” nhưng ký payment instruction và giữ số dư khách. Bạn kiểm tra operating model và trách nhiệm bằng những evidence nào?

Keywords: regulated activity responsibility operating model.

## IQ-L4-02 — Actor/business

HFT firm, exchange, broker và low-latency vendor cùng cần engine nhanh. Bạn thiết kế khác nhau thế nào khi buyer, revenue và risk owner thay đổi?

Keywords: HFT value chain business model.

## IQ-L4-03 — Actor/business

Tại sao partner có giấy phép không tự chứng minh sản phẩm của mình được phép hoạt động? Đâu là câu hỏi pháp lý không nên để engineer tự kết luận?

Keywords: regulatory perimeter partner license scope.

## IQ-L4-04 — Product

Trước khi xây AI reconciliation product, bạn cần quan sát pain, workaround, data permission và buyer ra sao? Chưa có interviews thì claim nào phải giữ hypothetical?

Keywords: customer discovery primary evidence.

## IQ-L4-05 — Product

Khi nào giải pháp không-code/process change hoặc mua vendor tốt hơn tự build? Bạn chứng minh điều đó bằng scope, cost và control requirements thế nào?

Keywords: build buy workflow cost control.

## IQ-L4-06 — Product

Bạn thiết kế pilot để kiểm tra value mà không biến tiền thật thành thử nghiệm thiếu kiểm soát như thế nào? Falsifiers và stop authority thuộc ai?

Keywords: pilot risk acceptance kill criteria.

## IQ-L4-07 — Economics

Một bảng so sánh vendors có một bên báo gross revenue, một bên net revenue. Bạn chuẩn hóa comparison thế nào mà không trừ costs hai lần?

Keywords: gross net principal agent comparability.

## IQ-L4-08 — Economics

Volume tăng nhưng contribution giảm. Những dimensions nào cần phân rã trước khi quyết định tăng giá hoặc thay routing?

Keywords: mix shift unit economics contribution.

## IQ-L4-09 — Economics

ROI của latency optimization phụ thuộc fill quality và capacity. Bạn tách engineering measurement khỏi economic inference thế nào?

Keywords: latency business value capacity risk.

## IQ-L4-10 — Economics

Một lending model có spread hấp dẫn nhưng funding partner có thể rút hạn mức. Operating model và downside cash-flow nào cần được duyệt?

Keywords: funding concentration credit liquidity stress.

## IQ-L4-11 — Governance

Finance, risk và engineering có definitions khác nhau của “completed payment”. Bạn xây semantic contract và accountable owner thế nào?

Keywords: financial domain semantics ownership.

## IQ-L4-12 — Governance

Ai được chấp nhận một unresolved reconciliation break? Thiết kế exception policy để không biến temporary waiver thành nợ vô thời hạn.

Keywords: risk exception expiry accountability.

## IQ-L4-13 — Governance

Một model được retrain tự động và đề xuất đổi threshold credit/fraud. Bạn đặt independent validation, release authority và rollback trigger ở đâu?

Keywords: model governance independent validation.

## IQ-L4-14 — Governance

Immutable financial audit gặp yêu cầu xóa dữ liệu cá nhân. Bạn phân tách data model, căn cứ retention và câu hỏi legal ra sao?

Keywords: privacy retention financial audit.

## IQ-L4-15 — Regulation

Một luật có hiệu lực tương lai và một nghị định mới có chuyển tiếp. Bạn quản lý version/applicability để rollout không sớm hoặc muộn sai như thế nào?

Keywords: legal effective date transitional provisions.

## IQ-L4-16 — Regulation

FATF, PCI, FAPI, PFMI, luật Việt Nam và contract provider thuộc các lớp authority nào? Vì sao một checklist xanh không đủ tuyên bố compliance toàn diện?

Keywords: standards regulation contract scope.

## IQ-L4-17 — Platform

Bạn cần rời một provider đang giữ operation history. Exit criteria/data export/identity reconciliation nào phải được ký trước migration?

Keywords: vendor exit data portability reconciliation.

## IQ-L4-18 — Platform

Một team đề xuất active-active toàn hệ thống để tăng availability. Bạn yêu cầu chứng minh authority, cost và risk ở những workflows nào trước khi phê duyệt?

Keywords: active active authority financial consistency.

## IQ-L4-19 — Communication

Khách yêu cầu “bank-grade, exactly-once, zero downtime”. Bạn chuyển các từ này thành contract measurable có exclusions như thế nào mà không hứa điều chưa chứng minh?

Keywords: SLO contract exactly once claim boundaries.

## IQ-L4-20 — Defense

Hãy bảo vệ decision packet của bạn trước evidence trái chiều về nhu cầu, pháp lý hoặc economics. Khi nào bạn giữ, pivot, hold hoặc dừng; ai cần tham gia quyết định?

Keywords: decision review falsification hold no go.

Đọc và luyện theo thứ tự ở [[149 - Interview Track Hub]]. Gắn câu trả lời với bài tự làm ở [[131 - Practice Problems by Level]] hoặc [[132 - Project Briefs by Level]], không nhận kết quả project cũ của repo là evidence của mình.
