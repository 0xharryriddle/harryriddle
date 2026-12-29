---
title: 251 - Master Onsite Diagnostic and Specialist Interview Questions
tags: [learning/interview, assessment/problem-only, quant/interview, ai/post-training, distributed/systems]
aliases: [Master Onsite Diagnostic Interview Questions, 50 Master Quant AI Systems Interview Questions]
created: 2026-12-17
updated: 2026-12-17
status: review
levels: [L0, L1, L2, L3, L4]
---

# Ngân hàng 50 Câu hỏi Phỏng vấn Chẩn đoán Onsite và Chuyên sâu (Chỉ Đề)

Đây là bộ **50 câu hỏi phỏng vấn không lời giải** bao phủ Toán học cốt lõi, Thuật toán Quant & Post-Training AI, Hệ thống Phân tán, Hệ thống AI Inference và Kỹ nghệ Kiểm chứng kỷ nguyên AI từ L0 đến L4. Mục `IQ-L3-41` đến `IQ-L3-46` là **6 bài chẩn đoán Onsite chuẩn** đại diện cho các vòng kỹ thuật tại các quỹ định lượng và phòng thí nghiệm AI frontier. Đọc [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]], [[149 - Interview Track Hub]] và [[133 - Submission and Assessment Rubric]] trước khi tự luyện bấm giờ; không tìm kiếm hay bổ sung đáp án vào tài liệu này.

---

## IQ-L0-41 — Ma trận Dương Xác định, Hạng và Ý nghĩa Hình học của SVD

Level: L0. Tiên quyết: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]].

Cho một ma trận thực bất kỳ $A \in \mathbb{R}^{m \times n}$ và phân tích giá trị kỳ dị $A = U \Sigma V^T$. Hãy giải thích mối liên hệ giữa số giá trị kỳ dị khác không, hạng (rank) của $A$, không gian hạch (null space) và tính khả nghịch của ma trận hiệp phương sai mẫu $A^T A$. Khi nào phép nhân xấp xỉ hạng thấp (low-rank approximation) tạo sai số lớn bất thường, và bạn cần kiểm tra điều kiện biên nào trước khi dùng SVD để nén dữ liệu hoặc giảm chiều đặc trưng?

Keywords: “singular value decomposition SVD rank”, “positive semi-definite matrix covariance”, “null space column space geometry”, “low-rank approximation Eckart Young”.

## IQ-L0-42 — Quy tắc Bayes, Cập nhật Tỷ số Odds và Thống kê Thứ tự

Level: L0. Tiên quyết: [[203 - Discrete Probability First-Step Analysis and Martingales]].

Trong một bài toán định giá hoặc phát hiện tín hiệu, hãy giải thích vì sao biểu diễn cập nhật Bayes ở dạng tỷ số odds (posterior odds bằng prior odds nhân likelihood ratio) giúp tránh nhầm lẫn xác suất tiên nghiệm (base-rate fallacy) khi quan sát liên tiếp nhiều mẩu bằng chứng. Ngoài ra, với $n$ biến ngẫu nhiên độc lập cùng phân phối liên tục trên $[0, 1]$, trực giác phân bố và tính đối xứng của giá trị lớn nhất $X_{(n)}$ thay đổi ra sao khi $n$ tăng? Nêu rõ giả định độc lập nào nếu bị vi phạm sẽ làm sụp đổ phép tính.

Keywords: “Bayes rule odds form likelihood ratio”, “base rate fallacy conditional probability”, “order statistics uniform distribution maximum”, “independence assumption violation”.

## IQ-L0-43 — Entropy, Cross-Entropy và Tính Bất đối xứng của KL Divergence

Level: L0. Tiên quyết: [[205 - Information Theory Entropy KL Divergence and Fisher Information]].

Giải thích ý nghĩa thông tin học của Entropy $H(P)$, Cross-Entropy $H(P, Q)$ và Kullback–Leibler Divergence $D_{\text{KL}}(P \| Q)$. Tại sao $D_{\text{KL}}(P \| Q)$ không phải là một khoảng cách (metric) thực thụ, và sự khác biệt giữa tối ưu forward KL so với reverse KL (mode-covering so với mode-seeking) ảnh hưởng ra sao đến hành vi sinh mẫu trong mô hình ngôn ngữ hoặc căn chỉnh chính sách? Nêu điều kiện miền xác định (support) khiến giá trị KL trở nên vô hạn.

Keywords: “Shannon entropy cross-entropy bits”, “KL divergence asymmetry forward reverse”, “mode seeking mode covering distribution”, “distribution support mismatch infinite KL”.

## IQ-L0-44 — Phân phối p-value dưới Giả thuyết Không và Ảo giác Kiểm định Bội

Level: L0. Tiên quyết: [[204 - Applied Statistics Multiple Testing and ML Theory]].

Dưới giả thuyết không $H_0$ đúng với thống kê kiểm định liên tục, phân phối của p-value là gì và ý nghĩa thực sự của tuyên bố $p = 0.03$ là gì? Hãy phân tích vì sao câu phát biểu “$p = 0.03$ nghĩa là có 97% xác suất chiến lược giao dịch có alpha thật” là sai lầm thống kê cơ bản, đồng thời giải thích trực giác chuyện gì xảy ra với tỷ lệ dương tính giả khi bạn lặp lại kiểm định trên hàng trăm biến thể đặc trưng mà chỉ công bố kết quả có p-value nhỏ nhất.

Keywords: “p-value uniform distribution under null”, “prosecutor fallacy inverse probability”, “multiple hypothesis testing false positive”, “selection bias p-hacking”.

## IQ-L0-45 — Tính Dừng của Chuỗi Thời gian và Sai phân Giá

Level: L0. Tiên quyết: [[208 - Time Series Analysis and Numerical Methods]].

Phân biệt tính dừng mạnh (strict stationarity) và tính dừng yếu (weak / covariance stationarity) trong chuỗi thời gian tài chính. Vì sao chạy hồi quy tuyến tính trực tiếp trên chuỗi giá cổ phiếu thô thường tạo ra hiện tượng hồi quy giả (spurious regression) với $R^2$ rất cao dù hai tài sản hoàn toàn độc lập, trong khi lấy sai phân bậc một (log-returns) khắc phục được vấn đề nào và đánh mất thông tin nào? Nêu dữ kiện cần kiểm chứng trước khi quyết định bậc sai phân.

Keywords: “weak strict stationarity time series”, “spurious regression unit root random walk”, “log returns first differencing memory loss”, “autocorrelation function ACF PACF”.

## IQ-L0-46 — Đồng hồ Vật lý, Trôi Đồng hồ và Thứ tự Nhân quả Lamport

Level: L0. Tiên quyết: [[221 - Time Clocks Ordering and Impossibility Results]].

Trong một hệ thống nhiều máy chủ đồng bộ thời gian qua NTP, vì sao so sánh trực tiếp timestamp tường (wall-clock timestamp) từ hai máy khác nhau không thể chứng minh sự kiện A xảy ra trước sự kiện B? Trình bày định nghĩa quan hệ happens-before và nguyên tắc cập nhật đồng hồ logic Lamport; đồng thời chỉ rõ giới hạn của Lamport clock khi cần phân biệt hai sự kiện có quan hệ nhân quả với hai sự kiện xảy ra đồng thời (concurrent).

Keywords: “NTP clock skew clock drift distributed systems”, “Lamport logical clock happens-before”, “concurrent events partial ordering”, “monotonic clock wall clock difference”.

## IQ-L0-47 — Nguyên lý Write-Ahead Logging và Độ bền Trạng thái

Level: L0. Tiên quyết: [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]].

Giải thích nguyên tắc hoạt động cơ bản của Write-Ahead Logging (WAL) trong cơ sở dữ liệu và hệ thống sổ cái giao dịch. Tại sao ghi tuần tự (sequential append) vào WAL trước khi cập nhật các trang dữ liệu phân tán trên đĩa vừa bảo đảm khả năng khôi phục sau mất điện vừa cải thiện thông lượng ghi ngẫu nhiên? Phân tích sự khác biệt giữa việc lệnh gọi `write()` trả về thành công với việc dữ liệu thực sự nằm trên phương tiện lưu trữ bền vững.

Keywords: “write-ahead logging WAL crash recovery”, “sequential append vs random I/O”, “page cache fsync durability boundary”, “redo undo log replay”.

## IQ-L0-48 — Mô hình Roofline, Cường độ Tính toán và Ranh giới Phần cứng GPU

Level: L0. Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]].

Định nghĩa Arithmetic Intensity (Operational Intensity) theo đơn vị FLOPs trên mỗi Byte truyền qua bộ nhớ HBM và trình bày phương trình chặn trên hiệu năng của mô hình Roofline. Khi chạy một phép toán phần tử đơn lẻ (như kích hoạt hoặc LayerNorm) so với phép nhân ma trận kích thước lô lớn (large-batch GEMM), vì sao hai phép toán này nằm ở hai vùng giới hạn khác nhau trên đồ thị Roofline? Bạn cần những thông số vật lý nào của GPU để xác định điểm giao cắt (ridge point)?

Keywords: “Roofline performance model operational intensity”, “memory bandwidth bound vs compute bound”, “GPU HBM bandwidth peak FLOPs ridge point”, “GEMM vs element-wise kernel”.

## IQ-L0-49 — Cơ chế KV Cache trong Suy luận Tự hồi quy và Vai trò GQA/MLA

Level: L0. Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]].

Giải thích vì sao cơ chế suy luận tự hồi quy (autoregressive decoding) của Transformer cần lưu trữ KV Cache qua từng bước sinh token, và những tham số kiến trúc nào quyết định tổng dung lượng VRAM mà KV Cache tiêu thụ cho một batch ở ngữ cảnh dài. So sánh trực giác giữa Multi-Head Attention (MHA), Grouped-Query Attention (GQA) và Multi-Head Latent Attention (MLA) về mức giảm lưu lượng đọc bộ nhớ trong pha decode cùng đánh đổi về chất lượng biểu diễn.

Keywords: “KV cache memory footprint autoregressive decode”, “multi-head attention MHA vs GQA vs MLA”, “long context VRAM capacity bottleneck”, “memory traffic per generated token”.

## IQ-L0-50 — Phân biệt Workflow Tất định với Agent Tự chủ trong Kỹ nghệ AI

Level: L0. Tiên quyết: [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]].

Phân biệt rõ giữa một hệ thống workflow điều phối LLM theo đồ thị mã định sẵn với một agent tự chủ tự quyết định chuỗi gọi công cụ trong vòng lặp phản hồi môi trường. Tại sao tăng mức độ tự chủ của agent đồng thời làm tăng chi phí tính toán, độ khó tái lập và rủi ro cộng dồn sai số? Hãy nêu các tiêu chí kiểm chứng cụ thể để quyết định khi nào một bài toán nghiệp vụ chỉ nên dùng workflow thay vì agent.

Keywords: “agentic workflow vs autonomous agent”, “compounding error tool-use loop”, “determinism latency cost trade-off”, “agent computer interface ACI boundaries”.

---

## IQ-L1-41 — Phân tích Cholesky, Số Điều kiện và Sai số trong Phương trình Pháp tuyến

Level: L1. Tiên quyết: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]].

Trong hồi quy bình phương tối thiểu $\min_\beta \|X\beta - y\|_2^2$, so sánh việc giải trực tiếp phương trình pháp tuyến $X^T X \beta = X^T y$ bằng phân tích Cholesky với việc giải bằng phân tích QR hoặc SVD. Điều gì xảy ra với số điều kiện (condition number) khi lập tích $X^T X$, và trong trường hợp nào phân tích Cholesky thất bại ở giữa thuật toán? Nêu cách kiểm tra độ chính xác số học của lời giải thu được trên dữ liệu có đa cộng tuyến mạnh.

Keywords: “Cholesky decomposition symmetric positive definite”, “condition number normal equations squaring”, “QR decomposition Householder numerical stability”, “multicollinearity ill-conditioned linear system”.

## IQ-L1-42 — Phân tích Bước đầu cho Chuỗi Markov Hấp thụ và Thời gian Dừng

Level: L1. Tiên quyết: [[203 - Discrete Probability First-Step Analysis and Martingales]].

Trình bày phương pháp First-Step Analysis để tính xác suất hấp thụ và kỳ vọng thời gian đạt trạng thái đích trong một chuỗi Markov rời rạc hữu hạn có trạng thái hấp thụ. Làm thế nào để xây dựng không gian trạng thái tối thiểu cho một bài toán tìm mẫu chuỗi hoặc trò chơi có điều kiện dừng mà không bỏ sót phụ thuộc lịch sử? Trình bày một bài kiểm tra biên (sanity check) để xác nhận hệ phương trình tuyến tính lập ra có nghiệm duy nhất và hợp lý về mặt vật lý.

Keywords: “first-step analysis absorbing Markov chain”, “expected hitting time linear system”, “minimal state space transition matrix”, “boundary condition sanity check”.

## IQ-L1-43 — Ổn định Số học Log-Sum-Exp cho Softmax và Cross-Entropy

Level: L1. Tiên quyết: [[205 - Information Theory Entropy KL Divergence and Fisher Information]].

Khi cài đặt hàm Softmax và hàm mất mát Cross-Entropy / KL Divergence trực tiếp từ vector logits ở định dạng dấu phẩy động FP16, BF16 hoặc FP32, hiện tượng tràn trên (overflow) và tràn dưới (underflow) xảy ra ở bước nào? Chứng minh tính bất biến dịch chuyển của thủ thuật Log-Sum-Exp (trừ giá trị lớn nhất của vector logits) và giải thích tại sao tính trực tiếp `log_softmax` cho kết quả ổn định hơn việc gọi `log(softmax(x))`. Nêu kịch bản đặc biệt có thể vẫn sinh `NaN` dù đã áp dụng Log-Sum-Exp.

Keywords: “Log-Sum-Exp trick numerical stability”, “softmax overflow underflow floating point”, “log_softmax vs log of softmax”, “BF16 FP16 mantissa precision limits”.

## IQ-L1-44 — Kiểm soát FWER theo Bonferroni đối chiếu FDR theo Benjamini–Hochberg

Level: L1. Tiên quyết: [[204 - Applied Statistics Multiple Testing and ML Theory]].

Định nghĩa chính xác Family-Wise Error Rate (FWER) và False Discovery Rate (FDR) trong bối cảnh sàng lọc đồng thời $M$ tín hiệu định lượng hoặc đặc trưng sinh học/tài chính. So sánh cơ chế ngưỡng cắt của thủ tục Bonferroni với thủ tục từng bước Benjamini–Hochberg (BH): tại sao Bonferroni gây suy giảm mạnh công suất kiểm định (statistical power) khi $M$ lớn, và giả định phụ thuộc nào giữa các p-value bắt buộc phải thỏa để BH giữ đúng chặn FDR thay vì phải chuyển sang Benjamini–Yekutieli (BY)?

Keywords: “FWER Bonferroni statistical power loss”, “Benjamini Hochberg FDR step-up procedure”, “PRDS dependence Benjamini Yekutieli”, “multiple testing error rate control”.

## IQ-L1-45 — Khác biệt giữa Decoupled Weight Decay (AdamW) và L2 Regularization trong Adam

Level: L1. Tiên quyết: [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]].

Chứng minh bằng phương trình cập nhật từng bước vì sao thêm thành phần phạt $\frac{\lambda}{2}\|\theta\|_2^2$ vào hàm mất mát tương đương với weight decay dưới SGD thuần túy, nhưng **không còn tương đương** khi sử dụng bộ tối ưu thích nghi như Adam. Chỉ rõ cách chuẩn hóa theo mô-men bậc hai $\sqrt{\hat{v}_t}$ trong Adam làm méo mức co trọng số của những tham số có biên độ gradient lớn, và nêu những yếu tố siêu tham số cần tách biệt khi chuyển từ Adam + L2 sang AdamW.

Keywords: “AdamW decoupled weight decay regularization”, “adaptive gradient second moment scaling”, “L2 penalty equivalence SGD vs Adam”, “hyperparameter coupling learning rate decay”.

## IQ-L1-46 — Linearizability đối chiếu Sequential Consistency trên Đối tượng Đơn

Level: L1. Tiên quyết: [[222 - Consistency Models Linearizability and Isolation Levels]].

Phân biệt định nghĩa hình thức của Linearizability (tính tuyến tính hóa) với Sequential Consistency (nhất quán tuần tự) trên một thanh ghi đọc/ghi phân tán. Hãy xây dựng một lịch sử thực thi (execution history) tối thiểu gồm hai tiến trình sao cho lịch sử đó thỏa mãn Sequential Consistency nhưng vi phạm Linearizability, và giải thích vai trò của thứ tự thời gian thực (real-time precedence) đối với các thao tác không chồng lấn. Đánh đổi về độ trễ và tính sẵn sàng khi mạng phân mảnh là gì?

Keywords: “linearizability real-time ordering atomic register”, “sequential consistency total program order”, “execution history linearization point”, “CAP partition availability trade-off”.

## IQ-L1-47 — Dị thường Write Skew dưới Snapshot Isolation

Level: L1. Tiên quyết: [[222 - Consistency Models Linearizability and Isolation Levels]].

Giải thích cơ chế đa phiên bản (MVCC) và quy tắc First-Committer-Wins trong mức cô lập Snapshot Isolation (SI). Vì sao SI ngăn chặn được Dirty Read, Non-Repeatable Read và Lost Update trên cùng một bản ghi, nhưng vẫn cho phép xảy ra dị thường Write Skew làm phá vỡ bất biến liên hàng (multi-row invariant) như giới hạn tổng rút tiền hoặc lịch trực tối thiểu? Nêu hai cơ chế thiết kế ở tầng cơ sở dữ liệu hoặc tầng lược đồ để ngăn Write Skew cùng chi phí tương ứng.

Keywords: “Snapshot Isolation MVCC first-committer-wins”, “write skew anomaly multi-row invariant”, “Serializable Snapshot Isolation SSI”, “materializing conflicts SELECT FOR UPDATE”.

## IQ-L1-48 — Phân mảnh KV Cache và Cơ chế Bảng Trang của PagedAttention

Level: L1. Tiên quyết: [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]].

Khi phục vụ nhiều yêu cầu LLM đồng thời với độ dài đầu ra chưa biết trước, phương pháp cấp phát KV Cache liên tục (contiguous pre-allocation theo `max_seq_len`) gây ra ba dạng lãng phí bộ nhớ nào? Trình bày cơ chế chia KV Cache thành các khối vật lý cố định kích thước (physical blocks) và ánh xạ qua bảng trang logic (block table) trong PagedAttention: kỹ thuật này cho phép chia sẻ bộ nhớ (copy-on-write) trong beam search hoặc shared system prompt như thế nào, và phát sinh chi phí địa chỉ hóa gì ở kernel?

Keywords: “PagedAttention virtual memory KV cache”, “internal external fragmentation memory waste”, “block table logical physical KV blocks”, “copy-on-write prefix sharing beam search”.

## IQ-L1-49 — Tính Tương đương Chính xác của Online Softmax qua Tiling trong FlashAttention

Level: L1. Tiên quyết: [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]].

Trong standard scaled dot-product attention, việc hiện thực hóa ma trận điểm chú ý $S = QK^T / \sqrt{d}$ kích thước $N \times N$ tạo ra nút thắt bộ nhớ HBM như thế nào khi $N$ lớn? Trình bày trực giác thuật toán Online Softmax (duy trì đồng thời giá trị cực đại cục bộ $m$ và mẫu số chuẩn hóa $l$ theo từng khối tile trên SRAM) cho phép tính **exact attention** mà không cần ghi ma trận $N \times N$ ra HBM. Nêu những giả định về kích thước SRAM và thứ tự phép tính dấu phẩy động có thể tạo chênh lệch số học nhỏ so với bản chuẩn.

Keywords: “FlashAttention IO-aware tiling SRAM HBM”, “online softmax rescaling running maximum”, “exact attention O(N) memory complexity”, “floating point non-associativity numerical difference”.

## IQ-L1-50 — Property-Based Testing và Cơ chế Shrinking đối chiếu Unit Test Tĩnh

Level: L1. Tiên quyết: [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]].

Phân biệt tư duy kiểm thử theo ví dụ tĩnh (example-based unit testing) với kiểm thử theo tính chất (property-based testing như Hypothesis hoặc Proptest). Cơ chế tự động rút gọn ca lỗi (shrinking) giúp ích gì khi một chuỗi đầu vào ngẫu nhiên kích thước lớn làm vỡ bất biến, và tại sao rút gọn theo từng giá trị (per-value shrinking) lại mạnh hơn rút gọn chỉ theo kiểu dữ liệu? Nêu ít nhất hai hạng mục bất biến toán học hoặc hệ thống thích hợp cho property-based testing và giới hạn mà phương pháp này không thể chứng minh được.

Keywords: “property-based testing Hypothesis Proptest”, “invariant specification random input strategy”, “counterexample shrinking minimal failing case”, “differential testing oracle limits”.

---

## IQ-L2-41 — Điều kiện KKT cho Tối ưu Bậc hai Có Ràng buộc và Giải thích Biến Đối ngẫu

Level: L2. Tiên quyết: [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]].

Xét bài toán tối ưu danh mục bậc hai lồi (convex QP) với ràng buộc đẳng thức ngân sách $\mathbf{1}^T w = 1$ và ràng buộc bất đẳng thức không bán khống $w_i \ge 0$. Trình bày đầy đủ bốn nhóm điều kiện Karush–Kuhn–Tucker (KKT), đặc biệt làm rõ ý nghĩa kinh tế và hình học của điều kiện bù lỏng (complementary slackness) $\lambda_i w_i = 0$. Khi nào điều kiện KKT là vừa cần vừa đủ cho nghiệm tối ưu toàn cục, và ma trận hiệp phương sai suy biến (positive semi-definite nhưng không xác định dương) ảnh hưởng ra sao đến tính duy nhất của nghiệm?

Keywords: “Karush Kuhn Tucker KKT conditions convex QP”, “complementary slackness dual variables shadow price”, “Slater condition strong duality”, “Markowitz long-only portfolio optimization”.

## IQ-L2-42 — Bổ đề Itô và Khoảng cách giữa Lợi suất Số học với Tốc độ Tăng trưởng Log

Level: L2. Tiên quyết: [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]].

Cho một tài sản tuân theo chuyển động Brown hình học $dS_t = \mu S_t dt + \sigma S_t dW_t$. Áp dụng Bổ đề Itô để suy ra phương trình vi phân ngẫu nhiên của $\ln S_t$ và giải thích nguồn gốc toán học của số hạng trừ phương sai (volatility drag) $-\frac{1}{2}\sigma^2 dt$. Ý nghĩa thực tiễn của hiện tượng này đối với đòn bẩy quá mức (over-leveraging) và phân biệt giữa kỳ vọng tập hợp (ensemble average) với tăng trưởng trung bình theo thời gian (time-average growth) của một quỹ giao dịch là gì?

Keywords: “Ito lemma geometric Brownian motion”, “volatility drag variance drain log growth”, “ensemble average vs time average ergodicity”, “quadratic variation Brownian motion dt”.

## IQ-L2-43 — Sai phân Phân số và Đánh đổi Tính Dừng – Trí nhớ Chuỗi

Level: L2. Tiên quyết: [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]].

Trình bày ý tưởng toán học của phép sai phân phân số (Fractional Differentiation) với bậc $d \in (0, 1)$ sử dụng khai triển nhị thức của toán tử trễ $(1 - B)^d$. Tại sao hầu hết mô hình học máy tài chính khi dùng chuỗi lợi suất chuẩn ($d = 1$) lại đánh mất thông tin cân bằng dài hạn, trong khi dùng giá thô ($d = 0$) lại vi phạm giả định tính dừng? Mô tả quy trình lựa chọn giá trị $d^*$ tối thiểu bằng kiểm định nghiệm đơn vị (ADF) kèm cắt cửa sổ cố định (fixed-width window) và rủi ro rò rỉ dữ liệu nếu hiệu chỉnh $d^*$ trên toàn bộ chuỗi lịch sử.

Keywords: “fractional differentiation binomial weights lag operator”, “stationarity memory trade-off ADF test”, “fixed-width window FFD truncation”, “time series preprocessing data leakage”.

## IQ-L2-44 — Khai triển Bậc hai trong XGBoost và Kỷ luật Purged & Embargoed K-Fold

Level: L2. Tiên quyết: [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]].

Trình bày công thức hàm mục tiêu xấp xỉ Taylor bậc hai theo gradient $g_i$ và hessian $h_i$ cho mỗi lá cây trong XGBoost, cùng biểu thức độ lợi tách nhánh (split gain) chứa hai tham số điều chuẩn $\lambda$ và $\gamma$. Sau đó, giải thích tại sao ngay cả khi giữ nguyên thứ tự thời gian, K-Fold thông thường vẫn gây rò rỉ nhãn khi sử dụng Triple-Barrier Labeling có thời khoảng chồng lấn, và trình bày cơ chế chính xác của Purging và Embargoing để loại bỏ rò rỉ biên giữa tập huấn luyện và tập kiểm thử.

Keywords: “XGBoost second-order Taylor approximation split gain”, “L2 leaf regularization complexity penalty gamma”, “purged embargoed K-fold cross-validation”, “overlapping label spans temporal leakage”.

## IQ-L2-45 — Đồng liên kết, Quy trình Ornstein–Uhlenbeck và Half-Life Hồi quy Trung bình

Level: L2. Tiên quyết: [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]].

Phân biệt khái niệm tương quan lợi suất (correlation) với đồng liên kết (cointegration) giữa hai chuỗi giá không dừng $I(1)$. Khi mô hình hóa spread đồng liên kết bằng quy trình Ornstein–Uhlenbeck liên tục $dX_t = \theta(\mu - X_t)dt + \sigma dW_t$ hoặc phiên bản rời rạc AR(1), hãy nêu mối liên hệ giữa tốc độ hồi quy trung bình $\theta$ và chu kỳ bán rã (half-life), cũng như cách half-life định hướng cửa sổ nhìn lại (lookback window) của chiến lược pairs trading. Những chế độ thị trường nào làm phá vỡ quan hệ đồng liên kết trong giao dịch thực?

Keywords: “cointegration vs correlation Engle Granger Johansen”, “Ornstein Uhlenbeck mean reversion half-life”, “AR(1) discretization spread regression”, “structural break regime shift pairs trading”.

## IQ-L2-46 — Khuếch đại Đọc/Ghi, Bloom Filter và Compaction trong LSM-Tree

Level: L2. Tiên quyết: [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]].

Trình bày kiến trúc ghi và đọc của một LSM-Tree (MemTable, WAL, Immutable SSTables theo tầng L0..Lk) và định nghĩa ba đại lượng: Write Amplification, Read Amplification và Space Amplification. Phân tích vai trò của Bloom Filter trong việc giảm số lượt đọc đĩa cho các khóa không tồn tại (point lookups), đồng thời so sánh đánh đổi giữa hai chiến lược compaction phổ biến (Size-Tiered so với Leveled Compaction) dưới góc nhìn thông lượng ghi, độ trễ đuôi khi compaction chạy nền và dung lượng đĩa đỉnh.

Keywords: “LSM-tree memtable SSTable compaction amplification”, “Bloom filter false positive rate disk I/O”, “leveled vs size-tiered compaction trade-off”, “write stall tail latency storage engine”.

## IQ-L2-47 — Bất khả thi FLP, Đánh đổi CAP và Cơ chế Đồng hồ Lai HLC

Level: L2. Tiên quyết: [[221 - Time Clocks Ordering and Impossibility Results]].

Phát biểu giả định và kết luận của định lý bất khả thi FLP (Fischer–Lynch–Paterson) về đồng thuận phân tán trong mạng bất đồng bộ, đồng thời giải thích vì sao các giao thức thực tế như Raft hay Paxos không mâu thuẫn với FLP. Tiếp theo, giải thích cách Hybrid Logical Clock (HLC) kết hợp dấu thời gian vật lý NTP với bộ đếm nhân quả logic để bám sát thời gian thực mà vẫn bảo toàn quan hệ happens-before, và nêu điều kiện khi nào HLC gặp sự cố nếu một nút có đồng hồ vật lý nhảy vọt về tương lai quá xa.

Keywords: “FLP impossibility asynchronous consensus crash fault”, “partial synchrony safety vs liveness CAP”, “Hybrid Logical Clock HLC causal snapshot”, “clock jump drift bound distributed database”.

## IQ-L2-48 — Continuous Batching và Chunked Prefill trong Serving Engine Hiện đại

Level: L2. Tiên quyết: [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]].

So sánh lập lịch theo mức request (static batching) với lập lịch theo mức vòng lặp sinh token (iteration-level scheduling / continuous batching) về mức tận dụng GPU khi độ dài đầu ra của các request trong cùng batch chênh lệch lớn. Tiếp đó, giải thích cơ chế **Chunked Prefill** kết hợp trộn (piggybacking) các decode token vào cùng một lượt tính toán: vì sao kỹ thuật này làm giảm độ trễ ngắt quãng của các decode đang chạy, và tham số kích thước chunk (token budget) tạo ra đánh đổi gì giữa TTFT và TPOT?

Keywords: “iteration-level scheduling continuous batching Orca”, “chunked prefill stall-free scheduling Sarathi”, “TTFT TPOT latency trade-off token budget”, “decode piggybacking GPU compute utilization”.

## IQ-L2-49 — Lượng tử hóa AWQ, SmoothQuant và Thách thức Activation Outliers

Level: L2. Tiên quyết: [[234 - Quantization Speculative Decoding and Constrained Generation]].

Tại sao lượng tử hóa trực tiếp cả trọng số và kích hoạt về INT8 hoặc INT4 trên các mô hình LLM lớn thường gây sụt giảm độ chính xác nghiêm trọng do các kênh ngoại lai (systematic activation outliers)? So sánh nguyên lý toán học của **AWQ** (lượng tử hóa weight-only bảo vệ nhóm trọng số trọng yếu nhận diện từ activation bằng phép nhân tỷ lệ tương đương) với **SmoothQuant** (dịch chuyển độ khó lượng tử hóa từ activation sang weight cho W8A8). Nêu rõ từng phương pháp tối ưu chủ yếu cho chế độ memory-bound (decode) hay compute-bound (prefill) và giới hạn của tập dữ liệu hiệu chuẩn (calibration set).

Keywords: “activation outliers LLM post-training quantization”, “AWQ activation-aware weight quantization W4A16”, “SmoothQuant W8A8 mathematical equivalence migration”, “calibration set overfitting perplexity degradation”.

## IQ-L2-50 — Định luật Little, Hàng đợi M/G/1 Đuôi nặng và Phương pháp USE

Level: L2. Tiên quyết: [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].

Phát biểu định luật Little $L = \lambda W$ cùng điều kiện ổn định tối thiểu để định luật này đúng mà không cần giả định phân phối cụ thể. Sau đó, dùng công thức hàng đợi $M/G/1$ (Pollaczek–Khinchine) để giải thích vì sao ngay cả ở mức tải trung bình (utilization $\rho \approx 0.6$), phân phối thời gian phục vụ có phương sai lớn hoặc đuôi nặng (heavy-tailed) vẫn khiến thời gian chờ phình to đột biến. Liên hệ trực tiếp với phương pháp **USE** (Utilization, Saturation, Errors) khi điều tra nút thắt độ trễ mà mức CPU trung bình trên dashboard vẫn trông rất thấp.

Keywords: “Little law queueing stability steady state”, “M/G/1 Pollaczek Khinchine heavy-tailed variance”, “USE method utilization saturation errors”, “microburst saturation average telemetry blind spot”.

---

## IQ-L3-41 — Xác suất Dừng: HTH đối chiếu HTT (Jane Street Diagnostic)

Level: L3. Tiên quyết: [[203 - Discrete Probability First-Step Analysis and Martingales]].

Tung một đồng xu công bằng (xác suất ra mặt Ngửa `H` và mặt Sấp `T` đều bằng `0.5` và các lần tung độc lập) liên tục cho đến khi xuất hiện lần đầu tiên chuỗi mục tiêu. Hãy tính và so sánh **kỳ vọng số lần tung** để xuất hiện chuỗi `HTH` so với chuỗi `HTT` bằng cả phương pháp First-Step Analysis (chuỗi Markov) lẫn trực giác Martingale / sòng bạc công bằng. Giải thích vì sao dù ở mỗi 3 lần tung bất kỳ cả hai chuỗi đều có xác suất xuất hiện đúng bằng `1/8`, kỳ vọng thời gian chờ của chúng lại khác nhau; đồng thời chỉ rõ giả định nào nếu thay đổi (ví dụ đồng xu không cân bằng $p \ne 0.5$) sẽ làm đảo ngược hoặc giữ nguyên thứ tự so sánh.

Keywords: “expected coin tosses HTH vs HTT”, “first-step analysis Markov stopping time”, “martingale fair casino betting strategy”, “pattern self-overlap renewal theory”.

## IQ-L3-42 — Market Making và Adverse Selection với Đồng xu Bí mật (Optiver / SIG Diagnostic)

Level: L3. Tiên quyết: [[203 - Discrete Probability First-Step Analysis and Martingales]], [[250 - Quant and AI 4-Role Interview Matrix and Behavioral Playbook]].

Giá trị thực $V$ của một tài sản được sinh ra theo quy trình hai bước: một đồng xu công bằng được tung kín; nếu ra Ngửa thì $V \sim \text{Uniform}[0, 100]$, còn nếu ra Sấp thì $V \sim \text{Uniform}[50, 150]$. Bạn không biết kết quả đồng xu lẫn giá trị $V$, trong khi một đối tác giao dịch có thông tin (informed counterparty) biết **chính xác** giá trị thực $V$ sau khi đã sinh ra và được phép chọn mua 1 đơn vị tại giá Ask của bạn, bán 1 đơn vị tại giá Bid của bạn, hoặc không giao dịch nếu thấy không có lợi. Hãy tìm **cặp báo giá Bid–Ask hẹp nhất** để kỳ vọng lợi nhuận (EV) của bạn không âm trong tình huống 100% đối tác có thông tin; sau đó phân tích báo giá và cơ chế dịch giá thay đổi thế nào nếu có thêm xác suất $1 - q > 0$ gặp đối tác không có thông tin (noise trader) và điều kiện biên nào ngăn việc thu hẹp spread tùy ý.

Keywords: “market making adverse selection informed counterparty”, “Glosten Milgrom no-regret bid ask quote”, “conditional expectation uniform mixture distribution”, “no-trade theorem noise trader flow”.

## IQ-L3-43 — Thống kê Quant Đa Kiểm định và False Sharing trên Ring Buffer (Citadel / HRT Diagnostic)

Level: L3. Tiên quyết: [[204 - Applied Statistics Multiple Testing and ML Theory]], [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives]].

Câu hỏi gồm hai phần gắn chặt thực chiến Quant Research và Core Systems:
(a) Một nhà nghiên cứu chạy backtest `1000` chiến lược giao dịch khác nhau trên cùng tập dữ liệu lịch sử, chọn ra chiến lược tốt nhất đạt Sharpe Ratio `2.5` với p-value đơn lẻ bằng `0.012` và đề xuất đưa vào giao dịch thật. Hãy chứng minh định lượng vì sao chiến lược này gần như chắc chắn sẽ thua lỗ ngoài mẫu (out-of-sample) nếu phần lớn giả thuyết là nhiễu, đồng thời trình bày phép hiệu chỉnh p-value đơn giản nhất cùng các phương pháp thay thế khi các chiến lược có tương quan chéo.
(b) Trong một hàng đợi vòng không khóa (Lock-free SPSC Ring Buffer) bằng C++ hoặc Rust, hai biến nguyên tử `head_index` (chỉ producer ghi, consumer đọc) và `tail_index` (chỉ consumer ghi, producer đọc) được đặt liền kề nhau trong cùng một `struct`. Giải thích ở mức giao thức đồng bộ bộ nhớ đệm phần cứng (cache line `64` byte / `128` byte, trạng thái MESI) vì sao thông lượng đa luồng sụp đổ thê thảm dù không hề có mutex hay xung đột dữ liệu logic, và nêu cách thiết kế cấu trúc dữ liệu kèm kiểm chứng bằng bộ đếm phần cứng để khắc phục.

Keywords: “multiple testing 1000 backtests p-value adjustment”, “Deflated Sharpe Ratio Bonferroni Benjamini Hochberg”, “false sharing cache line MESI invalidation”, “lock-free SPSC ring buffer cache alignment”.

## IQ-L3-44 — Chứng minh DPO bằng Nhân tử Lagrange và Sửa Lỗi Length Exploitation (Anthropic / OpenAI Diagnostic)

Level: L3. Tiên quyết: [[214 - Reinforcement Learning and Post-Training AI Algorithms]], [[205 - Information Theory Entropy KL Divergence and Fisher Information]].

Câu hỏi gồm hai phần trọng tâm về Post-Training LLM:
(a) Xét bài toán tối ưu hóa RLHF có ràng buộc KL: $\max_{\pi} \mathbb{E}_{x \sim \mathcal{D},\, y \sim \pi(\cdot \mid x)}[r(x, y)] - \beta D_{\text{KL}}(\pi(\cdot \mid x) \| \pi_{\text{ref}}(\cdot \mid x))$ với ràng buộc phân phối xác suất $\sum_y \pi(y \mid x) = 1$. Dùng phương pháp nhân tử Lagrange để rút ra nghiệm chính sách tối ưu dạng đóng $\pi^*(y \mid x)$, từ đó biến đổi ngược để biểu diễn phần thưởng ẩn (implicit reward) $r(x, y)$ theo $\pi^*$, $\pi_{\text{ref}}$ và hằng số chuẩn hóa phân vùng $Z(x)$, rồi giải thích tại sao $Z(x)$ triệt tiêu hoàn toàn khi thay vào mô hình sở thích Bradley–Terry của DPO.
(b) Khi cài đặt hàm mục tiêu DPO hoặc tính log-xác suất của một chuỗi phản hồi $y = (y_1, \dots, y_T)$, giải thích cơ chế toán học vì sao việc lấy **tổng trực tiếp** các log-probability theo chiều dài chuỗi dẫn đến hiện tượng khai thác độ dài (length bias / length exploitation), nêu chính xác công thức hiệu chỉnh chuẩn hóa và chỉ rõ đánh đổi hoặc chế độ lỗi mới có thể nảy sinh sau khi chuẩn hóa.

Keywords: “Direct Preference Optimization DPO Lagrange multiplier derivation”, “KL-constrained RLHF optimal policy partition function”, “Bradley Terry preference model implicit reward”, “length bias log-probability length normalization”.

## IQ-L3-45 — Giảm Phương sai bằng Baseline trong Policy Gradient và Hối tiếc UCB1 so với Pure Greedy (DeepMind / Quant RL Diagnostic)

Level: L3. Tiên quyết: [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]], [[214 - Reinforcement Learning and Post-Training AI Algorithms]].

Câu hỏi gồm hai phần cốt lõi về Học Tăng cường và Thăm dò–Khai thác:
(a) Trong định lý Policy Gradient, chứng minh chặt chẽ rằng việc trừ đi một hàm đường cơ sở (baseline) $b(s_t)$ bất kỳ chỉ phụ thuộc vào trạng thái $s_t$ (không phụ thuộc hành động $a_t$) khỏi tổng phần thưởng $G_t$ hoặc $Q^\pi(s_t, a_t)$ giữ cho ước lượng gradient **hoàn toàn không chệch (unbiased)**, đồng thời giải thích cơ chế toán học tại sao bước trừ này giúp giảm mạnh phương sai (variance) và khi nào một baseline phụ thuộc vào $a_t$ sẽ làm hỏng tính không chệch.
(b) Trong bài toán Multi-Armed Bandit $K$ tay kéo ngẫu nhiên với phần thưởng bị chặn, chứng minh trực giác và cơ chế vì sao chiến lược **Pure Greedy** (luôn kéo tay có trung bình mẫu cao nhất hiện tại) có thể chịu mức hối tiếc kỳ vọng (expected regret) tăng tuyến tính $\mathcal{O}(T)$, trong khi thuật toán **UCB1** đạt chặn hối tiếc logarit $\mathcal{O}(\log T)$ dựa trên nguyên lý lạc quan khi bất định và bất đẳng thức tập trung Hoeffding. Nêu giả định phân phối nào nếu bị vi phạm (ví dụ phần thưởng không dừng hoặc đuôi nặng) sẽ phá vỡ bảo chứng của UCB1.

Keywords: “policy gradient baseline unbiased proof variance reduction”, “score function REINFORCE state-dependent baseline”, “multi-armed bandit pure greedy linear regret”, “UCB1 logarithmic regret Hoeffding inequality”.

## IQ-L3-46 — Tính Khả nghịch của Ridge Regression và 3 Nguyên nhân LightGBM Sụp đổ Khi Live (Two Sigma Diagnostic)

Level: L3. Tiên quyết: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]], [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]].

Câu hỏi gồm hai phần về Học Máy Định lượng và Tổng quát hóa:
(a) Xét nghiệm dạng đóng của hồi quy Ridge với tham số điều chuẩn $\lambda > 0$: $\hat{\beta}_{\text{ridge}} = (X^T X + \lambda I)^{-1} X^T y$, trong đó $X \in \mathbb{R}^{n \times p}$. Hãy chứng minh chặt chẽ bằng trị riêng (eigenvalues) hoặc định nghĩa dạng toàn phương dương xác định rằng ma trận $X^T X + \lambda I$ **luôn khả nghịch** ngay cả trong chế độ nhiều chiều $p > n$ hoặc khi các cột của $X$ phụ thuộc tuyến tính hoàn hảo; đồng thời giải thích tác động của $\lambda$ lên đánh đổi độ chệch–phương sai (bias–variance trade-off) và số điều kiện của hệ.
(b) Một mô hình LightGBM dự đoán lợi suất tương lai trên nến giá `15` phút đạt Sharpe Ratio `3.8` trên đánh giá **random 5-Fold Cross-Validation**, nhưng khi triển khai giao dịch thật (live trading) lại rơi xuống Sharpe `-0.4`. Hãy phân tích **ít nhất 3 nguyên nhân cơ chế độc lập** (về cấu trúc thời gian/rò rỉ dữ liệu, đặc tính mô hình cây trên dữ liệu phi dừng, và ma sát vi cấu trúc/thực thi) giải thích sự sụp đổ này, đồng thời đề xuất thiết kế kiểm chứng lại để tách biệt từng nguyên nhân.

Keywords: “Ridge regression positive definite invertibility p > n”, “eigenvalue shift bias-variance condition number”, “random K-fold time series leakage LightGBM”, “non-stationarity look-ahead bias transaction cost decay”.

## IQ-L3-47 — Lỗi Raft Figure 8 và Fencing Tokens Chống Split-Brain

Level: L3. Tiên quyết: [[223 - Consensus Replication and State Machine Engines]], [[222 - Consistency Models Linearizability and Isolation Levels]].

Trong thuật toán đồng thuận Raft, giải thích kịch bản "Figure 8" vì sao một Leader ở nhiệm kỳ (term) hiện tại **không được phép** trực tiếp đánh dấu commit một mục nhật ký (log entry) từ nhiệm kỳ cũ chỉ bằng cách đếm rằng mục đó đã được sao chép lên đa số nút, mà chỉ được commit gián tiếp sau khi đã commit một mục thuộc nhiệm kỳ hiện tại của chính nó. Mở rộng sang bài toán khóa phân tán (distributed locking): hãy phân tích vì sao một lease hết hạn do GC pause ở client vẫn có thể ghi đè làm hỏng dữ liệu, và cơ chế **fencing token** tăng đơn điệu yêu cầu phối hợp gì từ máy chủ lưu trữ để bảo đảm an toàn dữ liệu?

Keywords: “Raft Figure 8 previous term commit safety”, “Leader Completeness log matching invariant”, “distributed lock GC pause split-brain”, “fencing token monotonic storage validation”.

## IQ-L3-48 — Độ bền WAL, Ranh giới fsync và Phục hồi An toàn trong LSM-Tree

Level: L3. Tiên quyết: [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]].

Một công cụ lưu trữ kiểu LSM-Tree thực hiện ghi WAL, flush MemTable ra tệp SSTable mới, rồi cập nhật tệp MANIFEST mô tả tập SSTable đang hiệu lực. Hãy phân tích chuỗi lỗ hổng có thể xảy ra nếu máy chủ sập nguồn giữa chừng: (1) ghi rách bản ghi (torn write) ở cuối WAL, (2) chỉ gọi `fsync` trên tệp SSTable mới mà quên `fsync` thư mục cha (directory entry) sau thao tác `rename`, và (3) phát lại WAL nhiều lần khi quá trình phục hồi tự nó bị crash. Thiết kế quy trình checksum, thứ tự đồng bộ đĩa và bất biến idempotent replay để tránh mất hoặc nhân đôi dữ liệu.

Keywords: “WAL torn write CRC checksum recovery”, “rename directory fsync POSIX durability”, “LSM MANIFEST atomic metadata update”, “crash recovery idempotent replay”.

## IQ-L3-49 — Nút thắt Băng thông Decode GPU và Đánh đổi Kiến trúc Disaggregated Prefill–Decode

Level: L3. Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]].

Chứng minh bằng phân tích Roofline tại sao pha Decode với kích thước lô nhỏ bị giới hạn nghiêm ngặt bởi băng thông HBM (memory-bandwidth bound) khi mỗi bước sinh token phải đọc toàn bộ trọng số mô hình và toàn bộ KV Cache hiện có. Khi đặt chung (colocate) các request Prefill dài và Decode trên cùng cụm GPU, cơ chế nào khiến một yêu cầu Prefill duy nhất phá vỡ mục tiêu độ trễ từng token (TPOT SLO) của hàng chục yêu cầu Decode khác? Phân tích thiết kế tách rời **Disaggregated Prefill–Decode** cùng ba chi phí và rủi ro vận hành mới (truyền KV Cache qua mạng liên kết, cân bằng tỷ lệ pool P/D theo tải động, và dự phòng quá tải).

Keywords: “GPU Roofline decode HBM bandwidth bound”, “prefill decode interference TPOT SLO violation”, “Disaggregated Prefill-Decode DistServe Mooncake”, “KV cache network transfer P/D pool sizing”.

## IQ-L3-50 — Chứng minh Bảo toàn Phân phối trong Speculative Decoding

Level: L3. Tiên quyết: [[234 - Quantization Speculative Decoding and Constrained Generation]].

Trong Speculative Decoding, mô hình nháp (draft model) $q$ sinh trước $\gamma$ token ứng viên và mô hình đích (target model) $p$ thẩm định song song toàn bộ $\gamma + 1$ vị trí trong một lượt forward pass. Hãy trình bày quy tắc chấp nhận theo lấy mẫu bác bỏ (rejection sampling acceptance rule) và phân phối phần dư hiệu chỉnh khi bác bỏ (adjusted residual distribution), đồng thời chứng minh rằng phân phối biên của token đầu ra **trùng khớp tuyệt đối** với phân phối của mô hình đích $p$ (lossless decoding). Phân tích điều kiện nào về tỷ lệ chấp nhận $\alpha$, chi phí chạy mô hình nháp và băng thông bộ nhớ khiến Speculative Decoding thực tế lại chậm hơn giải mã tự hồi quy chuẩn.

Keywords: “speculative decoding exact distribution preservation”, “rejection sampling residual distribution proof”, “acceptance rate expected accepted tokens”, “draft target latency overhead break-even”.

---

## IQ-L4-41 — Quản trị Nghiên cứu Alpha Đa Giả thuyết: DSR, PBO và Tiêu chí Dừng Sớm

Level: L4. Tiên quyết: [[204 - Applied Statistics Multiple Testing and ML Theory]], [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].

Ở vị trí trưởng nhóm nghiên cứu định lượng quản lý 15 nhà nghiên cứu liên tục chạy hàng chục nghìn backtest trên cùng vũ trụ tài sản lịch sử hữu hạn, hãy thiết kế một quy trình quản trị nghiên cứu chống backtest overfitting ở cấp tổ chức. Phân tích vai trò và giới hạn của Deflated Sharpe Ratio (DSR), Probability of Backtest Overfitting (PBO / CSCV), sổ đăng ký thí nghiệm (experiment registry) đếm đủ số phép thử thất bại, và tiêu chí dừng sớm (kill criteria) khi triển khai vốn thật theo từng bậc. Bạn xử lý xung đột động cơ (incentive conflict) khi tiền thưởng cá nhân gắn vào số lượng chiến lược "được duyệt lên live" như thế nào?

Keywords: “research governance backtest overfitting PBO CSCV”, “Deflated Sharpe Ratio effective trials”, “experiment registry publication bias quant”, “staged capital allocation live kill criteria”.

## IQ-L4-42 — Kiến trúc Phân bổ Danh mục Quy mô Quỹ: Shrinkage, HRP và Risk-Constrained Kelly

Level: L4. Tiên quyết: [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]].

Một quỹ đa chiến lược cần phân bổ vốn qua 250 tín hiệu có tương quan cụm (block-correlated) và lịch sử ước lượng ngắn so với số chiều ($T$ chỉ gấp 2–3 lần $N$). So sánh ưu nhược điểm hệ thống giữa tối ưu Markowitz cổ điển, ước lượng hiệp phương sai co cụm Ledoit–Wolf, phân bổ phân cấp không nghịch đảo ma trận (Hierarchical Risk Parity — HRP) và bài toán tăng trưởng Kelly có ràng buộc xác suất sụt giảm vốn (drawdown-constrained / fractional Kelly). Trình bày cách thiết kế thử nghiệm stress tương quan khủng hoảng (correlation breakdown toward 1) và quyết định ranh giới quyền lực giữa bộ tối ưu tự động với ủy ban rủi ro.

Keywords: “Ledoit Wolf covariance shrinkage ill-conditioned”, “Hierarchical Risk Parity HRP instability CLA”, “risk-constrained Kelly drawdown bound”, “correlation stress regime breakdown portfolio”.

## IQ-L4-43 — Kiến trúc Giao dịch Phân tán Toàn cầu: Spanner vs Calvin vs FoundationDB

Level: L4. Tiên quyết: [[225 - Distributed Transactions Sharding and Partitioning Engines]].

So sánh ở tầng nguyên lý gốc ba kiến trúc cơ sở dữ liệu giao dịch phân tán đạt Strict Serializability / External Consistency: (1) **Google Spanner** (2PC + Paxos + TrueTime Commit Wait), (2) **Calvin** (đồng thuận trước thứ tự đầu vào toàn cục + deterministic locking không cần 2PC), và (3) **FoundationDB** (kiến trúc tách lớp unbundled + Sequencer + OCC/MVCC). Hãy đối chiếu rõ từng kiến trúc dưới bốn tiêu chí: giao dịch tương tác đọc–suy nghĩ–ghi nhiều bước (interactive multi-statement transactions), chi phí độ trễ xuyên vùng địa lý, điểm nghẽn tranh chấp khóa nóng (hot-key contention), và độ phức tạp kiểm thử/vận hành.

Keywords: “Spanner TrueTime Commit Wait external consistency”, “Calvin deterministic database sequencing layer”, “FoundationDB unbundled OCC MVCC sequencer”, “interactive transactions distributed contention trade-off”.

## IQ-L4-44 — Kinh tế Cụm AI Inference Quy mô Lớn: MoE Expert Parallelism và Disaggregated Serving

Level: L4. Tiên quyết: [[235 - Distributed Parallelism MoE Serving and Production Engines]], [[236 - Post-Training RL Systems Architecture and Compute Economics]].

Khi triển khai một mô hình Mixture-of-Experts quy mô hàng trăm tỷ tham số (tương tự mô hình thưa kích hoạt một phần nhỏ tham số mỗi token) với lưu lượng phục vụ toàn cầu có cả yêu cầu ngữ cảnh rất dài lẫn chat tương tác ngắn, hãy thiết kế chiến lược kết hợp Tensor Parallelism (TP), Data Parallelism (DP), Expert Parallelism (EP) và tách bể Prefill–Decode. Phân tích điểm nghẽn truyền thông All-to-All trên mạng RDMA/InfiniBand, hiện tượng mất cân bằng tải chuyên gia (expert load imbalance / straggler experts), chiến lược nhân bản chuyên gia nóng (redundant experts) và cách mô hình hóa chỉ số **chi phí trên mỗi triệu token đạt đồng thời cả TTFT và TPOT SLO (goodput-normalized cost)**.

Keywords: “MoE Expert Parallelism All-to-All RDMA IBGDA”, “redundant experts dynamic load balancing straggler”, “goodput-normalized cost per million tokens”, “TP DP EP disaggregated serving cluster sizing”.

## IQ-L4-45 — Kiến trúc Hệ thống Post-Training RL Quy mô Lớn và Hiệu suất Cụm

Level: L4. Tiên quyết: [[236 - Post-Training RL Systems Architecture and Compute Economics]].

Trong một vòng lặp huấn luyện tăng cường quy mô lớn cho LLM (như PPO, GRPO hoặc RLVR trên hàng trăm đến hàng nghìn GPU), thời gian hệ thống thường bị chi phối bởi pha sinh mẫu tự hồi quy (rollout generation) có độ dài đuôi rất nặng hơn là pha cập nhật gradient. Hãy phân tích kiến trúc phân tách hoặc đồng vị (colocated vs disaggregated actor-trainer), bài toán đồng bộ và tái phân mảnh trọng số (weight resharding) giữa inference engine (dạng TP/EP serving) và training engine (dạng FSDP/Megatron 3D parallelism), cũng như cách xử lý hiệu ứng straggler do một vài chuỗi suy luận quá dài làm nhàn rỗi cả cụm và đánh đổi off-policy staleness nếu cho phép cập nhật bất đồng bộ.

Keywords: “post-training RLHF RLVR system architecture”, “rollout generation long-tail straggler bubble”, “3D HybridEngine weight resharding actor trainer”, “asynchronous off-policy staleness throughput trade-off”.

## IQ-L4-46 — Định luật Goodhart trong Đánh giá Mô hình, RLVR và LLM-as-a-Judge

Level: L4. Tiên quyết: [[244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty]], [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]].

Trình bày bốn cơ chế thất bại khác nhau của định luật Goodhart (Regressional, Extremal, Causal, Adversarial) và chỉ rõ từng cơ chế biểu hiện như thế nào khi đội ngũ AI tối ưu hóa mạnh trên các bộ benchmark công khai, sử dụng LLM-as-a-Judge (mang thiên lệch vị trí, độ dài và tự thiên vị), hoặc tối ưu hóa reward proxy trong post-training. Hãy thiết kế kiến trúc hệ thống đánh giá và quản trị phát hành (release governance) đa lớp gồm private rotating hold-out, bộ kiểm chứng tất định (verifiable checks), kiểm tra nhạy cảm nhiễu đối kháng và quy tắc "không tự tối ưu trên thước đo quyết định phát hành".

Keywords: “Goodhart law four variants Manheim Garrabrant”, “LLM-as-a-Judge position verbosity self-enhancement bias”, “benchmark contamination reward hacking defense”, “private rotating hold-out release governance”.

## IQ-L4-47 — Chiến lược Đầu tư Kiểm chứng: TLA+ đối chiếu Deterministic Simulation Testing (DST)

Level: L4. Tiên quyết: [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]], [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]].

Bạn là Staff Engineer dẫn dắt xây dựng một động cơ đồng thuận hoặc sổ cái tài chính mới với ngân sách kỹ thuật hữu hạn. Hãy lập khung ra quyết định rõ ràng về việc kết hợp **đặc tả hình thức TLA+ (model checking thiết kế)** với **Deterministic Simulation Testing (DST — mô phỏng sự kiện rời rạc có tiêm lỗi trên mã thực thi thật)**. Nêu rõ loại lỗi nào TLA+ bắt được trước khi viết code nhưng DST dễ bỏ sót, loại lỗi cài đặt thực thi nào DST bắt được nhưng TLA+ không thấy, những điều kiện kiến trúc bắt buộc để hệ thống có thể chạy DST tất định (không lệ thuộc đồng hồ thật/I/O thật/RNG thật), và giới hạn chứng minh của cả hai phương pháp.

Keywords: “TLA+ model checking design invariants”, “Deterministic Simulation Testing DST FoundationDB TigerBeetle”, “fault injection reproducible seed virtual clock”, “verification ROI formal spec vs implementation gap”.

## IQ-L4-48 — Phân tích Universal Scalability Law và Hiện tượng Mở rộng Ngược

Level: L4. Tiên quyết: [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].

Trình bày phương trình của Universal Scalability Law (USL) với ba tham số đồng thời (concurrency), tranh chấp tuần tự (contention $\alpha$) và chi phí đồng bộ nhất quán (coherency $\beta$), chỉ rõ mối liên hệ suy biến về định luật Amdahl khi $\beta = 0$ và công thức điểm đỉnh thông lượng $N_{\max}$ khi $\beta > 0$. Một dịch vụ cốt lõi có thông lượng thực tế bắt đầu **giảm ngược (retrograde scalability)** khi tăng số nút từ 16 lên 32: hãy trình bày kế hoạch đo đạc thực nghiệm để tách riêng nguồn gốc $\alpha$ (khóa, hàng đợi tập trung) khỏi nguồn gốc $\beta$ (cache coherency, giao thức đồng thuận chéo nút, invalidation storm) và kiến trúc cải tổ tương ứng.

Keywords: “Universal Scalability Law USL contention coherency”, “retrograde scalability peak capacity Nmax”, “Amdahl law cross-node synchronization cost”, “cache coherency invalidation storm architectural decomposition”.

## IQ-L4-49 — Suy luận Nhân quả: Dữ liệu Quan sát đối chiếu Thí nghiệm Ngẫu nhiên trong Quyết định Hệ thống

Level: L4. Tiên quyết: [[244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty]].

Một nhóm kỹ thuật báo cáo rằng dựa trên dữ liệu log quan sát 3 tháng, các yêu cầu đi qua bộ định tuyến lệnh thông minh mới hoặc phiên bản mô hình mới có tỷ lệ hoàn tất tốt hơn `12%` sau khi đã kiểm soát theo nhóm khách hàng và giờ trong ngày, và đề nghị triển khai 100% lưu lượng ngay lập tức. Hãy phân tích các cấu trúc thiên lệch nhân quả kinh điển (confounder chưa đo được, selection bias, collider bias, hiệu ứng phản hồi thị trường / interference giữa nhóm xử lý và đối chứng) có thể đảo ngược hoàn toàn kết luận này, và thiết kế một thí nghiệm có đối chứng (RCT / switchback experiment) an toàn kèm tiêu chí dừng và công suất thống kê tối thiểu.

Keywords: “causal inference observational bias vs RCT”, “unmeasured confounding collider selection bias”, “switchback experiment network market interference”, “A/B testing statistical power guardrail metrics”.

## IQ-L4-50 — Kiến trúc Agentic Production ở Cấp Staff: Phân quyền Công cụ, `pass^k` và Quyền Dừng Khẩn cấp

Level: L4. Tiên quyết: [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]].

Một tổ chức tài chính muốn triển khai hệ thống AI Agent có khả năng truy vấn dữ liệu nội bộ, đối soát bất thường và khởi tạo tác vụ điều chỉnh trên hạ tầng vận hành. Hãy thiết kế kiến trúc Staff-level giải quyết đồng thời bốn trụ cột: (1) phòng thủ trước Prompt Injection và Excessive Agency (OWASP LLM01, LLM03) bằng cách ly đặc quyền tối thiểu, sandbox và cổng phê duyệt con người (human-in-the-loop) theo mức độ bất thuận nghịch của hành động; (2) hợp đồng kiểm chứng đánh giá dựa trên `pass^k` và kiểm tra trạng thái cuối cơ sở dữ liệu thay vì chỉ chấm câu trả lời văn bản; (3) cơ chế ngắt mạch tự động (circuit breaker / kill switch) khi phát hiện trôi hành vi; và (4) phân định rõ trách nhiệm giải trình (authority & ownership) khi agent gây ra thiệt hại tài chính hoặc vận hành.

Keywords: “OWASP LLM01 prompt injection LLM03 excessive agency”, “least privilege sandboxed tool authority”, “pass to the k state-based agent evaluation”, “agentic kill switch human-in-the-loop governance”.
