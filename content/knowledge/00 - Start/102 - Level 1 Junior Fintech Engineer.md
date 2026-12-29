---
title: 102 - Level 1 Junior Fintech Engineer
tags: [learning/levels, fintech/engineering]
aliases: []
created: 2026-09-14
updated: 2026-09-15
status: review
levels: [L1]
---

# Junior: hoàn thành một component đúng


## Tiên quyết

Qua cửa L0 ở [[101 - Level 0 Financial and Engineering Foundations]]. Biết một ngôn ngữ, collections, error handling, unit tests, HTTP và SQL cơ bản. Rust cho trading track; ngôn ngữ backend khác được phép nếu chứng minh cùng invariants.

## Kiến thức cần học

1. Domain types: money không trộn currency, IDs không trộn tenant/provider, quantity không âm theo contract. Phân biệt parse error, validation error và business rejection.
2. Transaction: atomic writes, unique constraints và race giữa hai writers. Đọc [[113 - Ledger Design and Invariants]] và phần isolation của [[114 - Reliable Financial APIs and Events]].
3. Idempotent request: scope, payload conflict, retention và failure trước/sau commit. Không tạo key mới cho mỗi retry cùng ý định.
4. Payment state machine: authorize/capture/expire/refund riêng biệt; unknown được hiển thị rõ. Đọc [[112 - Payment Lifecycles and Rails]].
5. Market data: snapshot, delta, sequence/gap, schema và contract version. Đọc [[118 - Capital Markets and HFT Mechanics]] trước khi theo guide của một venue.
6. Kế toán operational: journal và account types, hold và available theo policy; adjustment không xóa lịch sử. Đọc [[111 - Money Accounting and Financial Mathematics]].
7. Security cơ bản: tenant boundary, server-side authorization, secrets không vào logs, webhook signature, input limits. Đọc [[116 - Security Fraud and Financial Data]].
8. Đo component: correctness trước performance; báo workload, clock, số sample và lỗi; không ghi benchmark giả làm expected output. Đọc [[119 - HFT Research and Performance Evidence]].

## Cách nhìn một task nhỏ

Task “thêm refund” không kết thúc ở endpoint trả 200. Cần hiểu original payment, cumulative amount được refund, identity của request, trạng thái xử lý và điều gì xảy ra nếu response mất. Junior được phép giới hạn phạm vi một currency/một method, nhưng phải công khai giới hạn và xử lý input ngoài phạm vi.

Component ít tính năng mà contract rõ tốt hơn module nhiều chức năng dựa trên assumptions ẩn. Không yêu cầu bạn tự thiết kế hạ tầng đa vùng ở L1.

## Thực hành

Làm PR-L1-01 đến PR-L1-05 ở [[131 - Practice Problems by Level]]. Chọn một trong PJ-L1-01 (ledger), PJ-L1-02 (payment lifecycle) hoặc PJ-L1-03 (market data) tại [[132 - Project Briefs by Level]].

Bài nộp phải có lệnh chạy do bạn thực sự thử, input fixture có nguồn hoặc nhãn synthetic, tests và known limitations. Không lấy runnable code có sẵn trong projects/ rồi coi là đã hoàn thành project mới.

## Cửa qua L1

Phần L1 của các bài 160–179 tại [[108 - Industry Coverage Matrix]] chuyển definitions thành contract nhỏ: account/accrual, invoice/allocation, policy/claim, bond schedule, token raw units hoặc handshake trace. Làm câu L1 ở [[155 - Specialist Interview Questions by Level]], ghi assumptions và invalid-input behavior. Không cần giải integration practice L2 trước khi nắm các contracts này.

- Component chạy được từ hướng dẫn sạch và output không giả.
- Invalid input không tạo side effect nửa chừng.
- Hai lần cùng operation không tạo hai nghĩa vụ khi contract cấm.
- Có test tình huống từ chối, duplicate và thứ tự state không hợp lệ.
- Chỉ rõ những gì test không chứng minh, nhất là external settlement.
- Giải thích trade-off của lựa chọn riêng trong [[151 - Level 1 Interview Questions]].

## Business ở level này

Nói được bug của component có thể tác động tới ai: khách bị thu hai lần, merchant không nhận payout, trader sử dụng stale book, ops phải dò thủ công. Không cần ước lượng tiền thiệt hại nếu chưa có data; chỉ rõ cơ chế và dữ liệu cần thu.

## Keywords

“unique constraint idempotency race”, “payment state machine authorization capture”, “domain primitive money type”, “webhook signature raw payload”, “order book sequence gap snapshot recovery”, “unit test property invariant”.

Đọc tiếp [[103 - Level 2 Independent Workflow Engineer]], dùng [[133 - Submission and Assessment Rubric]] để review.
