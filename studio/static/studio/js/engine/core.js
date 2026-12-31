/* ===========================================================================
   Nigar Studio — engine core
   هسته‌ی موتور · ناوکی ئینجین · Engine core
   Everything is deterministic: a frame depends only on time, so preview, video, PNG and PDF are identical.
   همه‌چیز قطعی است: هر فریم فقط به زمان بستگی دارد · هەموو شتێک قەتعییە
   =========================================================================== */
(function () {
  "use strict";
  const NS = (window.NS = window.NS || {});
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  Object.assign(NS, { clamp, lerp });
  NS.N = (fa, ku, en) => ({ fa, ku, en });
  NS.config = { assetBase: "/asset/" };
  NS.pick = (m, lang) => (m && (m[lang] || m.fa || m.en || m.ku)) || "";

  // ---- easing ---------------------------------------------------------------------------
  const ease = {
    lin: (t) => t,
    in: (t) => t * t * t,
    out: (t) => 1 - Math.pow(1 - t, 3),
    io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outQ: (t) => 1 - Math.pow(1 - t, 5),
    expo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    elastic: (t) => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
    soft: (t) => t * t * (3 - 2 * t),
  };
  NS.ease = ease;
  /** progress of a segment: starts at `start` seconds, lasts `dur` */
  NS.prog = (t, start, dur, fn = ease.out) => fn(clamp((t - start) / Math.max(dur, 1e-6)));
  /** in-and-out envelope */
  NS.pulse = (t, a, b, c, d, fn = ease.io) => fn(clamp((t - a) / (b - a))) * (1 - fn(clamp((t - c) / (d - c))));

  // ---- color -----------------------------------------------------------------------------
  const hex2rgb = (h) => { h = String(h).replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgb2hex = (r, g, b) => "#" + [r, g, b].map((x) => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)); };
  const rgba = (c, a) => { const x = hex2rgb(c); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; };
  const hslHex = (h, s, l) => { s /= 100; l /= 100; const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return rgb2hex(f(0) * 255, f(8) * 255, f(4) * 255); };
  const luma = (c) => { const [r, g, b] = hex2rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const x = luma(a), y = luma(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  Object.assign(NS, { hex2rgb, rgb2hex, mix, rgba, hslHex, luma, contrast });
  /** guaranteed-legible foreground: keeps fg if contrast is enough, else flips to black/white */
  NS.readable = (fg, bg, min = 4.5) => (contrast(fg, bg) >= min ? fg : luma(bg) > 0.4 ? "#0d1117" : "#ffffff");
  NS.rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  NS.hash = (s) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  NS.uid = () => "s" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  NS.clone = (x) => JSON.parse(JSON.stringify(x));
  NS.hue = (i) => (((i * 67 + 200) % 360) + 360) % 360;
  NS.chip = (h, dark) => ({ fill: hslHex(h, 70, dark ? 22 : 90), text: hslHex(h, 60, dark ? 88 : 20), stroke: hslHex(h, 55, dark ? 62 : 48) });

  // ---- fonts ------------------------------------------------------------------------------
  // each needs an @font-face in css/fonts.css
  NS.FONTS = {
    vazir:  { n: NS.N("وزیرمتن (مدرن)", "وەزیر (مۆدێرن)", "Vazirmatn (modern)"), fam: '"Vazirmatn"', w: [400, 700], ar: 1 },
    naskh:  { n: NS.N("نسخ", "نەسخ", "Naskh"), fam: '"Noto Naskh Arabic"', w: [500, 700], ar: 1 },
    amiri:  { n: NS.N("امیری (کتابی)", "ئەمیری (کتێبی)", "Amiri (book)"), fam: '"Amiri"', w: [400, 700], ar: 1 },
    schehe: { n: NS.N("شهرزاد", "شەهرەزاد", "Scheherazade"), fam: '"Scheherazade New"', w: [700], ar: 1 },
    ruqaa:  { n: NS.N("رقعه (دست‌نویس)", "ڕوقعە (دەستنووس)", "Ruqaa (handwritten)"), fam: '"Aref Ruqaa"', w: [700], ar: 1 },
    kufi:   { n: NS.N("کوفی (هندسی)", "کوفی (ئەندازەیی)", "Kufi (geometric)"), fam: '"Reem Kufi"', w: [700], ar: 1 },
    mada:   { n: NS.N("مده (ساده)", "مەدە (سادە)", "Mada (clean)"), fam: '"Mada"', w: [400, 700], ar: 1 },
    inter:  { n: NS.N("Inter (لاتین)", "Inter (لاتینی)", "Inter"), fam: '"Inter"', w: [400, 700] },
    dmsans: { n: NS.N("DM Sans (لاتین)", "DM Sans (لاتینی)", "DM Sans"), fam: '"DM Sans"', w: [400, 700] },
    montserrat: { n: NS.N("Montserrat (لاتین)", "Montserrat (لاتینی)", "Montserrat"), fam: '"Montserrat"', w: [400, 700] },
    bitter: { n: NS.N("Bitter (سریف)", "Bitter (سێریف)", "Bitter (serif)"), fam: '"Bitter"', w: [400, 700] },
    anton:  { n: NS.N("Anton (تیتر)", "Anton (سەردێڕ)", "Anton (headline)"), fam: '"Anton"', w: [400] },
    mono:   { n: NS.N("کد (تک‌فاصله)", "کۆد (مۆنۆ)", "Code (mono)"), fam: '"DejaVu Sans Mono"', w: [400, 700], mono: 1 },
  };
  const ARFALL = '"Vazirmatn", "Noto Naskh Arabic", "Segoe UI", Tahoma, system-ui, sans-serif';
  NS.stack = (id) => `${(NS.FONTS[id] || NS.FONTS.vazir).fam}, "Nigar Symbols", ${ARFALL}`;
  const SAMPLE = "ڕۆژهەڵات ێ ڤ ڵ Aa Bb 123 ۱۲۳";
  const SYMBOLS_SAMPLE = "Ω µ ± π → ✓";
  NS.loadFonts = (ids) => (typeof document === "undefined" || !document.fonts ? Promise.resolve() : Promise.all([400, 700].map((w) => document.fonts.load(`${w} 40px "Nigar Symbols"`, SYMBOLS_SAMPLE).catch(() => 0)).concat([...new Set(ids)].flatMap((id) => { const f = NS.FONTS[id]; return f ? f.w.map((w) => document.fonts.load(`${w} 40px ${f.fam}`, SAMPLE).catch(() => 0)) : []; }))));
  NS.fontsReady = (ids = Object.keys(NS.FONTS)) => NS.loadFonts(ids).then(() => (document.fonts ? document.fonts.ready : 0));

  // ---- environment: units & aspect class ---------------------------------------------------------
  NS.env = (W, H) => ({ W, H, u: Math.min(W, H) / 1000, tall: H > W * 1.18, wide: W > H * 1.18, sq: !(H > W * 1.18) && !(W > H * 1.18), m: Math.min(W, H) * 0.06 });

  // ---- numerals: Persian ۱۲۳ for fa, Arabic-Indic ١٢٣ for Kurdish (Sorani), Latin for English --------
  const FA = "۰۱۲۳۴۵۶۷۸۹", AR = "٠١٢٣٤٥٦٧٨٩";
  NS.numerals = "auto";
  NS.digits = (s, lang, mode) => {
    mode = mode || NS.numerals;
    const to = mode === "latin" ? null : mode === "fa" ? FA : mode === "ar" ? AR : lang === "fa" ? FA : lang === "ku" ? AR : null;
    return to ? String(s).replace(/[0-9]/g, (d) => to[d]) : String(s);
  };
  NS.num = (n, lang, o = {}) => {
    let s = o.dec !== undefined ? Number(n).toFixed(o.dec) : String(Math.round(Number(n) * 100) / 100);
    if (o.group !== false && Math.abs(n) >= 10000) { const [i, f] = s.split("."); s = i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : "٬") + (f ? "." + f : ""); }
    if (lang !== "en") s = s.replace(".", "٫");
    return NS.digits(s, lang);
  };

  // ---- text: direction & measuring ------------------------------------------------------------------
  const RTL_RE = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/, LAT_RE = /[A-Za-z\u00C0-\u024F0-9]/;
  const RTL_ALL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/g, LAT_ALL = /[A-Za-z\u00C0-\u024F]/g;
  NS.isRTL = (s) => RTL_RE.test(s || "");
  /** paragraph direction: majority of letters wins (Persian/Kurdish text with a few English words stays RTL) */
  NS.dirOf = (s, fallback) => {
    s = String(s || ""); const r = (s.match(RTL_ALL) || []).length, l = (s.match(LAT_ALL) || []).length;
    if (!r && !l) return fallback || (NS.lang === "en" ? "ltr" : "rtl");
    return r >= l * 0.7 ? "rtl" : "ltr";
  };
  const fontStr = (weight, size, fam) => `${weight} ${Math.round(size * 100) / 100}px ${fam}`;
  NS.fontStr = fontStr;
  NS.measure = (ctx, text, weight, size, fam, rtl) => { ctx.font = fontStr(weight, size, fam); ctx.direction = rtl === undefined ? (NS.isRTL(text) ? "rtl" : "ltr") : rtl ? "rtl" : "ltr"; return ctx.measureText(text).width; };

  // ---- rich text: **strong**, ==marked==, bidi-aware word units, wrapping, caching ---------------------
  const tokenType = (w) => (RTL_RE.test(w) ? "r" : LAT_RE.test(w) ? "l" : "n");
  function parseMarkup(s) {
    const out = []; let st = 0, buf = "";
    const flush = () => { if (buf) out.push({ t: buf, st }); buf = ""; };
    s = String(s ?? "");
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "*" && s[i + 1] === "*") { flush(); st = st === 1 ? 0 : 1; i++; }
      else if (s[i] === "=" && s[i + 1] === "=") { flush(); st = st === 2 ? 0 : 2; i++; }
      else buf += s[i];
    }
    flush(); return out;
  }
  NS.stripMarkup = (s) => String(s ?? "").replace(/\*\*|==/g, "");
  function tokens(text) {
    const toks = []; let endSpace = true;
    for (const seg of parseMarkup(text)) {
      const parts = seg.t.split("\n");
      parts.forEach((p, pi) => {
        if (pi) { toks.push({ br: 1 }); endSpace = true; }
        const words = p.split(/[ \t]+/); words.forEach((w, wi) => { if (!w) return; const glue = wi === 0 && !endSpace && !/^\s/.test(p) && toks.length && !toks[toks.length - 1].br; toks.push({ w, st: seg.st, ty: tokenType(w), glue }); });
        if (p.length) endSpace = /\s$/.test(p);
      });
    }
    return toks;
  }
  // group consecutive opposite-direction words into one run so "Machine Learning" never flips inside RTL text
  function units(toks, base) {
    const foreign = base === "rtl" ? "l" : "r", out = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.br) { out.push({ br: 1 }); continue; }
      if (t.ty === foreign || (t.ty === "n" && out.length && out[out.length - 1].run && toks[i + 1] && toks[i + 1].ty === foreign)) {
        const last = out[out.length - 1];
        if (last && last.run && !last.br) { last.text += " " + t.w; last.st = last.st === t.st ? last.st : Math.max(last.st, t.st); }
        else out.push({ text: t.w, st: t.st, dir: base === "rtl" ? "ltr" : "rtl", run: 1, glue: t.glue });
      } else out.push({ text: t.w, st: t.st, dir: base, run: 0, glue: t.glue });
    }
    return out;
  }
  const LC = new Map();
  /** layout rich text → {lines:[{u:[{text,w,x,st,dir,i}], w}], w, h, size, lh, dir, count} (cached) */
  NS.layout = (ctx, text, maxW, size, o = {}) => {
    const weight = o.w || 700, fam = o.fam || NS.stack("vazir"), lh = o.lh || 1.4, base = o.dir || NS.dirOf(NS.stripMarkup(text));
    const key = [text, Math.round(maxW), Math.round(size * 10), weight, fam, lh, base].join("\u0001");
    let L = LC.get(key); if (L) return L;
    const us = units(tokens(text), base);
    ctx.font = fontStr(weight, size, fam); ctx.direction = base;
    const space = ctx.measureText(" ").width || size * 0.28, bw = Math.min(weight + 100, 900);
    const lines = []; let cur = { u: [], w: 0 }, idx = 0;
    const push = () => { lines.push(cur); cur = { u: [], w: 0 }; };
    for (const un of us) {
      if (un.br) { push(); continue; }
      ctx.font = fontStr(un.st === 1 ? Math.min(bw, 800) : weight, size, fam); ctx.direction = un.dir; un.w = ctx.measureText(un.text).width; un.i = idx++;
      un.gap = un.glue ? 0 : space; const add = cur.u.length ? un.gap : 0;
      if (cur.u.length && cur.w + add + un.w > maxW) push();
      cur.w += (cur.u.length ? un.gap : 0) + un.w; cur.u.push(un);
    }
    if (cur.u.length || !lines.length) push();
    // x offsets inside a line (relative to the line's left edge)
    for (const ln of lines) { let x = base === "rtl" ? ln.w : 0; ln.u.forEach((un, ui) => { const nx = ln.u[ui + 1], g = nx ? nx.gap : 0; if (base === "rtl") { x -= un.w; un.x = x; x -= g; } else { un.x = x; x += un.w + g; } }); }
    L = { lines, w: Math.max(0, ...lines.map((l) => l.w)), h: lines.length * size * lh, size, lh, dir: base, count: idx, weight, fam, space };
    if (LC.size > 500) LC.delete(LC.keys().next().value);
    LC.set(key, L); return L;
  };
  /** largest font size (≤ max) at which the text fits the box */
  NS.fit = (ctx, text, maxW, maxH, maxSize, o = {}) => {
    const minSize = o.min || 12; let size = maxSize, L;
    for (let i = 0; i < 30; i++) {
      L = NS.layout(ctx, text, maxW, size, o);
      if ((L.h <= maxH && L.w <= maxW * 1.002) || size <= minSize) break;
      size = Math.max(minSize, size * 0.93);
    }
    return L;
  };
  /**
   * draw a layout. (x, y) = left/center/right edge and TOP of the block, per `align` (start|center|end).
   * o.anim(i, count, unit) → {a, dx, dy, sc} per word; o.color, o.strong (color of **word**), o.mark (color of ==word==), o.shadow
   */
  NS.drawLayout = (ctx, L, x, y, o = {}) => {
    const align = o.align || "start", size = L.size, lineH = size * L.lh, rtl = L.dir === "rtl", ink = o.color || "#000";
    ctx.save(); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    if (o.a !== undefined) ctx.globalAlpha *= o.a;
    L.lines.forEach((ln, li) => {
      const x0 = align === "center" ? x - ln.w / 2 : (align === "start") === rtl ? x - ln.w : x, base = y + li * lineH + lineH / 2 + size * 0.34;
      for (const un of ln.u) {
        const f = o.anim ? o.anim(un.i, L.count, un) : null; if (f && f.a <= 0.003) continue;
        ctx.save();
        const ux = x0 + un.x, cx = ux + un.w / 2, cy = base - size * 0.3;
        if (f) { if (f.a !== undefined && f.a < 1) ctx.globalAlpha *= f.a; if (f.dx || f.dy) ctx.translate(f.dx || 0, f.dy || 0); if (f.sc !== undefined && f.sc !== 1) { ctx.translate(cx, cy); ctx.scale(f.sc, f.sc); ctx.translate(-cx, -cy); } }
        if (un.st === 2 && o.mark) { const mp = f && f.mp !== undefined ? f.mp : 1; if (mp > 0) { ctx.fillStyle = o.mark; ctx.globalAlpha *= 0.9; NS.rr(ctx, ux - size * 0.14 + (rtl ? un.w * (1 - mp) : 0), base - size * 0.92, un.w * mp + size * 0.28, size * 1.2, size * 0.22); ctx.fill(); ctx.globalAlpha /= 0.9; } }
        ctx.font = fontStr(un.st === 1 ? Math.min(L.weight + 100, 800) : L.weight, size, L.fam); ctx.direction = un.dir;
        if (o.shadow) { ctx.shadowColor = o.shadow.c || "rgba(0,0,0,.3)"; ctx.shadowBlur = o.shadow.b || 0; ctx.shadowOffsetY = o.shadow.y || 0; }
        if (o.stroke) { ctx.lineWidth = o.stroke.w; ctx.strokeStyle = o.stroke.c; ctx.lineJoin = "round"; ctx.strokeText(un.text, ux, base); }
        ctx.fillStyle = un.st === 1 ? (o.strong || ink) : un.st === 2 && o.markInk ? o.markInk : ink;
        ctx.fillText(un.text, ux, base); ctx.restore();
      }
    });
    ctx.restore();
  };
  /** convenience: fit + draw one block. returns the layout (for height). */
  NS.richText = (ctx, text, x, y, maxW, maxH, size, o = {}) => {
    const L = o.noFit ? NS.layout(ctx, text, maxW, size, o) : NS.fit(ctx, text, maxW, maxH, size, o);
    NS.drawLayout(ctx, L, x, y, o); return L;
  };
  /** one-line text at a point (no wrapping, no markup) */
  NS.text = (ctx, text, x, y, size, o = {}) => {
    if (text === undefined || text === null || text === "" || (o.a !== undefined && o.a <= 0.003)) return 0;
    text = String(text); const rtl = o.rtl === undefined ? NS.isRTL(text) : o.rtl;
    ctx.save(); ctx.font = fontStr(o.w || 700, size, o.fam || NS.stack("vazir")); ctx.direction = rtl ? "rtl" : "ltr"; ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "alphabetic";
    if (o.a !== undefined) ctx.globalAlpha *= o.a;
    if (o.scale && o.scale !== 1) { ctx.translate(x, y); ctx.scale(o.scale, o.scale); x = 0; y = 0; }
    if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
    if (o.shadow) { ctx.shadowColor = o.shadow.c || "rgba(0,0,0,.35)"; ctx.shadowBlur = o.shadow.b || 0; ctx.shadowOffsetY = o.shadow.y || 0; ctx.shadowOffsetX = o.shadow.x || 0; }
    if (o.stroke) { ctx.lineWidth = o.stroke.w; ctx.strokeStyle = o.stroke.c; ctx.lineJoin = "round"; ctx.strokeText(text, x, y); }
    ctx.fillStyle = o.color || "#000"; ctx.fillText(text, x, y); const w = ctx.measureText(text).width; ctx.restore(); return w;
  };
  /** fit a single line: shrink size until the line fits maxW */
  NS.fitLine = (ctx, text, maxW, size, o = {}) => { let s = size; for (let i = 0; i < 24; i++) { const w = NS.measure(ctx, text, o.w || 700, s, o.fam || NS.stack("vazir")); if (w <= maxW || s <= (o.min || 10)) break; s *= 0.92; } return s; };

  // ---- shapes -----------------------------------------------------------------------------------------------
  NS.rr = (ctx, x, y, w, h, r) => {
    r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  };
  NS.panel = (ctx, x, y, w, h, r, o = {}) => {
    ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    if (o.shadow) { ctx.shadowColor = o.shadow.c || "rgba(0,0,0,.22)"; ctx.shadowBlur = o.shadow.b || 30; ctx.shadowOffsetY = o.shadow.y || 10; }
    NS.rr(ctx, x, y, w, h, r);
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    ctx.shadowColor = "transparent";
    if (o.stroke) { ctx.lineWidth = o.lw || 2; ctx.strokeStyle = o.stroke; if (o.dash) ctx.setLineDash(o.dash); ctx.stroke(); }
    ctx.restore();
  };
  NS.line = (ctx, x1, y1, x2, y2, color, w, o = {}) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"; if (o.a !== undefined) ctx.globalAlpha *= o.a; if (o.dash) ctx.setLineDash(o.dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
  NS.circle = (ctx, x, y, r, fill, stroke, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } };
  NS.arrowHead = (ctx, x, y, ang, size, color) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-size, -size * 0.55); ctx.lineTo(-size * 0.7, 0); ctx.lineTo(-size, size * 0.55); ctx.closePath(); ctx.fill(); ctx.restore(); };
  NS.poly = (ctx, pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); } };
  NS.star = (ctx, cx, cy, R, r, n, rot = -Math.PI / 2) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, rad = i % 2 ? r : R; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } ctx.closePath(); };
  NS.glow = (ctx, x, y, r, color, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };

  // ---- off-screen layers ---------------------------------------------------------------------------------
  const make = (w, h) => (typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }));
  NS.makeCanvas = make;
  const pool = new Map();
  NS.layer = (key, w, h) => {
    w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    let L = pool.get(key); if (!L) { const c = make(w, h); L = { c, x: c.getContext("2d", { alpha: true }) }; pool.set(key, L); }
    if (L.c.width < w || L.c.height < h) { L.c.width = Math.max(L.c.width, w); L.c.height = Math.max(L.c.height, h); }
    L.w = w; L.h = h; L.x.setTransform(1, 0, 0, 1, 0, 0); L.x.globalAlpha = 1; L.x.globalCompositeOperation = "source-over"; L.x.shadowColor = "transparent"; L.x.setLineDash([]); L.x.clearRect(0, 0, L.c.width, L.c.height);
    return L;
  };

  // ---- entrance animations (applied around any element) ----------------------------------------------------
  // style: rise | fade | pop | slide | zoom | drop | none. p = 0..1 (already eased by caller if wanted)
  NS.ENTER = ["rise", "fade", "pop", "slide", "zoom", "drop", "none"];
  NS.enter = (ctx, p, style, o = {}) => {
    if (p <= 0.002) return false;
    if (style === "none" || !style) return true;
    const u = o.u || 1, k = 1 - p, dir = o.dir === "rtl" ? -1 : 1, d = (o.dist || 46) * u;
    ctx.globalAlpha *= style === "pop" ? Math.min(1, p * 2.2) : p;
    const cx = o.cx || 0, cy = o.cy || 0;
    if (style === "rise") ctx.translate(0, d * k);
    else if (style === "drop") ctx.translate(0, -d * k);
    else if (style === "slide") ctx.translate(dir * -d * 1.6 * k, 0);
    else if (style === "pop") { const s = 0.72 + 0.28 * NS.ease.back(p); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); }
    else if (style === "zoom") { const s = 1.14 - 0.14 * p; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); }
    return true;
  };
  /** per-word animation factory for NS.drawLayout: style rise|fade|pop|slide|type|none */
  NS.wordAnim = (T, start, style, o = {}) => {
    const step = o.step ?? 0.07, dur = o.dur ?? 0.5, u = o.u || 1, dir = o.dir === "rtl" ? -1 : 1;
    return (i, n) => {
      if (style === "none") return null;
      const p = NS.prog(T, start + i * step, style === "type" ? 0.01 : dur, style === "pop" ? ease.back : ease.out);
      if (style === "type") return { a: p >= 1 ? 1 : 0 };
      if (style === "fade") return { a: p };
      if (style === "pop") return { a: Math.min(1, p * 2), sc: 0.6 + 0.4 * p };
      if (style === "slide") return { a: p, dx: dir * -28 * u * (1 - p) };
      return { a: p, dy: 26 * u * (1 - p) };
    };
  };
  /** mask-wipe reveal (does not break Arabic joining like letter-by-letter would) */
  NS.reveal = (ctx, box, p, dir, draw, soft = 0.22) => {
    if (p <= 0) return; if (p >= 1) { draw(ctx); return; }
    const pad = 12, bx = box.x - pad, by = box.y - pad, bw = box.w + pad * 2, bh = box.h + pad * 2, horiz = dir === "rtl" || dir === "ltr", len = horiz ? bw : bh, edge = Math.max(10, len * soft), front = lerp(-edge, len, p), STEPS = 3;
    const slice = (s0, s1, alpha) => {
      s0 = Math.max(0, s0); s1 = Math.min(len, s1); if (s1 <= s0 || alpha <= 0.004) return;
      ctx.save(); ctx.beginPath();
      if (dir === "rtl") ctx.rect(bx + bw - s1, by, s1 - s0, bh); else if (dir === "ltr") ctx.rect(bx + s0, by, s1 - s0, bh); else if (dir === "up") ctx.rect(bx, by + bh - s1, bw, s1 - s0); else ctx.rect(bx, by + s0, bw, s1 - s0);
      ctx.clip(); if (alpha < 1) ctx.globalAlpha *= alpha; draw(ctx); ctx.restore();
    };
    slice(0, front - edge, 1);
    for (let i = 0; i < STEPS; i++) slice(front - edge + (i * edge) / STEPS, front - edge + ((i + 1) * edge) / STEPS, 1 - (i + 0.5) / STEPS);
  };
  NS.drift = (t, seed, amp = 1, speed = 1) => ({ x: Math.sin(t * 0.6 * speed + seed * 6.1) * amp, y: Math.cos(t * 0.47 * speed + seed * 3.7) * amp });

  // ---- images (assets) -----------------------------------------------------------------------------------------
  const IM = (NS.img = { map: new Map(), onload: null });
  IM.loader = (url) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  IM.url = (id) => NS.config.assetBase + id + "/";
  /** sync getter used while drawing: returns the image if loaded, else starts loading and returns null */
  IM.get = (id) => {
    if (!id) return null; let e = IM.map.get(id);
    if (!e) { e = { img: null, p: IM.loader(IM.url(id)).then((i) => { e.img = i; if (IM.onload) IM.onload(id); return i; }).catch(() => { e.err = true; return null; }) }; IM.map.set(id, e); }
    return e.img;
  };
  IM.load = (id) => { IM.get(id); const e = IM.map.get(id); return e ? e.p : Promise.resolve(null); };
  IM.forget = (id) => IM.map.delete(id);
  /** draw an image into a box: fit = cover | contain | fill; focus = [fx, fy] 0..1 for cover cropping */
  NS.drawImage = (ctx, img, x, y, w, h, fit = "cover", o = {}) => {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; if (!iw || !ih) return;
    let sw = iw, sh = ih, sx = 0, sy = 0, dx = x, dy = y, dw = w, dh = h;
    const zoom = o.zoom || 1, f = o.focus || [0.5, 0.5];
    if (fit === "cover") { const r = Math.max(w / iw, h / ih); sw = w / r / zoom; sh = h / r / zoom; sx = (iw - sw) * clamp(f[0] + (o.px || 0)); sy = (ih - sh) * clamp(f[1] + (o.py || 0)); }
    else if (fit === "contain") { const r = Math.min(w / iw, h / ih) * zoom; dw = iw * r; dh = ih * r; dx = x + (w - dw) / 2; dy = y + (h - dh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh); return { x: dx, y: dy, w: dw, h: dh };
  };

  // ---- empty project ----------------------------------------------------------------------------------------------
  NS.DEFAULT_PROJECT = () => ({
    v: 2, title: "", lang: "fa", numerals: "auto",
    format: { preset: "yt1080", w: 1920, h: 1080, fps: 30 },
    theme: { id: "porcelain", over: {} },
    defaultTx: { type: "fade", dur: 0.7 },
    fade: { in: 0.4, out: 0.9 },
    cam: "slow",
    enter: "rise",
    brand: { show: false, text: "", pos: "br", opacity: 0.75, mark: true, progress: false, asset: null },
    captions: { burn: false, size: 1, pos: "bottom", style: "pill" },
    audio: { music: { src: "none", mood: "calm", asset: null, vol: 0.45, loop: true, duck: 0.3, fadeIn: 1.5, fadeOut: 2.5 }, sfx: { on: true, vol: 0.5 } },
    scenes: [],
  });
})();
