"""Build data.js for the prototype from a real R2C run folder.

Usage:
    python3 frontend/prototype/build_data.py [run_dir]

Defaults to the TERRA MEDIUM example run. The prototype reads the output as
window.R2C_DATA, so it works from file:// with no server.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
DEFAULT_RUN = REPO / "example_output" / "deep-batch-active-learning (TERRA MEDIUM)"

# Plain-language stage names for the UI. Keyed by the driver's stage ids.
STAGE_NAMES = {
    "stage_0": ("Read the paper", "Load and parse the paper"),
    "stage_1": ("Map the method", "Find sections, claims, and the method spec"),
    "stage_1x": ("Explain the method", "Write METHOD.md, equation by equation"),
    "stage_2a": ("Scaffold package", "Lay out the code package"),
    "stage_2b": ("Model and training", "Write model.py and training.py"),
    "stage_2c": ("Method code", "Write method.py"),
    "stage_2d": ("Finalize package", "Exports and requirements"),
    "stage_2x": ("Derive parameters", "Pick demo-scale settings"),
    "stage_3a": ("Write notebook", "Draft the tutorial"),
    "stage_3b": ("Render notebook", "Build notebook.ipynb"),
    "stage_3c": ("Run notebook", "Execute it end to end"),
    "stage_4": ("Fidelity review", "Compare code against the paper"),
    "stage_5": ("Verify and report", "Behavioral checks and REPORT.md"),
}

# Run cost as reported in example_output/README.md (computed there from the
# token ledger at list prices). Runs not listed show no cost.
REPORTED_COST_USD = {
    "deep-batch-active-learning (LUNA LOW)": 0.44,
    "deep-batch-active-learning (LUNA MEDIUM)": 0.73,
    "deep-batch-active-learning (TERRA MEDIUM)": 5.40,
}
MODEL_BY_RUN = {
    "deep-batch-active-learning (LUNA LOW)": "gpt-5.6-luna · low",
    "deep-batch-active-learning (LUNA MEDIUM)": "gpt-5.6-luna · medium",
    "deep-batch-active-learning (TERRA MEDIUM)": "gpt-5.6-terra · medium",
}
SMALL_WORDS = {"a", "an", "and", "by", "for", "in", "of", "on", "or", "the", "to", "via"}


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8") if path.exists() else ""


def load_json(path: Path):
    return json.loads(read(path)) if path.exists() else None


def paper_header(paper_md: str) -> dict:
    lines = [line.strip() for line in paper_md.splitlines() if line.strip()]
    words = lines[0].lstrip("# ").lower().split() if lines else []
    title = " ".join(w if (i and w in SMALL_WORDS) else w.capitalize()
                     for i, w in enumerate(words))
    authors = lines[1] if len(lines) > 1 else ""
    abstract = ""
    for i, line in enumerate(lines):
        if line.upper().endswith("ABSTRACT"):
            abstract = lines[i + 1] if i + 1 < len(lines) else ""
            break
    return {"title": title, "authors": authors, "abstract": abstract}


def notebook_cells(path: Path, max_output: int = 1500) -> list[dict]:
    nb = load_json(path) or {}
    cells = []
    for c in nb.get("cells", []):
        outputs = []
        for o in c.get("outputs", []):
            text = o.get("text") or o.get("data", {}).get("text/plain") or ""
            text = "".join(text) if isinstance(text, list) else text
            if text:
                outputs.append(text[:max_output])
        cells.append({
            "type": c.get("cell_type"),
            "source": "".join(c.get("source", [])),
            "outputs": outputs,
        })
    return cells


def latest_halt(slug: str) -> dict | None:
    """The newest real halt for this paper under r2c_runs/, used for the
    prototype's recovery scenario."""
    halts = sorted((REPO / "r2c_runs" / slug / ".pipeline").glob("*.halt"),
                   key=lambda h: h.stat().st_mtime)
    if not halts:
        return None
    h = load_json(halts[-1]) or {}
    return {"stage": h.get("stage"), "reason": h.get("reason", ""),
            "halt_class": h.get("halt_class", "")}


def main() -> None:
    run = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_RUN
    pipe = run / ".pipeline"
    manifest = load_json(run / "details" / "final_manifest.json") or {}
    progress = load_json(pipe / "progress.json") or {}
    claims = load_json(pipe / "claims_ledger.json") or {}
    probes = load_json(pipe / "probe_report.json") or {}
    tokens = load_json(pipe / "token_usage.json") or {}

    stages = []
    for s in progress.get("stages", []):
        name, blurb = STAGE_NAMES.get(s["stage_id"], (s["label"], ""))
        stages.append({
            "id": s["stage_id"],
            "name": name,
            "blurb": blurb,
            "status": s["status"],
            "duration_s": s.get("duration_s") or 0,
            "notes": s.get("notes") or "",
        })

    events = []
    for line in read(pipe / "run_events.jsonl").splitlines():
        e = json.loads(line)
        if e["event_type"] in {"agent_dispatch_started", "run_lock_acquired",
                               "run_lock_released"}:
            continue
        events.append({
            "type": e["event_type"],
            "stage": e.get("stage_id"),
            "summary": e.get("summary", ""),
            "time": e.get("timestamp", ""),
        })

    t = tokens.get("totals", {})

    code_files = []
    for f in sorted((run / "method").glob("*.py")):
        code_files.append({"path": f"method/{f.name}", "content": read(f)})
    tests = sorted(p.name for p in (run / "method" / "tests").glob("test_*.py"))

    delivery = manifest.get("delivery", {})
    data = {
        "slug": manifest.get("paper_slug", run.name),
        "paper": paper_header(read(pipe / "paper.md")),
        "label": delivery.get("label"),
        "probe_counts": delivery.get("probe_counts", {}),
        "demo_verdict": delivery.get("demo_verdict", {}),
        "disclosures": delivery.get("disclosures", []),
        "claims_tally": claims.get("tally", {}),
        "claims": [{
            "id": c["claim_id"],
            "name": c["name"],
            "text": c.get("claim_text", ""),
            "section": c.get("section", ""),
            "status": c["status"],
            "reasoning": c.get("reasoning", ""),
            "what_would_verify": c.get("what_would_verify"),
        } for c in claims.get("claims", [])],
        "checks": [{
            "id": v["probe_id"],
            "verdict": v["verdict"],
            "message": re.sub(r" — This finding carries.*", "", v.get("message", "")),
            "tier": v.get("tier", ""),
        } for v in probes.get("verdicts", [])],
        "stages": stages,
        "events": events,
        "totals": progress.get("totals", {}),
        "tokens": t,
        "cost_usd": REPORTED_COST_USD.get(run.name),
        "model": MODEL_BY_RUN.get(run.name, "unknown model"),
        "docs": {
            "report": read(run / "REPORT.md"),
            "method": read(run / "METHOD.md"),
            "assumptions": read(run / "details" / "assumptions.md"),
            "deferred": read(run / "details" / "deferred_findings.md"),
            "package_readme": read(run / "method" / "README.md"),
        },
        "code_files": code_files,
        "notebook": notebook_cells(run / "notebook.ipynb"),
        "halt_example": latest_halt(manifest.get("paper_slug", run.name)),
        "tests": tests,
    }
    out = HERE / "data.js"
    out.write_text("window.R2C_DATA = " + json.dumps(data, indent=1) + ";\n", encoding="utf-8")
    print(f"wrote {out.relative_to(REPO)} from {run.name} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
