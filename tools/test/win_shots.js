// Renders the Windows simulator screens to PNG: node win_shots.js [outdir] [screen,screen] [ver,ver] [mode]
const fs = require("fs"); const out = process.argv[2] || "out"; fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness"); const Win = NS.win;
const screens = (process.argv[3] || Win.screenNames().join(",")).split(","), vers = (process.argv[4] || "11,10").split(","), mode = process.argv[5] || "light";
const S = { k: NS.compile(Object.assign(NS.DEFAULT_PROJECT(), { scenes: [] })).theme };
for (const ver of vers) for (const sc of screens) for (const page of sc === "settings" ? (process.argv[6] || "home").split(",") : ["home"]) { const cv = createCanvas(1600, 900), ctx = cv.getContext("2d"); Win.draw(ctx, S, 0, 0, 1600, 900, { ver, screen: sc, mode, page }); fs.writeFileSync(`${out}/win${ver}-${sc}${sc === "settings" ? "-" + page : ""}-${mode}.png`, cv.toBuffer("image/png")); }
console.log("done");
