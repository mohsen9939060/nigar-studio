// contact sheet of one lesson: every scene at 16:9 (top row) and 9:16 (second row)   node lessonshots.js <lessonId> <lang> <theme> [at]
const fs = require("fs"); fs.mkdirSync("out", { recursive: true });
const { NS, createCanvas } = require("./harness"); const [,, id, lang = "en", theme = "porcelain", at = "0.85"] = process.argv;
const sc = (NS.ELEC_LIBRARY.find((p) => p.id === id) ? NS.elecScenes(id, lang) : NS.promoScenes ? NS.promoScenes(id, lang, "android") : []); if (!sc.length) { console.log("no such lesson"); process.exit(1); }
const mk = (w, h) => { const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.theme = { id: theme, over: {} }; P.format = { w, h, fps: 30 }; P.scenes = sc; return NS.compile(P); };
const A = mk(480, 270), B = mk(203, 360), cols = sc.length, sheet = createCanvas(cols * 490, 270 + 370 + 10), c = sheet.getContext("2d"); c.fillStyle = "#777"; c.fillRect(0, 0, sheet.width, sheet.height);
sc.forEach((s, i) => { for (const [C, w, h, y] of [[A, 480, 270, 0], [B, 203, 360, 280]]) { const it = C.items[i], cv = createCanvas(w, h); NS.renderFrame(cv.getContext("2d"), C, it.start + it.dur * +at, { W: w, H: h }); c.drawImage(cv, i * 490, y); } });
fs.writeFileSync(`out/lesson-${id}-${lang}.png`, sheet.toBuffer("image/png")); console.log(sc.map((s) => s.type).join(" · "));
