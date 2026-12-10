/* R2C Studio, the live app.
 *
 * Talks to the local server (frontend/studio/server/studio.py), which reads
 * runs and papers from disk, runs the pipeline engine, and hosts the chat.
 */

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- API ---------- */

const api = {
  async get(path) {
    const r = await fetch(path);
    return r.json();
  },
  async post(path, body) {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "X-R2C": "1" }, body: JSON.stringify(body || {}) });
    return r.json();
  },
  async del(path) {
    const r = await fetch(path, { method: "DELETE", headers: { "X-R2C": "1" } });
    return r.json();
  },
  async upload(file) {
    const r = await fetch("/api/papers", { method: "POST", headers: { "X-R2C": "1", "X-Filename": encodeURIComponent(file.name), ...(state.projectId ? { "X-Project": state.projectId } : {}) }, body: file });
    return r.json();
  },
  async stream(path, body, onEvent) {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "X-R2C": "1" }, body: JSON.stringify(body) });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const chunk = buf.slice(0, i).trim();
        buf = buf.slice(i + 2);
        if (chunk.startsWith("data:")) { try { onEvent(JSON.parse(chunk.slice(5))); } catch {} }
      }
    }
  },
};

/* ---------- Icons ---------- */

const ICON_PATHS = {
  chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h7A2.5 2.5 0 0 1 16 5.5v5a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z"/>',
  file: '<path d="M6 2.5h5l4 4v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z"/><path d="M11 2.5v4h4"/>',
  history: '<path d="M3.5 10a6.5 6.5 0 1 0 2-4.7"/><path d="M3.5 3.5v3h3"/><path d="M10 6.5V10l2.5 1.5"/>',
  grid: '<rect x="3" y="3" width="5.5" height="5.5" rx="1.2"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2"/><path d="M14.25 11.5v5.5M11.5 14.25H17"/>',
  settings: '<circle cx="10" cy="10" r="2.5"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/>',
  folder: '<path d="M2.5 5.5A1.5 1.5 0 0 1 4 4h3.5l1.5 1.5H16a1.5 1.5 0 0 1 1.5 1.5v7.5A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5z"/>',
  chev: '<path d="M6 8l4 4 4-4"/>',
  left: '<path d="M12 5l-5 5 5 5"/>',
  attach: '<path d="M14.5 9.5l-5 5a3.2 3.2 0 0 1-4.5-4.5l5.5-5.5a2.1 2.1 0 0 1 3 3L8 13a1 1 0 0 1-1.5-1.5l5-5"/>',
  send: '<path d="M10 15.5v-11M5.5 9L10 4.5 14.5 9"/>',
  play: '<path d="M6.5 4.5v11l9-5.5z"/>',
  bolt: '<path d="M11 2.5L4.5 11H10l-1 6.5L15.5 9H10z"/>',
  panel: '<rect x="2.5" y="3.5" width="15" height="13" rx="2"/><path d="M12 3.5v13"/>',
  expand: '<path d="M11.5 3.5h5v5M8.5 16.5h-5v-5M16.5 3.5l-5.5 5.5M3.5 16.5L9 11"/>',
  shrink: '<path d="M16 9h-5V4M4 11h5v5M11 9l5.5-5.5M9 11l-5.5 5.5"/>',
  sun: '<circle cx="10" cy="10" r="3.2"/><path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M4.7 15.3l1-1M14.3 5.7l1-1"/>',
  moon: '<path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5z"/>',
  check: '<path d="M4.5 10.5l3.5 3.5 7.5-8"/>',
  eye: '<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.3"/>',
  eyeOff: '<path d="M3 3l14 14M8.3 5A8.6 8.6 0 0 1 10 4.5c5 0 8 5.5 8 5.5a14 14 0 0 1-2.4 3M5.6 6.3C3.3 7.8 2 10 2 10s3 5.5 8 5.5a7.6 7.6 0 0 0 3.4-.8"/>',
  x: '<path d="M5 5l10 10M15 5L5 15"/>',
  replay: '<path d="M4 10a6 6 0 1 0 1.8-4.3"/><path d="M4 3.5V6.5h3"/>',
  plus: '<path d="M10 4.5v11M4.5 10h11"/>',
  alert: '<path d="M10 3l7.5 13h-15z"/><path d="M10 8v3.5M10 13.8v.2"/>',
  ok: '<circle cx="10" cy="10" r="7"/><path d="M7 10.2l2 2 4-4.4"/>',
  info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v4.5M10 6.6v.2"/>',
  stop: '<circle cx="10" cy="10" r="7"/><path d="M7.5 7.5l5 5M12.5 7.5l-5 5"/>',
  reveal: '<path d="M8 4.5H4.5v11h11V12"/><path d="M11 3.5h5.5V9M16.5 3.5L9.5 10.5"/>',
  sidebar: '<rect x="2.5" y="3.5" width="15" height="13" rx="2"/><path d="M7.5 3.5v13"/>',
  bell: '<path d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.5 1.5h-13z"/><path d="M8.5 17h3"/>',
  people: '<circle cx="7.5" cy="7" r="2.5"/><path d="M3 15.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4"/><circle cx="13.5" cy="7.5" r="2"/><path d="M13 11.6c2.3 0 4 1.3 4 3.9"/>',
  user: '<circle cx="10" cy="7" r="3"/><path d="M4 17c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/>',
  key: '<circle cx="7" cy="12.5" r="3"/><path d="M9.2 10.3L16 3.5M13.5 6l2 2"/>',
  sliders: '<path d="M4 6h12M4 14h12"/><circle cx="8" cy="6" r="1.8"/><circle cx="12.5" cy="14" r="1.8"/>',
  chart: '<path d="M4 16V9M9 16V4M14 16v-5"/>',
  lock: '<rect x="4.5" y="9" width="11" height="8" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>',
  keyboard: '<rect x="2.5" y="5" width="15" height="10" rx="1.5"/><path d="M5.5 8h1M9.5 8h1M13.5 8h1M6 12h8"/>',
  trash: '<path d="M4.5 6h11M8 6V4.5h4V6M6 6l.7 10h6.6L14 6"/>',
  compare: '<rect x="3" y="4" width="5.5" height="12" rx="1"/><rect x="11.5" y="4" width="5.5" height="12" rx="1"/>',
  upload: '<path d="M10 13V4M6.5 7.5L10 4l3.5 3.5"/><path d="M4 13.5v2h12v-2"/>',
};
const icon = (name, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
const chev = () => icon("chev", 14).replace("<svg", '<svg class="chev"');

/* ---------- State ---------- */

const state = {
  ready: false,
  engine: {}, runs: [], papers: [], queue: [], chats: [], settings: null, workspace: "",
  page: "app", setSection: "models", view: "session",
  chatId: null, chat: null, mode: "chat",
  selected: [],                   // paper slugs picked in the composer
  focusRunId: null, run: null, tab: "overview",
  openRows: new Set(), codeFile: 0,
  streaming: null,                // { text, tool, status } while a reply streams
  chatError: "",
  compareIds: [], compareData: [],
  draftKeys: {}, showKey: {}, keyTests: {},
  lastStatus: {},                 // run id -> status, for notifications
  logText: "",
};

const STAGE_COUNT = 13;
const LABEL = {
  verified: { tone: "Verified", rest: "at demo scale.", cls: "", pill: "verified", step: 3, short: "verified" },
  draft: { tone: "Draft.", rest: "Needs your review before you rely on it.", cls: "draft", pill: "draft", step: 2, short: "draft" },
  uncertified: { tone: "Uncertified.", rest: "New territory, nothing verified the core.", cls: "muted", pill: "uncertified", step: 1, short: "uncertified" },
  explanation_only: { tone: "Explanation only.", rest: "No reliable code was produced.", cls: "muted", pill: "uncertified", step: 0, short: "explanation only" },
};
// Ratings use the same words as R2C's run view (Supported, Not checkable).
const CLAIM_STATUS = {
  verified_at_scale: ["verified", "Supported", "Verified at demo scale"],
  untested_at_this_scale: ["untested", "Not checkable", "Untested at this scale"],
  contradicted: ["halted", "Contradicted", "A check contradicted it"],
  suspect_our_implementation: ["draft", "Needs a fix", "Needs a fix on our side"],
  directionally_checked: ["draft", "Directional", "Directionally checked"],
};
const STATUS_PILL = {
  running: ["running", "running"], completed: null, halted: ["halted", "stopped"],
  stalled: ["halted", "stalled"], unknown: ["idle", "unknown"],
};

const initials = (n) => (n || "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "R";
// Same format as R2C's own run view: 21m 29s.
const fmtTime = (s) => {
  if (s == null) return "";
  s = Math.round(s);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
};
const fmtCost = (c) => (c == null ? "" : c === 0 ? "free tier" : `$${c.toFixed(2)}`);
const ago = (iso) => {
  if (!iso) return "";
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};
const runModelName = (id) => {
  if (!id) return "started outside Studio";
  const m = state.settings?.run_models.find((x) => x.id === id);
  return m ? m.name : id.replace(/^[a-z]+\//, "");
};
const currentModel = () => state.settings?.run_models.find((m) => m.id === state.settings.model) || { name: state.settings?.model || "No model", provider: "", id: "" };
const modelHasKey = (m) => !!state.settings?.keys[m?.provider]?.set;
const runById = (id) => state.runs.find((r) => r.id === id);
const paperBySlug = (slug) => state.papers.find((p) => p.slug === slug);
const runPill = (r) => {
  if (!r) return "";
  if (r.status === "completed" && r.label) return `<span class="pill ${LABEL[r.label]?.pill || "idle"}">${esc(LABEL[r.label]?.short || r.label)}</span>`;
  const p = STATUS_PILL[r.status] || ["idle", r.status];
  return `<span class="pill ${p[0]}">${esc(p[1])}</span>`;
};
// The run a conversation about a paper should start from: a live run first,
// then the strongest finished delivery, then anything else.
const LABEL_RANK = { verified: 4, draft: 3, uncertified: 2, explanation_only: 1 };
function bestRunFor(slug) {
  const rs = state.runs.filter((r) => r.slug === slug);
  return rs.find((r) => r.status === "running")
    || rs.filter((r) => r.status === "completed").sort((a, b) => (LABEL_RANK[b.label] || 0) - (LABEL_RANK[a.label] || 0))[0]
    || rs[0];
}
const runName = (r) => (r.kind === "history" ? `${r.paper_title}` : r.paper_title);
const runSub = (r) => [r.kind === "history" ? "saved run" : null, runModelName(r.model), r.elapsed_s ? fmtTime(r.elapsed_s) : null, fmtCost(r.cost_usd) || null].filter(Boolean).join(" · ");

/* ---------- Markdown (sanitized) ---------- */

if (window.marked) {
  marked.use({ renderer: { html: (token) => esc(typeof token === "string" ? token : token.text) } });
}
function renderMd(md, math = true) {
  if (!md) return "";
  const maths = [];
  const stash = (tex, display) => { maths.push([tex, display]); return `@@M${maths.length - 1}@@`; };
  let src = md;
  if (math) src = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => stash(t, true)).replace(/\$([^$\n]+?)\$/g, (_, t) => stash(t, false));
  const html = window.marked ? marked.parse(src) : `<pre>${esc(src)}</pre>`;
  return html.replace(/@@M(\d+)@@/g, (_, i) => {
    const [tex, display] = maths[+i];
    try { return katex.renderToString(tex, { displayMode: display, throwOnError: false }); } catch { return esc(tex); }
  });
}

/* ---------- Views registry (the extension point) ---------- */

const views = [];
function registerView(v) { views.push(v); }
registerView({ id: "session", title: "Conversations", icon: "chat", sidebar: sidebarSessions });
registerView({ id: "papers", title: "Papers", icon: "file", sidebar: sidebarPapers });
registerView({ id: "runs", title: "Runs", icon: "history", sidebar: sidebarRuns });
registerView({ id: "tools", title: "Research tools", icon: "grid", sidebar: sidebarTools });

/* ---------- Data loading ---------- */

async function refreshState() {
  const s = await api.get(stateUrl());
  const before = state.lastStatus;
  const now = {};
  for (const r of s.runs) {
    now[r.id] = r.status;
    if (state.ready && before[r.id] === "running" && r.status !== "running") notifyRun(r);
  }
  state.lastStatus = now;
  Object.assign(state, { engine: s.engine, runs: s.runs, papers: s.papers, queue: s.queue, chats: s.chats, settings: s.settings, workspace: s.workspace });
  const prevProject = state.projectId;
  applyProjects(s);
  if (state.projectId !== prevProject) return refreshState();
  if (!state.selected.length) {
    const firstReady = s.papers.find((p) => p.ready);
    if (firstReady) state.selected = [firstReady.slug];
  }
  state.selected = state.selected.filter((slug) => paperBySlug(slug));
}

async function loadRun(id) {
  if (!id) { state.run = null; return; }
  const data = await api.get(`/api/runs/${encodeURIComponent(id)}`);
  state.run = data.error ? null : data;
  if (state.run?.status === "running") {
    const log = await api.get(`/api/runs/${encodeURIComponent(id)}/log`);
    state.logText = log.log || "";
  }
}

async function focusRun(id, { open = true, tab } = {}) {
  state.focusRunId = id;
  state.codeFile = 0;
  await loadRun(id);
  if (tab) state.tab = tab;
  else state.tab = defaultTab(state.run);
  if (open) setPaneCollapsed(false);
  if (state.chat && id && state.chat.focus_run !== id) {
    state.chat = await api.post(`/api/chats/${state.chatId}/focus`, { focus_run: id });
  }
  renderAll();
}

function defaultTab(run) {
  if (!run) return "overview";
  return "overview";
}

/* ---------- Rendering: shell ---------- */

function renderTopbar() {
  $("#workspaceBtn").innerHTML = `${icon("folder", 15)}<span>${esc(currentProject()?.name || "Projects")}</span>`;
  const n = state.selected.length;
  const p = paperBySlug(state.selected[0]);
  $("#paperBtn").innerHTML = !n ? `${icon("file", 15)}<span>Choose a paper</span>${chev()}`
    : n === 1 ? `${icon("file", 15)}<span>${esc(p?.title || state.selected[0])}</span>${chev()}`
    : `${icon("file", 15)}<span>${n} papers</span><span class="count-badge">queue</span>${chev()}`;
  const m = currentModel();
  const eng = state.engine.state;
  const dot = eng !== "ready" ? (eng === "error" ? "bad" : "idle") : !modelHasKey(m) ? "warn" : m.tier === "free" ? "warn" : "";
  $("#modelBtn").innerHTML = `<span class="dot ${dot}"></span>${esc(m.name)}<span style="color:var(--faint)">${esc(state.settings?.providers[m.provider] || "")}</span>`;
  const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  $("#themeBtn").innerHTML = icon(dark ? "sun" : "moon");
}

function renderRail() {
  const name = state.settings?.profile?.name;
  $("#rail").innerHTML = views.map((v) => `<button class="rail-btn ${state.page === "app" && state.view === v.id ? "active" : ""}" data-view="${v.id}" aria-label="${esc(v.title)}">${icon(v.icon, 18)}<span class="tip">${esc(v.title)}</span></button>`).join("")
    + `<div class="rail-spacer"></div><div class="rail-hr"></div>
    <button class="rail-btn ${state.page === "settings" ? "active" : ""}" data-action="settings" aria-label="Settings">${icon("settings", 18)}<span class="tip">Settings</span></button>
    <button class="rail-btn avatar-btn" data-menu="profileMenu" aria-label="Profile"><span class="avatar">${esc(initials(name))}</span><span class="tip">${esc(name || "Profile")}</span></button>`;
}

function renderSidebar() { $("#sidebar").innerHTML = views.find((v) => v.id === state.view).sidebar(); }

function sidebarSessions() {
  const item = (c) => {
    const r = runById(c.focus_run);
    const meta = r && r.status === "running" ? `<span class="pill running">running</span>` : `<span class="meta">${ago(c.updated_at)}</span>`;
    const shared = c.mine && c.visibility === "shared" ? `<span class="side-icon" title="Shared with the project">${icon("people", 13)}</span>` : "";
    const by = c.mine ? "" : `<span class="sub">${esc(c.by?.name || "")}</span>`;
    return `<button class="side-item ${c.id === state.chatId ? "active" : ""}" data-chat="${c.id}"><span style="min-width:0;flex:1"><span class="name" style="display:block">${esc(c.title)}</span>${by}</span>${shared}${meta}</button>`;
  };
  const mine = state.chats.filter((c) => c.mine !== false);
  const shared = state.chats.filter((c) => c.mine === false);
  return `<button class="side-new" data-action="newSession">${icon("plus", 15)} New conversation</button>
    <div class="side-section"><div class="side-head"><span class="side-title">Conversations</span></div>
    ${mine.map(item).join("") || `<p class="menu-foot" style="padding:2px 8px">Conversations you start show up here.</p>`}</div>
    ${shared.length ? `<div class="side-section"><div class="side-head"><span class="side-title">Shared with me</span></div>${shared.map(item).join("")}</div>` : ""}`;
}

function sidebarPapers() {
  return `<button class="side-new" data-action="addPaper">${icon("upload", 15)} Add paper (PDF or markdown)</button>
    <div class="side-section"><div class="side-head"><span class="side-title">In ${esc(currentProject()?.name || "this project")}</span></div>
    ${state.papers.map((p) => `
      <button class="side-item ${state.selected.includes(p.slug) ? "active" : ""}" data-toggle-paper="${esc(p.slug)}">
        <span class="cb ${state.selected.includes(p.slug) ? "on" : ""}">${state.selected.includes(p.slug) ? icon("check", 11) : ""}</span>
        <span style="min-width:0"><span class="name" style="display:block">${esc(p.title)}</span>
        <span class="sub">${p.live ? "running now" : p.runs.length ? `${p.runs.length} run${p.runs.length > 1 ? "s" : ""}${p.last_label ? " · last " + esc(LABEL[p.last_label]?.short || p.last_label) : ""}` : p.ready ? "not run yet" : esc(p.note)}</span></span>
      </button>`).join("")}
    </div>
    ${queueHtml()}`;
}

function queueHtml() {
  if (!state.queue.length) return "";
  return `<div class="side-section"><div class="side-head"><span class="side-title">Queued</span></div>
    ${state.queue.map((q) => `<div class="side-item"><span class="name">${esc(paperBySlug(q.paper)?.title || q.paper)}</span><button class="meta" data-unqueue="${esc(q.paper)}">remove</button></div>`).join("")}</div>`;
}

function sidebarRuns() {
  const groups = {};
  for (const r of state.runs) (groups[r.slug] = groups[r.slug] || []).push(r);
  const n = state.compareIds.length;
  return `<div style="display:flex;gap:6px;margin-bottom:12px">
      <button class="side-new" style="margin:0" data-action="compare" ${n < 2 ? 'disabled style="margin:0;opacity:.5;cursor:default"' : ""}>${icon("compare", 15)} Compare ${n >= 2 ? n + " runs" : "(tick 2 or more)"}</button>
    </div>
    ${Object.entries(groups).map(([slug, rs]) => `<div class="side-section">
      <div class="side-head"><span class="side-title">${esc(paperBySlug(slug)?.title || rs[0].paper_title)}</span></div>
      ${rs.map((r) => `<div class="side-item ${r.id === state.focusRunId ? "active" : ""}" style="cursor:pointer" data-run="${esc(r.id)}">
        <button class="cb ${state.compareIds.includes(r.id) ? "on" : ""}" data-cmp="${esc(r.id)}" title="Select to compare">${state.compareIds.includes(r.id) ? icon("check", 11) : ""}</button>
        <span style="min-width:0"><span class="name" style="display:block">${esc(runModelName(r.model))}</span><span class="sub">${esc([r.kind === "history" ? "saved run" : null, r.status === "running" ? `stage ${r.stages_done + 1} of ${r.stages_total}` : r.elapsed_s ? fmtTime(r.elapsed_s) : null, fmtCost(r.cost_usd) || null].filter(Boolean).join(" · "))}</span></span>
        <span style="margin-left:auto">${runPill(r)}</span>
      </div>`).join("")}
    </div>`).join("") || `<p class="menu-foot">No runs yet.</p>`}`;
}

function sidebarTools() {
  const tools = [["R2C pipeline", "Paper to verified code", true], ["Literature map", "Related work around a paper", false], ["Dataset finder", "Find data a method needs", false], ["Experiment log", "Track runs on your own data", false]];
  return `<div class="side-section"><div class="side-head"><span class="side-title">Installed</span></div>
    ${tools.filter((t) => t[2]).map(([n, d]) => `<div class="side-item active"><span><span class="name" style="display:block">${n}</span><span class="sub">${d}</span></span></div>`).join("")}</div>
    <div class="side-section"><div class="side-head"><span class="side-title">Planned</span></div>
    ${tools.filter((t) => !t[2]).map(([n, d]) => `<div class="side-item"><span><span class="name" style="display:block">${n}</span><span class="sub">${d}</span></span></div>`).join("")}</div>
    <p class="menu-foot" style="padding:12px 8px">Each tool plugs into the same workspace, conversations, and side panel. R2C is the first one.</p>`;
}

/* ---------- Rendering: center ---------- */

function composerHtml(big = false) {
  const work = state.mode === "work";
  const n = state.selected.length;
  const paperChip = !n ? "Choose a paper" : n === 1 ? (paperBySlug(state.selected[0])?.title || state.selected[0]) : `${n} papers`;
  const m = currentModel();
  const busy = state.runs.some((r) => r.status === "running");
  const sending = !!state.streaming;
  const hint = work
    ? (!n ? "Pick a paper to run." : busy ? "A run is going. New runs wait in the queue." : `Runs the full pipeline on ${n === 1 ? "this paper" : "these papers, one at a time"}. 20 minutes to a few hours, in the background.`)
    : "Enter to send · Shift+Enter for a new line · ⌘J switches mode";
  return `<div class="composer ${work ? "work" : ""}">
      ${work ? `<div class="work-note">${icon("bolt", 14)} Work mode runs the R2C pipeline on ${esc(paperChip)}.</div>` : ""}
      <textarea id="input" rows="${big ? 2 : 1}" placeholder="${work ? "Optional: tell me what you want to learn from it. I'll answer once the run has something to show." : "Ask about a paper, a run, or the code"}">${esc(state.draft || "")}</textarea>
      <div class="composer-bar">
        <div class="modes" role="tablist" aria-label="Mode">
          <button class="${!work ? "on" : ""}" data-mode="chat">${icon("chat", 13)} Chat</button>
          <button class="${work ? "on work" : ""}" data-mode="work">${icon("bolt", 13)} Work</button>
        </div>
        <button class="chip" data-menu="paperMenu">${icon("attach", 14)} ${esc(paperChip)}</button>
        ${work ? `<button class="chip" data-menu="modelMenu"><span class="dot ${modelHasKey(m) ? (m.tier === "free" ? "warn" : "") : "bad"}"></span>${esc(m.name)}</button>` : ""}
        <span class="spacer"></span>
        <button class="send" data-action="send" aria-label="${work ? "Start run" : "Send"}" ${sending ? "disabled style=\"opacity:.4\"" : ""}>${icon(work ? "play" : "send")}</button>
      </div>
    </div>
    <div class="composer-hint">${hint}</div>`;
}

function renderCenter() {
  if (state.page !== "app") return;
  if (!state.chatId) return renderStart();
  const c = state.chat;
  const focus = runById(c?.focus_run);
  const msgs = (c?.messages || []).map(messageHtml).join("");
  const live = state.streaming;
  const liveHtml = live ? `<div class="msg assistant"><div class="msg-who">R2C</div>
      ${live.tool ? `<div class="toolline"><span class="spinner"></span>${esc(live.tool)}…</div>` : ""}
      ${live.status ? `<div class="toolline"><span class="spinner"></span>${esc(live.status)}</div>` : ""}
      ${!live.text && !live.tool && !live.status ? `<div class="toolline"><span class="spinner"></span>Thinking…</div>` : ""}
      <div class="md caret">${renderMd(live.text, false)}</div></div>` : "";
  const err = state.chatError ? `<div class="err">${icon("alert", 15)}<span>${esc(state.chatError)}</span></div>` : "";
  const empty = !msgs && !live ? suggestionsHtml(focus) : "";
  $("#center").innerHTML = `
    <div class="thread-head">
      <button class="icon-btn" data-action="toggleSide" title="Toggle sidebar">${icon("sidebar")}</button>
      <div style="min-width:0">
        <div class="thread-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c?.title || "New conversation")}</div>
        <div class="thread-sub">${!c ? "Chat and runs share one context" : c.mine === false ? `Started by ${esc(c.by?.name || "someone")} · shared with the project` : c.visibility === "shared" ? "Shared with everyone in the project" : "Only you can see this"}</div>
      </div>
      <span class="spacer"></span>
      ${c?.mine && state.mode === "hosted" ? `<button class="btn sm ${c.visibility === "shared" ? "" : "ghost"}" data-action="toggleShare">${icon("people", 14)} ${c.visibility === "shared" ? "Shared" : "Share"}</button>` : ""}
      <button class="focus-chip" data-menu="focusMenu" title="The run this conversation is about">${focus ? runPill(focus) + " " + esc(runModelName(focus.model)) : "No run in focus"} ${chev()}</button>
    </div>
    <div class="thread" id="thread"><div class="thread-inner">${empty}${msgs}${liveHtml}${err}</div></div>
    <div class="composer-wrap">${composerHtml()}</div>`;
  const th = $("#thread");
  th.scrollTop = th.scrollHeight;
}

function messageHtml(m) {
  if (m.role === "user") {
    const other = m.by && m.by.id !== state.me?.id;
    return `${other ? `<div class="msg-by">${esc(m.by.name)}</div>` : ""}<div class="msg user">${esc(m.text)}</div>`;
  }
  if (m.role === "event") {
    const r = runById(m.run_id);
    return `<div class="msg event">${icon("bolt", 13)}<span>${esc(m.text)}</span></div>${r ? runBlockHtml(r) : ""}`;
  }
  const usedParts = [m.tools?.length ? "Read: " + [...new Set(m.tools)].join(" · ") : "", m.model ? "Answered by " + m.model : ""].filter(Boolean);
  const used = usedParts.length ? `<div class="used">${esc(usedParts.join("  ·  "))}</div>` : "";
  return `<div class="msg assistant"><div class="msg-who">R2C</div><div class="md">${renderMd(m.text, false)}</div>${used}</div>`;
}

function runBlockHtml(r) {
  const halted = r.status === "halted" || r.status === "stalled";
  const strip = Array.from({ length: r.stages_total || STAGE_COUNT }, (_, i) => `<i class="${i < r.stages_done ? "done" : i === r.stages_done && r.status === "running" ? "now" : i === r.stages_done && halted ? "halt" : ""}"></i>`).join("");
  const meta = r.status === "running" ? `Stage ${r.stages_done + 1} of ${r.stages_total} · ${esc(r.current_stage || "")}`
    : halted ? `Stopped at ${esc(r.current_stage || "a stage")}${r.halt ? " · " + esc(r.halt.short) : ""}`
    : `Finished · ${esc(LABEL[r.label]?.short || r.label || "")}${r.elapsed_s ? " · " + fmtTime(r.elapsed_s) : ""}`;
  return `<div class="runblock">
    <div class="runblock-top">
      <span class="runblock-title">${esc(r.paper_title)}</span>
      <button class="link" data-run="${esc(r.id)}">${r.status === "running" ? "Watch" : halted ? "Fix and resume" : "Open results"}</button>
    </div>
    <div class="runblock-meta" style="margin-top:2px">${meta}</div>
    <div class="mini-strip">${strip}</div>
  </div>`;
}

function suggestionsHtml(focus) {
  const qs = focus ? (focus.status === "running"
      ? ["What is it doing right now?", "What will I get at the end?", "Explain the paper's core idea simply"]
      : focus.status === "halted" || focus.status === "stalled"
      ? ["Why did this run stop?", "What do I lose if I resume?", "Explain the paper's core idea simply"]
      : ["What does the label on this run actually mean?", "Which checks could not run, and does it matter?", "How would I try this on my own data?", "Explain the core idea in plain words"])
    : ["What runs do I have, and how did they do?", "Explain one of my papers in plain words"];
  return `<div class="msg assistant"><div class="msg-who">R2C</div><div class="md"><p>${focus ? `This conversation is about <strong>${esc(focus.paper_title)}</strong> (${esc(runModelName(focus.model))}). Ask anything about it, or switch the run in focus above.` : "Ask about any paper or run in this workspace."}</p></div></div>
    <div class="suggest">${qs.map((q) => `<button data-suggest="${esc(q)}">${esc(q)}</button>`).join("")}</div>`;
}

function renderStart() {
  const keys = state.settings?.keys || {};
  const anyKey = ["google", "openai", "anthropic", "groq"].some((k) => keys[k]?.set);
  const m = currentModel();
  const hasPaper = state.papers.some((p) => p.ready);
  const setupNeeded = !anyKey || !modelHasKey(m) || !hasPaper;
  const step = (done, n, title, desc, opts) => `<div class="step ${done ? "done" : ""}">
      <span class="num">${done ? icon("check", 13) : n}</span>
      <div><div class="t">${title}</div><div class="d">${desc}</div>${done ? "" : `<div class="opts">${opts}</div>`}</div><span></span></div>`;
  const setup = setupNeeded ? `<div class="setup">
      ${step(modelHasKey(m), 1, "Connect a model", modelHasKey(m) ? `${esc(m.name)} is ready.` : `Runs use ${esc(m.name)}, which needs a ${esc(state.settings?.providers[m.provider] || "")} key. Gemini has a free tier.`,
        `<button class="btn primary" data-action="settingsModels">${icon("key", 14)} Add a key</button><button class="btn" data-menu="modelMenu">Pick another model</button>`)}
      ${step(hasPaper, 2, "Add a paper", hasPaper ? "Papers are in your workspace." : "A PDF or markdown file.", `<button class="btn primary" data-action="addPaper">${icon("upload", 14)} Add a paper</button>`)}
    </div>` : "";
  const recent = state.runs.slice(0, 6);
  const name = state.settings?.profile?.name?.split(" ")[0];
  $("#center").innerHTML = `<div class="start" id="startDrop"><div class="start-inner">
    <div class="pane-eyebrow" style="margin-bottom:10px">${name ? `Hi ${esc(name)}` : "R2C Studio"}</div>
    <h1>Turn a paper into code.</h1>
    <p class="lede">Chat to understand a paper. Switch to Work to run the full pipeline: code, a runnable notebook, and an honest report of what was verified.</p>
    ${setup}
    ${composerHtml(true)}
    <div class="dropzone" id="dropzone">Drop a PDF or markdown paper anywhere here to add it</div>
    <div class="start-cols">
      <div>
        <div class="section-h"><h3>Recent runs</h3><span class="sub">${state.runs.length} total</span></div>
        <div class="rows">${recent.map((r) => `<div class="row clickable" data-open-run="${esc(r.id)}" style="grid-template-columns:96px 1fr auto">
          <span>${runPill(r)}</span>
          <div><div class="t">${esc(r.paper_title)}</div><div class="d">${esc(r.status === "running" ? `Stage ${r.stages_done + 1} of ${r.stages_total} · ${r.current_stage || ""}` : runSub(r))}</div></div>
          <span class="act">${r.status === "running" ? "Watch" : "Open"}</span></div>`).join("") || `<div class="row"><span></span><div class="t" style="color:var(--muted)">No runs yet</div><span></span></div>`}</div>
      </div>
      <div>
        <div class="section-h"><h3>Papers</h3><span class="sub">${state.papers.length}</span></div>
        <div class="rows">${state.papers.map((p) => `<div class="row" style="grid-template-columns:1fr auto">
          <div><div class="t">${esc(p.title)}</div><div class="d">${p.live ? "Running now" : p.runs.length ? `${p.runs.length} run${p.runs.length > 1 ? "s" : ""}` : p.ready ? "Not run yet" : esc(p.note)}</div></div>
          <span style="display:flex;gap:10px"><button class="act" data-chat-paper="${esc(p.slug)}">Chat</button>${p.ready && !p.live ? `<button class="act" data-run-paper="${esc(p.slug)}">Run</button>` : ""}</span></div>`).join("")}</div>
      </div>
    </div>
    <div class="engine-line"><span class="dot ${state.engine.state === "ready" ? "" : state.engine.state === "error" ? "bad" : "idle"}"></span>${state.engine.state === "ready" ? "Pipeline engine ready" : state.engine.state === "error" ? esc(state.engine.error) : "Starting the pipeline engine…"}${state.engine.restart_pending ? " · restart pending after the current run" : ""}</div>
  </div></div>`;
}

/* ---------- Rendering: run pane ---------- */

const TABS = [
  ["overview", "Overview", () => true],
  ["evidence", "Evidence", (r) => r.claims.length + r.checks.length > 0],
  ["method", "Method", (r) => r.has.method],
  ["code", "Code", (r) => r.has.code],
  ["notebook", "Notebook", (r) => r.has.notebook],
  ["decisions", "Decisions", (r) => r.has.assumptions || !!r.docs.deferred],
  ["timeline", "Timeline", () => true],
  ["report", "Report", (r) => r.status !== "running" && !!r.docs.report],
];

function renderPane() {
  const r = state.run;
  if (!r) {
    $("#runpane").innerHTML = `
      <div class="pane-rail"><button class="icon-btn" data-action="togglePane" title="Expand run panel">${icon("panel")}</button><span class="vlabel">No run selected</span></div>
      <div class="pane-head"><div class="pane-row"><span class="pane-eyebrow">Run</span><span class="spacer"></span><button class="icon-btn" data-action="togglePane" title="Collapse">${icon("panel")}</button></div></div>
      <div class="pane-body"><div class="locked-note"><div class="big">No run selected</div>Open one from Recent runs, or start one in Work mode. Results build up here as each stage finishes.</div></div>`;
    return;
  }
  const running = r.status === "running";
  const halted = r.status === "halted" || r.status === "stalled";
  const strip = r.stages.map((s, i) => `<button class="${s.status === "completed" ? "done" : running && i === r.stages_done ? "now" : halted && i === r.stages_done ? "halt" : ""}" data-tip="${i + 1}. ${esc(s.name)}" data-tab="timeline"></button>`).join("");
  const tabs = TABS.map(([id, name, ok]) => {
    const ready = ok(r);
    return `<button class="tab ${state.tab === id ? "on" : ""} ${ready ? "" : "locked"}" data-tab="${id}">${name}</button>`;
  }).join("");
  const attempt = r.attempt_started_at ? (Date.now() - Date.parse(r.attempt_started_at)) / 1000 : null;
  const caption = running ? [`Now: ${esc(r.current_stage || "")}`, `${r.stages_done} of ${r.stages_total}${attempt ? " · running " + fmtTime(attempt) : ""}`]
    : halted ? [`Stopped at ${esc(r.current_stage || "a stage")}${r.halt ? " · " + esc(r.halt.short) : ""}`, `${r.stages_done} of ${r.stages_total} saved`]
    : [`All ${r.stages_total} stages finished`, [fmtTime(r.elapsed_s), fmtCost(r.cost_usd)].filter(Boolean).join(" · ")];
  const wide = $("#app").classList.contains("pane-full");
  $("#runpane").innerHTML = `
    <div class="pane-rail">
      <button class="icon-btn" data-action="togglePane" title="Expand run panel">${icon("panel")}</button>
      ${runPill(r)}
      <div class="vstrip">${r.stages.map((s, i) => `<i class="${s.status === "completed" ? "done" : running && i === r.stages_done ? "now" : ""}"></i>`).join("")}</div>
      <span class="vlabel">${esc(r.paper_title.slice(0, 40))}</span>
    </div>
    <div class="pane-head">
      <div class="pane-row">
        <span class="pane-eyebrow">${r.kind === "history" ? "Saved run" : "Run"} · ${esc(runModelName(r.model))}</span>
        <span class="spacer"></span>
        ${running ? `<button class="btn ghost" data-action="stopRun">${icon("stop", 14)} Stop</button>` : ""}
        <button class="icon-btn" data-action="reveal" title="Show files in Finder">${icon("reveal")}</button>
        <button class="icon-btn" data-action="widePane" title="${wide ? "Exit full screen" : "Full screen"}">${icon(wide ? "shrink" : "expand")}</button>
        <button class="icon-btn" data-action="togglePane" title="Collapse">${icon("panel")}</button>
      </div>
      <div class="pane-row" style="margin-top:4px"><span class="pane-title">${esc(r.paper_title)}</span>${runPill(r)}</div>
      <div class="strip">${strip}</div>
      <div class="strip-caption"><span>${caption[0]}</span><span>${caption[1]}</span></div>
    </div>
    <div class="tabs">${tabs}</div>
    <div class="pane-body" id="paneBody"></div>`;
  renderTab();
}

function renderTab() {
  const body = $("#paneBody");
  const r = state.run;
  if (!body || !r) return;
  const t = TABS.find((x) => x[0] === state.tab);
  if (!t || !t[2](r)) {
    body.innerHTML = `<div class="locked-note"><div class="big">Not available yet</div>${r.status === "running" ? "This part arrives when its stage finishes. You can keep chatting meanwhile." : "This run did not get far enough to produce it."}</div>`;
    return;
  }
  const scrollKeep = body.scrollTop;
  body.innerHTML = { overview: tabOverview, evidence: tabEvidence, method: () => `<article class="doc">${renderMd(r.docs.method)}</article>`, code: tabCode, notebook: tabNotebook, decisions: tabDecisions, timeline: tabTimeline, report: () => `<p class="pathline" style="margin:0 0 18px">The REPORT.md written to the run folder, rendered.</p><article class="doc">${renderMd(r.docs.report)}</article>` }[state.tab]();
  if (window.hljs) body.querySelectorAll("pre code.language-python").forEach((el) => hljs.highlightElement(el));
  if (r.status === "running") body.scrollTop = scrollKeep;
}

function tabOverview() {
  const r = state.run;
  if (r.status === "running") return overviewRunning(r);
  if (r.status === "halted" || r.status === "stalled") return overviewHalted(r);
  const L = LABEL[r.label] || LABEL.explanation_only;
  const verified = r.claims.filter((c) => (c.status || "").startsWith("verified"));
  const untested = r.claims.filter((c) => (c.status || "").startsWith("untested"));
  const passed = r.checks.filter((c) => c.verdict === "pass");
  const blocked = r.checks.filter((c) => c.verdict !== "pass");
  const acc = /test accuracy=([0-9.]+)/.exec(r.demo_verdict?.evidence_line || "")?.[1];
  const nAssump = (r.docs.assumptions.match(/^## A\d+/gm) || []).length;
  const nDeferred = (r.docs.deferred.match(/^### F\d+/gm) || []).length;
  const scaleNames = ["Explanation only", "Uncertified", "Draft", "Verified"];
  const lede = r.label === "verified"
    ? `The code runs, and ${verified.length} of the paper's ${r.claims.length} claims passed checks that fail on a deliberately broken version. The paper's headline benchmark numbers were not reproduced.`
    : r.label === "draft" ? "The package was produced end to end, but specific findings need your attention before you rely on it. Often it is one small fix away."
    : r.label === "uncertified" ? "Nothing failed, but no behavioral check could verify the core mechanism. Treat the method code like a colleague's first draft."
    : "R2C could not produce a reliable code package. The method explanation may still stand on its own.";
  return `
    <div class="pane-eyebrow" style="margin-bottom:6px">Trust label</div>
    <h1 class="headline ${L.cls}"><span class="tone">${L.tone}</span> ${L.rest}</h1>
    <p class="lede">${lede}</p>
    <div class="scale">${scaleNames.map((_, i) => `<div class="${i < L.step ? "reached" : i === L.step ? "here" : ""}"></div>`).join("")}</div>
    <div class="scale-labels">${scaleNames.map((n, i) => `<span class="${i === L.step ? "here" : ""}">${n}</span>`).join("")}</div>
    <div class="promise">
      <div><h4>What this label covers</h4><ul>
        ${r.has.notebook ? "<li>The package imports and the notebook ran end to end</li>" : "<li>The parts listed in the tabs above</li>"}
        <li>${verified.length} claim${verified.length === 1 ? "" : "s"} supported by behavioral checks at demo scale</li>
        <li>${passed.length} automated check${passed.length === 1 ? "" : "s"} passed</li>
      </ul></div>
      <div><h4>What it does not cover</h4><ul>
        <li>The paper's full-scale results</li>
        <li>${blocked.length} of ${r.checks.length} automated checks could not run</li>
        <li>${untested.length} claim${untested.length === 1 ? "" : "s"} not checkable at this scale</li>
      </ul></div>
    </div>
    <div class="stats">
      <div class="stat"><div class="v">${verified.length}<small> / ${r.claims.length}</small></div><div class="k">claims supported</div></div>
      <div class="stat"><div class="v">${passed.length}<small> / ${r.checks.length}</small></div><div class="k">checks passed</div></div>
      <div class="stat"><div class="v">${acc || "n/a"}</div><div class="k">demo test accuracy</div></div>
      <div class="stat"><div class="v">${r.elapsed_s ? fmtTime(r.elapsed_s) : "n/a"}</div><div class="k">elapsed</div></div>
      <div class="stat"><div class="v">${r.cost_usd == null ? "n/a" : r.cost_usd === 0 ? "$0" : "$" + r.cost_usd.toFixed(2)}</div><div class="k">model cost</div></div>
    </div>
    <div class="section-h"><h3>Needs your attention</h3><span class="sub">ordered by how much it affects trust</span></div>
    <div class="rows">
      ${blocked.length ? `<div class="row clickable" data-tab="evidence"><span class="pill attention">${blocked.length} checks</span><div><div class="t">Some checks could not run</div><div class="d">${esc(blocked[0].message.split(" — ")[0])}${blocked.length > 1 ? `, and ${blocked.length - 1} more` : ""}.</div></div><span class="act">See checks</span></div>` : ""}
      ${nAssump ? `<div class="row clickable" data-tab="decisions"><span class="pill idle">${nAssump} decision${nAssump > 1 ? "s" : ""}</span><div><div class="t">R2C made decisions for you</div><div class="d">Each one has its reasoning and how to override it.</div></div><span class="act">Review</span></div>` : ""}
      ${nDeferred ? `<div class="row clickable" data-tab="decisions"><span class="pill idle">${nDeferred} finding${nDeferred > 1 ? "s" : ""}</span><div><div class="t">Review notes left for your judgment</div><div class="d">Not severe enough to change the label.</div></div><span class="act">Review</span></div>` : ""}
      ${!blocked.length && !nAssump && !nDeferred ? `<div class="row"><span class="pill verified">clear</span><div class="t">Nothing flagged</div><span></span></div>` : ""}
    </div>
    <div class="section-h"><h3>Written to the run folder</h3><span class="sub">the same files the command-line version writes</span></div>
    <div class="files">
      ${[["REPORT.md", "Full report", "report"], ["METHOD.md", "Method explained", "method"], ["notebook.ipynb", "Runnable tutorial", "notebook"], ["method/", "Importable package", "code"]]
        .map(([n, d, t]) => `<div class="file">${icon(n.endsWith("/") ? "folder" : "file", 15)}<div><div class="name">${n}</div><div class="desc">${d}</div></div><button class="act" data-tab="${t}">View</button></div>`).join("")}
    </div>
    <p class="pathline">${esc(r.path)}/</p>`;
}

function overviewRunning(r) {
  const ready = TABS.filter(([id, , ok]) => !["overview", "timeline"].includes(id) && ok(r));
  return `
    <h1 class="headline"><span class="tone" style="color:var(--accent)">Running.</span> Stage ${r.stages_done + 1} of ${r.stages_total}.</h1>
    <p class="lede">Now: <strong>${esc(r.current_stage || "")}</strong>. The trust label is decided at the end, after the behavioral checks run. Parts of the result appear here as soon as their stage finishes.</p>
    <div class="section-h"><h3>Ready so far</h3></div>
    <div class="rows">${ready.length ? ready.map(([id, name]) => `<div class="row clickable" data-tab="${id}"><span class="pill verified">ready</span><div class="t">${name}</div><span class="act">Open</span></div>`).join("") : `<div class="row"><span class="pill idle">waiting</span><div class="t">Nothing yet. The method explanation usually arrives first.</div><span></span></div>`}</div>
    <div class="section-h"><h3>Engine output</h3><span class="sub">latest lines from the pipeline driver</span></div>
    <div class="logbox">${esc(state.logText || "Waiting for output…")}</div>`;
}

function overviewHalted(r) {
  const h = r.halt || { title: "The run stopped.", short: "", reason: "", kind: "other" };
  const fixes = {
    quota: [["Resume later", "Free daily quotas reset at midnight Pacific. Resume then and finished stages are kept.", "resume", "Resume now anyway"],
            ["Switch model and resume", "Pick a model with quota left (a paid key, or a different free model).", "switchModel", "Choose model"]],
    rate: [["Resume now", "Per-minute limits clear quickly.", "resume", "Resume"]],
    overload: [["Resume now", "Overloads usually pass in minutes.", "resume", "Resume"], ["Switch model and resume", "Another model may not be busy.", "switchModel", "Choose model"]],
    auth: [["Fix the key", "Check the key in Settings, then resume.", "settingsModels", "Open settings"]],
    engine: [["Resume", "Studio restarts the engine if needed.", "resume", "Resume"]],
  }[h.kind] || [["Resume", "Resume picks up at the stopped stage. Finished stages are never redone.", "resume", "Resume"]];
  return `
    <div class="pane-eyebrow" style="margin-bottom:6px">${r.status === "stalled" ? "Run stalled" : "Run stopped"}</div>
    <h1 class="headline halted"><span class="tone">${r.status === "stalled" ? "Stalled." : "Stopped."}</span> ${esc(r.status === "stalled" ? "The driver process is gone." : h.title)}</h1>
    <p class="lede">It stopped at "${esc(r.current_stage || "a stage")}", stage ${r.stages_done + 1} of ${r.stages_total}. ${["quota", "rate", "overload", "auth"].includes(h.kind) ? "This is a limit on your model account, not a problem with the paper or your setup. " : ""}${r.stages_done} finished stage${r.stages_done === 1 ? " is" : "s are"} saved, and resuming skips ${r.stages_done === 1 ? "it" : "them"}.</p>
    <div class="section-h"><h3>Ways forward</h3></div>
    <div class="halt-box">${fixes.map(([t, d, a, b], i) => `<div class="fix"><div><div class="t">${t}</div><div class="d">${d}</div></div><button class="btn ${i === 0 ? "primary" : ""}" data-action="${a}">${b}</button></div>`).join("")}</div>
    ${r.has.method ? `<p class="lede">The method explanation was finished before the stop. <button class="link" data-tab="method" style="color:var(--accent)">Read it</button></p>` : ""}
    <details class="tech"><summary>Technical detail</summary>
      <div class="raw">stage: ${esc(h.stage || "")}\nhalt class: ${esc(h.halt_class || "")}\nreason: ${esc(h.reason || "")}</div>
      <p class="pathline">Read from the run's halt record, which is more precise than the summary in REPORT.md.</p>
    </details>`;
}

function tabEvidence() {
  const r = state.run;
  const claimRows = r.claims.map((c) => {
    const [cls, pillText, label] = CLAIM_STATUS[c.status] || ["idle", c.status, c.status];
    const open = state.openRows.has("c:" + c.id);
    return `<div class="row clickable ${open ? "open" : ""}" data-row="c:${esc(c.id)}">
      <span class="pill ${cls}">${esc(pillText)}</span>
      <div><div class="t">${esc(c.name)}</div><div class="d">${esc(c.section)} · ${esc(label)}</div></div>
      <span class="act">${open ? "Hide" : "Why"}</span>
      <div class="expand"><div class="quote">${esc((c.text || "").slice(0, 280))}${(c.text || "").length > 280 ? "…" : ""}</div>
      <dl class="kv"><dt>Reasoning</dt><dd>${esc(c.reasoning)}</dd>${c.what_would_verify ? `<dt>To verify fully</dt><dd>${esc(c.what_would_verify)}</dd>` : ""}</dl></div>
    </div>`;
  }).join("");
  const checkRow = (c) => `<div class="row"><span class="pill ${c.verdict === "pass" ? "verified" : "untested"}">${c.verdict === "pass" ? "Passed" : "Could not run"}</span>
    <div><div class="t">${esc(c.message.split(" — ")[0])}</div><div class="d">${esc(c.id)} · ${esc(c.tier || "behavioral")}${c.message.includes(" — ") ? " · " + esc(c.message.split(" — ").slice(1).join(" ")) : ""}</div></div><span></span></div>`;
  const blocked = r.checks.filter((c) => c.verdict !== "pass");
  const passed = r.checks.filter((c) => c.verdict === "pass");
  const sup = r.claims.filter((c) => c.status === "verified_at_scale").length;
  const nc = r.claims.filter((c) => c.status === "untested_at_this_scale").length;
  return `<p class="lede" style="font-size:13.5px">"Supported" means the rebuilt code passed a check for the claim. It is not proof that the paper's full-scale numbers were reproduced.</p>
    <div class="section-h"><h3>Claims from the paper</h3><span class="sub">${sup} supported · ${nc} not checkable</span></div>
    <div class="rows">${claimRows || `<div class="row"><span></span><div class="t" style="color:var(--muted)">No claims recorded yet</div><span></span></div>`}</div>
    ${blocked.length ? `<div class="section-h"><h3>Checks that could not run</h3><span class="sub">${blocked.length}</span></div><div class="rows">${blocked.map(checkRow).join("")}</div>` : ""}
    ${passed.length ? `<div class="section-h"><h3>Checks that passed</h3><span class="sub">${passed.length}</span></div><div class="rows">${passed.map(checkRow).join("")}</div>` : ""}`;
}

function tabDecisions() {
  const r = state.run;
  return `<article class="doc">${renderMd(r.docs.assumptions)}${r.docs.deferred ? "<hr>" + renderMd(r.docs.deferred) : ""}${r.docs.known_issues ? "<hr>" + renderMd(r.docs.known_issues) : ""}</article>`;
}

function tabCode() {
  const r = state.run;
  const f = r.code_files[state.codeFile] || r.code_files[0];
  return `<div class="codeview">
    <div class="codetree"><div class="grp">method/</div>
      ${r.code_files.map((c, i) => `<button class="${c === f ? "on" : ""}" data-code="${i}">${esc(c.path.replace("method/", ""))}</button>`).join("")}
      ${r.tests.length ? `<div class="grp">tests/ · ${r.tests.length}</div>${r.tests.map((t) => `<div style="padding:4px 8px;font-family:var(--mono);font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t)}</div>`).join("")}` : ""}
    </div>
    <div class="codesrc"><pre><code class="language-python">${esc(f?.content || "")}</code></pre></div></div>`;
}

function tabNotebook() {
  const r = state.run;
  let n = 0;
  const cells = r.notebook.map((c) => {
    if (c.type === "markdown") return `<div class="cell md"><span class="gut"></span><div class="body doc">${renderMd(c.source)}</div></div>`;
    n += 1;
    return `<div class="cell code"><span class="gut">[${n}]</span><div><div class="src"><pre><code class="language-python">${esc(c.source)}</code></pre></div>${c.outputs.map((o) => `<div class="out">${esc(o)}</div>`).join("")}</div></div>`;
  }).join("");
  return `<div class="nb-bar">${notebookStatus(r, n)}<span class="spacer"></span>
      ${canEdit() ? `<button class="btn" data-action="runNotebook" ${notebookBusy(r) ? "disabled" : ""}>${icon("play", 14)} ${r.notebook_run && !notebookBusy(r) ? "Run again" : "Run notebook"}</button>` : ""}
      ${state.mode === "local" ? `<button class="btn" data-action="openNotebook">${icon("reveal", 14)} Open in your notebook app</button>` : ""}</div>${cells}`;
}

const notebookBusy = (r) => ["preparing", "running"].includes(r.notebook_run?.state);

function notebookStatus(r, n) {
  const j = r.notebook_run;
  if (!j) return `<span class="pill ${r.status === "completed" ? "verified" : "draft"}">${r.status === "completed" ? "ran end to end" : "draft"}</span><span class="thread-sub">${n} code cells · outputs from the pipeline run</span>`;
  if (j.state === "preparing") return `<span class="pill running">preparing</span><span class="thread-sub">Installing what the notebook needs. The first time takes a few minutes.</span>`;
  if (j.state === "running") return `<span class="pill running">running</span><span class="thread-sub">Cell ${j.cell} of ${j.of || n}</span>`;
  if (j.state === "failed") return `<span class="pill halted">stopped</span><span class="thread-sub">${esc(j.error || "A cell failed.")}</span>`;
  return `<span class="pill verified">ran here</span><span class="thread-sub">${n} code cells · outputs from ${ago(new Date(j.finished_at * 1000).toISOString())}</span>`;
}

function tabTimeline() {
  const r = state.run;
  const max = Math.max(...r.stages.map((s) => s.duration_s || 0), 1);
  const running = r.status === "running";
  const rows = r.stages.map((s, i) => {
    const done = s.status === "completed";
    const now = running && i === r.stages_done;
    const stopped = !running && !done && i === r.stages_done && r.status !== "completed";
    return `<div class="tl-row ${now ? "now" : done ? "" : "pending"}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="nm">${esc(s.name)}<small>${esc(s.blurb)}</small></span><div class="bar"><i style="width:${done ? Math.max(2, ((s.duration_s || 0) / max) * 100) : 0}%"></i></div><span class="dur">${done ? fmtTime(s.duration_s || 0) : now ? "…" : stopped ? "stopped" : ""}</span></div>`;
  }).join("");
  const key = r.events.filter((e) => ["validation_failed", "judge_decision_recorded", "smoke_passed", "smoke_failed", "demo_verdict_recorded", "delivery_label_derived", "stage_halted", "run_halted"].includes(e.type));
  return `<div class="section-h"><h3>Stages</h3><span class="sub">${r.totals?.dispatches_completed ?? 0} agent steps · ${r.totals?.halts ?? 0} halts</span></div>
    <div class="tl">${rows}</div>
    ${key.length ? `<div class="section-h"><h3>Notable moments</h3></div><div class="rows">${key.map((e) => `<div class="row"><span class="pill ${/fail|halt/.test(e.type) ? "attention" : "idle"}">${esc(e.type.replace(/_/g, " ").split(" ")[0])}</span><div><div class="t">${esc(e.summary)}</div><div class="d">${esc((e.time || "").slice(11, 19))} UTC</div></div><span></span></div>`).join("")}</div>` : ""}`;
}

/* ---------- Compare ---------- */

async function openCompare() {
  state.compareData = await Promise.all(state.compareIds.map((id) => api.get(`/api/runs/${encodeURIComponent(id)}`)));
  state.page = "compare";
  renderAll();
}

function renderCompare() {
  const runs = state.compareData.filter((r) => !r.error);
  const metric = (r) => {
    const verified = r.claims.filter((c) => (c.status || "").startsWith("verified")).length;
    const passed = r.checks.filter((c) => c.verdict === "pass").length;
    const lines = r.code_files.reduce((n, f) => n + f.content.split("\n").length, 0);
    const words = (r.docs.method.match(/\S+/g) || []).length;
    const acc = /test accuracy=([0-9.]+)/.exec(r.demo_verdict?.evidence_line || "")?.[1];
    return { verified, passed, lines, words, acc: acc ? +acc : null };
  };
  const ms = runs.map(metric);
  const best = (key, higher = true) => {
    const vals = ms.map((m) => m[key]).filter((v) => v != null);
    if (!vals.length) return null;
    return higher ? Math.max(...vals) : Math.min(...vals);
  };
  const cell = (val, key, fmt = (v) => v, higher = true) => `<td class="${val != null && val === best(key, higher) && runs.length > 1 ? "best" : ""}">${val == null ? "n/a" : fmt(val)}</td>`;
  const time = runs.map((r) => r.elapsed_s);
  const cost = runs.map((r) => r.cost_usd);
  $("#comparePage").innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><button class="btn ghost" data-action="closeCompare">${icon("left", 14)} Back</button></div>
    <h1 class="headline" style="font-size:28px;max-width:none">Compare runs</h1>
    <p class="lede">Same pipeline, different models. Green marks the best value in each row. A longer explanation is not automatically a better run, so read the label row first.</p>
    <table class="cmp">
      <thead><tr><th></th>${runs.map((r) => `<th>${esc(runModelName(r.model))}<br><span style="font-weight:400;color:var(--faint)">${esc(r.paper_title.slice(0, 48))}</span></th>`).join("")}</tr></thead>
      <tbody>
        <tr><th>Label</th>${runs.map((r) => `<td>${runPill(r)}</td>`).join("")}</tr>
        <tr><th>Run time</th>${runs.map((r, i) => `<td class="${time[i] != null && time[i] === Math.min(...time.filter((x) => x != null)) && runs.length > 1 ? "best" : ""}">${time[i] ? fmtTime(time[i]) : "n/a"}</td>`).join("")}</tr>
        <tr><th>Model cost</th>${runs.map((r, i) => `<td class="${cost[i] != null && cost[i] === Math.min(...cost.filter((x) => x != null)) && runs.length > 1 ? "best" : ""}">${cost[i] == null ? "n/a" : fmtCost(cost[i])}</td>`).join("")}</tr>
        <tr><th>Claims verified</th>${ms.map((m, i) => cell(m.verified, "verified", (v) => `${v} of ${runs[i].claims.length}`)).join("")}</tr>
        <tr><th>Checks passed</th>${ms.map((m, i) => cell(m.passed, "passed", (v) => `${v} of ${runs[i].checks.length}`)).join("")}</tr>
        <tr><th>Demo test accuracy</th>${ms.map((m) => cell(m.acc, "acc")).join("")}</tr>
        <tr><th>Generated code</th>${ms.map((m) => cell(m.lines, "lines", (v) => `${v} lines`)).join("")}</tr>
        <tr><th>Element tests</th>${runs.map((r) => `<td>${r.tests.length}</td>`).join("")}</tr>
        <tr><th>Method explanation</th>${ms.map((m) => cell(m.words, "words", (v) => `${v.toLocaleString()} words`)).join("")}</tr>
        <tr><th></th>${runs.map((r) => `<td><button class="act" style="color:var(--accent)" data-open-run="${esc(r.id)}">Open run</button></td>`).join("")}</tr>
      </tbody>
    </table>`;
}

/* ---------- Settings ---------- */

const SET_SECTIONS = [["models", "Models and keys", "key"], ["profile", "Profile", "user"], ["defaults", "Defaults", "sliders"], ["notifications", "Notifications", "bell"], ["appearance", "Appearance", "sun"], ["usage", "Usage", "chart"], ["privacy", "Data and privacy", "lock"], ["shortcuts", "Keyboard shortcuts", "keyboard"]];
const setRow = (label, help, control) => `<div class="set-row"><div><div class="lbl">${label}</div>${help ? `<div class="help">${help}</div>` : ""}</div><div>${control}</div></div>`;

function renderSettings() {
  const sec = state.setSection;
  const body = { models: setModels, profile: setProfile, defaults: setDefaults, notifications: setNotifications, appearance: setAppearance, usage: setUsage, privacy: setPrivacy, shortcuts: setShortcuts }[sec]();
  $("#settingsPage").innerHTML = `
    <nav class="set-nav"><button class="back" data-action="closeSettings">${icon("left", 15)} Back</button><h2>Settings</h2>
      ${SET_SECTIONS.map(([id, name, ic]) => `<button class="${sec === id ? "on" : ""}" data-setsec="${id}"><span style="display:inline-flex;gap:9px;align-items:center">${icon(ic, 15)}${name}</span></button>`).join("")}</nav>
    <div class="set-main"><div class="set-main-inner">${body}</div></div>`;
}

function keyField(id, label, help) {
  const k = state.settings.keys[id];
  const shown = state.showKey[id];
  const draft = state.draftKeys[id];
  const value = draft != null ? draft : shown && k.revealed ? k.revealed : "";
  const test = state.keyTests[id];
  const statusLine = test ? `<span class="dot ${test.ok ? "" : "bad"}"></span>${esc(test.message)}`
    : k.set ? `<span class="dot"></span>Saved · ${esc(k.masked)}` : `<span class="dot idle"></span>Not set`;
  return setRow(label, help, `
    <div class="keybox">
      <input type="${shown ? "text" : "password"}" value="${esc(value)}" placeholder="${k.set ? "Saved. Paste a new key to replace it." : "Paste API key"}" data-key="${id}" autocomplete="off" spellcheck="false">
      <button class="icon-btn" data-showkey="${id}" title="${shown ? "Hide" : "Show"}">${icon(shown ? "eyeOff" : "eye")}</button>
    </div>
    <div class="keystate">${statusLine}${k.set ? ` · <button class="link" data-testkey="${id}" style="color:var(--accent);font-size:12px">Test</button> · <button class="link" data-clearkey="${id}" style="color:var(--muted);font-size:12px">Remove</button>` : ""}</div>`);
}

function setModels() {
  const s = state.settings;
  if (!s.can_manage) {
    const row = (id, label) => setRow(label, "", `<div class="keystate"><span class="dot ${s.keys[id]?.set ? "" : "idle"}"></span>${s.keys[id]?.set ? "Set by an admin" : "Not set"}</div>`);
    return `<h1>Models and keys</h1><p class="intro">An admin manages keys and models on this server. You can see which ones are ready.</p>
      ${setRow("Model for runs", "", `<div class="keystate">${esc(currentModel().name || s.model)}</div>`)}
      ${row("google", "Google Gemini")}${row("openai", "OpenAI")}${row("anthropic", "Anthropic")}
      ${setRow("Chat model", "", `<div class="keystate">${esc(s.chat_model)}</div>`)}`;
  }
  return `<h1>Models and keys</h1><p class="intro">Keys are saved to this project's <code>.env</code> file on your machine and sent only to their own provider. Runs pick up a change automatically, no restart needed.</p>
    <div class="set-group">Pipeline runs</div>
    ${setRow("Model for runs", "Every R2C agent in a run uses this model.", `<select class="select" data-setfield="model">${s.run_models.map((m) => `<option value="${m.id}" ${m.id === s.model ? "selected" : ""}>${m.name} · ${s.providers[m.provider]}${m.tier === "blocked" ? " (too small)" : ""}${s.keys[m.provider]?.set ? "" : " · needs key"}</option>`).join("")}</select><div class="keystate">${esc(currentModel().note || "")}</div>`)}
    ${keyField("google", "Google Gemini", "Free tier at aistudio.google.com/apikey.")}
    ${keyField("openai", "OpenAI", "Pay as you go. A run costs about $0.45 to $5.")}
    ${keyField("anthropic", "Anthropic", "Pay as you go.")}
    ${keyField("groq", "Groq", "Free tier allows 8,000 tokens a minute, too small for runs.")}
    <div class="set-group">Chat</div>
    ${setRow("Chat model", "Chat talks to Gemini directly.", `<select class="select" data-setfield="chat_model">${s.chat_models.map((m) => `<option ${m === s.chat_model ? "selected" : ""}>${m}</option>`).join("")}</select>`)}
    ${keyField("chat", "Separate chat key", "Optional. A key from a second Google project gives chat its own free quota, so a long run can't use it up. Without it, chat uses the Gemini key above.")}
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:22px"><button class="btn primary" data-action="saveSettings">Save</button></div>`;
}

function setProfile() {
  const p = state.settings.profile;
  const areas = ["Active learning", "Forecasting", "Robotics and planning", "Computer vision", "NLP", "Reinforcement learning", "Optimization"];
  return `<h1>Profile</h1><p class="intro">Chat uses this to pitch explanations at the right level. It stays on this machine.</p>
    ${setRow("Name", "", `<input class="field" data-profile="name" value="${esc(p.name)}" placeholder="Your name">`)}
    ${setRow("Email", "Optional.", `<input class="field" data-profile="email" value="${esc(p.email)}" placeholder="you@lab.org">`)}
    ${setRow("Role", "", `<select class="select" data-profile="role">${["Applied ML engineer", "Researcher", "Student", "Engineering manager", "Other"].map((r) => `<option ${r === p.role ? "selected" : ""}>${r}</option>`).join("")}</select>`)}
    ${setRow("Experience with ML", "Experts get shorter answers. Newer users get more steps and definitions.", `<div class="modes">${["Beginner", "Intermediate", "Expert"].map((l) => `<button class="${l === p.level ? "on" : ""}" data-level="${l}">${l}</button>`).join("")}</div>`)}
    ${setRow("Organization", "Optional", `<input class="field" data-profile="org" value="${esc(p.org)}" placeholder="Lab or company">`)}
    ${setRow("Research areas", "Used to suggest papers and tools later.", `<div class="tags">${areas.map((a) => `<button class="tag ${p.areas.includes(a) ? "on" : ""}" data-area="${esc(a)}">${esc(a)}</button>`).join("")}</div>`)}
    <div style="display:flex;justify-content:flex-end;margin-top:22px"><button class="btn primary" data-action="saveSettings">Save</button></div>`;
}

function setDefaults() {
  const pr = state.settings.prefs;
  return `<h1>Defaults</h1><p class="intro">Starting points you can change any time.</p>
    ${setRow("Open the run panel when a run starts", "", `<button class="toggle ${pr.autoOpenPane ? "on" : ""}" data-pref="autoOpenPane"></button>`)}
    ${setRow("Explanation depth in chat", "Overrides the level from your profile.", `<div class="modes">${["Brief", "Balanced", "Detailed"].map((l) => `<button class="${l === pr.explainDepth ? "on" : ""}" data-depth="${l}">${l}</button>`).join("")}</div>`)}
    ${setRow("Workspace", "Papers and runs live here.", `<div class="keybox"><input value="${esc(state.workspace)}" readonly><button class="icon-btn" data-action="revealWorkspace" title="Show in Finder">${icon("reveal")}</button></div>`)}`;
}

function setNotifications() {
  const pr = state.settings.prefs;
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  return `<h1>Notifications</h1><p class="intro">Runs take 20 minutes to a few hours, so Studio tells you when something changes.</p>
    ${setRow("Run finished", "A desktop notification with the label.", `<button class="toggle ${pr.notifyDone ? "on" : ""}" data-pref="notifyDone"></button>`)}
    ${setRow("Run needs you", "When a run stops.", `<button class="toggle ${pr.notifyAttention ? "on" : ""}" data-pref="notifyAttention"></button>`)}
    ${setRow("Desktop permission", perm === "granted" ? "Allowed." : perm === "denied" ? "Blocked in the browser. Allow it in the browser's site settings." : "Not asked yet.", perm === "default" ? `<button class="btn" data-action="askNotify">${icon("bell", 14)} Allow notifications</button>` : `<button class="btn" data-action="testNotify">${icon("bell", 14)} Send a test</button>`)}`;
}

function setAppearance() {
  const cur = document.documentElement.dataset.theme || "system";
  return `<h1>Appearance</h1><p class="intro">Applies right away.</p>
    ${setRow("Theme", "", `<div class="modes">${[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, n]) => `<button class="${cur === v ? "on" : ""}" data-theme-set="${v}">${n}</button>`).join("")}</div>`)}`;
}

function setUsage() {
  const live = state.runs.filter((r) => r.kind === "live");
  const by = (s) => state.runs.filter((r) => r.status === s).length;
  const spend = state.runs.reduce((n, r) => n + (r.cost_usd || 0), 0);
  return `<h1>Usage</h1><p class="intro">Runs and model spend in this workspace.</p>
    ${setRow("Runs", "", `<div style="font-size:22px;font-weight:600;letter-spacing:-.02em">${state.runs.length} <small style="font-size:13px;color:var(--muted);font-weight:500">${by("completed")} finished · ${by("running")} running · ${by("halted") + by("stalled")} stopped · ${live.length} started here</small></div>`)}
    ${setRow("Recorded model spend", "From saved runs with a known cost. Free-tier runs count as $0.", `<div style="font-size:22px;font-weight:600;letter-spacing:-.02em">$${spend.toFixed(2)}</div>`)}
    ${setRow("Free-tier quota", "Google doesn't report free-tier usage to apps. When it runs out, the run stops and Studio shows you the fix.", `<div class="thread-sub">Resets at midnight Pacific.</div>`)}`;
}

function setPrivacy() {
  return `<h1>Data and privacy</h1><p class="intro">R2C runs on your machine.</p>
    ${setRow("What stays local", "", `<div style="color:var(--ink-2);font-size:13.5px;line-height:1.6">Papers, generated code, notebooks, reports, keys, and conversations live in this project folder.</div>`)}
    ${setRow("What leaves your machine", "", `<div style="color:var(--ink-2);font-size:13.5px;line-height:1.6">The paper text and prompts sent to the model provider you pick, under that provider's terms.</div>`)}`;
}

function setShortcuts() {
  const keys = [["Send message or start run", "Enter"], ["New line", "Shift + Enter"], ["Switch Chat and Work", "⌘ + J"], ["Show or hide the run panel", "⌘ + \\"], ["Settings", "⌘ + ,"], ["Close a menu", "Esc"]];
  return `<h1>Keyboard shortcuts</h1><p class="intro">&nbsp;</p>${keys.map(([a, k]) => setRow(a, "", `<code>${k}</code>`)).join("")}`;
}

/* ---------- Menus ---------- */

function menuHtml(id) {
  if (id === "paperMenu") {
    return `<div class="menu-h">Papers in this workspace</div>
      ${state.papers.map((p) => `<button class="menu-item" data-toggle-paper="${esc(p.slug)}" ${p.ready ? "" : "disabled"}><span class="check ${state.selected.includes(p.slug) ? "on" : ""}">${state.selected.includes(p.slug) ? icon("check", 11) : ""}</span><span><span>${esc(p.title)}</span><span class="sub">${p.live ? "Running now" : p.ready ? (p.runs.length ? `${p.runs.length} run${p.runs.length > 1 ? "s" : ""}` : "Not run yet") : esc(p.note)}</span></span></button>`).join("")}
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="addPaper">${icon("upload", 15)}<span>Add a paper (PDF or markdown)…</span></button>
      <div class="menu-foot">Pick more than one to queue them. R2C runs one paper at a time.</div>`;
  }
  if (id === "modelMenu") {
    const s = state.settings;
    return `<div class="menu-h">Model for runs</div>
      ${!s.can_manage ? `<p class="menu-foot" style="padding:4px 10px">An admin picks the model. Now: ${esc(currentModel().name || s.model)}.</p>` : ""}
      ${s.can_manage ? s.run_models.map((m) => `<button class="menu-item" data-model="${m.id}"><span class="dot ${m.tier === "blocked" ? "bad" : s.keys[m.provider]?.set ? (m.tier === "free" ? "warn" : "") : "idle"}"></span><span><span>${esc(m.name)} <span style="color:var(--faint)">${esc(s.providers[m.provider])}</span></span><span class="sub">${esc(s.keys[m.provider]?.set ? m.note : "Needs a key · " + m.note)}</span></span>${m.id === s.model ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("") : ""}
      ${s.can_manage ? `<div class="menu-hr"></div><button class="menu-item" data-action="settingsModels">${icon("key", 15)}<span>Manage keys…</span></button>` : ""}`;
  }
  if (id === "focusMenu") {
    return `<div class="menu-h">Run in focus for this conversation</div>
      ${state.runs.map((r) => `<button class="menu-item" data-set-focus="${esc(r.id)}"><span>${runPill(r)}</span><span><span>${esc(r.paper_title.slice(0, 44))}</span><span class="sub">${esc(runSub(r))}</span></span>${state.chat?.focus_run === r.id ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("")}
      <div class="menu-hr"></div><button class="menu-item" data-set-focus="">${icon("x", 15)}<span>No run in focus</span></button>`;
  }
  if (id === "profileMenu") {
    const p = state.settings.profile;
    return `<div class="menu-profile"><span class="avatar">${esc(initials(p.name || state.me?.name))}</span><div><div class="n">${esc(p.name || state.me?.name || "Set up your profile")}</div><div class="e">${esc(state.mode === "hosted" ? state.me?.email : p.role)}</div></div></div>
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="settingsProfile">${icon("user", 15)}<span>Profile</span></button>
      <button class="menu-item" data-action="projects">${icon("folder", 15)}<span>My projects</span></button>
      <button class="menu-item" data-action="settings">${icon("settings", 15)}<span>Settings</span><span class="right">⌘,</span></button>
      <button class="menu-item" data-action="settingsUsage">${icon("chart", 15)}<span>Usage</span></button>
      <button class="menu-item" data-action="settingsShortcuts">${icon("keyboard", 15)}<span>Keyboard shortcuts</span></button>
      ${state.mode === "hosted" ? `<div class="menu-hr"></div><button class="menu-item" data-action="signOut">${icon("reveal", 15)}<span>Sign out</span></button>` : ""}`;
  }
  return "";
}

function openMenu(id, anchor) {
  closeMenus();
  const rect = anchor.getBoundingClientRect();
  const m = document.createElement("div");
  m.className = "menu";
  m.dataset.id = id;
  m.innerHTML = menuHtml(id);
  $("#menus").appendChild(m);
  const w = m.offsetWidth;
  if (id === "profileMenu") { m.style.left = `${rect.right + 8}px`; m.style.top = `${Math.max(10, rect.bottom - m.offsetHeight)}px`; }
  else {
    const left = rect.left + w > innerWidth - 12 ? innerWidth - w - 12 : rect.left;
    let top = rect.bottom + 6;
    if (top + m.offsetHeight > innerHeight - 10) top = Math.max(10, rect.top - m.offsetHeight - 6);
    m.style.left = `${Math.max(12, left)}px`; m.style.top = `${top}px`;
  }
  anchor.classList.add("open");
}
function closeMenus() { $("#menus").innerHTML = ""; document.querySelectorAll(".open").forEach((b) => b.classList.remove("open")); }

/* ---------- Actions ---------- */

const appEl = () => $("#app");
function setPaneCollapsed(v) { appEl().classList.toggle("pane-collapsed", v); if (v) appEl().classList.remove("pane-full"); }
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 3200); }

function notifyRun(r) {
  const prefs = state.settings?.prefs || {};
  const done = r.status === "completed";
  if ((done && !prefs.notifyDone) || (!done && !prefs.notifyAttention)) return;
  const title = done ? "Run finished" : "Run stopped";
  const body = `${r.paper_title}${done && r.label ? " · " + (LABEL[r.label]?.short || r.label) : r.halt ? " · " + r.halt.short : ""}`;
  toast(`${title}: ${body}`);
  if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body });
}

async function newChat({ focus = null, papers = null } = {}) {
  const c = await api.post("/api/chats", { focus_run: focus, papers: papers || state.selected, project: state.projectId });
  state.chatId = c.id; state.chat = c; state.chatError = "";
  state.chats = [c, ...state.chats];
  return c;
}

async function openChat(id) {
  state.chat = await api.get(`/api/chats/${id}`);
  state.chatId = id; state.chatError = ""; state.page = "app";
  if (state.chat.focus_run) await focusRun(state.chat.focus_run, { open: false });
  renderAll();
}

async function sendMessage(textOverride) {
  const input = $("#input");
  const text = (textOverride ?? input?.value ?? "").trim();
  if (state.mode === "work") return startRuns(text);
  if (!text || state.streaming) return;
  state.draft = "";
  if (!state.chatId) await newChat({ focus: state.focusRunId });
  state.chat.messages.push({ role: "user", text });
  state.streaming = { text: "", tool: "", status: "" };
  state.chatError = "";
  state.page = "app";
  renderAll();
  await api.stream(`/api/chats/${state.chatId}/message`, { text }, (e) => {
    if (e.type === "token") { state.streaming.text += e.text; state.streaming.tool = ""; state.streaming.status = ""; }
    if (e.type === "tool") state.streaming.tool = e.label;
    if (e.type === "status") state.streaming.status = e.text;
    if (e.type === "error") state.chatError = e.message;
    renderCenter();
  });
  state.streaming = null;
  state.chat = await api.get(`/api/chats/${state.chatId}`);
  await refreshState();
  renderAll();
}

async function startRuns(note) {
  if (!state.selected.length) { toast("Pick a paper first."); return; }
  const m = currentModel();
  if (!modelHasKey(m)) { toast(`${m.name} needs a key. Add one in Settings.`); openSettings("models"); return; }
  if (m.tier === "blocked") { toast(`${m.name}'s free tier is too small for R2C. Pick another model.`); return; }
  const res = await api.post("/api/runs", { papers: state.selected });
  if (!res.ok) { toast(res.error || "Could not start the run."); return; }
  const slug = state.selected[0];
  const runId = `live:${slug}`;
  if (!state.chatId) await newChat({ focus: runId });
  const titles = state.selected.map((s) => paperBySlug(s)?.title || s);
  state.chat = await api.post(`/api/chats/${state.chatId}/focus`, { focus_run: runId, event: `Started a Work mode run on ${titles.join(", ")} with ${m.name}${titles.length > 1 ? " (queued one after another)" : ""}.` });
  const ev = state.chat.messages[state.chat.messages.length - 1];
  ev.run_id = runId;
  state.mode = "chat";
  state.draft = "";
  if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
  setTimeout(async () => { await refreshState(); await focusRun(runId, { open: state.settings.prefs.autoOpenPane !== false }); }, 2500);
  renderAll();
  if (note) setTimeout(() => sendMessage(note), 300);
}

function openSettings(section) {
  if (section) state.setSection = section;
  state.page = "settings";
  closeMenus();
  renderAll();
}

function collectSettingsForm() {
  const out = {};
  const prof = {};
  document.querySelectorAll("[data-profile]").forEach((i) => (prof[i.dataset.profile] = i.value));
  if (Object.keys(prof).length) out.profile = { ...state.settings.profile, ...prof };
  document.querySelectorAll("[data-setfield]").forEach((i) => (out[i.dataset.setfield] = i.value));
  return out;
}

async function saveSettings(extra = {}) {
  const form = collectSettingsForm();
  const keys = {};
  for (const [k, v] of Object.entries(state.draftKeys)) {
    if (v == null) continue;
    if (state.settings.keys[k]?.revealed && v === state.settings.keys[k].revealed) continue;
    keys[k] = v;
  }
  const payload = { ...form, ...extra };
  if (Object.keys(keys).length) payload.keys = keys;
  const res = await api.post("/api/settings", payload);
  state.draftKeys = {}; state.keyTests = {};
  state.settings = res.settings;
  toast(res.note || "Saved.");
  for (const k of Object.keys(keys)) if (keys[k]) testKey(k);
  renderAll();
}

async function testKey(id) {
  state.keyTests[id] = { ok: true, message: "Testing…" };
  if (state.page === "settings") renderSettings();
  state.keyTests[id] = await api.post("/api/keys/test", { provider: id });
  if (state.page === "settings") renderSettings();
}

function setTheme(v) {
  const root = document.documentElement;
  if (v === "system") delete root.dataset.theme; else root.dataset.theme = v;
  try { v === "system" ? localStorage.removeItem("r2c-theme") : localStorage.setItem("r2c-theme", v); } catch {}
  renderTopbar();
}

async function uploadFiles(files) {
  for (const f of files) {
    const res = await api.upload(f);
    if (!res.ok) { toast(res.error); continue; }
    toast(`Added ${f.name}`);
    if (!state.selected.includes(res.slug)) state.selected = [res.slug];
  }
  await refreshState();
  renderAll();
}

function renderAll() {
  const a = appEl();
  a.classList.toggle("page-settings", state.page === "settings");
  a.classList.toggle("page-compare", state.page === "compare");
  a.classList.toggle("page-projects", state.page === "projects");
  renderTopbar(); renderRail();
  if (state.page === "settings") return renderSettings();
  if (state.page === "projects") return renderProjects();
  renderSidebar();
  if (state.page === "compare") renderCompare(); else renderCenter();
  renderPane();
}

/* ---------- Events ---------- */

document.addEventListener("click", async (e) => {
  if (e.target.closest(".brand")) { closeMenus(); state.chatId = null; state.chat = null; state.page = "app"; state.view = "session"; renderAll(); return; }
  const t = e.target.closest("button, [data-row], [data-open-run], [data-run], [data-tab]");
  const inMenu = e.target.closest(".menu");
  if (!t) { if (!inMenu) closeMenus(); return; }
  if (t.disabled) return;
  const d = t.dataset;

  if (d.menu) { $(`.menu[data-id="${d.menu}"]`) ? closeMenus() : openMenu(d.menu, t); return; }
  if (d.cmp) { e.stopPropagation(); const id = d.cmp; state.compareIds = state.compareIds.includes(id) ? state.compareIds.filter((x) => x !== id) : [...state.compareIds, id]; renderSidebar(); return; }
  if (d.view) {
    if (state.page !== "app") { state.page = "app"; state.view = d.view; renderAll(); return; }
    if (state.view === d.view) appEl().classList.toggle("side-collapsed"); else { state.view = d.view; appEl().classList.remove("side-collapsed"); }
    renderRail(); renderSidebar(); return;
  }
  if (d.chat) { await openChat(d.chat); return; }
  if (d.openRun || d.run) { closeMenus(); if (state.page === "compare") state.page = "app"; await focusRun(d.openRun || d.run); return; }
  if (d.setFocus != null) { closeMenus(); if (d.setFocus) await focusRun(d.setFocus); else { state.chat = await api.post(`/api/chats/${state.chatId}/focus`, { focus_run: null }); renderAll(); } return; }
  if (d.mode) { state.draft = $("#input")?.value || ""; state.mode = d.mode; renderCenter(); $("#input")?.focus(); return; }
  if (d.tab) { state.tab = d.tab; setPaneCollapsed(false); renderPane(); return; }
  if (d.row) { state.openRows.has(d.row) ? state.openRows.delete(d.row) : state.openRows.add(d.row); renderTab(); return; }
  if (d.code) { state.codeFile = +d.code; renderTab(); return; }
  if (d.suggest) { sendMessage(d.suggest); return; }
  if (d.chatPaper) { state.selected = [d.chatPaper]; state.mode = "chat"; const r = bestRunFor(d.chatPaper); await newChat({ focus: r?.id || null, papers: [d.chatPaper] }); if (r) await focusRun(r.id, { open: true }); renderAll(); return; }
  if (d.runPaper) { state.selected = [d.runPaper]; state.mode = "work"; renderAll(); $("#input")?.focus(); return; }
  if (d.togglePaper) {
    const s = d.togglePaper;
    state.selected = state.selected.includes(s) ? state.selected.filter((x) => x !== s) : [...state.selected, s];
    renderTopbar(); renderSidebar(); renderCenter();
    if (inMenu) { const m = $(".menu"); if (m) m.innerHTML = menuHtml(m.dataset.id); }
    return;
  }
  if (d.unqueue) { await api.post("/api/queue/remove", { paper: d.unqueue }); await refreshState(); renderSidebar(); return; }
  if (d.model) {
    closeMenus();
    const res = await api.post("/api/settings", { model: d.model });
    state.settings = res.settings;
    toast(res.note || "Model updated.");
    if (state.pendingResume) { state.pendingResume = false; await resumeRun(); }
    renderAll(); return;
  }
  if (d.setsec) { collectSettingsForm(); state.setSection = d.setsec; renderSettings(); return; }
  if (d.pref) { state.settings.prefs[d.pref] = !state.settings.prefs[d.pref]; await api.post("/api/settings", { prefs: state.settings.prefs }); renderSettings(); return; }
  if (d.level) { collectSettingsForm(); state.settings.profile.level = d.level; renderSettings(); return; }
  if (d.depth) { state.settings.prefs.explainDepth = d.depth; await api.post("/api/settings", { prefs: state.settings.prefs }); renderSettings(); return; }
  if (d.area) { collectSettingsForm(); const a = state.settings.profile.areas; state.settings.profile.areas = a.includes(d.area) ? a.filter((x) => x !== d.area) : [...a, d.area]; renderSettings(); return; }
  if (d.themeSet) { setTheme(d.themeSet); renderSettings(); return; }
  if (d.showkey) {
    const id = d.showkey;
    const input = $(`[data-key="${id}"]`);
    if (input?.value.trim()) state.draftKeys[id] = input.value.trim();
    state.showKey[id] = !state.showKey[id];
    if (state.showKey[id] && state.settings.keys[id].set && state.draftKeys[id] == null) {
      const v = await api.get(`/api/keys/${id}`);
      state.settings.keys[id].revealed = v.value;
    }
    renderSettings(); return;
  }
  if (d.testkey) { testKey(d.testkey); return; }
  if (d.clearkey) { state.draftKeys = { [d.clearkey]: "" }; await saveSettings(); return; }

  const a = d.action;
  if (!a) return;
  closeMenus();
  const actions = {
    settings: () => openSettings(state.page === "settings" ? null : "models"),
    settingsModels: () => openSettings("models"),
    settingsProfile: () => openSettings("profile"),
    settingsUsage: () => openSettings("usage"),
    settingsShortcuts: () => openSettings("shortcuts"),
    closeSettings: () => { state.page = "app"; renderAll(); },
    saveSettings: () => saveSettings(),
    togglePane: () => setPaneCollapsed(!appEl().classList.contains("pane-collapsed")),
    // Full screen: the run panel takes the whole window and the chat hides.
    widePane: () => { const on = !appEl().classList.contains("pane-full"); appEl().classList.toggle("pane-full", on); if (on) setPaneCollapsed(false); renderPane(); },
    toggleSide: () => appEl().classList.toggle("side-collapsed"),
    newSession: () => { state.chatId = null; state.chat = null; state.page = "app"; state.view = "session"; renderAll(); },
    send: () => sendMessage(),
    addPaper: () => $("#fileInput").click(),
    compare: () => openCompare(),
    closeCompare: () => { state.page = "app"; renderAll(); },
    stopRun: async () => { const r = await api.post(`/api/runs/${encodeURIComponent(state.focusRunId)}/stop`); toast(r.ok ? "Stopping the run. Finished stages are kept." : r.error); await refreshState(); await loadRun(state.focusRunId); renderAll(); },
    resume: () => resumeRun(),
    switchModel: () => { state.pendingResume = true; openMenu("modelMenu", $("#modelBtn")); },
    reveal: async () => { const r = await api.post("/api/open", { run_id: state.focusRunId, what: "folder" }); if (!r.ok) toast(r.error); },
    toggleShare: async () => {
      const visibility = state.chat.visibility === "shared" ? "private" : "shared";
      const r = await api.post(`/api/chats/${state.chatId}/share`, { visibility });
      if (!r.ok) return toast(r.error);
      Object.assign(state.chat, { visibility: r.visibility });
      toast(visibility === "shared" ? "Everyone in the project can now read and add to this conversation." : "Only you can see this conversation now.");
      await refreshState(); renderAll();
    },
    runNotebook: async () => {
      const r = await api.post(`/api/runs/${encodeURIComponent(state.focusRunId)}/notebook`);
      if (!r.ok) return toast(r.error);
      state.run.notebook_run = r.notebook_run;
      renderPane();
    },
    openNotebook: async () => { const r = await api.post("/api/open", { run_id: state.focusRunId, what: "notebook" }); toast(r.ok ? "Opening the notebook in your default app" : r.error); },
    revealWorkspace: () => toast(state.workspace),
    askNotify: async () => { await Notification.requestPermission(); renderSettings(); },
    testNotify: () => { if (Notification.permission === "granted") new Notification("R2C Studio", { body: "This is how run updates will look." }); else toast("Notifications are not allowed in this browser."); },
  };
  actions[a]?.();
});

async function resumeRun() {
  const r = state.run;
  if (!r) return;
  const res = await api.post(`/api/runs/${encodeURIComponent(r.id)}/resume`);
  if (!res.ok) { toast(res.error); return; }
  toast("Resuming. Finished stages are kept.");
  if (state.chatId) state.chat = await api.post(`/api/chats/${state.chatId}/focus`, { focus_run: r.id, event: `Resumed the run on ${r.paper_title} with ${currentModel().name}.` });
  setTimeout(async () => { await refreshState(); await loadRun(r.id); renderAll(); }, 2500);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenus();
  if (e.target.id === "input" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  if ((e.metaKey || e.ctrlKey) && e.key === ",") { e.preventDefault(); openSettings(); }
  if ((e.metaKey || e.ctrlKey) && e.key === "\\") { e.preventDefault(); setPaneCollapsed(!appEl().classList.contains("pane-collapsed")); }
  if (e.key === "Escape" && appEl().classList.contains("pane-full")) { appEl().classList.remove("pane-full"); renderPane(); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") { e.preventDefault(); appEl().classList.toggle("side-collapsed"); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j" && state.page === "app") { e.preventDefault(); state.draft = $("#input")?.value || ""; state.mode = state.mode === "work" ? "chat" : "work"; renderCenter(); $("#input")?.focus(); }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "input") { state.draft = e.target.value; e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 180) + "px"; }
  if (e.target.dataset.key) state.draftKeys[e.target.dataset.key] = e.target.value;
});
document.addEventListener("change", (e) => {
  if (e.target.id === "fileInput") { uploadFiles([...e.target.files]); e.target.value = ""; }
});
["dragover", "dragenter"].forEach((ev) => document.addEventListener(ev, (e) => { e.preventDefault(); $("#dropzone")?.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => document.addEventListener(ev, (e) => { e.preventDefault(); $("#dropzone")?.classList.remove("over"); }));
document.addEventListener("drop", (e) => { const files = [...(e.dataTransfer?.files || [])]; if (files.length) uploadFiles(files); });

$("#themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  const dark = root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  setTheme(dark ? "light" : "dark");
  if (state.page === "settings") renderSettings();
});

(() => {
  const rz = $("#resizer");
  let dragging = false;
  rz.addEventListener("mousedown", (e) => { if (appEl().classList.contains("pane-collapsed")) return; dragging = true; rz.classList.add("dragging"); e.preventDefault(); });
  addEventListener("mousemove", (e) => { if (!dragging) return; appEl().classList.remove("pane-wide"); appEl().style.setProperty("--pane-w", Math.min(75, Math.max(28, ((innerWidth - e.clientX) / innerWidth) * 100)) + "%"); });
  addEventListener("mouseup", () => { dragging = false; rz.classList.remove("dragging"); });
})();

/* ---------- Polling ---------- */

let lastSig = "";
async function poll() {
  try {
    await refreshState();
    const focus = runById(state.focusRunId);
    const runChanged = focus && (state.run?.status !== focus.status || state.run?.stages_done !== focus.stages_done || state.run?.updated_at !== focus.updated_at);
    const nbBusy = state.run && notebookBusy(state.run);
    if (focus && (runChanged || nbBusy || focus.status === "running")) await loadRun(state.focusRunId);
    if (nbBusy && state.tab === "notebook" && state.page === "app") renderPane();
    // Redraw only when something visible changed, so clicks and scroll survive.
    const sig = JSON.stringify([state.runs, state.papers, state.chats.map((c) => [c.id, c.title, c.updated_at]), state.engine, state.queue, state.settings?.model, state.logText.length]);
    if (sig === lastSig && !runChanged) return;
    lastSig = sig;
    if (state.page === "settings" || state.page === "projects") { renderTopbar(); return; }
    if (document.activeElement?.id === "input" || state.streaming || state.page === "compare") { renderTopbar(); renderSidebar(); renderPane(); return; }
    const keep = $(".start")?.scrollTop;
    renderAll();
    if (keep != null && $(".start")) $(".start").scrollTop = keep;
  } catch {}
}

/* ---------- Boot ---------- */

// After every script has loaded, so feature files (projects.js) are ready.
addEventListener("DOMContentLoaded", async () => {
  try { const th = localStorage.getItem("r2c-theme"); if (th) document.documentElement.dataset.theme = th; } catch {}
  if (!(await ensureSignedIn())) return;
  await refreshState();
  state.ready = true;
  setPaneCollapsed(true);
  renderAll();
  setInterval(poll, 3000);
});
