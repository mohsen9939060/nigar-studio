#!/usr/bin/env bash
# Start Nigar Studio.  Usage: ./run.sh [host:port]   (default 127.0.0.1:8000)
cd "$(dirname "$0")"
[ -d .venv ] || { echo "Run ./setup.sh first"; exit 1; }
. .venv/bin/activate
python manage.py migrate --noinput >/dev/null
exec python manage.py runserver "${1:-127.0.0.1:8000}"
