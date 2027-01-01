/* Track 4 Extension Simulations: RL Foundations & Verifiable Environments (Notes 261, 263, 264). */
(function () {
  const { register, mulberry32, gauss, themeColors, makeCanvas, drawAxes, addSlider, setMetrics } =
    window.HLE;

  // 33. TD Max-Bias, SAC Entropy & World-Model Horizon (Note 261)
  register({
    id: "rl-td-sac-world",
    track: "Track 4",
    lesson: "261",
    noteHref:
      "../../69%20-%20RL%20Environments%20and%20Agentic%20Post-Training/261%20-%20Classical%20and%20Deep%20RL%20Foundations%20TD%20DQN%20Deadly%20Triad%20SAC%20and%20World%20Models.md",
    title: "TD Max-Bias, SAC Entropy & World-Model Horizon",
    desc: "Khám phá sai số cực đại hóa (maximization bias) giữa Q-Learning chuẩn và Double Q, độ mượt chính sách SAC theo nhiệt độ α, và sai số tích lũy O(H²ε) của mô hình động lực học.",
    assumption:
      "Synthetic worked-theory: ước lượng Q nhiễu iid N(0, σ²) với 600 mẫu cố định PRNG (không phải benchmark). Sai số horizon dùng cận ε·γ·H²/(1−γ) với γ = 0.95; sandbox thực thi tất định có ε = 0.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      let numActions = 10;
      let sigma = 1.0;
      let alpha = 0.3;
      let horizon = 12;
      let eps = 0.02;
      const gamma = 0.95;
      const qBase = [1.0, 0.85, 0.4, 0.0];

      function estimateMaxBias(m, s) {
        const rng = mulberry32(20270100 + m * 31);
        const trials = 600;
        let sumMax = 0;
        let sumDbl = 0;
        for (let t = 0; t < trials; t++) {
          let bestVal = -Infinity;
          let bestIdx = 0;
          const q2 = new Array(m);
          for (let a = 0; a < m; a++) {
            const v1 = gauss(rng) * s;
            const v2 = gauss(rng) * s;
            q2[a] = v2;
            if (v1 > bestVal) {
              bestVal = v1;
              bestIdx = a;
            }
          }
          sumMax += bestVal;
          sumDbl += q2[bestIdx];
        }
        return { stdBias: sumMax / trials, dblBias: sumDbl / trials };
      }

      function computeSacEntropy(temp) {
        const logits = qBase.map((q) => q / temp);
        const mx = Math.max(...logits);
        const ex = logits.map((z) => Math.exp(z - mx));
        const Z = ex.reduce((a, b) => a + b, 0);
        const probs = ex.map((e) => e / Z);
        let ent = 0;
        for (const p of probs) {
          if (p > 1e-12) ent -= p * Math.log(p);
        }
        return { probs, ent };
      }

      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg;
        ctx.fillRect(0, 0, w, h);

        // Left half: Maximization bias M = 2..32 + SAC entropy bar
        const midX = 360;
        const padL = { l: 48, r: 16, t: 36, b: 86 };
        const lw = midX - padL.l - padL.r;
        const lh = h - padL.t - padL.b;

        ctx.strokeStyle = cols.grid;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const gy = padL.t + (lh * i) / 4;
          ctx.beginPath();
          ctx.moveTo(padL.l, gy);
          ctx.lineTo(midX - padL.r, gy);
          ctx.stroke();
        }
        ctx.strokeStyle = cols.axis;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(padL.l, padL.t);
        ctx.lineTo(padL.l, padL.t + lh);
        ctx.lineTo(midX - padL.r, padL.t + lh);
        ctx.stroke();

        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("1. Max-Bias: Std Q vs Double Q", padL.l, 22);

        const maxY = Math.max(2.6, 2.3 * sigma + 0.3);
        const mx = (m) => padL.l + ((m - 2) / 30) * lw;
        const my = (v) => padL.t + lh - ((v + 0.3) / (maxY + 0.3)) * lh;

        // Zero reference
        ctx.strokeStyle = cols.muted;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(padL.l, my(0));
        ctx.lineTo(midX - padL.r, my(0));
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.strokeStyle = cols.red;
        ctx.lineWidth = 2.2;
        const dblPts = [];
        for (let m = 2; m <= 32; m += 2) {
          const est = estimateMaxBias(m, sigma);
          if (m === 2) ctx.moveTo(mx(m), my(est.stdBias));
          else ctx.lineTo(mx(m), my(est.stdBias));
          dblPts.push([m, est.dblBias]);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = cols.green;
        ctx.lineWidth = 2.0;
        for (let i = 0; i < dblPts.length; i++) {
          const [m, v] = dblPts[i];
          if (i === 0) ctx.moveTo(mx(m), my(v));
          else ctx.lineTo(mx(m), my(v));
        }
        ctx.stroke();

        const curBias = estimateMaxBias(numActions, sigma);
        ctx.fillStyle = cols.red;
        ctx.beginPath();
        ctx.arc(mx(numActions), my(curBias.stdBias), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cols.green;
        ctx.beginPath();
        ctx.arc(mx(numActions), my(curBias.dblBias), 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`Actions M (cur=${numActions})`, padL.l + lw / 2, padL.t + lh + 18);

        // Compact SAC entropy bar strip under left chart
        const { probs, ent } = computeSacEntropy(alpha);
        const barY = h - 48;
        ctx.fillStyle = cols.text;
        ctx.font = "bold 11px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`SAC π(a|s), α=${alpha.toFixed(2)}, H=${ent.toFixed(3)} nats`, padL.l, barY - 6);
        const colors = [cols.blue, cols.green, cols.orange, cols.purple];
        let bx = padL.l;
        for (let i = 0; i < probs.length; i++) {
          const bw = probs[i] * lw;
          ctx.fillStyle = colors[i];
          ctx.fillRect(bx, barY, bw, 18);
          if (bw > 34) {
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "10px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.fillText(`a${i + 1}:${(probs[i] * 100).toFixed(0)}%`, bx + bw / 2, barY + 12.5);
          }
          bx += bw;
        }
        ctx.strokeStyle = cols.axis;
        ctx.lineWidth = 1;
        ctx.strokeRect(padL.l, barY, lw, 18);

        // Right half: World-model compounding error O(H^2 * eps)
        const padR = { l: 404, r: 22, t: 36, b: 48 };
        const rw = w - padR.l - padR.r;
        const rh = h - padR.t - padR.b;
        ctx.strokeStyle = cols.grid;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const gy = padR.t + (rh * i) / 4;
          ctx.beginPath();
          ctx.moveTo(padR.l, gy);
          ctx.lineTo(w - padR.r, gy);
          ctx.stroke();
        }
        ctx.strokeStyle = cols.axis;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(padR.l, padR.t);
        ctx.lineTo(padR.l, padR.t + rh);
        ctx.lineTo(w - padR.r, padR.t + rh);
        ctx.stroke();

        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("2. Model-Based Rollout Bias (γ=0.95)", padR.l, 22);

        const errFn = (hh, ee) => (ee * gamma * hh * hh) / (1 - gamma);
        const yCap = Math.max(100, errFn(25, eps) * 1.08);
        const rx = (hh) => padR.l + ((hh - 1) / 24) * rw;
        const ry = (ev) => padR.t + rh - (Math.min(ev, yCap) / yCap) * rh;

        // Exact sandbox line
        ctx.strokeStyle = cols.green;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(padR.l, ry(0));
        ctx.lineTo(w - padR.r, ry(0));
        ctx.stroke();

        // Compounding error curve
        ctx.strokeStyle = cols.blue;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        for (let hh = 1; hh <= 25; hh++) {
          const val = errFn(hh, eps);
          if (hh === 1) ctx.moveTo(rx(hh), ry(val));
          else ctx.lineTo(rx(hh), ry(val));
        }
        ctx.stroke();

        const curErr = errFn(horizon, eps);
        ctx.strokeStyle = cols.orange;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(rx(horizon), padR.t);
        ctx.lineTo(rx(horizon), padR.t + rh);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = cols.blue;
        ctx.beginPath();
        ctx.arc(rx(horizon), ry(curErr), 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`Rollout horizon H (cur=${horizon})`, padR.l + rw / 2, padR.t + rh + 20);
        ctx.textAlign = "left";
        ctx.fillStyle = cols.green;
        ctx.fillText("Exact sandbox (ε=0)", padR.l + 8, ry(0) - 6);
        ctx.fillStyle = cols.blue;
        ctx.fillText(`H=${horizon}: ${curErr.toFixed(1)}`, padR.l + 8, padR.t + 16);

        setMetrics(metrics, [
          { k: "Std Q Max Bias", v: `+${curBias.stdBias.toFixed(3)}`, cls: curBias.stdBias > 1 ? "bad" : "warn" },
          { k: "Double Q Bias", v: curBias.dblBias.toFixed(3), cls: "good" },
          { k: "SAC Entropy H(π)", v: `${ent.toFixed(3)} nats`, cls: "good" },
          { k: "Horizon Error Bound", v: curErr.toFixed(2), cls: curErr > 80 ? "bad" : curErr > 25 ? "warn" : "good" },
        ]);
      }

      addSlider(controls, { label: "Actions M", min: 2, max: 32, step: 2, value: numActions, onChange: (v) => { numActions = v; render(); } });
      addSlider(controls, { label: "Value noise σ", min: 0.1, max: 2.0, step: 0.1, value: sigma, fmt: (v) => v.toFixed(1), onChange: (v) => { sigma = v; render(); } });
      addSlider(controls, { label: "SAC temperature α", min: 0.05, max: 1.5, step: 0.05, value: alpha, fmt: (v) => v.toFixed(2), onChange: (v) => { alpha = v; render(); } });
      addSlider(controls, { label: "World horizon H", min: 2, max: 25, step: 1, value: horizon, onChange: (v) => { horizon = v; render(); } });
      addSlider(controls, { label: "1-step error ε", min: 0.005, max: 0.08, step: 0.005, value: eps, fmt: (v) => v.toFixed(3), onChange: (v) => { eps = v; render(); } });
      render();
    },
  });

  // 34. GRPO Group Contrast, Verifier Drift & Sandbox Pool (Notes 263 / 264)
  register({
    id: "rl-env-verifier-curriculum",
    track: "Track 4",
    lesson: "263",
    noteHref:
      "../../69%20-%20RL%20Environments%20and%20Agentic%20Post-Training/263%20-%20Verifiable%20Reward%20Design%20Oracles%20Simulation%20Graders%20and%20Anti-Hacking%20Threat%20Models.md",
    title: "GRPO Group Contrast, Verifier Drift & Sandbox Pool",
    desc: "Phân tích xác suất nhóm GRPO có tín hiệu tương phản (1 − p^G − (1−p)^G), độ tinh khiết phần thưởng khi judge có tỷ lệ dương tính giả η, và kích thước cụm sandbox theo định luật Little (L = λW).",
    assumption:
      "Synthetic worked-theory: giả định các rollout trong nhóm độc lập cùng xác suất đúng p; độ tinh khiết tín hiệu TP/(TP+FP) với TP=p, FP=(1−p)η; dự phòng burst p99 minh họa ở mức 2.5× trung bình.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      let passRate = 0.35;
      let groupSize = 8;
      let judgeFp = 0.12;
      let lam = 12;
      let dur = 30;

      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg;
        ctx.fillRect(0, 0, w, h);

        // Left half: GRPO informative group contrast curve
        const midX = 392;
        const padL = { l: 52, r: 18, t: 38, b: 48 };
        drawAxes(ctx, { l: padL.l, r: w - midX + padL.r, t: padL.t, b: padL.b }, w, h, `1. GRPO Contrast (G=${groupSize}) vs Pass Rate p`, "Task pass rate p", "Prob (%)", cols);

        const lw = midX - padL.l - padL.r;
        const lh = h - padL.t - padL.b;
        const px = (p) => padL.l + p * lw;
        const py = (pct) => padL.t + lh - (pct / 100) * lh;

        const contrastFn = (p, g) => (1 - Math.pow(p, g) - Math.pow(1 - p, g)) * 100;
        const purityFn = (p, eta) => {
          const tp = p;
          const fp = (1 - p) * eta;
          return tp + fp > 0 ? tp / (tp + fp) : 1;
        };

        // Raw contrast curve
        ctx.beginPath();
        ctx.strokeStyle = cols.blue;
        ctx.lineWidth = 2.3;
        for (let i = 0; i <= 100; i++) {
          const p = i / 100;
          const v = contrastFn(p, groupSize);
          if (i === 0) ctx.moveTo(px(p), py(v));
          else ctx.lineTo(px(p), py(v));
        }
        ctx.stroke();

        // Effective clean signal after judge FP dilution
        ctx.beginPath();
        ctx.strokeStyle = cols.green;
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 2.0;
        for (let i = 0; i <= 100; i++) {
          const p = i / 100;
          const v = contrastFn(p, groupSize) * purityFn(p, judgeFp);
          if (i === 0) ctx.moveTo(px(p), py(v));
          else ctx.lineTo(px(p), py(v));
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Active pass rate marker
        const curContrast = contrastFn(passRate, groupSize);
        const curPurity = purityFn(passRate, judgeFp);
        const waste = 100 - curContrast;

        ctx.strokeStyle = cols.orange;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(px(passRate), padL.t);
        ctx.lineTo(px(passRate), padL.t + lh);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = cols.blue;
        ctx.beginPath();
        ctx.arc(px(passRate), py(curContrast), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cols.green;
        ctx.beginPath();
        ctx.arc(px(passRate), py(curContrast * curPurity), 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Axis ticks (0/50/100% and 0.0/0.5/1.0)
        ctx.fillStyle = cols.muted;
        ctx.font = "10px ui-monospace, monospace";
        ctx.textAlign = "right";
        for (const pct of [0, 50, 100]) {
          ctx.fillText(`${pct}%`, padL.l - 6, py(pct) + 3.5);
        }
        ctx.textAlign = "center";
        for (const pTick of [0, 0.25, 0.5, 0.75, 1]) {
          ctx.fillText(pTick.toFixed(2).replace(/\.00$/, ".0"), px(pTick), padL.t + lh + 15);
        }

        // Legend cleanly positioned inside arch base where curves do not cross
        ctx.textAlign = "center";
        ctx.font = "10px ui-monospace, monospace";
        ctx.fillStyle = cols.blue;
        ctx.fillText("— Raw contrast", padL.l + lw * 0.5, padL.t + lh - 26);
        ctx.fillStyle = cols.green;
        ctx.fillText("-- Clean signal (×purity)", padL.l + lw * 0.5, padL.t + lh - 11);

        // Right half: Little's Law sandbox pool bars
        const rLeft = 420;
        const rWidth = w - rLeft - 24;
        ctx.fillStyle = cols.bg;
        ctx.fillRect(402, 0, w - 402, h);

        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("2. Sandbox Pool (Little's Law)", rLeft, 22);
        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.fillText(`λ = ${lam} ep/s · W = ${dur} s`, rLeft, 40);

        const activeAvg = lam * dur;
        const activeBurst = Math.round(activeAvg * 2.5);
        const capMax = Math.max(activeBurst * 1.15, 100);

        const bars = [
          { lbl: "Mean active (L = λW)", val: activeAvg, color: cols.blue },
          { lbl: "p99 burst (2.5× L)", val: activeBurst, color: cols.red },
          { lbl: "Min warm standby (+20%)", val: Math.round(activeAvg * 1.2), color: cols.green },
        ];
        let by = 78;
        for (const b of bars) {
          ctx.fillStyle = cols.text;
          ctx.font = "11px ui-sans-serif, system-ui, sans-serif";
          ctx.fillText(b.lbl, rLeft, by);
          const bw = Math.max(4, (b.val / capMax) * (rWidth - 10));
          ctx.fillStyle = b.color;
          ctx.fillRect(rLeft, by + 8, bw, 24);
          ctx.fillStyle = cols.text;
          ctx.font = "bold 11.5px ui-monospace, monospace";
          ctx.fillText(`${b.val.toLocaleString()} containers`, rLeft, by + 48);
          by += 74;
        }

        setMetrics(metrics, [
          { k: "Informative Groups", v: `${curContrast.toFixed(2)}%`, cls: curContrast >= 70 ? "good" : curContrast >= 40 ? "warn" : "bad" },
          { k: "Dead Rollout Waste", v: `${waste.toFixed(2)}%`, cls: waste > 50 ? "bad" : waste > 25 ? "warn" : "good" },
          { k: "Judge Signal Purity", v: `${(curPurity * 100).toFixed(2)}%`, cls: curPurity >= 0.9 ? "good" : curPurity >= 0.75 ? "warn" : "bad" },
          { k: "Sandbox Pool (L=λW)", v: `${activeAvg.toLocaleString()} avg`, cls: "good" },
        ]);
      }

      addSlider(controls, { label: "Task pass rate p", min: 0.02, max: 0.98, step: 0.02, value: passRate, fmt: (v) => v.toFixed(2), onChange: (v) => { passRate = v; render(); } });
      addSlider(controls, { label: "Group size G", min: 2, max: 16, step: 1, value: groupSize, onChange: (v) => { groupSize = v; render(); } });
      addSlider(controls, { label: "Judge FP rate η", min: 0.0, max: 0.4, step: 0.02, value: judgeFp, fmt: (v) => v.toFixed(2), onChange: (v) => { judgeFp = v; render(); } });
      addSlider(controls, { label: "Rollout rate λ (ep/s)", min: 1, max: 40, step: 1, value: lam, onChange: (v) => { lam = v; render(); } });
      addSlider(controls, { label: "Mean duration W (s)", min: 5, max: 120, step: 5, value: dur, fmt: (v) => `${v}s`, onChange: (v) => { dur = v; render(); } });
      render();
    },
  });
})();
