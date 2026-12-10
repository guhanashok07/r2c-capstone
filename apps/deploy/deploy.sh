#!/bin/bash
# Deploys R2C Studio to Fly.io from a clean copy of only what the app needs.
# .env, r2c_runs/, input_papers/, .studio/ and .pm/ are never copied.
#
#   frontend/deploy/deploy.sh            deploy (creates the app and volume the first time)
#   frontend/deploy/deploy.sh --local    build and run the image on this computer instead
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../.." && pwd)"
CONFIG="$REPO/frontend/deploy/fly.toml"
APP="${R2C_FLY_APP:-$(sed -n 's/^app = "\(.*\)"/\1/p' "$CONFIG")}"
REGION="$(sed -n 's/^primary_region = "\(.*\)"/\1/p' "$CONFIG")"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

echo "Staging a clean copy in $STAGE"
cd "$REPO"
rsync -a --exclude node_modules --exclude __pycache__ --exclude '.DS_Store' \
  scripts schemas .opencode docs paradigms example_output requirements.txt pyproject.toml "$STAGE/"
mkdir -p "$STAGE/frontend"
rsync -a --exclude .venv --exclude __pycache__ --exclude tests --exclude '.DS_Store' frontend/studio frontend/deploy "$STAGE/frontend/"
if grep -rlE '(AIza|sk-[A-Za-z0-9]{20}|sk-ant-)[A-Za-z0-9_-]{20,}' "$STAGE" >/dev/null 2>&1; then
  echo "Stopped: something in the staged copy looks like an API key." >&2
  exit 1
fi

if [ "${1:-}" = "--local" ]; then
  docker build -f "$STAGE/frontend/deploy/Dockerfile" -t r2c-studio "$STAGE"
  exit 0
fi

if ! fly status --app "$APP" >/dev/null 2>&1; then
  echo "Creating app $APP and its volume in $REGION"
  fly apps create "$APP"
  fly volumes create r2c_data --app "$APP" --region "$REGION" --size 10 --yes
  fly secrets set --stage --app "$APP" \
    R2C_STUDIO_SECRET_KEY="$(openssl rand -hex 32)" \
    R2C_STUDIO_PUBLIC_URL="https://$APP.fly.dev"
  echo
  echo "Created $APP. Before the first deploy, set sign-in and admins (see frontend/deploy/README.md):"
  echo "  fly secrets set --stage --app $APP R2C_OIDC_PROVIDERS=google R2C_OIDC_GOOGLE_CLIENT_ID=... R2C_OIDC_GOOGLE_CLIENT_SECRET=... R2C_STUDIO_ADMIN_EMAILS=you@example.com"
  echo "Then run this script again."
  exit 0
fi
fly deploy "$STAGE" --config "$STAGE/frontend/deploy/fly.toml" --app "$APP" --ha=false
