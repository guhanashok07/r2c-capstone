"""Who is asking: single sign-on in hosted mode, the machine's owner in local mode.

Hosted mode signs people in with OpenID Connect (Google, Microsoft, or any
OIDC issuer such as a university or company SSO) and keeps them signed in
with a signed, http-only session cookie. Local mode has one person, who is
the admin, and refuses requests that do not come from this machine.
"""

from __future__ import annotations

import re
from collections.abc import Iterator

from authlib.integrations.starlette_client import OAuth, OAuthError
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware

from db import Database, User, audit, now
from settings import Settings

LOCAL_EMAIL = "you@this-computer"
UNSAFE = {"POST", "PUT", "PATCH", "DELETE"}
LOCAL_HOST = re.compile(r"^(127\.0\.0\.1|localhost)(:\d+)?$")


# ---------- dependencies ----------

def get_db(request: Request) -> Iterator[Session]:
    db: Database = request.app.state.db
    with db.session() as s:
        try:
            yield s
            s.commit()
        except Exception:
            s.rollback()
            raise


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    settings: Settings = request.app.state.settings
    if not settings.hosted:
        user = db.scalar(select(User).where(User.email == LOCAL_EMAIL))
        if user is None:
            user = User(email=LOCAL_EMAIL, name="You", is_admin=True)
            db.add(user)
            db.flush()
        return user
    uid = request.session.get("uid")
    user = db.get(User, uid) if uid else None
    if user is None:
        raise HTTPException(401, "Sign in to continue.")
    return user


def require_admin(user: User = Depends(current_user)) -> User:
    if not user.is_admin:
        raise HTTPException(403, "Only admins can do that.")
    return user


# ---------- request guard ----------

class RequestGuard(BaseHTTPMiddleware):
    """Blocks cross-site requests and adds security headers.

    Every state-changing request must carry the X-R2C header, which browsers
    only allow same-origin scripts to set, and a matching Origin when one is
    sent. Local mode also refuses any Host other than this machine, which
    stops DNS-rebinding pages from reaching the local API.
    """

    def __init__(self, app, settings: Settings) -> None:
        super().__init__(app)
        self.settings = settings

    async def dispatch(self, request: Request, call_next):
        from fastapi.responses import JSONResponse

        host = request.headers.get("host", "")
        if not self.settings.hosted and not LOCAL_HOST.match(host):
            return JSONResponse({"error": "Forbidden"}, 403)
        if request.method in UNSAFE and request.url.path.startswith("/api/"):
            origin = request.headers.get("origin")
            expected = self.settings.public_url or f"http://{host}"
            if request.headers.get("x-r2c") != "1" or (origin and origin != expected):
                return JSONResponse({"error": "Cross-site request refused."}, 403)
        response = await call_next(request)
        h = response.headers
        h.setdefault("X-Content-Type-Options", "nosniff")
        h.setdefault("X-Frame-Options", "DENY")
        h.setdefault("Referrer-Policy", "same-origin")
        h.setdefault("Content-Security-Policy",
                     "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; "
                     "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; "
                     "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com data:; "
                     "img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'")
        if self.settings.hosted:
            h.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        return response


# ---------- sign-in routes ----------

def build_router(settings: Settings) -> APIRouter:
    router = APIRouter()
    oauth = OAuth()
    for p in settings.oidc:
        oauth.register(p.id, client_id=p.client_id, client_secret=p.client_secret,
                       server_metadata_url=p.metadata_url, client_kwargs={"scope": "openid email profile"})

    @router.get("/api/auth/providers")
    def providers():
        return {"mode": settings.mode, "providers": [{"id": p.id, "label": p.label} for p in settings.oidc]}

    @router.get("/api/me")
    def me(user: User = Depends(current_user)):
        return {"user": user.public(), "mode": settings.mode}

    if not settings.hosted:
        return router

    @router.get("/auth/login/{provider}")
    async def login(provider: str, request: Request):
        client = oauth.create_client(provider)
        if client is None:
            raise HTTPException(404, "Unknown sign-in provider.")
        return await client.authorize_redirect(request, f"{settings.public_url}/auth/callback/{provider}")

    @router.get("/auth/callback/{provider}")
    async def callback(provider: str, request: Request, db: Session = Depends(get_db)):
        client = oauth.create_client(provider)
        if client is None:
            raise HTTPException(404, "Unknown sign-in provider.")
        try:
            token = await client.authorize_access_token(request)
        except OAuthError:
            return RedirectResponse("/?signin=failed", 303)
        info = token.get("userinfo") or {}
        email = (info.get("email") or "").strip().lower()
        if not email or info.get("email_verified") is False:
            return RedirectResponse("/?signin=unverified", 303)
        if settings.allowed_domains and email.rsplit("@", 1)[-1] not in settings.allowed_domains:
            return RedirectResponse("/?signin=domain", 303)
        user = db.scalar(select(User).where(User.email == email))
        if user is None:
            user = User(email=email)
            db.add(user)
        user.name = user.name or (info.get("name") or "")[:200]
        user.is_admin = email in settings.admin_emails
        user.last_seen_at = now()
        db.flush()
        audit(db, user, "signed_in", provider)
        request.session.clear()
        request.session["uid"] = user.id
        return RedirectResponse("/", 303)

    @router.post("/api/auth/logout")
    def logout(request: Request):
        request.session.clear()
        return {"ok": True}

    return router
