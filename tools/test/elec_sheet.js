// contact sheet of every schematic symbol (visual check) — out/elec-symbols-<theme>.png ; also checks terminals are finite
const fs = require("fs"); fs.mkdirSync("out", { recursive: true });
const { NS, createCanvas } = require("./harness"); const E = NS.elec;
const dark = process.argv[2] === "dark", kinds = Object.keys(E.KINDS), cols = 8, rows = Math.ceil(kinds.length / cols), cw = 200, ch = 150, W = cols * cw, H = rows * ch;
const cv = createCanvas(W, H), ctx = cv.getContext("2d"); ctx.fillStyle = dark ? "#10141f" : "#fbfcfe"; ctx.fillRect(0, 0, W, H); let bad = 0;
kinds.forEach((k, i) => {
  const cx = (i % cols) * cw + cw / 2, cy = Math.floor(i / cols) * ch + ch / 2 - 8; const o = { c: dark ? "#e8eefc" : "#1d2740", lw: 3, glow: k === "led" || k === "lamp" ? 0.8 : 0, gc: "#ff4d4d", pins: 8, name: "555", core: k === "inductor", label: undefined };
  const T = E.sym(ctx, k, cx, cy, 120, o); if (!T.length || T.some((t) => !Number.isFinite(t.x) || !Number.isFinite(t.y))) { bad++; console.log("BAD terminals", k); }
  ctx.fillStyle = "#e5484d"; T.forEach((t) => { ctx.beginPath(); ctx.arc(t.x, t.y, 3, 0, 7); ctx.fill(); });
  ctx.fillStyle = dark ? "#9fb0d0" : "#556"; ctx.font = "13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(k + " · " + E.kindName(k, "en"), cx, cy + 68);
});
fs.writeFileSync(`out/elec-symbols-${dark ? "dark" : "light"}.png`, cv.toBuffer("image/png")); console.log(kinds.length, "symbols", bad ? "FAILED" : "ok");
