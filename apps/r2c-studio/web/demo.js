/* R2C Studio demo layer (Wizard of Oz).
 *
 * Loaded after app.js. It keeps the real app underneath (saved runs, the run
 * panel, settings) and scripts the parts that need to be reliable in a live
 * demo: picking a folder, a one-click run that shows progress, and a chat
 * with visible agent steps and follow-up prompts.
 *
 * Off by default. Open the app with ?demo to turn it on for a rehearsed demo.
 * ?pace=fast makes the simulated run about 10x faster for rehearsal.
 */

const DEMO = new URLSearchParams(location.search).has("demo");
// Demo pace: the simulated run plays about 6.5x faster than the real one
// (roughly 3 minutes end to end). ?pace=fast is about 10x, ?pace=real is 1x.
const PACE = { fast: 0.1, real: 1 }[new URLSearchParams(location.search).get("pace")] ?? 0.15;

if (DEMO) (() => {
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("r2c-demo-" + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("r2c-demo-" + k, JSON.stringify(v)); } catch {} },
    clear() { try { Object.keys(localStorage).filter((k) => k.startsWith("r2c-demo-")).forEach((k) => localStorage.removeItem(k)); } catch {} },
  };

  // Bump to clear the simulated run and its conversations in every browser
  // on next load. The open folder is kept.
  const RUNS_EPOCH = 2;
  if (store.get("runsEpoch", 0) !== RUNS_EPOCH) {
    ["sim", "chats", "current", "chatOpen", "picked", "serverChat"].forEach((k) => { try { localStorage.removeItem("r2c-demo-" + k); } catch {} });
    store.set("runsEpoch", RUNS_EPOCH);
  }

  /* ---------- Demo content ---------- */

  const FOLDERS = [
    { path: "~/research/active-learning", name: "active-learning", note: "2 papers · 3 saved runs" },
    { path: "~/research/forecasting", name: "forecasting", note: "2 papers" },
    { path: "~/honda/r2c-evals", name: "r2c-evals", note: "Empty" },
  ];
  const FAKE_PAPERS = {
    "~/research/forecasting": [
      { slug: "dlinear-forecasting", title: "Are Transformers Effective for Time Series Forecasting?", md: false, pdf: true, ready: true, note: "", runs: [], last_label: null, live: false },
      { slug: "temporal-fusion-transformer", title: "Temporal Fusion Transformers for Multi-horizon Time Series Forecasting", md: false, pdf: true, ready: true, note: "", runs: [], last_label: null, live: false },
    ],
    "~/honda/r2c-evals": [],
  };

  // Stage names, official labels, and durations (seconds) from 99P's saved
  // Terra run, so the simulated run matches what R2C's own run view shows
  // (21m 29s in total). Stages that took under 2 seconds get a few, so the
  // progress is visible.
  const STAGES = [
    ["stage_0", "Read the paper", "Stage 0 - Setup & Paper Ingestion", 3],
    ["stage_1", "Map the method", "Stage 1 - Paper Decomposition & Method Analysis", 174],
    ["stage_1x", "Explain the method", "Stage 1.x - Method Explanation (METHOD.md)", 141],
    ["stage_2a", "Scaffold package", "Stage 2.a - Package Scaffold", 3],
    ["stage_2b", "Model and training", "Stage 2.b - Architecture & Training", 158],
    ["stage_2c", "Method code", "Stage 2.c - Method Implementation", 117],
    ["stage_2d", "Finalize package", "Stage 2.d - Package Finalization", 454],
    ["stage_2x", "Derive parameters", "Stage 2.x - Parameter Derivation", 34],
    ["stage_3a", "Write notebook", "Stage 3.a - Notebook Authoring", 142],
    ["stage_3b", "Render notebook", "Stage 3.b - Notebook Rendering", 3],
    ["stage_3c", "Run notebook", "Stage 3.c - Smoke Execution", 37],
    ["stage_4", "Fidelity review", "Stage 4 - Paper-Fidelity Review", 26],
    ["stage_5", "Verify and report", "Stage 5 - Findings Routing", 30],
  ];
  // Stage notes as R2C's run view words them.
  const STAGE_NOTES = {
    stage_0: "paper.md present", stage_1: "analyzer + paper_map + feasibility + review clean",
    stage_1x: "METHOD.md generated", stage_2a: "scaffolder + validator clean",
    stage_2b: "architecture-coder + validator + review clean", stage_2c: "method-coder + validator + review clean",
    stage_2d: "init_finalizer + import validation + arch contract + dry-run clean + element tests",
    stage_2x: "derive_params + validator + review clean", stage_3a: "notebook-generator + render + validator + review clean",
    stage_3b: "notebook rendered", stage_3c: "smoke run passed", stage_4: "fidelity review clean", stage_5: "findings routed",
  };
  const LOG_LINES = {
    stage_0: ["[stage_0] parsing input_papers/{slug}.md", "[stage_0] paper.md written (markdown input, no PDF conversion needed)"],
    stage_1: ["[stage_1] dispatch r2c-decomposer", "[stage_1] paper_map.json: sections, claims, and method elements mapped", "[stage_1] validate_paper_map.py passed", "[stage_1] dispatch r2c-method-analyzer", "[stage_1] taxonomy match: TE-TS/active_learning (Bayesian acquisition)", "[stage_1] validate_method_spec.py --strict passed", "[stage_1] dispatch r2c-stage-reviewer"],
    stage_1x: ["[stage_1x] dispatch r2c-method-explainer (section 1 of 6)", "[stage_1x] dispatch r2c-method-explainer (section 2 of 6)", "[stage_1x] explanation math sanity checks running"],
    stage_2a: ["[stage_2a] scaffolding method/ from paradigms/supervised_ml"],
    stage_2b: ["[stage_2b] dispatch r2c-architecture-coder", "[stage_2b] model.py and training.py written", "[stage_2b] architecture contract check passed"],
    stage_2c: ["[stage_2c] dispatch r2c-method-coder", "[stage_2c] method.py written", "[stage_2c] package imports cleanly"],
    stage_2d: ["[stage_2d] finalizing __init__.py exports", "[stage_2d] dispatch r2c-test-generator", "[stage_2d] element tests written"],
    stage_2x: ["[stage_2x] deriving demo-scale parameters"],
    stage_3a: ["[stage_3a] dispatch r2c-notebook-generator", "[stage_3a] notebook_draft.py written"],
    stage_3b: ["[stage_3b] rendering notebook.ipynb"],
    stage_3c: ["[stage_3c] smoke-running notebook end to end", "[stage_3c] round 1 of 6 complete", "[stage_3c] round 3 of 6 complete"],
    stage_4: ["[stage_4] dispatch r2c-paper-fidelity-reviewer"],
    stage_5: ["[stage_5] running behavioral probes", "[stage_5] routing findings, deriving delivery label"],
  };

  const demo = {
    folder: store.get("folder", null),
    picked: store.get("picked", []),
    sim: store.get("sim", null),          // { slug, title, startedAt, model }
    chats: store.get("chats", {}),        // key -> { title, messages: [], runId }
    current: store.get("current", null),
    chatOpen: store.get("chatOpen", false),
    serverChatId: store.get("serverChat", null),
    playing: false,
  };
  // demo.chat is the conversation on screen.
  Object.defineProperty(demo, "chat", {
    get() { return demo.chats[demo.current] || null; },
    set(v) { demo.chats[demo.current || "free"] = v; if (!demo.current) demo.current = "free"; },
  });
  const save = () => { store.set("chatOpen", !!demo.chatOpen); store.set("chats", demo.chats); store.set("current", demo.current); store.set("picked", demo.picked); store.set("folder", demo.folder); store.set("sim", demo.sim); store.set("serverChat", demo.serverChatId); };

  /* ---------- Simulated run ---------- */

  function simProgress() {
    const s = demo.sim;
    if (!s) return null;
    // Hold just before the end: the demo shows a run in progress, and the
    // finished output comes from the saved runs.
    const total = STAGES.reduce((n, x) => n + x[3], 0);
    let t = Math.min((Date.now() - s.startedAt) / 1000 / PACE, total - 15);
    let done = 0;
    const stages = STAGES.map(([id, name, blurb, dur]) => {
      let status = "pending", spent = 0;
      if (t >= dur) { status = "completed"; spent = dur; t -= dur; done += 1; }
      else if (t >= 0) { status = "running"; spent = t; t = -1; }
      return { id, name, blurb, status, duration_s: Math.round(spent) };
    });
    const finished = done >= STAGES.length;
    return { stages, done: Math.min(done, STAGES.length - 1), finished };
  }

  function simSummary() {
    const p = simProgress();
    if (!p) return null;
    const s = demo.sim;
    const cur = p.stages.find((x) => x.status === "running") || p.stages[p.stages.length - 1];
    return {
      id: `sim:${s.slug}`, kind: "live", folder: s.slug, slug: s.slug, paper_title: s.title,
      status: "running", label: null, stages_done: p.done, stages_total: STAGES.length,
      current_stage: cur.name, started_at: new Date(s.startedAt).toISOString(),
      attempt_started_at: new Date(s.startedAt).toISOString(),
      updated_at: new Date(s.startedAt).toISOString(),
      elapsed_s: null, model: s.model, cost_usd: 0, halt: null,
      path: `r2c_runs/${s.slug}`,
    };
  }

  function simRunData() {
    const sum = simSummary();
    const p = simProgress();
    return {
      ...sum, paper: { title: sum.paper_title }, stages: p.stages,
      totals: { dispatches_completed: p.done * 3, halts: 0 },
      probe_counts: {}, demo_verdict: {}, claims_tally: {}, claims: [], checks: [], events: [],
      docs: { report: "", method: "", assumptions: "", deferred: "", known_issues: "" },
      code_files: [], tests: [], notebook: [],
      has: { method: false, code: false, notebook: false, report: false, assumptions: false },
    };
  }

  function simLog() {
    const p = simProgress();
    if (!p) return "";
    const lines = ["R2C driver started (--paper " + demo.sim.slug + ")"];
    for (const st of p.stages) {
      if (st.status === "pending") break;
      const all = LOG_LINES[st.id] || [];
      const n = st.status === "completed" ? all.length : Math.max(1, Math.ceil(all.length * Math.min(1, st.duration_s / (STAGES.find((x) => x[0] === st.id)[3] || 1))));
      lines.push(...all.slice(0, n).map((l) => l.replace("{slug}", demo.sim.slug)));
      if (st.status === "completed") lines.push(`[${st.id}] completed in ${fmtTime(st.duration_s)}: ${STAGE_NOTES[st.id] || "clean"}`);
    }
    return lines.slice(-14).join("\n");
  }

  /* ---------- Overrides: data ---------- */

  const realRefresh = refreshState;
  refreshState = async function () {
    await realRefresh();
    if (demo.folder === FOLDERS[0].path) {
      state.runs = state.runs.filter((r) => r.kind === "history");
    } else {
      state.papers = demo.folder ? (FAKE_PAPERS[demo.folder] || []).map((p) => ({ ...p })) : [];
      state.runs = [];
    }
    const sim = simSummary();
    if (sim && demo.sim.folder === demo.folder) {
      state.runs = [sim, ...state.runs];
      const p = state.papers.find((x) => x.slug === sim.slug);
      if (p) { p.live = true; p.runs = [sim.id, ...p.runs]; }
    }
    // Paper rows count only the runs shown in the demo.
    const LABEL_RANK = { verified: 4, draft: 3, uncertified: 2, explanation_only: 1 };
    for (const p of state.papers) {
      const rs = state.runs.filter((r) => r.slug === p.slug);
      p.runs = rs.map((r) => r.id);
      p.last_label = rs.filter((r) => r.label).sort((a, b) => (LABEL_RANK[b.label] || 0) - (LABEL_RANK[a.label] || 0))[0]?.label || null;
    }
    state.workspace = demo.folder || "";
    // Nothing is selected until the user picks.
    state.selected = (demo.picked || []).filter((s) => state.papers.some((p) => p.slug === s));
    state.queue = [];
  };

  const realLoadRun = loadRun;
  loadRun = async function (id) {
    if (id && id.startsWith("sim:")) {
      state.run = demo.sim ? simRunData() : null;
      return;
    }
    return realLoadRun(id);
  };

  // The simulated engine log is shown in the panel only. Keeping it out of
  // shared state stops it from triggering full-screen redraws.
  const realOverviewRunning = overviewRunning;
  overviewRunning = function (r) {
    if (!r.id?.startsWith("sim:")) return realOverviewRunning(r);
    const keep = state.logText;
    state.logText = simLog();
    const html = realOverviewRunning(r);
    state.logText = keep;
    return html;
  };

  /* ---------- Overrides: shell ---------- */

  views.unshift({ id: "home", title: "Home", icon: "home", sidebar: () => sidebarSessions() });
  ICON_PATHS.home = '<path d="M3.5 9.5L10 4l6.5 5.5"/><path d="M5.5 8.5V16h9V8.5"/>';

  const realTopbar = renderTopbar;
  renderTopbar = function () {
    realTopbar();
    $("#workspaceBtn").dataset.menu = "folderMenu";
    delete $("#workspaceBtn").dataset.action;
    $("#workspaceBtn").innerHTML = `${icon("folder", 15)}<span>${demo.folder ? esc(demo.folder.split("/").pop()) : "Open a folder"}</span>${chev()}`;
    if (!demo.folder) $("#paperBtn").innerHTML = `${icon("file", 15)}<span style="color:var(--faint)">No papers yet</span>`;
  };

  const realRail = renderRail;
  renderRail = function () {
    realRail();
    const home = $('#rail [data-view="home"]');
    if (home) home.classList.toggle("active", state.page === "app" && !demo.chatOpen);
    $('#rail [data-view="session"]')?.classList.toggle("active", state.page === "app" && !!demo.chatOpen);
  };

  const sessionsSidebar = function () {
    const sim = simSummary();
    const items = Object.entries(demo.chats).map(([key, c]) => `<button class="side-item ${demo.chatOpen && demo.current === key ? "active" : ""}" data-demo-chat="${esc(key)}"><span class="name">${esc(c.title)}</span>${key === "run" && sim ? `<span class="pill running">running</span>` : `<span class="meta">today</span>`}</button>`).join("");
    return `<button class="side-new" data-demo="home">${icon("plus", 15)} New conversation</button>
      <div class="side-section"><div class="side-head"><span class="side-title">Conversations</span></div>
      ${items}
      <button class="side-item" data-demo="toastOld"><span class="name">Compare Luna vs Terra runs</span><span class="meta">Sep 4</span></button>
      <button class="side-item" data-demo="toastOld"><span class="name">Is BADGE worth trying?</span><span class="meta">Sep 4</span></button>
      </div>`;
  };

  sidebarSessions = sessionsSidebar;
  views.find((v) => v.id === "session").sidebar = sessionsSidebar;

  const realMenu = menuHtml;
  menuHtml = function (id) {
    if (id === "folderMenu") {
      return `<div class="menu-h">Recent folders</div>
        ${FOLDERS.map((f) => `<button class="menu-item" data-folder="${esc(f.path)}">${icon("folder", 15)}<span><span>${esc(f.path)}</span><span class="sub">${esc(f.note)}</span></span>${demo.folder === f.path ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("")}
        <div class="menu-hr"></div>
        <button class="menu-item" data-demo="pickFolder">${icon("plus", 15)}<span>Open folder…</span><span class="right">⌘O</span></button>
        ${demo.folder ? `<button class="menu-item" data-demo="closeFolder">${icon("x", 15)}<span>Close folder</span></button>` : ""}`;
    }
    if (id === "profileMenu") {
      return realMenu(id) + `<div class="menu-hr"></div><button class="menu-item" data-demo="reset">${icon("replay", 15)}<span>Reset demo</span></button>`;
    }
    return realMenu(id);
  };

  /* ---------- Overrides: start screen ---------- */

  composerHtml = function (big = false) {
    const n = state.selected.length;
    const chip = !n ? "All papers" : n === 1 ? (paperBySlug(state.selected[0])?.title || state.selected[0]) : `${n} papers`;
    return `<div class="composer">
        <textarea id="input" rows="${big ? 2 : 1}" placeholder="Ask about a paper, a run, or the code">${esc(state.draft || "")}</textarea>
        <div class="composer-bar">
          <button class="chip" data-menu="paperMenu">${icon("attach", 14)} ${esc(chip)}</button>
          <span class="spacer"></span>
          <button class="send" data-action="send" aria-label="Send" ${demo.playing ? 'disabled style="opacity:.4"' : ""}>${icon("send")}</button>
        </div>
      </div>
      <div class="composer-hint">Enter to send · Shift+Enter for a new line</div>`;
  };

  renderStart = function () {
    const head = `<div class="pane-eyebrow" style="margin-bottom:10px">R2C Studio</div>
      <h1>Turn a paper into code.</h1>`;
    if (!demo.folder) {
      $("#center").innerHTML = `<div class="start"><div class="start-inner">
        ${head}
        <p class="lede">Open a folder of papers to begin. R2C writes its runs into the same folder, so your papers, code, and reports stay together.</p>
        <button class="btn primary" data-menu="folderMenu" style="padding:10px 16px">${icon("folder", 15)} Open a folder</button>
        <div class="section-h" style="margin-top:40px"><h3>Recent folders</h3></div>
        <div class="rows">${FOLDERS.map((f) => `<div class="row clickable" data-folder="${esc(f.path)}" style="grid-template-columns:28px 1fr auto">
          <span style="color:var(--muted)">${icon("folder", 16)}</span>
          <div><div class="t">${esc(f.path)}</div><div class="d">${esc(f.note)}</div></div><span class="act">Open</span></div>`).join("")}</div>
      </div></div>`;
      return;
    }
    const m = currentModel();
    const n = state.selected.length;
    const sim = simSummary();
    const saved = state.runs.filter((r) => r.kind === "history");
    $("#center").innerHTML = `<div class="start"><div class="start-inner">
      ${head}
      <p class="lede">Pick papers and run R2C with one click. It works in the background, and you can keep chatting while it runs.</p>

      <div class="folder-bar">${icon("folder", 15)}<span class="mono">${esc(demo.folder)}</span><button class="act" data-menu="folderMenu">Change folder</button></div>

      <div class="section-h"><h3>Papers in this folder</h3><span class="sub">${state.papers.length}</span><span style="margin-left:auto"><button class="act" style="color:var(--accent);font-size:12.5px" data-action="addPaper">${icon("upload", 13).replace("<svg", '<svg style="display:inline;vertical-align:-2px"')} Add paper</button></span></div>
      <div class="rows">${state.papers.map((p) => {
        const on = state.selected.includes(p.slug);
        const live = sim && sim.slug === p.slug;
        return `<div class="row clickable" data-pick="${esc(p.slug)}" style="grid-template-columns:22px 1fr auto">
          <span class="check ${on ? "on" : ""}" style="margin-top:2px">${on ? icon("check", 11) : ""}</span>
          <div><div class="t">${esc(p.title)}</div><div class="d">${live ? `Running now · stage ${sim.stages_done + 1} of ${sim.stages_total}` : p.runs.length ? `${p.runs.length} saved run${p.runs.length > 1 ? "s" : ""}${p.last_label ? " · best: " + esc(LABEL[p.last_label]?.short || p.last_label) : ""}` : p.pdf && !p.md ? "PDF · not run yet" : "Not run yet"}</div></div>
          <span>${live ? `<button class="pill running" data-demo-chat="run">running · open</button>` : ""}</span></div>`;
      }).join("") || `<div class="row"><span></span><div class="t" style="color:var(--muted)">No papers here yet. Add a PDF or markdown file.</div><span></span></div>`}</div>

      <div style="display:flex;align-items:center;gap:10px;margin:16px 0 34px">
        <button class="btn primary" data-demo="run" ${n ? "" : 'disabled style="opacity:.45;cursor:not-allowed"'} style="padding:10px 16px">${icon("play", 14)} ${n ? `Run R2C on ${n} paper${n > 1 ? "s" : ""}` : "Select a paper to run"}</button>
        <button class="chip" data-menu="modelMenu"><span class="dot ${m.tier === "free" ? "warn" : ""}"></span>${esc(m.name)}</button>
        <span class="thread-sub run-hint">${n > 1 ? "Runs one after another." : "About 20 minutes on a hosted model."}</span>
      </div>

      <div class="section-h"><h3>Or ask a question</h3></div>
      ${composerHtml(true)}

      ${saved.length ? `<div class="section-h" style="margin-top:34px"><h3>Saved runs</h3><span class="sub">finished deliveries in this folder</span></div>
      <div class="rows">${saved.map((r) => `<div class="row clickable" data-open-run="${esc(r.id)}" style="grid-template-columns:96px 1fr auto">
        <span>${runPill(r)}</span><div><div class="t">${esc(r.paper_title)}</div><div class="d">${esc(runSub(r))}</div></div><span class="act">Open</span></div>`).join("")}</div>` : ""}
    </div></div>`;
  };

  /* ---------- Overrides: conversation ---------- */

  const realRenderCenter = renderCenter;
  renderCenter = function () {
    if (state.page !== "app") return;
    if (!demo.chatOpen || !demo.chat) return renderStart();
    const msgs = demo.chat.messages.map(demoMessageHtml).join("");
    $("#center").innerHTML = `
      <div class="thread-head">
        <button class="icon-btn" data-action="toggleSide" title="Toggle sidebar">${icon("sidebar")}</button>
        <div style="min-width:0"><div class="thread-title">${esc(demo.chat.title)}</div>
        <div class="thread-sub">${esc(demo.folder || "")} · chat and runs share one context</div></div>
        <span class="spacer"></span>
        ${simSummary() ? `<span class="pill running">${icon("replay", 12)} run in background</span>` : ""}
      </div>
      <div class="thread" id="thread"><div class="thread-inner">${msgs}</div></div>
      <div class="composer-wrap">${composerHtml()}</div>`;
    const th = $("#thread");
    th.scrollTop = th.scrollHeight;
  };

  function stepsHtml(steps, running) {
    if (!steps?.length) return "";
    return `<div class="steps ${running ? "live" : ""}">${steps.map((s) => `<div class="step-row ${s.done ? "done" : ""}">
        <span class="step-ic">${s.done ? icon("check", 12) : '<span class="spinner"></span>'}</span>
        <span class="step-label">${esc(s.label)}</span>${s.detail ? `<span class="step-detail">${esc(s.detail)}</span>` : ""}</div>`).join("")}</div>`;
  }

  function demoMessageHtml(m, i) {
    if (m.role === "user") return `<div class="msg user">${esc(m.text)}</div>`;
    if (m.role === "event") {
      const r = runById(m.run_id);
      return `<div class="msg event">${icon("play", 12)}<span>${esc(m.text)}</span></div>${r ? runBlockHtml(r) : ""}`;
    }
    const last = i === demo.chat.messages.length - 1;
    const streaming = m.streaming;
    const steps = stepsHtml(m.steps, streaming && !m.text);
    const summary = m.steps?.length && !streaming ? `<button class="steps-toggle" data-demo-steps="${i}">${icon("check", 12)} ${m.steps.length} step${m.steps.length > 1 ? "s" : ""}${m.open ? "" : " · show"}</button>` : "";
    const body = m.text ? `<div class="md ${streaming ? "caret" : ""}">${renderMd(m.text, false)}</div>` : "";
    const follow = !streaming && last && m.followups?.length ? `<div class="suggest">${m.followups.map((q) => `<button data-demo-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>` : "";
    return `<div class="msg assistant"><div class="msg-who">R2C</div>${streaming || m.open ? steps : summary}${body}</div>${follow}`;
  }

  /* ---------- Scripted answers ---------- */

  const BADGE_ID = "history:deep-batch-active-learning (TERRA MEDIUM)";
  let badgeCode = "";
  api.get(`/api/runs/${encodeURIComponent(BADGE_ID)}`).then((r) => {
    const src = (r.code_files || []).find((f) => f.path === "method/method.py")?.content || "";
    const m = src.match(/def select_batch[\s\S]*?return kmeans_plus_plus_seeding\([^)]*\)/);
    badgeCode = m ? m[0] : "";
  }).catch(() => {});

  const stageNow = () => { const s = simSummary(); return s ? { n: s.stages_done + 1, total: s.stages_total, name: s.current_stage } : null; };

  const SCRIPTS = {
    "What is R2C doing right now?": () => {
      const s = stageNow();
      return {
        steps: [["Checking the live run", s ? `stage ${s.n} of ${s.total}` : ""], ["Reading the engine output", "last 14 lines"]],
        text: s ? `R2C is on **stage ${s.n} of ${s.total}: ${s.name}**.\n\nSo far it has read the paper and is working through it in order: first it maps the paper's sections and claims, then it explains the method, then it writes the code package, builds a tutorial notebook, runs it end to end, and finally checks the code's behavior and writes the report.\n\nYou don't need to wait. Each part shows up in the panel on the right as soon as its stage finishes. The method explanation usually comes first.`
          : "There is no run going right now. Pick a paper on the home screen and click Run R2C.",
        followups: ["What will I get at the end?", "How long will it take?"],
      };
    },
    "Explain GBALD in plain words": () => ({
      steps: [["Reading the paper", "Abstract"], ["Reading the paper", "Section 4: GBALD"], ["Reading the paper", "Algorithm 1: two-stage GBALD"]],
      text: "GBALD is a way to decide **which unlabeled examples are worth paying to label**, when labels are expensive.\n\nIt works in two stages:\n\n1. **Pick a representative starting set.** Before trusting the model, it chooses a small \"core-set\" that covers the data well. It searches along the surface of an ellipsoid rather than a sphere, which keeps it from picking odd examples out at the edges of the data.\n2. **Then ask the model where it is unsure.** With that starting set, it trains a model and picks the examples the model disagrees with itself about most (the BALD idea), keeping the most representative of those for each batch.\n\nThe paper's argument is that a bad starting set misleads the model early on, and a better one fixes that. It claims GBALD beats BALD and BatchBALD and holds up with noisy or repeated samples.",
      followups: ["Why an ellipsoid instead of a sphere?", "What does \"core-set\" mean?"],
    }),
    "How is GBALD different from BADGE?": () => ({
      steps: [["Finding related runs", "1 saved BADGE run in this folder"], ["Reading METHOD.md", "BADGE run · gpt-5.6-terra"], ["Reading the paper", "GBALD Section 4"], ["Comparing selection rules", ""]],
      text: "Both pick batches that are **uncertain and diverse**, but they get there differently.\n\n**BADGE** does it in one step. For each example it computes how much the model's last layer would change if its own guess were the true label. Big change means uncertain. It then spreads its picks out using k-means++ seeding on those change vectors. Your saved BADGE run reached **verified at demo scale** with GPT-5.6 Terra.\n\n**GBALD** splits it into two steps. First a geometry-based starting set chosen for coverage, then Bayesian uncertainty from the model's disagreement with itself.\n\nIn short: BADGE puts uncertainty and diversity in one space. GBALD handles coverage first and uncertainty second. Nothing about GBALD is verified yet, because its run is still going.",
      followups: ["Which suits a small labeling budget?", "Show me BADGE's selection code"],
    }),
    "What will I get at the end?": () => ({
      steps: [["Reading R2C's delivery format", "REPORT.md, METHOD.md, notebook, package"]],
      text: "Four things, in the panel and in the run folder:\n\n- **A report** with a trust label (explanation only, uncertified, draft, or verified) and a table of the paper's claims with an honest verdict for each.\n- **A method explanation**, equation by equation.\n- **A notebook** that runs the method end to end on a small demo dataset.\n- **A code package** you can import, with its own tests.\n\nGBALD is an active learning method, a family R2C has behavioral checks for, so this run can reach **verified**. Even then, verified means the behavior checks passed at demo scale, not that the paper's headline numbers were reproduced.",
      followups: ["How long will it take?", "How is GBALD different from BADGE?"],
    }),
    "How long will it take?": () => {
      const s = stageNow();
      return {
        steps: [["Checking the live run", s ? `stage ${s.n} of ${s.total}` : ""], ["Comparing with saved runs", "3 runs of a similar paper"]],
        text: `Your saved runs of a similar paper took **19 to 22 minutes** on OpenAI's hosted models. This run is on Gemini's free tier, which is usually slower and has a daily quota.\n\n${s ? `It's on stage ${s.n} of ${s.total} now. ` : ""}If the quota runs out, the run stops on purpose, keeps every finished stage, and Studio shows you how to resume. Nothing is lost.`,
        followups: ["What will I get at the end?"],
      };
    },
    "Why an ellipsoid instead of a sphere?": () => ({
      steps: [["Reading the paper", "Figure 2 and Section 4.1"], ["Reading the paper", "Section 6: generalization analysis"]],
      text: "When GBALD builds its starting set, it moves candidate picks along a curved surface toward better positions.\n\nOn a **sphere**, those moves tend to drift toward the outer boundary, where the data is sparse and the picks stop being representative. An **ellipsoid** stretches the surface so the moves stay closer to where the data actually is.\n\nThe paper also proves that searching on the ellipsoid gives a tighter bound on error than the sphere. R2C will check whether the implementation behaves as described, but proofs like this one sit outside what a demo-scale run can verify.",
      followups: ["What does \"core-set\" mean?", "How is GBALD different from BADGE?"],
    }),
    "What does \"core-set\" mean?": () => ({
      steps: [["Reading the paper", "Section 3.2: core-set construction"]],
      text: "A **core-set** is a small subset chosen so that a model trained on it behaves roughly like one trained on the whole pool.\n\nThink of it as picking 100 photos that cover all the kinds of images in a pile of 10,000. If the 100 are well spread, labeling just those already teaches the model a lot. GBALD uses one to give the model a good start, before it switches to picking examples by uncertainty.",
      followups: ["Why an ellipsoid instead of a sphere?"],
    }),
    "Which suits a small labeling budget?": () => ({
      steps: [["Reading the paper", "GBALD Section 7: experiments"], ["Reading REPORT.md", "BADGE run · claims and disclosures"]],
      text: "Going by what the papers claim: **GBALD** is aimed squarely at the start of labeling, when the model knows almost nothing. Its geometric starting set targets that problem. **BADGE** is pitched as robust across batch sizes and settings.\n\nWhat we can actually stand behind is narrower. BADGE's behavior checks passed at demo scale in your saved run. GBALD's run is still going, so nothing about it is verified yet.\n\nIf your budget is small, the honest next step is to run both notebooks on a slice of your own data and compare learning curves. R2C gives you both notebooks.",
      followups: ["Show me BADGE's selection code"],
    }),
    "Show me BADGE's selection code": () => ({
      steps: [["Reading code", "method/method.py · BADGE run"], ["Finding the selection function", "select_batch"]],
      text: "This is the function that picks each batch, from your saved BADGE run (`method/method.py`):\n\n```python\n" + (badgeCode || "def select_batch(model, x_unlabeled, batch_size, seed) -> List[int]:\n    ...") + "\n```\n\nIt does two things: `compute_gradient_embeddings` turns each example into the change vector I described, and `kmeans_plus_plus_seeding` picks a spread-out batch from them. Each line points back to the paper with a `paper-element` comment, so you can trace code to the algorithm.",
      followups: ["How is GBALD different from BADGE?"],
    }),
  };
  Object.assign(SCRIPTS, {
    'What does "verified" actually mean here?': () => ({
      steps: [["Reading REPORT.md", "delivery label"], ["Reading the claims ledger", "3 claims"]],
      text: "It means two specific things, and no more:\n\n1. **The code runs.** The package imports and the notebook ran end to end. At demo scale, test accuracy reached **0.876** after 5 rounds, against 0.10 for chance.\n2. **The core idea behaves as claimed.** Two of the paper's claims passed behavioral checks: the method picks differently from random selection, and every part of its scoring can change what gets picked. Both checks are built to **fail** on a deliberately broken version, so passing them means something.\n\nIt does **not** mean the paper's headline numbers were reproduced. That would need the paper's full datasets and training budget.",
      followups: ["Is this paper worth building?", "Which claims were checked?"],
    }),
    "Which checks couldn't run, and does it matter?": () => ({
      steps: [["Reading the probe report", "16 automated checks"], ["Reading REPORT.md", "checks that could not run"]],
      text: "**12 of 16** automated checks passed and **4 could not run**. None failed.\n\nThree of the four look for a function named like `core_set`, which is how a different active learning method is usually written. BADGE has no such function, so those checks had nothing to attach to. The fourth needed a name (`F`) that the check couldn't find in the notebook's loop. R2C's report calls these **gaps in its own checks, not evidence about the paper**.\n\nSo it matters a little: those four aspects are unchecked, not wrong. The two checks that support the label did run.",
      followups: ["What would it take to verify the robustness claim?", "Is this paper worth building?"],
    }),
    "How would I try this on my own data?": () => ({
      steps: [["Reading code", "method/data.py · load_data"], ["Reading the package README", "inputs the method expects"], ["Reading decisions", "details/assumptions.md"]],
      text: "Three steps:\n\n1. **Point the data loader at your data.** Data loading lives in `load_data` in `method/data.py`. The demo uses a small MNIST subset.\n2. **Match the shape the method expects:** a labeled and an unlabeled pool, with images as `(N, C, H, W)` tensors (or `(N, D)` for tabular features) and integer class labels from 0 to K-1.\n3. **Run the notebook** on a slice of your data and compare the learning curve against random selection. That comparison is the real test for your use case.\n\nOne thing to know first: R2C raised training epochs from 8 to 50 so the small demo model would learn. Check that setting fits your data.",
      followups: ["Where do I change the data loading?", "What decisions did R2C make for me?"],
    }),
    "Is this paper worth building?": () => ({
      steps: [["Reading the method analysis", "feasibility check"], ["Reading REPORT.md", "label and claims"]],
      text: "On the evidence so far, **yes**. It rebuilt from the paper's text alone, every required part was described clearly enough to implement, and it passed a behavioral check that a trivial baseline fails.\n\nWhat's still unknown is **whether it fits your data**. Nothing has run on your data yet, and the paper's main robustness claim was not checkable at demo scale. The cheapest way to find out is to run the notebook on a slice of your own data.",
      followups: ["How would I try this on my own data?", "Which claims were checked?"],
    }),
    "Which claims were checked?": () => ({
      steps: [["Reading the claims ledger", "3 claims"]],
      text: "Three claims, with these ratings:\n\n- **Supported:** the method selects differently from random acquisition.\n- **Supported:** every claimed scoring term can change the selection.\n- **Not checkable:** the paper's robustness evaluation across datasets, architectures, and batch sizes. It's a full-scale experiment claim, and the paper doesn't give one clear number to match against a small run.\n\nSupported means the rebuilt code passed a check for the claim, not that the paper's full-scale numbers were reproduced.",
      followups: ["What would it take to verify the robustness claim?"],
    }),
    "What would it take to verify the robustness claim?": () => ({
      steps: [["Reading the claims ledger", "robustness evaluation"], ["Reading the paper", "Section 4: experiments"]],
      text: "A full-scale run on the paper's own setup: its datasets, training budget, and number of seeds.\n\nThat's large. The paper ran **231 experiments** across SVHN, CIFAR-10, MNIST, and four OpenML datasets, with three architectures, batch sizes of 100, 1,000, and 10,000, and five repeats each. A laptop demo run can't do that, which is why R2C marks the claim **not checkable** rather than guessing.",
      followups: ["How would I try this on my own data?"],
    }),
    "Where do I change the data loading?": () => ({
      steps: [["Reading code", "method/data.py"], ["Finding the loader", "load_data"]],
      text: "In `method/data.py`, function `load_data`. It already handles a few input types: `.pt` tensors, JSON, a CSV pair, and a small MNIST download for the demo. The simplest route is to save your data in one of those formats and point `load_data` at it, rather than rewriting it.",
      followups: ["What decisions did R2C make for me?"],
    }),
    "What decisions did R2C make for me?": () => ({
      steps: [["Reading decisions", "details/assumptions.md"]],
      text: "One decision, applied automatically:\n\n**Training epochs raised from 8 to 50.** With 8 epochs, the demo model couldn't even fit a small, easy training set (train accuracy 0.33 against a 0.58 bar), so the selection signal would have collapsed. R2C picked the smallest value that worked and left the batch size alone, because batch size is part of the method itself.\n\nAn expert might prefer lowering dropout instead. The Decisions tab shows exactly how to override it.",
      followups: ["How would I try this on my own data?"],
    }),
  });

  const FIRST_PROMPTS = ["What is R2C doing right now?", "Explain GBALD in plain words", "How is GBALD different from BADGE?"];

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function playScript(question) {
    if (demo.playing) return;
    const script = SCRIPTS[question]?.();
    demo.chat.messages.push({ role: "user", text: question });
    const msg = { role: "assistant", steps: [], text: "", streaming: true, followups: script?.followups || [] };
    demo.chat.messages.push(msg);
    demo.playing = true;
    renderCenter();
    if (script) {
      await sleep(450);
      for (const [label, detail] of script.steps) {
        msg.steps.push({ label, detail, done: false });
        renderCenter();
        await sleep(650 + Math.random() * 650);
        msg.steps[msg.steps.length - 1].done = true;
        renderCenter();
      }
      await sleep(250);
      const words = script.text.split(/(\s+)/);
      for (let i = 0; i < words.length; i += 3) {
        msg.text += words.slice(i, i + 3).join("");
        if (i % 9 === 0) renderCenter();
        await sleep(28);
      }
      msg.text = script.text;
    } else {
      await askServer(question, msg);
    }
    msg.streaming = false;
    demo.playing = false;
    save();
    renderCenter();
  }

  // Questions without a script go to the real chat harness.
  async function askServer(question, msg) {
    try {
      if (!demo.serverChatId) {
        const c = await api.post("/api/chats", { focus_run: BADGE_ID, papers: state.selected });
        demo.serverChatId = c.id;
      }
      let current = null;
      await api.stream(`/api/chats/${demo.serverChatId}/message`, { text: question }, (e) => {
        if (e.type === "tool" || e.type === "status") {
          if (current) current.done = true;
          current = { label: e.type === "tool" ? e.label : e.text, detail: "", done: false };
          msg.steps.push(current);
        }
        if (e.type === "token") { if (current) current.done = true; msg.text += e.text; }
        if (e.type === "error") msg.text = `I couldn't answer that just now: ${e.message}`;
        renderCenter();
      });
      if (current) current.done = true;
      if (!msg.text) msg.text = "I couldn't put together an answer to that. Try asking about the run or one of the papers.";
    } catch {
      msg.text = "I couldn't reach the chat model just now. Try one of the suggested questions.";
    }
  }

  const SAVED_PROMPTS = ["What does \"verified\" actually mean here?", "Which checks couldn't run, and does it matter?", "How would I try this on my own data?"];

  function openSavedChat(runId) {
    const r = runById(runId);
    const key = "saved:" + runId;
    demo.current = key;
    if (!demo.chats[key]) {
      const label = r?.label ? (LABEL[r.label]?.short || r.label) : "";
      demo.chats[key] = {
        title: runId === BADGE_ID ? "BADGE: verified run" : `${(r?.paper_title || "Saved run").slice(0, 30)} (${label})`,
        runId,
        messages: [{ role: "assistant", steps: [], text: runId === BADGE_ID
          ? "This is the finished run of **Deep Batch Active Learning (BADGE)** on GPT-5.6 Terra. It reached **verified**: the code runs, and 2 of the paper's 3 claims passed behavioral checks at demo scale. The full results are in the panel on the right.\n\nAsk me anything about it."
          : `This is a finished run of **${esc(r?.paper_title || "")}**${label ? `, labeled **${label}**` : ""}. The results are in the panel on the right. Ask me anything about it.`,
          followups: runId === BADGE_ID ? SAVED_PROMPTS : ["What does \"verified\" actually mean here?"] }],
      };
    }
    demo.chatOpen = true;
    save();
  }

  function openChatWithRun(slug, title) {
    demo.sim = { slug, title, startedAt: Date.now(), model: state.settings?.model || "google/gemini-2.5-flash", folder: demo.folder };
    const shortTitle = slug === "bayesian-active-learning" ? "GBALD: Bayesian active learning" : title.slice(0, 48);
    demo.current = "run";
    demo.chat = {
      title: shortTitle,
      messages: [
        { role: "event", text: `Started R2C on ${title} with ${currentModel().name}.`, run_id: `sim:${slug}` },
        { role: "assistant", steps: [], text: `R2C is working on **${title}** in the background. Results build up in the panel on the right as each stage finishes, and everything is also written to \`r2c_runs/${slug}/\` in this folder.\n\nAsk me anything while it runs.`,
          followups: slug === "bayesian-active-learning" ? FIRST_PROMPTS : ["What is R2C doing right now?", "What will I get at the end?"] },
      ],
    };
    demo.chatOpen = true;
    save();
  }

  /* ---------- Events (capture phase, before app.js) ---------- */

  document.addEventListener("click", async (e) => {
    if (e.target.closest(".brand")) { e.stopPropagation(); goHome(); return; }
    const t = e.target.closest("[data-demo-chat], [data-demo], [data-folder], [data-pick], [data-toggle-paper], [data-demo-ask], [data-demo-steps], [data-view], [data-action], [data-open-run], [data-run]");
    if (!t) return;
    const d = t.dataset;
    const stop = () => { e.stopPropagation(); e.preventDefault(); };

    if (d.view === "home") { stop(); goHome(); return; }
    if (d.view === "session") { stop(); state.page = "app"; state.view = "session"; if (demo.chat) demo.chatOpen = true; renderAll(); return; }
    if (d.demo === "home") { /* handled below */ }
    if (d.folder) {
      stop(); closeMenus();
      demo.folder = d.folder; demo.picked = []; state.selected = []; demo.chatOpen = false; state.page = "app";
      save(); await refreshState(); renderAll(); return;
    }
    if (d.pick) {
      stop();
      state.selected = state.selected.includes(d.pick) ? state.selected.filter((x) => x !== d.pick) : [...state.selected, d.pick];
      demo.picked = [...state.selected];
      save(); renderAll(); return;
    }
    if (d.togglePaper) {
      stop();
      const s = d.togglePaper;
      state.selected = state.selected.includes(s) ? state.selected.filter((x) => x !== s) : [...state.selected, s];
      demo.picked = [...state.selected];
      renderTopbar(); renderCenter();
      const m = $(".menu"); if (m) m.innerHTML = menuHtml(m.dataset.id);
      return;
    }
    if (d.demoAsk) { stop(); playScript(d.demoAsk); return; }
    if (d.demoSteps != null) { stop(); const m = demo.chat.messages[+d.demoSteps]; m.open = !m.open; renderCenter(); return; }
    if (d.demoChat) {
      stop(); demo.current = d.demoChat; demo.chatOpen = true; state.page = "app";
      const c = demo.chat;
      const rid = c?.runId || (d.demoChat === "run" && demo.sim ? `sim:${demo.sim.slug}` : null);
      if (rid) await focusRun(rid, { open: true });
      save(); renderAll(); return;
    }
    if (d.openRun || d.run) {
      const id = d.openRun || d.run;
      stop(); closeMenus();
      if (state.page === "compare") state.page = "app";
      if (id.startsWith("history:")) openSavedChat(id);
      await focusRun(id, { open: true });
      renderAll(); return;
    }
    if (d.action === "send") { stop(); const v = $("#input")?.value.trim(); if (!v) return; state.draft = ""; ensureChat(v); playScript(v); return; }
    if (d.action === "addPaper") { stop(); toast("Would open a file picker for PDF or markdown"); return; }
    if (d.action === "stopRun" && state.focusRunId?.startsWith("sim:")) { stop(); toast("In the demo, the run keeps going."); return; }
    if (d.action === "reveal" && state.focusRunId?.startsWith("sim:")) { stop(); toast(`Would open ${demo.folder}/r2c_runs/${demo.sim.slug} in Finder`); return; }
    if (!d.demo) return;
    stop(); closeMenus();
    const actions = {
      home: () => goHome(),
      openChat: () => { demo.chatOpen = true; state.page = "app"; renderAll(); },
      toastOld: () => toast("An older conversation (not part of this demo)"),
      pickFolder: () => toast("Would open the system folder picker"),
      closeFolder: async () => { demo.folder = null; demo.picked = []; state.selected = []; save(); await refreshState(); goHome(); },
      reset: () => { store.clear(); location.reload(); },
      run: async () => {
        if (!state.selected.length) return;
        const slug = state.selected[0];
        const p = paperBySlug(slug);
        openChatWithRun(slug, p?.title || slug);
        await refreshState();
        await focusRun(`sim:${slug}`, { open: true });
        renderAll();
      },
    };
    actions[d.demo]?.();
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.target.id === "input" && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); e.stopPropagation();
      const v = e.target.value.trim();
      if (!v) return;
      e.target.value = ""; state.draft = "";
      ensureChat(v); playScript(v);
    }
  }, true);

  // Home: the start screen, from the logo, the Home icon, or New conversation.
  function goHome() {
    closeMenus();
    demo.chatOpen = false;
    state.page = "app";
    state.view = "home";
    $("#app").classList.remove("page-settings", "page-compare");
    save();
    renderAll();
  }

  function ensureChat(v) {
    if (!demo.chatOpen || !demo.chat) { demo.current = "free-" + Object.keys(demo.chats).length; demo.chats[demo.current] = { title: "New conversation", messages: [] }; }
    if (demo.chat.title === "New conversation" && v) demo.chat.title = v.slice(0, 48);
    demo.chatOpen = true;
  }

  // Keep the live run moving on screen between polls.
  setInterval(() => {
    if (!demo.sim || state.page !== "app") return;
    if (state.focusRunId?.startsWith("sim:")) {
      state.run = simRunData();
      if (!document.querySelector(".pane-body:hover")) renderPane();
    }
  }, 2000);

  // Start on the home screen; if a run is going, keep it in the panel.
  setTimeout(async function init() {
    // Wait for app.js to finish booting, then take over the first screen.
    if (!state.ready) { setTimeout(init, 50); return; }
    await refreshState();
    // Come back to where the user was before a refresh.
    const rid = demo.chatOpen && demo.chat ? (demo.chat.runId || (demo.current === "run" && demo.sim ? `sim:${demo.sim.slug}` : null))
      : demo.sim ? `sim:${demo.sim.slug}` : null;
    state.view = demo.chatOpen && demo.chat ? "session" : "home";
    if (!demo.chat) demo.chatOpen = false;
    if (rid) await focusRun(rid, { open: true });
    renderAll();
  }, 0);
})();
