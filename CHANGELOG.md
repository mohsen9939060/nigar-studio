# Changelog

## 1.23.21
- Security: while login is off, /api/backup/ and restore answer only direct requests from this machine (403 otherwise, also through a proxy). With STUDIO_LOGIN_REQUIRED=1 nothing changes. Local use is unaffected. No migration.

## 1.23.20
- New: mind map (```mindmap) and poem (```verse) work from text and survive "Edit as text".
- New: `[[image: what to show]]` keeps the description in the speaker note, never on screen.
- Fixed: image scenes were turned into plain text by "Edit as text". (An attached picture is still not carried by text.) No migration.
- New test: tools/test/more_text.js. docs/SCENE_SYNTAX.md updated.

## 1.23.19
- New: direction marks in "From text": `@theme`, `@music`, `@transition`, `@camera`, `@enter` and `@style`. A theme chosen by hand in the new-project dialog wins. "Edit as text" writes them back; "replace all" applies them, inserting or appending does not change whole-video settings. No migration.
- New test: tools/test/direction.js. docs/SCENE_SYNTAX.md updated.

## 1.23.18
- New: `[>]` in a narration script shows the next list item at that point (bullets, steps, cards, timeline), with its sound. With a recording the marks follow the voice (by word share). Marks are hidden in captions, TTS, teleprompter and exports. Scenes without marks look as before. No migration.
- New test: tools/test/reveal.js. docs/SCENE_SYNTAX.md updated.

## 1.23.17
- Docs only: docs/SCENE_SYNTAX.md now tells the writing assistant how to make an engaging lesson (plan, hook, scene choice, rhythm, narration, video kinds, final check), asks it to fence the answer with four backticks, and uses shorter scenes (20-35 narration words).

## 1.23.16
- Fixed: on the voice recording screen a long narration script pushed the record buttons off screen, so only scenes with a short script could be recorded. Now only the script scrolls and the preview shrinks to fit. No migration.
- New test: tools/test/narrate_ui.js (real browser).

## 1.23.15
- Docs only: RULES.md now requires updating docs/SCENE_SYNTAX.md automatically after every visible or audible change.

## 1.23.14
- docs/SCENE_SYNTAX.md is complete: Windows, promo and electronics scenes added (53 types). CI also checks their inner scripts.

## 1.23.13
- New: docs/SCENE_SYNTAX.md (part 1) explains the "From text" syntax, so that an assistant can write a whole video. CI runs its examples through the parser (tools/test/scene_syntax.js).
- Rule added: every new feature or scene type must work from text.

## 1.23.12
- Fixed: the second screenshot of the devices scene (`asset2`) and the global background image (`bgAsset`) were not counted as used. They could be deleted without a warning, were left out of `.nigar` files, and could point to the wrong file after a restore. No migration. `.nigar` files exported earlier do not contain these images: export them again.
- New: `python manage.py cleanup_media` lists unused media and orphan files; `--delete` removes them.

## 1.23.11
- CI: new check_comments test fails on Persian or Kurdish comments and docstrings (dev-only dependency: acorn).
- Translated two comment lines in requirements.txt that the 1.23.10 check had missed.

## 1.23.10
- Docs only: checked all code comments and docstrings; none are written in Persian or Kurdish. Risk R5 removed. Fixed the old version number in the title of docs/Manual.html.

## 1.23.9
- Docs: the guide and README now say 62 scene types, and the guide lists all of them by group. The list comes from tools/scene_index.json, which CI checks against the engine.

## 1.23.8
- Fixed: the home page said 35 scene types (23 in the fallback text); the engine has 62. The number is now counted from the engine.

## 1.23.7
- Fixed: one very deeply nested project saved by an older version made the whole full backup impossible to restore. No migration.
- Fixed: a file used only by such a project could be deleted without a warning.

## 1.23.6
- Fixed: extremely deeply nested JSON answered 500 or was saved. Requests and project data nested more than 200 levels now answer 400. No migration.

## 1.23.5
- Fixed: projects and media saved with NaN or Infinity by older versions can be listed, opened and exported again; such values read as null or 0. Stored rows are not changed. No migration.

## 1.23.4
- Fixed: a full backup holding NaN or Infinity (stored by older versions) could not be restored. Such values are now written and restored as null or 0, also from old backup files. Existing rows are not changed. No migration.

## 1.23.3
- Fixed: uploading a file with `w=inf` or `h=inf` answered 500.
- Fixed: project data containing NaN or Infinity was saved and could not be read back by the browser. It now answers 400. No migration.

## 1.23.2
- Fixed: a `.nigar` file with NaN or Infinity as an image size or media duration is rejected with 400. Before, Infinity duration was stored and NaN answered 500. No migration.

## 1.23.1
- Fixed: a `.nigar` import that failed halfway kept the files it had already stored. The import is now all or nothing. No migration.
- Fixed: a huge image size in a crafted `.nigar` file answered 500 instead of 400.

## 1.23.0
- Deleting an uploaded file that a project (or its version history) uses now needs a second confirmation that names the projects. API: DELETE answers 409 unless `?force=1`.

## 1.22.1
- Fixed: saves with identical timestamps (coarse clock, seen on Windows) could prune the wrong automatic version and list history out of order. The id now breaks ties. No migration.

## 1.22.0
- CI: new windows-setup job runs setup.bat twice and the Django tests on Windows.

## 1.21.3
- Docs only: removed the stale setup.bat risk (R2), already fixed in 1.15.0.

## 1.21.2
- Added the copyright holder to README: Mohsen Mohamadian (mohsen9939060).

## 1.21.1
- Added LICENSE: project code is GPL-3.0-or-later (owner decision). Bundled fonts and mediabunny keep their own licenses.

## 1.21.0
- Five UI themes (light, sand, sage, dark grey, dusk) plus auto, chosen from a menu; the 18 video themes are unchanged.
- UI theme colours moved to css/tokens.css (hsl). Dark mode is now a calm grey instead of navy.
- New test: theme_contrast.

## 1.20.0
- Editor accessibility: Space/Enter work on focused controls; panel headers, media items and timeline blocks are keyboard operable; field labels, toggle states, seek bar and zoom slider are named; focus survives re-renders; 44px targets on touch/narrow screens.
- Fixed horizontal page overflow of the editor (1280px and 360px).

## 1.19.0
- Accessibility (home page): dialogs trap focus and are named by their title; destructive confirms focus Cancel; menus work by keyboard; Import .nigar is reachable by keyboard; search/sort/select fields are labelled; focus survives redraws; 44px targets; darker light-mode primary colour (contrast).
- New test: a11y_ui.

## 1.0.0 — first release
- Standalone presentation / video studio extracted and re-imagined from the Wishenigar "Presentation Studio".
- 23 scene types (title, section, bullets, text, quote, term, compare, steps, timeline, cards, stats, chart, table, code, formula, quiz, mind map, verse, timer, outro, image, split, free canvas).
- 18 themes, 15 animated backgrounds, 13 bundled fonts, 12 transitions, camera moves.
- Three languages (فارسی · کوردی سۆرانی · English) in the UI **and** the video typography, RTL/LTR with bidi-correct mixed text.
- Outline → video (Markdown-like text), 8 templates in 3 languages, optional AI storyboard (Anthropic API or Ollama).
- Audio: 7 generated music moods, sound effects, ducking, microphone recording with teleprompter, optional edge-tts voices.
- Export: MP4 / WebM up to 4K (WebCodecs), PNG ZIP, PDF, HTML slideshow, SRT / VTT / chapters, script, `.nigar` bundle.
- Live presentation mode with pen, highlighter, laser, notes, timer.
- Autosave, undo/redo (100 steps), version history, command palette, drag-and-drop everywhere.
- SQLite by default, PostgreSQL optional. Optional login for servers.

## 1.1.0
- Four new scene types: **profile** (person/instructor intro card), **gallery** (3–6 image grid with captions), **chat** (simulated two-person messaging conversation, with animated bubbles and a typing indicator — also auto-built from plain `Name: message` outline lines), and **reveal** (animated before/after image comparison).
- New background style: **ripple** (concentric animated rings).
- Editor: a filter box above the scene list to quickly find a scene by name as a project grows.
- The vertical "short video" template now also demonstrates the new chat scene.
- Guide updated to match (27 scene types).

## 1.2.0 — IT, Internet & programming education kit
- **Flowchart scene** — write a diagram as text (Mermaid-flavoured: `a[Text] --> b{Question?}`), it is laid out automatically (layered layout, loops, long edges, labels), drawn with smooth routing and animated node by node; an optional glowing "execution token" walks the path. Shapes: process, start/end, decision, input/output, database, connector, hexagon; colour classes `:::good :::bad :::warn`.
- **IT & programming scene group (6 new scenes + code diff)**: *flowchart*, *network map* (devices with icons, animated data packets), *sequence diagram* (HTTP, DNS, TCP, TLS, API…), *terminal* (Linux / macOS / PowerShell / CMD / Python REPL with live typing and syntax colours), *folder / file tree*, *layers* (OSI, TCP/IP, software stacks with an animated packet). The *code* scene gained a **diff** language (green/red lines) and moved into the IT group.
- **IT library** (📚 in the top bar, the Add menu and Ctrl+K): 26 ready-made lesson scenes in 3 languages — HTTP, DNS, TLS, REST, TCP handshake, home & office networks, OSI, TCP/IP, Linux commands, permissions, apt, PowerShell, if/else, loops, login flow, Django / Python / Node layouts, git workflow & branching, SQL… each with narration, live previews, one click to insert. Easy to extend (`NS.IT_LIBRARY.push(...)`).
- **3 new IT course templates** (3 languages, narrated): *How the Web works*, *Linux terminal basics*, *Programming logic & flowcharts*.
- Outline syntax: fenced blocks `flow` / `network` / `sequence` / `terminal` / `tree` / `layers` become scenes; the AI storyboard knows them too.
- New reusable engine module `NS.graph` (parser + auto-layout + routing) for your own diagram scenes.
- Fixes: headings follow the direction of their own text (an English title in a Persian project no longer runs off-screen).

## 1.3.0 — number systems & database diagrams
- **Binary / hex scene** (`bits`): *Bits* view (8/16/32-bit registers, place values, running sum, a hex digit under every nibble, decimal/hex/octal/ASCII cards, two's complement, dotted IP view), *Repeated division* view (base 2/8/16, remainders read bottom-up) and *Text → bytes* view (ASCII and UTF-8 — shows that Persian/Kurdish letters take 2 bytes).
- **ER diagram scene** (`er`): entities as tables with PK/FK badges, relationships in crow's foot notation (`A ||--o{ B : has`), automatic layered layout, animated reveal and a relationship "tour" that labels each link 1:1 / 1:N / N:M.
- IT library grew to **36 scenes**: a new *Computer basics* category (byte, negative numbers, IP as 32 bits, hex, decimal→binary, decimal→hex, UTF-8) and three ER diagrams (shop, school, blog).
- Outline: fenced `bits` / `er` blocks; AI storyboard knows both scenes. Guide updated (35 scene types).

## 1.3.1 — reliability & hardening (bug-fix pass)
- **Save on close**: `fetch(..., keepalive)` is limited to ~64 KB by browsers, so large projects were silently *not* saved when the tab closed. The body size is now checked; big projects rely on the unsaved-changes prompt and the save on tab-hide instead of a request that would be dropped.
- **Lost edit race fixed**: an edit made while a save request was in flight could be marked "saved" and never sent. A revision counter now keeps the state "unsaved" until the latest edit is stored.
- **Saves are serialised** (one PUT at a time) instead of overlapping.
- **Multi-tab conflict detection** (optimistic concurrency): the editor sends the `updated` stamp it last saw; if another tab/device saved since, the API answers `409 conflict` and the editor asks before overwriting (nothing is overwritten silently). Old clients that send no stamp keep working.
- **Version list is fast**: automatic snapshots now store their scene count and duration; the list no longer parses up to 80 × 12 MB of JSON (old rows are counted once and stored).
- **`.nigar` import**: the declared size of every zip member is checked *before* it is inflated (zip-bomb guard); `project.json` is capped at 24 MB.
- **No more HTTP 500** on a non-numeric `duration` (`fnum` helper).
- 4 new backend tests (20 total). README/guide numbers brought up to date.

## 1.3.2 — smarter batch voice-over
- **Generate voice** (edge-tts) is now safe to run repeatedly: by default it voices only scenes that have no audio or whose script / voice / speed changed since the last run (the generation settings are stored in `audio.tts`). A recorded or uploaded voice is **never overwritten** unless the "only new" box is unticked.
- Transient failures (network, service) are retried up to 3 times; one failing scene no longer stops the whole batch — the others are finished, the dialog stays open, and pressing *Generate* again retries only the failed ones.
- Two requests run at a time; **Cancel** now really stops the loop; scenes whose script is only markup are skipped instead of erroring.
- The whole batch is applied as **one undo step**; an existing volume setting on a scene is kept.
- Fix (found by the new UI test): choosing *Overwrite* in the save-conflict dialog could deadlock the save; the retry now happens inside the same save.
- New test `tools/test/tts_ui.js` (run with `tools/test/run_tts_ui.sh`, needs only `npm i jsdom`): drives the real editor in jsdom with a scripted TTS API — 18 checks covering the batch rules, undo, cancel, two-tab conflicts and the save race.

## 1.3.3 — precise captions
- Subtitles (burned-in, SRT and WebVTT) now follow **where the voice really speaks** instead of the whole scene: the span is trimmed to the decoded speech (leading/trailing silence removed) and respects the clip's offset and the half-transition lead-in. Scenes without audio behave as before.
- **Pause detection**: when a scene's voice is decoded, the engine finds its pauses (`NS.audio.speechInfo`, silence ≥ 0.22 s, adaptive threshold) and snaps sentence boundaries to them — a longer pause is a better place to cut than a short one; a pause in the middle of a sentence is ignored.
- **Readable pieces**: long sentences are split at commas / semicolons / colons (Persian `،` `؛` included) and then at word boundaries (about 84 characters max); pieces shorter than ~1 s are merged with their lighter neighbour. Timing is proportional to speaking effort (characters + weight for sentence-end and clause pauses).
- **Performance**: caption cues were recomputed on every rendered frame; they are now memoised per compiled project (and refreshed when new audio analysis arrives).
- Voices are pre-decoded when the editor opens and before any export, so SRT/VTT and burned-in captions use the real timing.
- New pure-logic test `tools/test/captions.js` (23 checks, plain Node).

## 1.4.0 — software demo scene (`demo`)
- **New scene "Software demo (animated cursor)"** for tutorials: a screenshot (or, if you have none, a sample app window drawn by the engine) comes alive with an animated cursor that travels on a curved path, **click ripples** (left / right / double), **live typing** with a caret (RTL-aware), a **spotlight box** that dims everything else, **keyboard shortcut keycaps** (`Ctrl + S`), a numbered **note bar** (RTL-aware, Persian/Kurdish digits) and a gentle **camera zoom** that follows the action. Frames: window, browser (with address), none. Works in 16:9, 1:1 and 9:16; light and dark themes.
- **Plain-text script**, one step per line: `click 42,18 | note` · `dblclick` · `rclick` · `move` · `type x,y "text"` · `highlight x1,y1 x2,y2` · `key Ctrl+S` · `wait 1.5` · `say | note`. Coordinates are **percentages** of the screenshot so they survive any image size. Persian and Kurdish verbs and digits work; bad lines are ignored, never an error. Duration is computed from the script (long notes get time to be read); click and typing sounds are cued.
- **Alt+click on the preview adds a `click x,y` step; Alt+drag adds a `highlight` box** — coordinates are computed with the camera zoom undone, and each pick is one undo step.
- Wired in everywhere: AI storyboard catalog (`demo`), Markdown outline import/export (` ```demo ` fence, aliases `cursor`/`tutorial`), the guide, the home page script list, and the engine/test harness.
- New tests: `tools/test/demo.js` (24 checks incl. a 1170-frame fuzz over 3 languages × 2 themes × 3 formats × 7 variants) and `tools/test/demo_ui.js` (Alt+click / Alt+drag picking in the real editor under camera zoom, undo, non-demo scenes). `tools/test/demo_shots.js` renders key frames to PNG.

## 1.5.0 — video clips (`clip` scene)
- **New scene "Video clip"**: play part of an uploaded mp4/webm inside a project — in-point (`start`), length (`len`, 0 = to the end), **speed 0.25×–4×**, **loop**, the video's own **sound** (+ volume), and a title/caption over it. Three fits: full-bleed (with a legibility gradient), contain (letter-boxed) and framed. The scene length follows the part and speed; a longer scene holds the last frame (or loops).
- **New asset kind `video`** (migration `0002_asset_kind_video`): own upload type, list filter and `.nigar` round-trip. mp4/webm are still accepted as `audio` for old projects and microphone recordings. Upload probes size and length in the browser; the picker and the library show a video thumbnail.
- **Engine** (`engine/video.js`, `NS.vid`): `renderFrame()` stays synchronous, so the clip is driven in three modes — *scrub* (paused preview: seek, redraw on `seeked`), *play* (native playback with drift correction; clips that are not on screen are paused) and *export* (frame-exact: `NS.vid.prepare(C, t)` is awaited before every frame of the WebCodecs encoder and for stills/PDF/PNG). The real-time MediaRecorder fallback uses play mode. Modes are restored in `finally`, also on cancel or error. Secondary renders (scene thumbnails, script preview) are **passive** so they never fight the preview for the shared `<video>`.
- **Video sound** joins the audio plan (same place and length as the picture, from the in-point, looped when the scene is longer than the part); it ducks background music like narration. Muted at speed ≠ 1× (Web Audio would change the pitch).
- Files are fetched once as a Blob and played from an object URL, so seeking works without HTTP Range support on the server.
- `S.compile()` after the asset library loads (clip lengths known at open); video metadata arriving later recompiles without marking the project dirty.
- Tests: `tools/test/clip.js` (39 checks; a fake video whose pixels depend on `currentTime` proves the time mapping, scrub/play/export, loop, hold-last-frame, transitions, audio plan/build and a 729-frame render fuzz) and `tools/test/clip_ui.js` (13 checks in the real editor under jsdom, including a negative control proving the thumbnail-passivity check can fail). Django: 22 tests (video upload/filter/serve/bundle). `tools/test/clip_shots.js` renders the layouts to PNG.
- **Known limits**: decoding is the browser's, so exotic codecs fail; each clip is held fully in memory (keep clips short; default upload cap 80 MB via `STUDIO_MAX_UPLOAD_MB`); in slide mode clips play silently; not exercised against real video decoding in the build environment (only with the fake source above) — please try an mp4 and a webm once on your machine.

## 1.6.0 — live background: your own video behind the lesson
- **One switch for the whole project** (*Project tab → Live background*): your own video — e.g. you explaining the lesson — plays behind everything, and **every scene's background becomes transparent** so only the content shows over it. Works for all scene types (see the audit below).
- The video is drawn **once, under all scenes**, and does not restart between them; transitions (fade, slides, zoom, wipe, circle…) blend transparently on top of it. The fade-in/out of the project goes to black over the video.
- **Readable on a moving picture**: a "glass" palette is applied to the scenes — *white text on dark glass* (default), *dark text on light glass*, or *keep the theme* — plus a *dim the video* slider (0–0.85). Cards become translucent; accents, fonts and chips are kept.
- Options: fit (fill the frame / whole picture), **mirror** (selfie-camera view), **start at** (in-point), **delay**, the video's **sound** (your explanation; from the project start, ducks background music) and its volume.
- **A scene with a background of its own** (solid / gradient / style) is left out of the video, so a title or closing scene can stay complete — no new UI needed.
- **"Project length = video length"** button stretches/shortens the last scene to the video, and tells you when the other scenes are already longer than the video (instead of failing silently).
- Reuses the video engine of 1.5.0: *scrub* (paused preview), *play* (native playback; it waits on its first frame during the delay), frame-exact *export* (`NS.vid.prepare` also prepares the live video), real-time fallback, passive thumbnails. Slide mode (presenting scene by scene) shows the normal background (`renderFrame(..., {live:false})`).
- **Audit of all 37 scene types** with the live background on: 33 are fully transparent; `image`, `reveal` and `clip` are full-bleed pictures by nature and `section` is a partly-filled design (its accent shape), so they cover part of the video by design. 666 frames (37 types × 3 looks × 2 formats) render without errors.
- `P.live.asset` follows the `asset` key convention, so `.nigar` bundles carry and remap the video automatically (Django test added).
- Tests: `tools/test/live.js` (29 checks with a fake video: pixels prove the video is under the scenes, continuous across scene boundaries, survives every transition, dim/fit/mirror/start/delay, own-background scenes, fade to black, audio plan, export preparation, plus the all-scenes audit) and `tools/test/live_ui.js` (19 checks in the real editor under jsdom: the controls, scrub/play/pause, passive thumbnails, the match-length button including the "too long" warning). Django: 24 tests. `tools/test/live_shots.js` renders scenes over a synthetic video to PNG.
- **Known limits**: not exercised against real video decoding in the build environment (only a fake source) — please try your own mp4 once; scenes you time yourself (no automatic lip-sync to your speech, and captions still come from the scene scripts, not from your voice); the content is centred on purpose, so it can cover your face — use *dim*, or shorter text, or a scene with its own background; a corner "picture-in-picture" layout for the speaker is not part of this release.

## 1.7.0 — video layouts: full screen · corner · half screen (per project and per scene)
- **Three layouts** for your own video (Project tab → Live background → *Video layout*): **Full screen** (as in 1.6.0), **Corner** (picture-in-picture: a rounded card or a circle in one of four corners, with border and soft shadow; size and shape adjustable) and **Half screen** (the video takes one side — left / right / top / bottom — and the scene gets the REST of the frame; share 30–70 %). *Auto* places the speaker where reading ends (right for English, left for fa/ku, on top in a vertical frame) and the corner frame at the top of that side, away from the scene title.
- **A scene is rendered as if its part of the frame were its own screen** (`drawScene` with a viewport: the scene gets its own `NS.env(w, h)`), so a terminal, a chart or a list is re-laid out for the smaller area instead of being squeezed. Backgrounds, camera moves and caching all work in the viewport.
- **Per-scene layout** (`scene.lv`: inherit / full / corner / split / off): e.g. project in *Corner*, the terminal scene in *Half screen*, the title in *Full screen*, the closing scene with *No video*. In *Scene tab → Timing → Video layout in this scene*.
- **No jump between layouts**: the video is one continuous element. Between two "over" layouts (corner ↔ corner ↔ half) its box and corner radius glide; between "under" and "over" (full ↔ corner / half) they cross-fade; the video keeps playing across the change and across every scene transition (fade, slides, zoom, wipe, circle…).
- Burned-in **captions are placed inside the scene's own part** of the frame, never over the video. Crop focus (`focus`) for off-centre speakers; mirror and fit apply to every layout; dim / glass look apply to the full-screen layout (and appear again when some scene uses it).
- Old projects are untouched: no `mode` means full screen, exactly as in 1.6.0 (all 29 earlier live-background checks and 666 frames still pass).
- Tests: `tools/test/layout.js` (62 checks: pure geometry — the video and the scene region tile the frame exactly, auto sides per language and frame shape —, pixels for corner / round / split / tall / Persian, per-scene overrides, all 8 layout-change transitions at start/middle/end and under 4 transition types, caption placement, and a **leak audit over all 37 scene types × 4 arrangements × 2 formats** with the video switched off so a scene painting outside its part would be caught — verified with a negative control: removing the viewport clip makes it fail). `tools/test/layout_ui.js` (18 checks in the real editor: the 3-way switch, the controls of each layout, scrubbing in half-screen mode, the per-scene select, the "look/dim come back when a scene uses full screen" rule). `tools/test/layout_shots.js` renders the layouts to PNG.
- **Known limits**: a corner frame sits ON TOP of the scene and can hide content in that corner (move it, or use half screen at 30 %); not exercised against real video decoding in the build environment (fake source only) — please try your own mp4; scenes are still timed by you, not to your speech; slide mode (presenting scene by scene) does not show the video.

## 1.8.0 — Windows 10 / 11 teaching kit: simulator, 5 scenes, 33-lesson library
- **Windows interface simulator** (`engine/winui.js`, `winscreens.js`): the desktop and taskbar, Start menu, Search, Quick settings / Action center, desktop and file right-click menus, the Run dialog, Settings (home + Display, Personalization, Network, Update pages), File Explorer and Task Manager — each for **Windows 11 and Windows 10**, light and dark, drawn as vectors (≈55 icons) in a 1600×900 design space with large type so it stays readable in a video. No screenshots needed.
- **Elements have names.** Every important part is addressable (`@start`, `@search`, `@app_settings`, `@nav_personalization`, `@card_colors`, `@check_updates`, `@ex_new`, `@item1…8`, `@run_input`, `@tm_endtask` … ≈ 700 named elements). Names resolve to percentages of the screen, so a script reads `click @start` instead of `click 49,95`, and **the same script works in both Windows versions** (a part only one version has is dropped, never an error).
- **Five scenes in a new "Windows" group**: `winscreen` (interactive: cursor, clicks, typing, spotlight, keys, and the new **`screen` verb** that changes the simulated screen right after the click that causes it, with a short cross-fade), `winanatomy` (numbered labels on the parts of a screen, badges never overlap), `winkeys` (shortcuts board with key caps, drawn arrow keys and the Windows logo key; columns line up), `winpath` (Settings › System › Display chips with icons and a highlighted destination, optional quick shortcut) and `windialog` (message / error / UAC dialog over the Windows wallpaper with numbered explanations).
- **Windows library** — 33 lessons × 3 languages × Windows 10/11 (300 scenes) in 7 categories: getting started, files & folders, settings, shortcuts, tools & troubleshooting, command line, Windows 10 & 11. A **Windows 11 / Windows 10 switch** filters and adapts the lessons (paths and screens differ: e.g. Windows Update, Safe Mode, Scale and layout). Narration in the project's language. Search works in all three languages, ignores case, spaces, hyphens and ZWNJ ("wifi" finds "Wi-Fi"). Reached from the top bar, the more-menu, the command palette and the add-scene menu. The dialog is now a shared factory (`libraryDialog`) used by the IT library too.
- Facts in the lessons were checked against Microsoft documentation (Windows 10 support ended on 14 October 2025; Windows 11 minimum requirements: 64-bit 1 GHz 2+ cores, 4 GB RAM, 64 GB storage, UEFI Secure Boot, TPM 2.0, DirectX 12, 720p display > 9"). Commands are real (`sfc /scannow`, `DISM /Online /Cleanup-Image /RestoreHealth`, `ipconfig /flushdns`, `netsh winsock reset`, `msinfo32`, `devmgmt.msc` …).
- Also: AI storyboard catalog knows the five scenes (so the AI can write Windows lessons); Markdown outline fences ` ```winscreen ` `winanatomy` `winkeys` `winpath` `windialog` with `key: value` option lines; the demo scene's note bar numbers only steps that have a note.
- Fixed while building (found by the new tests): keyboard arrows drawn instead of typed (missing glyphs); right-to-left layout of the shortcuts board, legends and paths; icons chosen by whole words ("Update" is not "date"); right-click menus kept on screen; chevrons are open lines, not triangles.
- Tests: `tools/test/winlib.js` (41 checks: every named element is inside the screen; the name contract holds in both versions; 56 screen drawings; the script language incl. `screen`; **every one of the 300 library scenes** has resolvable names, trilingual narration and sane duration; 1200 frames render; outline round trips; control checks prove the validator can fail) and `tools/test/win_ui.js` (19 checks in the real editor: group, library dialog, version switch, category/search, inserting a lesson in the project language, editing the scene). `win_shots.js`, `winscene_shots.js`, `lib_shots.js` render PNGs.
- **Known limits**: the simulator is a faithful but simplified picture of Windows (a very recent build may look slightly different — use a real screenshot with the *Software demo* scene for those parts); Windows interface labels are English (what most learners see) and a right-to-left Persian Windows UI is not simulated; Windows 10 pages are simplified; not run against a real browser in the build environment (Node canvas and jsdom only).

## 1.9.0 — Promo kit: ads for apps and software (Android · Windows · Linux · Mac · web)
- **Promo library** (`engine/promo_library.js`): 23 ready-made templates × 3 languages × 5 platforms, in 7 categories — six **complete ads** (teaser ~16 s, product intro ~25 s, full pitch ~35 s, launch announcement, free/offline tool, “available everywhere”), openers/hooks, product showcase, features, trust, pricing, download & endings. Type the **app name, tagline and website** once at the top of the dialog and every template (text and narration) uses them; a **platform switch** (Android / Windows / Linux / Mac / Web) changes the device frame, the platform-specific feature cards and the download badge. Opened from the toolbar, the ⋯ menu, the add-scene menu and the command palette. The shared library dialog gained a generic switch + app fields (the Windows library is unchanged).
- **Nine new scenes** in a new “Promo & product” group (`engine/scenes_promo.js`, `scenes_promo2.js`): `devices` (phone / tablet / laptop / desktop window / laptop + phone; Android punch-hole, Windows and Linux title bars; your screenshot or the built-in sample UI; glow, tilt-in, glare sweep), `features` (icon cards + travelling highlight), `download` (generic store-style badges, press ripple, progress bar, “Ready to install”, version + address), `kinetic` (slam / slide / zoom / rise beats with flash and ring), `logoreveal` (spotlight, converging lines, hit, shockwave rings, particles, glint), `pricing` (1–4 plans, count-up price, “Free”, popular badge, ticks), `reviews` (stars filled to the rating, one testimonial at a time), `platforms` (hub with dashed spokes) and `launch` (3-2-1 ring countdown then confetti reveal). Right-to-left, tall frames and light/dark themes are handled.
- **11 new sound effects** — riser, impact, sparkle, swipe, click, notify, coin, glitch, stinger, drop, download — levelled to fixed peaks (no clipping), and **4 new music moods**: Promo drive, Neon synthwave, Cinematic build (builds in two stages), Sunny upbeat. The scenes place their own sound cues.
- Outline text: new fences ` ```devices ` ` ```features ` ` ```download ` ` ```kinetic ` ` ```logoreveal ` ` ```pricing ` ` ```reviews ` ` ```platforms ` ` ```launch ` with `key: value` options and one item per line (`icon | name | text`, `plan | price | period | feat; feat | *`, `quote | who | role`, `platforms: android, windows`); export and parse round-trip. The AI catalog knows the nine scenes and gets a short rulebook for app adverts (hook in 3 s, no invented reviews).
- Tests: `tools/test/promo_audio.js` (all 18 effects finite/audible/not clipping, all 11 moods render), `promo_cues.js` (every cue exists and falls inside its scene), `promo_library_test.js` (345 builds, 615 scenes, narration, app name, rendering), `promo_outline.js` (82 scenes round-trip), `promo_ui.js` + `run_promo_ui.sh` (jsdom: dialog, platform switch, app fields, insertion), `promo_shots.js` (PNG contact sheets for a visual check).
- Found and fixed while building: a back-eased value is never exactly 0 (a “ready” state fired early); a ✓ glyph missing from fonts is now drawn as a path; portrait layouts of pricing and reviews.
- **Known limits**: platform badges are generic emoji, not official store logos (by design); reviews, rating and prices in the templates are samples to replace; the sounds and the look were checked by numbers and rendered frames, not by ear — please listen once and tell us what to tune; durations in the ad names are approximate.

## 1.10.0 — Electronics library: a complete basic-electronics course (16:9 · 21:9 · 1:1 · 4:5 · 9:16)
- **Electronics library** (`elec_library.js … elec_library7.js`): **83 ready-made lessons and courses**, narration in Persian, Kurdish and English, every scene laid out separately for wide, ultrawide, square, 4:5 and tall frames. 12 *basics* (what electricity is, voltage, current with conventional vs electron flow, resistance, Ohm's law, power, DC/AC, materials, unit prefixes, schematic symbols, reading diagrams, safety), 36 *components* (resistor, potentiometer, LDR, NTC, ceramic/electrolytic capacitor, inductor, transformer, diode, LED, Zener, Schottky, BJT, MOSFET, SCR, relay, switches, fuse, AA/18650 cells, crystal, buzzer, speaker, DC motor, servo, 555, op-amp, 7805, bridge rectifier, optocoupler, 7-segment, ultrasonic sensor, Arduino, heat sink, breadboard), 11 *circuits* (series, parallel, mixed, Kirchhoff, voltage divider, LDR sensor, RC, rectifier + smoothing, Zener regulator, transistor motor driver, inverting op-amp), 6 *measuring & tools* (multimeter, current, oscilloscope, soldering, datasheets, toolbox), 7 *digital* (binary, gates ×2, flip-flop, PWM, ADC, pull-up input) and 11 *full courses* (quick start, basics, passives, semiconductors, ICs, circuits, measuring, digital, the complete 200-scene course …). Dialog `D.elecLibrary`: toolbar, ⋯ menu, add-scene menu, command palette.
- **Eleven new scenes** in an “Electronics” group — `component`, `resistorcode`, `circuit` (a small text language: parts between two points, multi-terminal parts with terminals such as `Q1.B` / `U1.-`, wires, junctions, ground, text, animated `flow`; switch and LED timing), `ohm`, `scope` (10 waveforms), `gates`, `meter`, `pinout` (9 chips), `breadboard`, `symbols`, `prefixes`.
- **Drawing kit**: 49 schematic symbols (`NS.elec.sym`, with exact terminals, rotation, animated switch/relay/LED), 39 realistic parts (`NS.elec.part`), resistor colour-code and SI-prefix helpers (`NS.elec.resBands`, `NS.elec.fmt`).
- **New font “Nigar Symbols”** (7 KB, a subset of DejaVu Sans: Greek letters, ± × ÷ · ⊕ ¬, arrows, ticks, sub/superscripts) added to the font stack: none of the bundled Latin fonts had **Ω**, so kΩ was blank or inconsistent. Also used as a per-glyph fallback for Arabic fonts that lack ± × °.
- Outline text: fences for all electronics scenes (`component`, `resistorcode`, `circuit`, `ohm`, `scope`, `gates`, `meter`, `pinout`, `breadboard`, `symbols`, `prefixes`) with `key: value` options, `- notes`, `label | value` specs and the circuit text itself; round trip verified on 654 scenes. The AI catalog knows the new scenes, the circuit language and a rulebook for electronics lessons.
- Layout fixes found on the way: Latin words inside a right-to-left column no longer run off the edge (`NS.alignStart`, also applied to the promo scenes); text columns are measured first, scaled to fit and centred.
- Tests: `run_elec_library_tests.sh` (every lesson × 3 languages × 5 shapes × 3 moments ≈ 9 000 frames, run per group to keep memory low), `elec_outline.js`, `circuit_parse_test.js`, `elec_parts_sheet.js`, `elec_ui.js` / `run_elec_ui.sh` (jsdom), contact-sheet tools `elec_shots.js`, `lessonshots.js`.
- **Known limits**: the Kurdish text has not been reviewed by a native speaker; pinouts, example values and meter readings are teaching examples — check datasheets before building; platform and component emoji depend on the viewer's fonts; the 200-scene “complete course” makes a long project.

## 1.10.0 — documentation pass (no code change)
- Added 00_START_HERE.md and docs/ (RULES.md, PROJECT_STATE.md, Manual.html).

## 1.10.1 — bug fixes
- Timed autosaves now prune old automatic versions (limit 40 per project). Manual versions are kept. Projects already over the limit are trimmed on their next automatic snapshot.
- Malformed or crafted `.nigar` files are rejected with HTTP 400 instead of crashing with HTTP 500.
- `tools/test/out/.gitkeep` added so the export test runs on a fresh clone; README test command corrected.
- Two regression tests (26 in total).

## 1.11.0 — continuous integration
- GitHub Actions workflow `tests`: Django checks and tests, plus every JavaScript test; logs uploaded as an artifact.
- `tools/test/ci.sh` runs all JavaScript tests and prints a result table.
- Repository is now public: stricter `.gitignore`, pre-publication checks in the manual, rule updated.


## 1.12.0 — full backup (server side)
- `GET /api/backup/`: every project, version and asset in one zip.
- `POST /api/backup/restore/` (field `file`): only adds data, all or nothing, rebuilds lost asset files.
- 3 new tests. No UI yet (stage 4b). No database or dependency change.


## 1.12.1 — security fix
- Assets can no longer be stored or served with a content type outside the allow-list (stored XSS through a crafted `.nigar` file).
- Also covers rows imported by older versions. No database change.

## 1.13.0
- Home page: full backup download and restore (confirmation, busy/success/error states, fa/ku/en, 44px controls).
- New UI round-trip test `tools/test/backup_ui.js`, part of `ci.sh`.

## 1.14.0
- Diagnostics page (`/diagnostics/`) with a copyable report; browser error capture.
- Rotating server log in `logs/` that never stores messages or exception texts.
- Manual: removed two outdated troubleshooting rows (bugs fixed in 1.10.1).

## 1.15.0
- Setup: shared `tools/env_setup.py` (random key, `.env` mode 0600, never overwritten); `setup.bat` now honours PostgreSQL.
- Clear errors for missing Python or venv; a half-created `.venv` is repaired; `run` scripts stop if migration fails.
- `.gitattributes`: CRLF for `.bat`, LF for `.sh`.

## 1.16.0
- Engine load order lives only in `studio/engine_manifest.json` (Django, home page and Node tests read it). No behaviour change.

## 1.17.0
- Comments and docstrings in `config/` and `studio/` Python files are English only. No code change.

## 1.18.0
- Remaining code comments (engine file headers, `setup.sh`, `.env.example`) are English only. No code change.
