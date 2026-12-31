#!/bin/bash
# Keyboard accessibility checks of the home page on a throw-away server.
exec "$(dirname "$0")/with_server.sh" tools/test/a11y_ui.js
