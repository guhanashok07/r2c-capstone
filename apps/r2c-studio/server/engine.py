"""The pipeline engine: an opencode server Studio starts and manages.

R2C's agents run inside opencode, so the pipeline needs it. The user never
sees it: Studio starts it with the current .env, keeps one session open in
the repo folder (the driver attaches its work sessions under it), and
restarts it when the model or a key changes.
"""

from __future__ import annotations

import json
import os
import shutil
import signal
import subprocess
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path

import envfile
from config import ENGINE_PORT, LOGS_DIR, REPO


def _binary() -> str | None:
    found = shutil.which("opencode")
    if found:
        return found
    home = Path.home() / ".opencode" / "bin" / "opencode"
    return str(home) if home.exists() else None


class Engine:
    def __init__(self) -> None:
        self.url = f"http://127.0.0.1:{ENGINE_PORT}"
        self.proc: subprocess.Popen | None = None
        self.session_id: str | None = None
        self.state = "stopped"          # stopped | starting | ready | error
        self.error = ""
        self.started_model = ""
        self._lock = threading.Lock()

    # ---- HTTP helpers ----

    def _request(self, path: str, method: str = "GET", body: dict | None = None, timeout: float = 5.0):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.url + path, data=data, method=method,
                                     headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode() or "null"
            return json.loads(raw)

    def healthy(self) -> bool:
        try:
            self._request("/session", timeout=2.0)
            return True
        except Exception:
            return False

    # ---- lifecycle ----

    def env(self) -> dict[str, str]:
        env = dict(os.environ)
        env.update(envfile.read())
        env["R2C_SERVER_URL"] = self.url
        for var in ("NO_PROXY", "no_proxy"):
            env[var] = ",".join(filter(None, [env.get(var, ""), "localhost", "127.0.0.1"]))
        return env

    def start(self) -> None:
        with self._lock:
            if self.healthy():
                self.state = "ready"
                self._ensure_session()
                return
            binary = _binary()
            if not binary:
                self.state, self.error = "error", "The pipeline engine (opencode) is not installed."
                return
            self.state, self.error = "starting", ""
            log = open(LOGS_DIR / "engine.log", "a")
            self.proc = subprocess.Popen(
                [binary, "serve", "--port", str(ENGINE_PORT)],
                cwd=REPO, env=self.env(), stdout=log, stderr=subprocess.STDOUT,
                stdin=subprocess.DEVNULL, start_new_session=True,
            )
            self.started_model = envfile.get("R2C_MODEL")
            for _ in range(60):
                if self.healthy():
                    break
                if self.proc.poll() is not None:
                    self.state, self.error = "error", "The pipeline engine exited on start. See .studio/logs/engine.log."
                    return
                time.sleep(0.5)
            else:
                self.state, self.error = "error", "The pipeline engine did not respond within 30 seconds."
                return
            self._ensure_session()
            self.state = "ready"

    def _ensure_session(self) -> None:
        """The driver attaches to the most recent session in the repo folder."""
        try:
            sessions = self._request("/session") or []
            mine = [s for s in sessions if s.get("directory") == str(REPO)]
            if mine:
                mine.sort(key=lambda s: s.get("time", {}).get("updated", 0), reverse=True)
                self.session_id = mine[0]["id"]
                return
            q = urllib.parse.urlencode({"directory": str(REPO)})
            created = self._request(f"/session?{q}", method="POST", body={"title": "R2C Studio"})
            self.session_id = created.get("id")
        except Exception as exc:  # the engine still works; runs will report it
            self.error = f"Could not open an engine session: {exc}"

    def stop(self) -> None:
        with self._lock:
            pids = []
            if self.proc and self.proc.poll() is None:
                pids.append(self.proc.pid)
            else:
                # An engine left over from an earlier Studio session.
                out = subprocess.run(["lsof", "-tiTCP:%d" % ENGINE_PORT, "-sTCP:LISTEN"],
                                     capture_output=True, text=True).stdout.split()
                pids.extend(int(p) for p in out if p.isdigit())
            for pid in pids:
                try:
                    os.killpg(os.getpgid(pid), signal.SIGTERM)
                except (ProcessLookupError, PermissionError):
                    pass
            for _ in range(20):
                if not self.healthy():
                    break
                time.sleep(0.25)
            self.proc = None
            self.session_id = None
            self.state = "stopped"

    def restart(self) -> None:
        self.stop()
        self.start()

    def status(self) -> dict:
        return {
            "state": self.state,
            "error": self.error,
            "model": self.started_model or envfile.get("R2C_MODEL"),
            "configured_model": envfile.get("R2C_MODEL"),
        }
