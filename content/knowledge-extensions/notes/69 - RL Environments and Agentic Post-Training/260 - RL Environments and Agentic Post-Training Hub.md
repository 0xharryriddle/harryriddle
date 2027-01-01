---
title: 260 - RL Environments and Agentic Post-Training Hub
tags: [ai/rl-environments, post-training, fineenvs, agentic-rl, verifiers, learning/navigation]
aliases: ["RL Environments Hub", "Agentic Post-Training Hub", "FineEnvs Architecture Hub"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L0, L1, L2, L3, L4]
---

# RL Environments và Agentic Post-Training — Bản đồ kiến trúc hệ thống

## 1. Tiên quyết, phạm vi và vì sao nhánh `69` tồn tại

Trước nhánh `69 - RL Environments and Agentic Post-Training`, kho tri thức đã phủ ba mảnh ghép riêng lẻ của Học tăng cường (Reinforcement Learning):

- **Toán nền tảng & lý thuyết điều khiển:** [[207 - Stochastic Calculus Optimal Control and Reinforcement Learning Theory|207]] (MDP, POMDP, Bellman optimality, HJB, Itô calculus).
- **Thuật toán hậu huấn luyện LLM:** [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]] (LinUCB, Thompson Sampling, PPO+GAE, GRPO, RLOO, CQL/IQL, DPO, RLVR).
- **Hạ tầng cụm GPU & kinh tế học compute:** [[236 - Post-Training RL Systems Architecture and Compute Economics|236]] (colocated `3D-HybridEngine`/veRL vs disaggregated rollout, stragglers, train–inference mismatch, ZeRO/FSDP VRAM).

Tuy nhiên, trong thực chiến hậu huấn luyện agent năm 2026–2027, có **hai khoảng trống lớn** cần đóng lại:
1. **Cầu nối từ Classical / Deep RL sang Post-Training:** TD learning, SARSA vs Q-Learning, maximization bias, Double Q, DQN, *Deadly Triad*, Soft Actor-Critic (SAC / Maximum-Entropy RL) và Model-Based RL / World Models.
2. **Kỹ nghệ Môi trường RL (RL Environment Engineering):** Như dự án mã nguồn mở [`FineEnvs`](https://huggingface.co/FineEnvs) ([GitHub `adithya-s-k/FineEnvs`](https://github.com/adithya-s-k/FineEnvs)) đúc kết: *"the algorithm isn't the hard part any more — the environment is."* Thuật toán (GRPO, PPO, RLOO) đã khá ổn định; nút thắt quyết định mô hình agent học được năng lực thật hay học vẹt/gian lận nằm ở **thiết kế không gian công cụ, cô lập sandbox, oracle kiểm chứng, chống reward hacking và lịch trình curriculum**.

Phạm vi của nhánh này kết nối chặt chẽ với [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS|200]], [[230 - AI Inference and Post-Training Engines Hub|230]], [[240 - AI-Era Mastery and Verification Hub|240]], [[241 - Specification-Driven Engineering Formal Methods and Verification Harnesses|241]] và [[242 - Agentic Systems Architecture Context Engineering and Eval Harnesses|242]]. Toàn bộ số liệu từ `FineEnvs` và `Tread-Quant` đều trích dẫn theo đúng phạm vi công bố; các ví dụ tính toán số học minh họa (max-bias, độ tinh khiết judge, Little's Law, GRPO group contrast) được gắn nhãn rõ là **dữ liệu tổng hợp (synthetic worked-theory, Python-verified)**.

---

## 2. Bản đồ kiến trúc 5 tầng của một hệ thống Agentic RL Environment

```text
  [Policy / LLM Agent: π_θ (BF16 Trainer + vLLM/SGLang Rollout)]
                               │
                               ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 5: Multi-Turn Training Loop & Curriculum                      │  ──▶ Note 264
  │   • TiTO exact token IDs, observation-token loss masking            │
  │   • Dynamic group filtering (1 − p^G − (1−p)^G), Easy → Hard        │
  │   • Multi-harness generalization (Harbor / OpenCode / SETA)         │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 4: Verifiable Reward, Oracles & Threat Model                  │  ──▶ Note 263
  │   • Exact/numeric ladders, CP-SAT optimal refs, Lean 4 kernel       │
  │   • Dual-run counterfactual oracles, live DOM/document readback     │
  │   • Anti-hacking: read-only tests, no net, clean-twin parity        │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 3: Framework Adapter & Protocol Surface                       │  ──▶ Note 262
  │   • OpenEnv · ORS · NeMo Gym · Verifiers · SkyRL Gym · GEM          │
  │   • HTTP server vs in-process; Harbor / AgentEnv orchestration      │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 2: Framework-Agnostic `core/` & Isolated Sandbox Pool         │  ──▶ Note 262, 265
  │   • reset() / step() state machine, typed tools, MCP image blocks   │
  │   • E2B · Daytona · Modal gVisor · Docker · bwrap (L = λW sizing)   │
  └──────────────────────────────┬──────────────────────────────────────┘
                                 │
                                 ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │ Layer 1: Mathematical Foundations (Classical & Deep RL)             │  ──▶ Note 207, 261
  │   • TD(0)/SARSA/Q-Learning, Double Q, DQN & Deadly Triad            │
  │   • Soft Actor-Critic (MaxEnt RL) ↔ KL-regularized LLM RL           │
  │   • Model-Based RL error O(H²ε) vs exact deterministic sandboxes    │
  └─────────────────────────────────────────────────────────────────────┘
```

```mermaid
flowchart LR
    F["207 · MDP / Bellman"] --> D["261 · TD / DQN / SAC / World Models"]
    D --> A["214 · PPO / GRPO / RLOO / DPO"]
    A --> S["236 · RL Cluster & Compute"]
    S --> E["262 · Env Architecture & Sandboxes"]
    E --> V["263 · Verifiers & Anti-Hacking"]
    V --> M["264 · Multi-Turn & Multi-Harness RL"]
    M --> P["265 · FineEnvs Map & Playbook"]
    V -.-> H["241 / 242 · Specs & Eval Harnesses"]
```

---

## 3. Lộ trình 6 bài học cốt lõi (`260`–`265`)

| Mã bài | Tiêu đề & Trọng tâm kỹ thuật | Cấp độ | Hình SVG / Mô phỏng đi kèm |
|---|---|---|---|
| **260** *(bài này)* | Bản đồ tổng quan RL Foundations & RL Environments (`FineEnvs` lens) | L0–L4 | Tổng hợp `23`, `24` |
| [[261 - Classical and Deep RL Foundations TD DQN Deadly Triad SAC and World Models\|261]] | TD(0)/TD($\lambda$), SARSA vs Q-Learning, Double Q, DQN, *Deadly Triad*, TD3, SAC (MaxEnt RL) và World Models vs exact sandboxes | L0–L4 | `23_rl_deadly_triad_and_sac_entropy.svg` · `rl-td-sac-world` |
| [[262 - RL Environment Architecture Frameworks and Sandbox Engineering\|262]] | Nguyên lý tách `core/`, 6 framework (`OpenEnv`, `ORS`, `NeMo Gym`, `Verifiers`, `SkyRL Gym`, `GEM`), `Wordle`/`Jupyter`/`Desktop`, HTTP vs in-process, `L = λW` | L1–L4 | `rl-env-verifier-curriculum` |
| [[263 - Verifiable Reward Design Oracles Simulation Graders and Anti-Hacking Threat Models\|263]] | 5 nguyên mẫu verifier (`SmolDataEnvs`, `PortSimEnv`, `openai/math`, `RetroEnv`, `FineProofEnvs`, `DesignWorld`, `Tread-Quant`), `Repo2RLEnv`, Goodhart drift | L1–L4 | `24_rl_env_curriculum_and_verifiers.svg` · `rl-env-verifier-curriculum` |
| [[264 - Multi-Turn Agentic RL Multi-Harness Training TiTO and Curriculum Dynamics\|264]] | Observation loss masking, TiTO exact token IDs, multi-harness RL (`Harbor` vs `OpenCode` vs `SETA`), SFT collapse vs pure online RL, curriculum & zero-KL peak | L2–L4 | `rl-env-verifier-curriculum` · `rl-ppo-dpo` |
| [[265 - FineEnvs Case Study Map and Zero-to-Production RL Environment Playbook\|265]] | Bản đồ toàn bộ 11 dự án `FineEnvs` (`00`–`10`) + `Repo2RLEnv` + `Tread-Quant`, checklist 6 bước dựng env chuẩn production, 3 bài thực hành problem-only | L1–L4 | Tham chiếu toàn nhánh |

---

## 4. Thang năng lực L0–L4 cho Kỹ sư RL Environments & Post-Training

| Cấp độ | Năng lực cốt lõi cần làm chủ | Minh chứng đầu ra cụ thể |
|---|---|---|
| **L0 — RL Intuition** | Phân biệt on-policy vs off-policy (SARSA vs Q-Learning), giải thích *maximization bias*, *Deadly Triad*, mục tiêu Maximum-Entropy của SAC và vì sao LLM RLVR thích sandbox tất định hơn world model học xấp xỉ. | Tự giải tay bước cập nhật TD(0), tính độ lệch `E[max Q]` tăng theo `M` và lập bảng so sánh PPO vs GRPO vs SAC. |
| **L1 — Single-Env Design** | Tách logic miền `core/` khỏi adapter giao thức; định nghĩa tool schema chặt, observation gọn, `reset()` tất định và bài kiểm tra `verify_server` (`expert = 1.0`, `empty = 0.0`). | Dựng 1 môi trường pure-Python kiểu `Wordle` bọc qua HTTP server có bộ unit test phát hiện rò rỉ đáp án. |
| **L2 — Verifier & Threat Model** | Thiết kế oracle không phụ thuộc LLM judge (exact/tolerance ladder, CP-SAT, kernel checker hoặc counterfactual dual-run), gắn `paired clean twins` và cô lập quyền đọc/ghi trong sandbox. | Viết threat model và ít nhất 3 test giả lập reward hacking (sửa file test, padding, exploit proxy) mà verifier phải chặn đứng. |
| **L3 — Multi-Turn Training** | Thiết lập loss masking chỉ tính trên token hành động, giữ nguyên **TiTO** token IDs, theo dõi xác suất nhóm tương phản GRPO `1 - p^G - (1-p)^G`, và điều phối Easy → Hard curriculum. | Chạy hoặc tái lập pipeline GRPO đa lượt có kiểm chứng giữ năng lực tổng quát (`general` retention) và kiểm toán trace thủ công. |
| **L4 — Fleet Scale & Co-Design** | Sizing cụm sandbox song song bằng Little's Law (`L = λW`) + dự phòng straggler `p99`, thiết kế multi-harness training tránh quá khớp công cụ, và ra quyết định kiến trúc colocated vs disaggregated. | Thiết kế RFC cho nền tảng RL env 1.000+ phiên đồng thời kèm bảng chi phí mỗi điểm tăng held-out và quy trình đánh giá độc lập. |

---

## 5. Tài liệu & Hệ sinh thái tham chiếu chính

| Nguồn | Vai trò chính | Bài học liên kết |
|---|---|---|
| [`FineEnvs` (Hugging Face Hub)](https://huggingface.co/FineEnvs) · [GitHub `adithya-s-k/FineEnvs`](https://github.com/adithya-s-k/FineEnvs) | 11 dự án end-to-end (`00`–`10`), 55 datasets, 21 models, 40 Spaces, Apache-2.0 | `262`, `263`, `264`, `265` |
| [`rl-environments-guide`](https://huggingface.co/spaces/AdithyaSK/rl-environments-guide) | Hướng dẫn kiến trúc thiết kế, triển khai và mở rộng RL environments | `262`, `265` |
| Sutton & Barto — *Reinforcement Learning: An Introduction* (2nd ed.) | TD($\lambda$), SARSA/Q-Learning, Double Q, *Deadly Triad*, Dyna-Q | `261` |
| Mnih et al. (2015) · Haarnoja et al. (2018) · Fujimoto et al. (2018) | DQN, Soft Actor-Critic (MaxEnt RL), TD3 continuous control | `261` |
| DeepSeekMath / DeepSeek-R1 · HybridFlow / veRL ([[140 - Verified Source Register\|140]]) | GRPO, RLVR, `3D-HybridEngine` colocated architecture | `214`, `236`, `264` |
| **Tread-Quant** & **VietQuant Trap Bench** *(dự án thực tế cùng tác giả)* | Counterfactual dual-run oracle, clean twins, SFT collapse vs pure online GRPO | `263`, `264`, `265` |

---

## Phòng thí nghiệm Trực quan và Hình SVG

Hai hình vector tổng hợp và hai mô phỏng ngoại tuyến mới cho nhánh `69`:

![23_rl_deadly_triad_and_sac_entropy.svg](../assets/figures/23_rl_deadly_triad_and_sac_entropy.svg)

![24_rl_env_curriculum_and_verifiers.svg](../assets/figures/24_rl_env_curriculum_and_verifiers.svg)

- **Mô phỏng tương tác (offline):** [TD Max-Bias, SAC & Horizon (`rl-td-sac-world`)](../docs/visual-lab/index.html#sim=rl-td-sac-world) · [GRPO Contrast, Drift & Sandbox Pool (`rl-env-verifier-curriculum`)](../docs/visual-lab/index.html#sim=rl-env-verifier-curriculum)
- **Thư viện đầy đủ:** [Xem toàn bộ hình SVG](../docs/visual-lab/gallery.html)

---

## 6. Tự kiểm tra nhanh trước khi đi sâu (Learner Self-Checks)

1. Tại sao cùng một thuật toán GRPO có thể sụp đổ hoặc gian lận khi thay đổi cấu trúc môi trường mà không sửa một dòng công thức loss nào?
2. Liệt kê 3 lý do khiến một nhiệm vụ có *deterministic verifier* (như `SmolDataEnvs` hay `openai/math`) đáng tin cậy hơn mô hình LLM-as-a-Judge trong vòng lặp RL 500–1.000 bước.
3. Trong kiến trúc Agentic RL, ranh giới giữa **lỗi do mô hình không đủ năng lực** và **lỗi do môi trường mơ hồ / bị lỗi hạ tầng** được tách bạch bằng bước kiểm định nào trước khi đưa task vào tập train?

---

## 7. Từ khóa tìm kiếm (Search Keywords)

Keywords: RL environments FineEnvs hub, agentic post-training stack, OpenEnv Harbor AgentEnv NeMo Gym Verifiers SkyRL Gym GEM, verifiable rewards RLVR counterfactual oracle, TD learning DQN deadly triad SAC maximum entropy world models, TiTO token-in token-out observation masking multi-harness RL curriculum Little's Law sandbox scaling.
