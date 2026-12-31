// every electronics lesson x language builds valid scenes with narration and renders in ALL output shapes without throwing
const { NS, createCanvas } = require("./harness"); const only = process.argv[2] || "";
const SH = { "16:9": [480, 270], "21:9": [560, 240], "1:1": [320, 320], "4:5": [320, 400], "9:16": [270, 480] }, langs = ["fa", "ku", "en"]; let bad = 0, nScenes = 0, nFrames = 0; const ids = new Set(), types = new Set();
const CV = {}; const FORB = /undefined|\[object|NaN|\{n\}/;
for (const p of NS.ELEC_LIBRARY) {
  if (only && !p.id.includes(only)) continue;
  if (ids.has(p.id)) { bad++; console.log("DUP", p.id); } ids.add(p.id); if (!NS.ELEC_CATS.some((c) => c[0] === p.cat)) { bad++; console.log("BAD cat", p.id); }
  for (const f of langs) if (!p.n[f] || !p.d[f]) { bad++; console.log("missing name/desc", p.id, f); }
  for (const l of langs) {
    let sc; try { sc = NS.elecScenes(p.id, l); } catch (e) { bad++; console.log("THROW", p.id, l, e.message); continue; } if (!sc.length) { bad++; console.log("EMPTY", p.id, l); continue; }
    sc.forEach((s, i) => { nScenes++; types.add(s.type); if (!NS.SCENES[s.type]) { bad++; console.log("UNKNOWN type", s.type); } if (!s.narr || FORB.test(s.narr)) { bad++; console.log("BAD narration", p.id, l, i, JSON.stringify(s.narr)); } if (FORB.test(JSON.stringify(s.data))) { bad++; console.log("BAD data", p.id, l, i, s.type); } });
    if (p.id === "course-full") continue;   // 200 scenes made of lessons that are rendered individually; built and checked above
    const isCourse = p.id.startsWith("course-"), fmts = isCourse ? Object.entries(SH).filter(([f]) => f === "16:9" || f === "9:16") : Object.entries(SH), times = isCourse ? [0.5] : [0.25, 0.6, 0.95];   // courses only chain lessons that are tested individually
    for (const [fmt, [w, h]] of fmts) {
      const P = NS.DEFAULT_PROJECT(); P.lang = l; P.theme = { id: l === "fa" ? "midnight" : "porcelain", over: {} }; P.format = { w, h, fps: 30 }; P.scenes = sc; let C; try { C = NS.compile(P); } catch (e) { bad++; console.log("COMPILE", p.id, l, fmt, e.message); continue; }
      C.items.forEach((it, i) => { for (const f of times) { nFrames++; const cv = CV[fmt] || (CV[fmt] = createCanvas(w, h)); cv.getContext("2d").clearRect(0, 0, w, h); try { NS.renderFrame(cv.getContext("2d"), C, it.start + it.dur * f, { W: w, H: h }); } catch (e) { bad++; console.log("RENDER FAIL", p.id, l, fmt, i, sc[i].type, e.message.slice(0, 90)); } } });
    }
  }
}
if (!ids.size) { console.log("no lessons for filter"); process.exit(0); }
console.log(`${ids.size} lessons, ${nScenes} scene builds, ${nFrames} frames, types: ${[...types].join(",")}`); console.log(bad ? "FAILED " + bad : "ALL PASS"); process.exit(bad ? 1 : 0);
