/* ===========================================================================
   Nigar Studio — themes (looks) and animated backgrounds
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, rgba, mix, hslHex, N } = NS;

  // T(id, name, dark, bg1, bg2, ink, muted, accent, accent2, bgStyle, displayFont, bodyFont, extras)
  const T = (id, n, dark, bg1, bg2, ink, muted, accent, accent2, bgStyle, display, body, x = {}) => ({
    id, n, dark, bg: [bg1, bg2], ink, muted, accent, accent2, bgStyle, fonts: { display, body },
    surface: x.surface || (dark ? mix(bg1, "#ffffff", 0.07) : "#ffffff"),
    line: x.line || (dark ? mix(bg1, "#ffffff", 0.2) : mix(bg2, "#000000", 0.14)),
    radius: x.radius ?? 28, motion: x.motion ?? 1, group: dark ? "dark" : "light",
  });
  NS.THEMES = {
    porcelain: T("porcelain", N("پورسلین", "پۆرسەلین", "Porcelain"), false, "#f4f7fc", "#dfe8f6", "#0f1b33", "#55627f", "#0a8f9c", "#e39b0e", "mesh", "vazir", "vazir"),
    parchment: T("parchment", N("نسخه‌ی خطی", "دەستنووس", "Manuscript"), false, "#f5ecd7", "#e8d8b4", "#3a2a14", "#7a6340", "#8a3b12", "#1f5d6b", "paper", "amiri", "mada", { surface: "#fbf5e6", radius: 14 }),
    mint: T("mint", N("پونه", "پونگ", "Mint"), false, "#effaf5", "#d2f0e3", "#0d3b2e", "#4b7a6a", "#0e9f6e", "#e0791c", "dots", "schehe", "vazir"),
    rose: T("rose", N("رز", "گوڵ", "Rose"), false, "#fff2f5", "#fbd9e3", "#4a1024", "#8a5568", "#d6336c", "#5b3fd1", "waves", "ruqaa", "vazir"),
    sun: T("sun", N("خورشید", "خۆر", "Sun"), false, "#fff8e1", "#ffe39a", "#3d2a00", "#7a6221", "#e08a00", "#b3261e", "rays", "kufi", "vazir"),
    sky: T("sky", N("آسمان", "ئاسمان", "Sky"), false, "#eaf4ff", "#cfe5ff", "#0b2545", "#4b6384", "#1d6fe8", "#ff7a59", "bokeh", "montserrat", "vazir"),
    ink: T("ink", N("مرکب", "مرەکەب", "Ink"), false, "#ffffff", "#f0f0f0", "#0a0a0a", "#555555", "#111111", "#d00000", "grid", "kufi", "mada", { radius: 6, line: "#111111" }),
    notebook: T("notebook", N("دفترچه", "دەفتەر", "Notebook"), false, "#fdfdf8", "#f1f4ea", "#1b2a4a", "#5a6785", "#d64545", "#2f6fd6", "lines", "ruqaa", "naskh", { radius: 10 }),
    tile: T("tile", N("کاشی", "کاشی", "Tile"), false, "#eaf6f4", "#cbe8e3", "#0b2a3c", "#4a6b76", "#0b7a8a", "#c9962b", "tile", "schehe", "vazir", { radius: 22 }),
    midnight: T("midnight", N("نیمه‌شب", "نیوەشەو", "Midnight"), true, "#0a1020", "#16213c", "#eef3ff", "#9fb0d6", "#7aa2ff", "#ff9d6c", "stars", "vazir", "vazir"),
    obsidian: T("obsidian", N("ابسیدین زرین", "ئۆبسیدیەن", "Obsidian gold"), true, "#0b0b10", "#17171f", "#f7f1e3", "#b8b09c", "#e5b94e", "#f28c5b", "aurora", "amiri", "vazir", { radius: 20 }),
    ember: T("ember", N("اخگر", "خەڵووز", "Ember"), true, "#150c0a", "#2a1510", "#fff1e8", "#d3a893", "#ff8a4c", "#ffd166", "aurora", "naskh", "vazir"),
    neon: T("neon", N("نئون", "نیۆن", "Neon"), true, "#0c0618", "#1d0b3a", "#f4eaff", "#b9a3e6", "#b66bff", "#2ef2c9", "grid", "kufi", "vazir", { radius: 18 }),
    ocean: T("ocean", N("اقیانوس", "زەریا", "Ocean"), true, "#041c2c", "#08405c", "#eaf9ff", "#9ccfe3", "#3dd5f3", "#ffd166", "waves", "amiri", "vazir"),
    forest: T("forest", N("جنگل", "دارستان", "Forest"), true, "#0b1f17", "#14352a", "#e9f7ef", "#9cc4b0", "#5ad19a", "#e9c46a", "bokeh", "naskh", "vazir"),
    chalkboard: T("chalkboard", N("تخته‌سیاه", "تەختەڕەش", "Chalkboard"), true, "#1e3a32", "#16302a", "#f3f5ee", "#b9c7bf", "#ffd166", "#7bdff2", "chalk", "ruqaa", "mada", { radius: 8, line: "#9fb5aa" }),
    blueprint: T("blueprint", N("نقشه‌ی فنی", "نەخشەی تەکنیکی", "Blueprint"), true, "#0a3560", "#0e4a82", "#e8f3ff", "#9fc7ea", "#8fd3ff", "#ffd166", "blueprint", "kufi", "mada", { radius: 4 }),
    slate: T("slate", N("اسلیت حرفه‌ای", "سڵەیت", "Pro slate"), true, "#0f172a", "#1e293b", "#f1f5f9", "#9fb0c8", "#38bdf8", "#f59e0b", "mesh", "vazir", "vazir", { radius: 16 }),
  };
  NS.THEME_ORDER = ["porcelain", "midnight", "obsidian", "slate", "sky", "mint", "rose", "sun", "parchment", "tile", "notebook", "ink", "ember", "neon", "ocean", "forest", "chalkboard", "blueprint"];
  NS.BG_STYLES = ["mesh", "aurora", "stars", "paper", "grid", "dots", "rays", "waves", "tile", "lines", "blueprint", "chalk", "bokeh", "ripple", "gradient", "solid"];
  NS.BG_NAMES = {
    mesh: N("مش نرم", "مێش", "Soft mesh"), aurora: N("شفق", "شەفەق", "Aurora"), stars: N("ستاره‌ها", "ئەستێرەکان", "Stars"), paper: N("کاغذ", "کاغەز", "Paper"), grid: N("شبکه", "تۆڕ", "Grid"),
    dots: N("نقطه", "خاڵ", "Dots"), rays: N("پرتو", "تیشک", "Rays"), waves: N("موج", "شەپۆل", "Waves"), tile: N("کاشی", "کاشی", "Tile"), lines: N("دفترچه", "دەفتەر", "Notebook"),
    blueprint: N("نقشه‌ی فنی", "نەخشەی تەکنیکی", "Blueprint"), chalk: N("گچ", "تەباشیر", "Chalk"), bokeh: N("بوکه", "بۆکە", "Bokeh"), ripple: N("موج حلقوی", "شەپۆلی بازنەیی", "Ripple"), gradient: N("گرادیان", "گرادیەنت", "Gradient"), solid: N("ساده", "سادە", "Solid"),
  };

  /** "hsl(h s% l%)" → "#rrggbb", because the canvas colour helpers work on hex; other values pass through */
  function toHex(c) {
    const m = /^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*\)$/.exec(c);
    if (!m) return c;
    const h = +m[1], l = m[3] / 100, a = (m[2] / 100) * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
    return "#" + f(0) + f(8) + f(4);
  }
  /** "match app theme": reads the studio UI's CSS variables */
  function appTheme() {
    const cs = getComputedStyle(document.documentElement), v = (n, d) => toHex(cs.getPropertyValue("--" + n).trim() || d);
    const bg = v("bg", "#f4f7fc"), dark = NS.luma(bg) < 0.3;
    return T("app", N("همرنگ برنامه", "هاوڕەنگی بەرنامە", "Match app"), dark, bg, v("panel2", bg), v("ink", "#111"), v("muted", "#667"), v("primary", "#0a8f9c"), v("accent", "#e39b0e"), "mesh", "vazir", "vazir", { surface: v("panel", "#fff"), line: v("line", "#ccd") });
  }
  /** theme spec {id, over:{accent, accent2, bg1, bg2, ink, muted, bgStyle, display, body, radius, motion, bgAsset, bgDim}} → full look */
  NS.resolveTheme = (spec, lang) => {
    const id = (spec && spec.id) || "porcelain";
    const base = id === "app" && typeof document !== "undefined" ? appTheme() : NS.THEMES[id] || NS.THEMES.porcelain;
    const o = (spec && spec.over) || {}, k = JSON.parse(JSON.stringify(base));
    if (o.accent) k.accent = o.accent; if (o.accent2) k.accent2 = o.accent2; if (o.ink) k.ink = o.ink; if (o.muted) k.muted = o.muted;
    if (o.bg1) k.bg[0] = o.bg1; if (o.bg2) k.bg[1] = o.bg2; if (o.bgStyle) k.bgStyle = o.bgStyle;
    if (o.display) k.fonts.display = o.display; if (o.body) k.fonts.body = o.body;
    if (o.radius !== undefined) k.radius = o.radius; if (o.motion !== undefined) k.motion = o.motion;
    if (o.bg1 || o.bg2) { k.dark = NS.luma(k.bg[0]) < 0.35; k.surface = k.dark ? mix(k.bg[0], "#ffffff", 0.07) : "#ffffff"; k.line = k.dark ? mix(k.bg[0], "#ffffff", 0.2) : mix(k.bg[1], "#000000", 0.14); }
    k.bgAsset = o.bgAsset || null; k.bgDim = o.bgDim ?? 0.35;
    k.ink = NS.readable(k.ink, k.bg[0], 5); k.muted = NS.readable(k.muted, k.bg[0], 3.2);
    k.accentInk = NS.readable("#ffffff", k.accent, 3.2) === "#ffffff" ? "#ffffff" : "#0d1117";   // text on an accent-colored fill
    k.good = k.dark ? "#3ddc97" : "#0f9d6a"; k.bad = k.dark ? "#ff6b81" : "#d93a4a";
    k.F = { display: NS.stack(k.fonts.display), body: NS.stack(k.fonts.body), mono: NS.stack("mono") };
    k.rtl = lang !== "en"; k.chip = (h) => NS.chip(h, k.dark);
    return k;
  };

  // ---- backgrounds ------------------------------------------------------------------------------------------------------
  let noiseTile = null;
  const noise = () => { if (noiseTile) return noiseTile; const c = NS.makeCanvas(256, 256), x = c.getContext("2d"), im = x.createImageData(256, 256), r = NS.rng(7); for (let i = 0; i < im.data.length; i += 4) { const v = 90 + r() * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); return (noiseTile = c); };
  const base = (ctx, E, k, ang = 0.35) => { const g = ctx.createLinearGradient(E.W * 0.5 - Math.sin(ang) * E.H, 0, E.W * 0.5 + Math.sin(ang) * E.H, E.H); g.addColorStop(0, k.bg[0]); g.addColorStop(1, k.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, E.W, E.H); };
  const blob = (ctx, x, y, r, c, a) => NS.glow(ctx, x, y, r, c, a);
  const vignette = (ctx, E, k, a = 0.28) => { const g = ctx.createRadialGradient(E.W / 2, E.H / 2, Math.min(E.W, E.H) * 0.45, E.W / 2, E.H / 2, Math.max(E.W, E.H) * 0.78); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${k.dark ? a * 1.4 : a * 0.45})`); ctx.fillStyle = g; ctx.fillRect(0, 0, E.W, E.H); };

  const BG = {
    solid(ctx, E, k) { ctx.fillStyle = k.bg[0]; ctx.fillRect(0, 0, E.W, E.H); },
    gradient(ctx, E, k, t) { base(ctx, E, k, 0.35 + Math.sin(t * 0.2) * 0.2); },
    mesh(ctx, E, k, t) {
      base(ctx, E, k); const R = Math.max(E.W, E.H), m = k.motion, a = k.dark ? 0.3 : 0.22;
      ctx.save(); if (k.dark) ctx.globalCompositeOperation = "lighter";
      blob(ctx, E.W * (0.12 + 0.08 * Math.sin(t * 0.18 * m)), E.H * (0.18 + 0.1 * Math.cos(t * 0.15 * m)), R * 0.55, k.accent, a);
      blob(ctx, E.W * (0.9 + 0.06 * Math.cos(t * 0.17 * m + 1)), E.H * (0.22 + 0.1 * Math.sin(t * 0.2 * m + 2)), R * 0.5, k.accent2, a * 0.8);
      blob(ctx, E.W * (0.7 + 0.12 * Math.sin(t * 0.12 * m + 4)), E.H * (1 + 0.04 * Math.cos(t * 0.25 * m)), R * 0.6, mix(k.accent, k.accent2, 0.5), a * 0.7);
      ctx.restore(); vignette(ctx, E, k, 0.1);
    },
    aurora(ctx, E, k, t) {
      base(ctx, E, k, 0.1); const m = k.motion; ctx.save(); if (k.dark) ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) {
        const c = i === 1 ? k.accent2 : k.accent, y0 = E.H * (0.3 + i * 0.17), amp = E.H * (0.09 + i * 0.02), ph = t * 0.22 * m + i * 2.1;
        const g = ctx.createLinearGradient(0, y0 - amp * 2, 0, y0 + amp * 3); g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.45, rgba(c, k.dark ? 0.26 : 0.16)); g.addColorStop(1, rgba(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, E.H);
        for (let x = 0; x <= E.W + 20; x += 20) ctx.lineTo(x, y0 + Math.sin(x / E.W * 5 + ph) * amp + Math.sin(x / E.W * 11 - ph * 1.3) * amp * 0.4);
        ctx.lineTo(E.W, E.H); ctx.closePath(); ctx.fill();
      }
      ctx.restore(); vignette(ctx, E, k, 0.2);
    },
    stars(ctx, E, k, t) {
      BG.mesh(ctx, E, Object.assign({}, k, { motion: k.motion * 0.5 }), t);
      const r = NS.rng(11), n = Math.round((E.W * E.H) / 9000); ctx.save();
      for (let i = 0; i < n; i++) {
        const x0 = r(), y0 = r(), s = r(), ph = r() * 6.28, sp = 0.4 + r() * 1.2, x = ((x0 * E.W - t * (4 + s * 10) * E.u) % E.W + E.W) % E.W, y = y0 * E.H, a = (0.25 + 0.75 * s) * (0.55 + 0.45 * Math.sin(t * sp + ph));
        ctx.fillStyle = rgba(s > 0.93 ? k.accent : k.ink, a * (k.dark ? 0.9 : 0.5)); const rad = (0.6 + s * 1.7) * E.u; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
        if (s > 0.96) blob(ctx, x, y, rad * 9, k.accent, 0.22 * a);
      }
      ctx.restore(); vignette(ctx, E, k, 0.3);
    },
    paper(ctx, E, k) {
      base(ctx, E, k, 0.2); ctx.save(); ctx.globalAlpha = k.dark ? 0.06 : 0.1; ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = ctx.createPattern(noise(), "repeat"); ctx.fillRect(0, 0, E.W, E.H); ctx.restore(); vignette(ctx, E, k, 0.5);
      const m = E.u * 34, m2 = E.u * 46; ctx.save(); ctx.strokeStyle = rgba(k.accent, 0.35); ctx.lineWidth = E.u * 2.2; ctx.strokeRect(m, m, E.W - m * 2, E.H - m * 2); ctx.lineWidth = E.u; ctx.strokeRect(m2, m2, E.W - m2 * 2, E.H - m2 * 2); ctx.restore();
    },
    grid(ctx, E, k, t) {
      base(ctx, E, k, 0.1); const s = 60 * E.u, off = (t * 8 * E.u * k.motion) % s; ctx.save(); ctx.lineWidth = E.u * 1.2; ctx.strokeStyle = rgba(k.accent, k.dark ? 0.1 : 0.07);
      ctx.beginPath(); for (let x = -off; x < E.W; x += s) { ctx.moveTo(x, 0); ctx.lineTo(x, E.H); } for (let y = -off; y < E.H; y += s) { ctx.moveTo(0, y); ctx.lineTo(E.W, y); } ctx.stroke(); ctx.restore();
      blob(ctx, (0.5 + 0.4 * Math.sin(t * 0.25 * k.motion)) * E.W, E.H * 0.35, Math.max(E.W, E.H) * 0.5, k.accent, k.dark ? 0.2 : 0.1); vignette(ctx, E, k, 0.2);
    },
    dots(ctx, E, k, t) {
      base(ctx, E, k); const s = 44 * E.u; ctx.save();
      for (let y = s / 2; y < E.H; y += s) for (let x = s / 2; x < E.W; x += s) { const d = Math.hypot(x - E.W / 2, y - E.H / 2) / Math.max(E.W, E.H), w = 0.5 + 0.5 * Math.sin(d * 9 - t * 1.1 * k.motion); ctx.fillStyle = rgba(k.accent, (k.dark ? 0.12 : 0.1) + w * 0.14); ctx.beginPath(); ctx.arc(x, y, (1.6 + w * 3.2) * E.u, 0, 6.283); ctx.fill(); }
      ctx.restore(); vignette(ctx, E, k, 0.14);
    },
    rays(ctx, E, k, t) {
      base(ctx, E, k, 0.05); const cx = E.W / 2, cy = E.H * 0.38, R = Math.hypot(E.W, E.H), n = 18, rot = t * 0.05 * k.motion; ctx.save(); ctx.fillStyle = rgba(k.accent, k.dark ? 0.08 : 0.09);
      for (let i = 0; i < n; i += 2) { const a0 = rot + (i / n) * 6.283, a1 = rot + ((i + 1) / n) * 6.283; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fill(); }
      ctx.restore(); blob(ctx, cx, cy, Math.max(E.W, E.H) * 0.5, "#ffffff", k.dark ? 0.06 : 0.45); vignette(ctx, E, k, 0.14);
    },
    waves(ctx, E, k, t) {
      base(ctx, E, k, 0.2); ctx.save();
      for (let i = 0; i < 4; i++) { const y0 = E.H * (0.62 + i * 0.1), amp = E.u * (24 + i * 10), f = 0.006 / E.u * (1 + i * 0.25), sp = (0.5 + i * 0.22) * k.motion; ctx.beginPath(); ctx.moveTo(0, E.H); for (let x = 0; x <= E.W; x += 12) ctx.lineTo(x, y0 + Math.sin(x * f + t * sp + i) * amp); ctx.lineTo(E.W, E.H); ctx.closePath(); ctx.fillStyle = rgba(i % 2 ? k.accent2 : k.accent, k.dark ? 0.1 + i * 0.03 : 0.07 + i * 0.02); ctx.fill(); }
      ctx.restore(); vignette(ctx, E, k, 0.12);
    },
    tile(ctx, E, k, t) {
      base(ctx, E, k, 0.15); const s = 150 * E.u, ox = ((t * 3 * E.u * k.motion) % s) - s, oy = ox * 0.4; ctx.save(); ctx.lineWidth = E.u * 1.8;
      for (let gy = -1; gy * s < E.H + s; gy++) for (let gx = -1; gx * s < E.W + s; gx++) {
        const cx = gx * s + s / 2 + (ox % s), cy = gy * s + s / 2 + (oy % s), R = s * 0.42, r = s * 0.2;
        ctx.strokeStyle = rgba(k.accent, k.dark ? 0.2 : 0.17); NS.star(ctx, cx, cy, R, r * 1.25, 8, Math.PI / 8); ctx.stroke();
        ctx.strokeStyle = rgba(k.accent2, k.dark ? 0.22 : 0.2); ctx.beginPath(); ctx.arc(cx, cy, r * 0.85, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = rgba(k.accent, k.dark ? 0.12 : 0.1); ctx.beginPath(); ctx.moveTo(cx + R, cy); ctx.lineTo(cx + s / 2, cy + s / 2); ctx.moveTo(cx - R, cy); ctx.lineTo(cx - s / 2, cy - s / 2); ctx.stroke();
      }
      ctx.restore(); vignette(ctx, E, k, 0.18);
    },
    lines(ctx, E, k) {
      base(ctx, E, k, 0.05); const s = 58 * E.u, rtl = k.rtl; ctx.save(); ctx.lineWidth = E.u * 1.6; ctx.strokeStyle = rgba(k.accent2, 0.22);
      ctx.beginPath(); for (let y = s * 1.6; y < E.H; y += s) { ctx.moveTo(0, y); ctx.lineTo(E.W, y); } ctx.stroke();
      const mx = rtl ? E.W - E.W * 0.075 : E.W * 0.075; ctx.strokeStyle = rgba(k.accent, 0.4); ctx.lineWidth = E.u * 2.4; ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, E.H); ctx.stroke();
      ctx.fillStyle = rgba(k.ink, 0.1); const hx = rtl ? E.W - E.W * 0.025 : E.W * 0.025; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(hx, E.H * (0.2 + i * 0.3), E.u * 13, 0, 6.283); ctx.fill(); }
      ctx.restore();
    },
    blueprint(ctx, E, k) {
      base(ctx, E, k, 0.05); const s = 24 * E.u; ctx.save(); ctx.lineWidth = E.u; ctx.strokeStyle = rgba(k.ink, 0.07); ctx.beginPath(); for (let x = 0; x < E.W; x += s) { ctx.moveTo(x, 0); ctx.lineTo(x, E.H); } for (let y = 0; y < E.H; y += s) { ctx.moveTo(0, y); ctx.lineTo(E.W, y); } ctx.stroke();
      ctx.strokeStyle = rgba(k.ink, 0.17); ctx.lineWidth = E.u * 1.4; ctx.beginPath(); for (let x = 0; x < E.W; x += s * 5) { ctx.moveTo(x, 0); ctx.lineTo(x, E.H); } for (let y = 0; y < E.H; y += s * 5) { ctx.moveTo(0, y); ctx.lineTo(E.W, y); } ctx.stroke();
      ctx.strokeStyle = rgba(k.accent, 0.5); ctx.lineWidth = E.u * 2; const m = E.u * 30, L = E.u * 38; [[m, m, 1, 1], [E.W - m, m, -1, 1], [m, E.H - m, 1, -1], [E.W - m, E.H - m, -1, -1]].forEach(([x, y, a, b]) => { ctx.beginPath(); ctx.moveTo(x, y + b * L); ctx.lineTo(x, y); ctx.lineTo(x + a * L, y); ctx.stroke(); });
      ctx.restore(); vignette(ctx, E, k, 0.16);
    },
    chalk(ctx, E, k, t) {
      base(ctx, E, k, 0.2); ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "screen"; ctx.fillStyle = ctx.createPattern(noise(), "repeat"); ctx.fillRect(0, 0, E.W, E.H); ctx.restore();
      const r = NS.rng(5); ctx.save(); for (let i = 0; i < 7; i++) blob(ctx, r() * E.W, r() * E.H, E.u * (160 + r() * 260), "#ffffff", 0.035);
      const m = E.u * 30, j = (a) => (r() - 0.5) * E.u * a; ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = E.u * 5; ctx.lineJoin = "round"; for (let p = 0; p < 2; p++) { ctx.beginPath(); ctx.moveTo(m + j(3), m + j(3)); ctx.lineTo(E.W - m + j(3), m + j(3)); ctx.lineTo(E.W - m + j(3), E.H - m + j(3)); ctx.lineTo(m + j(3), E.H - m + j(3)); ctx.closePath(); ctx.stroke(); ctx.lineWidth = E.u * 2; ctx.strokeStyle = "rgba(255,255,255,.12)"; }
      ctx.restore(); vignette(ctx, E, k, 0.3);
    },
    bokeh(ctx, E, k, t) {
      base(ctx, E, k, 0.3); const r = NS.rng(21), R = Math.min(E.W, E.H); ctx.save(); if (k.dark) ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 16; i++) {
        const x0 = r(), y0 = r(), rad = R * (0.05 + r() * 0.14), sp = 0.02 + r() * 0.04, ph = r() * 6.28, c = r() > 0.5 ? k.accent : k.accent2;
        const y = (((y0 - t * sp * k.motion) % 1.2) + 1.2) % 1.2 * E.H - E.H * 0.1, x = x0 * E.W + Math.sin(t * 0.3 + ph) * R * 0.03, a = (k.dark ? 0.2 : 0.16) * (0.6 + 0.4 * Math.sin(t * 0.6 + ph));
        const g = ctx.createRadialGradient(x, y, rad * 0.55, x, y, rad); g.addColorStop(0, rgba(c, a * 0.55)); g.addColorStop(0.85, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
      }
      ctx.restore(); vignette(ctx, E, k, 0.14);
    },
    ripple(ctx, E, k, t) {
      base(ctx, E, k, 0.12); const cx = E.W / 2, cy = E.H / 2, maxR = Math.hypot(E.W, E.H) / 2, n = 5, speed = 0.1 * k.motion;
      ctx.save(); for (let i = 0; i < n; i++) { const ph = ((t * speed + i / n) % 1 + 1) % 1, r = ph * maxR, a = (1 - ph) * (k.dark ? 0.22 : 0.16); ctx.strokeStyle = rgba(i % 2 ? k.accent2 : k.accent, a); ctx.lineWidth = (2 + 7 * (1 - ph)) * E.u; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.stroke(); } ctx.restore(); vignette(ctx, E, k, 0.16);
    },
  };
  NS.drawBackground = (ctx, E, k, t, style) => {
    if (k.bgAsset) {
      const img = NS.img.get(k.bgAsset);
      if (img) { NS.drawImage(ctx, img, 0, 0, E.W, E.H, "cover"); ctx.fillStyle = `rgba(${k.dark ? "6,10,20" : "255,255,255"},${clamp(k.bgDim)})`; ctx.fillRect(0, 0, E.W, E.H); return; }
    }
    (BG[style || k.bgStyle] || BG.mesh)(ctx, E, k, t);
  };
})();
