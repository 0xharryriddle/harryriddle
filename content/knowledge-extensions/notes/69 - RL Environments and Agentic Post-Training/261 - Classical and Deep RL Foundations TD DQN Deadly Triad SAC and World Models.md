---
title: 261 - Classical and Deep RL Foundations TD DQN Deadly Triad SAC and World Models
tags: [ai/reinforcement-learning, td-learning, dqn, deadly-triad, sac, td3, world-models, model-based-rl]
aliases: ["Classical and Deep RL Foundations", "TD DQN SAC and World Models", "Deadly Triad RL"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L0, L1, L2, L3, L4]
---

# Nền tảng RL Cổ điển và Sâu: TD Learning, DQN, Deadly Triad, SAC và World Models

## Tiên quyết, vị trí và giới hạn bằng chứng

- **Tiên quyết & Cầu nối:** Đọc [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory|207]] (MDP, phương trình Bellman, contraction mapping), [[205 - Information Theory Entropy KL Divergence and Fisher Information|205]] (entropy và KL divergence) trước bài này; sau bài này nối thẳng sang [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]] (PPO/GRPO/RLOO/DPO) và [[260 - RL Environments and Agentic Post-Training Hub|260]].
- **Ghi chú bằng chứng:** Toàn bộ ví dụ số học dưới đây là **dữ liệu tổng hợp (synthetic worked-theory, Python-verified)** nhằm minh họa định lượng hành vi toán học (TD target, maximization bias, phân phối Boltzmann của SAC và sai số tích lũy horizon), không phải benchmark huấn luyện thực nghiệm trên game hay robot cụ thể.

---

## 1. Temporal-Difference (TD) Learning: Cầu nối giữa Dynamic Programming và Monte Carlo

Trong [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory|207]], Dynamic Programming đòi hỏi biết chính xác mô hình chuyển trạng thái $P(s' \mid s, a)$, còn Monte Carlo (MC) phải chờ tới cuối episode mới biết lợi tức $G_t$. **Temporal-Difference (TD) learning** (Sutton, 1988) kết hợp ưu điểm của cả hai: học trực tiếp từ mẫu trải nghiệm nhưng cập nhật ngay sau **một bước** nhờ *bootstrapping* từ ước lượng hiện tại:

$$V(S_t) \leftarrow V(S_t) + \alpha \Big[ \underbrace{R_{t+1} + \gamma V(S_{t+1})}_{\text{TD target}} - V(S_t) \Big]$$

Đại lượng $\delta_t = R_{t+1} + \gamma V(S_{t+1}) - V(S_t)$ là **TD error**. Ví dụ tổng hợp (Python-verified): nếu $V(S_t) = 10.0$, nhận $R_{t+1} = 2.0$, hệ số chiết khấu $\gamma = 0.9$, ước lượng kế tiếp $V(S_{t+1}) = 12.0$ và learning rate $\alpha = 0.2$:
- $\text{TD target} = 2.0 + 0.9 \times 12.0 = \mathbf{12.80}$.
- $\delta_t = 12.80 - 10.0 = \mathbf{+2.80}$.
- $V_{\text{new}}(S_t) = 10.0 + 0.2 \times 2.80 = \mathbf{10.56}$.

So với MC (không chệch nhưng phương sai cao vì cộng toàn bộ nhiễu dọc quỹ đạo dài), TD(0) có **thiên lệch (bias)** khi $V$ chưa hội tụ nhưng **phương sai thấp hơn nhiều** và hoạt động được trên tác vụ không có điểm kết thúc (*continuing tasks*). **TD($\lambda$)** nội suy mượt giữa TD(0) ($\lambda = 0$) và MC ($\lambda = 1$) thông qua *eligibility traces* — chính là tiền thân trực tiếp của GAE($\gamma, \lambda$) dùng trong PPO ở [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]].

### 1.1. SARSA (On-Policy) vs Q-Learning (Off-Policy)

| Thuật toán | Quy tắc cập nhật $Q(S_t, A_t)$ | Bản chất | Hành vi kinh điển (Cliff Walking) |
| :--- | :--- | :--- | :--- |
| **SARSA** | $Q(S_t, A_t) + \alpha \big[R_{t+1} + \gamma Q(S_{t+1}, A_{t+1}) - Q(S_t, A_t)\big]$ | **On-policy**: lượng giá chính xác hành động $A_{t+1}$ mà chính sách thăm dò ($\epsilon$-greedy) thực sự chọn | Chọn đường vòng **an toàn** xa mép vực vì tính luôn rủi ro trượt chân do $\epsilon$ |
| **Q-Learning** | $Q(S_t, A_t) + \alpha \big[R_{t+1} + \gamma \max_{a} Q(S_{t+1}, a) - Q(S_t, A_t)\big]$ | **Off-policy**: cập nhật hướng về chính sách tham lam tối ưu $\pi^*$ bất kể hành động thăm dò thực tế | Học đường ngắn nhất sát mép vực, nhưng trong lúc train dễ rơi vực hơn |

### 1.2. Maximization Bias và Double Q-Learning

Toán tử $\max_a$ trong Q-Learning tạo ra **thiên lệch lạc quan có hệ thống** (*maximization bias*). Theo bất đẳng thức Jensen, với các ước lượng nhiễu $\hat{Q}(s, a) = Q^*(s, a) + \varepsilon_a$ có $\mathbb{E}[\varepsilon_a] = 0$:

$$\mathbb{E}\!\left[\max_{a \in A} \hat{Q}(s, a)\right] \ge \max_{a \in A} \mathbb{E}\!\left[\hat{Q}(s, a)\right]$$

Kết quả mô phỏng Monte Carlo tổng hợp (Python-verified, $20.000$ mẫu, $Q^*(s, a) \equiv 0$, $\varepsilon_a \stackrel{\text{iid}}{\sim} \mathcal{N}(0, 1)$):

| Số hành động $M$ | $\mathbb{E}[\max_a \hat{Q}_1(s, a)]$ (Standard Q) | Tăng trưởng lý thuyết $\sim \sqrt{2 \ln M}$ | Double Q $\mathbb{E}[\hat{Q}_2(\arg\max_a \hat{Q}_1)]$ |
| :---: | :---: | :---: | :---: |
| `2` | **`+0.5629`** | `1.1774` *(cận trên tiệm cận)* | `~0.00` |
| `4` | **`+1.0395`** | `1.6651` | `~0.00` |
| `8` | **`+1.4232`** | `2.0393` | `~0.00` |
| `10` | **`+1.5419`** | `2.1460` | `~0.00` |
| `16` | **`+1.7665`** | `2.3548` | `~0.00` |
| `32` | **`+2.0688`** | `2.6328` | `~0.00` |

**Double Q-Learning** (van Hasselt, 2010) tách rời bước *chọn* và bước *định giá* bằng hai bảng độc lập $Q_1, Q_2$:

$$Y_t^{\text{DoubleQ}} = R_{t+1} + \gamma Q_2\!\left(S_{t+1},\ \arg\max_a Q_1(S_{t+1}, a)\right)$$

Do nhiễu ước lượng trong $Q_2$ độc lập với hành động vừa thắng trong $Q_1$, kỳ vọng dương ảo bị triệt tiêu — ý tưởng này sống lại trực tiếp trong **Double DQN** và cặp critic tối thiểu (*clipped double-Q*) của **TD3/SAC**.

---

## 2. Deep Q-Networks (DQN) và *The Deadly Triad*

Khi thay bảng $Q(s, a)$ bằng mạng nơ-ron sâu $Q_\theta(s, a)$, hồi quy bootstrap thẳng lập tức mất ổn định do hai nguyên nhân: (1) dữ liệu chuyển tiếp $(s_t, a_t, r_t, s_{t+1})$ tương quan thời gian mạnh phá vỡ giả định i.i.d.; (2) mục tiêu $y_t = r_t + \gamma \max_{a'} Q_\theta(s_{t+1}, a')$ di chuyển theo đúng trọng số $\theta$ đang cập nhật (*moving target*).

**DQN** (Mnih et al., 2015) ổn định quá trình học bằng hai cơ chế kiến trúc:
1. **Experience Replay Buffer:** Lưu trữ chuyển tiếp vào bộ đệm vòng và lấy mẫu ngẫu nhiên mini-batch để phá vỡ tương quan chuỗi và tái sử dụng mẫu (*sample efficiency*).
2. **Target Network ($Q_{\theta^-}$):** Đóng băng bản sao trọng số $\theta^-$ (cập nhật cứng sau mỗi $C$ bước hoặc cập nhật mềm Polyak $\theta^- \leftarrow \tau \theta + (1 - \tau)\theta^-$) để cố định tạm thời nhãn hồi quy.
3. **Huber / Smooth-L1 Loss + Reward Clipping:** Ngăn các TD error cực đoan làm nổ gradient.

### 2.1. The Deadly Triad (Bộ ba Tử thần)

Ngay cả khi có Replay Buffer và Target Network, Sutton & Barto (Chương 11) chứng minh không có bảo đảm hội tụ toàn cục — thậm chí trọng số tuyến tính có thể **phân kỳ tới $+\infty$** (*Baird's Counterexample*) — khi ba yếu tố sau cùng xuất hiện:

1. **Function Approximation:** Dùng tham số chia sẻ (mạng nơ-ron / đặc trưng tuyến tính) nên cập nhật tại trạng thái $s$ vô tình làm thay đổi $Q(s', a)$ ở nơi khác.
2. **Bootstrapping:** Cập nhật ước lượng dựa trên chính ước lượng kế tiếp (TD/DP) thay vì lợi tức hoàn chỉnh (MC).
3. **Off-Policy Training:** Phân phối trạng thái lấy mẫu ($\pi_\beta$ hoặc replay buffer cũ) lệch khỏi phân phối trạng thái của chính sách đang tối ưu ($\pi$).

**Hệ quả trực tiếp cho LLM Post-Training:** Hiểu *Deadly Triad* giải thích ngay vì sao hậu huấn luyện LLM ưu tiên **on-policy / bounded off-policy GRPO/PPO với outcome reward thuần** (không có bootstrapping qua mạng Critic trong GRPO, không replay buffer quá cũ) — tránh đồng thời cả 2 góc nguy hiểm nhất của tam giác tử thần! Xem thêm lỗi *off-policy staleness* tại [[236 - Post-Training RL Systems Architecture and Compute Economics|236]].

---

## 3. Continuous-Control Actor-Critic: TD3 và Soft Actor-Critic (SAC)

Toán tử $\arg\max_a Q(s, a)$ bất khả thi trực tiếp trong không gian hành động liên tục $A \subseteq \mathbb{R}^d$ (robotics, kiểm soát vị thế giao dịch liên tục). Họ thuật toán **Actor-Critic liên tục** học đồng thời hàm $Q_\phi(s, a)$ (*critic*) và chính sách $\pi_\theta(s)$ (*actor*).

- **TD3 (Twin Delayed DDPG, Fujimoto et al., 2018)** giải quyết lỗi phóng đại giá trị của DDPG bằng 3 chốt chặn kỹ thuật gọn:
  1. *Clipped Double-Q:* lấy $\min(Q_{\phi_1}, Q_{\phi_2})$ làm mục tiêu Bellman để chống maximization bias.
  2. *Delayed Policy Updates:* cập nhật actor chậm hơn critic (ví dụ 1:2) để giảm phương sai mục tiêu.
  3. *Target Policy Smoothing:* cộng nhiễu Gaussian bị cắt vào hành động đích để làm mượt vùng giá trị nhọn hẹp.

### 3.1. Soft Actor-Critic (SAC) và Cầu nối với KL-Regularized LLM RL

**SAC** (Haarnoja et al., 2018) tối ưu hóa mục tiêu **Maximum-Entropy RL** — không chỉ muốn phần thưởng cao, mà muốn chính sách có **entropy cao nhất có thể** trong số các chính sách đạt thưởng cao:

$$J(\pi) = \sum_{t=0}^{T} \mathbb{E}_{(s_t, a_t) \sim \rho_\pi} \Big[ r(s_t, a_t) + \alpha \, \mathcal{H}\big(\pi(\cdot \mid s_t)\big) \Big], \qquad \mathcal{H}(\pi) = -\mathbb{E}_{a \sim \pi}[\ln \pi(a \mid s_t)]$$

Khi đó, **Soft Bellman equation** có nghiệm chính sách tối ưu dạng Boltzmann:

$$\pi^*(a \mid s) = \frac{1}{Z(s)} \exp\!\left(\frac{1}{\alpha} Q^*(s, a)\right)$$

**Ví dụ phân phối Boltzmann SAC tổng hợp (Python-verified)** với 4 hành động có $Q = [1.0,\ 0.85,\ 0.4,\ 0.0]$:

| Nhiệt độ $\alpha$ | Phân phối $\pi(a_1, a_2, a_3, a_4 \mid s)$ | Entropy $\mathcal{H}(\pi)$ (nats) | Trạng thái hành vi |
| :---: | :--- | :---: | :--- |
| `0.05` | `[0.9526, 0.0474, 0.0000, 0.0000]` | `0.1909` | Gần như tất định (dễ sụp đổ khám phá) |
| `0.10` | `[0.8159, 0.1820, 0.0020, 0.0000]` | `0.4891` | Tập trung hai lựa chọn tốt nhất |
| `0.25` | `[0.6032, 0.3310, 0.0547, 0.0110]` | `0.8797` | Cân bằng khai thác – thăm dò |
| `0.50` | `[0.4593, 0.3402, 0.1383, 0.0622]` | `1.1705` | Thăm dò rộng mượt |
| `0.80` | `[0.3864, 0.3203, 0.1825, 0.1107]` | `1.2862` | Gần phân phối đều (tối đa `ln 4 = 1.3863`) |

**Liên hệ toán học sâu với hậu huấn luyện LLM ([[214 - Reinforcement Learning and Post-Training AI Algorithms|214]]):**
Hãy so sánh công thức $\pi^*$ của SAC với nghiệm Gibbs của RLHF/DPO:

$$\pi^*_{\text{SAC}}(a \mid s) \propto \exp\!\left(\frac{Q^*(s, a)}{\alpha}\right) \qquad \Longleftrightarrow \qquad \pi^*_{\text{RLHF}}(y \mid x) \propto \pi_{\text{ref}}(y \mid x)\exp\!\left(\frac{r(x, y)}{\beta}\right)$$

Khi chọn tiên nghiệm $\pi_{\text{ref}}$ là phân phối đều, cực tiểu hóa phân kỳ $D_{\text{KL}}(\pi \| \pi_{\text{ref}})$ trong LLM post-training **chính xác tương đương** cực đại hóa entropy $\mathcal{H}(\pi)$ trong SAC! Khác biệt thực dụng là trong LLM, không gian chuỗi khổng lồ đòi hỏi giữ $\pi_{\text{ref}}$ gần mô hình tiền huấn luyện để không sinh ngôn ngữ vô nghĩa, còn trong robot/control, $\alpha$ thường được tự động điều chỉnh bằng biến đối ngẫu Lagrange hướng tới mục tiêu entropy $\bar{\mathcal{H}}$.

---

## 4. Model-Based RL, World Models và Vì sao Sandbox Tất định Thắng ở Miền Code

Học RL *model-free* (DQN/SAC/PPO/GRPO) cần rất nhiều mẫu tương tác vì không biết luật động lực học $P(s' \mid s, a)$. **Model-Based RL** học một mô hình chuyển trạng thái $\hat{P}_\psi(s' \mid s, a)$ (*world model*) rồi sinh thêm dữ liệu tưởng tượng để cập nhật chính sách:

- **Dyna-Q:** Vừa học trực tiếp từ môi trường thật, vừa chạy $k$ bước lập kế hoạch giả lập trên mô hình đã học.
- **Latent World Models (Dreamer / MuZero):** Thay vì tái tạo từng pixel tốn kém, học không gian ẩn tối giản *value-equivalent* dự đoán đủ reward, value và policy để lập kế hoạch (MCTS hoặc actor-critic trong không gian ẩn).

**Giới hạn chí mạng — Sai số tích lũy theo Horizon ($O(H^2 \epsilon)$):**
Nếu mô hình học xấp xỉ có sai số phân bố một bước TV distance $\le \epsilon$, sai số ước lượng lợi tức tích lũy qua chuỗi mở rộng dài $H$ bước (với $\gamma < 1$) bị phóng đại bậc hai theo horizon:

$$\text{Error}_{\text{return}}(H, \epsilon) \propto \frac{\epsilon \, \gamma \, H^2}{1 - \gamma}$$

Số học minh họa tổng hợp ($\gamma = 0.95$, Python-verified):

| Sai số 1 bước $\epsilon$ | $H = 1$ | $H = 5$ | $H = 10$ | $H = 15$ | $H = 20$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `0.01` | `0.19` | `4.75` | `19.00` | `42.75` | `76.00` |
| `0.02` | `0.38` | `9.50` | `38.00` | `85.50` | `152.00` |
| `0.03` | `0.57` | `14.25` | `57.00` | `128.25` | `228.00` |
| `0.06` | `1.14` | `28.50` | `114.00` | `256.50` | `456.00` |

**Vì sao hệ sinh thái `FineEnvs` và `Tread-Quant` ưu tiên Execution Sandbox thay vì Learned World Model?**
Trong robotics vật lý hay tài chính thế giới thực, bạn buộc phải dùng simulator xấp xỉ hoặc world model vì tương tác thật tốn thời gian/tiền hoặc gây hỏng phần cứng. Ngược lại, trong lập trình, chứng minh Lean 4, phân tích dữ liệu (`SmolDataEnvs`), retrosynthesis (`RetroEnv`) hay backtest nhân quả (`VietQuant`/`Tread-Quant`), **môi trường chính là phần mềm tất định** có $\epsilon = 0$ — chỉ cần đóng gói vào sandbox cô lập và nhân bản bằng CPU container là có nguồn chuyển trạng thái chính xác 100% ở mọi horizon! (Xem chi tiết tại [[262 - RL Environment Architecture Frameworks and Sandbox Engineering|262]].)

---

## 5. Minh họa trực quan và Mô phỏng tương tác

![23_rl_deadly_triad_and_sac_entropy.svg](../assets/figures/23_rl_deadly_triad_and_sac_entropy.svg)

```mermaid
flowchart TB
    MDP["MDP / POMDP (Note 207)"] --> TD["TD(0) / SARSA / Q-Learning"]
    TD --> DBL["Double Q / Clipped Double-Q"]
    TD --> TRI["Deadly Triad Risk\n(FuncApprox + Bootstrap + Off-Policy)"]
    DBL --> DQN["DQN (Replay + Target Net)"]
    DBL --> SAC["TD3 / SAC (MaxEnt α·H(π))"]
    SAC -->|"α·H(π) ↔ β·KL(π‖π_ref)"| LLM["PPO / GRPO / DPO (Note 214)"]
    MDP --> MB["Model-Based RL / World Models\n(Error ~ O(H²ε))"]
    MB -.->|"ε = 0 in code/formal domains"| SBX["Deterministic Sandboxes (Note 262)"]
```

- **Mô phỏng tương tác (offline):** [TD Max-Bias, SAC Entropy & World-Model Horizon (`rl-td-sac-world`)](../docs/visual-lab/index.html#sim=rl-td-sac-world)
- **Thư viện hình:** [Xem toàn bộ hình SVG](../docs/visual-lab/gallery.html)

---

## 6. Giới hạn phạm vi và Bẫy tư duy thường gặp

- **Không đồng nhất hội tụ TD bảng với mạng sâu:** Định lý hội tụ Q-Learning (Watkins & Dayan, 1992) đòi hỏi truy cập vô hạn lần mọi cặp $(s, a)$ dạng bảng — không tự động áp dụng khi ghép với Transformer hoặc MLP.
- **Không dùng horizon tưởng tượng quá dài trong Model-Based RL:** Kỹ thuật *short-horizon rollouts* (như MBPO) cắt $H$ nhỏ (1–5 bước) bắt nguồn trực tiếp từ định luật bùng nổ $O(H^2 \epsilon)$.
- **Entropy bonus không sửa được reward bị hack:** Tăng $\alpha$ trong SAC giúp tránh sụp đổ sớm, nhưng nếu hàm reward/verifier cho điểm sai, chính sách vẫn khám phá thẳng về phía kẽ hở!

---

## 7. Thang năng lực L0–L4 & Tự kiểm tra (Learner Self-Checks)

- **L0:** Viết đúng công thức TD(0), giải thích khác biệt on-policy SARSA vs off-policy Q-Learning.
- **L1:** Giải thích maximization bias bằng Jensen và vai trò của Replay Buffer + Target Network.
- **L2:** Nhận diện *Deadly Triad* trong một thiết kế hệ thống RL mới và biết dùng Double Q / TD3.
- **L3:** Chứng minh sự tương đương toán học giữa SAC MaxEnt và RLHF KL-regularization.
- **L4:** Đánh giá trade-off model-free sandbox vs model-based short-horizon rollout theo chi phí thật mỗi rollout.

**Câu hỏi tự kiểm tra (chỉ đề bài):**
1. Một kỹ sư thiết kế thuật toán giao dịch dùng mạng MLP xấp xỉ $Q(s, a)$, huấn luyện offline từ log cũ trong replay buffer bằng phương trình Bellman TD(0). Hãy chỉ ra đủ 3 đỉnh của *Deadly Triad* đang xuất hiện và đề xuất ít nhất 2 biện pháp khắc phục cụ thể (liên hệ [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]]).
2. Khi tăng số hành động rời rạc từ `M = 4` lên `M = 32` trong môi trường có nhiễu thưởng lớn ($\sigma = 1.0$), vì sao Q-Learning chuẩn đánh giá giá trị trạng thái lệch cao hơn gấp đôi so với `M = 4`, còn Double Q vẫn giữ kỳ vọng quanh `0`?
3. Trong một bài toán LLM RLVR chạy trên sandbox tất định (`bwrap`/gVisor), có nên huấn luyện thêm một neural world model để dự đoán output của `pytest` không? Giải thích bằng độ lớn của $O(H^2 \epsilon)$ và chi phí kiểm chứng.

---

## 8. Từ khóa tìm kiếm (Search Keywords)

Keywords: temporal difference TD(0) TD-lambda SARSA Q-learning cliff walking, maximization bias Jensen Double Q-learning, DQN experience replay target network Huber loss, Deadly Triad Baird counterexample, TD3 clipped double-Q, Soft Actor-Critic SAC maximum entropy RL Boltzmann policy KL regularization, model-based RL Dyna-Q Dreamer MuZero compounding horizon error O(H^2 epsilon).
