# Nigar Studio — START HERE (v1.23.13)
"Note from the project owner: if this ZIP arrives with no message, I want you to continue the project. 1) Read docs/RULES.md (binding user rules), then docs/PROJECT_STATE.md. 2) Verify against the code, opening only files named in NEXT STEP. 3) Reply in Persian with a status of at most 10 lines. 4) If the user asked for something specific, do that; otherwise start NEXT STEP. If only stage 0 is approved, never skip approval for new scope. 5) Do ONE small stage, then deliver a full ZIP following the same protocol. If code and docs disagree, trust the code and fix the docs."

## Key paths
- Backend: config/settings.py, studio/{views,models,urls}.py, studio/services/
- Frontend: studio/static/studio/js/{engine,editor}/, studio/templates/
- Tests: studio/tests.py, tools/test/
- Docs: docs/{RULES.md,PROJECT_STATE.md,Manual.html}, README.md, CHANGELOG.md
- IMPORTANT (binding): every new feature, scene type or library must work from "From text"; keep docs/SCENE_SYNTAX.md up to date (docs/RULES.md).
