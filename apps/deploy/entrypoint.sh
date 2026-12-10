#!/bin/sh
# Keeps everything the app writes on the persistent volume. The pipeline and
# Studio write next to the code (r2c_runs/, input_papers/, .studio/, .env), so
# those paths become links into $DATA_DIR. Pipeline code is not changed.
set -eu

DATA_DIR="${DATA_DIR:-/data}"
mkdir -p "$DATA_DIR/r2c_runs" "$DATA_DIR/input_papers" "$DATA_DIR/studio"
touch "$DATA_DIR/.env"

for name in r2c_runs input_papers; do
  if [ -d "/app/$name" ] && [ ! -L "/app/$name" ]; then
    cp -rn "/app/$name/." "$DATA_DIR/$name/" 2>/dev/null || true
    rm -rf "/app/$name"
  fi
  ln -sfn "$DATA_DIR/$name" "/app/$name"
done
rm -rf /app/.studio && ln -sfn "$DATA_DIR/studio" /app/.studio
rm -f /app/.env && ln -sfn "$DATA_DIR/.env" /app/.env

chown -R r2c:r2c "$DATA_DIR"
chmod 600 "$DATA_DIR/.env"

exec setpriv --reuid=r2c --regid=r2c --init-groups \
  env HOME=/home/r2c python /app/frontend/studio/server/studio.py --no-browser
