---
title: 265 - FineEnvs Case Study Map and Zero-to-Production RL Environment Playbook
tags: [ai/rl-environments, fineenvs, playbook, case-study, grpo, openenv, harbor, practice]
aliases: ["FineEnvs Case Study Map", "Zero-to-Production RL Env Playbook"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L1, L2, L3, L4]
---

# Bản đồ Case Study FineEnvs (00–10) và Playbook Dựng RL Environment từ 0 đến Production

## Phạm vi và mục tiêu tài liệu

Tài liệu này tổng hợp toàn bộ **11 dự án đánh số (`00`–`10`)** cùng các nhánh mở rộng của [`FineEnvs`](https://huggingface.co/FineEnvs) ([GitHub `adithya-s-k/FineEnvs`](https://github.com/adithya-s-k/FineEnvs)) cạnh hai case study định lượng thực tế (**`VietQuant Trap Bench`** và **`Tread-Quant`**), kèm **checklist 6 bước dựng RL Environment** và **3 đề bài thực hành (problem-only, không kèm lời giải)**.

Mọi đường dẫn và thông số dự án dưới đây phản ánh trực tiếp README và metadata đã kiểm chứng tại nguồn (`2027-01-02`); các mục chưa công bố metric số đầy đủ được giữ nguyên tính chất mô tả, tuyệt đối không suy diễn thêm.

---

## 1. Bản đồ Toàn bộ Case Study (`FineEnvs 00–10` + Hệ sinh thái Liên quan)

| # | Dự án / Nguồn | Miền bài toán & Giao diện | Sandbox / Backend | Cơ chế Reward / Verifier | Kết quả hoặc bài học đã xác minh |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **`00`** | [`00-environments-101`](https://github.com/adithya-s-k/FineEnvs/tree/main/00-environments-101) | `Wordle` (1 tool), `Jupyter` (4 tool), `Desktop` (19 tool `computer_20251124`) | Pure Python / E2B Sandbox / E2B Desktop | Deterministic state / code exec / MCP image blocks | 18 bản cài đặt xuyên suốt **6 framework** (`openenv`, `ors`, `nemo_gym`, `verifiers`, `skyrl_gym`, `gem`) nhờ tách `core/`. |
| **`01`** | [`01-latex-ocr`](https://github.com/adithya-s-k/FineEnvs/tree/main/01-latex-ocr) | Single-turn VLM: ảnh công thức → LaTeX | OpenEnv Space + HF Jobs | Normalized LaTeX edit distance + exact match + padding guard | Loop end-to-end đầu tiên trên `Qwen3-VL-2B` với GRPO, chạy được không cần GPU cục bộ. |
| **`02`** | [`02-watercolour`](https://github.com/adithya-s-k/FineEnvs/tree/main/02-watercolour) | Code-to-art: `Qwen3.5-35B-A3B` viết `p5.brush` | Headless Chromium render | HPS aesthetic preference model + VLM judge so pool tham chiếu | Thử nghiệm 3 công thức reward cho bài toán *"taste / không có đáp án duy nhất"*. |
| **`03`** | [`03-geoguesser`](https://github.com/adithya-s-k/FineEnvs/tree/main/03-geoguesser) | Multi-turn VLM định vị toàn cầu (panorama Mapillary) | OpenEnv Space | Sai số khoảng cách thực tế (km) | `Qwen3.5-4B` vượt `gpt-5.4-mini` và `claude-haiku-4.5` trên 200 task held-out (~`` `$100` ``, 10h trên 4×A100); redesign reward 1 lần. |
| **`04`** | [`04-smoldataenvs`](https://github.com/adithya-s-k/FineEnvs/tree/main/04-smoldataenvs) | `5,394` task khoa học dữ liệu từ 471 Kaggle dataset (`5,000` train / `250` test / `144` eval) | Sandbox + Harbor suites | 4 bậc tất định (exact → tolerance → list/pct → symbolic); 0 LLM judge | Mọi task đều phải qua vòng giải xác nhận live; so sánh `shuffled` vs `Easy→Hard` curriculum qua `1,119` bước GRPO. |
| **`05`** | [`05-multi-harness-rl`](https://github.com/adithya-s-k/FineEnvs/tree/main/05-multi-harness-rl) | Agent dữ liệu đa harness (`Harbor`, `OpenCode`, `SETA`) | HF Jobs / Slurm | Verifier của `SmolDataEnvs` + TiTO | Pilot lịch sử `2026-09-30` (`4d9c040`): Harbor `17%→32%` vs Native OpenCode `24%→20%`; Whitebox SETA lỗi HTTP timeout ở bước `31`. |
| **`06`** | [`06-multilingual`](https://github.com/adithya-s-k/FineEnvs/tree/main/06-multilingual) | OCR 22 ngôn ngữ (1M+ trang) & ASR 102 ngôn ngữ | OpenEnv Server | Deterministic OCR/ASR metrics | Huấn luyện `Gemma 4 E4B` đọc & nghe tiếng Kannada (`gemma-4-E4B-it-kannada-{ocr,asr}-grpo`). |
| **`07`** | [`07-simulation-environments`](https://github.com/adithya-s-k/FineEnvs/tree/main/07-simulation-environments) | `PortSimEnv v1` (Barcelona 2024, 3 tool) & `v2–v5` (Scale AI, AgentEnv, 60 tuần) | OpenEnv / AgentEnv | Đối chiếu nghiệm tối ưu chứng minh bằng **CP-SAT** | `v1`: GPT-6.1 Sol `0.888`. `v2–v5`: Claude Opus 5.5 `0.857`, GPT-6 Astra `0.851`, Qwen3.8-27B hợp lệ `1/60`. |
| **`08`** | [`08-math-environments`](https://github.com/adithya-s-k/FineEnvs/tree/main/08-math-environments) | `Scott Wu Math`, `openai/math` (`369` bài Lean 4), `FineProofEnvs` (`5,073`/`128`) | Harbor + Comparator / HF Sandboxes | Exact expr / Lean 4 kernel / Rubric 0–7 (`gpt-oss-20b`) | `Qwen3.5-2B` trên `FineProofEnvs`: `0.217→0.407` (`120b` regrade `0.259→0.464`); phát hiện judge tha thứ mâu thuẫn nội tại. |
| **`09`** | [`09-retroenv`](https://github.com/adithya-s-k/FineEnvs/tree/main/09-retroenv) | Retrosynthesis hóa học (9 tool ngược về nguyên liệu mua được) | OpenEnv Server | Answer-key-free: thư viện phản ứng đóng băng + `102,915` hóa chất tồn kho | `Qwen3.8-27B` GRPO `0.118→0.338 pass@1` (`core150`), hard `0.035→0.18`; ghi nhận đỉnh rồi giảm khi không phạt KL. |
| **`10`** | [`10-design-world`](https://github.com/adithya-s-k/FineEnvs/tree/main/10-design-world) | Tái dựng thiết kế trên 8 editor (6 replica + Inkscape & Penpot thật) | Headless Chromium / Daytona / Docker | Đọc ngược layer tài liệu thực của editor (`DesignWorldBench` 420 ep) | Có `verify_server` kiểm expert=`1.0`, empty=`0.0`; 3 surface (GUI / tools / HTML) trên cùng OpenEnv server. |
| **`+`** | **`Repo2RLEnv`** *(HF datasets)* | `pr-diff`, `pr-runtime`, `commit-runtime`, `cve-patches`, `code-instruct`, `equivalence-tests` | Harbor suites | Diff / runtime test / patch / equivalence check | Tự động hóa chuyển đổi kho mã thực và lịch sử commit/PR thành môi trường RL có kiểm chứng. |
| **`+`** | **`MiMo-V2.6-RL`** *(HF datasets)* | Các bộ Harbor code, general, music, webdev | Harbor suites | Domain verifiers | Minh họa mở rộng định dạng Harbor thống nhất xuyên nhiều miền tác vụ khác nhau. |
| **`VQ`** | **`VietQuant` & `Tread-Quant`** *(cùng tác giả)* | Nghiên cứu định lượng nhân quả (`15`-trap oracle; `gpt-oss-20b` / `Qwen3-4B`) | Pure Python stdlib / Modal gVisor / `bwrap` | Dual-run counterfactual Run A vs Run B + paired clean twins | 2-epoch SFT sụp OOD (`10.4%→3.3%`, bỏ đọc file `257/270` ep); 12-step pure online GRPO đạt `22.2%` (`60/270`), `0` lỗi chí mạng. |

---

## 2. Checklist 6 Giai đoạn Dựng RL Environment Chuẩn Production

| Giai đoạn | Việc cần hoàn tất | Cổng nghiệm thu (Exit Gate) |
| :--- | :--- | :--- |
| **1. Đặc tả & Lọc Task** | Viết rõ input, tool surface tối thiểu, định nghĩa `done`/`truncated`, tách biệt `train` / `eval` / `fresh` theo *family* (chống rò rỉ dạng bài). | Mọi task được lời giải chuẩn xác nhận giải được **ngay trong sandbox mục tiêu** (`reward = 1.0`). |
| **2. Tách `core/`** | Viết toàn bộ máy trạng thái và oracle thuần Python/Rust trong `core/`, không import `trl`/`vllm`/`openenv`. | Bộ unit test chạy offline trên CPU dưới vài giây; deterministic theo `seed`. |
| **3. Adapter Giao thức** | Bọc `core/` bằng adapter mỏng (`OpenEnv` HTTP hoặc `Harbor` / `Verifiers`). | Không có logic chấm điểm nào nằm lẫn trong mã prompt hay LLM harness. |
| **4. Threat Model & `verify_server`** | Tắt mạng, mount verifier read-only, giới hạn cgroup/timeout, tạo **paired clean twins** và chặn output padding. | `expert = 1.0`, `empty = 0.0`, test `reset()` không rò rác, 3+ test giả lập reward hacking bị chặn sạch. |
| **5. Tích hợp Huấn luyện** | Bật `loss_mask = 0` trên observation tokens, giữ **TiTO** `token_ids`, thêm `reward_std` floor / lọc nhóm vô tương phản, log telemetry (Trackio/W&B). | Smoke test 2 bước hoàn tất + reload checkpoint + kiểm chứng `rollout_train_kl` ở bước 0 ([[236 - Post-Training RL Systems Architecture and Compute Economics\|236]]). |
| **6. Đánh giá & Phát hành** | Chấm `held-out` + `general` retention (`zero-critical`), đọc tay ít nhất 20–30 trace đạt điểm cao & điểm thấp, công bố dataset/config/giới hạn. | Báo cáo rõ chi phí GPU-giờ, khoảng tin cậy/seeds và *điều môi trường không chứng minh*. |

---

## 3. Ba Đề bài Thực hành (Problem-Only — Không kèm Lời giải)

> Tuân thủ kỷ luật học tập của kho tri thức tại [[253 - Master Zero-Library and Systems Project Briefs|253]]: các bài dưới đây chỉ nêu đề bài và tiêu chí nghiệm thu.

- **`RL-ENV-01` — Pure-Python Deterministic Env + OpenEnv Wrapper (L1–L2):**
  Thiết kế một môi trường multi-turn thuần Python (ví dụ *Order-Book Execution Puzzle* 10 tick với 3 hành động rời rạc `wait`, `limit`, `market` hoặc *SQL Query Debug* trên bảng SQLite in-memory). Tách `core/` khỏi adapter HTTP; viết `verify_server` chứng minh replay tối ưu = `1.0`, no-op = `0.0`, và `reset()` xóa sạch trạng thái sau lỗi.
- **`RL-ENV-02` — Counterfactual Leakage Verifier & Clean Twins (L2–L3):**
  Dựng một verifier chạy 2 lần (Run A lịch sử thật vs Run B nhiễu dữ liệu sau `cutoff_t`) bên trong `bwrap` hoặc Docker `--network=none`. Tạo 5 kịch bản lỗi (negative shift, global z-score, backward fill, survivorship filter, unadjusted split) và 5 clean twins. Mục tiêu: bắt đủ `5/5` lỗi và đạt `0/5` dương tính giả trên clean twins.
- **`RL-ENV-03` — Rubric Judge Contradiction Audit (L3–L4):**
  Lấy 30 cặp lời giải kỹ thuật (15 đúng hoàn chỉnh, 15 cài cố ý 1 mâu thuẫn tinh vi ngay sau một đoạn lập luận đúng). Đo false-positive rate $\eta$ của một LLM judge, tính độ tinh khiết tín hiệu $\text{Precision}(p, \eta)$ tại $p = 0.20$ và $p = 0.40$, rồi đề xuất ít nhất 2 kiểm tra tất định tiền xử lý giúp hạ $\eta$.

---

## 4. Liên kết toàn nhánh `69`

- Quay về bản đồ chính: [[260 - RL Environments and Agentic Post-Training Hub|260]]
- Ôn nền tảng lý thuyết: [[261 - Classical and Deep RL Foundations TD DQN Deadly Triad SAC and World Models|261]] · [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]]
- Kiến trúc, oracle & training: [[262 - RL Environment Architecture Frameworks and Sandbox Engineering|262]] · [[263 - Verifiable Reward Design Oracles Simulation Graders and Anti-Hacking Threat Models|263]] · [[264 - Multi-Turn Agentic RL Multi-Harness Training TiTO and Curriculum Dynamics|264]]
- Hạ tầng & đánh giá: [[236 - Post-Training RL Systems Architecture and Compute Economics|236]] · [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses|241]] · [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses|242]]

---

## 5. Từ khóa tìm kiếm (Search Keywords)

Keywords: FineEnvs case study map 00-10, Repo2RLEnv MiMo-V2.6-RL, zero-to-production RL environment checklist, verify_server threat model, SmolDataEnvs PortSimEnv RetroEnv DesignWorld FineProofEnvs openai/math, RL-ENV-01 RL-ENV-02 RL-ENV-03 practice briefs.
