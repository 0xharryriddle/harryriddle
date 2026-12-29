---
title: 203 - Discrete Probability First-Step Analysis and Martingales
tags: [math/probability, math/martingales, math/markov-chains, quant/foundations]
aliases: [Pillar 2 Discrete Probability, First-Step Analysis, Martingales and OST]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Trụ cột 2: Xác suất Rời rạc, Phân tích Bước Đầu (First-Step Analysis) và Martingales

## Tiên quyết, phạm vi và nguồn gốc

Đọc [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]] (đặc biệt tổ hợp và lôgarit), [[201 - Core Math for Quant and AI Hub]] và ôn khái niệm cơ bản về xác suất có điều kiện tại [[107 - Probability Statistics and Evidence Foundations]].

Nguồn đối chiếu trọng tâm: Harvard Stat 110 (Blitzstein & Hwang) [S137] và các khái niệm nền tảng về phân phối/bất định của NIST [S41][S43] (chi tiết phạm vi tại [[140 - Verified Source Register]]). Mọi ví dụ số học dưới đây là **dữ liệu tổng hợp (synthetic worked examples)** đã được kiểm chứng bằng Python và được thiết kế **khác dữ liệu** với các bài tập/câu hỏi phỏng vấn chưa giải trong [[251 - Master Onsite Diagnostic and Specialist Interview Questions]] và [[252 - Math Quant Distributed and Inference Practice Problems]].

---

## 1. Không gian Xác suất, Filtration và Cập nhật Bayes Thời gian thực

Một mô hình xác suất chặt chẽ đặt trên bộ ba $(\Omega, \mathcal{F}, P)$. Khi hệ thống tiến hóa theo các bước rời rạc $n = 0, 1, 2, \dots$, luồng thông tin tích lũy theo thời gian được mô hình hóa bằng một **filtration** (dãy các $\sigma$-đại số tăng dần):

$$\mathcal{F}_0 \subseteq \mathcal{F}_1 \subseteq \mathcal{F}_2 \subseteq \dots \subseteq \mathcal{F}$$

Nói trực quan: $\mathcal{F}_n$ là toàn bộ lịch sử đã quan sát tính đến thời điểm $n$ (giá, lệnh khớp, kết quả tung đồng xu đến bước $n$). Một biến ngẫu nhiên $X_n$ gọi là $\mathcal{F}_n$-đo được (adapted) nếu giá trị của nó hoàn toàn xác định khi biết lịch sử đến bước $n$ — không cần nhìn vào tương lai.

### Định lý Bayes dạng Odds và Cập nhật Tuần tự bằng Log-Odds

Với giả thuyết $H$ (ví dụ: lệnh lớn vừa vào sổ là từ nhà giao dịch có thông tin nội bộ — informed flow) và bằng chứng $E$ có $P(E) > 0$, định lý Bayes [S137]:

$$P(H \mid E) = \frac{P(E \mid H) P(H)}{P(E)}$$

Chia hai vế cho $P(\neg H \mid E)$ để triệt tiêu mẫu số chuẩn hóa $P(E)$ ta thu được dạng **Odds** cực gọn:

$$\underbrace{\frac{P(H \mid E)}{P(\neg H \mid E)}}_{\text{Posterior Odds}} = \underbrace{\frac{P(H)}{P(\neg H)}}_{\text{Prior Odds}} \times \underbrace{\frac{P(E \mid H)}{P(E \mid \neg H)}}_{\text{Likelihood Ratio } \mathrm{LR}(E)}$$

Nếu chuỗi tín hiệu $E_1, E_2, \dots, E_T$ **độc lập có điều kiện** theo giả thuyết $H$ và theo $\neg H$, lấy lôgarit hai vế biến phép cập nhật Bayes thành **phép cộng tuyến tính thời gian $O(1)$ mỗi sự kiện**:

$$\log \mathrm{Odds}_T = \log \mathrm{Odds}_0 + \sum_{t=1}^T \log \mathrm{LR}(E_t)$$

**Ví dụ tổng hợp 3.1 (đã kiểm chứng Python) — Cập nhật niềm tin Adverse Selection theo từng tín hiệu:**

Giả sử xác suất tiền nghiệm (prior) một dòng lệnh lớn là informed ($I$) là $P(I) = 0.20$, uninformed ($U$) là $P(U) = 0.80 \implies \mathrm{Odds}_0 = 0.20 / 0.80 = 0.25$. Xét tín hiệu $E$: giá mid-price dịch chuyển cùng chiều lệnh trong cửa sổ ngắn, với $P(E \mid I) = 0.75$ và $P(E \mid U) = 0.25$. Khi đó $\mathrm{LR}(E) = 0.75 / 0.25 = 3.0$ và $\mathrm{LR}(\neg E) = 0.25 / 0.75 = 1/3$:

| Bước quan sát | Tín hiệu | Phép nhân Odds | Posterior Odds | Xác suất hậu nghiệm $P(I \mid \text{data}) = \frac{\text{Odds}}{1 + \text{Odds}}$ |
|---|---|---|---|---|
| Khởi tạo | Chưa có | — | `0.2500` | `0.200000` |
| Bước 1 | $E_1$ (dương) | $0.25 \times 3.0$ | `0.7500` | $3/7 \approx 0.428571$ |
| Bước 2 | $E_2$ (dương, đl có đk) | $0.75 \times 3.0$ | `2.2500` | $9/13 \approx 0.692308$ |
| Bước 3 | $\neg E_3$ (âm) | $2.25 \times (1/3)$ | `0.7500` | $3/7 \approx 0.428571$ |

*Cảnh báo giả định:* Nếu $E_1$ và $E_2$ thực chất xuất phát từ cùng một cú sốc vĩ mô chung (vi phạm độc lập có điều kiện), việc nhân $\mathrm{LR}^2$ sẽ đếm đôi cùng một bằng chứng và khiến mô hình quá tự tin (overconfident posterior).

---

## 2. Kỳ vọng Có điều kiện, Tower Property và Định luật Phương sai Toàn phần

### Phân biệt $E[X \mid Y = y]$ và $E[X \mid Y]$

- $E[X \mid Y = y] = g(y)$ là một **con số xác định** ứng với giá trị cụ thể $y$.
- $E[X \mid Y] = g(Y)$ là một **biến ngẫu nhiên** phụ thuộc vào $Y$ [S137].

Về mặt hình học trong không gian $L^2$, $E[X \mid Y]$ chính là **hình chiếu trực giao** của $X$ xuống không gian các hàm của $Y$: nó là bộ dự báo $\hat{X} = h(Y)$ duy nhất cực tiểu hóa sai số bình phương trung bình $\mathbb{E}[(X - h(Y))^2]$!

### Hai định luật phân rã quan trọng nhất

1. **Tower Property (Law of Iterated Expectations / Adam's Law)** [S137]:
   $$\mathbb{E}\!\left[\mathbb{E}[X \mid Y]\right] = \mathbb{E}[X], \qquad \text{tổng quát hơn: } \mathbb{E}\!\left[\mathbb{E}[X \mid \mathcal{G}] \mid \mathcal{H}\right] = \mathbb{E}[X \mid \mathcal{H}] \quad (\mathcal{H} \subseteq \mathcal{G})$$
   (Thông tin nhỏ hơn luôn thắng khi lồng hai kỳ vọng có điều kiện.)
2. **Law of Total Variance (Eve's Law)** [S137]:
   $$\mathrm{Var}(X) = \underbrace{\mathbb{E}\!\left[\mathrm{Var}(X \mid Y)\right]}_{\text{phương sai trung bình trong từng trạng thái}} + \underbrace{\mathrm{Var}\!\left(\mathbb{E}[X \mid Y]\right)}_{\text{phương sai giữa các trung bình trạng thái}}$$

**Chứng minh gọn trên giấy trắng:** Đặt $M = \mathbb{E}[X \mid Y]$. Ta có $\mathrm{Var}(X \mid Y) = \mathbb{E}[X^2 \mid Y] - M^2$. Lấy kỳ vọng hai vế dùng Tower Property:

$$\mathbb{E}[\mathrm{Var}(X \mid Y)] = \mathbb{E}[X^2] - \mathbb{E}[M^2]$$

Mặt khác, $\mathrm{Var}(M) = \mathbb{E}[M^2] - (\mathbb{E}[M])^2 = \mathbb{E}[M^2] - (\mathbb{E}[X])^2$. Cộng hai phương trình vế theo vế, số hạng $\mathbb{E}[M^2]$ triệt tiêu sạch, còn lại đúng $\mathbb{E}[X^2] - (\mathbb{E}[X])^2 = \mathrm{Var}(X)$. $\blacksquare$

**Ví dụ tổng hợp 3.2 (đã kiểm chứng Python) — Phân rã Rủi ro PnL theo Regime Thị trường:**

Giả sử thị trường ở trạng thái `Calm` với xác suất $0.8$ (PnL ngày có $\mu_C = 10$, $\sigma_C^2 = 16$) hoặc trạng thái `Volatile` với xác suất $0.2$ ($\mu_V = -20$, $\sigma_V^2 = 400$):
- Kỳ vọng toàn phần: $\mathbb{E}[X] = 0.8(10) + 0.2(-20) = 8.00 - 4.00 = 4.00$.
- Phương sai trung bình trong từng regime: $\mathbb{E}[\mathrm{Var}(X \mid R)] = 0.8(16) + 0.2(400) = 12.80 + 80.00 = 92.80$.
- Phương sai do nhảy trung bình giữa hai regime: $\mathrm{Var}(\mathbb{E}[X \mid R]) = 0.8(10 - 4)^2 + 0.2(-20 - 4)^2 = 28.80 + 115.20 = 144.00$.
- Tổng phương sai: $\mathrm{Var}(X) = 92.80 + 144.00 = 236.80 \implies \mathrm{SD}(X) \approx 15.388307$.

*Bài học định lượng:* Chỉ tính trung bình có trọng số các phương sai cục bộ (`92.80`) sẽ **bỏ sót tới `60.8108%`** tổng rủi ro (`144.00 / 236.80`) sinh ra bởi sự dịch chuyển kỳ vọng khi đổi regime! Đồng thời, khi ước lượng xác suất xảy ra biến cố hay tần suất từ mẫu hữu hạn, phải giữ rõ các giả định của mô hình nhị thức [S43] và ý nghĩa coverage của khoảng tin cậy [S41].

---

## 3. Thống kê Thứ tự (Order Statistics)

Cho $X_1, X_2, \dots, X_n$ là các biến ngẫu nhiên liên tục i.i.d. có CDF $F(x)$ và PDF $f(x)$. Sắp xếp tăng dần thành $X_{(1)} \le X_{(2)} \le \dots \le X_{(n)}$.

### Phân phối của $X_{(k)}$

Để $X_{(k)}$ rơi vào lân cận $[x, x + dx]$, phải có đúng $k - 1$ biến nhỏ hơn $x$, 1 biến rơi vào $[x, x + dx]$ và $n - k$ biến lớn hơn $x$. Số cách chọn là $\frac{n!}{(k-1)!\,1!\,(n-k)!}$, dẫn tới PDF chính xác [S137]:

$$f_{X_{(k)}}(x) = \frac{n!}{(k - 1)!(n - k)!} [F(x)]^{k - 1} [1 - F(x)]^{n - k} f(x)$$

### Trường hợp chuẩn $U[0, 1]$ và Chứng minh Đối xứng trên Đường tròn

Khi $X_1, \dots, X_n \stackrel{\text{i.i.d.}}{\sim} U[0, 1]$ ($F(x) = x$, $f(x) = 1$ trên $[0, 1]$), mật độ trên trở thành đúng phân phối **Beta**:

$$X_{(k)} \sim \mathrm{Beta}(k, n - k + 1)$$

Do đó:

$$\mathbb{E}[X_{(k)}] = \frac{k}{n + 1}, \qquad \mathrm{Var}(X_{(k)}) = \frac{k(n - k + 1)}{(n + 1)^2 (n + 2)}$$

**Chứng minh đối xứng không cần tích phân (Blank-Sheet Gem):** Thả ngẫu nhiên $n + 1$ điểm độc lập đều nhau lên một đường tròn chu vi $1$, sau đó chọn 1 điểm làm mốc cắt $0$ để duỗi đường tròn thành đoạn $[0, 1]$. $n + 1$ khoảng trống giữa các điểm có phân phối giống hệt nhau do đối xứng quay và tổng độ dài bằng $1$, nên mỗi khoảng trống có kỳ vọng đúng bằng $\frac{1}{n + 1}$. Vì $X_{(k)}$ là tổng của $k$ khoảng trống đầu tiên, ta có ngay $\mathbb{E}[X_{(k)}] = \frac{k}{n + 1}$! $\blacksquare$

**Ví dụ tổng hợp 3.3 (đã kiểm chứng Python) — $n = 4$ biến i.i.d. $U[0, 1]$:**

| Thứ tự $k$ | Phân phối | Kỳ vọng $\mathbb{E}[X_{(k)}]$ | Phương sai $\mathrm{Var}(X_{(k)})$ |
|---|---|---|---|
| $k = 1$ (min) | $\mathrm{Beta}(1, 4)$ | `0.2000` | `0.026667` |
| $k = 2$ | $\mathrm{Beta}(2, 3)$ | `0.4000` | `0.040000` |
| $k = 3$ | $\mathrm{Beta}(3, 2)$ | `0.6000` | `0.040000` |
| $k = 4$ (max) | $\mathrm{Beta}(4, 1)$ | `0.8000` | `0.026667` |

Khoảng biến thiên kỳ vọng (expected range): $\mathbb{E}[X_{(4)} - X_{(1)}] = 0.8000 - 0.2000 = 0.6000 = \frac{n - 1}{n + 1}$. Đây cũng là trực giác gốc của **selection bias** khi chọn chiến lược tốt nhất trong $n$ backtest nhiễu (cực đại tăng mạnh theo $n$) và bài toán đặt giá tối ưu (bid shading) trong đấu giá kín (first-price vs second-price auction).

---

## 4. Phân tích Bước Đầu (First-Step Analysis — FSA) và Trạng thái Hấp thụ

**First-Step Analysis** là kỹ thuật mạnh nhất cho bài toán thời gian chạm đích (hitting time) và xác suất hấp thụ (absorption probability) trong các quá trình rời rạc [S137]. Thay vì liệt kê vô hạn đường đi, ta định nghĩa tập **trạng thái đủ (sufficient states)** phản ánh tiến độ hiện tại, rồi áp dụng định luật kỳ vọng toàn phần **ngay sau bước chuyển đầu tiên** để lập hệ phương trình tuyến tính hữu hạn.

### Ví dụ tổng hợp 3.4 (đã kiểm chứng Python) — Số lần tung đồng xu công bằng kỳ vọng tới mẫu `HH` so với `HT`

*(Lưu ý: Đây là ví dụ minh họa với mẫu 2 ký tự `HH` vs `HT`, hoàn toàn tách biệt với các bài toán mẫu dài hơn trong ngân hàng câu hỏi phỏng vấn [[251 - Master Onsite Diagnostic and Specialist Interview Questions]].)*

Tung liên tiếp một đồng xu công bằng ($P(H) = P(T) = 0.5$) độc lập. Cả `HH` và `HT` đều có xác suất xuất hiện trong 2 lần tung cố định là $0.25$, nhưng **số lần tung kỳ vọng để lần đầu thấy `HH` lớn hơn hẳn `HT`**!

#### Trường hợp A: Đợi mẫu `HH`
Định nghĩa trạng thái theo độ dài tiền tố dài nhất của `HH` đã khớp ở cuối chuỗi vừa tung:
- $S_0$: chưa khớp ký tự `H` nào (trạng thái khởi đầu, hoặc vừa ra `T`).
- $S_H$: lần tung ngay trước là `H`.
- $S_{HH}$: trạng thái hấp thụ (xong, cần thêm `0` bước).

Gọi $E_0, E_H$ là số lần tung kỳ vọng còn lại từ $S_0, S_H$. Phân tích bước đầu tiên:
- Từ $S_0$: tốn 1 lần tung; với xác suất $0.5$ ra `H` (sang $S_H$), với xác suất $0.5$ ra `T` (ở lại $S_0$):
  $$E_0 = 1 + 0.5 E_H + 0.5 E_0 \implies E_0 = 2 + E_H$$
- Từ $S_H$: tốn 1 lần tung; với xác suất $0.5$ ra `H` (đạt $S_{HH}$, còn $0$ bước), với xác suất $0.5$ ra `T` (**rơi sạch về $S_0$**):
  $$E_H = 1 + 0.5(0) + 0.5 E_0$$
- Thế $E_H$ vào phương trình trên: $E_0 = 2 + 1 + 0.5 E_0 \implies 0.5 E_0 = 3 \implies \mathbf{E_0 = 6}$, và $E_H = 4$.

#### Trường hợp B: Đợi mẫu `HT`
- Từ $S_0$: giống hệt trên: $E_0 = 1 + 0.5 E_H + 0.5 E_0 \implies E_0 = 2 + E_H$.
- Từ $S_H$: tốn 1 lần tung; với xác suất $0.5$ ra `T` (đạt $S_{HT}$, còn $0$ bước), với xác suất $0.5$ ra `H` (**GIỮ NGUYÊN trạng thái $S_H$**, không bị tụt về $S_0$!):
  $$E_H = 1 + 0.5 E_H + 0.5(0) \implies 0.5 E_H = 1 \implies E_H = 2$$
- Thế vào phương trình trên: $\mathbf{E_0 = 2 + 2 = 4}$!

#### Hợp nhất FSA với Ma trận Cơ bản (Fundamental Matrix) của Chuỗi Markov Hấp thụ

Viết ma trận chuyển giữa các trạng thái tạm thời (transient states) $[S_0, S_H]$ là $Q$. Khi đó vector số lần ghé thăm kỳ vọng các trạng thái tạm thời là **Fundamental Matrix** $N = (I - Q)^{-1}$, và vector thời gian chạm đích kỳ vọng là $\mathbf{E} = N \mathbf{1}$:

- Với `HH`: $Q_{HH} = \begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.0 \end{bmatrix} \implies N_{HH} = (I - Q_{HH})^{-1} = \begin{bmatrix} 4 & 2 \\ 2 & 2 \end{bmatrix} \implies \mathbf{E}_{HH} = N_{HH} \begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \end{bmatrix}$.
- Với `HT`: $Q_{HT} = \begin{bmatrix} 0.5 & 0.5 \\ 0.0 & 0.5 \end{bmatrix} \implies N_{HT} = (I - Q_{HT})^{-1} = \begin{bmatrix} 2 & 2 \\ 0 & 2 \end{bmatrix} \implies \mathbf{E}_{HT} = N_{HT} \begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 4 \\ 2 \end{bmatrix}$.

**Cơ chế cốt lõi:** Tính **tự gối đầu (self-overlap)** quyết định cái giá của một lần thất bại. Ở `HH`, mẫu có thể chồng lấn chính nó (`HHH` chứa hai lần `HH` liên tiếp), nhưng khi gặp sai ở bước cuối (`HT`) ta mất sạch tiến độ; trái lại ở `HT`, khi gặp sai ở bước cuối (`HH`), chữ `H` mới vẫn đóng vai trò điểm khởi đầu của `HT` nên ta không bao giờ lãng phí bước đó! Đây chính là cấu trúc máy trạng thái thất bại (failure-function automaton) của thuật toán KMP.

---

## 5. Chuỗi Markov Thời gian Rời rạc (Discrete-Time Markov Chains)

Chuỗi $\{X_n\}_{n \ge 0}$ trên không gian trạng thái rời rạc $\mathcal{S}$ thỏa **tính chất Markov** khi tương lai chỉ phụ thuộc hiện tại, không phụ thuộc đường đi quá khứ [S137]:

$$P(X_{n+1} = j \mid X_n = i, X_{n-1} = i_{n-1}, \dots, X_0 = i_0) = P_{ij}$$

Ma trận chuyển $P$ là ma trận ngẫu nhiên hàng (row-stochastic: $P_{ij} \ge 0$ và $\sum_j P_{ij} = 1$). Xác suất chuyển sau $m + n$ bước thỏa **phương trình Chapman–Kolmogorov**: $P^{(m+n)} = P^{(m)} P^{(n)} = P^{m+n}$.

### Các Tính chất Cấu trúc Quyết định Hành vi Dài hạn

1. **Bất khả quy (Irreducibility):** Mọi trạng thái $i, j \in \mathcal{S}$ đều đi tới nhau được sau hữu hạn bước ($P_{ij}^{(n)} > 0$ với một số $n \ge 0$ nào đó). Nếu chuỗi có từ 2 lớp đóng tách biệt trở lên, phân phối dài hạn phụ thuộc vào trạng thái ban đầu và không duy nhất.
2. **Phi tuần hoàn (Aperiodicity):** Chu kỳ của trạng thái $i$ là $d(i) = \gcd\{n \ge 1 : P_{ii}^{(n)} > 0\}$. Chuỗi phi tuần hoàn khi $d(i) = 1$ (điều kiện đủ đơn giản: có vòng tự chuyển $P_{ii} > 0$). Nếu tuần hoàn (ví dụ đồ thị hai phía $0 \leftrightarrow 1$), phân phối $P^n$ dao động mãi mãi và không hội tụ theo nghĩa từng bước.
3. **Phân phối dừng (Stationary Distribution):** Vector hàng xác suất $\pi$ ($\pi_i \ge 0, \sum_i \pi_i = 1$) thỏa:
   $$\pi P = \pi$$
   Nghĩa là $\pi^T$ là vector riêng trái ứng với trị riêng $\lambda_1 = 1$ của $P$.
4. **Định lý Ergodic cho Chuỗi Hữu hạn:** Nếu chuỗi Markov hữu hạn vừa **bất khả quy** vừa **phi tuần hoàn**, tồn tại duy nhất phân phối dừng $\pi$ và $\lim_{n \to \infty} P^n = \mathbf{1}\pi$ với tốc độ hội tụ hàm mũ được kiểm soát bởi **khoảng cách phổ (spectral gap)** $1 - |\lambda_2|$ (với $\lambda_2$ là trị riêng có mô-đun lớn thứ hai).
5. **Cân bằng chi tiết (Detailed Balance / Reversibility):** Nếu $\pi_i P_{ij} = \pi_j P_{ji}$ với mọi $i, j$, cộng hai vế theo $i$ lập tức suy ra $\sum_i \pi_i P_{ij} = \pi_j \sum_i P_{ji} = \pi_j$, tức $\pi$ chắc chắn là phân phối dừng! (Cơ sở trực tiếp của thuật toán Metropolis–Hastings / MCMC.)

**Ví dụ tổng hợp 3.5 (đã kiểm chứng Python) — Chuyển đổi Regime 2 Trạng thái & Tốc độ Trộn Phổ:**

Xét chuỗi chuyển đổi giữa trạng thái thị trường `Calm` (trạng thái 1) và `Stress` (trạng thái 2):

$$P = \begin{bmatrix} 0.9 & 0.1 \\ 0.3 & 0.7 \end{bmatrix}$$

- Chuỗi bất khả quy (mọi phần tử $> 0$) và phi tuần hoàn ($P_{11} = 0.9 > 0$).
- Giải cân bằng chi tiết $\pi_1 (0.1) = \pi_2 (0.3)$ và $\pi_1 + \pi_2 = 1 \implies \pi = [0.75, 0.25]$.
- Trị riêng của $P$: $\lambda_1 = 1.0$, $\lambda_2 = \mathrm{tr}(P) - 1 = 1.6 - 1.0 = 0.6$. Khoảng cách phổ $1 - |\lambda_2| = 0.4$, sai lệch so với phân phối dừng giảm đúng theo lũy thừa $(0.6)^t$:
  $$P^5 = \begin{bmatrix} 0.76944 & 0.23056 \\ 0.69168 & 0.30832 \end{bmatrix}, \qquad P^{10} \approx \begin{bmatrix} 0.751512 & 0.248488 \\ 0.745465 & 0.254535 \end{bmatrix}$$
  Lưu ý: Sau 5 bước từ trạng thái `Stress`, xác suất ở lại `Stress` vẫn là `0.30832` (cách xa `0.25`); phải tới khoảng 10 bước ma trận mới tiến gần phân phối dừng tới chữ số thứ hai (`0.254535`). Nếu $\lambda_2 = 0.99$ (chuỗi trộn chậm / metastability), giả định “đã đạt phân phối dừng” trong cửa sổ ngắn sẽ sai lệch hoàn toàn.

---

## 6. Martingales, Thời điểm Dừng, Định lý Dừng Tùy chọn (OST) và Đẳng thức Wald

### Định nghĩa Martingale và Stopping Time

Một dãy biến ngẫu nhiên $\{M_n\}_{n \ge 0}$ là một **martingale** đối với filtration $\{\mathcal{F}_n\}_{n \ge 0}$ nếu thỏa đồng thời cả 3 điều kiện:
1. $M_n$ là $\mathcal{F}_n$-đo được (adapted).
2. $\mathbb{E}[|M_n|] < \infty$ với mọi $n \ge 0$ (khả tích).
3. $\mathbb{E}[M_{n+1} \mid \mathcal{F}_n] = M_n$ (không có độ trôi dự báo được — trò chơi công bằng).

(Nếu dấu $=$ đổi thành $\ge$ ta có **submartingale**; đổi thành $\le$ ta có **supermartingale**.) Bằng quy nạp kết hợp Tower Property, với mọi thời gian cố định $n \ge 0$: $\mathbb{E}[M_n] = \mathbb{E}[M_0]$.

Một biến ngẫu nhiên nguyên không âm $\tau \in \{0, 1, 2, \dots\} \cup \{\infty\}$ là **thời điểm dừng (stopping time)** đối với $\{\mathcal{F}_n\}$ khi và chỉ khi:

$$\{\tau \le n\} \in \mathcal{F}_n \quad \forall n \ge 0$$

Nghĩa là quyết định “dừng tại bước $n$ hay đi tiếp” **chỉ được phép dùng thông tin đến bước $n$**. Ví dụ: “lần đầu tiên giá chạm ngưỡng cắt lỗ $L$” là một stopping time hợp lệ; ngược lại, “lần cuối cùng giá đạt đỉnh trong tuần này” **KHÔNG** phải stopping time vì đòi hỏi nhìn trước tương lai!

### Định lý Dừng Tùy chọn (Optional Stopping Theorem — OST)

Cho $\{M_n\}$ là một martingale và $\tau$ là một stopping time. Kết luận $\mathbb{E}[M_\tau] = \mathbb{E}[M_0]$ **KHÔNG tự động đúng** chỉ vì $P(\tau < \infty) = 1$! Nó được đảm bảo khi thỏa **ít nhất một** trong các điều kiện chính quy sau:
- **(a) $\tau$ bị chặn:** Tồn tại hằng số $C < \infty$ sao cho $\tau \le C$ hầu chắc chắn.
- **(b) Quá trình dừng bị chặn đều:** $P(\tau < \infty) = 1$ và tồn tại $K < \infty$ sao cho $|M_{\tau \wedge n}| \le K$ với mọi $n$.
- **(c) Kỳ vọng dừng hữu hạn và bước nhảy bị chặn đều:** $\mathbb{E}[\tau] < \infty$ và tồn tại $C < \infty$ sao cho $\mathbb{E}[|M_{n+1} - M_n| \mid \mathcal{F}_n] \le C$ hầu chắc chắn.
- **(d) Khả tích đều (Uniform Integrability):** Họ $\{M_{\tau \wedge n}\}_{n \ge 0}$ khả tích đều và $P(\tau < \infty) = 1$.

### Đẳng thức Wald (Wald's First Identity)

Cho $X_1, X_2, \dots$ i.i.d. với $\mathbb{E}[|X_1|] < \infty$, $\mu = \mathbb{E}[X_1]$, và $\tau$ là stopping time thỏa $\mathbb{E}[\tau] < \infty$. Đặt $M_n = \sum_{i=1}^n (X_i - \mu)$ — dễ kiểm tra $M_n$ là martingale với $M_0 = 0$ và bước nhảy $|M_{n+1} - M_n| = |X_{n+1} - \mu|$ có kỳ vọng có điều kiện bằng hằng số $\mathbb{E}[|X_1 - \mu|] < \infty$. Áp dụng OST điều kiện (c) thu được ngay:

$$\mathbb{E}[M_\tau] = 0 \iff \mathbb{E}\!\left[\sum_{i=1}^\tau X_i\right] = \mathbb{E}[\tau] \cdot \mathbb{E}[X_1]$$

### Ví dụ tổng hợp 3.6 (đã kiểm chứng Python) — Bài toán Phá sản (Gambler's Ruin) qua OST

Xét bước đi ngẫu nhiên $X_{n+1} = X_n + \xi_{n+1}$ với $P(\xi = +1) = p$, $P(\xi = -1) = q = 1 - p$, vốn ban đầu $X_0 = a = 3$, hai rào hấp thụ tại $0$ (phá sản) và $N = 10$ (mục tiêu), stopping time $\tau = \inf\{n \ge 0 : X_n \in \{0, 10\}\}$.

#### 1. Trường hợp đối xứng ($p = q = 0.5$)
- **Xác suất thắng $P(X_\tau = N)$:** $M_n = X_n$ là martingale bị chặn chặt trong $[0, 10]$ và $P(\tau < \infty) = 1$ (thỏa OST điều kiện (b)). Do đó:
  $$a = \mathbb{E}[X_0] = \mathbb{E}[X_\tau] = N \cdot P(X_\tau = N) + 0 \cdot P(X_\tau = 0) \implies P(X_\tau = 10) = \frac{a}{N} = \frac{3}{10} = 0.300000$$
- **Thời gian chơi kỳ vọng $\mathbb{E}[\tau]$:** Xét martingale bậc hai $Y_n = X_n^2 - n$. Kiểm tra tính martingale:
  $$\mathbb{E}[Y_{n+1} \mid \mathcal{F}_n] = \mathbb{E}[(X_n + \xi_{n+1})^2 - (n + 1) \mid \mathcal{F}_n] = X_n^2 + 2X_n \underbrace{\mathbb{E}[\xi_{n+1}]}_{0} + \underbrace{\mathbb{E}[\xi_{n+1}^2]}_{1} - n - 1 = X_n^2 - n = Y_n$$
  Áp dụng OST cho quá trình cắt cụt $Y_{\tau \wedge m}$ rồi cho $m \to \infty$ (dùng hội tụ bị chặn cho $X_{\tau \wedge m}^2 \le N^2$ và hội tụ đơn điệu cho $\tau \wedge m \uparrow \tau$):
  $$\mathbb{E}[X_\tau^2] - \mathbb{E}[\tau] = X_0^2 \implies \mathbb{E}[\tau] = N^2 \cdot \frac{a}{N} - a^2 = a(N - a) = 3 \times (10 - 3) = 21$$

#### 2. Trường hợp bất đối xứng ($p = 0.4, q = 0.6$, bất lợi cho người chơi)
$X_n$ không còn là martingale. Ta tìm hằng số $r \neq 1$ để **martingale hàm mũ** $M_n = r^{X_n}$ thỏa $\mathbb{E}[r^{X_{n+1}} \mid \mathcal{F}_n] = r^{X_n}$:

$$p r + q r^{-1} = 1 \implies p r^2 - r + q = 0 \implies (r - 1)(pr - q) = 0 \implies r = \frac{q}{p} = \frac{0.6}{0.4} = 1.5$$

Vì $M_{\tau \wedge n} \in [1, 1.5^{10}]$ bị chặn đều (thỏa OST điều kiện (b)):

$$1.5^3 = \mathbb{E}[M_\tau] = 1.5^{10} P(X_\tau = 10) + 1.5^0 (1 - P(X_\tau = 10))$$

$$P(X_\tau = 10) = \frac{1.5^3 - 1}{1.5^{10} - 1} = \frac{2.375}{56.6650390625} \approx 0.041913$$

Dùng đẳng thức Wald cho $X_\tau - X_0 = \sum_{i=1}^\tau \xi_i$ với $\mathbb{E}[\xi_1] = p - q = -0.2$:

$$\mathbb{E}[\tau] = \frac{\mathbb{E}[X_\tau] - a}{p - q} = \frac{a - N \cdot P(X_\tau = N)}{q - p} = \frac{3 - 10 \times 0.041913}{0.2} \approx 12.904352$$

*(Cả hai kết quả `0.041913` và `12.904352` đã được đối chiếu trùng khớp tới 6 chữ số thập phân với nghiệm ma trận $(I - Q)^{-1}$ bằng Python!)*

---

## 7. Khi nào Optional Stopping Theorem Sụp đổ? — Giải phẫu Cái bẫy Gấp thếp (Martingale Doubling Strategy)

Một câu hỏi kinh điển bóc trần lỗ hổng hiểu biết về OST:

> *Trong trò chơi tung đồng xu công bằng ($p = 0.5$), người chơi cược $1$ ở ván 1; mỗi lần thua lại nhân đôi tiền cược ($2, 4, 8, \dots, 2^{k-1}$) cho đến lần đầu tiên thắng ($\tau$) rồi dừng hẳn. Rõ ràng $P(\tau < \infty) = 1$, thậm chí $\mathbb{E}[\tau] = 2 < \infty$, và tại thời điểm dừng tài sản luôn tăng chắc chắn $+1$: $W_\tau = W_0 + 1$. Vậy $\mathbb{E}[W_\tau] = W_0 + 1 \neq W_0 = \mathbb{E}[W_0]$ — phải chăng có thể đánh bại trò chơi công bằng?*

### Tại sao OST thất bại dù $P(\tau < \infty) = 1$ và $\mathbb{E}[\tau] = 2 < \infty$?

Kiểm tra lần lượt cả 4 điều kiện đủ của OST đối với quá trình tài sản $W_n$ (vốn là một martingale thực thụ trên trò chơi công bằng):
- Điều kiện (a) **vi phạm:** $\tau$ không bị chặn trên (chuỗi thua có thể dài tùy ý).
- Điều kiện (b) **vi phạm:** tài sản lỗ lũy kế trước khi thắng là $1 - 2^n \to -\infty$, không bị chặn đều.
- Điều kiện (c) **vi phạm:** dù $\mathbb{E}[\tau] = 2 < \infty$, bước nhảy tại ván $n+1$ khi chưa dừng có độ lớn $|W_{n+1} - W_n| = 2^n \to \infty$, **không bị chặn đều**!
- Điều kiện (d) **vi phạm:** họ $\{W_{\tau \wedge n}\}$ **không khả tích đều (not uniformly integrable)** — ở bước $n$, xác suất đuôi $2^{-n}$ nhân với khoản lỗ $-(2^n - 1)$ luôn gánh trọn một khối kỳ vọng âm $-1 + 2^{-n}$ trôi ra vô cực khi $n \to \infty$!

### Ví dụ tổng hợp 3.7 (đã kiểm chứng Python) — Cắt cụt với Hạn mức Vốn $K = 10$ Vòng

Trong thế giới thực, mọi tài khoản đều có giới hạn vốn hoặc giới hạn ký quỹ. Giả sử bạn chỉ đủ vốn chịu tối đa $K = 10$ vòng thua liên tiếp (dừng tại $\tau \wedge 10$ — lúc này thời điểm dừng **bị chặn bởi 10**, nên OST **lập tức có hiệu lực trở lại!**):
- Tiền cược lớn nhất ở ván thứ 10: $2^9 = 512$.
- Tổng lỗ tích lũy nếu gặp 10 mặt `T` liên tiếp: $1 + 2 + \dots + 512 = 2^{10} - 1 = 1023$.
- Xác suất cháy tài khoản: $p_{\text{ruin}} = 2^{-10} = \frac{1}{1024} \approx 0.00097656$ (gần `0.1%`).
- Xác suất thắng `+1`: $\frac{1023}{1024} \approx 0.99902344$ (`99.9%` số phiên có lãi!).
- **Kỳ vọng PnL thực sự:**
  $$\mathbb{E}[W_{\tau \wedge 10} - W_0] = \frac{1023}{1024}(+1) + \frac{1}{1024}(-1023) = 0.000000$$
- **Độ lệch chuẩn PnL:** $\mathrm{SD}(W_{\tau \wedge 10} - W_0) \approx 31.984371$!

Đây là giải phẫu toán học trần trụi nhất của mọi chiến lược **“nhặt xu trước xe lu” (picking up pennies in front of a steamroller)**: win-rate `99.9%` tạo ảo giác Sharpe đẹp trong các cửa sổ mẫu ngắn, nhưng toàn bộ lợi nhuận dương chỉ là vay mượn từ xác suất phá sản ở đuôi âm.

---

## 8. Những Lỗi Giả định Phổ biến trong Thực tế Quant & AI

1. **Nhầm Non-Stopping Time với Stopping Time (Look-Ahead Bias):** Trong backtest, đặt điều kiện thoát lệnh kiểu “bán ở đỉnh của phiên” hoặc dùng dữ liệu cuối ngày để lọc giao dịch đầu ngày là vi phạm tính $\mathcal{F}_n$-đo được, khiến kỳ vọng ảo dương ngay cả trên bước đi ngẫu nhiên thuần túy.
2. **Vi phạm độc lập có điều kiện trong Bayes Filter:** Cập nhật lặp lại các đặc trưng tương quan cao như thể chúng độc lập làm xác suất hậu nghiệm nhanh chóng bão hòa về `0` hoặc `1`.
3. **Dùng phân phối dừng $\pi$ cho chuỗi trộn chậm (Slow Mixing):** Khi $|\lambda_2| \approx 0.995$, chuỗi mất hàng trăm bước để quên trạng thái đầu; lấy $\pi$ thay cho $P^k$ trong dự báo ngắn hạn sẽ đánh giá sai rủi ro chuyển đổi regime.
4. **Dùng công thức đối xứng khi có phí giao dịch (Slippage/Fee Drift):** Chỉ cần phí giao dịch nhỏ làm $p$ trượt từ `0.50` xuống `0.48`, xác suất chạm mục tiêu trong bài toán Gambler's Ruin sụp đổ theo hàm mũ của $(q/p)^N$ như Ví dụ 3.6 đã chứng minh.

---

## 9. Thang Năng lực L0–L4 cho Trụ cột 2

| Level | Năng lực cần chứng minh |
|---|---|
| **L0** | Tính xác suất có điều kiện, chuyển đổi qua lại giữa xác suất và odds, không nhầm $P(A \mid B)$ với $P(B \mid A)$ hay win-rate với kỳ vọng |
| **L1** | Tự chứng minh trên giấy trắng Law of Total Variance, kỳ vọng $U[0, 1]$ order statistics, thiết lập hệ First-Step Analysis và giải phân phối dừng $\pi P = \pi$ |
| **L2** | Nhận diện đúng martingale ẩn ($X_n$, $X_n^2 - n$, $(q/p)^{X_n}$), kiểm tra đủ điều kiện OST trước khi áp dụng, và hợp nhất FSA với Fundamental Matrix $(I - Q)^{-1}$ bằng code Zero-Library |
| **L3** | Phân tích tốc độ trộn qua khoảng cách phổ $1 - \lvert\lambda_2\rvert$, phát hiện look-ahead / non-stopping-time bias trong quy trình nghiên cứu định lượng và lượng hóa tail risk của chiến lược bất đối xứng |
| **L4** | Thiết kế hệ thống mô hình hóa trạng thái rời rạc & kiểm soát rủi ro phá sản gắn chặt với ràng buộc vốn, thanh khoản và độ bất định tham số |

---

## Minh họa trực quan và Mô phỏng tương tác

> *Hình tổng hợp xác suất hấp thụ Gambler's Ruin trong chuỗi Markov.*

```mermaid
flowchart LR
    S0["State k"] -->|"p"| SP["State k+1"]
    S0 -->|"1-p"| SM["State k-1"]
    SP --> FSA["First-Step Linear System"]
    SM --> FSA
    FSA --> OST["Martingale / OST Check (Bounded!)"]
```

![Hình tổng hợp xác suất hấp thụ Gambler's Ruin trong chuỗi Markov.](../assets/figures/09_markov_fwer_multiple_testing.svg)

- **Mô phỏng tương tác (offline):** [Mở mô phỏng trực tiếp (`markov-gambler`)](../docs/visual-lab/index.html#sim=markov-gambler)
- **Thư viện đầy đủ:** [Xem toàn bộ 22 hình SVG](../docs/visual-lab/gallery.html)

---
## 10. Tự kiểm tra người học (Learner Self-Checks)

1. Chứng minh không cần nhìn tài liệu đẳng thức $\mathrm{Var}(X) = \mathbb{E}[\mathrm{Var}(X \mid Y)] + \mathrm{Var}(\mathbb{E}[X \mid Y])$. Trong quản trị rủi ro đa regime, nếu bỏ qua số hạng thứ hai thì sai lệch đi theo chiều nào (đánh giá thấp hay cao rủi ro)?
2. Tại sao với $n$ biến $U[0, 1]$ độc lập, $\mathbb{E}[X_{(k)}] = \frac{k}{n + 1}$ chứ không phải $\frac{k}{n}$? Kiểm tra tại trường hợp biên $n = 1, k = 1$.
3. Giải thích bằng lời vì sao mẫu `HT` cần trung bình `4` lần tung đồng xu công bằng trong khi `HH` cần `6` lần, dù cả hai đều có xác suất $0.25$ trong 2 lần tung đầu.
4. Trong bài toán Gambler's Ruin bất đối xứng ($p \neq q$), tại sao $(q/p)^{X_n}$ là một martingale? Kiểm tra điều kiện nào của OST đảm bảo ta được phép viết $\mathbb{E}[(q/p)^{X_\tau}] = (q/p)^a$.
5. Nêu chính xác lý do tại sao chiến lược gấp thếp không vi phạm Optional Stopping Theorem, và chuyện gì xảy ra ngay lập tức khi có giới hạn vốn hữu hạn $K$ vòng.

---

## Từ khóa tra cứu (Search Keywords)

`"Bayes odds form log-likelihood ratio sequential updating"`, `"conditional expectation L2 projection tower property"`, `"law of total variance Eve's law Adam's law"`, `"order statistics uniform Beta distribution symmetry proof"`, `"first-step analysis absorbing Markov chain fundamental matrix"`, `"irreducible aperiodic Markov chain stationary distribution spectral gap"`, `"martingale optional stopping theorem uniform integrability"`, `"Gambler's ruin exponential martingale Wald identity"`, `"martingale doubling strategy ruin probability negative skew"`.

## Điều hướng tiếp theo

- Trụ cột trước: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]]
- Trụ cột kế tiếp: [[204 - Applied Statistics Multiple Testing and ML Theory]] và [[205 - Information Theory Entropy KL Divergence and Fisher Information]]
- Nối lên giải tích ngẫu nhiên liên tục: [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]]
- Thử sức chẩn đoán onsite & bài tập thuần (không lời giải): [[251 - Master Onsite Diagnostic and Specialist Interview Questions]], [[252 - Math Quant Distributed and Inference Practice Problems]], [[253 - Master Zero-Library and Systems Project Briefs]]
- Trở về Hub Toán: [[201 - Core Math for Quant and AI Hub]]
