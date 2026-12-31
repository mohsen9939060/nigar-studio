// Renders the clip scene (3 fits, placeholder) to PNG with a synthetic "video frame": node clip_shots.js [outdir]
const fs = require("fs"); const out = process.argv[2] || "out"; fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness"); const V = NS.vid;
const el = createCanvas(1280, 720), c = el.getContext("2d"), g = c.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, "#1b6ca8"); g.addColorStop(1, "#e8743b"); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(120, 380, 1040, 6); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(220 + i * 170, 250, 60, 0, 7); c.fillStyle = `hsl(${i * 50},70%,60%)`; c.fill(); }
Object.assign(el, { paused: true, readyState: 4, videoWidth: 1280, videoHeight: 720, duration: 10, currentTime: 0 }); V.register(1, el, { dur: 10, w: 1280, h: 720 });
const jobs = [["cover", "en", 1280, 720, { title: "Install the app", caption: "Download it from the official site" }, 2], ["frame", "fa", 1280, 720, { title: "نصب برنامه", caption: "از سایت رسمی دانلود کنید" }, 2], ["contain", "en", 1080, 1920, { title: "Vertical, letterboxed" }, 2], ["empty", "en", 1280, 720, { asset: null }, 2]];
for (const [fit, lang, w, h, data, t] of jobs) { const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.format = { w, h, fps: 30 }; P.fade = { in: 0, out: 0 }; P.scenes = [NS.normScene({ type: "clip", data: Object.assign(NS.SCENES.clip.def(), { asset: 1, fit: fit === "empty" ? "cover" : fit }, data) })]; const C = NS.compile(P), cv = createCanvas(w, h), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W: w, H: h }); fs.writeFileSync(`${out}/clip-${fit}.png`, cv.toBuffer("image/png")); }
console.log("done");
