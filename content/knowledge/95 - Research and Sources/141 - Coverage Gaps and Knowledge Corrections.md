---
title: 141 - Coverage Gaps and Knowledge Corrections
tags: [research/coverage, learning/corrections]
aliases: []
created: 2026-09-15
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Phạm vi bổ sung, hiệu chỉnh và khoảng trống

> Bản core trước là nền tảng, không phải tiêu chí hoàn thành yêu cầu bao phủ. Các nhánh mở rộng đã được viết và nối đề tại [[108 - Industry Coverage Matrix]]; giới hạn research/production dưới đây không có nghĩa loại các ngành khó khỏi đường học.

## Điểm xuất phát

Inventory trước đợt mở rộng: 96 notes trực tiếp trong các thư mục 00–60, cộng các Rust projects có sẵn. Kho mạnh về HFT/Rust/hardware/venue design; thiếu core payments/accounting/credit/business và phân tầng năng lực. Đã đọc đại diện foundation, deep dive, interview, source notes và roadmap, không đọc/kiểm từng câu của toàn bộ vault cũ.

Đợt này có nền chung L0–L4 và 20 nhánh mở rộng bằng tiếng Việt, chuyên đề fintech/HFT/business, practice, project briefs và interview chỉ câu hỏi. Nguồn kiểm ở [[140 - Verified Source Register]]. `review` không phải chứng nhận mọi claim đúng mãi hoặc production-ready.

## Coverage theo nhu cầu

| Nhu cầu | Điểm học | Thực hành |
|---|---|---|
| Kế toán/toán/money | [[111 - Money Accounting and Financial Mathematics]], [[113 - Ledger Design and Invariants]] | PR-L0-01/02, PJ-L1-01 |
| Payments/API/recovery | [[112 - Payment Lifecycles and Rails]], [[114 - Reliable Financial APIs and Events]] | PJ-L1-02, PJ-L2-01 |
| Reconciliation/treasury | [[115 - Reconciliation Settlement and Treasury]] | PR-L2-03, PR-L3-03 |
| Security/fraud/privacy/AI | [[116 - Security Fraud and Financial Data]] | PR-L2-05, PR-L3-04 |
| Lending/credit/model risk | [[117 - Lending Credit and Model Risk]] | PJ-L2-03 |
| Capital markets/HFT | [[118 - Capital Markets and HFT Mechanics]], deep dives cũ | PJ-L1-03, PJ-L3-02 |
| Research/statistics/performance | [[107 - Probability Statistics and Evidence Foundations]], [[119 - HFT Research and Performance Evidence]] | PR-L2-02, PJ-L2-02 |
| Business/value chain/economics | [[121 - Fintech Value Chain and Business Models]], [[122 - Unit Economics Pricing and Financial Risk]] | PR-L0-05, PR-L4-02 |
| Legal scope Việt Nam/quốc tế | [[123 - Vietnam and Global Regulatory Reading Map]] | PR-L4-03, PJ-L4-02 |
| Product/build-buy/portfolio | [[124 - Product Discovery and Build Buy Decisions]] | PJ-L4-01 |

Các IDs chỉ tới [[131 - Practice Problems by Level]] và [[132 - Project Briefs by Level]], không phải implementations đã tồn tại.

## Những diễn đạt cũ đã thu hẹp/correct

| Vấn đề | Cách hiểu đúng hơn | Căn cứ |
|---|---|---|
| Matching được viết như luôn price-time | FIFO là một rule set; product có thể pro-rata/TOP/LMM | S17, note118 |
| Cancel được viết như loại mọi fill report sau đó | Pending cancel khác effective cancel; late reports/corrections phải xử lý | S07, note118 |
| Microprice đồng nhất weighted midpoint | Heuristic top-of-book khác mô hình conditional-expectation Stoikov | S31, note118 |
| Spoofed sell wall được gọi “conservative for liquidation” | Hướng giảm giá không an toàn cho cả long/short; heuristic không chứng minh chống thao túng | Algebra/sign reasoning, không security proof |
| Median được gán attack cost tuyệt đối | Robustness cần assumptions về feeds; không có universal capital-cost bound | Order-statistic reasoning, chưa measurement |
| README chứng nhận toàn bộ nguồn/công thức | Chỉ nguồn và claims nằm trong sổ mới được đối chiếu đợt này | Scope inventory thực, không retroactive certification |
| FPGA tail được gán bằng mean | Fixed-cycle timing phụ thuộc no-stall, clocks, FIFO/CDC; không universal end-to-end guarantee | S101/S104; sửa notes81/89, bài173 |
| Seqlock được hiểu chỉ cần ordering | Non-atomic racing payload là UB (data race) trong Rust/C++ dù có fences và sequence retry; phải dùng atomic payload và reclamation riêng | S99/S103/S131; sửa notes 02/11/23/70/89 và bài 173 |
| NĐ70/2025 được định dùng như current hóa đơn contract | NĐ 254/2026 Điều 43–44 có replacement và transitions; không dùng bản cũ làm authority duy nhất | S106/S107; bài 169/179 |
| Peer-review toàn bộ 165 notes cũ (2026-12-17) | Đã rà soát 165/165 notes và sửa 40 lỗi CRITICAL + 66 lỗi MAJOR: đảo hướng chặn Seqlock (`02`/`11`), funding index non-monotonic & sign/unit (`69`/`89`/`99`), dYdX v3 interest rate 8× (`69`/`90`), `f64` ULP tại $10^9$ (`69`), SRE `f64` `fetch_sub` + clobber race + true vs false sharing (`70`/`89`), float SIMD gating consensus (`71`/`74`), BFT quorum `2f+1-of-3f+1` (`74`), WAL 36× `72 GB/hour` (`75`), Dutch auction short sign & sequencer censorship MEV (`73`/`89`/`99`), SPAN portfolio-wide & SPAN 2 HVaR (`71`/`90`/`99`), CLMM công thức đảo dấu & capital efficiency (`86`), RoCE v2 Go-Back-N & UD multicast (`80`), FPGA trailing CRC & multi-cycle BRAM (`81`/`173`), GSO/LRO latency (`82`), XDP/bpftrace bugs (`83`), 128B cache-line padding (`39`/`84`), NY4↔NY5 campus latency (`85`), tick-to-ack non-additive p99.9 (`87`), EMS pending risk (`33`), OrderSlot generation ABA & 48B/24B layout (`37`), SBE alignment & `repr(C)` (`38`), Disruptor consumer→producer edge & benchmark figures (`39`/`90`), DPDK `data_off`/DDIO/`1GB=262,144×`/`SCHED_FIFO` RT throttling (`68`), Imbalance bars inverted direction (`47`), TigerBeetle cross-ledger fill (`60`), FX `BASE/QUOTE` notation (`111`/`162`), và tách Buy-Side vs Sell-Side topology (`56`/`59`/`65`/`66`) | 6 lượt peer-review độc lập trên toàn kho local (2026-12-17) |

Hiệu chỉnh nhằm không để người học tiếp tục dựa trên phát biểu sai; không thêm lời giải cho bộ đề mới. Những sample rules trong matching-engine project cũ vẫn có thể là FIFO hợp lệ trong scope của nó, không bị coi là lỗi chỉ vì không hỗ trợ pro-rata.

## Bổ sung project/Rust — 2026-10-17

[[projects/practice/README|80 project slots]] là đề chưa có bài làm. [[109 - Rust Foundations to Systems Learning Path]] và lessons180–185 có scoped source rows S116–S134; record riêng không viết lại109 historical rows/snapshot. Gate chứng minh contract/navigation, không chạy learner solutions hay formal-proof unsafe.

## Bổ sung Harry Learn Everything — 2026-12-17

Mở rộng thành kho tự học hợp nhất **Harry Learn Everything** gồm 38 curriculum notes mới (`200`–`253`), 89 nguồn gốc kiểm chứng HTTPS (`S135`–`S223`, lưu snapshot riêng `source-checks-master-2026-12-17.json`), tiếp nối bằng **Phase 2** thêm `7` curriculum notes mới (`228`–`229` OLAP & Vector Retrieval Engines, `237`–`239` GPU Kernel Engineering/NVFP4/MLIR, Large-Scale Pre-Training & Post-Transformer Architectures, và `254`–`255` Error Log `E1`–`E5` & Progress Tracker), `35` nguồn gốc kiểm chứng HTTPS (`S224`–`S258`, lưu snapshot riêng `source-checks-phase2-2026-12-17.json`), script xuất Anki `.tsv` (`scripts/export_anki_tsv.py`) và `4` test-only verification harnesses cho `PJ-L1-15`, `PJ-L1-16`, `PJ-L2-27`, `PJ-L2-28` (không chứa lời giải hay code mẫu). Tổng cộng: 113 curriculum notes, 252 nguồn đăng ký, 65 practice problems, 100 learner-owned project slots và 250 câu interview không đáp án. Các nhánh Master gồm: Toán cốt lõi 7 trụ cột (`15 - Math and Quant Foundations`), 4 nhóm thuật toán Quant/HFT/Portfolio/RL (`30 - Data and Research`), Distributed Systems, OLAP & Vector Engines (`65 - Distributed Systems and Engines`), AI Inference, GPU Kernels, Pre-Training & Post-Transformer (`68 - AI Inference and Post-Training Engines`), và AI-Era Mastery & Verification (`85 - AI-Era Mastery and Verification`).

## Các khoảng trống giữ rõ ràng

- Snapshot `my-os` nhập ngày 2026-10-17: xem [[142 - my-os Knowledge Integration]]. Toàn source tree được giữ trong namespace; imported source claims/code/giá hardware/benchmarks chưa được audit hoặc tái kiểm chứng. `vaultd` chỉ là spec/prototype. Hash/link checks không mở rộng phạm vi 252 nguồn đã đăng ký. Lưu ý trạng thái hiện tại trên đĩa: 14 tệp build artifact `projects/hft-matching-engine-rs/target/...` từng nằm trong manifest `my-os-import.json` đã không còn tồn tại trong cây thư mục local trước đợt này; manifest import gốc được giữ nguyên không sửa giả.

1. Toàn bộ code trong `projects/` chưa được audit/re-benchmark trong đợt viết tài liệu này. Code có sẵn không tự mang chứng nhận đúng/nhanh/production-ready.
2. Các notes cũ về funding, liquidation, margin, oracle, bridge/consensus và hardware có claims thay đổi theo venue/version. Đợt này chỉ hiệu chỉnh các chỗ được nêu, không certify mọi dòng.
3. Một số claims trong answer bank89 như margin separation tuyệt đối và auction “no bad-debt/MEV” vẫn cần review trước dùng; không biến thành acceptance trong giáo trình mới. Claim FPGA “tail=mean” đã sửa ở notes81/89, không coi warning cũ là biện pháp thay correction.
4. Binance Spot docs có wording bridge sequence cần kiểm tra biên/version trước integration thật. PR-L1-04 dùng contract giả lập rõ ràng, không tuyên bố sửa spec venue.
5. Pháp lý Việt Nam: đã đọc bản gốc và một số update notices; chưa lấy full số hiệu/toàn văn sửa đổi luật ngân hàng công bố tháng 9/2026, chưa hoàn chỉnh hợp nhất/applicability.
6. PCI: chỉ đọc công bố v4.0.1, không toàn standard. FATF PDF October2025 không là latest khi đã có update notice June2026.
7. Lo Sharpe đọc publisher preview, không full proofs; Stoikov dùng slides tác giả, không reproduce empirical studies. Không có alpha/performance claims mới.
8. Insurance/actuarial, derivatives/exotics, reporting/tax, fixed income, banking, HFT quant/hardware và các nhánh còn lại đã có bài160–179, practice134/project135/interview155. IFRS detailed sources là Issued2021 kèm update history, không full consolidated2026; CDC/PDE là cơ chế và validation framework, chưa bằng khóa chuyên môn/production proof. Coverage từng outcome ở note108, không suy mastery từ số file.

## Review nội dung của bản mở rộng

Hai reviewer read-only đã đọc tài liệu nhưng kết thúc bằng lỗi dịch vụ HTTP503, không có final verdict. Không tính các lượt đó là independent review PASS. Parent đã kiểm lại nguồn/công thức, sửa source attribution S23/S21, bổ sung nguồn WACC/survival/life-contingent valuation và làm rõ input/output contracts của đề. Gate cơ học kiểm cấu trúc mapping và phép tính, không thay reviewer chuyên môn độc lập. Báo cáo hiện tại lưu riêng với báo cáo core cũ; không dùng số core cũ chứng nhận bản mở rộng.

## Tiêu chuẩn đào sâu theo bài nộp

Chọn một gap theo hướng nghề/bài nộp, đọc nguồn gốc/version, viết cơ chế và failure modes, thêm đề phù hợp level, cập nhật source register và run verification. Số notes không phải thước đo đủ kiến thức; input thực từ bài học và review mới quyết định chỗ đào sâu.

Điểm vào [[100 - Fintech and HFT Learning Path]], cách học [[106 - Learning Loop and Search Keywords]], tiêu chí [[133 - Submission and Assessment Rubric]].
