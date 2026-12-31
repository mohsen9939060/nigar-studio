# PROJECT_STATE

## 1. Summary
Nigar Studio v1.11.0: Django 5/6 + vanilla JS/Canvas studio that makes educational and promo videos.
UI languages: fa (default), ckb (cookie value "ku"), en. UI themes: light/dark/auto. Video themes: 18.
DB: SQLite (default) or PostgreSQL. Optional: Anthropic/Ollama AI, edge-tts (both need network).
Target platforms: web app in a desktop browser (Chrome/Edge best), server run on Linux/Windows. No Android, no Docker.
CI: GitHub Actions (.github/workflows/tests.yml). Repository: PUBLIC (owner decision, v1.11.0).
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
- tools/build_guide.py builds GUIDE.html (copy in static/studio/guide/); tools/test/ node tests (ci.sh runs all)

## 4. Stages
✅ 1  Analysis + docs
✅ 2  Fixed bugs B1-B4 with tests (v1.10.1)
🔄 3  GitHub Actions (v1.11.0): written, passes locally; waiting for a green run on GitHub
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

## Verification (stage 3, Ubuntu container, Node 22)
Passed: tools/test/ci.sh after a clean npm ci (24/24 entries, ~3.7 min), manage.py test (26), check,
makemigrations --check, workflow YAML parses. Scan of the working tree found no keys or private keys.
UNVERIFIED: the workflow on GitHub itself, git history of the owner's repo (not in the ZIP), Windows scripts,
Python 3.14 / Ubuntu 26, PostgreSQL, gunicorn production run, real AI and TTS, manual use in a real browser,
visual *_shots.js checks, Kurdish wording, AI model name default.

## 6. Open questions
1. Is the first Actions run green? 2. Add a LICENSE (MIT / GPL-3.0 / none)? 3. Are docs/RULES.md and
PROJECT_STATE.md fine to be public? 4. Only local use, or a server later? 5. "5 themes" for the UI only
(keeping 18 video themes)?

## 7. NEXT STEP (stage 4, needs "ok" and a green stage 3 run)
Goal: backup/restore of ALL data (projects, versions, assets) in one file (v1.12.0).
Files: studio/services/ (new backup.py), studio/views.py, studio/urls.py, home.html, js/home.js, js/i18n.js, tests.py.
Tasks: export one zip; restore adds data and never deletes existing rows; validate input like bundle.py;
UI strings in fa/ku/en; 44px controls, loading and error states.
Done when: round-trip and malformed-input tests pass and ./tools/test/ci.sh is green.
Note: setup.bat copies the public placeholder secret key (R2); fix before any server or Windows deployment.

## 8. CHANGELOG
- v1.10.0 (stage 1): added docs; no code change.
- v1.10.1 (stage 2): pruning of auto versions, safe .nigar import, export test on fresh clone, 26 tests.
- v1.11.0 (stage 3): GitHub Actions, ci.sh, public-repository hardening.
