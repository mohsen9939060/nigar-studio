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
  const P = w.NS.fromTemplate("concept", "en"); P.scenes = P.scenes.slice(0, 4);
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "live ui", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, Z = NS.stage, V = NS.vid, doc = w.document; await until(() => S.P && doc.querySelectorAll("#list .sc").length);

  const L = []; let ct = 0; const log = { seeks: [], plays: 0 };
  const fake = { paused: true, readyState: 4, videoWidth: 640, videoHeight: 360, duration: 30, playbackRate: 1, addEventListener: (e, f) => e === "seeked" && L.push(f), removeEventListener() {}, play() { fake.paused = false; log.plays++; return Promise.resolve(); }, pause() { fake.paused = true; } };
  Object.defineProperty(fake, "currentTime", { get: () => ct, set: (v) => { ct = v; log.seeks.push(v); L.forEach((f) => f()); } });
  V.register(99, fake, { dur: 30, w: 640, h: 360 }); NS.addAsset({ id: 99, name: "me.mp4", kind: "video", mime: "video/mp4", dur: 30, url: "/asset/99/" });
  const insp = () => { NS.inspector.show("project"); return [...doc.querySelectorAll("#insp .grp")].find((g) => /Live background|پس‌زمینه‌ی زنده|پاشخانی/.test(g.textContent)); };
  const nrows = (g) => g.querySelectorAll(".field").length;

  let g = insp(); check("project tab has the 'Live background' group", !!g);
  const off = nrows(g); check("off: just the switch and the help text", off <= 2, "rows=" + off);
  g.querySelector("input[type=checkbox]").click(); await sleep(30); g = insp();
  check("switching it on stores P.live.on and asks for a video", S.P.live && S.P.live.on === true && /Choose the video first|اول ویدیو|سەرەتا/.test(g.textContent), JSON.stringify(S.P.live));
  check("…and nothing is drawn from a video yet (no asset)", NS.live.cfg(S.P).on === false);

  S.mutate((Q) => { Q.live.asset = 99; }); await sleep(30); g = insp();
  check("with a video: all controls appear (look, dim, fit, mirror, sound, volume, start, delay, match)", g.querySelectorAll("select").length >= 2 && g.querySelectorAll("input[type=range]").length >= 4 && g.querySelectorAll("input[type=checkbox]").length >= 3 && g.querySelectorAll("button").length >= 1, `selects=${g.querySelectorAll("select").length} ranges=${g.querySelectorAll("input[type=range]").length} checks=${g.querySelectorAll("input[type=checkbox]").length}`);
  check("the config is now active", NS.live.cfg(S.P).on === true);

  // drive the controls like a user would
  const sels = [...g.querySelectorAll("select")]; sels[0].value = "dark"; sels[0].dispatchEvent(new w.Event("change")); await sleep(20); check("look select → P.live.look", S.P.live.look === "dark", S.P.live.look);
  g = insp(); const rng = [...g.querySelectorAll("input[type=range]")]; rng[0].value = "0.6"; rng[0].dispatchEvent(new w.Event("input")); await sleep(20); check("dim slider → P.live.dim", Math.abs(S.P.live.dim - 0.6) < 1e-6, S.P.live.dim);
  g = insp(); const chk = [...g.querySelectorAll("input[type=checkbox]")]; const mirrorBox = chk[1]; mirrorBox.click(); await sleep(20); check("mirror switch → P.live.mirror", S.P.live.mirror === true);
  g = insp(); const soundBox = [...g.querySelectorAll("input[type=checkbox]")][2]; const rangesBefore = g.querySelectorAll("input[type=range]").length; soundBox.click(); await sleep(20); g = insp();
  check("sound off → P.live.sound=false and the volume slider disappears", S.P.live.sound === false && g.querySelectorAll("input[type=range]").length === rangesBefore - 1, `ranges ${rangesBefore} → ${g.querySelectorAll("input[type=range]").length}`);

  // what the stage does with it
  const total0 = S.C.total; Z.seek(5.0); await sleep(40);
  check("scrubbing: project time 5.0 s → the live video is at 5.0 s", Math.abs(ct - 5.0) < 0.06, "currentTime=" + ct);
  Z.seek(9.0); await sleep(40); check("scrubbing again moves it", Math.abs(ct - 9.0) < 0.06, "currentTime=" + ct);
  const sk = log.seeks.length, rf = NS.renderFrame; let drawn = 0; NS.renderFrame = (...a) => { drawn++; return rf(...a); }; S.mutate((Q) => { Q.scenes[0].data.title = "A changed title"; }); await sleep(600); NS.renderFrame = rf;
  check("thumbnails are drawn and stay passive (the preview frame is not dragged around)", drawn >= 2 && Math.abs(ct - 9.0) < 0.06, `renderFrame calls=${drawn} currentTime=${ct}`);
  Z.seek(2.0); await sleep(20); Z.play(); await until(() => V.mode === "play", 4000); await sleep(200);
  check("play: the live video plays natively", V.mode === "play" && fake.paused === false && log.plays >= 1);
  Z.pause(); await sleep(40); check("pause: it stops and snaps back to the exact frame", fake.paused === true && V.mode === "scrub");

  // match the project to the video
  const btn = [...insp().querySelectorAll("button")].pop(); btn.click(); await sleep(60);
  check("'Project length = video length' stretches the last scene", Math.abs(S.C.total - 30) < 0.2 && S.C.total > total0, `total ${total0.toFixed(1)} → ${S.C.total.toFixed(1)} (video 30 s)`);
  S.mutate((Q) => { Q.live.start = 2; }); [...insp().querySelectorAll("button")].pop().click(); await sleep(60);
  check("…respecting the start point (30 − 2 = 28 s)", Math.abs(S.C.total - 28) < 0.2, "total=" + S.C.total.toFixed(1));
  const toasts = []; const tk = NS.toast; NS.toast = (m, k) => { toasts.push([m, k]); return tk(m, k); }; S.mutate((Q) => { Q.live.start = 29; }); [...insp().querySelectorAll("button")].pop().click(); await sleep(60); NS.toast = tk;
  check("when the other scenes are already longer than the video, it says so (no silent success)", toasts.length === 1 && toasts[0][1] === "err" && /already longer|درازتر|طولانی‌ترند|درێژترن/.test(toasts[0][0]), JSON.stringify(toasts).slice(0, 110));

  // turning it off restores everything
  S.mutate((Q) => { Q.live.on = false; }); await sleep(30); Z.seek(3); await sleep(30); const m1 = log.seeks.length; Z.seek(4); await sleep(30);
  check("off again: the video is no longer driven", log.seeks.length === m1 && NS.live.cfg(S.P).on === false);

  await sleep(100); console.log(errors.length ? "\nPAGE ERRORS:\n" + [...new Set(errors)].join("\n") : "\nno page errors");
  console.log(failures ? "\nFAILED: " + failures : "\nALL CHECKS PASSED"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
