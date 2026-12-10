/* Admin Dashboard & Usage Insights (frontend prototype).
 *
 * Every number on the dashboard comes from a small data set generated in this
 * file with a fixed seed. It is DEMO DATA: nothing is measured, nothing is sent,
 * and it says nothing about real R2C usage. R2C has no analytics tracking yet.
 * The only things that are not generated are events recorded in this browser
 * session (window.analytics) and feedback submitted through the feedback card
 * (window.feedback). Those are listed separately and flagged "This session".
 *
 * Role handling is frontend-only: the Admin Dashboard link shows for accounts
 * with `admin: true`. That hides navigation, it is not access control. A real
 * version must enforce access, and filter and aggregate, on the server.
 *
 * Loads after continue.js. Hooks in through window.adminDash, window.feedback,
 * and window.analytics.
 */
(() => {
  const K = window.collabCore;
  if (!K) return;
  const { C, ACT, MODALS, me, openModal, closeModal, renderModal, sheetHead, roleTag } = K;

  /* ---------- Demo data (seeded, deterministic) ---------- */

  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = rng(20261029);
  const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
  const wpick = (pairs) => { let x = R() * pairs.reduce((s, p) => s + p[1], 0); for (const [v, w] of pairs) { if ((x -= w) < 0) return v; } return pairs[pairs.length - 1][0]; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());

  const DAYS = 90;
  const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
  const dateOf = (d) => new Date(TODAY.getTime() - d * 864e5);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => { const x = dateOf(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
  const dl = (d) => dateOf(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const daysAgo = (str) => Math.round((TODAY - new Date(`${str}T00:00:00`)) / 864e5);

  const PROJECTS = ["BADGE Active Learning", "Graph Learning Research", "Forecasting Baselines", "Planning Survey", "Image Classification Series", "Policy Learning Benchmarks"];
  const STAGES = D.stages.map((s) => s.name);
  const JOURNEY = ["Upload Paper", "Configure Run", "Start Pipeline", "Complete Run", "Review Outputs"];

  // Labeled mock categories. The real pipeline does not expose structured failure data yet.
  const FAIL = [
    ["Paper parsing or extraction issue", .11, [0, 1, 2]], ["Missing implementation details", .14, [2, 7]], ["Code generation error", .17, [3, 4, 5, 6]],
    ["Dependency or environment error", .19, [8, 9, 10]], ["Test execution failure", .25, [10, 10, 4]], ["Validation failure", .08, [11, 12]], ["Unknown or unclassified error", .06, [0, 5, 9, 12]],
  ];
  const CANCEL = "User cancellation";

  const RES = Array.from({ length: 52 }, (_, i) => ({
    id: `r${pad(i + 1)}`, first: R() < .42 ? rint(95, 260) : Math.floor(Math.pow(R(), .8) * 89), habit: .004 + R() * .05, proj: [rint(0, 5)].concat(R() < .3 ? [rint(0, 5)] : []),
  }));

  const SESS = [], RUNS = [], EV = [];
  let sid = 1, rid = 1;
  function makeRuns(s) {
    let tries = 0, first = true;
    for (;;) {
      tries++;
      const live = s.d === 0 && first && R() < .25;
      const status = live ? "running" : wpick(first ? [["completed", .60], ["failed", .28], ["cancelled", .12]] : [["completed", .66], ["failed", .24], ["cancelled", .10]]);
      const run = { id: rid++, sid: s.id, d: s.d, r: s.r, p: s.p, status, intervention: R() < .18, retried: false, reviewed: false, verified: false, dur: 0, failStage: -1, cat: null, views: 0 };
      if (status === "completed") {
        run.dur = Math.max(14, Math.round(Math.exp(Math.log(52) + gauss() * .5)));
        run.verified = R() < .8;
        run.reviewed = R() < (run.verified ? .68 : .5);
        run.views = run.reviewed ? rint(1, 5) : 0;
      } else if (status === "failed") {
        const f = wpick(FAIL.map((x) => [x, x[1]]));
        run.cat = f[0]; run.failStage = f[2][rint(0, f[2].length - 1)]; run.dur = rint(4, 60);
      } else if (status === "cancelled") {
        run.cat = CANCEL; run.failStage = rint(1, 10); run.dur = rint(2, 40);
      }
      RUNS.push(run); s.runs.push(run);
      first = false;
      const again = (status === "failed" && R() < .65) || (status === "cancelled" && R() < .3);
      if (!again || tries >= 3) break;
      run.retried = true;
    }
  }
  for (let d = DAYS - 1; d >= 0; d--) {
    const dow = dateOf(d).getDay(), weekend = dow === 0 || dow === 6;
    const n = Math.max(0, Math.round((4.2 + 2.6 * (1 - d / (DAYS - 1))) * (weekend ? .3 : 1) + gauss() * 1.2));
    const who = RES.filter((r) => r.first === d).concat(Array.from({ length: n }, () => { const pool = RES.filter((r) => r.first >= d); return pool[Math.floor(R() * R() * pool.length)]; }));
    who.forEach((r) => {
      const s = { id: sid++, d, r: r.id, p: r.proj[rint(0, r.proj.length - 1)], reached: 0, runs: [], tUp: 1 + R() * 3, tCfg: 3 + -Math.log(1 - R()) * 5, tWait: .5 + R() * 2.5, tRev: 2 + -Math.log(1 - R()) * 6, cfgDrop: null, startDrop: null };
      if (R() < .86) {
        s.reached = 1;
        if (R() < .82) { s.reached = 2; makeRuns(s); } else s.startDrop = wpick([["a", .4], ["b", .34], ["c", .26]]);
      } else s.cfgDrop = wpick([["a", .38], ["b", .27], ["c", .2], ["d", .15]]);
      if (s.runs.some((x) => x.status === "completed")) { s.reached = 3; if (s.runs.some((x) => x.reviewed)) s.reached = 4; }
      SESS.push(s);
      EV.push({ d, r: r.id, p: s.p, f: "chat", n: R() < .75 ? rint(1, 9) : 0 });
      if (s.reached >= 3) {
        if (R() < .22) EV.push({ d, r: r.id, p: s.p, f: "code_download", n: 1 });
        if (R() < .12) EV.push({ d, r: r.id, p: s.p, f: "notebook_download", n: 1 });
      }
    });
    RES.forEach((r) => {
      if (d > r.first) return;
      const k = weekend ? .4 : 1, t = 1 - d / (DAYS - 1);
      const p = r.proj[rint(0, r.proj.length - 1)], add = (f, n = 1) => EV.push({ d, r: r.id, p, f, n });
      if (R() < r.habit * k) { add("project_reopen"); if (R() < .5) add("chat", rint(1, 6)); if (R() < .15) add("history_view"); if (R() < .06) add("profile"); }
      if (R() < .004 + .02 * Math.pow(t, 1.5)) add("branching", rint(1, 3));
      if (R() < .002 + .01 * t) add("continue_prev");
      if (R() < .006) add("shared_projects");
      if (R() < .005) add("invitations");
    });
  }
  EV.forEach((e, i) => { e.i = i; });
  const sessOf = new Map(SESS.map((s) => [s.id, s]));

  const FB_CATS = ["Implementation does not match the paper", "Code does not run", "Missing assumptions or documentation", "Difficult to understand", "Difficult to modify", "Output is incomplete", "Other"];
  const SETUP_CAT = "Setup or settings unclear";
  const FB_OUT = ["Generated code", "Notebook", "Report", "Method explanation", "Assumptions & decisions"];
  const COMMENTS = {
    [FB_CATS[0]]: ["The loss in the code differs from the one the paper describes.", "A step in the method looks simplified compared to the paper."],
    [FB_CATS[1]]: ["Import error on first run.", "Needed a newer package version than the requirements file lists."],
    [FB_CATS[2]]: ["I could not tell which settings came from the paper.", "Would like the assumptions listed next to the code."],
    [FB_CATS[3]]: ["The report is long; I needed a shorter summary first.", "Hard to see where each part of the code maps to the paper."],
    [FB_CATS[4]]: ["Hard to swap in our own dataset.", "Settings are spread across several files."],
    [FB_CATS[5]]: ["The notebook stops before the evaluation section.", "No tests for the second half of the method."],
    [FB_CATS[6]]: ["Would like a download-all button.", "Great starting point, thanks."],
  };
  const FB = [];
  RUNS.forEach((run) => {
    if (run.status !== "completed" || !run.reviewed || R() > .5) return;
    const rating = wpick(run.verified ? [["very", .46], ["some", .4], ["not", .14]] : [["very", .22], ["some", .42], ["not", .36]]);
    const cat = rating === "very" ? (R() < .15 ? FB_CATS[6] : null) : FB_CATS[wpick(FB_CATS.map((c, i) => [i, [.2, .22, .14, .12, .1, .14, .08][i]]))];
    FB.push({ id: `d${FB.length + 1}`, d: run.d, p: run.p, out: FB_OUT[rint(0, 4)], rating, cat, text: cat && R() < .55 ? COMMENTS[cat][rint(0, 1)] : "", status: run.d > 45 ? wpick([["Resolved", .6], ["Under Review", .25], ["New", .15]]) : run.d > 14 ? wpick([["Resolved", .3], ["Under Review", .35], ["New", .35]]) : wpick([["Resolved", .08], ["Under Review", .22], ["New", .7]]), src: "demo" });
  });
  for (let i = 0; i < 9; i++) {
    const d = rint(0, 60);
    FB.push({ id: `d${FB.length + 1}`, d, p: rint(0, 5), out: "Configure Run (setup)", rating: "some", cat: SETUP_CAT, text: ["I wasn't sure which settings I needed to change.", "The model options were unclear before my first run.", "Wasn't sure what the required settings meant."][i % 3], status: d > 30 ? "Under Review" : "New", src: "demo" });
  }
  const SESSION_FB = [];
  const FEATURES = [
    ["upload", "Paper uploads", "Core", "Counts uploads, not papers that were useful."],
    ["config", "Pipeline configuration", "Core", "Many configuration visits without a run can mean the settings are hard to understand."],
    ["run", "Pipeline runs", "Core", "Retries after a failed run count as runs, so a rise can mean frustration as well as demand."],
    ["chat", "Chat interactions", "Core", "Frequent chat can mean engagement, or that outputs are hard to understand."],
    ["view", "Generated output views", "Core", "A view means an output was opened, not that it was read or found useful."],
    ["code_download", "Code downloads", "Core", "Downloads show intent to use the code. Whether it ran is not measured here."],
    ["notebook_download", "Notebook downloads", "Core", "Only counted if the notebook export is supported."],
    ["profile", "Researcher profiles", "New", "Profile views are low-stakes. A small number is expected."],
    ["shared_projects", "Shared projects", "New", "Few shared projects may reflect few team-based use cases, not a weak feature."],
    ["invitations", "Collaborator invitations", "New", "Invitations sent, whether or not they were accepted."],
    ["branching", "Branching conversations", "New", "Branches may show exploration, or a conversation that got long. Ask researchers."],
    ["continue_prev", "Continue from Previous Research", "New", "Low counts are normal: a follow-up paper does not appear often."],
    ["history_view", "Research history views", "New", "Views of the history tab. Not the same as continuing research."],
  ];

  /* ---------- Filters and metrics ---------- */

  const S = {
    sec: "overview", range: "30", from: iso(29), to: iso(0), project: "all", status: "all", stage: null, tables: {}, sort: "actions", feat: "run",
    fbFeature: "all", fbCat: "all", fbStatus: "all", fbMore: 25, fbOverride: {}, set: { range: "30", comments: true, names: true },
  };
  const win = () => {
    if (S.range !== "custom") { const n = +S.range; return [0, n - 1]; }
    let lo = Math.min(daysAgo(S.to), daysAgo(S.from)), hi = Math.max(daysAgo(S.to), daysAgo(S.from));
    return [Math.max(0, lo), Math.min(DAYS - 1, Math.max(0, hi))];
  };
  const projName = (i) => (S.set.names ? PROJECTS[i] : `Project ${String.fromCharCode(65 + i)}`);
  const pct = (n, d) => (d ? (n / d) * 100 : 0);
  const p1 = (x) => `${x.toFixed(x >= 10 || x === 0 ? 0 : 1)}%`;
  const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${pad(Math.round(m % 60))} m` : `${Math.round(m)} min`);
  const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  function metrics(lo, hi) {
    const inR = (d) => d >= lo && d <= hi, okP = (p) => S.project === "all" || p === +S.project;
    const sess = SESS.filter((s) => inR(s.d) && okP(s.p));
    const runsAll = RUNS.filter((r) => inR(r.d) && okP(r.p));
    const runs = S.status === "all" ? runsAll : runsAll.filter((r) => r.status === S.status);
    const ev = EV.filter((e) => inR(e.d) && okP(e.p));
    const fb = FB.concat(SESSION_FB).filter((f) => inR(f.d) && (S.project === "all" || f.p === +S.project));
    const active = new Set([...sess.map((s) => s.r), ...runsAll.map((r) => r.r), ...ev.filter((e) => e.n > 0).map((e) => e.r)]);
    const done = runs.filter((r) => r.status === "completed");
    const count = (st) => runs.filter((r) => r.status === st).length;
    // Journey counts: upload = all sessions; configure = reached>=1; start = >=2; complete = >=3; review = >=4.
    const fun = [sess.length, sess.filter((s) => s.reached >= 1).length, sess.filter((s) => s.reached >= 2).length, sess.filter((s) => s.reached >= 3).length, sess.filter((s) => s.reached >= 4).length];
    return {
      lo, hi, sess, runs, runsAll, ev, fb, active, done, fun,
      uploads: sess.length, nRuns: runs.length, completed: done.length, failed: count("failed"), cancelled: count("cancelled"), running: count("running"),
      success: pct(done.filter((r) => r.verified).length, done.length), avgDur: mean(done.map((r) => r.dur)), medDur: median(done.map((r) => r.dur)),
      reviewRate: pct(done.filter((r) => r.reviewed).length, done.length),
      terminal: runs.filter((r) => r.status !== "running").length,
    };
  }
  const prevWin = (lo, hi) => { const n = hi - lo + 1; return hi + n <= DAYS - 1 ? [hi + 1, hi + n] : null; };
  const delta = (cur, prev, unit = "") => {
    if (prev === null || prev === undefined) return "";
    if (prev === 0) return cur === 0 ? "" : `<span class="dl" title="Previous period had none">new</span>`;
    const c = ((cur - prev) / prev) * 100;
    return `<span class="dl" title="Change versus the previous period of the same length">${c >= 0 ? "▲" : "▼"} ${Math.abs(c).toFixed(0)}%${unit}</span>`;
  };

  /* ---------- Small chart toolkit (inline SVG and HTML, theme tokens only) ---------- */

  const SER = {
    completed: { label: "Completed", cls: "s-ok", ic: "ok" }, failed: { label: "Failed", cls: "s-bad", ic: "x" }, cancelled: { label: "Cancelled", cls: "s-mute", ic: "stop" }, running: { label: "Running", cls: "s-run", ic: "bolt" },
    newr: { label: "New researchers", cls: "s-run", ic: "" }, ret: { label: "Returning researchers", cls: "s-mute", ic: "" }, one: { label: "", cls: "s-run", ic: "" },
  };
  const legend = (keys) => `<div class="lg">${keys.map((k) => `<span><i class="sw ${SER[k].cls}"></i>${SER[k].ic ? icon(SER[k].ic, 12) : ""}${SER[k].label}</span>`).join("")}</div>`;
  const tip = (t) => `data-tip="${esc(t)}"`;

  function buckets(lo, hi) {
    const out = [];
    if (hi - lo + 1 <= 31) { for (let d = hi; d >= lo; d--) out.push({ lo: d, hi: d, label: dl(d) }); return out; }
    for (let e = hi; e >= lo; e -= 7) { const s = Math.max(lo, e - 6); out.push({ lo: s, hi: e, label: `${dl(e)} – ${dl(s)}` }); }
    return out;
  }
  const inB = (b, d) => d >= b.lo && d <= b.hi;
  const nice = (m) => { if (m <= 4) return 4; const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };

  // Stacked columns. `bks` buckets, `keys` series keys, `val(bucket, key)` numbers.
  function cols(bks, keys, val, unit = "") {
    const W = 640, H = 210, L = 34, B = 26, T = 8, iw = W - L - 6, ih = H - B - T;
    const tot = bks.map((b) => keys.reduce((s, k) => s + val(b, k), 0)), top = nice(Math.max(1, ...tot));
    const bw = iw / bks.length, w = Math.max(3, bw - Math.max(2, bw * .22));
    const every = Math.ceil(bks.length / 7);
    let g = [0, .5, 1].map((f) => `<line class="gl" x1="${L}" x2="${W - 6}" y1="${T + ih * (1 - f)}" y2="${T + ih * (1 - f)}"/><text class="ax" x="${L - 6}" y="${T + ih * (1 - f) + 4}" text-anchor="end">${Math.round(top * f)}</text>`).join("");
    bks.forEach((b, i) => {
      const x = L + i * bw + (bw - w) / 2;
      let y = T + ih;
      const segs = keys.map((k) => {
        const v = val(b, k), h = (v / top) * ih;
        y -= h;
        return v > 0 ? `<rect class="${SER[k].cls}" x="${x}" y="${y}" width="${w}" height="${Math.max(0, h - 1.5)}" rx="1.5"/>` : "";
      }).join("");
      const t = `${b.label}: ${keys.map((k) => `${SER[k].label ? SER[k].label + " " : ""}${val(b, k)}`).join(", ")}${keys.length > 1 ? ` (total ${tot[i]})` : unit}`;
      g += segs + `<rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${ih}" ${tip(t)}/>`;
      if (i % every === 0) g += `<text class="ax" x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${esc(b.label.split(" – ")[0])}</text>`;
    });
    return {
      html: `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Column chart">${g}</svg>${keys.length > 1 ? legend(keys) : ""}`,
      table: { cols: ["Period", ...keys.map((k) => SER[k].label || "Count")], rows: bks.map((b) => [b.label, ...keys.map((k) => val(b, k))]) },
    };
  }

  function line(bks, vals, name) {
    const W = 640, H = 190, L = 34, B = 26, T = 12, iw = W - L - 14, ih = H - B - T, top = nice(Math.max(1, ...vals));
    const X = (i) => L + 7 + (bks.length === 1 ? iw / 2 : (i * (iw - 14)) / (bks.length - 1)), Y = (v) => T + ih * (1 - v / top);
    const every = Math.ceil(bks.length / 7);
    const grid = [0, .5, 1].map((f) => `<line class="gl" x1="${L}" x2="${W - 6}" y1="${T + ih * (1 - f)}" y2="${T + ih * (1 - f)}"/><text class="ax" x="${L - 6}" y="${T + ih * (1 - f) + 4}" text-anchor="end">${Math.round(top * f)}</text>`).join("");
    const pts = vals.map((v, i) => `${X(i)},${Y(v)}`).join(" ");
    const dots = vals.map((v, i) => `<circle class="dot" cx="${X(i)}" cy="${Y(v)}" r="${i === vals.length - 1 ? 4.5 : 3.5}"/><rect class="hit" x="${X(i) - iw / bks.length / 2}" y="${T}" width="${iw / bks.length}" height="${ih}" ${tip(`${bks[i].label}: ${v} ${name}`)}/>${i % every === 0 ? `<text class="ax" x="${X(i)}" y="${H - 8}" text-anchor="middle">${esc(bks[i].label.split(" – ")[0])}</text>` : ""}`).join("");
    return { html: `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of ${esc(name)}">${grid}<polygon class="area" points="${L + 7},${T + ih} ${pts} ${X(vals.length - 1)},${T + ih}"/><polyline class="ln" points="${pts}"/>${dots}</svg>`, table: { cols: ["Period", name], rows: bks.map((b, i) => [b.label, vals[i]]) } };
  }
  const spark = (vals) => {
    const W = 96, H = 26, m = Math.max(1, ...vals), n = vals.length;
    const pts = vals.map((v, i) => `${n === 1 ? W / 2 : (i * (W - 4)) / (n - 1) + 2},${H - 3 - (v / m) * (H - 8)}`).join(" ");
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline class="ln" points="${pts}"/><circle class="dot" cx="${pts.split(" ").pop().split(",")[0]}" cy="${pts.split(" ").pop().split(",")[1]}" r="2.6"/></svg>`;
  };

  // Horizontal bars. items: {label, value, note?, cls?, tag?}
  function bars(items, opt = {}) {
    const max = opt.max || Math.max(1, ...items.map((i) => i.value));
    return {
      html: `<div class="hb">${items.length ? items.map((i) => `<div class="hb-row" ${tip(`${i.label}: ${opt.fmt ? opt.fmt(i.value) : i.value}${i.note ? ` (${i.note})` : ""}`)}>
        <div class="hb-l">${esc(i.label)}${i.tag ? `<span class="tg ${i.tagCls || ""}">${esc(i.tag)}</span>` : ""}</div>
        <div class="hb-t"><i class="${i.cls || "s-run"}" style="width:${Math.max(i.value > 0 ? 1.5 : 0, (i.value / max) * 100)}%"></i></div>
        <div class="hb-v">${opt.fmt ? opt.fmt(i.value) : i.value}${i.note ? `<small>${esc(i.note)}</small>` : ""}</div></div>`).join("") : `<p class="muted">Nothing in this selection.</p>`}</div>`,
      table: { cols: ["Item", "Value", "Note"], rows: items.map((i) => [i.label, opt.fmt ? opt.fmt(i.value) : i.value, i.note || ""]) },
    };
  }
  const tbl = (t) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(String(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const chartCard = (id, title, sub, ch, cls = "") => `<section class="ccard ${cls}"><header><div><h3>${title}</h3>${sub ? `<p class="muted">${sub}</p>` : ""}</div>
    <button class="btn ghost sm" data-c="adm-table" data-id="${id}" aria-pressed="${!!S.tables[id]}">${S.tables[id] ? "Chart" : "Table"}</button></header>${S.tables[id] ? tbl(ch.table) : ch.html}</section>`;
  const mcard = (label, value, sub, d, hint) => `<div class="mcard" ${hint ? tip(hint) : ""}><div class="ml">${label}</div><div class="mv">${value}</div><div class="ms">${d || ""}<span>${sub || ""}</span></div></div>`;

  /* ---------- Sections ---------- */

  function failCats(m) {
    const bad = m.runs.filter((r) => r.cat);
    const rows = [...FAIL.map((f) => f[0]), CANCEL, "Unknown or unclassified error"].filter((x, i, a) => a.indexOf(x) === i);
    return rows.map((c) => ({ label: c, value: bad.filter((r) => r.cat === c).length, cls: c === CANCEL ? "s-mute" : "s-bad" })).sort((a, b) => b.value - a.value);
  }
  const frictionOf = (m, i) => {
    const drop = m.fun[i] - (m.fun[i + 1] ?? m.fun[i]);
    const T = [
      [["Left before choosing a paper", .48], ["File could not be read", .30], ["Large PDF, slow to load", .22]],
      [["Unsure which settings to change", .34], ["Model or API key not set", .24], ["Left to look for documentation", .18], ["Quota or rate-limit warning", .14], ["Switched to a different paper", .10]],
      null,
      [["Did not open any output", .62], ["Closed after the overview", .38]],
      [],
    ][i];
    if (!T) return failCats(m).filter((x) => x.value > 0).slice(0, 4).map((x) => ({ label: x.label, n: x.value, cls: x.cls }));
    return T.map(([l, w]) => ({ label: l, n: Math.round(drop * w), cls: "s-run" }));
  };

  function sOverview(m, pm) {
    const [lo, hi] = [m.lo, m.hi], bks = buckets(lo, hi);
    const cards = `<div class="cards">
      ${mcard("Active researchers", m.active.size, "used R2C in the period", pm ? delta(m.active.size, pm.active.size) : "", "Unique researchers with any recorded activity")}
      ${mcard("Papers uploaded", m.uploads, "research papers", pm ? delta(m.uploads, pm.uploads) : "")}
      ${mcard("Pipeline runs", m.nRuns, S.status === "all" ? "started, including retries" : `status: ${S.status}`, pm ? delta(m.nRuns, pm.nRuns) : "")}
      ${mcard("Successful runs", m.completed ? p1(m.success) : "–", `of ${m.completed} completed runs`, "", "Completed runs that met the success criteria (verified label, no gating issues).")}
      ${mcard("Average run duration", m.completed ? dur(m.avgDur) : "–", "completed runs only", "")}
      ${mcard("Output review rate", m.completed ? p1(m.reviewRate) : "–", "completed runs with an output opened", "", "Opened at least one generated output. Opening is not the same as finding it useful.")}</div>`;
    const act = cols(bks, ["completed", "failed", "cancelled"], (b, k) => m.runs.filter((r) => inB(b, r.d) && r.status === k).length);
    const total = Math.max(1, m.nRuns);
    const dist = bars(["completed", "failed", "cancelled", "running"].map((k) => ({ label: SER[k].label, value: m.runs.filter((r) => r.status === k).length, cls: SER[k].cls, note: p1(pct(m.runs.filter((r) => r.status === k).length, total)) })), { max: total });
    const fr = usage(m).filter((f) => f.users > 0).sort((a, b) => b.users - a.users).slice(0, 6).map((f) => ({ label: f.label, value: f.users, note: `${f.actions} actions`, cls: "s-run" }));
    const issues = [...failCats(m).filter((x) => x.value > 0).slice(0, 4).map((x) => ({ label: x.label, value: x.value, cls: x.cls, tag: "Pipeline", tagCls: "t-pipe" })),
      ...frictionOf(m, 1).slice(0, 3).map((x) => ({ label: x.label, value: x.n, cls: "s-run", tag: "Left in setup", tagCls: "t-user" }))].sort((a, b) => b.value - a.value).slice(0, 7);
    return `${cards}
      <div class="grid2">${chartCard("ov-act", "Pipeline activity over time", `Runs started per ${bks.length && bks[0].lo === bks[0].hi ? "day" : "week"}, by outcome`, act)}
        ${chartCard("ov-dist", "Run status distribution", `${m.nRuns} runs in this selection`, dist)}</div>
      <div class="grid2">${chartCard("ov-feat", "Most used features", "Researchers who used each feature. Usage is not the same as value.", bars(fr, { max: Math.max(1, m.active.size) }))}
        ${chartCard("ov-iss", "Common workflow issues", "Researchers leaving setup are counted apart from pipeline failures.", bars(issues))}</div>
      ${sessionPanel()}`;
  }

  function sJourney(m) {
    const n = m.fun, big = [0, 1, 2, 3].reduce((a, i) => (n[i] - n[i + 1] > n[a] - n[a + 1] ? i : a), 0);
    if (S.stage === null) S.stage = big;
    const first = Math.max(1, n[0]);
    const failedOnly = m.sess.filter((s) => s.reached === 2 && s.runs.length && s.runs[s.runs.length - 1].status === "failed").length;
    const canc = m.sess.filter((s) => s.reached === 2 && s.runs.length && s.runs[s.runs.length - 1].status === "cancelled").length;
    const live = m.sess.filter((s) => s.reached === 2 && s.runs.some((r) => r.status === "running")).length;
    const dropInfo = (i) => {
      const d = n[i] - n[i + 1];
      if (i === 0) return [["Left before configuring", d, "t-user"]];
      if (i === 1) return [["Left before starting a run", d, "t-user"]];
      if (i === 2) return [["Run failed (pipeline)", failedOnly, "t-pipe"], ["Cancelled by the researcher", canc, "t-user"], ["Still running", live, ""]];
      return [["Did not open any output", d, "t-user"]];
    };
    const rows = JOURNEY.map((name, i) => {
      const w = (n[i] / first) * 100, nx = n[i + 1], d = nx === undefined ? null : n[i] - nx;
      const prog = nx === undefined ? "" : `${p1(pct(nx, n[i]))} continue · ${p1(pct(d, n[i]))} leave`;
      return `<div class="fn-step">
        <button class="fn-row ${S.stage === i ? "on" : ""} ${i === big ? "hot" : ""}" data-c="adm-stage" data-i="${i}" aria-pressed="${S.stage === i}" ${tip(`${name}: ${n[i]} sessions`)}>
          <span class="fn-name"><b>${i + 1}</b>${name}</span><span class="fn-bar"><i style="width:${Math.max(2, w)}%"></i></span><span class="fn-n">${n[i]}<small>${p1(pct(n[i], first))} of uploads</small></span></button>
        ${d === null ? "" : `<div class="fn-drop ${i === big ? "hot" : ""}"><span>${icon("left", 12)} ${prog}</span>${dropInfo(i).filter((x) => x[1] > 0).map(([l, c, t]) => `<span class="tg ${t}">${esc(l)} · ${c}</span>`).join("")}${i === big ? `<span class="tg hot">Largest drop-off</span>` : ""}</div>`}</div>`;
    }).join("");
    const i = S.stage, su = m.sess.filter((s) => s.reached >= i);
    const avg = [mean(m.sess.map((s) => s.tUp)), mean(m.sess.filter((s) => s.reached >= 1).map((s) => s.tCfg)), mean(m.sess.filter((s) => s.reached >= 2).map((s) => s.tWait)), mean(m.done.map((r) => r.dur)), mean(m.sess.filter((s) => s.reached >= 4).map((s) => s.tRev))][i];
    const fr = frictionOf(m, i);
    const fbStage = i === 1 ? m.fb.filter((f) => f.cat === SETUP_CAT) : i >= 3 ? m.fb.filter((f) => f.rating !== "very" && f.cat && f.cat !== SETUP_CAT) : [];
    const panel = `<aside class="stage-panel"><h3>${JOURNEY[i]}</h3>
      <p class="muted">${n[i]} sessions reached this stage${n[i + 1] !== undefined ? `; ${n[i] - n[i + 1]} did not reach the next one` : ""}.</p>
      <dl class="kv2"><dt>Average time at this stage</dt><dd>${isFinite(avg) && avg ? dur(avg) : "–"}</dd><dt>Leave versus fail</dt><dd>${i === 2 ? "Failures are pipeline problems; cancellations and early exits are researcher choices." : "Leaving here is a researcher choice, not a pipeline failure."}</dd></dl>
      <h4>${i === 2 ? "Error categories (mock)" : "Friction signals (mock)"}</h4>
      ${fr.length ? bars(fr.map((x) => ({ label: x.label, value: x.n, cls: x.cls })), { max: Math.max(1, ...fr.map((x) => x.n)) }).html : `<p class="muted">This is the last stage. Whether outputs were useful is covered under User Feedback.</p>`}
      <h4>Related feedback</h4>${fbStage.length ? `<ul class="fbq">${fbStage.slice(0, 3).map((f) => `<li><span class="tg">${esc(f.cat)}</span>${S.set.comments && f.text ? esc(f.text) : "<em>Comment hidden by dashboard settings</em>"}</li>`).join("")}</ul><button class="btn ghost sm" data-c="adm-go" data-sec="feedback">Open feedback review</button>` : `<p class="muted">No feedback is linked to this stage in this selection.</p>`}
    </aside>`;
    return `<div class="note-box">${icon("info", 14)}<span><b>Where are researchers getting stuck before they reach a useful output?</b> Each bar counts workflow sessions. Leaving setup is shown separately from pipeline failures, and an incomplete session is not automatically a design problem. The pipeline status filter does not apply here.</span></div>
      <div class="split"><section class="ccard"><header><div><h3>Researcher journey</h3><p class="muted">Select a stage to see what is behind the drop-off.</p></div></header><div class="funnel">${rows}</div></section>${panel}</div>`;
  }

  function sActivity(m) {
    const [lo, hi] = [m.lo, m.hi], bks = buckets(lo, hi).map((b) => ({ ...b, lo: b.lo, hi: b.hi }));
    const weekly = bks.length && bks[0].lo !== bks[0].hi;
    const first = (r) => RES.find((x) => x.id === r).first;
    const act = (b) => new Set(EV.filter((e) => inB(b, e.d) && e.n > 0 && (S.project === "all" || e.p === +S.project)).map((e) => e.r).concat(SESS.filter((s) => inB(b, s.d) && (S.project === "all" || s.p === +S.project)).map((s) => s.r)));
    const A = bks.map(act);
    const newSet = [...m.active].filter((r) => first(r) >= m.lo && first(r) <= m.hi), retSet = [...m.active].filter((r) => first(r) > m.hi);
    const reopen = new Set(m.ev.filter((e) => e.f === "project_reopen").map((e) => e.r));
    const rep = new Set(); const per = {};
    m.sess.filter((s) => s.runs.length).forEach((s) => { (per[s.r] = per[s.r] || new Set()).add(s.id); });
    Object.entries(per).forEach(([r, set]) => { if (set.size >= 2) rep.add(r); });
    const cont = new Set(m.ev.filter((e) => e.f === "continue_prev").map((e) => e.r));
    const cards = `<div class="cards">
      ${mcard("New researchers", newSet.length, "first used R2C in the period", "", "First recorded activity falls inside the selected period")}
      ${mcard("Returning researchers", retSet.length, "used R2C before and came back", "")}
      ${mcard("Repeat project usage", reopen.size, `${p1(pct(reopen.size, m.active.size))} of active researchers reopened a project`, "")}
      ${mcard("Repeat pipeline usage", rep.size, "started runs in two or more separate sessions", "")}
      ${mcard("Project continuation", cont.size, "used Continue from Previous Research", "")}</div>`;
    const nr = cols(bks, ["newr", "ret"], (b, k) => [...A[bks.indexOf(b)]].filter((r) => (first(r) >= b.lo && first(r) <= b.hi) === (k === "newr")).length);
    const wa = line(bks, A.map((s) => s.size), "active researchers");
    const rp = cols(bks, ["one"], (b) => new Set(EV.filter((e) => inB(b, e.d) && e.f === "project_reopen" && (S.project === "all" || e.p === +S.project)).map((e) => e.r)).size);
    const byProj = PROJECTS.map((p, i) => ({ label: projName(i), value: m.ev.filter((e) => e.f === "project_reopen" && e.p === i).length, cls: "s-run" })).sort((a, b) => b.value - a.value);
    return `${cards}
      <div class="note-box">${icon("info", 14)}<span><b>Does R2C give researchers enough value to come back and continue?</b> Research work is irregular, and many researchers implement a paper only now and then. Low activity on any single day or week is expected, so read these numbers over ${weekly ? "weeks" : "the whole period"}, not as a daily target.</span></div>
      <div class="grid2">${chartCard("ra-nr", "New versus returning researchers", `Active researchers per ${weekly ? "week" : "day"}`, nr)}
        ${chartCard("ra-wa", weekly ? "Weekly active researchers" : "Daily active researchers", "Unique researchers with any activity", wa)}</div>
      <div class="grid2">${chartCard("ra-rp", "Repeat project usage over time", `Researchers reopening an existing project, per ${weekly ? "week" : "day"}`, rp)}
        ${chartCard("ra-pr", "Research projects revisited", "Project reopen events in the period", bars(byProj))}</div>`;
  }

  function sPipeline(m) {
    const [lo, hi] = [m.lo, m.hi], bks = buckets(lo, hi), term = Math.max(1, m.terminal);
    const failedRuns = m.runs.filter((r) => r.status === "failed");
    const retryRate = pct(failedRuns.filter((r) => r.retried).length, failedRuns.length);
    const human = pct(m.runs.filter((r) => r.intervention).length, m.nRuns);
    const cards = `<div class="cards">
      ${mcard("Run completion rate", m.terminal ? p1(pct(m.completed, term)) : "–", "of started runs that finished", "", "Completed runs divided by runs that have ended")}
      ${mcard("Failure rate", m.terminal ? p1(pct(m.failed, term)) : "–", "of started runs ended in failure", "")}
      ${mcard("Median run duration", m.completed ? dur(m.medDur) : "–", "completed runs", "")}
      ${mcard("Retry rate", failedRuns.length ? p1(retryRate) : "–", "of failed runs were retried", "", "Retries can mean persistence or frustration. Read with the failure categories.")}
      ${mcard("Human intervention", m.nRuns ? p1(human) : "–", "of runs needed researcher input", "")}</div>`;
    const out = cols(bks, ["completed", "failed", "cancelled"], (b, k) => m.runs.filter((r) => inB(b, r.d) && r.status === k).length);
    const entered = STAGES.map((_, i) => m.runs.filter((r) => r.status === "completed" || ((r.status === "failed" || r.status === "cancelled") && r.failStage >= i)).length);
    const fs = STAGES.map((s, i) => { const f = m.runs.filter((r) => r.status === "failed" && r.failStage === i).length; return { label: s, value: f, note: `${p1(pct(f, entered[i]))} of runs reaching it`, cls: "s-bad" }; });
    const bins = [[0, 30], [30, 60], [60, 90], [90, 120], [120, 180], [180, 9999]], lbl = ["< 30 min", "30–60", "60–90", "90–120", "2–3 h", "> 3 h"];
    const hist = cols(bins.map((b, i) => ({ lo: i, hi: i, label: lbl[i] })), ["one"], (b) => m.done.filter((r) => r.dur >= bins[b.lo][0] && r.dur < bins[b.lo][1]).length);
    return `${cards}
      <div class="note-box warn">${icon("info", 14)}<span><b>Failure categories and stages are labeled mock data.</b> The current pipeline does not expose structured failure information, so these categories are placeholders for what tracking would need to provide. The status filter applies to every chart on this page.</span></div>
      <div class="grid2">${chartCard("pp-out", "Run outcomes over time", "Runs started, by outcome", out)}
        ${chartCard("pp-dur", "Run duration distribution", "Completed runs, time from start to finish", hist)}</div>
      <div class="grid2">${chartCard("pp-stage", "Failures by pipeline stage", "Failed runs per stage, using the stage names the pipeline reports", bars(fs, { max: Math.max(1, ...fs.map((f) => f.value)) }))}
        ${chartCard("pp-cat", "Most common failure categories", "Failed and cancelled runs", bars(failCats(m)))}</div>`;
  }

  function usage(m, prev) {
    const sess = m.sess, runs = m.runsAll;
    const evOf = (f) => m.ev.filter((e) => e.f === f && e.n > 0);
    const mk = ([key, label, group, note]) => {
      let users, actions, per;
      if (key === "upload") { users = new Set(sess.map((s) => s.r)); actions = sess.length; per = (b) => sess.filter((s) => inB(b, s.d)).length; }
      else if (key === "config") { const l = sess.filter((s) => s.reached >= 1); users = new Set(l.map((s) => s.r)); actions = l.length; per = (b) => l.filter((s) => inB(b, s.d)).length; }
      else if (key === "run") { users = new Set(runs.map((r) => r.r)); actions = runs.length; per = (b) => runs.filter((r) => inB(b, r.d)).length; }
      else if (key === "view") { const l = runs.filter((r) => r.views > 0); users = new Set(l.map((r) => r.r)); actions = l.reduce((s, r) => s + r.views, 0); per = (b) => l.filter((r) => inB(b, r.d)).reduce((s, r) => s + r.views, 0); }
      else { const l = evOf(key); users = new Set(l.map((e) => e.r)); actions = l.reduce((s, e) => s + e.n, 0); per = (b) => l.filter((e) => inB(b, e.d)).reduce((s, e) => s + e.n, 0); }
      return { key, label, group, note, users: users.size, actions, pct: pct(users.size, m.active.size), per };
    };
    return FEATURES.map(mk);
  }

  function sFeatures(m) {
    const bks = buckets(m.lo, m.hi), pw = prevWin(m.lo, m.hi), pm = pw ? metrics(pw[0], pw[1]) : null;
    const rows = usage(m), pr = pm ? usage(pm) : null;
    rows.forEach((r, i) => { r.series = bks.map(r.per); r.prev = pr ? pr[i].actions : null; });
    const key = S.sort;
    const sorted = [...rows].sort((a, b) => b[key] - a[key]);
    const sel = rows.find((r) => r.key === S.feat) || rows[0];
    const th = (k, l, cls = "") => `<th class="${cls}"><button class="${S.sort === k ? "on" : ""}" data-c="adm-sort" data-k="${k}">${l}${S.sort === k ? " ▾" : ""}</button></th>`;
    const trend = line(bks, sel.series, sel.label.toLowerCase());
    return `<div class="note-box">${icon("info", 14)}<span><b>High usage does not automatically mean high value.</b> Repeated retries can signal frustration, heavy chat can mean engagement or confusion, and few invitations can reflect few team-based use cases. Use this table to find patterns worth investigating.</span></div>
      <section class="ccard"><header><div><h3>Feature usage</h3><p class="muted">${m.active.size} active researchers in this selection. Select a row to see its trend.</p></div></header>
      <div class="tbl-wrap"><table class="tbl ft"><thead><tr><th>Feature</th>${th("users", "Unique users", "r")}${th("pct", "% of active", "r")}${th("actions", "Total actions", "r")}<th class="r">vs previous</th><th>Trend</th></tr></thead><tbody>
      ${sorted.map((r) => `<tr class="${r.key === sel.key ? "on" : ""}" data-c="adm-feat" data-k="${r.key}" tabindex="0"><td><b>${esc(r.label)}</b><span class="tg ${r.group === "New" ? "t-new" : ""}">${r.group}</span></td><td class="r">${r.users}</td><td class="r">${p1(r.pct)}</td><td class="r">${r.actions}</td><td class="r">${r.prev === null ? "–" : delta(r.actions, r.prev) || "–"}</td><td>${spark(r.series)}</td></tr>`).join("")}</tbody></table></div></section>
      <div class="grid2">${chartCard("fu-tr", `${esc(sel.label)} over time`, `${sel.users} users, ${sel.actions} actions in the period`, trend)}
        <section class="ccard"><header><div><h3>Reading this feature</h3></div></header><p class="muted" style="margin:0">${esc(sel.note)}</p><p class="muted">Demo numbers. Real counts would come from the events listed under “About this data”.</p></section></div>`;
  }

  /* ---------- Feedback ---------- */

  const RATE = { very: ["Very useful", "verified"], some: ["Somewhat useful", "attention"], not: ["Not useful", "halted"] };
  const STATUSES = ["New", "Under Review", "Resolved"];
  const statusOfFb = (f) => S.fbOverride[f.id] || f.status;

  function sFeedback(m) {
    const all = m.fb, n = all.length, ses = all.filter((f) => f.src === "session").length;
    const dist = bars(["very", "some", "not"].map((k) => ({ label: RATE[k][0], value: all.filter((f) => f.rating === k).length, cls: k === "very" ? "s-ok" : k === "some" ? "s-run" : "s-bad", note: p1(pct(all.filter((f) => f.rating === k).length, n)) })), { max: Math.max(1, n) });
    const iss = bars(FB_CATS.concat(SETUP_CAT).map((c) => ({ label: c, value: all.filter((f) => f.cat === c).length, cls: "s-run" })).filter((x) => x.value).sort((a, b) => b.value - a.value));
    const bks = buckets(m.lo, m.hi);
    const tr = line(bks, bks.map((b) => { const l = all.filter((f) => inB(b, f.d)); return Math.round(pct(l.filter((f) => f.rating !== "not").length, l.length)); }), "% useful (very or somewhat)");
    const list = all.filter((f) => (S.fbFeature === "all" || f.out === S.fbFeature) && (S.fbCat === "all" || f.cat === S.fbCat) && (S.fbStatus === "all" || statusOfFb(f) === S.fbStatus)).sort((a, b) => a.d - b.d || (a.src === "session" ? -1 : 1));
    const opt = (arr, cur) => arr.map((x) => `<option value="${esc(x)}" ${cur === x ? "selected" : ""}>${esc(x)}</option>`).join("");
    return `<div class="note-box warn">${icon("lock", 14)}<span><b>Privacy.</b> Statistics are aggregated by default. Entries show no researcher name or paper, and never include code or chat transcripts. Comments are free text, so they are shown only to admins with feedback access (a backend check in a real version) and can be hidden in dashboard settings.</span></div>
      <div class="note-box">${icon("info", 14)}<span><b>Are researchers getting outputs they can actually use?</b> Usefulness is the researcher's opinion. It does not show the implementation is scientifically correct, and a low rating does not show it is wrong. Technical validation is reported separately.${ses ? ` <b>Includes ${ses} ${ses === 1 ? "entry" : "entries"} submitted in this browser session.</b>` : ""}</span></div>
      <div class="cards">${mcard("Feedback responses", n, "in this selection", "")}${mcard("Rated useful", n ? p1(pct(all.filter((f) => f.rating !== "not").length, n)) : "–", "very or somewhat useful", "")}${mcard("Not useful", n ? p1(pct(all.filter((f) => f.rating === "not").length, n)) : "–", "of responses", "")}${mcard("Awaiting review", all.filter((f) => statusOfFb(f) === "New").length, "marked New", "")}</div>
      <div class="grid2">${chartCard("fb-dist", "How useful was this output?", "Share of responses", dist)}${chartCard("fb-iss", "What could be improved", "Reported issue categories", iss)}</div>
      ${chartCard("fb-tr", "Feedback trend", "Share of responses rated useful, per period. Small periods have few responses.", tr)}
      <section class="ccard"><header><div><h3>Feedback review</h3><p class="muted">${list.length} of ${n} entries</p></div></header>
        <div class="filters inline">
          <label>Feature<select class="select" data-adm="fbFeature"><option value="all">All</option>${opt(FB_OUT.concat("Configure Run (setup)"), S.fbFeature)}</select></label>
          <label>Issue category<select class="select" data-adm="fbCat"><option value="all">All</option>${opt(FB_CATS.concat(SETUP_CAT), S.fbCat)}</select></label>
          <label>Review status<select class="select" data-adm="fbStatus"><option value="all">All</option>${opt(STATUSES, S.fbStatus)}</select></label></div>
        <div class="fb-list">${list.slice(0, S.fbMore).map((f) => `<div class="fb-row"><div class="fb-top"><time>${dl(f.d)}</time><span class="tg">${esc(f.out)}</span><span class="pill ${RATE[f.rating][1]}">${RATE[f.rating][0]}</span>${f.cat ? `<span class="tg">${esc(f.cat)}</span>` : ""}${f.src === "session" ? `<span class="tg t-new">This session</span>` : ""}<span class="spacer"></span>
          <select class="select sm" aria-label="Review status" data-adm="fbRow" data-id="${f.id}">${STATUSES.map((s) => `<option ${statusOfFb(f) === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
          <p class="fb-text ${f.text ? "" : "none"}">${f.text ? (S.set.comments ? esc(f.text) : "<em>Comment hidden by dashboard settings</em>") : "No comment"}</p>
          <small class="muted">Anonymous researcher · ${esc(f.src === "session" ? "submitted in this prototype" : "demo entry")}</small></div>`).join("") || `<p class="muted" style="padding:14px 0">No feedback matches these filters.</p>`}</div>
        ${list.length > S.fbMore ? `<button class="btn" data-c="adm-more">Show more</button>` : ""}</section>`;
  }

  /* ---------- Insights ---------- */

  function sInsights(m, pm) {
    const n = m.fun;
    const drop12 = pct(n[1] - n[2], n[1]), drop01 = pct(n[0] - n[1], n[0]);
    const cats = failCats(m), badN = m.runs.filter((r) => r.status === "failed").length, test = cats.find((c) => c.label === "Test execution failure")?.value || 0;
    const mid = Math.floor((m.hi + m.lo) / 2), early = m.ev.filter((e) => e.f === "branching" && e.d > mid).length, late = m.ev.filter((e) => e.f === "branching" && e.d <= mid).length;
    const fail = m.runs.filter((r) => r.status === "failed"), retried = fail.filter((r) => r.retried).length;
    const shared = usage(m).find((u) => u.key === "shared_projects");
    const cards = [
      { t: "High drop-off during configuration", on: drop01 + drop12 > 25, obs: `${p1(drop01)} of uploads did not move on to configuration and ${p1(drop12)} of those who configured did not start a run (${n[1] - n[2]} sessions).`, why: "People may be unsure which settings matter. They may also have left for unrelated reasons.", todo: "Review configuration complexity and setup instructions. Compare with the setup feedback.", sec: "journey", stage: 1 },
      { t: "Frequent failures during testing", on: badN > 0 && test / badN > .2, obs: `Test execution failures are ${test} of ${badN} failed runs (${p1(pct(test, badN))}).`, why: "These categories are mock data. A real classification could shift this.", todo: "Review dependencies, environment setup, and test diagnostics once real failure data exists.", sec: "pipeline" },
      { t: "Low output review rate", on: m.reviewRate < 75, obs: `${p1(m.reviewRate)} of completed runs were followed by opening at least one output.`, why: "Researchers may find outputs through other routes, or not need them.", todo: "Check whether outputs are easy to find, understand, and use.", sec: "journey", stage: 4 },
      { t: "Growing use of branching conversations", on: late > early, obs: `${late} branch events in the later half of the period versus ${early} in the earlier half.`, why: "A branch may show useful exploration, or a conversation that grew too long.", todo: "Interview researchers about whether branches help them try alternatives.", sec: "features", feat: "branching" },
      { t: "Retries after failed runs", on: fail.length > 0 && retried / fail.length > .5, obs: `${p1(pct(retried, fail.length))} of failed runs were retried.`, why: "Retrying may mean persistence or frustration. The data cannot tell which.", todo: "Look at the failure categories researchers retry most, and ask what they tried next.", sec: "pipeline" },
      { t: "Few shared projects", on: shared && pct(shared.users, m.active.size) < 20, obs: `${shared?.users || 0} researchers (${p1(pct(shared?.users || 0, m.active.size))} of active) used shared projects.`, why: "Few shared projects may reflect few team-based use cases, not a weak feature.", todo: "Ask who collaborates on papers before deciding anything about the feature.", sec: "features", feat: "shared_projects" },
    ];
    return `<div class="note-box warn">${icon("info", 14)}<span><b>Illustrative insights.</b> These cards are built from the demo data on this dashboard. They are patterns to investigate, not proven findings, and none of them recommends building something. “Observed” is what the numbers show; “Possible interpretation” is a guess.</span></div>
      <div class="ins">${cards.map((c) => `<article class="icard ${c.on ? "" : "quiet"}"><header><h3>${c.t}</h3><span class="tg">Illustrative insight</span></header>
        ${c.on ? "" : `<p class="muted">Not prominent in this selection. Shown for reference.</p>`}
        <h4>Observed (demo data)</h4><p>${c.obs}</p><h4>Possible interpretation</h4><p>${c.why}</p><h4>Suggested investigation</h4><p>${c.todo}</p>
        <button class="btn sm" data-c="adm-go" data-sec="${c.sec}" ${c.stage !== undefined ? `data-stage="${c.stage}"` : ""} ${c.feat ? `data-feat="${c.feat}"` : ""}>View supporting data</button></article>`).join("")}</div>`;
  }

  /* ---------- This-session panel ---------- */

  const LOCAL = [];
  const anon = (id) => `u_${[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16)}`;
  const ALLOWED = ["tab", "rating", "category", "has_comment", "stage"];
  const analytics = {
    // Names and small structural properties only. Never paper text, code, chat messages, or keys.
    track(name, props = {}) {
      const clean = {}; ALLOWED.forEach((k) => { if (k in props) clean[k] = props[k]; });
      LOCAL.push({ id: `e${LOCAL.length + 1}`, name, ts: new Date().toISOString(), user: anon(me().id), project: C.project?.id || null, run: null, stage: props.stage || null, props: clean });
    },
    events: () => LOCAL.slice(),
  };
  function sessionPanel() {
    const names = {};
    LOCAL.forEach((e) => { names[e.name] = (names[e.name] || 0) + 1; });
    const keys = Object.keys(names);
    return `<section class="ccard session"><header><div><h3>Recorded in this browser session</h3><p class="muted">Local only. These are not organization-wide analytics and are not part of the demo numbers above.</p></div></header>
      ${keys.length ? `<div class="chips">${keys.map((k) => `<span class="tg">${esc(k)} · ${names[k]}</span>`).join("")}</div>` : `<p class="muted" style="margin:0">Nothing yet. Use the researcher workspace (start a run, create a branch, link a paper, send feedback) and events appear here.</p>`}</section>`;
  }

  /* ---------- Page shell ---------- */

  const SECS = [["overview", "Overview", "chart"], ["journey", "Researcher Journey", "series"], ["activity", "Researcher Activity", "users"], ["pipeline", "Pipeline Performance", "bolt"], ["features", "Feature Usage", "projects"], ["feedback", "User Feedback", "chat"], ["insights", "Insights & Recommendations", "info"]];
  const SEC_TITLE = { overview: "Overview", journey: "Researcher Journey", activity: "Researcher Activity", pipeline: "Pipeline Performance", features: "Feature Usage", feedback: "User Feedback", insights: "Insights & Recommendations" };
  const SEC_FN = { overview: sOverview, journey: sJourney, activity: sActivity, pipeline: sPipeline, features: sFeatures, feedback: sFeedback, insights: sInsights };

  function noAccess() {
    return `<div class="cp-inner"><div class="empty"><div class="big">The Admin Dashboard is for administrators</div>Your account is a regular researcher account. Analytics are only available to the R2C team.<br><button class="btn primary" data-c="adm-back">Back to R2C</button></div></div>`;
  }

  function filtersHtml() {
    const [lo, hi] = win();
    return `<div class="filters" role="group" aria-label="Report filters">
      <label>Period<select class="select" data-adm="range">${[["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["custom", "Custom range"]].map(([v, l]) => `<option value="${v}" ${S.range === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      ${S.range === "custom" ? `<label>From<input type="date" class="field" data-adm="from" value="${S.from}" min="${iso(DAYS - 1)}" max="${iso(0)}"></label><label>To<input type="date" class="field" data-adm="to" value="${S.to}" min="${iso(DAYS - 1)}" max="${iso(0)}"></label>` : ""}
      <label>Project<select class="select" data-adm="project"><option value="all">All projects</option>${PROJECTS.map((_, i) => `<option value="${i}" ${S.project === String(i) ? "selected" : ""}>${esc(projName(i))}</option>`).join("")}</select></label>
      <label>Pipeline status<select class="select" data-adm="status">${[["all", "All statuses"], ["completed", "Completed"], ["failed", "Failed"], ["cancelled", "Cancelled"], ["running", "Running"]].map(([v, l]) => `<option value="${v}" ${S.status === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <span class="range-note">${dl(hi)} – ${dl(lo)}${S.range === "custom" ? "" : ""}</span></div>`;
  }

  function render() {
    if (!me().admin) return noAccess();
    const [lo, hi] = win(), m = metrics(lo, hi), pw = prevWin(lo, hi), pm = pw ? metrics(pw[0], pw[1]) : null;
    if (S.range === "custom" && daysAgo(S.from) > DAYS - 1) S.from = iso(DAYS - 1);
    return `<div class="adm">
      <nav class="adm-nav" aria-label="Admin sections"><div class="adm-who">${icon("chart", 15)}<b>Admin</b></div>
        ${SECS.map(([id, l, ic]) => `<button class="${S.sec === id ? "on" : ""}" data-c="adm-go" data-sec="${id}" ${S.sec === id ? 'aria-current="page"' : ""}>${icon(ic, 15)}<span>${esc(l)}</span></button>`).join("")}
        <div class="adm-nav-foot"><button data-c="adm-about">${icon("info", 15)}<span>About this data</span></button><button data-c="adm-settings">${icon("settings", 15)}<span>Dashboard settings</span></button></div></nav>
      <div class="adm-main">
        <header class="adm-top"><div><h1>${SEC_TITLE[S.sec]}</h1><p class="muted">Signed in as ${esc(me().name)} ${roleTag("Admin")}</p></div><span class="spacer"></span>
          <span class="demo-chip" title="All figures are simulated for this prototype">Demo data</span><button class="btn" data-c="adm-back">${icon("left", 14)} Back to R2C workspace</button></header>
        <div class="demo-bar">${icon("info", 14)}<span><b>Demo data.</b> Every number here is simulated for this prototype and does not describe real R2C usage. R2C has no analytics tracking yet, and nothing here updates in real time.</span></div>
        ${filtersHtml()}
        ${SEC_FN[S.sec](m, pm)}
      </div></div>`;
  }
  const redraw = () => { window.collab.renderPage(); };

  /* ---------- Actions ---------- */

  MODALS.admAbout = () => {
    const rows = [
      ["Active researchers, new / returning", "Simulated", "Unique anonymous user ID on any event; first-seen date per user"],
      ["Papers uploaded, funnel stage 1", "Simulated", "paper_uploaded"],
      ["Configuration reached / completed", "Simulated", "configuration_started, configuration_completed"],
      ["Pipeline runs, outcomes, duration", "Simulated", "pipeline_run_started, pipeline_run_completed, pipeline_run_failed with run ID and timestamps"],
      ["Successful runs", "Simulated; criteria are a mock definition", "Run result record: the delivery label and any gating issues"],
      ["Failure category and stage", "Mock categories", "The pipeline would need to emit a structured failure class and the stage where it stopped. It does not today."],
      ["Retry rate, human intervention", "Simulated", "A link from a run to the run it retries; an event when the pipeline asks the researcher for input"],
      ["Output review rate, output views", "Simulated", "output_viewed with the output type (never its content)"],
      ["Downloads", "Simulated", "output_downloaded with the file type"],
      ["Collaboration and new features", "Simulated", "project_created, collaborator_invited, collaborator_joined, conversation_branch_created, previous_research_linked"],
      ["Feedback", "Simulated, plus entries from this session", "output_feedback_submitted: rating, category, optional comment"],
      ["Time at each stage, friction signals", "Mock", "Stage enter and exit timestamps; structured exit reasons"],
    ];
    return `<div class="sheet cw">${sheetHead("About this data")}<div class="sheet-body">
      <p class="muted" style="margin:14px 0 8px">Nothing on this dashboard is measured. The table says what each metric would need before it could be real.</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Metric</th><th>Status here</th><th>Needs from the backend</th></tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <h4 class="h4">Event shape</h4><p class="muted">event ID, name, timestamp, anonymous or authorized user ID, project ID (where permitted), run ID (where it applies), workflow stage, and a small set of properties.</p>
      <h4 class="h4">Never collected</h4><p class="muted">Paper contents, generated code, raw chat messages, API keys or credentials, or other research data. The session recorder in this prototype keeps only event names and a few structural properties.</p>
      <h4 class="h4">Access</h4><p class="muted">Hiding the menu is not security. A real version must check the Admin role on the server for every analytics request and return aggregates by default.</p></div>
      <div class="sheet-foot"><button class="btn primary" data-c="modal-close">Done</button></div></div>`;
  };
  MODALS.admSettings = () => {
    const s = S.set, tg = (k, l, h) => `<div class="set-row" style="grid-template-columns:1fr auto;padding:14px 0"><div><div class="lbl">${l}</div><div class="help">${h}</div></div><button class="toggle ${s[k] ? "on" : ""}" data-c="adm-set" data-k="${k}" aria-pressed="${!!s[k]}"></button></div>`;
    return `<div class="sheet narrow">${sheetHead("Dashboard settings")}<div class="sheet-body">
      <div class="set-row" style="grid-template-columns:1fr auto;padding:14px 0"><div><div class="lbl">Default period</div><div class="help">Used when you open the dashboard.</div></div>
        <select class="select" style="width:140px" data-adm="defRange"><option value="7" ${s.range === "7" ? "selected" : ""}>Last 7 days</option><option value="30" ${s.range === "30" ? "selected" : ""}>Last 30 days</option><option value="90" ${s.range === "90" ? "selected" : ""}>Last 90 days</option></select></div>
      ${tg("comments", "Show feedback comments", "Turn off to see ratings and categories only.")}${tg("names", "Show project names", "Turn off to label projects A, B, C in filters and charts.")}
      <div class="perm-note">${icon("info", 14)}<span>The “Demo data” label can't be turned off while the numbers are simulated. These settings apply only in this browser session.</span></div></div>
      <div class="sheet-foot"><button class="btn primary" data-c="modal-close">Done</button></div></div>`;
  };

  Object.assign(ACT, {
    "go-admin": () => { if (!me().admin) { toast("The Admin Dashboard is only available to administrators."); return; } S.range = S.set.range; K.go("admin"); },
    // Prototype shortcut: sign in as the demo Admin, then open the dashboard.
    "proto-admin": () => { ACT.switch({ dataset: { u: "jordan" } }); ACT["go-admin"](); },
    "adm-back": () => { state.page = window.collab.backPage(); renderAll(); },
    "adm-go": (t) => {
      S.sec = t.dataset.sec;
      if (t.dataset.stage !== undefined) S.stage = +t.dataset.stage;
      if (t.dataset.feat) S.feat = t.dataset.feat;
      redraw(); $("#collabPage").scrollTop = 0;
    },
    "adm-stage": (t) => { S.stage = +t.dataset.i; redraw(); },
    "adm-feat": (t) => { S.feat = t.dataset.k; redraw(); },
    "adm-sort": (t) => { S.sort = t.dataset.k; redraw(); },
    "adm-table": (t) => { S.tables[t.dataset.id] = !S.tables[t.dataset.id]; redraw(); },
    "adm-more": () => { S.fbMore += 25; redraw(); },
    "adm-about": () => openModal({ type: "admAbout" }),
    "adm-settings": () => openModal({ type: "admSettings" }),
    "adm-set": (t) => { S.set[t.dataset.k] = !S.set[t.dataset.k]; renderModal(); redraw(); },
  });

  document.addEventListener("change", (e) => {
    const el = e.target, a = el.dataset.adm;
    if (!a) return;
    if (a === "fbRow") { S.fbOverride[el.dataset.id] = el.value; redraw(); return; }
    if (a === "defRange") { S.set.range = el.value; S.range = el.value; redraw(); return; }
    if (a === "range") { S.range = el.value; if (el.value === "custom") { S.from = iso(29); S.to = iso(0); } }
    else if (a === "from" || a === "to") { if (el.value) S[a] = el.value; }
    else if (a === "project" || a === "status") S[a] = el.value;
    else if (a.startsWith("fb")) { S[a] = el.value; S.fbMore = 25; }
    redraw();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches?.("tr[data-c=adm-feat]")) ACT["adm-feat"](e.target);
  });

  // One shared tooltip for chart marks.
  const tipEl = document.createElement("div");
  tipEl.className = "adm-tip"; tipEl.hidden = true;
  document.body.appendChild(tipEl);
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest?.("[data-tip]");
    if (!t || state.page !== "admin") { tipEl.hidden = true; return; }
    tipEl.textContent = t.getAttribute("data-tip"); tipEl.hidden = false;
  });
  document.addEventListener("mousemove", (e) => {
    if (tipEl.hidden) return;
    tipEl.style.left = `${Math.min(e.clientX + 14, window.innerWidth - tipEl.offsetWidth - 10)}px`;
    tipEl.style.top = `${Math.min(e.clientY + 14, window.innerHeight - tipEl.offsetHeight - 10)}px`;
  });

  /* ---------- Researcher-facing output feedback ---------- */

  const OUTPUT_TABS = { code: "Generated code", notebook: "Notebook", report: "Report", method: "Method explanation", decisions: "Assumptions & decisions", evidence: "Validation evidence" };
  const REVIEWED = new Set(), HANDLED = new Set(), UI = { rating: null, cats: new Set(), text: "" };
  const fkey = () => { const p = C.project; return p ? `${p.id}:${p.activePaper || "main"}` : "solo"; };

  function cardHtml() {
    const k = fkey();
    if (state.run.status !== "completed" || !REVIEWED.has(k) || HANDLED.has(k)) return "";
    const r = UI.rating;
    return `<aside class="fb-card" aria-label="Output feedback">
      <div class="fb-q"><b>How useful was this output for your research?</b><button class="btn ghost sm" data-c="fb-skip">Not now</button></div>
      <div class="fb-opts" role="group">${["very", "some", "not"].map((x) => `<button class="${r === x ? "on" : ""}" data-c="fb-rate" data-r="${x}" aria-pressed="${r === x}">${RATE[x][0]}</button>`).join("")}</div>
      ${r ? `<div class="fb-more"><div class="fb-q2">What could be improved? <span>Optional</span></div>
        <div class="fb-cats">${FB_CATS.map((c, i) => `<button class="${UI.cats.has(c) ? "on" : ""}" data-c="fb-cat" data-i="${i}" aria-pressed="${UI.cats.has(c)}">${c}</button>`).join("")}</div>
        <label class="sr" for="fbText">Comment</label><textarea id="fbText" class="field" rows="2" maxlength="400" placeholder="Anything else? Please don't paste code or text from the paper." data-fb="text">${esc(UI.text)}</textarea>
        <div class="fb-foot"><small>The R2C team sees your rating and categories in aggregate. Your comment can be read by admins, without your name.</small><button class="btn primary sm" data-c="fb-send">Send feedback</button></div></div>` : ""}
    </aside>`;
  }

  window.feedback = {
    afterTab(body) {
      if (!OUTPUT_TABS[state.tab] || state.run.status !== "completed") return;
      const k = fkey();
      if (!REVIEWED.has(k)) { REVIEWED.add(k); analytics.track("output_viewed", { tab: state.tab }); }
      const h = cardHtml();
      if (h) body.insertAdjacentHTML("beforeend", h);
    },
  };
  Object.assign(ACT, {
    "fb-skip": () => { HANDLED.add(fkey()); UI.rating = null; UI.cats = new Set(); UI.text = ""; renderTab(); },
    "fb-rate": (t) => { UI.rating = t.dataset.r; renderTab(); },
    "fb-cat": (t) => { const c = FB_CATS[+t.dataset.i]; UI.cats.has(c) ? UI.cats.delete(c) : UI.cats.add(c); renderTab(); },
    "fb-send": () => {
      const p = C.project, pi = PROJECTS.indexOf(p?.name);
      const cats = UI.cats.size ? [...UI.cats] : [null];
      cats.forEach((c, i) => SESSION_FB.push({ id: `s${SESSION_FB.length + 1}`, d: 0, p: pi, out: FB_OUT.includes(OUTPUT_TABS[state.tab]) ? OUTPUT_TABS[state.tab] : "Report", rating: UI.rating, cat: c, text: i === 0 ? UI.text.trim() : "", status: "New", src: "session" }));
      analytics.track("output_feedback_submitted", { rating: UI.rating, category: UI.cats.size ? [...UI.cats].join("|") : null, has_comment: !!UI.text.trim() });
      HANDLED.add(fkey()); UI.rating = null; UI.cats = new Set(); UI.text = "";
      renderTab(); toast("Thanks. Feedback saved for the demo dashboard (this session only).");
    },
  });
  document.addEventListener("input", (e) => { if (e.target.dataset?.fb === "text") UI.text = e.target.value; });

  /* ---------- Session event recording (hooks into existing actions) ---------- */

  const wrap = (obj, key, name, props) => {
    const f = obj[key];
    if (typeof f !== "function") return;
    obj[key] = function (...a) { const r = f.apply(this, a); try { analytics.track(name, props ? props(...a) : {}); } catch {} return r; };
  };
  wrap(ACT, "create-go", "project_created");
  wrap(ACT, "invite", "collaborator_invited");
  wrap(ACT, "branch-go", "conversation_branch_created");
  wrap(ACT, "w-go", "previous_research_linked");
  const cw = window.collab;
  const onStart = cw.onRunStart, onDone = cw.onRunDone;
  cw.onRunStart = function (fromChat, startAt) { const r = onStart.apply(this, arguments); if (startAt === 0 && !C.silent) analytics.track("pipeline_run_started"); return r; };
  cw.onRunDone = function () { const r = onDone.apply(this, arguments); analytics.track("pipeline_run_completed"); return r; };

  window.analytics = analytics;
  window.adminDash = { render };
})();
