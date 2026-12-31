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
  const P = w.NS.fromTemplate("concept", "en"); P.scenes = P.scenes.slice(0, 2);
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "elec ui", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, doc = w.document; await until(() => S.P && doc.querySelectorAll("#list .sc").length);
  const dlg = () => [...doc.querySelectorAll(".dialog, .modal, [role=dialog]")].pop() || doc.body;
  check("toolbar has the electronics library button", [...doc.querySelectorAll("button")].some((b) => /Electronics library|کتابخانه‌ی الکترونیک|کتێبخانەی ئەلکترۆنیک/.test(b.textContent)));
  check("all electronics scenes are registered", ["component", "resistorcode", "circuit", "ohm", "scope", "gates", "meter", "pinout", "breadboard", "symbols", "prefixes"].every((t) => NS.SCENES[t]));
  const before = S.P.scenes.length; NS.dialogs.elecLibrary(); await sleep(200);
  const d = dlg(), tabs = () => [...d.querySelectorAll(".tabs button")], cards = () => [...d.querySelectorAll(".tpl")];
  const n = NS.ELEC_LIBRARY.length; check("category tabs shown", tabs().length >= 2, String(tabs().length)); check("a card per lesson", cards().length === n, cards().length + " vs " + n);
  const basics = NS.ELEC_LIBRARY.filter((p) => p.cat === "basics").length, bt = tabs().find((b) => /مبانی|بنەماکانی|basics/i.test(b.textContent)); if (bt) { bt.click(); await sleep(40); check("basics category lists its lessons", cards().length === basics, cards().length + " vs " + basics); }
  const search = d.querySelector("input"); if (search) { search.value = "ohm"; search.dispatchEvent(new w.Event("input")); await sleep(60); check("search finds Ohm's law", cards().length >= 1 && cards().length < n, String(cards().length)); }
  cards()[0].click(); await sleep(120); const added = S.P.scenes.length - before; check("clicking a lesson inserts scenes", added >= 3, "added " + added); check("inserted scenes have narration", S.P.scenes.slice(-added).every((s) => s.narr && s.narr.length > 5));
  check("project still valid", JSON.stringify(S.P).length > 1000);
  log(errors.length ? "\nJS errors:\n" + errors.slice(0, 8).join("\n") : "\nno JS errors"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.log("TEST CRASH", e.message); process.exit(1); });
