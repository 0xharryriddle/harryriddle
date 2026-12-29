---
title: 137 - Rust Foundations to Advanced Project Briefs
tags: [learning/projects, assessment/problem-only]
aliases: []
created: 2026-10-17
updated: 2026-12-28
status: review
levels: [L1, L2, L3]
---

# Rust Foundations to Advanced Project Briefs

16 đề riêng từ vá nền tới library/specialty/capstone. Đọc [[109 - Rust Foundations to Systems Learning Path]]; foundation remediation mở ngay khi cần, không chờ hết HFT. 11 concurrency projects trong [[136 - Systems and Econometrics Project Briefs]] được reuse/cross-list, không đếm lại. Chọn safe/simple design đủ contract; không cần mọi capstone dùng unsafe/macros/async.

Mọi đề dùng [[90 - Practice and Projects/133 - Submission and Assessment Rubric|rubric]]. Placeholder không là bài làm hoàn chỉnh; learner tự tạo source/tests và báo evidence thật. Không yêu cầu live account, tiền thật, credentials hoặc PII.

Đây là các lab chọn theo gap, không phải danh sách bắt buộc làm tuần tự; nhưng phải tôn trọng prerequisite ghi trong catalog/slot. Bạn không cần làm các project không thuộc dependency chain; muốn thay prerequisite bằng artifact tương đương chỉ khi policy của đề cho phép và phải công bố evidence tương đương. Các bài học Rust có thể đọc trước để remediation.

## PJ-L1-10 — Owned collection editor

Level: L1. Tiên quyết: [[10 - Foundations/180 - Rust Ownership Borrowing and Lifetimes]] ; không có project bắt buộc.

Bối cảnh và input: Một collection editor offline quản lý entries synthetic gồm stable ID, label UTF-8 và tags. Input có create/update/remove/query/batch; learner tự chốt duplicate identity và ordering semantics trước implementation. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Viết library và một executable consumer. Nêu ai sở hữu entries, khi nào caller nhận borrowed view hoặc owned result, và cost assumptions. Không dùng clone/Arc tùy tiện chỉ để né borrow checker; copy có lý do vẫn hợp lệ. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Update khi đang giữ view, duplicate ID, remove/reinsert, empty input, Unicode text và invalid batch giữa chừng.

Tiêu chí nghiệm thu: Contract edit/query nhất quán, không lost/partial effect trái yêu cầu. Nộp tests boundaries, ownership map và một compiler-error→design correction có reasoning; thay yêu cầu thêm batch filter mà không rewrite mọi caller. Phân biệt compile-fail và runtime validation; borrowed view chỉ hợp lệ trong lifetime đã công bố; muốn giữ lâu hơn phải trả owned result; nộp compiler diagnostic thực cho ca bị chặn, không dùng unsafe để lách borrow checker.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Owned collection editor; rust-foundations; contract invariants failure recovery reproducibility.

## PJ-L1-11 — Borrowed text-analysis report

Level: L1. Tiên quyết: [[10 - Foundations/180 - Rust Ownership Borrowing and Lifetimes]] ; project PJ-L1-10.

Bối cảnh và input: Corpus text synthetic do learner tạo có empty records, UTF-8 đa byte và offsets theo đơn vị đã khai báo. Report cần liên hệ kết quả với source record; caller có thể giữ report khi owner dữ liệu thay đổi hoặc kết thúc. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Chốt report lifetime/ownership contract, implement analysis và independent consumer. Giải thích quan hệ input/result thay vì thêm lifetime annotations theo thử-sai; không bắt zero-copy mọi result. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Empty corpus, byte offset giữa codepoint, invalid range, input owner hết scope và buffer reuse.

Tiêu chí nghiệm thu: Không return dangling view hoặc panic từ input ngoài contract mà không báo rõ. Nộp positive/boundary cases và lý do khi nào chọn owned result; đổi consumer giữ report lâu hơn để kiểm transfer. Kiểm tra compile-time lifetime của report và runtime invalid-input cases riêng; không trả dangling view; consumer giữ report sau scope phải chuyển sang owned kết quả hợp lệ.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Borrowed text-analysis report; rust-foundations; contract invariants failure recovery reproducibility.

## PJ-L1-12 — Nonfinancial lifecycle simulator

Level: L1. Tiên quyết: [[10 - Foundations/181 - Rust Types Traits Generics and Errors]] ; project PJ-L1-10.

Bối cảnh và input: Quy trình sửa thiết bị synthetic có intake, assessment, work, ready, collected và canceled theo rule learner công bố; record IDs và command history là input. Không dùng trading lifecycle để tránh chép ví dụ HFT. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Chọn type/state representation và xây deterministic simulator. Chốt valid transitions, missing record, repeated command và errors; giải thích vì sao caller không thể tạo contradictory state qua public Interface. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Collect trước ready, cancel sau collected, duplicate command conflict, unknown item và crash-free replay từ history.

Tiêu chí nghiệm thu: Mọi transition có observable outcome hợp contract; invalid input không partial mutate. Nộp state/error reasoning và thêm một yêu cầu re-open có lịch sử để kiểm change impact, không đưa architecture mẫu.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Nonfinancial lifecycle simulator; rust-foundations; contract invariants failure recovery reproducibility.

## PJ-L1-13 — Validated configuration CLI

Level: L1. Tiên quyết: [[10 - Foundations/181 - Rust Types Traits Generics and Errors]] ; project PJ-L1-12.

Bối cảnh và input: Một offline tool nhận config file, environment không nhạy cảm và command-line overrides; learner chốt schema/precedence, defaults và units. Không đọc hoặc log credentials thật. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây parser/validator/diagnostics có recoverable error categories và usable command output. Tách syntactic parsing khỏi semantic validation, nêu error source/context/exit behavior cho consumer. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Malformed config, unknown option, missing field, conflicting overrides, invalid path và value ngoài phạm vi.

Tiêu chí nghiệm thu: Precedence deterministic; lỗi chỉ ra input/field và không panic thay validation. Nộp actual CLI transcripts, tests và thêm config version/field mà không phá silent precedence; không pin incidental wording.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Validated configuration CLI; rust-foundations; contract invariants failure recovery reproducibility.

## PJ-L1-14 — Buffered file-transformation utility

Level: L1. Tiên quyết: [[20 - Deep Dives/183 - Rust I O Parsing Testing and Debugging]] ; project PJ-L1-13.

Bối cảnh và input: Text/byte transformation offline theo format synthetic learner chốt; input/output paths khác nhau và output có thể tồn tại. Declared behavior cho invalid record/encoding, overwrite và partial failure. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây streaming tool giới hạn memory hợp input contract, library consumer và failure reporting. Chốt resource cleanup và output preservation khi lỗi; không ép whole-file allocation hoặc một pattern filesystem giả atomic toàn cầu. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Short read/write, truncated final record, malformed UTF-8 nếu format text, permission/disk error và output path conflict.

Tiêu chí nghiệm thu: Không silently truncate output cũ ngoài contract hoặc gọi partial write là success. Nộp fixtures/self-authored tests, observed partial-progress evidence và một requirement input lớn hơn memory budget; không cần đo disk hardware. Giới hạn filesystem ở fixture học tập; công bố policy cho cùng file identity kể cả alias; chứng minh partial-output/preservation bằng failure tests và memory budget trước khi đọc input lớn hơn budget.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Buffered file-transformation utility; rust-foundations; contract invariants failure recovery reproducibility.

## PJ-L2-22 — Reusable iterator transformation library

Level: L2. Tiên quyết: [[10 - Foundations/181 - Rust Types Traits Generics and Errors]] ; project PJ-L1-11, PJ-L1-14.

Bối cảnh và input: Hai consumers offline dùng chung transformation trên record stream với ownership/result requirements khác nhau. Inputs có empty/invalid/large sequences và consumer có thể dừng sớm. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Thiết kế public Interface dùng generics/associated types nơi có ý nghĩa, giữ concrete implementation details private. Định nghĩa lazy/eager, error propagation và cost/lifetime contract; không bắt viết Iterator implementation nếu abstraction khác hợp hơn. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Consumer early termination, error giữa stream, borrowed input lifetime và repeated iteration assumptions.

Tiêu chí nghiệm thu: Two consumers sử dụng Interface không import internals; behavior/errors/cost assumptions rõ. Nộp consumer examples tự viết, tests và change request thêm fallible transform; không tạo trait chỉ cho một wrapper pass-through.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Reusable iterator transformation library; rust-library; contract invariants failure recovery reproducibility.

## PJ-L2-23 — Extensible validation library

Level: L2. Tiên quyết: [[10 - Foundations/181 - Rust Types Traits Generics and Errors]], [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution]] ; project PJ-L2-22.

Bối cảnh và input: Hai offline consumers có rules/record schemas khác nhau: một xử lý batch file, một kiểm tương tác command. Learner chốt validation result, rule ordering và diagnostic paths; không có dynamic loading requirement. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây extensible library với explicit extension contract. So sánh static/dynamic dispatch và dyn compatibility theo consumer needs, implement phương án đơn giản đủ dùng; error behavior không lộ unrelated dependency internals. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Conflicting rules, unknown fields, rule failure, large invalid batch và consumer muốn aggregate hay fail-fast.

Tiêu chí nghiệm thu: Consumers độc lập thêm rule mà không sửa implementation core ngoài contract; no nondeterministic diagnostics. Nộp reasoning cho abstraction bạn không chọn và một backward-compatible hoặc deliberate-breaking change có caller evidence.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Extensible validation library; rust-library; contract invariants failure recovery reproducibility.

## PJ-L2-24 — Application-to-library extraction

Level: L2. Tiên quyết: [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution]] ; project PJ-L1-14.

Bối cảnh và input: Dùng một application tự viết ở chặng A; consumer mới có nhu cầu reuse behavior nhưng không muốn CLI/file layout cũ. Ghi behavior baseline và các assumptions gắn với application trước refactor. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Extract reusable Module và dựng consumer riêng; tự chọn module/crate/package arrangement theo dependencies, không theo số file. Nêu public Interface, visibility, ownership và error contracts; không tạo crate-per-layer mặc định. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm. PJ-L1-14 là prerequisite bắt buộc; được dùng application stage-A khác do bạn viết nếu có baseline và extraction scope tương đương đã công bố.

Tình huống lỗi: Consumer khác cách sở hữu input, dependency cycle xuất hiện, configuration thiếu và error cần context khác.

Tiêu chí nghiệm thu: Behavior baseline giữ nguyên trừ changes được công bố; consumer không import internals hoặc duplicate logic. Nộp dependency/ownership map, before-after evidence và lý do một extraction khác không cần thiết.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Application-to-library extraction; rust-library; contract invariants failure recovery reproducibility.

## PJ-L2-25 — Versioned public interface evolution

Level: L2. Tiên quyết: [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution]] ; project PJ-L2-24, PJ-L2-23.

Bối cảnh và input: Một library tự viết có hai consumers; change request bổ sung capability và thay một public contract learner chọn. Pin old/new supported behavior và compatibility policy; không publish crates hoặc release thật. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Lập migration packet, tìm affected callers và triển khai clean cutover trong workspace học tập. Chứng minh đổi Interface không bỏ error semantics/ownership obligations; không giữ aliases/deprecated paths chỉ để trốn migration. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Rename/move public item, error category change, glob import ambiguity và consumer dùng type inference khác.

Tiêu chí nghiệm thu: All intended consumers compile/run với new contract, old behavior nào bỏ có lý do; report SemVer/behavior limits. Nộp caller impact inventory và một regression cho consumer bug plausible, không chỉ assert source names.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Versioned public interface evolution; rust-library; contract invariants failure recovery reproducibility.

## PJ-L2-26 — Incremental framed codec

Level: L2. Tiên quyết: [[20 - Deep Dives/183 - Rust I O Parsing Testing and Debugging]] ; project PJ-L1-14, PJ-L2-22.

Bối cảnh và input: Binary synthetic format có version, length, type và payload; learner pin endianness/limits/check behavior trước code. Input chunks tùy ý, một chunk có thể chứa partial/multiple frames; không cần network session. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây encoder/decoder public contract cho consumed/retained data, incomplete/invalid input và output ownership. Viết independent consumers với chunking khác nhau; không chép parser blueprint. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Half header/body, oversized length, unknown version/type, final EOF, invalid payload và buffer reuse.

Tiêu chí nghiệm thu: Same logical input cho same frames bất kể chunk splits; invalid/incomplete phân biệt và memory bounded theo declared limits. Nộp boundary/property tests và requirement thêm extension field/version migration. Nộp encoder fixtures known-valid độc lập, round-trip encoder/decoder và chunking tests; phân biệt incomplete stream với truncated EOF; công bố memory limit cho retained state, input chunk và output ownership/backpressure.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Incremental framed codec; rust-specialty; contract invariants failure recovery reproducibility.

## PJ-L3-31 — Narrow derive procedural macro

Level: L3. Tiên quyết: [[20 - Deep Dives/185 - Rust Unsafe FFI and Procedural Macro Boundaries]] ; project PJ-L2-23, PJ-L2-25.

Bối cảnh và input: Chọn repetitive boilerplate nhỏ từ library tự viết, mô tả supported Rust input subset và generated behavior. Có hai independent consumer crates; không lấy toàn compiler grammar làm scope. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây derive macro có diagnostics cho invalid/unsupported syntax và documented generated contract. Trình safe function/generic baseline để chứng minh macro có ích; không publish package. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Unsupported item shape, generic/lifetime input, name/path collisions, renamed dependencies và invalid attribute.

Tiêu chí nghiệm thu: Valid consumers compile/behave đúng; invalid inputs có meaningful diagnostics thay endless loop hoặc cryptic panic. Nộp selected expansion review, compiler cases và maintenance trade-off, không chấm theo số tokens generated. Đây là lab derive macro: nộp macro artifact hẹp và baseline function/generic; so sánh trade-off trung thực, kết luận giữ baseline thay macro vẫn hợp lệ; không bắt macro ở capstone khác.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Narrow derive procedural macro; rust-specialty; contract invariants failure recovery reproducibility.

## PJ-L3-32 — FFI interoperability artifact

Level: L3. Tiên quyết: [[20 - Deep Dives/185 - Rust Unsafe FFI and Procedural Macro Boundaries]] ; project PJ-L2-24.

Bối cảnh và input: Một Rust library và C consumer hoặc Rust caller tới C library tự viết, chạy local theo declared target/toolchain. Contract có representation, encoding, ownership, length/null và resource release; không cần system privileged API. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Xây small actual interop artifact, safe Rust wrapper nếu dùng và no-unwind/error policy theo ABI. Viết resource ownership table và ai allocate/free; không expose arbitrary Rust layouts. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Valid empty/null combination theo contract, invalid lengths phát hiện được trước dereference, error cleanup và repeated create/free.

Tiêu chí nghiệm thu: Actual local run chứng minh defined success/error paths; no panic/exception tùy tiện qua boundary. Không cố exercise UB rồi gọi không crash là safety; nộp ABI scope, consumer evidence và giới hạn targets chưa đo. Khai báo pointer validity, alignment, initialization, extent, lifetime, aliasing và ownership precondition; runtime tests chỉ dùng memory hợp lệ theo test contract; nêu ABI/unwind policy và cleanup evidence theo target đã pin.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: FFI interoperability artifact; rust-specialty; contract invariants failure recovery reproducibility.

## PJ-L3-33 — Unsafe-boundary review remediation

Level: L3. Tiên quyết: [[20 - Deep Dives/185 - Rust Unsafe FFI and Procedural Macro Boundaries]], [[20 - Deep Dives/23 - Seqlocks Deep Dive]] ; project PJ-L2-25.

Bối cảnh và input: Learner chọn một narrow unsafe dependency boundary hoặc thiết kế optimization candidate có real use case, ghi supported platform/lifetime/concurrency assumptions. Không cần implement unsafe để đạt bài; safe alternative là lựa chọn hợp lệ. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic. Bài 23 về seqlock là bắt buộc khi boundary có concurrency/seqlock semantics; nếu không, ghi rõ lý do đọc nền. Với safe remediation hoặc dossier, nộp invariant analysis và safe regression/model evidence; không chạy UB.

Yêu cầu và đầu ra: Viết safety contract và review dossier, xác định safe caller có thể vi phạm invariants không. Tạo safe remediation hoặc justify retained unsafe với bounded evidence và review limits; không sao chép exploit. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Initialization/alignment/lifetime/aliasing hazards, data race, destructor ordering và consumer misuse vẫn hợp public Interface.

Tiêu chí nghiệm thu: Claim soundness không dựa stress-pass đơn thuần; nộp assumptions, accesses-to-preconditions map và regression/model evidence phù hợp. Chỉ ra uncertainty còn lại, không giả tool Miri/sanitizer unavailable đã PASS.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Unsafe-boundary review remediation; rust-specialty; contract invariants failure recovery reproducibility.

## PJ-L3-34 — Local document-corpus application

Level: L3. Tiên quyết: [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution]], [[20 - Deep Dives/183 - Rust I O Parsing Testing and Debugging]] ; project PJ-L2-24, PJ-L2-26.

Bối cảnh và input: Corpus files synthetic trong directory tree, formats/version/encoding và query semantics do learner pin. Offline filesystem, không LLM/cloud/search service bắt buộc; dataset đủ có duplicates/malformed/unreadable inputs. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic. Định nghĩa delete là cập nhật corpus/index (không xóa source file) và nêu rõ source lifecycle; chỉ sửa/xóa source files nếu synthetic fixture contract cho phép.

Yêu cầu và đầu ra: Milestones: ingest một format và query thật; library/CLI consumers; incremental update/delete và diagnostics; thêm một format/requirement mới mà không rewrite core. Learner tự chọn ownership/Module Interfaces, không được cấp cây modules mẫu. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Partial import, renamed/deleted file, duplicate identity, malformed document và output/query giữa update.

Tiêu chí nghiệm thu: Mỗi milestone chạy được với evidence, sources/errors truy lại được, query results nhất quán trong declared semantics. Nộp change-impact report cho requirement mới, tests và limitations; không chấm theo corpus size hoặc UI đẹp.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Local document-corpus application; rust-capstone; contract invariants failure recovery reproducibility.

## PJ-L3-35 — Durable offline job-processing service

Level: L3. Tiên quyết: [[20 - Deep Dives/184 - Rust Async Tasks Futures and Pin]], [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution]] ; project PJ-L2-08, PJ-L2-12, PJ-L2-24.

Bối cảnh và input: Local synthetic jobs có ID, payload, accepted/start/effect/result boundaries và resource limits. Side effects là files/synthetic provider do learner chốt; không có external queue/cloud/account yêu cầu. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Milestones: one job end-to-end; bounded admission/concurrent execution; durable progress/restart; cancel/shutdown/reconciliation; thêm job type hoặc execution policy mới. Reuse earlier storage/concurrency learning nhưng phải chứng minh integration semantics. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Crash sau accept/sau effect trước result, duplicate payload conflict, worker panic, client disconnect, blocking job và restart trong drain.

Tiêu chí nghiệm thu: Không double business effect hoặc mất unknown work trong fault model; status/traces đối soát được. Nộp actual restart/failure runs và requirement-change evidence; không gọi library worker pool nguyên xi là completed service. Chốt effect identity, durability boundary, fault model và khả năng reconcile trước khi implement; only claim no-duplicate effect within supported evidence; accepted-but-unknown work is retained and reported.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Durable offline job-processing service; rust-capstone; contract invariants failure recovery reproducibility.

## PJ-L3-36 — Extensible schema-validation toolchain

Level: L3. Tiên quyết: [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution]], [[10 - Foundations/181 - Rust Types Traits Generics and Errors]] ; project PJ-L2-23, PJ-L2-25.

Bối cảnh và input: Hai independent consumers validate record formats với schema/rules versioned và diagnostics có location/path. Inputs synthetic; extension không mặc định dynamic library loading, proc macro hoặc unsafe. Pin schema/units/seed/tool versions và tạo fixtures hợp đồng đã công bố; ví dụ do learner tạo phải ghi synthetic.

Yêu cầu và đầu ra: Milestones: one format qua public library; CLI consumer; extension do consumer thứ hai cung cấp; schema/version migration; một requirement mới làm thay đổi contract. Chọn runtime/static extension theo evidence, không bịa plugin framework cần thiết. Nộp code do bạn viết hoặc dossier theo đúng loại đề, input contract, commands/output thực và correction log; không nhận legacy code là bài tự làm.

Tình huống lỗi: Unknown schema, contradictory rules, partial batch failure, version mismatch, diagnostic path ambiguity và consumer không upgrade đồng thời.

Tiêu chí nghiệm thu: Consumers có behavior/error contracts kiểm được mà không import internals; migration có supported/unsupported boundaries rõ. Nộp extension/compatibility/change impact evidence, không chỉ code generated hoặc mock echo. Nộp compatibility evidence thực với consumers ở các version được tuyên bố hỗ trợ; diagnostic/rejection rõ cho tổ hợp không hỗ trợ; kiểm extension, partial-batch và migration path.

Ngoài phạm vi: Không production-readiness/alpha/soundness certification ngoài evidence đã có, không thêm live integration hoặc giải hết sibling projects. Những phần chưa đo ghi unmeasured; model không là physical measurement.

Keywords: Extensible schema-validation toolchain; rust-capstone; contract invariants failure recovery reproducibility.
