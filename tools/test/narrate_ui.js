// Real-browser check: the record button of the teleprompter stays on screen with a very long narration script.
const puppeteer = require("puppeteer-core"); let chromium = require("@sparticuz/chromium"); chromium = chromium.default || chromium;
const BASE = process.env.BASE || "http://127.0.0.1:8765";
let failures = 0; const check = (name, ok) => { console.log((ok ? "  ✔ " : "  ✘ ") + name); if (!ok) failures++; };
(async () => {
  const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), headless: true, args: [...chromium.args, "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  try {
    const page = await browser.newPage(); await page.goto(BASE + "/", { waitUntil: "networkidle0" });
    const id = await page.evaluate(async () => {
      const P = window.NS.fromTemplate("concept", "en"); P.scenes = P.scenes.slice(0, 2);
      P.scenes[0].narr = "A short line."; P.scenes[1].narr = "This is a long narration sentence for the teleprompter. ".repeat(30);
      const token = decodeURIComponent((document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || "");
      const r = await fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": token }, body: JSON.stringify({ title: "narrate ui", data: P }) });
      return (await r.json()).id;
    });
    for (const [width, height, vertical] of [[1366, 657], [1920, 950], [390, 740], [1366, 657, true]]) {
      await page.setViewport({ width, height }); await page.goto(`${BASE}/p/${id}/`, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => window.NS.store.P && document.querySelectorAll("#list .sc").length);
      if (vertical) await page.evaluate(() => { window.NS.store.P.format = { w: 1080, h: 1920 }; window.NS.store.compile(); });
      for (const i of [0, 1]) {
        await page.evaluate((n) => window.NS.narrate.open({ only: window.NS.store.P.scenes[n].id }), i);
        await page.waitForSelector(".full .btn-lg");
        const ok = await page.evaluate(() => { const b = document.querySelector(".full .btn-lg"), r = b.getBoundingClientRect(); return r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
        check(`record button visible: ${width}x${height}${vertical ? " vertical video" : ""}, ${i ? "long" : "short"} script`, ok);
        await page.keyboard.press("Escape"); await page.waitForFunction(() => !document.querySelector(".full"));
      }
    }
  } finally { await browser.close(); }
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
