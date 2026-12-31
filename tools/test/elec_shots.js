// renders electronics scenes in every output shape (16:9, 21:9, 1:1, 4:5, 9:16) -> out/elec-<name>-<lang>.png (one contact sheet per scene)
const fs = require("fs"); fs.mkdirSync("out", { recursive: true });
const { NS, createCanvas } = require("./harness");
const SH = { wide: [960, 540], ultra: [1100, 460], square: [640, 640], post45: [560, 700], tall: [405, 720] };
const [,, lang = "en", theme = "porcelain", only = "", at = "0.8"] = process.argv; let bad = 0;
const samples = require("./elec_samples")(lang);
(async () => {
  for (const [name, scene] of Object.entries(samples)) {
    if (only && !only.split(",").includes(name)) continue; const sheetW = Object.values(SH).reduce((s, [w]) => s + w, 0), sheetH = Math.max(...Object.values(SH).map(([, h]) => h)), sheet = createCanvas(sheetW, sheetH), sc = sheet.getContext("2d"); sc.fillStyle = "#888"; sc.fillRect(0, 0, sheetW, sheetH); let x = 0;
    for (const [fmt, [w, h]] of Object.entries(SH)) {
      const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.theme = { id: theme, over: {} }; P.format = { w, h, fps: 30 }; P.scenes = [NS.normScene(JSON.parse(JSON.stringify(scene)))]; let C; try { C = NS.compile(P); } catch (e) { bad++; console.log("COMPILE FAIL", name, fmt, e.message); continue; }
      const it = C.items[0], cv = createCanvas(w, h), ctx = cv.getContext("2d"), t = at === "end" ? it.dur - 0.3 : +at * it.dur;
      try { NS.renderFrame(ctx, C, t, { W: w, H: h }); } catch (e) { bad++; console.log("RENDER FAIL", name, fmt, e.stack.split("\n").slice(0, 3).join(" | ")); continue; }
      sc.drawImage(cv, x, 0); x += w;
    }
    fs.writeFileSync(`out/elec-${name}-${lang}.png`, sheet.toBuffer("image/png"));
  }
  console.log(bad ? "FAILED " + bad : "ok"); process.exit(bad ? 1 : 0);
})();
