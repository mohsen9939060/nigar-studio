/* Nigar Studio — editor dialogs */
(function () {
  "use strict";
  const NS = window.NS, S = NS.store, h = NS.h, t = NS.t, Z = NS.stage, X = NS.exp;
  const D = (NS.dialogs = {}), pickN = (n) => NS.pick(n, NS.i18n.lang), L = () => NS.i18n.lang;

  // ============================================================================ export
  const RES = [[360, "360p"], [480, "480p"], [720, "720p HD"], [1080, "1080p Full HD"], [1440, "1440p 2K"], [2160, "2160p 4K"]];
  const KINDS = [["mp4", "x_mp4", "x_mp4_d", "film"], ["webm", "x_webm", "x_webm_d", "film"], ["png", "x_png", "x_png_d", "image"], ["pdf", "x_pdf", "x_pdf_d", "book"], ["html", "x_html", "x_html_d", "present"], ["srt", "x_srt", "x_srt_d", "text"], ["script", "x_script", "x_script_d", "text"], ["still", "x_still", "x_still_d", "image"], ["nigar", "x_nigar", "x_nigar_d", "download"]];
  D.exportDlg = async () => {
    Z.pause(); const st = { kind: "mp4", res: Math.min(1080, Math.min(S.P.format.w, S.P.format.h) >= 1080 ? 1080 : 720), fps: S.P.format.fps || 30, q: "high", range: "all", audio: true, direct: false, srt: "srt" };
    const sup = await X.support(S.P.format.w, S.P.format.h), body = h("div", { class: "col", style: { gap: "16px" } }), opts = h("div"), prog = h("div", { hidden: true });
    const tgt = () => { const ar = S.P.format.w / S.P.format.h, short = st.res; return ar >= 1 ? { w: Math.round((short * ar) / 2) * 2, h: short } : { w: short, h: Math.round(short / ar / 2) * 2 }; };
    const draw = () => {
      body.replaceChildren(h("div", { class: "xopts" }, KINDS.map(([k, tt, dd, ic]) => h("button", { class: "xopt" + (st.kind === k ? " on" : ""), onclick: () => { st.kind = k; draw(); } }, h("b", {}, t(tt)), h("span", {}, t(dd))))), opts, prog);
      const o = [], seg = (val, list, on) => h("div", { class: "seg" }, list.map(([v, l]) => h("button", { class: val === v ? "on" : "", onclick: () => { on(v); draw(); } }, l))), f = (l, c) => h("div", { class: "field" }, h("label", {}, l), c);
      if (["mp4", "webm"].includes(st.kind)) {
        if (!sup.webcodecs) o.push(h("div", { class: "chip acc", style: { whiteSpace: "normal" } }, t("no_webcodecs")));
        const tg = tgt(); o.push(h("div", { class: "row wrap", style: { gap: "18px", alignItems: "flex-start" } }, f(t("resolution"), seg(st.res, RES, (v) => (st.res = v))), f(t("fps"), seg(st.fps, [[24, "24"], [30, "30"], [60, "60"]], (v) => (st.fps = v))), f(t("quality"), seg(st.q, Object.keys(X.QUALITY).map((k) => [k, pickN(X.QUALITY[k].n)]), (v) => (st.q = v)))),
          h("div", { class: "row wrap" }, f(t("range"), seg(st.range, [["all", t("whole_video")], ["scene", t("selected_scene")]], (v) => (st.range = v))), f(t("audio"), seg(st.audio, [[true, t("on")], [false, t("off")]], (v) => (st.audio = v)))),
          h("p", { class: "small muted ltr", style: { margin: 0 } }, `${tg.w}×${tg.h} · ${st.fps}fps · ${NS.fmtTime(rangeOf().dur)} · ≈ ${NS.fmtBytes((X.bitrate(tg.w, tg.h, st.fps, st.q, "avc") / 8) * rangeOf().dur)}`));
        if (window.showSaveFilePicker && tg.w * tg.h >= 1920 * 1080) o.push(h("label", { class: "row small" }, h("span", { class: "switch" }, h("input", { type: "checkbox", checked: st.direct, onchange: (e) => (st.direct = e.target.checked) }), h("i")), t("save_direct")));
      } else if (["png", "pdf", "html"].includes(st.kind)) o.push(f(t("resolution"), seg(st.res, RES.slice(1, 5), (v) => (st.res = v))));
      else if (st.kind === "srt") o.push(f(t("format"), seg(st.srt, [["srt", "SRT"], ["vtt", "WebVTT"], ["chapters", t("chapters")]], (v) => (st.srt = v))), h("p", { class: "small muted", style: { margin: 0 } }, t("srt_help")));
      opts.replaceChildren(...o);
    };
    const rangeOf = () => { if (st.range === "scene") { const it = S.item(S.sel); if (it) return { from: it.start, to: it.end, dur: it.dur }; } return { from: 0, to: S.C.total, dur: S.C.total }; };
    const run = async (close) => {
      const go = d.foot.lastChild; go.disabled = true; const name = X.slug(S.P.title), tg = tgt(), ctrl = new AbortController(), cancel = h("button", { class: "btn btn-danger", onclick: () => ctrl.abort() }, t("cancel")), bar = h("i"), info = h("div", { class: "small muted ltr" }), pv = h("canvas", { style: { width: "100%", maxHeight: "200px", objectFit: "contain", borderRadius: "10px", background: "#000" } });
      prog.hidden = false; prog.replaceChildren(h("div", { class: "hr" }), pv, h("div", { class: "progress", style: { margin: "10px 0 6px" } }, bar), info, h("div", { class: "row", style: { marginTop: "8px" } }, h("span", { class: "sp" }), cancel)); const onProgress = (p) => { bar.style.width = Math.round(p.ratio * 100) + "%"; info.textContent = `${Math.round(p.ratio * 100)}%` + (p.eta !== undefined ? ` · ${t("eta")} ${NS.fmtTime(p.eta)}` : "") + (p.frame ? ` · ${p.frame}/${p.frames}` : ""); if (p.canvas && p.frame % 15 === 1) { pv.width = 320; pv.height = Math.round((320 * p.canvas.height) / p.canvas.width); pv.getContext("2d").drawImage(p.canvas, 0, 0, pv.width, pv.height); } };
      try {
        await Z.prepare(); let result = null, fname = name;
        try { await NS.audio.preload(S.C); } catch (e) { /* subtitle timing then falls back to estimates */ }      // caption timing reads the decoded voice
        if (st.kind === "mp4" || st.kind === "webm") {
          const r = rangeOf(), base = { w: tg.w, h: tg.h, fps: st.fps, quality: st.q, from: r.from, to: r.to, audio: st.audio, signal: ctrl.signal, onProgress, container: st.kind };
          if (st.direct && window.showSaveFilePicker) { try { base.handle = await showSaveFilePicker({ suggestedName: `${name}.${st.kind}`, types: [{ description: "Video", accept: { [st.kind === "mp4" ? "video/mp4" : "video/webm"]: ["." + st.kind] } }] }); } catch (e) { if (e.name === "AbortError") throw Object.assign(e, { cancel: true }); } }
          result = sup.webcodecs ? await X.video(S.C, base) : await X.videoRealtime(S.C, base); fname = `${name}.${result.ext}`;
        } else if (st.kind === "png") { const stills = await X.stills(S.C, tg.w, tg.h, "image/png", (r) => onProgress({ ratio: r * 0.95 })); result = { blob: await X.zip(stills.map((s, i) => ({ name: `${String(i + 1).padStart(2, "0")}-${X.slug(NS.sceneLabel(s.item.s) || s.item.s.type)}.png`, data: s.blob }))) }; fname = `${name}-slides.zip`; }
        else if (st.kind === "pdf") { result = { blob: await X.pdf(S.C, tg.w, tg.h, (r) => onProgress({ ratio: r })) }; fname = `${name}.pdf`; }
        else if (st.kind === "html") { result = { blob: await X.html(S.C, tg.w, tg.h, (r) => onProgress({ ratio: r })) }; fname = `${name}-slideshow.html`; }
        else if (st.kind === "srt") { const txt = st.srt === "vtt" ? NS.toVTT(S.C) : st.srt === "chapters" ? X.chaptersText(S.C) : NS.toSRT(S.C); if (!txt.trim()) throw Object.assign(new Error("empty"), { code: "empty" }); result = { blob: new Blob(["\ufeff" + txt], { type: "text/plain;charset=utf-8" }) }; fname = `${name}.${st.srt === "chapters" ? "chapters.txt" : st.srt}`; }
        else if (st.kind === "script") { result = { blob: new Blob(["\ufeff" + X.script(S.C)], { type: "text/markdown;charset=utf-8" }) }; fname = `${name}-script.md`; }
        else if (st.kind === "still") { result = { blob: await Z.thumbBlob() }; fname = `${name}-frame.png`; }
        else if (st.kind === "nigar") { await S.save({ force: true }); location.href = `/api/projects/${S.id}/bundle/`; close(); return; }
        bar.style.width = "100%"; if (result.blob) { X.download(result.blob, fname); info.textContent = `✓ ${fname} · ${NS.fmtBytes(result.blob.size)}` + (result.codec ? ` · ${result.codec.toUpperCase()}${result.audio ? "/" + result.audio.toUpperCase() : ""}` : "") + (result.realtime ? " · " + t("realtime_note") : ""); } else info.textContent = "✓ " + t("saved_to_disk");
        cancel.replaceWith(h("button", { class: "btn btn-primary", onclick: () => close() }, t("close"))); NS.toast(t("export_done"), "ok");
      } catch (e) { if (e.cancel || e.name === "AbortError") { prog.hidden = true; NS.toast(t("export_cancelled")); } else { console.error(e); info.textContent = ""; NS.toast(e.code === "empty" ? t("srt_empty") : e.message === "no-video-codec" ? t("no_codec") : t("export_failed") + ": " + e.message, "err", 7000); prog.hidden = true; } go.disabled = false; }
    };
    const d = NS.dialog({ title: t("export"), icon: "download", width: 760, body: body, buttons: [{ label: t("close") }, { label: t("export_start"), kind: "primary", keep: true, onclick: run }] }); draw(); return d;
  };

  // ============================================================================ outline editor
  D.outline = () => {
    const ta = h("textarea", { class: "textarea code-in", rows: 20, style: { direction: "auto", textAlign: "start" } }); ta.value = NS.outline.stringify(S.P);
    const apply = (mode) => (close) => { const sc = NS.outline.parse(ta.value); if (!sc.length) { NS.toast(t("outline_empty"), "err"); return false; } S.mutate((P) => { if (mode === "replace") P.scenes = sc; else if (mode === "append") P.scenes.push(...sc); else P.scenes.splice(S.idx(S.sel) + 1, 0, ...sc); }); S.select(sc[0].id, { force: true }); NS.toast(t("scenes_added", { n: NS.digits(sc.length, L()) }), "ok"); };
    return NS.dialog({ title: t("edit_as_text"), icon: "text", width: 820, body: h("div", {}, h("p", { class: "muted small", style: { margin: "0 0 10px" } }, t("outline_help")), ta), buttons: [{ label: t("cancel") }, { label: t("insert_after"), onclick: apply("after") }, { label: t("append"), onclick: apply("append") }, { label: t("replace_all"), kind: "primary", onclick: async (c) => { if (!(await NS.confirm(t("replace_confirm")))) return false; return apply("replace")(c); } }] });
  };

  // ============================================================================ AI
  D.ai = () => {
    const inp = { topic: h("input", { class: "input", ph: "ai_topic_ph" }), minutes: h("input", { class: "input", type: "number", min: 1, max: 20, value: 2 }), audience: h("input", { class: "input", ph: "ai_audience_ph" }), notes: h("textarea", { class: "textarea", rows: 4, ph: "ai_notes_ph" }) }, st = h("p", { class: "small muted", style: { margin: 0 } });
    const run = async (close) => { const go = d.foot.lastChild; go.disabled = true; go.textContent = t("ai_working"); try { const r = await NS.api("/api/ai/outline/", { body: { topic: inp.topic.value, lang: S.P.lang, minutes: +inp.minutes.value || 2, audience: inp.audience.value, notes: inp.notes.value } }); const sc = r.scenes.map((s) => NS.normScene(s)); S.mutate((P) => P.scenes.splice(S.idx(S.sel) + 1, 0, ...sc)); S.select(sc[0].id, { force: true }); NS.toast(t("scenes_added", { n: NS.digits(sc.length, L()) }), "ok"); close(); } catch (e) { st.textContent = NS.err(e); go.disabled = false; go.textContent = t("ai_generate"); } };
    const d = NS.dialog({ title: t("ai_add"), icon: "wand", width: 640, body: h("div", { class: "col" }, h("p", { class: "muted small", style: { margin: 0 } }, t("ai_help")), h("div", { class: "field" }, h("label", { i18n: "ai_topic" }), inp.topic), h("div", { class: "row wrap" }, h("div", { class: "field grow" }, h("label", { i18n: "ai_audience" }), inp.audience), h("div", { class: "field", style: { width: "110px" } }, h("label", { i18n: "ai_minutes" }), inp.minutes)), h("div", { class: "field" }, h("label", { i18n: "ai_notes" }), inp.notes), st), buttons: [{ label: t("cancel") }, { label: t("ai_generate"), kind: "primary", keep: true, onclick: run }] });
  };

  // ============================================================================ versions
  D.versions = async () => {
    const list = h("div", { class: "col", style: { gap: "8px" } }), note = h("input", { class: "input", ph: "version_note" });
    const load = async () => { const r = await NS.api(`/api/projects/${S.id}/versions/`); list.replaceChildren(...(r.versions.length ? r.versions.map((v) => h("div", { class: "row card", style: { padding: "10px 14px", boxShadow: "none" } }, h("span", { class: "chip" + (v.auto ? "" : " acc") }, v.auto ? t("auto") : "★"), h("div", { class: "grow" }, h("b", { class: "small" }, v.note || v.title || t("untitled")), h("div", { class: "tiny muted" }, NS.fmtDate(v.created) + " · " + t("scenes_n", { n: NS.digits(v.scenes, L()) }))), h("button", { class: "btn btn-sm", onclick: async () => { if (!(await NS.confirm(t("restore_confirm")))) return; await S.save({ force: true }); await NS.api(`/api/projects/${S.id}/versions/${v.id}/restore/`, { method: "POST" }); S.setState("saved"); location.reload(); } }, t("restore")))) : [h("p", { class: "muted" }, t("no_versions"))])); };
    NS.dialog({ title: t("versions"), icon: "clock", width: 600, body: h("div", { class: "col" }, h("div", { class: "row" }, note, h("button", { class: "btn btn-primary", onclick: async () => { await S.save({ force: true }); await NS.api(`/api/projects/${S.id}/versions/`, { body: { note: note.value } }); note.value = ""; load(); NS.toast(t("version_saved"), "ok"); } }, t("save_version"))), list), buttons: [{ label: t("close") }] }); load();
  };

  // ============================================================================ shortcuts
  const SC = [["Space", "sc_play"], ["← / →", "sc_seek"], ["J / L", "sc_scene"], ["Ctrl+Z / Ctrl+Shift+Z", "sc_undo"], ["Ctrl+S", "sc_save"], ["Ctrl+K", "sc_palette"], ["Ctrl+D", "sc_dup"], ["Delete", "sc_delete"], ["Ctrl+E", "sc_export"], ["F5 / P", "sc_present"], ["G", "sc_guides"], ["M", "sc_mute"], ["?", "sc_help"], ["Alt+Arrows", "sc_nudge"]];
  D.shortcuts = () => NS.dialog({ title: t("shortcuts"), icon: "settings", width: 520, body: h("div", { class: "shortcuts" }, SC.flatMap(([k, d]) => [h("div", {}, t(d)), h("span", { class: "kbd" }, k)])), buttons: [{ label: t("close") }] });

  // ============================================================================ command palette
  D.palette = () => {
    const cmds = [...Object.keys(NS.SCENES).map((k) => ({ n: `${t("add")} · ${pickN(NS.SCENES[k].n)}`, k: NS.SCENES[k].icon, f: () => S.addScene(k) })),
      { n: t("it_library"), k: "📚", f: D.itLibrary }, { n: t("win_library"), k: "🪟", f: D.winLibrary }, { n: t("promo_library"), k: "🎬", f: D.promoLibrary }, { n: t("elec_library"), k: "⚡", f: D.elecLibrary }, { n: t("export"), k: "⤓", f: D.exportDlg }, { n: t("present"), k: "▶", f: () => NS.present && NS.present.open() }, { n: t("record_all"), k: "🎙", f: () => NS.narrate && NS.narrate.open({}) }, { n: t("edit_as_text"), k: "¶", f: D.outline }, { n: t("ai_add"), k: "✨", f: D.ai }, { n: t("versions"), k: "⏱", f: D.versions }, { n: t("media_library"), k: "🖼", f: D.media }, { n: t("auto_timing"), k: "⏲", f: D.autoTiming },
      ...["scene", "look", "audio", "project"].map((k) => ({ n: t("tab_" + k), k: "▣", f: () => NS.inspector.show(k) })), ...NS.THEME_ORDER.map((k) => ({ n: `${t("theme")} · ${pickN(NS.THEMES[k].n)}`, k: "🎨", f: () => { S.mutate((P) => { P.theme = { id: k, over: {} }; }); NS.loadFonts(S.fonts()).then(() => S.emit("redraw")); } })), { n: t("shortcuts"), k: "?", f: D.shortcuts }];
    const inp = h("input", { class: "input", ph: "palette_ph" }), res = h("div", { class: "res" }); let sel = 0, shown = [];
    const draw = () => { const q = inp.value.trim().toLowerCase(); shown = cmds.filter((c) => !q || c.n.toLowerCase().includes(q)).slice(0, 40); sel = Math.min(sel, Math.max(0, shown.length - 1)); res.replaceChildren(...shown.map((c, i) => h("button", { class: i === sel ? "on" : "", onclick: () => run(c) }, h("span", { style: { width: "24px", textAlign: "center" } }, c.k), c.n))); };
    const run = (c) => { d.close(); setTimeout(c.f, 30); };
    inp.oninput = () => { sel = 0; draw(); }; inp.onkeydown = (e) => { if (e.key === "ArrowDown") { sel = Math.min(shown.length - 1, sel + 1); draw(); e.preventDefault(); } else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } else if (e.key === "Enter" && shown[sel]) run(shown[sel]); };
    const d = NS.dialog({ title: false, class: "cmd", width: 620, body: h("div", {}, inp, res) }); draw(); inp.focus();
  };

  // ============================================================================ auto timing
  D.autoTiming = async () => {
    const n = S.P.scenes.filter((s) => s.narr && !(s.audio && s.audio.asset)).length; if (!n) { NS.toast(t("auto_timing_none"), ""); return; }
    if (!(await NS.confirm(t("auto_timing_confirm", { n: NS.digits(n, L()) })))) return;
    S.mutate((P) => { P.scenes.forEach((s) => { if (s.narr && !(s.audio && s.audio.asset)) { const words = s.narr.trim().split(/\s+/).length, est = Math.round((words / 2.5 + 1.2) * 10) / 10, def = NS.SCENES[s.type].dur(s.data); s.dur = Math.max(est, Math.round(def * 10) / 10); } }); }); NS.toast(t("auto_timing_done"), "ok");
  };

  // ============================================================================ TTS (optional server voices)
  let ttsInfo = { tts: false, voices: {} };
  NS.ttsReady = () => ttsInfo.tts && (ttsInfo.voices[S.P && S.P.lang] || []).length > 0;
  NS.loadTTS = async () => { try { ttsInfo = await NS.api("/api/ai/status/"); } catch (e) {} return ttsInfo; };
  NS.tts = { open(o = {}) {
    const voices = ttsInfo.voices[S.P.lang] || []; if (!voices.length) { NS.toast(t("tts_none_for_lang"), "err"); return; }
    const vs = h("select", { class: "select" }, voices.map((v) => h("option", { value: v.id }, v.name))), sp = h("input", { type: "range", min: 0.7, max: 1.4, step: 0.05, value: 1 }), st = h("p", { class: "small muted", style: { margin: 0 } }), bar = h("div", { class: "progress" }, h("i"));
    // v1.3.2 — smart batch voice-over: skips scenes that are already voiced and unchanged (and never overwrites a recorded voice unless
    // asked), retries transient failures, keeps going after one scene fails, runs 2 requests at a time, really stops on Cancel and
    // applies everything as ONE undo step.
    let cancelled = false;
    const onlyNew = h("input", { type: "checkbox", checked: true }), onlyRow = o.only ? null : h("label", { class: "row small", style: { gap: "8px", alignItems: "flex-start", cursor: "pointer" } }, onlyNew, h("span", { i18n: "tts_only_new" }));
    const run = async (close) => {
      const single = !!o.only, newOnly = !single && onlyNew.checked, ids = single ? [o.only] : S.P.scenes.filter((s) => s.narr).map((s) => s.id);
      if (!ids.length) { NS.toast(t("no_narration"), "err"); return false; }
      const mk = (s) => `${vs.value}|${(+sp.value).toFixed(2)}|${NS.stripMarkup(s.narr)}`, todo = []; let skipped = 0;
      for (const id of ids) { const s = S.scene(id), text = NS.stripMarkup(s.narr).trim(), au = s.audio;
        if (!text || (newOnly && au && au.asset && (!au.tts || au.tts === mk(s)))) { skipped++; continue; } todo.push({ id, text, key: mk(s) }); }
      if (!todo.length) { NS.toast(t("tts_nothing_new"), "ok", 4000); return false; }
      const go = d.foot.lastChild, done = new Map(), failed = []; let next = 0, fin = 0, fatal = null; go.disabled = true; bar.firstChild.style.width = "0%";
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const one = async (job) => { for (let k = 1; k <= 3; k++) { if (cancelled) return null;
        try { return await NS.api("/api/tts/", { body: { text: job.text, voice: vs.value, speed: +sp.value } }); }
        catch (e) { if (k === 3 || !(e && (e.code === "network" || e.code === "tts_failed"))) throw e; await wait(700 * k); } } return null; };
      const worker = async () => { while (!cancelled && !fatal) { const job = todo[next++]; if (!job) return; st.textContent = `${Math.min(fin + 1, todo.length)}/${todo.length} — ${NS.sceneLabel(S.scene(job.id))}`;
        try { const r = await one(job); if (r) { const a = NS.addAsset(r); if (!a.dur) { const buf = await NS.audio.load(a.id); a.dur = buf ? buf.duration : 0; } done.set(job.id, { a, key: job.key }); } }
        catch (e) { if (e && (e.code === "not_configured" || e.message === "auth")) fatal = e; else failed.push(job.id); }
        fin++; bar.firstChild.style.width = (fin / todo.length) * 100 + "%"; } };
      await Promise.all([worker(), worker()]);
      if (done.size) { S.mutate((P) => { for (const [id, v] of done) { const sc = P.scenes.find((x) => x.id === id); if (sc) sc.audio = { asset: v.a.id, vol: sc.audio && sc.audio.vol != null ? sc.audio.vol : 1, offset: 0, fit: true, dur: v.a.dur, tts: v.key }; } }); Z.invalidateAudio(); NS.inspector.render(); }
      if (cancelled) return;
      if (fatal) { st.textContent = NS.err(fatal); NS.toast(NS.err(fatal), "err", 6000); go.disabled = false; return; }
      NS.toast(t("tts_summary", { ok: NS.digits(done.size, L()), skip: NS.digits(skipped, L()), fail: NS.digits(failed.length, L()) }), failed.length ? "err" : "ok", 5000);
      if (failed.length) { st.textContent = t("tts_failed_n", { n: NS.digits(failed.length, L()) }); go.disabled = false; return; }
      close();
    };
    const d = NS.dialog({ title: t("gen_voice"), icon: "wand", width: 480, body: h("div", { class: "col" }, h("p", { class: "muted small", style: { margin: 0 } }, t("tts_help")), h("div", { class: "field" }, h("label", { i18n: "voice" }), vs), h("div", { class: "field" }, h("label", { i18n: "speed" }), sp), onlyRow, bar, st), onclose: () => { cancelled = true; }, buttons: [{ label: t("cancel") }, { label: t("generate"), kind: "primary", keep: true, onclick: run }] });
  } };

  // ============================================================================ IT library
  /** the shared library window (IT library, Windows library): categories, search, live thumbnails, insert after the current scene.
      o = { cats, items(), title, help, scenes(p, lang, ver), versions } — with `versions` a Windows 11 / Windows 10 switch filters and adapts the lessons */
  function libraryDialog(o) {
    const vlist = o.versions === true ? [["11", "Windows 11"], ["10", "Windows 10"]] : o.versions || null, vkey = o.verKey || "libVer"; let cat = "all", q = "", ver = vlist ? (vlist.some((x) => x[0] === NS[vkey]) ? NS[vkey] : vlist[0][0]) : null; const lang = S.P.lang, grid = h("div", { class: "itgrid" }), tabs = h("div", { class: "tabs" }), verBar = vlist ? h("div", { class: "seg", style: { marginBottom: "10px", flexWrap: "wrap" } }) : null, search = h("input", { class: "input", ph: "search_library", style: { maxWidth: "280px", marginBottom: "12px" } });
    const queue = []; let busy = false; const pump = () => { if (busy || !queue.length) return; busy = true; setTimeout(() => { const job = queue.shift(); try { job(); } catch (e) {} busy = false; pump(); }, 15); };
    /** search ignores case, spaces, hyphens, ZWNJ and the Arabic/Persian letter variants, and looks in all three languages and the id ("wifi" finds "Wi-Fi") */
    const norm = (s) => String(s || "").toLowerCase().replace(/[\u200c\s\-_.،,]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
    const build = (p) => o.scenes(p, lang, ver);
    const paint = (p, cv) => queue.push(() => { const sc = build(p); if (!sc.length) return; const Pm = Object.assign({}, S.P, { scenes: [sc[0]], fade: { in: 0, out: 0 }, captions: { burn: false }, brand: { show: false }, live: { on: false } }), C = NS.compile(Pm), it = C.items[0], W = 440, H = Math.round((W * S.P.format.h) / S.P.format.w); cv.width = W; cv.height = H; NS.renderFrame(cv.getContext("2d"), C, it.dur * 0.9, { W, H, captions: false }); });
    const insert = (p) => { const sc = build(p); if (!sc.length) return; S.mutate((P) => P.scenes.splice(Math.max(0, S.idx(S.sel) + 1), 0, ...sc)); S.select(sc[0].id, { force: true }); NS.toast(t("scenes_added", { n: NS.digits(sc.length, L()) }), "ok"); d.close(); };
    const draw = () => {
      if (verBar) verBar.replaceChildren(...vlist.map(([k, l]) => h("button", { class: ver === k ? "on" : "", onclick: () => { ver = k; NS[vkey] = k; draw(); } }, l)));
      tabs.replaceChildren(...[["all", t("cat_all")], ...o.cats.map(([k, n]) => [k, pickN(n)])].map(([k, l]) => h("button", { class: cat === k ? "on" : "", onclick: () => { cat = k; draw(); } }, l)));
      const nq = norm(q), list = o.items().filter((p) => (cat === "all" || p.cat === cat) && (!ver || p.vers.includes(ver)) && (!nq || norm([p.id, ...Object.values(p.n), ...Object.values(p.d)].join(" ")).includes(nq))); queue.length = 0;
      grid.replaceChildren(...(list.length ? list.map((p) => { const cv = h("canvas", { style: { width: "100%", display: "block", background: "var(--bg2)" } }); paint(p, cv); return h("button", { class: "tpl", onclick: () => insert(p) }, h("div", { class: "art", style: { height: "auto", padding: 0, display: "block" } }, cv), h("div", { class: "bd" }, h("b", {}, p.ic + "  " + pickN(p.n)), h("span", {}, pickN(p.d)))); }) : [h("p", { class: "muted", style: { gridColumn: "1/-1", textAlign: "center" } }, t("no_match"))])); pump();
    };
    let appTimer = 0; const appBar = o.app ? h("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", margin: "0 0 12px" } }, ...[["name", "promo_app_name", 200], ["tag", "promo_app_tag", 300], ["url", "promo_app_url", 180]].map(([f, ph, w]) => { const i = h("input", { class: "input", ph, value: (NS.libApp && NS.libApp[f]) || "", style: { maxWidth: w + "px" } }); i.oninput = () => { NS.libApp = Object.assign({ name: "", tag: "", url: "" }, NS.libApp, { [f]: i.value.trim() }); clearTimeout(appTimer); appTimer = setTimeout(draw, 350); }; return i; })) : null;
    search.oninput = () => { q = search.value.trim(); draw(); };
    const d = NS.dialog({ title: o.title, icon: o.icon || "book", width: 1040, body: h("div", {}, h("p", { class: "muted small", style: { margin: "0 0 10px" } }, o.help), appBar, verBar, search, tabs, grid), buttons: [{ label: t("close") }] }); draw(); return d;
  }
  D.itLibrary = () => libraryDialog({ cats: NS.IT_CATS, items: () => NS.IT_LIBRARY, title: t("it_library"), help: t("it_library_help"), scenes: (p, l) => NS.itScenes(p.id, l) });
  D.promoLibrary = () => { const ix = { fa: 0, ku: 1, en: 2 }[S.P.lang] ?? 2; return libraryDialog({ cats: NS.PROMO_CATS, items: () => NS.PROMO_LIBRARY, title: t("promo_library"), help: t("promo_library_help"), icon: "play", app: true, verKey: "promoPlat", versions: NS.PROMO_PLATS.map((k) => [k, NS.promo.PLAT[k].g + " " + NS.promo.PLAT[k].n[ix]]), scenes: (p, l, v) => NS.promoScenes(p.id, l, v) }); };
  D.elecLibrary = () => libraryDialog({ cats: NS.ELEC_CATS, items: () => NS.ELEC_LIBRARY, title: t("elec_library"), help: t("elec_library_help"), icon: "play", scenes: (p, l) => NS.elecScenes(p.id, l) });
  D.winLibrary = () => libraryDialog({ cats: NS.WIN_CATS, items: () => NS.WIN_LIBRARY, title: t("win_library"), help: t("win_library_help"), icon: "monitor", versions: true, scenes: (p, l, v) => NS.winScenes(p.id, l, v) });

  // ============================================================================ media library
  /** deletes an unused file at once; a file that projects still use needs a second, explicit confirmation */
  async function removeAsset(a) {
    if (!(await NS.confirm(t("delete_asset_confirm", { name: a.name }), { danger: true, ok: t("delete") }))) return false;
    const url = `/api/assets/${a.id}/`;
    try {
      await S.save(); // the server can only check what has been saved
      try { await NS.api(url, { method: "DELETE" }); }
      catch (e) {
        if (e.code !== "in_use") throw e;
        const line = (key, list) => (list.length ? t(key, { list: list.slice(0, 5).join("، ") + (list.length > 5 ? "…" : "") }) + " " : "");
        const msg = line("asset_used", e.data.projects) + line("asset_used_history", e.data.history) + t("asset_force_warn");
        if (!(await NS.confirm(msg, { danger: true, ok: t("delete_anyway") }))) return false;
        await NS.api(url + "?force=1", { method: "DELETE" });
      }
    } catch (e) { NS.toast(NS.err(e), "err"); return false; }
    return true;
  }
  D.media = () => {
    const grid = h("div", { class: "assets" }), file = h("input", { type: "file", hidden: true, multiple: true, accept: "image/*,audio/*,video/mp4,video/webm,video/quicktime" });
    const show = () => { const list = [...S.assets.values()].sort((a, b) => b.id - a.id); grid.replaceChildren(...(list.length ? list.map((a) => h("div", { class: "asset", style: { cursor: "default" } }, a.kind === "image" ? h("img", { src: a.url, loading: "lazy", alt: a.name }) : a.kind === "video" ? h("div", {}, h("video", { src: a.url + "#t=0.1", preload: "metadata", muted: true, playsinline: true, style: { width: "100%", height: "92px", objectFit: "cover", borderRadius: "6px", background: "#000" } }), h("div", { class: "tiny ltr" }, NS.fmtTime(a.dur || 0))) : h("div", {}, NS.icon("music", 28), h("div", { class: "tiny ltr" }, NS.fmtTime(a.dur || 0))), h("div", { class: "nm" }, a.name), h("button", { class: "btn btn-sm btn-icon btn-danger", style: { position: "absolute", top: "6px", insetInlineEnd: "6px" }, tip: "delete", onclick: async () => { if (await removeAsset(a)) { S.assets.delete(a.id); NS.img.forget(a.id); NS.audio.forget(a.id); NS.vid.forget(a.id); show(); } } }, NS.icon("trash", 14)))) : [h("p", { class: "muted", style: { gridColumn: "1/-1", textAlign: "center" } }, t("no_assets"))])); };
    file.onchange = async () => { await NS.uploadFiles([...file.files].filter((f) => f.type.startsWith("image/")), "image"); await NS.uploadFiles([...file.files].filter((f) => f.type.startsWith("audio/")), "audio"); await NS.uploadFiles([...file.files].filter((f) => f.type.startsWith("video/")), "video"); show(); };
    NS.dialog({ title: t("media_library"), icon: "image", width: 780, body: h("div", {}, h("div", { class: "row", style: { marginBottom: "12px" } }, h("button", { class: "btn btn-primary btn-sm", onclick: () => file.click() }, NS.icon("upload", 14), t("upload")), file), grid), buttons: [{ label: t("close") }] }); show();
  };
})();
