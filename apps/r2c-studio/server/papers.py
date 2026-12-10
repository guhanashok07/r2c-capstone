"""Papers in the workspace (input_papers/), and adding new ones."""

from __future__ import annotations

import re
import shutil
from pathlib import Path

from config import PAPERS_DIR
from runs import paper_header


def _marker_available() -> bool:
    return bool(shutil.which("marker_single"))


def list_papers(runs: list[dict]) -> list[dict]:
    by_slug: dict[str, dict] = {}
    for f in sorted(PAPERS_DIR.glob("*")):
        if f.suffix.lower() not in (".md", ".pdf") or f.name.startswith("."):
            continue
        p = by_slug.setdefault(f.stem, {"slug": f.stem, "md": False, "pdf": False, "title": ""})
        p["md" if f.suffix.lower() == ".md" else "pdf"] = True
        if f.suffix.lower() == ".md":
            head = f.read_text(encoding="utf-8", errors="ignore")[:4000]
            p["title"] = paper_header(head)["title"]
    marker = _marker_available()
    out = []
    for slug, p in by_slug.items():
        paper_runs = [r for r in runs if r["slug"] == slug]
        p["title"] = p["title"] or slug.replace("-", " ").capitalize()
        p["ready"] = p["md"] or marker
        p["note"] = "" if p["ready"] else "PDF only. Converting PDFs needs Marker, which is not installed."
        p["runs"] = [r["id"] for r in paper_runs]
        p["last_label"] = next((r["label"] for r in paper_runs if r["label"]), None)
        p["live"] = any(r["status"] == "running" for r in paper_runs)
        out.append(p)
    return out


def save_upload(filename: str, data: bytes) -> dict:
    name = Path(filename).name
    suffix = Path(name).suffix.lower()
    if suffix not in (".pdf", ".md"):
        return {"ok": False, "error": "Only PDF or markdown files are supported."}
    if len(data) > 60 * 1024 * 1024:
        return {"ok": False, "error": "That file is larger than 60 MB."}
    if suffix == ".pdf" and not data.startswith(b"%PDF"):
        return {"ok": False, "error": "That file does not look like a PDF."}
    base = re.sub(r"[^a-z0-9]+", "-", Path(name).stem.lower()).strip("-")[:80] or "paper"
    # Never overwrite: another project may own a paper with the same name.
    stem, n = base, 2
    while any((PAPERS_DIR / f"{stem}{ext}").exists() for ext in (".md", ".pdf")):
        stem, n = f"{base}-{n}", n + 1
    target = PAPERS_DIR / f"{stem}{suffix}"
    target.write_bytes(data)
    return {"ok": True, "slug": stem, "file": target.name}
