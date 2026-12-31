/* ===========================================================================
   Nigar Studio — export: MP4 / WebM (WebCodecs + mediabunny), real-time fallback, PNG, PDF, ZIP of stills,
   standalone HTML slideshow, subtitles (SRT/VTT), script, chapters
   خروجی‌ها: ویدیو، تصویر، PDF، زیرنویس، متن گفتار، فصل‌ها
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { N } = NS;
  const X = (NS.exp = {});
  X.mbURL = () => (window.NS_URLS && window.NS_URLS.mediabunny) || "/static/studio/vendor/mediabunny/mediabunny.min.js";
  let mbP = null; X.mb = () => mbP || (mbP = import(X.mbURL()));
  X.FORMATS = {
    yt1080: { w: 1920, h: 1080, n: N("یوتیوب ۱۰۸۰p (۱۶:۹)", "یوتیوب ١٠٨٠p (١٦:٩)", "YouTube 1080p (16:9)") },
    yt4k: { w: 3840, h: 2160, n: N("۴K (۱۶:۹)", "4K (١٦:٩)", "4K (16:9)") },
    yt720: { w: 1280, h: 720, n: N("۷۲۰p سریع", "٧٢٠p خێرا", "720p fast") },
    vert: { w: 1080, h: 1920, n: N("ریلز / شورتس / تیک‌تاک (۹:۱۶)", "ڕیڵز / شۆرتس (٩:١٦)", "Reels / Shorts / TikTok (9:16)") },
    square: { w: 1080, h: 1080, n: N("اینستاگرام مربع (۱:۱)", "ئینستاگرام چوارگۆشە (١:١)", "Instagram square (1:1)") },
    post45: { w: 1080, h: 1350, n: N("پست ۴:۵", "پۆست ٤:٥", "Post 4:5") },
    ultra: { w: 2560, h: 1080, n: N("فوق‌عریض (۲۱:۹)", "زۆر فراوان (٢١:٩)", "Ultrawide (21:9)") },
  };
  X.QUALITY = { draft: { bpp: 0.045, n: N("پیش‌نویس", "پێشنووس", "Draft") }, standard: { bpp: 0.085, n: N("استاندارد", "ستاندارد", "Standard") }, high: { bpp: 0.16, n: N("بالا", "بەرز", "High") } };
  X.bitrate = (w, h, fps, q, codec) => { const k = { avc: 1, vp9: 0.7, av1: 0.55, vp8: 1.15 }[codec] || 1; return Math.round(Math.min(220e6, Math.max(0.6e6, w * h * fps * (X.QUALITY[q] || X.QUALITY.high).bpp * k))); };
  const CONT = { mp4: { v: ["avc", "vp9", "av1"], a: ["aac", "opus"], ext: "mp4", mime: "video/mp4" }, webm: { v: ["vp9", "vp8", "av1"], a: ["opus"], ext: "webm", mime: "video/webm" } };
  X.support = async (w = 1920, h = 1080) => {
    const out = { webcodecs: typeof VideoEncoder !== "undefined", video: {}, audio: {} };
    if (!out.webcodecs) return out;
    try { const mb = await X.mb(); for (const c of ["avc", "vp9", "av1", "vp8"]) out.video[c] = await mb.canEncodeVideo(c, { width: w, height: h, bitrate: 8e6 }).catch(() => false); for (const c of ["aac", "opus"]) out.audio[c] = await mb.canEncodeAudio(c, { numberOfChannels: 2, sampleRate: 48000, bitrate: 128e3 }).catch(() => false); } catch (e) { out.webcodecs = false; }
    return out;
  };
  /** make sure every image, font and audio buffer used by the project is ready before rendering offline */
  X.preload = async (P, C) => {
    const ids = new Set(); (function walk(n) { if (Array.isArray(n)) n.forEach(walk); else if (n && typeof n === "object") for (const k in n) { if (k === "asset" && typeof n[k] === "number") ids.add(n[k]); else walk(n[k]); } })(P.scenes.filter((s) => s.type !== "clip"));      // a video id is not an image: never try to load it as one
    if (P.brand && P.brand.asset) ids.add(P.brand.asset); const o = P.theme && P.theme.over; if (o && o.bgAsset) ids.add(o.bgAsset);
    await Promise.all([...ids].map((id) => NS.img.load(id).catch(() => 0)));
    await NS.vid.preload(C);      // video clips are decoded by their own loader
    await NS.fontsReady();
  };

  // ---- video ----------------------------------------------------------------------------------------------------------------------
  /** o: {w,h,fps,container,codec,quality,bitrate(Mbps),from,to,audio,handle,onProgress,signal} */
  X.video = async (C, o) => {
    const mb = await X.mb(), cont = CONT[o.container || "mp4"], W = o.w - (o.w % 2), H = o.h - (o.h % 2), fps = o.fps || 30, from = o.from || 0, to = Math.min(o.to ?? C.total, C.total), total = Math.max(0.1, to - from), frames = Math.max(1, Math.round(total * fps));
    const fmt = new ({ mp4: mb.Mp4OutputFormat, webm: mb.WebMOutputFormat }[o.container || "mp4"])();
    const want = o.codec && o.codec !== "auto" ? [o.codec] : cont.v; let vc = null;
    for (const c of want.filter((x) => fmt.getSupportedVideoCodecs().includes(x))) if (await mb.canEncodeVideo(c, { width: W, height: H, bitrate: 8e6 }).catch(() => false)) { vc = c; break; }
    if (!vc) throw new Error("no-video-codec");
    const bitrate = o.bitrate ? o.bitrate * 1e6 : X.bitrate(W, H, fps, o.quality || "high", vc);
    let audioBuf = null; if (o.audio !== false) { audioBuf = await NS.audio.mixdown(C, 48000, o.plan); if (audioBuf && (from > 0 || to < C.total)) audioBuf = sliceBuf(audioBuf, from, to); }
    let ac = null; if (audioBuf) for (const c of cont.a.filter((x) => fmt.getSupportedAudioCodecs().includes(x))) if (await mb.canEncodeAudio(c, { numberOfChannels: 2, sampleRate: 48000, bitrate: 160e3 }).catch(() => false)) { ac = c; break; }
    let target, finish = async () => new Blob([target.buffer], { type: cont.mime }), writable = null;
    if (o.handle) { writable = await o.handle.createWritable(); target = new mb.StreamTarget(writable); finish = async () => { await writable.close(); return null; }; } else target = new mb.BufferTarget();
    const out = new mb.Output({ format: fmt, target }), cv = NS.makeCanvas(W, H), cx = cv.getContext("2d", { alpha: false }), vs = new mb.CanvasSource(cv, { codec: vc, bitrate, keyFrameInterval: 2 });
    out.addVideoTrack(vs, { frameRate: fps }); let as = null; if (audioBuf && ac) { as = new mb.AudioBufferSource({ codec: ac, bitrate: 160e3 }); out.addAudioTrack(as); }
    try { out.setMetadataTags({ title: C.P.title || "Nigar Studio", comment: "Made with Nigar Studio" }); } catch (e) {}
    await out.start(); if (as) await as.add(audioBuf);
    const t0 = performance.now(), prevMode = NS.vid.mode; NS.vid.setMode("export");
    try {
      for (let i = 0; i < frames; i++) {
        if (o.signal && o.signal.aborted) throw Object.assign(new Error("cancel"), { cancel: true });
        await NS.vid.prepare(C, from + i / fps); NS.renderFrame(cx, C, from + i / fps, { W, H, captions: true }); await vs.add(i / fps, 1 / fps);
        if (i % 3 === 0) { if (o.onProgress) o.onProgress({ frame: i + 1, frames, ratio: (i + 1) / frames, eta: (((performance.now() - t0) / (i + 1)) * (frames - i - 1)) / 1000, canvas: cv }); await new Promise((r) => setTimeout(r, 0)); }
      }
      vs.close(); if (as) as.close(); await out.finalize();
    } catch (e) { try { await out.cancel(); } catch (_) {} if (writable) { try { await writable.abort(); } catch (_) {} } throw e; } finally { NS.vid.setMode(prevMode); }
    return { blob: await finish(), codec: vc, audio: ac, bitrate, ext: cont.ext, mime: cont.mime, seconds: total, frames };
  };
  function sliceBuf(buf, from, to) { const sr = buf.sampleRate, a = Math.floor(from * sr), b = Math.min(buf.length, Math.floor(to * sr)), ctx = NS.audio.ctx(), out = ctx.createBuffer(buf.numberOfChannels, Math.max(1, b - a), sr); for (let c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(a, b), c); return out; }

  /** fallback for browsers without WebCodecs: records in real time with MediaRecorder (WebM) */
  X.videoRealtime = async (C, o) => {
    const W = o.w, H = o.h, fps = o.fps || 30, from = o.from || 0, to = Math.min(o.to ?? C.total, C.total), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d"), stream = cv.captureStream(fps), mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)); let startAudio = null;
    if (o.audio !== false) { const aud = await NS.audio.mixdown(C, 48000, o.plan); if (aud) { const a = NS.audio.ctx(), dest = a.createMediaStreamDestination(), src = a.createBufferSource(); src.buffer = aud; src.connect(dest); dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t)); startAudio = () => src.start(0, from); } }
    const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: X.bitrate(W, H, fps, o.quality || "high", "vp9") }), chunks = []; mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise((r) => (mr.onstop = r)); mr.start(500); if (startAudio) startAudio(); const t0 = performance.now();
    const prevMode = NS.vid.mode; NS.vid.setMode("play"); try { await new Promise((res, rej) => { const tick = () => { if (o.signal && o.signal.aborted) { mr.stop(); return rej(Object.assign(new Error("cancel"), { cancel: true })); } const t = from + (performance.now() - t0) / 1000; NS.renderFrame(cx, C, Math.min(t, to), { W, H, captions: true }); NS.vid.endFrame(); if (o.onProgress) o.onProgress({ ratio: Math.min(1, (t - from) / (to - from)), eta: Math.max(0, to - t), canvas: cv }); if (t >= to) { mr.stop(); res(); } else setTimeout(tick, 1000 / fps); }; tick(); }); } finally { NS.vid.setMode(prevMode); }
    await done; return { blob: new Blob(chunks, { type: "video/webm" }), codec: "vp9", ext: "webm", mime: "video/webm", realtime: true, seconds: to - from };
  };

  // ---- images -------------------------------------------------------------------------------------------------------------------------
  const toBlob = (cv, type = "image/png", q = 0.92) => (cv.convertToBlob ? cv.convertToBlob({ type, quality: q }) : new Promise((r) => cv.toBlob(r, type, q)));
  X.frame = async (C, t, W, H, type = "image/png") => { const cv = NS.makeCanvas(W, H), cx = cv.getContext("2d", { alpha: false }), pm = NS.vid.mode; NS.vid.setMode("export"); try { await NS.vid.preload(C); await NS.vid.prepare(C, t); NS.renderFrame(cx, C, t, { W, H, captions: true }); } finally { NS.vid.setMode(pm); } return toBlob(cv, type); };
  /** the best still of every scene (when all of its content is visible) */
  X.stills = async (C, W, H, type = "image/png", onProgress) => { const out = []; for (let i = 0; i < C.items.length; i++) { out.push({ item: C.items[i], blob: await X.frame(C, NS.keyTime(C.items[i]), W, H, type) }); if (onProgress) onProgress((i + 1) / C.items.length); await new Promise((r) => setTimeout(r, 0)); } return out; };
  // minimal "store" ZIP writer (no compression — PNG/JPEG are already compressed)
  const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = crcT[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  X.zip = async (files) => {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = f.data instanceof Blob ? new Uint8Array(await f.data.arrayBuffer()) : typeof f.data === "string" ? enc.encode(f.data) : f.data, crc = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), name); off += 30 + name.length + data.length;
    }
    const cenLen = cen.reduce((s, a) => s + a.length, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cenLen, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cen, new Uint8Array(end.buffer)], { type: "application/zip" });
  };
  /** PDF with one JPEG page per scene (page size = frame size). Notes are not embedded, only the picture. */
  X.pdf = async (C, W, H, onProgress) => {
    const stills = await X.stills(C, W, H, "image/jpeg", onProgress), enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = (x) => { const u = typeof x === "string" ? enc.encode(x) : x; parts.push(u); len += u.length; }, obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n${body}\nendobj\n`); };
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"); const n = stills.length, pw = Math.round(W * 0.75), ph = Math.round(H * 0.75);
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); obj(2, `<< /Type /Pages /Count ${n} /Kids [${stills.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
    for (let i = 0; i < n; i++) {
      const jpg = new Uint8Array(await stills[i].blob.arrayBuffer()), pg = 3 + i * 3, im = pg + 1, ct = pg + 2, content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
      obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
      offs[im] = len; push(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push("\nendstream\nendobj\n");
      obj(ct, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    }
    const total = 3 + n * 3, xref = len; push(`xref\n0 ${total}\n0000000000 65535 f \n`); for (let i = 1; i < total; i++) push(String(offs[i]).padStart(10, "0") + " 00000 n \n"); push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  };
  const blobToDataURL = (b) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  /** one self-contained .html: a keyboard/touch slideshow with notes (n) and a theme toggle (t) */
  X.html = async (C, W, H, onProgress) => {
    const stills = await X.stills(C, W, H, "image/jpeg", onProgress), slides = [];
    for (const s of stills) slides.push({ img: await blobToDataURL(s.blob), note: [s.item.s.narr, s.item.s.note].filter(Boolean).join("\n\n"), label: NS.sceneLabel(s.item.s) });
    const rtl = C.lang !== "en", title = (C.P.title || "Presentation").replace(/[<&]/g, "");
    return new Blob([`<!doctype html><html lang="${C.lang === "ku" ? "ckb" : C.lang}" dir="${rtl ? "rtl" : "ltr"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
:root{--bg:#0b1020;--fg:#eef2ff;--mut:#9aa6c8}html[data-t=light]{--bg:#eef2f8;--fg:#10182b;--mut:#5b6785}*{box-sizing:border-box}body{margin:0;height:100vh;background:var(--bg);color:var(--fg);font-family:system-ui,Tahoma,sans-serif;display:flex;flex-direction:column}
#st{flex:1;display:flex;align-items:center;justify-content:center;padding:2vmin;min-height:0}#st img{max-width:100%;max-height:100%;border-radius:1.2vmin;box-shadow:0 2vmin 6vmin rgba(0,0,0,.4);object-fit:contain}
#bar{display:flex;gap:10px;align-items:center;padding:8px 14px;color:var(--mut);font-size:14px}#bar button{background:none;border:1px solid currentColor;color:inherit;border-radius:8px;padding:5px 11px;cursor:pointer;font:inherit}#bar .g{flex:1;height:4px;background:rgba(128,128,128,.25);border-radius:4px}#bar .g i{display:block;height:100%;background:#2dd4bf;border-radius:4px}
#nt{display:none;position:fixed;inset:auto 0 0 0;max-height:40vh;overflow:auto;background:var(--bg);border-top:1px solid rgba(128,128,128,.3);padding:16px 20px;font-size:18px;line-height:1.8;white-space:pre-wrap}</style><body><div id=st><img id=im alt=""></div><div id=nt></div>
<div id=bar><button id=pv>‹</button><span id=ct></span><div class=g><i id=pg></i></div><button id=nb>Notes</button><button id=tb>◐</button><button id=fs>⛶</button><button id=nx>›</button></div>
<script>const S=${JSON.stringify(slides).replace(/</g, "\\u003c")};let i=0;const $=x=>document.getElementById(x);
function go(n){i=Math.max(0,Math.min(S.length-1,n));$("im").src=S[i].img;$("ct").textContent=(i+1)+" / "+S.length;$("pg").style.width=((i+1)/S.length*100)+"%";$("nt").textContent=S[i].note||"";document.title=S[i].label||document.title}
const R=${rtl ? "true" : "false"};$("nx").onclick=()=>go(i+1);$("pv").onclick=()=>go(i-1);$("tb").onclick=()=>{const h=document.documentElement;h.dataset.t=h.dataset.t==="light"?"dark":"light"};$("nb").onclick=()=>{const n=$("nt");n.style.display=n.style.display==="block"?"none":"block"};$("fs").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener("keydown",e=>{const k=e.key;if(k==="ArrowRight")go(i+(R?-1:1));else if(k==="ArrowLeft")go(i+(R?1:-1));else if(k===" "||k==="PageDown")go(i+1);else if(k==="PageUp")go(i-1);else if(k==="Home")go(0);else if(k==="End")go(S.length-1);else if(k==="n")$("nb").click();else if(k==="t")$("tb").click();else if(k==="f")$("fs").click()});
let sx=0;addEventListener("touchstart",e=>sx=e.touches[0].clientX);addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>40)go(i+((d<0)!==R?1:-1))});go(0)<\/script></html>`], { type: "text/html" });
  };

  // ---- text exports ----------------------------------------------------------------------------------------------------------------------
  X.script = (C) => { const lines = [`# ${C.P.title || ""}`, ""]; C.items.forEach((it, i) => { lines.push(`## ${i + 1}. ${NS.sceneLabel(it.s) || NS.pick(it.def.n, C.lang)}  (${NS.fmtTime(it.start)})`, ""); if (it.s.narr) lines.push(it.s.narr, ""); if (it.s.note) lines.push(`> ${it.s.note.replace(/\n/g, "\n> ")}`, ""); }); return lines.join("\n"); };
  X.chaptersText = (C) => NS.chapters(C).map((c) => `${NS.fmtTime(c.t).padStart(4, "0")} ${c.label}`).join("\n").replace(/^(\d):/gm, "0$1:");
  X.download = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000); };
  X.slug = (s) => String(s || "video").trim().replace(/[\\/:*?"<>|\s]+/g, "-").replace(/-+/g, "-").slice(0, 60) || "video";
})();
