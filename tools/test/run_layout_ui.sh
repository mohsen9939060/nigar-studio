#!/bin/bash
# starts a throw-away Django server (temp DB + media), runs the jsdom UI TTS-batch + save-conflict test, stops the server
cd "$(dirname "$0")/../.."
export SQLITE_PATH=/tmp/nigar_layout.sqlite3 MEDIA_ROOT=/tmp/nigar_layout_media DJANGO_DEBUG=1
rm -f $SQLITE_PATH; rm -rf $MEDIA_ROOT
python3 manage.py migrate >/dev/null 2>&1
python3 manage.py runserver 127.0.0.1:8765 --noreload >/tmp/dj.log 2>&1 &
PID=$!
for i in $(seq 1 30); do curl -s -o /dev/null http://127.0.0.1:8765/healthz && break; sleep 0.3; done
node tools/test/layout_ui.js "$@"; CODE=$?
kill $PID 2>/dev/null; wait $PID 2>/dev/null
exit $CODE
