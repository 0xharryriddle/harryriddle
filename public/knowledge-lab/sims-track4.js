/* Track 4: AI Inference, GPU Kernels, Pre-Training & Post-Transformer (Notes 231-239) — 6 Simulations */
(function () {
  const { register, themeColors, makeCanvas, drawAxes, addSlider, addSelect, addToggle, setMetrics } = window.HLE;

  // 22. GPU Roofline Model (Note 231)
  register({
    id: "gpu-roofline",
    track: "Track 4",
    lesson: "231",
    noteHref: "/knowledge/231-gpu-architecture-roofline-physics-and-llm-memory-math",
    title: "GPU Roofline: Prefill vs Decode",
    desc: "Mô hình Roofline tổng hợp lớp H100 (3.35 TB/s HBM3, 989 TFLOP/s BF16 dense). Tăng batch B để thấy Decode thoát dần khỏi vùng memory-bandwidth-bound về phía Ridge Point 295.2 FLOPs/B.",
    assumption: "E2: Roofline là cận trên vật lý lý tưởng — chưa tính overhead kernel launch, NCCL AllReduce, MOEs dispatch skew hay phân mảnh KV-Cache.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 310);
      let batch = 1, prec = "bf16";
      function render() {
        const cols = themeColors();
        const peak = prec === "bf16" ? 989 : prec === "fp8" ? 1978 : 3956;
        const bw = 3.35; // TB/s
        const bytesPerParam = prec === "bf16" ? 2 : prec === "fp8" ? 1 : 0.5625;
        const ridge = peak / bw;
        const decodeAI = (2 * batch) / bytesPerParam; // approx linear GEMM AI
        const prefillAI = 2048 / bytesPerParam;
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, `Synthetic H100-Class Roofline (${prec.toUpperCase()}: Peak ${peak} TF, ${bw} TB/s)`, "Arithmetic Intensity (log10 FLOP/B)", "Attainable TF/s (log10)", cols);
        const mx = (ai) => pad.l + ((Math.log10(ai) + 0.3) / 4.2) * (w - pad.l - pad.r);
        const my = (tf) => pad.t + ((Math.log10(5000) - Math.log10(Math.max(1, tf))) / Math.log10(5000)) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.text; ctx.lineWidth = 2.6;
        for (let i = 0; i <= 150; i++) {
          const ai = Math.pow(10, -0.3 + 4.2 * (i / 150));
          const y = Math.min(peak, bw * ai);
          if (i === 0) ctx.moveTo(mx(ai), my(y)); else ctx.lineTo(mx(ai), my(y));
        }
        ctx.stroke();
        ctx.strokeStyle = cols.orange; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(mx(ridge), pad.t); ctx.lineTo(mx(ridge), h - pad.b); ctx.stroke(); ctx.setLineDash([]);
        const dPerf = Math.min(peak, bw * decodeAI);
        const pPerf = Math.min(peak, bw * prefillAI);
        ctx.beginPath(); ctx.arc(mx(decodeAI), my(dPerf), 7, 0, Math.PI * 2); ctx.fillStyle = decodeAI < ridge ? cols.red : cols.green; ctx.fill();
        ctx.beginPath(); ctx.arc(mx(prefillAI), my(pPerf), 7, 0, Math.PI * 2); ctx.fillStyle = cols.green; ctx.fill();
        ctx.fillStyle = cols.text; ctx.font = "11px ui-monospace, monospace";
        ctx.fillText(`Decode B=${batch}`, Math.min(w - 110, mx(decodeAI) + 10), my(dPerf) + 4);
        ctx.fillText("Prefill", Math.min(w - 80, mx(prefillAI) - 52), my(pPerf) - 10);
        setMetrics(metrics, [
          { k: "Hardware Ridge Point", v: ridge.toFixed(1) + " FLOP/B" },
          { k: "Decode AI (approx)", v: decodeAI.toFixed(2) + " FLOP/B", cls: decodeAI < ridge ? "bad" : "good" },
          { k: "Decode Utilization", v: ((dPerf / peak) * 100).toFixed(2) + "%", cls: dPerf / peak < 0.2 ? "bad" : "good" },
          { k: "Decode Regime", v: decodeAI < ridge ? "MEMORY-BOUND" : "COMPUTE-BOUND", cls: decodeAI < ridge ? "bad" : "good" },
        ]);
      }
      addSlider(controls, { label: "Decode Batch Size (B)", min: 1, max: 256, value: batch, onChange: (v) => { batch = v; render(); } });
      addSelect(controls, "Weight Precision", [
        { value: "bf16", label: "BF16 (2 B/param)" },
        { value: "fp8", label: "FP8 (1 B/param)" },
        { value: "nvfp4", label: "NVFP4 (~0.5625 B/param)" },
      ], prec, (v) => { prec = v; render(); });
      render();
    },
  });

  // 23. KV-Cache Planner MHA/GQA/MQA & PagedAttention (Notes 231, 232)
  register({
    id: "kv-cache-paged",
    track: "Track 4",
    lesson: "231",
    noteHref: "/knowledge/232-attention-kernels-flashattention-pagedattention-and-prefix-caching",
    title: "KV-Cache Footprint: MHA vs GQA vs MQA",
    desc: "Tính chính xác dung lượng KV-Cache (hệ số 2 cho K và V, BF16 = 2B) của mô hình 64 tầng (d_head=128) theo kiểu Attention, batch size và độ dài ngữ cảnh so với HBM 80 GiB.",
    assumption: "E3: Lỗi kinh điển là quên hệ số 2 (chỉ tính K bỏ quên V) hoặc nhầm decimal GB (10^9) với binary GiB (1024^3).",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let seqLen = 8192, batch = 8, layers = 64;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const calcGiB = (nkv) => (layers * 2 * nkv * 128 * 2 * seqLen * batch) / Math.pow(1024, 3);
        const mha = calcGiB(32), gqa = calcGiB(8), mqa = calcGiB(1);
        const cap = Math.max(85, mha * 1.1);
        const bar = (y, lbl, v, c) => {
          ctx.fillStyle = cols.muted; ctx.font = "12px ui-monospace, monospace"; ctx.fillText(lbl, 24, y + 18);
          ctx.fillStyle = cols.bg2; ctx.fillRect(190, y, 400, 26);
          ctx.fillStyle = v > 80 ? cols.red : c; ctx.fillRect(190, y, Math.min(400, (v / cap) * 400), 26);
          ctx.fillStyle = cols.text; ctx.fillText(v.toFixed(2) + " GiB" + (v > 80 ? " (OOM!)" : ""), 600, y + 18);
        };
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`KV-Cache VRAM (L=${layers}, d_head=128, BF16, Seq=${seqLen}, Batch=${batch})`, 24, 30);
        bar(68, "MHA (n_kv=32)", mha, cols.red);
        bar(124, "GQA (n_kv=8)", gqa, cols.blue);
        bar(180, "MQA (n_kv=1)", mqa, cols.green);
        const x80 = 190 + (80 / cap) * 400;
        ctx.strokeStyle = cols.orange; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x80, 56); ctx.lineTo(x80, 224); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = cols.orange; ctx.font = "bold 11px ui-monospace, monospace";
        ctx.fillText("80 GiB HBM", x80 - 30, 245);
        setMetrics(metrics, [
          { k: "MHA Total KV", v: mha.toFixed(2) + " GiB", cls: mha > 80 ? "bad" : "warn" },
          { k: "GQA Total KV", v: gqa.toFixed(2) + " GiB", cls: gqa > 80 ? "bad" : "good" },
          { k: "MQA Total KV", v: mqa.toFixed(2) + " GiB", cls: "good" },
          { k: "GQA Savings vs MHA", v: "4.0× smaller", cls: "good" },
        ]);
      }
      addSlider(controls, { label: "Sequence length", min: 512, max: 32768, step: 512, value: seqLen, onChange: (v) => { seqLen = v; render(); } });
      addSlider(controls, { label: "Batch size (B)", min: 1, max: 32, value: batch, onChange: (v) => { batch = v; render(); } });
      addSlider(controls, { label: "Layers (L)", min: 16, max: 80, step: 8, value: layers, onChange: (v) => { layers = v; render(); } });
      render();
    },
  });

  // 24. Continuous Batching vs Static Batching Gantt (Note 233)
  register({
    id: "serving-batching",
    track: "Track 4",
    lesson: "233",
    noteHref: "/knowledge/233-serving-engine-scheduling-continuous-batching-chunked-prefill-and-disaggregation",
    title: "Static vs Continuous Batching Gantt",
    desc: "Trực quan hóa lãng phí GPU bubble khi 4 request có độ dài sinh khác nhau chạy Static Batching so với lập lịch mức vòng lặp (Continuous Batching / Orca).",
    assumption: "E5: Dù có Continuous Batching, chèn một Prefill rất dài (16K) vẫn chặn TPOT của các phiên đang decode — cần Chunked Prefill hoặc tách cụm P/D.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 290);
      let r1 = 4, r2 = 10, r3 = 3, r4 = 8;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const lens = [r1, r2, r3, r4];
        const maxLen = Math.max(...lens);
        const totalTok = lens.reduce((s, v) => s + v, 0);
        const staticSlots = maxLen * 4;
        const utilStatic = (totalTok / staticSlots) * 100;
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`Static Batching (4 slots × ${maxLen} steps = ${staticSlots} slots, ${utilStatic.toFixed(1)}% useful)`, 24, 28);
        const colors = [cols.blue, cols.green, cols.orange, cols.purple];
        const cw = 36;
        lens.forEach((len, row) => {
          const y = 44 + row * 28;
          ctx.fillStyle = cols.muted; ctx.font = "11px ui-monospace, monospace"; ctx.fillText(`R${row + 1}`, 24, y + 16);
          for (let s = 0; s < maxLen; s++) {
            ctx.fillStyle = s < len ? colors[row] : cols.bg2;
            ctx.fillRect(54 + s * (cw + 3), y, cw, 20);
            if (s >= len) { ctx.strokeStyle = cols.red; ctx.lineWidth = 0.8; ctx.strokeRect(54 + s * (cw + 3), y, cw, 20); }
          }
        });
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`Continuous Batching (iteration-level refill → 0 trailing bubbles!)`, 24, 192);
        const order = [];
        lens.forEach((len, i) => { for (let k = 0; k < len; k++) order.push(i); });
        const rowsC = 2;
        const colsC = Math.ceil(order.length / rowsC);
        for (let idx = 0; idx < order.length; idx++) {
          const rr = idx % rowsC, cc = Math.floor(idx / rowsC);
          ctx.fillStyle = colors[order[idx]];
          ctx.fillRect(54 + cc * (cw + 3), 208 + rr * 28, cw, 20);
        }
        ctx.fillStyle = cols.muted; ctx.font = "11px ui-monospace, monospace";
        ctx.fillText("S1", 24, 224); ctx.fillText("S2", 24, 252);
        setMetrics(metrics, [
          { k: "Useful Tokens", v: String(totalTok) },
          { k: "Static Wasted Slots", v: `${staticSlots - totalTok} (${(100 - utilStatic).toFixed(1)}%)`, cls: "bad" },
          { k: "Static Utilization", v: utilStatic.toFixed(1) + "%", cls: utilStatic < 70 ? "warn" : "good" },
          { k: "Continuous Steps (2-slot)", v: `${colsC} steps (~100%)`, cls: "good" },
        ]);
      }
      addSlider(controls, { label: "Req 1 tokens", min: 1, max: 14, value: r1, onChange: (v) => { r1 = v; render(); } });
      addSlider(controls, { label: "Req 2 tokens", min: 1, max: 14, value: r2, onChange: (v) => { r2 = v; render(); } });
      addSlider(controls, { label: "Req 3 tokens", min: 1, max: 14, value: r3, onChange: (v) => { r3 = v; render(); } });
      addSlider(controls, { label: "Req 4 tokens", min: 1, max: 14, value: r4, onChange: (v) => { r4 = v; render(); } });
      render();
    },
  });

  // 25. Speculative Decoding & NVFP4 vs MXFP4 Footprint (Notes 234, 237)
  register({
    id: "spec-quant-nvfp4",
    track: "Track 4",
    lesson: "237",
    noteHref: "/knowledge/237-gpu-kernel-engineering-triton-cutlass-nvfp4-and-mlir-compiler-stacks",
    title: "Speculative Decoding & NVFP4 vs MXFP4",
    desc: "Tính số token kỳ vọng chấp nhận mỗi bước verify (1 - α^(γ+1))/(1 - α) và đối chiếu dung lượng trọng số 70B giữa FP16, FP8, NVFP4 (4.50 bits) và MXFP4 (4.25 bits).",
    assumption: "E2/E4: Speculative decoding giữ phân phối chính xác 100% chỉ khi dùng rejection sampling chuẩn; tiền huấn luyện NVFP4 cần RHT, 2D weight scaling và stochastic rounding.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let alpha = 0.8, gamma = 5, paramsB = 70;
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 38, b: 44 };
        drawAxes(ctx, pad, w, h, `Speculative Decoding E[Tokens/Step] (γ = ${gamma})`, "Acceptance rate α", "Expected tokens", cols);
        const mx = (a) => pad.l + ((a - 0.1) / 0.85) * (w - pad.l - pad.r);
        const my = (v) => pad.t + (1 - Math.min(gamma + 1.5, v) / (gamma + 1.5)) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.6;
        for (let i = 0; i <= 100; i++) {
          const a = 0.1 + 0.85 * (i / 100);
          const v = (1 - Math.pow(a, gamma + 1)) / (1 - a);
          if (i === 0) ctx.moveTo(mx(a), my(v)); else ctx.lineTo(mx(a), my(v));
        }
        ctx.stroke();
        const cur = (1 - Math.pow(alpha, gamma + 1)) / (1 - alpha);
        ctx.beginPath(); ctx.arc(mx(alpha), my(cur), 7, 0, Math.PI * 2); ctx.fillStyle = cols.green; ctx.fill();
        ctx.fillStyle = cols.text; ctx.font = "bold 11.5px ui-monospace, monospace";
        ctx.fillText(`α=${alpha.toFixed(2)} → ${cur.toFixed(3)} tok/step`, Math.min(w - 220, mx(alpha) + 12), Math.max(pad.t + 20, my(cur) - 10));
        setMetrics(metrics, [
          { k: "E[Tokens / Step]", v: cur.toFixed(3), cls: "good" },
          { k: "FP16 Weights", v: (paramsB * 2).toFixed(1) + " GB" },
          { k: "NVFP4 (4.50 b/el)", v: ((paramsB * 4.5) / 8).toFixed(3) + " GB", cls: "good" },
          { k: "MXFP4 (4.25 b/el)", v: ((paramsB * 4.25) / 8).toFixed(3) + " GB" },
        ]);
      }
      addSlider(controls, { label: "Acceptance rate α", min: 0.1, max: 0.95, step: 0.05, value: alpha, fmt: (v) => v.toFixed(2), onChange: (v) => { alpha = v; render(); } });
      addSlider(controls, { label: "Draft tokens γ", min: 1, max: 10, value: gamma, onChange: (v) => { gamma = v; render(); } });
      addSlider(controls, { label: "Model size (B params)", min: 7, max: 405, step: 1, value: paramsB, fmt: (v) => v + "B", onChange: (v) => { paramsB = v; render(); } });
      render();
    },
  });

  // 26. Pre-Training ZeRO & Pipeline Bubble (Note 238)
  register({
    id: "pipeline-bubble",
    track: "Track 4",
    lesson: "238",
    noteHref: "/knowledge/238-large-scale-pre-training-systems-parallelism-memory-stability-and-fault-tolerance",
    title: "ZeRO Static Memory & Pipeline Bubbles",
    desc: "Phân tích bộ nhớ tĩnh 16B/param (BF16 + AdamW) khi phân mảnh qua ZeRO-1/2/3 và phần trăm bong bóng rỗi của 1F1B vs Interleaved 1F1B.",
    assumption: "E3: Chưa tính bộ nhớ activations và buffers tạm. Với cụm 16384 GPU có MTBF GPU=1000 ngày, MTBF toàn cụm chỉ còn 1.4648 giờ (~87.9 phút).",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let stages = 8, micro = 32, nd = 64, v = 2;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const z0 = 70 * 16, z1 = 70 * (4 + 12 / nd), z2 = 70 * (2 + 14 / nd), z3 = 70 * (16 / nd);
        const bub1 = ((stages - 1) / (micro + stages - 1)) * 100;
        const bubV = ((stages - 1) / (v * micro + stages - 1)) * 100;
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`1. Static Model-State VRAM for 70B (N_d = ${nd} GPUs)`, 24, 28);
        const bar = (y, lbl, val, maxV, c) => {
          ctx.fillStyle = cols.muted; ctx.font = "11.5px ui-monospace, monospace"; ctx.fillText(lbl, 24, y + 15);
          ctx.fillStyle = val > 80 ? cols.red : c; ctx.fillRect(150, y, Math.max(4, (val / maxV) * 430), 20);
          ctx.fillStyle = cols.text; ctx.fillText(val.toFixed(1) + " GB", 160 + Math.max(4, (val / maxV) * 430), y + 15);
        };
        bar(48, "DDP (16B)", z0, 1200, cols.red);
        bar(78, "ZeRO-1", z1, 1200, cols.orange);
        bar(108, "ZeRO-2", z2, 1200, cols.blue);
        bar(138, "ZeRO-3/FSDP", z3, 1200, cols.green);
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`2. Pipeline Bubble Fraction (p=${stages} stages, m=${micro} micro-batches, v=${v})`, 24, 194);
        bar(214, "1F1B Standard", bub1, 100, cols.red);
        bar(244, `Interleaved v=${v}`, bubV, 100, cols.green);
        setMetrics(metrics, [
          { k: "ZeRO-3 / GPU (70B)", v: z3.toFixed(2) + " GB", cls: z3 > 80 ? "bad" : "good" },
          { k: "1F1B Bubble %", v: bub1.toFixed(2) + "%", cls: bub1 > 20 ? "bad" : "warn" },
          { k: `Interleaved v=${v}`, v: bubV.toFixed(2) + "%", cls: "good" },
          { k: "Cluster MTBF (16K)", v: "1.4648 h", cls: "warn" },
        ]);
      }
      addSlider(controls, { label: "Data-parallel GPUs (N_d)", min: 8, max: 256, step: 8, value: nd, onChange: (x) => { nd = x; render(); } });
      addSlider(controls, { label: "Pipeline stages (p)", min: 2, max: 16, value: stages, onChange: (x) => { stages = x; render(); } });
      addSlider(controls, { label: "Micro-batches (m)", min: 8, max: 64, step: 4, value: micro, onChange: (x) => { micro = x; render(); } });
      addSlider(controls, { label: "Virtual stages (v)", min: 1, max: 4, value: v, onChange: (x) => { v = x; render(); } });
      render();
    },
  });

  // 27. Post-Transformer State Scaling (Note 239)
  register({
    id: "ssm-hybrid-mem",
    track: "Track 4",
    lesson: "239",
    noteHref: "/knowledge/239-post-transformer-architectures-state-space-models-linear-attention-and-hybrid-engines",
    title: "GQA vs Mamba-2 vs Hybrid 1:7 State",
    desc: "Trượt độ dài ngữ cảnh từ 4K đến 256K để thấy bộ nhớ KV-Cache của Pure GQA tăng tuyến tính không trần, còn Hybrid 1:7 (8 GQA + 56 Mamba-2) tiết kiệm 87.15% ở 128K.",
    assumption: "E2/E5: Trạng thái SSM nén lịch sử nên bị chặn dưới thông tin Jelassi khi sao chép chuỗi dài; serving engine phải checkpoint state SSM định kỳ để hỗ trợ Prefix Caching.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let ctxK = 128;
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 38, b: 44 };
        drawAxes(ctx, pad, w, h, "State Memory Scaling (64 Layers, BF16, Batch = 1)", "Context length (K tokens)", "Memory (GiB)", cols);
        const mambaL = 8192 * 128 * 2 + 8192 * 3 * 2;
        const gqaG = (k) => (64 * 4096 * k * 1024) / Math.pow(1024, 3);
        const hybG = (k) => (8 * 4096 * k * 1024 + 56 * mambaL) / Math.pow(1024, 3);
        const mamG = () => (64 * mambaL) / Math.pow(1024, 3);
        const mx = (k) => pad.l + (k / 256) * (w - pad.l - pad.r);
        const my = (g) => pad.t + (1 - g / 68) * (h - pad.t - pad.b);
        const plot = (fn, col) => {
          ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 2.4;
          for (let k = 4; k <= 256; k += 4) { if (k === 4) ctx.moveTo(mx(k), my(fn(k))); else ctx.lineTo(mx(k), my(fn(k))); }
          ctx.stroke();
        };
        plot(gqaG, cols.red);
        plot(hybG, cols.blue);
        plot(mamG, cols.green);
        ctx.strokeStyle = cols.orange; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(mx(ctxK), pad.t); ctx.lineTo(mx(ctxK), h - pad.b); ctx.stroke(); ctx.setLineDash([]);
        const vg = gqaG(ctxK), vh = hybG(ctxK), vm = mamG();
        const save = (1 - vh / vg) * 100;
        setMetrics(metrics, [
          { k: `Pure GQA @${ctxK}K`, v: vg.toFixed(2) + " GiB", cls: vg > 24 ? "bad" : "warn" },
          { k: `Hybrid 1:7 @${ctxK}K`, v: vh.toFixed(3) + " GiB", cls: "good" },
          { k: "Pure Mamba-2", v: (vm * 1024).toFixed(1) + " MiB", cls: "good" },
          { k: "Hybrid Savings", v: save.toFixed(2) + "%", cls: "good" },
        ]);
      }
      addSlider(controls, { label: "Context length (K tokens)", min: 4, max: 256, step: 4, value: ctxK, fmt: (v) => v + "K", onChange: (v) => { ctxK = v; render(); } });
      render();
    },
  });
})();
