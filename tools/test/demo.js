// Demo-scene tests (pure logic + render fuzz, no browser): node demo.js
const { NS, createCanvas } = require("./harness");
let failed = 0; const ok = (n, c, x = "") => { console.log((c ? "  ✔ " : "  ✘ ") + n + (x ? "  " + x : "")); if (!c) failed++; };
const D = NS.demo, near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// ---- parser
const p = D.parse(['# a comment', '', 'click 42,18 | Open the menu', 'dblclick 30 40', 'rclick 10,20', 'move 50,50', 'type 55,45 "Nigar | Studio" | Name it', 'type "no position"', 'highlight 80,60 10,20 | Look', 'key Ctrl + S | Save', 'wait 2.5', 'say | Only a note', 'blah blah', 'click 1', 'highlight 1,2,3', 'key'].join("\n"));
ok("valid lines parse, junk is ignored (no throw)", p.map((s) => s.k).join(",") === "click,dblclick,rclick,move,type,type,highlight,key,wait,say", p.map((s) => s.k).join(","));
ok("click: coordinates and note", p[0].x === 42 && p[0].y === 18 && p[0].note === "Open the menu");
ok("a | inside quotes is not the note separator", p[4].text === "Nigar | Studio" && p[4].note === "Name it");
ok("type without position keeps text, no coordinates", p[5].text === "no position" && p[5].x === undefined);
ok("highlight corners are normalised (min/max)", p[6].x === 10 && p[6].y === 20 && p[6].x2 === 80 && p[6].y2 === 60);
ok("key text", p[7].text === "Ctrl + S"); ok("wait seconds", near(p[8].secs, 2.5)); ok("say = note only", p[9].note === "Only a note");
const fa = D.parse('کلیک ۴۲٫۵،۱۸ | منو\nتایپ ۵۰,۵۰ "سلام" | بنویس\nقاب ۱۰,۱۰ ۴۰,۴۰\nکلید Ctrl+S\nمکث ۲');
ok("Persian verbs and digits (۴۲٫۵،۱۸)", fa.length === 5 && near(fa[0].x, 42.5) && fa[0].y === 18 && fa[1].text === "سلام" && fa[2].x2 === 40 && fa[4].secs === 2, JSON.stringify(fa.map((s) => s.k)));
const ku = D.parse('کرتە 10,10\nبنووسە 20,20 "سڵاو"\nدووکرتە 30,30'); ok("Kurdish verbs", ku.map((s) => s.k).join() === "click,type,dblclick");
const over = D.parse("click 500,-20"); ok("coordinates are clamped to 0..100", over[0].x === 100 && over[0].y === 0);
ok("at most 40 steps", D.parse("click 1,1\n".repeat(90)).length === 40);
ok("garbage input never throws", D.parse(null).length === 0 && D.parse(undefined).length === 0 && D.parse(12345).length === 0);

// ---- plan
const plan = D.plan({ steps: D.EXAMPLES.form });
ok("plan: contiguous, ordered steps", plan.steps.every((s, i) => s.end > s.start && (i === 0 || near(s.start, plan.steps[i - 1].end))) && plan.n === 5);
ok("plan: total = last end + outro", near(plan.total, plan.steps[4].end + 1.1));
ok("plan: clicks fall inside their step", plan.steps.every((s) => s.clicks.every((c) => c > 0 && c < s.dur)));
ok("plan: a long note extends a short step", D.plan({ steps: "say | " + "word ".repeat(40) }).steps[0].dur > 3);
ok("scene duration follows the plan (clamped 3..180)", near(NS.SCENES.demo.dur({ steps: D.EXAMPLES.form }), plan.total) && NS.SCENES.demo.dur({ steps: "" }) === 3);
const at = (T) => D.at(plan, T);
ok("cursor starts at the parking spot and fades in", at(0).i === -1 && at(0).a < 1 && at(0.9).a === 1);
const s0 = plan.steps[0]; ok("cursor arrives on the click target", near(at(s0.start + s0.mv + 0.01).x, s0.to.x, 0.01) && near(at(s0.start + s0.mv + 0.01).y, s0.to.y, 0.01));
ok("camera eases back out after the last step", at(plan.steps[4].end + 2).zf === 0 && at(plan.steps[2].start + 2).zf > 0.9);
ok("cues: clicks pop, typing keys", NS.SCENES.demo.cues({ steps: D.EXAMPLES.form }).some((c) => c.k === "pop") && NS.SCENES.demo.cues({ steps: D.EXAMPLES.form }).some((c) => c.k === "key"));

// ---- outline round trip
const O = NS.outline || NS.Outline || NS.O; let rt = false;
try { const P = NS.DEFAULT_PROJECT(); P.scenes = [NS.normScene({ type: "demo", data: Object.assign(NS.SCENES.demo.def(), { title: "Save it", steps: "click 5,5 | go\nkey Ctrl+S" }), narr: "Hello." })];
  const md = O.stringify(P), back = O.parse(md), sc = (back.scenes || back)[0]; rt = /```demo/.test(md) && sc && sc.type === "demo" && sc.data.steps === "click 5,5 | go\nkey Ctrl+S" && sc.data.title === "Save it"; } catch (e) { console.log("   outline error:", e.message); }
ok("outline: ```demo fence round-trips (export → import)", rt);

// ---- render fuzz: every language/theme/format/time, with and without asset/empty script, must not throw
(async () => {
  await NS.img.load(1); let frames = 0, bad = 0;
  const variants = [{}, { asset: 1 }, { steps: "" }, { frame: "none", bar: false, zoom: false }, { frame: "browser", url: "a.b" }, { steps: D.EXAMPLES.menu, title: "Long title ".repeat(8) }, { steps: 'type 5,5 "' + "x".repeat(110) + '" | ' + "note ".repeat(40) }];
  for (const lang of ["fa", "ku", "en"]) for (const theme of ["porcelain", "midnight"]) for (const [w, h] of [[1280, 720], [1080, 1920], [1080, 1080]]) for (const v of variants) {
    const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.theme = { id: theme, over: {} }; P.format = { w, h, fps: 30 }; P.scenes = [NS.normScene({ type: "demo", data: Object.assign(NS.SCENES.demo.def(), v) })]; const C = NS.compile(P), it = C.items[0], cv = createCanvas(w, h), ctx = cv.getContext("2d");
    for (let t = 0; t <= it.dur; t += Math.max(0.7, it.dur / 9)) { try { NS.renderFrame(ctx, C, t, { W: w, H: h }); frames++; } catch (e) { bad++; if (bad < 4) console.log("   render error:", lang, theme, w + "x" + h, JSON.stringify(v).slice(0, 60), "t=" + t.toFixed(1), e.message); } }
  }
  ok(`render fuzz: ${frames} frames across 3 langs × 2 themes × 3 formats × 7 variants`, bad === 0 && frames > 500, "errors=" + bad);
  console.log(failed ? "\nFAILED: " + failed : "\nALL DEMO CHECKS PASSED"); process.exit(failed ? 1 : 0);
})();
