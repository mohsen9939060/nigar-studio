/* Nigar Studio — schema-driven form controls used by the inspector */
(function () {
  "use strict";
  const NS = window.NS, S = NS.store, h = NS.h, t = NS.t;
  const F = (NS.form = {});
  const label = (spec) => NS.pick(spec.l, NS.i18n.lang), optLabel = (o) => (typeof o[1] === "string" ? o[1] : NS.pick(o[1], NS.i18n.lang));
  const EMOJI = "⭐ ✨ 🔥 💡 🎯 🚀 📈 📊 🧠 🔮 ✅ ❌ ⚡ 💎 🏆 🎓 📚 ✏️ 🔑 🌍 🌱 ☀️ 🌙 ❤️ 👍 👏 🙌 🤝 💬 📣 🔔 ⏱ 🛠 ⚙️ 🔒 🌐 📱 💻 🎬 🎧 🎨 🧩 🔬 🧪 ⚖️ 💰 🏠 🚗 ✈️ 🍎 ☕ 🎁 🇮🇶 🏔 🌊 🌸 🐦 📍 🗓 ⏳ ➕ ➖ ➡️ ⬆️ ⚠️ ❓ ❗ 💯 🎉".split(" ");
  NS.emojiPicker = (anchor, cb) => { const m = h("div", { style: { display: "grid", gridTemplateColumns: "repeat(8,1fr)", gap: "2px", padding: "4px", width: "300px" } }, EMOJI.map((e) => h("button", { style: { fontSize: "22px", padding: "4px", background: "none", border: 0, borderRadius: "8px", cursor: "pointer" }, onclick: () => { NS.closeMenu(); cb(e); } }, e))); const menu = NS.menu(anchor, []); menu.append(m); menu.style.maxWidth = "320px"; };

  // ---- asset library ------------------------------------------------------------------------------------------------------------------
  S.assets = new Map();
  NS.assetInfo = (id) => S.assets.get(id);
  NS.loadAssets = async () => { try { (await NS.api("/api/assets/")).assets.forEach((a) => S.assets.set(a.id, a)); } catch (e) {} };
  /** register a freshly uploaded / generated asset */
  NS.addAsset = (a) => { S.assets.set(a.id, a); return a; };
  NS.uploadFiles = async (files, kind) => { const out = []; for (const f of files) { try { const ex = {}; if (kind === "image") { const d = await NS.probeImage(f); ex.w = d.w; ex.h = d.h; } else if (kind === "audio") ex.dur = await NS.probeAudio(f); else if (kind === "video") { const d = await NS.probeVideo(f); ex.w = d.w; ex.h = d.h; ex.dur = d.dur; } out.push(NS.addAsset(await NS.uploadAsset(f, kind, ex))); } catch (e) { NS.toast(f.name + ": " + NS.err(e), "err", 5000); } } return out; };
  NS.assetPicker = (kind, onPick) => {
    const grid = h("div", { class: "assets" }), file = h("input", { type: "file", hidden: true, multiple: true, accept: kind === "image" ? "image/*" : kind === "video" ? "video/mp4,video/webm,video/quicktime,video/ogg" : "audio/*,video/webm,video/mp4" }), drop = h("div", { class: "drop", style: { marginBottom: "14px" } }, h("div", { i18n: kind === "image" ? "drop_images" : kind === "video" ? "drop_videos" : "drop_audio" }), h("button", { class: "btn btn-sm", style: { marginTop: "8px" }, onclick: () => file.click() }, t("choose_files")));
    let d; const show = () => { const list = [...S.assets.values()].filter((a) => a.kind === kind && (kind !== "audio" || a.source !== "mic" || true)).sort((a, b) => b.id - a.id); grid.replaceChildren(...(list.length ? list.map((a) => h("div", { class: "asset", tabindex: 0, onclick: () => { d.close(); onPick(a); }, onkeydown: (e) => e.key === "Enter" && (d.close(), onPick(a)) }, kind === "image" ? h("img", { src: a.url, loading: "lazy", alt: a.name }) : kind === "video" ? h("div", {}, h("video", { src: a.url + "#t=0.1", preload: "metadata", muted: true, playsinline: true, style: { width: "100%", height: "92px", objectFit: "cover", borderRadius: "6px", background: "#000" } }), h("div", { class: "tiny", style: { padding: "0 6px" } }, NS.fmtTime(a.dur || 0))) : h("div", {}, NS.icon("music", 28), h("div", { class: "tiny", style: { padding: "0 6px" } }, NS.fmtTime(a.dur || 0))), h("div", { class: "nm" }, a.name))) : [h("p", { class: "muted", style: { gridColumn: "1/-1", textAlign: "center" } }, t("no_assets"))])); };
    const up = async (files) => { drop.classList.add("over"); const r = await NS.uploadFiles([...files], kind); drop.classList.remove("over"); show(); if (r.length === 1 && files.length === 1) { d.close(); onPick(r[0]); } };
    file.onchange = () => up(file.files); drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); }; drop.ondragleave = () => drop.classList.remove("over"); drop.ondrop = (e) => { e.preventDefault(); up(e.dataTransfer.files); };
    d = NS.dialog({ title: t(kind === "image" ? "pick_image" : kind === "video" ? "pick_video" : "pick_audio"), icon: kind === "image" ? "image" : kind === "video" ? "film" : "music", width: 760, body: h("div", {}, drop, file, grid), buttons: [{ label: t("close") }] }); show(); return d;
  };
  const assetField = (spec, ref, onChange) => {
    const kind = spec.kind || "image", pv = h("div", { class: "pv" }), name = h("div", { class: "small grow", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }), draw = () => { const a = NS.assetInfo(ref()[spec.k]); pv.style.backgroundImage = a && kind === "image" ? `url(${a.url})` : ""; pv.textContent = a ? (kind === "audio" ? "🎵" : kind === "video" ? "🎬" : "") : kind === "audio" ? "🎵" : kind === "video" ? "🎬" : "🖼"; name.textContent = a ? a.name : t("none"); name.className = "small grow " + (a ? "" : "muted"); };
    draw(); return h("div", { class: "pick" }, pv, name, h("button", { class: "btn btn-sm", onclick: () => NS.assetPicker(kind, (a) => { onChange(a.id); draw(); }) }, t("choose")), h("button", { class: "btn btn-sm btn-icon btn-ghost", tip: "remove", onclick: () => { onChange(null); draw(); } }, NS.icon("x", 14)));
  };

  // ---- generic field ---------------------------------------------------------------------------------------------------------------------
  /** ref(): object that holds spec.k · set(value, structural) writes through S.mutate */
  F.field = (spec, ref, set, depth = 0) => {
    const k = spec.k, val = () => { const v = ref()[k]; return v === undefined || v === null ? "" : v; }, wrap = (ctl, inline) => h("div", { class: "field" + (inline ? " row" : ""), style: inline ? { justifyContent: "space-between" } : {} }, h("label", {}, label(spec)), ctl, spec.help ? h("div", { class: "tiny muted", style: { lineHeight: 1.7, width: inline ? "100%" : undefined } }, NS.pick(spec.help, NS.i18n.lang).split(/(`[^`]+`)/).map((s) => (s[0] === "`" ? h("code", { style: { fontSize: "11.5px", direction: "ltr", unicodeBidi: "isolate", background: "var(--primary-soft)", padding: "0 5px", borderRadius: "5px" } }, s.slice(1, -1)) : s))) : null);
    switch (spec.t) {
      case "text": { const i = h("input", { class: "input", value: val(), dir: "auto", oninput: () => set(i.value) }); return wrap(i); }
      case "area": { const i = h("textarea", { class: "textarea", rows: spec.rows || 3, dir: "auto", oninput: () => set(i.value) }); i.value = val(); return wrap(i); }
      case "code": { const i = h("textarea", { class: "textarea code-in", rows: spec.rows || 8, spellcheck: "false", oninput: () => set(i.value), onkeydown: (e) => { if (e.key === "Tab") { e.preventDefault(); const s = i.selectionStart; i.setRangeText("  ", s, i.selectionEnd, "end"); set(i.value); } } }); i.value = val(); const chips = spec.snippets ? h("div", { class: "row wrap", style: { gap: "6px" } }, h("span", { class: "tiny muted" }, NS.t("examples") + ":"), spec.snippets.map((sn) => h("button", { class: "btn btn-sm", onclick: () => { const v = sn.v && typeof sn.v === "object" && !sn.v.en ? sn.v : sn.v; const txt = typeof v === "object" ? v[(NS.store.P || {}).lang] || v.en : v; i.value = txt; set(txt, true); } }, typeof sn.n === "object" ? NS.pick(sn.n, NS.i18n.lang) : sn.n))) : null; return wrap(h("div", { class: "col", style: { gap: "8px" } }, chips, i)); }
      case "num": { const off = spec.oneBased ? 1 : 0, i = h("input", { class: "input", type: "number", step: spec.step || "any", min: spec.min, max: spec.max, style: { maxWidth: "130px" }, value: val() === "" ? "" : +val() + off, oninput: () => { const n = parseFloat(i.value); if (isFinite(n)) set(n - off); } }); return wrap(i, true); }
      case "bool": { const i = h("input", { type: "checkbox", onchange: () => set(i.checked, true) }); i.checked = !!val(); return wrap(h("label", { class: "switch" }, i, h("i")), true); }
      case "sel": { const i = h("select", { class: "select", style: { maxWidth: "210px" }, onchange: () => set(i.value, true) }, spec.opts.map((o) => h("option", { value: o[0] }, optLabel(o)))); i.value = val(); return wrap(i, true); }
      case "range": { const o = h("span", { class: "small tnum muted", style: { minWidth: "34px", textAlign: "end" } }), i = h("input", { type: "range", min: spec.min, max: spec.max, step: spec.step, oninput: () => { o.textContent = (+i.value).toFixed(2); set(+i.value); } }); i.value = val(); o.textContent = (+val()).toFixed(2); return wrap(h("div", { class: "row", style: { width: "190px" } }, i, o), true); }
      case "color": { const i = h("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(val()) ? val() : "#888888", oninput: () => set(i.value) }); return wrap(h("div", { class: "row" }, i, spec.clear ? h("button", { class: "btn btn-sm btn-ghost", onclick: () => { set(""); i.value = "#888888"; } }, t("reset")) : null), true); }
      case "emoji": { const i = h("input", { class: "input", style: { maxWidth: "70px", textAlign: "center", fontSize: "18px" }, value: val(), oninput: () => set(i.value) }); return wrap(h("div", { class: "row" }, i, h("button", { class: "btn btn-sm btn-icon", onclick: (e) => NS.emojiPicker(e.currentTarget, (em) => { i.value = em; set(em); }) }, "😀")), true); }
      case "asset": return wrap(assetField(spec, ref, (v) => set(v, true)));
      case "list": return listField(spec, ref, set, depth);
      case "obj": return h("div", { class: "grp" }, h("div", { class: "gh" }, label(spec)), h("div", { class: "gb" }, spec.of.map((sp) => F.field(sp, () => ref()[k], (v, st) => set(Object.assign({}, ref()[k], { [sp.k]: v }), st, sp.k), depth + 1))));
      case "chart": return chartField(spec, ref, set); case "table": return tableField(spec, ref, set);
      case "canvasels": return NS.cvEditor(spec, ref, set);
      default: return h("div");
    }
  };
  function listField(spec, ref, set, depth) {
    const k = spec.k, box = h("div", { class: "col", style: { gap: "8px" } }), arr = () => ref()[k] || [], str = spec.of === "str";
    const redraw = () => {
      box.replaceChildren(...arr().map((it, i) => {
        const body = str ? h("input", { class: "input", dir: "auto", value: it, oninput: (e) => { const a = arr().slice(); a[i] = e.target.value; set(a, false, i); } }) : h("div", { class: "fx" }, spec.of.map((sp) => F.field(sp, () => arr()[i], (v, st) => { const a = arr().map((x, j) => (j === i ? Object.assign({}, x, { [sp.k]: v }) : x)); set(a, st, i); }, depth + 1)));
        return h("div", { class: "li" }, h("span", { class: "ix" }, NS.digits(i + 1, NS.i18n.lang)), str ? h("div", { class: "fx" }, body) : body, h("div", { class: "col", style: { gap: "2px" } },
          h("button", { class: "btn btn-sm btn-icon btn-ghost", tip: "move_up", disabled: i === 0, onclick: () => { const a = arr().slice(); [a[i - 1], a[i]] = [a[i], a[i - 1]]; set(a, true); redraw(); } }, NS.icon("up", 14)),
          h("button", { class: "btn btn-sm btn-icon btn-ghost", tip: "move_down", disabled: i === arr().length - 1, onclick: () => { const a = arr().slice(); [a[i + 1], a[i]] = [a[i], a[i + 1]]; set(a, true); redraw(); } }, NS.icon("down", 14)),
          h("button", { class: "btn btn-sm btn-icon btn-ghost btn-danger", tip: "delete", onclick: () => { set(arr().filter((_, j) => j !== i), true); redraw(); } }, NS.icon("trash", 14))));
      }));
      if (!spec.max || arr().length < spec.max) box.append(h("button", { class: "btn btn-sm", onclick: () => { set([...arr(), spec.add ? spec.add() : ""], true); redraw(); } }, NS.icon("plus", 14), t("add")));
    };
    redraw(); return h("div", { class: "field" }, h("label", {}, label(spec)), box);
  }

  // ---- grid editor (chart data & tables) ----------------------------------------------------------------------------------------------------
  function gridEd(get, setRows, o = {}) {
    const box = h("div", { class: "col" }), draw = () => {
      const rows = get(), tbl = h("table"), nc = Math.max(1, ...rows.map((r) => r.length));
      rows.forEach((r, ri) => { const tr = h("tr"); for (let c = 0; c < nc; c++) { const cell = h(ri === 0 && o.head ? "th" : "td"), i = h("input", { value: r[c] ?? "", dir: "auto", inputmode: c > 0 && o.numeric && ri > 0 ? "decimal" : "text", oninput: () => { const R = get().map((x) => x.slice()); while (R[ri].length < nc) R[ri].push(""); R[ri][c] = i.value; setRows(R, false); } }); cell.append(i); tr.append(cell); } tbl.append(tr); });
      box.replaceChildren(h("div", { class: "grid-ed" }, tbl), h("div", { class: "row wrap" },
        h("button", { class: "btn btn-sm", onclick: () => { const R = get().map((x) => x.slice()); R.push(Array(nc).fill("")); setRows(R, true); draw(); } }, NS.icon("plus", 14), t("add_row")),
        h("button", { class: "btn btn-sm", disabled: nc >= (o.maxCols || 8), onclick: () => { const R = get().map((x, i) => [...x, i === 0 && o.head ? "" : o.numeric ? "0" : ""]); setRows(R, true); draw(); } }, NS.icon("plus", 14), t("add_col")),
        h("button", { class: "btn btn-sm btn-ghost", disabled: get().length <= 2, onclick: () => { setRows(get().slice(0, -1), true); draw(); } }, t("del_row")),
        h("button", { class: "btn btn-sm btn-ghost", disabled: nc <= 2, onclick: () => { setRows(get().map((x) => x.slice(0, -1)), true); draw(); } }, t("del_col")),
        h("button", { class: "btn btn-sm btn-ghost", onclick: async () => { const v = await NS.prompt(t("paste_table"), "", { area: true }); if (v) { const R = v.trim().split(/\r?\n/).map((l) => l.split(/\t|,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((c) => c.replace(/^"|"$/g, "").trim())); if (R.length) { setRows(R, true); draw(); } } } }, NS.icon("copy", 14), t("paste_table"))));
    }; draw(); return box;
  }
  function chartField(spec, ref, set) {
    const d = () => ref(), rows = () => { const D = d(), ls = D.labels || [], ss = D.series || []; return [["", ...ss.map((s) => s.name)], ...ls.map((l, i) => [l, ...ss.map((s) => String(s.values[i] ?? ""))])]; };
    const write = (R, st) => { const head = R[0], body = R.slice(1); set({ labels: body.map((r) => r[0] || ""), series: head.slice(1).map((n, ci) => ({ name: n, values: body.map((r) => parseFloat(String(r[ci + 1]).replace(/[٬,]/g, "").replace(/[۰-۹]/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x)).replace(/[٠-٩]/g, (x) => "٠١٢٣٤٥٦٧٨٩".indexOf(x))) || 0) })) }, st, "chartdata"); };
    return h("div", { class: "field" }, h("label", {}, label(spec)), gridEd(rows, write, { head: true, numeric: true, maxCols: 7 }), h("p", { class: "tiny muted", style: { margin: 0 } }, t("chart_help")));
  }
  function tableField(spec, ref, set) { const rows = () => [ref().head || [], ...(ref().rows || [])], write = (R, st) => set({ head: R[0], rows: R.slice(1) }, st, "tabledata"); return h("div", { class: "field" }, h("label", {}, label(spec)), gridEd(rows, write, { head: true, maxCols: 8 })); }

  // ---- canvas (free layout) element editor ----------------------------------------------------------------------------------------------------
  NS.cv = { sel: 0 };
  const KINDS = [["text", "T", "el_text"], ["shape", "▢", "el_shape"], ["emoji", "😀", "el_emoji"], ["image", "🖼", "el_image"], ["line", "→", "el_line"]];
  const ANIMS = NS.ENTER.map((a) => [a, t("anim_" + a)]);
  NS.cvEditor = (spec, ref, set) => {
    const box = h("div", { class: "col" }), els = () => ref().els || [], mut = (fn, key) => { const a = NS.clone(els()); fn(a); set(a, false, key); };
    const draw = () => {
      const list = els(); if (NS.cv.sel >= list.length) NS.cv.sel = Math.max(0, list.length - 1); const el = list[NS.cv.sel];
      box.replaceChildren(
        h("div", { class: "row wrap" }, KINDS.map(([k, ic, tk]) => h("button", { class: "btn btn-sm", onclick: () => { const a = NS.clone(els()); a.push(NS.canvasEl(k)); NS.cv.sel = a.length - 1; set(a, true); draw(); } }, ic, " ", t(tk)))),
        h("div", { class: "col", style: { gap: "4px" } }, list.map((e, i) => h("div", { class: "row", style: { padding: "6px 8px", borderRadius: "10px", cursor: "pointer", background: i === NS.cv.sel ? "var(--primary-soft)" : "var(--panel)", border: "1px solid " + (i === NS.cv.sel ? "var(--primary)" : "var(--line)") }, onclick: () => { NS.cv.sel = i; draw(); NS.stage.draw(); } }, h("b", { style: { width: "22px" } }, KINDS.find((k) => k[0] === e.k)[1]), h("span", { class: "grow small", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, e.k === "text" || e.k === "emoji" ? NS.stripMarkup(e.text || "") : t("el_" + e.k)),
          h("button", { class: "btn btn-sm btn-icon btn-ghost", tip: "move_up", disabled: i === 0, onclick: (ev) => { ev.stopPropagation(); const a = NS.clone(els()); [a[i - 1], a[i]] = [a[i], a[i - 1]]; NS.cv.sel = i - 1; set(a, true); draw(); } }, NS.icon("up", 13)),
          h("button", { class: "btn btn-sm btn-icon btn-ghost", tip: "copy", onclick: (ev) => { ev.stopPropagation(); const a = NS.clone(els()), c = NS.clone(e); c.x = Math.min(90, c.x + 3); c.y = Math.min(90, c.y + 3); a.splice(i + 1, 0, c); NS.cv.sel = i + 1; set(a, true); draw(); } }, NS.icon("copy", 13)),
          h("button", { class: "btn btn-sm btn-icon btn-ghost btn-danger", tip: "delete", onclick: (ev) => { ev.stopPropagation(); set(NS.clone(els()).filter((_, j) => j !== i), true); draw(); } }, NS.icon("trash", 13))))),
        el ? props(el) : h("p", { class: "muted small" }, t("cv_empty")));
    };
    const props = (e) => {
      const i = NS.cv.sel, R = () => els()[i], W = (k, v, st) => mut((a) => { a[i][k] = v; }, "cv" + i + k), P = (sp) => F.field(sp, R, (v, st) => W(sp.k, v, st));
      const num = (k, ll, min, max, step) => P({ k, t: "num", l: { fa: ll, ku: ll, en: ll }, min, max, step: step || 1 });
      const col = [["ink", "ink"], ["muted", "muted"], ["accent", "accent"], ["accent2", "accent2"], ["good", "good"], ["bad", "bad"], ["white", "white"], ["black", "black"], ["none", "none"]];
      const C = (k, l) => P({ k, t: "sel", l: NS.N(l, l, l), opts: col.map(([v, n]) => [v, t("c_" + n)]) });
      const L = (fa, ku, en) => NS.N(fa, ku, en);
      return h("div", { class: "col" }, h("div", { class: "hr" }),
        e.k === "text" ? [P({ k: "text", t: "area", l: L("متن", "دەق", "Text"), rows: 3 }), P({ k: "fs", t: "range", l: L("اندازه", "قەبارە", "Size"), min: 2, max: 30, step: 0.5 }), C("color", t("color")), P({ k: "al", t: "sel", l: L("چینش", "ڕیزبەندی", "Align"), opts: [["start", t("al_start")], ["center", t("al_center")]] }), P({ k: "glow", t: "bool", l: L("درخشش", "درەوشانەوە", "Glow") })] : null,
        e.k === "shape" ? [P({ k: "sh", t: "sel", l: L("شکل", "شێوە", "Shape"), opts: [["round", t("sh_round")], ["rect", t("sh_rect")], ["ellipse", t("sh_ellipse")], ["triangle", t("sh_tri")], ["star", t("sh_star")], ["diamond", t("sh_diamond")]] }), C("fill", t("fill")), C("stroke", t("stroke"))] : null,
        e.k === "emoji" ? [P({ k: "text", t: "emoji", l: L("نماد", "ئایکۆن", "Emoji") }), P({ k: "fs", t: "range", l: L("اندازه", "قەبارە", "Size"), min: 3, max: 60, step: 1 })] : null,
        e.k === "image" ? [P({ k: "asset", t: "asset", l: L("تصویر", "وێنە", "Image") }), P({ k: "fit", t: "sel", l: L("نمایش", "پیشاندان", "Fit"), opts: [["cover", t("fit_cover")], ["contain", t("fit_contain")]] }), P({ k: "round", t: "bool", l: L("گوشه‌ی گرد", "گۆشەی خڕ", "Rounded") })] : null,
        e.k === "line" ? [C("stroke", t("color")), P({ k: "sw", t: "range", l: L("ضخامت", "ئەستووری", "Width"), min: 0.3, max: 6, step: 0.1 }), P({ k: "arrow", t: "bool", l: L("پیکان", "تیر", "Arrow") })] : null,
        h("div", { class: "row wrap" }, ["x", "y", "w", "h"].map((k) => h("div", { class: "field", style: { width: "calc(50% - 6px)" } }, num(k, k.toUpperCase() + " %", -50, 150, 0.5)))), P({ k: "rot", t: "range", l: L("چرخش", "خولانەوە", "Rotation"), min: -180, max: 180, step: 1 }), P({ k: "op", t: "range", l: L("شفافیت", "ڕوونی", "Opacity"), min: 0.05, max: 1, step: 0.05 }),
        P({ k: "anim", t: "sel", l: L("انیمیشن ورود", "ئەنیمەیشنی هاتن", "Entrance"), opts: ANIMS }), h("div", { class: "row wrap" }, h("div", { class: "grow" }, P({ k: "delay", t: "num", l: L("تأخیر (ث)", "دواکەوتن (چ)", "Delay (s)"), min: 0, max: 60, step: 0.1 })), h("div", { class: "grow" }, P({ k: "dur", t: "num", l: L("مدت (ث)", "ماوە (چ)", "Duration (s)"), min: 0.1, max: 10, step: 0.1 }))));
    };
    box.redraw = draw; NS.cv.redraw = draw; draw(); return h("div", { class: "field" }, h("label", {}, label(spec)), box, h("p", { class: "tiny muted", style: { margin: 0 } }, t("cv_help")));
  };
})();
