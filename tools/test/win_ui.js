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
  const P = w.NS.fromTemplate("concept", "en"); P.scenes = P.scenes.slice(0, 2); P.lang = "fa";
  const r = await (await w.fetch("/api/projects/", { method: "POST", headers: { "content-type": "application/json", "X-CSRFToken": csrf(w) }, body: JSON.stringify({ title: "win ui", data: P }) })).json();
  dom = await open("/p/" + r.id + "/"); w = dom.window; const NS = w.NS, S = NS.store, doc = w.document; await until(() => S.P && doc.querySelectorAll("#list .sc").length);
  const LIB = NS.WIN_LIBRARY, veil = () => doc.querySelector(".veil"), tiles = () => [...doc.querySelectorAll(".veil .itgrid .tpl")], seg = () => [...doc.querySelectorAll(".veil .seg button")], tabs = () => [...doc.querySelectorAll(".veil .tabs button")];

  check("the Windows scene group exists with the five scenes", NS.SCENE_GROUPS.some(([g]) => g === "win") && Object.keys(NS.SCENES).filter((k) => NS.SCENES[k].grp === "win").sort().join() === "windialog,winanatomy,winkeys,winpath,winscreen".split(",").sort().join());
  check("the Windows library is reachable from the top bar and the add-scene menu", [...doc.querySelectorAll("button")].some((b) => /🪟/.test(b.textContent)) && typeof NS.dialogs.winLibrary === "function");

  // ---- the library dialog
  NS.dialogs.winLibrary(); await sleep(60);
  check("opens a dialog with a Windows 11 / Windows 10 switch (11 selected)", !!veil() && seg().length === 2 && seg()[0].className.includes("on") && /11/.test(seg()[0].textContent) && /10/.test(seg()[1].textContent));
  check("tabs: all + the 7 categories", tabs().length === 1 + NS.WIN_CATS.length, tabs().map((b) => b.textContent).join(" | "));
  const n11 = LIB.filter((p) => p.vers.includes("11")).length, n10 = LIB.filter((p) => p.vers.includes("10")).length;
  check(`Windows 11 lists all ${n11} lessons`, tiles().length === n11, "tiles=" + tiles().length);
  seg()[1].click(); await sleep(80);
  check(`switching to Windows 10 lists ${n10} (the 11-only shortcuts lesson disappears)`, tiles().length === n10 && n10 === n11 - 1 && !tiles().some((x) => /ویندوز ۱۱/.test(x.textContent) && /Snap/.test(x.textContent)), "tiles=" + tiles().length);
  const keysTab = tabs().find((b) => b.textContent === NS.i18n.pick ? false : /میان‌بر|Shortcuts|کورتەڕێ/.test(b.textContent)); keysTab.click(); await sleep(60);
  const nk = LIB.filter((p) => p.cat === "keys" && p.vers.includes("10")).length; check("a category tab filters the lessons", tiles().length === nk && nk >= 3, "tiles=" + tiles().length + " want " + nk);
  tabs()[0].click(); await sleep(40); const search = doc.querySelector(".veil input"); search.value = "wifi"; search.dispatchEvent(new w.Event("input")); await sleep(60);
  check("search narrows the list: \"wifi\" finds the lessons about Wi-Fi", tiles().length >= 2 && tiles().length < n10 / 2, "tiles=" + tiles().length);
  const ask = (txt) => { search.value = txt; search.dispatchEvent(new w.Event("input")); return sleep(60).then(() => tiles().length); };
  check("…whatever the spelling: Persian, upper case, spaces and hyphens, and the lesson id", (await ask("وای فای")) >= 2 && (await ask("WI-FI")) >= 2 && (await ask("task manager")) >= 1 && (await ask("uac")) >= 1 && (await ask("SFC")) >= 1 && (await ask("Task-Manager")) === (await ask("taskmanager")));
  await ask("wifi");
  search.value = "zzzzqqq"; search.dispatchEvent(new w.Event("input")); await sleep(60); check("no match → a friendly message, no tiles", tiles().length === 0 && /./.test(doc.querySelector(".veil .itgrid").textContent));
  search.value = ""; search.dispatchEvent(new w.Event("input")); await sleep(60);

  // ---- inserting a lesson
  const before = S.P.scenes.length, firstId = S.P.scenes[0].id; S.select(firstId, { seek: false });
  const want = LIB.find((p) => p.id === "windows-update"); const tile = tiles().find((x) => x.textContent.includes(want.n.fa)); check("the Windows Update lesson is listed in Persian", !!tile); tile.click(); await sleep(120);
  const added = S.P.scenes.slice(1, 1 + NS.winScenes("windows-update", "fa", "10").length);
  check("clicking a tile inserts its scenes right after the current scene and closes the dialog", S.P.scenes.length > before && added.length >= 3 && !veil() && added[0].type === "winscreen", `+${S.P.scenes.length - before} scenes, types ${added.map((s) => s.type).join(",")}`);
  check("they are built for Windows 10 (the version chosen in the dialog) and narrated in the project language (fa)", added.every((s) => s.type !== "winscreen" && s.type !== "winpath" ? true : s.data.ver === "10") && /[\u0600-\u06FF]/.test(added[0].narr) && added.some((s) => /Update & Security/.test(JSON.stringify(s.data))), added[0].narr.slice(0, 40));
  NS.dialogs.winLibrary(); await sleep(60); check("the chosen Windows version is remembered next time", seg()[1].className.includes("on")); doc.querySelectorAll(".veil").forEach((v) => v.remove());

  // ---- editing an inserted Windows scene in the inspector
  const ws = added[0]; S.select(ws.id, { seek: false }); NS.inspector.show("scene"); await sleep(60);
  const insp = doc.querySelector("#insp"), sels = [...insp.querySelectorAll("select")], area = [...insp.querySelectorAll("textarea")].find((x) => /@/.test(x.value));
  check("the inspector offers version, screen, page and mode selects and the step script", sels.length >= 4 && !!area, `selects=${sels.length}`);
  const screenSel = sels.find((s) => [...s.options].some((o) => o.value === "taskmgr")); screenSel.value = "taskmgr"; screenSel.dispatchEvent(new w.Event("change")); await sleep(30);
  check("changing the starting screen updates the scene", S.P.scenes.find((s) => s.id === ws.id).data.screen === "taskmgr");
  area.value = "click @start | Hello\nscreen start\nhighlight @pinned | Apps"; area.dispatchEvent(new w.Event("input")); await sleep(40);
  check("editing the script updates the scene and its length", S.P.scenes.find((s) => s.id === ws.id).data.steps.includes("highlight @pinned") && NS.SCENES.winscreen.dur(S.P.scenes.find((s) => s.id === ws.id).data) > 3);
  const verSel = sels.find((s) => [...s.options].map((o) => o.value).join() === "11,10"); verSel.value = "11"; verSel.dispatchEvent(new w.Event("change")); await sleep(30); check("the Windows version select works", S.P.scenes.find((s) => s.id === ws.id).data.ver === "11");

  // ---- play through the lesson: every scene renders at several moments without page errors
  const Z = NS.stage; for (const sc of added) { const it = S.C.items.find((i) => i.s.id === sc.id); if (!it) continue; for (const f of [0.1, 0.5, 0.9]) { Z.seek(it.start + it.dur * f); await sleep(15); } }
  check("scrubbing through all inserted scenes causes no page errors", errors.length === 0, errors.length ? errors[0].slice(0, 160) : "");
  await sleep(100); console.log(errors.length ? "\nPAGE ERRORS:\n" + [...new Set(errors)].join("\n") : "\nno page errors");
  console.log(failures ? "\nFAILED: " + failures : "\nALL CHECKS PASSED"); process.exit(failures || errors.length ? 1 : 0);
})().catch((e) => { console.error("FATAL", e); console.log(errors.join("\n")); process.exit(2); });
