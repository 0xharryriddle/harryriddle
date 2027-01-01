---
title: 264 - Multi-Turn Agentic RL Multi-Harness Training TiTO and Curriculum Dynamics
tags: [ai/agentic-rl, multi-turn, multi-harness, tito, curriculum, grpo, sft-collapse, fineenvs, tread-quant]
aliases: ["Multi-Turn Agentic RL", "Multi-Harness RL and TiTO", "GRPO Curriculum Dynamics"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L1, L2, L3, L4]
---

# Huấn luyện RL Agentic Đa lượt: Multi-Harness, TiTO, SFT Collapse và Động lực Curriculum

## Tiên quyết, vị trí và phạm vi nguồn

- **Tiên quyết & Cầu nối:** Đọc [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]], [[236 - Post-Training RL Systems Architecture and Compute Economics|236]], [[262 - RL Environment Architecture Frameworks and Sandbox Engineering|262]] và [[263 - Verifiable Reward Design Oracles Simulation Graders and Anti-Hacking Threat Models|263]].
- **Nguồn kỹ thuật chính:** [`FineEnvs / 05-multi-harness-rl`](https://github.com/adithya-s-k/FineEnvs/tree/main/05-multi-harness-rl) (`RESULTS.md` snapshot `2026-09-30`), [`04-smoldataenvs`](https://github.com/adithya-s-k/FineEnvs/tree/main/04-smoldataenvs), [`03-geoguesser`](https://github.com/adithya-s-k/FineEnvs/tree/main/03-geoguesser), [`09-retroenv`](https://github.com/adithya-s-k/FineEnvs/tree/main/09-retroenv), [`08-math-environments/fineproof`](https://github.com/adithya-s-k/FineEnvs/tree/main/08-math-environments/fineproof) và thực nghiệm `Tread-Quant`. Bảng GRPO group contrast là **toán học tổng hợp (synthetic worked-theory, Python-verified)**.

---

## 1. Cơ chế Quỹ đạo Đa lượt: Observation Masking và TiTO

Khi chuyển từ RL 1 lượt (math Q&A) sang **Agentic RL đa lượt** (gọi tool liên tục 5–30 lượt trong một sandbox), hai lỗi kỹ thuật âm thầm phá hỏng quá trình huấn luyện nếu triển khai sơ sài:

### 1.1. Observation-Token Loss Masking (Chỉ tính gradient trên token do agent sinh)

Một trajectory đa lượt xen kẽ: `[system] → [user] → [assistant_1 + tool_call_1] → [tool_obs_1] → [assistant_2] → [tool_obs_2] ...`
- Các token `tool_obs_t` (stdout/stderr, nội dung file, HTML, stack trace) **do môi trường trả về, không do $\pi_\theta$ quyết định**.
- Bắt buộc đặt `loss_mask = 0` trên toàn bộ `system`, `user` và `tool_obs_t`, chỉ giữ `loss_mask = 1` trên các token hành động do assistant sinh. Nếu quên mask, policy gradient sẽ thưởng/phạt xác suất mô hình "dự đoán thông báo lỗi của terminal" và làm nổ phương sai KL!

### 1.2. Token-In Token-Out (TiTO)

Trong kiến trúc tách rollout (vLLM/SGLang) và trainer (FSDP/TRL), nếu worker chuyển chuỗi rollout đã sinh sang văn bản thuần rồi **re-tokenize lại** ở phía trainer, các ranh giới BPE/chat-template và token gọi công cụ có thể lệch đi vài ID.
- **TiTO (Token-In Token-Out)** lưu giữ và truyền thẳng **mảng `token_ids` chính xác từ bộ sinh rollout** kèm mặt nạ hành động sang trainer (kết nối trực tiếp với lỗi *train–inference precision mismatch* ở [[236 - Post-Training RL Systems Architecture and Compute Economics|236]]). Trong bản validate của `FineEnvs/05-multi-harness-rl`, chế độ Harbor kiểm chứng rõ ràng cặp rollout được chấm với **TiTO và verified tool counts**.

---

## 2. Multi-Harness RL: Tránh Quá khớp Một Giao diện Công cụ

Một sai lầm phổ biến khi train agent là gắn chặt mô hình vào đúng một khung prompt/tool duy nhất. Khi triển khai ở một client khác (khác tên tool, khác format trả lỗi), độ chính xác rơi mạnh.

Dự án [`FineEnvs / 05-multi-harness-rl`](https://github.com/adithya-s-k/FineEnvs/tree/main/05-multi-harness-rl) so sánh ba chế độ huấn luyện trên cùng tập 25 task held-out (snapshot `2026-09-30 17:45 UTC`, 100 cặp task–harness cho blackbox, 25 episode native cho whitebox, *lưu ý đây là pilot lịch sử ở commit `4d9c040`, mẫu lấy mẫu nhiệt độ `0.8` độc lập*):

| Chế độ huấn luyện | Baseline `pass@1` | Checkpoint-100 `pass@1` | Trạng thái & bài học vận hành |
| :--- | :---: | :---: | :--- |
| **Native OpenCode** | `24/100 = 24%` | `20/100 = 20%` | Hoàn tất 100 updates; biến động nhỏ / không cải thiện trên pilot đơn harness. |
| **Harbor Multi-Harness** | `17/100 = 17%` | **`32/100 = 32%`** | Hoàn tất 100 updates; cải thiện rõ khi huấn luyện xuyên suốt đa giao diện công cụ. |
| **Whitebox SETA** | `7/25 = 28%` | *Không có* | Dừng tại bước `31` do **HTTP read timeout** — minh chứng thực tế rằng độ bền hạ tầng sandbox/HTTP quyết định việc thí nghiệm có về đích hay không. |

*(Lưu ý thận trọng theo đúng tài liệu gốc: hai pilot hoàn tất dùng bản pin lịch sử `4d9c040`, không tự động đại diện cho hiệu năng của mọi script cập nhật sau đó hay mọi mô hình lớn hơn.)*

---

## 3. SFT Collapse vs Pure Online RL (Case Study `Tread-Quant`)

Quy trình quen thuộc là *SFT warm-start trên dữ liệu giáo viên → rồi mới chạy RL*. Tuy nhiên, trên tác vụ kiểm tra dữ liệu và suy luận nhân quả (`Tread-Quant`, `openai/gpt-oss-20b`), thực nghiệm cho thấy SFT có thể **phá hủy chính hành vi khám phá cần thiết cho RL**:

| Phương pháp | Tập quen (ID) | Họ lỗi chưa thấy (`eval-out`, 90 trap × 3 seed) | Hành vi đọc workspace (`read_file`/ep) | `general:locked` tool calling |
| :--- | :---: | :---: | :---: | :---: |
| **Raw MXFP4 base** | — | `14.4%` *(BF16: `11.5%`)* | `2.43` *(read/list)* | Baseline |
| **2-epoch LoRA SFT** *(744 trace)* | `93.4%` | **`3.3%`** (`9/270`, tụt từ `10.4%`) | **`0.02`** *(bỏ đọc file ở `257/270` ep!)* | **`-18.75 pp`** |
| **12-step Pure Online GRPO** *(3.2 H200 GPU-h)* | — | **`22.2%`** (`60/270`, `+10.74 pp` vs BF16) | `1.16` *(65.2% đọc trước khi viết)* | **`+2.08 pp`**, `0` lỗi chí mạng |

**Vì sao?** SFT dạy mô hình bắt chước bề mặt văn phong code của giáo viên (*shortcutting*: nộp thẳng code mẫu mà bỏ qua bước kiểm tra schema/dữ liệu thực tế). Ngược lại, **pure online GRPO** trực tiếp trên môi trường tương tác buộc mô hình giữ thói quen kiểm tra file để sống sót qua bài kiểm tra phản thực (counterfactual oracle).

*(Bổ sung bài học kỷ luật cổng phát hành: một biến thể 8 bước gắn White Circle behavioral policy giúp giảm tỷ lệ bỏ đọc file từ `33.3% → 16.7%`, nhưng phát sinh `1` lỗi chí mạng trên `general:locked` nên vẫn bị **loại** trước cổng zero-critical!)*

---

## 4. Toán học Curriculum & Nhóm Tương phản Không (Zero-Variance Group Waste)

Như đã chứng minh ở [[214 - Reinforcement Learning and Post-Training AI Algorithms|214]], lợi thế GRPO $\hat{A}_i = (r_i - \bar{r}) / (\sigma(\mathbf{r}) + \epsilon)$ **bằng `0` trên toàn bộ nhóm** nếu cả $G$ rollout đều đúng ($r = [1, \dots, 1]$) hoặc đều sai ($r = [0, \dots, 0]$). Giả sử các rollout độc lập với xác suất đúng $p$, xác suất một nhóm có ít nhất 1 đúng và 1 sai (*informative group*) là:

$$P(\text{contrast} \mid p, G) = 1 - p^G - (1 - p)^G$$

Bảng kiểm chứng số học tổng hợp (Python-verified, đơn vị `%` số nhóm tạo được gradient):

| Xác suất đúng $p$ | $G = 4$ | $G = 8$ | $G = 16$ | Nhận định phân bổ compute |
| :---: | :---: | :---: | :---: | :--- |
| **`0.05`** *(quá khó)* | `18.55%` *(lãng phí `81.45%`!)* | **`33.66%`** *(lãng phí `66.34%`!)* | `55.99%` | Đốt GPU rollout gần như vô ích nếu chưa học bài dễ |
| **`0.10`** | `34.38%` | `56.95%` | `81.47%` | Bắt đầu có tín hiệu nhưng nhiễu phương sai cao |
| **`0.20`** | `58.88%` | `83.22%` | `97.19%` | Điểm ngọt đầu giai đoạn chuyển tiếp |
| **`0.50`** *(lý tưởng)* | `87.50%` | **`99.22%`** | `~100.00%` | Tối đa mật độ thông tin trên mỗi GPU-giây |
| **`0.80`** | `58.88%` | `83.22%` | `97.19%` | Tín hiệu giảm dần khi bài trở nên quá quen |
| **`0.95`** *(quá dễ)* | `18.55%` | **`33.66%`** | `55.99%` | Nên loại khỏi pool hoặc tăng độ khó |

Đây là lý do toán học đằng sau thí nghiệm **Easy → Medium → Hard Curriculum** trong [`SmolDataEnvs`](https://github.com/adithya-s-k/FineEnvs/tree/main/04-smoldataenvs) (`1,433` Easy / `2,845` Medium / `722` Hard trên `1,119` bước GRPO so với shuffled) và các kỹ thuật **reward-std floor** (`0.2` trong `Tread-Quant`) + **dynamic filtering** trong [[236 - Post-Training RL Systems Architecture and Compute Economics|236]].

---

## 5. Ba Bài học Thực nghiệm Đáng nhớ từ `FineEnvs` (`03`, `08`, `09`)

1. **Zero-KL Peak-and-Decline (`RetroEnv`):** Khi huấn luyện `Qwen3.8-27B` bằng GRPO **không có phạt reference-KL**, `pass@1` trên `core150` tăng mạnh `0.118 → 0.338` (hard tier `0.035 → 0.18`; biến thể không thinking `0.015 → 0.200`). Tuy nhiên, cả hai lần chạy mixed-pool đều **chạm đỉnh rồi suy giảm sau đó** — nhắc lại rằng early checkpoint evaluation và kiểm soát drift (KL hoặc weight rollback) là bắt buộc.
2. **RL nhỏ gọn, chi phí thực tế (`GeoGuesser` & `FineProofEnvs`):** Không cần cụm nghìn GPU để học agentic RL có ích. `GeoGuesser` huấn luyện `Qwen3.5-4B` đa lượt đạt kết quả vượt `gpt-5.4-mini` và `claude-haiku-4.5` trên split `200` task held-out với chi phí khoảng `` `$100` `` (`~10h` trên 4×A100); `FineProofEnvs` huấn luyện `Qwen3.5-2B` từ `0.217 → 0.407` chỉ trong `500` updates dùng hạ tầng serverless HF Jobs + Sandboxes + Buckets + Trackio.
3. **So sánh sòng phẳng (Fairness Note):** Khi đối chiếu với bảng xếp hạng ngoài (ví dụ `core30-board` của `RetroEnv`: base `0.100` greedy no-think vs harness `0.133` sampling with think), phải ghi rõ mọi khác biệt về chế độ suy luận/nhiệt độ thay vì gộp chung con số.

---

## 6. Mô phỏng & Tự kiểm tra (Learner Self-Checks)

```mermaid
flowchart LR
    Data["Task Pool\n(Easy → Med → Hard)"] --> Filt["Filter p ∈ (0.1, 0.9)\n& std(r) ≥ floor"]
    Filt --> Roll["Multi-Turn Rollout\n(TiTO token IDs)"]
    Roll --> Mask["Mask Observation Tokens\n(loss_mask = 0 on tool obs)"]
    Mask --> Upd["GRPO Update\n+ Eval Every N Steps"]
    Upd --> Audit["Manual Trace Audit\n(Check shortcuts & drift)"]
    Audit -->|"Next Curriculum Stage"| Data
```

- **Mô phỏng tương tác (offline):** [GRPO Contrast, Drift & Sandbox Pool (`rl-env-verifier-curriculum`)](../docs/visual-lab/index.html#sim=rl-env-verifier-curriculum) · [PPO Clip & DPO (`rl-ppo-dpo`)](../docs/visual-lab/index.html#sim=rl-ppo-dpo)

**Câu hỏi tự kiểm tra (chỉ đề bài):**
1. Điều gì xảy ra với entropy và gradient khi mô hình mới huấn luyện trên một tập toàn bài khó ($p \approx 0.05$) với $G = 4$ mà không có curriculum hay dynamic filtering?
2. Giải thích vì sao quên `loss_mask = 0` trên output `tool_obs` lại nguy hiểm đặc biệt khi tool trả về log dài hàng nghìn token.
3. Vì sao một bài kiểm tra `general:locked` và đọc trace thủ công lại giúp tránh ship nhầm checkpoint dù reward mục tiêu vẫn đang tăng?

---

## 7. Từ khóa tìm kiếm (Search Keywords)

Keywords: multi-turn agentic RL, observation token loss masking, TiTO token-in token-out, multi-harness RL Harbor OpenCode SETA, SFT collapse vs pure online GRPO Tread-Quant, curriculum dynamics zero-variance group contrast, zero-KL peak and decline RetroEnv, GeoGuesser FineProofEnvs Trackio.
