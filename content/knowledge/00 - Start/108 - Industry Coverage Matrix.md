---
title: 108 - Industry Coverage Matrix
tags: [learning/coverage, fintech/curriculum]
aliases: [Ma tran bao phu nganh]
created: 2026-09-15
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Ma trận bao phủ ngành — outcomes, sources và assessments

Bản core trước đã tự giới hạn sai phạm vi người học yêu cầu. Giáo trình hiện gồm nền chung và các nhánh đã viết dưới đây. Mỗi hàng nối kiến thức thực chất với đề, không dùng số note thay bằng chứng coverage. Đây là coverage đường học, không chứng nhận người học đã thành thạo hoặc mọi triển khai/pháp luật toàn cầu đã được kiểm định.

## Nền chung

Money/accounting, ledger, payments/reconciliation, APIs/recovery, security/fraud/AML/privacy, credit/model risk, microstructure, statistics, business và product discovery ở [[110 - Fintech Engineering Hub]], [[120 - Fintech Business Hub]], [[107 - Probability Statistics and Evidence Foundations]]. Bảng nền và assessment đã có ở [[141 - Coverage Gaps and Knowledge Corrections]].

## Các miền mở rộng

Mỗi bài có phần học L0–L4. Practice chuyên ngành là integration L2, project là L3; interview kiểm từng level. L0/L1 bắt đầu từ bộ nền rồi definitions/checks của nhánh, không bị yêu cầu làm project cao ngay.

| Miền | Bài học | Learning outcomes | Nguồn scoped | Practice / project | Interview L0–L4 |
|---|---|---|---|---|---|
| BANK — Ngân hàng lõi | [[160 - Core Banking Deposits and Product Engines]] | Phân biệt product, account, contract và các khoản mục trên balance sheet; Theo dấu accrual và posting theo phiên bản điều khoản có hiệu lực; Đánh giá migration, quyền giao dịch và phục hồi khi còn nghĩa vụ chưa hoàn tất | [S44] [S04] [S21] | PR-L2-06 / PJ-L3-03 | IQ-L0-21, IQ-L1-21, IQ-L2-21, IQ-L3-21, IQ-L4-21 |
| ALM — ALM và thanh khoản | [[161 - Bank ALM Capital and Liquidity]] | Phân biệt NII, EVE, thanh khoản và vốn bằng thời hạn và đơn vị đo; Lập repricing ladder và liquidity ladder không cộng lẫn tiền bị hạn chế sử dụng; Phản biện giả định hành vi khách hàng, funding costs và các kịch bản stress | [S45] [S65] [S66] | PR-L2-07 / PJ-L3-04 | IQ-L0-22, IQ-L1-22, IQ-L2-22, IQ-L3-22, IQ-L4-22 |
| RAIL — Rails FX remittance | [[162 - Payment Rails FX and Cross Border Remittances]] | Theo dấu message và settlement của từng actor và currency leg; Phân tích quote expiry, phí, return và trạng thái giao dịch chưa xác định; Đánh giá route selection, prefunding và rủi ro khi đổi nhà cung cấp | [S46] [S47] [S48] [S59] [S67] [S68] [S69] | PR-L2-08 / PJ-L3-05 | IQ-L0-23, IQ-L1-23, IQ-L2-23, IQ-L3-23, IQ-L4-23 |
| SME — SME và trade finance | [[163 - SME Cash Management and Trade Finance]] | Phân biệt khoản phải thu, phải trả, hóa đơn và dòng tiền thực nhận; Theo dấu hợp đồng tài trợ, recourse và chứng từ của nghiệp vụ thương mại; Đánh giá duplicate financing, dispute và ảnh hưởng đến working capital | [S49] [S72] | PR-L2-09 / PJ-L3-06 | IQ-L0-24, IQ-L1-24, IQ-L2-24, IQ-L3-24, IQ-L4-24 |
| BOND — Fixed income | [[164 - Fixed Income Curves Duration and Credit]] | Định giá dòng tiền trái phiếu theo schedule, discount rate và convention đã xác định; Phân biệt YTM, discount curve, clean price, dirty price và DV01; Đánh giá độ nhạy, sai số định giá và rủi ro credit hoặc liquidity | [S50] [S70] | PR-L2-10 / PJ-L3-07 | IQ-L0-25, IQ-L1-25, IQ-L2-25, IQ-L3-25, IQ-L4-25 |
| DERIV — Derivatives và exotics | [[165 - Derivatives Options Greeks and Exotic Payoffs]] | Phân biệt quyền, nghĩa vụ, payoff, giá trị hiện tại và PnL của phái sinh; Giải thích BSM và Greeks cùng đơn vị, boundary cases và giả định mô hình; Đánh giá path dependence, fixing schedule và bằng chứng numerical validation | [S64] [S71] | PR-L2-11 / PJ-L3-08 | IQ-L0-26, IQ-L1-26, IQ-L2-26, IQ-L3-26, IQ-L4-26 |
| WEALTH — Wealth và corporate actions | [[166 - Wealth Portfolios Funds and Corporate Actions]] | Phân biệt holdings, NAV, external cash flow và lợi suất danh mục; Theo dấu rebalancing, custody và corporate actions không tạo quyền lợi hai lần; Đánh giá độ ổn định của optimizer và constraints của investment mandate | [S51] [S60] [S18] | PR-L2-12 / PJ-L3-09 | IQ-L0-27, IQ-L1-27, IQ-L2-27, IQ-L3-27, IQ-L4-27 |
| INS — Insurance operations | [[167 - Insurance Policy Underwriting and Claims]] | Phân biệt trách nhiệm carrier, policyholder, insured và beneficiary; Theo dấu coverage, quyết định claim và payment theo phiên bản policy; Đánh giá distribution incentives, conduct risk và economics của bảo hiểm | [S84] [S85] | PR-L2-13 / PJ-L3-10 | IQ-L0-28, IQ-L1-28, IQ-L2-28, IQ-L3-28, IQ-L4-28 |
| ACT — Actuarial và reinsurance | [[168 - Actuarial Reserving Reinsurance and Solvency]] | Giải thích exposure, frequency, severity, survival và các nghĩa của IBNR; Đánh giá development assumptions và phân biệt ceded recoverable với cash; Phân biệt actuarial reserve, solvency capital và các thành phần IFRS17 | [S84] [S85] [S88] [S113] [S114] [S115] | PR-L2-14 / PJ-L3-11 | IQ-L0-29, IQ-L1-29, IQ-L2-29, IQ-L3-29, IQ-L4-29 |
| ACC — Reporting audit tax | [[169 - Financial Reporting Audit Tax and E Invoicing]] | Phân biệt cash receipt, revenue recognition và taxable hoặc invoice events; Theo dấu close, FX, ECL và correction lifecycle về dữ liệu gốc; Đánh giá audit evidence cùng effective dates và chuyển tiếp của quy tắc thuế | [S86] [S87] [S89] [S90] [S106] [S107] [S109] | PR-L2-15 / PJ-L3-12 | IQ-L0-30, IQ-L1-30, IQ-L2-30, IQ-L3-30, IQ-L4-30 |
| CUST — Digital custody | [[170 - Digital Assets Custody and Tokenization]] | Phân biệt token interface, chain balance và quyền tài sản có căn cứ pháp lý; Theo dấu canonical chain state, transaction intent và signing authority; Đánh giá custody reconciliation, recovery và quyền của khách hàng khi có sự cố | [S63] [S91] [S95] | PR-L2-16 / PJ-L3-13 | IQ-L0-31, IQ-L1-31, IQ-L2-31, IQ-L3-31, IQ-L4-31 |
| DEFI — DeFi | [[171 - DeFi AMMs Lending Oracles and MEV]] | Phân biệt AMM marginal price, price impact và slippage tolerance; Theo dấu collateral, oracle valuation và điều kiện thực hiện liquidation; Đánh giá protocol version, admin authority và rủi ro kinh tế khi stress | [S92] [S93] [S105] | PR-L2-17 / PJ-L3-14 | IQ-L0-32, IQ-L1-32, IQ-L2-32, IQ-L3-32, IQ-L4-32 |
| QUANT — HFT quant | [[172 - HFT Quant Models Inventory Execution and Queues]] | Phân biệt objectives của quoting, optimal execution và queue modeling; Giải thích calibration denominator, tham số và giả định của mô hình HFT; Đánh giá risk integration và net economics thay vì chỉ dựa vào PnL mô phỏng | [S96] [S97] [S98] | PR-L2-18 / PJ-L3-15 | IQ-L0-33, IQ-L1-33, IQ-L2-33, IQ-L3-33, IQ-L4-33 |
| HW — Hardware FPGA memory | [[173 - HFT Hardware FPGA and Memory Correctness]] | Phân biệt latency, throughput và quyền truy cập dữ liệu trong hot path; Theo dấu READY và VALID khi backpressure, reset hoặc khác clock domain; Đánh giá data race, CDC và giới hạn của simulation so với timing evidence | [S99] [S100] [S101] [S103] [S104] | PR-L2-19 / PJ-L3-16 | IQ-L0-34, IQ-L1-34, IQ-L2-34, IQ-L3-34, IQ-L4-34 |
| OPS — Resilience platform | [[174 - Operational Resilience Platforms and Third Party Risk]] | Phân biệt critical operation continuity, RTO và RPO theo nghiệp vụ; Theo dấu recovery, fencing và reconciliation trước khi cho phép resume; Đánh giá phụ thuộc nth-party, concentration và khả năng thực hiện vendor exit | [S58] [S102] | PR-L2-20 / PJ-L3-17 | IQ-L0-35, IQ-L1-35, IQ-L2-35, IQ-L3-35, IQ-L4-35 |
| AI — AI data governance | [[175 - AI Data Engineering and Model Governance]] | Phân biệt prediction score với quyền quyết định nghiệp vụ tài chính; Thiết kế point-in-time data contract, label horizon và evaluation không leakage; Đánh giá drift, feedback bias và giới hạn authority của LLM | [S77] [S21] | PR-L2-21 / PJ-L3-18 | IQ-L0-36, IQ-L1-36, IQ-L2-36, IQ-L3-36, IQ-L4-36 |
| NUM — Numerical finance | [[176 - Numerical Finance and Stochastic Methods]] | Giải thích đơn vị, covariance và đạo hàm dùng trong numerical finance; Phân biệt root finding, simulation error và convergence của discretization; Đánh giá model uncertainty và numerical uncertainty trước sử dụng kết quả | [S81] [S82] [S83] [S71] | PR-L2-22 / PJ-L3-19 | IQ-L0-37, IQ-L1-37, IQ-L2-37, IQ-L3-37, IQ-L4-37 |
| CONS — Consumer finance | [[177 - Consumer Finance PFM BNPL and Financial Health]] | Phân biệt PFM cash flows, dư nợ và nghĩa vụ trả theo schedule; Theo dấu BNPL refund, servicing và complaint remedy xuyên các actor; Đánh giá incentives và customer outcomes thay vì chỉ tối ưu conversion | [S79] [S110] | PR-L2-23 / PJ-L3-20 | IQ-L0-38, IQ-L1-38, IQ-L2-38, IQ-L3-38, IQ-L4-38 |
| ECON — Economics corporate finance | [[178 - Economics Corporate Finance and Fintech Strategy]] | Phân biệt monetary policy, business cash flow và revenue của fintech; Đánh giá NPV và funding theo đơn vị, thời điểm và discount assumptions; Phản biện giả định chiến lược bằng evidence, downside và tiêu chí dừng | [S44] [S74] [S75] [S112] | PR-L2-24 / PJ-L3-21 | IQ-L0-39, IQ-L1-39, IQ-L2-39, IQ-L3-39, IQ-L4-39 |
| VN — Việt Nam | [[179 - Vietnam Financial Infrastructure and Regulatory Application]] | Phân biệt actor, activity và trách nhiệm trong hạ tầng tài chính Việt Nam; Theo dấu điều khoản pháp luật, ngày có hiệu lực và quy định chuyển tiếp; Đánh giá regulatory perimeter và quyền hoặc nghĩa vụ của đối tác | [S94] [S106] [S107] [S108] [S110] [S111] | PR-L2-25 / PJ-L3-22 | IQ-L0-40, IQ-L1-40, IQ-L2-40, IQ-L3-40, IQ-L4-40 |

## Cách thực hành

[[134 - Specialist Practice Problems]], [[135 - Specialist Project Briefs]], [[155 - Specialist Interview Questions by Level]] chỉ chứa đề, không lời giải. Người học tự tạo fixture khi đề giao rõ, ghi assumptions và nộp kết quả thật. [[133 - Submission and Assessment Rubric]] kiểm correctness, evidence, failure và business reasoning.

## Kiểm chứng coverage

`coverage.json` là dữ liệu máy đọc cùng thư mục nguồn; gate kiểm exact domain inventory, lesson/outcome/source/assessment mapping, progression và các phép tính minh họa. Gate không adjudicate mọi câu văn; section-level reading và review nội dung là lớp bổ sung, không bị thay bằng link-count.

Nguồn [[140 - Verified Source Register]] phân primary full-section, overview, historical edition, synthetic math và synthesis. IFRS bản2021 không được gọi consolidated2026; NĐ254/2026 và Luật108/2025 có effective/transition clauses riêng. Vận hành thật vẫn cần product-specific technical/legal validation, không lấy điều đó làm lý do bỏ bài học.

Điểm bắt đầu [[100 - Fintech and HFT Learning Path]]; [[106 - Learning Loop and Search Keywords]] hướng dẫn tra khi chưa hiểu.

## Bổ sung80 projects và Rust foundation outcomes — 2026-10-17

Các20 domain rows/outcomes bên trên giữ nguyên; [[projects/practice/README|catalog80 slots]] reuse32 đề và thêm48 artifacts. Mapping đọc được tại `coverage.json` mục `project_extensions`/`rust_foundations`: mỗi project có readings, level và artifact evidence; không nâng imported notes thành primary-source verification.

[[109 - Rust Foundations to Systems Learning Path]] nối [[180 - Rust Ownership Borrowing and Lifetimes]], [[181 - Rust Types Traits Generics and Errors]], [[182 - Rust Modules Interfaces and Codebase Evolution]], [[183 - Rust I O Parsing Testing and Debugging]], [[184 - Rust Async Tasks Futures and Pin]], [[185 - Rust Unsafe FFI and Procedural Macro Boundaries]] tới bank [[137 - Rust Foundations to Advanced Project Briefs]]. Transfer gate gồm ownership/error reasoning, independent consumer, requirement-change impact và recovery evidence.

## Bổ sung Harry Learn Everything — 2026-12-17

Mở rộng thêm 38 curriculum notes (`200`–`253`), 89 nguồn gốc HTTPS (`S135`–`S223`), 20 practice problems (`252`), 20 project briefs & slots (`253`, tổng **100 project slots**) và 50 câu phỏng vấn chuẩn onsite (`251`, tổng **250 câu**):
- **Toán 7 trụ cột & Hệ điều hành học tập 5 tầng:** [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] và [[201 - Core Math for Quant and AI Hub]] (`202`–`208`) nối tới `PJ-L1-15`, `PJ-L1-16`, `PJ-L2-27`, `PJ-L2-28`.
- **4 nhóm Thuật toán Quant, HFT, Portfolio & RL/Post-Training:** [[210 - Quantitative Algorithms and AI Blueprint Hub]] (`211`–`214`) nối tới `PJ-L2-29`, `PJ-L2-30`, `PJ-L3-37`, `PJ-L3-38`.
- **Distributed Systems & Engines:** [[220 - Distributed Systems and Engines Hub]] (`221`–`229`, mở rộng Phase 2 với OLAP Query Engines `228` & Vector Retrieval Engines `229`) nối tới `PJ-L1-17`, `PJ-L2-31`, `PJ-L3-39`, `PJ-L3-40`, `PJ-L3-41`.
- **AI Inference, GPU Kernels, Pre-Training & Post-Transformer:** [[230 - AI Inference and Post-Training Engines Hub]] (`231`–`239`, mở rộng Phase 2 với GPU Kernel Engineering `237`, Large-Scale Pre-Training `238` & Post-Transformer `239`) nối tới `PJ-L1-18`, `PJ-L2-32`, `PJ-L3-42`, `PJ-L3-43`, `PJ-L3-44`.
- **AI-Era Mastery & Verification:** [[240 - AI-Era Mastery and Verification Hub]] (`241`–`244`) nối tới `PJ-L4-03`, `PJ-L4-04`.
- **Ma trận phỏng vấn 4 vai trò & Onsite Diagnostic:** [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]] và [[251 - Master Onsite Diagnostic and Specialist Interview Questions]].
- **Vận hành 5-Layer Learning OS (Phase 2):** [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]], [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]], `scripts/export_anki_tsv.py` (`[S258]`) và `4` test-only verification harnesses cho `PJ-L1-15`, `PJ-L1-16`, `PJ-L2-27`, `PJ-L2-28` (`35` nguồn HTTPS sơ cấp mới `S224`–`S258`, tổng `252` nguồn).
