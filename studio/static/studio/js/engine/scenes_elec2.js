/* Nigar Studio — electronics kit (D1): scenes `ohm` (Ohm's law worked example), `scope` (oscilloscope waveforms), `gates` (logic gate + truth table).
   All three read E.wide / E.sq / E.tall like the rest of the kit. */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, E = NS.elec, U = E.ui, L3 = U.L3;
  const pts = (a) => (a || []).filter((s) => s && String(s).trim());

  // ============================================================================ Ohm's law
  const LBL = { formula: ["فرمول", "فۆرمول", "Formula"], plug: ["جایگذاری عددها", "دانانی ژمارەکان", "Plug in the numbers"], result: ["نتیجه", "ئەنجام", "Result"] };
  /** which formula applies for the given unknown and the two known values */
  U.ohmPlan = (d) => {
    let v = U.parseVal(d.v), i = U.parseVal(d.i), r = U.parseVal(d.r); const solve = d.solve || "I", has = (x) => x > 0;
    if (solve === "I") { if (!has(v)) v = 9; if (!has(r)) r = 330; return { f: "I = V ÷ R", sub: (fm) => `I = ${fm(v, "V")} ÷ ${fm(r, "Ω")}`, val: v / r, unit: "A", sym: "I", hi: "I", given: { V: v, R: r } }; }
    if (solve === "V") { if (!has(i)) i = 0.02; if (!has(r)) r = 330; return { f: "V = I × R", sub: (fm) => `V = ${fm(i, "A")} × ${fm(r, "Ω")}`, val: i * r, unit: "V", sym: "V", hi: "V", given: { I: i, R: r } }; }
    if (solve === "R") { if (!has(v)) v = 9; if (!has(i)) i = 0.02; return { f: "R = V ÷ I", sub: (fm) => `R = ${fm(v, "V")} ÷ ${fm(i, "A")}`, val: v / i, unit: "Ω", sym: "R", hi: "R", given: { V: v, I: i } }; }
    if (has(v) && has(i)) return { f: "P = V × I", sub: (fm) => `P = ${fm(v, "V")} × ${fm(i, "A")}`, val: v * i, unit: "W", sym: "P", hi: "P", given: { V: v, I: i } };
    if (has(i) && has(r)) return { f: "P = I² × R", sub: (fm) => `P = (${fm(i, "A")})² × ${fm(r, "Ω")}`, val: i * i * r, unit: "W", sym: "P", hi: "P", given: { I: i, R: r } };
    v = has(v) ? v : 9; r = has(r) ? r : 330; return { f: "P = V² ÷ R", sub: (fm) => `P = (${fm(v, "V")})² ÷ ${fm(r, "Ω")}`, val: (v * v) / r, unit: "W", sym: "P", hi: "P", given: { V: v, R: r } };
  };
  const oT = (d) => { const np = pts(d.points).length; return { s1: 1.2, s2: 2.7, s3: 4.2, p0: 5.8, end: 5.8 + np * 1.2 + 2.6 }; };
  NS.regScene("ohm", {
    icon: "Ω", grp: "elec", n: N("قانون اهم (مثال حل‌شده)", "یاسای ئۆم (نموونەی چارەسەرکراو)", "Ohm's law (worked example)"),
    def: () => ({ title: "", solve: "I", v: "9", i: "", r: "330", points: [""] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("solve", "sel", "مجهول", "نەزانراو", "Find", { opts: OPT([["I", "جریان (I)", "کارەنت (I)", "Current (I)"], ["V", "ولتاژ (V)", "ڤۆڵتاژ (V)", "Voltage (V)"], ["R", "مقاومت (R)", "بەرگر (R)", "Resistance (R)"], ["P", "توان (P)", "توان (P)", "Power (P)"]]) }),
      F("v", "text", "ولتاژ V (مثلاً 9 یا 12)", "ڤۆڵتاژ", "Voltage V (e.g. 9)"), F("i", "text", "جریان I (مثلاً 20m یا 0.5)", "کارەنت", "Current I (e.g. 20m)"), F("r", "text", "مقاومت R (مثلاً 330 یا 4.7k)", "بەرگر", "Resistance R (e.g. 4.7k)"), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" })],
    dur: (d) => oT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = oT(d), c = [{ t: 0.2, k: "pop" }, { t: t.s1, k: "swipe" }, { t: t.s2, k: "swipe" }, { t: t.s3, k: "riser" }, { t: t.s3 + 1.2, k: "coin" }]; pts(d.points).forEach((_, i) => c.push({ t: t.p0 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = oT(d), pl = U.ohmPlan(d), top = d.title ? kit.heading(ctx, S, T, d.title, { center: E_.tall || E_.sq }) : M * 0.5, R = U.split(E_, M, top, { vw: 0.4, vt: 0.3, vs: 0.38 }), v = R.vis;
      // the Ohm triangle
      kit.card(ctx, S, v.x, v.y, v.w, v.h, { r: k.radius * u * 0.8 }); const tp = prog(T, 0.15, 0.8, ease.back), sz = Math.min(v.w * 0.82, v.h * 1.05), cx = v.x + v.w / 2, cy = v.y + v.h / 2; ctx.save(); ctx.globalAlpha *= clamp(tp * 1.6); ctx.translate(cx, cy); const sc = 0.8 + 0.2 * Math.min(1.08, tp); ctx.scale(sc, sc);
      const th = sz * 0.88, tw2 = th * 1.16, y0 = -th / 2, ya = y0 + th * 0.5, ang = (x) => x; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(tw2 / 2, th / 2); ctx.lineTo(-tw2 / 2, th / 2); ctx.closePath(); ctx.fillStyle = rgba(k.accent, k.dark ? 0.14 : 0.08); ctx.fill(); ctx.strokeStyle = rgba(k.ink, 0.5); ctx.lineWidth = Math.max(2, u * 3.5); ctx.lineJoin = "round"; ctx.stroke();
      const xa = (th / 2 - ya) * (tw2 / 2) / (th), half = (ya - y0) / th * tw2 / 2; ctx.beginPath(); ctx.moveTo(-half, ya); ctx.lineTo(half, ya); ctx.moveTo(0, ya); ctx.lineTo(0, th / 2); ctx.stroke();
      const pos = { V: [0, y0 + th * 0.28], I: [-tw2 * 0.25, ya + th * 0.25], R: [tw2 * 0.25, ya + th * 0.25] }, pulse = 0.5 + 0.5 * Math.sin(T * 4);
      ["V", "I", "R"].forEach((s) => { const [lx, ly] = pos[s], on = pl.hi === s || (pl.sym === "P" && false), r0 = th * 0.14; NS.circle(ctx, lx, ly, r0 * (on ? 1 + 0.06 * pulse : 1), on ? k.accent : rgba(k.ink, 0.1), on ? null : rgba(k.ink, 0.35), 2 * u); NS.text(ctx, s, lx, ly + r0 * 0.36, r0 * 1.15, { color: on ? "#fff" : k.ink, w: 800, fam: k.F.display, rtl: false }); });
      NS.text(ctx, "×", 0, ya + th * 0.25 + th * 0.04, th * 0.14, { color: rgba(k.ink, 0.55), w: 700, fam: k.F.display, rtl: false }); ctx.restore();
      // worked steps
      const t = R.txt, tw = Math.min(t.w, 1100 * u), tx = S.rtl ? t.x + t.w - tw : t.x, fm = (x, un) => E.fmt(x, un).replace(/\s+/g, " "), base = R.wide ? 1 : E_.tall ? 1.08 : 0.95; let y = t.y;
      const nPts = pts(d.points), ph = nPts.length ? Math.min(t.h * 0.34, nPts.length * 70 * u) : 0, rows = 3, rh = Math.min((t.h - ph - (rows - 1) * 16 * u) / rows, R.wide ? 190 * u : 170 * u), gy = t.y + Math.max(0, (t.h - ph - rows * rh - (rows - 1) * 16 * u) / 2);
      const q = Math.max(0, Math.min(1, (T - tm.s3) / 1.2)), sig = (x) => (x === 0 ? 0 : +x.toPrecision(3)), shown = `${pl.sym} = ${fm(sig(pl.val * ease.out(q)), pl.unit)}`;
      [[tm.s1, L3(S, LBL.formula), pl.f, false], [tm.s2, L3(S, LBL.plug), pl.sub(fm), false], [tm.s3, L3(S, LBL.result), shown, true]].forEach(([t0, lab, ex, last], i) => { const p = prog(T, t0, 0.55, ease.back); if (p <= 0) return; const yy = gy + i * (rh + 16 * u); ctx.save(); ctx.globalAlpha *= clamp(p * 1.7); ctx.translate(t.x + t.w / 2, yy + rh / 2); const s1 = 0.88 + 0.12 * Math.min(1.1, p); ctx.scale(s1, s1); ctx.translate(-(t.x + t.w / 2), -(yy + rh / 2) + (1 - clamp(p)) * 16 * u);
        NS.panel(ctx, tx, yy, tw, rh, k.radius * u * 0.6, { fill: last ? k.accent : k.surface, stroke: last ? k.accent2 || k.accent : k.line, lw: 2 * u, shadow: last ? { c: rgba(k.accent, 0.35), b: 30 * u, y: 8 * u } : undefined }); const ink = last ? "#fff" : k.ink, sub = last ? "rgba(255,255,255,.8)" : (k.muted || rgba(k.ink, 0.65));
        NS.text(ctx, lab, S.rtl ? tx + tw - 24 * u : tx + 24 * u, yy + rh * 0.24, Math.min(rh * 0.15, 28 * u), { color: sub, w: 600, fam: k.F.body, align: S.rtl ? "right" : "left" }); const es = NS.fitLine(ctx, kit.d(S, ex), tw - 48 * u, rh * 0.5, { w: 800, fam: k.F.display, min: 16 * u }); NS.text(ctx, kit.d(S, ex), tx + tw / 2, yy + rh * 0.66 + es * 0.12, es, { color: ink, w: 800, fam: k.F.display, rtl: false }); ctx.restore(); });
      if (nPts.length) { let by = gy + rows * (rh + 16 * u) + 8 * u; const size = (R.wide ? 34 : 38) * u; nPts.forEach((s, i) => { const a = prog(T, tm.p0 + i * 1.2, 0.5); if (a > 0) by += U.bullet(ctx, S, s, tx, by + (1 - a) * 12 * u, tw, size, a) + 10 * u; else by += size * 1.6; }); }
    },
  });

  // ============================================================================ oscilloscope
  const WAVES = [["sine", "سینوسی", "سینووسی", "Sine"], ["square", "مربعی", "چوارگۆشە", "Square"], ["triangle", "مثلثی", "سێگۆشە", "Triangle"], ["saw", "دندانه‌ارهی", "ددانەدار", "Sawtooth"], ["pwm", "PWM (پهنای پالس)", "PWM", "PWM (pulse width)"], ["half", "یکسوشده‌ی نیم‌موج", "ڕاستکراوەی نیوە‌شەپۆل", "Half-wave rectified"], ["full", "یکسوشده‌ی تمام‌موج", "ڕاستکراوەی تەواو", "Full-wave rectified"], ["ripple", "یکسوشده با خازن (ریپل)", "ڕاستکراوە لەگەڵ کۆکەرەوە", "Smoothed with capacitor (ripple)"], ["charge", "شارژ خازن (RC)", "پڕبوونی کۆکەرەوە (RC)", "Capacitor charging (RC)"], ["discharge", "دشارژ خازن (RC)", "بەتاڵبوونی کۆکەرەوە (RC)", "Capacitor discharging (RC)"]];
  const PD = 4;   // divisions per period of a periodic wave
  /** y in "volts / amplitude" for x in divisions */
  U.waveAt = (type, x, duty = 0.5) => {
    const p = (x / PD) % 1;
    switch (type) {
      case "square": return p < 0.5 ? 1 : -1; case "triangle": return p < 0.5 ? -1 + 4 * p : 3 - 4 * p; case "saw": return 2 * p - 1; case "pwm": return p < duty ? 1 : -1;
      case "half": return Math.max(0, Math.sin(2 * Math.PI * p)); case "full": return Math.abs(Math.sin(Math.PI * (x / PD) * 1)); case "charge": return x < 0.5 ? 0 : 1 - Math.exp(-(x - 0.5) / 2); case "discharge": return x < 0.5 ? 1 : Math.exp(-(x - 0.5) / 2);
      default: return Math.sin(2 * Math.PI * p);
    }
  };
  const ripple = (n, x1) => { const out = []; let v = 0; const dt = x1 / n; for (let i = 0; i <= n; i++) { const x = i * dt, src = Math.abs(Math.sin(Math.PI * (x / PD) * 2)); v = Math.max(src, v * Math.exp(-dt * 1.1)); out.push(v); } return out; };
  const sT = (d) => ({ end: 5.5 + pts(d.points).length * 1.2 + 1.5, p0: 3.2 });
  NS.regScene("scope", {
    icon: "📈", grp: "elec", n: N("اسیلوسکوپ و شکل موج", "ئۆسیلۆسکۆپ و شێوەی شەپۆل", "Oscilloscope & waveforms"),
    def: () => ({ title: "", wave: "sine", freq: "50", amp: "5", duty: 25, what: "", points: [""], formula: "" }),
    fields: [F("title", "text", "عنوان (خالی = نام موج)", "ناونیشان", "Title (empty = wave name)"), F("wave", "sel", "شکل موج", "شێوەی شەپۆل", "Waveform", { opts: OPT(WAVES) }),
      F("freq", "text", "فرکانس (هرتز؛ مثلاً 50 یا 1k)", "بەرزی (Hz)", "Frequency (Hz, e.g. 50 or 1k)"), F("amp", "text", "دامنه‌ی پیک (ولت)", "ئەمپلیتیود (ڤۆڵت)", "Peak amplitude (V)"), F("duty", "num", "PWM: درصد روشن‌بودن", "PWM: ڕێژەی ڕووناکی", "PWM duty cycle (%)", { min: 5, max: 95 }),
      F("what", "area", "توضیح کوتاه", "ڕوونکردنەوە", "Short description", { rows: 2 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" }), F("formula", "text", "فرمول", "فۆرمول", "Formula")],
    dur: (d) => sT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const c = [{ t: 0.3, k: "swipe" }, { t: 0.9, k: "riser" }]; pts(d.points).forEach((_, i) => c.push({ t: sT(d).p0 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), type = d.wave || "sine", periodic = !/charge/.test(type), f = Math.max(0.01, U.parseVal(d.freq) || 50), per = 1 / f, amp = Math.max(0.01, U.parseVal(d.amp) || 5), duty = clamp((+d.duty || 50) / 100, 0.05, 0.95);
      const name = d.title || L3(S, (WAVES.find((w) => w[0] === type) || WAVES[0]).slice(1)), R = U.split(E_, M, M * 0.5, { vw: 0.56, vt: 0.4, vs: 0.44 }), v = R.vis;
      // screen
      const sw = v.w, sh = Math.min(v.h, sw * 0.8), sx = v.x, sy = v.y + (v.h - sh) / 2, r0 = 22 * u; NS.panel(ctx, sx, sy, sw, sh, r0, { fill: "#242a36", stroke: "#4a5367", lw: 3 * u, shadow: { c: "rgba(0,0,0,.4)", b: 30 * u, y: 10 * u } });
      const pd = 14 * u, gx = sx + pd, gy = sy + pd, gw = sw - pd * 2, gh = sh - pd * 2 - 26 * u, nx = 10, ny = 8; NS.panel(ctx, gx, gy, gw, gh, 10 * u, { fill: "#07140e" });
      ctx.save(); NS.rr(ctx, gx, gy, gw, gh, 10 * u); ctx.clip(); ctx.strokeStyle = "rgba(90,220,140,.22)"; ctx.lineWidth = Math.max(1, u * 1.4); for (let i = 1; i < nx; i++) { ctx.beginPath(); ctx.moveTo(gx + (gw * i) / nx, gy); ctx.lineTo(gx + (gw * i) / nx, gy + gh); ctx.stroke(); } for (let j = 1; j < ny; j++) { ctx.beginPath(); ctx.moveTo(gx, gy + (gh * j) / ny); ctx.lineTo(gx + gw, gy + (gh * j) / ny); ctx.stroke(); }
      ctx.strokeStyle = "rgba(90,220,140,.45)"; ctx.lineWidth = Math.max(1.4, u * 2); ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.moveTo(gx + gw / 2, gy); ctx.lineTo(gx + gw / 2, gy + gh); ctx.stroke();
      // trace
      const reveal = prog(T, 0.7, 2.2, ease.io), ph = periodic && T > 3 ? (T - 3) * 0.35 : 0, unipolar = /half|full|ripple|charge|discharge|pwm/.test(type) && type !== "pwm" || type === "pwm", base = unipolar ? 1 : 0, scaleY = (gh / ny) * (unipolar ? 3.4 : 3), y0 = unipolar ? gy + gh / 2 + (gh / ny) * 1.8 : gy + gh / 2, N0 = 420, rp = type === "ripple" ? ripple(N0, nx + 8) : null;
      const val = (x, i) => type === "ripple" ? rp[Math.min(rp.length - 1, Math.round(((x + ph * PD) / (nx + 8)) * N0))] : type === "pwm" ? (U.waveAt("pwm", x + ph * PD, duty) + 1) / 2 : U.waveAt(type, periodic ? x + ph * PD : x, duty);
      const pathTrace = () => { ctx.beginPath(); const n = Math.max(2, Math.floor(N0 * reveal)); for (let i = 0; i <= n; i++) { const x = (i / N0) * nx, y = y0 - val(x, i) * scaleY; ctx[i ? "lineTo" : "moveTo"](gx + (gw * x) / nx, y); } };
      ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(60,255,140,.28)"; ctx.lineWidth = Math.max(7, u * 11); pathTrace(); ctx.stroke(); ctx.strokeStyle = "#5dff9b"; ctx.lineWidth = Math.max(2.4, u * 4); pathTrace(); ctx.stroke();
      if (/charge/.test(type) && reveal > 0.55) { const yy = y0 - (type === "charge" ? 0.632 : 0.368) * scaleY, xx = gx + (gw * 2.5) / nx; ctx.setLineDash([8 * u, 8 * u]); ctx.strokeStyle = "rgba(255,210,63,.9)"; ctx.lineWidth = Math.max(1.5, u * 2.2); ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(xx, yy); ctx.lineTo(xx, y0); ctx.stroke(); ctx.setLineDash([]); NS.text(ctx, type === "charge" ? "63%" : "37%", gx + 40 * u, yy - 14 * u, Math.min(26 * u, gh * 0.06), { color: "#ffd23f", w: 800, fam: k.F.body, rtl: false }); NS.text(ctx, "τ = RC", xx, y0 + 24 * u, Math.min(26 * u, gh * 0.06), { color: "#ffd23f", w: 800, fam: k.F.body, rtl: false }); }
      ctx.restore();
      // readouts under the grid
      const tdiv = periodic ? per / PD : per * 4 / 2, vdiv = amp / 3, nice = (x) => { const e = Math.pow(10, Math.floor(Math.log10(x))), m = x / e; return (m <= 1.2 ? 1 : m <= 2.4 ? 2 : m <= 6 ? 5 : 10) * e; };
      NS.text(ctx, `CH1  ${E.fmt(nice(vdiv), "V")}/div     ${E.fmt(periodic ? per / PD : per * 0.5, "s")}/div`, sx + sw / 2, sy + sh - 16 * u, Math.min(24 * u, sh * 0.05), { color: "#7be3a8", w: 700, fam: "monospace", rtl: false });
      // text column
      const specs = []; if (periodic) { specs.push({ k: L3(S, ["فرکانس", "بەرزی", "Frequency"]), v: E.fmt(f, "Hz") }); specs.push({ k: L3(S, ["دوره", "ماوە", "Period"]), v: E.fmt(per, "s") }); } else specs.push({ k: "τ = R × C", v: "63%" }); specs.push({ k: L3(S, ["دامنه", "ئەمپلیتیود", "Amplitude"]), v: E.fmt(amp, "V") }); if (type === "pwm") specs.push({ k: "Duty", v: Math.round(duty * 100) + "%" });
      const tm = sT(d); U.block(ctx, S, T, R.txt, { name, what: d.what, points: pts(d.points), specs, formula: d.formula || (periodic ? "T = 1 ÷ f" : ""), tm: { tt: 1.0, tw: 1.4, p0: tm.p0, ps: 1.2, s0: 2.6, tf: tm.end - 1.8 }, wide: R.wide });
    },
  });

  // ============================================================================ logic gates
  const GATES = { and: (a, b) => a & b, or: (a, b) => a | b, not: (a) => (a ? 0 : 1), nand: (a, b) => (a & b ? 0 : 1), nor: (a, b) => (a | b ? 0 : 1), xor: (a, b) => a ^ b, xnor: (a, b) => (a ^ b ? 0 : 1), buf: (a) => a };
  const EXPR = { and: "Y = A · B", or: "Y = A + B", not: "Y = ¬A", nand: "Y = ¬(A · B)", nor: "Y = ¬(A + B)", xor: "Y = A ⊕ B", xnor: "Y = ¬(A ⊕ B)", buf: "Y = A" };
  const one = (g) => g === "not" || g === "buf";
  const gT = (d) => ({ rows: one(d.gate) ? 2 : 4, per: 1.5, r0: 2.0, p0: 2.4, end: 2.0 + (one(d.gate) ? 2 : 4) * 1.5 * 2 + 0.5 });
  NS.regScene("gates", {
    icon: "⊓", grp: "elec", n: N("گیت منطقی و جدول درستی", "دەروازەی لۆجیکی و خشتەی ڕاستی", "Logic gate & truth table"),
    def: () => ({ gate: "and", what: "", points: [""], table: true }),
    fields: [F("gate", "sel", "گیت", "دەروازە", "Gate", { opts: OPT(Object.keys(GATES).map((g) => [g, ...E.KINDS[g]])) }), F("what", "area", "توضیح کوتاه", "ڕوونکردنەوە", "Short description", { rows: 2 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" }), F("table", "bool", "جدول درستی", "خشتەی ڕاستی", "Truth table")],
    dur: (d) => gT(d).end, label: (d) => NS.stripMarkup(E.kindName(d.gate || "and", "en")),
    cues: (d) => { const t = gT(d), c = [{ t: 0.2, k: "pop" }]; for (let i = 0; i < t.rows * 2; i++) c.push({ t: t.r0 + i * t.per, k: "click" }); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), g = GATES[d.gate] ? d.gate : "and", f = GATES[g], rows = one(g) ? 2 : 4, tm = gT(d), R = U.split(E_, M, M * 0.5, { vw: 0.5, vt: 0.42, vs: 0.46 }), v = R.vis, showT = d.table !== false;
      const idx = T < tm.r0 ? -1 : Math.floor((T - tm.r0) / tm.per) % rows, A = idx < 0 ? 0 : one(g) ? idx : idx >> 1, B = idx < 0 ? 0 : one(g) ? 0 : idx & 1, Y = f(A, B), hi = k.good || "#3ddc97", lo = rgba(k.ink, 0.35), col = (b) => (b ? hi : lo);
      // gate drawing
      const gb = showT ? (R.wide ? { x: v.x, y: v.y, w: v.w, h: v.h * 0.5 } : { x: v.x, y: v.y, w: v.w * 0.58, h: v.h }) : v, tb = showT ? (R.wide ? { x: v.x, y: v.y + v.h * 0.53, w: v.w, h: v.h * 0.47 } : { x: v.x + v.w * 0.6, y: v.y, w: v.w * 0.4, h: v.h }) : null;
      kit.card(ctx, S, gb.x, gb.y, gb.w, gb.h, { r: k.radius * u * 0.8 }); const gp = prog(T, 0.15, 0.7, ease.back), cr0 = Math.min(gb.h * 0.12, gb.w * 0.085, 34 * u), gw = Math.max(gb.w * 0.3, Math.min(gb.h * 1.15, gb.w - cr0 * 5.6)), cr = Math.min(cr0, gw * 0.092), cx = gb.x + gb.w / 2, cy = gb.y + gb.h / 2 - 4 * u; ctx.save(); ctx.globalAlpha *= clamp(gp * 1.6);
      const lwG = Math.max(2.4, gw * 0.03), T0 = E.sym(ctx, g, cx, cy, gw, { c: k.ink, lw: lwG, fill: rgba(Y ? hi : k.ink, Y ? 0.22 : 0.05) }), ins = T0.filter((t) => t.n !== "out"), out = T0.find((t) => t.n === "out"), ex = gb.x + cr * 1.35, ox = gb.x + gb.w - cr * 1.35, lab = Math.max(11 * u, cr * 0.85);
      ins.forEach((t, i) => { const bit = i ? B : A; ctx.strokeStyle = col(bit); ctx.lineWidth = lwG * 1.35; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(ex, t.y); ctx.lineTo(t.x + gw * 0.26, t.y); ctx.stroke(); NS.circle(ctx, ex, t.y, cr, bit ? hi : k.surface, col(bit), 2.5 * u); NS.text(ctx, String(bit), ex, t.y + cr * 0.36, cr * 1.1, { color: bit ? "#fff" : k.ink, w: 800, fam: k.F.display, rtl: false }); NS.text(ctx, one(g) ? "A" : i ? "B" : "A", (ex + cr + t.x) / 2, t.y - lab * 0.75, lab, { color: k.muted || rgba(k.ink, 0.75), w: 800, fam: k.F.body, rtl: false }); });
      ctx.strokeStyle = col(Y); ctx.lineWidth = lwG * 1.35; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(out.x - gw * 0.22, out.y); ctx.lineTo(ox, out.y); ctx.stroke(); if (Y) { const gr = ctx.createRadialGradient(ox, out.y, 0, ox, out.y, cr * 2.4); gr.addColorStop(0, rgba(hi, 0.55)); gr.addColorStop(1, rgba(hi, 0)); ctx.fillStyle = gr; ctx.fillRect(ox - cr * 2.4, out.y - cr * 2.4, cr * 4.8, cr * 4.8); } NS.circle(ctx, ox, out.y, cr, Y ? hi : k.surface, col(Y), 2.5 * u); NS.text(ctx, String(Y), ox, out.y + cr * 0.36, cr * 1.1, { color: Y ? "#fff" : k.ink, w: 800, fam: k.F.display, rtl: false }); NS.text(ctx, "Y", (ox - cr + out.x) / 2, out.y - lab * 0.75, lab, { color: k.muted || rgba(k.ink, 0.75), w: 800, fam: k.F.body, rtl: false }); ctx.restore();
      // truth table
      if (tb) { kit.card(ctx, S, tb.x, tb.y, tb.w, tb.h, { r: k.radius * u * 0.8 }); const tp = prog(T, 0.8, 0.6), cols = one(g) ? 2 : 3, pad = 18 * u, rh = Math.min((tb.h - pad * 2) / (rows + 1), 62 * u), cw = Math.min((tb.w - pad * 2) / cols, 150 * u), x0 = tb.x + (tb.w - cw * cols) / 2, y0 = tb.y + (tb.h - rh * (rows + 1)) / 2; ctx.save(); ctx.globalAlpha *= tp;
        const heads = one(g) ? ["A", "Y"] : ["A", "B", "Y"]; heads.forEach((h, c) => { const cc = c; NS.panel(ctx, x0 + cc * cw + 3 * u, y0, cw - 6 * u, rh - 6 * u, 8 * u, { fill: k.accent }); NS.text(ctx, h, x0 + cc * cw + cw / 2, y0 + rh * 0.62, rh * 0.5, { color: "#fff", w: 800, fam: k.F.display, rtl: false }); });
        for (let r = 0; r < rows; r++) { const a = one(g) ? r : r >> 1, b = one(g) ? 0 : r & 1, y = f(a, b), vals = one(g) ? [a, y] : [a, b, y], yy = y0 + rh * (r + 1), on = r === idx; if (on) NS.panel(ctx, x0, yy, cw * cols, rh - 6 * u, 8 * u, { fill: rgba(k.accent, 0.2), stroke: k.accent, lw: 2.5 * u }); vals.forEach((bit, c) => { const cc = c, last = c === vals.length - 1; NS.text(ctx, String(bit), x0 + cc * cw + cw / 2, yy + rh * 0.62, rh * 0.5, { color: last && bit ? hi : k.ink, w: last ? 800 : 600, fam: k.F.display, rtl: false }); }); } ctx.restore(); }
      U.block(ctx, S, T, R.txt, { name: E.kindName(g, S.lang), what: d.what, points: pts(d.points), specs: [{ k: L3(S, ["عبارت بولی", "دەربڕینی بووڵی", "Boolean expression"]), v: EXPR[g] }], formula: "", tm: { tt: 1.0, tw: 1.4, p0: tm.p0, ps: 1.2, s0: 2.0, tf: 99 }, wide: R.wide });
    },
  });
})();
