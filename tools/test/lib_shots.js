// Renders scenes of a library lesson to PNG: node lib_shots.js <outdir> <id> <lang> <ver> [fraction] [W] [H] [theme]
const fs = require("fs"); const [out, id, lang, ver, frac, W0, H0, theme] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness"); const W = +W0 || 1280, H = +H0 || 720;
const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.format = { w: W, h: H, fps: 30 }; P.fade = { in: 0, out: 0 }; P.theme = { id: theme || "porcelain", over: {} }; P.scenes = NS.winScenes(id, lang, ver); const C = NS.compile(P);
C.items.forEach((it, i) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, it.start + it.dur * (+frac || 0.7), { W, H }); fs.writeFileSync(`${out}/${id}-${lang}-${ver}-${i + 1}-${it.s.type}.png`, cv.toBuffer("image/png")); });
console.log("scenes:", C.items.map((it) => it.s.type + "(" + it.dur.toFixed(1) + "s)").join(" "));
