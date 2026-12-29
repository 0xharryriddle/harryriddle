---
title: 238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance
tags: [ai-systems, pre-training, zero, fsdp, pipeline-parallelism, ring-attention, fault-tolerance, mfu]
aliases: ["Large-Scale Pre-Training Systems", "5D Parallelism ZeRO FSDP Pipeline Bubbles and Fault Tolerance"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L1, L2, L3, L4]
---

# Hệ thống Tiền huấn luyện Quy mô Lớn: Song song hóa 5D, Bộ nhớ, Ổn định Số học và Chịu lỗi Cụm GPU

## 1. Tiên quyết, phạm vi và vật lý tiền huấn luyện (L1–L4)

Nếu các bài `231`–`235` phân tích vật lý suy luận (Inference) bị chi phối bởi băng thông đọc trọng số và KV-cache, thì **Tiền huấn luyện (Pre-Training)** ở quy mô hàng chục đến hàng trăm tỷ tham số (như Llama 3 `405B` trên cửa sổ `128K` `[S250]` hay DeepSeek-V3 `671B` MoE `[S200]`) đối mặt với bài toán hoàn toàn khác: tối ưu hóa **Model FLOPs Utilization (MFU)** trên hàng nghìn đến hàng chục nghìn GPU đồng thời trong giới hạn VRAM chặt, băng thông liên nút NVLink/InfiniBand hữu hạn và tỉ lệ hỏng phần cứng xảy ra hàng giờ. Người học cần nắm [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[235 - Distributed Parallelism MoE Serving and Production Engines]], [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]] và tối ưu AdamW tại [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]]. Toàn bộ nguồn gốc sơ cấp được đối chiếu tại [[140 - Verified Source Register]].

---

## 2. Kế toán Bộ nhớ Tiền huấn luyện và Chiến lược ZeRO / FSDP

### 2.1 Trạng thái Tĩnh (`16 bytes/param`) và Phân mảnh ZeRO Stages 1–3

Trong huấn luyện mixed-precision chuẩn (`BF16` + `AdamW`), mỗi tham số $\Psi$ tiêu tốn **`16` bytes trạng thái tĩnh (model states)** trước khi tính đến kích hoạt (activations) `[S246]`:
- **Trọng số BF16:** `2` bytes/param.
- **Gradient BF16:** `2` bytes/param.
- **Optimizer States (FP32):** `4` bytes master weights + `4` bytes momentum $m_t$ + `4` bytes variance $v_t$ = **`12` bytes/param**.

**ZeRO (Zero Redundancy Optimizer)** `[S246]` và **PyTorch FSDP / FSDP2** `[S251]` xóa bỏ sự nhân bản dư thừa trên $N_d$ GPU song song dữ liệu (Data Parallel) qua `3` cấp độ:

| Chiến lược | Phân mảnh trên $N_d$ GPU | Bộ nhớ tĩnh / GPU (bytes/param) | Lưu lượng truyền thông / bước | Điểm đánh đổi kỹ thuật |
| :--- | :--- | :---: | :---: | :--- |
| **DDP chuẩn** | Không phân mảnh | $16$ | $2\Psi$ (`AllReduce`) | Nhanh nhất nếu mô hình lọt gọn VRAM 1 GPU |
| **ZeRO-1** `[S246]` | Optimizer states (`12B`) | $4 + \frac{12}{N_d}$ | $2\Psi$ (`ReduceScatter` + `AllGather`) | Giảm tới ~`4×` bộ nhớ tĩnh với **cùng** lưu lượng truyền thông như DDP |
| **ZeRO-2** `[S246]` | Optimizer + Gradients (`14B`) | $2 + \frac{14}{N_d}$ | $2\Psi$ (`ReduceScatter` + `AllGather`) | Xóa gradient ngay sau khi reduce-scatter; vẫn giữ lưu lượng $2\Psi$ |
| **ZeRO-3 / FSDP** `[S246]`, `[S251]` | Optimizer + Gradients + Params (`16B`) | $\frac{16}{N_d}$ | $3\Psi$ (thêm `1× AllGather` trọng số ở backward) | Tuyến tính hóa dung lượng mô hình theo $N_d$, nhưng nhạy mạnh với độ trễ mạng nếu prefetch AllGather không che khuất được compute |

*Ví dụ tính toán tổng hợp (synthetic 70B static memory across $N_d = 64$ GPUs, hệ thập phân $1\text{ GB} = 10^9\text{ B}$)*:
- **DDP:** $70 \times 16 = 1120\text{ GB/GPU}$ (bất khả thi trên GPU `80 GB`).
- **ZeRO-1:** $70 \times (4 + 12 / 64) = 293.1250\text{ GB/GPU}$.
- **ZeRO-2:** $70 \times (2 + 14 / 64) = 155.3125\text{ GB/GPU}$.
- **ZeRO-3 / FSDP:** $70 \times (16 / 64) = 17.5000\text{ GB/GPU}$ — lọt gọn trong `80 GB` HBM kèm không gian rộng cho activations!

---

## 3. Song song hóa 5 Chiều (5D Parallelism): TP+SP, PP, CP, EP và DP

Ở quy mô cụm hàng nghìn GPU, không một chiều song song đơn lẻ nào mở rộng tuyến tính; kỹ sư phải ghép **5 chiều song song hóa** ánh xạ chặt vào cấu trúc liên kết vật lý (NVLink nội nút $\sim 900\text{ GB/s}$ vs InfiniBand/RoCE liên nút $\sim 50$–`100 GB/s`):

### 3.1 Tensor Parallelism (TP) + Sequence Parallelism (SP) và Selective Recomputation

- **Tensor Parallelism** (Megatron-LM `[S206]`): Cắt ma trận MLP và Attention theo cột rồi theo hàng trên `4`–`8` GPU trong cùng 1 node NVLink, phát sinh `2` lệnh `AllReduce` mỗi tầng ở forward và `2` ở backward.
- **Sequence Parallelism (SP)** (Korthikanti et al. `[S247]`): Các lớp `LayerNorm`, `Dropout` và residual giữa khối TP vốn bị nhân bản kích hoạt giống hệt nhau trên cả $t$ GPU TP. SP phân mảnh chuỗi theo chiều độ dài $S / t$ qua các lớp này và **tách `AllReduce` thành `ReduceScatter` + `AllGather`** — giữ nguyên tổng lưu lượng truyền thông mà cắt $t\times$ bộ nhớ kích hoạt `[S247]`.
- **Selective Activation Recomputation `[S247]`:** Thay vì Full Checkpointing (tính lại toàn bộ các phép nhân GEMM tốn thêm ~`33%` FLOPs), chỉ xóa và tính lại các toán tử **tốn nhiều VRAM nhưng cực rẻ FLOPs** (Softmax, Dropout, Attention scores, GeLU/SwiGLU) — giảm `5×` bộ nhớ kích hoạt trong khi cắt trên `90%` chi phí thời gian recompute so với full checkpointing `[S247]`.

### 3.2 Pipeline Parallelism (PP): Công thức Bong bóng Đường ống, Zero-Bubble và DualPipe

Pipeline Parallelism cắt mô hình theo chiều sâu (các tầng Transformer) thành $p$ giai đoạn (stages) đặt trên nhiều node vì chỉ cần truyền activation điểm-tới-điểm (P2P) nhẹ giữa các stage liền kề. Đổi lại, PP chịu **bong bóng đường ống (pipeline bubble)** ở đầu và cuối mỗi batch lớn chia thành $m$ micro-batch:

- **GPipe và 1F1B (One-Forward-One-Backward):**
  $$\text{Bubble}_{\text{1F1B}} = \frac{p - 1}{m + p - 1}$$
  Lợi thế của **1F1B** so với GPipe là giữ số activation đang bay bị chặn bởi $\mathcal{O}(p)$ thay vì $\mathcal{O}(m)$, tránh nổ VRAM khi tăng $m$.
- **Interleaved 1F1B ($v$ virtual stages/GPU):** Mỗi GPU giữ $v$ cụm tầng không liền kề, chia nhỏ bong bóng nhưng tăng $v\times$ lưu lượng P2P:
  $$\text{Bubble}_{\text{Interleaved}} = \frac{p - 1}{v \cdot m + p - 1}$$
- **Zero-Bubble Pipeline Parallelism (ZB-H1 / ZB-H2)** (Qi et al. `[S248]`): Tách pha backward thành hai bước độc lập — **`B`** (tính gradient đối với activation đầu vào, cần truyền ngay cho stage trước) và **`W`** (tính gradient đối với trọng số cục bộ, có thể trì hoãn linh hoạt để lấp đầy các khe trống bong bóng!), đạt thông lượng cao hơn 1F1B từ `23%` đến `31%` dưới ngữ nghĩa đồng bộ chính xác `[S248]`.
- **DualPipe (DeepSeek-V3 `[S200]`):** Chạy đường ống **hai chiều (bidirectional)** từ cả hai đầu cụm GPU để chồng lấn hoàn toàn bước tính forward/backward với truyền thông `All-to-All` của Expert Parallelism trong mô hình MoE `[S200]`.

*Ví dụ tính toán tổng hợp (synthetic pipeline bubble with $p = 8$ stages, $m = 32$ micro-batches)*:
- **1F1B chuẩn:** $\frac{8 - 1}{32 + 8 - 1} = \frac{7}{39} = 17.95\%$ thời gian GPU bị rỗi vì bong bóng.
- **Interleaved 1F1B ($v = 2$):** $\frac{8 - 1}{2 \times 32 + 8 - 1} = \frac{7}{71} = 9.86\%$ (cắt gần một nửa bong bóng).

### 3.3 Context Parallelism (CP): Ring Attention và Striped Load Balancing

Khi ngữ cảnh kéo dài tới `128K`–`1M` token `[S250]`, activation của 1 chuỗi duy nhất vượt quá VRAM ngay cả khi đã dùng TP+SP. **Ring Attention** (Liu et al. `[S249]`) phân tán các khối chuỗi dọc vòng $C_p$ GPU: mỗi GPU giữ cố định khối Query cục bộ và truyền vòng các khối Key–Value cho hàng xóm trong khi tính FlashAttention cục bộ — chồng lấn hoàn toàn truyền thông với tính toán `[S249]`.
- **Cạm bẫy Causal Mask Skew:** Nếu chia chuỗi tuyến tính (`GPU 0` giữ đầu chuỗi, `GPU 7` giữ cuối chuỗi), `GPU 0` bị mặt nạ nhân quả cắt bỏ hầu hết khối KV còn `GPU 7` phải tính gần gấp `8×` khối lượng! Khắc phục bằng **Striped / Zig-Zag Ring Attention** (ghép đầu và cuối chuỗi vào từng GPU để mọi GPU làm chính xác khối lượng FLOPs bằng nhau).

### 3.4 Expert Parallelism (EP) trong Tiền huấn luyện MoE

Với mô hình MoE (như DeepSeek-V3 `[S200]`), EP phân bố các expert trên nhiều GPU và dùng tập thể `All-to-All` để phân phối (dispatch) và hợp nhất (combine) token. Thất bại cốt lõi là **Routing Collapse / Load Imbalance**: nếu router dồn `40%` token về 2 expert nóng, toàn bộ bước đồng bộ bị treo theo 2 GPU đó. Các chiến lược khắc phục gồm cân bằng tải không cần hàm mất mát phụ (auxiliary-loss-free bias balancing `[S200]`) và chồng lấn `All-to-All` với tính toán chuyên sâu (DualPipe).

---

## 4. Kế toán FLOPs và Model FLOPs Utilization (MFU)

Với Transformer dày đặc có $N$ tham số không phải embedding, mỗi token tiêu tốn xấp xỉ **`2N` FLOPs** ở pha forward và **`4N` FLOPs** ở pha backward (`2N` cho activation grad + `2N` cho weight grad) $\Rightarrow$ **`6 N` FLOPs/token** (hoặc **`8 N` FLOPs/token** nếu bật Full Activation Recomputation vì phải chạy lại 1 lượt forward!).

$$\text{MFU} = \frac{\text{FLOPs}_{\text{useful}}}{t_{\text{step}} \times N_{\text{GPU}} \times \text{Peak FLOP/s}}$$

*Ví dụ tính toán tổng hợp (synthetic MFU check)*: Huấn luyện mô hình dày đặc `70B` tham số ($N = 70 \times 10^9$) với kích thước batch toàn cục `4,000,000` token/bước trên `2048` GPU lớp H100 (`989 TFLOPS` BF16 dense mỗi GPU), thời gian thực đo giả định $t_{\text{step}} = 2.0\text{ s}$:
- FLOPs hữu ích / bước $= 6 \times 70 \times 10^9 \times 4 \times 10^6 = 1.68 \times 10^{18}\text{ FLOPs}$.
- Thông lượng đạt được $= 1.68 \times 10^{18} / 2.0 = 840000\text{ TFLOP/s}$.
- Trần phần cứng cụm $= 2048 \times 989 = 2025472\text{ TFLOP/s}$.
- **$\text{MFU} = 840000 / 2025472 \times 100\% = 41.47\%$** (mức thực tế khỏe cho huấn luyện phân tán nhiều nút `[S247]`).

---

## 5. Ổn định Huấn luyện Số học và Chịu lỗi ở Quy mô 10,000+ GPU

### 5.1 Loss Spikes, Gradient Explosion và Biện pháp Ổn định

Khi mở rộng kích thước mô hình và giảm độ chính xác xuống BF16/FP8/NVFP4:
- **Attention Logit Growth:** Tích vô hướng $Q K^T / \sqrt{d_k}$ phình to dần theo thời gian huấn luyện khiến Softmax bão hòa và tạo đột biến gradient (`grad_norm` tăng `10×`–`100×`). Khắc phục chuẩn công nghiệp: **QK-Norm** (chuẩn hóa RMSNorm trên $Q$ và $K$ trước Attention), **Router/Output z-loss** (phạt $\log^2 Z$ để ngăn trôi logit), và **Global Gradient Clipping** (`max_norm = 1.0`).
- **Xử lý Loss Spike nghiêm trọng:** Ghi lại chính xác chỉ số dữ liệu (data loader deterministic seed/offset), kiểm tra xem spike xuất phát từ **dữ liệu lỗi** (chuỗi lặp vô hạn/ký tự hỏng) hay **mất ổn định số học**, và sẵn sàng rollback về checkpoint trước đó kèm bỏ qua batch lỗi hoặc giảm nhẹ learning rate.

### 5.2 Toán học Độ tin cậy Cụm (MTBF), Async Checkpointing và Silent Data Corruption

Ở quy mô hàng chục nghìn GPU, **lỗi phần cứng không phải ngoại lệ — nó là trạng thái vận hành bình thường**. Giả sử theo phân phối mũ độc lập, mỗi GPU có thời gian trung bình giữa hai lần hỏng (MTBF) là `1000` ngày (`24000` giờ).

*Ví dụ tính toán tổng hợp (synthetic cluster MTBF)*: Với cụm **`16384` GPU** chạy đồng bộ (chỉ 1 GPU/HBM ECC/NVLink/NIC lỗi là cả job dừng):

$$\text{MTBF}_{\text{cluster}} = \frac{24000}{16384} = 1.4648\text{ h} \approx 87.89\text{ min}$$

Hệ quả kiến trúc bắt buộc cho mọi hệ thống tiền huấn luyện lớn:
1. **Asynchronous Non-Blocking Checkpointing:** Chép toàn bộ trạng thái optimizer (hàng chục TB) trực tiếp ra S3 có thể làm treo cả cụm `10`–`20` phút; giải pháp chuẩn là sao chép siêu tốc từ HBM sang **Host DRAM cục bộ** (vài giây), trả GPU về huấn luyện ngay lập tức, rồi luồng nền đẩy bất đồng bộ từ Host DRAM sang lưu trữ bền vững.
2. **Hot-Spare Nodes & Elastic Restart:** Dự phòng sẵn các node nóng (standby) để tự động cô lập node lỗi, rút checkpoint gần nhất và khởi động lại job trong vòng vài phút thay vì chờ kỹ sư đánh thức thủ công.
3. **Silent Data Corruption (SDC):** Nguy hiểm hơn cả crash là một GPU hỏng âm thầm tính sai bit số học mà không báo lỗi ECC, đầu độc toàn bộ trọng số mô hình qua `AllReduce`. Phát hiện bằng các bài kiểm tra định kỳ đối chiếu GEMM tham chiếu (health-check probes) và theo dõi bất thường `grad_norm` cục bộ giữa các rank.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp bộ nhớ tĩnh ZeRO 70B và tỉ lệ bong bóng đường ống 1F1B vs Interleaved.*

```mermaid
flowchart LR
    Step["Global Step Batch"] --> Z["ZeRO-3 / FSDP Shard (16B/N)"]
    Z --> TP["TP + SP + Selective Recomp"]
    TP --> PP["Zero-Bubble PP (B / W Split)"]
    PP --> CP["Striped Ring Attention"]
    CP --> CPkt["Async Host-DRAM Checkpoint"]
```

![Hình tổng hợp bộ nhớ tĩnh ZeRO 70B và tỉ lệ bong bóng đường ống 1F1B vs Interleaved.](../assets/figures/20_pretraining_zero_and_pipeline_bubbles.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`pipeline-bubble`)](../docs/visual-lab/index.html#sim=pipeline-bubble)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra người học (Learner Self-Checks)

1. Chứng minh công thức bộ nhớ tĩnh của **DDP (`16B/param`)**, **ZeRO-1**, **ZeRO-2** và **ZeRO-3/FSDP** (`[S246]`, `[S251]`), đồng thời giải thích vì sao ZeRO-3 tốn thêm `1× AllGather` (`3Ψ` thay vì `2Ψ`) và cách kỹ sư dùng prefetch để che giấu chi phí đó.
2. So sánh **Full Activation Checkpointing** với **Selective Activation Recomputation + Sequence Parallelism** (`[S247]`) về cả bộ nhớ kích hoạt, chi phí FLOPs bổ sung và lưu lượng truyền thông TP.
3. Giải thích cơ chế của **Zero-Bubble Pipeline Parallelism** (`[S248]`): tại sao việc tách pha backward thành `B` (input grad) và `W` (weight grad) phá vỡ giới hạn bong bóng $(p-1)/(m+p-1)$ của 1F1B?
4. Tại sao **Ring Attention** (`[S249]`) ngây thơ bị mất cân bằng tải nghiêm trọng dưới mặt nạ causal, và phân mảnh kiểu **Striped / Zig-Zag** cân bằng tải như thế nào?
5. Với cụm `16384` GPU có MTBF lý thuyết `1.4648` giờ, hãy phân tích vì sao synchronous checkpointing kéo dài `15` phút sẽ làm mất mạnh **Goodput huấn luyện (Effective Training Time Ratio)**, và thiết kế cơ chế **Async Checkpointing + SDC Detection**.

---

## Từ khóa tra cứu (Search Keywords)

`"ZeRO stages 1 2 3 memory formula PyTorch FSDP2 DTensor"`, `"Megatron-LM Tensor Sequence Parallelism selective activation recomputation"`, `"Zero Bubble Pipeline Parallelism B W split DualPipe"`, `"Ring Attention Striped Zig-Zag causal context parallelism"`, `"Model FLOPs Utilization MFU 6ND formula pretraining"`, `"LLM pretraining loss spikes QK-Norm z-loss"`, `"16K GPU cluster MTBF async checkpointing silent data corruption"`.

## Điều hướng tiếp theo

- Quay về bản đồ nhánh: [[230 - AI Inference and Post-Training Engines Hub]]
- Đọc tầng kernel phía dưới: [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]]
- Tiếp sang kiến trúc hậu Transformer: [[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]]
- Liên kết sang Post-Training RL Systems: [[236 - Post-Training RL Systems Architecture and Compute Economics]]
- Kiểm tra nguồn gốc: [[140 - Verified Source Register]]
