---
title: 243 - Performance Physics Queueing Theory and Mechanical Sympathy
tags: [performance, queueing-theory, scalability, mechanical-sympathy, ai-era]
aliases: [Performance Physics and Queueing Theory, USL Little Law Pollaczek-Khinchine USE Method]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Performance Physics, Queueing Theory & Mechanical Sympathy

## Tiên quyết, cấp độ và nguồn bằng chứng

- **Tiên quyết:** Đọc [[240 - AI-Era Mastery and Verification Hub]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]] và [[231 - GPU Architecture Roofline Physics and LLM Memory Math]].
- **Cấp độ:** L0–L4.
- **Nguồn chính đã đăng ký:**
  - [S217] Brendan Gregg — *The USE Method*: phương pháp chẩn đoán sớm mọi tài nguyên theo 3 trục Utilization, Saturation, Errors và cảnh báo về bão hòa do xung tải ngắn (microburst) ngay cả khi mức sử dụng trung bình thấp.
  - [S218] Neil J. Gunther — *How to Quantify Scalability — The Universal Scalability Law (USL)*: mô hình 3 chữ C (Concurrency $\gamma$, Contention $\alpha$, Coherency $\beta$), bao hàm Amdahl khi $\beta = 0$ và chứng minh mở rộng ngược với đỉnh $N_{\max} = \sqrt{(1 - \alpha)/\beta}$.
  - [S219] Mor Harchol-Balter — *Performance Modeling and Design of Computer Systems: Queueing Theory in Action* (CMU / Cambridge University Press, 2013): hệ thống hóa Little's Law, chuỗi Markov, M/M/1 & PASTA, cấp phát công suất M/M/k, tải đuôi nặng (Pareto), M/G/1 với nghịch lý kiểm tra (inspection paradox) và lập lịch server farm.
- **Phạm vi và giới hạn:** Nguồn [S217] và [S218] được kiểm chứng trực tiếp trên tài liệu kỹ thuật chính thức của tác giả; nguồn [S219] được kiểm chứng từ trang tổng quan và mục lục đầy đủ chính thức tại CMU (xem [[140 - Verified Source Register]]). Mọi chứng minh vi phân USL, công thức hàng đợi và bảng số học dưới đây là *tổng hợp từ nguyên lý gốc* kèm *ví dụ tổng hợp (synthetic worked examples)* đã kiểm tính bằng Python, không phải số đo benchmark phần cứng thực.

---

## 1. Các định luật mở rộng bất biến: Amdahl, Gustafson và Universal Scalability Law

Không có kỹ thuật prompt hay framework nào có thể thuyết phục silicon vượt qua định luật vật lý của tuần tự hóa (serialization) và truyền thông đồng bộ (coherency traffic). Khi mở rộng hệ thống từ $1$ lên $N$ nhân CPU, GPU, hoặc node cụm phân tán, ba mô hình sau chi phối trần thông lượng thực tế:

### 1.1. Định luật Amdahl (Strong Scaling — Khối lượng công việc cố định)

Giả sử tỷ lệ phần công việc có thể song song hóa hoàn hảo là $p \in [0, 1]$, và phần tuần tự bất khả phân chia là $\alpha = 1 - p$ (khóa mutex, pha tổng hợp, WAL fsync tuần tự). Khi cố định kích thước bài toán và tăng số bộ xử lý lên $N$:
$$S_{\text{Amdahl}}(N) = \frac{1}{(1 - p) + \frac{p}{N}} = \frac{1}{\alpha + \frac{1 - \alpha}{N}}$$
Khi $N \to \infty$, tăng tốc tối đa chạm trần cứng:
$$\lim_{N \to \infty} S_{\text{Amdahl}}(N) = \frac{1}{\alpha} = \frac{1}{1 - p}$$
Nếu chỉ có $\alpha = 5\%$ công việc chạy tuần tự, thì dù mua vô hạn máy chủ, tốc độ cũng **không bao giờ vượt quá `20.00x`**.

### 1.2. Định luật Gustafson (Weak Scaling — Khối lượng công việc mở rộng theo $N$)

Gustafson lưu ý rằng trong nhiều bài toán khoa học hoặc xử lý lô dữ liệu lớn, khi có gấp $N$ lần tài nguyên, người dùng không giữ nguyên bài toán nhỏ mà **tăng khối lượng công việc song song lên $N$ lần trong cùng thời gian chạy cố định**:
$$S_{\text{Gustafson}}(N) = (1 - p) + p N = \alpha + (1 - \alpha) N$$
Mô hình này giả định lạc quan rằng không có chi phí đồng bộ giữa các bộ xử lý khi mở rộng quy mô.

### 1.3. Universal Scalability Law (USL) & Mở rộng ngược (Retrograde Scalability)

Trong thực tế hệ thống phân tán và đa nhân (cache coherency MESI/MOESI, khóa phân tán, đồng thuận Raft, đồng bộ gradient AllReduce giữa các GPU), việc thêm node không chỉ đụng trần tuần tự mà còn **làm giảm thông lượng tuyệt đối** sau một ngưỡng! Neil Gunther hình thức hóa điều này bằng **Universal Scalability Law (USL)** [S218] với "Ba chữ C" (Concurrency, Contention $\alpha$, Coherency $\beta$):
$$C(N) = \frac{N}{1 + \alpha (N - 1) + \beta N (N - 1)}$$
Trong đó:
- $\alpha \ge 0$ (**Contention / Serialization**): tỷ lệ thời gian phải xếp hàng chờ tài nguyên dùng chung (tuyến tính theo $N - 1$). Khi $\beta = 0$, ta thấy ngay:
  $$C(N)\big|_{\beta = 0} = \frac{N}{1 + \alpha(N - 1)} = \frac{1}{\alpha + \frac{1 - \alpha}{N}} = S_{\text{Amdahl}}(N)$$
  tức là **Amdahl's Law chỉ là trường hợp đặc biệt của USL khi $\beta = 0$** [S218].
- $\beta \ge 0$ (**Coherency / Cross-Talk**): chi phí trao đổi trạng thái đôi-một (pairwise communication / cache invalidation) giữa $N$ tác nhân, tăng theo bậc hai $N(N - 1)$!

**Chứng minh vị trí đỉnh thông lượng $N_{\max}$ từ nguyên lý gốc:**
Đặt mẫu số $D(N) = 1 + \alpha(N - 1) + \beta N(N - 1) = (1 - \alpha) + (\alpha - \beta) N + \beta N^2$.
Lấy đạo hàm $C(N) = N / D(N)$ theo $N$ và đặt bằng $0$:
$$\frac{dC}{dN} = \frac{D(N) - N \cdot D'(N)}{[D(N)]^2} = 0$$
Khai triển tử số:
$$\big[(1 - \alpha) + (\alpha - \beta)N + \beta N^2\big] - N\big[(\alpha - \beta) + 2\beta N\big] = (1 - \alpha) - \beta N^2 = 0$$
Giải ra nghiệm dương duy nhất (với $0 \le \alpha < 1$ và $\beta > 0$) [S218]:
$$N_{\max} = \sqrt{\frac{1 - \alpha}{\beta}}$$
Với mọi $N > N_{\max}$, đạo hàm $\frac{dC}{dN} < 0$: **càng mua thêm phần cứng hoặc tăng số luồng/node, tổng thông lượng càng sụt giảm (retrograde scalability)**!

### 1.4. Ví dụ số tổng hợp kiểm chứng bằng Python ($\alpha = 0.05, \beta = 0.002$)

Giả sử một cụm dịch vụ có hệ số tranh chấp tuần tự $\alpha = 0.05$ ($p = 0.95$) và hệ số chi phí đồng bộ trạng thái $\beta = 0.002$. Khi đó:
$$N_{\max} = \sqrt{\frac{1 - 0.05}{0.002}} = \sqrt{475} \approx 21.7945 \quad \Longrightarrow \quad C(N_{\max}) \approx 7.3977$$

| Số node $N$ | Amdahl $S(N)$ ($\beta = 0$) | Gustafson $S_G(N)$ | USL $C(N)$ ($\alpha=0.05, \beta=0.002$) | Chế độ vận hành USL |
|---:|---:|---:|---:|---|
| `1` | `1.000` | `1.000` | `1.000` | Cơ sở đơn nút |
| `4` | `3.478` | `3.850` | `3.407` | Tăng gần tuyến tính |
| `8` | `5.926` | `7.650` | `5.472` | Bắt đầu cong giảm hiệu suất biên |
| `16` | `9.143` | `15.250` | `7.175` | Sát đỉnh thông lượng |
| `21` | `10.500` | `20.000` | `7.394` | Ngay trước đỉnh |
| `22` | `10.732` | `20.950` | `7.397` | **Đỉnh nguyên tối ưu ($N_{\max} \approx 21.79$)** |
| `32` | `12.549` | `30.450` | `7.058` | **Mở rộng ngược:** 32 node chậm hơn 16 node! |
| `64` | `15.422` | `60.850` | `5.240` | Đốt gấp 3 lần tiền so với 22 node nhưng mất 29% thông lượng |
| `100` | `16.807` | `95.050` | `3.883` | Sụp đổ đồng bộ hóa — chậm hơn cụm 8 node! |
| $\infty$ | `20.000` | $\infty$ | `0.000` | Bão hòa toàn phần do giao tiếp $O(N^2)$ |

> [!WARNING]
> **Bài học kiến trúc từ USL:** Khi hệ thống có $\beta > 0$, phản xạ "scale out thêm máy chủ" khi gặp nghẽn có thể **đẩy hệ thống sập nhanh hơn**. Muốn phá trần $N_{\max}$, phải kiến trúc lại để giảm $\beta$ (sharding không chia sẻ trạng thái — shared-nothing, loại bỏ false sharing trên cache line, giảm phạm vi khóa hoặc đổi sang cập nhật bất đồng bộ có giới hạn).

---

## 2. Định luật Little & Lý thuyết Hàng đợi: Giải phẫu Độ trễ Đuôi

Nếu USL giải thích thông lượng tối đa, thì **Queueing Theory** [S219] giải thích vì sao độ trễ phản hồi (response time) bùng nổ phi tuyến khi tải tiến gần công suất hoặc khi phương sai thời gian phục vụ tăng cao.

### 2.1. Định luật Little ($L = \lambda W$)

Trong mọi hệ thống ổn định ở trạng thái dừng (steady-state), **không phụ thuộc phân phối đến, phân phối thời gian phục vụ hay luật lập lịch (FCFS, LIFO, SRPT)** [S219]:
$$L = \lambda W$$
Trong đó:
- $L$: số yêu cầu trung bình đang có mặt trong hệ thống (concurrency / work-in-progress).
- $\lambda$: tốc độ đến trung bình (thông lượng vào = thông lượng ra ở trạng thái dừng, req/s).
- $W$: thời gian lưu trú trung bình trong hệ thống (sojourn time = thời gian chờ hàng đợi $W_q$ + thời gian phục vụ $\mathbb{E}[S]$).

*Ví dụ tổng hợp (synthetic calculation):*
Một gateway thanh toán tiếp nhận $\lambda = 2000\text{ req/s}$ với độ trễ trung bình $W = 0.025\text{ s}$ (`25 ms`). Số yêu cầu đồng thời đang nằm trong hệ thống là $L = 2000 \times 0.025 = 50.0$ requests. Nếu một sự cố downstream kéo $W$ lên $0.250\text{ s}$ (`250 ms`) ở cùng mức lưu lượng $\lambda = 2000\text{ req/s}$, lượng công việc tồn đọng lập tức nhảy vọt gấp `10x` lên $L = 500.0$ requests — làm cạn kiệt connection pool, KV-cache GPU hoặc heap RAM trước khi CPU chạm 100%!

### 2.2. Hàng đợi M/M/1 & Bùng nổ Hyperbolic khi $\rho \to 1$

Xét hàng đợi đơn máy chủ chuẩn **M/M/1** [S219]:
- Luồng đến theo quá trình Poisson tốc độ $\lambda$ (có tính chất **PASTA** — *Poisson Arrivals See Time Averages*: yêu cầu mới đến nhìn thấy phân phối trạng thái đúng bằng trung bình thời gian).
- Thời gian phục vụ $S \sim \text{Exp}(\mu)$ độc lập với trung bình $\mathbb{E}[S] = 1/\mu$.
- Hệ số sử dụng (utilization): $\rho = \lambda / \mu = \lambda \mathbb{E}[S]$. Điều kiện ổn định bắt buộc là $\rho < 1$ (nếu $\rho \ge 1$, hàng đợi tăng ra vô cực).

Thời gian chờ trung bình trong hàng đợi $W_q$, tổng độ trễ $W$ và độ dài hàng đợi chờ $L_q$ là:
$$W_q = \frac{\rho}{\mu(1 - \rho)} = \frac{\rho}{1 - \rho} \mathbb{E}[S], \qquad W = W_q + \frac{1}{\mu} = \frac{1}{\mu(1 - \rho)}, \qquad L_q = \lambda W_q = \frac{\rho^2}{1 - \rho}$$

*Ví dụ tổng hợp kiểm chứng bằng Python ($\mathbb{E}[S] = 10.00\text{ ms}$, công suất $\mu = 100\text{ req/s}$):*

| Mức sử dụng $\rho$ | $W_q$ (thời gian chờ) | $W$ (tổng độ trễ) | $L_q$ (số req chờ trung bình) | Ghi chú vận hành |
|---:|---:|---:|---:|---|
| `0.20` | `2.50 ms` | `12.50 ms` | `0.05` | Dư dả biên độ |
| `0.50` | `10.00 ms` | `20.00 ms` | `0.50` | Thời gian chờ = thời gian xử lý |
| `0.70` | `23.33 ms` | `33.33 ms` | `1.63` | Vùng vận hành cân bằng điển hình |
| `0.80` | `40.00 ms` | `50.00 ms` | `3.20` | Bắt đầu vào gối cong (knee of the curve) |
| `0.90` | `90.00 ms` | `100.00 ms` | `8.10` | Tăng 10% tải từ 80% $\to$ 90% làm $W_q$ tăng hơn gấp đôi! |
| `0.95` | `190.00 ms` | `200.00 ms` | `18.05` | Tăng 5% tải $\to$ $W_q$ lại tăng hơn gấp đôi lần nữa |
| `0.99` | `990.00 ms` | `1000.00 ms` | `98.01` | Tổng độ trễ gấp `100x` thời gian xử lý gốc! |

### 2.3. Công thức Pollaczek-Khinchine M/G/1: Vì sao Phương sai giết chết Tail Latency

Hầu hết các tải máy tính thực tế **không tuân theo phân phối mũ (exponential)** — chúng có đuôi nặng (heavy-tailed: một vài truy vấn SQL quét toàn bảng, một đợt pause Garbage Collection, hoặc một prompt LLM dài 32k token chen lẫn các prompt 200 token) [S219].

Xét hàng đợi **M/G/1** (Poisson arrivals, phân phối thời gian phục vụ tổng quát $G$ bất kỳ có kỳ vọng $\mathbb{E}[S]$ và phương sai $\text{Var}(S)$ hữu hạn, phục vụ FCFS). Gọi **bình phương hệ số biến thiên (squared coefficient of variation)** là:
$$C_S^2 = \frac{\text{Var}(S)}{(\mathbb{E}[S])^2}$$
Nhờ tính chất PASTA và **Nghịch lý kiểm tra (Inspection Paradox)** — yêu cầu mới đến có xác suất cao hơn nhiều rơi vào *đúng giữa* một tác vụ dài đang chạy thay vì một tác vụ ngắn, khiến thời gian còn lại kỳ vọng của tác vụ đang phục vụ là $\mathbb{E}[S_e] = \frac{\mathbb{E}[S^2]}{2 \mathbb{E}[S]} = \frac{1 + C_S^2}{2}\mathbb{E}[S]$ [S219] — ta thu được **công thức Pollaczek-Khinchine**:
$$W_q = \frac{\rho}{1 - \rho} \cdot \frac{1 + C_S^2}{2} \cdot \mathbb{E}[S]$$

> [!IMPORTANT]
> **Ý nghĩa vật lý chấn động của Pollaczek-Khinchine:** Độ trễ hàng đợi không chỉ tỷ lệ với yếu tố tải $\frac{\rho}{1-\rho}$, mà nhân trực tiếp với **thừa số biến thiên $\frac{1 + C_S^2}{2}$**! Ngay cả ở mức sử dụng trung bình không quá cao ($\rho = 0.80$), việc pha trộn một tỷ lệ rất nhỏ các tác vụ đuôi nặng sẽ làm $C_S^2$ tăng vọt và phá hủy độ trễ của toàn bộ hàng đợi FCFS.

*So sánh trực tiếp tính toán bằng Python tại cùng $\rho = 0.80$ và cùng thời gian xử lý trung bình $\mathbb{E}[S] = 10.00\text{ ms}$:*

| Loại hàng đợi & Phân phối phục vụ | $C_S^2$ | Thừa số $\frac{1+C_S^2}{2}$ | $W_q$ tại $\rho = 0.80$ | Tổng $W$ | Hệ số so với M/M/1 |
|---|---:|---:|---:|---:|---:|
| **M/D/1 (Tất định / Deterministic)** | `0.0` | `0.5` | `20.00 ms` | `30.00 ms` | `0.5x` $W_q$ |
| **M/M/1 (Hàm mũ / Exponential)** | `1.0` | `1.0` | `40.00 ms` | `50.00 ms` | `1.0x` $W_q$ |
| **M/G/1 (Đuôi nặng / Heavy-tailed)** | `9.0` | `5.0` | `200.00 ms` | `210.00 ms` | **`5.0x` $W_q$ (và `10.0x` M/D/1!)** |

**Minh họa cụ thể từ một tải hai đỉnh (bimodal synthetic workload):**
Giả sử `99%` yêu cầu xử lý rất nhanh trong `7.00 ms`, chỉ `1%` gặp pause GC hoặc prompt dài mất `307.00 ms`.
- Thời gian xử lý trung bình vẫn đúng bằng $\mathbb{E}[S] = 0.99 \times 7.00 + 0.01 \times 307.00 = 10.00\text{ ms}$.
- Nhưng phương sai vọt lên $\text{Var}(S) = 0.99 \times 0.01 \times (307.00 - 7.00)^2 = 891.00\text{ ms}^2 \implies C_S^2 = 8.91$!
- Áp dụng Pollaczek-Khinchine tại $\rho = 0.80$: $W_q = 4 \times \frac{1 + 8.91}{2} \times 10.00 = 198.20\text{ ms}$! Chỉ `1%` tác vụ chậm trong hàng đợi FCFS đã bắt `99%` tác vụ nhanh phải xếp hàng chờ trung bình gần `200 ms` (hiện tượng **Head-of-Line Blocking**).

**Cách hóa giải từ Queueing Theory [S219]:**
1. **Giảm $C_S^2$ trực tiếp:** Tách đường nóng (hot path) khỏi GC, pre-allocate bộ nhớ, giới hạn kích thước batch/prompt.
2. **Đổi chính sách lập lịch (Scheduling Policy):** Khi $C_S^2 \gg 1$, FCFS là thảm họa; lập lịch ưu tiên tác vụ ngắn còn lại (**SRPT** — Shortest Remaining Processing Time), chunked prefill trong LLM serving ([[231 - GPU Architecture Roofline Physics and LLM Memory Math]]), hoặc **tách làn (lane isolation / size-based routing)** cho yêu cầu nhỏ và lớn tách riêng máy chủ ngăn tác vụ khổng lồ chặn đường tác vụ nhỏ [S219].
3. **Pooling thông minh (M/M/$k$ vs $k$ hàng đợi tách biệt):** Một hàng đợi chung cấp cho $k$ máy chủ đồng nhất giúp giảm mạnh xác suất rảnh bất hợp lý (square-root staffing [S219]), *miễn là* kích thước tác vụ không quá đuôi nặng và không phát sinh chi phí đồng bộ hóa $\beta$ lớn.

---

## 3. Phương pháp USE, Mechanical Sympathy & Kỷ luật Profiling

### 3.1. Phương pháp USE của Brendan Gregg [S217]

Khi đối mặt một hệ thống chậm không rõ nguyên nhân, thay vì đoán mò hay hỏi AI sửa mã ngẫu nhiên, Brendan Gregg đề xuất phương pháp **USE (Utilization, Saturation, Errors)** như quy trình rà soát có hệ thống: *"Với mọi tài nguyên, hãy kiểm tra Utilization, Saturation và Errors"* [S217].

| Thành phần | Định nghĩa chuẩn [S217] | Ví dụ chỉ số đo trên CPU / RAM / NIC / Disk / GPU |
|---|---|---|
| **Utilization (Mức sử dụng)** | Tỷ lệ phần trăm thời gian tài nguyên bận phục vụ công việc (hoặc tỷ lệ dung lượng đang bị chiếm giữ với tài nguyên lưu trữ như RAM/VRAM). | CPU `%usr + %sys`, GPU SM/Tensor Core active %, băng thông HBM/PCIe %, NIC Mbps/max Mbps. |
| **Saturation (Độ bão hòa)** | Mức độ công việc dư thừa mà tài nguyên không phục vụ kịp và phải **xếp hàng chờ** (queueing). | CPU run-queue length / scheduler latency, RAM swap-in/page faults, NIC ring buffer drops, Disk await queue, GPU kernel launch queue. |
| **Errors (Lỗi tài nguyên)** | Số lượng sự kiện lỗi phần cứng/giao thức (kể cả lỗi có thể tự thử lại ngầm!). | ECC memory errors, NIC CRC/TX-RX drops & TCP retransmits, NVMe I/O retries, PCIe AER errors, CUDA Xid errors. |

> [!IMPORTANT]
> **Bẫy trung bình dài hạn & Bão hòa Microburst [S217]:**
> Giả sử hệ thống đo CPU theo cửa sổ `1000 ms` (1 giây). Lưu lượng đến dồn dập trong một xung ngắn `200 ms` làm CPU chạy hết `100%` công suất và tạo hàng đợi bão hòa, sau đó rảnh `0%` trong `800 ms` còn lại. Biểu đồ giám sát lấy trung bình mỗi giây chỉ báo **`20%` CPU utilization** trông hoàn toàn khỏe mạnh — trong khi thực tế người dùng trong cửa sổ `200 ms` đó gánh trọn **bão hòa 100% và đột biến độ trễ p99**! Đây là lý do bắt buộc phải đo **Saturation** và biểu đồ tần suất (histograms) ở độ phân giải sub-second thay vì chỉ nhìn average utilization [S217].

*(Lưu ý giới hạn [S217]*: USE Method hiệu quả nhất với các tài nguyên vật lý/logic có hiện tượng suy giảm khi bão hòa; với cache miss phức tạp hay lỗi khóa logic ứng dụng, cần đi tiếp sang phân tích profiling chuyên sâu.)

### 3.2. Mechanical Sympathy: Thiết kế thuận theo Vật lý Phần cứng

**Mechanical Sympathy** là tư duy hiểu sâu kiến trúc phần cứng bên dưới để không viết mã "đánh nhau" với CPU, bộ nhớ và GPU:
- **Hệ phân cấp bộ nhớ & Cache Lines (64 bytes trên x86-64):** Truy cập tuần tự mảng liên tục (Structure of Arrays — SoA) tận dụng hardware prefetcher nhanh hơn nhiều lần so với rượt đuổi con trỏ (pointer chasing trong linked list / cây phân mảnh).
- **False Sharing:** Khi hai luồng trên hai nhân CPU khác nhau ghi vào hai biến độc lập nhưng nằm chung một **cache line 64 byte**, giao thức nhất quán cache (MESI) buộc hai nhân giành giật quyền sở hữu cache line liên tục — bơm trực tiếp hệ số coherency $\beta$ của USL tăng vọt dù mã nguồn hoàn toàn không dùng mutex! Cách sửa: căn lề đệm (`#[repr(align(64))]`) tách các biến ghi thường xuyên sang cache line riêng.
- **NUMA Locality & Page Faults:** Cấp phát bộ nhớ trên một socket NUMA nhưng xử lý trên socket khác buộc dữ liệu đi qua liên kết liên socket; phân bổ bộ nhớ động lớn làm phát sinh TLB miss và minor page faults (khắc phục bằng memory pools / pre-faulted huge pages).
- **Roofline Physics trên GPU:** Trên phần cứng tăng tốc AI (chi tiết tại [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]), phải phân biệt bài toán bị chặn bởi **băng thông bộ nhớ (memory-bandwidth bound**, như giai đoạn decode LLM từng token) hay bị chặn bởi **năng lực tính toán (compute bound**, như prefill/GEMM lớn). Tối ưu hóa FLOPs cho một kernel đang bị memory-bound sẽ cho mức tăng tốc gần bằng `0%`.

### 3.3. Kỷ luật Profiling & Vệ sinh Benchmark (Benchmark Hygiene)

1. **Không tối ưu hóa khi chưa đo (Measure First, Hypothesize, Verify):**
   - Dùng `perf stat` (IPC, L1/LLC cache misses, branch mispredictions) và `perf record` / **eBPF CPU & Off-CPU Flamegraphs** để phân biệt mã chậm vì *đang chạy CPU* (on-CPU) hay vì *đang ngủ chờ khóa/I/O* (off-CPU).
   - Trên GPU, dùng **Nsight Systems** (tìm khoảng trống launch overhead/sync giữa CPU–GPU) và **Nsight Compute** (phân tích Roofline, occupancy, warp stall reasons).
2. **Tránh sai lầm kinh điển trong Benchmark:**
   - **Coordinated Omission (Bỏ sót có phối hợp):** Khi load generator kiểu vòng lặp đóng (closed-loop) đợi phản hồi cũ xong mới gửi yêu cầu mới, nếu server bị đóng băng `500 ms`, load generator cũng tự động dừng gửi — khiến báo cáo p99 bỏ sót hoàn toàn hàng nghìn yêu cầu lẽ ra đã đến và xếp hàng trong suốt `500 ms` đó! Bắt buộc dùng **open-loop load generator** tách nhịp gửi khỏi nhịp phản hồi khi đo SLA độ trễ.
   - **Thiếu kiểm soát nhiễu hệ thống:** Bỏ qua warm-up JIT/cache, đo trung bình thay vì toàn phân phối (`p50 / p95 / p99 / p99.9`), chạy chung tải phát sinh và dịch vụ đo trên cùng CPU core không pin, hoặc để CPU frequency scaling / turbo boost làm lệch kết quả.

---

## 4. Chế độ thất bại & Đánh đổi hiệu năng

| Chế độ thất bại | Cơ chế vật lý | Đánh đổi khi xử lý |
|---|---|---|
| **Chạy cụm ở $\rho > 0.90$ để "tiết kiệm chi phí"** | Hiệu ứng hyperbolic $1/(1-\rho)$ khiến chỉ cần nhiễu tải `5%` là hàng đợi phình gấp đôi và kích hoạt retry storm ([[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation\|Note 227]]). | Đánh đổi trực tiếp giữa **chi phí hạ tầng dư phòng (headroom)** và **biên độ an toàn độ trễ p99**. |
| **Bật thread pool quá lớn** | Tăng chuyển ngữ cảnh (context switch), tràn cache L1/L2 và tăng $\beta$ làm cụm trượt qua đỉnh $N_{\max}$ của USL [S218]. | Giới hạn concurrency bằng hàng đợi có biên + backpressure (Little's Law $L = \lambda W$) thay vì tăng vô hạn số luồng. |
| **Batching lớn mù quáng** | Tăng thông lượng trung bình nhưng tăng $W$ chờ gom lô và tăng phương sai $C_S^2$ cho các yêu cầu ngắn. | Áp dụng dynamic batching có ngưỡng timeout chặt (max-wait latency cap) và continuous/iteration-level scheduling. |
| **Tối ưu vi mô sai nút cổ chai** | Dành 2 tuần viết SIMD cho hàm chỉ chiếm `3%` tổng thời gian CPU (Amdahl: tối đa nhanh thêm `3.1%`) trong khi `70%` thời gian nằm ở off-CPU lock wait. | Luôn lập bảng ngân sách thời gian toàn trình bằng flamegraph + USE checklist trước khi tối ưu bất kỳ dòng mã nào [S217]. |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp đường cong thoái trào USL (N*=21.79) và vách đá hàng đợi M/G/1.*

```mermaid
flowchart LR
    Load["Arrival Rate (lambda)"] --> Q["Queue (Little's Law L=lambda*W)"]
    Q --> Svc["Service Variance (M/G/1 C_s^2)"]
    Svc --> USE["USE Audit (Util, Sat, Errors)"]
    USE --> USL["USL Check (Contention, Coherency)"]
```

![Hình tổng hợp đường cong thoái trào USL (N*=21.79) và vách đá hàng đợi M/G/1.](../assets/figures/22_usl_queueing_and_agent_passk.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`usl-queueing`)](../docs/visual-lab/index.html#sim=usl-queueing)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 5. Thang năng lực L0–L4 & Tự kiểm tra

- **L0:** Phát biểu và giải thích đúng ý nghĩa trực quan của Amdahl, USL [S218], Little's Law, M/M/1, Pollaczek-Khinchine M/G/1 [S219] và 3 chữ cái USE [S217].
- **L1:** Tính được $N_{\max}$ từ cặp $(\alpha, \beta)$; tính $W_q$ dưới M/M/1 và M/G/1 khi thay đổi $\rho$ và $C_S^2$; giải thích vì sao `20%` trung bình vẫn có thể là `100%` microburst saturation.
- **L2:** Thực hiện rà soát USE có cấu trúc trên một dịch vụ Linux; đọc on-CPU và off-CPU flamegraph; thiết kế benchmark open-loop tránh coordinated omission và khớp thực nghiệm tham số $(\alpha, \beta)$ (lưu ý cảnh báo sai số số học nếu khớp bằng bảng tính [S218]).
- **L3:** Khắc phục mở rộng ngược bằng cắt giảm $\beta$ (loại bỏ false sharing, sharding, lock-free/wait-free có kiểm chứng tại [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]]); tái kiến trúc chính sách lập lịch giảm $C_S^2$ và chặn head-of-line blocking [S219].
- **L4:** Lập mô hình hoạch định công suất (capacity planning) và kinh tế học tính toán (compute economics — liên kết [[236 - Post-Training RL Systems Architecture and Compute Economics]]) trên toàn hệ thống phân tán/GPU, quyết định đánh đổi headroom–latency–cost dựa trên vật lý phần cứng.

### Câu hỏi tự kiểm tra (Learner Self-Checks)

1. Chứng minh lại bằng đạo hàm vì sao với $C(N) = \frac{N}{1 + \alpha(N-1) + \beta N(N-1)}$, đỉnh thông lượng đạt chính xác tại $N_{\max} = \sqrt{(1 - \alpha)/\beta}$ [S218]. Nếu giảm được một nửa chi phí đồng bộ $\beta$ (từ `0.002` xuống `0.001` với cùng $\alpha = 0.05$), đỉnh $N_{\max}$ tăng lên bao nhiêu lần?
2. Hai dịch vụ đều có tốc độ đến trung bình và thời gian xử lý trung bình giống hệt nhau ($\rho = 0.80, \mathbb{E}[S] = 10\text{ ms}$), nhưng dịch vụ A có $C_S^2 = 0.2$ còn dịch vụ B có $C_S^2 = 8.2$. Theo Pollaczek-Khinchine, tỷ số thời gian chờ $W_{q,B} / W_{q,A}$ bằng bao nhiêu?
3. Tại sao một chỉ số CPU trung bình 1 phút ở mức `25%` không hề chứng minh CPU không phải nguyên nhân gây ra đột biến độ trễ p99.9 [S217]? Bạn cần kiểm tra chỉ số nào tiếp theo trong phương pháp USE?
4. Giải thích hiện tượng *Coordinated Omission* và vì sao một bài đo tải dạng closed-loop có thể che giấu hoàn toàn một lần dừng GC kéo dài `500 ms`.

---

## 6. Từ khóa tìm kiếm (Search Keywords)

`Universal Scalability Law USL Neil Gunther retrograde scalability`, `Amdahl vs Gustafson scaling law`, `Little law M/M/1 M/G/1 Pollaczek-Khinchine inspection paradox`, `heavy-tailed workload scheduling SRPT head-of-line blocking`, `Brendan Gregg USE method utilization saturation errors microburst`, `mechanical sympathy false sharing cache line eBPF flamegraph coordinated omission`.

Liên kết tiếp theo: [[244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[236 - Post-Training RL Systems Architecture and Compute Economics]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]].
