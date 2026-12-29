---
title: 112 - Payment Lifecycles and Rails
tags: [fintech/payments, fintech/settlement]
aliases: []
created: 2026-09-14
updated: 2026-09-14
status: review
levels: [L0, L1, L2]
---

# Vòng đời thanh toán và payment rails

## Mục tiêu và nguồn

Tiên quyết: [[111 - Money Accounting and Financial Mathematics]]. L0 hiểu actors và vòng đời; L1 biểu diễn trạng thái; L2 nối settlement và recovery. Nguồn: [S10], [S11], [S12] là ví dụ Stripe; [S06] là ISO 20022; [S18] là CPMI. Không suy ra mọi nhà cung cấp hoạt động giống Stripe. Sổ nguồn: [[140 - Verified Source Register]].

## 1. Theo hai luồng thay vì một mũi tên “pay”

Luồng thông tin truyền yêu cầu, xác thực, chấp thuận, từ chối và báo cáo. Luồng giá trị làm thay đổi quyền/nghĩa vụ và số dư tại các tổ chức tham gia. Hai luồng có thể khác thời điểm và khác hệ thống.

Một app báo “thành công” trong khi merchant chỉ có khoản phải thu là tình huống cần biểu diễn được, không nhất thiết là bug. Bug là trình bày khoản phải thu như tiền đã settlement mà không có căn cứ.

Payer là người trả; payee là người nhận. PSP cung cấp dịch vụ thanh toán. Issuer phát hành công cụ thanh toán trong mô hình thẻ; acquirer phục vụ phía chấp nhận thanh toán. Network/scheme đặt quy tắc và kết nối các bên. Một công ty có thể kiêm nhiều vai, nên phân loại theo trách nhiệm trong giao dịch, không theo thương hiệu.

## 2. Card lifecycle không chỉ có pending/success/failed

| Khái niệm | Ý nghĩa cần phân biệt | Không được suy ra |
|---|---|---|
| Authentication | Kiểm tra danh tính/khả năng xác thực giao dịch | Đã cho phép thanh toán hay hết gian lận |
| Authorization | Chấp thuận/giữ khả năng thu trong phạm vi scheme/provider | Merchant đã nhận tiền cuối cùng |
| Capture | Yêu cầu thu khoản đã được authorize, nếu method hỗ trợ | Không thể có refund/dispute |
| Clearing | Truyền, đối chiếu, xác nhận và có thể net nghĩa vụ | Mọi bên đã settlement |
| Settlement | Thực hiện nghĩa vụ theo hệ thống/rulebook | Không thể phát sinh nghĩa vụ mới do tranh chấp |
| Payout | Provider chuyển số dư đủ điều kiện cho merchant | Tương ứng đúng một customer payment |

CPMI định nghĩa clearing và settlement theo nghiệp vụ hạ tầng; cách provider dùng từ “settled” trong dashboard có thể hẹp hơn hoặc khác lớp. Lưu raw status và lớp nghiệp vụ mà bạn suy ra. [S18]

Stripe PaymentIntent có các trạng thái như `requires_payment_method`, `requires_action`, `processing`, `requires_capture`, `succeeded`, `canceled`. SetupIntent phục vụ thiết lập phương thức cho tương lai, không phải thu tiền. Đây là hai object khác mục tiêu dù có các tên trạng thái tương tự. [S10]

## 3. Authorization hold có hạn và tùy method

Một hold cho phép capture sau. Deadline phụ thuộc card network, loại giao dịch, vùng và method; không hard-code “luôn bảy ngày”. Stripe cung cấp `capture_before` trên card charge để xác định expiry. Không phải payment method nào cũng hỗ trợ separate authorization/capture. [S11]

Partial capture, multiple captures và release phần dư phải đọc theo method/account capabilities. Refund là nghiệp vụ sau thu tiền; void/cancel authorization giải phóng hold trước thu; dispute/chargeback là quy trình tranh chấp khác. Gộp chúng thành “negative payment” sẽ bỏ mất quyền, phí và thời hạn.

Nếu UI đang nói “hoàn tiền”, cần biết là đã tạo refund request, provider đã xác nhận, hay người trả đã nhận credit. UX phải giải thích trạng thái chưa chắc chắn thay vì dùng một timestamp giả cho mọi lớp.

## 4. Các loại rail để so sánh

| Họ cơ chế | Câu hỏi kiến trúc chính | Rủi ro phải mô hình |
|---|---|---|
| Card | Ai authorize, capture, settle; quyền dispute ra sao? | Expiry, duplicate capture, chargeback, network rules |
| Credit transfer / push payment | Ai ra lệnh chuyển; người nhận được credit khi nào? | Sai người nhận, duplicate instruction, recall/return theo rulebook |
| Direct debit / pull payment | Căn cứ nào cho phép bên nhận thu tiền? | Mandate, return, insufficient funds, quyền phản đối |
| Fast payment | Tốc độ/availability ở lớp user và interbank khác nhau không? | Liquidity, fraud, vận hành ngoài giờ |
| Cross-border | Có những tổ chức, đồng tiền và jurisdiction nào? | FX, cut-off, sanctions screening, phí trung gian, thiếu reference |

Bảng là framework phân tích, không nói tất cả rails trong một hàng có cùng finality. “Instant” mô tả trải nghiệm/tốc độ ở một boundary; phải tra scheme để biết interbank settlement, reversal và liquidity model. [S18]

## 5. ISO 20022 và QR không thay thế rail

ISO 20022 mô tả methodology, business dictionary và message models, có quy tắc sinh syntax như XML/ASN.1. Chuẩn không tự di chuyển tiền, không cấp quyền truy cập hệ thống thanh toán, và không khiến hai message hợp lệ XML có cùng semantics. [S06]

Đọc message phải biết business process, phiên bản, market practice và mandatory/optional fields của scheme. Giữ nguyên identifiers để đối soát; không ép mọi reference vào một UUID nội bộ rồi vứt bản gốc.

QR là cách mã hóa/truyền thông tin khởi tạo thanh toán trong nhiều sản phẩm. Đọc được QR không chứng minh giao dịch đã thanh toán; ảnh biên lai cũng không phải bằng chứng settlement. Đây là yêu cầu thiết kế niềm tin: dùng nguồn trạng thái đã được xác thực.

## 6. Payout là tổng hợp, không một-một

Payout có thể gom nhiều payments, trừ fees/refunds và mang điều chỉnh khác. Stripe phân biệt automatic payout reconciliation với manual/instant payouts; không đảm bảo lấy một payout bất kỳ sẽ biết ngay từng giao dịch thành phần. [S12]

Vì vậy mô hình dữ liệu cần phân biệt customer payment, charge/capture, balance transaction, refund, dispute và payout. Không dùng payout ID làm ID duy nhất của mọi payment.

Một report “sales hôm nay” và bank credits hôm nay có thể khác vì cut-off, timezone, pending availability và fees. Đối soát phải phân loại chênh lệch có giải thích, không đòi hai tổng luôn bằng nhau.

## 7. Tính đúng theo level

L0: vẽ được actor và trạng thái mà không đồng nhất request với settlement.

L1: chốt state machine một provider/method; ghi reason codes, reference, timeout và cancellation policy. Không hứa state machine phổ quát cho toàn fintech.

L2: thêm refund một phần, callbacks trùng/sai thứ tự, reconciliation, người dùng bỏ flow giữa chừng và payout thiếu reference.

L3: thêm schema migration, provider switch, cutoff/holiday, outage và trách nhiệm hoàn trả; cân nhắc risk khi xử lý thanh toán ngoài giờ treasury.

## 8. Failure modes

- `succeeded` bị đổi thành `failed` bởi webhook cũ: xử lý event arrival như business order.
- Hoàn tiền hai lần khi retry: thiếu business identity và giới hạn cumulative refund.
- Chuyển provider sau timeout: không biết effect ở provider cũ.
- Capture sau expiry: deadline hard-code, thiếu source current state.
- Merchant báo “thiếu tiền”: report đang so gross sales với net payout hoặc nhầm ngày.
- XML hợp lệ nhưng bị đối tác reject: chưa tuân usage guideline, không phải cứ ISO là interoperate.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo toán tài chính đi kèm vòng đời thanh toán.*

```mermaid
stateDiagram-v2
    [*] --> Initiated
    Initiated --> Authorized
    Authorized --> Captured
    Authorized --> Reversed
    Captured --> Settled
    Settled --> Refunded
    Initiated --> PendingUnknown
    PendingUnknown --> Settled
    PendingUnknown --> Failed
```

![Hình tham khảo toán tài chính đi kèm vòng đời thanh toán.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords và bài tự làm

“payment authorization capture clearing settlement payout”, “issuer acquirer payment scheme processor”, “payment mandate direct debit return”, “ISO 20022 business model message usage guideline”, “settlement finality versus chargeback”, “gross sales net payout reconciliation”.

Bài tập: PR-L0-03, PR-L1-03; project PJ-L1-02 trong [[131 - Practice Problems by Level]] và [[132 - Project Briefs by Level]]. Đọc tiếp [[114 - Reliable Financial APIs and Events]], [[115 - Reconciliation Settlement and Treasury]], [[121 - Fintech Value Chain and Business Models]].
