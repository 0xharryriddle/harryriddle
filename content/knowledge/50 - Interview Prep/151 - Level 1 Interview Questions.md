---
title: 151 - Level 1 Interview Questions
tags: [learning/interview, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L1]
---

# Interview L1 — chỉ câu hỏi

Đây là câu hỏi do giáo trình biên soạn, không phải câu hỏi được xác nhận của một công ty hay chuẩn chức danh chung. Không có đáp án hoặc lời giải mẫu. Đọc [[102 - Level 1 Junior Fintech Engineer]]; cách tự luyện tại [[133 - Submission and Assessment Rubric]]. Nguồn học cơ chế nằm trong [[140 - Verified Source Register]], không phải đáp án cần học thuộc.

Với mỗi câu, trả lời bằng lời mình, dùng ví dụ tự tạo có nhãn, nói assumptions và điều chưa biết. Reviewer chấm reasoning/evidence theo level, không chấm số lượng buzzwords. Keywords dùng khi kẹt, không phải danh sách đáp án.

## IQ-L1-01 — Money/ledger

Bạn thiết kế Money type cho API và database thế nào để không cộng nhầm currency hoặc silently round? Hãy mô tả contract parse/serialize và các test biên.

Keywords: money domain type exact numeric.

## IQ-L1-02 — Money/ledger

Một transfer cần thay đổi hai accounts và ghi operation ID. Transaction boundary nào giữ được invariant, và bạn sẽ thử failure giữa các writes ra sao?

Keywords: atomic journal idempotency transaction.

## IQ-L1-03 — Money/ledger

Cùng idempotency key nhưng payload khác đến cùng lúc. Bạn muốn API thể hiện gì và chống race như thế nào trong scope một database?

Keywords: idempotency key payload conflict concurrency.

## IQ-L1-04 — Money/ledger

Posted, pending và available khác nhau thế nào trong component bạn xây? Vì sao chỉ kiểm balance lúc post có thể không bảo vệ một lời hứa reserve?

Keywords: pending reservation available balance.

## IQ-L1-05 — Money/ledger

Khi phát hiện một posting sai, bạn có sửa trực tiếp record cũ không? Hãy đề xuất contract correction và giải thích trade-off audit/privacy.

Keywords: immutable journal reversal audit.

## IQ-L1-06 — API/events

Một POST timeout sau khi server commit. Phân biệt operation ID, attempt ID và trace ID; client cần nguồn nào để quyết định retry?

Keywords: ambiguous commit operation identity.

## IQ-L1-07 — API/events

Stripe idempotency có những giới hạn nào cần đọc về execution boundary, retention và errors? Vì sao không suy ra exactly-once end-to-end?

Keywords: Stripe idempotency retention execution.

## IQ-L1-08 — API/events

Handler nhận cùng event hai lần, lần đầu crash giữa xử lý. “Đã thấy event ID” khác “đã hoàn tất effect” thế nào?

Keywords: webhook inbox processed crash.

## IQ-L1-09 — API/events

Webhook signature verification dùng raw body có ý nghĩa gì? Nó đã giải quyết duplicate, ordering và authorization nghiệp vụ chưa?

Keywords: raw payload webhook signature replay.

## IQ-L1-10 — API/events

Bạn trả ACK nhanh nhưng đẩy event vào memory queue. Khi máy chết, hợp đồng tiếp nhận nào bị ảnh hưởng và bạn sẽ chứng minh bằng test gì?

Keywords: durable intake acknowledgement.

## IQ-L1-11 — Market data

Tại sao phải ghép snapshot với incremental sequence ranges? Hãy mô tả fixtures phân biệt duplicate, overlap và gap mà không đoán protocol của venue khác.

Keywords: snapshot delta sequence range.

## IQ-L1-12 — Market data

Quantity trong update là absolute replacement hoặc delta sẽ thay đổi book builder thế nào? Bạn xác minh semantics ở đâu thay vì suy từ field name?

Keywords: market depth absolute quantity delta.

## IQ-L1-13 — Market data

Một snapshot bị giới hạn depth có thể dùng cho những kết luận nào? Điều gì không được khẳng định về full book và queue?

Keywords: limited depth market by price queue.

## IQ-L1-14 — OMS

Lệnh đang Pending Cancel có thể tạo thêm execution reports không? Phân biệt cancel requested, effective cancellation và report receipt.

Keywords: FIX pending cancel execution report.

## IQ-L1-15 — Rust/systems

Bạn chọn owned data, borrowing và shared state thế nào cho parser→book pipeline? Allocation nào nằm trên hot path và bạn định đo ra sao?

Keywords: Rust ownership allocation hot path.

## IQ-L1-16 — Rust/systems

Mutex, SPSC queue và async task giải quyết những loại coordination nào? Tại sao không chọn lock-free chỉ vì tên gọi?

Keywords: SPSC mutex async contention.

## IQ-L1-17 — Testing

Unit test, property test và deterministic replay kiểm tra các loại claims nào? Hai implementations đồng ý với nhau có thể cùng sai không?

Keywords: property testing differential common mode.

## IQ-L1-18 — Security

User đã login yêu cầu refund payment của tenant khác. Bạn đặt enforcement ở đâu và test những đường truy cập nào ngoài happy path?

Keywords: object authorization tenant isolation.

## IQ-L1-19 — Business

Một feature tăng payment attempts nhưng settled intents không tăng. Bạn định nghĩa conversion và billing units thế nào để không báo tăng trưởng sai?

Keywords: attempt intent conversion denominator.

## IQ-L1-20 — Tự review

Trong component bạn tự làm, chỉ ra một điều đã chạy, một điều chỉ mới thiết kế và một assumption provider chưa xác minh. Chứng cứ nào khiến bạn đổi kết luận?

Keywords: implementation evidence assumption boundary.

Đọc và luyện theo thứ tự ở [[149 - Interview Track Hub]]. Gắn câu trả lời với bài tự làm ở [[131 - Practice Problems by Level]] hoặc [[132 - Project Briefs by Level]], không nhận kết quả project cũ của repo là evidence của mình.
