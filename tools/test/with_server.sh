#!/bin/bash
# usage: with_server.sh script.js [args]  — runs a node script while a throw-away Django server is up
cd "$(dirname "$0")/../.."
export SQLITE_PATH=/tmp/nigar_ui.sqlite3 MEDIA_ROOT=/tmp/nigar_ui_media STUDIO_LOG_DIR=/tmp/nigar_ui_logs DJANGO_DEBUG=1
rm -f $SQLITE_PATH; rm -rf $MEDIA_ROOT $STUDIO_LOG_DIR
python manage.py migrate >/dev/null 2>&1
python manage.py runserver 127.0.0.1:8765 --noreload >/tmp/dj.log 2>&1 &
PID=$!
for i in $(seq 1 30); do curl -s -o /dev/null http://127.0.0.1:8765/healthz && break; sleep 0.3; done
node "$@"; CODE=$?
kill $PID 2>/dev/null; wait $PID 2>/dev/null
exit $CODE
