---
title: 231 - GPU Architecture Roofline Physics and LLM Memory Math
tags: [ai-infra/gpu, roofline, llm-memory, kv-cache, tensor-cores, performance-physics]
aliases: ["GPU Roofline and LLM Memory Math", "KV-Cache and GPU Execution Physics"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Kiến trúc GPU, Vật lý Roofline và Toán học Bộ nhớ LLM

## 1. Tiên quyết, phạm vi và nguồn

Người học cần đọc qua [[230 - AI Inference and Post-Training Engines Hub]], nắm cơ bản về phân cấp bộ nhớ tại [[84 - NUMA Memory and Compiler Deep Dive]], nền tảng vật lý hiệu năng tại [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]] và biểu diễn số dấu phẩy động tại [[208 - Time Series Analysis and Numerical Methods]].

Nguồn tài liệu chuẩn hóa gồm: `[S188]` mô hình Roofline (Williams, Waterman, Patterson), `[S189]` kiến trúc GPU Hopper/Tensor Core & phân cấp băng thông, `[S207]` Grouped-Query Attention (GQA) và `[S199]` Multi-head Latent Attention (MLA) trong DeepSeek-V2. Chi tiết phạm vi trích dẫn xem tại [[140 - Verified Source Register]]. Mọi phép tính VRAM, điểm Ridge Point và sàn độ trễ (latency floor) trong bài đều là **ví dụ số tổng hợp (synthetic worked examples)** xây dựng trên thông số kỹ thuật lý thuyết để minh họa cơ chế vật lý, không thay thế số đo benchmark trên cụm sản xuất thực tế.

## 2. Mô hình thực thi GPU từ nguyên lý phần cứng (GPU Execution Model)

### 2.1. Khác biệt triết lý transistor: CPU tối ưu độ trễ vs GPU tối ưu thông lượng

CPU hiện đại dành phần lớn diện tích silicon cho bộ đệm L2/L3 khổng lồ, bộ dự đoán rẽ nhánh (branch predictor), bộ lập lịch out-of-order và hàng đợi tái sắp xếp lệnh (ROB) nhằm chạy một luồng đơn nhanh nhất có thể. GPU đảo ngược hoàn toàn ngân sách transistor: cắt bỏ phần lớn logic suy đoán điều khiển để nhồi hàng chục đến hàng trăm **Streaming Multiprocessors (SMs)** cùng các đơn vị toán học chuyên dụng (**Tensor Cores**) lên một die silicon `[S189]`. Thay vì giảm độ trễ của một thao tác truy cập HBM (vốn mất khoảng 400–600 chu kỳ xung nhịp), GPU **giấu độ trễ (latency hiding)** bằng cách duy trì hàng chục tập luồng đang hoạt động song song trên cùng một SM.

### 2.2. Streaming Multiprocessors (SMs), Warps và thực thi SIMT

- **Thread Block → Warp (32 threads)**: Lập trình viên khởi chạy một Grid gồm nhiều Thread Blocks (CTAs); phần cứng phân phối mỗi Thread Block vào một SM duy nhất. Bên trong SM, các thread được chia cố định thành các nhóm **32 thread gọi là Warp**.
- **SIMT (Single Instruction, Multiple Threads)**: Tại mỗi chu kỳ, Warp Scheduler phát cùng một lệnh cho cả 32 thread trong Warp trên các dữ liệu riêng biệt (tương tự SIMD 32-lane nhưng mỗi thread giữ thanh ghi và bộ đếm chương trình riêng).
- **Warp Divergence (Phân nhánh trong Warp)**: Khi gặp nhánh `if (cond) A(); else B();` mà một số thread trong cùng 32-thread Warp có `cond == true` và số khác có `cond == false`, phần cứng bắt buộc thực thi **tuần tự cả hai nhánh** bằng mặt nạ thực thi (execution mask): chạy nhánh `A` trong khi nhóm `false` bị tắt mặt nạ, rồi chạy nhánh `B` trong khi nhóm `true` bị tắt mặt nạ. Điều này cắt đôi (hoặc tệ hơn với nhánh lồng nhau) thông lượng hữu ích của SM. Dù từ kiến trúc Volta trở đi GPU có *Independent Thread Scheduling* giúp mỗi thread có PC/stack riêng để tránh deadlock trong đồng bộ mức tinh, **chi phí thông lượng do divergence vẫn giữ nguyên**.
- **Latency Hiding qua Occupancy**: Mỗi SM có một **Register File** rất lớn (ví dụ 65,536 thanh ghi 32-bit = `256 KiB` trên SM chuẩn hiện đại) chia trực tiếp cho tất cả các Warp thường trú (resident warps) mà không cần lưu/khôi phục ngữ cảnh vào bộ nhớ ngoài. Khi Warp 0 dừng lại chờ dữ liệu từ HBM (memory stall), Warp Scheduler chuyển sang phát lệnh của Warp 1 chỉ trong **0 chu kỳ chuyển ngữ cảnh (zero-cycle context switch)**.
  - **Giới hạn Occupancy**: Số Warp tối đa có thể cư trú đồng thời trên một SM bị khống chế bởi nút thắt nhỏ nhất trong 4 tài nguyên: (1) số thanh ghi mỗi thread (register pressure → gây *register spilling* ra Local Memory nằm trên HBM, thảm họa hiệu năng), (2) dung lượng Shared Memory (SRAM) mỗi block, (3) số thread tối đa/SM và (4) số block tối đa/SM. Lưu ý phản trực giác của kỹ sư cao cấp: **Occupancy 100% không phải lúc nào cũng nhanh nhất** — nhiều kernel GEMM/FlashAttention chạy tối ưu ở Occupancy 25%–50% vì dùng nhiều thanh ghi và SRAM cho mỗi block giúp tăng tái sử dụng dữ liệu (register tiling) và giảm mạnh số lần truy cập HBM!

### 2.3. Shared Memory (SRAM) và Xung đột Bank (Bank Conflicts)

Shared Memory là bộ nhớ SRAM trên chip (on-chip) lập trình viên kiểm soát tường minh, nằm ngay bên trong mỗi SM (có thể cấu hình cùng L1 cache tới khoảng `228 KiB/SM` trên kiến trúc Hopper `[S189]`). Để cấp băng thông cực lớn cho 32 thread đọc đồng thời trong 1 chu kỳ, SRAM được chia thành **32 bank độc lập**, mỗi bank rộng **4 byte** (32 bit):

$$\text{bank\_id}(\text{addr}) = \left\lfloor \frac{\text{addr}}{4} \right\rfloor \bmod 32$$

- **Không xung đột (Conflict-free)**: 32 thread truy cập vào 32 bank khác nhau (hoặc nhiều thread đọc **cùng một địa chỉ** 32-bit, phần cứng kích hoạt cơ chế *broadcast* trong 1 chu kỳ).
- **Xung đột Bank $k$-way ($k$-way Bank Conflict)**: Nếu $k$ thread trong cùng một Warp truy cập vào $k$ địa chỉ khác nhau nhưng rơi vào cùng một `bank_id` (điển hình là khi đọc theo cột một ma trận có stride là bội số của 32 phần tử FP32 hoặc 64 phần tử BF16), bộ điều khiển SRAM phải tuần tự hóa thành **$k$ giao dịch nối tiếp** — trong trường hợp xấu nhất 32-way conflict làm băng thông SRAM rơi xuống còn `1/32`!
- **Biện pháp triệt tiêu**: (1) **Padding** thêm cột đệm (ví dụ stride `33` thay vì `32`) — đơn giản nhưng tốn thêm dung lượng SRAM và lệch căn chỉnh tải vector 128-bit; hoặc (2) **XOR Swizzling** (ánh xạ lại chỉ số cột theo hàm `col ^ (row & mask)`), kỹ thuật chuẩn trong CUTLASS và FlashAttention vì triệt tiêu xung đột bank hoàn toàn mà không tốn một byte SRAM dư thừa nào.

### 2.4. Tensor Cores: từ WMMA đến Hopper WGMMA

Khác với CUDA Core thực hiện phép nhân-cộng vô hướng (FMA) từng phần tử một, **Tensor Core** thực hiện trực tiếp phép nhân-cộng ma trận con (Matrix Multiply-Accumulate) dạng $D = A \cdot B + C$ chỉ trong một lệnh phần cứng `[S189]`:
- **WMMA / MMA (Volta → Ampere)**: Các lệnh đồng bộ cấp Warp (32 thread phối hợp thực hiện phép nhân ma trận nhỏ như `m16n8k16` cho FP16/BF16 với thanh ghi tích lũy FP32). Dữ liệu đầu vào phải được nạp từ SRAM vào thanh ghi trước khi tính.
- **WGMMA (Hopper Warp-Group MMA)** `[S189]`: Hoạt động ở cấp **Warp Group** gồm 4 Warp liên tiếp (`128` thread), hỗ trợ thực thi **bất đồng bộ (asynchronous)** và cho phép đọc trực tiếp toán hạng ma trận $A$ hoặc $B$ từ **Shared Memory** mà không phải đi qua Register File. Thiết kế này giảm mạnh áp lực thanh ghi và mở khóa pipelining giữa đơn vị copy dữ liệu bất đồng bộ **TMA (Tensor Memory Accelerator)** với Tensor Core (chi tiết tại [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]).

### 2.5. Phân cấp bộ nhớ GPU và "Vách đá băng thông" (Bandwidth Cliff)

Mọi tối ưu hóa kernel LLM đều xoay quanh một sự thật vật lý duy nhất: **băng thông rơi tự do theo bậc lũy thừa mỗi khi dữ liệu đi xa khỏi SM**. Bảng dưới đây tổng hợp bậc độ lớn thông số kiến trúc tổng hợp lớp H100 SXM5 `[S189]` (ghi chú rõ đơn vị thập phân `GB/s`, `TB/s` theo quy chuẩn băng thông phần cứng):

| Tầng bộ nhớ / Kết nối | Phạm vi chia sẻ | Dung lượng điển hình (H100-class) | Băng thông lý thuyết | Độ trễ tương đối | Vai trò trong LLM Serving |
|---|---|---|---|---|---|
| **Register File** | Từng Thread / SM | `256 KiB / SM` (`~33 MiB` toàn chip) | Cực đại (nhiều trăm TB/s tổng) | ~1 chu kỳ | Chứa bộ tích lũy FP32 của GEMM và trạng thái Online Softmax |
| **L1 Cache / Shared Memory (SRAM)** | Từng SM (`132` SMs) | Tới `228 KiB / SM` (`~30 MiB` tổng) | `~19–33 TB/s` tổng toàn chip | ~20–30 chu kỳ | Lưu tile $Q, K, V, S$ trong FlashAttention và tile GEMM |
| **L2 Cache** | Toàn GPU | `50 MB` | Cao hơn HBM nhiều lần | ~200 chu kỳ | Giữ nóng các khối $K, V$ dùng lại giữa nhiều Q-block và bảng chỉ mục |
| **HBM3 / HBM3e** | Toàn GPU | `80 GiB` (H100) / `141 GiB` (H200) | `3.35 TB/s` (H100) / `4.8 TB/s` (H200) | ~400–600 chu kỳ | Chứa trọng số mô hình (weights) và KV-Cache — **nút thắt chính của Decode** |
| **NVLink 4 (Intra-node)** | 8 GPU trong 1 node | Bộ nhớ đồng đẳng P2P | `900 GB/s` hai chiều (`450 GB/s`/chiều) | ~vài µs | Tensor Parallelism AllReduce, truyền KV P→D trong cùng node |
| **PCIe Gen5 x16** | GPU ↔ Host CPU DRAM | Tới nhiều TB Host DRAM | `~64 GB/s`/chiều (`~128 GB/s` hai chiều) | ~vài µs | Nạp model, offload/swap KV-cache ra RAM máy chủ |
| **InfiniBand NDR / RoCEv2 (400 Gbps)** | Liên node (Inter-node) | Toàn cụm | `50 GB/s`/chiều mỗi NIC (`400 GB/s` cho 8 NIC) | ~vài µs (RDMA) | Pipeline/Expert Parallelism, truyền KV P→D liên node ([[80 - RDMA InfiniBand and RoCE Deep Dive]]) |

### 2.6. CUDA Graphs — Xóa bỏ nút thắt CPU Launch Overhead ở pha Decode

Một cái bẫy cực kỳ phổ biến khi phục vụ mô hình cỡ nhỏ đến trung bình (7B–13B) hoặc ở batch nhỏ là **GPU bị bỏ đói bởi chính CPU (CPU-bound / launch-bound)**! Một bước Decode đi qua 32–80 lớp Transformer phát ra hàng trăm CUDA kernel rời rạc (RMSNorm, RoPE, QKV GEMM, PagedAttention, SwiGLU, AllReduce). Nếu mỗi kernel chỉ chạy `10–20 µs` trên GPU nhưng vòng lặp Python/PyTorch mất `15–30 µs` trên CPU để kiểm tra shape, cấp phát tensor metadata và gọi `cudaLaunchKernel`, GPU sẽ liên tục rơi vào trạng thái rỗng (bubble gaps trên Nsight Systems timeline).

**CUDA Graphs** giải quyết nút thắt này bằng cơ chế 2 pha:
1. **Capture**: Chạy trước một vòng forward giả lập để ghi lại toàn bộ đồ thị phụ thuộc (DAG) của các kernel cùng tham số con trỏ bộ nhớ tĩnh thành một đối tượng đồ thị duy nhất trên driver/GPU.
2. **Replay**: Ở thời điểm suy luận thực tế, CPU chỉ cần copy dữ liệu đầu vào vào bộ đệm tĩnh đã cấp phát sẵn rồi gọi **một lệnh `cudaGraphLaunch` duy nhất** (~vài µs), giảm overhead khởi chạy xuống gần bằng 0.

**Đánh đổi của CUDA Graphs**: Đồ thị đã ghi đòi hỏi **hình dạng tensor (batch size) và địa chỉ bộ nhớ cố định**; nó không thể thực thi rẽ nhánh điều khiển động phụ thuộc dữ liệu trên CPU. Vì vậy các động cơ như vLLM và SGLang phải ghi sẵn nhiều đồ thị theo các bậc kích thước batch rời rạc (**batch buckets**, ví dụ `B ∈ {1, 2, 4, 8, 16, 32, 64, 128}`) rồi pad batch thực tế lên bậc gần nhất — đánh đổi một ít dung lượng HBM để giữ metadata của nhiều graph và một lượng tính toán padding nhỏ lấy độ trễ cực thấp ở pha Decode.

## 3. Vật lý Roofline và Arithmetic Intensity (AI)

### 3.1. Phương trình cốt lõi của Mô hình Roofline

Theo mô hình Roofline của Williams, Waterman và Patterson `[S188]`, hiệu năng đạt được $P_{\text{attainable}}$ (tính bằng FLOP/s) của một kernel bất kỳ chạy trên phần cứng có đỉnh tính toán $P_{\text{peak}}$ và băng thông bộ nhớ đỉnh $\text{BW}_{\text{HBM}}$ bị giới hạn bởi công thức hai vùng:

$$\text{AI} = \frac{\text{FLOPs}}{\text{Bytes}_{\text{HBM}}}, \qquad P_{\text{attainable}}(\text{AI}) = \min\!\left(P_{\text{peak}}, \; \text{BW}_{\text{HBM}} \times \text{AI}\right)$$

Điểm giao giữa mái nghiêng (vùng nghẽn băng thông — **Memory-Bandwidth-Bound**) và mái phẳng (vùng nghẽn tính toán — **Compute-Bound**) được gọi là **Điểm gãy phần cứng (Hardware Ridge Point)** $\text{AI}^*$:

$$\text{AI}^* = \frac{P_{\text{peak}}}{\text{BW}_{\text{HBM}}}$$

- Nếu $\text{AI} < \text{AI}^*$: Kernel **bị nghẽn băng thông HBM**; tăng xung nhịp hoặc thêm Tensor Core hoàn toàn vô nghĩa, chỉ có thể tăng tốc bằng cách giảm số byte đọc/ghi HBM (lượng tử hóa, kernel fusion, tăng batch) hoặc tăng băng thông HBM.
- Nếu $\text{AI} \ge \text{AI}^*$: Kernel **bị nghẽn tính toán**; Tensor Core đang được nuôi đủ dữ liệu để chạy gần công suất đỉnh.

### 3.2. Ví dụ số tổng hợp: Điểm Ridge Point trên phần cứng lớp H100 `[S188][S189]`

Xét cấu hình phần cứng tổng hợp lớp H100 SXM5 với đỉnh tính toán BF16 dense $P_{\text{peak,BF16}} = 989\text{ TFLOPS}$ ($989 \times 10^{12}\text{ FLOP/s}$), FP8 dense $P_{\text{peak,FP8}} = 1,979\text{ TFLOPS}$ và băng thông HBM3 $\text{BW}_{\text{HBM}} = 3.35\text{ TB/s}$ ($3.35 \times 10^{12}\text{ Bytes/s}$):

$$\text{AI}^*_{\text{BF16}} = \frac{989 \times 10^{12}}{3.35 \times 10^{12}} \approx 295.2\text{ FLOPs/Byte}$$

$$\text{AI}^*_{\text{FP8}} = \frac{1,979 \times 10^{12}}{3.35 \times 10^{12}} \approx 590.75\text{ FLOPs/Byte}$$

Nhận xét sâu về kiến trúc: mỗi thế hệ GPU mới tăng FLOPS nhanh hơn nhiều so với tăng băng thông HBM, đẩy $\text{AI}^*$ lên ngày càng cao (`295.2` ở BF16 và `590.75` ở FP8). Khi chuyển phép nhân ma trận từ BF16 sang FP8 mà **giữ nguyên kích thước batch nhỏ**, hiệu suất tăng tốc thực tế đến từ việc **giảm 2x số byte trọng số phải đọc từ HBM**, chứ không phải vì Tensor Core FP8 đạt đủ `1,979 TFLOPS`!

### 3.3. Vì sao Prefill bị Compute-Bound còn Decode bị Memory-Bandwidth-Bound?

Xét một lớp chiếu tuyến tính (Linear Layer / GEMM) $Y = X W$ với $X \in \mathbb{R}^{M \times K}$, $W \in \mathbb{R}^{K \times N}$, $Y \in \mathbb{R}^{M \times N}$ ở định dạng BF16 ($b_{\text{elem}} = 2$ byte/phần tử), trong đó $M$ là tổng số token xử lý trong một bước forward (ở Prefill: $M = B \cdot S$; ở Decode: $M = B$):

$$\text{FLOPs} = 2 M N K, \qquad \text{Bytes}_{\text{HBM}} = 2(M K + K N + M N)$$

$$\text{AI}_{\text{GEMM}} = \frac{2 M N K}{2(M K + K N + M N)} = \frac{M N K}{M K + K N + M N} = \frac{1}{\frac{1}{N} + \frac{1}{M} + \frac{1}{K}}$$

Khi $M \ll K, N$ (chế độ Decode với batch nhỏ), số hạng $\frac{1}{M}$ áp đảo hoàn toàn, dẫn tới định luật xấp xỉ vàng của LLM Inference:

$$\text{AI}_{\text{GEMM}} \approx M \quad \text{(tính bằng FLOPs/Byte cho trọng số BF16)}$$

Bảng dưới đây kiểm chứng chính xác cho lớp GEMM tổng hợp kích thước $K = N = 8,192$ (chuẩn lớp ẩn mô hình 70B) ở định dạng BF16 trên H100 ($\text{AI}^* = 295.2$):

| Tổng số token $M$ | FLOPs ($2MNK$) | Bytes HBM ($2(MK+KN+MN)$) | $\text{AI}_{\text{GEMM}}$ (FLOPs/Byte) | Trạng thái trên Roofline H100 BF16 |
|---:|---:|---:|---:|---|
| `1` (Decode `B=1`) | `1.342e+08` | `1.343e+08` | `1.00` | Memory-bound nặng (~`0.34%` compute peak) |
| `16` (Decode `B=16`) | `2.147e+09` | `1.347e+08` | `15.94` | Memory-bound |
| `64` (Decode `B=64`) | `8.590e+09` | `1.363e+08` | `63.02` | Memory-bound |
| `128` (Decode `B=128`) | `1.718e+10` | `1.384e+08` | `124.12` | Memory-bound |
| `256` (Decode `B=256`) | `3.436e+10` | `1.426e+08` | `240.94` | Cận biên Memory-bound |
| `300` | `4.027e+10` | `1.440e+08` | `279.53` | Sát Ridge Point (`295.2`) |
| `512` (Prefill ngắn) | `6.872e+10` | `1.510e+08` | `455.11` | **Compute-bound** |
| `1,024` (Prefill) | `1.374e+11` | `1.678e+08` | `819.20` | **Compute-bound sâu** |

- **Pha Prefill (Compute-Bound)**: Ngay cả khi chỉ có 1 người dùng ($B = 1$) gửi prompt dài $S = 1,024$ token, tất cả $M = 1,024$ token đều dùng chung ma trận trọng số $W$ trong một lần đọc HBM duy nhất! Chi phí đọc $W$ được khấu hao trên 1,024 token, đẩy $\text{AI} = 819.20 \gg 295.2$ → GPU bão hòa tính toán.
- **Pha Decode (Memory-Bandwidth-Bound)**: Vì sinh tự hồi quy (autoregressive) tạo từng token một theo phụ thuộc tuần tự, ở $B = 1$ để sinh ra đúng 1 token, GPU phải kéo toàn bộ $2P$ byte trọng số mô hình BF16 đi qua bus HBM chỉ để thực hiện $2P$ phép tính FLOPs → $\text{AI} \approx 1.0\text{ FLOP/Byte}$ (`0.34%` công suất đỉnh!). Tăng kích thước batch $B$ làm tăng $\text{AI}_{\text{GEMM}}$ gần tuyến tính theo $B$ (đọc trọng số 1 lần, nhân với $B$ vector kích hoạt cùng lúc) cho tới khi chạm điểm Ridge Point (`~300+` token) **hoặc bị chặn sớm hơn bởi tường dung lượng KV-Cache**!

### 3.4. Bức tường thứ hai ít người nhận ra: Arithmetic Intensity của Decode Attention

Ngay cả khi hệ thống gom được batch $B = 512$ để biến toàn bộ các lớp Linear GEMM sang trạng thái Compute-Bound, **lớp Attention trong pha Decode vẫn vĩnh viễn là Memory-Bandwidth-Bound**! Lý do vật lý: trọng số $W$ được chia sẻ giữa mọi request trong batch, nhưng **KV-Cache là trạng thái riêng biệt của từng request** (trừ phần tiền tố dùng chung).

Xét 1 bước Decode của 1 request với chiều dài ngữ cảnh đã lưu là $S$, kích thước mỗi head $d_h$, số query head $n_q$ và số KV head $n_{kv}$, đặt hệ số nhóm $g = n_q / n_{kv}$ (số query head dùng chung một KV head):
- Để xử lý 1 nhóm gồm $g$ query head (chia sẻ chung 1 cặp ma trận $K_h, V_h \in \mathbb{R}^{S \times d_h}$ ở BF16):
  - Tổng FLOPs cho $Q_g K_h^T$ và $P_g V_h$: $2 g S d_h + 2 g S d_h = 4 g S d_h$.
  - Tổng Bytes đọc/ghi HBM (đọc $K_h, V_h$ cộng $Q_g$ và ghi $O_g$): $2 \cdot (2 S d_h + 2 g d_h) = 4 S d_h + 4 g d_h$.
- Do đó Arithmetic Intensity của Decode Attention **không phụ thuộc vào batch size $B$**:

$$\text{AI}_{\text{attn-decode}} = \frac{4 g S d_h}{4 S d_h + 4 g d_h} = \frac{g}{1 + g / S} \xrightarrow{S \gg g} g \quad \text{(FLOPs/Byte)}$$

Với ví dụ tổng hợp $S = 4,096, d_h = 128$:
- **MHA** ($n_q = 64, n_{kv} = 64 \implies g = 1$): $\text{AI} = 1.000\text{ FLOP/Byte}$ — nghẽn băng thông tuyệt đối!
- **GQA-8** ($n_q = 64, n_{kv} = 8 \implies g = 8$): $\text{AI} = 7.984\text{ FLOPs/Byte}$ — tăng 8x tái sử dụng dữ liệu nhưng vẫn thấp hơn rất xa ngưỡng `295.2`.
- **MQA** ($n_q = 64, n_{kv} = 1 \implies g = 64$): $\text{AI} = 63.015\text{ FLOPs/Byte}$.

Đây chính là lý do kiến trúc GQA `[S207]` và MLA `[S199]` không chỉ tiết kiệm dung lượng VRAM mà còn trực tiếp nâng Arithmetic Intensity của pha Decode Attention!

## 4. Toán học Bộ nhớ LLM và KV-Cache chính xác

### 4.1. Phân rã ngân sách VRAM của một Serving Engine

Tổng VRAM chiếm dụng trên GPU (hay cụm GPU TP) trong lúc phục vụ gồm 4 thành phần:

$$\text{VRAM}_{\text{total}} = \text{VRAM}_{\text{weights}} + \text{VRAM}_{\text{KV-cache}} + \text{VRAM}_{\text{activations \& workspace}} + \text{VRAM}_{\text{CUDA context \& graphs}}$$

Lưu ý cực kỳ quan trọng về đơn vị tránh lỗi OOM ngoài thực tế: thông số trọng số thường tính theo gigabyte thập phân ($\text{GB} = 10^9$ byte), trong khi bộ cấp phát HBM và `nvidia-smi` đo bằng gibibyte nhị phân ($\text{GiB} = 2^{30} = 1,073,741,824$ byte; `1 GiB = 1.07374 GB`). Khi lập kế hoạch dung lượng, luôn quy đổi đồng nhất về cùng một hệ đơn vị!

### 4.2. Công thức KV-Cache mỗi token theo kiến trúc Attention

Với mô hình gồm $L$ lớp Transformer, kích thước mỗi head $d_h$, số byte cho mỗi phần tử KV-cache là $b_{\text{elem}}$ (`2` byte cho BF16/FP16, `1` byte cho FP8/INT8):

1. **Multi-Head Attention (MHA)** — $n_h$ cặp Key và Value độc lập mỗi lớp:
   $$\text{KV}_{\text{MHA}} = 2 \cdot L \cdot n_h \cdot d_h \cdot b_{\text{elem}} \quad \text{(Bytes/token)}$$
2. **Multi-Query Attention (MQA)** — toàn bộ $n_h$ query head dùng chung $n_{kv} = 1$ cặp Key và Value:
   $$\text{KV}_{\text{MQA}} = 2 \cdot L \cdot 1 \cdot d_h \cdot b_{\text{elem}} \quad \text{(Bytes/token)}$$
3. **Grouped-Query Attention (GQA)** `[S207]` — chia $n_q$ query head thành $n_{kv}$ nhóm ($1 < n_{kv} < n_q$), cân bằng giữa chất lượng hội tụ của MHA và tốc độ bộ nhớ của MQA:
   $$\text{KV}_{\text{GQA}} = 2 \cdot L \cdot n_{kv} \cdot d_h \cdot b_{\text{elem}} \quad \text{(Bytes/token)}$$
4. **Multi-head Latent Attention (MLA — DeepSeek-V2/V3)** `[S199]` — bước nhảy vọt về nén đại số tuyến tính: thay vì lưu riêng các tensor $K$ và $V$ kích thước lớn cho từng head, MLA nén đồng thời cả $K$ và $V$ của token thứ $t$ vào một **vector tiềm ẩn hạng thấp (low-rank compressed latent vector)** duy nhất $c_t^{KV} \in \mathbb{R}^{d_c}$ ($d_c \ll n_h d_h$). Do phép quay vị trí RoPE không giao hoán với phép chiếu khôi phục $W^{UK}$, MLA tách riêng một nhánh Key nhỏ $k_t^R \in \mathbb{R}^{d_R}$ mang thông tin RoPE dùng chung cho mọi head (**Decoupled RoPE**).
   - **Thủ thuật hấp thụ ma trận (Matrix Absorption Trick)** trong suy luận: Khi tính attention score $q_t^T k_j = (x_t W^{UQ}) (W^{UK} c_j^{KV})^T = x_t (W^{UQ} {W^{UK}}^T) {c_j^{KV}}^T$, động cơ nhân gộp trước ma trận $W^{UK}$ vào trọng số query $W^{UQ}$ (và tương tự hấp thụ $W^{UV}$ vào ma trận đầu ra $W^O$). Nhờ đó, **ở pha Decode, hệ thống chỉ cần lưu và đọc đúng vector nén $(c_t^{KV}, k_t^R)$ từ HBM mà không bao giờ phải giải nén lại toàn bộ tensor $K, V$ khổng lồ!**
   $$\text{KV}_{\text{MLA}} = L \cdot (d_c + d_R) \cdot b_{\text{elem}} \quad \text{(Bytes/token)}$$

### 4.3. Ví dụ số tổng hợp kiểm chứng bằng Python: Llama-3-70B-class vs DeepSeek-V2-style MLA

#### Cấu hình tổng hợp A: Mô hình lớp Llama-3-70B GQA
Tham số kiến trúc: $P \approx 70 \times 10^9$, $L = 80$, $n_q = 64$, $n_{kv} = 8$, $d_h = 128$, định dạng BF16 ($b_{\text{elem}} = 2$ byte):
- **Dung lượng trọng số**: $70 \times 10^9 \times 2 = 140.0\text{ GB}$ (tương đương `130.39 GiB`).
- **KV-Cache mỗi token (GQA, $n_{kv}=8$)**:
  $$2 \times 80 \times 8 \times 128 \times 2 = 327,680\text{ Bytes} = 320.00\text{ KiB/token}$$
- **So sánh với MHA ($n_{kv}=64$) và MQA ($n_{kv}=1$) cùng kiến trúc**:
  - MHA: $2 \times 80 \times 64 \times 128 \times 2 = 2,621,440\text{ Bytes} = 2,560.00\text{ KiB/token}$ (**lớn hơn GQA đúng `8.0x`**).
  - MQA: $2 \times 80 \times 1 \times 128 \times 2 = 40,960\text{ Bytes} = 40.00\text{ KiB/token}$ (**nhỏ hơn MHA `64.0x`**).

#### Cấu hình tổng hợp B: Mô hình lớp DeepSeek-V2 MLA `[S199]`
Tham số kiến trúc: $L = 60$, $d_c = 512$, $d_R = 64$, BF16 ($b_{\text{elem}} = 2$ byte); đối chiếu với MHA tương đương có $n_h = 128, d_h = 128$:
- **KV-Cache mỗi token (MLA)**:
  $$60 \times (512 + 64) \times 2 = 69,120\text{ Bytes} = 67.50\text{ KiB/token}$$
- **KV-Cache mỗi token (MHA 128 head tương đương)**:
  $$2 \times 60 \times 128 \times 128 \times 2 = 3,932,160\text{ Bytes} = 3,840.00\text{ KiB/token}$$
- **Mức tiết kiệm của MLA**: giảm **`98.24%`** dung lượng KV-cache (nhỏ hơn **`56.89x`** so với MHA tương đương!).

#### Bảng tổng hợp kích thước KV-Cache cho 1 yêu cầu theo độ dài chuỗi (Synthetic Worked Calculations)

| Kiến trúc (BF16) | Bytes / token | KiB / token | Chuỗi `4,096` token | Chuỗi `32,768` token | Chuỗi `131,072` token |
|---|---:|---:|---:|---:|---:|
| **70B-class MHA** ($L=80, n_{kv}=64, d_h=128$) | `2,621,440` | `2,560.00` | `10.00 GiB` | `80.00 GiB` | `320.00 GiB` |
| **70B-class GQA** ($L=80, n_{kv}=8, d_h=128$) | `327,680` | `320.00` | `1.25 GiB` (`1.3422 GB`) | `10.00 GiB` | `40.00 GiB` |
| **70B-class MQA** ($L=80, n_{kv}=1, d_h=128$) | `40,960` | `40.00` | `0.1563 GiB` | `1.25 GiB` | `5.00 GiB` |
| **DeepSeek-V2 MHA equiv** ($L=60, n_h=128, d_h=128$) | `3,932,160` | `3,840.00` | `15.00 GiB` | `120.00 GiB` | `480.00 GiB` |
| **DeepSeek-V2 MLA** ($L=60, d_c=512, d_R=64$) | `69,120` | `67.50` | `0.2637 GiB` (`270.00 MiB`) | `2.11 GiB` | `8.44 GiB` |

Hãy chú ý con số `80.00 GiB` ở hàng đầu: với MHA trên mô hình 70B, chỉ **một chuỗi dài `32,768` token duy nhất** đã nuốt trọn bộ nhớ HBM của một GPU 80 GiB ngay cả khi chưa nạp một byte trọng số nào! Trong khi đó GQA giảm xuống `10.00 GiB` và MLA nén sâu hơn nữa xuống `2.11 GiB`.

### 4.4. Sàn độ trễ Decode lý thuyết và Giới hạn đồng thời (Latency Floor & Capacity Wall)

Đối với mô hình 70B BF16 (`140.0 GB` trọng số) chạy thuần Decode ở $B = 1$, giả sử lý tưởng đạt 100% băng thông HBM đỉnh và bỏ qua chi phí giao tiếp AllReduce cùng KV-cache, **sàn độ trễ vật lý tuyệt đối** để đọc trọn trọng số một lần là:

$$t_{\text{floor}}(B=1) = \frac{\text{Bytes}_{\text{weights}}}{N_{\text{GPU}} \cdot \text{BW}_{\text{HBM}}}$$

- **1×H100 giả định** (`3.35 TB/s`, không đủ VRAM chứa thực tế ở BF16, chỉ xét mốc tốc độ): `140.0 GB / 3.35 TB/s = 41.79 ms/token` (`23.9 tok/s`).
- **2×H100 TP=2** (`6.70 TB/s` tổng HBM BW): `140.0 GB / 6.70 TB/s = 20.90 ms/token` (`47.9 tok/s`).
- **4×H100 TP=4** (`13.40 TB/s` tổng HBM BW): `140.0 GB / 13.40 TB/s = 10.45 ms/token` (`95.7 tok/s`).

Bây giờ hãy kiểm tra đồng thời **tường dung lượng (Capacity Wall)** và **tác động của batching** trên hệ thống tổng hợp **2×H100 80 GiB (`160 GiB` HBM tổng)**:
1. **Ngân sách KV-Cache còn lại**: Sau khi trừ trọng số `130.39 GiB` (`140.0 GB`) và dự phòng `10.0 GiB` cho activation/CUDA Graphs/workspace, hệ thống chỉ còn **`19.61 GiB`** cho KV-Cache.
2. **Số phiên tối đa ở ngữ cảnh `4,096` token** (`1.25 GiB`/phiên với GQA): $\lfloor 19.61 / 1.25 \rfloor = 15$ phiên đồng thời! Lưu ý hệ quả chí mạng: hệ thống **đụng tường VRAM ở $B = 15$**, tức cách rất xa ngưỡng $B \approx 300$ cần thiết để bão hòa Tensor Core BF16!
3. **Đánh đổi Latency vs Throughput khi tăng batch lên $B = 16$** (giả định vừa đủ chỗ với ngữ cảnh `4,096` token, mỗi phiên cần đọc `1.3422 GB` KV):
   - Tổng lượng dữ liệu đọc từ HBM mỗi bước Decode = `140.0 GB` (weights) + `16 × 1.3422 GB` (`21.47 GB` KV) = `161.47 GB`.
   - Sàn độ trễ mỗi bước trên 2×H100 (`6.70 TB/s`): `161.47 GB / 6.70 TB/s = 24.10 ms/token` — độ trễ từng người dùng chỉ tăng **`15.3%`** so với `20.90 ms/token` ở $B = 1$, nhưng **thông lượng tổng hệ thống tăng vọt `13.87x`** từ `47.9 tok/s` lên **`663.9 tok/s`**!

## 5. Chỉ số SLO trong LLM Inference và Khái niệm Goodput

Trong phục vụ trực tuyến (online serving), đo tốc độ sinh trung bình toàn hệ thống là hoàn toàn chưa đủ. Một kỹ sư hệ thống phải kiểm soát 5 chỉ số tách biệt rõ ràng:

| Chỉ số | Định nghĩa chính xác | Phụ thuộc vật lý chính | Ý nghĩa đối với trải nghiệm người dùng |
|---|---|---|---|
| **TTFT** *(Time to First Token)* | Thời gian từ lúc hệ thống nhận request đến lúc trả về token đầu tiên (Queueing wait + Prefill + KV transfer nếu tách pha). | Compute FLOPs (Prefill), độ dài prompt, tỷ lệ trúng prefix cache, hàng đợi vào. | Cảm giác phản hồi ban đầu của ứng dụng chat/agent. |
| **ITL** *(Inter-Token Latency)* | Khoảng thời gian giữa 2 token đầu ra liên tiếp: $t_k - t_{k-1}$ ($k \ge 2$). | Băng thông HBM (Decode), kích thước batch đang chạy, các đợt *generation stall* do Prefill chen ngang. | Độ mượt khi stream chữ; **p99 ITL** phát hiện ngay hiện tượng "khựng màn hình". |
| **TPOT** *(Time Per Output Token)* | Trung bình thời gian sinh mỗi token trên một request: $\frac{\text{E2E} - \text{TTFT}}{N_{\text{out}} - 1}$. | Tương tự ITL nhưng bị làm phẳng theo trung bình toàn phiên. | Tốc độ đọc trung bình (ví dụ 20–50 ms/token ≈ 20–50 tok/s nhanh hơn tốc độ đọc của người). |
| **E2E Latency** | Tổng thời gian hoàn tất toàn bộ câu trả lời: $\text{TTFT} + (N_{\text{out}} - 1) \cdot \text{TPOT}$. Ví dụ tổng hợp: $\text{TTFT} = 250\text{ ms}, \text{TPOT} = 30\text{ ms}, N_{\text{out}} = 200 \implies \text{E2E} = 6,220\text{ ms} = 6.22\text{ s}$. | Cả Prefill lẫn Decode và độ dài đầu ra $N_{\text{out}}$. | Quan trọng với batch pipeline, tool-calling không stream, hoặc bước rollout trong RL. |
| **Goodput** | Số request/giây (hoặc token/giây) **đồng thời thỏa mãn tất cả các ngưỡng SLO** (ví dụ `TTFT <= SLO_TTFT` **VÀ** `TPOT <= SLO_TPOT`). | Đường biên Pareto Latency–Throughput của toàn bộ scheduler và kiến trúc cụm. | **Thước đo kinh tế thực sự** để tính chi phí trên mỗi triệu token hữu ích (Goodput / GPU-dollar). |

**Cảnh báo đo lường**: Không bao giờ thay thế **p99 ITL** bằng **TPOT trung bình**. Nếu một câu trả lời 200 token (`199` khoảng inter-token) chạy mượt ở 20 ms/token nhưng bị khựng 1 lần duy nhất mất 1,200 ms do một prompt 8K chen vào Prefill, TPOT trung bình chỉ nhích nhẹ từ 20 ms lên `25.9 ms` (vẫn "xanh" trên dashboard!), trong khi người dùng thấy màn hình đóng băng hơn 1 giây!

## 6. Giả định, Giới hạn và Các Chế độ Lỗi Thực tế (Failure Modes & Trade-offs)

1. **Hiệu suất băng thông và FLOPS thực tế thấp hơn thông số đỉnh**: Băng thông HBM thực đạt của các kernel sản xuất thường rơi vào khoảng 70%–85% đỉnh lý thuyết; hiệu suất tính toán thực (MFU — Model FLOPs Utilization) ở Prefill thường đạt 40%–65% tùy độ dài chuỗi và kích thước ma trận. Sàn `20.90 ms/token` ở trên là giới hạn vật lý tuyệt đối, không phải số đo thực tế đạt được ngay.
2. **Chi phí đồng bộ Tensor Parallelism không bằng 0**: Khi tách mô hình 70B lên TP=2 hoặc TP=4, mỗi lớp Transformer phải thực hiện **2 phép AllReduce** qua NVLink (sau Attention $W^O$ và sau MLP Down-proj), tổng cộng `160` lần đồng bộ trên 80 lớp! Ở batch nhỏ, độ trễ cố định của AllReduce chiếm tỷ trọng đáng kể trong TPOT.
3. **Bẫy tràn bộ nhớ do nhầm đơn vị và CUDA Graph bloat**: Quên chuyển đổi `GB` sang `GiB` (chênh `7.37%`), cộng thêm việc ghi quá nhiều CUDA Graph buckets và quên tính bộ đệm tạm thời của LM Head logits `[B, vocab_size]` (với `vocab_size = 128,256`, chỉ riêng ma trận logits FP32 cho `B = 128` đã tốn `62.63 MiB` hay `65.67 MB`, và nếu giữ cả chuỗi Prefill chưa cắt chunk sẽ bùng nổ thành nhiều GiB!) là nguyên nhân hàng đầu gây OOM bất ngờ trên production.
4. **Dải động số học FP16 vs BF16**: FP16 có 5 bit mũ (max `65,504`) rất dễ tràn thành `Inf`/`NaN` khi tính attention logits hoặc activation ngoại lai trong mô hình lớn; BF16 giữ nguyên 8 bit mũ như FP32 (max `~3.4e38`) nên chống tràn cực tốt dù giảm độ chính xác phần định trị (7 bit so với 10 bit).

## 7. Thang năng lực L0–L4 cho bài học này

- **L0**: Tính được Hardware Ridge Point từ đỉnh FLOPS và băng thông HBM; phân biệt được Prefill (compute-bound) với Decode (memory-bandwidth-bound); tính đúng KV-cache mỗi token cho MHA và GQA.
- **L1**: Giải thích được SM, 32-thread Warp, Warp Divergence, Occupancy, Bank Conflict trong SRAM và lý do CUDA Graphs loại bỏ CPU launch overhead ở Decode.
- **L2**: Chứng minh bằng toán học vì sao Decode GEMM tăng AI tuyến tính theo $B$ còn Decode Attention bị khóa ở $\text{AI} \to g = n_q/n_{kv}$; tính toán đầy đủ VRAM budget, latency floor và phân biệt TPOT với p99 ITL.
- **L3**: Giải thích cơ chế nén hạng thấp và *Matrix Absorption Trick* của DeepSeek MLA `[S199]`; chẩn đoán được trên profiler (Nsight Systems / Nsight Compute) xem một kernel đang bị nghẽn HBM, nghẽn compute, nghẽn register spill hay nghẽn CPU launch.
- **L4**: Thiết kế cấu hình phần cứng (GPU SKU, độ rộng TP, định dạng trọng số/KV) dựa trên phân tích Roofline và tường dung lượng KV để tối đa hóa Goodput/$ cho một tập SLO kinh doanh cụ thể.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp Roofline lớp H100 (tổng hợp) và dung lượng KV-Cache MHA/GQA/MQA.*

```mermaid
flowchart LR
    HBM["HBM3/3e (Bandwidth Wall)"] --> L2["L2 Cache"]
    L2 --> SMEM["SRAM / Shared Mem"]
    SMEM --> Reg["Registers & Tensor Cores"]
    Reg --> Pre["Prefill (Compute-Bound)"]
    Reg --> Dec["Decode B=1 (Memory-Bound)"]
```

![Hình tổng hợp Roofline lớp H100 (tổng hợp) và dung lượng KV-Cache MHA/GQA/MQA.](../assets/figures/18_gpu_roofline_and_kv_memory.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`gpu-roofline`)](../docs/visual-lab/index.html#sim=gpu-roofline)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Nếu một GPU thế hệ mới tăng gấp đôi BF16 Tensor Core FLOPS nhưng giữ nguyên băng thông HBM, điều gì sẽ xảy ra với điểm Ridge Point $\text{AI}^*$? Pha Prefill và pha Decode ở $B = 8$ sẽ được hưởng lợi khác nhau như thế nào?
2. Chứng minh từ công thức vì sao trong pha Decode với $S = 8,192$, tăng batch size từ $B = 1$ lên $B = 128$ tăng tốc mạnh cho các lớp chiếu $W^Q, W^K, W^V, W^O$ và FFN, nhưng không làm thay đổi Arithmetic Intensity của phép tính Attention $Q K^T$ và $P V$.
3. Một mô hình giả định có $L = 64$, $n_q = 32$, $n_{kv} = 4$, $d_h = 128$, lưu KV-cache bằng FP8 (`1` byte). Hãy tính số KiB/token và dung lượng GiB cho một chuỗi `65,536` token, rồi kiểm tra có bao nhiêu chuỗi như vậy vừa trong `40 GiB` KV-pool.
4. Tại sao một hệ thống đạt thông lượng tổng 2,000 tok/s và TPOT trung bình 35 ms vẫn có thể đang vi phạm nghiêm trọng trải nghiệm người dùng? Bạn cần bổ sung chỉ số nào để phát hiện ngay?

## 9. Từ khóa tra cứu (Search Keywords)

- `GPU Streaming Multiprocessor warp divergence occupancy register spilling`
- `CUDA shared memory bank conflicts XOR swizzling WGMMA Hopper TMA`
- `Roofline model arithmetic intensity hardware ridge point LLM prefill decode`
- `Grouped-Query Attention GQA DeepSeek MLA Multi-head Latent Attention matrix absorption`
- `LLM inference metrics TTFT TPOT ITL Goodput CUDA Graphs launch overhead`

**Liên kết tiếp theo**: Đi sâu vào các kernel Attention xóa bỏ nút thắt HBM và phân mảnh KV-cache tại [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]], sau đó sang chiến lược lập lịch tại [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]] và lượng tử hóa/speculative decoding tại [[234 - Quantization Speculative Decoding and Constrained Generation]].
