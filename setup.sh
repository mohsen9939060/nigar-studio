#!/usr/bin/env bash
# One-time setup: virtualenv + packages + database.  Safe to run again.
# راه‌اندازی یک‌باره / دامەزراندنی یەکجار
set -euo pipefail
cd "$(dirname "$0")"
fail() { echo "ERROR: $*" >&2; exit 1; }

PY=${PYTHON:-python3}
command -v "$PY" >/dev/null 2>&1 || fail "$PY not found. Install Python 3.10+ (Debian/Ubuntu: sudo apt install python3 python3-venv)."
"$PY" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' || fail "Python 3.10+ is required."

# A failed first attempt can leave .venv without pip; running venv again repairs it.
if [ ! -x .venv/bin/pip ] || [ ! -f .venv/bin/activate ]; then
  "$PY" -m venv .venv || fail "Could not create .venv. Debian/Ubuntu: sudo apt install python3-venv, then run ./setup.sh again."
fi
. .venv/bin/activate

python tools/env_setup.py
req=requirements.txt
[ "$(python tools/env_setup.py --db)" = "postgres" ] && req=requirements-postgres.txt
python -m pip install --upgrade pip >/dev/null || fail "pip failed. Check the internet connection."
python -m pip install -r "$req" || fail "Installing $req failed. Check the internet connection."
python manage.py migrate || fail "Database migration failed. Check the database settings in .env."
echo
echo "✓ Done. Start with:  ./run.sh   then open  http://127.0.0.1:8000"
