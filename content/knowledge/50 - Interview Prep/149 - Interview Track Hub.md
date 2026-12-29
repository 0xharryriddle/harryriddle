---
title: 149 - Interview Track Hub
tags: [learning/interview, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Interview theo level — câu hỏi không đáp án

Ba bộ mới có **250 câu** hoàn toàn không đáp án, chia 50 câu mỗi level: 100 câu nền dưới đây, 100 câu chuyên ngành fintech/HFT tại [[155 - Specialist Interview Questions by Level]], và **50 câu Master Onsite & Specialist** (bao gồm bộ 6 câu kiểm tra năng lực chuẩn onsite Jane Street / Optiver / Citadel / Anthropic / DeepMind / Two Sigma + Distributed Systems, AI Inference và AI-Era Mastery) tại [[251 - Master Onsite Diagnostic and Specialist Interview Questions]]. Đọc trước chiến lược phỏng vấn 4 vai trò (QT, QR, Quant Dev/Core SWE, Post-Training AI + Staff Systems) và 4 quy tắc hành vi bắt buộc tại [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]]. Đây là câu hỏi biên soạn để học, không phải câu rò rỉ nội bộ từ một công ty cụ thể. Không quy đổi level thành chức danh/số năm chung của thị trường.

| Level | Bộ câu hỏi | Trọng tâm |
|---|---|---|
| L0 | [[150 - Level 0 Interview Questions]] | Tiền, actors, lifecycle, units và cách kiểm nguồn |
| L1 | [[151 - Level 1 Interview Questions]] | Component correctness, idempotency, market data, security |
| L2 | [[152 - Level 2 Interview Questions]] | Workflow, reconciliation, credit/data và external effects |
| L3 | [[153 - Level 3 Interview Questions]] | Latency evidence, recovery/migration, risk và model governance |
| L4 | [[154 - Level 4 Interview Questions]] | Business/authority, legal scope, economics và decisions đa đội |

Mỗi câu có keywords khi cần tra. Tự trả lời trước; đánh giá theo [[133 - Submission and Assessment Rubric]]. Không chấm dựa trên khả năng thuộc con số rate-limit hay tên mọi thư viện.

## Phòng thí nghiệm Trực quan và Hình SVG

Dùng Visual Lab để kiểm chứng trực giác (ví dụ: bẫy Lamport, Write Skew, Roofline, base-rate) trước buổi mock interview (không chứa đáp án).

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`clocks-ntp`)](../docs/visual-lab/index.html#sim=clocks-ntp) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Tài liệu cũ có đáp án

[[50 - Interview Prep/67 - 100 HFT and Rust Interview Questions with Detailed Answers|67 - 100 HFT and Rust Interview Questions with Detailed Answers]] và [[89 - Venue Architecture and Hardware Interview Questions]] là answer banks có trước yêu cầu “chỉ ra đề”. Chúng không là đường học mặc định; một số câu mang assumptions cần đọc [[141 - Coverage Gaps and Knowledge Corrections]]. Không mở chúng như đáp án cho đề mới.

Kiến thức theo level tại [[100 - Fintech and HFT Learning Path]]; áp dụng vào [[131 - Practice Problems by Level]] / [[132 - Project Briefs by Level]].
