---
title: 136 - Systems and Econometrics Project Briefs
tags: [learning/projects, assessment/problem-only]
aliases: []
created: 2026-10-17
updated: 2026-12-28
status: review
levels: [L1, L2, L3]
---

# Systems and Econometrics Project Briefs

32 đề bổ sung: 11 concurrency, 9 systems/performance, 8 econometrics, 4 venue core. Reuse nền học từ [[100 - Fintech and HFT Learning Path]] và [[142 - my-os Knowledge Integration]]. Đây là artifacts riêng, không đổi tên các capstones hiện có; hypotheses, synthetic processes và evidence phải được learner khai báo rõ.

Mọi đề dùng [[90 - Practice and Projects/133 - Submission and Assessment Rubric|rubric]]. Placeholder không là bài làm hoàn chỉnh; learner tự tạo source/tests và báo evidence thật. Không yêu cầu live account, tiền thật, credentials hoặc PII.

Quy ước nộp bài: các đề yêu cầu hành vi thực thi phải nộp source tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check hoặc diagnostic được nêu trong brief dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy, không thay bằng chứng chạy bắt buộc. Không nhận legacy code.

Trước khi chạy, đóng băng input contract, fixture, expected observation hoặc falsifier; ghi mọi failure bắt buộc là pass/fail/unknown/not-applicable kèm lý do. Với concurrency, phân biệt bounded supervisor response với actual termination của worker/task, nêu workload finite/cooperative, panic policy và phần chưa kết thúc sau timeout; không giả định dừng được công việc blocked vô hạn ngoài runtime/fault model đã chọn. Ghi rõ fault model process crash so với power loss.

Tám đề econometrics dùng bài đọc imported-unverified từ `external/my-os`; phải tự kiểm tra giả định thống kê với nguồn sơ cấp hoặc giáo trình đã xác minh trước khi dùng làm nền; có thể dùng các bài nền 107, 204 và 208 để remediation, không tạo project bắt buộc mới. Đề econometrics phải nêu estimand, reference truth hoặc lý do không identified, metric so sánh và cho phép kết quả neutral/failed-fit.

## PJ-L1-04 — Thread lifecycle và shutdown

Level: L1. Tiên quyết: [[10 - Foundations/02 - Rust for HFT]] ; không có project bắt buộc.

Bối cảnh và input: Một chương trình batch offline nhận danh sách công việc độc lập, số worker và yêu cầu dừng do fixture phát ra. Công việc có ID, kết quả thành công/lỗi/panic và thời điểm bắt đầu/kết thúc theo clock của chương trình; không có side effect tài chính. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây chương trình quản lý tạo worker, nhận kết quả và kết thúc có giới hạn. Chốt contract khi chưa bắt đầu, đang chạy, worker thất bại và người dùng yêu cầu dừng; phân biệt accepted, started, completed, canceled. Không yêu cầu thread-per-job hoặc thiết kế thread pool cụ thể. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Dừng trước khi tạo worker, giữa lúc worker chạy, worker panic trước khi gửi kết quả, receiver đóng và yêu cầu dừng lặp lại.

Tiêu chí nghiệm thu: Mọi worker đã tạo phải có kết quả kết thúc quan sát được; chương trình không báo complete khi còn công việc chưa biết trạng thái. Nộp lifecycle trace, resource ownership map và lệnh tái hiện từng scenario.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Thread lifecycle và shutdown; concurrency; contract invariants failure recovery reproducibility.

## PJ-L1-05 — Shared-state consistency laboratory

Level: L1. Tiên quyết: [[10 - Foundations/02 - Rust for HFT]] ; project PJ-L1-04.

Bối cảnh và input: Một kho inventory synthetic trong bộ nhớ có item ID, số lượng nguyên không âm và operation ID. Các worker đồng thời reserve, release và query; tổng trạng thái phải đối chiếu được với lịch sử accepted operations. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Tự chốt atomicity của reserve nhiều item, quy tắc duplicate ID và snapshot query. Viết library cùng CLI scenario runner; giải thích ai sở hữu dữ liệu và ai có quyền sửa. So sánh ít nhất hai cách tổ chức ownership ở mức thiết kế, không bắt phải implement cả hai. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Hai reserve cùng phần tồn cuối, release trùng, payload khác cùng ID, worker lỗi giữa một operation nhiều item và snapshot trong lúc update.

Tiêu chí nghiệm thu: Không âm inventory hoặc partial effect trái contract. Replay lịch sử accepted operations khớp trạng thái cuối; có tests phân biệt lost update với input hợp lệ, kèm giới hạn của locking/snapshot mà bạn chọn.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Shared-state consistency laboratory; concurrency; contract invariants failure recovery reproducibility.

## PJ-L1-06 — Ownership transfer và Send Sync

Level: L1. Tiên quyết: [[10 - Foundations/02 - Rust for HFT]] ; project PJ-L1-04.

Bối cảnh và input: Một pipeline xử lý tài liệu giả lập có producer, processor và reporter. Payload gồm ID và bytes có thể lớn; dữ liệu không cần chia sẻ mutable giữa mọi stage. Không có yêu cầu tối ưu tốc độ trước correctness. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Định nghĩa contract chuyển quyền sở hữu và công bố kết quả giữa các stage. Viết consumer độc lập sử dụng library; ghi lại một trường hợp compiler từ chối thiết kế ban đầu và cách bạn sửa theo ý nghĩa dữ liệu, không chỉ thêm clone hoặc Arc. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Reporter kết thúc sớm, producer lỗi, tài liệu rỗng, payload còn được tham chiếu khi muốn chuyển sang thread và channel bị đóng.

Tiêu chí nghiệm thu: Giải thích Send khác Sync và vì sao từng shared value hợp lệ. Nộp compile-fail/repaired evidence tự tạo và runtime cleanup evidence; compiler chấp nhận không tự chứng minh toàn bộ lifecycle đúng.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Ownership transfer và Send Sync; concurrency; contract invariants failure recovery reproducibility.

## PJ-L1-07 — Bounded channels và overload

Level: L1. Tiên quyết: [[20 - Deep Dives/24 - Queues, Ring Buffers, and Backpressure]] ; project PJ-L1-04.

Bối cảnh và input: Một batch dispatcher synthetic nhận job ID theo các burst được khai báo. Queue capacity, producer count, consumer delay và stop signals nằm trong input config; mỗi job không có tác động ngoài process. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Tạo bounded message-passing pipeline và chốt rõ admission policy khi full, consumer chết hoặc shutdown. Theo dõi attempted/accepted/rejected/completed/canceled, queue occupancy và outstanding work; định nghĩa denominator thay vì chỉ báo throughput. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Consumer chậm hơn producer, receiver drop khi full, shutdown trong lúc producer block, duplicate stop và burst vượt capacity.

Tiêu chí nghiệm thu: Các counters đối soát theo contract, không âm thầm bỏ accepted job. Có evidence memory/work không tăng vô hạn và thời điểm producer được giải phóng khi shutdown; không gọi dropped work là completed.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Bounded channels và overload; concurrency; contract invariants failure recovery reproducibility.

## PJ-L1-08 — Lock ordering và deadlock recovery

Level: L1. Tiên quyết: [[10 - Foundations/02 - Rust for HFT]] ; project PJ-L1-05.

Bối cảnh và input: Một thư viện chuyển inventory giữa hai kho synthetic, có operation ID và queries; fixture điều khiển nhiều request với thứ tự source/destination đảo nhau. Không dùng tài sản hoặc tài khoản thật. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Chốt consistency của chuyển nhiều kho và policy khi không thể lấy quyền sửa. Viết concurrency scenario runner cùng ownership/lock-order reasoning; chọn thiết kế giữ correctness mà không bắt một loại primitive cụ thể. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Transfer A→B và B→A đồng thời, self-transfer, worker thất bại lúc giữ resource, timeout trong lúc chờ và request retry sau unknown.

Tiêu chí nghiệm thu: Không vòng chờ trong phạm vi model đã nêu; timeout không biến unknown thành failure chắc chắn. Nộp bounded execution evidence, invariant conservation và giải thích trường hợp vượt ngoài proof/model của bạn.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Lock ordering và deadlock recovery; concurrency; contract invariants failure recovery reproducibility.

## PJ-L1-09 — Fixed worker pool

Level: L1. Tiên quyết: [[10 - Foundations/02 - Rust for HFT]] ; project PJ-L1-04, PJ-L1-07.

Bối cảnh và input: Một library xử lý batch job synthetic với worker limit và admission limit do config. Job có thể thành công, trả lỗi hoặc panic; client cần biết accepted hay rejected và kết quả cuối. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây worker pool có submit, query/result collection và drain/cancel contract do bạn mô tả. Tách lỗi từng job khỏi lỗi supervisor; định nghĩa task nào có thể bị hủy an toàn và trách nhiệm cleanup. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Queue full, panic worker, submit trong shutdown, cancel trước/sau start và receiver kết quả đã biến mất.

Tiêu chí nghiệm thu: Concurrency không vượt giới hạn; accepted work được accounting đầy đủ khi kết thúc. Nộp API contract, tests state transitions, trace cho panic/shutdown và resource leak checks có phạm vi rõ.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Fixed worker pool; concurrency; contract invariants failure recovery reproducibility.

## PJ-L2-04 — Atomic publication và initialization

Level: L2. Tiên quyết: [[10 - Foundations/02 - Rust for HFT]], [[20 - Deep Dives/23 - Seqlocks Deep Dive]] ; project PJ-L1-06.

Bối cảnh và input: Một object cấu hình immutable được khởi tạo từ input synthetic trong khi nhiều readers chờ sử dụng. Initialization có thể lỗi; payload có nhiều fields và resource cleanup quan sát được. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Chốt publish, failure, retry và destruction contract; viết safe baseline trước khi xem xét atomics. Nếu thử atomic design, nêu mọi access/lifetime assumption và chứng minh quan hệ cần có; không coi stress-pass là memory-model proof. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Initializer fail sau khi tạo một resource, readers tới trước publication, concurrent initialization attempts, reset hoặc destruction khi reader còn sống.

Tiêu chí nghiệm thu: Không reader thấy partial initialized payload hoặc dùng resource hết lifetime. Có failure accounting, repeated initialization tests và lý do safe/unsafe của thiết kế; không bắt tối thiểu hóa memory ordering như mục tiêu duy nhất.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Atomic publication và initialization; concurrency; contract invariants failure recovery reproducibility.

## PJ-L2-05 — Memory-ordering model exploration

Level: L2. Tiên quyết: [[20 - Deep Dives/23 - Seqlocks Deep Dive]] ; project PJ-L2-04.

Bối cảnh và input: Chọn một publication/handshake contract nhỏ từ bài trước, khai báo số actors, operations và trạng thái đầu/cuối. Model có bounds rõ; dùng công cụ phù hợp hoặc một exploration model do learner chứng minh phạm vi. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Viết invariant, liệt kê executions có thể phân biệt và khảo sát một thay đổi synchronization có chủ ý. Nộp counterexample hoặc bounded result, phiên bản tool/model và mapping từ model tới Rust implementation. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Spurious failure nếu primitive cho phép, reader chạy trước writer, nhiều vòng reuse state và destruction ngoài model.

Tiêu chí nghiệm thu: Phân biệt model exploration, runtime stress và language-level soundness. Không báo proof toàn cục từ bound nhỏ; chỉ ra assumption nào làm counterexample xuất hiện hoặc biến mất và regression giữ invariant đó. Với model-check, nộp counterexample hoặc bounded result, phiên bản tool/model và mapping model sang implementation; không bắt buộc model checker cụ thể.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Memory-ordering model exploration; concurrency; contract invariants failure recovery reproducibility.

## PJ-L2-06 — SPSC handoff ownership laboratory

Level: L2. Tiên quyết: [[20 - Deep Dives/24 - Queues, Ring Buffers, and Backpressure]] ; project PJ-L1-06, PJ-L1-07.

Bối cảnh và input: Một producer và một consumer trao payload synthetic có sequence ID và drop counter. Capacity hữu hạn, vòng đời payload có thể quan sát, input gồm empty/full/wrap và early shutdown. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Tự chốt queue ownership, admission, FIFO và disconnect contract. Viết một implementation safe baseline; specialization chỉ khi có correctness evidence. Không dùng legacy ring code làm bài nộp và không tự gọi SPSC là MPSC. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Capacity boundary, wrap nhiều lần, producer kết thúc khi còn items, consumer kết thúc sớm và payload destructor sau lỗi.

Tiêu chí nghiệm thu: Accepted payload được nhận đúng thứ tự không nhân đôi; rejected payload ownership rõ; mọi payload được drop đúng số lần. Kết quả benchmark nếu có phải nêu failures/drop denominator riêng. Tách delivered, canceled/discarded và outstanding; áp exactly-once FIFO trong delivery scope đã công bố và kiểm kê ownership/drop cho mọi nhánh disconnect.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: SPSC handoff ownership laboratory; concurrency; contract invariants failure recovery reproducibility.

## PJ-L2-07 — Concurrent collection và reclamation

Level: L2. Tiên quyết: [[20 - Deep Dives/23 - Seqlocks Deep Dive]] ; project PJ-L1-05, PJ-L2-04.

Bối cảnh và input: Một catalog in-memory synthetic có add/update/remove/query và readers giữ kết quả trong một khoảng thời gian. Keys/values và operation histories do fixture tạo; không bắt buộc linked list hoặc lock-free. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Thiết kế contract snapshot/reference validity khi xóa hoặc thay value. Chọn safe implementation trước; giải thích identity, reclamation và ai chịu chi phí giữ version cũ. Viết consumer dùng kết quả sau các updates. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Remove trong lúc reader còn kết quả, same-key reinsert, concurrent remove, iterator trong lúc mutation và shutdown.

Tiêu chí nghiệm thu: Không dangling reference hoặc double drop; query semantics kiểm được và lifetime được giải thích. Nộp race scenarios, resource accounting và limitations; unsafe không có safety contract là không đạt.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Concurrent collection và reclamation; concurrency; contract invariants failure recovery reproducibility.

## PJ-L2-08 — Async cancellation và task lifecycle

Level: L2. Tiên quyết: [[20 - Deep Dives/184 - Rust Async Tasks Futures and Pin]] ; project PJ-L1-04, PJ-L1-07.

Bối cảnh và input: Một async batch processor offline gọi synthetic provider có delayed ACK và operation IDs. Work có điểm accepted/started/effect committed/result delivered; fixture điều khiển cancellation và blocking workload. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Chốt task ownership, admission, timeout, cancellation và graceful shutdown. Giải thích Future polling/waking, drop future so với abort spawned task, Send qua await và Pin/Unpin ở phạm vi thực sự dùng. Không yêu cầu tự viết executor. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Cancel trước start, sau side effect trước response, supervisor drop, task panic, blocking work kéo dài và shutdown timeout.

Tiêu chí nghiệm thu: Không suy rollback từ timeout/abort. Accepted work có kết quả terminal hoặc unknown được ghi rõ và đối soát được; tasks/resources kết thúc theo contract. Nộp failure trace và tests, không dùng sleep-only happy path làm bằng chứng cancellation.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Async cancellation và task lifecycle; concurrency; contract invariants failure recovery reproducibility.

## PJ-L2-09 — Market-data capture storage archive

Level: L2. Tiên quyết: [[30 - Data and Research/41 - Data Collection and Storage]], [[30 - Data and Research/44 - Data Quality and Lineage]] ; project PJ-L1-03.

Bối cảnh và input: Synthetic packet/event stream có instrument, sequence, receive timestamp và payload bytes; schema/version/segment identity rõ. Dữ liệu có gaps/reconnects; cần lưu raw evidence để replayer khác dùng. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây archive writer/reader và manifest provenance, schema evolution/retention contract. Phân biệt received, buffered, durable và indexed. Cho phép learner chọn storage nhưng cần chứng minh dữ liệu được khôi phục sau process restart. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Crash trong segment, duplicate segment import, schema lạ, disk full, partial final record và clock jump.

Tiêu chí nghiệm thu: Reader không silently trust truncated/corrupt input; raw provenance truy được về fixture, accepted durable records không mất hoặc nhân đôi. Đây là capture/storage artifact, không lặp order-book logic PJ-L1-03. Định nghĩa record/segment identity và durable accept boundary; phân biệt process crash với power loss và nêu rõ scope bảo đảm tương ứng.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Market-data capture storage archive; systems; contract invariants failure recovery reproducibility.

## PJ-L2-10 — Session protocol peer emulator

Level: L2. Tiên quyết: [[20 - Deep Dives/27 - Exchange Protocols and Connectivity]] ; project PJ-L1-03.

Bối cảnh và input: Protocol synthetic gồm logon/logout, heartbeat, sequenced application message, ACK/reject và sequence-reset request. Learner viết pinned wire/schema contract với framing, sequence scope, reconnect/reset và validity rules trước implementation. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây peer emulator và client library chạy localhost hoặc deterministic transport. Nêu session state, resend/duplicate semantics và authority khi reconnect; không gọi implementation FIX-compliant nếu chỉ mô phỏng subset. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Half frame, multiple frames per read, disconnect sau receive trước ACK, duplicate/out-of-order message, heartbeat timeout và reset từ sai state.

Tiêu chí nghiệm thu: Same input history cho same application effects; reset không xóa business state tùy tiện. Nộp protocol spec, traces và conformance/error cases; không cần exchange connectivity hoặc credentials. Định nghĩa logical event/ACK/reset history và expected application effects độc lập với byte chunking; reset không xóa business state nếu contract chưa cho phép.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Session protocol peer emulator; systems; contract invariants failure recovery reproducibility.

## PJ-L2-11 — Multi-consumer event sequencing

Level: L2. Tiên quyết: [[20 - Deep Dives/39 - LMAX Disruptor Deep Dive]] ; project PJ-L2-06.

Bối cảnh và input: Synthetic event log có monotonically ordered IDs và các consumers validation, persistence, analytics; dependencies giữa consumer stages nằm trong config và phải được khai báo không cycle. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây event sequencing processor với bounded retention và lag visibility. Chốt lúc nào producer có thể reuse slot, lúc nào consumer được thấy event và policy khi một consumer fail hoặc tụt lại. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Slow consumer, dependent stage chạy trước prerequisite, consumer restart, invalid dependency graph, overload và shutdown còn backlog.

Tiêu chí nghiệm thu: Không overwrite event còn được consumer bắt buộc dùng; dependencies đúng order và accepted events đối soát được. Nộp graph contract, lag/drop traces, recovery evidence; không lặp single SPSC handoff thành bài thứ hai. Chốt required/optional consumers, completion checkpoint và terminal outcomes; durable ACK phải gắn với fault model đã công bố.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Multi-consumer event sequencing; systems; contract invariants failure recovery reproducibility.

## PJ-L2-12 — Durable journal snapshot recovery

Level: L2. Tiên quyết: [[60 - Exchange Research/75 - State Management and Snapshotting]], [[60 - Exchange Research/77 - Deterministic Replay and Test Harness]] ; project PJ-L2-09.

Bối cảnh và input: Một state machine synthetic hữu hạn nhận command ID và deterministic effects; file journal/snapshot lưu version, ordering và recovery boundary do learner chốt. Không cần venue hay money state. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây durable append/recovery và snapshot handoff; định nghĩa ACK durability, checksum/version handling và truncated-tail policy. Chứng minh replay từ đầu tương đương recovery từ snapshot theo contract. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Torn/truncated write, corrupted interior record, snapshot/journal không cùng generation, duplicate command và storage error trước/sau ACK.

Tiêu chí nghiệm thu: Không ACK durable rồi mất effect trong fault model đã chốt; corruption không bị bỏ qua như record hợp lệ. Nộp fault injection histories, replay equivalence và giới hạn fsync/filesystem assumptions; không claim arbitrary power-loss proof. Fixture history phải neo theo từng ACK/snapshot boundary; recovered state được khai báo độc lập trước replay; không gọi crash process là mất điện.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Durable journal snapshot recovery; systems; contract invariants failure recovery reproducibility.

## PJ-L2-13 — Operator control plane simulator

Level: L2. Tiên quyết: [[40 - Ops and Frontend/51 - Operator UI and Control Plane]], [[40 - Ops and Frontend/54 - UX for Trading and Operations]] ; project PJ-L1-03.

Bối cảnh và input: Một trading-runtime simulator xuất status/health và nhận pause, kill, reset, re-enable. Actors synthetic có quyền khác nhau; UI/CLI phải phân biệt desired state, observed state và unknown. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây operator interface cùng authorization/audit contract. Chốt command identity, stale status và confirmation cho thao tác nguy hiểm; hệ thống không gửi lệnh thật. UI tối giản được nếu failure semantics đúng. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Lost command response, stale health view, duplicate kill, unauthorized re-enable, process restart và competing operators.

Tiêu chí nghiệm thu: Không hiển thị safe/disabled chắc chắn chỉ vì request đã gửi; mọi thay đổi authority có audit và correlation. Nộp interaction evidence, accessibility basics của surface bạn chọn và failure decision log. Nộp permission/state matrix, authorized và unauthorized command, quan sát authority transition; lệnh bị từ chối phải có zero effect và audit correlation.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Operator control plane simulator; systems; contract invariants failure recovery reproducibility.

## PJ-L2-14 — Clock timestamp error laboratory

Level: L2. Tiên quyết: [[10 - Foundations/18 - Time and Timestamp Semantics]], [[20 - Deep Dives/79 - Hardware Timestamping and PTP Deep Dive]] ; project PJ-L1-03.

Bối cảnh và input: Synthetic events có event-time, receive-time và monotonic processing boundaries; fixture có offset/drift/jump và timestamp thiếu. Có thể đo local process clock thật nhưng external clock errors vẫn là modeled. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây analyzer phân biệt latency, age và uncertainty. Chốt clock domains, conversions, completed-transfer denominator và policy khi timestamps không so trực tiếp được. Không bắt hardware NIC/PTP. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Wall-clock bước lùi, drift theo thời gian, mixed units, missing TX/RX timestamps, outliers và reset epoch.

Tiêu chí nghiệm thu: Không trừ trực tiếp clock không đồng bộ rồi gọi wire latency. Nộp raw timestamps, calibration assumptions/error budget và results với measured/modeled tách biệt; failures/unknown không bị loại để đẹp histogram.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Clock timestamp error laboratory; systems; contract invariants failure recovery reproducibility.

## PJ-L3-23 — Cache layout NUMA experimental study

Level: L3. Tiên quyết: [[20 - Deep Dives/84 - NUMA Memory and Compiler Deep Dive]] ; project PJ-L2-14.

Bối cảnh và input: Chọn hot operation synthetic có cùng semantics giữa hai implementations và workload seed/size/order rõ. Ghi actual CPU/memory/topology/compiler; máy không NUMA không phải lý do bịa local-versus-remote measurements. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Thiết kế controlled experiments cho locality/false sharing/layout hoặc allocation behavior. Tạo baseline, correctness equivalence và raw distributions; chọn hai hypotheses thật sự khác nhau, không thay business logic để nhanh. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Warm/cold cache, data vượt cache, scheduler interference, compiler elimination và load-generator saturation.

Tiêu chí nghiệm thu: Report environment/commands/raw data và uncertainty; giải thích counter-evidence. CPU pinning hoặc host tuning chỉ tự chọn khi hiểu và có quyền; không thay global machine configuration để hoàn thành bài.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Cache layout NUMA experimental study; systems; contract invariants failure recovery reproducibility.

## PJ-L3-24 — Transport equivalence burst-loss laboratory

Level: L3. Tiên quyết: [[20 - Deep Dives/68 - Kernel Bypass and CPU Isolation]], [[20 - Deep Dives/80 - RDMA InfiniBand and RoCE Deep Dive]] ; project PJ-L2-10, PJ-L2-14.

Bối cảnh và input: Một normalized synthetic stream truyền localhost ordinary sockets hoặc deterministic transport; payload/sequence/burst pattern giống nhau giữa variants. Optional NIC bypass/RDMA chỉ khi có thiết bị và permissions được mô tả. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây transport comparison harness với same semantic output và boundaries cố định. Chốt reliability/recovery, queue/admission và dropped-message accounting; không so throughput của reliable path với lossy path mà giấu khác biệt. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Burst vượt receiver capacity, loss/reorder, reconnect, buffer ownership reuse và timeout.

Tiêu chí nghiệm thu: Correctness/equivalence trước performance; completed/failed/drop counts rõ, error budget và workload parity. Software emulation không được ghi thành hardware performance; không yêu cầu mua NIC hoặc live feed.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Transport equivalence burst-loss laboratory; systems; contract invariants failure recovery reproducibility.

## PJ-L3-25 — Performance diagnostics investigation

Level: L3. Tiên quyết: [[20 - Deep Dives/83 - eBPF and Performance Engineering Deep Dive]] ; project PJ-L3-02.

Bối cảnh và input: Synthetic replayer hoặc chương trình bạn tự làm có symptom performance mô tả được, baseline và input tái hiện. Phải nêu clock/resource setup; profiling tools dùng theo khả năng môi trường, không bắt eBPF privileges. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Điều tra bằng hypothesis, measurements và một intervention để phân biệt causes. Nộp timeline từ symptom tới root cause, before/after equivalence và tác dụng phụ; không gom hàng chục optimization mà không attribution. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Profiler overhead, allocator pressure, blocking I/O, burst/backlog và sampling bias.

Tiêu chí nghiệm thu: Kết luận phải bám evidence và scope; absence of sample không chứng minh absence of cost. Nếu công cụ thiếu quyền, dùng diagnostics khác và ghi giới hạn, không disable security hoặc fabricate flamegraph.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Performance diagnostics investigation; systems; contract invariants failure recovery reproducibility.

## PJ-L2-15 — Regression estimand omitted-variable study

Level: L2. Tiên quyết: [[external/my-os/topics/econometrics/04 - Conditional Expectation and Projection]], [[external/my-os/topics/econometrics/05 - Least Squares Mechanics]] ; không có project bắt buộc.

Bối cảnh và input: Learner khai báo synthetic population với outcome, observed covariates và một latent driver; ghi estimand, units, sample-generation seed và mechanism trước khi fit. Không dùng dataset trading có license không rõ. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây experiment so population target với sample estimators khi observed information thay đổi. Nêu khi nào coefficient là projection/prediction, khi nào causal interpretation cần assumption thêm; báo uncertainty và trials đầy đủ. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Correlated regressors, omitted driver, near collinearity, nonlinear conditional mean và shift giữa train/evaluation.

Tiêu chí nghiệm thu: Không đánh giá bằng R² cao; nộp DGP, estimand/estimator mapping, reproducible results và failure explanation. Known synthetic truth là kiểm tra model trong scope, không suy causal truth của thị trường thật. Nêu estimand, reference truth và so sánh theo regime; nếu truth tồn tại trong DGP nhưng không identified từ observed data thì ghi rõ.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Regression estimand omitted-variable study; econometrics; contract invariants failure recovery reproducibility.

## PJ-L2-16 — Dependence-aware inference resampling

Level: L2. Tiên quyết: [[external/my-os/topics/econometrics/06 - Standard Errors and Clustering]], [[external/my-os/topics/econometrics/09 - Bootstrap and Resampling]] ; project PJ-L2-15.

Bối cảnh và input: Synthetic repeated samples có cluster/time-dependence mà learner định nghĩa rõ. Target scalar parameter, sampling unit và nominal interval level được chốt trước; seed/trial registry cho phép tái hiện toàn bộ repetitions. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: So inference/resampling assumptions tương phản bằng coverage/error behavior quan sát thực. Tự giải thích sampling unit, cluster/block choice và multiple-testing reporting nếu thử nhiều configurations. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Few clusters, unequal cluster size, dependence dài, zero variance, failed fit và lựa chọn configuration sau khi nhìn results.

Tiêu chí nghiệm thu: Coverage denominator gồm failures được báo riêng, uncertainty Monte Carlo có căn cứ; không chọn i.i.d. theo tiện lợi. Nộp raw repetition summary, method assumptions và kết luận không vượt synthetic process. Báo total attempted, successful interval-producing trials, số interval cover target và failures theo loại; tách conditional coverage với overall success-and-cover rate và gắn uncertainty với từng mẫu số.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Dependence-aware inference resampling; econometrics; contract invariants failure recovery reproducibility.

## PJ-L2-17 — Identification IV GMM study

Level: L2. Tiên quyết: [[external/my-os/topics/econometrics/11 - Instrumental Variables]], [[external/my-os/topics/econometrics/12 - GMM and Minimum Distance]] ; project PJ-L2-15.

Bối cảnh và input: Khai báo structural synthetic process có endogenous regressor, candidate instruments và moments. Learner chốt target/identifying assumptions, strength/validity scenarios trước estimation; không đưa empirical instruments giả. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây identification/estimation comparison có weak/invalid instrument cases và diagnostic limits. Phân biệt fitted numerical result với parameter identified; uncertainty và inconclusive outcomes là đầu ra hợp lệ. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Weak instrument, violated exclusion, rank deficiency, many candidate moments và optimization không converge.

Tiêu chí nghiệm thu: Không dùng significance/overidentification test làm proof mọi assumption đúng. Nộp moment/target map, simulation evidence, numerical failure log và phạm vi inference; không lẫn prediction score với identification. Phân biệt fitted numerical result với parameter identified; báo method scope/weights và giới hạn diễn giải, cho phép failed fit.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Identification IV GMM study; econometrics; contract invariants failure recovery reproducibility.

## PJ-L2-18 — Panel DiD event-study audit

Level: L2. Tiên quyết: [[external/my-os/topics/econometrics/13 - Panel Data]], [[external/my-os/topics/econometrics/14 - Difference in Differences]] ; project PJ-L2-15, PJ-L2-16.

Bối cảnh và input: Synthetic panel gồm unit/time, treatment timing và outcome generation khai báo trước. Có untreated/treated periods và cluster identity; learner đặt target effect và anticipation/spillover assumptions rõ. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây audit so estimates dưới assumptions khác nhau với event-study/placebo evidence. Tách data cleaning, specification selection và evaluation; không gọi parallel pretrends observed là chứng minh parallel counterfactual trends. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Staggered timing, heterogeneous effects, missing periods, anticipation và correlated errors.

Tiêu chí nghiệm thu: Báo estimand/weights hoặc giới hạn diễn giải của method, dependence-aware uncertainty và design sensitivity. Nộp DGP/data contract/code/report, không thay estimator sau xem results rồi gọi preregistered. Với limited/RDD, phân biệt selection với censoring; nêu support limitation và estimand; kết quả không identified phải được báo.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Panel DiD event-study audit; econometrics; contract invariants failure recovery reproducibility.

## PJ-L2-19 — Time-series forecast validation

Level: L2. Tiên quyết: [[external/my-os/topics/econometrics/15 - Time Series]] ; project PJ-L2-15.

Bối cảnh và input: Chọn synthetic time series với timestamps, availability times, forecasting horizon và declared process regimes. Training/selection/evaluation cutoffs được ghi trước; dữ liệu feature không có từ tương lai. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây temporal validation harness so baseline và ít nhất một model được giải thích. Nêu stationarity/cointegration assumptions nếu dùng, forecast target/metrics và update/refit policy. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Regime shift, missing timestamps, overlap horizons, look-ahead feature, zero variance và model failure.

Tiêu chí nghiệm thu: Test set không dùng để tune; naive baseline không bị bỏ, failures/unknown có denominator. Nộp forecast-vs-actual aligned records, trial log và error analysis; không suy predictive performance là tradable alpha. Ghi feature availability, target interval, label availability và forecast origin cho từng observation; split/refit boundary và preprocessing phải tôn trọng các mốc này.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Time-series forecast validation; econometrics; contract invariants failure recovery reproducibility.

## PJ-L2-20 — Factors shrinkage model-selection comparison

Level: L2. Tiên quyết: [[external/my-os/topics/econometrics/18 - Model Selection and Machine Learning]], [[external/my-os/topics/econometrics/20 - Multivariate Regression and Factor Models]], [[external/my-os/topics/econometrics/21 - Shrinkage and Model Averaging]] ; project PJ-L2-19.

Bối cảnh và input: High-dimensional synthetic panel có factors/noise và observed-feature availability rõ. Learner chốt metric, candidate families, tuning budget và temporal/cluster split trước experiments. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây comparison giữa baseline và factor/shrinkage/model-averaging variant do learner chọn. Fit transforms chỉ trong training scope, tách selection khỏi final evaluation và ghi mọi attempted configuration. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Features nhiều hơn samples, correlated noise, factor drift, leakage qua preprocessing và failed optimization.

Tiêu chí nghiệm thu: Không report best-of-many như unseen performance; nộp full trial registry, independent holdout evidence và sensitivity. So sánh cùng information set, không ép tất cả methods estimate cùng object khi assumptions khác. Ghi target window, label availability và refit cutoff cho từng prediction; panel dependence và overlapping horizon phải được kiểm soát khi chia fold.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Factors shrinkage model-selection comparison; econometrics; contract invariants failure recovery reproducibility.

## PJ-L2-21 — Matching semantics conformance engine

Level: L2. Tiên quyết: [[10 - Foundations/19 - Matching Engines, Queue Priority, and Order Amend Semantics]], [[20 - Deep Dives/32 - Order Book Engine Deep Dive]] ; project PJ-L0-02.

Bối cảnh và input: Synthetic single-instrument venue dùng integer price ticks/quantity lots; learner pin matching priority, supported order types/TIF, amend priority rules và identity/idempotency contract trước implementation. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Tự xây engine từ đề, conformance scenarios và deterministic event log. Hỗ trợ new/cancel/replace theo declared scope, reject invalid values và giải thích conservation/ordering invariants; không mở legacy source để làm mặc định. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Partial fill, equal-price arrivals, cancel unknown, replace crossing, duplicate command payload conflict và boundary quantities.

Tiêu chí nghiệm thu: Event history tái hiện được, price/quantity/order identities đúng, không overfill hoặc tạo quantity. Nộp contract, scenarios và invariants; exact venue priority được khai báo, không khẳng định mọi exchange FIFO. Chốt accounting boundary cho per-order/trade, arrival/tie-break, nghĩa quantity của amendment và execution-price convention; expected event/residual quantity độc lập với replay.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Matching semantics conformance engine; venue; contract invariants failure recovery reproducibility.

## PJ-L3-26 — Limited nonparametric RDD method comparison

Level: L3. Tiên quyết: [[external/my-os/topics/econometrics/16 - Nonparametrics, Quantiles, and RDD]], [[external/my-os/topics/econometrics/17 - Limited Dependent Variables]], [[external/my-os/topics/econometrics/23 - Nonparametric Density Estimation]] ; project PJ-L2-15, PJ-L2-16.

Bối cảnh và input: Chọn hai subquestions có DGP/estimands riêng: một limited/selected outcome và một local/nonparametric/RDD task. Inputs synthetic có censoring/selection hoặc running-variable support được ghi rõ. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây method comparison có assumptions, target differences và sensitivity. Không ép mọi method trả cùng estimand; mô tả khi output không so trực tiếp được và vì sao. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Separation/rare event, support boundary, bandwidth sensitivity, manipulation near cutoff hoặc unobserved selection.

Tiêu chí nghiệm thu: Báo numerical failures, uncertainty và scope; sensitivity không thành proof identification. Nộp subquestion-to-estimand map và reproducible report, không dùng fit score duy nhất làm nghiệm thu. Chốt cohort/comparison support, event-time reference và weight interpretation cho DiD; so sánh only estimand-compatible metrics.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Limited nonparametric RDD method comparison; econometrics; contract invariants failure recovery reproducibility.

## PJ-L3-27 — Bayesian inference predictive checks

Level: L3. Tiên quyết: [[external/my-os/topics/econometrics/22 - Bayesian Methods]] ; project PJ-L2-15, PJ-L2-16.

Bối cảnh và input: Synthetic estimation problem có likelihood, prior families và held-out prediction target do learner công bố. Phải tách prior choices có lý do khỏi posterior-driven adjustments. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây posterior/predictive analysis với prior sensitivity và diagnostics; method tính toán do learner chọn. Đối chiếu claim credible interval với confidence statement trong scope, không đồng nhất hai loại probability. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Weak data, conflicting prior, nonidentifiable parameters, computational nonconvergence và held-out mismatch.

Tiêu chí nghiệm thu: Không trình numerical sample như exact posterior nếu chưa chứng minh; report method/error/diagnostics và limitations. Nộp raw configuration/trials/predictive checks, không có requirement posterior đẹp hoặc profit. Tách computational diagnostics, posterior predictive checks và held-out prediction; định nghĩa estimand/prior sensitivity trước khi kết luận.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Bayesian inference predictive checks; econometrics; contract invariants failure recovery reproducibility.

## PJ-L3-28 — Margin collateral liquidation simulator

Level: L3. Tiên quyết: [[60 - Exchange Research/70 - Cross Margin and Shadow Risk Engine]], [[60 - Exchange Research/71 - Portfolio Margin SPAN and VaR]], [[60 - Exchange Research/73 - Liquidation Engine Deep Dive]] ; project PJ-L2-21.

Bối cảnh và input: Synthetic venue có accounts, collateral haircuts, positions/orders và mark inputs; learner khai báo eligibility/reservation/margin/liquidation/insurance/bad-debt rules với units và rounding trước code. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây lifecycle simulator cho admission, fills, collateral changes và liquidation. Tách available collateral, reserved exposure, equity và realized obligations; state transitions có authority/audit. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Price gap, stale marks, partial liquidation, cancel/fill race, insufficient collateral và insurance exhausted.

Tiêu chí nghiệm thu: Không double-release reservations hoặc bỏ liabilities; balances/positions đối soát qua events. Stress reports không tuyên bố mọi loss được ngăn; nộp assumptions/limits, synthetic traces và recovery scenarios. Công bố product, PnL/fee/collateral accounting và thứ tự liquidation event; expected opening/closing balances và vị trí insurance/bad debt độc lập với replay.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Margin collateral liquidation simulator; venue; contract invariants failure recovery reproducibility.

## PJ-L3-29 — Funding mark oracle simulator

Level: L3. Tiên quyết: [[60 - Exchange Research/69 - Funding Rates Deep Dive]], [[60 - Exchange Research/72 - Mark Price Oracle Deep Dive]] ; project PJ-L2-21, PJ-L2-14.

Bối cảnh và input: Synthetic multi-source price inputs có timestamps/quality flags và perpetual positions; learner chốt sampling, eligibility/staleness, mark/index/funding periods, units và missing-data policy. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây deterministic price/funding engine cùng accounting effects theo synthetic venue contract. Distinguish source observation, selected index, risk mark và settlement price; không giả rằng chúng phải giống nhau. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Outlier venue, divergent sources, clock skew, missing interval, cap boundary, position opened/closed giữa funding periods và duplicate settlement trigger.

Tiêu chí nghiệm thu: Funding effects đối soát và idempotent, stale inputs không được silently fresh. Nộp price lineage/period accounting/replay evidence; không khẳng định oracle manipulation-proof từ một smoothing rule. Chốt funding sign, period eligibility, rounding-residual treatment và duplicate settlement identity; expected funding effects độc lập với ledger.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Funding mark oracle simulator; venue; contract invariants failure recovery reproducibility.

## PJ-L3-30 — Venue settlement reconciliation ledger

Level: L3. Tiên quyết: [[60 - Exchange Research/76 - Settlement Layer Tradeoffs]], [[70 - Fintech Engineering/115 - Reconciliation Settlement and Treasury]] ; project PJ-L2-21, PJ-L2-12.

Bối cảnh và input: Synthetic trade events được chuẩn hóa thành obligations, fees, settlement batches và một independent settlement statement. Single-currency baseline, assets/positions ghi units rõ; không dùng chain/accounts thật. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây venue-side settlement journal và reconciliation process. Chốt acceptance/finality/correction, retry identity và break-resolution audit; phân biệt trade execution với settlement success. Nộp source code tự viết, input contract, commands/output thực cho các scenario bắt buộc và correction log; đề model-check/diagnostic dùng artifact tương ứng và ghi rõ phần chưa chạy. Dossier/tabletop chỉ bổ sung cho phần ngoài phạm vi chạy; không nhận legacy code là bài tự làm.

Tình huống lỗi: Lost ACK sau commit, duplicate batch, partial settlement, corrected statement, unknown outcome và replay sau restart.

Tiêu chí nghiệm thu: Không double-settle hoặc xóa unresolved obligation; independent statement đối chiếu không chỉ so hai views cùng nguồn. Nộp traces, break report, recovery evidence; không gọi simulator là production settlement system. Tạo statement expectations độc lập, obligation identity và quantity/currency accounting; đối chiếu opening/closing balance theo từng obligation.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Venue settlement reconciliation ledger; venue; contract invariants failure recovery reproducibility.
