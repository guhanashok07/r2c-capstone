#!/usr/bin/env bash
# Copy R2C Studio and its deploy files into an R2C engine checkout.
# Studio drives the real pipeline, so it must live at <engine>/frontend/studio.
#
# Usage: apps/install-into-engine.sh /path/to/research2code
set -euo pipefail
ENGINE="${1:?Give the path to a research2code checkout}"
HERE="$(cd "$(dirname "$0")" && pwd)"
test -f "$ENGINE/scripts/run_pipeline.py" || { echo "Not an R2C engine checkout: $ENGINE" >&2; exit 1; }
mkdir -p "$ENGINE/frontend"
rsync -a --exclude .venv --exclude __pycache__ "$HERE/r2c-studio/" "$ENGINE/frontend/studio/"
rsync -a "$HERE/deploy/" "$ENGINE/frontend/deploy/"
echo "Installed into $ENGINE/frontend. Next, from $ENGINE:"
echo "  python3 -m venv frontend/studio/.venv"
echo "  frontend/studio/.venv/bin/pip install -r frontend/studio/requirements.txt -r requirements.txt"
echo "  frontend/studio/.venv/bin/python frontend/studio/server/studio.py"
