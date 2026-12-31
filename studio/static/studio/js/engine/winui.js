/* ===========================================================================
   Nigar Studio — Windows 10 / 11 interface simulator (part 1: building blocks)
   شبیه‌ساز رابط ویندوز ۱۰ و ۱۱ برای ساخت آموزش بدون اسکرین‌شات
   لاساییکەرەوەی ڕووکاری ویندۆز ١٠ و ١١ بۆ دروستکردنی فێرکاری بێ وێنەی شاشە

   Everything is drawn as vectors in a 1600×900 design space (large type, so it stays readable in a video) and scaled to any rectangle.
   Every important element has a NAME ("start", "search", "nav_display", "run_ok" …). Names resolve to percentages of the screen, so a lesson script
   can say   click @start   and the same script works in Windows 10 and 11 (names a version lacks are aliased or dropped, never an error).
   Part 2 (winscreens.js) holds the screens.
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, W0 = 1600, H0 = 900, Win = (NS.win = { W0, H0, SCREENS: {}, VERSIONS: ["11", "10"] });

  // ---- palettes -------------------------------------------------------------------------------------------------------------------------
  const PAL = {
    "11": {
      light: { win: "#f3f3f3", pane: "#f9f9f9", card: "#ffffff", line: "#e2e2e2", ink: "#1a1a1a", sub: "#616161", acc: "#0067c0", accInk: "#ffffff", sel: "#e6eff9", tb: "rgba(243,243,243,0.90)", tbInk: "#1a1a1a", fly: "rgba(249,249,249,0.97)", hot: "rgba(0,0,0,0.05)" },
      dark: { win: "#202020", pane: "#272727", card: "#2d2d2d", line: "#3c3c3c", ink: "#ffffff", sub: "#c9c9c9", acc: "#4cc2ff", accInk: "#00131f", sel: "#34404c", tb: "rgba(32,32,32,0.90)", tbInk: "#ffffff", fly: "rgba(40,40,40,0.97)", hot: "rgba(255,255,255,0.07)" },
    },
    "10": {
      light: { win: "#ffffff", pane: "#f2f2f2", card: "#f7f7f7", line: "#d9d9d9", ink: "#000000", sub: "#605e5c", acc: "#0078d4", accInk: "#ffffff", sel: "#cce4f7", tb: "rgba(18,18,18,0.94)", tbInk: "#ffffff", fly: "rgba(30,30,30,0.97)", hot: "rgba(0,0,0,0.06)" },
      dark: { win: "#1f1f1f", pane: "#2b2b2b", card: "#262626", line: "#3b3b3b", ink: "#ffffff", sub: "#c8c8c8", acc: "#4cc2ff", accInk: "#00131f", sel: "#35465a", tb: "rgba(14,14,14,0.95)", tbInk: "#ffffff", fly: "rgba(30,30,30,0.97)", hot: "rgba(255,255,255,0.08)" },
    },
  };

  // ---- the drawing context of one screen --------------------------------------------------------------------------------------------------
  /** g = everything a screen needs: g.R rect · g.T text · g.icon · g.A (record a named element) · palette g.p · version g.ver. In dry mode (anchors only) nothing is painted. */
  function make(ctx, S, d, dry) {
    const ver = d.ver === "10" ? "10" : "11", dark = d.mode === "dark" || (d.mode !== "light" && !!(S && S.k && S.k.dark)), p = PAL[ver][dark ? "dark" : "light"], fam = (S && S.k && S.k.F && S.k.F.body) || "sans-serif", anchors = {};
    const g = { ctx, dry, ver, dark, p, fam, anchors, d };
    g.A = (name, x, y, w, h) => { anchors[name] = { x: (x / W0) * 100, y: (y / H0) * 100, w: (w / W0) * 100, h: (h / H0) * 100 }; };
    g.alias = (from, to) => { if (anchors[to] && !anchors[from]) anchors[from] = anchors[to]; };
    g.R = (x, y, w, h, r, fill, stroke, lw, shadow) => {
      if (dry) return; ctx.save();
      if (shadow) { ctx.shadowColor = shadow.c || "rgba(0,0,0,.28)"; ctx.shadowBlur = shadow.b || 30; ctx.shadowOffsetY = shadow.y === undefined ? 10 : shadow.y; }
      NS.rr(ctx, x, y, w, h, r || 0); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.shadowColor = "transparent"; if (stroke) { ctx.lineWidth = lw || 1.5; ctx.strokeStyle = stroke; ctx.stroke(); } ctx.restore();
    };
    /** text vertically centred on cy */
    g.T = (str, x, cy, size, color, o) => { if (dry || str === "" || str === undefined) return; NS.text(ctx, String(str), x, cy + size * 0.34, size, Object.assign({ color: color || p.ink, fam, w: 400, align: "left", rtl: false }, o || {})); };
    g.circle = (cx, cy, r, fill, stroke, lw) => { if (dry) return; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); } };
    g.line = (x1, y1, x2, y2, c, lw) => { if (dry) return; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineWidth = lw || 2; ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.stroke(); };
    g.pline = (pts, c, lw) => { if (dry) return; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = lw || 2; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = c; ctx.stroke(); };      // open path (chevrons, check marks)
    g.poly = (pts, fill, stroke, lw) => { if (dry) return; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 2; ctx.lineJoin = "round"; ctx.strokeStyle = stroke; ctx.stroke(); } };
    g.icon = (name, cx, cy, s, c, extra) => { if (!dry && ICONS[name]) { ctx.save(); ICONS[name](g, cx, cy, s, c || p.ink, extra); ctx.restore(); } };
    // ---- controls
    g.toggle = (x, y, on) => { g.R(x, y, 64, 32, 16, on ? p.acc : "rgba(0,0,0,0)", on ? null : p.sub, 2); g.circle(on ? x + 48 : x + 16, y + 16, on ? 9 : 7, on ? p.accInk : p.sub); };
    g.btn = (label, x, y, w, h, primary) => { g.R(x, y, w, h, ver === "11" ? 8 : 2, primary ? p.acc : p.card, primary ? null : p.line, 1.5); g.T(label, x + w / 2, y + h / 2, 20, primary ? p.accInk : p.ink, { align: "center" }); };
    g.drop = (label, x, y, w, h) => { g.R(x, y, w, h, ver === "11" ? 8 : 2, p.card, p.line, 1.5); g.T(label, x + 18, y + h / 2, 20); g.icon("chev", x + w - 26, y + h / 2, 16, p.sub); };
    g.slider = (x, y, w, v) => { g.R(x, y - 3, w, 6, 3, p.line); g.R(x, y - 3, w * v, 6, 3, p.acc); g.circle(x + w * v, y, 12, p.acc, p.card, 4); };
    g.check = (x, y, on) => { g.R(x, y, 28, 28, 6, on ? p.acc : "rgba(0,0,0,0)", on ? null : p.sub, 2); if (on) g.pline([[x + 7, y + 15], [x + 12, y + 20], [x + 21, y + 9]], p.accInk, 3); };
    return g;
  }
  Win.make = make;

  // ---- icons (simple vectors, drawn around (cx, cy) in a box of size s) ----------------------------------------------------------------------
  const ICONS = {
    logo(g, cx, cy, s, c) { const gap = s * 0.09, q = (s - gap) / 2, x0 = cx - s / 2, y0 = cy - s / 2; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => g.R(x0 + i * (q + gap), y0 + j * (q + gap), q, q, g.ver === "11" ? q * 0.14 : 0, c)); },
    search(g, cx, cy, s, c) { g.circle(cx - s * 0.08, cy - s * 0.08, s * 0.29, null, c, s * 0.09); g.line(cx + s * 0.14, cy + s * 0.14, cx + s * 0.38, cy + s * 0.38, c, s * 0.1); },
    taskview(g, cx, cy, s, c) { g.R(cx - s * 0.36, cy - s * 0.24, s * 0.5, s * 0.4, s * 0.05, null, c, s * 0.07); g.R(cx - s * 0.12, cy - s * 0.12, s * 0.5, s * 0.4, s * 0.05, g.p.win, c, s * 0.07); },
    widgets(g, cx, cy, s) { const q = s * 0.42, a = [g.p.acc, "#5bc0eb", "#8ac926", "#ffca3a"]; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], k) => g.R(cx - s / 2 + i * (q + s * 0.16), cy - s / 2 + j * (q + s * 0.16), q, q, s * 0.1, a[k])); },
    folder(g, cx, cy, s) { g.R(cx - s * 0.46, cy - s * 0.34, s * 0.42, s * 0.2, s * 0.06, "#e8a912"); g.R(cx - s * 0.46, cy - s * 0.22, s * 0.92, s * 0.58, s * 0.07, "#ffc83d"); g.R(cx - s * 0.46, cy - s * 0.1, s * 0.92, s * 0.46, s * 0.07, "#ffd869"); },
    edge(g, cx, cy, s) { if (g.dry) return; const c = g.ctx, gr = c.createLinearGradient(cx - s / 2, cy + s / 2, cx + s / 2, cy - s / 2); gr.addColorStop(0, "#1a6fd6"); gr.addColorStop(0.55, "#12b5c9"); gr.addColorStop(1, "#46d37a"); c.beginPath(); c.arc(cx, cy, s * 0.46, 0, 7); c.fillStyle = gr; c.fill(); c.beginPath(); c.arc(cx + s * 0.06, cy + s * 0.05, s * 0.24, 0, 7); c.fillStyle = "rgba(255,255,255,.88)"; c.fill(); c.beginPath(); c.arc(cx + s * 0.1, cy + s * 0.07, s * 0.15, 0, 7); c.fillStyle = "#1a8fd8"; c.fill(); },
    store(g, cx, cy, s) { g.R(cx - s * 0.42, cy - s * 0.2, s * 0.84, s * 0.6, s * 0.09, "#1f6feb"); if (!g.dry) { g.ctx.beginPath(); g.ctx.arc(cx, cy - s * 0.2, s * 0.2, Math.PI, 0); g.ctx.lineWidth = s * 0.07; g.ctx.strokeStyle = "#1f6feb"; g.ctx.stroke(); } g.icon("logo", cx, cy + s * 0.06, s * 0.34, "#ffffff"); },
    gear(g, cx, cy, s, c) { if (g.dry) return; const x = g.ctx; x.translate(cx, cy); for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillStyle = c; x.fillRect(-s * 0.07, -s * 0.46, s * 0.14, s * 0.2); } x.beginPath(); x.arc(0, 0, s * 0.3, 0, 7); x.lineWidth = s * 0.14; x.strokeStyle = c; x.stroke(); },
    wifi(g, cx, cy, s, c) { if (g.dry) return; const x = g.ctx; for (let i = 1; i <= 3; i++) { x.beginPath(); x.arc(cx, cy + s * 0.3, s * 0.2 * i, Math.PI * 1.22, Math.PI * 1.78); x.lineWidth = s * 0.09; x.strokeStyle = c; x.lineCap = "round"; x.stroke(); } g.circle(cx, cy + s * 0.3, s * 0.06, c); },
    volume(g, cx, cy, s, c) { g.poly([[cx - s * 0.42, cy - s * 0.14], [cx - s * 0.2, cy - s * 0.14], [cx + s * 0.04, cy - s * 0.34], [cx + s * 0.04, cy + s * 0.34], [cx - s * 0.2, cy + s * 0.14], [cx - s * 0.42, cy + s * 0.14]], c); if (!g.dry) { g.ctx.beginPath(); g.ctx.arc(cx + s * 0.04, cy, s * 0.24, -0.9, 0.9); g.ctx.lineWidth = s * 0.08; g.ctx.strokeStyle = c; g.ctx.stroke(); } },
    battery(g, cx, cy, s, c) { g.R(cx - s * 0.46, cy - s * 0.2, s * 0.84, s * 0.4, s * 0.06, null, c, s * 0.07); g.R(cx + s * 0.4, cy - s * 0.09, s * 0.07, s * 0.18, 2, c); g.R(cx - s * 0.38, cy - s * 0.12, s * 0.58, s * 0.24, s * 0.03, "#4cc36b"); },
    bell(g, cx, cy, s, c) { if (g.dry) return; const x = g.ctx; x.beginPath(); x.moveTo(cx - s * 0.32, cy + s * 0.22); x.quadraticCurveTo(cx - s * 0.2, cy + s * 0.1, cx - s * 0.2, cy - s * 0.1); x.quadraticCurveTo(cx - s * 0.2, cy - s * 0.34, cx, cy - s * 0.34); x.quadraticCurveTo(cx + s * 0.2, cy - s * 0.34, cx + s * 0.2, cy - s * 0.1); x.quadraticCurveTo(cx + s * 0.2, cy + s * 0.1, cx + s * 0.32, cy + s * 0.22); x.closePath(); x.lineWidth = s * 0.08; x.strokeStyle = c; x.stroke(); g.circle(cx, cy + s * 0.34, s * 0.07, c); },
    chev(g, cx, cy, s, c, dir) { const a = s * 0.22, d = dir || "down", pts = d === "down" ? [[cx - a, cy - a / 2], [cx, cy + a / 2], [cx + a, cy - a / 2]] : d === "up" ? [[cx - a, cy + a / 2], [cx, cy - a / 2], [cx + a, cy + a / 2]] : d === "right" ? [[cx - a / 2, cy - a], [cx + a / 2, cy], [cx - a / 2, cy + a]] : [[cx + a / 2, cy - a], [cx - a / 2, cy], [cx + a / 2, cy + a]]; g.pline(pts, c, s * 0.1); },
    power(g, cx, cy, s, c) { if (g.dry) return; g.ctx.beginPath(); g.ctx.arc(cx, cy + s * 0.04, s * 0.3, -Math.PI * 0.3, Math.PI * 1.3); g.ctx.lineWidth = s * 0.09; g.ctx.strokeStyle = c; g.ctx.lineCap = "round"; g.ctx.stroke(); g.line(cx, cy - s * 0.38, cx, cy - s * 0.02, c, s * 0.09); },
    user(g, cx, cy, s, c) { g.circle(cx, cy - s * 0.14, s * 0.2, c); if (!g.dry) { g.ctx.beginPath(); g.ctx.arc(cx, cy + s * 0.5, s * 0.36, Math.PI, 0); g.ctx.fillStyle = c; g.ctx.fill(); } },
    file(g, cx, cy, s, c) { g.poly([[cx - s * 0.3, cy - s * 0.42], [cx + s * 0.1, cy - s * 0.42], [cx + s * 0.3, cy - s * 0.22], [cx + s * 0.3, cy + s * 0.42], [cx - s * 0.3, cy + s * 0.42]], "#ffffff", c || "#8a8a8a", s * 0.06); g.poly([[cx + s * 0.1, cy - s * 0.42], [cx + s * 0.1, cy - s * 0.22], [cx + s * 0.3, cy - s * 0.22]], "#d7d7d7"); },
    image(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.32, s * 0.8, s * 0.64, s * 0.06, "#cfe6fb", "#5aa0e6", s * 0.05); g.poly([[cx - s * 0.36, cy + s * 0.28], [cx - s * 0.1, cy - s * 0.06], [cx + s * 0.06, cy + s * 0.14], [cx + s * 0.2, cy - s * 0.02], [cx + s * 0.36, cy + s * 0.28]], "#4caf6e"); g.circle(cx + s * 0.2, cy - s * 0.16, s * 0.07, "#ffd166"); },
    doc(g, cx, cy, s, c) { g.icon("file", cx, cy, s, c); g.R(cx - s * 0.18, cy - s * 0.1, s * 0.36, s * 0.06, 2, "#2b6cb0"); g.R(cx - s * 0.18, cy + s * 0.04, s * 0.36, s * 0.06, 2, "#2b6cb0"); g.R(cx - s * 0.18, cy + s * 0.18, s * 0.24, s * 0.06, 2, "#2b6cb0"); },
    sheet(g, cx, cy, s, c) { g.icon("file", cx, cy, s, c); g.R(cx - s * 0.18, cy - s * 0.12, s * 0.36, s * 0.34, 2, "#e3f4e8", "#1e8e4d", s * 0.03); },
    monitor(g, cx, cy, s, c) { g.R(cx - s * 0.44, cy - s * 0.34, s * 0.88, s * 0.56, s * 0.05, "#d9ecff", c || "#4a90d9", s * 0.06); g.R(cx - s * 0.14, cy + s * 0.22, s * 0.28, s * 0.1, 2, c || "#4a90d9"); g.R(cx - s * 0.26, cy + s * 0.3, s * 0.52, s * 0.06, 2, c || "#4a90d9"); },
    trash(g, cx, cy, s, c) { g.poly([[cx - s * 0.26, cy - s * 0.2], [cx + s * 0.26, cy - s * 0.2], [cx + s * 0.2, cy + s * 0.4], [cx - s * 0.2, cy + s * 0.4]], "#cfe6fb", c || "#5a8fc8", s * 0.05); g.R(cx - s * 0.32, cy - s * 0.3, s * 0.64, s * 0.09, 2, c || "#5a8fc8"); g.line(cx - s * 0.08, cy - s * 0.1, cx - s * 0.06, cy + s * 0.3, c || "#5a8fc8", s * 0.04); g.line(cx + s * 0.08, cy - s * 0.1, cx + s * 0.06, cy + s * 0.3, c || "#5a8fc8", s * 0.04); },
    home(g, cx, cy, s, c) { g.poly([[cx - s * 0.4, cy], [cx, cy - s * 0.38], [cx + s * 0.4, cy], [cx + s * 0.28, cy], [cx + s * 0.28, cy + s * 0.36], [cx - s * 0.28, cy + s * 0.36], [cx - s * 0.28, cy]], null, c, s * 0.07); },
    download(g, cx, cy, s, c) { g.line(cx, cy - s * 0.34, cx, cy + s * 0.18, c, s * 0.1); g.poly([[cx - s * 0.22, cy], [cx, cy + s * 0.24], [cx + s * 0.22, cy]], null, c, s * 0.1); g.line(cx - s * 0.32, cy + s * 0.36, cx + s * 0.32, cy + s * 0.36, c, s * 0.09); },
    desktop(g, cx, cy, s, c) { g.R(cx - s * 0.42, cy - s * 0.32, s * 0.84, s * 0.64, s * 0.06, "#4a90d9"); g.R(cx - s * 0.42, cy + s * 0.18, s * 0.84, s * 0.14, 2, "#2d63a8"); },
    music(g, cx, cy, s) { g.line(cx + s * 0.16, cy - s * 0.32, cx + s * 0.16, cy + s * 0.2, "#e5484d", s * 0.09); g.circle(cx + s * 0.02, cy + s * 0.22, s * 0.16, "#e5484d"); g.line(cx + s * 0.16, cy - s * 0.32, cx + s * 0.4, cy - s * 0.2, "#e5484d", s * 0.09); },
    video(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.28, s * 0.8, s * 0.56, s * 0.08, "#8a5cf5"); g.poly([[cx - s * 0.08, cy - s * 0.14], [cx + s * 0.16, cy], [cx - s * 0.08, cy + s * 0.14]], "#ffffff"); },
    network(g, cx, cy, s, c) { g.circle(cx, cy, s * 0.36, null, c || "#4a90d9", s * 0.06); g.line(cx - s * 0.36, cy, cx + s * 0.36, cy, c || "#4a90d9", s * 0.05); if (!g.dry) { g.ctx.beginPath(); g.ctx.ellipse(cx, cy, s * 0.16, s * 0.36, 0, 0, 7); g.ctx.lineWidth = s * 0.05; g.ctx.strokeStyle = c || "#4a90d9"; g.ctx.stroke(); } },
    bluetooth(g, cx, cy, s, c) { g.poly([[cx - s * 0.2, cy - s * 0.18], [cx + s * 0.2, cy + s * 0.18], [cx, cy + s * 0.36], [cx, cy - s * 0.36], [cx + s * 0.2, cy - s * 0.18], [cx - s * 0.2, cy + s * 0.18]], null, c, s * 0.07); },
    plane(g, cx, cy, s, c) { g.poly([[cx - s * 0.4, cy + s * 0.04], [cx + s * 0.4, cy - s * 0.1], [cx + s * 0.4, cy + s * 0.02], [cx + s * 0.02, cy + s * 0.14], [cx - s * 0.1, cy + s * 0.36], [cx - s * 0.18, cy + s * 0.3], [cx - s * 0.1, cy + s * 0.08]], c); },
    brush(g, cx, cy, s, c) { g.line(cx - s * 0.3, cy + s * 0.3, cx + s * 0.24, cy - s * 0.24, c, s * 0.14); g.circle(cx - s * 0.32, cy + s * 0.32, s * 0.12, "#e5484d"); },
    apps(g, cx, cy, s, c) { const q = s * 0.26; [-1, 1].forEach((i) => [-1, 1].forEach((j) => g.R(cx + i * s * 0.18 - q / 2, cy + j * s * 0.18 - q / 2, q, q, 2, c))); },
    clock(g, cx, cy, s, c) { g.circle(cx, cy, s * 0.38, null, c, s * 0.07); g.line(cx, cy, cx, cy - s * 0.2, c, s * 0.07); g.line(cx, cy, cx + s * 0.16, cy + s * 0.08, c, s * 0.07); },
    game(g, cx, cy, s, c) { g.R(cx - s * 0.42, cy - s * 0.18, s * 0.84, s * 0.4, s * 0.16, null, c, s * 0.07); g.line(cx - s * 0.24, cy, cx - s * 0.08, cy, c, s * 0.07); g.line(cx - s * 0.16, cy - s * 0.08, cx - s * 0.16, cy + s * 0.08, c, s * 0.07); g.circle(cx + s * 0.18, cy, s * 0.05, c); },
    access(g, cx, cy, s, c) { g.circle(cx, cy - s * 0.3, s * 0.08, c); g.line(cx - s * 0.3, cy - s * 0.12, cx + s * 0.3, cy - s * 0.12, c, s * 0.08); g.line(cx, cy - s * 0.12, cx, cy + s * 0.1, c, s * 0.08); g.line(cx, cy + s * 0.1, cx - s * 0.2, cy + s * 0.38, c, s * 0.08); g.line(cx, cy + s * 0.1, cx + s * 0.2, cy + s * 0.38, c, s * 0.08); },
    shield(g, cx, cy, s, c) { g.poly([[cx, cy - s * 0.4], [cx + s * 0.32, cy - s * 0.26], [cx + s * 0.28, cy + s * 0.14], [cx, cy + s * 0.4], [cx - s * 0.28, cy + s * 0.14], [cx - s * 0.32, cy - s * 0.26]], null, c, s * 0.07); },
    refresh(g, cx, cy, s, c) { if (!g.dry) { g.ctx.beginPath(); g.ctx.arc(cx, cy, s * 0.32, 0.4, Math.PI * 1.7); g.ctx.lineWidth = s * 0.09; g.ctx.strokeStyle = c; g.ctx.stroke(); } g.poly([[cx + s * 0.18, cy - s * 0.4], [cx + s * 0.4, cy - s * 0.18], [cx + s * 0.1, cy - s * 0.14]], c); },
    sun(g, cx, cy, s, c) { g.circle(cx, cy, s * 0.17, c); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.line(cx + Math.cos(a) * s * 0.28, cy + Math.sin(a) * s * 0.28, cx + Math.cos(a) * s * 0.4, cy + Math.sin(a) * s * 0.4, c, s * 0.07); } },
    cut(g, cx, cy, s, c) { g.line(cx - s * 0.2, cy - s * 0.36, cx + s * 0.2, cy + s * 0.18, c, s * 0.08); g.line(cx + s * 0.2, cy - s * 0.36, cx - s * 0.2, cy + s * 0.18, c, s * 0.08); g.circle(cx - s * 0.2, cy + s * 0.3, s * 0.1, null, c, s * 0.07); g.circle(cx + s * 0.2, cy + s * 0.3, s * 0.1, null, c, s * 0.07); },
    copy(g, cx, cy, s, c) { g.R(cx - s * 0.34, cy - s * 0.36, s * 0.46, s * 0.56, s * 0.06, null, c, s * 0.07); g.R(cx - s * 0.12, cy - s * 0.18, s * 0.46, s * 0.56, s * 0.06, g.p.win, c, s * 0.07); },
    paste(g, cx, cy, s, c) { g.R(cx - s * 0.34, cy - s * 0.3, s * 0.68, s * 0.74, s * 0.07, null, c, s * 0.07); g.R(cx - s * 0.16, cy - s * 0.42, s * 0.32, s * 0.16, s * 0.05, c); g.line(cx - s * 0.18, cy, cx + s * 0.18, cy, c, s * 0.06); g.line(cx - s * 0.18, cy + s * 0.16, cx + s * 0.18, cy + s * 0.16, c, s * 0.06); },
    share(g, cx, cy, s, c) { g.pline([[cx - s * 0.32, cy - s * 0.02], [cx - s * 0.32, cy + s * 0.36], [cx + s * 0.32, cy + s * 0.36], [cx + s * 0.32, cy - s * 0.02]], c, s * 0.07); g.line(cx, cy + s * 0.14, cx, cy - s * 0.4, c, s * 0.07); g.pline([[cx - s * 0.16, cy - s * 0.24], [cx, cy - s * 0.4], [cx + s * 0.16, cy - s * 0.24]], c, s * 0.07); },
    plus(g, cx, cy, s, c) { g.line(cx - s * 0.3, cy, cx + s * 0.3, cy, c, s * 0.09); g.line(cx, cy - s * 0.3, cx, cy + s * 0.3, c, s * 0.09); },
    close(g, cx, cy, s, c) { g.line(cx - s * 0.3, cy - s * 0.3, cx + s * 0.3, cy + s * 0.3, c, s * 0.08); g.line(cx + s * 0.3, cy - s * 0.3, cx - s * 0.3, cy + s * 0.3, c, s * 0.08); },
    max(g, cx, cy, s, c) { g.R(cx - s * 0.3, cy - s * 0.3, s * 0.6, s * 0.6, 0, null, c, s * 0.08); },
    min(g, cx, cy, s, c) { g.line(cx - s * 0.3, cy, cx + s * 0.3, cy, c, s * 0.08); },
    note(g, cx, cy, s) { g.R(cx - s * 0.34, cy - s * 0.4, s * 0.68, s * 0.8, s * 0.06, "#fff4a8", "#d4b72c", s * 0.05); [-0.2, -0.02, 0.16].forEach((o) => g.line(cx - s * 0.2, cy + s * o, cx + s * 0.2, cy + s * o, "#c9a91e", s * 0.05)); },
    calc(g, cx, cy, s) { g.R(cx - s * 0.32, cy - s * 0.4, s * 0.64, s * 0.8, s * 0.08, "#4a5568"); g.R(cx - s * 0.24, cy - s * 0.32, s * 0.48, s * 0.18, 2, "#cfe6fb"); [[-0.14, 0], [0.14, 0], [-0.14, 0.2], [0.14, 0.2]].forEach(([x, y]) => g.R(cx + s * x - s * 0.08, cy + s * y - s * 0.02 + 0.0, s * 0.16, s * 0.14, 2, "#e2e8f0")); },
    mail(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.26, s * 0.8, s * 0.52, s * 0.06, "#2b88d8"); g.poly([[cx - s * 0.4, cy - s * 0.2], [cx, cy + s * 0.08], [cx + s * 0.4, cy - s * 0.2]], null, "#ffffff", s * 0.05); },
    calendar(g, cx, cy, s) { g.R(cx - s * 0.38, cy - s * 0.34, s * 0.76, s * 0.72, s * 0.06, "#ffffff", "#2b88d8", s * 0.05); g.R(cx - s * 0.38, cy - s * 0.34, s * 0.76, s * 0.18, s * 0.04, "#2b88d8"); },
    camera(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.22, s * 0.8, s * 0.56, s * 0.08, "#475569"); g.circle(cx, cy + s * 0.06, s * 0.17, "#94d2ff"); },
    terminal(g, cx, cy, s) { g.R(cx - s * 0.42, cy - s * 0.34, s * 0.84, s * 0.68, s * 0.08, "#1f2937"); g.poly([[cx - s * 0.26, cy - s * 0.14], [cx - s * 0.08, cy], [cx - s * 0.26, cy + s * 0.14]], null, "#7ee787", s * 0.06); g.line(cx, cy + s * 0.16, cx + s * 0.22, cy + s * 0.16, "#7ee787", s * 0.06); },
    weather(g, cx, cy, s) { g.circle(cx - s * 0.1, cy - s * 0.1, s * 0.2, "#ffc83d"); g.R(cx - s * 0.32, cy, s * 0.7, s * 0.28, s * 0.14, "#cfe0f2"); },
    maps(g, cx, cy, s) { g.poly([[cx - s * 0.38, cy - s * 0.3], [cx - s * 0.1, cy - s * 0.4], [cx + s * 0.1, cy - s * 0.3], [cx + s * 0.38, cy - s * 0.4], [cx + s * 0.38, cy + s * 0.3], [cx + s * 0.1, cy + s * 0.4], [cx - s * 0.1, cy + s * 0.3], [cx - s * 0.38, cy + s * 0.4]], "#7bd18a"); g.circle(cx, cy - s * 0.04, s * 0.1, "#e5484d"); },
    xbox(g, cx, cy, s) { g.circle(cx, cy, s * 0.4, "#2f9e44"); g.line(cx - s * 0.18, cy - s * 0.18, cx + s * 0.18, cy + s * 0.18, "#ffffff", s * 0.08); g.line(cx + s * 0.18, cy - s * 0.18, cx - s * 0.18, cy + s * 0.18, "#ffffff", s * 0.08); },
    movie(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.3, s * 0.8, s * 0.6, s * 0.08, "#6d28d9"); g.poly([[cx - s * 0.1, cy - s * 0.14], [cx + s * 0.16, cy], [cx - s * 0.1, cy + s * 0.14]], "#ffffff"); },
    paint(g, cx, cy, s) { g.circle(cx, cy, s * 0.4, "#f59e0b"); [[-0.16, -0.12, "#ef4444"], [0.12, -0.16, "#22c55e"], [0.18, 0.1, "#3b82f6"], [-0.1, 0.18, "#ffffff"]].forEach(([x, y, c]) => g.circle(cx + s * x, cy + s * y, s * 0.07, c)); },
    clipchamp(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8, s * 0.16, "#7c3aed"); g.poly([[cx - s * 0.1, cy - s * 0.16], [cx + s * 0.18, cy], [cx - s * 0.1, cy + s * 0.16]], "#ffffff"); },
    photos(g, cx, cy, s) { g.R(cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8, s * 0.12, "#e0f2fe"); g.poly([[cx - s * 0.36, cy + s * 0.34], [cx - s * 0.08, cy - s * 0.04], [cx + s * 0.08, cy + s * 0.16], [cx + s * 0.38, cy - s * 0.1], [cx + s * 0.38, cy + s * 0.34]], "#22a06b"); g.circle(cx + s * 0.18, cy - s * 0.22, s * 0.08, "#ffd166"); },
  };
  Win.ICONS = ICONS;

  // ---- shared pieces ---------------------------------------------------------------------------------------------------------------------
  /** a window with a title bar. Returns the content box. 11: rounded + Mica · 10: square */
  Win.windowFrame = (g, x, y, w, h, title, icon, tabs) => {
    const p = g.p, v11 = g.ver === "11", th = v11 ? 56 : 46;
    g.R(x, y, w, h, v11 ? 14 : 0, p.win, g.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)", 1.5, { b: 46, y: 18, c: "rgba(0,0,0,.35)" });
    if (icon) g.icon(icon, x + 34, y + th / 2, 26, p.ink); g.T(title, x + (icon ? 62 : 22), y + th / 2, 20, p.ink);
    const bw = v11 ? 48 : 56; if (!v11) g.R(x + w - bw, y, bw, th, 0, "#c42b1c");
    [["min", 2], ["max", 1], ["close", 0]].forEach(([n, i]) => g.icon(n, x + w - bw * i - bw / 2 - (v11 ? 8 : 0), y + th / 2, 22, !v11 && n === "close" ? "#ffffff" : p.ink));
    g.A("win_close", x + w - bw - (v11 ? 8 : 0), y, bw, th); g.A("win_max", x + w - bw * 2 - (v11 ? 8 : 0), y, bw, th); g.A("win_min", x + w - bw * 3 - (v11 ? 8 : 0), y, bw, th); g.A("titlebar", x, y, w - bw * 3, th);
    return { x, y: y + th, w, h: h - th, top: y + th };
  };

  /** wallpaper: Windows 11 "bloom" or the Windows 10 blue with light beams */
  Win.wallpaper = (g) => {
    if (g.dry) return; const c = g.ctx;
    if (g.ver === "11") { const gr = c.createLinearGradient(0, 0, W0, H0); if (g.dark) { gr.addColorStop(0, "#070d24"); gr.addColorStop(0.55, "#10246a"); gr.addColorStop(1, "#1a3a9c"); } else { gr.addColorStop(0, "#dfeafa"); gr.addColorStop(0.5, "#a9c8f2"); gr.addColorStop(1, "#e8d8f2"); } c.fillStyle = gr; c.fillRect(0, 0, W0, H0);
      c.save(); c.translate(800, 470); const col = g.dark ? ["rgba(60,120,255,.55)", "rgba(110,80,230,.5)", "rgba(30,190,235,.45)"] : ["rgba(70,130,235,.55)", "rgba(150,110,235,.45)", "rgba(60,190,230,.45)"]; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.ellipse(210, 0, 250, 96, 0, 0, 7); c.fillStyle = col[i % 3]; c.fill(); } c.restore(); }
    else { const gr = c.createLinearGradient(0, 0, W0, H0); gr.addColorStop(0, "#082a63"); gr.addColorStop(0.6, "#0f5fb8"); gr.addColorStop(1, "#2a97e8"); c.fillStyle = gr; c.fillRect(0, 0, W0, H0);
      c.fillStyle = "rgba(255,255,255,.12)"; [[[900, 150], [1250, 250], [1250, 470], [900, 470]], [[700, 290], [860, 290], [860, 520], [700, 520]], [[1290, 250], [1480, 300], [1480, 470], [1290, 470]]].forEach((pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); });
      const rg = c.createRadialGradient(1060, 360, 10, 1060, 360, 520); rg.addColorStop(0, "rgba(160,220,255,.5)"); rg.addColorStop(1, "rgba(160,220,255,0)"); c.fillStyle = rg; c.fillRect(0, 0, W0, H0); }
  };
  Win.desktopIcons = (g) => {
    [["recyclebin", "trash", "Recycle Bin", 36], ["thispc", "monitor", "This PC", 176]].forEach(([id, ic, label, y]) => { g.icon(ic, 82, y + 44, 64, ic === "trash" ? "#3f78b5" : "#2f6fb3"); g.T(label, 82, y + 108, 17, "#ffffff", { align: "center" }); g.A(id, 20, y - 6, 124, 140); });
  };

  // ---- the taskbar ------------------------------------------------------------------------------------------------------------------------
  /** o.active = name of the highlighted app ("explorer"…) · o.start = the Start button is "pressed" */
  Win.taskbar = (g, o) => {
    o = o || {}; const p = g.p, v11 = g.ver === "11", h = 64, y = H0 - h, ink = p.tbInk; g.R(0, y, W0, h, 0, p.tb, g.dark ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.08)", 1); g.A("taskbar", 0, y, W0, h);
    const cell = 62, icon = (name, ic, x, sz, c) => { g.A(name, x, y + 2, cell, h - 4); if (o.active === name) { g.R(x + 4, y + 4, cell - 8, h - 8, 10, g.dark || !v11 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.06)"); g.R(x + cell / 2 - 10, y + h - 8, 20, 4, 2, p.acc); } else if (name === "explorer" || name === "edge") g.R(x + cell / 2 - 4, y + h - 8, 8, 4, 2, "rgba(128,128,128,.8)"); g.icon(ic, x + cell / 2, y + h / 2 - 1, sz, c); };
    if (v11) { const items = [["start", "logo", 30], ["search", "search", 28], ["taskview", "taskview", 28], ["widgets", "widgets", 28], ["explorer", "folder", 34], ["edge", "edge", 32], ["store", "store", 32]], x0 = W0 / 2 - (items.length * cell) / 2;
      items.forEach(([n, ic, sz], i) => { const x = x0 + i * cell; if (n === "start" && o.start) g.R(x + 4, y + 4, cell - 8, h - 8, 10, "rgba(128,128,128,.18)"); icon(n, ic, x, sz, n === "start" ? p.acc : ic === "search" || ic === "taskview" ? ink : undefined); }); }
    else { g.A("start", 0, y, 66, h); if (o.start) g.R(0, y, 66, h, 0, "rgba(255,255,255,.18)"); g.icon("logo", 33, y + h / 2, 28, "#ffffff"); g.R(66, y, 360, h, 0, "#ffffff", null); g.A("search", 66, y, 360, h); g.icon("search", 100, y + h / 2, 26, "#444444"); g.T("Type here to search", 130, y + h / 2, 20, "#555555");
      [["taskview", "taskview", 446], ["explorer", "folder", 512], ["edge", "edge", 578], ["store", "store", 644]].forEach(([n, ic, x]) => icon(n, ic, x, ic === "folder" ? 34 : 30, ic === "taskview" ? ink : undefined)); }
    // tray + clock
    const tx = W0 - (v11 ? 560 : 520); g.A("tray", tx, y, W0 - tx, h);
    g.icon("chev", tx + 24, y + h / 2, 22, ink, "up"); g.A("trayoverflow", tx, y, 48, h);
    if (v11) { g.R(tx + 66, y + 8, 170, h - 16, 8, g.dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.05)"); g.icon("wifi", tx + 104, y + h / 2, 28, ink); g.icon("volume", tx + 152, y + h / 2, 28, ink); g.icon("battery", tx + 204, y + h / 2, 28, ink); g.A("quicksettings", tx + 66, y + 8, 170, h - 16); g.A("wifi", tx + 84, y + 8, 40, h - 16); g.A("volume", tx + 132, y + 8, 40, h - 16); g.A("battery", tx + 184, y + 8, 40, h - 16); }
    else { g.icon("wifi", tx + 90, y + h / 2, 28, ink); g.icon("volume", tx + 140, y + h / 2, 28, ink); g.icon("battery", tx + 190, y + h / 2, 28, ink); g.A("wifi", tx + 70, y, 40, h); g.A("volume", tx + 120, y, 40, h); g.A("battery", tx + 170, y, 40, h); }
    const cx = tx + (v11 ? 330 : 300); g.T("10:42 AM", cx, y + h / 2 - 12, 19, ink, { align: "center" }); g.T("12/14/2026", cx, y + h / 2 + 13, 17, ink, { align: "center" }); g.A("clock", cx - 68, y, 136, h);
    g.icon("bell", W0 - (v11 ? 56 : 62), y + h / 2, 28, ink); g.A("notifications", W0 - (v11 ? 90 : 96), y, 90, h); if (!v11) { g.R(W0 - 8, y, 8, h, 0, "rgba(255,255,255,.25)"); g.A("showdesktop", W0 - 8, y, 8, h); }
    if (v11) g.alias("notifications", "clock");
  };
})();
