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
  // ---- a project whose first 4 scenes have narration (English: voices exist for "en")
  let dom = await open("/"); let w = dom.window; await until(() => w.NS.TEMPLATES);
  const P = w.NS.fromTemplate("concept", "en"); P.scenes.forEach((s, i) => { s.narr = i < 4 ? "Narration number " + (i + 1) + "." : ""; });
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "tts test", data: P }) })).json(); if (!r.id) throw new Error("create failed");
  const openEditor = async () => { const d = await open("/p/" + r.id + "/"); const NS = d.window.NS; await until(() => NS.store.P && d.window.document.querySelectorAll("#list .sc").length); return d; };

  // ---- scripted /api/tts/ and /api/ai/status/ (so no edge-tts / internet is needed)
  dom = await openEditor(); w = dom.window; let NS = w.NS, S = NS.store; const realApi = NS.api;
  const sim = { calls: [], delay: 0, flaky: new Set(), dead: new Set(), n: 0 };
  NS.api = async (url, o = {}) => {
    if (url === "/api/ai/status/") return { ai: false, tts: true, voices: { en: [{ id: "en-US-AriaNeural", name: "Aria" }], fa: [], ku: [] } };
    if (url === "/api/tts/") { const text = o.body.text; sim.calls.push(text); if (sim.delay) await sleep(sim.delay);
      if (sim.dead.has(text)) throw Object.assign(new Error("tts_failed"), { status: 502, code: "tts_failed" });
      if (sim.flaky.has(text)) { sim.flaky.delete(text); throw Object.assign(new Error("network"), { code: "network" }); }
      return { id: 9000 + ++sim.n, kind: "audio", name: "v.mp3", dur: 2.5, url: "/none" }; }
    return realApi(url, o);
  };
  await NS.loadTTS(); check("tts is ready for the project language", NS.ttsReady());
  const dlg = () => ({ veil: w.document.querySelector(".veil"), go: w.document.querySelector(".veil .dlg-f .btn-primary"), cancel: w.document.querySelector(".veil .dlg-f button"), box: w.document.querySelector(".veil input[type=checkbox]") });
  const run = async () => { sim.calls = []; NS.tts.open(); await sleep(30); const d = dlg(); d.go.click(); return d; };
  const closeAll = () => w.document.querySelectorAll(".veil").forEach((v) => v.remove());
  const voiced = () => S.P.scenes.filter((s) => s.audio && s.audio.tts).length;

  // 1) first run: all 4 voiced; one request fails once (network) and is retried
  sim.flaky.add("Narration number 2.");
  let d = await run(); await until(() => !w.document.querySelector(".veil"), 15000);
  check("run 1: 4 scenes voiced", voiced() === 4, "voiced=" + voiced());
  check("run 1: the flaky request was retried", sim.calls.filter((t) => t === "Narration number 2.").length === 2);
  S.doUndo(); check("run 1: ONE undo removes the whole batch", voiced() === 0, "voiced after undo=" + voiced()); S.doRedo(); check("redo restores it", voiced() === 4);

  // 2) nothing changed → nothing requested
  sim.calls = []; NS.tts.open(); await sleep(30); d = dlg(); d.go.click(); await sleep(150); check("run 2: no requests when nothing changed", sim.calls.length === 0, "calls=" + sim.calls.length); closeAll();

  // 3) edit one narration → only that scene is regenerated
  S.mutate((Q) => { Q.scenes[2].narr = "A brand new sentence."; });
  d = await run(); await until(() => !w.document.querySelector(".veil"), 15000);
  check("run 3: only the edited scene is requested", sim.calls.length === 1 && sim.calls[0] === "A brand new sentence.", JSON.stringify(sim.calls));

  // 4) a recorded (mic) voice is protected; unchecking the box regenerates it
  S.mutate((Q) => { Q.scenes[0].audio = { asset: 5, vol: 0.7, offset: 0, fit: true, dur: 3 }; });
  d = await run(); await sleep(150); check("run 4: recorded voice is NOT overwritten", sim.calls.length === 0 && !S.P.scenes[0].audio.tts); closeAll();
  sim.calls = []; NS.tts.open(); await sleep(30); d = dlg(); d.box.checked = false; d.go.click(); await until(() => !w.document.querySelector(".veil"), 15000);
  check("run 4b: with the box unticked all 4 are regenerated, volume kept", sim.calls.length === 4 && S.P.scenes[0].audio.tts && S.P.scenes[0].audio.vol === 0.7, "calls=" + sim.calls.length);

  // 5) one scene keeps failing: others succeed, dialog stays open, retry touches only the failed one
  S.mutate((Q) => { Q.scenes[1].narr = "Will fail."; Q.scenes[3].narr = "Will work."; });
  sim.dead.add("Will fail."); d = await run(); await until(() => !dlg().go || !dlg().go.disabled, 15000);
  check("run 5: dialog stays open after a failure", !!w.document.querySelector(".veil"));
  check("run 5: the healthy scene was still voiced", S.P.scenes[3].audio && S.P.scenes[3].audio.tts.endsWith("Will work."));
  sim.dead.clear(); sim.calls = []; dlg().go.click(); await until(() => !w.document.querySelector(".veil"), 15000);
  check("run 5b: retry requests only the failed scene", sim.calls.length === 1 && sim.calls[0] === "Will fail.", JSON.stringify(sim.calls));

  // 6) Cancel really stops the loop
  S.mutate((Q) => { Q.scenes.forEach((s, i) => { s.narr = "Slow " + i; }); }); const total = S.P.scenes.length; sim.delay = 250;
  d = await run(); await sleep(300); dlg().cancel.click(); await sleep(1500);
  check("run 6: Cancel stops further requests", total >= 6 && sim.calls.length < total, "calls=" + sim.calls.length + " of " + total); sim.delay = 0; closeAll();

  // ---- two tabs: stale save is detected, never silent
  const dom2 = await openEditor(), w2 = dom2.window, S2 = w2.NS.store;
  S.mutate((Q) => { Q.title = "from tab 1"; }); await S.save({ force: true });
  S2.mutate((Q) => { Q.title = "from tab 2"; });
  let pr = S2.save({ force: true }); await until(() => w2.document.querySelector(".veil"), 5000);
  check("conflict: dialog appears in the stale tab", !!w2.document.querySelector(".veil .btn-danger"));
  w2.document.querySelectorAll(".veil .dlg-f button")[0].click(); await pr;      // Cancel
  let back = await (await w.fetch("/api/projects/" + r.id + "/")).json();
  check("conflict: cancelling keeps the other tab's data on the server", back.data.title === "from tab 1" && S2.saveState === "err", back.data.title + " / " + S2.saveState);
  pr = S2.save({ force: true }); await until(() => w2.document.querySelector(".veil"), 5000); w2.document.querySelector(".veil .btn-danger").click(); await pr;
  back = await (await w.fetch("/api/projects/" + r.id + "/")).json();
  check("conflict: overwrite saves this tab's version", back.data.title === "from tab 2" && S2.saveState === "saved", back.data.title + " / " + S2.saveState);

  // ---- lost-edit race: an edit made while a save is in flight must stay "unsaved"
  const slow = S2.save; S2.mutate((Q) => { Q.title = "edit A"; }); const inflight = S2.save({ force: true }); S2.mutate((Q) => { Q.title = "edit B"; }); await inflight;
  check("race: edit during save is not marked saved", S2.saveState !== "saved", S2.saveState);
  await until(() => S2.saveState === "saved", 6000); back = await (await w.fetch("/api/projects/" + r.id + "/")).json();
  check("race: the latest edit reaches the server", back.data.title === "edit B", back.data.title);

  await sleep(200);
  console.log(errors.length ? "\nPAGE ERRORS (" + errors.length + "):\n" + [...new Set(errors)].join("\n") : "\nno page errors");
  console.log(failures ? "\nFAILED: " + failures : "\nALL CHECKS PASSED"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
