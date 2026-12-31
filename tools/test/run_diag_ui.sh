#!/bin/bash
# Diagnostics page and error capture on a throw-away server.
exec "$(dirname "$0")/with_server.sh" tools/test/diag_ui.js
