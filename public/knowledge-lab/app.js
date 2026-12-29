/* Router, sidebar search/filter, theme toggle, and simulation mount lifecycle. */
(function () {
  const { sims, tracks, el } = window.HLE;
  const sidebar = document.getElementById("sidebar");
  const trackPills = document.getElementById("track-pills");
  const simList = document.getElementById("sim-list");
  const searchInput = document.getElementById("sim-search");
  const activeTrackPill = document.getElementById("active-track-pill");
  const activeTitle = document.getElementById("active-title");
  const activeDesc = document.getElementById("active-desc");
  const noteLink = document.getElementById("note-link");
  const stage = document.getElementById("sim-stage");
  const controls = document.getElementById("sim-controls");
  const metrics = document.getElementById("sim-metrics");
  const assumption = document.getElementById("sim-assumption");
  const countLabel = document.getElementById("sim-count-label");

  let selectedTrack = "ALL";
  let activeSim = null;
  let cleanupFn = null;

  function filteredSims() {
    const q = (searchInput.value || "").trim().toLowerCase();
    return sims.filter((s) => {
      if (selectedTrack !== "ALL" && s.track !== selectedTrack) return false;
      if (!q) return true;
      const hay = `${s.id} ${s.title} ${s.lesson} ${s.track} ${s.desc}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderTracks() {
    trackPills.innerHTML = "";
    for (const t of tracks) {
      const btn = el("button", {
        class: "track-btn" + (selectedTrack === t.id ? " active" : ""),
        type: "button",
        text: t.label,
        onclick: () => {
          selectedTrack = t.id;
          renderTracks();
          renderList();
        },
      });
      trackPills.appendChild(btn);
    }
  }

  function renderList() {
    const list = filteredSims();
    simList.innerHTML = "";
    for (const s of list) {
      const btn = el(
        "button",
        {
          class: "sim-item" + (activeSim && activeSim.id === s.id ? " active" : ""),
          type: "button",
          onclick: () => {
            location.hash = `sim=${s.id}`;
            selectSim(s.id);
            sidebar.classList.remove("open");
          },
        },
        [
          el("div", { class: "sim-item-top" }, [el("span", { text: s.title })]),
          el("div", { class: "sim-item-meta", text: `${s.track} · Note ${s.lesson}` }),
        ]
      );
      simList.appendChild(btn);
    }
    countLabel.textContent = `${list.length} / ${sims.length} simulations shown`;
  }

  function selectSim(id) {
    const sim = sims.find((s) => s.id === id) || sims[0];
    if (!sim) return;
    if (typeof cleanupFn === "function") {
      cleanupFn();
      cleanupFn = null;
    }
    activeSim = sim;
    activeTrackPill.textContent = `${sim.track} · ${sim.lesson}`;
    activeTitle.textContent = sim.title;
    activeDesc.textContent = sim.desc;
    assumption.textContent = sim.assumption;
    noteLink.href = sim.noteHref || "/knowledge";
    stage.innerHTML = "";
    controls.innerHTML = "";
    metrics.innerHTML = "";
    const ret = sim.mount({ stage, controls, metrics });
    if (typeof ret === "function") cleanupFn = ret;
    renderList();
  }

  function bootFromHash() {
    const params = new URLSearchParams(location.search);
    const m = location.hash.match(/sim=([a-z0-9-]+)/i);
    const qSim = params.get("sim");
    if (m) selectSim(m[1]);
    else if (qSim) selectSim(qSim);
    else selectSim("clocks-ntp");
  }

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    document.documentElement.setAttribute("data-theme", cur === "dark" ? "light" : "dark");
    if (activeSim) selectSim(activeSim.id);
  });

  document.getElementById("menu-toggle").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  searchInput.addEventListener("input", renderList);
  window.addEventListener("hashchange", bootFromHash);

  renderTracks();
  bootFromHash();
})();
