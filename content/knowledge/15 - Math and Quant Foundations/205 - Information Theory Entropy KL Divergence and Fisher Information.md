---
title: 205 - Information Theory Entropy KL Divergence and Fisher Information
tags: [math/information-theory, math/entropy, ml/theory, rl/post-training]
aliases: [Information Theory Entropy KL Divergence and Fisher Information, Entropy KL Divergence LSE Fisher Information]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Lý thuyết Thông tin, Entropy, KL Divergence và Fisher Information (Information Theory, Entropy, KL Divergence & Fisher Information)

## 1. Tiên quyết, Phạm vi và Bản đồ Nguồn

Bài này là **Pillar 4** trong trục toán cốt lõi [[201 - Core Math for Quant and AI Hub]] (thuộc [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]). Người học cần đã nắm xác suất rời rạc tại [[203 - Discrete Probability First-Step Analysis and Martingales]], phép tính ma trận/Hessian tại [[202 - Linear Algebra and Matrix Calculus for Quant and AI]], và ước lượng hợp lý cực đại (MLE) tại [[204 - Applied Statistics Multiple Testing and ML Theory]].

Tại sao Lý thuyết Thông tin lại là sợi chỉ đỏ nối liền nén dữ liệu, huấn luyện LLM, suy luận biến phân (Variational Inference), và thuật toán căn chỉnh chính sách RLHF/PPO/DPO? Bởi vì gần như mọi hàm mất mát xác suất trong AI và thống kê hiện đại đều có thể quy về bốn khối xây dựng sau:
1. **Shannon Entropy** $H(P)$ đo độ bất định nội tại và giới hạn dưới bất khả xâm phạm của mã hóa tối ưu [S142].
2. **Cross-Entropy & KL Divergence** giải thích vì sao tối ưu MLE trong SFT có hành vi **bao phủ mốt (mode-covering)** còn điều chuẩn KL ngược trong RLHF/PPO/DPO lại có hành vi **tìm kiếm mốt (mode-seeking)** [S141][S142].
3. **Ổn định số học Log-Sum-Exp (LSE)** là rào chắn bắt buộc để softmax, cross-entropy và KL loss không nổ thành `inf`/`NaN` trên phần cứng FP16/BF16.
4. **Mutual Information & Fisher Information Matrix (FIM)** nối lý thuyết thông tin với hình học Riemannian trên đa tạp phân phối xác suất, chặn dưới Cramér–Rao và Natural Policy Gradient / TRPO [S141].

Mọi ví dụ số học đều là dữ liệu tổng hợp được tính chính xác bằng Python; nguồn gốc kiểm chứng của [S141] và [S142] được ghi nhận tại [[140 - Verified Source Register]].

---

## 2. Shannon Entropy: Độ Bất định và Giới hạn dưới Mã hóa Tối ưu

### 2.1. Từ Surprisal đến Công thức Entropy

Với biến ngẫu nhiên rời rạc $X$ nhận giá trị trên không gian hữu hạn hoặc đếm được $\mathcal{X}$ theo phân phối $P(X = x_i) = p_i$ ($\sum_i p_i = 1, p_i \ge 0$), lượng thông tin tự thân (**self-information / surprisal**) khi quan sát biến cố $x_i$ được định nghĩa là:
$$I(x_i) = -\log p_i$$

Hàm logarit là hàm liên tục duy nhất (sai khác một hằng số tỷ lệ dương) bảo đảm tính **cộng tính cho hai biến cố độc lập**: nếu $P(x, y) = P(x)P(y)$ thì $I(x, y) = -\log(P(x)P(y)) = I(x) + I(y)$. Biến cố chắc chắn ($p_i = 1$) mang $0$ thông tin; biến cố càng hiếm ($p_i \to 0$) mang độ bất ngờ càng lớn.

**Shannon Entropy** của phân phối $P$ là kỳ vọng của lượng thông tin tự thân [S142]:
$$H(P) = \mathbb{E}_{x \sim P}\!\left[-\log P(x)\right] = -\sum_{i} p_i \log p_i$$
với quy ước liên tục $0 \log 0 = \lim_{p \to 0^+} p \log p = 0$.

### 2.2. Đơn vị Nats vs. Bits và Định lý Mã hóa Nguồn của Shannon

- **Nats (cơ số $e$, ký hiệu $\ln$)**: Chuẩn mặc định trong giải tích, tối ưu hóa và deep learning (PyTorch/JAX) vì đạo hàm $\frac{d}{dx}\ln x = \frac{1}{x}$ không phát sinh hằng số $\ln 2$.
- **Bits (cơ số $2$, ký hiệu $\log_2$)**: Chuẩn trong lý thuyết mã hóa, nén dữ liệu và truyền thông số.
- **Quy đổi chính xác**:
  $$H_{\text{bits}}(P) = \frac{H_{\text{nats}}(P)}{\ln 2} \approx 1.442695 \cdot H_{\text{nats}}(P), \qquad H_{\text{nats}}(P) = (\ln 2) \cdot H_{\text{bits}}(P) \approx 0.693147 \cdot H_{\text{bits}}(P)$$

**Giới hạn dưới mã hóa tối ưu (Shannon's Source Coding Theorem)** [S142]: Xét mọi bộ mã nhị phân không tiền tố (prefix-free code, giải mã tức thời không nhập nhằng) gán độ dài $\ell_i \in \mathbb{Z}_{>0}$ bit cho ký hiệu $x_i$. Mọi bộ mã tiền tố đều phải thỏa **Bất đẳng thức Kraft**: $\sum_i 2^{-\ell_i} \le 1$. Đặt phân phối phụ trợ $q_i = \frac{2^{-\ell_i}}{Z}$ với $Z = \sum_j 2^{-\ell_j} \le 1$, độ dài mã kỳ vọng thỏa:
$$\mathbb{E}[L] = \sum_i p_i \ell_i = -\sum_i p_i \log_2 (Z q_i) = H_2(P) + D_{\text{KL}}^{(2)}(P \| Q) + \log_2 \frac{1}{Z} \ge H_2(P)$$
vì $D_{\text{KL}}^{(2)}(P \| Q) \ge 0$ và $\log_2(1/Z) \ge 0$. Do đó, **không tồn tại bất kỳ thuật toán nén không mất mát (lossless compression) nào có thể nén dữ liệu nguồn $P$ xuống độ dài trung bình nhỏ hơn $H_2(P)$ bit mỗi ký hiệu**. Ngược lại, mã Huffman hoặc Arithmetic Coding tiệm cận cận dưới này với $H_2(P) \le \mathbb{E}[L] < H_2(P) + 1$ (và tiến sát $H_2(P)$ khi mã hóa theo khối dài).

**Cạm bẫy Entropy Vi phân (Differential Entropy)**: Với biến liên tục có mật độ $p(x)$, công thức $h(X) = -\int p(x) \log p(x)\,dx$ có hai khác biệt nguy hiểm so với entropy rời rạc:
1. $h(X)$ **có thể âm** (ví dụ $\text{Uniform}(0, 0.5)$ có $p(x) = 2 \implies h(X) = -\ln 2 = -0.693147 < 0$).
2. $h(X)$ **không bất biến theo phép đổi tỷ lệ (scale)**: $h(a X) = h(X) + \log |a|$.
May mắn là hiệu của các entropy — tức **KL Divergence** và **Mutual Information** — tự động triệt tiêu số hạng Jacobian $\log|a|$, nên luôn không âm và bất biến dưới các phép biến đổi đơn ánh khả vi!

---

## 3. Cross-Entropy và KL Divergence: Bất đẳng thức Gibbs và Tính Bất đối xứng

### 3.1. Phân rã Cross-Entropy và Bất đẳng thức Gibbs

Giả sử dữ liệu thật sinh từ phân phối $P$, nhưng ta dùng phân phối mô hình $Q$ (có hỗ trợ bao trùm hỗ trợ của $P$, tức $p_i > 0 \implies q_i > 0$) để mã hóa hoặc dự báo. **Cross-Entropy** giữa $P$ và $Q$ đo độ dài mã trung bình phải trả khi dùng bộ mã tối ưu cho $Q$ để mã hóa dữ liệu thực sự sinh từ $P$:
$$H(P, Q) = -\sum_i p_i \log q_i$$

Tách $-\log q_i = -\log p_i + \log \frac{p_i}{q_i}$ ta thu được đẳng thức nền tảng của toàn bộ học máy có giám sát [S141][S142]:
$$H(P, Q) = \underbrace{-\sum_i p_i \log p_i}_{H(P)} + \underbrace{\sum_i p_i \log \frac{p_i}{q_i}}_{D_{\text{KL}}(P \| Q)}$$

trong đó **$D_{\text{KL}}(P \| Q)$ là Kullback–Leibler (KL) Divergence** (hay Relative Entropy) — chính là **chi phí bit/nat dư thừa** phải trả vì dùng mô hình sai lệch $Q$ thay cho chân lý $P$. Vì $H(P)$ là hằng số không phụ thuộc vào tham số $\theta$ của mô hình $Q_\theta$:
$$\arg\min_\theta H(P, Q_\theta) = \arg\min_\theta D_{\text{KL}}(P \| Q_\theta) = \arg\max_\theta \mathbb{E}_{x \sim P}\!\left[\log Q_\theta(x)\right]$$
Nói cách khác, **tối thiểu hóa Cross-Entropy Loss trên tập dữ liệu thực nghiệm $P_{\text{data}}$ hoàn toàn tương đương với Maximum Likelihood Estimation (MLE) và tối thiểu hóa Forward KL Divergence**!

**Chứng minh Bất đẳng thức Gibbs ($D_{\text{KL}}(P \| Q) \ge 0$) từ nguyên lý gốc**:
Sử dụng bất đẳng thức tiếp tuyến sơ cấp $\ln u \le u - 1$ với mọi $u > 0$ (đẳng thức xảy ra khi và chỉ khi $u = 1$, hệ quả trực tiếp từ tính lõm chặt của hàm $\ln$):
$$-D_{\text{KL}}(P \| Q) = \sum_{i:\, p_i > 0} p_i \ln \frac{q_i}{p_i} \le \sum_{i:\, p_i > 0} p_i \left(\frac{q_i}{p_i} - 1\right) = \sum_{i:\, p_i > 0} q_i - \sum_{i:\, p_i > 0} p_i \le 1 - 1 = 0$$
Do đó $D_{\text{KL}}(P \| Q) \ge 0$, và đẳng thức $D_{\text{KL}}(P \| Q) = 0$ xảy ra **khi và chỉ khi** $\frac{q_i}{p_i} = 1$ với mọi $i$ có $p_i > 0$ (và $\sum_{p_i > 0} q_i = 1$), tức $P = Q$ hầu khắp nơi. Suy ra $H(P, Q) \ge H(P)$ với mọi $Q$.

*Lưu ý hình học*: $D_{\text{KL}}$ là một **phân kỳ (divergence)**, **không** phải một khoảng cách metric vì vi phạm cả hai tiên đề:
1. **Bất đối xứng**: Nói chung $D_{\text{KL}}(P \| Q) \neq D_{\text{KL}}(Q \| P)$.
2. **Không thỏa bất đẳng thức tam giác**: Có thể xảy ra $D_{\text{KL}}(P \| R) > D_{\text{KL}}(P \| Q) + D_{\text{KL}}(Q \| R)$.

### 3.2. Tính Bất đối xứng sinh tử: Forward KL vs. Reverse KL

Sự bất đối xứng giữa hai chiều KL không phải chi tiết toán học phụ mà là **khác biệt cốt lõi quyết định hành vi tối ưu hóa của mô hình sinh và thuật toán RLHF** [S141]. Xét phân phối đích đa đỉnh (multimodal) $P$ và họ mô hình xấp xỉ có dung lượng hạn chế $Q_\theta$ (ví dụ một phân phối đơn đỉnh hoặc chính sách $\pi_\theta$):

| Đặc tính | **Forward KL**: $D_{\text{KL}}(P \| Q_\theta)$ | **Reverse KL**: $D_{\text{KL}}(Q_\theta \| P)$ |
|---|---|---|
| Công thức kỳ vọng | $\mathbb{E}_{x \sim P}\!\left[\log \frac{P(x)}{Q_\theta(x)}\right]$ | $\mathbb{E}_{x \sim Q_\theta}\!\left[\log \frac{Q_\theta(x)}{P(x)}\right]$ |
| Hành vi khi $P(x) > 0, Q_\theta(x) \to 0$ | **Phạt $\to +\infty$** (**Zero-avoiding**) | Đóng góp $0 \log 0 = 0$ (Bỏ qua không bị phạt!) |
| Hành vi khi $P(x) \to 0, Q_\theta(x) > 0$ | Đóng góp $0$ (Không phạt mạnh việc rò khối lượng sang vùng $P \approx 0$) | **Phạt $\to +\infty$** (**Zero-forcing**) |
| Hình học xấp xỉ | **Mode-covering / Mean-seeking**: $Q_\theta$ tự giãn rộng để phủ hết mọi mốt của $P$, sẵn sàng đặt xác suất vào vùng thung lũng $P \approx 0$ ở giữa | **Mode-seeking / Mode-locking**: $Q_\theta$ co gọn vào một mốt duy nhất của $P$ nơi $P(x)$ cao, giữ chặt $Q_\theta(x) \approx 0$ mọi nơi $P(x) \approx 0$ |
| Ứng dụng chủ lực | MLE, Supervised Fine-Tuning (SFT), Next-Token Prediction, Knowledge Distillation cổ điển | Variational Inference (ELBO), **RLHF / PPO / GRPO / DPO** ($D_{\text{KL}}(\pi_\theta \| \pi_{\text{ref}})$) |

**Tại sao RLHF / PPO / DPO bắt buộc dùng Reverse KL $D_{\text{KL}}(\pi_\theta \| \pi_{\text{ref}})$?** (xem sâu hơn tại [[214 - Reinforcement Learning and Post-Training AI Algorithms]]):
1. **Tính khả tính bằng lấy mẫu**: Trong RL, ta lấy mẫu câu trả lời $y \sim \pi_\theta(\cdot \mid x)$ trực tiếp từ chính sách hiện tại đang huấn luyện, nên kỳ vọng $\mathbb{E}_{y \sim \pi_\theta}[\log \pi_\theta(y|x) - \log \pi_{\text{ref}}(y|x)]$ ước lượng trực tiếp được từ các rollout vừa sinh ra!
2. **Chống Reward Hacking bằng Zero-Forcing**: Nếu $\pi_\theta$ sinh ra chuỗi văn bản kỳ dị nằm ngoài phân phối ngôn ngữ tự nhiên ($\pi_{\text{ref}}(y|x) \approx 0$) nhằm đánh lừa Reward Model, Reverse KL lập tức phạt $\log(\pi_\theta / \pi_{\text{ref}}) \to +\infty$, buộc $\pi_\theta$ phải ở trong miền hợp lý của $\pi_{\text{ref}}$. Đồng thời tính chất mode-seeking giúp $\pi_\theta$ tập trung sắc nét vào các cách trả lời có phần thưởng cao nhất thay vì bị dàn phẳng trung bình như Forward KL.

#### Ví dụ số tổng hợp 1 (đã kiểm chứng Python): Entropy, Cross-Entropy và KL hai chiều trên phân phối 3 trạng thái

Xét hai phân phối rời rạc 3 trạng thái $P = (0.50, 0.30, 0.20)$ và $Q = (0.25, 0.25, 0.50)$:

| Đại lượng | Công thức | Giá trị (Nats) | Giá trị (Bits) |
|---|---|---|---|
| $H(P)$ | $-\sum p_i \log p_i$ | `1.029653` | `1.485475` |
| $H(Q)$ | $-\sum q_i \log q_i$ | `1.039721` | `1.500000` |
| $H(P, Q)$ | $-\sum p_i \log q_i$ | `1.247665` | `1.800000` |
| $D_{\text{KL}}(P \| Q)$ | $\sum p_i \log(p_i / q_i)$ | `0.218012` | `0.314525` |
| $D_{\text{KL}}(Q \| P)$ | $\sum q_i \log(q_i / p_i)$ | `0.239278` | `0.345205` |

Kiểm tra đẳng thức phân rã: $H(P) + D_{\text{KL}}(P \| Q) = 1.029653 + 0.218012 = 1.247665 = H(P, Q)$ (khớp hoàn hảo). Đồng thời thấy rõ sự bất đối xứng: $D_{\text{KL}}(P \| Q) = 0.218012 \neq 0.239278 = D_{\text{KL}}(Q \| P)$.

#### Ví dụ số tổng hợp 2 (đã kiểm chứng Python): Minh họa định lượng Mode-Covering vs. Mode-Seeking trên phân phối 2 đỉnh

Xét phân phối đích hai đỉnh (bimodal) có thung lũng sâu ở giữa: $P = (0.49, 0.02, 0.49)$. So sánh hai mô hình ứng viên:
- Mô hình **bao phủ (mode-covering)**: $Q_{\text{cover}} = (1/3, 1/3, 1/3)$ phủ cả hai đỉnh nhưng đổ xác suất $1/3$ vào thung lũng $p_2 = 0.02$.
- Mô hình **khóa mốt (mode-seeking)**: $Q_{\text{seek}} = (0.96, 0.02, 0.02)$ dồn toàn bộ vào đỉnh 1 và gần như bỏ rơi đỉnh 3.

| Mô hình ứng viên | Forward KL $D_{\text{KL}}(P \| Q)$ (nats) | Reverse KL $D_{\text{KL}}(Q \| P)$ (nats) | Mô hình thắng |
|---|---|---|---|
| $Q_{\text{cover}} = (1/3, 1/3, 1/3)$ | **`0.3213`** (thấp hơn nhiều!) | `0.6810` | **Thắng theo Forward KL** |
| $Q_{\text{seek}} = (0.96, 0.02, 0.02)$ | `1.2378` (bị phạt nặng vì bỏ đỉnh 3) | **`0.5817`** (thấp hơn!) | **Thắng theo Reverse KL** |

Kết quả số khẳng định trực giác lý thuyết: Forward KL loại thẳng tay $Q_{\text{seek}}$ vì hạng tử $0.49 \ln(0.49/0.02)$ phình to khủng khiếp; ngược lại, Reverse KL loại $Q_{\text{cover}}$ vì hạng tử thung lũng $\frac{1}{3}\ln\!\left(\frac{1/3}{0.02}\right)$ bị phạt zero-forcing rất nặng, và chọn $Q_{\text{seek}}$ dù nó bỏ qua hoàn toàn đỉnh thứ hai!

---

## 4. Ổn định Số học Log-Sum-Exp (LSE) trong FP16 / BF16 / FP32

Trong phân loại đa lớp và Transformer Language Models (từ vựng $V \sim 32000$–$150000$), xác suất softmax từ vector logits $z \in \mathbb{R}^K$ là:
$$q_i = \text{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^K e^{z_j}}$$
và hàm log-likelihood âm (cross-entropy cho nhãn đúng $y$) chính là:
$$-\log q_y = -z_y + \log \sum_{j=1}^K e^{z_j} = \text{LSE}(z) - z_y$$

### 4.1. Tại sao Tính Trực tiếp Gây Tràn Số (Overflow) và Mất Mát Dưới (Underflow)?

Trên chuẩn dấu phẩy động IEEE-754 và phần cứng tăng tốc AI, ngưỡng tối đa mà hàm $e^x$ chưa tràn sang `inf` thấp hơn nhiều so với trực giác của lập trình viên (đã kiểm chứng bằng Python):

| Định dạng số | Giá trị hữu hạn lớn nhất | Ngưỡng tràn $x_{\max}$ của $e^x$ | Nguy cơ trong Softmax / Cross-Entropy |
|---|---|---|---|
| **FP16** (half) | `65504` | `11.0899` | Chỉ cần một logit bằng `12.0` là `exp(z)` nổ thành `inf` ngay lập tức! |
| **BF16** / **FP32** | `3.3895e+38` | `88.7189` | Logits chưa chuẩn hóa hoặc attention scores lớn dễ vượt `89` $\to$ `inf / inf = NaN` |
| **FP64** (double) | `1.7977e+308` | `709.7827` | Vượt `710` tràn thành `inf`; các logits âm sâu (`-1000`) underflow về `0.0` $\to$ `0 / 0 = NaN` |

### 4.2. Suy diễn Đại số Chính xác của Trick Log-Sum-Exp

Đặt $m = \max_{1 \le j \le K} z_j$. Rút thừa số chung $e^m > 0$ ra khỏi tổng:
$$\text{LSE}(z) = \log \sum_{j=1}^K e^{z_j} = \log\!\left(e^m \sum_{j=1}^K e^{z_j - m}\right) = m + \log \sum_{j=1}^K e^{z_j - m}$$

Đẳng thức này là **chính xác tuyệt đối về mặt toán học** (không hề xấp xỉ) nhưng thay đổi hoàn toàn hành vi số học dấu phẩy động ở cả hai biên:
1. **Triệt tiêu hoàn toàn Overflow**: Với mọi $j$, $z_j - m \le 0 \implies e^{z_j - m} \in (0, 1]$. Do đó tổng $\sum_{j=1}^K e^{z_j - m} \le K$ luôn nằm gọn trong miền hữu hạn miễn $K$ nhỏ hơn trần biểu diễn!
2. **Triệt tiêu hoàn toàn Underflow toàn cục**: Luôn tồn tại ít nhất một chỉ số $j^*$ có $z_{j^*} = m$, nên $e^{z_{j^*} - m} = e^0 = 1$. Do đó $\sum_{j=1}^K e^{z_j - m} \ge 1 \implies \log \sum_{j=1}^K e^{z_j - m} \ge 0$. Ngay cả khi mọi logits đều rất âm (ví dụ $z = (-1000, -1001, -999)$), tổng không bao giờ tụt về `0.0`, nên không bao giờ sinh $\log(0) = -\infty$!
3. **Tính `log_softmax` trực tiếp không qua `softmax`**:
   $$\log \text{softmax}(z)_i = z_i - \text{LSE}(z) = (z_i - m) - \log \sum_{j=1}^K e^{z_j - m}$$
   Nếu tính `log(softmax(z))` theo hai bước tách rời, một hạng tử nhỏ có thể underflow thành `q_i = 0.0` trong FP16/BF16, kéo theo `log(0.0) = -inf` và khi tính KL hoặc gradient dễ sinh `0 * (-inf) = NaN`. Trái lại, tính thẳng `log_softmax` giữ giá trị hoàn toàn tuyến tính và hữu hạn ở miền logarit!

#### Ví dụ số tổng hợp 3 (đã kiểm chứng Python): So sánh Naive Softmax vs. Shifted LSE

Xét vector logits $z = (1000.0, 1001.0, 999.0)$ trong FP64 (và tương tự $z_{\text{fp16}} = (12.0, 13.0, 11.0)$ trong FP16):
- **Cách ngây thơ**: `exp(1000.0) = inf`, `exp(1001.0) = inf`, `exp(999.0) = inf`. Mẫu số bằng `inf`, nên `softmax = [inf/inf, inf/inf, inf/inf] = [NaN, NaN, NaN]` (và trên FP16, `exp([12.0, 13.0, 11.0])` lập tức cho `[inf, inf, 59874.0]` $\to$ `NaN`!).
- **Cách ổn định bằng LSE**: Đặt $m = 1001.0$, vector dịch chuyển $z - m = (-1.0, 0.0, -2.0)$:
  $$\text{LSE}(z) = 1001.0 + \ln\!\left(e^{-1} + e^0 + e^{-2}\right) = 1001.407606$$
  Suy ra phân phối softmax chính xác không hề mất chữ số:
  $$\text{softmax}(z) = \exp(z - \text{LSE}(z)) = (0.244728, \; 0.665241, \; 0.090031)$$

*Liên hệ phần cứng GPU hiện đại*: Trong attention trên chuỗi dài (FlashAttention), kỹ thuật **Online Safe Softmax** tổng quát hóa trick LSE bằng cách cập nhật cuốn chiếu giá trị cực đại cục bộ $m_{\text{new}} = \max(m_{\text{old}}, m_{\text{block}})$ và hệ số hiệu chỉnh chuẩn hóa $e^{m_{\text{old}} - m_{\text{new}}}$ ngay trong SRAM mà không cần vật chất hóa toàn bộ ma trận $N \times N$ ra HBM.

---

## 5. Thông tin Tương hỗ (Mutual Information): Phụ thuộc Phi tuyến vs. Tương quan Pearson

**Mutual Information (MI)** giữa hai biến ngẫu nhiên $X$ và $Y$ được định nghĩa là KL Divergence giữa phân phối đồng thời $P_{XY}$ và tích các phân phối biên $P_X \otimes P_Y$ (tức khoảng cách thông tin từ phân phối thực tới trạng thái độc lập) [S141][S142]:
$$I(X; Y) = D_{\text{KL}}(P_{XY} \| P_X P_Y) = \sum_{x, y} p(x, y) \log \frac{p(x, y)}{p(x)p(y)}$$

Khai triển biểu thức trên cho thấy ý nghĩa trực quan sâu sắc — **lượng bất định về $X$ được giảm bớt sau khi biết $Y$** (và đối xứng theo hai chiều):
$$I(X; Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X) = H(X) + H(Y) - H(X, Y)$$

Các tính chất then chốt:
1. **Không âm và đối xứng**: $I(X; Y) = I(Y; X) \ge 0$, và $I(X; Y) = 0 \iff X \perp Y$ (độc lập thống kê hoàn toàn).
2. **Bắt được mọi phụ thuộc phi tuyến**: Hệ số tương quan Pearson $\rho(X, Y) = \frac{\text{Cov}(X, Y)}{\sigma_X \sigma_Y}$ chỉ đo quan hệ **tuyến tính**; hai biến có thể phụ thuộc tất định $100\%$ nhưng $\rho = 0$.
3. **Bất đẳng thức Xử lý Dữ liệu (Data Processing Inequality — DPI)** [S142]: Nếu $X \to Y \to Z$ tạo thành một chuỗi Markov (ví dụ $Z = g(Y)$ là bất kỳ biến đổi đặc trưng tất định hay ngẫu nhiên nào chỉ phụ thuộc vào $Y$ mà không truy cập trực tiếp vào $X$), thì:
   $$I(X; Z) \le I(X; Y)$$
   Hàm ý kỹ thuật sắt đá: **feature engineering hay một tầng mạng nơ-ron không bao giờ có thể tự tạo ra thêm thông tin về nhãn $X$ vượt quá những gì có sẵn trong dữ liệu gốc $Y$**; công việc của biểu diễn (representation learning) là tách thông tin vốn có thành dạng dễ trích xuất tuyến tính và loại bỏ nhiễu không liên quan.

#### Ví dụ số tổng hợp 4 (đã kiểm chứng Python): Phụ thuộc Tất định nhưng Pearson $\rho = 0$

Xét $X$ nhận đều ba giá trị $\{-1, 0, 1\}$ với xác suất $1/3$ mỗi giá trị, và đặt $Y = X^2 \in \{0, 1\}$.
- **Tương quan Pearson**: $\mathbb{E}[X] = 0$, $\mathbb{E}[XY] = \mathbb{E}[X^3] = \frac{1}{3}(-1 + 0 + 1) = 0 \implies \text{Cov}(X, Y) = 0 \implies \rho(X, Y) = 0.0$. Một bộ lọc đặc trưng chỉ nhìn vào tương quan tuyến tính sẽ vứt bỏ hoàn toàn $X$!
- **Mutual Information**: Phân phối biên của $Y$ là $P(Y=0) = 1/3$, $P(Y=1) = 2/3$, nên $H(Y) = -\frac{1}{3}\ln\frac{1}{3} - \frac{2}{3}\ln\frac{2}{3} = 0.636514\text{ nats}$ ($0.918296\text{ bits}$). Vì biết $X$ xác định chính xác $Y = X^2$, ta có $H(Y \mid X) = 0$. Do đó:
  $$I(X; Y) = H(Y) - H(Y \mid X) = 0.636514\text{ nats } (0.918296\text{ bits})$$
  MI phát hiện ngay lập tức $X$ chứa $100\%$ thông tin để dự báo $Y$!

*Giới hạn ước lượng MI trong thực chiến*: Với dữ liệu liên tục chiều cao (ví dụ chọn đặc trưng alpha tài chính), chia ô histogram ngây thơ để ước lượng $I(X; Y)$ bị **thiên lệch dương nghiêm trọng trên mẫu nhỏ** và chịu lời nguyền chiều cao (curse of dimensionality). Trong thực tế cần dùng bộ ước lượng $k$-NN (Kraskov–Stögbauer–Grassberger — KSG) cho chiều thấp, hoặc các cận dưới biến phân (như InfoNCE trong contrastive learning) cho chiều cao, đi kèm kiểm định hoán vị (permutation test) để hiệu chỉnh sai lệch hữu hạn mẫu.

---

## 6. Ma trận Thông tin Fisher (FIM), Hình học Cục bộ của KL và Natural Policy Gradient

### 6.1. Hàm Điểm số (Score Function) và Ma trận Thông tin Fisher

Xét họ phân phối tham số $p(x \mid \theta)$ khả vi hai lần theo vector tham số $\theta \in \mathbb{R}^d$ (với các điều kiện chính quy cho phép hoán đổi đạo hàm và tích phân/tổng, ví dụ miền hỗ trợ không phụ thuộc $\theta$). Định nghĩa **hàm điểm số (score function)**:
$$s(\theta; x) = \nabla_\theta \log p(x \mid \theta) = \frac{\nabla_\theta p(x \mid \theta)}{p(x \mid \theta)}$$

**Tính chất 1 — Kỳ vọng của score bằng 0**:
$$\mathbb{E}_{x \sim p_\theta}\!\left[\nabla_\theta \log p(x \mid \theta)\right] = \int p(x \mid \theta) \frac{\nabla_\theta p(x \mid \theta)}{p(x \mid \theta)}\,dx = \nabla_\theta \int p(x \mid \theta)\,dx = \nabla_\theta (1) = 0$$

**Định nghĩa Ma trận Thông tin Fisher (Fisher Information Matrix — FIM)** [S141]: FIM là ma trận hiệp phương sai của vector score (vì kỳ vọng score bằng $0$):
$$F(\theta) = \mathbb{E}_{x \sim p_\theta}\!\left[\nabla_\theta \log p(x \mid \theta)\,\nabla_\theta \log p(x \mid \theta)^T\right] \in \mathbb{R}^{d \times d}$$

**Tính chất 2 — Đẳng thức Bartlett (Tương đương với âm kỳ vọng Hessian)**:
Lấy đạo hàm bậc hai của $\log p(x \mid \theta)$:
$$\nabla_\theta^2 \log p(x \mid \theta) = \nabla_\theta \left(\frac{\nabla_\theta p(x \mid \theta)}{p(x \mid \theta)}\right) = \frac{\nabla_\theta^2 p(x \mid \theta)}{p(x \mid \theta)} - \frac{\nabla_\theta p(x \mid \theta)\,\nabla_\theta p(x \mid \theta)^T}{p(x \mid \theta)^2}$$
Lấy kỳ vọng theo $x \sim p_\theta$: số hạng đầu cho $\int \nabla_\theta^2 p(x \mid \theta)\,dx = \nabla_\theta^2 (1) = 0$, để lại đúng:
$$F(\theta) = \mathbb{E}_{x \sim p_\theta}\!\left[\nabla_\theta \log p(x \mid \theta)\,\nabla_\theta \log p(x \mid \theta)^T\right] = -\mathbb{E}_{x \sim p_\theta}\!\left[\nabla_\theta^2 \log p(x \mid \theta)\right]$$

Từ dạng tích ngoài $\mathbb{E}[s s^T]$, ta thấy ngay lập tức một hệ quả cực kỳ quan trọng: với mọi vector $v \in \mathbb{R}^d$, $v^T F(\theta) v = \mathbb{E}[(v^T s)^2] \ge 0$, nghĩa là **$F(\theta)$ luôn đối xứng nửa xác định dương ($F(\theta) \succeq 0$)**! (Trái ngược với Hessian của hàm mất mát trên dữ liệu thực nghiệm có thể bất định dấu ở điểm yên ngựa trong tối ưu hóa phi lồi).

### 6.2. Xấp xỉ Bậc hai Cục bộ của KL Divergence

Xét hàm $g(\theta') = D_{\text{KL}}(p_\theta \| p_{\theta'}) = \mathbb{E}_{x \sim p_\theta}[\log p(x \mid \theta) - \log p(x \mid \theta')]$ tại lân cận $\theta' = \theta + \delta$ với $\|\delta\|$ nhỏ. Khai triển Taylor bậc hai quanh $\theta' = \theta$:
1. **Số hạng bậc 0**: $g(\theta) = D_{\text{KL}}(p_\theta \| p_\theta) = 0$.
2. **Số hạng bậc 1 (Gradient)**:
   $$\left.\nabla_{\theta'} g(\theta')\right|_{\theta' = \theta} = -\mathbb{E}_{x \sim p_\theta}\!\left[\nabla_\theta \log p(x \mid \theta)\right] = 0$$
3. **Số hạng bậc 2 (Hessian)**:
   $$\left.\nabla_{\theta'}^2 g(\theta')\right|_{\theta' = \theta} = -\mathbb{E}_{x \sim p_\theta}\!\left[\nabla_\theta^2 \log p(x \mid \theta)\right] = F(\theta)$$

Ghép ba số hạng lại thu được **định lý hình học thông tin trung tâm** [S141]:
$$D_{\text{KL}}(p_\theta \| p_{\theta + \delta}) = \frac{1}{2}\,\delta^T F(\theta)\,\delta + O(\|\delta\|^3)$$

Về mặt hình học vi phân, $F(\theta)$ chính là **ten-xơ metric Riemannian (Fisher–Rao metric)** trên đa tạp thống kê các phân phối xác suất: nó đo "độ nhạy thực sự của phân phối $p_\theta$" khi ta dịch chuyển tham số một bước nhỏ $\delta$. Hơn nữa, ở bậc 2 cục bộ này, Forward KL và Reverse KL trùng nhau ($D_{\text{KL}}(p_{\theta+\delta} \| p_\theta) = \frac{1}{2}\delta^T F(\theta)\delta + O(\|\delta\|^3)$); sự bất đối xứng chỉ bắt đầu xuất hiện từ số hạng bậc 3 (skewness) trở đi!

#### Ví dụ số tổng hợp 5 (đã kiểm chứng Python): Kiểm tra Xấp xỉ Fisher–KL trên phân phối Bernoulli

Với $X \sim \text{Bernoulli}(\theta)$, $\log p(x \mid \theta) = x \ln \theta + (1 - x)\ln(1 - \theta)$, đạo hàm bậc hai $-\frac{d^2}{d\theta^2}\log p(x \mid \theta) = \frac{x}{\theta^2} + \frac{1 - x}{(1 - \theta)^2}$. Lấy kỳ vọng với $\mathbb{E}[X] = \theta$:
$$F(\theta) = \frac{\theta}{\theta^2} + \frac{1 - \theta}{(1 - \theta)^2} = \frac{1}{\theta(1 - \theta)}$$
Thay $\theta = 0.40$ và bước dịch nhỏ $\delta = 0.02$ (tức $\theta' = 0.42$):
- Giá trị thông tin Fisher: $F(0.40) = \frac{1}{0.40 \times 0.60} = \frac{1}{0.24} = 4.166667$.
- Xấp xỉ bậc hai Fisher: $\frac{1}{2} F(0.40)\,\delta^2 = 0.5 \times 4.166667 \times (0.02)^2 = 0.00083333\text{ nats}$.
- KL Divergence chính xác: $D_{\text{KL}}(\text{Bern}(0.40) \| \text{Bern}(0.42)) = 0.40 \ln\frac{0.40}{0.42} + 0.60 \ln\frac{0.60}{0.58} = 0.00082487\text{ nats}$.
- Sai số tương đối giữa xấp xỉ bậc hai và giá trị chính xác chỉ là **`1.027%`**! (Và chú ý: khi $\theta \to 0$ hoặc $\theta \to 1$, $F(\theta) \to \infty$ — một thay đổi tham số nhỏ gần biên xác suất gây ra bước nhảy KL khổng lồ).

### 6.3. Chặn dưới Cramér–Rao (Cramér–Rao Lower Bound — CRLB)

FIM đặt ra **giới hạn tốc độ thống kê cơ bản** cho độ chính xác của mọi bộ ước lượng không chệch (unbiased estimator). Với mọi ước lượng không chệch $\hat{\theta}(X)$ ($\mathbb{E}_\theta[\hat{\theta}(X)] = \theta$) dưới các điều kiện chính quy, ma trận hiệp phương sai của nó bị chặn dưới theo thứ tự nửa xác định dương Loewner [S141]:
$$\text{Cov}_\theta(\hat{\theta}) \succeq F(\theta)^{-1}$$
Với $n$ mẫu quan sát i.i.d. (nên $F_n(\theta) = n F_1(\theta)$) trong trường hợp 1 chiều:
$$\text{Var}_\theta(\hat{\theta}) \ge \frac{1}{n F_1(\theta)}$$

Ý nghĩa trực quan: khi $F(\theta)$ lớn (phân phối rất nhạy theo $\theta$, đường cong log-likelihood nhọn hẹp), dữ liệu chứa nhiều thông tin về $\theta$ nên phương sai ước lượng có thể rất nhỏ. Ngược lại, khi $F(\theta)$ gần $0$ (bề mặt likelihood phẳng lì), **không thuật toán thông minh nào có thể ước lượng $\theta$ chính xác mà không thu thập thêm mẫu**. Trong giới hạn mẫu lớn ($n \to \infty$), bộ ước lượng MLE đạt tiệm cận chính xác chặn dưới này: $\sqrt{n}(\hat{\theta}_{\text{MLE}} - \theta^*) \xrightarrow{d} \mathcal{N}(0, F_1(\theta^*)^{-1})$ (tính hiệu quả tiệm cận — asymptotic efficiency).

### 6.4. Natural Policy Gradient và Kết nối tới TRPO / PPO

Gradient ascent tiêu chuẩn $\theta_{t+1} = \theta_t + \eta \nabla_\theta J(\theta_t)$ giải bài toán tối ưu bậc nhất bên trong **hình cầu Euclid** theo không gian tham số:
$$\delta_{\text{Euclid}} = \arg\max_{\|\delta\|_2 \le \epsilon} \nabla_\theta J(\theta)^T \delta \propto \nabla_\theta J(\theta)$$

Vấn đề chí tử trong Học tăng cường (RL) và tối ưu hóa phân phối: **khoảng cách Euclid $\|\delta\|_2$ phụ thuộc tùy tiện vào cách tham số hóa!** Một bước nhảy $\|\delta\|_2 = 0.01$ có thể hầu như không đổi hành vi ở vùng này, nhưng lại phá hủy hoàn toàn chính sách $\pi_\theta$ ở vùng khác (ví dụ khi logit đã rất lớn hoặc phương sai Gaussian nhỏ — nơi $F(\theta)$ cực lớn), dẫn tới sụp đổ hiệu năng (policy collapse) không thể phục hồi vì dữ liệu tương lai lại được sinh ra từ chính sách hỏng đó.

**Natural Gradient (Amari)** thay ràng buộc cầu Euclid bằng **miền tin cậy theo khoảng cách phân phối KL Divergence** $D_{\text{KL}}(\pi_\theta \| \pi_{\theta + \delta}) \approx \frac{1}{2}\delta^T F(\theta)\delta \le \epsilon$ (áp dụng điều kiện KKT từ [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]]):
$$\max_{\delta} \; \nabla_\theta J(\theta)^T \delta \qquad \text{s.t.} \qquad \frac{1}{2}\delta^T F(\theta)\delta \le \epsilon \implies \delta_{\text{nat}} = \sqrt{\frac{2\epsilon}{g^T F(\theta)^{-1} g}}\; F(\theta)^{-1} g$$
trong đó $g = \nabla_\theta J(\theta)$ và $\tilde{\nabla}_\theta J(\theta) = F(\theta)^{-1} g$ gọi là **Natural Gradient**, bất biến cục bộ dưới các phép đổi tham số hóa trơn!

Ba bước tiến hóa thực dụng từ phương trình này đến các thuật toán RL/Post-Training hiện đại (xem [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]] và [[214 - Reinforcement Learning and Post-Training AI Algorithms]]):
1. **TRPO (Trust Region Policy Optimization)**: Giải gần đúng $F(\theta)^{-1} g$ mà không bao giờ cần lưu ma trận $F \in \mathbb{R}^{d \times d}$ ($O(d^2)$ bộ nhớ bất khả thi cho mạng lớn) bằng thuật toán **Conjugate Gradient (CG)** chỉ sử dụng tích ma trận–vector **Fisher–Vector Product** $v \mapsto F(\theta) v$ tính bằng 2 lượt autodiff, kèm line search kiểm tra KL thực tế.
2. **K-FAC (Kronecker-Factored Approximate Curvature)**: Xấp xỉ các khối đường chéo của $F(\theta)$ cho từng lớp mạng dưới dạng tích Kronecker $A \otimes G$, cho phép nghịch đảo nhanh $(A \otimes G)^{-1} = A^{-1} \otimes G^{-1}$.
3. **PPO (Proximal Policy Optimization) & GRPO**: Thay phép nghịch đảo $F(\theta)^{-1}$ đắt đỏ bằng cơ chế cắt tỷ số xác suất (clipped surrogate objective) và/hoặc phạt Reverse KL trực tiếp $D_{\text{KL}}(\pi_\theta \| \pi_{\text{ref}})$ để xấp xỉ hiệu ứng miền tin cậy với chi phí chỉ ngang SGD/AdamW.

---

## 7. Giả định Ẩn, Chế độ Thất bại và Đánh đổi Kỹ thuật

| Chủ đề | Giả định cốt lõi | Chế độ thất bại ngoài thực tế | Cách phòng thủ kỹ sư |
|---|---|---|---|
| KL Divergence | Hỗ trợ $Q$ phải bao trùm hỗ trợ $P$ ($p_i > 0 \implies q_i > 0$) | KL nổ thành $+\infty$ hoặc `NaN` khi mẫu $x \sim P$ rơi vào vùng $Q(x) = 0$; nhầm chiều Forward/Reverse KL làm sai mục tiêu distillation hoặc RLHF | Kiểm tra rõ chiều phân phối kỳ vọng; dùng Laplace smoothing / temperature scaling hoặc Jensen–Shannon divergence khi hỗ trợ không khớp |
| Softmax / LSE | Chạy phép tính trong FP16/BF16 khi logits chưa chuẩn hóa | `exp(z)` tràn thành `inf` ngay tại `z > 11.09` trong FP16; tính `log(softmax(z))` sinh `log(0) = -inf` | Luôn dịch chuyển $z - \max(z)$ bằng `logsumexp` / `log_softmax`; tích lũy tổng và chuẩn hóa ở FP32 (upcast accumulation) |
| Mutual Information | Đủ mẫu để ước lượng mật độ đồng thời $P_{XY}$ | Histogram MI trên mẫu nhỏ tạo tín hiệu ảo (upward bias) cực lớn ngay cả khi $X \perp Y$ | Đối chiếu bằng permutation baseline; dùng KSG estimator hoặc variational bound thay cho histogram thô trong chiều cao |
| Empirical Fisher vs. True Fisher | Phân biệt kỳ vọng lấy theo mô hình $p_\theta$ với trung bình trên tập nhãn thực nghiệm $P_{\text{data}}$ | Dùng **Empirical Fisher** $\frac{1}{N}\sum \nabla \log p(y_i|x_i;\theta)\nabla \log p(y_i|x_i;\theta)^T$ có thể sai lệch mạnh khỏi Hessian KL khi mô hình chưa khớp $P_{\text{data}}$ | Hiểu rõ giới hạn của Empirical Fisher; trong TRPO/K-FAC lấy mẫu $y$ từ chính mô hình $p_\theta$ (hoặc tính kỳ vọng giải tích trên lớp phân loại) để thu đúng True Fisher |

---

## 8. Thang Năng lực L0–L4

| Cấp độ | Năng lực mục tiêu | Dấu hiệu lỗ hổng cần học lại |
|---|---|---|
| **L0** | Tính tay chính xác $H(P)$, $H(P, Q)$, $D_{\text{KL}}(P \| Q)$ theo cả nats và bits; phân biệt entropy với phương sai | Gọi KL Divergence là "khoảng cách đối xứng"; không đổi được nats sang bits |
| **L1** | Chứng minh $H(P, Q) = H(P) + D_{\text{KL}}(P \| Q)$ và Bất đẳng thức Gibbs; cài đặt ổn định `logsumexp` và `log_softmax` không overflow/underflow | Cài softmax ngây thơ `exp(z)/sum(exp(z))` bị `NaN` ở logits lớn hoặc FP16; viết `log(softmax(z))` trong hàm loss |
| **L2** | Giải thích thấu đáo Forward KL (mode-covering) vs. Reverse KL (mode-seeking) và liên hệ với SFT vs. RLHF/VI; phân biệt MI với tương quan Pearson | Dùng tương quan Pearson để loại bỏ đặc trưng phi tuyến; chọn sai chiều KL trong bài toán distillation hoặc variational inference |
| **L3** | Chứng minh đẳng thức Bartlett cho FIM, khai triển bậc hai $D_{\text{KL}}(p_\theta \| p_{\theta+\delta}) \approx \frac{1}{2}\delta^T F(\theta)\delta$, phát biểu CRLB và suy ra Natural Gradient | Nhầm Empirical Fisher với True Fisher; không giải thích được vì sao gradient Euclid thiếu bất biến tham số hóa |
| **L4** | Thiết kế xấp xỉ độ cong bậc hai khả mở (Fisher–Vector Product + CG, K-FAC, Online Safe Softmax) và phân tích giới hạn thông tin (DPI, CRLB) của hệ thống RL/LLM | Vật chất hóa ma trận Fisher $O(d^2)$ cho mạng lớn; lạm dụng biến đổi hậu xử lý với kỳ vọng "tạo thêm thông tin" vi phạm DPI |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp Entropy nhị phân, bất đối xứng KL và khoảng cách đối xứng JS.*

```mermaid
flowchart LR
    Z["Logits z"] --> LSE["Shift by c = max(z)"]
    LSE --> SM["Stable log_softmax"]
    SM --> CE["Cross-Entropy = H(P) + KL(P||Q)"]
    CE --> JS["Symmetric JS Bounded [0, ln 2]"]
```

![Hình tổng hợp Entropy nhị phân, bất đối xứng KL và khoảng cách đối xứng JS.](../assets/figures/10_infotheory_entropy_kl_js.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`logsumexp-kl`)](../docs/visual-lab/index.html#sim=logsumexp-kl)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 9. Tự Kiểm tra (Learner Self-Checks)

1. **Tương đương MLE và Forward KL**: Giả sử bạn có tập dữ liệu i.i.d. $\{x_1, \dots, x_n\}$ với phân phối thực nghiệm $\hat{P}(x) = \frac{1}{n}\sum_{i=1}^n \mathbf{1}\{x = x_i\}$. Hãy chứng minh rằng cực đại hóa log-likelihood $\frac{1}{n}\sum_{i=1}^n \log Q_\theta(x_i)$ hoàn toàn tương đương với cực tiểu hóa $D_{\text{KL}}(\hat{P} \| Q_\theta)$.
2. **Định luật dấu của Reverse KL trong RLHF**: Nếu ta vô tình đảo chiều hình phạt KL trong PPO thành Forward KL $D_{\text{KL}}(\pi_{\text{ref}} \| \pi_\theta)$, hai hậu quả kỹ thuật nào sẽ xảy ra (một về mặt **tính toán lấy mẫu** và một về mặt **hành vi phân phối** của chính sách $\pi_\theta$)?
3. **Ổn định số học ở miền âm sâu**: Cho vector logits $z = (-1000.0, -1001.0, -999.0)$ trên FP64. Chuyện gì xảy ra nếu tính `exp(z)` trực tiếp rồi chia tổng? Trick LSE dịch chuyển bằng $m = \max(z) = -999.0$ giải quyết bài toán này ra sao và cho kết quả `softmax(z)` bằng bao nhiêu?
4. **Data Processing Inequality**: Một đồng nghiệp đề xuất áp dụng mạng autoencoder nén dữ liệu thị trường $Y \in \mathbb{R}^{100}$ xuống $Z \in \mathbb{R}^{8}$ (không nhìn vào nhãn lợi suất tương lai $X$), rồi tuyên bố $Z$ "chứa nhiều thông tin về $X$ hơn $Y$". Hãy bác bỏ tuyên bố này bằng DPI, đồng thời giải thích trong trường hợp nào $Z$ vẫn có thể giúp mô hình dự báo đạt lỗi test tốt hơn $Y$ (gợi ý: liên hệ Bias–Variance ở [[204 - Applied Statistics Multiple Testing and ML Theory]]!).
5. **Hình học Fisher của phân phối Gaussian**: Tính ma trận thông tin Fisher $2 \times 2$ của phân phối chuẩn $\mathcal{N}(\mu, \sigma^2)$ theo tham số $\theta = (\mu, \sigma)$ và giải thích vì sao bước cập nhật tự nhiên của $\mu$ phải tỷ lệ với $\sigma^2$ chứ không độc lập với $\sigma$.

---

## 10. Từ khóa Tra cứu (Search Keywords) và Liên kết Tiếp theo

- **Search Keywords**: `Shannon entropy source coding theorem Kraft inequality`, `Gibbs inequality Kullback-Leibler divergence proof`, `forward KL mode covering vs reverse KL mode seeking RLHF`, `log-sum-exp numerical stability FP16 BF16 online safe softmax`, `mutual information data processing inequality nonlinear dependence`, `Bartlett identity Fisher information matrix Riemannian metric`, `Cramer-Rao lower bound asymptotic efficiency MLE`, `natural policy gradient TRPO Fisher-vector product K-FAC`.
- **Lộ trình kế tiếp**:
  - Đọc [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]] (Pillar 5) để nắm KKT, QP và các bộ tối ưu hóa hiện đại (AdamW, L-BFGS, Muon).
  - Đọc [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]] và [[214 - Reinforcement Learning and Post-Training AI Algorithms]] để thấy Reverse KL và Fisher Trust Region vận hành bên trong PPO, DPO, GRPO.
  - Ôn lại nền tảng xác suất/thống kê tại [[203 - Discrete Probability First-Step Analysis and Martingales]] và [[204 - Applied Statistics Multiple Testing and ML Theory]].
  - Thực hành cài đặt và câu hỏi kiểm tra tại [[252 - Math Quant Distributed and Inference Practice Problems]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], và [[253 - Master Zero-Library and Systems Project Briefs]].
