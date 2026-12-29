---
title: 233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation
tags: [ai-infra/scheduling, continuous-batching, chunked-prefill, disaggregation, kv-transfer, llm-serving]
aliases: ["Serving Engine Scheduling and Disaggregation", "Continuous Batching Chunked Prefill DistServe Mooncake"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Lập lịch Serving Engine — Continuous Batching, Chunked Prefill và Tách pha Prefill–Decode

## 1. Tiên quyết, phạm vi và nguồn

Người học cần nắm vững vật lý Roofline, sự phân đôi Prefill/Decode và chỉ số TTFT/TPOT/Goodput tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], cơ chế FlashAttention/PagedAttention/RadixAttention tại [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]], lý thuyết hàng đợi và hiệu ứng đuôi tại [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]] và kiến trúc mạng RDMA zero-copy tại [[80 - RDMA InfiniBand and RoCE Deep Dive]].

Nguồn nghiên cứu chính của bài học gồm: `[S195]` Orca (Continuous / Iteration-Level Batching & Selective Batching), `[S196]` Sarathi-Serve (Chunked Prefill & Stall-Free Scheduling), `[S197]` DistServe (Disaggregated Prefill–Decode Serving) và `[S198]` Mooncake (KVCache-Centric Disaggregated Architecture & Prediction-Based Early Rejection). Phạm vi trích dẫn đầy đủ xem tại [[140 - Verified Source Register]]. Mọi tính toán độ trễ stall, băng thông truyền KV qua RDMA và chi phí đọc lặp KV đều là **ví dụ số tổng hợp kiểm chứng bằng Python**, phản ánh cận vật lý lý thuyết chứ không phải benchmark cụm thực địa.

## 2. Sự lãng phí của Lập lịch Tĩnh (Static / Request-Level Batching)

Trong các hệ thống phục vụ mô hình học sâu truyền thống (như phân loại ảnh hoặc bộ mã hóa BERT), mọi đầu vào có chi phí tính toán gần như đồng nhất và kết thúc cùng một lúc. Khi áp dụng **Static (Request-Level) Batching** cho LLM sinh tự hồi quy, hai nguồn lãng phí nghiêm trọng xuất hiện đồng thời:

1. **Lãng phí đệm (Padding Waste) và chờ straggler đến `<EOS>`**: Các yêu cầu trong cùng một batch có độ dài prompt và độ dài sinh đầu ra khác nhau rất xa (phân phối đuôi nặng — heavy-tailed). Request ngắn sinh xong sớm phải tiếp tục chiếm chỗ (slot) trong batch và sinh ra các token đệm vô nghĩa cho tới khi request dài nhất trong batch phát ra `<EOS>`.
2. **Chặn đầu hàng đợi (Head-of-Line Blocking)**: Request mới đến dù GPU đang dư dả bộ nhớ và tính toán vẫn bị chặn ngoài hàng đợi cho tới khi toàn bộ batch hiện hành kết thúc hoàn toàn, làm bùng nổ **TTFT**.

### Ví dụ số tổng hợp kiểm chứng lãng phí Static Batching

Xét một batch tĩnh gồm `4` yêu cầu có số token đầu ra lần lượt là `[32, 64, 128, 512]`:
- Số bước decode hữu ích thực sự: `32 + 64 + 128 + 512 = 736` token-steps.
- Tổng số slot bị khóa cứng trên GPU dưới Static Batching: `4 × 512 = 2,048` token-steps.
- Tỷ lệ năng lực batch bị vứt bỏ hoàn toàn: `(2,048 - 736) / 2,048 = 64.06%` — gần hai phần ba chu kỳ GPU bị lãng phí chỉ để chờ 1 straggler duy nhất!

## 3. Continuous / Iteration-Level Batching (Orca)

**Orca** `[S195]` định hình lại toàn bộ kiến trúc LLM Serving bằng hai ý tưởng nền tảng:

### 3.1. Lập lịch ở độ mịn từng vòng lặp (Iteration-Level Scheduling)

Thay vì chờ cả batch kết thúc mọi token mới đổi batch mới, bộ lập lịch can thiệp sau **từng bước sinh một token duy nhất (single iteration)**:
- Ngay tại bước $t$, bất kỳ request nào vừa sinh ra `<EOS>` (hoặc chạm `max_tokens`) lập tức **rời khỏi batch** và trả lại slot cùng KV-cache.
- Ngay ở bước $t + 1$, các request đang chờ trong hàng đợi được **nạp ngay vào batch đang chạy** mà không cần chờ những request dài khác kết thúc!

```text
  Static Batching (Request-level):
    Req 1: [P][D][D][EOS][---idle---][---idle---]
    Req 2: [P][D][D][ D ][D][D][D][EOS][--idle--]
    Req 3: [P][D][D][ D ][D][D][D][ D ][D][D][EOS]  ──▶ Req 4 phải chờ tới tận đây!

  Continuous Batching (Iteration-level, Orca [S195]):
    Slot 1: [Req 1: P D D EOS][Req 4: P D D D D ...]
    Slot 2: [Req 2: P D D D D D D EOS][Req 5: P ...]
    Slot 3: [Req 3: P D D D D D D D D D EOS][Req 6...]
```

### 3.2. Selective Batching — Batching chọn lọc cho toán tử không đồng nhất `[S195]`

Một thách thức kỹ thuật xuất hiện ngay lập tức khi trộn các request ở các bước khác nhau trong cùng một vòng lặp: **chúng không còn cùng kích thước chuỗi**! Chẳng hạn, tại cùng một iteration, Request 4 đang chạy Prefill `512` token trong khi 15 request khác đang chạy Decode đúng `1` token (và mỗi request có độ dài lịch sử KV khác nhau từ `200` đến `4,000`). Ta không thể xếp chúng thành một tensor 3 chiều `[B, S, D]` đồng nhất cho phép toán Attention.

**Selective Batching** giải quyết bằng cách tách các lớp Transformer thành hai nhóm toán tử:
- **Nhóm phi-Attention (Non-Attention Operators)**: Các phép chiếu tuyến tính $W^Q, W^K, W^V, W^O$, mạng FFN/MLP, LayerNorm/RMSNorm và LM Head đều hoạt động độc lập trên từng token! Động cơ **duỗi phẳng chiều batch và chiều chuỗi** thành một ma trận 2D dày đặc `[sum(S_i), D]` (ví dụ `[512 + 15, D] = [527, D]`) rồi chạy một phép GEMM lớn duy nhất để tối đa hóa Arithmetic Intensity trên Tensor Core.
- **Nhóm Attention**: Không gộp thành tensor 3D có padding; Orca tách riêng theo từng chuỗi để chạy Attention theo đúng độ dài riêng của từng request rồi ghép lại thành `[sum(S_i), D]` cho lớp tiếp theo. (Trên các động cơ hiện đại như vLLM/SGLang, thao tác tách này được hợp nhất hoàn toàn bên trong một kernel **ragged / varlen FlashAttention** hoặc **FlashInfer** duy nhất, xem [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]).

## 4. Xung đột Prefill–Decode (Prefill–Decode Interference & Generation Stalls)

Dù Continuous Batching `[S195]` triệt tiêu lãng phí padding ở cấp request, bản thân nó lại bộc lộ một khuyết tật chết người khi chạy dưới tải hỗn hợp có prompt dài: **Xung đột giữa pha Prefill và pha Decode (Prefill–Decode Interference)**.

Theo vật lý Roofline tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], Prefill và Decode có bản chất đối nghịch nhau:
- **Prefill** xử lý hàng nghìn token cùng lúc, bị **Compute-Bound**, kéo dài hàng trăm đến hàng nghìn millisecond và quyết định **TTFT**.
- **Decode** chỉ xử lý 1 token/request, bị **Memory-Bandwidth-Bound**, cần hoàn tất mỗi bước chỉ trong vài chục millisecond để bảo vệ **TPOT / ITL**.

Trong bộ lập lịch Continuous Batching ưu tiên Prefill (prefill-prioritizing), mỗi khi có một prompt dài `8,192` token mới đến và được đưa vào vòng lặp, GPU phải dành trọn vòng lặp đó để chạy xong toàn bộ khối Prefill khổng lồ trước khi bất kỳ người dùng Decode nào nhận được token tiếp theo!

### Ví dụ số tổng hợp kiểm chứng hiện tượng Generation Stall

Xét mô hình tổng hợp `70B` BF16 chạy trên **2×H100** (tổng đỉnh tính toán `2 × 989 = 1,978 TFLOPS`, giả sử đạt hiệu suất MFU thực tế `50%` tương đương **`989 TFLOPS` hiệu dụng**):
- Một prompt mới dài `8,192` token yêu cầu tổng số phép toán Prefill (ước lượng chuẩn $2 P S$ bỏ qua phần attention $O(S^2)$ nhỏ hơn ở 8K):
  $$\text{FLOPs}_{\text{prefill}} = 2 \times 70 \times 10^9 \times 8,192 = 1.147 \times 10^{15}\text{ FLOPs}$$
- Thời gian thực thi trọn khối Prefill nguyên khối (monolithic prefill):
  $$t_{\text{prefill}} = \frac{1.147 \times 10^{15}}{989 \times 10^{12}} \approx 1,159.6\text{ ms} \quad (\approx 1.16\text{ giây!})$$

**Hậu quả nghiêm trọng**: Mọi phiên chat đang stream mượt ở `25 ms/token` trên cùng GPU đồng loạt bị **đóng băng (generation stall) suốt `1.16 giây`**, phá vỡ hoàn toàn ngưỡng SLO `TPOT / ITL <= 50 ms`! Ngược lại, nếu bộ lập lịch cố ưu tiên Decode đến khi mọi phiên xong mới chạy Prefill, yêu cầu mới sẽ bị bỏ đói hàng chục giây làm sụp đổ SLO **TTFT**. Đặt chung Prefill và Decode nguyên khối trên cùng một vòng lặp tạo ra cuộc đánh đổi tổng bằng không (zero-sum trade-off) giữa TTFT và TPOT!

## 5. Chunked Prefill và Lập lịch Không Khựng (Sarathi-Serve)

**Sarathi-Serve** `[S196]` giải bài toán xung đột pha trên cùng một nhóm GPU bằng kỹ thuật **Chunked Prefill** kết hợp **Decode-Maximal Batching (Piggybacking)**:

### 5.1. Cơ chế cắt nhỏ Prefill và "quá giang" tính toán (Piggybacking Physics)

Thay vì thực thi toàn bộ `8,192` token trong một iteration duy nhất, bộ lập lịch đặt ra một **ngân sách token cố định mỗi vòng lặp (per-iteration token budget)** $C_{\text{budget}}$ (ví dụ `256` hoặc `512` token):
1. **Ưu tiên tuyệt đối Decode**: Đưa toàn bộ $B_{\text{decode}}$ token của các request đang decode vào batch trước (mỗi request đúng 1 token).
2. **Nhồi lát cắt Prefill vào phần ngân sách dư**: Cắt prompt đang chờ thành các lát nhỏ (chunks) kích thước $C_{\text{chunk}} = C_{\text{budget}} - B_{\text{decode}}$ và chạy chung trong chính vòng lặp Decode đó!

**Vì sao kỹ thuật Piggybacking lại gần như "miễn phí" về băng thông?**
- Ở pha Decode với $B_{\text{decode}} = 16$, các lớp Linear GEMM kích thước $8,192 \times 8,192$ phải đọc toàn bộ `140.0 GB` trọng số từ HBM nhưng chỉ đạt $\text{AI} = 15.94\text{ FLOPs/Byte}$ (`<< 295.2` Ridge Point) — **hơn 94% công suất Tensor Core đang ngồi chơi**!
- Khi ghép thêm một lát cắt Prefill $C_{\text{chunk}} = 256$ token vào cùng vòng lặp, tổng số token đi qua các lớp GEMM tăng từ `16` lên **`272` token**, đẩy Arithmetic Intensity từ `15.94` lên **`255.06 FLOPs/Byte`** (tiến sát điểm Ridge Point `295.2`!) trong khi **không tốn thêm một byte đọc trọng số nào từ HBM**! Các token Prefill tận dụng chính những chu kỳ Tensor Core vốn bị bỏ phí của bước Decode!

### 5.2. Ví dụ số tổng hợp: Kiểm soát Stall và Cái giá phải trả ở Ngữ cảnh Dài

Quay lại ví dụ prompt `8,192` token trên 2×H100 @ `989 TFLOPS` hiệu dụng:
- Cắt thành `16` lát cắt cỡ $C = 512$ token: thời gian tính toán mỗi lát cắt giảm từ `1,159.6 ms` xuống **`72.5 ms`**.
- Cắt thành `32` lát cắt cỡ $C = 256$ token: thời gian tính toán mỗi lát cắt chỉ còn **`36.2 ms`** — nằm gọn dưới ngưỡng SLO `ITL <= 50 ms`, giúp toàn bộ người dùng đang Decode **không bị khựng (stall-free)** `[S196]`!

**Đánh đổi cốt lõi — Chi phí đọc lặp lại KV-Cache ở ngữ cảnh dài**:
Chunked Prefill không hoàn toàn miễn phí ở tầng **Attention**! Khi một prompt dài $N_p$ bị chia làm $K = N_p / C$ lát cắt, lát cắt thứ $j \in \{1, \dots, K\}$ không chỉ chú ý tới $C$ token của chính nó mà còn phải **đọc lại từ HBM toàn bộ KV-cache của $(j - 1) C$ token từ các lát cắt trước đó**! Tổng lượng token KV bị đọc lặp lại trên HBM là:

$$\text{Repeated\_KV\_Reads} = \sum_{j=1}^{K} (j - 1) C = C \cdot \frac{K(K - 1)}{2} = \frac{N_p (K - 1)}{2} \quad \text{(token-reads)}$$

- Kiểm chứng số cho $N_p = 8,192, C = 512$ ($K = 16$): lượng đọc lặp lại là `8,192 × 15 / 2 = 61,440` lượt đọc token — gấp **`7.5x`** dung lượng KV của cả prompt! Trên mô hình 70B GQA (`327,680 B/token`), thao tác này phát sinh thêm **`20.13 GB` lưu lượng đọc HBM dư thừa**!
- Nếu $N_p = 65,536$ mà vẫn giữ lát cắt $C = 512$ ($K = 128$), hệ số đọc lặp vọt lên **`63.5x`**! Ở ngữ cảnh siêu dài, Chunked Prefill bắt đầu bị nghẽn băng thông đọc lặp KV, đồng thời làm kéo dài TTFT vì Prefill bị giãn mỏng ra quá nhiều vòng lặp Decode — đây là lý do dẫn tới bước tiến kiến trúc tiếp theo: **Tách pha vật lý (Disaggregation)**!

## 6. Tách pha Prefill–Decode (Disaggregated Serving — DistServe & Mooncake)

**DistServe** `[S197]` và **Mooncake** `[S198]` phá vỡ hoàn toàn sự ràng buộc giữa TTFT và TPOT bằng một quyết định kiến trúc dứt khoát: **không bao giờ chạy Prefill và Decode trên cùng một GPU tại cùng một thời điểm!**

### 6.1. Kiến trúc cụm P-Node và D-Node độc lập `[S197]`

Cụm GPU được phân tách vật lý thành hai bể (pools) chuyên biệt hóa cho đúng đặc tính Roofline của từng pha:

```text
                     ┌──────────────────────────┐
   Request ─────────▶│   Prefix-Aware Router    │
                     │   & Admission Control    │
                     └────────────┬─────────────┘
                                  │
                                  ▼
           ┌────────────────────────────────────────────┐
           │      PREFILL POOL (P-Nodes)                │
           │  • Tối ưu TTFT, Compute-saturated          │
           │  • TP nhỏ (giảm AllReduce), batch nhỏ      │
           └──────────────────────┬─────────────────────┘
                                  │  KV-Cache + First Token
                                  │  (NVLink / GPUDirect RDMA,
                                  │   layer-wise pipelined)
                                  ▼
           ┌────────────────────────────────────────────┐
           │      DECODE POOL (D-Nodes)                 │
           │  • Tối ưu TPOT/ITL, HBM-BW-saturated       │
           │  • TP/EP cao, Continuous Batch lớn,        │
           │    CUDA Graphs, không bị Prefill chen ngang│
           └──────────────────────┬─────────────────────┘
                                  │
                                  ▼
                         Streaming Output Tokens
```

Lợi ích kép của DistServe `[S197]`:
1. **Triệt tiêu 100% xung đột pha**: P-Node không bao giờ bị làm chậm bởi batch Decode và D-Node không bao giờ chịu *generation stall* do prompt dài chen ngang.
2. **Tối ưu độc lập chiến lược song song (Independent Parallelism Tuning)**:
   - **P-Node**: Khi prompt đủ dài đã bão hòa Tensor Core trên 1–2 GPU, tăng độ rộng Tensor Parallelism (TP) chỉ làm tăng chi phí giao tiếp AllReduce vô ích. P-Node ưu tiên **TP nhỏ kết hợp nhân bản nhiều bản sao (Data Parallelism)** để tối đa hóa thông lượng Prefill trên mỗi GPU.
   - **D-Node**: Bị giới hạn bởi dung lượng KV-cache và băng thông HBM, nên D-Node ưu tiên **TP lớn hơn (hoặc kết hợp Expert Parallelism cho MoE)** để cộng dồn băng thông HBM và dung lượng VRAM, gom batch lớn hơn giúp tối đa hóa Goodput dưới SLO TPOT chặt!

### 6.2. Vật lý truyền KV-Cache qua NVLink và GPUDirect RDMA

Câu hỏi quyết định tính khả thi của kiến trúc tách pha là: **chi phí truyền toàn bộ KV-cache từ HBM của P-Node sang HBM của D-Node có phá hỏng TTFT không?**

Hãy kiểm chứng bằng phép toán băng thông chính xác trên cấu hình tổng hợp **Llama-3-70B GQA** với prompt dài `4,096` token (dung lượng KV-cache đã kiểm toán tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]] là `1.25 GiB = 1,342,177,280 Bytes`):

| Kết nối truyền KV-Cache (P → D) | Băng thông hiệu dụng giả định | Thời gian truyền `1.25 GiB` KV | Đánh giá tác động lên TTFT |
|---|---:|---:|---|
| **1× InfiniBand 400 Gbps (lý tưởng)** | `50.0 GB/s` | **`26.84 ms`** | Rất nhỏ so với tổng thời gian Prefill hàng trăm ms |
| **1× InfiniBand 400 Gbps (80% goodput RDMA)** | `40.0 GB/s` | **`33.55 ms`** | Hoàn toàn khả thi cho TTFT SLO 200–500 ms |
| **8× InfiniBand 400 Gbps (sharded TP=8, lý tưởng)** | `400.0 GB/s` | **`3.36 ms`** | Gần như bằng 0 so với thời gian Prefill |
| **Intra-node NVLink 4 (1 chiều, lý tưởng)** | `450.0 GB/s` | **`2.98 ms`** | Hầu như không phát hiện được trên TTFT |

*(Ghi chú quan trọng cho mô hình MHA không dùng GQA: dung lượng KV ở `4,096` token tăng `8x` lên `10.00 GiB`, khiến thời gian truyền qua 1 NIC 400 Gbps phình lên ~`215–268 ms`! Đó là lý do GQA, MLA và lượng tử hóa KV FP8 là chất xúc tác cốt yếu giúp Disaggregation bùng nổ trên cụm thương mại).*

**Kỹ thuật Ẩn độ trễ bằng Đường ống theo Tầng (Layer-Wise Pipelined Transfer)**:
Thay vì đợi P-Node tính xong tất cả `80` lớp Transformer rồi mới gửi một cục `1.25 GiB` qua mạng (gây bùng phát lưu lượng burst và cộng thẳng `~33.55 ms` vào TTFT), động cơ truyền phát bất đồng bộ từng lớp: ngay khi P-Node tính xong KV của **Lớp $\ell$**, GPUDirect RDMA ([[80 - RDMA InfiniBand and RoCE Deep Dive]]) lập tức đẩy các KV block của Lớp $\ell$ sang HBM của D-Node **song song trong lúc GPU P-Node đang tính Lớp $\ell + 1$**! Nhờ chồng lấp truyền tải với tính toán (compute–communication overlap), độ trễ truyền KV gần như bị triệt tiêu hoàn toàn khỏi đường găng TTFT!

### 6.3. Tỷ lệ P:D (P:D Ratio) và Độ nhạy theo hình thái tải

Điểm yếu lớn nhất của cụm tách pha tĩnh là **lãng phí tài nguyên bị cô lập (stranded capacity)** khi tỷ lệ độ dài đầu vào/đầu ra thay đổi theo thời gian trong ngày:
- **Workload giàu đầu vào** (RAG, tóm tắt tài liệu, review mã nguồn lớn): Tỷ lệ Prefill áp đảo → cần tỷ lệ P:D cao (ví dụ 3:1 hoặc 4:1).
- **Workload giàu đầu ra** (Reasoning / Chain-of-Thought, viết mã dài, RL rollout): Tỷ lệ Decode áp đảo → cần tỷ lệ D:P cao (ví dụ 1:3 hoặc 1:4).
Các hệ thống sản xuất cấp cao giải quyết bằng **chuyển đổi vai trò P/D linh hoạt (elastic P/D reconfiguration)**: giữ sẵn bản sao trọng số trên mọi node để có thể chuyển một node từ vai trò P sang D (hoặc ngược lại) trong vài giây khi phân phối traffic dịch chuyển.

## 7. Kiến trúc KV-Cache-Centric Tiering, Prefix-Aware Routing và Admission Control

### 7.1. Mooncake (`[S198]`): Lấy Bể KV-Cache Phân tán làm trung tâm

**Mooncake** `[S198]` (nền tảng phục vụ mô hình Kimi) nâng tầm kiến trúc tách pha thêm một bậc: thay vì coi GPU compute là tâm điểm và KV-cache chỉ là bộ đệm tạm trên HBM, Mooncake coi **bể KV-Cache phân tán đa tầng** là tài nguyên hạng nhất của toàn cụm:
- **Phân tầng bộ nhớ đa cấp (Multi-Tier KV Offloading)**: Hầu hết các máy chủ 8×GPU đều sở hữu `1–2 TB` CPU Host DRAM và hàng chục TB ổ NVMe SSD thường xuyên bị bỏ trống! Mooncake gom toàn bộ tài nguyên CPU DRAM và NVMe nhàn rỗi trên các node cụm thành một **Distributed KV-Cache Pool** dùng chung:
  $$\text{GPU HBM (Nóng)} \;\xleftrightarrow{\text{PCIe / NVLink}}\; \text{Host CPU DRAM (Ấm)} \;\xleftrightarrow{\text{NVMe / Storage}}\; \text{NVMe SSD (Lạnh)}$$
- **Mooncake Transfer Engine**: Truyền các khối KV trực tiếp giữa HBM/DRAM của các node khác nhau bằng **GPUDirect RDMA / zero-copy RDMA** ([[80 - RDMA InfiniBand and RoCE Deep Dive]]) với tối ưu đa đường truyền (multi-NIC striping). Nhờ giữ được tiền tố nóng/ấm của hàng chục nghìn phiên hội thoại trên bể DRAM toàn cụm, tỷ lệ cache hit tăng vượt trội ngay cả khi dung lượng HBM có hạn.

### 7.2. Cân bằng tải nhận biết Tiền tố (Prefix-Aware Load Balancing)

Khi triển khai nhiều bản sao P-Node (hoặc cụm hợp nhất chạy RadixAttention tại [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]), thuật toán cân bằng tải cổ điển như **Round-Robin** hay **Least-Connections** trở thành kẻ thù của hiệu năng: gửi lượt hỏi 1 của User A vào Worker 1 rồi gửi lượt hỏi 2 vào Worker 2 buộc Worker 2 phải chạy lại Prefill từ đầu toàn bộ lịch sử hội thoại!

**Prefix-Aware Router** duy trì một cây tiền tố xấp xỉ toàn cục (hoặc bảng băm nhất quán theo khối tiền tố — prefix-aware consistent hashing) ánh xạ tiền tố tới các worker đang giữ KV ấm. Tuy nhiên, định tuyến thuần theo cache hit cao nhất dễ gây **điểm nóng (hotspotting)** khi hàng trăm request dùng chung cùng một System Prompt đổ dồn về 1 worker duy nhất! Giải pháp chuẩn sản xuất là **Bounded-Load Prefix Routing**: kết hợp điểm thưởng tỷ lệ khớp tiền tố với chi phí hàng đợi ước lượng trên từng worker; khi hàng đợi của worker giữ cache vượt ngưỡng, router tự động nhân bản tiền tố đó sang worker rảnh hơn.

### 7.3. Kiểm soát tiếp nhận và Từ chối sớm (Prediction-Based Early Rejection `[S198]`)

Một nguyên lý nền tảng của lý thuyết hàng đợi ([[243 - Performance Physics Queueing Theory and Mechanical Sympathy]]) là khi tốc độ đến $\lambda$ vượt quá tốc độ phục vụ tối đa $\mu$ ($\rho = \lambda / \mu > 1$), chiều dài hàng đợi phình vô hạn và **mọi request trong hàng đợi đều vượt quá ngưỡng SLO**.

Trong LLM Serving, hậu quả còn tồi tệ hơn máy chủ web thông thường: nếu một hệ thống quá tải vẫn cố chấp nhận một request dài `16,000` token rồi mất `3 giây` chạy Prefill, đến khi xong thì request đó **đã vi phạm TTFT SLO (client timeout hoặc trả về Goodput = 0)** — toàn bộ FLOPs Prefill vừa tiêu tốn trở thành công vô ích và làm chậm dây chuyền khiến hàng chục request phía sau cùng chết theo (**overload collapse**)!

Mooncake `[S198]` giải quyết bằng **Prediction-Based Early Rejection**:
1. Trước khi cho request đi vào hàng đợi Prefill, bộ điều phối toàn cục ước lượng **TTFT dự báo** dựa trên: tổng số token Prefill đang xếp hàng tại P-Node, độ dài phần hậu tố *không trúng* KV cache của request mới, và chi phí truyền KV sang D-Node.
2. Nếu $\widehat{\text{TTFT}} > \text{SLO}_{\text{TTFT}}$ (hoặc cụm D-Node không còn đủ ngân sách KV để bảo đảm TPOT), hệ thống **từ chối sớm ngay tại cửa vào** (hoặc chuyển hướng sang cụm tier thấp / trả lỗi `429 Too Many Requests` với retry-after) *trước khi tiêu tốn một FLOP Prefill nào*! Cơ chế này giữ cho **Goodput đi ngang ở mức đỉnh** dưới tải bão hòa thay vì sụp đổ về 0!

## 8. Ma trận So sánh và Các Chế độ Lỗi Thực tế (Decision Matrix & Failure Modes)

### 8.1. Khi nào chọn kiến trúc lập lịch nào?

| Chiến lược | Phù hợp nhất khi | Điểm yếu chí tử |
|---|---|---|
| **Static Batching** | Chạy offline batch có độ dài đồng đều hoặc mô hình cực nhỏ không cần tương tác. | Lãng phí `>60%` slot do straggler; TTFT head-of-line blocking nghiêm trọng. |
| **Continuous Batching thuần** (`[S195]`) | Prompt ngắn, phân phối độ dài đồng đều, ít biến động chiều dài đầu vào. | Generation stall nặng khi prompt dài chen vào batch Decode. |
| **Chunked Prefill** (`[S196]`) | Triển khai cụm nhỏ đến trung bình (1–2 node), không có mạng RDMA tốc độ cao, tải hỗn hợp prompt ngắn–trung bình (≤ 8K–16K). | Chi phí đọc lặp KV bậc hai theo số chunk $K$ ở ngữ cảnh rất dài; không tách được cấu hình TP riêng cho P và D. |
| **Disaggregated P/D + KV Tiering** (`[S197][S198]`) | Cụm sản xuất quy mô lớn có InfiniBand/RoCEv2 400G+ hoặc NVLink đa GPU, ngữ cảnh dài (32K–128K+), SLO TTFT và TPOT đồng thời rất chặt. | Phức tạp vận hành cao; cần điều chỉnh tỷ lệ P:D động; phụ thuộc độ ổn định của mạng RDMA. |

### 8.2. Các chế độ lỗi thực tế cần kiểm tra trên Production

1. **Nghẽn mạng RDMA và bão PFC Pause (RoCEv2)**: Truyền hàng loạt KV-cache kích thước hàng GB đồng thời từ nhiều P-Node về một D-Node có thể gây *incast congestion* trên switch, kích hoạt bão Priority Flow Control ([[80 - RDMA InfiniBand and RoCE Deep Dive]]) làm tắc nghẽn luôn cả lưu lượng NCCL AllReduce nếu không cô lập traffic class hoặc rate-limit KV transfer!
2. **Rò rỉ đặt chỗ KV (Orphaned P→D Reservations)**: Nếu D-Node đã đặt trước các Physical KV Blocks chờ nhận truyền tải từ P-Node nhưng client ngắt kết nối đột ngột hoặc P-Node gặp lỗi giữa chừng, không có timeout + lease cleanup rõ ràng sẽ gây rò rỉ HBM chậm dẫn tới OOM sau vài giờ chạy.
3. **Nút thắt bộ lập lịch CPU (CPU Scheduler Overhead)**: Khi vòng lặp GPU Decode chỉ mất `10–15 ms` (nhờ CUDA Graphs và TP cao), một bộ lập lịch viết bằng Python chạy tuần tự (cập nhật Block Table, đối khớp Radix Tree, gửi token detokenization, chuẩn bị metadata batch tiếp theo) có thể chiếm tới `3–5 ms` mỗi bước! Các động cơ hiện đại giải quyết bằng **Asynchronous / Zero-Overhead CPU Scheduling**: chạy vòng lập lịch CPU cho bước $t + 1$ **song song hoàn toàn** trong lúc GPU đang thực thi bước $t$ (chấp nhận trì hoãn phát hiện `<EOS>` đúng 1 bước nhỏ để GPU đạt 100% độ đầy đường ống!).
4. **Lệch tỷ lệ P:D gây đói cụm**: Nếu cụm chia cố định 50% P / 50% D nhưng lưu lượng buổi tối chuyển sang tác vụ Reasoning dài 8K output token, cụm D bão hòa 100% và kéo dài hàng đợi trong khi cụm P rảnh tới 80% — phải có cơ chế giám sát độ sâu hàng đợi riêng cho P và D cùng chính sách chuyển đổi vai trò tự động.

## 9. Thang năng lực L0–L4 cho bài học này

- **L0**: Tính được mức lãng phí slot của Static Batching; giải thích được cách Continuous Batching `[S195]` thay đổi độ mịn lập lịch sang mức từng token và vì sao Prefill dài làm khựng các phiên Decode đang chạy.
- **L1**: Giải thích cơ chế Selective Batching (làm phẳng `[sum(S_i), D]` cho Linear/FFN vs chạy Attention theo chuỗi) và nguyên lý ngân sách token cố định của Chunked Prefill `[S196]`.
- **L2**: Tính toán được độ trễ generation stall của Prefill nguyên khối, chứng minh lợi ích Piggybacking trên Roofline và tính chính xác chi phí đọc lặp KV $\frac{N_p(K-1)}{2}$ khi tăng số lát cắt chunk.
- **L3**: Thiết kế luồng dữ liệu Disaggregated P/D (`[S197][S198]`), tính chính xác thời gian truyền KV-cache qua 400 Gbps RDMA/NVLink và giải thích kỹ thuật chồng lấp truyền KV theo từng lớp (layer-wise pipelined transfer) cùng định tuyến Bounded-Load Prefix-Aware.
- **L4**: Xây dựng kiến trúc Serving toàn cụm tích hợp phân tầng KV HBM–DRAM–NVMe (`[S198]`), kiểm soát tiếp nhận Prediction-Based Early Rejection chống sụp đổ Goodput dưới tải đột biến, lập lịch CPU bất đồng bộ và co giãn động tỷ lệ P:D theo hình thái traffic.

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tham khảo kết hợp sơ đồ Gantt Static vs Continuous Batching.*

```mermaid
flowchart LR
    In["Incoming Prompts"] --> Adm["Prefix-Aware Router & Admission"]
    Adm --> P["Prefill Pool (TTFT Optimized)"]
    P -->|"KV Transfer (NVLink/RDMA)"| D["Decode Pool (TPOT Optimized)"]
    D --> Sched["Continuous Batching / Chunked Prefill"]
```

![Hình tham khảo kết hợp sơ đồ Gantt Static vs Continuous Batching.](../assets/figures/18_gpu_roofline_and_kv_memory.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`serving-batching`)](../docs/visual-lab/index.html#sim=serving-batching)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 10. Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Trong Selective Batching của Orca `[S195]`, tại sao các phép chiếu $W^Q, W^K, W^V, W^O$ và FFN có thể gộp chung vào một phép nhân ma trận dày đặc `[sum(S_i), D]` cho cả token Prefill lẫn token Decode, trong khi lớp Attention lại không thể gộp trực tiếp theo cùng cách?
2. Một prompt dài `16,384` token trên mô hình lớp 70B GQA (`327,680 B/token`) được chạy bằng Chunked Prefill với kích thước lát cắt `C = 512` token. Hỏi cần bao nhiêu chunk $K$ và tổng dung lượng KV-cache bị đọc lặp lại dư thừa trên HBM là bao nhiêu gigabyte? Con số này giải thích điều gì về giới hạn của Chunked Prefill `[S196]` ở ngữ cảnh dài?
3. Giả sử một hệ thống tách pha DistServe `[S197]` truyền KV-cache cho prompt `4,096` token của mô hình 70B GQA (`1.25 GiB`) qua mạng RoCEv2 `400 Gbps` đạt `80%` hiệu suất hữu ích (`40 GB/s`). Nếu chuyển kiến trúc mô hình sang **MHA** (`10.00 GiB`) hoặc **MLA** (`270.00 MiB`), thời gian truyền KV sẽ thay đổi như thế nào và tác động ra sao tới quyết định chọn giữa Chunked Prefill và Disaggregation?
4. Tại sao dưới điều kiện lưu lượng đến vượt công suất cụm ($\rho > 1$), chính sách "chấp nhận mọi request vào hàng đợi FIFO" lại làm **Goodput thực tế sụp giảm mạnh hơn** so với chính sách Prediction-Based Early Rejection của Mooncake `[S198]`?

## 11. Từ khóa tra cứu (Search Keywords)

- `Orca continuous batching iteration-level scheduling selective batching LLM`
- `Prefill decode interference generation stall TTFT TPOT conflict`
- `Sarathi-Serve chunked prefill stall-free scheduling piggybacking repeated KV reads`
- `DistServe disaggregated prefill decode serving independent parallelism Goodput`
- `Mooncake KVCache-centric architecture RDMA transfer engine multi-tier DRAM NVMe`
- `Prefix-aware load balancing bounded-load routing prediction-based early rejection`

**Liên kết tiếp theo**: Nâng thông lượng Decode vượt ngưỡng băng thông HBM bằng lượng tử hóa và Speculative Decoding tại [[234 - Quantization Speculative Decoding and Constrained Generation]], mở rộng sang song song phân tán và MoE tại [[235 - Distributed Parallelism MoE Serving and Production Engines]] và ứng dụng trực tiếp vào vòng lặp rollout của hệ thống RL tại [[236 - Post-Training RL Systems Architecture and Compute Economics]].
