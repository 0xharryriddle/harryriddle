---
title: 133 - Submission and Assessment Rubric
tags: [learning/assessment, research/evidence]
aliases: []
created: 2026-09-15
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Cách nộp bài và rubric đánh giá

Rubric là quy ước của giáo trình, không phải chuẩn tuyển dụng toàn ngành. Không có đáp án trong tài liệu này. Điểm không thay evidence; một lỗi tiền/authorization nghiêm trọng không được bù bằng UI đẹp hoặc latency tốt.

## 1. Những thứ cần nộp

- ID bài/project, level, mục tiêu và phạm vi bạn chọn.
- Assumptions, source URLs/versions, units và data provenance.
- Contract/definitions: entities, states, invariants, boundaries và invalid-input behavior.
- Bài làm: document/spreadsheet hoặc code do bạn tự viết tùy đề.
- Lệnh đã chạy, environment cần thiết và output thực; với bài không code thì calculations/source checks có thể tái kiểm.
- Failure scenarios, kết quả pass/fail/unknown và còn thiếu evidence nào.
- Known limitations và câu hỏi muốn reviewer phản biện.
- Phân biệt phần tự làm với code/tài liệu tham khảo có sẵn; nêu assistance đã dùng nếu ảnh hưởng cách giải thích bài.

Không upload credentials, customer/card data thật, confidential provider reports hoặc dữ liệu thị trường không được phép phân phối.

### Chọn đúng loại bằng chứng trước khi làm

| Loại bài | Evidence tối thiểu | Không được suy ra |
|---|---|---|
| Phân tích / tabletop | Bộ input đọc được, nguồn hoặc giả định, derivation có thể tính lại, trace theo từng tình huống và điều sẽ bác kết luận | Một sơ đồ hoặc diễn tập trên giấy không chứng minh service chạy được |
| Mô phỏng | Scenario tổng hợp có đơn vị, seed hoặc lịch sự kiện được ghim, đường cơ sở và trace tái lập | Kết quả mô phỏng không phải latency phần cứng, chất lượng model thực hoặc hiệu quả thị trường |
| Chạy chương trình | Lệnh chạy từ trạng thái sạch, phiên bản, input và đầu ra thực; test phải quan sát được invariant và hành vi lỗi | Compile, test được collect, hoặc chỉ một lần demo không đồng nghĩa đạt mọi điều kiện |

Chọn theo deliverable trong đề. Nếu đề yêu cầu chương trình chạy, tabletop không thay được; nếu chỉ yêu cầu đề xuất, đừng dựng runtime logs. Phần mở rộng cần GPU, đặc quyền, thiết bị hoặc vendor sandbox chỉ được tính khi có evidence riêng. Khi không có tài nguyên, nộp baseline offline nếu đề cho phép và ghi phần còn lại chưa chạy.

### Bảng đối chiếu bằng chứng

| Tiêu chí trong đề | Input / precondition | Kỳ vọng khai báo trước | Quan sát / lệnh hoặc phép đối chiếu | Kết luận |
|---|---|---|---|---|
| Tự điền một dòng cho mỗi tiêu chí bắt buộc | Xác định fixture, đơn vị và phiên bản | Điều kiện có thể bác bỏ | Đường dẫn tới bằng chứng do bạn tạo | `PASS`, `FAIL`, `BLOCKED`, `NOT-RUN` |

Kèm một ca hợp lệ và một ca biên/xấu có kết quả phân biệt; ghi rõ ca xấu bị từ chối vì đúng điều kiện nào, không chấm “đã fail” chung chung. Với benchmark, ghi tải, đơn vị, mẫu và số lần chạy; với dữ liệu có yếu tố thời gian, ghi mốc thông tin thực sự khả dụng. Chưa đo hoặc thiếu precondition thì không dùng `PASS`.

## 2. Gate bắt buộc trước chấm level

| Gate | Điều kiện | Nếu chưa đạt |
|---|---|---|
| Truth | Không fabricated sources/results; synthetic có nhãn | Trả về sửa provenance, không chấm “đã làm” |
| Domain correctness | Đúng currency/perspective, lifecycle và obligations trong scope | Sửa mental model và bài bị ảnh hưởng |
| Safety | Không duplicate money effect/cross-tenant access theo contract | Chưa qua dù benchmark tốt |
| Reproducibility | Có đủ inputs/config/commands hoặc derivations | Bổ sung evidence, không đoán output |
| Scope | Unknown/unmeasured không biến thành results | Thu hẹp claim, không giấu thiếu dữ liệu |

Với project chưa implement theo đề cho phép proposal, gate reproducibility áp vào calculations/source checking và decision reasoning, không yêu cầu fabricated runtime logs. Fixture tự tạo phải có positive control và negative control phân biệt được hành vi đúng với sai; fixture không phân biệt được thì không đạt tiêu chí đánh giá.

## 3. Thang nhận xét từng năng lực

| Mức | Ý nghĩa |
|---|---|
| Chưa có bằng chứng | Nhắc thuật ngữ/ý định nhưng chưa có bài làm kiểm được |
| Có giải thích | Hiểu cơ chế trong tình huống đơn giản; boundaries còn thiếu |
| Có chứng minh trong scope | Test/tính toán/nguồn hỗ trợ kết luận, nêu assumptions |
| Có phản biện và recovery | Tự tìm failure modes, thử điều kiện bất lợi, sửa hợp lý |

Đánh giá riêng domain, engineering, evidence, operations, security/privacy và business. Không cộng thành một điểm số giả chính xác; báo rõ năng lực nào còn chặn cửa level.

## 4. Chuẩn theo level

L0: giải thích actors/units/lifecycle và kiểm tra số học; không cần code service.

L1: component hẹp có tests, invalid/duplicate cases, output thật và hiểu local boundary.

L2: workflow có authority map, failure/retry/reconciliation và runbook; không chỉ unit tests.

L3: chứng minh qua load/migration/recovery; trade-offs định lượng trong scope; rollback/fencing nếu áp dụng.

L4: quyết định đa đội có assumptions/obligations/economics/exit và falsifiers; không bịa customer/legal evidence. “Hold vì chưa đủ dữ liệu” có thể là kết luận tốt.

## 5. Khi nào tôi đưa hint hoặc lời giải?

Mặc định tôi hỏi bạn giải thích invariant, chỉ ra input phân biệt, gợi keyword/nguồn và review lỗi. Tôi không viết implementation, pseudocode thuật toán giải bài hoặc đáp án cuối thay bạn.

Bạn có thể yêu cầu riêng: một hint, review một hàm/bảng, hoặc lời giải. Khi chưa có yêu cầu đó, bài mới chỉ có đề và tiêu chí. Code solutions và interview answers cũ vẫn tồn tại nhưng không phải learning path mặc định.

## 6. Interview practice

Tự trả lời theo cấu trúc: định nghĩa → cơ chế → ví dụ tự tạo → failure/trade-off → giới hạn/nguồn. Với system design, bắt đầu bằng actor và money/data/control flows, không mở bằng “dùng Kafka và microservices”.

Nếu không biết, nói phần chưa biết và cách tra. Không đoán rate limit, legal threshold hoặc benchmark. Không đánh trượt chỉ vì không thuộc số thay đổi theo thời gian; đánh giá khả năng tìm đúng nguồn và scope.

## Project slots và transfer gate

[[projects/practice/README|100 README slots]] là chỗ bạn tự viết bài, không phải application đã hoàn thành. Learner source/tests/manifests được phép thêm; integrity gate chỉ giữ prompt/catalog contract, không khóa folder mãi ở trạng thái trống. Khi tự tạo Cargo package hoặc môi trường Python, chọn workspace riêng hoặc member policy rõ; root chỉ đăng ký hai legacy crates. Với nhánh Toán/Quant/AI Zero-Library, đối chiếu thêm 4 Exit Gates tại [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] (chứng minh giấy trắng, chỉ ra >= 2 giả định ẩn, sai số số học <= 1e-6 so với thư viện chuẩn, và > 85% Active Recall sau 21 ngày).

Với Rust, review thêm ownership/resource map, consumer Interface và change-impact khi có requirement mới. [[109 - Rust Foundations to Systems Learning Path]] mở remediation trước khi cần advanced; không chấm theo số crates/macros/unsafe.

## 7. Vòng tiến hóa kiến thức

Sau review, giữ một correction log theo chuẩn `E1`–`E5` tại [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]] và cập nhật trạng thái bằng chứng tại [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]]: trước hiểu gì, input/source nào bác, bây giờ hiểu ra sao, bài nào phải sửa theo. Một lần fix formula phải rà cả report và prose có dùng formula cũ.

Chỉ đánh completed cho phần có evidence. Kế hoạch, code tồn tại, tests được viết và tests đã chạy là các trạng thái khác nhau. Đưa bài đã sửa quay lại cùng cửa kiểm tra thay vì tự nâng level.

Điểm vào [[100 - Fintech and HFT Learning Path]], bài nhỏ [[131 - Practice Problems by Level]], project [[132 - Project Briefs by Level]], phỏng vấn [[149 - Interview Track Hub]].
