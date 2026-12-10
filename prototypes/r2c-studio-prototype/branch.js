/* Branching conversations (frontend prototype).
 *
 * A project owns a list of conversations. "Main Conversation" is the original
 * thread; a branch is a copy of the thread up to a chosen message plus its own
 * later messages. Branches never write back to their parent, and creating one
 * never starts a run. Pipeline runs and outputs stay at project level; this
 * prototype does not isolate generated code per branch.
 *
 * Everything is in memory and simulated: replies in a branch are scripted.
 * Loads after collab.js and hooks in through window.collab / window.branches.
 */
(() => {
  const K = window.collabCore;
  if (!K) return;
  const { C, ACT, MODALS, user, me, can, roleIn, avatar, first, sheetHead, openModal, closeModal, fmt, hm } = K;

  Object.assign(ICON_PATHS, {
    branch: '<circle cx="6" cy="4.5" r="1.8"/><circle cx="6" cy="15.5" r="1.8"/><circle cx="14" cy="8" r="1.8"/><path d="M6 6.3v7.4M14 9.8c0 3-8 1.4-8 3.6"/>',
    dots: '<circle cx="4.5" cy="10" r="1.1"/><circle cx="10" cy="10" r="1.1"/><circle cx="15.5" cy="10" r="1.1"/>',
    archive: '<rect x="2.5" y="3.5" width="15" height="4" rx="1"/><path d="M4 7.5v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8M8 11h4"/>',
    search: '<circle cx="9" cy="9" r="5"/><path d="M13 13l4 4"/>',
    compare: '<rect x="2.5" y="4" width="6" height="12" rx="1.5"/><rect x="11.5" y="4" width="6" height="12" rx="1.5"/>',
  });
  K.KIND.branch = ["branch", ""];
  K.KIND.rename = ["edit", ""];
  K.KIND.archive = ["archive", ""];

  /* ---------- Data helpers ---------- */

  let seq = 1;
  const nid = (pre) => `${pre}${seq++}`;
  const P = () => C.project;
  const conv = (p, id) => p.convs.find((c) => c.id === id);
  const mainOf = (p) => p.convs.find((c) => c.main);
  const active = (p) => conv(p, p.activeConv) || mainOf(p);
  const kids = (p, id) => p.convs.filter((c) => c.parentId === id);
  const ids = (c) => c.messages.forEach((m) => { if (!m.id) { m.id = nid("m"); m.convId = c.id; } });
  const ancestry = (p, c) => { const out = []; for (let x = c; x; x = x.parentId && conv(p, x.parentId)) out.unshift(x); return out; };
  const subtree = (p, id) => [conv(p, id), ...kids(p, id).flatMap((k) => subtree(p, k.id))];
  const eligible = (m) => m.kind === "user" || m.kind === "assistant";
  const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

  function plain(m) {
    if (m.text) return m.text;
    const d = document.createElement("div");
    d.innerHTML = typeof m.html === "function" ? m.html() : m.html || "";
    return d.textContent.trim().replace(/\s+/g, " ");
  }
  const when = (t) => (t.day === 0 ? fmt(t.min) : t.day === 1 ? "Yesterday" : `${t.day}d ago`);
  const whenFull = (t) => (t.day === 0 ? `Today, ${fmt(t.min)}` : t.day === 1 ? `Yesterday, ${fmt(t.min)}` : `${t.day} days ago`);

  // Only the owner, or an editor on a branch they made, can change a branch.
  const canManage = (c) => !c.main && (K.myRole() === "Owner" || (K.myRole() === "Editor" && c.createdBy === me().id));
  const touch = (c) => { c.updated = { day: 0, min: K.nextMin(P()) }; };

  function redraw() {
    if (state.page !== "app") { state.page = "app"; renderAll(); return; }
    renderCenter(); renderSidebar();
  }

  /* ---------- Seed conversations (sample research discussion) ---------- */

  function clone(msgs, toConvId) {
    const out = msgs.map((m) => ({ ...m, id: nid("m"), convId: toConvId, inherited: true, fromId: m.id, branchEnd: false }));
    if (out.length) out[out.length - 1].branchEnd = true;
    return out;
  }
  function mkConv(p, o) {
    const c = { projectId: p.id, parentId: null, branchMsgId: null, branchPreview: "", archived: false, summary: null, ...o };
    p.convs.push(c);
    return c;
  }
  function seed(p, main) {
    const at = (day, t) => ({ day, min: hm(t) });
    const shortAns = main.messages.find((m) => m.kind === "assistant" && /Short answer/.test(m.html || ""));
    const epochsAns = main.messages.find((m) => m.kind === "assistant" && m.ts === "11:00 AM");
    if (!shortAns || !epochsAns) return;

    const mo = mkConv(p, {
      id: nid("c"), title: "Memory Optimization", parentId: main.id, branchMsgId: shortAns.id, branchPreview: trunc(plain(shortAns), 70),
      createdBy: "alex", created: at(0, "11:40 AM"), updated: at(0, "11:52 AM"),
      summary: { focus: "Reduce memory use in the selection step.", approach: "Compute gradient embeddings in chunks instead of holding all of them at once.", outcome: "Chunking agreed as the first thing to try; half precision parked." },
    });
    mo.messages = clone(main.messages.slice(0, main.messages.indexOf(shortAns) + 1), mo.id).concat([
      { kind: "user", by: "alex", ts: "11:40 AM", text: "Priya's label set is much larger than the paper's. Before we try BADGE on it, can we cut memory in the selection step?" },
      { kind: "assistant", ts: "11:41 AM", html: "<p>In BADGE, each unlabeled example is represented by a gradient embedding of the last layer, so its size grows with the hidden width times the number of classes. With a large label set, holding the whole embedding matrix at once is the main memory cost.</p><p>Two options worth discussing, neither tried in this run:</p><ul><li>Compute embeddings in chunks and keep only what k-means++ seeding needs: each example's distance to the nearest chosen center.</li><li>Store embeddings in half precision for the distance step.</li></ul><p>Either one changes the code, so it would need a new run to confirm it still selects the same batches.</p>" },
      { kind: "user", by: "priya", ts: "11:46 AM", text: "Chunking sounds right. Our label set has about a thousand classes, so I'd start there. Half precision worries me for distance ties." },
      { kind: "user", by: "alex", ts: "11:52 AM", text: "Agreed. Let's park half precision and write down what we'd need to verify for chunking." },
    ]);
    mo.messages.forEach((m) => { m.id = m.id || nid("m"); m.convId = mo.id; });

    const cd = mkConv(p, {
      id: nid("c"), title: "Chunked distance computation", parentId: mo.id, branchMsgId: mo.messages[mo.messages.findIndex((m) => m.ts === "11:41 AM")].id,
      branchPreview: "In BADGE, each unlabeled example is represented by a gradient embedding…",
      createdBy: "priya", created: at(0, "12:05 PM"), updated: at(0, "12:08 PM"),
      summary: { focus: "How a chunked distance update would work.", approach: "Keep a running minimum distance per example.", outcome: "Open question: confirm selections match the unchunked version." },
    });
    cd.messages = clone(mo.messages.slice(0, mo.messages.findIndex((m) => m.ts === "11:41 AM") + 1), cd.id).concat([
      { kind: "user", by: "priya", ts: "12:05 PM", text: "What would a chunked version need to keep between chunks?" },
      { kind: "assistant", ts: "12:06 PM", html: "<p>Only the running minimum distance from each example to the centers chosen so far, plus the chosen centers. After each new center is picked, update every example's minimum one chunk at a time. Memory then grows with the number of examples, not with the size of their embeddings.</p><p>This is a design sketch, not tested code. Whether it selects the same batches as the original is something a new run would have to show.</p>" },
    ]);
    cd.messages.forEach((m) => { m.id = m.id || nid("m"); m.convId = cd.id; });

    const rd = mkConv(p, {
      id: nid("c"), title: "Reproduction Debugging", parentId: main.id, branchMsgId: epochsAns.id, branchPreview: trunc(plain(epochsAns), 70),
      createdBy: "alex", created: at(0, "11:48 AM"), updated: at(0, "11:58 AM"),
      summary: { focus: "Why the demo result differs from the paper's numbers.", approach: "Review training epochs, labeled-set size, and preprocessing.", outcome: "Candidate causes listed; no new run yet." },
    });
    rd.messages = clone(main.messages.slice(0, main.messages.indexOf(epochsAns) + 1), rd.id).concat([
      { kind: "user", by: "alex", ts: "11:48 AM", text: "Picking up Priya's point. Our demo result is nowhere near the paper's headline numbers. What should I check first?" },
      { kind: "assistant", ts: "11:49 AM", html: `<p>This run is a demo-scale check (it reached ${demoAccuracy} test accuracy), and the paper's full benchmark was not reproduced, so a gap is expected.</p><p>If you want to narrow it down, three settings are worth comparing, in this order: the training epochs (raised from 8 to 50), the number of labeled examples per round, and how the images were preprocessed. Each is a change for a new run, not something this branch can test.</p>` },
      { kind: "user", by: "alex", ts: "11:58 AM", text: "I'll start with the labeled-set size. Noting that here so we remember why." },
    ]);
    rd.messages.forEach((m) => { m.id = m.id || nid("m"); m.convId = rd.id; });

    const evs = [
      [mo, "alex", "11:40 AM", main], [rd, "alex", "11:48 AM", main], [cd, "priya", "12:05 PM", mo],
    ];
    evs.forEach(([c, who, t, par]) => p.activity.push({ day: 0, min: hm(t), who, k: "branch", text: `created the branch “${c.title}” from ${par.title}.`, conv: c.id, link: "Open" }));
    p.updated = "Today, 12:08 PM";
  }

  function ensure(p) {
    if (p.convs) return;
    const last = p.activity[p.activity.length - 1];
    const main = {
      id: `${p.id}-main`, projectId: p.id, title: "Main Conversation", parentId: null, branchMsgId: null, branchPreview: "",
      messages: state.thread, createdBy: p.owner, created: { day: p.activity[0]?.day ?? 0, min: p.activity[0]?.min ?? 0 },
      updated: p.id === "p1" ? { day: 0, min: hm("11:12 AM") } : { day: last?.day ?? 0, min: last?.min ?? 0 },
      main: true, archived: false, summary: null,
    };
    p.convs = [main];
    p.activeConv = main.id;
    ids(main);
    if (p.id === "p1") seed(p, main);
  }

  /* ---------- Sidebar ---------- */

  function rowHtml(c, depth, flat) {
    const p = P(), on = c.id === p.activeConv, par = c.parentId && conv(p, c.parentId);
    const sub = flat && par ? `from ${esc(par.title)} · ${esc(when(c.updated))}` : esc(when(c.updated));
    return `<div class="conv ${depth ? "child" : ""} ${on ? "active" : ""}" style="--d:${depth}">
      <button class="side-item ${on ? "active" : ""}" data-c="open-conv" data-id="${c.id}" ${on ? 'aria-current="true"' : ""}>
        ${icon(c.main ? "chat" : "branch", 15)}<span style="min-width:0"><span class="name" style="display:block">${esc(c.title)}</span><span class="sub">${sub}</span></span>
      </button>
      ${canManage(c) ? `<button class="conv-more" data-c="conv-menu" data-id="${c.id}" title="Branch options" aria-label="Branch options">${icon("dots", 15)}</button>` : ""}
    </div>`;
  }
  function treeRows(p, c, depth) {
    return rowHtml(c, depth, false) + kids(p, c.id).filter((k) => !k.archived).map((k) => treeRows(p, k, depth + 1)).join("");
  }
  function listHtml() {
    const p = P(), q = (C.q || "").trim().toLowerCase();
    if (q) {
      const hits = p.convs.filter((c) => !c.archived && c.title.toLowerCase().includes(q));
      return hits.length ? hits.map((c) => rowHtml(c, 0, true)).join("") : `<p class="menu-foot" style="padding:6px 8px">No branches match “${esc(C.q)}”.</p>`;
    }
    return treeRows(p, mainOf(p), 0);
  }
  function archivedHtml(p) {
    const tops = p.convs.filter((c) => c.archived && !(c.parentId && conv(p, c.parentId)?.archived));
    if (!tops.length) return "";
    return `<div class="side-section"><div class="side-head"><span class="side-title">Archived (${tops.length})</span></div>
      ${tops.map((c) => `<div class="conv"><div class="side-item" style="opacity:.7">${icon("archive", 15)}<span class="name">${esc(c.title)}</span></div>${canManage(c) ? `<button class="btn ghost" style="padding:3px 7px;font-size:12px" data-c="conv-restore" data-id="${c.id}">Restore</button>` : ""}</div>`).join("")}</div>`;
  }

  function sidebarHtml() {
    const p = P(), n = p.convs.length - 1, canB = can("chat");
    return `
    <button class="side-new" data-c="new-branch" ${canB ? "" : 'disabled style="opacity:.5;cursor:not-allowed" title="Viewers can read branches but not create them"'}>${icon("branch", 15)} New branch</button>
    <div class="side-section">
      <div class="side-head"><span class="side-title">${esc(p.name)}</span><span class="meta" style="font-size:11.5px;color:var(--faint)">${n} ${n === 1 ? "branch" : "branches"}</span></div>
      ${n > 0 ? `<div class="cfind">${icon("search", 14)}<input class="field" id="convFind" placeholder="Find branches" value="${esc(C.q || "")}" autocomplete="off"></div>` : ""}
      <div id="convList">${listHtml()}</div>
      ${n === 0 ? `<p class="menu-foot" style="padding:8px">Hover over a message and choose <b>Branch</b> to explore an idea without changing this conversation.</p>` : ""}
    </div>
    <div class="side-section">
      <div class="side-head"><span class="side-title">Project</span></div>
      <button class="side-item" data-goto-tab="paper">${icon("file", 15)}<span class="name">Paper &amp; Outputs</span></button>
      ${window.continuation?.sideHtml() || ""}
      <button class="side-item" data-goto-tab="activity">${icon("history", 15)}<span class="name">Activity</span></button>
      <button class="side-item" data-c="compare" ${p.convs.filter((c) => !c.archived).length < 2 ? 'disabled style="opacity:.5;cursor:not-allowed"' : ""}>${icon("compare", 15)}<span class="name">Compare branches</span></button>
    </div>
    ${archivedHtml(p)}`;
  }

  /* ---------- Header, trail, message actions ---------- */

  function headInfo() {
    const p = P();
    if (!p?.convs) return null;
    const c = active(p);
    if (c.main) return { title: `${esc(p.name)} / Main Conversation`, sub: null, badge: "" };
    const par = conv(p, c.parentId);
    return {
      title: `${esc(p.name)} / ${esc(c.title)}`, badge: `<span class="role-tag branch">Branch</span>`,
      sub: `Branched from ${esc(par.title)} · <button class="lnk" data-c="open-conv" data-id="${par.id}">View Original Conversation</button>`,
    };
  }

  function trailHtml() {
    const p = P();
    if (!p?.convs) return "";
    const c = active(p);
    if (c.main) return "";
    const crumbs = ancestry(p, c).map((x) => (x.id === c.id ? `<b>${esc(x.title)}</b>` : `<button data-c="open-conv" data-id="${x.id}">${esc(x.title)}</button>`)).join(`<span class="sep">→</span>`);
    return `<div class="trail"><nav aria-label="Conversation path">${crumbs}</nav><span class="from" title="${esc(c.branchPreview)}">Created from message: “${esc(c.branchPreview)}”</span></div>`;
  }

  function withActions(m, html) {
    const p = P();
    if (!p?.convs || !html || !eligible(m)) return null;
    const c = active(p);
    if (!m.id) { m.id = nid("m"); m.convId = c.id; }
    const canB = can("chat");
    const here = kids(p, c.id).filter((k) => k.branchMsgId === m.id && !k.archived);
    const chips = here.length ? `<div class="bchips">${here.map((k) => `<button class="bchip" data-c="open-conv" data-id="${k.id}" title="Open branch">${icon("branch", 12)}${esc(k.title)}</button>`).join("")}</div>` : "";
    const div = m.branchEnd ? `<div class="bdiv"><span>${icon("branch", 13)} Branch starts here. New messages stay in this branch. Replies are simulated in this prototype.</span></div>` : "";
    return `<div class="mwrap" data-mid="${m.id}">${html}
      <div class="mactions" role="group" aria-label="Message actions">
        <button data-c="copy-msg" data-mid="${m.id}" title="Copy">${icon("copy", 14)}</button>
        <button data-c="branch" data-mid="${m.id}" title="${canB ? "Branch conversation" : "Viewers can read branches but not create them"}" ${canB ? "" : "disabled"}>${icon("branch", 14)}<span>Branch</span></button>
      </div></div>${chips}${div}`;
  }

  /* ---------- Opening, saving, switching ---------- */

  function onOpen(p) {
    ensure(p);
    const c = active(p);
    if (c.main) c.messages = state.thread;
    else state.thread = c.messages;
    ids(c);
  }
  // Called when leaving a project; returns the main thread for the project record.
  function onSave(p) {
    ensure(p);
    active(p).messages = state.thread;
    return mainOf(p).messages;
  }

  function openConv(id) {
    const p = P(), cur = active(p), next = conv(p, id);
    if (!next) return;
    cur.messages = state.thread;
    p.activeConv = id;
    state.thread = next.messages;
    state.mode = "chat";
    ids(next);
    redraw();
  }

  /* ---------- Modals ---------- */

  const lastEligible = () => [...state.thread].reverse().find((m) => eligible(m) && m.id) || null;

  MODALS.branch = () => {
    const p = P(), par = active(p), b = C.br;
    const idx = par.messages.findIndex((m) => m.id === b.msgId), m = par.messages[idx];
    const u = m.kind === "user" ? user(m.by || me().id) : null;
    return `<div class="sheet narrow">
      ${sheetHead("Branch conversation")}
      <div class="sheet-body">
        <div class="field-group"><label>Branching from</label>
          <blockquote class="bquote"><div class="who">${u ? `${avatar(u, "sm")}<b>${esc(u.name)}</b>` : "<b>R2C</b>"}${m.ts ? `<time>${esc(m.ts)}</time>` : ""}</div>${esc(trunc(plain(m), 220))}</blockquote>
          <div class="hint">The branch starts with the ${idx + 1} ${idx === 0 ? "message" : "messages"} up to this one. Later messages in “${esc(par.title)}” won't appear in it, and messages in the branch won't change “${esc(par.title)}”.</div></div>
        <div class="field-group"><label for="brName">Branch name <span style="color:var(--faint);font-weight:400">(optional)</span></label>
          <input class="field" id="brName" data-c-br="name" maxlength="60" placeholder="For example, Lightweight Model" value="${esc(b.name || "")}" autocomplete="off"></div>
        <div class="perm-note">${icon("info", 14)}<span>Creating a branch doesn't start a run. Runs and generated outputs stay at project level and are shared by every branch.</span></div>
      </div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button><button class="btn primary" data-c="branch-go">${icon("branch", 14)} Create branch</button></div>
    </div>`;
  };

  MODALS.rename = () => {
    const c = conv(P(), C.rn.id);
    return `<div class="sheet narrow">${sheetHead("Rename branch")}
      <div class="sheet-body"><div class="field-group"><label for="rnName">Branch name</label>
        <input class="field" id="rnName" data-c-br="rename" maxlength="60" value="${esc(C.rn.name)}" autocomplete="off">
        ${C.rn.err ? `<div class="hint" style="color:var(--brick)">${esc(C.rn.err)}</div>` : `<div class="hint">Currently “${esc(c.title)}”.</div>`}</div></div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button><button class="btn primary" data-c="rename-go">Save name</button></div></div>`;
  };

  MODALS.confirm = () => {
    const p = P(), c = conv(p, C.cf.id), n = subtree(p, c.id).length - 1, del = C.cf.kind === "delete";
    return `<div class="sheet narrow">${sheetHead(del ? "Delete branch?" : "Archive branch?")}
      <div class="sheet-body"><p style="margin:16px 0 0;line-height:1.6">${del
        ? `“${esc(c.title)}” and its ${c.messages.filter((m) => !m.inherited).length} branch-only messages will be removed${n ? `, along with ${n} nested ${n === 1 ? "branch" : "branches"}` : ""}. “${esc(conv(p, c.parentId).title)}” is not affected. This can't be undone.`
        : `“${esc(c.title)}”${n ? ` and its ${n} nested ${n === 1 ? "branch" : "branches"}` : ""} will move to Archived in the sidebar. Nothing is deleted, and you can restore ${n ? "them" : "it"} later.`}</p></div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button><button class="btn primary" data-c="confirm-go">${del ? "Delete branch" : "Archive branch"}</button></div></div>`;
  };

  function outputsHtml() {
    const p = P();
    if (!tabReady("code")) return `<span class="thread-sub">No outputs yet. Outputs belong to the project and appear for every branch.</span>`;
    const chips = [["code", `Code · ${D.code_files.length} files`], ["notebook", "Notebook"], ["decisions", "Assumptions"], ["evidence", "Validation"], ["report", "Report"]]
      .filter(([t]) => tabReady(t))
      .map(([t, l]) => `<button class="bchip" data-c="cmp-tab" data-t="${t}">${l}</button>`).join("");
    return `<div class="bchips" style="margin:0">${chips}</div><div class="thread-sub" style="margin-top:6px">Project-level, shared by every branch. Not separated per branch in this prototype.</div>`;
  }

  function cmpCol(c, side) {
    const p = P(), par = c.parentId && conv(p, c.parentId);
    const own = c.messages.filter((m) => !m.inherited && eligible(m));
    const talk = own.filter((m) => m.kind === "user").slice(-4);
    const latest = [...own].reverse().find((m) => m.kind === "assistant");
    const people = [...new Set([c.createdBy, ...own.filter((m) => m.kind === "user").map((m) => m.by).filter(Boolean)])];
    const opts = p.convs.filter((x) => !x.archived).map((x) => `<option value="${x.id}" ${x.id === c.id ? "selected" : ""}>${x.main ? "" : "↳ "}${esc(x.title)}</option>`).join("");
    const s = c.summary;
    return `<div class="cmp-col">
      <select class="select" data-c-cmp="${side}" aria-label="Conversation ${side === "a" ? "A" : "B"}">${opts}</select>
      <div class="cmp-meta">${avatar(user(c.createdBy), "sm")}<span>Created by ${esc(first(user(c.createdBy)))} · ${esc(whenFull(c.created))}</span></div>
      <h4>Branching point</h4>
      <p>${par ? `From <b>${esc(par.title)}</b>: “${esc(c.branchPreview)}”` : "The original conversation. It isn't branched from anything."}</p>
      ${s ? `<h4>Summary</h4><dl class="kv" style="grid-template-columns:90px 1fr;margin:0 0 4px"><dt>Focus</dt><dd style="display:block">${esc(s.focus)}</dd><dt>Approach</dt><dd style="display:block">${esc(s.approach)}</dd><dt>Outcome</dt><dd style="display:block">${esc(s.outcome)}</dd></dl>` : ""}
      <h4>Key discussion</h4>
      ${talk.length ? `<ul class="cmp-list">${talk.map((m) => `<li><b>${esc(first(user(m.by || me().id)))}</b> ${esc(trunc(m.text, 120))}</li>`).join("")}</ul>` : `<p class="thread-sub">No messages of its own yet.</p>`}
      <h4>Latest response</h4>
      ${latest ? `<p>${esc(trunc(plain(latest), 300))}</p><div class="thread-sub">R2C${latest.ts ? ` · ${esc(latest.ts)}` : ""}</div>` : `<p class="thread-sub">No replies yet.</p>`}
      <h4>People</h4><div class="avstack" style="margin-bottom:12px">${people.map((id) => `<span title="${esc(user(id).name)}">${avatar(user(id), "sm")}</span>`).join("")}</div>
      <h4>Related outputs</h4>${outputsHtml()}
      <div style="margin-top:14px"><button class="btn" data-c="cmp-open" data-id="${c.id}">Open this conversation</button></div>
    </div>`;
  }

  MODALS.compare = () => {
    const p = P(), a = conv(p, C.cmp.a), b = conv(p, C.cmp.b);
    return `<div class="sheet wide">${sheetHead("Compare branches")}
      <div class="sheet-body"><p class="thread-sub" style="margin:14px 0 12px">Shows what was discussed in each conversation. It doesn't score or rank approaches, and no experiment was run per branch.</p>
        <div class="cmp">${cmpCol(a, "a")}${cmpCol(b, "b")}</div></div>
      <div class="sheet-foot"><button class="btn primary" data-c="modal-close">Done</button></div></div>`;
  };

  /* ---------- Actions ---------- */

  const deny = (msg) => { toast(msg); };

  function startBranch(msgId) {
    if (!can("chat")) { deny("Viewers can read branches but not create them."); return; }
    C.br = { msgId, name: "" };
    openModal({ type: "branch" });
    setTimeout(() => $("#brName")?.focus(), 0);
  }

  Object.assign(ACT, {
    "open-conv": (t) => { closeModal(); openConv(t.dataset.id); },
    branch: (t) => startBranch(t.dataset.mid),
    "new-branch": () => {
      const m = lastEligible();
      if (!m) { toast("Nothing to branch from yet. Send a message first."); return; }
      startBranch(m.id);
    },
    "copy-msg": (t) => {
      const m = state.thread.find((x) => x.id === t.dataset.mid);
      if (!m) return;
      try { navigator.clipboard?.writeText(plain(m)); } catch {}
      toast("Message copied");
    },
    "branch-go": () => {
      const p = P();
      if (!can("chat")) { deny("Viewers can read branches but not create them."); return; }
      const par = active(p);
      par.messages = state.thread;
      ids(par);
      const idx = par.messages.findIndex((m) => m.id === C.br.msgId);
      if (idx < 0) { closeModal(); toast("That message is no longer available."); return; }
      const msg = par.messages[idx];
      const title = (C.br.name || "").trim() || `New branch ${p.convs.length}`;
      const c = mkConv(p, {
        id: nid("c"), title, parentId: par.id, branchMsgId: msg.id, branchPreview: trunc(plain(msg), 70),
        createdBy: me().id, created: { day: 0, min: K.nextMin(p) }, updated: { day: 0, min: K.nextMin(p) },
      });
      c.messages = clone(par.messages.slice(0, idx + 1), c.id);
      K.addEvent(p, { who: me().id, k: "branch", text: `created the branch “${title}” from ${par.title}.`, conv: c.id, link: "Open" });
      closeModal();
      openConv(c.id);
      toast(`Branch “${title}” created. No run was started.`);
    },
    "conv-menu": (t) => {
      const c = conv(P(), t.dataset.id);
      if (!c || !canManage(c)) return;
      const m = document.createElement("div");
      m.className = "menu";
      m.style.minWidth = "180px";
      m.innerHTML = `<button class="menu-item" data-c="conv-rename" data-id="${c.id}">${icon("edit", 15)}<span>Rename</span></button>
        <button class="menu-item" data-c="conv-archive" data-id="${c.id}">${icon("archive", 15)}<span>Archive…</span></button>
        <button class="menu-item" data-c="conv-delete" data-id="${c.id}" style="color:var(--brick)">${icon("x", 15)}<span>Delete…</span></button>`;
      document.getElementById("menus").appendChild(m);
      const r = t.getBoundingClientRect();
      m.style.left = `${Math.min(r.left, window.innerWidth - m.offsetWidth - 12)}px`;
      m.style.top = `${Math.min(r.bottom + 4, window.innerHeight - m.offsetHeight - 10)}px`;
    },
    "conv-rename": (t) => {
      const c = conv(P(), t.dataset.id);
      if (!canManage(c)) { deny("Only the owner or the branch's creator can rename it."); return; }
      C.rn = { id: c.id, name: c.title, err: "" };
      openModal({ type: "rename" });
      setTimeout(() => { const i = $("#rnName"); i?.focus(); i?.select(); }, 0);
    },
    "rename-go": () => {
      const p = P(), c = conv(p, C.rn.id), name = C.rn.name.trim();
      if (!name) { C.rn.err = "A branch needs a name."; K.renderModal(); return; }
      if (name !== c.title) K.addEvent(p, { who: me().id, k: "rename", text: `renamed the branch “${c.title}” to “${name}”.`, conv: c.id, link: "Open" });
      c.title = name;
      touch(c);
      closeModal(); redraw(); toast("Branch renamed");
    },
    "conv-archive": (t) => { C.cf = { kind: "archive", id: t.dataset.id }; openModal({ type: "confirm" }); },
    "conv-delete": (t) => { C.cf = { kind: "delete", id: t.dataset.id }; openModal({ type: "confirm" }); },
    "confirm-go": () => {
      const p = P(), c = conv(p, C.cf.id);
      if (!c || !canManage(c)) { closeModal(); return; }
      const tree = subtree(p, c.id), inside = tree.some((x) => x.id === p.activeConv);
      const fallback = c.parentId;
      if (C.cf.kind === "archive") {
        tree.forEach((x) => { x.archived = true; });
        K.addEvent(p, { who: me().id, k: "archive", text: `archived the branch “${c.title}”.` });
      } else {
        p.convs = p.convs.filter((x) => !tree.includes(x));
        K.addEvent(p, { who: me().id, k: "archive", text: `deleted the branch “${c.title}”.` });
      }
      closeModal();
      if (inside) openConv(fallback); else redraw();
      toast(C.cf.kind === "delete" ? "Branch deleted" : "Branch archived");
    },
    "conv-restore": (t) => {
      const p = P(), c = conv(p, t.dataset.id);
      if (!c || !canManage(c)) return;
      subtree(p, c.id).forEach((x) => { x.archived = false; });
      redraw(); toast("Branch restored");
    },
    compare: () => {
      const p = P(), list = p.convs.filter((c) => !c.archived), br = list.filter((c) => !c.main);
      C.cmp = { a: (br[0] || list[0]).id, b: (br[1] || list[1] || list[0]).id };
      openModal({ type: "compare" });
    },
    "cmp-open": (t) => { closeModal(); openConv(t.dataset.id); },
    "cmp-tab": (t) => { closeModal(); state.tab = t.dataset.t; setPaneCollapsed(false); renderPane(); },
  });

  /* ---------- Inputs ---------- */

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "convFind") { C.q = el.value; const l = $("#convList"); if (l) l.innerHTML = listHtml(); }
    if (el.dataset.cBr === "name" && C.br) C.br.name = el.value;
    if (el.dataset.cBr === "rename" && C.rn) C.rn.name = el.value;
  });
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.cCmp && C.cmp) { C.cmp[el.dataset.cCmp] = el.value; K.renderModal(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    if (e.target.id === "brName") { e.preventDefault(); ACT["branch-go"](); }
    if (e.target.id === "rnName") { e.preventDefault(); ACT["rename-go"](); }
  });

  /* ---------- Hooks that extend collab.js behavior ---------- */

  const inBranch = () => { const p = P(); return !!p?.convs && !active(p).main; };
  const base = { ...window.collab };

  Object.assign(window.collab, {
    withActions,
    trailHtml,
    runThread: () => { const p = P(); return p?.convs ? mainOf(p).messages : null; },
    stampAssist: () => (P() ? { ts: fmt(K.nextMin(P())) } : null),
    reply: (text) => {
      const p = P();
      if (!p?.convs) return null;
      const c = active(p);
      touch(c);
      if (c.main) return null;
      const h = cannedReply(text);
      if (!h.startsWith("<p>Prototype note")) return h;
      const par = conv(p, c.parentId);
      return `<p><strong>Simulated reply.</strong> In a real branch, R2C would answer from the paper, the project's outputs, and this branch's history up to “${esc(c.branchPreview)}”.</p><p>Nothing said here changes <strong>${esc(par.title)}</strong>, and no run is started.</p>`;
    },
    // A branch is for discussion. Runs are project-wide and start from the Main Conversation.
    runLocked: () => base.runLocked() || inBranch(),
    runLockMsg: () => (inBranch() && !base.runLocked() ? "Runs are project-wide. Switch to the Main Conversation to start one." : base.runLockMsg()),
    blockedAction: (a) => {
      if (inBranch() && ["replay", "resumeSwitch", "resumeLater"].includes(a)) { toast("Runs are project-wide. Switch to the Main Conversation to start or resume one."); return true; }
      return base.blockedAction(a);
    },
    onComment: (text) => {
      const p = P();
      if (!p) return;
      const c = p.convs && active(p);
      if (c && !c.main) {
        K.addEvent(p, { who: me().id, k: "comment", text: `commented in “${c.title}”.`, quote: text.length > 90 ? text.slice(0, 90) + "…" : text, conv: c.id, link: "Open" });
        touch(c);
        renderSidebar();
      } else {
        base.onComment(text);
        if (c) { touch(c); renderSidebar(); }
      }
    },
    // The prototype scenario menu rebuilds the main thread, so return to it first.
    onScenario: (id) => {
      const p = P();
      if (p?.convs && !active(p).main) { active(p).messages = state.thread; p.activeConv = mainOf(p).id; state.thread = mainOf(p).messages; }
      base.onScenario(id);
    },
    afterScenario: (id) => {
      base.afterScenario(id);
      const p = P();
      if (p?.convs) mainOf(p).messages = state.thread;
    },
  });

  window.branches = { inProject: () => !!P()?.convs, sidebarHtml, headInfo, onOpen, onSave };
})();
