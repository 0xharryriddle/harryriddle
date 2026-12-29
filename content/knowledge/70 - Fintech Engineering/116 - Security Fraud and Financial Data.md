---
title: 116 - Security Fraud and Financial Data
tags: [fintech/security, fintech/fraud, data/privacy]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L1, L2, L3, L4]
---

# Bảo mật, fraud, AML và dữ liệu tài chính

## Mục tiêu và phạm vi

Tiên quyết: [[112 - Payment Lifecycles and Rails]], [[114 - Reliable Financial APIs and Events]]. Bài tách controls kỹ thuật, quyết định rủi ro và nghĩa vụ pháp lý. Nguồn [S03], [S14], [S15], [S25], [S27]–[S29], [S34]; URL và phiên bản tại [[140 - Verified Source Register]]. Đây không phải hướng dẫn tự chứng nhận compliance.

## 1. Bốn câu hỏi khác nhau

Authentication: chủ thể nào đang trình credentials? Authorization: chủ thể đó được làm gì với resource này? Consent: người có quyền dữ liệu đã cho phép mục đích/phạm vi nào khi căn cứ này được yêu cầu? Risk decision: hành động có được chấp nhận theo policy hiện tại không?

Đăng nhập đúng không tự có quyền refund tenant khác. Đồng ý đọc số dư không phải đồng ý gửi payment. Signature webhook hợp lệ chỉ chứng minh message qua cơ chế xác minh tương ứng, không chứng minh event còn mới hoặc chưa được xử lý. [S03][S34]

## 2. Threat model theo asset và action

| Asset/action | Nguy cơ | Control engineering phải thiết kế |
|---|---|---|
| Customer funds | Chuyển sai người, lặp payment, privileged abuse | Authorization theo resource, limits, approval, audit |
| PII/financial history | Lộ qua log, export, analytics hoặc vendor | Data minimization, scoped access, retention và lineage |
| Credentials/keys | Token bị đánh cắp, scope quá rộng | Secret management, rotation, short-lived access theo contract |
| Ledger adjustments | Sửa tiền không trace được | Reason, original reference, segregation of duties |
| External events | Forgery, replay, out-of-order | Verify, durable intake, dedupe và transition policy |
| Risk model | Leakage, stale features, unsupported score | Model/version controls, monitoring, fallback được duyệt |

Không có control nào chỉ cần “bật encryption” là xong. Encryption at rest không ngăn một service account có quyền đọc/export toàn bộ dữ liệu; audit log không ngăn user có quyền quá rộng.

## 3. Card data và PCI

PCI SSC công bố PCI DSS v4.0.1 là bản sửa giới hạn của v4.0, không thêm/bớt requirements; mốc future-dated requirements 31/03/2025 không bị lùi. [S15]

Đợt research này xác minh công bố phiên bản và mốc, chưa đọc toàn bộ standard sau license gate. Vì vậy không cung cấp checklist “đạt PCI” hoặc tự kết luận SAQ nào áp dụng.

Nguyên tắc học tập: không thu PAN/CVC thật, không dựng kho card data, dùng opaque fixture identifiers. Trong sản phẩm thật, hosted/tokenized collection có thể thay đổi phạm vi phải đánh giá; tokenization không tự miễn mọi trách nhiệm. Phạm vi phải xác nhận với đối tác/acquirer và assessor phù hợp.

## 4. Open banking: consent lifecycle và high-security API

UK Open Banking Account Information Consent phân biệt bước AISP xin consent cho dữ liệu cần thiết với authentication tại ngân hàng quản lý tài khoản (ASPSP). Purpose, data scope và expiry phải được làm rõ theo guidelines này. Không áp nguyên các kỳ hạn UK sang Việt Nam. [S34]

FAPI 2.0 Security Profile là profile OAuth 2.0 cho các APIs giá trị cao, có requirements cho confidential clients và sender-constrained tokens. Phải đọc chính profile, attacker model và implementation requirements; một access token bearer “có OAuth” chưa chứng minh đạt FAPI. [S14]

Khi thiết kế consent record, hỏi: ai chấp thuận, cho legal entity nào, purpose gì, accounts/data fields nào, hiệu lực từ/khi nào, revocation được truyền ra sao, và các downstream copies phải xử lý thế nào? Những câu này không được thay bằng một boolean `consented`.

## 5. Fraud khác AML

Fraud controls tìm/giảm thiệt hại do gian lận hoặc lạm dụng. AML/CFT bao gồm nhận biết, đánh giá rủi ro, theo dõi và báo cáo theo nghĩa vụ. Một payment không gây loss trực tiếp vẫn có thể cần AML review; một fraud false positive không có nghĩa khách là tội phạm.

FATF Recommendations cung cấp khung risk-based approach, customer due diligence, record keeping, third-party reliance, suspicious transaction reporting và confidentiality. Bản PDF đọc được ghi Updated October 2025; [S40] cho thấy có cập nhật tháng 6/2026. Không gọi bản PDF cũ là bản mới nhất. [S25][S40]

Tại Việt Nam, Luật 14/2022/QH15 được đối chiếu ở bản gốc, gồm trách nhiệm của đối tượng báo cáo về kết quả nhận biết khách hàng qua bên thứ ba. Mua KYC API không chuyển toàn bộ trách nhiệm ra ngoài. Tình trạng sửa đổi và căn cứ áp dụng đọc cùng [[123 - Vietnam and Global Regulatory Reading Map]]. [S27]

## 6. Đánh giá fraud model bằng chi phí, không chỉ accuracy

Gọi TP là fraud bị bắt đúng, FP là giao dịch hợp lệ bị đánh dấu, FN là fraud bị bỏ sót, TN là giao dịch hợp lệ không bị đánh dấu. Precision = TP/(TP+FP), recall = TP/(TP+FN), false-positive rate = FP/(FP+TN). Nếu denominator bằng zero, metric không xác định theo mẫu đó, không điền zero tùy tiện.

Ví dụ tự tạo, không phải benchmark: 10.000 giao dịch có 100 fraud; model bắt 80 fraud và đánh nhầm 99 giao dịch hợp lệ. Recall là 80%, FPR là 1%, nhưng precision chỉ khoảng 44,69%. Base rate làm thay đổi ý nghĩa của alert rate.

Đây là số học trên một fixture giả định, không chứng minh model nào tốt. Production decision còn cần transaction amount, loss severity, recovery probability, review cost, conversion impact và customer harm. Precision theo count có thể khác precision theo value.

Chốt time window, label maturity và cohort. Chargebacks/returns có độ trễ: giao dịch hôm qua chưa có fraud report không được mặc định là negative label đáng tin. Training trên features chỉ có sau quyết định là leakage.

## 7. AI trong fintech phải nằm trong control boundary

AI có thể hỗ trợ xếp hạng case, trích xuất dữ liệu, phát hiện bất thường, dự báo liquidity hoặc giải thích cho analyst. Đây là hướng ứng dụng đề xuất, không phải lời khẳng định AI tăng lợi nhuận trong mọi môi trường.

Không để mô hình ngôn ngữ tự tạo beneficiary, thay journal, duyệt tín dụng hoặc gửi báo cáo pháp lý chỉ bằng văn bản tự sinh. Outputs cần typed contract, authorization độc lập, validation, provenance và người chịu trách nhiệm phù hợp.

Model score là estimate theo dữ liệu/phiên bản, không phải probability đã calibration chỉ vì nằm trong [0,1]. Drift, adversarial inputs, confidence và abstention cần được kiểm tra. Human-in-the-loop cũng có queue capacity và response time; không gọi là mitigation nếu không có người/nguồn lực xử lý.

## 8. Privacy và financial audit phải thiết kế cùng nhau

Luật 91/2025/QH15: im lặng không phải đồng ý; có các trường hợp xử lý không cần sự đồng ý tại Điều 19 và có chuyển tiếp tại Điều 39. NĐ356/2025 có quy định về dữ liệu nhạy cảm và xử lý dữ liệu trong lĩnh vực tài chính/ngân hàng; Điều 42 nêu NĐ13/2023 hết hiệu lực từ khi nghị định mới có hiệu lực. [S28][S29]

Không diễn giải thành “xóa mọi giao dịch khi khách rút consent”. Cần xác định căn cứ, retention obligation, loại dữ liệu và phạm vi; legal/compliance xác nhận. Engineering nên tách financial facts khỏi identifiers/PII khi phù hợp, kiểm soát các bản sao trong backups, analytics và ML datasets.

Mọi export cần purpose, access scope và evidence. Nhật ký audit không nên trở thành bản sao thứ hai của tất cả PII; lưu metadata cần thiết và có cơ chế truy cập nội dung gốc an toàn.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp hiệu ứng base-rate làm sụp đổ Precision khi gian lận hiếm.*

```mermaid
flowchart LR
    Ev["Transaction Event"] --> F["Auth + Device + Velocity"]
    F --> Sc["Risk Model Score"]
    Sc --> Th["Threshold Policy"]
    Th --> Allow["Allow"]
    Th --> Step["Step-Up / Review"]
    Th --> Block["Block + Audit Log"]
```

![Hình tổng hợp hiệu ứng base-rate làm sụp đổ Precision khi gian lận hiếm.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Failure modes để tự kiểm tra

- Admin đã đăng nhập vẫn chỉnh được account khác tenant: thiếu authorization theo resource.
- Consent hết hạn nhưng scheduled sync còn chạy: kiểm tra quyền chỉ lúc login.
- Model tốt trên retrospective data nhưng fail online: features/labels không point-in-time.
- Analyst backlog tăng mà dashboard fraud rate giảm: đang bỏ case chưa adjudicate khỏi denominator.
- KYC vendor trả pass nhưng danh tính/account owner không khớp: API result bị coi là quyền giao dịch.
- “Đã mã hóa” nhưng support export toàn bộ lịch sử: controls không chạm privileged path.

## Chuẩn đầu ra và keywords

L1 dựng threat/data-flow map và kiểm tra authorization; L2 xử lý consent revocation và case lifecycle; L3 kiểm soát model/privileged actions; L4 đặt responsibility map với pháp lý và đối tác.

Keywords: “authentication authorization consent distinction”, “FAPI 2.0 sender constrained tokens confidential client”, “CDD beneficial ownership third party reliance”, “fraud base rate precision recall delayed labels”, “data controller processor purpose limitation”, “model calibration abstention financial risk”.

Thực hành PR-L1-05, PR-L2-05 và PR-L3-04 ở [[131 - Practice Problems by Level]]. Đọc tiếp [[117 - Lending Credit and Model Risk]], [[123 - Vietnam and Global Regulatory Reading Map]].
