"""Access control and request-guard tests for the Studio API.

Run: frontend/studio/.venv/bin/python -m pytest frontend/studio/tests -q
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "server"))

import api  # noqa: E402
import auth  # noqa: E402
import chat as chat_mod  # noqa: E402
import papers as papers_mod  # noqa: E402
import runs as runs_mod  # noqa: E402
import workspace  # noqa: E402
from db import Membership, Project, ProjectPaper, User  # noqa: E402
from settings import Settings  # noqa: E402

PUBLIC = "https://studio.test"
H = {"X-R2C": "1", "Origin": PUBLIC, "Host": "studio.test"}


@pytest.fixture()
def env(tmp_path, monkeypatch):
    papers, runs, history, chats = (tmp_path / n for n in ("papers", "runs", "history", "chats"))
    for d in (papers, runs, history, chats):
        d.mkdir()
    monkeypatch.setattr(papers_mod, "PAPERS_DIR", papers)
    monkeypatch.setattr(runs_mod, "REPO", tmp_path)
    monkeypatch.setattr(runs_mod, "RUNS_DIR", runs)
    monkeypatch.setattr(runs_mod, "HISTORY_DIR", history)
    monkeypatch.setattr(chat_mod, "CHATS_DIR", chats)
    monkeypatch.setattr(runs_mod, "live_drivers", lambda: {})
    monkeypatch.setattr(workspace.engine, "state", "ready")
    monkeypatch.setattr(workspace.queue, "kick", lambda: None)
    monkeypatch.setattr(workspace.queue, "items", [])

    for slug in ("alpha", "beta"):
        (papers / f"{slug}.md").write_text(f"# {slug.title()} paper\n")
        (runs / slug / ".pipeline").mkdir(parents=True)
        (runs / slug / ".pipeline" / "progress.json").write_text(json.dumps({"slug": slug}))

    settings = Settings(mode="hosted", public_url=PUBLIC, secret_key="x" * 40,
                        database_url=f"sqlite:///{tmp_path / 'studio.db'}")
    app = api.create_app(settings)
    with app.state.db.session() as db:
        ann, ben, cy = User(email="ann@x.org"), User(email="ben@x.org"), User(email="cy@x.org")
        db.add_all([ann, ben, cy])
        db.flush()
        pa, pb = Project(name="A", created_by=ann.id), Project(name="B", created_by=ben.id)
        db.add_all([pa, pb])
        db.flush()
        db.add_all([Membership(project_id=pa.id, user_id=ann.id, role="owner"),
                    Membership(project_id=pa.id, user_id=cy.id, role="viewer"),
                    Membership(project_id=pb.id, user_id=ben.id, role="owner"),
                    ProjectPaper(slug="alpha", project_id=pa.id), ProjectPaper(slug="beta", project_id=pb.id)])
        db.commit()
        ids = {"ann": ann.id, "ben": ben.id, "cy": cy.id, "A": pa.id, "B": pb.id}

    who = {"user": None}

    def fake_user():
        if who["user"] is None:
            raise auth.HTTPException(401, "Sign in to continue.")
        with app.state.db.session() as db:
            return db.get(User, ids[who["user"]])

    app.dependency_overrides[auth.current_user] = fake_user
    client = TestClient(app, base_url=PUBLIC)

    def as_(name):
        who["user"] = name
        return client

    return as_, ids


def test_signed_out_is_refused(env):
    as_, _ = env
    assert as_(None).get("/api/state").status_code == 401


def test_cross_site_post_is_refused(env):
    as_, _ = env
    c = as_("ann")
    assert c.post("/api/projects", json={"name": "x"}, headers={"Host": "studio.test"}).status_code == 403
    bad_origin = {**H, "Origin": "https://evil.test"}
    assert c.post("/api/projects", json={"name": "x"}, headers=bad_origin).status_code == 403
    assert c.post("/api/projects", json={"name": "x"}, headers=H).status_code == 200


def test_people_only_see_their_projects(env):
    as_, ids = env
    r = as_("ann").get("/api/state", headers=H)
    assert r.status_code == 200, r.text
    s = r.json()
    assert [p["slug"] for p in s["papers"]] == ["alpha"]
    assert {r["slug"] for r in s["runs"]} == {"alpha"}
    assert [p["name"] for p in s["projects"]] == ["A"]
    assert as_("ann").get(f"/api/projects/{ids['B']}", headers=H).status_code == 403
    assert as_("ann").get("/api/runs/live:beta", headers=H).status_code == 403


def test_run_needs_editor(env):
    as_, _ = env
    assert as_("cy").post("/api/runs", json={"papers": ["alpha"]}, headers=H).status_code == 403
    assert as_("ann").post("/api/runs", json={"papers": ["beta"]}, headers=H).status_code == 403
    assert as_("ann").post("/api/runs", json={"papers": ["alpha"]}, headers=H).json()["ok"] is True


def test_keys_are_admin_only_and_never_revealed_when_hosted(env):
    as_, _ = env
    r = as_("ann").post("/api/settings", json={"model": "google/gemini-2.5-flash"}, headers=H)
    assert r.status_code == 403
    assert as_("ann").get("/api/keys/google", headers=H).status_code in (403, 404)


def test_private_and_shared_chats(env):
    as_, ids = env
    private = as_("ann").post("/api/chats", json={"project": ids["A"]}, headers=H).json()
    shared = as_("ann").post("/api/chats", json={"project": ids["A"], "visibility": "shared"}, headers=H).json()
    assert as_("cy").get(f"/api/chats/{private['id']}", headers=H).status_code == 403
    assert as_("cy").get(f"/api/chats/{shared['id']}", headers=H).status_code == 200
    assert as_("ben").get(f"/api/chats/{shared['id']}", headers=H).status_code == 403
    assert as_("cy").post(f"/api/chats/{shared['id']}/delete", headers=H).status_code == 403


def test_upload_never_overwrites(env):
    as_, ids = env
    h = {**H, "X-Filename": "alpha.md", "X-Project": ids["A"]}
    r = as_("ann").post("/api/papers", content=b"# New alpha\n", headers=h).json()
    assert r["ok"] and r["slug"] == "alpha-2"
    assert as_("ann").post("/api/papers", content=b"# x\n", headers={**h, "X-Project": ids["B"]}).status_code == 403


def test_activity_is_recorded(env):
    as_, ids = env
    as_("ann").post("/api/runs", json={"papers": ["alpha"]}, headers=H)
    events = as_("cy").get(f"/api/projects/{ids['A']}/activity", headers=H).json()["events"]
    assert events[0]["action"] == "run_queued" and events[0]["by"]["email"] == "ann@x.org"


def test_chat_tools_only_read_visible_runs(env):
    scope = {"alpha"}
    runs = json.loads(chat_mod.run_tool("list_runs", {}, scope))
    assert [r["id"] for r in runs] == ["live:alpha"]
    assert "not in a project" in chat_mod.run_tool("get_run_overview", {"run_id": "live:beta"}, scope)
    assert "not in a project" in chat_mod.run_tool("read_paper", {"paper": "beta"}, scope)
    assert "Beta paper" not in chat_mod.system_prompt({}, workspace.user_settings({}), scope)


def test_notebook_run_needs_editor_and_a_notebook(env):
    as_, _ = env
    assert as_("cy").post("/api/runs/live:alpha/notebook", headers=H).status_code == 403
    r = as_("ann").post("/api/runs/live:alpha/notebook", headers=H)
    assert r.status_code == 400 and "no notebook" in r.json()["error"]
    assert as_("cy").get("/api/runs/live:alpha/notebook", headers=H).json() == {"notebook_run": None}


def test_only_the_starter_can_share_a_conversation(env):
    as_, ids = env
    c = as_("ann").post("/api/chats", json={"project": ids["A"]}, headers=H).json()
    assert as_("cy").get(f"/api/chats/{c['id']}", headers=H).status_code == 403
    assert as_("ann").post(f"/api/chats/{c['id']}/share", json={"visibility": "shared"}, headers=H).json()["visibility"] == "shared"
    seen = as_("cy").get("/api/state", headers=H).json()["chats"]
    assert [(x["id"], x["mine"], x["by"]["name"]) for x in seen] == [(c["id"], False, "ann@x.org")]
    assert as_("cy").post(f"/api/chats/{c['id']}/share", json={"visibility": "private"}, headers=H).status_code == 403
    as_("ann").post(f"/api/chats/{c['id']}/share", json={"visibility": "private"}, headers=H)
    assert as_("cy").get("/api/state", headers=H).json()["chats"] == []


def test_non_admins_do_not_get_key_details(env):
    as_, _ = env
    keys = as_("ann").get("/api/state", headers=H).json()["settings"]["keys"]
    assert all(set(k) == {"set"} for k in keys.values())
