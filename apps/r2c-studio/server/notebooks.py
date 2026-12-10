"""Running a run's notebook again, on this server, so people see fresh outputs.

Each run lists what it needs in requirements.txt. Studio builds one Python
environment per distinct requirements file under .studio/kernels/ and reuses
it. The notebook runs in a child process with the run folder as its working
directory, no API keys in its environment, and time limits per cell and in
total. The executed copy is saved under .studio/notebooks/; the run folder is
never written to.
"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

from config import STATE_DIR

KERNELS_DIR = STATE_DIR / "kernels"
OUTPUT_DIR = STATE_DIR / "notebooks"
CELL_TIMEOUT_S = 600
TOTAL_TIMEOUT_S = 45 * 60
INSTALL_TIMEOUT_S = 20 * 60
BASE_PACKAGES = ["ipykernel>=6", "nbclient>=0.10", "nbformat>=5"]
# Only these reach the notebook process; keys and Studio settings do not.
SAFE_ENV = ("PATH", "HOME", "LANG", "LC_ALL", "TMPDIR", "USER")

RUNNER = r"""
import json, sys, nbformat
from nbclient import NotebookClient
from nbclient.exceptions import CellExecutionError
src, dst, cell_timeout = sys.argv[1], sys.argv[2], int(sys.argv[3])
nb = nbformat.read(src, as_version=4)
client = NotebookClient(nb, timeout=cell_timeout, kernel_name="python3", resources={"metadata": {"path": "."}})
total = sum(1 for c in nb.cells if c.cell_type == "code")
done = 0
def on_cell(cell, **_):
    global done
    done += 1
    print(json.dumps({"cell": done, "of": total}), flush=True)
client.on_cell_executed = on_cell
error = None
try:
    client.execute()
except CellExecutionError as e:
    error = str(e).strip().splitlines()[-1][:500] if str(e).strip() else "A cell failed."
finally:
    nbformat.write(nb, dst)
print(json.dumps({"error": error}), flush=True)
"""

_jobs: dict[str, dict] = {}
_lock = threading.Lock()


def _key(run_id: str) -> str:
    return hashlib.sha256(run_id.encode()).hexdigest()[:16]


def output_path(run_id: str) -> Path:
    return OUTPUT_DIR / f"{_key(run_id)}.ipynb"


def status(run_id: str) -> dict | None:
    job = _jobs.get(run_id)
    if job:
        return dict(job)
    try:
        return json.loads(output_path(run_id).with_suffix(".json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def busy() -> bool:
    return any(j["state"] in ("preparing", "running") for j in _jobs.values())


def start(run_id: str, run_dir: Path) -> dict:
    """Starts a run of the notebook. One notebook runs at a time per server."""
    if not (run_dir / "notebook.ipynb").is_file():
        raise ValueError("This run has no notebook yet.")
    with _lock:
        if busy():
            raise ValueError("Another notebook is running. Try again when it finishes.")
        _jobs[run_id] = {"state": "preparing", "started_at": time.time(), "cell": 0, "of": 0,
                         "error": None, "finished_at": None}
    threading.Thread(target=_work, args=(run_id, run_dir), daemon=True, name="r2c-notebook").start()
    return status(run_id)


def _env() -> dict:
    return {k: os.environ[k] for k in SAFE_ENV if k in os.environ} | {"PYTHONUNBUFFERED": "1", "MPLBACKEND": "Agg"}


def _kernel_python(run_dir: Path) -> Path:
    reqs = run_dir / "requirements.txt"
    text = reqs.read_text(encoding="utf-8") if reqs.is_file() else ""
    # jupyter itself is not needed to run cells and is slow to install.
    lines = sorted(l.strip() for l in text.splitlines() if l.strip() and not l.lstrip().startswith(("#", "-")) and not l.strip().startswith("jupyter"))
    home = KERNELS_DIR / hashlib.sha256("\n".join(lines).encode()).hexdigest()[:16]
    python = home / "bin" / "python"
    if (home / ".ready").exists():
        return python
    subprocess.run([sys.executable, "-m", "venv", str(home)], check=True, timeout=120, env=_env())
    subprocess.run([str(python), "-m", "pip", "install", "-q", *BASE_PACKAGES, *lines],
                   check=True, timeout=INSTALL_TIMEOUT_S, env=_env(), capture_output=True)
    (home / ".ready").write_text("\n".join(lines), encoding="utf-8")
    return python


def _work(run_id: str, run_dir: Path) -> None:
    job = _jobs[run_id]
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    try:
        try:
            python = _kernel_python(run_dir)
        except subprocess.CalledProcessError as e:
            tail = (e.stderr or b"").decode(errors="ignore").strip().splitlines()[-1:] or ["pip failed"]
            raise RuntimeError(f"Could not install what the notebook needs: {tail[0][:300]}") from None
        job["state"] = "running"
        tmp = output_path(run_id).with_suffix(".tmp.ipynb")
        proc = subprocess.Popen([str(python), "-c", RUNNER, str(run_dir / "notebook.ipynb"), str(tmp), str(CELL_TIMEOUT_S)],
                                cwd=run_dir, env=_env(), stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        deadline = time.time() + TOTAL_TIMEOUT_S
        for line in proc.stdout:
            try:
                msg = json.loads(line)
            except ValueError:
                continue
            if "cell" in msg:
                job.update(cell=msg["cell"], of=msg["of"])
            if "error" in msg:
                job["error"] = msg["error"]
            if time.time() > deadline:
                proc.kill()
                job["error"] = "The notebook took longer than 45 minutes and was stopped."
                break
        proc.wait()
        if tmp.exists():
            tmp.replace(output_path(run_id))
        elif not job["error"]:
            job["error"] = "The notebook process ended without writing results."
    except (RuntimeError, OSError, subprocess.SubprocessError) as e:
        job["error"] = str(e) or "The notebook could not run."
    finally:
        job["state"] = "failed" if job["error"] else "done"
        job["finished_at"] = time.time()
        output_path(run_id).with_suffix(".json").write_text(json.dumps(job), encoding="utf-8")
