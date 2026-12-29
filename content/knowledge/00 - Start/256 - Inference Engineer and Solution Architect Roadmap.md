---
title: 256 - Inference Engineer and Solution Architect Roadmap
tags: [ai-infra/roadmap, inference/learning, career, solution-architect]
aliases: ["Inference Engineer Roadmap", "Lộ trình Inference Engineer → Solution Architect"]
created: 2026-12-28
updated: 2026-12-28
status: review
levels: [L0, L1, L2, L3, L4]
---

# Inference Engineer → Inference Solution Architect: lộ trình 12 tháng sau roadmap.sh

**Câu neo:** roadmap.sh cho bản đồ khái niệm; bài này cho thứ tự 52 tuần, gate, dự án và phần kinh tế/SA để đi từ Junior SWE tới Inference Solution Architect.

## 1. Phạm vi, tiên quyết và vị trí trong hệ thống học tập

Đây là learning-path note, không thay thế các bài cơ chế [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]–[[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]]. Đọc trước [[100 - Fintech and HFT Learning Path]], [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]], [[230 - AI Inference and Post-Training Engines Hub]]; dùng cùng [[254 - Structured Error Log E1-E5 and Spaced Remediation Ledger]], [[255 - 5-Layer Learning OS Progress Tracker and Exit Gates Dashboard]] và chương trình dự án [[257 - Inference Gateway Project Program]].

Giả định: 12 giờ/tuần, 52 tuần, bắt đầu 2026-12-29; đã có nền software engineering (Python, Linux, Git). Khối lượng khoảng 600–650 giờ. Ở 20 giờ/tuần cần khoảng 7 tháng; 6 giờ/tuần cần 20–24 tháng. Ngân sách lab ước lượng 150–300 USD/năm; chi tiết ở mục 14.

Bản đồ gốc: roadmap.sh/inference-engineering (truy cập 2026-12-28), 141 chủ đề, 143 file nội dung / 141 tiêu đề. roadmap.sh cho từ vựng node; các con số vận hành về Modal, RunPod, GPU trong bài cần kiểm tra lại tại thời điểm dùng, không phải nguồn [S] mới.

## 2. Đích: sáu năng lực và bằng chứng

1. Chạy được Qwen3-8B và 70B qua API tương thích OpenAI; đo p50/p95 latency, TTFT, TPOT, throughput, goodput.
2. Giải thích nhanh/chậm bằng roofline, KV cache, batching, quantization; đọc được trace.
3. Thiết kế multi-GPU: TP/PP/EP, replica, disaggregation; tính capacity, HBM, KV, node/rack, power.
4. Production slice: container, K8s, cold start, autoscaling, observability, runbook, failure drill, PRR.
5. TCO: sizing, break-even API/self-host/serverless, sensitivity, ADR.
6. Bán được ý tưởng: 1 trang CFO, 8 slide CTO, 10 câu phản biện; discovery.

Bằng chứng gắn với sản phẩm [[257 - Inference Gateway Project Program]].

## 3. roadmap.sh trình bày thế nào và bài này bổ sung gì

- Một trang map: node là khái niệm, mũi tên là thứ tự; mỗi node 3–4 câu + 3–5 link phân loại.
- "Pick one": chọn một engine (vLLM, SGLang, TensorRT-LLM) rồi đi sâu; không học cả ba cùng lúc.
- Node không có thời lượng, gate hay dự án; bài này thêm timebox, gate, project và nhánh SA/kinh tế.
- Kết hợp 5-Layer OS: mỗi tuần phải có artifact; lỗi ghi vào 254; tiến độ ghi vào 255.

## 4. Bản đồ 60 giây và chín chặng

```text
W0-5    [0] ENTRY  ─▶ [1] FOUNDATIONS ──────────────┐
W6-15   [2] SINGLE-NODE SERVING ──▶ [3] PROFILING   │
W16-24  [3] PROFILE + OPT ──▶ [4] MULTI-GPU ────────┤
W25-32  [4] TP/PP/EP · 70B · replica               │
W33-42  [5] PRODUCTION SLICE                        │
W43-47  [6] MULTIMODAL                              │
W48-52  [8] CAPSTONE ◀── [7] SA TRACK (W20-50) ─────┘
```

| Chặng | Tuần | Giờ | Đầu ra chính |
|---|---|---|---|
| 0 | W0 | 12 | Entry gate, môi trường, tài khoản |
| 1 | W1-5 | 60 | 231, 232, 234 xong; ghi chép |
| 2 | W6-15 | 110 | Gateway v0.1 + báo cáo serving |
| 3 | W16-24 | 90 | Báo cáo profile + một tối ưu |
| 4 | W25-32 | 85 | 70B TP=2 + routing |
| 5 | W33-42 | 95 | Beta 5–10 người dùng |
| 6 | W43-47 | 50 | Hai modality + đo chi phí |
| 7 | W20-50 | 60 | TCO, ADR, PRR, deck |
| 8 | W48-52 | 60 | v1.0 + portfolio |

## 5. Chặng 0 — Entry gate (W0, ~12h)

- **Vào khi:** biết Python, Git, dòng lệnh, vài khái niệm Docker/K8s ở mức đọc hiểu.
- **Node roadmap.sh:** Python · Linux · Networking · Docker · Kubernetes · PyTorch · Transformer · Tokenizer · Metrics.
- **Việc:** chọn repo `inference-gateway`; dựng directory; chạy một ví dụ tiny model CPU; tạo tài khoản Modal/RunPod, bật budget alert; đọc [[231 - GPU Architecture Roofline Physics and LLM Memory Math]].
- **Gate:** test Python nhỏ chạy; Modal/RunPod đăng nhập được; một README cá nhân ghi mục tiêu tuần.
- **Không làm:** mua GPU, xin tài khoản ngoài free/credit có sẵn.

## 6. Chặng 1 — Foundations (W1-5, ~60h)

- **Vào khi:** qua Gate 0.
- **Node roadmap.sh:** Transformer · Attention · KV cache · Prefill/Decode · Roofline · Arithmetic intensity · GPU memory · Quantization · Metrics · Benchmarks.
- **Việc:** đọc [[231 - GPU Architecture Roofline Physics and LLM Memory Math]], [[232 - Attention Kernels FlashAttention PagedAttention and Prefix Caching]], [[234 - Quantization Speculative Decoding and Constrained Generation]]; tự tính KV cho 8B/70B ở 8k/32k; viết một benchmark script CPU.
- **Lab P0:** `ig-calc` (mục 5 của [[257 - Inference Gateway Project Program]]).
- **Gate:** giải thích được vì sao decode 8B bị memory-bound; tính đúng KV; 3 unit test; một ghi chú 1 trang.

## 7. Chặng 2 — Single-node serving (W6-15, ~110h)

- **Node roadmap.sh:** Inference engines · vLLM · Continuous batching · PagedAttention · Prefix caching · Chunked prefill · Structured outputs · Streaming · Benchmarking · L40S/H100.
- **Việc:** deploy Qwen3-8B bằng vLLM trên Modal; dựng gateway FastAPI mỏng; chạy benchmark concurrency 1/10/50; A/B FP8/AWQ và prefix cache; ghi `reports/01-serving.md`.
- **Lab P1:** gateway v0.1; 3 người ngoài gọi được; hiểu cold start và scale-to-zero.
- **Gate:** TTFT/TPOT/goodput có bảng; tiền trong credit; một biểu đồ.

## 8. Chặng 3 — Profiling, GPU và tối ưu (W16-24, ~90h)

- **Node roadmap.sh:** Nsight Systems · Nsight Compute · DCGM · Roofline · FlashAttention · PagedAttention · Speculative decoding · Batching · CUDA graphs (đọc) · Quantization.
- **Việc:** trace một request; đọc [[237 - GPU Kernel Engineering Triton CUTLASS NVFP4 and MLIR Compiler Stacks]]; thử 2 giả thuyết tối ưu, A/B; loại một giả thuyết có lý do.
- **Lab P2:** báo cáo profile; đưa tham số thắng vào default của gateway.
- **Gate:** một cải thiện đo được (không phải cảm giác), quality guardrail, trace đính kèm.

## 9. Chặng 4 — Multi-GPU và distributed (W25-32, ~85h)

- **Node roadmap.sh:** Tensor/Pipeline/Expert parallelism · Replica · Disaggregation · Multi-node · NVLink/InfiniBand · MoE serving · Routing/Load balancing · Cache-aware routing.
- **Việc:** 70B TP=2 trên Modal 2×H100 hoặc Lambda; đọc [[235 - Distributed Parallelism MoE Serving and Production Engines]]; tính capacity cho một chart giả định; ghi báo cáo $/1M token.
- **Lab P3:** router 8B/70B + eval tiếng Việt.
- **Gate:** 70B chạy; router fallback; bảng eval; chi phí.

## 10. Chặng 5 — Production (W33-42, ~95h)

- **Node roadmap.sh:** Containers · Kubernetes · K8s operators (đọc) · Autoscaling · Scale-to-zero · Cold starts · Observability · OpenTelemetry · SLO/SLI · Security/compliance · Cost estimation.
- **Việc:** public beta 5–10 users; auth/quota/rate-limit/metering; console; Prometheus/Grafana; status page; runbook; postmortem; [[243 - Performance Physics Queueing Theory and Mechanical Sympathy]].
- **Lab P4:** beta v0.3; budget alert; 10k token/ngày/user.
- **Gate:** 2 tuần vận hành, ≥99% thành công, ≤$30, một postmortem.

## 11. Chặng 6 — Multimodal và edge (W43-47, ~50h)

- **Node roadmap.sh:** Embeddings · Rerankers · VLM · Speech/ASR · TTS · Image/video · Local/edge inference · Desktop/mobile inference.
- **Việc:** chọn 2 trong 3: embeddings+RAG, ASR tiếng Việt, VLM; đo $/1M token, $/phút audio, $/1k ảnh; đọc [[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]].
- **Lab P5:** hai modality + một demo.
- **Gate:** chi phí đơn vị; docs; demo chạy.

## 12. Chặng 7 — SA track (W20-50, ~60h, song song)

- **Node roadmap.sh:** Capacity management · Sizing/procurement · GPU procurement · Shared vs dedicated · Multi-cloud · Cost estimation · Disaggregated serving · Security/compliance.
- **Việc:** calculator TCO; ADR API/serverless/reserved; reference architecture; PRR; vendor scorecard; 1 trang CFO; 8 slide CTO; 10 câu phản biện; mock review 45 phút.
- **Lab P7:** `tco_model` + SA pack.
- **Gate:** CFO test; senior review; giả định có nguồn hoặc gắn nhãn ước lượng.

## 13. Chặng 8 — Capstone (W48-52, ~60h)

- **Việc:** đóng gói v1.0; OpenAPI; self-host guide; docs; 3 bài viết; changelog; license; launch cộng đồng; 10–20 người dùng thật.
- **Gate:** người khác tự deploy được; một external issue/PR; portfolio đầy đủ.

## 14. Lịch, nhịp học và ngân sách

- 52 tuần bắt đầu 2026-12-29; chừa khoảng 4 tuần đệm (Tết khoảng 2027-02, ốm, công việc).
- 12h/tuần: 3h đọc, 6h lab, 2h viết, 1h review; mỗi 4 tuần một buổi retro 1h.
- Ngân sách: Modal Starter $30/tháng credit; RunPod referral + nạp $10; trần lab dưới $100 tiền mặt; giá tham khảo H100 trên Modal khoảng $4.29/giờ, RunPod H100 PCIe khoảng $2.89/giờ; kiểm tra lại trước khi chạy.
- 20h/tuần: khoảng 7 tháng. 6h/tuần: 20–24 tháng.

## 15. Node checklist đầy đủ theo roadmap.sh

- **Nền:** Python · Linux · Networking · Docker · Kubernetes · PyTorch · Transformer · Tokenizer · Attention · Metrics · Benchmarks.
- **Serving:** inference engines · vLLM · SGLang · TensorRT-LLM · continuous batching · PagedAttention · KV cache · prefix caching · chunked prefill · streaming · structured outputs.
- **GPU/perf:** roofline · arithmetic intensity · prefill/decode · FlashAttention · CUDA graphs · Nsight Systems · Nsight Compute · DCGM · quantization · speculative decoding · EAGLE · long context.
- **Distributed:** tensor/pipeline/expert parallelism · replica · disaggregation · NVLink/InfiniBand · MoE serving · routing/load balancing · cache-aware routing · LoRA-aware routing.
- **Production:** containers · K8s · autoscaling · scale-to-zero · cold starts · latency percentiles · ITL · TTFT · SLO/SLI · observability · security/compliance · cost estimation.
- **Multimodal/edge:** embedding models · rerankers · VLM · speech/ASR · TTS · image/video · local/edge · desktop/mobile.
- **SA/economics:** capacity management · sizing/procurement · GPU procurement · shared vs dedicated · multi-cloud · TCO · break-even · sensitivity · discovery · reference architecture · PRR.

## 16. Portfolio, tín hiệu SA và chống-roadmap

- Portfolio: repo gateway; 5 báo cáo benchmark; public inference index; TCO calculator; 3 bài viết; 1 PR OSS; 3–10 người dùng thật.
- Tín hiệu SA: ADR, reference architecture, PRR, vendor scorecard, CFO one-pager, CTO deck, mock review.
- Chứng chỉ: NVIDIA NCA-AIIO hoặc NCP-AII; một cloud (AWS/Azure/GCP); FinOps Practitioner nếu làm enterprise.
- Chống-roadmap: không học CUDA kernel ngay, không pre-training/RLHF, không agent framework, không TensorRT-LLM quá sớm, không mua GPU, không mở public trước khi có quota.

## 17. Tự kiểm tra

1. 70B FP8 cần bao nhiêu HBM cho weights, KV ở 32k, và tại sao?
2. Khi nào chọn TP=2, khi nào chọn 2 replica?
3. Vì sao speculative decoding tăng throughput nhưng có thể tăng chi phí?
4. Nêu ba ngưỡng chuyển API → serverless → reserved.
5. Viết một trang CFO về $/1M token.

## 18. Từ khóa tra cứu

Keywords: inference engineering, solution architect, roofline, KV cache, TTFT, TPOT, goodput, vLLM, SGLang, TensorRT-LLM, continuous batching, quantization, speculative decoding, TP/PP/EP, disaggregation, observability, SLO, TCO, break-even, Modal, RunPod, roadmap.sh.

## 19. Nguồn và liên kết

- [[230 - AI Inference and Post-Training Engines Hub]]; [[231 - GPU Architecture Roofline Physics and LLM Memory Math]]–[[239 - Post-Transformer Architectures State Space Models Linear Attention and Hybrid Engines]]; [[100 - Fintech and HFT Learning Path]]; [[200 - Harry Learn Everything Master Map and 5-Layer Learning OS]]; [[253 - Master Zero-Library and Systems Project Briefs]]; [[257 - Inference Gateway Project Program]].
- roadmap.sh/inference-engineering: https://roadmap.sh/inference-engineering
- Nội dung roadmap: https://github.com/nilbuild/developer-roadmap/tree/master/roadmaps/inference-engineering/content
- vLLM paper: https://arxiv.org/abs/2309.06180
- FlashAttention: https://arxiv.org/abs/2205.14135
- DistServe: https://arxiv.org/abs/2401.09670
- EAGLE: https://arxiv.org/abs/2401.15077
- NVIDIA certification: https://www.nvidia.com/en-us/learn/certification/
- Modal: https://modal.com/docs/examples/vllm_low_latency · https://modal.com/pricing
- RunPod: https://www.runpod.io/pricing · https://www.runpod.io/referral-and-affiliate-program
