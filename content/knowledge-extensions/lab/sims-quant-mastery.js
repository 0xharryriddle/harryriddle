/* Track 2 Extension Simulations: Quant Mastery — SVI/Greeks & DSR/Kelly (Notes 273, 274). */
(function () {
  const { register, mulberry32, gauss, normCdf, themeColors, makeCanvas, addSlider, setMetrics } =
    window.HLE;

  function normPdf(z) {
    return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  }

  function bsmGreeks(S, K, T, r, sigma) {
    const sig = Math.max(0.01, sigma);
    const tau = Math.max(1e-6, T);
    const sqrtT = Math.sqrt(tau);
    const d1 = (Math.log(S / K) + (r + 0.5 * sig * sig) * tau) / (sig * sqrtT);
    const d2 = d1 - sig * sqrtT;
    const pdf = normPdf(d1);
    const call = S * normCdf(d1) - K * Math.exp(-r * tau) * normCdf(d2);
    const delta = normCdf(d1);
    const gamma = pdf / (S * sig * sqrtT);
    const vega = S * pdf * sqrtT; // per 1.00 vol (divide by 100 for 1 vol pt)
    const vanna = -pdf * (d2 / sig); // dDelta / dSigma
    return { call, delta, gamma, vega, vanna, d1, d2 };
  }

  function rawSviTotalVar(k, a, b, rho, m, sigSvi) {
    return a + b * (rho * (k - m) + Math.sqrt((k - m) * (k - m) + sigSvi * sigSvi));
  }

  function invNormCdf(p) {
    const a = [
      -39.69683028665376, 220.9460984245205, -275.9285104469687,
      138.357751867269, -30.66479806614716, 2.506628277459239,
    ];
    const b = [
      -54.47609879822406, 161.5858368580409, -155.6989798598866,
      66.80131188771972, -13.28068155288572,
    ];
    const c = [
      -0.007784894002430293, -0.3223964580411365, -2.400758277161838,
      -2.549732539343734, 4.374664141464968, 2.938163982698783,
    ];
    const d = [
      0.007784695709041462, 0.3224671290700398,
      2.445134137142996, 3.754408661907416,
    ];
    const pl = 0.02425;
    const ph = 1 - pl;
    if (p < pl) {
      const q = Math.sqrt(-2 * Math.log(p));
      return (
        (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
      );
    }
    if (p <= ph) {
      const q = p - 0.5;
      const r = q * q;
      return (
        ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
      );
    }
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return (
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }

  function computeDsr(srAnn, nTrials, tObs, g3, g4, srStdAnn) {
    const scale = Math.sqrt(252);
    const srD = srAnn / scale;
    const sigD = srStdAnn / scale;
    const euler = 0.5772156649015329;
    let sr0D = 0;
    if (nTrials > 1) {
      sr0D =
        sigD *
        ((1 - euler) * invNormCdf(1 - 1 / nTrials) +
          euler * invNormCdf(1 - 1 / (nTrials * Math.E)));
    }
    const denom = Math.sqrt(Math.max(1e-12, 1 - g3 * srD + ((g4 - 1) / 4) * srD * srD));
    const z = ((srD - sr0D) * Math.sqrt(Math.max(1, tObs - 1))) / denom;
    return { dsr: normCdf(z), sr0Ann: sr0D * scale, denom };
  }

  // 35. SVI Volatility Smile, Greeks & Gamma Scalping (Note 273)
  register({
    id: "quant-vol-surface-hedging",
    track: "Track 2",
    lesson: "273",
    noteHref:
      "../../35%20-%20Quantitative%20Finance%20and%20Trading%20Mastery/273%20-%20Options%20Volatility%20Surfaces%20Greeks%20and%20Dynamic%20Hedging.md",
    title: "SVI Volatility Smile, Greeks & Gamma Scalping",
    desc: "Khảo sát đường cong biến động hàm ý Raw SVI (skew ρ, kiểm tra butterfly q(K) > 0), các chỉ số Greeks bậc 1–2 (Delta, Gamma, Vega, Vanna) và PnL phòng hộ delta rời rạc so với carry lý thuyết ½ΓS²(σ_real² − σ_imp²)T.",
    assumption:
      "Synthetic worked-theory: mặt cong SVI đơn kỳ hạn với r = 0 để tách bạch PnL gamma–theta; đường giá GBM tất định theo PRNG cố định (không phí giao dịch, không phải dữ liệu thị trường).",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 330);
      let S = 100;
      let K = 100;
      let T = 0.25;
      let sigAtm = 0.22;
      let rho = -0.65;
      let sigReal = 0.28;
      let nSteps = 63;
      const r = 0;

      function sviParams() {
        const sigSvi = 0.18;
        const m = 0.02;
        // Scale slope b with atm variance so ATM level tracks sigAtm cleanly
        const wAtmTarget = sigAtm * sigAtm * T;
        const b = Math.min(0.42 * T * 4, Math.max(0.015 * T, wAtmTarget * 2.1));
        const a = Math.max(1e-5, wAtmTarget - b * (rho * (-m) + Math.sqrt(m * m + sigSvi * sigSvi)));
        return { a, b, rho, m, sigSvi };
      }

      function sviIv(strike, params) {
        const F = S * Math.exp(r * T);
        const k = Math.log(Math.max(1, strike) / F);
        const wTot = Math.max(1e-6, rawSviTotalVar(k, params.a, params.b, params.rho, params.m, params.sigSvi));
        return Math.sqrt(wTot / T);
      }

      function minButterflyDensity(params) {
        const dK = 0.5;
        let minQ = Infinity;
        for (let kStrike = 70; kStrike <= 130; kStrike += 1.5) {
          const cp = bsmGreeks(S, kStrike + dK, T, r, sviIv(kStrike + dK, params)).call;
          const cm = bsmGreeks(S, kStrike, T, r, sviIv(kStrike, params)).call;
          const cn = bsmGreeks(S, kStrike - dK, T, r, sviIv(kStrike - dK, params)).call;
          const q = (Math.exp(r * T) * (cp - 2 * cm + cn)) / (dK * dK);
          if (q < minQ) minQ = q;
        }
        return minQ;
      }

      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg;
        ctx.fillRect(0, 0, w, h);

        const params = sviParams();
        const ivK = sviIv(K, params);
        const gK = bsmGreeks(S, K, T, r, ivK);
        const minQ = minButterflyDensity(params);

        // Left panel: SVI Smile across K in [75, 125]
        const midX = 360;
        const padL = { l: 48, r: 16, t: 38, b: 56 };
        const lw = midX - padL.l - padL.r;
        const lh = h - padL.t - padL.b;

        const ks = [];
        const ivs = [];
        let minIv = Infinity;
        let maxIv = -Infinity;
        for (let strike = 75; strike <= 125; strike += 1) {
          const iv = sviIv(strike, params) * 100;
          ks.push(strike);
          ivs.push(iv);
          if (iv < minIv) minIv = iv;
          if (iv > maxIv) maxIv = iv;
        }
        const yMin = Math.max(0, Math.floor((Math.min(minIv, sigAtm * 100) - 3) / 2) * 2);
        const yMax = Math.ceil((Math.max(maxIv, sigAtm * 100) + 4) / 2) * 2;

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

        const lx = (strike) => padL.l + ((strike - 75) / 50) * lw;
        const ly = (ivPct) => padL.t + lh - ((ivPct - yMin) / Math.max(1, yMax - yMin)) * lh;

        // Flat BSM baseline
        ctx.strokeStyle = cols.muted;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padL.l, ly(sigAtm * 100));
        ctx.lineTo(midX - padL.r, ly(sigAtm * 100));
        ctx.stroke();
        ctx.setLineDash([]);

        // SVI curve
        ctx.strokeStyle = cols.blue;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ks.forEach((strike, idx) => {
          const px = lx(strike);
          const py = ly(ivs[idx]);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Active strike marker
        const kx = Math.max(padL.l, Math.min(midX - padL.r, lx(K)));
        const ky = ly(ivK * 100);
        ctx.strokeStyle = cols.orange;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(kx, padL.t);
        ctx.lineTo(kx, padL.t + lh);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = cols.orange;
        ctx.beginPath();
        ctx.arc(kx, ky, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Ticks & labels left
        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("1. SVI Implied Volatility Smile", padL.l, 22);
        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "right";
        for (let i = 0; i <= 4; i++) {
          const val = yMin + ((yMax - yMin) * (4 - i)) / 4;
          ctx.fillText(`${val.toFixed(0)}%`, padL.l - 6, padL.t + (lh * i) / 4 + 3.5);
        }
        ctx.textAlign = "center";
        for (const tick of [75, 90, 100, 110, 125]) {
          ctx.fillText(String(tick), lx(tick), padL.t + lh + 15);
        }
        ctx.font = "10.5px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("Strike K (dashed = flat ATM σ₀)", padL.l + lw / 2, h - 22);

        // Legend left
        ctx.textAlign = "left";
        ctx.fillStyle = cols.blue;
        ctx.fillText("— SVI smile", padL.l + 4, h - 7);
        ctx.fillStyle = cols.orange;
        ctx.fillText(`● K=${K} (${(ivK * 100).toFixed(1)}%)`, padL.l + 92, h - 7);

        // Right panel: Simulated discrete delta-hedged long-call PnL path
        const padR = { l: midX + 46, r: 18, t: 38, b: 56 };
        const rw = w - padR.l - padR.r;
        const rh = h - padR.t - padR.b;
        const dt = T / nSteps;
        const rng = mulberry32(273010 + nSteps * 13);
        const pathPnl = [0];
        const theoryPnl = [0];
        let sCur = S;
        let dCur = gK.delta;
        let cash = -gK.call + dCur * sCur;
        const c0Theory = 0.5 * gK.gamma * S * S * (sigReal * sigReal - ivK * ivK);

        for (let step = 1; step <= nSteps; step++) {
          const z = gauss(rng);
          const sNext = sCur * Math.exp(-0.5 * sigReal * sigReal * dt + sigReal * Math.sqrt(dt) * z);
          const tau = T - step * dt;
          const mktNext = tau > 1e-6 ? bsmGreeks(sNext, K, tau, r, ivK) : { call: Math.max(sNext - K, 0), delta: 0 };
          // Mark-to-market hedged PnL before rebalance, then rebalance short-stock hedge
          const mtm = mktNext.call - dCur * sNext + cash;
          pathPnl.push(mtm);
          theoryPnl.push(c0Theory * step * dt);
          if (tau > 1e-6) {
            cash += (mktNext.delta - dCur) * sNext;
            dCur = mktNext.delta;
          }
          sCur = sNext;
        }

        const allY = [...pathPnl, ...theoryPnl, 0];
        const pMin = Math.min(...allY);
        const pMax = Math.max(...allY);
        const span = Math.max(0.8, pMax - pMin);
        const pyMin = pMin - 0.14 * span;
        const pyMax = pMax + 0.16 * span;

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

        const rx = (i) => padR.l + (i / nSteps) * rw;
        const ry = (v) => padR.t + rh - ((v - pyMin) / (pyMax - pyMin)) * rh;

        // Zero line
        ctx.strokeStyle = cols.muted;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padR.l, ry(0));
        ctx.lineTo(w - padR.r, ry(0));
        ctx.stroke();
        ctx.setLineDash([]);

        // Theoretical gamma-theta carry
        ctx.strokeStyle = cols.green;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        theoryPnl.forEach((v, i) => {
          if (i === 0) ctx.moveTo(rx(i), ry(v));
          else ctx.lineTo(rx(i), ry(v));
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // Discrete hedged PnL path
        ctx.strokeStyle = cols.red;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        pathPnl.forEach((v, i) => {
          if (i === 0) ctx.moveTo(rx(i), ry(v));
          else ctx.lineTo(rx(i), ry(v));
        });
        ctx.stroke();

        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("2. Delta-Hedged Call PnL Path", padR.l, 22);
        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "right";
        for (let i = 0; i <= 4; i++) {
          const val = pyMin + ((pyMax - pyMin) * (4 - i)) / 4;
          ctx.fillText(val.toFixed(1), padR.l - 6, padR.t + (rh * i) / 4 + 3.5);
        }
        ctx.textAlign = "center";
        for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
          ctx.fillText(String(Math.round(frac * nSteps)), rx(frac * nSteps), padR.t + rh + 15);
        }
        ctx.font = "10.5px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("Rehedge step (0 → N)", padR.l + rw / 2, h - 22);
        ctx.textAlign = "left";
        ctx.fillStyle = cols.red;
        ctx.fillText("— Simulated hedged", padR.l + 4, h - 7);
        ctx.fillStyle = cols.green;
        ctx.fillText("-- ½ΓS²(σ_r²−σ_i²)t", padR.l + 132, h - 7);

        const finalTheory = theoryPnl[theoryPnl.length - 1];
        const finalSim = pathPnl[pathPnl.length - 1];
        setMetrics(metrics, [
          { k: "SVI Implied Vol", v: `${(ivK * 100).toFixed(2)}%` },
          { k: "BSM Call / Delta", v: `${gK.call.toFixed(2)} / ${gK.delta.toFixed(3)}` },
          { k: "Gamma / Vega(1%)", v: `${gK.gamma.toFixed(4)} / ${(gK.vega / 100).toFixed(3)}` },
          { k: "Vanna (∂Δ/∂σ)", v: gK.vanna.toFixed(3) },
          {
            k: "Theory γ–θ Carry",
            v: `${finalTheory >= 0 ? "+" : ""}${finalTheory.toFixed(2)}`,
            cls: finalTheory >= 0 ? "ok" : "bad",
          },
          {
            k: "Sim Hedged PnL",
            v: `${finalSim >= 0 ? "+" : ""}${finalSim.toFixed(2)}`,
            cls: finalSim >= 0 ? "ok" : "bad",
          },
          {
            k: "Butterfly q(K) > 0",
            v: minQ > 0 ? `PASS (${minQ.toFixed(5)})` : `ARB (${minQ.toFixed(5)})`,
            cls: minQ > 0 ? "ok" : "bad",
          },
        ]);
      }

      addSlider(controls, { label: "Spot S", min: 80, max: 120, step: 1, value: S, fmt: (v) => `$${v}`, onChange: (v) => { S = v; render(); } });
      addSlider(controls, { label: "Strike K", min: 80, max: 120, step: 1, value: K, fmt: (v) => `$${v}`, onChange: (v) => { K = v; render(); } });
      addSlider(controls, { label: "Maturity T (yr)", min: 0.05, max: 1.5, step: 0.05, value: T, fmt: (v) => `${v.toFixed(2)}y`, onChange: (v) => { T = v; render(); } });
      addSlider(controls, { label: "ATM Vol σ₀", min: 0.1, max: 0.6, step: 0.01, value: sigAtm, fmt: (v) => `${(v * 100).toFixed(0)}%`, onChange: (v) => { sigAtm = v; render(); } });
      addSlider(controls, { label: "SVI Skew ρ", min: -0.85, max: 0.3, step: 0.05, value: rho, fmt: (v) => v.toFixed(2), onChange: (v) => { rho = v; render(); } });
      addSlider(controls, { label: "Realized Vol σ_r", min: 0.1, max: 0.6, step: 0.01, value: sigReal, fmt: (v) => `${(v * 100).toFixed(0)}%`, onChange: (v) => { sigReal = v; render(); } });
      addSlider(controls, { label: "Rehedge Steps N", min: 10, max: 252, step: 1, value: nSteps, fmt: (v) => `${v}`, onChange: (v) => { nSteps = v; render(); } });
      render();
      return () => {};
    },
  });

  // 36. Fundamental Law, Deflated Sharpe (DSR) & Binary Kelly (Note 274)
  register({
    id: "quant-factor-dsr-kelly",
    track: "Track 2",
    lesson: "274",
    noteHref:
      "../../35%20-%20Quantitative%20Finance%20and%20Trading%20Mastery/274%20-%20Point-in-Time%20Data%20Filings%20Backtest%20Falsification%20and%20Live%20Deployment.md",
    title: "Fundamental Law, Deflated Sharpe (DSR) & Binary Kelly",
    desc: "Kiểm định sự suy giảm Deflated Sharpe Ratio (DSR) khi thử nghiệm nhiều chiến lược (N trials), quy đổi IR qua định luật Grinold–Kahn, và xác định kích thước cược Binary Kelly tối ưu (full vs half-Kelly) trên thị trường dự đoán.",
    assumption:
      "Synthetic worked-theory: giả định chuỗi lợi suất ngày γ₃ = −0.3, γ₄ = 4.5, độ lệch chuẩn Sharpe giữa các trials σ_SR = 0.50/năm; thị trường nhị phân có p_mkt = 0.50 và edge là (p_true − p_mkt).",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 330);
      let ic = 0.05;
      let br = 120;
      let tc = 0.65;
      let srObs = 1.5;
      let nTrials = 40;
      let years = 5;
      let edge = 0.08;
      const g3 = -0.3;
      const g4 = 4.5;
      const srTrialStd = 0.5;
      const pMkt = 0.5;

      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg;
        ctx.fillRect(0, 0, w, h);

        const tObs = Math.max(252, Math.round(years * 252));
        const activeIr = tc * ic * Math.sqrt(br);
        const curDsr = computeDsr(srObs, nTrials, tObs, g3, g4, srTrialStd);
        const z95 = 1.6448536269514722;
        const srObsD = srObs / Math.sqrt(252);
        const minTrlDays =
          1 +
          (1 - g3 * srObsD + ((g4 - 1) / 4) * srObsD * srObsD) *
            Math.pow(z95 / Math.max(1e-6, srObsD), 2);
        const minTrlYears = minTrlDays / 252;

        // Left panel: DSR vs log10(N) for N = 1..500
        const midX = 360;
        const padL = { l: 46, r: 16, t: 38, b: 56 };
        const lw = midX - padL.l - padL.r;
        const lh = h - padL.t - padL.b;
        const maxLogN = Math.log10(500);
        const lx = (n) => padL.l + (Math.log10(Math.max(1, n)) / maxLogN) * lw;
        const ly = (val) => padL.t + lh - val * lh;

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

        // 0.95 gate line
        ctx.strokeStyle = cols.green;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(padL.l, ly(0.95));
        ctx.lineTo(midX - padL.r, ly(0.95));
        ctx.stroke();
        ctx.setLineDash([]);

        // DSR curve
        ctx.strokeStyle = cols.blue;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const n = Math.pow(10, (i / 140) * maxLogN);
          const v = computeDsr(srObs, n, tObs, g3, g4, srTrialStd).dsr;
          if (i === 0) ctx.moveTo(lx(n), ly(v));
          else ctx.lineTo(lx(n), ly(v));
        }
        ctx.stroke();

        // Current N point
        const px = lx(nTrials);
        const py = ly(curDsr.dsr);
        ctx.fillStyle = curDsr.dsr >= 0.95 ? cols.green : cols.red;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("1. Deflated Sharpe Ratio vs Trials", padL.l, 22);
        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "right";
        for (const t of [0, 0.25, 0.5, 0.75, 1.0]) {
          ctx.fillText(`${Math.round(t * 100)}%`, padL.l - 6, ly(t) + 3.5);
        }
        ctx.textAlign = "center";
        for (const nt of [1, 5, 20, 100, 500]) {
          ctx.fillText(String(nt), lx(nt), padL.t + lh + 15);
        }
        ctx.font = "10.5px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("Trials tested N (log scale)", padL.l + lw / 2, h - 22);
        ctx.textAlign = "left";
        ctx.fillStyle = cols.green;
        ctx.fillText("-- 95% gate", padL.l + 4, h - 7);
        ctx.fillStyle = curDsr.dsr >= 0.95 ? cols.green : cols.red;
        ctx.fillText(`● N=${nTrials}: ${(curDsr.dsr * 100).toFixed(1)}%`, padL.l + 96, h - 7);

        // Right panel: Exact binary log-growth g(f) for pMkt = 0.50, pTrue = 0.50 + edge
        const pTrue = Math.min(0.95, pMkt + edge);
        const fStar = Math.max(0.01, (pTrue - pMkt) / (1 - pMkt));
        const fHalf = 0.5 * fStar;
        const fMaxPlot = Math.min(0.95, Math.max(0.32, 2.35 * fStar));
        const winMult = (1 - pMkt) / pMkt;

        function binGrowth(f) {
          if (f >= 0.999) return -1;
          return pTrue * Math.log(1 + f * winMult) + (1 - pTrue) * Math.log(1 - f);
        }

        const gStar = binGrowth(fStar);
        const gHalf = binGrowth(fHalf);
        const gVals = [];
        const fGrid = [];
        let gMin = 0;
        let gMax = Math.max(0.005, gStar);
        for (let i = 0; i <= 140; i++) {
          const f = (i / 140) * fMaxPlot;
          const gv = binGrowth(f);
          fGrid.push(f);
          gVals.push(gv);
          if (gv < gMin) gMin = gv;
          if (gv > gMax) gMax = gv;
        }
        const gSpan = Math.max(0.004, gMax - gMin);
        const gyMin = gMin - 0.14 * gSpan;
        const gyMax = gMax + 0.2 * gSpan;

        const padR = { l: midX + 52, r: 18, t: 38, b: 56 };
        const rw = w - padR.l - padR.r;
        const rh = h - padR.t - padR.b;
        const rx = (f) => padR.l + (f / fMaxPlot) * rw;
        const ry = (gv) => padR.t + rh - ((gv - gyMin) / (gyMax - gyMin)) * rh;

        ctx.strokeStyle = cols.grid;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
          const gy = padR.t + (rh * i) / 4;
          ctx.beginPath();
          ctx.moveTo(padR.l, gy);
          ctx.lineTo(w - padR.r, gy);
          ctx.stroke();
        }

        // Shade overbetting region f > fStar
        const overStart = Math.min(fMaxPlot, fStar);
        ctx.fillStyle = "rgba(197, 49, 55, 0.09)";
        ctx.fillRect(rx(overStart), padR.t, Math.max(0, rx(fMaxPlot) - rx(overStart)), rh);

        ctx.strokeStyle = cols.axis;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(padR.l, padR.t);
        ctx.lineTo(padR.l, padR.t + rh);
        ctx.lineTo(w - padR.r, padR.t + rh);
        ctx.stroke();

        // Zero growth line
        ctx.strokeStyle = cols.muted;
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padR.l, ry(0));
        ctx.lineTo(w - padR.r, ry(0));
        ctx.stroke();
        ctx.setLineDash([]);

        // Log-growth curve
        ctx.strokeStyle = cols.purple;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        fGrid.forEach((f, i) => {
          if (i === 0) ctx.moveTo(rx(f), ry(gVals[i]));
          else ctx.lineTo(rx(f), ry(gVals[i]));
        });
        ctx.stroke();

        // Half-Kelly & Full-Kelly dots
        ctx.fillStyle = cols.green;
        ctx.beginPath();
        ctx.arc(rx(fHalf), ry(gHalf), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cols.orange;
        ctx.beginPath();
        ctx.arc(rx(fStar), ry(gStar), 4.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = cols.text;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("2. Binary Kelly Log-Growth (p_mkt = 0.50)", padR.l, 22);
        ctx.fillStyle = cols.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "right";
        for (let i = 0; i <= 4; i++) {
          const val = (gyMin + ((gyMax - gyMin) * (4 - i)) / 4) * 100;
          ctx.fillText(`${val.toFixed(1)}%`, padR.l - 6, padR.t + (rh * i) / 4 + 3.5);
        }
        ctx.textAlign = "center";
        for (let i = 0; i <= 4; i++) {
          const fv = (fMaxPlot * i) / 4;
          ctx.fillText(`${Math.round(fv * 100)}%`, rx(fv), padR.t + rh + 15);
        }
        ctx.font = "10.5px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("Stake fraction f of bankroll", padR.l + rw / 2, h - 22);
        ctx.textAlign = "left";
        ctx.fillStyle = cols.green;
        ctx.fillText(`● Half ${(fHalf * 100).toFixed(0)}%`, padR.l + 4, h - 7);
        ctx.fillStyle = cols.orange;
        ctx.fillText(`● Full ${(fStar * 100).toFixed(0)}%`, padR.l + 94, h - 7);
        ctx.fillStyle = cols.red;
        ctx.fillText("■ Overbet", padR.l + 186, h - 7);

        const gatePass = curDsr.dsr >= 0.95;
        setMetrics(metrics, [
          { k: "Active IR (TC·IC·√BR)", v: activeIr.toFixed(3) },
          { k: "Expected Max SR₀(N)", v: curDsr.sr0Ann.toFixed(2) },
          {
            k: "Deflated Sharpe (DSR)",
            v: `${(curDsr.dsr * 100).toFixed(1)}%`,
            cls: gatePass ? "ok" : "bad",
          },
          {
            k: "MinTRL (Years, 95%)",
            v: `${minTrlYears.toFixed(2)}y`,
            cls: years >= minTrlYears ? "ok" : "bad",
          },
          { k: "Binary Kelly (Full / Half)", v: `${(fStar * 100).toFixed(1)}% / ${(fHalf * 100).toFixed(1)}%` },
          { k: "Audit Gate (DSR ≥ 95%)", v: gatePass ? "PASS" : "DROP / RE-TEST", cls: gatePass ? "ok" : "bad" },
        ]);
      }

      addSlider(controls, { label: "Signal IC", min: 0.01, max: 0.12, step: 0.01, value: ic, fmt: (v) => v.toFixed(2), onChange: (v) => { ic = v; render(); } });
      addSlider(controls, { label: "Breadth BR (bets/yr)", min: 10, max: 400, step: 10, value: br, fmt: (v) => `${v}`, onChange: (v) => { br = v; render(); } });
      addSlider(controls, { label: "Transfer Coeff TC", min: 0.3, max: 1.0, step: 0.05, value: tc, fmt: (v) => v.toFixed(2), onChange: (v) => { tc = v; render(); } });
      addSlider(controls, { label: "Observed Annual SR", min: 0.5, max: 3.0, step: 0.1, value: srObs, fmt: (v) => v.toFixed(1), onChange: (v) => { srObs = v; render(); } });
      addSlider(controls, { label: "Trials Tested N", min: 1, max: 500, step: 1, value: nTrials, fmt: (v) => `${v}`, onChange: (v) => { nTrials = v; render(); } });
      addSlider(controls, { label: "Track Record (Yrs)", min: 1, max: 10, step: 1, value: years, fmt: (v) => `${v}y`, onChange: (v) => { years = v; render(); } });
      addSlider(controls, { label: "Binary Prob Edge", min: 0.01, max: 0.25, step: 0.01, value: edge, fmt: (v) => `+${(v * 100).toFixed(0)}%`, onChange: (v) => { edge = v; render(); } });
      render();
      return () => {};
    },
  });
})();
