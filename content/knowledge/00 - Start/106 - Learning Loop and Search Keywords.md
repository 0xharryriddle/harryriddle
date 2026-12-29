---
title: 106 - Learning Loop and Search Keywords
tags: [learning/method, research/verification]
aliases: []
created: 2026-09-14
updated: 2026-09-14
status: review
levels: [L0, L1, L2, L3, L4]
---

# Cách học, tra cứu và nâng cấp kiến thức

## Vòng học một chủ đề

1. Đọc mục tiêu và tiên quyết; nếu thuật ngữ nền chưa hiểu, quay về prerequisite thay vì mở thêm nhiều tab.
2. Viết một đoạn giải thích bằng lời mình, một sơ đồ state/actors và các đơn vị quan trọng.
3. Mở ít nhất một nguồn sơ cấp trong [[140 - Verified Source Register]], tìm đúng heading hỗ trợ cơ chế.
4. Tạo một ví dụ nhỏ tự ghi nhãn synthetic. Dữ liệu minh họa không được trình bày như market data.
5. Làm một đề ở [[131 - Practice Problems by Level]]; khi gặp lỗi ghi giả thuyết, input và observed result.
6. Nộp theo [[133 - Submission and Assessment Rubric]] để review. Sửa hiểu nhầm trước khi tối ưu.
7. Sau khi qua gate, thử một điều kiện mới và nói kết luận cũ còn đúng ở đâu.

Không dùng số giờ đọc, số note hay số dòng code làm thước đo hiểu biết. Đây là phương pháp giáo trình đề xuất, không phải kết quả một nghiên cứu giáo dục.

## Ba tầng search

| Bạn đang kẹt ở đâu | Cách tìm | Ví dụ truy vấn |
|---|---|---|
| Không hiểu từ | Term + definition + authority | `clearing settlement CPMI glossary` |
| Không hiểu cơ chế | Entity + lifecycle/spec + provider | `Stripe PaymentIntent lifecycle requires_capture` |
| Không hiểu lỗi | Mechanism + failure mode | `payment timeout ambiguous outcome idempotency` |
| Không hiểu số | Metric + assumptions + derivation | `Sharpe ratio serial correlation annualization Lo` |
| Không hiểu luật | Số hiệu chính xác + nguồn chính thức + sửa đổi | `52/2024/NĐ-CP site:vanban.chinhphu.vn` |
| Không hiểu code | Symbol + docs đúng version | `TigerBeetle post_pending_transfer AMOUNT_MAX` |

Search results chỉ dùng để tìm đường. Đọc trang/paper thật; snippet, AI summary, lỗi 200 có footer trống và tên file không chứng minh nội dung.

## Từ Việt sang từ khóa quốc tế

| Tiếng Việt | Keyword chuẩn để bắt đầu | Cần tránh nhầm |
|---|---|---|
| Đối soát | reconciliation, breaks, matching | Matching engine khớp lệnh là nghĩa khác |
| Quyết toán/thanh toán cuối | settlement, settlement finality | Payment request completion |
| Bút toán | journal entry, posting | Event bất kỳ |
| Số dư khả dụng | available balance, spendable funds | Posted balance |
| Khoản giữ | authorization hold, reservation | Final debit |
| Sai thứ tự/trùng | out-of-order delivery, duplicate event | Business event đã xảy ra hai lần |
| Tranh chấp | dispute, chargeback | Voluntary refund |
| Nợ quá hạn | delinquency, days past due | Fraud và default không cùng nghĩa |
| Rủi ro thanh khoản | liquidity risk | Insolvency/credit risk |
| Độ trễ đuôi | tail latency, jitter | Average latency |
| Dòng lệnh bất lợi | adverse selection, post-trade markout | “Toxic” không tự là hành vi bất hợp pháp |
| Chủ sở hữu hưởng lợi | beneficial owner, UBO | Account login owner |

## Chọn nguồn theo loại câu hỏi

Spec/provider docs trả lời behavior của API; rulebook/exchange docs trả lời matching và execution; regulator/legal text trả lời nghĩa vụ trong phạm vi pháp lý; original paper trả lời mô hình và evidence nghiên cứu; engineering synthesis trả lời một lựa chọn thiết kế với assumptions.

Blog tốt có thể giúp trực giác, nhưng không thay regulation, benchmark reproduction hay formal spec. Nguồn chính thức cũng có thể cũ hoặc mâu thuẫn phiên bản: ghi date/version, giữ uncertainty, không chọn thầm.

## Mẫu câu hỏi gửi review

- Tôi đang học note và level nào?
- Tôi hiểu cơ chế hiện tại như thế nào?
- Tôi kẹt ở transition/công thức/dữ liệu nào?
- Tôi đã đọc URL/heading nào?
- Input nào, kỳ vọng theo contract nào, output thực tế nào?
- Tôi muốn hint, phản biện, hay lời giải? Mặc định chỉ hint và review, không làm hộ.

## Ghi nhận tiến bộ

Mỗi lần học ghi ngày, nguồn/version, câu hỏi, điều từng hiểu sai, bài đã nộp và feedback chưa xử lý. Mỗi mức năng lực gắn một evidence cụ thể. Không tự ghi “verified” khi chỉ đọc một bài blog.

Với kiến thức thay đổi nhanh (fees, limits, product params, regulations), recheck trước khi dùng. Với toán/định nghĩa ổn định, chú ý assumptions. Với performance, số đo chỉ có giá trị cho workload và environment đã đo.

Điểm vào toàn bộ giáo trình: [[100 - Fintech and HFT Learning Path]]. Các giới hạn hiện có: [[141 - Coverage Gaps and Knowledge Corrections]].
