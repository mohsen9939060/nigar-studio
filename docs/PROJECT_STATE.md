# PROJECT_STATE
## 1. Summary
Nigar Studio v1.23.9: Django 5/6 + vanilla JS/Canvas studio that makes educational and promo videos.
UI languages: fa (default), ckb (cookie value "ku"), en. UI themes: light/sand/sage/dark/dusk/auto. Video themes: 18.
DB: SQLite (default) or PostgreSQL. Optional: Anthropic/Ollama AI, edge-tts (both need network).
Target platforms: web app in a desktop browser (Chrome/Edge best), server run on Linux/Windows. No Android, no Docker.
CI: GitHub Actions (.github/workflows/tests.yml). Repository: PUBLIC (owner decision, v1.11.0).
Status: feature-complete and healthy. PROMO_PLAN/ELEC_PLAN still show unchecked items, but code,
CHANGELOG and tests show they shipped (stale plan files).

## 2. Approved decisions
- Stage 1 = documentation only, no code change. Version stays 1.10.0 (bumping would edit code); next ZIP is 1.10.1.
- Local use only (owner, v1.14.0): no server deployment planned. Keep the default bind 127.0.0.1.
- Browser errors are kept in localStorage (last 30), not in memory, so they survive a page change.
- The server log stores no messages or exception texts, so the report is safe to share.
- Keep current stack (preview = export via NS.renderFrame is the core design; do not break it).

## 3. File map
- config/settings.py: env config, STUDIO_VERSION
- studio/views.py: pages + JSON API, EDITOR_JS load order
- studio/engine_manifest.json + engine.py: the only list of engine files and their load order
- studio/jsonsafe.py: reading stored JSON/numbers that may hold NaN/Infinity
- studio/models.py: Project, ProjectVersion, Asset; services/: ai, tts, bundle (.nigar), backup (all data)
- static/studio/js/engine/ (renderer), js/editor/ (UI), js/i18n.js, css/app.css
- templates/studio/{base,home,editor}.html
- tools/build_guide.py builds GUIDE.html (copy in static/studio/guide/); tools/test/ node tests (ci.sh runs all)

## 4. Stages
✅ 1  Analysis + docs
✅ 2  Fixed bugs B1-B4 with tests (v1.10.1)
✅ 3  GitHub Actions (v1.11.0): green run confirmed by the owner
✅ 4a Full backup/restore: service, API, tests (v1.12.0)
✅ 4b Full backup/restore: UI on the home page (v1.13.0)
✅ 5  Error log + copyable diagnostics page (v1.14.0)
✅ 6  setup/run scripts hardening (Windows secret key, postgres)
✅ 7  Single engine manifest (studio/engine_manifest.json, v1.16.0)
✅ 8  Translate non-English comments (v1.17.0, v1.18.0)
✅ 9a Accessibility of the home page and dialogs (v1.19.0)
✅ 9b Accessibility of the editor (v1.20.0)
✅ 9c Design tokens + 5 UI themes (v1.21.0)
✅ 10 Checked risk R2: already fixed in stage 6, removed (v1.21.3, docs only)
✅ 11 Windows check of setup.bat in GitHub Actions: green run confirmed by the owner (v1.22.1)
✅ 12 Risk R4: used assets are protected from deletion (v1.23.0)
✅ 13 Risk R7: a failed .nigar import leaves nothing behind (v1.23.1)
✅ 14 Risk R11: non-finite numbers in .nigar assets are rejected (v1.23.2)
✅ 15 Risks R14, R12: non-finite numbers on upload and project save (v1.23.3)
✅ 16 Risk R13 (backup part): backup/restore cope with stored NaN/Infinity (v1.23.4)
✅ 17 Rest of risk R13: old NaN/Infinity rows are served and exported as valid JSON (v1.23.5)
✅ 18 Risk R8: very deeply nested JSON is rejected (v1.23.6)
✅ 19 Risk R15: asset references are walked without recursion (v1.23.7)
✅ 20 Risk R6: the home page counts scene types from the engine (v1.23.8)
✅ 21 Risk R16: guide and README list all scene types (v1.23.9)

## 5. Open bugs / risks
No open reproduced bugs. Risks:
- R1 DJANGO_DEBUG defaults to 1; login off by default, so anyone who reaches the server can download all data
  through /api/backup/. Never expose as-is to a network.
- R3 .nigar is per project only; version history and unused assets are not included.
- R4 Deleting a project keeps its files (asset deletion is now protected).
- R5 Non-English comments: ~80 lines by a rough scan (templates.js hits may be template text). Exact count UNVERIFIED.
- R9 Large backup/restore behind gunicorn/nginx: UNVERIFIED (low priority: local use only).
- R10 Redaction of browser error texts is best effort; the page asks the user to review the report.
## Verification (stage 9c)
Passed: manage.py test (38); ci.sh (29/29 incl. theme_contrast); headless Chromium: home page in all 5 themes
at 420px, "match app" video theme resolves to hex colours.
UNVERIFIED: editor appearance in each theme, manual use in a desktop browser.
Deferred: component-level rgba/hex colours in app.css are not yet tokens.

## Verification (stage 9b)
Passed: manage.py test (38); ci.sh (28/28 incl. editor_a11y); headless Chromium 1280px and 360px: no horizontal
scroll, no script errors, Space presses a focused button.
UNVERIFIED: screen reader, full manual keyboard pass, media picker and dialogs of the editor in a real browser.
Deferred: off-screen drawers (narrow widths) stay in the Tab order; canvas elements cannot be selected by
keyboard; desktop controls stay under 44px (dense layout, 44px only for touch/narrow).

## Verification (stage 9a)
Passed: manage.py test (38); ci.sh (27/27 incl. a11y_ui); headless Chromium 360px, fa and en, home page and new-project dialog: no horizontal scroll, controls at least 44px high.
UNVERIFIED: a real screen reader, manual keyboard pass in a desktop browser, GitHub Actions run.
Deferred findings: the language button's accessible name is "Language", not the visible name; editor not audited.

## Verification (stages 7 and 8, Ubuntu container)
All three passed manage.py test (38) and ci.sh entries (26/26). Stage 8 batch 2: JS tokens identical without
comments (41 engine files); non-comment lines of setup.sh and .env.example identical. Batch 1: AST comparison
without docstrings shows no code change (26 files). Stage 7: home and editor script order identical before/after.

## Verification (stage 6, Ubuntu container, Python 3.12)
Passed: setup.sh twice on a clean copy (.env unchanged, existing table kept), run.sh + /healthz, missing Python,
broken .venv repair, missing venv module, postgres branch installs psycopg (no server: clear error);
ci.sh entries (26/26), manage.py test (36).
UNVERIFIED: setup.bat and run.bat on Windows; a successful PostgreSQL migration.

## Verification (stage 5, Ubuntu container, Node 22, Python 3.12)
Passed: every entry of ci.sh (run one by one, 26/26 incl. diag_ui), manage.py test (33),
makemigrations --check, headless Chromium at 360px.
UNVERIFIED: log rotation on Windows, real clipboard in desktop browsers, Kurdish wording.

## Verification (stage 4b, Ubuntu container, Node 22, Python 3.12)
Passed: every entry of ci.sh (run one by one, 25/25 incl. backup_ui), manage.py test (30),
makemigrations --check, headless Chromium at 360px and 1280px (no horizontal scroll, 44px buttons).
UNVERIFIED: a real file download in a desktop browser, large backups, Kurdish wording.

## Verification (stage 3, Ubuntu container, Node 22)
Passed: tools/test/ci.sh after a clean npm ci (24/24 entries, ~3.7 min), manage.py test (26), check,
makemigrations --check, workflow YAML parses. Scan of the working tree found no keys or private keys.
UNVERIFIED: the workflow on GitHub itself, git history of the owner's repo (not in the ZIP), Windows scripts,
Python 3.14 / Ubuntu 26, PostgreSQL, gunicorn production run, real AI and TTS, manual use in a real browser,
visual *_shots.js checks, Kurdish wording, AI model name default.

## 6. Open questions
1. (answered) License: GPL. Applied as GPL-3.0-or-later (v1.21.1). Copyright: Mohsen Mohamadian (mohsen9939060).
2. (answered) docs/RULES.md and PROJECT_STATE.md may be public.
3. (answered) 5 themes are for the UI only; the 18 video themes stay.

## 7. NEXT STEP (needs "ok")
Stage 22 (v1.23.10): risk R5: check whether non-English comments remain (stage 8 may already have fixed all).
Files: a script scan of comments only; translate only what is really left. No behaviour change.
Done when: an exact count is recorded, and R5 is removed or the remaining comments are translated.
Verified in stage 21: ci.sh (29/29), manage.py test (52), guide rebuilt.
UNVERIFIED: guide appearance in a browser, GitHub Actions.
## 8. CHANGELOG
- v1.10.0 (stage 1): added docs; no code change.
- v1.10.1 (stage 2): pruning of auto versions, safe .nigar import, export test on fresh clone, 26 tests.
- v1.11.0 (stage 3): GitHub Actions, ci.sh, public-repository hardening.
- v1.12.0 (stage 4a): full backup/restore API, 29 Django tests.
- v1.12.1: fixed B5 (asset content-type allow-list), 30 Django tests.
- v1.13.0 (stage 4b): backup/restore UI on the home page, backup_ui test.
- v1.14.0 (stage 5): error log, diagnostics page, 33 Django tests.
- v1.15.0 (stage 6): hardened setup/run scripts, tools/env_setup.py.
- v1.16.0 (stage 7): single engine manifest.
- v1.17.0 (stage 8, batch 1): English-only comments in Python files.
- v1.18.0 (stage 8, batch 2): English-only comments everywhere.
- v1.19.0 (stage 9a): accessibility of the home page and dialogs, a11y_ui test.
- v1.20.0 (stage 9b): editor accessibility, overflow fix, editor_a11y test.
- v1.21.0 (stage 9c): design tokens, 5 UI themes, theme_contrast test.
- v1.21.1: added LICENSE (GPL-3.0-or-later).
- v1.21.2: copyright holder added to README.
- v1.21.3 (stage 10): docs only, stale risk R2 removed.
- v1.22.0 (stage 11): windows-setup CI job.
- v1.22.1: fixed pruning of auto versions with identical timestamps, 39 Django tests.
- v1.23.0 (stage 12): protected deletion of used assets, 40 Django tests.
- v1.23.1 (stage 13): all-or-nothing .nigar import, 42 Django tests.
- v1.23.2 (stage 14): non-finite .nigar numbers rejected, 43 Django tests.
- v1.23.3 (stage 15): non-finite numbers handled on upload and save, 45 Django tests.
- v1.23.4 (stage 16): backup/restore handle stored NaN/Infinity, 47 Django tests.
- v1.23.5 (stage 17): old NaN/Infinity rows readable again, 48 Django tests.
- v1.23.6 (stage 18): nesting depth limit, 50 Django tests.
- v1.23.7 (stage 19): deep old rows restore and stay protected, 52 Django tests.
- v1.23.8 (stage 20): scene-type count on the home page taken from the engine.
- v1.23.9 (stage 21): full scene list in the guide, drift checked by check_catalog.
