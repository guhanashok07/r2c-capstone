/* R2C Studio prototype (Wizard of Oz).
 *
 * Run data is real: data.js is generated from an example run by build_data.py.
 * Chat replies, the simulated run, menus, profile, and settings are scripted
 * here. Nothing talks to a backend yet.
 */

const D = window.R2C_DATA;
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Icons (inline SVG, stroke) ---------- */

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
  user: '<circle cx="10" cy="7" r="3"/><path d="M4 17c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5"/>',
  key: '<circle cx="7" cy="12.5" r="3"/><path d="M9.2 10.3L16 3.5M13.5 6l2 2"/>',
  sliders: '<path d="M4 6h12M4 14h12"/><circle cx="8" cy="6" r="1.8"/><circle cx="12.5" cy="14" r="1.8"/>',
  chart: '<path d="M4 16V9M9 16V4M14 16v-5"/>',
  lock: '<rect x="4.5" y="9" width="11" height="8" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>',
  keyboard: '<rect x="2.5" y="5" width="15" height="10" rx="1.5"/><path d="M5.5 8h1M9.5 8h1M13.5 8h1M6 12h8"/>',
  notebook: '<rect x="4" y="2.5" width="12" height="15" rx="1.5"/><path d="M7 2.5v15M9.5 6.5h4M9.5 9.5h4"/>',
};
const icon = (name, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
const chev = () => icon("chev", 14).replace("<svg", '<svg class="chev"');

/* ---------- State ---------- */

const STAGE_COUNT = D.stages.length;
const stageIndex = (id) => D.stages.findIndex((s) => s.id === id);

const state = {
  scenario: "completed",
  page: "app",
  setSection: "profile",
  view: "session",
  tab: "overview",
  mode: "chat",
  workspace: "~/research/active-learning",
  papers: [
    { file: "deep-batch-active-learning.pdf", title: D.paper.title, status: D.label, runs: 3 },
    { file: "bayesian-active-learning.pdf", title: "Deep Bayesian Active Learning with Image Data", status: "not run", runs: 0 },
    { file: "dlinear-forecasting.pdf", title: "Are Transformers Effective for Time Series Forecasting?", status: "not run", runs: 0 },
  ],
  selected: ["deep-batch-active-learning.pdf"],
  run: { status: "completed", done: STAGE_COUNT },
  thread: [],
  codeFile: 0,
  openRows: new Set(),
  unread: false,
  model: "gemini-2.5-flash",
  keys: { google: "demo-key-for-prototype-not-real", openai: "", anthropic: "", groq: "" },
  showKey: {},
  profile: {
    name: "Alex Rivera",
    email: "alex@example.com",
    role: "Applied ML engineer",
    level: "Intermediate",
    org: "",
    areas: ["Active learning", "Forecasting"],
  },
  prefs: { notifyDone: true, notifyAttention: true, notifySound: false, autoOpenPane: true, explainDepth: "Balanced" },
  onboard: { folder: false, model: false, paper: false },
};

const MODELS = [
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "Google", note: "Free tier · daily quota", dot: "warn" },
  { id: "gpt-5.6-luna", name: "GPT-5.6 Luna", provider: "OpenAI", note: "About $0.45 a run", dot: "idle" },
  { id: "gpt-5.6-terra", name: "GPT-5.6 Terra", provider: "OpenAI", note: "About $5 a run · best label in tests", dot: "idle" },
  { id: "claude-sonnet-5", name: "Claude Sonnet 5", provider: "Anthropic", note: "Key not set", dot: "idle" },
  { id: "gpt-oss-120b", name: "GPT-OSS 120B", provider: "Groq", note: "Free tier too small for R2C", dot: "bad" },
];
const currentModel = () => MODELS.find((m) => m.id === state.model);
const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

/* ---------- View registry (the extension point) ---------- */

const views = [];
function registerView(v) { views.push(v); }

registerView({ id: "session", title: "Sessions", icon: "chat", sidebar: sidebarSessions });
registerView({ id: "papers", title: "Papers", icon: "file", sidebar: sidebarPapers });
registerView({ id: "runs", title: "Runs", icon: "history", sidebar: sidebarRuns });
registerView({ id: "tools", title: "Research tools", icon: "grid", sidebar: sidebarTools });

/* ---------- Derived data ---------- */

const demoAccuracy = (() => {
  const m = /test accuracy=([0-9.]+)/.exec(D.demo_verdict?.evidence_line || "");
  return m ? m[1] : "n/a";
})();
const minutes = Math.round((D.totals.elapsed_s || 0) / 60);
const checksPassed = D.checks.filter((c) => c.verdict === "pass");
const checksBlocked = D.checks.filter((c) => c.verdict !== "pass");
const claimsVerified = D.claims.filter((c) => c.status.startsWith("verified"));
const claimsUntested = D.claims.filter((c) => c.status.startsWith("untested"));
const assumptionCount = (D.docs.assumptions.match(/^## A\d+/gm) || []).length;
const deferredCount = (D.docs.deferred.match(/^### F\d+/gm) || []).length;
const codeCellCount = D.notebook.filter((c) => c.type === "code").length;

const LABEL = {
  verified: { tone: "Verified", rest: "at demo scale.", cls: "", pill: "verified", step: 3 },
  draft: { tone: "Draft.", rest: "Needs your review before you rely on it.", cls: "draft", pill: "draft", step: 2 },
  uncertified: { tone: "Uncertified.", rest: "New territory, nothing verified the core.", cls: "muted", pill: "uncertified", step: 1 },
  explanation_only: { tone: "Explanation only.", rest: "No reliable code was produced.", cls: "muted", pill: "uncertified", step: 0 },
};

const CLAIM_STATUS = {
  verified_at_scale: ["verified", "Verified at demo scale"],
  untested_at_this_scale: ["untested", "Untested at this scale"],
  contradicted: ["halted", "Contradicted"],
  suspect_our_implementation: ["draft", "Needs a fix on our side"],
  directionally_checked: ["draft", "Directionally checked"],
};

// Turn the halt record's raw reason into a cause a person can act on. The
// halt class alone is not enough: a used-up quota is recorded as a
// transport failure, and REPORT.md then blames the server.
function classifyHalt(reason) {
  const r = (reason || "").toLowerCase();
  if (r.includes("quota")) return { kind: "quota", title: "Your Google free quota ran out.", short: "Google's free quota for today is used up" };
  if (r.includes("rate limit") || r.includes("tokens per minute")) return { kind: "rate", title: "The model's rate limit was hit.", short: "The provider's per-minute limit was hit" };
  if (r.includes("high demand") || r.includes("overloaded") || r.includes("503")) return { kind: "overload", title: "The model was overloaded.", short: "The provider was overloaded" };
  if (r.includes("api key") || r.includes("unauthorized") || r.includes("401")) return { kind: "auth", title: "The API key was rejected.", short: "The API key was rejected" };
  return { kind: "other", title: "Something outside the paper failed.", short: "An infrastructure step failed" };
}
const HALT = D.halt_example || { stage: "stage_1", reason: "You exceeded your current quota", halt_class: "transport_failure" };
const HALT_CAUSE = classifyHalt(HALT.reason);
const HALT_STAGE = D.stages[Math.max(0, stageIndex(HALT.stage))];

// Which tab unlocks after which stage finishes. Results arrive progressively.
const TAB_UNLOCK = { method: "stage_1x", decisions: "stage_2x", code: "stage_2d", notebook: "stage_3c", overview: "stage_5", evidence: "stage_5", report: "stage_5", timeline: null };
const tabReady = (tab) => {
  const need = TAB_UNLOCK[tab];
  return !need || state.run.done > stageIndex(need);
};

/* ---------- Thread script ---------- */

function initialThread() {
  return [
    { kind: "user", text: "I want to know if BADGE is worth trying for our labeling budget. Can you implement it from the paper?", mode: "work" },
    { kind: "assistant", html: `<p>I'll run the full R2C pipeline on <strong>${esc(D.paper.title)}</strong>. On this model it takes about ${minutes} minutes. You can keep chatting with me while it runs, and results show up in the panel on the right as each stage finishes.</p><p>Everything is also written to <code>r2c_runs/${esc(D.slug)}/</code> in your workspace, same as before.</p>` },
    { kind: "run" },
  ];
}

const STAGE_EVENTS = {
  stage_1: { tone: "warn", glyph: "alert", html: "<b>Map the method.</b> The paper map failed a format check (an id prefix). R2C retried once and it passed.", tab: "timeline", link: "Timeline" },
  stage_1x: { tone: "good", glyph: "ok", html: () => `<b>Method explanation ready.</b> METHOD.md walks through the method section by section.`, tab: "method", link: "Read" },
  stage_2x: { tone: "", glyph: "info", html: "<b>Decision made for you.</b> Training epochs raised from 8 to 50 so the demo model actually learns. You can override this.", tab: "decisions", link: "Review" },
  stage_2d: { tone: "good", glyph: "ok", html: () => `<b>Code package ready.</b> ${D.code_files.length} files in <code>method/</code>, with ${D.tests.length} element tests.`, tab: "code", link: "Browse" },
  stage_3c: { tone: "good", glyph: "ok", html: () => `<b>Notebook ran end to end.</b> Demo test accuracy reached ${demoAccuracy}.`, tab: "notebook", link: "Open" },
};

function finalMessages() {
  return [
    { kind: "evt", tone: "good", glyph: "ok", html: `<b>Delivered.</b> Verified at demo scale · ${minutes} min · $${D.cost_usd?.toFixed(2)}`, tab: "overview", link: "Open results" },
    { kind: "assistant", html: `<p><strong>Short answer:</strong> the algorithm is implemented faithfully, and ${claimsVerified.length} of the paper's ${D.claims.length} claims held up in behavioral checks at demo scale, including that its picks differ from random selection.</p><p><strong>What this does not tell you yet:</strong> whether BADGE beats your current approach at your scale. The paper's full benchmark was not reproduced, and ${checksBlocked.length} checks could not run because of a naming gap on R2C's side, not a problem with the paper.</p><p>If you want a next step, I can adapt the notebook to a slice of your own data and compare against random selection.</p>` },
  ];
}

function completedThread() {
  const t = initialThread();
  t.push({ kind: "evt", ...STAGE_EVENTS.stage_1 });
  t.push({ kind: "user", text: "While that runs, what's the core idea, in plain words?" });
  t.push({ kind: "assistant", html: "<p>BADGE picks which unlabeled examples to send for labeling. For each example, it asks how much the model would have to change if its own best guess were the true label. A big change means the model is unsure about that example.</p><p>It then picks a batch that is <strong>both</strong> uncertain and spread out, so you don't pay to label ten near-copies of the same confusing image. The spreading uses k-means++ seeding on those change vectors.</p>" });
  for (const id of ["stage_1x", "stage_2x", "stage_2d", "stage_3c"]) t.push({ kind: "evt", ...STAGE_EVENTS[id] });
  return t.concat(finalMessages());
}

function haltedThread() {
  const t = initialThread();
  t.push({ kind: "evt", tone: "bad", glyph: "stop", html: `<b>Stopped at ${esc(HALT_STAGE.name)}.</b> ${esc(HALT_CAUSE.short)}. Nothing about the paper or your setup is wrong.`, tab: "overview", link: "See fixes" });
  t.push({ kind: "assistant", html: `<p>The run stopped because Google's free quota for today ran out. Finished stages are saved, so resuming skips them.</p><p>You have three ways forward, listed in the panel. If you want results today, switching to GPT-5.6 Luna costs about 45 cents for this paper.</p>` });
  return t;
}

const CANNED = [
  [/verif|label|trust/i, () => `<p>"Verified" here means two specific things: the code runs, and at least one behavioral check that would fail for a broken version passed. In this run, ${claimsVerified.length} claims passed checks like that.</p><p>It does <strong>not</strong> mean the paper's headline numbers were reproduced. The Overview tab lists exactly what the label covers and what it leaves out.</p>`],
  [/assum|epoch|override|decision/i, () => "<p>R2C made one decision for you: it raised training epochs from 8 to 50, because the demo model stayed near chance with 8. An expert might instead lower dropout or mini-batch the labeled set. The Decisions tab has the full reasoning and how to change it.</p>"],
  [/check|could not|blocked/i, () => `<p>${checksBlocked.length} of ${D.checks.length} checks could not run. Three of them look for a function named like <code>core_set</code>, and BADGE doesn't have one, so they couldn't attach to the code. That is a gap in R2C's checks, not evidence about the paper. The Evidence tab lists each one.</p>`],
  [/cost|price|\$|time|long/i, () => `<p>The example run took ${minutes} minutes and cost about $${D.cost_usd?.toFixed(2)} on ${esc(D.model)}. The same paper on GPT-5.6 Luna at low effort cost about $0.44 but ended at Draft.</p>`],
  [/quota|stop|halt|resume/i, () => "<p>Google's free tier caps daily requests, and a full run makes a lot of them. Resuming tomorrow costs nothing; switching to a paid model finishes today. Finished stages are never redone either way.</p>"],
];
function cannedReply(text) {
  for (const [re, fn] of CANNED) if (re.test(text)) return fn();
  return "<p>Prototype note: chat replies are scripted for now. Try asking about the label, the checks that could not run, the decisions R2C made, the cost, or why a run stopped.</p>";
}

/* ---------- Scenarios ---------- */

const SCENARIOS = [
  ["completed", "Finished run", "Results in the panel, conversation history"],
  ["running", "Live run", "Watch stages finish while you chat"],
  ["halted", "Run stopped", "Quota ran out, with ways to recover"],
  ["firstRun", "First launch", "Onboarding before any key or paper"],
];

function setScenario(id) {
  clearInterval(timer);
  window.collab?.onScenario(id);
  state.scenario = id;
  state.page = "app";
  state.mode = "chat";
  state.tab = "overview";
  state.unread = false;
  if (id === "completed") { state.run = { status: "completed", done: STAGE_COUNT }; state.thread = completedThread(); setPaneCollapsed(false); }
  if (id === "halted") { state.run = { status: "halted", done: stageIndex(HALT.stage) }; state.thread = haltedThread(); setPaneCollapsed(false); }
  if (id === "firstRun") {
    state.onboard = { folder: false, model: false, paper: false };
    state.run = { status: "none", done: 0 }; state.thread = []; setPaneCollapsed(true);
  }
  if (id === "running") { startSimulatedRun(false); return; }
  window.collab?.afterScenario(id);
  renderAll();
}

/* ---------- Rendering: shell ---------- */

function renderTopbar() {
  const n = state.selected.length;
  const firstRun = state.scenario === "firstRun";
  $("#workspaceBtn").innerHTML = `${icon("folder", 15)}<span>${firstRun && !state.onboard.folder ? "No folder" : esc(state.workspace)}</span>${chev()}`;
  $("#paperBtn").innerHTML = firstRun && !state.onboard.paper
    ? `${icon("file", 15)}<span>No paper</span>${chev()}`
    : n === 1
      ? `${icon("file", 15)}<span>${esc(state.selected[0])}</span>${chev()}`
      : `${icon("file", 15)}<span>${n} papers</span><span class="count-badge">queue</span>${chev()}`;
  const m = currentModel();
  $("#modelBtn").innerHTML = firstRun && !state.onboard.model
    ? `<span class="dot idle"></span>No model connected`
    : `<span class="dot ${m.dot}"></span>${esc(m.name)}<span style="color:var(--faint)">${esc(m.provider)}</span>`;
  const dark = document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  $("#themeBtn").innerHTML = icon(dark ? "sun" : "moon");
  window.collab?.renderProfileBtn();
}

function renderRail() {
  const top = views.map((v) => `<button class="rail-btn ${state.page === "app" && state.view === v.id ? "active" : ""}" data-view="${v.id}" aria-label="${esc(v.title)}">${icon(v.icon, 18)}<span class="tip">${esc(v.title)}</span></button>`).join("");
  $("#rail").innerHTML = (window.collab?.railBtn() || "") + top + `<div class="rail-spacer"></div><div class="rail-hr"></div>
    <button class="rail-btn ${state.page === "settings" ? "active" : ""}" data-action="settings" aria-label="Settings">${icon("settings", 18)}<span class="tip">Settings</span></button>`;
}

function renderSidebar() {
  const v = views.find((x) => x.id === state.view);
  $("#sidebar").innerHTML = v.sidebar();
}

function sessionMeta() {
  if (state.run.status === "running") return `<span class="pill running">running</span>`;
  if (state.run.status === "halted") return `<span class="pill halted">stopped</span>`;
  if (state.unread) return `<span class="dot" style="background:var(--accent)"></span>`;
  return `<span class="meta">now</span>`;
}

function sidebarSessions() {
  if (window.branches?.inProject()) return window.branches.sidebarHtml();
  if (state.scenario === "firstRun") {
    return `<button class="side-new" data-action="newSession">${icon("plus", 15)} New session</button>
      <p class="menu-foot" style="padding:4px 8px">Your conversations and runs will show up here.</p>`;
  }
  return `
    <button class="side-new" data-action="newSession">${icon("plus", 15)} New session</button>
    <div class="side-section">
      <div class="side-head"><span class="side-title">Today</span></div>
      <button class="side-item active"><span class="name">Is BADGE worth trying?</span>${sessionMeta()}</button>
      <button class="side-item"><span class="name">Bayesian AL, quick read</span><span class="meta">2h</span></button>
    </div>
    <div class="side-section">
      <div class="side-head"><span class="side-title">Earlier</span></div>
      <button class="side-item"><span class="name">Compare Luna vs Terra runs</span><span class="meta">Sep 4</span></button>
      <button class="side-item"><span class="name">Setup and keys</span><span class="meta">Sep 2</span></button>
    </div>`;
}

function sidebarPapers() {
  return `
    <button class="side-new" data-action="addPaper">${icon("plus", 15)} Add paper to workspace</button>
    <div class="side-section">
      <div class="side-head"><span class="side-title">${esc(state.workspace.split("/").pop())}</span></div>
      ${state.papers.map((p) => `
        <button class="side-item ${state.selected.includes(p.file) ? "active" : ""}" data-toggle-paper="${esc(p.file)}">
          ${icon("file", 15)}
          <span style="min-width:0"><span class="name" style="display:block">${esc(p.title)}</span><span class="sub mono">${esc(p.file)}</span></span>
        </button>
        <div style="padding:0 8px 8px 32px">${p.status === "not run" ? `<span class="pill idle">not run</span>` : `<span class="pill ${LABEL[p.status].pill}">${esc(p.status)}</span> <span class="sub" style="display:inline">${p.runs} runs</span>`}</div>`).join("")}
    </div>`;
}

function sidebarRuns() {
  const runs = [
    ["gpt-5.6-terra · medium", "verified", "21 min · $5.40", true],
    ["gpt-5.6-luna · medium", "draft", "22 min · $0.73", false],
    ["gpt-5.6-luna · low", "draft", "19 min · $0.44", false],
    ["gemini-2.5-flash", "halted", "Stopped at stage 2 · quota", false],
  ];
  return `
    <div class="side-section">
      <div class="side-head"><span class="side-title">deep-batch-active-learning</span></div>
      ${runs.map(([m, l, meta, on]) => `
        <button class="side-item ${on ? "active" : ""}" ${l === "halted" ? 'data-scenario="halted"' : on ? 'data-scenario="completed"' : 'data-action="otherRun"'}>
          <span style="min-width:0"><span class="name" style="display:block">${esc(m)}</span><span class="sub">${esc(meta)}</span></span>
          <span class="pill ${l === "halted" ? "halted" : LABEL[l].pill}" style="margin-left:auto">${l}</span>
        </button>`).join("")}
    </div>
    <div class="side-section"><button class="side-new" data-action="compare">${icon("plus", 15)} Compare runs</button></div>`;
}

function sidebarTools() {
  const tools = [
    ["R2C pipeline", "Paper to verified code", true],
    ["Literature map", "Related work around a paper", false],
    ["Dataset finder", "Find data a method needs", false],
    ["Experiment log", "Track runs on your own data", false],
  ];
  return `
    <div class="side-section">
      <div class="side-head"><span class="side-title">Installed</span></div>
      ${tools.filter((t) => t[2]).map(([n, d]) => `<button class="side-item active"><span><span class="name" style="display:block">${n}</span><span class="sub">${d}</span></span></button>`).join("")}
    </div>
    <div class="side-section">
      <div class="side-head"><span class="side-title">Available later</span></div>
      ${tools.filter((t) => !t[2]).map(([n, d]) => `<button class="side-item" data-action="toolSoon"><span><span class="name" style="display:block">${n}</span><span class="sub">${d}</span></span></button>`).join("")}
    </div>
    <p class="menu-foot" style="padding:12px 8px">Each tool plugs into the same workspace, chat, and side panel. R2C is the first one.</p>`;
}

/* ---------- Rendering: conversation ---------- */

function runBlockHtml() {
  const r = state.run;
  const halted = r.status === "halted";
  const strip = D.stages.map((s, i) => `<i class="${i < r.done ? "done" : i === r.done && r.status === "running" ? "now" : i === r.done && halted ? "halt" : ""}"></i>`).join("");
  const now = D.stages[Math.min(r.done, STAGE_COUNT - 1)];
  const meta = r.status === "running"
    ? `Stage ${r.done + 1} of ${STAGE_COUNT} · ${esc(now.name)}`
    : halted ? `Stopped at stage ${r.done + 1} · ${esc(now.name)}`
    : `Finished · ${minutes} min · ${esc(D.model)}`;
  const link = r.status === "running" ? "Watch" : halted ? "Fix and resume" : "Open results";
  return `<div class="runblock">
    <div class="runblock-top">
      <span class="runblock-title">Work mode run</span>
      <span class="runblock-meta">${meta}${window.collab?.byInline() || ""}</span>
      <button class="link" data-action="openPane">${link}</button>
    </div>
    <div class="mini-strip">${strip}</div>
  </div>`;
}

function renderCenter() {
  if (state.scenario === "firstRun" && state.thread.length === 0) { renderWelcome(); return; }
  const renderMsg = (m) => {
    const shared = window.collab?.msgHtml(m);
    if (shared) return shared;
    if (m.kind === "user") return `<div class="msg user">${m.mode === "work" ? `<div class="msg-who" style="color:var(--accent)">${icon("bolt", 12)} Work mode</div>` : ""}${esc(m.text)}</div>`;
    if (m.kind === "assistant") return `<div class="msg assistant"><div class="msg-who">R2C</div>${m.html}</div>`;
    if (m.kind === "run") return runBlockHtml();
    if (m.kind === "evt") {
      const html = typeof m.html === "function" ? m.html() : m.html;
      return `<div class="evt ${m.tone}"><span class="glyph">${icon(m.glyph, 15)}</span><span>${html}</span>${m.tab ? `<button class="link" data-goto-tab="${m.tab}">${m.link}</button>` : ""}</div>`;
    }
    return "";
  };
  const items = state.thread.map((m) => { const h = renderMsg(m); return window.collab?.withActions?.(m, h) ?? h; }).join("");

  const paperChip = state.selected.length === 1 ? state.selected[0].replace(".pdf", "") : `${state.selected.length} papers`;
  const work = state.mode === "work";
  const busy = state.run.status === "running";
  const lock = window.collab?.composerLock();
  const noRun = window.collab?.runLocked();
  const projHead = window.collab?.headerHtml();
  $("#center").innerHTML = `
    <div class="thread-head">${projHead || `
      <button class="icon-btn" data-action="toggleSide" title="Toggle sidebar">${icon("sidebar")}</button>
      <div>
        <div class="thread-title">${state.scenario === "firstRun" ? "New session" : "Is BADGE worth trying?"}</div>
        <div class="thread-sub">${esc(state.workspace)} · chat and runs share one context</div>
      </div>
      <span class="spacer"></span>
      ${busy ? `<span class="pill running">${icon("replay", 12)} run in background</span>` : ""}`}
    </div>
    ${window.collab?.trailHtml?.() || ""}
    <div class="thread" id="thread"><div class="thread-inner">${items}</div></div>
    ${lock || `<div class="composer-wrap">
      <div class="composer ${work ? "work" : ""}">
        ${work ? `<div class="work-note">${icon("bolt", 14)} Work mode runs the full R2C pipeline on ${esc(paperChip)}. About 20 minutes to a few hours, in the background.</div>` : ""}
        <textarea id="input" rows="1" placeholder="${work ? "Say what you want from this paper, for example: implement it and check the main claim" : "Ask about the paper, a run, or the code"}"></textarea>
        <div class="composer-bar">
          <div class="modes" role="tablist" aria-label="Mode">
            <button class="${!work ? "on" : ""}" data-mode="chat">${icon("chat", 13)} Chat</button>
            <button class="${work ? "on work" : ""}${noRun ? " locked" : ""}" data-mode="work"${noRun ? ` title="${esc(window.collab.runLockMsg())}"` : ""}>${icon("bolt", 13)} Work</button>
          </div>
          <button class="chip" data-menu="paperMenu">${icon("attach", 14)} ${esc(paperChip)}</button>
          <button class="chip" data-menu="modelMenu"><span class="dot ${currentModel().dot}"></span>${esc(currentModel().name)}</button>
          <span class="spacer"></span>
          <button class="send" data-action="send" aria-label="${work ? "Start run" : "Send"}">${icon(work ? "play" : "send")}</button>
        </div>
      </div>
      <div class="composer-hint">${work ? (busy ? "A run is already going. New runs queue behind it." : "Enter starts the run · Switch back to Chat anytime") : "Enter to send · Shift+Enter for a new line · Runs keep going while you chat"}</div>
    </div>`}`;
  const th = $("#thread");
  th.scrollTop = th.scrollHeight;
}

function renderWelcome() {
  const o = state.onboard;
  const ready = o.folder && o.model && o.paper;
  const step = (n, done, title, desc, opts) => `<div class="step ${done ? "done" : ""}">
      <span class="num">${done ? icon("check", 13) : n}</span>
      <div><div class="t">${title}</div><div class="d">${desc}</div>${done ? "" : `<div class="opts">${opts}</div>`}</div>
      <span>${done ? `<span class="pill verified">done</span>` : ""}</span>
    </div>`;
  $("#center").innerHTML = `<div class="welcome"><div class="welcome-inner">
    <div class="pane-eyebrow" style="margin-bottom:10px">Welcome to R2C Studio</div>
    <h1>Turn a paper into code <span class="tone">you can check.</span></h1>
    <p class="lede">Three steps and you're in. Nothing leaves your machine except the text sent to the model provider you pick.</p>
    ${step(1, o.folder, "Choose a workspace folder", o.folder ? esc(state.workspace) : "Papers, runs, and results live here, like a project folder in an editor.",
      `<button class="btn primary" data-onboard="folder">${icon("folder", 14)} Choose folder…</button>`)}
    ${step(2, o.model, "Connect a model", o.model ? "Gemini 2.5 Flash, free tier" : "Gemini's free tier is enough to try a paper a day. Paid models finish faster and stop less.",
      `<button class="btn primary" data-onboard="model">Use Gemini, free</button><button class="btn" data-action="settingsModels">Other providers</button>`)}
    ${step(3, o.paper, "Pick a paper", o.paper ? "deep-batch-active-learning.pdf" : "A PDF or markdown file. Try the sample if you just want to see how it works.",
      `<button class="btn primary" data-onboard="paper">${icon("plus", 14)} Add a PDF…</button><button class="btn" data-onboard="paper">Try a sample paper</button>`)}
    <div style="display:flex;justify-content:flex-end;margin-top:22px">
      <button class="btn ${ready ? "primary" : ""}" data-action="finishOnboarding" ${ready ? "" : 'disabled style="opacity:.45;cursor:not-allowed"'}>Open workspace</button>
    </div>
  </div></div>`;
}

/* ---------- Rendering: run pane ---------- */

const TABS = [
  ["overview", "Overview"],
  ["evidence", "Evidence", () => D.claims.length + D.checks.length],
  ["method", "Method"],
  ["code", "Code", () => D.code_files.length],
  ["notebook", "Notebook"],
  ["decisions", "Decisions", () => assumptionCount + deferredCount],
  ["timeline", "Timeline"],
  ["report", "Report"],
  ["paper", "Paper", null, "project"],
  ["activity", "Activity", () => window.collab.activityCount(), "project"],
];

function renderPane() {
  const r = state.run;
  if (r.status === "none" && window.collab?.inProject()) { window.collab.renderEmptyPane(); return; }
  if (r.status === "none") {
    $("#runpane").innerHTML = `
      <div class="pane-rail"><button class="icon-btn" data-action="togglePane" title="Expand run panel">${icon("panel")}</button><span class="vlabel">No run yet</span></div>
      <div class="pane-head"><div class="pane-row"><span class="pane-eyebrow">Run</span><span class="spacer"></span><button class="icon-btn" data-action="togglePane" title="Collapse">${icon("panel")}</button></div></div>
      <div class="pane-body"><div class="locked-note"><div class="big">No run yet</div>Switch the composer to Work mode to run the full pipeline. Results will build up here.</div></div>`;
    return;
  }
  const L = LABEL[D.label];
  const running = r.status === "running";
  const halted = r.status === "halted";
  const strip = D.stages.map((s, i) => `<button class="${i < r.done ? "done" : i === r.done && running ? "now" : i === r.done && halted ? "halt" : ""}" data-tip="${i + 1}. ${esc(s.name)}" data-goto-tab="timeline"></button>`).join("");
  const nowStage = D.stages[Math.min(r.done, STAGE_COUNT - 1)];

  const tabs = TABS.filter((t) => t[3] !== "project" || window.collab?.inProject()).map(([id, name, count]) => {
    const ready = tabReady(id) || (id === "overview" && halted);
    return `<button class="tab ${state.tab === id ? "on" : ""} ${ready ? "" : "locked"}" data-tab="${id}">${name}${tabReady(id) && count ? `<span class="n">${count()}</span>` : ""}</button>`;
  }).join("");

  const statusPill = running ? `<span class="pill running">running</span>` : halted ? `<span class="pill halted">stopped</span>` : `<span class="pill ${L.pill}">${esc(D.label)}</span>`;
  const caption = running ? [`Now: ${esc(nowStage.name)} · ${esc(nowStage.blurb)}`, `${r.done} of ${STAGE_COUNT}`]
    : halted ? [`Stopped at ${esc(nowStage.name)} · ${esc(HALT_CAUSE.short)}`, `${r.done} of ${STAGE_COUNT} saved`]
    : [`All ${STAGE_COUNT} stages finished`, `${minutes} min · $${D.cost_usd?.toFixed(2)}`];
  const wide = $("#app").classList.contains("pane-wide");

  $("#runpane").innerHTML = `
    <div class="pane-rail">
      <button class="icon-btn" data-action="togglePane" title="Expand run panel">${icon("panel")}</button>
      ${statusPill.replace(/>[^<]+</, `>${running ? "run" : halted ? "stop" : "done"}<`)}
      <div class="vstrip">${D.stages.map((s, i) => `<i class="${i < r.done ? "done" : i === r.done && running ? "now" : ""}"></i>`).join("")}</div>
      <span class="vlabel">${running ? `Stage ${r.done + 1} of ${STAGE_COUNT}` : halted ? "Stopped" : "Results"}</span>
    </div>
    <div class="pane-head">
      <div class="pane-row">
        <span class="pane-eyebrow">Work mode run · ${esc(halted ? "gemini-2.5-flash" : D.model)}</span>${window.collab?.startedByHtml() || ""}
        <span class="spacer"></span>
        <button class="btn ghost" data-action="replay" title="Prototype only: replay this run">${icon("replay", 14)} Replay</button>
        <button class="icon-btn" data-action="reveal" title="Show files in folder">${icon("reveal")}</button>
        <button class="icon-btn" data-action="widePane" title="${wide ? "Shrink" : "Widen"}">${icon(wide ? "shrink" : "expand")}</button>
        <button class="icon-btn" data-action="togglePane" title="Collapse">${icon("panel")}</button>
      </div>
      <div class="pane-row" style="margin-top:4px">
        <span class="pane-title">${esc(window.collab?.paperTitle() || D.paper.title)}</span>${statusPill}
      </div>
      <div class="strip">${strip}</div>
      <div class="strip-caption"><span>${caption[0]}</span><span>${caption[1]}</span></div>
    </div>
    <div class="tabs">${tabs}</div>
    <div class="pane-body" id="paneBody"></div>`;
  renderTab();
}

function lockedNote(tab) {
  const idx = stageIndex(TAB_UNLOCK[tab]);
  const need = D.stages[idx];
  const why = state.run.status === "halted" ? "The run stopped before this stage. Resume to continue." : "You can keep chatting while you wait.";
  return `<div class="locked-note"><div class="big">Arrives after "${esc(need.name)}"</div>Stage ${idx + 1} of ${STAGE_COUNT}. ${why}</div>`;
}

function renderTab() {
  const body = $("#paneBody");
  if (!body) return;
  if (state.tab === "overview" && state.run.status === "halted") { body.innerHTML = overviewHalted(); return; }
  if (!tabReady(state.tab)) {
    body.innerHTML = state.tab === "overview" ? overviewRunning() : lockedNote(state.tab);
    return;
  }
  const fn = { overview: tabOverview, evidence: tabEvidence, method: tabMethod, code: tabCode, notebook: tabNotebook, decisions: tabDecisions, timeline: tabTimeline, report: tabReport, ...window.collab?.tabs }[state.tab];
  body.innerHTML = fn();
  window.feedback?.afterTab(body);
  if (window.hljs) body.querySelectorAll("pre code.language-python").forEach((el) => hljs.highlightElement(el));
}

function overviewRunning() {
  const ready = Object.keys(TAB_UNLOCK).filter((t) => TAB_UNLOCK[t] && tabReady(t) && t !== "overview");
  const r = state.run;
  return `
    <h1 class="headline"><span class="tone" style="color:var(--accent)">Running.</span> Stage ${r.done + 1} of ${STAGE_COUNT}.</h1>
    <p class="lede">The trust label is decided at the end, after the behavioral checks run. Parts of the result appear here as soon as their stage finishes.</p>
    <div class="section-h"><h3>Ready so far</h3></div>
    <div class="rows">${ready.length ? ready.map((t) => `<div class="row clickable" data-goto-tab="${t}"><span class="pill verified">ready</span><div class="t">${TABS.find((x) => x[0] === t)[1]}</div><span class="act">Open</span></div>`).join("") : `<div class="row"><span class="pill idle">waiting</span><div class="t">Nothing yet. The method explanation usually arrives first.</div><span></span></div>`}</div>`;
}

function overviewHalted() {
  const r = state.run;
  return `
    <div class="pane-eyebrow" style="margin-bottom:6px">Run stopped</div>
    <h1 class="headline halted"><span class="tone">Stopped.</span> ${esc(HALT_CAUSE.title)}</h1>
    <p class="lede">R2C stopped at "${esc(HALT_STAGE.name)}", stage ${r.done + 1} of ${STAGE_COUNT}, before any code was written. This is a limit on your model account, not a problem with the paper or your setup. ${r.done} finished ${r.done === 1 ? "stage is" : "stages are"} saved, and resuming skips ${r.done === 1 ? "it" : "them"}.</p>
    <div class="section-h"><h3>Ways forward</h3><span class="sub">pick one</span></div>
    <div class="halt-box">
      <div class="fix"><div><div class="t">Switch model and resume now</div><div class="d">Continues with GPT-5.6 Luna. About $0.45 for this paper, about 20 minutes.</div></div><button class="btn primary" data-action="resumeSwitch">Switch and resume</button></div>
      <div class="fix"><div><div class="t">Resume when the free quota resets</div><div class="d">Gemini's free daily quota resets at midnight Pacific. R2C can pick up automatically.</div></div><button class="btn" data-action="resumeLater">Resume at reset</button></div>
      <div class="fix"><div><div class="t">Add billing to your Google project</div><div class="d">Keeps the same key and removes the daily cap. Pay per use.</div></div><button class="btn ghost" data-action="billing">Open Google AI Studio</button></div>
    </div>
    <details class="tech"><summary>Technical detail</summary>
      <div class="raw">stage: ${esc(HALT.stage)}\nhalt class: ${esc(HALT.halt_class)}\nreason: ${esc(HALT.reason)}</div>
      <p class="pathline">Read from the run's halt record, which is more precise than the summary in REPORT.md.</p>
    </details>`;
}

function tabOverview() {
  const L = LABEL[D.label];
  const scaleNames = ["Explanation only", "Uncertified", "Draft", "Verified"];
  const unprobeableCore = checksBlocked.filter((c) => /core.set/i.test(c.message)).length;
  return `
    <div class="pane-eyebrow" style="margin-bottom:6px">Trust label</div>
    <h1 class="headline ${L.cls}"><span class="tone">${L.tone}</span> ${L.rest}</h1>
    <p class="lede">The code runs, and ${claimsVerified.length} of the paper's ${D.claims.length} claims passed checks that fail on a deliberately broken version. The paper's headline benchmark numbers were not reproduced.</p>

    <div class="scale">${scaleNames.map((_, i) => `<div class="${i < L.step ? "reached" : i === L.step ? "here" : ""}"></div>`).join("")}</div>
    <div class="scale-labels">${scaleNames.map((n, i) => `<span class="${i === L.step ? "here" : ""}">${n}</span>`).join("")}</div>

    <div class="promise">
      <div><h4>What this label covers</h4><ul>
        <li>The package imports and the notebook ran end to end</li>
        <li>${claimsVerified.length} claims verified by behavioral checks at demo scale</li>
        <li>No open review finding held the label down</li>
      </ul></div>
      <div><h4>What it does not cover</h4><ul>
        <li>The paper's full-scale results</li>
        <li>${checksBlocked.length} of ${D.checks.length} automated checks could not run</li>
        <li>${claimsUntested.length} claim untested at this scale</li>
      </ul></div>
    </div>

    <div class="stats">
      <div class="stat"><div class="v">${claimsVerified.length}<small> / ${D.claims.length}</small></div><div class="k">claims verified</div></div>
      <div class="stat"><div class="v">${checksPassed.length}<small> / ${D.checks.length}</small></div><div class="k">checks passed</div></div>
      <div class="stat"><div class="v">${demoAccuracy}</div><div class="k">demo test accuracy</div></div>
      <div class="stat"><div class="v">${minutes}<small> min</small></div><div class="k">run time</div></div>
      <div class="stat"><div class="v">$${D.cost_usd?.toFixed(2)}</div><div class="k">model cost</div></div>
    </div>

    <div class="section-h"><h3>Needs your attention</h3><span class="sub">ordered by how much it affects trust</span></div>
    <div class="rows">
      <div class="row clickable" data-goto-tab="evidence"><span class="pill attention">${checksBlocked.length} checks</span><div><div class="t">Some checks could not run</div><div class="d">${unprobeableCore} look for a function named like <code>core_set</code>, which BADGE doesn't have. A gap in R2C's checks, not evidence about the paper.</div></div><span class="act">See checks</span></div>
      <div class="row clickable" data-goto-tab="decisions"><span class="pill idle">${assumptionCount} decision</span><div><div class="t">R2C changed a training setting for you</div><div class="d">Epochs raised from 8 to 50 so the demo model learns. Override anytime.</div></div><span class="act">Review</span></div>
      <div class="row clickable" data-goto-tab="decisions"><span class="pill idle">${deferredCount} findings</span><div><div class="t">Review notes left for your judgment</div><div class="d">Not severe enough to change the label.</div></div><span class="act">Review</span></div>
    </div>

    <div class="section-h"><h3>Written to your folder</h3><span class="sub">same files as the command-line version</span></div>
    <div class="files">
      ${[["REPORT.md", "Full report", "report"], ["METHOD.md", "Method explained", "method"], ["notebook.ipynb", "Runnable tutorial", "notebook"], ["method/", "Importable package", "code"]]
        .map(([n, d, t]) => `<div class="file">${icon(n.endsWith("/") ? "folder" : "file", 15)}<div><div class="name">${n}</div><div class="desc">${d}</div></div><button class="act" data-goto-tab="${t}">View</button></div>`).join("")}
    </div>
    <p class="pathline">${esc(state.workspace)}/r2c_runs/${esc(D.slug)}/</p>`;
}

function tabEvidence() {
  const claimRows = D.claims.map((c) => {
    const [cls, label] = CLAIM_STATUS[c.status] || ["idle", c.status];
    const open = state.openRows.has("c:" + c.id);
    return `<div class="row clickable ${open ? "open" : ""}" data-row="c:${esc(c.id)}">
      <span class="pill ${cls}">${label.split(" ")[0]}</span>
      <div><div class="t">${esc(c.name)}</div><div class="d">${esc(c.section)} · ${esc(label)}</div></div>
      <span class="act">${open ? "Hide" : "Why"}</span>
      <div class="expand">
        <div class="quote">${esc(c.text.slice(0, 280))}${c.text.length > 280 ? "…" : ""}</div>
        <dl class="kv"><dt>Reasoning</dt><dd>${esc(c.reasoning)}</dd>${c.what_would_verify ? `<dt>To verify fully</dt><dd>${esc(c.what_would_verify)}</dd>` : ""}</dl>
      </div>
    </div>`;
  }).join("");
  const checkRow = (c) => `<div class="row">
      <span class="pill ${c.verdict === "pass" ? "verified" : "untested"}">${c.verdict === "pass" ? "Passed" : "Could not run"}</span>
      <div><div class="t">${esc(c.message.split(" — ")[0])}</div><div class="d">${esc(c.id)} · ${esc(c.tier || "behavioral")}${c.message.includes(" — ") ? " · " + esc(c.message.split(" — ").slice(1).join(" ")) : ""}</div></div><span></span>
    </div>`;
  return `
    <div class="section-h"><h3>Claims from the paper</h3><span class="sub">${claimsVerified.length} verified · ${claimsUntested.length} untested · 0 contradicted</span></div>
    <div class="rows">${claimRows}</div>
    <div class="section-h"><h3>Checks that could not run</h3><span class="sub">${checksBlocked.length}</span></div>
    <div class="rows">${checksBlocked.map(checkRow).join("")}</div>
    <div class="section-h"><h3>Checks that passed</h3><span class="sub">${checksPassed.length}</span></div>
    <div class="rows">${checksPassed.map(checkRow).join("")}</div>`;
}

function renderMd(md) {
  const maths = [];
  const stash = (tex, display) => { maths.push([tex, display]); return `@@M${maths.length - 1}@@`; };
  const src = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => stash(t, true)).replace(/\$([^$\n]+?)\$/g, (_, t) => stash(t, false));
  const html = window.marked ? marked.parse(src) : `<pre>${esc(src)}</pre>`;
  return html.replace(/@@M(\d+)@@/g, (_, i) => {
    const [tex, display] = maths[+i];
    try { return katex.renderToString(tex, { displayMode: display, throwOnError: false }); } catch { return esc(tex); }
  });
}

function tabMethod() { return `<article class="doc">${renderMd(D.docs.method)}</article>`; }
function tabReport() { return `<p class="pathline" style="margin:0 0 18px">The same REPORT.md written to your folder, rendered.</p><article class="doc">${renderMd(D.docs.report)}</article>`; }
function tabDecisions() { return `<article class="doc">${renderMd(D.docs.assumptions)}<hr>${renderMd(D.docs.deferred)}</article>`; }

function tabCode() {
  const f = D.code_files[state.codeFile];
  return `<div class="codeview">
    <div class="codetree">
      <div class="grp">method/</div>
      ${D.code_files.map((c, i) => `<button class="${i === state.codeFile ? "on" : ""}" data-code="${i}">${esc(c.path.replace("method/", ""))}</button>`).join("")}
      <div class="grp">tests/ · ${D.tests.length}</div>
      ${D.tests.map((t) => `<button data-action="testFile">${esc(t)}</button>`).join("")}
    </div>
    <div class="codesrc"><pre><code class="language-python">${esc(f.content)}</code></pre></div>
  </div>`;
}

function tabNotebook() {
  let n = 0;
  const cells = D.notebook.map((c) => {
    if (c.type === "markdown") return `<div class="cell md"><span class="gut"></span><div class="body doc">${renderMd(c.source)}</div></div>`;
    n += 1;
    return `<div class="cell code"><span class="gut">[${n}]</span><div>
      <div class="src"><pre><code class="language-python">${esc(c.source)}</code></pre></div>
      ${c.outputs.map((o) => `<div class="out">${esc(o)}</div>`).join("")}
    </div></div>`;
  }).join("");
  return `<div class="nb-bar">
      <span class="pill verified">ran end to end</span>
      <span class="thread-sub">${codeCellCount} code cells · demo scale · outputs from the run</span>
      <span class="spacer"></span>
      <button class="btn" data-action="jupyter">${icon("reveal", 14)} Open in Jupyter</button>
      <button class="btn ghost" data-action="runInApp">${icon("play", 14)} Run here</button>
    </div>${cells}`;
}

function tabTimeline() {
  const max = Math.max(...D.stages.map((s) => s.duration_s || 0), 1);
  const running = state.run.status === "running";
  const halted = state.run.status === "halted";
  const rows = D.stages.map((s, i) => {
    const cls = i < state.run.done ? "" : i === state.run.done && running ? "now" : "pending";
    const dur = i < state.run.done ? `${Math.round(s.duration_s)}s` : cls === "now" ? "…" : i === state.run.done && halted ? "stopped" : "";
    return `<div class="tl-row ${cls}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span class="nm">${esc(s.name)}<small>${esc(s.blurb)}</small></span><div class="bar"><i style="width:${i < state.run.done ? Math.max(2, (s.duration_s / max) * 100) : 0}%"></i></div><span class="dur">${dur}</span></div>`;
  }).join("");
  const key = D.events.filter((e) => ["validation_failed", "judge_decision_recorded", "smoke_passed", "demo_verdict_recorded", "delivery_label_derived"].includes(e.type));
  return `
    <div class="section-h"><h3>Stages</h3><span class="sub">${running || halted ? "live" : `${D.totals.dispatches_completed} agent steps · ${D.totals.halts} halts`}</span></div>
    <div class="tl">${rows}</div>
    ${running || halted ? "" : `<div class="section-h"><h3>Notable moments</h3></div>
    <div class="rows">${key.map((e) => `<div class="row"><span class="pill ${e.type === "validation_failed" ? "attention" : "idle"}">${esc(e.type.replace(/_/g, " ").split(" ")[0])}</span><div><div class="t">${esc(e.summary)}</div><div class="d">${esc(e.time.slice(11, 19))} UTC</div></div><span></span></div>`).join("")}</div>`}`;
}

/* ---------- Settings page ---------- */

const SET_SECTIONS = [
  ["profile", "Profile", "user"],
  ["models", "Models and keys", "key"],
  ["defaults", "Defaults", "sliders"],
  ["notifications", "Notifications", "bell"],
  ["appearance", "Appearance", "sun"],
  ["usage", "Usage", "chart"],
  ["privacy", "Data and privacy", "lock"],
  ["shortcuts", "Keyboard shortcuts", "keyboard"],
];

function renderSettings() {
  const sec = state.setSection;
  const nav = SET_SECTIONS.map(([id, name, ic]) => `<button class="${sec === id ? "on" : ""}" data-setsec="${id}"><span style="display:inline-flex;gap:9px;align-items:center">${icon(ic, 15)}${name}</span></button>`).join("");
  const body = { profile: setProfile, models: setModels, defaults: setDefaults, notifications: setNotifications, appearance: setAppearance, usage: setUsage, privacy: setPrivacy, shortcuts: setShortcuts }[sec]();
  $("#settingsPage").innerHTML = `
    <nav class="set-nav">
      <button class="back" data-action="closeSettings">${icon("left", 15)} Back to workspace</button>
      <h2>Settings</h2>
      ${nav}
    </nav>
    <div class="set-main"><div class="set-main-inner">${body}</div></div>`;
}

const row = (label, help, control) => `<div class="set-row"><div><div class="lbl">${label}</div>${help ? `<div class="help">${help}</div>` : ""}</div><div>${control}</div></div>`;
const toggle = (key) => `<button class="toggle ${state.prefs[key] ? "on" : ""}" data-pref="${key}" aria-pressed="${!!state.prefs[key]}"></button>`;
const saveBar = () => `<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:22px"><button class="btn primary" data-action="saveSettings">Save changes</button></div>`;

function setProfile() {
  const p = state.profile;
  const areas = ["Active learning", "Forecasting", "Robotics and planning", "Computer vision", "NLP", "Reinforcement learning", "Optimization"];
  return `<h1>Profile</h1><p class="intro">R2C uses this to pitch explanations at the right level. It stays on this machine.</p>
    <div style="display:flex;align-items:center;gap:16px;padding:6px 0 18px;border-bottom:1px solid var(--hair)">
      <span class="avatar lg">${esc(initials(p.name))}</span>
      <div><div style="font-weight:600;font-size:16px">${esc(p.name)}</div><div class="thread-sub">${esc(p.role)} · ${esc(p.email)}</div></div>
    </div>
    ${row("Name", "", `<input class="field" data-profile="name" value="${esc(p.name)}">`)}
    ${row("Email", "Only used for run notifications, if you turn them on.", `<input class="field" data-profile="email" value="${esc(p.email)}">`)}
    ${row("Role", "", `<select class="select" data-profile="role">${["Applied ML engineer", "Researcher", "Student", "Engineering manager", "Other"].map((r) => `<option ${r === p.role ? "selected" : ""}>${r}</option>`).join("")}</select>`)}
    ${row("Experience with ML", "Experts get shorter explanations. Newer users get more steps and definitions.", `<div class="modes">${["Beginner", "Intermediate", "Expert"].map((l) => `<button class="${l === p.level ? "on" : ""}" data-level="${l}">${l}</button>`).join("")}</div>`)}
    ${row("Organization", "Optional", `<input class="field" data-profile="org" value="${esc(p.org)}" placeholder="Lab or company">`)}
    ${row("Research areas", "Used to suggest papers and tools later.", `<div class="tags">${areas.map((a) => `<button class="tag ${p.areas.includes(a) ? "on" : ""}" data-area="${esc(a)}">${esc(a)}</button>`).join("")}</div>`)}
    ${saveBar()}`;
}

function setModels() {
  const providers = [
    ["google", "Google Gemini", "Free tier at aistudio.google.com/apikey. Enough for about a paper a day."],
    ["openai", "OpenAI", "Pay as you go. A run costs about $0.45 to $5."],
    ["anthropic", "Anthropic", "Pay as you go."],
    ["groq", "Groq", "Free tier allows 8,000 tokens a minute, too small for R2C."],
  ];
  return `<h1>Models and keys</h1><p class="intro">Keys are stored on this machine and sent only to their own provider. Changing a key takes effect on the next run, no restart needed.</p>
    ${providers.map(([id, name, help]) => {
      const v = state.keys[id];
      const shown = state.showKey[id];
      return row(name, help, `
        <div class="keybox">
          <input type="${shown ? "text" : "password"}" value="${esc(v)}" placeholder="Paste API key" data-key="${id}" autocomplete="off" spellcheck="false">
          <button class="icon-btn" data-showkey="${id}" title="${shown ? "Hide" : "Show"}">${icon(shown ? "eyeOff" : "eye")}</button>
        </div>
        <div class="keystate">${v ? `<span class="dot"></span>Saved · key works · checked just now` : `<span class="dot idle"></span>Not set`}</div>`);
    }).join("")}
    ${saveBar()}`;
}

function setDefaults() {
  return `<h1>Defaults</h1><p class="intro">Starting points for new sessions and runs. You can change any of them per run.</p>
    ${row("Model for new runs", "", `<select class="select" data-setmodel>${MODELS.map((m) => `<option value="${m.id}" ${m.id === state.model ? "selected" : ""}>${m.name} · ${m.provider}</option>`).join("")}</select>`)}
    ${row("Default workspace", "Opens on launch.", `<div class="keybox"><input value="${esc(state.workspace)}" readonly><button class="icon-btn" data-action="openFolder">${icon("folder")}</button></div>`)}
    ${row("Open the run panel when a run starts", "", toggle("autoOpenPane"))}
    ${row("Explanation depth in chat", "Overrides the level from your profile.", `<div class="modes">${["Brief", "Balanced", "Detailed"].map((l) => `<button class="${l === state.prefs.explainDepth ? "on" : ""}" data-depth="${l}">${l}</button>`).join("")}</div>`)}
    ${row("Results", "The panel and the files on disk always match.", `<div style="color:var(--ink-2);font-size:13px;padding-top:6px">Files are written to <code>r2c_runs/</code> inside the workspace folder.</div>`)}
    ${saveBar()}`;
}

function setNotifications() {
  return `<h1>Notifications</h1><p class="intro">Runs take 20 minutes to a few hours, so R2C tells you when something changes.</p>
    ${row("Run finished", "A desktop notification with the label.", toggle("notifyDone"))}
    ${row("Run needs you", "When a run stops or a decision needs your input.", toggle("notifyAttention"))}
    ${row("Play a sound", "", toggle("notifySound"))}
    ${row("Test", "", `<button class="btn" data-action="testNotif">${icon("bell", 14)} Send a test notification</button>`)}`;
}

function setAppearance() {
  const cur = document.documentElement.dataset.theme || "system";
  return `<h1>Appearance</h1><p class="intro">Applies right away.</p>
    ${row("Theme", "", `<div class="modes">${[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, n]) => `<button class="${cur === v ? "on" : ""}" data-theme-set="${v}">${n}</button>`).join("")}</div>`)}`;
}

function setUsage() {
  return `<h1>Usage</h1><p class="intro">Model spend and limits across providers, so a run doesn't stop by surprise.</p>
    ${row("Google Gemini, free tier", "Resets at midnight Pacific.", `<div><div class="usage-bar"><i style="width:100%"></i></div><div class="thread-sub">Daily quota used up · 1 run stopped today</div></div>`)}
    ${row("OpenAI", "", `<div><div style="font-size:22px;font-weight:600;letter-spacing:-.02em">$6.57</div><div class="thread-sub">This month · 3 runs</div></div>`)}
    ${row("Runs this month", "", `<div style="font-size:22px;font-weight:600;letter-spacing:-.02em">4 <small style="font-size:13px;color:var(--muted);font-weight:500">1 verified · 2 draft · 1 stopped</small></div>`)}`;
}

function setPrivacy() {
  return `<h1>Data and privacy</h1><p class="intro">R2C runs on your machine.</p>
    ${row("What stays local", "", `<div style="color:var(--ink-2);font-size:13.5px;line-height:1.6">Papers, generated code, notebooks, reports, and chat history live in your workspace folder.</div>`)}
    ${row("What leaves your machine", "", `<div style="color:var(--ink-2);font-size:13.5px;line-height:1.6">The paper text and prompts sent to the model provider you pick, under that provider's terms.</div>`)}
    ${row("Clear chat history", "Runs and files are not touched.", `<button class="btn" data-action="clearHistory">Clear history…</button>`)}`;
}

function setShortcuts() {
  const keys = [["Send message or start run", "Enter"], ["New line", "Shift + Enter"], ["Switch Chat / Work mode", "⌘ + J"], ["Show or hide run panel", "⌘ + \\"], ["Settings", "⌘ + ,"], ["Close menu or dialog", "Esc"]];
  return `<h1>Keyboard shortcuts</h1><p class="intro">&nbsp;</p>${keys.map(([a, k]) => row(a, "", `<code>${k}</code>`)).join("")}`;
}

/* ---------- Menus ---------- */

function menuHtml(id) {
  if (id === "workspaceMenu") {
    return `<div class="menu-h">Recent folders</div>
      ${["~/research/active-learning", "~/research/forecasting", "~/honda/r2c-evals"].map((w) => `<button class="menu-item" data-workspace="${w}">${icon("folder", 15)}<span>${w}</span>${w === state.workspace ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("")}
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="openFolder">${icon("plus", 15)}<span>Open folder…</span><span class="right">⌘O</span></button>`;
  }
  if (id === "paperMenu") {
    return `<div class="menu-h">Papers in this folder</div>
      ${state.papers.map((p) => `<button class="menu-item" data-toggle-paper="${esc(p.file)}"><span class="check ${state.selected.includes(p.file) ? "on" : ""}">${state.selected.includes(p.file) ? icon("check", 11) : ""}</span><span><span>${esc(p.file)}</span><span class="sub">${p.status === "not run" ? "Not run yet" : `Last run: ${p.status}`}</span></span></button>`).join("")}
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="addPaper">${icon("plus", 15)}<span>Add paper (PDF or markdown)…</span></button>
      <div class="menu-foot">Select more than one to queue them. R2C runs one paper at a time, and each gets its own results.</div>`;
  }
  if (id === "modelMenu") {
    return `<div class="menu-h">Model for new runs</div>
      ${MODELS.map((m) => `<button class="menu-item" data-model="${m.id}"><span class="dot ${m.dot}"></span><span><span>${esc(m.name)} <span style="color:var(--faint)">${esc(m.provider)}</span></span><span class="sub">${esc(m.note)}</span></span>${m.id === state.model ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("")}
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="settingsModels">${icon("key", 15)}<span>Manage keys…</span></button>`;
  }
  if (id === "profileMenu" && window.collab) return window.collab.profileMenuHtml();
  if (id === "profileMenu") {
    const p = state.profile;
    return `<div class="menu-profile"><span class="avatar">${esc(initials(p.name))}</span><div><div class="n">${esc(p.name)}</div><div class="e">${esc(p.email)}</div></div></div>
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="settingsProfile">${icon("user", 15)}<span>Profile</span></button>
      <button class="menu-item" data-action="settings">${icon("settings", 15)}<span>Settings</span><span class="right">⌘,</span></button>
      <button class="menu-item" data-action="settingsUsage">${icon("chart", 15)}<span>Usage</span></button>
      <button class="menu-item" data-action="settingsShortcuts">${icon("keyboard", 15)}<span>Keyboard shortcuts</span></button>
      <div class="menu-hr"></div>
      <button class="menu-item" data-action="openFolder">${icon("folder", 15)}<span>Switch workspace…</span></button>`;
  }
  if (id === "protoMenu") {
    return `<div class="menu-h">Prototype scenario</div>
      ${SCENARIOS.map(([sid, name, sub]) => `<button class="menu-item" data-scenario="${sid}"><span><span>${name}</span><span class="sub">${sub}</span></span>${state.scenario === sid ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("")}
      ${window.adminDash ? `<div class="menu-hr"></div><div class="menu-h">Admin view</div>
      <button class="menu-item" data-c="proto-admin">${icon("chart", 15)}<span><span>Open Admin Dashboard</span><span class="sub">Signs in as Jordan Lee (Admin), demo data</span></span></button>` : ""}
      <div class="menu-foot">For demos only. Not part of the product.</div>`;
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
  document.getElementById("menus").appendChild(m);
  const w = m.offsetWidth;
  const left = rect.left + w > window.innerWidth - 12 ? window.innerWidth - w - 12 : rect.left;
  let top = rect.bottom + 6;
  if (top + m.offsetHeight > window.innerHeight - 10) top = Math.max(10, rect.top - m.offsetHeight - 6);
  if (id === "profileMenu") { m.style.left = `${Math.max(12, rect.right - w)}px`; m.style.top = `${rect.bottom + 6}px`; }
  else { m.style.left = `${Math.max(12, left)}px`; m.style.top = `${top}px`; }
  anchor.classList.add("open");
}
function closeMenus() {
  document.getElementById("menus").innerHTML = "";
  document.querySelectorAll(".crumb.open").forEach((b) => b.classList.remove("open"));
}

/* ---------- Simulated run ---------- */

let timer = null;
function startSimulatedRun(fromChat, startAt = 0) {
  clearInterval(timer);
  state.scenario = "running";
  state.run = { status: "running", done: startAt };
  if (!fromChat) state.thread = initialThread();
  else if (startAt === 0) state.thread.push({ kind: "assistant", html: `<p>Starting a Work mode run on <strong>${esc(D.paper.title)}</strong>. I'll post here when something needs you, and you can keep chatting meanwhile.</p>` }, { kind: "run" });
  state.mode = "chat";
  state.tab = "overview";
  window.collab?.onRunStart(fromChat, startAt);
  if (state.prefs.autoOpenPane) setPaneCollapsed(false);
  renderAll();
  timer = setInterval(() => {
    const finished = D.stages[state.run.done];
    state.run.done += 1;
    if (STAGE_EVENTS[finished.id]) (window.collab?.runThread?.() || state.thread).push({ kind: "evt", ...STAGE_EVENTS[finished.id] });
    if (state.run.done >= STAGE_COUNT) {
      clearInterval(timer);
      state.run.status = "completed";
      state.scenario = "completed";
      state.unread = true;
      (window.collab?.runThread?.() || state.thread).push(...finalMessages());
      window.collab?.onRunDone();
      state.tab = "overview";
      if (state.prefs.notifyDone) showNotif("Run finished", `${D.paper.title.slice(0, 44)}… · Verified at demo scale`);
    }
    if (state.page === "app") { renderCenter(); renderPane(); renderSidebar(); }
  }, 1000);
}

/* ---------- Layout helpers ---------- */

const appEl = () => document.getElementById("app");
function setPaneCollapsed(v) { appEl().classList.toggle("pane-collapsed", v); }
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2600);
}
function showNotif(title, desc) {
  document.querySelectorAll(".notif").forEach((n) => n.remove());
  const n = document.createElement("div");
  n.className = "notif";
  n.innerHTML = `<span class="ic">${icon("bell", 15)}</span><div><div class="t">${esc(title)}</div><div class="d">${esc(desc)}</div></div><button class="icon-btn" data-action="dismissNotif">${icon("x", 14)}</button>`;
  document.body.appendChild(n);
  setTimeout(() => n.remove(), 6000);
}

function renderAll() {
  appEl().classList.toggle("page-settings", state.page === "settings");
  const collabPage = !!window.collab?.isCollabPage();
  appEl().classList.toggle("page-collab", collabPage);
  renderTopbar(); renderRail();
  if (collabPage) { window.collab.renderPage(); return; }
  if (state.page === "settings") { renderSettings(); return; }
  renderSidebar(); renderCenter(); renderPane();
}

function openSettings(section) {
  syncForm();
  state.page = "settings";
  if (section) state.setSection = section;
  closeMenus();
  renderAll();
}

/* ---------- Events ---------- */

document.addEventListener("click", (e) => {
  const t = e.target.closest("button, [data-row], [data-goto-tab]");
  const inMenu = e.target.closest(".menu");
  if (!t) { if (!inMenu) closeMenus(); return; }
  if (t.disabled) return;

  if (t.dataset.menu) { const open = $(`.menu[data-id="${t.dataset.menu}"]`); open ? closeMenus() : openMenu(t.dataset.menu, t); return; }
  if (t.dataset.scenario) { closeMenus(); setScenario(t.dataset.scenario); return; }
  if (t.dataset.view) {
    if (state.page !== "app") { state.page = window.collab?.backPage() || "app"; state.view = t.dataset.view; renderAll(); return; }
    if (state.view === t.dataset.view) appEl().classList.toggle("side-collapsed");
    else { state.view = t.dataset.view; appEl().classList.remove("side-collapsed"); }
    renderRail(); renderSidebar(); return;
  }
  if (t.dataset.mode) { if (t.dataset.mode === "work" && window.collab?.runLocked()) { toast(window.collab.runLockMsg()); return; } state.mode = t.dataset.mode; renderCenter(); $("#input")?.focus(); return; }
  if (t.dataset.tab) { state.tab = t.dataset.tab; renderPane(); return; }
  if (t.dataset.gotoTab) { state.tab = t.dataset.gotoTab; setPaneCollapsed(false); renderPane(); return; }
  if (t.dataset.row) { const k = t.dataset.row; state.openRows.has(k) ? state.openRows.delete(k) : state.openRows.add(k); renderTab(); return; }
  if (t.dataset.code) { state.codeFile = +t.dataset.code; renderTab(); return; }
  if (t.dataset.setsec) { syncForm(); state.setSection = t.dataset.setsec; renderSettings(); return; }
  if (t.dataset.pref) { state.prefs[t.dataset.pref] = !state.prefs[t.dataset.pref]; renderSettings(); return; }
  if (t.dataset.level) { syncForm(); state.profile.level = t.dataset.level; renderSettings(); return; }
  if (t.dataset.depth) { state.prefs.explainDepth = t.dataset.depth; renderSettings(); return; }
  if (t.dataset.area) { syncForm(); const a = t.dataset.area; const ar = state.profile.areas; state.profile.areas = ar.includes(a) ? ar.filter((x) => x !== a) : ar.concat(a); renderSettings(); return; }
  if (t.dataset.themeSet) { setTheme(t.dataset.themeSet); renderSettings(); return; }
  if (t.dataset.onboard) {
    const k = t.dataset.onboard; state.onboard[k] = true;
    if (k === "model") state.model = "gemini-2.5-flash";
    renderTopbar(); renderCenter(); return;
  }
  if (t.dataset.togglePaper) {
    const f = t.dataset.togglePaper;
    if (state.selected.includes(f)) { if (state.selected.length > 1) state.selected = state.selected.filter((x) => x !== f); }
    else state.selected.push(f);
    renderTopbar(); renderSidebar(); renderCenter();
    if (inMenu) { const m = $(".menu"); if (m) m.innerHTML = menuHtml(m.dataset.id); }
    return;
  }
  if (t.dataset.workspace) { state.workspace = t.dataset.workspace; closeMenus(); renderAll(); return; }
  if (t.dataset.model) { state.model = t.dataset.model; closeMenus(); renderAll(); if (state.model === "gpt-oss-120b") toast("Heads up: Groq's free tier allows 8,000 tokens a minute. One R2C step needs more."); return; }
  if (t.dataset.showkey) { syncForm(); const k = t.dataset.showkey; state.showKey[k] = !state.showKey[k]; renderSettings(); return; }

  const a = t.dataset.action;
  if (!a) return;
  if (window.collab?.blockedAction(a)) return;
  closeMenus();
  const actions = {
    settings: () => openSettings(state.page === "settings" ? null : "models"),
    settingsProfile: () => openSettings("profile"),
    settingsModels: () => openSettings("models"),
    settingsUsage: () => openSettings("usage"),
    settingsShortcuts: () => openSettings("shortcuts"),
    closeSettings: () => { syncForm(); state.page = window.collab?.backPage() || "app"; renderAll(); },
    saveSettings: () => { syncForm(); renderAll(); toast("Saved. Keys stay on this machine."); },
    togglePane: () => setPaneCollapsed(!appEl().classList.contains("pane-collapsed")),
    widePane: () => { appEl().classList.toggle("pane-wide"); appEl().style.removeProperty("--pane-w"); renderPane(); },
    toggleSide: () => appEl().classList.toggle("side-collapsed"),
    openPane: () => { setPaneCollapsed(false); state.tab = state.run.status === "running" ? "timeline" : "overview"; renderPane(); },
    replay: () => startSimulatedRun(false),
    send: sendMessage,
    finishOnboarding: () => {
      state.scenario = "ready";
      state.thread = [{ kind: "assistant", html: `<p>You're set up with <strong>${esc(D.paper.title)}</strong>.</p><p>In <strong>Chat</strong> mode you can ask me anything about the paper right away. Switch to <strong>Work</strong> mode when you want the full pipeline: code, a tutorial notebook, and a report on what was verified.</p>` }];
      renderAll();
    },
    resumeSwitch: () => { state.model = "gpt-5.6-luna"; state.thread.push({ kind: "assistant", html: "<p>Switched to GPT-5.6 Luna and resumed. The finished stage was kept.</p>" }, { kind: "run" }); startSimulatedRun(true, state.run.done); },
    resumeLater: () => { state.thread.push({ kind: "evt", tone: "", glyph: "info", html: "<b>Scheduled.</b> R2C will resume this run at midnight Pacific, when the free quota resets." }); renderCenter(); toast("Will resume at midnight Pacific"); },
    billing: () => toast("Would open aistudio.google.com in your browser"),
    testNotif: () => showNotif("Test notification", "This is how run updates will look."),
    dismissNotif: () => document.querySelectorAll(".notif").forEach((n) => n.remove()),
    reveal: () => toast(`Would open ${state.workspace}/r2c_runs/${D.slug}/ in Finder`),
    jupyter: () => toast("Would open notebook.ipynb in Jupyter"),
    runInApp: () => toast("Running cells in the app needs a local Jupyter kernel. Planned."),
    addPaper: () => toast("Would open a file picker for PDF or markdown"),
    openFolder: () => toast("Would open a folder picker"),
    newSession: () => toast("Would start a new session in this workspace"),
    otherRun: () => toast("Would load that run's results into the panel"),
    compare: () => toast("Run comparison is a planned view"),
    toolSoon: () => toast("Planned. The tool slot shows where future features plug in"),
    testFile: () => toast("Test sources are not bundled in the prototype"),
    clearHistory: () => toast("Would ask for confirmation, then clear chat history"),
  };
  actions[a]?.();
});

// Pull edited values out of the settings form before it re-renders.
function syncForm() {
  document.querySelectorAll("[data-key]").forEach((i) => (state.keys[i.dataset.key] = i.value.trim()));
  document.querySelectorAll("[data-profile]").forEach((i) => (state.profile[i.dataset.profile] = i.value));
  const sel = $("[data-setmodel]"); if (sel) state.model = sel.value;
}

function sendMessage() {
  const input = $("#input");
  const text = input?.value.trim();
  if (!text) return;
  if (state.mode === "work") {
    state.thread.push({ kind: "user", text, mode: "work", ...window.collab?.stamp() });
    if (state.run.status === "running") {
      state.thread.push({ kind: "assistant", html: "<p>A run is already going, so I've queued this one behind it.</p>" });
      state.mode = "chat"; renderCenter(); return;
    }
    startSimulatedRun(true);
    return;
  }
  const th = state.thread;
  th.push({ kind: "user", text, ...window.collab?.stamp() });
  window.collab?.onComment(text);
  renderCenter();
  setTimeout(() => {
    th.push({ kind: "assistant", html: window.collab?.reply?.(text) ?? cannedReply(text), ...window.collab?.stampAssist?.() });
    if (state.thread === th) renderCenter();
  }, 500);
}

function setTheme(v) {
  const root = document.documentElement;
  if (v === "system") delete root.dataset.theme; else root.dataset.theme = v;
  try { v === "system" ? localStorage.removeItem("r2c-theme") : localStorage.setItem("r2c-theme", v); } catch {}
  renderTopbar();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeMenus(); }
  if (e.target.id === "input" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  if ((e.metaKey || e.ctrlKey) && e.key === ",") { e.preventDefault(); openSettings(); }
  if ((e.metaKey || e.ctrlKey) && e.key === "\\") { e.preventDefault(); setPaneCollapsed(!appEl().classList.contains("pane-collapsed")); }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j" && state.page === "app") { e.preventDefault(); state.mode = state.mode === "work" || window.collab?.runLocked() ? "chat" : "work"; renderCenter(); $("#input")?.focus(); }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "input") { e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 180) + "px"; }
});

$("#themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  const dark = root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  setTheme(dark ? "light" : "dark");
  if (state.page === "settings") renderSettings();
});

/* Drag to resize the run pane. */
(() => {
  const rz = $("#resizer");
  let dragging = false;
  rz.addEventListener("mousedown", (e) => { if (appEl().classList.contains("pane-collapsed")) return; dragging = true; rz.classList.add("dragging"); e.preventDefault(); });
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const pct = Math.min(75, Math.max(28, ((window.innerWidth - e.clientX) / window.innerWidth) * 100));
    appEl().classList.remove("pane-wide");
    appEl().style.setProperty("--pane-w", pct + "%");
  });
  window.addEventListener("mouseup", () => { dragging = false; rz.classList.remove("dragging"); });
})();

/* ---------- Boot ---------- */

try { const th = localStorage.getItem("r2c-theme"); if (th) document.documentElement.dataset.theme = th; } catch {}
document.addEventListener("DOMContentLoaded", () => (window.collab ? window.collab.boot() : setScenario("completed")));
