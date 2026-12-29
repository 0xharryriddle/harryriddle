---
title: 182 - Rust Modules Interfaces and Codebase Evolution
tags: [rust/design, rust/modules, engineering/evolution]
aliases: [Rust growing codebase design]
created: 2026-10-17
updated: 2026-10-17
status: review
levels: [L1, L2, L3]
---

# Từ một file Rust đến codebase lớn: chia theo trách nhiệm thật

Tiên quyết: [[180 - Rust Ownership Borrowing and Lifetimes]], [[181 - Rust Types Traits Generics and Errors]]. Level L1 đọc module/visibility; L2 thiết kế library có consumer; L3 evolution/failure khi tích hợp. [[109 - Rust Foundations to Systems Learning Path]] nối bài nhỏ tới capstones trong [[137 - Rust Foundations to Advanced Project Briefs]].

## 1. Project lớn không bắt đầu bằng nhiều crates

Module tổ chức code bên trong crate. Crate là đơn vị compiler làm việc; package Cargo có manifest và có thể chứa nhiều targets. Một file riêng không tự là một crate. Workspace quản lý nhiều packages, không tự tạo architecture tốt hoặc giải dependency direction. [S123][S133]

Lộ trình HFT cũ có cây nhiều crates là một reference design, không phải bài kiểm tra nền tảng. Bắt đầu bằng một observable behavior đủ nhỏ để chạy và kiểm. Tách module khi trách nhiệm/ownership/Interface cần rõ hơn; tách crate khi có independent consumers, dependency/build/release boundary hoặc một lý do được kiểm chứng. “Số dòng đã lớn” chỉ là tín hiệu đọc lại, không phải rule cần thêm crate.

## 2. Từ yêu cầu đến Module và Interface

Module là thứ có Interface và Implementation. Interface gồm type signatures lẫn invariants, valid call ordering, error modes, configuration và performance/resource expectations; không chỉ danh sách public methods. Module sâu giấu nhiều behavior hợp tác sau một Interface gọn; wrapper chuyển tiếp mọi method và mọi dependency detail thường không giúp caller.

Một ví dụ lý thuyết ngoài assessment: ứng dụng theo dõi việc sửa xe đạp. Yêu cầu “đánh dấu một lần sửa đã hoàn tất” buộc hỏi ai có authority, record nào làm nguồn sự thật và retry có effect gì. Không bắt đầu bằng “cần repository trait, service trait, factory, event bus”. Learner phải tự biến requirements thành Interface của mình; bài này chỉ cung cấp câu hỏi và vocabulary.

Vẽ ownership map có ba ý: state nào tồn tại, ai sở hữu/mutate, dữ liệu nào đi qua seam. Nếu mutation của cùng state rải ở nhiều modules, mỗi đổi yêu cầu có thể cần giữ invariants ở nhiều nơi. Nếu ownership rõ, concurrency và failure thường dễ giải thích hơn; không phải cứ message passing là luôn tối ưu cho mọi workload.

## 3. Visibility là maintenance contract

Private là default ở nhiều item contexts với exceptions ngôn ngữ cụ thể; `pub(crate)` cho current crate, không export tới downstream crates. Visibility của item còn phụ thuộc ancestor/path visibility, không thể chỉ thấy chữ `pub` rồi kết luận user ngoài crate gọi được. [S124]

Public càng nhiều càng khó thay. Public module tree không nhất thiết phải giống internal file tree; re-export có thể tạo Interface gọn nhưng cũng là promise phải maintain. Trước khi export, cần có consumer/use case thật. Không tạo deprecated aliases để khỏi migrate tất cả callers trong một clean local cutover; nếu thực sự phải giữ external compatibility, ghi lý do và scope riêng.

## 4. Dependency direction và seam có lý do

Một seam có ích khi một behavior thật sự thay đổi hoặc cần kiểm riêng qua Interface ổn định. Hai independent consumers làm rõ assumptions mà một test-only consumer dễ bỏ qua. Dependency graph cycle là dấu hiệu responsibilities hoặc shared concepts chưa rõ; không giải bằng một `common` crate chứa mọi thứ không biết đặt đâu.

Không đặt trait mọi nơi để mock mọi call. Mocks có thể kiểm sai thứ — chương trình gọi stub theo cách bạn viết — thay vì business state/error thật. Chọn tests qua Interface của Module; dùng temp resources hoặc deterministic adapter khi nó cho evidence behavior tốt hơn. Tách pure decisions khỏi I/O khi hợp flow, nhưng không bắt learner theo một architecture template.

## 5. Refactor và behavior change phải phân biệt

Refactor giữ behavior contract; feature change đổi một phần contract. Trước khi chia code, ghi behavior cần giữ, caller nào dùng và test nào catch plausible regression. Dùng compiler/LSP để tìm symbol callers, không dựa vào nhớ tên file. Một move công khai có thể breaking ngay cả khi implementation không đổi. [S134]

Migration packet ngắn gồm old/new contract, affected consumers, cutover steps và check. Với kho local do bạn sở hữu, migrate hết caller rồi bỏ path thừa; với published library, compatibility policy cần được chọn trước. Không dùng alias chain vô hạn để tránh quyết định; cũng không tự hứa semantic version safety chỉ vì cargo check xanh.

## 6. Cách mở rộng mà không bị ngợp

Giữ một vertical slice nhỏ chạy xuyên user input → behavior → output/error thật. Sau đó thêm một requirement, không đồng thời thêm persistence, network, macros và plugin loader. Mỗi milestone có completed behavior, failure scenario, evidence và known limits. Điều này giảm unknowns, không có nghĩa code còn lại được phép là mock/no-op giả hoàn chỉnh.

Khi kẹt, ghi cụ thể: chưa biết Rust feature, chưa biết domain rule hay chưa biết seam? Ba vấn đề cần cách học khác nhau. Compiler diagnostic giúp obligation/lifetime; domain research giúp contract; một throwaway experiment giúp so Interface. Đừng gọi mọi khó khăn là “thiếu advanced Rust” rồi đọc thêm macros để né ownership decision.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo chi phí phối hợp khi chia ranh giới module/crate trong Rust.*

```mermaid
flowchart LR
    Mod["Private Internals"] --> Pub["Minimal Pub API"]
    Pub --> Crate["Crate Workspace Boundary"]
    Crate --> Evo["SemVer & Breaking-Change Audit"]
```

![Hình tham khảo chi phí phối hợp khi chia ranh giới module/crate trong Rust.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rust-ownership`)](../docs/visual-lab/index.html#sim=rust-ownership)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Learner checks và evidence transfer

- Vẽ graph dependencies và chỉ ra một concept đang sống sai chỗ; giải thích vì sao move nó làm caller ít biết hơn.
- Consumer riêng có dùng library mà không import internal modules không? Nếu không, Interface thiếu gì?
- Đổi yêu cầu từ single input sang batch hoặc thêm error mode: sửa ở đâu, invariant nào bị tác động?
- Chỉ ra một abstraction bạn quyết định không tạo và điều kiện khiến quyết định đổi.
- Phân biệt package, crate, module và workspace bằng targets/commands thực của bài tự làm, không thuộc định nghĩa suông.

Bài library extraction/API evolution và ba capstones tại [[137 - Rust Foundations to Advanced Project Briefs]] dùng những checks này. [[133 - Submission and Assessment Rubric]] yêu cầu actual evidence và correction log; module count, crate count hoặc lines of code không chứng minh thành thạo.

Keywords: module crate package workspace, visibility pub crate, deep module small interface, dependency direction seam, consumer-driven API, clean cutover migration, downstream compatibility, vertical slice, change impact.
