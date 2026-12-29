---
title: 224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC
tags: [distributed-systems/storage-engine, systems/wal, systems/b-tree, systems/lsm-tree, systems/mvcc]
aliases: [Storage Engine Internals, WAL B-Tree LSM-Tree and MVCC]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Storage Engine Internals: WAL, B+Tree, LSM-Tree và MVCC

## 1. Mục tiêu, tiên quyết và phạm vi bằng chứng

Một hệ thống phân tán dù có giao thức đồng thuận chặt chẽ tới đâu cũng không thể vượt qua vật lý lưu trữ cục bộ trên từng node: đĩa có thể ghi đứt đoạn (torn write), lật bit âm thầm (silent bitrot), hệ điều hành có thể mất lỗi page-cache writeback, còn cấu trúc chỉ mục thì luôn bị trói bởi tam giác đánh đổi giữa Read Amplification, Update/Write Amplification và Space/Memory Amplification. Note này mổ xẻ toàn bộ tầng lưu trữ nội tại từ **Write-Ahead Logging (WAL)**, **B+Tree** cập nhật tại chỗ, **LSM-Tree** ghi tuần tự có nén nền (compaction) cho đến **Multi-Version Concurrency Control (MVCC)**.

- **Tiên quyết:** Đọc trước [[220 - Distributed Systems and Engines Hub]], [[222 - Consistency Models Linearizability and Isolation Levels]], [[223 - Consensus Replication and State Machine Engines]] và [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].
- **Liên kết thực hành tài chính & hệ thống:** Đối chiếu mô hình bất biến sổ kế toán tại [[113 - Ledger Design and Invariants]] và cơ chế snapshot tại [[75 - State Management and Snapshotting]].
- **Phạm vi nguồn:** [S187] làm nền tảng cho nguyên lý Write-Ahead Logging và phục hồi sau crash; [S176] cho kiến trúc LSM-Tree/RocksDB; [S178] cho mô hình lỗi đĩa, silent bitrot và Protocol-Aware Recovery kiểu TigerBeetle. Các ví dụ số học trong bài là mô hình giải tích tổng hợp (synthetic/analytical), được kiểm chứng bằng Python — không phải số liệu benchmark thực nghiệm của phần cứng cụ thể. Xem đầy đủ tại [[140 - Verified Source Register]].

---

## 2. Vật lý bền vững (Durability Physics) và Write-Ahead Logging (WAL)

### 2.1 Quy tắc WAL và cơ chế STEAL / NO-FORCE

Trong thiết kế storage engine hiện đại theo trường phái ARIES, bộ đệm RAM (Buffer Pool) cho phép:
1. **STEAL:** Trang dữ liệu bẩn (dirty page) của một transaction chưa commit vẫn có thể bị đẩy xuống đĩa khi RAM đầy — vì vậy cần **Undo log** (hoặc bản sao không phá hủy / shadow copy) để hoàn tác nếu crash xảy ra trước commit.
2. **NO-FORCE:** Khi transaction commit, engine **không** bắt buộc phải flush toàn bộ các trang dữ liệu ngẫu nhiên (random 4KB–16KB pages) xuống đĩa ngay lập tức — chỉ cần đảm bảo **Redo log** đã an toàn trên thiết bị lưu trữ bền vững.

**Quy tắc cốt lõi của Write-Ahead Logging (WAL rule)** [S187]:
- Trước khi bất kỳ trang dữ liệu bẩn nào có `pageLSN` được ghi xuống đĩa chính, mọi bản ghi log có `LSN <= pageLSN` phải được flush bền vững xuống WAL trước (bảo đảm khả năng Undo).
- Trước khi trả về xác nhận `COMMIT` cho client, bản ghi `COMMIT` và mọi bản ghi thay đổi trước đó của transaction phải được ghi bền vững vào WAL (bảo đảm khả năng Redo).

Bằng cách biến nhiều thao tác ghi ngẫu nhiên trên data pages thành một luồng **append tuần tự (sequential append)** trên WAL, storage engine cắt giảm mạnh độ trễ đường nóng (hot path) mà vẫn giữ được tính nguyên tử (Atomicity) và bền vững (Durability).

### 2.2 Group Commit và chi phí `fsync`

Một lời gọi `fsync` đơn lẻ có chi phí hàng chục microsecond (NVMe có tụ bảo vệ mất điện) đến vài millisecond (đĩa mạng/cloud block storage hoặc ổ đĩa quay). Nếu mỗi transaction tự gọi `fsync` tuần tự một mình, thông lượng commit bị chặn cứng ở $1 / t_{\text{fsync}}$.

**Group Commit** gom nhiều transaction đồng thời vào chung một bộ đệm ghi log rồi phát **một** lời gọi `fdatasync` / `fsync` duy nhất cho cả lô:
- Nếu một lô gồm $B$ transaction được flush trong cùng một chu kỳ $t_{\text{fsync}}$, thông lượng commit hiệu dụng tăng tuyến tính lên khoảng $B / t_{\text{fsync}}$ trong khi độ trễ mỗi transaction chỉ tăng thêm một đoạn chờ gom lô nhỏ ($\Delta t_{\text{batch}}$).
- Đánh đổi: gom lô quá lâu làm tăng tail latency (p99) ở tải thấp; engine thực tế thường dùng cơ chế **leader-follower queue** (thread đầu tiên làm leader flush ngay, các thread đến trong lúc leader đang `fsync` tự động gom thành lô kế tiếp).

### 2.3 Đường đi ghi đĩa: `fsync`, `fdatasync`, `O_DIRECT` và `io_uring`

Một lời gọi `write()` thông thường trên POSIX chỉ chép byte từ không gian người dùng (user-space) sang **OS Page Cache** trong kernel RAM, chưa hề đảm bảo byte đã chạm tầng lưu trữ không bay hơi (non-volatile media):

| Cơ chế | Tác động kỹ thuật | Điểm dễ sập bẫy |
|---|---|---|
| `fsync(fd)` | Flush dữ liệu **và** metadata file (mtime, size, inode) xuống thiết bị lưu trữ | Nếu tạo file mới trong thư mục, còn phải `fsync(dir_fd)` để directory entry bền vững sau power loss |
| `fdatasync(fd)` | Flush dữ liệu và chỉ metadata tối thiểu cần để đọc lại dữ liệu (ví dụ kích thước file khi file lớn lên) | Nhanh hơn `fsync` trên WAL pre-allocated kích thước cố định, nhưng vẫn cần hiểu hành vi filesystem và ổ đĩa bên dưới |
| `O_DIRECT` | Bỏ qua OS Page Cache, truyền DMA trực tiếp giữa buffer user-space (đã căn lề sector 512B/4KB) và block device | Tránh double-buffering và page-cache eviction spike, nhưng `O_DIRECT` **không thay thế** `fsync`/`FUA` nếu ổ đĩa còn volatile write-back cache |
| `io_uring` | Cặp ring buffer chia sẻ (Submission Queue + Completion Queue) giữa user-space và kernel, giảm số lần syscall và context switch | Phải quản lý chặt thứ tự phụ thuộc (ordering barrier `IOSQE_IO_LINK` / `IO_DRAIN`) để không phá quy tắc WAL |

### 2.4 Bẫy "fsyncgate" trên Linux Page Cache

Một lỗi kinh điển trong lịch sử hệ thống lưu trữ (thường gọi là **fsyncgate**, nổi tiếng qua sự cố PostgreSQL năm 2018) xuất phát từ cách Linux kernel xử lý lỗi writeback trong OS Page Cache:
1. Tiến trình gọi `write()` vào page cache thành công; sau đó kernel chạy writeback nền gặp lỗi I/O (ví dụ ổ đĩa hỏng tạm thời hoặc hết thin-provisioned storage).
2. Kernel đánh dấu trang nhớ đó **sạch trở lại (mark clean)** và ghi nhận một lỗi vào `errseq_t` / cấu trúc file descriptor.
3. Lời gọi `fsync()` đầu tiên báo lỗi `EIO` và **xóa cờ lỗi** cho file descriptor đó.
4. Nếu storage engine chỉ bắt lỗi, ghi log rồi **gọi lại `fsync()` lần thứ hai**, lần thứ hai sẽ trả về **`0` (thành công)** mặc dù dữ liệu bẩn trước đó đã bị kernel vứt bỏ khỏi page cache mà chưa hề xuống đĩa!

**Hệ quả thiết kế:**
- Không bao giờ được "retry `fsync()` rồi coi như an toàn" sau khi nhận `EIO` trên buffered I/O: dữ liệu trong page cache có thể đã mất vĩnh viễn.
- Phản ứng an toàn trên buffered I/O là **PANIC / crash ngay tiến trình** (như cơ chế `data_sync_retry = off` của PostgreSQL) để kích hoạt crash recovery từ WAL, hoặc sử dụng **`O_DIRECT`** kết hợp bộ đệm tự quản lý trong user-space (như kiến trúc storage engine chuyên dụng kiểu TigerBeetle) [S178].

### 2.5 Torn Pages, Checksum CRC32C và Protocol-Aware Recovery (PAR)

Đơn vị nguyên tử vật lý của đĩa (sector 512B hoặc 4KB) thường **nhỏ hơn** kích thước trang của database (8KB hoặc 16KB). Nếu mất điện giữa chừng khi đang ghi một trang 16KB, nửa đầu trang mang phiên bản mới còn nửa sau vẫn là byte cũ — hiện tượng **Torn Page (trang rách)**.
- **Full-Page Writes (PostgreSQL):** Lần đầu tiên một trang bị sửa sau checkpoint, engine ghi **toàn bộ hình ảnh 8KB của trang** vào WAL trước khi ghi các delta nhỏ hơn. Khi crash, ảnh đầy đủ trong WAL ghi đè lên trang rách. Đánh đổi: tăng đột biến lưu lượng WAL ngay sau checkpoint.
- **Doublewrite Buffer (InnoDB):** Ghi tuần tự bản sao các trang bẩn vào một vùng đệm liên tiếp trên đĩa rồi mới ghi rải rác vào tablespace chính.
- **Per-Page CRC32C Checksum:** Mọi block/page và mọi bản ghi WAL đều mang mã kiểm tra CRC32C (tăng tốc bằng lệnh phần cứng CPU). Tuy nhiên checksum **chỉ phát hiện** lỗi, không tự sửa được lỗi.

**Silent Bitrot và Protocol-Aware Recovery (TigerBeetle [S178]):**
Các hệ thống replication truyền thống (như thiết kế Raft/Paxos ngây thơ) thường giả định mô hình **crash-stop** hoặc đĩa bền vững không bao giờ hỏng cục bộ. Nhưng thực tế ổ đĩa có thể gặp **misdirected write**, **lost write**, hoặc **latent sector error / silent bitrot**: một block WAL hợp lệ lúc ghi nhưng bị lỗi CRC khi đọc lại sau nhiều ngày.
- Nếu node phát hiện một sector WAL bị hỏng và tự ý **truncate** phần log từ điểm hỏng trở về sau rồi quay lại tham gia quorum, node đó có thể xóa mất phiếu bầu hoặc bản ghi đã từng commit — dẫn tới **mất dữ liệu đã commit dù chỉ 1 đĩa hỏng**!
- Trong **Protocol-Aware Recovery (PAR)** [S178], tầng lưu trữ **không tách rời** khỏi giao thức đồng thuận (Viewstamped Replication): khi phát hiện lỗ hổng/hỏng checksum trên WAL hoặc data block cục bộ, node giữ trạng thái biết chính xác phần nào hỏng (không tự cắt đuôi log), và chủ động **sửa chữa block hỏng từ các replica khỏe mạnh khác trong cụm** (repair-from-cluster) trước khi tiếp tục đóng góp quorum cho vùng dữ liệu đó.

---

## 3. Cấu trúc B+Tree: Cập nhật tại chỗ (In-Place Update)

### 3.1 Tổ chức trang cố định và vật lý fan-out

B+Tree lưu trữ dữ liệu theo các **trang kích thước cố định (fixed-size pages)**, điển hình $4\text{ KB}$, $8\text{ KB}$ hoặc $16\text{ KB}$:
- **Internal nodes (nút trung gian):** Chỉ chứa các khóa phân tách (separator keys) và con trỏ tới page ID con — không mang payload bản ghi. Nhờ vậy **fan-out $B$** rất lớn (hàng trăm đến hơn một nghìn nhánh trên mỗi trang).
- **Leaf nodes (nút lá):** Chứa cặp `(key, value)` hoặc `(key, row_pointer)` được sắp xếp theo khóa, liên kết với nhau bằng con trỏ đôi (`prev_page`, `next_page`) để quét dải (range scan) nhanh.
- Mọi thao tác đọc điểm (point lookup) đều đi từ Root tới Leaf với chiều cao cực thấp $h = O(\log_B N)$, hầu như chỉ $3$ hoặc $4$ tầng cho hàng chục tỷ bản ghi.

### 3.2 Ví dụ tính toán (Synthetic): Fan-out và chiều cao B+Tree 16KB

Giả sử một mô hình **tổng hợp (synthetic)** B+Tree với trang $P = 16384\text{ bytes}$ ($16\text{ KB}$), phần header trang $H = 128\text{ bytes}$, vùng chứa khả dụng là $16384 - 128 = 16256\text{ bytes}$:
- Mỗi mục nút trung gian gồm khóa `uint64` ($8\text{ bytes}$) + con trỏ `page_id` ($8\text{ bytes}$) $= 16\text{ bytes} \implies$ fan-out tối đa:
  $$B_{\max} = \left\lfloor \frac{16256}{16} \right\rfloor = 1016$$
- Mỗi mục nút lá gồm khóa ($8\text{ bytes}$) + payload ($120\text{ bytes}$) $= 128\text{ bytes} \implies$ sức chứa lá tối đa:
  $$L_{\max} = \left\lfloor \frac{16256}{128} \right\rfloor = 127$$
- Dưới workload chèn khóa ngẫu nhiên (random insert), trang thường bị tách đôi và đạt độ đầy trung bình (fill factor) xấp xỉ $70\%$:
  - $B_{\text{eff}} = \lfloor 1016 \times 0.70 \rfloor = 711$ nhánh/trang.
  - $L_{\text{eff}} = \lfloor 127 \times 0.70 \rfloor = 88$ bản ghi/trang.
- Với **chiều cao $h = 3$** (1 trang Root $\to$ 711 trang Internal $\to$ $711^2 = 505521$ trang Leaf):
  - Tổng số bản ghi ở 70% fill factor: $505521 \times 88 = 44485848$ bản ghi ($\approx 44.5$ triệu bản ghi; ở 100% fill đạt $131096512$ bản ghi).
  - Toàn bộ tầng trên (1 Root + 711 Internal = $712$ trang) chỉ chiếm $712 \times 16384\text{ bytes} = 11.125\text{ MiB}$ RAM, trong khi tầng lá chiếm $505521 \times 16384\text{ bytes} \approx 7.71\text{ GiB}$ đĩa.
  - Nếu toàn bộ $11.125\text{ MiB}$ internal pages nằm sẵn trong Buffer Pool, mỗi point lookup một khóa lạnh **chỉ tốn đúng 1 lần đọc trang từ đĩa** (Read Amplification rất thấp).
- Với **chiều cao $h = 4$** ở 70% fill factor: sức chứa nhảy vọt lên $711^3 \times 88 = 31629437928$ bản ghi ($\approx 31.6$ tỷ bản ghi).

### 3.3 Page Splits, Random Write Amplification và Concurrency Control

Điểm yếu lớn nhất của B+Tree nằm ở đường ghi ngẫu nhiên:
- **Page Split & Fragmentation:** Khi chèn vào một trang lá đã đầy, engine cấp phát trang mới, chia nửa dữ liệu sang trang mới và cập nhật khóa phân tách ở trang cha (có thể lan ngược lên tới tận Root). Sau nhiều lần split/delete ngẫu nhiên, nhiều trang chỉ đầy $50\%\text{–}70\%$, gây phân mảnh dung lượng (internal fragmentation).
- **Write Amplification trên cập nhật tại chỗ:** Sửa đúng $100\text{ bytes}$ của một dòng vẫn buộc engine phải ghi xuống đĩa **cả một trang $16\text{ KB}$** (chưa kể WAL record và Full-Page Write sau checkpoint) $\implies$ riêng ghi data page đã khuếch đại $16384 / 100 = 163.84\times$ về mặt byte! Ngoài ra, cập nhật khóa ngẫu nhiên phân tán trên hàng triệu trang lá biến luồng ghi thành **random I/O**.

Để nhiều thread truy cập B+Tree đồng thời mà không hỏng con trỏ trong lúc split:
- **Latch Crabbing (Lock Coupling):** Lấy latch (khóa vật lý ngắn hạn khác với lock logic của transaction) trên trang cha, lấy latch trang con, sau đó **thả latch trang cha ngay** nếu trang con được xác định là "an toàn" (không đầy khi insert, không quá nửa rỗng khi delete). Tuy nhiên nếu nút gốc liên tục bị khóa exclusive cho các đường ghi lạc quan kém, Root trở thành điểm nghẽn tranh chấp (contention bottleneck).
- **Optimistic Latch Crabbing & B-Link Tree (Lehman–Yao):** Dùng shared latch từ Root đi xuống (chỉ lấy exclusive latch ở Leaf, nếu Leaf đầy mới thử lại từ trên xuống); hoặc thiết kế **B-Link Tree** (PostgreSQL sử dụng) bổ sung `high_key` và con trỏ ngang `right_sibling` ngay trên mỗi trang, cho phép reader đi theo con trỏ sang phải khi gặp trang vừa bị split mà **không cần giữ latch của trang cha** trong suốt quá trình di chuyển xuống.

### 3.4 Buffer Pool Management

Vì dung lượng đĩa vượt xa RAM, B+Tree dựa nặng vào **Buffer Pool** (mảng các frame kích thước bằng page + bảng băm `page_id -> frame_id`):
- **LRU thuần bị sập dưới sequential scan (scan pollution):** Một câu truy vấn `SELECT *` quét bảng lớn sẽ đẩy toàn bộ hot working set khỏi LRU.
- **LRU-K (ví dụ LRU-2) và 2Q / Clock-Sweep:** Phân tách trang mới chạm lần đầu (cold/probationary) khỏi trang được truy cập lặp lại (hot/protected). **Clock-Sweep** (PostgreSQL) xấp xỉ LRU bằng vòng tròn kim đồng hồ và bộ đếm usage count nhỏ (0..5) để giảm tranh chấp khóa trên danh sách liên kết toàn cục của LRU.
- **Dirty Page Flushing & Checkpointing:** Một background flusher ghi dần các trang bẩn theo thứ tự vị trí đĩa để làm phẳng đột biến I/O, đồng thời cập nhật checkpoint LSN sao cho thời gian crash recovery (phải replay WAL từ checkpoint cuối) luôn nằm trong ngưỡng giới hạn.

---

## 4. Cấu trúc LSM-Tree (Log-Structured Merge-Tree) và Kiến trúc RocksDB

Khác với B+Tree sửa trực tiếp trên trang cũ, **LSM-Tree** biến mọi thao tác ghi ngẫu nhiên (Insert, Update, Delete) thành **ghi tuần tự nối đuôi (append-only)** rồi sắp xếp và hợp nhất dần ở nền [S176].

### 4.1 Luồng ghi và đọc trong kiến trúc RocksDB

```text
Write(k, v)
  ├──(1) Append + optional sync──▶ WAL (sequential on disk)
  └──(2) Insert in RAM───────────▶ Active MemTable (SkipList / sorted in-memory)
                                        │ (full)
                                        ▼
                                   Immutable MemTable
                                        │ (background flush, sequential write)
                                        ▼
                                   Level 0 (L0): nhiều SSTables, key ranges CHỒNG LẤN
                                        │ (compaction: merge-sort)
                                        ▼
                                   Level 1 (L1): SSTables KHÔNG chồng lấn key range
                                        │ (compaction, tỷ lệ dung lượng T)
                                        ▼
                                   Level 2 (L2) ──▶ ... ──▶ Level k (Lk)
```

- **SSTable (Sorted String Table):** File **bất biến (immutable)** trên đĩa gồm các Data Blocks đã sắp xếp tăng dần theo khóa, kèm Index Block, Filter Block (Bloom Filter) và Footer. Nhờ tính bất biến, không bao giờ có ghi đè tại chỗ, không cần latch phức tạp cho từng trang đang sửa, và nén dữ liệu (LZ4/Zstd) đạt tỷ lệ cao hơn nhiều so với trang B+Tree có khoảng trống phân mảnh.
- **Delete bằng Tombstone:** Không thể xóa trực tiếp khóa trong SSTable bất biến. Lệnh `DELETE(k)` thực chất là **ghi một bản ghi đặc biệt gọi là Tombstone** mang sequence number mới hơn. Bản ghi cũ chỉ thực sự biến mất và giải phóng dung lượng khi compaction đẩy Tombstone chạm tới tầng thấp nhất có thể chứa khóa đó (bottommost level) mà không còn snapshot cũ nào cần nhìn thấy nó.
- **Đường đọc (Read Path):** Phải kiểm tra theo thứ tự từ mới nhất đến cũ nhất: `Active MemTable` $\to$ `Immutable MemTables` $\to$ **toàn bộ các file ở L0** (vì L0 có key range chồng lấn) $\to$ tối đa 1 file ứng viên ở mỗi tầng $L_1, L_2, \dots, L_k$ (dùng binary search trên Manifest/index).

### 4.2 Bloom Filters: Toán học cắt giảm Read Amplification

Nếu một khóa không tồn tại trong database (hoặc chỉ nằm ở $L_4$), thao tác `Get(k)` ngây thơ phải đọc đĩa kiểm tra mọi file L0 và từng file ở $L_1, L_2, L_3$. **Bloom Filter** là cấu trúc mảng $m$ bit kèm $k$ hàm băm độc lập gắn cho từng SSTable (hoặc từng block):
- **Không bao giờ có False Negative:** Nếu bất kỳ bit nào trong $k$ vị trí băm bằng `0`, khóa **chắc chắn 100% không nằm trong SSTable đó** $\implies$ bỏ qua hoàn toàn I/O đĩa!
- **Có thể có False Positive:** Nếu cả $k$ bit bằng `1`, ta mới đọc block dữ liệu để kiểm tra thật.

**Dẫn xuất công thức chính xác cho $n$ khóa trong mảng $m$ bit với $k$ hàm băm:**
1. Xác suất một bit cụ thể vẫn bằng `0` sau khi chèn $n$ khóa ($kn$ lần đặt bit độc lập):
   $$P(\text{bit} = 0) = \left(1 - \frac{1}{m}\right)^{kn} \approx e^{-kn/m}$$
2. Xác suất một khóa không tồn tại chạm phải cả $k$ bit đều bằng `1` (False Positive Rate — FPR):
   $$p \approx \left(1 - e^{-kn/m}\right)^k$$
3. Cực tiểu hóa $\ln p$ theo $k$ với tỷ lệ $m/n$ cố định cho số hàm băm tối ưu (khi đúng 50% số bit được đặt bằng 1):
   $$k_{\text{opt}} = \frac{m}{n} \ln 2$$
4. Thay $k_{\text{opt}}$ vào biểu thức của $p$, ta thu được số bit tối ưu trên mỗi khóa để đạt mục tiêu FPR $p$:
   $$p = \left(\frac{1}{2}\right)^{k_{\text{opt}}} = 2^{-\frac{m}{n}\ln 2} \implies \frac{m}{n} = -\frac{\ln p}{(\ln 2)^2} = \frac{\log_2(1/p)}{\ln 2} \approx 1.4427 \log_2\left(\frac{1}{p}\right)$$

**Ví dụ tính toán (Analytical — đã kiểm chứng Python):** Cho SSTable chứa $n = 1000000$ khóa:

| Mục tiêu FPR $p$ | Số bit/khóa tối ưu $m/n$ | $k_{\text{opt}}$ | $k$ nguyên gần nhất | FPR thực tế với $m/n$ tối ưu và $k$ nguyên | RAM cho $10^6$ khóa |
|---|---|---|---|---|---|
| $5\%$ (`0.05`) | `6.2352` bits/key | `4.322` | `4` | `0.05027` (`5.03%`) | `0.743 MiB` |
| $1\%$ (`0.01`) | `9.5851` bits/key | `6.644` | `7` | `0.01004` (`1.00%`) | `1.143 MiB` |
| $0.1\%$ (`0.001`) | `14.3776` bits/key | `9.966` | `10` | `0.00100` (`0.10%`) | `1.714 MiB` |

Cấu hình kinh điển trong RocksDB là **`10 bits/key`** với **$k = 7$** [S176]:
- FPR thực tế: $p = (1 - e^{-7/10})^7 = 0.008194$ (`0.819%` — dưới 1%).
- Bộ nhớ tiêu thụ cho $1000000$ khóa: $10 \times 1000000 / 8 = 1.25\text{ MB}$ (`1.192 MiB`) — cực nhỏ để đổi lấy việc triệt tiêu hơn 99% I/O đĩa vô ích trên point lookup!
- **Lưu ý giới hạn:** Bloom Filter chuẩn **không hỗ trợ range scan** (`k1 <= key <= k2`); để tăng tốc prefix range scan, engine dùng **Prefix Bloom Filter** (băm phần tiền tố của khóa).

### 4.3 Leveled Compaction vs Size-Tiered / Universal Compaction

| Tiêu chí | Leveled Compaction (RocksDB mặc định [S176]) | Size-Tiered / Universal Compaction |
|---|---|---|
| Cấu trúc tầng | Mỗi tầng $L_i$ ($i \ge 1$) lớn gấp $T$ lần $L_{i-1}$; các SSTable trong cùng tầng **không chồng lấn** key range | Gom nhiều sorted runs kích thước tương đương trong cùng tier rồi gộp thành 1 run lớn hơn |
| Write Amplification (WA) | **Cao:** $O(T \cdot L)$ ở worst-case (vì đẩy 1 byte xuống phải đọc-gộp-ghi lại tới $T$ byte chồng lấn ở tầng dưới) | **Thấp:** $O(L)$ (mỗi byte chỉ bị ghi lại khoảng 1 lần ở mỗi tầng kích thước) |
| Space Amplification (SA) | **Rất thấp:** $\le \frac{T}{T - 1}$ (với $T=10$, dư thừa tối đa $\approx 11.1\%$) | **Cao:** Có thể lên tới $2\times$ dung lượng dữ liệu khi chạy full compaction (cần giữ run cũ tới khi run mới ghi xong), thậm chí $O(T)$ nếu chậm gộp |
| Read Amplification (RA) | **Thấp hơn:** Tối đa 1 SSTable ứng viên ở mỗi tầng $L_1 \dots L_k$ | **Cao hơn:** Nhiều runs chồng lấn tồn tại song song trong mỗi tier |
| Phù hợp workload | Read-heavy / balanced, cần tiết kiệm dung lượng SSD và tail latency ổn định | Write-heavy cực cao (logging, time-series ingest), dư dung lượng đĩa |

**Ví dụ tính toán (Synthetic Analytical — đã kiểm chứng Python) cho Leveled Compaction với tỷ lệ kích thước $T = 10$ qua $L = 4$ tầng ($L_1 = 100\text{ MB}, L_2 = 1000\text{ MB}, L_3 = 10000\text{ MB}, L_4 = 100000\text{ MB}$):**
- **Space Amplification (SA):** Nếu toàn bộ dữ liệu gốc sống ở $L_4$ ($100000\text{ MB}$) và các tầng $L_1..L_3$ chứa bản ghi ghi đè/bản sao mới chưa hợp nhất hết, tổng dung lượng trên đĩa là $100 + 1000 + 10000 + 100000 = 111100\text{ MB}$. Do đó:
  $$\text{SA}_{\text{exact}} = \frac{111100}{100000} = 1.1110\times \quad \left(\text{giới hạn chuỗi hình học } \frac{T}{T-1} = \frac{10}{9} = 1.1111\times\right)$$
- **Write Amplification (WA):**
  - Ở worst-case phân bố khóa trải đều trên toàn không gian khóa, mỗi $1$ byte đẩy từ tầng $L_{i-1}$ xuống $L_i$ chồng lấn với xấp xỉ $T = 10$ byte ở $L_i$, buộc đọc và ghi lại các file chồng lấn. Qua $L = 4$ lần đẩy tầng: riêng phần ghi lại dữ liệu tầng đích đã là $L \times T = 4 \times 10 = 40\times$; nếu tính cả bản thân byte đầu vào cộng dữ liệu đích mỗi tầng $L \times (T + 1) = 44\times$, cộng thêm $1\times$ ghi WAL và $1\times$ flush MemTable xuống L0, tổng khuếch đại ghi chạm mức **$46\times$** (trong mô hình phân bố đều trung bình khi mỗi file tầng đích mới đầy một phần hoặc khóa có độ cục bộ tốt, phần compaction WA trung bình vào khoảng $L(T+1)/2 = 22.0\times$).
  - So với Size-Tiered Compaction cùng $L = 4$ tầng, phần compaction WA chỉ xấp xỉ $L = 4\times$ (cộng WAL + flush là $6\times$), thấp hơn nhiều lần nhưng phải đánh đổi bằng Space Amplification lên tới $2\times$ lúc compaction toàn phần!

### 4.4 Giả thuyết RUM (RUM Conjecture) và Write Stalls

**RUM Conjecture (Athanassoulis et al.):** Không có cấu trúc truy cập dữ liệu nào có thể đồng thời tối ưu tối đa cả ba trục:
- **R — Read Overhead** (số I/O hoặc phép so sánh để đọc một khóa)
- **U — Update Overhead** (chi phí ghi / Write Amplification)
- **M — Memory / Space Overhead** (dung lượng RAM/đĩa dư thừa so với dữ liệu gốc)

Giảm 2 trục bắt buộc phải trả giá ở trục thứ 3: B+Tree giảm R và giữ M vừa phải nhưng trả giá nặng ở U cho ghi ngẫu nhiên; Leveled LSM giảm M và kiểm soát R nhờ Bloom Filter nhưng trả giá ở U (compaction WA); Size-Tiered LSM giảm U mạnh nhưng trả giá ở M và R.

**Write Stalls dưới nợ Compaction (Compaction Debt):**
Một chế độ lỗi vận hành nghiêm trọng của LSM-Tree là **Write Stall**:
1. Tốc độ ghi từ ứng dụng vượt quá băng thông I/O mà các background compaction threads có thể gộp file từ L0 xuống L1..Lk.
2. Số lượng file ở L0 tăng vọt (`level0_slowdown_writes_trigger` $\to$ `level0_stop_writes_trigger`), làm Read Amplification nổ tung và nguy cơ tràn đĩa.
3. Engine buộc phải **chủ động bóp băng thông (throttle) hoặc chặn cứng hoàn toàn luồng ghi của ứng dụng** cho đến khi compaction kịp tiêu hóa nợ. Hậu quả là đồ thị độ trễ xuất hiện các gai (latency spikes) kéo dài hàng trăm millisecond đến nhiều giây — cực kỳ nguy hiểm với hệ thống giao dịch hoặc fintech nhạy tail latency (xem thêm [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]).

---

## 5. Multi-Version Concurrency Control (MVCC)

Để hiện thực hóa **Snapshot Isolation** hoặc **Serializable Snapshot Isolation (SSI)** (xem [[222 - Consistency Models Linearizability and Isolation Levels]]) sao cho **readers không bao giờ chặn writers và writers không bao giờ chặn readers**, hầu hết các storage engine hiện đại sử dụng **MVCC**: thay vì ghi đè phá hủy một phiên bản duy nhất của dòng dữ liệu, engine lưu giữ **nhiều phiên bản vật lý** gắn với mốc thời gian logic (Transaction ID / Sequence Number).

### 5.1 Ba kiến trúc lưu trữ phiên bản kinh điển

| Kiến trúc | Đại diện | Cách lưu các phiên bản | Ưu điểm | Failure Mode đặc thù |
|---|---|---|---|---|
| **Append-only Heap** | PostgreSQL | Mỗi `UPDATE` tạo một tuple vật lý mới trong heap (`xmin`, `xmax`); tuple cũ giữ nguyên tại chỗ | Rollback gần như tức thời ($O(1)$ chỉ đánh dấu trạng thái XID là aborted trong CLOG); không cần xây lại phiên bản cũ từ undo log | **Write amplification trên mọi secondary index** (khi không dùng được HOT update); **Table bloat** và buộc phải chạy **`VACUUM`**; rủi ro **Transaction ID (XID) Wraparound** nếu dùng 32-bit XID mà không freeze kịp |
| **In-Place + Undo Log (Rollback Segment)** | MySQL InnoDB | Trang B+Tree chính (clustered index) luôn giữ **phiên bản mới nhất**; các delta lịch sử được móc thành danh sách liên kết ngược trong **Undo Tablespace** | Secondary index ít bị khuếch đại ghi hơn khi khóa chính không đổi; bảng chính gọn hơn khi đọc dữ liệu mới nhất | Rollback transaction lớn rất chậm (phải áp ngược undo log); đọc snapshot cũ phải lần chuỗi undo dài (tăng chi phí CPU/I/O); **History List Length** phình to dưới long-running transaction làm nghẽn Purge thread |
| **Sequence-Numbered Keys trong LSM** | RocksDB / Pebble / TiKV | Gắn thẳng số thứ tự giảm dần vào khóa nội bộ: `(user_key, seq_num_desc, type)` [S176] | Tích hợp tự nhiên với LSM bất biến: bản mới nhất đứng ngay đầu khi seek `user_key`; dọn rác phiên bản cũ xảy ra **miễn phí trong quá trình Compaction** | Range scan trên khóa có hàng nghìn bản ghi cũ/tombstone (vì snapshot dài hạn ngăn compaction drop phiên bản cũ) sẽ phải nhảy qua vô số khóa ẩn $\implies$ **tombstone scan degradation** |

### 5.2 Quy tắc khả kiến Snapshot (Snapshot Visibility Rules)

Khi một transaction bắt đầu đọc ở mức Snapshot Isolation, nó lấy một **Snapshot** định nghĩa bởi `(xmin_active, xmax_next, active_tx_list)` (trong PostgreSQL) hoặc một mốc `read_seq` đơn điệu (trong LSM/RocksDB):
- Một phiên bản dữ liệu tạo bởi transaction $T_w$ **nhìn thấy được** bởi reader nếu và chỉ nếu:
  1. $T_w$ đã **commit** trước khi snapshot được chụp (nghĩa là $T_w < \text{xmax\_next}$ và $T_w \notin \text{active\_tx\_list}$, hoặc $\text{seq}(T_w) \le \text{read\_seq}$), **và**
  2. Không có phiên bản thay thế/xóa nào của cùng bản ghi đã được commit trước snapshot đó (trường hợp `xmax` chưa tồn tại, chưa commit, hoặc thuộc transaction sau snapshot).
- Với writer đồng thời sửa cùng một khóa (Write-Write Conflict): engine phải thực thi quy tắc **First-Committer-Wins** (hoặc khóa dòng exclusive trong lúc ghi) để tránh Lost Update.

### 5.3 Bệnh lý kinh điển: Long-Running Transaction Bloat & Tombstone Amplification

Một truy vấn phân tích (OLAP) hoặc một phiên `IDLE IN TRANSACTION` bị bỏ quên giữ nguyên một snapshot mở suốt nhiều giờ sẽ ghim chặt **mốc horizon thấp nhất (`oldest_active_snapshot`)**:
- Trong PostgreSQL: `VACUUM` không thể thu hồi bất kỳ dead tuple nào sinh ra sau mốc đó $\implies$ dung lượng bảng và index phình gấp nhiều lần, cache hit ratio sụp đổ.
- Trong InnoDB: Purge thread bị đóng băng, History List Length tăng lên hàng chục triệu phiên bản undo.
- Trong RocksDB: Compaction bị cấm xóa các bản ghi bị ghi đè hoặc Tombstone có `seq_num > oldest_snapshot` $\implies$ iterator quét dải phải duyệt qua hàng trăm nghìn tombstone trước khi tìm thấy 1 khóa sống!

**Nguyên tắc phòng thủ:** Tách workload báo cáo dài hạn sang read replica độc lập, áp đặt `idle_in_transaction_session_timeout` / `statement_timeout` chặt chẽ, và theo dõi liên tục các chỉ số `dead_tuples`, `XID age`, `history_list_length`, hoặc số lượng `internal_delete_skipped_count` trong compaction/iterator metrics.

---

## 6. Bảng tổng hợp đánh đổi và Failure Modes trọng yếu

| Thành phần / Tình huống | Cơ chế hỏng | Hậu quả | Biện pháp phòng thủ kỹ thuật |
|---|---|---|---|
| **Buffered I/O `fsync` retry** | Kernel Linux xóa lỗi writeback sau lần `EIO` đầu tiên ("fsyncgate") | Trả về thành công giả; mất dữ liệu đã commit âm thầm | Crash tiến trình khi `fsync` lỗi `EIO` để recovery từ WAL, hoặc dùng `O_DIRECT` + quản lý buffer rõ ràng [S178] |
| **Silent Bitrot trên WAL** | Lật bit trên ổ đĩa làm sai CRC của bản ghi log cũ; node tự truncate log | Mất bản ghi đã commit khi cụm bầu leader mới hoặc sửa sai trạng thái quorum | Per-block CRC32C kết hợp **Protocol-Aware Recovery** sửa block từ replica khỏe [S178] |
| **B+Tree random workload** | Ghi ngẫu nhiên gây page split liên tục và ghi cả trang 16KB cho thay đổi nhỏ | Random write IOPS bão hòa, phân mảnh 30–50% đĩa | Tuning buffer pool, checkpoint pacing, khóa có tính cục bộ (ví dụ UUIDv7 thay vì UUIDv4 ngẫu nhiên) |
| **LSM Compaction Debt** | Ingest vượt quá tốc độ compaction nền | L0 phình to, kích hoạt **Write Stall**, tail latency tăng vọt | Giới hạn nạp (backpressure), tách tài nguyên I/O compaction, chọn giữa Leveled vs Universal theo workload [S176] |
| **MVCC Long Snapshot** | Transaction treo giữ nguyên horizon cũ hàng giờ | Dead tuple bloat, XID wraparound nguy cơ dừng ghi toàn DB, tombstone scan chậm | Timeout giao dịch nhàn rỗi, tách replica đọc phân tích, giám sát lag VACUUM/purge |

---

## 7. Thang năng lực L0–L4 (Competency Ladder)

- **L0 (Nền tảng):** Giải thích được vì sao `write()` chưa đảm bảo bền vững, phát biểu đúng quy tắc WAL [S187] và phân biệt được mục tiêu cốt lõi của B+Tree vs LSM-Tree.
- **L1 (Thực hành cơ bản):** Tự tính được chiều cao B+Tree từ kích thước trang, tính kích thước Bloom Filter tối ưu cho mục tiêu FPR $p$, và giải thích được vì sao `DELETE` trong LSM-Tree tạo Tombstone.
- **L2 (Kỹ sư hệ thống):** Phân tích được lỗi "fsyncgate", thiết kế Group Commit tránh tắc nghẽn `fsync`, giải thích được cơ chế Latch Crabbing / B-Link Tree và phân biệt 3 mô hình lưu trữ MVCC (heap vs undo log vs sequence-numbered LSM).
- **L3 (Kỹ sư Senior / Specialist):** Chẩn đoán và điều chỉnh tam giác RUM (Read/Update/Memory amplification) cho RocksDB (Leveled vs Universal Compaction, write stall, prefix Bloom filter), xử lý sự cố MVCC bloat/tombstone degradation và bảo vệ trước torn pages.
- **L4 (Principal / Kiến trúc sư Storage):** Thiết kế storage engine chống lỗi đĩa thực tế (silent bitrot, misdirected writes) với `O_DIRECT` + `io_uring` và Protocol-Aware Recovery [S178], kết hợp kiểm chứng crash-consistency bằng mô phỏng tất định (xem [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]]).

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp tỉ lệ false positive của Bloom Filter trong động cơ LSM-Tree.*

```mermaid
flowchart LR
    W["Write"] --> WAL["fsync WAL (Durable)"]
    WAL --> Mem["MemTable (RAM)"]
    Mem --> Flush["Flush Immutable SSTable L0"]
    Flush --> Comp["Compaction L0 -> L1 -> L2"]
    Read["Point Read"] --> BF["Bloom Filter Check"]
    BF --> Comp
```

![Hình tổng hợp tỉ lệ false positive của Bloom Filter trong động cơ LSM-Tree.](../assets/figures/16_lsm_bloom_and_tail_fanout.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`storage-lsm-btree`)](../docs/visual-lab/index.html#sim=storage-lsm-btree)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 8. Tự kiểm tra người học (Learner Self-Checks)

1. Vì sao ghi `O_DIRECT` mà **không** gọi `fsync` (hoặc không có cờ `FUA` / bảo đảm từ ổ đĩa) vẫn có thể mất dữ liệu khi mất điện đột ngột?
2. Tại sao sau khi Linux trả về `EIO` từ `fsync()`, việc gọi lại `fsync()` một lần nữa và nhận về `0` lại là một lỗi nghiêm trọng về dữ liệu?
3. Nếu một workload có 95% lệnh `INSERT` khóa ngẫu nhiên theo thời gian thực và 5% lệnh `GET` điểm, vì sao B+Tree gặp nút thắt I/O sớm hơn LSM-Tree? Khi nào B+Tree lại vượt trội hơn LSM-Tree?
4. Trong LSM-Tree dùng Leveled Compaction với $T=10$, điều gì xảy ra với Write Amplification, Read Amplification và Space Amplification nếu bạn giảm $T$ xuống $4$?
5. Một câu truy vấn `SELECT COUNT(*)` chạy trên bảng 1 triệu dòng sống nhưng bị chậm gấp 50 lần sau khi có một batch job chạy `UPDATE` rồi bị một phiên `IDLE IN TRANSACTION` giữ snapshot suốt 3 tiếng. Hãy giải thích cơ chế vật lý trong cả PostgreSQL lẫn RocksDB.

---

## 9. Từ khóa tra cứu (Search Keywords) và bước tiếp

- **Search Keywords:** `Write-Ahead Logging ARIES STEAL NO-FORCE`, `Group Commit fsync fdatasync O_DIRECT io_uring`, `PostgreSQL fsyncgate Linux page cache writeback error`, `TigerBeetle Protocol-Aware Recovery silent bitrot`, `B+Tree latch crabbing B-Link tree Lehman Yao`, `RocksDB LSM-Tree leveled vs universal compaction write stall`, `Bloom filter optimal bits per key false positive rate`, `RUM Conjecture read update memory amplification`, `MVCC PostgreSQL VACUUM XID wraparound InnoDB undo log tombstone scan`.
- **Đọc tiếp:** [[225 - Distributed Transactions Sharding and Partitioning Engines]], [[226 - Streaming Engines Event Logs and Stateful Dataflows]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]].
- **Thực hành & Kiểm tra:** [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]].
