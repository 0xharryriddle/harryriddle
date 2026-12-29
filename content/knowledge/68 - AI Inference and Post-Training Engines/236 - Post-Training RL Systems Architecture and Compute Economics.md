---
title: 236 - Post-Training RL Systems Architecture and Compute Economics
tags: [post-training, rlhf, grpo, rlvr, verl, fsdp, zero, ai-systems, compute-economics]
aliases: [Post-Training RLHF GRPO RLVR Systems Architecture and Economics]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Post-Training RL Systems: Kiến trúc Cluster, Lỗi Sản Xuất và Kinh tế Tính toán

Tiên quyết: [[214 - Reinforcement Learning and Post-Training AI Algorithms]], [[205 - Information Theory Entropy KL Divergence and Fisher Information]], [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]], [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[234 - Quantization Speculative Decoding and Constrained Generation]], [[235 - Distributed Parallelism MoE Serving and Production Engines]]. Điều hướng trung tâm tại [[230 - AI Inference and Post-Training Engines Hub]] và [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]. Bài phỏng vấn onsite AI Lab và bài tập thực hành nằm tại [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]], [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], và [[252 - Math Quant Distributed and Inference Practice Problems]].

Khác hoàn toàn với pre-training (một vòng lặp forward–backward–AllReduce đối xứng, đều đặn trên dữ liệu cố định), **Post-Training Reinforcement Learning** (PPO-RLHF, GRPO, RLOO và RLVR cho mô hình suy luận dài) là một **hệ thống phân tán bất đối xứng lai giữa Inference và Training** [S151][S152][S153][S208]. Trong thực tế vận hành ở các phòng thí nghiệm AI frontier, bài toán khó nhất không chỉ nằm ở phương trình loss mà ở chỗ: làm sao điều phối 4–5 vai trò mô hình khác nhau trên cùng cụm GPU mà không để thời gian chờ sinh chuỗi dài (*rollout stragglers*), sai lệch độ chính xác số học giữa inference/training, tràn VRAM optimizer hay sụp đổ entropy phá hủy hàng chục nghìn USD compute!

---

## 1. Giải phẫu một Cụm Huấn luyện RLHF / GRPO / RLVR hiện đại

### 1.1 Năm vai trò tính toán (Workloads) và điểm khác biệt PPO vs GRPO/RLVR

Mỗi vòng lặp cập nhật chính sách (*RL step*) trong một cụm post-training điển hình điều phối tối đa 5 thành phần với đặc tính phần cứng trái ngược nhau:

| Thành phần | Vai trò thuật toán | Đặc tính tính toán & Bộ nhớ | Có mặt trong PPO [S151] | Có mặt trong GRPO / RLOO + RLVR [S152][S153][S154] |
| :--- | :--- | :--- | :---: | :---: |
| **Actor (Policy $\pi_\theta$)** | Mô hình cần tối ưu bằng policy gradient (forward + backward + AdamW) | Compute-bound + cực nặng VRAM (`16 B/param` tĩnh + activations) | Có | Có |
| **Rollout Engine ($\pi_{\theta_{\text{old}}}$)** | Sinh tự hồi quy các câu trả lời/chuỗi suy luận dài (dùng vLLM / SGLang) | Memory-bandwidth & KV-cache bound; **thường chiếm 60%–80% tổng wall-clock time**! | Có | Có |
| **Reference Policy ($\pi_{\text{ref}}$)** | Mô hình SFT đóng băng dùng để tính phạt KL $D_{\text{KL}}(\pi_\theta \| \pi_{\text{ref}})$ | Chỉ chạy forward (no grad, `2 B/param` BF16; có thể share VRAM hoặc offload) | Có | Có (có thể đặt $\beta_{\text{KL}}=0$ ở một số biến thể RLVR) |
| **Reward Model / Verifier** | Chấm điểm kết quả: mạng neural RM (RLHF) hoặc **sandbox thực thi mã/kiểm toán học** (RLVR) [S153] | Neural RM: forward-only GPU; RLVR Verifier: **CPU-bound sandbox container** cô lập (timeout, giới hạn RAM/network) | Neural RM | **Rule-based / Execution Verifier** (không tốn GPU!) |
| **Critic (Value Model $V_\phi$)** | Ước lượng đường cơ sở giá trị $V(s_t)$ để tính GAE advantage | Tốn nguyên **1 mô hình train đầy đủ (`16 B/param`)** ngang bằng Actor! | Có | **BỊ LOẠI BỎ HOÀN TOÀN!** [S152][S154] |

Bước ngoặt hệ thống của **GRPO (Group Relative Policy Optimization)** [S152] và **RLOO (REINFORCE Leave-One-Out)** [S154] nằm ở việc thay thế toàn bộ mạng Critic bằng **chuẩn hóa phần thưởng nội nhóm** trên $G$ quỹ đạo $\{o_1, \dots, o_G\}$ cùng sinh từ một prompt $q$ (xem dẫn xuất toán học tại [[214 - Reinforcement Learning and Post-Training AI Algorithms]]):
$$\hat{A}_i = \frac{r_i - \operatorname{mean}(\{r_1, \dots, r_G\})}{\operatorname{std}(\{r_1, \dots, r_G\}) + \epsilon}$$
Cùng với **RLVR (Reinforcement Learning with Verifiable Rewards)** thay thế Reward Model bằng bộ kiểm tra kết quả toán học hoặc unit-test sandbox thực thi mã [S153], toàn bộ cụm huấn luyện **cắt bỏ ngay 50% tổng VRAM trạng thái tĩnh của mô hình** (từ `36 B/param` xuống `18 B/param`, được kiểm chứng chi tiết ở Mục 2.3)!

### 1.2 Colocated Hybrid Engine vs Disaggregated Rollout/Trainer (HybridFlow / veRL)

Bài toán kiến trúc lớn nhất của một RL engine là **đặt Rollout Engine và Actor Trainer ở đâu trên cụm GPU** [S208]:

1. **Colocated Hybrid Engine (HybridFlow / veRL — `3D-HybridEngine`)** [S208]:
   - **Cơ chế**: Đặt cả Actor Trainer (dùng PyTorch FSDP hoặc Megatron-LM với 3D parallelism) và Rollout Engine (vLLM/SGLang dùng TP + DP nhỏ tối ưu suy luận) **trên cùng tập GPU vật lý**, luân phiên chạy theo thời gian (time-sharing): Sinh rollout $\rightarrow$ Giải phóng KV-cache $\rightarrow$ Cập nhật trọng số Actor $\rightarrow$ Đồng bộ trọng số mới vào Rollout Engine.
   - **Đột phá của `3D-HybridEngine`** [S208]: Trong cách làm ngây thơ, giữ hai bản sao trọng số riêng cho Trainer và Rollout gây nhân đôi VRAM và tạo nút thắt `AllGather` khổng lồ mỗi bước đồng bộ. HybridFlow (triển khai mã nguồn mở **veRL**) phân tách luồng điều khiển cấp cao (*single-controller* cho vòng lặp RL) khỏi tính toán phân tán cấp thấp (*multi-controller* cho FSDP/Megatron/vLLM), và thiết kế **3D-HybridEngine** ánh xạ lại phân mảnh trọng số (*resharding*) trực tiếp từ shard huấn luyện (FSDP/Megatron) sang shard suy luận (TP rollout) **ngay tại chỗ với bộ nhớ dư thừa bằng 0 (zero memory redundancy)** nhờ nhóm giao tiếp cục bộ hóa theo micro-DP group [S208].
   - **Ưu điểm**: Tận dụng tối đa GPU (100% GPU tham gia rollout, rồi 100% GPU tham gia training), **thuần on-policy** (không bị sai lệch chính sách trễ).
   - **Nhược điểm**: Nhạy cực mạnh với **long-tail rollout stragglers** ở rào cản đồng bộ chuyển pha, và tốn thời gian offload/onload optimizer + resharding mỗi bước.

2. **Disaggregated Rollout / Trainer (Tách cụm bất đồng bộ)**:
   - **Cơ chế**: Cấp riêng $N_{\text{rollout}}$ GPU chạy vLLM/SGLang liên tục sinh trajectory đẩy vào replay buffer; $N_{\text{train}}$ GPU riêng chuyên lấy batch ra train Actor rồi định kỳ đẩy bản cập nhật trọng số (*weight broadcast* qua RDMA/NCCL) sang cụm rollout.
   - **Ưu điểm**: Loại bỏ hoàn toàn thời gian dừng cụm chờ straggler nếu chạy pipeline bất đồng bộ (async/streaming RL); tối ưu độc lập phần cứng (ví dụ cụm rollout dùng FP8 tối đa băng thông, cụm train dùng NVLink tối đa FLOPS).
   - **Nhược điểm chí mạng — Off-Policy Staleness**: Khi cụm rollout đang sinh bằng trọng số cũ $\pi_{\theta_{t - \tau}}$ (trễ $\tau$ bước so với $\pi_{\theta_t}$ đang train), tỉ số lấy mẫu quan trọng (*importance sampling ratio*) $\rho = \pi_{\theta_t} / \pi_{\theta_{t - \tau}}$ phình to và phương sai gradient bùng nổ! Cần giới hạn chặt **bounded staleness** ($\tau \le \tau_{\max}$, ví dụ 1–2 bước), bỏ các trajectory quá hạn, hoặc dùng bộ hiệu chỉnh off-policy (như V-trace / importance clipping).

---

## 2. Bốn Lỗi Sản Xuất Khắc Nghiệt nhất trong Post-Training RL Systems

### 2.1 Lỗi #1: Long-Tail Rollout Stragglers (Nút thắt đuôi dài chuỗi suy luận)

Trong huấn luyện RLVR cho mô hình suy luận (chain-of-thought toán học và lập trình [S153]), phân phối độ dài câu trả lời cực kỳ **đuôi nặng (heavy-tailed)**: đa số bài toán hoàn tất trong `1000–2000 tokens`, nhưng một vài prompt khó (hoặc mô hình rơi vào vòng lặp tự phản biện) có thể kéo dài chạm trần `16000` hoặc `32000 tokens`!

*Kiểm chứng định lượng tổng hợp*: Xét một cụm đồng bộ `64 GPUs` sinh `512` prompts $\times G = 8 = 4096$ rollouts. Giả sử độ dài trung bình là `1500 tokens`, nhưng đúng 1 chuỗi straggler dài `16000 tokens`. Với tốc độ decode một chuỗi xấp xỉ `50 tok/s`:
- Thời gian hoàn tất trung bình của một chuỗi: `1500 / 50 = 30.0 s`.
- Thời gian rào cản đồng bộ buộc toàn cụm chờ chuỗi cuối cùng: `16000 / 50 = 320.0 s`.
- **Hiệu suất sử dụng GPU tối đa trong pha rollout** bị chặn trên bởi tỉ số $\frac{1500}{16000} = 9.375\%$ — tức **hơn `90.625%` GPU-giây bị đốt cháy trong trạng thái chờ rỗi** chỉ vì vài chuỗi đuôi dài (chưa tính hiệu ứng suy giảm batch size khi các chuỗi ngắn kết thúc sớm)!

**Bốn kỹ thuật khắc phục thực chiến**:
1. **Partial Rollouts (Rollout từng phần / Pause-and-Resume)**: Cắt pha rollout sau một ngân sách token/thời gian cố định; các chuỗi chưa xong được giữ lại trạng thái (prefix) để nối tiếp ở bước kế tiếp (đánh đổi chút off-policy nhẹ cho phần prefix đã sinh).
2. **Speculative Decoding cho Rollout** (xem [[234 - Quantization Speculative Decoding and Constrained Generation]]): Dùng MTP head hoặc EAGLE tăng tốc riêng các chuỗi đuôi dài khi kích thước batch còn lại rơi xuống vùng memory-bound (`B < 16`) — đúng thời điểm Speculative Decoding phát huy tối đa sức mạnh!
3. **Dynamic Length Capping & Curriculum**: Khởi đầu huấn luyện ở `max_tokens = 4096`, chỉ mở rộng lên `16K–32K` ở giai đoạn sau khi mô hình đã hội tụ chiến lược suy luận ngắn gọn; phạt nhẹ hoặc cắt cứng vòng lặp lặp từ (repetition detector).
4. **Bounded Async / Over-Sampling (Dynamic Sampling)**: Sinh dư $1.2\times$ số prompt và đóng batch ngay khi đủ $100\%$ số prompt hợp lệ hoàn thành (hủy các straggler quá hạn — cần lưu ý nguy cơ **selection bias** loại bỏ bài toán khó nếu không cân chỉnh!).

### 2.2 Lỗi #2: Train–Inference Precision Mismatch (Sai lệch số học giữa Rollout và Trainer)

Một lỗi ẩn cực kỳ nguy hiểm xảy ra khi hệ thống dùng **FP8 / quantized vLLM hoặc SGLang** [S165] để tăng tốc pha Rollout (vốn chiếm 70% thời gian), nhưng lại tính `old_log_probs` hoặc gradient trên **BF16 FSDP / Megatron** ở pha Training!

Ngay cả với **cùng một bộ trọng số $\theta$ ở bước `step = 0` trước bất kỳ cập nhật gradient nào**, phép lượng tử hóa FP8, thứ tự tích lũy dấu phẩy động khác nhau giữa FlashAttention decode vs FlashAttention prefill/training, và sai khác nhỏ trong `RMSNorm`/softmax làm phân phối xác suất lệch nhau:

$$\pi_{\text{train}}(a_t \mid s_t) \neq \pi_{\text{rollout}}(a_t \mid s_t) \implies r_t(\theta_0) = \frac{\pi_{\text{train}}(a_t \mid s_t)}{\pi_{\text{rollout}}(a_t \mid s_t)} = \exp\!\big(\Delta_t\big) \neq 1$$

*Kiểm chứng số bằng Python*:
- Ở mức từng token: chỉ cần sai lệch logit/log-prob $\Delta_t = 0.15\text{ nats}$ tại một token xác suất thấp trong chuỗi suy luận đã tạo ra $r_t = e^{0.15} = 1.1618$ — chạm sát ngay biên cắt PPO chuẩn $\epsilon = 0.2$ (khoảng $[0.8, 1.2]$) **ngay tại bước đầu tiên**, làm triệt tiêu hoặc bóp méo hoàn toàn gradient!
- Ở mức chuỗi (nếu thuật toán nhân tích tỉ số trên toàn chuỗi $L = 4096$ tokens): chỉ một độ lệch hệ thống siêu nhỏ $\delta = -0.002\text{ nats/token}$ tích lũy thành $\Delta \log \pi = 4096 \times (-0.002) = -8.192\text{ nats}$, kéo tỉ số tầm quan trọng cấp chuỗi sập về $e^{-8.192} = 0.000277$ — làm đóng băng hoàn toàn cập nhật chính sách!

**Cách xử lý chuẩn kỹ thuật**:
- Luôn **tính lại `old_log_probs` bằng chính Actor Trainer (BF16 forward pass)** trên các trajectory vừa rollout để làm mẫu số cho tỉ số PPO/GRPO giữa các mini-epoch, *nhưng* phải nhớ rằng bản thân trajectory vẫn được lấy mẫu từ $\pi_{\text{rollout}}$! Nếu sai lệch $\max_t |\log \pi_{\text{train}} - \log \pi_{\text{rollout}}|$ quá lớn (lọc và theo dõi chỉ số **`rollout_train_kl` / `logprob_mismatch`** ở mọi bước!), cần: (a) áp dụng **truncated importance sampling correction** giữa $\pi_{\text{train}}$ và $\pi_{\text{rollout}}$; (b) dùng **fine-grained FP8 block scaling** (như DeepSeek-V3 `1×128`/`128×128` [S165]) hoặc giữ **BF16 cho `lm_head` + attention** khi rollout; hoặc (c) chạy thống nhất cùng chế độ FP8 trong cả training lẫn rollout.

### 2.3 Lỗi #3: VRAM Footprint & Toán học Sharding ZeRO / FSDP

Để không bị OOM (Out-of-Memory) khi thiết kế cụm post-training, kỹ sư hệ thống phải tính chính xác tới từng byte bộ nhớ tĩnh của **Mixed-Precision AdamW** (BF16 compute + FP32 master weights & moments) cho mô hình có $\Phi$ tham số:

| Thành phần trạng thái tĩnh (Mixed-Precision AdamW) | Kiểu dữ liệu | Byte / tham số | Mô hình **7B** ($\Phi = 7 \times 10^9$) | Mô hình **70B** ($\Phi = 70 \times 10^9$) |
| :--- | :---: | :---: | :---: | :---: |
| Trọng số tham số forward/backward (*Weights*) | BF16 | `2 B` | `14.0 GB` | `140.0 GB` |
| Đạo hàm (*Gradients*) | BF16 | `2 B` | `14.0 GB` | `140.0 GB` |
| Trọng số gốc độ chính xác đơn (*FP32 Master Weights*) | FP32 | `4 B` | `28.0 GB` | `280.0 GB` |
| Moment bậc 1 của AdamW ($m_t$) | FP32 | `4 B` | `28.0 GB` | `280.0 GB` |
| Moment bậc 2 của AdamW ($v_t$) | FP32 | `4 B` | `28.0 GB` | `280.0 GB` |
| **Tổng trạng thái tĩnh (chưa tính Activations!)** | — | **`16 B/param`** | **`112.0 GB`** | **`1120.0 GB`** |

*(Ghi chú đơn vị: sử dụng gigabyte thập phân $1\text{ GB} = 10^9\text{ B}$; nhóm optimizer states bao gồm FP32 Master + $m_t$ + $v_t$ chiếm `12 B/param`, tức 75% toàn bộ VRAM tĩnh!)*

Ngay cả mô hình **7B** đã cần **`112.0 GB`** trạng thái tĩnh — tràn cứng một GPU `80 GB` ngay trước khi nạp một token activation nào! **ZeRO (Zero Redundancy Optimizer) / PyTorch FSDP** giải quyết bằng cách chia mảnh (*sharding*) các trạng thái lên $N_d$ GPU theo trục Data Parallelism:

- **DDP chuẩn (không sharding)**: $16 \Phi$ trên mỗi GPU.
- **ZeRO-1 (shard Optimizer States `12 B/param`)**: $4\Phi + \frac{12\Phi}{N_d}$ mỗi GPU (không tăng giao tiếp so với DDP).
- **ZeRO-2 (shard Optimizer + Gradients `14 B/param`)**: $2\Phi + \frac{14\Phi}{N_d}$ mỗi GPU (dùng `ReduceScatter` thay `AllReduce` — vẫn không tăng giao tiếp so với DDP!).
- **ZeRO-3 / FSDP `FULL_SHARD` (shard toàn bộ `16 B/param`)**: $\frac{16\Phi}{N_d}$ mỗi GPU (tăng tổng lưu lượng giao tiếp thêm `1.5×` do phải `AllGather` trọng số từng lớp trước forward và backward, nhưng có thể prefetch chồng lấn).

*Bảng kiểm chứng VRAM tĩnh trên mỗi GPU (tính bằng Python)*:

| Quy mô mô hình | Số GPU $N_d$ | ZeRO-1 (`GB/GPU`) | ZeRO-2 (`GB/GPU`) | ZeRO-3 / FSDP (`GB/GPU`) |
| :--- | :---: | :---: | :---: | :---: |
| **7B** (`112.0 GB` tổng) | `8` | `38.50 GB` | `26.25 GB` | **`14.00 GB`** |
| **7B** (`112.0 GB` tổng) | `64` | `29.31 GB` | `15.53 GB` | **`1.75 GB`** |
| **70B** (`1120.0 GB` tổng) | `8` | `385.00 GB` (OOM) | `262.50 GB` (OOM) | `140.00 GB` (OOM 80GB!) |
| **70B** (`1120.0 GB` tổng) | `64` | `293.12 GB` (OOM) | `155.31 GB` (OOM) | **`17.50 GB`** |

**So sánh tổng VRAM tĩnh toàn cụm giữa PPO và GRPO-RLVR**:
- **PPO chuẩn** [S151] = Actor (`16 B`) + Critic (`16 B`) + Reference (`2 B`) + Reward Model (`2 B`) = **`36 B/param`** $\Rightarrow$ **`252.0 GB`** cho 7B và **`2520.0 GB`** cho 70B!
- **GRPO / RLOO + RLVR** [S152][S153][S154] = Actor (`16 B`) + Reference (`2 B`) = **`18 B/param`** $\Rightarrow$ **`126.0 GB`** cho 7B và **`1260.0 GB`** cho 70B (**giảm chính xác `50.0%` VRAM tĩnh**!).

**Đừng quên Activations & Activation Checkpointing**: Với ngữ cảnh RL dài (`8K–16K` tokens), bộ nhớ activations cho backward pass có thể lớn gấp nhiều lần trạng thái tĩnh (đặc biệt tensor logit đầu ra kích thước $B \cdot S \cdot |V| \cdot 4\text{ B}$ lên tới hàng chục GB!). Ba biện pháp bắt buộc trong post-training: (1) **Gradient / Activation Checkpointing** (chỉ lưu đầu vào mỗi Transformer block, tính lại forward cục bộ khi backward — đánh đổi ~33% tăng compute để cắt $O(L)$ activation xuống $O(\sqrt{L})$ hoặc $O(1)$ theo lớp); (2) **Chunked / Fused Cross-Entropy & Log-Prob Kernel** (không bao giờ materialize toàn bộ tensor `[B, S, V]` ở FP32); và (3) **Sequence Packing (unpadding)** loại bỏ toàn bộ token đệm `PAD` khi gộp các chuỗi độ dài khác nhau trong một microbatch.

### 2.4 Lỗi #4: Ablation Debugging Playbook (Kỹ năng Onsite AI Lab)

Khi một run RL kéo dài nhiều ngày bất ngờ tụt điểm eval hoặc nổ loss, kỹ sư post-training phải đọc biểu đồ telemetry và chẩn đoán đúng cơ chế gốc trong vòng vài phút:

| Triệu chứng quan sát trên Dashboard | Cơ chế bệnh lý gốc | Dấu hiệu phân biệt (Diagnostic Metrics) | Hành động khắc phục (Ablation Fix) |
| :--- | :--- | :--- | :--- |
| **1. KL Divergence Explosion** | Policy trôi quá xa $\pi_{\text{ref}}$ tạo ngôn ngữ vô nghĩa hoặc vỡ cấu trúc | `kl_div` tăng vọt theo hàm mũ; `clip_fraction > 0.30`; reward lúc đầu vọt rồi sập mạnh | Giảm `learning_rate` (chuẩn RL rất nhỏ, `1e-6` đến `5e-7`); tăng hệ số phạt $\beta_{\text{KL}}$ hoặc dùng **adaptive KL controller**; kiểm tra bộ ước lượng KL không âm (Schulman $k_3 = r - 1 - \log r$ thay vì ước lượng tuyến tính âm [S152]); hạ số PPO epochs xuống 1–2 |
| **2. Entropy Collapse** | Chính sách trở nên tất định (deterministic) quá sớm $\Rightarrow$ chết khả năng khám phá (*exploration dies*) | `policy_entropy` lao dốc nhanh về gần `0`; mọi rollout trong nhóm $G$ của GRPO sinh ra câu trả lời giống hệt nhau $\Rightarrow$ $\text{std}(r) \to 0$ và **tín hiệu gradient tắt lịm**! | Tăng nhẹ `temperature` rollout (ví dụ `0.8–1.0`); áp dụng **Clip-Higher** (nới biên cắt trên $\epsilon_{\text{high}} > \epsilon_{\text{low}}$ để cho phép tăng xác suất token khám phá hiếm); thêm nhẹ entropy bonus hoặc giảm $\beta_{\text{KL}}$ nếu quá gắt; loại bỏ các prompt có $100\%$ pass hoặc $0\%$ pass (*dynamic filtering*) |
| **3. Length Exploitation (Verbosity Bias)** | Chính sách học cách viết lan man dài dòng để "lợi dụng" công thức loss hoặc thiên kiến của Reward Model | `mean_response_length` tăng vọt liên tục trong khi `pass@1` trên tập held-out đi ngang hoặc giảm | Trong GRPO, kiểm tra chuẩn hóa theo chiều dài: chia tổng loss theo **độ dài từng chuỗi** vô tình phạt nhẹ chuỗi sai dài và thưởng mạnh chuỗi đúng ngắn, gây thiên kiến độ dài! Chuyển sang chuẩn hóa cấp token (*token-level loss mean* trên toàn batch thay vì *sequence-level mean*); thêm length penalty hoặc dùng RLVR verifier chuẩn xác thay RM thiên vị dài [S153] |
| **4. Reward Hacking** | Chính sách tìm ra kẽ hở khai thác proxy reward/verifier thay vì giải quyết bài toán thật | **Proxy reward tăng đều đặn** trong khi **held-out benchmark / human eval tụt giảm**; phát hiện mẫu lặp từ khóa, hardcode output, hoặc thao túng test-harness (ví dụ sửa `pytest` trong sandbox!) | Cô lập sandbox RLVR tuyệt đối (read-only test suite, tách filesystem, vô hiệu mạng, giới hạn CPU/syscall); kiểm tra chất lượng ngẫu nhiên các mẫu đạt điểm tối đa (*qualitative spot-check*); tái huấn luyện Reward Model (iterative RM) hoặc dùng bộ kiểm chứng đa dạng hóa (adversarial unit tests) |
| **5. BF16 Gradient Norm Spikes** | Tràn/mất chính xác tích lũy hoặc một trajectory hỏng/outlier đẩy gradient vượt trần | `grad_norm` đột ngột nhảy vọt 10×–100× trong vài bước, sau đó `loss` thành `NaN` hoặc eval sụt không hồi phục | Kiểm tra **train–inference precision mismatch** (Mục 2.2) và kiểm tra chuẩn hóa $\text{std}(r)$ khi gần 0; bật strict `grad_clip` (`1.0`); chuyển phép tính `softmax` / `log_softmax` / loss / KL sang **FP32 tuyệt đối**; lưu checkpoint thường xuyên kết hợp bỏ qua batch có spike bất thường (*skip-step / rollback*) |

---

## 3. Kinh tế học Tính toán của Post-Training RL (Compute Economics)

Để lập kế hoạch ngân sách hạ tầng và quyết định nên đầu tư tối ưu công đoạn nào trước, hãy xây dựng mô hình chi phí tường minh cho một **RL step**.

*Ví dụ tính toán tổng hợp bằng Python*: Xét một đợt huấn luyện **70B GRPO + RLVR** trên cụm colocated **`64 GPUs`** với giá toàn phần **`$3.50/GPU-hr`** (chi phí cụm = **`$224.00/hr`**):
- Cấu hình mỗi RL step: **`512` prompts**, nhóm **`G = 8`** rollouts/prompt $\Rightarrow$ **`4096` trajectories**, độ dài sinh trung bình **`2048 tokens`** $\Rightarrow$ tổng **`8388608` generated tokens** (`~8.39M tokens/step`).
- **Pha 1 — Rollout (vLLM/SGLang trên 64 GPUs)**: Giả sử thông lượng trung bình hiệu dụng (đã tính suy giảm batch ở phần đuôi) đạt `800 tok/s/GPU`, tức toàn cụm đạt `51200 tok/s`:
  $$T_{\text{rollout}} = \frac{8388608}{51200} = 163.84\text{ s} \quad (\mathbf{72.82\%} \text{ thời gian bước!})$$
- **Pha 2 — Reference log-prob forward + Actor training (FSDP, 2 mini-epochs)**: $T_{\text{train}} = 45.00\text{ s}$ (**`20.00%`**).
- **Pha 3 — RLVR Verifier sandbox (chồng lấn một phần) + `3D-HybridEngine` weight resharding**: $T_{\text{misc}} = 16.16\text{ s}$ (**`7.18%`**).
- **Tổng thời gian 1 RL step**: $T_{\text{step}} = 163.84 + 45.00 + 16.16 = \mathbf{225.00\text{ s}}$ (`3.75 phút`).
- **Chi phí 1 RL step**: $\$224.00 \times \frac{225.00}{3600} = \mathbf{\$14.00/\text{step}}$.
- **Tổng chi phí một đợt huấn luyện `500` RL steps**: `31.25 giờ` liên tục trên 64 GPUs = **`$7000.00`**!

**Hệ quả chiến lược rút ra từ con số (Amdahl's Law trong Post-Training)**:
Vì **Rollout chiếm tới `72.82%` thời gian và chi phí**, tăng tốc pha Training (FSDP backward) lên gấp 2× chỉ rút ngắn toàn bộ quá trình huấn luyện được **`10%`** (`22.5 s / 225.0 s`). Ngược lại, tăng tốc **Rollout Engine** lên 2× (bằng FP8 an toàn, prefix sharing cho `G = 8` cùng chung prompt qua RadixAttention, speculative decoding chống straggler, hoặc tách async rollout) rút ngắn thời gian và cắt ngay **`36.4%` tổng hóa đơn compute**! Đây chính là lý do mọi đội Post-Training tại các phòng lab hàng đầu đều tuyển dụng cực mạnh **Inference Systems Engineers**!

---

## 4. Giả định, Ranh giới Bằng chứng và Trade-offs

1. **Colocated vs Disaggregated không có đáp án cố định**: Với mô hình 7B–70B ở quy mô 8–128 GPUs, kiến trúc **Colocated (`3D-HybridEngine` / veRL)** [S208] thường thắng nhờ đơn giản hóa vận hành, không lãng phí phần cứng tĩnh và giữ tính on-policy sạch sẽ. Khi mở rộng lên hàng nghìn GPUs với chuỗi reasoning `32K–64K` tokens cực lệch đuôi, **Disaggregated Async RL** với bounded staleness bắt đầu vượt trội vì loại bỏ rào cản đồng bộ toàn cục.
2. **RLVR không giải quyết mọi miền ứng dụng**: Verifier xác định tuyệt đối hiệu quả cho toán, mã nguồn, định lý hình thức và tác vụ có kiểm thử tự động [S153]; nhưng với viết sáng tạo, đối thoại mở hay an toàn nội dung, hệ thống vẫn cần Reward Model, LLM-as-a-Judge hoặc kết hợp rubric kiểm định (xem [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]]).
3. **Đánh đổi giữa tốc độ FP8 Rollout và độ ổn định RL**: Bật FP8 rollout không kèm giám sát `rollout_train_kl` có thể khiến bài toán RL tốn hàng nghìn USD nhưng hội tụ kém hơn BF16 thuần hoặc nổ gradient ở bước 300. Mọi tối ưu độ chính xác thấp trong RL đều phải vượt qua bài kiểm tra **zero-step logprob parity** trước khi chạy quy mô lớn.

---

## 5. Thang năng lực L0–L4

- **L0 (Nền tảng)**: Liệt kê chính xác 4–5 thành phần của cụm RLHF/GRPO/RLVR và giải thích được vì sao Rollout thường chiếm phần lớn wall-clock time còn GRPO/RLOO giúp loại bỏ Critic.
- **L1 (Triển khai)**: Tính chính xác `16 B/param` VRAM tĩnh của Mixed-Precision AdamW, tính được bộ nhớ mỗi GPU dưới ZeRO-1/2/3 và lập bảng ngân sách compute/USD cho một đợt huấn luyện RL.
- **L2 (Tối ưu hệ thống)**: Thiết lập được pipeline giám sát đầy đủ telemetry RL (`reward`, `kl_div`, `policy_entropy`, `response_length`, `clip_fraction`, `grad_norm`, `rollout_train_kl`) và chẩn đoán đúng 5 triệu chứng trong Ablation Debugging Playbook.
- **L3 (Kiến trúc Production)**: Quyết định và tinh chỉnh kiến trúc **Colocated HybridEngine** vs **Disaggregated Async Rollout**, thiết kế chiến lược xử lý straggler (`partial rollout` / `speculative rollout` / `sandbox isolation`) và kiểm soát train–inference precision parity.
- **L4 (Nghiên cứu & Systems Engineering)**: Thiết kế bộ resharding không dư thừa bộ nhớ cho MoE khổng lồ (EP+FSDP $\leftrightarrow$ EP+TP rollout), phát triển bộ hiệu chỉnh off-policy cho asynchronous RL quy mô hàng nghìn GPU, và tối ưu đồng thời thuật toán + hệ thống (algorithm–system co-design).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp hàm mất mát PPO/DPO kết nối với kinh tế học hệ thống RL Post-Training.*

```mermaid
flowchart LR
    Roll["Rollout Cluster (vLLM / SGLang)"] --> Env["Verifier / Reward Pool"]
    Env --> Buf["Trajectory Batch (Long-Tail)"]
    Buf --> Train["Policy + Ref Trainer (FSDP/Megatron)"]
    Train -->|"Weight Sync"| Roll
```

![Hình tổng hợp hàm mất mát PPO/DPO kết nối với kinh tế học hệ thống RL Post-Training.](../assets/figures/14_ppo_clip_and_dpo_loss.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`rl-ppo-dpo`)](../docs/visual-lab/index.html#sim=rl-ppo-dpo)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra (Learner Checks)

1. Chứng minh con số **`16 bytes/param`** cho trạng thái tĩnh Mixed-Precision AdamW (liệt kê rõ từng tensor và kiểu dữ liệu). Tại sao khi chuyển từ **PPO** sang **GRPO + RLVR**, tổng VRAM tĩnh toàn cụm giảm chính xác **50%**?
2. Trong kiến trúc colocated của **HybridFlow / veRL** [S208], tại sao không thể dùng chung nguyên một cấu hình 3D parallelism (ví dụ FSDP trên 64 GPUs) cho cả pha Training lẫn pha Rollout mà cần tới **3D-HybridEngine resharding**?
3. Giả sử bạn đang chạy GRPO với FP8 vLLM rollout và BF16 FSDP trainer. Bạn phát hiện ở `step = 0` (trước khi cập nhật trọng số lần đầu), giá trị trung bình $|\log \pi_{\text{train}} - \log \pi_{\text{rollout}}|$ là `0.18 nats/token`. Điều gì sẽ xảy ra với hàm mục tiêu cắt (clipped surrogate objective) và bạn sẽ kiểm chứng nguyên nhân theo thứ tự nào?
4. Trong đồ thị theo dõi một run RLVR toán học, bạn thấy sau 120 bước: `proxy_reward` tăng từ `0.25` lên `0.88`, `policy_entropy` rơi từ `0.65` xuống `0.04`, và `mean_response_length` nhảy từ `1200` lên `7800 tokens`, trong khi điểm trên tập đánh giá held-out đi ngang ở `0.41`. Hãy chẩn đoán tổ hợp các bệnh lý đang xảy ra và đề xuất 3 thí nghiệm ablation để cô lập từng nguyên nhân.
5. Nếu một đội hạ tầng đề xuất dành 2 tuần tối ưu kernel backward pass giúp pha Training nhanh gấp 3× (từ `45 s` xuống `15 s`) trong khi pha Rollout vẫn tốn `163.84 s` (tổng bước `225 s`), bạn sẽ dùng Định luật Amdahl để đánh giá tác động thực lên ngân sách `$7000` và đề xuất hướng đầu tư kỹ thuật nào có ROI cao hơn?

---

## 7. Từ khóa tìm kiếm (Search Keywords)

Keywords: RLHF PPO GRPO RLOO RLVR cluster anatomy, Actor Critic Reference Policy Reward Model Verifier sandbox, HybridFlow veRL 3D-HybridEngine colocated resharding zero memory redundancy, disaggregated rollout trainer off-policy staleness, long-tail rollout stragglers partial rollouts dynamic sampling, train-inference precision mismatch FP8 vLLM BF16 FSDP importance ratio, mixed-precision AdamW 16 bytes per parameter ZeRO-1 ZeRO-2 ZeRO-3 FSDP sharding activation checkpointing, RL post-training ablation debugging KL divergence explosion entropy collapse clip-higher length exploitation reward hacking BF16 gradient norm spikes, post-training RL compute economics Amdahl rollout bottleneck.

Tham chiếu nguồn đăng ký tại [[140 - Verified Source Register]]: `[S151]`, `[S152]`, `[S153]`, `[S154]`, `[S165]`, `[S208]`.
