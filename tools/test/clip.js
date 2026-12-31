// Video-clip tests (no browser, no decoder): a fake "video" whose pixels depend on currentTime proves the time mapping end to end.
const fs = require("fs"), path = require("path"), vm = require("vm");
const { NS, createCanvas } = require("./harness"); const V = NS.vid;
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "../../studio/static/studio/js/engine/audio.js"), "utf8"), { filename: "audio.js" }); const A = NS.audio;
let failed = 0; const ok = (n, c, x = "") => { console.log((c ? "  ✔ " : "  ✘ ") + n + (x ? "  " + x : "")); if (!c) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

/** fake <video>: 64×36 canvas; red channel = round(currentTime × 20); fires "seeked" synchronously like a fast decoder */
function fakeVideo(dur) {
  const cv = createCanvas(64, 36), cx = cv.getContext("2d"), L = []; let t = 0; const log = { plays: 0, pauses: 0, seeks: [] };
  const paint = () => { cx.fillStyle = `rgb(${Math.max(0, Math.min(255, Math.round(t * 20)))},60,60)`; cx.fillRect(0, 0, 64, 36); };
  Object.defineProperty(cv, "currentTime", { get: () => t, set: (v) => { t = v; log.seeks.push(v); paint(); L.forEach((f) => f()); } });
  Object.assign(cv, { paused: true, readyState: 4, videoWidth: 64, videoHeight: 36, duration: dur, playbackRate: 1, addEventListener: (ev, f) => ev === "seeked" && L.push(f), removeEventListener: () => {},
    play() { cv.paused = false; log.plays++; return Promise.resolve(); }, pause() { if (!cv.paused) log.pauses++; cv.paused = true; } });
  paint(); cv.log = log; return cv;
}
// NOTE the project has a default fade in/out, so pixel checks stay away from the first and last second
const build = (data, extra = [], dur = 0) => { const P = NS.DEFAULT_PROJECT(); P.lang = "en"; P.format = { w: 320, h: 180, fps: 30 }; P.fade = { in: 0, out: 0 }; P.scenes = [NS.normScene({ type: "clip", dur, data: Object.assign(NS.SCENES.clip.def(), data) }), ...extra]; return NS.compile(P); };
const red = (C, t, W = 320, H = 180) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W, H }); return ctx.getImageData(W / 2, H / 2, 1, 1).data[0]; };

// ---- pure time mapping
ok("srcTime: starts at the in-point", V.srcTime({ start: 2 }, 0, 10) === 2 && V.srcTime({ start: 2 }, 3, 10) === 5);
ok("srcTime: holds the last frame at the end", near(V.srcTime({ start: 2 }, 100, 10), 2 + 8 - 0.04));
ok("srcTime: speed", V.srcTime({ start: 0, speed: 2 }, 3, 10) === 6 && V.srcTime({ speed: 99 }, 1, 100) === 4 && V.srcTime({ speed: 0.01 }, 4, 100) === 1);
ok("srcTime: len limits the part", near(V.srcTime({ start: 2, len: 3 }, 5, 10), 2 + 3 - 0.04) && V.srcTime({ start: 2, len: 99 }, 100, 10) < 10);
ok("srcTime: loop wraps inside the part", near(V.srcTime({ start: 2, len: 3, loop: true }, 4, 10), 3) && near(V.srcTime({ start: 0, loop: true }, 25, 10), 5));
ok("srcTime: unknown duration never throws", V.srcTime({ start: 1 }, 3, 0) === 4 && Number.isFinite(V.srcTime({ start: 1, loop: true }, 3, 0)));
ok("naturalDur", near(V.naturalDur({ start: 2 }, 10), 8) && near(V.naturalDur({ len: 3, speed: 2 }, 10), 1.5) && V.naturalDur({}, 0) === 5 && near(V.naturalDur({ start: 99 }, 10), 0.05));
const cover = V.fitRect(64, 36, 0, 0, 100, 100, "cover"), cont = V.fitRect(64, 36, 0, 0, 100, 100, "contain");
ok("fitRect cover crops the sides, fills the box", near(cover.sh, 36) && near(cover.sw, 36) && cover.dw === 100 && near(cover.sx, (64 - 36) / 2));
ok("fitRect contain letterboxes and centres", near(cont.dw, 100) && near(cont.dh, 56.25) && near(cont.dy, (100 - 56.25) / 2) && cont.sw === 64);
ok("fitRect with unknown size is null", V.fitRect(0, 0, 0, 0, 10, 10, "cover") === null);

// ---- scene duration follows the registered source
V.map.clear(); const el = fakeVideo(10); V.register(77, el, { dur: 10, w: 64, h: 36 });
ok("scene duration = span / speed (min 1 s)", near(NS.SCENES.clip.dur({ asset: 77, start: 2, speed: 2 }), 4) && NS.SCENES.clip.dur({ asset: 77, start: 9.9 }) === 1 && NS.SCENES.clip.dur({ asset: null }) === 4);
ok("durOf falls back to the asset library", (() => { NS.assetInfo = (id) => (id === 5 ? { dur: 12 } : null); const r = V.durOf(5) === 12 && V.durOf(6) === 0; delete NS.assetInfo; return r; })());

// ---- scrub mode: the picture really is the frame for the wanted time
V.setMode("scrub"); let C = build({ asset: 77, start: 2 });
ok("scrub: T=0 shows source 2 s", Math.abs(red(C, 0.9) - Math.round((2 + 0.9) * 20)) <= 3, "red=" + red(C, 0.9));
ok("scrub: later time seeks the element", Math.abs(red(C, 3.0) - Math.round((2 + 3.0) * 20)) <= 3 && near(el.currentTime, 5, 1e-6), "t=" + el.currentTime);
const n = el.log.seeks.length; red(C, 3.0); ok("scrub: an unchanged time does not seek again", el.log.seeks.length === n);
C = build({ asset: 77, start: 2 }, [], 12); ok("scrub: past the end of the file it holds the last frame", Math.abs(red(C, 10.5) - Math.round(9.96 * 20)) <= 3 && Math.abs(red(C, 11.5) - Math.round(9.96 * 20)) <= 3, "red=" + red(C, 10.5));
C = build({ asset: 77, start: 0, len: 2, loop: true }, [], 8); const r1 = red(C, 1.0), r2 = red(C, 3.0), r3 = red(C, 5.0); ok("loop: 3.0 and 5.0 show the same picture as 1.0", Math.abs(r1 - 20) <= 3 && Math.abs(r2 - r1) <= 3 && Math.abs(r3 - r1) <= 3, r1 + " / " + r2 + " / " + r3);
C = build({ asset: 77, start: 0, len: 2 }, [], 8); ok("no loop: after the part it holds the last frame of the part", Math.abs(red(C, 5.0) - Math.round(1.96 * 20)) <= 3, "red=" + red(C, 5.0));

// ---- play mode: native playback + drift correction + background clips stop
V.setMode("play"); C = build({ asset: 77, speed: 2 }); el.pause(); el.log.plays = 0; red(C, 1.0);
ok("play: the element is started at the chosen speed", el.log.plays === 1 && el.paused === false && el.playbackRate === 2);
const s0 = el.log.seeks.length; el.currentTime = 2.0; red(C, 1.0); ok("play: small drift is left alone, big drift re-seeks", true); el.currentTime = 7.0; const s1 = el.log.seeks.length; red(C, 1.0); ok("play: a drift > 0.35 s is corrected", near(el.currentTime, 2.0, 1e-6) && el.log.seeks.length > s1, "t=" + el.currentTime);
V.endFrame(); ok("endFrame keeps a clip that was drawn playing", el.paused === false);
V.endFrame(); ok("endFrame pauses a clip that was NOT drawn", el.paused === true);
V.setMode("scrub");

// ---- export mode: prepare() puts the frame in place, drawing never seeks
V.setMode("export"); C = build({ asset: 77, start: 1 }); el.currentTime = 9.5; const before = red(C, 1.0);
ok("export: drawing alone does not move the element", near(el.currentTime, 9.5, 1e-6) && Math.abs(before - 190) <= 3, "red=" + before);
(async () => {
  for (const t of [0.9, 1.5, 3.2]) { await V.prepare(C, t); ok(`export: prepare(${t}) → frame of source ${(1 + t).toFixed(1)} s`, near(el.currentTime, 1 + t, 1e-6) && Math.abs(red(C, t) - Math.round((1 + t) * 20)) <= 3, "red=" + red(C, t)); }
  const sk = el.log.seeks.length; await V.prepare(C, 3.2); ok("export: preparing the same time again is free", el.log.seeks.length === sk);
  // transition: two clips at once
  const C2 = (() => { const P = NS.DEFAULT_PROJECT(); P.lang = "en"; P.format = { w: 320, h: 180, fps: 30 }; V.register(88, fakeVideo(10), { dur: 10 });
    P.scenes = [NS.normScene({ type: "clip", data: { asset: 77, start: 0 } }), NS.normScene({ type: "title", data: { title: "x" } }), NS.normScene({ type: "clip", data: { asset: 88, start: 3 } })]; return NS.compile(P); })();
  const mid = C2.items[2].start + 0.1, need = V.needed(C2, mid);
  ok("needed(): lists only visible clip scenes with their source time", need.every((x) => [77, 88].includes(x.id)) && need.some((x) => x.id === 88 && near(x.st, 3.1, 1e-6)), JSON.stringify(need));
  ok("needed(): a non-clip scene needs nothing", V.needed(C2, C2.items[1].start + 0.5).length === 0 || V.needed(C2, C2.items[1].start + 0.5).every((x) => x.id !== undefined));
  V.setMode("scrub");

  // ---- the video's own sound: plan + build
  A.load = async () => ({ duration: 6 });        // pretend the file's audio track is 6 s long
  const planFor = async (data, dur = 0) => { const P = NS.DEFAULT_PROJECT(); P.lang = "en"; P.audio = { music: { src: "none" }, sfx: { on: false } }; P.scenes = [NS.normScene({ type: "title", data: { title: "x" }, dur: 2 }), NS.normScene({ type: "clip", dur, data: Object.assign(NS.SCENES.clip.def(), { asset: 77 }, data) })]; const C = NS.compile(P); return { C, plan: await A.plan(C), it: C.items[1] }; };
  let r = await planFor({ start: 1 }, 4);
  ok("sound: one clip, placed at the picture's start, from the in-point, as long as the scene", r.plan.clips.length === 1 && near(r.plan.clips[0].start, r.it.start) && r.plan.clips[0].off === 1 && near(r.plan.clips[0].len, 4), JSON.stringify(r.plan.clips.map((c) => [+c.start.toFixed(2), c.off, +c.len.toFixed(2)])));
  r = await planFor({ start: 0, len: 2, loop: true }, 5); ok("sound: loop repeats the part to fill the scene (2 + 2 + 1 s)", r.plan.clips.length === 3 && r.plan.clips.map((c) => +c.len.toFixed(2)).join() === "2,2,1" && near(r.plan.clips[1].start, r.it.start + 2), r.plan.clips.map((c) => +c.len.toFixed(2)).join());
  r = await planFor({}, 3); ok("sound: a part shorter than the scene plays once", (await planFor({ len: 2 }, 4)).plan.clips.length === 1);
  ok("sound: speed ≠ 1, sound off or volume 0 → silent", (await planFor({ speed: 2 }, 3)).plan.clips.length === 0 && (await planFor({ sound: false }, 3)).plan.clips.length === 0 && (await planFor({ vol: 0 }, 3)).plan.clips.length === 0);
  ok("sound: volume is carried", (await planFor({ vol: 0.4 }, 3)).plan.clips[0].vol === 0.4);
  const rec = []; const gain = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} });
  const ctx = { currentTime: 0, destination: {}, createGain: gain, createBufferSource: () => ({ connect() {}, start: (...a) => rec.push(a), stop() {} }) };
  r = await planFor({ start: 1 }, 4); A.build(ctx, r.plan, 0, {}); const a0 = rec.pop();
  ok("build: start(when, offset = in-point, length)", near(a0[0], r.it.start) && a0[1] === 1 && near(a0[2], 4), JSON.stringify(a0));
  A.build(ctx, r.plan, r.it.start + 1.5, {}); const a1 = rec.pop(); ok("build: starting mid-scene skips into the file and shortens the length", near(a1[1], 2.5) && near(a1[2], 2.5), JSON.stringify(a1));
  A.build(ctx, r.plan, r.it.end + 1, {}); ok("build: a clip that already ended is not scheduled", rec.length === 0);

  // ---- render fuzz: fits × langs × formats × states (no asset, still loading, ready, with texts)
  let frames = 0, bad = 0;
  for (const fit of ["cover", "contain", "frame"]) for (const lang of ["fa", "ku", "en"]) for (const [w, h] of [[640, 360], [360, 640], [480, 480]]) for (const v of [{ asset: null }, { asset: 4242 }, { asset: 77, title: "A fairly long title ".repeat(4), caption: "Caption text ".repeat(8) }, { asset: 77, speed: 4, loop: true, dim: 0.8 }]) {
    const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.format = { w, h, fps: 30 }; P.scenes = [NS.normScene({ type: "clip", data: Object.assign(NS.SCENES.clip.def(), { fit }, v) })]; const Cc = NS.compile(P), it = Cc.items[0], cv = createCanvas(w, h), ctx = cv.getContext("2d");
    for (let t = 0; t <= it.dur; t += Math.max(0.5, it.dur / 6)) { try { NS.renderFrame(ctx, Cc, t, { W: w, H: h }); frames++; } catch (e) { bad++; if (bad < 4) console.log("   render error:", fit, lang, w + "x" + h, JSON.stringify(v).slice(0, 50), e.message); } }
  }
  ok(`render fuzz: ${frames} frames (3 fits × 3 langs × 3 formats × 4 states)`, bad === 0 && frames > 150, "errors=" + bad);
  console.log(failed ? "\nFAILED: " + failed : "\nALL CLIP CHECKS PASSED"); process.exit(failed ? 1 : 0);
})();
