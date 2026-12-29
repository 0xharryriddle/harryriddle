---
title: 121 - Fintech Value Chain and Business Models
tags: [fintech/business, fintech/value-chain]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Chuỗi giá trị fintech và mô hình kinh doanh

## Mục tiêu và nguồn

Đọc [[111 - Money Accounting and Financial Mathematics]] và [[112 - Payment Lifecycles and Rails]]. Nguồn [S18], [S22], [S26], [S36], [S37]; URL tại [[140 - Verified Source Register]]. Phân loại bên dưới là công cụ phân tích, không phải bản đồ giấy phép đủ cho một sản phẩm.

## 1. Phân tích theo actor, không theo chữ “fintech”

Một startup có thể là software vendor, payment intermediary, lender, broker, data provider hoặc kết hợp một số vai trò được phép. Nhãn “embedded finance”, “banking-as-a-service”, “AI finance” hay “neobank” không đủ xác định ai giữ tiền, có nghĩa vụ với khách hàng và chịu loss.

Trước khi vẽ architecture, trả lời: người sử dụng là ai; người trả tiền là ai; chủ thể được cấp quyền hoạt động là ai; tiền nằm ở đâu; ai quyết định; ai chịu loss; ai xử lý khiếu nại; ai cung cấp evidence cho regulator/đối tác?

Một tính năng API đơn giản có thể nằm trong business boundary phức tạp. Engineer phải biết phần nào mình cung cấp và phần nào cần một tổ chức được phép thực hiện.

## 2. Các vai trò chính

| Actor | Dịch vụ/giá trị cung cấp | Nguồn thu có thể có | Rủi ro cần làm rõ |
|---|---|---|---|
| Bank | Accounts, credit, payments theo phạm vi hoạt động | Net interest income, fees | Credit, liquidity, market, operations |
| Issuer | Công cụ/tài khoản phía cardholder | Fees, interchange, lãi nếu có cấp tín dụng | Fraud, credit tùy sản phẩm, servicing |
| Acquirer | Kết nối/settle cho merchant trong mô hình acquiring | Merchant fees sau pass-through và costs | Chargeback/merchant failure theo contract |
| Network/scheme | Rules và connectivity giữa participants | Network/processing/service fees | Reliability, participant/rule governance |
| PSP/processor/gateway | Acceptance, routing, integration, reports | Transaction/service/subscription fees | Integration, reconciliation, dependencies |
| Lender/servicer | Funding hoặc administration khoản vay | Interest hoặc servicing/origination fees | Credit hoặc operational risk theo vai |
| Broker/dealer | Agency execution hoặc principal trading | Commission/service fees hoặc trading results | Execution, inventory/capital, conduct |
| Exchange/data vendor | Marketplace/data/connectivity | Trading, connectivity/data/service fees tùy mô hình | Market integrity, availability, licensing |

Không cộng tất cả nguồn thu trong bảng thành P&L của một công ty. Một actor có thể không có nguồn thu nào đó do product/contract/jurisdiction.

Visa Annual Report 2025 phân biệt network với issuer/lender; interchange reimbursement fees nhìn chung từ acquirer sang issuer, tách khỏi fees Visa thu. Điều này bác bỏ cách nói “mọi phí thẻ là Visa ăn”. Đây là mô tả Visa, không chứng nhận mọi network có cùng mô hình. [S36]

JPMorgan Chase 2025 10-K phân biệt interest income/expense và noninterest revenue. Brokerage commissions được ghi nhận khi thực hiện giao dịch khách hàng theo policy được báo cáo; giá trị chứng khoán khách mua không phải toàn bộ commission revenue. [S37]

## 3. HFT nằm ở đâu?

HFT trading firm có thể kiếm trading PnL theo strategies/risk và cost base của mình; exchange bán dịch vụ thị trường; broker phục vụ execution cho khách; low-latency vendor bán công nghệ. Bốn business khác nhau có thể dùng cùng Rust, networking, queues và market data.

Nếu bạn xin vị trí market-data engineer, deliverable có thể là feed đúng, hồi phục tốt và licensing đúng, không phải alpha. Nếu vào execution/risk, correctness và permission quan trọng khác với dashboard doanh thu. Nếu làm infrastructure vendor, khách mua supportability/integration/evidence, không chỉ một latency number.

Học hệ thống nhanh hữu ích, nhưng business value của tốc độ phải đi qua fill quality, market access, cost và risk. Không suy từ “HFT” rằng công ty nào cũng cần FPGA ngay.

## 4. Ba luồng cần vẽ

Money flow: assets/liabilities và quyền sử dụng funds thay đổi ra sao?

Data flow: ai thấy PII, transaction history, credentials và market data; ai được lưu/chia sẻ lại?

Decision/control flow: ai có quyền approve, reject, reverse, change limit, halt, release funds và sửa journal?

Ba sơ đồ phải khớp. Một vendor không cầm tiền vẫn có thể ảnh hưởng payment instruction; một entity có access dữ liệu không tự có quyền dùng data để train model.

## 5. Business model không phải chỉ là pricing

| Mô hình | Đơn vị bán | Câu hỏi kiểm chứng |
|---|---|---|
| Usage-based | Transaction/API/event/volume | Retries/failed operations tính phí thế nào? |
| Subscription | Account/seat/module/kỳ | Ai dùng thường xuyên, điều gì duy trì renewal? |
| Spread/interest | Credit/FX/funding exposure | Gross spread còn gì sau vốn và losses? |
| Revenue share | Phần thu theo partner contract | Gross/net basis, deductions và audit quyền gì? |
| Enterprise license/service | Deployment/support/contract | Integration, procurement, SLA và exit costs? |

Không chọn model vì “dễ scale”. Mỗi cách định giá phân bổ risk giữa vendor và khách khác nhau. Phí theo volume có thể tăng cùng usage nhưng cũng tăng dependency costs; subscription có thể gặp heavy-user cost; revenue share cần đối soát phần chia.

## 6. Distribution và integration

Một bank/merchant có thể đã có giải pháp “đủ dùng”. Chuyển sang sản phẩm mới tốn integration, certification, data migration, training, procurement và risk acceptance. Những chi phí này có thể lớn hơn lợi ích của một feature mới — đó là giả thuyết cần tìm evidence, không thống kê ngành được khẳng định ở đây.

Engineer nên hỏi khách đang dùng gì, tại sao chưa thay, workaround nào mất thời gian/tiền, ai có budget và bước nào chặn adoption. Không dùng cuộc trò chuyện về interest để thay willingness to pay hay quyền ký hợp đồng.

## 7. Phân bổ tổn thất

Merchant fraud, cardholder fraud, chargeback, credit default, bank/partner failure và operational mistake có thể thuộc những điều khoản khác nhau. Reserve/collateral/indemnity giới hạn hoặc chuyển risk nhưng không làm risk biến mất.

Lập responsibility matrix có actor, trigger, obligation, deadline theo nguồn, remediation và evidence. Nếu chưa đọc contract thì để `unknown`; không suy luận trách nhiệm từ logo xuất hiện trên checkout.

Với Việt Nam, NĐ52/2024 quy định các dịch vụ trung gian thanh toán và điều kiện; sandbox NĐ94/2025 có phạm vi và điều kiện riêng. Không dịch máy “PSP” thành một giấy phép rồi coi đã xong. [S22][S26]

## 8. Lỗi business engineer hay mắc

- Lấy TPV làm revenue hoặc customer funds làm working capital tự do.
- Tối ưu approval rate nhưng bỏ fraud loss/chargeback và support.
- Tự xây ledger trước khi biết mình chỉ là reporting vendor.
- Tin “partner có license” nghĩa mình không có obligations.
- Dùng benchmark của data plane để chứng minh product-market fit.
- Gộp broker, exchange, market maker thành một business.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo kinh tế học giao dịch trong chuỗi giá trị fintech.*

```mermaid
flowchart LR
    User["End User / Merchant"] --> App["Fintech Front-End"]
    App --> PSP["PSP / Orchestrator"]
    PSP --> Net["Card Network / Rail"]
    Net --> Bank["Issuer / Sponsor Bank"]
    Bank --> Settle["Clearing & Settlement"]
```

![Hình tham khảo kinh tế học giao dịch trong chuỗi giá trị fintech.](../assets/figures/03_compounding_and_return_asymmetry.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ledger-finance`)](../docs/visual-lab/index.html#sim=ledger-finance)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords và học tiếp

“fintech value chain issuer acquirer network”, “payment facilitator processor gateway business model”, “agency brokerage principal trading”, “merchant discount rate interchange network fees”, “banking as a service responsibility matrix”, “data licensing redistribution rights”.

L0 phân biệt actors; L2 nối economics/obligations; L4 chốt build/buy/partner và ownership. Làm PR-L0-05, PR-L4-01 trong [[131 - Practice Problems by Level]]. Đọc [[122 - Unit Economics Pricing and Financial Risk]], [[123 - Vietnam and Global Regulatory Reading Map]], [[124 - Product Discovery and Build Buy Decisions]].
