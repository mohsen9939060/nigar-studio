/* ===========================================================================
   Nigar Studio — scene registry, shared kit, text scenes
   Each scene: {icon, n, def, fields, dur(data), render(ctx, T, S), cues?, label?}
   S = { E, k, d, lang, rtl, es (entrance style), dur, sc, item, cache }
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS;
  const REG = (NS.SCENES = NS.SCENES || {});
  NS.regScene = (type, def) => { def.type = type; return (REG[type] = def); };
  NS.SCENE_GROUPS = [["text", N("متن", "دەق", "Text")], ["media", N("تصویر", "وێنە", "Media")], ["data", N("داده", "داتا", "Data")], ["learn", N("آموزش", "فێرکاری", "Learning")], ["it", N("آی‌تی و برنامه‌نویسی", "ئایتی و پڕۆگرامسازی", "IT & programming")], ["free", N("آزاد", "ئازاد", "Free")]];
  const kit = (NS.kit = {});
  NS.readSecs = (txt) => { const w = String(txt || "").trim().split(/\s+/).filter(Boolean).length; return w ? 0.5 + w / 2.9 : 0; };
  const T3 = N;
  const F = (k, t, fa, ku, en, x = {}) => Object.assign({ k, t, l: N(fa, ku, en) }, x);
  NS.F = F;
  const OPT = (pairs) => pairs.map(([v, fa, ku, en]) => [v, N(fa, ku, en)]);
  NS.OPT = OPT;

  // ---- layout helpers ----------------------------------------------------------------------------------------------------
  kit.M = (E) => Math.max(E.m * 1.15, 36);
  kit.edge = (S) => (S.rtl ? S.E.W - kit.M(S.E) : kit.M(S.E));      // start edge x
  kit.sign = (S) => (S.rtl ? -1 : 1);
  kit.bottom = (E) => E.H - kit.M(E) * 0.9;
  /** staggered progress for item i */
  kit.stag = (T, i, start, step, dur = 0.55, fn = ease.out) => prog(T, start + i * step, dur, fn);
  /** wrap a draw call in the scene's entrance style. returns false when invisible. */
  kit.in = (ctx, S, p, o = {}) => NS.enter(ctx, p, o.style || S.es, { u: S.E.u, dir: S.rtl ? "rtl" : "ltr", cx: o.cx, cy: o.cy, dist: o.dist });
  kit.card = (ctx, S, x, y, w, h, o = {}) => {
    const k = S.k, u = S.E.u;
    NS.panel(ctx, x, y, w, h, o.r ?? k.radius * u * 0.8, { fill: o.fill || k.surface, stroke: o.stroke ?? k.line, lw: Math.max(1.5, u * 2), shadow: o.flat ? null : { c: k.dark ? "rgba(0,0,0,.45)" : "rgba(20,30,60,.13)", b: 34 * u, y: 12 * u }, a: o.a });
  };
  /** top heading with growing accent bar. returns the y just below it. */
  kit.heading = (ctx, S, T, text, o = {}) => {
    const { E, k } = S, u = E.u, M = kit.M(E);
    if (!text) return M * (E.tall ? 1.5 : 0.9);
    const top = M * (E.tall ? 1.5 : 0.9), maxW = E.W - M * 2, L = NS.fit(ctx, text, maxW, E.H * (E.tall ? 0.16 : 0.2), (E.tall ? 64 : 70) * u, { fam: k.F.display, w: 700, lh: 1.22, min: 24 * u });
    const x = o.center ? E.W / 2 : L.dir === "rtl" ? E.W - M : M, align = o.center ? "center" : "start";
    NS.drawLayout(ctx, L, x, top, { align, color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.35), anim: NS.wordAnim(T, o.at ?? 0.1, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: 0.06 }) });
    const bp = prog(T, (o.at ?? 0.1) + 0.5, 0.7, ease.expo), bw = 96 * u * bp, by = top + L.h + 10 * u;
    if (bw > 1) { const bx = o.center ? E.W / 2 - bw / 2 : L.dir === "rtl" ? x - bw : x; NS.rr(ctx, bx, by, bw, 8 * u, 4 * u); ctx.fillStyle = k.accent; ctx.fill(); }
    return by + 8 * u + 34 * u;
  };
  /** pill / chip */
  kit.pill = (ctx, S, text, cx, cy, size, o = {}) => {
    const k = S.k, c = o.hue !== undefined ? k.chip(o.hue) : { fill: o.fill || k.surface, text: o.ink || k.ink, stroke: o.stroke || k.line };
    const w = NS.measure(ctx, text, 700, size, k.F.body) + size * 1.5, h = size * 1.9;
    ctx.save(); ctx.translate(cx, cy); if (o.sc !== undefined) ctx.scale(o.sc, o.sc); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    NS.panel(ctx, -w / 2, -h / 2, w, h, h / 2, { fill: c.fill, stroke: c.stroke, lw: Math.max(1.5, size * 0.07) });
    NS.text(ctx, text, 0, size * 0.34, size, { color: c.text, w: 700, fam: k.F.body }); ctx.restore(); return w;
  };
  /** emoji / icon glyph centred at (cx,cy) */
  kit.icon = (ctx, S, glyph, cx, cy, size, o = {}) => { if (!glyph) return; ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.font = `${Math.round(size)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "ltr"; ctx.fillText(glyph, cx, cy + size * 0.06); ctx.restore(); };
  kit.num = (S, n, o) => NS.num(n, S.lang, o);
  kit.d = (S, s) => NS.digits(s, S.lang);
  /** text block helper: fit + draw with per-word entrance */
  kit.para = (ctx, S, text, x, y, w, h, size, T, at, o = {}) => {
    const k = S.k, u = S.E.u, L = NS.fit(ctx, text, w, h, size, { fam: o.fam || k.F.body, w: o.w || 400, lh: o.lh || 1.5, min: 14 * u });
    const step = o.step ?? clamp(((o.span || 2.5)) / Math.max(1, L.count), 0.03, 0.12);
    NS.drawLayout(ctx, L, x, y, { align: o.align || "start", color: o.color || k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38), anim: S.es === "none" ? null : (i, n, un) => { const f = NS.wordAnim(T, at, "rise", { u, dir: L.dir, step, dur: 0.5 })(i, n); if (un.st === 2 && f) f.mp = prog(T, at + i * step + 0.3, 0.6, ease.out); return f; } });
    return L;
  };

  // ============================================================================================================================
  // title
  // ============================================================================================================================
  function ornament(ctx, cx, cy, R, T, k, a) {
    ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha *= a; ctx.lineWidth = Math.max(1.5, R * 0.006);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = rgba(i === 1 ? k.accent2 : k.accent, 0.26 - i * 0.05); const rot = T * 0.07 * (i % 2 ? -1 : 1) * k.motion + i * 0.4, r = R * (1 - i * 0.14);
      for (let q = 0; q < 2; q++) { ctx.beginPath(); for (let j = 0; j < 4; j++) { const ang = rot + (q * Math.PI) / 4 + (j * Math.PI) / 2; ctx[j ? "lineTo" : "moveTo"](Math.cos(ang) * r, Math.sin(ang) * r); } ctx.closePath(); ctx.stroke(); }
    }
    ctx.strokeStyle = rgba(k.accent, 0.18); ctx.beginPath(); ctx.arc(0, 0, R * 1.07, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, 6.283); ctx.stroke(); ctx.restore();
  }
  kit.ornament = ornament;
  kit.mark = (ctx, cx, cy, s, k, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = s * 0.1; ctx.strokeStyle = rgba(k.ink, 0.5); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx - s * 0.7, cy - s * 0.1); ctx.lineTo(cx, cy - s * 0.1); ctx.lineTo(cx + s * 0.7, cy - s * 0.55); ctx.moveTo(cx, cy - s * 0.1); ctx.lineTo(cx + s * 0.7, cy + s * 0.55); ctx.stroke();
    NS.circle(ctx, cx - s * 0.7, cy - s * 0.1, s * 0.3, k.accent); NS.circle(ctx, cx + s * 0.7, cy - s * 0.55, s * 0.22, k.accent2); NS.circle(ctx, cx + s * 0.7, cy + s * 0.55, s * 0.22, mix(k.accent, k.accent2, 0.5)); ctx.restore();
  };

  NS.regScene("title", {
    icon: "T", grp: "text", n: N("عنوان", "ناونیشان", "Title"),
    def: () => ({ title: "", sub: "", meta: "" }),
    fields: [F("title", "area", "عنوان", "ناونیشان", "Title", { rows: 2 }), F("sub", "area", "زیرعنوان", "ژێرناونیشان", "Subtitle", { rows: 2 }), F("meta", "text", "توضیح کوتاه (نام، تاریخ…)", "تێبینی کورت (ناو، بەروار…)", "Short line (name, date…)")],
    dur: (d) => 3.6 + Math.min(2.4, NS.readSecs(d.sub) * 0.5),
    label: (d) => NS.stripMarkup(d.title),
    cues: (d) => [{ t: 0.3, k: "whoosh" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, cx = E.W / 2, cy = E.H / 2 - (E.tall ? 40 * u : 0);
      ornament(ctx, cx, cy, Math.min(E.W, E.H) * 0.42, T, k, prog(T, 0, 1.4));
      const maxW = E.W - E.m * 2.8, L = NS.fit(ctx, d.title || " ", maxW, E.H * 0.34, (E.tall ? 170 : 190) * u, { fam: k.F.display, w: 700, lh: 1.25, min: 28 * u });
      const subL = d.sub ? NS.fit(ctx, d.sub, maxW * 0.86, E.H * 0.16, (E.tall ? 64 : 58) * u, { fam: k.F.body, w: 400, lh: 1.45, min: 18 * u }) : null;
      const total = L.h + (subL ? subL.h + 56 * u : 36 * u), top = cy - total / 2;
      NS.drawLayout(ctx, L, cx, top, { align: "center", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.35), shadow: k.dark ? { c: rgba(k.accent, 0.5), b: 30 * u } : null, anim: NS.wordAnim(T, 0.2, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: 0.12, dur: 0.7 }) });
      const by = top + L.h + 22 * u, bw = prog(T, 0.9, 0.9, ease.expo) * Math.min(E.W * 0.26, 340 * u);
      if (bw > 1) { NS.rr(ctx, cx - bw / 2, by, bw, 8 * u, 4 * u); ctx.fillStyle = k.accent; ctx.fill(); }
      if (subL) NS.drawLayout(ctx, subL, cx, by + 40 * u, { align: "center", color: k.muted, anim: NS.wordAnim(T, 1.1, "fade", { step: 0.05 }) });
      if (d.meta) kit.pill(ctx, S, d.meta, cx, E.H - E.m * 1.5, 28 * u, { a: prog(T, 1.5, 0.7) });
    },
  });

  // ============================================================================================================================
  // section divider
  // ============================================================================================================================
  NS.regScene("section", {
    icon: "§", grp: "text", n: N("بخش جدید", "بەشی نوێ", "Section"),
    def: () => ({ num: "", title: "", sub: "" }),
    fields: [F("num", "text", "شماره (خالی = خودکار)", "ژمارە (بەتاڵ = خۆکار)", "Number (empty = auto)"), F("title", "area", "عنوان بخش", "ناونیشانی بەش", "Section title", { rows: 2 }), F("sub", "text", "توضیح", "ڕوونکردنەوە", "Description")],
    dur: (d) => 3.4 + Math.min(1.6, NS.readSecs(d.sub) * 0.4),
    label: (d) => NS.stripMarkup(d.title),
    cues: () => [{ t: 0.2, k: "whoosh" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, rtl = S.rtl, tall = E.tall;
      const bandW = tall ? W : W * 0.34, bandH = tall ? H * 0.34 : H, p = prog(T, 0, 0.9, ease.expo);
      ctx.save(); ctx.beginPath(); if (tall) ctx.rect(0, 0, W, bandH * p); else ctx.rect(rtl ? W - bandW * p : 0, 0, bandW * p, H); ctx.clip();
      const g = ctx.createLinearGradient(0, 0, tall ? 0 : W, tall ? H : 0); g.addColorStop(0, k.accent); g.addColorStop(1, mix(k.accent, k.dark ? "#000000" : k.ink, 0.45)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = rgba("#ffffff", 0.07); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(rtl ? W : 0, tall ? 0 : H, (180 + i * 110) * u, 0, 6.283); ctx.fill(); }
      const numTxt = NS.digits(String(d.num || S.item.secNo || 1).padStart(2, "0"), S.lang), ncx = tall ? W / 2 : rtl ? W - bandW / 2 : bandW / 2, ncy = tall ? bandH / 2 : H / 2;
      NS.text(ctx, numTxt, ncx, ncy + 0.3 * Math.min(bandW, bandH) * 0.75, Math.min(bandW, bandH) * 0.75, { color: k.accentInk, a: 0.95 * prog(T, 0.3, 0.8), w: 700, fam: k.F.display, rtl: false });
      ctx.restore();
      const ax = tall ? W / 2 : rtl ? (W - bandW) / 2 : bandW + (W - bandW) / 2, aw = tall ? W - E.m * 2.4 : W - bandW - E.m * 2.6, ay = tall ? bandH + (H - bandH) / 2 : H / 2;
      const L = NS.fit(ctx, d.title || " ", aw, H * 0.3, (tall ? 110 : 120) * u, { fam: k.F.display, w: 700, lh: 1.25, min: 26 * u }), subL = d.sub ? NS.fit(ctx, d.sub, aw, H * 0.15, 46 * u, { fam: k.F.body, w: 400, lh: 1.45, min: 16 * u }) : null;
      const tot = L.h + (subL ? subL.h + 30 * u : 0), top = ay - tot / 2;
      NS.drawLayout(ctx, L, ax, top, { align: "center", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.35), anim: NS.wordAnim(T, 0.5, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: 0.1 }) });
      if (subL) NS.drawLayout(ctx, subL, ax, top + L.h + 26 * u, { align: "center", color: k.muted, anim: NS.wordAnim(T, 1.0, "fade", { step: 0.05 }) });
    },
  });

  // ============================================================================================================================
  // bullets
  // ============================================================================================================================
  const bulletTiming = (d, dur) => { const n = Math.max(1, (d.items || []).length), step = clamp((dur - 1.5) / n, 0.5, 2.2); return { start: 0.9, step }; };
  NS.regScene("bullets", {
    icon: "☰", grp: "text", n: N("نکات", "خاڵەکان", "Bullet points"),
    def: () => ({ title: "", style: "dots", focus: true, items: [{ t: "" }, { t: "" }, { t: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("style", "sel", "سبک", "شێواز", "Style", { opts: OPT([["dots", "نقطه", "خاڵ", "Dots"], ["numbers", "شماره", "ژمارە", "Numbers"], ["check", "تیک", "تیک", "Checks"], ["cards", "کارت", "کارت", "Cards"]]) }),
      F("focus", "bool", "کم‌رنگ‌کردن موارد قبلی", "کاڵکردنەوەی پێشوو", "Dim earlier points"),
      F("items", "list", "موارد", "خاڵەکان", "Items", { add: () => ({ t: "" }), of: [F("t", "text", "نکته", "خاڵ", "Point"), F("s", "text", "توضیح ریز", "ڕوونکردنەوە", "Detail"), F("i", "emoji", "آیکن", "ئایکۆن", "Icon")] })],
    dur: (d) => 1.6 + (d.items || []).reduce((s, it) => s + Math.max(1.05, NS.readSecs(it.t) * 0.6 + NS.readSecs(it.s) * 0.4), 0),
    label: (d) => NS.stripMarkup(d.title || (d.items && d.items[0] && d.items[0].t)),
    cues: (d, dur, at) => { const tm = bulletTiming(d, dur); return (d.items || []).map((_, i) => ({ t: NS.revealAt(at, i, tm.start, tm.step), k: "pop" })); },
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, M = kit.M(E), items = (d.items || []).filter((it) => it && (it.t || it.s));
      const y0 = kit.heading(ctx, S, T, d.title), y1 = kit.bottom(E), n = items.length; if (!n) return;
      const { start, step } = bulletTiming({ items }, dur), style = d.style || "dots", cards = style === "cards";
      const x0 = kit.edge(S), sg = kit.sign(S), W = E.W - M * 2, gap = (cards ? 22 : 30) * u, iconCol = (style === "dots" ? 40 : 96) * u;
      const lay = S.cache("b" + style + n + items.map((i) => i.t + i.s).join("|"), () => {
        for (let size = (E.tall ? 70 : 72) * u; size >= 22 * u; size *= 0.94) {
          const tw = W - iconCol - (cards ? 80 * u : 20 * u), rows = items.map((it) => { const a = NS.layout(ctx, it.t || " ", tw, size, { fam: k.F.body, w: 700, lh: 1.3 }), b = it.s ? NS.layout(ctx, it.s, tw, size * 0.72, { fam: k.F.body, w: 400, lh: 1.4 }) : null; return { a, b, h: a.h + (b ? b.h + 6 * u : 0) + (cards ? 40 * u : 0) }; });
          const total = rows.reduce((s, r) => s + r.h, 0) + gap * (n - 1); if (total <= y1 - y0 || size * 0.94 < 22 * u) return { size, rows, total };
        } return null;
      });
      let y = y0 + Math.max(0, (y1 - y0 - lay.total) / 2) * 0.5;
      items.forEach((it, i) => {
        const r = lay.rows[i], st = NS.revealAt(S.at, i, start, step), p = prog(T, st, 0.6), rowH = r.h; let dim = 1;
        if (d.focus !== false && n > 2 && !(S.at && i === n - 1)) { const nxt = prog(T, NS.revealAt(S.at, i + 1, start, step), 0.5); dim = 1 - 0.42 * nxt; }
        if (p > 0) {
          ctx.save(); const cy = y + rowH / 2;
          if (kit.in(ctx, S, p, { cx: x0 + sg * W / 2, cy })) {
            ctx.globalAlpha *= dim;
            if (cards) kit.card(ctx, S, S.rtl ? x0 - W : x0, y, W, rowH, { r: k.radius * u * 0.6 });
            const pad = cards ? 24 * u : 0, bx = x0 + sg * (pad + (style === "dots" ? 14 * u : 40 * u)), by = y + (cards ? 20 * u : 0) + lay.size * 0.78;
            if (style === "dots") NS.circle(ctx, bx, by - lay.size * 0.2, 11 * u, i % 2 ? k.accent2 : k.accent);
            else if (style === "numbers") { NS.circle(ctx, bx, by - lay.size * 0.2, 32 * u, k.accent); NS.text(ctx, NS.digits(i + 1, S.lang), bx, by - lay.size * 0.2 + 12 * u, 34 * u, { color: k.accentInk, fam: k.F.display, rtl: false }); }
            else if (style === "check") { NS.circle(ctx, bx, by - lay.size * 0.2, 28 * u, rgba(k.good, 0.18), k.good, 3 * u); const cp = prog(T, st + 0.15, 0.4); ctx.strokeStyle = k.good; ctx.lineWidth = 5 * u; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(bx - 11 * u, by - lay.size * 0.2); ctx.lineTo(bx - 3 * u, by - lay.size * 0.2 + 9 * u * Math.min(1, cp * 2)); if (cp > 0.5) ctx.lineTo(bx - 3 * u + 15 * u * (cp - 0.5) * 2, by - lay.size * 0.2 + 9 * u - 22 * u * (cp - 0.5) * 2); ctx.stroke(); }
            else if (it.i) kit.icon(ctx, S, it.i, bx, by - lay.size * 0.2, 44 * u);
            if (style !== "dots" && it.i && style !== "cards") { /* icon replaces nothing: shown inline below */ }
            const tx = x0 + sg * (pad + iconCol + (cards ? 6 * u : 0)) + (S.rtl ? 0 : 0);
            NS.drawLayout(ctx, r.a, tx, y + (cards ? 20 * u : 0), { align: "start", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38) });
            if (r.b) NS.drawLayout(ctx, r.b, tx, y + (cards ? 20 * u : 0) + r.a.h + 6 * u, { align: "start", color: k.muted });
          }
          ctx.restore();
        }
        y += rowH + gap;
      });
    },
  });

  // ============================================================================================================================
  // text (plain / statement / callout)
  // ============================================================================================================================
  NS.regScene("text", {
    icon: "¶", grp: "text", n: N("متن", "دەق", "Text"),
    def: () => ({ head: "", body: "", mode: "plain", align: "auto" }),
    fields: [F("head", "text", "عنوان", "ناونیشان", "Heading"), F("body", "area", "متن (از **تأکید** و ==هایلایت== استفاده کنید)", "دەق (**جەخت** و ==هایلایت==)", "Text (use **bold** and ==highlight==)", { rows: 6 }),
      F("mode", "sel", "حالت", "دۆخ", "Mode", { opts: OPT([["plain", "ساده", "سادە", "Plain"], ["statement", "جمله‌ی بزرگ", "ڕستەی گەورە", "Big statement"], ["callout", "نکته‌ی ویژه", "تێبینی تایبەت", "Callout"]]) }),
      F("align", "sel", "چینش", "ڕیزبەندی", "Align", { opts: OPT([["auto", "خودکار", "خۆکار", "Auto"], ["center", "وسط", "ناوەڕاست", "Center"]]) })],
    dur: (d) => Math.max(3.2, 1.4 + NS.readSecs(d.body) * 0.85 + (d.head ? 0.6 : 0)),
    label: (d) => NS.stripMarkup(d.head || d.body).slice(0, 40),
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, M = kit.M(E), mode = d.mode || "plain", center = d.align === "center" || mode === "statement";
      if (mode === "statement") {
        const L = NS.fit(ctx, d.body || d.head || " ", E.W - M * 2.4, E.H * 0.62, (E.tall ? 130 : 150) * u, { fam: k.F.display, w: 700, lh: 1.35, min: 26 * u }), y = (E.H - L.h) / 2;
        glowQuote(ctx, S, T);
        if (d.head && d.body) kit.pill(ctx, S, d.head, E.W / 2, Math.max(M * 1.2, y - 70 * u), 30 * u, { hue: 200, a: prog(T, 0, 0.6) });
        NS.drawLayout(ctx, L, E.W / 2, y, { align: "center", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38), anim: (i, n, un) => { const f = NS.wordAnim(T, 0.3, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: clamp((dur * 0.55) / Math.max(1, L.count), 0.04, 0.2), dur: 0.6 })(i, n); if (f && un.st === 2) f.mp = prog(T, 0.9 + i * 0.05, 0.7); return f; } });
        return;
      }
      const y0 = kit.heading(ctx, S, T, d.head, { center });
      const bw = E.W - M * 2 - (mode === "callout" ? 120 * u : 0), bx = mode === "callout" ? (center ? E.W / 2 : kit.edge(S) + kit.sign(S) * 60 * u) : center ? E.W / 2 : kit.edge(S);
      const size = (E.tall ? 62 : 62) * u, L = NS.fit(ctx, d.body || " ", bw, kit.bottom(E) - y0 - (mode === "callout" ? 60 * u : 0), size, { fam: k.F.body, w: 400, lh: 1.6, min: 16 * u });
      const top = y0 + Math.max(0, (kit.bottom(E) - y0 - L.h) / 2 * 0.4);
      if (mode === "callout") { const p = prog(T, 0.3, 0.7), cw = L.w + 120 * u, cx0 = center ? E.W / 2 - cw / 2 : S.rtl ? kit.edge(S) - cw : kit.edge(S); ctx.save(); ctx.globalAlpha *= p; kit.card(ctx, S, cx0, top - 28 * u, cw, L.h + 56 * u, { r: k.radius * u * 0.7 }); const bx2 = S.rtl ? cx0 + cw - 10 * u : cx0; NS.rr(ctx, bx2, top - 28 * u + 18 * u, 10 * u, L.h + 20 * u, 5 * u); ctx.fillStyle = k.accent; ctx.fill(); ctx.restore(); }
      const step = clamp((dur * 0.6) / Math.max(1, L.count), 0.03, 0.12);
      NS.drawLayout(ctx, L, bx, top, { align: center ? "center" : "start", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38), anim: (i, n, un) => { const f = NS.wordAnim(T, 0.7, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step, dur: 0.5 })(i, n); if (f && un.st === 2) f.mp = prog(T, 1.2 + i * step, 0.7); return f; } });
    },
  });
  function glowQuote(ctx, S, T) { const { E, k } = S; ctx.save(); ctx.globalAlpha *= 0.5 * prog(T, 0, 1.2); NS.glow(ctx, E.W / 2, E.H / 2, Math.max(E.W, E.H) * 0.5, k.accent, k.dark ? 0.14 : 0.1); ctx.restore(); }

  // ============================================================================================================================
  // quote
  // ============================================================================================================================
  NS.regScene("quote", {
    icon: "❝", grp: "text", n: N("نقل‌قول", "وتە", "Quote"),
    def: () => ({ text: "", who: "", role: "" }),
    fields: [F("text", "area", "متن", "دەق", "Quote", { rows: 4 }), F("who", "text", "گوینده", "ووتەبێژ", "Author"), F("role", "text", "سمت / منبع", "پلە / سەرچاوە", "Role / source")],
    dur: (d) => Math.max(4, 1.8 + NS.readSecs(d.text) * 0.8),
    label: (d) => NS.stripMarkup(d.text).slice(0, 40),
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, M = kit.M(E), cx = E.W / 2;
      const L = NS.fit(ctx, d.text || " ", E.W - M * 3, E.H * 0.5, (E.tall ? 90 : 84) * u, { fam: k.F.display, w: 700, lh: 1.45, min: 22 * u }), who = d.who || d.role, blockH = L.h + (who ? 130 * u : 0), top = (E.H - blockH) / 2 + 40 * u;
      glowQuote(ctx, S, T);
      const qp = prog(T, 0, 0.9, ease.back); ctx.save(); ctx.globalAlpha *= clamp(qp); NS.text(ctx, "“", cx, top - 20 * u + (1 - qp) * 30 * u, 260 * u, { color: rgba(k.accent, 0.35), fam: '"Bitter", serif', w: 700, rtl: false }); ctx.restore();
      NS.drawLayout(ctx, L, cx, top, { align: "center", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38), anim: NS.wordAnim(T, 0.4, S.es === "none" ? "none" : "fade", { u, step: clamp((dur * 0.5) / Math.max(1, L.count), 0.04, 0.16), dur: 0.5 }) });
      if (who) {
        const ay = top + L.h + 60 * u, ap = prog(T, 0.5 + L.count * 0.08, 0.7), nm = d.who || "", ini = (NS.stripMarkup(nm).trim()[0] || "•");
        ctx.save(); ctx.globalAlpha *= ap; const nw = nm ? NS.measure(ctx, nm, 700, 40 * u, k.F.body) : 0, rw = d.role ? NS.measure(ctx, d.role, 400, 30 * u, k.F.body) : 0, tw = Math.max(nw, rw), r = 38 * u, tot = r * 2 + 24 * u + tw, x0 = cx - tot / 2;
        const avX = S.rtl ? x0 + tot - r : x0 + r; NS.circle(ctx, avX, ay, r, k.accent); NS.text(ctx, ini, avX, ay + 13 * u, 40 * u, { color: k.accentInk, fam: k.F.display });
        const tx = S.rtl ? x0 + tw / 2 : x0 + r * 2 + 24 * u + tw / 2;
        if (nm) NS.text(ctx, nm, tx, ay - (d.role ? 6 * u : -12 * u), 40 * u, { color: k.ink, fam: k.F.body }); if (d.role) NS.text(ctx, d.role, tx, ay + 34 * u, 30 * u, { color: k.muted, fam: k.F.body, w: 400 }); ctx.restore();
      }
    },
  });

  // ============================================================================================================================
  // term / definition
  // ============================================================================================================================
  NS.regScene("term", {
    icon: "Aa", grp: "learn", n: N("تعریف / واژه", "پێناسە / وشە", "Definition"),
    def: () => ({ term: "", pron: "", kind: "", def: "", example: "", extra: "" }),
    fields: [F("term", "text", "واژه / مفهوم", "وشە / چەمک", "Term"), F("pron", "text", "تلفظ", "خوێندنەوە", "Pronunciation"), F("kind", "text", "نوع (اسم، فعل، قانون…)", "جۆر", "Type (noun, law…)"), F("def", "area", "تعریف", "پێناسە", "Definition", { rows: 3 }), F("example", "area", "مثال", "نموونە", "Example", { rows: 2 }), F("extra", "text", "نکته‌ی تکمیلی", "تێبینی", "Extra note")],
    dur: (d) => 3.6 + NS.readSecs(d.def) * 0.7 + NS.readSecs(d.example) * 0.5 + (d.extra ? 1 : 0),
    label: (d) => NS.stripMarkup(d.term),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, M = kit.M(E), tall = E.tall, W = E.W, H = E.H;
      const ltW = tall ? W - M * 2 : W * 0.36, ltH = tall ? H * 0.3 : H - M * 2, ltX = tall ? M : S.rtl ? W - M - ltW : M, ltY = tall ? M * 1.4 : M;
      const p = prog(T, 0, 0.8, ease.out); ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 30 * u);
      kit.card(ctx, S, ltX, ltY, ltW, ltH, { fill: k.surface });
      ctx.save(); NS.rr(ctx, ltX, ltY, ltW, 14 * u, 7 * u); ctx.fillStyle = k.accent; ctx.fill(); ctx.restore();
      const tL = NS.fit(ctx, d.term || " ", ltW - 60 * u, ltH * 0.4, (tall ? 130 : 120) * u, { fam: k.F.display, w: 700, lh: 1.2, min: 26 * u }), ty = ltY + ltH / 2 - tL.h / 2 - (d.pron ? 24 * u : 0);
      NS.drawLayout(ctx, tL, ltX + ltW / 2, ty, { align: "center", color: k.ink, strong: k.accent });
      if (d.pron) NS.text(ctx, d.pron, ltX + ltW / 2, ty + tL.h + 52 * u, 40 * u, { color: k.muted, fam: k.F.body, w: 400 });
      if (d.kind) kit.pill(ctx, S, d.kind, ltX + ltW / 2, ltY + ltH - 54 * u, 28 * u, { hue: 200, a: prog(T, 0.6, 0.5) });
      ctx.restore();
      const rx = tall ? M : S.rtl ? M : ltX + ltW + 48 * u, rw = tall ? W - M * 2 : W - ltW - M * 2 - 48 * u, ry = tall ? ltY + ltH + 40 * u : M * 1.2, rh = H - ry - M, sx = S.rtl ? rx + rw : rx;
      const ds = (tall ? 52 : 50) * u, est = (d.def ? NS.fit(ctx, d.def, rw, rh * 0.55, ds, { fam: k.F.body, w: 400, lh: 1.6, min: 16 * u }).h + 30 * u : 0) + (d.example ? NS.fit(ctx, d.example, rw - 60 * u, rh * 0.3, ds * 0.86, { fam: k.F.body, w: 400, lh: 1.55, min: 14 * u }).h + 68 * u : 0) + (d.extra ? 60 * u : 0); let y = tall ? ry : ry + Math.max(0, (rh - est) / 2 - M * 0.4);
      if (d.def) { const L = NS.fit(ctx, d.def, rw, rh * 0.55, ds, { fam: k.F.body, w: 400, lh: 1.6, min: 16 * u }); NS.drawLayout(ctx, L, sx, y, { align: "start", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38), anim: NS.wordAnim(T, 0.7, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: clamp(1.6 / Math.max(1, L.count), 0.03, 0.1) }) }); y += L.h + 30 * u; }
      if (d.example) {
        const ep = prog(T, 1.6 + NS.readSecs(d.def) * 0.5, 0.7); if (ep > 0) { ctx.save(); ctx.globalAlpha *= ep; const L = NS.fit(ctx, d.example, rw - 60 * u, rh * 0.3, ds * 0.86, { fam: k.F.body, w: 400, lh: 1.55, min: 14 * u }); const bh = L.h + 44 * u; kit.card(ctx, S, S.rtl ? sx - rw : sx, y, rw, bh, { r: k.radius * u * 0.5, fill: rgba(k.accent, k.dark ? 0.12 : 0.07), stroke: rgba(k.accent, 0.4), flat: true }); NS.rr(ctx, S.rtl ? sx - 8 * u : sx, y + 14 * u, 8 * u, bh - 28 * u, 4 * u); ctx.fillStyle = k.accent2; ctx.fill(); NS.drawLayout(ctx, L, S.rtl ? sx - 34 * u : sx + 34 * u, y + 22 * u, { align: "start", color: k.ink, strong: k.accent }); ctx.restore(); y += bh + 24 * u; }
      }
      if (d.extra) { const xp = prog(T, 2.4 + NS.readSecs(d.def) * 0.5, 0.7); if (xp > 0) { ctx.save(); ctx.globalAlpha *= xp; const L = NS.fit(ctx, "💡 " + d.extra, rw, rh * 0.2, ds * 0.74, { fam: k.F.body, w: 400, lh: 1.5, min: 14 * u }); NS.drawLayout(ctx, L, sx, y, { align: "start", color: k.muted }); ctx.restore(); } }
    },
  });
})();
