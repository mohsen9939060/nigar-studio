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
  const P = w.NS.fromTemplate("concept", "en"); P.scenes = [P.scenes[0], w.NS.normScene({ type: "demo", data: Object.assign(w.NS.SCENES.demo.def(), { steps: "click 9,6 | start" }) })];
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "demo pick", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, Z = NS.stage; await until(() => S.P && w.document.querySelectorAll("#list .sc").length);
  const demo = S.C.items.find((i) => i.s.type === "demo"), other = S.C.items.find((i) => i.s.type !== "demo");
  const cv = Z.cv; cv.getBoundingClientRect = () => ({ left: 100, top: 50, width: 640, height: 360, right: 740, bottom: 410 });
  const steps = () => S.P.scenes.find((s) => s.type === "demo").data.steps;
  const ev = (type, x, y, o = {}) => new w.MouseEvent(type, Object.assign({ bubbles: true, clientX: x, clientY: y, button: 0 }, o));
  // client coordinates that land on content point (px%, py%) once the camera zoom is applied
  const clientFor = (px, py) => { const g = NS.demo.geom, k = g.W / 640, X = g.x + (px / 100) * g.w, Y = g.y + (py / 100) * g.h, sx = g.ax + g.z * (X - g.ax), sy = g.ay + g.z * (Y - g.ay); return [100 + sx / k, 50 + sy / k]; };

  Z.seek(demo.start + 3.0); await sleep(30);
  check("the demo scene records its geometry when drawn", !!NS.demo.geom && NS.demo.geom.w > 0, JSON.stringify(NS.demo.geom && { z: +NS.demo.geom.z.toFixed(2), W: NS.demo.geom.W }));
  check("the camera is zoomed at this moment (so the inverse mapping is really exercised)", NS.demo.geom.z > 1.05, "z=" + NS.demo.geom.z.toFixed(2));
  let [x, y] = clientFor(40, 30); const before = steps();
  cv.dispatchEvent(ev("pointerdown", x, y)); w.dispatchEvent(ev("pointerup", x, y)); await sleep(20);
  check("a click WITHOUT Alt does nothing", steps() === before);
  cv.dispatchEvent(ev("pointerdown", x, y, { altKey: true })); w.dispatchEvent(ev("pointerup", x, y, { altKey: true })); await sleep(30);
  const m = /\nclick ([\d.]+),([\d.]+)$/.exec(steps());
  check("Alt+click appends `click x,y` at the right spot, zoom undone", !!m && Math.abs(+m[1] - 40) <= 0.2 && Math.abs(+m[2] - 30) <= 0.2, m ? m[0].trim() : steps());
  const [x1, y1] = clientFor(20, 20), [x2, y2] = clientFor(60, 50); cv.dispatchEvent(ev("pointerdown", x1, y1, { altKey: true })); w.dispatchEvent(ev("pointerup", x2, y2, { altKey: true })); await sleep(30);
  const h = /\nhighlight ([\d.]+),([\d.]+) ([\d.]+),([\d.]+)$/.exec(steps());
  check("Alt+drag appends a `highlight` box", !!h && Math.abs(+h[1] - 20) <= 0.2 && Math.abs(+h[2] - 20) <= 0.2 && Math.abs(+h[3] - 60) <= 0.2 && Math.abs(+h[4] - 50) <= 0.2, h ? h[0].trim() : "");
  check("the picked steps are valid for the parser", NS.demo.parse(steps()).map((s) => s.k).join() === "click,click,highlight", NS.demo.parse(steps()).map((s) => s.k).join());
  const nBefore = NS.demo.parse(steps()).length; S.doUndo(); check("a pick is undoable (Ctrl+Z removes it)", NS.demo.parse(steps()).length < nBefore, nBefore + " → " + NS.demo.parse(steps()).length);
  Z.seek(other.start + 0.5); await sleep(30); const n0 = steps(); cv.dispatchEvent(ev("pointerdown", 300, 200, { altKey: true })); w.dispatchEvent(ev("pointerup", 300, 200, { altKey: true })); await sleep(20);
  check("on a non-demo scene Alt+click does nothing", steps() === n0);
  await sleep(100); console.log(errors.length ? "\nPAGE ERRORS:\n" + [...new Set(errors)].join("\n") : "\nno page errors");
  console.log(failures ? "\nFAILED: " + failures : "\nALL CHECKS PASSED"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
