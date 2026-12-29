---
title: 135 - Specialist Project Briefs
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-12-28
status: review
levels: [L3]
---

# Project chuyên ngành — chỉ đề

Đọc [[108 - Industry Coverage Matrix]], [[133 - Submission and Assessment Rubric]], [[132 - Project Briefs by Level]]. Các project L3 có thể triển khai sau practice L2; bài L0–L1 ở bộ nền. Không có solution scaffold; lựa chọn ngôn ngữ/tổ chức là việc của người học. Đề ghi rõ “Executable” phải nộp chương trình chạy được cùng failure tests; đề phân tích/tabletop dùng dossier có tính toán tái kiểm và không cần runtime logs. Quy ước số dùng dấu chấm nghìn kiểu Việt Nam, dấu phẩy thập phân; mốc pháp lý phải ghi as-of date/actor/jurisdiction/source version. Fixture tự tạo phải chốt trước và có positive control cùng negative control cho từng failure bắt buộc. Tất cả offline/synthetic, không money/PII/keys thật.

## PJ-L3-03 — Ngân hàng lõi

Level: L3. Tiên quyết: [[160 - Core Banking Deposits and Product Engines]], PR-L2-06.

Bối cảnh và input: Offline deposit product engine với replay, rate-version migration và account restrictions; tự tạo ít nhất 3 account synthetic khác permissions, export ledger và reconciliation. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable offline program cho deposit/account workflow; nộp source tự viết, event/rate/permission fixtures, ledger export và tests replay/migration. Analysis-only không đủ vì bài yêu cầu chạy engine. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Làm rõ ba account khác nhau ở quyền nào; nêu cutoff migration, reconciliation trước/sau và phân biệt rollback version với đảo posting.

Tình huống lỗi: Rate correction ghi nhận muộn; retry cùng accrual period; đóng account còn pending payment.

Tiêu chí nghiệm thu: Phải tái hiện state từ events; crash giữa accrual và post; unauthorized backdate; migration có reconciliation và rollback không xóa lịch sử. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “core banking product factory account contract version”, “deposit interest accrual capitalization posting”, “bank lending creates deposits constraints”, “business date end of day banking”, “customer party mandate account relationship”, “core banking migration subledger general ledger”.

## PJ-L3-04 — ALM và thanh khoản

Level: L3. Tiên quyết: [[161 - Bank ALM Capital and Liquidity]], PR-L2-07.

Bối cảnh và input: ALM reporting simulator theo currency/entity với contractual và behavioral scenarios, synthetic haircut/runoff rules; lineage mỗi reported cell. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable reporting program hoặc computational notebook sinh repricing/liquidity reports từ fixtures; kèm cell lineage, stress/sensitivity outputs và assumptions. Không cần core banking production. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Chốt obligation/threshold breach, horizon, chiều sốc của reverse stress; nếu không thấy breach trong miền khảo sát thì báo rõ; có fixture netting theo entity/currency.

Tình huống lỗi: Rate và percent nhầm scale; net tiền của entity khác; coi encumbered funds available.

Tiêu chí nghiệm thu: Scenario rate/withdrawal/collateral call; input reconciliation; reverse stress, assumption version và sensitivity report. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “ALM repricing gap maturity transformation”, “IRRBB NII EVE basis option risk”, “LCR HQLA net cash outflows eligibility”, “NSFR ASF RSF”, “funds transfer pricing liquidity premium”, “deposit beta prepayment behavioural model”, “regulatory capital accounting equity ECL distinction”.

## PJ-L3-05 — Rails FX remittance

Level: L3. Tiên quyết: [[162 - Payment Rails FX and Cross Border Remittances]], PR-L2-08.

Bối cảnh và input: Offline multi-rail remittance orchestrator theo2 provider contracts synthetic, prefunding accounts tách currencies, reconciliation files và error investigation. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable orchestrator simulator theo hai synthetic provider contracts; kèm timeline intents/effects, prefunding và reconciliation. Sequence diagram không thay execution evidence. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Tách case route cũ còn unknown và case đủ evidence để reroute; chấm authority, prefunding theo owning account/currency, và thay đổi rate/fee/customer promise.

Tình huống lỗi: Expired quote; cancel chưa confirmed; fee khác currency; late settlement sau timeout.

Tiêu chí nghiệm thu: Reroute không duplicate economic effect; route hold khi liquidity thiếu; fees/returns có trace và customer promise không bị silent change. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “RTGS deferred net settlement instant payments”, “nostro vostro correspondent banking”, “payment versus payment Herstatt principal risk”, “FX firm quote indicative quote expiry”, “remittance disclosures error resolution cancellation”, “ISO20022 payment status investigation return”, “cross border prefunding liquidity”.

## PJ-L3-06 — SME và trade finance

Level: L3. Tiên quyết: [[163 - SME Cash Management and Trade Finance]], PR-L2-09.

Bối cảnh và input: SME cash application và invoice-finance offline workflow, borrower/buyer/funder roles, partial payments/credit notes và external reconciliation. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable invoice/cash-application workflow; kèm records matched/ambiguous/unmatched, financed/paid balances và dispute/referral reports. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Có hai fixture: invoice gửi lại trong hệ thống và external financing có partner evidence hoặc unknown; không đòi local workflow chứng minh uniqueness toàn thị trường.

Tình huống lỗi: Duplicate scan; payment thiếu reference; disputed credit note; same invoice tài trợ ngoài hệ thống.

Tiêu chí nghiệm thu: Ambiguous match cần review; cumulative finance/repay reconciled; recourse và document-version changes được trace. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “accounts receivable cash application aging”, “accounts payable three way matching”, “factoring recourse dilution assignment”, “supply chain finance approved payables”, “UCP600 ISBP documentary credit discrepancies”, “cash conversion cycle DSO DPO DIO”, “invoice financing duplicate financing risk”.

## PJ-L3-07 — Fixed income

Level: L3. Tiên quyết: [[164 - Fixed Income Curves Duration and Credit]], PR-L2-10.

Bối cảnh và input: Offline fixed-income analytics cho zero/fixed bonds, schedule/calendar synthetic và curve snapshots; export PV, accrued, duration/DV01 và validation report. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable bond analytics program hoặc notebook; kèm valuation/sensitivity outputs, independent formula checks, missing-input cases và convergence evidence. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Par check chỉ áp khi điều kiện đã pin; khai báo bump flat-yield hay curve, tolerance và miền step-size; không đòi sai số giảm đơn điệu tới bước nhỏ nhất.

Tình huống lỗi: Nhầm quote-per100 với position value; sai bp; coupon frequency không nhất quán.

Tiêu chí nghiệm thu: Par/sensitivity/boundary checks; step-size convergence; missing quotes/invalid curve explicit; no false precision. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “bond clean dirty price accrued interest day count”, “discount factor zero forward yield curve bootstrap”, “Macaulay modified duration DV01 PVBP”, “convexity key rate duration”, “credit spread recovery liquidity risk”, “curve interpolation calibration residual”.

## PJ-L3-08 — Derivatives và exotics

Level: L3. Tiên quyết: [[165 - Derivatives Options Greeks and Exotic Payoffs]], PR-L2-11.

Bối cảnh và input: Offline derivative valuation comparison trên European và một path-dependent payoff có terms tự định nghĩa trước; chọn 2 methods và independent special-case checks. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable derivative comparison program hoặc notebook chạy hai methods đã chọn; kèm outputs, numerical-error analysis và independent special-case checks. Không chỉ prose mô tả pricer. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Hai method so trên cùng payoff/terms/model, hoặc ghi scope riêng nếu chỉ giao một payoff; khoá fixing/monitoring và input snapshot; ghi rõ khi sampling/discretization không áp dụng.

Tình huống lỗi: T=0;σ=0; wrong multiplier; historical drift dùng nhầm pricing measure.

Tiêu chí nghiệm thu: Sampling/discretization/model error riêng; convergence, Greek bump convention, fixing calendar và extreme cases documented. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “no arbitrage replication risk neutral measure”, “Black Scholes Merton assumptions put call parity”, “delta gamma vega theta rho units”, “implied volatility smile surface”, “Asian barrier digital lookback basket option”, “Monte Carlo discretization early exercise”, “swaption caplet projection discount curve”.

## PJ-L3-09 — Wealth và corporate actions

Level: L3. Tiên quyết: [[166 - Wealth Portfolios Funds and Corporate Actions]], PR-L2-12.

Bối cảnh và input: Offline wealth book với subscriptions/redemptions giả lập, portfolio targets, corporate actions versions và custodian reconciliation. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable portfolio/accounting simulator; kèm positions/cash/NAV snapshots, event correction/election records và custodian reconciliation. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Chọn rõ optimizer bắt buộc hay optional; nếu optional, sensitivity của rebalance theo policy đã khai báo; chốt NAV scope, snapshot/cutoff và pending status.

Tình huống lỗi: Count deposit là profit; split double value; dividend entitlement sai snapshot; pending order bị gửi lại.

Tiêu chí nghiệm thu: Event corrections không double allocate; rebalance respect cash/pending/mandate; optimizer instability có sensitivity report. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “investment policy statement suitability risk capacity”, “NAV fund subscription redemption dealing cut off”, “time weighted money weighted return”, “mean variance optimization estimation error constraints”, “portfolio rebalancing turnover transaction costs”, “corporate actions entitlement election record date”, “omnibus custody beneficial owner reconciliation”.

## PJ-L3-10 — Insurance operations

Level: L3. Tiên quyết: [[167 - Insurance Policy Underwriting and Claims]], PR-L2-13.

Bối cảnh và input: Offline policy and claims administration với versioned contracts, referrals, payments và appeals synthetic. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable policy/claims workflow; kèm versioned terms, decisions, referral/appeal events và payout reconciliation. Không dùng AI confidence làm approval authority. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Thêm case không đủ căn cứ thì referral, case reopen do evidence mới và payout timeout còn unknown; trace policy version tại decision cutoff.

Tình huống lỗi: Duplicate FNOL; denied claim reopened; approved payout timeout; backdated change unauthorized.

Tiêu chí nghiệm thu: Mọi denial/approval có rule/evidence/authority; no duplicate payout; policy migration/reopening không mất audit. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “insurance policyholder insured beneficiary”, “underwriting claims adjudication FNOL”, “occurrence claims made retroactive date”, “deductible coinsurance policy limit”, “written earned premium exposure frequency severity”, “embedded insurance distribution conduct risk”.

## PJ-L3-11 — Actuarial và reinsurance

Level: L3. Tiên quyết: [[168 - Actuarial Reserving Reinsurance and Solvency]], PR-L2-14.

Bối cảnh và input: Offline reserve-vintage and reinsurance study: người học tạo triangular synthetic data theo exposed process, giữ vintages và subsequent emergence, compare2 techniques. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Computational study chạy được với synthetic triangles và vintage snapshots; kèm source tạo dữ liệu, comparison của hai techniques, reserve emergence và gross/net recovery reports. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Nếu chọn XoL, yêu cầu loss/treaty fixture ở grain phù hợp và đường nối về triangle; nếu ceded data cho sẵn, ghi rõ chỉ đối soát; thay ‘immature vintage leaked’ bằng kiểm dữ liệu chỉ available sau valuation cutoff.

Tình huống lỗi: Broad/narrow IBNR lẫn; unstable settlement speed; recoverable treated cash; immature vintage leaked.

Tiêu chí nghiệm thu: Không dùng future diagonal khi forecast; tail/mix sensitivity; gross/net/recoverable reconciled; không đánh giá bằng fit in-sample duy nhất. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “compound frequency severity aggregate loss”, “survival hazard censoring mortality lapse”, “paid reported incurred IBNR IBNER”, “chain ladder development triangle calendar effect”, “Bornhuetter Ferguson reserve uncertainty”, “quota share excess of loss attachment reinsurance recoverable”, “IFRS17 fulfilment cash flows contractual service margin”.

## PJ-L3-12 — Reporting audit tax

Level: L3. Tiên quyết: [[169 - Financial Reporting Audit Tax and E Invoicing]], PR-L2-15.

Bối cảnh và input: Offline month-end close and e-invoice lifecycle với synthetic journals, FX snapshot, invoice states và current-law applicability worksheet. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable close/invoice program hoặc notebook, kèm journals/trial balance/reconciliation và invoice transition history; thêm applicability worksheet dẫn clause. Document-only không đủ cho close simulator. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Dùng worksheet theo as-of date, jurisdiction, issuer/activity và source version; không gọi simulator là compliance; schema/thông tư chưa rà phải để unknown.

Tình huống lỗi: Double revenue; overwritten issued invoice; closed-period backdate; checksum dùng làm proof transaction thật.

Tiêu chí nghiệm thu: Trial-balance balance không acceptance duy nhất; completeness/cutoff checks; correction lineage; source clause-to-requirement matrix. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “subledger GL trial balance close cutoff”, “IFRS15 performance obligation principal agent”, “IFRS9 SPPI 12 month lifetime ECL”, “IAS21 functional presentation currency monetary items”, “IAS7 operating investing financing”, “audit evidence completeness accuracy”, “Luật 108 2025 Điều 52 53”, “Nghị định 254 2026 Điều 43 44 hóa đơn”.

## PJ-L3-13 — Digital custody

Level: L3. Tiên quyết: [[170 - Digital Assets Custody and Tokenization]], PR-L2-16.

Bối cảnh và input: Offline custody indexer/reconciliation simulator có reorg/replacement và synthetic signing-policy approvals, không thực ký hoặc broadcast. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable indexer/reconciliation simulator không keys; kèm block/fork/transaction fixtures, before-after reorg balances và synthetic policy decisions. Không thực ký/broadcast. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Nêu asset/currency, bearer và thời điểm ghi fee; tách same-intent với transaction attempt và replacement rule; có reorg mất active credit nhưng giữ audit, và replacement unknown không nhân obligation.

Tình huống lỗi: Reorg credit chưa reverse; token cùng symbol khác contract; retry tạo duplicate withdrawal; log chứa secret.

Tiêu chí nghiệm thu: Rebuild deterministic; old branch events không còn active credit; liabilities/pending/fees reconciled; shared-approval failure case. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “Ethereum fork choice checkpoint finality reorg”, “ERC20 optional decimals false transfer allowance”, “custody key lifecycle HSM MPC multisig”, “tokenization legal claim redemption insolvency”, “omnibus wallet liabilities reconciliation”, “bridge trust assumptions replay protection”.

## PJ-L3-14 — DeFi

Level: L3. Tiên quyết: [[171 - DeFi AMMs Lending Oracles and MEV]], PR-L2-17.

Bối cảnh và input: Offline AMM/lending stress model nối correlated price shocks, oracle delays, liquidation liquidity và admin changes. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable AMM/lending stress model; kèm reserves/collateral/debt traces, oracle delay/liquidation scenarios và economic loss decomposition. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Nếu chọn constant-product, ghi rõ case v3 range là phân tích ngoài scope; nếu bắt buộc, cung cấp fixture range, price orientation và boundary; chốt thứ tự snapshot oracle/shock/admin/liquidation.

Tình huống lỗi: LTV lẫn liquidation threshold; debt0; stale oracle; out-of-range v3 position dùng v2 formula.

Tiêu chí nghiệm thu: Conservation/units checks; joint stress; distinguish protocol fees/LP fees/incentives; no live trades, no exploit implementation. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “constant product AMM price impact slippage”, “Uniswap v3 concentrated liquidity ticks range”, “Aave health factor liquidation threshold LTV”, “TWAP oracle staleness manipulation assumptions”, “MEV transaction ordering user protection”, “DeFi bad debt governance admin risk”.

## PJ-L3-15 — HFT quant

Level: L3. Tiên quyết: [[172 - HFT Quant Models Inventory Execution and Queues]], PR-L2-18.

Bối cảnh và input: Offline comparison market-making/optimal-execution policies với declared synthetic process, costs, risk reservation và holdout scenarios. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable synthetic-process policy comparison; kèm calibration/holdout config, inventory/cash/exposure traces và failed scenarios. Positive PnL không là acceptance. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Chọn một nhánh market-making hoặc optimal-execution (hoặc tách báo cáo nếu làm cả hai); dùng cùng scenario/cost/holdout khi so policies trong nhánh.

Tình huống lỗi: Percent vol lẫn absolute vol; quote sửa free trong model nhưng có latency; cancel rank không quan sát.

Tiêu chí nghiệm thu: No positive-PnL acceptance; model validation/selection/evaluation riêng; burst, partial fills, cancel delay và queue uncertainty. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “Avellaneda Stoikov reservation price approximation”, “Almgren Chriss implementation shortfall permanent temporary impact”, “queue reactive model state dependent intensity”, “FIFO queue position cancellation uncertainty”, “calibration identification backtest selection bias”.

## PJ-L3-16 — Hardware FPGA memory

Level: L3. Tiên quyết: [[173 - HFT Hardware FPGA and Memory Correctness]], PR-L2-19.

Bối cảnh và input: Offline RTL hoặc software cycle model của bounded pipeline theo contract learner chọn; nếu không có hardware thì report simulation only, thêm measurement-plan và unsafe-memory review. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Một executable RTL simulation hoặc software cycle model; kèm source, waveform/event trace, handshake/reset/backpressure tests và measurement plan. Không có hardware thì chỉ claim simulation; không bịa timing-closure report. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Measurement plan và unsafe-memory review bằng prose áp dụng cho cả hai nhánh; nếu optional, nói rõ; CDC inventory có thể ghi not-applicable cho single-clock model; báo reset/drop/timeout riêng khỏi mẫu số completed transfers.

Tình huống lỗi: Stall làm overwrite; reset mất data không ghi; clocks khác domain bị trừ trực tiếp; retry che data race.

Tiêu chí nghiệm thu: Backpressure/reset/burst tests; báo latency của transfers hoàn tất cùng denominator, timeout/drop/reset-loss counts riêng, không âm thầm bỏ failures hoặc gán latency số cho event không hoàn tất; CDC crossings inventory; no fabricated synthesis/timing reports. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “NUMA cacheline false sharing DPDK burst latency”, “Rust UnsafeCell data race seqlock soundness”, “AXI stream TVALID TREADY backpressure”, “FPGA initiation interval latency timing closure CDC”, “PTP PHC timestamp error budget coordinated omission”.

## PJ-L3-17 — Resilience platform

Level: L3. Tiên quyết: [[174 - Operational Resilience Platforms and Third Party Risk]], PR-L2-20.

Bối cảnh và input: Offline critical-operation recovery exercise với dependency inventory, corruption/outage scenarios và vendor exit data contract. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Operational tabletop packet: dependency/authority map, authored scenario timeline, recovery/reconciliation decision log và vendor-exit data contract. Tabletop là loại đầu ra hợp lệ nhưng không gọi simulated decisions là measured RTO/RPO; mọi measured claim phải kèm execution thật. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Chấm usability bằng sample export synthetic và kiểm schema/totals/required fields hoặc walkthrough import; nêu critical-operation tolerance, RTO/RPO target và actor phê duyệt fence/reconcile/resume; tabletop không phải measured restore.

Tình huống lỗi: Split brain; stale snapshot; corrupted backup; third-party status unavailable.

Tiêu chí nghiệm thu: Tabletop/simulation/real restore measurements tách; severe-plausible scenario; exit export usable và operator authority rõ. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “operational resilience critical operations tolerance disruption”, “RTO RPO restore reconciliation fencing split brain”, “third party nth party concentration exit plan”, “expand contract schema migration outbox”, “severe plausible scenario business continuity”.

## PJ-L3-18 — AI data governance

Level: L3. Tiên quyết: [[175 - AI Data Engineering and Model Governance]], PR-L2-21.

Bối cảnh và input: Offline fraud-triage data/model evaluation pipeline hoặc LLM-document extraction evaluation với baseline, abstention và policy-bound actions. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable offline data/model hoặc LLM-evaluation pipeline đã chọn; kèm dataset provenance, split/label-maturity contract, real outputs và policy-boundary/adversarial tests. Không bịa accuracy khi model/provider không chạy. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Tách acceptance theo track: fraud cần point-in-time, maturity/reversal và threshold không chọn trên test; extraction cần expected fields/evidence, split theo document/template và abstention khi missing/stale.

Tình huống lỗi: Same customer leakage; future available feature; threshold chosen on test; prompt injection trong document.

Tiêu chí nghiệm thu: Held-out metrics theo declared unit; evidence links; adversarial missing/stale docs; drift/promotion/rollback owners; no live financial actions. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “point in time features availability time leakage”, “delayed labels selective labels reject inference”, “fraud precision recall calibration threshold costs”, “NIST AI RMF GOVERN MAP MEASURE MANAGE”, “LLM prompt injection tool authorization financial workflow”, “model inventory drift champion challenger”.

## PJ-L3-19 — Numerical finance

Level: L3. Tiên quyết: [[176 - Numerical Finance and Stochastic Methods]], PR-L2-22.

Bối cảnh và input: Offline numerical-validation harness cho pricing/root/simulation, independent analytic cases và refinement sweeps. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable numerical-validation harness; kèm cases, tolerances, actual residual/convergence tables và independent check derivations. Không phát hành solver result khi outside domain. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Nói rõ pricing/root/simulation đều bắt buộc hay là menu; tách independent reference, domain/residual, refinement và sampling-uncertainty evidence; invalid covariance không bị ‘sửa để optimizer chạy’.

Tình huống lỗi: No bracket; NaN; near-zero step but large residual; covariance not PSD; shared RNG streams.

Tiêu chí nghiệm thu: Boundary/conditioning/step-size tests; report seed/config/tolerances; no promised runtime/performance output. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “covariance positive semidefinite conditioning SVD”, “root finding bracket Newton residual”, “Ito lemma quadratic variation GBM”, “Monte Carlo standard error variance reduction”, “finite difference consistency stability convergence”, “numerical error versus model risk”.

## PJ-L3-20 — Consumer finance

Level: L3. Tiên quyết: [[177 - Consumer Finance PFM BNPL and Financial Health]], PR-L2-23.

Bối cảnh và input: Offline consumer finance servicing simulator với statements, repayments, refunds, hardship/referral và complaint remedy tracking. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Executable servicing simulator; kèm installments/statements/refunds/complaints events và reconciliation customer obligations. Phân ticket status với financial remedy. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Thêm outcome/contribution synthetic có unit, cohort/window và chi phí trong scope; replay refund đến trễ trước/sau debit cutoff và ticket closed nhưng remedy pending.

Tình huống lỗi: Own transfer thành income; merchant refund double credit; retry debit khi disputed; complaint ticket closed nhưng remedy pending.

Tiêu chí nghiệm thu: Delayed events/reversals không mất history; actor authority clear; evaluate customer outcomes và contribution không chỉ conversion. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “PFM transaction categorization own account transfers”, “BNPL pay in four merchant lender servicing”, “revolving credit statement payment allocation”, “affordability delinquency vintage analysis”, “consumer complaint acknowledgement resolution distinction”, “financial health accessibility conduct risk”.

## PJ-L3-21 — Economics corporate finance

Level: L3. Tiên quyết: [[178 - Economics Corporate Finance and Fintech Strategy]], PR-L2-24.

Bối cảnh và input: Fintech business decision packet cho một domain đã học: actor/buyer/pain hypothesis, sourced landscape, unit economics/capital needs và build-buy-partner comparison. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Business decision packet bằng tài liệu: actor/buyer map, sourced landscape, assumptions ledger, unit-economics/NPV worksheet tái tính được, options và kill criteria. Không yêu cầu service; mọi customer interview chưa thực hiện phải để hypothetical. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Gọi interview chưa làm là kế hoạch/hypothesis, không là quote; so build/buy/partner cùng capability/horizon/cost-risk basis; kill criteria có threshold/trigger/owner.

Tình huống lỗi: Double count working capital; revenue thay cash; use company rate cho different-risk project; IRR multiple roots ignored.

Tiêu chí nghiệm thu: Không chế customer interviews/traction; evidence vs hypotheses separated; downside liquidity, kill criteria và unknowns có owners. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “monetary transmission policy rate risk premium”, “incremental cash flows NPV working capital sunk cost”, “WACC CAPM project cost of capital assumptions”, “fintech value chain unit economics funding liquidity”, “build buy partner switching cost customer discovery”.

## PJ-L3-22 — Việt Nam

Level: L3. Tiên quyết: [[179 - Vietnam Financial Infrastructure and Regulatory Application]], PR-L2-25.

Bối cảnh và input: Offline regulatory-change impact review cho một synthetic fintech operating model, nối obligations với architecture, data retention, partner responsibility và assessments. Người học tự tạo inputs, pin schema/units/versions/seed và ghi rõ record identity, timestamps, giả định; không truy cập account thật.

Yêu cầu và đầu ra: Regulatory-change review packet bằng tài liệu: actor/activity/date map, exact sources/clause excerpts, requirements/control/evidence owners, transition cases và unresolved legal questions. Không yêu cầu service hoặc certificate compliance. Nộp input contract, failure tests hoặc tabletop cases phù hợp loại đầu ra, hướng dẫn tái hiện và limitations. Không được chế execution logs. Bắt buộc một thay đổi có before/after dates và transition case đúng actor/activity; worksheet tách source version, trigger, control, evidence, owner; not-applicable/unknown thay vì điền đủ nghĩa vụ.

Tình huống lỗi: Product label software dùng để miễn nghĩa vụ; NĐ 70 coi current sau replacement; T+2 áp mọi securities; pilot trigger date tự đoán.

Tiêu chí nghiệm thu: Explicit actor/jurisdiction/effective clauses; amendment/transition map; no live private-account queries; unresolved legal questions thành review requirements. Kết quả phải nối về source inputs, có failure cases và review business implications; không chấm theo benchmark hoặc lợi nhuận tưởng tượng.

Keywords: “VSDC clearing settlement DVP T+2 T+1 T+0”, “NHNN trung gian thanh toán sandbox actor activity”, “Luật 108 2025 Nghị định 254 2026 chuyển tiếp”, “Nghị quyết 05 2025 tổ chức đầu tiên được cấp phép”, “Nghị định 284 2026 Điều 21 22”, “legal requirement traceability effective dates”.