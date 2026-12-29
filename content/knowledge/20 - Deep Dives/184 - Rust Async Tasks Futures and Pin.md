---
title: 184 - Rust Async Tasks Futures and Pin
tags: [rust/async, rust/future, rust/lifecycle]
aliases: [Rust async foundations]
created: 2026-10-17
updated: 2026-10-17
status: review
levels: [L2, L3]
---

# Async, task ownership, Future và Pin

Tiên quyết: [[180 - Rust Ownership Borrowing and Lifetimes]], [[181 - Rust Types Traits Generics and Errors]], [[183 - Rust I O Parsing Testing and Debugging]]. Level L2 làm async application với contract lifecycle; L3 đọc low-level polling/pinning khi cần. Async không là prerequisite cho mọi HFT hot path hoặc mọi Rust capstone. Project reused: PJ-L2-08 trong [[136 - Systems and Econometrics Project Briefs]], không thêm cancellation lab trùng.

## 1. Future chưa phải một thread đang chạy

Future mô tả computation có thể tiến triển khi được poll. `poll` trả `Pending` hoặc `Ready`; pending implementation sắp xếp wakeup khi có thể tiến tiếp. Waker là notification cho executor, không bảo đảm một lần wake ứng với một lần business event; chỉ latest context waker cần nhận notification theo contract. Sau completed, caller không được tiếp tục poll như protocol bình thường. Poll nên trả nhanh, tránh blocking lâu. [S127]

Một `async fn` tạo future chứa state qua các suspension points. Syntax `.await` không có nghĩa tạo OS thread mới, không bảo đảm parallelism và không làm blocking filesystem/CPU code tự thành nonblocking. Runtime/task scheduling là tầng khác; khi chọn thread, task hoặc trực tiếp poll, phải biết ai sở hữu object và ai chờ kết quả.

## 2. Ownership qua await và Send

Value còn cần sau một await phải được giữ trong future state tương ứng. Borrow có thể là lựa chọn tốt nếu owner sống đủ lâu; spawn API có contract riêng về lifetime và Send tùy runtime/executor. Đừng đồng nhất “async cần Arc<Mutex>” hoặc “mọi future phải Send”. Đọc callsite/runtime đang dùng, không mở rộng một bound của API thành law chung của language.

Holding guard/resource qua await có thể kéo dài exclusivity hoặc tạo deadlock, ngay cả khi code compile. Resource lifetime cần đối chiếu state transition: điều gì phải được giữ khi suspended, điều gì nên kết thúc trước I/O? Không cho sẵn một lock/channel architecture; learner phải nộp ownership map và lý do.

## 3. Cancellation là một phần của contract, không phải rollback

Drop một future dừng computation được sở hữu bởi future đó theo lifecycle của nó, nhưng effect đã xảy ra ngoài future không tự bị đảo. Spawned tasks có ownership/handle semantics riêng: drop handle không được tùy tiện hiểu là task đã bị abort. Trong Tokio, `abort` schedules cancellation, không là synchronous completion barrier; task có thể finish trước cancellation. Await JoinHandle để quan sát completion/cancellation. [S129]

Ví dụ lý thuyết: app gửi lệnh in nhãn tới thiết bị local; caller timeout sau khi thiết bị nhận job nhưng trước ACK. In nhãn có thể đã bắt đầu. Thông báo failure chắc chắn hoặc retry không identity có thể in đôi. Tương tự tasks trong bài xử lý job cần distinguish accepted/started/effect/result, nhưng bài này không cung cấp implementation hoặc state-machine đáp án.

Graceful shutdown phải nêu admission stop, draining/cancel policy, deadline, unresolved work và resource cleanup. Không dùng một sleep rồi process exit để gọi shutdown an toàn. Test cancel ở boundary có ý nghĩa; timeout log một mình không chứng minh tasks/resources đã kết thúc.

## 4. Blocking work không bị abort như async yield point

CPU loops và blocking APIs có thể ngăn executor tiến triển nếu chạy trên worker không phù hợp. Tokio `spawn_blocking` giúp tách blocking operations, nhưng started blocking task không thể bị abort theo cùng cách; runtime shutdown/timeout không tự dừng code đã chạy. Cần cooperative termination hoặc process/thread lifetime contract phù hợp. [S129]

Không đưa mọi CPU job vào async chỉ để đạt keyword. Dedicated worker với bounded ingress có thể đơn giản hơn. Nếu có concurrency limit/backpressure, phải xét queued và running work, không chỉ số futures bạn vừa tạo. Failure/drop counters của [[183 - Rust I O Parsing Testing and Debugging]] vẫn áp dụng.

## 5. Pin/Unpin: bảo toàn address-sensitive contract

**Rust `Pin` không phải CPU thread pinning.** Thread affinity nói core chạy thread; `Pin<Ptr>` nói restriction đối với pointee khi Interface/unsafe code dựa vào address stability. Pointer value có thể có rules khác với pointee; `Ptr: Unpin` không đủ để suy pointee không address-sensitive. Phần lớn Rust types không có address-sensitive states; `Unpin` của pointee làm pinning restrictions không còn tác dụng tương ứng. [S128]

Pin không tự sửa self-referential design, không cho permission dereference dangling pointer và không là magic runtime relocation detector. Safe callers rely on library contract; unsafe construction/projection phải uphold invariants. Application code thường dùng API/adapter an toàn thay vì tự viết projection hoặc executor. Low-level skill là hiểu vì sao contract cần, không bắt phải tạo unsafe pinning code.

## 6. Kiểm tính tiến triển và termination

Polling/waking correctness, task supervision, cancellation và business effect là bốn lớp có thể lỗi độc lập. Một task tạo output đúng ở happy path chưa chứng minh không lost wakeup, không deadlock hoặc không leak khi client biến mất. Test bounded models không thay proof toàn ngôn ngữ; explain scheduler/time assumptions.

Nộp traces có correlation, terminal/unknown status và cleanup evidence. Khi test dùng simulated provider/clock, ghi simulation; không claim real network deadlines hoặc OS scheduling guarantees. Với capstone durable jobs, reuse bài cancellation/storage nhưng phải chứng minh integration khi restart/partial progress.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp hành vi hàng đợi khi lập lịch tác vụ bất đồng bộ Async/Tokio.*

```mermaid
stateDiagram-v2
    [*] --> Created
    Created --> Polled
    Polled --> Pending: Wake registered
    Pending --> Polled: Waker notified
    Polled --> Ready: Output produced
    Polled --> Dropped: Cancelled
```

![Hình tổng hợp hành vi hàng đợi khi lập lịch tác vụ bất đồng bộ Async/Tokio.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`usl-queueing`)](../docs/visual-lab/index.html#sim=usl-queueing)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Learner checks

- Future nào chưa được poll? Ai giữ owner, ai chịu trách nhiệm await hoặc giám sát?
- Waker báo có thể tiến triển khác event queue như thế nào?
- Timeout/abort xảy ra sau side effect: bạn có thể kết luận outcome gì và cần evidence nào?
- Vì sao drop future, drop handle và abort task không thể gọi chung là “cancel đã xong”?
- Pin protects object nào; API có thực sự cần address-sensitive contract không?
- Blocking task đã chạy: cleanup/shutdown policy có honest limits không?

Keywords: Future poll Pending Ready Waker, executor task ownership, Send across await, cancellation safety, JoinHandle abort completion, spawn_blocking cooperative shutdown, Pin Unpin address-sensitive, pin projection.
