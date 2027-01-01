/* Nigar Studio — "new project" dialog: templates · from text · AI · blank */
(function () {
  "use strict";
  const NS = window.NS, h = NS.h, t = NS.t;
  const PEOPLE = { fa: "فارسی", ku: "کوردی", en: "English" };
  NS.newProject = (opt = {}) => {
    let tab = opt.tab || "tpl", lang = NS.i18n.lang, tpl = opt.tpl || "concept", format = null, theme = null;
    const st = { aiBusy: false }; const outline = h("textarea", { class: "textarea code-in", "data-i18n-label": "tab_text", rows: 12, style: { direction: "auto", textAlign: "start" }, ph: "outline_ph" });
    const ai = { topic: h("input", { class: "input", ph: "ai_topic_ph" }), minutes: h("input", { class: "input", type: "number", min: 1, max: 20, value: 3 }), audience: h("input", { class: "input", ph: "ai_audience_ph" }), notes: h("textarea", { class: "textarea", rows: 4, ph: "ai_notes_ph" }) };
    for (const k in ai) ai[k].id = "np-" + k; // lets each visible <label for> name its field
    const body = h("div"), tabs = h("div", { class: "tabs" }), opts = h("div", { class: "row wrap", style: { marginTop: "14px", paddingTop: "14px", borderTop: "1px solid var(--line)" } });
    const fmtSel = h("select", { class: "select", "data-i18n-label": "format", style: { maxWidth: "260px" } }), themeSel = h("select", { class: "select", "data-i18n-label": "theme", style: { maxWidth: "180px" } });
    fmtSel.append(h("option", { value: "" }, "— " + t("format") + " (" + t("auto") + ") —"), ...Object.entries(NS.exp.FORMATS).map(([k, f]) => h("option", { value: k }, NS.pick(f.n, NS.i18n.lang))));
    themeSel.append(h("option", { value: "" }, "— " + t("theme") + " (" + t("auto") + ") —"), ...NS.THEME_ORDER.map((k) => h("option", { value: k }, NS.pick(NS.THEMES[k].n, NS.i18n.lang))));
    fmtSel.onchange = () => (format = fmtSel.value || null); themeSel.onchange = () => (theme = themeSel.value || null);
    const langSeg = h("div", { class: "seg" }); const drawLang = () => { langSeg.replaceChildren(...Object.keys(PEOPLE).map((k) => h("button", { class: k === lang ? "on" : "", "aria-pressed": String(k === lang), onclick: () => { lang = k; drawLang(); langSeg.querySelector(".on").focus(); } }, PEOPLE[k]))); }; drawLang();
    opts.append(h("div", { class: "field" }, h("label", { i18n: "content_lang" }), langSeg), h("div", { class: "field" }, h("label", { i18n: "format" }), fmtSel), h("div", { class: "field" }, h("label", { i18n: "theme" }), themeSel));
    const draw = () => {
      tabs.replaceChildren(...[["tpl", "tab_templates"], ["text", "tab_text"], ["ai", "tab_ai"], ["blank", "tab_blank"]].map(([k, l]) => h("button", { class: tab === k ? "on" : "", "aria-pressed": String(tab === k), onclick: () => { tab = k; draw(); tabs.querySelector(".on").focus(); } }, t(l))));
      body.replaceChildren();
      if (tab === "tpl") body.append(h("div", { class: "newgrid" }, NS.TEMPLATES.map((x, i) => h("button", { class: "tpl" + (tpl === x.id ? " sel" : ""), "aria-pressed": String(tpl === x.id), onclick: () => { tpl = x.id; draw(); body.querySelector(".tpl.sel").focus(); }, ondblclick: () => create() }, h("div", { class: "art", style: { background: tplBg(x) } }, x.icon), x.tag ? h("span", { class: "chip acc tag" }, x.tag) : null, h("div", { class: "bd" }, h("b", {}, NS.pick(x.n, NS.i18n.lang)), h("span", {}, NS.pick(x.d, NS.i18n.lang)))))));
      else if (tab === "text") body.append(h("p", { class: "muted small", style: { margin: "0 0 10px" } }, t("outline_help")), outline);
      else if (tab === "ai") body.append(h("p", { class: "muted small", style: { margin: "0 0 12px" } }, t("ai_help")), h("div", { class: "col" }, h("div", { class: "field" }, h("label", { i18n: "ai_topic", for: "np-topic" }), ai.topic), h("div", { class: "row wrap" }, h("div", { class: "field grow" }, h("label", { i18n: "ai_audience", for: "np-audience" }), ai.audience), h("div", { class: "field", style: { width: "110px" } }, h("label", { i18n: "ai_minutes", for: "np-minutes" }), ai.minutes)), h("div", { class: "field" }, h("label", { i18n: "ai_notes", for: "np-notes" }), ai.notes)));
      else body.append(h("div", { class: "empty" }, h("div", { style: { fontSize: "44px" } }, "✨"), h("p", {}, t("blank_help"))));
      NS.i18n.apply(body); NS.i18n.apply(tabs);
    };
    const tplBg = (x) => { const th = NS.THEMES[x.theme] || NS.THEMES.porcelain; return `linear-gradient(135deg, ${th.bg[0]}, ${th.bg[1]}), ${th.accent}`; };
    const baseProject = () => { const P = NS.DEFAULT_PROJECT(); P.lang = lang; const th = theme || (NS.i18n.lang && "porcelain"); P.theme = { id: theme || "porcelain", over: {} }; const f = NS.exp.FORMATS[format || "yt1080"]; P.format = { preset: format || "yt1080", w: f.w, h: f.h, fps: 30 }; return P; };
    async function create() {
      const go = d.buttons.create; go.disabled = true; let P;
      try {
        if (tab === "tpl") { P = NS.fromTemplate(tpl, lang); if (theme) P.theme = { id: theme, over: {} }; if (format) { const f = NS.exp.FORMATS[format]; P.format = { preset: format, w: f.w, h: f.h, fps: 30 }; } }
        else if (tab === "text") { if (!outline.value.trim()) { NS.toast(t("outline_empty"), "err"); go.disabled = false; return; } P = baseProject(); NS.outline.apply(P, outline.value, { keepTheme: !!theme }); P.scenes = NS.outline.parse(outline.value); P.title = (P.scenes[0] && P.scenes[0].data.title) || ""; }
        else if (tab === "ai") {
          if (!ai.topic.value.trim() && !ai.notes.value.trim()) { NS.toast(t("ai_topic_req"), "err"); go.disabled = false; return; }
          go.textContent = t("ai_working"); const r = await NS.api("/api/ai/outline/", { body: { topic: ai.topic.value, lang, minutes: +ai.minutes.value || 3, audience: ai.audience.value, notes: ai.notes.value } });
          P = baseProject(); P.title = r.title || ai.topic.value; P.scenes = r.scenes.map((s) => NS.normScene(s)); P.audio.music = Object.assign(P.audio.music, { src: "builtin", mood: "inspire" });
        } else { P = baseProject(); P.title = t("untitled"); P.scenes = [NS.normScene({ type: "title", data: { title: t("untitled"), sub: "" } })]; }
        if (tab !== "tpl" && tab !== "blank" && !P.scenes.length) { NS.toast(t("outline_empty"), "err"); go.disabled = false; return; }
        const r = await NS.api("/api/projects/", { body: { title: P.title || t("untitled"), data: P, duration: 0 } });
        location.href = "/p/" + r.id + "/";
      } catch (e) { NS.toast(NS.err(e), "err", 5200); go.disabled = false; go.textContent = t("create"); }
    }
    const d = NS.dialog({ title: t("new_project"), icon: "plus", width: 860, body: h("div", {}, tabs, body, opts), buttons: [{ label: t("cancel") }, { label: t("create"), kind: "primary", keep: true, onclick: create, ref: "create" }] });
    d.buttons = { create: d.foot.lastChild }; draw(); return d;
  };
})();
