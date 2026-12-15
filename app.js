(() => {
  "use strict";

  const config = window.ROVERSI_SITE || {};
  const datasets = {
    rca: {
      label: "Industrial RCA",
      initial: 50.44,
      retention: "76.8%",
      note: "Industrial RCA: 148 clean-feedback observations; the noisy stream adds 48 feedback variants. Evaluation uses 76 test cases, with three inference runs per fixed agent.",
      scores: [
        ["GEPA", 53.95, 57.24],
        ["ACE", 58.99, 61.18],
        ["RRSI", 61.84, 70.18],
        ["Meta-Harness", 57.89, 67.98],
        ["DREAM-RSI", 55.92, 61.84],
        ["RoVeRSI", 64.25, 68.42],
      ],
      ablations: [
        ["RoVeRSI", 64.25, 68.42],
        ["Without verification", 62.28, 69.30],
        ["Without monitoring", 64.25, 68.42],
        ["Without both", 58.77, 72.15],
      ],
    },
    banking: {
      label: "ServeLearnBench Banking L1",
      initial: 49.44,
      retention: "89.5%",
      note: "Banking L1: the same 336 tasks in four windows. The noisy setting replaces 28 feedback references (8.3%). Scores aggregate the 178 window-specific test tasks, using correct references.",
      scores: [
        ["GEPA", 69.10, 93.26],
        ["ACE", 52.81, 52.81],
        ["RRSI", 70.22, 84.83],
        ["Meta-Harness", 88.20, 98.31],
        ["DREAM-RSI", 89.89, 98.31],
        ["RoVeRSI", 92.70, 97.75],
      ],
      ablations: [
        ["RoVeRSI", 92.70, 97.75],
        ["Without verification", 85.96, 98.88],
        ["Without monitoring", 91.01, 97.75],
        ["Without both", 86.52, 98.88],
      ],
    },
  };

  document.querySelectorAll("[data-paper-link]").forEach((link) => {
    if (config.paperUrl) {
      link.href = config.paperUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.removeAttribute("aria-disabled");
      link.removeAttribute("tabindex");
      link.removeAttribute("title");
    } else {
      link.removeAttribute("href");
      link.removeAttribute("target");
      link.removeAttribute("rel");
      link.setAttribute("aria-disabled", "true");
      link.setAttribute("tabindex", "-1");
      link.title = "Paper link coming soon";
    }
  });
  document.querySelectorAll("[data-contact-link]").forEach((link) => {
    if (config.contactEmail) link.href = `mailto:${config.contactEmail}`;
  });

  const codeLink = document.getElementById("code-link");
  if (config.codeUrl) {
    codeLink.href = config.codeUrl;
    codeLink.target = "_blank";
    codeLink.rel = "noopener";
    codeLink.removeAttribute("aria-disabled");
    codeLink.title = "View the source code";
    codeLink.querySelector(".coming-soon").remove();
  } else {
    codeLink.addEventListener("click", (event) => event.preventDefault());
  }
  if (config.arxivUrl) {
    document.querySelectorAll(".arxiv-link").forEach((link) => {
      link.href = config.arxivUrl;
      link.hidden = false;
    });
  }

  function renderScores(key) {
    const data = datasets[key];
    const chart = document.getElementById("score-chart");
    chart.setAttribute("aria-label", `Clean and noisy feedback scores by method on ${data.label}`);
    chart.replaceChildren();
    const scale = document.createElement("div");
    scale.className = "chart-scale";
    [0, 25, 50, 75, 100].forEach((value) => {
      const tick = document.createElement("span");
      tick.textContent = value;
      scale.append(tick);
    });
    chart.append(scale);
    data.scores.forEach(([method, noisy, clean]) => {
      const row = document.createElement("div");
      const ours = method === "RoVeRSI";
      row.className = `score-row${ours ? " score-row-ours" : ""}`;
      const label = document.createElement("span");
      label.className = `score-row-label${ours ? " brand" : ""}`;
      label.textContent = method;
      const tracks = document.createElement("div");
      tracks.className = "score-tracks";
      [[noisy, "noisy"], [clean, "clean"]].forEach(([score, condition]) => {
        const track = document.createElement("div");
        track.className = "score-track";
        const bar = document.createElement("span");
        bar.className = `score-bar ${condition}`;
        bar.style.setProperty("--score", `${score}%`);
        bar.title = `${method}, ${condition} feedback: ${score.toFixed(2)}`;
        const value = document.createElement("span");
        value.className = "score-value";
        value.textContent = score.toFixed(2);
        bar.append(value);
        track.append(bar);
        tracks.append(track);
      });
      row.append(label, tracks);
      chart.append(row);
    });
    const axisLabel = document.createElement("p");
    axisLabel.className = "chart-axis-label";
    axisLabel.textContent = "Test score (mean score \u00d7 100)";
    chart.append(axisLabel);
    const ours = data.scores.find(([name]) => name === "RoVeRSI");
    const bestBaseline = Math.max(...data.scores.filter(([name]) => name !== "RoVeRSI").map((row) => row[1]));
    document.getElementById("result-dataset").textContent = data.label.toUpperCase();
    document.getElementById("result-score").textContent = ours[1].toFixed(2);
    document.getElementById("result-margin").textContent = `+${(ours[1] - bestBaseline).toFixed(2)} points`;
    document.getElementById("result-retention").textContent = data.retention;
    document.getElementById("initial-score").textContent = data.initial.toFixed(2);
    document.getElementById("dataset-note").textContent = data.note;
    document.querySelectorAll("[data-dataset]").forEach((button) => {
      const selected = button.dataset.dataset === key;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderAblations(key) {
    const data = datasets[key].ablations;
    const body = document.getElementById("ablation-body");
    body.replaceChildren();
    data.forEach(([name, noisy, clean], index) => {
      const row = document.createElement("tr");
      if (index === 0) row.className = "our-row";
      const label = document.createElement("th");
      label.scope = "row";
      label.className = index === 0 ? "brand" : "variant-name";
      label.textContent = name;
      row.append(label);
      [noisy, clean].forEach((score, condition) => {
        const cell = document.createElement("td");
        cell.append(document.createTextNode(score.toFixed(2)));
        if (index !== 0) {
          const change = Number((score - data[0][condition + 1]).toFixed(2));
          const delta = document.createElement("span");
          delta.className = `delta delta-${change < 0 ? "negative" : change > 0 ? "positive" : "neutral"}`;
          delta.textContent = `(${change > 0 ? "+" : ""}${change.toFixed(2)})`;
          cell.append(delta);
        }
        row.append(cell);
      });
      body.append(row);
    });
    document.querySelectorAll("[data-ablation]").forEach((button) => {
      const selected = button.dataset.ablation === key;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  document.querySelectorAll("[data-dataset]").forEach((button) => {
    button.addEventListener("click", () => renderScores(button.dataset.dataset));
  });
  document.querySelectorAll("[data-ablation]").forEach((button) => {
    button.addEventListener("click", () => renderAblations(button.dataset.ablation));
  });
  renderScores("rca");
  renderAblations("rca");

  const stageTabs = [...document.querySelectorAll("[data-stage]")];
  function selectStage(selected, focus = false) {
    stageTabs.forEach((tab) => {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(`stage-${tab.dataset.stage}`).hidden = !active;
    });
    if (focus) selected.focus();
  }
  stageTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectStage(tab));
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % stageTabs.length;
      if (event.key === "ArrowLeft") next = (index + stageTabs.length - 1) % stageTabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = stageTabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        selectStage(stageTabs[next], true);
      }
    });
  });

  const themeToggle = document.getElementById("theme-toggle");
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} theme`);
    themeToggle.title = themeToggle.getAttribute("aria-label");
    themeToggle.innerHTML = `<i data-lucide="${dark ? "sun" : "moon"}" aria-hidden="true"></i>`;
    document.querySelector('meta[name="theme-color"]').content = dark ? "#171d1b" : "#fcfdfc";
    if (window.lucide) window.lucide.createIcons();
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem("roversi-theme") || "light"; } catch (_) { /* Private file contexts may disable storage. */ }
  applyTheme(savedTheme === "dark" ? "dark" : "light");
  themeToggle.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try { localStorage.setItem("roversi-theme", theme); } catch (_) { /* The selected theme still applies for this visit. */ }
  });

  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("nav-links");
  function closeMenu() {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });

  const dialog = document.getElementById("figure-dialog");
  const dialogImage = document.getElementById("dialog-image");
  let figureTrigger;
  document.querySelectorAll("[data-zoom]").forEach((button) => {
    button.addEventListener("click", () => {
      figureTrigger = button;
      dialogImage.src = button.dataset.zoom;
      dialogImage.alt = button.querySelector("img").alt;
      document.getElementById("dialog-caption").textContent = button.dataset.caption;
      document.getElementById("dialog-title").textContent = button.getAttribute("aria-label").replace(/^Enlarge (the )?/, "");
      dialog.showModal();
      document.body.classList.add("dialog-open");
    });
  });
  document.getElementById("close-figure").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    if (figureTrigger) figureTrigger.focus({ preventScroll: true });
  });

  async function copyCitation() {
    const text = document.getElementById("bibtex").textContent;
    const status = document.getElementById("copy-status");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.append(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      document.getElementById("copy-citation").focus({ preventScroll: true });
      if (!copied) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(document.getElementById("bibtex"));
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Citation selected";
        return;
      }
    }
    status.textContent = "Copied";
    window.setTimeout(() => { status.textContent = ""; }, 2400);
  }
  document.getElementById("copy-citation").addEventListener("click", copyCitation);

  if ("IntersectionObserver" in window) {
    const sections = [...document.querySelectorAll("main > section[id]")];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        nav.querySelectorAll("a").forEach((link) => {
          const current = link.hash === `#${entry.target.id}`;
          link.classList.toggle("active", current);
          if (current) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-15% 0px -65% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }
})();
