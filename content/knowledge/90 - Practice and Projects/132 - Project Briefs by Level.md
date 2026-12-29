---
title: 132 - Project Briefs by Level
tags: [learning/projects, assessment/problem-only]
aliases: []
created: 2026-09-15
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Project briefs theo level — không kèm lời giải

Mỗi project là đề do giáo trình thiết kế, không phải claim đã implement. Học viên tự tạo code/dữ liệu khi được yêu cầu; repo không cung cấp solution cho các đề này. Mọi số/actor trong brief mặc định synthetic.

Mỗi project kế thừa [[133 - Submission and Assessment Rubric]]: invariant correctness, evidence thật, reproducibility, scope honesty và business reasoning. Đọc [[131 - Practice Problems by Level]] để làm bài nhỏ trước. Chọn một nhánh sâu ở mỗi level thay vì làm hết song song; nhưng phải tuân thủ prerequisite ghi trong catalog, hoặc dùng artifact cầu nối tương đương rồi ghi rõ. Bạn không cần làm mọi project trước; L0–L4 không có deadline nghề nghiệp cố định.

## PJ-L0-01 — Hồ sơ một đồng tiền đi qua hệ thống

Level: L0. Tiên quyết: [[111 - Money Accounting and Financial Mathematics]]. Bài nối: PR-L0-01, PR-L0-02.

### Phạm vi và dữ liệu

Phân tích một ví giả lập, không viết service. Một pháp nhân nhận tiền khách, chuyển nội bộ và payout; dùng VND và tối đa ba customers synthetic.

### Yêu cầu

Tự lập bộ sự kiện gồm deposit, internal transfer, withdrawal request, confirmed payout, failed payout và correction; chốt mỗi sự kiện đã xảy ra hay chưa biết.

### Đầu ra phải nộp

Actor/money/data maps; chart of accounts học tập; bảng journal/balances; bảng unknown và nguồn đọc.

### Tình huống bắt buộc

Đặt một trường hợp request timeout và một journal cân nhưng sai account. Giải thích bằng evidence cần lấy, không bịa outcome.

### Tiêu chí nghiệm thu

Nộp spreadsheet hoặc document có formulas nếu tính; mọi amount có currency; sự kiện chưa confirmed không thành settled cash.

Chấm rõ journal cân nhưng sai account bị phát hiện bằng đối chiếu actor/account; payout failed và correction phải giữ lịch sử.
### Ngoài phạm vi

Không ngân hàng thật, không mobile app, không viết ledger code.

Keywords: double entry accounting financial workflow.

## PJ-L0-02 — Hồ sơ một lệnh giao dịch

Level: L0. Tiên quyết: [[118 - Capital Markets and HFT Mechanics]]. Bài nối: PR-L0-04.

### Phạm vi và dữ liệu

Một thị trường giả lập, continuous matching, một instrument; không có tài khoản sàn.

### Yêu cầu

Chọn rule price/time hoặc rule khác có mô tả rõ; tự tạo timeline submit/ACK/partial fill/cancel requested/cancel outcome. Phân biệt trade với settlement.

### Đầu ra phải nộp

Instrument dictionary; order lifecycle; exposure theo thời điểm; danh sách câu hỏi venue phải trả lời trước integration.

### Tình huống bắt buộc

Có cancel pending trong khi fill xảy ra và duplicate report; xác định thông tin còn thiếu để kết luận vị trí queue.

### Tiêu chí nghiệm thu

Dùng nguồn FIX/CME đúng phạm vi; không lấy timeline synthetic làm sổ lệnh thực; không khẳng định every exchange FIFO.

Kiểm tra exposure qua cancel-pending fill và duplicate report; fill không bị đếm đôi, cancel request không đồng nghĩa đã cancel.
### Ngoài phạm vi

Không backtest alpha, không live market data, không matching code.

Keywords: FIX order lifecycle market mechanics.

## PJ-L1-01 — Ledger service đơn currency

Level: L1. Tiên quyết: [[113 - Ledger Design and Invariants]]. Bài nối: PR-L1-01, PR-L2-01 tùy chọn nâng cao.

### Phạm vi và dữ liệu

Tự xây một service/library offline, currency VND, accounts synthetic, integer amounts; persistent store do học viên chọn.

### Yêu cầu

Hỗ trợ create account, post balanced journal, internal transfer, hold/release/post theo contract tự chốt. Có operation IDs và query history.

Recovery L1 chỉ trong một local component với bounded cases; crash/recovery đa thành phần là optional hoặc L2.
### Đầu ra phải nộp

Code do bạn viết, manifest dependencies, schema, API/CLI contract, tests, fixture và lệnh chạy thực.

### Tình huống bắt buộc

Concurrent holds, duplicate operation, payload conflict, invalid account, crash/restart, correction. Học viên tạo expected evidence trước implement.

### Tiêu chí nghiệm thu

Replay/retry không nhân đôi effect; policy không overdraft ở customer accounts được giữ; journal và history kiểm tra được; invalid input không partial write.

Có positive control và ít nhất một restart boundary với expected outcome.
### Ngoài phạm vi

Không multi-currency/FX, không bank integration, không tuyên bố general ledger compliant.

Keywords: ledger atomic posting reservation idempotency.

## PJ-L1-02 — Payment lifecycle simulator

Level: L1. Tiên quyết: [[112 - Payment Lifecycles and Rails]]. Bài nối: PR-L1-02, PR-L1-03.

### Phạm vi và dữ liệu

Provider giả lập chỉ hỗ trợ authorize, một lần capture toàn phần/một phần, cancel, expiry và refund; số tiền/clock đều do fixture.

### Yêu cầu

Tự chốt state machine, cumulative refund limit, deadline boundary và timeout semantics; xây interface người dùng xem pending/unknown rõ.

Chốt synthetic provider identity/ordering/amount/deadline contract, kể cả refund hợp lệ vs duplicate.
### Đầu ra phải nộp

Contract, implementation, scenario fixtures, test output và event history.

### Tình huống bắt buộc

Response lost sau commit, duplicate webhook, older status đến sau newer status, capture sát deadline, refund vượt số đã capture.

### Tiêu chí nghiệm thu

Không suy outcome từ timeout; không double capture/refund; replay consistent; synthetic signature nếu dùng phải ghi rõ chưa test crypto.

Kiểm transition positive/negative, final amount/state, unknown disposition và replay.
### Ngoài phạm vi

Không nhận card data, không kết nối provider thật, không dựng checkout bán hàng.

Keywords: payment intent authorization capture refund simulation.

## PJ-L1-03 — Market-data replay đúng trước nhanh

Level: L1. Tiên quyết: [[118 - Capital Markets and HFT Mechanics]]. Bài nối: PR-L1-04.

### Phạm vi và dữ liệu

Dùng protocol giả lập đã chốt tại PR-L1-04 hoặc một bộ dữ liệu public có giấy phép/nguồn phù hợp và spec được pin. Chỉ đọc dữ liệu.

### Yêu cầu

Parse snapshot/incrementals; validate sequencing, tick/quantity semantics; giữ trạng thái valid/rebuilding/stale; query top-of-book và replay deterministic.

Nêu rõ protocol-specific fault scenarios; bổ sung synthetic fixture khi public data không có overlap/gap semantics.
### Đầu ra phải nộp

Data contract, provenance/license, code, fixtures biên, output và tests.

### Tình huống bắt buộc

Gap, duplicate, overlap, zero size, malformed payload, truncated input, giới hạn snapshot depth.

### Tiêu chí nghiệm thu

Book không trusted sau gap; values không mất precision; same input+config cho cùng output; gaps được report chứ không che.

Có validity transition, rebuild recovery, finite-depth limit và positive snapshot evidence.
### Ngoài phạm vi

Không order execution, không alpha, không khẳng định queue position thật từ L2.

Keywords: market data snapshot replay gap recovery.

## PJ-L2-01 — Payment-to-ledger-to-bank reconciliation

Level: L2. Tiên quyết: [[115 - Reconciliation Settlement and Treasury]]. Bài nối: PR-L2-01, PR-L2-03.

### Phạm vi và dữ liệu

Nâng PJ-L1-01 hoặc PJ-L1-02 thành workflow ba nguồn: local operation/journal, provider simulator và bank statement synthetic. Một currency; có batching.

### Yêu cầu

Xây durable progress, provider lookup, import idempotency, match/break classification và resolution audit. Tự chọn local architecture nhưng mô tả transaction/authority boundaries.

Nêu rõ capability tối thiểu của predecessor path; component thiếu là scope mới; fault matrix chỉ gồm boundary local/external đã xác định.
### Đầu ra phải nộp

Code, schemas, fault matrix, bank/provider fixtures, reconciliation report, runbook và source register.

### Tình huống bắt buộc

Crash tại mỗi boundary local/external; batch fees/refunds; duplicate file; corrected statement; delayed booking; ambiguous candidates.

### Tiêu chí nghiệm thu

Không double business effect; không mất unresolved operations; mỗi adjustment có evidence; independent source comparison không chỉ tổng local.

Có independent source fixtures, positive settlement/reconciliation và quan sát before/after cho unresolved/adjustments.
### Ngoài phạm vi

Không xử lý tiền/PII thật; không ép live provider integration; không hứa exactly-once transport.

Keywords: financial workflow crash recovery reconciliation.

## PJ-L2-02 — HFT research lab có thể bác bỏ giả thuyết

Level: L2. Tiên quyết: [[119 - HFT Research and Performance Evidence]]. Bài nối: PJ-L1-03, PR-L2-02.

### Phạm vi và dữ liệu

Dùng dữ liệu public được phép hoặc synthetic ghi rõ; chọn một instrument/rule; có baseline không giao dịch hoặc một policy đơn giản đã chốt.

### Yêu cầu

Xây event-driven simulation và experiment log; khai báo costs, arrival/cancel delay, queue/fill assumptions, held-out protocol và sensitivity sweep.

### Đầu ra phải nộp

Code, raw data references, config/trial registry, full metrics/unknowns, reproducibility instructions và report.

### Tình huống bắt buộc

Data gaps, unavailable features, no trades, zero variance, optimistic vs conservative fill, delayed cancel và fee changes.

### Tiêu chí nghiệm thu

Pass theo correctness/rigor, không theo positive PnL; mọi observed/modeled quantities phân biệt; không annualize thiếu assumptions; report mọi trial đã thử, kể cả failed/abandoned/unfavorable; ghi rõ selection decisions và held-out access.

### Ngoài phạm vi

Không live trading, không dùng test set để tune rồi gọi unseen; không hứa alpha.

Keywords: event driven backtest fill model selection bias.

## PJ-L2-03 — Loan servicing và credit-data audit

Level: L2. Tiên quyết: [[117 - Lending Credit and Model Risk]]. Bài nối: PR-L2-04, PR-L2-05.

### Phạm vi và dữ liệu

Một loan product synthetic: fixed periodic rate, không tax/fees, currency VND; contract day count/rounding/repayment allocation do học viên đóng băng trước làm.

### Yêu cầu

Origination record, approval/disbursement tách riêng, schedule, partial/late payments, reversals và closure; dữ liệu decision có availability time và version.

Tách deliverable loan servicing và credit-data audit; nêu loan schedule/contract và observation/outcome cutoff cho label maturity.
### Đầu ra phải nộp

Implementation, accounting map, schedule fixtures, loan histories, cohort definitions và model/data risk memo.

### Tình huống bắt buộc

Payment duplicate/reversed, disbursement unknown, late corrected input, insufficient label maturity, zero-rate loan.

### Tiêu chí nghiệm thu

Principal/interest/overdue semantics rõ; không leakage; histories recover được; không gọi formula EL hoặc annuity thành compliance.

Có expected outcome cho duplicate payment/reversal, disbursement unknown, late correction, immature label và zero-rate.
### Ngoài phạm vi

Không chấm điểm người thật, không ra quyết định tín dụng thật, không collections thật.

Keywords: loan servicing point in time credit data.

## PJ-L3-01 — Financial workflow migration và incident recovery

Level: L3. Tiên quyết: [[113 - Ledger Design and Invariants]]. Bài nối: PR-L3-05, PJ-L2-01 hoặc PJ-L2-03.

### Phạm vi và dữ liệu

Dùng project L2 đã làm; đổi một hợp đồng dữ liệu có nghĩa như currency/scale hoặc provider identity; giữ compatibility cho lịch sử.

### Yêu cầu

Lập migration/cutover/rollback plan rồi thử trên dữ liệu synthetic có pending operations. Xây fault scenarios thể hiện authority chuyển giữa versions.

Định nghĩa compatibility/cutover window và nơi version authoritative; tách rollback trước/sau khi v2 writes.
### Đầu ra phải nộp

Before/after schemas+data, code migration, invariant/history comparison, rollback results và incident runbook.

### Tình huống bắt buộc

Crash giữa backfill/cutover, duplicate request từ client cũ, config drift, partial export, stale worker còn ghi.

### Tiêu chí nghiệm thu

Không mất lineage/units; không double-authority; rollback không mở lỗi tài chính; phân biệt recovery mục tiêu và thời gian thật đã đo.

Có ca trước/sau cutover, stale-worker effect, và nêu khi rollback bị từ chối hoặc cần forward recovery.
### Ngoài phạm vi

Không thao tác database thật của người dùng; không cần active-active nếu không có scope justification.

Keywords: financial migration fencing recovery evidence.

## PJ-L3-02 — Latency và OMS risk laboratory

Level: L3. Tiên quyết: [[119 - HFT Research and Performance Evidence]]. Bài nối: PR-L3-01, PR-L3-02.

### Phạm vi và dữ liệu

Mở rộng replayer/simulator tự làm, instrument/rule pinned; laptop hoặc máy hiện có được mô tả thật, không yêu cầu NIC chuyên dụng.

### Yêu cầu

Kết nối feed→book→decision giả lập→pre-trade risk→OMS simulator; đo per-stage và end-to-end; so hai hypotheses tối ưu có baseline.

Thêm frozen risk policy, legitimate accept/reject, stale-feed, cancel/fill; nêu replayer/OMS capabilities.
### Đầu ra phải nộp

Code, workloads, clocks, raw distributions, error/drop counts, resource setup, equivalence tests và kết luận.

### Tình huống bắt buộc

Bursts, queue overload, stale feed, cancel/fill races, allocator/logging pressure và load-generator saturation.

### Tiêu chí nghiệm thu

Correctness không giảm; p99 không cộng ngây thơ; hardware/network parts chưa đo phải ghi chưa đo; không so số giữa boundary khác nhau.

Semantic equivalence phải dựa trên expected observations độc lập, không chỉ so baseline; performance đo trên workload riêng.
### Ngoài phạm vi

Không gửi orders thật; không đặt ngưỡng latency universal; không dùng existing engine output như performance của code bạn chưa viết.

Keywords: tick to trade measurement OMS risk tail latency.

## PJ-L4-01 — Decision packet sản phẩm fintech có AI

Level: L4. Tiên quyết: [[124 - Product Discovery and Build Buy Decisions]]. Bài nối: PR-L4-01, PR-L4-02.

### Phạm vi và dữ liệu

Chọn một pain: reconciliation analyst, credit-data quality hoặc trading incident triage. Chưa có bằng chứng khách hàng thì mọi demand/pricing là hypothesis.

### Yêu cầu

Nghiên cứu actors/competition từ nguồn gốc; định nghĩa AI role và deterministic authority; so build/buy/partner; economics, data permissions và pilot kill criteria.

Với proposal-only, nộp failure walkthrough, authority/decision matrix, evidence, containment, owner và stop condition; tách proposed safeguards khỏi observed experiment.
### Đầu ra phải nộp

Problem memo, primary-source register, architecture/data/control maps, cost model, risk/obligation ownership và phased pilot brief.

### Tình huống bắt buộc

Data không sẵn/không được phép dùng, model abstains, hallucinated reference, partner outage, false auto-resolution và customer harm.

### Tiêu chí nghiệm thu

Không bịa interviews/quotes; không cho LLM authority tiền; tách observed/derived/assumed; quyết định hold được chấp nhận nếu có căn cứ.

Nêu rõ money vs credit/incident decision authority; không đòi runtime logs khi chỉ nộp proposal.
### Ngoài phạm vi

Chỉ đề xuất/thiết kế và thử nghiệm nhỏ tự chọn; không cần dựng SaaS hay gọi khách hàng thay người học.

Keywords: AI fintech product discovery authority boundary.

## PJ-L4-02 — Market-entry và operating-model review

Level: L4. Tiên quyết: [[123 - Vietnam and Global Regulatory Reading Map]]. Bài nối: PR-L4-03, PR-L4-04, PR-L4-05.

### Phạm vi và dữ liệu

Một sản phẩm giả định phục vụ merchant Việt Nam và cân nhắc mở rộng ra một jurisdiction do học viên chọn; không có license giả định sẵn.

### Yêu cầu

Xác định regulated activity/legal entities, money/data flows, source-of-law hierarchy, partner responsibilities, economics và exit. Đối chiếu nguồn từng jurisdiction hoặc giữ unknown.

Chốt activity/entity/jurisdiction/as-of date; chấm minimum scenario categories, non-applicable cần lý do; mỗi go/hold/no-go có evidence/owner.
### Đầu ra phải nộp

Decision memo, obligation/source/control matrix, amended-status notes, due-diligence questions và go/hold/no-go rationale.

### Tình huống bắt buộc

Partner license không bao scope, outdated legal doc, future-effective amendment, prohibited data usage, cross-border dependency hoặc không có settlement visibility.

### Tiêu chí nghiệm thu

Không kết luận legal compliance khi chưa đủ; không tự điền số luật/giấy phép; plan có owner/evidence và đề nghị review chuyên môn.

Không biến unknown legal applicability thành compliance verdict.
### Ngoài phạm vi

Không cung ứng dịch vụ tài chính thật; không trả lời thay luật sư; không xin credentials.

Keywords: regulatory perimeter operating model partner due diligence.

## Nhịp thực hiện theo loại project

1. Trước khi làm, chốt contract/assumptions, loại evidence và tiêu chí pass; với project phân tích/đề xuất, chốt câu hỏi quyết định và điều kiện bác.
2. Tự chuẩn bị fixtures/scenarios đủ để phân biệt đúng/sai, gồm một positive control và các failure bắt buộc; ghi kết quả trước khi sửa implementation.
3. Với project yêu cầu code: implement phần hẹp, chạy và lưu output thực. Với project L0 hoặc L4 cho phép proposal: dùng spreadsheet/document, scenario walkthrough hoặc decision record tái kiểm được; không tạo runtime logs giả.
4. Thử failure/recovery theo brief, report cả failed/unknown/not-applicable; không chỉ report happy path.
5. Nộp review; chỉ mở rộng khi invariant và evidence của phần hiện tại đủ.

Không có kiến trúc mẫu hoặc pseudocode lời giải trong brief. Reviewer đánh giá vì sao thiết kế đúng trong scope; không bắt bạn khớp một implementation bí mật. Điểm vào [[100 - Fintech and HFT Learning Path]].
