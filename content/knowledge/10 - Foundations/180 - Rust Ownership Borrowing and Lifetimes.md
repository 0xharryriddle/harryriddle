---
title: 180 - Rust Ownership Borrowing and Lifetimes
tags: [rust/foundations, learning/theory, rust/ownership]
aliases: [Rust ownership foundations]
created: 2026-10-17
updated: 2026-10-17
status: review
levels: [L0, L1, L2]
---

# Ownership, borrowing và lifetimes — đọc thiết kế trước khi sửa compiler error

Tiên quyết: viết được function, struct, enum và chạy Cargo. Level L0/L1 cho mental model, L2 cho Interface có dữ liệu borrowed. Đường học: [[109 - Rust Foundations to Systems Learning Path]]; phần types/errors ở [[181 - Rust Types Traits Generics and Errors]]. Đây không phải lời giải cho các project trong bank [[137 - Rust Foundations to Advanced Project Briefs]].

## 1. Value, binding và owner không phải ba từ đồng nghĩa

Binding là tên trong một scope; value có kiểu và trạng thái; owner chịu trách nhiệm vòng đời value. Trong ví dụ `String` của Rust Book, phép gán sang binding khác chuyển ownership; không mặc định deep-copy heap bytes, và binding cũ không còn dùng value đó được. Với `Copy` types, cùng cú pháp assignment có thể sao chép value. Đừng học quy tắc “mọi phép gán đều move” hoặc “move luôn copy toàn bộ payload”. [S116]

Ownership không chỉ là cách làm compiler vui. Khi một function nhận input by value, caller giao quyền giữ/tiêu thụ/chuyển tiếp input theo contract; nhận reference là yêu cầu quyền truy cập tạm. Trước khi chọn kiểu tham số, hỏi function có cần sở hữu dữ liệu lâu hơn lời gọi không, có cần sửa không, và kết quả có giữ tham chiếu input không. Đây là engineering synthesis: language rule không tự chọn thiết kế tốt nhất.

## 2. Borrow là quyền truy cập có giới hạn

Reference cho phép function đọc dữ liệu mà không nhận ownership. Mutable reference cho phép truy cập độc quyền theo borrow rules; shared reference không đồng nghĩa có thể tùy tiện mutate. Rust Book giới thiệu tạo reference là borrowing và phân biệt chuyển value với truyền reference. [S117]

Ví dụ lý thuyết khác dữ liệu bài tập: một chương trình lập danh sách dụng cụ có owner giữ danh sách tên; thao tác chỉ đếm tên không cần lấy ownership của cả danh sách. Một thao tác muốn giữ tên sau khi owner đóng danh sách cần một contract khác: chuyển owner, tạo owned result hợp lý, hoặc ràng buộc result không sống lâu hơn input. Không có đáp án “luôn borrow” đúng cho mọi workflow.

Borrow checker bảo vệ các accesses hợp lệ trong mô hình ngôn ngữ, nhưng không chứng minh nghiệp vụ đúng, không chứng minh không deadlock và không tự giải quyết resource ngoài Rust. Shared ownership cũng không biến nhiều writer thành safe protocol. Xem [[20 - Deep Dives/184 - Rust Async Tasks Futures and Pin|Async task lifetime]] trước khi đưa references qua async boundaries.

## 3. Lifetime annotation mô tả quan hệ, không tạo thêm thời gian sống

Lifetime của reference phải phù hợp dữ liệu được tham chiếu và cách nó được dùng. Annotation biểu đạt quan hệ giữa input/output references; nó không kéo dài lifetime của local value, không giữ một file mở lâu hơn và không biến reference thành owned storage. [S118]

Khi function trả reference, câu hỏi đầu tiên là reference đó trỏ vào owner nào. Nếu owner là local temporary bị hủy khi function kết thúc, thêm một tên lifetime không cứu được thiết kế. Nếu result trỏ vào một input, Interface cần thể hiện quan hệ đủ rõ; compiler có thể infer theo elision rules ở một số trường hợp, không phải mọi trường hợp. Không cần viết annotation ở mọi local variable chỉ để trông advanced.

Phân biệt `'static` trên reference với bound `T: 'static`: bound không có nghĩa object nhất định tồn tại tới cuối process; nó loại quan hệ borrowed ngắn hơn không phù hợp. Khi gặp yêu cầu `'static` ở thread/task API, đọc contract thật rồi quyết định ownership, không tìm cách leak dữ liệu cho xong.

## 4. String, str, bytes và Unicode

`String` là owned growable UTF-8 text; `&str` là view borrowed vào UTF-8 hợp lệ. Byte length, Unicode scalar count và user-visible grapheme count là các đại lượng khác. Slice range trên string dùng byte offsets; cắt vào giữa codepoint sẽ panic ở runtime. `get` cho phép kiểm tra thất bại thay vì indexing panic, nhưng vẫn cần chốt ý nghĩa của offset trong domain. [S119]

Đừng dùng chỉ số ký tự của UI như byte offset parser. Khi boundary yêu cầu bytes tùy ý hoặc text chưa validate, giữ bytes và validate có chủ ý; không gọi mọi packet là UTF-8. Khi Interface trả borrowed text từ buffer tái sử dụng, caller cần biết view còn hợp lệ đến lúc nào; không thể giữ view rồi âm thầm overwrite buffer.

## 5. Drop và resource lifetime

Rust destructor/drop scope giúp quản lý resources, không chỉ heap memory. Một initialized owner rời drop scope thường dẫn tới Drop và cleanup các fields theo quy tắc tương ứng; local-variable drop order không đồng nhất với struct-field order. Process termination/abort và cơ chế tránh destructor là giới hạn: không hứa “cleanup luôn chạy trong mọi tình huống”. [S126]

Thiết kế resource contract trước: ai đóng file/socket, ai giữ lock guard, ai trả buffer và khi nào task kết thúc. Scope quá rộng có thể giữ lock/resource lâu hơn cần; scope quá ngắn không thể cấp borrowed view cho consumer dùng sau đó. Đây là lý do cần vẽ ownership map ở [[20 - Deep Dives/182 - Rust Modules Interfaces and Codebase Evolution|module design]], không chỉ đọc error từng dòng.

## 6. Debugging một lỗi borrow mà không né vấn đề

Đọc lỗi theo thứ tự: value nào move/borrow, nơi borrow bắt đầu, lần sử dụng khiến nó còn sống, nơi access xung đột. Sau đó mô tả quyền bạn thật sự cần. Có thể thu hẹp scope, tách phases đọc/sửa, chuyển ownership, trả owned result hoặc thay Interface. Không biến danh sách này thành thuật toán máy móc; cần hiểu state và consumer.

`clone`, `Rc`, `Arc`, `RefCell`, `Mutex` đều là công cụ hợp lệ khi semantics cần chúng. Nhưng thêm chúng chỉ vì compiler phản đối có thể che cost, runtime borrow failure hoặc synchronization protocol còn thiếu. Ngược lại, cố zero-copy mọi dữ liệu nhỏ cũng có thể làm Interface khó dùng hơn. Chọn phương án an toàn, rõ và có cost contract; đo trước optimization lớn.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo hiệu ứng đồng bộ kết hợp mô phỏng Ownership và Borrow Checker.*

```mermaid
flowchart LR
    Own["Single Owner (RAII Drop)"] --> Move["Move (Invalidates Source)"]
    Own --> Shared["Many &T (Read-Only)"]
    Own --> Mut["One &mut T (Exclusive)"]
    Shared -.->|"Compile Error"| Mut
```

![Hình tham khảo hiệu ứng đồng bộ kết hợp mô phỏng Ownership và Borrow Checker.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rust-ownership`)](../docs/visual-lab/index.html#sim=rust-ownership)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Learner checks và transfer gate

- Với một value bất kỳ, chỉ ra owner hiện tại, consumers, ai có quyền mutate và cleanup xảy ra ở đâu.
- Giải thích cùng cú pháp assignment nhưng `String` và một `Copy` scalar có behavior khác thế nào.
- Khi một reference return không hợp lệ, chỉ ra owner bị drop; không chỉ đọc tên error code.
- Đổi input từ ASCII sang text đa byte: assumptions offset nào phải sửa, tests nào phân biệt được?
- Chọn một ownership decision rồi nêu điều kiện khiến bạn đổi sang owned/shared design khác.

Thực hành tại [[137 - Rust Foundations to Advanced Project Briefs]]: nhóm PJ-L1-10–14. Đây là nhóm vá nền có thể học trước HFT khó; không cần làm xong mọi project. Review dùng [[133 - Submission and Assessment Rubric]], không chấm bằng lượng lifetime annotations hoặc việc tránh mọi clone.

Keywords: move semantics, Copy Clone, ownership transfer, shared exclusive borrow, non-lexical lifetime, lifetime relationships, string UTF-8 byte boundary, RAII Drop scope, borrowed API resource lifetime.
