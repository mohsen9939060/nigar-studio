// contact sheet of every realistic part + unit tests for resBands / fmt
const fs = require("fs"); fs.mkdirSync("out", { recursive: true });
const { NS, createCanvas } = require("./harness"); const E = NS.elec; let bad = 0; const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log("FAIL", m, JSON.stringify(a), "!=", JSON.stringify(b)); } };
// resistor colour code: value -> colour names
const N = (v, t) => E.resBands(v, t).names.join(",");
eq(N(4700, 5), "yellow,violet,red,gold", "4.7k"); eq(N(1000, 5), "brown,black,red,gold", "1k"); eq(N(220, 5), "red,red,brown,gold", "220"); eq(N(10, 5), "brown,black,black,gold", "10");
eq(N(100000, 1), "brown,black,yellow,brown", "100k 1%"); eq(N(47, 10), "yellow,violet,black,silver", "47 10%"); eq(N(2.2, 5), "red,red,gold,gold", "2.2"); eq(N(0.47, 5), "yellow,violet,silver,gold", "0.47"); eq(N(1e6, 5), "brown,black,green,gold", "1M"); eq(N(330, 5), "orange,orange,brown,gold", "330"); eq(N(5600, 5), "green,blue,red,gold", "5.6k"); eq(N(10000, 5), "brown,black,orange,gold", "10k");
eq(E.fmt(4700, "Ω"), "4.7 kΩ", "fmt k"); eq(E.fmt(0.000001, "F"), "1 µF", "fmt u"); eq(E.fmt(2200000, "Ω"), "2.2 MΩ", "fmt M"); eq(E.fmt(0.05, "A"), "50 mA", "fmt m"); eq(E.fmt(5, "V"), "5 V", "fmt 1"); eq(E.fmt(1e-9, "F"), "1 nF", "fmt n");
const kinds = E.PART_KINDS, cols = 8, rows = Math.ceil(kinds.length / cols), cw = 190, ch = 170, W = cols * cw, H = rows * ch;
for (const dark of [false, true]) {
  const cv = createCanvas(W, H), ctx = cv.getContext("2d"); ctx.fillStyle = dark ? "#10141f" : "#f3f5fa"; ctx.fillRect(0, 0, W, H);
  kinds.forEach((k, i) => { const cx = (i % cols) * cw + cw / 2, cy = Math.floor(i / cols) * ch + ch / 2 - 10; try { E.part(ctx, k, cx, cy, 120, { dark, value: 4700, glow: k === "led" ? 0.7 : 0, name: k === "to220" ? "L7805" : undefined }); } catch (e) { bad++; console.log("THROW", k, e.message); } ctx.fillStyle = dark ? "#9fb0d0" : "#556"; ctx.font = "13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(k, cx, cy + 74); });
  fs.writeFileSync(`out/elec-parts-${dark ? "dark" : "light"}.png`, cv.toBuffer("image/png"));
}
console.log(kinds.length, "parts;", bad ? "FAILED " + bad : "ALL PASS"); process.exit(bad ? 1 : 0);
