"""Deployment settings for R2C Studio, read from the environment.

Local mode (the default) is one person on their own machine: no sign-in, the
server binds to 127.0.0.1, and that person is the admin. Hosted mode puts the
app on the internet behind single sign-on (OpenID Connect). Values come from
the process environment first, then the repo's .env file.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field

import envfile
from config import STATE_DIR, STUDIO_PORT

# Well-known OIDC discovery documents, so most deployments only set an id and secret.
KNOWN_ISSUERS = {
    "google": ("Google", "https://accounts.google.com/.well-known/openid-configuration"),
    "microsoft": ("Microsoft", "https://login.microsoftonline.com/{tenant}/v2.0/.well-known/openid-configuration"),
}


@dataclass(frozen=True)
class OIDCProvider:
    id: str
    label: str
    metadata_url: str
    client_id: str
    client_secret: str


@dataclass(frozen=True)
class Settings:
    mode: str = "local"                       # local | hosted
    host: str = "127.0.0.1"
    port: int = STUDIO_PORT
    public_url: str = ""                      # https://studio.example.org in hosted mode
    secret_key: str = ""
    database_url: str = f"sqlite:///{STATE_DIR / 'studio.db'}"
    admin_emails: frozenset[str] = frozenset()
    allowed_domains: frozenset[str] = frozenset()   # empty means any verified email may sign in
    oidc: tuple[OIDCProvider, ...] = field(default_factory=tuple)

    @property
    def hosted(self) -> bool:
        return self.mode == "hosted"


def _csv(value: str) -> frozenset[str]:
    return frozenset(v.strip().lower() for v in value.split(",") if v.strip())


def load() -> Settings:
    file_env = envfile.read()

    def get(name: str, default: str = "") -> str:
        return os.environ.get(name) or file_env.get(name) or default

    mode = get("R2C_STUDIO_MODE", "local").lower()
    if mode not in ("local", "hosted"):
        raise RuntimeError("R2C_STUDIO_MODE must be 'local' or 'hosted'.")

    providers = []
    for pid in sorted(_csv(get("R2C_OIDC_PROVIDERS"))):
        prefix = f"R2C_OIDC_{pid.upper()}_"
        label, url = KNOWN_ISSUERS.get(pid, (pid.title(), ""))
        url = get(prefix + "METADATA_URL", url).replace("{tenant}", get(prefix + "TENANT", "organizations"))
        client_id, secret = get(prefix + "CLIENT_ID"), get(prefix + "CLIENT_SECRET")
        if not (url and client_id and secret):
            raise RuntimeError(f"Sign-in provider '{pid}' needs {prefix}CLIENT_ID, {prefix}CLIENT_SECRET"
                               f"{'' if pid in KNOWN_ISSUERS else ' and ' + prefix + 'METADATA_URL'}.")
        providers.append(OIDCProvider(pid, get(prefix + "LABEL", label), url, client_id, secret))

    s = Settings(
        mode=mode,
        host=get("R2C_STUDIO_HOST", "0.0.0.0" if mode == "hosted" else "127.0.0.1"),
        port=int(get("PORT") or get("R2C_STUDIO_PORT") or STUDIO_PORT),
        public_url=get("R2C_STUDIO_PUBLIC_URL").rstrip("/"),
        secret_key=get("R2C_STUDIO_SECRET_KEY"),
        database_url=get("R2C_STUDIO_DATABASE_URL", Settings.database_url),
        admin_emails=_csv(get("R2C_STUDIO_ADMIN_EMAILS")),
        allowed_domains=_csv(get("R2C_STUDIO_ALLOWED_DOMAINS")),
        oidc=tuple(providers),
    )
    if s.hosted:
        if len(s.secret_key) < 32:
            raise RuntimeError("Hosted mode needs R2C_STUDIO_SECRET_KEY (at least 32 random characters).")
        if not s.oidc:
            raise RuntimeError("Hosted mode needs at least one sign-in provider in R2C_OIDC_PROVIDERS.")
        if not s.public_url.startswith("https://"):
            raise RuntimeError("Hosted mode needs R2C_STUDIO_PUBLIC_URL to be an https:// address.")
    return s
