"""Projects, membership, and the access rules every API route goes through.

A project owns papers. A person can see a paper, its runs, and the shared
conversations about it when they are a member of the paper's project. Admins
can see everything.
"""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from db import ROLES, Membership, Project, ProjectChat, ProjectPaper, User, audit
from errors import Forbidden, Invalid, NotFound




def _rank(role: str) -> int:
    return ROLES.index(role) if role in ROLES else -1


def role_in(db: Session, user: User, project_id: str) -> str | None:
    m = db.get(Membership, (project_id, user.id))
    if m:
        return m.role
    return "owner" if user.is_admin and db.get(Project, project_id) else None


def require(db: Session, user: User, project_id: str, at_least: str = "viewer") -> Project:
    project = db.get(Project, project_id)
    if project is None:
        raise NotFound("No such project.")
    if _rank(role_in(db, user, project_id) or "") < _rank(at_least):
        raise Forbidden("You do not have access to this project.")
    return project


def visible_projects(db: Session, user: User) -> list[Project]:
    if user.is_admin:
        return list(db.scalars(select(Project).order_by(Project.created_at)))
    q = select(Project).join(Membership).where(Membership.user_id == user.id).order_by(Project.created_at)
    return list(db.scalars(q))


def summary(db: Session, user: User, p: Project) -> dict:
    return {
        "id": p.id, "name": p.name, "description": p.description,
        "created_at": p.created_at.isoformat(), "created_by": p.created_by,
        "role": role_in(db, user, p.id),
        "papers": sorted(pp.slug for pp in p.papers),
        "members": [{"user": m.user.public(), "role": m.role} for m in p.members],
    }


def create(db: Session, user: User, name: str, description: str = "") -> Project:
    name = name.strip()[:200]
    if not name:
        raise Invalid("Give the project a name.")
    p = Project(name=name, description=description.strip()[:2000], created_by=user.id)
    db.add(p)
    db.flush()
    db.add(Membership(project_id=p.id, user_id=user.id, role="owner"))
    audit(db, user, "project_created", p.name, p.id)
    return p


def add_member(db: Session, actor: User, project_id: str, email: str, role: str) -> Membership:
    require(db, actor, project_id, "owner")
    if role not in ROLES:
        raise Invalid("Unknown role.")
    email = email.strip().lower()
    if "@" not in email:
        raise Invalid("Enter an email address.")
    member = db.scalar(select(User).where(User.email == email))
    if member is None:
        # Invited people get an account now and fill in their name on first sign-in.
        member = User(email=email, name="")
        db.add(member)
        db.flush()
    m = db.get(Membership, (project_id, member.id)) or Membership(project_id=project_id, user_id=member.id)
    m.role = role
    db.add(m)
    audit(db, actor, "member_added", email, project_id, role=role)
    return m


def remove_member(db: Session, actor: User, project_id: str, user_id: str) -> None:
    require(db, actor, project_id, "owner")
    m = db.get(Membership, (project_id, user_id))
    if m is None:
        return
    owners = [x for x in m.project.members if x.role == "owner"]
    if m.role == "owner" and len(owners) == 1:
        raise Invalid("A project needs at least one owner.")
    db.delete(m)
    audit(db, actor, "member_removed", m.user.email, project_id)


# ---------- papers, runs and chats ----------

def paper_project(db: Session, slug: str) -> str | None:
    pp = db.get(ProjectPaper, slug)
    return pp.project_id if pp else None


def visible_slugs(db: Session, user: User, project_id: str | None = None) -> set[str] | None:
    """Paper slugs this person may see. None means no filter (an admin with no project picked)."""
    if project_id:
        require(db, user, project_id)
        return set(db.scalars(select(ProjectPaper.slug).where(ProjectPaper.project_id == project_id)))
    if user.is_admin:
        return None
    ids = [p.id for p in visible_projects(db, user)]
    return set(db.scalars(select(ProjectPaper.slug).where(ProjectPaper.project_id.in_(ids))))


def require_paper(db: Session, user: User, slug: str, at_least: str = "viewer") -> str:
    project_id = paper_project(db, slug)
    if project_id is None:
        if user.is_admin:
            return ""
        raise NotFound("No such paper.")
    require(db, user, project_id, at_least)
    return project_id


def add_paper(db: Session, user: User, project_id: str, slug: str) -> None:
    require(db, user, project_id, "editor")
    db.merge(ProjectPaper(slug=slug, project_id=project_id, added_by=user.id))
    audit(db, user, "paper_added", slug, project_id)


def chat_access(db: Session, user: User, chat_id: str) -> ProjectChat:
    pc = db.get(ProjectChat, chat_id)
    if pc is None:
        raise NotFound("No such conversation.")
    if pc.user_id == user.id or user.is_admin:
        return pc
    if pc.visibility == "shared" and role_in(db, user, pc.project_id):
        return pc
    raise Forbidden("You do not have access to this conversation.")


def visible_chats(db: Session, user: User, project_id: str | None) -> dict[str, ProjectChat]:
    """Conversations this person can open: their own, plus ones shared with their projects."""
    q = select(ProjectChat)
    if project_id:
        q = q.where(ProjectChat.project_id == project_id)
    return {pc.chat_id: pc for pc in db.scalars(q)
            if pc.user_id == user.id or (pc.visibility == "shared" and role_in(db, user, pc.project_id))}


def set_chat_visibility(db: Session, user: User, chat_id: str, visibility: str) -> ProjectChat:
    pc = chat_access(db, user, chat_id)
    if pc.user_id != user.id:
        raise Forbidden("Only the person who started this conversation can share it.")
    if visibility not in ("private", "shared"):
        raise Invalid("Unknown visibility.")
    if pc.visibility != visibility:
        pc.visibility = visibility
        audit(db, user, "chat_shared" if visibility == "shared" else "chat_unshared", chat_id, pc.project_id)
    return pc


def adopt_unowned_papers(db: Session, user: User, slugs: list[str]) -> None:
    """Local mode: papers already in input_papers/ go into the person's first project."""
    missing = [s for s in slugs if db.get(ProjectPaper, s) is None]
    if not missing:
        return
    projects = visible_projects(db, user)
    project = projects[0] if projects else create(db, user, "My workspace", "Papers already in this folder.")
    for slug in missing:
        db.add(ProjectPaper(slug=slug, project_id=project.id, added_by=user.id))
