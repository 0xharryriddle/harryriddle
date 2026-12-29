---
title: 117 - Lending Credit and Model Risk
tags: [fintech/credit, data/model-risk]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Cho vay, vận hành khoản vay và rủi ro mô hình

## Mục tiêu và nguồn

Tiên quyết: [[111 - Money Accounting and Financial Mathematics]], [[113 - Ledger Design and Invariants]], [[116 - Security Fraud and Financial Data]]. Nguồn [S21] Basel 2025 về credit-risk management; [S30] Basel 2015 về expected credit losses; [S27]–[S29] cho ranh giới dữ liệu tại Việt Nam. Tra [[140 - Verified Source Register]]. Đây là kiến thức engineering, không tư vấn cho vay hoặc công thức trích lập VAS/IFRS đầy đủ.

## 1. Lending là vòng đời dài hơn một lần scoring

Origination gồm application, identity/eligibility, dữ liệu, underwriting, quyết định, offer và chấp thuận. Disbursement chuyển giá trị ra ngoài. Servicing quản lý số dư gốc, lãi/phí, lịch trả, payments, statements, modifications, delinquency và closure.

Loan approval không có nghĩa đã giải ngân. Disbursement request timeout không có nghĩa được an toàn gửi lại với một ID khác. Lending dùng lại các bài học idempotency và external reconciliation của payments.

Lender là bên giữ credit exposure theo cấu trúc đã xác định. Originator, broker/introducer, servicer, funding partner và P2P platform có thể là các chủ thể khác nhau. Hợp đồng và luật quyết định trách nhiệm, không phải nhãn “lending app”.

## 2. Underwriting và khả năng trả nợ

Basel hướng dẫn credit-granting criteria, mục đích/cấu trúc khoản vay, nguồn trả nợ, approvals và administration/monitoring liên tục. Credit files và responsibility segregation không phải việc phụ sau khi model trả score. [S21]

Một decision cần input snapshot đúng thời điểm, policy/model version, reason, authority/approval và overrides. Nếu applicant cập nhật thu nhập sau decision, không được ghi đè rồi khiến audit tưởng thông tin mới đã có từ đầu.

Không đưa protected/sensitive attributes vào quyết định thật dựa trên một bài học. Data permissions, fairness, explainability và nghĩa vụ thông báo theo jurisdiction cần review chuyên môn.

## 3. Gốc, lãi, phí và các loại balance

Principal outstanding là gốc chưa trả theo contract. Accrued interest là lãi đã phát sinh nhưng chưa được xử lý theo trạng thái thu/ghi nhận. Fees, penalties, delinquent amounts và written-off balances cần semantics riêng.

“Outstanding balance” nếu không có định nghĩa có thể khiến app, collections và finance nói ba con số khác nhau. Chốt một data dictionary và report time axis.

Một payment đến cần allocation policy: phần nào vào fee, interest, principal; handling với overpayment, partial payment, early repayment và reversal. Thứ tự không phải engineering tự chọn cho sản phẩm thật; phải bám hợp đồng/luật và version.

## 4. Lịch trả và lãi suất: mô hình học tập

Nếu khoản vay có gốc P, lãi kỳ cố định i, trả đều cuối kỳ trong n kỳ, không phí/rounding/default, payment lý thuyết A = P×i/[1−(1+i)^(−n)]. Khi i=0, A=P/n. Đây là annuity formula trong điều kiện nêu, không là APR công bố.

Real schedule cần day count, calendar adjustments, rounding từng kỳ, kỳ đầu/cuối lệch độ dài, grace period và policy khi trả sớm. Không chia APR cho 12 rồi khẳng định đã mô phỏng đúng mọi khoản vay.

Dùng [[111 - Money Accounting and Financial Mathematics]] để phân biệt lãi đơn, lãi kép, nominal/effective rate. Chưa có convention hợp đồng thì ghi assumption, không viết “ngân hàng luôn tính như thế”.

## 5. Expected loss: phân biệt mô hình đơn giản và kế toán

Một mô hình một kỳ đơn giản: EL = PD × LGD × EAD. PD là xác suất default trong horizon đã chốt; LGD là tỷ phần loss conditional on default; EAD là exposure tại default. Tích này là xấp xỉ phù hợp khi định nghĩa/giả định về conditional quantities được chốt; với đại lượng ngẫu nhiên tương quan, không tùy tiện thay expectation của tích bằng tích expectations.

Ví dụ tự tạo: EAD 10.000.000 VND, PD 2%, LGD 60%, cố định theo mô hình một kỳ, cho EL 120.000 VND. Đây không phải khoản dự phòng bắt buộc hay benchmark portfolio.

Accounting ECL có thể cần probability-weighted cash shortfalls, timing/discounting, forward-looking information và framework áp dụng. Basel guidance nhấn mạnh thông tin forward-looking có căn cứ và validation. Không gọi PD×LGD×EAD một kỳ là triển khai IFRS 9. [S30]

Allowance accounting, unexpected loss/capital và liquidity buffer là các khái niệm khác nhau. Một reserve cash lớn không tự sửa model credit-risk sai; một allowance không tự cung cấp cash để trả nghĩa vụ hôm nay.

## 6. Dữ liệu và nhãn

| Vấn đề | Hậu quả | Điều cần lưu/kiểm tra |
|---|---|---|
| Feature có sau approval | Look-ahead leakage | Event time, availability time, cutoff decision |
| Default label chưa trưởng thành | Đánh tốt nhầm cohort mới | Performance window và censoring |
| Chỉ có nhãn accepted applicants | Selection bias | Population/approval policy và missing outcomes |
| Policy thay giữa các cohort | So sánh không cùng điều kiện | Policy/model version, channel, product |
| Payment reversal bị bỏ | Balance/DPD sai | Posting và external return evidence |

Không coi rejected applicants là defaults hoặc good loans chỉ để lấp nhãn. Reject inference là chủ đề cần assumptions và kiểm định riêng, không có “label thật” tự sinh ra từ model.

Days past due cần định nghĩa due date, outstanding overdue, calendar và cách treatment partial repayments. Một field `dpd` không đủ giải thích delinquency nếu contract thay đổi mà không có history.

## 7. Metric phải gắn quyết định và economics

AUC đo ranking theo mẫu; calibration đo score có gần probability quan sát không; approval rate là tỷ lệ chấp thuận theo denominator; default/loss rate theo count khác theo exposure. Vintage/cohort analysis theo thời điểm giải ngân giúp tránh so cohort mới với cohort đã có đủ thời gian xấu đi.

Thêm realized/expected margin, funding cost, collections cost, recoveries và customer impact. Không kết luận model A tốt hơn chỉ vì AUC cao khi policy và approved population khác nhau.

“Challenger thắng champion” phải xác định dataset, time window, metric, uncertainty và constraints. Offline result là điều kiện xem xét, không quyền tự động đổi credit policy production.

## 8. Model-risk và operations

Basel yêu cầu policies/procedures để validate models dùng cho ECL và sound credit-risk processes. [S30] Tổng hợp engineering: giữ lineage, reproducible features, versioned decision, drift monitoring, overrides có audit, fallback được phê duyệt và rollback với impacted-population analysis.

Nếu model/data source down, fallback không mặc định approve hết hoặc reject hết. Chọn theo product risk, contractual obligations và policy owner. Với bài học, bạn phải nêu điều kiện refuse/hold/manual-review rõ.

Collections cần giao tiếp/đối xử theo luật và hợp đồng. Giáo trình không hướng dẫn quấy rối, thu thập dữ liệu người thân hoặc scrape danh bạ. Bài tập chỉ dùng synthetic identities.

## 9. Failure modes

- Report collection rate cao do bỏ loans written off khỏi denominator.
- Trả tiền có reversal nhưng loan đóng vĩnh viễn.
- Default rate thấp ở cohort chưa đủ maturity bị trình bày như model tốt.
- Thu nhập cập nhật sau decision làm history không tái lập.
- ECL bị trộn với regulatory capital hoặc cash reserve.
- Policy đổi nhưng historical replay chạy bằng rule mới.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp đánh đổi Precision/Recall trong mô hình rủi ro tín dụng.*

```mermaid
flowchart LR
    Data["Point-in-Time Features"] --> PD["PD Model"]
    Data --> LGD["LGD & EAD"]
    PD --> EL["Expected Loss = PD * LGD * EAD"]
    LGD --> EL
    EAD["Exposure"] --> EL
    EL --> Gov["Model Validation & Drift"]
```

![Hình tổng hợp đánh đổi Precision/Recall trong mô hình rủi ro tín dụng.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Lộ trình và keywords

L0 hiểu lifecycle/claim; L1 tính schedule trong assumptions; L2 servicing/reconciliation; L3 model validation/governance; L4 funding structure và risk appetite xuyên đối tác.

“loan origination servicing disbursement”, “amortization schedule day count effective interest”, “PD LGD EAD expected loss assumptions”, “credit vintage analysis censoring reject inference”, “ECL forward looking model validation”, “credit policy override audit trail”.

Bài PR-L2-04, PJ-L2-03 trong [[131 - Practice Problems by Level]] / [[132 - Project Briefs by Level]]. Đọc tiếp [[122 - Unit Economics Pricing and Financial Risk]], [[123 - Vietnam and Global Regulatory Reading Map]].
