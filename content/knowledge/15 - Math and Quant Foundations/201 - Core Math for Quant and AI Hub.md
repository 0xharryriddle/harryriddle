---
title: 201 - Core Math for Quant and AI Hub
tags: [math/hub, quant/foundations, ai/foundations, learning/curriculum]
aliases: [Core Math Hub, 7 Math Pillars, Toan nen tang Quant va AI]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Trung tâm Toán Nền tảng cho Quant và AI (7 Core Math Pillars Hub)

## Tiên quyết, phạm vi và cách dùng Hub này

Hub này là bản đồ chỉ huy cho **7 Trụ cột Toán Đại học (`202`–`208`)** — lớp nền tảng chung phục vụ đồng thời cho **Quantitative Research / HFT**, **Machine Learning / Deep Learning Theory**, và **AI Systems / Numerical Engineering**.

Trước khi vào trụ cột đầu tiên, hãy đảm bảo bạn đã đi qua **High-School Pruning Rule** (6 tiền đề bắt buộc) và nắm quy trình **5-Layer Learning OS** tại [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]. Nếu cần ôn lại ngôn ngữ xác suất thống kê nhập môn cho kỹ sư fintech hoặc bức tranh numerical finance hiện có trong kho, đọc bổ trợ [[107 - Probability Statistics and Evidence Foundations]] và [[176 - Numerical Finance and Stochastic Methods]]. Toàn bộ nguồn gốc được đối chiếu phạm vi tại [[140 - Verified Source Register]].

Mục tiêu của 7 trụ cột này **không phải** học thuộc danh sách công thức để làm bài thi đóng khung, mà là làm chủ ba năng lực của kỹ sư–nhà nghiên cứu cấp cao:
1. **Dẫn xuất từ nguyên lý đầu (first-principles derivation):** hiểu vì sao công thức xuất hiện và điều kiện biên nào giữ nó đúng.
2. **Nhận diện sai số số học và mô hình (numerical & model pathology):** phân biệt lỗi toán học, lỗi biểu diễn `float64`/`fp16` và lỗi vi phạm giả định phân phối.
3. **Biến toán thành mã nguồn không hộp đen (Zero-Library implementation):** kiểm chứng lý thuyết bằng thuật toán tự viết đối chiếu chuẩn.

---

## 1. Bảng Tổng thể 7 Trụ cột Toán Cốt lõi (Master Table of 7 Pillars)

| Trụ cột | Chủ đề & Cơ chế cốt lõi | Tài liệu & Khóa học kinh điển (Canonical Sources) | Ứng dụng trực tiếp trong Quant, HFT & AI |
|---|---|---|---|
| **Pillar 1:** [[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202 - Linear Algebra & Matrix Calculus]] | 4 không gian con cơ bản, trực giao & Gram-Schmidt vs Householder QR, phổ ma trận đối xứng PSD, SVD & PCA, Cholesky ($A = LL^T$), điều kiện số $\kappa(X)$, Jacobian/Hessian, quy tắc layout và Reverse-Mode Autodiff (VJP) | 3Blue1Brown (*Essence of Linear Algebra*), MIT 18.06 Gilbert Strang [S136], Parr & Howard (*The Matrix Calculus You Need For Deep Learning*) [S135], MIT 18.S096 Linear Algebra [S82] | Hồi quy ổn định số học, mô hình nhân tố (factor models), phân rã hiệp phương sai cho Monte Carlo, lan truyền ngược (backprop), nén mô hình low-rank (LoRA / SVD) |
| **Pillar 2:** [[203 - Discrete Probability First-Step Analysis and Martingales\|203 - Discrete Probability, FSA & Martingales]] | Cập nhật Bayes dạng odds/log-odds, kỳ vọng có điều kiện ($E[X \mid Y]$), Tower Property, Law of Total Variance, Order Statistics, First-Step Analysis, chuỗi Markov (bất khả quy, phi tuần hoàn, phân phối dừng $\pi P = \pi$), Martingales, Optional Stopping Theorem (OST) & Wald's Identity | Harvard Stat 110 (Blitzstein & Hwang) [S137], Timothy Crack (*Heard on the Street*), Frederick Mosteller (*Fifty Challenging Problems*), NIST Probability Basics [S41][S43] | Lọc adverse selection thời gian thực, mô hình hóa trạng thái sổ lệnh & chuyển đổi regime, định giá trò chơi dừng, chặn rủi ro phá sản (Gambler's Ruin) và bẫy chiến lược gấp thếp |
| **Pillar 3:** [[204 - Applied Statistics Multiple Testing and ML Theory\|204 - Applied Statistics, Multiple Testing & ML Theory]] | Ước lượng MLE/MAP, phân rã Bias–Variance, kiểm định giả thuyết, kiểm soát lỗi đa giả thuyết (FWER/FDR, Deflated Sharpe / PBO), kiểm chứng chuỗi thời gian tài chính không rò rỉ (Purged K-Fold), Regularization & lý thuyết tổng quát hóa Deep Learning | Hastie, Tibshirani & Friedman (*Elements of Statistical Learning — ESL*) [S138], Marcos López de Prado (*Advances in Financial Machine Learning — AFML*) [S160], Simon J.D. Prince (*Understanding Deep Learning — UDL*) [S141] | Chống data-snooping khi backtest hàng trăm tín hiệu alpha, ước lượng bất định trung thực, thiết kế kiến trúc và kiểm soát generalization gap trong mô hình học sâu |
| **Pillar 4:** [[205 - Information Theory Entropy KL Divergence and Fisher Information\|205 - Information Theory, Entropy, KL & Fisher]] | Entropy Shannon, Cross-Entropy, phân kỳ KL (bất đối xứng: forward vs reverse KL), Mutual Information, bất đẳng thức Data Processing & Pinsker, Fisher Information Matrix (FIM), Cramér–Rao Lower Bound và Natural Gradient | David MacKay (*Information Theory, Inference, and Learning Algorithms*) [S142] | Thiết kế hàm mất mát huấn luyện LLM (cross-entropy), ràng buộc cập nhật chính sách KL trong PPO/RLHF/DPO, chọn lọc đặc trưng phi tuyến, đánh giá giới hạn độ chính xác ước lượng tham số |
| **Pillar 5:** [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning\|206 - Convex & Non-Convex Optimization]] | Tập lồi & hàm lồi, điều kiện bậc 1–2, đối ngẫu Lagrange & KKT, Gradient Descent / Momentum / AdamW, Newton / L-BFGS, Projected & Proximal Gradient, ADMM, cảnh quan tối ưu không lồi (saddle points, sharpness, conditioning) | Stephen Boyd & Lieven Vandenberghe (*Convex Optimization* / Stanford EE364a) [S143] | Tối ưu danh mục Mean–Variance có ràng buộc đòn bẩy/chi phí giao dịch, hiệu chỉnh đường cong lãi suất/volatility surface, ổn định huấn luyện mạng sâu quy mô lớn |
| **Pillar 6:** [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory\|207 - Stochastic Calculus, Control & RL Theory]] | Chuyển động Brown, biến phân bậc hai (quadratic variation), bổ đề Itô, phương trình vi phân ngẫu nhiên (SDE), định lý Girsanov & độ đo trung lập rủi ro, HJB (Hamilton–Jacobi–Bellman), MDP, Bellman optimality, Policy Gradient, Actor–Critic & PPO/GRPO | Steven Shreve (*Stochastic Calculus for Finance*), MIT 18.S096 [S81][S83], Sutton & Barto (*Reinforcement Learning*) [S147], OpenAI Spinning Up [S148], UC Berkeley CS285 (*Deep Reinforcement Learning*) | Định giá phái sinh và phòng hộ Greeks, thực thi lệnh tối ưu (Almgren–Chriss / Avellaneda–Stoikov), tối ưu market making và hậu huấn luyện (post-training RL) cho LLM |
| **Pillar 7:** [[208 - Time Series Analysis and Numerical Methods\|208 - Time Series & Numerical Methods]] | Tính dừng (stationarity), ACF/PACF, ARMA/ARIMA, GARCH mô hình hóa cụm biến động (volatility clustering), đồng liên kết (cointegration), mô hình không gian trạng thái (State-Space) & bộ lọc Kalman/Bayesian, sai phân hữu hạn (PDE), Monte Carlo giảm phương sai và giải nghiệm số | Hyndman & Athanasopoulos (*Forecasting: Principles and Practice — FPP3*) [S155], Roger Labbe (*Kalman and Bayesian Filters in Python*) [S156], QuantEcon [S167] | Dự báo biến động, giao dịch cặp (pairs trading / mean reversion), ước lượng trạng thái ẩn từ tín hiệu nhiễu độ trễ thấp, giải số SDE/PDE và kiểm chứng hội tụ Monte Carlo |

---

## 2. Đồ thị Phụ thuộc giữa các Trụ cột (Dependency DAG)

Không cần học nối tiếp cứng nhắc cả 7 trụ cột một đường thẳng, nhưng các cạnh phụ thuộc cứng (hard dependencies) sau đây **không được nhảy cóc** vì thiếu cơ sở sẽ dẫn tới học vẹt công thức:

```mermaid
flowchart TD
    P0["6 Tiền đề Phổ thông (200 Pruning Rule)"]
    P1["Pillar 1: 202 Linear Algebra & Matrix Calculus"]
    P2["Pillar 2: 203 Discrete Prob, FSA & Martingales"]
    P3["Pillar 3: 204 Applied Stats, Multiple Testing & ML"]
    P4["Pillar 4: 205 Information Theory, KL & Fisher"]
    P5["Pillar 5: 206 Convex & Non-Convex Optimization"]
    P6["Pillar 6: 207 Stochastic Calculus, Control & RL"]
    P7["Pillar 7: 208 Time Series & Numerical Methods"]
    A210["210 - Quantitative Algorithms & AI Blueprint Hub"]
    I230["230 - AI Inference & Post-Training Hub"]

    P0 --> P1
    P0 --> P2
    P1 --> P3
    P2 --> P3
    P2 --> P4
    P1 --> P5
    P3 --> P5
    P4 --> P5
    P2 --> P6
    P4 --> P6
    P5 --> P6
    P1 --> P7
    P2 --> P7
    P3 --> P7
    P6 --> P7
    P5 --> A210
    P6 --> A210
    P7 --> A210
    P1 --> I230
    P4 --> I230
    P6 --> I230
```

**Giải thích các cạnh phụ thuộc trọng yếu:**

1. **`202` + `203` là gốc kép bắt buộc:** Không có SVD, điều kiện số và đạo hàm ma trận (`202`) thì không thể hiểu thật sự Ridge/OLS, Hessian, hay Backprop. Không có kỳ vọng có điều kiện, Markov và Martingale (`203`) thì không thể hiểu MLE, chuỗi dừng, định lý Girsanov hay phương trình Bellman.
2. **`204` và `205` có thể học song song sau `202`–`203`:** Thông kê (`204`) và Lý thuyết Thông tin (`205`) soi chiếu cùng một bài toán ước lượng từ hai góc nhìn (tần suất/quyết định và hình học phân kỳ KL/Fisher).
3. **`206` mở khóa cả Quant lẫn Deep Learning:** Tối ưu lồi (KKT, đối ngẫu) cung cấp ngôn ngữ chung cho tối ưu danh mục, SVM, Entropy cực đại và cơ chế hội tụ của Gradient Descent / AdamW.
4. **`207` cần `203` + `205` + `206`:** Giải tích ngẫu nhiên nâng Martingale thời gian rời rạc (`203`) lên thời gian liên tục [S81][S83], còn RL hiện đại (PPO/TRPO/RLHF) kết hợp trực tiếp MDP (`203`/`207`), ràng buộc phân kỳ KL (`205`) và tối ưu không lồi (`206`) [S147][S148].
5. **`208` là trụ cột hạ cánh số học:** Kết hợp đại số tuyến tính (`202`), xác suất/thống kê (`203`–`204`) và phương trình ngẫu nhiên (`207`) để xử lý dữ liệu chuỗi thời gian thực [S155], lọc trạng thái ẩn [S156] và tính toán số tin cậy [S167].

---

## 3. Những Giả định Ẩn và Cơ chế Thất bại Xuyên suốt 7 Trụ cột

Phần lớn sự cố tốn kém trong quỹ định lượng và phòng thí nghiệm AI không đến từ việc quên công thức, mà từ việc **dùng công thức đúng trong chế độ mà giả định nền tảng đã sụp đổ**:

| Nhóm giả định bị phá vỡ | Triệu chứng quan sát được | Trụ cột chẩn đoán |
|---|---|---|
| Ma trận hiệp phương sai ước lượng khi $T < N$ hoặc có chuỗi dữ liệu lệch cửa sổ | Ma trận thiếu hạng (rank-deficient) hoặc xuất hiện trị riêng âm, Cholesky lỗi, trọng số danh mục bùng nổ | [[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202]] |
| Dữ liệu phụ thuộc chuỗi thời gian nhưng giả định i.i.d. hoặc dùng stopping time nhìn trước tương lai | $p$-value ảo, Sharpe backtest đẹp bất thường rồi sập ngay ngoài mẫu, vi phạm điều kiện OST | [[203 - Discrete Probability First-Step Analysis and Martingales\|203]], [[204 - Applied Statistics Multiple Testing and ML Theory\|204]] |
| Dùng sai hướng phân kỳ $D_{\mathrm{KL}}(P \parallel Q)$ vs $D_{\mathrm{KL}}(Q \parallel P)$ | Mô hình sinh bị mode-covering (mờ nhạt) hoặc mode-collapse (sụp phương sai) sai mục tiêu | [[205 - Information Theory Entropy KL Divergence and Fisher Information\|205]] |
| Tối ưu bài toán không lồi nhưng tin solver hội tụ là nghiệm toàn cục, hoặc bỏ qua condition number của Hessian | Gradient dao động dữ dội, nhạy cảm cực độ với learning rate và khởi tạo | [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning\|206]] |
| Dùng mô hình Brown liên tục với biến động hằng số cho thị trường có bước nhảy (jumps) & thanh khoản cạn kiệt | Sai lệch định giá đuôi (volatility smile/skew), phòng hộ Delta thất bại khi gap giá | [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory\|207]] |
| Fit ARIMA/hồi quy trên chuỗi không dừng (non-stationary) mà không kiểm tra đồng liên kết | Hồi quy giả mạo (spurious regression) với $R^2$ cao giả tạo và sai số dự báo phân kỳ | [[208 - Time Series Analysis and Numerical Methods\|208]] |

---

## 4. Thang Năng lực Toán học L0–L4 (Math Competency Ladder)

| Level | Mô tả năng lực | Yêu cầu chứng minh thực tế |
|---|---|---|
| **L0 — Conceptual Fluency** | Hiểu trực quan hình học, kích thước ma trận, đơn vị xác suất và đọc hiểu ký hiệu toán mà không nhầm biến ngẫu nhiên với tham số cố định | Hoàn thành 6 tiền đề của [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS\|200]] + giải thích được vai trò của từng trụ cột trong 7 trụ cột |
| **L1 — Closed-Form Derivation & Clean Code** | Tự dẫn xuất trên giấy trắng các kết quả chuẩn (QR/Cholesky, VJP, Bayes odds, First-Step Analysis, MLE, KKT đơn giản) và cài đặt Zero-Library khớp chuẩn `1e-6` | Vượt qua 4 Exit Gates cho [[202 - Linear Algebra and Matrix Calculus for Quant and AI\|202]]–[[206 - Convex and Non-Convex Optimization for Finance and Deep Learning\|206]] và hoàn thành các bài tập L1 trong [[252 - Math Quant Distributed and Inference Practice Problems\|252]] |
| **L2 — Stochastic Modeling & Statistical Rigor** | Làm chủ Martingale/OST, kiểm định đa giả thuyết không rò rỉ dữ liệu, SDE/Bellman và bộ lọc chuỗi thời gian/Kalman trên dữ liệu tổng hợp có nhiễu và đổi regime | Hoàn thành [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory\|207]]–[[208 - Time Series Analysis and Numerical Methods\|208]], xử lý đúng các bài toán bẫy giả định trong [[252 - Math Quant Distributed and Inference Practice Problems\|252]] và [[253 - Master Zero-Library and Systems Project Briefs\|253]] |
| **L3 — Research & Production Pathology Diagnosis** | Chẩn đoán nhanh nguyên nhân gốc khi mô hình mất ổn định số học, mất hội tụ tối ưu hay phân rã ngoài mẫu; tự đề xuất thay đổi ước lượng/ràng buộc có cơ sở lý thuyết | Vượt qua các bài chẩn đoán chuyên sâu và thiết kế thuật toán tại [[210 - Quantitative Algorithms and AI Blueprint Hub\|210]] và [[251 - Master Onsite Diagnostic and Specialist Interview Questions\|251]] |
| **L4 — Cross-Domain Mathematical Architecture** | Thiết kế khung mô hình hóa và kiểm chứng định lượng cho cả tổ chức: cân bằng độ phức tạp mô hình, rủi ro đuôi, chi phí tính toán và ngân sách kiểm thử | Xây dựng đặc tả toán–hệ thống có chứng minh bất biến, phân tích độ nhạy và tiêu chí dừng sản xuất |

---

## 5. Điều hướng vào Thực hành, Dự án và Phỏng vấn

- **Đi vào từng trụ cột theo thứ tự:**
  1. [[202 - Linear Algebra and Matrix Calculus for Quant and AI]]
  2. [[203 - Discrete Probability First-Step Analysis and Martingales]]
  3. [[204 - Applied Statistics Multiple Testing and ML Theory]]
  4. [[205 - Information Theory Entropy KL Divergence and Fisher Information]]
  5. [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]]
  6. [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]]
  7. [[208 - Time Series Analysis and Numerical Methods]]
- **Áp dụng vào thuật toán Quant & AI:** [[210 - Quantitative Algorithms and AI Blueprint Hub]]
- **Kho bài tập thuần (Problem-Only) & Dự án Zero-Library:** [[252 - Math Quant Distributed and Inference Practice Problems]] và [[253 - Master Zero-Library and Systems Project Briefs]]
- **Ma trận phỏng vấn 4 vai trò & Câu hỏi chẩn đoán Onsite:** [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]] và [[251 - Master Onsite Diagnostic and Specialist Interview Questions]]
- **Bổ trợ nền tảng sẵn có trong kho:** [[107 - Probability Statistics and Evidence Foundations]] và [[176 - Numerical Finance and Stochastic Methods]]

---

## Phòng thí nghiệm Trực quan và Hình SVG

Bộ mô phỏng trực quan cho 7 trụ cột Toán: SVD/QR, Autodiff fan-out, Taylor/Riemann, Log-Sum-Exp/KL, Markov, FWER, AdamW, Kalman.

![08_linalg_svd_lauchli_conditioning.svg](../assets/figures/08_linalg_svd_lauchli_conditioning.svg)

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`matrix-svd`)](../docs/visual-lab/index.html#sim=matrix-svd) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra người học (Learner Self-Checks)

1. Nhìn vào đồ thị phụ thuộc DAG ở mục 2: tại sao bạn nên học xong `202` và `203` trước khi bước sang `206` và `207`? Nêu một công cụ cụ thể ở `202` và một công cụ ở `203` mà `207` trực tiếp sử dụng.
2. Giả sử một chiến lược giao dịch có Sharpe tốt trên lịch sử nhưng thất bại ngay khi chạy thật. Liệt kê ít nhất 3 trụ cột trong số `202`–`208` có thể chứa nguyên nhân gốc và nêu rõ câu hỏi chẩn đoán tương ứng cho mỗi trụ cột.
3. Trong bảng canonical sources, sự khác biệt về trọng tâm giữa *Elements of Statistical Learning* [S138] và *Advances in Financial Machine Learning* [S160] là gì?

---

## Từ khóa tra cứu (Search Keywords)

`"linear algebra matrix calculus deep learning"`, `"Harvard Stat 110 probability martingales"`, `"Elements of Statistical Learning bias variance"`, `"Advances in Financial Machine Learning purged k-fold"`, `"David MacKay information theory KL divergence"`, `"Boyd EE364a convex optimization KKT"`, `"Shreve stochastic calculus Ito lemma"`, `"Sutton Barto reinforcement learning Bellman"`, `"Hyndman FPP3 time series forecasting"`, `"Kalman filter state space QuantEcon"`.
