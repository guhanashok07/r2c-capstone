"""Reading, launching, and stopping R2C runs.

A run is a folder the pipeline writes. Studio reads it directly, so every run
on disk shows up, including ones started from the terminal. Run ids:
  live:<folder>      a folder under r2c_runs/
  history:<folder>   a saved delivery under example_output/
"""

from __future__ import annotations

import json
import os
import re
import signal
import subprocess
import sys
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

from config import HISTORY_DIR, LAUNCHES_FILE, LOGS_DIR, REPO, RUNS_DIR

STAGE_NAMES = {
    "stage_0": ("Read the paper", "Stage 0 - Setup & Paper Ingestion"),
    "stage_1": ("Map the method", "Stage 1 - Paper Decomposition & Method Analysis"),
    "stage_1x": ("Explain the method", "Stage 1.x - Method Explanation (METHOD.md)"),
    "stage_2a": ("Scaffold package", "Stage 2.a - Package Scaffold"),
    "stage_2b": ("Model and training", "Stage 2.b - Architecture & Training"),
    "stage_2c": ("Method code", "Stage 2.c - Method Implementation"),
    "stage_2d": ("Finalize package", "Stage 2.d - Package Finalization"),
    "stage_2x": ("Derive parameters", "Stage 2.x - Parameter Derivation"),
    "stage_3a": ("Write notebook", "Stage 3.a - Notebook Authoring"),
    "stage_3b": ("Render notebook", "Stage 3.b - Notebook Rendering"),
    "stage_3c": ("Run notebook", "Stage 3.c - Smoke Execution"),
    "stage_4": ("Fidelity review", "Stage 4 - Paper-Fidelity Review"),
    "stage_5": ("Verify and report", "Stage 5 - Findings Routing"),
}
STAGE_ORDER = list(STAGE_NAMES)

# Saved example deliveries: model and cost as reported in example_output/README.md.
HISTORY_META = {
    "deep-batch-active-learning (LUNA LOW)": ("openai/gpt-5.6-luna · low", 0.44),
    "deep-batch-active-learning (LUNA MEDIUM)": ("openai/gpt-5.6-luna · medium", 0.73),
    "deep-batch-active-learning (TERRA MEDIUM)": ("openai/gpt-5.6-terra · medium", 5.40),
}
SMALL_WORDS = {"a", "an", "and", "by", "for", "in", "of", "on", "or", "the", "to", "via", "with"}

_launch_lock = threading.Lock()


# ---------- small helpers ----------

def _read(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return ""


def _json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def _now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def title_case(text: str) -> str:
    words = text.strip().lstrip("# ").lower().split()
    return " ".join(w if (i and w in SMALL_WORDS) else w[:1].upper() + w[1:] for i, w in enumerate(words))


def paper_header(paper_md: str) -> dict:
    lines = [l.strip() for l in paper_md.splitlines() if l.strip()]
    if not lines:
        return {"title": "", "authors": "", "abstract": ""}
    title = title_case(lines[0])
    authors = lines[1] if len(lines) > 1 and not lines[1].startswith("#") else ""
    abstract = ""
    for i, line in enumerate(lines):
        if line.lstrip("# ").upper() == "ABSTRACT":
            abstract = lines[i + 1] if i + 1 < len(lines) else ""
            break
    return {"title": title, "authors": authors, "abstract": abstract}


def classify_halt(reason: str) -> dict:
    """Turn a halt record's raw reason into a cause a person can act on.
    The halt class alone misleads: a used-up quota is recorded as a
    transport failure, and REPORT.md then blames the server."""
    r = (reason or "").lower()
    if "quota" in r:
        return {"kind": "quota", "title": "The model's free quota ran out.",
                "short": "The model provider's quota for today is used up"}
    if "rate limit" in r or "tokens per minute" in r or "429" in r:
        return {"kind": "rate", "title": "The model's rate limit was hit.",
                "short": "The provider's per-minute limit was hit"}
    if "high demand" in r or "overloaded" in r or "503" in r or "unavailable" in r:
        return {"kind": "overload", "title": "The model was overloaded.",
                "short": "The provider was overloaded"}
    if "api key" in r or "unauthorized" in r or "401" in r or "permission" in r:
        return {"kind": "auth", "title": "The API key was rejected.",
                "short": "The API key was rejected"}
    if "marker" in r or "pdf" in r:
        return {"kind": "pdf", "title": "The PDF could not be converted.",
                "short": "PDF conversion failed"}
    if "connection" in r or "unreachable" in r or "timed out" in r or "timeout" in r:
        return {"kind": "engine", "title": "The pipeline engine stopped responding.",
                "short": "The engine stopped responding"}
    return {"kind": "other", "title": "The run stopped on purpose.",
            "short": "A check could not be satisfied"}


# ---------- launch bookkeeping ----------

def _launches() -> dict:
    return _json(LAUNCHES_FILE) or {}


def _save_launch(folder: str, record: dict) -> None:
    data = _launches()
    data[folder] = record
    LAUNCHES_FILE.write_text(json.dumps(data, indent=1), encoding="utf-8")


def live_drivers() -> dict[str, int]:
    """slug -> pid for every pipeline driver process on this machine."""
    out = subprocess.run(["ps", "-ax", "-o", "pid=,command="], capture_output=True, text=True).stdout
    found: dict[str, int] = {}
    for line in out.splitlines():
        if "run_pipeline.py" not in line or "--paper" not in line:
            continue
        pid_s, _, cmd = line.strip().partition(" ")
        m = re.search(r"--paper\s+(\S+)", cmd)
        if m:
            slug = Path(m.group(1)).stem
            found[slug] = int(pid_s)
    return found


# ---------- discovery ----------

def _run_dirs() -> list[tuple[str, Path]]:
    dirs = []
    for root, kind in ((RUNS_DIR, "live"), (HISTORY_DIR, "history")):
        if not root.is_dir():
            continue
        for d in sorted(root.iterdir()):
            if d.is_dir() and not d.name.startswith(("_", ".")) and (d / ".pipeline").is_dir():
                dirs.append((f"{kind}:{d.name}", d))
    return dirs


def resolve(run_id: str) -> Path | None:
    for rid, d in _run_dirs():
        if rid == run_id:
            return d
    return None


def _slug_of(d: Path) -> str:
    setup = _json(d / ".pipeline" / "setup_result.json") or {}
    if setup.get("slug"):
        return setup["slug"]
    progress = _json(d / ".pipeline" / "progress.json") or {}
    return progress.get("slug") or d.name.split(" (")[0]


def _status(run_id: str, d: Path, progress: dict, manifest: dict, drivers: dict) -> str:
    if run_id.startswith("history:"):
        return "completed"
    raw = progress.get("run_status") or manifest.get("run_status") or ""
    slug = _slug_of(d)
    if raw == "running":
        return "running" if slug in drivers else "stalled"
    if raw in ("halted", "failed"):
        return "halted"
    if raw in ("completed", "passed"):
        return "completed"
    if slug in drivers:
        return "running"
    return "halted" if list((d / ".pipeline").glob("*.halt")) else "unknown"


def _halt(d: Path) -> dict | None:
    halts = sorted((d / ".pipeline").glob("*.halt"), key=lambda h: h.stat().st_mtime)
    if not halts:
        return None
    h = _json(halts[-1]) or {}
    reason = h.get("reason", "")
    return {"stage": h.get("stage"), "reason": reason, "halt_class": h.get("halt_class", ""),
            **classify_halt(reason)}


def _stages(progress: dict, manifest: dict) -> list[dict]:
    src = {s["stage_id"]: s for s in (progress.get("stages") or [])}
    if not src:
        src = {s["stage_id"]: {"status": s.get("status")} for s in (manifest.get("stage_summary") or [])}
    out = []
    for sid in STAGE_ORDER:
        s = src.get(sid, {})
        name, blurb = STAGE_NAMES[sid]
        out.append({"id": sid, "name": name, "blurb": blurb, "status": s.get("status") or "pending",
                    "duration_s": s.get("duration_s") or 0, "started_at": s.get("started_at"),
                    "ended_at": s.get("ended_at")})
    return out


def _label(d: Path, manifest: dict) -> str | None:
    label = (manifest.get("delivery") or {}).get("label")
    if label:
        return label
    m = re.search(r"Delivery label:\s*\*\*([^*]+)\*\*", _read(d / "REPORT.md"))
    if m:
        text = m.group(1).lower()
        for key in ("verified", "draft", "uncertified", "explanation only"):
            if text.startswith(key):
                return key.replace(" ", "_")
    return None


def summarize(run_id: str, d: Path, drivers: dict | None = None) -> dict:
    drivers = live_drivers() if drivers is None else drivers
    pipe = d / ".pipeline"
    progress = _json(pipe / "progress.json") or {}
    manifest = _json(d / "details" / "final_manifest.json") or {}
    stages = _stages(progress, manifest)
    status = _status(run_id, d, progress, manifest, drivers)
    done = sum(1 for s in stages if s["status"] == "completed")
    current = next((s for s in stages if s["status"] not in ("completed",)), None)
    launch = _launches().get(d.name, {})
    model, cost = HISTORY_META.get(d.name, (launch.get("model"), None))
    if cost is None and model and model.startswith("google/"):
        cost = 0.0
    totals = progress.get("totals") or {}
    header = paper_header(_read(pipe / "paper.md"))
    return {
        "id": run_id,
        "kind": run_id.split(":", 1)[0],
        "folder": d.name,
        "slug": _slug_of(d),
        "paper_title": header["title"] or _slug_of(d),
        "status": status,
        "label": _label(d, manifest) if status in ("completed", "halted", "stalled") else None,
        "stages_done": done,
        "stages_total": len(stages),
        "current_stage": current["name"] if current and status in ("running", "halted", "stalled") else None,
        "started_at": progress.get("started_at") or launch.get("started_at"),
        # When this attempt began (a resume starts a new attempt).
        "attempt_started_at": launch.get("started_at") if status == "running" else None,
        "updated_at": progress.get("updated_at") or manifest.get("generated_at"),
        "elapsed_s": totals.get("elapsed_s"),
        "model": model,
        "cost_usd": cost,
        "halt": _halt(d) if status in ("halted", "stalled") else None,
        "path": str(d.relative_to(REPO)),
    }


def list_runs() -> list[dict]:
    drivers = live_drivers()
    runs = [summarize(rid, d, drivers) for rid, d in _run_dirs()]
    runs.sort(key=lambda r: r.get("updated_at") or "", reverse=True)
    return runs


# ---------- full read for the results panel ----------

def _notebook(path: Path, max_output: int = 1500) -> list[dict]:
    nb = _json(path) or {}
    cells = []
    for c in nb.get("cells", []):
        outputs = []
        for o in c.get("outputs", []):
            text = o.get("text") or o.get("data", {}).get("text/plain") or ""
            text = "".join(text) if isinstance(text, list) else text
            if text:
                outputs.append(text[:max_output])
        cells.append({"type": c.get("cell_type"), "source": "".join(c.get("source", [])), "outputs": outputs})
    return cells


def read_run(run_id: str) -> dict | None:
    d = resolve(run_id)
    if d is None:
        return None
    pipe = d / ".pipeline"
    summary = summarize(run_id, d)
    manifest = _json(d / "details" / "final_manifest.json") or {}
    progress = _json(pipe / "progress.json") or {}
    claims = _json(pipe / "claims_ledger.json") or {}
    probes = _json(pipe / "probe_report.json") or {}
    delivery = manifest.get("delivery") or {}

    events = []
    for line in _read(pipe / "run_events.jsonl").splitlines():
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if e.get("event_type") in {"agent_dispatch_started", "run_lock_acquired", "run_lock_released"}:
            continue
        events.append({"type": e.get("event_type"), "stage": e.get("stage_id"),
                       "summary": e.get("summary", ""), "time": e.get("timestamp", "")})

    code_files = [{"path": f"method/{f.name}", "content": _read(f)}
                  for f in sorted((d / "method").glob("*.py"))]
    tests = sorted(p.name for p in (d / "method" / "tests").glob("test_*.py"))

    return {
        **summary,
        "paper": paper_header(_read(pipe / "paper.md")),
        "stages": _stages(progress, manifest),
        "totals": progress.get("totals") or {},
        "probe_counts": delivery.get("probe_counts", {}),
        "demo_verdict": delivery.get("demo_verdict", {}),
        "claims_tally": claims.get("tally", {}),
        "claims": [{
            "id": c.get("claim_id"), "name": c.get("name"), "text": c.get("claim_text", ""),
            "section": c.get("section", ""), "status": c.get("status"),
            "reasoning": c.get("reasoning", ""), "what_would_verify": c.get("what_would_verify"),
        } for c in claims.get("claims", [])],
        "checks": [{
            "id": v.get("probe_id"), "verdict": v.get("verdict"),
            "message": re.sub(r" — This finding carries.*", "", v.get("message", "")),
            "tier": v.get("tier", ""),
        } for v in probes.get("verdicts", [])],
        "events": events,
        "docs": {
            "report": _read(d / "REPORT.md"),
            "method": _read(d / "METHOD.md"),
            "assumptions": _read(d / "details" / "assumptions.md"),
            "deferred": _read(d / "details" / "deferred_findings.md"),
            "known_issues": _read(d / "details" / "KNOWN_ISSUES.md"),
        },
        "code_files": code_files,
        "tests": tests,
        "notebook": _notebook(d / "notebook.ipynb"),
        "has": {
            "method": (d / "METHOD.md").exists(),
            "code": bool(code_files),
            "notebook": (d / "notebook.ipynb").exists(),
            "report": (d / "REPORT.md").exists() and summary["status"] == "completed",
            "assumptions": (d / "details" / "assumptions.md").exists(),
        },
    }


# ---------- launching and stopping ----------

def launch(paper: str, engine_url: str, env: dict, model: str, fresh: bool = False) -> dict:
    """Start the pipeline driver detached, exactly as R2C's own launcher does:
    python3 scripts/run_pipeline.py --paper <paper> --server-url <engine>."""
    slug = Path(paper).stem
    with _launch_lock:
        if slug in live_drivers():
            return {"ok": False, "error": f"A run for {slug} is already going."}
        stamp = time.strftime("%Y%m%d-%H%M%S")
        log_path = LOGS_DIR / f"run-{slug}-{stamp}.log"
        args = [sys.executable, "scripts/run_pipeline.py", "--paper", paper, "--server-url", engine_url]
        if fresh:
            args.append("--fresh")
        log = open(log_path, "a")
        proc = subprocess.Popen(args, cwd=REPO, env=env, stdout=log, stderr=subprocess.STDOUT,
                                stdin=subprocess.DEVNULL, start_new_session=True)
        _save_launch(slug, {"model": model, "started_at": _now(), "pid": proc.pid,
                            "log": str(log_path.relative_to(REPO)), "fresh": fresh})
        return {"ok": True, "pid": proc.pid, "run_id": f"live:{slug}"}


def stop(run_id: str) -> dict:
    d = resolve(run_id)
    if d is None:
        return {"ok": False, "error": "No such run."}
    pid = live_drivers().get(_slug_of(d))
    if not pid:
        return {"ok": False, "error": "That run is not running."}
    try:
        os.killpg(os.getpgid(pid), signal.SIGTERM)
    except (ProcessLookupError, PermissionError) as exc:
        return {"ok": False, "error": str(exc)}
    return {"ok": True}


def log_tail(run_id: str, lines: int = 40) -> str:
    d = resolve(run_id)
    if d is None:
        return ""
    rec = _launches().get(d.name) or {}
    if not rec.get("log"):
        return ""
    text = _read(REPO / rec["log"])
    return "\n".join(text.splitlines()[-lines:])
