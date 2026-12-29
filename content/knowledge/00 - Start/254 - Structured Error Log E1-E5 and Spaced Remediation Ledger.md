---
title: 254 - Structured Error Log E1-E5 and Spaced Remediation Ledger
tags: [learning/os, error-log, spaced-repetition, active-recall, remediation]
aliases: ["Structured Error Log E1-E5", "Sổ Nhật ký Lỗi E1-E5"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Sổ Nhật ký Lỗi Có Cấu trúc (`E1`–`E5`) và Lịch Khắc phục Ngắt quãng

## 1. Mục đích, phạm vi và quy ước trung thực

Tài liệu này là công cụ vận hành trực tiếp cho **Tầng 5** của [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] và vòng tiến hóa kiến thức tại [[133 - Submission and Assessment Rubric]]. Mọi lần làm sai trong chứng minh giấy trắng (Gate 1), kiểm tra giả định ẩn (Gate 2), chạy bộ test-only harness Zero-Library (Gate 3) hoặc buổi phỏng vấn mô phỏng (Gate 4 / [[251 - Master Onsite Diagnostic and Specialist Interview Questions]]) đều phải được ghi vào sổ với đúng `1` nhãn gốc rễ trong bộ **`E1`–`E5`**.

**Quy ước trung thực:**
- Không dùng các nhãn mơ hồ như "nhầm nhẹ" hay "đọc lướt". Mỗi lỗi phải gắn một **phản ví dụ hoặc input tối thiểu gây vỡ** và một **hành động khắc phục đo kiểm được**.
- Bảng ví dụ minh họa dưới đây dùng hoàn toàn tình huống lý thuyết tổng hợp (`SYNTHETIC-EXAMPLE`), không chứa lời giải cho bất kỳ bài `PR`/`PJ`/`IQ` nào.
- Bảng **Active Learner Error Log** của bạn bắt đầu ở trạng thái trống (`0` bản ghi đã điền) và chỉ được đánh `VERIFIED-D21` sau khi bạn tự tái hiện đúng ở mốc ngày `21` mà không xem tài liệu.

---

## 2. Bảng Phân loại Gốc rễ (`E1`–`E5`) và Quy tắc Khắc phục Bắt buộc

| Mã gốc rễ | Tên lỗi | Dấu hiệu nhận diện điển hình | Hành động khắc phục bắt buộc (Mandatory Remediation) |
| :--- | :--- | :--- | :--- |
| `E1` | **Concept Gap** | Hiểu sai định nghĩa, nhầm đối tượng toán học hoặc cơ chế hệ thống (ví dụ nhầm biến ngẫu nhiên với hằng số, nhầm Linearizability với Serializability) | Quay lại **Tầng 1 (Dual Coding)**: vẽ trực quan hình học/cơ chế và chứng minh lại định nghĩa từ tiên đề trên giấy trắng |
| `E2` | **Hidden Assumption** | Áp dụng định lý hoặc công thức khi điều kiện cần bị vi phạm (ví dụ áp dụng phân rã khi ma trận suy biến, hoặc áp dụng độc lập thống kê cho chuỗi tương quan) | Bổ sung **phản ví dụ phá định lý (counterexample)** vào trang **Feynman 1-Page (Tầng 2)** và ghi rõ điều kiện cần |
| `E3` | **Algebraic / Sign Slip** | Sai dấu, đảo chiều chuyển vị (transpose), nhầm numerator/denominator layout, quên hệ số `2` cho cặp `K`/`V` hoặc nhầm đơn vị `GB` vs `GiB` | Thêm **kiểm tra chiều (dimension check)**, kiểm tra trường hợp biên `1×1` / `2×2` và kiểm tra đơn vị vật lý trước khi viết code |
| `E4` | **Numerical / Conditioning** | Đúng trên $\mathbb{R}$ nhưng nổ sai số trên `float64`/`BF16`/`FP8` (ví dụ tràn `exp`, mất trực giao trên ma trận ill-conditioned, mất tính dương xác định hiệp phương sai) | Viết **unit test biên số học** (ma trận điều kiện xấu, logit biên `1000`, vòng lặp dài) và đối chiếu với thuật toán ổn định |
| `E5` | **Boundary / Interface** | Xử lý sai tập rỗng, trạng thái biên, mặt nạ padding, rò rỉ thời gian (look-ahead bias), bỏ sót `fsync` hoặc sai hợp đồng API | Thêm **property-based test / invariant check** vào bộ kiểm thử để lỗi đó không bao giờ tái phát |

---

## 3. Quy tắc Chuẩn Dòng Ghi (Schema) và Tự động Xuất Anki `.tsv`

Mỗi dòng trong bảng **Active Learner Error Log** tuân thủ chính xác `10` cột để cả con người đọc trong Obsidian lẫn script `scripts/export_anki_tsv.py` (hỗ trợ chuẩn Anki `2.1.54+` `[S258]`) có thể trích xuất thẳng thành thẻ ôn tập chủ động (`E1`–`E5` Remediation Deck):

1. `Error ID`: Mã định danh duy nhất tăng dần (`ERR-001`, `ERR-002`, ...). Dùng tiền tố `EX-` chỉ cho dòng ví dụ minh họa.
2. `Date`: Ngày phát hiện lỗi theo chuẩn ISO `YYYY-MM-DD`.
3. `Note / Ref`: Wikilink hoặc mã bài học liên quan (ví dụ `202`, `228`, `237`).
4. `Gate / Context`: `Gate 1`, `Gate 2`, `Gate 3`, `Gate 4`, hoặc `Mock Interview`.
5. `Code`: Đúng 1 trong 5 mã: `E1`, `E2`, `E3`, `E4`, `E5`.
6. `Diagnosis (Prompt)`: Mô tả ngắn lỗ hổng và câu hỏi tự kiểm tra (sẽ xuất sang mặt **Front** của thẻ Anki, đã bóc nhãn chương!).
7. `Counterexample / Minimal Input`: Đầu vào nhỏ nhất làm lộ lỗi.
8. `Remediation Action`: Hành động bắt buộc đã/phải làm (Feynman note, unit test, proof).
9. `Review Dates`: Các mốc kiểm tra `D1 / D3 / D7 / D21 / D60`.
10. `Status`: `OPEN` $\to$ `REMEDIATED` $\to$ `VERIFIED-D21`.

**Lệnh xuất thẻ Anki `.tsv` (chỉ mặt câu hỏi & rubric tự kiểm, không leak lời giải bài tập):**

```bash
# Export Vietnamese Active Recall deck (curriculum self-checks + E1-E5 Error Log)
python3 scripts/export_anki_tsv.py --lang vi --include-error-log --interleave --seed 42 --output /tmp/harry_os_vi.tsv

# Export English deck including problem-only interview prompts (label-stripped)
python3 scripts/export_anki_tsv.py --lang en --include-error-log --include-interviews --interleave --seed 42 --output /tmp/harry_os_en.tsv
```

Tệp `.tsv` sinh ra dùng mã hóa `UTF-8` cùng đầy đủ các dòng header chuẩn Anki `2.1.54+` (`#separator:tab`, `#html:true`, `#guid column:1`, `#deck column:2`, `#tags column:5`, `#columns:...`) `[S258]`, giúp bạn tái nhập (re-import) nhiều lần mà **giữ nguyên toàn bộ lịch sử lặp ngắt quãng** nhờ `GUID` tất định.

---

## 4. Ví dụ Minh họa Tổng hợp (`SYNTHETIC-EXAMPLE`, không phải lỗi thật của người học)

*Lưu ý: `2` dòng dưới đây là minh họa cú pháp từ lý thuyết chung, không phải dữ liệu tiến độ của người học và mặc định bị bỏ qua bởi `scripts/export_anki_tsv.py` trừ khi truyền cờ `--include-examples`.*

| Error ID | Date | Note / Ref | Gate / Context | Code | Diagnosis (Prompt) | Counterexample / Minimal Input | Remediation Action | Review Dates | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EX-001` | `2026-12-17` | `202` | `Gate 2` | `E4` | Vì sao giải bài toán hồi quy bình phương tối thiểu qua phương trình chuẩn làm bình phương condition number so với QR? | Ma trận thiết kế `A` với cột gần cộng tuyến ($\kappa_2(A) = 10^8 \Rightarrow \kappa_2(A^T A) = 10^{16}$) | Bổ sung chứng minh $\kappa_2(A^T A) = \kappa_2(A)^2$ vào trang Feynman 1-Page | `D1/D3/D7/D21` | `SYNTHETIC-EXAMPLE` |
| `EX-002` | `2026-12-17` | `237` | `Gate 1` | `E3` | Tại sao đọc dọc cột trên mảng `float[32][32]` trong GPU Shared Memory gây ra 32-way bank conflict và cách sửa giữ căn chỉnh `128B`? | `stride = 32` words trên `32` banks rộng `4` bytes | Vẽ sơ đồ ánh xạ `phys_col = col ^ row` (XOR swizzle) trên giấy trắng | `D1/D3/D7/D21` | `SYNTHETIC-EXAMPLE` |

---

## 5. Active Learner Error Log (Sổ Ghi Lỗi Thực của Bạn)

*Chèn các bản ghi thật của bạn ngay dưới dòng tiêu đề bảng này với mã `ERR-001`, `ERR-002`, ... (không đánh dấu `VERIFIED-D21` khi chưa tự kiểm tra lại ở mốc ngày `21`).*

| Error ID | Date | Note / Ref | Gate / Context | Code | Diagnosis (Prompt) | Counterexample / Minimal Input | Remediation Action | Review Dates | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |

---

## Phòng thí nghiệm Trực quan và Hình SVG

Dùng đường cong **Spaced Retention (D1/D3/D7/D21/D60)** và 32 mô phỏng tại Visual Lab để tái hiện phản ví dụ cho từng lỗi E1–E5.

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`simpson-learningos`)](../docs/visual-lab/index.html#sim=simpson-learningos) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra vận hành Sổ Lỗi

1. Khi gặp lỗi `NaN` ở hàm `exp(x)` tại đầu vào `x = 1000`, lỗi này thuộc nhóm `E3` hay `E4`, và hành động khắc phục bắt buộc tương ứng là gì?
2. Tại sao script `scripts/export_anki_tsv.py` gắn cột `#guid column:1` theo chuẩn Anki `2.1.54+` `[S258]` thay vì chỉ xuất `2` cột `Front`/`Back`?
3. Nếu bạn chép lời giải từ AI để vượt qua `Gate 3` mà không ghi lại các lỗi `E1`/`E2` đã mắc, cửa thoát nào trong `4` Exit Gates sẽ phơi bày lỗ hổng đó?

---

## Từ khóa tra cứu (Search Keywords)

`"structured error log taxonomy deliberate practice"`, `"Anki 2.1.54 text file import headers guid column"`, `"spaced repetition active recall interleaving"`, `"counterexample hidden assumptions numerical conditioning"`.

## Điều hướng tiếp theo

- Trở về Hệ điều hành Học tập 5 tầng: [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]
- Theo dõi tiến độ & 4 Exit Gates: [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]]
- Chuẩn nộp bài & bằng chứng: [[133 - Submission and Assessment Rubric]]
- Lộ trình tổng thể & nguồn sơ cấp: [[100 - Fintech and HFT Learning Path]], [[140 - Verified Source Register]]
