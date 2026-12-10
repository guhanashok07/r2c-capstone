"""R2C Studio's HTTP API and web app, as one FastAPI application.

Every route resolves the person asking (auth.current_user) and checks project
access (projects.require*) before touching runs, papers, or conversations.
"""

from __future__ import annotations

import json
import mimetypes
import queue as queue_mod
import secrets
import subprocess
import threading
from contextlib import asynccontextmanager
from urllib.parse import unquote

from fastapi import Body, Depends, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from starlette.middleware.sessions import SessionMiddleware

import auth
import chat as chat_mod
import envfile
import notebooks
import papers as papers_mod
import projects
import runs as runs_mod
import workspace
from config import REPO, WEB_DIR
from db import AuditEvent, Database, ProjectChat, User, audit
from errors import Forbidden, Invalid, NotFound
from settings import Settings

MAX_UPLOAD = 60 * 1024 * 1024


def create_app(settings: Settings) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        workspace.start_background()
        yield
        workspace.shutdown()

    app = FastAPI(title="R2C Studio", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    app.state.settings = settings
    app.state.db = Database(settings.database_url)
    app.add_middleware(auth.RequestGuard, settings=settings)
    app.add_middleware(SessionMiddleware, secret_key=settings.secret_key or secrets.token_urlsafe(32),
                       session_cookie="r2c_session", max_age=14 * 24 * 3600, same_site="lax",
                       https_only=settings.hosted)

    @app.exception_handler(Forbidden)
    async def _forbidden(_, exc):
        return JSONResponse({"ok": False, "error": str(exc)}, 403)

    @app.exception_handler(NotFound)
    async def _not_found(_, exc):
        return JSONResponse({"ok": False, "error": str(exc)}, 404)

    @app.exception_handler(Invalid)
    async def _bad_request(_, exc):
        return JSONResponse({"ok": False, "error": str(exc)}, 400)

    app.include_router(auth.build_router(settings))
    local_only = _local_only(settings)
    User_ = Depends(auth.current_user)
    DB = Depends(auth.get_db)

    # ---------- state ----------

    @app.get("/api/state")
    def state(project: str | None = None, user: User = User_, db: Session = DB):
        all_runs = runs_mod.list_runs()
        all_papers = papers_mod.list_papers(all_runs)
        if not settings.hosted:
            projects.adopt_unowned_papers(db, user, [p["slug"] for p in all_papers])
            _adopt_unowned_chats(db, user)
            db.flush()
        slugs = projects.visible_slugs(db, user, project)
        seen = (lambda slug: True) if slugs is None else (lambda slug: slug in slugs)
        chats = projects.visible_chats(db, user, project)
        return {
            "engine": workspace.engine.status() | {"restart_pending": workspace.queue.restart_pending},
            "runs": [r for r in all_runs if seen(r["slug"])],
            "papers": [p for p in all_papers if seen(p["slug"])],
            "queue": workspace.queue.visible(slugs),
            "chats": [c | _chat_meta(chats[c["id"]], user) for c in chat_mod.list_chats() if c["id"] in chats],
            "settings": workspace.public_settings(user.profile or {}, admin=user.is_admin or not settings.hosted),
            "workspace": str(REPO) if not settings.hosted else "",
            "me": user.public(), "mode": settings.mode, "project": project,
            "projects": [projects.summary(db, user, p) for p in projects.visible_projects(db, user)],
        }

    # ---------- projects ----------

    @app.get("/api/projects")
    def list_projects(user: User = User_, db: Session = DB):
        return {"projects": [projects.summary(db, user, p) for p in projects.visible_projects(db, user)]}

    @app.post("/api/projects")
    def create_project(p: dict = Body(...), user: User = User_, db: Session = DB):
        proj = projects.create(db, user, str(p.get("name", "")), str(p.get("description", "")))
        db.flush()
        return {"ok": True, "project": projects.summary(db, user, proj)}

    @app.get("/api/projects/{project_id}")
    def get_project(project_id: str, user: User = User_, db: Session = DB):
        return projects.summary(db, user, projects.require(db, user, project_id))

    @app.post("/api/projects/{project_id}/members")
    def add_member(project_id: str, p: dict = Body(...), user: User = User_, db: Session = DB):
        projects.add_member(db, user, project_id, str(p.get("email", "")), str(p.get("role", "editor")))
        db.flush()
        return {"ok": True, "project": projects.summary(db, user, projects.require(db, user, project_id))}

    @app.delete("/api/projects/{project_id}/members/{user_id}")
    def remove_member(project_id: str, user_id: str, user: User = User_, db: Session = DB):
        projects.remove_member(db, user, project_id, user_id)
        return {"ok": True}

    @app.get("/api/projects/{project_id}/activity")
    def activity(project_id: str, user: User = User_, db: Session = DB):
        projects.require(db, user, project_id)
        q = (select(AuditEvent, User).outerjoin(User, AuditEvent.user_id == User.id)
             .where(AuditEvent.project_id == project_id).order_by(AuditEvent.at.desc()).limit(200))
        return {"events": [{"at": e.at.isoformat(), "action": e.action, "target": e.target, "detail": e.detail,
                            "by": u.public() if u else None} for e, u in db.execute(q)]}

    # ---------- runs ----------

    @app.get("/api/runs/{run_id:path}")
    def get_run(run_id: str, user: User = User_, db: Session = DB):
        rid, _, sub = run_id.rpartition("/") if run_id.endswith(("/log", "/notebook")) else (run_id, "", "")
        _require_run(db, user, rid)
        if sub == "log":
            return {"log": runs_mod.log_tail(rid)}
        if sub == "notebook":
            return {"notebook_run": notebooks.status(rid)}
        data = runs_mod.read_run(rid)
        if data is None:
            raise NotFound("No such run.")
        executed = notebooks.output_path(rid)
        if executed.exists():
            data["notebook"] = runs_mod._notebook(executed)
        return data | {"notebook_run": notebooks.status(rid)}

    @app.post("/api/runs")
    def start_runs(p: dict = Body(...), user: User = User_, db: Session = DB):
        papers = p.get("papers") or ([p["paper"]] if p.get("paper") else [])
        if not papers:
            raise Invalid("Pick a paper first.")
        if workspace.engine.state != "ready":
            return JSONResponse({"ok": False, "error": "The pipeline engine is not ready yet."}, 409)
        for slug in papers:
            project_id = projects.require_paper(db, user, slug, "editor")
            workspace.queue.add(slug, bool(p.get("fresh")), user.id)
            audit(db, user, "run_queued", slug, project_id or None, fresh=bool(p.get("fresh")))
        workspace.queue.kick()
        return {"ok": True, "queued": papers}

    @app.post("/api/runs/{run_id:path}/stop")
    def stop_run(run_id: str, user: User = User_, db: Session = DB):
        slug, project_id = _require_run(db, user, run_id, "editor")
        audit(db, user, "run_stopped", slug, project_id or None)
        return runs_mod.stop(run_id)

    @app.post("/api/runs/{run_id:path}/notebook")
    def run_notebook(run_id: str, user: User = User_, db: Session = DB):
        slug, project_id = _require_run(db, user, run_id, "editor")
        try:
            job = notebooks.start(run_id, runs_mod.resolve(run_id))
        except ValueError as e:
            raise Invalid(str(e)) from None
        audit(db, user, "notebook_run", slug, project_id or None)
        return {"ok": True, "notebook_run": job}

    @app.post("/api/runs/{run_id:path}/resume")
    def resume_run(run_id: str, user: User = User_, db: Session = DB):
        slug, project_id = _require_run(db, user, run_id, "editor")
        if not run_id.startswith("live:"):
            raise Invalid("Only runs in r2c_runs can be resumed.")
        workspace.queue.add(slug, user_id=user.id)
        audit(db, user, "run_resumed", slug, project_id or None)
        workspace.queue.kick()
        return {"ok": True}

    @app.post("/api/queue/remove")
    def unqueue(p: dict = Body(...), user: User = User_, db: Session = DB):
        slug = str(p.get("paper", ""))
        projects.require_paper(db, user, slug, "editor")
        workspace.queue.remove(slug)
        return {"ok": True}

    # ---------- papers ----------

    @app.post("/api/papers")
    async def upload(request: Request, user: User = User_, db: Session = DB):
        if int(request.headers.get("content-length") or 0) > MAX_UPLOAD:
            raise Invalid("That file is larger than 60 MB.")
        project_id = request.headers.get("x-project") or _default_project(db, user)
        projects.require(db, user, project_id, "editor")
        res = papers_mod.save_upload(unquote(request.headers.get("x-filename") or ""), await request.body())
        if res.get("ok"):
            projects.add_paper(db, user, project_id, res["slug"])
        return res

    # ---------- settings and keys ----------

    @app.post("/api/settings")
    def save_settings(p: dict = Body(...), user: User = User_, db: Session = DB):
        prof = dict(user.profile or {})
        for k in ("profile", "prefs"):
            if isinstance(p.get(k), dict):
                prof[k] = {**prof.get(k, {}), **p[k]}
        if "onboarded" in p:
            prof["onboarded"] = bool(p["onboarded"])
        user.profile = prof
        if isinstance(prof.get("profile"), dict) and prof["profile"].get("name") and not user.name:
            user.name = str(prof["profile"]["name"])[:200]
        note = ""
        if any(k in p for k in ("keys", "model", "chat_model")):
            if not user.is_admin:
                raise Forbidden("Only admins can change keys and models.")
            note = workspace.apply_admin_settings(p)
            audit(db, user, "settings_changed", ",".join(k for k in ("keys", "model", "chat_model") if k in p))
        return {"ok": True, "note": note, "settings": workspace.public_settings(prof, admin=user.is_admin or not settings.hosted)}

    @app.post("/api/keys/test")
    def test_key(p: dict = Body(...), _: User = Depends(auth.require_admin)):
        return workspace.test_key(str(p.get("provider", "")), p.get("value"))

    @app.get("/api/keys/{provider}", dependencies=[local_only])
    def reveal_key(provider: str, _: User = Depends(auth.require_admin)):
        name = workspace.key_env(provider)
        return {"value": envfile.get(name) if name else ""}

    @app.post("/api/engine/restart")
    def restart_engine(_: User = Depends(auth.require_admin)):
        if runs_mod.live_drivers():
            return JSONResponse({"ok": False, "error": "A run is going. Restart after it finishes."}, 409)
        threading.Thread(target=workspace.engine.restart, daemon=True).start()
        return {"ok": True}

    @app.post("/api/open", dependencies=[local_only])
    def open_local(p: dict = Body(...), user: User = User_, db: Session = DB):
        run_id = str(p.get("run_id", ""))
        _require_run(db, user, run_id)
        d = runs_mod.resolve(run_id)
        target = {"folder": d, "notebook": d / "notebook.ipynb", "report": d / "REPORT.md"}.get(p.get("what"))
        if target is None or not target.exists():
            raise NotFound("That file does not exist yet.")
        report = d / "REPORT.md"
        cmd = ["open", str(target)] if p.get("what") != "folder" else ["open", "-R", str(report if report.exists() else d)]
        subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return {"ok": True}

    # ---------- chats ----------

    @app.post("/api/chats")
    def new_chat(p: dict = Body(...), user: User = User_, db: Session = DB):
        focus, papers = p.get("focus_run"), [str(s) for s in (p.get("papers") or [])]
        project_id = p.get("project")
        if focus:
            _, run_project = _require_run(db, user, focus)
            project_id = project_id or run_project
        for slug in papers:
            project_id = project_id or projects.require_paper(db, user, slug)
        project_id = project_id or _default_project(db, user)
        projects.require(db, user, project_id)
        visibility = "shared" if p.get("visibility") == "shared" else "private"
        c = chat_mod.create(focus, papers)
        db.add(ProjectChat(chat_id=c["id"], project_id=project_id, user_id=user.id, visibility=visibility))
        audit(db, user, "chat_started", c["id"], project_id, visibility=visibility)
        return c | {"project": project_id, "visibility": visibility}

    @app.get("/api/chats/{chat_id}")
    def get_chat(chat_id: str, user: User = User_, db: Session = DB):
        pc = projects.chat_access(db, user, chat_id)
        c = chat_mod.load(chat_id)
        if c is None:
            raise NotFound("No such conversation.")
        return c | _chat_meta(pc, user)

    @app.post("/api/chats/{chat_id}/focus")
    def focus_chat(chat_id: str, p: dict = Body(...), user: User = User_, db: Session = DB):
        projects.chat_access(db, user, chat_id)
        c = chat_mod.load(chat_id)
        if c is None:
            raise NotFound("No such conversation.")
        if "focus_run" in p:
            if p["focus_run"]:
                _require_run(db, user, p["focus_run"])
            c["focus_run"] = p["focus_run"]
            if p["focus_run"] and p["focus_run"] not in c["runs"]:
                c["runs"].append(p["focus_run"])
        if "papers" in p:
            for slug in p["papers"]:
                projects.require_paper(db, user, slug)
            c["papers"] = p["papers"]
        if "event" in p:
            c["messages"].append({"role": "event", "text": str(p["event"])[:500], "ts": chat_mod._now(),
                                  "run_id": c.get("focus_run")})
        chat_mod.save(c)
        return c

    @app.post("/api/chats/{chat_id}/share")
    def share_chat(chat_id: str, p: dict = Body(...), user: User = User_, db: Session = DB):
        pc = projects.set_chat_visibility(db, user, chat_id, str(p.get("visibility", "")))
        return {"ok": True} | _chat_meta(pc, user)

    @app.post("/api/chats/{chat_id}/delete")
    def delete_chat(chat_id: str, user: User = User_, db: Session = DB):
        pc = projects.chat_access(db, user, chat_id)
        if pc.user_id != user.id and not user.is_admin:
            raise Forbidden("Only the person who started this conversation can delete it.")
        chat_mod.delete(chat_id)
        db.delete(pc)
        return {"ok": True}

    @app.post("/api/chats/{chat_id}/message")
    def message(chat_id: str, p: dict = Body(...), user: User = User_, db: Session = DB):
        pc = projects.chat_access(db, user, chat_id)
        audit(db, user, "chat_message", chat_id, pc.project_id)
        scope = projects.visible_slugs(db, user, pc.project_id)
        author = {"id": user.id, "name": user.name or user.email}
        return _stream(chat_id, str(p.get("text", "")), workspace.user_settings(user.profile or {}), scope, author)

    # ---------- web app ----------

    @app.get("/{path:path}", include_in_schema=False)
    def static(path: str):
        root = WEB_DIR.resolve()
        target = (root / (path or "index.html")).resolve()
        if root not in target.parents or not target.is_file():
            target = root / "index.html"
        media = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        return FileResponse(target, media_type=media, headers={"Cache-Control": "no-store"})

    return app


# ---------- helpers ----------

def _local_only(settings: Settings):
    def check():
        if settings.hosted:
            raise HTTPException(404, "Not available on the hosted app.")
    return Depends(check)


def _require_run(db: Session, user: User, run_id: str, at_least: str = "viewer") -> tuple[str, str]:
    d = runs_mod.resolve(run_id)
    if d is None:
        raise NotFound("No such run.")
    slug = runs_mod._slug_of(d)
    return slug, projects.require_paper(db, user, slug, at_least)


def _default_project(db: Session, user: User) -> str:
    mine = projects.visible_projects(db, user)
    if not mine:
        raise Invalid("Create a project first.")
    return mine[0].id


def _chat_meta(pc: ProjectChat, user: User) -> dict:
    return {"project": pc.project_id, "visibility": pc.visibility, "mine": pc.user_id == user.id,
            "by": {"id": pc.user.id, "name": pc.user.name or pc.user.email}}


def _adopt_unowned_chats(db: Session, user: User) -> None:
    """Local mode: conversations saved before projects existed go into the first project."""
    known = set(db.scalars(select(ProjectChat.chat_id)))
    project_id = None
    for c in chat_mod.list_chats():
        if c["id"] not in known:
            project_id = project_id or _default_project(db, user)
            db.add(ProjectChat(chat_id=c["id"], project_id=project_id, user_id=user.id, visibility="private"))


def _stream(chat_id: str, text: str, user_settings: dict, scope: set[str] | None, author: dict) -> StreamingResponse:
    events: queue_mod.Queue = queue_mod.Queue()

    def work() -> None:
        try:
            chat_mod.reply(chat_id, text, user_settings, events.put, scope, author)
        finally:
            events.put(None)

    threading.Thread(target=work, daemon=True).start()

    def gen():
        while (e := events.get()) is not None:
            yield f"data: {json.dumps(e)}\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream", headers={"Cache-Control": "no-store"})

