// Smoke-tests the real UI (home + editor) inside jsdom against a running Django server.
const { JSDOM, VirtualConsole, CookieJar } = require("jsdom");
const BASE = process.env.BASE || "http://127.0.0.1:8765";
const errors = []; const log = (...a) => console.log(...a);
const vc = new VirtualConsole(); vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.detail && e.detail.stack || e.message).split("\n").slice(0, 4).join(" | "))); vc.on("error", (...a) => errors.push("console.error: " + a.map(String).join(" ").slice(0, 400))); vc.on("warn", () => {});
function stubs(window) {
  const mk = (canvas) => new Proxy({ canvas }, { get(t, k) { if (k in t) return t[k]; if (k === "measureText") return (s) => ({ width: String(s).length * 9 }); if (k === "createLinearGradient" || k === "createRadialGradient" || k === "createConicGradient") return () => ({ addColorStop() {} }); if (k === "createPattern") return () => ({}); if (k === "getImageData" || k === "createImageData") return (w, h) => ({ data: new Uint8ClampedArray(4 * (w || 1) * (h || 1)) }); return typeof k === "string" ? function () {} : undefined; }, set(t, k, v) { t[k] = v; return true; } });
  window.HTMLCanvasElement.prototype.getContext = function () { return this._c || (this._c = mk(this)); };
  window.HTMLCanvasElement.prototype.toDataURL = () => "data:image/jpeg;base64,AAAA";
  window.HTMLCanvasElement.prototype.toBlob = function (cb) { cb(new window.Blob(["x"], { type: "image/png" })); };
  window.ResizeObserver = class { observe() {} disconnect() {} }; window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); window.cancelAnimationFrame = (i) => clearTimeout(i);
  Object.defineProperty(window.document, "fonts", { value: { ready: Promise.resolve(), load: () => Promise.resolve([]) } });
  window.Element.prototype.scrollIntoView = function () {}; window.scrollTo = () => {}; window.HTMLElement.prototype.setPointerCapture = function () {};
  window.fetch = async (u, o = {}) => { const url = new URL(u, BASE); const r = await fetch(url, { ...o, headers: { ...(o.headers || {}), cookie: window.document.cookie }, body: o.body instanceof window.FormData ? undefined : o.body, redirect: "manual" }); return r; };
  window.AudioContext = class { constructor() { this.currentTime = 0; this.state = "running"; this.destination = {}; } resume() { return Promise.resolve(); } decodeAudioData() { return Promise.resolve(null); } createBuffer(c, n) { return { duration: n / 44100, getChannelData: () => new Float32Array(n), copyToChannel() {} }; } };
  window.OfflineAudioContext = class extends window.AudioContext { createBuffer(c, n) { return super.createBuffer(c, n); } };
}
async function open(path) { const dom = await JSDOM.fromURL(BASE + path, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc, cookieJar: new CookieJar(), beforeParse: stubs }); await new Promise((r) => dom.window.addEventListener("load", r)); return dom; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(f, ms = 8000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = f(); if (v) return v; } catch (e) {} await sleep(50); } throw new Error("timeout: " + f.toString().slice(0, 80)); }



let failures = 0; const check = (name, ok, extra = "") => { console.log((ok ? "  ✔ " : "  ✘ ") + name + (extra ? "  " + extra : "")); if (!ok) failures++; };
const csrf = (w) => decodeURIComponent((w.document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || "");
(async () => {
  let dom = await open("/"); let w = dom.window; await until(() => w.NS.TEMPLATES);
  const P = w.NS.fromTemplate("concept", "en"); P.scenes = [P.scenes[0], w.NS.normScene({ type: "clip", data: Object.assign(w.NS.SCENES.clip.def(), { asset: 99, title: "A clip", start: 1 }) }), P.scenes[1]];
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "clip ui", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, Z = NS.stage, V = NS.vid; await until(() => S.P && w.document.querySelectorAll("#list .sc").length);

  // a fake video: currentTime is observable, "seeked" fires like a fast decoder
  const L = []; let ct = 0; const log = { seeks: [], plays: 0 };
  const fake = { paused: true, readyState: 4, videoWidth: 640, videoHeight: 360, duration: 8, playbackRate: 1, addEventListener: (e, f) => e === "seeked" && L.push(f), removeEventListener() {}, play() { fake.paused = false; log.plays++; return Promise.resolve(); }, pause() { fake.paused = true; } };
  Object.defineProperty(fake, "currentTime", { get: () => ct, set: (v) => { ct = v; log.seeks.push(v); L.forEach((f) => f()); } });
  V.register(99, fake, { dur: 8, w: 640, h: 360 }); S.compile(); S.emit("change", { meta: true });
  const clip = () => S.C.items.find((i) => i.s.type === "clip");
  check("the clip scene is in the project and its length follows the video (8 s − start 1 s)", !!clip() && Math.abs(clip().dur - 7) < 0.01, "dur=" + (clip() && clip().dur));

  // scrubbing the timeline drives the element to the right source time
  Z.seek(clip().start + 3.0); await sleep(30);
  check("scrubbing: preview time 3.0 s → source 4.0 s (start 1 + 3)", Math.abs(ct - 4.0) < 0.05, "currentTime=" + ct);
  Z.seek(clip().start + 5.5); await sleep(30); check("scrubbing again moves the element", Math.abs(ct - 6.5) < 0.05, "currentTime=" + ct);

  // thumbnails and the script preview must not drive the clip
  const before = log.seeks.length, rf = NS.renderFrame; let drawn = 0; NS.renderFrame = (...a) => { drawn++; return rf(...a); }; S.mutate((Q) => { Q.scenes.find((x) => x.type === "clip").data.title = "A clip (edited)"; }); await sleep(600); NS.renderFrame = rf;
  check("the edited scene's thumbnail was re-drawn (besides the preview)…", drawn >= 2, "renderFrame calls=" + drawn);
  check("…and they are passive (no seeks, the preview frame is untouched)", log.seeks.length === before && Math.abs(ct - 6.5) < 0.05, "extra seeks=" + (log.seeks.length - before));

  // negative control: without the passive wrapper a thumbnail DOES drag the clip around (so the check above can really fail)
  { const keep = V.passive; V.passive = (fn) => fn(); const s0 = log.seeks.length; S.mutate((Q) => { Q.scenes.find((x) => x.type === "clip").data.title = "A clip (control)"; }); await sleep(600); V.passive = keep;
    check("control: with the wrapper removed, a thumbnail moves the clip (the test is sensitive)", log.seeks.length > s0, "seeks +" + (log.seeks.length - s0)); Z.seek(clip().start + 5.5); await sleep(30); }
  // playing switches to native playback; pausing hands control back
  Z.seek(clip().start + 1.0); await sleep(20); Z.play(); await until(() => V.mode === "play", 4000); await sleep(150);
  check("play: mode is 'play' and the element is playing", V.mode === "play" && fake.paused === false && log.plays >= 1, "mode=" + V.mode);
  Z.pause(); await sleep(30);
  check("pause: back to scrub mode and the element is paused", V.mode === "scrub" && fake.paused === true, "mode=" + V.mode);

  // the picker lists videos only, with a preview, and uploading probes the file
  NS.addAsset({ id: 501, name: "demo.mp4", kind: "video", mime: "video/mp4", dur: 12.5, url: "/asset/501/" }); NS.addAsset({ id: 502, name: "pic.png", kind: "image", mime: "image/png", url: "/asset/502/" });
  let picked = null; NS.assetPicker("video", (a) => { picked = a; }); await sleep(30);
  const tiles = [...w.document.querySelectorAll(".veil .asset")];
  check("picker: shows only video assets, with a <video> preview", tiles.length === 1 && !!tiles[0].querySelector("video") && /demo\.mp4/.test(tiles[0].textContent), "tiles=" + tiles.length);
  check("picker: accepts video files", /video\/mp4/.test(w.document.querySelector(".veil input[type=file]").accept));
  tiles[0].click(); await sleep(20); check("picker: choosing a video returns it", picked && picked.id === 501);
  let up = null; NS.probeVideo = async () => ({ w: 1280, h: 720, dur: 9.25 }); NS.uploadAsset = async (f, kind, ex) => { up = { kind, ex }; return { id: 777, name: f.name, kind, dur: ex.dur, url: "/asset/777/" }; };
  const out = await NS.uploadFiles([{ name: "x.mp4", type: "video/mp4" }], "video"); check("upload: video size and length are probed and sent", out.length === 1 && up.kind === "video" && up.ex.w === 1280 && up.ex.dur === 9.25, JSON.stringify(up));

  // the inspector renders the clip's fields without errors
  S.select(clip().s.id, { seek: false }); NS.inspector.show("scene"); await sleep(60);
  const panel = w.document.querySelector("#insp"); check("inspector: the clip's fields are there (video, start, length, speed, loop, sound, fit)", panel && /Start at|شروع/.test(panel.textContent) && /Speed|سرعت/.test(panel.textContent) && /Loop|تکرار/.test(panel.textContent), (panel && panel.textContent.length) + " chars");

  await sleep(100); console.log(errors.length ? "\nPAGE ERRORS:\n" + [...new Set(errors)].join("\n") : "\nno page errors");
  console.log(failures ? "\nFAILED: " + failures : "\nALL CHECKS PASSED"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
