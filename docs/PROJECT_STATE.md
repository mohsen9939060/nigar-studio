# PROJECT_STATE
## 1. Summary
Nigar Studio v1.23.21: Django 5/6 + vanilla JS/Canvas studio that makes educational and promo videos.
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
✅ 22 Risk R5: comment language checked (v1.23.10; missed 2 lines, fixed in 23)
✅ 23 CI check for comment language, tools/test/check_comments.js (v1.23.11)
✅ 24 R4: cleanup_media command; fixed asset2/bgAsset not counted as used (v1.23.12)
✅ 25 docs/SCENE_SYNTAX.md part 1 + scene_syntax test + binding "From text" rule (v1.23.13)
✅ 26 SCENE_SYNTAX.md complete (v1.23.14)
✅ 27 Bug: record buttons off screen with a long narration script (v1.23.16)
✅ 30 SCENE_SYNTAX.md: storytelling and teaching rules (v1.23.17, owner approved; docs only)
✅ 31 "[>]" marks: list items appear in step with the narration (v1.23.18)
✅ 32 direction marks in text (v1.23.19, owner approved the syntax)
✅ 33 text form for mindmap and verse; [[image: description]] (v1.23.20)
✅ 28 /api/backup/ answers only this machine while login is off (v1.23.21)
⏳ 34 mindmap overlap (B7); 29 final Manual review

## 5. Open bugs / risks
B7 (open, seen in stage 33, older renderer): mindmap sub-branches of the top branch overlap and lines cross the labels
(scenes_misc.js, regScene "mindmap").
B6 (open, also in 1.23.15): live_ui 'Project length = video length' gives 30.2 s for a 30 s video. Risks:
- R1 (backup part fixed in v1.23.21) DJANGO_DEBUG defaults to 1 and login is off by default: projects and media are
  still readable and writable by anyone who reaches the server. Never expose as-is to a network.
- R3 .nigar is per project only; version history and unused assets are not included.
- R11 A new asset field needs its key in bundle.ASSET_KEYS (test_asset_keys_cover_the_engine_fields).
- R9 Large backup/restore behind gunicorn/nginx: UNVERIFIED (low priority: local use only).
- R10 Redaction of browser error texts is best effort; the page asks the user to review the report.
## Verification (stage 28)
Before: a request from 192.168.1.20 got 200. After: manage.py test (61) incl. loopback, remote, proxied and
logged-in cases; ci.sh 33/34, only live_ui fails (B6).
UNVERIFIED: a real second device on a network, GitHub Actions.

## Verification (stage 33)
Passed: manage.py test (57); more_text.js; scene_syntax (55 documented, 7 without text form); ci.sh 33/34, only
live_ui fails (B6); the three new example scenes rendered in Node.
UNVERIFIED: manual browser use, GitHub Actions.

## Verification (stage 32)
Passed: manage.py test (57); direction.js; ci.sh 32/33, only live_ui fails (B6).
UNVERIFIED: manual browser use (theme and music after "From text"), GitHub Actions.

## Verification (stage 31)
Passed: manage.py test (57); reveal.js; ci.sh 31/32, only live_ui fails (B6); frames and sound cues of an unmarked
project are identical to v1.23.17.
UNVERIFIED: timing against a real recording or TTS (word share is an estimate), manual browser use, GitHub Actions.

## Verification (stage 30)
Passed: manage.py test (57); ci.sh 30/31, only live_ui fails (B6, already open); scene_syntax (new example parses).
UNVERIFIED: a video text written by a fresh chat with the new rules; GitHub Actions.

## Verification (stage 27)
Reproduced, then fixed, with the owner's 29-scene Kurdish text in headless Chromium (1366x657, 1920x950,
390x740, vertical video). UNVERIFIED: real microphone, Firefox, a phone.

## Verification (older stages)
Passed at the time: manage.py test, ci.sh, headless Chromium at 360-1280px.
UNVERIFIED: editor look in each UI theme, screen reader and keyboard pass, setup.bat/run.bat by hand, PostgreSQL,
gunicorn, log rotation on Windows, clipboard and file download in desktop browsers, large backups, Kurdish wording,
git history of the owner's repo, Python 3.14 / Ubuntu 26, real AI and TTS, AI model name default.

## 6. Open questions
1. (answered) License: GPL. Applied as GPL-3.0-or-later (v1.21.1). Copyright: Mohsen Mohamadian (mohsen9939060).
2. (answered) docs/RULES.md and PROJECT_STATE.md may be public.
3. (answered) 5 themes are for the UI only; the 18 video themes stay.

## 7. NEXT STEP (needs "ok")
Stage 34 (v1.23.22, B7): mindmap sub-branches must not overlap each other or be crossed by lines.
Files: studio/static/studio/js/engine/scenes_misc.js (regScene "mindmap"), tools/test/.
Done when: a test renders 2-7 branches with several sub-branches in all five frame shapes without overlapping boxes.
Also open: B6, stage 29 (final Manual review).
Verified in stage 26: scene_syntax (53 documented, 9 without text form), all 64 example scenes rendered in
Node, ci.sh (31/31), manage.py test (57).
UNVERIFIED: a full text written by a fresh chat from the guide; manual browser use; GitHub Actions.
## 8. CHANGELOG
- v1.10.x: see CHANGELOG.md.
- v1.11.0 to v1.23.15 (stages 3-26): see CHANGELOG.md.
- v1.23.16 (stage 27): teleprompter layout fix, narrate_ui test.
- v1.23.17 (stage 30): storytelling rules in SCENE_SYNTAX.md (docs only).
- v1.23.18 (stage 31): narration marks for list items, reveal test.
- v1.23.19 (stage 32): direction marks, direction test.
- v1.23.20 (stage 33): mindmap, verse and picture description from text.
- v1.23.21 (stage 28): backup and restore are local-only without login.
