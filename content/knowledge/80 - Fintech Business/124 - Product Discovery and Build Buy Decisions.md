---
title: 124 - Product Discovery and Build Buy Decisions
tags: [fintech/product, engineering/decisions]
aliases: []
created: 2026-09-15
updated: 2026-09-15
status: review
levels: [L2, L3, L4]
---

# Product discovery và quyết định build, buy, partner

## Phạm vi

Đây là phương pháp ra quyết định được đề xuất cho giáo trình, không phải mô hình đảm bảo startup thành công hoặc dữ liệu khảo sát thị trường. Đọc [[121 - Fintech Value Chain and Business Models]], [[122 - Unit Economics Pricing and Financial Risk]], [[123 - Vietnam and Global Regulatory Reading Map]]. Các sự kiện bên ngoài chỉ được dùng khi có nguồn ở [[140 - Verified Source Register]].

## 1. Bắt đầu từ một workflow đau, không từ một stack

Ví dụ vấn đề để điều tra: merchant không giải thích được net payout; operations phải nối records thủ công; broker mất thời gian điều tra trạng thái lệnh; lender không tái tạo được decision history. Đây là hypotheses, không khẳng định tất cả khách hàng đang gặp chúng.

Mô tả actor, trigger, task, workaround, frequency, failure consequence và buyer. “Fintech market lớn” không đủ để chọn một workflow có khách trả tiền.

Giải pháp AI chỉ có lý khi dữ liệu, quyền sử dụng, validation và action boundary phù hợp. Một bot tóm tắt báo cáo có thể hữu ích nhưng không được gọi là autonomous ledger nếu chỉ sinh văn bản.

## 2. Evidence ladder cho discovery

| Evidence | Cho phép nói | Chưa cho phép nói |
|---|---|---|
| Ý tưởng của đội | Có giả thuyết | Khách hàng có nhu cầu thật |
| Phỏng vấn ghi nhận đúng | Người này báo cáo vấn đề trong context này | Toàn thị trường có cùng vấn đề |
| Workflow observation/data | Có pattern trên sample/nguồn này | Giải pháp của mình sẽ được mua |
| Pilot với acceptance rõ | Đã thử trong phạm vi pilot | Production readiness hoặc hiệu quả mọi cohort |
| Paid usage/renewal evidence | Có hành vi trả tiền/tiếp tục cụ thể | Unit economics dài hạn và scale đã chắc |

Không bịa interview quotes, survey counts, pilot outcomes hoặc logo khách hàng. Chưa có primary interviews thì deliverable discovery phải ghi desk research/hypothesis.

## 3. Câu hỏi điều tra

Lần gần nhất vấn đề xảy ra khi nào? Người dùng làm từng bước ra sao? Hệ thống nào giữ dữ liệu? Cần ai phê duyệt? Hậu quả đo được thế nào? Nếu không sửa, điều gì xảy ra? Ai có budget? Điều gì cản chuyển đổi? Đối tác có export/permission cần thiết không?

Tránh câu hỏi dẫn dắt “anh có muốn AI giúp tự động hóa không?”. Interest chung không đo được hành vi, rủi ro và willingness to pay.

Mọi dữ liệu thực thu cần consent/căn cứ và storage phù hợp. Không yêu cầu nhân viên khách hàng gửi customer PII vào chat để chứng minh pain.

## 4. Build, buy hay partner

| Lựa chọn | Khi cân nhắc | Chi phí/rủi ro thường phải điều tra |
|---|---|---|
| Build | Core differentiation và đủ capability/authority | Maintenance, security, domain expertise, recovery |
| Buy | Commodity capability, vendor đáp ứng boundary | Lock-in, data export, pricing, support, version drift |
| Partner | Cần regulated access hoặc mạng lưới vận hành | Responsibility gaps, concentration, approvals, exit |
| Không làm | Value chưa đủ hoặc risks chưa đóng | Opportunity cost, workaround giữ lại |

Đây là checklist điều tra chứ không “quy luật build always core”. Có capability core nhưng không đủ legal access; có commodity integration rất rủi ro nếu vendor semantics không đáp ứng invariant.

Đọc sâu documentation/contract thay vì so feature checkboxes. Hỏi timeout có ambiguous effect không, data ownership ra sao, export schema đầy đủ không, retention/dedupe thế nào và external reconciliation có gì.

## 5. Kiến trúc quyết định đi cùng economics

Một architecture decision record cần options, hard constraints, evidence, assumptions, decision, consequences, owner và review trigger. Gắn chi phí chạy, on-call, certification/integration, migration và exit với từng lựa chọn.

Đừng gán một số ROI chỉ từ “tiết kiệm N thao tác”. Cần biết thao tác có thực sự tiêu tốn người/tiền không, tần suất, phần được tự động hóa và costs mới. Nếu chỉ đo thời gian mà pricing không tỷ lệ thời gian thì không suy savings dollars trực tiếp.

Performance improvement có thể có value bằng giảm risk/chậm trễ chứ không giảm bill. Phải nói đúng loại giá trị đo được.

## 6. MVP của hệ thống tiền không chỉ happy path

Scope hẹp được: một currency, một provider, một workflow. Bỏ những feature không cần cho giả thuyết là tốt. Nhưng bỏ idempotency, authorization hoặc reconciliation cần thiết trong scope không biến thành “lean”; nó làm thử nghiệm không trả lời đúng câu hỏi về sản phẩm tiền.

MVP học tập có thể hoàn toàn offline với provider simulator và fault injection. Nó kiểm tra design assumptions, không chứng minh access to rail hay market demand.

## 7. Pilot và kill criteria

Trước pilot chốt population, baseline, acceptance, measurement boundary, risk limits, operational owner và thời gian quan sát phù hợp. Nếu dùng synthetic data thì ghi rõ chỉ test mechanics.

Kill/hold criteria nên là falsifiers thực: không có quyền dữ liệu cần thiết; không giảm workflow burden theo phép đo; net economics âm trong assumptions khả tín; provider không cung cấp reference đủ đối soát; obligation không có owner.

Không đổi mục tiêu sau khi kết quả xấu để tuyên bố thành công. Có thể đổi thesis, nhưng phải lưu vì sao thesis cũ bị bác và evidence mới cần gì.

## 8. Go-to-market và portfolio engineer

Một portfolio mạnh trình bày problem, scope, constraints, decision, code/doc do mình làm, real execution evidence, failures và limitations. Không gắn “production-grade bank” lên local prototype.

Vai trò engineer có business sense là giải thích trade-off theo outcomes và risks, không phải tự phát minh TAM hoặc slides startup. Có thể chứng minh hiểu ngành bằng một reconciliation workflow nhỏ nhưng có trace/accounting/ops đúng.

## Failure modes

Feature-first không biết buyer; vendor demo được coi là contract; user interview bịa; chỉ tính cloud costs bỏ ops; partner được coi là nơi chuyển mọi liability; AI output được cho authority trực tiếp; benchmark được dùng thay paid demand; pilot data synthetic bị gọi real customer evidence.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp suy giảm độ tin cậy và nút thắt năng lực khi mở rộng đội ngũ/hệ thống.*

```mermaid
flowchart TD
    Prob["Validated Customer Pain"] --> Opt{"Build vs Buy vs Partner"}
    Opt --> Build["Build (Core IP / Control)"]
    Opt --> Buy["Buy (Commodity / Fast TTM)"]
    Opt --> Part["Partner (Licensed Rail)"]
    Build --> Exit["Kill Criteria & Exit Plan"]
    Buy --> Exit
    Part --> Exit
```

![Hình tổng hợp suy giảm độ tin cậy và nút thắt năng lực khi mở rộng đội ngũ/hệ thống.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`usl-queueing`)](../docs/visual-lab/index.html#sim=usl-queueing)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## Keywords / thực hành

“customer discovery workflow observation”, “economic buyer user procurement fintech”, “build buy partner decision financial infrastructure”, “vendor exit data portability”, “architecture decision record review trigger”, “pilot acceptance falsification criteria”.

Làm PR-L4-01 đến PR-L4-05; chọn PJ-L4-01/PJ-L4-02 trong [[131 - Practice Problems by Level]] và [[132 - Project Briefs by Level]]. Dùng [[133 - Submission and Assessment Rubric]] để phân biệt chất lượng quyết định với kết quả chưa đủ evidence.
