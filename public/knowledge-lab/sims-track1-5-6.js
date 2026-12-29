/* Tracks 1, 5 & 6: Fintech/Markets/Rust, AI-Era Mastery & 5-Layer Learning OS — 5 Simulations */
(function () {
  const { register, themeColors, el, makeCanvas, drawAxes, addSlider, addSelect, addToggle, addButtons, setMetrics } = window.HLE;

  // 28. Order Book Imbalance & AMM Constant-Product Curve (Notes 118, 171, 172)
  register({
    id: "orderbook-amm",
    track: "Track 1",
    lesson: "118",
    noteHref: "/knowledge/118-capital-markets-and-hft-mechanics",
    title: "Order Book Microprice & AMM x·y=k",
    desc: "Điều chỉnh thanh khoản Bid/Ask để xem weighted midpoint dịch về phía mỏng hơn, và mô phỏng cú trượt giá (price impact) trên đường cong Uniswap v2 x·y = k.",
    assumption: "E1: Weighted midpoint chỉ là heuristic top-of-book, không đồng nhất mô hình conditional-expectation Stoikov. Spoofed wall có thể bóp méo chỉ báo I.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let bidQ = 300, askQ = 100, tradeX = 200;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const bidP = 100.00, askP = 100.02, mid = 100.01;
        const imb = (bidQ - askQ) / (bidQ + askQ);
        const wmid = (bidP * askQ + askP * bidQ) / (bidQ + askQ);
        // Left: LOB bars
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText("1. Top-of-Book Imbalance (Spread = 0.02)", 20, 28);
        ctx.fillStyle = cols.green; ctx.fillRect(20, 62, Math.min(280, bidQ * 0.55), 32);
        ctx.fillStyle = cols.red; ctx.fillRect(20, 108, Math.min(280, askQ * 0.55), 32);
        ctx.fillStyle = cols.text; ctx.font = "11.5px ui-monospace, monospace";
        ctx.fillText(`Bid 100.00 × ${bidQ}`, 28, 82);
        ctx.fillText(`Ask 100.02 × ${askQ}`, 28, 128);
        ctx.fillText(`Mid = ${mid.toFixed(4)} | W-Mid = ${wmid.toFixed(4)}`, 20, 178);
        ctx.fillText(`I = (Qb-Qa)/(Qb+Qa) = ${imb.toFixed(3)}`, 20, 200);

        // Right: AMM x*y=k (x0=1000, y0=1000)
        const k = 1e6, x1 = 1000 + tradeX, y1 = k / x1;
        const dy = 1000 - y1;
        const avgP = dy / tradeX;
        const impact = (1 - avgP) * 100;
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText("2. AMM Curve x·y = 10⁶ (x₀=y₀=1000)", 360, 28);
        const mx = (x) => 370 + ((x - 400) / 1600) * 320;
        const my = (y) => 260 - ((y - 400) / 1600) * 200;
        ctx.beginPath(); ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.4;
        for (let x = 520; x <= 1950; x += 20) {
          const px = mx(x), py = my(k / x);
          if (x === 520) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.beginPath(); ctx.arc(mx(1000), my(1000), 6, 0, Math.PI * 2); ctx.fillStyle = cols.green; ctx.fill();
        ctx.beginPath(); ctx.arc(mx(x1), my(y1), 6, 0, Math.PI * 2); ctx.fillStyle = cols.red; ctx.fill();
        ctx.fillStyle = cols.text; ctx.font = "11px ui-monospace, monospace";
        ctx.fillText(`Swap +${tradeX} X → -${dy.toFixed(1)} Y`, 370, 282);
        setMetrics(metrics, [
          { k: "Imbalance I", v: imb.toFixed(3), cls: imb > 0.3 ? "good" : imb < -0.3 ? "bad" : "" },
          { k: "Weighted Midpoint", v: wmid.toFixed(4) },
          { k: "AMM Output Δy", v: dy.toFixed(2) + " Y" },
          { k: "AMM Price Impact", v: impact.toFixed(2) + "%", cls: impact > 10 ? "bad" : "warn" },
        ]);
      }
      addSlider(controls, { label: "Best Bid size (Qb)", min: 50, max: 500, step: 10, value: bidQ, onChange: (v) => { bidQ = v; render(); } });
      addSlider(controls, { label: "Best Ask size (Qa)", min: 50, max: 500, step: 10, value: askQ, onChange: (v) => { askQ = v; render(); } });
      addSlider(controls, { label: "AMM Swap size Δx", min: 10, max: 800, step: 10, value: tradeX, onChange: (v) => { tradeX = v; render(); } });
      render();
    },
  });

  // 29. Double-Entry Ledger & Bond/Options Visual (Notes 111, 113, 164, 165)
  register({
    id: "ledger-finance",
    track: "Track 1",
    lesson: "113",
    noteHref: "/knowledge/113-ledger-design-and-invariants",
    title: "Double-Entry Ledger & Call Option Payoff",
    desc: "Kiểm chứng bất biến sổ kép (Σ Debits = Σ Credits) bằng đơn vị nguyên nhỏ nhất (minor units) và so sánh giá trị quyền chọn Call (BSM) vs intrinsic payoff.",
    assumption: "E3: Tuyệt đối cấm dùng float64 để lưu tiền tệ (0.1 + 0.2 != 0.3). Mọi bút toán phải ghi bằng integer minor units và kiểm soát tổng bằng 0.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      const { normCdf } = window.HLE;
      let cash = 100000, vol = 0.25, T = 0.5, spot = 105;
      let broken = false;
      function render() {
        const cols = themeColors();
        const pad = { l: 58, r: 24, t: 38, b: 42 };
        drawAxes(ctx, pad, w, h, `Call Option Value (K=100, σ=${(vol * 100).toFixed(0)}%, T=${T}y) — Ledger OK=${!broken}`, "Spot price S", "Value", cols);
        const mx = (s) => pad.l + ((s - 60) / 80) * (w - pad.l - pad.r);
        const my = (v) => pad.t + (1 - v / 48) * (h - pad.t - pad.b);
        const bsm = (s) => {
          const r = 0.04;
          const d1 = (Math.log(s / 100) + (r + 0.5 * vol * vol) * T) / (vol * Math.sqrt(T));
          const d2 = d1 - vol * Math.sqrt(T);
          return s * normCdf(d1) - 100 * Math.exp(-r * T) * normCdf(d2);
        };
        ctx.beginPath(); ctx.strokeStyle = cols.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.7;
        for (let s = 60; s <= 140; s += 2) { const v = Math.max(0, s - 100); if (s === 60) ctx.moveTo(mx(s), my(v)); else ctx.lineTo(mx(s), my(v)); }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.5;
        for (let s = 60; s <= 140; s += 2) { const v = bsm(s); if (s === 60) ctx.moveTo(mx(s), my(v)); else ctx.lineTo(mx(s), my(v)); }
        ctx.stroke();
        const curV = bsm(spot);
        ctx.beginPath(); ctx.arc(mx(spot), my(curV), 7, 0, Math.PI * 2); ctx.fillStyle = cols.green; ctx.fill();
        const debit = cash, credit = broken ? cash - 1 : cash;
        setMetrics(metrics, [
          { k: "Ledger Σ(Dr − Cr)", v: `${debit - credit} VND`, cls: debit === credit ? "good" : "bad" },
          { k: "Integer Minor Units", v: `${debit} / ${credit}` },
          { k: `BSM Call @S=${spot}`, v: curV.toFixed(2), cls: "good" },
          { k: "Intrinsic max(S-K,0)", v: Math.max(0, spot - 100).toFixed(2) },
        ]);
      }
      addSlider(controls, { label: "Spot Price S", min: 65, max: 135, value: spot, onChange: (v) => { spot = v; render(); } });
      addSlider(controls, { label: "Implied Vol σ (%)", min: 10, max: 60, value: Math.round(vol * 100), fmt: (v) => v + "%", onChange: (v) => { vol = v / 100; render(); } });
      addSlider(controls, { label: "Time to expiry T (y)", min: 0.05, max: 2.0, step: 0.05, value: T, fmt: (v) => v.toFixed(2), onChange: (v) => { T = v; render(); } });
      addToggle(controls, "Simulate unbalanced entry (-1 VND)", broken, (v) => { broken = v; render(); });
      render();
    },
  });

  // 30. Rust Ownership, Move & Borrow Checker Timeline (Notes 180-185)
  register({
    id: "rust-ownership",
    track: "Track 1",
    lesson: "180",
    noteHref: "/knowledge/180-rust-ownership-borrowing-and-lifetimes",
    title: "Rust Ownership & Borrow Checker Rules",
    desc: "Từng bước xem bộ nhớ Heap/Stack trong 3 kịch bản: Move ownership, nhiều tham chiếu đọc (&T), và xung đột aliasing (&T + &mut T) bị chặn ngay lúc biên dịch.",
    assumption: "E1: Seqlock không an toàn nếu payload non-atomic dù có fence; Rust Borrow Checker là rào cản biên dịch loại bỏ data race ở Safe Rust.",
    mount({ stage, controls, metrics }) {
      let mode = "conflict";
      const box = el("div");
      stage.appendChild(box);
      const scenarios = {
        move: {
          note: "Move: let b = a; chuyển quyền sở hữu con trỏ Heap sang `b`. `a` trở nên uninitialized ⇒ KHÔNG xảy ra double-free khi ra khỏi scope.",
          cls: "good",
          rows: [
            ["1", "let a = String::from(\"hi\");", "a owns Heap[hi]", "VALID"],
            ["2", "let b = a;", "b owns Heap[hi]; a moved", "VALID"],
            ["3", "println!(\"{a}\");", "Use after move!", "COMPILE ERROR (E0382)"],
          ],
        },
        shared: {
          note: "Aliasing-XOR-Mutability (Reads): Nhiều `&T` cùng lúc hoàn toàn an toàn vì không ai được sửa dữ liệu.",
          cls: "good",
          rows: [
            ["1", "let r1 = &data;", "1 shared reader", "VALID"],
            ["2", "let r2 = &data;", "2 shared readers", "VALID"],
            ["3", "println!(\"{r1} {r2}\");", "Both read immutable data", "VALID"],
          ],
        },
        conflict: {
          note: "Xung đột `&T` + `&mut T`: Giữ `r1` đọc cùng lúc gọi `push` (có thể reallocate Heap) sẽ tạo dangling pointer ⇒ Borrow Checker chặn đứng!",
          cls: "bad",
          rows: [
            ["1", "let r1 = &vec[0];", "r1 borrows immutably", "VALID"],
            ["2", "vec.push(99);", "Needs &mut vec while r1 alive!", "COMPILE ERROR (E0502)"],
            ["3", "println!(\"{r1}\");", "r1 could point to freed mem", "PREVENTED AT COMPILE"],
          ],
        },
      };
      function render() {
        const sc = scenarios[mode];
        box.innerHTML = "";
        box.appendChild(el("div", { class: "lab-note " + sc.cls, text: sc.note }));
        const tbl = el("table", { class: "trace-table", style: "margin-top:10px" }, [
          el("thead", {}, [el("tr", {}, [el("th", { text: "Line" }), el("th", { text: "Rust Statement" }), el("th", { text: "Ownership / Borrow State" }), el("th", { text: "rustc" })])]),
          el("tbody", {}, sc.rows.map((r) => el("tr", { class: r[3].includes("ERROR") ? "selected" : "" }, r.map((c) => el("td", { text: c }))))),
        ]);
        box.appendChild(tbl);
        setMetrics(metrics, [
          { k: "Scenario", v: mode.toUpperCase() },
          { k: "Aliasing-XOR-Mut", v: mode === "conflict" ? "VIOLATED" : "SATISFIED", cls: mode === "conflict" ? "bad" : "good" },
          { k: "Runtime GC Needed?", v: "No (RAII Drop)" },
          { k: "Data Race Possible?", v: "No (Safe Rust)", cls: "good" },
        ]);
      }
      addSelect(controls, "Borrow Scenario", [
        { value: "move", label: "Move Semantics (E0382)" },
        { value: "shared", label: "Multiple &T Readers" },
        { value: "conflict", label: "&T + &mut T Conflict (E0502)" },
      ], mode, (v) => { mode = v; render(); });
      render();
    },
  });

  // 31. USL Scalability, Queueing Knee & Agent pass^k (Notes 242, 243)
  register({
    id: "usl-queueing",
    track: "Track 5",
    lesson: "243",
    noteHref: "/knowledge/243-performance-physics-queueing-theory-and-mechanical-sympathy",
    title: "USL Scalability, M/G/1 Knee & pass^k",
    desc: "Khám phá ba định luật bất biến của hệ thống hiệu năng cao và AI Agent: thoái trào công suất USL khi coherency κ > 0, vách đá hàng đợi M/G/1 khi ρ → 100%, và suy giảm độ tin cậy pass^k.",
    assumption: "E2: Đừng nhầm pass@k (ít nhất 1 lần đúng) với pass^k (đúng liên tục mọi lần k) khi đánh giá agent dùng trong sản xuất.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let sigma = 0.05, kappa = 0.002, rhoPct = 80, passP = 0.8, trialsK = 5;
      function render() {
        const cols = themeColors();
        const pad = { l: 58, r: 22, t: 38, b: 42 };
        drawAxes(ctx, pad, w, h, `USL C(N) = N / (1 + σ(N-1) + κN(N-1))  [σ=${sigma}, κ=${kappa}]`, "Workers / Nodes N", "Effective Capacity C(N)", cols);
        const mx = (n) => pad.l + (n / 64) * (w - pad.l - pad.r);
        let peakN = 1, peakC = 1;
        for (let n = 1; n <= 64; n++) {
          const c = n / (1 + sigma * (n - 1) + kappa * n * (n - 1));
          if (c > peakC) { peakC = c; peakN = n; }
        }
        const yMax = Math.max(15, peakC * 1.3);
        const my = (v) => pad.t + (1 - v / yMax) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.green; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        for (let n = 1; n <= 64; n++) {
          const c = n / (1 + sigma * (n - 1));
          if (n === 1) ctx.moveTo(mx(n), my(c)); else ctx.lineTo(mx(n), my(c));
        }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.strokeStyle = cols.red; ctx.lineWidth = 2.6;
        for (let n = 1; n <= 64; n++) {
          const c = n / (1 + sigma * (n - 1) + kappa * n * (n - 1));
          if (n === 1) ctx.moveTo(mx(n), my(c)); else ctx.lineTo(mx(n), my(c));
        }
        ctx.stroke();
        const nStar = kappa > 0 ? Math.sqrt((1 - sigma) / kappa) : Infinity;
        const rho = rhoPct / 100;
        const waitRatio = rho / (1 - rho);
        const passAtK = 1 - Math.pow(1 - passP, trialsK);
        const passPowK = Math.pow(passP, trialsK);
        setMetrics(metrics, [
          { k: "USL Peak N*", v: Number.isFinite(nStar) ? nStar.toFixed(2) : "∞ (Amdahl)", cls: "warn" },
          { k: `M/M/1 Wait/Svc @${rhoPct}%`, v: waitRatio.toFixed(2) + "×", cls: rho > 0.85 ? "bad" : "good" },
          { k: `pass@${trialsK} (any)`, v: (passAtK * 100).toFixed(1) + "%", cls: "good" },
          { k: `pass^${trialsK} (all)`, v: (passPowK * 100).toFixed(2) + "%", cls: passPowK < 0.5 ? "bad" : "good" },
        ]);
      }
      addSlider(controls, { label: "Contention σ", min: 0.01, max: 0.2, step: 0.01, value: sigma, fmt: (v) => v.toFixed(2), onChange: (v) => { sigma = v; render(); } });
      addSlider(controls, { label: "Coherency κ", min: 0, max: 0.01, step: 0.001, value: kappa, fmt: (v) => v.toFixed(3), onChange: (v) => { kappa = v; render(); } });
      addSlider(controls, { label: "Queue utilization ρ (%)", min: 10, max: 96, value: rhoPct, fmt: (v) => v + "%", onChange: (v) => { rhoPct = v; render(); } });
      addSlider(controls, { label: "Agent single-trial p", min: 0.5, max: 0.99, step: 0.01, value: passP, fmt: (v) => v.toFixed(2), onChange: (v) => { passP = v; render(); } });
      render();
    },
  });

  // 32. 5-Layer Learning OS Spaced Retention Curve (Notes 200, 254, 255)
  register({
    id: "simpson-learningos",
    track: "Track 6",
    lesson: "200",
    noteHref: "/knowledge/200-harry-learn-everything-master-map-and-5-layer-learning-os",
    title: "5-Layer Learning OS Retention Curve",
    desc: "So sánh đường cong quên khi chỉ đọc thụ động vs lịch Active Recall ngắt quãng D1 → D3 → D7 → D21 → D60 cùng ngưỡng Exit Gate 4 (>85% tại Day 21).",
    assumption: "E1: Đường cong forgetting minh họa định tính cơ chế củng cố trí nhớ (không phải dự đoán điểm cá nhân); chỉ trạng thái kiểm tra thật ở Note 255 mới được tính GATE-VERIFIED.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let activeRecall = true, strength = 1.0;
      function render() {
        const cols = themeColors();
        const pad = { l: 58, r: 22, t: 38, b: 42 };
        drawAxes(ctx, pad, w, h, "Illustrative Retention: Passive Reading vs D1→D3→D7→D21→D60", "Days", "Recall Probability (%)", cols);
        const mx = (d) => pad.l + (d / 60) * (w - pad.l - pad.r);
        const my = (v) => pad.t + (1 - v) * (h - pad.t - pad.b);
        // Gate 4 line (85%)
        ctx.strokeStyle = cols.orange; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(pad.l, my(0.85)); ctx.lineTo(w - pad.r, my(0.85)); ctx.stroke(); ctx.setLineDash([]);
        // Passive decay
        ctx.beginPath(); ctx.strokeStyle = cols.red; ctx.lineWidth = 2.0;
        for (let d = 0; d <= 60; d++) {
          const r = Math.exp(-d / (5 * strength));
          if (d === 0) ctx.moveTo(mx(d), my(r)); else ctx.lineTo(mx(d), my(r));
        }
        ctx.stroke();
        // Spaced active recall reviews
        const reviews = [1, 3, 7, 21, 60];
        let lastR = 0, s = 3.5 * strength, ret21 = 0;
        ctx.beginPath(); ctx.strokeStyle = cols.green; ctx.lineWidth = 2.6;
        for (let d = 0; d <= 60; d++) {
          const elapsed = d - lastR;
          let r = Math.exp(-elapsed / s);
          if (activeRecall && reviews.includes(d)) {
            if (d === 21) ret21 = r;
            r = 1.0; lastR = d; s *= 2.3;
          }
          if (d === 0) ctx.moveTo(mx(d), my(r)); else ctx.lineTo(mx(d), my(r));
        }
        ctx.stroke();
        const passive21 = Math.exp(-21 / (5 * strength));
        setMetrics(metrics, [
          { k: "Passive @ Day 21", v: (passive21 * 100).toFixed(1) + "%", cls: "bad" },
          { k: "Spaced @ Day 21", v: activeRecall ? (ret21 * 100).toFixed(1) + "%" : "OFF", cls: activeRecall && ret21 > 0.7 ? "good" : "warn" },
          { k: "Gate 4 Threshold", v: "> 85% (Day 21)" },
          { k: "Theory / Practice", v: "30% / 70%", cls: "good" },
        ]);
      }
      addToggle(controls, "Enable Active Recall (D1/3/7/21/60)", activeRecall, (v) => { activeRecall = v; render(); });
      addSlider(controls, { label: "Initial Dual-Coding Strength", min: 0.6, max: 1.8, step: 0.1, value: strength, fmt: (v) => v.toFixed(1) + "×", onChange: (v) => { strength = v; render(); } });
      render();
    },
  });
})();
