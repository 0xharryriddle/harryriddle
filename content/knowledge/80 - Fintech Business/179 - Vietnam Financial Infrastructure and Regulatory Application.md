---
title: 179 - Vietnam Financial Infrastructure and Regulatory Application
tags: [fintech/specialist, learning/coverage]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Việt Nam: actor, hạ tầng tài chính và cách áp dụng nguồn

## Tiên quyết và scope

Đọc [[123 - Vietnam and Global Regulatory Reading Map]], [[162 - Payment Rails FX and Cross Border Remittances]], [[169 - Financial Reporting Audit Tax and E Invoicing]]. [S94] VSDC service overview, [S22]/[S26]/[S27]/[S28]/[S29] nguồn Việt Nam từ core, [S106]–[S108]/[S110]/[S111] nguồn bổ sung. Đây là giáo trình engineering reading, không legal opinion hay giấy phép hoạt động. [[140 - Verified Source Register]].

## 1. Tách actor và hoạt động

NHNN, Bộ Tài chính, cơ quan quản lý chứng khoán, sở giao dịch, VSDC, ngân hàng thanh toán, ngân hàng thương mại, trung gian thanh toán, broker, insurers và doanh nghiệp phần mềm không cùng authority. Phải xác định pháp nhân, activity, loại customer, asset/data và money flow trước đọc điều kiện áp dụng.

Một SDK hiển thị QR không tự trở thành payment intermediary; nhưng actual custody/payment initiation/settlement roles có thể thay perimeter. Product label “software” không tự miễn obligations. Tương tự insurance distribution không tự được underwriting hoặc nhận risk.

## 2. Payments và banking rails

Internal transfer tại một ngân hàng khác interbank clearing/settlement; merchant receipt khác confirmation cash final. QR payload chuẩn hóa payment information không tự tạo rail hoặc finality. Vai trò ngân hàng/tổ chức chuyển mạch/PSP cần phân theo agreement và operating rules.

Các nguồn NĐ52/2024 và NĐ94/2025 trong core giúp đọc non-cash payment và sandbox scope; sandbox không blanket license mọi fintech. [S22][S26] API connectivity không chứng minh đủ điều kiện cung ứng dịch vụ.

Không invent limits/cutoffs/API fields NAPAS/NHNN nếu chưa có versioned technical specification; bài tập rails dùng synthetic contracts đã pin, không gắn tên nhà cung cấp thật vào giả định.

## 3. Securities post-trade

VSDC overview phân clearing/netting, securities book-entry và cash settlement tại banks. Trang nêu T+2 stocks/fund certificates/covered warrants, T+1 listed corporate bonds/debt instruments và T+0 private-placement bonds trong scope sản phẩm tương ứng. [S94]

T+x là settlement convention, không guaranteed delivery của mọi failed trade và không trading-latency metric. DvP liên kết cash/securities legs nhưng không xóa pre-settlement, operational hoặc liquidity risk.

Broker customer subledger, VSDC depository/member records và bank cash cần reconcile. Corporate actions có record/ex/payment/election dates theo event, không áp một timeline universal cho mọi issuer.

## 4. Identity, AML và privacy

KYC identity, AML monitoring/reporting, authentication, authorization và data-processing basis là layers khác nhau. Biometric check thành công không consent vô hạn cho mọi purpose; open-banking access không ownership dữ liệu.

Nguồn Luật14/2022, Luật91/2025 và NĐ356/2025 trong register phải đọc actor/activity/effective/transitional clauses. [S27][S28][S29] Có link luật không là compliance certification; reporting/data retention phải theo applicable obligations và legal review.

## 5. Thuế/hóa đơn: tránh triển khai theo luật đã thay

Luật108/2025 Điều52–53 có multiple effective/transition dates. NĐ254/2026 Điều43–44 quy định hiệu lực01/07/2026 và hết hiệu lực các NĐ123/2020, NĐ70/2025 cùng provision liên quan. [S106][S107] Vì vậy không dạy NĐ70 là current contract duy nhất vào ngày kiểm tra này.

Tax law, implementing decree, circular, technical data format và vendor API là separate layers. Một phần mềm “xuất được PDF” chưa chứng minh invoice hợp lệ hoặc đã được cơ quan thuế chấp nhận. Giữ issuance/signing/transmission/acknowledgement/correction evidence và actor responsibilities.

## 6. Tài sản mã hóa: pilot có giới hạn

NQ05/2025/NQ-CP bản toàn văn: requirements về eligible issuance/investors, provider responsibilities, segregation, AML và VND settlement trong scope pilot. [S111] Không suy crypto là phương tiện thanh toán hợp pháp chung, permissionless DeFi được cấp phép hoặc mọi tokenized asset đều thuộc pilot.

Mốc6 tháng ở Điều7(2) gắn sự kiện tổ chức đầu tiên được cấp phép, không tự từ ngày nghị quyết. Chưa xác minh trigger event nên không tính deadline calendar từ giả định.

NĐ284/2026 Điều21–22: hiệu lực từ01/09/2026 đến khi NQ05 hết hiệu lực, có transition xử lý vi phạm. [S108] Đây là sanctions layer, không thay license requirements hay chứng minh một provider cụ thể licensed. Không đưa fine amounts vào bài khi chưa xác định actor/offence.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo bản đồ bằng chứng cho hạ tầng thanh toán và pháp lý Việt Nam.*

```mermaid
flowchart LR
    Act["Actor & Payment/Lending Flow"] --> Per["Regulatory Perimeter"]
    Per --> Rail["Local Rails (NAPAS, Citad, eKYC)"]
    Rail --> Law["Effective Dates & Transitions"]
    Law --> Ev["Requirement-to-Evidence Map"]
```

![Hình tham khảo bản đồ bằng chứng cho hạ tầng thanh toán và pháp lý Việt Nam.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Consumer và evidence-to-requirement map

Luật19/2023 bản gốc phân acknowledgement và negotiation obligations; không biến deadline tiếp nhận thành guarantee refund. [S110] Product requirements cần map clause→actor→trigger→data/effect→control→evidence→owner.

Ví dụ design synthesis: một obligation thông báo tiếp nhận cần recorded receipt time, business-day calendar, delivery evidence và retry/escalation; không dùng “support replied” free text làm proof.

L0 actor map. L1 đọc claim cùng clause. L2 trace money/securities/data flow. L3 implement synthetic rule versions/transitions và exceptions. L4 review regulatory perimeter, partner accountability và changes monitoring.

Keywords: “VSDC clearing settlement DVP T+2 T+1 T+0”, “NHNN trung gian thanh toán sandbox actor activity”, “Luật108 2025 Nghị định254 2026 chuyển tiếp”, “Nghị quyết05 2025 tổ chức đầu tiên được cấp phép”, “Nghị định284 2026 Điều21 22”, “legal requirement traceability effective dates”.

Đề tại [[108 - Industry Coverage Matrix]], nối [[124 - Product Discovery and Build Buy Decisions]].
