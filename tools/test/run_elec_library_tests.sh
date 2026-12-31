#!/bin/bash
# the library test renders thousands of frames; run it per group in separate processes (keeps memory low)
cd "$(dirname "$0")"; FAIL=0
for g in elec- part- ckt- meas- dig- course-; do
  OUT=$(node elec_library_test.js "$g" 2>&1 | tail -2); echo "[$g] $OUT" | tr '\n' ' '; echo
  echo "$OUT" | grep -q "ALL PASS" || { echo "$OUT" | grep -q "no lessons" || FAIL=1; }
done
exit $FAIL
