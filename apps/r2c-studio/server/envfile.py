"""Read and update the repo's .env without disturbing its comments.

R2C's own scripts and r2c-start.sh read this file, so Studio writes keys and
the model here rather than keeping a second copy.
"""

from __future__ import annotations

import re
import threading

from config import ENV_FILE

_LINE = re.compile(r'^\s*(#\s*)?(export\s+)?([A-Z0-9_]+)\s*=\s*"?([^"\n]*?)"?\s*$')
_lock = threading.Lock()


def read() -> dict[str, str]:
    """Active (uncommented) KEY=value pairs."""
    out: dict[str, str] = {}
    if not ENV_FILE.exists():
        return out
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        m = _LINE.match(line)
        if m and not m.group(1):
            out[m.group(3)] = m.group(4).strip()
    return out


def get(key: str, default: str = "") -> str:
    return read().get(key, default)


def set_values(values: dict[str, str | None]) -> None:
    """Set or clear keys. An existing line (commented or not) is rewritten in
    place; new keys are appended. None or "" comments the key out."""
    with _lock:
        lines = ENV_FILE.read_text(encoding="utf-8").splitlines() if ENV_FILE.exists() else []
        active: dict[str, list[int]] = {}
        commented: dict[str, int] = {}
        for i, line in enumerate(lines):
            m = _LINE.match(line)
            if not m or m.group(3) not in values:
                continue
            if m.group(1):
                commented.setdefault(m.group(3), i)
            else:
                active.setdefault(m.group(3), []).append(i)
        appended = []
        for key, value in values.items():
            value = (value or "").strip()
            if value:
                # Rewrite the first active line (or the first commented
                # example), and comment out any active duplicates.
                slots = active.get(key, [])
                target = slots[0] if slots else commented.get(key)
                if target is None:
                    appended.append(f'export {key}="{value}"')
                else:
                    lines[target] = f'export {key}="{value}"'
                for dup in slots[1:]:
                    lines[dup] = "# " + lines[dup].lstrip()
            else:
                for idx in active.get(key, []):
                    lines[idx] = "# " + lines[idx].lstrip()
        lines.extend(appended)
        ENV_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
