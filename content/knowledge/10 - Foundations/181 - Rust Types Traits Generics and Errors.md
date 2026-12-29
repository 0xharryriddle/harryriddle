---
title: 181 - Rust Types Traits Generics and Errors
tags: [rust/foundations, rust/types, rust/errors]
aliases: [Rust traits and errors foundations]
created: 2026-10-17
updated: 2026-10-17
status: review
levels: [L1, L2, L3]
---

# Types, traits, generics và errors — biểu đạt contract, không thi feature

Tiên quyết: [[180 - Rust Ownership Borrowing and Lifetimes]]; biết pattern matching cơ bản. L1: state/error modeling. L2: reusable Interface và consumers. L3: compatibility của extension contracts. Đường học [[109 - Rust Foundations to Systems Learning Path]], đề tại [[137 - Rust Foundations to Advanced Project Briefs]].

## 1. Type trả lời câu hỏi nào không được xảy ra

Một struct gom fields nhưng không tự đảm bảo mọi tổ hợp fields hợp lệ. Enum có payload diễn đạt các trạng thái khác nhau mà mỗi trạng thái có dữ liệu riêng; matching giúp caller xử lý các khả năng. Tuy vậy, một enum trạng thái không tự chứng minh mọi transition nghiệp vụ hợp lệ hoặc mọi amount có đúng đơn vị.

Ví dụ lý thuyết: mô hình mượn dụng cụ có trường hợp còn trong kho, đang cho mượn và chờ kiểm tra. Đừng suy rằng thêm ba boolean là cùng Interface với state model rõ. Nhưng cũng đừng biến mọi boolean thành type-level machinery: chỉ thêm distinction khi nó ngăn lỗi plausible hoặc làm caller hiểu đúng. Learner tự chọn representation trong đề, không có cây types mẫu để chép.

`Option<T>` tách có/không có value khỏi lỗi. `Result<T,E>` biểu đạt thành công hoặc recoverable error; `Ok` và `Err` mang payload. Một trường hợp “không tìm thấy” có thể là normal absence hoặc domain error tùy contract, không thể chọn chỉ vì thấy method khác dùng `Option`. [S122]

## 2. Error không chỉ là một String

Caller cần biết có retry được không, input nào sai, effect đã xảy ra chưa và có cần người vận hành không. Typed error giúp giữ categories; context giúp truy ra operation/record/file; nguồn lỗi bên dưới vẫn hữu ích khi điều tra. Đừng public toàn bộ internal dependency errors nếu chúng làm caller phụ thuộc implementation thay đổi thường xuyên.

`?` truyền lỗi theo cơ chế của kiểu trả về và conversions phù hợp; nó không rollback side effects đã làm trước đó. Return `Err` sau write một phần không có nghĩa output cũ còn nguyên. `unwrap`/panic không phải validation strategy cho input từ ngoài; panic và recoverable error phục vụ contract khác nhau. Những lựa chọn này phải gắn failure boundary của [[183 - Rust I O Parsing Testing and Debugging]]. [S122]

Học cách đọc error chain nhưng không lộ tokens/PII vào diagnostics. Error message cần hỗ trợ user sửa input; categories/exit status cần ổn định cho consumer nếu bạn hứa contract đó. Không làm test pin toàn bộ câu chữ incidental khi behavior mới là thứ caller dựa vào.

## 3. Generic parameter và bound

Generic parameter diễn tả một family of types; bound yêu cầu các operations/relations mà Implementation cần. Function generic không tự phải là abstraction tốt: nếu caller phải biết quá nhiều type parameters hoặc lifetimes để làm việc đơn giản, Interface có thể đang lộ implementation detail.

Tách hai việc: “tôi cần thao tác này” và “tôi muốn cho mọi thứ extensible”. Trait có ích khi có behavior thật sự thay đổi giữa consumers/adapters, hoặc một contract dùng lại được. Không tạo một trait cho mỗi struct chỉ để gọi là architecture. Trong bài extraction, learner phải có independent consumer và thay đổi requirement để chứng minh seam có lý do.

## 4. Associated types khác generic trait parameters

Associated type đặt một type vào contract của một trait implementation. Trong ví dụ `Iterator`, một implementation cho concrete type chọn `Item`; generic trait parameter phục vụ quan hệ khác, có thể cho các trait instantiations khác nhau. Đây không phải quy tắc “associated type luôn tốt hơn generic”. Chọn dựa vào ai được quyền chọn type và một implementor có cần nhiều quan hệ với các type khác nhau không. [S121]

Đọc compiler error theo obligations: type nào phải implement trait nào, associated type nào chưa được chốt và constraint nào do consumer yêu cầu. Tránh thêm bounds ngẫu nhiên đến khi compile; mỗi bound là thêm một điều caller phải thỏa, có thể làm Interface kém dùng lại hơn.

## 5. Static dispatch, dyn dispatch và dyn compatibility

Static và dynamic dispatch có cost/extension trade-offs khác nhau; `dyn Trait` không dùng được với mọi trait. Reference định nghĩa dyn compatibility bằng các restriction cụ thể, trong đó có receiver/method/associated-item constraints. Generic methods hoặc `Self` usage không thể được xử lý bằng khẩu hiệu “traits hỗ trợ polymorphism nên cứ thêm dyn”. [S120]

Dynamic dispatch có thể đơn giản hóa heterogeneous collection hoặc runtime extension; generic dispatch có thể giữ type information và tránh một số indirection. Không chọn chỉ bằng HFT folklore. Đo khi path quan trọng, xét code size/compile time/consumer ergonomics, và giữ safe baseline. “Không allocation” cũng không tự suy từ “generic”: Implementation vẫn có thể allocate.

Khi trait không dyn compatible, có thể Interface đang cần mô hình khác hoặc consumer không cần dyn. Chưa cần ép mọi advanced feature vào một trait khổng lồ. Project validation library yêu cầu learner so trade-offs trong nhu cầu thật, không bắt câu trả lời trait-object.

## 6. Type design và public compatibility

Type/public item là thứ consumers xây trên đó. Public field, enum variants, trait obligations và error categories đều có thể ảnh hưởng khả năng thay đổi. Removing/moving/renaming public items thường là breaking change trong Cargo SemVer guidance; ngay cả adding items cũng có caveats như glob-import ambiguity. SemVer là compatibility guidance, không tự chứng minh behavioral correctness. [S134]

Đừng public mọi internal helper để test cho dễ. Test thông qua Interface mà caller dùng; export một thứ tạo ra maintenance promise thật. Nội dung [[182 - Rust Modules Interfaces and Codebase Evolution]] giải thích khi nào cần module/crate boundary và cách migrate consumers sạch.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo độ tin cậy hệ thống khi mô hình hóa bất biến bằng hệ kiểu Rust.*

```mermaid
flowchart LR
    Data["Typed Domain State"] --> Trait["Traits & Generics (Zero-Cost)"]
    Trait --> Res["Result(T, E) Explicit Errors"]
    Res --> Match["Exhaustive Match Compiler Gate"]
```

![Hình tham khảo độ tin cậy hệ thống khi mô hình hóa bất biến bằng hệ kiểu Rust.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rust-ownership`)](../docs/visual-lab/index.html#sim=rust-ownership)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Checks trước khi viết project lớn

- Với một failure, phân biệt absence, invalid request, dependency failure, unknown effect và violated internal invariant.
- Giải thích ai chọn generic type so với associated type trong Interface bạn tự làm.
- Chỉ ra điều caller cần biết để dùng library đúng; phần nào là implementation detail đang lộ?
- Có thể có hai consumers với needs khác mà không duplicate logic hoặc thêm trait rỗng không?
- Đổi một public error/category hoặc item: caller nào bị ảnh hưởng, làm sao tìm và kiểm tra?

Bài thực hành trong [[137 - Rust Foundations to Advanced Project Briefs]] nối nhóm nền tới library/evolution. Nộp evidence và reasoning theo [[133 - Submission and Assessment Rubric]], không chấm theo số generic bounds, enum variants hoặc pattern names.

Keywords: enum state modeling, Option Result recoverable error, error context propagation, generic trait bounds, associated types, dyn compatibility object safety, static dynamic dispatch, public API SemVer downstream consumer.
