---
title: 212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives
tags: [quant/microstructure, hft/algorithms, hawkes-process, streaming-o1, systems/low-latency]
aliases: [Microstructure Alpha Hawkes and Streaming O1 Primitives, Group B Quant Algorithms]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Alpha Vi cấu trúc, Quá trình Hawkes và Nguyên thủy Streaming $O(1)$ (Group B)

## Tiên quyết, cầu nối kiến trúc và phạm vi nguồn

- **Tiên quyết & Cầu nối trực tiếp:** Đọc [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Blueprint Hub]], giải tích ngẫu nhiên ([[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory|207]]), chuỗi thời gian và phương pháp số ([[208 - Time Series Analysis and Numerical Methods|208]]), cùng các thanh sự kiện tại [[47 - Alternative Bars Tick Volume Dollar Imbalance|47 - Alternative Bars]]. Bài học này **không lặp lại** mà **mở rộng tầng thuật toán định lượng và nguyên thủy $O(1)$** nối thẳng vào bốn trụ cột HFT sẵn có trong vault:
  - Mô hình tồn kho, thực thi và hàng đợi: [[172 - HFT Quant Models Inventory Execution and Queues|172 - Avellaneda–Stoikov, Almgren–Chriss & Queue-Reactive]]
  - Ring buffer không khóa: [[39 - LMAX Disruptor Deep Dive|39 - LMAX Disruptor]]
  - Bỏ qua nhân hệ điều hành và cô lập CPU: [[68 - Kernel Bypass and CPU Isolation|68 - Kernel Bypass & CPU Isolation]]
  - Kiến trúc NUMA, cache và trình biên dịch: [[84 - NUMA Memory and Compiler Deep Dive|84 - NUMA & Compiler]]
- **Nguồn đã đăng ký tại [[140 - Verified Source Register|140]]:** Quá trình điểm tự kích thích Hawkes trong tài chính [S157]; Mô hình tạo lập thị trường Avellaneda–Stoikov [S96]; Mô hình thực thi tối ưu Almgren–Chriss [S97]; Hướng dẫn viết mã hiệu năng cao nhận thức cache-line/NUMA của DPDK [S100]. Các chi tiết kỹ thuật bổ trợ như Cont–Kukanov–Stoikov OFI, Welford, Monotonic Deque và `crossbeam_utils::CachePadded` là kiến thức kỹ thuật nền tảng độc lập, không gán nhầm cho các nguồn trên.
- **Lưu ý bằng chứng:** Mọi ví dụ số là **dữ liệu tổng hợp (synthetic)** đã kiểm chứng bằng Python để minh họa chính xác toán học và hành vi dấu phẩy động IEEE 754, không phải benchmark phần cứng thật hay kết quả backtest thị trường.

---

## 1. Quá trình Hawkes (Hawkes Processes): Tự kích thích, Tỷ số Phân nhánh và Cập nhật Đệ quy $O(1)$

Trong sổ lệnh giới hạn (Limit Order Book — LOB), các sự kiện (lệnh thị trường mua/bán, hủy lệnh hàng loạt, dịch chuyển mid-price) **không độc lập theo quá trình Poisson thuần nhất**. Một lệnh thị trường lớn quét sạch mức giá chào bán tốt nhất lập tức kéo theo hàng loạt lệnh hủy từ các market maker tránh chọn lọc bất lợi (adverse selection) và các lệnh đuổi giá từ thuật toán khác. Quá trình điểm Hawkes mô hình hóa chính xác hiện tượng **tụ cụm sự kiện (event clustering)** và **lan truyền chéo (cross-excitation)** này [S157].

### 1.1. Định nghĩa đơn biến (Univariate) và đa biến (Multivariate)

Với quá trình đếm $N(t)$ có các thời điểm sự kiện $0 < t_1 < t_2 < \dots$, cường độ có điều kiện (conditional intensity) của **quá trình Hawkes đơn biến nhân hàm mũ (exponential kernel)** được định nghĩa là [S157]:

$$\lambda(t) = \mu + \sum_{t_i < t} \alpha e^{-\beta (t - t_i)}, \qquad \mu > 0,\ \alpha \ge 0,\ \beta > 0$$

- $\mu$: cường độ nền ngoại sinh (exogenous baseline arrival rate — dòng thông tin mới bên ngoài).
- $\alpha$: biên độ nhảy cường độ ngay sau mỗi sự kiện.
- $\beta$: tốc độ suy giảm hàm mũ (decay rate); thời gian đặc trưng của kích thích là $1/\beta$.

Trong giao dịch vi cấu trúc thực tế, cần **quá trình Hawkes $M$-chiều (multivariate)** (ví dụ $M = 2$: dòng mua $N^+(t)$ và dòng bán $N^-(t)$; hoặc $M = 4$: market buy, market sell, limit add, cancel) [S157]:

$$\lambda_m(t) = \mu_m + \sum_{n=1}^{M} \sum_{t_i^{(n)} < t} \alpha_{mn} e^{-\beta_{mn} (t - t_i^{(n)})}$$

Thành phần chéo $\alpha_{mn}$ ($m \neq n$) nắm bắt cơ chế kích thích chéo: ví dụ một cú nhảy cường độ lệnh mua chủ động kích thích mạnh hủy lệnh ở phía bán (cross-excitation) hoặc kéo theo đợt mua nối tiếp (self-excitation $\alpha_{mm}$).

### 1.2. Tỷ số Phân nhánh $n = \alpha / \beta$: Điều kiện Dừng và Mức độ Nội sinh

Tích phân nhân kích thích định nghĩa **tỷ số phân nhánh (branching ratio)** [S157]:

$$n = \int_0^\infty \alpha e^{-\beta u}\,du = \frac{\alpha}{\beta}$$

Theo cách diễn giải cây phân nhánh (cluster/branching representation), mỗi sự kiện sinh ra trung bình $n$ sự kiện "con" trực tiếp; các sự kiện con lại sinh ra thế hệ tiếp theo.

- **Chế độ dừng dưới tới hạn ($n < 1$):** Chuỗi hình học $\sum_{k=0}^\infty n^k = \frac{1}{1 - n}$ hội tụ. Quá trình đạt trạng thái dừng với cường độ trung bình vô điều kiện:
  $$\bar{\lambda} = \mathbb{E}[\lambda(t)] = \frac{\mu}{1 - n}$$
  Ý nghĩa kinh tế cực kỳ quan trọng: **$n$ chính là tỷ lệ phần trăm các sự kiện trên thị trường mang tính nội sinh (endogenous — do chính thị trường phản hồi lẫn nhau)**, còn $1 - n$ là phần ngoại sinh [S157]. Khi $n$ tiến gần $1$ (ví dụ $n > 0.85$), thị trường bước vào trạng thái cận tới hạn (near-criticality), nơi một nhiễu nhỏ có thể gây ra dây chuyền thanh lý hoặc flash crash.
- **Chế độ bùng nổ siêu tới hạn ($n \ge 1$):** Số sự kiện tăng theo hàm mũ vô hạn; cường độ không còn phân phối dừng. Trong trường hợp đa biến với ma trận phân nhánh $G_{mn} = \alpha_{mn} / \beta_{mn}$, điều kiện ổn định tổng quát là **bán kính phổ (spectral radius)** $\rho(G) < 1$ (mọi trị riêng của $G$ có mô-đun nhỏ hơn $1$) [S157].

### 1.3. Cập nhật Cường độ Đệ quy $O(1)$ (Bí quyết chạy Real-Time trên Hot Path)

Nếu tính trực tiếp $\sum_{t_i < t} \alpha e^{-\beta(t - t_i)}$ ở sự kiện thứ $k$, độ phức tạp là $O(k)$ mỗi tick — hoàn toàn bất khả thi ở tốc độ hàng trăm nghìn message/giây (và độ phức tạp tính log-likelihood trên $N$ sự kiện lên tới $O(N^2)$). Nhờ **tính chất không nhớ của nhân hàm mũ (Markovian property of exponential kernels)**, đặt tổng suy giảm giới hạn trái (ngay trước thời điểm $t_k$):

$$R(t_k) \equiv \sum_{i=1}^{k-1} e^{-\beta(t_k - t_i)}$$

Khi sự kiện mới đến tại $t_k > t_{k-1}$, ta tách thừa số $e^{-\beta(t_k - t_{k-1})}$ ra ngoài dấu tổng:

$$R(t_k) = e^{-\beta(t_k - t_{k-1})} \left( 1 + \sum_{i=1}^{k-2} e^{-\beta(t_{k-1} - t_i)} \right) = e^{-\beta(t_k - t_{k-1})} \left( 1 + R(t_{k-1}) \right)$$

với điều kiện khởi tạo $R(t_1) = 0$. Khi đó [S157]:
- Cường độ ngay trước bước nhảy tại $t_k^-$: $\lambda(t_k^-) = \mu + \alpha R(t_k)$.
- Cường độ ngay sau bước nhảy tại $t_k^+$: $\lambda(t_k^+) = \mu + \alpha (1 + R(t_k))$.

Độ phức tạp mỗi tick giảm từ $O(k)$ xuống **đúng $O(1)$** (một phép `exp`, một phép cộng, một phép nhân) và độ phức tạp hàm log-likelihood cho $N$ sự kiện giảm từ $O(N^2)$ xuống $O(N)$! Lưu ý quan trọng: nếu thay nhân hàm mũ bằng nhân luật lũy thừa (power-law kernel $\phi(u) \propto (1 + u/c)^{-(1+\gamma)}$), tính chất Markov biến mất trừ khi xấp xỉ nhân luật lũy thừa bằng tổng $K$ thành phần hàm mũ $\sum_{j=1}^K \alpha_j e^{-\beta_j u}$ (giữ chi phí $O(K)$ trên mỗi tick).

#### Ví dụ tính toán tổng hợp Hawkes $O(1)$ (Python-verified)

Giả sử (dữ liệu tổng hợp) $\mu = 0.50\text{ s}^{-1}$, $\alpha = 1.20\text{ s}^{-1}$, $\beta = 2.00\text{ s}^{-1}$:
- Tỷ số phân nhánh: $n = \frac{1.20}{2.00} = \mathbf{0.60} < 1$ (dừng; 60% dòng sự kiện là tự kích thích nội sinh).
- Cường độ trung bình dài hạn: $\bar{\lambda} = \frac{0.50}{1 - 0.60} = \mathbf{1.2500\text{ s}^{-1}}$.
- Chuỗi 3 sự kiện tại $t_1 = 0.00\text{ s}$, $t_2 = 0.50\text{ s}$, $t_3 = 0.70\text{ s}$:
  1. Tại $t_1 = 0.00\text{ s}$: $R(t_1) = 0.000000 \implies \lambda(t_1^-) = \mathbf{0.500000}$, $\lambda(t_1^+) = 0.50 + 1.20(1) = \mathbf{1.700000}$.
  2. Tại $t_2 = 0.50\text{ s}$ ($\Delta t = 0.50$): $R(t_2) = e^{-2.00 \cdot 0.50}(1 + 0) = e^{-1} = \mathbf{0.367879} \implies \lambda(t_2^-) = 0.50 + 1.20(0.367879) = \mathbf{0.941455}$, $\lambda(t_2^+) = \mathbf{2.141455}$.
  3. Tại $t_3 = 0.70\text{ s}$ ($\Delta t = 0.20$): $R(t_3) = e^{-2.00 \cdot 0.20}(1 + 0.367879) = e^{-0.4}(1.367879) = \mathbf{0.916917} \implies \lambda(t_3^-) = 0.50 + 1.20(0.916917) = \mathbf{1.600300}$, $\lambda(t_3^+) = \mathbf{2.800300}$.
  *(Đã đối chứng khớp tuyệt đối $< 10^{-12}$ với tổng trực tiếp $\sum_{i<k} e^{-\beta(t_k - t_i)}$.)*

---

## 2. Mất cân bằng Sổ lệnh (OBI) và Mất cân bằng Dòng lệnh (OFI)

### 2.1. Order Book Imbalance (OBI) cấp 1 và đa cấp (Multi-level OBI)

Tại ảnh chụp sổ lệnh (snapshot) thời điểm $t$, với khối lượng ở $L$ mức giá tốt nhất phía mua $\{q_{b,l}\}_{l=1}^L$ và phía bán $\{q_{a,l}\}_{l=1}^L$:

$$\text{OBI}^{(1)}_t = \frac{q_{b,1} - q_{a,1}}{q_{b,1} + q_{a,1}} \in [-1, 1], \qquad \text{OBI}^{(L)}_t = \frac{\sum_{l=1}^L w_l (q_{b,l} - q_{a,l})}{\sum_{l=1}^L w_l (q_{b,l} + q_{a,l})}$$

trong đó trọng số suy giảm theo khoảng cách tới mid-price, thường chọn $w_l = e^{-\kappa (l - 1)}$ (hoặc theo khoảng cách tick so với mid).

**Điểm yếu chí mạng của OBI tĩnh:** OBI chỉ phản ánh *trạng thái thanh khoản đang treo* (static resting liquidity), dễ bị nhiễu bởi lệnh giả/nhồi khối lượng (spoofing/layering) ở các mức sâu hoặc khối lượng cũ chưa kịp rút khi giá di chuyển nhanh.

### 2.2. Cont–Kukanov–Stoikov Order Flow Imbalance (OFI)

Thay vì đo trạng thái tĩnh, **OFI** đo *biến thiên ròng động lực học cung–cầu* ở mức giá tốt nhất (best bid $P_n^b, q_n^b$ và best ask $P_n^a, q_n^a$) giữa hai sự kiện liên tiếp $n-1$ và $n$:

$$e_n^b = \begin{cases} q_n^b & \text{nếu } P_n^b > P_{n-1}^b \text{ (cải thiện giá mua)} \\ q_n^b - q_{n-1}^b & \text{nếu } P_n^b = P_{n-1}^b \text{ (thêm hoặc hủy/khớp tại mức cũ)} \\ -q_{n-1}^b & \text{nếu } P_n^b < P_{n-1}^b \text{ (mức mua cũ bị quét sạch hoặc rút)} \end{cases}$$

$$e_n^a = \begin{cases} -q_{n-1}^a & \text{nếu } P_n^a > P_{n-1}^a \text{ (mức bán cũ bị quét sạch hoặc rút)} \\ q_n^a - q_{n-1}^a & \text{nếu } P_n^a = P_{n-1}^a \\ q_n^a & \text{nếu } P_n^a < P_{n-1}^a \text{ (cải thiện giá bán)} \end{cases}$$

$$\text{OFI}_n = e_n^b - e_n^a, \qquad \text{OFI}_{[t-\Delta, t]} = \sum_{n \in [t-\Delta, t]} \text{OFI}_n$$

Trong khoảng thời gian ngắn $\Delta$, thay đổi mid-price có quan hệ gần tuyến tính $\Delta P \approx \beta \cdot \text{OFI} + \varepsilon$ với hệ số tác động giá $\beta$ tỷ lệ nghịch với độ sâu sổ lệnh (market depth).

#### Ví dụ tính toán tổng hợp OBI & OFI (Python-verified)

Giả sử sổ lệnh chuyển từ $t_{n-1}$: Bid $(100.00, 500)$, Ask $(100.01, 400)$ sang $t_n$: Bid $(100.00, 650)$, Ask $(100.02, 300)$:
- $\text{OBI}_{n-1}^{(1)} = \frac{500 - 400}{500 + 400} = \mathbf{0.111111}$; $\text{OBI}_n^{(1)} = \frac{650 - 300}{650 + 300} = \mathbf{0.368421}$.
- Phía Bid giá không đổi ($100.00 = 100.00$) nên $e_n^b = 650 - 500 = \mathbf{+150}$.
- Phía Ask giá tăng ($100.02 > 100.01$, toàn bộ 400 đơn vị ở $100.01$ đã bị khớp hoặc rút) nên $e_n^a = -400$.
- Suy ra $\text{OFI}_n = 150 - (-400) = \mathbf{+550}$ (áp lực mua ròng mạnh từ cả việc bổ sung cầu lẫn quét hết mức cung tốt nhất).

### 2.3. Đánh đổi Chọn lọc Bất lợi (Adverse Selection) vs Sức mạnh Dự báo Ngắn hạn

- **Nghịch lý tín hiệu HFT:** OBI và OFI có $R^2$ dự báo cao nhất ở chân trời rất ngắn (vài mili-giây đến vài giây — 1 đến 3 bước đổi giá). Tuy nhiên, để *kiếm lời* từ tín hiệu đó:
  - Nếu **đặt lệnh thụ động (passive limit order)** theo chiều OFI dương (đứng ở best bid): khi giá tăng đúng dự báo, lệnh bạn đứng cuối hàng đợi FIFO nên **không khớp**; khi giá đảo chiều giảm, bạn lại **khớp toàn bộ** trước luồng bán có thông tin (toxic flow / adverse selection). Xem phân tích độ bất định vị trí hàng đợi tại [[172 - HFT Quant Models Inventory Execution and Queues|172]].
  - Nếu **bắn lệnh chủ động (aggressive market/IOC order)** để ăn chênh lệch: tín hiệu dự báo phải đủ lớn để vượt toàn bộ nửa spread (hoặc cả spread nếu quay vòng) cộng phí taker và độ trễ wire-to-wire.

---

## 3. Thuật toán Thực thi (Execution Algorithms) và Rủi ro Chiến lược

Trong khi [[172 - HFT Quant Models Inventory Execution and Queues|172]] trình bày khung toán học tối ưu hóa tồn kho Avellaneda–Stoikov [S96] và quỹ đạo Almgren–Chriss [S97], phần này hệ thống hóa bốn họ thuật toán thực thi phổ biến trên bàn giao dịch và cơ chế hỏng hóc của từng loại:

| Thuật toán | Nguyên tắc chia lệnh cha (Parent Order) | Điểm mạnh | Chế độ hỏng hóc & Rủi ro bị khai thác (Gaming) |
| :--- | :--- | :--- | :--- |
| **TWAP** (Time-Weighted Average Price) | Chia đều khối lượng theo khoảng thời gian cố định trong chân trời $[0, T]$. | Đơn giản, minh bạch, ít nhạy với lỗi ước lượng đường cong thanh khoản. | **Tính dự đoán cao (Predictability):** Nếu khoảng chia đều đặn không ngẫu nhiên hóa (jitter), các thuật toán săn mồi (predatory HFT) phát hiện nhịp gửi lệnh và chạy trước (front-run) hoặc rút thanh khoản đúng chu kỳ. |
| **VWAP** (Volume-Weighted Average Price) | Chia khối lượng theo đường cong hồ sơ khối lượng lịch sử (thường hình chữ U: dày ở mở/đóng cửa, mỏng buổi trưa). | Giảm tác động tạm thời so với TWAP khi thanh khoản phân bố cực kỳ không đều trong ngày. | **Rủi ro ước lượng đường cong khối lượng (Volume Curve Estimation Risk):** Khi có tin bất ngờ hoặc biến động chế độ, hồ sơ khối lượng thực tế lệch mạnh khỏi trung bình lịch sử → thuật toán bán quá dày vào khung giờ thực tế mỏng, hoặc ôm lại lượng lớn cuối phiên gây trượt giá nặng. |
| **POV** (Percentage of Volume) | Khớp tỷ lệ cố định $\rho$ (ví dụ 10%) của khối lượng thị trường thực tế theo thời gian thực. | Tự thích nghi theo thanh khoản thật, không phụ thuộc dự báo tĩnh. | **Rủi ro bị câu (Participation Rate Gaming) & Vòng phản hồi:** Đối thủ đẩy khối lượng nhỏ để đẩy giá lên, ép thuật toán POV mua đuổi theo tỷ lệ cố định; nếu nhiều quỹ cùng chạy POV đồng hướng, tạo vòng lặp tự khuếch đại giá; đồng thời **không bảo đảm hoàn tất 100%** trước giờ đóng cửa (completion risk). |
| **Implementation Shortfall (IS)** | Cực tiểu hóa $\mathbb{E}[\text{Cost}] + \lambda \text{Var}(\text{Cost})$ so với giá quyết định ban đầu (arrival price) theo Almgren–Chriss [S97]. | Cân bằng tối ưu giữa tác động thị trường (impact) và rủi ro biến động khi chờ (timing risk); tự front-load khi $\lambda \sigma^2$ cao. | **Nhạy với tham số hóa tác động (Permanent vs Temporary Impact):** Ước lượng hàm impact trên chính dữ liệu khớp cũ bị thiên lệch chọn mẫu; khi có tín hiệu alpha ngắn hạn (drift $\alpha_t \neq 0$), quỹ đạo tĩnh phải nâng cấp lên điều khiển động (adaptive IS). |

---

## 4. Nguyên thủy Streaming $O(1)$ và Cơ chế Phần cứng Độ trễ thấp

Ở tầng HFT thực thi theo từng microsecond, một thuật toán toán học đúng nhưng viết ngây thơ về số học dấu phẩy động hoặc bố cục bộ nhớ sẽ **sai kết quả âm thầm** hoặc **mất hàng trăm nanosecond cho mỗi cache miss**.

### 4.1. Thuật toán Trực tuyến Welford (Welford's Online Algorithm) vs Khử Triệt tiêu

Giả sử bạn cần tính trung bình và phương sai trực tuyến cho tín hiệu chuẩn hóa z-score trên chuỗi giá hoặc timestamp độ lớn lớn (ví dụ giá BTC quanh $10^5$ hoặc timestamp nanosecond / chỉ số offset quanh $10^9$).

**Công thức một lượt ngây thơ (Naive One-Pass):**
$$s^2_{\text{naive}} = \frac{1}{n - 1} \left( \sum_{i=1}^n x_i^2 - \frac{1}{n} \left( \sum_{i=1}^n x_i \right)^2 \right)$$

Công thức này đúng về mặt đại số trên $\mathbb{R}$, nhưng **thảm họa trên IEEE 754 `float64`** (chỉ có 53 bit phần trị $\approx 15.95$ chữ số thập phân). Khi các số $x_i$ có trung bình lớn $M$ nhưng độ lệch nhỏ $\delta$, hai số hạng $\sum x_i^2$ và $(\sum x_i)^2 / n$ đều xấp xỉ $n M^2$. Trừ hai số cực lớn gần bằng nhau gây ra **khử triệt tiêu (catastrophic cancellation)**, xóa sạch phần thông tin phương sai, thậm chí cho ra **phương sai bằng $0.0$ hoặc số âm** (làm sập `sqrt()` thành `NaN` trên production!).

**Thuật toán Welford trực tuyến $O(1)$ bộ nhớ, $O(1)$ thời gian mỗi mẫu:**
Khởi tạo $n = 0$, $\mu_0 = 0$, $M_{2,0} = 0$. Với mỗi mẫu mới $x_n$:

$$\delta_1 = x_n - \mu_{n-1}$$
$$\mu_n = \mu_{n-1} + \frac{\delta_1}{n}$$
$$\delta_2 = x_n - \mu_n$$
$$M_{2,n} = M_{2,n-1} + \delta_1 \cdot \delta_2$$

Phương sai mẫu không chệch tại mọi bước $n \ge 2$ là $s_n^2 = \frac{M_{2,n}}{n - 1}$ (phương sai tổng thể $\sigma_n^2 = \frac{M_{2,n}}{n}$). Vì Welford luôn trừ trung bình chạy $\mu$ *trước* khi nhân, độ lớn của $\delta_1, \delta_2$ ở đúng thang đo của độ lệch chuẩn thay vì thang đo $M^2$, giữ được tính ổn định số học vượt trội và luôn bảo đảm $M_{2,n} \ge 0$ (vì $\delta_1 \delta_2 = \frac{n-1}{n} \delta_1^2 \ge 0$).

#### Ví dụ kiểm chứng IEEE 754 `float64` (Python-verified)

Xét tập 3 mẫu tổng hợp $x = [10^9 + 1.0,\ 10^9 + 2.0,\ 10^9 + 3.0]$. Giá trị toán học chính xác là $\mu = 10^9 + 2.0$, $M_2 = 2.0$, $s^2 = 1.0$, $\sigma^2 = \frac{2}{3} \approx 0.666667$:

- **Naive one-pass trong IEEE 754 `float64`:**
  - $\sum x_i = 3000000006.0$
  - $\sum x_i^2 = 3000000012000000000.0$ (vì $3 \times 10^{18} > 2^{53} \approx 9.007 \times 10^{15}$, các chữ số cuối chứa $1^2 + 2^2 + 3^2 = 14$ đã bị làm tròn mất hoàn toàn!)
  - Kết quả: $s^2_{\text{naive}} = \mathbf{0.0}$, $\sigma^2_{\text{naive}} = \mathbf{0.0}$ — **sai số tương đối 100%**!
- **Welford trong IEEE 754 `float64`:**
  - Bước 1 ($x_1 = 10^9 + 1.0$): $\mu_1 = 10^9 + 1.0$, $M_{2,1} = 0.0$.
  - Bước 2 ($x_2 = 10^9 + 2.0$): $\delta_1 = 1.0$, $\mu_2 = 10^9 + 1.5$, $\delta_2 = 0.5$, $M_{2,2} = 0.5$.
  - Bước 3 ($x_3 = 10^9 + 3.0$): $\delta_1 = 1.5$, $\mu_3 = 10^9 + 2.0$, $\delta_2 = 1.0$, $M_{2,3} = 0.5 + 1.5 = \mathbf{2.000000}$.
  - Kết quả: $s^2_{\text{Welford}} = \mathbf{1.000000}$, $\sigma^2_{\text{Welford}} = \mathbf{0.666667}$ — **chính xác tuyệt đối**!

*(Lưu ý cho cửa sổ trượt rolling window: Welford nguyên bản dùng cho cửa sổ tích lũy vô hạn; nếu muốn rolling variance trên cửa sổ $W$ phần tử mà vẫn tránh tích tụ sai số trừ bỏ phần tử cũ, cần định kỳ tái chuẩn hóa hoặc dùng cây phân đoạn / Two-Stack Queue kết hợp công thức gộp Chan's parallel Welford!)*

### 4.2. Hàng đợi Hai đầu Đơn điệu (Monotonic Deque) cho Min/Max Cửa sổ Trượt $O(1)$ Khấu hao

Trong lọc nhiễu tick, phát hiện đột biến biên độ (range breakout) hoặc giám sát drawdown ngắn hạn trên cửa sổ trượt $W$ tick (hoặc cửa sổ thời gian $\Delta T$), duyệt mảng $O(W)$ hay dùng heap $O(\log W)$ đều thừa chi phí trên hot path.

**Cơ chế Monotonic Deque (tìm Maximum trượt):** Duy trì một hàng đợi hai đầu chứa các cặp `(index/timestamp, value)` thỏa mãn hai bất biến:
1. Chỉ số tăng dần từ đầu (front) đến cuối (back).
2. Giá trị **giảm chặt** từ đầu đến cuối.

Khi phần tử mới $(i, x_i)$ đến:
1. **Loại hết hạn ở đầu (pop front):** Trong khi phần tử ở `front` nằm ngoài cửa sổ ($idx_{\text{front}} \le i - W$), loại khỏi `front`.
2. **Duy trì tính đơn điệu ở cuối (pop back):** Trong khi phần tử ở `back` có giá trị $\le x_i$, loại khỏi `back` (vì phần tử cũ hơn mà lại nhỏ hơn hoặc bằng $x_i$ sẽ *không bao giờ* còn cơ hội trở thành cực đại trong bất kỳ cửa sổ tương lai nào!).
3. **Đẩy vào cuối (push back):** Thêm $(i, x_i)$ vào `back`.
4. **Đọc kết quả $O(1)$:** Cực đại cửa sổ hiện tại chính là phần tử tại `front`.

**Chứng minh độ phức tạp $O(1)$ khấu hao (amortized):** Trên chuỗi dài $N$ tick, mỗi phần tử được đẩy vào deque đúng **1 lần** và bị lấy ra (từ `front` hoặc `back`) tối đa **1 lần** → tổng số thao tác trên cả chuỗi $\le 2N$. Nếu cài đặt trên mảng vòng tĩnh (fixed-capacity ring buffer kích thước lũy thừa của 2 với bitmask `idx & (CAP - 1)`), cấu trúc này **không cấp phát heap (zero-allocation)** và nằm gọn trong L1 cache.

#### Ví dụ kiểm chứng Monotonic Deque (Python-verified, $W = 3$)

Cho chuỗi giá tổng hợp `[102.0, 100.0, 101.0, 99.0, 103.0]`:
- $i = 0$ (`102.0`): deque `[(0, 102.0)]` → Max = `102.0`, Min = `102.0`.
- $i = 1$ (`100.0`): deque max `[(0, 102.0), (1, 100.0)]` → Max = `102.0`, Min = `100.0`.
- $i = 2$ (`101.0`): pop `(1, 100.0)` ở cuối vì $100.0 \le 101.0$ → deque max `[(0, 102.0), (2, 101.0)]` → Max = `102.0`, Min = `100.0`.
- $i = 3$ (`99.0`): pop `(0, 102.0)` ở đầu vì $0 \le 3 - 3 = 0$ → deque max `[(2, 101.0), (3, 99.0)]` → Max = `101.0`, Min = `99.0`.
- $i = 4$ (`103.0`): pop toàn bộ phần tử nhỏ hơn `103.0` → deque max `[(4, 103.0)]` → Max = `103.0`, Min = `99.0`.

### 4.3. Căn chỉnh Cache-Line (64B vs 128B), False Sharing và Cầu nối Hệ thống

Thuật toán $O(1)$ vẫn có thể sụp đổ hiệu năng nếu hai luồng (ví dụ: luồng đọc feed thị trường và luồng tính chiến lược/gửi lệnh) ghi vào hai biến độc lập nằm trên cùng một vùng gắn kết bộ nhớ đệm (coherency granule), gây ra hiện tượng **False Sharing** — liên tục vô hiệu hóa dòng cache qua giao thức MESI/MOESI [S100].

- **Bẫy kiến trúc 64B vs 128B:**
  - Trên x86-64, kích thước một cache line ở L1D là **64 byte** (`RTE_CACHE_LINE_SIZE = 64` ở mức L1 cơ bản [S100]).
  - Tuy nhiên, trên **Apple Silicon / nhiều hệ ARM64 hiện đại**, kích thước cache line vật lý là **128 byte**.
  - Quan trọng hơn: ngay cả trên **Intel x86-64**, bộ nạp trước không gian L2 (L2 adjacent cache-line spatial prefetcher) thường nạp theo **cặp 128 byte** (hai cache line liền kề). Nếu `head` và `tail` của một ring buffer chỉ cách nhau 64 byte, bộ nạp trước L2 vẫn có thể kéo nhầm dòng bên cạnh vào trạng thái chia sẻ/vô hiệu hóa chéo!
  - Chính vì lý do này, `crossbeam_utils::CachePadded<T>` trong Rust chủ động căn chỉnh `#[repr(align(128))]` trên cả `x86_64` lẫn `aarch64` (trong khi chỉ dùng 64 byte trên một số kiến trúc nhỏ hơn).
- **Khớp nối trọn vẹn với đường dẫn siêu thấp độ trễ (Ultra-Low-Latency Pipeline):**
  1. **Kernel Bypass UDP Multicast ([[68 - Kernel Bypass and CPU Isolation|68]]):** Nhận gói market data trực tiếp từ NIC vào userspace ring buffer qua DPDK/Solarflare Onload, bỏ qua ngắt nhân, chuyển ngữ cảnh và sao chép bộ nhớ sk_buff [S100].
  2. **Lock-free SPSC Ring Buffer ([[39 - LMAX Disruptor Deep Dive|39]]):** Tách producer (parser feed) và consumer (Hawkes/OFI/Welford engine) bằng bộ đệm vòng cố định với con trỏ `head`/`tail` được đệm 128B và chỉ dùng memory ordering `Acquire`/`Release` thay vì `SeqCst` hay mutex.
  3. **NUMA Pinning & Thread Isolation ([[84 - NUMA Memory and Compiler Deep Dive|84]]):** Ghim luồng nóng vào các core vật lý nằm trên **cùng socket NUMA** với khe PCIe của card mạng NIC (`isolcpus`, `nohz_full`, tắt SMT/Hyper-Threading cho core nóng) và cấp phát toàn bộ ring buffer/bảng sổ lệnh trên bộ nhớ cục bộ (local NUMA node) [S100].

---

## 5. Chế độ Hỏng hóc và Rủi ro Triển khai (Failure Modes)

1. **Rò rỉ / Mất gói UDP Multicast:** Một gói bị rơi khiến sổ lệnh lệch vĩnh viễn và tạo bước nhảy $\text{OFI}$ giả khổng lồ nếu không có bộ phát hiện lỗ hổng số thứ tự (sequence gap detector) kích hoạt trạng thái tạm ngưng giao dịch (halt & snapshot recovery).
2. **Tràn hoặc sai lệch nhãn thời gian (Clock Skew & Coalesced Timestamps):** Nếu nhiều lệnh liên tiếp nhận cùng một timestamp do độ phân giải đồng hồ thấp ($\Delta t = 0$), ước lượng MLE của quá trình Hawkes có thể hội tụ về $\beta \to \infty$ (chẩn đoán sai tỷ số phân nhánh $n$) nếu không xử lý tie-breaking hay giới hạn trên $\beta$.
3. **Chế độ tới hạn giả do phi dừng trong ngày (Intraday Seasonality):** Cường độ giao dịch mở cửa và đóng cửa cao gấp nhiều lần buổi trưa. Nếu khớp Hawkes với $\mu$ hằng số trên cả ngày, mô hình sẽ hiểu nhầm hình chữ U của $\mu(t)$ thành tự kích thích giả ($\hat{n} \to 1$)! Cần khử chu kỳ trong ngày (deseasonalize $\mu(t)$ hoặc dùng thời gian khối lượng) trước khi ước lượng $(\alpha, \beta)$ [S157].
4. **Chết ngầm do NaN / Subnormal Float trên Hot Path:** Trên CPU x86-64, tính toán với số **subnormal (denormal) floating-point** — dễ phát sinh khi $e^{-\beta \Delta t}$ suy giảm liên tục xuống $< 2.225 \times 10^{-308}$ trong trạng thái Hawkes yên tĩnh dài — có thể gây phạt trễ lên tới hàng trăm chu kỳ CPU nếu không bật cờ `FTZ/DAZ` (Flush-to-Zero / Denormals-Are-Zero) hoặc kẹp ngưỡng dưới (clamp `if R < 1e-15 { R = 0.0 }`).

---

## 6. Thang năng lực L0–L4

- **L0:** Phân biệt được quá trình Poisson với Hawkes [S157], OBI tĩnh với OFI động, 4 thuật toán thực thi TWAP/VWAP/POV/IS [S97], và nguyên nhân false sharing trên cache line [S100].
- **L1:** Tính tay được tỷ số phân nhánh $n = \alpha/\beta$, cập nhật đệ quy $O(1)$ của Hawkes, giá trị OFI khi giá đổi mức, từng bước Welford so với công thức ngây thơ, và trạng thái Monotonic Deque.
- **L2:** Tự cài đặt bộ cập nhật Hawkes $O(1)$, bộ tính OFI/Welford/Monotonic Deque không cấp phát heap trong Rust/C++ hoặc Python tham chiếu, có kiểm thử unit đối chứng lỗi dấu phẩy động và sequence gap (theo đề tại [[253 - Master Zero-Library and Systems Project Briefs|253]]).
- **L3:** Phát hiện các lỗi tinh vi: thiên lệch nội sinh giả $n \to 1$ do bỏ qua mùa vụ $\mu(t)$, hiện tượng subnormal float làm giật p99 latency, false sharing 128B do L2 spatial prefetcher, và rủi ro adverse selection khi đặt lệnh thụ động theo OBI/OFI.
- **L4:** Thiết kế kiến trúc pipeline end-to-end từ NIC → DPDK/Onload → SPSC Ring Buffer → Hawkes/OFI Engine → Pre-trade Risk → Order Gateway dưới ràng buộc ngân sách p99.9 latency và giới hạn rủi ro tồn kho độc lập.

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp cường độ tự kích thích Hawkes và bùng nổ khi α/β → 1.*

```mermaid
flowchart LR
    Tick["Trade / LOB Event"] --> W["Welford O(1) Mean/Var"]
    Tick --> DQ["Monotonic Deque Min/Max"]
    Tick --> H["Hawkes O(1) Decay Recursion"]
    H --> Gate{"alpha / beta < 1?"}
    Gate -->|Yes| Feat["Microstructure Alpha Vector"]
    Gate -->|No| Alert["Reject Unstable Fit"]
```

![Hình tổng hợp cường độ tự kích thích Hawkes và bùng nổ khi α/β → 1.](../assets/figures/13_hawkes_intensity_and_xgb_gain.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`hawkes-intensity`)](../docs/visual-lab/index.html#sim=hawkes-intensity)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 7. Câu hỏi Tự kiểm tra (Learner Self-Check)

1. Chứng minh bằng biến đổi đại số vì sao cập nhật đệ quy $R(t_k) = e^{-\beta(t_k - t_{k-1})}(1 + R(t_{k-1}))$ đúng cho nhân hàm mũ nhưng **không thể viết trực tiếp bằng một biến trạng thái vô hướng duy nhất** cho nhân luật lũy thừa $\phi(\Delta t) = c (1 + \Delta t)^{-\gamma}$.
2. Trong thực tế, nếu một trader ước lượng quá trình Hawkes trên toàn phiên 6.5 giờ với $\mu$ cố định và thu được $\hat{n} = 0.96$, bạn cần kiểm tra giả thuyết thay thế nào trước khi kết luận thị trường sắp bùng nổ nội sinh?
3. Tại sao công thức phương sai một lượt $\sum x_i^2 - (\sum x_i)^2 / n$ lại cho kết quả bằng `0.0` (hoặc âm) trên `[1e9 + 1.0, 1e9 + 2.0, 1e9 + 3.0]` trong `float64`, và tại sao Welford không mắc lỗi này?
4. Trong một vòng lặp SPSC Ring Buffer chạy trên máy chủ Intel x86-64 có kích thước L1 cache line là 64 byte, tại sao tách `head` và `tail` đúng 64 byte đôi khi vẫn gây sụt giảm thông lượng so với đệm 128 byte?
5. So sánh rủi ro bị khai thác (gaming) giữa thuật toán thực thi TWAP và POV; đề xuất một biện pháp giảm thiểu cho mỗi loại mà không phá vỡ mục tiêu thực thi.

---

## Từ khóa tìm kiếm (Keywords)

- `Hawkes process self-exciting cross-exciting branching ratio spectral radius O(1) recursive intensity`
- `Order book imbalance multi-level OBI Cont Kukanov Stoikov OFI adverse selection`
- `TWAP VWAP volume curve estimation risk POV participation gaming Almgren Chriss implementation shortfall`
- `Welford online variance catastrophic cancellation IEEE 754 float64 Chan parallel variance`
- `Monotonic deque sliding window min max amortized O(1) zero allocation ring buffer`
- `False sharing 64B vs 128B cache line alignment Intel L2 spatial prefetcher crossbeam CachePadded NUMA DPDK`

---

## Điều hướng tiếp theo

- Quay lại Hub: [[210 - Quantitative Algorithms and AI Blueprint Hub|210 - Quantitative Algorithms & AI Blueprint Hub]]
- Ôn lại cầu nối HFT & Hệ thống: [[172 - HFT Quant Models Inventory Execution and Queues|172]], [[39 - LMAX Disruptor Deep Dive|39]], [[68 - Kernel Bypass and CPU Isolation|68]], [[84 - NUMA Memory and Compiler Deep Dive|84]]
- Học tiếp Group C: [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing|213 - Portfolio Optimization, Risk Allocation & Derivatives Numerical Pricing]]
- Dự án & bài tập thực chiến: [[252 - Math Quant Distributed and Inference Practice Problems|252]], [[253 - Master Zero-Library and Systems Project Briefs|253]]
