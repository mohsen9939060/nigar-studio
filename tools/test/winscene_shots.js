// Renders the Windows scenes to PNG: node winscene_shots.js [outdir]
const fs = require("fs"); const out = process.argv[2] || "out"; fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness");
const mk = (type, data, o = {}) => { const P = NS.DEFAULT_PROJECT(); P.lang = o.lang || "en"; P.format = { w: o.w || 1280, h: o.h || 720, fps: 30 }; P.fade = { in: 0, out: 0 }; P.theme = { id: o.theme || "porcelain", over: {} }; P.scenes = [NS.normScene({ type, data: Object.assign(NS.SCENES[type].def(), data || {}) })]; return NS.compile(P); };
const shot = (C, t, name, W = 1280, H = 720) => { const cv = createCanvas(W, H), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W, H }); fs.writeFileSync(`${out}/${name}.png`, cv.toBuffer("image/png")); };
let C = mk("winscreen", {}); console.log("winscreen dur", C.items[0].dur.toFixed(1)); shot(C, 2.2, "ws-1-click-start"); shot(C, 5.6, "ws-2-start-open"); shot(C, 11, "ws-3-settings");
C = mk("winscreen", { ver: "10" }); shot(C, 5.6, "ws10-start");
C = mk("winanatomy", {}); console.log("anatomy dur", C.items[0].dur.toFixed(1)); shot(C, 5.5, "ana-desktop");
C = mk("winkeys", {}); console.log("keys dur", C.items[0].dur.toFixed(1)); shot(C, 6, "keys");
C = mk("winpath", {}); shot(C, 6, "path");
C = mk("windialog", {}); console.log("dialog dur", C.items[0].dur.toFixed(1)); shot(C, 9, "dialog-uac");
console.log("done");
