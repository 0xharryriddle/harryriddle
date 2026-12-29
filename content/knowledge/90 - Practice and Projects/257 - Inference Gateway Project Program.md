---
title: 257 - Inference Gateway Project Program
tags: [ai-infra/projects, inference-gateway, learning/projects, solution-architect]
aliases: ["Inference Gateway Program", "Chương trình dự án Inference Gateway"]
created: 2026-12-28
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Inference Gateway — chương trình chín dự án từ học tới phục vụ người khác

**Câu neo:** Một repo, một sản phẩm, chín dự án; học bằng cách vận hành cho chính mình, rồi mở dần cho 5–10 rồi 20–50 người dùng thật.

## 1. Mục tiêu và quan hệ với lộ trình 256

Chương trình này là applied track đi kèm [[256 - Inference Engineer and Solution Architect Roadmap]]. Nó không thay thế 100 project slot trong [[253 - Master Zero-Library and Systems Project Briefs]]; các dự án P0–P8 là sản phẩm thật, dùng để lấy bằng chứng cho inference và SA. Đọc trước [[230 - AI Inference and Post-Training Engines Hub]] và [[100 - Fintech and HFT Learning Path]].

Giả định: 12 giờ/tuần trong 52 tuần; ngân sách lab dưới 100 USD tiền mặt; dùng free credit/credit giới thiệu của Modal, RunPod, không mua GPU. Mọi con số chi phí là ước lượng phải đo lại; không phải cam kết giá.

## 2. Sản phẩm: inference-gateway

- Tên làm việc: `inference-gateway` — OpenAI-compatible API gateway + console + public inference index.
- Người dùng: bạn; 5–10 beta users; team nhỏ muốn self-host; người cần benchmark giá/model.
- Khác biệt: minh bạch giá theo token và giờ GPU; OpenAI-compatible; self-host được; tối ưu tiếng Việt; model mở; không hứa "frontier".
- Nguyên tắc: đo mọi thứ; không train model; không mở public khi chưa có quota; mọi lab để lại feature + báo cáo + bài học.

## 3. Kiến trúc tham chiếu

```text
client / SDK
  │ /v1/chat/completions · /v1/embeddings · /v1/audio/transcriptions · /v1/models
  ▼
[gateway: auth · API keys · quota · rate-limit · router · metering]
  │                 control plane: Postgres (users/keys/usage) · Redis (rate-limit/cache)
  ├─ vLLM Qwen3-8B (Modal L40S/H100) — default
  ├─ vLLM 70B TP=2 (Modal 2×H100 / Lambda) — premium, gated
  ├─ embeddings / ASR / VLM (Modal) — optional
  └─ fallback API (Together/Fireworks/OpenAI) — when GPU fails
observability: Prometheus · Grafana · DCGM · logs · status page
console: keys, usage, cost, limits
index: public benchmark/cost table (static site)
```

## 4. Chín dự án P0–P8

| ID | Tuần | Sản phẩm | Gate chính | Chi phí |
|---|---|---|---|---|
| P0 | W0-4 | ig-calc | tool + 3 test | $0 |
| P1 | W6-15 | serving-lab + gateway v0.1 | API + báo cáo 01 | trong $30 credit |
| P2 | W16-24 | perf-lab | một tối ưu đo được | ~$15 |
| P3 | W20-32 | router + evals | 2 model + eval | ~$40–60 |
| P4 | W33-43 | public beta | 5–10 users, 2 tuần | ≤$30/tháng |
| P5 | W44-47 | multimodal | 2 modality | ≤$20 |
| P6 | W44-52 | inference index | ≥5 cấu hình | $0 |
| P7 | W20-52 | TCO + SA pack | CFO test + review | $0 |
| P8 | W48-52 | v1.0 | người khác tự deploy | ~$0 |

## 5. P0 — ig-calc (W0-4, $0)

**Bối cảnh và input:** CLI Python tính weights, KV theo context, activation, fit GPU (H100 80, H200 141, B200 180/192, B300 270–288), decode một stream, prefill FLOPs và roofline. Input là cấu hình model giả lập; không cần GPU.

**Đầu ra:** repo `ig-calc`; CLI `ig calc --model 70b --ctx 32k --precision fp8 --gpu h100-80g`; 3 unit test khớp bảng đã công bố; README "cách đọc kết quả trong 10 giây".

**Tình huống lỗi:** nhầm GB/GiB; quên hệ số 2 cho K và V; tính KV theo batch; bỏ activation; báo fit khi vượt VRAM; sai precision.

**Tiêu chí nghiệm thu:** output khớp ít nhất 3 cấu hình; test pass; giải thích được vì sao decode 8B bị memory-bound.

**Ngoài phạm vi:** chưa benchmark GPU; chưa cần vLLM.

**Node roadmap.sh:** GPU memory · KV cache · roofline · arithmetic intensity · prefill/decode · metrics.

## 6. P1 — serving-lab + gateway v0.1 (W6-15, ≤$30 credit)

**Bối cảnh và input:** Qwen3-8B; Modal L40S/A100/H100; vLLM; bật budget alert; nạp credit trước.

**Đầu ra:** gateway FastAPI mỏng (API key, streaming SSE, `/v1/models`, đếm token in/out, log usage); benchmark vLLM/AIPerf concurrency 1/10/50; `reports/01-serving.md` + biểu đồ.

**Tình huống lỗi:** cold start; OOM; timeout; streaming đứt; token count lệch; chi phí vượt credit; weight load chậm.

**Tiêu chí nghiệm thu:** 3 người ngoài gọi được API; có bảng TTFT/TPOT/goodput/p95; tổng chi phí ≤$30.

**Ngoài phạm vi:** chưa public signup; chưa 70B; chưa billing.

**Node roadmap.sh:** inference engines · vLLM · continuous batching · PagedAttention · prefix caching · quantization · benchmarking.

## 7. P2 — perf-lab (W16-24, ~$15)

**Bối cảnh và input:** một request đã chạy được; Nsight Systems; Nsight Compute; DCGM; baseline cố định.

**Đầu ra:** trace + bảng; hai giả thuyết tối ưu (prefix caching, chunked prefill, FP8 KV, CUDA graphs); một cái thắng, một cái bị loại; báo cáo 02.

**Tình huống lỗi:** baseline nhiễu; đo sai concurrency; tối ưu làm giảm chất lượng; trace quá nặng.

**Tiêu chí nghiệm thu:** một cải thiện đo được; quality guardrail; cấu hình thắng đưa vào default của gateway.

**Ngoài phạm vi:** chưa viết CUDA kernel; chưa sửa vLLM.

**Node roadmap.sh:** profiling · roofline · FlashAttention · PagedAttention · speculative decoding.

## 8. P3 — router and evals (W20-32, ~$40–60)

**Bối cảnh và input:** 8B default; 70B TP=2 trên 2×H100 (Modal/Lambda) chỉ bật theo phiên; bộ eval tiếng Việt 100–200 prompt; giấy phép dữ liệu rõ.

**Đầu ra:** model registry; router theo `model` và fallback; `/v1/models`; bảng eval giữa 8B/70B; báo cáo 70B ($/1M token, scaling); quality gate.

**Tình huống lỗi:** 70B OOM; mạng đứt giữa phiên; eval bị lộ đáp án; chi phí vượt dự toán; router loop.

**Tiêu chí nghiệm thu:** router chạy; 70B có báo cáo; eval replay được; model mới phải thắng eval trước khi đổi default.

**Ngoài phạm vi:** chưa fine-tune; chưa dùng tập dữ liệu khách hàng thật.

**Node roadmap.sh:** model selection · model evaluation · TP · multi-GPU · long context · reasoning models.

## 9. P4 — public beta (W33-43, ≤$30/tháng)

**Bối cảnh và input:** 5–10 beta users; model 8B; L40S; 10k token/ngày/user; control plane FastAPI + Postgres + Redis; app trên Fly.io/Railway hoặc k3s local.

**Đầu ra:** invite code; API key (hash); quota; rate limit; metering; console; Prometheus/Grafana; status page; ToS/privacy; runbook; postmortem.

**Tình huống lỗi:** abuse; spend spike; DB down; key leak; model down; quota reset sai; log dữ liệu nhạy cảm.

**Tiêu chí nghiệm thu:** 2 tuần vận hành; ≥99% thành công; ≤$30; console hoạt động; một postmortem.

**Ngoài phạm vi:** chưa thu tiền; chưa SLA thương mại; chưa multi-region.

**Node roadmap.sh:** container · K8s · autoscaling · cold start · observability · security/compliance · cost estimation.

## 10. P5 — multimodal (W44-47, ≤$20)

**Bối cảnh và input:** chọn 2 trong 3: embeddings + RAG; ASR tiếng Việt; VLM. Input là dữ liệu tổng hợp hoặc tài liệu của chính bạn.

**Đầu ra:** endpoint mới; $/1M token, $/phút audio, $/1k ảnh; docs; một demo dùng được.

**Tình huống lỗi:** file quá lớn; audio lỗi định dạng; prompt injection trong tài liệu; lộ dữ liệu cá nhân.

**Tiêu chí nghiệm thu:** hai modality; bảng chi phí; demo chạy; giới hạn kích thước rõ.

**Ngoài phạm vi:** chưa TTS; chưa video; chưa fine-tune.

**Node roadmap.sh:** embeddings · rerankers · VLM · speech/ASR · local/edge inference.

## 11. P6 — inference index (W44-52, $0)

**Bối cảnh và input:** JSON benchmark từ P1–P3; ≥5 cấu hình; mỗi dòng có model, GPU, provider, engine, quant, concurrency, p95, $/1M token, ngày đo.

**Đầu ra:** site tĩnh; trang methodology; script tái lập; bảng so sánh; cập nhật hằng tháng.

**Tình huống lỗi:** dữ liệu cũ; so sánh khác quant; tính sai $/1M; ẩn cấu hình; claim quá dữ liệu.

**Tiêu chí nghiệm thu:** 5 cấu hình; ngày đo; tái lập được; không claim ngoài dữ liệu.

**Ngoài phạm vi:** chưa leaderboard trả phí; chưa benchmark model đóng.

**Node roadmap.sh:** benchmarking · cost estimation · hardware · deployment.

## 12. P7 — TCO and SA pack (W20-52, $0)

**Bối cảnh và input:** requests/ngày, token in/out, p95 SLO, giá API, giá Modal, giá reserved; ba kịch bản; dữ liệu giá ghi ngày.

**Đầu ra:** calculator; ADR API/serverless/reserved; reference architecture; PRR; vendor scorecard; 1 trang CFO; 8 slide CTO; 10 câu phản biện; mock review 45 phút.

**Tình huống lỗi:** MFU quá lạc quan; quên egress/ops; utilization sai; giá hết hạn; không tính cost of capital.

**Tiêu chí nghiệm thu:** CFO test; senior review; mọi giả định có nguồn hoặc gắn nhãn ước lượng.

**Ngoài phạm vi:** chưa đàm phán vendor; chưa cam kết reserved.

**Node roadmap.sh:** capacity management · sizing/procurement · GPU procurement · shared vs dedicated · multi-cloud · TCO.

## 13. P8 — v1.0 (W48-52, ~$0)

**Bối cảnh và input:** repo đã có P0–P7; cần đóng gói cho người khác dùng; license model rõ.

**Đầu ra:** docs + OpenAPI + self-host guide (Docker Compose local; `modal deploy`); changelog; license; 3 bài viết; launch cộng đồng.

**Tình huống lỗi:** thiếu docs; vi phạm license model; launch không quota; người dùng không quay lại.

**Tiêu chí nghiệm thu:** người khác tự deploy được; 1 external issue/PR; 10–20 người dùng thử; metrics công khai.

**Ngoài phạm vi:** chưa billing; chưa multi-region; chưa cam kết SLA.

**Node roadmap.sh:** deployment · multi-cloud · sizing/procurement.

## 14. Bốn nấc scale cho người khác

- **Nấc 0 — chỉ bạn:** local/CLI; chưa cần auth.
- **Nấc 1 — invite beta (5–10 users):** 8B; L40S; 10k token/ngày/user; invite code; quota cứng; chưa thu tiền.
- **Nấc 2 — public beta (20–50 users):** waitlist; quota ngày; model 8B; status page; docs; feedback; có thể xin credit/donation; không "unlimited free".
- **Nấc 3 — trả phí/credits:** cần pháp nhân, hợp đồng, hoá đơn; gói theo token/tháng; SLA; chỉ chuyển reserved khi utilization >70%.
- **Nấc 4 — mở rộng:** open-source self-host; hosted service; hợp tác provider VN; ngách "API tiếng Việt minh bạch giá".

## 15. Bài toán chi phí và guardrail

- 10 users × 10k token/ngày = 100k token/ngày. Ở ~75 tok/s một stream và L40S $1.99/giờ ≈ 0.37 giờ/ngày ≈ $22/tháng — vừa $30 credit. Đây là ước lượng, phải đo lại.
- 20 users × 50k token/ngày = 1M token/ngày. Cùng cách tính ≈ 3.7 giờ/ngày ≈ $220/tháng — vượt credit; phải quota/price. Batching chỉ giúp khi có concurrency thật; đừng lấy 1,496 tok/s/GPU để dự toán tài chính.
- Ngân sách: Modal $30/tháng; RunPod $10 + referral; trần lab dưới $100; budget alert; hard quota.
- Không mua GPU; không reserved; không mở public không quota; không thu tiền khi chưa có pháp nhân; không log prompt/response đầy đủ mặc định.
- Không tuyên bố "frontier"; chỉ nói điều đo được.

## 16. Hồ sơ năng lực sau 12 tháng

- Repo gateway + docs + OpenAPI + deploy guide; 5 báo cáo benchmark; public inference index; TCO calculator; console có API key/quota/usage/cost.
- 3 bài viết; 1 PR OSS (vLLM/SGLang/llama.cpp/Dynamo/AIPerf/Modal examples); 3–10 người dùng thật.
- Hồ sơ SA: TCO, ADR, reference architecture, PRR, vendor scorecard.
- CV: "Built an OpenAI-compatible inference gateway on vLLM + Modal; served 8B/70B; measured p95 TTFT, $/1M tokens; ran a 10-user beta."

## 17. Hai tuần tới

1. Tạo repo `inference-gateway`; thư mục `gateway/`, `bench/`, `evals/`, `reports/`, `docs/`.
2. Làm P0 `ig-calc`; chạy cho 70B/FP8/32k.
3. Đọc Modal vLLM examples; deploy Qwen3-8B; thêm `/health`.
4. Viết gateway tối thiểu: API key + token counter + `/v1/chat/completions`.
5. Chạy benchmark baseline; viết `reports/01-serving.md`.
6. Đặt budget alert; mời 3 bạn dùng thử; ghi feedback.

## 18. Từ khóa tra cứu

Keywords: inference gateway, OpenAI-compatible, vLLM, Modal, RunPod, Qwen3, serving, benchmark, TTFT, TPOT, goodput, KV cache, quota, rate limit, observability, TCO, scale, beta, public inference index.

## 19. Liên kết

- [[256 - Inference Engineer and Solution Architect Roadmap]]
- [[230 - AI Inference and Post-Training Engines Hub]]
- [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]
- [[233 - Serving Engine Scheduling Continuous Batching Chunked Prefill and Disaggregation]]
- [[235 - Distributed Parallelism MoE Serving and Production Engines]]
- [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]]
- [[238 - Large-Scale Pre-Training Systems Parallelism Memory Stability and Fault Tolerance]]
- [[253 - Master Zero-Library and Systems Project Briefs]]
- https://roadmap.sh/inference-engineering
- https://modal.com/docs/examples/vllm_low_latency
- https://modal.com/docs/examples/vllm_throughput
- https://modal.com/pricing
- https://www.runpod.io/pricing
- https://www.runpod.io/referral-and-affiliate-program
