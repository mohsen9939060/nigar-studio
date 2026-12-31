// every promo-library entry x language x platform builds valid scenes, has narration, and renders without throwing
const { NS, createCanvas } = require("./harness");
const langs = ["fa", "ku", "en"], plats = NS.PROMO_PLATS; let bad = 0, n = 0, scenesN = 0; const ids = new Set(), types = new Set();
NS.libApp = { name: "", tag: "", url: "" };
for (const p of NS.PROMO_LIBRARY) {
  if (ids.has(p.id)) { bad++; console.log("DUP id", p.id); } ids.add(p.id);
  if (!NS.PROMO_CATS.some((c) => c[0] === p.cat)) { bad++; console.log("BAD cat", p.id, p.cat); }
  for (const f of ["fa", "ku", "en"]) if (!p.n[f] || !p.d[f]) { bad++; console.log("missing name/desc", p.id, f); }
  for (const l of langs) for (const v of plats) {
    n++; let sc; try { sc = NS.promoScenes(p.id, l, v); } catch (e) { bad++; console.log("THROW", p.id, l, v, e.message); continue; }
    if (!sc.length) { bad++; console.log("EMPTY", p.id, l, v); continue; }
    sc.forEach((s, i) => { scenesN++; types.add(s.type); if (!NS.SCENES[s.type]) { bad++; console.log("UNKNOWN type", s.type); } if (!s.narr || /undefined|\{n\}/.test(s.narr)) { bad++; console.log("BAD narration", p.id, l, v, i, JSON.stringify(s.narr)); } });
    if (v === "android" || (l === "fa" && v === "linux")) {
      const P = NS.DEFAULT_PROJECT(); P.lang = l; P.format = { w: 640, h: 360, fps: 30 }; P.scenes = sc; const C = NS.compile(P);
      C.items.forEach((it, i) => { for (const f of [0.2, 0.6, 0.95]) { const cv = createCanvas(640, 360); try { NS.renderFrame(cv.getContext("2d"), C, it.start + it.dur * f, { W: 640, H: 360 }); } catch (e) { bad++; console.log("RENDER FAIL", p.id, l, v, i, e.message); } } });
    }
  }
}
// the typed app name reaches every scene
NS.libApp = { name: "ZedApp", tag: "Tag line", url: "zed.example" };
for (const p of NS.PROMO_LIBRARY) { const s = JSON.stringify(NS.promoScenes(p.id, "en", "windows").map((x) => x.data)); if (!s.includes("ZedApp")) { bad++; console.log("app name not used:", p.id); } }
console.log(`${NS.PROMO_LIBRARY.length} entries, ${n} builds, ${scenesN} scenes, types: ${[...types].join(",")}`); console.log(bad ? "FAILED " + bad : "ALL PASS"); process.exit(bad ? 1 : 0);
