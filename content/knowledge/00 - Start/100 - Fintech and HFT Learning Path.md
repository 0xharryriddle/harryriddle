---
title: 100 - Fintech and HFT Learning Path
tags: [learning/curriculum, fintech/engineering, hft/foundations]
aliases: [Lo trinh Fintech, Fintech engineer curriculum]
created: 2026-09-14
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Harry Learn Everything — Lộ trình tổng thể HFT, Quant, Toán, Distributed, AI Inference & Fintech

Kho học này đã mở rộng từ nền **Learn HFT & Fintech** thành **Harry Learn Everything**: hợp nhất (1) Fintech Engineering/Business & HFT/Rust (`100`–`185`), (2) **Toán cốt lõi 7 trụ cột & 4 nhóm Thuật toán Quant/RL + Hệ điều hành học tập 5 tầng** (`200`–`214`, vận hành qua [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]] và [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]]), (3) **Distributed Systems, OLAP & Vector Retrieval Engines** (`220`–`229`), (4) **AI Inference, GPU Kernels, Pre-Training & Post-Transformer Engines** (`230`–`239`), và (5) **AI-Era Mastery, Verification & Systems Judgment** (`240`–`244`), kèm ma trận phỏng vấn 4 vai trò và hệ thống thực hành 100 project (`250`–`253`).

**Điểm vào Master mới:** [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] → [[201 - Core Math for Quant and AI Hub]] → [[210 - Quantitative Algorithms and AI Blueprint Hub]] → [[220 - Distributed Systems and Engines Hub]] → [[230 - AI Inference and Post-Training Engines Hub]] → [[240 - AI-Era Mastery and Verification Hub]] → [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]].

**Nhánh Inference Engineer → Inference Solution Architect:** [[256 - Inference Engineer and Solution Architect Roadmap]] → [[257 - Inference Gateway Project Program]].

Mục tiêu là hiểu sâu từ nền tảng toán học, vật lý phần cứng, kiến trúc hệ thống phân tán, hệ thống suy luận AI đến nghiệp vụ tài chính — xây dựng năng lực cốt lõi không lỗi thời để làm việc và kiểm chứng hiệu quả cùng AI dù AI tiến hóa đến đâu. Không phải học thuộc một framework rồi tự nhận đã hiểu hệ thống.

## Quy ước học tập

- Nội dung mới viết bằng tiếng Việt, giữ thuật ngữ tiếng Anh để đọc tài liệu và đi phỏng vấn.
- Kiến thức được giải thích; bài tập, project và interview chỉ ra đề, không có lời giải hay code mẫu giải bài.
- Code tham khảo có thể được bảo trì lỗi đã xác minh; ngân hàng đáp án cũ chỉ được gắn cảnh báo/hiệu chỉnh kiến thức đã xác minh. Chúng là tài liệu tham khảo cũ, không phải bài nộp của người học và không phải đáp án cho đề mới.
- L0–L4 là thang năng lực của giáo trình này, không phải chuẩn chức danh chung của thị trường, không quy đổi thành số năm kinh nghiệm.
- Thời lượng phụ thuộc nền tảng và kết quả bài làm. Không có lời hứa “16 tuần thành senior” hay lợi nhuận giao dịch.
- Mọi thực hành mặc định offline, dữ liệu giả lập được ghi nhãn, không tiền thật, không giấy tờ khách hàng thật. Sandbox nhà cung cấp chỉ là phần mở rộng tự chọn sau khi đọc điều khoản.
- Đọc nguồn tại [[140 - Verified Source Register]]. `review` nghĩa là có đối chiếu nguồn theo phạm vi ghi trong sổ, không phải đã chứng nhận sản phẩm production hay đã rà soát toàn bộ luật hiện hành.

## Chọn đường vào ngành

Các bản đồ chuyên môn: [[110 - Fintech Engineering Hub]], [[120 - Fintech Business Hub]], [[130 - Practice and Projects Hub]] và [[149 - Interview Track Hub]].

Bao phủ ngành được tổ chức tại [[108 - Industry Coverage Matrix]]: nền chung và các nhánh banking/ALM, rails/FX/SME, markets/wealth, insurance/actuarial, reporting/tax, digital assets/DeFi, HFT quant/hardware, resilience, AI/data, numerical finance, consumer và Việt Nam. Mỗi nhánh có bài giải thích, progression L0–L4, sources, keywords và assessments, không bỏ vì chưa thuộc core.

| Hướng công việc | Trách nhiệm cốt lõi | Ưu tiên học | Chưa cần ưu tiên |
|---|---|---|---|
| Payments / ledger engineer | Thanh toán, sổ tiền, đối soát, xử lý trạng thái chưa rõ | L0–L2, notes 111–116 | FPGA, chiến lược alpha |
| Trading / market-data engineer | Sổ lệnh đáng tin, vòng đời lệnh, rủi ro, độ trễ | L0–L2, notes 118–119 và deep dives cũ | Tự xây lending core |
| Risk / credit / data engineer | Dữ liệu đúng thời điểm, mô hình được kiểm soát, báo cáo giải thích được | L0–L2, notes 117–119 | Dùng AUC hoặc Sharpe làm mục tiêu duy nhất |
| Platform / reliability engineer | Recovery, phân quyền, bằng chứng sự cố, thay đổi an toàn | L1–L3, notes 114–116 | Microservices chỉ để giống “kiến trúc ngân hàng” |
| Product-minded / staff engineer | Chốt phạm vi, trách nhiệm, economics và ranh giới vận hành | Toàn bộ core; L3–L4 theo chuyên môn | Biết sơ sài tất cả rồi bỏ qua một domain sâu |

Không cần trở thành quant researcher để vào fintech. HFT là một nhánh chuyên sâu; kế toán, thanh toán, bảo mật và vận hành là những năng lực chuyển đổi được sang nhiều công ty.

## Các level và cửa kiểm tra

| Level | Bạn phải làm được | Bài học chính | Bằng chứng trước khi học tiếp |
|---|---|---|---|
| L0 — nền tảng ngành | Theo dấu một giao dịch và giải thích số tiền thuộc về ai | [[101 - Level 0 Financial and Engineering Foundations]] | Sơ đồ actors, đơn vị tiền, bảng nghĩa vụ; bài tập L0; interview L0 |
| L1 — junior | Hoàn thành một component nhỏ, đúng ở happy path lẫn lỗi phổ biến | [[102 - Level 1 Junior Fintech Engineer]] | Project L1 chạy lại được, test phủ bất biến, giải thích retry |
| L2 — mid-level | Sở hữu một workflow xuyên dịch vụ, có đối soát và recovery | [[103 - Level 2 Independent Workflow Engineer]] | Fault scenarios, nguồn sự thật, metric định nghĩa rõ |
| L3 — senior | Chọn trade-off dưới tải, migration, sự cố và rủi ro tài chính | [[104 - Level 3 Senior Systems Engineer]] | Thiết kế và thử nghiệm có failure budget, rollback, phân tích chi phí |
| L4 — staff / principal track | Đặt ranh giới nhiều đội, quản trị rủi ro và lộ trình chuyển đổi | [[105 - Level 4 Staff and Business Systems Engineer]] | Decision packet có bằng chứng, owner, phản biện và tiêu chí dừng |

“Đọc xong” không đồng nghĩa “qua level”. Dùng [[133 - Submission and Assessment Rubric]] để đánh giá trên bài làm, không tự chấm theo mức độ quen thuật ngữ.

## Trình tự đọc mặc định

1. [[101 - Level 0 Financial and Engineering Foundations]], [[111 - Money Accounting and Financial Mathematics]] và [[107 - Probability Statistics and Evidence Foundations]].
2. [[121 - Fintech Value Chain and Business Models]] để biết mình đang đứng ở phía ngân hàng, PSP, broker hay vendor.
3. [[112 - Payment Lifecycles and Rails]] và [[118 - Capital Markets and HFT Mechanics]] để so sánh thanh toán với giao dịch tài sản.
4. [[113 - Ledger Design and Invariants]], [[114 - Reliable Financial APIs and Events]], [[115 - Reconciliation Settlement and Treasury]].
5. [[116 - Security Fraud and Financial Data]], [[117 - Lending Credit and Model Risk]], [[119 - HFT Research and Performance Evidence]].
6. [[122 - Unit Economics Pricing and Financial Risk]], [[123 - Vietnam and Global Regulatory Reading Map]], [[124 - Product Discovery and Build Buy Decisions]].
7. Làm [[131 - Practice Problems by Level]], chọn project trong [[132 - Project Briefs by Level]], phỏng vấn ở level tương ứng.
8. Học các nhánh trong [[108 - Industry Coverage Matrix]]; dùng [[134 - Specialist Practice Problems]], [[135 - Specialist Project Briefs]] và [[155 - Specialist Interview Questions by Level]]. Bắt đầu từ definitions L0/L1 của từng bài, không nhảy thẳng tới assessment integration L2/L3.

## Dùng nội dung HFT cũ thế nào

| Cần đào sâu | Điểm vào |
|---|---|
| Bản đồ HFT | [[00 - Start/01 - HFT Map\|01 - HFT Map]], [[10 - Foundations/04 - Market Microstructure\|04 - Market Microstructure]] |
| Rust / concurrency | [[10 - Foundations/02 - Rust for HFT\|02 - Rust for HFT]], [[20 - Deep Dives/21 - Rust for HFT Deep Dive\|21 - Rust for HFT Deep Dive]], [[20 - Deep Dives/24 - Queues, Ring Buffers, and Backpressure\|24 - Queues, Ring Buffers, and Backpressure]] |
| Data / execution / risk | [[20 - Deep Dives/31 - Market Data Ingestion Deep Dive\|31 - Market Data Ingestion Deep Dive]], [[20 - Deep Dives/33 - Execution Management Deep Dive\|33 - Execution Management Deep Dive]], [[20 - Deep Dives/34 - Risk Engine Deep Dive\|34 - Risk Engine Deep Dive]] |
| Đo lường | [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement\|15 - Benchmarking and Tick-to-Trade Measurement]], [[10 - Foundations/18 - Time and Timestamp Semantics\|18 - Time and Timestamp Semantics]] |
| Phần cứng nâng cao | [[79 - Hardware Timestamping and PTP Deep Dive]], [[84 - NUMA Memory and Compiler Deep Dive]], [[87 - Production Construction and Technology Priority Map]] |
| Xây venue | [[60 - Exchange Research Hub]], [[78 - Hybrid Exchange Master Blueprint]] |

Các note cũ có chỗ viết theo lối tổng quan hoặc theo venue cụ thể. Khi gặp mâu thuẫn, không chọn câu nghe hợp lý hơn: mở nguồn, kiểm tra phiên bản và phạm vi. [[141 - Coverage Gaps and Knowledge Corrections]] nêu chính xác những gì đợt này đã và chưa kiểm tra.

Kho tham khảo mở rộng: [[142 - my-os Knowledge Integration]] nối HFT hardware/network/quant với toàn bộ snapshot `my-os`, gồm econometrics và project references. Imported notes không thuộc curriculum nội bộ; không xem chúng là đã được đối chiếu trong sổ nguồn. Chúng không thay assessment banks hay ghi đè bản hiệu chỉnh local.

## Thực hành, Rust sau HFT và Hệ sinh thái Master

[[projects/practice/README|Catalog 100 project]] giữ 32 briefs cũ, 32 systems/econometrics/venue, 16 Rust riêng và **20 project mới Zero-Library Math-to-Code, Distributed Systems, AI Inference & AI-Era Mastery** tại [[253 - Master Zero-Library and Systems Project Briefs]]. Chỉ có đề/README slots, bạn tự tạo bài làm. [[109 - Rust Foundations to Systems Learning Path]] đặt deep Rust sau HFT nhưng mở foundation remediation ngay khi cần; không phải làm hết 64 bài trước. 11 concurrency projects cross-list một lần. Thực hành nhanh thêm tại [[252 - Math Quant Distributed and Inference Practice Problems]] và kiểm tra năng lực chuẩn onsite tại [[251 - Master Onsite Diagnostic and Specialist Interview Questions]].

## Khi không hiểu

Dùng [[106 - Learning Loop and Search Keywords]]: tra định nghĩa trước, cơ chế sau, failure scenario sau cùng. Ghi câu hỏi với thuật ngữ gốc, chỗ đang kẹt, nguồn đã đọc và ví dụ nhỏ. Khi nộp bài, tôi review lập luận và bằng chứng trước; chỉ đưa hint hoặc lời giải khi bạn yêu cầu riêng.

## Phòng thí nghiệm Trực quan và Hình SVG

Mở **Visual & Sim Lab (32 mô phỏng tương tác offline)** và **Thư viện 22 hình SVG** để học trực quan theo Tầng 1 (Dual Coding) song song với lộ trình.

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`clocks-ntp`)](../docs/visual-lab/index.html#sim=clocks-ntp) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Ranh giới của lộ trình

Đây là giáo trình bao phủ các miền nghiệp vụ/kỹ thuật đã định nghĩa trong ma trận, không chỉ core. Insurance/actuarial, derivatives/exotics, reporting/tax, banking và hardware đã có nhánh học và đề riêng. Bao phủ đường học không đồng nghĩa người học đã thành thạo, mọi luật ở mọi nước giống nhau hoặc các mô hình được chứng nhận production. Mức thành thạo được đánh giá từ bài bạn tự làm.
