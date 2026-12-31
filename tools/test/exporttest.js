const chromium = require("@sparticuz/chromium").default || require("@sparticuz/chromium"); const puppeteer = require("puppeteer-core"); const fs = require("fs");
const BASE = "http://127.0.0.1:8765"; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ args: [...chromium.args, "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"], executablePath: await chromium.executablePath(), headless: "shell" });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); const errs = []; p.on("pageerror", (e) => errs.push("pageerror: " + e.message)); p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await p.setCookie({ name: "ns_lang", value: "fa", url: BASE });
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const id = await p.evaluate(async () => { const P = NS.fromTemplate("concept", "fa"); P.format = { preset: "yt720", w: 1280, h: 720, fps: 30 }; P.captions.burn = true; P.scenes.forEach((s) => (s.narr = s.narr || "این یک متن گفتار آزمایشی برای زیرنویس است.")); return (await NS.api("/api/projects/", { body: { title: P.title, data: P } })).id; });
  await p.goto(`${BASE}/p/${id}/`, { waitUntil: "networkidle0" }); await p.waitForSelector("#list .sc"); await sleep(800);
  const sup = await p.evaluate(async () => { const s = await NS.exp.support(1280, 720); return JSON.stringify(s); }); console.log("support:", sup);
  for (const container of ["webm", "mp4"]) {
    const r = await p.evaluate(async (container) => {
      try { const S = NS.store; await NS.stage.prepare(); const t0 = performance.now(); const C = S.C; let last = 0;
        const res = await NS.exp.video(C, { w: 640, h: 360, fps: 24, quality: "draft", container, from: 0, to: 6, audio: true, onProgress: (p) => (last = p.ratio) });
        const buf = new Uint8Array(await res.blob.arrayBuffer()); return { ok: true, ms: Math.round(performance.now() - t0), size: buf.length, codec: res.codec, audio: res.audio, frames: res.frames, head: Array.from(buf.slice(0, 12)) };
      } catch (e) { return { ok: false, err: e.message + " " + (e.stack || "").slice(0, 300) }; } }, container);
    if (!r.ok) { console.log(container, "FAILED:", r.err); continue; }
    console.log(container, "ok", { ms: r.ms, size: r.size, codec: r.codec, audio: r.audio, frames: r.frames });
    const full = await p.evaluate(async (container) => { const res = await NS.exp.video(NS.store.C, { w: 640, h: 360, fps: 24, quality: "draft", container, from: 0, to: 6, audio: true }); const buf = new Uint8Array(await res.blob.arrayBuffer()); let s = ""; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); return btoa(s); }, container);
    fs.writeFileSync(__dirname + `/out/test.${container}`, Buffer.from(full, "base64"));
  }
  // stills, pdf, zip, html, srt
  const misc = await p.evaluate(async () => { const S = NS.store, X = NS.exp, o = {}; const st = await X.stills(S.C, 640, 360, "image/png"); o.stills = st.length; const z = await X.zip(st.slice(0, 3).map((s, i) => ({ name: `a${i}.png`, data: s.blob }))); o.zip = z.size; const pdf = await X.pdf(S.C, 640, 360); o.pdf = pdf.size; const h = await X.html(S.C, 640, 360); o.html = h.size; o.srt = NS.toSRT(S.C).slice(0, 80); o.chapters = X.chaptersText(S.C);
    const fr = async (b) => { const u = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }; o.zipb = await fr(z); o.pdfb = await fr(pdf); return o; });
  fs.writeFileSync(__dirname + "/out/test.zip", Buffer.from(misc.zipb, "base64")); fs.writeFileSync(__dirname + "/out/test.pdf", Buffer.from(misc.pdfb, "base64")); delete misc.zipb; delete misc.pdfb; console.log("misc:", JSON.stringify(misc));
  console.log("errors:", errs.length ? "\n" + [...new Set(errs)].join("\n") : "none"); await b.close();
})().catch((e) => { console.error("FAIL", e.message.slice(0, 800)); process.exit(1); });
