---
title: 131 - Practice Problems by Level
tags: [learning/practice, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Practice theo level — chỉ đề bài

Tất cả dữ liệu và ngưỡng đề nêu là giả lập cho học tập, không phải market facts. Không có lời giải, code khung giải sẵn hay final numerical answers ở đây. Học viên tự viết implementation khi đề yêu cầu. Không dùng tiền thật, PII thật hoặc trading credentials.

Mỗi đề kế thừa [[133 - Submission and Assessment Rubric]]. Đọc lý thuyết trước, làm bài không mở đáp án cũ; nếu kẹt chỉ yêu cầu hint. Quy ước chung: fixture tự tạo phải chốt assumptions và expected observation trước khi chạy, có một positive control cho ca hợp lệ và negative control cho từng failure bắt buộc; ghi pass/fail/unknown/not-applicable thay vì chỉ happy path. Mọi số/actor mặc định synthetic. Điểm vào [[100 - Fintech and HFT Learning Path]], project lớn hơn tại [[132 - Project Briefs by Level]].

## PR-L0-01 — Tiền, đơn vị và góc nhìn

Level: L0. Tiên quyết: [[111 - Money Accounting and Financial Mathematics]].

Bối cảnh và dữ liệu: Một ví học tập có tiền nạp 1.250.000 VND; khách A chuyển nội bộ cho B 275.000 VND; B yêu cầu rút 180.000 VND. Mọi khoản không phí; hệ thống và khách là hai góc nhìn ghi sổ khác nhau. Chủ ví là một pháp nhân tổng hợp; deposit và internal transfer đã confirmed, còn withdrawal chỉ là yêu cầu chưa confirmed; reservation/hold policy (nếu có) phải công bố trước khi lập journal.

Yêu cầu: Lập bảng actors, asset/liability và journal cho các sự kiện đã thực sự hoàn tất; tách yêu cầu rút khỏi kết quả chưa nhận được. Biểu diễn các amounts bằng integer và scale đã chọn.

Bài nộp: Bảng cân trước/sau từng sự kiện, định nghĩa posted/available, các điều chưa biết.

Tiêu chí đánh giá: Mỗi số có đơn vị/perspective; không tự biến withdrawal request thành settled cash; nêu được cách kiểm tra journal. và phải chỉ ra journal cân nhưng sai account bị phát hiện bằng đối chiếu account/actor, không chỉ bằng tổng debit/credit.

Keywords: double entry perspective money scale.

## PR-L0-02 — Phí, lãi và rounding policy

Level: L0. Tiên quyết: [[111 - Money Accounting and Financial Mathematics]].

Bối cảnh và dữ liệu: Một hợp đồng giả lập tính 17 bps trên ba khoản 123.457, 234.569, 345.671 VND. So sánh làm tròn half-up về VND từng khoản với tính trên tổng rồi làm tròn. Một khoản gốc 2.000.000 VND có lãi 0,8% mỗi tháng trong ba tháng. Chốt policy rounding của lãi (theo kỳ hay chỉ lúc trình bày) và thêm fixture biên phân biệt half-up với làm tròn khác.

Yêu cầu: Tính hai cách phí; so sánh lãi đơn và lãi kép theo kỳ; trình bày công thức, đơn vị và bước rounding.

Bài nộp: Bảng tính có formulas và statement assumptions, không chỉ final totals.

Tiêu chí đánh giá: Không coi biểu phí giả định là phí thật; không gọi lãi kỳ thành APR pháp lý; kiểm tra độc lập bằng công cụ số học.

Keywords: basis points rounding half up compounding.

## PR-L0-03 — Vẽ vòng đời payment

Level: L0. Tiên quyết: [[112 - Payment Lifecycles and Rails]].

Bối cảnh và dữ liệu: Một khách đặt phòng, authorize trước, checkout sau; có case rời flow giữa chừng, hold hết hạn và refund sau capture. Chưa chọn provider, không có expiry policy cố định.

Yêu cầu: Vẽ money/data flows và phân loại điều biết/chưa biết. Liệt kê điều phải đọc ở provider trước khi implement. Với từng ca rời flow giữa chừng, hold hết hạn và refund sau capture, ghi riêng observed events, phần chưa xác định và nghĩa vụ tiền còn lại.

Bài nộp: Actor map, state vocabulary và source-reading checklist.

Tiêu chí đánh giá: Phân biệt authentication/authorization/capture/payout; không tự đặt deadline như quy tắc ngành. và mỗi ca trong ba ca trên có walkthrough riêng thay vì sơ đồ chung.

Keywords: payment authorization capture expiry refund.

## PR-L0-04 — Đọc thị trường mà không đoán fill

Level: L0. Tiên quyết: [[118 - Capital Markets and HFT Mechanics]].

Bối cảnh và dữ liệu: Book giả lập có bid 250,00 size 80; ask 250,05 size 20. Một buy limit 250,00 size 10 được gửi nhưng chưa ACK. Không có individual order data. Công bố đơn vị giá/khối lượng và snapshot là best-level aggregate; dùng hai observation trước/sau để chứng minh giới hạn suy luận queue/fill.

Yêu cầu: Tính spread/mid/imbalance theo definition tự công bố; mô tả điều quan sát được và không thể suy ra về queue/fill; phân biệt execution với settlement.

Bài nộp: Bảng đơn vị, sơ đồ order states và giới hạn dữ liệu.

Tiêu chí đánh giá: Không gọi quote là fill; không khẳng định queue position; chỉ rõ convention imbalance. và đối chiếu ít nhất hai observation để cho thấy queue/fill không suy ra được.

Keywords: market by price queue position execution settlement.

## PR-L0-05 — Ai kiếm tiền và ai chịu rủi ro?

Level: L0. Tiên quyết: [[121 - Fintech Value Chain and Business Models]].

Bối cảnh và dữ liệu: Chọn một payment network có annual report công khai trong sổ nguồn. Không cần tài khoản thật hoặc dữ liệu thị trường bổ sung.

Yêu cầu: Vẽ issuer/acquirer/network/merchant; phân biệt volume, fee revenue và customer funds; trích đúng mục hỗ trợ mỗi vai trò. Thêm cột risk/obligation cho từng actor, tách claim có nguồn khỏi phân bổ hợp đồng còn unknown.

Bài nộp: Một trang value-chain map và bảng claim/source/unknown.

Tiêu chí đánh giá: Không coi interchange là revenue của mọi network; không bịa market share hoặc contract. và không biến suy luận về risk ownership thành sự thật nếu thiếu nguồn.

Keywords: issuer acquirer interchange network revenue.

## PR-L1-01 — Journal validator một currency

Level: L1. Tiên quyết: [[113 - Ledger Design and Invariants]].

Bối cảnh và dữ liệu: Đầu vào do học viên tự tạo là journal VND: operation_id, effective_date và các entries account_id/side/amount; amounts nguyên không âm, side chỉ debit/credit. Journal phải có ít nhất hai entries và tổng hai phía bằng nhau.

Yêu cầu: Viết validator và tests cho malformed values, empty entries, unbalanced journal, duplicate operation và cùng ID khác payload. Tự chốt quyền duplicate trả kết quả hoặc reject, không double-post. Tách validator cấu trúc khỏi bounded posting/history contract (hoặc nhận history input) cho duplicate operation, cùng ID cùng payload và cùng ID khác payload; nêu rõ side-effect.

Bài nộp: Code do bạn viết, fixture có nhãn synthetic, lệnh chạy và test output thật.

Tiêu chí đánh giá: Không tạo side effect khi invalid; schema và idempotency scope được giải thích; bảo toàn exact amounts. và chứng minh valid được accept một lần, duplicate cùng payload idempotent, conflict bị reject, số side effect quan sát được.

Keywords: journal invariant validation idempotency conflict.

## PR-L1-02 — Request timeout và identity

Level: L1. Tiên quyết: [[114 - Reliable Financial APIs and Events]].

Bối cảnh và dữ liệu: Một provider giả lập có create operation, lookup theo business key và outcomes committed/not_committed/unknown. Request có thể commit rồi mất response. Không có network thật. Provider giả lập phải định nghĩa create-key/lookup semantics: dedupe theo key, payload conflict, not_committed là authoritative hay transient, và request cũ có thể còn in-flight.

Yêu cầu: Thiết kế client state machine với retry budget và operation/attempt IDs. Chứng minh xử lý được committed-response-lost mà không tạo logical operation mới.

Bài nộp: State diagram, test histories và observed provider operations.

Tiêu chí đánh giá: Không đồng nhất timeout với failure; không dùng unlimited retry; unknown có disposition rõ. và có test cho create thành công, mất response, retry/recovery, exhausted unknown, đếm business effect quan sát được.

Keywords: ambiguous outcome idempotency request attempt.

## PR-L1-03 — Authorization hết hạn

Level: L1. Tiên quyết: [[112 - Payment Lifecycles and Rails]].

Bối cảnh và dữ liệu: Provider giả lập chỉ cho một capture, partial capture giải phóng phần dư; không hỗ trợ overcapture. Deadline do input cung cấp, theo một monotonic test clock giả lập.

Yêu cầu: Viết state machine authorize/capture/cancel/expire/refund theo contract này; tự định nghĩa boundary chính xác tại deadline và chốt trước test. Định nghĩa refund eligibility, tổng refund tích lũy, phần residual sau partial capture, cancel/expiry và boundary deadline; trạng thái nào cho phép refund.

Bài nộp: Contract, transition tests và bad-input cases.

Tiêu chí đánh giá: Không vượt authorized amount; không capture sau expiry theo boundary đã chốt; không gọi contract này là mọi provider. và chứng minh không refund vượt tổng đã capture, không capture residual sau cancel/expiry, deadline đúng boundary, transition sai bị từ chối.

Keywords: authorization hold partial capture deadline boundary.

## PR-L1-04 — Snapshot và ranged updates

Level: L1. Tiên quyết: [[118 - Capital Markets and HFT Mechanics]].

Bối cảnh và dữ liệu: Protocol học tập: snapshot có seq=s. Bỏ event nếu u≤s; chấp nhận nếu U≤s+1≤u; nếu U>s+1 thì gap và ngừng coi book valid. Quantity là giá trị thay thế, zero xóa mức. Đây là contract giả lập, không tuyên bố đúng mọi wording Binance. Làm rõ seq tham chiếu cập nhật sau mỗi event accepted, range/payload semantics của replacement và invalid range; nếu thiếu snapshot base thì báo invalid.

Yêu cầu: Viết replayer từ fixtures tự tạo, có overlapping ranges, duplicate, gap và zero size. Không gửi lệnh. Bao gồm consecutive updates sau snapshot, overlapping replacement, stale duplicate, gap rồi input tiếp; nêu rõ rebuild có thuộc scope không.

Bài nộp: Schema, replay outputs và tests quanh s/s+1.

Tiêu chí đánh giá: Gap không bị lấp bằng đoán; không cộng quantity thay thế; deterministic result với cùng ordered input.

Keywords: snapshot incremental range overlap sequence gap.

## PR-L1-05 — Tenant và webhook input boundary

Level: L1. Tiên quyết: [[116 - Security Fraud and Financial Data]].

Bối cảnh và dữ liệu: Service giả lập có hai tenants, mỗi tenant sở hữu payment riêng. Một webhook có event_id và raw payload; signature validation được mô phỏng bằng valid/invalid input đã khai báo, không giả là crypto implementation.

Yêu cầu: Thiết kế/test authorization cho đọc/refund theo tenant; chặn invalid input; chứng minh duplicate event không tạo repeat effect. Xác định tenant identity authoritative, event_id scope theo tenant/source và xử lý conflicting reuse; có cả ca same-tenant hợp lệ, cross-tenant bị từ chối và event lặp/khác payload.

Bài nộp: Threat map, tests và giới hạn signature stub được ghi rõ.

Tiêu chí đánh giá: Không cross-tenant access; không real secrets/PII; không tuyên bố kiểm chứng cryptographic signature bằng boolean stub. và hệ thống không thể pass bằng cách từ chối mọi request; phải cho thấy same-tenant hợp lệ được chấp nhận.

Keywords: object level authorization tenant boundary webhook replay.

## PR-L2-01 — Hai holds tranh cùng funds

Level: L2. Tiên quyết: [[113 - Ledger Design and Invariants]].

Bối cảnh và dữ liệu: Một customer account có available 900.000 VND và policy không overdraft. Hai requests khác nhau cùng reserve 600.000 VND; commit/response có thể bị ngắt. Chốt số dư posted và hold ban đầu; phép đo phải có positive control một hold không tranh chấp thành công.

Yêu cầu: Xây một test concurrent/controlled schedule, chốt authority và chứng minh policy qua restart/duplicate requests. Mô tả nhánh gián đoạn trước và sau durable accept, duplicate recovery, và outcome quan sát cho từng operation; tách safety khỏi progress.

Bài nộp: Interleaving histories, state before/after và cách tái chạy.

Tiêu chí đánh giá: Không chỉ test tuần tự; bất biến holds/posted/released đều được kiểm; chưa biết outcome phải quan sát được. và không chấp nhận hệ thống chỉ reject mọi request để tránh overdraft.

Keywords: concurrent reservation write skew balance invariant.

## PR-L2-02 — Một backtest nhìn tương lai

Level: L2. Tiên quyết: [[119 - HFT Research and Performance Evidence]].

Bối cảnh và dữ liệu: Dữ liệu giả lập có event_time, available_time, value và revised_value; labels dùng khoảng tương lai do học viên chọn. Không có alpha thật.

Yêu cầu: Thiết kế một pipeline sai có leakage làm negative control và một pipeline không truy cập thông tin chưa có tại decision; ghi rõ train/validation/test. Ghi rõ revised_value có availability time/version riêng; chốt decision cutoff, label cutoff, temporal split membership; tiền xử lý fit chỉ trong train.

Bài nộp: Data contract, kiểm tra leakage và bảng kết quả thực của hai nhánh.

Tiêu chí đánh giá: Negative control phải bị phát hiện; không dùng reported return làm mục tiêu pass; không gọi synthetic findings là market edge. và có negative control riêng cho revised version chưa available, label tương lai và fit ngoài train; có một clean positive control.

Keywords: point in time available time look ahead leakage.

## PR-L2-03 — Đối soát payout không một-một

Level: L2. Tiên quyết: [[115 - Reconciliation Settlement and Treasury]].

Bối cảnh và dữ liệu: Tự tạo ba files: internal postings, provider transactions và bank statement. Có payout gộp nhiều payments, fee, refund, duplicate import, late booking và hai candidates cùng amount/reference thiếu.

Yêu cầu: Xây reconciler phân loại matches/breaks/ambiguous; resolution được audit và chạy lại không sinh adjustment trùng. Định nghĩa contract cho internal postings/provider transactions/bank statement (identity, booking time, currency, batch); công bố expected classification trước khi match; có ca ambiguous, unmatched, offsetting errors có net bằng nhau.

Bài nộp: Input generator/fixtures, expected classifications do bạn bảo vệ, run output và unresolved ledger.

Tiêu chí đánh giá: Không auto-match ambiguous chỉ vì amount bằng nhau; báo count/value theo currency; zero net mismatch chưa đủ pass. và adjustment/resolution có stable identity trước rerun; không dùng chính match logic làm oracle.

Keywords: payout batch reconciliation ambiguous match.

## PR-L2-04 — Loan servicing với payment reversal

Level: L2. Tiên quyết: [[117 - Lending Credit and Model Risk]].

Bối cảnh và dữ liệu: Khoản vay giả lập một currency, fixed periodic rate, trả cuối kỳ, không phí/thuế; học viên chốt rounding và allocation trước chạy. Có một payment một phần rồi external reversal. Chốt synthetic loan contract: principal, term, schedule, accrual/allocation, effective vs receipt time, reversal linkage và policy version.

Yêu cầu: Lập schedule và servicing state machine, xử lý late/partial/reversed payment và replay theo policy version. Nộp expected history trước cho timely, partial, late, reversed, duplicate; giữ prior history.

Bài nộp: Contract, bảng balances theo thời điểm, tests và provenance.

Tiêu chí đánh giá: Không hard-code số dư cho khớp; không gọi mô hình là IFRS/VAS compliance; reversal giữ history.

Keywords: loan servicing payment allocation reversal policy version.

## PR-L2-05 — Consent revocation giữa workflow

Level: L2. Tiên quyết: [[116 - Security Fraud and Financial Data]].

Bối cảnh và dữ liệu: Ứng dụng giả lập đọc lịch sử giao dịch; consent có subject, purpose, accounts, fields, expiry và revoked_at. Có scheduled sync đang chờ khi revocation xảy ra.

Yêu cầu: Thiết kế control và tests cho expiry/revocation, data copies và audit. Chốt cut-off semantics, chỉ rõ các câu hỏi retention cần legal. Bao gồm sync đang chạy khi revocation, sync queued, sync sau revocation, expiry và purpose/account/field mismatch; nêu rõ hành vi với reads, publication và bản sao hiện có.

Bài nộp: Data flow, transition/authorization tests và unresolved questions.

Tiêu chí đánh giá: Không coi đăng nhập là consent; không chỉ kiểm quyền lúc tạo job; không xóa sổ tiền theo suy đoán.

Keywords: consent revocation scheduled job purpose limitation.

## PR-L3-01 — Benchmark làm đẹp khi server chậm

Level: L3. Tiên quyết: [[119 - HFT Research and Performance Evidence]].

Bối cảnh và dữ liệu: Cùng một service giả lập có latency spike có chủ ý. Hai load models: client chờ response và arrivals theo schedule độc lập. Mọi thông số do bạn công bố trước run.

Yêu cầu: Xây phép đo thể hiện offered/sent/completed/dropped, queue age và end-to-end distribution; chỉ ra giới hạn generator/clock. Định nghĩa timestamp offered/scheduled vs sent, generator saturation, outstanding/dropped ở cuối observation, thời lượng và disposition; có no-spike và spike control.

Bài nộp: Raw timings, lệnh chạy, aggregation definition và comparison.

Tiêu chí đánh giá: Không loại lỗi/drop khỏi báo cáo; không gọi microbenchmark tick-to-trade; kết luận theo measurement boundary. và báo generator inability/latency coverage cùng distribution của completed requests, không chỉ mean.

Keywords: coordinated omission open loop tail latency.

## PR-L3-02 — Cancel, fill và trade correction

Level: L3. Tiên quyết: [[118 - Capital Markets and HFT Mechanics]].

Bối cảnh và dữ liệu: Venue giả lập gửi ACK, partial fill, pending cancel, final cancel cho residual, rồi một correction liên kết execution trước đó. Delivery có duplicate nhưng thứ tự trong session được chốt. Tách execution time của venue khỏi receipt time; định nghĩa identity/fields của correction execution và cancel semantics.

Yêu cầu: Thiết kế OMS/position/risk model và scenario tests; phân biệt execution event với state precedence và delayed receipt. Có timeline riêng execution/receipt, fill khi cancel pending, duplicate report, correction sau terminal; expected position/risk trước.

Bài nộp: Event histories, final exposures, correction links và invariants.

Tiêu chí đánh giá: Không bỏ report chỉ vì terminal status; không hồi sinh canceled residual; không double-count execution/correction.

Keywords: FIX ExecType OrdStatus cancel trade correction.

## PR-L3-03 — Liquidity stress và unit economics

Level: L3. Tiên quyết: [[115 - Reconciliation Settlement and Treasury]].

Bối cảnh và dữ liệu: Mô hình giả lập có payouts cuối tuần, top-up rail chỉ sẵn theo calendar input và customer funds bị hạn chế sử dụng. Fee/loss/cost do bạn tự công bố. Chốt opening liquidity, cash-flow/settlement schedule, restricted vs unrestricted funds, bank/currency lead time.

Yêu cầu: Xây cash-flow forecast và stress theo bank/currency; giải thích profit, contribution và khả năng settlement; đề xuất controls và data cần thêm.

Bài nộp: Spreadsheet/model có formulas, assumptions, scenarios và hold criteria.

Tiêu chí đánh giá: Không dùng restricted funds như vốn tự do; không bịa xác suất stress; không trừ pass-through hai lần. và có solvent baseline cùng adverse scenario vi phạm điều kiện liquidity/operational hold đã khai báo; tách kinh tế khỏi cash availability.

Keywords: prefunding liquidity stress risk adjusted contribution.

## PR-L3-04 — Fraud model có nhãn đến trễ

Level: L3. Tiên quyết: [[116 - Security Fraud and Financial Data]].

Bối cảnh và dữ liệu: Dataset synthetic có transaction time, features_available_at, fraud_reported_at, amount, score và manual-review capacity. Học viên chốt base rate và outcome generation có nhãn.

Yêu cầu: So sánh thresholds theo precision/recall/value loss/review backlog; chỉ rõ maturity và abstention khi dữ liệu thiếu. Phân biệt outcome thật với observed label, chốt evaluation as-of cutoff, score availability, value-loss definition, arrival/service model cho review capacity.

Bài nộp: Dataset definition, metrics code, report và limitations.

Tiêu chí đánh giá: Không dùng future fraud report làm feature; denominator không bỏ unresolved cases âm thầm; không gọi model score là calibrated probability chưa kiểm. và báo maturity-stratified observations, unresolved count, capacity-stress case; không claim calibration/fraud performance thật.

Keywords: fraud delayed labels cost sensitive threshold.

## PR-L3-05 — Migration ledger không mất lịch sử

Level: L3. Tiên quyết: [[113 - Ledger Design and Invariants]].

Bối cảnh và dữ liệu: Schema v1 chỉ một currency; v2 thêm currency/scale và richer adjustment references. Có pending operations, duplicate retries và snapshot/replay. Không có dữ liệu khách thật.

Yêu cầu: Thiết kế và thử migration/cutover/rollback trong phạm vi nhỏ; nêu lossless mapping và các trường hợp không thể tự chuyển. Chốt legacy unit/currency metadata, v2-only acceptance window, rollback compatibility; tách rollback khả đảo, rollback bất khả thi và forward recovery/hold; test trước/sau cutover và old-client duplicate.

Bài nộp: Before/after data, validation report, fault histories và rollback evidence.

Tiêu chí đánh giá: Không chỉ so final totals; history/IDs/units không mất; rollback không cho phép duplicate money effect. và chứng minh không tuyên bố rollback thành công sau khi v2 đã nhận dữ liệu v1 không biểu diễn được.

Keywords: ledger migration replay schema evolution cutover.

## PR-L4-01 — Chọn đúng actor trước roadmap

Level: L4. Tiên quyết: [[124 - Product Discovery and Build Buy Decisions]].

Bối cảnh và dữ liệu: Một ý tưởng AI hỗ trợ merchant xử lý payout discrepancies. Chưa có customer interview hoặc contract đã ký.

Yêu cầu: So sánh software-only analyst tool, orchestration provider và entity giữ tiền; chọn hoặc hold một phạm vi bằng evidence/constraints. Thêm actor-by-activity responsibility matrix, minimum evidence, owner cho phụ thuộc chưa rõ, một disconfirming condition; chấp nhận hold nếu thiếu dữ liệu.

Bài nộp: Decision memo, value-chain/data/control maps và giả thuyết cần xác minh.

Tiêu chí đánh giá: Không bịa khách hàng; không chuyển liability bằng tên vendor; phạm vi AI và human authority rõ. và mỗi quyết định có evidence threshold, owner và điều kiện đảo quyết định.

Keywords: fintech operating model actor scoping.

## PR-L4-02 — Build/buy với chi phí ẩn

Level: L4. Tiên quyết: [[122 - Unit Economics Pricing and Financial Risk]].

Bối cảnh và dữ liệu: Chọn một component ledger hoặc market data. Có ba phương án tự build, mua vendor, hoặc partner; chưa có báo giá xác thực.

Yêu cầu: Lập cost/risk model với ranges giả định có nhãn và checklist lấy báo giá; sensitivity, exit plan và điều kiện thay quyết định. So sánh ba lựa chọn trên cùng functional scope, workload, SLO, decision horizon; nêu equivalence gaps, operational ownership, uncertainty ranges và scenario làm lựa chọn ưu tiên invalid.

Bài nộp: Options matrix, formulas, evidence register và unknowns.

Tiêu chí đánh giá: Không dùng vendor benchmark như số của mình; không giấu on-call/integration/exit; có lựa chọn không làm.

Keywords: build buy total cost ownership exit strategy.

## PR-L4-03 — Rà soát một phát biểu pháp lý

Level: L4. Tiên quyết: [[123 - Vietnam and Global Regulatory Reading Map]].

Bối cảnh và dữ liệu: Phát biểu cần kiểm tra: “Có partner ngân hàng và sandbox thì app được nhận tiền và xử lý mọi dữ liệu tài chính.” Đây là một giả thuyết để phản biện, không phải kết luận đúng.

Yêu cầu: Dùng nguồn gốc trong register để chia claim thành actor/activity/jurisdiction/version; xác định phần được nguồn hỗ trợ và phần chưa đủ căn cứ. Chốt actor/entity, jurisdiction, product/activity và as-of date (hoặc phân tích nhiều nhánh rõ ràng); không đưa legal compliance verdict.

Bài nộp: Claim-by-claim table, URLs/điều, original/effective/amendment dates và legal questions.

Tiêu chí đánh giá: Không kết luận compliance chỉ từ source title; không áp luật tương lai sớm; không tự điền số văn bản chưa xác minh.

Keywords: legal applicability amendments sandbox scope.

## PR-L4-04 — Incident xuyên ba tổ chức

Level: L4. Tiên quyết: [[114 - Reliable Financial APIs and Events]].

Bối cảnh và dữ liệu: Provider A timeout sau possible commit; orchestration team chuyển sang B; finance thấy payout mismatch; một nhóm đề xuất xóa duplicate row để đóng incident. Ghi rõ timeline synthetic, tổ chức sở hữu evidence, phần known/unknown cho từng bên.

Yêu cầu: Viết incident decision packet: stop/contain/observe, accountable owners, customer impact, recovery và evidence preservation. Có nhánh confirmed/rejected/unresolved, evidence ownership, containment/resumption criteria; không yêu cầu account/payment thật.

Bài nộp: Timeline có unknowns, responsibility matrix, runbook và postmortem questions.

Tiêu chí đánh giá: Không sửa history mất dấu; không tuyên bố đã double-pay nếu chưa có evidence; không resume chỉ vì HTTP healthy.

Keywords: financial incident ambiguous commit reconciliation authority.

## PR-L4-05 — Bảo vệ portfolio không thổi phồng

Level: L4. Tiên quyết: [[124 - Product Discovery and Build Buy Decisions]].

Bối cảnh và dữ liệu: Dùng project do bạn đã tự làm ở level trước; nếu chưa có, chọn một đề và chỉ làm proposal có nhãn.

Yêu cầu: Chuẩn bị bài trình bày engineering/business: problem, constraints, evidence, failures, limits và bước tiếp theo có acceptance.

Bài nộp: Memo và evidence index, tách implemented/tested/simulated/proposed.

Tiêu chí đánh giá: Không nhận code cũ là của mình; không gọi local sim là production exchange; không tự chế metrics hoặc user quotes.

Keywords: engineering portfolio evidence honest claims.
