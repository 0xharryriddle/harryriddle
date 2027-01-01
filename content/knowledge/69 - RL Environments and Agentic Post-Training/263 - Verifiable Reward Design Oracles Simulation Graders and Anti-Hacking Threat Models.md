---
title: 263 - Verifiable Reward Design Oracles Simulation Graders and Anti-Hacking Threat Models
tags: [ai/rl-environments, rlvr, reward-design, verifiers, anti-hacking, goodhart, fineenvs, tread-quant]
aliases: ["Verifiable Reward Design", "RL Oracles and Anti-Hacking", "Five Verifier Archetypes"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L0, L1, L2, L3, L4]
---

# Thiết kế Phần thưởng Kiểm chứng được: 5 Nguyên mẫu Oracle, Mô phỏng và Chống Reward Hacking

## Tiên quyết, vị trí và phạm vi bằng chứng

- **Tiên quyết & Cầu nối:** Đọc [[260 - RL Environments and Agentic Post-Training Hub|260]], [[262 - RL Environment Architecture Frameworks and Sandbox Engineering|262]], [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses|241]] và [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses|242]]. Nối tiếp sang [[264 - Multi-Turn Agentic RL Multi-Harness Training TiTO and Curriculum Dynamics|264]].
- **Nguồn kỹ thuật chính:** [`FineEnvs` (`01`–`10`, `Repo2RLEnv`)](https://huggingface.co/FineEnvs), `VietQuant Trap Bench` và `Tread-Quant`. Các số liệu từ từng môi trường đều trích theo đúng báo cáo công bố; bảng độ tinh khiết tín hiệu (signal purity) và Goodhart divergence là **dữ liệu tổng hợp (synthetic worked-theory, Python-verified)**.

---

## 1. Năm Nguyên mẫu Bộ Kiểm chứng (Five Verifier Archetypes)

Trong hậu huấn luyện RLVR, câu hỏi quan trọng nhất không phải *"thưởng bao nhiêu"* mà là *"cái gì làm chứng cho câu trả lời đó mà chính sách không thể giả mạo"*. Tổng hợp từ 11 dự án [`FineEnvs`](https://github.com/adithya-s-k/FineEnvs) cùng `VietQuant` và `Tread-Quant`, mọi verifier thực chiến đều rơi vào 1 trong 5 nguyên mẫu:

| Nguyên mẫu | Ví dụ tiêu biểu (đã xác minh) | Cơ chế chấm điểm | Điểm mù / giới hạn trung thực |
| :--- | :--- | :--- | :--- |
| **1. Exact & Normalization Ladder** | `LaTeX OCR`, `SmolDataEnvs` (`5,394` Kaggle tasks), `Scott Wu Math` (`3,639` train / `200` test) | So khớp chính xác qua thang chuẩn hóa: exact match → numeric tolerance từng task → list/percent normalization → symbolic equivalence (không LLM judge). `LaTeX OCR` thêm edit distance và guard chống padded completion. | Yêu cầu đáp án ngắn có thể chuẩn hóa; không tự đánh giá được lập luận mở nếu đáp án tình cờ đúng. |
| **2. Solver-Optimal & Simulation** | `PortSimEnv v1` (Barcelona 2024, 3 tool), `PortSimEnv v2–v5` (Scale AI, 60 tuần), `GeoGuesser` | So sánh kế hoạch của agent với nghiệm tối ưu chứng minh bằng **CP-SAT** (`PortSimEnv v1`: GPT-6.1 Sol `0.888`) hoặc sai số khoảng cách km trên ảnh Mapillary (`GeoGuesser`). `v2–v5` thêm tin tức trực tiếp, hoa tiêu/tàu kéo, gió dự báo và hãng tàu phản hồi. | Khoảng cách *sim-to-real*: simulator tái lập bản ghi quá khứ nhưng có thể bỏ sót biến ngoại sinh không được ghi nhận. |
| **3. Answer-Key-Free Kernel & Invariant Oracle** | `openai/math` (`369` task Lean 4 + Comparator), `RetroEnv` (9 tool, `102,915` hóa chất), **`Tread-Quant`** | **Không cần đáp án cứng.** `openai/math` chỉ cho `reward = 1` khi kernel Lean 4 chấp nhận đúng mệnh đề. `RetroEnv` kiểm tra từng phản ứng với thư viện đóng băng và mọi lá nằm trong danh mục nhà cung cấp (mọi tuyến tổng hợp hợp lệ đều được tính). `Tread-Quant` chạy script 2 lần (**Run A** thật vs **Run B** nhiễu tương lai sau mốc cắt) + **clean twins**. | `RetroEnv` nói rõ: *thư viện có phản ứng tương tự* không đồng nghĩa bảo đảm hiệu suất hay an toàn trong phòng lab. `Tread-Quant` kiểm chứng tính nhân quả, không đảm bảo lợi nhuận giao dịch thật. |
| **4. Preference, Aesthetic & Rubric Judge** | `Watercolour` (`p5.brush` + HPS + VLM judge), `FineProofEnvs` (`5,073` train / `128` test, rubric 0–7) | Khi không có bộ kiểm chứng hình thức, dùng mô hình thẩm mỹ (`HPS`) hoặc LLM chấm theo rubric (`gpt-oss-20b` trong `FineProofEnvs`). `Qwen3.5-2B` tăng từ `0.217 → 0.407` sau `500` updates (`gpt-oss-120b` regrade: `0.259 → 0.464`). | **Rủi ro tha thứ mâu thuẫn:** Kiểm toán thủ công của `FineProofEnvs` phát hiện cả hai judge (`20b` và `120b`) đôi khi **bỏ qua mâu thuẫn nội tại nằm quanh một ý đúng**! |
| **5. Live Document-State Readback** | `DesignWorld` (`DesignGym`: 8 editor — 6 replica trình duyệt + Inkscape & Penpot thật) | Agent thao tác qua GUI, tool hoặc HTML; lúc submit, môi trường **đọc trực tiếp cây tài liệu/layer nội tại của phần mềm thiết kế** để đối chiếu hình học với bản gốc (`420`-episode `DesignWorldBench`). | Phải bảo trì adapter riêng cho từng phần mềm thật (Inkscape, Penpot) trong Daytona/Docker. |

---

## 2. Lọc Task Khả thi Trước khi Huấn luyện (`Repo2RLEnv` & Pre-Admission Proof)

Một quy tắc vàng từ `SmolDataEnvs`, `openai/math` và nhóm `Repo2RLEnv` (`repo2rlenv-pr-diff`, `pr-runtime`, `commit-runtime`, `cve-patches`, `code-instruct`, `equivalence-tests`):

> **"Mỗi điểm 0 phải là tuyên bố về mô hình, không phải lỗi của đề bài."**

Trước khi đưa bất kỳ task nào vào tập train RL, pipeline phải vượt qua **3 cổng sàng lọc**:
1. **Live Solution Reproduction:** Một agent mạnh hoặc lời giải chính thức (ví dụ chứng minh chính thức ở cả `369` bài `openai/math`) phải chạy thành công *ngay trong sandbox mục tiêu* và vượt qua chính verifier. Bất kỳ task nào mơ hồ, thiếu thư viện hay flakiness đều bị loại bỏ.
2. **Baseline Sanity Check:** Lời giải rỗng / đoán ngẫu nhiên / sao chép ngây thơ phải nhận đúng `0.0` (chặn trường hợp test suite quá dễ hoặc assert sai).
3. **Counterexample / Twin Check (với bài toán phát hiện lỗi):** Với mọi task có lỗi (như bẫy look-ahead trong `Tread-Quant`), tạo một **clean twin** không có lỗi để chặn chiến thuật gian lận "cứ xóa hết code / trả lời thận trọng mặc định là được điểm".

---

## 3. Toán học Goodhart Drift và Độ tinh khiết Tín hiệu khi Judge Sai

Giả sử trong một tập rollout, xác suất mô hình thực sự giải đúng là $p$, còn LLM judge (hoặc verifier yếu) có **tỷ lệ dương tính giả (false-positive / hackable rate) $\eta$** — tức nhận nhầm lời giải sai là đúng. Khi đó:
- Tỷ lệ thưởng đúng thật (True Positive): $\text{TP} = p$.
- Tỷ lệ thưởng ảo do lỗi judge/hacking (False Positive): $\text{FP} = (1 - p)\eta$.
- **Độ tinh khiết tín hiệu thưởng (Signal Precision):**

$$\text{Precision}(p, \eta) = \frac{p}{p + (1 - p)\eta}$$

Kết quả tính toán tổng hợp (Python-verified):

| Tỷ lệ giải đúng thật $p$ | Judge FP $\eta = 0.00$ (Oracle tất định) | $\eta = 0.05$ | $\eta = 0.12$ | $\eta = 0.25$ |
| :---: | :---: | :---: | :---: | :---: |
| **`0.20`** *(giai đoạn đầu RL / bài khó)* | **`100.00%`** | `83.33%` | **`67.57%`** | **`50.00%`** |
| **`0.40`** *(giai đoạn giữa RL)* | **`100.00%`** | `93.02%` | `84.75%` | `72.73%` |

**Hệ quả cực kỳ sắc bén:** Ngay cả khi judge chỉ có $\eta = 0.12$, trên các bài khó đầu quá trình huấn luyện ($p = 0.20$), cứ 3 lần mô hình được **cộng reward dương** thì có gần **1 lần (`32.43%`) là reward rác/hacking**! Khi vòng lặp RL tối ưu hóa mạnh qua hàng trăm bước, gradient sẽ khuếch đại chính đúng `32.43%` kẽ hở đó, làm proxy score tăng vọt trong khi độ chính xác thật (held-out) lao dốc (*Goodhart Divergence*).

---

## 4. Threat Model Chống Reward Hacking (6 Lớp Phòng thủ Bắt buộc)

1. **Tách quyền hệ thống tệp & mạng:** Gắn bộ test / verifier ở chế độ `read-only` ngoài vùng ghi của agent, tắt mạng (`--network=none`), không truyền khóa API hay đáp án mẫu vào biến môi trường container.
2. **Kiểm tra cấu trúc chống padded/gaming output:** Ví dụ guard chống đệm chuỗi trong `LaTeX OCR`; từ chối lời giải vi phạm ràng buộc độ dài hay cấu trúc.
3. **Bắt buộc đối chiếu hai chiều (Paired Clean Twins):** Ngăn agent học hành vi phá hoại an toàn ("tắt hết giao dịch để tránh look-ahead") trong `Tread-Quant`.
4. **Kiểm chứng bằng kernel/solver thay vì so chuỗi:** Ưu tiên Lean 4 + Comparator, CP-SAT, hay thư viện hóa học đóng băng (`RetroEnv`) thay vì kiểm tra đáp án cố định dễ học thuộc.
5. **Audit mẫu đạt điểm tối đa (`qualitative spot-check`):** Như `FineProofEnvs` kiểm tra thủ công bài chứng minh để phát hiện *mâu thuẫn ẩn quanh ý đúng* — tuyệt đối không tin mù vào đường cong reward tăng.
6. **Chính sách regrade độc lập:** Đánh giá checkpoint bằng **judge mạnh hơn hoặc verifier giữ kín** (ví dụ `gpt-oss-120b` regrade cho `gpt-oss-20b`, và tập `fresh` salt mới hash-pinned trong `Tread-Quant`).

---

## 5. Minh họa trực quan và Mô phỏng tương tác

![24_rl_env_curriculum_and_verifiers.svg](../assets/figures/24_rl_env_curriculum_and_verifiers.svg)

```mermaid
flowchart LR
    Task["Raw Task / Repo PR / Kaggle"] --> Gate{"Pre-Admission Proof\n(Expert=1.0, Empty=0.0)"}
    Gate -->|"Pass"| Pool["Verified RL Task Pool"]
    Gate -->|"Ambiguous / Flaky"| Drop["Dropped"]
    Pool --> Roll["Isolated Agent Sandbox\n(No net, RO verifier)"]
    Roll --> Ver{"Verifier Archetype"}
    Ver --> Det["Exact / Solver / Lean 4 /\nCounterfactual Dual-Run"]
    Ver --> Jud["Rubric / Aesthetic Judge\n(Spot-check + Regrade!)"]
```

- **Mô phỏng tương tác (offline):** [GRPO Contrast, Drift & Sandbox Pool (`rl-env-verifier-curriculum`)](../docs/visual-lab/index.html#sim=rl-env-verifier-curriculum)

---

## 6. Giới hạn phạm vi

- **Không có verifier nào tuyệt đối cho mọi miền:** Các bài toán mở về thẩm mỹ (`Watercolour`), nghiên cứu chiến lược hay lập luận ngôn ngữ tự nhiên vẫn cần rubric/preference judge — khi đó phòng thủ thực tế là **kiểm tra mẫu, regrade đa mô hình và giới hạn KL/số bước cập nhật**.
- **Chi phí ẩn của solver/kernel:** Lean 4 compilation hay CP-SAT có thể tốn CPU/thời gian đuôi nặng; cần cache kết quả và đặt timeout cứng.

---

## 7. Tự kiểm tra nhanh (Learner Self-Checks)

1. Với $p = 0.15$ (tác vụ khó) và judge có tỷ lệ dương tính giả $\eta = 0.10$, hãy tính độ tinh khiết tín hiệu $\text{Precision}(p, \eta)$ và giải thích vì sao RL từ mô hình yếu trên judge nhiễu dễ học hành vi gian lận ngay 50 bước đầu.
2. Tại sao `RetroEnv` được xem là *answer-key-free verifier* và điều đó tránh được dạng reward hacking nào so với việc so khớp chuỗi với một bằng sáng chế cố định?
3. Nêu một kịch bản reward hacking cụ thể mà **cả** `Exact Match` lẫn `unit test` trong cùng thư mục agent có thể bị qua mặt, và biện pháp cô lập hệ thống nào chặn được nó.

---

## 8. Từ khóa tìm kiếm (Search Keywords)

Keywords: RLVR verifiable reward design, five verifier archetypes, SmolDataEnvs PortSimEnv CP-SAT, openai/math Lean 4 Comparator, RetroEnv answer-key-free verifier, FineProofEnvs rubric judge contradiction, DesignWorld DesignGym document readback, Repo2RLEnv pre-admission proof, Tread-Quant counterfactual dual-run oracle clean twins, Goodhart divergence reward hacking signal purity.
