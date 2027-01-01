---
title: 262 - RL Environment Architecture Frameworks and Sandbox Engineering
tags: [ai/rl-environments, openenv, harbor, nemo-gym, verifiers, sandbox, littles-law, fineenvs]
aliases: ["RL Environment Architecture", "Six RL Frameworks FineEnvs", "Sandbox Engineering for RL"]
created: 2027-01-02
updated: 2027-01-02
status: review
levels: [L0, L1, L2, L3, L4]
---

# Kiến trúc Môi trường RL: Hợp đồng Trạng thái, 6 Framework và Kỹ nghệ Sandbox

## Tiên quyết, vị trí và phạm vi nguồn

- **Tiên quyết & Cầu nối:** Đọc [[260 - RL Environments and Agentic Post-Training Hub|260]], [[261 - Classical and Deep RL Foundations TD DQN Deadly Triad SAC and World Models|261]], [[236 - Post-Training RL Systems Architecture and Compute Economics|236]] và [[243 - Performance Physics Queueing Theory and Mechanical Sympathy|243]] (Little's Law & queueing). Sau bài này nối tiếp sang [[263 - Verifiable Reward Design Oracles Simulation Graders and Anti-Hacking Threat Models|263]].
- **Nguồn kỹ thuật chính:** Dự án [`FineEnvs / 00-environments-101`](https://github.com/adithya-s-k/FineEnvs/tree/main/00-environments-101), [`10-design-world`](https://github.com/adithya-s-k/FineEnvs/tree/main/10-design-world), [`05-multi-harness-rl`](https://github.com/adithya-s-k/FineEnvs/tree/main/05-multi-harness-rl) và [`rl-environments-guide`](https://huggingface.co/spaces/AdithyaSK/rl-environments-guide). Mọi ví dụ tải/công suất container là **dữ liệu tổng hợp (synthetic worked-theory, Python-verified)**.

---

## 1. Hợp đồng cốt lõi của một RL Environment cho LLM Agent

Một môi trường RL hiện đại dành cho LLM/VLM agent thực chất là một **máy trạng thái có cô lập tài nguyên (isolated stateful machine)** thực thi vòng lặp chuẩn 6 thành phần:

1. **`reset(task_id, seed)`:** Khởi tạo workspace sạch, dữ liệu đầu vào cố định theo seed, reset bộ đếm turn và trả về quan sát ban đầu $o_0$ (text, schema tool hoặc ảnh chụp màn hình).
2. **Typed Tool Surface:** Danh sách hành động có hợp đồng kiểu dữ liệu rõ ràng (JSON Schema / MCP tool signature) thay vì ép mô hình sinh chuỗi tự do khó parse.
3. **`step(action)`:** Thực thi công cụ trong sandbox cô lập, cập nhật trạng thái ẩn $s_{t+1}$, trả về `(observation, reward_step, done, truncated, info)`.
4. **Budget & Truncation:** Phân biệt rõ *kết thúc bình thường* (`done = True` khi agent gọi công cụ hoàn tất) với *cắt cứng tài nguyên* (`truncated = True` khi hết turn cap, vượt timeout hoặc OOM).
5. **Terminal Verifier (`score`):** Chấm điểm trạng thái cuối của workspace (hoặc chuỗi hành động) bằng bộ kiểm chứng độc lập, tuyệt đối tách khỏi quyền ghi của agent.
6. **Cleanup / Snapshot:** Hủy container/VM hoặc trả về snapshot gốc để không rò rỉ file hay biến môi trường sang rollout tiếp theo.

---

## 2. Nguyên lý tách `core/` và 6 "phương ngữ" Framework (`FineEnvs 00-environments-101`)

Điểm sáng kiến trúc lớn nhất trong [`00-environments-101`](https://github.com/adithya-s-k/FineEnvs/tree/main/00-environments-101) là **không trộn lẫn logic miền nghiệp vụ với mã khung framework**. Mỗi môi trường được tách làm:

```text
envs/<env-name>/
├── core/         # Pure domain logic, state machine, verifier, unit tests (zero RL deps)
├── openenv/      # Dialect 1: HTTP/FastAPI OpenEnv server (Meta/HF ecosystem)
├── ors/          # Dialect 2: ORS adapter
├── nemo_gym/     # Dialect 3: NVIDIA NeMo Gym adapter
├── verifiers/    # Dialect 4: Verifiers library adapter (in-process / rubric-friendly)
├── skyrl_gym/    # Dialect 5: SkyRL Gym adapter
└── gem/          # Dialect 6: GEM adapter
```

**Vì sao tách `core/` là quyết định kỹ thuật sống còn?**
- Hệ sinh thái RL env đang thay đổi mỗi vài tuần; các lớp orchestration cấp cao như **Harbor**, **AgentEnv**, **SETA** hay **OpenCode** cũng liên tục chuẩn hóa giao diện tool-loop.
- Khi `core/` độc lập, bạn kiểm thử logic miền và oracle bằng `pytest` thuần CPU trong vài mili-giây (`python -m tread_quant.selfcheck` trong `Tread-Quant` hay `verify_server` trong `DesignGym`) mà **không cần khởi động GPU, vLLM hay cloud sandbox**.
- Việc di cư từ framework này sang framework khác (ví dụ từ `verifiers` in-process sang `openenv` HTTP server hay `harbor` multi-harness) chỉ viết lại vài chục dòng wrapper thay vì đập bỏ toàn bộ bộ task.

### Ba cấp độ phức tạp chuẩn tham chiếu (`00-environments-101`)

| Môi trường tham chiếu | Số lượt | Số tool | Backend | Bài học kiến trúc cốt lõi |
| :--- | :---: | :---: | :--- | :--- |
| **`Wordle`** | Multi-turn | `1` (`guess(word)`) | Pure Python (không dịch vụ ngoài) | Chuẩn tối giản nhất để so sánh vòng lặp episode, state và reward giữa 6 framework mà không bị nhiễu hạ tầng. |
| **`Jupyter Agent`** | Multi-turn | `4` (add/edit cell, shell, state) | E2B Cloud Sandbox | Trạng thái Python kernel **bền vững qua nhiều lượt**; kiểm tra đúng độ trễ và khả năng phục hồi khi cell crash/timeout. |
| **`Desktop Computer-Use`** | Multi-turn | `19` (khớp schema `computer_20251124`) | E2B Desktop (Linux VM) | Quan sát là **pixel thật trả về dạng MCP image blocks** (tránh nhét chuỗi base64 thô gây nổ token/ngữ cảnh); tọa độ `[x, y]`. |

---

## 3. HTTP Environment Server vs In-Process Execution

| Trục thiết kế | In-Process (cùng tiến trình với trainer/worker) | HTTP Environment Server (OpenEnv / FastAPI / container) |
| :--- | :--- | :--- |
| **Cô lập lỗi & bảo mật** | Yếu — một đoạn code agent sinh ra có thể treo event loop, rò rỉ RAM hoặc đọc biến môi trường trainer | Mạnh — crash/OOM/fork-bomb bị khóa chặt bên trong container hoặc microVM |
| **Đa ngôn ngữ & GUI** | Hạn chế (chủ yếu Python thuần) | Tự nhiên — chạy được Rust, Lean 4, Chromium headless, Inkscape, Penpot |
| **Độ trễ mỗi `step()`** | Cực thấp (vài µs, gọi hàm Python) | Cao hơn (ms đến trăm ms qua mạng/serialization) |
| **Chế độ lỗi đặc trưng** | Ô nhiễm bộ nhớ/singleton dùng chung giữa các rollout | **HTTP read timeout, port exhaustion, backpressure pool** (ví dụ thực tế: pilot Whitebox SETA của `FineEnvs/05-multi-harness-rl` đã dừng ở bước `31` đúng vì lỗi HTTP read timeout!) |
| **Khi nào nên chọn?** | Puzzle tất định thuần Python, unit test nhanh (`Wordle`, verifier toán nhẹ) | Thực thi code tùy ý, browser/desktop GUI, đa ngôn ngữ, huấn luyện cụm lớn cần scale ngang độc lập |

---

## 4. Cô lập Sandbox, Công suất `L = λW` và Cổng Kiểm định `verify_server`

### 4.1. Phổ cô lập Sandbox (Isolation Spectrum)

| Lớp cô lập | Ví dụ tiêu biểu | Độ mạnh biên bảo mật | Độ trễ khởi tạo điển hình | Trường hợp sử dụng chuẩn |
| :--- | :--- | :--- | :--- | :--- |
| **Namespace / Seccomp nhẹ** | `bwrap` (bubblewrap) | Trung bình (dùng chung kernel host) | Rất nhanh (ms) | Chạy local CPU oracle / selfcheck nhanh (`Tread-Quant`) |
| **Container tiêu chuẩn** | Docker | Trung bình (cần cấu hình `--network=none`, `--read-only`, cgroups chặt) | Nhanh (trăm ms – s) | CI, môi trường OSS đóng gói sẵn (Penpot/Inkscape local) |
| **User-space kernel / microVM** | **Modal gVisor**, **E2B**, **Daytona** | Cao (tách syscall/VM, an toàn với code không tin cậy từ RL policy) | Nhanh đến trung bình (tùy warm snapshot) | Rollout RL trực tuyến quy mô lớn (`Tread-Quant`, `Jupyter`, `DesignWorld`) |

### 4.2. Sizing cụm Sandbox bằng Định luật Little ($L = \lambda W$)

Trong pha rollout của RLVR ([[236 - Post-Training RL Systems Architecture and Compute Economics|236]]), mỗi episode giữ một sandbox cho đến khi kết thúc hoặc timeout. Theo **Định luật Little** ([[243 - Performance Physics Queueing Theory and Mechanical Sympathy|243]]), số sandbox hoạt động đồng thời trung bình $L$ bằng tốc độ khởi tạo episode $\lambda$ nhân thời gian sống trung bình $W$:

$$L = \lambda \cdot W$$

**Ví dụ tổng hợp (Python-verified)** minh họa lý do CPU sandbox thường nghẽn trước khi GPU hết FLOPS:

| Tốc độ rollout $\lambda$ (ep/s) | Thời gian sống TB $W$ (s) | Trung bình $L = \lambda W$ | Dự phòng `2.5×` cho đuôi straggler `p99` |
| :---: | :---: | :---: | :---: |
| `10` | `30` | **`300`** containers | **`750`** containers |
| `20` | `30` | **`600`** containers | **`1,500`** containers |
| `20` | `90` | **`1,800`** containers | **`4,500`** containers |
| `40` | `30` | **`1,200`** containers | **`3,000`** containers |

*(Lưu ý: với tác vụ dài `90s` chỉ có `20 ep/s`, cụm cần tới `1,800` container trung bình — tăng `W` gấp 3× vì thiếu timeout sớm hoặc tool chậm làm tăng chi phí sandbox đúng gấp 3×!)*

### 4.3. Cổng kiểm định bắt buộc `verify_server` (trước khi đốt 1 GPU-giờ)

Mọi môi trường RL nghiêm túc phải có một script smoke test không cần LLM (học trực tiếp từ `python -m designgym.verify_server` trong [`10-design-world`](https://github.com/adithya-s-k/FineEnvs/tree/main/10-design-world)):
- **Expert replay:** chạy chuỗi hành động chuẩn phải đạt đúng **`reward = 1.0`**.
- **Empty / No-op baseline:** nộp workspace rỗng hoặc gọi `terminate` ngay phải đạt đúng **`reward = 0.0`**.
- **Reset isolation test:** sửa file bừa bãi ở episode 1 rồi gọi `reset()` sang episode 2 — xác nhận không còn rác hay đáp án sót lại.
- **Timeout & network block test:** thử kết nối HTTP ra ngoài hoặc chạy vòng lặp vô hạn — xác nhận sandbox cắt đúng hạn và trả về trạng thái `truncated`, không treo toàn batch RL.

---

## 5. Minh họa kiến trúc Luồng Thực thi

```mermaid
sequenceDiagram
    participant TR as Trainer / Rollout (vLLM)
    participant ENV as Env HTTP Server (OpenEnv/Harbor)
    participant SBX as Isolated Sandbox Pool (gVisor/E2B/Daytona)
    participant VER as Read-Only Verifier / Oracle

    TR->>ENV: reset(task_id, seed)
    ENV->>SBX: Allocate clean snapshot (no net, RO test mount)
    SBX-->>ENV: Initial obs (text / MCP image)
    ENV-->>TR: o_0
    loop Until done or turn_cap
        TR->>ENV: step(tool_call)
        ENV->>SBX: Execute inside timeout & cgroup
        SBX-->>ENV: stdout / stderr / screenshot
        ENV-->>TR: o_t (masked from policy loss)
    end
    ENV->>VER: Read final workspace state / document
    VER-->>ENV: Verified scalar reward + receipt
    ENV->>SBX: Destroy / reclaim container
    ENV-->>TR: Terminal reward r
```

- **Mô phỏng tương tác (offline):** [GRPO Contrast, Drift & Sandbox Pool (`rl-env-verifier-curriculum`)](../docs/visual-lab/index.html#sim=rl-env-verifier-curriculum)

---

## 6. Giới hạn phạm vi và Bẫy vận hành

- **Chi phí ẩn của ảnh & GUI:** Trả screenshot PNG lớn sau mỗi lượt trong `Desktop` hoặc `DesignWorld` tiêu tốn nhanh KV-cache và băng thông mạng; phải nén/resize hợp lý và truyền qua MCP image block chuẩn.
- **Đừng đồng nhất `L = λW` với peak capacity:** Little's Law chỉ tính giá trị kỳ vọng ở trạng thái ổn định. Phân phối thời gian episode đuôi nặng (heavy-tailed) đòi hỏi hàng đợi admission control, `max_episode_seconds` và warm pool dư cho đỉnh burst.

---

## 7. Thang năng lực L0–L4 & Tự kiểm tra (Learner Self-Checks)

**Câu hỏi tự kiểm tra (chỉ đề bài):**
1. Giải thích vì sao một lỗi hạ tầng (HTTP read timeout) trong vòng lặp GRPO có thể bị nhầm thành tín hiệu thất bại của mô hình (`reward = 0`) nếu trường `info` và `truncated` không tách bạch khỏi lỗi logic task.
2. Nếu tốc độ rollout là `25 ep/s` và tối ưu hóa khởi tạo Docker snapshot giúp giảm thời gian trung bình một episode từ `60s` xuống `24s`, tổng số container đồng thời trung bình thay đổi bao nhiêu?
3. Kể ra 2 lợi ích cụ thể của việc cô lập thư mục `core/` khỏi lớp HTTP `openenv/` khi phải chạy đánh giá chéo trên cả `Harbor` và `Verifiers`.

---

## 8. Từ khóa tìm kiếm (Search Keywords)

Keywords: RL environment architecture reset step typed tools, FineEnvs 00-environments-101 core separation, OpenEnv ORS NeMo Gym Verifiers SkyRL Gym GEM Harbor AgentEnv, Wordle Jupyter E2B Desktop computer_20251124 MCP image blocks, HTTP server vs in-process RL env, gVisor Modal Daytona Docker bwrap isolation, Little's Law sandbox pool sizing verify_server.
