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

  const menu = document.getElementById("menu-toggle");
  const drawer = document.getElementById("sim-drawer");
  const mobile = window.matchMedia("(max-width: 980px)");

  function placeSidebar() {
    if (mobile.matches) {
      if (sidebar.contains(document.activeElement)) menu.focus();
      drawer.appendChild(sidebar);
    } else {
      const restoreFocus = drawer.open || document.activeElement === menu;
      drawer.close();
      drawer.before(sidebar);
      if (restoreFocus) activeTitle.focus();
    }
  }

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
        class: "track-btn",
        type: "button",
        text: t.label,
        "aria-pressed": selectedTrack === t.id,
        onclick: () => {
          if (selectedTrack === t.id) return;
          trackPills.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
          selectedTrack = t.id;
          btn.setAttribute("aria-pressed", "true");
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
          class: "sim-item",
          type: "button",
          "aria-current": activeSim === s,
          onclick: () => {
            if (drawer.open) drawer.close();
            location.hash = `sim=${s.id}`;
            selectSim(s.id);
            activeTitle.focus();
          },
        },
        [
          el("div", { class: "sim-item-top" }, [el("span", { text: s.title })]),
          el("div", { class: "sim-item-meta", text: `${s.track} · Note ${s.lesson}` }),
        ]
      );
      simList.appendChild(btn);
    }
    countLabel.textContent = list.length ? `${list.length} / ${sims.length} ngoại tuyến` : "Không có kết quả";
  }

  function selectSim(id) {
    const sim = sims.find((s) => s.id === id) || sims[0];
    if (!sim || activeSim === sim) return;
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

  const themeToggle = document.getElementById("theme-toggle");
  if (window.self !== window.top) {
    themeToggle.remove();
    document.getElementById("gallery-link").remove();
  } else {
    themeToggle.addEventListener("click", () => {
      const root = document.documentElement;
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    });
  }

  menu.addEventListener("click", () => {
    // Native dialogs restore the previously focused element, even on browsers that don't focus tapped buttons.
    menu.focus({ preventScroll: true });
    drawer.showModal();
    menu.setAttribute("aria-expanded", "true");
    searchInput.focus();
  });
  drawer.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.isComposing) {
      event.preventDefault();
      drawer.close();
    }
  });
  drawer.addEventListener("close", () => menu.setAttribute("aria-expanded", "false"));
  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });
  document.getElementById("menu-close").addEventListener("click", () => drawer.close());
  mobile.addEventListener("change", placeSidebar);
  searchInput.addEventListener("input", renderList);
  window.addEventListener("hashchange", bootFromHash);

  renderTracks();
  placeSidebar();
  bootFromHash();
})();
