---
title: 204 - Applied Statistics Multiple Testing and ML Theory
tags: [math/statistics, math/multiple-testing, ml/theory, quant/research]
aliases: [Applied Statistics Multiple Testing and ML Theory, Multiple Testing FDR Ridge Lasso Fat Tails]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Thống kê Ứng dụng, Kiểm định Bội và Lý thuyết Học máy (Applied Statistics, Multiple Testing & ML Theory)

## 1. Tiên quyết, Phạm vi và Bản đồ Nguồn

Bài này là **Pillar 3** trong trục toán cốt lõi [[201 - Core Math for Quant and AI Hub]] (thuộc hệ điều hành học tập [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]). Trước khi đọc sâu, người học cần nắm vững nền tảng xác suất nhập môn tại [[107 - Probability Statistics and Evidence Foundations]], đại số tuyến tính và SVD tại [[202 - Linear Algebra and Matrix Calculus for Quant and AI]], cũng như các tầng bằng chứng backtest tại [[119 - HFT Research and Performance Evidence]].

Mục tiêu kỹ sư của bài này là giải quyết bốn điểm mù kinh điển khiến các mô hình định lượng và ML thất bại ngoài production:
1. Nhầm lẫn `p-value` với xác suất giả thuyết đúng và bỏ qua sự bùng nổ dương tính giả khi sàng lọc hàng chục đến hàng nghìn tín hiệu/siêu tham số.
2. Đánh giá sai cân bằng Bias–Variance và cơ chế tổng quát hóa (generalization) từ hồi quy cổ điển sang chế độ overparameterized hiện đại.
3. Sử dụng Ridge ($L_2$) hoặc Lasso ($L_1$) như hộp đen mà không hiểu hình học suy giảm trị kỳ dị (SVD shrinkage), diễn giải Bayesian MAP và hành vi sụp đổ dưới đa cộng tuyến (collinearity).
4. Áp dụng phân phối chuẩn Gaussian cho lợi suất tài chính có đuôi béo (fat tails), dẫn tới định giá sai rủi ro cực đoan gấp hàng trăm nghìn lần ở vùng $6\sigma$.

Tất cả ví dụ số trong bài là dữ liệu tổng hợp (synthetic) nhằm minh họa cơ chế toán học, tách biệt hoàn toàn với các bài tập tự giải trong ngân hàng đánh giá, và đã được kiểm chứng số học bằng Python. Nguồn tham khảo nền tảng bao gồm [S138][S139][S140][S141][S160][S19][S32] — tra cứu chi tiết phạm vi chứng cứ tại [[140 - Verified Source Register]].

---

## 2. Kiểm định Giả thuyết: Bản chất Toán học và Cạm bẫy Diễn giải

### 2.1. Sai lầm Loại I/II, Power và Khung Neyman–Pearson

Xét bài toán kiểm định giả thuyết không $H_0: \theta \in \Theta_0$ (ví dụ: tín hiệu alpha không có lợi suất kỳ vọng dương, $\mu = 0$) chống lại giả thuyết đối $H_1: \theta \in \Theta_1$ ($\mu \neq 0$ hoặc $\mu > 0$). Quy tắc quyết định phân chia không gian mẫu thành miền bác bỏ (rejection region) $\mathcal{R}$ và miền chấp nhận $\mathcal{R}^c$:

- **Sai lầm Loại I (Type I Error / False Positive)**: Bác bỏ $H_0$ khi $H_0$ thực sự đúng, với xác suất tối đa (mức ý nghĩa):
  $$\alpha = \sup_{\theta \in \Theta_0} \mathbb{P}_\theta(X \in \mathcal{R})$$
- **Sai lầm Loại II (Type II Error / False Negative)**: Không bác bỏ $H_0$ khi $H_1$ thực sự đúng, với xác suất $\beta(\theta) = \mathbb{P}_\theta(X \notin \mathcal{R})$ tại $\theta \in \Theta_1$.
- **Lực kiểm định (Statistical Power)**: Xác suất phát hiện đúng một hiệu ứng thật tại $\theta \in \Theta_1$:
  $$\text{Power}(\theta) = 1 - \beta(\theta) = \mathbb{P}_\theta(X \in \mathcal{R})$$

Theo **Bổ đề Neyman–Pearson (Neyman–Pearson Lemma)**, khi kiểm định hai giả thuyết đơn $H_0: \theta = \theta_0$ và $H_1: \theta = \theta_1$, kiểm định có lực lớn nhất (most powerful test) tại mức $\alpha$ là kiểm định tỷ số hợp lý (Likelihood Ratio Test) bác bỏ $H_0$ khi $\Lambda(x) = \frac{p(x \mid \theta_1)}{p(x \mid \theta_0)} > c_\alpha$. Đối với bài toán kiểm định trung bình một mẫu chuẩn đã biết phương sai $\sigma^2$, lực kiểm định phụ thuộc vào ba đại lượng: kích thước mẫu $n$, độ lớn hiệu ứng chuẩn hóa (standardized effect size) $\delta = \frac{|\mu_1 - \mu_0|}{\sigma}$, và ngưỡng $\alpha$ — thông qua tham số phi trung tâm (non-centrality parameter) $\sqrt{n}\,\delta$.

### 2.2. P-value không phải Xác suất Hậu nghiệm (Posterior Probability)

Định nghĩa chính xác của **p-value** đối với thống kê kiểm định $T(X)$ có giá trị quan sát $t_{\text{obs}}$ (với giá trị lớn chống lại $H_0$) là:
$$p = \mathbb{P}\!\left(T(X) \ge t_{\text{obs}} \mid H_0\right)$$

Một sai lầm nghiêm trọng phổ biến trong phỏng vấn quant và thực hành nghiên cứu là diễn giải $p = 0.05$ thành "có 95% xác suất chiến lược có alpha thật" hoặc "chỉ có 5% xác suất $H_0$ đúng". Định lý Bayes chỉ rõ xác suất hậu nghiệm của $H_0$ (còn gọi là False Positive Report Probability — FPRP) phụ thuộc trực tiếp vào **tỷ lệ nền tiên nghiệm (prior / base rate)** $\pi_1 = \mathbb{P}(H_1)$ và **power** $1 - \beta$:
$$\mathbb{P}(H_0 \mid \text{Bác bỏ } H_0) = \frac{\alpha (1 - \pi_1)}{\alpha (1 - \pi_1) + (1 - \beta)\pi_1}$$

Nếu ta khai phá tín hiệu trong một kho dữ liệu mà tỷ lệ ý tưởng có alpha thật rất thấp (ví dụ $\pi_1 = 0.02$), power $1 - \beta = 0.50$, và ngưỡng kiểm định $\alpha = 0.05$, thì ngay cả khi kiểm định "có ý nghĩa thống kê", tỷ lệ khám phá giả trong các tín hiệu vượt ngưỡng vẫn rất cao vì tử số $\alpha(1-\pi_1)$ lớn áp đảo mẫu số có $\pi_1$ nhỏ. Kết quả là **p-value nhỏ chỉ nói rằng dữ liệu hiếm dưới $H_0$, hoàn toàn không đo xác suất $H_0$ đúng** nếu chưa kết hợp prior.

### 2.3. Ý nghĩa Thống kê vs. Độ lớn Hiệu ứng (Effect Size)

Với mẫu đủ lớn ($n \to \infty$), sai số chuẩn $\text{SE} = \sigma / \sqrt{n} \to 0$, nên thống kê $t = \frac{\hat{\mu} - 0}{\hat{\sigma}/\sqrt{n}}$ sẽ vượt mọi ngưỡng cố định dù hiệu ứng thật cực nhỏ (ví dụ một tín hiệu giao dịch có kỳ vọng lợi suất $0.05\text{ bps}$ mỗi lệnh nhưng chi phí phí sàn + trượt giá là $2.00\text{ bps}$). Do đó, trong kỹ thuật định lượng và A/B testing hệ thống:
- **Statistical significance** chỉ trả lời "tín hiệu có khác 0 so với nhiễu lấy mẫu không".
- **Effect size** (ví dụ Cohen's $d = \frac{\mu_1 - \mu_0}{\sigma}$, Sharpe ratio ròng sau chi phí, hay incremental lift theo đơn vị tiền tệ) trả lời "tín hiệu có đủ lớn để mang lại giá trị kinh tế sau chi phí giao dịch và rủi ro thực thi hay không".

---

## 3. Kiểm định Bội (Multiple Hypothesis Testing), FDR và Sai lệch Chọn lọc Backtest

### 3.1. Bảng Nhầm lẫn Kiểm định Bội và Sự Bùng nổ FWER

Khi kiểm định đồng thời $M$ giả thuyết $H_{0,1}, \dots, H_{0,M}$, gọi $M_0$ là số giả thuyết không thực sự đúng và $M_1 = M - M_0$ là số giả thuyết đối thực sự đúng:

| Trạng thái thực tế | Không bác bỏ $H_0$ | Bác bỏ $H_0$ (Khám phá) | Tổng |
|---|---|---|---|
| $H_0$ đúng (Null) | $U$ (True Negative) | $V$ (False Positive) | $M_0$ |
| $H_1$ đúng (Non-null) | $T$ (False Negative) | $S$ (True Positive) | $M_1$ |
| **Tổng** | $M - R$ | $R$ | $M$ |

Hai tiêu chuẩn kiểm soát lỗi cốt lõi là:
1. **Family-Wise Error Rate (FWER)**: Xác suất mắc **ít nhất một** sai lầm loại I trong toàn bộ họ $M$ kiểm định:
   $$\text{FWER} = \mathbb{P}(V \ge 1)$$
2. **False Discovery Rate (FDR)** (Benjamini & Hochberg [S139]): Kỳ vọng tỷ lệ các khám phá giả trên tổng số khám phá được tuyên bố:
   $$\text{FDR} = \mathbb{E}\!\left[\frac{V}{\max(R, 1)}\right] = \mathbb{E}\!\left[\frac{V}{R} \,\middle|\, R > 0\right] \mathbb{P}(R > 0)$$

Lưu ý quan hệ quan trọng: dưới giả thuyết không toàn cục ($M_0 = M$, mọi chiến lược đều vô dụng), nếu $R > 0$ thì chắc chắn $V = R$, nên $\text{FDR} = \mathbb{P}(V \ge 1) = \text{FWER}$. Khi $M_1 > 0$, ta luôn có $\text{FDR} \le \text{FWER}$, nghĩa là kiểm soát FDR bớt bảo thủ hơn và giữ lại nhiều power hơn khi $M$ lớn.

#### Ví dụ số tổng hợp 1 (đã kiểm chứng Python): Sự bùng nổ FWER với $M = 20$

Giả sử một nhà nghiên cứu thử nghiệm $M = 20$ đặc trưng độc lập hoàn toàn là nhiễu trắng ($M_0 = 20$), mỗi kiểm định dùng ngưỡng thông thường $\alpha = 0.05$. Xác suất xuất hiện ít nhất một tín hiệu "có ý nghĩa thống kê" hoàn toàn do may mắn là:
$$\text{FWER} = 1 - (1 - \alpha)^M = 1 - (1 - 0.05)^{20} = 1 - 0.95^{20} = 0.641514 \approx 0.6415 \text{ (tức } 64.15\% \text{)}$$

Nói cách khác, chỉ cần thử $20$ biến thể độc lập không hề có alpha, ta đã có **64.15% cơ hội** nhìn thấy ít nhất một kết quả có $p < 0.05$.

### 3.2. Hiệu chỉnh Bonferroni và Šidák cho FWER

- **Hiệu chỉnh Bonferroni**: Sử dụng bất đẳng thức Boole (union bound), không cần bất kỳ giả định độc lập nào giữa $M$ kiểm định:
  $$\mathbb{P}\!\left(\bigcup_{i \in \mathcal{H}_0} \{p_i \le \alpha_{\text{Bonf}}\}\right) \le \sum_{i \in \mathcal{H}_0} \mathbb{P}(p_i \le \alpha_{\text{Bonf}}) \le M \cdot \alpha_{\text{Bonf}}$$
  Đặt $\alpha_{\text{Bonf}} = \frac{\alpha}{M}$ bảo đảm $\text{FWER} \le \alpha$ dưới **mọi cấu trúc phụ thuộc (arbitrary dependence)**. Với $M = 20, \alpha = 0.05$:
  - $\alpha_{\text{Bonf}} = 0.05 / 20 = 0.0025$.
  - Ngưỡng tới hạn kiểm định hai phía chuẩn chuẩn hóa tăng từ $z_{0.025} = 1.9600$ lên $z_{0.00125} = 3.0233$.
  - Nếu $20$ kiểm định độc lập, FWER thực tế ở ngưỡng Bonferroni là $1 - (1 - 0.0025)^{20} = 0.048830 \approx 0.0488$ (hơi bảo thủ hơn $0.05$).
- **Hiệu chỉnh Šidák** (yêu cầu tính độc lập hoặc phụ thuộc dương dạng cụ thể):
  $$\alpha_{\text{Šidák}} = 1 - (1 - \alpha)^{1/M} = 1 - 0.95^{1/20} = 0.002561$$

Điểm yếu chí tử của FWER khi $M$ lên tới hàng trăm hoặc hàng nghìn (ví dụ sàng lọc 500 nhân tố thị trường hoặc kiểm định gen): $\alpha / M$ trở nên quá nhỏ khiến lực kiểm định (power) sụp đổ gần về 0, bỏ sót hầu hết các tín hiệu thật có cường độ vừa phải.

### 3.3. Thủ tục Benjamini–Hochberg (BH), Benjamini–Yekutieli (BY) và Storey's $q$-value

Để duy trì power khi $M$ lớn mà vẫn khống chế tỷ lệ khám phá giả, Benjamini và Hochberg [S139] đề xuất thủ tục **bước lên (step-up procedure)** ở mức FDR mục tiêu $q \in (0, 1)$:

1. Sắp xếp $M$ giá trị p-value theo thứ tự tăng dần: $p_{(1)} \le p_{(2)} \le \dots \le p_{(M)}$ ứng với các giả thuyết $H_{(1)}, \dots, H_{(M)}$.
2. Tìm chỉ số **lớn nhất** $k^*$ thỏa mãn:
   $$p_{(k^*)} \le \frac{k^*}{M} q$$
3. Nếu tồn tại $k^*$, bác bỏ **tất cả** các giả thuyết $H_{(1)}, H_{(2)}, \dots, H_{(k^*)}$ (kể cả khi một số chỉ số $j < k^*$ có $p_{(j)} > \frac{j}{M}q$!). Nếu không tồn tại $k^*$, không bác bỏ giả thuyết nào.

Điều kiện hợp lệ của BH [S139][S140]: BH chứng minh bảo đảm $\text{FDR} \le \frac{M_0}{M} q \le q$ khi các thống kê kiểm định độc lập hoặc thỏa mãn **PRDS (Positive Regression Dependence on a Subset)** đối với tập giả thuyết không.

**Khi các kiểm định phụ thuộc tùy ý (Arbitrary Dependence — bao gồm tương quan âm phức tạp giữa các chiến lược long/short hoặc đặc trưng chồng chéo)**: Benjamini và Yekutieli [S140] chứng minh thủ tục **BY** bảo đảm $\text{FDR} \le q$ dưới mọi cấu trúc tương quan bằng cách thay $q$ bởi $\frac{q}{c(M)}$, trong đó $c(M)$ là số điều hòa bậc $M$:
$$p_{(k)} \le \frac{k}{M \cdot c(M)} q, \qquad c(M) = \sum_{i=1}^M \frac{1}{i} \approx \ln M + \gamma$$
với $\gamma \approx 0.5772$ là hằng số Euler–Mascheroni. Cái giá phải trả của BY là mất power đáng kể do hệ số phạt $c(M)$ tăng theo logarit của $M$.

**Storey's $q$-value và ước lượng $\hat{\pi}_0$** [S139][S140]: Thủ tục BH thực chất khống chế $\text{FDR} \le \pi_0 q$ với $\pi_0 = M_0 / M \le 1$, nhưng vì đặt bảo thủ $\pi_0 = 1$, BH bị lãng phí power khi phần lớn giả thuyết có tín hiệu thật ($\pi_0$ nhỏ). Storey định nghĩa **$q$-value** của kiểm định thứ $i$ là mức positive FDR ($\text{pFDR} = \mathbb{E}[V/R \mid R > 0]$) nhỏ nhất mà tại đó kiểm định $i$ được gọi là có ý nghĩa, đồng thời ước lượng tỷ lệ null $\pi_0$ bằng cách khai thác thực tế rằng các $p$-value dưới $H_0$ phân phối đều $\text{Uniform}(0, 1)$, nên phần lớn $p$-value lớn hơn ngưỡng $\lambda \in (0, 1)$ (thường chọn $\lambda = 0.50$) đến từ tập null:
$$\hat{\pi}_0(\lambda) = \frac{\#\{i : p_i > \lambda\}}{(1 - \lambda) M}$$

*Ví dụ số tổng hợp cho Storey $\hat{\pi}_0$ (đã kiểm chứng Python)*: Trong một chiến dịch sàng lọc $M = 200$ nhân tố độc lập yếu, ở ngưỡng $\lambda = 0.50$ ta quan sát $70$ nhân tố có $p_i > 0.50$. Ước lượng tỷ lệ giả thuyết không là:
$$\hat{\pi}_0(0.50) = \frac{70}{(1 - 0.50) \cdot 200} = \frac{70}{100} = 0.7000$$
Nhờ ước lượng khoảng $70\%$ nhân tố là nhiễu (thay vì mặc định $100\%$), các $q$-value được nhân hệ số $\hat{\pi}_0 = 0.70$, tăng đáng kể số tín hiệu thật được giữ lại. Lưu ý: ước lượng $\hat{\pi}_0(\lambda)$ có phương sai cao khi $M$ nhỏ (như $M = 5$); nó chỉ nên dùng khi $M$ đủ lớn và phân phối $p$-value null thực sự gần $\text{Uniform}(0,1)$.

#### Ví dụ số tổng hợp 2 (đã kiểm chứng Python): So sánh Bonferroni, BH (Step-Up) và BY trên $M = 5$ kiểm định

Giả sử ta sàng lọc $M = 5$ tín hiệu ứng viên ở mức mục tiêu $q = 0.10$ (so sánh với Bonferroni ở $\alpha = 0.10$, ngưỡng $0.10 / 5 = 0.0200$). Số điều hòa $c(5) = 1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \frac{1}{5} = \frac{137}{60} = 2.283333$. Giá trị p-value đã sắp xếp là $p = (0.0060, 0.0440, 0.0540, 0.0950, 0.3800)$:

| Hạng $k$ | $p_{(k)}$ | Ngưỡng BH $\frac{k}{5} q$ | $p_{(k)} \le \text{BH}$? | BH-adjusted $\tilde{p}_{(k)}$ | Ngưỡng BY $\frac{k}{5 c(5)} q$ | BY-adjusted | Quyết định |
|---|---|---|---|---|---|---|---|
| 1 | `0.0060` | `0.0200` | Có | `0.0300` | `0.00876` | `0.0685` | Bác bỏ (Bonf, BH, BY) |
| 2 | `0.0440` | `0.0400` | **Không** | `0.0900` | `0.01752` | `0.2055` | **Bác bỏ bởi BH** (nhờ $k^*=3$!) |
| 3 | `0.0540` | `0.0600` | **Có ($k^*=3$)** | `0.0900` | `0.02628` | `0.2055` | Bác bỏ bởi BH |
| 4 | `0.0950` | `0.0800` | Không | `0.1187` | `0.03504` | `0.2711` | Giữ $H_0$ |
| 5 | `0.3800` | `0.1000` | Không | `0.3800` | `0.04380` | `0.8677` | Giữ $H_0$ |

Hai bài học kỹ thuật then chốt từ bảng trên:
1. **Tại sao phải duyệt ngược (Step-Up)**: Tại $k = 2$, $p_{(2)} = 0.0440 > 0.0400$. Một lập trình viên cài đặt sai thành step-down (dừng ngay khi gặp lần đầu không đạt) sẽ chỉ bác bỏ $k = 1$. Nhưng vì $k = 3$ thỏa $p_{(3)} = 0.0540 \le 0.0600$, chỉ số lớn nhất là $k^* = 3$, nên BH bác bỏ cả $H_{(1)}, H_{(2)}, H_{(3)}$. Công thức p-value điều chỉnh của BH phản ánh đúng quy tắc đơn điệu từ phải sang trái:
   $$\tilde{p}_{(k)} = \min_{j \ge k} \min\!\left(1, \frac{M}{j} p_{(j)}\right)$$
   Tại $k = 2$: $\frac{5}{2}(0.0440) = 0.1100$, nhưng tại $k = 3$: $\frac{5}{3}(0.0540) = 0.0900$, nên $\tilde{p}_{(2)} = \min(0.1100, 0.0900) = 0.0900 \le 0.10$.
2. **Chi phí của phụ thuộc tùy ý (BY)**: Khi không dám giả định PRDS, BY chia ngưỡng cho $c(5) = 2.2833$, đẩy ngưỡng $k = 3$ xuống $0.02628$, khiến chỉ còn duy nhất $H_{(1)}$ sống sót.

### 3.4. Sai lệch Chọn lọc trong Backtest Định lượng: DSR và PBO

Trong nghiên cứu định lượng, ngay cả khi bạn chỉ báo cáo **một** chiến lược có Sharpe Ratio cao, nếu nó là chiến lược thắng cuộc được chọn từ $N$ lần thử nghiệm siêu tham số/tín hiệu, phân phối của Sharpe quan sát không còn là phân phối của một lần thử đơn lẻ mà là phân phối của **cực đại mẫu (sample maximum)** [S19][S32][S160].

#### Ví dụ số tổng hợp 3 (đã kiểm chứng Python): Ảo giác Sharpe từ $M = 50$ lần thử nhiễu trắng

Xét $M = 50$ chiến lược độc lập đều có lợi suất kỳ vọng thực bằng $0$ (Sharpe thật $= 0$), được đánh giá trên $T = 504$ ngày giao dịch (2 năm, giả định lợi suất ngày i.i.d. chuẩn). Khi đó:
- Sai số chuẩn của Sharpe thường niên hóa (annualized SR) xấp xỉ $\text{SE}(\widehat{\text{SR}}_{\text{ann}}) \approx \sqrt{252 / T} = \sqrt{252 / 504} = 0.7071$.
- Kỳ vọng giá trị lớn nhất của $M = 50$ biến chuẩn tắc i.i.d. $Z_1, \dots, Z_{50} \sim \mathcal{N}(0, 1)$ tính bằng tích phân chính xác $\int_{-\infty}^\infty z M \phi(z) \Phi(z)^{M-1}\,dz$ là:
  $$\mathbb{E}\!\left[\max_{1 \le m \le 50} Z_m\right] = 2.2491$$
  (Xấp xỉ Extreme Value Theory kiểu Bailey–López de Prado: $(1 - \gamma)\Phi^{-1}(1 - 1/50) + \gamma \Phi^{-1}(1 - 1/(50e)) = 2.2763$, sai lệch chỉ ~1.2%).
- Do đó, chiến lược "tốt nhất" trong 50 chiến lược vô giá trị sẽ có Sharpe thường niên hóa kỳ vọng lên tới:
  $$\mathbb{E}\!\left[\max_{1 \le m \le 50} \widehat{\text{SR}}_{\text{ann}, m}\right] = 2.2491 \times 0.7071 = 1.5903$$

Một nhà nghiên cứu thiếu kiểm soát thử nghiệm bội sẽ nhầm tưởng mình tìm ra chiến lược Sharpe ~1.59, trong khi đó hoàn toàn là rác nhiễu!

Hai công cụ chuẩn công nghiệp để định lượng sai lệch chọn lọc này là:
1. **Deflated Sharpe Ratio (DSR)** [S32][S160]: Mở rộng Probabilistic Sharpe Ratio bằng hai hiệu chỉnh đồng thời:
   - Nâng chuẩn so sánh từ $0$ lên ngưỡng kỳ vọng cực đại dưới giả thuyết không $\widehat{\text{SR}}_0$ là hàm tăng của **số thử nghiệm độc lập hiệu dụng** $N_{\text{eff}}$ và phương sai các Sharpe đã thử $\text{Var}(\{\widehat{\text{SR}}_m\})$.
   - Hiệu chỉnh phương sai của ước lượng Sharpe cho tính **phi chuẩn (non-normality)** qua độ lệch (skewness) $\hat{\gamma}_3$ và độ nhọn (kurtosis) $\hat{\gamma}_4$ của chuỗi lợi suất:
     $$\text{DSR} = \Phi\!\left(\frac{(\widehat{\text{SR}} - \widehat{\text{SR}}_0)\sqrt{T - 1}}{\sqrt{1 - \hat{\gamma}_3\,\widehat{\text{SR}} + \frac{\hat{\gamma}_4 - 1}{4}\,\widehat{\text{SR}}^2}}\right)$$
     Chú ý dấu của $-\hat{\gamma}_3\,\widehat{\text{SR}}$: lợi suất có **skewness âm** ($\hat{\gamma}_3 < 0$, như chiến lược bán quyền chọn hoặc carry trade) và **kurtosis lớn** ($\hat{\gamma}_4 \gg 3$) làm tăng mạnh mẫu số, kéo DSR tụt giảm nhanh chóng.
2. **Probability of Backtest Overfitting (PBO) qua CSCV** [S19]: Chia chuỗi thời gian $T$ thành $S$ khối con chẵn (ví dụ $S = 16$). Xét mọi tổ hợp $\binom{S}{S/2}$ cách ghép một nửa làm tập in-sample (IS) và nửa còn lại làm tập out-of-sample (OOS). Ở mỗi cách chia, chọn cấu hình $n^*$ tối ưu trên IS rồi xem thứ hạng tương đối (relative rank) $\bar{\omega}_c \in (0, 1)$ của đúng cấu hình $n^*$ đó trên OOS. Tỷ lệ các cách chia mà cấu hình đứng nhất IS lại rơi xuống dưới trung vị OOS ($\bar{\omega}_c < 0.5$, tức logit $\lambda_c = \ln \frac{\bar{\omega}_c}{1 - \bar{\omega}_c} < 0$) chính là ước lượng xác suất overfitting PBO. Các nghiên cứu nhân tố cross-sectional [S160] cũng nhấn mạnh cần ngưỡng $t$-statistic khắt khe hơn nhiều so với $1.96$ (ví dụ vùng $t > 3.0$) khi đã có hàng trăm nhân tố được khai thác công khai.

*Giới hạn bắt buộc phải ghi nhớ* [S19][S32]: DSR và PBO chỉ đo rủi ro chọn lọc nội tại trên chuỗi dữ liệu đầu vào; chúng **không** tự sửa được lỗi dữ liệu look-ahead, survivorship bias hay mô hình khớp lệnh giả tưởng (xem [[119 - HFT Research and Performance Evidence]] và [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]]). Ngoài ra, khi các lần thử có tương quan cao, số thử nghiệm độc lập hiệu dụng $N_{\text{eff}}$ nhỏ hơn tổng số lần chạy $N$, nhưng ước lượng $N_{\text{eff}}$ đòi hỏi phải lưu lại toàn bộ ma trận lợi suất của cả các thử nghiệm thất bại.

---

## 4. Phân rã Bias–Variance và Tổng quát hóa trong Học máy Hiện đại

### 4.1. Chứng minh Phân rã Bias–Variance từ Nguyên lý Gốc

Giả sử dữ liệu được sinh từ mô hình $y = f(x) + \epsilon$, trong đó $f(x)$ là hàm chân lý tất định, nhiễu $\epsilon$ thỏa $\mathbb{E}[\epsilon] = 0$, $\text{Var}(\epsilon) = \sigma_\epsilon^2$ và độc lập với tập huấn luyện $\mathcal{D}$. Ký hiệu $\hat{f}(x) = \hat{f}(x; \mathcal{D})$ là hàm dự báo học từ một tập huấn luyện ngẫu nhiên $\mathcal{D}$, và đặt $\bar{f}(x) = \mathbb{E}_{\mathcal{D}}[\hat{f}(x)]$. Tại một điểm kiểm tra cố định $x$, sai số bình phương kỳ vọng (Expected Prediction Error) qua mọi $\mathcal{D}$ và $\epsilon$ là:
$$\mathbb{E}_{\mathcal{D}, \epsilon}\!\left[(y - \hat{f}(x))^2\right] = \mathbb{E}\!\left[(f(x) + \epsilon - \bar{f}(x) + \bar{f}(x) - \hat{f}(x))^2\right]$$

Khai triển bình phương tổng ba thành phần $A = f(x) - \bar{f}(x)$ (tất định), $B = \bar{f}(x) - \hat{f}(x)$ (phụ thuộc $\mathcal{D}$), và $C = \epsilon$ (độc lập với $\mathcal{D}$):
1. $\mathbb{E}[B] = \bar{f}(x) - \mathbb{E}_{\mathcal{D}}[\hat{f}(x)] = 0 \implies \mathbb{E}[2AB] = 2A\,\mathbb{E}[B] = 0$.
2. $\mathbb{E}[C] = \mathbb{E}[\epsilon] = 0 \implies \mathbb{E}[2AC] = 0$.
3. Do $\epsilon \perp \mathcal{D}$, $\mathbb{E}[2BC] = 2\,\mathbb{E}[B]\,\mathbb{E}[\epsilon] = 0$.

Ba số hạng chéo triệt tiêu hoàn toàn, để lại đẳng thức nền tảng [S138][S141]:
$$\mathbb{E}_{\mathcal{D}, \epsilon}\!\left[(y - \hat{f}(x))^2\right] = \underbrace{\left(\mathbb{E}_{\mathcal{D}}[\hat{f}(x)] - f(x)\right)^2}_{\text{Bias}^2(\hat{f}(x))} + \underbrace{\mathbb{E}_{\mathcal{D}}\!\left[(\hat{f}(x) - \mathbb{E}_{\mathcal{D}}[\hat{f}(x)])^2\right]}_{\text{Variance}(\hat{f}(x))} + \underbrace{\sigma_\epsilon^2}_{\text{Irreducible Noise}}$$

- **$\text{Bias}^2$**: Sai số hệ thống do họ mô hình quá cứng nhắc (underfitting), không đủ dung lượng biểu diễn $f(x)$.
- **$\text{Variance}$**: Độ nhạy của $\hat{f}(x)$ trước nhiễu lấy mẫu trong tập huấn luyện $\mathcal{D}$; khi tập huấn luyện thay đổi, mô hình phức tạp dao động mạnh (overfitting).
- **$\sigma_\epsilon^2$**: Giới hạn dưới bất khả quy (Bayes error rate trong hồi quy bình phương) của nhiễu nội tại trong dữ liệu; không mô hình nào vượt qua được giới hạn này. Trong tài chính định lượng, tỷ số tín hiệu trên nhiễu (SNR) cực thấp nghĩa là $\sigma_\epsilon^2$ chiếm tỷ trọng áp đảo, khiến **Variance là kẻ thù nguy hiểm hơn Bias rất nhiều** ở bài toán dự báo lợi suất ngắn hạn.

### 4.2. Đường cong Chữ U Cổ điển vs. Double Descent trong Deep Learning Hiện đại

Trong chế độ thống kê cổ điển (với số tham số $p < n$ — underparameterized regime), tăng độ phức tạp mô hình (bậc đa thức, số đặc trưng) làm giảm Bias nhưng làm tăng Variance dần cho tới khi đường cong lỗi test vẽ thành hình **chữ U** kinh điển [S138]. Tuy nhiên, các mạng nơ-ron sâu hiện đại có $p \gg n$ (thậm chí đạt lỗi huấn luyện bằng $0$, nội suy hoàn hảo dữ liệu nhiễu) vẫn tổng quát hóa tốt ngoài mẫu. Hiện tượng này được gọi là **Double Descent** [S138][S141]:

1. **Chế độ cổ điển ($p < n$)**: Lỗi test giảm rồi tăng theo hình chữ U.
2. **Ngưỡng nội suy (Interpolation Threshold, $p \approx n$)**: Khi mô hình vừa đủ tham số để khớp khít mọi điểm nhiễu huấn luyện ($X$ gần vuông và kỳ dị, trị kỳ dị nhỏ nhất $\sigma_{\min}(X) \to 0$), nghiệm nội suy duy nhất buộc trọng số $\|\hat{\beta}\|_2$ phải phình to cực đại để uốn lượn qua từng điểm nhiễu. **Variance bùng nổ thành đỉnh nhọn (cusp/peak)** tại đúng $p \approx n$.
3. **Chế độ siêu tham số hóa (Overparameterized Regime, $p \gg n$)**: Khi tồn tại vô số nghiệm đạt training loss $= 0$, các thuật toán tối ưu dựa trên gradient (như SGD khởi tạo gần $0$) hay nghiệm giả nghịch đảo Moore–Penrose sở hữu **thiên lệch quy nạp ẩn (implicit bias / implicit regularization)**: chúng tự động chọn **nghiệm chuẩn nhỏ nhất (minimum-norm interpolator)** nằm trong không gian con trực giao. Không gian nghiệm rộng hơn cho phép khớp tập huấn luyện bằng các hàm mượt hơn với chuẩn $\|\hat{\beta}\|_2$ nhỏ hơn, khiến Variance giảm trở lại lần thứ hai (second descent)!

*Cảnh báo quan trọng cho kỹ sư*: Double descent **không** có nghĩa là "cứ tăng tham số tùy tiện là sẽ hết overfitting". Hiện tượng *benign overfitting* phụ thuộc chặt vào cấu trúc phổ (spectral decay) của hiệp phương sai dữ liệu, mức nhiễu nhãn $\sigma_\epsilon^2$, và regularization ẩn/hiện (early stopping, weight decay, data augmentation). Trong dữ liệu bảng tài chính (tabular finance) với kích thước mẫu hiệu dụng nhỏ và nhiễu phi dừng (non-stationary noise), ta thường rơi đúng vào vùng đỉnh $p \approx n$ đầy rủi ro nếu không kiểm soát chặt regularization.

---

## 5. Điều chuẩn Ridge ($L_2$) vs. Lasso ($L_1$): Hình học, SVD và Diễn giải Bayesian

Xét bài toán hồi quy tuyến tính với ma trận thiết kế đã chuẩn hóa (centered & scaled) $X \in \mathbb{R}^{n \times p}$ và vector mục tiêu $y \in \mathbb{R}^n$:
- **Ridge Regression ($L_2$)**:
  $$\hat{\beta}_{\text{ridge}} = \arg\min_{\beta \in \mathbb{R}^p} \left\{ \|y - X\beta\|_2^2 + \lambda \|\beta\|_2^2 \right\}, \qquad \lambda > 0$$
- **Lasso Regression ($L_1$)**:
  $$\hat{\beta}_{\text{lasso}} = \arg\min_{\beta \in \mathbb{R}^p} \left\{ \frac{1}{2} \|y - X\beta\|_2^2 + \lambda \|\beta\|_1 \right\}, \qquad \lambda > 0$$

### 5.1. Trực giác Hình học: Hình cầu Euclid vs. Hình thoi $\ell_1$ (Sparsity)

Theo đối ngẫu Lagrange (xem chi tiết điều kiện KKT tại [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]]), dạng phạt không ràng buộc tương đương với bài toán có ràng buộc chuẩn: tối thiểu hóa $\|y - X\beta\|_2^2$ sao cho $\|\beta\|_2^2 \le t$ (Ridge) hoặc $\|\beta\|_1 \le t$ (Lasso).
- Các đường đồng mức (level sets) của hàm mất mát bình phương $\|y - X\beta\|_2^2$ là các **ellipsoid** tâm tại nghiệm OLS $\hat{\beta}_{\text{OLS}}$.
- Với **Ridge**, miền ràng buộc là **hình cầu Euclid (Euclidean ball)** trơn nhẵn khắp mọi điểm; tiếp điểm đầu tiên giữa ellipsoid mở rộng và mặt cầu hầu như luôn có mọi tọa độ khác $0$ ($\hat{\beta}_j \neq 0$). Ridge co các hệ số về gần $0$ nhưng không làm chúng bằng $0$ tuyệt đối.
- Với **Lasso**, miền ràng buộc là **đa diện chéo $\ell_1$ (cross-polytope / diamond trong 2D)** có các đỉnh nhọn nằm chính xác trên các trục tọa độ (và các cạnh/mặt biên trong chiều cao tương ứng với tập con biến bằng $0$). Khi ellipsoid mở rộng, xác suất cao nó sẽ chạm vào một đỉnh hoặc cạnh biên trước khi chạm phần mặt phẳng nghiêng, ép chính xác một số hệ số $\hat{\beta}_j = 0$ — tạo ra **tính thưa (sparsity)** và thực hiện chọn đặc trưng (feature selection) tự động [S138].

### 5.2. Nghiệm Dạng đóng của Ridge và Cơ chế Khử Kỳ dị qua SVD

Đạo hàm hàm mục tiêu Ridge theo $\beta$ và đặt bằng $0$ cho nghiệm dạng đóng (closed-form):
$$\nabla_\beta \left(\|y - X\beta\|_2^2 + \lambda \|\beta\|_2^2\right) = -2X^T(y - X\beta) + 2\lambda \beta = 0 \implies \hat{\beta}_{\text{ridge}} = (X^T X + \lambda I_p)^{-1} X^T y$$

**Tại sao $X^T X + \lambda I_p$ luôn xác định dương ($\succ 0$) và khả nghịch?**
Phân rã giá trị kỳ dị (SVD — xem [[202 - Linear Algebra and Matrix Calculus for Quant and AI]]) $X = U \Sigma V^T$ với $U \in \mathbb{R}^{n \times p}$ trực chuẩn cột, $V \in \mathbb{R}^{p \times p}$ trực giao, và $\Sigma = \text{diag}(\sigma_1, \dots, \sigma_p)$ với $\sigma_i \ge 0$. Khi đó:
$$X^T X = V \Sigma^2 V^T \implies X^T X + \lambda I_p = V (\Sigma^2 + \lambda I_p) V^T$$

Các giá trị riêng của $X^T X + \lambda I_p$ chính là $\sigma_i^2 + \lambda$. Ngay cả khi $X$ bị suy biến hạng ($\sigma_i = 0$, ví dụ khi $p > n$ hoặc có đa cộng tuyến hoàn hảo khiến $X^T X$ không khả nghịch), với mọi $\lambda > 0$ ta vẫn có $\sigma_i^2 + \lambda \ge \lambda > 0$ nên $X^T X + \lambda I_p \succ 0$ (strictly positive definite) và luôn khả nghịch ổn định!

Thay SVD vào dự báo $\hat{y}_{\text{ridge}} = X \hat{\beta}_{\text{ridge}}$ cho thấy bản chất vật lý sâu sắc của Ridge:
$$\hat{y}_{\text{ridge}} = U \Sigma V^T \cdot V (\Sigma^2 + \lambda I_p)^{-1} V^T \cdot V \Sigma U^T y = \sum_{i=1}^p u_i \underbrace{\left(\frac{\sigma_i^2}{\sigma_i^2 + \lambda}\right)}_{\text{SVD shrinkage factor}} u_i^T y$$

- Dọc theo các hướng thành phần chính có phương sai lớn ($\sigma_i^2 \gg \lambda$), hệ số co $\frac{\sigma_i^2}{\sigma_i^2 + \lambda} \approx 1$: Ridge gần như giữ nguyên tín hiệu.
- Dọc theo các hướng gần cộng tuyến có phương sai cực nhỏ ($\sigma_i^2 \ll \lambda$) — nơi OLS khuếch đại nhiễu đo lường theo tỷ lệ $1 / \sigma_i^2$ — hệ số co $\frac{\sigma_i^2}{\sigma_i^2 + \lambda} \to 0$: Ridge **triệt tiêu chọn lọc** chính các phương gây bùng nổ phương sai!
- **Số bậc tự do hiệu dụng (effective degrees of freedom)** của Ridge là:
  $$\text{df}(\lambda) = \text{tr}\!\left(X(X^T X + \lambda I_p)^{-1} X^T\right) = \sum_{i=1}^p \frac{\sigma_i^2}{\sigma_i^2 + \lambda}$$

#### Ví dụ số tổng hợp 4 (đã kiểm chứng Python): SVD Shrinkage dưới Đa cộng tuyến & So sánh Ridge vs. Lasso

**Phần A — Ridge dưới ma trận thiết kế xấu điều kiện (ill-conditioned)**: Giả sử $X$ có 2 trị kỳ dị $\sigma_1 = 10.0$ và $\sigma_2 = 0.1$ (tức hai nhân tố gần cộng tuyến mạnh). Số điều kiện của $X^T X$ là $\kappa(X^T X) = \frac{\sigma_1^2}{\sigma_2^2} = \frac{100.0}{0.01} = 10000.0$. Đặt $\lambda = 1.0$:
- Hệ số co hướng chính $1$: $\frac{10.0^2}{10.0^2 + 1.0} = \frac{100.0}{101.0} = 0.9901$ (chỉ bị co dưới $1\%$).
- Hệ số co hướng cộng tuyến nhiễu $2$: $\frac{0.1^2}{0.1^2 + 1.0} = \frac{0.01}{1.01} = 0.0099$ (bị nén mất hơn $99\%$!).
- Số điều kiện sau điều chuẩn giảm $100\times$: $\kappa(X^T X + \lambda I_2) = \frac{101.0}{1.01} = 100.00$.
- Bậc tự do hiệu dụng: $\text{df}(1.0) = 0.9901 + 0.0099 = 1.0000$ — Ridge tự nhận ra dữ liệu thực chất chỉ chứa $1$ chiều thông tin đáng tin cậy.

**Phần B — So sánh Ridge và Lasso trong thiết kế trực chuẩn ($X^T X = I_p$)**: Khi các cột trực chuẩn, nghiệm từng tọa độ tách rời thành dạng đóng:
$$\hat{\beta}_{j, \text{ridge}} = \frac{\hat{\beta}_{j, \text{OLS}}}{1 + \lambda}, \qquad \hat{\beta}_{j, \text{lasso}} = \text{sign}(\hat{\beta}_{j, \text{OLS}})\max\!\left(0, |\hat{\beta}_{j, \text{OLS}}| - \lambda\right) \quad (\text{Soft-Thresholding})$$
Với $\hat{\beta}_{\text{OLS}} = (2.0, 0.3)$ và $\lambda = 0.5$:
- **Ridge** co theo tỷ lệ đồng đều: $\hat{\beta}_{\text{ridge}} = (1.3333, 0.2000)$ — cả hai tọa độ đều khác $0$, và tọa độ lớn ($2.0$) bị kéo giảm nhiều hơn theo giá trị tuyệt đối ($-0.6667$).
- **Lasso** dịch chuyển đều $0.5$ về $0$ và cắt cụt tại $0$: $\hat{\beta}_{\text{lasso}} = (1.5000, 0.0000)$ — tọa độ nhỏ ($0.3 < 0.5$) bị đưa chính xác về $0.0000$.

### 5.3. Diễn giải Bayesian MAP: Gaussian Prior vs. Laplace Prior

Xét mô hình hợp lý (likelihood) tuyến tính Gaussian $y \mid X, \beta \sim \mathcal{N}(X\beta, \sigma^2 I_n)$. Ước lượng **Maximum A Posteriori (MAP)** tối đa hóa log hậu nghiệm $\ln p(\beta \mid X, y) = \ln p(y \mid X, \beta) + \ln p(\beta) + \text{const}$ [S138][S141]:

1. **Prior Gaussian $\iff$ Ridge ($L_2$)**: Đặt $\beta_j \stackrel{\text{i.i.d.}}{\sim} \mathcal{N}(0, \tau^2)$, tức $\ln p(\beta) = -\frac{1}{2\tau^2}\|\beta\|_2^2 + \text{const}$. Tối đa hóa hậu nghiệm tương đương tối thiểu hóa:
   $$\frac{1}{2\sigma^2}\|y - X\beta\|_2^2 + \frac{1}{2\tau^2}\|\beta\|_2^2 \iff \|y - X\beta\|_2^2 + \underbrace{\frac{\sigma^2}{\tau^2}}_{\lambda_{\text{ridge}}}\|\beta\|_2^2$$
2. **Prior Laplace (Double-Exponential) $\iff$ Lasso ($L_1$)**: Đặt $p(\beta_j) = \frac{1}{2b}\exp\!\left(-\frac{|\beta_j|}{b}\right)$, tức $\ln p(\beta) = -\frac{1}{b}\|\beta\|_1 + \text{const}$. Tối đa hóa hậu nghiệm tương đương tối thiểu hóa:
   $$\frac{1}{2\sigma^2}\|y - X\beta\|_2^2 + \frac{1}{b}\|\beta\|_1 \iff \frac{1}{2}\|y - X\beta\|_2^2 + \underbrace{\frac{\sigma^2}{b}}_{\lambda_{\text{lasso}}}\|\beta\|_1$$

Nhờ mật độ Laplace có đỉnh nhọn không khả vi tại $0$ và đuôi nặng hơn Gaussian, nó tập trung xác suất tiên nghiệm quanh $0$ (khuyến khích sparsity) nhưng lại phạt ít hơn các hệ số thật sự lớn so với bình phương $L_2$. Lưu ý quan trọng: phép khớp MAP chỉ tìm **mốt (mode)** hậu nghiệm chứ không phải trung bình hậu nghiệm (posterior mean) — với Laplace prior, trung bình hậu nghiệm Bayesian đầy đủ không hề thưa (dense), chỉ có MAP mode mới thưa!

### 5.4. Chế độ Thất bại dưới Đa cộng tuyến (Collinearity) và Scale

- **Bất ổn chọn biến của Lasso dưới nhóm biến tương quan cao**: Nếu hai nhân tố $x_1, x_2$ có tương quan $\rho \approx 0.99$, đường đồng mức của hàm mất mát kéo dẹt dọc theo hướng $x_1 + x_2 = \text{const}$. Lasso có xu hướng chọn tùy tiện một biến và đặt biến kia bằng $0$; chỉ cần thay đổi nhẹ tập mẫu, lựa chọn sẽ đảo ngược hoàn toàn. Ngược lại, **Ridge** chia đều trọng số giữa các biến tương quan (grouping effect) do tính lồi chặt của $\beta_1^2 + \beta_2^2$. Khi cần đồng thời sparsity và ổn định theo nhóm, **Elastic Net** kết hợp $\lambda_1 \|\beta\|_1 + \frac{\lambda_2}{2}\|\beta\|_2^2$ giải quyết điểm yếu này [S138].
- **Không bất biến theo đơn vị đo (Scale Sensitivity)**: Cả Ridge và Lasso đều phạt độ lớn tuyệt đối của $\beta_j$. Nếu đặc trưng 1 đo bằng USD và đặc trưng 2 đo bằng triệu USD, hệ số của đặc trưng 2 lớn hơn $10^6$ lần và bị phạt bất công trừ khi mọi đặc trưng đều được chuẩn hóa (standardize) **bên trong tập huấn luyện** (không bao giờ fit scaler trên cả tập test để tránh data leakage!), và hệ số chặn $\beta_0$ phải được **miễn phạt**.

---

## 6. Phân phối Đuôi béo (Fat Tails) và Lý thuyết Giá trị Cực trị (EVT)

### 6.1. Độ nhọn Vượt mức (Excess Kurtosis) và Phân phối Student-$t$

Độ nhọn (kurtosis) của biến ngẫu nhiên $X$ có trung bình $\mu$ và độ lệch chuẩn $\sigma > 0$ được định nghĩa là mô-men bậc 4 chuẩn hóa, và **excess kurtosis** so với phân phối chuẩn Gaussian ($\kappa_{\text{normal}} = 3$):
$$\kappa = \frac{\mathbb{E}\!\left[(X - \mu)^4\right]}{\sigma^4}, \qquad \kappa_{\text{excess}} = \kappa - 3$$

Do lũy thừa bậc 4 làm mờ vùng $|(X-\mu)/\sigma| < 1$ và khuếch đại cực mạnh vùng $|(X-\mu)/\sigma| \gg 1$, excess kurtosis chủ yếu đo **độ nặng của hai đuôi và sự hiện diện của các cú sốc cực trị** (leptokurtic: $\kappa_{\text{excess}} > 0$), không đơn thuần là "đỉnh nhọn".

Phân phối **Student-$t$** với số bậc tự do (degrees of freedom) $\nu > 0$ có hàm mật độ $f_\nu(x) \propto \left(1 + \frac{x^2}{\nu}\right)^{-(\nu+1)/2}$, suy giảm ở đuôi theo luật lũy thừa $|x|^{-(\nu+1)}$ thay vì hàm mũ $e^{-x^2/2}$ của Gaussian. Ranh giới tồn tại mô-men của Student-$t$ cực kỳ sắc nét:

| Phạm vi bậc tự do $\nu$ | Kỳ vọng $\mathbb{E}[X]$ | Phương sai $\text{Var}(X)$ | Excess Kurtosis $\kappa_{\text{excess}}$ | Ý nghĩa rủi ro định lượng |
|---|---|---|---|---|
| $\nu \le 1$ (vd: Cauchy $\nu=1$) | Không xác định | $\infty$ | Không xác định | Luật số lớn (LLN) chuẩn bị phá vỡ; trung bình mẫu không hội tụ |
| $1 < \nu \le 2$ | $0$ | $\infty$ | Không xác định | Biến động (volatility) không tồn tại hữu hạn; chuẩn hóa theo $\sigma$ vô nghĩa |
| $2 < \nu \le 4$ | $0$ | $\frac{\nu}{\nu - 2}$ | $\infty$ (phân kỳ!) | Phương sai mẫu tồn tại nhưng hội tụ cực chậm; kiểm định kurtosis và ước lượng phương sai mất ổn định |
| $\nu > 4$ | $0$ | $\frac{\nu}{\nu - 2}$ | $\frac{6}{\nu - 4}$ | Mọi mô-men đến bậc 4 hữu hạn, nhưng đuôi vẫn nặng hơn Gaussian rất nhiều |

#### Ví dụ số tổng hợp 5 (đã kiểm chứng Python bằng CDF giải tích chính xác): Thảm họa $6\sigma$ của Mô hình Gaussian

Để so sánh công bằng hai phân phối có **cùng phương sai đơn vị ($\text{Var} = 1$)**, ta co phân phối Student-$t(\nu)$ bởi hệ số $\sqrt{(\nu - 2)/\nu}$ (tức đánh giá xác suất $\mathbb{P}(|Z| \ge k) = \mathbb{P}\!\left(|T_\nu| \ge k / \sqrt{(\nu - 2)/\nu}\right)$). Với $\nu = 5$, excess kurtosis hữu hạn là $\frac{6}{5 - 4} = 6.00$; với $\nu = 3$, phương sai vẫn bằng $1$ nhưng kurtosis phân kỳ ra $\infty$:

| Ngưỡng cú sốc $k\sigma$ | Gaussian $\mathcal{N}(0, 1)$ | Student-$t$ ($\nu = 5$, $\text{Var}=1$) | Tỷ lệ $t_5 / \text{Normal}$ | Student-$t$ ($\nu = 3$, $\text{Var}=1$) | Tỷ lệ $t_3 / \text{Normal}$ |
|---|---|---|---|---|---|
| $3\sigma$ | `2.700e-03` | `1.172e-02` | `4.3x` | `1.385e-02` | `5.1x` |
| $4\sigma$ | `6.334e-05` | `3.573e-03` | `56.4x` | `6.165e-03` | `97.3x` |
| $5\sigma$ | `5.733e-07` | `1.328e-03` | `2316.3x` | `3.239e-03` | `5649.8x` |
| $6\sigma$ | `1.973e-09` | `5.732e-04` | **`290519.1x`** | `1.901e-03` | **`963561.0x`** |

Con số này giải thích trực diện tại sao các quỹ dùng đòn bẩy theo giả định Gaussian lại phá sản lặp đi lặp lại trong lịch sử tài chính:
- Dưới mô hình Gaussian, một sự kiện $6\sigma$ có xác suất $1.973 \times 10^{-9}$ — nếu tính theo ngày giao dịch ($252$ ngày/năm), trung bình phải đợi hơn $2$ triệu năm mới gặp $1$ lần.
- Dưới phân phối Student-$t(\nu = 5)$ có **cùng độ lệch chuẩn hệt như nhau**, xác suất $6\sigma$ là $5.732 \times 10^{-4}$ (**cao hơn $290519.1$ lần**!), tương đương xấp xỉ $1$ lần mỗi ~7 năm giao dịch. Với $\nu = 3$, xác suất lên tới $1.901 \times 10^{-3}$ (**cao hơn $963561.0$ lần**!), xảy ra trung bình gần như cách năm một lần! Ở vùng trung tâm ($1\sigma$–$2\sigma$), ba phân phối trông khá giống nhau; sự khác biệt sinh tử hoàn toàn ẩn giấu ở phần đuôi.

### 6.2. Luật Lũy thừa (Power-Law / Pareto) và Lý thuyết Giá trị Cực trị (EVT)

Một phân phối đuôi lũy thừa kiểu **Pareto** thỏa hàm sống sót (survival function) ở đuôi lớn:
$$\mathbb{P}(X > x) \sim C x^{-\alpha}, \qquad x \to \infty, \quad \alpha > 0$$
trong đó $\alpha$ là **chỉ số đuôi (tail index)** (đối với Student-$t$, $\alpha = \nu$). Tính chất bất biến tỷ lệ (scale invariance): $\frac{\mathbb{P}(X > c x)}{\mathbb{P}(X > x)} \approx c^{-\alpha}$ không phụ thuộc vào $x$ — trái ngược với hàm mũ suy giảm nhanh dần của Gaussian. Mọi mô-men bậc $m \ge \alpha$ đều phân kỳ; khi $\alpha \le 2$, Định lý Giới hạn Trung tâm (CLT) cổ điển không còn hội tụ về Gaussian mà hội tụ về họ phân phối **$\alpha$-stable** có phương sai vô hạn.

Để mô hình hóa trực tiếp vùng đuôi mà không bị phần thân phân phối bóp méo, **Extreme Value Theory (EVT)** cung cấp hai định lý giới hạn chuẩn hóa tương đương với vai trò của CLT cho cực trị:

1. **Block Maxima — Định lý Fisher–Tippett–Gnedenko (GEV)**: Cực đại của một khối $M_n = \max(X_1, \dots, X_n)$ sau khi chuẩn hóa tuyến tính (nếu hội tụ về phân phối không suy biến) chỉ có thể thuộc họ **Generalized Extreme Value (GEV)**:
   $$H_\xi(z) = \begin{cases} \exp\!\left(-(1 + \xi z)^{-1/\xi}\right), & \xi \neq 0, \; 1 + \xi z > 0 \\ \exp\!\left(-e^{-z}\right), & \xi = 0 \end{cases}$$
   Tham số hình dạng $\xi$ phân loại toàn bộ các đuôi trong tự nhiên thành 3 họ:
   - $\xi > 0$ (**Fréchet**): đuôi nặng kiểu lũy thừa (Pareto, Student-$t$, Cauchy) với $\xi = 1/\alpha$.
   - $\xi = 0$ (**Gumbel**): đuôi mỏng giảm theo hàm mũ (Normal, Exponential, Lognormal).
   - $\xi < 0$ (**Weibull**): đuôi bị chặn trên hữu hạn (Uniform, Beta).
2. **Peaks-Over-Threshold (POT) — Định lý Pickands–Balkema–de Haan (GPD)**: Phương pháp block maxima lãng phí nhiều sự kiện cực đoan nằm trong cùng một khối (ví dụ nhiều ngày sụp đổ cùng một tháng khủng hoảng). Thay vào đó, với ngưỡng $u$ đủ cao, phân phối vượt ngưỡng $Y = X - u \mid X > u$ hội tụ về **Generalized Pareto Distribution (GPD)** với tham số tỷ lệ $\beta > 0$ và hình dạng $\xi$:
   $$G_{\xi, \beta}(y) = \begin{cases} 1 - \left(1 + \frac{\xi y}{\beta}\right)^{-1/\xi}, & \xi \neq 0 \\ 1 - \exp\!\left(-\frac{y}{\beta}\right), & \xi = 0 \end{cases}$$
   Từ ước lượng MLE của $(\hat{\xi}, \hat{\beta})$ trên $N_u$ quan sát vượt ngưỡng $u$ trong tổng số $n$ quan sát, ta tính được trực tiếp **VaR** và **Expected Shortfall (ES)** ở mức tin cậy cực cao $q \in (0, 1)$ (khi $\hat{\xi} < 1$):
   $$\widehat{\text{VaR}}_q = u + \frac{\hat{\beta}}{\hat{\xi}}\left[\left(\frac{n}{N_u}(1 - q)\right)^{-\hat{\xi}} - 1\right], \qquad \widehat{\text{ES}}_q = \frac{\widehat{\text{VaR}}_q}{1 - \hat{\xi}} + \frac{\hat{\beta} - \hat{\xi} u}{1 - \hat{\xi}}$$

*Đánh đổi cốt lõi của POT/GPD*: Chọn ngưỡng $u$ quá thấp gây **bias** (chưa vào chế độ tiệm cận GPD); chọn $u$ quá cao làm $N_u$ quá nhỏ gây **variance** bùng nổ cho $(\hat{\xi}, \hat{\beta})$. Hơn nữa, dữ liệu lợi suất tài chính có **tụ cụm biến động (volatility clustering)**, nên các lần vượt ngưỡng thường đi thành cụm thay vì i.i.d.; thực hành chuẩn là lọc qua mô hình GARCH/EWMA trước rồi mới áp dụng EVT lên phần dư chuẩn hóa (xem [[208 - Time Series Analysis and Numerical Methods]] và [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]]).

---

## 7. Giả định Ẩn, Chế độ Thất bại và Các Đánh đổi Kỹ thuật

| Chủ đề | Giả định cốt lõi thường bị bỏ qua | Chế độ thất bại ngoài thực tế | Cách phòng thủ kỹ sư |
|---|---|---|---|
| Kiểm định bội (BH/BY) | Quên ghi nhận các thử nghiệm thất bại (*file-drawer problem*); dùng BH khi kiểm định có phụ thuộc âm phức tạp | Báo cáo $p$-value sau khi đã lọc bằng mắt; FWER/FDR thực tế vượt xa ngưỡng công bố | Ghi nhật ký đầy đủ mọi lần chạy; tách hẳn holdout; dùng BY hoặc resampling bảo toàn cấu trúc phụ thuộc khi tương quan phức tạp |
| DSR / PBO | Coi $N_{\text{eff}} = N$ khi các cấu hình gần giống nhau, hoặc bỏ qua tương quan chuỗi (serial correlation) của lợi suất | Định giá quá khắt khe (mất tín hiệu) hoặc quá lỏng (bỏ lọt overfitting do autocorrelation) | Lưu đầy đủ ma trận PnL thử nghiệm để ước lượng tương quan giữa các trials; hiệu chỉnh autocorrelation trước khi suy luận |
| Ridge / Lasso | Không chuẩn hóa biến trước khi điều chuẩn; dùng Lasso để "chứng minh nhân quả" trên nhóm biến đa cộng tuyến | Phạt sai đơn vị đo; bộ biến được chọn thay đổi ngẫu nhiên qua từng cửa sổ thời gian | Fit scaler nghiêm ngặt trong train fold; không phạt intercept; dùng Elastic Net / stability selection khi có đa cộng tuyến |
| Fat Tails & EVT | Dùng Gaussian $6\sigma$ cho quản trị ký quỹ/đòn bẩy; áp dụng GPD trực tiếp lên chuỗi chưa lọc volatility clustering | Cháy tài khoản khi gặp cú sốc đuôi thực tế xảy ra thường xuyên hơn mô hình chuẩn hàng trăm nghìn lần; ước lượng $\hat{\xi}$ nhiễu nặng | Kiểm tra tail index / QQ-plot; lọc phương sai có điều kiện rồi mới ước lượng GPD; kết hợp stress test kịch bản thanh khoản |

---

## 8. Thang Năng lực L0–L4

| Cấp độ | Năng lực mục tiêu | Dấu hiệu lỗ hổng cần học lại |
|---|---|---|
| **L0** | Phân biệt Type I/II error, power, `p-value` vs. $\mathbb{P}(H_0 \mid \text{data})$, và phân biệt ý nghĩa thống kê với effect size | Gọi $p = 0.03$ là "97% chắc chắn chiến lược có lãi"; bỏ qua chi phí giao dịch khi thấy $t$-stat cao |
| **L1** | Tính tay chính xác FWER, Bonferroni, thủ tục step-up BH/BY và phân rã Bias–Variance cho mô hình tuyến tính | Cài nhầm BH thành step-down; tin rằng giảm training error xuống $0$ luôn cải thiện OOS |
| **L2** | Chứng minh tính khả nghịch của $X^T X + \lambda I$ qua SVD, hiểu hệ số co $\frac{\sigma_i^2}{\sigma_i^2 + \lambda}$, giải thích hình học và MAP của Ridge vs. Lasso | Dùng Lasso trên dữ liệu chưa chuẩn hóa hoặc phạt luôn intercept; không giải thích được vì sao Lasso bất ổn dưới collinearity |
| **L3** | Áp dụng DSR/PBO có kỷ luật cho quy trình nghiên cứu alpha; tính xác suất đuôi Student-$t$ và thiết kế GPD POT cho VaR/ES có lọc volatility clustering | Chọn siêu tham số trên tập test rồi vẫn gọi kết quả là OOS; dùng $3\sigma$–$6\sigma$ Gaussian cho định cỡ vị thế (position sizing) |
| **L4** | Thiết kế khung kiểm định bội bảo toàn phụ thuộc thời gian/chéo cho pipeline hàng nghìn đặc trưng; phân tích double descent và phổ hiệp phương sai dưới chế độ $p \gg n$ | Tuyệt đối hóa một công thức đơn lẻ (coi DSR như chứng nhận alpha hay coi double descent là lý do bỏ qua regularization) |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp bùng nổ xác suất dương tính giả FWER khi thử m giả thuyết.*

```mermaid
flowchart LR
    H["Candidate Signals (m Tests)"] --> Raw["Naive p < 0.05 (Inflated)"]
    H --> Corr["Bonferroni / BH-FDR"]
    Corr --> Bias["Bias-Variance & CV Check"]
    Bias --> Dec["Retain Only Surviving Signals"]
```

![Hình tổng hợp bùng nổ xác suất dương tính giả FWER khi thử m giả thuyết.](../assets/figures/09_markov_fwer_multiple_testing.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`fwer-bayes`)](../docs/visual-lab/index.html#sim=fwer-bayes)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Tự Kiểm tra (Learner Self-Checks)

1. **Cạm bẫy p-value và Base Rate**: Giả sử chỉ $5\%$ ý tưởng chiến lược bạn nghĩ ra có alpha thật, bài kiểm định có power $60\%$ ở mức $\alpha = 0.05$. Nếu một chiến lược vừa vượt ngưỡng $p < 0.05$, xác suất nó thực sự là tín hiệu giả ($\mathbb{P}(H_0 \mid \text{Bác bỏ})$) bằng bao nhiêu? Tại sao con số này lại lớn hơn nhiều so với $0.05$?
2. **Bước lên (Step-up) trong BH**: Hãy tạo một tập $4$ giá trị $p$-value sao cho $p_{(1)} > \frac{1}{4}q$ nhưng $p_{(2)} \le \frac{2}{4}q$. Theo thủ tục BH, $H_{(1)}$ có bị bác bỏ không? Điều gì thay đổi nếu ta dùng thủ tục BY?
3. **SVD của Ridge**: Khi hai cột của ma trận $X$ giống hệt nhau ($x_1 = x_2$), chuyện gì xảy ra với nghiệm OLS, nghiệm Ridge ($\lambda > 0$), và nghiệm Lasso ($\lambda > 0$)? Hãy chứng minh nghiệm Ridge chia đều hệ số $\hat{\beta}_1 = \hat{\beta}_2$ bằng bất đẳng thức Cauchy–Schwarz hoặc tính lồi chặt.
4. **Hậu nghiệm Bayesian đầy đủ vs. MAP**: Tại sao đặt Laplace prior và tối ưu MAP cho nghiệm thưa (nhiều tọa độ bằng $0$), nhưng nếu lấy mẫu MCMC tính posterior mean của cùng mô hình Laplace đó thì gần như không có tọa độ nào bằng $0$?
5. **Bẫy đuôi béo trong quản trị rủi ro**: Hai tài sản đều có lợi suất kỳ vọng $0$ và độ lệch chuẩn ngày đúng bằng $1\%$, nhưng tài sản A phân phối chuẩn còn tài sản B phân phối Student-$t$ với $\nu = 3$ (đã co về cùng phương sai). Nếu bộ quản trị rủi ro chỉ dùng mô hình phương sai Gaussian để đặt mức margin $5\sigma$, hệ quả xác suất vỡ margin giữa A và B chênh lệch bao nhiêu nghìn lần?

---

## 10. Từ khóa Tra cứu (Search Keywords) và Liên kết Tiếp theo

- **Search Keywords**: `Neyman-Pearson lemma statistical power`, `false positive report probability base rate`, `FWER Bonferroni Sidak multiple hypothesis testing`, `Benjamini-Hochberg step-up PRDS FDR`, `Benjamini-Yekutieli arbitrary dependence harmonic number`, `Storey q-value pi0 estimator`, `Deflated Sharpe Ratio Probability of Backtest Overfitting CSCV`, `bias-variance decomposition double descent benign overfitting`, `Ridge SVD shrinkage effective degrees of freedom`, `Lasso soft-thresholding Bayesian MAP Laplace prior`, `Student-t moments excess kurtosis divergence`, `Extreme Value Theory Fisher-Tippett-Gnedenko GEV Pickands-Balkema-de Haan GPD`.
- **Lộ trình kế tiếp**:
  - Đọc [[205 - Information Theory Entropy KL Divergence and Fisher Information]] (Pillar 4) để kết nối suy luận thống kê với KL Divergence và Fisher Information Matrix.
  - Đọc [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]] (Pillar 5) để xem cách giải bài toán KKT cho Lasso/Ridge/QP và động lực tối ưu hóa trong Deep Learning.
  - Ứng dụng trực tiếp vào quy trình alpha chống rò rỉ dữ liệu tại [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]] và quản trị rủi ro danh mục tại [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].
  - Luyện tập qua các bài tập tự giải và câu hỏi phỏng vấn tại [[252 - Math Quant Distributed and Inference Practice Problems]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], và [[253 - Master Zero-Library and Systems Project Briefs]].
