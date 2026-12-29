---
title: 239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines
tags: [ai-systems, post-transformer, ssm, mamba, mamba2, ssd, linear-attention, deltanet, rwkv, hybrid-models]
aliases: ["Post-Transformer Architectures", "SSM Mamba Linear Attention DeltaNet and Hybrid Engines"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L1, L2, L3, L4]
---

# Kiến trúc Hậu-Transformer: State Space Models, Linear Attention và Động cơ Lai (Hybrid Engines)

## 1. Tiên quyết, phạm vi và hai bức tường vật lý của Softmax Attention (L1–L4)

Transformer tiêu chuẩn thống trị kỷ nguyên LLM nhờ hai ưu thế tuyệt đối: **huấn luyện song song hoàn toàn** trên Tensor Core và **truy xuất chính xác không mất mát** bất kỳ token nào trong ngữ cảnh thông qua phép nhân $Q K^T$. Tuy nhiên, Softmax Attention mang hai bức tường vật lý ngày càng khắc nghiệt khi tác vụ chuyển sang chuỗi ngữ cảnh `128K`–`1M+` token và suy luận agent dài hạn:
1. **Độ phức tạp tính toán Prefill bậc hai $\mathcal{O}(N^2 d)$** theo độ dài chuỗi $N$.
2. **Độ phức tạp bộ nhớ KV-Cache tuyến tính $\mathcal{O}(N \cdot L \cdot d_{kv})$** theo $N$, buộc GPU đọc toàn bộ lịch sử KV-Cache cho từng token decode!

Bài học này phân tích cơ chế toán học, giới hạn lý thuyết thông tin và kiến trúc hệ thống phục vụ của các họ mô hình **Post-Transformer** (`SSM / Mamba / Mamba-2 SSD`, `RWKV`, `Gated DeltaNet`, và mô hình lai **Hybrid Transformer–SSM** như `Jamba`). Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]], [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]] và [[205 - Information Theory Entropy KL Divergence and Fisher Information]]. Nguồn sơ cấp đã kiểm chứng nằm tại [[140 - Verified Source Register]].

---

## 2. Structured State Space Models: Từ S4 đến Mamba (S6) và Mamba-2 (SSD)

### 2.1 Phương trình Không gian Trạng thái và Rời rạc hóa ZOH

Một hệ thống không gian trạng thái liên tục (State Space Model — SSM) ánh xạ tín hiệu đầu vào $x(t) \in \mathbb{R}$ qua trạng thái ẩn kích thước cố định $h(t) \in \mathbb{R}^{N_s}$ tới đầu ra $y(t)$:

$$h'(t) = A h(t) + B x(t), \qquad y(t) = C h(t)$$

Với bước rời rạc $\Delta > 0$ theo phương pháp Zero-Order Hold (ZOH), ta thu được công thức hồi quy rời rạc **độ phức tạp $\mathcal{O}(1)$ mỗi token khi suy luận**:

$$\bar{A} = \exp(\Delta A), \qquad \bar{B} = (\Delta A)^{-1}(\exp(\Delta A) - I) \cdot \Delta B \approx \Delta B$$
$$h_t = \bar{A} h_{t-1} + \bar{B} x_t, \qquad y_t = C h_t$$

Khi $(A, B, C, \Delta)$ bất biến theo thời gian (LTI — như S4), quá trình tính song song có thể chuyển thành phép tích chập 1D (FFT convolution). Nhược điểm chí tử của LTI SSM là **không thể lọc hay quên thông tin theo nội dung token đầu vào** `[S252]`.

### 2.2 Mamba (Selective SSM / S6): Chọn lọc theo Nội dung và Parallel Scan trong SRAM

**Mamba** (Gu & Dao `[S252]`) biến các tham số $(\Delta_t, B_t, C_t)$ thành **hàm chiếu tuyến tính của chính token hiện tại $x_t$**:
- Khi $\Delta_t$ lớn: hệ thống "mở cổng", đẩy mạnh nội dung mới $x_t$ vào trạng thái ẩn $h_t$ và làm suy giảm mạnh trạng thái cũ $\bar{A}_t = \exp(\Delta_t A) \to 0$ (cơ chế quên chọn lọc).
- Khi $\Delta_t$ nhỏ: hệ thống bỏ qua token nhiễu hiện tại và giữ nguyên trạng thái cũ $\bar{A}_t \approx I$.

Vì $(\bar{A}_t, \bar{B}_t)$ thay đổi theo từng bước $t$, mô hình không dùng được tích chập FFT nữa. Mamba giải quyết bằng **thuật toán quét kết hợp song song (Parallel Associative Scan) nhận biết phần cứng**: giữ trạng thái mở rộng $h_t$ hoàn toàn bên trong **SRAM (Shared Memory)**, tuyệt đối không vật chất hóa mảng $(B, L, D, N_s)$ ra HBM — tương tự triết lý IO-aware của FlashAttention, mang lại thông lượng suy luận cao gấp `5×` Transformer ở độ dài lớn `[S252]`.

### 2.3 Mamba-2 và Đối ngẫu Không gian Trạng thái (State Space Duality — SSD)

Hạn chế lớn nhất của Mamba-1 là Parallel Scan chủ yếu chạy trên CUDA Core (bị nghẽn băng thông/ALU) thay vì khai thác tối đa **Tensor Core GEMM**. **Mamba-2** (Dao & Gu `[S253]`) đơn giản hóa ma trận chuyển trạng thái $A_t$ về dạng **vô hướng nhân đơn vị** $A_t = a_t I$ ($a_t \in (0, 1)$). Khi đó, phép biến đổi toàn chuỗi $y = M x$ mang cấu trúc **ma trận bán khả tách có mặt nạ (1-Semiseparable Matrix)** `[S253]`:

$$M_{ij} = \begin{cases} C_i^T \left(\prod_{k=j+1}^{i} a_k\right) B_j & \text{if } i \ge j \\ 0 & \text{if } i < j \end{cases}$$

Đây chính là **State Space Duality (SSD)** `[S253]`:
- **Dạng hồi quy (Recurrent View):** Tính từng bước ở pha Decode trong $\mathcal{O}(1)$ bộ nhớ và $\mathcal{O}(1)$ FLOPs/token!
- **Dạng Attention có mặt nạ theo khối (Chunkwise Quadratic/Dual View):** Chia chuỗi thành các khối kích thước $Q$ (ví dụ `64` hoặc `128`). Tính toán **nội khối (intra-chunk)** trở thành phép nhân ma trận dày đặc trên Tensor Core giống Attention, còn truyền trạng thái **liên khối (inter-chunk)** rút gọn thành phép quét ngắn hơn $Q$ lần $\Rightarrow$ nhanh hơn Mamba-1 từ **`2`–`8×`** trên GPU hiện đại `[S253]`.

---

## 3. Linear Attention, RWKV và Gated DeltaNet (Bộ nhớ Liên kết Cập nhật có Mục tiêu)

### 3.1 Tại sao Linear Attention thuần và RWKV bị đầy bộ nhớ?

Linear Attention (và họ **RWKV** kết hợp huấn luyện song song kiểu Transformer với suy luận RNN $\mathcal{O}(1)$ `[S257]`) loại bỏ hàm phi tuyến Softmax để áp dụng tính kết hợp của phép nhân ma trận:

$$S_t = S_{t-1} + v_t k_t^T \in \mathbb{R}^{d_v \times d_k}, \qquad o_t = S_t q_t$$

Vấn đề cốt lõi là **phép cộng chồng đơn thuần ($+ v_t k_t^T$)** hoạt động như bộ nhớ liên kết tuyến tính có dung lượng bị giới hạn chặt bởi số chiều $d_k$: khi số cặp khóa–giá trị vượt $d_k$ hoặc khi cần **ghi đè giá trị mới cho một khóa cũ**, các bản ghi chồng chéo tạo nhiễu giao thoa (memory interference).

### 3.2 Gated DeltaNet: Hợp nhất Gating (Xóa nhanh) và Delta Rule (Cập nhật chính xác)

**Gated DeltaNet** (Yang et al. `[S254]`) kết hợp hai cơ chế bổ trợ: (1) **cổng suy giảm $\alpha_t \in (0, 1)$** giúp xóa nhanh bộ nhớ lỗi thời (như Mamba-2), và (2) **quy tắc cập nhật Delta (Delta Rule)** thực hiện một bước giảm gradient trực tuyến để xóa giá trị cũ tại đúng hướng khóa $k_t$ trước khi ghi giá trị mới $v_t$ `[S254]`:

$$S_t = \alpha_t S_{t-1}\!\left(I - \beta_t k_t k_t^T\right) + \beta_t v_t k_t^T = \alpha_t S_{t-1} + \beta_t \Big(v_t - \alpha_t S_{t-1} k_t\Big) k_t^T$$

Nhờ biểu diễn Householder / WY theo khối (chunkwise parallel algorithm), Gated DeltaNet vẫn chạy phần lớn trên Tensor Core trong khi cải thiện rõ rệt khả năng truy xuất trong ngữ cảnh (in-context retrieval) so với Mamba-2 thuần `[S254]`.

---

## 4. Giới hạn Lý thuyết Thông tin và Kiến trúc Lai (Hybrid Transformer–SSM)

### 4.1 Định lý Chặn dưới về Sao chép và Truy xuất Chính xác (Jelassi et al.)

Mọi mô hình trạng thái kích thước cố định (Generalized State Space Models — GSSM: Mamba, Mamba-2, RWKV, Linear Attention) đều vấp phải một **định luật bảo toàn thông tin không thể phá vỡ** (Jelassi et al. `[S255]`):
- Để sao chép chính xác hoặc thực hiện truy xuất *Needle-in-a-Haystack* tùy ý từ một chuỗi đầu vào dài $N$ token có entropy $H$ bit/token, bộ nhớ trạng thái ẩn kích thước cố định $M_{\text{state}}$ bit bắt buộc phải mất thông tin ngay khi $N \cdot H > M_{\text{state}}$.
- Trái lại, Transformer `2` tầng với Softmax Attention (lưu toàn bộ KV-Cache tỉ lệ theo $\mathcal{O}(N)$) có thể sao chép chuỗi có độ dài hàm mũ theo chiều sâu/độ rộng và vượt trội rõ rệt GSSM trong các bài toán sao chép và truy xuất chính xác từ ngữ cảnh `[S255]`.

### 4.2 Kiến trúc Lai (Hybrid Transformer–SSM): Đánh đổi Tối ưu của Thực tế Sản xuất

**Jamba** (Lieber et al. `[S256]`) và thế hệ mô hình lai hiện đại (như các mô hình lai Mamba-Transformer `12B` dùng NVFP4 `[S243]` hay lai Gated DeltaNet + Attention `[S254]`) giải bài toán bằng **đan xen (interleaving)** phần lớn tầng SSM/Linear Attention với một tỉ lệ nhỏ các tầng Softmax Attention (điển hình tỉ lệ **`1:7`** — tức `1` tầng Attention xen giữa `7` tầng Mamba/DeltaNet, thường kết hợp MoE `[S256]`):
- Các tầng SSM/Linear Attention gánh phần lớn khả năng biểu diễn ngôn ngữ với **trạng thái hằng số $\mathcal{O}(1)$**.
- Các tầng Softmax Attention định kỳ đóng vai trò **cổng truy xuất chính xác không nén (lossless recall bypass)** giúp giữ nguyên năng lực Needle-in-a-Haystack và sao chép chính xác!

### 4.3 Ví dụ tính toán tổng hợp: So sánh Bộ nhớ Trạng thái ở Ngữ cảnh `128K`

*Ví dụ tổng hợp (synthetic state-footprint accounting)*: Xét mô hình `64` tầng, $d_{\text{model}} = 4096$, lưu trạng thái ở `BF16` (`2` bytes), độ dài ngữ cảnh $S = 131072$ (`128K`), `batch = 1` (dùng chuẩn nhị phân $1\text{ GiB} = 1024^3\text{ B}$, $1\text{ MiB} = 1024^2\text{ B}$):
- **Pure Softmax GQA (`64` tầng, $n_{kv} = 8$, $d_{\text{head}} = 128$):**
  - Mỗi token mỗi tầng: $2 \times 8 \times 128 \times 2 = 4096\text{ bytes}$ (`4 KiB`).
  - Tổng `64` tầng tại $S = 131072$: $64 \times 4096 \times 131072 = 34359738368\text{ bytes} = 32.0000\text{ GiB}$.
- **Pure Mamba-2 (`64` tầng, $d_{\text{inner}} = 8192$, state $N_s = 128$, conv width `4` $\Rightarrow$ `3` bước đệm):**
  - Trạng thái mỗi tầng: $8192 \times 128 \times 2 + 8192 \times 3 \times 2 = 2097152 + 49152 = 2146304\text{ bytes}$.
  - Tổng `64` tầng (bất biến theo $S$!): $64 \times 2146304 = 137363456\text{ bytes} = 131.00\text{ MiB} = 0.1279\text{ GiB}$ — **nhỏ hơn `250.1×`** so với GQA ở `128K`!
- **Hybrid `1:7` (`8` tầng Softmax GQA + `56` tầng Mamba-2) tại $S = 131072$:**
  - Tổng bộ nhớ $= 8 \times 4096 \times 131072 + 56 \times 2146304 = 4294967296 + 120193024 = 4415160320\text{ bytes} = 4.1119\text{ GiB}$ — **tiết kiệm `87.15%` bộ nhớ trạng thái** so với Pure GQA mà vẫn giữ nguyên `8` tầng truy xuất chính xác!

---

## 5. Hệ quả Kỹ nghệ cho Serving Engine (Cạm bẫy thực chiến với Hybrid/SSM)

Một sai lầm nghiêm trọng của kỹ sư suy luận là nghĩ rằng phục vụ mô hình Mamba/Hybrid chỉ đơn giản là "thay lớp Attention". Thực tế, **trạng thái hồi quy không có tính cắt lát tự do như KV-Cache**:

1. **Prefix Caching & RadixAttention gặp bài toán Checkpoint Trạng thái:** Với Softmax KV-Cache, nếu hai request chia sẻ tiền tố `1024` token đầu, engine chỉ việc trỏ chung vào các page KV từ `0` đến `1023` và cắt bỏ phần dư sau đó. Ngược lại, trạng thái $h_{1024}$ của SSM **đã trộn toàn bộ lịch sử vào một ma trận duy nhất** — bạn **không thể** tua ngược $h_{2048}$ về $h_{1024}$ bằng cách cắt mảng! Để hỗ trợ Prefix Caching cho Hybrid/SSM, serving engine bắt buộc phải **lưu ảnh chụp (state checkpointing)** trạng thái SSM định kỳ theo mốc block (ví dụ mỗi `256` hoặc `512` token) hoặc tại các nút nhánh của cây Radix!
2. **Rollback trong Speculative Decoding:** Khi target model xác minh $\gamma$ token nháp và từ chối ở token thứ $k < \gamma$, động cơ phải khôi phục chính xác trạng thái $h_{t+k}$ (không thể chỉ giảm biến đếm `seq_len` như KV-cache) — đòi hỏi lưu tạm các trạng thái trung gian $h_{t+1}, \dots, h_{t+\gamma}$ trong bước verify hoặc kích hoạt chế độ lưu state theo chunk.
3. **Bản đồ mở rộng (Masked Diffusion LLMs & Test-Time Compute):** Song song với hướng tối ưu tầng trộn chuỗi (Hybrid SSM–Attention), hai hướng hậu-AR đáng theo dõi là **Masked Diffusion LLMs** (sinh song song nhiều token một lúc bằng giải nhiễu lặp, đánh đổi tính tự nhiên của KV-caching lấy khả năng chỉnh sửa hai chiều) và **Test-Time Compute Scaling** (dùng RLVR / cây tìm kiếm suy luận ở bài [[214 - Reinforcement Learning and Post-Training AI Algorithms]] và [[236 - Post-Training RL Systems Architecture and Compute Economics]]).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp dung lượng trạng thái GQA vs Mamba-2 vs Hybrid 1:7 tới ngữ cảnh 256K.*

```mermaid
flowchart LR
    Seq["Long Context Stream"] --> SSM["7x Mamba-2 / DeltaNet (O(1) State)"]
    Seq --> Attn["1x Softmax GQA (Exact Recall)"]
    SSM --> Ckpt["Periodic State Checkpoints"]
    Attn --> KV["Paged KV-Cache Blocks"]
    Ckpt --> Serve["Hybrid Prefix Cache & Rollback"]
    KV --> Serve
```

![Hình tổng hợp dung lượng trạng thái GQA vs Mamba-2 vs Hybrid 1:7 tới ngữ cảnh 256K.](../assets/figures/21_post_transformer_hybrid_scaling.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`ssm-hybrid-mem`)](../docs/visual-lab/index.html#sim=ssm-hybrid-mem)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra người học (Learner Self-Checks)

1. Tại sao việc biến $(\Delta_t, B_t, C_t)$ thành hàm phụ thuộc đầu vào trong **Mamba** (`[S252]`) lại phá vỡ phép tính tích chập FFT, và Mamba giải quyết nút thắt HBM bằng cơ chế phần cứng nào?
2. Giải thích **State Space Duality (SSD)** trong **Mamba-2** (`[S253]`): điều kiện nào trên ma trận $A_t$ giúp chuyển đổi tính toán từ Parallel Scan sang phép nhân ma trận khối trên Tensor Core nhanh hơn `2`–`8×`?
3. Viết phương trình cập nhật của **Gated DeltaNet** (`[S254]`) và giải thích bằng trực giác đại số tuyến tính vì sao số hạng $-\beta_t S_{t-1} k_t k_t^T$ khắc phục được bệnh nhiễu ghi đè (memory interference) của Linear Attention thuần.
4. Dựa trên kết quả chặn dưới của Jelassi et al. (`[S255]`), giải thích vì sao một mô hình SSM thuần khó đánh bại Transformer trong tác vụ trích xuất chính xác số hợp đồng ngẫu nhiên giữa tài liệu `200K` token, và kiến trúc lai kiểu **Jamba** (`[S256]`) giải quyết bằng cách nào?
5. Tại sao **Prefix Caching (RadixAttention)** và **Speculative Decoding rollback** trên mô hình Hybrid SSM–Transformer khó hơn hẳn trên Pure Transformer, và serving engine phải thiết kế cơ chế bộ nhớ gì để hỗ trợ chúng?

---

## Từ khóa tra cứu (Search Keywords)

`"Mamba selective state space model hardware-aware parallel scan"`, `"Mamba-2 State Space Duality SSD semiseparable matrix chunkwise"`, `"Gated DeltaNet delta rule associative memory linear attention"`, `"RWKV linear attention Transformer RNN duality"`, `"Repeat After Me Transformers vs State Space Models copying lower bound"`, `"Jamba hybrid Transformer Mamba MoE serving prefix caching state checkpoint"`.

## Điều hướng tiếp theo

- Quay về bản đồ nhánh: [[230 - AI Inference and Post-Training Engines Hub]]
- Đọc tầng kernel & NVFP4: [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]]
- Đọc hệ thống Tiền huấn luyện 5D: [[238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance]]
- Đọc PagedAttention & RadixAttention để đối chiếu: [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]
- Kiểm tra nguồn gốc: [[140 - Verified Source Register]]
