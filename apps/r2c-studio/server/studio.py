"""R2C Studio: start the server behind the app.

    frontend/studio/.venv/bin/python frontend/studio/server/studio.py

Local mode (default) serves http://127.0.0.1:5180 for the person at this
machine. Hosted mode (R2C_STUDIO_MODE=hosted) serves the public app behind
single sign-on. See frontend/studio/README.md.
"""

from __future__ import annotations

import sys
import threading
import webbrowser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import uvicorn  # noqa: E402

import settings as settings_mod  # noqa: E402
from api import create_app  # noqa: E402


def main() -> None:
    settings = settings_mod.load()
    app = create_app(settings)
    url = settings.public_url or f"http://{settings.host}:{settings.port}/"
    print(f"R2C Studio ({settings.mode}) running at {url}  (Ctrl+C to stop)")
    if not settings.hosted and "--no-browser" not in sys.argv:
        threading.Timer(1.5, lambda: webbrowser.open(url)).start()
    uvicorn.run(app, host=settings.host, port=settings.port, log_level="warning",
                proxy_headers=settings.hosted, forwarded_allow_ips="*" if settings.hosted else None)


if __name__ == "__main__":
    main()
