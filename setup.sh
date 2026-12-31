#!/usr/bin/env bash
# One-time setup: virtualenv + packages + database.  /  راه‌اندازی یک‌باره  /  دامەزراندنی یەکجار
set -e
cd "$(dirname "$0")"
PY=${PYTHON:-python3}
$PY -c 'import sys; assert sys.version_info >= (3, 10), "Python 3.10+ is required"' || { echo "Python 3.10+ is required"; exit 1; }
[ -d .venv ] || $PY -m venv .venv
. .venv/bin/activate
pip install --upgrade pip >/dev/null
if [ "${STUDIO_DB:-}" = "postgres" ] || grep -qs '^STUDIO_DB=postgres' .env 2>/dev/null; then pip install -r requirements-postgres.txt; else pip install -r requirements.txt; fi
[ -f .env ] || { cp .env.example .env; sed -i.bak "s/change-me-to-a-long-random-string/$($PY -c 'import secrets;print(secrets.token_urlsafe(48))')/" .env && rm -f .env.bak; echo "→ created .env with a fresh secret key"; }
python manage.py migrate
echo
echo "✓ Done. Start with:  ./run.sh   then open  http://127.0.0.1:8000"
