#!/bin/bash
# Runs every automated JavaScript test, keeps going after a failure and prints one result table.
# Used by GitHub Actions and usable locally: ./tools/test/ci.sh  (after "npm ci" in tools/test).
cd "$(dirname "$0")"
mkdir -p logs out
TABLE="| Test | Result | Seconds |"$'\n'"|---|---|---|"
FAIL=0

run() {  # run <name> <command...>
  local name=$1 start=$SECONDS result=PASS
  shift
  if ! timeout 600 "$@" >"logs/$name.log" 2>&1; then
    result=FAIL; FAIL=1
    echo "----- $name (last 30 lines) -----"; tail -n 30 "logs/$name.log"
  fi
  echo "$result  $name  ($((SECONDS - start))s)"
  TABLE+=$'\n'"| $name | $result | $((SECONDS - start)) |"
}

# Pure Node tests
for t in captions demo clip live layout winlib check_catalog scene_syntax circuit_parse_test promo_library_test \
         elec_outline promo_outline promo_cues promo_audio editor_a11y theme_contrast check_comments reveal direction more_text; do
  run "$t" node "$t.js"
done
run elec_library ./run_elec_library_tests.sh

# Tests that start a throw-away Django server (one at a time: they share port 8765)
for t in a11y_ui backup_ui diag_ui ui clip_ui demo_ui elec_ui layout_ui live_ui promo_ui tts_ui win_ui; do
  run "$t" "./run_$t.sh"
done
run narrate_ui ./with_server.sh tools/test/narrate_ui.js
run export ./with_server.sh tools/test/exporttest.js

[ -n "$GITHUB_STEP_SUMMARY" ] && echo "$TABLE" >>"$GITHUB_STEP_SUMMARY"
exit $FAIL
