/* Nigar Studio — shared UI runtime (works on every page) */
(function () {
  "use strict";
  const NS = (window.NS = window.NS || {});

  // ---- language & theme ----------------------------------------------------------------------------------------------------------
  const LANGS = { fa: { dir: "rtl", html: "fa", name: "فارسی" }, ku: { dir: "rtl", html: "ckb", name: "کوردی" }, en: { dir: "ltr", html: "en", name: "English" } };
  const THEMES = ["light", "sand", "sage", "dark", "dusk", "auto"];
  const cookie = (k, v) => { document.cookie = `${k}=${v};path=/;max-age=31536000;samesite=lax`; };
  const getCookie = (k) => (document.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)")) || [])[1];
  const I = (NS.i18n = {
    LANGS, lang: LANGS[getCookie("ns_lang")] ? getCookie("ns_lang") : "fa", theme: THEMES.includes(getCookie("ns_theme")) ? getCookie("ns_theme") : "auto", dict: NS.DICT || {}, subs: [],
    t(key, vars) { const e = (NS.DICT || {})[key]; let s = e ? e[I.lang] || e.en || e.fa : key; if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]); return s; },
    apply(root = document) {
      root.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = I.t(el.dataset.i18n)));
      root.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = I.t(el.dataset.i18nHtml)));
      root.querySelectorAll("[data-i18n-ph]").forEach((el) => el.setAttribute("placeholder", I.t(el.dataset.i18nPh)));
      root.querySelectorAll("[data-i18n-label]").forEach((el) => el.setAttribute("aria-label", I.t(el.dataset.i18nLabel)));
      root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.setAttribute("title", I.t(el.dataset.i18nTitle)); el.setAttribute("aria-label", I.t(el.dataset.i18nTitle)); });
    },
    setLang(l, silent) {
      if (!LANGS[l]) return; I.lang = l; cookie("ns_lang", l); const h = document.documentElement; h.lang = LANGS[l].html; h.dir = LANGS[l].dir; I.apply(); document.title = I.t("app_name") + (NS.pageTitle ? " — " + NS.pageTitle() : "");
      if (!silent) I.subs.forEach((f) => f(l));
    },
    setTheme(m) { I.theme = m; cookie("ns_theme", m); const auto = m === "auto" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; document.documentElement.dataset.theme = m === "auto" ? auto : m; I.subs.forEach((f) => f(I.lang)); },
    onChange(f) { I.subs.push(f); },
  });
  NS.t = I.t; NS.dir = () => LANGS[I.lang].dir;
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => I.theme === "auto" && I.setTheme("auto"));

  // ---- DOM helper ------------------------------------------------------------------------------------------------------------------
  const h = (NS.h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag); attrs = attrs || {};
    for (const k in attrs) {
      const v = attrs[k]; if (v === undefined || v === null || v === false) continue;
      if (k === "class") el.className = v; else if (k === "style" && typeof v === "object") Object.assign(el.style, v); else if (k === "html") el.innerHTML = v; else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v); else if (k === "i18n") { el.dataset.i18n = v; el.textContent = I.t(v); } else if (k === "ph") { el.dataset.i18nPh = v; el.placeholder = I.t(v); } else if (k === "tip") { el.dataset.i18nTitle = v; el.title = I.t(v); el.setAttribute("aria-label", I.t(v)); }
      else if (v === true) el.setAttribute(k, ""); else el.setAttribute(k, v);
    }
    for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  });
  NS.$ = (s, r = document) => r.querySelector(s); NS.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  NS.debounce = (f, ms) => { let t; const d = (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; d.flush = (...a) => { clearTimeout(t); f(...a); }; d.cancel = () => clearTimeout(t); return d; };
  NS.fmtBytes = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  NS.fmtDate = (iso) => { try { return new Date(iso).toLocaleString(I.lang === "en" ? "en-GB" : I.lang === "fa" ? "fa-IR" : "ckb-IQ", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return iso; } };
  NS.ago = (iso) => { const s = (Date.now() - new Date(iso)) / 1000; if (s < 60) return I.t("just_now"); const m = s / 60; if (m < 60) return I.t("min_ago", { n: NS.digits(Math.floor(m), I.lang) }); const hh = m / 60; if (hh < 24) return I.t("hr_ago", { n: NS.digits(Math.floor(hh), I.lang) }); return NS.fmtDate(iso).split(/[,،]/)[0]; };
  NS.digits = NS.digits || ((s, l) => String(s));
  NS.icon = (name, size = 18) => { const P = { play: "M8 5v14l11-7z", pause: "M6 5h4v14H6zm8 0h4v14h-4z", plus: "M12 5v14M5 12h14", trash: "M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3", copy: "M9 9h11v11H9zM5 15H4V4h11v1", undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3", redo: "M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3", more: "M5 12h.01M12 12h.01M19 12h.01", x: "M6 6l12 12M18 6 6 18", down: "m6 9 6 6 6-6", up: "m6 15 6-6 6 6", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", music: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", download: "M12 3v12m0 0 5-5m-5 5-5-5M4 21h16", upload: "M12 15V3m0 0L7 8m5-5 5 5M4 21h16", present: "M3 4h18v12H3zM8 21l4-5 4 5", wand: "m15 4 5 5L8 21l-5-5zM14 5l5 5", star: "m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.7l6.2-.9z", grid: "M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z", menu: "M4 6h16M4 12h16M4 18h16", settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 12h2m12 0h2M12 4v2m0 12v2", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19", moon: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5", image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8 9.5h.01", eyeoff: "M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 4-.9", clock: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", film: "M4 4h16v16H4zM8 4v16M16 4v16M4 9h4m8 0h4M4 15h4m8 0h4", link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1", lock: "M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3", check: "m5 12 5 5 9-10", drag: "M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01", fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", text: "M5 6V4h14v2M12 4v16M9 20h6", search: "m21 21-5-5m2-6a8 8 0 1 1-16 0 8 8 0 0 1 16 0z", save: "M5 3h11l4 4v14H5zM8 3v6h7V3M8 21v-7h8v7", rec: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" }[name] || "";
    return h("span", { html: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P}"/></svg>`, style: { display: "inline-flex" } });
  };

  // ---- toast ---------------------------------------------------------------------------------------------------------------------------
  let toasts;
  NS.toast = (msg, kind = "", ms = 3200) => { if (!toasts) { toasts = h("div", { class: "toasts", role: "status", "aria-live": "polite" }); document.body.append(toasts); } const el = h("div", { class: "toast " + kind }, msg); toasts.append(el); setTimeout(() => { el.style.transition = "opacity .3s"; el.style.opacity = 0; setTimeout(() => el.remove(), 320); }, ms); return el; };

  // ---- dialog --------------------------------------------------------------------------------------------------------------------------
  /** NS.dialog({title, body(node|fn), buttons:[{label, kind, onclick(close), keep}], width, onclose}) → {close, el, body} */
  let dlgSeq = 0;
  const FOCUSABLE = "a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]):not([hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex='-1'])";
  NS.dialog = (o) => {
    const tid = "dlg-t" + ++dlgSeq;
    const prev = document.activeElement, body = h("div", { class: "dlg-b" }), foot = o.buttons && o.buttons.length ? h("div", { class: "dlg-f" }) : null;
    const veil = h("div", { class: "veil", onmousedown: (e) => { if (e.target === veil && !o.modal) close(); } }), dlg = h("div", { class: "dlg " + (o.class || ""), role: "dialog", "aria-modal": "true", tabindex: "-1", "aria-labelledby": o.title !== false && tid, style: { "--w": (o.width || 640) + "px" } },
      o.title !== false ? h("div", { class: "dlg-h" }, o.icon ? NS.icon(o.icon, 22) : null, h("h3", { id: tid }, o.title || ""), h("button", { class: "btn btn-ghost btn-icon btn-sm", tip: "close", onclick: () => close() }, NS.icon("x"))) : null, body, foot);
    veil.append(dlg); document.body.append(veil);
    function close(v) { document.removeEventListener("keydown", key, true); veil.remove(); if (prev && prev.focus) try { prev.focus(); } catch (e) {} if (o.onclose) o.onclose(v); }
    function key(e) {
      if ([...document.querySelectorAll(".veil")].pop() !== veil || openMenu) return;
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      const list = [...dlg.querySelectorAll(FOCUSABLE)], first = list[0] || dlg, last = list[list.length - 1] || dlg, at = document.activeElement;
      if (!dlg.contains(at) || at === dlg || at === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    }
    document.addEventListener("keydown", key, true);
    const b = typeof o.body === "function" ? o.body(body, close) : o.body; if (b) body.append(b);
    (o.buttons || []).forEach((bt) => foot.append(h("button", { class: "btn " + (bt.kind ? "btn-" + bt.kind : ""), disabled: bt.disabled, onclick: (e) => { const r = bt.onclick ? bt.onclick(close, e) : undefined; if (!bt.keep && r !== false) close(bt.value); } }, bt.label)));
    I.apply(veil); setTimeout(() => { const f = dlg.querySelector("[autofocus],input:not([type=hidden]),textarea,select") || dlg.querySelector(".btn-primary") || (foot && foot.querySelector("button")) || dlg; if (!o.noFocus) f.focus(); }, 30);
    return { close, el: dlg, body, foot, veil };
  };
  NS.confirm = (msg, o = {}) => new Promise((res) => NS.dialog({ title: o.title || I.t("confirm"), width: 440, body: h("p", { style: { margin: 0, lineHeight: 1.8 } }, msg), onclose: (v) => res(!!v), buttons: [{ label: I.t("cancel"), value: 0 }, { label: o.ok || I.t("ok"), kind: o.danger ? "danger" : "primary", value: 1 }] }));
  NS.prompt = (label, value = "", o = {}) => new Promise((res) => { const inp = h(o.area ? "textarea" : "input", { class: o.area ? "textarea" : "input", value, autofocus: true }); if (o.area) inp.value = value; const d = NS.dialog({ title: label, width: 460, body: inp, onclose: (v) => res(v ? inp.value : null), buttons: [{ label: I.t("cancel") }, { label: I.t("ok"), kind: "primary", value: 1 }] }); inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !o.area) d.close(1); }); });

  // ---- context menu ----------------------------------------------------------------------------------------------------------------------
  let openMenu = null;
  let menuOrigin = null;
  NS.closeMenu = () => {
    if (!openMenu) return;
    const inside = openMenu.contains(document.activeElement); openMenu.remove(); openMenu = null;
    if (inside && menuOrigin && menuOrigin.isConnected) menuOrigin.focus();
  };
  function menuKeys(e) {
    const items = [...e.currentTarget.querySelectorAll("button:not([disabled])")], i = items.indexOf(document.activeElement), n = items.length;
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined && n) { e.preventDefault(); items[(to + n) % n].focus(); }
    else if (e.key === "Tab" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); NS.closeMenu(); }
  }
  /** items: [{label, icon, onclick, danger, disabled, sub:'text header'} | 'sep'] ; anchor: element or {x,y} */
  NS.menu = (anchor, items) => {
    NS.closeMenu(); menuOrigin = document.activeElement; const m = h("div", { class: "menu", role: "menu", onkeydown: menuKeys });
    items.forEach((it) => { if (it === "sep") m.append(h("div", { class: "sep" })); else if (it.header) m.append(h("div", { class: "sub" }, it.header)); else m.append(h("button", { class: it.danger ? "danger" : "", disabled: it.disabled, role: "menuitem", onclick: () => { NS.closeMenu(); it.onclick && it.onclick(); } }, it.icon ? NS.icon(it.icon, 16) : null, h("span", { style: { flex: 1 } }, it.label), it.hint ? h("span", { class: "kbd" }, it.hint) : null)); });
    document.body.append(m); openMenu = m; const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y }, w = m.offsetWidth, hh = m.offsetHeight, rtl = NS.dir() === "rtl";
    let x = rtl ? r.right - w : r.left, y = r.bottom + 6; if (x + w > innerWidth - 8) x = innerWidth - w - 8; if (x < 8) x = 8; if (y + hh > innerHeight - 8) y = Math.max(8, r.top - hh - 6); m.style.left = x + "px"; m.style.top = y + "px";
    const first = m.querySelector("button:not([disabled])"); if (first) first.focus();
    setTimeout(() => { const off = (e) => { if (!m.contains(e.target)) { NS.closeMenu(); document.removeEventListener("mousedown", off, true); document.removeEventListener("keydown", esc, true); } }, esc = (e) => { if (e.key === "Escape") { NS.closeMenu(); document.removeEventListener("mousedown", off, true); document.removeEventListener("keydown", esc, true); } }; document.addEventListener("mousedown", off, true); document.addEventListener("keydown", esc, true); }, 0);
    return m;
  };
  /** language + theme switchers shared by every page */
  NS.switchers = () => {
    const lang = h("button", { class: "btn btn-ghost btn-sm", tip: "language", onclick: (e) => NS.menu(e.currentTarget, Object.keys(LANGS).map((k) => ({ label: LANGS[k].name, onclick: () => I.setLang(k) }))) }, h("b", {}, LANGS[I.lang].name)), thm = h("button", { class: "btn btn-ghost btn-icon btn-sm", tip: "theme" }), upd = () => { lang.firstChild.textContent = LANGS[I.lang].name; thm.replaceChildren(NS.icon(["dark", "dusk"].includes(document.documentElement.dataset.theme) ? "moon" : "sun")); };
    thm.onclick = () => NS.menu(thm, THEMES.map((m) => ({ label: I.t("th_" + m), icon: m === I.theme ? "check" : null, onclick: () => I.setTheme(m) }))); I.onChange(upd); upd(); return [lang, thm];
  };

  // ---- API ----------------------------------------------------------------------------------------------------------------------------------
  const csrf = () => decodeURIComponent(getCookie("csrftoken") || "") || (document.querySelector("[name=csrfmiddlewaretoken]") || {}).value || "";
  const logApi = (method, url, result) => NS.errorlog && NS.errorlog.add("api", `${method} ${String(url).split("?")[0]} ${result}`);
  const api = (NS.api = async (url, o = {}) => {
    const init = { method: o.method || (o.body !== undefined || o.form ? "POST" : "GET"), headers: { "X-CSRFToken": csrf() }, credentials: "same-origin", keepalive: !!o.keepalive };
    if (o.form) init.body = o.form; else if (o.body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(o.body); }
    let r; try { r = await fetch(url, init); } catch (e) { logApi(init.method, url, "network"); throw Object.assign(new Error("network"), { code: "network" }); }
    if (r.status === 401) { location.href = "/accounts/login/?next=" + encodeURIComponent(location.pathname); throw new Error("auth"); }
    const ct = r.headers.get("content-type") || ""; const data = ct.includes("json") ? await r.json().catch(() => ({})) : o.blob ? await r.blob() : await r.text();
    if (!r.ok) logApi(init.method, url, r.status);
    if (!r.ok) throw Object.assign(new Error((data && data.error) || "http " + r.status), { status: r.status, data, code: data && data.error });
    return data;
  });
  NS.uploadAsset = async (file, kind, extra = {}) => { const fd = new FormData(); fd.append("file", file, extra.name || file.name || "file"); fd.append("kind", kind); for (const k in extra) if (k !== "name") fd.append(k, extra[k]); return api("/api/assets/", { form: fd }); };
  /** probe an image file → {w,h} and an audio file → duration (client side) */
  NS.probeImage = (file) => new Promise((res) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { res({ w: i.naturalWidth, h: i.naturalHeight }); URL.revokeObjectURL(u); }; i.onerror = () => { res({ w: 0, h: 0 }); URL.revokeObjectURL(u); }; i.src = u; });
  NS.probeVideo = (file) => new Promise((res) => { const u = URL.createObjectURL(file), v = document.createElement("video"), done = (o) => { URL.revokeObjectURL(u); res(o); }; v.preload = "metadata"; v.muted = true; v.onloadedmetadata = () => done({ w: v.videoWidth || 0, h: v.videoHeight || 0, dur: isFinite(v.duration) ? v.duration : 0 }); v.onerror = () => done({ w: 0, h: 0, dur: 0 }); setTimeout(() => done({ w: 0, h: 0, dur: 0 }), 8000); v.src = u; });
  NS.probeAudio = (file) => new Promise((res) => { const u = URL.createObjectURL(file), a = new Audio(); a.preload = "metadata"; a.onloadedmetadata = () => { res(isFinite(a.duration) ? a.duration : 0); URL.revokeObjectURL(u); }; a.onerror = () => { res(0); URL.revokeObjectURL(u); }; a.src = u; });
  NS.err = (e) => { const c = e && (e.code || e.message); return I.t({ network: "err_network", auth: "err_auth", too_large: "err_large", type: "err_type", not_configured: "err_not_configured", bad_reply: "err_ai_reply", http: "err_ai_http", tts_failed: "err_tts" }[c] || "err_generic"); };

  // ---- boot ---------------------------------------------------------------------------------------------------------------------------------
  NS.boot = (fn) => { const go = () => { I.setLang(I.lang, true); I.setTheme(I.theme); fn && fn(); }; document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go(); };
})();
