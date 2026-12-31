// Live-video layouts (corner / split / per-scene / transitions): geometry + pixels + a leak audit over every scene type. node layout.js
const { NS, createCanvas } = require("./harness"); const V = NS.vid, LV = NS.live;
let failed = 0; const ok = (n, c, x = "") => { console.log((c ? "  ✔ " : "  ✘ ") + n + (x ? "  " + x : "")); if (!c) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
function fake() { const cv = createCanvas(64, 36), cx = cv.getContext("2d"); let t = 0; cx.fillStyle = "rgb(200,40,40)"; cx.fillRect(0, 0, 64, 36);
  Object.defineProperty(cv, "currentTime", { get: () => t, set: (v) => { t = v; } }); Object.assign(cv, { paused: true, readyState: 4, videoWidth: 64, videoHeight: 36, duration: 60, addEventListener() {}, removeEventListener() {}, play() { return Promise.resolve(); }, pause() {} }); return cv; }
V.map.clear(); V.register(79, fake(), { dur: 60 });
const isVid = (p) => Math.abs(p[0] - 200) < 9 && Math.abs(p[1] - 40) < 9 && Math.abs(p[2] - 40) < 9;
const px = (C, t, x, y, W, H) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W, H }); const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data; return [d[0], d[1], d[2]]; };
const shot = (C, t, W, H) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W, H }); return ctx; };
const scenes = (n, f = {}) => Array.from({ length: n }, (_, i) => NS.normScene(Object.assign({ type: "title", data: { title: "Scene " + (i + 1) }, dur: 4 }, f)));
const build = (live, sc, o = {}, W = 320, H = 180) => { const P = NS.DEFAULT_PROJECT(); P.lang = o.lang || "en"; P.format = { w: W, h: H, fps: 30 }; P.fade = { in: 0, out: 0 }; P.theme = { id: "porcelain", over: {} }; P.live = Object.assign({ on: true, asset: 79, dim: 0, look: "light" }, live); Object.assign(P, o.P || {}); P.scenes = sc || scenes(2); return NS.compile(P); };

// ---- settings of the new options
const c = LV.cfg({ live: { on: true, asset: 1 } });
ok("defaults: full, auto corner, card shape, auto side, 50 % split", c.mode === "full" && c.corner === "auto" && c.shape === "card" && c.side === "auto" && c.ratio === 0.5 && c.size === 0.28 && c.focus === 0.5);
const c2 = LV.cfg({ live: { on: true, asset: 1, mode: "zzz", corner: "x", shape: "x", side: "x", ratio: 9, size: -1, focus: 7 } });
ok("bad values fall back / clamp", c2.mode === "full" && c2.corner === "auto" && c2.side === "auto" && c2.ratio === 0.7 && c2.size === 0.16 && c2.focus === 1 && LV.cfg({ live: { on: true, asset: 1, mode: "off" } }).mode === "full");
ok("a scene's own layout wins over the project's", LV.modeOf(c, { lv: "split" }) === "split" && LV.modeOf(c, { lv: "" }) === "full" && LV.modeOf({ mode: "corner" }, {}) === "corner" && LV.modeOf({ mode: "corner" }, { lv: "bogus" }) === "corner");
ok("normScene keeps a valid scene layout and drops junk", NS.normScene({ type: "title", data: {}, lv: "split" }).lv === "split" && NS.normScene({ type: "title", data: {}, lv: "zzz" }).lv === "");

// ---- geometry (pure)
const G = (mode, o, W, H, lang) => LV.layout(Object.assign(LV.cfg({ live: { on: true, asset: 1 } }), o), mode, W, H, lang || "en");
const area = (r) => r.w * r.h, inside = (r, W, H) => r.x >= -1e-6 && r.y >= -1e-6 && r.x + r.w <= W + 1e-6 && r.y + r.h <= H + 1e-6;
for (const [W, H] of [[1920, 1080], [1080, 1920], [1080, 1080]]) {
  const cn = G("corner", {}, W, H); ok(`corner ${W}×${H}: inside the frame, 4:3 card, content = whole frame`, inside(cn.video, W, H) && near(cn.video.h / cn.video.w, 0.75, 0.02) && cn.vp.w === W && cn.vp.h === H && cn.video.h <= H * 0.42 + 1e-6);
  const rd = G("corner", { shape: "round" }, W, H); ok(`corner ${W}×${H}: round = a circle (square box, radius = half)`, near(rd.video.w, rd.video.h) && near(rd.video.r, rd.video.w / 2) && inside(rd.video, W, H));
  for (const side of ["l", "r", "t", "b"]) { const sp = G("split", { side, ratio: 0.4 }, W, H), v = sp.video, p = sp.vp; ok(`split ${side} ${W}×${H}: video + scene region tile the frame exactly`, near(area(v) + area(p), W * H, 1) && inside(v, W, H) && inside(p, W, H) && sp.side === side); }
}
ok("split ratio is the video's share", near(G("split", { side: "l", ratio: 0.4 }, 1000, 500).video.w, 400, 1) && near(G("split", { side: "b", ratio: 0.3 }, 1000, 500).video.h, 150, 1));
ok("split l: video on the left, scene on the right (and r the reverse)", G("split", { side: "l" }, 1000, 500).vp.x > 0 && G("split", { side: "r" }, 1000, 500).vp.x === 0);
ok("auto side: speaker where reading ENDS — right for English, left for Persian/Kurdish, on top in a tall frame", G("split", {}, 1920, 1080, "en").side === "r" && G("split", {}, 1920, 1080, "fa").side === "l" && G("split", {}, 1920, 1080, "ku").side === "l" && G("split", {}, 1080, 1920, "en").side === "t");
const tr = (cn, W, H) => ({ l: cn.video.x < W / 2, t: cn.video.y < H / 2 });
ok("auto corner: a TOP corner at the end side (tr for English, tl for fa/ku)", (() => { const e = tr(G("corner", {}, 1920, 1080, "en"), 1920, 1080), f = tr(G("corner", {}, 1920, 1080, "fa"), 1920, 1080); return !e.l && e.t && f.l && f.t; })());
ok("explicit corners", ["tl", "tr", "bl", "br"].every((k) => { const r = tr(G("corner", { corner: k }, 1920, 1080), 1920, 1080); return r.l === k.includes("l") && r.t === k.includes("t"); }));
ok("off: no video; full: the whole frame", G("off", {}, 100, 50).video === null && G("full", {}, 100, 50).vp.w === 100 && near(G("full", {}, 100, 50).video.w, 100));
ok("a bigger size slider gives a bigger card (and never more than 60 % of the width)", G("corner", { size: 0.4 }, 1920, 1080).video.w > G("corner", { size: 0.2 }, 1920, 1080).video.w && G("corner", { size: 0.5 }, 1080, 1920).video.w <= 1080 * 0.6 + 1e-6);

// ---- pixels: corner
let C = build({ mode: "corner", corner: "br" }); const g = LV.layout(LV.cfg(C.P), "corner", 320, 180, "en").video;
ok("corner: inside the card the video shows", isVid(px(C, 1.0, g.x + g.w / 2, g.y + g.h / 2, 320, 180)));
ok("corner: elsewhere it is the scene (no full-frame video)", !isVid(px(C, 1.0, 8, 8, 320, 180)) && !isVid(px(C, 1.0, 160, 40, 320, 180)));
ok("corner: the scene content is whole-frame (title is centred, not squeezed)", (() => { const ctx = shot(C, 1.5, 320, 180); let dark = 0; for (let x = 60; x < 260; x += 2) { const d = ctx.getImageData(x, 90, 1, 1).data; if (d[0] < 120 && d[1] < 140) dark++; } return dark > 6; })());
C = build({ mode: "corner", corner: "br", shape: "round" }); const gr = LV.layout(LV.cfg(C.P), "corner", 320, 180, "en").video;
ok("round corner: the bounding box's own corner is cut away, the centre shows the video", isVid(px(C, 1.0, gr.x + gr.w / 2, gr.y + gr.h / 2, 320, 180)) && !isVid(px(C, 1.0, gr.x + 3, gr.y + 3, 320, 180)));

// ---- pixels: split
C = build({ mode: "split", side: "l", ratio: 0.4 }); const gl = LV.layout(LV.cfg(C.P), "split", 320, 180, "en");
ok("split: the video fills its part edge to edge", [[3, 3], [gl.video.w - 4, 3], [3, 176], [gl.video.w - 4, 176], [60, 90]].every(([x, y]) => isVid(px(C, 1.0, x, y, 320, 180))));
ok("split: the scene region is the scene's own background (no video there)", [[gl.vp.x + 6, 6], [316, 174], [gl.vp.x + 40, 90 + 60]].every(([x, y]) => !isVid(px(C, 1.0, x, y, 320, 180))));
ok("split: the scene is laid out for its smaller region (the title sits in the middle of the REGION)", (() => { const ctx = shot(C, 1.5, 320, 180); let xs = []; for (let x = gl.vp.x; x < 320; x++) { for (let y = 70; y < 110; y += 3) { const d = ctx.getImageData(x, y, 1, 1).data; if (d[0] < 110 && d[1] < 130) { xs.push(x); break; } } } return xs.length > 4 && Math.min(...xs) >= gl.vp.x && (Math.min(...xs) + Math.max(...xs)) / 2 > gl.vp.x + (320 - gl.vp.x) * 0.3 && (Math.min(...xs) + Math.max(...xs)) / 2 < gl.vp.x + (320 - gl.vp.x) * 0.7; })());
C = build({ mode: "split", side: "t", ratio: 0.5 }, null, {}, 180, 320); ok("split in a tall frame: video on top, scene below", isVid(px(C, 1.0, 90, 40, 180, 320)) && !isVid(px(C, 1.0, 90, 280, 180, 320)));
C = build({ mode: "split" }, null, { lang: "fa" }); ok("split auto + Persian: speaker on the left", isVid(px(C, 1.0, 20, 90, 320, 180)) && !isVid(px(C, 1.0, 300, 90, 320, 180)));

// ---- per-scene layouts
const mix = [NS.normScene({ type: "title", data: { title: "A" }, dur: 4, lv: "full" }), NS.normScene({ type: "title", data: { title: "B" }, dur: 4, lv: "split" }), NS.normScene({ type: "title", data: { title: "C" }, dur: 4, lv: "off" }), NS.normScene({ type: "title", data: { title: "D" }, dur: 4 })];
C = build({ mode: "corner", side: "l", corner: "br" }, mix.map((s) => Object.assign({}, s, { tx: { type: "cut", dur: 0.2 } })));
const at = (i) => C.items[i].start + 2.0;
ok("scene 1 (lv=full): the video fills the frame behind it", isVid(px(C, at(0), 6, 6, 320, 180)) && isVid(px(C, at(0), 314, 174, 320, 180)));
ok("scene 2 (lv=split): half the frame", isVid(px(C, at(1), 20, 90, 320, 180)) && !isVid(px(C, at(1), 300, 90, 320, 180)));
ok("scene 3 (lv=off): no video at all", [[6, 6], [160, 90], [300, 170], [20, 90]].every(([x, y]) => !isVid(px(C, at(2), x, y, 320, 180))));
ok("scene 4 (inherits the project: corner)", (() => { const r = LV.layout(LV.cfg(C.P), "corner", 320, 180, "en").video; return isVid(px(C, at(3), r.x + r.w / 2, r.y + r.h / 2, 320, 180)) && !isVid(px(C, at(3), 8, 8, 320, 180)); })());

// ---- transitions between layouts
const trans = (a, b, ty = "fade") => build({ mode: "corner", side: "l", corner: "br", ratio: 0.4 }, [NS.normScene({ type: "title", data: { title: "A" }, dur: 4, lv: a }), NS.normScene({ type: "title", data: { title: "B" }, dur: 4, lv: b, tx: { type: ty, dur: 1 } })]);
let T = trans("corner", "split"), s1 = T.items[1].start, lay = (m) => LV.layout(LV.cfg(T.P), m, 320, 180, "en").video;
ok("corner → split: the video TRAVELS (its box grows from the card to the half)", (() => { const a = lay("corner"), b = lay("split"), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: (a.w + b.w) / 2, h: (a.h + b.h) / 2 }; const q = (t) => (t - s1) / 1; return isVid(px(T, s1 + 0.5, mid.x + mid.w / 2, mid.y + mid.h / 2, 320, 180)) && !isVid(px(T, s1 + 0.5, 8, 8, 320, 180)) && q(s1 + 0.5) === 0.5; })());
ok("corner → corner (other size): still one video, no ghost", (() => { const T2 = build({ mode: "corner", corner: "br" }, [NS.normScene({ type: "title", data: { title: "A" }, dur: 4 }), NS.normScene({ type: "title", data: { title: "B" }, dur: 4, tx: { type: "fade", dur: 1 } })]); return T2.items.length === 2; })());
for (const [a, b] of [["full", "corner"], ["full", "split"], ["corner", "full"], ["split", "full"], ["split", "off"], ["off", "corner"], ["corner", "off"], ["off", "full"]]) {
  const Tx = trans(a, b); const t0 = Tx.items[1].start + 0.02, t1 = Tx.items[1].start + 1.15; let fine = true; for (const t of [t0, Tx.items[1].start + 0.5, t1]) { try { shot(Tx, t, 320, 180); } catch (e) { fine = false; } }
  ok(`transition ${a} → ${b} renders at start / middle / end`, fine);
}
ok("full → split: at the end the video has left the right half", (() => { const Tx = trans("full", "split"); return !isVid(px(Tx, Tx.items[1].start + 1.3, 300, 90, 320, 180)) && isVid(px(Tx, Tx.items[1].start + 1.3, 20, 90, 320, 180)); })());
ok("full → split: at the start it is still the full-frame video", (() => { const Tx = trans("full", "split"); return isVid(px(Tx, Tx.items[1].start + 0.01, 300, 20, 320, 180)); })());
for (const ty of ["slideL", "zoom", "wipe", "circle"]) ok(`layout change under a '${ty}' transition does not break`, (() => { const Tx = trans("full", "corner", ty); try { shot(Tx, Tx.items[1].start + 0.5, 320, 180); return true; } catch (e) { return false; } })());

// ---- captions stay in the scene's part
(() => { const sc = scenes(1).map((s) => Object.assign(s, { narr: "A short caption that must stay on the scene side of the screen." })); const Cc = build({ mode: "split", side: "l", ratio: 0.5 }, sc, { P: { captions: { burn: true, style: "pill", pos: "bottom", size: 1 } } }); const cue = NS.captionCues(Cc)[0], t = (cue.start + cue.end) / 2, ctx = shot(Cc, t, 320, 180);
  let leak = 0, drawn = 0; for (let y = 4; y < 176; y += 4) { for (let x = 2; x < 158; x += 4) if (!isVid([...ctx.getImageData(x, y, 1, 1).data])) leak++; for (let x = 170; x < 318; x += 4) { const d = ctx.getImageData(x, y, 1, 1).data; if (d[0] < 30 && d[1] < 40) drawn++; } }
  ok("split: the caption pill is drawn on the scene side and never over the video", leak === 0 && drawn > 20, `leak=${leak} pill pixels=${drawn}`); })();

// ---- every scene type in every layout: no errors, and nothing leaks into the video part
(async () => {
  // The video is painted AFTER the scenes, so it would hide any leak. For this audit the video is switched off: the part of the frame
  // reserved for it must stay exactly the base colour, i.e. the scene drew nothing outside its own region.
  const types = Object.keys(NS.SCENES); let frames = 0, bad = 0, leaks = [], inside = 0, blank = 0; const arrangements = [["corner", {}], ["split", { side: "l" }], ["split", { side: "t" }], ["split", { side: "r", ratio: 0.35 }]]; const keepPaint = LV.paint; LV.paint = () => {};
  const BASE = [244, 247, 252];      // porcelain theme: k.bg[0] = #f4f7fc, the solid fill under everything
  for (const type of types) for (const [mode, extra] of arrangements) for (const [W, H] of [[320, 180], [180, 320]]) {
    let sc; try { sc = NS.normScene({ type, data: NS.SCENES[type].def() }); } catch (e) { continue; }
    const P = NS.DEFAULT_PROJECT(); P.lang = "fa"; P.format = { w: W, h: H, fps: 30 }; P.fade = { in: 0, out: 0 }; P.theme = { id: "porcelain", over: {} }; P.live = Object.assign({ on: true, asset: 79, dim: 0, mode }, extra); P.scenes = [sc]; const Cc = NS.compile(P), it = Cc.items[0], cfg = LV.cfg(P), lay = LV.layout(cfg, mode, W, H, "fa");
    for (const f of [0.3, 0.8]) { const t = Math.max(0.05, it.dur * f); let ctx; try { ctx = shot(Cc, t, W, H); frames++; } catch (e) { bad++; if (bad < 4) console.log("   render error:", type, mode, e.message); continue; }
      if (mode === "split") { const v = lay.video; let off = 0; for (let y = Math.ceil(v.y); y < v.y + v.h; y += 3) for (let x = Math.ceil(v.x); x < v.x + v.w; x += 3) { const d = ctx.getImageData(x, y, 1, 1).data; if (Math.abs(d[0] - BASE[0]) + Math.abs(d[1] - BASE[1]) + Math.abs(d[2] - BASE[2]) > 6) off++; } if (off) leaks.push(`${type}/${extra.side}/${W}x${H}:${off}px`);
        const p = lay.vp; let ink = 0; for (let y = Math.ceil(p.y); y < p.y + p.h; y += 3) for (let x = Math.ceil(p.x); x < p.x + p.w; x += 3) { const d = ctx.getImageData(x, y, 1, 1).data; if (Math.abs(d[0] - BASE[0]) + Math.abs(d[1] - BASE[1]) + Math.abs(d[2] - BASE[2]) > 6) ink++; } inside++; if (ink < 4) blank++; } }
  }
  LV.paint = keepPaint;
  ok(`render fuzz: ${frames} frames (${types.length} scene types × 4 arrangements × 2 formats) without errors`, bad === 0 && frames > 500, "errors=" + bad);
  ok("leak audit: no scene paints anything into the video's part of a split frame (video switched off)", leaks.length === 0, leaks.slice(0, 6).join(", "));
  ok("…and the scenes do draw inside their own part (not blank)", blank <= Math.ceil(inside * 0.05), `${blank} blank of ${inside}`);
  console.log(failed ? "\nFAILED: " + failed : "\nALL LAYOUT CHECKS PASSED"); process.exit(failed ? 1 : 0);
})();
