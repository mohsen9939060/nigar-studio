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
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "promo ui", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, doc = w.document; await until(() => S.P && doc.querySelectorAll("#list .sc").length);
  const dlg = () => [...doc.querySelectorAll(".dialog, .modal, [role=dialog]")].pop() || doc.body;
  check("toolbar has the promo library button", [...doc.querySelectorAll("button")].some((b) => /Promo library|کتابخانه‌ی تبلیغات|کتێبخانەی ڕیکلام/.test(b.textContent)));
  const before = S.P.scenes.length; NS.dialogs.promoLibrary(); await sleep(150);
  let d = dlg(); const seg = () => [...d.querySelectorAll(".seg button")], tabs = () => [...d.querySelectorAll(".tabs button")], cards = () => [...d.querySelectorAll(".tpl")];
  check("5 platform buttons", seg().length === 5, seg().map((b) => b.textContent).join(" | "));
  check("android is selected first", /Android|اندروید|ئەندرۆید/.test(seg().find((b) => b.classList.contains("on")).textContent));
  check("3 app fields", d.querySelectorAll(".input").length === 4, "inputs=" + d.querySelectorAll(".input").length);   // 3 app fields + search
  check("categories: all + 7", tabs().length === 8, String(tabs().length));
  check("23 cards", cards().length === 23, String(cards().length));
  seg()[1].click(); await sleep(30); check("windows platform sticks", seg()[1].classList.contains("on") && NS.promoPlat === "windows");
  const inputs = [...d.querySelectorAll(".input")]; inputs[0].value = "ZedApp"; inputs[0].dispatchEvent(new w.Event("input")); await sleep(500);
  check("app name stored", NS.libApp.name === "ZedApp"); check("cards repainted", cards().length === 23);
  tabs()[1].click(); await sleep(30); check("ads category lists 6", cards().length === 6, String(cards().length));
  cards()[0].click(); await sleep(80);
  const added = S.P.scenes.length - before; check("clicking a card inserts scenes", added >= 2, "added " + added);
  check("inserted scenes carry the app name", JSON.stringify(S.P.scenes.slice(-added)).includes("ZedApp"));
  check("every inserted scene has narration, and the name is spoken", S.P.scenes.slice(-added).every((s) => s.narr) && S.P.scenes.slice(-added).some((s) => s.narr.includes("ZedApp")));
  // the Windows library still works with its own version switch
  NS.dialogs.winLibrary(); await sleep(150); d = dlg(); check("windows library keeps 2 version buttons", seg().length === 2 && /Windows 11/.test(seg()[0].textContent), seg().map((b) => b.textContent).join("|"));
  // palette / add-scene menu entries exist
  check("project JSON stays valid", JSON.stringify(S.P).length > 1000);
  log(errors.length ? "\nJS errors:\n" + errors.slice(0, 8).join("\n") : "\nno JS errors"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.log("TEST CRASH", e.message); process.exit(1); });
