---
title: 214 - Reinforcement Learning and Post-Training AI Algorithms
tags: [ai/post-training, reinforcement-learning, ppo, grpo, dpo, rlvr, offline-rl, scaling-laws]
aliases: [RL and Post-Training AI Algorithms, Group D Quant and AI Algorithms]
created: 2026-12-17
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Học Tăng cường và Thuật toán Hậu huấn luyện AI (Reinforcement Learning & Post-Training — Group D)

## Tiên quyết, cầu nối hệ thống và phạm vi nguồn

- **Tiên quyết & Cầu nối:** Đọc [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Blueprint Hub]], lý thuyết thông tin và phân kỳ KL ([[205 - Information Theory Entropy KL Divergence and Fisher Information|205]]), tối ưu hóa phi lồi ([[206 - Convex and Non-Convex Optimization for Finance and Deep Learning|206]]), lý thuyết điều khiển tối ưu và RL căn bản ([[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory|207]]), cùng hai bài kiến trúc phần cứng/hệ thống AI tương ứng: [[231 - GPU Architecture Roofline Physics and LLM Memory Math|231 - GPU Roofline & LLM Memory Math]] và [[236 - Post-Training RL Systems Architecture and Compute Economics|236 - Post-Training RL Systems Architecture]].
- **Nguồn đã đăng ký tại [[140 - Verified Source Register|140]]:** Generalized Advantage Estimation (GAE) [S149]; Proximal Policy Optimization (PPO) [S150]; Direct Preference Optimization (DPO) [S151]; Group Relative Policy Optimization (GRPO trong DeepSeekMath) [S152]; Học tăng cường với phần thưởng kiểm chứng được (RLVR trong DeepSeek-R1) [S153]; REINFORCE Leave-One-Out (RLOO) [S154]; Luật tỷ lệ tối ưu tính toán Chinchilla [S162]; Conservative Q-Learning (CQL) [S163]; Implicit Q-Learning (IQL) [S164]. Các khái niệm nền tảng bổ trợ như LinUCB, Thompson Sampling, Bradley–Terry, Distributional/CVaR-RL và MCTS+PRM được trình bày như tổng hợp học thuật chuẩn ngành, tách biệt với trích dẫn trực tiếp.
- **Lưu ý bằng chứng:** Mọi ví dụ số học dưới đây là **dữ liệu tổng hợp (synthetic)** đã kiểm chứng bằng Python để minh họa định lượng công thức toán học (LinUCB, GRPO vs RLOO, DPO gradient weight, Chinchilla FLOPs), không phải benchmark huấn luyện thực nghiệm.

---

## 1. Contextual Bandits: LinUCB và Thompson Sampling cho Định tuyến Thực thi & Model Routing

Khi hành động tại bước $t$ mang lại phần thưởng phụ thuộc ngữ cảnh $x_{t,a} \in \mathbb{R}^d$ nhưng **không làm thay đổi trạng thái tương lai dài hạn** (hoặc động lực học chuyển trạng thái yếu), bài toán quy về **Contextual Bandits** — lựa chọn tối ưu cho hai bài toán thực chiến:
- **Fintech / HFT:** Định tuyến lệnh con (Smart Order Routing) qua nhiều sàn / dark pool dựa trên ngữ cảnh spread, độ sâu sổ lệnh và biến động hiện hành.
- **AI Systems:** Định tuyến truy vấn (LLM routing) giữa mô hình nhỏ chi phí thấp và mô hình lý luận lớn dựa trên đặc trưng độ khó của prompt.

### 1.1. LinUCB (Linear Upper Confidence Bound)

Giả sử phần thưởng kỳ vọng của cánh tay (arm) $a$ tuyến tính theo vector ngữ cảnh: $\mathbb{E}[r_t \mid x_{t,a}] = x_{t,a}^T \theta_a^*$. Với ma trận hiệp phương sai đặc trưng đã điều chuẩn Ridge $A_a = I_d + \sum_{\tau \in \mathcal{T}_a} x_{\tau,a} x_{\tau,a}^T$ và vector tổng thưởng có trọng số $b_a = \sum_{\tau \in \mathcal{T}_a} r_\tau x_{\tau,a}$, ước lượng Ridge dạng đóng và cận trên tin cậy (confidence ellipsoid) là:

$$\hat{\theta}_a = A_a^{-1} b_a, \qquad p_{t,a} = \underbrace{x_{t,a}^T \hat{\theta}_a}_{\text{khai thác (exploitation)}} + \underbrace{\alpha \sqrt{x_{t,a}^T A_a^{-1} x_{t,a}}}_{\text{thăm dò (exploration bonus)}}$$

Thuật toán chọn $a_t = \arg\max_a p_{t,a}$. Thay vì nghịch đảo lại $A_a$ mất $O(d^3)$ sau mỗi quan sát, hệ thống trực tuyến cập nhật trực tiếp $A_a^{-1}$ trong **$O(d^2)$** bằng công thức hạng-1 Sherman–Morrison:

$$(A_a + x x^T)^{-1} = A_a^{-1} - \frac{A_a^{-1} x x^T A_a^{-1}}{1 + x^T A_a^{-1} x}$$

#### Ví dụ tính toán LinUCB 2D tổng hợp (Python-verified)

Giả sử với một cánh tay $a$, $A_a = \begin{bmatrix} 2.0 & 0.0 \\ 0.0 & 1.0 \end{bmatrix}$, $b_a = \begin{bmatrix} 1.0 \\ 0.5 \end{bmatrix}$, ngữ cảnh mới $x = \begin{bmatrix} 1.0 \\ 1.0 \end{bmatrix}$ và hệ số thăm dò $\alpha = 1.0$:
- $A_a^{-1} = \operatorname{diag}(0.5, 1.0) \implies \hat{\theta}_a = [0.5,\ 0.5]^T$.
- Điểm khai thác trung bình: $x^T \hat{\theta}_a = 0.5(1.0) + 0.5(1.0) = \mathbf{1.0000}$.
- Độ bất định theo hướng $x$: $x^T A_a^{-1} x = 0.5 + 1.0 = 1.5 \implies \text{bonus} = 1.0 \times \sqrt{1.5} = \mathbf{1.224745}$.
- Tổng điểm LinUCB: $p_{t,a} = 1.0000 + 1.224745 = \mathbf{2.224745}$. (Trục thứ 2 ít dữ liệu hơn nên đóng góp phương sai $1.0$ gấp đôi trục thứ 1 là $0.5$.)

### 1.2. Thompson Sampling (Lấy mẫu Hậu nghiệm Bayes)

Thay vì tính cận trên tất định, Linear Thompson Sampling duy trì phân phối hậu nghiệm $\theta_a \sim \mathcal{N}(\hat{\theta}_a, v^2 A_a^{-1})$, rút một mẫu ngẫu nhiên $\tilde{\theta}_a$ cho từng cánh tay ở bước $t$ và chọn $a_t = \arg\max_a x_{t,a}^T \tilde{\theta}_a$.

- **Ưu thế vận hành của Thompson Sampling trước LinUCB:** Khi phản hồi đến trễ (delayed feedback — ví dụ đo độ trượt giá 30 giây sau khi gửi lệnh, hoặc gom batch hàng nghìn truy vấn LLM song song), LinUCB tất định sẽ gửi **100% lưu lượng** trong suốt cửa sổ trễ vào cùng một cánh tay, còn tính ngẫu nhiên nội tại của Thompson Sampling tự động phân tán thăm dò một cách tự nhiên mà không cần heuristic khóa cánh tay.

---

## 2. Học Tăng cường Trực tuyến (Online RL): PPO+GAE, GRPO, RLOO và CVaR-RL

### 2.1. Generalized Advantage Estimation (GAE) và Proximal Policy Optimization (PPO)

Với sai số khác biệt thời gian (TD residual) $\delta_t = r_t + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$, **GAE** kết hợp trọng số hàm mũ các ước lượng lợi thế đa bước để điều chỉnh trực tiếp sự đánh đổi thiên lệch – phương sai (bias–variance trade-off) [S149]:

$$\hat{A}_t^{\text{GAE}(\gamma, \lambda)} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}$$

- $\lambda = 0$: $\hat{A}_t = \delta_t$ — phương sai thấp nhưng thiên lệch cao nếu mạng giá trị $V_\phi$ chưa chính xác.
- $\lambda = 1$: ước lượng Monte Carlo không chệch (khi $V_\phi$ chỉ là baseline) nhưng phương sai rất lớn trên quỹ đạo dài [S149].

Để cập nhật chính sách $\pi_\theta$ mà không cần giải hệ tích vector–Fisher đắt đỏ như TRPO, **PPO** sử dụng tỷ số xác suất tầm quan trọng $r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}$ trong hàm mục tiêu đại diện bị cắt (clipped surrogate objective) [S150]:

$$L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta)\hat{A}_t,\ \operatorname{clip}\left(r_t(\theta), 1 - \epsilon, 1 + \epsilon\right) \hat{A}_t \right) \right]$$

Cơ chế chặn bất đối xứng rất tinh tế: nếu $\hat{A}_t > 0$ (hành động tốt hơn kỳ vọng), $L^{\text{CLIP}}$ cắt trần lợi ích khi $r_t(\theta) > 1 + \epsilon$ để ngăn cập nhật quá mạnh; nhưng nếu $r_t(\theta)$ trượt quá thấp, nó *không* bị cắt nhằm kéo xác suất quay lại vùng tốt. Ngược lại khi $\hat{A}_t < 0$, trần cắt chặn $r_t(\theta)$ giảm dưới $1 - \epsilon$ [S150].

**Chi phí hệ thống của PPO trong hậu huấn luyện LLM:** PPO chuẩn yêu cầu đồng thời **4 mô hình cỡ lớn** trên cụm GPU: Policy $\pi_\theta$ (huấn luyện), Reference $\pi_{\text{ref}}$ (đóng băng), Reward Model $r_\psi$ (đóng băng) và **Critic/Value Model $V_\phi$** (huấn luyện — thường có kích thước ngang Policy!). Riêng Critic chiếm gần một nửa tổng bộ nhớ trọng số + trạng thái optimizer AdamW (xem phân tích ngân sách HBM tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math|231]] và kiến trúc phân tán tại [[236 - Post-Training RL Systems Architecture and Compute Economics|236]]).

### 2.2. GRPO (Group Relative Policy Optimization) và RLOO (REINFORCE Leave-One-Out)

Trong bài toán sinh chuỗi LLM nơi phần thưởng thường chỉ có ở cuối câu trả lời (outcome reward), việc huấn luyện một mạng Critic dự đoán giá trị từng token vừa tốn gấp đôi bộ nhớ vừa khó khớp chính xác. Hai phương pháp **Critic-Free** khắc phục bằng cách lấy mẫu một nhóm $G$ câu trả lời độc lập $\{o_1, \dots, o_G\} \sim \pi_{\theta_{\text{old}}}(\cdot \mid q)$ cho cùng một prompt $q$ với vector phần thưởng $\mathbf{r} = (r_1, \dots, r_G)$:

1. **GRPO (DeepSeekMath / DeepSeek-R1) [S152][S153]:**
   Loại bỏ hoàn toàn mạng Critic và tính lợi thế tương đối chuẩn hóa trong nhóm (áp dụng đồng nhất cho mọi token của chuỗi $o_i$):
   $$\hat{A}_i^{\text{GRPO}} = \frac{r_i - \operatorname{mean}(\mathbf{r})}{\operatorname{std}(\mathbf{r}) + \epsilon}$$
   Đồng thời thay vì cộng hình phạt KL vào phần thưởng từng token rồi truyền qua GAE như PPO, GRPO thêm trực tiếp ước lượng không âm, không chệch của phân kỳ KL $D_{\text{KL}}(\pi_\theta \| \pi_{\text{ref}}) = \frac{\pi_{\text{ref}}(o_{i,t}|q,o_{i,<t})}{\pi_\theta(o_{i,t}|q,o_{i,<t})} - \ln \frac{\pi_{\text{ref}}(o_{i,t}|q,o_{i,<t})}{\pi_\theta(o_{i,t}|q,o_{i,<t})} - 1$ vào hàm mục tiêu [S152].
2. **RLOO (REINFORCE Leave-One-Out) [S154]:**
   Sử dụng đường cơ sở loại trừ chính mình (leave-one-out baseline) để giảm phương sai mà **giữ nguyên tính không chệch của ước lượng policy gradient** và **không chia cho độ lệch chuẩn nhóm**:
   $$b_i = \frac{1}{G - 1} \sum_{j \neq i} r_j \implies \hat{A}_i^{\text{RLOO}} = r_i - b_i = \frac{G}{G - 1}\left(r_i - \bar{r}\right)$$

#### Ví dụ so sánh GRPO vs RLOO trên nhóm $G = 4$ (Python-verified, synthetic)

- **Nhóm cân bằng** $\mathbf{r}_1 = [1.0, 0.0, 1.0, 0.0]$ ($\bar{r} = 0.5000$, $\sigma_{\text{pop}} = 0.500000$, $\sigma_{\text{sample}} = 0.577350$):
  - **GRPO** (dùng độ lệch chuẩn tổng thể $\text{ddof}=0$, bỏ qua $\epsilon$ nhỏ): $[+1.0,\ -1.0,\ +1.0,\ -1.0]$ (nếu dùng $\text{ddof}=1$: $[+0.866025,\ -0.866025,\ +0.866025,\ -0.866025]$).
  - **RLOO:** $[+0.666667,\ -0.666667,\ +0.666667,\ -0.666667]$.
- **Nhóm mất cân bằng (bài toán khó, chỉ 1/4 mẫu đúng)** $\mathbf{r}_2 = [1.0, 0.0, 0.0, 0.0]$ ($\bar{r} = 0.2500$, $\sigma_{\text{pop}} = 0.433013$, $\sigma_{\text{sample}} = 0.500000$):
  - **GRPO ($\text{ddof}=0$):** $[+1.732051,\ -0.577350,\ -0.577350,\ -0.577350]$ (với $\text{ddof}=1$: $[+1.5,\ -0.5,\ -0.5,\ -0.5]$).
  - **RLOO:** $[+1.000000,\ -0.333333,\ -0.333333,\ -0.333333]$.

**Hệ quả lý thuyết cực kỳ quan trọng khi phỏng vấn:**
- Khi cả nhóm đều đúng ($[1, 1, 1, 1]$) hoặc đều sai ($[0, 0, 0, 0]$), cả GRPO lẫn RLOO đều cho $\hat{A}_i = 0$ → **lãng phí 100% compute rollout** nếu không có chiến lược lọc độ khó động (dynamic sampling).
- Phép chia cho $\operatorname{std}(\mathbf{r})$ trong GRPO gây ra **thiên lệch trọng số theo độ khó (difficulty bias)**: các prompt rất dễ ($p \approx 0.9$) hoặc rất khó ($p \approx 0.1$) có phương sai nhị phân $p(1-p)$ nhỏ hơn nhiều so với prompt trung bình ($p = 0.5$), nên phép chia $\frac{1}{\sqrt{p(1-p)}}$ phóng đại trọng số gradient của nhóm cực dễ/cực khó! RLOO tránh hoàn toàn độ méo này [S154].

### 2.3. Distributional RL và CVaR-RL (Học Tăng cường Nhạy Rủi ro Đuôi)

RL chuẩn cực đại hóa kỳ vọng trung hòa rủi ro $\mathbb{E}[Z^\pi(s, a)]$, điều này có thể dẫn đến chính sách tối ưu hóa trung bình bằng cách chấp nhận xác suất nhỏ cháy tài khoản (tương tự bẫy rủi ro trong tài chính ở [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing|213]]).

- **Distributional RL** học toàn bộ phân phối lợi tức ngẫu nhiên $Z^\pi(s, a)$ thông qua phương trình Bellman phân phối $Z(s, a) \stackrel{D}{=} R(s, a) + \gamma Z(s', a')$, thường biểu diễn bằng $K$ phân vị (Quantile Regression DQN / Implicit Quantile Networks) tối ưu hóa hàm mất mát pinball/Huber quantile.
- **CVaR-RL** thay toán tử kỳ vọng bằng mục tiêu **Expected Shortfall ở đuôi dưới $\alpha$** ($\operatorname{CVaR}_\alpha(Z^\pi) = \frac{1}{\alpha}\int_0^\alpha F_Z^{-1}(\tau)\,d\tau$): chính sách chỉ ra quyết định dựa trên trung bình của $\alpha\%$ kịch bản tệ nhất. Ứng dụng trực tiếp vào phòng hộ phái sinh (deep hedging), thực thi lệnh tránh trượt giá đuôi và kiểm soát an toàn hệ thống.

---

## 3. Học Tăng cường Ngoại tuyến (Offline RL): CQL và IQL

Trong tài chính định lượng và vận hành hệ thống sản xuất, **thử-và-sai trực tuyến (online exploration) cực kỳ đắt đỏ hoặc bị cấm** vì mỗi hành động thử nghiệm sai có thể gây lỗ tiền thật hoặc hỏng SLA. **Offline RL** học chính sách tối ưu $\pi$ hoàn toàn từ một tập dữ liệu tĩnh $\mathcal{D}$ do chính sách hành vi cũ $\pi_\beta$ thu thập.

**Nguyên nhân thất bại cốt lõi của Q-learning chuẩn trên dữ liệu tĩnh (Extrapolation Error / Distributional Shift):**
Trong cập nhật Bellman $\mathcal{T} Q(s, a) = r + \gamma \max_{a'} Q(s', a')$, toán tử $\max_{a'}$ chủ động săn tìm những hành động **ngoài phân phối dữ liệu (Out-of-Distribution — OOD actions)** nơi mạng nơ-ron $Q_\theta(s', a')$ tình cờ ước lượng quá cao do sai số xấp xỉ. Khi triển khai thật, chính sách lại chạy theo đúng những hành động ảo tưởng đó và sụp đổ!

| Thuật toán | Cơ chế ngăn chặn lỗi ngoại suy OOD | Hàm mục tiêu cốt lõi | Điểm mạnh & Đánh đổi |
| :--- | :--- | :--- | :--- |
| **CQL** (Conservative Q-Learning) [S163] | Thêm hình phạt bảo thủ đẩy **giảm** giá trị $Q$ trên phân phối hành động do chính sách hiện tại chọn (đặc biệt hành động OOD) và đẩy **tăng** $Q$ trên hành động có mặt trong tập dữ liệu $\mathcal{D}$. | $\min_Q \ \alpha \left( \mathbb{E}_{s \sim \mathcal{D}, a \sim \mu}[Q(s, a)] - \mathbb{E}_{(s, a) \sim \mathcal{D}}[Q(s, a)] \right) + \frac{1}{2}\mathbb{E}[(Q - \hat{\mathcal{B}}^\pi Q)^2]$ | Được chứng minh toán học tạo **cận dưới bảo thủ** cho giá trị thật $V^\pi$ [S163]; nhưng nhạy với hệ số bảo thủ $\alpha$ — $\alpha$ quá lớn làm chính sách quá rụt rè, chỉ bắt chước $\pi_\beta$. |
| **IQL** (Implicit Q-Learning) [S164] | **Tuyệt đối không bao giờ truy vấn $Q(s', a')$ tại hành động OOD!** Khớp hàm giá trị trạng thái $V_\psi(s)$ bằng hồi quy **kỳ vọng phân vị trên (upper-expectile regression)** $\tau \in (0.5, 1)$ chỉ trên các cặp $(s, a) \in \mathcal{D}$. | $L_V(\psi) = \mathbb{E}_{(s, a) \sim \mathcal{D}} \left[ L_2^\tau(Q_{\hat{\theta}}(s, a) - V_\psi(s)) \right]$ với $L_2^\tau(u) = |\tau - \mathbb{1}(u < 0)| u^2$; sau đó cập nhật $Q_\theta(s, a)$ hướng về $r + \gamma V_\psi(s')$ và trích chính sách bằng Advantage-Weighted Regression (AWR) $\exp(\beta(Q - V))$. | Ổn định số học vượt trội, tách rời hoàn toàn bước học giá trị với bước trích chính sách [S164]; phù hợp mạnh cho bài toán kết hợp nhiều quỹ đạo lịch sử hỗn hợp (trajectory stitching). |

---

## 4. Tìm kiếm Thời gian Suy luận: MCTS + Process Reward Models (PRM)

Thay vì chỉ tăng tham số khi huấn luyện, **test-time compute scaling** đầu tư FLOPs ở pha suy luận để tìm kiếm đường lý luận tốt nhất:

- **Outcome Reward Model (ORM) vs Process Reward Model (PRM):** ORM chỉ chấm điểm câu trả lời cuối cùng nên không biết bước lý luận thứ 3 trong chuỗi 10 bước đã sai phép đại số (credit assignment kém). PRM chấm xác suất đúng cho **từng bước trung gian** $s_t$, cho phép cắt tỉa sớm (early pruning) các nhánh sai.
- **Monte Carlo Tree Search (MCTS) kết hợp PRM:** Tại mỗi nút trạng thái lý luận $s$, mở rộng các bước suy luận ứng viên bằng công thức PUCT:
  $$a^* = \arg\max_a \left( Q(s, a) + c_{\text{puct}} P(a \mid s) \frac{\sqrt{N(s)}}{1 + N(s, a)} \right)$$
  trong đó điểm PRM đóng vai trò hàm lượng giá lá (hoặc kết hợp rollout), cập nhật ngược (backpropagate) lên giá trị trung bình $Q(s, a)$.
- **Đánh đổi vận hành:** MCTS+PRM yêu cầu dữ liệu gán nhãn từng bước đắt đỏ (hoặc gán nhãn tự động bằng Monte Carlo rollout hoàn tất) và dễ bị **PRM reward hacking** nếu chính sách tìm ra các chuỗi câu từ đánh lừa bộ chấm điểm trung gian — động lực chính thúc đẩy làn sóng RLVR với bộ kiểm chứng tất định ở mục 5.2 [S153].

---

## 5. Hậu huấn luyện AI: Bradley–Terry, DPO, RLVR và Luật Tỷ lệ (Scaling Laws)

### 5.1. Dẫn xuất DPO (Direct Preference Optimization) từ Bradley–Terry và Phân kỳ KL

Xuất phát từ bài toán RLHF chuẩn với mô hình phần thưởng $r(x, y)$ và ràng buộc phân kỳ KL so với mô hình tham chiếu $\pi_{\text{ref}}$ [S151]:

$$\max_{\pi} \ \mathbb{E}_{x \sim \mathcal{D},\ y \sim \pi(\cdot \mid x)} \left[ r(x, y) \right] - \beta \, D_{\text{KL}}\left(\pi(\cdot \mid x) \,\|\, \pi_{\text{ref}}(\cdot \mid x)\right)$$

Viết lại hàm mục tiêu theo phân kỳ KL về một phân phối chuẩn hóa (xem nền tảng biến phân tại [[205 - Information Theory Entropy KL Divergence and Fisher Information|205]]), nghiệm tối ưu dạng đóng duy nhất là **chính sách Gibbs (Boltzmann)** [S151]:

$$\pi^*(y \mid x) = \frac{1}{Z(x)} \pi_{\text{ref}}(y \mid x) \exp\left( \frac{1}{\beta} r(x, y) \right), \qquad Z(x) = \sum_{y} \pi_{\text{ref}}(y \mid x) \exp\left( \frac{1}{\beta} r(x, y) \right)$$

Lấy logarit hai vế để giải ngược ra **hàm thưởng ẩn (implicit reward)** của chính sách tối ưu:

$$r(x, y) = \beta \ln \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \ln Z(x)$$

Bây giờ thay biểu thức $r(x, y)$ vào **mô hình sở thích theo cặp Bradley–Terry** $P(y_w \succ y_l \mid x) = \sigma\left(r(x, y_w) - r(x, y_l)\right)$ (với $y_w$ là câu thắng, $y_l$ là câu thua và $\sigma(z) = \frac{1}{1 + e^{-z}}$). Điều kỳ diệu xảy ra: **hàm phân hoạch bất khả tính $\beta \ln Z(x)$ chỉ phụ thuộc $x$ nên triệt tiêu hoàn toàn trong hiệu $r(x, y_w) - r(x, y_l)$!** Đặt $\Delta_\theta(x, y_w, y_l) = \ln \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \ln \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}$, ta thu được **hàm mất mát DPO** tối ưu trực tiếp trên dữ liệu cặp mà không cần Reward Model hay vòng lặp RL trực tuyến [S151]:

$$\mathcal{L}_{\text{DPO}}(\pi_\theta; \pi_{\text{ref}}) = -\mathbb{E}_{(x, y_w, y_l)} \left[ \ln \sigma\left( \beta \, \Delta_\theta(x, y_w, y_l) \right) \right]$$

Đạo hàm của $\mathcal{L}_{\text{DPO}}$ theo $\theta$ mang ý nghĩa trực quan sâu sắc [S151]:

$$\nabla_\theta \mathcal{L}_{\text{DPO}} = -\beta \, \mathbb{E}\Big[ \underbrace{\sigma\left(-\beta \, \Delta_\theta\right)}_{\text{trọng số sửa sai}} \left( \nabla_\theta \ln \pi_\theta(y_w \mid x) - \nabla_\theta \ln \pi_\theta(y_l \mid x) \right) \Big]$$

Khi mô hình hiện tại **xếp hạng sai** ($\Delta_\theta < 0$), trọng số $\sigma(-\beta \Delta_\theta)$ tiến gần $1$, đẩy mạnh cập nhật tăng xác suất $y_w$ và giảm $y_l$; khi đã xếp hạng đúng với biên rộng ($\Delta_\theta \gg 0$), trọng số tắt nhanh về $0$.

#### Ví dụ tính toán DPO Loss & Trọng số Gradient tổng hợp (Python-verified)

Cho $\beta = 0.50$:
- **Trường hợp 1 — Đã xếp hạng đúng:** $\ln \frac{\pi_\theta(y_w|x)}{\pi_{\text{ref}}(y_w|x)} = 0.80$, $\ln \frac{\pi_\theta(y_l|x)}{\pi_{\text{ref}}(y_l|x)} = -0.20 \implies \Delta = +1.00$, $\beta \Delta = +0.50$:
  - $\sigma(+0.50) = \mathbf{0.622459}$
  - $\mathcal{L}_{\text{DPO}} = -\ln(0.622459) = \mathbf{0.474077}$
  - Trọng số gradient $\sigma(-0.50) = 1 - 0.622459 = \mathbf{0.377541}$.
- **Trường hợp 2 — Đang xếp hạng ngược (sai lầm):** $\Delta = -1.00 \implies \beta \Delta = -0.50$:
  - $\sigma(-0.50) = \mathbf{0.377541}$
  - $\mathcal{L}_{\text{DPO}} = -\ln(0.377541) = \mathbf{0.974077}$
  - Trọng số gradient $\sigma(+0.50) = \mathbf{0.622459}$ (lớn hơn gần 1.65 lần để tập trung sửa cặp sai!).

#### Hai chế độ hỏng hóc kinh điển của DPO trong sản xuất

1. **Khai thác độ dài (Length Exploitation / Length Bias):** Vì $\ln \pi(y \mid x) = \sum_{t=1}^{|y|} \ln \pi(y_t \mid x, y_{<t})$ là **tổng** log-xác suất trên toàn bộ chiều dài chuỗi, nếu tập dữ liệu sở thích có tương quan dương nhẹ giữa độ dài và câu thắng (người đánh giá chuộng câu trình bày dài dòng), DPO khuếch đại cực mạnh xu hướng sinh câu trả lời lê thê không cần thiết. Các biến thể chuẩn hóa độ dài (như SimPO chia cho $|y|$, hoặc thêm số hạng phạt độ dài) được sinh ra để triệt tiêu thiên lệch này.
2. **Sụp đổ Entropy (Entropy Collapse) và Dịch chuyển Likelihood (Likelihood Displacement):** Khi đặt $\beta$ quá nhỏ hoặc huấn luyện quá nhiều epoch ngoại tuyến trên cùng bộ cặp tĩnh, $\mathcal{L}_{\text{DPO}}$ chỉ tối ưu *hiệu* giữa $y_w$ và $y_l$: thực tế cho thấy **cả $\ln \pi_\theta(y_w|x)$ lẫn $\ln \pi_\theta(y_l|x)$ có thể cùng sụt giảm**, miễn là $y_l$ giảm nhanh hơn $y_w$! Kết quả là mô hình mất đa dạng, sụp đổ entropy, lặp từ và suy giảm chất lượng sinh văn bản tổng quát.

### 5.2. RLVR (Reinforcement Learning with Verifiable Rewards — DeepSeek-R1)

Hạn chế lớn nhất của RLHF truyền thống dùng Neural Reward Model (hoặc DPO ngoại tuyến) là **reward hacking**: ở quy mô tối ưu lớn, chính sách luôn tìm ra kẽ hở phân phối để đạt điểm cao từ Reward Model dù câu trả lời sai logic.

**RLVR** (tiêu biểu qua DeepSeek-R1-Zero và DeepSeek-R1 [S153]) thay thế hoàn toàn mô hình thưởng nơ-ron bằng **bộ kiểm chứng tất định (deterministic programmatic verifiers)** trên các miền có chân lý kiểm tra được:
- **Toán học:** Trích xuất đáp án cuối cùng và kiểm tra tương đương đại số/ký hiệu (symbolic equivalence).
- **Lập trình:** Biên dịch và chạy bộ unit test độc lập trong sandbox.
- **Phần thưởng định dạng (Format Reward):** Ràng buộc mô hình đặt quá trình suy nghĩ trong thẻ cấu trúc tách biệt đáp án.

Khi kết hợp RLVR với thuật toán không Critic như GRPO [S152][S153] chạy trực tuyến quy mô lớn, các hành vi lý luận bậc cao như **tự kiểm chứng (self-verification), quay lui khi phát hiện mâu thuẫn (backtracking) và tự kéo dài chuỗi suy nghĩ (emergent test-time scaling)** nảy sinh tự phát từ chính áp lực tối ưu phần thưởng đúng/sai mà không cần bắt chước từng bước từ dữ liệu SFT [S153]. *(Đánh đổi: RLVR chỉ áp dụng trực tiếp được nơi có verifier khách quan; các tác vụ sáng tạo/viết lách vẫn cần kết hợp preference modeling và rubric-based reward.)*

### 5.3. Luật Tỷ lệ (Scaling Laws): Chinchilla Training-Optimal vs Inference-Optimal Overtraining

Với kiến trúc Transformer dày đặc (dense decoder-only) có $N$ tham số và được huấn luyện trên $D$ token, tổng số phép tính dấu phẩy động (FLOPs) huấn luyện xấp xỉ:

$$C \approx 6 N D$$

(mỗi tham số tốn $\approx 2$ FLOPs cho lượt xuôi nhân-cộng FMA và $\approx 4$ FLOPs cho lượt ngược tính gradient theo trọng số và kích hoạt — xem dẫn xuất chi tiết tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math|231]]).

**Phát hiện Chinchilla (Hoffmann et al.) [S162]:** Trước Chinchilla, nhiều mô hình lớn bị huấn luyện thiếu dữ liệu (undertrained). Để đạt loss tiền huấn luyện thấp nhất dưới **ngân sách FLOPs huấn luyện cố định $C$**, số tham số $N$ và số token $D$ phải tăng cùng tỷ lệ căn bậc hai:

$$N_{\text{opt}} \propto C^{0.5}, \qquad D_{\text{opt}} \propto C^{0.5} \implies \frac{D_{\text{opt}}}{N_{\text{opt}}} \approx 20\text{ tokens/parameter}$$

#### Ví dụ tính toán FLOPs Chinchilla vs Overtraining (Python-verified, synthetic/illustrative)

- **Điểm Chinchilla tối ưu huấn luyện (`70B` × `1.4T` tokens):** $N = 70 \times 10^9$, $D = 1.4 \times 10^{12}$ ($D / N = \mathbf{20.0}$):
  $$C = 6 \times (70 \times 10^9) \times (1.4 \times 10^{12}) = \mathbf{5.880 \times 10^{23}\text{ FLOPs}}$$
- **Điểm quá huấn luyện tối ưu suy luận (`8B` × `15T` tokens):** $N = 8 \times 10^9$, $D = 15 \times 10^{12}$ ($D / N = \mathbf{1875.0}$ — gần 94 lần tỷ lệ Chinchilla!):
  $$C = 6 \times (8 \times 10^9) \times (15 \times 10^{12}) = \mathbf{7.200 \times 10^{23}\text{ FLOPs}}$$

**Tại sao các phòng lab hiện đại cố tình vi phạm tỷ lệ Chinchilla $20:1$?**
Vì Chinchilla chỉ tối ưu **chi phí huấn luyện một lần (training-optimal)** [S162], trong khi **tổng chi phí sở hữu (Total Cost of Ownership)** của một mô hình phục vụ hàng tỷ truy vấn lại bị chi phối bởi **chi phí suy luận (inference compute & HBM bandwidth)**! Đầu tư thêm $22\%$ training FLOPs (từ $5.88 \times 10^{23}$ lên $7.20 \times 10^{23}$) để nhồi tri thức vào một mô hình nhỏ hơn gần 9 lần (`8B` thay vì `70B`) giúp giảm gần 9 lần băng thông HBM đọc trọng số và dung lượng KV-cache ở pha decode trên hàng tỷ người dùng (xem bài toán kinh tế tính toán tại [[236 - Post-Training RL Systems Architecture and Compute Economics|236]] và vật lý Roofline tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math|231]]).

---

## 6. Chế độ Hỏng hóc Tổng hợp và Bẫy Phỏng vấn (Failure Modes)

1. **Rò rỉ kiểm chứng (Verifier Hacking) trong RLVR:** Ngay cả bộ kiểm chứng code/toán tất định vẫn có thể bị khai thác nếu sandbox không cô lập (mô hình đọc file đáp án, hardcode test case công khai hoặc lợi dụng lỗi parser chuỗi toán học).
2. **Độ trễ đồng bộ Off-Policy trong RL Phân tán:** Khi hệ thống tách cụm Inference (sinh rollout) và cụm Training (cập nhật trọng số, xem [[236 - Post-Training RL Systems Architecture and Compute Economics|236]]), nếu chính sách sinh rollout trễ nhiều bước so với chính sách đang cập nhật, tỷ số $r_t(\theta) = \frac{\pi_\theta}{\pi_{\text{old}}}$ bị lệch khỏi phân phối thật khiến cắt ngưỡng $\epsilon$ của PPO/GRPO vô hiệu hoặc phân kỳ.
3. **Thiên lệch phân phối hành động giữa Offline và Online:** Đánh giá chính sách Offline RL (CQL/IQL) [S163][S164] bằng độ chính xác dự đoán Q trên tập tĩnh không bảo đảm hiệu năng online; cần Off-Policy Evaluation (OPE — ví dụ Doubly Robust / Fitted Q Evaluation) và kiểm soát triển khai từng phần (canary rollout).
4. **Đánh đồng các tham số regularization:** Trong DPO [S151], $\beta$ có nguồn gốc từ bài toán có KL và nhân vào biên log-ratio trong preference loss; loss không cộng một KL term riêng. Clipped PPO [S150] so với policy cũ; penalty KL là một biến thể, và penalty về $\pi_{\text{ref}}$ trong PPO dùng cho RLHF là lựa chọn của hệ huấn luyện. GRPO nguyên bản [S152] dùng $\beta$ cho hạng KL tường minh với policy tham chiếu. Không suy ra chiều thay đổi của drift, reward hay entropy chỉ từ việc tăng $\beta$; đo trên từng objective và setup.

---

## 7. Thang năng lực L0–L4

- **L0:** Phân biệt được Contextual Bandits (LinUCB/Thompson), Online RL (PPO/GRPO/RLOO), Offline RL (CQL/IQL), DPO và RLVR; giải thích được sự khác biệt giữa Chinchilla training-optimal và inference-optimal overtraining.
- **L1:** Dẫn xuất được hàm mất mát DPO từ nghiệm Gibbs [S151] (chỉ rõ bước triệt tiêu $Z(x)$); tính tay được điểm LinUCB, vector lợi thế GRPO [S152] vs RLOO [S154], trọng số gradient DPO $\sigma(-\beta\Delta)$ và FLOPs $6ND$ [S162].
- **L2:** Tự lập trình từ đầu vòng lặp LinUCB (cập nhật Sherman–Morrison), PPO-Clip + GAE, tính lợi thế GRPO/RLOO, hàm mất mát DPO và bộ kiểm chứng hồi quy upper-expectile IQL trên môi trường tổng hợp nhỏ (xem [[253 - Master Zero-Library and Systems Project Briefs|253]]).
- **L3:** Chẩn đoán định lượng được các chế độ hỏng hóc tinh vi: thiên lệch độ dài và likelihood displacement trong DPO, thiên lệch độ khó do chia `std(r)` trong GRPO, ngoại suy OOD trong Offline RL, và sụp đổ entropy khi tinh chỉnh $\beta$.
- **L4:** Thiết kế kiến trúc hậu huấn luyện đầu-cuối (lựa chọn giữa SFT → DPO vs SFT → RLVR/GRPO, định cỡ mô hình theo ngân sách TCO training + inference, thiết kế sandbox verifier chống hacking và cân bằng tài nguyên cụm rollout/learner tại [[236 - Post-Training RL Systems Architecture and Compute Economics|236]]).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp hàm mất mát cắt ngưỡng PPO và đường cong DPO theo biên phần thưởng.*

```mermaid
flowchart LR
    Roll["Rollout Prompts & Responses"] --> Ver["Reward / Verifier (RLVR)"]
    Ver --> Adv["Advantage (GAE or Group Norm)"]
    Adv --> Loss["PPO Clip / GRPO / DPO Loss"]
    Loss --> KL["KL Penalty beta vs Ref Policy"]
    KL --> Sync["Weight Update & Sync"]
```

![Hình tổng hợp hàm mất mát cắt ngưỡng PPO và đường cong DPO theo biên phần thưởng.](../assets/figures/14_ppo_clip_and_dpo_loss.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rl-ppo-dpo`)](../docs/visual-lab/index.html#sim=rl-ppo-dpo)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Câu hỏi Tự kiểm tra (Learner Self-Check)

1. Chứng minh vì sao trong DPO [S151], hàm phân hoạch $Z(x)$ triệt tiêu khi áp dụng vào mô hình Bradley–Terry, nhưng điều này **không** giữ nguyên nếu bạn muốn trích xuất xác suất tuyệt đối của một câu trả lời đơn lẻ mà không có cặp so sánh.
2. Cho nhóm phần thưởng $G = 4$ với $\mathbf{r} = [1.0, 0.0, 0.0, 0.0]$. So sánh ưu và nhược điểm của việc dùng GRPO (chia cho $\operatorname{std}(\mathbf{r})$) so với RLOO (không chia cho $\operatorname{std}(\mathbf{r})$) trên một tập dữ liệu gồm hỗn hợp câu hỏi rất dễ, trung bình và rất khó.
3. Tại sao IQL [S164] có thể học một chính sách tốt hơn chính sách hành vi $\pi_\beta$ dù trong toàn bộ quá trình cập nhật Bellman nó không bao giờ đánh giá $Q(s', a')$ tại bất kỳ hành động nào ngoài tập dữ liệu $\mathcal{D}$?
4. Trong bài toán định tuyến lệnh giữa 5 dark pool có phản hồi độ trượt giá trễ 10 giây, vì sao Thompson Sampling thường hoạt động ổn định hơn LinUCB nguyên bản?
5. Một đội ngũ có ngân sách cố định $6 \times 10^{23}$ FLOPs để huấn luyện một mô hình dự kiến phục vụ 100 tỷ token suy luận mỗi ngày trong 1 năm. Hãy lập luận định lượng vì sao chọn tỷ lệ Chinchilla $D \approx 20 N$ [S162] lại là quyết định sai lầm về mặt kinh tế hệ thống.

---

## Từ khóa tìm kiếm (Keywords)

- `LinUCB Sherman Morrison ridge confidence ellipsoid Thompson Sampling contextual bandits routing`
- `PPO clipped surrogate GAE bias variance trade-off actor critic RLHF`
- `GRPO group relative policy optimization critic free RLOO leave one out unbiased baseline`
- `Distributional RL quantile regression CVaR-RL tail risk optimization`
- `Offline RL extrapolation error OOD actions Conservative Q-Learning CQL Implicit Q-Learning IQL expectile regression`
- `MCTS PUCT Process Reward Model PRM vs ORM test-time compute scaling`
- `Bradley Terry DPO Direct Preference Optimization Gibbs policy length bias entropy collapse likelihood displacement`
- `RLVR DeepSeek-R1 verifiable rewards emergent backtracking Chinchilla scaling laws 6ND inference optimal overtraining`

---

## Điều hướng tiếp theo

- Quay lại Hub: [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Quantitative Algorithms & AI Blueprint Hub]]
- Ôn lại Group C: [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing|213 - Portfolio Optimization, Risk & Derivatives Pricing]]
- Sang tầng Hạ tầng AI & Kinh tế Compute: [[231 - GPU Architecture Roofline Physics and LLM Memory Math|231 - GPU Architecture & LLM Memory Math]], [[236 - Post-Training RL Systems Architecture and Compute Economics|236 - Post-Training RL Systems Architecture]]
- Hệ kiểm định & dự án: [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook|250]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions|251]], [[252 - Math Quant Distributed and Inference Practice Problems|252]], [[253 - Master Zero-Library and Systems Project Briefs|253]]