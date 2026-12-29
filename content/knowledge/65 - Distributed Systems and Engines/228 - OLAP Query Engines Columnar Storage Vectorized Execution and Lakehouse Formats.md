---
title: 228 - OLAP Query Engines Columnar Storage Vectorized Execution and Lakehouse Formats
tags: [distributed-systems, olap, columnar, vectorized-execution, parquet, arrow, iceberg, delta-lake]
aliases: ["OLAP Query Engines", "Columnar Vectorized Execution and Lakehouse"]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Động cơ Truy vấn OLAP: Lưu trữ Cột, Thực thi Vector hóa và Định dạng Lakehouse

## 1. Tiên quyết, phạm vi và mô hình tư duy (L0–L4)

Bài học này mở rộng trục **Distributed Systems and Engines** sang lớp động cơ phân tích hiệu năng cao (**OLAP Query Engines**): từ vật lý phân cấp bộ nhớ đệm CPU, bố cục lưu trữ theo cột, mô hình thực thi vector hóa và biên dịch truy vấn LLVM, đến lập lịch đa nhân nhận biết NUMA và các bảng giao dịch ACID trên lưu trữ đối tượng đám mây (Lakehouse). Người học cần nắm nền tảng động cơ lưu trữ OLTP (`WAL`, `B-Tree`, `LSM-Tree`, `MVCC`) tại [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]], phân cấp bộ nhớ đệm và NUMA tại [[84 - NUMA Memory and Compiler Deep Dive]], nền tảng phân tích cột thực dụng tại [[48 - Columnar Analytics Polars and DuckDB]] và vật lý hiệu năng tại [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]]. Bản đồ toàn nhánh nằm ở [[220 - Distributed Systems and Engines Hub]] và danh mục nguồn kiểm chứng nằm ở [[140 - Verified Source Register]].

**Phân biệt căn bản OLTP vs OLAP từ vật lý phần cứng:**
- **OLTP (Online Transaction Processing)** đọc/ghi vài bản ghi (point lookup, range nhỏ) với yêu cầu độ trễ đơn truy vấn thấp và tính nhất quán giao dịch cao — bố cục **hướng hàng (row-major / NSM)** giữ trọn tất cả cột của 1 bản ghi trên cùng 1 trang đĩa/cacheline 64B.
- **OLAP (Online Analytical Processing)** quét hàng triệu đến hàng tỷ dòng nhưng thường chỉ chạm **2–5 cột trong bảng có 50–200 cột** để lọc, gom nhóm (aggregation) và nối bảng (hash join) `[S224]`. Nếu dùng row-store cho OLAP, CPU phải kéo toàn bộ các cột không dùng qua bus đĩa/NVMe và chiếm kín cacheline L1/L2 bằng dữ liệu rác.

---

## 2. Vật lý Lưu trữ Cột (Columnar Storage), Nén và Materialization

### 2.1 Bố cục DSM/PAX và Tối ưu Cacheline

Trong **Decomposition Storage Model (DSM)** và biến thể lai theo khối **PAX (Partition Attributes Across)** dùng trong Apache Parquet `[S228]`, bảng được chia ngang thành các **Row Group** (điển hình vài trăm nghìn đến vài triệu dòng), và bên trong mỗi Row Group, các giá trị của **cùng một cột** được lưu liên tiếp thành **Column Chunk** rồi chia thành các **Data Page**:

1. **Projection Pushdown (Đẩy phép chiếu xuống lưu trữ):** Nếu truy vấn chỉ cần `SELECT symbol, SUM(qty * price)` trên bảng 50 cột, động cơ chỉ đọc đúng 3 Column Chunk thay vì đọc 50 cột.
2. **Zone Maps / Min-Max Statistics & Row-Group Skipping:** Metadata lưu sẵn `(min, max, null_count)` ở mức Row Group và Data Page `[S228]`. Với điều kiện `WHERE trade_ts >= T1 AND trade_ts < T2`, mọi Row Group có `max < T1` hoặc `min >= T2` bị bỏ qua hoàn toàn mà không cần giải nén hay đọc dữ liệu trang.
3. **Nén hướng cột (Lightweight Columnar Encodings):** Dữ liệu cùng một cột có cùng kiểu và entropy cục bộ thấp hơn nhiều so với hỗn hợp nhiều kiểu trong một hàng:
   - **Dictionary Encoding:** Ánh xạ chuỗi lặp lại (ví dụ `symbol`, `venue`, `country`) sang mã nguyên `uint16`/`uint32` nhỏ gọn.
   - **Run-Length Encoding (RLE):** Lưu cặp `(value, run_length)` cho cột đã sắp xếp hoặc độ phân giải thấp.
   - **Bit-Packing & Frame-of-Reference (FOR) / Delta Encoding:** Trừ mốc `min` hoặc giá trị liền trước (`delta`) rồi chỉ dùng đúng $\lceil \log_2(\text{range} + 1) \rceil$ bit mỗi số nguyên.
   - **Operating Directly on Compressed Data:** Các động cơ hiện đại như Velox `[S225]` và DuckDB `[S224]` biểu diễn vector ở nhiều dạng mã hóa (`Flat`, `Dictionary`, `Constant`, `Sequence/RLE`) và đánh giá biểu thức/lọc trực tiếp trên từ điển thay vì giải nén toàn bộ ra mảng phẳng.

### 2.2 Early Materialization vs Late Materialization

- **Early Materialization:** Dựng lại ngay cấu trúc bản ghi (tuple) chứa tất cả cột cần thiết ở đầu đường ống lọc. Nhược điểm là lãng phí băng thông bộ nhớ cho những dòng sau đó bị loại bởi `WHERE`.
- **Late Materialization:** Chỉ đọc cột lọc trước, tạo ra một **Selection Vector** (mảng chỉ số các dòng thỏa mãn) hoặc **Validity Bitmap**, sau đó chỉ giải nén và truy xuất các cột còn lại tại đúng các vị trí vượt qua bộ lọc `[S225]`. Đánh đổi: khi độ chọn lọc (selectivity) cao (ví dụ `> 20%` dòng vượt qua bộ lọc), truy cập ngẫu nhiên theo selection vector trên cột nén RLE/dictionary có thể đắt hơn quét tuần tự.

### 2.3 Ví dụ tính toán tổng hợp: Giảm lưu lượng I/O nhờ Columnar + Zone Maps + Compression

*Ví dụ tổng hợp (synthetic numerical example)*: Xét một bảng lệnh/giao dịch gồm `100,000,000` dòng (`10^8`), có `20` cột trung bình `8` byte/cột (`160` byte/dòng). Truy vấn phân tích chỉ lọc theo một khoảng thời gian và tổng hợp trên `2` cột (`timestamp` INT64 và `amount` FLOAT64, tổng `16` byte/dòng). Giả sử bảng được sắp xếp theo thời gian nên Zone Maps loại bỏ được `85%` số Row Group (chỉ quét `15%`), và 2 cột mục tiêu đạt tỉ lệ nén cột trung bình `4×` (dùng hệ thập phân $1\text{ GB} = 10^9\text{ B}$):

- **Row-store không nén:** $10^8 \times 160\text{ B} = 16\text{ GB}$.
- **Projection 2 cột (chưa skip, chưa nén):** $10^8 \times 16\text{ B} = 1.6\text{ GB}$ (giảm `10×`).
- **Sau khi Zone Maps bỏ qua 85% Row Group (còn 15%):** $1.6 \times 0.15 = 0.240\text{ GB}$.
- **Sau khi áp dụng nén hướng cột 4×:** $0.240 / 4 = 0.060\text{ GB}$ (`60 MB`).
- **Tổng hệ số giảm lưu lượng I/O so với Row-store:** $16 / 0.060 = 266.67\times$.

---

## 3. Mô hình Thực thi: Volcano vs Vectorized vs LLVM Query Compilation

Khi dữ liệu nằm trong RAM hoặc đọc từ NVMe tốc độ nhiều GB/s, nút thắt chuyển từ đĩa sang **CPU cycles per tuple** (băng thông lệnh, dự đoán rẽ nhánh và cache L1/L2) `[S226]`.

| Kiến trúc thực thi | Đơn vị trao đổi giữa toán tử | Điểm mạnh cốt lõi | Chi phí & Chế độ thất bại (Failure Modes) | Đại diện tiêu biểu |
| :--- | :--- | :--- | :--- | :--- |
| **Volcano / Pull Iterator** | `1` tuple mỗi lần gọi `next()` | Dễ cài đặt, dễ ghép toán tử tùy ý, bộ nhớ trung gian rất nhỏ | Hàng triệu lệnh gọi hàm ảo (`virtual call`), phá hủy I-cache/D-cache, không dùng được SIMD, nhiều branch misprediction `[S226]` | PostgreSQL cổ điển, SQLite |
| **Vectorized Execution** | `1` vector cột kích thước cố định (`1024`–`2048` phần tử) | Khấu hao chi phí dispatch qua `2048` dòng; vòng lặp chặt kích hoạt SIMD (AVX2/AVX-512); cả lô dữ liệu nằm gọn trong L1/L2 cache; hỗ trợ Selection Vector `[S224]`, `[S225]` | Cần vật chất hóa vector trung gian giữa các toán tử (tốn băng thông L1/L2 hơn thanh ghi); tăng độ phức tạp khi xử lý chuỗi độ dài biến thiên hoặc lồng nhau | DuckDB `[S224]`, Velox `[S225]`, ClickHouse, Polars |
| **Data-Centric Code Generation (JIT / LLVM)** | `1` tuple giữ chặt trong **CPU registers** suốt cả pipeline | Loại bỏ gần như toàn bộ ghi/đọc bộ nhớ trung gian trong một pipeline (từ scan đến pipeline breaker như Hash Join build) bằng vòng lặp hợp nhất biên dịch LLVM `[S226]` | Độ trễ biên dịch (compile latency vài chục ms) làm chậm truy vấn cực ngắn; khó debug/profile; khó tận dụng SIMD tự động qua các nhánh lọc phức tạp nếu không kết hợp vector hóa | HyPer `[S226]`, Umbra, Spark Tungsten (một phần) |

### 3.1 Toán học kích thước lô (Vector Batch Sizing) cho L1/L2 Cache

*Ví dụ tổng hợp (synthetic cache-residency check)*: Trong động cơ vector hóa kiểu DuckDB `[S224]` với kích thước lô chuẩn `2048` dòng, một biểu thức tính toán chạm đồng thời `3` cột `8`-byte (`INT64`/`FLOAT64`) có dung lượng working set bằng:

$$2048 \times 3 \times 8 = 49152\text{ bytes} = 48.0\text{ KiB}$$

Mức `48.0 KiB` khớp sát dung lượng L1d cache phổ biến (`32`–`48 KiB`) và nằm gọn hoàn toàn trong L2 cache (`256`–`1024 KiB`) của mỗi nhân CPU, giúp toàn bộ chuỗi phép toán lọc–tính toán–cập nhật bảng băm đọc trực tiếp từ cache nhanh thay vì bị đẩy xuống DRAM. Nếu tăng kích thước lô lên `100,000` dòng (`2.4 MB`), từng cột trung gian tràn khỏi L2 cache và làm sụp đổ hiệu năng băng thông bộ nhớ.

### 3.2 Branchless Filtering & Selection Vectors

Với bộ lọc có selectivity ở vùng bất định `20%`–`80%`, câu lệnh `if (col[i] > threshold)` khiến bộ dự đoán nhánh (branch predictor) của CPU đoán sai gần `50%`, trả phạt `15`–`20` chu kỳ pipeline flush mỗi dòng. Động cơ vector hóa khắc phục bằng **lọc không rẽ nhánh (branchless selection)**:

```text
out_idx = 0
for i in 0..N:
    sel[out_idx] = i
    out_idx += (col[i] > threshold)   // convert 0/1 predicate to index increment without branching
```

---

## 4. Song song hóa Đa nhân: Morsel-Driven Parallelism và Hash Join

### 4.1 Morsel-Driven Parallelism và Nhận biết NUMA

Cách tiếp cận cổ điển ("plan-driven" hoặc Volcano `Exchange` operator) đóng cứng số phân vùng song song ngay trong kế hoạch truy vấn; khi dữ liệu bị lệch (skew) hoặc một lõi CPU chạy chậm hơn, toàn bộ truy vấn bị chặn bởi straggler và phát sinh chi phí context switch `[S227]`.

**Morsel-Driven Parallelism** (Leis et al. `[S227]`) tách hoàn toàn kế hoạch logic khỏi lập lịch đa luồng:
1. Dữ liệu đầu vào của mỗi pipeline được cắt thành các mảnh nhỏ cố định gọi là **morsel** (điển hình `10,000`–`100,000` dòng).
2. Một bộ điều phối (dispatcher) cố định đúng `1` worker thread trên mỗi lõi vật lý (tránh oversubscription) và giao các morsel nằm trên **cùng nút NUMA cục bộ** với lõi đó `[S227]`.
3. Mỗi luồng tự chạy trọn vẹn toàn bộ đường ống toán tử từ nguồn đến **pipeline breaker** (ví dụ bước build Hash Table hoặc Sort) mà không cần trao đổi tuple qua hàng đợi liên luồng.
4. Khi một luồng hết morsel cục bộ, nó mới đánh cắp việc (**work-stealing**) từ nút NUMA khác — tự động cân bằng tải động mà vẫn giữ phần lớn truy cập bộ nhớ cục bộ.

### 4.2 Parallel Hash Join và Sideways Information Passing (SIP)

Hash Join là toán tử nặng nhất trong OLAP, gồm 2 pha phân tách bởi pipeline breaker:
- **Build Phase:** Quét bảng nhỏ hơn (build side) và chèn vào bảng băm song song (dùng khóa phân vùng radix-partitioning hoặc bảng băm lock-free dùng CAS trên chuỗi nối / open addressing).
- **Probe Phase:** Quét từng morsel của bảng lớn (probe side) để dò khớp. Để tránh bỏ lỡ cache L3 khi bảng băm lớn hơn LLC, các động cơ dùng **Radix Partitioning** (chia khóa băm thành $2^k$ phân vùng khớp L2/L3 cache) hoặc chèn **Bloom Filter / Min-Max Filter đẩy ngược từ Build sang Probe Scan (Sideways Information Passing — SIP)** nhằm loại sớm các dòng probe không bao giờ khớp trước khi vào bảng băm.

---

## 5. Bộ tối ưu hóa Truy vấn (Query Optimizer) và Các Bẫy Ước lượng

1. **Logical vs Physical Optimization (Cascades / Volcano Framework):** Biến đổi cây đại số quan hệ bằng luật tương đương (predicate pushdown, join reordering, decorrelation của subquery) và tìm kế hoạch vật lý chi phí thấp nhất (hash join vs merge join, broadcast vs shuffle).
2. **Join Ordering & Bushy Trees:** Với $n$ bảng, số cây nối tăng theo giai thừa; thuật toán quy hoạch động như `DPccp` chỉ duyệt các cặp tập con liên thông trong đồ thị nối để chọn thứ tự tối ưu (gồm cả cây rậm *bushy trees* giúp song song hóa nhiều build phase).
3. **Thất bại lớn nhất của Optimizer — Cardinality Estimation Error:** Hầu hết bộ tối ưu giả định **độc lập giữa các thuộc tính (independence assumption)**:
   $$P(A \land B) \approx P(A) \cdot P(B)$$
   Khi `city = 'Hanoi'` và `country = 'VN'` tương quan gần như tuyệt đối, giả định độc lập làm ước lượng số dòng đầu ra nhỏ hơn thực tế hàng trăm đến hàng nghìn lần — khiến optimizer chọn sai bảng build (đưa bảng 100 triệu dòng vào làm build side của Hash Join gây OOM) hoặc chọn Nested Loop Join thay vì Hash Join! Khắc phục bằng thống kê đa cột (multi-column histograms / sketches HyperLogLog) và **Adaptive Query Execution (AQE)** điều chỉnh kế hoạch giữa chừng dựa trên số dòng đo thực ở pipeline breaker.

---

## 6. Định dạng Mở và Kiến trúc Lakehouse: Parquet, Arrow, Iceberg và Delta Lake

### 6.1 Apache Parquet (Lưu trữ Đĩa/Object Store) vs Apache Arrow (Bộ nhớ Zero-Copy)

Hai chuẩn mở này bổ trợ trực tiếp cho nhau thay vì thay thế nhau:
- **Apache Parquet `[S228]`** là định dạng **lưu trữ bền vững trên đĩa / S3**: tối ưu dung lượng nén và khả năng bỏ qua dữ liệu (Row Groups, Column Chunks, Data Pages, Footer Metadata viết ở cuối tệp để hỗ trợ ghi một lượt và đọc chọn lọc theo cột; hỗ trợ dữ liệu lồng nhau bằng mã hóa Dremel repetition/definition levels).
- **Apache Arrow `[S229]`** là định dạng **cột trong bộ nhớ (in-memory) độc lập ngôn ngữ**: dùng buffer liên tiếp căn chỉnh SIMD, Validity Bitmap riêng cho giá trị `NULL`, metadata chuẩn Flatbuffers, có thể di chuyển/chia sẻ giữa Python, Rust, C++, Java hay qua IPC/Arrow Flight ở chế độ **zero-copy không cần pointer swizzling** `[S229]`.

### 6.2 Lakehouse Table Formats: Apache Iceberg và Delta Lake

Lưu trực tiếp hàng triệu tệp Parquet trên Amazon S3/GCS gặp ba vấn đề kinh điển: (1) S3 không có giao dịch đa tệp (multi-file ACID) nên ghi dở dang tạo ra trạng thái bán phần; (2) thao tác `LIST` thư mục trên hàng triệu đối tượng rất chậm và đắt; (3) không thể đọc snapshot nhất quán (Snapshot Isolation) khi có tiến trình vừa ghi vừa compaction `[S230]`, `[S231]`.

Cả **Apache Iceberg `[S230]`** và **Delta Lake `[S231]`** giải quyết bằng kiến trúc **siêu dữ liệu bất biến + chuyển đổi con trỏ nguyên tử (atomic pointer swap / optimistic concurrency)**:
- **Apache Iceberg `[S230]`:** Tổ chức cây siêu dữ liệu 3 tầng: `Catalog pointer` $\to$ `Metadata File` (lưu lịch sử snapshots & schema) $\to$ `Manifest List` (một tệp cho mỗi snapshot, chứa thống kê phân vùng để cắt tỉa nhanh) $\to$ `Manifest Files` (liệt kê từng tệp dữ liệu Parquet kèm min/max thống kê từng cột và tệp xóa position/equality deletes). Commit diễn ra bằng **Optimistic Concurrency Control (OCC)**: writer ghi xong mọi tệp dữ liệu và manifest mới rồi yêu cầu Catalog thực hiện phép Compare-And-Swap (CAS) đổi con trỏ `current-metadata-location`; nếu có writer khác commit trước, tiến trình kiểm tra xung đột và retry!
- **Delta Lake `[S231]`:** Dùng nhật ký giao dịch theo thứ tự `_delta_log/000000.json`, `000001.json` ghi các hành động `AddFile`/`RemoveFile` dựa trên cơ chế put-if-absent hoặc dịch vụ phối hợp nguyên tử, và định kỳ nén (checkpoint) nhật ký giao dịch sang tệp Apache Parquet để đọc trạng thái bảng nhanh ngay cả với hàng tỷ đối tượng `[S231]`.

### 6.3 Bẫy Vận hành Lakehouse: Small-File Problem, Write Amplification và Deletion Vectors

*Ví dụ tổng hợp (synthetic object-store latency model)*: Giả sử `100 GB` dữ liệu sự kiện streaming được xả xuống S3 dưới dạng `100,000` tệp nhỏ kích thước `1 MB` thay vì `400` tệp đã compaction kích thước `250 MB`. Với độ trễ mở đầu một yêu cầu `GET` giả định là `20 ms`:
- **Tổng độ trễ khởi tạo `GET` quy đổi tuần tự cho 100,000 tệp nhỏ:** $100000 \times 0.02\text{ s} = 2000.0\text{ s}$ (cộng áp lực cực lớn lên rate-limit S3 và chi phí đọc `100,000` Parquet footers).
- **Với 400 tệp 250 MB sau compaction:** $400 \times 0.02\text{ s} = 8.0\text{ s}$ (giảm `250×` chi phí request metadata).

Ngược lại, cập nhật/xóa từng dòng (GDPR delete, CDC upsert) theo cơ chế **Copy-on-Write (CoW)** buộc viết lại cả tệp `250 MB` chỉ để sửa 1 dòng (Write Amplification cực cao). Cơ chế **Merge-on-Read (MoR)** ghi tệp xóa phụ (Position Delete / Equality Delete trong Iceberg `[S230]` hoặc Deletion Vectors) để giảm trễ ghi, nhưng làm tăng chi phí đọc và buộc chạy tác vụ nền **compaction** và **expire snapshots / vacuum orphan files** đều đặn.

---

## 7. Giả định, Đánh đổi và Bẫy Sản xuất

1. **Row Group quá nhỏ hoặc quá lớn trong Parquet:** Row Group nhỏ (`< 8 MB`) phá hủy tỉ lệ nén và tăng số lượng `GET`; Row Group quá lớn (`> 1 GB`) khiến Zone-Map min/max bị loãng (không thể skip) và làm tăng đỉnh tiêu thụ RAM khi giải nén song song nhiều luồng.
2. **Dữ liệu chưa sắp xếp (Unsorted Ingestion):** Zone Maps hoàn toàn vô dụng cho lọc theo `user_id` nếu dữ liệu chỉ được sắp theo `timestamp` — cần phân vùng cẩn thận hoặc sắp xếp đa chiều (Z-Order / Hilbert curve / clustering) tùy truy vấn nóng.
3. **Thất bại OOM do Pipeline Breaker:** Toán tử `Hash Aggregate` với nhóm cardinality cực cao (`GROUP BY request_uuid`) hoặc `Hash Join` không ước lượng đúng kích thước build side sẽ làm tràn RAM nếu động cơ thiếu cơ chế **external spill-to-disk** (như DuckDB out-of-core hash aggregation/join).
4. **Rò rỉ ngữ nghĩa Isolation khi dùng Lakehouse làm OLTP:** Optimistic Concurrency trên Iceberg/Delta Lake tối ưu cho batch lớn, tần suất commit thấp (vài giây đến vài phút); đẩy hàng nghìn giao dịch nhỏ/giây lên bảng Lakehouse sẽ tạo bão xung đột CAS retry và bùng nổ tệp nhỏ.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp giảm I/O 266.67× nhờ Columnar Projection + Zone Maps + Compression.*

```mermaid
flowchart LR
    Obj["Object Store (Parquet + Iceberg/Delta)"] --> ZM["Zone-Map Row-Group Skip"]
    ZM --> Vec["Vectorized Batch (2048 Rows)"]
    Vec --> Mor["Morsel-Driven NUMA Scheduler"]
    Mor --> Join["Hash Join / LLVM Pipeline"]
    Join --> Arr["Arrow Zero-Copy Result"]
```

![Hình tổng hợp giảm I/O 266.67× nhờ Columnar Projection + Zone Maps + Compression.](../assets/figures/17_olap_io_and_vector_ram_footprint.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`olap-columnar`)](../docs/visual-lab/index.html#sim=olap-columnar)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Tự kiểm tra người học (Learner Self-Checks)

1. Tại sao một truy vấn lọc chọn `50%` số dòng trên cột mã hóa RLE/Dictionary đôi khi chạy chậm hơn với Late Materialization so với Early Materialization, và điểm hòa vốn (crossover point) phụ thuộc vào tham số phần cứng nào?
2. So sánh chi phí CPU và bộ nhớ đệm L1/L2 giữa ba mô hình thực thi: **Volcano Iterator**, **Vectorized Execution** (`[S224]`, `[S225]`) và **Data-Centric LLVM Compilation** (`[S226]`). Khi nào biên dịch JIT lại thua thực thi vector hóa?
3. Giải thích cơ chế **Morsel-Driven Parallelism** (`[S227]`): tại sao nó tránh được cả hiện tượng mất cân bằng tải (skew) lẫn phạt truy cập bộ nhớ chéo nút NUMA tốt hơn toán tử `Exchange` truyền thống?
4. Trong Apache Parquet (`[S228]`), tại sao File Metadata lại nằm ở cuối tệp (footer) thay vì đầu tệp, và điều đó ảnh hưởng thế nào đến số lần gọi `GET` khi đọc từ S3?
5. So sánh cơ chế đảm bảo ACID và Snapshot Isolation giữa **Apache Iceberg** (`[S230]`) và **Delta Lake** (`[S231]`), đồng thời phân tích đánh đổi **Copy-on-Write vs Merge-on-Read** khi có nhiều lệnh `DELETE`/`UPDATE` nhỏ liên tục.

---

## Từ khóa tra cứu (Search Keywords)

`"columnar storage PAX Parquet row group zone maps"`, `"vectorized query execution DuckDB Velox selection vector"`, `"data-centric LLVM query compilation Neumann HyPer"`, `"morsel-driven parallelism NUMA-aware query execution"`, `"Apache Arrow zero-copy columnar IPC format"`, `"Apache Iceberg optimistic concurrency manifest list snapshots"`, `"Delta Lake ACID transaction log cloud object store"`, `"OLAP cardinality estimation independence assumption spill to disk"`.

## Điều hướng tiếp theo

- Quay về bản đồ nhánh: [[220 - Distributed Systems and Engines Hub]]
- Mở rộng sang động cơ truy xuất vector: [[229 - Vector Retrieval Engines HNSW DiskANN Product Quantization and Hybrid Search]]
- Ôn nền tảng lưu trữ OLTP để đối chiếu: [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]] và [[48 - Columnar Analytics Polars and DuckDB]]
- Kiểm tra nguồn gốc: [[140 - Verified Source Register]]
