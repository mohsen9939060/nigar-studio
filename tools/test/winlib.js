// Windows simulator + Windows scenes + Windows library: validation. node winlib.js
const { NS, createCanvas } = require("./harness"); const Win = NS.win, WT = NS.winTools;
let failed = 0; const ok = (n, c, x = "") => { console.log((c ? "  ✔ " : "  ✘ ") + n + (x ? "  " + x : "")); if (!c) failed++; };
const S0 = { k: NS.compile(Object.assign(NS.DEFAULT_PROJECT(), { scenes: [] })).theme };

// ======================================================================================= the simulator
const COMBOS = []; for (const ver of ["11", "10"]) for (const screen of Win.screenNames()) for (const page of screen === "settings" ? Win.PAGES : ["home"]) COMBOS.push({ ver, screen, page });
let off = [], total = 0;
for (const c of COMBOS) { const a = Win.anchors(c); for (const [name, r] of Object.entries(a)) { total++; if (!(r.x >= -0.01 && r.y >= -0.01 && r.x + r.w <= 100.05 && r.y + r.h <= 100.05 && r.w > 0 && r.h > 0)) off.push(`${c.ver}/${c.screen}/${c.page}:${name}(${r.x.toFixed(1)},${r.y.toFixed(1)},${r.w.toFixed(1)},${r.h.toFixed(1)})`); } }
ok(`${COMBOS.length} screens (2 versions × screens × settings pages) define ${total} named elements`, total > 600);
ok("every named element lies inside the screen and has a size", off.length === 0, off.slice(0, 5).join(" "));
// the names a script author can rely on (the contract) in BOTH Windows versions
const CONTRACT = { desktop: ["start", "search", "taskview", "explorer", "edge", "tray", "wifi", "volume", "battery", "clock", "notifications", "recyclebin", "thispc", "taskbar", "trayoverflow"], start: ["startmenu", "startsearch", "pinned", "user", "power", "app_settings", "app_edge", "app_notepad", "app_calculator", "app_explorer"], search: ["search_box", "search_results"], quick: ["quickpanel", "qs_wifi", "qs_bluetooth", "qs_airplane", "qs_brightness"], context: ["contextmenu", "ctx_view", "ctx_sort", "ctx_refresh", "ctx_new", "ctx_display", "ctx_personalize"], filemenu: ["contextmenu", "fm_open", "fm_cut", "fm_copy", "fm_rename", "fm_delete", "fm_properties"], run: ["rundialog", "run_input", "run_ok", "run_cancel", "run_browse"], settings: ["settings_search", "nav_system", "nav_network", "nav_personalization", "nav_apps", "nav_accounts", "nav_time", "nav_gaming", "nav_accessibility", "nav_privacy", "nav_update"], explorer: ["addressbar", "ex_search", "ex_new", "ex_cut", "ex_copy", "ex_paste", "ex_rename", "ex_delete", "ex_view", "ex_sort", "ex_desktop", "ex_downloads", "ex_documents", "ex_pictures", "ex_thispc", "items", "item1", "item8", "ex_columns"], taskmgr: ["tm_processes", "tm_performance", "tm_startup", "tm_endtask", "tm_row1", "tm_cpu", "tm_memory"] };
for (const ver of ["11", "10"]) { const miss = []; for (const [screen, names] of Object.entries(CONTRACT)) { const a = Win.anchors({ ver, screen, page: "home" }); names.forEach((n) => { if (!a[n]) miss.push(screen + ":" + n); }); } ok(`Windows ${ver}: every contract name exists on its screen`, miss.length === 0, miss.slice(0, 8).join(" ")); }
const PAGE_NAMES = { display: ["brightness", "nightlight", "nightlight_toggle", "scale", "resolution", "orientation"], personalization: ["card_background", "card_colors", "card_themes", "card_taskbar"], network: ["wifi_toggle", "card_wifi", "card_airplane", "airplane_toggle"], update: ["check_updates", "update_status", "card_history", "card_pause"] };
for (const ver of ["11", "10"]) { const miss = []; for (const [page, names] of Object.entries(PAGE_NAMES)) { const a = Win.anchors({ ver, screen: "settings", page }); names.forEach((n) => { if (!a[n]) miss.push(page + ":" + n); }); } ok(`Windows ${ver}: settings pages expose their controls`, miss.length === 0, miss.join(" ")); }
ok("Windows 11 settings home lists the system cards (card_display…); Windows 10 home lists the category tiles; Windows 10 reaches the same cards on the System page", !!Win.anchor({ ver: "11", screen: "settings", page: "home" }, "card_storage") && !!Win.anchor({ ver: "11", screen: "settings", page: "home" }, "card_display") && !!Win.anchor({ ver: "10", screen: "settings", page: "home" }, "nav_update") && !!Win.anchor({ ver: "10", screen: "settings", page: "display" }, "card_storage"));
ok("unknown names are simply unknown (null, no throw)", Win.anchor({ ver: "11", screen: "desktop" }, "nope") === null && Win.anchor({ ver: "99", screen: "zzz", page: "?" }, "start") !== undefined);
ok("names are case-insensitive", !!Win.anchor({ ver: "11", screen: "desktop" }, "START"));
let blank = [], thrown = 0;
for (const c of COMBOS) for (const mode of ["light", "dark"]) { const cv = createCanvas(480, 270), ctx = cv.getContext("2d"); try { Win.draw(ctx, S0, 0, 0, 480, 270, Object.assign({ mode }, c)); const d = ctx.getImageData(0, 0, 480, 270).data; let distinct = new Set(); for (let i = 0; i < d.length; i += 4 * 211) distinct.add(d[i] + "," + d[i + 1] + "," + d[i + 2]); if (distinct.size < 25) blank.push(`${c.ver}/${c.screen}/${c.page}/${mode}`); } catch (e) { thrown++; console.log("   draw error", c.ver, c.screen, c.page, mode, e.message); } }
ok(`all ${COMBOS.length * 2} screen drawings (light + dark) render without errors and are not blank`, thrown === 0 && blank.length === 0, blank.slice(0, 4).join(" "));
ok("a screen is anchored identically in light and dark (anchors do not depend on colours)", JSON.stringify(Win.anchors({ ver: "11", screen: "start", page: "home", mode: "light" })) === JSON.stringify(Win.anchors({ ver: "11", screen: "start", page: "home", mode: "dark" })));

// ======================================================================================= the script language
const D = (extra) => Object.assign({ ver: "11", screen: "desktop", page: "home", steps: "" }, extra);
let p = WT.wplan(D({ steps: "click @start | a\nscreen start\nclick @app_settings | b\nscreen settings personalization\nclick @card_colors | c" }));
ok("named targets resolve against the screen that is active at that step", p.steps.filter((s) => s.k === "click").length === 3 && p.steps.every((s) => s.k !== "click" || (s.x > 0 && s.y > 0)));
p = WT.wplan(D({ steps: "click @app_settings | wrong screen: not on the desktop" })); ok("a name the current screen does not have drops the step (no error)", p.n === 0);
p = WT.wplan(D({ steps: "screen start\nclick @app_settings | x" })); ok("…but after `screen start` it is found", p.n === 2);
p = WT.wplan(D({ steps: "click @start | a\nscreen start" })); const sst = p.steps[1];
ok("a screen change happens just after the click that causes it", sst.k === "screen" && sst.at > p.steps[0].start + p.steps[0].clicks[0] && sst.at < p.steps[0].end + 0.01, `at=${sst.at.toFixed(2)} click=${(p.steps[0].start + p.steps[0].clicks[0]).toFixed(2)}`);
ok("screenAt: before / after the change, with a short cross-fade", (() => { const a = WT.screenAt(p, D({}), 0.5), b = WT.screenAt(p, D({}), sst.at + 0.1), c = WT.screenAt(p, D({}), sst.at + 1); return a.cur.screen === "desktop" && b.cur.screen === "start" && b.prev.screen === "desktop" && b.q > 0 && b.q < 1 && c.q === 1; })());
ok("step numbers in the note bar count only steps with a note", (() => { const pl = WT.wplan(D({ steps: "click @start | one\nscreen start\nclick @pinned | two" })); return pl.steps.filter((s) => s.note).length === 2; })());
ok("highlight with two names frames both", (() => { const pl = WT.wplan(D({ steps: "highlight @wifi @volume @battery | tray" })), s = pl.steps[0], a = Win.anchor(D({}), "wifi"), c = Win.anchor(D({}), "battery"); return s && s.x <= a.x + 0.01 && s.x2 >= c.x + c.w - 0.01; })());
ok("old demo syntax (coordinates) still works in the Windows scene", WT.wplan(D({ steps: "click 50,50 | x\nkey Win+R | y" })).n === 2);

// ======================================================================================= helper parsers
const kp = WT.parseKeys("# Section\nWin+E | Open\nCtrl+Shift+Esc | Task Manager\n// comment\n\nlonely");
ok("parseKeys: sections, combos and descriptions", kp.length === 4 && kp[0].section === "Section" && kp[1].keys.join() === "Win,E" && kp[2].keys.length === 3 && kp[3].desc === "");
ok("parseKeys: limited to 24 rows", WT.parseKeys("A | x\n".repeat(60)).length === 24);
ok("splitPath: > › → separators, trims, max 9", WT.splitPath("Settings > System › Display → Scale").join("|") === "Settings|System|Display|Scale" && WT.splitPath("a>b>c>d>e>f>g>h>i>j>k").length === 9);
ok("iconFor: known words get an icon, unknown get none", WT.iconFor("Personalization") === "brush" && WT.iconFor("Network & internet") === "wifi" && WT.iconFor("Windows Update") === "refresh" && WT.iconFor("Zzz") === null);
ok("every icon iconFor can return exists in the simulator", ["logo", "gear", "monitor", "wifi", "bluetooth", "brush", "apps", "user", "clock", "game", "access", "shield", "refresh", "volume", "bell", "power", "desktop", "folder", "search", "taskview", "trash"].every((n) => Win.ICONS[n]));

// ======================================================================================= the library
const LIB = NS.WIN_LIBRARY, CATS = NS.WIN_CATS.map((c) => c[0]), LANGS = ["fa", "ku", "en"];
ok(`library: ${LIB.length} lessons in ${CATS.length} categories, unique ids`, LIB.length >= 30 && new Set(LIB.map((p) => p.id)).size === LIB.length && LIB.every((p) => CATS.includes(p.cat)));
ok("library: every lesson has a trilingual name and description and valid versions", LIB.every((p) => LANGS.every((l) => p.n[l] && p.d[l]) && p.vers.length && p.vers.every((v) => ["11", "10"].includes(v))));
ok("library: every category is used", CATS.every((c) => LIB.some((p) => p.cat === c)));
let issues = [], scenes = 0, frames = 0, bad = 0; const ctx = createCanvas(960, 540).getContext("2d"), E = NS.env(960, 540);
for (const p of LIB) for (const l of LANGS) for (const v of p.vers) {
  const tag = `${p.id}/${l}/${v}`, raw = p.make(l, v), norm = NS.winScenes(p.id, l, v); if (!raw.length || raw.length !== norm.length) { issues.push(tag + ": no scenes"); continue; }
  raw.forEach((r, i) => { scenes++; const d = norm[i].data, sx = `${tag}#${i + 1}:${r.type}`;
    if (!NS.SCENES[r.type]) { issues.push(sx + " unknown scene type"); return; }
    if (!r.nar || LANGS.some((x) => !r.nar[x] || r.nar[x].length < 20)) issues.push(sx + " narration missing/short");
    if (JSON.stringify(d).includes("undefined")) issues.push(sx + " contains 'undefined'");
    if (r.type === "winscreen") { const parsed = NS.demo.parse(d.steps).length, planned = WT.wplan(d); if (planned.n !== parsed) issues.push(`${sx} ${parsed - planned.n} step(s) dropped (unknown @name for ${v})`); if (planned.n < 2) issues.push(sx + " fewer than 2 steps"); planned.steps.filter((s) => s.k === "screen").forEach((s) => { if (!Win.SCREENS[s.screen]) issues.push(`${sx} unknown screen '${s.screen}'`); if (s.page && !Win.PAGES.includes(s.page)) issues.push(`${sx} unknown page '${s.page}'`); }); }
    if (r.type === "winanatomy") { const lines = d.items.split("\n").filter((x) => x.trim().startsWith("@")).length, n = WT.parseItems(d.items, d).length; if (n < 2) issues.push(sx + " fewer than 2 parts"); const names = d.items.split("\n").filter((x) => x.trim().startsWith("@")).flatMap((x) => (x.split("|")[0].match(/@([A-Za-z0-9_]+)/g) || []).map((y) => y.slice(1))), other = v === "11" ? "10" : "11", wrong = names.filter((nm) => !Win.anchor(d, nm) && !Win.anchor(Object.assign({}, d, { ver: other }), nm)); if (wrong.length) issues.push(`${sx} names that exist in NEITHER Windows version: ${wrong.join(",")}`); }
    if (r.type === "winkeys") { const rows = WT.parseKeys(d.keys); if (rows.filter((x) => x.keys).length < 2) issues.push(sx + " fewer than 2 shortcuts"); if (rows.some((x) => x.keys && !x.desc)) issues.push(sx + " shortcut without description"); }
    if (r.type === "winpath") { if (WT.splitPath(d.path).length < 2) issues.push(sx + " path too short"); }
    if (r.type === "windialog") { const lines = d.notes.split("\n").filter((x) => x.includes("|")).length, n = WT.parseNotes(d.notes, d, ctx, { k: S0.k, E, u: 1 }, { x: 0, y: 0, w: 480, h: 500, u: 1 }).length; if (n < lines) issues.push(`${sx} ${lines - n} dialog note(s) point at nothing`); }
    const dur = NS.SCENES[r.type].dur(d); if (!(dur >= 3 && dur <= 180)) issues.push(sx + " duration " + dur);
  });
  // render every scene of the lesson at three moments in 16:9 and once vertical
  for (const [W, H] of [[640, 360], [360, 640]]) { const P = NS.DEFAULT_PROJECT(); P.lang = l; P.format = { w: W, h: H, fps: 30 }; P.fade = { in: 0, out: 0 }; P.scenes = norm; let C; try { C = NS.compile(P); } catch (e) { issues.push(tag + " compile: " + e.message); continue; }
    const cv = createCanvas(W, H), cx = cv.getContext("2d"); for (const it of C.items) for (const f of (W > H ? [0.15, 0.5, 0.9] : [0.6])) { try { NS.renderFrame(cx, C, it.start + it.dur * f, { W, H }); frames++; } catch (e) { bad++; if (bad < 4) console.log("   render error", tag, e.message); } } }
}
ok(`library: ${scenes} scenes (33 lessons × 3 languages × versions) are valid — no dropped steps, no unresolved names, narration in 3 languages, sane durations`, issues.length === 0, issues.slice(0, 6).join(" ; ") + (issues.length > 6 ? ` … +${issues.length - 6}` : ""));
ok(`library: ${frames} frames rendered (16:9 and vertical) without errors`, bad === 0 && frames > 1000, "errors=" + bad);
ok("library: Persian lessons really are in Persian, Kurdish in Kurdish script", LIB.every((p) => /[\u0600-\u06FF]/.test(p.n.fa) && /[\u0600-\u06FF]/.test(p.n.ku) && /[A-Za-z]/.test(p.n.en)));
ok("library: lessons restricted to one version are refused for the other", NS.winScenes("keys-win11", "en", "10").length === 0 && NS.winScenes("keys-win11", "en", "11").length === 1 && NS.winScenes("nope", "en", "11").length === 0);
ok("library: the same lesson differs between versions where Windows differs (paths and screens)", (() => { const a = NS.winScenes("windows-update", "en", "11").map((s) => s.data.path || "").join(), b = NS.winScenes("windows-update", "en", "10").map((s) => s.data.path || "").join(); return a !== b && /Update & Security/.test(b) && !/Update & Security/.test(a); })());
// ======================================================================================= Markdown outline round trip
(() => { const O = NS.outline || NS.Outline || NS.O; if (!O) { ok("outline module found", false); return; }
  const cases = { winscreen: { ver: "10", screen: "start", page: "home", mode: "dark", steps: "click @start | go\nscreen settings network\nclick @wifi_toggle | turn it on" }, winanatomy: { ver: "10", screen: "explorer", mode: "light", title: "Parts", items: "@addressbar | Where you are\n@ex_search | Search" }, winkeys: { title: "Keys", keys: "# Files\nWin+E | Open Explorer\nCtrl+C | Copy" }, winpath: { ver: "10", title: "Find it", path: "Settings > System > Display", alt: "Win+I", badge: false }, windialog: { ver: "10", kind: "error", title: "Setup.exe - Application Error", message: "The app could not start", detail: "Code 0xc000007b", buttons: "OK|Cancel", mode: "dark", notes: "icon | red means trouble\nbutton 1 | closes the app" } };
  for (const [type, data] of Object.entries(cases)) { let good = false, why = ""; try { const P = NS.DEFAULT_PROJECT(); P.scenes = [NS.normScene({ type, data: Object.assign(NS.SCENES[type].def(), data), narr: "Spoken text." })]; const md = O.stringify(P), back = O.parse(md), sc = (back.scenes || back)[0]; good = !!sc && sc.type === type && sc.narr === "Spoken text." && Object.entries(data).every(([k, v]) => String(sc.data[k]) === String(v)); if (!good) why = JSON.stringify(sc && Object.fromEntries(Object.keys(data).map((k) => [k, sc.data[k]]))).slice(0, 220) + " <- md: " + md.slice(0, 160).replace(/\n/g, "⏎"); } catch (e) { why = e.message; }
    ok(`outline: \`\`\`${type} round-trips (every field and the narration)`, good, why); }
  const md = "## Open Settings\n```winscreen\nver: 10\nclick @start | go\n```\n";
  const sc = ((O.parse(md).scenes) || O.parse(md))[0]; ok("outline: a hand-written ```winscreen fence with an option line is understood", sc && sc.type === "winscreen" && sc.data.ver === "10" && sc.data.steps === "click @start | go" && sc.data.title === "Open Settings");
  ok("outline: aliases (windows, winparts) map to the right scenes", O.FENCE.windows === "winscreen" && O.FENCE.winparts === "winanatomy"); })();
ok("validator control: a lesson step with a wrong name IS detected", (() => { const d = D({ steps: "click @nope | x\nclick @start | y" }); return NS.demo.parse(d.steps).length - WT.wplan(d).n === 1; })());
ok("validator control: an anatomy item with a wrong name is dropped (so the check above can fail)", WT.parseItems("@nope | x\n@start | y", D({})).length === 1);
console.log(failed ? "\nFAILED: " + failed : "\nALL WINDOWS CHECKS PASSED"); process.exit(failed ? 1 : 0);
