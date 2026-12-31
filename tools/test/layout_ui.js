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
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "layout ui", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, Z = NS.stage, V = NS.vid, doc = w.document; await until(() => S.P && doc.querySelectorAll("#list .sc").length);
  const L = []; let ct = 0; const fake = { paused: true, readyState: 4, videoWidth: 640, videoHeight: 360, duration: 60, playbackRate: 1, addEventListener: (e, f) => e === "seeked" && L.push(f), removeEventListener() {}, play() { fake.paused = false; return Promise.resolve(); }, pause() { fake.paused = true; } };
  Object.defineProperty(fake, "currentTime", { get: () => ct, set: (v) => { ct = v; L.forEach((f) => f()); } }); V.register(99, fake, { dur: 60 }); NS.addAsset({ id: 99, name: "me.mp4", kind: "video", mime: "video/mp4", dur: 60, url: "/asset/99/" });
  const grp = () => { NS.inspector.show("project"); return [...doc.querySelectorAll("#insp .grp")].find((g) => /Live background|پس‌زمینه‌ی زنده|پاشخانی/.test(g.textContent)); };
  const count = (g) => ({ sel: g.querySelectorAll("select").length, rng: g.querySelectorAll("input[type=range]").length, chk: g.querySelectorAll("input[type=checkbox]").length });
  const seg = () => [...grp().querySelectorAll(".seg button")];
  S.mutate((Q) => { Q.live = { on: true, asset: 99 }; }); await sleep(30);

  check("the layout switch has three buttons (full / corner / split), 'full' is on by default", seg().length === 3 && seg()[0].className.includes("on") && !seg()[1].className.includes("on"), seg().map((b) => b.textContent + (b.className ? "·" + b.className : "")).join(" | "));
  const full = count(grp()); check("full: look + dim are offered", full.sel === 2 && full.rng === 4, JSON.stringify(full));

  seg()[1].click(); await sleep(30);
  check("clicking 'corner' stores P.live.mode and the button turns on", S.P.live.mode === "corner" && seg()[1].className.includes("on") && !seg()[0].className.includes("on"));
  const cn = count(grp()); check("corner: position + shape + fit selects, size + focus sliders; the full-frame look/dim are hidden", cn.sel === 3 && cn.rng === 5, JSON.stringify(cn));
  let g = grp(); let sels = [...g.querySelectorAll("select")]; const shapeSel = sels.find((s) => [...s.options].some((o) => o.value === "round")); shapeSel.value = "round"; shapeSel.dispatchEvent(new w.Event("change")); await sleep(20);
  check("shape select → P.live.shape", S.P.live.shape === "round", S.P.live.shape);
  g = grp(); sels = [...g.querySelectorAll("select")]; const cornerSel = sels.find((s) => [...s.options].some((o) => o.value === "bl")); cornerSel.value = "bl"; cornerSel.dispatchEvent(new w.Event("change")); await sleep(20);
  check("position select → P.live.corner", S.P.live.corner === "bl", S.P.live.corner);
  g = grp(); let rng = [...g.querySelectorAll("input[type=range]")]; rng[0].value = "0.4"; rng[0].dispatchEvent(new w.Event("input")); await sleep(20); check("size slider → P.live.size", Math.abs(S.P.live.size - 0.4) < 1e-6, S.P.live.size);

  seg()[2].click(); await sleep(30);
  check("clicking 'split' → mode, and the split controls appear", S.P.live.mode === "split" && count(grp()).sel === 2 && count(grp()).rng === 5, JSON.stringify(count(grp())));
  g = grp(); sels = [...g.querySelectorAll("select")]; const sideSel = sels.find((s) => [...s.options].some((o) => o.value === "t")); sideSel.value = "t"; sideSel.dispatchEvent(new w.Event("change")); await sleep(20);
  check("side select → P.live.side", S.P.live.side === "t");
  g = grp(); rng = [...g.querySelectorAll("input[type=range]")]; rng[0].value = "0.45"; rng[0].dispatchEvent(new w.Event("input")); await sleep(20); check("ratio slider → P.live.ratio", Math.abs(S.P.live.ratio - 0.45) < 1e-6);

  // scrubbing in split mode still drives the video to the right moment
  S.mutate((Q) => { Q.live.side = "r"; }); const it0 = S.C.items[0]; Z.seek(it0.start + 2.0); await sleep(40);
  check("split mode: scrubbing still puts the video on project time (2.0 s)", Math.abs(ct - 2.0) < 0.06, "currentTime=" + ct);
  const cfg = NS.live.cfg(S.P), lay = NS.live.layout(cfg, "split", 640, 360, "en"); check("…and the scene is given only its part of the frame (right side → scene on the left)", lay.vp.x === 0 && lay.vp.w < 640 && lay.video.x > 0, JSON.stringify(lay.vp));

  // per-scene layout
  const sc2 = S.P.scenes[1].id; S.select(sc2, { seek: false }); NS.inspector.show("scene"); await sleep(40);
  const lvSel = [...doc.querySelectorAll("#insp select")].find((s) => [...s.options].some((o) => o.value === "off") && [...s.options].some((o) => o.value === "split"));
  check("scene tab: a 'video layout in this scene' select with inherit / full / corner / split / off", !!lvSel && [...lvSel.options].map((o) => o.value).join() === ",full,corner,split,off", lvSel && [...lvSel.options].map((o) => o.value).join());
  lvSel.value = "off"; lvSel.dispatchEvent(new w.Event("change")); await sleep(30);
  check("choosing 'off' stores scene.lv and the compiled scene keeps it", S.P.scenes[1].lv === "off" && S.C.items[1].s.lv === "off" && NS.live.modeOf(NS.live.cfg(S.P), S.C.items[1].s) === "off");
  const plan = NS.live.plan(NS.live.cfg(S.P), [S.C.items[1]], 0, 640, 360, "en"); check("…so that scene has no video in the plan", plan.under === 0 && plan.over.length === 0);
  const plan0 = NS.live.plan(NS.live.cfg(S.P), [S.C.items[0]], 0, 640, 360, "en"); check("…while the others follow the project's split", plan0.over.length === 1 && plan0.over[0].mode === "split");
  Z.seek(S.C.items[1].start + 1.5); await sleep(40); check("scrubbing inside an 'off' scene does not crash", true);

  // "full" look controls come back when some scene uses the full layout
  S.mutate((Q) => { Q.scenes[2].lv = "full"; }); S.mutate((Q) => { Q.live.mode = "corner"; }); await sleep(20);
  check("with the project in 'corner' but one scene set to 'full', look + dim are offered again", count(grp()).sel === 3 + 1 && count(grp()).rng === 6, JSON.stringify(count(grp())));
  S.mutate((Q) => { Q.live.on = false; }); await sleep(20); NS.inspector.show("scene"); await sleep(30);
  check("live off: the per-scene layout row disappears", ![...doc.querySelectorAll("#insp select")].some((s) => [...s.options].some((o) => o.value === "off") && [...s.options].some((o) => o.value === "split")));

  await sleep(100); console.log(errors.length ? "\nPAGE ERRORS:\n" + [...new Set(errors)].join("\n") : "\nno page errors");
  console.log(failures ? "\nFAILED: " + failures : "\nALL CHECKS PASSED"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
