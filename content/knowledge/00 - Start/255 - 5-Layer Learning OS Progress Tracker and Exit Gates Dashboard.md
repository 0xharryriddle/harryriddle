---
title: 255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard
tags: [learning/os, progress-tracker, exit-gates, spaced-repetition, capstones]
aliases: ["5-Layer Learning OS Progress Tracker", "Exit Gates Dashboard"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Bảng Theo dõi Tiến độ 5-Layer Learning OS và Cửa Thoát (Exit Gates Dashboard)

## 1. Quy ước Trạng thái Trung thực (Evidence-Only State Machine)

Bảng điều khiển này vận hành trực tiếp khung **5-Layer Learning OS**, lộ trình tham khảo `16` tuần Math-to-Code và **4 Mandatory Exit Gates** định nghĩa tại [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]], đồng bộ với chuẩn bằng chứng tại [[133 - Submission and Assessment Rubric]] và sổ lỗi [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]].

**Quy ước trạng thái bắt buộc (cấm điền tiến độ giả):**
- `NOT-STARTED`: Chưa bắt đầu. Mọi hàng dưới đây khởi tạo trung thực ở `NOT-STARTED`.
- `IN-PROGRESS`: Đã đọc tài liệu/nguồn gốc và đang viết chứng minh giấy trắng hoặc trang Feynman 1-Page.
- `CODE-WRITTEN`: Đã tự viết mã Zero-Library nhưng chưa qua bộ kiểm thử độc lập.
- `HARNESS-PASS`: Đã vượt qua toàn bộ bộ test-only verification harness (bao gồm kiểm toán AST cấm thư viện lõi và sai số số học `<= 1e-6`).
- `GATE-VERIFIED`: Đã vượt đồng thời cả `4` Exit Gates (Gate 1 + Gate 2 + Gate 3 + Gate 4 `> 85%` ở mốc Day `21`) và khép kín mọi lỗi `E1`–`E5` liên quan.

---

## 2. Tầng 0: Cổng Cắt tỉa Toán Phổ thông (6 Non-Negotiable Prerequisites)

Chỉ vượt qua khi bạn tự viết công thức và giải `1` ví dụ nhỏ không nhìn tài liệu trong dưới `30` phút:

| # | Tiền đề bắt buộc | Nối trực tiếp tới | Trạng thái | Ngày kiểm chứng | Link bằng chứng / Ghi chú |
| :---: | :--- | :--- | :---: | :---: | :--- |
| `1` | **Chain Rule** (Đạo hàm hàm hợp đa biến) | `202`, `207` | `NOT-STARTED` | `—` | `—` |
| `2` | **Taylor Series** (Khai triển bậc `1`–`2` & phần dư) | `206`, `207` | `NOT-STARTED` | `—` | `—` |
| `3` | **Integrals** (Tích phân xác định & từng phần) | `203`, `205` | `NOT-STARTED` | `—` | `—` |
| `4` | **Logarithms** (`log-sum-exp`, log-likelihood, entropy) | `202`, `204`, `205` | `NOT-STARTED` | `—` | `—` |
| `5` | **Combinatorics** (Tổ hợp, hoán vị, bao hàm–loại trừ) | `203` | `NOT-STARTED` | `—` | `—` |
| `6` | **Basic Linear Algebra** (Dot product, nhân ma trận, hệ tuyến tính) | `202` | `NOT-STARTED` | `—` | `—` |

---

## 3. Bảng 4 Dự án Capstone Math-to-Code & Test-Only Verification Harnesses

Mỗi dự án capstone trong [[253 - Master Zero-Library and Systems Project Briefs]] đi kèm một **bộ kiểm thử thuần test (test-only verification harness)** không chứa lời giải, tự động kiểm tra: (a) kiểm toán AST cấm import/gọi hàm giải lõi từ thư viện đóng gói sẵn, (b) tính đúng đắn số học và bất biến toán học trong dung sai quy định, và (c) các tình huống lỗi biên bắt buộc.

| Giai đoạn | Dự án Capstone | Bài học lõi | Gate 1 (Giấy trắng) | Gate 2 (`>= 2` giả định ẩn) | Gate 3 (Test-Only Harness) | Gate 4 (Day `21` `> 85%`) | Trạng thái tổng |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Tuần `1`–`4` | `PJ-L1-15` ([[projects/practice/pj-l1-15-math-linalg-autodiff/README\|Slot & Contract]]) | `202`, `203` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` |
| Tuần `5`–`8` | `PJ-L1-16` ([[projects/practice/pj-l1-16-math-infotheory-adf/README\|Slot & Contract]]) | `203`, `205`, `208` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` |
| Tuần `9`–`12` | `PJ-L2-27` ([[projects/practice/pj-l2-27-optimizers-qp-xgboost/README\|Slot & Contract]]) | `206`, `211` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` |
| Tuần `13`–`16` | `PJ-L2-28` ([[projects/practice/pj-l2-28-kalman-sde-rl-posttrain/README\|Slot & Contract]]) | `207`, `212`, `214` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` | `NOT-STARTED` |

**Lệnh chạy 4 bộ test-only verification harnesses sau khi bạn tự viết tệp `solution.py` trong từng thư mục dự án:**

```bash
pytest projects/practice/pj-l1-15-math-linalg-autodiff/tests/test_pj_l1_15_harness.py
pytest projects/practice/pj-l1-16-math-infotheory-adf/tests/test_pj_l1_16_harness.py
pytest projects/practice/pj-l2-27-optimizers-qp-xgboost/tests/test_pj_l2_27_harness.py
pytest projects/practice/pj-l2-28-kalman-sde-rl-posttrain/tests/test_pj_l2_28_harness.py
```

---

## 4. Ma trận Theo dõi Theo Trục & Lịch Lặp Ngắt quãng (`D1 → D3 → D7 → D21 → D60`)

Đánh dấu ngày hoàn thành thực tế cho từng mốc kiểm tra Active Recall (khuyến nghị xuất thẻ bằng `scripts/export_anki_tsv.py` theo chuẩn Anki `2.1.54+` `[S258]`):

| Trục / Mô-đun | Phạm vi bài học | Feynman 1-Page | `D1` | `D3` | `D7` | `D21` (`> 85%`) | `D60` | Trạng thái |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Core Math Pillars 1–4** | `202`, `203`, `204`, `205` ([[201 - Core Math for Quant and AI Hub\|Hub 201]]) | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **Core Math Pillars 5–7** | `206`, `207`, `208` | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **Quant & AI Algorithms** | `211`, `212`, `213`, `214` ([[210 - Quantitative Algorithms and AI Blueprint Hub\|Hub 210]]) | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **Distributed Core & Storage** | `221`–`227` ([[220 - Distributed Systems and Engines Hub\|Hub 220]]) | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **OLAP & Vector Engines (Phase 2)** | [[228 - OLAP Query Engines Columnar Storage Vectorized Execution and Lakehouse Formats\|228]], [[229 - Vector Retrieval Engines HNSW DiskANN Product Quantization and Hybrid Search\|229]] | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **AI Inference & RL Post-Training** | `231`–`236` ([[230 - AI Inference and Post-Training Engines Hub\|Hub 230]]) | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **GPU Kernels, Pre-Training & Post-Transformer (Phase 2)** | [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks\|237]], [[238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance\|238]], [[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines\|239]] | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **AI-Era Mastery & Verification** | `241`–`244` ([[240 - AI-Era Mastery and Verification Hub\|Hub 240]]) | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |
| **4-Role Interview Readiness** | `250`, `251`, `252` ([[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook\|Hub 250]]) | `NOT-STARTED` | `—` | `—` | `—` | `—` | `—` | `NOT-STARTED` |

---

## 5. Nhật ký Kiểm toán Tỉ lệ Tuần (`30% Theory / 70% Proof & Code`)

*Ghi thực tế giờ học cuối mỗi tuần để phát hiện sớm bẫy "đọc thụ động quá nhiều, viết chứng minh và code quá ít". Nếu tỉ lệ Thực chứng dưới `60%` trong `2` tuần liên tiếp, dừng đọc bài mới để hoàn tất bài tập và harness.*

| Tuần | Ngày kết thúc | Giờ Lý thuyết (`%`) | Giờ Chứng minh & Zero-Library Code (`%`) | Lỗi `E1`–`E5` mới ghi | Lỗi đã đóng (`VERIFIED-D21`) | Quyết định tuần tới (Tiếp tục / Dừng vá lỗ hổng) |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- |

---

## Phòng thí nghiệm Trực quan và Hình SVG

Theo dõi **Exit Gate 4 (Day 21 > 85%)** trực quan và mở nhanh 32 mô phỏng cùng 22 hình SVG của toàn kho học.

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`simpson-learningos`)](../docs/visual-lab/index.html#sim=simpson-learningos) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra vận hành Dashboard

1. Phân biệt sự khác nhau về bằng chứng giữa trạng thái `CODE-WRITTEN`, `HARNESS-PASS` và `GATE-VERIFIED`. Tại sao vượt qua `pytest` trên bộ test-only harness chưa đủ để chuyển sang `GATE-VERIFIED`?
2. Nếu kết thúc Tuần `4` mà `PJ-L1-15` đạt `HARNESS-PASS` nhưng vẫn trượt `Gate 1` (chứng minh giấy trắng) và có `3` lỗi `E2` đang `OPEN` tại [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]], quy tắc vận hành yêu cầu làm gì ở Tuần `5`?

---

## Từ khóa tra cứu (Search Keywords)

`"learning operating system progress tracker exit gates"`, `"deliberate practice 30 theory 70 proof code audit"`, `"zero-library verification harness AST import audit"`, `"spaced repetition Day 1 3 7 21 60 mastery dashboard"`.

## Điều hướng tiếp theo

- Trở về Hệ điều hành Học tập 5 tầng: [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]
- Ghi nhận và phân loại lỗi gốc rễ: [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]]
- Ngân hàng đề dự án & rubric: [[253 - Master Zero-Library and Systems Project Briefs]], [[133 - Submission and Assessment Rubric]]
- Lộ trình tổng thể & nguồn sơ cấp: [[100 - Fintech and HFT Learning Path]], [[140 - Verified Source Register]]
