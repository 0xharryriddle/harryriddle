/* Track 3: Distributed Systems & Engines (Notes 221-229) — 11 Interactive Simulations */
(function () {
  const { register, themeColors, el, makeCanvas, drawAxes, addSlider, addSelect, addToggle, addButtons, setMetrics } = window.HLE;

  // 1. Physical vs Monotonic Clock + NTP Step/Slew + LWW Bug (Note 221)
  register({
    id: "clocks-ntp",
    track: "Track 3",
    lesson: "221",
    noteHref: "/knowledge/221-time-clocks-ordering-and-impossibility-results",
    title: "Wall vs Monotonic Clock, Drift & LWW",
    desc: "Mô phỏng trực quan sai lệch tinh thể thạch anh (ppm), cú nhảy NTP step lùi/tới làm vỡ phép đo duration trên CLOCK_REALTIME và lỗi xóa dữ liệu âm thầm của Last-Write-Wins (LWW).",
    assumption: "E1/E5: CLOCK_REALTIME chỉ dùng ghi lịch UTC, cấm đo timeout cục bộ. CLOCK_MONOTONIC không nhảy lùi nhưng mốc 0 độc lập trên từng máy nên không so chéo giữa Server A và B.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      const banner = el("div", { class: "lab-note" });
      stage.appendChild(banner);
      let reqMs = 50;
      let ntpStepMs = 0;
      let ppm = 50;
      let hours = 24;
      let lwwSkewMs = 15;

      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg;
        ctx.fillRect(0, 0, w, h);

        // Top section: Request duration measurement timeline
        const realElapsed = reqMs + ntpStepMs;
        const monoElapsed = reqMs;
        ctx.fillStyle = cols.text;
        ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("1. Local Duration Measurement (Request = " + reqMs + " ms, NTP step = " + ntpStepMs + " ms)", 20, 26);

        const drawBar = (y, label, val, color) => {
          ctx.fillStyle = cols.muted;
          ctx.font = "11.5px ui-monospace, monospace";
          ctx.fillText(label, 20, y + 16);
          const x0 = 260;
          const scale = 0.55;
          const bx = val >= 0 ? x0 : x0 + val * scale;
          ctx.strokeStyle = cols.grid;
          ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(x0, y + 26); ctx.stroke();
          ctx.fillStyle = color;
          ctx.fillRect(bx, y + 2, Math.max(4, Math.abs(val) * scale), 18);
          ctx.fillStyle = cols.text;
          ctx.fillText(val.toFixed(0) + " ms", x0 + (val >= 0 ? Math.abs(val) * scale + 10 : 10), y + 16);
        };
        drawBar(48, "CLOCK_REALTIME (t2 - t1)", realElapsed, realElapsed < 0 || realElapsed > reqMs + 100 ? cols.red : cols.blue);
        drawBar(88, "CLOCK_MONOTONIC (t2 - t1)", monoElapsed, cols.green);

        // Bottom left: Quartz drift
        const skewSec = (ppm * 1e-6) * hours * 3600;
        ctx.fillStyle = cols.text;
        ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("2. Quartz Drift Accumulation (" + ppm + " ppm, " + hours + "h)", 20, 152);
        ctx.fillStyle = cols.bg2;
        ctx.fillRect(20, 166, 320, 128);
        ctx.strokeStyle = cols.grid;
        ctx.strokeRect(20, 166, 320, 128);
        ctx.beginPath();
        ctx.strokeStyle = cols.orange;
        ctx.lineWidth = 2.2;
        for (let i = 0; i <= 40; i++) {
          const px = 30 + (300 * i) / 40;
          const py = 280 - (95 * i) / 40 * Math.min(1, skewSec / 10);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = cols.text;
        ctx.font = "11.5px ui-monospace, monospace";
        ctx.fillText("1 clock: " + skewSec.toFixed(3) + " s", 32, 190);
        ctx.fillText("2 opposite: " + (2 * skewSec).toFixed(3) + " s", 32, 210);
        const ms1 = ppm > 0 ? 1e-3 / (2 * ppm * 1e-6) : Infinity;
        ctx.fillStyle = cols.muted;
        ctx.fillText("1 ms pair gap in " + ms1.toFixed(1) + " s", 32, 232);

        // Bottom right: LWW causal overwrite bug
        ctx.fillStyle = cols.text;
        ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText("3. Last-Write-Wins (LWW) Wall-Clock Race", 370, 152);
        const tsA = 100.0 + lwwSkewMs / 1000;
        const tsB = 100.005;
        const lost = tsA > tsB;
        ctx.fillStyle = cols.bg2;
        ctx.fillRect(370, 166, 330, 128);
        ctx.strokeStyle = lost ? cols.red : cols.green;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(370, 166, 330, 128);
        ctx.fillStyle = cols.text;
        ctx.font = "11.5px ui-monospace, monospace";
        ctx.fillText("t=100.000s Write A (x=1) ts=" + tsA.toFixed(3), 384, 194);
        ctx.fillText("t=100.005s Write B (x=2) ts=" + tsB.toFixed(3), 384, 218);
        ctx.fillStyle = lost ? cols.red : cols.green;
        ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
        ctx.fillText(lost ? "BUG: Winner = A (x=1)! B is LOST!" : "Safe: Winner = B (x=2)", 384, 258);

        banner.className = "lab-note " + (realElapsed < 0 || lost ? "bad" : "good");
        banner.textContent = realElapsed < 0
          ? "CLOCK_REALTIME trả về số âm (" + realElapsed + " ms) sau cú NTP step lùi! Phải dùng CLOCK_MONOTONIC cho duration."
          : lost
            ? "LWW xóa mất bản ghi nhân quả mới hơn (x=2) vì Node A chạy nhanh +" + lwwSkewMs + " ms."
            : "Trong cấu hình hiện tại cả phép đo thời lượng lẫn thứ tự LWW đều không vỡ — thử kéo NTP step âm hoặc tăng skew Node A!";

        setMetrics(metrics, [
          { k: "REALTIME elapsed", v: realElapsed + " ms", cls: realElapsed < 0 ? "bad" : realElapsed > reqMs + 100 ? "warn" : "" },
          { k: "MONOTONIC elapsed", v: monoElapsed + " ms", cls: "good" },
          { k: "Pair drift (2×ppm)", v: (2 * skewSec).toFixed(3) + " s", cls: "warn" },
          { k: "LWW Outcome", v: lost ? "DATA LOSS (A wins)" : "OK (B wins)", cls: lost ? "bad" : "good" },
        ]);
      }

      const sReq = addSlider(controls, { label: "Request duration (ms)", min: 10, max: 300, value: reqMs, fmt: (v) => v + " ms", onChange: (v) => { reqMs = v; render(); } });
      const sStep = addSlider(controls, { label: "NTP step jump (ms)", min: -300, max: 500, step: 10, value: ntpStepMs, fmt: (v) => (v >= 0 ? "+" : "") + v + " ms", onChange: (v) => { ntpStepMs = v; render(); } });
      const sPpm = addSlider(controls, { label: "Quartz drift (ppm)", min: 10, max: 100, step: 5, value: ppm, fmt: (v) => v + " ppm", onChange: (v) => { ppm = v; render(); } });
      const sHrs = addSlider(controls, { label: "Drift window (hours)", min: 1, max: 72, step: 1, value: hours, fmt: (v) => v + " h", onChange: (v) => { hours = v; render(); } });
      const sSkew = addSlider(controls, { label: "Node A clock skew (ms)", min: -10, max: 30, step: 1, value: lwwSkewMs, fmt: (v) => (v >= 0 ? "+" : "") + v + " ms", onChange: (v) => { lwwSkewMs = v; render(); } });
      addButtons(controls, [
        { label: "NTP Step -200ms", cls: "danger", onClick: () => { ntpStepMs = -200; sStep.setValue(-200); render(); } },
        { label: "Reset", onClick: () => { reqMs = 50; ntpStepMs = 0; ppm = 50; hours = 24; lwwSkewMs = 15; sReq.setValue(50); sStep.setValue(0); sPpm.setValue(50); sHrs.setValue(24); sSkew.setValue(15); render(); } },
      ]);
      render();
    },
  });

  // 2. Lamport vs Vector Clock Interactive Trace (Note 221)
  register({
    id: "lamport-vector",
    track: "Track 3",
    lesson: "221",
    noteHref: "/knowledge/221-time-clocks-ordering-and-impossibility-results",
    title: "Lamport vs Vector Clocks Timeline",
    desc: "Chọn 2 sự kiện bất kỳ trong trace 3 nút (P1, P2, P3) để đối chiếu kết luận của Lamport Clock L(a)<L(b) so với đẳng cấu nhân quả chính xác của Vector Clock VC(a)<VC(b).",
    assumption: "E1: Chiều đảo Lamport L(a) < L(b) => a -> b là SAI. Định lý Charron-Bost buộc Vector Clock tốn metadata Θ(N) theo số tiến trình.",
    mount({ stage, controls, metrics }) {
      const events = [
        { id: "a", p: 0, t: 1, desc: "local", L: 1, V: [1, 0, 0] },
        { id: "b", p: 0, t: 2, desc: "send m1 → P2", L: 2, V: [2, 0, 0], to: "d" },
        { id: "c", p: 2, t: 1.5, desc: "local", L: 1, V: [0, 0, 1] },
        { id: "d", p: 1, t: 3, desc: "recv m1", L: 3, V: [2, 1, 0] },
        { id: "e", p: 1, t: 4, desc: "send m2 → P3", L: 4, V: [2, 2, 0], to: "g" },
        { id: "f", p: 0, t: 4.5, desc: "local", L: 3, V: [3, 0, 0] },
        { id: "g", p: 2, t: 5.5, desc: "recv m2", L: 5, V: [2, 2, 2] },
      ];
      let selA = "c";
      let selB = "f";
      const { ctx, w, h } = makeCanvas(stage, 720, 270);
      const verdict = el("div", { class: "lab-note" });
      stage.appendChild(verdict);

      const vcLe = (u, v) => u.every((val, i) => val <= v[i]);
      const vcLt = (u, v) => vcLe(u, v) && u.some((val, i) => val < v[i]);

      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg;
        ctx.fillRect(0, 0, w, h);
        const py = [60, 135, 210];
        const px = (t) => 100 + t * 98;
        ["P1", "P2", "P3"].forEach((name, i) => {
          ctx.fillStyle = cols.text;
          ctx.font = "bold 13px ui-monospace, monospace";
          ctx.fillText(name, 26, py[i] + 5);
          ctx.strokeStyle = cols.grid;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(70, py[i]); ctx.lineTo(w - 30, py[i]); ctx.stroke();
        });
        // Arrows
        for (const e of events) {
          if (!e.to) continue;
          const dest = events.find((x) => x.id === e.to);
          ctx.strokeStyle = cols.blue;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(px(e.t), py[e.p]); ctx.lineTo(px(dest.t), py[dest.p]); ctx.stroke();
        }
        // Nodes
        for (const e of events) {
          const isSel = e.id === selA || e.id === selB;
          ctx.beginPath();
          ctx.arc(px(e.t), py[e.p], isSel ? 17 : 13, 0, Math.PI * 2);
          ctx.fillStyle = e.id === selA ? cols.orange : e.id === selB ? cols.green : cols.bg2;
          ctx.fill();
          ctx.strokeStyle = isSel ? cols.text : cols.blue;
          ctx.lineWidth = isSel ? 2.6 : 1.8;
          ctx.stroke();
          ctx.fillStyle = isSel ? "#0f172a" : cols.text;
          ctx.font = "bold 12px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(e.id, px(e.t), py[e.p] + 4);
          ctx.fillStyle = cols.muted;
          ctx.font = "10.5px ui-monospace, monospace";
          ctx.fillText(`L=${e.L} [${e.V.join(",")}]`, px(e.t), py[e.p] - 22);
        }
        ctx.textAlign = "left";

        const ea = events.find((x) => x.id === selA);
        const eb = events.find((x) => x.id === selB);
        const causal = vcLt(ea.V, eb.V) ? `${selA} → ${selB}` : vcLt(eb.V, ea.V) ? `${selB} → ${selA}` : `${selA} ∥ ${selB} (Concurrent)`;
        const isFalsePos = ea.L !== eb.L && causal.includes("Concurrent");
        verdict.className = "lab-note " + (isFalsePos ? "warn" : "good");
        verdict.textContent = isFalsePos
          ? `PHẢN VÍ DỤ LAMPORT: L(${selA})=${ea.L} vs L(${selB})=${eb.L} tạo cảm giác thứ tự, nhưng Vector Clock [${ea.V}] và [${eb.V}] KHÔNG so sánh được ⇒ hai sự kiện đồng thời!`
          : `Quan hệ thực theo Vector Clock: ${causal}.`;
        setMetrics(metrics, [
          { k: `Event ${selA}`, v: `L=${ea.L} | (${ea.V.join(",")})`, cls: "warn" },
          { k: `Event ${selB}`, v: `L=${eb.L} | (${eb.V.join(",")})`, cls: "good" },
          { k: "Lamport Order", v: ea.L < eb.L ? `${selA} < ${selB}` : ea.L > eb.L ? `${selB} < ${selA}` : "Tie" },
          { k: "VC Exact Causality", v: causal, cls: isFalsePos ? "warn" : "good" },
        ]);
      }

      const opts = events.map((e) => ({ value: e.id, label: `${e.id} (${["P1","P2","P3"][e.p]}: ${e.desc})` }));
      const sel1 = addSelect(controls, "Event A (cam)", opts, selA, (v) => { selA = v; render(); });
      const sel2 = addSelect(controls, "Event B (xanh lá)", opts, selB, (v) => { selB = v; render(); });
      addButtons(controls, [
        { label: "So c vs f (bẫy)", cls: "primary", onClick: () => { selA = "c"; selB = "f"; sel1.setValue("c"); sel2.setValue("f"); render(); } },
        { label: "So f vs e (bẫy)", onClick: () => { selA = "f"; selB = "e"; sel1.setValue("f"); sel2.setValue("e"); render(); } },
        { label: "So a vs g (nhân quả)", onClick: () => { selA = "a"; selB = "g"; sel1.setValue("a"); sel2.setValue("g"); render(); } },
      ]);
      render();
    },
  });

  // 3. HLC & Spanner TrueTime Commit Wait (Note 221)
  register({
    id: "hlc-truetime",
    track: "Track 3",
    lesson: "221",
    noteHref: "/knowledge/221-time-clocks-ordering-and-impossibility-results",
    title: "TrueTime Commit Wait (2ε) & Hot-Key TPS",
    desc: "Khám phá trực tiếp cách bán độ rộng sai số đồng hồ ε ép giao dịch Spanner phải chờ đúng 2ε trước khi công bố commit — và lý do NTP ε=100ms giết chết thông lượng.",
    assumption: "E2: Đảm bảo External Consistency đòi hỏi TT.now() thực sự chứa thời gian tuyệt đối. Nếu GPS/atomic clock đồng thời lỗi khiến ε giả tạo quá nhỏ, Safety sụp đổ.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      let epsMs = 4;
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, "TrueTime Max Single-Key Throughput = 1000 / (2ε)", "Clock uncertainty ε (ms)", "Max tx/s (log10)", cols);
        const mapX = (e) => pad.l + ((e - 1) / 99) * (w - pad.l - pad.r);
        const mapY = (tps) => pad.t + ((Math.log10(600) - Math.log10(Math.max(1, tps))) / Math.log10(600)) * (h - pad.t - pad.b);
        ctx.beginPath();
        ctx.strokeStyle = cols.blue;
        ctx.lineWidth = 2.6;
        for (let e = 1; e <= 100; e++) {
          const x = mapX(e), y = mapY(1000 / (2 * e));
          if (e === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        const curTps = 1000 / (2 * epsMs);
        ctx.beginPath();
        ctx.arc(mapX(epsMs), mapY(curTps), 7, 0, Math.PI * 2);
        ctx.fillStyle = cols.red;
        ctx.fill();
        ctx.fillStyle = cols.text;
        ctx.font = "bold 11.5px ui-monospace, monospace";
        ctx.fillText(`ε=${epsMs}ms → Wait=${2 * epsMs}ms (${curTps.toFixed(1)} tx/s)`, Math.min(w - 280, mapX(epsMs) + 12), Math.max(pad.t + 20, mapY(curTps) - 10));

        setMetrics(metrics, [
          { k: "Uncertainty ε", v: epsMs + " ms" },
          { k: "Commit Wait (2ε)", v: 2 * epsMs + " ms", cls: epsMs > 20 ? "bad" : epsMs > 7 ? "warn" : "good" },
          { k: "Hot-key Max TPS", v: curTps.toFixed(2) + " tx/s", cls: curTps < 20 ? "bad" : "good" },
          { k: "s1 at t_real=100ms", v: (100 + epsMs).toFixed(1) + " ms" },
        ]);
      }
      const sEps = addSlider(controls, { label: "Half-width ε (ms)", min: 1, max: 100, value: epsMs, fmt: (v) => v + " ms", onChange: (v) => { epsMs = v; render(); } });
      addButtons(controls, [
        { label: "Spanner (4ms)", cls: "primary", onClick: () => { epsMs = 4; sEps.setValue(4); render(); } },
        { label: "Spanner tail (7ms)", onClick: () => { epsMs = 7; sEps.setValue(7); render(); } },
        { label: "NTP (100ms)", cls: "danger", onClick: () => { epsMs = 100; sEps.setValue(100); render(); } },
      ]);
      render();
    },
  });

  // 4. Consistency Models & Write Skew Anomaly (Note 222)
  register({
    id: "consistency-skew",
    track: "Track 3",
    lesson: "222",
    noteHref: "/knowledge/222-consistency-models-linearizability-and-isolation-levels",
    title: "Snapshot Isolation vs Write Skew",
    desc: "Hai giao dịch T1 và T2 đồng thời kiểm tra bất biến 'tối thiểu 1 bác sĩ trực' trên cùng snapshot ban đầu rồi cập nhật 2 hàng khác nhau. Chuyển giữa SI và SSI/Strict Serializability để thấy bất biến vỡ.",
    assumption: "E1/E2: Snapshot Isolation (SI) chống được Dirty/Phantom đơn lẻ nhưng KHÔNG chống được Write Skew vì hai giao dịch ghi vào hai row rời nhau (disjoint write sets).",
    mount({ stage, controls, metrics }) {
      let mode = "SI";
      const box = el("div");
      stage.appendChild(box);
      function render() {
        const skew = mode === "SI";
        box.innerHTML = "";
        box.appendChild(el("div", { class: "lab-note " + (skew ? "bad" : "good"), text: skew
          ? "Chế độ SI: Cả T1 và T2 đều đọc snapshot cũ (Alice=ON, Bob=ON), ghi 2 hàng khác nhau nên KHÔNG xung đột ghi–ghi ⇒ Cả hai COMMIT, còn 0 bác sĩ trực! Bất biến VỠ."
          : "Chế độ SSI / Serializable: Phát hiện chu trình rw-antidependency giữa T1 (đọc Bob, ghi Alice) và T2 (đọc Alice, ghi Bob) ⇒ ABORT T2, giữ đúng 1 bác sĩ trực." }));
        const tbl = el("table", { class: "trace-table", style: "margin-top:10px" }, [
          el("thead", {}, [el("tr", {}, [el("th", { text: "Step" }), el("th", { text: "Tx T1 (Alice)" }), el("th", { text: "Tx T2 (Bob)" }), el("th", { text: "DB State (On-call)" })])]),
          el("tbody", {}, [
            el("tr", {}, [el("td", { text: "1" }), el("td", { text: "BEGIN snapshot @t=0" }), el("td", { text: "BEGIN snapshot @t=0" }), el("td", { text: "Alice=ON, Bob=ON (2)" })]),
            el("tr", {}, [el("td", { text: "2" }), el("td", { text: "COUNT(ON) → sees 2" }), el("td", { text: "COUNT(ON) → sees 2" }), el("td", { text: "Alice=ON, Bob=ON (2)" })]),
            el("tr", {}, [el("td", { text: "3" }), el("td", { text: "UPDATE Alice=OFF" }), el("td", { text: "UPDATE Bob=OFF" }), el("td", { text: "Disjoint write sets!" })]),
            el("tr", { class: "selected" }, [el("td", { text: "4" }), el("td", { text: "COMMIT ✅" }), el("td", { text: skew ? "COMMIT ❌ (skew)" : "ABORTED (40001) ✅" }), el("td", { text: skew ? "0 ON-CALL (VIOLATED!)" : "1 ON-CALL (Bob=ON)" })]),
          ]),
        ]);
        box.appendChild(tbl);
        setMetrics(metrics, [
          { k: "Isolation Level", v: mode },
          { k: "Write-Write Conflict?", v: "No (Alice ≠ Bob)" },
          { k: "Doctors On-Call", v: skew ? "0 (INVARIANT BROKEN)" : "1 (SAFE)", cls: skew ? "bad" : "good" },
          { k: "Client Retry Needed?", v: skew ? "Hidden corruption" : "Yes (abort T2)", cls: skew ? "bad" : "warn" },
        ]);
      }
      addSelect(controls, "Isolation Model", [{ value: "SI", label: "Snapshot Isolation (SI)" }, { value: "SSI", label: "Serializable / SSI" }], mode, (v) => { mode = v; render(); });
      render();
    },
  });

  // 5. Raft Quorum & Partition Simulator (Note 223)
  register({
    id: "raft-consensus",
    track: "Track 3",
    lesson: "223",
    noteHref: "/knowledge/223-consensus-replication-and-state-machine-engines",
    title: "Raft Quorum, Partition & Leader Election",
    desc: "Cụm 5 nút Raft (quorum = 3). Ngắt mạng tạo phân vùng [N1,N2] | [N3,N4,N5] hoặc hạ Leader để kiểm chứng bên nào commit được lệnh ghi và tại sao không xảy ra split-brain.",
    assumption: "E1/E2: Quorum 2f+1 trên 3f+1 (hoặc majority N/2+1) bảo đảm 2 quorum luôn giao nhau ≥1 nút. Không có PreVote/Fencing token, leader cũ vẫn có thể trả stale read nếu thiếu ReadIndex.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 290);
      let partitioned = false;
      let alive = [true, true, true, true, true];
      let leader = 0;
      let term = 1;
      let committedA = 0, committedB = 0;

      function side(i) { return partitioned ? (i < 2 ? 0 : 1) : 0; }
      function countAliveInSide(s) { return alive.filter((ok, i) => ok && side(i) === s).length; }
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const pos = [{ x: 120, y: 90 }, { x: 120, y: 205 }, { x: 430, y: 65 }, { x: 590, y: 145 }, { x: 430, y: 225 }];
        if (partitioned) {
          ctx.strokeStyle = cols.red; ctx.setLineDash([8, 6]); ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(275, 18); ctx.lineTo(275, h - 18); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = cols.red; ctx.font = "bold 11.5px ui-monospace, monospace";
          ctx.fillText("NETWORK PARTITION", 215, 275);
        }
        for (let i = 0; i < 5; i++) {
          for (let j = i + 1; j < 5; j++) {
            if (!alive[i] || !alive[j] || side(i) !== side(j)) continue;
            ctx.strokeStyle = cols.grid; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(pos[i].x, pos[i].y); ctx.lineTo(pos[j].x, pos[j].y); ctx.stroke();
          }
        }
        for (let i = 0; i < 5; i++) {
          const isL = alive[i] && i === leader;
          ctx.beginPath(); ctx.arc(pos[i].x, pos[i].y, 32, 0, Math.PI * 2);
          ctx.fillStyle = !alive[i] ? cols.bg2 : isL ? cols.orange : side(i) === 0 ? cols.blue : cols.green;
          ctx.fill();
          ctx.strokeStyle = cols.text; ctx.lineWidth = isL ? 3 : 1.5; ctx.stroke();
          ctx.fillStyle = !alive[i] ? cols.muted : "#0f172a";
          ctx.font = "bold 13px ui-monospace, monospace"; ctx.textAlign = "center";
          ctx.fillText(`N${i + 1}`, pos[i].x, pos[i].y - 2);
          ctx.font = "10.5px ui-sans-serif, sans-serif";
          ctx.fillText(!alive[i] ? "DOWN" : isL ? `LDR T${term}` : "FOL", pos[i].x, pos[i].y + 14);
        }
        ctx.textAlign = "left";
        const qLeft = countAliveInSide(0);
        const qRight = partitioned ? countAliveInSide(1) : qLeft;
        const canWrite = (partitioned ? Math.max(qLeft, qRight) : qLeft) >= 3;
        setMetrics(metrics, [
          { k: "Term / Leader", v: alive[leader] ? `T${term} / N${leader + 1}` : "NO LEADER", cls: alive[leader] ? "good" : "bad" },
          { k: "Majority Quorum", v: "3 / 5 nodes" },
          { k: "Partition Sizes", v: partitioned ? `[${qLeft}] | [${qRight}]` : `[${qLeft}] (connected)`, cls: canWrite ? "good" : "bad" },
          { k: "Committed (A / B)", v: `${committedA} / ${committedB}` },
        ]);
      }

      addToggle(controls, "Network Partition [N1,N2] | [N3,N4,N5]", partitioned, (v) => {
        partitioned = v;
        if (partitioned && leader < 2 && countAliveInSide(1) >= 3) {
          term += 1;
          leader = [2, 3, 4].find((i) => alive[i]) ?? -1;
        }
        render();
      });
      addButtons(controls, [
        { label: "Write on N1", onClick: () => { if (alive[0] && countAliveInSide(side(0)) >= 3) committedA++; render(); } },
        { label: "Write on Majority", cls: "primary", onClick: () => { if (leader >= 0 && alive[leader] && countAliveInSide(side(leader)) >= 3) committedB++; render(); } },
        { label: "Toggle N3 Up/Down", onClick: () => { alive[2] = !alive[2]; if (leader === 2 && !alive[2]) leader = alive.findIndex((ok, i) => ok && countAliveInSide(side(i)) >= 3); render(); } },
        { label: "Reset Cluster", onClick: () => { partitioned = false; alive = [true, true, true, true, true]; leader = 0; term = 1; committedA = 0; committedB = 0; render(); } },
      ]);
      render();
    },
  });

  // 6. Storage Engine: Bloom Filter & LSM vs B-Tree (Note 224)
  register({
    id: "storage-lsm-btree",
    track: "Track 3",
    lesson: "224",
    noteHref: "/knowledge/224-storage-engine-internals-wal-b-tree-lsm-tree-and-mvcc",
    title: "LSM Bloom Filter & Write Amplification",
    desc: "Điều chỉnh số bits/key của Bloom Filter trong LSM-Tree để đo trực tiếp tỉ lệ false positive p ≈ exp(-b·ln²2) và đánh đổi RAM vs I/O đọc SSTable.",
    assumption: "E2/E4: Công thức giả định k = (m/n)·ln(2) hàm băm độc lập. Nếu khóa không tồn tại và thiếu Bloom filter, point-lookup phải kiểm tra mọi SSTable ở mỗi tầng.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 310);
      let bpk = 10;
      let levels = 4;
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, "Bloom Filter False Positive Rate: p = exp(-b · ln²2)", "Bits per key (m / n)", "FP Rate (%, log10)", cols);
        const mx = (b) => pad.l + ((b - 1) / 19) * (w - pad.l - pad.r);
        const my = (pct) => pad.t + ((Math.log10(100) - Math.log10(Math.max(0.01, pct))) / 4) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.blue; ctx.lineWidth = 2.6;
        for (let b = 1; b <= 20; b += 0.25) {
          const p = Math.exp(-b * Math.LN2 * Math.LN2) * 100;
          if (b === 1) ctx.moveTo(mx(b), my(p)); else ctx.lineTo(mx(b), my(p));
        }
        ctx.stroke();
        const fp = Math.exp(-bpk * Math.LN2 * Math.LN2);
        const kOpt = Math.max(1, Math.round(bpk * Math.LN2));
        ctx.beginPath(); ctx.arc(mx(bpk), my(fp * 100), 7, 0, Math.PI * 2); ctx.fillStyle = cols.red; ctx.fill();
        ctx.fillStyle = cols.text; ctx.font = "bold 11.5px ui-monospace, monospace";
        ctx.fillText(`b=${bpk} → ${(fp * 100).toFixed(3)}% (k≈${kOpt})`, Math.min(w - 220, mx(bpk) + 12), Math.max(pad.t + 20, my(fp * 100) - 10));
        const ram100M = (100e6 * bpk) / (8 * 1e9);
        const wastedReads = levels * fp;
        setMetrics(metrics, [
          { k: "FP Rate", v: (fp * 100).toFixed(3) + "%", cls: fp < 0.02 ? "good" : fp < 0.1 ? "warn" : "bad" },
          { k: "Optimal Hashes k", v: String(kOpt) },
          { k: "RAM for 100M Keys", v: ram100M.toFixed(2) + " GB" },
          { k: "Avg Wasted Disk Reads", v: wastedReads.toFixed(3) + " / miss", cls: wastedReads < 0.1 ? "good" : "warn" },
        ]);
      }
      addSlider(controls, { label: "Bits per key (m/n)", min: 1, max: 20, step: 0.5, value: bpk, fmt: (v) => v.toFixed(1), onChange: (v) => { bpk = v; render(); } });
      addSlider(controls, { label: "LSM Levels (L)", min: 2, max: 7, value: levels, onChange: (v) => { levels = v; render(); } });
      render();
    },
  });

  // 7. Consistent Hashing Ring & Vnodes (Note 225)
  register({
    id: "consistent-hash",
    track: "Track 3",
    lesson: "225",
    noteHref: "/knowledge/225-distributed-transactions-sharding-and-partitioning-engines",
    title: "Consistent Hashing Ring & Vnodes",
    desc: "Thêm/bớt node và tăng số virtual nodes (vnodes) để thấy ngay lượng key phải di chuyển (~1/N) và sự thu hẹp phương sai lệch tải giữa các shard.",
    assumption: "E5: Với vnodes quá ít (1–2), một shard có thể gánh gấp 3–4× tải trung bình dù số key tổng vẫn bằng nhau. Bổ sung node mới không triệt tiêu hot-key skew.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 320);
      let numNodes = 4;
      let vnodes = 8;
      function hashNum(s) {
        let x = 2166136261;
        for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
        return ((x >>> 0) % 10000) / 10000;
      }
      function render() {
        const cols = themeColors();
        const palette = [cols.blue, cols.green, cols.orange, cols.purple, cols.red, "#2dd4bf", "#f472b6", "#a3e635"];
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const cx = 190, cy = 160, R = 115;
        ctx.strokeStyle = cols.grid; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        const ring = [];
        for (let n = 0; n < numNodes; n++) {
          for (let v = 0; v < vnodes; v++) {
            ring.push({ pos: hashNum(`node-${n}-v-${v}`), node: n });
          }
        }
        ring.sort((a, b) => a.pos - b.pos);
        for (const r of ring) {
          const ang = r.pos * Math.PI * 2 - Math.PI / 2;
          ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = palette[r.node % palette.length]; ctx.fill();
        }
        const loads = new Array(numNodes).fill(0);
        for (let i = 0; i < ring.length; i++) {
          const cur = ring[i], prev = ring[(i - 1 + ring.length) % ring.length];
          const span = (cur.pos - prev.pos + 1) % 1 || (i === 0 && ring.length === 1 ? 1 : 0);
          loads[cur.node] += span;
        }
        // Bar chart of load share
        ctx.fillStyle = cols.text; ctx.font = "bold 12.5px ui-sans-serif, sans-serif";
        ctx.fillText("Load Distribution Across Nodes (%)", 370, 42);
        const ideal = 100 / numNodes;
        for (let n = 0; n < numNodes; n++) {
          const pct = loads[n] * 100;
          const y = 62 + n * 28;
          ctx.fillStyle = cols.muted; ctx.font = "11.5px ui-monospace, monospace"; ctx.fillText(`N${n + 1}`, 370, y + 14);
          ctx.fillStyle = palette[n % palette.length];
          ctx.fillRect(405, y, Math.min(250, pct * 4), 18);
          ctx.fillStyle = cols.text;
          ctx.fillText(`${pct.toFixed(1)}%`, 412 + Math.min(250, pct * 4), y + 14);
        }
        const maxPct = Math.max(...loads) * 100;
        const skew = maxPct / ideal;
        setMetrics(metrics, [
          { k: "Physical Nodes", v: String(numNodes) },
          { k: "Total Ring Tokens", v: String(ring.length) },
          { k: "Ideal Share", v: ideal.toFixed(1) + "%" },
          { k: "Max/Ideal Skew", v: skew.toFixed(2) + "×", cls: skew > 1.8 ? "bad" : skew > 1.3 ? "warn" : "good" },
        ]);
      }
      addSlider(controls, { label: "Physical Nodes (N)", min: 2, max: 8, value: numNodes, onChange: (v) => { numNodes = v; render(); } });
      addSlider(controls, { label: "Virtual Nodes / Node", min: 1, max: 64, value: vnodes, onChange: (v) => { vnodes = v; render(); } });
      render();
    },
  });

  // 8. Streaming Event-Time Watermark (Note 226)
  register({
    id: "stream-watermark",
    track: "Track 3",
    lesson: "226",
    noteHref: "/knowledge/226-streaming-engines-event-logs-and-stateful-dataflows",
    title: "Event-Time Watermark & Late Data",
    desc: "Quan sát sự khác biệt giữa Event Time và Processing Time với các gói đến trễ. Kéo ngưỡng allowed lateness để xem đánh đổi giữa độ trễ chốt cửa sổ và tỉ lệ rớt sự kiện.",
    assumption: "E5: Watermark quá hăng (low lateness) làm rơi dữ liệu đúng nhưng đến muộn do mạng mobile/retry. Watermark quá lỏng giữ state lớn vô hạn trong RAM/RocksDB.",
    mount({ stage, controls, metrics }) {
      const events = [
        { id: "e1", et: 2, pt: 3 }, { id: "e2", et: 5, pt: 6 }, { id: "e3", et: 8, pt: 9 },
        { id: "e4", et: 4, pt: 12 }, { id: "e5", et: 11, pt: 13 }, { id: "e6", et: 6, pt: 17 },
      ];
      let watermarkLag = 3;
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, "Event Time vs Processing Time (Window [0, 10])", "Processing Time (s)", "Event Time (s)", cols);
        const mx = (pt) => pad.l + (pt / 20) * (w - pad.l - pad.r);
        const my = (et) => pad.t + ((14 - et) / 14) * (h - pad.t - pad.b);
        // Window boundary et=10
        ctx.strokeStyle = cols.orange; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(pad.l, my(10)); ctx.lineTo(w - pad.r, my(10)); ctx.stroke();
        // Watermark line: W(pt) = pt - watermarkLag
        ctx.strokeStyle = cols.green; ctx.lineWidth = 2.2; ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(mx(watermarkLag), my(0));
        ctx.lineTo(mx(Math.min(20, 14 + watermarkLag)), my(Math.min(14, 20 - watermarkLag)));
        ctx.stroke();

        let kept = 0, dropped = 0;
        for (const e of events) {
          const wmAtArrival = e.pt - watermarkLag;
          const late = e.et <= 10 && wmAtArrival >= 10;
          if (e.et <= 10) { if (late) dropped++; else kept++; }
          ctx.beginPath(); ctx.arc(mx(e.pt), my(e.et), 7, 0, Math.PI * 2);
          ctx.fillStyle = e.et > 10 ? cols.muted : late ? cols.red : cols.green; ctx.fill();
          ctx.fillStyle = cols.text; ctx.font = "11px ui-monospace, monospace";
          ctx.fillText(`${e.id} (${e.et}s)`, mx(e.pt) + 10, my(e.et) + 4);
        }
        setMetrics(metrics, [
          { k: "Watermark Lag", v: watermarkLag + " s" },
          { k: "Window [0,10] Closes At", v: `pt = ${10 + watermarkLag} s` },
          { k: "Events Captured", v: `${kept} / 5`, cls: kept === 5 ? "good" : "warn" },
          { k: "Late Dropped", v: String(dropped), cls: dropped > 0 ? "bad" : "good" },
        ]);
      }
      addSlider(controls, { label: "Allowed Lateness (s)", min: 0, max: 10, value: watermarkLag, fmt: (v) => v + " s", onChange: (v) => { watermarkLag = v; render(); } });
      render();
    },
  });

  // 9. Tail-at-Scale Fan-Out (Note 227)
  register({
    id: "tail-hedging",
    track: "Track 3",
    lesson: "227",
    noteHref: "/knowledge/227-failure-detection-tail-latency-overload-control-and-deterministic-simulation",
    title: "Tail-at-Scale Fan-Out: 1 - (1-p)^k",
    desc: "Một request fan-out tới k backend độc lập chỉ cần 1 shard chậm là cả request chậm. Đối chiếu xác suất dính tail ở k=100 khi p=1% (63.40%) và tác dụng giảm tail của hedged requests.",
    assumption: "E2: Công thức giả định các shard lỗi/chậm ĐỘC LẬP. Nếu dùng chung switch/GC storm/power domain, xác suất tương quan còn làm tail bùng phát nặng hơn.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 310);
      let fanout = 100;
      let slowPct = 1.0;
      let hedge = false;
      function render() {
        const cols = themeColors();
        const pad = { l: 64, r: 24, t: 40, b: 44 };
        drawAxes(ctx, pad, w, h, "P(At Least 1 Slow Shard) vs Fan-Out k", "Fan-out shards k", "Tail Prob (%)", cols);
        const p = slowPct / 100;
        const pEff = hedge ? p * p : p;
        const mx = (k) => pad.l + (k / 150) * (w - pad.l - pad.r);
        const my = (prob) => pad.t + (1 - prob) * (h - pad.t - pad.b);
        ctx.beginPath(); ctx.strokeStyle = cols.red; ctx.lineWidth = 2.2;
        for (let k = 1; k <= 150; k++) {
          const val = 1 - Math.pow(1 - p, k);
          if (k === 1) ctx.moveTo(mx(k), my(val)); else ctx.lineTo(mx(k), my(val));
        }
        ctx.stroke();
        if (hedge) {
          ctx.beginPath(); ctx.strokeStyle = cols.green; ctx.lineWidth = 2.2;
          for (let k = 1; k <= 150; k++) {
            const val = 1 - Math.pow(1 - pEff, k);
            if (k === 1) ctx.moveTo(mx(k), my(val)); else ctx.lineTo(mx(k), my(val));
          }
          ctx.stroke();
        }
        const curRaw = (1 - Math.pow(1 - p, fanout)) * 100;
        const curEff = (1 - Math.pow(1 - pEff, fanout)) * 100;
        ctx.beginPath(); ctx.arc(mx(fanout), my(curEff / 100), 7, 0, Math.PI * 2); ctx.fillStyle = hedge ? cols.green : cols.red; ctx.fill();
        setMetrics(metrics, [
          { k: "Single-shard Tail p", v: slowPct.toFixed(1) + "%" },
          { k: "Fan-out k", v: String(fanout) },
          { k: "Without Hedging", v: curRaw.toFixed(2) + "%", cls: curRaw > 25 ? "bad" : "warn" },
          { k: hedge ? "With Hedging (p²)" : "Hedging OFF", v: curEff.toFixed(2) + "%", cls: curEff < 5 ? "good" : "warn" },
        ]);
      }
      addSlider(controls, { label: "Fan-out shards (k)", min: 1, max: 150, value: fanout, onChange: (v) => { fanout = v; render(); } });
      addSlider(controls, { label: "Single-shard tail p (%)", min: 0.1, max: 5, step: 0.1, value: slowPct, fmt: (v) => v.toFixed(1) + "%", onChange: (v) => { slowPct = v; render(); } });
      addToggle(controls, "Enable Hedged Request (idealized p²)", hedge, (v) => { hedge = v; render(); });
      render();
    },
  });

  // 10. OLAP Columnar I/O Reduction (Note 228)
  register({
    id: "olap-columnar",
    track: "Track 3",
    lesson: "228",
    noteHref: "/knowledge/228-olap-query-engines-columnar-storage-vectorized-execution-and-lakehouse-formats",
    title: "OLAP Columnar + Zone Maps + Compression",
    desc: "Tính trực tiếp lượng I/O tiết kiệm trên bảng 10^8 dòng (20 cột × 8B = 16 GB) khi kết hợp Projection Pushdown, Zone-Map Skipping và nén cột.",
    assumption: "E2/E5: Zone Maps chỉ skip được khi dữ liệu được sắp xếp hoặc gom cụm theo cột lọc. Nếu truy vấn lọc theo cột chưa sort, tỉ lệ skip rơi về ~0%.",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let colsSel = 2, skipPct = 85, comp = 4;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const rowGB = 16.0;
        const projGB = (colsSel / 20) * rowGB;
        const skipGB = projGB * (1 - skipPct / 100);
        const finalGB = skipGB / comp;
        const items = [
          { lbl: "Row-store (20 cols)", v: rowGB, c: cols.red },
          { lbl: `Projection (${colsSel} cols)`, v: projGB, c: cols.orange },
          { lbl: `After Zone-Map (${skipPct}% skip)`, v: skipGB, c: cols.blue },
          { lbl: `After ${comp}× Compression`, v: finalGB, c: cols.green },
        ];
        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText("Bytes Scanned (GB, linear scale vs 16 GB Row-Store)", 24, 30);
        items.forEach((it, idx) => {
          const y = 65 + idx * 54;
          ctx.fillStyle = cols.muted; ctx.font = "12px ui-sans-serif, sans-serif";
          ctx.fillText(it.lbl, 24, y);
          ctx.fillStyle = cols.bg2; ctx.fillRect(24, y + 8, 540, 22);
          ctx.fillStyle = it.c; ctx.fillRect(24, y + 8, Math.max(3, (it.v / rowGB) * 540), 22);
          ctx.fillStyle = cols.text; ctx.font = "bold 12px ui-monospace, monospace";
          ctx.fillText(it.v >= 0.1 ? it.v.toFixed(3) + " GB" : (it.v * 1000).toFixed(1) + " MB", 576, y + 24);
        });
        const factor = rowGB / finalGB;
        setMetrics(metrics, [
          { k: "Row-store I/O", v: "16.000 GB" },
          { k: "Final OLAP I/O", v: finalGB >= 0.1 ? finalGB.toFixed(3) + " GB" : (finalGB * 1000).toFixed(1) + " MB", cls: "good" },
          { k: "Total I/O Reduction", v: factor.toFixed(2) + "×", cls: "good" },
          { k: "Columns Read", v: `${colsSel} / 20` },
        ]);
      }
      addSlider(controls, { label: "Columns projected", min: 1, max: 20, value: colsSel, onChange: (v) => { colsSel = v; render(); } });
      addSlider(controls, { label: "Zone-Map skip (%)", min: 0, max: 95, step: 5, value: skipPct, fmt: (v) => v + "%", onChange: (v) => { skipPct = v; render(); } });
      addSlider(controls, { label: "Compression ratio (×)", min: 1, max: 10, value: comp, fmt: (v) => v + "×", onChange: (v) => { comp = v; render(); } });
      render();
    },
  });

  // 11. Vector Retrieval: PQ/HNSW/DiskANN RAM & RRF Fusion (Note 229)
  register({
    id: "vector-hnsw-rrf",
    track: "Track 3",
    lesson: "229",
    noteHref: "/knowledge/229-vector-retrieval-engines-hnsw-diskann-product-quantization-and-hybrid-search",
    title: "Vector RAM Accounting & Hybrid RRF",
    desc: "So sánh RAM cho 10M embedding 1536d giữa HNSW+FP32 và DiskANN (PQ), đồng thời tính trực tiếp Reciprocal Rank Fusion (RRF) giữa hai kênh Dense và BM25.",
    assumption: "E3: Nhầm giữa hệ thập phân (1 GB = 10^9 B) và nhị phân (GiB) hoặc quên overhead danh sách kề HNSW tầng 0 (2M × 4B/node).",
    mount({ stage, controls, metrics }) {
      const { ctx, w, h } = makeCanvas(stage, 720, 300);
      let pqM = 64, rDenseA = 1, rBm25A = 10, rDenseB = 2, rBm25B = 2, kRrf = 60;
      function render() {
        const cols = themeColors();
        ctx.fillStyle = cols.bg; ctx.fillRect(0, 0, w, h);
        const hnswGraphGB = (10e6 * (128 + 64 / 15)) / 1e9;
        const hnswTotal = 61.44 + hnswGraphGB;
        const diskRam = (10e6 * pqM) / 1e9;
        const rrfA = 1 / (kRrf + rDenseA) + 1 / (kRrf + rBm25A);
        const rrfB = 1 / (kRrf + rDenseB) + 1 / (kRrf + rBm25B);

        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText("1. RAM Footprint: 10M × 1536d FP32 Vectors (Decimal GB)", 24, 28);
        const bar = (y, lbl, v, maxV, c) => {
          ctx.fillStyle = cols.muted; ctx.font = "11.5px ui-monospace, monospace"; ctx.fillText(lbl, 24, y + 15);
          ctx.fillStyle = c; ctx.fillRect(210, y, Math.max(4, (v / maxV) * 390), 20);
          ctx.fillStyle = cols.text; ctx.fillText(v.toFixed(2) + " GB", 220 + Math.max(4, (v / maxV) * 390), y + 15);
        };
        bar(48, "HNSW (M=16) + FP32", hnswTotal, 70, cols.red);
        bar(82, "Flat Raw FP32", 61.44, 70, cols.orange);
        bar(116, `DiskANN RAM (PQ M=${pqM})`, diskRam, 70, cols.green);

        ctx.fillStyle = cols.text; ctx.font = "bold 13px ui-sans-serif, sans-serif";
        ctx.fillText(`2. Reciprocal Rank Fusion (k = ${kRrf}): 1/(k+r_dense) + 1/(k+r_bm25)`, 24, 178);
        const maxR = Math.max(rrfA, rrfB, 0.01);
        bar(198, `Doc A (#${rDenseA}, #${rBm25A})`, rrfA * 100, maxR * 120, rrfA >= rrfB ? cols.green : cols.blue);
        bar(232, `Doc B (#${rDenseB}, #${rBm25B})`, rrfB * 100, maxR * 120, rrfB > rrfA ? cols.green : cols.blue);
        ctx.fillStyle = cols.text; ctx.font = "11.5px ui-monospace, monospace";
        ctx.fillText(`Exact RRF: A=${rrfA.toFixed(6)}  |  B=${rrfB.toFixed(6)}  → Winner: ${rrfA > rrfB ? "Doc A" : rrfB > rrfA ? "Doc B" : "Tie"}`, 24, 280);

        setMetrics(metrics, [
          { k: "HNSW + FP32 RAM", v: hnswTotal.toFixed(2) + " GB", cls: "bad" },
          { k: "DiskANN PQ RAM", v: diskRam.toFixed(2) + " GB", cls: "good" },
          { k: "RAM Savings", v: (hnswTotal / diskRam).toFixed(2) + "×", cls: "good" },
          { k: "RRF Winner", v: rrfA > rrfB ? `A (${rrfA.toFixed(5)})` : `B (${rrfB.toFixed(5)})` },
        ]);
      }
      addSlider(controls, { label: "PQ bytes/vector (M)", min: 16, max: 128, step: 16, value: pqM, onChange: (v) => { pqM = v; render(); } });
      addSlider(controls, { label: "RRF constant k", min: 1, max: 100, value: kRrf, onChange: (v) => { kRrf = v; render(); } });
      addSlider(controls, { label: "Doc A Dense / BM25 rank", min: 1, max: 20, value: rBm25A, fmt: (v) => `#1 / #${v}`, onChange: (v) => { rBm25A = v; render(); } });
      addSlider(controls, { label: "Doc B equal ranks", min: 1, max: 15, value: rDenseB, fmt: (v) => `#${v} / #${v}`, onChange: (v) => { rDenseB = v; rBm25B = v; render(); } });
      render();
    },
  });
})();
