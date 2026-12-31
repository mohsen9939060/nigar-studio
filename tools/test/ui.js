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
(async () => {
  // ---------- home
  let dom = await open("/"); let w = dom.window, NS = w.NS; await until(() => NS.TEMPLATES && w.document.querySelectorAll("#tpls .tpl").length);
  log("home: templates rendered", w.document.querySelectorAll("#tpls .tpl").length);
  for (const tab of ["tpl", "text", "ai", "blank"]) { const d = NS.newProject({ tab }); log("newProject tab", tab, "ok", !!d.el); d.close(); }
  // create a project through the real dialog code path
  const P = NS.fromTemplate("concept", "fa"); const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": decodeURIComponent((w.document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || "") }, body: JSON.stringify({ title: P.title, data: P }) })).json(); if (!r.id) throw new Error("create failed " + JSON.stringify(r)); log("created project", r.id);
  await sleep(200);
  // ---------- editor
  dom = await open("/p/" + r.id + "/"); w = dom.window; NS = w.NS; const S = NS.store;
  await until(() => S.P && w.document.querySelectorAll("#list .sc").length); log("editor: scenes in list", w.document.querySelectorAll("#list .sc").length, "| inspector tabs", w.document.querySelectorAll("#insp .insp-tabs button").length);
  const types = Object.keys(NS.SCENES); let n = 0;
  for (const type of types) { const sc = S.addScene(type); NS.inspector.tab = "scene"; NS.inspector.render(); NS.stage.draw(); const fields = w.document.querySelectorAll("#insp .insp-b .field").length; if (!fields && type !== "canvas") errors.push("no fields rendered for " + type); n++; }
  log("added + inspected all", n, "scene types; total scenes", S.P.scenes.length);
  // edit a text field via real input event
  S.select(S.P.scenes.find((s) => s.type === "bullets").id, { force: true }); NS.inspector.render(); const inp = w.document.querySelector("#insp .insp-b input.input"); inp.value = "Edited!"; inp.dispatchEvent(new w.Event("input", { bubbles: true })); await sleep(30);
  log("edit applied:", JSON.stringify(S.cur().data).includes("Edited!") || JSON.stringify(S.cur().data).slice(0, 80));
  // convert type, undo, redo
  const before = S.P.scenes.length; NS.inspector.convert(S.sel, "steps"); S.doUndo(); S.doRedo(); S.doUndo(); log("convert/undo/redo ok; type now", S.cur().type);
  // canvas scene elements
  const cvs = S.P.scenes.find((s) => s.type === "canvas"); S.select(cvs.id, { force: true }); NS.inspector.render(); w.document.querySelectorAll("#insp .btn").forEach((b) => { if (/T\s|▢|😀|→/.test(b.textContent) && b.closest(".row.wrap")) b.click(); }); NS.stage.draw(); log("canvas elements:", S.cur().data.els.length, "overlay boxes:", w.document.querySelectorAll(".cv-el").length);
  for (const tab of ["look", "audio", "project", "scene"]) { NS.inspector.tab = tab; NS.inspector.render(); }
  log("inspector tabs render ok");
  // dialogs
  const D = NS.dialogs; for (const f of ["exportDlg", "outline", "ai", "versions", "shortcuts", "palette", "media", "autoTiming", "itLibrary"]) { try { const pr = D[f](); if (f !== "autoTiming") await pr; await sleep(60); w.document.querySelectorAll(".veil").forEach((v) => v.remove()); log("dialog", f, "ok"); } catch (e) { errors.push("dialog " + f + ": " + e.message); } }
  // IT library: every preset inserts and renders
  { let n0 = S.P.scenes.length; for (const p of NS.IT_LIBRARY) { const sc = NS.itScenes(p.id, S.P.lang); S.mutate((P) => P.scenes.push(...sc)); NS.stage.draw(); } log("IT library presets inserted:", NS.IT_LIBRARY.length, "→ +", S.P.scenes.length - n0, "scenes"); }
  // present mode
  NS.present.open({ fullscreen: false }); await sleep(120); w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "n", bubbles: true })); w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await sleep(60); log("present open/keys/close ok; overlay left:", !!w.document.querySelector(".full"));
  // outline round trip through UI engine
  const txt = NS.outline.stringify(S.P); log("outline text chars", txt.length, "reparsed scenes", NS.outline.parse(txt).length);
  // language + theme switch
  NS.i18n.setLang("en"); NS.i18n.setLang("ku"); NS.i18n.setTheme("dark"); NS.inspector.render(); log("lang/theme switch ok");
  // autosave reaches server
  S.mutate((P) => { P.title = "UI test"; }); await S.save({ force: true }); const back = await (await w.fetch("/api/projects/" + r.id + "/")).json(); log("saved to server:", back.title, "| scenes:", back.scenes);
  await sleep(300);
  log(errors.length ? "\nERRORS (" + errors.length + "):\n" + [...new Set(errors)].join("\n") : "\nNO ERRORS");
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
