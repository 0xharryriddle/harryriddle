---
title: 114 - Reliable Financial APIs and Events
tags: [fintech/payments, systems/reliability]
aliases: []
created: 2026-09-14
updated: 2026-09-14
status: review
levels: [L1, L2, L3]
---

# API và event tài chính: đúng dù retry, timeout và crash

## Mục tiêu và tiên quyết

Biết HTTP, database transaction và [[111 - Money Accounting and Financial Mathematics]]. Level L1 học một request; L2 học workflow xuyên provider; L3 học migration và failover. Nguồn cơ chế provider: [S02], [S03]; isolation database: [S05]. Các thiết kế kiểm soát dưới đây là tổng hợp engineering, không phải bảo đảm sẵn có của provider. URL ở [[140 - Verified Source Register]].

## 1. Thành công ở lớp nào?

HTTP 200 chỉ có ý nghĩa theo endpoint contract. Nó có thể xác nhận đã nhận request, đã tạo object, hoặc đã hoàn tất một thao tác — không tự chứng minh merchant đã được settlement.

Một timeout nói về điều client quan sát, không quyết định trạng thái server. Server có thể chưa nhận request, đang xử lý, đã commit nhưng response mất, hoặc đã commit rồi crash. Retry bằng một logical ID mới trong tình huống cuối có thể tạo khoản thanh toán thứ hai.

Vì vậy cần tách ba ID: business operation ID, request attempt ID và provider object ID. Trace ID giúp quan sát nhưng không mặc nhiên là khóa chống tạo nghiệp vụ trùng.

## 2. Idempotency có phạm vi

Một thao tác idempotent tạo cùng effect khi áp dụng lặp lại trong phạm vi hợp đồng của nó. Nó không có nghĩa request chỉ đi qua mạng một lần hay handler chỉ chạy một lần.

Stripe ghi lại status/body của request đầu tiên khi endpoint đã bắt đầu thực thi, kể cả lỗi 500; một số lỗi validation hoặc xung đột đồng thời xảy ra trước execution không được lưu như kết quả idempotent. Parameters khác với cùng key bị kiểm tra. Đây là semantics riêng của Stripe. [S02]

Tài liệu cho phép pruning keys sau ít nhất 24 giờ; key dùng lại sau pruning có thể trở thành request mới. Không dùng retention của provider để khẳng định dedupe lifetime của sổ nội bộ. [S02]

Thiết kế hợp đồng nội bộ phải trả lời:

- Key thuộc tenant, account, endpoint và operation nào?
- Cùng key khác payload có bị từ chối rõ ràng không?
- Request đang chạy được quan sát như thế nào?
- Failure trước và sau business commit khác nhau ra sao?
- Sau retention, request cũ có được replay không, và dựa vào business identity nào?
- Retry có chạm external side effect mà local transaction không rollback được không?

## 3. Exactly-once business effect không phải khẩu hiệu

Dedupe memory cache mất sau restart. Unique key trong DB chỉ bảo vệ những writes thực sự nằm trong cùng transaction và đúng scope. Cờ `processed=true` được ghi trước khi tiền được post có thể khiến crash bỏ mất effect; ghi sau external effect có thể lặp effect khi crash.

Không có distributed transaction mặc định giữa database của bạn và provider. Một transaction SQL không thu hồi được request đã gửi ra ngân hàng. Muốn bảo vệ effect phải kết hợp identity ổn định, trạng thái chưa xác định, recovery và đối chiếu external state.

Outbox là pattern ghi business update và ý định xuất event trong cùng local transaction. Dispatcher có thể phát lại; downstream vẫn cần idempotency. Inbox là record nhận/xử lý event có trạng thái bền vững. Đây là pattern thiết kế, không phải một database/table mang tên đúng là đủ.

## 4. Webhook là input không đáng tin trước khi xác minh

Stripe yêu cầu raw request body để verify signature; parse rồi serialize lại có thể đổi bytes. Event có thể được giao trùng và không theo thứ tự tạo. [S03]

Timestamp trong payload không phải sequence toàn cục. Hai events có thể có cùng thời điểm đến cấp giây. API version tạo event cũng có thể khác version object bạn đọc lại hiện tại. Cần lưu version và phân biệt snapshot event với truy vấn state hiện tại. [S03]

Một thiết kế vận hành hợp lý:

- Xác minh nguồn, signature và replay/timestamp policy theo đúng SDK/spec.
- Giới hạn payload size và reject input không hợp lệ, không lưu secrets vào log.
- Ghi nhận input hợp lệ vào durable boundary trước khi xác nhận đã tiếp nhận theo hợp đồng nội bộ.
- Xử lý nghiệp vụ có retry hữu hạn, trạng thái lỗi và đường sửa/replay được audit.
- Tách receipt acknowledgment khỏi business completion.

Stripe khuyến nghị trả 2xx nhanh trước logic phức tạp. Kết luận engineering là không giữ kết nối chờ toàn bộ workflow, nhưng cũng không ack một event rồi làm mất nó trong memory. Đây là tổng hợp, không phải câu trích yêu cầu architecture của Stripe. [S03]

## 5. Không sửa out-of-order bằng sorting ngây thơ

Có ít nhất ba thứ tự: provider thực thi nghiệp vụ, provider tạo event, và consumer nhận event. Đồng hồ ứng dụng không thay thế thứ tự business.

`object_id + event_type` cũng không phải khóa dedupe phổ quát: một object có thể trải qua nhiều thay đổi hợp lệ cùng loại. Đọc đúng semantics event, kết hợp event identity với bất biến nghiệp vụ và trạng thái được phép. Khuyến nghị riêng về duplicate Event objects của Stripe không cho phép bỏ tất cả updates tiếp theo. [S03]

Nếu cần latest state, có thể query provider nhưng đó là snapshot “bây giờ”, không tái dựng history tại thời điểm event cũ. Nếu cần audit history, phải giữ provenance của cả hai.

## 6. Database isolation và concurrency

PostgreSQL mặc định Read Committed: các statement khác nhau trong cùng transaction có thể quan sát snapshots khác nhau. Repeatable Read không loại mọi serialization anomaly; Serializable có thể abort và yêu cầu retry. [S05]

Không rút kết luận “transaction an toàn” chỉ vì có BEGIN/COMMIT. Một debit quyết định dựa trên balance cũ cần protection phù hợp với invariant và các writers thật. Chọn constraint, khóa hoặc isolation dựa trên proof về interleavings, không dựa trên quen tay.

Nếu dùng Serializable và bị serialization failure, retry toàn bộ transaction theo contract, không chỉ statement cuối. Các external effects không được lặp mù trong retry loop. [S05]

| Phạm vi | Điều kiểm soát được | Không tự kiểm soát được |
|---|---|---|
| Unique constraint | Trùng key trong DB/scope đó | Key khác cùng nghiệp vụ |
| Local transaction | Atomicity các writes tham gia | HTTP effect bên ngoài |
| Serializable transaction | Serializable outcome cho transactions thành công trong miền DB | Idempotency của provider, legal settlement |
| Outbox/inbox | Ý định và tiến độ xử lý bền vững khi thiết kế đúng | Exactly-once network delivery |

## 7. Retry là budget, không phải vòng lặp vô hạn

Chốt timeout per attempt, deadline toàn operation, backoff, jitter, số attempts, điều kiện dừng và cách operator điều tra. Lỗi “không rõ đã thực thi chưa” khác lỗi xác định chưa thực thi.

Không fallback provider B ngay sau timeout A khi chưa xác định A đã debit chưa. “Tăng availability” bằng double payment là phá tính đúng tài chính.

Circuit breaker hạn chế khuếch đại lỗi; không quyết định khoản tiền đang ở đâu. Dead-letter queue giữ việc chưa xử lý, không tự giải quyết nghĩa vụ với khách hàng.

## 8. Recovery cần tình huống phân biệt được lỗi

| Điểm ngắt | Câu hỏi phải trả lời | Bằng chứng cần có |
|---|---|---|
| Trước commit local intent | Client có thể gửi lại thế nào? | Operation identity và trạng thái không tạo effect |
| Sau provider effect, trước response | Có biết tiền đã di chuyển chưa? | Provider reference/query/reconciliation |
| Sau inbox write, trước business write | Event còn được xử lý tiếp không? | Durable progress và retry result |
| Sau business commit, trước publish | Có mất downstream notification không? | Outbox/recovery evidence |
| Sau publish, trước mark dispatched | Replay có post tiền lại không? | Consumer invariant và dedupe evidence |

Không cần một kiến trúc duy nhất cho mọi hệ thống. Cần chứng minh từng cửa sổ crash không mất hoặc nhân đôi nghĩa vụ.

## 9. Observability và privacy

Metric nên phân biệt received, accepted, processing, completed, failed-known và unknown. Theo dõi tuổi của unknown operations, tuổi backlog và unresolved monetary amount theo currency. Không cộng VND với USD trong một counter “money at risk”.

Log phải giúp nối operation với attempts, provider IDs, journal và đối soát mà không chứa PAN, CVC, access tokens hay giấy tờ định danh. Raw payload phục vụ audit cần access control và retention riêng, không mặc định gửi vào hệ thống log phổ thông.

## 10. Khi dùng / khi chưa dùng

Một component nhỏ có thể bắt đầu bằng database đơn và worker nội bộ. Đừng tách broker, orchestrator, saga service, database riêng trước khi chỉ ra boundary nào cần. Ngược lại, đừng che external effect trong một hàm rồi gọi mọi thứ là local transaction.

L2 phải giải thích được “unknown” mà không coi đó là failure mặc định. L3 phải thêm cutover, key retention, provider API version, replay schema cũ và operator permissions.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp độ trôi đồng hồ và tác động bất định mạng tới API tài chính.*

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API Gateway
    participant D as DB + Outbox
    C->>A: POST /transfer (Idempotency-Key)
    A->>D: Atomic Write (State + Outbox)
    Note over C,A: Timeout may lose ACK
    C->>A: Retry (Same Idempotency-Key)
    A-->>C: Cached Outcome (No Double Charge)
```

![Hình tổng hợp độ trôi đồng hồ và tác động bất định mạng tới API tài chính.](../assets/figures/15_distributed_clocks_truetime_wait.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`clocks-ntp`)](../docs/visual-lab/index.html#sim=clocks-ntp)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords

“idempotency scope retention payload conflict”, “transactional outbox inbox crash consistency”, “ambiguous commit payment timeout”, “Stripe webhook event ordering raw body signature”, “PostgreSQL serializable retry entire transaction”, “effectively once business effect”.

Thực hành: PR-L1-02, PR-L2-02 và PJ-L2-01 trong [[131 - Practice Problems by Level]] / [[132 - Project Briefs by Level]]. Đọc tiếp [[113 - Ledger Design and Invariants]], [[115 - Reconciliation Settlement and Treasury]], [[116 - Security Fraud and Financial Data]].
