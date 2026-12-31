const chromium = require("@sparticuz/chromium").default || require("@sparticuz/chromium"); const puppeteer = require("puppeteer-core"); const fs = require("fs");
const BASE = "http://127.0.0.1:8765"; const [,, lang = "fa", theme = "light", tplId = "concept"] = process.argv; const out = __dirname + "/out";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ args: [...chromium.args, "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], executablePath: await chromium.executablePath(), headless: "shell" });
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 }); const errs = [];
  p.on("pageerror", (e) => errs.push("pageerror: " + e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); }); p.on("requestfailed", (r) => errs.push("reqfail: " + r.url()));
  await p.setCookie({ name: "ns_lang", value: lang, url: BASE }, { name: "ns_theme", value: theme, url: BASE });
  await p.goto(BASE + "/", { waitUntil: "networkidle0" }); await sleep(600); await p.screenshot({ path: `${out}/ui-home-empty-${lang}-${theme}.png` });
  // create a project from a template using the page's own code
  const id = await p.evaluate(async (tpl, lang) => { const P = NS.fromTemplate(tpl, lang); const r = await NS.api("/api/projects/", { body: { title: P.title, data: P } }); return r.id; }, tplId, lang);
  await p.reload({ waitUntil: "networkidle0" }); await sleep(500); await p.screenshot({ path: `${out}/ui-home-${lang}-${theme}.png` });
  await p.goto(`${BASE}/p/${id}/`, { waitUntil: "networkidle0" }); await p.waitForSelector("#list .sc"); await sleep(1500); await p.screenshot({ path: `${out}/ui-editor-${lang}-${theme}.png` });
  console.log("errors:", errs.length ? "\n" + [...new Set(errs)].join("\n") : "none");
  await b.close();
})().catch((e) => { console.error("FAIL", e.message.slice(0, 800)); process.exit(1); });
