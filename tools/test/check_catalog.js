// Verifies the AI catalog in studio/services/ai.py lists exactly the scene types the engine implements,
// and that every dictionary key used by the UI exists in all three languages.
const fs = require("fs"), path = require("path"); const { NS } = require("./harness");
const ai = fs.readFileSync(path.join(__dirname, "../../studio/services/ai.py"), "utf8");
const listed = [...ai.matchAll(/^- (\w+):/gm)].map((m) => m[1]);
const have = Object.keys(NS.SCENES).filter((k) => !["image", "split", "canvas", "timer", "profile", "gallery", "reveal", "clip"].includes(k)); // media/free types are not AI-generated
const missing = have.filter((k) => !listed.includes(k)), extra = listed.filter((k) => !NS.SCENES[k]);
console.log("AI catalog:", listed.length, "types | engine:", Object.keys(NS.SCENES).length, "| missing in catalog:", missing.join(",") || "-", "| unknown in catalog:", extra.join(",") || "-");
// i18n
global.window = global; require("../../studio/static/studio/js/i18n.js");
const used = new Set(); const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const f = path.join(d, e.name); if (e.isDirectory()) return e.name === "vendor" ? 0 : walk(f); if (!/\.(js|html)$/.test(e.name)) return; const s = fs.readFileSync(f, "utf8"); for (const m of s.matchAll(/(?:\bt\(|NS\.t\(|I\.t\(|i18n:\s*|\bph:\s*|\btip:\s*|data-i18n(?:-ph|-title|-html)?=)\s*"([a-z0-9_]+)"/g)) used.add(m[1]); });
walk(path.join(__dirname, "../../studio/static/studio/js")); walk(path.join(__dirname, "../../studio/templates"));
["guides_off","guides_safe","guides_social","drop_images","drop_audio","pick_image","pick_audio","star","unsaved","save_error"].forEach((k) => used.add(k));
const miss = [...used].filter((k) => !NS.DICT[k] && !k.endsWith("_")); const incomplete = Object.entries(NS.DICT).filter(([, v]) => !v.fa || !v.ku || !v.en).map((x) => x[0]);
console.log("i18n keys:", Object.keys(NS.DICT).length, "| used in code:", used.size, "| missing:", miss.join(",") || "-", "| incomplete:", incomplete.join(",") || "-");
process.exit(missing.length || extra.length || miss.length || incomplete.length ? 1 : 0);
