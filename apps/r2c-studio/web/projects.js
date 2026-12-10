/* R2C Studio: projects, members, activity, and sign-in.
 *
 * Loaded after app.js. A project owns papers, runs and conversations; the
 * rest of the app shows only the project in state.projectId. The server
 * enforces access; this file only presents it.
 */

const ROLE_NAMES = { owner: "Owner", editor: "Editor", viewer: "Viewer" };
const ACTIVITY = {
  project_created: "created the project",
  member_added: "added",
  member_removed: "removed",
  paper_added: "added the paper",
  run_queued: "started a run on",
  run_stopped: "stopped the run on",
  run_resumed: "resumed the run on",
  notebook_run: "ran the notebook for",
  chat_started: "started a conversation",
  chat_message: "sent a message",
  chat_shared: "shared a conversation",
  chat_unshared: "stopped sharing a conversation",
  settings_changed: "changed",
  signed_in: "signed in with",
};

Object.assign(state, { projectId: null, projects: [], me: null, mode: "local", projView: null, activity: [] });
try { state.projectId = localStorage.getItem("r2c-project"); } catch {}

const currentProject = () => state.projects.find((p) => p.id === state.projectId) || null;
const canEdit = () => ["owner", "editor"].includes(currentProject()?.role);

function setProject(id) {
  state.projectId = id;
  try { localStorage.setItem("r2c-project", id); } catch {}
  Object.assign(state, { selected: [], chatId: null, chat: null, focusRunId: null, run: null, compareIds: [] });
}

/* Called by refreshState with each /api/state response. */
function applyProjects(s) {
  Object.assign(state, { me: s.me, mode: s.mode, projects: s.projects || [] });
  if (!currentProject() && state.projects.length) setProject(state.projects[0].id);
}

const stateUrl = () => "/api/state" + (state.projectId ? `?project=${encodeURIComponent(state.projectId)}` : "");

/* ---------- Projects page ---------- */

async function openProjects(id) {
  state.page = "projects";
  state.projView = id || state.projectId || state.projects[0]?.id || "new";
  await loadActivity();
  renderAll();
}

async function loadActivity() {
  const id = state.projView;
  state.activity = id && id !== "new" ? (await api.get(`/api/projects/${id}/activity`)).events || [] : [];
}

function renderProjects() {
  const mine = state.projects.filter((p) => p.role === "owner" || p.created_by === state.me?.id);
  const shared = state.projects.filter((p) => !mine.includes(p));
  const item = (p) => `<button class="${state.projView === p.id ? "on" : ""}" data-proj-view="${p.id}">
      <span class="pj-name">${esc(p.name)}</span><span class="pj-sub">${p.papers.length} paper${p.papers.length === 1 ? "" : "s"} · ${p.members.length} member${p.members.length === 1 ? "" : "s"}</span></button>`;
  const v = state.projects.find((p) => p.id === state.projView);
  $("#projectsPage").innerHTML = `
    <nav class="set-nav pj-nav">
      <button class="back" data-action="closeProjects">${icon("chev", 14)} Back to workspace</button>
      <h2>Projects</h2>
      <button class="${state.projView === "new" ? "on" : ""}" data-proj-view="new">${icon("plus", 14)} New project</button>
      <div class="pj-group">My projects</div>
      ${mine.map(item).join("") || `<p class="pj-empty">None yet.</p>`}
      <div class="pj-group">Shared with me</div>
      ${shared.map(item).join("") || `<p class="pj-empty">Projects you are invited to show up here.</p>`}
    </nav>
    <div class="set-main"><div class="set-main-inner">${v ? projectDetail(v) : newProjectForm()}</div></div>`;
}

function newProjectForm() {
  return `<h1>New project</h1>
    <p class="intro">A project holds the papers you study together, their runs, and the conversations about them.</p>
    <form class="pj-form" data-form="createProject">
      <label>Name<input class="field" name="name" maxlength="200" required placeholder="Active learning methods"></label>
      <label>What is it for? (optional)<textarea class="field" name="description" rows="3" maxlength="2000"></textarea></label>
      <div><button class="btn primary" type="submit">Create project</button></div>
    </form>`;
}

function projectDetail(p) {
  const owner = p.role === "owner";
  const members = p.members.map((m) => `<div class="pj-row">
      <span class="avatar sm">${esc(initials(m.user.name || m.user.email))}</span>
      <span class="pj-who"><span>${esc(m.user.name || m.user.email)}</span>${m.user.name ? `<span class="pj-sub">${esc(m.user.email)}</span>` : ""}</span>
      <span class="pj-role">${ROLE_NAMES[m.role]}</span>
      ${owner && m.user.id !== state.me?.id ? `<button class="btn ghost sm" data-remove-member="${m.user.id}">Remove</button>` : ""}
    </div>`).join("");
  const invite = owner && state.mode === "hosted" ? `<form class="pj-invite" data-form="addMember">
      <input class="field" name="email" type="email" required placeholder="name@university.edu">
      <select class="field" name="role"><option value="editor">Editor</option><option value="viewer">Viewer</option><option value="owner">Owner</option></select>
      <button class="btn" type="submit">Invite</button>
    </form><p class="pj-note">They get access the next time they sign in with that email.</p>`
    : state.mode === "local" ? `<p class="pj-note">Inviting people works on the hosted app, where everyone signs in.</p>` : "";
  return `<h1>${esc(p.name)}</h1>
    <p class="intro">${esc(p.description || "No description.")}</p>
    <div class="pj-actions">
      <button class="btn primary" data-open-project="${p.id}">${p.id === state.projectId ? "Back to this project" : "Open project"}</button>
      <span class="pj-sub">Your role: ${ROLE_NAMES[p.role] || "Admin"}</span>
    </div>
    <h3 class="pj-h">Members</h3>${members}${invite}
    <h3 class="pj-h">Activity</h3>${activityHtml()}`;
}

function activityHtml() {
  if (!state.activity.length) return `<p class="pj-note">Nothing yet.</p>`;
  return `<div class="pj-activity">${state.activity.slice(0, 50).map((e) => {
    const who = e.by ? esc(e.by.name || e.by.email) : "Someone";
    const target = ["chat_started", "chat_message", "chat_shared", "chat_unshared", "project_created"].includes(e.action) ? "" : ` <b>${esc(paperBySlug(e.target)?.title || e.target)}</b>`;
    return `<div class="pj-evt"><span>${who} ${ACTIVITY[e.action] || e.action}${target}</span><span class="pj-sub">${ago(e.at)}</span></div>`;
  }).join("")}</div>`;
}

/* ---------- Sign-in ---------- */

function renderSignIn(providers, reason) {
  const why = { failed: "Sign-in did not finish. Try again.", unverified: "That account has no verified email.", domain: "That email domain is not allowed on this server." }[reason];
  document.body.innerHTML = `<main class="signin">
    <div class="signin-card">
      <div class="brand"><span class="brand-mark" aria-hidden="true"></span><span class="brand-name">R2C</span><span class="brand-sub">Studio</span></div>
      <h1>Sign in</h1>
      <p>Turn research papers into explained, tested code, together with your team.</p>
      ${why ? `<p class="signin-err">${why}</p>` : ""}
      ${providers.map((p) => `<a class="btn signin-btn" href="/auth/login/${encodeURIComponent(p.id)}">Continue with ${esc(p.label)}</a>`).join("")}
    </div></main>`;
}

/* Returns true when the app may start, false when the sign-in screen is shown. */
async function ensureSignedIn() {
  const r = await fetch("/api/me");
  if (r.ok) return true;
  const { providers } = await (await fetch("/api/auth/providers")).json();
  renderSignIn(providers, new URLSearchParams(location.search).get("signin"));
  return false;
}

async function signOut() {
  await api.post("/api/auth/logout");
  location.href = "/";
}

/* ---------- Events ---------- */

document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-proj-view], [data-open-project], [data-remove-member], [data-action='closeProjects'], [data-action='projects'], [data-action='signOut']");
  if (!t) return;
  e.stopImmediatePropagation();
  const d = t.dataset;
  if (d.action === "projects") return openProjects();
  if (d.action === "signOut") return signOut();
  if (d.action === "closeProjects") { state.page = "app"; return renderAll(); }
  if (d.projView) { state.projView = d.projView; await loadActivity(); return renderProjects(); }
  if (d.openProject) {
    if (d.openProject !== state.projectId) setProject(d.openProject);
    state.page = "app"; state.view = "papers";
    await refreshState();
    return renderAll();
  }
  if (d.removeMember) {
    const r = await api.del(`/api/projects/${state.projView}/members/${d.removeMember}`);
    if (!r.ok) toast(r.error);
    await refreshState(); await loadActivity(); return renderProjects();
  }
}, true);

document.addEventListener("submit", async (e) => {
  const f = e.target.closest("[data-form]");
  if (!f) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  if (f.dataset.form === "createProject") {
    const r = await api.post("/api/projects", data);
    if (!r.ok) return toast(r.error);
    setProject(r.project.id);
    await refreshState();
    state.projView = r.project.id;
    await loadActivity();
    toast(`Created ${r.project.name}. Add papers to get started.`);
    return renderAll();
  }
  if (f.dataset.form === "addMember") {
    const r = await api.post(`/api/projects/${state.projView}/members`, data);
    if (!r.ok) return toast(r.error);
    toast(`Invited ${data.email}.`);
    await refreshState(); await loadActivity(); return renderProjects();
  }
});
