#!/usr/bin/env bash
# Start Nigar Studio.  Usage: ./run.sh [host:port]   (default 127.0.0.1:8000)
set -euo pipefail
cd "$(dirname "$0")"
[ -f .venv/bin/activate ] || { echo "Run ./setup.sh first" >&2; exit 1; }
. .venv/bin/activate
python manage.py migrate --noinput >/dev/null || { echo "ERROR: database migration failed. Check .env." >&2; exit 1; }
exec python manage.py runserver "${1:-127.0.0.1:8000}"
