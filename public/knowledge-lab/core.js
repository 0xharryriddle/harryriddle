/* Shared offline simulation registry, deterministic PRNG, and Canvas/DOM helpers. */
window.HLE = (function () {
  const sims = [];
  const tracks = [
    { id: "ALL", label: "Tất cả (32)" },
    { id: "Track 3", label: "T3: Distributed" },
    { id: "Track 2", label: "T2: Math/Quant" },
    { id: "Track 4", label: "T4: AI/GPU" },
    { id: "Track 1", label: "T1: Fintech/Rust" },
    { id: "Track 5", label: "T5: AI-Era" },
    { id: "Track 6", label: "T6: Learning OS" },
  ];

  function register(sim) {
    sims.push(sim);
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gauss(rng) {
    const u1 = Math.max(1e-12, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  function normCdf(z) {
    // Abramowitz-Stegun erf approximation (max error ~1.5e-7)
    const sign = z < 0 ? -1 : 1;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
    return 0.5 * (1 + sign * y);
  }

  function themeColors() {
    const light = document.documentElement.getAttribute("data-theme") === "light";
    return light
      ? {
          bg: "#ffffff",
          bg2: "#f1f5f9",
          grid: "#cbd5e1",
          axis: "#475569",
          text: "#0f172a",
          muted: "#64748b",
          blue: "#0284c7",
          green: "#059669",
          orange: "#d97706",
          red: "#dc2626",
          purple: "#7c3aed",
        }
      : {
          bg: "#0f172a",
          bg2: "#1e293b",
          grid: "#334155",
          axis: "#94a3b8",
          text: "#e2e8f0",
          muted: "#94a3b8",
          blue: "#38bdf8",
          green: "#34d399",
          orange: "#fbbf24",
          red: "#f87171",
          purple: "#c084fc",
        };
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v);
      }
    }
    if (children) {
      for (const c of children) {
        if (c == null) continue;
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  function makeCanvas(container, w = 720, h = 360) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    container.appendChild(c);
    return { canvas: c, ctx: c.getContext("2d"), w, h };
  }

  function drawAxes(ctx, pad, w, h, title, xLabel, yLabel, cols) {
    ctx.fillStyle = cols.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = cols.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gx = pad.l + ((w - pad.l - pad.r) * i) / 5;
      const gy = pad.t + ((h - pad.t - pad.b) * i) / 5;
      ctx.beginPath();
      ctx.moveTo(gx, pad.t);
      ctx.lineTo(gx, h - pad.b);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(w - pad.r, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = cols.axis;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l, h - pad.b);
    ctx.lineTo(w - pad.r, h - pad.b);
    ctx.stroke();
    ctx.fillStyle = cols.text;
    ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(title, pad.l, 22);
    ctx.fillStyle = cols.muted;
    ctx.font = "11.5px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(xLabel, (pad.l + w - pad.r) / 2, h - 8);
    ctx.save();
    ctx.translate(15, (pad.t + h - pad.b) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }

  function addSlider(parent, opts) {
    const valSpan = el("span", { class: "val", text: opts.fmt ? opts.fmt(opts.value) : String(opts.value) });
    const input = el("input", {
      type: "range",
      min: opts.min,
      max: opts.max,
      step: opts.step ?? 1,
      value: opts.value,
    });
    input.addEventListener("input", () => {
      const v = Number(input.value);
      valSpan.textContent = opts.fmt ? opts.fmt(v) : String(v);
      opts.onChange(v);
    });
    const row = el("div", { class: "ctrl-row" }, [
      el("div", { class: "ctrl-label" }, [el("span", { text: opts.label }), valSpan]),
      input,
    ]);
    parent.appendChild(row);
    input.setValue = (v) => {
      input.value = String(v);
      valSpan.textContent = opts.fmt ? opts.fmt(Number(v)) : String(v);
    };
    return input;
  }

  function addSelect(parent, label, options, value, onChange) {
    const sel = el("select");
    for (const o of options) {
      const opt = el("option", { value: o.value, text: o.label });
      if (String(o.value) === String(value)) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener("change", () => onChange(sel.value));
    parent.appendChild(el("div", { class: "ctrl-row" }, [el("div", { class: "ctrl-label" }, [el("span", { text: label })]), sel]));
    sel.setValue = (v) => {
      sel.value = String(v);
    };
    return sel;
  }

  function addToggle(parent, label, checked, onChange) {
    const inp = el("input", { type: "checkbox" });
    inp.checked = !!checked;
    inp.addEventListener("change", () => onChange(inp.checked));
    parent.appendChild(el("label", { class: "check-row" }, [inp, el("span", { text: label })]));
    return inp;
  }

  function addButtons(parent, buttons) {
    const row = el("div", { class: "btn-row" });
    for (const b of buttons) {
      row.appendChild(el("button", { class: "btn " + (b.cls || ""), type: "button", text: b.label, onclick: b.onClick }));
    }
    parent.appendChild(row);
    return row;
  }

  function setMetrics(parent, items) {
    parent.innerHTML = "";
    for (const it of items) {
      parent.appendChild(
        el("div", { class: "metric-box" }, [
          el("div", { class: "metric-k", text: it.k }),
          el("div", { class: "metric-v " + (it.cls || ""), text: it.v }),
        ])
      );
    }
  }

  return { sims, tracks, register, mulberry32, gauss, normCdf, themeColors, el, makeCanvas, drawAxes, addSlider, addSelect, addToggle, addButtons, setMetrics };
})();
