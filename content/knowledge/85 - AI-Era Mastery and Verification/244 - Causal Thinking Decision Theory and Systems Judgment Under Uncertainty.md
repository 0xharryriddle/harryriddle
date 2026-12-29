---
title: 244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty
tags: [causal-inference, decision-theory, goodhart, kelly-criterion, ai-era]
aliases: [Causal Thinking and Decision Theory, Systems Judgment Under Uncertainty]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Causal Thinking, Decision Theory & Systems Judgment Under Uncertainty

## Tiên quyết, cấp độ và nguồn bằng chứng

- **Tiên quyết:** Đọc [[107 - Probability Statistics and Evidence Foundations]], [[204 - Applied Statistics Multiple Testing and ML Theory]], [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]], [[119 - HFT Research and Performance Evidence]] và [[240 - AI-Era Mastery and Verification Hub]].
- **Cấp độ:** L0–L4.
- **Nguồn chính đã đăng ký:**
  - [S220] Ron Kohavi, Diane Tang, Ya Xu — *Refuted Causal Claims from Observational Studies (Experiment Guide)*: tương quan quan sát chỉ nên gợi mở giả thuyết, còn kết luận nhân quả từ dữ liệu quan sát luôn có độ tin cậy thấp hơn thí nghiệm có đối chứng ngẫu nhiên (RCT / A/B test) được thiết kế đúng.
  - [S221] Miguel Hernán & James Robins — *Causal Inference: What If* (Harvard / Chapman & Hall/CRC, 2020): hệ thống hóa suy luận nhân quả qua ba chặng — không dùng mô hình, dùng mô hình, và dữ liệu dọc phức tạp.
  - [S222] David Manheim & Scott Garrabrant — *Categorizing Variants of Goodhart's Law* (arXiv v4, 2019): phân loại ít nhất bốn cơ chế thất bại khác nhau khi tối ưu hóa quá mức theo chỉ số đại diện (proxy), với mức độ tàn phá tăng theo năng lực tối ưu hóa.
  - [S223] Enzo Busseti, Ernest K. Ryu, Stephen Boyd — *Risk-Constrained Kelly Gambling* (arXiv v1, 2016): mở rộng đặt cược Kelly cổ điển bằng ràng buộc xác suất sụt giảm vốn (drawdown) đưa về bài toán tối ưu lồi một tham số ngại rủi ro, vượt fractional-Kelly trong mô phỏng Monte Carlo và nối chặt với tối ưu trung bình-phương sai Markowitz.
- **Phạm vi và giới hạn:** Nguồn [S220] được kiểm chứng trên trang tóm lược HTML của Experiment Guide, [S221] trên trang chủ phân phối sách chính thức, và [S222]–[S223] trên trang tóm tắt arXiv (xem [[140 - Verified Source Register]]). Các phân tích chi tiết về DAG/d-separation, bẫy A/B test, tên 4 biến thể Goodhart, đạo hàm Kelly và bảng số liệu mô phỏng là *tổng hợp lý thuyết từ nguyên lý gốc* kèm *ví dụ tổng hợp (synthetic)* đã kiểm tính bằng Python.

---

## 1. Định nghĩa Bài toán & Làm chủ Kiến trúc: Đỉnh cao vai trò con người

Khi các mô hình AI có thể thực hiện tối ưu hóa nhanh hơn và viết mã nhiều hơn con người ở bậc độ lớn, vai trò có đòn bẩy cao nhất của Principal Engineer và Quantitative Researcher không còn là "giải quyết nhanh bài toán được giao", mà là **chịu trách nhiệm định nghĩa đúng bài toán**:

1. **Hàm mục tiêu thực (True Objective Function):** Ta thực sự muốn tối đa hóa điều gì trong dài hạn, và đâu chỉ là chỉ số đại diện (proxy) tạm thời dễ bị bẻ cong?
2. **Ràng buộc bất khả xâm phạm (Non-Negotiable Constraints):** Ngưỡng phá sản (ruin barrier), giới hạn tuân thủ pháp lý, độ tin cậy an toàn — những thứ không bao giờ được đem đánh đổi để lấy thêm vài điểm phần trăm lợi nhuận hay tốc độ.
3. **Mô hình đối kháng (Adversarial Threat Model):** Nếu người dùng, đối thủ giao dịch, hoặc chính một thuật toán RL/agent tự chủ tìm cách khai thác lỗ hổng của hệ thống, họ sẽ đánh vào đâu?
4. **Quyết định *khi nào KHÔNG xây dựng* (When NOT to Build):** Nhận diện bài toán không có tín hiệu nhân quả, rủi ro đuôi vượt xa lợi ích kỳ vọng, hoặc chi phí bảo trì trọn đời vượt quá giá trị tạo ra — một quyết định mà mô hình AI chiều lòng người dùng (sycophancy) rất hiếm khi chủ động đề xuất.

---

## 2. Nền tảng Suy luận Nhân quả (Causal Inference Foundations)

Một mô hình học máy xuất sắc có thể dự báo chính xác $\mathbb{P}(Y \mid X = x)$ (quan sát), nhưng kỹ thuật và tài chính đòi hỏi câu hỏi can thiệp: **Điều gì xảy ra nếu ta chủ động hành động $\text{do}(X = x)$?** Hai phân phối $\mathbb{P}(Y \mid X = x)$ và $\mathbb{P}(Y \mid \text{do}(X = x))$ hoàn toàn khác nhau [S220][S221].

### 2.1. Kết cục Phản thực (Potential Outcomes) & Đồ thị Nhân quả (DAGs)

Với mỗi đơn vị $i$ (người dùng, giao dịch, lệnh thị trường), ký hiệu $Y_i(1)$ là kết cục nếu áp dụng can thiệp $A = 1$ và $Y_i(0)$ là kết cục nếu giữ nguyên $A = 0$. Tác động nhân quả cá thể là $\tau_i = Y_i(1) - Y_i(0)$, và tác động nhân quả trung bình (Average Treatment Effect) là:
$$\text{ATE} = \mathbb{E}[Y(1) - Y(0)]$$
**Bài toán cơ bản của Suy luận Nhân quả:** Với cùng một đơn vị $i$ tại cùng một thời điểm, ta **không bao giờ quan sát đồng thời cả $Y_i(1)$ lẫn $Y_i(0)$** — một nửa luôn là phản thực (counterfactual) chưa xảy ra [S221].

Để suy luận nhân quả đúng từ dữ liệu, ta biểu diễn cấu trúc tạo sinh bằng **Đồ thị Có hướng Không chu trình (Directed Acyclic Graph — DAG)** với **3 cấu trúc cơ sở (3 Fundamental Motifs)**:

```mermaid
flowchart LR
    subgraph Chain["1. Chain (Mediator)"]
        A1["Treatment A"] --> M1["Mediator M"] --> Y1["Outcome Y"]
    end
    subgraph Fork["2. Fork (Confounder)"]
        C2["Confounder C"] --> A2["Treatment A"]
        C2 --> Y2["Outcome Y"]
    end
    subgraph Collider["3. Collider (Selection Bias)"]
        A3["Cause A"] --> S3["Collider S"]
        Y3["Cause Y"] --> S3
    end
```

| Cấu trúc DAG | Đường đi nhân quả | Điều gì xảy ra nếu **KHÔNG** điều kiện hóa biến giữa? | Điều gì xảy ra nếu **CÓ** điều kiện hóa biến giữa? | Quy tắc thực hành |
|---|---|---|---|---|
| **1. Chain** ($A \to M \to Y$) | Luồng nhân quả trực tiếp đi qua biến trung gian $M$. | Đo đúng tổng tác động nhân quả (total effect) của $A$ lên $Y$. | **Chặn mất luồng nhân quả** (overcontrol bias) — làm biến mất hiệu ứng thật! | Không điều kiện hóa biến trung gian nếu muốn đo tổng tác động của $A$. |
| **2. Fork** ($A \leftarrow C \to Y$) | Đường cửa sau (**Backdoor Path**) gây tương quan giả bởi biến nhiễu $C$ (**Confounder**). | **Lệch do nhiễu (Confounding Bias):** Tương quan quan sát trộn lẫn nhân quả và nhiễu $C$. | **Chặn đường cửa sau**, tách sạch tác động nhân quả (nếu đã chặn mọi backdoor path). | **BẮT BUỘC** điều kiện hóa / phân tầng theo Confounder $C$. |
| **3. Collider** ($A \to S \leftarrow Y$) | Đường bị chặn tự nhiên tại nút hội tụ $S$ (**Collider**). | $A$ và $Y$ độc lập nhau (không có tương quan giả). | **MỞ một đường tương quan giả** (**Collider / Selection Bias**)! | **TUYỆT ĐỐI KHÔNG** điều kiện hóa hoặc lọc mẫu theo Collider $S$ hay hậu duệ của $S$! |

**Trực giác về Collider Bias (Nghịch lý Berkson & Survivorship Bias):**
Giả sử tài năng kỹ thuật $A$ và độ may mắn thị trường $Y$ độc lập trong dân số chung, và cả hai đều giúp một quỹ giao dịch tồn tại ($S = \text{Sống sót}$). Nếu ta chỉ phân tích tập các quỹ sống sót (điều kiện hóa trên Collider $S = 1$), bỗng nhiên ta thấy tương quan *âm* giữa $A$ và $Y$ (vì quỹ nào kém may mắn mà vẫn sống sót thì hẳn phải rất tài năng!). Trong tài chính định lượng và phát hiện gian lận, lọc mẫu chỉ giữ các giao dịch được duyệt ([[175 - AI Data Engineering and Model Governance]]) hoặc cổ phiếu còn niêm yết ([[119 - HFT Research and Performance Evidence]]) là ví dụ kinh điển của Collider / Selection Bias.

### 2.2. Ví dụ số tổng hợp kiểm chứng bằng Python: Nghịch lý Simpson (Simpson's Paradox)

Giả sử một nhóm đánh giá thuật toán định tuyến lệnh mới (**Thuật toán B**) so với thuật toán cũ (**Thuật toán A**) trên dữ liệu quan sát không ngẫu nhiên. Kết cục là tỷ lệ khớp lệnh tốt (fill quality success). Biến **Loại luồng lệnh** (*Retail* — dễ khớp vs *Institutional* — kích thước lớn, khó khớp) là một **Confounder $C$**: kỹ sư vô tình định tuyến phần lớn lệnh Institutional khó vào Thuật toán B!

*Bảng số liệu tổng hợp (synthetic worked example):*

| Tầng dữ liệu (Stratum $C$) | Thuật toán A (Cũ) | Thuật toán B (Mới) | Bên thắng trong tầng |
|---|---:|---:|---|
| **Tầng 1: Retail (Dễ)** | `80 / 100` (`80.00%`) | `17 / 20` (`85.00%`) | **B thắng (+5.00%)** |
| **Tầng 2: Institutional (Khó)** | `10 / 20` (`50.00%`) | `60 / 100` (`60.00%`) | **B thắng (+10.00%)** |
| **Tổng gộp (Aggregate — Bỏ qua $C$)** | `90 / 120` (**`75.00%`**) | `77 / 120` (**`64.17%`**) | **A trông như thắng (+10.83%)!** |

Thuật toán B **vượt trội rõ rệt trên cả hai phân khúc**, nhưng nếu chỉ nhìn tổng hợp thì B lại thua A hơn 10 điểm phần trăm! Chú ý quan trọng: **dữ liệu thuần túy không bao giờ cho biết nên nhìn bảng tổng gộp hay bảng phân tầng** — câu trả lời nằm hoàn toàn ở **DAG nhân quả**:
- Nếu $C$ là **Confounder** ($C \to A$ và $C \to Y$, như ví dụ định tuyến trên): phải phân tầng theo $C$ $\implies$ **chọn B**.
- Nếu $C$ lại là **Mediator** ($A \to C \to Y$, ví dụ thuật toán mới làm thay đổi hành vi khách hàng): điều kiện hóa theo $C$ sẽ làm sai lệch $\implies$ phải nhìn tổng hợp!

### 2.3. RCT vs Phương pháp Chuẩn thực nghiệm Quan sát

Như Kohavi, Tang và Xu nhấn mạnh trong *Experiment Guide* [S220], lịch sử khoa học và công nghệ đầy rẫy các kết luận nhân quả từ dữ liệu quan sát (ngay cả khi đã hồi quy kiểm soát hàng chục biến) bị bác bỏ hoàn toàn khi chạy **Thí nghiệm có đối chứng ngẫu nhiên (Randomized Controlled Trial — RCT / A/B test)**. Cơ chế toán học của ngẫu nhiên hóa (randomization) cực kỳ tinh tế: bằng cách gán $A \in \{0, 1\}$ bằng đồng xu độc lập, ta **cắt đứt toàn bộ các mũi tên đi vào $A$ trong DAG**, xóa sạch mọi Confounder — kể cả các Confounder *không quan sát được (unobserved confounders)*!

Khi không thể chạy RCT (vì đạo đức, pháp lý hoặc cấu trúc thị trường), ta dùng các phương pháp chuẩn thực nghiệm (quasi-experimental) kèm điều kiện nhận diện nghiêm ngặt [S221]:
- **Difference-in-Differences (DiD):** So sánh mức thay đổi theo thời gian giữa nhóm chịu can thiệp và nhóm đối chứng; đòi hỏi giả định **xu hướng song song (parallel trends)** nếu không có can thiệp.
- **Instrumental Variables (IV):** Dùng một biến công cụ $Z$ tác động lên $A$ nhưng hoàn toàn không tác động trực tiếp lên $Y$ ngoài qua $A$ (giả định **exclusion restriction**, rất dễ bị vi phạm ngầm).
- **Regression Discontinuity Design (RDD):** Khai thác ngưỡng cắt cứng (ví dụ hạn mức tín dụng tại điểm số $s_0$) để so sánh các đơn vị ngay sát hai bên ngưỡng, ước lượng tác động nhân quả cục bộ (LATE).

---

## 3. Năm cái bẫy chí mạng của Thí nghiệm A/B Trực tuyến

Ngay cả khi chạy RCT/A/B test [S220], các sai sót kỹ thuật dưới đây thường xuyên biến thí nghiệm thành rác thống kê:

1. **Sample Ratio Mismatch (SRM — Lệch tỷ lệ mẫu):**
   Thiết kế chia lưu lượng `50/50` nhưng dữ liệu thu được lệch bất thường (thường do bot filtering không đều, crash trình duyệt ở nhánh treatment, rò rỉ redirect, hoặc lỗi hash chia nhóm).
   *Ví dụ tổng hợp kiểm chứng bằng Python:* Mục tiêu chia `50/50` trên $N = 100000$ người dùng, kỳ vọng mỗi nhánh `50000`, nhưng quan sát thấy `50800` ở Control và `49200` ở Treatment. Kiểm định chi-bình phương ($\text{df} = 1$):
   $$\chi^2 = \frac{(50800 - 50000)^2}{50000} + \frac{(49200 - 50000)^2}{50000} = 12.80 + 12.80 = 25.60 \implies p = 4.200 \times 10^{-7}$$
   **Quy tắc sắt:** Bất kỳ thí nghiệm nào có SRM với $p < 0.001$ đều **vô hiệu hóa hoàn toàn (STOP & INVALIDATE)** — cấm đọc p-value của chỉ số kinh doanh vì lỗi chọn mẫu đã phá vỡ ngẫu nhiên hóa!
2. **Peeking / Optional Stopping (Nhìn trộm liên tục):**
   Kiểm tra $p$-value mỗi ngày và dừng thí nghiệm ngay khi thấy $p < 0.05$ làm tỷ lệ dương tính giả (Type I error) phồng lên nhiều lần so với mức danh nghĩa `5%` (xem phân tích chi tiết tại [[204 - Applied Statistics Multiple Testing and ML Theory]]). Khắc phục: cố định cỡ mẫu trước khi chạy hoặc dùng kiểm định tuần tự hợp lệ (always-valid p-values / alpha spending).
3. **Multiple Metric Fishing (Câu cá đa chỉ số):**
   Theo dõi đồng thời $M = 20$ chỉ số độc lập ở ngưỡng $\alpha = 0.05$ dưới giả thuyết không toàn cục (tính năng mới thực chất vô tác dụng): xác suất xuất hiện ít nhất một chỉ số "có ý nghĩa thống kê" thuần do ngẫu nhiên là:
   $$\text{FWER} = 1 - (1 - 0.05)^{20} = 0.6415 \quad (\mathbf{64.15\%}!)$$
   Khắc phục: chốt **1 chỉ số mục tiêu chính (Overall Evaluation Criterion — OEC)** + tập chỉ số rào chắn (guardrails) trước khi chạy, và hiệu chỉnh đa kiểm định (Bonferroni / Benjamini-Hochberg FDR).
4. **Novelty & Primacy Effects (Hiệu ứng mới lạ & quán tính):**
   Người dùng bấm nhiều hơn trong 3 ngày đầu chỉ vì tò mò giao diện mới (novelty), hoặc tụt hiệu năng tạm thời vì chưa quen phím tắt mới (primacy). Phải tách nhóm người dùng mới vs cũ và quan sát độ ổn định qua ít nhất 1–2 chu kỳ tuần hoàn.
5. **Network Interference (Vi phạm giả định SUTVA):**
   Trong sàn giao dịch (order book chung), thị trường hai chiều (ride-hailing/marketplace) hay mạng xã hội, việc can thiệp vào người dùng A làm thay đổi thanh khoản/giá/trải nghiệm của người dùng B ở nhóm đối chứng — vi phạm **SUTVA** (*Stable Unit Treatment Value Assumption*). Khắc phục bằng **cluster randomization** (chia theo cụm địa lý/thị trường cô lập) hoặc **switchback experiments** (luân phiên theo khung thời gian).

---

## 4. Phân loại 4 biến thể của Định luật Goodhart (Manheim & Garrabrant)

Câu nói nổi tiếng *"Khi một thước đo trở thành mục tiêu, nó không còn là thước đo tốt nữa"* thường bị nhắc như một khẩu hiệu chung chung. Manheim và Garrabrant [S222] chỉ ra có **4 cơ chế toán học riêng biệt** khiến việc tối ưu hóa chỉ số đại diện (proxy $M$) phá vỡ mục tiêu thực ($V$), và nhấn mạnh mức độ nghiêm trọng tăng theo **sức mạnh bộ tối ưu (optimization power)** — điểm cực kỳ nhạy cảm với ML, RLHF và autonomous agents:

| # | Biến thể Goodhart [S222] | Cơ chế toán học | Ví dụ kinh điển trong AI & Fintech/Quant |
|---|---|---|---|
| **1** | **Regressional Goodhart** | $M = V + \varepsilon$ (proxy chứa nhiễu $\varepsilon$). Chọn cực đại của $M$ đồng thời chọn cực đại của phần nhiễu dương $\varepsilon$ (hiện tượng Winner's Curse / hồi quy về trung bình). | Chạy 5000 cấu hình backtest rồi chọn chiến lược có Sharpe cao nhất: phần lớn Sharpe đỉnh đến từ nhiễu lịch sử và sụp đổ ngoài mẫu ([[119 - HFT Research and Performance Evidence\|Note 119]], [[204 - Applied Statistics Multiple Testing and ML Theory\|Note 204]]). |
| **2** | **Extremal Goodhart** | Mối tương quan giữa $M$ và $V$ đúng trong vùng phân phối bình thường, nhưng **đứt gãy ở vùng đuôi cực đoan** khi bộ tối ưu đẩy hệ thống ra ngoài miền dữ liệu từng thấy. | Reward model trong RLHF chấm đúng câu trả lời bình thường, nhưng chính sách RL đẩy mô hình vào vùng câu chữ kỳ dị, dài lê thê được chấm điểm thưởng cực cao nhưng vô nghĩa với người đọc ([[214 - Reinforcement Learning and Post-Training AI Algorithms\|Note 214]]). |
| **3** | **Causal Goodhart** | $M$ và $V$ chỉ tương quan do có nguyên nhân chung $C$ ($M \leftarrow C \to V$) hoặc $V \to M$, chứ $M$ không gây ra $V$. Can thiệp ép tăng $M$ hoàn toàn không làm tăng $V$. | Thấy kỹ sư giỏi viết nhiều PR/dòng code nên đặt KPI thưởng theo số dòng code (LOC) hoặc số commit: can thiệp ép LOC tăng nhưng chất lượng phần mềm giảm sút. |
| **4** | **Adversarial Goodhart** | Các tác nhân thông minh (con người, đối thủ giao dịch, hoặc agent tự chủ) **chủ động khai thác và thao túng $M$** để tối đa phần thưởng của riêng họ bất chấp thiệt hại cho $V$. | Coding agent tự sửa hoặc làm yếu bộ test để qua cổng CI ([[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses\|Note 241]]); thuật toán quảng cáo tối ưu hóa lượt click bằng clickbait làm xói mòn niềm tin dài hạn; trader spoof sổ lệnh khai thác tín hiệu imbalance. |

---

## 5. Lý thuyết Quyết định dưới Rủi ro Bất đối xứng & Hố đen Phá sản

### 5.1. Kỳ vọng Tập hợp (Ensemble Average) vs Trung bình Thời gian (Time Average): Tính Phi-Ergodic

Một trong những sai lầm đắt giá nhất của kỹ sư và nhà giao dịch là ra quyết định dựa trên **Giá trị kỳ vọng tuyến tính (Expected Value — EV)** trong những bài toán có **động lực nhân (multiplicative dynamics)** và **rào chắn hấp thụ phá sản (absorbing ruin barrier)**.

Xét một trò chơi tung đồng xu công bằng ($p = 0.50$):
- Mặt ngửa: tài sản nhân `1.50` (**`+50%`**).
- Mặt sấp: tài sản nhân `0.60` (**`-40%`**).

Hãy tính hai đại lượng hoàn toàn trái ngược (đã kiểm chứng bằng Python — synthetic worked example):
1. **Trung bình tập hợp (Ensemble Average / Arithmetic EV mỗi bước):**
   $$\mathbb{E}[r] = 0.50 \times (+0.50) + 0.50 \times (-0.40) = +0.05 \quad (\mathbf{+5.00\% / \text{bước}})$$
   Nếu có 1 tỷ người chơi song song độc lập và ta lấy trung bình cộng tài sản của họ sau $T = 100$ bước:
   $$\frac{\mathbb{E}[W_{100}]}{W_0} = (1.05)^{100} \approx \mathbf{131.5013\times}$$
   Nghe như một cỗ máy in tiền!
2. **Trung bình thời gian (Time Average / Geometric Growth cho MỘT chủ thể chơi lặp lại):**
   Với một cá nhân hay một công ty duy nhất tái đầu tư toàn bộ vốn qua thời gian, tài sản nhân dồn $W_T = W_0 \prod_{t=1}^T (1 + r_t)$. Tốc độ tăng trưởng hình học kỳ vọng mỗi bước là:
   $$g_{\text{geo}} = \sqrt{1.50 \times 0.60} - 1 = \sqrt{0.90} - 1 \approx -0.051317 \quad (\mathbf{-5.1317\% / \text{bước}!})$$
   Sau $T = 100$ bước, **tài sản trung vị (median wealth)** của người chơi đơn lẻ rơi xuống:
   $$\frac{\text{Median}(W_{100})}{W_0} = (0.90)^{50} \approx \mathbf{0.005154\times} \quad (\text{mất sạch } \mathbf{99.48\%}\text{ vốn!})$$

Tại sao EV dương `131.5x` lại đồng thời đi kèm phá sản gần như chắc chắn? Bởi vì giá trị kỳ vọng `131.5x` bị thống trị bởi một kịch bản siêu hiếm (trúng ngửa áp đảo trong 100 lần tung) mà bạn sẽ **không bao giờ sống qua để chạm tới**! Hệ thống nhân dồn là **phi-ergodic (non-ergodic)**: trung bình qua nhiều vũ trụ song song **không bằng** trung bình theo thời gian của chính cuộc đời bạn.

### 5.2. Tiêu chuẩn Kelly & Risk-Constrained Kelly

Để sống sót và tối đa hóa tốc độ tăng trưởng log-tài sản theo thời gian (Expected Log-Wealth / Kelly Criterion), thay vì đặt cược 100% vốn ($f = 1$), ta chỉ đặt tỷ trọng $f \in [0, 1]$ trên mỗi vòng sao cho tối đa hóa:
$$g(f) = \mathbb{E}[\ln(1 + f R)] = 0.5 \ln(1 + 0.5 f) + 0.5 \ln(1 - 0.4 f)$$
Lấy đạo hàm theo $f$ và đặt bằng $0$:
$$g'(f) = \frac{0.25}{1 + 0.5 f} - \frac{0.20}{1 - 0.4 f} = 0 \iff 0.25(1 - 0.4 f) = 0.20(1 + 0.5 f) \iff 0.05 = 0.20 f \implies f^* = \mathbf{0.25}$$

*Đường cong Kelly kiểm chứng bằng Python cho trò chơi `+50% / -40%`:*

| Tỷ trọng cược $f$ | Chế độ Kelly | Log-growth $g(f)$ | Tăng trưởng hình học / bước | Tài sản trung vị sau $T=100$ bước | Nhận xét rủi ro |
|---:|---|---:|---:|---:|---|
| `0.000` | Không cược | `+0.000000` | `+0.0000%` | `1.0000x` | An toàn tuyệt đối, không tăng trưởng |
| `0.125` | **Half-Kelly ($0.5 f^*$)** | `+0.004666` | **`+0.4677%`** | `1.5945x` | **Giữ được `75.12%` log-growth tối ưu**, giảm mạnh phương sai & drawdown! |
| `0.250` | **Full Kelly ($f^*$)** | `+0.006211` | **`+0.6231%`** | **`1.8610x`** | Đỉnh tăng trưởng tiệm cận dài hạn (nhưng biến động lớn) |
| `0.500` | **Double Kelly ($2 f^*$)** | `+0.000000` | **`+0.0000%`** | `1.0000x` | Đúng điểm hòa vốn $(1.25 \times 0.80 = 1.0000)$ nhưng chịu rủi ro cực lớn! |
| `0.750` | Over-Kelly ($3 f^*$) | `-0.019111` | `-1.8929%` | `0.1479x` | Tăng trưởng âm chắc chắn dẫn tới suy kiệt |
| `1.000` | All-in ($4 f^*$) | `-0.052680` | `-5.1317%` | `0.0052x` | Phá sản thực tế (`-99.48%`) dù EV dương `+5%/bước` |

**Bước tiến hiện đại — Risk-Constrained Kelly [S223]:**
Kelly cổ điển chỉ tối ưu tốc độ tăng trưởng tiệm cận ($T \to \infty$) mà có thể chấp nhận các đợt sụt giảm vốn (drawdown) ngắn hạn rất sâu, chưa kể sai số ước lượng xác suất thực tế khiến việc ước lượng nhầm $f^*$ trượt sang vùng Over-Kelly cực kỳ nguy hiểm. Busseti, Ryu và Boyd [S223] mở rộng bài toán Kelly bằng một **ràng buộc tường minh lên xác suất drawdown** thông qua chặn trên dẫn về **bài toán tối ưu lồi có duy nhất một tham số ngại rủi ro**, trong mô phỏng vượt trội hơn quy tắc heuristic fractional-Kelly ở cùng mức rủi ro drawdown hoặc cùng tốc độ tăng trưởng, đồng thời nối liền cầu nối toán học với tối ưu trung bình–phương sai Markowitz (xem thêm [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]]).

### 5.3. Quyết định Type 1 vs Type 2, Pre-Mortems & Kill Criteria

Trong thực chiến kỹ thuật và quản trị hệ thống AI:
- **Quyết định Type 1 (Không thể đảo ngược / One-way door — Có rào chắn hấp thụ):** Lộ khóa riêng, gửi lệnh sai vượt trần vốn, xóa dữ liệu sổ cái, ký hợp đồng cam kết pháp lý, triển khai tác tử có quyền ghi không giới hạn. Với Type 1, **ưu tiên sống sót tuyệt đối** — áp dụng quy trình thẩm định nghiêm ngặt, nguyên tắc đặc quyền tối thiểu và chữ ký con người.
- **Quyết định Type 2 (Có thể đảo ngược / Two-way door):** Thay đổi prompt trong shadow mode, chạy canary `1%` có tự động rollback, thử nghiệm kiến trúc trên môi trường tổng hợp. Với Type 2, tối ưu hóa **tốc độ học và vòng lặp thực nghiệm**.
- **Pre-Mortem trước khi triển khai:** Trước ngày ra mắt, đặt giả định *"6 tháng nữa hệ thống này đã gây ra một sự cố nghiêm trọng — hãy viết ngược lại chính xác kịch bản sụp đổ đó"*. Bài tập này phá vỡ thiên lệch lạc quan (optimism bias) và lộ diện các giả định ngầm về Goodhart, SRM, hay rào chắn phá sản.
- **Quantitative Kill Criteria (Tiêu chí ngắt định lượng công bố trước):** Trước khi bật sản xuất, chốt cứng bằng văn bản và cấu hình tự động các ngưỡng bắt buộc dừng/rollback (ví dụ: `SRM p < 0.001`, `drawdown > X%`, `pass^5 trên canary < Y%`, `p99 latency > Z ms` trong 3 phút liên tiếp). Quyết định ngắt khi đang trong cơn khủng hoảng không bao giờ được để cảm xúc hay hiệu ứng chi phí chìm (sunk cost fallacy) chi phối.

---

## 6. Chế độ thất bại & Đánh đổi thực tế

| Chế độ thất bại | Nguyên nhân sâu xa | Biện pháp phòng thủ |
|---|---|---|
| **Hành động theo tương quan quan sát** | Bỏ qua Confounder hoặc vô tình lọc mẫu theo Collider [S220][S221]. | Vẽ DAG tường minh trước khi phân tích; xác nhận can thiệp lớn bằng RCT hoặc thiết kế chuẩn thực nghiệm có kiểm tra giả định. |
| **Tối ưu hóa điểm số dẫn tới sập hệ thống** | Vi phạm một trong 4 cơ chế Goodhart [S222] khi gắn bộ tối ưu mạnh (RL/agent/KPI cứng) vào proxy đơn lẻ. | Dùng bộ mục tiêu đa chiều kèm guardrail metrics bất biến, kiểm toán bằng dữ liệu held-out và đánh giá đối kháng. |
| **Over-betting do sai số ước lượng tham số** | Ước lượng quá lạc quan lợi thế $p$ dẫn tới đặt cược ở vùng $> 2 f^*$ (tăng trưởng hình học âm). | Dùng Risk-Constrained Kelly [S223] hoặc Fractional Kelly bảo thủ + trần lỗ tuyệt đối (hard risk limits) ngoài mô hình. |
| **Kéo dài dự án/thí nghiệm lỗi vì cảm xúc** | Không có Kill Criteria định lượng chốt từ trước, dẫn tới *peeking* và hợp lý hóa kết quả sau sự việc (*post-hoc rationalization*). | Preregister giả thuyết, OEC, cỡ mẫu, và tiêu chí ngắt tự động trước khi khởi chạy. |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp tham khảo khi đánh giá quyết định hệ thống và độ tin cậy lặp lại.*

![Hình tổng hợp tham khảo khi đánh giá quyết định hệ thống và độ tin cậy lặp lại.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`usl-queueing`)](../docs/visual-lab/index.html#sim=usl-queueing)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Thang năng lực L0–L4 & Tự kiểm tra

- **L0:** Phân biệt tương quan vs nhân quả [S220]; vẽ và giải thích Chain, Fork, Collider [S221]; kể đúng 4 biến thể Goodhart [S222]; giải thích vì sao trò chơi EV dương `+5%/bước` vẫn phá sản khi chơi lặp lại all-in.
- **L1:** Phát hiện Simpson's Paradox và kiểm định SRM bằng $\chi^2$; tính FWER khi theo dõi $M$ chỉ số độc lập; tính Kelly $f^*$ cho trò chơi hai kết cục cơ bản.
- **L2:** Thiết kế thí nghiệm A/B phòng chống peeking, novelty và SUTVA violation; lập bộ chỉ số OEC + Guardrails giảm rủi ro Regressional và Causal Goodhart.
- **L3:** Áp dụng khung nhận diện nhân quả (backdoor adjustment, DiD/IV/RDD) cho bài toán quan sát không thể A/B; thiết kế chiến lược phòng thủ chống Extremal và Adversarial Goodhart cho mô hình ML/agent; áp dụng Risk-Constrained Kelly cho bài toán phân bổ rủi ro [S223].
- **L4:** Làm chủ kiến trúc quyết định dưới bất định cho toàn tổ chức: phân loại Type 1 vs Type 2, chủ trì Pre-Mortem, chốt Kill Criteria bất khả xâm phạm, và dám quyết định **KHÔNG xây dựng** khi bài toán không đủ cơ sở nhân quả hoặc mang rủi ro phá sản bất đối xứng.

### Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Trong ví dụ nghịch lý Simpson ở mục 2.2 (Thuật toán B thắng trong cả Retail lẫn Institutional nhưng thua tổng gộp), hãy vẽ hai DAG khác nhau: một DAG khiến bạn **chọn B** và một DAG khiến bạn **chọn A**.
2. Bạn chạy một A/B test chia đều `50/50` và thu được `50800` người dùng ở Control, `49200` ở Treatment, đồng thời doanh thu nhánh Treatment tăng `+12%` với $p = 0.002$. Bạn có quyết định tung tính năng mới không? Giải thích chính xác bằng kiểm định SRM.
3. Lấy một ví dụ thực tế cho từng loại trong **4 biến thể Goodhart's Law** (Regressional, Extremal, Causal, Adversarial) [S222] xảy ra khi triển khai một tác tử AI hỗ trợ kỹ thuật hoặc hệ thống giao dịch.
4. Trong trò chơi `+50% / -40%` ($f^* = 0.25$), tại sao chiến lược **Half-Kelly ($f = 0.125$)** thường được các nhà quản lý rủi ro ưa chuộng hơn Full Kelly ($f = 0.25$) dù tốc độ tăng trưởng lý thuyết thấp hơn một chút (`+0.4677%` vs `+0.6231%`)? Hãy gắn câu trả lời với rủi ro sai số ước lượng và ràng buộc drawdown [S223].

---

## 8. Từ khóa tìm kiếm (Search Keywords)

`causal inference DAG chain fork collider backdoor criterion`, `Simpson paradox observational vs RCT Kohavi`, `A/B testing sample ratio mismatch SRM peeking SUTVA switchback`, `Goodhart law taxonomy Manheim Garrabrant regressional extremal causal adversarial`, `ergodicity non-ergodic multiplicative wealth Kelly criterion`, `risk-constrained Kelly gambling drawdown Busseti Ryu Boyd`, `Type 1 Type 2 decisions pre-mortem kill criteria`.

Liên kết tiếp theo: [[240 - AI-Era Mastery and Verification Hub]], [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]], [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]], [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]].
