// Renders key moments of the demo scene to PNG (for eyeballing): node demo_shots.js [outdir]
const fs = require("fs"); const out = process.argv[2] || "out"; fs.mkdirSync(out, { recursive: true });
const { NS, createCanvas } = require("./harness");
const FA = ['click 9,6 | منوی فایل را باز کنید', 'highlight 28,38 80,52 | نام پروژه را وارد کنید', 'type 40,45 "نگار استودیو" | یک نام بنویسید', 'click 69,67 | روی ذخیره بزنید', 'key Ctrl+S | یا از میان‌بر استفاده کنید'].join("\n");
(async () => {
  await NS.img.load(1);
  const jobs = [
    ["en", "porcelain", {}, [2.0, 4.6, 7.6, 9.8, 11.8], "en"], ["fa", "midnight", { steps: FA, title: "ذخیره‌ی پروژه", frame: "browser", url: "nigar.local" }, [2.0, 4.6, 7.6, 11.6], "fa"],
    ["en", "porcelain", { asset: 1, title: "Using a screenshot", zoom: true }, [3.4], "shot"],
  ];
  for (const [lang, theme, data, times, tag] of jobs) {
    const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.theme = { id: theme, over: {} }; P.format = { w: 1280, h: 720, fps: 30 };
    P.scenes = [NS.normScene({ type: "demo", data: Object.assign(NS.SCENES.demo.def(), data) })]; const C = NS.compile(P);
    for (const t of times) { const cv = createCanvas(1280, 720), ctx = cv.getContext("2d"); NS.renderFrame(ctx, C, t, { W: 1280, H: 720 }); fs.writeFileSync(`${out}/demo-${tag}-${theme}-${t}.png`, cv.toBuffer("image/png")); }
  }
  const P = NS.DEFAULT_PROJECT(); P.format = { w: 1080, h: 1920, fps: 30 }; P.scenes = [NS.normScene({ type: "demo", data: NS.SCENES.demo.def() })]; const C = NS.compile(P), cv = createCanvas(1080, 1920), ctx = cv.getContext("2d");
  NS.renderFrame(ctx, C, 7.6, { W: 1080, H: 1920 }); fs.writeFileSync(`${out}/demo-vertical.png`, cv.toBuffer("image/png")); console.log("done");
})().catch((e) => { console.error(e); process.exit(1); });
