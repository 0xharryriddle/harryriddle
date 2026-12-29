---
title: 183 - Rust I O Parsing Testing and Debugging
tags: [rust/io, rust/testing, engineering/debugging]
aliases: [Rust partial I O foundations]
created: 2026-10-17
updated: 2026-10-17
status: review
levels: [L1, L2, L3]
---

# I/O, parsing, testing và debugging — quan sát boundary thật

Tiên quyết: [[180 - Rust Ownership Borrowing and Lifetimes]], [[181 - Rust Types Traits Generics and Errors]]. L1: file/stream contracts; L2: incremental parser và failure evidence; L3: crash/resource limits. Bài tại [[137 - Rust Foundations to Advanced Project Briefs]], hệ thống HFT tại [[136 - Systems and Econometrics Project Briefs]].

## 1. Một lần read không phải một message

`Read::read` nhận buffer và trả số bytes đọc, có thể ít hơn độ dài buffer mà không lỗi. Với buffer không rỗng, `Ok(0)` thường biểu đạt không còn bytes hiện có theo contract của reader; buffer rỗng cũng có thể trả zero, và một số reader có thể về sau sinh thêm bytes. Không áp câu “short read = EOF vĩnh viễn” cho mọi abstraction. `read_exact` cố điền đủ buffer hoặc lỗi, premature EOF có `UnexpectedEof`; error handling cần đọc contract partial progress. [S125]

Phía write cũng có partial progress: `write` có thể ghi một phần buffer. `write_all` lặp để xử lý toàn bộ hoặc báo error nhưng không là transaction rollback những bytes đã đi. `Interrupted`, EOF và malformed input là các trạng thái khác; không gộp thành `None` rồi tiếp tục như input hợp lệ. [S125]

Ví dụ lý thuyết: stream đo nhiệt độ của phòng thí nghiệm có record framing riêng. OS có thể đưa nửa record ở lần đọc đầu rồi nhiều records ở lần sau. Decoder cần phân biệt incomplete input với invalid frame, biết dữ liệu đã consume bao nhiêu và ai giữ phần dư. Bài framed-codec có domain/data riêng; ở đây không cung cấp parser algorithm.

## 2. Bytes → format → domain validity

Có ít nhất ba checks: memory/buffer validity, format validity và domain validity. Text UTF-8 hợp lệ chưa có nghĩa timestamp/units đúng; checksum khớp chưa chứng minh nội dung hợp nghiệp vụ. Return type/error categories nên cho consumer phân biệt những tầng quan trọng, không expose mọi internal parser detail.

Input contract cần limits: record size, count, recursion/depth nếu áp dụng, malformed/unknown version policy. Limits không là defensive abstraction cho mọi thứ; chúng nằm ở trust boundary để input ngoài không chiếm memory/CPU không giới hạn. Nếu output trả view borrowed, contract phải nói buffer có được reuse không; nối [[180 - Rust Ownership Borrowing and Lifetimes]].

## 3. File output, durability và cleanup

Write success, flush success và durable-after-crash là claims khác nhau. Một chương trình có thể cần temp file/cutover để bảo vệ output cũ, nhưng policy cụ thể thuộc requirements và filesystem assumptions; không gọi pattern đó là atomic mọi OS/storage. Resource Drop không phải guarantee flush errors được báo hoặc fsync đã xảy ra. [S126]

Khi lỗi sau partial output, báo trạng thái có thể đối soát thay vì giả vờ chưa có effect. Test process restart trong synthetic fault model cho biết phạm vi nhất định, không chứng minh mọi power-loss/hardware/cache behavior. Storage/replay lab PJ-L2-12 trong [[136 - Systems and Econometrics Project Briefs]] yêu cầu nêu riêng fault model.

## 4. Tests chọn input phân biệt được bug thật

Test có giá trị khi một thay đổi sai plausible làm nó fail: accepted/rejected boundaries, ordering, duplicate effect, restart, malformed chunking hoặc UTF-8 edge. Không chỉ assert không throw, output nonempty, gọi đúng helper hoặc copy constants từ implementation. Test random có seed và failure reproduction; property cần invariant có ý nghĩa, không thay thế exact boundary examples.

Một library cần consumer-facing test, không import internals để né Interface. Một parser test nên chia cùng logical input theo nhiều chunk boundaries, có incomplete/invalid variants và verify actual semantic result. Một I/O failure test phải quan sát progress/cleanup/error contract thật, không chỉ stub trả `Ok` giống điều bạn hy vọng. Đây là testing synthesis, không là lời giải hoặc một framework bắt buộc.

## 5. Debug theo evidence, không sửa triệu chứng

Bắt đầu từ smallest reproducible case, input/config/version và observed result. Nếu compiler error, tìm obligation/borrow origin như bài 180; nếu runtime error, theo state transitions qua boundary; nếu performance, kiểm workload/measurement trước tuning. Thay một giả thuyết mỗi lần để biết tác dụng gì gây khác biệt.

Dùng debugger/log/trace có scope; không in payload nhạy cảm hoặc thêm telemetry framework để điều tra một hàm nhỏ. Một assertion failed là evidence, không phải lý do đổi expected value cho hợp code. Khi test bắt incidental wording/implementation thay vì consumer contract, sửa cách kiểm chứ không re-pin chi tiết mới.

## 6. Performance và failure denominator

Thời gian chỉ có nghĩa khi boundary, clock và workload rõ. Warm/cold cache, allocation, I/O buffering và build profile ảnh hưởng kết quả; throughput cao không đủ nếu một phần jobs bị bỏ. Report attempted/accepted/completed/rejected/unknown và latency của completed transfers đúng denominator. Không tự đặt universal nanosecond target từ bảng vendor hoặc output legacy.

Bài này không yêu cầu benchmark mọi function. Chạy behavior thật, observe output/state rồi đo khi câu hỏi đòi performance. Tham khảo [[10 - Foundations/15 - Benchmarking and Tick-to-Trade Measurement|Measurement]] và [[119 - HFT Research and Performance Evidence]].

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo độ tin cậy qua biên I/O, phân tích cú pháp và kiểm thử Rust.*

```mermaid
flowchart LR
    Bytes["Untrusted Bytes / Reader"] --> Parse["Strict Parser (No Unwrap)"]
    Parse --> Err["Structured Error Context"]
    Parse --> Test["Unit + Property + Fuzz Tests"]
    Test --> Fix["Deterministic Reproduction"]
```

![Hình tham khảo độ tin cậy qua biên I/O, phân tích cú pháp và kiểm thử Rust.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rust-ownership`)](../docs/visual-lab/index.html#sim=rust-ownership)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Learner checks

- `read` trả ít bytes hơn requested: bạn biết điều gì, chưa biết điều gì? Khi nào incomplete khác malformed?
- Một write báo lỗi sau progress: consumer có thể retry cả operation không, identity/rollback assumption nào cần?
- Input mới có text đa byte hoặc chunk boundary khác: semantics cần giữ, tests nào thể hiện được?
- Chỉ ra test hiện tại không catch consumer bug và thay bằng input có khả năng phân biệt.
- Nộp one failure reproduction và một requirement-change regression, không đưa fabricated terminal outputs.

Keywords: partial read write, EOF UnexpectedEof Interrupted, buffering framing incremental decode, ownership retained buffer, flush durability, fault model, property invariants regression, reproducible debugging, consumer-facing tests.
