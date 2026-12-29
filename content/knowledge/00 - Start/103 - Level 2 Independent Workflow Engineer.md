---
title: 103 - Level 2 Independent Workflow Engineer
tags: [learning/levels, fintech/engineering]
aliases: []
created: 2026-09-14
updated: 2026-09-15
status: review
levels: [L2]
---

# Mid-level: sở hữu một workflow


## Tiên quyết

Có một component L1 do bạn tự làm, có tests và hiểu giới hạn. Không cần hoàn thành mọi project L1. Level này chuyển từ “hàm đúng” sang “nghĩa vụ không thất lạc qua nhiều hệ thống”.

## Kiến thức cần học

1. Authority map: nguồn sự thật cho request, payment, journal, external funds và status cho người dùng. Không dùng “eventual consistency” để né câu hỏi khi nào được phép chi.
2. Crash windows: local intent, external side effect, acknowledgment, outbox/inbox, retry và replay. Đọc [[114 - Reliable Financial APIs and Events]].
3. Reconciliation: independent sources, one-to-many matching, cutoff, fees, suspense, aging, resolution workflow. Đọc [[115 - Reconciliation Settlement and Treasury]].
4. Data contracts: schema evolution, backward compatibility, effective time vs received time, lineage, reproducible imports.
5. Credit workflow: application, decision, disbursement, accrual, repayments, delinquency, collections. Đọc [[117 - Lending Credit and Model Risk]]. Không nhầm loan approval với cash disbursed.
6. Research controls: leakage, train/validation/test theo thời gian, thử nhiều cấu hình, realistic fills và fees. Đọc [[119 - HFT Research and Performance Evidence]].
7. Security/risk: risk-based checks, tenant isolation, sensitive data access, reason codes và human review. Đọc [[116 - Security Fraud and Financial Data]].
8. Unit economics theo cohort/rail: approval, net revenue, variable cost, fraud/credit loss, reconciliation labor và funding cost. Đọc [[122 - Unit Economics Pricing and Financial Risk]].

## Điều làm mức độ khó tăng

Một local transaction có thể atomic trong khi payment bên ngoài đã xảy ra trước khi máy chết. Một record không có match có thể là timing issue hoặc mất tiền thật. Một fraud model có precision cao vẫn làm mất lợi nhuận vì false declines. Những câu hỏi này cần kết nối domain, code, dữ liệu và operations.

Đừng mô tả workflow bằng một sequence diagram happy-path. Cần state transitions, các điểm không thể biết chắc và ai có quyền giải quyết từng trạng thái.

## Thực hành

Làm PR-L2-01 đến PR-L2-05 ở [[131 - Practice Problems by Level]]. Chọn PJ-L2-01, PJ-L2-02 hoặc PJ-L2-03 trong [[132 - Project Briefs by Level]].

Bài nộp gồm event history trước/sau restart, fault matrix, unresolved states, matching decisions và dòng tiền. Dữ liệu replay thật không chứng minh simulated fills thật; ghi rõ phần observed và modeled.

## Cửa qua L2

Ngoài bộ nền, các PR-L2-06 đến PR-L2-25 tại [[134 - Specialist Practice Problems]] kiểm workflows của 20 nhánh trong [[108 - Industry Coverage Matrix]]. Mỗi đề nói rõ fixed inputs, chỗ intentionally missing hoặc nhiệm vụ tự tạo fixture. Chọn nhánh đang học, không đổi dữ liệu âm thầm để bài qua test; dùng câu L2 ở [[155 - Specialist Interview Questions by Level]] để bảo vệ quyết định.

- Mỗi business effect có identity/provenance và được recovery theo contract.
- Không mất event chỉ vì đã trả ACK; duplicate không tạo tiền lần hai.
- Unknown không bị ép thành failed hoặc success để dashboard đẹp.
- Đối soát không tự ghép sai ambiguous candidates.
- Có runbook và phân quyền cho những hành động sửa trạng thái/tiền.
- Có một bảng costs/losses dựa trên giả định ghi nhãn hoặc data có nguồn.
- Bảo vệ thiết kế trước câu hỏi [[152 - Level 2 Interview Questions]].

## Phạm vi chủ động không làm

Không bắt buộc active-active, multi-region consensus hoặc mô hình ML riêng. Nếu một DB và worker đáp ứng envelope đã thử, giữ đơn giản. Nếu giới hạn load chưa đo, viết “chưa đo”, không “scale dễ”.

## Keywords

“payment orchestration ambiguous outcome recovery”, “reconciliation break resolution workflow”, “outbox inbox at least once”, “event time point in time correct dataset”, “loan origination servicing delinquency”, “cost sensitive fraud decision threshold”.

Tiếp theo [[104 - Level 3 Senior Systems Engineer]]; rubric [[133 - Submission and Assessment Rubric]].
