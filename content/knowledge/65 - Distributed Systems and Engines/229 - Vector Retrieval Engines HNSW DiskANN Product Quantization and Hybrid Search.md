---
title: 229 - Vector Retrieval Engines HNSW DiskANN Product Quantization and Hybrid Search
tags: [distributed-systems, vector-search, ann, hnsw, diskann, product-quantization, rabitq, hybrid-search]
aliases: ["Vector Retrieval Engines", "HNSW DiskANN Product Quantization and Hybrid Search"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Động cơ Truy xuất Vector: HNSW, DiskANN, Product Quantization và Hybrid Search

## 1. Tiên quyết, phạm vi và vật lý không gian nhiều chiều (L0–L4)

Bài học này hoàn thiện trục **Distributed Systems and Engines** cho bài toán truy xuất tương đồng trong không gian nhiều chiều (**Approximate Nearest Neighbor Search — ANNS**): nền tảng cốt lõi phía sau RAG, bộ nhớ agent, tìm kiếm đa phương thức và đề xuất quy mô tỷ vector. Người học nên nắm đại số tuyến tính và tích vô hướng tại [[202 - Linear Algebra and Matrix Calculus for Quant and AI]], cấu trúc lưu trữ bền vững tại [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]], động cơ phân tích cột tại [[228 - OLAP Query Engines Columnar Storage Vectorized Execution and Lakehouse Formats]] và kiến trúc hệ thống agentic tại [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]]. Toàn bộ nguồn gốc sơ cấp được đối chiếu tại [[140 - Verified Source Register]].

**Tại sao chỉ mục B-Tree và KD-Tree sụp đổ ở số chiều lớn?**
1. **Lời nguyền số chiều (Curse of Dimensionality / Distance Concentration):** Trong không gian $d \in [768, 3072]$ (embedding LLM phổ biến), thể tích tập trung ở vỏ siêu cầu và tỉ số khoảng cách xa nhất/gần nhất tiến về `1`; các cấu trúc chia không gian trục tọa độ (KD-Tree, R-Tree) phải duyệt gần như toàn bộ `100%` số lá, thoái hóa về quét toàn phần $\mathcal{O}(N d)$.
2. **Độ đo khoảng cách:**
   - **Euclidean ($L_2$):** $\|q - x\|_2^2 = \|q\|_2^2 + \|x\|_2^2 - 2\langle q, x\rangle$.
   - **Cosine Similarity:** $\cos(q, x) = \frac{\langle q, x\rangle}{\|q\|_2 \|x\|_2}$ — khi toàn bộ vector đã chuẩn hóa đơn vị ($\|q\|_2 = \|x\|_2 = 1$), cực đại hóa Cosine tương đương hoàn toàn với cực tiểu hóa $L_2^2 = 2 - 2\langle q, x\rangle$ và cực đại hóa tích vô hướng.
   - **Maximum Inner Product Search (MIPS):** $\arg\max_x \langle q, x\rangle$ không phải metric (vi phạm bất đẳng thức tam giác và có thể $\langle x, x\rangle < \langle x, y\rangle$), nên đòi hỏi cẩn thận khi dùng bất đẳng thức tam giác để cắt tỉa.
3. **Bức tường băng thông bộ nhớ (Memory-Bandwidth Wall):** Quét chính xác (Exact Brute-Force Flat Scan) trên $N = 10^7$ vector `1536` chiều FP32 buộc đọc `61.44 GB` dữ liệu từ DRAM cho **mỗi một truy vấn** `[S235]`. Do đó mọi động cơ vector thực tế đều giao dịch **4 trục đánh đổi**: `Recall@k`, `QPS / Tail Latency`, `RAM & Disk Footprint`, và `Index Build / Mutation Cost` `[S235]`.

---

## 2. Phân vùng Không gian và Lượng tử hóa Vector (IVF, PQ, SQ, RaBitQ)

### 2.1 Inverted File Index (IVF)

IVF phân cụm không gian thành $n_{\text{list}}$ ô Voronoi bằng k-means (điển hình $n_{\text{list}} \approx 4\sqrt{N}$ đến $16\sqrt{N}$). Khi truy vấn, hệ thống chỉ tìm `nprobe` tâm cụm gần truy vấn $q$ nhất và quét các danh sách ngược (posting lists) tương ứng `[S235]`.
- **Điểm mạnh:** Lưu trữ rất gọn, cập nhật/xóa đơn giản hơn đồ thị, thân thiện với quét SIMD tuần tự và GPU `[S233]`.
- **Điểm yếu:** Khi phân bố dữ liệu lệch (hubness / skew), một vài danh sách ngược dài gấp hàng chục lần trung bình làm tăng đuôi độ trễ `p99`; đòi hỏi `nprobe` lớn ở miền Recall cao (`> 0.95`).

### 2.2 Product Quantization (PQ) và Asymmetric Distance Computation (ADC)

Để đưa tỷ vector vào RAM mà vẫn tính khoảng cách cực nhanh `[S233]`, `[S235]`, **Product Quantization** cắt mỗi vector $x \in \mathbb{R}^d$ thành $M$ phân đoạn trực giao $x = [x^{(1)}, \dots, x^{(M)}]$ mỗi đoạn có chiều $d_s = d / M$:
1. Trong mỗi không gian con $m \in \{1, \dots, M\}$, chạy k-means tìm $k^* = 2^b$ tâm cụm (chuẩn phổ biến $b = 8 \Rightarrow 256$ tâm cụm/phân đoạn).
2. Mỗi vector $x$ chỉ cần lưu $M$ chỉ số byte `uint8` $\Rightarrow$ tổng dung lượng chỉ còn **`M` bytes/vector** (cộng bảng mã codebook nhỏ dùng chung).
3. **Asymmetric Distance Computation (ADC):** Truy vấn $q$ **không** bị lượng tử hóa (giữ nguyên độ chính xác gốc). Trước khi quét dữ liệu, động cơ tính sẵn một bảng tra cứu (Lookup Table — LUT) kích thước $M \times 256$:
   $$T[m, c] = \left\| q^{(m)} - \mu_c^{(m)} \right\|_2^2$$
   Sau đó, khoảng cách bình phương xấp xỉ từ $q$ tới mỗi vector nén $x$ rút gọn từ $d$ phép nhân-cộng xuống chỉ còn **$M$ phép tra bảng và cộng** (tăng tốc thêm bằng lệnh SIMD `pshufb` / 4-bit FastScan `[S235]`):
   $$\hat{d}(q, x)^2 = \sum_{m=1}^{M} T\!\left[m,\; \text{code}_m(x)\right]$$

### 2.3 Scalar Quantization (SQ8), Binary Quantization (BQ) và RaBitQ

- **Scalar Quantization (SQ8 / FP16):** Nén từng chiều độc lập về `int8` (`4×` nhỏ hơn FP32) — giữ Recall rất cao với chi phí huấn luyện gần như bằng 0 nhưng tỉ lệ nén thấp hơn PQ.
- **Binary Quantization (BQ) + Rescoring:** Chỉ giữ bit dấu mỗi chiều (`32×` nhỏ hơn FP32), tính khoảng cách bằng `XOR + POPCNT` siêu nhanh, rồi lấy top-$k_{\text{oversample}}$ (ví dụ `10×` số kết quả cần) đọc lại vector gốc để xếp hạng lại (rerank). Nhược điểm: BQ ngây thơ mất mạnh thông tin độ dài và tương quan giữa các chiều.
- **RaBitQ `[S238]`:** Chỉ ra rằng PQ truyền thống **không có cận sai số lý thuyết** và có thể thất bại nặng trên một số tập dữ liệu thực. RaBitQ áp dụng phép xoay trực giao ngẫu nhiên lên vector đã chuẩn hóa để nén vector $D$ chiều xuống chuỗi $D$ bit đi kèm **cận sai số lý thuyết chặt** và hỗ trợ ước lượng khoảng cách chính xác bằng phép toán bit/SIMD `[S238]`.

---

## 3. Chỉ mục Đồ thị: HNSW và DiskANN (Vamana)

### 3.1 HNSW (Hierarchical Navigable Small World)

**HNSW** (Malkov & Yashunin `[S232]`) là tiêu chuẩn vàng cho tìm kiếm in-memory Recall cao (`> 95%` ở độ trễ cỡ vài ms). Ý tưởng cốt lõi tương đồng với **Skip List** trong không gian nhiều chiều:
1. **Phân tầng xác suất suy giảm hàm mũ:** Khi chèn vector mới, tầng tối đa của nó được lấy mẫu ngẫu nhiên theo phân phối hình học/mũ:
   $$\ell = \left\lfloor -\ln(\text{uniform}(0, 1)) \cdot m_L \right\rfloor, \qquad m_L = \frac{1}{\ln(M)}$$
   Tầng trên cùng cực thưa chứa các liên kết nhảy xa (long-range highways); tầng `0` chứa toàn bộ $N$ điểm với tối đa $M_{\max 0} = 2 M$ liên kết mỗi nút `[S232]`.
2. **Tìm kiếm hai giai đoạn:**
   - Từ `entry_point` ở tầng cao nhất xuống tầng `1`: chạy **greedy search** (`ef = 1`) di chuyển về nút gần $q$ nhất để hạ cánh nhanh vào vùng lân cận với chi phí tiệm cận $\mathcal{O}(\log N)$.
   - Tại tầng `0`: chạy **beam search** với hàng đợi ứng viên kích thước `efSearch` để mở rộng vùng dò tìm và kiểm soát trực tiếp đường cong Recall vs Latency.
3. **Heuristic chọn láng giềng đa dạng góc (RNG Heuristic):** Thay vì nối thẳng tới $M$ điểm gần nhất (dễ tạo các cụm cô lập không có cầu nối giữa các cụm), HNSW ưu tiên giữ láng giềng mới $e$ chỉ khi $e$ gần nút nguồn hơn khoảng cách tới các láng giềng đã chọn trước — tạo ra các cạnh cầu nối xuyên cụm giúp tăng mạnh Recall trên dữ liệu phân cụm `[S232]`.

**Điểm yếu chí tử của HNSW:**
- **Tiêu thụ RAM khổng lồ:** Toàn bộ vector gốc (nếu không lượng tử hóa) cộng danh sách kề 2 chiều đều nằm trên RAM; truy cập ngẫu nhiên qua từng bước nhảy (pointer chasing) gây liên tục DRAM cache misses.
- **Suy thoái khi xóa/cập nhật (Tombstones):** Xóa nút trong HNSW không thể cắt dây đơn giản vì sẽ làm gãy tính liên thông đồ thị; hệ thống phải gắn cờ **tombstone** (ẩn nút khỏi kết quả nhưng vẫn phải đi xuyên qua nó khi duyệt) cho đến khi tái xây dựng phân đoạn (segment compaction).

### 3.2 DiskANN và Đồ thị Vamana trên SSD

Để phá vỡ trần RAM của HNSW, **DiskANN** (Subramanya et al. `[S234]`) thiết kế kiến trúc đồng tối ưu giữa **RAM nhỏ + NVMe SSD**, cho phép phục vụ **1 tỷ vector trên 1 máy chủ với đúng 64GB RAM và ổ SSD** với độ trễ trung bình `< 3ms` và `95%+ 1-recall@1` trên SIFT1B `[S234]`:
1. **Đồ thị phẳng Vamana với cắt tỉa $\alpha$-RNG ($\alpha > 1$, ví dụ $\alpha = 1.2$):** Thay vì đa tầng như HNSW, Vamana xây một đồ thị đơn tầng đường kính nhỏ chứa nhiều cạnh nhảy xa giúp giảm số bước nhảy (hops) xuống tối thiểu — trực tiếp giảm số lượt đọc SSD ngẫu nhiên.
2. **Bố cục tách tầng RAM–SSD:**
   - **Trong RAM:** Chỉ giữ các mã nén **PQ** cực gọn (ví dụ `64 B/vector`) để dẫn đường định tuyến nhanh mà không đụng đĩa.
   - **Trên NVMe SSD (căn chỉnh trang `4 KiB`):** Lưu **đồng vị trí (co-located)** vector đầy đủ độ chính xác cùng danh sách kề `R` láng giềng của nút đó trên cùng `1` trang đĩa (hoặc `2` trang `4 KiB` liền kề với embedding chiều cao như `1536`-dim FP32 chiếm `6 KiB`)! Một lệnh đọc đĩa đơn lẻ lấy về đồng thời cả vector chính xác (để rerank) lẫn toàn bộ láng giềng bước tiếp theo.
3. **Beam Search bất đồng bộ (`beamwidth W`):** Gửi song song `W` yêu cầu đọc NVMe bất đồng bộ (qua `io_uring` / Linux AIO) ở mỗi bước lặp để che giấu độ trễ I/O ngẫu nhiên của SSD.

### 3.3 Ví dụ tính toán tổng hợp: RAM Footprint của Flat FP32 vs PQ vs HNSW vs DiskANN

*Ví dụ tổng hợp (synthetic memory accounting)*: Xét tập dữ liệu $N = 10,000,000$ (`10M`) embedding $d = 1536$ chiều ở định dạng `FP32` (`4` byte/chiều, hệ thập phân $1\text{ GB} = 10^9\text{ B}$):

- **Raw FP32 vectors:** $10^7 \times 1536 \times 4\text{ B} = 61.44\text{ GB}$.
- **Product Quantization ($M = 64$ phân đoạn, $b = 8$ bit $\Rightarrow 256$ tâm cụm/phân đoạn):**
  - Mã nén PQ: $10^7 \times 64\text{ B} = 0.64\text{ GB}$ (**nén `96.0×`** so với FP32).
  - Codebook dùng chung ($64 \times 256 \times 24 \times 4\text{ B}$): chỉ `1.573 MB`.
- **HNSW In-Memory ($M = 16$, ID 4-byte `uint32`):**
  - Tầng `0`: tối đa $2 M \times 4 = 128\text{ B/node}$.
  - Kỳ vọng liên kết các tầng trên $\sum_{\ell=1}^{\infty} (1/M)^{\ell} \cdot (M \cdot 4) = \frac{M \cdot 4}{M - 1} = \frac{64}{15} = 4.2667\text{ B/node}$.
  - Tổng danh sách kề HNSW: $132.2667\text{ B/node} \Rightarrow 1.3227\text{ GB}$ cho `10M` nút.
  - Tổng RAM cho HNSW + FP32 đầy đủ: $61.44 + 1.3227 = 62.7627\text{ GB}$ (chưa tính overhead cấp phát/header).
- **So sánh RAM với DiskANN (chỉ giữ mã PQ `0.64 GB` trong RAM, đồ thị Vamana + FP32 đặt trên NVMe):** giảm tới **`98.07×`** lượng RAM (`62.7627 / 0.64`), đánh đổi bằng vài lượt đọc NVMe bất đồng bộ (~`1`–`3 ms`).

---

## 4. Tìm kiếm Có Lọc (Filtered Search) và Hybrid Search (Dense + Sparse)

### 4.1 Ba chế độ Filtered Vector Search và ACORN

Trong ứng dụng thật (RAG đa người thuê `tenant_id = X`, lọc ngày `published_at >= 2026-01-01`, quyền ACL), kết hợp bộ lọc có cấu trúc với ANN là nguồn lỗi phổ biến nhất:

| Chiến lược | Cơ chế | Điểm sụp đổ (Failure Mode) |
| :--- | :--- | :--- |
| **Post-filtering** | Chạy HNSW lấy top-$k'$ vector rồi lọc theo điều kiện SQL/metadata | Nếu selectivity chỉ `1%`, lấy `k' = 100` chỉ còn trung bình `1` kết quả (starvation); nâng `k'` lên `10,000` phá vỡ hoàn toàn độ trễ |
| **Pre-filtering** | Lọc lấy bitmap các ID hợp lệ trước, sau đó quét brute-force trên tập khớp | Hiệu quả tuyệt vời khi selectivity rất thấp (`< 1%`), nhưng chậm thảm hại khi selectivity trung bình (`10%`–`50%`) trên tập hàng chục triệu điểm |
| **Single-Stage / Predicate Subgraph Traversal (ACORN `[S236]`)** | Kiểm tra bitmask điều kiện **ngay bên trong** vòng lặp duyệt đồ thị; mở rộng bước nhảy 2-hop qua các nút không thỏa điều kiện để tránh bị kẹt trong cụm đứt gãy `[S236]` | Cần mở rộng bậc đồ thị khi xây chỉ mục (tăng RAM và thời gian build), đòi hỏi bộ tối ưu chi phí chuyển tự động giữa Pre-filter brute-force và Graph traversal theo selectivity |

### 4.2 Hybrid Search: Dense Embeddings + Sparse (BM25/SPLADE) và Reciprocal Rank Fusion (RRF)

Dense embeddings giỏi ngữ nghĩa đồng nghĩa nhưng hay trượt khi tìm **mã định danh chính xác** (`S237`, `ERR_NVFP4_OOM`, mã chứng khoán, tên hàm). Ngược lại, **BM25** (inverted index từ khóa) bắt chính xác từ khóa hiếm nhưng mù ngữ nghĩa. Do điểm Cosine (`[0, 1]`) và điểm BM25 (`[0, +\infty)`) có phân phối và thang đo không tương thích, hợp nhất hai danh sách cần chuẩn hóa hoặc dùng **Reciprocal Rank Fusion (RRF)** (Cormack et al. `[S237]`):

$$\text{RRF}(d) = \sum_{r \in \mathcal{R}} \frac{1}{k + r(d)}, \qquad k = 60$$

*Ví dụ tính toán tổng hợp (synthetic RRF calculation)* với $k = 60$ trên 2 kênh (Dense và BM25):
- **Tài liệu A** đứng hạng `1` ở Dense, hạng `10` ở BM25:
  $$\text{RRF}(A) = \frac{1}{60 + 1} + \frac{1}{60 + 10} = \frac{1}{61} + \frac{1}{70} = 0.016393 + 0.014286 = 0.030679$$
- **Tài liệu B** đứng hạng `2` ở Dense, hạng `2` ở BM25:
  $$\text{RRF}(B) = \frac{1}{60 + 2} + \frac{1}{60 + 2} = \frac{2}{62} = 0.032258$$
Kết quả: Tài liệu B (`0.032258`) vượt lên trên Tài liệu A (`0.030679`) vì đạt đồng thuận cao ở cả hai kênh truy xuất. Với các ứng dụng đòi hỏi độ chính xác tối đa, tập top-`100` từ Hybrid + RRF tiếp tục đi qua tầng **Cross-Encoder Reranker** trước khi nạp vào ngữ cảnh LLM.

---

## 5. Vận hành Sản xuất, Phân mảnh và Đánh giá Trung thực

1. **Streaming Ingestion kiểu LSM (Growing vs Sealed Segments):** Chèn từng vector vào một đồ thị HNSW khổng lồ gây nghẽn khóa và phân mảnh bộ nhớ; các vector database hiện đại (Milvus, Qdrant, LanceDB) ghi dữ liệu mới vào **growing segment** (quét flat nhỏ trong RAM + WAL bền vững) rồi định kỳ đóng gói bất biến (seal) và xây HNSW/IVF/Vamana ở tiến trình nền — hoàn toàn tương đồng kiến trúc `MemTable -> SSTable` tại [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]].
2. **Multi-Tenancy Isolation:** Đừng nhồi `10,000` khách hàng vào chung 1 đồ thị HNSW rồi lọc bằng `tenant_id` (làm đứt gãy tính liên thông đồ thị). Thay vào đó: tách phân vùng (partition/collection) riêng cho khách hàng lớn, hoặc nhóm khách hàng nhỏ kèm pre-filter trực tiếp.
3. **Đo Recall trung thực:** Luôn đo **Recall@k** so với exact brute-force ground truth trên **tập truy vấn đại diện ngoài mẫu** (không đo trên chính tập vector đã lập chỉ mục), báo cáo cả **p50 và p99 latency dưới tải đồng thời kèm bộ lọc** thay vì chỉ báo cáo QPS không lọc đơn luồng.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp bộ nhớ DRAM 10M×1536d giữa HNSW+FP32 và DiskANN (PQ, giảm 98.07×).*

```mermaid
flowchart LR
    Q["Query Vector + Filters"] --> D["Dense ANN (HNSW / DiskANN / ACORN)"]
    Q --> S["Sparse BM25 Inverted Index"]
    D --> RRF["Reciprocal Rank Fusion (k=60)"]
    S --> RRF
    RRF --> RR["Cross-Encoder Reranker"]
```

![Hình tổng hợp bộ nhớ DRAM 10M×1536d giữa HNSW+FP32 và DiskANN (PQ, giảm 98.07×).](../assets/figures/17_olap_io_and_vector_ram_footprint.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`vector-hnsw-rrf`)](../docs/visual-lab/index.html#sim=vector-hnsw-rrf)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 6. Tự kiểm tra người học (Learner Self-Checks)

1. Tại sao trong Product Quantization (ADC `[S233]`, `[S235]`), động cơ chỉ nén vector cơ sở dữ liệu mà giữ nguyên vector truy vấn $q$ không nén? Tính số phép toán cần thiết để quét `1,000,000` vector `1536` chiều bằng Flat FP32 so với PQ ($M = 64$, $b = 8$).
2. Giải thích vai trò của hai tham số `efConstruction` và `efSearch` cùng heuristic chọn láng giềng đa dạng góc (RNG heuristic) trong HNSW `[S232]`. Điều gì xảy ra với Recall khi xóa dần `40%` số nút bằng tombstone mà không rebuild?
3. Giải thích cơ chế vật lý giúp **DiskANN / Vamana** (`[S234]`) đạt độ trễ vài mili-giây trên ổ SSD mà không bị nghẽn bởi số lượt đọc ngẫu nhiên (random IOPS). Tại sao lưu đồng vị trí vector + danh sách kề trên cùng trang `4 KiB` lại mang tính quyết định?
4. Tại sao chiến lược **Post-filtering** trên HNSW bị sụp đổ ở selectivity `1%`, và **ACORN** (`[S236]`) giải quyết hiện tượng đứt gãy đồ thị con lọc như thế nào?
5. So sánh ưu/nhược điểm của **Reciprocal Rank Fusion (RRF, $k = 60$)** (`[S237]`) so với tổ hợp tuyến tính có trọng số điểm số thô giữa Dense Cosine và BM25. Khi nào RRF cho kết quả tệ?

---

## Từ khóa tra cứu (Search Keywords)

`"HNSW hierarchical navigable small world RNG heuristic"`, `"Product Quantization Asymmetric Distance Computation ADC Faiss"`, `"DiskANN Vamana SSD graph index alpha RNG pruning"`, `"RaBitQ randomized vector quantization error bound"`, `"filtered vector search ACORN predicate subgraph traversal"`, `"Reciprocal Rank Fusion RRF hybrid dense BM25 search"`, `"vector database LSM growing sealed segments tombstones"`.

## Điều hướng tiếp theo

- Quay về bản đồ nhánh: [[220 - Distributed Systems and Engines Hub]]
- Đọc cùng động cơ phân tích cột: [[228 - OLAP Query Engines Columnar Storage Vectorized Execution and Lakehouse Formats]]
- Nối sang kiến trúc Agentic RAG & Context Engineering: [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]]
- Kiểm tra nguồn gốc: [[140 - Verified Source Register]]
