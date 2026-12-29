---
title: 104 - Level 3 Senior Systems Engineer
tags: [learning/levels, fintech/engineering]
aliases: []
created: 2026-09-14
updated: 2026-09-15
status: review
levels: [L3]
---

# Senior: tính đúng dưới thay đổi và sự cố


## Tiên quyết

Một workflow L2 có recovery và evidence thật. Level này không yêu cầu thuộc tất cả công nghệ HFT; cần đào sâu ít nhất một domain và hiểu đường lan truyền rủi ro sang domain khác.

## Kiến thức phải nối lại

1. Risk boundaries: account/tenant/venue/provider/currency; exposure có thể tăng ở đâu khi dữ liệu chậm? Đọc [[113 - Ledger Design and Invariants]], [[115 - Reconciliation Settlement and Treasury]].
2. Capacity và overload: arrival rate, queue age, queue depth, service time, drops, backpressure, tail latency. Stable averages không chứng minh bursts an toàn. Đọc [[119 - HFT Research and Performance Evidence]].
3. Migration: schema, API version, ledger contract, sequence, dedupe retention và replay version. Chỉ backfill đúng totals chưa chứng minh history tương đương.
4. Failover: split brain, fencing, authority transfer, snapshot/replay completeness; recovery time objective và recovery point objective là mục tiêu phải thử, không phải labels.
5. Controls: release approval, kill switch, cancel-only/reduce-risk paths, privileged adjustment, separation of duties và tamper-evident evidence.
6. Risk model: calibration, performance drift, overrides, version rollback và model-risk governance; không coi AI output là quyền chuyển tiền.
7. Market specialization: venue rulebook, order-state races, queue uncertainty, microstructure, fee schedule, funding và mark prices. Đọc [[118 - Capital Markets and HFT Mechanics]].
8. Business decisions: latency benefit có bù infrastructure cost không; provider outage có làm double-spend không; risk control đổi conversion và loss thế nào? Đọc [[122 - Unit Economics Pricing and Financial Risk]].

## Trade-off phải biết bảo vệ

Low latency và durable bookkeeping không nhất thiết phải nằm trong cùng synchronous hop, nhưng nếu tách phải biết ai chịu rủi ro trong khoảng lag. Active-active tăng availability của một số flows nhưng có thể làm phân quyền authority phức tạp. Một policy fail-closed phải giữ lối xử lý giảm rủi ro khi thích hợp, không đơn giản tắt toàn hệ thống vô điều kiện.

Không đặt mục tiêu “sub-microsecond production” từ microbenchmark laptop. Clock domain, hardware timestamp, queueing và workload đều nằm trong contract đo.

## Thực hành

PR-L3-01 đến PR-L3-05 trong [[131 - Practice Problems by Level]]. Chọn PJ-L3-01 hoặc PJ-L3-02 tại [[132 - Project Briefs by Level]]. Dự án nâng cao phải có baseline và thử điều kiện xấu, không cần giao dịch thật.

Bài nộp phải nêu các giả định không kiểm chứng được trên máy hiện tại. Nếu chưa có NIC timestamping, phần đó ghi unmeasured và vẫn đo chính xác phần local; không tổng hợp số để lấp bảng.

## Cửa qua L3

[[135 - Specialist Project Briefs]] bổ sung PJ-L3-03 đến PJ-L3-22, mỗi nhánh có acceptance/failure riêng và bài practice tiền đề. Phân biệt model correctness, data correctness, system safety và business impact; không dùng một số PnL/latency làm proof cho cả bốn. Câu L3 trong [[155 - Specialist Interview Questions by Level]] và [[108 - Industry Coverage Matrix]] giữ rõ nhánh đang được đánh giá.

- Safety invariants được kiểm tra qua crash/retry/concurrency/migration, không chỉ happy path.
- Mỗi performance claim nêu boundary đo, workload, sample count và lỗi/drop.
- Rerun current bytes tái tạo được kết luận chính trong phạm vi thử.
- Rollback không tái mở nguy cơ mà thay đổi vừa đóng; có degraded mode an toàn.
- Các rủi ro còn lại có owner, evidence cần bổ sung và trigger dừng.
- Giải thích được tác động tài chính với giả định và sensitivity, không bịa ROI.
- Trả lời [[153 - Level 3 Interview Questions]] bằng phản biện thiết kế chứ không liệt kê buzzwords.

## Keywords

“fencing token split brain financial workflow”, “ledger migration dual write reconciliation”, “coordinated omission open loop latency”, “recovery point objective financial external side effects”, “risk increasing versus risk reducing operations”, “model governance challenger champion”.

Đọc tiếp [[105 - Level 4 Staff and Business Systems Engineer]], [[124 - Product Discovery and Build Buy Decisions]], [[133 - Submission and Assessment Rubric]].
