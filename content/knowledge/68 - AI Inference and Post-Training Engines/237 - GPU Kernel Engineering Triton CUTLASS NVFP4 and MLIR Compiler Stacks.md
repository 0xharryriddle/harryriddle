---
title: 237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks
tags: [ai-inference, gpu-kernels, triton, cutlass, cute, nvfp4, mxfp4, mlir, torchinductor]
aliases: ["GPU Kernel Engineering", "Triton CUTLASS NVFP4 and MLIR Compiler Stacks"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L1, L2, L3, L4]
---

# Kỹ nghệ GPU Kernel: Triton, CUTLASS/CuTe, NVFP4 và Ngăn xếp Trình biên dịch MLIR

## 1. Tiên quyết, phạm vi và vì sao cần làm chủ tầng Kernel (L1–L4)

Trong suy luận và huấn luyện AI hiện đại, một mô hình đúng về mặt toán học có thể chạy chậm hơn **5×–20×** so với trần Roofline chỉ vì bố cục bộ nhớ (layout), xung đột bank SRAM, rò rỉ thanh ghi (register spilling) hoặc bỏ lỡ hợp nhất toán tử (operator fusion). Bài học này đi sâu xuống tầng dưới của [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]] và [[234 - Quantization Speculative Decoding and Constrained Generation]]: từ cơ học vi kiến trúc GPU (Warps, SRAM bank swizzling, TMA, WGMMA/TMEM), lập trình mức tile trong **Triton** `[S239]`, đại số bố cục trong **CUTLASS / CuTe** `[S240]`, `[S241]`, định dạng 4-bit **OCP MXFP4 / NVIDIA NVFP4** `[S242]`, `[S243]`, đến ngăn xếp biên dịch **MLIR & TorchInductor** `[S244]`, `[S245]`. Điều hướng trung tâm tại [[230 - AI Inference and Post-Training Engines Hub]] và nguồn sơ cấp tại [[140 - Verified Source Register]].

---

## 2. Cơ học Thực thi Phần cứng Dưới Tầng Kernel

### 2.1 Register Pressure, Occupancy và Cạm bẫy Spilling

Mỗi Streaming Multiprocessor (SM) chứa tệp thanh ghi (Register File) có dung lượng cố định — ví dụ `65536` thanh ghi `32`-bit trên lớp kiến trúc Hopper/Blackwell, giới hạn tối đa `2048` luồng đồng thời/SM. Số lượng thanh ghi mỗi luồng sử dụng trực tiếp khống chế **Occupancy** (tỉ lệ warp hoạt động để che giấu độ trễ đọc HBM hàng trăm chu kỳ):

*Ví dụ tính toán tổng hợp (synthetic register-occupancy check)*:
- Nếu kernel tiêu thụ **`64` registers/thread**: số luồng tối đa trên 1 SM là $65536 / 64 = 1024$ luồng $\Rightarrow$ **`50.0%` occupancy** ($1024 / 2048$).
- Nếu kernel tiêu thụ **`128` registers/thread**: số luồng tối đa tụt xuống $65536 / 128 = 512$ luồng $\Rightarrow$ **`25.0%` occupancy**.
- **Register Spilling:** Nếu vượt trần thanh ghi phần cứng (`255` registers/thread trên kiến trúc NVIDIA phổ biến), trình biên dịch buộc đẩy biến tạm ra **Local Memory** (thực chất nằm trên HBM có cache L1/L2) — làm băng thông HBM nổ tung ngay trên đường nóng! Lưu ý: occupancy `100%` không luôn tốt nhất; nhiều GEMM/FlashAttention tối ưu ở mức `25%`–`50%` occupancy để giữ trọn các tile tích lũy Tensor Core trong thanh ghi không bị spill.

### 2.2 Shared Memory (SRAM) Bank Conflicts và XOR Swizzling

Shared Memory (SRAM trên chip) được chia thành **`32` banks** song song, mỗi bank rộng **`4` bytes (`32` bits)** theo địa chỉ liên tiếp (word thứ $k$ nằm ở bank $k \bmod 32$).
- Nếu `32` luồng trong 1 warp truy cập `32` bank khác nhau (hoặc cùng 1 địa chỉ — broadcast), giao dịch hoàn tất trong **1 chu kỳ**.
- Nếu đọc dọc theo cột của một mảng 2D `float[32][32]` có bước nhảy (`stride = 32` words), toàn bộ `32` luồng rơi đúng vào **bank `0`** $\Rightarrow$ **32-way bank conflict** (tuần tự hóa thành `32` giao dịch, mất `32×` băng thông SRAM!).
- **Khắc phục 1 (Padding):** Khai báo `float[32][33]` để lệch bank, nhưng phá hỏng căn chỉnh 128B cho các lệnh vector/TMA.
- **Khắc phục 2 (XOR Swizzling — chuẩn trong CUTLASS/FlashAttention):** Ánh xạ địa chỉ vật lý theo phép XOR giữa chỉ số hàng và cột (`phys_col = col ^ row`), giữ nguyên căn chỉnh 128B cho TMA trong khi đảm bảo cả truy cập theo hàng lẫn theo cột đều **0-conflict**!

### 2.3 Tiến hóa Đường ống Phần cứng: `cp.async` → TMA, Warp Specialization, WGMMA và Blackwell TMEM

1. **Ampere (`cp.async` + Software Pipelining):** Cho phép sao chép bất đồng bộ HBM $\to$ SRAM không qua thanh ghi, dùng double/multi-buffering (`num_stages = 3..5`) để chồng lấn tải tile $k+1$ với tính toán tile $k$.
2. **Hopper (TMA + WGMMA + Warp Specialization):**
   - **TMA (Tensor Memory Accelerator):** Bộ phần cứng chuyên dụng chép cả tensor 2D/5D từ HBM vào SRAM chỉ bằng **1 lệnh đơn** từ 1 luồng (tự xử lý biên/out-of-bounds và XOR swizzling!), giải phóng toàn bộ luồng tính toán khỏi việc tính địa chỉ.
   - **Warp Specialization:** Thay vì mọi warp làm giống nhau, chia Thread Block thành **Producer warpgroup** (chỉ gọi TMA nạp tile và báo hiệu `mbarrier`) và **Consumer warpgroups** (chỉ bắn lệnh **WGMMA** — Warpgroup Matrix Multiply-Accumulate hoạt động trên 128 luồng).
3. **Blackwell (UMMA / `tcgen05` + Tensor Memory TMEM):** Bổ sung vùng **Tensor Memory (TMEM)** tách biệt ngay bên cạnh Tensor Core để giữ bộ tích lũy `FP32` mà không chiếm tệp thanh ghi chung, cho phép phát hành lệnh nhân ma trận bất đồng bộ ở mức đơn luồng và đẩy mạnh tốc độ nhân khối `FP4`/`FP8` `[S240]`.

---

## 3. Triton: Mô hình Lập trình Mức Tile và Tối ưu Hóa L2 Swizzling

**Triton** (Tillet et al. `[S239]`) nâng mức trừu tượng từ **Single-Instruction Multiple-Threads (SIMT)** trong CUDA lên **Single-Program Multiple-Data ở mức Tile (Blocked SPMD)**:
- Lập trình viên viết mã như thể đang thao tác trên các **tile tĩnh đa chiều** (`tl.load`, `tl.dot`, `tl.store` với `BLOCK_M × BLOCK_N`) `[S239]`.
- Trình biên dịch Triton (xây trên nền MLIR) tự động thực hiện: coalescing truy cập HBM, sắp xếp bố cục Shared Memory tránh bank conflict, phần mềm hóa pipeline (`num_stages`), phân bố khối tính toán lên các warp (`num_warps`) và phát lệnh Tensor Core.

### 3.1 Toán học L2 Cache Swizzling (`GROUP_SIZE_M`) trong GEMM

Khi tính $C = A \times B$ với $M = 4096$, $N = 4096$, kích thước khối $B_M = 128$, $B_N = 128$, lưới chương trình gồm $32 \times 32 = 1024$ khối (program IDs):
- *Ví dụ tính toán tổng hợp (synthetic L2 cache wave analysis)*: Giả sử `32` khối chạy đồng thời trong một làn sóng (wave):
  - **Lập lịch hàng tuần tự ngây thơ (row-major launch):** `32` khối cùng nằm trên hàng `0` của $C$ phải đọc `1` dải hàng của $A$ và **`32` dải cột của $B$** $\Rightarrow$ tổng cộng **`33` dải** dữ liệu duy nhất phải kéo vào L2 cache.
  - **Lập lịch nhóm siêu khối (Super-Grouped / L2 Swizzled với `GROUP_SIZE_M = 8`):** `32` khối tổ chức thành cụm `8 × 4` $\Rightarrow$ chỉ cần đọc **`8` dải hàng của $A$ + `4` dải cột của $B$ = `12` dải** duy nhất!
  - **Mức giảm tải nạp dải duy nhất vào L2 trong cùng làn sóng:** $(1 - 12 / 33) \times 100\% = 63.64\%$!

### 3.2 Biên giới Năng lực của Triton vs CUDA/CUTLASS

- **Triton tỏa sáng ở:** Fused elementwise + reduction kernels (RMSNorm, LayerNorm, Softmax, Cross-Entropy, Fused RoPE, SwiGLU), các biến thể Attention nghiên cứu mới, và tốc độ lặp phát triển tính bằng giờ thay vì tuần.
- **Triton chạm trần ở:** Điều khiển tinh vi Warp Specialization Producer–Consumer bất đối xứng, lịch persistent kernel kiểu Ping-Pong trên Hopper/Blackwell, điều phối thanh ghi/TMEM thủ công và các epilogue phức tạp dùng hướng dẫn PTX mới nhất — đây là lãnh địa của **CUTLASS / CuTe** `[S240]`.

---

## 4. CUTLASS 3.x/4.x và Đại số Bố cục CuTe (CuTe Layout Algebra)

**CUTLASS** `[S240]` phân rã GEMM thành một hệ sinh thái mô-đun có cấu trúc rõ ràng (và từ **CUTLASS 4** mở rộng thêm **CUTLASS DSLs** viết trực tiếp từ Python bên cạnh C++ templates `[S240]`):
1. **Collective Mainloop:** Lặp dọc chiều rút gọn $K$, điều phối TMA tải tile $A, B$ vào hàng đợi vòng SRAM và bắn lệnh MMA bất đồng bộ.
2. **Collective Epilogue:** Xử lý kết quả tích lũy (`FP32`), nhân hệ số scale block/per-channel, cộng bias/residual, áp dụng hàm kích hoạt và lượng tử hóa đầu ra trước khi ghi 1 lần duy nhất xuống HBM (tránh round-trip HBM).
3. **Persistent Kernels & Stream-K:** Giữ đúng `1` thread block cố định trên mỗi SM chạy liên tục nhiều output tile để loại bỏ chi phí khởi tạo block và chồng lấn epilogue của tile $t$ với mainloop của tile $t+1$ (Ping-Pong scheduling). Khi kích thước ma trận lệch khiến số tile không chia hết cho số SM (wave quantization), **Stream-K** chia đều tổng số phép nhân chiều $K$ cho tất cả SM rồi cộng gộp phần dư.

### 4.1 Đại số Bố cục CuTe (`Layout = (Shape, Stride)`)

Trái tim của CUTLASS 3/4 là **CuTe** `[S241]`. Trong CuTe, một **`Layout`** là hàm toán học ánh xạ từ không gian tọa độ đa chiều sang chỉ số bộ nhớ tuyến tính 1D `[S241]`:

$$L = (S, D) = \big((s_0, s_1, \dots),\; (d_0, d_1, \dots)\big), \qquad L(c_0, c_1, \dots) = \sum_i c_i \cdot d_i$$

- **Row-major `4 × 8`:** `Shape = (4, 8)`, `Stride = (8, 1)`.
- **Col-major `4 × 8`:** `Shape = (4, 8)`, `Stride = (1, 4)`.
- **Nested / Hierarchical Layout:** Ví dụ `Shape = ((2, 4), (2, 2))` biểu diễn trực tiếp cấu trúc phân mảnh thanh ghi của một lệnh MMA atom mà không cần viết công thức tính chỉ số tay dễ nhầm lẫn.
- **Phép toán Đại số (`Composition` $A \circ B$, `Logical Divide`, `Logical Product`):** Cho phép chia khối (`tiling`) một tensor lớn và phân vùng dữ liệu lên bố cục luồng/warp (`partitioning`) bằng cùng một mã tổng quát bất kể dữ liệu gốc là row-major, col-major hay XOR-swizzled `[S241]`.

---

## 5. Microscaling 4-Bit: OCP MXFP4 và NVIDIA NVFP4

Để phá vỡ cả bức tường băng thông HBM lẫn chi phí tiền huấn luyện/suy luận ở quy mô hàng chục yottaFLOPs, phần cứng thế hệ Blackwell hỗ trợ trực tiếp các định dạng **block-scaled 4-bit** `[S240]`, `[S242]`, `[S243]`.

### 5.1 Kiến trúc Bit của FP4 (`E2M1`), OCP MXFP4 và NVIDIA NVFP4

Mọi phần tử 4-bit trong cả MXFP4 và NVFP4 đều dùng biểu diễn dấu phẩy động **`E2M1`** (`1` bit dấu, `2` bit mũ, `1` bit định trị) mã hóa chính xác tập giá trị rời rạc nhỏ gọn:

$$\{\pm 0,\; \pm 0.5,\; \pm 1.0,\; \pm 1.5,\; \pm 2.0,\; \pm 3.0,\; \pm 4.0,\; \pm 6.0\}$$

Sự khác biệt quyết định nằm ở **kích thước khối và định dạng hệ số tỉ lệ (block scale)** `[S242]`, `[S243]`:

| Thuộc tính | **OCP MXFP4** `[S242]` | **NVIDIA NVFP4** `[S243]` | Ý nghĩa kỹ thuật |
| :--- | :---: | :---: | :--- |
| Kiểu phần tử | `FP4 E2M1` (`4` bit) | `FP4 E2M1` (`4` bit) | Cùng lưới 16 mức biểu diễn |
| Kích thước khối (`block_size`) | `32` phần tử | **`16` phần tử** `[S243]` | Khối hẹp hơn 2× giúp co hẹp dải động cục bộ trước outlier |
| Kiểu hệ số tỉ lệ khối | `UE8M0` (`8` bit — chỉ lũy thừa của `2`) | **`FP8 E4M3`** (`8` bit — có `3` bit mantissa) `[S243]` | Tránh mất tới 50% độ phân giải khi cực đại khối không trùng lũy thừa của `2` |
| Hệ số tỉ lệ toàn cục tensor | Không bắt buộc | **`FP32` per-tensor scale** `[S243]` | Giữ các hệ số `E4M3` luôn nằm trong dải không tràn/không underflow |
| **Số bit hữu hiệu / phần tử** | $4 + \frac{8}{32} = 4.25\text{ bits}$ | $4 + \frac{8}{16} = 4.50\text{ bits}$ | NVFP4 tốn thêm chỉ `0.25 bit/param` nhưng cải thiện mạnh độ chính xác |

*Ví dụ tính toán tổng hợp (synthetic 70B weight footprint)*: Với mô hình dày đặc `70B` tham số (bỏ qua hệ số FP32 toàn cục không đáng kể theo hệ thập phân $1\text{ GB} = 10^9\text{ B}$):
- **FP16 (`16` bits/el):** $70 \times 16 / 8 = 140.0\text{ GB}$.
- **FP8 (`8` bits/el):** $70 \times 8 / 8 = 70.0\text{ GB}$.
- **NVFP4 (`4.5` bits/el):** $70 \times 4.5 / 8 = 39.375\text{ GB}$ (**nén `3.5556×`** so với FP16).
- **MXFP4 (`4.25` bits/el):** $70 \times 4.25 / 8 = 37.1875\text{ GB}$.

### 5.2 Bốn trụ cột để Tiền huấn luyện Ổn định bằng NVFP4

Chỉ lượng tử hóa ngây thơ xuống `4`-bit sẽ làm mất hội tụ khi huấn luyện dài hạn. Nghiên cứu NVFP4 của NVIDIA `[S243]` xác lập 4 thành phần bắt buộc để huấn luyện ổn định (được kiểm chứng trên mô hình lai Mamba-Transformer `12B`):
1. **Random Hadamard Transforms (RHT):** Nhân ma trận xoay trực giao Hadamard ngẫu nhiên để phân tán biên độ của các outlier cục bộ ra toàn khối trước khi lượng tử hóa khối 16 phần tử `[S243]`.
2. **2D Block Scaling cho Weights:** Dùng khối tỉ lệ `16 × 16` cho trọng số (thay vì `1 × 16`) để bản biểu diễn lượng tử hóa nhất quán giữa lượt xuôi (`X @ W`) và lượt ngược (`dY @ W^T`) `[S243]`.
3. **Stochastic Rounding (Làm tròn ngẫu nhiên) cho Gradients:** Làm tròn xác suất tỉ lệ với khoảng cách giữa 2 mức lưới liền kề để giữ ước lượng gradient không chệch ($\mathbb{E}[\text{SR}(g)] = g$), tránh hiện tượng gradient nhỏ bị kẹt triệt tiêu về `0` `[S243]`.
4. **Selective High-Precision Layers:** Giữ các lớp siêu nhạy (embedding, đầu ra `lm_head`, chuẩn hóa, các khối đầu/cuối nhất định) ở BF16/FP8 `[S243]`.

---

## 6. Ngăn xếp Trình biên dịch AI: MLIR và PyTorch 2 (`torch.compile` / TorchInductor)

### 6.1 Kiến trúc Hạ bậc Dần (Progressive Lowering) trong MLIR

**MLIR (Multi-Level Intermediate Representation)** `[S244]` giải quyết vấn đề phân mảnh trình biên dịch bằng mô hình **Dialects** (phương ngữ IR ở nhiều cấp trừu tượng cùng tồn tại trong một khung thống nhất):

```text
  [Model Graph: PyTorch FX / StableHLO / ONNX]
                       │
                       ▼  Graph-level fusion & layout assignment
  [High-Level Tensor Dialects: linalg / tosa / tt (Triton)]
                       │
                       ▼  Tiling, loop fusion, bufferization
  [Mid-Level Loop & Vector Dialects: scf / memref / vector / ttg (TritonGPU)]
                       │
                       ▼  Hardware mapping (warps, SRAM swizzle, TMA/MMA)
  [Low-Level Target Dialects: gpu / nvgpu / nvvm (LLVM IR)]
                       │
                       ▼  ptxas / LLVM backend
  [PTX Virtual ISA ──▶ SASS Native GPU Machine Code]
```

Điểm mạnh của Progressive Lowering `[S244]` là giữ lại cấu trúc toán học cấp cao (`linalg.matmul` biết rõ tính giao hoán và biên vòng lặp) để thực hiện chia khối (tiling) và hợp nhất toán tử trước khi hạ xuống con trỏ bộ nhớ cấp thấp như LLVM IR (nơi thông tin ngữ nghĩa vòng lặp đã bị xóa nhòa).

### 6.2 Ngăn xếp `torch.compile` trong PyTorch 2.x

Theo kiến trúc chính thức của PyTorch 2.x `[S245]`, `torch.compile` nối 4 lớp rõ rệt:
1. **TorchDynamo:** Chặn thực thi Python ở tầng bytecode (CPython Frame Evaluation Hooks) để thu thập đồ thị FX an toàn mà vẫn rơi về Python eager tại các điểm **graph break** `[S245]`.
2. **AOTAutograd:** Ghi vết trước cả đồ thị forward lẫn backward (tích hợp partitioner tối ưu recomputation/min-cut để giảm bộ nhớ lưu giữa forward và backward) `[S245]`.
3. **PrimTorch:** Chuẩn hóa hơn `2000` toán tử PyTorch xuống một tập đóng khoảng `250` toán tử nguyên thủy `[S245]`.
4. **TorchInductor:** Bộ biên dịch sinh mã thực thi hợp nhất các phép toán pointwise/reduction thành các kernel **Triton** trên GPU (hoặc C++/OpenMP trên CPU) và tự động kết hợp **CUDA Graphs** để triệt tiêu độ trễ CPU launch overhead `[S245]`.

---

## 7. Chế độ Thất bại & Nguyên tắc Profiling Kernel

1. **Graph Breaks âm thầm trong `torch.compile`:** Một câu lệnh `if tensor.item() > 0:` hoặc print trung gian ép đồng bộ CPU–GPU và cắt đồ thị thành hàng chục mảnh nhỏ, triệt tiêu hoàn toàn lợi ích fusion và CUDA Graphs.
2. **Wave Quantization & Tail Effect:** Nếu GPU có `132` SM mà lưới kernel chỉ khởi chạy `136` blocks (với 1 block/SM), `132` blocks chạy ở làn sóng 1 và `4` blocks cuối phải chờ chạy riêng ở làn sóng 2 — làm giảm gần **50%** hiệu suất thực tế.
3. **Bẫy tối ưu mù không profiling:** Luôn đọc **Nsight Compute (`ncu`)** theo chuỗi chuẩn: (a) Roofline (Compute vs Memory throughput %), (b) Warp Stall Reasons (`long_scoreboard` = chờ HBM, `barrier` = chờ đồng bộ, `mio_throttle` = nghẽn SRAM/SFU), (c) Shared Memory bank conflicts, và (d) Register spill bytes (`local_mem_store/load`).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp lưới lượng tử hóa FP4 E2M1 và dung lượng 70B (NVFP4 39.375 GB vs MXFP4 37.1875 GB).*

```mermaid
flowchart LR
    FX["PyTorch FX / Graph"] --> MLIR["MLIR High-Level (linalg / tt)"]
    MLIR --> Loop["Mid-Level (scf / memref / ttg)"]
    Loop --> Hw["gpu / nvvm (TMA, WGMMA, TMEM)"]
    Hw --> PTX["PTX -> SASS Native Kernel"]
```

![Hình tổng hợp lưới lượng tử hóa FP4 E2M1 và dung lượng 70B (NVFP4 39.375 GB vs MXFP4 37.1875 GB).](../assets/figures/19_speculative_speedup_and_nvfp4_grid.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`spec-quant-nvfp4`)](../docs/visual-lab/index.html#sim=spec-quant-nvfp4)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Tự kiểm tra người học (Learner Self-Checks)

1. Tại sao tăng số thanh ghi từ `64` lên `128` registers/thread làm giảm occupancy lý thuyết từ `50.0%` xuống `25.0%`, và trong trường hợp nào một GEMM kernel `25.0%` occupancy lại chạy nhanh hơn một kernel `100%` occupancy?
2. Giải thích cơ chế gây ra **32-way shared memory bank conflict** khi chuyển vị ma trận `32 × 32` và chứng minh vì sao **XOR swizzling** giải quyết triệt để xung đột mà không làm hỏng căn chỉnh `128`-byte cho TMA.
3. Trong Triton GEMM (`[S239]`), giải thích toán học vì sao siêu nhóm hóa PID (`GROUP_SIZE_M`) cắt mạnh lưu lượng nạp dữ liệu trùng lặp vào L2 cache (`63.64%` trên làn sóng `32` tile ví dụ).
4. So sánh chi tiết **OCP MXFP4** (`[S242]`) và **NVIDIA NVFP4** (`[S243]`) về kích thước khối, kiểu hệ số tỉ lệ và số bit hữu hiệu/phần tử. Tại sao huấn luyện bằng NVFP4 lại cần đồng thời Random Hadamard Transform, 2D weight scaling và Stochastic Rounding?
5. Giải thích vai trò của từng thành phần trong đường ống **MLIR** (`[S244]`) và **`torch.compile` (TorchDynamo $\to$ AOTAutograd $\to$ PrimTorch $\to$ TorchInductor)** (`[S245]`), và chỉ ra cách một câu lệnh `.item()` phá hỏng hiệu năng của cả đường ống.

---

## Từ khóa tra cứu (Search Keywords)

`"Triton GPU tiled compiler L2 cache swizzling GROUP_SIZE_M"`, `"NVIDIA CUTLASS CuTe Layout algebra composition tiling"`, `"Hopper TMA WGMMA warp specialization Blackwell TMEM"`, `"GPU shared memory bank conflict XOR swizzle register spilling"`, `"NVIDIA NVFP4 vs OCP MXFP4 E2M1 E4M3 stochastic rounding Hadamard"`, `"MLIR progressive lowering dialects linalg nvvm PTX SASS"`, `"PyTorch 2 TorchDynamo AOTAutograd PrimTorch TorchInductor graph break"`.

## Điều hướng tiếp theo

- Quay về bản đồ nhánh: [[230 - AI Inference and Post-Training Engines Hub]]
- Tiếp sang hệ thống Tiền huấn luyện quy mô lớn: [[238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance]]
- Tiếp sang kiến trúc hậu Transformer: [[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]]
- Ôn toán học Quantization & Roofline: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[234 - Quantization Speculative Decoding and Constrained Generation]]
- Kiểm tra nguồn gốc: [[140 - Verified Source Register]]
