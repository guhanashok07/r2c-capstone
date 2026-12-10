/* Researcher profiles and collaboration (frontend prototype).
 *
 * Everything here is simulated: researchers, projects, invitations, presence,
 * and activity are sample data held in memory. Nothing is saved, sent, or
 * synchronized, and the R2C pipeline is untouched. app.js calls into
 * window.collab at a few hook points; with this file removed, the prototype
 * still runs as a single-user workspace.
 */
(() => {
  Object.assign(ICON_PATHS, {
    users: '<circle cx="7.5" cy="7.5" r="2.8"/><path d="M2.5 16.5c.6-2.7 2.7-4 5-4s4.4 1.3 5 4"/><circle cx="14" cy="8" r="2.2"/><path d="M14.5 12.6c1.7.2 2.8 1.4 3.2 3.4"/>',
    link: '<path d="M8.5 11.5l3-3"/><path d="M7.5 9.5l-1.8 1.8a2.4 2.4 0 0 0 3.4 3.4L11 12.8"/><path d="M12.5 10.5l1.8-1.8a2.4 2.4 0 0 0-3.4-3.4L9 7.2"/>',
    copy: '<rect x="7" y="7" width="9" height="9" rx="1.5"/><path d="M13 7V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v6.5A1.5 1.5 0 0 0 5 13h2"/>',
    mail: '<rect x="2.5" y="4.5" width="15" height="11" rx="1.5"/><path d="M3 5.5l7 5 7-5"/>',
    projects: '<rect x="3" y="4" width="14" height="12" rx="2"/><path d="M3 8h14M7.5 4v4"/>',
    edit: '<path d="M13 4l3 3-8.5 8.5H4.5v-3z"/>',
  });

  /* ---------- Sample researchers ---------- */

  const mk = (id, name, email, role, org, areas, tone, online) =>
    ({ id, name, email, role, level: "Intermediate", org, areas, tone, online });

  // Alex is the existing profile object, so Settings and this file edit one record.
  const U = {};
  Object.assign(state.profile, { id: "alex", tone: "", online: true });
  U.alex = state.profile;
  U.priya = mk("priya", "Priya Nair", "priya.nair@99plabs.example", "Applied ML engineer", "Honda 99P Labs", ["Active learning", "Computer vision"], "tone-moss", true);
  U.sam = mk("sam", "Sam Okafor", "sam.okafor@cmu.example", "Student", "Carnegie Mellon University", ["Reinforcement learning", "Optimization"], "tone-ochre", false);
  U.mei = mk("mei", "Mei Tanaka", "mei.tanaka@utoronto.example", "Researcher", "University of Toronto", ["Forecasting", "NLP"], "tone-plum", true);
  U.daniel = mk("daniel", "Daniel Cho", "daniel.cho@99plabs.example", "Researcher", "Honda 99P Labs", ["Robotics and planning", "Reinforcement learning"], "tone-slate", false);
  // The one account with the Admin role. Everyone else is a regular researcher.
  U.jordan = Object.assign(mk("jordan", "Jordan Lee", "jordan.lee@99plabs.example", "Product manager", "Honda 99P Labs", [], "tone-brick", true), { admin: true });
  const DEMO_USERS = ["alex", "priya", "sam", "mei", "daniel", "jordan"];
  const AREAS = ["Active learning", "Forecasting", "Robotics and planning", "Computer vision", "NLP", "Reinforcement learning", "Optimization"];
  const TONES = ["tone-moss", "tone-ochre", "tone-plum", "tone-slate", "tone-brick"];

  /* ---------- Time and small helpers ---------- */

  const fmt = (min) => { let h = Math.floor(min / 60); const m = min % 60; const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`; };
  const hm = (s) => { const [t, ap] = s.split(" "); let [h, m] = t.split(":").map(Number); if (ap === "PM" && h < 12) h += 12; if (ap === "AM" && h === 12) h = 0; return h * 60 + m; };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const dayLabel = (d) => (d === 0 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`);
  const first = (u) => u.name.split(" ")[0];
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const me = () => state.profile;
  const user = (id) => U[id];

  const avatar = (u, size = "", online = false) =>
    `<span class="av ${size} ${online && u.online ? "online" : ""}"><span class="avatar ${size} ${u.tone || ""}">${esc(initials(u.name))}</span></span>`;
  const roleTag = (role) => (role ? `<span class="role-tag ${role.toLowerCase()}">${esc(role)}</span>` : "");

  /* ---------- Projects ---------- */

  const ev = (day, time, who, k, text, extra = {}) => ({ day, min: hm(time), who, k, text, ...extra });
  const KIND = {
    create: ["folder", ""], upload: ["file", ""], invite: ["mail", ""], join: ["users", ""], run: ["play", ""],
    done: ["ok", "good"], output: ["bolt", "good"], comment: ["chat", ""], fail: ["stop", "bad"], remove: ["x", ""], role: ["users", ""],
  };

  const projects = [
    {
      id: "p1", name: "BADGE Active Learning", paper: D.paper.title, file: "deep-batch-active-learning.pdf", owner: "alex",
      desc: "Does BADGE beat random selection for our labeling budget?", kind: "completed", editorsCanRun: true,
      members: [{ u: "alex", role: "Owner" }, { u: "priya", role: "Editor" }, { u: "sam", role: "Viewer" }],
      updated: "Today, 11:34 AM", runInfo: { by: "alex", at: "Today, 10:30 AM", model: D.model },
      activity: [
        ev(1, "3:10 PM", "alex", "create", "created the project."),
        ev(1, "3:15 PM", "alex", "upload", "uploaded the research paper."),
        ev(1, "3:40 PM", "alex", "invite", "invited Priya Nair as Editor."),
        ev(1, "3:52 PM", "priya", "join", "joined the project."),
        ev(0, "10:30 AM", "alex", "run", "started an R2C run.", { tab: "timeline", link: "Progress" }),
        ev(0, "10:51 AM", null, "done", "Pipeline completed. Verified at demo scale.", { tab: "overview", link: "Results" }),
        ev(0, "10:52 AM", null, "output", "New outputs available: code package, notebook, and report.", { tab: "code", link: "Browse" }),
        ev(0, "11:00 AM", "priya", "comment", "commented on the generated implementation.", { quote: "Did anyone check that 50 epochs doesn't change which examples BADGE picks?" }),
        ev(0, "11:12 AM", "alex", "comment", "replied to Priya's comment."),
        ev(0, "11:30 AM", "alex", "invite", "invited Sam Okafor as Viewer."),
        ev(0, "11:34 AM", "sam", "join", "joined the project."),
      ],
    },
    {
      id: "p2", name: "Graph Learning Research", paper: "Inductive Representation Learning on Large Graphs", file: "graphsage.pdf", owner: "alex",
      desc: "Reproduce the sampling-based aggregator on a citation graph.", kind: "none", editorsCanRun: true,
      members: [{ u: "alex", role: "Owner" }], updated: "2 days ago",
      activity: [ev(2, "9:05 AM", "alex", "create", "created the project."), ev(2, "9:08 AM", "alex", "upload", "uploaded the research paper.")],
    },
    {
      id: "p3", name: "Forecasting Baselines", paper: "Are Transformers Effective for Time Series Forecasting?", file: "dlinear-forecasting.pdf", owner: "mei",
      desc: "Linear baselines against transformer forecasters.", kind: "running", editorsCanRun: true,
      members: [{ u: "mei", role: "Owner" }, { u: "alex", role: "Editor" }, { u: "daniel", role: "Viewer" }],
      updated: "Today, 11:20 AM", runInfo: { by: "mei", at: "Today, 11:20 AM", model: "gpt-5.6-luna" },
      activity: [
        ev(1, "2:00 PM", "mei", "create", "created the project."),
        ev(1, "2:04 PM", "mei", "upload", "uploaded the research paper."),
        ev(1, "2:30 PM", "mei", "invite", "invited Alex Rivera as Editor."),
        ev(1, "2:41 PM", "alex", "join", "joined the project."),
        ev(0, "11:20 AM", "mei", "run", "started an R2C run.", { tab: "timeline", link: "Progress" }),
      ],
    },
    {
      id: "p4", name: "Planning Survey", paper: "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion", file: "diffusion-policy.pdf", owner: "daniel",
      desc: "Survey of diffusion-based planners for robot manipulation.", kind: "halted", editorsCanRun: true,
      members: [{ u: "daniel", role: "Owner" }, { u: "mei", role: "Editor" }, { u: "alex", role: "Viewer" }],
      updated: "Yesterday, 5:48 PM", runInfo: { by: "daniel", at: "Yesterday, 5:30 PM", model: "gemini-2.5-flash" },
      activity: [
        ev(2, "4:10 PM", "daniel", "create", "created the project."),
        ev(2, "4:12 PM", "daniel", "upload", "uploaded the research paper."),
        ev(2, "4:30 PM", "daniel", "invite", "invited Mei Tanaka as Editor and Alex Rivera as Viewer."),
        ev(1, "5:30 PM", "daniel", "run", "started an R2C run.", { tab: "timeline", link: "Progress" }),
        ev(1, "5:48 PM", null, "fail", "Pipeline stopped. The model's free quota ran out.", { tab: "overview", link: "See fixes" }),
      ],
    },
  ];
  const RUN0 = {
    completed: { status: "completed", done: STAGE_COUNT },
    none: { status: "none", done: 0 },
    running: { status: "running", done: 3 },
    halted: { status: "halted", done: Math.max(0, stageIndex(HALT.stage)) },
  };
  projects.forEach((p) => { p.runState = { ...RUN0[p.kind] }; p.thread = null; });

  const MODALS = {};
  const C = { project: null, modal: null, loading: false, silent: false, draft: null, inv: null, pfEdit: false, pfDraft: null, req: {}, seq: 5, guest: 1 };
  const proj = (id) => projects.find((p) => p.id === id);
  const memberOf = (p, uid) => p.members.find((m) => m.u === uid);
  const roleIn = (p, uid) => { const m = p && memberOf(p, uid); return m && !m.pending ? m.role : null; };
  const myRole = (p = C.project) => roleIn(p, me().id);
  const accessible = () => projects.filter((p) => myRole(p));

  // What each role may do. Editors can start runs unless the owner turns that off.
  function can(action, p = C.project) {
    const r = myRole(p);
    if (!r) return false;
    if (r === "Owner") return true;
    if (r === "Viewer") return false;
    return action === "run" ? !!p.editorsCanRun : true;
  }
  const runLockMsg = () => {
    const r = myRole();
    return r === "Viewer" ? "Viewers can read the project but can't start or resume runs." : "The owner has turned off run access for editors.";
  };

  /* ---------- Run state and activity ---------- */

  const runOf = (p) => (p === C.project ? { status: state.run.status, done: state.run.done } : p.runState);
  function statusOf(p) {
    const r = runOf(p);
    if (r.status === "completed") return { cls: LABEL[D.label].pill, text: D.label, sub: "Finished" };
    if (r.status === "running") return { cls: "running", text: "running", sub: `Stage ${r.done + 1} of ${STAGE_COUNT}` };
    if (r.status === "halted") return { cls: "halted", text: "stopped", sub: `At stage ${r.done + 1} of ${STAGE_COUNT}` };
    return { cls: "idle", text: "not run", sub: "No run yet" };
  }

  // New events land at the end of "Today", never before the seeded ones.
  function nextMin(p) {
    const last = Math.max(0, ...p.activity.filter((e) => e.day === 0).map((e) => e.min));
    return Math.max(nowMin(), last + 1);
  }
  function addEvent(p, e) {
    const min = nextMin(p);
    p.activity.push({ day: 0, min, ...e });
    p.updated = `Today, ${fmt(min)}`;
    return min;
  }

  /* ---------- Thread helpers ---------- */

  function stamp(thread, by) {
    thread.forEach((m, i) => {
      if (m.kind === "user" && !m.by) { m.by = by; m.ts = i === 0 ? "10:30 AM" : "10:34 AM"; }
    });
    return thread;
  }
  function collabMessages() {
    return [
      { kind: "user", by: "priya", ts: "11:00 AM", text: "Looking at the Decisions tab: epochs went from 8 to 50. Did anyone check that this doesn't change which examples BADGE picks? I'd want that before we compare against our baseline." },
      { kind: "assistant", ts: "11:00 AM", html: "<p>Not directly. The check that BADGE's picks differ from random selection passed at 50 epochs. There is no 8-epoch run to compare against, because the demo model stayed near chance at 8 epochs. So whether the picks shift with the epoch count is still open.</p>" },
      { kind: "user", by: "alex", ts: "11:12 AM", text: "Good catch, Priya. We only have the 50-epoch selections. I'll queue an 8-epoch run tomorrow and we can diff the picks." },
    ];
  }

  /* ---------- Opening and leaving projects ---------- */

  function save() {
    const p = C.project;
    if (!p) return;
    clearInterval(timer);
    p.runState = { status: state.run.status, done: state.run.done };
    p.thread = window.branches ? window.branches.onSave(p) : state.thread;
    p.scenarioId = state.scenario;
  }

  function ensurePaper(p) {
    if (!state.papers.some((x) => x.file === p.file)) state.papers.push({ file: p.file, title: p.paper, status: "not run", runs: 0 });
    state.selected = [p.file];
  }

  function openProject(id, tab) {
    if (C.project) save();
    const p = proj(id);
    C.project = p;
    C.modal = null;
    clearInterval(timer);
    ensurePaper(p);
    Object.assign(state, { page: "app", mode: "chat", tab: tab || "overview", unread: false });
    C.silent = true;
    const rs = p.runState;
    if (p.thread) {
      state.thread = p.thread; state.run = { ...rs }; state.scenario = p.scenarioId || "completed";
      if (rs.status === "running") rs.done === 0 ? startSimulatedRun(false) : startSimulatedRun(true, rs.done);
    } else if (p.kind === "completed") {
      state.run = { ...rs }; state.scenario = "completed";
      state.thread = stamp(completedThread(), p.owner);
      if (p.id === "p1") state.thread.push(...collabMessages());
    } else if (p.kind === "halted") {
      state.run = { ...rs }; state.scenario = "halted";
      state.thread = stamp(haltedThread(), p.owner);
    } else if (p.kind === "running") {
      state.thread = stamp(initialThread(), p.owner);
      for (let i = 0; i < rs.done; i++) if (STAGE_EVENTS[D.stages[i].id]) state.thread.push({ kind: "evt", ...STAGE_EVENTS[D.stages[i].id] });
      startSimulatedRun(true, rs.done);
    } else {
      state.run = { status: "none", done: 0 }; state.scenario = "ready";
      state.thread = [{ kind: "assistant", ts: p.activity[p.activity.length - 1] ? fmt(p.activity[p.activity.length - 1].min) : null, html: `<p>This project has <strong>${esc(p.paper)}</strong> attached. In <strong>Chat</strong> mode, anyone with access can ask about the paper. Switch to <strong>Work</strong> mode to run the full pipeline.</p>` }];
    }
    window.branches?.onOpen(p);
    C.silent = false;
    setPaneCollapsed(false);
    renderAll();
  }

  function go(page) {
    if (state.page === "app" && C.project) save();
    state.page = page;
    C.modal = null;
    renderModal();
    renderAll();
  }
  function showLoading() {
    C.loading = true;
    setTimeout(() => { C.loading = false; if (state.page === "projects") renderPage(); }, 450);
  }

  function switchTo(id) {
    if (C.project) save();
    me().id !== id && (state.profile = U[id]);
    C.pfEdit = false;
    closeMenus();
    state.page = "projects";
    showLoading();
    renderAll();
    toast(`Signed in as ${U[id].name} (simulated)`);
  }

  /* ---------- Projects dashboard ---------- */

  function collaboratorStack(p, max = 4) {
    const others = p.members.filter((m) => m.u !== p.owner);
    if (!others.length) return `<span class="thread-sub">Just the owner</span>`;
    const shown = others.slice(0, max);
    return `<span class="avstack">${shown.map((m) => `<span title="${esc(user(m.u).name)} · ${m.pending ? "Pending" : m.role}">${avatar(user(m.u), "sm")}</span>`).join("")}${others.length > max ? `<span class="more">+${others.length - max}</span>` : ""}</span>`;
  }

  function projRow(p) {
    const st = statusOf(p), o = user(p.owner), role = myRole(p), mine = p.owner === me().id;
    return `<div class="proj">
      <div style="min-width:0"><div class="nm"><span class="t">${esc(p.name)}</span>${mine ? "" : roleTag(role)}${window.continuation?.projBadge(p) || ""}</div><div class="paper" title="${esc(p.paper)}">${esc(p.paper)}</div></div>
      <div class="owner">${avatar(o, "sm", true)}<span>${mine ? "You" : esc(o.name)}<small>Owner</small></span></div>
      ${collaboratorStack(p)}
      <div class="st"><span class="pill ${st.cls}">${esc(st.text)}</span><small>${esc(st.sub)} · ${esc(p.updated)}</small></div>
      <button class="btn open" data-c="open" data-p="${p.id}">Open</button>
    </div>`;
  }

  function section(title, sub, list, empty) {
    const body = C.loading
      ? `<div class="proj-list">${[0, 1].map(() => `<div class="proj skeleton"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>`).join("")}</div>`
      : list.length ? `<div class="proj-list">${list.map(projRow).join("")}</div>` : empty;
    return `<section class="cp-section"><div class="section-h"><h3>${title}</h3><span class="sub">${sub}</span></div>${body}</section>`;
  }

  function pageProjects() {
    const mine = projects.filter((p) => p.owner === me().id);
    const shared = projects.filter((p) => p.owner !== me().id && myRole(p));
    return `<div class="cp-inner">
      <div class="cp-head">
        <div><h1>Projects</h1><p>One shared workspace per paper. Signed in as ${esc(me().name)}.</p></div>
        <span class="spacer"></span>
        <button class="btn primary" data-c="${window.continuation ? "new-research" : "create"}">${icon("plus", 14)} ${window.continuation ? "New research" : "Create project"}</button>
      </div>
      ${section("My Projects", `${C.loading ? "" : mine.length} created by you`, mine, `<div class="empty"><div class="big">You haven't created a project yet</div>A project keeps one paper, its runs, outputs, and discussion together, so collaborators work from the same context.<br><button class="btn primary" data-c="create">${icon("plus", 14)} Create project</button></div>`)}
      ${section("Shared with Me", "projects you were invited to", shared, `<div class="empty"><div class="big">Nothing shared with you yet</div>When a researcher invites you to a project, it shows up here.</div>`)}
    </div>`;
  }

  /* ---------- Profile page ---------- */

  function memberships(uid) {
    return projects.filter((p) => roleIn(p, uid)).map((p) => ({ p, role: roleIn(p, uid) }));
  }
  function projectLines(uid, canOpen) {
    const list = memberships(uid);
    if (!list.length) return `<div class="empty"><div class="big">No projects yet</div>Projects they own or collaborate on will appear here.</div>`;
    return `<div class="proj-list">${list.map(({ p, role }) => `<div class="proj" style="grid-template-columns:minmax(0,1fr) auto auto"><div style="min-width:0"><div class="nm"><span class="t">${esc(p.name)}</span></div><div class="paper">${esc(p.paper)}</div></div>${roleTag(role)}${canOpen && myRole(p) ? `<button class="btn open" data-c="open" data-p="${p.id}">Open</button>` : "<span></span>"}</div>`).join("")}</div>`;
  }

  function pageProfile() {
    const u = me();
    if (C.pfEdit) {
      const d = C.pfDraft;
      return `<div class="cp-inner">
        <div class="cp-head"><div><h1>Edit profile</h1><p>Shown to collaborators on your projects.</p></div></div>
        ${row("Name", "", `<input class="field" data-pf="name" value="${esc(d.name)}">`)}
        ${row("Email", "Collaborators use this to invite you.", `<input class="field" data-pf="email" value="${esc(d.email)}">`)}
        ${row("Institution", "Optional", `<input class="field" data-pf="org" value="${esc(d.org)}" placeholder="Lab, university, or company">`)}
        ${row("Research interests", "Optional", `<div class="tags">${AREAS.map((a) => `<button class="tag ${d.areas.includes(a) ? "on" : ""}" data-c="pf-area" data-v="${esc(a)}">${esc(a)}</button>`).join("")}</div>`)}
        ${d.err ? `<p class="thread-sub" style="color:var(--brick);margin-top:12px">${esc(d.err)}</p>` : ""}
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:22px"><button class="btn ghost" data-c="pf-cancel">Cancel</button><button class="btn primary" data-c="pf-save">Save profile</button></div>
      </div>`;
    }
    return `<div class="cp-inner">
      <div class="pf-card">${avatar(u, "xl", true)}<div><h1>${esc(u.name)}</h1><div class="sub">${esc(u.role)}${u.org ? ` · ${esc(u.org)}` : ""}</div></div><span class="spacer"></span><button class="btn" data-c="pf-edit">${icon("edit", 14)} Edit profile</button></div>
      <dl class="pf-facts">
        <dt>Email</dt><dd>${esc(u.email)}</dd>
        <dt>Institution</dt><dd>${u.org ? esc(u.org) : `<span class="none">Not set</span>`}</dd>
        <dt>Research interests</dt><dd>${u.areas.length ? `<span class="tags">${u.areas.map((a) => `<span class="tag">${esc(a)}</span>`).join("")}</span>` : `<span class="none">Not set</span>`}</dd>
      </dl>
      <section class="cp-section" style="margin-top:26px"><div class="section-h"><h3>Projects</h3><span class="sub">owned or shared with you</span></div>${projectLines(u.id, true)}</section>
    </div>`;
  }

  function renderPage() {
    const el = $("#collabPage");
    if (!el) return;
    el.innerHTML = state.page === "myprofile" ? pageProfile() : state.page === "admin" && window.adminDash ? window.adminDash.render() : pageProjects();
  }

  /* ---------- Modals ---------- */

  function closeModal() { C.modal = null; renderModal(); }
  function openModal(m) { C.modal = m; renderModal(); }

  function renderModal() {
    const ov = $("#overlay");
    if (!C.modal) { ov.hidden = true; ov.innerHTML = ""; return; }
    ov.innerHTML = { share: modalShare, create: modalCreate, card: modalCard, ...MODALS }[C.modal.type]();
    ov.hidden = false;
  }
  const sheetHead = (title, back) => `<div class="sheet-head">${back ? `<button class="icon-btn" data-c="modal-back" title="Back">${icon("left")}</button>` : ""}<h2>${title}</h2><span class="spacer"></span><button class="icon-btn" data-c="modal-close" aria-label="Close">${icon("x")}</button></div>`;

  const roleKey = `<div class="role-key">
    <div><b>Owner</b>: manages settings and access, runs the pipeline, reviews outputs.</div>
    <div><b>Editor</b>: edits, joins the discussion, reviews outputs, and starts runs when allowed.</div>
    <div><b>Viewer</b>: reads the paper, progress, discussion, and outputs.</div></div>`;

  function modalShare() {
    const p = C.project, manage = myRole(p) === "Owner", inv = C.inv || (C.inv = { email: "", role: "Editor", err: "", busy: false });
    const rows = p.members.map((m) => {
      const u = user(m.u), isOwner = m.role === "Owner";
      const ctl = m.pending ? `<span class="role-tag pending">Pending · ${m.role}</span>`
        : manage && !isOwner ? `<select class="select" data-c-role="${u.id}"><option ${m.role === "Editor" ? "selected" : ""}>Editor</option><option ${m.role === "Viewer" ? "selected" : ""}>Viewer</option></select>`
        : roleTag(m.role);
      return `<div class="person">
        <button data-c="card" data-u="${u.id}" data-from="share">${avatar(u, "md", true)}</button>
        <button class="who" data-c="card" data-u="${u.id}" data-from="share"><b>${esc(u.name)}${u.id === me().id ? " (you)" : ""}</b><small>${esc(u.email)}</small></button>
        ${ctl}
        ${manage && !isOwner ? `<button class="icon-btn" data-c="remove" data-u="${u.id}" title="Remove from project">${icon("x", 15)}</button>` : "<span></span>"}
      </div>`;
    }).join("");
    return `<div class="sheet narrow">
      ${sheetHead(`Share “${esc(p.name)}”`)}
      <div class="sheet-body">
        ${manage ? `<div class="field-group"><label for="invEmail">Invite by email</label>
          <div class="invite-row"><input class="field" id="invEmail" data-c-inv="email" type="email" placeholder="colleague@university.edu" value="${esc(inv.email)}"><select class="select" data-c-inv="role"><option ${inv.role === "Editor" ? "selected" : ""}>Editor</option><option ${inv.role === "Viewer" ? "selected" : ""}>Viewer</option></select>
          <button class="btn primary" data-c="invite" ${inv.busy ? "disabled" : ""}>${inv.busy ? '<span class="spin"></span>' : icon("mail", 14)} Invite</button></div>
          ${inv.err ? `<div class="hint" style="color:var(--brick)">${esc(inv.err)}</div>` : `<div class="hint">They get access to this project only. In this prototype invitations are simulated.</div>`}</div>`
          : `<div class="perm-note">${icon("lock", 14)}<span>You're ${myRole(p) === "Editor" ? "an Editor" : "a Viewer"} on this project. Only the owner, ${esc(user(p.owner).name)}, can invite or remove people. You can still copy the link.</span></div>`}
        <div class="people">${rows}</div>
        <div class="set-row" style="grid-template-columns:1fr auto;padding:14px 0">
          <div><div class="lbl">Editors can start runs</div><div class="help">${manage ? "Runs use the model and keys configured for this project." : `Set by the owner: ${p.editorsCanRun ? "on" : "off"}.`}</div></div>
          ${manage ? `<button class="toggle ${p.editorsCanRun ? "on" : ""}" data-c="toggle-run" aria-pressed="${!!p.editorsCanRun}"></button>` : ""}
        </div>
        <div class="linkbox">${icon("link", 15)}<code>${linkFor(p)}</code><button class="btn" data-c="copy">${icon("copy", 14)} Copy link</button></div>
        ${roleKey}
      </div>
      <div class="sheet-foot"><button class="btn primary" data-c="modal-close">Done</button></div>
    </div>`;
  }
  const linkFor = (p) => `https://r2c.studio/projects/${p.id}`;

  function modalCreate() {
    const d = C.draft, ok = d.name.trim() && d.file;
    return `<div class="sheet narrow">
      ${sheetHead("Create project")}
      <div class="sheet-body">
        <div class="field-group"><label for="cName">Project name</label><input class="field" id="cName" data-cf="name" placeholder="For example, Graph Learning Research" value="${esc(d.name)}"></div>
        <div class="field-group"><label>Research paper</label>
          <label class="drop ${d.file ? "has" : ""}">${icon("file", 16)}<span class="fn">${d.file ? esc(d.file) : "Upload a PDF or markdown file"}</span><input type="file" accept=".pdf,.md,.markdown" data-c-file="1"></label>
          <div class="hint">${d.file ? "" : "Or "}<button class="link" data-c="sample-paper" style="color:var(--accent)">use a sample paper</button>. Everyone you invite sees this one paper, so nobody uploads it twice.</div></div>
        <div class="field-group"><label for="cDesc">Description <span style="color:var(--faint);font-weight:400">(optional)</span></label><textarea class="field" id="cDesc" data-cf="desc" placeholder="What are you hoping to learn from this paper?">${esc(d.desc)}</textarea></div>
        <div class="field-group"><label for="cEmails">Invite collaborators <span style="color:var(--faint);font-weight:400">(optional, you can do this later)</span></label>
          <div class="invite-row"><input class="field" id="cEmails" data-cf="emails" placeholder="Emails, separated by commas" value="${esc(d.emails)}"><select class="select" data-cf="role"><option ${d.role === "Editor" ? "selected" : ""}>Editor</option><option ${d.role === "Viewer" ? "selected" : ""}>Viewer</option></select></div>
          ${d.err ? `<div class="hint" style="color:var(--brick)">${esc(d.err)}</div>` : ""}</div>
      </div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button>
        <button class="btn primary" id="cCreate" data-c="create-go" ${ok && !d.busy ? "" : "disabled style=\"opacity:.45;cursor:not-allowed\""}>${d.busy ? '<span class="spin"></span> Reading paper…' : "Create project"}</button></div>
    </div>`;
  }

  function modalCard() {
    const u = user(C.modal.u), isMe = u.id === me().id, role = C.project && roleIn(C.project, u.id);
    return `<div class="sheet narrow">
      ${sheetHead("Researcher", C.modal.from === "share")}
      <div class="sheet-body">
        <div class="pf-card" style="padding-top:14px">${avatar(u, "xl", true)}<div><h1 style="font-size:20px">${esc(u.name)}${isMe ? " (you)" : ""}</h1><div class="sub">${esc(u.role)}${u.org ? ` · ${esc(u.org)}` : ""}</div>${role ? `<div style="margin-top:6px">${roleTag(role)} <span class="thread-sub">on ${esc(C.project.name)}</span></div>` : ""}</div></div>
        <dl class="pf-facts" style="grid-template-columns:130px 1fr">
          <dt>Email</dt><dd>${esc(u.email)}</dd>
          <dt>Institution</dt><dd>${u.org ? esc(u.org) : `<span class="none">Not set</span>`}</dd>
          <dt>Interests</dt><dd>${u.areas.length ? `<span class="tags">${u.areas.map((a) => `<span class="tag">${esc(a)}</span>`).join("")}</span>` : `<span class="none">Not set</span>`}</dd>
        </dl>
        <div class="section-h" style="margin-top:12px"><h3>Projects</h3></div>
        ${projectLines(u.id, false)}
      </div>
      <div class="sheet-foot">${isMe ? `<button class="btn" data-c="go-profile">${icon("edit", 14)} Edit my profile</button>` : ""}<button class="btn primary" data-c="modal-close">Close</button></div>
    </div>`;
  }

  /* ---------- Invites ---------- */

  function userForEmail(email) {
    const e = email.toLowerCase();
    const known = Object.values(U).find((u) => u.email.toLowerCase() === e);
    if (known) return known;
    const name = e.split("@")[0].split(/[._-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ") || e;
    const id = `g${C.guest++}`;
    return (U[id] = mk(id, name, email, "Researcher", "", [], TONES[C.guest % TONES.length], false));
  }

  // Simulated: the invitee "accepts" a few seconds later.
  function simulateAccept(p, uid) {
    setTimeout(() => {
      const m = memberOf(p, uid);
      if (!m || !m.pending) return;
      m.pending = false;
      user(uid).online = true;
      addEvent(p, { who: uid, k: "join", text: "joined the project." });
      toast(`${user(uid).name} joined “${p.name}”`);
      refresh();
    }, 3500);
  }

  function inviteEmails(p, emails, role) {
    const added = [];
    emails.forEach((email) => {
      const u = userForEmail(email);
      if (memberOf(p, u.id)) return;
      p.members.push({ u: u.id, role, pending: true });
      added.push(u);
      simulateAccept(p, u.id);
    });
    if (added.length) addEvent(p, { who: me().id, k: "invite", text: `invited ${added.map((u) => u.name).join(" and ")} as ${role}.` });
    return added;
  }

  const parseEmails = (s) => s.split(/[,\s;]+/).map((x) => x.trim()).filter(Boolean);

  /* ---------- Refresh ---------- */

  function refresh() {
    if (state.page === "app" && C.project) { renderCenter(); renderPane(); }
    else if (state.page === "projects" || state.page === "myprofile") renderPage();
    if (C.modal) renderModal();
  }

  /* ---------- Click handling ---------- */

  const ACT = {
    "go-projects": () => { go("projects"); showLoading(); renderAll(); },
    "go-profile": () => { C.pfEdit = false; go("myprofile"); },
    open: (t) => openProject(t.dataset.p),
    create: () => { C.draft = { name: "", file: "", desc: "", emails: "", role: "Editor", err: "", busy: false }; openModal({ type: "create" }); setTimeout(() => $("#cName")?.focus(), 0); },
    "sample-paper": () => { C.draft.file = "deep-batch-active-learning.pdf"; if (!C.draft.name.trim()) C.draft.name = "BADGE Replication"; renderModal(); },
    "create-go": () => {
      const d = C.draft;
      const bad = parseEmails(d.emails).find((e) => !EMAIL_RE.test(e));
      if (bad) { d.err = `“${bad}” doesn't look like an email address.`; renderModal(); return; }
      d.err = ""; d.busy = true; renderModal();
      setTimeout(() => {
        const id = `p${C.seq++}`;
        const p = { id, name: d.name.trim(), paper: d.file.replace(/\.(pdf|md|markdown)$/i, "").replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase()), file: d.file, owner: me().id, desc: d.desc.trim(), kind: "none", editorsCanRun: true, members: [{ u: me().id, role: "Owner" }], updated: "Just now", activity: [], runState: { ...RUN0.none }, thread: null };
        if (d.file === "deep-batch-active-learning.pdf") p.paper = D.paper.title;
        projects.unshift(p);
        const t0 = nowMin();
        p.activity.push({ day: 0, min: t0, who: me().id, k: "create", text: "created the project." }, { day: 0, min: t0, who: me().id, k: "upload", text: "uploaded the research paper." });
        inviteEmails(p, parseEmails(d.emails), d.role);
        C.modal = null; renderModal();
        openProject(id, "paper");
        toast("Project created");
      }, 900);
    },
    share: () => { C.inv = null; openModal({ type: "share" }); },
    "modal-close": closeModal,
    "modal-back": () => openModal({ type: "share" }),
    card: (t) => openModal({ type: "card", u: t.dataset.u, from: t.dataset.from || null }),
    copy: () => { try { navigator.clipboard?.writeText(linkFor(C.project)); } catch {} toast("Project link copied"); },
    invite: () => {
      const inv = C.inv, p = C.project, email = inv.email.trim();
      if (!EMAIL_RE.test(email)) { inv.err = "Enter a valid email address."; renderModal(); $("#invEmail")?.focus(); return; }
      if (Object.values(U).some((u) => u.email.toLowerCase() === email.toLowerCase() && memberOf(p, u.id))) { inv.err = "That person is already on this project."; renderModal(); return; }
      inv.err = ""; inv.busy = true; renderModal();
      setTimeout(() => {
        inviteEmails(p, [email], inv.role);
        C.inv = { email: "", role: inv.role, err: "", busy: false };
        toast(`Invitation sent to ${email} (simulated)`);
        refresh();
      }, 600);
    },
    remove: (t) => {
      const p = C.project, u = user(t.dataset.u);
      p.members = p.members.filter((m) => m.u !== u.id);
      addEvent(p, { who: me().id, k: "remove", text: `removed ${u.name} from the project.` });
      toast(`${u.name} removed`);
      refresh();
    },
    "toggle-run": () => { C.project.editorsCanRun = !C.project.editorsCanRun; refresh(); },
    request: () => { C.req[C.project.id] = true; toast(`Request sent to ${user(C.project.owner).name} (simulated)`); renderCenter(); },
    switch: (t) => switchTo(t.dataset.u),
    "pf-edit": () => { const u = me(); C.pfEdit = true; C.pfDraft = { name: u.name, email: u.email, org: u.org, areas: [...u.areas], err: "" }; renderPage(); },
    "pf-cancel": () => { C.pfEdit = false; renderPage(); },
    "pf-area": (t) => { const a = t.dataset.v, d = C.pfDraft; d.areas = d.areas.includes(a) ? d.areas.filter((x) => x !== a) : d.areas.concat(a); renderPage(); },
    "pf-save": () => {
      const d = C.pfDraft;
      if (!d.name.trim()) { d.err = "Name can't be empty."; renderPage(); return; }
      if (!EMAIL_RE.test(d.email.trim())) { d.err = "Enter a valid email address."; renderPage(); return; }
      Object.assign(me(), { name: d.name.trim(), email: d.email.trim(), org: d.org.trim(), areas: d.areas });
      C.pfEdit = false; renderAll(); toast("Profile updated");
    },
  };

  document.addEventListener("click", (e) => {
    if (e.target === $("#overlay")) { closeModal(); return; }
    const t = e.target.closest("[data-c]");
    if (!t || t.disabled) return;
    const fn = ACT[t.dataset.c];
    if (!fn) return;
    closeMenus();
    fn(t, e);
  });

  // Typing updates drafts without re-rendering, so focus and caret stay put.
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.cf && C.draft) {
      C.draft[el.dataset.cf] = el.value;
      const b = $("#cCreate");
      if (b) { const ok = C.draft.name.trim() && C.draft.file; b.disabled = !ok; b.style.opacity = ok ? "" : ".45"; b.style.cursor = ok ? "" : "not-allowed"; }
    }
    if (el.dataset.pf && C.pfDraft) C.pfDraft[el.dataset.pf] = el.value;
    if (el.dataset.cInv === "email" && C.inv) C.inv.email = el.value;
  });
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.cf === "role" && C.draft) C.draft.role = el.value;
    if (el.dataset.cInv === "role" && C.inv) C.inv.role = el.value;
    if (el.dataset.cRole && C.project) {
      const m = memberOf(C.project, el.dataset.cRole), u = user(el.dataset.cRole);
      m.role = el.value;
      addEvent(C.project, { who: me().id, k: "role", text: `changed ${u.name}'s role to ${el.value}.` });
      toast(`${u.name} is now ${el.value === "Editor" ? "an Editor" : "a Viewer"}`);
      refresh();
    }
    if (el.dataset.cFile && C.draft && el.files?.[0]) {
      C.draft.file = el.files[0].name;
      if (!C.draft.name.trim()) C.draft.name = el.files[0].name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      renderModal();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && C.modal) closeModal();
    if (e.key === "Enter" && e.target.id === "invEmail") { e.preventDefault(); ACT.invite(); }
  });

  /* ---------- Workspace: header, discussion, locks ---------- */

  function headerHtml() {
    const p = C.project, role = myRole(p), st = statusOf(p), bi = window.branches?.headInfo();
    const members = p.members.filter((m) => !m.pending);
    const shown = members.slice(0, 4), extra = members.length - shown.length;
    return `<button class="icon-btn" data-action="toggleSide" title="Toggle sidebar">${icon("sidebar")}</button>
      <button class="icon-btn" data-c="go-projects" title="All projects">${icon("left")}</button>
      <div class="proj-head"><div class="thread-title"><span class="t">${bi ? bi.title : esc(p.name)}</span>${roleTag(role)}${bi?.badge || ""}</div>
        <div class="thread-sub">${bi?.sub || `${esc(p.paper)} · Owner: ${esc(user(p.owner).name)}`}</div></div>
      <span class="spacer"></span>
      <span class="avstack">${shown.map((m) => `<button data-c="card" data-u="${m.u}" title="${esc(user(m.u).name)} · ${m.role}">${avatar(user(m.u), "sm", true)}</button>`).join("")}${extra > 0 ? `<button class="more" data-c="share" title="Everyone with access">+${extra}</button>` : ""}</span>
      <button class="btn share" data-c="share">${icon("users", 14)} Share</button>
      <span class="pill ${st.cls}">${esc(st.text)}</span>`;
  }

  function msgHtml(m) {
    if (!C.project) return null;
    if (m.kind === "user") {
      const u = user(m.by || me().id), mine = u.id === me().id;
      const work = m.mode === "work" ? `<div class="msg-who" style="color:var(--accent)">${icon("bolt", 12)} Work mode</div>` : "";
      return `<div class="msg user ${mine ? "mine" : "theirs"}"><div class="cmsg-head">${avatar(u, "sm")}<b>${esc(u.name)}${mine ? " (you)" : ""}</b>${roleTag(roleIn(C.project, u.id))}${m.ts ? `<time>${esc(m.ts)}</time>` : ""}</div>${work}${esc(m.text)}</div>`;
    }
    if (m.kind === "assistant" && m.ts) return `<div class="msg assistant"><div class="msg-who">R2C<span class="msg-ts">${esc(m.ts)}</span></div>${m.html}</div>`;
    return null;
  }

  function composerLock() {
    if (!C.project || can("chat")) return null;
    const asked = C.req[C.project.id];
    return `<div class="composer-wrap"><div class="lock-note">${icon("lock", 16)}<div class="grow"><b>View-only access.</b> You can read the paper, progress, discussion, and outputs. Ask ${esc(user(C.project.owner).name)} for Editor access to join the discussion.</div>
      <button class="btn" data-c="request" ${asked ? "disabled" : ""}>${asked ? "Requested" : "Request access"}</button></div></div>`;
  }

  /* ---------- Pane: tabs, run attribution ---------- */

  function startedByHtml() {
    const ri = C.project?.runInfo;
    if (!ri) return "";
    return `<span class="started-by">${avatar(user(ri.by), "sm")}Started by ${esc(ri.by === me().id ? "you" : first(user(ri.by)))} · ${esc(ri.at)}</span>`;
  }

  function tabPaper() {
    const p = C.project, isD = p.paper === D.paper.title;
    const up = p.activity.find((e) => e.k === "upload");
    const ready = tabReady("method");
    const ri = p.runInfo;
    return `<article class="paper-card">
      <div class="pane-eyebrow" style="margin-bottom:6px">Research paper</div>
      <h2>${esc(p.paper)}</h2>
      <div class="authors">${isD ? esc(D.paper.authors) : "Authors appear once R2C has read the paper."}</div>
      <p class="abs">${isD ? esc(D.paper.abstract) : "The abstract and paper map appear after the first pipeline stage finishes."}</p>
      <dl class="kv">
        <dt>File</dt><dd><code>${esc(p.file)}</code></dd>
        <dt>Uploaded by</dt><dd>${up ? `${avatar(user(up.who), "sm")}${esc(user(up.who).name)}<span class="thread-sub">${esc(dayLabel(up.day))}, ${fmt(up.min)}</span>` : "—"}</dd>
        <dt>Project owner</dt><dd>${avatar(user(p.owner), "sm", true)}${esc(user(p.owner).name)}</dd>
        <dt>Latest run</dt><dd>${ri ? `${avatar(user(ri.by), "sm")}Started by ${esc(user(ri.by).name)}<span class="thread-sub">${esc(ri.at)}</span>` : `<span class="thread-sub">No run yet</span>`}</dd>
        ${p.desc ? `<dt>Description</dt><dd style="display:block">${esc(p.desc)}</dd>` : ""}
      </dl>
      <div class="section-h"><h3>Generated paper analysis</h3><span class="sub">${ready ? "same for everyone on the project" : "after the method stage"}</span></div>
      <div class="rows">
        ${ready ? `<div class="row clickable" data-goto-tab="method"><span class="pill verified">ready</span><div><div class="t">Method explained</div><div class="d">METHOD.md, section by section.</div></div><span class="act">Read</span></div>
        <div class="row clickable" data-goto-tab="report"><span class="pill ${tabReady("report") ? "verified" : "idle"}">${tabReady("report") ? "ready" : "pending"}</span><div><div class="t">Report</div><div class="d">What was built and what was verified.</div></div><span class="act">${tabReady("report") ? "Read" : ""}</span></div>`
        : `<div class="row"><span class="pill idle">pending</span><div><div class="t">Not available yet</div><div class="d">${runOf(p).status === "none" ? "Start a run to generate the analysis." : "It arrives as the pipeline progresses."}</div></div><span></span></div>`}
      </div></article>`;
  }

  function tabActivity() {
    const p = C.project;
    const days = [...new Set(p.activity.map((e) => e.day))].sort((a, b) => a - b);
    if (!days.length) return `<div class="locked-note"><div class="big">No activity yet</div>Uploads, runs, and comments will be listed here.</div>`;
    return days.map((d) => {
      const items = p.activity.filter((e) => e.day === d).sort((a, b) => a.min - b.min);
      return `<div class="act-day">${dayLabel(d)}</div><ul class="act-list">${items.map((e) => {
        const [g, tone] = KIND[e.k] || ["info", ""];
        const who = e.who ? `<b>${esc(first(user(e.who)))}</b> ` : "";
        return `<li class="act-item ${tone}"><time>${fmt(e.min)}</time><span class="g">${icon(g, 15)}</span><span>${who}${esc(e.text)}${e.quote ? `<span class="q">“${esc(e.quote)}”</span>` : ""}</span>${e.tab ? `<button class="link" data-goto-tab="${e.tab}">${esc(e.link)}</button>` : e.conv ? `<button class="link" data-c="open-conv" data-id="${e.conv}">${esc(e.link)}</button>` : "<span></span>"}</li>`;
      }).join("")}</ul>`;
    }).join("");
  }

  // Panel for a project that has no run yet: only Paper and Activity apply.
  function renderEmptyPane() {
    const p = C.project;
    if (!["paper", "history", "activity"].includes(state.tab)) state.tab = "paper";
    const tabs = [["paper", "Paper"], ...(window.continuation ? [["history", "History", window.continuation.count()]] : []), ["activity", "Activity", p.activity.length]]
      .map(([id, name, n]) => `<button class="tab ${state.tab === id ? "on" : ""}" data-tab="${id}">${name}${n ? `<span class="n">${n}</span>` : ""}</button>`).join("");
    $("#runpane").innerHTML = `
      <div class="pane-rail"><button class="icon-btn" data-action="togglePane" title="Expand run panel">${icon("panel")}</button><span class="vlabel">No run yet</span></div>
      <div class="pane-head">
        <div class="pane-row"><span class="pane-eyebrow">Run</span><span class="spacer"></span><button class="icon-btn" data-action="togglePane" title="Collapse">${icon("panel")}</button></div>
        <div class="pane-row" style="margin-top:4px"><span class="pane-title">${esc(p.paper)}</span><span class="pill idle">not run</span></div>
        <div class="strip-caption" style="margin-top:12px"><span>${can("run") ? "Switch the composer to Work mode to run the full pipeline." : esc(runLockMsg())}</span></div>
      </div>
      <div class="tabs">${tabs}</div><div class="pane-body" id="paneBody"></div>`;
    renderTab();
  }

  /* ---------- Hooks called from app.js ---------- */

  function stampNow() {
    if (!C.project) return null;
    return { by: me().id, ts: fmt(nextMin(C.project)) };
  }

  window.collabCore = { go, projects, proj, accessible, memberOf, dayLabel, save, openProject, C, ACT, MODALS, KIND, user, me, can, myRole, roleIn, addEvent, nextMin, fmt, hm, avatar, roleTag, first, sheetHead, openModal, closeModal, renderModal, runOf };

  window.collab = {
    inProject: () => !!C.project,
    tabs: { paper: tabPaper, activity: tabActivity },
    activityCount: () => (C.project ? C.project.activity.length : 0),
    paperTitle: () => C.project?.paper,
    headerHtml: () => (C.project ? headerHtml() : null),
    msgHtml,
    composerLock,
    startedByHtml,
    renderEmptyPane,
    stamp: stampNow,
    runLocked: () => !!C.project && !can("run"),
    runLockMsg,
    byInline: () => { const ri = C.project?.runInfo; return ri ? ` · started by ${ri.by === me().id ? "you" : first(user(ri.by))}` : ""; },
    renderPage,
    isCollabPage: () => state.page === "projects" || state.page === "myprofile" || (state.page === "admin" && !!window.adminDash),
    backPage: () => (C.project && myRole() ? "app" : "projects"),
    railBtn: () => `<button class="rail-btn ${state.page === "projects" || state.page === "myprofile" ? "active" : ""}" data-c="go-projects" aria-label="Projects">${icon("projects", 18)}<span class="tip">Projects</span></button>${me().admin && window.adminDash ? `<button class="rail-btn ${state.page === "admin" ? "active" : ""}" data-c="go-admin" aria-label="Admin Dashboard">${icon("chart", 18)}<span class="tip">Admin Dashboard</span></button>` : ""}`,
    renderProfileBtn: () => { const b = $("#profileBtn"); if (b) b.innerHTML = `<span class="avatar ${me().tone || ""}">${esc(initials(me().name))}</span>`; },

    profileMenuHtml: () => {
      const u = me();
      return `<div class="menu-profile">${avatar(u, "md")}<div><div class="n">${esc(u.name)}</div><div class="e">${esc(u.email)}</div></div></div>
        <div class="menu-hr"></div>
        <button class="menu-item" data-c="go-profile">${icon("user", 15)}<span>My Profile</span></button>
        <button class="menu-item" data-c="go-projects">${icon("projects", 15)}<span>My Projects</span></button>
        ${u.admin && window.adminDash ? `<button class="menu-item" data-c="go-admin">${icon("chart", 15)}<span>Admin Dashboard</span><span class="right">Admin</span></button>` : ""}
        <button class="menu-item" data-action="settings">${icon("settings", 15)}<span>Settings</span><span class="right">⌘,</span></button>
        <div class="menu-hr"></div>
        <div class="menu-h">Switch researcher (prototype)</div>
        ${DEMO_USERS.map((id) => `<button class="menu-item" data-c="switch" data-u="${id}">${avatar(U[id], "sm")}<span>${esc(U[id].name)}<span class="sub">${esc(U[id].role)}</span></span>${id === u.id ? `<span class="right">${icon("check", 14)}</span>` : ""}</button>`).join("")}`;
    },

    // Blocks run actions for roles that can't start runs.
    blockedAction: (a) => {
      if (!["replay", "resumeSwitch", "resumeLater"].includes(a)) return false;
      if (!C.project || can("run")) return false;
      toast(runLockMsg());
      return true;
    },

    onScenario: (id) => {
      if (id === "firstRun") { if (C.project) save(); C.project = null; return; }
      if (!C.project || !myRole()) C.project = accessible()[0] || null;
    },
    afterScenario: (id) => {
      const p = C.project;
      if (!p) return;
      stamp(state.thread, p.owner);
      if (id === "completed" && p.id === "p1") state.thread.push(...collabMessages());
      if (!p.runInfo && id !== "firstRun") p.runInfo = { by: p.owner, at: "Today, 10:30 AM", model: D.model };
    },
    onRunStart: (fromChat, startAt) => {
      const p = C.project;
      if (!p) return;
      stamp(state.thread, me().id);
      if (C.silent) return;
      if (startAt === 0) {
        const min = addEvent(p, { who: me().id, k: "run", text: "started an R2C run.", tab: "timeline", link: "Progress" });
        p.runInfo = { by: me().id, at: `Today, ${fmt(min)}`, model: state.model };
        if (p.id !== "p1") toast("Prototype: this run replays the sample results");
      } else {
        addEvent(p, { who: me().id, k: "run", text: "resumed the run.", tab: "timeline", link: "Progress" });
      }
    },
    onRunDone: () => {
      const p = C.project;
      if (!p) return;
      addEvent(p, { who: null, k: "done", text: "Pipeline completed. Verified at demo scale.", tab: "overview", link: "Results" });
      addEvent(p, { who: null, k: "output", text: "New outputs available: code package, notebook, and report.", tab: "code", link: "Browse" });
    },
    onComment: (text) => {
      const p = C.project;
      if (!p) return;
      addEvent(p, { who: me().id, k: "comment", text: "commented in the discussion.", quote: text.length > 90 ? text.slice(0, 90) + "…" : text });
    },

    boot: () => {
      openProject("p1");
      state.page = "projects";
      showLoading();
      renderAll();
    },
  };
})();
