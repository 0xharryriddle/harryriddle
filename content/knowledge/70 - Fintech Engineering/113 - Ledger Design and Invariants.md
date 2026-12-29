---
title: 113 - Ledger Design and Invariants
tags: [fintech/ledger, systems/correctness]
aliases: []
created: 2026-09-14
updated: 2026-09-14
status: review
levels: [L1, L2, L3]
---

# Ledger: mô hình tiền trước, storage sau

## Mục tiêu và tiên quyết

Đọc [[111 - Money Accounting and Financial Mathematics]] và [[114 - Reliable Financial APIs and Events]]. Nguồn: [S04], [S13] mô tả TigerBeetle; [S05] mô tả PostgreSQL isolation. Phần kiến trúc là tổng hợp engineering, không khẳng định phải dùng một database cụ thể. Xem [[140 - Verified Source Register]].

## 1. Phân biệt ba sản phẩm thường bị gọi chung là ledger

Operational subledger giữ số dư/nghĩa vụ chi tiết phục vụ sản phẩm. General ledger phục vụ tổng hợp kế toán theo chart of accounts và quy trình đóng kỳ. Event log giữ lịch sử sự kiện. Một sản phẩm có thể nối cả ba, nhưng không có phép suy ra tự động “có Kafka là có sổ kế toán”.

Một order event chưa chắc là một posting. Một transfer ghi sổ chưa chắc là một bank movement. Một journal balanced chưa chắc đúng account. Chốt điều nào là nguồn sự thật cho mỗi câu hỏi trước khi chọn database.

## 2. Bất biến tối thiểu của mô hình học tập

| Bất biến | Ý nghĩa | Điều nó chưa chứng minh |
|---|---|---|
| Journal cân trong cùng đơn vị hạch toán | Debit và credit bảo toàn theo mô hình | External funds có thật |
| Unique business operation | Một operation không sinh effect lần hai | Hai IDs khác nhau có cùng ý định |
| Currency và account hợp lệ | Không trộn đơn vị hoặc loại account sai | Rate/fee đã đúng hợp đồng |
| Policy số dư được giữ | Không chi vượt funds nếu sản phẩm cấm | Mọi sản phẩm đều phải cấm negative balance |
| History có provenance | Sửa sai có căn cứ và trace được | Mọi input gốc đều đáng tin |
| Atomic posting | Không lộ journal nửa chừng | Atomicity với ngân hàng bên ngoài |

Không áp đặt “mọi số dư luôn không âm”: credit/overdraft/receivable và normal balance cần chính sách theo account type. Quy định tài chính phải được biểu diễn chính xác, không thay bằng invariant nghe an toàn nhưng sai sản phẩm.

## 3. Posted, pending và available

Posted là điều đã được ghi nhận theo ledger contract. Pending là phần đang giữ/chờ giải quyết theo workflow. Available là số được phép sử dụng theo policy, có thể bị ảnh hưởng bởi holds, reserves, limits và trạng thái account.

Công thức available = posted − holds chỉ là một mô hình đơn giản cho một phía số dư; không dùng nó cho mọi account có debit/credit semantics khác nhau. Lưu formula/policy version khi nó ảnh hưởng quyết định cấp tiền.

Hai pending operations có thể tranh chấp cùng funds. Bảo vệ balance lúc post là quá muộn nếu sản phẩm đã hứa reserve thành công trước đó. Reservation phải tham gia invariant ngay ở bước được chấp nhận.

## 4. Ví dụ vendor: two-phase transfers

TigerBeetle hỗ trợ reserve pending rồi resolve bằng post, void hoặc expire. Pending không làm thay đổi các counters posted; completion được biểu diễn bằng transfer mới, không sửa record cũ. Pending chỉ được post hoặc void một lần. [S13]

“Từ two-phase” ở đây không có nghĩa tự có distributed two-phase commit với hệ thống ngân hàng của bạn. Một hold local và một charge external vẫn là hai miền authority.

Điểm phiên bản dễ gây lỗi: tài liệu phân biệt clients trước 0.16.0 với semantics `AMOUNT_MAX` ở bản mới khi post toàn bộ pending amount. Không chép ví dụ amount=0 từ bài cũ vào client mới mà chưa đối chiếu. Note này không triển khai API; người học phải pin đúng version nếu chọn vendor. [S13]

## 5. Sửa sai mà không xóa lịch sử

Một pattern hữu ích là journal đã post bất biến; correction tạo reversal/adjustment có liên kết với posting gốc và reason. Điều này giữ trace giữa trước và sau, nhưng không tự đáp ứng mọi quy định retention/privacy.

Không dùng DELETE để “làm cho balance đúng” khi không thể giải thích lỗi gốc. Đồng thời không nhét PII vào immutable financial log nếu có thể tách bằng reference được bảo vệ. Audit retention và quyền dữ liệu phải được thiết kế cùng nhau.

Một correction cần actor, approval nếu policy yêu cầu, original reference, amount/currency, effective date, recorded time và căn cứ. Backdating effective date khác giả mạo recorded time.

## 6. Event time, effective date, recording time

Bank statement có value date; provider event có created time; bạn có receive time; ledger có commit sequence. Không có lý do bắt chúng bằng nhau. Chốt report dùng time axis nào.

Close period nghĩa các workflows điều chỉnh phải theo chính sách đã phê duyệt, không phải đơn giản cấm mọi late event. Late external evidence có thể tạo adjustment kỳ hiện tại hoặc quy trình restatement; kế toán/domain owner quyết định, engine lưu bằng chứng.

## 7. Concurrency và replay

Một balance cache có thể phục vụ đọc, nhưng quyền spend cần một authority và invariant rõ ràng. Async cache update không đủ để ngăn chi đồng thời vượt số dư.

Chọn database transaction boundary theo cả journal và dedupe state. Serializable isolation không tự làm HTTP provider call rollback được; tham chiếu [S05] và note 114.

Replay business events để rebuild projections phải giữ schema/logic version. Nếu replay chạy rule tính fee mới lên sự kiện cũ, bạn có thể tạo lịch sử “đẹp” nhưng khác lịch sử thật. Lưu quyết định đã chốt và dữ liệu đầu vào cần thiết; phân biệt reprocessing để nghiên cứu với authoritative rebuild.

Determinism chỉ có nghĩa khi inputs đầy đủ: ordered commands, config, prices, timestamps dùng cho quyết định và external outcomes. “Cùng input trả cùng output” không hữu ích nếu input bỏ qua random source hay wall clock.

## 8. Chọn storage và tổ chức hệ thống

| Lựa chọn | Khi có lý | Câu hỏi cần thử nghiệm |
|---|---|---|
| Relational DB + constraints | Miền sản phẩm rõ, cần truy vấn/transaction chung | Invariant có được giữ dưới concurrent writers không? |
| Financial database chuyên dụng | Posting/limits là core cần semantics đã định | Integration, account model, recovery và version có phù hợp không? |
| Event log + projections | Cần distribution/rebuild/audit evidence | Ai giữ authoritative balance và atomic journal? |

Không lấy throughput vendor để dự báo capacity sản phẩm. Chọn workload, event mix, durability và access patterns thật rồi benchmark. Chưa có workload thì chưa có “database nhanh nhất”.

## 9. Failure modes và evidence

- Negative available ngoài policy: concurrent holds không cùng authority.
- Snapshot cộng replay double-post: không pin last applied sequence và identity.
- Journal có account đúng nhưng tenant sai: thiếu authorization boundary.
- Sổ phục hồi đúng số dư cuối nhưng thiếu journal: chỉ kiểm tra totals, mất lịch sử.
- Adjustment không có original reference: vận hành đang sửa số mà không giải trình.
- Dedupe record bị xóa sớm: late replay tạo effect mới.

Bằng chứng nên gồm invariant tests, histories qua crash, reconciliation khác nguồn, state before/after restart và exact monetary equality theo currency. Test suite chạy xanh không chứng nhận chart of accounts hợp pháp.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp kèm mô phỏng bất biến sổ kép bằng đơn vị nguyên.*

```mermaid
flowchart LR
    Req["Idempotent Command"] --> Tx["Atomic Ledger Tx"]
    Tx --> Dr["Debit Legs"]
    Tx --> Cr["Credit Legs"]
    Dr --> Inv["Invariant: Sum(Dr) == Sum(Cr)"]
    Cr --> Inv
    Inv --> Audit["Append-Only Journal"]
```

![Hình tổng hợp kèm mô phỏng bất biến sổ kép bằng đơn vị nguyên.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords / bước tiếp

“operational subledger general ledger event sourcing”, “double entry ledger invariants reservation pending posted available”, “immutable journal reversal effective date posting date”, “TigerBeetle two phase transfers AMOUNT_MAX”, “serializable write skew financial ledger”.

Bài tập PR-L1-01, PR-L2-01; project PJ-L1-01 trong [[131 - Practice Problems by Level]] / [[132 - Project Briefs by Level]]. Đọc tiếp [[115 - Reconciliation Settlement and Treasury]], [[116 - Security Fraud and Financial Data]], [[122 - Unit Economics Pricing and Financial Risk]].
