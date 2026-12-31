#!/bin/bash
# UI round trip for full backup/restore on a throw-away server.
exec "$(dirname "$0")/with_server.sh" tools/test/backup_ui.js
