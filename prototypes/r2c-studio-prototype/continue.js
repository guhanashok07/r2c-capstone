/* Continue from Previous Research (frontend prototype).
 *
 * A project keeps a list of papers. Each paper can be linked to an earlier one
 * (in this project or another the researcher can open) and owns its own run,
 * conversation, and outputs. Linking is always a researcher's choice: R2C does
 * not detect related papers or compare them. The comparison text here is sample
 * content, and reuse selections are saved as notes next to the new paper. The
 * pipeline does not read them, and the earlier paper is never changed.
 *
 * Everything is in memory and simulated. Loads after branch.js and hooks in
 * through window.continuation.
 */
(() => {
  const K = window.collabCore;
  if (!K) return;
  const { C, ACT, MODALS, user, me, can, myRole, avatar, roleTag, sheetHead, openModal, closeModal, renderModal, addEvent, nextMin, fmt, runOf, projects, proj, accessible, dayLabel } = K;

  Object.assign(ICON_PATHS, {
    series: '<circle cx="5" cy="5" r="1.8"/><circle cx="5" cy="15" r="1.8"/><circle cx="15" cy="10" r="1.8"/><path d="M5 6.8v6.4M6.6 5.9l6.8 3M6.6 14.1l6.8-3"/>',
  });
  K.KIND.continue = ["series", ""];
  K.KIND.relink = ["link", ""];
  K.KIND.unlink = ["x", ""];

  const S = { w: null, open: new Set(), ul: null, rl: null };
  let seq = 1;
  const nid = (pre) => `${pre}${seq++}`;
  const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
  const editable = (p) => can("edit", p);
  const RELATIONS = ["builds on", "improves on", "is an alternative to"];

  /* ---------- Data: papers, links, continuations ---------- */

  // Fields that belong to one paper's workspace. Switching papers swaps these on the project.
  const FIELDS = ["file", "paper", "kind", "runState", "thread", "scenarioId", "runInfo", "convs", "activeConv"];

  function ensure(p) {
    if (p.papers) return p;
    const up = p.activity.find((e) => e.k === "upload");
    const a = {
      id: `${p.id}-pa1`, projectId: p.id, title: p.paper, file: p.file, seq: 1,
      uploaded: up ? `${dayLabel(up.day)}, ${fmt(up.min)}` : "Earlier", by: up?.who || p.owner,
      prev: null, relation: null, sample: null, ws: null,
    };
    p.papers = [a];
    p.activePaper = a.id;
    p.continuations = [];
    return p;
  }
  const find = (pid, id) => {
    const p = proj(pid);
    if (!p) return null;
    ensure(p);
    const a = p.papers.find((x) => x.id === id);
    return a ? { p, a } : null;
  };
  const rs = (p, a) => (a.id === p.activePaper ? runOf(p) : a.ws.runState);
  const finished = (p, a) => rs(p, a).status === "completed";
  const contOf = (p, a) => p.continuations.find((c) => c.newPaperId === a.id);
  const kidsOf = (p, a) => p.papers.filter((x) => x.prev && x.prev.projectId === p.id && x.prev.paperId === a.id);
  const canLink = (p, a) => myRole(p) === "Owner" || (myRole(p) === "Editor" && a.by === me().id);

  const STATUS = { completed: ["verified", "Implementation completed"], running: ["running", "In progress"], halted: ["halted", "Stopped"], none: ["idle", "Not started"] };
  const statusPill = (p, a) => { const [cls, t] = STATUS[rs(p, a).status] || STATUS.none; return `<span class="pill ${cls}">${t}</span>`; };

  // Is `cand` the paper `self`, or does its chain of links lead back to it? Used to prevent loops.
  function loops(cand, self) {
    let cur = { projectId: cand.projectId, paperId: cand.paperId }, n = 0;
    while (cur && n++ < 50) {
      if (cur.projectId === self.projectId && cur.paperId === self.paperId) return true;
      const f = find(cur.projectId, cur.paperId);
      cur = f && f.a.prev;
    }
    return false;
  }

  /* ---------- Reusable artifacts ---------- */

  const USE = {
    start: ["Starting point", "Use as a starting point, and review it before relying on it."],
    reconsider: ["Reconsider", "Check that each item still holds for the new paper."],
    history: ["Historical evidence", "A record of the earlier result. It is not proof that the new implementation works."],
    context: ["Context", "Background for discussion only."],
  };
  const SHORT = { code: "Code", method: "Method components", config: "Configuration", data: "Dataset info", assume: "Assumptions", valid: "Validation (history)", chat: "Conversation" };

  function artifactsFor(sp, sa) {
    const ok = finished(sp, sa), later = "Available once that paper's run has finished.";
    const th = sa.id === sp.activePaper ? (sp === C.project ? state.thread : sp.thread) : sa.ws.thread;
    const convs = sa.id === sp.activePaper ? sp.convs : sa.ws.convs;
    const talk = (th || []).filter((m) => m.kind === "user" || m.kind === "assistant").length;
    const br = convs ? convs.length - 1 : 0;
    const chatOk = ok || talk > 0;
    const row = (type, name, use, avail, detail, def) => ({ type, name, use, ok: avail, detail: avail ? detail : later, def: def && avail });
    return [
      row("code", "Generated implementation code", "start", ok, `${D.code_files.length} files in method/, plus a notebook`, true),
      row("method", "Method and architecture components", "start", ok, "method.py, model.py, training.py", false),
      row("config", "Configuration and parameters", "start", ok, "Each value marked as from the paper, a default, or inferred", true),
      row("data", "Dataset and preprocessing information", "start", ok, "Smoke dataset and data loading", false),
      row("assume", "Assumptions and decisions", "reconsider", ok, `${assumptionCount} decision made by R2C and ${deferredCount} review notes`, true),
      row("valid", "Validation results", "history", ok, `${D.probe_counts.pass} checks passed, ${D.probe_counts.unprobeable} could not run`, false),
      { type: "chat", name: "Conversation history and research notes", use: "context", ok: chatOk, def: false,
        detail: chatOk ? (talk > 0 ? `${talk} messages${br > 0 ? ` and ${br} ${br === 1 ? "branch" : "branches"}` : ""}` : "The main conversation") : "No conversation yet." },
    ];
  }

  /* ---------- Sample follow-up papers and comparison text ---------- */

  const SAMPLES = [
    {
      key: "chunk", file: "chunked-gradient-embeddings.pdf", title: "Memory-Efficient Batch Selection with Chunked Gradient Embeddings",
      next: {
        objective: "Keep BADGE's selection quality while using far less memory when there are many classes.",
        changes: "Compute gradient embeddings in chunks and keep a running distance to the nearest chosen center.",
        method: "Chunked embedding computation with incremental k-means++ distance updates.",
        params: "New: chunk size. Epochs, rounds, and batch size are not listed here; check the paper.",
      },
      same: ["The goal: pick an uncertain and diverse batch to label", "k-means++ seeding on last-layer gradient embeddings", "A round-based labeling loop"],
      changed: ["Embeddings are computed per chunk instead of held all at once", "The distance to the nearest center is kept as a running minimum", "Evaluation adds peak memory use"],
      review: ["Assumption: all embeddings fit in memory. This no longer holds.", "The selection step in method.py would need to change.", "Whether it selects the same batches as the original needs a run to show.", "The earlier 50-epoch setting may not apply."],
    },
    {
      key: "noise", file: "badge-under-label-noise.pdf", title: "Batch Active Learning Under Label Noise",
      next: {
        objective: "Select informative batches when some of the labels are wrong.",
        changes: "Train with a noise-robust loss and weight each example's uncertainty by how reliable its label looks.",
        method: "BADGE-style selection with a robust training loss.",
        params: "New: noise-rate estimate, loss threshold. Others are not listed here; check the paper.",
      },
      same: ["Gradient-embedding selection", "k-means++ seeding", "The labeling-round loop"],
      changed: ["The training loss differs", "Uncertainty is weighted by label reliability", "Experiments inject label noise"],
      review: ["Assumption: labels are correct. This no longer holds.", "training.py would need to change.", "The earlier validation used clean labels, so it is not evidence here.", "The noise rate for the new datasets is not stated; confirm it."],
    },
  ];
  const sampleOf = (key) => SAMPLES.find((x) => x.key === key) || null;
  const GENERIC_REVIEW = [
    "Whether the earlier assumptions still hold for the new method",
    "Whether the earlier configuration is compatible with the new method",
    "Whether the new paper uses the same datasets and evaluation criteria",
    "Anything the new paper leaves unspecified",
  ];

  function cmpHtml(sp, sa, newTitle, sample) {
    const badge = sa.title === D.paper.title, live = badge && sample;
    const pv = badge
      ? [["Research objective", "Choose a batch of unlabeled examples to label that is both uncertain and diverse."], ["Method or architecture", "Last-layer gradient embeddings, then k-means++ seeding to pick the batch."],
        ["Key parameters", "5 rounds, 100 examples selected per round, epochs 50 (R2C raised it from 8)."], ["Existing implementation", `Reference implementation, ${D.code_files.length} files and a notebook.`],
        ["Validation status", `Verified at demo scale. ${D.probe_counts.pass} checks passed, ${D.probe_counts.unprobeable} could not run.`]]
      : [["Research objective", "Not summarized in this prototype. Open that paper's workspace to read it."], ["Method or architecture", "Not summarized."], ["Key parameters", "Not summarized."],
        ["Existing implementation", finished(sp, sa) ? "A finished run is in that paper's workspace." : "No finished run."], ["Validation status", STATUS[rs(sp, sa).status][1]]];
    const n = live ? sample.next : null;
    const nx = [["Research objective", n?.objective], ["Proposed changes", n?.changes], ["New method or architecture", n?.method], ["Updated parameters", n?.params], ["Validation status", "Not started."]]
      .map(([k, v]) => [k, v || "Not read yet. R2C reads the paper when a run starts."]);
    const col = (tag, title, rows) => `<div class="cmp-col"><h4 style="margin-top:0">${tag}</h4><p><b>${esc(title)}</b></p>${rows.map(([k, v]) => `<h4>${k}</h4><p>${esc(v)}</p>`).join("")}</div>`;
    const list = (title, items, empty) => `<div class="cc-box"><h4>${title}</h4>${items.length ? `<ul class="cmp-list">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="thread-sub">${empty}</p>`}</div>`;
    const none = "Can't be listed yet. It needs both papers read side by side.";
    return `<div class="perm-note" style="margin:14px 0 12px">${icon("info", 14)}<span>${live
      ? "Sample comparison written for this prototype. R2C can't compare two papers automatically yet."
      : "R2C hasn't compared these papers. The first two lists need someone to read both; the third is a checklist, not a result."}</span></div>
      <div class="cmp">${col("Previous paper", sa.title, pv)}${col("New paper", newTitle, nx)}</div>
      <div class="cc3">${list("What stays the same", live ? sample.same : [], none)}${list("What has changed", live ? sample.changed : [], none)}${list("What needs review", live ? sample.review : GENERIC_REVIEW, "")}</div>`;
  }

  /* ---------- Creating and switching papers ---------- */

  const stash = (p, a) => { a.ws = {}; FIELDS.forEach((f) => { a.ws[f] = p[f]; }); };
  const load = (p, a) => { FIELDS.forEach((f) => { p[f] = a.ws[f]; }); a.ws = null; };

  // Opens one paper's workspace. Other papers keep their own run, chat, and outputs.
  function openPaper(pid, paperId, tab) {
    const p = proj(pid);
    if (!p || !myRole(p)) { toast("You don't have access to that project."); return; }
    ensure(p);
    if (state.page === "app" && C.project) K.save();
    const cur = p.papers.find((a) => a.id === p.activePaper), next = p.papers.find((a) => a.id === paperId);
    if (next && next !== cur) { stash(p, cur); load(p, next); p.activePaper = next.id; }
    C.project = null; // otherwise openProject would save the old paper's live state over the one just loaded
    K.openProject(pid, tab);
  }

  function introHtml(src, cont) {
    const picked = cont.artifacts.filter((x) => x.selected);
    return `<p>This paper is set up as a continuation of <strong>${esc(src.a.title)}</strong>. Nothing has been run yet, and the earlier paper's code, outputs, and discussion are unchanged.</p>
      ${picked.length ? `<p>You chose to carry forward, as reference:</p><ul>${picked.map((x) => `<li><strong>${esc(x.name)}</strong> (${USE[x.use][0].toLowerCase()})</li>`).join("")}</ul>` : `<p>You chose not to carry anything forward.</p>`}
      <p>Previous work can be reused, but the new implementation still needs to be reviewed and validated. In this prototype the pipeline doesn't read these selections yet. When you're ready, switch to <strong>Work</strong> mode to start a run on the new paper.</p>`;
  }

  function createContinuation(W) {
    const tp = proj(W.target), sf = find(W.src.projectId, W.src.paperId);
    if (!tp || !sf || !editable(tp) || !myRole(sf.p)) { closeModal(); toast("You don't have access to do that."); return; }
    ensure(tp);
    const min = nextMin(tp), id = nid("pa");
    const cont = {
      id: nid("co"), projectId: tp.id, newPaperId: id, source: { ...W.src }, by: me().id, created: `Today, ${fmt(min)}`, status: "Set up, run not started",
      artifacts: artifactsFor(sf.p, sf.a).map((x) => ({ id: nid("ar"), type: x.type, name: x.name, use: x.use, available: x.ok, selected: !!W.sel[x.type] && x.ok })),
    };
    const a = {
      id, projectId: tp.id, title: W.title.trim(), file: W.file, seq: tp.papers.length + 1, uploaded: `Today, ${fmt(min)}`, by: me().id,
      prev: { ...W.src }, relation: W.relation, sample: W.sample, ws: null,
    };
    a.ws = {
      file: a.file, paper: a.title, kind: "none", runState: { status: "none", done: 0 }, scenarioId: "ready", runInfo: undefined, convs: undefined, activeConv: undefined,
      thread: [{ kind: "assistant", ts: fmt(min), html: introHtml(sf, cont) }],
    };
    tp.papers.push(a);
    tp.continuations.push(cont);
    addEvent(tp, { who: me().id, k: "continue", text: `added “${a.title}” as a continuation of “${sf.a.title}”.`, tab: "history", link: "History" });
    closeModal();
    openPaper(tp.id, a.id, "history");
    toast("Paper added as a continuation. No run was started.");
  }

  /* ---------- Entry: New research chooser ---------- */

  MODALS.newresearch = () => {
    const ok = accessible().some(editable);
    return `<div class="sheet narrow">${sheetHead("New research")}
      <div class="sheet-body"><p class="thread-sub" style="margin:14px 0 4px">Is this paper a fresh start, or does it follow work you already did in R2C?</p>
        <div class="nr-opts">
          <button class="nr-opt" data-c="nr-new">${icon("plus", 18)}<b>Start from Scratch</b><span>Upload a paper and create a new project. The usual R2C workflow, unchanged.</span></button>
          <button class="nr-opt" data-c="nr-cont" ${ok ? "" : "disabled"}>${icon("series", 18)}<b>Continue Previous Research</b><span>${ok ? "Link a new paper to earlier work, then choose what to carry forward." : "You need to be an owner or editor on a project to continue it."}</span></button>
        </div></div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button></div></div>`;
  };

  /* ---------- Continue wizard ---------- */

  const STEPS = ["Previous research", "New paper", "Compare", "Reuse"];
  const srcOf = (W) => (W.src ? find(W.src.projectId, W.src.paperId) : null);
  const srcName = (W, tp, sf) => (sf.p.id === tp.id ? `Paper ${sf.a.seq}` : `“${trunc(sf.a.title, 40)}” in ${sf.p.name}`);

  function step1(W) {
    const tp = W.target && proj(W.target);
    const projRows = accessible().map((p) => {
      ensure(p);
      const ed = editable(p), on = p.id === W.target;
      return `<button class="cw-opt ${on ? "on" : ""}" data-c="w-proj" data-p="${p.id}" aria-pressed="${on}" ${ed ? "" : "disabled"}><span class="r"></span>
        <span class="m"><b>${esc(p.name)}</b><small>${ed ? `${p.papers.length} ${p.papers.length === 1 ? "paper" : "papers"} · ${esc(p.paper)}` : "Viewers can read this project but can't add papers to it."}</small></span>${roleTag(myRole(p))}</button>`;
    }).join("");
    const paperRows = tp ? tp.papers.map((a) => {
      const on = W.src && W.src.projectId === tp.id && W.src.paperId === a.id;
      return `<button class="cw-opt ${on ? "on" : ""}" data-c="w-src" data-p="${tp.id}" data-a="${a.id}" aria-pressed="${on}"><span class="r"></span>
        <span class="m"><b>Paper ${a.seq} · ${esc(a.title)}</b><small>${esc(a.uploaded)} · outputs ${finished(tp, a) ? "available" : "not available yet"}</small></span>${statusPill(tp, a)}</button>`;
    }).join("") : "";
    const others = accessible().filter((p) => p.id !== W.target).map((p) => ({ p, list: ensure(p).papers }));
    const ext = W.src && tp && W.src.projectId !== tp.id ? srcOf(W) : null;
    const sel = others.length ? `<div class="field-group"><label for="wExt">Or link to a paper from another project you can open</label>
      <select class="select" id="wExt" data-w="srcx"><option value="">Choose a paper…</option>${others.map(({ p, list }) => `<optgroup label="${esc(p.name)}">${list.map((a) => `<option value="${p.id}|${a.id}" ${W.src && W.src.projectId === p.id && W.src.paperId === a.id ? "selected" : ""}>Paper ${a.seq} · ${esc(trunc(a.title, 70))}</option>`).join("")}</optgroup>`).join("")}</select>
      <div class="hint">The new paper is still added to ${tp ? `“${esc(tp.name)}”` : "the project you chose above"}. Nothing in the other project is changed.</div></div>` : "";
    const sf = srcOf(W);
    const warn = sf && !finished(sf.p, sf.a) ? `<div class="perm-note">${icon("info", 14)}<span>That paper has no finished run, so there is little to reuse. You can still link it and carry over conversation notes.</span></div>` : "";
    return `<p class="thread-sub" style="margin:14px 0 6px">Pick the project, then the earlier paper this one follows. You choose the link; R2C doesn't guess it.</p>
      <div class="cw-list" role="group" aria-label="Project">${projRows}</div>
      ${tp ? `<div class="section-h" style="margin:18px 0 6px"><h3>Papers in ${esc(tp.name)}</h3></div><div class="cw-list" role="group" aria-label="Previous paper">${paperRows}</div>` : ""}
      ${sel}${ext ? `<div class="perm-note">${icon("link", 14)}<span>Source: <b>${esc(trunc(ext.a.title, 70))}</b> in <b>${esc(ext.p.name)}</b>.</span></div>` : ""}${warn}`;
  }

  function step2(W) {
    const tp = proj(W.target), sf = srcOf(W), n = tp.papers.length + 1;
    let suggest = "";
    if (W.sample) {
      const bp = accessible().flatMap((p) => ensure(p).papers.map((a) => ({ p, a }))).find((x) => x.a.title === D.paper.title);
      if (bp && !(W.src.projectId === bp.p.id && W.src.paperId === bp.a.id)) {
        suggest = `<div class="perm-note">${icon("info", 14)}<span><b>Suggestion (sample data only):</b> this sample paper is about BADGE. R2C doesn't detect related papers.
          <button class="lnk" data-c="w-suggest" data-p="${bp.p.id}" data-a="${bp.a.id}">Use “${esc(trunc(bp.a.title, 44))}” instead</button></span></div>`;
      }
    }
    return `<div class="field-group"><label>New paper</label>
        <label class="drop ${W.file ? "has" : ""}">${icon("file", 16)}<span class="fn">${W.file ? esc(W.file) : "Upload a PDF or markdown file"}</span><input type="file" accept=".pdf,.md,.markdown" data-c-wfile="1"></label>
        <div class="hint">${W.file ? "" : "Or use a sample follow-up paper: "}${SAMPLES.map((s) => `<button class="lnk" data-c="w-sample" data-k="${s.key}">${esc(trunc(s.title, 46))}</button>`).join(" · ")}</div></div>
      <div class="field-group"><label for="wTitle">Title</label><input class="field" id="wTitle" data-w="title" value="${esc(W.title)}" placeholder="Paper title" autocomplete="off"></div>
      <div class="field-group"><label for="wRel">How does it relate?</label>
        <select class="select" id="wRel" data-w="relation">${RELATIONS.map((r) => `<option ${r === W.relation ? "selected" : ""}>${r}</option>`).join("")}</select></div>
      <div class="cw-rel"><span class="a">Paper ${n}</span> ${esc(W.relation)} <span class="b">${esc(srcName(W, tp, sf))}</span></div>
      ${suggest}
      <label class="cw-confirm"><input type="checkbox" data-w="confirm" ${W.confirmed ? "checked" : ""}><span>I confirm these two papers are related. R2C didn't detect this, and I can change or remove the link later.</span></label>`;
  }

  function step3(W) {
    const sf = srcOf(W);
    return `<p class="thread-sub" style="margin:14px 0 0">What can I keep, what has changed, and what do I need to work on next?</p>${cmpHtml(sf.p, sf.a, W.title, sampleOf(W.sample))}`;
  }

  function artList(W, sf) {
    const arts = artifactsFor(sf.p, sf.a);
    if (!W.sel) { W.sel = {}; arts.forEach((x) => { W.sel[x.type] = x.def; }); }
    const n = arts.filter((x) => x.ok && W.sel[x.type]).length;
    return `<div class="perm-note cw-key">${icon("info", 14)}<span><b>Previous work can be reused, but the new implementation still needs to be reviewed and validated.</b></span></div>
      <ul class="arts">${arts.map((x) => {
        const on = x.ok && W.sel[x.type];
        return `<li><button class="art ${on ? "on" : ""}" data-c="art-toggle" data-t="${x.type}" aria-pressed="${!!on}" ${x.ok ? "" : "disabled"}>
          <span class="check ${on ? "on" : ""}">${on ? icon("check", 11) : ""}</span><span class="m"><b>${esc(x.name)}</b><small>${esc(x.detail)}</small></span><span class="use ${x.use}">${USE[x.use][0]}</span></button>
          ${on ? `<p class="art-hint">${USE[x.use][1]}</p>` : ""}</li>`;
      }).join("")}</ul>
      <p class="thread-sub" style="margin:10px 0 0">${n} of ${arts.filter((x) => x.ok).length} available items will be carried forward as reference.</p>
      <div class="perm-note">${icon("lock", 14)}<span>Selections are saved with the new paper so you and your collaborators can see them. In this prototype the pipeline doesn't read them: nothing is copied into the new run, and the earlier paper's code, results, and conversation are never changed.</span></div>`;
  }

  function step4(W) { return artList(W, srcOf(W)); }

  const valid = (W) => (W.step === 1 ? !!(W.target && W.src) : W.step === 2 ? !!(W.file && W.title.trim() && W.confirmed) : true);

  MODALS.cont = () => {
    const W = S.w, sf = srcOf(W), edit = W.mode === "edit";
    const body = [step1, step2, step3, step4][W.step - 1](W);
    const steps = edit ? "" : `<ol class="cw-steps">${STEPS.map((s, i) => `<li class="${i + 1 === W.step ? "on" : i + 1 < W.step ? "done" : ""}"><i>${i + 1 < W.step ? icon("check", 10) : i + 1}</i>${s}</li>`).join("")}</ol>`;
    const title = edit ? `Reuse from “${esc(trunc(sf.a.title, 40))}”` : "Continue previous research";
    const foot = edit
      ? `<button class="btn ghost" data-c="modal-close">Cancel</button><button class="btn primary" data-c="w-save">Save selections</button>`
      : `${W.step === 1 ? `<button class="btn ghost" data-c="modal-close">Cancel</button>` : `<button class="btn ghost" data-c="w-back">Back</button>`}<span class="spacer"></span>
         <button class="btn primary" id="wNext" data-c="${W.step === 4 ? "w-go" : "w-next"}" ${valid(W) ? "" : 'disabled style="opacity:.45;cursor:not-allowed"'}>${["Next", "Compare papers", "Choose what to reuse", "Continue with Selected Context"][W.step - 1]}</button>`;
    return `<div class="sheet cw">${sheetHead(title)}<div class="sheet-body">${steps}${body}</div><div class="sheet-foot">${foot}</div></div>`;
  };

  function startWizard(o = {}) {
    if (!accessible().some(editable)) { toast("You need to be an owner or editor on a project to continue it."); return; }
    const here = state.page === "app" && C.project && editable(C.project) ? C.project.id : null;
    const target = o.target || here;
    S.w = { mode: "new", step: o.src ? 2 : 1, target, src: o.src || null, file: "", title: "", sample: null, relation: "builds on", confirmed: false, sel: null };
    openModal({ type: "cont" });
  }

  function syncNext() {
    const b = $("#wNext");
    if (!b || !S.w) return;
    const ok = valid(S.w);
    b.disabled = !ok; b.style.opacity = ok ? "" : ".45"; b.style.cursor = ok ? "" : "not-allowed";
  }

  Object.assign(ACT, {
    "new-research": () => openModal({ type: "newresearch" }),
    "nr-new": () => ACT.create(),
    "nr-cont": () => startWizard(),
    "w-proj": (t) => { const W = S.w; if (W.target !== t.dataset.p) { W.target = t.dataset.p; W.src = null; W.sel = null; } renderModal(); },
    "w-src": (t) => { S.w.src = { projectId: t.dataset.p, paperId: t.dataset.a }; S.w.sel = null; renderModal(); },
    "w-suggest": (t) => { S.w.src = { projectId: t.dataset.p, paperId: t.dataset.a }; S.w.sel = null; renderModal(); },
    "w-sample": (t) => { const s = sampleOf(t.dataset.k); Object.assign(S.w, { file: s.file, title: s.title, sample: s.key }); renderModal(); },
    "w-next": () => { if (valid(S.w)) { S.w.step++; renderModal(); } },
    "w-back": () => { S.w.step--; renderModal(); },
    "art-toggle": (t) => { S.w.sel[t.dataset.t] = !S.w.sel[t.dataset.t]; renderModal(); },
    "w-go": () => createContinuation(S.w),
    "w-save": () => {
      const W = S.w, p = proj(W.target), c = p.continuations.find((x) => x.id === W.contId), a = p.papers.find((x) => x.id === c.newPaperId);
      if (!canLink(p, a)) { closeModal(); toast("Only the owner or the person who added this paper can change what it reuses."); return; }
      const sf = srcOf(W), arts = artifactsFor(sf.p, sf.a);
      c.artifacts = arts.map((x) => ({ id: nid("ar"), type: x.type, name: x.name, use: x.use, available: x.ok, selected: !!W.sel[x.type] && x.ok }));
      addEvent(p, { who: me().id, k: "continue", text: `updated what “${a.title}” reuses from “${sf.a.title}”.`, tab: "history", link: "History" });
      closeModal(); refresh(); toast("Reuse selections saved");
    },

    "h-toggle": (t) => { const id = t.dataset.a; S.open.has(id) ? S.open.delete(id) : S.open.add(id); renderHist(); },
    "h-open": (t) => openPaper(t.dataset.p, t.dataset.a, "history"),
    "h-new": () => startWizard({ target: C.project.id }),
    "h-continue": (t) => startWizard({ target: t.dataset.p, src: { projectId: t.dataset.p, paperId: t.dataset.a } }),
    "h-compare": (t) => { S.cv = { pid: t.dataset.p, aid: t.dataset.a }; openModal({ type: "hcmp" }); },
    "h-edit": (t) => {
      const p = proj(t.dataset.p), a = p.papers.find((x) => x.id === t.dataset.a), c = contOf(p, a);
      if (!c || !canLink(p, a)) return;
      const sel = {}; c.artifacts.forEach((x) => { sel[x.type] = x.selected; });
      S.w = { mode: "edit", step: 4, target: p.id, contId: c.id, src: { ...c.source }, sel };
      openModal({ type: "cont" });
    },
    "h-unlink": (t) => { S.ul = { pid: t.dataset.p, aid: t.dataset.a }; openModal({ type: "unlink" }); },
    "h-relink": (t) => {
      const a = find(t.dataset.p, t.dataset.a).a;
      S.rl = { pid: t.dataset.p, aid: t.dataset.a, src: `${a.prev.projectId}|${a.prev.paperId}`, relation: a.relation };
      openModal({ type: "relink" });
    },
    "ul-go": () => {
      const { p, a } = find(S.ul.pid, S.ul.aid);
      if (!canLink(p, a)) { closeModal(); return; }
      const from = find(a.prev.projectId, a.prev.paperId);
      p.continuations = p.continuations.filter((c) => c.newPaperId !== a.id);
      a.prev = null; a.relation = null;
      addEvent(p, { who: me().id, k: "unlink", text: `removed the link from “${a.title}” to ${from ? `“${from.a.title}”` : "an earlier paper"}.`, tab: "history", link: "History" });
      closeModal(); refresh(); toast("Link removed. Both papers are unchanged.");
    },
    "rl-go": () => {
      const { pid, aid } = S.rl, { p, a } = find(pid, aid);
      if (!canLink(p, a)) { closeModal(); return; }
      const [sp, sa] = S.rl.src.split("|"), to = find(sp, sa);
      if (!to || !myRole(to.p) || loops({ projectId: sp, paperId: sa }, { projectId: pid, paperId: aid })) { closeModal(); toast("That link isn't allowed."); return; }
      const changed = a.prev.projectId !== sp || a.prev.paperId !== sa;
      a.prev = { projectId: sp, paperId: sa }; a.relation = S.rl.relation;
      const c = contOf(p, a);
      if (c && changed) { c.source = { ...a.prev }; c.artifacts = artifactsFor(to.p, to.a).map((x) => ({ id: nid("ar"), type: x.type, name: x.name, use: x.use, available: x.ok, selected: false })); }
      addEvent(p, { who: me().id, k: "relink", text: `${changed ? "linked" : "updated the link of"} “${a.title}” ${a.relation} “${to.a.title}”.`, tab: "history", link: "History" });
      closeModal();
      if (c && changed) { toast("Link changed. Choose again what to reuse."); ACT["h-edit"]({ dataset: { p: pid, a: aid } }); } else { refresh(); toast("Link updated"); }
    },
  });

  MODALS.hcmp = () => {
    const { p, a } = find(S.cv.pid, S.cv.aid), sf = find(a.prev.projectId, a.prev.paperId);
    return `<div class="sheet wide">${sheetHead("Previous vs. new research")}<div class="sheet-body">${cmpHtml(sf.p, sf.a, a.title, sampleOf(a.sample))}</div>
      <div class="sheet-foot"><button class="btn primary" data-c="modal-close">Done</button></div></div>`;
  };

  MODALS.unlink = () => {
    const { p, a } = find(S.ul.pid, S.ul.aid), from = find(a.prev.projectId, a.prev.paperId);
    return `<div class="sheet narrow">${sheetHead("Remove link?")}
      <div class="sheet-body"><p style="margin:16px 0 0;line-height:1.6">“${esc(a.title)}” will no longer be linked to ${from && myRole(from.p) ? `“${esc(from.a.title)}”` : "the earlier paper"}, and what it was set to reuse is discarded. Both papers, their runs, and their outputs stay exactly as they are.</p></div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button><button class="btn primary" data-c="ul-go">Remove link</button></div></div>`;
  };

  MODALS.relink = () => {
    const { p, a } = find(S.rl.pid, S.rl.aid);
    const groups = accessible().map((q) => ({ q, list: ensure(q).papers.filter((x) => !loops({ projectId: q.id, paperId: x.id }, { projectId: p.id, paperId: a.id })) })).filter((g) => g.list.length);
    return `<div class="sheet narrow">${sheetHead("Change link")}
      <div class="sheet-body"><div class="field-group"><label for="rlSrc">“${esc(trunc(a.title, 50))}” follows</label>
        <select class="select" id="rlSrc" data-w="rlsrc">${groups.map(({ q, list }) => `<optgroup label="${esc(q.name)}">${list.map((x) => `<option value="${q.id}|${x.id}" ${S.rl.src === `${q.id}|${x.id}` ? "selected" : ""}>Paper ${x.seq} · ${esc(trunc(x.title, 60))}</option>`).join("")}</optgroup>`).join("")}</select>
        <div class="hint">Papers that already follow this one aren't listed, so links can't loop.</div></div>
        <div class="field-group"><label for="rlRel">Relationship</label><select class="select" id="rlRel" data-w="rlrel">${RELATIONS.map((r) => `<option ${r === S.rl.relation ? "selected" : ""}>${r}</option>`).join("")}</select></div>
        <div class="perm-note">${icon("info", 14)}<span>If you pick a different paper, you'll choose again what to reuse. Nothing in either paper changes.</span></div></div>
      <div class="sheet-foot"><button class="btn ghost" data-c="modal-close">Cancel</button><button class="btn primary" data-c="rl-go">Save link</button></div></div>`;
  };

  /* ---------- Inputs ---------- */

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.w === "title" && S.w) { S.w.title = el.value; syncNext(); }
  });
  document.addEventListener("change", (e) => {
    const el = e.target, W = S.w;
    if (el.dataset.w === "srcx" && W) { const [pid, aid] = el.value.split("|"); W.src = pid ? { projectId: pid, paperId: aid } : null; W.sel = null; renderModal(); }
    if (el.dataset.w === "relation" && W) { W.relation = el.value; renderModal(); }
    if (el.dataset.w === "confirm" && W) { W.confirmed = el.checked; syncNext(); }
    if (el.dataset.w === "rlsrc" && S.rl) S.rl.src = el.value;
    if (el.dataset.w === "rlrel" && S.rl) S.rl.relation = el.value;
    if (el.dataset.cWfile && W && el.files?.[0]) {
      W.file = el.files[0].name; W.sample = null;
      W.title = W.file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
      renderModal();
    }
  });

  /* ---------- Research History ---------- */

  const OUT = ["Code", "Notebook", "Report", "Assumptions", "Validation"];

  function relLine(p, a) {
    if (!a.prev) return "";
    const f = find(a.prev.projectId, a.prev.paperId);
    if (!f || !myRole(f.p)) return `<div class="hc-rel">${icon("link", 12)} ${esc(a.relation)} a paper in a project you can't open</div>`;
    const where = f.p.id === p.id ? `Paper ${f.a.seq}` : `“${esc(trunc(f.a.title, 40))}” in ${esc(f.p.name)}`;
    return `<div class="hc-rel">${icon("link", 12)} ${esc(a.relation)} <button class="lnk" data-c="h-open" data-p="${f.p.id}" data-a="${f.a.id}">${where}</button>${f.p.id === p.id ? ` · ${esc(trunc(f.a.title, 44))}` : ""}</div>`;
  }

  function details(p, a) {
    const f = a.prev && find(a.prev.projectId, a.prev.paperId), seeable = f && myRole(f.p);
    const c = contOf(p, a), later = kidsOf(p, a), by = user(a.by);
    const picked = c ? c.artifacts.filter((x) => x.selected) : [];
    const link = canLink(p, a);
    return `<div class="hc-more"><dl class="kv">
        <dt>Uploaded</dt><dd>${avatar(by, "sm")}${esc(by.name)}<span class="thread-sub">${esc(a.uploaded)}</span></dd>
        <dt>Run</dt><dd>${statusPill(p, a)}</dd>
        <dt>Outputs</dt><dd>${finished(p, a) ? (a.id === p.activePaper ? OUT.map((o, i) => `<button class="bchip" data-goto-tab="${["code", "notebook", "report", "decisions", "evidence"][i]}">${o}</button>`).join("") : `<span class="thread-sub">Open this paper's workspace to review them.</span>`) : `<span class="thread-sub">None yet</span>`}</dd>
        <dt>Follows</dt><dd>${a.prev ? (seeable ? `${esc(a.relation)} Paper ${f.a.seq}${f.p.id === p.id ? "" : ` in ${esc(f.p.name)}`}` : "A paper in a project you can't open") : `<span class="thread-sub">Nothing. It is a starting point.</span>`}</dd>
        <dt>Followed by</dt><dd>${later.length ? later.map((k) => `<button class="lnk" data-c="h-open" data-p="${p.id}" data-a="${k.id}">Paper ${k.seq}</button>`).join(", ") : `<span class="thread-sub">No later papers</span>`}</dd>
        ${c ? `<dt>Carried forward</dt><dd style="display:block">${picked.length ? picked.map((x) => `<span class="cb-chip ${x.use}" title="${esc(USE[x.use][1])}">${esc(SHORT[x.type])}</span>`).join(" ") : `<span class="thread-sub">Nothing selected</span>`}<div class="thread-sub" style="margin-top:4px">Saved as reference notes. Not validated for this paper.</div></dd>` : ""}
      </dl>
      <div class="hc-acts">
        ${a.prev && seeable ? `<button class="btn" data-c="h-compare" data-p="${p.id}" data-a="${a.id}">Previous vs. new</button>` : ""}
        ${c && link ? `<button class="btn" data-c="h-edit" data-p="${p.id}" data-a="${a.id}">Edit reuse</button>` : ""}
        ${a.prev && link ? `<button class="btn" data-c="h-relink" data-p="${p.id}" data-a="${a.id}">Change link</button><button class="btn ghost" data-c="h-unlink" data-p="${p.id}" data-a="${a.id}">Remove link</button>` : ""}
        ${a.prev && !link ? `<span class="thread-sub">${icon("lock", 12)} Only the owner or the person who added this paper can change its link.</span>` : ""}
      </div></div>`;
  }

  function card(p, a, d) {
    const on = a.id === p.activePaper, open = S.open.has(a.id), ed = editable(p), done = finished(p, a);
    return `<div class="hcard ${on ? "active" : ""}" style="--d:${Math.min(d, 4)}">
      <div class="hc-top"><span class="seq">Paper ${a.seq}</span>${on ? `<span class="role-tag branch">Current workspace</span>` : ""}${statusPill(p, a)}</div>
      <div class="hc-title">${esc(a.title)}</div>
      <div class="hc-meta">Uploaded ${esc(a.uploaded)}</div>
      ${relLine(p, a)}
      <div class="hc-out">${done ? OUT.map((o) => `<span class="bchip" style="cursor:default">${o}</span>`).join("") : `<span class="thread-sub">No outputs yet</span>`}</div>
      <div class="hc-acts">
        <button class="btn" data-c="h-toggle" data-a="${a.id}" aria-expanded="${open}">${open ? "Hide details" : "View details"}</button>
        ${on ? "" : `<button class="btn" data-c="h-open" data-p="${p.id}" data-a="${a.id}">Open workspace</button>`}
        ${done ? `<button class="btn" data-c="h-continue" data-p="${p.id}" data-a="${a.id}" ${ed ? "" : 'disabled title="Viewers can read the history but can\'t start a continuation"'}>${icon("series", 13)} Continue from This Paper</button>` : ""}
      </div>
      ${open ? details(p, a) : ""}
    </div>`;
  }

  function tabHistory() {
    const p = C.project;
    ensure(p);
    const roots = p.papers.filter((a) => !a.prev || a.prev.projectId !== p.id);
    const node = (a, d) => card(p, a, d) + (d < 12 ? kidsOf(p, a).map((k) => node(k, d + 1)).join("") : "");
    const ed = editable(p);
    return `<div class="section-h"><h3>Research History</h3><span class="sub">${p.papers.length} ${p.papers.length === 1 ? "paper" : "papers"} in ${esc(p.name)}</span></div>
      <p class="thread-sub" style="margin:0 0 14px;line-height:1.55">Papers are shown by what they build on, not only by upload date. Links are set by researchers. R2C doesn't detect related papers, and each paper keeps its own run, outputs, and conversation.</p>
      <div style="margin-bottom:16px"><button class="btn primary" data-c="h-new" ${ed ? "" : 'disabled style="opacity:.5;cursor:not-allowed" title="Viewers can read the history but can\'t start a continuation"'}>${icon("series", 14)} Continue from previous research</button></div>
      <div class="hist">${roots.map((a) => node(a, 0)).join("")}</div>
      ${p.papers.length === 1 ? `<p class="thread-sub" style="margin-top:14px">Only one paper so far. When a follow-up paper comes out, continue from here and choose what to carry over.</p>` : ""}`;
  }

  // Repaint whatever shows paper links after a change.
  function refresh() {
    if (state.page === "app" && C.project) { renderCenter(); renderPane(); renderSidebar(); }
    else if (window.collab.isCollabPage()) window.collab.renderPage();
  }
  function renderHist() { if (state.tab === "history") renderTab(); }

  /* ---------- Workspace banner, sidebar, dashboard ---------- */

  function bannerHtml() {
    const p = C.project;
    if (!p || state.page !== "app") return "";
    ensure(p);
    const a = p.papers.find((x) => x.id === p.activePaper), c = a && contOf(p, a);
    if (!c) return "";
    const sf = find(c.source.projectId, c.source.paperId), seeable = sf && myRole(sf.p);
    const picked = c.artifacts.filter((x) => x.selected);
    return `<div class="cont-banner" role="note">${icon("series", 15)}
      <div class="cb-main"><span><b>Continuing from:</b> ${seeable ? `<button class="lnk" data-c="h-open" data-p="${sf.p.id}" data-a="${sf.a.id}" title="Open the earlier paper's workspace">${esc(trunc(sf.a.title, 56))}</button>${sf.p.id === p.id ? "" : ` <span class="thread-sub">in ${esc(sf.p.name)}</span>`}` : "a paper you can't open"}</span>
        <span class="sep">→</span><span><b>New paper:</b> ${esc(trunc(a.title, 56))}</span></div>
      <div class="cb-chips">${picked.length ? picked.map((x) => `<span class="cb-chip ${x.use}" title="${esc(USE[x.use][0] + ". " + USE[x.use][1])}">${esc(SHORT[x.type])}</span>`).join("") : `<span class="cb-none">Nothing carried forward</span>`}
        <span class="cb-note">Reference only, not validated for this paper</span><button class="lnk" data-goto-tab="history">Research History</button></div></div>`;
  }

  const baseTrail = window.collab.trailHtml;
  window.collab.trailHtml = () => bannerHtml() + (baseTrail ? baseTrail() : "");
  window.collab.tabs.history = tabHistory;
  TABS.push(["history", "History", () => (C.project ? ensure(C.project).papers.length : 1), "project"]);

  window.continuation = {
    count: () => (C.project ? ensure(C.project).papers.length : 1),
    sideHtml: () => {
      if (!C.project) return "";
      const n = ensure(C.project).papers.length;
      return `<button class="side-item" data-goto-tab="history">${icon("series", 15)}<span class="name">Research History</span><span class="meta">${n} ${n === 1 ? "paper" : "papers"}</span></button>`;
    },
    projBadge: (p) => {
      const n = p.papers ? p.papers.length : 1;
      return n > 1 ? `<span class="role-tag branch" title="Papers linked in this project's research history">${icon("series", 11)} ${n} papers</span>` : "";
    },
  };
})();
