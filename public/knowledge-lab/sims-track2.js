/* Track 2: Core Math & Quant/RL Algorithms (Notes 200, 202-208, 211-214) — 10 Simulations */
(function () {
  const { register, mulberry32, gauss, themeColors, el, makeCanvas, drawAxes, addSlider, addSelect, addToggle, addButtons, setMetrics } = window.HLE;

  // 12. 2D Matrix Transform, SVD Ellipsoid & Condition Number (Note 202)
  register({
    id: "matrix-svd",
    track: "Track 2",
    lesson: "202",
    noteHref: "/knowledge/202-linear-algebra-and-matrix-calculus-for-quant-and-ai",
    title: "2D Matrix, SVD Ellipsoid & κ(XᵀX)",
    desc: "Kéo trực tiếp các phần tử của ma trận 2×2 A = [[a,b],[c,d]] để xem hình tròn đơn vị biến dạng thành ellipse và cách condition number bị bình phương khi dùng Normal Equations.",
    assumption: "E4: Chỉ cần κ₂(X) ~ 10^8 là κ₂(XᵀX) ~ 10^16, phá sạch 16 chữ số thập phân của float64. Giải OLS phải dùng Householder QR hoặc SVD.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      let a = 2.0, b = 0.8, c = 0.4, d = 1.1;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const cx = 360, cy = 160, s = 55;
        ctx.strokeStyle = cols.grid; ctx.lineWidth = 1;
        for (let g = -6; g <= 6; g++) {
          ctx.beginPath(); ctx.moveTo(cx + g * s, 20); ctx.lineTo(cx + g * s, h - 20); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(40, cy + g * s); ctx.lineTo(w - 40, cy + g * s); ctx.stroke();
        }
        ctx.strokeStyle = cols.axis; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(w - 40, cy); ctx.moveTo(cx, 20); ctx.lineTo(cx, h - 20); ctx.stroke();
        // Unit circle
        ctx.strokeStyle = cols.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, s, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        // Transformed ellipse
        ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const th = (i / 120) * Math.PI * 2;
          const x = Math.cos(th), y = Math.sin(th);
          const px = cx + (a * x + b * y) * s, py = cy - (c * x + d * y) * s;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        // Basis arrows Ae1, Ae2
        const arrow = (vx, vy, col, lbl) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + vx * s, cy - vy * s); ctx.stroke();
          ctx.fillStyle = col; ctx.font = "bold 12px ui-monospace, monospace";
          ctx.fillText(lbl, cx + vx * s + 6, cy - vy * s - 4);
        };
        arrow(a, c, cols.red, "A·e1");
        arrow(b, d, cols.green, "A·e2");

        // Exact 2x2 singular values from A^T A
        const p = a * a + c * c, q = b * b + d * d, r = a * b + c * d;
        const tr = p + q, det = p * q - r * r;
        const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
        const s1 = Math.sqrt(Math.max(0, 0.5 * (tr + disc)));
        const s2 = Math.sqrt(Math.max(0, 0.5 * (tr - disc)));
        const kappa = s2 > 1e-9 ? s1 / s2 : Infinity;
        setMetrics(metrics, [
          { k: "σ₁ (max stretch)", v: s1.toFixed(3) },
          { k: "σ₂ (min stretch)", v: s2.toFixed(3), cls: s2 < 0.05 ? "bad" : "" },
          { k: "κ₂(A) = σ₁/σ₂", v: Number.isFinite(kappa) ? kappa.toFixed(2) : "∞ (Singular)", cls: kappa > 20 ? "bad" : "good" },
          { k: "κ₂(AᵀA) = κ²", v: Number.isFinite(kappa) ? (kappa * kappa).toFixed(1) : "∞", cls: kappa * kappa > 400 ? "bad" : "warn" },
        ]);
      }
      const sA = addSlider(controls, { label: "a (A[0,0])", min: -3, max: 3, step: 0.1, value: a, fmt: (v) => v.toFixed(1), onChange: (v) => { a = v; render(); } });
      const sB = addSlider(controls, { label: "b (A[0,1])", min: -3, max: 3, step: 0.1, value: b, fmt: (v) => v.toFixed(1), onChange: (v) => { b = v; render(); } });
      const sC = addSlider(controls, { label: "c (A[1,0])", min: -3, max: 3, step: 0.1, value: c, fmt: (v) => v.toFixed(1), onChange: (v) => { c = v; render(); } });
      const sD = addSlider(controls, { label: "d (A[1,1])", min: -3, max: 3, step: 0.1, value: d, fmt: (v) => v.toFixed(1), onChange: (v) => { d = v; render(); } });
      addButtons(controls, [
        { label: "Nearly Singular", cls: "danger", onClick: () => { a = 1; b = 1; c = 1; d = 1.05; sA.setValue(1); sB.setValue(1); sC.setValue(1); sD.setValue(1.05); render(); } },
        { label: "Reset", onClick: () => { a = 2.0; b = 0.8; c = 0.4; d = 1.1; sA.setValue(2.0); sB.setValue(0.8); sC.setValue(0.4); sD.setValue(1.1); render(); } },
      ]);
      render();
    },
  });

  // 13. Reverse-Mode Autodiff Fan-Out (+= vs =) (Note 202 / PJ-L1-15)
  register({
    id: "autodiff-fanout",
    track: "Track 2",
    lesson: "202",
    noteHref: "/knowledge/202-linear-algebra-and-matrix-calculus-for-quant-and-ai",
    title: "Autodiff Fan-Out DAG (+= vs = Bug)",
    desc: "Sơ đồ 3 nhánh u = 2x, v = x², w = -x cùng đổ vào L = u + 3v + 2w. Bật/tắt bug ghi đè `=` để thấy gradient bị xóa mất như thế nào.",
    assumption: "E5: Trong nút fan-out, thứ tự duyệt ngược không được xóa gradient đã cộng từ các nhánh trước; luôn dùng += và reset bằng .zero_grad().",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let x = 2.0, overwriteBug = false;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const gu = 2, gv = 6 * x, gw = -2;
        const total = gu + gv + gw;
        const shown = overwriteBug ? gw : total;
        const drawNode = (nx, ny, title, sub, col) => {
          ctx.fillStyle = cols.bg2; ctx.strokeStyle = col; ctx.lineWidth = 2.2;
          ctx.fillRect(nx - 62, ny - 26, 124, 52); ctx.strokeRect(nx - 62, ny - 26, 124, 52);
          ctx.fillStyle = cols.text; ctx.font = "bold 12px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(title, nx, ny - 4);
          ctx.fillStyle = col; ctx.font = "11px ui-monospace, monospace";
          ctx.fillText(sub, nx, ny + 14);
        };
        const edge = (x1, y1, x2, y2, col, lbl) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.fillStyle = col; ctx.font = "11px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(lbl, (x1 + x2) / 2, (y1 + y2) / 2 - 6);
        };
        edge(172, 150, 298, 60, cols.blue, `grad ← ${gu >= 0 ? "+" : ""}${gu}`);
        edge(172, 150, 298, 150, cols.green, `grad ← ${gv >= 0 ? "+" : ""}${gv.toFixed(1)}`);
        edge(172, 150, 298, 240, cols.orange, `grad ← ${gw >= 0 ? "+" : ""}${gw}`);
        edge(422, 60, 538, 150, cols.blue, "∂L/∂u = 1");
        edge(422, 150, 538, 150, cols.green, "∂L/∂v = 3");
        edge(422, 240, 538, 150, cols.orange, "∂L/∂w = 2");
        drawNode(110, 150, `x = ${x.toFixed(1)}`, `x.grad = ${shown.toFixed(1)}`, overwriteBug ? cols.red : cols.green);
        drawNode(360, 60, `u = ${(2 * x).toFixed(1)}`, "u = 2x", cols.blue);
        drawNode(360, 150, `v = ${(x * x).toFixed(1)}`, "v = x²", cols.green);
        drawNode(360, 240, `w = ${(-x).toFixed(1)}`, "w = -x", cols.orange);
        drawNode(600, 150, `L = ${(2 * x + 3 * x * x - 2 * x).toFixed(1)}`, "u + 3v + 2w", cols.purple);
        ctx.textAlign = "left";
        setMetrics(metrics, [
          { k: "Branch u, v, w grads", v: `${gu}, ${gv.toFixed(1)}, ${gw}` },
          { k: "True dL/dx (+=)", v: total.toFixed(1), cls: "good" },
          { k: "Actual x.grad", v: shown.toFixed(1), cls: overwriteBug ? "bad" : "good" },
          { k: "Mode", v: overwriteBug ? "BUG (= overwrite)" : "OK (+= accumulate)", cls: overwriteBug ? "bad" : "good" },
        ]);
      }
      addSlider(controls, { label: "Input x", min: -3, max: 4, step: 0.5, value: x, fmt: (v) => v.toFixed(1), onChange: (v) => { x = v; render(); } });
      addToggle(controls, "Inject bug: overwrite (=) instead of (+=)", overwriteBug, (v) => { overwriteBug = v; render(); });
      render();
    },
  });

  // 14. Taylor Series & Riemann Integral (Layer 0 / Notes 200, 206, 207)
  register({
    id: "taylor-riemann",
    track: "Track 2",
    lesson: "200",
    noteHref: "/knowledge/200-harry-learn-everything-master-map-and-5-layer-learning-os",
    title: "Taylor Series & Definite Integral Riemann",
    desc: "Chuyển đổi giữa xấp xỉ Taylor bậc 0..5 cho e^x / sin(x) quanh x=0 và tổng Riemann hội tụ về tích phân xác định ∫₀¹ 2x dx = 1.0.",
    assumption: "E1/E2: Taylor chỉ chính xác cục bộ quanh tâm khai triển; phóng xa δ làm phần dư O(δ^(k+1)) bùng nổ nhanh.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 310);
      let mode = "taylor-exp";
      let order = 2;
      let delta = 0.5;
      let nRect = 6;
      const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
      function taylor(fn, x, ord) {
        let s = 0;
        for (let k = 0; k <= ord; k++) {
          if (fn === "taylor-exp") s += Math.pow(x, k) / fact(k);
          else if (k % 2 === 1) s += (Math.pow(-1, (k - 1) / 2) * Math.pow(x, k)) / fact(k);
        }
        return s;
      }
      function render() {
        const cols = themeColors();
        const pad = { l: 58, r: 24, t: 40, b: 44 };
        if (mode === "riemann") {
          drawAxes(ctx, pad, w, h, "Riemann Midpoint Sum of f(x) = 2x on [0, 1]", "x", "f(x)", cols);
          const mx = (x) => pad.l + x * (w - pad.l - pad.r);
          const my = (y) => pad.t + (1 - y / 2.2) * (h - pad.t - pad.b);
          let sum = 0;
          const dx = 1 / nRect;
          for (let i = 0; i < nRect; i++) {
            const xm = (i + 0.5) * dx, ym = 2 * xm;
            sum += ym * dx;
            ctx.fillStyle = "rgba(56,189,248,0.28)"; ctx.strokeStyle = cols.blue; ctx.lineWidth = 1;
            ctx.fillRect(mx(i * dx), my(ym), mx((i + 1) * dx) - mx(i * dx), my(0) - my(ym));
            ctx.strokeRect(mx(i * dx), my(ym), mx((i + 1) * dx) - mx(i * dx), my(0) - my(ym));
          }
          ctx.beginPath(); ctx.strokeStyle = cols.green; ctx.lineWidth = 2.6;
          ctx.moveTo(mx(0), my(0)); ctx.lineTo(mx(1), my(2)); ctx.stroke();
          setMetrics(metrics, [
            { k: "Rectangles n", v: String(nRect) },
            { k: "Midpoint Area", v: sum.toFixed(6), cls: "good" },
            { k: "Exact ∫₀¹ 2x dx", v: "1.000000" },
            { k: "Abs Error", v: Math.abs(sum - 1).toExponential(2) },
          ]);
        } else {
          const isExp = mode === "taylor-exp";
          const yMin = isExp ? -2 : -2.2, yMax = isExp ? 12 : 2.2;
          drawAxes(ctx, pad, w, h, `Taylor Order ${order}: ${isExp ? "e^x" : "sin(x)"} around 0`, "x", "f(x)", cols);
          const mx = (x) => pad.l + ((x + 3) / 6) * (w - pad.l - pad.r);
          const my = (y) => pad.t + ((yMax - Math.max(yMin, Math.min(yMax, y))) / (yMax - yMin)) * (h - pad.t - pad.b);
          const plot = (fn, col, dash) => {
            ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.setLineDash(dash);
            for (let i = 0; i <= 180; i++) {
              const x = -3 + (6 * i) / 180;
              if (i === 0) ctx.moveTo(mx(x), my(fn(x))); else ctx.lineTo(mx(x), my(fn(x)));
            }
            ctx.stroke(); ctx.setLineDash([]);
          };
          plot((x) => (isExp ? Math.exp(x) : Math.sin(x)), cols.text, []);
          plot((x) => taylor(mode, x, order), cols.blue, [6, 4]);
          const truth = isExp ? Math.exp(delta) : Math.sin(delta);
          const approx = taylor(mode, delta, order);
          ctx.beginPath(); ctx.arc(mx(delta), my(approx), 6, 0, Math.PI * 2); ctx.fillStyle = cols.red; ctx.fill();
          setMetrics(metrics, [
            { k: "True f(δ)", v: truth.toFixed(5) },
            { k: `Taylor T_${order}(δ)`, v: approx.toFixed(5), cls: "warn" },
            { k: "Abs Error", v: Math.abs(truth - approx).toFixed(5), cls: Math.abs(truth - approx) > 0.2 ? "bad" : "good" },
            { k: "Eval point δ", v: delta.toFixed(2) },
          ]);
        }
      }
      addSelect(controls, "Visualization Mode", [
        { value: "taylor-exp", label: "Taylor: exp(x)" },
        { value: "taylor-sin", label: "Taylor: sin(x)" },
        { value: "riemann", label: "Riemann Integral ∫₀¹ 2x dx" },
      ], mode, (v) => { mode = v; render(); });
      addSlider(controls, { label: "Taylor Order (k)", min: 0, max: 5, value: order, onChange: (v) => { order = v; render(); } });
      addSlider(controls, { label: "Evaluation point δ", min: -2.5, max: 2.5, step: 0.1, value: delta, fmt: (v) => v.toFixed(1), onChange: (v) => { delta = v; render(); } });
      addSlider(controls, { label: "Riemann Rectangles (n)", min: 2, max: 40, value: nRect, onChange: (v) => { nRect = v; render(); } });
      render();
    },
  });

  // 15. Log-Sum-Exp & KL/JS Divergence (Note 205)
  register({
    id: "logsumexp-kl",
    track: "Track 2",
    lesson: "205",
    noteHref: "/knowledge/205-information-theory-entropy-kl-divergence-and-fisher-information",
    title: "Log-Sum-Exp Overflow & KL / JS Divergence",
    desc: "Kéo độ lệch logit C vượt 709.78 để chứng kiến exp(z) tràn Inf/NaN trên float64 trong khi shifted LSE vẫn chính xác tuyệt đối; đồng thời kéo phân phối Q so với P để thấy KL bất đối xứng.",
    assumption: "E4: Không bao giờ tính log(sum(exp(z))) ngây thơ. Với KL(P||Q), khi Q(x)=0 nhưng P(x)>0 kết quả phân kỳ +∞.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let shift = 1000, q0 = 0.25, q1 = 0.25;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const zs = [shift, shift + 1, shift - 1];
        const naive = Math.log(zs.reduce((s, z) => s + Math.exp(z), 0));
        const mx = Math.max(...zs);
        const shifted = mx + Math.log(zs.reduce((s, z) => s + Math.exp(z - mx), 0));

        const p = [0.5, 0.3, 0.2];
        const q2 = Math.max(0.01, 1 - q0 - q1);
        const qs = [q0, q1, q2];
        const sumQ = qs[0] + qs[1] + qs[2];
        const q = qs.map((v) => v / sumQ);
        const H = -p.reduce((s, v) => s + v * Math.log(v), 0);
        const klPQ = p.reduce((s, v, i) => s + v * Math.log(v / q[i]), 0);
        const klQP = q.reduce((s, v, i) => s + v * Math.log(v / p[i]), 0);
        const m = p.map((v, i) => 0.5 * (v + q[i]));
        const js = 0.5 * p.reduce((s, v, i) => s + v * Math.log(v / m[i]), 0) + 0.5 * q.reduce((s, v, i) => s + v * Math.log(v / m[i]), 0);

        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`1. Log-Sum-Exp on z = [${zs.join(", ")}]`, 24, 28);
        ctx.font = "12px ui-monospace, monospace";
        ctx.fillStyle = Number.isFinite(naive) ? cols.green : cols.red;
        ctx.fillText(`Naive log(sum(exp(z)))   = ${Number.isFinite(naive) ? naive.toFixed(6) : "Infinity (OVERFLOW!)"}`, 24, 54);
        ctx.fillStyle = cols.green;
        ctx.fillText(`Shifted c + log(sum(e^)) = ${shifted.toFixed(6)}`, 24, 76);

        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText("2. P = [0.50, 0.30, 0.20] vs Q = [" + q.map((v) => v.toFixed(2)).join(", ") + "]", 24, 122);
        const bar = (y, lbl, v, c) => {
          ctx.fillStyle = cols.muted; ctx.font = "11.5px ui-monospace, monospace"; ctx.fillText(lbl, 24, y + 15);
          ctx.fillStyle = c; ctx.fillRect(160, y, Math.min(440, v * 280), 20);
          ctx.fillStyle = cols.text; ctx.fillText(v.toFixed(4) + " nats", 170 + Math.min(440, v * 280), y + 15);
        };
        bar(140, "Entropy H(P)", H, cols.blue);
        bar(174, "KL(P || Q)", klPQ, cols.red);
        bar(208, "KL(Q || P)", klQP, cols.orange);
        bar(242, "JS(P, Q)", js, cols.green);
        setMetrics(metrics, [
          { k: "Naive LSE", v: Number.isFinite(naive) ? naive.toFixed(2) : "∞ OVERFLOW", cls: Number.isFinite(naive) ? "good" : "bad" },
          { k: "Shifted LSE", v: shifted.toFixed(4), cls: "good" },
          { k: "KL(P || Q)", v: klPQ.toFixed(6) },
          { k: "JS(P, Q)", v: js.toFixed(6), cls: "good" },
        ]);
      }
      addSlider(controls, { label: "Logit shift C", min: 0, max: 1000, step: 25, value: shift, onChange: (v) => { shift = v; render(); } });
      addSlider(controls, { label: "Q[0]", min: 0.05, max: 0.85, step: 0.05, value: q0, fmt: (v) => v.toFixed(2), onChange: (v) => { q0 = v; render(); } });
      addSlider(controls, { label: "Q[1]", min: 0.05, max: 0.85, step: 0.05, value: q1, fmt: (v) => v.toFixed(2), onChange: (v) => { q1 = v; render(); } });
      render();
    },
  });

  // 16. Markov Gambler's Ruin & First-Step Analysis (Note 203)
  register({
    id: "markov-gambler",
    track: "Track 2",
    lesson: "203",
    noteHref: "/knowledge/203-discrete-probability-first-step-analysis-and-martingales",
    title: "Markov Gambler's Ruin Absorption",
    desc: "So sánh xác suất chạm đích N=10 trước khi phá sản 0 giải tích bằng First-Step Analysis với kết quả mô phỏng Monte Carlo 2000 lượt (có seed cố định).",
    assumption: "E2: Chiến lược gấp thếp không có chặn dừng đều (bounded) phá vỡ giả định của Optional Stopping Theorem (OST).",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let p = 0.5, start = 4, seed = 203;
      function exactProb(k, prob) {
        const N = 10;
        if (Math.abs(prob - 0.5) < 1e-9) return k / N;
        const r = (1 - prob) / prob;
        return (1 - Math.pow(r, k)) / (1 - Math.pow(r, N));
      }
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, "Gambler's Ruin P(Hit N=10 Before 0)", "Starting wealth k", "Probability", cols);
        const mx = (k) => pad.l + (k / 10) * (w - pad.l - pad.r);
        const my = (v) => pad.t + (1 - v) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.4;
        for (let k = 0; k <= 10; k++) {
          if (k === 0) ctx.moveTo(mx(k), my(exactProb(k, p))); else ctx.lineTo(mx(k), my(exactProb(k, p)));
        }
        ctx.stroke();
        // MC check for current start state
        const rng = mulberry32(seed);
        let wins = 0, totalSteps = 0;
        const trials = 2000;
        for (let t = 0; t < trials; t++) {
          let x = start, steps = 0;
          while (x > 0 && x < 10 && steps < 2000) { x += rng() < p ? 1 : -1; steps++; }
          if (x === 10) wins++;
          totalSteps += steps;
        }
        const mcP = wins / trials, exP = exactProb(start, p);
        ctx.beginPath(); ctx.arc(mx(start), my(exP), 7, 0, Math.PI * 2); ctx.fillStyle = cols.green; ctx.fill();
        ctx.beginPath(); ctx.arc(mx(start), my(mcP), 5, 0, Math.PI * 2); ctx.fillStyle = cols.red; ctx.fill();
        setMetrics(metrics, [
          { k: "Exact P(win)", v: (exP * 100).toFixed(2) + "%", cls: "good" },
          { k: "MC 2000 trials", v: (mcP * 100).toFixed(2) + "%", cls: "warn" },
          { k: "Avg absorption steps", v: (totalSteps / trials).toFixed(1) },
          { k: "Step bias p", v: p.toFixed(2) },
        ]);
      }
      addSlider(controls, { label: "Win probability p", min: 0.3, max: 0.7, step: 0.02, value: p, fmt: (v) => v.toFixed(2), onChange: (v) => { p = v; render(); } });
      addSlider(controls, { label: "Starting wealth k", min: 1, max: 9, value: start, onChange: (v) => { start = v; render(); } });
      addButtons(controls, [{ label: "Reseed MC", onClick: () => { seed += 7; render(); } }]);
      render();
    },
  });

  // 17. FWER Multiple Testing & Fraud Bayes Base-Rate (Notes 107, 116, 204)
  register({
    id: "fwer-bayes",
    track: "Track 2",
    lesson: "204",
    noteHref: "/knowledge/204-applied-statistics-multiple-testing-and-ml-theory",
    title: "FWER Inflation & Bayes Base-Rate Precision",
    desc: "Khám phá hai bẫy thống kê phổ biến nhất trong quant và phát hiện gian lận: thử m giả thuyết làm bùng nổ false positive (1 - 0.95^m), và base-rate thấp kéo Precision sập dù Recall cao.",
    assumption: "E2: Đừng tin p < 0.05 nếu đã backtest 20–100 biến thể không hiệu chỉnh Bonferroni/BH. Đừng báo Recall/AUC mà giấu Precision ở base rate thực.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let m = 20, prevPct = 1.0, recallPct = 80, fprPct = 1.0;
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, "FWER = 1 - (1 - 0.05)^m  (Independent Null Tests)", "Number of tests m", "P(≥1 False Positive) %", cols);
        const mx = (k) => pad.l + (k / 100) * (w - pad.l - pad.r);
        const my = (v) => pad.t + (1 - v) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.red; ctx.lineWidth = 2.4;
        for (let k = 1; k <= 100; k++) {
          const val = 1 - Math.pow(0.95, k);
          if (k === 1) ctx.moveTo(mx(k), my(val)); else ctx.lineTo(mx(k), my(val));
        }
        ctx.stroke();
        const fwer = 1 - Math.pow(0.95, m);
        ctx.beginPath(); ctx.arc(mx(m), my(fwer), 7, 0, Math.PI * 2); ctx.fillStyle = cols.orange; ctx.fill();
        const prev = prevPct / 100, rec = recallPct / 100, fpr = fprPct / 100;
        const prec = (rec * prev) / (rec * prev + fpr * (1 - prev));
        setMetrics(metrics, [
          { k: `FWER at m=${m}`, v: (fwer * 100).toFixed(2) + "%", cls: fwer > 0.3 ? "bad" : "warn" },
          { k: "Bonferroni α'", v: (0.05 / m).toFixed(4) },
          { k: "Bayes Precision", v: (prec * 100).toFixed(2) + "%", cls: prec < 0.5 ? "bad" : "good" },
          { k: "False Alarm Share", v: ((1 - prec) * 100).toFixed(2) + "%" },
        ]);
      }
      addSlider(controls, { label: "Backtest trials (m)", min: 1, max: 100, value: m, onChange: (v) => { m = v; render(); } });
      addSlider(controls, { label: "Fraud base rate (%)", min: 0.1, max: 10, step: 0.1, value: prevPct, fmt: (v) => v.toFixed(1) + "%", onChange: (v) => { prevPct = v; render(); } });
      addSlider(controls, { label: "Detector Recall (%)", min: 50, max: 99, value: recallPct, fmt: (v) => v + "%", onChange: (v) => { recallPct = v; render(); } });
      addSlider(controls, { label: "Detector FPR (%)", min: 0.1, max: 5, step: 0.1, value: fprPct, fmt: (v) => v.toFixed(1) + "%", onChange: (v) => { fprPct = v; render(); } });
      render();
    },
  });

  // 18. Optimizers: GD vs Momentum vs AdamW (Note 206)
  register({
    id: "optimizer-bowl",
    track: "Track 2",
    lesson: "206",
    noteHref: "/knowledge/206-convex-and-non-convex-optimization-for-finance-and-deep-learning",
    title: "GD vs Momentum vs Adam on Quadratic Bowl",
    desc: "Quan sát GD dao động zigzag theo chiều cong gắt (y) khi condition number tăng, trong khi Adam tự chuẩn hóa biên độ bước giúp đi thẳng tới đáy.",
    assumption: "E4: Nếu learning rate vượt 2/L_max, GD phân kỳ ngay lập tức. Với AdamW phải tách decoupled weight decay khỏi momen gradient.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      let kappa = 25, lrGd = 0.065;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const mx = (x) => 40 + ((x + 4.2) / 8.4) * (w - 80);
        const my = (y) => 20 + ((1.6 - y) / 3.2) * (h - 40);
        // Contours
        for (const lv of [0.5, 2, 5, 10, 18, 30]) {
          ctx.strokeStyle = cols.grid; ctx.lineWidth = 1; ctx.beginPath();
          for (let i = 0; i <= 100; i++) {
            const th = (i / 100) * Math.PI * 2;
            const x = Math.sqrt(2 * lv) * Math.cos(th), y = Math.sqrt((2 * lv) / kappa) * Math.sin(th);
            if (i === 0) ctx.moveTo(mx(x), my(y)); else ctx.lineTo(mx(x), my(y));
          }
          ctx.stroke();
        }
        const grad = (x, y) => [x, kappa * y];
        const drawPath = (pts, col) => {
          ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 2.1;
          pts.forEach((p, i) => { if (i === 0) ctx.moveTo(mx(p[0]), my(p[1])); else ctx.lineTo(mx(p[0]), my(p[1])); });
          ctx.stroke();
        };
        let x = -3.8, y = 1.0;
        const pGd = [[x, y]];
        for (let i = 0; i < 40; i++) { const [gx, gy] = grad(x, y); x -= lrGd * gx; y -= lrGd * gy; pGd.push([x, Math.max(-2, Math.min(2, y))]); }
        drawPath(pGd, cols.red);
        // Adam
        let ax = -3.8, ay = 1.0, m0 = 0, m1 = 0, s0 = 0, s1 = 0;
        const pAd = [[ax, ay]];
        for (let t = 1; t <= 40; t++) {
          const [gx, gy] = grad(ax, ay);
          m0 = 0.9 * m0 + 0.1 * gx; m1 = 0.9 * m1 + 0.1 * gy;
          s0 = 0.999 * s0 + 0.001 * gx * gx; s1 = 0.999 * s1 + 0.001 * gy * gy;
          ax -= (0.2 * (m0 / (1 - 0.9 ** t))) / (Math.sqrt(s0 / (1 - 0.999 ** t)) + 1e-8);
          ay -= (0.2 * (m1 / (1 - 0.9 ** t))) / (Math.sqrt(s1 / (1 - 0.999 ** t)) + 1e-8);
          pAd.push([ax, ay]);
        }
        drawPath(pAd, cols.green);
        ctx.beginPath(); ctx.arc(mx(0), my(0), 6, 0, Math.PI * 2); ctx.fillStyle = cols.text; ctx.fill();
        const lossGd = 0.5 * (pGd[40][0] ** 2 + kappa * pGd[40][1] ** 2);
        const lossAd = 0.5 * (pAd[40][0] ** 2 + kappa * pAd[40][1] ** 2);
        setMetrics(metrics, [
          { k: "Stability Limit 2/κ", v: (2 / kappa).toFixed(4) },
          { k: "GD LR", v: lrGd.toFixed(3), cls: lrGd >= 2 / kappa ? "bad" : "good" },
          { k: "GD Loss @40", v: lossGd.toFixed(3), cls: lossGd > 5 ? "bad" : "warn" },
          { k: "Adam Loss @40", v: lossAd.toFixed(3), cls: "good" },
        ]);
      }
      addSlider(controls, { label: "Curvature ratio (κ)", min: 5, max: 40, value: kappa, onChange: (v) => { kappa = v; render(); } });
      addSlider(controls, { label: "GD learning rate", min: 0.01, max: 0.12, step: 0.005, value: lrGd, fmt: (v) => v.toFixed(3), onChange: (v) => { lrGd = v; render(); } });
      render();
    },
  });

  // 19. SDE OU & 1D Kalman Filter (Notes 176, 207, 208)
  register({
    id: "sde-kalman",
    track: "Track 2",
    lesson: "208",
    noteHref: "/knowledge/208-time-series-analysis-and-numerical-methods",
    title: "Kalman Filter Gain & OU Mean Reversion",
    desc: "Điều chỉnh tỉ số nhiễu quá trình Q và nhiễu đo lường R để thấy bộ lọc Kalman (Joseph form) cân bằng giữa độ bám nhanh và lọc nhiễu.",
    assumption: "E4: Phải cập nhật hiệp phương sai dạng Joseph (I-KH)P(I-KH)ᵀ + KRKᵀ để bảo toàn tính đối xứng PSD khi R rất nhỏ.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let q = 0.04, r = 0.5, seed = 208;
      function render() {
        const cols = themeColors();
        const rng = mulberry32(seed);
        const n = 70;
        const truth = [], obs = [], est = [];
        let xt = 0, xe = 0, P = 1.0, lastK = 0;
        for (let i = 0; i < n; i++) {
          xt += 0.2 * gauss(rng);
          const z = xt + Math.sqrt(r) * gauss(rng);
          const Pp = P + q;
          const K = Pp / (Pp + r);
          xe += K * (z - xe);
          P = (1 - K) * Pp * (1 - K) + K * r * K;
          truth.push(xt); obs.push(z); est.push(xe); lastK = K;
        }
        const pad = { l: 54, r: 20, t: 38, b: 40 };
        const all = [...truth, ...obs, ...est];
        const yMin = Math.min(...all) - 0.5, yMax = Math.max(...all) + 0.5;
        drawAxes(ctx, pad, w, h, "1D Kalman Estimate (Joseph Form) vs Noisy Measurements", "Step k", "Value", cols);
        const mx = (i) => pad.l + (i / (n - 1)) * (w - pad.l - pad.r);
        const my = (v) => pad.t + ((yMax - v) / (yMax - yMin)) * (h - pad.t - pad.b);
        obs.forEach((z, i) => { ctx.fillStyle = cols.muted; ctx.beginPath(); ctx.arc(mx(i), my(z), 2.8, 0, Math.PI * 2); ctx.fill(); });
        const line = (arr, col, lw) => { ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = lw; arr.forEach((v, i) => { if (i === 0) ctx.moveTo(mx(i), my(v)); else ctx.lineTo(mx(i), my(v)); }); ctx.stroke(); };
        line(truth, cols.text, 1.5);
        line(est, cols.blue, 2.5);
        const rmse = Math.sqrt(est.reduce((s, v, i) => s + (v - truth[i]) ** 2, 0) / n);
        setMetrics(metrics, [
          { k: "Steady Kalman Gain K", v: lastK.toFixed(3), cls: "good" },
          { k: "Final Variance P", v: P.toFixed(4) },
          { k: "RMSE vs True State", v: rmse.toFixed(3), cls: rmse < 0.5 ? "good" : "warn" },
          { k: "Q / R ratio", v: (q / r).toFixed(3) },
        ]);
      }
      addSlider(controls, { label: "Process noise Q", min: 0.005, max: 0.5, step: 0.005, value: q, fmt: (v) => v.toFixed(3), onChange: (v) => { q = v; render(); } });
      addSlider(controls, { label: "Measurement noise R", min: 0.05, max: 2.0, step: 0.05, value: r, fmt: (v) => v.toFixed(2), onChange: (v) => { r = v; render(); } });
      addButtons(controls, [{ label: "Reseed Noise", onClick: () => { seed += 13; render(); } }]);
      render();
    },
  });

  // 20. Hawkes Self-Exciting Intensity (Note 212)
  register({
    id: "hawkes-intensity",
    track: "Track 2",
    lesson: "212",
    noteHref: "/knowledge/212-microstructure-alpha-hawkes-processes-and-streaming-o1-primitives",
    title: "Hawkes Self-Exciting Intensity λ(t)",
    desc: "Quan sát hiệu ứng bùng nổ cụm giao dịch (event clustering) của quá trình Hawkes hàm mũ O(1) và ngưỡng bất ổn định α/β ≥ 1.",
    assumption: "E2: Bắt buộc kiểm tra branching ratio α/β < 1 (hoặc bán kính phổ ρ < 1 cho đa biến); vi phạm khiến cường độ tiến tới vô cực.",
    mount({ stage, controls, metrics }) {
      const events = [1.0, 1.3, 1.5, 3.0, 5.0, 5.2, 5.35, 8.0];
      let mu = 0.5, alpha = 1.2, beta = 2.0;
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      function render() {
        const cols = themeColors();
        const pad = { l: 58, r: 22, t: 38, b: 42 };
        drawAxes(ctx, pad, w, h, "Exponential Hawkes Intensity λ(t)", "Time t", "λ(t)", cols);
        const mx = (t) => pad.l + (t / 10) * (w - pad.l - pad.r);
        const yMax = Math.max(4, mu + alpha * 3);
        const my = (v) => pad.t + (1 - Math.min(yMax, v) / yMax) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.2;
        for (let i = 0; i <= 250; i++) {
          const t = (i / 250) * 10;
          let lam = mu;
          for (const e of events) if (e < t) lam += alpha * Math.exp(-beta * (t - e));
          if (i === 0) ctx.moveTo(mx(t), my(lam)); else ctx.lineTo(mx(t), my(lam));
        }
        ctx.stroke();
        for (const e of events) {
          ctx.strokeStyle = cols.red; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(mx(e), my(0)); ctx.lineTo(mx(e), my(0) - 14); ctx.stroke();
        }
        const br = alpha / beta;
        const stable = br < 1;
        setMetrics(metrics, [
          { k: "Branching Ratio α/β", v: br.toFixed(3), cls: stable ? "good" : "bad" },
          { k: "Stationary E[λ]", v: stable ? (mu / (1 - br)).toFixed(3) : "EXPLODES (∞)", cls: stable ? "good" : "bad" },
          { k: "Events Shown", v: String(events.length) },
          { k: "Decay Rate β", v: beta.toFixed(2) },
        ]);
      }
      addSlider(controls, { label: "Jump α", min: 0.2, max: 3.0, step: 0.1, value: alpha, fmt: (v) => v.toFixed(1), onChange: (v) => { alpha = v; render(); } });
      addSlider(controls, { label: "Decay β", min: 0.5, max: 4.0, step: 0.1, value: beta, fmt: (v) => v.toFixed(1), onChange: (v) => { beta = v; render(); } });
      addButtons(controls, [
        { label: "Inject Burst Event", cls: "primary", onClick: () => { if (events.length < 20) events.push(Number((2 + (events.length * 0.73) % 7.5).toFixed(2))); render(); } },
        { label: "Reset Events", onClick: () => { events.splice(0, events.length, 1.0, 1.3, 1.5, 3.0, 5.0, 5.2, 5.35, 8.0); render(); } },
      ]);
      render();
    },
  });

  // 21. RL Post-Training PPO Clipping & DPO Loss (Note 214)
  register({
    id: "rl-ppo-dpo",
    track: "Track 2",
    lesson: "214",
    noteHref: "/knowledge/214-reinforcement-learning-and-post-training-ai-algorithms",
    title: "PPO Clipped Surrogate & DPO Loss",
    desc: "Kéo hệ số clip ε và dấu Advantage A để thấy PPO cắt vùng phẳng ngăn cập nhật policy quá mạnh, và kiểm tra ảnh hưởng của hệ số β trong DPO.",
    assumption: "E5: Quên detach() cho π_old / π_ref hoặc sai padding mask trong DPO/GRPO khiến gradient sai hoàn toàn dù loss vẫn hữu hạn.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let eps = 0.2, adv = 1.0, ratio = 1.35;
      function render() {
        const cols = themeColors();
        const pad = { l: 58, r: 22, t: 38, b: 42 };
        drawAxes(ctx, pad, w, h, `PPO L_CLIP (ε = ${eps.toFixed(2)}, A = ${adv.toFixed(1)})`, "Probability ratio r = π / π_old", "Surrogate Objective", cols);
        const mx = (r) => pad.l + ((r - 0.4) / 1.2) * (w - pad.l - pad.r);
        const yMin = -2.2, yMax = 2.2;
        const my = (v) => pad.t + ((yMax - Math.max(yMin, Math.min(yMax, v))) / (yMax - yMin)) * (h - pad.t - pad.b);
        ctx.fillStyle = "rgba(56,189,248,0.12)";
        ctx.fillRect(mx(1 - eps), pad.t, mx(1 + eps) - mx(1 - eps), h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4;
        for (let i = 0; i <= 100; i++) { const r = 0.4 + 1.2 * (i / 100); if (i === 0) ctx.moveTo(mx(r), my(r * adv)); else ctx.lineTo(mx(r), my(r * adv)); }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.strokeStyle = adv >= 0 ? cols.green : cols.red; ctx.lineWidth = 2.6;
        for (let i = 0; i <= 120; i++) {
          const r = 0.4 + 1.2 * (i / 120);
          const v = Math.min(r * adv, Math.max(1 - eps, Math.min(1 + eps, r)) * adv);
          if (i === 0) ctx.moveTo(mx(r), my(v)); else ctx.lineTo(mx(r), my(v));
        }
        ctx.stroke();
        const unclip = ratio * adv;
        const clipVal = Math.min(unclip, Math.max(1 - eps, Math.min(1 + eps, ratio)) * adv);
        const isClipped = Math.abs(clipVal - unclip) > 1e-6;
        ctx.beginPath(); ctx.arc(mx(ratio), my(clipVal), 7, 0, Math.PI * 2); ctx.fillStyle = cols.orange; ctx.fill();
        setMetrics(metrics, [
          { k: "Ratio r", v: ratio.toFixed(2) },
          { k: "Unclipped r·A", v: unclip.toFixed(3) },
          { k: "Clipped L_CLIP", v: clipVal.toFixed(3), cls: "good" },
          { k: "Gradient Active?", v: isClipped ? "NO (clipped plateau)" : "YES", cls: isClipped ? "warn" : "good" },
        ]);
      }
      addSlider(controls, { label: "Clip ε", min: 0.05, max: 0.4, step: 0.05, value: eps, fmt: (v) => v.toFixed(2), onChange: (v) => { eps = v; render(); } });
      addSlider(controls, { label: "Advantage A", min: -2.0, max: 2.0, step: 0.5, value: adv, fmt: (v) => v.toFixed(1), onChange: (v) => { adv = v; render(); } });
      addSlider(controls, { label: "Probe ratio r", min: 0.4, max: 1.6, step: 0.05, value: ratio, fmt: (v) => v.toFixed(2), onChange: (v) => { ratio = v; render(); } });
      render();
    },
  });
})();
