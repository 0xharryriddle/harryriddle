---
title: 152 - Level 2 Interview Questions
tags: [learning/interview, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L2]
---

# Interview L2 — chỉ câu hỏi

Đây là câu hỏi do giáo trình biên soạn, không phải câu hỏi được xác nhận của một công ty hay chuẩn chức danh chung. Không có đáp án hoặc lời giải mẫu. Đọc [[103 - Level 2 Independent Workflow Engineer]]; cách tự luyện tại [[133 - Submission and Assessment Rubric]]. Nguồn học cơ chế nằm trong [[140 - Verified Source Register]], không phải đáp án cần học thuộc.

Với mỗi câu, trả lời bằng lời mình, dùng ví dụ tự tạo có nhãn, nói assumptions và điều chưa biết. Reviewer chấm reasoning/evidence theo level, không chấm số lượng buzzwords. Keywords dùng khi kẹt, không phải danh sách đáp án.

## IQ-L2-01 — Workflow

Bạn tách authorities giữa operation service, ledger và provider như thế nào? Khi ba bên mâu thuẫn, trạng thái nào người dùng được thấy và ai được phép sửa tiền?

Keywords: authority map financial workflow.

## IQ-L2-02 — Workflow

Outbox/inbox giải quyết cửa sổ crash nào và không giải quyết cửa sổ nào? Nếu external effect xảy ra trước local commit thì còn phải làm gì?

Keywords: transactional outbox inbox external effect.

## IQ-L2-03 — Workflow

Bạn định retry một Serializable transaction bị abort. Những side effects nào có nguy cơ lặp và retry cả transaction khác retry statement cuối ra sao?

Keywords: PostgreSQL serializable retry transaction.

## IQ-L2-04 — Workflow

Provider A timeout, B đang khỏe. Khi nào fallback tạo double payment risk, và evidence nào cần trước khi chuyển route?

Keywords: payment routing ambiguous outcome.

## IQ-L2-05 — Ledger

Hai requests đồng thời reserve phần lớn cùng một balance. Hãy đưa interleaving có thể phá invariant và một phương pháp kiểm chứng giải pháp bạn chọn.

Keywords: write skew concurrent holds.

## IQ-L2-06 — Reconciliation

Vì sao payout không nhất thiết tương ứng một payment? Thiết kế data model cho fees, refunds và batch membership mà không ép one-to-one.

Keywords: payout batch balance transaction.

## IQ-L2-07 — Reconciliation

Hai records có cùng amount và cùng ngày nhưng thiếu reference. Bạn auto-match, hold hay cần data khác? Nêu rủi ro của quyết định.

Keywords: ambiguous reconciliation matching.

## IQ-L2-08 — Reconciliation

Tổng net discrepancy bằng zero nhưng vẫn có unmatched records. Báo cáo cần thêm những đại lượng nào và vì sao?

Keywords: gross net mismatch reconciliation.

## IQ-L2-09 — Reconciliation

Bank booking date khác provider created time. Bạn chốt period cutoff, late arrival và correction import thế nào?

Keywords: value date booking date cutoff.

## IQ-L2-10 — Operations

Một analyst cần rerun import và một finance approver cần post adjustment. Phân quyền và evidence của hai actions khác nhau ở đâu?

Keywords: segregation duties adjustment audit.

## IQ-L2-11 — Credit

Loan approval thành công nhưng disbursement chưa rõ. Bạn mô hình khoản phải thu, cash và trạng thái cho khách thế nào trong contract học tập?

Keywords: loan approval disbursement uncertainty.

## IQ-L2-12 — Credit

Một repayment bị reverse sau khi loan được đóng. Những balances, states và downstream reports cần xem lại?

Keywords: loan servicing repayment reversal.

## IQ-L2-13 — Credit

Default rate của cohort mới thấp hơn cohort cũ. Bạn kiểm tra maturity, censoring và policy version thế nào trước khi so model?

Keywords: credit vintage censoring selection bias.

## IQ-L2-14 — Data/AI

Một feature được công bố sau decision time nhưng mang event time cũ. Pipeline point-in-time phải dùng clock/field nào và bạn test leakage ra sao?

Keywords: feature availability time point in time.

## IQ-L2-15 — Data/AI

Credit score có AUC cao nhưng probability estimates lệch. Điều đó ảnh hưởng threshold/pricing/expected loss như thế nào?

Keywords: ranking calibration credit risk.

## IQ-L2-16 — Security

Consent bị revoke khi background sync đã được schedule. Bạn định nghĩa authorization tại thời điểm nào và xử lý downstream copies ra sao?

Keywords: consent revocation scheduled sync.

## IQ-L2-17 — HFT

L2 market data đủ để biết fill probability của lệnh bạn định gửi không? Hãy trình bày những assumptions bắt buộc và cách sensitivity test.

Keywords: market by price queue fill simulation.

## IQ-L2-18 — HFT

Backtest dùng cùng logic live nhưng không có hidden liquidity/cancel delay. Câu “replay giống production” đã chứng minh và chưa chứng minh gì?

Keywords: replay counterfactual fills execution model.

## IQ-L2-19 — Business

So hai PSP theo price, approval, fraud loss, payout timing và support. Bạn chốt unit economics denominator và tránh double-count costs thế nào?

Keywords: payment unit economics gross net.

## IQ-L2-20 — Thiết kế

Hãy thiết kế workflow một currency từ payment request tới ledger và reconciliation. Phải chỉ ra unknown states, identity, crash points và acceptance evidence, không chỉ liệt kê services.

Keywords: end to end payment design reconciliation.

Đọc và luyện theo thứ tự ở [[149 - Interview Track Hub]]. Gắn câu trả lời với bài tự làm ở [[131 - Practice Problems by Level]] hoặc [[132 - Project Briefs by Level]], không nhận kết quả project cũ của repo là evidence của mình.
