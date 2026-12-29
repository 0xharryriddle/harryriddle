---
title: 253 - Master Zero-Library and Systems Project Briefs
tags: [learning/projects, assessment/problem-only, zero-library, quant/systems, distributed/systems, ai/inference]
aliases: [Master Zero-Library and Systems Projects, 20 Master Project Briefs]
created: 2026-12-17
updated: 2026-12-28
status: review
levels: [L1, L2, L3, L4]
---

# Ngân hàng 20 Đề án Zero-Library, Quant, Hệ Phân tán và AI Inference (Chỉ Đề)

Bộ **20 đề án tự làm không lời giải** trải dài từ L1 đến L4, bao gồm trọn vẹn lộ trình thực chiến 16 tuần không dùng thư viện lõi (`PJ-L1-15`, `PJ-L1-16`, `PJ-L2-27`, `PJ-L2-28`) cùng các hệ thống lưu trữ, đồng thuận, streaming, AI serving và khung kiểm chứng kỷ nguyên AI. Đọc [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]], [[130 - Practice and Projects Hub]] và [[133 - Submission and Assessment Rubric]] trước khi triển khai. Người học tự viết toàn bộ mã nguồn, bộ sinh dữ liệu tổng hợp, bộ kiểm thử và nhật ký kết quả thực; không dùng mã nguồn có sẵn như bài nộp của mình và không yêu cầu tiền thật, tài khoản thật hay dữ liệu PII.

Các mục thực hành PR được nhắc trong brief là gợi ý chuẩn bị, không phải project prerequisite; kể cả thực hành PR cấp cao hơn trong đề L2. Dòng “Dự án bắt buộc” phải khớp catalog; điều kiện chọn một target được ghi trong brief, không hiểu là phải hoàn thành mọi target.

---

## PJ-L1-15 — Zero-Library Linear Algebra and Mini Reverse-Mode Autodiff

Level: L1. Tiên quyết: [[202 - Linear Algebra and Matrix Calculus for Quant and AI]]; thực hành PR-L0-06, PR-L1-06.

Dự án bắt buộc: không có.

Bối cảnh và input: Đề án mở đầu giai đoạn Tuần 1–4 của lộ trình không thư viện (Zero-Library): người học xây dựng bộ lõi đại số tuyến tính và vi phân tự động ngược (reverse-mode autodiff) bằng Python thuần/NumPy cơ bản hoặc Rust mà không gọi hàm phân tích ma trận (`linalg.cholesky`, `linalg.qr`, `linalg.svd`) hay `torch.autograd`. Bộ dữ liệu đầu vào là các ma trận tổng hợp có hạt giống cố định gồm ma trận đối xứng dương xác định, ma trận hình chữ nhật nhiều chiều có điều kiện xấu, ma trận suy biến hạng thấp và biểu đồ tính toán phi tuyến nhỏ (MLP 2 tầng trên dữ liệu phân loại tổng hợp).

Yêu cầu và đầu ra: Tự cài đặt ba thuật toán phân tích cốt lõi: Cholesky ($A = L L^T$), QR (Householder hoặc Modified Gram–Schmidt ổn định) và SVD/PCA (ví dụ qua Jacobi hoặc lặp lũy thừa trực giao). Xây dựng một động cơ Mini Reverse-Mode Autodiff hỗ trợ đồ thị DAG các phép toán ma trận/phần tử cơ bản (`matmul`, `add`, `mul`, `tanh`, `relu`, `exp`, `log`, `sum`) có sắp xếp tô-pô và lan truyền ngược gradient. Nộp mã nguồn tự viết, tập dữ liệu tổng hợp kèm hạt giống, báo cáo kiểm định sai số và lệnh tái lập đầy đủ.

Tình huống lỗi: Ma trận không dương xác định hoặc suy biến khi gọi Cholesky; mất tính trực giao của cột $Q$ trên ma trận điều kiện xấu; nút dùng lại nhiều lần (fan-out) trong đồ thị tính toán gây ghi đè thay vì cộng dồn gradient; tràn số ở `exp` hoặc chia `0` trong phép chuẩn hóa.

Tiêu chí nghiệm thu: Sai số tái tạo Cholesky/QR/SVD đạt dưới `1e-10` theo chuẩn tương đối đã công bố trên ma trận tổng hợp chuẩn ở FP64 và kiểm tra tính trực giao theo từng phân rã; Cholesky từ chối ma trận không SPD, còn SVD phải xử lý được ma trận thiếu hạng. Gradient Mini Autodiff khớp sai phân hữu hạn trung tâm trong ngưỡng `1e-6` trên fixture khả vi, gồm nhánh rẽ fan-out và hàm phi tuyến; khai báo riêng quy ước ở điểm không khả vi của ReLU.

Ngoài phạm vi: Không yêu cầu tối ưu hóa SIMD/GPU, không cạnh tranh tốc độ với BLAS/LAPACK hay PyTorch, và không sử dụng bộ thư viện autodiff thương mại làm phần cốt lõi của bài nộp.

Keywords: “zero-library Cholesky QR SVD PCA”, “reverse-mode autodiff computational graph”, “central finite-difference gradient verification”, “numerical orthogonality condition number”.

## PJ-L1-16 — Numerical Information Theory Markov Simulator and ADF Engine

Level: L1. Tiên quyết: [[203 - Discrete Probability First-Step Analysis and Martingales]], [[205 - Information Theory Entropy KL Divergence and Fisher Information]], [[208 - Time Series Analysis and Numerical Methods]]; thực hành PR-L0-07, PR-L1-07.

Dự án bắt buộc: không có.

Bối cảnh và input: Đề án thuộc giai đoạn Tuần 5–8 của lộ trình không thư viện, kết nối lý thuyết thông tin số học, xác suất chuỗi Markov/Martingale và kiểm định tính dừng chuỗi thời gian. Đầu vào gồm: (1) các bộ logits tổng hợp ở biên cực trị dương/âm lớn và phân phối xác suất rời rạc; (2) mô tả chuỗi Markov hữu hạn có trạng thái hấp thụ và bài toán tìm mẫu chuỗi tung xu; (3) các chuỗi thời gian tổng hợp gồm bước đi ngẫu nhiên $I(1)$, quá trình dừng AR(1) với $\phi \in \{0.3, 0.85, 0.98\}$ và chuỗi có xu hướng tất định.

Yêu cầu và đầu ra: Tự cài đặt mô-đun lý thuyết thông tin ổn định số học (Log-Sum-Exp, `log_softmax`, Entropy, Cross-Entropy, KL Divergence, Jensen–Shannon Divergence) mà không dùng hàm mất mát đóng gói sẵn. Xây dựng bộ giải First-Step Analysis tuyến tính kèm trình mô phỏng Monte Carlo kiểm chứng kỳ vọng thời gian dừng và bất biến Martingale cho các mẫu chuỗi tổng hợp. Tự cài đặt động cơ kiểm định Augmented Dickey–Fuller (ADF) bằng hồi quy OLS từ lõi toán học (tự chọn bậc trễ bằng AIC/BIC và đối chiếu bảng giá trị tới hạn MacKinnon đã công bố nguồn). Nộp mã, báo cáo thực nghiệm và bộ kiểm thử tái lập.

Tình huống lỗi: Tràn số `Inf`/`NaN` khi logits có biên độ `>= 1000`; hỗ trợ phân phối không khớp ($Q(x) = 0$ khi $P(x) > 0$) trong KL; ma trận chuyển trạng thái chuỗi Markov không chuẩn hóa hàng bằng `1.0` hoặc thiếu trạng thái hấp thụ; bỏ sót hạng hằng số/xu hướng trong phương trình ADF làm sai lệch thống kê $\tau$.

Tiêu chí nghiệm thu: Mô-đun thông tin không sinh `NaN` ở biên cực trị và thỏa bất đẳng thức Gibbs ($D_{\text{KL}} \ge 0$); kỳ vọng thời gian dừng giải tích khớp mô phỏng Monte Carlo với N và khoảng tin cậy đã công bố, báo coverage thực nghiệm qua nhiều seed thay vì bắt buộc mỗi lần rơi trong `3` sai số chuẩn; động cơ ADF khớp thống kê/quyết định của reference độc lập trên cùng mẫu, lag và deterministic terms, báo tỷ lệ bác bỏ qua nhiều seed cho chuỗi dừng và bước đi ngẫu nhiên; không đặt điều kiện phân loại đúng mọi hiện thực ngẫu nhiên.

Ngoài phạm vi: Không tự bịa bảng giá trị tới hạn ADF mà phải nêu rõ nguồn công bố; không mở rộng sang kiểm định chuỗi phi tuyến hay mô hình cấu trúc kinh tế vĩ mô thực tế.

Keywords: “Log-Sum-Exp KL Cross-Entropy from scratch”, “First-Step Analysis Markov martingale simulator”, “Augmented Dickey-Fuller ADF OLS engine”, “stationarity unit root Monte Carlo verification”.

## PJ-L1-17 — Hybrid Logical Clocks and Linearizability History Checker

Level: L1. Tiên quyết: [[221 - Time Clocks Ordering and Impossibility Results]], [[222 - Consistency Models Linearizability and Isolation Levels]]; thực hành PR-L0-08, PR-L1-08.

Dự án bắt buộc: không có.

Bối cảnh và input: Xây dựng hai công cụ chẩn đoán cốt lõi cho hệ phân tán chạy hoàn toàn ngoại tuyến trên bộ sự kiện tổng hợp: bộ mô phỏng HLC (Hybrid Logical Clocks) và Vector Clock như hai cơ chế riêng để so sánh, cùng bộ kiểm tra tuyến tính hóa (Porcupine-style Linearizability Checker) cho thanh ghi đơn (single-key register) và hàng đợi nhỏ. Đầu vào là tập lịch sử JSON tổng hợp chứa các bản ghi gọi–trả (`invoke`, `return`) có timestamp toàn cục, danh sách thông điệp giữa các nút, mức lệch đồng hồ NTP giả lập (cả lệch chậm lẫn nhảy đồng hồ về tương lai), cùng giới hạn drift và counter-overflow do người học công bố.

Yêu cầu và đầu ra: Cài đặt thuật toán HLC 64-bit và Vector Clock trong một bộ mô phỏng truyền thông điệp nhiều nút, xuất vết quan hệ nhân quả; HLC cho thứ tự gần vật lý theo happens-before, còn Vector Clock dùng để phát hiện sự kiện đồng thời (HLC một mình không xác định đồng thời). Nêu rõ phản ứng với timestamp vượt ngưỡng drift, tràn bộ đếm và pending invocation. Cài đặt Linearizability checker dựa trên tìm kiếm có ghi nhớ trạng thái (memoized DFS / Wing–Gong style) để xác định lịch sử có hợp lệ theo đặc tả tuần tự hay không, và khi vi phạm xuất một phản chứng ngắn gọn giải thích chu trình hoặc bước nghẽn. Nộp mã, tập lịch sử kiểm thử hợp lệ/vi phạm và tài liệu đặc tả bất biến.

Tình huống lỗi: Tràn bộ đếm logic của HLC khi một nút nhận thông điệp có đồng hồ vật lý nhảy vọt quá ngưỡng drift cho phép; lịch sử có thao tác chưa hoàn tất (pending invocation không có response); bùng nổ không gian tìm kiếm khi nhiều thao tác chồng lấn đồng thời nếu thiếu cắt tỉa và ghi nhớ trạng thái (bitmask memoization).

Tiêu chí nghiệm thu: HLC thỏa điều kiện nhân quả ($e \to f \implies \text{hlc}(e) < \text{hlc}(f)$) và bám sát đồng hồ vật lý trong giới hạn sai lệch đã công bố, nêu rõ cách từ chối hay điều chỉnh timestamp vượt ngưỡng; Vector Clock phát hiện đúng quan hệ đồng thời trên fixture; bộ kiểm tra Linearizability phân loại đúng 100% tập lịch sử kiểm thử, gồm ca thỏa Sequential Consistency nhưng vi phạm Linearizability, và xử lý pending invocation theo chính sách đã công bố trong giới hạn thời gian.

Ngoài phạm vi: Không triển khai giao thức đồng bộ mạng thực (NTP/PTP) và không mở rộng bộ kiểm tra sang các mô hình đa đối tượng NP-complete tổng quát ngoài giới hạn kích thước lịch sử đã khai báo.

Keywords: “Hybrid Logical Clock HLC 64-bit simulator”, “Vector Clock causal partial order”, “Porcupine Wing-Gong linearizability checker”, “counterexample trace pending operations”.

## PJ-L1-18 — LLM Memory KV-Cache and GPU Roofline Performance Simulator

Level: L1. Tiên quyết: [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]; thực hành PR-L0-09.

Dự án bắt buộc: không có.

Bối cảnh và input: Xây dựng một công cụ lập mô hình vật lý hiệu năng và lập kế hoạch dung lượng VRAM ngoại tuyến cho suy luận LLM trên nhiều kiến trúc attention và cấu hình GPU giả định. Đầu vào là tệp đặc tả JSON mô tả thông số kiến trúc mô hình (số tầng, $d_{\text{model}}$, số query heads, số KV heads cho MHA/GQA, chiều nén latent và chiều positional-key cho MLA, kích thước FFN, độ chính xác trọng số và KV Cache) cùng thông số phần cứng tham chiếu (peak TFLOPs theo FP16/FP8/INT8, dung lượng HBM, băng thông HBM, băng thông NVLink/IB giả định) và hồ sơ tải (prompt length, decode length, batch size, mục tiêu TTFT/TPOT).

Yêu cầu và đầu ra: Cài đặt bộ tính toán toán học chính xác cho tổng dung lượng trọng số, kích hoạt tạm thời, dung lượng KV Cache trên mỗi token và theo độ dài ngữ cảnh cho MHA, GQA và MLA (gồm positional-key dimension). Cài đặt mô hình Roofline tách pha Prefill và Decode theo từng lớp (QKV projection, Attention, Output projection, FFN/SwiGLU), ước lượng cận dưới TTFT/TPOT, điểm bão hòa batch và batch cực đại trước OOM; công bố byte-exact cho trọng số/KV và scale-aware cho so sánh. Xuất báo cáo và CLI tái lập cho ít nhất 3 hồ sơ mô hình tổng hợp.

Tình huống lỗi: Nhầm lẫn giữa `GB` và `GiB` hoặc bỏ sót hệ số 2 cho cả $K$ và $V$ trong KV Cache; ước lượng sai Arithmetic Intensity của pha Decode khi quên cộng lưu lượng đọc KV Cache tăng tuyến tính theo độ dài chuỗi; trình mô phỏng cho phép báo đạt SLO khi tổng bộ nhớ đã vượt quá dung lượng HBM khả dụng.

Tiêu chí nghiệm thu: Toàn bộ công thức VRAM/FLOPs/Bytes được kiểm tra đơn vị chéo bằng tính tay độc lập, sai số dưới `1e-9` theo chuẩn đã công bố; công cụ cảnh báo tường minh OOM và nêu điều kiện memory-bound/compute-bound từng tầng, kể cả khi kết quả gần biên; báo cáo nêu rõ giả định lý tưởng hóa, overhead kernel chưa tính và không tuyên bố là benchmark thực.

Ngoài phạm vi: Không gọi đây là số đo benchmark phần cứng thực; mọi con số độ trễ xuất ra phải gắn nhãn là cận dưới mô hình phân tích (analytical lower bound), không thay thế profiling bằng Nsight/cuBLAS trên GPU thật.

Keywords: “LLM VRAM KV-cache planner MHA GQA MLA”, “GPU Roofline prefill decode analytical simulator”, “arithmetic intensity batch saturation OOM boundary”, “TTFT TPOT lower-bound capacity modeling”.

---

## PJ-L2-27 — Zero-Library Optimizers Markowitz QP Mini-XGBoost and Purged K-Fold

Level: L2. Tiên quyết: [[206 - Convex and Non-Convex Optimization for Finance and Deep Learning]], [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]]; thực hành PR-L2-26, PR-L2-27.

Dự án bắt buộc: PJ-L1-15.

Bối cảnh và input: Đề án thuộc giai đoạn Tuần 9–12 của lộ trình không thư viện, tập trung vào tối ưu hóa lồi/phi lồi và học máy bảng không rò rỉ dữ liệu. Đầu vào là bộ dữ liệu tổng hợp có hạt giống cố định gồm: hàm mục tiêu phi lồi đa cực trị (Rosenbrock và hàm bậc hai dị hướng), ma trận hiệp phương sai và lợi suất kỳ vọng cho danh mục `8`–`15` tài sản, và bảng đặc trưng tài chính tổng hợp có nhãn sự kiện chồng lấn thời gian `[t_start, t_end]` cùng tỷ lệ nhiễu cao (SNR thấp).

Yêu cầu và đầu ra: Tự cài đặt không dùng thư viện tối ưu đóng gói sẵn: (1) hai bộ tối ưu AdamW (decoupled weight decay) và L-BFGS (vòng lặp hai lượt kèm tìm kiếm bước Armijo/Wolfe); (2) bộ giải bài toán tối ưu bậc hai Markowitz QP có ràng buộc ngân sách và $w_i \ge 0$ (ví dụ qua projected gradient / active-set / ADMM) kèm kiểm tra điều kiện KKT; (3) bộ dựng cây Mini-XGBoost dùng khai triển bậc hai $(g_i, h_i)$, độ lợi tách nhánh có điều chuẩn $\lambda, \gamma$ và xử lý dữ liệu khuyết mặc định; và (4) bộ chia kiểm định Purged & Embargoed K-Fold. Nộp mã nguồn, báo cáo đối chiếu hội tụ và chứng cứ chống rò rỉ dữ liệu.

Tình huống lỗi: L-BFGS cập nhật cặp $(s_k, y_k)$ khi điều kiện độ cong $s_k^T y_k \le 0$ gây mất tính xác định dương của xấp xỉ Hessian; bộ giải QP trả nghiệm vi phạm ràng buộc tổng bằng `1.0` hoặc $w_i < 0$; Mini-XGBoost chia nhánh khi độ lợi thực âm; Purged K-Fold bỏ sót mẫu tập huấn luyện có thời điểm kết thúc nhãn giao với tập kiểm thử.

Tiêu chí nghiệm thu: Bộ giải Markowitz QP thỏa cả 4 điều kiện KKT với sai số dưới `1e-7`; AdamW và L-BFGS chứng minh rõ hành vi hội tụ khác biệt trên hàm dị hướng; Mini-XGBoost khớp từng giá trị trọng số lá và điểm chia tách trên bộ dữ liệu nhỏ kiểm tra tay; kiểm định tự động khẳng định không có bất kỳ mẫu rò rỉ thời gian nào giữa tập train và test qua mọi fold.

Ngoài phạm vi: Không dùng `scipy.optimize`, `cvxpy`, `xgboost` hay `scikit-learn` trong phần cài đặt thuật toán lõi (chỉ được phép dùng trong bộ kiểm thử đối chiếu độc lập nếu khai báo rõ); không tuyên bố chiến lược tạo alpha thực tế trên thị trường.

Keywords: “zero-library AdamW L-BFGS line search”, “Markowitz QP KKT solver from scratch”, “Mini-XGBoost second-order tree builder”, “Purged Embargoed K-Fold temporal leakage”.

## PJ-L2-28 — Zero-Library Kalman Filter SDE Hawkes and Pure-Tensor PPO GRPO DPO

Level: L2. Tiên quyết: [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]], [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives]], [[214 - Reinforcement Learning and Post-Training AI Algorithms]]; thực hành PR-L3-06, PR-L3-09.

Dự án bắt buộc: PJ-L1-15, PJ-L1-16.

Bối cảnh và input: Đề án hoàn thiện giai đoạn Tuần 13–16 của lộ trình không thư viện, tích hợp lọc trạng thái ngẫu nhiên, quá trình điểm và thuật toán post-training hiện đại. Đầu vào là tập dữ liệu tổng hợp ngoại tuyến: quỹ đạo vị trí/vận tốc hoặc tỷ số hedge động bị nhiễu đo lường cho lọc Kalman 1D/2D; tham số quá trình ngẫu nhiên OU và GBM; tham số quá trình Hawkes hàm mũ đa biến ổn định; và môi trường trò chơi/sinh chuỗi đồ chơi (toy bandit/sequence environment với phần thưởng kiểm chứng được và bộ cặp sở thích tổng hợp) để chạy thuật toán RL và Post-Training thuần tensor.

Yêu cầu và đầu ra: Tự cài đặt: (1) Bộ lọc Kalman 1D/2D sử dụng công thức cập nhật hiệp phương sai dạng Joseph (Joseph form) để bảo toàn tính đối xứng và bán xác định dương trong số học chính xác với mô hình covariance hợp lệ; (2) Bộ mô phỏng phương trình vi phân ngẫu nhiên Euler–Maruyama cho OU và GBM kèm kiểm chứng phân phối kết quả; (3) Bộ mô phỏng và ước lượng cường độ Hawkes hàm mũ theo thuật toán đệ quy $\mathcal{O}(1)$ mỗi sự kiện; và (4) Vòng lặp huấn luyện **thuần tensor** (không dùng TRL/RLlib/wrapper sẵn) cho PPO (kèm GAE), GRPO (chuẩn hóa thưởng theo nhóm không cần critic) và DPO (có chuẩn hóa độ dài tùy chọn kèm so sánh ablation). Nộp mã, đồ thị/bảng vết ablation và bộ kiểm thử.

Tình huống lỗi: Công thức Kalman cập nhật $(I - K H) P$ mất tính đối xứng dương xác định do sai số làm tròn khi nhiễu đo rất nhỏ; nhầm điều kiện $\alpha < \beta$ của Hawkes đơn biến với điều kiện ổn định theo bán kính phổ của ma trận kernel tích phân ở Hawkes đa biến; lỗi mặt nạ padding token trong DPO/GRPO khiến gradient sai lệch; thiếu ổn định Log-Sum-Exp hoặc quên tách `detach()` cho $\pi_{\text{old}}$ / $\pi_{\text{ref}}$ trong PPO/GRPO.

Tiêu chí nghiệm thu: Bộ lọc Kalman dạng Joseph duy trì ma trận hiệp phương sai đối xứng bán xác định dương qua `10000` bước trên fixture đã khóa tham số; bất đẳng thức nghiêm chỉ kiểm trên fixture có điều kiện SPD; Hawkes $\mathcal{O}(1)$ khớp bản $\mathcal{O}(N^2)$ dưới `1e-11`; vòng lặp thuần tensor PPO, GRPO và DPO báo reward hoặc preference metric với baseline, seed đã khóa, và mục tiêu trước/sau và thí nghiệm ablation tái lập, kể cả khi không thấy cải thiện. Phân biệt clipping với KL penalty trong PPO/GRPO và vai trò scale preference log-ratio của DPO; khảo sát $\beta$ theo từng objective và biến thể chuẩn hóa độ dài. Không áp đặt policy drift phải đổi theo một chiều.

Ngoài phạm vi: Không huấn luyện mô hình ngôn ngữ tỷ tham số hay cần cụm GPU đắt tiền; mọi thí nghiệm post-training phải gọn nhẹ, chạy tái lập được trên CPU hoặc một GPU đơn ở môi trường ngoại tuyến.

Keywords: “Kalman filter Joseph form covariance stability”, “Euler-Maruyama SDE Ornstein Uhlenbeck GBM”, “Hawkes O(1) recursion Ogata thinning”, “pure-tensor PPO GRPO DPO training loop”.

## PJ-L2-29 — Pairs Trading Cointegration Fractional Differentiation and Triple-Barrier Pipeline

Level: L2. Tiên quyết: [[211 - Alpha Research Time Series Models and Leakage-Free Tabular ML]], [[208 - Time Series Analysis and Numerical Methods]]; thực hành PR-L2-27.

Dự án bắt buộc: PJ-L1-16.

Bối cảnh và input: Xây dựng một đường ống nghiên cứu định lượng đầu-cuối chạy trên chuỗi giá tổng hợp gồm nhiều cặp tài sản có chứa cả cặp đồng liên kết ổn định, cặp tương quan cao nhưng không đồng liên kết (random walks có nhiễu chung), và cặp bị gãy cấu trúc (regime break) giữa kỳ. Bộ sinh dữ liệu công bố rõ quy trình tạo giá, chênh lệch Bid–Ask tổng hợp, phí giao dịch và độ trễ khớp lệnh `1` thanh nến để ngăn ảo giác khớp ở giá đóng cửa.

Yêu cầu và đầu ra: Xây dựng đường ống gồm `5` khối tách biệt: (1) kiểm định đồng liên kết Engle–Granger và ước lượng hệ số hedge ratio động (rolling OLS so với Kalman Filter); (2) tiền xử lý Sai phân Phân số cửa sổ cố định (FFD) chọn bậc $d^*$ chỉ trên tập huấn luyện từng fold; (3) gắn nhãn Triple-Barrier (ngưỡng chốt lời, cắt lỗ theo độ biến động động và rào cản thời gian) kèm tùy chọn Meta-Labeling; (4) kiểm định chéo bằng Purged & Embargoed K-Fold; và (5) bộ mô phỏng thực thi có tính phí, spread và phân tách hiệu suất trước/sau điểm gãy cấu trúc.

Tình huống lỗi: Ước lượng hedge ratio hoặc bậc sai phân $d^*$ bằng dữ liệu tương lai (look-ahead bias); tính độ biến động (volatility target) cho rào cản bằng thông tin cùng kỳ với nhãn; bỏ qua chi phí đảo chiều vị thế (turnover cost) khiến chiến lược dương trước phí nhưng âm sâu sau phí.

Tiêu chí nghiệm thu: Đường ống chạy tái lập 100% theo hạt giống; báo cáo nêu rõ point-in-time feature availability, tiền xử lý chỉ fit trong fold huấn luyện, kiểm tra interval overlap và provenance thời gian; kết quả xáo trộn nhãn/shifted-feature là negative control chứ không chứng minh vắng leakage tuyệt đối. Mô tả định lượng khác biệt giữa cặp đồng liên kết thật, cặp giả và chế độ gãy cấu trúc trước/sau chi phí, cho phép kết quả neutral hoặc âm.

Ngoài phạm vi: Không dùng dữ liệu thị trường độc quyền chưa có giấy phép, không kết nối sàn giao dịch thật và không kết luận mô hình tổng hợp có thể sinh lợi trong giao dịch thực.

Keywords: “pairs trading cointegration Engle Granger Kalman hedge”, “fixed-width fractional differentiation leakage-free”, “Triple-Barrier labeling meta-labeling”, “transaction cost turnover regime break backtest”.

## PJ-L2-30 — HRP Ledoit-Wolf Black-Litterman Fractional Kelly and CVaR Portfolio Engine

Level: L2. Tiên quyết: [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]]; thực hành PR-L3-07.

Dự án bắt buộc: PJ-L1-15.

Bối cảnh và input: Xây dựng động cơ phân bổ danh mục và kiểm soát rủi ro đa tài sản chạy trên các kịch bản lợi suất tổng hợp gồm nhiều chế độ: thị trường bình thường có cấu trúc cụm tương quan, chế độ mẫu ngắn nhiều chiều ($T \approx 2 N$), và chế độ khủng hoảng đuôi nặng với phân phối lệch âm và tăng vọt tương quan. Dữ liệu đầu vào gồm ma trận lợi suất tổng hợp, bảng quan điểm định lượng (investor views với ma trận tin cậy $\Omega$ cho Black–Litterman), ngân sách vòng quay (turnover cap) và giới hạn tổn thất đuôi CVaR.

Yêu cầu và đầu ra: Cài đặt và thống nhất giao diện so sánh `5` bộ phân bổ: (1) Markowitz Mean-Variance cổ điển, (2) Markowitz kết hợp ma trận hiệp phương sai co cụm Ledoit–Wolf, (3) Hierarchical Risk Parity (HRP — phân cụm phân cấp, sắp xếp gần chéo hóa và chia đôi đệ quy), (4) mô hình Black–Litterman kết hợp cân bằng thị trường với quan điểm nhà đầu tư, và (5) định cỡ vị thế theo Fractional Kelly / Risk-Constrained Kelly dưới ràng buộc drawdown và tối ưu hóa CVaR. Xuất bộ báo cáo so sánh độ ổn định trọng số, vòng quay danh mục và tổn thất đuôi ngoài mẫu (walk-forward out-of-sample).

Tình huống lỗi: Ma trận hiệp phương sai mẫu suy biến làm bộ tối ưu Markowitz sinh trọng số cực đoan trái dấu; sai thang đo độ tin cậy $\tau, \Omega$ trong Black–Litterman khiến kỳ vọng hậu nghiệm lệch vô lý; áp Full Kelly trên lợi suất ước lượng nhiễu gây sụt giảm vốn thảm khốc; tối ưu CVaR không xét ràng buộc chi phí tái cân bằng.

Tiêu chí nghiệm thu: Tất cả `5` chiến lược chạy trên cùng khung walk-forward sạch không rò rỉ; báo cáo so sánh công bằng độ ổn định trọng số, vòng quay và tổn thất đuôi ngoài mẫu, cho phép kết quả neutral hoặc âm; kiểm thử xác nhận giới hạn CVaR và đánh đổi tăng trưởng–drawdown của Fractional Kelly khớp phép tính kiểm chứng đã công bố.

Ngoài phạm vi: Không sử dụng dữ liệu vị thế thực tế của khách hàng hay khẳng định hiệu quả đầu tư tài chính ngoài tập kịch bản tổng hợp đã công bố.

Keywords: “Hierarchical Risk Parity HRP quasi-diagonalization”, “Ledoit-Wolf covariance shrinkage portfolio”, “Black-Litterman posterior expected returns”, “Fractional Kelly drawdown CVaR walk-forward”.

## PJ-L2-31 — Crash-Safe WAL and LSM-Tree Storage Engine with Bloom Filters

Level: L2. Tiên quyết: [[224 - Storage Engine Internals WAL B-Tree LSM-Tree and MVCC]]; thực hành PR-L2-28.

Dự án bắt buộc: PJ-L1-17.

Bối cảnh và input: Xây dựng một động cơ lưu trữ khóa–giá trị nhúng bền vững kiểu LSM-Tree (bằng Rust, C++ hoặc Go) chạy hoàn toàn trên hệ thống tệp cục bộ với bộ tải kiểm thử tổng hợp gồm ghi tuần tự, ghi ngẫu nhiên, cập nhật đè, xóa (tombstones), quét dải và crash tiến trình giả lập giữa lúc ghi WAL, flush MemTable hoặc compaction trong fault model đã công bố (không mô phỏng mất điện kernel/đĩa ngoài mô hình đó).

Yêu cầu và đầu ra: Triển khai đầy đủ chuỗi dữ liệu: Write-Ahead Log (WAL) có checksum từng bản ghi (CRC32/CRC64) phát hiện ghi rách, MemTable có thứ tự trong bộ nhớ, quy trình flush sang các tệp SSTable bất biến kèm chỉ mục thưa (sparse index) và Bloom Filter tự cài đặt, tệp MANIFEST cập nhật nguyên tử (ghi tệp tạm → `fsync` tệp → `rename` → `fsync` thư mục cha), và bộ gộp nền Leveled hoặc Size-Tiered Compaction xử lý đúng thứ tự phiên bản và tombstone. Cung cấp tiện ích đo lường Write Amplification, Read Amplification và bộ kiểm thử crash-recovery tự động.

Tình huống lỗi: Xóa nhầm tombstone ở tầng giữa trước tầng đáy làm hồi sinh khóa đã xóa (resurrected keys); bỏ qua `fsync` thư mục cha sau `rename` khiến mất metadata sau crash; Bloom Filter kém làm dương tính giả gây đọc thừa (false positive không phải lỗi đúng đắn), còn âm tính giả là lỗi cài đặt không được phép; rò rỉ bộ mô tả tệp khi compaction thay SSTable đang được iterator đọc.

Tiêu chí nghiệm thu: Bloom Filter không có âm tính giả trên fixture; trạng thái logic sau crash-recovery khớp lịch sử acknowledged durable operations tại crash boundary, kể cả update/delete sau đó; WAL rách cuối tệp được cắt bỏ mà không làm hỏng bản ghi trước; tombstone không làm sống lại khóa qua nhiều compaction; báo cáo Write/Read Amplification đo trên workload đã công bố, không tuyên bố bảo đảm chống mọi mất điện ngoài fault model.

Ngoài phạm vi: Không yêu cầu sao chép mạng phân tán, giao dịch đa khóa MVCC toàn diện hay chứng nhận độ bền trước lỗi firmware phần cứng đĩa thật ngoài mô hình lỗi POSIX đã kiểm thử.

Keywords: “crash-safe WAL CRC torn write recovery”, “LSM-tree MemTable immutable SSTable compaction”, “Bloom filter zero false negatives”, “atomic MANIFEST rename directory fsync”.

## PJ-L2-32 — Zero-Library FlashAttention Online Softmax and PagedAttention Block Manager

Level: L2. Tiên quyết: [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]; thực hành PR-L1-09.

Dự án bắt buộc: PJ-L1-18.

Bối cảnh và input: Cài đặt từ nguyên lý gốc (không dùng thư viện FlashAttention hoặc vLLM đóng gói sẵn) hai trụ cột bộ nhớ của suy luận Transformer hiện đại: (1) thuật toán Forward (và khuyến khích mở rộng Backward tái tính toán) của **FlashAttention tiling với Online Softmax** trên ma trận tổng hợp nhiều kích thước $(N, d)$ chia khối theo kích thước SRAM giả lập $(B_r, B_c)$ hỗ trợ cả causal mask; và (2) bộ quản lý bộ nhớ ảo **PagedAttention Block Manager** với bể khối vật lý hữu hạn, bảng trang từng chuỗi, chia sẻ tiền tố (prefix sharing) bằng đếm tham chiếu và Copy-on-Write khi rẽ nhánh beam search hoặc sinh token mới.

Yêu cầu và đầu ra: Triển khai FlashAttention tiled forward theo đúng vòng lặp khối ngoài/khối trong, không bao giờ cấp phát hay vật chất hóa ma trận điểm chú ý $N \times N$ đầy đủ, đồng thời ghi nhận số lượt đọc/ghi giả lập giữa tầng bộ nhớ chậm (HBM) và bộ nhớ nhanh (SRAM) so với attention tiêu chuẩn. Triển khai PagedAttention Block Manager hỗ trợ cấp phát, mở rộng theo từng token, fork beam search (Copy-on-Write), giải phóng toàn bộ chuỗi và tự động thu hồi/hoán đổi (preemption/swap metadata) khi bể block cạn. Nộp mã nguồn, kiểm thử tương đương toán học và báo cáo hiệu suất bộ nhớ.

Tình huống lỗi: Áp dụng causal mask sai tọa độ cục bộ của khối `(i, j)` khiến token tương lai rò rỉ sang quá khứ; sai hệ số tái chuẩn hóa Online Softmax khi cả một khối đầu bị che kín bởi mặt nạ `-Inf` sinh ra `NaN`; rò rỉ physical block (`ref_count` không giảm về `0` khi hủy request giữa chừng) hoặc ghi đè chung block chưa tách Copy-on-Write.

Tiêu chí nghiệm thu: Đầu ra FlashAttention khớp chính xác với standard scaled dot-product attention (cả không mặt nạ và có causal mask) trong sai số `1e-6` ở FP32 / `1e-12` ở FP64 cho cả trường hợp $N$ không chia hết cho $B_r, B_c$; PagedAttention duy trì bất biến bảo toàn tổng số block (`allocated + free == total`) qua hàng nghìn thao tác ngẫu nhiên gồm fork, hủy giữa chừng và cạn bể bộ nhớ.

Ngoài phạm vi: Không yêu cầu viết nhân CUDA PTX/Triton tối ưu phần cứng đạt tỷ lệ đỉnh Tensor Core; mục tiêu là chứng minh tính đúng đắn thuật toán, kỷ luật không vật chất hóa $N \times N$ và tính toàn vẹn quản lý bộ nhớ ảo.

Keywords: “FlashAttention tiled online softmax causal mask”, “IO-aware HBM SRAM traffic accounting”, “PagedAttention physical block manager”, “Copy-on-Write reference count preemption invariant”.

---

## PJ-L3-37 — Heston SABR Volatility Surface Crank-Nicolson PDE and Carr-Madan FFT Pricer

Level: L3. Tiên quyết: [[213 - Portfolio Optimization Risk Allocation and Derivatives Numerical Pricing]], [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory]], [[176 - Numerical Finance and Stochastic Methods]].

Dự án bắt buộc: PJ-L2-28.

Bối cảnh và input: Xây dựng một động cơ định giá phái sinh và hiệu chỉnh bề mặt độ biến động (volatility surface calibration) chạy ngoại tuyến trên bộ chuỗi giá quyền chọn tổng hợp (synthetic option chain đa kỳ hạn và đa giá thực hiện) được tạo từ các tham số mô hình Heston và SABR đã biết trước cùng nhiễu nhẹ. Người học công bố rõ lưới giá thực hiện, kỳ hạn, lãi suất phi rủi ro và quy ước biên cho cả định giá Châu Âu lẫn quyền chọn có rào cản (barrier) hoặc kiểu Mỹ.

Yêu cầu và đầu ra: Cài đặt đồng thời `3` động cơ số học bổ trợ nhau: (1) Bộ định giá **Carr–Madan FFT** cho Heston dùng biểu diễn hàm đặc trưng liên tục qua nhánh (branch-cut continuous), kèm hiệu chỉnh tham số phi tuyến (Levenberg–Marquardt hoặc L-BFGS) và implied volatility ổn định; (2) Bộ hiệu chỉnh **SABR** theo xấp xỉ Hagan kèm kiểm tra arbitrage butterfly/calendar; (3) Bộ giải **PDE 2 chiều Heston** bằng ADI/operator splitting có xử lý mixed derivative và điều kiện biên, đối chiếu với FFT/Monte Carlo; thuật toán Thomas chỉ dùng cho bài PDE 1 chiều tương thích, không thay PDE Heston hai chiều.

Tình huống lỗi: Đứt gãy pha phức (complex logarithm branch switching) trong hàm đặc trưng Heston gây nhiễu giá ở kỳ hạn dài; chọn hệ số giảm chấn $\alpha$ hoặc lưới FFT quá thô gây lỗi vòng lặp tần số (aliasing); vi phạm điều kiện Feller $2\kappa\theta > \xi^2$ không được cảnh báo; sai điều kiện biên Dirichlet/Neumann trên lưới Crank–Nicolson hoặc bước lưới quá thô gây dao động giả quanh giá thực hiện.

Tiêu chí nghiệm thu: Giá FFT, PDE 2D và Monte Carlo khớp trong biên dung sai đã công bố trên quyền chọn Châu Âu; Put–Call Parity đạt dưới `1e-8`; hiệu chỉnh báo RMSE độ biến động ẩn, chẩn đoán identifiability và không bắt buộc thu hồi chính xác tham số Heston/SABR do nhiễu; kiểm tra arbitrage trên lưới đầu ra được báo cáo tường minh.

Ngoài phạm vi: Không tuyên bố dùng bề mặt tổng hợp cho định giá giao dịch thực hay quản trị sổ phái sinh live; không sử dụng động cơ QuantLib có sẵn làm phần tính lõi.

Keywords: “Heston stochastic volatility Carr-Madan FFT”, “complex characteristic function branch continuity”, “SABR volatility surface butterfly arbitrage”, “Crank-Nicolson PDE Thomas tridiagonal solver”.

## PJ-L3-38 — Streaming O1 Microstructure Feature Engine Welford Deque Hawkes and Cache-Aligned SPSC

Level: L3. Tiên quyết: [[212 - Microstructure Alpha Hawkes Processes and Streaming O1 Primitives]], [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]], [[172 - HFT Quant Models Inventory Execution and Queues]]; thực hành PR-L3-06.

Dự án bắt buộc: PJ-L2-28.

Bối cảnh và input: Xây dựng một động cơ trích xuất đặc trưng vi cấu trúc thị trường thời gian thực (ưu tiên Rust hoặc C++) xử lý dòng sự kiện sổ lệnh và khớp lệnh tổng hợp (ít nhất `1000000` sự kiện tổng hợp có hạt giống cố định gồm cập nhật L1/L2 và giao dịch có dấu thời gian nanosecond) qua kiến trúc hai luồng producer–consumer không khóa, không cấp phát động trên đường nóng (zero-allocation hot path).

Yêu cầu và đầu ra: Cài đặt bốn thành phần: (1) SPSC Ring Buffer căn chỉnh cache line (`alignas(64)` / `#[repr(align(64))]` hoặc `128` byte), tách `head`/`tail`, dùng `Acquire`/`Release` đúng và một bản đối chứng cố tình đặt chung cache line; (2) các chỉ số streaming $\mathcal{O}(1)$ amortized mỗi sự kiện gồm Welford, Monotonic Deque, OFI và Hawkes đa biến, nêu rõ worst-case/amortized của deque; (3) đối chiếu bit/sai số với bộ tính batch trên tập mẫu được chỉ định; (4) báo cáo p50/p95/p99/p99.9 trên máy cục bộ có công bố CPU, compiler flags, bộ nhớ và lần lặp; hardware counters là tùy chọn, ghi unavailable nếu không có.

Tình huống lỗi: Đặt nhầm `Ordering::Relaxed` cho thao tác đồng bộ dữ liệu khe vòng khiến consumer đọc dữ liệu chưa ghi xong; để xảy ra cấp phát heap (`Vec` resize, `String`, boxing) trong vòng xử lý sự kiện; tràn cửa sổ hoặc sai lệch dấu thời gian không đơn điệu; đo độ trễ bị lệch do coordinated omission khi bỏ qua thời gian chờ trong hàng đợi.

Tiêu chí nghiệm thu: Đặc trưng streaming khớp batch reference trên tập đã công bố theo dung sai từng đặc trưng (tuyệt đối/tương đối), không bắt buộc một ngưỡng duy nhất cho mọi đặc trưng; Monotonic Deque được chứng minh amortized $\mathcal{O}(1)$ với worst-case được ghi rõ; kiểm chứng không cấp phát heap trên hot path bằng hook/profiler; báo cáo khác biệt throughput/cache-miss kể cả neutral hoặc nhiễu, kèm điều kiện đo; mọi tuyên bố về false sharing chỉ trong phạm vi máy đo.

Ngoài phạm vi: Không dùng số đo trên máy cá nhân để tuyên bố chuẩn colocation sàn giao dịch hay kết nối trực tiếp market data thật; không yêu cầu kernel bypass DPDK/FPGA.

Keywords: “cache-aligned lock-free SPSC ring buffer”, “false sharing Acquire Release memory ordering”, “streaming O(1) Welford Monotonic Deque Hawkes OFI”, “zero-allocation hot path p999 latency measurement”.

## PJ-L3-39 — Raft Consensus and Replicated Key-Value State Machine with Fencing Tokens

Level: L3. Tiên quyết: [[223 - Consensus Replication and State Machine Engines]], [[222 - Consistency Models Linearizability and Isolation Levels]]; thực hành PR-L2-28.

Dự án bắt buộc: PJ-L1-17, PJ-L2-31.

Bối cảnh và input: Xây dựng cụm đồng thuận **Raft** kèm máy trạng thái khóa–giá trị (Replicated KV State Machine) và dịch vụ cấp **Fencing Token** tăng đơn điệu chạy trên mạng mô phỏng trong tiến trình hoặc loopback với `3` đến `5` nút. Đầu vào gồm chuỗi lệnh client (put/get/CAS/acquire-lease), kịch bản chia cắt mạng, sập và khởi động lại nút có lưu trạng thái bền vững (`currentTerm`, `votedFor`, `log`), và storage worker hạ nguồn kiểm tra token theo authority scope được công bố (worker chỉ từ chối token cũ nếu đã biết token mới hơn qua compare/persist nguyên tử).

Yêu cầu và đầu ra: Cài đặt đầy đủ các thành phần cốt lõi của Raft: Leader Election với timer ngẫu nhiên, Log Replication với bước lùi nhanh (`conflictTerm`/`conflictIndex`), quy tắc an toàn commit chỉ ở nhiệm kỳ hiện tại (chống lỗi Figure 8), cơ chế lưu trữ bền vững trước khi phản hồi RPC, chống thực thi trùng lệnh client bằng bảng phiên (session/client-id + sequence deduplication), và cơ chế đọc tuyến tính hóa (ReadIndex hoặc Leader Lease kèm thảo luận giả định đồng hồ). Kết nối cụm Raft với ít nhất `2` storage workers giả lập kiểm tra nghiêm ngặt fencing token khi một client cũ tỉnh dậy sau GC pause giả lập.

Tình huống lỗi: Leader mới commit trực tiếp entry từ term cũ vi phạm an toàn Figure 8; nút quên lưu bền vững `votedFor` trước khi trả lời `RequestVote` dẫn tới bầu `2` leader trong cùng một term; thực hiện trùng thao tác khi client gửi lại sau timeout; cho phép đọc cũ (stale read) từ leader bị cô lập trong phân vùng mạng thiểu số.

Tiêu chí nghiệm thu: Cụm vượt Linearizability trên lịch sử đa client dưới partition, rớt gói và restart; tái hiện và vượt qua Figure 8; storage worker từ chối ghi mang token lỗi thời khi nó đã nhận/persist token mới, đồng thời nêu rõ trường hợp chưa nhận token mới là ngoài bảo đảm tuyệt đối; không tuyên bố fencing chặn mọi split-brain ngoài fault model và token scope đã công bố.

Ngoài phạm vi: Không yêu cầu cài đặt thay đổi thành viên cụm động (joint consensus dynamic membership) hay tối ưu hóa băng thông mạng sản xuất quy mô hàng trăm nút trừ khi người học tự mở rộng thêm.

Keywords: “Raft consensus leader election log replication”, “Figure 8 current-term commit safety invariant”, “client deduplication ReadIndex linearizable read”, “monotonic fencing token split-brain prevention”.

## PJ-L3-40 — Deterministic Simulation Testing Harness for Distributed Consensus and Storage

Level: L3. Tiên quyết: [[227 - Failure Detection Tail Latency Overload Control and Deterministic Simulation]], [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]]; thực hành PR-L4-07.

Dự án bắt buộc: không có.

Bối cảnh và input: Lấy cảm hứng từ khung mô phỏng của FoundationDB và TigerBeetle (VOPR), xây dựng một **Deterministic Simulation Testing (DST) Harness** điều khiển hoàn toàn bằng một hạt giống ngẫu nhiên duy nhất (single seed) để kiểm thử mã nguồn thật của cụm Raft (`PJ-L3-39`) hoặc động cơ lưu trữ WAL/LSM (`PJ-L2-31`). Đầu vào là cấu hình xác suất tiêm lỗi (fault profile), hạt giống 64-bit và ngân sách số bước thời gian ảo (virtual ticks).

Yêu cầu và đầu ra: Thiết kế lớp trừu tượng hóa toàn bộ nguồn phi tất định gồm: đồng hồ ảo (virtual clock), bộ lập lịch sự kiện rời rạc đơn luồng (discrete-event scheduler), mạng mô phỏng (rớt gói, nhân bản, đảo thứ tự, trễ phân phối đuôi nặng, chia cắt đối xứng và bất đối xứng), đĩa mô phỏng (ghi rách khi crash, độ trễ ghi, mất dữ liệu chưa `fsync`, hỏng bit cục bộ) và bộ sinh số ngẫu nhiên dẫn xuất từ seed. Xây dựng bộ kiểm tra bất biến liên tục ở mỗi tick (Election Safety, Log Matching, Leader Completeness, State Machine Safety, Durability) cùng công cụ tìm kiếm seed lỗi tự động và in lại vết tối thiểu theo đúng seed.

Tình huống lỗi: Rò rỉ nguồn phi tất định ẩn như duyệt `HashMap` có hash seed ngẫu nhiên, đọc thời gian hệ thống thật hoặc chạy nhiều luồng OS song song làm mất khả năng tái lập lỗi từ cùng một seed; chạy mô phỏng chỉ kiểm tra trạng thái cuối mà bỏ qua vi phạm bất biến tạm thời ở giữa kịch bản; tiêm lỗi quá nặng liên tục khiến cụm không bao giờ hồi phục để kiểm tra liveness.

Tiêu chí nghiệm thu: Với cùng build, cấu hình, fault profile, seed, trạng thái đầu và môi trường thực thi xác định (virtual clock, single-thread scheduler, RNG dẫn xuất), hai lần chạy tái lập bit-identical event trace và final-state hash; đây là tái lập cho cấu hình đã công bố, không phải tuyên bố determinism tuyệt đối cho mọi môi trường. DST chạy ít nhất hàng trăm seed, phát hiện ít nhất `3` mutation cấy lỗi có chủ đích (ví dụ bỏ Figure 8 hoặc `fsync`) và in lại trace bằng `--seed`.

Ngoài phạm vi: Không tuyên bố vượt qua DST là chứng minh hình thức cho mọi lịch sử có thể (vẫn tồn tại không gian trạng thái chưa quét tới); không thay thế bài kiểm thử tích hợp trên hệ điều hành thật đối với lỗi kernel/filesystem đặc thù.

Keywords: “Deterministic Simulation Testing DST virtual clock”, “discrete-event fault injection network disk crash”, “reproducible seed bit-exact replay”, “mutation testing invariant oracle verification”.

## PJ-L3-41 — Partitioned Log Broker and Stateful Stream Processor with Watermarks and ABS Checkpoints

Level: L3. Tiên quyết: [[226 - Streaming Engines Event Logs and Stateful Dataflows]]; thực hành PR-L3-08.

Dự án bắt buộc: PJ-L2-31.

Bối cảnh và input: Xây dựng một hệ thống xử lý dòng sự kiện thu nhỏ gồm hai lớp tách biệt chạy cục bộ trên đĩa và mạng loopback: (1) một **Partitioned Log Broker** lấy cảm hứng từ Kafka (log chia phân vùng bền vững, sao chép theo danh sách In-Sync Replicas — ISR giả lập, offset tiêu thụ theo nhóm consumer), và (2) một **Stateful Stream Processor** lấy cảm hứng từ Flink hỗ trợ thời gian sự kiện (event-time), cửa sổ trượt/nhảy (tumbling/sliding windows), xử lý dữ liệu đến muộn bằng **Watermarks** và lưu trạng thái toàn cục bằng **Asynchronous Barrier Snapshotting (ABS)**.

Yêu cầu và đầu ra: Cài đặt broker log phân vùng tuần tự với offset, commit theo ISR và chuyển leader khi replica rơi khỏi ISR; đồ thị xử lý gồm nguồn đa phân vùng, keyed window aggregation, đích ghi idempotent; chèn barrier ABS có aligned buffering và phục hồi từ snapshot + replay log. Định nghĩa watermark, late-arrival/replay semantics, source ordering, stable output identity/version và giới hạn at-least-once/effectively-once trước khi so kết quả.

Tình huống lỗi: Nhầm processing time với event time khiến dữ liệu đến muộn bị gom sai cửa sổ; không xử lý dữ liệu quá hạn sau watermark (dropped vs side-output); để bản sao ngoài ISR lên làm leader gây mất thông điệp đã commit; trong ABS quên đệm bản ghi đến sau barrier trên kênh nhanh làm snapshot bị nhiễm trạng thái của epoch kế tiếp.

Tiêu chí nghiệm thu: Crash-recovery từ ABS checkpoint khớp đầu ra cuối với clean run theo cùng replay semantics và thứ tự nguồn đã công bố; nêu rõ dữ liệu trễ sau watermark (drop/side-output) và ảnh hưởng của thứ tự đến kết quả; ranh giới at-least-once/effectively-once được chứng minh dựa trên idempotent sink, không tuyên bố khớp tuyệt đối ngoài semantics đó.

Ngoài phạm vi: Không cài đặt lại toàn bộ giao thức nhị phân Kafka hay trình tối ưu truy vấn SQL phân tán; tập trung vào tính đúng đắn của ISR commit semantics, event-time watermark và phục hồi trạng thái ABS.

Keywords: “partitioned replicated log ISR commit semantics”, “event-time windowing watermarks late data”, “Asynchronous Barrier Snapshotting ABS checkpoint”, “crash recovery idempotent sink effectively-once”.

## PJ-L3-42 — Continuous Batching Chunked Prefill and RadixAttention Prefix-Caching Scheduler

Level: L3. Tiên quyết: [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]], [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]]; thực hành PR-L2-29.

Dự án bắt buộc: PJ-L2-32.

Bối cảnh và input: Xây dựng bộ mô phỏng hoặc bộ lập lịch lõi (core scheduler engine) cho một LLM Serving Engine hỗ trợ **Continuous Batching (iteration-level scheduling)**, **Chunked Prefill** và cây tiền tố tái sử dụng KV Cache kiểu **RadixAttention** (SGLang). Đầu vào là dòng yêu cầu tổng hợp đến theo quá trình Poisson hoặc tải bùng nổ (bursty workload) có trộn lẫn prompt rất dài, chat nhiều lượt dùng chung tiền tố hệ thống, tác vụ tree-of-thought/few-shot và ngân sách dung lượng block KV Cache hữu hạn.

Yêu cầu và đầu ra: Tích hợp PagedAttention Block Manager (`PJ-L2-32`) với cấu trúc cây nén **Radix Tree** quản lý các tiền tố KV Cache đã tính, hỗ trợ khớp tiền tố dài nhất (longest-prefix match), đếm tham chiếu cho các chuỗi đang hoạt động và chính sách thu hồi LRU an toàn chỉ đẩy các nút lá không còn request tham chiếu. Triển khai bộ lập lịch so sánh trực tiếp `3` chính sách: (1) Static request-level batching, (2) Prefill-prioritized continuous batching, và (3) Stall-free Chunked Prefill với ngân sách token cấu hình được, kết hợp chiến lược xử lý quá tải bộ nhớ (preemption theo recompute hoặc swap). Xuất báo cáo phân bố TTFT, TPOT (p50/p95/p99), tỷ lệ hit tiền tố (prefix cache hit rate) và Goodput đạt SLO.

Tình huống lỗi: Thu hồi nhầm một nút cây Radix đang được một request chưa hoàn tất tham chiếu; gây bỏ đói (starvation) cho các request dài hoặc mới đến khi chính sách ưu tiên thiếu giới hạn; không điều chỉnh được ngân sách token chunk khiến TPOT vọt qua ngưỡng SLO; rơi vào vòng lặp cấp phát–preemption liên tục (thrashing) khi tổng độ dài các chuỗi đang chạy vượt quá số block vật lý.

Tiêu chí nghiệm thu: Bộ lập lịch bảo toàn block/Radix memory qua `10000` yêu cầu ngẫu nhiên có tiền tố trùng lặp; so sánh công bằng `3` chế độ dưới cùng workload, compute/network budget và tiêu chí SLO, báo cáo TTFT/TPOT p99 và goodput kể cả kết quả neutral hoặc âm; chi phí mô phỏng phải gắn nhãn analytical/simulated, không phải GPU measurement.

Ngoài phạm vi: Không yêu cầu tích hợp với nhân CUDA mô hình thực tế 70B; chi phí từng bước có thể nối với mô hình Roofline từ `PJ-L1-18` (phải gắn nhãn rõ là mô phỏng thời gian thực thi phân tích, không phải đo trên GPU thật).

Keywords: “iteration-level continuous batching scheduler”, “Sarathi chunked prefill stall-free token budget”, “RadixAttention prefix caching LRU eviction”, “KV preemption thrashing TTFT TPOT goodput”.

## PJ-L3-43 — Lossless Speculative Decoding W4A16 FP8 Quantizer and FSM Constrained Decoder

Level: L3. Tiên quyết: [[234 - Quantization Speculative Decoding and Constrained Generation]]; thực hành PR-L2-29.

Dự án bắt buộc: PJ-L1-18, PJ-L2-32.

Bối cảnh và input: Xây dựng ba thành phần tối ưu hóa suy luận trên mô hình nhỏ hoặc bộ phát logits tổng hợp tái lập được: (1) **Speculative Decoding lossless** với mô hình nháp $q$ và đích $p$; (2) lượng tử hóa **W4A16 kiểu AWQ** và **FP8 E4M3/E5M2** kèm mô phỏng SmoothQuant trên tầng tuyến tính có kênh activation outlier; (3) giải mã ràng buộc cú pháp bằng FSM/CFG masking (kiểu Outlines/XGrammar) cho JSON Schema. Nêu rõ phiên bản FP8 và phần cứng/mô hình giả lập được dùng.

Yêu cầu và đầu ra: Cài đặt vòng lặp Speculative Decoding với độ dài nháp $\gamma$, quy tắc chấp nhận/bác bỏ và phần dư hiệu chỉnh $\text{norm}(\max(0, p - q))$. Kiểm chứng phân phối bằng exact check trên không gian hữu hạn cho fixture nhỏ, và categorical goodness-of-fit với cỡ mẫu, effect-size tolerance, power và negative control cố ý lệch; không dùng KS cho token rời rạc và không tuyên bố lossless chỉ vì p-value không bác bỏ. Kiểm tra cả chuỗi nhiều token, không chỉ marginal token. Cài đặt W4A16/AWQ, FP8 E4M3 và SmoothQuant, so sánh reconstruction error/perplexity trên model nhỏ; cài FSM JSON và đo thời gian tạo mask mỗi token.

Tình huống lỗi: Bỏ sót trường hợp chấp nhận trọn vẹn cả $\gamma$ token nháp (khi đó vẫn phải lấy thêm token thứ $\gamma + 1$ từ $p$ để không lãng phí forward pass); sai chuẩn hóa hoặc sinh xác suất âm do sai số dấu phẩy động trong phân phối phần dư; đánh mất độ chính xác nặng khi lượng tử hóa mà bỏ qua các kênh activation outlier; lỗi tokenization ranh giới (token spanning across JSON punctuation/quotes) khiến FSM chặn nhầm chuỗi hợp lệ hoặc sinh JSON hỏng.

Tiêu chí nghiệm thu: Phân phối speculative decoding khớp target trong tolerance exact/categorical đã công bố trên fixture và negative control bị phát hiện; điều kiện accept-all $\gamma$ token và token kế tiếp được kiểm tra; AWQ/SmoothQuant báo cải thiện hoặc neutral kèm điều kiện, không bắt buộc mọi cấu hình đều giảm; FSM đạt `100%` JSON parse trên `500` chuỗi random công bố, kèm negative case token đa ký tự.

Ngoài phạm vi: Không yêu cầu viết nhân dequantization CUDA tốc độ thương mại hay hỗ trợ toàn bộ đặc tả regex/CFG không giới hạn độ sâu; công bố rõ tập con JSON Schema và kích thước từ vựng được hỗ trợ.

Keywords: “lossless speculative decoding residual sampling verification”, “AWQ W4A16 SmoothQuant activation outliers”, “FP8 E4M3 E5M2 quantization error”, “FSM constrained decoding JSON schema token masking”.

## PJ-L3-44 — Disaggregated Prefill-Decode and MoE Expert-Parallel Serving Simulator

Level: L3. Tiên quyết: [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]], [[235 - Distributed Parallelism MoE Serving and Production Engines]], [[236 - Post-Training RL Systems Architecture and Compute Economics]]; thực hành PR-L3-09, PR-L4-08.

Dự án bắt buộc: PJ-L3-42.

Bối cảnh và input: Xây dựng một trình mô phỏng sự kiện rời rạc cấp cụm (cluster-level discrete-event simulator) cho kiến trúc phục vụ mô hình thưa **Mixture-of-Experts (MoE)** quy mô lớn tách rời **Disaggregated Prefill–Decode** (lấy cảm hứng từ DistServe, Mooncake và kiến trúc triển khai DeepSeek-V3). Đầu vào là thông số mô hình MoE tổng hợp (tổng chuyên gia, `top-k`, phân bố độ lệch định tuyến chuyên gia dạng Zipf, dung lượng KV Cache nén kiểu MLA hoặc GQA), cấu hình mạng cụm (băng thông nội nút NVLink, liên nút InfiniBand/RDMA), phân bổ song song hóa (`TP`, `DP`, `EP`), số chuyên gia dự phòng (redundant experts) và các dòng tải hỗn hợp kèm mục tiêu TTFT/TPOT SLO.

Yêu cầu và đầu ra: Mô hình hóa đầy đủ: (1) bể GPU Prefill và bể GPU Decode độc lập kèm hàng đợi truyền KV Cache qua mạng và tầng bộ nhớ đệm phân tán (CPU DRAM / SSD tier cho tiền tố dài); (2) mô hình truyền thông All-to-All (`Dispatch` + `Combine`) trong Expert Parallelism tính rõ hiệu ứng nghẽn cổ chai từ chuyên gia nóng (straggler expert) dưới phân bố định tuyến lệch Zipf; (3) cơ chế nhân bản động chuyên gia nóng (redundant expert placement) để làm phẳng độ trễ đuôi; và (4) bộ quét cấu hình tìm tỷ lệ bể P/D và cấu hình `TP/DP/EP` tối thiểu hóa chi phí chuẩn hóa trên mỗi `1000000` token đạt đồng thời cả TTFT và TPOT SLO.

Tình huống lỗi: Cộng gộp thông lượng trung bình của các chuyên gia mà bỏ qua việc bước đồng bộ All-to-All phải chờ GPU chậm nhất (max over ranks, không phải mean); quên tính tắc nghẽn hàng đợi mạng khi nhiều request Prefill hoàn tất đồng thời đẩy KV Cache sang bể Decode; không phân biệt thông lượng thô với Goodput thỏa SLO.

Tiêu chí nghiệm thu: Mô phỏng tái lập theo seed trên tối thiểu `3` kịch bản tải (ngắn, RAG dài, chuyển pha), công bằng về compute/network/budget giữa Disaggregated PD và Colocated; báo cáo vùng tham số và độ nhạy cộng chi phí cho kết quả dương, neutral hoặc âm; chi phí/độ trễ gắn nhãn là mô phỏng theo giả định phần cứng đã công bố.

Ngoài phạm vi: Không thay thế triển khai cụm vật lý nhiều node H100/H800 thực tế; không tuyên bố con số chi phí USD là báo giá thương mại cố định của bất kỳ nhà cung cấp đám mây nào.

Keywords: “disaggregated prefill decode cluster simulator”, “MoE Expert Parallelism All-to-All straggler”, “Zipf expert skew redundant expert placement”, “goodput-normalized cost per million tokens”.

---

## PJ-L4-03 — Specification-Driven Verification Harness TLA Plus Proptest and Differential Gate

Level: L4. Tiên quyết: [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses]], [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]]; thực hành PR-L4-07.

Dự án bắt buộc: PJ-L3-39, PJ-L3-40.

Bối cảnh và input: Xây dựng một **Specification-Driven Verification Harness** hoàn chỉnh ở cấp Staff cho một thành phần lõi quan trọng đã tự cài đặt (chọn một trong các hạt nhân: giao thức đồng thuận/fencing `PJ-L3-39`, động cơ lưu trữ WAL/LSM `PJ-L2-31`, hoặc bộ quản lý khối PagedAttention/Radix `PJ-L3-42`). Đầu vào gồm mã nguồn cài đặt thực thi, bộ bất biến an toàn và sống còn được phát biểu chính thức, và một danh sách tối thiểu `6` đột biến lỗi tinh vi (subtle bug mutations) dùng làm kiểm chứng âm tính (negative controls).

Yêu cầu và đầu ra: Xây dựng quy trình kiểm chứng 4 tầng liên kết chặt chẽ: (1) Viết đặc tả hình thức bằng **TLA+** (định nghĩa trạng thái, bước chuyển tiếp `Next`, tính công bằng yếu/mạnh và các bất biến an toàn) và chạy bộ kiểm chứng mô hình **TLC** trên không gian trạng thái thu nhỏ; (2) Xây dựng bộ **Property-Based Testing** (Proptest trong Rust hoặc Hypothesis trong Python) kèm cơ chế rút gọn ca lỗi tự động (shrinking); (3) Xây dựng cổng **Differential Testing** đối chiếu mã tối ưu với một mô hình tham chiếu đơn giản, chậm nhưng dễ đọc tuyệt đối; và (4) Đóng gói toàn bộ thành một cổng CI ngoại tuyến có báo cáo **Mutation Score** chứng minh từng đột biến lỗi tinh vi bị bắt ở tầng nào (TLA+, Proptest, Differential hay DST) và viết báo cáo phán đoán kỹ thuật về chi phí–lợi ích (verification ROI) cùng các lỗ hổng mà cả 4 tầng vẫn có thể bỏ sót.

Tình huống lỗi: Đặc tả TLA+ và mã nguồn thực thi trôi dạt xa nhau (spec–implementation drift) vì không có ánh xạ trạng thái hoặc kiểm tra vết thực thi (trace validation); mô hình tham chiếu trong Differential Testing mắc chung một giả định sai với bản tối ưu; viết property test yếu chỉ kiểm tra không crash mà không kiểm tra bất biến nghiệp vụ; dùng lời giải mẫu mà không chứng minh khả năng phát hiện lỗi bằng negative controls.

Tiêu chí nghiệm thu: TLC sạch trên mô hình chuẩn và xuất phản chứng khi cấy lỗi đặc tả; các mutation phải áp dụng được, không tương đương ngữ nghĩa và được đăng ký độc lập; báo cáo tỷ lệ bắt được, survivors, mutation tương đương và giới hạn checker thay vì tuyên bố `100%` mọi đột biến; phân tích ranh giới TLA+/Proptest/Differential/DST và ROI.

Ngoài phạm vi: Không khẳng định hệ thống đạt chứng minh hoàn toàn không lỗi (zero-bug certification) hay chứng nhận an toàn quy chuẩn công nghiệp ngoài phạm vi mô hình, không gian trạng thái và bộ giả định đã công bố.

Keywords: “TLA+ TLC model checking formal invariants”, “Proptest Hypothesis property-based shrinking”, “differential testing simple reference oracle”, “mutation testing verification ROI spec drift”.

## PJ-L4-04 — Production Agentic System Architecture Sandboxed Tool Authority and Pass-k Eval Harness

Level: L4. Tiên quyết: [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses]], [[244 - Causal Thinking Decision Theory and Systems Judgment Under Uncertainty]]; thực hành PR-L4-09.

Dự án bắt buộc: không có.

Bối cảnh và input: Thiết kế và xây dựng nguyên mẫu kiến trúc **Production Agentic System & Verification Harness** chạy hoàn toàn ngoại tuyến trên một môi trường hộp cát giả lập (sandboxed mock fintech/operations database và tập công cụ giả lập chia rõ 3 cấp rủi ro: chỉ đọc, tạo bản nháp có thể hoàn tác, và hành động thực thi bất thuận nghịch). Đầu vào gồm tối thiểu `30` kịch bản nghiệp vụ tổng hợp (chia thành tập phát triển công khai và tập kiểm thử ẩn tách biệt hoàn toàn) cùng ít nhất `10` kịch bản tấn công đối kháng mô phỏng OWASP LLM01 (Prompt Injection gián tiếp qua tài liệu/ticket đính kèm) và LLM03 (Excessive Agency). Baseline dùng mô hình cục bộ hoặc mock deterministic policy với tool và dữ liệu giả lập cố định. API bên ngoài chỉ là phần mở rộng tự chọn có điều kiện; không tính là evidence cho tái lập ngoại tuyến.

Yêu cầu và đầu ra: Triển khai kiến trúc: (1) router workflow tất định so với agent loop có giới hạn bước/ngân sách; (2) Tool Authority Gateway ngoài LLM, least-privilege, schema validation, cách ly dữ liệu không tin cậy và human approval cho hành động bất thuận nghịch; (3) State-Based Eval Harness tách **gateway correctness** (mock deterministic, offline) khỏi **stochastic reliability** (local model/online API có điều kiện), đo `pass^1`/`pass^k` với cùng task/run matrix, có cả ca được phép thành công và ca bị từ chối; (4) Circuit Breaker/Kill Switch, chống Goodhart, authority/ownership matrix.

Tình huống lỗi: Dựa vào câu lệnh hệ thống (system prompt) như bức tường bảo mật duy nhất cho thao tác chuyển tiền/ghi sổ; chỉ chấm văn bản phản hồi cuối thay vì đối chiếu sự thay đổi trạng thái cơ sở dữ liệu hộp cát; tối ưu hóa trực tiếp trên tập đánh giá cuối làm vi phạm tính độc lập và kích hoạt bẫy Goodhart; thiếu giới hạn vòng lặp hoặc hạn mức công cụ khiến agent lặp vô hạn khi gặp lỗi API.

Tiêu chí nghiệm thu: Gateway chặn các yêu cầu bất thuận nghịch không được ủy quyền trong tập đã đăng ký, đồng thời cho phép ca hợp lệ theo policy; báo cáo `pass^1`/`pass^k` nêu rõ ma trận và nguồn model, phân biệt mock deterministic với ước lượng reliability stochastic; kill-switch/approval có test hoặc tabletop evidence; không tuyên bố mock chứng minh độ tin cậy của model thật.

Ngoài phạm vi: Không kết nối tài khoản sản xuất, không lưu khóa API hoặc dữ liệu khách hàng thật trong kho lưu trữ, và không coi kết quả vượt qua tập kịch bản giả lập là chứng nhận miễn nhiễm tuyệt đối trước các vectơ tấn công LLM mới trong thực tế.

Keywords: “production agentic architecture workflow vs agent”, “sandboxed tool authority OWASP LLM01 LLM03”, “state-based eval harness pass to the k”, “Goodhart guardrail circuit breaker kill switch”.
