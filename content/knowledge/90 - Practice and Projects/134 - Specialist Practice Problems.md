---
title: 134 - Specialist Practice Problems
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-12-28
status: review
levels: [L2]
---

# Practice chuyên ngành — chỉ đề

Đọc [[108 - Industry Coverage Matrix]], [[133 - Submission and Assessment Rubric]], [[131 - Practice Problems by Level]]. Mọi dữ liệu dưới đây synthetic; người học tự giải. Quy ước số dùng dấu chấm nhóm nghìn kiểu Việt Nam và dấu phẩy thập phân; mọi mốc pháp lý phải ghi as-of date, actor, jurisdiction và phiên bản nguồn, không kết luận compliance. Fixture tự tạo phải chốt trước và có positive control cùng negative control cho từng failure bắt buộc. L2 là integration practice, không yêu cầu đã làm L3 project. Nếu đề yêu cầu tạo thêm fixture, phải công bố generator/assumptions và không dùng outputs của bài lý thuyết làm answer key.

## PR-L2-06 — Ngân hàng lõi

Level: L2. Tiên quyết: [[160 - Core Banking Deposits and Product Engines]].

Bối cảnh và input: Deposit product với balance đầu 7.300.000 VND, kỳ 20 ngày lịch đánh số 1–20; rate giả lập 3,6%/năm Actual/365 cho ngày 1–9 và 4,1% từ ngày 10. Deposit 900.000 VND ghi cuối ngày 5, đủ điều kiện tính lãi từ đầu ngày 6. Không giao dịch khác, không phí, không capitalization trong kỳ. Accrual dùng balance đầu ngày, bao gồm ngày 1 và 20. Người học tạo event file với value-date/recorded-time riêng, currency scale 0, không rounding intermediate; post cuối ngày 20 round half-up.

Yêu cầu và đầu ra: Định nghĩa dữ liệu còn thiếu, mô tả account/terms version, lập trace accrued/posted/available và chỉ ra ranh giới cần authorization.

Tình huống lỗi: Rate correction ghi nhận muộn; retry cùng accrual period; đóng account còn pending payment.

Tiêu chí nghiệm thu: Không double-post; tách recorded/effective time; không đóng mất obligations; mọi amount trace tới input và rule. Chốt snapshot trước/sau post cuối kỳ, lãi posted có nhập gốc hay available ngay, và actor/policy được phép backdate.

Keywords: “core banking product factory account contract version”, “deposit interest accrual capitalization posting”, “bank lending creates deposits constraints”, “business date end of day banking”, “customer party mandate account relationship”, “core banking migration subledger general ledger”.

## PR-L2-07 — ALM và thanh khoản

Level: L2. Tiên quyết: [[161 - Bank ALM Capital and Liquidity]].

Bối cảnh và input: Bảng synthetic đơn vị triệu VND: fixed loans 140 rate 6,8%/năm; deposits 150 rate 2,4%/năm; liquid assets 30 sinh lãi 0%; equity 20 không có interest expense. Số dư không đổi, không growth/default/fees. Horizon NII 12 tháng, mỗi tháng quy ước bằng 1/12 năm, simple accrual. Baseline giữ rates; shock deposit rate tăng 1,5 điểm phần trăm từ đầu tháng 2 tới hết tháng 12; loans không reset trong horizon. Một phần liquid assets 8 bị encumbered. Đây là accounting scenario, chưa cung cấp classification/weights để tính regulatory ratios.

Yêu cầu và đầu ra: Lập baseline/shock NII theo timeline, cash availability và danh sách inputs còn thiếu để tính EVE/LCR thật. Báo NII theo bảng tháng và tổng kỳ; “cash availability” phải là liquid assets chưa encumbered tại snapshot, không trộn với NII hay EVE.

Tình huống lỗi: Rate và percent nhầm scale; net tiền của entity khác; coi encumbered funds available.

Tiêu chí nghiệm thu: Không gọi NII là EVE; denominator/scope rõ; không invent regulatory weights hoặc xác nhận LCR từ thiếu inputs.

Keywords: “ALM repricing gap maturity transformation”, “IRRBB NII EVE basis option risk”, “LCR HQLA net cash outflows eligibility”, “NSFR ASF RSF”, “funds transfer pricing liquidity premium”, “deposit beta prepayment behavioural model”, “regulatory capital accounting equity ECL distinction”.

## PR-L2-08 — Rails FX remittance

Level: L2. Tiên quyết: [[162 - Payment Rails FX and Cross Border Remittances]].

Bối cảnh và input: Quote giả lập gửi 240 USD, rate 24.700 VND/USD, fee 2 USD trừ trước convert, expiry tại t=60 giây. Client gửi tại t=59, provider timeout tại t=61; chưa có timestamp chứng minh provider chấp nhận quote trước expiry. Customer gửi cancel tại t=62, hệ thống nhận settlement event tại t=70 cho cùng intent; event chỉ xác nhận transfer, không xác nhận cancel thành công. Mốc t=0 là một thời điểm UTC giả lập do người học ghi rõ. Tính recipient amount theo quote nếu hợp lệ; riêng quote validity còn thiếu evidence và phải được báo rõ. Chốt expiry theo đồng hồ nào và hợp đồng lấy timestamp nào; t=61 là timeout ở boundary nào, t=70 là receipt evidence chứ chưa chắc settlement effective time và chỉ xác nhận leg được nêu.

Yêu cầu và đầu ra: Lập state/amount contract, expected recipient amount trước rounding và thông điệp UI được phép tại từng checkpoint; không tự chọn retry route mới.

Tình huống lỗi: Expired quote; cancel chưa confirmed; fee khác currency; late settlement sau timeout.

Tiêu chí nghiệm thu: Quote direction/fee currency rõ; unknown không thành failed; không hứa thu hồi khi chỉ gửi request.

Keywords: “RTGS deferred net settlement instant payments”, “nostro vostro correspondent banking”, “payment versus payment Herstatt principal risk”, “FX firm quote indicative quote expiry”, “remittance disclosures error resolution cancellation”, “ISO20022 payment status investigation return”, “cross border prefunding liquidity”.

## PR-L2-09 — SME và trade finance

Level: L2. Tiên quyết: [[163 - SME Cash Management and Trade Finance]].

Bối cảnh và input: Invoice synthetic 72 triệu VND due sau 45 ngày, đã thanh toán 15 triệu; credit note 4 triệu đang tranh chấp. Funder đề nghị advance 75% eligible receivable, fee 180.000, simple discount 9% Actual/365. Người học phải pin disputed amount eligibility và assumptions trước tính. 45 ngày tính từ mốc nào, currency/timing của fee, discount base là eligible face hay gross advance, số ngày funding–maturity và vị trí làm tròn; tách gross advance, net cash và cost.

Yêu cầu và đầu ra: Tạo AR aging/financing contract, list documents và provenance; tính theo policy đã chọn có lý do, không giả đã enforceable assignment.

Tình huống lỗi: Duplicate scan; payment thiếu reference; disputed credit note; same invoice tài trợ ngoài hệ thống.

Tiêu chí nghiệm thu: Phân local dedupe với global financing uniqueness; không gộp paid/issued/tax accepted; mọi assumption công bố.

Keywords: “accounts receivable cash application aging”, “accounts payable three way matching”, “factoring recourse dilution assignment”, “supply chain finance approved payables”, “UCP600 ISBP documentary credit discrepancies”, “cash conversion cycle DSO DPO DIO”, “invoice financing duplicate financing risk”.

## PR-L2-10 — Fixed income

Level: L2. Tiên quyết: [[164 - Fixed Income Curves Duration and Credit]].

Bối cảnh và input: Bond synthetic một position face 2.000 đơn vị tiền, annual coupon 90, còn 3 năm. Settlement ngay sau coupon vừa trả; chỉ còn cash flows ở cuối năm 1, 2, 3, principal trả cuối năm 3. Annual effective yield 5,5%, không default/call/fees. Bump yield ±1 bp. Đề thứ hai chỉ cho clean quote 98 trên mỗi 100 face giữa kỳ nhưng không cung cấp dates/day-count: chỉ yêu cầu chỉ ra missing inputs, không tính settlement amount cho đề thứ hai.

Yêu cầu và đầu ra: Tính dirty price và sensitivity trong contract đủ dữ liệu; liệt kê missing inputs ở contract thứ hai thay vì tự bịa accrued interest. Gọi tên metric (per-position hay per-100-face), DV01 signed/magnitude và đơn vị analytic/finite-difference; clean quote thiếu ngày phải là missing-input report, không điền giả.

Tình huống lỗi: Nhầm quote-per100 với position value; sai bp; coupon frequency không nhất quán.

Tiêu chí nghiệm thu: Units/compounding rõ; analytic và finite-difference discrepancy được báo; không output price như quote thực.

Keywords: “bond clean dirty price accrued interest day count”, “discount factor zero forward yield curve bootstrap”, “Macaulay modified duration DV01 PVBP”, “convexity key rate duration”, “credit spread recovery liquidity risk”, “curve interpolation calibration residual”.

## PR-L2-11 — Derivatives và exotics

Level: L2. Tiên quyết: [[165 - Derivatives Options Greeks and Exotic Payoffs]].

Bối cảnh và input: Một European call và một European put synthetic cùng underlying không dividend: S=95, K=100, r=3%/năm continuous, T=0,75 năm, σ=25%/√năm, multiplier 10; dùng BSM với assumptions bài 165. Không cung cấp premium ban đầu hay realized expiry price: định nghĩa PnL bằng biến, không bịa realized PnL. Một barrier contract khác có level 120 nhưng chưa nói monitoring/inclusivity và payoff terms: chỉ lập missing-terms report cho contract đó.

Yêu cầu và đầu ra: Định nghĩa value/payoff/PnL và kiểm pricing/parity/Greek units cho contract đủ dữ liệu; lập missing-terms report cho barrier. Nêu Greeks bắt buộc, per-underlying hay per-contract, sign/time convention của theta và bump units của vega/rho; barrier chỉ review terms thiếu.

Tình huống lỗi: T=0;σ=0; wrong multiplier; historical drift dùng nhầm pricing measure.

Tiêu chí nghiệm thu: Boundary semantics explicit; không gọi risk-neutral probability forecast; barrier thiếu terms không có invented price.

Keywords: “no arbitrage replication risk neutral measure”, “Black Scholes Merton assumptions put call parity”, “delta gamma vega theta rho units”, “implied volatility smile surface”, “Asian barrier digital lookback basket option”, “Monte Carlo discretization early exercise”, “swaption caplet projection discount curve”.

## PR-L2-12 — Wealth và corporate actions

Level: L2. Tiên quyết: [[166 - Wealth Portfolios Funds and Corporate Actions]].

Bối cảnh và input: Portfolio synthetic ngày 0 có cash 800, asset A 40 units giá 25, asset B 10 units giá 60, cùng currency không tax/fees. Giữa kỳ có external deposit 300; các sự kiện khác phải do người học tạo thành fixture: split A 2-for-1, dividend B 2/unit và một buy đã executed nhưng chưa settled. Trước tính, nộp fixture đầy đủ event times/record-date/ex-date/pay-date, giá trước/sau, buy asset/quantity/price/settlement và cash-flow cutoffs. Nêu rõ trade-date hay settlement-date view; không suy price path từ nhãn split hoặc dividend. Baseline là buy đã executed nhưng chưa settled, không phải order chưa fill; bổ sung snapshot valuation cuối kỳ, cutoff trước/sau external flow và entitlement/receivable rule.

Yêu cầu và đầu ra: Lập event/accounting timeline và phân portfolio value, economic gain, unit changes, external cash flow; nêu inputs cần để TWR/MWR.

Tình huống lỗi: Count deposit là profit; split double value; dividend entitlement sai snapshot; pending order bị gửi lại.

Tiêu chí nghiệm thu: Quantity/cash movements trace; không suy return từ profit/initial capital khi flows chưa handled.

Keywords: “investment policy statement suitability risk capacity”, “NAV fund subscription redemption dealing cut off”, “time weighted money weighted return”, “mean variance optimization estimation error constraints”, “portfolio rebalancing turnover transaction costs”, “corporate actions entitlement election record date”, “omnibus custody beneficial owner reconciliation”.

## PR-L2-13 — Insurance operations

Level: L2. Tiên quyết: [[167 - Insurance Policy Underwriting and Claims]].

Bối cảnh và input: Policy synthetic hiệu lực ngày 1–30, asset coverage, deductible 1 triệu, insurer share 90% sau deductible, payout cap 8 triệu; event ngày 20 loss 12 triệu, báo ngày 25. Endorsement ghi ngày 24 effective ngày 18 đổi cap; authorization của endorsement chưa rõ. Nêu cap mới có trong fixture hay không; nếu thiếu, trả unknown thay vì payout. Tách endorsement authorization, coverage/adjudication và payout; ghi trigger coverage/loss eligible baseline.

Yêu cầu và đầu ra: Tạo policy/event/claim contract và xác định quyết định nào chưa đủ evidence; không dùng latest version vô điều kiện.

Tình huống lỗi: Duplicate FNOL; denied claim reopened; approved payout timeout; backdated change unauthorized.

Tiêu chí nghiệm thu: Coverage/adjudication/payment độc lập; uncertainty không bị auto-denial; rights/evidence giữ nguyên.

Keywords: “insurance policyholder insured beneficiary”, “underwriting claims adjudication FNOL”, “occurrence claims made retroactive date”, “deductible coinsurance policy limit”, “written earned premium exposure frequency severity”, “embedded insurance distribution conduct risk”.

## PR-L2-14 — Actuarial và reinsurance

Level: L2. Tiên quyết: [[168 - Actuarial Reserving Reinsurance and Solvency]].

Bối cảnh và input: Cohort synthetic cumulative paid 360 triệu, case outstanding 90 triệu, development assumption paid 75% ultimate; separate treaty XoL attachment 100 triệu limit 200 triệu cho covered event loss 450 triệu. Không expenses, discount hoặc counterparty default trong baseline. Ghi currency và valuation snapshot; xác nhận XoL độc lập với cohort reserve, không dùng recoverable để net cohort; nêu IBNR broad/narrow không phân rã được từ fixture.

Yêu cầu và đầu ra: Lập definitions paid/reported/ultimate/unpaid, tính estimate theo assumptions, phân insurance obligation và recoverable; stress assumptions thay vì coi exact truth.

Tình huống lỗi: Broad/narrow IBNR lẫn; unstable settlement speed; recoverable treated cash; immature vintage leaked.

Tiêu chí nghiệm thu: Unpaid không trừ reported sai; treaty scope rõ; uncertainty/process/parameter/model tách nhau.

Keywords: “compound frequency severity aggregate loss”, “survival hazard censoring mortality lapse”, “paid reported incurred IBNR IBNER”, “chain ladder development triangle calendar effect”, “Bornhuetter Ferguson reserve uncertainty”, “quota share excess of loss attachment reinsurance recoverable”, “IFRS17 fulfilment cash flows contractual service margin”.

## PR-L2-15 — Reporting audit tax

Level: L2. Tiên quyết: [[169 - Financial Reporting Audit Tax and E Invoicing]].

Bối cảnh và input: Prepaid service synthetic 18 triệu VND cho 6 tháng đều, một service obligation, trả đầu tháng 1; mỗi tháng là một service unit bằng nhau. Cuối tháng 2 khách được chấp thuận hủy riêng tháng 6 và hoàn đúng phần giá đã phân bổ cho tháng 6, các tháng 1–5 không đổi. Không tax/fees. Người học phải tạo fixture gồm invoice gốc, correction liên kết invoice gốc, refund approved/sent/settled times và một late event sau close tháng 2; chọn policy xử lý late event trước khi chạy, giữ đầy đủ record IDs. Không có sẵn file input ngầm ở nơi khác. Phân biệt event phát sinh trước cutoff nhưng available sau close với refund thực sự settle sau close; chốt thứ tự approval/sent/settled/close và tách invoice correction, revenue obligation, refund cash.

Yêu cầu và đầu ra: Lập flow cash/obligation/revenue/invoice, đề xuất cutoff/correction evidence; không đoán policy principal-agent hoặc statutory tax rate.

Tình huống lỗi: Double revenue; overwritten issued invoice; closed-period backdate; checksum dùng làm proof transaction thật.

Tiêu chí nghiệm thu: Amounts reconcile; accounting/tax/payment states riêng; rule applicability và transition có nguồn/giới hạn.

Keywords: “subledger GL trial balance close cutoff”, “IFRS15 performance obligation principal agent”, “IFRS9 SPPI 12 month lifetime ECL”, “IAS21 functional presentation currency monetary items”, “IAS7 operating investing financing”, “audit evidence completeness accuracy”, “Luật 108 2025 Điều 52 53”, “Nghị định 254 2026 Điều 43 44 hóa đơn”.

## PR-L2-16 — Digital custody

Level: L2. Tiên quyết: [[170 - Digital Assets Custody and Tokenization]].

Bối cảnh và input: Người học tạo synthetic block/event fixture cho heights 10–14, branches A/B chung parent height 12; deposit log 350 raw units tại A13 không tồn tại ở B13. Withdrawal intent 80 raw units dùng nonce 7 bị timeout, chưa biết included hay failed. Định nghĩa chain ID giả, asset contract ID giả, block hashes/parent hashes, tx/log identities và observation times; không tạo keys hoặc RPC thật. Token thiếu decimals: xử lý ledger bằng raw units, không tự gán human display scale. Nộp canonicality/finality-policy fixture riêng, không giả policy đó là consensus thật. Chốt opening entitlement, cùng hay khác customer/asset với deposit, scope nonce theo sender và reservation policy khi timeout; trace pending/recognized/reversed credit theo cutoff.

Yêu cầu và đầu ra: Định nghĩa canonicality/finality policy và trace customer entitlements; xử lý unknown/metadata thiếu không đoán.

Tình huống lỗi: Reorg credit chưa reverse; token cùng symbol khác contract; retry tạo duplicate withdrawal; log chứa secret.

Tiêu chí nghiệm thu: Identity chain/contract/block/log đầy đủ; no fake finality; key/intent/ledger authority tách nhau.

Keywords: “Ethereum fork choice checkpoint finality reorg”, “ERC20 optional decimals false transfer allowance”, “custody key lifecycle HSM MPC multisig”, “tokenization legal claim redemption insolvency”, “omnibus wallet liabilities reconciliation”, “bridge trust assumptions replay protection”.

## PR-L2-17 — DeFi

Level: L2. Tiên quyết: [[171 - DeFi AMMs Lending Oracles and MEV]].

Bối cảnh và input: Pool synthetic x = 800, y = 1.600, invariant no-fee xy = k, trade input = 80 x; collateral value = 220, debt = 140, liquidation threshold = 75%; một oracle update bị stale và pool price đổi. Đây không Uniswap/Aave live config. Tách AMM và lending snapshot, đơn vị valuation và as-of collateral/debt; nêu observation time, staleness threshold/fallback; không suy oracle đổi theo pool hay eligibility là execution.

Yêu cầu và đầu ra: Tính pool/risk quantities từ stated model, phân expected output với min-output policy; xác định dữ liệu cần để quyết định liquidation execution.

Tình huống lỗi: LTV lẫn liquidation threshold; debt = 0; stale oracle; out-of-range v3 position dùng v2 formula.

Tiêu chí nghiệm thu: No hard-coded live params; eligibility không actual liquidation; fees/impact/uncertainty riêng.

Keywords: “constant product AMM price impact slippage”, “Uniswap v3 concentrated liquidity ticks range”, “Aave health factor liquidation threshold LTV”, “TWAP oracle staleness manipulation assumptions”, “MEV transaction ordering user protection”, “DeFi bad debt governance admin risk”.

## PR-L2-18 — HFT quant

Level: L2. Tiên quyết: [[172 - HFT Quant Models Inventory Execution and Queues]].

Bối cảnh và input: Synthetic market-making parameters s = 80, q = −2, γ = 0,08, σ = 1,4, remaining horizon = 0,3, k = 1,2 trong consistent model units. Event data self-created phải gồm state exposure durations và counts; không quote/fill thật.

Yêu cầu và đầu ra: Tính approximation quantities và liệt kê missing execution constraints; nêu calibration denominator đúng cho state-dependent intensity. Gọi tên reservation-price và total-spread approximations của bài 172; chốt time unit, dấu inventory và basis volatility; fixture queue ghi event classes, window và cách ghi interval bị cắt.

Tình huống lỗi: Percent vol lẫn absolute vol; quote sửa free trong model nhưng có latency; cancel rank không quan sát.

Tiêu chí nghiệm thu: Ghi approximation và units; không gọi model output executable/profitable; không dùng future events calibrate holdout.

Keywords: “Avellaneda Stoikov reservation price approximation”, “Almgren Chriss implementation shortfall permanent temporary impact”, “queue reactive model state dependent intensity”, “FIFO queue position cancellation uncertainty”, “calibration identification backtest selection bias”.

## PR-L2-19 — Hardware FPGA memory

Level: L2. Tiên quyết: [[173 - HFT Hardware FPGA and Memory Correctness]].

Bối cảnh và input: Fixture khởi động gồm 12 rising-edge cycles, input valid được đưa lên ở cycle 2 và producer còn dữ liệu tới ít nhất cycle 10; output ready low cycles 5–7 và high ở các cycles khác; reset tại cycle 8. Model có 2 pipeline stages và buffer capacity 2 records, ban đầu empty; no-stall latency là 2 cycles. Người học phải chốt reset priority/loss policy, input/output handshake và registered/combinational ready trước trace. Producer giữ cùng data ID khi chưa được accept; không tự tăng ID mỗi cycle stalled. Nếu cycle 12 còn in-flight, kéo dài fixture với valid low/ready high để drain và report phần mở rộng. Không giả đây là AMD IP timing. Chốt capacity là toàn pipeline hay buffer bổ sung, valid trên cycles 2–10/11–12, reset handshake ở cycle 8; khi drain không hạ valid cho record chờ accept nếu chưa định nghĩa cancel.

Yêu cầu và đầu ra: Lập accepted/stalled/lost/in-flight trace và phân latency/throughput. Review đề xuất prose sau: writer sửa payload non-atomic, reader copy payload đồng thời rồi so atomic version và retry nếu đổi; tác giả đề xuất rằng retry đủ bảo đảm soundness trong Rust. Xác định claim cần chứng minh hoặc bác bỏ, không viết implementation thay thế hay solution code.

Tình huống lỗi: Stall làm overwrite; reset mất data không ghi; clocks khác domain bị trừ trực tiếp; retry che data race.

Tiêu chí nghiệm thu: Transfers chỉ tính đúng handshake; measured vs simulated labels; no tail=mean universal; memory legality tách ordering.

Keywords: “NUMA cacheline false sharing DPDK burst latency”, “Rust UnsafeCell data race seqlock soundness”, “AXI stream TVALID TREADY backpressure”, “FPGA initiation interval latency timing closure CDC”, “PTP PHC timestamp error budget coordinated omission”.

## PR-L2-20 — Resilience platform

Level: L2. Tiên quyết: [[174 - Operational Resilience Platforms and Third Party Risk]].

Bối cảnh và input: Synthetic outage: durable intent tại t0; provider nhận effect tại t1; process chết trước save reply tại t2. Standby chỉ có snapshot trước t0; một outbox durable khác còn intent. Không timestamps benchmark thật. Nói rõ t1 là provider nhận request hay effect đã áp dụng, evidence operator biết ở từng mốc, outbox record/correlation/version, và trường hợp provider status unavailable với hold/resume criteria.

Yêu cầu và đầu ra: Vẽ authoritative-state/dependency map và recovery ordering, list evidence để resume; không chạy service production.

Tình huống lỗi: Split brain; stale snapshot; corrupted backup; third-party status unavailable.

Tiêu chí nghiệm thu: Restore không tự chứng minh reconciliation; no duplicate effect; old writer fenced; uncertainty giữ explicit.

Keywords: “operational resilience critical operations tolerance disruption”, “RTO RPO restore reconciliation fencing split brain”, “third party nth party concentration exit plan”, “expand contract schema migration outbox”, “severe plausible scenario business continuity”.

## PR-L2-21 — AI data governance

Level: L2. Tiên quyết: [[175 - AI Data Engineering and Model Governance]].

Bối cảnh và input: Synthetic 100 customer IDs, transactions có event/availability times; labels fraud available sau 21 ngày, có appeal reversals. Learner tự tạo dữ liệu theo seed cố định và giữ generator assumptions, không PII. Chốt 21 ngày từ event hay decision và là delay cố định hay ngưỡng maturity; có cutoff train/eval, immature/mature negatives, reversal trước/sau cutoff và prediction unit.

Yêu cầu và đầu ra: Chọn split/time horizon và feature contract, specify evaluation/calibration/costs; giải thích rows thiếu label không là negative.

Tình huống lỗi: Same customer leakage; future available feature; threshold chosen on test; prompt injection trong document.

Tiêu chí nghiệm thu: No fabricated accuracy; labels maturity/scopes clear; model recommendation không authority money movement.

Keywords: “point in time features availability time leakage”, “delayed labels selective labels reject inference”, “fraud precision recall calibration threshold costs”, “NIST AI RMF GOVERN MAP MEASURE MANAGE”, “LLM prompt injection tool authorization financial workflow”, “model inventory drift champion challenger”.

## PR-L2-22 — Numerical finance

Level: L2. Tiên quyết: [[176 - Numerical Finance and Stochastic Methods]].

Bối cảnh và input: Synthetic root problem f(y)=900/(1+y)^2−820 với domain y>−1; bracket có lower=0 và upper=0.2 (dấu chấm là thập phân). Payoff sample giả lập mean=5, sample SD=3, n=2500 IID. Matrix 2×2 dùng decimal dot và dấu chấm phẩy tách hàng: row1=(0.04, 0.05); row2=(0.05, 0.01). Kiểm validity trước dùng làm covariance; không có file numerical inputs khác cần tìm.

Yêu cầu và đầu ra: Nêu solver conditions, error criterion và admissibility; tính SE trong stated assumption; đánh giá matrix chứ không ép optimizer chạy. Làm rõ learner phải tìm nghiệm bằng method tự chọn hay chỉ phân tích điều kiện/bracket; nếu tìm nghiệm, yêu cầu residual/tolerance/units/fail rõ và tách baseline với no-bracket/NaN/shared-RNG case.

Tình huống lỗi: No bracket; NaN; near-zero step but large residual; covariance not PSD; shared RNG streams.

Tiêu chí nghiệm thu: Domain/residual/unit checks; sampling/model/discretization khác nhau; không đổi invalid result thành 0.

Keywords: “covariance positive semidefinite conditioning SVD”, “root finding bracket Newton residual”, “Ito lemma quadratic variation GBM”, “Monte Carlo standard error variance reduction”, “finite difference consistency stability convergence”, “numerical error versus model risk”.

## PR-L2-23 — Consumer finance

Level: L2. Tiên quyết: [[177 - Consumer Finance PFM BNPL and Financial Health]].

Bối cảnh và input: Synthetic purchase 2,4 triệu, 4 installments equal, first paid at purchase; merchant refund 600.000 trước installment 2, lender chưa acknowledge; customer own-account transfer 1 triệu cùng ngày; complaint received thứ Sáu, calendar learner pin. Chốt currency, lịch installment/due, ngày “cùng ngày”, trạng thái merchant refund (approved/initiated/settled) và ai nhận tiền; cho learner pin allocation/scheduled-debit policy khi lender chưa xác nhận.

Yêu cầu và đầu ra: Tạo PFM/loan/merchant/payment states và customer communication; phân receipt/acknowledgement/resolution deadlines theo sourced hoặc synthetic rule.

Tình huống lỗi: Own transfer thành income; merchant refund double credit; retry debit khi disputed; complaint ticket closed nhưng remedy pending.

Tiêu chí nghiệm thu: Total obligations trace; no invented interest/APR/legal rules; acknowledgement không final resolution.

Keywords: “PFM transaction categorization own account transfers”, “BNPL pay in four merchant lender servicing”, “revolving credit statement payment allocation”, “affordability delinquency vintage analysis”, “consumer complaint acknowledgement resolution distinction”, “financial health accessibility conduct risk”.

## PR-L2-24 — Economics corporate finance

Level: L2. Tiên quyết: [[178 - Economics Corporate Finance and Fintech Strategy]].

Bối cảnh và input: Synthetic product build cost 160 triệu hôm nay, incremental cash receipts 70 triệu/năm trong 3 năm, annual operating costs 12 triệu, working capital 20 triệu đầu kỳ hoàn lại cuối năm 3; discount rate 11% giả định. Không tax, debt hoặc terminal business sale. Chốt currency, receipts/costs cuối năm hay timing khác, working capital tại t=0, discount rate annual effective; nêu sensitivity variables trước; multiple IRR roots nếu có là fixture riêng.

Yêu cầu và đầu ra: Lập cash-flow timeline, NPV và sensitivity; phân sunk development research cost đã chi trước khỏi incremental decision.

Tình huống lỗi: Double count working capital; revenue thay cash; use company rate cho different-risk project; IRR multiple roots ignored.

Tiêu chí nghiệm thu: Assumptions synthetic; all cash flows/timing explained; no invented market evidence; scenarios không probability khi chưa estimate.

Keywords: “monetary transmission policy rate risk premium”, “incremental cash flows NPV working capital sunk cost”, “WACC CAPM project cost of capital assumptions”, “fintech value chain unit economics funding liquidity”, “build buy partner switching cost customer discovery”.

## PR-L2-25 — Việt Nam

Level: L2. Tiên quyết: [[179 - Vietnam Financial Infrastructure and Regulatory Application]].

Bối cảnh và input: Tình huống synthetic SME app: tạo invoice, hiển thị QR ngân hàng, nhận webhook từ partner, không giữ tiền. Proposed version mới muốn custody và chuyển tài sản mã hóa. Timeline activity có ngày 30/06/2026 và 02/07/2026; không giả có license. Nói rõ hai product versions được so ở cả hai ngày hay mỗi ngày một activity; tách event date, planned launch, source as-of date; quyền custody/initiation và loại tài sản có thể unknown có owner.

Yêu cầu và đầu ra: Lập actor/activity/money/data map và clause-to-requirement worksheet cho hai versions; đối chiếu effective/transition trong nguồn đã đọc.

Tình huống lỗi: Product label software dùng để miễn nghĩa vụ; NĐ 70 coi current sau replacement; T+2 áp mọi securities; pilot trigger date tự đoán.

Tiêu chí nghiệm thu: Không legal compliance certificate; mỗi claim sourced/scope/date; missing license event không fabricate; protocol khác legal finality.

Keywords: “VSDC clearing settlement DVP T+2 T+1 T+0”, “NHNN trung gian thanh toán sandbox actor activity”, “Luật 108 2025 Nghị định 254 2026 chuyển tiếp”, “Nghị quyết 05 2025 tổ chức đầu tiên được cấp phép”, “Nghị định 284 2026 Điều 21 22”, “legal requirement traceability effective dates”.