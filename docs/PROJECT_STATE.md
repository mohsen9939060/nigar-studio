# PROJECT_STATE

## 1. Summary
Nigar Studio v1.10.1: Django 5/6 + vanilla JS/Canvas studio that makes educational and promo videos.
UI languages: fa (default), ckb (cookie value "ku"), en. UI themes: light/dark/auto. Video themes: 18.
DB: SQLite (default) or PostgreSQL. Optional: Anthropic/Ollama AI, edge-tts (both need network).
Target platforms: web app in a desktop browser (Chrome/Edge best), server run on Linux/Windows. No Android, no CI, no Docker.
Status: feature-complete and healthy. PROMO_PLAN/ELEC_PLAN still show unchecked items, but code,
CHANGELOG and tests show they shipped (stale plan files).

## 2. Approved decisions
- Stage 1 = documentation only, no code change. Version stays 1.10.0 (bumping would edit code); next ZIP is 1.10.1.
- Keep current stack (preview = export via NS.renderFrame is the core design; do not break it).

## 3. File map
- config/settings.py: env config, STUDIO_VERSION
- studio/views.py: pages + JSON API, ENGINE_JS/EDITOR_JS load order
- studio/models.py: Project, ProjectVersion, Asset; services/: ai, tts, bundle (.nigar)
- static/studio/js/engine/ (renderer), js/editor/ (UI), js/i18n.js, css/app.css
- templates/studio/{base,home,editor}.html
- tools/build_guide.py builds GUIDE.html (copy in static/studio/guide/); tools/test/ node tests

## 4. Stages
✅ 1  Analysis + docs
✅ 2  Fixed bugs B1-B4 with tests (v1.10.1)
⏳ 3  GitHub Actions: Django + Node tests (v1.11.0)
⏳ 4  Full backup/restore of all data in one file
⏳ 5  Error log + copyable diagnostics page
⏳ 6  setup/run scripts hardening (Windows secret key, postgres)
⏳ 7  Single engine manifest (order is duplicated in views.py, home.html, tools/test/harness.js)
⏳ 8  Translate non-English comments (in small batches)
⏳ 9  Accessibility, then design tokens + 5 UI themes (needs approval)

## 5. Open bugs / risks
No open reproduced bugs. Risks:
- R1 DJANGO_DEBUG defaults to 1; login off by default. Never expose as-is to a network.
- R2 setup.bat copies the placeholder secret key and ignores requirements-postgres.txt.
- R3 .nigar is per project only; version history and unused assets are not included.
- R4 Deleting an asset does not check whether projects use it; deleting a project keeps its files.
- R5 Non-English comments: ~80 lines by a rough scan (templates.js hits may be template text). Exact count UNVERIFIED.
- R6 home.html fallback text says "23 scene types" (i18n may override; UNVERIFIED).
- R7 A bundle import that fails halfway keeps the assets already stored (orphans; deduplicated by hash on retry).
- R8 Very deeply nested JSON sent to the project/version endpoints is not guarded against RecursionError (UNVERIFIED).

## Verification (stage 2, Ubuntu container, Node 22)
Passed: manage.py test (26; the 2 new ones failed before the fix), makemigrations --check, build_guide.py
(GUIDE diff = version lines only), run_ui.sh (jsdom), exporttest.js (WebM, MP4/Opus, stills, ZIP, PDF, HTML, SRT).
Not rerun in stage 2 (backend-only change): other node tests and run_*_ui.sh (passed in stage 1).
UNVERIFIED: Windows scripts, Python 3.14 / Ubuntu 26, PostgreSQL, gunicorn production run, real AI and TTS,
manual use in a real browser, render.js and *_shots.js visual checks, Kurdish wording, AI model name default,
most engine/editor JS was tested but not read line by line.

## 6. Open questions
1. Approve stage 3? 2. Only local use, or a server later? 3. Do "5 themes" apply to the UI only (keeping 18 video themes)?
4. Is there real data in db.sqlite3/PostgreSQL to protect? 5. Path of the private GitHub repo on the laptop?

## 7. NEXT STEP (stage 3, needs "ok")
Goal: run the tests automatically on GitHub Actions and report the result (v1.11.0). No app behaviour change.
Files: .github/workflows/tests.yml (new), tools/test/ (only if a script needs a CI fix), config/settings.py and
tools/build_guide.py (version), CHANGELOG.md, docs/.
Tasks: job A = pip install -r requirements.txt, manage.py test, makemigrations --check; job B = Node 22, npm ci in
tools/test, node tests, run_*_ui.sh, exporttest.js; upload logs as an artifact; no secrets needed.
Check that npm ci works on a clean runner (Chromium comes from @sparticuz/chromium).
Done when: YAML parses, every command in it passes locally, and the owner confirms a green run on GitHub.

## 8. CHANGELOG
- v1.10.0 (stage 1): added docs; no code change.
- v1.10.1 (stage 2): pruning of auto versions, safe .nigar import, export test on fresh clone, 26 tests.
