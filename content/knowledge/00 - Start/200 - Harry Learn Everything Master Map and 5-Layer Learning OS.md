---
title: 200 - Harry Learn Everything Master Map and 5-Layer Learning OS
tags: [learning/curriculum, learning/os, quant/mastery, ai/systems]
aliases: [Harry Learn Everything, 5-Layer Learning OS, Master Map]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Harry Learn Everything: Bản đồ Tổng thể và Hệ điều hành Học tập 5 Tầng (5-Layer Learning OS)

## Tiên quyết, phạm vi và quy ước trung thực

Bản đồ này thống nhất toàn bộ chương trình tự học **Harry Learn Everything** cho kỹ sư muốn xây dựng năng lực sâu theo chiều dọc ở giao điểm của **HFT / Quant / Fintech Engineering**, **Toán học & Thuật toán cho Quant và AI**, **Hệ thống Phân tán (Distributed Systems)** và **Hệ thống Suy luận / Hậu huấn luyện AI (AI Inference & Post-Training Engines)**.

Đọc cùng [[100 - Fintech and HFT Learning Path]] và [[106 - Learning Loop and Search Keywords]]. Danh mục nguồn và phạm vi kiểm chứng nằm tại [[140 - Verified Source Register]] (trọng tâm các nguồn toán/quant/AI nền tảng trong bản đồ này: [S135][S136][S137][S142][S143][S148][S155][S167]).

**Ranh giới trung thực của lộ trình:**

- `L0–L4` là thang năng lực nội bộ của giáo trình dựa trên bằng chứng bài làm (proof, code kiểm chứng số học, thiết kế chịu lỗi), **không phải** chuẩn chức danh chung của thị trường và **không quy đổi** thành số năm kinh nghiệm hay cam kết thu nhập.
- Khung thực thi 16 tuần dưới đây là **nhịp thực hành tham khảo (reference cadence)** để tổ chức thứ tự học và tích hợp code. Tốc độ thực tế phụ thuộc hoàn toàn vào nền tảng toán–lập trình đầu vào và việc vượt qua đủ **4 Exit Gates**; không có lời hứa “học xong 16 tuần thành Quant Researcher / Staff Engineer” hay cam kết lợi nhuận giao dịch.
- Tất cả bài tập và dự án mặc định chạy **offline trên dữ liệu tổng hợp (synthetic data)** được ghi nhãn rõ, không dùng tiền thật, không kết nối tài khoản giao dịch thật hay dữ liệu khách hàng thật.

---

## 1. Bản đồ Thống nhất 6 Trục (Unified 6-Track Master Map)

Toàn bộ kho kiến thức được chia thành 6 trục liên kết chặt chẽ. Người học không học dàn trải cả 6 trục cùng lúc mà đi từ nền tảng toán–hệ thống rồi rẽ nhánh theo vai trò mục tiêu.

| Trục | Phạm vi cốt lõi | Điểm vào chính | Liên kết thực hành & kiểm tra |
|---|---|---|---|
| **Trục 1: HFT, Quant & Fintech Engineering** | Tiền, kế toán sổ kép, payment rails, sổ lệnh (order book), độ trễ thấp, Rust từ nền tảng tới systems, bao phủ ngành fintech | [[100 - Fintech and HFT Learning Path\|100 - Learning Path]], [[110 - Fintech Engineering Hub\|110 - Fintech Hub]], [[109 - Rust Foundations to Systems Learning Path\|109 - Rust Path]], [[108 - Industry Coverage Matrix\|108 - Coverage Matrix]] | Thực hành và kiểm định theo trục Fintech/HFT trong [[100 - Fintech and HFT Learning Path\|100 - Learning Path]] |
| **Trục 2: Core Math & Algorithms for Quant & AI** | 7 Trụ cột Toán Đại học (Linear Algebra, Probability/Martingales, Statistics/ML Theory, Information Theory, Optimization, Stochastic Calculus/RL, Time Series/Numerical) và khung thuật toán Quant–AI | [[201 - Core Math for Quant and AI Hub\|201 - Core Math Hub]], [[210 - Quantitative Algorithms and AI Blueprint Hub\|210 - Quant & AI Algorithms Hub]] | [[252 - Math Quant Distributed and Inference Practice Problems\|252 - Practice Bank]], [[253 - Master Zero-Library and Systems Project Briefs\|253 - Project Briefs]] |
| **Trục 3: Distributed Systems & Engines** | Nhất quán (Linearizability), đồng thuận (Raft/Paxos), storage engines, replication, failure modes, OLAP columnar/Lakehouse engines (`228`) và Vector Retrieval engines (`229`) | [[220 - Distributed Systems and Engines Hub\|220 - Distributed Systems Hub]] | [[252 - Math Quant Distributed and Inference Practice Problems\|252 - Practice Bank]], [[253 - Master Zero-Library and Systems Project Briefs\|253 - Project Briefs]] |
| **Trục 4: AI Inference, GPU Kernels & Pre-Training Engines** | Roofline model, KV-cache, PagedAttention, continuous batching, quantization, speculative decoding, GPU Kernel Engineering (`237`), Large-Scale Pre-Training (`238`), Post-Transformer SSM/Hybrid (`239`) và post-training RL infrastructure | [[230 - AI Inference and Post-Training Engines Hub\|230 - AI Inference & Post-Training Hub]] | [[252 - Math Quant Distributed and Inference Practice Problems\|252 - Practice Bank]], [[253 - Master Zero-Library and Systems Project Briefs\|253 - Project Briefs]] |
| **Trục 5: AI-Era Mastery & Verification** | Phương pháp kiểm chứng đầu ra của LLM/coding agent, chống ảo giác toán–hệ thống, differential testing, invariants và sở hữu mô hình tinh thần | [[240 - AI-Era Mastery and Verification Hub\|240 - AI-Era Mastery Hub]] | Áp dụng xuyên suốt cho mọi bài nộp ở [[252 - Math Quant Distributed and Inference Practice Problems\|252]] và [[253 - Master Zero-Library and Systems Project Briefs\|253]] |
| **Trục 6: 4-Role Interview & Practice System** | Ma trận phỏng vấn 4 vai trò (Quant Researcher, Quant Developer / HFT, AI/ML Systems Engineer, Distributed Systems Engineer), chẩn đoán onsite và hệ thống bài tập–dự án | [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook\|250 - 4-Role Interview Matrix]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions\|251 - Onsite Diagnostic]], [[252 - Math Quant Distributed and Inference Practice Problems\|252 - Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs\|253 - Project Briefs]] | Đề bài thuần (problem-only), không kèm lời giải mẫu |

```mermaid
flowchart TD
    M200["200 - Master Map & 5-Layer Learning OS"]
    T1["Track 1: Fintech / HFT / Rust (100, 110, 109)"]
    T2["Track 2: Core Math & Quant/AI Algos (201, 210)"]
    T3["Track 3: Distributed Systems Engines (220)"]
    T4["Track 4: AI Inference & Post-Training (230)"]
    T5["Track 5: AI-Era Mastery & Verification (240)"]
    T6["Track 6: 4-Role Interview & Practice (250, 251, 252, 253)"]

    M200 --> T1
    M200 --> T2
    M200 --> T3
    M200 --> T4
    M200 --> T5
    T2 --> T4
    T1 --> T3
    T3 --> T4
    T5 --> T6
    T1 --> T6
    T2 --> T6
    T3 --> T6
    T4 --> T6
```

---

## 2. Quy tắc Cắt tỉa Toán Phổ thông (High-School Khan Academy Pruning Rule)

Một trong những bẫy tốn thời gian nhất của người tự học là quay lại học toàn bộ giáo trình toán phổ thông (hoặc làm hết hàng trăm bài tập Khan Academy từ đại số lớp 8 đến giải tích phổ thông) trước khi chạm tới toán đại học. Cách học tuyến tính đó gây kiệt sức mà **không** rèn đúng cơ bắp chứng minh và mô hình hóa dùng trong Quant, AI và Systems.

**Quy tắc cắt tỉa 90%:** Chủ động **bỏ qua khoảng 90%** phần luyện kỹ năng phổ thông dư thừa: phân tích đa thức phức tạp bằng tay, biến đổi lượng giác đánh đố, khảo sát hàm số vẽ đồ thị thủ công, mẹo đổi biến tích phân phức tạp, hình học phẳng tổng hợp kiểu thi học sinh giỏi, và các bài tính nhẩm lặp lại.

**Chỉ giữ lại đúng 6 tiền đề bắt buộc (6 Non-Negotiable Prerequisites)** — kiểm tra bằng khả năng tự viết lại công thức và áp dụng trong 30 phút, rồi đi thẳng vào **7 Trụ cột Đại học (`202`–`208`)**:

| # | Tiền đề bắt buộc | Mức độ cần đạt tối thiểu | Tại sao cần và nối thẳng vào trụ cột nào |
|---|---|---|---|
| 1 | **Chain Rule** (Đạo hàm hàm hợp) | Viết đúng $\frac{d}{dx} f(g(x)) = f'(g(x))g'(x)$ và mở rộng đa biến $\frac{\partial L}{\partial x} = \sum_j \frac{\partial L}{\partial y_j} \frac{\partial y_j}{\partial x}$ | Cơ sở trực tiếp của Matrix Calculus, Backpropagation / VJP [S135] ([[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202]]) và Itô's Lemma ([[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory\|207]]) |
| 2 | **Taylor Series** (Khai triển Taylor bậc 1–2) | Nắm khai triển $f(x + \delta) \approx f(x) + f'(x)\delta + \frac{1}{2} f''(x)\delta^2$ và ý nghĩa phần dư $O(\delta^3)$ | Nền tảng của Newton's method, độ lồi/Hessian [S143] ([[206 - Convex and Non-Convex Optimization for Finance and Deep Learning\|206]]), quadratic variation trong giải tích ngẫu nhiên ([[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory\|207]]) |
| 3 | **Integrals** (Tích phân xác định & tích phân từng phần) | Hiểu tích phân như tổng diện tích/kỳ vọng liên tục $\int x f(x)\,dx$, đổi cận cơ bản, integration by parts | Nền tảng của PDF/CDF, kỳ vọng liên tục, Entropy & KL Divergence [S142] ([[203 - Discrete Probability First-Step Analysis and Martingales\|203]], [[205 - Information Theory Entropy KL Divergence and Fisher Information\|205]]) |
| 4 | **Logarithms** (Lôgarit & hàm mũ) | Biến đổi $\log(ab) = \log a + \log b$, đạo hàm $\frac{d}{dx}\ln x = 1/x$, nhận diện $\exp(\log(\cdot))$ và log-sum-exp | Chuyển tích xác suất thành tổng log-likelihood, log-odds cập nhật Bayes [S137], Shannon entropy [S142], ổn định số học trong Softmax ([[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202]], [[204 - Applied Statistics Multiple Testing and ML Theory\|204]], [[205 - Information Theory Entropy KL Divergence and Fisher Information\|205]]) |
| 5 | **Combinatorics** (Tổ hợp cơ bản) | Quy tắc nhân/cộng, hoán vị $n!$, tổ hợp $\binom{n}{k}$, nguyên lý bao hàm–loại trừ cơ bản | Đếm không gian mẫu rời rạc, phân phối nhị thức, order statistics [S137] ([[203 - Discrete Probability First-Step Analysis and Martingales\|203]]) |
| 6 | **Basic Linear Algebra** (Đại số tuyến tính cơ sở) | Tích vô hướng (dot product), nhân ma trận $AB$ với kiểm tra kích thước $(m \times k)(k \times n)$, giải hệ tuyến tính 2–3 ẩn | Cửa vào trực tiếp cho 4 không gian con cơ bản, SVD, Cholesky và QR [S136] ([[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202]]) |

Khi đã kiểm tra xong 6 điểm trên, điều hướng thẳng vào [[201 - Core Math for Quant and AI Hub]] để học tuần tự theo đồ thị phụ thuộc của 7 Trụ cột (`202`–`208`):
- [[202 - Linear Algebra and Matrix Calculus for Quant and AI]]
- [[203 - Discrete Probability First-Step Analysis and Martingales]]
- [[204 - Applied Statistics Multiple Testing and ML Theory]]
- [[205 - Information Theory Entropy KL Divergence and Fisher Information]]
- [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]]
- [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]]
- [[208 - Time Series Analysis and Numerical Methods]]

---

## 3. Hệ điều hành Học tập 5 Tầng (5-Layer Learning Operating System)

Đọc sách giáo khoa từ đầu đến cuối và highlight tạo ra **ảo giác thành thạo (illusion of competence)**: não nhận diện quen mặt công thức khi nhìn thấy nó, nhưng hoàn toàn sụp đổ khi đứng trước bảng trắng phỏng vấn hoặc khi hệ thống production cho ra `NaN`. Hệ điều hành 5 Tầng biến việc học thành một vòng phản hồi kiểm chứng chặt chẽ.

### Tầng 1: Dual Coding — Trực quan Hình học $\to$ Đóng sách Chứng minh lại trên Giấy trắng

- **Cơ chế:** Mỗi khái niệm toán hoặc hệ thống luôn có hai mã hóa bổ trợ: (a) **mã hóa không gian–hình học / cơ chế vật lý** (ví dụ: ma trận là phép biến đổi tuyến tính bóp méo mặt cầu đơn vị thành ellipsoid [S136]; điều kiện KKT là gradient mục tiêu nằm trong nón pháp tuyến của tập ràng buộc [S143]; martingale là trò chơi công bằng có kỳ vọng có điều kiện không trôi [S137]), và (b) **mã hóa đại số–ký hiệu chặt chẽ**.
- **Giao thức bắt buộc:** Xem trực quan hóa / đọc chứng minh $\to$ **đóng toàn bộ sách, tab và ghi chú** $\to$ tự chứng minh lại từng bước từ tiên đề trên một tờ giấy trắng (blank sheet). Bất kỳ bước nào bị khựng chính là lỗ hổng thật, không phải “chỉ quên một dấu trừ”.

### Tầng 2: Feynman 1-Page Compression — Nén 1 Trang theo 3 Câu hỏi Cốt tử

- **Cơ chế:** Sau khi chứng minh xong, ép toàn bộ một chủ đề (ví dụ: Cholesky Decomposition hoặc Optional Stopping Theorem) xuống **đúng 1 trang giấy duy nhất** bằng ngôn ngữ đơn giản nhất mà không đánh mất độ chính xác kỹ thuật.
- **3 câu hỏi bắt buộc phải có trên trang nén:**
  1. **Giải quyết bài toán gì?** (Đầu vào, đầu ra và tại sao cách ngây thơ trước đó thất bại?)
  2. **Những giả định ẩn (hidden assumptions) nào phải thỏa mãn?** (Ví dụ: ma trận phải đối xứng xác định dương; chuỗi phải dừng yếu; thời điểm dừng phải thỏa mãn chặn đều hoặc tích phân đều.)
  3. **Cơ chế vỡ (breakdown mode) khi giả định bị vi phạm là gì?** (Chệch ước lượng, phân kỳ số học, `NaN`, nổ độ phức tạp, hay phá hủy PnL trong stress regime?)

### Tầng 3: Interleaving — Luyện tập Trộn lẫn & Bóc nhãn Chương

- **Cơ chế:** Luyện tập theo khối đơn lẻ (blocked practice — làm 20 bài liền cùng chương “Markov Chains”) khiến người học bỏ qua kỹ năng quan trọng nhất trong nghiên cứu và phỏng vấn: **chẩn đoán cấu trúc bài toán**.
- **Giao thức bắt buộc:** Mỗi phiên luyện tập giải quyết bài toán phải trộn **1 chủ đề mới + 2 đến 3 chủ đề cũ**, và **xóa sạch nhãn chương (chapter labels stripped)** khỏi đề bài. Người học phải tự quyết định liệu bài toán cần First-Step Analysis, Martingale, Lagrange/KKT hay SVD trước khi viết dòng công thức đầu tiên.

### Tầng 4: Zero-Library Math-to-Code — Tự Triển khai từ Con số 0

- **Cơ chế:** Toán chỉ thực sự trở thành trực giác kỹ sư khi bạn chạm vào giới hạn của số dấu phẩy động IEEE-754, độ phức tạp bộ nhớ và độ nhạy điều kiện (conditioning).
- **Giao thức bắt buộc:** Triển khai thuật toán cốt lõi **chỉ bằng mảng thuần hoặc phép toán tensor cơ bản** (ví dụ: mảng/list/NumPy cơ sở chỉ dùng cộng/trừ/nhân/chia và vòng lặp hoặc phép nhân ma trận cơ bản — **cấm** gọi `scipy.linalg.cholesky`, `sklearn.decomposition.PCA`, `torch.autograd`, `scipy.optimize.minimize`, hay `statsmodels.tsa` làm lõi giải). Thư viện chuẩn chỉ được phép gọi ở **bước kiểm thử đối chiếu (differential test oracle)** để xác nhận kết quả tự cài đặt khớp trong sai số `1e-6` [S135][S155][S167].

### Tầng 5: Spaced Repetition (`Day 1 -> 3 -> 7 -> 21 -> 60`) & Structured Error Log Taxonomy

- **Lịch lặp ngắt quãng (Active Recall — không đọc lại thụ động):**
  - **Day 1:** Chứng minh trên giấy trắng + viết xong Feynman 1-Page.
  - **Day 3:** Tự tái hiện lại các bước chứng minh mấu chốt và giải 2 bài trộn nhãn từ [[252 - Math Quant Distributed and Inference Practice Problems]].
  - **Day 7:** Trả lời miệng không nhìn tài liệu 2–3 câu hỏi từ [[251 - Master Onsite Diagnostic and Specialist Interview Questions]] và kiểm tra lại giả định ẩn.
  - **Day 21:** Kiểm tra **Active Recall Exit Gate** (chọn ngẫu nhiên tập thẻ khái niệm + chứng minh ngắn + bài tính nhỏ, phải đạt `> 85%` không cần gợi ý).
  - **Day 60:** Ôn tổng hợp liên trụ cột (ví dụ: nối SVD $\to$ PCA $\to$ Ridge $\to$ Condition Number $\to$ Backprop stability).
- **Bảng phân loại lỗi có cấu trúc (Structured Error Log Taxonomy):** Mọi lần làm sai trong proof, code hay mock interview đều phải ghi log với đúng 1 trong 5 nhãn gốc sau (không ghi mơ hồ kiểu “làm ẩu”):

| Mã loại lỗi | Mô tả gốc rễ | Hành động khắc phục bắt buộc |
|---|---|---|
| `E1 - Concept Gap` | Hiểu sai định nghĩa hoặc bản chất đối tượng (ví dụ: nhầm $E[X \mid Y]$ là hằng số thay vì biến ngẫu nhiên) | Quay về Tầng 1 (Dual Coding) và chứng minh lại định nghĩa trên giấy trắng |
| `E2 - Hidden Assumption` | Áp dụng định lý khi điều kiện cần bị vi phạm (ví dụ: dùng OST cho chiến lược gấp thếp không chặn đều) | Bổ sung phản ví dụ (counterexample) vào trang Feynman 1-Page |
| `E3 - Algebraic / Sign Slip` | Sai dấu, nhầm chiều chuyển vị (transpose), nhầm numerator vs denominator layout | Viết kiểm tra chiều (dimension check) và kiểm tra trường hợp biên $1 \times 1$ / $2 \times 2$ |
| `E4 - Numerical / Conditioning` | Thuật toán đúng trên $\mathbb{R}$ nhưng nổ sai số trên `float64` (ví dụ: `X.T @ X`, tràn `exp` trong Softmax, hủy số gần nhau) | Viết unit test với ma trận ill-conditioned và so sánh trực tiếp với giải thuật ổn định (QR, log-sum-exp) |
| `E5 - Boundary / Interface` | Xử lý sai trạng thái biên, tập rỗng, hội tụ giả, sai đơn vị thời gian hoặc rò rỉ dữ liệu (data leakage) | Thêm property-based test / invariant check vào suite kiểm thử của dự án |

---

## 4. Khung Thực thi 16 Tuần Math-to-Code (30% Theory / 70% Proof & Zero-Library Code)

Phân bổ thời gian trong mỗi tuần tuân theo nguyên tắc **30% Lý thuyết (đọc nguồn gốc, trực quan hình học)** và **70% Thực chứng (chứng minh trên giấy trắng, giải bài trộn nhãn, lập trình Zero-Library và viết test đối chiếu)**.

| Giai đoạn | Trọng tâm Toán & Cơ chế | Bài học cốt lõi | Dự án Capstone bắt buộc ([[253 - Master Zero-Library and Systems Project Briefs\|253]]) |
|---|---|---|---|
| **Tuần 1–4** | Đại số tuyến tính số học, Matrix Calculus (VJP), Xác suất rời rạc, First-Step Analysis & Martingales | [[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202]], [[203 - Discrete Probability First-Step Analysis and Martingales\|203]] | `PJ-L1-15` — Zero-Library Linear Algebra & Mini Reverse-Mode Autodiff (Cholesky, QR, SVD/PCA và đồ thị autodiff kiểm chứng bằng sai phân hữu hạn) |
| **Tuần 5–8** | Lý thuyết Thông tin số học (Log-Sum-Exp, Entropy, KL, JS), Chuỗi Markov / Martingale & Kiểm định chuỗi thời gian [S155] | [[203 - Discrete Probability First-Step Analysis and Martingales\|203]], [[204 - Applied Statistics Multiple Testing and ML Theory\|204]], [[205 - Information Theory Entropy KL Divergence and Fisher Information\|205]], [[208 - Time Series Analysis and Numerical Methods\|208]] | `PJ-L1-16` — Numerical Information Theory, Markov Simulator & ADF Engine (mô-đun thông tin ổn định số học, First-Step Analysis + Monte Carlo và động cơ ADF từ OLS gốc) |
| **Tuần 9–12** | Tối ưu Lồi/Phi lồi (AdamW, L-BFGS, KKT/QP), Học máy Bảng bậc hai & Kiểm định chống rò rỉ dữ liệu | [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning\|206]], [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML\|211]] | `PJ-L2-27` — Zero-Library Optimizers, Markowitz QP, Mini-XGBoost & Purged K-Fold (AdamW/L-BFGS, bộ giải QP thỏa 4 điều kiện KKT, Mini-XGBoost và Purged/Embargoed K-Fold) |
| **Tuần 13–16** | Giải tích Ngẫu nhiên, Lọc trạng thái [S167], Quá trình Hawkes $\mathcal{O}(1)$, Lý thuyết RL [S148] & Thuật toán Post-Training thuần tensor | [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory\|207]], [[176 - Numerical Finance and Stochastic Methods\|176]], [[210 - Quantitative Algorithms and AI Blueprint Hub\|210]], [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives\|212]], [[214 - Reinforcement Learning and Post-Training AI Algorithms\|214]], [[220 - Distributed Systems and Engines Hub\|220]], [[230 - AI Inference and Post-Training Engines Hub\|230]], [[240 - AI-Era Mastery and Verification Hub\|240]], [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook\|250]] | `PJ-L2-28` — Zero-Library Kalman Filter (Joseph), SDE, Hawkes & Pure-Tensor PPO/GRPO/DPO (lọc Kalman 10000 bước PSD, OU/GBM, Hawkes đa biến $\mathcal{O}(1)$ và vòng lặp thuần tensor PPO/GRPO/DPO kèm ablation $\beta$) |

*Lưu ý nhịp học:* Nếu kết thúc Tuần 4 mà chưa qua đủ 4 Exit Gates của giai đoạn 1, **dừng lại khắc phục lỗ hổng** thay vì chạy tiếp sang Tuần 5 để giữ đúng tiến độ lịch. Lịch 16 tuần là cấu trúc học tập, không phải hạn chót để bỏ qua kiểm chứng.

---

## 5. Bốn Cửa Thoát Bắt buộc (4 Mandatory Exit Gates)

Một trụ cột toán học hoặc giai đoạn dự án chỉ được tính là **hoàn thành** khi vượt qua đồng thời cả 4 cửa thoát sau:

| Exit Gate | Tiêu chí kiểm chứng cụ thể | Tiêu chuẩn đạt (Pass Threshold) |
|---|---|---|
| **Gate 1 — Blank-Sheet Proof** | Đóng toàn bộ tài liệu và chứng minh lại định lý/dẫn xuất trọng tâm (ví dụ: điều kiện $\kappa_2(X^T X) = \kappa_2(X)^2$, gradient Softmax+CE, công thức Gambler's Ruin qua OST) | Hoàn thành logic kín, không bước nhảy “hiển nhiên”, đúng kích thước và dấu |
| **Gate 2 — Hidden Assumptions & Failure Modes** | Liệt kê giả định ẩn của định lý/thuật toán và xây dựng phản ví dụ hoặc kịch bản thất bại cụ thể | Nêu đúng **$\ge 2$ giả định ẩn** kèm **hệ quả toán học/hệ thống cụ thể** khi từng giả định bị phá vỡ |
| **Gate 3 — Zero-Library Numerical Match** | Chạy cài đặt Zero-Library trên bộ test đa dạng (gồm cả biên và ill-conditioned cases) và đối chiếu với reference solver chuẩn | Sai số tuyệt đối hoặc tương đối so với reference nằm trong ngưỡng **`1e-6`** (hoặc nêu rõ giới hạn `float64` bằng chứng minh condition number khi bài toán bản chất ill-conditioned) |
| **Gate 4 — Day-21 Active Recall** | Kiểm tra truy xuất chủ động ở mốc ngày thứ 21 (câu hỏi trộn nhãn, không xem ghi chú trước giờ làm) | Điểm chính xác **`> 85%`** trên toàn bộ bộ câu hỏi recall và giải thích được mọi mục trong Error Log cũ |

---

## 6. Cơ chế Thất bại và Đánh đổi của chính Hệ điều hành Học tập

Ngay cả một lộ trình tốt cũng có failure modes khi vận hành sai:

1. **Lạm dụng AI để qua Gate 3 (Fake Ownership):** Nhờ LLM sinh code Zero-Library rồi chạy qua test `1e-6` khiến người học vượt Gate 3 trên giấy nhưng sụp đổ ngay lập tức ở Gate 1 (giấy trắng) và Gate 4 (Day 21). Khắc phục bằng quy trình kiểm chứng độc lập tại [[240 - AI-Era Mastery and Verification Hub]].
2. **Mắc kẹt ở Tầng 1 (Proof Perfectionism):** Dành 3 tuần chứng minh mọi bổ đề giải tích độ đo (measure theory) trừu tượng mà không viết dòng code nào. Tỷ lệ `30% Theory / 70% Proof & Code` buộc mọi lý thuyết phải hạ cánh xuống bài toán số học và hệ thống cụ thể.
3. **Bỏ qua Interleaving:** Chỉ luyện đề ngay sau khi vừa đọc bài tương ứng khiến kỹ năng chẩn đoán bài toán bị teo. Luôn rút bài ngẫu nhiên từ [[252 - Math Quant Distributed and Inference Practice Problems]] và [[251 - Master Onsite Diagnostic and Specialist Interview Questions]] sau khi đã học ít nhất 2 trụ cột.
4. **Đánh đồng tốc độ hoàn thành với trình độ thị trường:** Qua nhanh 16 tuần trên bộ test nhỏ không đồng nghĩa sẵn sàng cho production HFT hay vị trí nghiên cứu cấp cao; cần tiếp tục đẩy sâu lên L3–L4 qua hệ thống thực hành chuyên sâu và bài đọc nguồn sơ cấp.

---

## 7. Thang Năng lực L0–L4 cho Toàn hệ thống

| Level | Dấu hiệu năng lực thực chất | Bằng chứng tối thiểu |
|---|---|---|
| **L0 — Orientation & Prerequisites** | Vượt qua 6 tiền đề phổ thông, phân biệt đúng định nghĩa–cơ chế–giả định, thiết lập được Error Log và vòng lặp học [[106 - Learning Loop and Search Keywords\|106]] | Tự viết được 6 tiền đề không nhìn tài liệu + sơ đồ 6 trục |
| **L1 — Verified Foundations** | Tự chứng minh và tự cài đặt Zero-Library cho nền tảng đại số tuyến tính, xác suất, thống kê và tối ưu cơ bản (`PJ-L1-15`, `PJ-L1-16`) | Đạt đủ 4 Exit Gates trên Pillars 1–5 với sai số `< 1e-6` |
| **L2 — Integrated Quant & Systems Builder** | Kết nối toán ngẫu nhiên, chuỗi thời gian, thuật toán Quant/AI và nền tảng hệ thống phân tán thành pipeline chạy tái lập được (`PJ-L2-27`, `PJ-L2-28`) | Báo cáo lỗi số học, kịch bản hỏng hóc (fault scenarios) và kiểm định không rò rỉ dữ liệu |
| **L3 — Specialist & Trade-off Engineer** | Làm chủ chiều sâu ở tối thiểu 1 vai trò mục tiêu (Quant, HFT, Distributed Systems hoặc AI Inference), định lượng được trade-off độ chính xác–độ trễ–bộ nhớ–rủi ro | Thiết kế và bảo vệ kiến trúc dưới tải/stress trên bài thi mô phỏng [[251 - Master Onsite Diagnostic and Specialist Interview Questions\|251]] |
| **L4 — Principal Architect & Research Lead** | Xác định ranh giới mô hình–hệ thống, thiết kế cơ chế kiểm chứng đa tầng cho cả con người lẫn AI agent, quản trị rủi ro mô hình và rủi ro vận hành ở quy mô tổ chức | Decision packet có định lượng bất định, bằng chứng thực nghiệm độc lập và tiêu chí dừng (kill criteria) |

---

## Phòng thí nghiệm Trực quan và Hình SVG

Hình tổng hợp **Layer 0** (Taylor, tích phân Riemann, ổn định Log-Sum-Exp) đi kèm **32 mô phỏng tương tác offline** cho toàn bộ 6 trục học tập.

![01_layer0_calculus_logsumexp.svg](../assets/figures/01_layer0_calculus_logsumexp.svg)

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`simpson-learningos`)](../docs/visual-lab/index.html#sim=simpson-learningos) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Tự kiểm tra người học (Learner Self-Checks)

1. Hãy đóng ghi chú và liệt kê chính xác 6 tiền đề phổ thông cần giữ lại theo Pruning Rule, giải thích mỗi tiền đề nối trực tiếp vào công cụ toán đại học nào.
2. Tại sao chỉ chạy qua bài test so khớp `1e-6` (Gate 3) lại chưa đủ để khẳng định bạn đã hiểu một thuật toán số học? Hãy nêu một kịch bản mà Gate 1 hoặc Gate 2 bắt được lỗ hổng mà Gate 3 bỏ sót.
3. Trong Error Log Taxonomy, sự khác biệt giữa lỗi `E2 - Hidden Assumption` và `E4 - Numerical / Conditioning` là gì? Cho một ví dụ cụ thể cho từng loại.
4. Tại sao bài luyện tập ở Tầng 3 bắt buộc phải bóc nhãn chương (interleaving) thay vì làm hết bài tập cuối chương ngay sau khi đọc?

---

## Từ khóa tra cứu (Search Keywords)

`"dual coding cognitive science"`, `"retrieval practice active recall spaced repetition"`, `"interleaved practice versus blocked practice"`, `"Feynman technique mental models"`, `"zero library implementation numerical verification"`, `"differential testing oracle floating point"`, `"error log taxonomy deliberate practice"`, `"quant developer AI systems learning roadmap"`.

## Điều hướng tiếp theo

- Bắt đầu học 7 Trụ cột Toán: [[201 - Core Math for Quant and AI Hub]]
- Công cụ vận hành 5-Layer Learning OS: [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]] (sổ lỗi `E1`–`E5` & xuất Anki `.tsv` qua `scripts/export_anki_tsv.py` `[S258]`) và [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]] (bảng tiến độ `4` Exit Gates & lệnh `pytest` cho `4` test-only capstone harnesses `PJ-L1-15`, `PJ-L1-16`, `PJ-L2-27`, `PJ-L2-28`)
- Đường vào Fintech & HFT cốt lõi: [[100 - Fintech and HFT Learning Path]] và [[109 - Rust Foundations to Systems Learning Path]]
- Chuẩn bị phỏng vấn 4 vai trò và kho đề bài: [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]]
- Kiểm tra nguồn sơ cấp: [[140 - Verified Source Register]]
