// every sound cue a promo scene asks for must exist in the audio engine's SFX table
const fs = require("fs"), path = require("path"); const { NS } = require("./harness");
const au = fs.readFileSync(path.join(__dirname, "../../studio/static/studio/js/engine/audio.js"), "utf8");
const have = new Set([...au.slice(au.indexOf("A.SFX = {")).split("};")[0].matchAll(/(\w+): \[/g)].map((m) => m[1]));
let bad = 0; const promo = Object.keys(NS.SCENES).filter((k) => NS.SCENES[k].grp === "promo");
for (const t of promo) { const sc = NS.SCENES[t], d = sc.def(); if (t === "kinetic") d.lines = ["a", "b", "c"]; if (t === "features") d.items = [{ t: "a" }, { t: "b" }]; if (t === "pricing") d.plans = [{ n: "a", p: "1" }]; if (t === "reviews") d.items = [{ q: "x" }];
  const cues = sc.cues ? sc.cues(d) : [], dur = sc.dur(d), miss = cues.filter((c) => !have.has(c.k)), late = cues.filter((c) => c.t < 0 || c.t > dur);
  console.log(miss.length || late.length ? "FAIL" : "ok  ", t.padEnd(11), "cues", cues.length, "dur", dur.toFixed(1), miss.map((c) => "missing:" + c.k).join(" "), late.map((c) => "outside:" + c.k + "@" + c.t.toFixed(1)).join(" ")); bad += miss.length + late.length; }
console.log(promo.length, "promo scenes;", bad ? "FAILED" : "ALL PASS"); process.exit(bad ? 1 : 0);
