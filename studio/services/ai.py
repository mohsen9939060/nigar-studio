"""
Optional AI: turn a topic or rough notes into a ready storyboard (list of scenes).
Works with the Anthropic API or a local Ollama server. The browser validates & normalises every scene,
so the model can never break a project.
هوش مصنوعی اختیاری: از یک موضوع یا یادداشت خام، استوری‌برد کامل (فهرست صحنه‌ها) می‌سازد.
"""
import json
import re
import urllib.error
import urllib.request

from django.conf import settings

LANG_NAMES = {"fa": "Persian (Farsi), Persian script", "ku": "Central Kurdish (Sorani), Arabic script, with ڕ ڵ ۆ ێ ە ڤ letters", "en": "English"}

# keep in sync with static/studio/js/engine/scenes_*.js  (tools/check_catalog.js verifies it)
CATALOG = """\
Scene types and their "data" fields (all text fields are plain strings; use **word** to emphasise a word):
- title:    {title, sub, meta}
- section:  {title, sub}                                  chapter divider
- bullets:  {title, style: dots|numbers|check|cards, items: [{t, s?, i?}]}      t=point, s=small detail, i=one emoji
- text:     {head, body, mode: plain|statement|callout}
- quote:    {text, who, role}
- term:     {term, pron, kind, def, example, extra}       definition card (vocabulary, concept)
- compare:  {title, a: {h, items: [str]}, b: {h, items: [str]}, vs}
- steps:    {title, steps: [{h, d}]}                      process, 3-6 steps
- timeline: {title, events: [{when, h, d}]}               3-7 events
- cards:    {title, items: [{h, d, i}]}                   3-6 feature cards, i=emoji
- stats:    {title, style: big|ring|bar, items: [{v: number, pre, suf, l, i}]}    1-4 numbers
- chart:    {title, type: column|bar|line|area|pie|donut, labels: [str], series: [{name, values: [number]}], unit, note}
- table:    {title, head: [str], rows: [[str]]}
- code:     {title: filename, lang: js|python|html|css|sql|bash|json|c, code, hl: "2-4" (optional), type: true}
- formula:  {title, lines: [{t, note}]}                   equation steps, use ^ for powers, _ for subscripts, a/b for fractions, sqrt(x)
- quiz:     {q, opts: [str], ans: index_of_correct_option, time: seconds, expl}
- mindmap:  {center, branches: [{t, kids: [str]}]}        3-6 branches
- verse:    {title, poet, lines: [{t, tr}]}               poem or lyric lines, tr = translation (optional)
- flow:     {title, code}            flowchart as text, Mermaid-like: "start([Start]) --> a[Read input]", "a --> b{Valid?}", "b -->|Yes| c[Save]", "b -->|No| a"; shapes [ ] process, ([ ]) start/end, { } decision, [/ /] input-output, [( )] database; add "direction LR" for left-to-right
- sequence: {title, code}            sequence diagram as text: "autonumber", "Browser -> Server: GET /index.html", "Server --> Browser: 200 OK", "Note over Server: text"
- network:  {title, code}            network map as text: "pc1[laptop|Laptop] --- sw[switch|Switch]", "sw --- r[router|Router]", "r ==> net[cloud|Internet]" (kinds: pc laptop server router switch firewall cloud phone ap db user printer)
- terminal: {title, style: linux|mac|powershell|cmd|python, code}   command-line session; lines starting with "$ " are typed commands, other lines are output ("!! " error, "++ " success)
- filetree: {title, code}            folder tree, 2-space indentation, folders end with "/", comments after "  # "
- bits:     {title, mode: bits|divide|text, value, width: 8|16|32, signed, dotted, base: 2|8|16, text}   number-system visualiser: bits (binary/hex/octal), conversion by repeated division, or text → UTF-8 bytes
- er:       {title, dir: LR|TD, code}   database ER diagram as text: entity name on its own line, indented columns "*id : int" (primary key) "^user_id : int" (foreign key) "name : text", then relations "Customer ||--o{ Order : places" (|| one, |o zero-or-one, }o zero-or-many, }| one-or-many)
- demo:     {title, steps}   animated software tutorial (screenshot optional; a sample app window is drawn if none). steps = text, one step per line: "click 42,18 | note", "dblclick x,y", "rclick x,y", "move x,y", "type x,y \"text\" | note", "highlight x1,y1 x2,y2 | note", "key Ctrl+S | note", "wait 1.5", "say | note". x,y are percentages 0-100 of the window (left/top = 0). Use 3-7 steps with short notes; the first click usually targets a menu/toolbar near the top-left (x 5-40, y 3-10).
- winscreen:  {ver, screen, page, title, steps}   WINDOWS 10/11 TUTORIAL on a simulated screen (no screenshot needed) with an animated cursor. ver "11" or "10". screen: desktop | start | search | quick | context | filemenu | run | settings | explorer | taskmgr (page only for settings: home | display | personalization | network | update). steps = text, one per line: "click @start | note", "dblclick @x", "rclick @x", "type @run_input \"msconfig\" | note", "highlight @pinned | note", "key Win+R | note", "wait 1", "say | note" and "screen start" / "screen settings personalization" to CHANGE the simulated screen right after a click. Elements are addressed by NAME, never by coordinates: taskbar @start @search @taskview @widgets @explorer @edge @tray @wifi @volume @battery @clock @notifications @recyclebin @thispc; start menu @startsearch @pinned @recommended @user @power @app_settings @app_edge @app_notepad @app_calculator @app_explorer; settings @settings_search @nav_system @nav_network @nav_personalization @nav_apps @nav_accounts @nav_time @nav_gaming @nav_accessibility @nav_privacy @nav_update @card_display @card_storage @card_colors @card_background @check_updates @scale @resolution @brightness @nightlight @wifi_toggle; explorer @addressbar @ex_search @ex_new @ex_cut @ex_copy @ex_paste @ex_rename @ex_delete @ex_downloads @ex_documents @item1..@item8; context menus @ctx_new @ctx_refresh @ctx_display @ctx_personalize @fm_open @fm_rename @fm_delete @fm_properties; run @run_input @run_ok @run_cancel; task manager @tm_processes @tm_performance @tm_startup @tm_row1 @tm_endtask; quick settings @qs_wifi @qs_airplane @qs_brightness. A name must exist on the screen that is active at that step. Use 3-8 steps with short notes in the project language; UI names stay in English (that is what the learner sees).
- winanatomy: {ver, screen, page, title, items}   the same simulated screens with NUMBERED labels ("what is what"). items = one per line "@name | label" (several names can share one frame: "@wifi @volume @battery | System tray"). 4-7 items.
- winkeys:    {title, keys}   keyboard shortcuts board with the Windows logo key. keys = one per line "Win+E | what it does"; a line "# Section" starts a section; keys joined by +, key names like Win Ctrl Shift Alt Tab Esc Left Right Up Down. 4-14 shortcuts.
- winpath:    {ver, title, path, alt, badge}   "where to find it": path = "Settings > System > Display > Scale" (use > between steps, English Windows menu names), alt = optional quick shortcut like "Win+I", badge = show the Windows version chip.
- windialog:  {ver, kind, title, message, detail, buttons, notes}   a Windows dialog / error / UAC prompt with numbered explanations. kind: warning | error | info | question | uac. buttons "Yes|No". notes = lines "title | …", "icon | …", "message | …", "detail | …", "button 1 | …" (explanations in the project language).
- devices:  {title, device, platform, caption, float, tilt}   PROMO: the app on a device frame (the sample app UI is drawn unless the person adds a screenshot). device: phone | tablet | laptop | desktop (window) | multi (laptop + phone). platform sets frame style and badge: android | windows | linux | mac | web | none
- features: {title, items: [{i, t, s}]}   PROMO: 2-9 feature cards; i = ONE emoji icon, t = 1-3 word feature name, s = one short line (max 8 words)
- download: {app, sub, android, windows, linux, mac, web, ver, url}   PROMO call to action: store-style badges for the platforms set to true (default android+windows+linux), animated download bar, then version and web address. Use as the LAST scene of an app advert
- kinetic:  {lines: [str], style: mix|slam|slide|zoom|rise, per, flash}   PROMO kinetic typography: each line is one full-screen beat (1-4 words each, 2-6 lines). **word** highlights. Great as the opening hook ("Tired of X?", "Meet **App**")
- logoreveal: {name, tagline, burst}   PROMO cinematic logo/brand reveal with particles. Use as the opener or right after a hook; the person can add the logo image later
- pricing:  {title, cur, plans: [{n, p, per, f, hot}]}   PROMO: 1-4 plans. n=plan name, p=price as a number string (\"0\" shows Free), per=period (\"mo\"), f=features one per line (3-4 short lines), hot=true for the single most popular plan. cur e.g. \"$\"
- reviews:  {title, rating, count, items: [{q, who, role}]}   PROMO star rating (1-5, one decimal) with testimonial quotes. NEVER invent real people or statistics: only use when the person gave real ones, otherwise leave this scene out
- platforms: {title, app, android, windows, linux, mac, web}   PROMO hub: the app icon in the middle with the chosen platforms around it ("Any device, anywhere")
- launch:   {title, count, reveal, sub, url}   PROMO countdown (count seconds, 1-10) then a confetti reveal text such as \"Out now!\" with sub line and address
PROMO / APP-ADVERT videos (an ad for an app, product or software): open with kinetic or logoreveal (hook within 3 seconds), show the product with devices, then features (benefits, not technical specs), optionally reviews/pricing ONLY with facts the person supplied, and end with download or launch instead of outro. Keep the whole ad 15-45 seconds: 4-7 scenes, narr 1 short punchy sentence each.
- component: {title, part, sym, ohms, chip, color, what, points[], specs[{k,v}], formula}   ELECTRONICS: one component: realistic picture + schematic symbol + facts. part = resistor | ceramiccap | ecap | filmcap | inductor | led | diode | zener | bjt | to220 | dip | battery_aa | battery_9v | coincell | li18650 | toggle | tactile | slidesw | relay | fuse | buzzer | speaker | pot | trimmer | ldr | ntc | crystal | transformer | motor | servo | breadboard | jumper | seg7 | optocoupler | ultrasonic | bridge | arduino | heatsink; sym = auto | none | any symbol name (resistor, capacitor, ecap, inductor, diode, led, zener, npn, pnp, nmos, pmos, scr, battery, switch, opamp, and, or, not, nand, nor, xor …); ohms e.g. "4.7k" (resistor bands); chip = text on an IC. what = one sentence, points = 2-3 short facts, specs = 2-3 {k:"Voltage", v:"5 V"}
- resistorcode: {title, ohms, tol, five, chart}   ELECTRONICS: how to read a resistor's colour bands (ohms like "4.7k" or "220"; tol 1|2|5|10; five = 5-band)
- circuit: {title, code, points[], mode, std}   ELECTRONICS: schematic drawn from text with animated current. code = one statement per line, grid coordinates (x right, y down): `R1 resistor 5,1 9,1 "330Ω"` (two-terminal part between two points: resistor, capacitor, ecap, inductor, diode, led, zener, schottky, cell, battery, dcsource, acsource, switch, button, fuse, lamp, motor, speaker, buzzer, ldr, ntc, voltmeter, ammeter), `Q1 npn 5,4 "BC547" size=2.4` (multi-terminal part at one point; terminals Q1.B Q1.C Q1.E, opamp U1.- U1.+ U1.out, pot P1.A P1.B P1.W), `wire 1,1 5,1 Q1.C`, `dot x,y`, `gnd x,y`, `vcc x,y "5V"`, `text x,y "Vout" color=accent`, `flow 1,1 9,1 9,5 1,5 1,1 from=2.5` (animated current along a path). Options: onat=2.4 (switch closes at that second), glowat=2.8 (LED/lamp lights), gc=#ff4d4d. Keep circuits small (4-8 parts) and axis-aligned; ALWAYS add a flow line along the loop. mode conv | electron; points = 1-3 short notes
- ohm: {title, solve, v, i, r, points[]}   ELECTRONICS: worked Ohm's-law example. solve = I | V | R | P; give the two known values (v "9", i "20m", r "4.7k")
- scope: {title, wave, freq, amp, duty, what, points[], formula}   ELECTRONICS: oscilloscope. wave = sine | square | triangle | saw | pwm | half | full | ripple | charge | discharge; freq in Hz ("50", "1k"), amp in volts, duty 5-95 (pwm)
- gates: {gate, what, points[], table}   ELECTRONICS: a logic gate with a cycling truth table. gate = and | or | not | nand | nor | xor | xnor | buf
- meter: {title, mode, reading, object, range, what, points[]}   ELECTRONICS: multimeter measuring a part. mode = dcv | acv | dca | ohm | cont | diode; reading e.g. "9.12"
- pinout: {title, chip, focus, what, points[]}   ELECTRONICS: pin diagram. chip = ne555 | lm741 | lm358 | hc00 | hc04 | l293d | cd4017 | bc547 | l7805; focus = pins to highlight ("2,6")
- breadboard: {title, mode, what, points[]}   ELECTRONICS: mode = anatomy (which holes connect) | led (build an LED circuit)
- symbols: {title, set, kinds, parts}   ELECTRONICS: gallery of schematic symbols; set = basic | passive | semis | sources | switches | gates (or kinds = "resistor, led, npn"); parts = true flips each to the real part
- prefixes: {title, value, unit, focus, what, points[]}   ELECTRONICS: unit-prefix ladder (G M k · m µ n p) with a conversion example (value "4700", unit "Ω", focus k|M|m|µ|n|p|G)
ELECTRONICS lessons (basic electronics, components, circuits): use the electronics scenes above; open with a short title or cards scene, explain with component / circuit / ohm / scope, finish with a quiz. Physical facts must be correct and conventional (current flows + to −; LED needs a series resistor; electrolytic capacitors are polarised). Write units with the real symbols: Ω µ kΩ.
- layers:   {title, numbering: desc|asc|none, items: [{n, d, e}]}   stacked layers (OSI, TCP/IP, software stack): n=name, d=short description, e=examples
- chat:     {title, items: [{side: a|b, text}]}            simulated two-person chat/DM conversation, 3-8 messages
- outro:    {title, sub, lines: [str], handle}
Every scene object: {type, data, narr, note}  narr = the exact words the presenter says (1-3 short sentences, 120-280 chars); note = private speaker note (optional).
"""

SYSTEM = (
    "You are a world-class educator and video producer who turns a topic into a clear, engaging, accurate storyboard. "
    "Rules: (1) Output ONLY one JSON object, no markdown fences, no commentary. (2) Shape: "
    '{"title": str, "scenes": [ {"type": str, "data": {...}, "narr": str, "note": str} ]}. '
    "(3) Use only scene types from the catalog and only their fields. (4) Start with a title scene, finish with an outro scene. "
    "(5) Vary scene types — never use the same type more than twice in a row; prefer visual types (steps, chart, compare, mindmap, stats) when the content fits. "
    "(6) Keep on-screen text SHORT (a slide is read in seconds); put the explanation into narr. "
    "(7) Never invent statistics, quotes, dates or sources: if you are not sure of a number, use a qualitative statement instead. "
    "(8) Write all text in the requested language and script. "
    "(9) The 'narr' of every scene must read naturally when spoken aloud."
)


def configured():
    return bool(settings.ANTHROPIC_API_KEY or settings.OLLAMA_URL)


def provider():
    return "anthropic" if settings.ANTHROPIC_API_KEY else ("ollama" if settings.OLLAMA_URL else "")


def _post(url, payload, headers):
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=settings.AI_TIMEOUT) as r:
        return json.loads(r.read().decode("utf-8"))


def extract_json(text):
    """Pull the first JSON object out of a model reply (tolerates code fences and chatter)."""
    text = (text or "").strip()
    text = re.sub(r"^```(?:json)?|```$", "", text, flags=re.M).strip()
    start = text.find("{")
    if start < 0:
        raise ValueError("no json")
    depth, in_str, esc = 0, False, False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
        elif ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return json.loads(text[start:i + 1])
    raise ValueError("unterminated json")


def build_prompt(topic, lang, minutes, audience, style, notes, scenes):
    return (f"{CATALOG}\n"
            f"TOPIC: {topic}\n"
            f"LANGUAGE: {LANG_NAMES.get(lang, LANG_NAMES['fa'])}\n"
            f"TARGET LENGTH: about {minutes} minute(s) of video, around {scenes} scenes\n"
            f"AUDIENCE: {audience or 'general learners'}\n"
            f"STYLE: {style or 'clear, friendly, concrete examples'}\n"
            f"AUTHOR'S NOTES (use as the source of truth, keep their facts):\n{notes or '—'}\n")


def outline(topic, lang="fa", minutes=3, audience="", style="", notes="", scenes=None):
    if not configured():
        return {"ok": False, "error": "not_configured"}
    minutes = max(1, min(30, int(minutes or 3)))
    scenes = max(4, min(40, int(scenes or round(minutes * 3.2 + 2))))
    user = build_prompt(str(topic)[:600], lang, minutes, str(audience)[:200], str(style)[:200], str(notes)[:12000], scenes)
    try:
        if settings.ANTHROPIC_API_KEY:
            data = _post("https://api.anthropic.com/v1/messages",
                         {"model": settings.ANTHROPIC_MODEL, "max_tokens": 8000, "system": SYSTEM,
                          "messages": [{"role": "user", "content": user}]},
                         {"content-type": "application/json", "x-api-key": settings.ANTHROPIC_API_KEY,
                          "anthropic-version": "2023-06-01"})
            text = "".join(b.get("text", "") for b in data.get("content", []))
        else:
            data = _post(settings.OLLAMA_URL.rstrip("/") + "/api/chat",
                         {"model": settings.OLLAMA_MODEL, "stream": False, "format": "json",
                          "messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": user}]},
                         {"content-type": "application/json"})
            text = (data.get("message") or {}).get("content", "")
        obj = extract_json(text)
    except urllib.error.HTTPError as e:
        return {"ok": False, "error": "http", "status": e.code}
    except (urllib.error.URLError, TimeoutError, OSError):
        return {"ok": False, "error": "network"}
    except ValueError:
        return {"ok": False, "error": "bad_reply"}
    sc = obj.get("scenes")
    if not isinstance(sc, list) or not sc:
        return {"ok": False, "error": "bad_reply"}
    clean = []
    for s in sc[:60]:
        if isinstance(s, dict) and isinstance(s.get("type"), str) and isinstance(s.get("data", {}), dict):
            clean.append({"type": s["type"], "data": s.get("data", {}), "narr": str(s.get("narr", ""))[:1200], "note": str(s.get("note", ""))[:600]})
    return {"ok": True, "title": str(obj.get("title", ""))[:200], "scenes": clean, "provider": provider()}
