"""The shared workspace: the pipeline engine, the run queue, keys and models.

There is one engine and one queue per Studio server, whoever started the run.
One pipeline run at a time keeps free-tier quotas from being split.
"""

from __future__ import annotations

import json
import sys
import threading
import time
import urllib.error
import urllib.request

import envfile
import runs as runs_mod
from config import CHAT_KEY_ENV, CHAT_MODEL_ENV, CHAT_MODELS, DEFAULT_CHAT_MODEL, PROVIDERS, RUN_MODELS, SETTINGS_FILE
from engine import Engine
from errors import Invalid

engine = Engine()

DEFAULT_PROFILE = {"name": "", "email": "", "role": "Applied ML engineer", "level": "Intermediate",
                   "org": "", "areas": []}
DEFAULT_PREFS = {"notifyDone": True, "notifyAttention": True, "autoOpenPane": True, "explainDepth": "Balanced"}


# ---------- settings ----------

def _saved() -> dict:
    try:
        return json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def chat_model() -> str:
    return envfile.get(CHAT_MODEL_ENV) or _saved().get("chat_model") or DEFAULT_CHAT_MODEL


def user_settings(profile: dict) -> dict:
    """What chat.py expects: profile, prefs, onboarded and the chat model, for one person."""
    return {"profile": {**DEFAULT_PROFILE, **profile.get("profile", {})},
            "prefs": {**DEFAULT_PREFS, **profile.get("prefs", {})},
            "onboarded": bool(profile.get("onboarded")), "chat_model": chat_model()}


def mask(value: str) -> str:
    return "" if not value else ("•" * 8 + value[-4:] if len(value) > 8 else "•" * len(value))


def public_settings(profile: dict, admin: bool) -> dict:
    """Everyone learns which keys are set; only admins see the masked ending."""
    env = envfile.read()
    def state(name: str) -> dict:
        return {"set": bool(env.get(name))} | ({"masked": mask(env.get(name, ""))} if admin else {})
    keys = {pid: state(p["env"]) for pid, p in PROVIDERS.items()} | {"chat": state(CHAT_KEY_ENV)}
    return {**user_settings(profile), "keys": keys, "can_manage": admin, "model": env.get("R2C_MODEL", ""), "run_models": RUN_MODELS,
            "chat_models": CHAT_MODELS, "providers": {k: v["name"] for k, v in PROVIDERS.items()}}


def key_env(provider: str) -> str | None:
    return CHAT_KEY_ENV if provider == "chat" else PROVIDERS.get(provider, {}).get("env")


def apply_admin_settings(p: dict) -> str:
    """Keys and models are shared by everyone on this server. Returns a note for the person."""
    env_updates: dict[str, str | None] = {}
    engine_changed = False
    for provider, value in (p.get("keys") or {}).items():
        name = key_env(provider)
        if name:
            env_updates[name] = value
            engine_changed |= provider != "chat"
    if p.get("model") and p["model"] != envfile.get("R2C_MODEL"):
        if p["model"] not in {m["id"] for m in RUN_MODELS}:
            raise Invalid("Unknown model.")
        env_updates["R2C_MODEL"] = p["model"]
        engine_changed = True
    if p.get("chat_model"):
        if p["chat_model"] not in CHAT_MODELS:
            raise Invalid("Unknown chat model.")
        env_updates[CHAT_MODEL_ENV] = p["chat_model"]
    if env_updates:
        envfile.set_values(env_updates)
    if not engine_changed:
        return ""
    if runs_mod.live_drivers():
        queue.restart_pending = True
        return "Saved. The new model or key applies once the current run finishes."
    threading.Thread(target=engine.restart, daemon=True).start()
    return "Saved. The pipeline engine is restarting with the new settings."


def test_key(provider: str, value: str | None = None) -> dict:
    name = key_env(provider)
    key = value or (envfile.get(name) if name else "")
    if not key:
        return {"ok": False, "message": "No key saved."}
    gemini = ("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", {"x-goog-api-key": key})
    reqs = {
        "google": gemini,
        "chat": gemini,
        "openai": ("https://api.openai.com/v1/models", {"Authorization": f"Bearer {key}"}),
        "anthropic": ("https://api.anthropic.com/v1/models", {"x-api-key": key, "anthropic-version": "2023-06-01"}),
        "groq": ("https://api.groq.com/openai/v1/models", {"Authorization": f"Bearer {key}"}),
    }
    if provider not in reqs:
        return {"ok": False, "message": "Unknown provider."}
    url, headers = reqs[provider]
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=10):
            return {"ok": True, "message": "Key works."}
    except urllib.error.HTTPError as e:
        return {"ok": False, "message": "Key was rejected." if e.code in (400, 401, 403) else f"Provider returned {e.code}."}
    except urllib.error.URLError:
        return {"ok": False, "message": "Could not reach the provider."}


# ---------- run queue ----------

class Queue:
    def __init__(self) -> None:
        self.items: list[dict] = []
        self.lock = threading.Lock()
        self.restart_pending = False

    def add(self, paper: str, fresh: bool = False, user_id: str | None = None) -> None:
        with self.lock:
            if not any(i["paper"] == paper for i in self.items):
                self.items.append({"paper": paper, "fresh": fresh, "queued_at": time.time(), "by": user_id})

    def remove(self, paper: str) -> None:
        with self.lock:
            self.items = [i for i in self.items if i["paper"] != paper]

    def visible(self, slugs: set[str] | None) -> list[dict]:
        return [{k: i[k] for k in ("paper", "fresh", "queued_at")} for i in self.items
                if slugs is None or i["paper"] in slugs]

    def tick(self) -> None:
        if engine.state != "ready" or runs_mod.live_drivers():
            return
        if self.restart_pending:
            self.restart_pending = False
            engine.restart()
            return
        with self.lock:
            if not self.items:
                return
            item = self.items.pop(0)
        runs_mod.launch(item["paper"], engine.url, engine.env(), envfile.get("R2C_MODEL"), item["fresh"])

    def kick(self) -> None:
        threading.Thread(target=self.tick, daemon=True).start()


queue = Queue()


def start_background() -> None:
    def loop() -> None:
        engine.start()
        while True:
            try:
                queue.tick()
            except Exception as exc:  # keep the loop alive
                print("queue tick failed:", exc, file=sys.stderr)
            time.sleep(3)

    threading.Thread(target=loop, daemon=True, name="r2c-queue").start()


def shutdown() -> None:
    if runs_mod.live_drivers():
        # A run needs the engine to finish. The next Studio start adopts it.
        print("A run is still going, so the pipeline engine stays up for it.")
    else:
        engine.stop()
