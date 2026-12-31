// promo scenes survive the text outline round-trip (scenes -> markdown-like text -> scenes)
const { NS } = require("./harness"); const O = NS.outline || NS.OUTLINE || NS.O;
if (!O) { console.log("outline API not found:", Object.keys(NS).filter((k) => /outl/i.test(k))); process.exit(1); }
NS.libApp = { name: "ZedApp", tag: "Make it simple", url: "zed.example" };
const KEEP = { devices: ["device", "platform", "caption", "title"], features: ["title", "items"], download: ["app", "sub", "url", "android", "windows", "linux", "mac", "web"], kinetic: ["lines"], logoreveal: ["name", "tagline"], pricing: ["title", "cur", "plans"], reviews: ["title", "rating", "items"], platforms: ["title", "app", "android", "mac", "web"], launch: ["title", "count", "reveal", "sub", "url"] };
const norm = (v) => JSON.stringify(v, (k, x) => (typeof x === "string" ? x.trim() : x));
let bad = 0, n = 0;
for (const lang of ["fa", "en"]) for (const p of NS.PROMO_LIBRARY) {
  const sc = NS.promoScenes(p.id, lang, "linux"), P = NS.DEFAULT_PROJECT(); P.lang = lang; P.scenes = sc;
  let back; try { const txt = O.stringify(P); back = O.parse(txt); back = back.scenes || back; } catch (e) { bad++; console.log("THROW", p.id, lang, e.message); continue; }
  if (back.length !== sc.length) { bad++; console.log("COUNT", p.id, lang, sc.length, "->", back.length); continue; }
  sc.forEach((s, i) => { n++; const b = back[i]; if (b.type !== s.type) { bad++; console.log("TYPE", p.id, i, s.type, "->", b.type); return; }
    for (const k of KEEP[s.type]) { let x = s.data[k], y = b.data[k]; if (typeof x === "number") { x = +x; y = +y; } if (norm(x) !== norm(y)) { bad++; console.log("DIFF", p.id, lang, s.type, k, norm(x).slice(0, 90), "=>", norm(y).slice(0, 90)); } }
    if (!(b.narr || "").trim() && (s.narr || "").trim()) { bad++; console.log("NARR lost", p.id, i); } });
}
console.log(n, "scenes round-tripped;", bad ? "FAILED " + bad : "ALL PASS"); process.exit(bad ? 1 : 0);
