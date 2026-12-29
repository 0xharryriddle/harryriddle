---
title: 235 - Distributed Parallelism MoE Serving and Production Engines
tags: [ai-inference, distributed-systems, tensor-parallelism, moe, nccl, vllm, sglang, tensorrt-llm]
aliases: [Distributed LLM Parallelism MoE Serving and Production Engines]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Distributed Parallelism, MoE Serving và Production Inference Engines

Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]], [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]], [[234 - Quantization Speculative Decoding and Constrained Generation]], [[80 - RDMA InfiniBand and RoCE Deep Dive]]. Điều hướng trung tâm tại [[230 - AI Inference and Post-Training Engines Hub]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], và [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]. Bài tập và dự án triển khai nằm tại [[252 - Math Quant Distributed and Inference Practice Problems]] và [[253 - Master Zero-Library and Systems Project Briefs]].

Khi kích thước mô hình vượt quá dung lượng VRAM của một GPU đơn (ví dụ dense 70B cần `140 GB` ở BF16, hoặc MoE 671B như DeepSeek-V3 cần hơn `670 GB` ngay cả ở FP8 [S200]), hoặc khi lưu lượng cần phục vụ hàng chục nghìn request/giây với SLO độ trễ nghiêm ngặt, bài toán suy luận chuyển từ tối ưu đơn GPU sang **thiết kế topology song song phân tán** và **lựa chọn serving engine sản xuất**. Mọi quyết định kiến trúc ở tầng này đều bị chi phối bởi một bất biến vật lý: chênh lệch băng thông và độ trễ giữa **HBM nội bộ GPU**, **NVLink/NVSwitch nội node**, và **InfiniBand/RoCE RDMA liên node** (xem [[80 - RDMA InfiniBand and RoCE Deep Dive]]).

---

## 1. Phân loại Song song hóa (Parallelism Taxonomy) và Chi phí Giao tiếp

### 1.1 Tensor Parallelism (TP — Megatron-LM)

**Tensor Parallelism (TP)** chia nhỏ chính các ma trận trọng số của từng lớp Transformer lên $N_{\text{TP}}$ GPU để tất cả cùng xử lý một token/batch song song, qua đó cắt giảm độ trễ từng bước (TPOT) tỉ lệ gần nghịch đảo với $N_{\text{TP}}$ [S206].

Thiết kế kinh điển của **Megatron-LM** tránh đồng bộ trung gian bằng cách ghép cặp **Column-Parallel Linear** đi ngay sau bởi **Row-Parallel Linear** trong cả hai khối MLP và Multi-Head Attention (MHA/GQA) [S206]:

1. **Khối MLP** ($Y = \text{GeLU}(X A) B$):
   - Chia ma trận đầu $A$ theo **cột**: $A = [A_1, A_2, \dots, A_{N_{\text{TP}}}]$. Mỗi GPU $r$ tính cục bộ $Z_r = \text{GeLU}(X A_r)$ **không cần giao tiếp**, vì hàm kích hoạt phi tuyến (GeLU / SwiGLU) tác động độc lập theo từng phần tử!
   - Chia ma trận sau $B$ theo **hàng**: $B = [B_1^T, B_2^T, \dots, B_{N_{\text{TP}}}^T]^T$. Mỗi GPU $r$ tính tích từng phần $Y_r = Z_r B_r$.
   - Thực hiện đúng **1 phép `AllReduce` (tổng)** để thu kết quả cuối $Y = \sum_{r=1}^{N_{\text{TP}}} Y_r$ trên mọi GPU [S206].
2. **Khối Attention**:
   - Chia các attention head đều lên $N_{\text{TP}}$ GPU (Column-Parallel cho $W_Q, W_K, W_V$). Mỗi GPU tính độc lập toàn bộ phép nhân $QK^T$, softmax và nhân $V$ cho tập head của mình (ràng buộc kỹ thuật: với GQA, $N_{\text{TP}}$ phải chia hết số KV heads hoặc phải nhân bản KV heads nếu $N_{\text{TP}} > N_{\text{KV}}$).
   - Ma trận chiếu đầu ra $W_O$ chia theo **hàng** (Row-Parallel), kết thúc bằng đúng **1 phép `AllReduce`** [S206].

**Kết quả bất biến**: Mỗi lớp Transformer chỉ cần đúng **2 phép `AllReduce`** trong lượt forward (1 sau Attention, 1 sau MLP) [S206]. Vì `AllReduce` nằm trực tiếp trên **đường găng đồng bộ (synchronous critical path)** của từng lớp, TP bắt buộc phải chạy trong phạm vi **NVLink / NVSwitch nội node** (`TP=2, 4, 8`). **Tuyệt đối không kéo dài TP qua Ethernet chậm** — phần kiểm chứng số ở Mục 2 sẽ chỉ rõ lý do định lượng!

### 1.2 Pipeline Parallelism (PP) và công thức Bubble Fraction

**Pipeline Parallelism (PP)** cắt mô hình theo chiều sâu: đặt $L / p$ lớp liên tiếp lên mỗi giai đoạn (*stage*) $1, \dots, p$ (thường mỗi stage là một node riêng biệt) [S206].

- **Giao tiếp**: Chỉ gửi tensor activation **điểm-tới-điểm (Point-to-Point `Send/Recv`)** kích thước $B_{\text{tok}} \cdot H \cdot \text{bytes}$ giữa stage $i$ và $i+1$, đòi hỏi băng thông thấp hơn nhiều so với `AllReduce` nên phù hợp chạy **liên node** qua RDMA/InfiniBand.
- **Nhược điểm chí mạng — Pipeline Bubble**: Khi xử lý $m$ microbatch tuần tự theo lịch cơ bản (GPipe / 1F1B chuẩn trong huấn luyện hoặc lô request đồng bộ), thời gian chờ lấp đầy và rút cạn ống dẫn tạo ra tỉ lệ thời gian GPU nhàn rỗi (*bubble fraction*) [S206]:
  $$\text{Bubble Fraction}_{\text{std}} = \frac{p - 1}{m + p - 1}$$
- **Giảm thiểu bubble**:
  - **1F1B (One-Forward-One-Backward)** giới hạn bộ nhớ activation đỉnh bằng $O(p)$ thay vì $O(m)$, trong khi **Interleaved 1F1B** chia mỗi thiết bị thành $v$ giai đoạn ảo (*virtual pipeline stages*), thu hẹp thời gian bubble xấp xỉ theo hệ số $v$ ($\approx \frac{p-1}{v m + p - 1}$) [S206].
  - Trong **production inference**, PP không cải thiện độ trễ đơn lẻ (thực tế hơi tăng latency vì thêm hop mạng giữa các stage), nhưng giúp tăng **tổng thông lượng** khi kết hợp **continuous batching** và **chunked prefill** để liên tục bơm microbatch giữ đầy pipeline (xem [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]]).

*Kiểm chứng số tổng hợp cho PP ($p = 4$ stages)*:

| Số microbatches $m$ | Bubble chuẩn $\frac{p-1}{m+p-1}$ | Bubble Interleaved ($v = 2$, xấp xỉ) | Nhận xét hệ thống |
| :---: | :---: | :---: | :--- |
| `4` | `42.86%` | `27.27%` | Lãng phí gần nửa cluster — không hiệu quả |
| `16` | `15.79%` | `8.57%` | Bắt đầu chấp nhận được cho serving/training lớn |
| `32` | `8.57%` | `4.48%` | Ổn định, nhưng đòi hỏi batch đủ lớn |

### 1.3 Context / Sequence Parallelism (SP / Ring Attention / DeepSpeed-Ulysses)

Khi độ dài ngữ cảnh đạt `128K – 1M` tokens, ngay cả khi trọng số vừa VRAM, **activation trung gian và KV-cache của một request đơn** vẫn tràn bộ nhớ 1 GPU. Ta buộc phải cắt dọc chiều chuỗi $S$ lên $N_{\text{CP}}$ GPU:

- **Megatron Sequence Parallelism (SP)** [S206]: Cắt chiều sequence ở các lớp không nằm trong TP (`LayerNorm`, `Dropout`, residual add) để loại bỏ activation lặp lại giữa các rank TP; đổi 1 `AllReduce` thành `ReduceScatter` + `AllGather` (cùng tổng lưu lượng truyền!).
- **Ring Attention (Context Parallelism)**: Chia các khối `Q, K, V` dọc chiều sequence trên $N_{\text{CP}}$ GPU sắp thành vòng tròn. Trong khi mỗi GPU tính FlashAttention trên block cục bộ, nó truyền bất đồng bộ block `K, V` sang GPU láng giềng tiếp theo (chồng lấn communication với $O(S^2)$ attention compute). Lý tưởng khi `S` cực lớn khiến tính toán attention che phủ hoàn toàn truyền KV.
- **DeepSpeed-Ulysses**: Dùng một cặp `AllToAll` chuyển đổi từ trạng thái **sharded theo sequence** ($S/N_{\text{CP}}$, đủ $H$ heads) sang **sharded theo heads** (đủ $S$, $H/N_{\text{CP}}$ heads), chạy FlashAttention chuẩn trên từng GPU rồi `AllToAll` đảo lại. Độ trễ thấp hơn Ring Attention ở ngữ cảnh trung bình, nhưng bị giới hạn bởi số attention heads ($N_{\text{CP}} \le N_{\text{heads}}$).

### 1.4 Data Parallelism (DP) + Expert Parallelism (EP) cho Mixture-of-Experts (MoE)

Với kiến trúc **Mixture-of-Experts (MoE)** như DeepSeek-V3 (671B tổng tham số, 256 routed experts + 1 shared expert, kích hoạt top-$k = 8$ experts mỗi token) [S200], dùng TP thuần là lãng phí nghiêm trọng vì mỗi expert FFN vốn rất hẹp (chia nhỏ hơn nữa làm mất hiệu suất Tensor Core và nhân đôi KV-cache khi chạy MLA). Giải pháp sản xuất hiện đại là tách biệt **Attention (chạy DP)** với **MoE FFN (chạy EP)** [S200]:

1. **Cơ chế DP + EP**: Mỗi GPU (hoặc nhóm nhỏ) giữ bản sao trọng số Attention và phục vụ các request độc lập (**Attention DP** — tránh nhân bản KV-cache và tăng kích thước batch hiệu dụng cho toàn cluster!). Trước khi vào lớp MoE, các GPU thực hiện **`AllToAll` Token Dispatch** gửi từng token tới đúng GPU đang lưu trữ top-$k$ expert được router chọn; sau khi các expert tính toán cục bộ, thực hiện **`AllToAll` Token Combine** gom kết quả trả về đúng GPU gốc theo trọng số gating [S200].
2. **Kiến trúc triển khai tách biệt Prefill / Decode của DeepSeek-V3** [S200]:
   - **Prefill cluster (đơn vị tối thiểu 4 nodes = 32 GPUs)**: sử dụng **DP + EP32** (cùng `TP4+SP` trên tầng Attention trong cấu hình báo cáo) [S200]. Vì Prefill có mật độ token cực lớn, EP32 đủ để mỗi expert nhận lô token lớn tối ưu GEMM Tensor Core mà không phát sinh truyền mạng dư thừa.
   - **Decode cluster (40 nodes = 320 GPUs)**: mở rộng thành **DP + EP320** [S200]. Do pha Decode cực kỳ nhạy với dung lượng trọng số đọc từ HBM, trải mỏng 256 routed experts lên quy mô 320 GPU giảm tải đọc trọng số trên từng thiết bị và tối đa hóa tổng batch size hệ thống!
3. **Giải bài toán Hot-Expert Straggler bằng Redundant Experts**: Trong lưu lượng thật, phân phối định tuyến MoE không bao giờ đều — vài "hot experts" (ví dụ chuyên xử lý cú pháp code hoặc ngữ pháp phổ biến) có thể nhận lượng token gấp 2×–4× trung bình, biến GPU chứa nó thành nút cổ chai giữ chân toàn bộ 319 GPU còn lại tại rào cản đồng bộ `AllToAll`! DeepSeek-V3 giải quyết bằng cách **nhân bản động các hot experts (redundant experts)** dựa trên thống kê tải định kỳ (ví dụ cập nhật mỗi 10 phút) lên các slot dự phòng (ví dụ trên cụm EP320 có thêm các bản sao redundant experts rải đều, định tuyến token ngẫu nhiên/cân bằng giữa các bản sao của cùng một hot expert) [S200].
4. **Che khuất hoàn toàn độ trễ `AllToAll` bằng Micro-batch Overlap + IBGDA**: DeepSeek-V3 tách lô decode/prefill thành **hai micro-batch độc lập** chồng lấn nhau (*dual-batch overlap*): trong khi micro-batch A chạy tính toán Attention/MLP cục bộ trên Tensor Core, micro-batch B chạy truyền `AllToAll` dispatch/combine qua **NVLink** và **InfiniBand GPUDirect Async (IBGDA / NVSHMEM)** — cho phép GPU kernel tự khởi tạo lệnh RDMA trực tiếp tới NIC mà không cần CPU proxy xen ngang [S200] (xem cơ chế kernel-bypass RDMA tại [[80 - RDMA InfiniBand and RoCE Deep Dive]]).

*Kiểm chứng lưu lượng `AllToAll` tổng hợp trên kiến trúc MoE ($k = 8$, $H = 7168$)*:
- **Dispatch ở FP8 (`1 B/elem`)**: mỗi token gửi tới 8 experts mang theo $8 \times 7168 \times 1 = 57344\text{ B}$ (`57.344 KB`).
- **Combine ở BF16 (`2 B/elem`)** để bảo toàn độ chính xác phép cộng có trọng số: mỗi token nhận về $8 \times 7168 \times 2 = 114688\text{ B}$ (`114.688 KB`).
- Tổng lưu lượng mạng hai chiều lên tới **`172.032 KB/token`** trên mỗi lớp MoE — giải thích vì sao liên kết NVLink + InfiniBand/RDMA tốc độ cao là điều kiện tiên quyết sống còn cho MoE EP quy mô lớn!

---

## 2. Nguyên thủy Giao tiếp Tập thể (Collective Communication Primitives)

Mọi chiến lược song song hóa đều quy về 4 phép toán tập thể cốt lõi triển khai trong **NCCL** (trên NVLink/RDMA) và **NVSHMEM** (cho one-sided put/get không qua CPU):

| Primitive | Ngữ nghĩa toán học | Lưu lượng truyền/nhận mỗi GPU (tensor kích thước $M$) | Vị trí xuất hiện trong LLM |
| :--- | :--- | :---: | :--- |
| **`AllReduce`** | Tổng (hoặc max/min) dữ liệu từ $N$ GPU và phân phát kết quả đủ tới cả $N$ GPU | **Ring**: $2 \frac{N-1}{N} M$ | Sau mỗi khối Attention và MLP trong **TP** [S206] |
| **`ReduceScatter`** | Tổng dữ liệu rồi cắt làm $N$ mảnh, mỗi GPU giữ đúng $1/N$ kết quả | $\frac{N-1}{N} M$ | **SP**, **ZeRO-2/3 / FSDP** gradient sync |
| **`AllGather`** | Gom $N$ mảnh kích thước $M/N$ từ mỗi GPU thành bản đủ $M$ trên mọi GPU | $\frac{N-1}{N} M$ | **SP**, **ZeRO-3 / FSDP** weight gather |
| **`AllToAll`** | Cá nhân hóa (personalized): GPU $i$ gửi mảnh riêng $M_{ij}$ cho GPU $j$ | $\frac{N-1}{N} M$ (đều); tệ hơn mạnh khi lệch tải! | **MoE Expert Parallelism** dispatch/combine [S200], **Ulysses CP** |

### 2.1 Ring vs Tree AllReduce và Kiểm chứng băng thông TP=8

Hai thuật toán `AllReduce` chính của NCCL cân bằng giữa **độ trễ khởi phát ($\alpha$, latency)** và **băng thông truyền ($\beta^{-1}$, bandwidth)**:
- **Ring AllReduce** (gồm 1 pha `ReduceScatter` vòng tròn + 1 pha `AllGather` vòng tròn): băng thông tối ưu tuyệt đối ($2 \frac{N-1}{N} M$, tiệm cận $2M$ khi $N$ lớn), nhưng độ trễ tăng tuyến tính theo $2(N-1)$ bước nhảy (*hops*). Tối ưu cho **tensor lớn** (Prefill, đồng bộ gradient).
- **Double Binary Tree / NVLS (NVSwitch SHARP)**: độ trễ chỉ tăng theo $O(\log N)$ hops (hoặc $O(1)$ với in-network reduction trên NVSwitch SHARP!), tối ưu tuyệt đối cho **tensor nhỏ trong pha Decode** nơi latency quyết định tất cả.

*Ví dụ kiểm chứng bằng Python (mô hình băng thông lý thuyết)*: Xét **TP = 8** ($N = 8$), hidden dimension $H = 8192$, BF16 (`2 B`), mô hình 80 lớp (**160 lần `AllReduce` mỗi bước forward**). So sánh **NVLink nội node** (`450 GB/s` đơn hướng mỗi GPU) với **100 Gbps Ethernet** (`12.5 GB/s`):

| Chế độ | Số token $B_{\text{tok}}$ | Kích thước tensor $M$ | Lưu lượng Ring/GPU $2\frac{7}{8}M$ | Thời gian NVLink (1 lần / 160 lần) | Thời gian 100GbE (1 lần / 160 lần) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Prefill** | `1024` | `16.777216 MB` | `29.360128 MB` | `65.24 µs` / **`10.44 ms`** | `2348.81 µs` / **`375.81 ms`** |
| **Decode** | `32` | `0.524288 MB` | `0.917504 MB` | `2.04 µs` / **`0.33 ms`** (+latency) | `73.40 µs` / **`11.74 ms`** (+TCP/IP jitter!) |

Con số nói lên tất cả: kéo `TP=8` qua 100GbE tiêu tốn tới **`375.81 ms` chỉ riêng thời gian truyền băng thông** cho 1024 token prefill (chưa kể TCP/IP jitter và độ trễ gói tin!), chậm hơn **36×** so với NVLink! Ở pha Decode ($M = 524.288\text{ KB}$), phần băng thông trên NVLink chỉ `2.04 µs`, tức hệ thống rơi thẳng vào **miền latency-bound** — đây là lý do phần cứng NVSwitch SHARP và **GPUDirect RDMA** (bỏ qua toàn bộ CPU/kernel network stack, xem [[80 - RDMA InfiniBand and RoCE Deep Dive]]) là bắt buộc ở quy mô cluster lớn.

---

## 3. So sánh Kiến trúc Chuyên sâu các Production Serving Engines

Không có một engine "tốt nhất cho mọi tình huống". Bốn hệ thống thống trị hệ sinh thái suy luận hiện đại có các quyết định đánh đổi kiến trúc rất rõ ràng:

| Engine | Kiến trúc cốt lõi & Điểm mạnh đột phá | Chiến lược Kernel / Runtime | Điểm yếu & Trade-off | Kịch bản ưu tiên |
| :--- | :--- | :--- | :--- | :--- |
| **vLLM** [S193] | **PagedAttention** quản lý KV-cache dạng block chống phân mảnh; **kiến trúc V1** tách quy trình scheduler tối thiểu hóa overhead CPU Python + zero-overhead prefix caching; hệ sinh thái mô hình, quantization (AWQ/GPTQ/FP8) và plugin rộng nhất | PyTorch + custom CUDA/FlashAttention/Marlin kernels + `torch.compile` / CUDA Graphs | Độ trễ tối ưu sát phần cứng đôi khi kém hơn AOT engine biên dịch riêng trên một model cố định; cần tuning kỹ ở cấu hình MoE EP siêu lớn | Mặc định mạnh nhất cho nền tảng đa mô hình (multi-model platform), triển khai nhanh, phục vụ sản xuất tổng quát |
| **SGLang** [S194] | **RadixAttention** tổ chức toàn bộ KV-cache trong cây Radix (LRU eviction) tái sử dụng prefix đa lượt hội thoại & agent tree cực mạnh; **Compressed FSM jump-forward** & **XGrammar** overlap CPU–GPU; dẫn đầu về triển khai **DeepSeek-V3 DP+EP + Dual-batch overlap** | Frontend DSL + runtime backend tối ưu cao (FlashInfer / DeepGEMM / DeepEP) + zero-overhead scheduler | Hệ sinh thái phần cứng không-NVIDIA (non-CUDA) từng phát triển sau vLLM | Agentic workflow nhiều prefix lặp lại, structured output dày đặc, phục vụ MoE khổng lồ (DeepSeek-V3/R1), rollout engine cho RL |
| **TensorRT-LLM** [S197] | Biên dịch **Ahead-of-Time (AOT)** đồ thị TensorRT tối ưu đặc thù từng kiến trúc GPU NVIDIA; tích hợp sâu **CUTLASS FP8 / FP4 (NVFP4)**, **In-flight batching** (continuous batching C++ runtime), hỗ trợ Multi-GPU NVLink/NVSHMEM sát phần cứng nhất | C++ runtime + TensorRT engine compilation + custom fused plugins | Chu trình build engine dài & cứng nhắc theo phiên bản GPU/batch/shape (dù backend PyTorch mới đang cải thiện); debug khó hơn mã Python mở | Dịch vụ quy mô lớn cố định một vài mô hình flagship trên GPU NVIDIA Hopper/Blackwell cần vắt kiệt từng % throughput/USD |
| **llama.cpp / GGUF** [S198] | Định dạng nhị phân tự chứa **GGUF** + hệ sinh thái lượng tử hóa siêu đa dạng (K-quants `Q4_K_M`, `Q5_K_M`, `IQ2/IQ3` importance matrix); chạy thuần C/C++ gần như không phụ thuộc ngoài; khai thác tối đa **CPU SIMD (AVX-512/AMX)** và **Apple Silicon Unified Memory (Metal)** | `ggml` tensor library (CUDA, Metal, Vulkan, CPU BLAS/SIMD) | Không được thiết kế cho multi-node high-concurrency SaaS cluster (thiếu Paged/Radix distributed EP scheduling quy mô lớn như vLLM/SGLang) | Triển khai biên (edge/on-device), máy trạm nội bộ không rò rỉ dữ liệu, lập trình viên chạy model lớn trên Unified Memory |

---

## 4. Kinh tế học Phục vụ Sản xuất (Serving Economics) và Vận hành (Ops)

### 4.1 CUDA Graphs vs Dynamic Shapes

Trong pha Decode với batch nhỏ và mô hình nhiều lớp (hoặc MoE nhiều kernel nhỏ), thời gian thực thi mỗi CUDA kernel trên GPU chỉ khoảng `5–20 µs`, trong khi chi phí **CPU launch overhead** qua Python/PyTorch có thể lên tới `10–30 µs` mỗi kernel! Kết quả là GPU liên tục bị **CPU-bound (kernel launch starvation)** với những khoảng trống trắng trên timeline `Nsight Systems`.

- **CUDA Graph Capture** ghi lại toàn bộ chuỗi hàng trăm kernel của một bước Decode (kèm các mũi tên phụ thuộc) thành một đồ thị tĩnh trên GPU; đến runtime, CPU chỉ cần gọi **1 lệnh duy nhất `cudaGraphLaunch()`**, cắt bỏ gần như toàn bộ launch overhead!
- **Trade-off với Dynamic Shapes**: CUDA Graph đóng băng hoàn toàn địa chỉ bộ nhớ và kích thước tensor (shape). Trong continuous batching, số request đang chạy thay đổi liên tục mỗi bước! Các engine như vLLM và SGLang giải quyết bằng cách **capture sẵn một tập kích thước batch rời rạc** (ví dụ `B ∈ {1, 2, 4, 8, 16, 32, 64, 128, 256}`) và **pad** batch thực tế lên bucket gần nhất (chấp nhận tính toán thừa nhẹ để đổi lấy zero launch overhead), đồng thời chạy **eager mode** cho các bước có Prefill dài đột biến. Lưu ý: mỗi CUDA Graph được capture chiếm thêm một phần memory pool tĩnh trên VRAM (có thể tốn vài GB nếu capture quá nhiều bucket!).

### 4.2 Autoscaling đúng vật lý: Tại sao GPU Compute % là tín hiệu sai?

Một sai lầm vận hành kinh điển của kỹ sư hạ tầng web khi chuyển sang AI serving là thiết lập Kubernetes HPA autoscale theo **`DCGM_FI_DEV_GPU_UTIL` (GPU utilization %)**!

Vì sao chỉ số này gây thảm họa?
1. **`GPU_UTIL` chỉ đo tỷ lệ thời gian có ít nhất 1 kernel đang chạy trên GPU** — không phân biệt GPU đang tính 100% Tensor Core hay chỉ đang chạy 1 token decode nghẽn HBM ở batch size 1! Một replica có `B = 1` vẫn báo `GPU_UTIL = 95%`, khiến HPA scale-out điên cuồng lúc vắng khách và đốt sạch ngân sách!
2. Ngược lại, khi traffic tăng mạnh, điểm sập thật sự của LLM serving là **tràn KV-cache blocks** dẫn tới **preemption/recomputation** (làm p99 TPOT tăng vọt gấp 5×) và **bùng nổ hàng đợi chờ Prefill** (làm p99 TTFT vượt SLO; xem thêm lý thuyết hàng đợi và overload control tại [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]).

**Các tín hiệu Autoscaling đúng chuẩn Production**:
- **`kv_cache_usage_perc`** (tỉ lệ block KV-cache đã cấp phát, ngưỡng cảnh báo/scale-out điển hình `70%–80%`).
- **`num_requests_waiting` & `time_in_queue` (TTFT queue wait p95/p99)**: đo trực tiếp áp lực hàng đợi sắp phá vỡ TTFT SLO.
- **`running_batch_tokens` & `preemption_count`**: phát hiện sớm hiện tượng thrashing KV-cache.
- Kết hợp **prefix-cache-aware routing** (định tuyến request có cùng system prompt/conversation ID về cùng replica thay vì round-robin mù quáng để tối đa hóa tỉ lệ trúng RadixAttention / Automatic Prefix Caching!).

### 4.3 Công thức Kinh tế học: Cost per 1M Tokens

Đơn vị kinh tế cốt lõi của mọi dịch vụ suy luận AI là **chi phí trên 1 triệu token (`$/1M tokens`)**:

$$\text{Cost per 1M tokens} = \frac{P_{\text{GPU}} \times 10^{6}}{3600 \times T_{\text{tok/s/GPU}} \times U}$$

Trong đó:
- $P_{\text{GPU}}$: giá thuê hoặc khấu hao toàn phần của 1 GPU mỗi giờ (`$/GPU-hr`, bao gồm điện, làm mát, mạng RDMA và chi phí vận hành).
- $T_{\text{tok/s/GPU}}$: thông lượng tối đa mỗi GPU đạt được **tại đúng mức SLO mục tiêu** (p99 TTFT và p99 TPOT) — tuyệt đối không dùng con số benchmark batch vô hạn bỏ qua latency!
- $U \in (0, 1]$: hệ số sử dụng trung bình thực tế (*effective average utilization*) xuyên suốt chu kỳ ngày-đêm (diurnal traffic) và khoảng đệm dự phòng (headroom).

*Kiểm chứng số bằng Python (ví dụ kinh tế tổng hợp với $P_{\text{GPU}} = \$3.50/\text{hr}$)*:

| Kịch bản vận hành | Thông lượng tại SLO $T$ (`tok/s/GPU`) | Utilization $U$ | **Cost per 1M tokens** | Hệ số so với baseline |
| :--- | :---: | :---: | :---: | :---: |
| Lý tưởng benchmark (không có thực tế) | `1200` | `1.00` | **`$0.8102`** | `0.55×` |
| Production thực tế (BF16 / autoscaling tốt) | `1200` | `0.55` | **`$1.4731`** | `1.00×` (baseline) |
| Provision tĩnh kém (không autoscale theo KV/queue) | `1200` | `0.25` | **`$3.2407`** | `2.20×` (đắt gấp 2.2 lần!) |
| Tối ưu FP8 + RadixAttention + EP (`2×` thông lượng) | `2400` | `0.55` | **`$0.7365`** | `0.50×` (rẻ một nửa!) |

Công thức này phơi bày một chân lý kinh doanh sâu sắc: **nâng Utilization từ `0.25` lên `0.55` nhờ autoscaling đúng chỉ số KV/queue và tách Prefill/Decode tiết kiệm chi phí tương đương việc tối ưu kernel tăng tốc mô hình hơn 2 lần!** Trong hệ thống thực, cần tính riêng giá thành input token (Prefill, compute-bound, rẻ hơn thường 3×–5×) và output token (Decode, memory/KV-bound, đắt hơn nhiều) vì chi phí GPU-giây tiêu thụ trên mỗi output token cao vượt trội.

---

## 5. Giả định, Lỗi thực tế (Failure Modes) và Trade-offs

1. **Kéo TP vượt ranh giới NVLink (Cross-Node TP Anti-Pattern)**:
   - *Hậu quả*: Độ trễ `AllReduce` tăng gấp hàng chục lần, biến toàn bộ cluster GPU đắt tiền thành thời gian chờ mạng.
   - *Nguyên tắc*: Giữ `TP ≤ số GPU trong 1 NVLink domain` (thường `≤ 8`). Nếu mô hình vẫn không vừa, kết hợp **PP** (với dense model) hoặc **DP + EP** (với MoE) liên node.
2. **Mất cân bằng tải Expert (MoE Routing Collapse / Straggler Amplification)**:
   - *Hậu quả*: Một GPU giữ hot expert nhận tải gấp 3× trung bình kéo tụt tốc độ toàn bộ 320 GPU khác trong pha đồng bộ `AllToAll`.
   - *Khắc phục*: Redundant expert placement cập nhật định kỳ theo telemetry online [S200], kết hợp auxiliary-loss-free load balancing từ lúc huấn luyện.
3. **Round-Robin Load Balancing phá hủy Prefix Cache**:
   - *Hậu quả*: Chia đều các lượt hội thoại tiếp nối của cùng một agent session ra 10 replica khác nhau làm tỉ lệ cache hit tụt về 0%, đội chi phí Prefill lên gấp nhiều lần.
   - *Khắc phục*: Nhất quán định tuyến theo prefix hash / session affinity có cơ chế spillover khi một replica chạm ngưỡng tải KV-cache (xem [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]).
4. **CUDA Graph VRAM Exhaustion & Cold-Start Spikes**:
   - *Hậu quả*: Capture quá nhiều bucket batch sizes làm thu hẹp không gian KV-cache còn lại; mở rộng autoscaler chậm do phải tải checkpoint hàng trăm GB và biên dịch/warm-up CUDA graph tốn 2–5 phút.
   - *Khắc phục*: Dùng weight streaming qua mạng tốc độ cao / local NVMe cache, giữ warm pool tối thiểu, và giới hạn hợp lý danh sách CUDA Graph buckets.

---

## 6. Thang năng lực L0–L4

- **L0 (Nền tảng)**: Phân biệt chính xác 4 trục song song hóa (`TP`, `PP`, `SP/CP`, `DP+EP`) và xác định được phép toán tập thể (`AllReduce`, `AllToAll`, `Send/Recv`) gắn với từng trục.
- **L1 (Triển khai)**: Tính được lưu lượng Ring `AllReduce`, tỉ lệ Pipeline Bubble, và chi phí `$/1M tokens` từ công thức; triển khai đúng cấu hình TP/DP trên vLLM hoặc SGLang.
- **L2 (Tối ưu hệ thống)**: Thiết kế được chính sách autoscaling theo KV-cache/queue metrics + prefix-aware routing; tối ưu kích thước CUDA Graph buckets và chẩn đoán GPU launch starvation bằng profiling.
- **L3 (Kiến trúc Production)**: Lựa chọn và tính toán topology toàn cụm (Prefill vs Decode disaggregation, `TP` vs `PP` vs `DP+EP`, redundant experts) cho một mô hình cụ thể để đạt p99 TTFT/TPOT SLO với `$/1M tokens` tối ưu nhất.
- **L4 (Nghiên cứu & Systems Engineering)**: Thiết kế chiến lược chồng lấn giao tiếp-tính toán (`dual-batch overlap`), tối ưu kernel `AllToAll` trên NVSHMEM/IBGDA, và xây dựng bộ định tuyến phân tán nhận thức tải KV-cache toàn cục.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo phân mảnh bộ nhớ và đường ống cho suy luận song song phân tán MoE.*

```mermaid
flowchart LR
    Tok["Tokens"] --> TP["Tensor Parallel (Intra-Node NVLink)"]
    Tok --> Router["MoE Gate / Router"]
    Router -->|"All-to-All Dispatch"| Exp["Expert Parallel GPUs (EP)"]
    Exp -->|"All-to-All Combine"| Out["Hidden State Output"]
    TP --> PP["Pipeline Parallel (Inter-Node)"]
```

![Hình tham khảo phân mảnh bộ nhớ và đường ống cho suy luận song song phân tán MoE.](../assets/figures/20_pretraining_zero_and_pipeline_bubbles.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`pipeline-bubble`)](../docs/visual-lab/index.html#sim=pipeline-bubble)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Tự kiểm tra (Learner Checks)

1. Trong Megatron-LM Tensor Parallelism [S206], điều gì xảy ra nếu ta đặt hai lớp **Column-Parallel** liên tiếp nhau trong khối MLP thay vì cặp **Column-Parallel $\rightarrow$ Row-Parallel**? Chi phí giao tiếp thay đổi ra sao?
2. Tại sao một cụm phục vụ dense 70B trên 16 GPU (2 node × 8 GPU H100 kết nối InfiniBand) hầu như luôn chọn **2 replicas × TP8** (tức `DP2 + TP8`) thay vì **TP16** hay **PP2 + TP8**? Trường hợp nào `PP2 + TP8` mới hợp lý?
3. Giải thích cơ chế hoạt động của **DeepSeek-V3 Prefill EP32 vs Decode EP320** [S200]: tại sao không dùng chung EP32 cho Decode hoặc dùng chung EP320 cho Prefill?
4. Nếu một kỹ sư báo cáo rằng cluster suy luận đang chạy ở `GPU_UTIL = 92%` nhưng throughput chỉ đạt `300 tok/s/GPU` (trong khi trần SLO là `1200 tok/s/GPU`), hãy liệt kê 3 nguyên nhân gốc có thể xảy ra và chỉ ra các metric cụ thể bạn sẽ kiểm tra đầu tiên.
5. Một công ty vận hành GPU giá `$4.00/hr` đạt `1600 tok/s/GPU` tại SLO nhưng chỉ giữ được utilization trung bình `U = 0.40` do đỉnh tải ban ngày. Chi phí `$/1M tokens` hiện tại là bao nhiêu, và nếu dùng mô hình tính toán này để định giá dịch vụ có biên lợi nhuận gộp 60%, giá bán tối thiểu phải là bao nhiêu?

---

## 8. Từ khóa tìm kiếm (Search Keywords)

Keywords: Megatron-LM Tensor Parallelism column-parallel row-parallel 2 AllReduces, Pipeline Parallelism bubble fraction 1F1B interleaved schedule, Context Sequence Parallelism Ring Attention DeepSpeed-Ulysses, MoE Expert Parallelism AllToAll dispatch combine, DeepSeek-V3 EP32 EP320 redundant experts dual-batch overlap IBGDA, Ring vs Tree AllReduce ReduceScatter AllGather NCCL NVSHMEM GPUDirect RDMA, vLLM PagedAttention V1 scheduler, SGLang RadixAttention compressed FSM DP+EP, TensorRT-LLM AOT CUTLASS FP8 FP4 in-flight batching, llama.cpp GGUF unified memory quantization, CUDA Graph capture dynamic shapes, LLM autoscaling KV-cache utilization TTFT queue wait prefix-aware routing, cost per 1M tokens serving economics.

Tham chiếu nguồn đăng ký tại [[140 - Verified Source Register]]: `[S193]`, `[S194]`, `[S197]`, `[S198]`, `[S200]`, `[S206]`.
