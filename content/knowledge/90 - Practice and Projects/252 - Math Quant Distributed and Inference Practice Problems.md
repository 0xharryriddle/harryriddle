---
title: 252 - Math Quant Distributed and Inference Practice Problems
tags: [learning/practice, assessment/problem-only, quant/algorithms, distributed/systems, ai/inference]
aliases: [Math Quant Distributed and Inference Practice, Master 20 Practice Problems]
created: 2026-12-17
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Ngân hàng 20 Bài tập Thực hành Toán, Quant, Hệ Phân tán và AI Inference (Chỉ Đề)

Bộ **20 bài tập thực hành không đáp án** chia đều theo 5 cấp năng lực L0–L4, nối trực tiếp lý thuyết từ `200`–`244` sang thực hành phân tích, tính toán kiểm chứng và mô phỏng ngoại tuyến. Đọc [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]], [[130 - Practice and Projects Hub]] và [[133 - Submission and Assessment Rubric]] trước khi làm bài. Mọi dữ liệu trong đề đều là **dữ liệu tổng hợp (synthetic)** và chạy hoàn toàn offline; người học tự xây bảng tính, chứng minh hoặc mã kiểm chứng của riêng mình, không dựa trên lời giải có sẵn.

---

## PR-L0-06 — Kiểm tra Kích thước Ma trận và Hạng qua Phân tích SVD

Level: L0. Tiên quyết: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]].

Bối cảnh và input: Cho một chuỗi biến đổi tuyến tính tổng hợp trong một khối mạng nơ-ron đơn giản gồm đầu vào $X$ có kích thước `32 x 12`, ma trận trọng số $W_1$ kích thước `12 x 8`, ma trận trọng số $W_2$ kích thước `8 x 4` và vector độ lệch $b_2$ kích thước `4`. Ngoài ra, cho ma trận đặc trưng tổng hợp $A$ kích thước `5 x 4` có ba hàng đầu độc lập tuyến tính, hàng thứ tư là tổ hợp tuyến tính của hai hàng đầu và hàng thứ năm là bản sao của hàng thứ nhất; người học tự tạo một ma trận số cụ thể thỏa ràng buộc này (hạng đại số bằng `3`) cùng ma trận nhiễu $A_{\text{noisy}} = A + \epsilon E$ với $\epsilon = 1e-6$.

Yêu cầu và đầu ra: Kiểm tra tính hợp lệ kích thước và số phép nhân–cộng (MACs) của biểu thức $Y = (X W_1) W_2 + \mathbf{1} b_2^T$, chỉ rõ hình dạng từng tensor trung gian. Với ma trận $A$ và $A_{\text{noisy}}$, tính phân tích SVD, xác định hạng lý thuyết, hạng số học theo ngưỡng dung sai tự chọn và phân tích sai số tái tạo Frobenius khi cắt về hạng `1`, `2` và `3`.

Tình huống lỗi: Nhầm thứ tự nhân ma trận gây lệch chiều; cộng broadcast sai trục của $b_2$; dùng ngưỡng bằng `0.0` tuyệt đối khiến hạng số học của $A_{\text{noisy}}$ bị nhảy sai.

Tiêu chí nghiệm thu: Công bố rõ bộ ma trận tổng hợp và công cụ tính toán; mọi chiều tensor và tổng FLOPs truy xuất được tới công thức; chỉ rõ ngưỡng cắt giá trị kỳ dị (singular value threshold) và giải thích sự khác biệt giữa hạng đại số với hạng số học.

Keywords: “matrix dimension compatibility broadcast”, “SVD numerical rank tolerance”, “Frobenius norm low-rank error”, “FLOPs MACs matrix multiplication”.

## PR-L0-07 — Cập nhật Tỷ số Odds Bayes và Thống kê Thứ tự

Level: L0. Tiên quyết: [[203 - Discrete Probability First-Step Analysis and Martingales]].

Bối cảnh và input: Một cảm biến phát hiện chế độ thị trường biến động cao (High-Vol Regime, giả thuyết $H_1$) có tỷ lệ xuất hiện tiên nghiệm $P(H_1) = 0.08$ và chế độ bình thường $H_0$ có $P(H_0) = 0.92$. Trong mô hình tổng hợp, khi $H_1$ xảy ra thì cờ cảnh báo bật với xác suất `0.85`, còn khi $H_0$ xảy ra thì cờ cảnh báo báo nhầm với xác suất `0.10`; giả sử các tín hiệu cờ qua `3` cửa sổ kế tiếp độc lập có điều kiện theo từng giả thuyết. Phần hai xét $n = 4$ độ trễ độc lập tổng hợp $X_1, X_2, X_3, X_4 \sim \text{Uniform}[0, 10]$ (đơn vị ms) của `4` truy vấn song song.

Yêu cầu và đầu ra: Lập bảng cập nhật từng bước theo cả dạng xác suất lẫn dạng tỷ số odds khi quan sát chuỗi tín hiệu tổng hợp `[Alert, No-Alert, Alert]`. Với `4` truy vấn song song, tính hàm phân phối tích lũy (CDF), mật độ xác suất (PDF) và kỳ vọng của độ trễ cực đại $X_{(4)}$ (thời gian hoàn tất fan-out) và độ trễ cực tiểu $X_{(1)}$ (thời gian phản hồi nhanh nhất), đồng thời đối chiếu bằng mô phỏng Monte Carlo độc lập với hạt giống cố định (fixed seed).

Tình huống lỗi: Cộng xác suất trực tiếp thay vì nhân likelihood ratio; quên điều kiện độc lập có điều kiện khi chuỗi tín hiệu có tự tương quan; nhầm $X_{(4)}$ với trung bình cộng bốn truy vấn.

Tiêu chí nghiệm thu: Đường dẫn cập nhật từng bước khớp giữa dạng xác suất và dạng odds; công thức giải tích của $X_{(1)}, X_{(4)}$ khớp giá trị giải tích và mô phỏng Monte Carlo với số mẫu, hệ số khoảng tin cậy và seed đã công bố; nêu rõ hậu quả nếu giả định độc lập giữa các tín hiệu bị vi phạm.

Keywords: “sequential Bayesian updating odds ratio”, “likelihood ratio base rate”, “order statistics minimum maximum uniform”, “Monte Carlo convergence standard error”.

## PR-L0-08 — Đối chiếu Vết Đồng hồ Vật lý, Lamport Clock và Vector Clock

Level: L0. Tiên quyết: [[221 - Time Clocks Ordering and Impossibility Results]].

Bối cảnh và input: Cho một kịch bản tổng hợp gồm `3` tiến trình phân tán $P_1, P_2, P_3$ trao đổi `8` sự kiện (gồm sự kiện cục bộ, gửi thông điệp và nhận thông điệp) trong khoảng thời gian `100` ms, trong đó đồng hồ vật lý NTP của $P_2$ đang chạy chậm hơn $P_1$ đúng `18` ms và có một thông điệp từ $P_1$ tới $P_2$ mất độ trễ mạng chỉ `4` ms (khiến timestamp tường lúc nhận nhỏ hơn lúc gửi). Người học lập sơ đồ thời gian đầy đủ cho `8` sự kiện gồm ít nhất `2` cặp có quan hệ nhân quả bắc cầu và `2` cặp sự kiện đồng thời (concurrent).

Yêu cầu và đầu ra: Gán đồng thời ba loại nhãn cho từng sự kiện trong kịch bản: (1) timestamp vật lý (có clock skew), (2) giá trị Lamport Clock vô hướng, và (3) nhãn Vector Clock kích thước `3`. Từ bảng nhãn thu được, phân loại mọi cặp sự kiện thành quan hệ xảy ra trước ($a \to b$), xảy ra sau ($b \to a$), hoặc đồng thời ($a \parallel b$).

Tình huống lỗi: Đọc sai chiều quan hệ từ Lamport Clock ($L(a) < L(b)$ không suy ra $a \to b$); quên tăng thành phần cục bộ khi nhận thông điệp trong Vector Clock; dùng timestamp vật lý để kết luận nhân quả.

Tiêu chí nghiệm thu: Toàn bộ quy tắc cập nhật Lamport và Vector Clock đúng ở mọi sự kiện; chỉ ra ít nhất một cặp sự kiện có $L(a) < L(b)$ nhưng thực chất đồng thời; chứng minh trên vết dữ liệu vì sao đồng hồ vật lý gây đảo ngược thứ tự gửi–nhận.

Keywords: “Lamport clock partial ordering”, “Vector clock concurrency detection”, “NTP clock skew causality inversion”, “happens-before space-time diagram”.

## PR-L0-09 — Cường độ Tính toán GPU Roofline và Định cỡ Bộ nhớ KV Cache

Level: L0. Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]].

Bối cảnh và input: Xét một cấu hình GPU tổng hợp có hiệu năng tính toán đỉnh FP16 bằng `312` TFLOPs/s và băng thông HBM bằng `2.0` TB/s (tương đương `2000` GB/s). Xét một mô hình Transformer tổng hợp cấu hình `32` tầng (layers), chiều ẩn $d_{\text{model}} = 4096$, `32` query heads với $d_{\text{head}} = 128$, so sánh hai phương án kiến trúc attention: MHA (`32` KV heads) và GQA (`8` KV heads), lưu trữ trọng số và KV Cache ở định dạng `2` byte mỗi tham số (FP16/BF16). Giả định tải phục vụ có độ dài ngữ cảnh `4096` token và so sánh kích thước batch `B = 1`, `B = 16` và `B = 128`.

Yêu cầu và đầu ra: Tính điểm giao cắt (ridge point) tính theo `FLOPs/Byte` của GPU tổng hợp trên. Tính dung lượng KV Cache (tính theo GB) cho từng phương án MHA và GQA tại các mức batch `1`, `16`, `128`. Ước lượng Arithmetic Intensity của một phép nhân tuyến tính chiếu $Q$ kích thước `[B, 4096] x [4096, 4096]` trong pha decode (1 token mới mỗi request) và xác định từng cấu hình batch đang thuộc vùng memory-bound hay compute-bound theo giả định byte accounting đã công bố: residency của trọng số, đọc/ghi activation, độ chính xác output và overhead kernel; phân loại là có điều kiện, không phải đo GPU thật.

Tình huống lỗi: Nhầm đơn vị `GB` (hệ 10) với `GiB` (hệ 2) mà không khai báo quy ước; quên hệ số `2` cho cả khóa $K$ và giá trị $V$ khi tính KV Cache; quên hệ số `2` (nhân và cộng) trong công thức `2 M N K` của GEMM.

Tiêu chí nghiệm thu: Mọi đơn vị và quy ước hệ 10/hệ 2 được chốt rõ từ đầu; công thức KV Cache và Arithmetic Intensity tách bạch rõ tham số; kết luận vùng Roofline gắn chặt với điểm giao cắt đã tính và nêu rõ giả định không tính overhead kernel launch hoặc phân mảnh.

Keywords: “GPU Roofline ridge point FLOPs per byte”, “KV cache memory sizing MHA vs GQA”, “decode GEMM arithmetic intensity batch size”, “memory-bound compute-bound classification”.

---

## PR-L1-06 — Phân tích Cholesky và Kiểm định Jacobian bằng Sai phân Hữu hạn

Level: L1. Tiên quyết: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]].

Bối cảnh và input: Cho một ma trận đối xứng tổng hợp $S_1$ kích thước `4 x 4` dương xác định có số điều kiện trung bình, một ma trận đối xứng $S_2$ gần suy biến với trị riêng nhỏ nhất bằng `-1e-4`, và một hàm vector phi tuyến tổng hợp $f(x) = W_2 \tanh(W_1 x + b_1)$ với $x \in \mathbb{R}^4$, $W_1 \in \mathbb{R}^{3 \times 4}$, $W_2 \in \mathbb{R}^{2 \times 3}$ có bộ trọng số cố định do người học công bố. Không dùng hàm `cholesky` hay `autograd` có sẵn của thư viện để thực hiện phần tính lõi.

Yêu cầu và đầu ra: Tự cài đặt thuật toán phân tích Cholesky $S = L L^T$ (công bố mã nguồn hoặc bảng bước tính) cho $S_1$ và kiểm tra sai số tái tạo $\|S_1 - L L^T\|_F$, đồng thời chỉ rõ cơ chế phát hiện sớm và báo lỗi khi chạy trên $S_2$. Tự rút ra công thức Jacobian giải tích $J_{\text{analytic}}(x) = \partial f / \partial x \in \mathbb{R}^{2 \times 4}$ bằng quy tắc dây chuyền ma trận và đối chiếu với sai phân trung tâm (central finite difference) qua dải bước nhảy $h \in \{1e-2, 1e-4, 1e-6, 1e-8, 1e-12\}$.

Tình huống lỗi: Lấy căn bậc hai của số âm hoặc `0` sinh `NaN` mà không trả lỗi có cấu trúc; dùng sai phân tiến (forward difference) có sai số cắt bậc $\mathcal{O}(h)$ thay vì trung tâm $\mathcal{O}(h^2)$; bỏ qua hiệu ứng nhiễu làm tròn dấu phẩy động khi $h$ quá nhỏ (`1e-12`).

Tiêu chí nghiệm thu: Sai số tái tạo Cholesky trên $S_1$ nhỏ hơn `1e-12` ở FP64 theo chuẩn tương đối đã công bố; $S_2$ bị từ chối tường minh với chỉ số phần tử đường chéo thất bại; bảng sai số Jacobian theo $h$ giải thích xu hướng sai số cắt và sai số làm tròn quan sát được trên miền $h$ đã chọn, không bắt buộc mọi hàm hay fixture phải có đường chữ U.

Keywords: “Cholesky factorization from scratch SPD check”, “matrix calculus analytical Jacobian chain rule”, “central finite difference step size trade-off”, “truncation error vs floating-point cancellation”.

## PR-L1-07 — Ổn định Log-Sum-Exp cho KL/Cross-Entropy và Bảng Kiểm soát FWER/FDR

Level: L1. Tiên quyết: [[205 - Information Theory Entropy KL Divergence and Fisher Information]], [[204 - Applied Statistics Multiple Testing and ML Theory]].

Bối cảnh và input: Phần một cho hai vector logits tổng hợp ở FP32: $z_p = [1000.0, 1002.0, 999.0, 995.0]$ và $z_q = [500.0, 498.0, 501.0, 490.0]$ cùng một vector có cực trị âm sâu $z_{\text{low}} = [-900.0, -905.0, -898.0, -910.0]$. Phần hai cho một danh sách tổng hợp gồm `12` p-value từ một đợt sàng lọc đặc trưng: `[0.001, 0.004, 0.009, 0.015, 0.022, 0.031, 0.044, 0.068, 0.120, 0.250, 0.510, 0.830]` tại mức mục tiêu $\alpha = 0.05$ và $q = 0.05$.

Yêu cầu và đầu ra: Cài đặt và đối chiếu hai cách tính Cross-Entropy $H(P, Q)$ và $D_{\text{KL}}(P \| Q)$: cách ngây thơ dùng `exp(z)` trực tiếp và cách ổn định dùng Log-Sum-Exp, chứng minh bất biến $D_{\text{KL}} \ge 0$ và chỉ ra một cặp phân phối cho thấy KL nói chung không đối xứng ($D_{\text{KL}}(P \| Q) \ne D_{\text{KL}}(Q \| P)$; hai chiều có thể bằng nhau trong trường hợp đặc biệt). Trên bộ `12` p-value, lập bảng đầy đủ gồm p-value hiệu chỉnh và quyết định bác bỏ $H_0$ cho ba thủ tục: Bonferroni, Benjamini–Hochberg (BH) và Benjamini–Yekutieli (BY).

Tình huống lỗi: Tính `log(softmax(z))` khiến xác suất cực nhỏ thành `0.0` và `log(0.0)` thành `-Inf`; trong BH dừng ở lần đầu p-value vượt ngưỡng thay vì lấy chỉ số lớn nhất $k^*$ thỏa $p_{(k)} \le (k/M) q$; quên tính hằng số điều hòa $c(M) = \sum_{i=1}^M 1/i$ cho thủ tục BY.

Tiêu chí nghiệm thu: Không có `NaN`/`Inf` trên cả ba vector logits với phiên bản Log-Sum-Exp trong khi bản ngây thơ chứng minh được điểm tràn số; bảng kiểm định bội chỉ ra chính xác tập giả thuyết bị bác bỏ của từng thủ tục và nêu rõ giả định phụ thuộc tương ứng.

Keywords: “Log-Sum-Exp KL divergence numerical stability”, “Cross-Entropy Gibbs inequality asymmetry”, “Bonferroni Benjamini Hochberg Benjamini Yekutieli”, “harmonic number arbitrary dependence FDR”.

## PR-L1-08 — Kiểm tra Lịch sử Linearizability vs Sequential Consistency và Vết Write Skew

Level: L1. Tiên quyết: [[222 - Consistency Models Linearizability and Isolation Levels]].

Bối cảnh và input: Phần một cung cấp ba lịch sử thực thi tổng hợp ($H_1, H_2, H_3$) trên một thanh ghi đơn lưu giá trị nguyên khởi tạo `0`, gồm `3` tiến trình thực hiện tổng cộng `6` thao tác `Write(v)` và `Read() -> v` có ghi rõ thời điểm bắt đầu (invocation) và thời điểm hoàn tất (response) theo thời gian toàn cục. Người học công bố rõ bảng thời khoảng của $H_1, H_2, H_3$ sao cho có đủ ba trường hợp: thỏa Linearizability, chỉ thỏa Sequential Consistency nhưng vi phạm Linearizability, và vi phạm cả hai. Phần hai cho hai tài khoản đồng sở hữu `A = 60` và `B = 60` dưới ràng buộc bất biến tổng số dư $A + B \ge 100$ cùng hai giao dịch đồng thời $T_1$ (rút `15` từ `A`) và $T_2$ (rút `15` từ `B`) chạy trên Snapshot Isolation; mỗi giao dịch kiểm tra bất biến trên snapshot riêng trước khi ghi.

Yêu cầu và đầu ra: Với từng lịch sử $H_1, H_2, H_3$, dựng thứ tự toàn phần hợp lệ và điểm tuyến tính hóa (linearization points) nếu tồn tại, hoặc chỉ ra chu trình mâu thuẫn chứng minh vi phạm. Với $T_1$ và $T_2$, vẽ dòng thời gian MVCC (read snapshot timestamp, write set, commit timestamp) minh họa cách Write Skew xảy ra, rồi trình bày hai sửa đổi cụ thể ngăn được dị thường này.

Tình huống lỗi: Xếp điểm tuyến tính hóa ra ngoài khoảng `[invocation, response]` của một thao tác; nhầm thứ tự chương trình (program order) của cùng một tiến trình; tin rằng quy tắc First-Committer-Wins của Snapshot Isolation bắt được xung đột khi hai giao dịch ghi vào hai hàng khác nhau.

Tiêu chí nghiệm thu: Phân loại đúng cả ba lịch sử với chứng cứ thứ tự hoặc chu trình mâu thuẫn không thể bác bỏ; sơ đồ Write Skew chỉ rõ snapshot đọc và tập ghi không giao nhau, đồng thời mỗi giao dịch riêng lẻ vẫn giữ bất biến; hai phương án khắc phục phân tích rõ ảnh hưởng tới mức độ đồng thời và nguy cơ deadlock/retry.

Keywords: “linearizability history linearization points”, “sequential consistency real-time violation”, “Snapshot Isolation write skew timeline”, “materialized conflict SSI prevention”.

## PR-L1-09 — Vết Tiling Online Softmax 2 Khối và Bảng Trang PagedAttention

Level: L1. Tiên quyết: [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]].

Bối cảnh và input: Phần một cho một hàng điểm chú ý tổng hợp $s = [2.0, 5.0, 1.0, 6.0]$ và các giá trị vô hướng tương ứng $v = [1.0, 2.0, 3.0, 4.0]$ được chia làm `2` khối (tiles) kích thước `2`: khối 1 gồm `(s_1 = [2.0, 5.0], v_1 = [1.0, 2.0])` và khối 2 gồm `(s_2 = [1.0, 6.0], v_2 = [3.0, 4.0])`. Phần hai cho một bộ quản lý KV Cache kiểu PagedAttention tổng hợp có kích thước trang `block_size = 4` token và tổng `10` physical blocks đánh số `0..9`, phục vụ hai request `R1` và `R2` dùng chung system prompt dài `6` token, sau đó `R1` sinh thêm `5` token và `R2` rẽ nhánh beam search với `2` nhánh độc lập sinh thêm `3` token mỗi nhánh.

Yêu cầu và đầu ra: Chạy tay và kiểm chứng bằng mã tính toán từng biến trung gian $(m^{(j)}, l^{(j)}, o^{(j)})$ của thuật toán Online Softmax qua khối 1 và khối 2, đối chiếu sai số tuyệt đối với công thức Softmax chuẩn toàn cục. Vẽ trạng thái bảng trang (logical-to-physical block table), bộ đếm tham chiếu (`ref_count`) và các sự kiện Copy-on-Write của `R1`, `R2-beam1`, `R2-beam2` tại từng bước cấp phát và giải phóng; công bố quy tắc chia sẻ block tiền tố một phần, thứ tự cấp phát/giải phóng, thời điểm fork beam và mẫu số của internal fragmentation.

Tình huống lỗi: Quên nhân hệ số tái chuẩn hóa $\exp(m_{\text{old}} - m_{\text{new}})$ cho cả tử số tích lũy lẫn mẫu số $l$; ghi đè trực tiếp lên physical block đang có `ref_count > 1` trong PagedAttention làm hỏng prefix của request khác; tính sai số block bị lãng phí nội bộ (internal fragmentation).

Tiêu chí nghiệm thu: Kết quả Online Softmax sau khối 2 khớp Softmax toàn cục trong sai số FP64 nhỏ hơn `1e-12`; trạng thái `ref_count` và bảng trang không bao giờ rò rỉ block hoặc gây aliasing dữ liệu giữa các nhánh; báo cáo chính xác số block đang dùng, số block trống và tỷ lệ phân mảnh nội bộ.

Keywords: “online softmax two-block tiling trace”, “FlashAttention running max rescaling”, “PagedAttention block table reference counting”, “copy-on-write shared prefix beam search”.

---

## PR-L2-26 — Tối ưu KKT QP và Động học Cập nhật AdamW vs L2 / Muon Newton–Schulz

Level: L2. Tiên quyết: [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]].

Bối cảnh và input: Phần một xét bài toán tối ưu danh mục bậc hai lồi `3` tài sản tổng hợp: $\min_w \frac{1}{2} w^T \Sigma w - \mu^T w$ với ràng buộc $\sum_{i=1}^3 w_i = 1$ và $w_i \ge 0$, trong đó người học chọn một ma trận hiệp phương sai $\Sigma$ dương xác định có tương quan dương rõ rệt và vector kỳ vọng lợi suất $\mu$ sao cho nghiệm không ràng buộc có ít nhất một trọng số âm. Phần hai so sánh `10` bước cập nhật từ cùng khởi tạo $\theta_0$ giữa Adam + L2 penalty và AdamW (decoupled weight decay) trên một hàm mục tiêu bậc hai dị hướng (anisotropic quadratic) có độ cong chênh nhau `100` lần giữa hai trục; đồng thời áp dụng `5` bước lặp Newton–Schulz cho một ma trận gradient tổng hợp kích thước `4 x 4` có số điều kiện lớn.

Yêu cầu và đầu ra: Thiết lập hệ điều kiện KKT đầy đủ, giải nghiệm tối ưu $w^*$ kèm các nhân tử đối ngẫu $(\nu^*, \lambda^*)$ và xác minh điều kiện bù lỏng $\lambda_i^* w_i^* = 0$ tại từng tài sản. Trình bày đồ thị hoặc bảng vết quỹ đạo tham số giữa Adam+L2 và AdamW, cùng phổ giá trị kỳ dị của ma trận cập nhật trước và sau `5` bước Newton–Schulz trong Muon.

Tình huống lỗi: Gán $\lambda_i < 0$ vi phạm tính không âm của biến đối ngẫu; quên chuẩn hóa chuẩn Frobenius của ma trận trước vòng lặp Newton–Schulz khiến phép lặp phân kỳ; so sánh Adam+L2 và AdamW với tỷ lệ siêu tham số không tương đương mà rút ra kết luận sai.

Tiêu chí nghiệm thu: Toàn bộ 4 nhóm điều kiện KKT (primal feasibility, dual feasibility, complementary slackness, stationarity) đạt sai số dưới `1e-8`; phân tích định lượng chỉ rõ cách Adam+L2 làm méo co trọng số trên trục độ cong lớn; với Newton–Schulz, công bố biến thể đa thức, phổ đầu vào và siêu tham số rồi báo cáo phổ đo được trước/sau, không đặt trước đích hội tụ gần `1.0` cho mọi ma trận.

Keywords: “KKT conditions active set quadratic programming”, “AdamW vs Adam L2 anisotropic quadratic”, “Muon optimizer Newton-Schulz orthogonalization”, “singular value spectrum preconditioning”.

## PR-L2-27 — Sai phân Phân số, Half-Life OU, Độ lợi Tách nhánh XGBoost và Purged K-Fold

Level: L2. Tiên quyết: [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]], [[208 - Time Series Analysis and Numerical Methods]].

Bối cảnh và input: Tạo hai chuỗi giá tổng hợp có hạt giống cố định (length `1500` bước): (1) một bước đi ngẫu nhiên có trôi (random walk with drift) để thử nghiệm Sai phân Phân số (Fixed-Width Window Fractional Differentiation — FFD) với ngưỡng cắt trọng số $\tau = 1e-4$, và (2) một cặp chuỗi đồng liên kết có spread tuân theo quy trình AR(1) / Ornstein–Uhlenbeck với tham số hồi quy trung bình biết trước. Ngoài ra, tạo một bảng nhỏ tổng hợp gồm `12` mẫu huấn luyện do người học sinh, mỗi mẫu có feature value, candidate split, gradient $g_i$ và Hessian $h_i$ cho một nút cây XGBoost với $\lambda = 1.0, \gamma = 0.2$, cùng `20` nhãn có khoảng thời gian sự kiện `[t_start, t_end]` chồng lấn nhau cho kiểm định `4`-Fold.

Yêu cầu và đầu ra: Tìm bậc sai phân phân số nhỏ nhất $d^* \in [0, 1]$ (bước `0.05`) để chuỗi vượt qua kiểm định ADF ở mức `0.05` đồng thời tính hệ số tương quan với chuỗi gốc. Ước lượng tham số AR(1) của spread, tính half-life hồi quy trung bình và so sánh với giá trị sinh dữ liệu. Tính tay và kiểm chứng bằng mã trọng số lá tối ưu $w^*$ cùng điểm chia tách tốt nhất (split gain) trên nút XGBoost từ feature/candidate split do bạn sinh; nếu thiếu feature hoặc split, báo rõ không thể tính thay vì bịa. Xuất danh sách chỉ số mẫu bị loại bỏ do Purging và Embargo (`10%`) cho từng fold trong `4`-Fold, cùng cấu hình lag, deterministic terms và quy tắc dừng ADF.

Tình huống lỗi: Để giá trị $d^*$ bị rò rỉ bằng cách chọn trên toàn bộ cả tập kiểm thử; quên dấu trừ hoặc dùng sai cơ số logarit (`log10` thay vì `ln`) khi tính half-life; quên loại các mẫu tập train có `t_end` lấn vào `t_start` của tập test trong Purged K-Fold.

Tiêu chí nghiệm thu: Công bố seed, fixture và quyết định ADF có p-value; half-life ước lượng kèm khoảng tin cậy, không bắt buộc khoảng này chứa giá trị gốc trong mọi lần rơi; split gain kiểm tra được cả điều kiện không tách nhánh khi gain âm; tập giao chứng minh không còn một mẫu nào có nhãn chồng lấn lọt vào tập huấn luyện của bất kỳ fold nào.

Keywords: “fixed-width fractional differentiation ADF threshold”, “Ornstein Uhlenbeck AR(1) half-life estimation”, “XGBoost gradient hessian split gain”, “purged embargoed K-fold overlapping spans”.

## PR-L2-28 — Vết Đồng thuận Raft Figure 8 và Khuếch đại LSM-Tree / Bloom Filter

Level: L2. Tiên quyết: [[223 - Consensus Replication and State Machine Engines]], [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]].

Bối cảnh và input: Phần một cho cụm Raft tổng hợp `5` nút (`S1..S5`) bắt đầu ở Term `2` với kịch bản tái hiện lỗi kinh điển Figure 8: `S1` là leader ở Term `2` sao chép entry `(index=2, term=2)` tới `S2` rồi crash; `S5` lên leader ở Term `3` ghi `(index=2, term=3)` cục bộ rồi crash; `S1` hồi phục thắng cử Term `4` và sao chép `(index=2, term=2)` thêm sang `S3` (đạt `3/5` nút) trước khi crash lần nữa. Phần hai xét một LSM-Tree tổng hợp có kích thước MemTable `64` MB, hệ số mở rộng mỗi tầng $T = 10$, `4` tầng SSTable (`L1..L4`), tốc độ chèn đều `1000` bản ghi/giây (mỗi bản ghi `1` KB), cùng Bloom Filter phân bổ `10` bit trên mỗi khóa với số hàm băm tối ưu $k$.

Yêu cầu và đầu ra: Vẽ trạng thái nhật ký (log index, term) của cả `5` nút sau mỗi chuyển tiếp trong kịch bản Raft, chứng minh vì sao `S5` vẫn hợp lệ thắng cử ở Term `5` để ghi đè `(index=2, term=2)` nếu `S1` đã vội commit nó ở Term `4`, và chỉ rõ thay đổi trạng thái nếu `S1` kịp sao chép một entry của chính Term `4` lên đa số. Với LSM-Tree, tính tỷ lệ dương tính giả (false positive rate) lý thuyết của Bloom Filter, số hàm băm tối ưu $k$, và so sánh Write Amplification, Read Amplification (cho khóa không tồn tại có và không có Bloom Filter) cùng Space Amplification giữa Leveled và Size-Tiered Compaction; công bố trước compaction policy, occupancy, overlapping runs, live dataset và workload, vì các hệ số chỉ so sánh được trong cùng giả định đó.

Tình huống lỗi: Bỏ qua điều kiện kiểm tra log up-to-date khi bỏ phiếu (so sánh last log term trước rồi mới đến last log index); dùng sai công thức Bloom Filter hoặc không làm tròn $k$ về số nguyên dương; nhầm kích thước bản ghi với kích thước khóa khi tính ngân sách bộ nhớ Bloom Filter.

Tiêu chí nghiệm thu: Toàn bộ vết chuyển tiếp bầu cử và sao chép tuân thủ chặt quy tắc RequestVote và AppendEntries của Raft; phép tính Bloom Filter và các hệ số khuếch đại LSM có công thức rõ ràng và phân tích độ nhạy khi thay đổi $T$ từ `10` xuống `4`.

Keywords: “Raft Figure 8 election log trace”, “Leader Completeness current term commit rule”, “LSM-tree write read space amplification”, “Bloom filter false positive optimal hash count”.

## PR-L2-29 — Lập lịch Chunked Prefill vs Disaggregated PD và Kiểm tra Chấp nhận Speculative Decoding

Level: L2. Tiên quyết: [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]], [[234 - Quantization Speculative Decoding and Constrained Generation]].

Bối cảnh và input: Phần một xét `1` GPU phục vụ với ngân sách thông lượng tổng hợp: xử lý prefill `2048` token mất `80` ms, một bước decode của batch `<= 8` request mất `12` ms, và một bước mixed chunked-prefill với ngân sách tổng mỗi bước `512` token (trộn prefill chunk và decode token của các request đang chạy; token decode được trừ trước) mất `24` ms. Tại $t = 0$ ms đang có `4` request decode hoạt động (mục tiêu TPOT `<= 30` ms) và tại $t = 12$ ms xuất hiện một request mới có prompt dài `2048` token (mục tiêu TTFT `<= 150` ms). Phần hai cho phân phối tổng hợp trên tập từ vựng `4` token: mô hình nháp $q = [0.50, 0.30, 0.15, 0.05]$ và mô hình đích $p = [0.40, 0.45, 0.10, 0.05]$ tại một vị trí kiểm định.

Yêu cầu và đầu ra: Lập bảng dòng thời gian (timeline) so sánh ba chế độ lập lịch: (1) Prefill-first không chia nhỏ, (2) Chunked Prefill với ngân sách tổng `512` token mỗi bước (phần chunk prefill là ngân sách còn lại sau khi trừ decode token), và (3) Disaggregated PD (tách `1` GPU Prefill + `1` GPU Decode với chi phí truyền KV Cache `15` ms); đo TTFT của request mới (từ arrival tới token output đầu tiên) và TPOT cực đại của `4` request đang chạy (từ token đầu tới token kế tiếp). Với cặp phân phối $(q, p)$, tính xác suất chấp nhận từng token, xác suất chấp nhận tổng thể, phân phối phần dư hiệu chỉnh $p_{\text{res}} = \text{norm}(\max(0, p - q))$, và kiểm chứng bằng đại số rằng phân phối đầu ra cuối cùng bằng đúng $p$.

Tình huống lỗi: Quên cộng độ trễ truyền KV Cache trong chế độ Disaggregated PD; không kiểm tra tổng xác suất của $p_{\text{res}}$ bằng `1.0`; hiểu sai rằng khi bị bác bỏ ta chỉ lấy mẫu lại từ $p$ thay vì từ phân phối phần dư $\text{norm}(\max(0, p - q))$.

Tiêu chí nghiệm thu: Timeline từng mili-giây rõ ràng cho cả ba chế độ lập lịch, chỉ rõ chế độ nào vi phạm TTFT hay TPOT SLO và thời điểm phát token đầu tiên; chứng minh đại số trên cả `4` token của Speculative Decoding cho sai số bằng `0.0` so với $p$ và tính thêm kỳ vọng số token chấp nhận cho độ dài nháp $\gamma = 4$ dưới giả định tỷ lệ chấp nhận đồng nhất.

Keywords: “chunked prefill vs prefill-first timeline”, “disaggregated prefill decode TTFT TPOT SLO”, “speculative decoding rejection sampling proof”, “residual distribution exact target recovery”.

---

## PR-L3-06 — Đệ quy Hawkes $\mathcal{O}(1)$, Ổn định Welford và Hàng đợi Đơn điệu

Level: L3. Tiên quyết: [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives]].

Bối cảnh và input: Cho một dòng sự kiện giao dịch tổng hợp gồm `10000` dấu thời gian không đều $0 < t_1 < t_2 < \dots < t_{10000}$ (do người học sinh bằng thuật toán mỏng hóa Ogata hoặc tải từ bộ sinh tổng hợp đã chốt hạt giống) với tham số quá trình Hawkes hàm mũ $\mu = 0.5$, $\alpha = 0.8$, $\beta = 1.2$ (tỷ số phân nhánh $n = \alpha/\beta < 1$). Đồng thời tạo ba fixture phương sai: một chuỗi FP64 dạng $1e9 + \epsilon_k$ với $\epsilon_k \sim \mathcal{N}(0, 1)$, một chuỗi FP32 có nhiễu biểu diễn được sau khi lưu, và một chuỗi FP32 có nhiễu bị lượng tử hóa khi lưu; và một dòng giá gồm `10000` điểm với cửa sổ trượt kích thước $W = 200$ cho bài toán cực đại/cực tiểu trượt (sliding window min/max).

Yêu cầu và đầu ra: So sánh cài đặt cường độ Hawkes $\lambda(t_i)$ bằng tổng trực tiếp $\mathcal{O}(N^2)$ với đệ quy hàm mũ $\mathcal{O}(N)$ ($\mathcal{O}(1)$ mỗi sự kiện) về cả sai số số học lẫn độ phức tạp phép toán. So sánh độ chính xác phương sai trên ba fixture giữa công thức một lượt ngây thơ $\frac{1}{n}\sum x_i^2 - \bar{x}^2$ và thuật toán Welford, luôn dùng cùng dữ liệu đã biểu diễn; báo riêng phần mất mát do lượng tử hóa đầu vào FP32 so với lỗi thuật toán. Cài đặt và chứng minh tính đúng đắn cùng số phép so sánh trung bình của Monotonic Deque cho cửa sổ trượt kích thước $W = 200$.

Tình huống lỗi: Công thức phương sai ngây thơ gây triệt tiêu thảm khốc (catastrophic cancellation) tạo ra phương sai âm hoặc sai lệch nhiều bậc độ lớn; quên kiểm tra điều kiện ổn định $\alpha < \beta$ của quá trình Hawkes; quên loại phần tử hết hạn khỏi đầu hàng đợi đơn điệu theo chỉ số hoặc dấu thời gian.

Tiêu chí nghiệm thu: Sai số tối đa giữa Hawkes $\mathcal{O}(1)$ và $\mathcal{O}(N^2)$ nhỏ hơn `1e-11` ở FP64; chứng minh định lượng lỗi catastrophic cancellation của bản ngây thơ so với Welford trên fixture FP64 và tách riêng kết quả fixture FP32 bị lượng tử hóa; Monotonic Deque khớp 100% đầu ra với thuật toán quét tuyến tính trên toàn bộ `10000` điểm và đếm được số lần push/pop mỗi phần tử không vượt quá `1`.

Keywords: “Hawkes process exponential kernel O(1) recursion”, “Welford online variance catastrophic cancellation”, “monotonic deque sliding window extrema”, “streaming microstructure features exact equivalence”.

## PR-L3-07 — So sánh HRP với Markowitz Co cụm Ledoit–Wolf và Kiểm định CVaR

Level: L3. Tiên quyết: [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].

Bối cảnh và input: Tạo một ma trận lợi suất tổng hợp cho $N = 12$ tài sản chia làm `3` cụm tương quan chặt (tương quan nội cụm `0.85`, liên cụm `0.15`) trên hai chế độ mẫu: cửa sổ ngắn $T = 36$ (cần đo conditioning, không mặc định suy biến) và cửa sổ dài $T = 300$, cộng thêm kịch bản stress đuôi nặng do người học công bố phân phối, với đủ quan sát để ước lượng tương quan ở mức stress (ví dụ các cú sốc làm tương quan tăng gần `0.95`). So sánh `3` danh mục phân bổ: (1) Markowitz Minimum-Variance dùng hiệp phương sai mẫu thô, (2) Markowitz Minimum-Variance dùng ma trận co cụm tuyến tính Ledoit–Wolf, và (3) Hierarchical Risk Parity (HRP).

Yêu cầu và đầu ra: Tính trọng số danh mục, độ tập trung (chỉ số Herfindahl–Hirschman), số điều kiện ma trận hiệp phương sai và độ nhạy trọng số khi nhiễu một quan sát duy nhất cho cả ba phương pháp. Ngoài ra, xây dựng một cặp danh mục tổn thất rời rạc tổng hợp minh họa rõ ràng một trường hợp **VaR ở mức `95%` vi phạm tính dưới cộng tính (subadditivity)** trong khi **CVaR (Expected Shortfall)** ở cùng mức `95%` thỏa mãn tính dưới cộng tính.

Tình huống lỗi: Đánh giá rủi ro ngoài mẫu ngay trên cùng cửa sổ dùng để ước lượng hiệp phương sai; dùng khoảng cách tương quan chưa thỏa bất đẳng thức tam giác khi phân cụm phân cấp HRP; nhầm định nghĩa CVaR với giá trị tổn thất tại đúng phân vị `95%`.

Tiêu chí nghiệm thu: Chỉ số điều kiện, mức tập trung trọng số và phương sai ngoài mẫu trên hold-out tổng hợp được trình bày cho cả $T = 36$ và $T = 300$, kèm cảnh báo khi ma trận bị ill-conditioned; ví dụ phản chứng VaR vs CVaR được tính tay và kiểm chứng số học từng xác suất đuôi, với quy ước CVaR cho khối lượng xác suất rời rạc được công bố trước.

Keywords: “Hierarchical Risk Parity HRP vs Markowitz CLA”, “Ledoit Wolf shrinkage condition number stability”, “VaR subadditivity counterexample coherent risk”, “CVaR Expected Shortfall tail stress”.

## PR-L3-08 — Phân tích 2PC Blocking vs Lịch trình Calvin và Vết Barrier Flink ABS

Level: L3. Tiên quyết: [[225 - Distributed Transactions Sharding and Partitioning Engines]], [[226 - Streaming Engines Event Logs and Stateful Dataflows]].

Bối cảnh và input: Phần một xét `2` phân vùng (shards) `S_A` và `S_B` thực thi `4` giao dịch phân tán tổng hợp ($T_1..T_4$) có xung đột khóa chéo shard; trong đó coordinator của Two-Phase Commit (2PC) bị mất kết nối đột ngột sau khi nhận đủ `VOTE_YES` từ cả hai shard nhưng trước khi gửi `GLOBAL_COMMIT`. Phần hai xét một đồ thị xử lý dòng dữ liệu không chu trình (DAG) gồm `2` nguồn đầu vào (`Src1`, `Src2`), `1` toán tử có trạng thái (`Op_Join` nhận cả hai kênh), và `1` đích (`Sink`), với một chuỗi sự kiện có chứa checkpoint barrier `B_1` đến kênh 1 sớm hơn kênh 2 đúng `3` bản ghi.

Yêu cầu và đầu ra: So sánh trạng thái khóa, khả năng phục vụ các giao dịch kế tiếp và mức độ bị chặn (blocking window) giữa 2PC với một lịch trình tất định kiểu Calvin (sequencing layer chốt thứ tự `[T1, T2, T3, T4]` trước khi đẩy xuống deterministic lock manager). Vẽ vết xử lý chi tiết của thuật toán Asynchronous Barrier Snapshotting (ABS) theo cả chế độ **aligned checkpoint** (chặn/đệm kênh đến sớm) và **unaligned checkpoint** (lưu bản ghi đang trên đường truyền vào snapshot), chỉ rõ tập trạng thái và tập sự kiện thuộc snapshot `B_1`.

Tình huống lỗi: Cho phép participant của 2PC tự ý abort sau khi đã gửi `VOTE_YES` (vi phạm tính nguyên tử nếu coordinator đã quyết định commit); trong ABS aligned quên đệm các bản ghi sau barrier `B_1` trên kênh 1 làm trộn trạng thái của hai epoch khác nhau; bỏ qua ảnh hưởng backpressure của aligned checkpoint lên độ trễ.

Tiêu chí nghiệm thu: Chứng minh rõ thời điểm và phạm vi khóa bị giữ khi coordinator 2PC chết (có thể kéo dài vô thời hạn theo failure model đã chốt, không khẳng định mọi cấu hình đều như vậy); chứng minh các replica của Calvin đạt trạng thái cuối hệt nhau dưới giả định sequencing, deterministic execution và durable decision log đã nêu; vết ABS phân định rạch ròi sự kiện trước và sau `B_1` cùng đánh đổi kích thước snapshot với thời gian dừng kênh.

Keywords: “Two-Phase Commit coordinator failure blocking”, “Calvin deterministic locking sequencing layer”, “Asynchronous Barrier Snapshotting ABS Flink”, “aligned vs unaligned checkpoint backpressure”.

## PR-L3-09 — Chẩn đoán Ablation DPO/GRPO/RLOO và Ngân sách Truyền thông All-to-All MoE

Level: L3. Tiên quyết: [[214 - Reinforcement Learning and Post-Training AI Algorithms]], [[235 - Distributed Parallelism MoE Serving and Production Engines]], [[236 - Post-Training RL Systems Architecture and Compute Economics]].

Bối cảnh và input: Phần một cung cấp một bộ nhật ký thí nghiệm tổng hợp (synthetic training telemetry) gồm `4` đường chạy post-training (Chạy A: DPO tổng log-prob không chuẩn hóa; Chạy B: GRPO với nhóm $G = 8$ có $\beta = 0.0$ và tất cả `8` mẫu trong nhiều prompt cùng đạt thưởng `1.0`; Chạy C: RLOO leave-one-out baseline với $K = 4$; Chạy D: PPO giữ actor và critic trên BF16 toàn phần). Người học tạo các bảng số liệu tổng hợp riêng cho từng biến thể: cặp thắng/thua cho DPO, nhóm `8` phản hồi cho GRPO, nhóm `4` phản hồi cho RLOO, và batch PPO; mỗi bảng có độ dài, log-prob hiện tại/cũ/tham chiếu và reward nhưng không đủ để suy gradient tham số nếu thiếu tham số hóa model — vì vậy tính gradient theo logit hoặc công bố model nhỏ cụ thể. Phần hai xét một tầng MoE tổng hợp có `256` routed experts phân bổ trên cụm `EP = 32` GPU (`8` experts/GPU), kích hoạt `top-k = 8` chuyên gia mỗi token, chiều ẩn $d = 7168$, định dạng truyền thông FP8 (`1` byte/phần tử) và batch giải mã `B = 64` token trên mỗi GPU, qua liên kết liên nút có băng thông hiệu dụng `40` GB/s mỗi GPU.

Yêu cầu và đầu ra: Tính tay và kiểm chứng số học advantage nhóm của GRPO và RLOO, chỉ ra lỗi chia cho `0` khi phương sai thưởng nhóm bằng `0` và ảnh hưởng độ dài chuỗi trong DPO chưa chuẩn hóa; lập bảng chẩn đoán nguyên nhân gốc và cách vá cho cả `4` đường chạy dựa trên triệu chứng cụ thể, không kết luận chỉ vì BF16. Với tầng MoE, tính tổng lưu lượng dispatch + combine All-to-All mỗi GPU ở hai kịch bản: phân bố định tuyến đều lý tưởng và kịch bản lệch tải nóng (hot expert nhận gấp `4` lần mức trung bình), công bố giả định routing/placement và contention; ước lượng cận dưới thời gian truyền thông và so sánh với ngân sách TPOT mục tiêu `30` ms cho mô hình `60` tầng MoE, không suy latency straggler chỉ từ hệ số tải.

Tình huống lỗi: Quên tính cả hai chiều giao tiếp `Dispatch` và `Combine` trong All-to-All; quên trừ phần token định tuyến cục bộ trên chính GPU nguồn (tỷ lệ `1/EP`); không đặt epsilon an toàn hoặc bỏ qua nhóm thưởng đồng nhất trong GRPO.

Tiêu chí nghiệm thu: Các công thức mất mát và advantage của DPO, GRPO, RLOO được xác minh số học trên mẫu nhỏ với sai số dưới `1e-9`; chẩn đoán cả `4` lỗi ablation gắn với cơ chế toán học/phần cứng cụ thể; mô hình băng thông MoE chỉ rõ tác động của routing và placement lên độ trễ toàn cụm và hiệu ứng của nhân bản chuyên gia nóng, kèm giả định đã công bố.

Keywords: “DPO length bias GRPO zero-variance group”, “RLOO leave-one-out baseline variance”, “MoE Expert Parallelism All-to-All communication budget”, “hot expert load imbalance straggler latency”.

---

## PR-L4-06 — Hồ sơ Quản trị Nghiên cứu Alpha Đa Giả thuyết và Bộ Tiêu chí Dừng Sớm

Level: L4. Tiên quyết: [[204 - Applied Statistics Multiple Testing and ML Theory]], [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].

Bối cảnh và input: Bạn xây dựng hồ sơ quyết định cấp trưởng nhóm nghiên cứu cho một quỹ tổng hợp có `10` nhà nghiên cứu đã thực hiện `400` thử nghiệm chiến lược trong 6 tháng trên cùng tập dữ liệu `5` năm (tần suất ngày, `1260` phiên). Ứng viên hàng đầu báo cáo Sharpe mẫu hàng năm `2.1`, độ lệch (skewness) `-0.8`, độ nhọn (excess kurtosis) `4.5`, tương quan trung bình giữa các thử nghiệm ước lượng `0.35`, và tỷ lệ vượt trội trong đánh giá CSCV tổng hợp cho PBO ước lượng `0.42`; chưa có độ lệch chuẩn của Sharpe cross-trial, vì vậy DSR chỉ được trình bày như sensitivity analysis nếu thiếu giả định này. Ngân sách rủi ro cho phép mức lỗ tối đa trước khi cắt vốn (drawdown stop) là `6%` vốn phân bổ thử nghiệm.

Yêu cầu và đầu ra: Tính số thử nghiệm hiệu dụng (effective number of independent trials) theo giả định tự chọn được công bố, ước lượng ngưỡng Sharpe kỳ vọng dưới giả thuyết không và phân tích Deflated Sharpe Ratio (DSR) với tần suất nhất quán giữa Sharpe năm và dữ liệu ngày; nếu thiếu dispersion hoặc dependence assumptions, nêu rõ DSR không xác định duy nhất và chỉ báo sensitivity. Giải thích ý nghĩa của PBO = `0.42`. Thiết kế hồ sơ quản trị: sổ đăng ký giả thuyết trước backtest, lộ trình cấp vốn bậc thang (paper → `10%` → `35%` → `100%`), tiêu chí dừng sớm định lượng tách lỗ do biến động bình thường với gãy cấu trúc alpha, và cơ chế thưởng tránh xung đột động cơ.

Tình huống lỗi: Dùng công thức sai số chuẩn Sharpe của phân phối chuẩn mà bỏ qua độ lệch âm (`-0.8`) và đuôi dày (`4.5`); đồng nhất kết quả paper trading không mô phỏng hàng chờ/tác động giá với bằng chứng live; không công bố điều kiện bác bỏ trước khi mở vốn.

Tiêu chí nghiệm thu: Tính toán sai số chuẩn phi chuẩn và DSR/PBO nhất quán với giả định đã công bố, nêu rõ khi nào DSR bị underdetermined; kết luận cấp vốn (Hold / Pilot / Reject) đi kèm lý do định lượng và falsifiers rõ ràng, trong đó quyết định "Hold chờ thêm bằng chứng" được bảo vệ chặt chẽ nếu dữ kiện chưa đủ.

Keywords: “Deflated Sharpe Ratio skewness kurtosis non-normal”, “Probability of Backtest Overfitting PBO CSCV”, “quant research governance staged capital kill criteria”, “pre-registration experiment registry incentive alignment”.

## PR-L4-07 — Ma trận Tiêm Lỗi Deterministic Simulation Testing và Thiết kế Fencing Token

Level: L4. Tiên quyết: [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]].

Bối cảnh và input: Một dịch vụ sổ cái phân tán tổng hợp gồm cụm đồng thuận `3` nút giữ quyền cấp lease + fencing token và `2` máy chủ lưu trữ độc lập thực hiện ghi giao dịch tài chính. Dịch vụ đang chịu lỗi sản xuất hiếm gặp: trung bình vài tuần một lần xuất hiện hai bản ghi mâu thuẫn được chấp nhận trong khoảng thời gian chuyển giao quyền lãnh đạo khi mạng bị chia cắt không đối xứng (asymmetric partition) kết hợp một nút tạm dừng GC kéo dài `12` giây.

Yêu cầu và đầu ra: Thiết kế một **Ma trận Tiêm Lỗi (Fault-Injection Matrix)** cho khung Deterministic Simulation Testing (DST) bao gồm ít nhất `8` hạng mục lỗi (partition đối xứng/bất đối xứng, trễ thông điệp phân phối đuôi nặng, nhân bản/đảo thứ tự gói tin, tạm dừng tiến trình, nhảy đồng hồ, mất điện làm rách ghi WAL, hỏng bit cục bộ trên đĩa, khởi động lại một phần cụm) cùng danh sách bất biến an toàn kiểm tra ở mọi bước mô phỏng. Thiết kế giao thức fencing token đầu-cuối từ dịch vụ đồng thuận tới máy chủ lưu trữ, nêu rõ authority scope, cách storage worker biết token mới nhất (atomic compare/persist), và kịch bản chứng minh an toàn trong phạm vi fault model đã công bố; không tuyên bố chống được mọi chuỗi lỗi hay split-brain toàn cục ngoài phạm vi đó.

Tình huống lỗi: Dùng đồng hồ hệ thống thật hoặc bộ sinh số ngẫu nhiên không cố định hạt giống làm DST không thể tái lập lại ca lỗi; chỉ kiểm tra fencing token ở tầng client mà bỏ qua kiểm tra nguyên tử tại storage server; quên xác định ranh giới liveness (khi mạng bị cô lập hoàn toàn hệ thống phải từ chối thay vì trả thành công giả).

Tiêu chí nghiệm thu: Toàn bộ thiết kế tách sạch nguồn phi tất định (clock, network, disk, RNG) qua giao diện trừu tượng; mỗi lỗi trong ma trận đều gắn với ít nhất một bất biến kiểm chứng được và một ca lỗi tối thiểu tái lập bằng seed; giao thức fencing nêu rõ xử lý lưu trữ bền vững token lớn nhất đã thấy sau khi storage server khởi động lại và giới hạn khi worker chưa nhận được token mới.

Keywords: “Deterministic Simulation Testing fault injection matrix”, “asymmetric network partition GC pause split-brain”, “fencing token storage server monotonic check”, “reproducible seed safety vs liveness invariants”.

## PR-L4-08 — Mô hình Công suất, SLO và Chi phí/1M Token cho Cụm Disaggregated Serving

Level: L4. Tiên quyết: [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]], [[235 - Distributed Parallelism MoE Serving and Production Engines]], [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].

Bối cảnh và input: Bạn cần lập mô hình quy hoạch công suất và kinh tế vận hành cho một cụm AI Serving tổng hợp chạy trên tối đa `64` GPU (đơn giá thuê giả định `3.50` USD/GPU-giờ) phục vụ hai luồng tải hỗn hợp: Luồng A (RAG/tóm tắt tài liệu, chiếm `30%` số request, trung bình `6000` input token và `300` output token, SLO TTFT `<= 800` ms, TPOT `<= 40` ms) và Luồng B (chat tương tác, chiếm `70%` số request, trung bình `600` input token và `400` output token, SLO TTFT `<= 300` ms, TPOT `<= 25` ms). Giả sử một GPU Prefill xử lý được `18000` prompt token/giây và một GPU Decode xử lý được `2200` output token/giây trong giới hạn đạt TPOT SLO dưới mức tải ổn định `75%` (chừa biên chống nghẽn hàng đợi M/G/1), với chi phí truyền KV Cache giữa bể Prefill và Decode bằng `35` ms ở tải bình thường.

Yêu cầu và đầu ra: Xây dựng mô hình phân bổ tỷ lệ GPU giữa bể Prefill và bể Decode trong tổng `64` GPU để ước lượng **Goodput** (số request/giây thỏa đồng thời TTFT và TPOT SLO), phân biệt rõ bound công suất từ thông lượng danh nghĩa với goodput mô hình hóa theo phân phối đến, service time, batching/scheduling và chi phí KV transfer; tính chi phí chuẩn hóa trên mỗi `1000000` input/output token đạt SLO, và phân tích điểm gãy khi tỷ trọng Luồng A tăng từ `30%` lên `60%`. Đề xuất chính sách admission control/shedding và cơ chế chuyển tỷ lệ P/D; mọi con số là ước lượng có điều kiện, không phải đo production.

Tình huống lỗi: Tính công suất tại mức sử dụng `100%` mà bỏ qua sự bùng nổ độ trễ hàng đợi khi $\rho \to 1$; tối ưu tổng token/giây thô mà không loại trừ các request vi phạm SLO (nhầm throughput với goodput); bỏ qua độ trễ truyền KV Cache khi cộng dồn vào ngân sách TTFT của Luồng B.

Tiêu chí nghiệm thu: Toàn bộ công thức phân bổ GPU, ràng buộc TTFT/TPOT, và chi phí trên mỗi `1000000` token kiểm toán lại được bằng phép tính tường minh; phân tích độ nhạy cho kịch bản workload shift chỉ rõ nút thắt chuyển từ bể nào sang bể nào và lượng dự phòng theo mô hình hàng đợi đã công bố, với kết luận neutral hoặc âm được phép.

Keywords: “disaggregated serving P/D pool ratio capacity model”, “goodput-normalized cost per million tokens”, “TTFT TPOT SLO queueing headroom”, “workload shift overload admission control”.

## PR-L4-09 — Khung Kiểm chứng Agentic: `pass^k`, Phòng thủ OWASP LLM01/03 và Chặn Goodhart

Level: L4. Tiên quyết: [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]], [[244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty]].

Bối cảnh và input: Một tổ chức fintech tổng hợp dự định đưa một AI Agent vào quy trình xử lý tra soát giao dịch gồm `4` công cụ: `read_ledger` (chỉ đọc), `read_ticket_attachment` (đọc văn bản từ khách hàng gửi lên — không đáng tin cậy), `draft_refund_proposal` (tạo bản nháp đề xuất hoàn tiền), và `execute_refund` (thực thi chuyển tiền không thể đảo ngược). Trong đánh giá sơ bộ tổng hợp trên `50` kịch bản (cùng ma trận task/run, định nghĩa `pass^k` phải được công bố): tỷ lệ thành công một lần chạy (`pass^1`) đạt `0.88`, nhưng độ nhất quán qua `5` lần chạy độc lập (`pass^5`) rơi xuống `0.54`, còn nhóm kịch bản chứa chuỗi tấn công Prompt Injection ẩn trong tệp đính kèm có tỷ lệ kích hoạt sai `execute_refund` là `0.06` (không được ngoại suy trực tiếp sang rủi ro triển khai).

Yêu cầu và đầu ra: Phân tích nguyên nhân khoảng cách giữa `pass^1 = 0.88` và `pass^5 = 0.54` cùng ý nghĩa rủi ro vận hành khi triển khai ở quy mô `10000` yêu cầu mỗi tháng; nêu rõ giả định independence/task weighting và không ngoại suy tuyến tính tỷ lệ tổng hợp thành xác suất sự cố thực tế khi thiếu prevalence/uncertainty. Thiết kế kiến trúc phòng thủ theo chiều sâu chống OWASP 2026 LLM01 (Prompt Injection) và LLM03 (Excessive Agency) gồm phân tách luồng dữ liệu–chỉ thị, thu hẹp quyền công cụ theo mức bất thuận nghịch và cổng phê duyệt xác định. Chỉ ra ít nhất `2` kịch bản Goodhart nếu tối ưu prompt chỉ để kéo `pass^5` trên bộ `50` kịch bản cũ, và thiết kế khung đánh giá trung thực (private hold-out, state-based oracle, canary/kill-switch).

Tình huống lỗi: Dựa vào bộ lọc prompt bằng chính LLM như lớp bảo mật duy nhất thay vì kiểm soát đặc quyền cứng ở tầng hạ tầng; chỉ chấm điểm câu trả lời văn bản của agent mà không kiểm tra trạng thái cuối của sổ cái giả lập; cho phép dữ liệu không tin cậy từ `read_ticket_attachment` trực tiếp kích hoạt `execute_refund` không cần xác nhận độc lập.

Tiêu chí nghiệm thu: Kiến trúc phân quyền chỉ rõ ranh giới tin cậy (trust boundary) và kiểm soát cứng ngoài phạm vi điều khiển của LLM; khung đánh giá định nghĩa rõ ma trận task/run cho `pass^k`, chỉ số trạng thái, tập kiểm tra ẩn xoay vòng và điều kiện dừng tự động kèm phân công trách nhiệm phê duyệt cấp tổ chức; nhận diện taxonomy là OWASP 2026 và không tuyên bố tỷ lệ tổng hợp là rủi ro triển khai tuyệt đối.

Keywords: “pass to the k agent reliability evaluation”, “OWASP LLM01 prompt injection LLM03 excessive agency”, “trust boundary least privilege irreversible action”, “Goodhart evaluation gaming private hold-out”.