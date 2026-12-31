// Loads the browser engine into Node with a headless canvas, so frames can be rendered to PNG and checked.
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createCanvas, GlobalFonts, loadImage } = require("@napi-rs/canvas");
const ROOT = path.resolve(__dirname, "../../studio/static/studio");
const FD = path.join(ROOT, "fonts");
const reg = (f, fam, w) => GlobalFonts.registerFromPath(path.join(FD, f), fam);
// weights: napi registers one face per file; variable fonts work for both weights
[["Vazirmatn-var.woff2","Vazirmatn"],["NotoNaskh-700.woff2","Noto Naskh Arabic"],["Amiri-700.woff2","Amiri"],["Scheherazade-700.woff2","Scheherazade New"],["ArefRuqaa-700.woff2","Aref Ruqaa"],["ReemKufi-700.woff2","Reem Kufi"],["Mada-700.woff2","Mada"],["Inter-700.woff2","Inter"],["DMSans-var.woff2","DM Sans"],["Montserrat-var.woff2","Montserrat"],["Bitter-var.woff2","Bitter"],["Anton-400.woff2","Anton"],["DejaVuMono-400.woff2","DejaVu Sans Mono"],["NigarSymbols-400.woff2","Nigar Symbols"]].forEach(([f,n]) => { try { reg(f, n); } catch (e) { console.error("font fail", f, e.message); } });
const g = global; g.window = g; g.self = g;
g.document = { createElement: (t) => { if (t === "canvas") return createCanvas(10, 10); return {}; }, fonts: null, documentElement: {} };
g.Image = class {}; g.getComputedStyle = () => ({ getPropertyValue: () => "" });
const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../studio/engine_manifest.json"), "utf8"));
const files = manifest.files.filter((n) => !manifest.skip.node.includes(n)).map((n) => `engine/${n}.js`);
for (const f of files) vm.runInThisContext(fs.readFileSync(path.join(ROOT, "js", f), "utf8"), { filename: f });
const NS = g.NS;
NS.img.loader = (url) => loadImage(path.join(__dirname, "assets", url.replace(/\/$/, "").split("/").pop() + ".png"));
module.exports = { NS, createCanvas, loadImage };
