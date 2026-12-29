---
title: 153 - Level 3 Interview Questions
tags: [learning/interview, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L3]
---

# Interview L3 — chỉ câu hỏi

Đây là câu hỏi do giáo trình biên soạn, không phải câu hỏi được xác nhận của một công ty hay chuẩn chức danh chung. Không có đáp án hoặc lời giải mẫu. Đọc [[104 - Level 3 Senior Systems Engineer]]; cách tự luyện tại [[133 - Submission and Assessment Rubric]]. Nguồn học cơ chế nằm trong [[140 - Verified Source Register]], không phải đáp án cần học thuộc.

Với mỗi câu, trả lời bằng lời mình, dùng ví dụ tự tạo có nhãn, nói assumptions và điều chưa biết. Reviewer chấm reasoning/evidence theo level, không chấm số lượng buzzwords. Keywords dùng khi kẹt, không phải danh sách đáp án.

## IQ-L3-01 — Performance

Một benchmark closed-loop cho p99 đẹp trong lúc server gặp stalls. Thiết kế thí nghiệm nào kiểm tra offered load và coordinated omission?

Keywords: open loop coordinated omission.

## IQ-L3-02 — Performance

Có được cộng p99 parser, risk và gateway thành p99 tick-to-trade không? Cần records và aggregation nào để bảo vệ một con số end-to-end?

Keywords: latency quantiles correlation pairing.

## IQ-L3-03 — Performance

NIC hardware timestamp, TX completion, TCP ACK và exchange ACK khác nhau gì? Bạn sẽ mô tả clock domain/measurement boundary thế nào?

Keywords: SO_TIMESTAMPING PHC transmit completion.

## IQ-L3-04 — Performance

Một optimization cải thiện median nhưng tệ hơn dưới burst. Bạn chọn workload, safety và kinh tế thế nào để quyết định giữ/bỏ?

Keywords: burst workload tail latency tradeoff.

## IQ-L3-05 — Performance

Lock-free queue nhanh hơn ở microbenchmark nhưng chậm trong pipeline. Bạn điều tra topology, contention, NUMA, backpressure và measurement bias theo thứ tự nào?

Keywords: NUMA cache locality backpressure profiling.

## IQ-L3-06 — Migration

Migrate ledger sang multi-currency trong khi còn pending operations. Những invariants/history nào phải giữ ngoài final balance?

Keywords: ledger migration currency scale history.

## IQ-L3-07 — Migration

Hai workers cũ/mới cùng cho rằng mình được quyền ghi sau failover. Fencing contract phải bảo vệ những consumer/side effects nào?

Keywords: split brain fencing financial effects.

## IQ-L3-08 — Recovery

Restore DB thành công nhưng provider đã thực hiện effects sau snapshot. Bạn xác lập RPO tài chính và đường recovery thế nào?

Keywords: external effects snapshot reconciliation RPO.

## IQ-L3-09 — Recovery

Dedupe retention hết trước khi historical replay chạy. Có thể phát sinh lỗi gì và policy migration/archiving cần nêu ra sao?

Keywords: dedupe retention replay identity.

## IQ-L3-10 — Recovery

Rollback một control mới làm hệ thống quay lại lỗ hổng cũ. Bạn định nghĩa rollback/degraded mode thế nào để vẫn fail-closed trong scope?

Keywords: safe rollback degraded financial workflow.

## IQ-L3-11 — Risk

Fast risk cache lag phía portfolio authority. Exposure budget và permission contract cần gì để lag không thành rủi ro không giới hạn?

Keywords: risk reservation stale cache exposure.

## IQ-L3-12 — OMS

Trade correction đến sau final cancel. OMS, positions, PnL và limits nên phân biệt residual cancellation với execution revision như thế nào?

Keywords: FIX trade bust correction terminal state.

## IQ-L3-13 — Research

Bạn đã thử nhiều strategy variants rồi chỉ giữ Sharpe tốt nhất. Evidence registry và evaluation procedure nào cần công bố để người khác đánh giá selection bias?

Keywords: multiple testing deflated Sharpe PBO.

## IQ-L3-14 — Research

Tại sao annualize Sharpe theo đúng frequency vẫn có thể sai? Hãy nêu assumptions, calendar và dependence cần kiểm trước khi báo annualized ratio.

Keywords: Sharpe autocorrelation annualization Lo.

## IQ-L3-15 — Research

Hai fill models cho kết luận trái nhau nhưng dữ liệu chỉ là L2. Bạn sẽ viết kết luận research và bước kiểm định tiếp thế nào mà không chọn model có PnL đẹp?

Keywords: fill model uncertainty sensitivity.

## IQ-L3-16 — Fraud/AI

Fraud labels đến trễ, manual-review queue có giới hạn. Bạn đánh giá threshold/model bằng loss, conversion và backlog theo thời gian thế nào?

Keywords: delayed labels review capacity fraud loss.

## IQ-L3-17 — Fraud/AI

AI trợ lý reconciliation đề xuất match có reference không tồn tại. Thiết kế validation và authority boundary nào ngăn nó tự sửa tiền?

Keywords: LLM provenance typed output financial authority.

## IQ-L3-18 — Treasury

Sản phẩm vẫn tạo positive contribution nhưng không payout được vào cuối tuần. Bạn điều tra restricted funds, prefunding và settlement calendar ra sao?

Keywords: liquidity risk cash flow prefunding.

## IQ-L3-19 — Incident

Một incident có lost responses, duplicate event và spreadsheet adjustment thủ công. Evidence nào bạn giữ trước khi reconcile và resume?

Keywords: financial incident timeline audit recovery.

## IQ-L3-20 — Chuyên môn

Chọn một quyết định systems của project bạn: trình bày baseline, trade-off, result thực, failure chưa thử và điều kiện khiến quyết định đảo chiều.

Keywords: engineering decision evidence limits.

Đọc và luyện theo thứ tự ở [[149 - Interview Track Hub]]. Gắn câu trả lời với bài tự làm ở [[131 - Practice Problems by Level]] hoặc [[132 - Project Briefs by Level]], không nhận kết quả project cũ của repo là evidence của mình.
