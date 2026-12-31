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
const files = ["engine/core.js","engine/themes.js","engine/video.js","engine/live.js","engine/scenes_base.js","engine/scenes_media.js","engine/scenes_data.js","engine/scenes_misc.js","engine/scenes_social.js","engine/graph.js","engine/scenes_it.js","engine/scenes_it2.js","engine/scenes_demo.js","engine/winui.js","engine/winscreens.js","engine/scenes_win.js","engine/win_library.js","engine/scenes_clip.js","engine/it_library.js","engine/scenes_promo.js","engine/scenes_promo2.js","engine/promo_library.js","engine/elec_symbols.js","engine/elec_parts.js","engine/scenes_elec.js","engine/scenes_circuit.js","engine/scenes_elec2.js","engine/scenes_elec3.js","engine/scenes_elec4.js","engine/elec_library.js","engine/elec_library2.js","engine/elec_library3.js","engine/elec_library4.js","engine/elec_library5.js","engine/elec_library6.js","engine/elec_library7.js","engine/timeline.js","engine/outline.js","engine/templates.js"];
for (const f of files) vm.runInThisContext(fs.readFileSync(path.join(ROOT, "js", f), "utf8"), { filename: f });
const NS = g.NS;
NS.img.loader = (url) => loadImage(path.join(__dirname, "assets", url.replace(/\/$/, "").split("/").pop() + ".png"));
module.exports = { NS, createCanvas, loadImage };
