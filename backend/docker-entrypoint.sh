#!/usr/bin/env sh
set -eu

PORT="${PORT:-8011}"
UVICORN_WORKERS="${UVICORN_WORKERS:-2}"

echo "[silentra] Running pre-flight security check and database initialization..."
python -m app.init_db

echo "[silentra] Starting Uvicorn on 0.0.0.0:${PORT} with ${UVICORN_WORKERS} worker(s)..."
exec uvicorn app.main:app \
  --host 0.0.0.0 \
  --port "${PORT}" \
  --workers "${UVICORN_WORKERS}" \
  --proxy-headers \
  --forwarded-allow-ips="*" \
  --no-server-header
