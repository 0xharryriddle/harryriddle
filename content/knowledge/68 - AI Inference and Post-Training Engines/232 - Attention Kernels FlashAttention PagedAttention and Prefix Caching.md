---
title: 232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching
tags: [ai-infra/kernels, flashattention, pagedattention, radixattention, kv-cache, gpu-systems]
aliases: ["Attention Kernels and Prefix Caching", "FlashAttention PagedAttention RadixAttention"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Attention Kernels — FlashAttention 1/2/3, PagedAttention và Prefix Caching

## 1. Tiên quyết, phạm vi và nguồn

Người học cần hoàn tất [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] để nắm phân cấp SRAM/L2/HBM, mô hình Roofline và công thức KV-cache, cùng nền tảng cục bộ bộ nhớ tại [[84 - NUMA Memory and Compiler Deep Dive]] và các đại lượng log-sum-exp/entropy tại [[205 - Information Theory Entropy KL Divergence and Fisher Information]].

Nguồn nghiên cứu chính của bài học gồm: `[S190]` FlashAttention-1 (Dao et al.), `[S191]` FlashAttention-2 (Dao), `[S192]` FlashAttention-3 (Shah et al.), `[S193]` PagedAttention / vLLM (Kwon et al.) và `[S194]` RadixAttention / SGLang (Zheng et al.). Toàn bộ tuyên bố theo phạm vi nguồn được ghi nhận tại [[140 - Verified Source Register]]. Các con số kiểm chứng Online Softmax, lưu lượng HBM và tỷ lệ phân mảnh trong bài đều là **ví dụ số tổng hợp được kiểm toán bằng Python**, không thay thế đo đạc profiling trên một bản driver/CUDA cụ thể.

## 2. Bức tường HBM bậc hai của Standard Attention

Trong phép tính Scaled Dot-Product Attention tiêu chuẩn trên đầu vào $Q, K, V \in \mathbb{R}^{N \times d}$ (với chiều dài chuỗi $N$, kích thước head $d$):

$$S = \frac{Q K^T}{\sqrt{d}} \in \mathbb{R}^{N \times N}, \qquad P = \text{softmax}(S) \in \mathbb{R}^{N \times N}, \qquad O = P V \in \mathbb{R}^{N \times d}$$

Cách cài đặt chuẩn bằng các toán tử rời rạc (PyTorch eager) buộc GPU phải **vật chất hóa (materialize)** các ma trận trung gian kích thước $N \times N$ xuống bộ nhớ HBM giữa các lời gọi kernel:
1. Kernel 1 đọc $Q, K$ từ HBM → tính $S$ → **ghi $S$ ($N \times N$) ra HBM**.
2. Kernel 2 **đọc $S$ từ HBM** → tính mặt nạ causal, softmax (và dropout khi huấn luyện) → **ghi $P$ ($N \times N$) ra HBM**.
3. Kernel 3 **đọc $P$ và $V$ từ HBM** → tính $O = P V$ → ghi $O$ ra HBM.

### Ví dụ số tổng hợp: Vì sao Standard Attention nghẽn HBM và OOM ở ngữ cảnh dài

Xét một lớp Attention tổng hợp với $H = 64$ head, $N = 8,192$ token, $d = 128$, định dạng BF16 (`2` byte/phần tử):
- Tổng dung lượng của toàn bộ dữ liệu vào/ra $Q, K, V, O$ cho cả 64 head chỉ là $4 \times 64 \times 8,192 \times 128 \times 2 = 0.50\text{ GiB}$ (mỗi head $K + V$ chỉ chiếm `4.00 MiB`).
- Tuy nhiên, **chỉ riêng một ma trận $N \times N$** ($S$ hoặc $P$) trên 64 head đã chiếm $64 \times 8,192^2 \times 2 = 8.00\text{ GiB}$!
- Lưu lượng HBM tối thiểu (ngay cả khi bỏ qua ghi/đọc causal mask hay dropout) gồm đọc $Q, K, V$, ghi $O$ cộng 4 lượt ghi/đọc $S, P$ lên tới **`32.50 GiB`**.
- Trong khi đó, tổng số phép toán của Attention không-causal là $4 H N^2 d = 2.199\text{ TFLOPs}$ (`1.100 TFLOPs` nếu causal). Arithmetic Intensity của Standard Attention chỉ đạt `2.199e12 / (32.50 * 2^30) = 63.0 FLOPs/Byte` — thấp hơn rất xa điểm Ridge Point `295.2 FLOPs/Byte` của H100 BF16! Kết quả: Tensor Core ngồi chờ HBM trong phần lớn thời gian, đồng thời nếu lưu $S, P$ cho pha backward ở $N = 32,768$ (tăng 16x thành `128 GiB` cho mỗi ma trận!) GPU lập tức **OOM**.

## 3. Online Softmax — Toán học Streaming 1-Pass chính xác

Rào cản khiến các kỹ sư trước năm 2022 khó gộp (fuse) cả ba bước $QK^T \to \text{softmax} \to PV$ vào một kernel SRAM duy nhất nằm ở **mẫu số chuẩn hóa toàn cục** của Softmax:

$$\text{softmax}(x)_k = \frac{e^{x_k - m}}{\sum_{r=1}^{N} e^{x_r - m}}, \qquad m = \max_{1 \le r \le N} x_r$$

Để tính đúng mẫu số $\ell = \sum_r e^{x_r - m}$ mà không tràn số mũ (numerical overflow), thuật toán truyền thống cần 3 lượt quét qua toàn bộ hàng dài $N$: lượt 1 tìm $m$, lượt 2 tính tổng $\ell$, lượt 3 chuẩn hóa và nhân với $V$. Nếu toàn bộ hàng $N$ không vừa trong SRAM, ta buộc phải đổ ra HBM.

**Online Softmax** (nền tảng từ Milakov & Gimelshein, được FlashAttention `[S190]` tổng quát hóa cho tích với ma trận $V$) cho phép tính **chính xác tuyệt đối trong đúng 1 lượt truyền phát (1-pass streaming)** qua từng khối $K_j, V_j$ ($j = 1, \dots, T_c$) chỉ bằng cách giữ 3 biến trạng thái nhỏ gọn trong thanh ghi cho mỗi hàng query $i$:
- Giá trị lớn nhất tích lũy $m_i^{(j)}$ (running max),
- Tổng chuẩn hóa tích lũy $\ell_i^{(j)}$ (rescaled normalizer),
- Vector đầu ra tích lũy chưa chuẩn hóa $\tilde{O}_i^{(j)}$ (hoặc dạng đã chuẩn hóa $O_i^{(j)}$).

Khi khối mới $j$ đến với vector điểm số cục bộ $S_{ij} = Q_i K_j^T / \sqrt{d}$:

$$\tilde{m}_{ij} = \text{rowmax}(S_{ij}), \qquad \tilde{P}_{ij} = \exp\!\left(S_{ij} - \tilde{m}_{ij}\right), \qquad \tilde{\ell}_{ij} = \text{rowsum}(\tilde{P}_{ij})$$

$$m_i^{(j)} = \max\!\left(m_i^{(j-1)}, \; \tilde{m}_{ij}\right), \qquad \alpha = e^{m_i^{(j-1)} - m_i^{(j)}}, \qquad \beta = e^{\tilde{m}_{ij} - m_i^{(j)}}$$

$$\ell_i^{(j)} = \alpha \, \ell_i^{(j-1)} + \beta \, \tilde{\ell}_{ij}, \qquad \tilde{O}_i^{(j)} = \alpha \, \tilde{O}_i^{(j-1)} + \beta \, \tilde{P}_{ij} V_j$$

Vì $m_i^{(j)} \ge m_i^{(j-1)}$ và $m_i^{(j)} \ge \tilde{m}_{ij}$, cả hai hệ số hiệu chỉnh $\alpha, \beta$ luôn nằm trong đoạn $(0, 1]$ — **không bao giờ bị tràn số mũ (guaranteed overflow-free)**! Kết thúc khối cuối cùng $T_c$, ta chỉ cần thực hiện **một phép chia duy nhất**:

$$O_i = \frac{\tilde{O}_i^{(T_c)}}{\ell_i^{(T_c)}}$$

*(Lưu ý: FlashAttention-1 `[S190]` chia lại cho $\ell_i^{(j)}$ ở mọi vòng lặp bằng công thức $O_i^{(j)} = (\ell_i^{(j)})^{-1} (\alpha \ell_i^{(j-1)} O_i^{(j-1)} + \beta \tilde{P}_{ij} V_j)$, trong khi FlashAttention-2 `[S191]` giữ dạng $\tilde{O}_i^{(j)}$ chưa chia và trì hoãn phép chia xuống cuối vòng lặp để loại bỏ các phép tính non-matmul thừa!)*

### Kiểm chứng số tổng hợp 2-Block Online Softmax (Verified in Python FP64)

Xét một hàng query với 8 điểm attention chia làm 2 khối $S_1 = [1.2, 3.5, 0.8, 2.1]$ và $S_2 = [4.0, 1.5, 2.7, 0.3]$, cùng ma trận giá trị tương ứng:

$$V_1 = \begin{bmatrix} 1.0 & 0.5 \\ 0.2 & 1.5 \\ 2.0 & -0.5 \\ -1.0 & 0.8 \end{bmatrix}, \qquad V_2 = \begin{bmatrix} 0.6 & 1.2 \\ 1.8 & -0.3 \\ -0.4 & 0.9 \\ 0.7 & 0.1 \end{bmatrix}$$

1. **Cách chuẩn toàn cục (Standard Global Softmax trên cả 8 phần tử)**:
   - $m_{\text{global}} = 4.0000$, $\ell_{\text{global}} = \sum_{r=1}^{8} e^{s_r - 4.0} = 2.237012$.
   - Đầu ra chính xác: $O_{\text{global}} = [0.34426225, \; 1.10084364]$.
2. **Cách Online Softmax 1-pass (chỉ giữ 1 khối trong SRAM tại một thời điểm)**:
   - **Khối 1**: $m_1 = 3.5000$, $\ell_1 = 1.414061$, $\tilde{O}_1 = \tilde{P}_1 V_1 = [0.188073, \; 1.713804]$ (nếu chuẩn hóa tạm thời: $O_1 = [0.133002, \; 1.211973]$).
   - **Khối 2**: $\tilde{m}_2 = 4.0000$, $\tilde{\ell}_2 = 1.379340$. Cập nhật $m_2 = \max(3.5000, 4.0000) = 4.0000$.
   - Tính hệ số hiệu chỉnh: $\alpha = e^{3.5 - 4.0} = e^{-0.5} = 0.606531$, $\beta = e^{4.0 - 4.0} = 1.000000$.
   - Cập nhật mẫu số: $\ell_2 = 0.606531 \times 1.414061 + 1.000000 \times 1.379340 = 2.237012$.
   - Cập nhật đầu ra và chuẩn hóa cuối cùng: $O_2 = \tilde{O}_2 / \ell_2 = [0.34426225, \; 1.10084364]$.
   - **Sai số tuyệt đối cực đại**: $\max |O_{\text{global}} - O_2| = 5.551 \times 10^{-17}$ (khớp chính xác tới mức epsilon máy của IEEE-754 FP64, **không phải xấp xỉ**!).

## 4. Sự tiến hóa của FlashAttention 1 → 2 → 3

### 4.1. FlashAttention-1 (`[S190]`): IO-Aware Tiling & Backward Recomputation

FlashAttention-1 `[S190]` chứng minh rằng nút thắt của Attention không nằm ở tổng FLOPs mà nằm ở số lần truy cập HBM:
- **Cấu trúc vòng lặp (Outer $K, V$ — Inner $Q$)**: Chia $Q$ thành $T_r = \lceil N / B_r \rceil$ khối và $K, V$ thành $T_c = \lceil N / B_c \rceil$ khối sao cho các tile $Q_i, K_j, V_j, S_{ij}$ nằm gọn trong SRAM dung lượng $M$ của SM. Vòng lặp ngoài duyệt qua từng khối $(K_j, V_j)$; vòng lặp trong duyệt qua từng khối $Q_i$, nạp $Q_i, O_i$ từ HBM vào SRAM, tính $S_{ij} = Q_i K_j^T$, cập nhật Online Softmax rồi **ghi $O_i$ trở lại HBM**.
- **Độ phức tạp I/O HBM**: Tổng số truy cập HBM giảm từ $\Theta(N d + N^2)$ của Standard Attention xuống $\Theta(N^2 d^2 M^{-1})$, cùng cận dưới chứng minh trong bài báo rằng không thuật toán Attention chính xác nào có thể đạt I/O tiệm cận nhỏ hơn theo $M$ đối với mọi SRAM cỡ $M$ `[S190]`.
- **Pha Backward bằng Tính lại (Recomputation)**: Thay vì lưu ma trận $S, P$ cỡ $O(N^2)$ để dùng lại khi lan truyền ngược, FlashAttention-1 chỉ lưu đầu ra $O$ và vector thống kê **logsumexp** $L_i = m_i + \log \ell_i$ (chỉ tốn $O(N)$ bộ nhớ mỗi head!). Khi chạy backward, kernel nạp lại tile $Q_i, K_j, V_j$ vào SRAM và tính lại $P_{ij} = \exp(Q_i K_j^T / \sqrt{d} - L_i)$ ngay trên chip. Dù tổng FLOPs của pha backward tăng nhẹ do tính lại, thời gian chạy thực tế vẫn nhanh hơn mạnh nhờ loại bỏ hoàn toàn lưu lượng đọc/ghi $O(N^2)$ qua HBM!

### 4.2. FlashAttention-2 (`[S191]`): Đảo vòng lặp, Giảm Non-Matmul FLOPs và Split-Q Parallelism

FlashAttention-1 mới chỉ khai thác khoảng 25%–40% công suất đỉnh Tensor Core trên A100 vì 3 nút thắt vi kiến trúc mà FlashAttention-2 `[S191]` giải quyết triệt để:

1. **Đảo vòng lặp (Outer $Q$ — Inner $K, V$) — Triệt tiêu ghi trung gian ra HBM**:
   - Giữ khối $Q_i$ cố định và giữ bộ tích lũy $O_i$ (FP32) nằm yên trong **Register File** suốt toàn bộ vòng lặp duyệt qua $K_j, V_j$. Nhờ đó, mỗi khối $O_i$ chỉ được **ghi xuống HBM đúng 1 lần duy nhất** ở cuối vòng lặp!
   - **Kiểm chứng số tổng hợp** (cùng cấu hình $H = 64, N = 8,192, d = 128$, BF16, kích thước tile $B_r = 128, B_c = 64$ → $T_r = 64, T_c = 128$):
     - Dung lượng SRAM mỗi block: $Q_i = 32.0\text{ KiB}$, $K_j + V_j = 32.0\text{ KiB}$, $S_{ij} = 16.0\text{ KiB}$ → tổng `80.0 KiB` SRAM (nằm gọn trong SRAM của A100/H100), trong khi bộ tích lũy $O_i$ ở FP32 (`64.0 KiB`) nằm hoàn toàn trong `256 KiB` Register File của SM!
     - Số byte ghi HBM cho $O$: FA-1 ghi lại $O$ qua tất cả $T_c = 128$ bước tốn **`16.00 GiB`** (hoặc `8.00 GiB` ngay cả khi mở rộng $B_c = 128$); FA-2 ghi $O$ đúng 1 lần chỉ tốn **`0.125 GiB`** — **giảm 128x (hoặc 64x) lượng ghi HBM**!
     - **Hiệu ứng bộ đệm L2**: Ở FA-2, không tính L2 reuse, lưu lượng tổng giảm từ `32.50 GiB` (Standard) xuống `16.25 GiB` (non-causal) và `8.38 GiB` (causal, bỏ qua tam giác trên). Quan trọng hơn nữa: vì toàn bộ $K + V$ của 1 head dài `8,192` token chỉ nặng **`4.00 MiB`**, nhỏ hơn rất nhiều so với **`50 MB` L2 Cache** của H100, tất cả $T_r = 64$ khối $Q_i$ đều đọc trúng $K, V$ ngay trên L2 thay vì HBM! Lưu lượng HBM thực tế tiến sát cận lý thuyết **`0.50 GiB`** (**giảm `65.0x`** so với Standard Attention!), đẩy Arithmetic Intensity từ `63.0` lên tới **`4,096.0 FLOPs/Byte`** — chuyển hoàn toàn từ nghẽn HBM sang **Compute-Bound sâu**!
2. **Giảm Non-Matmul FLOPs**: Trên GPU hiện đại, thông lượng Tensor Core GEMM cao gấp ~16x so với thông lượng phép toán vô hướng/hàm đặc biệt (SFU `exp`, chia FP32). FA-2 trì hoãn phép chia chuẩn hóa $1/\ell_i$ tới cuối vòng lặp và chỉ lưu vector `L_i = m_i + log(l_i)` thay vì lưu riêng cả $m_i$ và $\ell_i$, giải phóng thêm chu kỳ cho Tensor Core.
3. **Song song hóa dọc chiều chuỗi (Sequence-Length Parallelism)**: FA-1 chỉ song song hóa Thread Block theo $(B, H)$ — khi batch $B = 1$ và $H = 32$, chỉ có 32 block chạy trên GPU hơn 100 SM! FA-2 song song hóa theo $(B, H, T_r)$ vì các khối $Q_i$ ở vòng ngoài hoàn toàn độc lập nhau, giúp lấp đầy mọi SM ngay cả ở $B = 1$ với ngữ cảnh dài.
4. **Phân chia Warp theo chiều $Q$ (Split-Q thay vì Split-K)**: FA-1 chia $K, V$ cho 4 Warp trong một Thread Block (Split-K), khiến cả 4 Warp cùng ghi kết quả cục bộ vào chung hàng $O_i$ và phải đồng bộ + cộng gộp qua Shared Memory ở mọi bước. FA-2 chia khối $Q_i$ làm 4 dải hàng độc lập cho 4 Warp (**Split-Q**): mọi Warp đọc chung $K_j, V_j$ từ SRAM nhưng tính độc lập phần $O_i$ của riêng mình với **0 lần đồng bộ cộng gộp qua Shared Memory**!

### 4.3. FlashAttention-3 (`[S192]`): Đồng thiết kế bất đồng bộ với phần cứng Hopper H100

Trên kiến trúc NVIDIA Hopper (H100), FlashAttention-2 chỉ đạt khoảng ~35% hiệu suất FP16 đỉnh vì kiến trúc lập trình đồng bộ không khai thác được các đơn vị bất đồng bộ mới của Hopper. FlashAttention-3 `[S192]` giải phóng công suất H100 qua 3 đột phá:
1. **Producer–Consumer Warp Specialization với TMA và WGMMA**:
   - Tách rõ vai trò các Warp Group trong cùng một Thread Block: **Producer Warp Group** chuyên gọi đơn vị **TMA (Tensor Memory Accelerator)** để nạp bất đồng bộ (async bulk copy) các tile $K_j, V_j$ từ HBM vào hàng đợi vòng tròn trên SRAM (tự động xử lý địa chỉ tensor và swizzling), trong khi các **Consumer Warp Groups** tiêu thụ dữ liệu đó để chạy lệnh ma trận bất đồng bộ **WGMMA**.
   - **Ping-Pong Pipelining (Chồng lấp GEMM và Softmax)**: Vì Tensor Core (chạy WGMMA) và Special Function Unit (chạy `exp2` cho Softmax) là hai đơn vị phần cứng vật lý khác nhau, FA-3 xếp lịch xen kẽ hai Consumer Warp Group (WG1 và WG2): trong lúc WG1 chiếm dụng Tensor Core chạy WGMMA của bước $j$, WG2 chạy Softmax SFU của bước trước đó, và ngược lại — triệt tiêu khoảng trống chờ đồng bộ!
2. **Chồng lấp bên trong 1 Warp Group (Intra-Warp-Group Overlapping)**: Phát lệnh WGMMA $P_{ij} V_j$ bất đồng bộ trước rồi trong lúc Tensor Core đang chạy ngầm, tận dụng chu kỳ rảnh để tính Softmax của khối tiếp theo $S_{i, j+1}$.
3. **Attention chính xác thấp FP8 kết hợp Incoherent Processing (Biến đổi Hadamard)**:
   - Lượng tử hóa thẳng $Q, K, V$ sang FP8 (E4M3) thường gây sai số lớn vì activation của LLM chứa các **kênh ngoại lai (block/channel outliers)** có biên độ lớn gấp nhiều lần các chiều khác.
   - FA-3 áp dụng lượng tử hóa theo khối (block-wise quantization) kết hợp **Incoherent Processing**: nhân $Q$ và $K$ với cùng một ma trận trực giao ngẫu nhiên dạng **Hadamard** $H$ ($H H^T = I$). Vì $(Q H)(K H)^T = Q (H H^T) K^T = Q K^T$, phép toán Attention **bất biến toán học tuyệt đối**, nhưng phép quay Hadamard dàn trải đều năng lượng của các giá trị ngoại lai ra mọi chiều vector, làm giảm đột ngột sai số lượng tử hóa FP8!

## 5. FlashDecoding và FlashInfer — Xóa bỏ SM Starvation ở pha Decode

Dù FlashAttention-2 rất xuất sắc ở pha Prefill ($N_q$ lớn $\implies T_r$ lớn), nó lại **bỏ đói phần lớn SM ở pha Decode**! Ở bước Decode, mỗi chuỗi chỉ có **$N_q = 1$ token mới** ($T_r = 1$). Với GQA, các query head cùng nhóm chia sẻ chung 1 KV head nên tổng số Thread Block tạo ra chỉ là $B \times n_{kv}$ (hoặc $B \times n_q$ với MHA).

- **Ví dụ số tổng hợp trên GPU lớp H100 (`132` SMs) ở $B = 1$**:
  - Với MHA ($n_q = 64$): chỉ có `64 / 132 = 48.48%` SM hoạt động.
  - Với GQA ($n_{kv} = 8$): chỉ có **`8 / 132 = 6.06%`** SM hoạt động — hơn 93% chip GPU nằm ngủ trong khi 8 SM phải lầm lũi quét toàn bộ ngữ cảnh dài `32,768` token!

### Cơ chế Split-KV của FlashDecoding & Lập lịch không đồng nhất của FlashInfer

**FlashDecoding** phá vỡ nút thắt này bằng **song song hóa dọc chiều KV (Split-KV Parallelism)**:
1. **Pha 1 (Parallel Partial Attention)**: Cắt chiều dài ngữ cảnh $N_{kv}$ thành $S_{\text{split}}$ phân đoạn độc lập (ví dụ với $S_{\text{split}} = 16$ trên GQA $B = 1, n_{kv} = 8$, tổng số Thread Block tăng vọt lên $1 \times 8 \times 16 = 128$ block → đạt **`128 / 132 = 96.97%` SM hoạt động**!). Mỗi phân đoạn $s \in \{1, \dots, S_{\text{split}}\}$ chạy FlashAttention cục bộ và xuất ra đầu ra bán phần $O^{(s)}$ cùng đại lượng logsumexp cục bộ $L^{(s)} = m^{(s)} + \log \ell^{(s)}$.
2. **Pha 2 (Exact LogSumExp Reduction)**: Một kernel thu gọn siêu nhỏ gộp $S_{\text{split}}$ kết quả bán phần về kết quả chính xác toàn cục:
   $$L = \log \sum_{s=1}^{S_{\text{split}}} e^{L^{(s)}}, \qquad O = \sum_{s=1}^{S_{\text{split}}} e^{L^{(s)} - L} O^{(s)}$$
   *(Chú ý trong thực thi luôn trừ $L_{\max} = \max_s L^{(s)}$ trước khi lấy hàm mũ để đảm bảo ổn định số học).*

**FlashInfer** tiến thêm một bước ở tầng hệ thống phục vụ (serving runtime): thay vì tách riêng kernel cho Prefill liên tiếp và kernel cho Paged Decode, FlashInfer cung cấp **giao diện KV-Cache hợp nhất dạng phân trang/lởm chởm (unified ragged/paged KV layout)** cùng bộ lập lịch phân tải động (load-balanced tile scheduler) tự động cân bằng số KV-block giữa các SM khi các request trong cùng một batch hỗn hợp (xem [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]]) có chiều dài ngữ cảnh chênh lệch từ 100 đến 64,000 token!

## 6. PagedAttention (vLLM) — Quản lý KV-Cache bằng Bộ nhớ Ảo Phân trang

### 6.1. Nút thắt phân mảnh bộ nhớ trong các hệ thống trước vLLM

Trong các hệ thống phục vụ LLM thế hệ đầu (như FasterTransformer hay Orca nguyên bản), KV-cache của mỗi request phải được cấp phát thành một **vùng nhớ HBM liên tục (contiguous tensor)** theo chiều dài tối đa có thể (`max_seq_len`, ví dụ `2,048` hoặc `8,192`) ngay khi request bắt đầu, vì hệ thống không biết trước mô hình sẽ dừng sinh `<EOS>` sau bao nhiêu token! Cách làm này sinh ra 3 nguồn lãng phí khổng lồ `[S193]`:
1. **Reservation waste**: Vùng bộ nhớ đặt chỗ cho các token tương lai chưa sinh nhưng bị khóa cứng suốt vòng đời request.
2. **Internal fragmentation**: Vùng bộ nhớ dư thừa giữa độ dài thực tế khi kết thúc và `max_seq_len` không bao giờ dùng tới.
3. **External fragmentation**: Các khoảng trống rời rạc trên HBM không đủ liên tục để cấp cho một request mới yêu cầu vùng liên tục lớn.

Tổng mức lãng phí trong thực tế thường vượt **60%–80%** dung lượng KV-pool, bóp nghẹt trực tiếp kích thước batch đồng thời!

### 6.2. Ánh xạ Bộ nhớ Ảo (Virtual Memory Analogy) và Block Table `[S193]`

**PagedAttention (vLLM)** `[S193]` mượn trọn vẹn cơ chế phân trang của hệ điều hành (OS Virtual Memory):
- **Khái niệm ánh xạ**: Chuỗi token logic của một request (Logical KV Blocks) được chia thành các khối cố định gồm $B_{\text{blk}}$ token (điển hình $B_{\text{blk}} = 16$ hoặc `32` token). Trên HBM, toàn bộ dung lượng KV được tiền cấp phát thành một bể các khối vật lý đồng kích thước (Physical KV Blocks Pool) — tương đồng hoàn toàn với slab/arena allocator trong HFT!
- **Block Table**: Mỗi request giữ một bảng ánh xạ gọn nhẹ `logical_block_idx -> physical_block_idx` cộng số lượng vị trí đã điền trong khối cuối. Các khối vật lý của một chuỗi **không cần nằm liên tiếp trong HBM** và chỉ được cấp phát theo nhu cầu (**on-demand allocation**) mỗi khi chuỗi sinh thêm đúng 1 khối mới.

```text
  Logical Sequence (Request A, 37 tokens, B_blk = 16):
  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────────┐
  │ Logical Block 0  │  │ Logical Block 1  │  │ Logical Block 2 (5/16)   │
  │ tokens [0..15]   │  │ tokens [16..31]  │  │ tokens [32..36] + 11 free│
  └────────┬─────────┘  └────────┬─────────┘  └────────────┬─────────────┘
           │                     │                         │
           ▼                     ▼                         ▼
    Block Table A: [0 → P7],  [1 → P2],  [2 → P14]    (Non-contiguous!)
           │                     │                         │
           ▼                     ▼                         ▼
  Physical HBM KV Pool:  [P0][P1][ P2 ][P3]...[ P7 ]...[ P14 ][P15]...
```

### 6.3. Ví dụ số tổng hợp kiểm chứng phân mảnh và kích thước Block

Xét cấu hình tổng hợp với $B_{\text{blk}} = 16$ token và độ dài chuỗi trung bình $L_{\text{avg}} = 512$ token trên mô hình lớp Llama-3-70B GQA (`320.00 KiB/token` ở [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]):
- **Cấp phát tĩnh `max_seq_len = 2,048`**: Lãng phí bộ nhớ = `(2,048 - 512) / 2,048 = 75.00%`!
- **PagedAttention (`B_blk = 16`)**:
  - Phân mảnh ngoại vi: **`0.00%`** (mọi khối vật lý đều đồng kích thước, thay thế nhau bất kỳ).
  - Phân mảnh nội vi chỉ xảy ra ở **duy nhất khối cuối cùng** của mỗi chuỗi: trung bình lãng phí `(B_blk - 1) / 2 = 7.5` token (`7.5 / 512 = 1.46%`) và tối đa trường hợp xấu nhất là `15` token (`15 / 512 = 2.93%` — luôn thấp hơn xa mốc `< 4%` báo cáo trong `[S193]`!).
- **Kích thước 1 KV Block vật lý (`16` token, 70B GQA BF16)**: `16 × 320.00 KiB = 5.00 MiB` gộp cả 80 lớp (tức đúng `64.0 KiB` cho mỗi lớp Transformer!).

### 6.4. Copy-on-Write (CoW) và Chính sách Preemption khi cạn KV Pool `[S193]`

- **Chia sẻ bộ nhớ Zero-Copy bằng Copy-on-Write**: Khi chạy **Parallel Sampling** (`n = 4` câu trả lời cho cùng 1 prompt), **Beam Search**, hoặc dùng chung System Prompt, các nhánh sinh khác nhau trỏ các mục Block Table của mình về **cùng các Physical Block** với bộ đếm tham chiếu `ref_count > 1`. Chỉ đến lúc một nhánh ghi thêm token vào khối cuối có `ref_count > 1`, allocator mới sao chép **đúng 1 khối cuối đó** sang khối vật lý mới, giảm `ref_count` cũ xuống và ghi đè — giống hệt cơ chế `fork()` của nhân Linux!
- **Preemption (Thu hồi tạm thời khi bùng nổ độ dài sinh)**: Vì độ dài sinh không biết trước, tổng số khối yêu cầu của các request đang chạy đôi khi vượt quá dung lượng Physical Pool. Động cơ phải chọn một nạn nhân (thường theo chính sách LIFO — request vào sau cùng) và xử lý theo một trong hai chiến lược:
  1. **Swap (Đẩy ra CPU DRAM)**: Copy các KV block của request nạn nhân qua PCIe sang bộ nhớ pinned Host DRAM, sau đó nạp ngược lại khi có chỗ trống. Đánh đổi: tốc độ bị chặn bởi băng thông PCIe (~`64 GB/s` trên PCIe Gen5, và chậm hơn nữa trên PCIe Gen4 ~`32 GB/s`).
  2. **Recompute (Hủy KV và tính lại)**: Xóa thẳng các KV block để giải phóng HBM ngay lập tức; khi được lập lịch lại, ghép các token đã sinh vào prompt cũ rồi chạy lại Prefill 1 lượt. Đánh đổi: cực nhanh và không tốn băng thông PCIe khi kích thước block nhỏ hoặc cụm còn dư compute, nhưng tốn đắt đỏ FLOPs nếu ngữ cảnh nạn nhân rất dài (ví dụ 32K token).

## 7. RadixAttention (SGLang) — Automatic Prefix Caching bằng Cây Radix

### 7.1. Giới hạn của Prefix Sharing thủ công và đột phá của Radix Tree `[S194]`

PagedAttention `[S193]` hỗ trợ chia sẻ tiền tố ở cấp block (và các phiên bản vLLM sau mở rộng sang Automatic Prefix Caching theo băm nội dung block — hash-based APC), nhưng trong các ứng dụng thực tế hiện đại như **hội thoại đa lượt (multi-turn chat), hệ thống Agent gọi công cụ, RAG chia sẻ tài liệu, Few-Shot Prompting và Tree-of-Thought**, mẫu tái sử dụng tiền tố có cấu trúc cây phân nhánh phức tạp và xảy ra **xuyên suốt nhiều request độc lập đến ở các thời điểm khác nhau**.

**RadixAttention (SGLang)** `[S194]` thay thế hoàn toàn cơ chế xóa KV-cache ngay khi request kết thúc bằng một **Cây Radix (Radix Tree — cây tiền tố nén)** quản lý toàn bộ KV-cache trên HBM:
- Mỗi **cạnh (edge)** của cây được gắn nhãn bằng một chuỗi token có độ dài biến thiên (variable-length token sequence) và ánh xạ tới danh sách các Physical KV Blocks tương ứng.
- Khi một request mới đến, bộ lập lịch đối khớp tiền tố dài nhất (longest prefix match) từ gốc cây Radix: phần tiền tố đã có sẵn trên cây được tái sử dụng **zero-copy** ngay lập tức (chỉ tăng `ref_count` dọc đường đi từ gốc tới nút khớp), và hệ thống chỉ phải chạy Prefill cho **phần hậu tố mới chưa từng thấy**! Nếu điểm khớp nằm giữa một cạnh, cạnh đó được tách (edge split) để tạo nút phân nhánh mới.

```text
                      [Root]
                        │
           "System Prompt + Tool Schema (4,096 tok)"   [ref=2, KV cached]
                        │
            ┌───────────┴───────────┐
            ▼                       ▼
     "User A Turn 1 (300 tok)"  "User B Turn 1 (220 tok)"
            │                       │  [ref=0, LRU candidate]
            ▼
     "User A Turn 2 (180 tok)"  [active, pinned]
```

### 7.2. Chính sách đuổi trang LRU và Lập lịch nhận biết Cache (Cache-Aware Scheduling)

1. **LRU Eviction (Đuổi lá ít dùng gần đây nhất)**: Khi bể Physical KV Blocks đầy và cần chỗ cho request mới, RadixAttention **không đuổi nút cha đang có con đang hoạt động** (đảm bảo tính liên tục tiền tố); nó chỉ chọn đuổi các **nút lá (leaf nodes)** có `ref_count == 0` theo thứ tự ít dùng gần đây nhất (LRU) và giải phóng ngược lên cha nếu cha trở thành lá rảnh.
2. **Cache-Aware Scheduling (Ưu tiên tiền tố khớp dài nhất)**: Nếu hàng đợi chứa nhiều request thuộc các nhánh cây khác nhau, lập lịch kiểu FIFO (First-Come-First-Served) truyền thống sẽ liên tục chuyển đổi giữa các nhánh, làm cache bị đuổi trước khi kịp tái sử dụng (**cache thrashing**)! SGLang `[S194]` sắp xếp các request đang chờ theo **độ dài tiền tố khớp dài nhất (Longest-Prefix-Match first)** — tương đương thứ tự duyệt theo chiều sâu (DFS) trên cây tác vụ — giúp gom các request chung tiền tố chạy sát nhau, đẩy tỷ lệ cache hit lên tối đa.

### 7.3. Ví dụ số tổng hợp kiểm chứng hiệu quả Prefix Caching

Xét một cụm tác vụ Agent tổng hợp gồm `100` yêu cầu đều dùng chung `4,096` token System Prompt + định nghĩa công cụ (tool schemas), mỗi yêu cầu chỉ thêm `256` token truy vấn mới:
- **Không có Prefix Caching**: Tổng số token phải chạy Prefill = `100 × (4,096 + 256) = 435,200` token.
- **Có RadixAttention Prefix Caching**: Hệ thống chỉ Prefill đoạn `4,096` token đúng 1 lần duy nhất, sau đó chỉ Prefill phần hậu tố mới = `4,096 + 100 × 256 = 29,696` token!
- **Mức tiết kiệm**: Giảm **`93.18%`** lượng token Prefill (tương đương tăng tốc độ thông lượng tiền tố gấp **`14.66x`** và cắt giảm mạnh TTFT!).

## 8. Giả định, Đánh đổi và Chế độ Lỗi Thực tế (Failure Modes & Trade-offs)

| Cơ chế | Giả định cốt lõi | Đánh đổi kỹ thuật | Chế độ lỗi thực tế cần phòng vệ |
|---|---|---|---|
| **FlashAttention 1/2/3** (`[S190][S191][S192]`) | SRAM đủ chứa tile $Q_i, K_j, V_j$; đầu vào chuẩn hóa tương thích causal/sliding mask. | Tăng nhẹ FLOPs ở pha backward (recomputation) và phức tạp mã hóa kernel (Hopper WGMMA/TMA, FP8 Hadamard). | **Mất cân bằng tải causal**: khối $Q$ đầu chuỗi có ít khối $K$ hợp lệ hơn khối $Q$ cuối chuỗi → nếu không lập lịch ngược/zig-zag giữa các SM sẽ tạo đuôi trễ (*tail wave effect*). Ngoài ra, chế độ giảm nguyên tử (atomic) ở backward làm mất tính tất định bit-for-bit. |
| **FlashDecoding Split-KV** | $N_{kv}$ đủ dài để chi phí khởi chạy kernel Reduction pha 2 nhỏ hơn lợi ích tăng SM utilization. | Tăng băng thông ghi/đọc bộ đệm trung gian $(O^{(s)}, L^{(s)})$ và thêm 1 kernel launch nhỏ. | Nếu kích thước batch $B$ đã rất lớn ($B \times n_{kv} \gg 132$ SMs), bật Split-KV quá mịn sẽ gây overhead reduction vô ích và làm chậm Decode! |
| **PagedAttention** (`[S193]`) | Kích thước block $B_{\text{blk}}$ đủ lớn để đọc HBM theo dòng liên tục (coalesced memory access). | Truy cập gián tiếp (indirection) qua Block Table tốn thêm vài thanh ghi địa chỉ; cần cân bằng $B_{\text{blk}}$ nhỏ (ít phân mảnh) vs lớn (băng thông HBM tốt & bảng block nhỏ). | **Preemption Thrashing / Livelock**: Khi quá nhiều request sinh dài đồng thời, hệ thống liên tục swap/recompute qua lại khiến Goodput sụp về 0 — cần giới hạn tỷ lệ sử dụng bộ nhớ và admission control. |
| **RadixAttention** (`[S194]`) | Khối lượng công việc có lặp lại tiền tố (chat, agent, RAG, few-shot). | Chi phí duy trì cây Radix trên CPU và đánh đổi công bằng (fairness) của Cache-Aware Scheduling. | **(1) Starvation**: Request có tiền tố độc nhất bị bỏ đói vô hạn dưới Longest-Prefix-Match nếu không có cơ chế tăng độ ưu tiên theo thời gian chờ (aging/fairness bound). **(2) Rò rỉ kênh kề (Side-channel timing leak)**: Tuyệt đối không chia sẻ chung Radix Prefix Cache giữa các khách hàng (multi-tenant) không tin cậy lẫn nhau vì kẻ tấn công có thể đo TTFT để suy đoán prompt bí mật của tenant khác — bắt buộc cô lập theo `tenant_id` namespace! |

## 9. Thang năng lực L0–L4 cho bài học này

- **L0**: Giải thích được vì sao Standard Attention tốn bộ nhớ $O(N^2)$ và bị nghẽn HBM ở chuỗi dài; nắm ý tưởng cốt lõi phân trang khối của PagedAttention `[S193]` và tái sử dụng tiền tố của RadixAttention `[S194]`.
- **L1**: Viết lại và chứng minh công thức cập nhật Online Softmax 1-pass không tràn số; giải thích được sự khác biệt vòng lặp ngoài/trong giữa FlashAttention-1 `[S190]` và FlashAttention-2 `[S191]`.
- **L2**: Tính toán được kích thước SRAM tile, lưu lượng HBM so sánh Standard vs FA-2, tỷ lệ phân mảnh nội/ngoại vi của PagedAttention và mức độ thiếu hụt SM của FA-2 trong pha Decode để giải thích Split-KV FlashDecoding.
- **L3**: Phân tích được cơ chế Producer–Consumer Warp Specialization (TMA + WGMMA), Ping-Pong Pipelining và Hadamard Incoherent Processing trong FlashAttention-3 `[S192]`; thiết kế được cơ chế CoW, Preemption (Swap vs Recompute) và anti-starvation + tenant isolation cho RadixAttention.
- **L4**: Chẩn đoán chính xác các lỗi hiệu năng kernel thực tế (causal tail wave, Split-KV over-splitting, block-size coalescing cliff, preemption thrashing) và tích hợp đồng bộ Attention kernel với tầng lập lịch phân tán ở cấp hệ thống.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp KV-Cache kết hợp mô phỏng dung lượng theo batch và sequence length.*

```mermaid
flowchart LR
    QKV["Q, K, V Tiles (HBM)"] --> SRAM["On-Chip SRAM (Online Softmax)"]
    SRAM --> Out["O Accumulator (No N×N HBM)"]
    Req["Logical KV Tokens"] --> BT["Block Table (PagedAttention)"]
    BT --> Pool["Physical Fixed-Size KV Blocks"]
    BT --> Radix["Radix Tree Prefix Reuse"]
```

![Hình tổng hợp KV-Cache kết hợp mô phỏng dung lượng theo batch và sequence length.](../assets/figures/18_gpu_roofline_and_kv_memory.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`kv-cache-paged`)](../docs/visual-lab/index.html#sim=kv-cache-paged)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 10. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Tại sao trong công thức Online Softmax, hệ số điều chỉnh $\alpha = e^{m_i^{(j-1)} - m_i^{(j)}}$ luôn đảm bảo không bao giờ phát sinh `Inf` hoặc `NaN`, và vì sao phép đảo vòng lặp của FlashAttention-2 `[S191]` giảm được tới 64x–128x lượng ghi HBM so với FlashAttention-1 `[S190]`?
2. Xét một GPU có `132` SM chạy Decode GQA với $n_{kv} = 8$ ở batch $B = 2$ và chiều dài ngữ cảnh $N_{kv} = 16,384$. Nếu không dùng Split-KV, tỷ lệ SM hoạt động tối đa là bao nhiêu phần trăm? Cần ít nhất bao nhiêu phân đoạn $S_{\text{split}}$ để phủ trên 90% số SM?
3. Trong PagedAttention `[S193]`, giả sử bạn tăng $B_{\text{blk}}$ từ `16` lên `256` token để tối ưu đọc bộ nhớ liên tục. Phân mảnh trung bình ở khối cuối cho chuỗi dài `512` token sẽ thay đổi từ `1.46%` lên bao nhiêu phần trăm? Điều gì xảy ra với hiệu quả chia sẻ tiền tố (prefix caching) khi block quá to?
4. Một dịch vụ LLM đa khách hàng (multi-tenant API) bật RadixAttention toàn cục không phân tách `tenant_id` để tiết kiệm chi phí GPU. Hãy chỉ ra kịch bản tấn công timing side-channel mà một khách hàng độc hại có thể thực hiện.

## 11. Từ khóa tra cứu (Search Keywords)

- `Online Softmax Milakov Gimelshein FlashAttention IO-aware tiling recomputation`
- `FlashAttention-2 loop order Split-Q warp partitioning sequence parallelism`
- `FlashAttention-3 Hopper TMA WGMMA warp specialization Hadamard incoherent FP8`
- `FlashDecoding Split-KV logsumexp reduction FlashInfer ragged paged KV layout`
- `vLLM PagedAttention block table Copy-on-Write preemption swap recompute`
- `SGLang RadixAttention radix tree LRU eviction cache-aware scheduling prefix cache`

**Liên kết tiếp theo**: Khi các kernel Attention và bộ nhớ KV phân trang đã sẵn sàng, bước quyết định hiệu năng toàn hệ thống là cách bộ lập lịch điều phối hàng trăm request song song — tiếp tục tại [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]] và xem bức tranh lượng tử hóa tại [[234 - Quantization Speculative Decoding and Constrained Generation]].
