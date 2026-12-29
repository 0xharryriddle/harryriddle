---
title: 185 - Rust Unsafe FFI and Procedural Macro Boundaries
tags: [rust/unsafe, rust/ffi, rust/macros]
aliases: [Rust advanced boundary assurance]
created: 2026-10-17
updated: 2026-10-17
status: review
levels: [L2, L3]
---

# Unsafe, FFI và procedural macros — trách nhiệm vượt khỏi happy-path Rust

Tiên quyết: [[180 - Rust Ownership Borrowing and Lifetimes]], [[181 - Rust Types Traits Generics and Errors]], [[182 - Rust Modules Interfaces and Codebase Evolution]], [[183 - Rust I O Parsing Testing and Debugging]]. Đây là focused branches L2/L3 sau safe foundations, không là cửa bắt buộc trước app lớn. Project slots/briefs tại [[137 - Rust Foundations to Advanced Project Briefs]].

## 1. Advanced không đồng nghĩa unsafe

Nếu stdlib hoặc safe Interface đáp ứng requirement, dùng nó trước. Unsafe là capability đi kèm obligations mà compiler không tự kiểm toàn bộ; không là chế độ “Rust bỏ luật”. Undefined behavior rules vẫn áp dụng, gồm data races, invalid values, dangling/misaligned accesses trong phạm vi Reference mô tả. Một sound unsafe abstraction phải không để safe caller gây UB qua operations hợp lệ của Interface. [S131]

Các quy tắc ownership/aliasing có subtlety và specification tiếp tục phát triển; đừng tuyên bố một informal comment là formal proof. Stress tests có thể tìm failure nhưng chạy hàng triệu lần không chứng minh không có UB. Viết safety contract theo memory/lifetime/alignment/initialization/concurrency/resource conditions thật, rồi review mọi operation dựa vào chúng.

## 2. Unsafe seam phải nhỏ và có consumer contract

Một comment `SAFETY` cần nêu vì sao preconditions được đáp ứng tại callsite, không chỉ lặp tên pointer. Ai cấp memory, ai giữ owner, có mutation/concurrency nào, value đã initialized hợp kiểu chưa, lúc nào free? Các fields private và safe methods nên làm invariants dễ giữ; nếu caller phải nhớ hàng chục internal facts thì Interface chưa giấu được nguy hiểm.

Ví dụ lý thuyết ngoài bài tập: một wrapper đọc counter từ một C library kiểm đếm thiết bị. Pointer non-null chưa đủ: pointer còn sống không, aligned không, library có mutate đồng thời không và thread nào được gọi? Safe alternative hoặc bỏ optimization là kết quả hợp lệ; không ép learner “cải thiện” bằng unsafe cho nhiều điểm.

## 3. FFI: ABI không chỉ là thêm extern

Một boundary cần calling convention, representation, ownership, error và unwinding contracts. Không export arbitrary Rust layout như thể stable C struct. Buffer length/capacity/lifetime, nullable pointers, encoding và người gọi free memory phải có định nghĩa; C code không hiểu ownership checker của Rust.

Rustonomicon phân biệt ABI cho phép unwind với ABI không cho phép. Rust panic tới non-unwind boundary có thể abort; foreign exception đi vào Rust qua non-unwind boundary là UB theo mô tả; `panic=abort` vẫn abort dù chọn unwind-permitting ABI. Đừng dạy “catch panic là đủ mọi FFI case”. [S130]

Allocation ownership cũng phải tương thích. Ví dụ `CString::into_raw/from_raw` có paired ownership contract; không được lấy mọi pointer từ C rồi coi `from_raw` là constructor chung, cũng không để C free một Rust allocation tùy ý. Supporting API safety sections được ghi trong sổ nguồn; lớp allocator/resource lifecycle là nghĩa vụ độc lập với string encoding. [S130]

## 4. Proc macro: mở rộng cú pháp không phải type checker riêng

Procedural macros thao tác token streams. Input hợp cú pháp tokens chưa có nghĩa semantic type information sẵn như compiler; macro phải kiểm subset nó hỗ trợ và cho diagnostics hữu ích khi ngoài scope. Theo Reference, macro panic được compiler report error; macro cũng có thể emit `compile_error!`. Infinite loop không biến thành diagnostic tự động. [S132]

Proc macros là unhygienic theo mô tả nguồn; generated names/paths có thể tương tác consumer context. Chọn absolute paths/name strategy cẩn trọng và kiểm consumer dùng imports/aliases khác. Span/error location cần giúp người dùng sửa input, không chỉ panic stack khó đọc. Dependency/code generation cũng là maintenance cost; đừng tạo derive khi function/trait/generic bình thường đủ rõ.

## 5. Bằng chứng mỗi boundary cần

Unsafe: safety assumptions, review của accesses, counterexamples/bounded exploration phù hợp và consumer invariants. FFI: small real interop run theo ABI/resource contract, invalid/null/length cases trong defined behavior, cleanup accounting và no-unwind policy. Không cố test UB bằng cách dereference invalid memory rồi xem không crash.

Macro: independent consumer compilation cho valid input và invalid-input diagnostics, collision/path cases. Không pin wording incidental của rustc output; kiểm meaningful location/category/contract. Với source code generated, inspect một expansion có scope để hiểu cost/behavior; không coi token count tăng là macro tốt.

Một test suite xanh chỉ cung cấp evidence đã exercised; không chứng nhận mọi target ABI, mọi compiler hoặc toàn bộ unsafe soundness. Tool như sanitizer/Miri/model checker có phạm vi tương ứng; dùng khi phù hợp và nêu limits, không giả vờ tool unavailable đã PASS.

## 6. Chọn nhánh theo nhu cầu

Capstone corpus/local jobs/validation toolchain có thể dùng safe Rust hoàn toàn. Macro/FFI/unsafe branches riêng để học responsibility khi thật sự cần. Nếu performance là lý do, cần safe baseline và measured bottleneck; nếu interoperability là lý do, pin supported platform/API và consumer. “Project lớn phải có advanced techniques” là claim sai: complexity của domain/lifecycle đã đủ khó.

Review theo [[133 - Submission and Assessment Rubric]]: correctness/truth/safety/reproducibility/scope. Một kết luận “không cần unsafe; safe design giữ requirement đơn giản hơn” có thể đạt tốt khi lập luận/evidence đầy đủ.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo kiểm soát độ tin cậy tại ranh giới unsafe, FFI và procedural macro.*

```mermaid
flowchart LR
    Safe["Safe Rust Wrapper API"] --> Gate["SAFETY Invariant Proof"]
    Gate --> Unsafe["Minimal unsafe Block / FFI"]
    Unsafe --> Audit["Miri / AddressSanitizer Checks"]
    Safe --> Macro["Narrow Proc-Macro Expansion"]
```

![Hình tham khảo kiểm soát độ tin cậy tại ranh giới unsafe, FFI và procedural macro.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rust-ownership`)](../docs/visual-lab/index.html#sim=rust-ownership)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Learner checks

- Nêu precondition một unsafe call và chỗ safe Interface bảo đảm nó; nếu caller phá được bằng safe code thì sửa seam ở đâu?
- Pointer từ foreign code thuộc ai, invalidation lúc nào, ai free và bằng allocator nào?
- Error/panic/foreign exception ở ABI boundary có policy gì theo target đang hỗ trợ?
- Một derive nhận syntax ngoài scope: consumer thấy diagnostic gì, vì sao không nên panic ngẫu nhiên?
- Nếu bỏ macro/unsafe/custom framework, complexity chuyển lại cho callers hay thật sự biến mất?

Keywords: unsafe soundness validity aliasing data race, safety preconditions private invariant, C ABI representation ownership allocator unwinding, CString into_raw from_raw, proc_macro TokenStream hygiene spans compile_error, safe baseline boundary review.
