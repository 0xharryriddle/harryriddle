---
title: 234 - Quantization Speculative Decoding and Constrained Generation
tags: [ai-inference, quantization, speculative-decoding, constrained-decoding, fp8, awq, smoothquant, xgrammar]
aliases: [Quantization Speculative Decoding and Structured Output]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Quantization, Speculative Decoding và Constrained Generation

Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]], [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]], [[205 - Information Theory Entropy KL Divergence and Fisher Information]]. Điều hướng trung tâm tại [[230 - AI Inference and Post-Training Engines Hub]] và [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]. Bài tập và câu hỏi phỏng vấn tương ứng nằm tại [[252 - Math Quant Distributed and Inference Practice Problems]] và [[251 - Master Onsite Diagnostic and Specialist Interview Questions]].

Sau khi tối ưu Attention kernel và scheduler ở cấp batching, bài toán suy luận LLM vẫn đụng ba giới hạn vật lý gốc rễ:
1. **Băng thông HBM khi Decode (Memory-Bandwidth Wall)**: mỗi token sinh ra ở batch nhỏ buộc GPU đọc toàn bộ trọng số mô hình từ HBM chỉ để thực hiện vài phép nhân-cộng (low arithmetic intensity).
2. **Tính tuần tự tự hồi quy (Autoregressive Serial Bottleneck)**: GPU còn thừa hàng trăm TFLOPS Tensor Core nhưng không thể sinh token $t+1$ trước khi xong token $t$.
3. **Tính hợp lệ cú pháp đầu ra (Structured Output Overhead)**: ứng dụng agentic và gọi công cụ (tool calling) đòi hỏi JSON Schema, Regex hoặc Context-Free Grammar (CFG) hợp lệ 100%, nhưng lọc toàn bộ từ vựng $V \sim 10^5$ ở từng bước có thể làm hỏng hoàn toàn TPOT SLO.

Ba kỹ thuật cốt lõi giải quyết trực diện ba nút cổ chai này — và ghép nối trực tiếp với nhau trong mọi production serving engine hiện đại — là **Low-Precision Quantization**, **Lossless Speculative Decoding**, và **Compiled Constrained Decoding**.

---

## 1. Toán học Quantization độ chính xác thấp và vật lý Kernel

### 1.1 Affine (Asymmetric) vs Symmetric Quantization và chi phí GEMM

Quantization ánh xạ tensor thực $x \in \mathbb{R}$ sang lưới số nguyên $b$-bit (ví dụ INT8 hoặc INT4) thông qua hệ số tỉ lệ (*scale*) $s > 0$ và điểm không (*zero-point*) $z \in \mathbb{Z}$:

- **Affine (Asymmetric) Quantization** trên miền số nguyên $[q_{\min}, q_{\max}]$ (với INT4 không dấu là $[0, 15]$):
  $$s = \frac{x_{\max} - x_{\min}}{q_{\max} - q_{\min}}, \qquad z = \text{clamp}\!\left(\text{round}\!\left(-\frac{x_{\min}}{s}\right), q_{\min}, q_{\max}\right)$$
  $$q = \text{clamp}\!\left(\text{round}\!\left(\frac{x}{s}\right) + z,\; q_{\min},\; q_{\max}\right), \qquad \hat{x} = s \cdot (q - z)$$
- **Symmetric Quantization** cố định $z = 0$ trên miền đối xứng $[-q_{\max}, q_{\max}]$ (với INT4 có dấu là $[-7, 7]$ hoặc dùng $[-8, 7]$ trong triển khai asymmetric-bound hai bù):
  $$s = \frac{\max(|x|)}{q_{\max}}, \qquad q = \text{clamp}\!\left(\text{round}\!\left(\frac{x}{s}\right),\; -q_{\max},\; q_{\max}\right), \qquad \hat{x} = s \cdot q$$

Tại sao chọn Symmetric vs Asymmetric lại tạo khác biệt lớn ở mức CUDA kernel? Hãy khai triển tích vô hướng giữa activation vector $x$ và weight vector $w$ có chiều dài $K$:

$$\sum_{k=1}^{K} x_k w_k \approx s_x s_w \sum_{k=1}^{K} (q_{x,k} - z_x)(q_{w,k} - z_w) = s_x s_w \left(\underbrace{\sum_{k=1}^{K} q_{x,k} q_{w,k}}_{\text{INT Tensor Core}} - z_w \sum_{k=1}^{K} q_{x,k} - z_x \sum_{k=1}^{K} q_{w,k} + K z_x z_w\right)$$

Hai hệ quả thiết kế rút ra ngay từ khai triển trên:
- Nếu $z_w \neq 0$, số hạng $-z_w \sum_k q_{x,k}$ phụ thuộc dữ liệu runtime nên GPU phải tính thêm tổng hàng activation cho mỗi token; với weight tĩnh, $z_x \sum_k q_{w,k}$ có thể tiền tính offline nhưng vẫn tăng áp lực register/epilogue.
- Khi cả hai là Symmetric ($z_x = z_w = 0$), phép nhân ma trận rút gọn hoàn toàn về `INT GEMM` cộng một lần nhân hệ số `s_x * s_w` ở epilogue.

### 1.2 Ví dụ tính toán tổng hợp: Symmetric vs Asymmetric INT4

*Ví dụ tổng hợp (synthetic numerical example)*: Xét một nhóm trọng số lệch về phía dương $w = [-0.20, 0.15, 0.42, 0.78, 1.10, 1.48]$ lượng tử hóa về INT4:

| Chế độ INT4 | Scale $s$ | Zero-point $z$ | Vector lượng tử $q$ | Vector giải lượng tử $\hat{w}$ | Sai số cực đại | MSE |
| :--- | :---: | :---: | :--- | :--- | :---: | :---: |
| Symmetric $[-7, 7]$ | `0.211429` | `0` | `[-1, 1, 2, 4, 5, 7]` | `[-0.2114, 0.2114, 0.4229, 0.8457, 1.0571, 1.4800]` | `0.065714` | `0.001678` |
| Asymmetric $[0, 15]$ | `0.112000` | `2` | `[0, 3, 6, 9, 12, 15]` | `[-0.2240, 0.1120, 0.4480, 0.7840, 1.1200, 1.4560]` | `0.038000` | `0.000633` |

Trong trường hợp phân phối lệch tâm, Symmetric lãng phí trọn dải giá trị âm `[-7, -2]` (6 trên 15 mức biểu diễn), khiến bước lưới rộng gần gấp đôi (`0.211429` so với `0.112000`). Asymmetric giảm MSE xuống **2.65 lần** (`0.001678 / 0.000633`). Ngược lại, khi trọng số gần đối xứng quanh 0, lợi ích độ chính xác của Asymmetric rất nhỏ trong khi phải trả thêm metadata $z$ và phép trừ trong kernel.

### 1.3 Độ mịn Scaling (Granularity) và tác động lên Roofline

Độ chính xác và chi phí metadata phụ thuộc trực tiếp vào phạm vi chia sẻ scale $s$:
1. **Per-Tensor**: 1 scale cho toàn bộ ma trận $W \in \mathbb{R}^{C_{\text{out}} \times C_{\text{in}}}$. Metadata gần bằng 0 nhưng chỉ một outlier duy nhất sẽ phá hỏng độ phân giải toàn ma trận.
2. **Per-Channel (Per-Token / Per-Row)**: 1 scale cho mỗi hàng đầu ra của $W$ (và/hoặc mỗi token của $X$). Phép nhân scale vẫn đưa được ra ngoài epilogue GEMM (`s_token * s_out_channel`).
3. **Per-Group (Sub-channel, điển hình `group_size = 128`)**: mỗi vector 128 phần tử dọc chiều rút gọn $K$ giữ riêng một scale (và tùy chọn zero-point). Không thể kéo scale ra ngoài toàn bộ chiều $K$, nên kernel phải dequantize từng tile trong shared memory hoặc register.

Hãy kiểm chứng hiệu ứng Roofline bằng *mô hình lý thuyết tổng hợp (synthetic theoretical roofline model)* cho một dense LLM 70B tham số trên GPU có băng thông HBM `3350 GB/s` (theo hệ thập phân $1\text{ GB} = 10^9\text{ B}$), ở trạng thái decode batch nhỏ bị nghẽn băng thông đọc trọng số:

- **FP16 baseline** (`2.0 B/param`): dung lượng trọng số $= 70 \times 2.0 = 140.00\text{ GB}$. Trần thời gian đọc HBM $= 140.00 / 3350 = 41.79\text{ ms/token}$ (trần thông lượng `23.93 tok/s`).
- **W4A16 Symmetric, `group_size = 128`**: `0.5 B/param` cho trọng số INT4 cộng `2 B / 128 = 0.015625 B/param` cho scale FP16 $\Rightarrow$ **`4.125 bits/param`** (`0.515625 B/param`). Tổng dung lượng $= 36.09375\text{ GB}$ (nén `3.879×`). Trần đọc HBM giảm xuống `10.77 ms/token` (`92.81 tok/s`).
- **W4A16 Asymmetric, `group_size = 128`**: `0.5 B/param` trọng số cộng `4 B / 128 = 0.03125 B/param` (nếu lưu cả scale và zero-point ở FP16) $\Rightarrow$ **`4.250 bits/param`** (`0.53125 B/param`). Tổng dung lượng $= 37.18750\text{ GB}$ (nén `3.765×`). Trần đọc HBM $= 11.10\text{ ms/token}$ (`90.08 tok/s`).

**Phân biệt sinh tử theo pha phục vụ (Prefill vs Decode)**:
- **Weight-only Quantization (`W4A16`)** giải quyết trực diện **Decode memory-bandwidth wall** vì cắt gần 4× lưu lượng HBM; tuy nhiên trong **Prefill compute-bound**, phép nhân ma trận vẫn chạy trên FP16 Tensor Core sau khi dequantize nên không tăng đỉnh FLOPS (thậm chí tốn thêm ALU/register để giải nén nếu kernel chưa tối ưu).
- **Weight-Activation Quantization (`W8A8` INT8 hoặc `FP8`)** mở khóa **INT8 / FP8 Tensor Cores** có thông lượng FLOPS đỉnh cao gấp 2× so với FP16/BF16, đồng thời giảm 2× lưu lượng HBM — tăng tốc cả Prefill compute-bound lẫn Decode batch lớn [S165][S204].

---

## 2. Bệnh lý Activation Outlier và các phương pháp Quantization hiện đại

### 2.1 SmoothQuant (W8A8): Di chuyển độ khó từ Activation sang Weight

Nghiên cứu trên LLM từ quy mô $\ge 6.7\text{B}$ tham số cho thấy một hiện tượng hệ thống: **activation outliers** xuất hiện cố định ở một tập rất nhỏ các feature channels với biên độ lớn gấp 10×–100× các channel bình thường, trong khi trọng số $W$ phân bố khá phẳng và đều [S204].

*Ví dụ tổng hợp*: Nếu một tensor activation có một channel đạt $|X_j| = 64.0$ trong khi các channel bình thường nằm trong $[-0.5, 0.5]$, lượng tử hóa per-tensor INT8 có bước lưới $s = 64.0 / 127 = 0.503937$. Khi đó toàn bộ dải $[-0.5, 0.5]$ của hàng nghìn channel bình thường bị ép vào đúng 3 mức $\{-1, 0, 1\}$ — gây sụp đổ perplexity ngay lập tức.

**SmoothQuant** khai thác tính bất biến đại số của phép nhân ma trận với ma trận đường chéo $S = \text{diag}(s_1, \dots, s_{C_{\text{in}}})$ [S204]:

$$Y = X W = \left(X \operatorname{diag}(s)^{-1}\right)\left(\operatorname{diag}(s) W\right) = \hat{X} \hat{W}$$

Hệ số làm mượt cho từng channel $j$ được xác định bởi tham số di chuyển $\alpha \in [0, 1]$ (thường $\alpha = 0.5$ cho phần lớn LLM):

$$s_j = \frac{\max(|X_j|)^{\alpha}}{\max(|W_j|)^{1-\alpha}}$$

*Kiểm chứng số tổng hợp*: Với channel $j$ có $\max(|X_j|) = 64.0$, $\max(|W_j|) = 0.25$ và $\alpha = 0.5$:
$$s_j = \frac{64.0^{0.5}}{0.25^{0.5}} = \frac{8.0}{0.5} = 16.0$$
Sau biến đổi tương đương toán học: $\max(|\hat{X}_j|) = 64.0 / 16.0 = 4.0$ và $\max(|\hat{W}_j|) = 16.0 \times 0.25 = 4.0$. Bước lượng tử INT8 trên activation giảm 16 lần từ `0.503937` xuống `0.031496`! Quan trọng hơn, hệ số $\operatorname{diag}(s)^{-1}$ được gộp thẳng vào trọng số của lớp `LayerNorm`/`RMSNorm` đứng ngay trước đó (weight folding), còn $\operatorname{diag}(s)$ gộp offline vào $W$, nên chi phí runtime gần như bằng 0 [S204].

### 2.2 AWQ (W4A16) vs GPTQ và Fused Dequantization GEMM (Marlin / CUTLASS)

Khi nén trọng số xuống **4-bit (W4A16)**, chỉ bảo toàn các trọng số có độ lớn $|w_{ij}|$ lớn nhất là **sai lầm** [S203]. Xét sai số đầu ra của một kênh đầu vào $j$:

$$\Delta y_i = \Delta w_{ij} \cdot x_j, \qquad \text{Err}(Q(w_{ij}) x_j) = s \cdot \text{RoundErr}\!\left(\frac{w_{ij}}{s}\right) \cdot x_j$$

Sai số đầu ra tỉ lệ thuận với biên độ **activation** $|x_j|$, không phải chỉ $|w_{ij}|$. **AWQ (Activation-aware Weight Quantization)** phát hiện rằng chỉ cần bảo vệ khoảng **1% salient weight channels** — được nhận diện từ phân bố độ lớn activation trên một tập hiệu chuẩn nhỏ — là giữ gần như nguyên vẹn chất lượng mô hình [S203]. Thay vì lưu hỗn hợp FP16 + INT4 gây rối loạn truy cập bộ nhớ GPU (mixed-precision uncoalesced access), AWQ nhân phóng đại các salient channel lên $s_j > 1$ trước khi lượng tử hóa:

$$Q(w \cdot s) \cdot \frac{x}{s}, \qquad \text{sai số tương đối giảm theo hệ số } \frac{1}{s} \text{ nếu } s \text{ không làm tăng scale } s_{\text{group}}$$

Vì AWQ chỉ tìm một vector scale per-channel đơn giản theo tiêu chí tối ưu hóa lưới (grid search) mà không cập nhật lại từng giá trị trọng số theo tập calibration, AWQ tránh được hiện tượng **overfitting vào tập calibration** khi triển khai trên đa miền (code, toán, hội thoại đa ngôn ngữ) [S203].

So sánh cơ chế và trade-off với **GPTQ**:
- **GPTQ** giải bài toán tối ưu bậc hai theo từng lớp $\arg\min_{\hat{W}} \| W X - \hat{W} X \|_2^2$ bằng ma trận Hessian xấp xỉ $H = 2 X X^T$. Khi lượng tử hóa cột $q$, GPTQ dùng nghịch đảo Hessian $H^{-1}$ (thông qua phân rã Cholesky) để bù đắp sai số sang các cột chưa lượng tử hóa còn lại. GPTQ thường đạt perplexity rất thấp trên cùng phân phối calibration nhưng dễ nhạy với phân phối lệch (out-of-distribution) và tốn thời gian calibration lớn hơn AWQ.
- **Tốc độ thực tế phụ thuộc vào Fused Dequantization Kernel**: lưu W4A16 vô nghĩa nếu engine đọc INT4 từ HBM, dequantize ra FP16 ghi lại xuống HBM, rồi mới gọi `cuBLAS`! Các kernel chuyên dụng như **Marlin** và **CUTLASS mixed-input GEMM** nạp trọng số 4-bit đã đóng gói (packed bit-interleaved layout) trực tiếp vào shared memory/registers, dùng các chuỗi lệnh thao tác bit (`LOP3`, `PRMT` trên NVIDIA GPU) để chuyển đổi INT4 $\rightarrow$ FP16 *ngay trong thanh ghi* (in-register dequantization) và đẩy thẳng vào lệnh Tensor Core `mma.sync` song song với quá trình prefetch HBM bất đồng bộ (`cp.async` / TMA).

### 2.3 FP8 (E4M3 / E5M2), DeepSeek-V3 Block Scaling, FP4 và FP8 KV-Cache

Số dấu phẩy động 8-bit (**FP8**) chuẩn hóa hai định dạng chính với đánh đổi trực tiếp giữa **độ chính xác (mantissa)** và **dải động (exponent)** [S165]:

| Định dạng FP8 | Bit (S / E / M) | Bias | Giá trị chuẩn cực đại | Giá trị chuẩn dương cực tiểu | Ứng dụng chuẩn |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **E4M3** | `1 / 4 / 3` | `7` | `448.0` (không có Inf; NaN = `S.1111.111`) | `0.015625` ($2^{-6}$) | Weights, Activations, Forward GEMM, KV-cache [S165] |
| **E5M2** | `1 / 5 / 2` | `15` | `57344.0` (Inf/NaN chuẩn IEEE) | `6.1035e-5` ($2^{-14}$) | Gradients trong backward pass cần dải động rộng [S165] |

Một nút thắt lớn của FP8 thế hệ trước (delayed per-tensor scaling) là chỉ cần một outlier vượt `448.0` hoặc underflow dưới `0.015625` trong toàn bộ tensor sẽ làm mất độ chính xác hoặc tràn số (overflow). **DeepSeek-V3** giải quyết vấn đề này bằng **fine-grained FP8 quantization** [S200]:
- **Activation**: nhóm theo **tile `1×128`** (1 token $\times$ 128 chiều kênh), mỗi tile dùng 1 scale FP32 (`32 / 128 = 0.2500 bits/element`).
- **Weight**: nhóm theo **block `128×128`**, mỗi block dùng 1 scale FP32 (`32 / 16384 = 0.001953 bits/element` — chi phí lưu trữ gần bằng 0).
- **High-Precision Accumulation**: vì bộ tích lũy Tensor Core FP8 trên kiến trúc Hopper có độ rộng mantissa nội bộ giới hạn, DeepSeek-V3 cứ sau mỗi bước rút gọn $N_C = 128$ (tương ứng 4 lệnh WGMMA) lại đẩy tổng từng phần lên thanh ghi FP32 trên CUDA Core để nhân scale block và cộng dồn chính xác [S200].

Ở thế hệ mới hơn (Blackwell), **FP4 / NVFP4** (Microscaling FP4 với block size 16 và scale E4M3) cắt tiếp 2× dung lượng trọng số so với FP8 và mở khóa FP4 Tensor Core, nhưng yêu cầu kiểm soát gắt gao sai số tích lũy trên các lớp nhạy cảm (embedding, `lm_head`, router MoE, attention output) — thường giữ nguyên BF16/FP8 cho các lớp nhạy cảm này.

Cuối cùng, **FP8 KV-Cache** (lưu K và V ở định dạng E4M3 với per-head hoặc per-tensor static/dynamic scale) cắt đúng **50% dung lượng VRAM của KV-cache** và **50% băng thông đọc KV** trong pha Decode — trực tiếp nhân đôi kích thước batch tối đa (concurrency) mà không cần chạm vào trọng số mô hình (xem thêm phân tích VRAM KV-cache tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] và [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]).

---

## 3. Speculative Decoding: Tăng tốc không mất mát (Lossless Acceleration)

### 3.1 Vật lý Roofline: Vì sao xác minh $\gamma$ token gần như "miễn phí"?

Trong pha Decode với batch nhỏ (ví dụ $B = 1 \dots 8$), mô hình mục tiêu (*target model* $M_p$) bị nghẽn hoàn toàn bởi **băng thông đọc trọng số HBM**. Số byte trọng số đọc từ HBM cho 1 token đầu vào hay cho $\gamma + 1$ token chạy song song trong một lượt forward là **như hệt nhau**, trong khi Tensor Core vốn đang rỗi hơn 90% thời gian!

Do đó, nếu một mô hình nháp (*draft model* $M_q$) nhẹ hơn nhiều có thể đoán trước $\gamma$ token ứng viên $x_1, \dots, x_\gamma$ trong thời gian nhỏ, ta đẩy cả chuỗi $\gamma$ token đó vào $M_p$ để **chấm điểm song song trong đúng MỘT lượt forward** (giống mini-prefill). Chìa khóa là cơ chế chấp nhận/từ chối phải đảm bảo phân phối xác suất đầu ra **khớp tuyệt đối (exact lossless)** với $M_p$, không phải xấp xỉ!

### 3.2 Chứng minh đại số Exact Lossless Rejection Sampling (Leviathan et al.)

Xét một vị trí sinh token tại ngữ cảnh hiện tại, trong đó target model cho phân phối $p(x)$ và draft model cho phân phối $q(x)$ trên từ vựng $\mathcal{V}$ [S201]. Thuật toán lấy mẫu bác bỏ (*modified rejection sampling*) vận hành như sau:

1. Lấy mẫu một token nháp $x \sim q(x)$ và một biến ngẫu nhiên $u \sim \text{Uniform}(0, 1)$.
2. **Chấp nhận** $x$ nếu $u \le \min\!\left(1, \frac{p(x)}{q(x)}\right)$ (tức là với xác suất $\min\!\left(1, \frac{p(x)}{q(x)}\right)$).
3. Nếu **bị từ chối** (ở vị trí từ chối đầu tiên trong chuỗi $\gamma$ token nháp, hủy toàn bộ các token nháp phía sau), lấy mẫu một token hiệu chỉnh từ phân phối phần dư (*residual distribution*):
   $$p'(x) = \operatorname{norm}\!\big(\max(0,\; p(x) - q(x))\big) = \frac{\max(0,\; p(x) - q(x))}{\sum_{y \in \mathcal{V}} \max(0,\; p(y) - q(y))}$$
4. Nếu toàn bộ $\gamma$ token nháp đều được chấp nhận, tận dụng luôn logit ở vị trí thứ $\gamma + 1$ (đã tính sẵn trong cùng một forward pass!) để lấy mẫu thêm 1 **bonus token** trực tiếp từ $p(x_{\gamma+1} \mid \dots)$ [S201]. Do đó, mỗi bước xác minh sinh tối thiểu `1` token và tối đa $\gamma + 1$ token!

**Chứng minh phân phối biên đầu ra $P(Y = x) \equiv p(x)$ với mọi $x \in \mathcal{V}$**:

Đầu tiên, tính tổng xác suất chấp nhận $\beta$ trên toàn bộ từ vựng:
$$\beta = \sum_{y \in \mathcal{V}} q(y) \min\!\left(1, \frac{p(y)}{q(y)}\right) = \sum_{y \in \mathcal{V}} \min\!\big(q(y), p(y)\big)$$

Suy ra xác suất bị từ chối $1 - \beta$ thỏa mãn đồng nhất thức quan trọng:
$$1 - \beta = 1 - \sum_{y \in \mathcal{V}} \min\!\big(q(y), p(y)\big) = \sum_{y \in \mathcal{V}} \Big(p(y) - \min\!\big(q(y), p(y)\big)\Big) = \sum_{y \in \mathcal{V}} \max\!\big(0,\; p(y) - q(y)\big)$$

Mẫu số chuẩn hóa của $p'(x)$ **chính xác bằng $1 - \beta$**! Bây giờ cộng hai con đường loại trừ lẫn nhau dẫn đến đầu ra $Y = x$ (được chấp nhận trực tiếp HOẶC bị từ chối rồi lấy mẫu lại từ $p'$):

$$\begin{aligned}
P(Y = x) &= P(\text{accept} \land X_{\text{draft}} = x) + P(\text{reject}) \cdot p'(x) \\
&= q(x) \min\!\left(1, \frac{p(x)}{q(x)}\right) + (1 - \beta) \cdot \frac{\max(0,\; p(x) - q(x))}{1 - \beta} \\
&= \min\!\big(q(x), p(x)\big) + \max\!\big(0,\; p(x) - q(x)\big)
\end{aligned}$$

Kiểm tra cả hai trường hợp:
- Nếu $q(x) \le p(x)$: $\min(q(x), p(x)) + (p(x) - q(x)) = q(x) + p(x) - q(x) = p(x)$.
- Nếu $q(x) > p(x)$: $\min(q(x), p(x)) + 0 = p(x)$.

Vậy $P(Y = x) = p(x)$ **tuyệt đối chính xác** với mọi $x \in \mathcal{V}$, kể cả khi dùng temperature sampling, top-$p$ hay top-$k$ (áp dụng trên phân phối đã cắt gọn tương ứng) [S201]. Hơn nữa, $1 - \beta = D_{\text{TV}}(p, q)$ chính là khoảng cách biến thiên toàn phần (Total Variation Distance) giữa $p$ và $q$ (xem [[205 - Information Theory Entropy KL Divergence and Fisher Information]]).

*Kiểm chứng số tổng hợp trên từ vựng 3 token $\{A, B, C\}$*:
- Target $p = [0.50, 0.30, 0.20]$, Draft $q = [0.25, 0.50, 0.25]$.
- Xác suất chấp nhận $\min(1, p/q)$: $A: 1.0$, $B: 0.6$, $C: 0.8$.
- Tổng chấp nhận $\beta = 0.25 + 0.30 + 0.20 = 0.75$, xác suất từ chối $1 - \beta = 0.25$.
- Phân phối phần dư: $\max(0, p - q) = [0.25, 0.0, 0.0] \Rightarrow p' = [1.0, 0.0, 0.0]$.
- Đầu ra biên: $P(Y=A) = 0.25 \times 1.0 + 0.25 \times 1.0 = 0.50$; $P(Y=B) = 0.50 \times 0.6 + 0 = 0.30$; $P(Y=C) = 0.25 \times 0.8 + 0 = 0.20$. Khớp chính xác 100% với $p$!

### 3.3 Kỳ vọng số token và công thức Speedup ròng

Giả sử xác suất chấp nhận từng token nháp là độc lập đồng nhất bằng $\alpha = \mathbb{E}[\beta] \in (0, 1)$, và thời gian chạy 1 bước draft bằng tỉ lệ $c = T_{\text{draft}} / T_{\text{target}}$ so với 1 bước target (giả định xác minh $\gamma$ token trong target vẫn tốn đúng $1 \cdot T_{\text{target}}$ ở miền memory-bound) [S201].

Số token sinh ra $N \in \{1, 2, \dots, \gamma + 1\}$ có phân phối hình học cắt cụt: $P(N \ge k) = \alpha^{k-1}$ với $k = 1, \dots, \gamma + 1$. Do đó:

$$\mathbb{E}[\#\text{tokens}] = \sum_{k=1}^{\gamma+1} P(N \ge k) = \sum_{k=0}^{\gamma} \alpha^{k} = \frac{1 - \alpha^{\gamma + 1}}{1 - \alpha}$$

Chi phí thời gian chuẩn hóa cho một vòng draft-verify là $\gamma c + 1$, nên hệ số tăng tốc ròng (*net wall-clock speedup*) là [S201]:

$$\text{Speedup}(\alpha, \gamma, c) = \frac{\mathbb{E}[\#\text{tokens}]}{\gamma c + 1} = \frac{1 - \alpha^{\gamma + 1}}{(1 - \alpha)(\gamma c + 1)}$$

*Kiểm chứng bằng Python (mô hình lý thuyết với $c = 0.05$)*:

| $\alpha$ | $\gamma = 1$ | $\gamma = 3$ | $\gamma = 5$ | $\gamma = 8$ | $\gamma = 12$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `0.5` — $\mathbb{E}[\#\text{tokens}]$ | `1.500` | `1.875` | `1.969` | `1.996` | `2.000` |
| `0.5` — **Speedup** | `1.43×` | **`1.63×`** | `1.58×` | `1.43×` | `1.25×` |
| `0.8` — $\mathbb{E}[\#\text{tokens}]$ | `1.800` | `2.952` | **`3.689`** | `4.329` | `4.725` |
| `0.8` — **Speedup** | `1.71×` | `2.57×` | **`2.95×`** | **`3.09×`** | `2.95×` |

Tại điểm mốc tiêu biểu **$\alpha = 0.8, \gamma = 5, c = 0.05$**:
$$\mathbb{E}[\#\text{tokens}] = \frac{1 - 0.8^{6}}{1 - 0.8} = \frac{1 - 0.262144}{0.2} = 3.68928 \approx 3.689, \qquad \text{Speedup} = \frac{3.68928}{5 \times 0.05 + 1} = \frac{3.68928}{1.25} = 2.95142 \approx 2.95\times$$

Bảng độ nhạy cũng chỉ ra bài học kiến trúc quan trọng: **tăng $\gamma$ quá lớn sẽ làm CHẬM hệ thống!** Khi $\alpha = 0.5$, đỉnh speedup nằm ở $\gamma = 3$ (`1.63×`); đẩy lên $\gamma = 12$ chỉ làm tốn thêm thời gian chạy draft vô ích vì chuỗi nháp gần như chắc chắn gãy sớm. Tương tự, khi kích thước batch tăng lớn khiến target model chuyển từ memory-bound sang compute-bound, giả định "xác minh $\gamma$ token miễn phí" bị phá vỡ — thời gian verify tăng tuyến tính theo $\gamma$ và Speculative Decoding mất lợi thế (thậm chí làm giảm thông lượng tổng).

### 3.4 Tiến hóa hiện đại: EAGLE, Tree Attention và DeepSeek-V3 MTP

Dùng một draft model rời (ví dụ 1B draft cho 70B target) gặp ba điểm yếu: phải duy trì KV-cache riêng, phải cùng tokenizer, và không tận dụng được biểu diễn ẩn giàu ngữ nghĩa của target model. Ba bước tiến kiến trúc đã khắc phục triệt để các giới hạn này:

1. **EAGLE (Extrapolation Algorithm for Greater Language-model Efficiency)** [S202]: Thay vì tự hồi quy ở mức token ID rời rạc, EAGLE đặt một lớp draft cực nhẹ dự đoán trực tiếp **feature vector của lớp áp chót (second-to-top layer)** từ cặp (feature trước đó, embedding của token vừa chọn), rồi dùng lại chính `lm_head` đóng băng của target model để lấy phân phối draft. Đưa token đã lấy mẫu vào bước tiếp theo giúp khử bất định lấy mẫu (*sampling uncertainty*) ở tầng đặc trưng, đẩy tỉ lệ chấp nhận $\alpha$ cao hơn đáng kể so với draft model độc lập cùng kích thước [S202].
2. **Tree Attention Verification**: Thay vì chỉ đề xuất 1 chuỗi tuyến tính $\gamma$ token, bộ draft (như EAGLE / Medusa) mở rộng thành một **cây ứng viên** chứa nhiều nhánh top-$k$ khả dĩ. Target model xác minh **toàn bộ các nút trên cây trong MỘT lượt forward duy nhất** bằng cách xây dựng **custom causal tree attention mask** (mỗi nút chỉ attend vào tổ tiên của chính nó trên cây và prefix chung). Cây tăng mạnh kỳ vọng độ dài nhánh được chấp nhận mà không phải tốn thêm nhiều bước draft nối tiếp [S202].
3. **DeepSeek-V3 Multi-Token Prediction (MTP)** [S200]: Ngay từ giai đoạn pre-training, DeepSeek-V3 gắn thêm các module MTP tuần tự dự đoán token $t+2, t+3, \dots$ song song với mục tiêu ngôn ngữ chuẩn. Ban đầu MTP giúp tăng mật độ tín hiệu huấn luyện; khi đưa vào production serving, các đầu MTP có sẵn này được **tái sử dụng trực tiếp làm draft head cho Speculative Decoding** mà không phải huấn luyện thêm draft model ngoài [S200]!

---

## 4. Constrained / Structured Decoding tốc độ cao

Trong các hệ thống agentic, trích xuất dữ liệu tài chính và tool calling (xem [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]]), đầu ra phải tuân thủ nghiêm ngặt **JSON Schema**, **Regular Expression (Regex)** hoặc **Context-Free Grammar (CFG)**.

### 4.1 Cơ chế Logit Masking và bài toán nút cổ chai $O(|V|)$

Tại bước sinh token $t$, trước khi áp dụng `softmax`, engine áp một mặt nạ nhị phân $M_t \in \{0, 1\}^{|V|}$ (biểu diễn dưới dạng bitmask 32-bit/64-bit gọn nhẹ):

$$\tilde{\ell}_t[v] = \begin{cases} \ell_t[v] & \text{nếu } M_t[v] = 1 \text{ (token } v \text{ cho phép chuyển trạng thái hợp lệ)} \\ -\infty & \text{nếu } M_t[v] = 0 \text{ (token } v \text{ vi phạm ngữ pháp)} \end{cases}$$

Tuy nhiên, nếu triển khai ngây thơ bằng cách ở mỗi bước decode duyệt toàn bộ từ vựng $V$ và chạy trình kiểm tra regex/parser trên từng chuỗi token, chi phí CPU sẽ bùng nổ. *Ví dụ tổng hợp*: với từ vựng $|V| = 128000$ token, giả sử kiểm tra từng token tốn trung bình `0.5 µs`, thì mỗi bước decode tốn riêng `64.00 ms` trên CPU chỉ để tạo mask — lớn hơn gấp 3–5 lần toàn bộ thời gian forward pass của GPU!

### 4.2 SGLang Compressed FSM và Jump-Forward Decoding

Với ngữ pháp chính quy (Regex / phần lớn JSON Schema không đệ quy sâu), ràng buộc được biên dịch thành **Finite State Machine (FSM)** có tập trạng thái $Q$ và bảng chuyển trạng thái xác định trước [S194]:
- Với mỗi trạng thái $q \in Q$, danh sách token hợp lệ được lập chỉ mục tĩnh thành bảng tra cứu (hoặc bitmask tiền tính).
- **Compressed FSM & Jump-Forward Decoding** [S194]: Quan sát trong JSON có rất nhiều đoạn chuỗi *xác định duy nhất* (singular transition edges), ví dụ phần khung cố định `{"status": "` hay `", "confidence": `. Thay vì bắt GPU chạy 4–6 bước decode tuần tự chỉ để sinh các ký tự bắt buộc có xác suất bằng `1.0`, SGLang nén các chuỗi cạnh đơn thành một cạnh siêu chuyển trạng thái (compressed edge) và **nhảy thẳng (jump-forward)** toàn bộ chuỗi xác định đó bằng CPU, rồi đưa vào KV-cache ở lượt prefill/chunk ngắn kế tiếp [S194]. Kết hợp với **RadixAttention**, phần schema cố định còn được tái sử dụng prefix trên nhiều request!

*(Lưu ý tinh tế về tokenization boundary)*: Token trong BPE không nhất thiết cắt đúng ranh giới ký tự JSON (ví dụ một token đơn có thể chứa `": "` hoặc `"},\n  "`). Jump-forward phải xử lý cẩn thận việc re-tokenize ranh giới chuỗi để tránh làm lệch phân phối xác suất token (tokenization bias) của các trường giá trị tự do đi sau!

### 4.3 XGrammar: Phân tách Từ vựng và Pushdown Stack chồng lấn GPU

Regex/FSM không biểu diễn được ngôn ngữ phi ngữ cảnh có lồng nhau tùy ý (CFG — như JSON lồng đệ quy vô hạn, SQL, Python AST). **XGrammar** giải quyết constrained decoding tổng quát cho CFG với độ trễ gần bằng 0 nhờ ba kỹ thuật hệ thống cốt lõi [S205]:

1. **Phân tách từ vựng thành Context-Independent và Context-Dependent Tokens**: Tại mỗi trạng thái $s$ của pushdown automaton (PDA), phần lớn token trong từ vựng $|V|$ có thể quyết định hợp lệ hay không *chỉ dựa vào trạng thái hiện tại $s$* mà không cần nhìn sâu vào ngăn xếp (stack) của ngữ cảnh trước đó (**context-independent tokens**, chiếm thường ~99% từ vựng). Tập này được **tiền tính offline** thành bitmask nén (`adaptive token mask cache`). Chỉ một nhóm rất nhỏ token (thường liên quan tới ký tự đóng khối như `}`, `]`, `)` phụ thuộc độ sâu stack — **context-dependent tokens**, khoảng ~1% tức ~`1280` token với $|V|=128000$) mới cần kiểm tra ở runtime!
2. **Persistent Execution Stack**: Các nhánh trạng thái parser (khi gặp CFG nhập nhằng) chia sẻ cấu trúc cây stack bất biến dạng persistent (copy-on-write trên nhánh nút cha), giảm mạnh cấp phát bộ nhớ động và chi phí sao chép stack khi mở rộng nhánh.
3. **CPU–GPU Execution Overlap**: Ngay sau khi GPU lấy mẫu xong token $x_{t-1}$ và bắt đầu thực thi forward pass của bước $t$ (thường kéo dài `10–30 ms`), luồng CPU bất đồng bộ lập tức cập nhật stack PDA và tính xong phần bù bitmask context-dependent (trong dưới một phần nhỏ mili-giây), truyền bitmask sang GPU kịp trước khi kernel `softmax`/sampling ở cuối bước $t$ chạy [S205]. Kết quả là độ trễ tạo mask bị che khuất hoàn toàn phía sau GPU compute!

---

## 5. Giả định, Lỗi thực tế (Failure Modes) và Trade-offs

| Kỹ thuật | Giả định cốt lõi | Failure Mode phổ biến trong Production | Giải pháp / Trade-off kỹ thuật |
| :--- | :--- | :--- | :--- |
| **W4A16 (AWQ / GPTQ)** | Decode bị memory-bandwidth-bound; nhóm 128 đủ cô lập outlier [S203] | **Prefill regression** khi dequantize tạo áp lực ALU/register ở batch lớn; **calibration drift** trên miền toán/code khi dùng GPTQ | Dùng FP8 cho cluster thông lượng cao/batch lớn; dùng Marlin/CUTLASS fused kernel; kiểm benchmark trên bộ đánh giá domain thật, không chỉ perplexity WikiText |
| **FP8 (E4M3)** | Dải động nằm trong `[-448, 448]` sau scale [S165] | **Silent accuracy collapse** trên các lớp nhạy (router MoE, attention softmax, residual norm) hoặc mất độ chính xác tích lũy dài | Áp dụng block/tile scaling `1×128` / `128×128` + tích lũy FP32 [S200]; giữ BF16 cho các module nhạy |
| **Speculative Decoding** | Target decode đang memory-bound; $\alpha$ đủ cao và $c$ đủ nhỏ [S201] | **Throughput degradation ở high concurrency**: khi batch lớn đẩy target vào compute-bound, xác minh $\gamma$ token tăng thời gian tuyến tính làm chậm toàn bộ hệ thống | Bật **dynamic speculation / adaptive $\gamma$**: tự động hạ $\gamma \to 0$ khi số request đồng thời vượt ngưỡng arithmetic intensity ridge point (xem [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]) |
| **Constrained Decoding** | Ràng buộc ngữ pháp nhất quán với phân phối mô hình | **Grammar-induced hallucination / probability distortion**: ép mô hình vào cấu trúc quá cứng hoặc lỗi ranh giới BPE khiến mô hình sinh JSON hợp lệ cú pháp nhưng sai nội dung; compile CFG chậm ở cold-start đầu tiên | Cache grammar đã biên dịch theo hash schema; tránh regex quá rộng gây nổ trạng thái DFA; kết hợp XGrammar overlap CPU–GPU [S205] |

---

## 6. Thang năng lực L0–L4

- **L0 (Nền tảng)**: Phân biệt chính xác Affine vs Symmetric quantization, hiểu vì sao W4A16 tăng tốc Decode còn W8A8/FP8 tăng tốc cả Prefill, và giải thích trực quan cơ chế draft-then-verify.
- **L1 (Triển khai)**: Tính đúng dung lượng weight/KV-cache với `group_size=128`, cài đặt được hàm lượng tử hóa cơ bản + vòng lặp rejection sampling trên toy distribution, và tích hợp JSON Schema constrained decoding vào serving API.
- **L2 (Tối ưu hệ thống)**: Giải thích bệnh lý activation outlier và cách SmoothQuant/AWQ/FP8 block scaling xử lý; phân tích điểm gãy của $\gamma^*$ theo $(\alpha, c)$ và đo overhead CPU của grammar masking dưới tải đồng thời.
- **L3 (Kiến trúc Production)**: Lựa chọn ma trận precision (`BF16` / `FP8` / `W4A16` + `FP8 KV`) và chiến lược speculation (`EAGLE` / `MTP` / adaptive $\gamma$) theo đặc trưng traffic SLO (TTFT/TPOT) và mức concurrency.
- **L4 (Nghiên cứu & Kernel Engineering)**: Thiết kế fused dequantization GEMM layout, tích hợp tree attention mask với PagedAttention + XGrammar mask overlap (speculative structured decoding), và chẩn đoán sai lệch phân phối số học giữa engine lượng tử hóa và mô hình gốc.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp số token chấp nhận Speculative Decoding và lưới lượng tử hóa FP4 E2M1.*

```mermaid
flowchart LR
    Draft["Small Draft Model (gamma Tokens)"] --> Ver["Target Model Single Verify Pass"]
    Ver --> Rej{"Rejection Sampling"}
    Rej -->|Accept| Emit["Exact Distribution Output"]
    Rej -->|Reject| Res["Resample Residual & Continue"]
    Emit --> FSM["XGrammar / FSM Token Mask"]
```

![Hình tổng hợp số token chấp nhận Speculative Decoding và lưới lượng tử hóa FP4 E2M1.](../assets/figures/19_speculative_speedup_and_nvfp4_grid.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`spec-quant-nvfp4`)](../docs/visual-lab/index.html#sim=spec-quant-nvfp4)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Tự kiểm tra (Learner Checks)

1. Tại sao trong công thức GEMM lượng tử hóa, một weight asymmetric ($z_w \neq 0$) lại phát sinh chi phí tính toán động theo runtime activation, trong khi weight symmetric ($z_w = 0$) loại bỏ hoàn toàn số hạng này?
2. Chứng minh lại bằng tay từ đầu rằng nếu $q(x)$ và $p(x)$ là hai phân phối bất kỳ trên $\mathcal{V}$, thì thuật toán rejection sampling của Leviathan et al. [S201] cho xác suất biên $P(Y=x) = p(x)$ mà không cần giả thiết $q(x) > 0$ tại những điểm có $p(x) > 0$ (xử lý biên khi $q(x) = 0$ như thế nào?).
3. Với $c = 0.08$ và $\alpha = 0.7$, hãy dùng công thức tốc độ ròng để tìm giá trị nguyên $\gamma^* \in \{1..10\}$ tối ưu và giải thích điều gì xảy ra nếu kích thước batch đang phục vụ tăng từ `B = 1` lên `B = 128`.
4. Vì sao AWQ chọn 1% kênh trọng số quan trọng dựa trên phân bố *activation* chứ không dựa trên phân bố *weight magnitude* [S203]? Nếu một mô hình được triển khai cho bài toán tài chính hoàn toàn khác tập hiệu chuẩn tiếng Anh phổ thông, AWQ và GPTQ khác nhau ra sao về rủi ro quá khớp?
5. Trong XGrammar [S205], tại sao việc tách từ vựng thành context-independent và context-dependent kết hợp chồng lấn CPU–GPU lại phá vỡ nút cổ chai $O(|V|)$ ngay cả với ngữ pháp CFG có đệ quy lồng nhau?

---

## 8. Từ khóa tìm kiếm (Search Keywords)

Keywords: affine symmetric quantization zero-point GEMM cross-term, per-group quantization group size 128, LLM activation outliers SmoothQuant diagonal rescaling W8A8, AWQ activation-aware salient channels GPTQ Hessian, Marlin CUTLASS fused dequantization kernel, FP8 E4M3 E5M2 DeepSeek-V3 1x128 128x128 block scaling, NVFP4 FP8 KV-cache, speculative decoding lossless rejection sampling proof residual distribution, EAGLE feature-level drafting tree attention verification, DeepSeek-V3 Multi-Token Prediction MTP speculative head, constrained structured decoding logit masking bitmask, SGLang compressed FSM jump-forward decoding, XGrammar context-independent context-dependent tokens persistent pushdown stack CPU-GPU overlap.

Tham chiếu nguồn đăng ký tại [[140 - Verified Source Register]]: `[S165]`, `[S194]`, `[S200]`, `[S201]`, `[S202]`, `[S203]`, `[S204]`, `[S205]`.
