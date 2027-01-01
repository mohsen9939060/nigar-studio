/* ===========================================================================
   Nigar Studio — timeline: compile scenes, transitions, render a frame at any time
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, N } = NS;

  NS.TRANSITIONS = {
    cut: { n: N("برش", "بڕین", "Cut") }, fade: { n: N("محو", "تواندنەوە", "Crossfade") },
    slideL: { n: N("لغزش به چپ", "خزین بۆ چەپ", "Slide left") }, slideR: { n: N("لغزش به راست", "خزین بۆ ڕاست", "Slide right") },
    slideU: { n: N("لغزش به بالا", "خزین بۆ سەر", "Slide up") }, slideD: { n: N("لغزش به پایین", "خزین بۆ خوارەوە", "Slide down") },
    wipe: { n: N("پاک‌کن", "سڕینەوە", "Wipe") }, zoom: { n: N("زوم", "نزیکبوونەوە", "Zoom") }, circle: { n: N("دایره", "بازنە", "Circle reveal") },
    split: { n: N("دو نیمه", "دوو نیوە", "Split") }, blinds: { n: N("پرده‌ای", "پەردەیی", "Blinds") }, flash: { n: N("درخشش", "درەوشانەوە", "Flash") },
  };
  NS.CAMS = { none: N("ثابت", "جێگیر", "Static"), slow: N("زوم آرام", "زووم ئارام", "Slow zoom"), push: N("زوم عمیق", "زووم قووڵ", "Push-in"), drift: N("حرکت ملایم", "جوڵەی نەرم", "Drift") };

  // ---- normalize a scene (AI output, imports, old projects) so rendering can never break -------------------------------------
  const deepFill = (dst, src) => { for (const k in src) { if (dst[k] === undefined || dst[k] === null) dst[k] = NS.clone(src[k]); else if (src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && typeof dst[k] === "object") deepFill(dst[k], src[k]); } return dst; };
  NS.deepFill = deepFill;
  function normFields(fields, data, def) {
    for (const f of fields) {
      const k = f.k; if (!(k in def)) continue; let v = data[k];
      if (f.t === "text" || f.t === "area" || f.t === "code" || f.t === "emoji") data[k] = v === undefined || v === null ? def[k] : String(v);
      else if (f.t === "num" && f.oneBased) { /* stored 0-based; clamped by the scene branch */ }
      else if (f.t === "num") { const n = Number(v); data[k] = isFinite(n) ? n : def[k]; if (f.min !== undefined) data[k] = Math.max(f.min, data[k]); if (f.max !== undefined) data[k] = Math.min(f.max, data[k]); }
      else if (f.t === "bool") data[k] = v === undefined ? def[k] : !!v;
      else if (f.t === "sel") { const ok = (f.opts || []).some((o) => o[0] === v); data[k] = ok ? v : def[k]; }
      else if (f.t === "list") { let a = Array.isArray(v) ? v : []; if (f.max) a = a.slice(0, f.max); a = a.slice(0, 60); data[k] = a.map((it) => (f.of === "str" ? String(it ?? "") : normFields(f.of, deepFill(it && typeof it === "object" ? it : {}, f.add ? f.add() : {}), f.add ? f.add() : {}))); }
      else if (f.t === "obj") data[k] = normFields(f.of, deepFill(v && typeof v === "object" ? v : {}, NS.clone(def[k])), def[k]);
    }
    return data;
  }
  NS.normScene = (raw) => {
    raw = raw && typeof raw === "object" ? raw : {}; const type = NS.SCENES[raw.type] ? raw.type : "text", def = NS.SCENES[type], base = def.def(), data = raw.data && typeof raw.data === "object" ? raw.data : {};
    const d = {}; for (const k in base) d[k] = data[k] !== undefined ? data[k] : NS.clone(base[k]);
    if (type === "chart") { d.labels = (Array.isArray(data.labels) ? data.labels : base.labels).map(String).slice(0, 24); d.series = (Array.isArray(data.series) && data.series.length ? data.series : base.series).slice(0, 6).map((s) => ({ name: String((s && s.name) || ""), values: d.labels.map((_, i) => +((s && s.values && s.values[i]) || 0) || 0), color: s && s.color })); }
    if (type === "table") { d.head = (Array.isArray(data.head) ? data.head : base.head).map(String).slice(0, 8); d.rows = (Array.isArray(data.rows) ? data.rows : base.rows).slice(0, 30).map((r) => (Array.isArray(r) ? r : []).slice(0, 8).map((c) => String(c ?? ""))); }
    if (type === "quiz") { d.opts = (Array.isArray(d.opts) ? d.opts : []).map(String).slice(0, 6); d.ans = clamp(Math.round(+d.ans || 0), 0, Math.max(0, d.opts.length - 1)); }
    if (type === "canvas") d.els = Array.isArray(d.els) ? d.els.filter((e) => e && NS.canvasEl(e.k)).map((e) => deepFill(e, NS.canvasEl(e.k))) : [];
    if (type !== "canvas" && type !== "chart" && type !== "table") normFields(def.fields || [], d, base);
    return { id: raw.id || NS.uid(), type, dur: +raw.dur > 0 ? +raw.dur : 0, data: d, cap: String(raw.cap || ""), narr: String(raw.narr || ""), note: String(raw.note || ""), tx: raw.tx || null, anim: Object.assign({ speed: 1 }, raw.anim || {}), bg: raw.bg || { mode: "look" }, audio: raw.audio || null, hidden: !!raw.hidden, lv: ["full", "corner", "split", "off"].includes(raw.lv) ? raw.lv : "" };
  };

  // ---- compile --------------------------------------------------------------------------------------------------------------
  // narration timing: a scene must stay on screen long enough for its script (same 2 words/s as docs/SCENE_SYNTAX.md)
  NS.NARR_WPS = 2;
  // "[>]" in a narration script marks the word at which the next list item appears. It is never shown or spoken.
  const MARK = /\[>\]/;
  NS.narrText = (v) => { const s = String(v || ""); return MARK.test(s) ? s.split(MARK).join(" ").replace(/[ \t]{2,}/g, " ").trim() : s; };
  /** position of every mark as a share (0..1) of the spoken words */
  NS.narrMarks = (v) => { const n = String(v || "").split(MARK).map((p) => p.split(/\s+/).filter(Boolean).length), total = n.reduce((a, b) => a + b, 0); let acc = 0; return n.slice(0, -1).map((c) => (total ? (acc += c) / total : 0)); };
  /** time of item i (scene seconds): its mark, the usual step after the last mark, or the usual timing without marks */
  NS.revealAt = (at, i, start, step) => (!at ? start + i * step : i < at.length ? at[i] : at[at.length - 1] + (i - at.length + 1) * step);
  NS.TYPE_RATE = 0.4; // on-screen typing speed (1 = the original speed): terminal, code and cursor tutorials
  NS.narrDur = (s) => { const words = NS.narrText(s.narr).trim().split(/\s+/).filter(Boolean).length, def = NS.SCENES[s.type].dur(s.data); return Math.round(Math.max(def, words ? words / NS.NARR_WPS + 1.2 : 0) * 10) / 10; };
  NS.sceneDur = (s) => { const def = NS.SCENES[s.type]; if (!def) return 3; if (s.audio && s.audio.fit && s.audio.dur) return s.audio.dur + 0.6; return s.dur > 0 ? s.dur : Math.round(def.dur(s.data || def.def()) * 10) / 10; };
  NS.compile = (P) => {
    NS.lang = P.lang || "fa"; NS.numerals = P.numerals || "auto";
    const theme = NS.resolveTheme(P.theme, P.lang), items = []; let prevEnd = 0, sec = 0;
    (P.scenes || []).forEach((s) => {
      const def = NS.SCENES[s.type]; if (!def || s.hidden) return; if (s.type === "section") sec++;
      const dur = NS.sceneDur(s), tx = items.length ? s.tx || P.defaultTx || { type: "fade", dur: 0.7 } : { type: "cut", dur: 0 };
      const td = tx.type === "cut" ? 0 : Math.min(tx.dur || 0.7, items.length ? items[items.length - 1].dur * 0.5 : 0, dur * 0.5), start = items.length ? prevEnd - td : 0;
      items.push({ s, def, i: items.length, dur, start, end: start + dur, tx: { type: tx.type, dur: td }, cache: {}, secNo: sec }); prevEnd = start + dur;
    });
    const total = items.length ? items[items.length - 1].end : 0;
    return { items, total, theme, look: theme, lang: P.lang || "fa", P };
  };
  /** sound-effect cues on the global timeline */
  NS.cues = (C) => {
    const out = [];
    C.items.forEach((it) => { if (it.i && it.tx.type !== "cut") out.push({ t: it.start + it.tx.dur * 0.15, k: it.tx.type === "flash" ? "ding" : "whoosh" }); const at = NS.marksOf(it), base = it.start + (at ? 0 : (it.i ? it.tx.dur : 0) * 0.5); if (it.def.cues && !(it.s.type === "title" && false)) it.def.cues(it.s.data, it.dur, at).forEach((c) => { if (c.t < it.dur - 0.1) out.push({ t: base + c.t, k: c.k }); }); });
    return out.sort((a, b) => a.t - b.t);
  };

  // ---- rendering ---------------------------------------------------------------------------------------------------------------
  function sceneTheme(item, k) {
    const bg = item.s.bg; if (!bg || bg.mode === "look" || !bg.mode) return k; const k2 = Object.assign({}, k);
    if (bg.mode === "solid" || bg.mode === "gradient") { k2.bg = [bg.c1 || k.bg[0], bg.mode === "solid" ? bg.c1 || k.bg[0] : bg.c2 || k.bg[1]]; k2.bgStyle = bg.mode; const dark = NS.luma(k2.bg[0]) < 0.35; if (dark !== k.dark) { k2.dark = dark; k2.ink = dark ? "#f3f6ff" : "#111827"; k2.muted = dark ? "#a9b4cf" : "#566079"; k2.surface = dark ? NS.mix(k2.bg[0], "#ffffff", 0.08) : "#ffffff"; k2.chip = (h) => NS.chip(h, dark); k2.good = dark ? "#3ddc97" : "#0f9d6a"; k2.bad = dark ? "#ff6b81" : "#d93a4a"; } }
    if (bg.mode === "style" && bg.style) k2.bgStyle = bg.style;
    if (bg.mode === "image" && bg.asset) { k2.bgAsset = bg.asset; k2.bgDim = bg.dim ?? 0.4; const dark = (bg.dim ?? 0.4) > 0.3 && !k.dark ? false : k.dark; k2.dark = dark; }
    return k2;
  }
  function cam(ctx, item, T, E, P) {
    const mode = (item.s.anim && item.s.anim.cam) || P.cam || "slow"; if (mode === "none") return; const q = clamp(T / Math.max(item.dur, 0.5)), cx = E.W / 2, cy = E.H / 2;
    const s = mode === "push" ? 1 + 0.075 * q : mode === "drift" ? 1.03 : 1 + 0.032 * q; ctx.translate(cx, cy); ctx.scale(s, s); if (mode === "drift") ctx.translate(lerp(-0.012, 0.012, q) * E.W, 0); ctx.translate(-cx, -cy);
  }
  let LIVE = null;      // the live-background settings while a frame is being drawn (null = normal backgrounds)
  /** with a live background, scenes are transparent — except those that were given a background of their own */
  const ownsBg = (item) => { const m = item.s.bg && item.s.bg.mode; return !m || m === "look" ? false : true; };
  /** draws one scene. With a live background its layout may give it only PART of the frame (split): it is then rendered as if that part were its own screen */
  function drawScene(ctx, item, T, C, W, H, E) {
    const lay = LIVE ? NS.live.layoutFor(LIVE, item, W, H, C.lang) : null, vp = lay && lay.vp;
    if (vp && (vp.w !== W || vp.h !== H)) { ctx.save(); ctx.beginPath(); ctx.rect(vp.x, vp.y, vp.w, vp.h); ctx.clip(); ctx.translate(vp.x, vp.y); paintScene(ctx, item, T, C, vp.w, vp.h, NS.env(vp.w, vp.h), lay); ctx.restore(); }
    else paintScene(ctx, item, T, C, W, H, E, lay);
  }
  function paintScene(ctx, item, T, C, W, H, E, lay) {
    const transparent = !!lay && lay.mode === "full" && !ownsBg(item), k0 = sceneTheme(item, C.theme), k = transparent ? NS.live.theme(k0, LIVE) : k0, speed = (item.s.anim && item.s.anim.speed) || 1;
    ctx.save(); if (!transparent) NS.drawBackground(ctx, E, k, item.start + T, k.bgStyle);
    const S = { E, k, d: item.s.data, lang: C.lang, rtl: C.lang !== "en", es: (item.s.anim && item.s.anim.style) || C.P.enter || "rise", dur: item.dur, sc: item.s, item };
    S.cache = (key, fn) => { const kk = `${W}x${H}|${key}`; return item.cache[kk] !== undefined ? item.cache[kk] : (item.cache[kk] = fn()); };
    const at = NS.marksOf(item); S.at = at && at.map((v) => v * speed);
    ctx.save(); cam(ctx, item, Math.max(0, T), E, C.P);
    try { item.def.render(ctx, Math.max(0, T) * speed, S); } catch (e) { if (!item.warned) { item.warned = true; console.error("scene", item.s.type, e); } }
    ctx.restore(); ctx.restore();
  }
  const TR = {
    fade: (ctx, A, B, q, W, H) => { ctx.drawImage(A.c, 0, 0, W, H, 0, 0, W, H); ctx.globalAlpha = ease.soft(q); ctx.drawImage(B.c, 0, 0, W, H, 0, 0, W, H); ctx.globalAlpha = 1; },
    slide: (ctx, A, B, q, W, H, dx, dy) => { const e = ease.io(q); ctx.drawImage(A.c, 0, 0, W, H, -dx * W * e, -dy * H * e, W, H); ctx.drawImage(B.c, 0, 0, W, H, dx * W * (1 - e), dy * H * (1 - e), W, H); },
    wipe: (ctx, A, B, q, W, H) => { ctx.drawImage(A.c, 0, 0, W, H, 0, 0, W, H); const e = ease.io(q), edge = W * 0.18, front = lerp(-edge, W, e), L = NS.layer("tw", W, H), lx = L.x; lx.drawImage(B.c, 0, 0, W, H, 0, 0, W, H); lx.globalCompositeOperation = "destination-in"; const g = lx.createLinearGradient(W - front + edge, 0, W - front, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000"); lx.fillStyle = g; lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = "source-over"; ctx.drawImage(L.c, 0, 0, W, H, 0, 0, W, H); },
    zoom: (ctx, A, B, q, W, H) => { const e = ease.io(q); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + e * 0.25, 1 + e * 0.25); ctx.globalAlpha = 1 - e; ctx.drawImage(A.c, 0, 0, W, H, -W / 2, -H / 2, W, H); ctx.restore(); ctx.save(); ctx.translate(W / 2, H / 2); const s = 0.86 + 0.14 * e; ctx.scale(s, s); ctx.globalAlpha = e; ctx.drawImage(B.c, 0, 0, W, H, -W / 2, -H / 2, W, H); ctx.restore(); ctx.globalAlpha = 1; },
    circle: (ctx, A, B, q, W, H) => { ctx.drawImage(A.c, 0, 0, W, H, 0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, ease.io(q) * Math.hypot(W, H) * 0.52, 0, 6.283); ctx.clip(); ctx.drawImage(B.c, 0, 0, W, H, 0, 0, W, H); ctx.restore(); },
    flash: (ctx, A, B, q, W, H) => { ctx.drawImage((q < 0.5 ? A : B).c, 0, 0, W, H, 0, 0, W, H); const a = 1 - Math.abs(q - 0.5) * 2; ctx.fillStyle = `rgba(255,255,255,${a * 0.85})`; ctx.fillRect(0, 0, W, H); },
    split: (ctx, A, B, q, W, H) => { ctx.drawImage(B.c, 0, 0, W, H, 0, 0, W, H); const e = ease.io(q), hw = W / 2; ctx.drawImage(A.c, 0, 0, hw, H, -hw * e, 0, hw, H); ctx.drawImage(A.c, hw, 0, hw, H, hw + hw * e, 0, hw, H); },
    blinds: (ctx, A, B, q, W, H) => { ctx.drawImage(A.c, 0, 0, W, H, 0, 0, W, H); const n = 8, e = ease.io(q), bw = W / n; for (let i = 0; i < n; i++) { const w = bw * e; ctx.drawImage(B.c, i * bw + (bw - w) / 2, 0, w, H, i * bw + (bw - w) / 2, 0, w, H); } },
  };
  function composite(ctx, tx, A, B, q, W, H) { const m = { slideL: [1, 0], slideR: [-1, 0], slideU: [0, 1], slideD: [0, -1] }[tx.type]; if (m) TR.slide(ctx, A, B, q, W, H, m[0], m[1]); else (TR[tx.type] || TR.fade)(ctx, A, B, q, W, H); }
  /** t = seconds on the timeline; o = {W, H, guides, captions} */
  NS.renderFrame = (ctx, C, t, o) => {
    NS.lang = C.lang; NS.numerals = C.P.numerals || "auto"; const W = o.W, H = o.H, E = NS.env(W, H), k = C.theme, items = C.items;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.setLineDash([]); ctx.shadowColor = "transparent";
    const lv = NS.live.cfg(C.P); LIVE = lv.on && o.live !== false ? lv : null; const FULL = { rect: { x: 0, y: 0, w: W, h: H, r: 0 }, alpha: 1, mode: "full" };
    if (!items.length) { if (LIVE) { ctx.fillStyle = k.bg[0]; ctx.fillRect(0, 0, W, H); NS.live.paint(ctx, t, FULL, LIVE); } else NS.drawBackground(ctx, E, k, t, k.bgStyle); ctx.restore(); return; }
    t = clamp(t, 0, Math.max(0, C.total - 1e-4)); const act = items.filter((it) => t >= it.start && t < it.end), two = act.length >= 2, A = two ? act[0] : null, B = two ? act[act.length - 1] : act[0] || items[items.length - 1];
    const q = two ? clamp((t - B.start) / Math.max(B.tx.dur, 1e-6)) : 0, pl = LIVE ? NS.live.plan(LIVE, two ? [A, B] : [B], ease.io(q), W, H, C.lang) : null;
    if (pl) { ctx.fillStyle = k.bg[0]; ctx.fillRect(0, 0, W, H); if (pl.under > 0.003) NS.live.paint(ctx, t, Object.assign({}, FULL, { alpha: Math.min(1, pl.under) }), LIVE); }      // the full-frame video lives UNDER the scenes
    if (two) { const LA = NS.layer("A", W, H), LB = NS.layer("B", W, H); drawScene(LA.x, A, t - A.start, C, W, H, E); drawScene(LB.x, B, t - B.start, C, W, H, E); composite(ctx, B.tx, LA, LB, q, W, H); }
    else drawScene(ctx, B, t - B.start, C, W, H, E);
    if (pl) pl.over.forEach((v) => NS.live.paint(ctx, t, v, LIVE));      // corner / split videos sit ON TOP of the scenes
    overlays(ctx, C, t, o, E, pl && pl.capVp); ctx.restore();
  };
  function overlays(ctx, C, t, o, E, vp) {
    const P = C.P, k = C.theme, u = E.u, W = E.W, H = E.H, cvp = vp && (vp.w !== W || vp.h !== H) ? vp : null;      // captions stay inside the part of the frame the scene uses
    if (P.captions && P.captions.burn && o.captions !== false) {
      const cue = NS.captionCues(C).find((c) => t >= c.start && t < c.end);
      if (cue) { const Ec = cvp ? NS.env(cvp.w, cvp.h) : E, Wc = cvp ? cvp.w : W, Hc = cvp ? cvp.h : H, uc = Ec.u, cs = P.captions, size = (Ec.tall ? 44 : 50) * uc * (cs.size || 1), L = NS.fit(ctx, cue.text, Wc - Ec.m * 3.2, Hc * 0.22, size, { fam: k.F.body, w: 700, lh: 1.35, min: 16 * uc }), a = NS.pulse(t, cue.start, cue.start + 0.25, cue.end - 0.25, cue.end, ease.lin), h = L.h + 28 * uc, bw = L.w + 56 * uc, by = cs.pos === "top" ? Ec.m * 1.4 : cs.pos === "middle" ? Hc / 2 - h / 2 : Hc - Ec.m * (Ec.tall ? 3.6 : 1.5) - h; ctx.save(); if (cvp) ctx.translate(cvp.x, cvp.y); ctx.globalAlpha *= a; if (cs.style === "pill") NS.panel(ctx, Wc / 2 - bw / 2, by, bw, h, 22 * uc, { fill: "rgba(6,8,14,.72)" }); NS.drawLayout(ctx, L, Wc / 2, by + 14 * uc, { align: "center", color: "#ffffff", strong: "#ffd166", stroke: cs.style === "outline" ? { w: L.size * 0.14, c: "rgba(0,0,0,.85)" } : null, shadow: cs.style === "shadow" ? { c: "rgba(0,0,0,.85)", b: 12 * uc, y: 3 * uc } : null }); ctx.restore(); }
    }
    const b = P.brand;
    if (b && b.show) {
      const text = b.text || "", size = 26 * u, pos = b.pos || "br", mg = E.m * 0.75, img = b.asset ? NS.img.get(b.asset) : null, ih = 56 * u, iw = img ? (img.naturalWidth / img.naturalHeight) * ih : 0, tw = text ? NS.measure(ctx, text, 700, size, k.F.body) : 0, gap = img && text ? 14 * u : 0, mk = !img && b.mark ? 50 * u : 0, w = iw + gap + tw + mk;
      const x = pos.includes("l") ? mg : pos.includes("r") ? W - mg - w : (W - w) / 2, y = pos.includes("t") ? mg + 28 * u : H - mg;
      ctx.save(); ctx.globalAlpha *= b.opacity ?? 0.75; if (img) ctx.drawImage(img, x, y - ih * 0.7, iw, ih); else if (mk) NS.kit.mark(ctx, x + 18 * u, y - 9 * u, 22 * u, k, 1);
      if (text) NS.text(ctx, text, x + iw + gap + mk + tw / 2, y, size, { w: 700, fam: k.F.body, color: k.ink, rtl: NS.isRTL(text), shadow: { c: "rgba(0,0,0,.2)", b: 4 * u } }); ctx.restore();
    }
    if (b && b.progress) { ctx.fillStyle = rgba(k.accent, 0.9); ctx.fillRect(0, H - 6 * u, (W * t) / Math.max(C.total, 0.01), 6 * u); }
    const f = P.fade || {}, a = Math.max(f.in ? 1 - clamp(t / f.in) : 0, f.out ? clamp((t - (C.total - f.out)) / f.out) : 0);
    if (a > 0.002) { ctx.fillStyle = LIVE ? `rgba(0,0,0,${a})` : rgba(k.bg[0], a); ctx.fillRect(0, 0, W, H); }
    if (o.guides) drawGuides(ctx, E, o.guides);
  }
  function drawGuides(ctx, E, kind) {
    const W = E.W, H = E.H; ctx.save(); ctx.lineWidth = Math.max(2, E.u * 2); ctx.setLineDash([E.u * 14, E.u * 10]); const box = (x, y, w, h, c) => { ctx.strokeStyle = c; ctx.strokeRect(x, y, w, h); };
    box(W * 0.05, H * 0.05, W * 0.9, H * 0.9, "rgba(255,80,80,.9)"); box(W * 0.1, H * 0.1, W * 0.8, H * 0.8, "rgba(80,160,255,.9)");
    if (kind === "social") { ctx.fillStyle = "rgba(255,80,80,.14)"; ctx.fillRect(0, H * 0.78, W, H * 0.22); ctx.fillRect(W * 0.82, H * 0.35, W * 0.18, H * 0.43); ctx.fillRect(0, 0, W, H * 0.1); }
    ctx.setLineDash([]); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke(); ctx.restore();
  }

  // ---- captions, chapters ------------------------------------------------------------------------------------------------------
  // v1.3.3 — caption timing. A scene's text is cut into readable pieces (sentences, then long ones at clauses/words), the pieces get
  // time in proportion to how long they take to say, and the whole thing is laid on the span where the voice REALLY speaks:
  // trimmed to the decoded speech (no leading/trailing silence) and snapped to the pauses found in the audio.
  const CAP_MAX = 84, CAP_MIN_DUR = 1.0, SENT_END = /[.!?؟۔…]["»”)]?$/, CLAUSE_END = /[،,;؛:]$/;
  NS.capBreak = (str) => {
    const s = String(str).trim(); if (s.length <= CAP_MAX) return [s];
    const mid = s.length / 2; let best = -1, bd = Infinity, m; const re = /[،,;؛:]\s+/g;
    while ((m = re.exec(s))) { const k = m.index + m[0].length, d = Math.abs(k - mid); if (k >= s.length * 0.25 && k <= s.length * 0.75 && d < bd) { bd = d; best = k; } }
    if (best < 0) for (let off = 0; off < s.length / 2 && best < 0; off++) for (const k of [Math.floor(mid) - off, Math.floor(mid) + off]) if (k > 8 && k < s.length - 8 && s[k] === " ") { best = k + 1; break; }
    return best < 0 ? [s] : [...NS.capBreak(s.slice(0, best)), ...NS.capBreak(s.slice(best))];
  };
  /** pure: text pieces + a time window (+ optional pauses, absolute seconds) → cues */
  NS.capPlan = (txt, a, b, pauses) => {
    const flat = String(txt).replace(/\n+/g, " ").trim(); if (!flat) return [];
    let parts = flat.split(/(?<=[.!?؟۔…])\s+/).filter(Boolean).flatMap(NS.capBreak);
    if (parts.length <= 1 || b - a < 2.5) return [{ start: a, end: b, text: flat }];
    const weigh = (x) => x.replace(/\s/g, "").length + (SENT_END.test(x) ? 6 : CLAUSE_END.test(x) ? 3 : 0); let w = parts.map(weigh);
    while (parts.length > 1) {      // too-short pieces are unreadable → merge the shortest with its lighter neighbour
      const tot = w.reduce((x, y) => x + y, 0), durs = w.map((x) => ((b - a) * x) / tot), i = durs.indexOf(Math.min(...durs)); if (durs[i] >= CAP_MIN_DUR) break;
      const j = i === 0 ? 1 : i === parts.length - 1 ? i - 1 : w[i - 1] <= w[i + 1] ? i - 1 : i + 1, lo = Math.min(i, j);
      parts.splice(lo, 2, parts[lo] + " " + parts[lo + 1]); w.splice(lo, 2, w[lo] + w[lo + 1]);
    }
    if (parts.length <= 1) return [{ start: a, end: b, text: flat }];
    const tot = w.reduce((x, y) => x + y, 0), bounds = []; let acc = 0; for (let i = 0; i < parts.length - 1; i++) { acc += w[i]; bounds.push(a + ((b - a) * acc) / tot); }
    if (pauses && pauses.length) {      // snap each boundary to a real pause: near the estimate, and a longer pause is a better place to cut
      const tol = (0.3 * (b - a)) / parts.length + 0.25, used = new Set();
      for (let i = 0; i < bounds.length; i++) { let bi = -1, bs = Infinity;
        pauses.forEach((p, k) => { if (used.has(k) || p.t <= a + 0.4 || p.t >= b - 0.4 || (i && p.t <= bounds[i - 1] + 0.5)) return; const dist = Math.abs(p.t - bounds[i]); if (dist > tol) return; const sc = dist - 0.6 * Math.min(p.d, 1); if (sc < bs) { bs = sc; bi = k; } });
        if (bi >= 0) { used.add(bi); bounds[i] = pauses[bi].t; } }
      for (let i = 1; i < bounds.length; i++) if (bounds[i] <= bounds[i - 1] + 0.3) bounds[i] = bounds[i - 1] + 0.3;      // keep order sane
    }
    const edges = [a, ...bounds, b]; return parts.map((x, i) => ({ start: edges[i], end: edges[i + 1], text: x }));
  };
  /** where the voice speaks inside a scene, in timeline seconds (the whole scene when it has no recording) */
  NS.speechSpan = (it) => {
    const A = NS.audio, s = it.s, au = s.audio, lead = it.start + (it.i ? it.tx.dur : 0); let a = lead + 0.3, b = it.end - 0.3, pauses = null;
    if (au && au.asset && (+au.dur > 0 || (A && A.info && A.info.has(au.asset)))) {      // follow the voice, not the scene
      const clip = it.start + (it.i ? it.tx.dur * 0.5 : 0) + (+au.offset || 0) + 0.15, info = A && A.info ? A.info.get(au.asset) : null;
      const sa = info ? clip + info.s - 0.08 : clip, sb = info ? clip + info.e + 0.12 : clip + au.dur;
      const wa = Math.max(sa, it.start + (it.i ? it.tx.dur * 0.5 : 0)), wb = Math.min(sb, it.end);
      if (wb - wa >= 0.8) { a = wa; b = wb; if (info) pauses = info.pauses.map((p) => ({ t: clip + p.t, d: p.d })); }
    }
    return { a, b, pauses };
  };
  /** item times from the marks of a scene's narration (scene seconds), or null without marks */
  NS.marksOf = (it) => {
    const m = NS.narrMarks(it.s.narr); if (!m.length) return null;
    const { a, b } = NS.speechSpan(it), last = Math.max(0, it.dur - 1);
    return m.map((f) => clamp(a + f * Math.max(0, b - a) - it.start, 0, last));
  };
  const capMemo = new WeakMap();
  NS.captionCues = (C) => {
    const A = NS.audio, ver = A && A.ver ? A.ver : 0, hit = capMemo.get(C); if (hit && hit.ver === ver) return hit.cues;
    const out = [];
    C.items.forEach((it) => {
      const s = it.s, txt = NS.narrText(s.cap || s.narr).trim(); if (!txt) return;
      const { a, b, pauses } = NS.speechSpan(it);
      if (b <= a) return; out.push(...NS.capPlan(txt, a, b, pauses));
    });
    capMemo.set(C, { ver, cues: out }); return out;
  };
  const tcSRT = (t) => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
  NS.toSRT = (C) => NS.captionCues(C).map((c, i) => `${i + 1}\n${tcSRT(c.start)} --> ${tcSRT(c.end)}\n${c.text}\n`).join("\n");
  NS.toVTT = (C) => "WEBVTT\n\n" + NS.captionCues(C).map((c, i) => `${i + 1}\n${tcSRT(c.start).replace(",", ".")} --> ${tcSRT(c.end).replace(",", ".")}\n${c.text}\n`).join("\n");
  NS.fmtTime = (t) => { t = Math.max(0, t); const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, "0")}`; };
  NS.sceneLabel = (s) => { const def = NS.SCENES[s.type]; let l = ""; try { l = def.label ? def.label(s.data || {}) : ""; } catch (e) {} l = String(l || "").trim(); return l.length > 38 ? l.slice(0, 38) + "…" : l; };
  NS.chapters = (C) => C.items.filter((it) => it.s.type !== "outro" && (["title", "section"].includes(it.s.type) || it.i === 0)).map((it) => ({ t: Math.max(0, it.start + (it.i ? it.tx.dur * 0.5 : 0)), label: NS.sceneLabel(it.s) || NS.pick(NS.SCENES[it.s.type].n, C.lang) }));
  NS.thumb = (C, item, w = 320) => { const H = C.P.format.h, W0 = C.P.format.w, h = Math.round((w * H) / W0), cv = NS.makeCanvas(w, h), cx = cv.getContext("2d"); NS.renderFrame(cx, C, item ? item.start + (item.i ? item.tx.dur : 0) + Math.min(item.dur * 0.7, Math.max(item.dur - 0.3, 0.1)) : C.total * 0.3, { W: w, H: h, captions: false }); return cv; };
  NS.keyTime = (it) => it.start + (it.i ? it.tx.dur : 0) + Math.max(0.2, (it.dur - (it.i ? it.tx.dur : 0)) * 0.85);
})();
