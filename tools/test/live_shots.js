// Renders real template scenes over a synthetic "person talking" video to PNG: node live_shots.js [outdir]
const fs = require("fs"); const out = process.argv[2] || "out"; fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness"); const V = NS.vid;
const el = createCanvas(1280, 720), c = el.getContext("2d"); const g = c.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, "#8fb4d9"); g.addColorStop(1, "#d9c3a3"); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
c.fillStyle = "#3b4a5f"; c.fillRect(0, 560, 1280, 160); c.beginPath(); c.arc(640, 330, 120, 0, 7); c.fillStyle = "#e0b48f"; c.fill(); c.fillStyle = "#2b2f3a"; c.beginPath(); c.ellipse(640, 640, 260, 190, 0, Math.PI, 0); c.fill();
Object.assign(el, { paused: true, readyState: 4, videoWidth: 1280, videoHeight: 720, duration: 60, currentTime: 0 }); V.register(1, el, { dur: 60 });
const base = NS.fromTemplate(process.argv[3] || "concept", "en"), want = (process.argv[4] || "bullets,code,chart,compare,flow,section").split(",");
let n = 0; const seen = new Set();
for (const sc of base.scenes) { if (!want.includes(sc.type) || seen.has(sc.type)) continue; seen.add(sc.type);
  for (const look of ["light", "dark"]) { const P = NS.DEFAULT_PROJECT(); P.lang = "en"; P.format = { w: 1280, h: 720, fps: 30 }; P.fade = { in: 0, out: 0 }; P.live = { on: true, asset: 1, dim: look === "light" ? 0.3 : 0.05, look }; P.scenes = [sc];
    const C = NS.compile(P), cv = createCanvas(1280, 720), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, C.items[0].dur * 0.75, { W: 1280, H: 720 }); fs.writeFileSync(`${out}/live-${sc.type}-${look}.png`, cv.toBuffer("image/png")); n++; } }
console.log("rendered", n, "types:", [...seen].join(","));
