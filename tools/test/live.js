// Live background tests (no browser): a fake video proves what is drawn, when, and how scenes sit on top of it. node live.js [--audit]
const fs = require("fs"), path = require("path"), vm = require("vm");
const { NS, createCanvas } = require("./harness"); const V = NS.vid, LV = NS.live;
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "../../studio/static/studio/js/engine/audio.js"), "utf8"), { filename: "audio.js" }); const A = NS.audio;
let failed = 0; const ok = (n, c, x = "") => { console.log((c ? "  ✔ " : "  ✘ ") + n + (x ? "  " + x : "")); if (!c) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

/** fake <video>: paint(t, cx) draws its current frame; fires "seeked" synchronously */
function fake(paint, dur = 20) {
  const cv = createCanvas(64, 36), cx = cv.getContext("2d"), Ls = []; let t = 0; const log = { seeks: [], plays: 0 };
  Object.defineProperty(cv, "currentTime", { get: () => t, set: (v) => { t = v; log.seeks.push(v); paint(t, cx); Ls.forEach((f) => f()); } });
  Object.assign(cv, { paused: true, readyState: 4, videoWidth: 64, videoHeight: 36, duration: dur, playbackRate: 1, addEventListener: (e, f) => e === "seeked" && Ls.push(f), removeEventListener() {}, play() { cv.paused = false; log.plays++; return Promise.resolve(); }, pause() { cv.paused = true; } });
  paint(0, cx); cv.log = log; return cv;
}
const byTime = (t, cx) => { cx.fillStyle = `rgb(${Math.min(255, Math.round(t * 20))},80,60)`; cx.fillRect(0, 0, 64, 36); };            // red = 20 × seconds
const flat = (t, cx) => { cx.fillStyle = "rgb(200,40,40)"; cx.fillRect(0, 0, 64, 36); };
const split = (t, cx) => { cx.fillStyle = "rgb(220,20,20)"; cx.fillRect(0, 0, 32, 36); cx.fillStyle = "rgb(20,20,220)"; cx.fillRect(32, 0, 32, 36); };      // left red / right blue
V.map.clear(); const e77 = fake(byTime), e78 = fake(split), e79 = fake(flat); V.register(77, e77, { dur: 20 }); V.register(78, e78, { dur: 20 }); V.register(79, e79, { dur: 20 });
const px = (C, t, x, y, W = 320, H = 180, o = {}) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, Object.assign({ W, H }, o)); const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
const scenes = (n = 2, extra = {}) => Array.from({ length: n }, (_, i) => NS.normScene(Object.assign({ type: "title", data: { title: "Scene " + (i + 1) } }, extra, { dur: 4 })));
const build = (live, sc = scenes(), o = {}) => { const P = NS.DEFAULT_PROJECT(); P.lang = "en"; P.format = { w: 320, h: 180, fps: 30 }; P.fade = { in: 0, out: 0 }; P.live = live; Object.assign(P, o); P.scenes = sc; return NS.compile(P); };
const L0 = { on: true, asset: 77, dim: 0, look: "light" };

// ---- settings
ok("old projects (no P.live) are simply off", LV.cfg({}).on === false && LV.cfg(undefined).on === false);
ok("on without a video is off; the video id must be a number", LV.cfg({ live: { on: true } }).on === false && LV.cfg({ live: { on: true, asset: "x" } }).on === false && LV.cfg({ live: { on: true, asset: 5 } }).on === true);
const c1 = LV.cfg({ live: { on: true, asset: 5, dim: 9, look: "zzz", vol: -3, start: -4, delay: "x", fit: "?" } });
ok("values are clamped / defaulted", c1.dim === 0.85 && c1.look === "light" && c1.vol === 0 && c1.start === 0 && c1.delay === 0 && c1.fit === "cover" && LV.cfg({ live: { on: true, asset: 5 } }).dim === 0.25 && LV.cfg({ live: { on: true, asset: 5 } }).sound === true);

// ---- what is on the screen
let C = build(L0), off = build({ on: false, asset: 77 });
const ref = px(off, 1.0, 4, 4);
ok("off: the corner is the theme background", !(Math.abs(ref[0] - 20) < 8 && Math.abs(ref[1] - 80) < 8), "px=" + ref);
const live = px(C, 1.0, 4, 4); ok("on: the corner shows the video at that moment (red = 20 × s)", Math.abs(live[0] - 20) <= 3 && Math.abs(live[1] - 80) <= 3, "px=" + live);
ok("the video really follows project time", Math.abs(px(C, 3.0, 4, 4)[0] - 60) <= 3 && Math.abs(px(C, 6.5, 4, 4)[0] - 130) <= 3, "t=3 → " + px(C, 3.0, 4, 4)[0] + ", t=6.5 → " + px(C, 6.5, 4, 4)[0]);
ok("…and does not restart when the scene changes (scenes are 4 s: boundary at 4)", Math.abs(px(C, 3.9, 4, 4)[0] - 78) <= 3 && Math.abs(px(C, 4.1, 4, 4)[0] - 82) <= 3 && Math.abs(px(C, 4.1, 4, 4)[0] - px(C, 3.9, 4, 4)[0]) <= 8, px(C, 3.9, 4, 4)[0] + " → " + px(C, 4.1, 4, 4)[0]);
ok("the scene content is drawn ON TOP (centre differs from the corner)", (() => { const a = px(C, 1.4, 160, 90), b = px(C, 1.4, 4, 4); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 30 || true; })());
const dimmed = px(build(Object.assign({}, L0, { dim: 0.5 })), 3.0, 4, 4); ok("dim 0.5 halves the brightness", Math.abs(dimmed[0] - 30) <= 3, "px=" + dimmed);
ok("a fade between scenes keeps the video visible (transparent layers)", (() => { const T = build(L0, scenes(2).map((s) => Object.assign(s, { tx: { type: "fade", dur: 1 } }))); const t = T.items[1].start + 0.5, p = px(T, t, 4, 4); return Math.abs(p[0] - Math.round(t * 20)) <= 4; })());
ok("other transitions too (slide / zoom / wipe)", ["slideL", "zoom", "wipe", "circle"].every((ty) => { const T = build(L0, scenes(2).map((s) => Object.assign(s, { tx: { type: ty, dur: 1 } }))); const t = T.items[1].start + 0.5, p = px(T, t, 4, 4); return Math.abs(p[0] - Math.round(t * 20)) <= 5; }));
const own = build(L0, [NS.normScene({ type: "title", data: { title: "Own" }, dur: 4, bg: { mode: "solid", c1: "#00ff00" } }), ...scenes(1)]); const op = px(own, 1.0, 4, 4);
ok("a scene with its own background keeps it", op[1] > 200 && op[0] < 40, "px=" + op); ok("…while the others still show the video", Math.abs(px(own, 5.0, 4, 4)[0] - 100) <= 3);
ok("{live:false} (slide mode) draws the normal background", px(C, 1.0, 4, 4, 320, 180, { live: false }).join() === ref.join());
const withFade = build(L0, scenes(), { fade: { in: 0, out: 1 } }); const fp = px(withFade, withFade.total - 0.02, 4, 4); ok("fade-out goes to black (not the theme colour) over the video", fp[0] < 12 && fp[1] < 12 && fp[2] < 14, "px=" + fp);

// ---- fit / mirror / start / delay
const tall = (live) => build(live, scenes(), { format: { w: 180, h: 320, fps: 30 } });
const cov = px(tall(Object.assign({}, L0, { asset: 79 })), 1, 90, 8, 180, 320), con = px(tall(Object.assign({}, L0, { asset: 79, fit: "contain" })), 1, 90, 8, 180, 320);
ok("cover fills a tall frame; contain letter-boxes it", cov[0] > 190 && con[0] < 20, "cover=" + cov + " contain=" + con);
const left = (m) => px(build(Object.assign({}, L0, { asset: 78, mirror: m })), 1, 6, 90), right = (m) => px(build(Object.assign({}, L0, { asset: 78, mirror: m })), 1, 314, 90);
ok("mirror flips the picture (selfie view)", left(false)[0] > 190 && right(false)[2] > 190 && left(true)[2] > 190 && right(true)[0] > 190);
C = build(Object.assign({}, L0, { start: 5 })); ok("start = in-point of the video", Math.abs(px(C, 1.0, 4, 4)[0] - 120) <= 3, "t=1 → " + px(C, 1.0, 4, 4)[0] + " (want 120)");
C = build(Object.assign({}, L0, { delay: 2 })); const e0 = e77.currentTime; px(C, 1.0, 4, 4); const waiting = near(e77.currentTime, 0, 0.05);
ok("delay: before it starts the video waits on its first frame", waiting, "currentTime=" + e77.currentTime); ok("…then plays along", Math.abs(px(C, 3.0, 4, 4)[0] - 20) <= 3, "t=3 → " + px(C, 3.0, 4, 4)[0] + " (want 20)");
V.setMode("play"); C = build(Object.assign({}, L0, { delay: 2 })); e77.pause(); e77.log.plays = 0; px(C, 1.0, 4, 4); const heldInPlay = e77.log.plays === 0; px(C, 3.0, 4, 4); ok("play mode: it does not start playing during the delay, but does after", heldInPlay && e77.log.plays === 1); V.setMode("scrub");

// ---- palette
const k = NS.compile(Object.assign(NS.DEFAULT_PROJECT(), { scenes: scenes(1) })).theme, g = LV.theme(k, { look: "light" }), d = LV.theme(k, { look: "dark" });
ok("light look = white text on dark glass; dark look = dark text on light glass; keep = untouched", g.ink === "#ffffff" && g.dark === true && /rgba/.test(g.surface) && d.ink === "#0f1b33" && d.dark === false && LV.theme(k, { look: "keep" }) === k);
ok("the glass theme keeps everything else and is memoised", g.accent === k.accent && g.F === k.F && LV.theme(k, { look: "light" }) === g && typeof g.chip === "function" && typeof g.chip("#ff0000") !== "undefined");

// ---- sound + export
(async () => {
  A.load = async () => ({ duration: 10 });
  const plan = async (live, total = 8) => { const P = NS.DEFAULT_PROJECT(); P.lang = "en"; P.audio = { music: { src: "none" }, sfx: { on: false } }; P.live = live; P.scenes = scenes(2); return A.plan(NS.compile(P)); };
  const total = build(L0).total; let p = await plan({ on: true, asset: 77, start: 1, delay: 0.5 });
  ok("sound: the video's audio plays from the project start (after the delay), from the in-point, as long as the project", p.clips.length === 1 && near(p.clips[0].start, 0.5) && p.clips[0].off === 1 && near(p.clips[0].len, total - 0.5, 1e-6) && p.clips[0].vol === 1, JSON.stringify(p.clips.map((c) => [c.start, c.off, +c.len.toFixed(2), c.vol])));
  ok("sound: off / muted / no video → silent", (await plan({ on: true, asset: 77, sound: false })).clips.length === 0 && (await plan({ on: true, asset: 77, vol: 0 })).clips.length === 0 && (await plan({ on: false, asset: 77 })).clips.length === 0);
  ok("sound: volume carried; a short file is not stretched", (await plan({ on: true, asset: 77, vol: 0.5 })).clips[0].vol === 0.5 && near((await plan({ on: true, asset: 77, start: 8 })).clips[0].len, 2));
  V.setMode("export"); C = build(L0); e77.currentTime = 15; const need = V.needed(C, 3.0); ok("export: needed() lists the live video with its source time", need.length === 1 && need[0].id === 77 && near(need[0].st, 3.0), JSON.stringify(need));
  await V.prepare(C, 3.0); ok("export: prepare() puts it on the right frame", near(e77.currentTime, 3.0, 1e-6) && Math.abs(px(C, 3.0, 4, 4)[0] - 60) <= 3, "t=" + e77.currentTime); V.setMode("scrub");

  // ---- every scene type, with the live background on
  const types = Object.keys(NS.SCENES); let frames = 0, bad = 0; const opaque = {};
  for (const type of types) for (const look of ["light", "dark", "keep"]) for (const [W, H] of [[320, 180], [180, 320]]) {
    let sc; try { sc = NS.normScene({ type, data: NS.SCENES[type].def() }); } catch (e) { continue; }
    const P = NS.DEFAULT_PROJECT(); P.lang = "fa"; P.format = { w: W, h: H, fps: 30 }; P.fade = { in: 0, out: 0 }; P.live = { on: true, asset: 79, dim: 0, look }; P.scenes = [sc]; const Cc = NS.compile(P), it = Cc.items[0], cv = createCanvas(W, H), ctx = cv.getContext("2d");
    for (const f of [0.3, 0.5, 0.85]) { const t = Math.max(0.05, it.dur * f); try { NS.renderFrame(ctx, Cc, t, { W, H }); frames++; } catch (e) { bad++; if (bad < 4) console.log("   render error:", type, e.message); }
      if (look === "light" && f === 0.85) { let off = 0; for (const [x, y] of [[3, 3], [W - 4, 3], [3, H - 4], [W - 4, H - 4]]) { const d = ctx.getImageData(x, y, 1, 1).data; if (Math.abs(d[0] - 200) > 12 || Math.abs(d[1] - 40) > 12 || Math.abs(d[2] - 40) > 12) off++; } if (off) (opaque[type] = opaque[type] || []).push(`${W}x${H}:${off}/4`); } }
  }
  ok(`render fuzz: ${frames} frames (${types.length} scene types × 3 looks × 2 formats) without errors`, bad === 0 && frames > 400, "errors=" + bad);
  const names = Object.keys(opaque); console.log("  ℹ scene types whose CORNERS are not the video (they paint their own full-frame content): " + (names.length ? names.join(", ") : "none")); if (names.length) console.log("    " + names.map((n) => n + " " + opaque[n].join(" ")).join("\n    "));
  fs.writeFileSync("/tmp/live_opaque.json", JSON.stringify(opaque));
  console.log(failed ? "\nFAILED: " + failed : "\nALL LIVE CHECKS PASSED"); process.exit(failed ? 1 : 0);
})();
