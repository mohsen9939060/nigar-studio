// Renders the live-video layouts to PNG over a synthetic "person talking" video: node layout_shots.js [outdir]
const fs = require("fs"); const out = process.argv[2] || "out"; fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness"); const V = NS.vid;
const el = createCanvas(1280, 720), c = el.getContext("2d"); const g = c.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, "#9bbbd8"); g.addColorStop(1, "#d8c4a6"); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
c.fillStyle = "#6f5a49"; c.fillRect(0, 0, 90, 720); c.fillStyle = "#e8e2d4"; c.fillRect(1100, 120, 120, 260);       // a shelf and a lamp, so cropping is visible
c.beginPath(); c.ellipse(640, 700, 250, 200, 0, Math.PI, 0); c.fillStyle = "#2b2f3a"; c.fill(); c.beginPath(); c.arc(640, 340, 118, 0, 7); c.fillStyle = "#e0b48f"; c.fill();
c.fillStyle = "#2b2f3a"; c.beginPath(); c.arc(640, 300, 120, Math.PI, 0); c.fill(); c.fillStyle = "#1c1c1c"; c.beginPath(); c.arc(600, 345, 9, 0, 7); c.arc(680, 345, 9, 0, 7); c.fill();
Object.assign(el, { paused: true, readyState: 4, videoWidth: 1280, videoHeight: 720, duration: 90, currentTime: 0 }); V.register(1, el, { dur: 90 });
const mk = (scenes, live, o = {}) => { const P = NS.DEFAULT_PROJECT(); P.lang = o.lang || "en"; P.format = { w: o.w || 1280, h: o.h || 720, fps: 30 }; P.fade = { in: 0, out: 0 }; P.live = Object.assign({ on: true, asset: 1, dim: 0.25, look: "light" }, live); P.scenes = scenes; return NS.compile(P); };
const shot = (C, t, W, H, name) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W, H }); fs.writeFileSync(`${out}/${name}.png`, cv.toBuffer("image/png")); };
const base = NS.fromTemplate("concept", "en"), pick = (ty) => base.scenes.find((s) => s.type === ty);
const term = NS.normScene({ type: "terminal", data: NS.SCENES.terminal.def() });
shot(mk([pick("steps")], { mode: "corner", corner: "br" }), 3.2, 1280, 720, "1-corner-card");
shot(mk([pick("compare")], { mode: "corner", shape: "round", corner: "tr", size: 0.24 }), 3.2, 1280, 720, "2-corner-round");
shot(mk([term], { mode: "split", side: "r", ratio: 0.42 }), 5, 1280, 720, "3-split-terminal");
shot(mk([pick("bullets") || pick("steps")], { mode: "split", side: "l" }, { lang: "fa" }), 3.2, 1280, 720, "4-split-fa");
shot(mk([term], { mode: "split" }, { w: 720, h: 1280 }), 5, 720, 1280, "5-split-tall");
const two = mk([NS.normScene({ type: "steps", data: pick("steps").data, dur: 5, lv: "corner" }), NS.normScene({ type: "terminal", data: NS.SCENES.terminal.def(), dur: 7, lv: "split", tx: { type: "fade", dur: 1.2 } })], { mode: "corner", side: "r", corner: "br" });
shot(two, two.items[1].start + 0.6, 1280, 720, "6-transition-mid");
console.log("done");
