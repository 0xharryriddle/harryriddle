---
title: 130 - Practice and Projects Hub
tags: [learning/hub, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Practice và project — chỉ đề bài

Tôi ra đề và review; bạn là người làm. Không có implementation, pseudocode giải bài hay đáp án số ở nhánh đề mới. Ví dụ lý thuyết ở notes dùng để giải thích khái niệm, không là lời giải cho dataset của đề.

| Tài liệu | Cách dùng |
|---|---|
| [[131 - Practice Problems by Level]] | 25 bài nền, mỗi level 5 bài, có input/context, yêu cầu, bài nộp và tiêu chí |
| [[132 - Project Briefs by Level]] | 12 project nền: L0 2, L1 3, L2 3, L3 2, L4 2; chọn một nhánh sâu mỗi level |
| [[133 - Submission and Assessment Rubric]] | Gate correctness/evidence, cách nộp, quy ước hint và Exit Gates |
| [[134 - Specialist Practice Problems]] | 20 practice L2 cho các nhánh mở rộng fintech/HFT; synthetic inputs và failure contracts riêng |
| [[135 - Specialist Project Briefs]] | 20 project L3 chuyên ngành fintech/HFT, nối từng practice với integration, stress và business review |
| [[136 - Systems and Econometrics Project Briefs]] | 32 project hệ thống, concurrency, econometrics và venue |
| [[137 - Rust Foundations to Advanced Project Briefs]] | 16 project Rust từ vá nền tới specialty/capstone |
| [[252 - Math Quant Distributed and Inference Practice Problems]] | 20 practice L0–L4 cho Toán 7 trụ cột, Thuật toán Quant/RL, Distributed Systems, AI Inference và AI-Era Mastery |
| [[253 - Master Zero-Library and Systems Project Briefs]] | 20 project L1–L4 (gồm 4 dự án Zero-Library Math-to-Code lộ trình 16 tuần, Distributed Engines, AI Inference Engines và Verification/Agentic Harness) |
| [[257 - Inference Gateway Project Program]] | 9 dự án áp dụng cho lộ trình 256: gateway, benchmark, beta, TCO — sản phẩm thật, không thay 100 slot |

Catalog [[projects/practice/README|100 project tự làm]]: 32 briefs ban đầu + 32 tại [[136 - Systems and Econometrics Project Briefs]] + 16 tại [[137 - Rust Foundations to Advanced Project Briefs]] + 20 tại [[253 - Master Zero-Library and Systems Project Briefs]]. [[109 - Rust Foundations to Systems Learning Path]] và lessons 180–185 vá foundations tới capstone; [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] nối lộ trình Math-to-Code 16 tuần và hệ thống 5 tầng cùng [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]] và [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]]. Mỗi ID có một slot; không có code giải hoặc manifest rỗng (riêng `4` dự án capstone `PJ-L1-15`, `PJ-L1-16`, `PJ-L2-27`, `PJ-L2-28` có sẵn bộ test-only verification harness kiểm định black-box và AST cấm thư viện lõi).

Bộ practice tổng **65 bài**, project tổng **100** slot assessment và interview tổng **250**; [[257 - Inference Gateway Project Program]] có thêm **9** dự án applied không tính vào tổng slot. 32 project ban đầu giữ nguyên ID; hợp đồng đề, dữ liệu và nghiệm thu được hiệu chỉnh khi phát hiện lỗi. Bài nền giữ progression L0–L4; các nhánh mới thêm integration practice và project từ L1 tới L4, cùng interview L0–L4 tại [[155 - Specialist Interview Questions by Level]] và [[251 - Master Onsite Diagnostic and Specialist Interview Questions]]. [[108 - Industry Coverage Matrix]] cho biết bài nào kiểm outcome nào, không đòi người mới làm ngay project chuyên sâu.

Mọi dữ liệu tài chính/identity trong đề mặc định synthetic và offline. Public data chỉ dùng nếu có nguồn/permission phù hợp. Sandbox tự chọn không được suy là production/live-money evidence.

Code và answer banks cũ trong `projects/` / `50 - Interview Prep` là tài liệu tham khảo (code legacy có thể được sửa lỗi đã xác minh); không bắt buộc mở trước khi tự làm, không được nhận là bài nộp mới của mình.

Lộ trình [[100 - Fintech and HFT Learning Path]], kiến thức [[110 - Fintech Engineering Hub]], business [[120 - Fintech Business Hub]], interview [[149 - Interview Track Hub]].

## Phòng thí nghiệm Trực quan và Hình SVG

Mở Visual Lab (32 mô phỏng tổng hợp offline) để xây trực giác trước khi tự code bài làm (không chứa lời giải PR/PJ/IQ).

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`matrix-svd`)](../docs/visual-lab/index.html#sim=matrix-svd) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
