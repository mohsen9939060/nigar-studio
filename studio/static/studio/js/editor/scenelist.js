/* Nigar Studio — scene list (left) with live thumbnails, drag-reorder, add menu */
(function () {
  "use strict";
  const NS = window.NS, S = NS.store, h = NS.h, t = NS.t, Z = NS.stage;
  const L = (NS.scenelist = {}); let host, list, dragId = null, cache = new Map(), queued = false;
  const pickN = (n) => NS.pick(n, NS.i18n.lang);
  const key = (s) => JSON.stringify([s.type, s.data, s.anim, s.bg, s.hidden]) + JSON.stringify([S.P.theme, S.P.lang, S.P.format.w, S.P.format.h, S.P.numerals]);
  function paint(cv, s) {
    const it = S.item(s.id); const ar = S.P.format.w / S.P.format.h; cv.style.setProperty("--ar", ar);
    if (!it) { const x = cv.getContext("2d"); cv.width = 240; cv.height = Math.round(240 / ar); x.fillStyle = "#8884"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = "#fff8"; x.font = "bold 22px sans-serif"; x.textAlign = "center"; x.fillText("🚫 " + t("hidden"), cv.width / 2, cv.height / 2); return; }
    const k = key(s), c = cache.get(s.id); const W = 240, H = Math.round(W / ar); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    if (c && c.k === k) { cv.getContext("2d").drawImage(c.cv, 0, 0); return; }
    const x = cv.getContext("2d"); NS.vid.passive(() => NS.renderFrame(x, { ...S.C, items: [Object.assign({}, it, { i: 0, start: 0, end: it.dur, tx: { type: "cut", dur: 0 } })], total: it.dur, P: Object.assign({}, S.P, { fade: { in: 0, out: 0 }, captions: { burn: false }, brand: { show: false } }) }, Math.max(0.1, it.dur * 0.82), { W, H, captions: false }));
    const cc = document.createElement("canvas"); cc.width = W; cc.height = H; cc.getContext("2d").drawImage(cv, 0, 0); cache.set(s.id, { k, cv: cc });
  }
  function make(s, i) {
    const it = S.item(s.id), cv = h("canvas"), def = NS.SCENES[s.type];
    const el = h("div", { class: "sc" + (S.sel === s.id ? " sel" : "") + (s.hidden ? " hid" : ""), draggable: true, "data-id": s.id, "data-type": s.type + " " + pickN(def.n).toLowerCase(), tabindex: 0, onclick: () => { S.select(s.id, { force: true }); }, oncontextmenu: (e) => { e.preventDefault(); menu(s, { x: e.clientX, y: e.clientY }); },
      ondragstart: (e) => { dragId = s.id; el.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", s.id); }, ondragend: () => { dragId = null; el.classList.remove("drag"); list.querySelectorAll(".over-t,.over-b").forEach((x) => x.classList.remove("over-t", "over-b")); },
      ondragover: (e) => { if (!dragId) return; e.preventDefault(); const r = el.getBoundingClientRect(), top = e.clientY < r.top + r.height / 2; list.querySelectorAll(".over-t,.over-b").forEach((x) => x.classList.remove("over-t", "over-b")); el.classList.add(top ? "over-t" : "over-b"); },
      ondrop: (e) => { e.preventDefault(); if (!dragId || dragId === s.id) return; const r = el.getBoundingClientRect(), top = e.clientY < r.top + r.height / 2; let to = S.idx(s.id) + (top ? 0 : 1); const from = S.idx(dragId); if (from < to) to--; S.moveScene(dragId, to); } },
      cv, h("span", { class: "no" }, NS.digits(i + 1, NS.i18n.lang)), h("div", { class: "flags" }, s.audio && s.audio.asset ? "🎙" : "", s.hidden ? "🚫" : ""), h("div", { class: "meta" }, h("span", { class: "lb" }, NS.sceneLabel(s) || pickN(def.n)), h("span", { class: "ltr tnum" }, it ? NS.fmtTime(it.dur) : "")));
    paint(cv, s); return el;
  }
  function menu(s, anchor) { const i = S.idx(s.id), n = S.P.scenes.length; NS.menu(anchor, [{ label: t("duplicate"), icon: "copy", onclick: () => S.dupScene(s.id) }, { label: t("hide") + " / " + t("show"), icon: "eyeoff", onclick: () => S.mutate((P) => { const x = P.scenes.find((q) => q.id === s.id); x.hidden = !x.hidden; }) }, { label: t("move_up"), icon: "up", disabled: i === 0, onclick: () => S.moveScene(s.id, i - 1) }, { label: t("move_down"), icon: "down", disabled: i === n - 1, onclick: () => S.moveScene(s.id, i + 1) }, { label: t("add_scene_after"), icon: "plus", onclick: () => L.addMenu(anchor.getBoundingClientRect ? anchor : { x: anchor.x, y: anchor.y }, i + 1) }, "sep", { label: t("delete"), icon: "trash", danger: true, onclick: () => S.delScene(s.id) }]); }
  L.addMenu = (anchor, at) => NS.inspector.typeMenu(anchor, (type) => { const sc = S.addScene(type, at); NS.inspector.show("scene"); Z.focusScene(sc.id); }, [{ label: "📚  " + t("it_library") + "…", onclick: () => NS.dialogs.itLibrary() }, { label: "🪟  " + t("win_library") + "…", onclick: () => NS.dialogs.winLibrary() }, { label: "🎬  " + t("promo_library") + "…", onclick: () => NS.dialogs.promoLibrary() }, { label: "⚡  " + t("elec_library") + "…", onclick: () => NS.dialogs.elecLibrary() }]);
  L.render = () => { if (!list) return; const st = list.scrollTop; list.replaceChildren(...S.P.scenes.map(make)); list.scrollTop = st; const cur = list.querySelector(".sc.sel"); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" }); const n = S.P.scenes.length; NS.$(".cnt", host).textContent = NS.digits(n, NS.i18n.lang); };
  const lazy = NS.debounce(() => L.render(), 220);
  L.init = (el) => {
    host = el; list = h("div", { class: "list-b" }); const filterBox = h("input", { class: "input", ph: "filter_scenes", style: { margin: "8px 10px 0" }, oninput: (e) => { const q = e.target.value.trim().toLowerCase(); list.querySelectorAll(".sc").forEach((el) => { const txt = (((el.querySelector(".lb") || {}).textContent || "") + " " + (el.dataset.type || "")).toLowerCase(); el.style.display = !q || txt.includes(q) ? "" : "none"; }); } });
    host.append(h("div", { class: "list-h" }, h("b", { i18n: "scenes" }), h("span", { class: "chip cnt" }), h("span", { class: "sp" }), h("button", { class: "btn btn-primary btn-sm", onclick: (e) => L.addMenu(e.currentTarget) }, NS.icon("plus", 14), t("add"))), filterBox, list);
    S.on("sel", () => { list.querySelectorAll(".sc").forEach((x) => x.classList.toggle("sel", x.dataset.id === S.sel)); const c = list.querySelector(".sc.sel"); if (c && c.scrollIntoView) c.scrollIntoView({ block: "nearest" }); });
    S.on("change", (o) => { if (o && o.key && o.field) lazy(); else L.render(); }); S.on("redraw", lazy); NS.i18n.onChange(() => { cache.clear(); L.render(); }); L.render();
    list.addEventListener("keydown", (e) => { if ((e.key === "Delete" || e.key === "Backspace") && e.target.classList.contains("sc")) { S.delScene(e.target.dataset.id); } });
  };
})();
