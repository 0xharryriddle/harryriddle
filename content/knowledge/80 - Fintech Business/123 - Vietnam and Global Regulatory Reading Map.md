---
title: 123 - Vietnam and Global Regulatory Reading Map
tags: [fintech/regulation, vietnam/legal-reading]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L0, L1, L2, L3, L4]
---

# Bản đồ đọc pháp lý fintech: Việt Nam và nguồn quốc tế

## Phạm vi kiểm chứng

Kiểm tra nguồn ngày 15/09/2026, UTC+07. Đây là bản đồ tự học, không phải tư vấn pháp lý hoặc xác nhận đủ điều kiện vận hành. Đã đọc các đoạn được chỉ ra trong bản gốc Công báo; chưa xác lập toàn bộ chuỗi sửa đổi/hợp nhất, thông tư hướng dẫn, hợp đồng và applicability cho một sản phẩm cụ thể.

Tiên quyết [[121 - Fintech Value Chain and Business Models]], [[116 - Security Fraud and Financial Data]]. URL và mức đọc tại [[140 - Verified Source Register]]. Không đặt tỷ lệ “100% luật đã verified”: xác minh một điều khoản khác rà soát toàn bộ pháp luật hiện hành.

## 1. Quy trình đọc đúng

1. Xác định actor/legal entity, hoạt động thực tế, khách hàng, jurisdiction, tài sản và luồng tiền/dữ liệu.
2. Tìm đúng số hiệu, cơ quan, bản gốc, ngày ban hành và hiệu lực.
3. Đọc scope/definitions trước obligations; kiểm tra ngoại lệ và chuyển tiếp.
4. Tìm sửa đổi/bãi bỏ/văn bản hợp nhất và ngày hiệu lực của từng phần.
5. Lập nghĩa vụ, control đề xuất, evidence cần giữ, owner và chỗ legal phải kết luận.
6. Trước triển khai thật, cập nhật lại nguồn và xin review chuyên môn. Không lấy bảng này làm authorization.

Trang metadata, bài báo giới thiệu và toàn văn luật là ba mức chứng cứ khác nhau. Một trang trả HTTP 200 nhưng chỉ có footer chưa xác minh điều khoản nào.

## 2. Việt Nam: văn bản cốt lõi đã đọc

| Văn bản | Hiệu lực gốc được nguồn ghi | Phần đã đối chiếu / bài học | Giới hạn |
|---|---|---|---|
| NĐ52/2024/NĐ-CP [S22] | 01/07/2024 | Điều 6 về ví điện tử/thẻ trả trước và bảo đảm số dư; Điều 22 về dịch vụ/điều kiện trung gian thanh toán | Không chứng nhận giấy phép cụ thể hoặc toàn chuỗi sửa đổi |
| NĐ94/2025/NĐ-CP [S26] | 01/07/2025 | Điều 1: scoring/Open API/P2P; Điều 5–6: sandbox không đồng nghĩa điều kiện kinh doanh; phạm vi thử nghiệm | Không phải giấy phép đại trà, không tự mở rộng ngành/phạm vi |
| Luật PCRT 14/2022/QH15 [S27] | 01/03/2023, ngoại lệ Điều 66(2) | Điều 13–15: thuê xác minh/bên thứ ba và trách nhiệm/risk assessment; Điều 66 | Bản gốc; có tín hiệu sửa đổi mới tại mục 3 |
| Luật BV DLCN 91/2025/QH15 [S28] | 01/01/2026 | Điều 9: im lặng không là consent; Điều 19: trường hợp không cần consent; Điều 39: chuyển tiếp | Không kết luận mọi processing đều cần hoặc đều không cần consent |
| NĐ356/2025/NĐ-CP [S29] | 01/01/2026 | Dữ liệu tài chính nhạy cảm; Điều 8 về xử lý lĩnh vực tài chính/ngân hàng; Điều 42 | Không dùng NĐ13/2023 như văn bản còn hiệu lực độc lập sau mốc mới |

NĐ52 đặt yêu cầu bảo đảm số dư đối với dịch vụ ví điện tử thuộc phạm vi Điều 6. Engineering implication là cần controls/reconciliation phù hợp với nghĩa vụ; đó không chứng minh dùng một ledger balance check đơn lẻ là đủ tuân thủ. [S22]

NĐ94 giới hạn thử nghiệm trên lãnh thổ Việt Nam, không thử nghiệm xuyên biên giới theo bản gốc đã đọc; phạm vi cụ thể theo giấy chứng nhận. “Có sandbox fintech” không có nghĩa bất kỳ startup nào được thử nhận tiền thật. [S26]

Luật91 có chuyển tiếp cho hoạt động đã được đồng ý/thỏa thuận và các hồ sơ được tiếp nhận theo quy định nêu. NĐ356 chấm dứt hiệu lực NĐ13 theo Điều 42; không suy ra phải xóa lịch sử hoặc xin lại mọi consent mà bỏ qua chuyển tiếp. [S28][S29]

## 3. Các cập nhật phải giữ riêng khỏi hiệu lực gốc

TT19/2026/TT-NHNN: đã xác minh trang Công báo ghi ban hành 19/05/2026, hiệu lực 30/06/2026 và chủ đề phân cấp thủ tục theo NĐ94. Trong bản đồ này chỉ dùng metadata làm đầu mối đọc tiếp, không chứng nhận chi tiết thẩm quyền từng thủ tục. [S38]

Bài công bố chính thức ngày 10/09/2026 nói có luật sửa đổi một số điều của Luật NHNN, Luật PCRT và Luật các TCTD, hiệu lực 01/12/2026. Đợt này chưa xác minh số hiệu và toàn văn luật sửa đổi: không tự điền số, không áp dụng sớm, không kết luận bản gốc sẽ còn nguyên. [S39]

Điều này minh họa vì sao “truy xuất hôm nay” không đồng nghĩa “đã có bản hợp nhất hiện hành”. Muốn dùng cho sản phẩm thật phải đóng khoảng trống trước khi ra quyết định.

## 4. Quốc tế: đọc để học phạm vi, không copy luật

| Nguồn | Học được gì | Không chứng minh |
|---|---|---|
| CPMI glossary / PFMI [S18][S01] | Clearing, settlement, finality, credit/liquidity risk; nguyên tắc cho FMI thuộc phạm vi | Mọi startup bắt buộc tuân mọi PFMI |
| SEC Rule 15c3-5 guide [S23] | Controls cho broker-dealers có market access thuộc phạm vi Mỹ | Nghĩa vụ pháp lý của mọi crypto app/Vietnam entity |
| FATF Recommendations [S25] | Risk-based approach, CDD, records, STR, third-party reliance | Thay luật nội địa hoặc danh sách nghĩa vụ hiện hành đầy đủ |
| PCI SSC v4.0.1 announcement [S15] | Xác minh phiên bản/mốc chuyển đổi đã công bố | Đã đọc hết standard hoặc đạt PCI certification |
| FAPI 2.0 [S14] | High-security OAuth profile với scoped requirements | Một API có OAuth đã certified hay legal compliant |
| UK Open Banking consent [S34] | Mẫu phân biệt purpose/scope/expiry và authentication | Chu kỳ consent UK áp dụng nguyên tại Việt Nam |

FATF PDF đọc được là Updated October 2025. OJK, cơ quan giám sát Indonesia, có bản tin cập nhật June 2026 về Interpretive Notes của Recommendation 6. Chỉ dùng OJK làm freshness warning; cần toàn văn FATF mới nếu quyết định phụ thuộc nội dung sửa đổi đó. [S40]

## 5. Từ nghĩa vụ sang control có thể kiểm tra

Đừng viết “tuân thủ AML” như một acceptance criterion duy nhất. Hỏi role thuộc đối tượng nào, dữ liệu nào phải có, decision nào cần approval, báo cáo nào, đến ai, thời hạn nào, retention nào và ai xác nhận căn cứ.

Mẫu mapping: nguồn/điều → applicability còn giả định → obligation → system boundary → owner → test/evidence → unresolved legal question. Phần control là đề xuất engineering, không phải trích nguyên nghĩa vụ nếu nguồn không nói vậy.

Ví dụ “không chuyển hết trách nhiệm cho KYC vendor” dẫn đến cần audit contract, provider evidence và internal controls. Nó không cho phép engineer tự xác định một khách là người rửa tiền.

## 6. Ranh giới dữ liệu và thực hành

Không yêu cầu học viên tạo tài khoản tài chính thật, upload giấy tờ thật hoặc xử lý card data thật. Các bài dùng simulated identities, public permitted documents và sandbox tự chọn.

Không công khai thông tin về suspicious reports/case thật trong portfolio. Nếu dùng tài liệu công khai để học, giữ đúng attribution và không gọi một người là vi phạm khi chưa có kết luận có căn cứ.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo rà soát bằng chứng cho bản đồ pháp lý đa thẩm quyền.*

```mermaid
flowchart TD
    Act["Actor & Licensed Activity"] --> Jur["Jurisdiction Scope"]
    Jur --> Date["Effective Date & Transitions"]
    Date --> Ctrl["Controls (KYC, AML, Data, Capital)"]
    Ctrl --> Gap["Legal Review Gate (No Auto-Cert)"]
```

![Hình tham khảo rà soát bằng chứng cho bản đồ pháp lý đa thẩm quyền.](../assets/figures/02_bayes_base_rate_precision.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Từ khóa truy cứu

- `52/2024/NĐ-CP Điều 6 Điều 22 site:congbao.chinhphu.vn`
- `94/2025/NĐ-CP phạm vi thử nghiệm điều kiện kinh doanh`
- `14/2022/QH15 sửa đổi văn bản hợp nhất hiệu lực`
- `91/2025/QH15 Điều 39 chuyển tiếp 356/2025/NĐ-CP Điều 42`
- `19/2026/TT-NHNN phân cấp sandbox`
- `FATF Recommendations Interpretive Notes latest update`
- `regulated activity legal entity applicability responsibility matrix`

Bài PR-L4-03 và PJ-L4-02 trong [[131 - Practice Problems by Level]] / [[132 - Project Briefs by Level]]. Đọc tiếp [[124 - Product Discovery and Build Buy Decisions]], [[141 - Coverage Gaps and Knowledge Corrections]].
