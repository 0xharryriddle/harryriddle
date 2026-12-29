---
title: 230 - AI Inference and Post-Training Engines Hub
tags: [ai-infra/hub, llm-serving, post-training, gpu-systems, learning/navigation]
aliases: ["AI Inference Hub", "LLM Serving and Post-Training Engines Hub"]
created: 2026-12-17
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# AI Inference và Post-Training Engines — Bản đồ kiến trúc hệ thống

## 1. Tiên quyết, phạm vi và vị trí trong hệ thống học tập

Nhánh `68 - AI Inference and Post-Training Engines` là cầu nối chuyên sâu giữa tư duy kỹ thuật hệ thống độ trễ thấp (low-latency systems engineering) tích lũy từ HFT sang hạ tầng phục vụ mô hình ngôn ngữ lớn (LLM Serving), kỹ nghệ GPU kernel (`Triton`/`CUTLASS`/`NVFP4`/`MLIR`), hệ thống tiền huấn luyện quy mô lớn (`5D Parallelism`, `ZeRO/FSDP`), kiến trúc hậu-Transformer (`Mamba`/`SSD`/`DeltaNet`/`Hybrid`) và động cơ hậu huấn luyện học tăng cường (Post-Training RL Systems). Để đọc trọn vẹn chuỗi bài `231`–`239`, người học nên nắm nền tảng tại [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]], kiến trúc chuyển giao công nghệ tại [[88 - HFT to AI Infrastructure Technology Transfer]], phân cấp bộ nhớ và NUMA tại [[84 - NUMA Memory and Compiler Deep Dive]], mạng zero-copy RDMA tại [[80 - RDMA InfiniBand and RoCE Deep Dive]] và vật lý hiệu năng cùng lý thuyết hàng đợi tại [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].

Phạm vi của nhánh này tập trung vào **cơ chế phần cứng, toán học bộ nhớ, kernel GPU, bộ lập lịch serving, song song hóa phân tán và hệ thống RL post-training** ở mức độ kỹ sư trưởng (Principal Systems Engineer). Toàn bộ danh mục nguồn nghiên cứu gốc, phạm vi tuyên bố và giới hạn bằng chứng được chốt tập trung tại [[140 - Verified Source Register]]. Các số liệu cấu hình phần cứng minh họa trong chuỗi bài được gắn nhãn rõ ràng là mô phỏng tổng hợp (synthetic worked examples) dựa trên thông số kiến trúc lý thuyết, không thay thế benchmark đo thực địa trên cluster sản xuất cụ thể.

## 2. Bản đồ kiến trúc tổng thể (Master Architecture Map)

Một hệ thống LLM Inference & Post-Training hiện đại không phải là một lời gọi `model.generate()` đơn lẻ, mà là một đường ống phân tán nhiều tầng nơi từng nút thắt vật lý ở lớp dưới quyết định hoàn toàn thiết kế của lớp trên:

```text
  [Client Requests / Pre-Training Batches / RL Rollout Prompts]
                     │
                     ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 5: Prefix-Aware Router, Admission Control & RL/Train Control  │  ──▶ Note 233, 236, 238
  │   • Prefix-aware load balancing, TTFT overload early rejection      │
  │   • Rollout workers ⇄ Policy learner weight-sync loop (GRPO/PPO)    │
  │   • 5D Pre-Training orchestration, ZeRO/FSDP, MTBF & Async Ckpts    │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 4: Iteration-Level Scheduler & Disaggregation Plane           │  ──▶ Note 233
  │   • Continuous Batching (Orca), Chunked Prefill (Sarathi-Serve)     │
  │   • Prefill-Decode Disaggregation (DistServe / Mooncake)            │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 3: Paged KV-Cache, Prefix Tree & Recurrent State Manager      │  ──▶ Note 232, 233, 239
  │   • Virtual-to-physical Block Tables (PagedAttention / vLLM)        │
  │   • Radix Tree prefix cache & LRU eviction (RadixAttention)         │
  │   • Multi-tier HBM → Host DRAM → NVMe KV pool over RDMA             │
  │   • Recurrent SSM/Hybrid state checkpointing (Mamba/SSD/Jamba)      │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 2: Execution Engine — Kernels, Attention, SSM & Decoding      │  ──▶ Note 232, 234, 237, 239
  │   • IO-aware FlashAttention 1/2/3, Split-KV & SSD/DeltaNet scans    │
  │   • Triton/CUTLASS/CuTe/MLIR kernels, W4A16/FP8/NVFP4 quantization  │
  │   • Lossless Speculative Decoding & Guided FSM/Grammar Decoding     │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 1: GPU Microarchitecture, Roofline Physics & Collective Fabric│  ──▶ Note 231, 235, 237, 238
  │   • SMs, Warps, SRAM XOR-swizzle, TMA/WGMMA/TMEM, CUDA Graphs, HBM  │
  │   • 5D TP/SP/PP/CP/EP collectives over NVLink & GPUDirect RDMA      │
  └─────────────────────────────────────────────────────────────────────┘
```

### Bản đồ các bài học cốt lõi (`231`–`239`)

| Bài học | Trọng tâm cơ chế & bài toán vật lý | Mức độ | Tài liệu nền tảng trọng tâm |
|---|---|---|---|
| [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] | Thực thi SM/Warp/Tensor Core, Roofline model, Arithmetic Intensity Prefill vs Decode, toán học KV-cache (MHA/MQA/GQA/MLA), định nghĩa TTFT/TPOT/Goodput | L0–L3 | Roofline `[S188]`, GPU/HBM & MLA/GQA specs |
| [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]] | Online Softmax 1-pass, tiến hóa FlashAttention 1/2/3, Split-KV FlashDecoding, phân trang KV-cache (PagedAttention) và cây tiền tố (RadixAttention) | L1–L4 | FlashAttention `[S190]`, PagedAttention `[S193]` |
| [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]] | Continuous Batching (Orca), xung đột Prefill–Decode, Chunked Prefill (Sarathi-Serve), tách pha Prefill–Decode (DistServe/Mooncake), routing theo prefix và admission control | L1–L4 | Orca `[S195]`, DistServe `[S197]` |
| [[234 - Quantization Speculative Decoding and Constrained Generation]] | Lượng tử hóa trọng số/kích hoạt/KV (INT8/FP8/INT4, AWQ/GPTQ), Speculative Decoding bảo toàn phân phối chính xác, sinh có cấu trúc bằng FSM/Grammar masking | L2–L4 | Quantization & Speculative Decoding literature |
| [[235 - Distributed Parallelism MoE Serving and Production Engines]] | Song song hóa TP/PP/DP/CP/EP, bài toán All-to-All và cân bằng tải cho Mixture-of-Experts (MoE), kiến trúc động cơ thực tế (vLLM, SGLang, TensorRT-LLM) | L2–L4 | Distributed collectives & MoE serving engines |
| [[236 - Post-Training RL Systems Architecture and Compute Economics]] | Kiến trúc hệ thống RL hậu huấn luyện (PPO/GRPO), nút thắt long-tail rollout, tách rời Actor/Rollout/Reference/Critic, đồng bộ trọng số nhanh, kinh tế học GPU & Goodput/$ | L3–L4 | Post-training RL engines & compute economics |
| [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]] | Occupancy/Register spilling, SRAM bank XOR swizzling, TMA/WGMMA/TMEM, Triton L2 swizzling, đại số CuTe Layout trong CUTLASS, NVFP4 vs MXFP4, MLIR & TorchInductor | L1–L4 | Triton `[S239]`, CUTLASS/CuTe `[S240]`, `[S241]`, NVFP4 `[S243]`, MLIR `[S244]` |
| [[238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance]] | Bộ nhớ tĩnh `16B/param`, ZeRO/FSDP, 5D Parallelism (TP+SP, Zero-Bubble PP, Ring Attention, EP), MFU, ổn định QK-Norm/z-loss và chịu lỗi MTBF/Async Checkpointing ở quy mô 10K+ GPU | L1–L4 | ZeRO `[S246]`, SP `[S247]`, Zero-Bubble `[S248]`, Ring Attention `[S249]`, Llama 3 `[S250]` |
| [[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]] | SSM/Mamba (S6), Mamba-2 State Space Duality (SSD), RWKV & Gated DeltaNet, định lý chặn dưới sao chép GSSM, kiến trúc lai Hybrid Transformer–SSM (Jamba) và hệ quả state checkpointing khi serving | L1–L4 | Mamba `[S252]`, Mamba-2 `[S253]`, Gated DeltaNet `[S254]`, Jelassi `[S255]`, Jamba `[S256]` |

## 3. Hội tụ và Phân kỳ căn bản giữa HFT Low-Latency và AI Infrastructure

Kỹ sư chuyển dịch từ HFT sang AI Infrastructure (xem thêm [[88 - HFT to AI Infrastructure Technology Transfer]]) sở hữu lợi thế đặc biệt lớn vì phần lớn kỷ luật hạ tầng ở tầng vật lý hoàn toàn trùng khớp. Tuy nhiên, nếu áp dụng máy móc trực giác HFT mà không nhận ra điểm phân kỳ cốt lõi về vật lý Roofline `[S188]`, thiết kế hệ thống AI sẽ sụp đổ về hiệu suất chi phí.

### Nơi hai thế giới hội tụ (Shared Systems Physics)

| Trục kỹ thuật | Trong HFT Low-Latency | Trong LLM Inference & Post-Training | Bất biến vật lý chung |
|---|---|---|---|
| **Phân cấp bộ nhớ & locality** | CPU L1/L2/L3 cache, cacheline 64B, tránh NUMA cross-socket ([[84 - NUMA Memory and Compiler Deep Dive]]) | GPU Registers → Shared Memory (SRAM) → L2 → HBM3/3e → PCIe/NVLink domain | Chi phí di chuyển dữ liệu áp đảo chi phí tính toán; hot path không được vượt biên băng thông chậm |
| **Mạng zero-copy & kernel bypass** | DPDK, Solarflare Onload, InfiniBand/RoCEv2 Verbs ([[80 - RDMA InfiniBand and RoCE Deep Dive]]) | GPUDirect RDMA, NCCL AllReduce/All-to-All, truyền KV-cache P→D trong DistServe `[S197]` | Loại bỏ CPU copy, page fault và ngắt hệ điều hành trên đường dữ liệu chính |
| **Cấp phát bộ nhớ không phân mảnh** | Pre-allocated slab/arena pools cho order book, cấm `malloc`/`free` trên hot path | PagedAttention `[S193]` cấp phát block cố định qua Block Table, pre-allocated KV pool | Phương sai từ allocator (fragmentation & GC/OOM stalls) là độc dược đối với tail latency |
| **Kỷ luật phân phối đuôi (tail latency)** | p99 / p99.9 tick-to-trade, tránh coordinated omission ([[243 - Performance Physics Queueing Theory and Mechanical Sympathy]]) | TTFT / TPOT p99, định nghĩa **Goodput**, loại bỏ straggler trong collective sync và RL rollout | Hệ thống đồng bộ luôn phải chờ thành phần chậm nhất; số trung bình che giấu sự cố nghiêm trọng |

### Nơi hai thế giới phân kỳ căn bản (Fundamental Architectural Divergences)

1. **Unbatched `Batch = 1` Latency (HFT) đối lập với Batched Tensor Core Arithmetic Intensity (AI)**:
   - Trong HFT, một tín hiệu sổ lệnh (market data tick) phải được xử lý ngay lập tức ở `batch = 1` trong vài trăm nanosecond đến vài microsecond; cố ý chờ thêm 50 µs để gom batch đồng nghĩa mất quyền ưu tiên hàng đợi (queue priority) và mất toàn bộ alpha.
   - Trong LLM Inference, phần cứng Tensor Core sở hữu năng lực tính toán khổng lồ so với băng thông HBM: theo mô hình Roofline `[S188]`, điểm gãy phần cứng (Hardware Ridge Point) trên GPU chuẩn H100 tổng hợp (`989 TFLOPS` BF16 dense, `3.35 TB/s` HBM3) lên tới `295.2 FLOPs/Byte`. Ở pha Decode với `B = 1`, mỗi token chỉ thực hiện xấp xỉ `1.0 FLOP/Byte` (`0.34%` năng lực Tensor Core) vì GPU phải đọc lại toàn bộ trọng số mô hình chỉ để tính một vector! Do đó, động cơ AI **chủ đích gom batch** (Continuous Batching `[S195]`, Chunked Prefill) và chấp nhận độ trễ ghép batch cỡ millisecond để khấu hao chi phí đọc trọng số và tối đa hóa Goodput trên mỗi đồng chi phí GPU.
2. **Tính tất định bit-for-bit (Determinism) đối lập với Phép cộng dấu phẩy động không kết hợp**:
   - Matching engine hoặc máy trạng thái đồng thuận trong tài chính đòi hỏi tái lập chính xác từng bit. Ngược lại, các phép nhân ma trận GEMM trên Tensor Core với kích thước batch thay đổi liên tục theo Continuous Batching `[S195]` hoặc song song Split-K thay đổi thứ tự cộng dấu phẩy động (`(a + b) + c != a + (b + c)`), dẫn đến chênh lệch logit nhỏ đủ làm thay đổi token khi lấy mẫu gần ngưỡng biên (greedy tie-breaking).
3. **Quy mô trạng thái (State Footprint)**:
   - Sổ lệnh L3 của một sàn giao dịch thường nằm gọn trong vài chục megabyte CPU cache. Trái lại, trọng số mô hình 70B–671B tham số cùng KV-cache của hàng trăm phiên làm việc chiếm từ hàng trăm gigabyte đến nhiều terabyte, buộc hệ thống phải điều phối phân tầng HBM → Host DRAM → NVMe qua mạng RDMA.

## 4. Thang năng lực L0–L4 cho kỹ sư AI Inference & Post-Training

| Cấp độ | Năng lực cốt lõi cần đạt | Minh chứng đầu ra cụ thể |
|---|---|---|
| **L0 — Foundations** | Đọc hiểu phân cấp bộ nhớ GPU, tính được Ridge Point từ Roofline `[S188]`, phân biệt Prefill (compute-bound) với Decode (memory-bandwidth-bound), tính chính xác kích thước KV-cache cho MHA/GQA/MLA và phân biệt TTFT/TPOT/Goodput. | Tự tay lập bảng tính ngân sách VRAM và sàn độ trễ (latency floor) giải thích vì sao một mô hình 70B không chạy nổi 50 phiên song song trên 1 GPU. |
| **L1 — Single-Node Mechanics** | Hiểu cơ chế Online Softmax 1-pass và tiling SRAM trong FlashAttention `[S190]`, hiểu bảng ánh xạ Block Table và Copy-on-Write của PagedAttention `[S193]`, biết cách đọc CUDA trace và nhận diện CPU launch overhead / CUDA Graphs. | Xây dựng bộ mô phỏng hoặc engine tối giản không dùng thư viện serving cho Paged KV-Cache & Online Softmax (`PJ-L1-18`). |
| **L2 — Serving Optimization** | Thiết kế và phân tích Continuous Batching `[S195]`, Selective Batching, Chunked Prefill, RadixAttention prefix caching, các phương pháp lượng tử hóa (W4A16/FP8) và Speculative Decoding cùng ranh giới đánh đổi chất lượng–độ trễ. | Tự cài đặt scheduler Iteration-Level + Chunked Prefill và benchmark phân phối TTFT/TPOT/Goodput dưới tải có phân phối độ dài lệch (`PJ-L2-32`). |
| **L3 — Distributed & Specialist Systems** | Thiết kế hệ thống tách pha Prefill–Decode `[S197]` với truyền KV qua RDMA/NVLink, tối ưu song song TP/EP/CP cho mô hình MoE, chẩn đoán xung đột bank SRAM, SM starvation ở long-context decode và cân bằng tải nhận biết prefix. | Thực hiện chuỗi dự án hệ thống nâng cao về attention kernel / paged memory / disaggregated serving & RL engine (`PJ-L3-42`, `PJ-L3-43`, `PJ-L3-44`). |
| **L4 — Principal Architecture & Economics** | Ra quyết định kiến trúc toàn cụm (cluster-wide): tối ưu tỷ lệ P:D động, hạ tầng tiering HBM–DRAM–NVMe, admission control chống sụp đổ hàng đợi, điều phối hệ thống RL post-training (rollout–learner weight sync) và phân tích TCO / Goodput-per-dollar. | Viết tài liệu RFC kiến trúc chọn phần cứng, chiến lược song song và cấu hình phục vụ đạt SLO thương mại cho workload đa dạng (RAG, Agent, Reasoning). |

## 5. Bản đồ dự án, bài tập thực hành và phỏng vấn chuyên sâu

Tất cả đề bài đều tuân thủ quy ước **chỉ đề bài (problem-only)**, sử dụng dữ liệu tổng hợp chạy offline để người học tự thiết kế và chứng minh năng lực thực chiến:

- **Dự án hệ thống không phụ thuộc thư viện đóng hộp** tại [[253 - Master Zero-Library and Systems Project Briefs]]:
  - `PJ-L1-18`: Nền tảng tính toán Roofline, KV-cache & mô phỏng quản lý bộ nhớ suy luận cấp cơ sở.
  - `PJ-L2-32`: Động cơ lập lịch Continuous Batching, Paged KV-Cache và đánh giá Goodput dưới tải hỗn hợp.
  - `PJ-L3-42`, `PJ-L3-43`, `PJ-L3-44`: Chuỗi dự án chuyên sâu cấp hệ thống về Attention kernel / prefix caching, kiến trúc tách pha Prefill–Decode & song song hóa phân tán, và đường ống hệ thống Post-Training RL.
- **Bài tập định lượng và suy luận toán–hệ thống** tại [[252 - Math Quant Distributed and Inference Practice Problems]].
- **Ngân hàng câu hỏi chẩn đoán và phỏng vấn Onsite Principal/Staff** tại [[251 - Master Onsite Diagnostic and Specialist Interview Questions]].

## 6. Bản đồ tài liệu nghiên cứu gốc (Primary Paper Map)

| Mã nguồn | Công trình / Khung lý thuyết | Đóng góp kiến trúc cốt lõi | Bài học áp dụng chính |
|---|---|---|---|
| `[S188]` | **Roofline Model** (Williams, Waterman, Patterson, 2009) | Khung trực quan kết nối hiệu năng tính toán đỉnh, băng thông bộ nhớ và Arithmetic Intensity để nhận diện nút thắt compute-bound vs memory-bound. | [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] |
| `[S190]` | **FlashAttention** (Dao et al., 2022) | Tính Attention chính xác theo từng khối trong SRAM kết hợp Online Softmax và tính lại ở pha backward, loại bỏ lưu ma trận $N \times N$ trên HBM. | [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]] |
| `[S193]` | **PagedAttention / vLLM** (Kwon et al., 2023) | Áp dụng cơ chế bộ nhớ ảo phân trang của OS vào KV-cache, xóa bỏ phân mảnh ngoại vi và giảm lãng phí cấp phát từ hơn 60% xuống dưới 4%. | [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]] |
| `[S195]` | **Orca** (Yu et al., 2022) | Đề xuất lập lịch mức vòng lặp (Iteration-Level / Continuous Batching) và Selective Batching cho các mô hình Transformer sinh tuần tự. | [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]] |
| `[S197]` | **DistServe** (Zhong et al., 2024) | Tách biệt vật lý cụm Prefill và cụm Decode để xóa bỏ xung đột pha, tối ưu độc lập chiến lược song song cho TTFT và TPOT nhằm cực đại hóa Goodput. | [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]] |
| `[S239]`, `[S240]`, `[S241]`, `[S243]` | **Triton / CUTLASS CuTe / NVFP4** (Tillet et al., 2019; NVIDIA, 2025–2026) | Trình biên dịch GPU mức tile, trừu tượng GEMM phân cấp CUTLASS, đại số `CuTe Layout` và lượng tử hóa khối `NVFP4` (`E2M1`/`E4M3`) cho kernel tốc độ cao. | [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]] |
| `[S246]`, `[S248]`, `[S249]` | **ZeRO / Zero-Bubble PP / Ring Attention** (Rajbhandari et al., 2020; Qi et al., 2024; Liu et al., 2024) | Phân mảnh trạng thái tối ưu hóa/tham số, tách pha ngược `B`/`W` khử bong bóng pipeline và song song ngữ cảnh dài theo khối chồng lấn truyền thông. | [[238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance]] |
| `[S252]`, `[S253]`, `[S255]` | **Mamba / SSD / Jelassi Copying Bound** (Gu & Dao, 2024; Jelassi et al., 2024) | Mô hình SSM chọn lọc phụ thuộc đầu vào, đối ngẫu `State Space Duality` qua ma trận bán khả tách và định lý chặn dưới sao chép trạng thái cố định thúc đẩy kiến trúc lai. | [[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]] |

*(Các nguồn chuyên biệt bổ sung cho chuỗi `234`–`239` — gồm lượng tử hóa/speculative decoding/MoE/RL post-training, OCP MX `[S242]`, MLIR `[S244]`, PyTorch 2 `[S245]`, Sequence Parallelism `[S247]`, Llama 3 `[S250]`, FSDP `[S251]`, Gated DeltaNet `[S254]`, Jamba `[S256]` và RWKV `[S257]` — được trích dẫn trực tiếp trong từng bài học; chi tiết URL, phần bằng chứng trích dẫn ngắn và giới hạn hiệu lực của từng mã nguồn xem tại [[140 - Verified Source Register]].)*

## 7. Giả định, giới hạn và các bẫy tư duy phổ biến

- **Không đồng nhất Throughput thô với Goodput**: Một cấu hình đạt 3,000 tok/s nhưng khiến 40% yêu cầu có TPOT vượt 120 ms là hệ thống thất bại về mặt thương mại.
- **Không ngoại suy tuyến tính từ lý thuyết Roofline**: Roofline `[S188]` đặt ra **cận trên vật lý**, chưa tính overhead đồng bộ AllReduce, phân mảnh tải ở mô hình MoE, chi phí điều phối CPU và xung đột mạng RDMA.
- **Không dùng chung công thức tối ưu cho mọi workload**: Ứng dụng tóm tắt tài liệu dài (prompt 32K, output 200 token) có hình thái nút thắt hoàn toàn khác với mô hình suy luận sâu (prompt 500 token, output 16K chain-of-thought token).

## Phòng thí nghiệm Trực quan và Hình SVG

Toàn bộ 6 mô phỏng tương tác cho **Track 4**: GPU Roofline, KV-Cache MHA/GQA/MQA, Continuous Batching Gantt, Speculative + NVFP4/MXFP4, ZeRO/Pipeline Bubbles, và Hybrid SSM 1:7.

![18_gpu_roofline_and_kv_memory.svg](../assets/figures/18_gpu_roofline_and_kv_memory.svg)

- **Phòng thí nghiệm tương tác:** [Mở mô phỏng gợi ý (`gpu-roofline`)](../docs/visual-lab/index.html#sim=gpu-roofline) · [Toàn bộ 32 mô phỏng](../docs/visual-lab/index.html)
- **Thư viện hình vector:** [Xem 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Tự kiểm tra nhanh trước khi đi sâu (Learner Self-Checks)

1. Hãy giải thích bằng mô hình Roofline `[S188]` vì sao tăng kích thước batch từ `B = 1` lên `B = 64` giúp tăng mạnh thông lượng lớp Linear GEMM trong pha Decode, nhưng lại bị chặn đứng bởi dung lượng HBM trước khi chạm điểm Ridge Point?
2. Nêu 3 bất biến hệ thống có thể chuyển giao trực tiếp từ HFT ([[80 - RDMA InfiniBand and RoCE Deep Dive]], [[84 - NUMA Memory and Compiler Deep Dive]]) sang LLM Serving và 2 điểm phân kỳ bắt buộc phải đổi tư duy thiết kế.
3. Trong một hệ thống phục vụ đa người dùng có cả prompt dài 16K token và phiên chat tương tác ngắn, hãy chỉ ra nguyên nhân vật lý khiến một bộ lập lịch Continuous Batching cơ bản `[S195]` vẫn làm vỡ SLO độ trễ của người dùng đang decode.

## 9. Từ khóa tra cứu (Search Keywords)

- `LLM inference systems architecture Roofline model arithmetic intensity`
- `HFT low latency to AI infrastructure GPUDirect RDMA kernel bypass`
- `FlashAttention PagedAttention Continuous Batching Prefill Decode Disaggregation`
- `LLM serving Goodput TTFT TPOT ITL latency throughput Pareto frontier`
- `Post-training RL systems PPO GRPO rollout learner synchronization`
- `GPU kernel engineering Triton CUTLASS CuTe TMA WGMMA NVFP4 MXFP4 MLIR TorchInductor`
- `Large-scale LLM pre-training 5D parallelism ZeRO FSDP Zero-Bubble Ring Attention MFU MTBF`
- `Post-Transformer SSM Mamba State Space Duality Gated DeltaNet RWKV Jamba hybrid serving`

**Bước tiếp theo**: Bắt đầu đi vào vật lý phần cứng và toán học bộ nhớ tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]].

**Lộ trình nghề nghiệp và chương trình áp dụng**: [[256 - Inference Engineer and Solution Architect Roadmap]] → [[257 - Inference Gateway Project Program]].
