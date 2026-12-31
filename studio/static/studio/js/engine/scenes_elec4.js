/* Nigar Studio — electronics kit (E1): scenes `symbols` (schematic-symbol gallery that flips to the real part) and `prefixes` (unit prefix ladder: G M k · m µ n p + a conversion example). */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, E = NS.elec, U = E.ui, L3 = U.L3;
  const pts = (a) => (a || []).filter((s) => s && String(s).trim());

  // ============================================================================ symbol gallery
  const SETS = { basic: ["resistor", "capacitor", "inductor", "diode", "led", "battery", "switch", "ground"], passive: ["resistor", "pot", "ldr", "ntc", "capacitor", "ecap", "inductor", "transformer"], semis: ["diode", "led", "zener", "schottky", "photodiode", "npn", "pnp", "nmos", "pmos", "scr"], sources: ["cell", "battery", "dcsource", "acsource", "isource", "ground", "vcc", "fuse"], switches: ["switch", "spdt", "button", "relay", "lamp", "motor", "speaker", "buzzer", "mic", "crystal", "voltmeter", "ammeter"], gates: ["and", "or", "not", "nand", "nor", "xor", "xnor", "buf"] };
  const SET_OPTS = [["basic", "نمادهای پایه", "هێماکانی بنەڕەتی", "Basic symbols"], ["passive", "قطعات منفعل", "پارچە پاسیڤەکان", "Passive parts"], ["semis", "نیمه‌هادی‌ها", "نیوەگەیەنەرەکان", "Semiconductors"], ["sources", "منابع و زمین", "سەرچاوە و زەوی", "Sources & ground"], ["switches", "کلید و مصرف‌کننده", "کلیل و بەکاربەر", "Switches & loads"], ["gates", "گیت‌های منطقی", "دەروازە لۆجیکییەکان", "Logic gates"]];
  const SYM_PART = { resistor: "resistor", capacitor: "ceramiccap", ecap: "ecap", inductor: "inductor", led: "led", diode: "diode", zener: "zener", npn: "bjt", battery: "battery_9v", cell: "battery_aa", switch: "toggle", button: "tactile", spdt: "slidesw", relay: "relay", fuse: "fuse", buzzer: "buzzer", speaker: "speaker", pot: "pot", ldr: "ldr", ntc: "ntc", crystal: "crystal", transformer: "transformer", motor: "motor" };
  const kindsOf = (d) => { const own = String(d.kinds || "").split(/[\s,;]+/).filter((k) => E.KINDS[k]); return own.length ? own : SETS[d.set] || SETS.basic; };
  const syT = (d) => { const n = kindsOf(d).length; return { s0: 0.8, step: Math.min(0.3, 3 / n), flip: 0.8 + n * Math.min(0.3, 3 / n) + 0.8, end: 0.8 + n * Math.min(0.3, 3 / n) + 0.8 + (d.parts === false ? 2.4 : 5.2) }; };
  NS.regScene("symbols", {
    icon: "🔣", grp: "elec", n: N("نمادهای مداری (و قطعه‌ی واقعی)", "هێماکانی سووڕ (و پارچەی ڕاستەقینە)", "Schematic symbols (and the real part)"),
    def: () => ({ title: "", set: "basic", kinds: "", parts: true }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("set", "sel", "مجموعه", "کۆمەڵە", "Set", { opts: OPT(SET_OPTS) }), F("kinds", "text", "یا فهرست دلخواه (مثلاً resistor, led, npn)", "یان لیستی دڵخواز", "Or your own list (e.g. resistor, led, npn)"), F("parts", "bool", "نمایش قطعه‌ی واقعی به‌نوبت", "پیشاندانی پارچەی ڕاستەقینە", "Flip to the real part")],
    dur: (d) => syT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = syT(d), n = kindsOf(d).length, c = [{ t: 0.3, k: "swipe" }]; for (let i = 0; i < Math.min(n, 12); i++) c.push({ t: t.s0 + i * t.step * (n / Math.min(n, 12)), k: "pop" }); if (d.parts !== false) c.push({ t: t.flip, k: "swipe" }); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), kinds = kindsOf(d), n = kinds.length, tm = syT(d), top = d.title ? kit.heading(ctx, S, T, d.title, { center: E_.tall || E_.sq }) : M * 0.5;
      const cols = E_.tall ? (n > 8 ? 3 : 2) : E_.sq ? (n > 9 ? 4 : 3) : n > 10 ? 6 : n > 8 ? 5 : 4, rows = Math.ceil(n / cols), gap = 18 * u, ay = top + 10 * u, ah = H - ay - M * 0.7, cw = Math.min((W - M * 2 - gap * (cols - 1)) / cols, 420 * u), ch = Math.min((ah - gap * (rows - 1)) / rows, cw * 0.95), gx = (W - (cw * cols + gap * (cols - 1))) / 2, gy = ay + Math.max(0, (ah - ch * rows - gap * (rows - 1)) / 2);
      kinds.forEach((kd, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = gx + c * (cw + gap), y = gy + r * (ch + gap), p = prog(T, tm.s0 + i * tm.step, 0.5, ease.back); if (p <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.7); ctx.translate(x + cw / 2, y + ch / 2); const s1 = 0.86 + 0.14 * Math.min(1.1, p); ctx.scale(s1, s1); ctx.translate(-x - cw / 2, -y - ch / 2 + (1 - clamp(p)) * 18 * u);
        kit.card(ctx, S, x, y, cw, ch, { r: k.radius * u * 0.6 }); const part = d.parts !== false && SYM_PART[kd], showPart = part && T > tm.flip && Math.floor((T - tm.flip + (i % 3) * 0.2) / 2.2) % 2 === 1, ph = part ? (T - tm.flip + (i % 3) * 0.2) % 2.2 : 0, fade = part && T > tm.flip ? clamp(Math.min(ph, 2.2 - ph) / 0.35) : 1, cx = x + cw / 2, cy = y + ch * 0.42, big = Math.min(cw * 0.72, ch * 0.62);
        ctx.save(); ctx.globalAlpha *= part && T > tm.flip ? (ph < 0.35 ? ph / 0.35 : 1) : 1; if (showPart) E.part(ctx, SYM_PART[kd], cx, cy, big * (SYM_PART[kd] === "bjt" || SYM_PART[kd] === "relay" ? 0.85 : 1), { dark: k.dark, glow: kd === "led" ? 0.6 : 0 }); else E.sym(ctx, kd, cx, cy, big, { c: k.ink, lw: Math.max(2, big * 0.03), glow: kd === "led" ? 0.6 : 0, gc: "#ff4d4d", pins: 8, name: "IC", core: kd === "inductor" }); ctx.restore();
        const nm = E.kindName(kd, S.lang), fs = NS.fitLine(ctx, nm, cw - 24 * u, ch * 0.16, { w: 700, fam: k.F.body, min: 11 * u }); NS.text(ctx, nm, x + cw / 2, y + ch - ch * 0.1, Math.min(fs, 30 * u), { color: k.ink, w: 700, fam: k.F.body });
        if (part && T > tm.flip) { const lb = showPart ? L3(S, ["قطعه‌ی واقعی", "پارچەی ڕاستەقینە", "real part"]) : L3(S, ["نماد", "هێما", "symbol"]); NS.text(ctx, lb, x + cw / 2, y + ch * 0.1, Math.min(18 * u, ch * 0.085), { color: showPart ? k.accent : k.muted || rgba(k.ink, 0.55), w: 700, fam: k.F.body }); }
        ctx.restore();
      });
    },
  });

  // ============================================================================ unit prefixes
  const PRE = [["G", 9, ["گیگا", "گیگا", "giga"]], ["M", 6, ["مگا", "مێگا", "mega"]], ["k", 3, ["کیلو", "کیلۆ", "kilo"]], ["", 0, ["واحد", "یەکە", "unit"]], ["m", -3, ["میلی", "میللی", "milli"]], ["µ", -6, ["میکرو", "مایکرۆ", "micro"]], ["n", -9, ["نانو", "نانۆ", "nano"]], ["p", -12, ["پیکو", "پیکۆ", "pico"]]];
  const prT = (d) => ({ b0: 0.8, step: 0.34, ex: 0.8 + 8 * 0.34 + 0.6, p0: 0.8 + 8 * 0.34 + 2.6, end: 0.8 + 8 * 0.34 + 2.6 + pts(d.points).length * 1.2 + 2.4 });
  NS.regScene("prefixes", {
    icon: "㎑", grp: "elec", n: N("پیشوندهای واحد (k، M، m، µ…)", "پێشگرەکانی یەکە (k، M، m، µ…)", "Unit prefixes (k, M, m, µ …)"),
    def: () => ({ title: "", value: "4700", unit: "Ω", focus: "k", what: "", points: [""] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("value", "text", "عدد مثال (مثلاً 4700 یا 0.000001)", "ژمارەی نموونە", "Example number (e.g. 4700)"), F("unit", "text", "واحد (Ω، F، A، V، Hz)", "یەکە", "Unit (Ω, F, A, V, Hz)"), F("focus", "sel", "پیشوند مورد تأکید", "پێشگری جەختکراو", "Highlight", { opts: OPT([["k", "k کیلو", "k کیلۆ", "k kilo"], ["M", "M مگا", "M مێگا", "M mega"], ["m", "m میلی", "m میللی", "m milli"], ["µ", "µ میکرو", "µ مایکرۆ", "µ micro"], ["n", "n نانو", "n نانۆ", "n nano"], ["p", "p پیکو", "p پیکۆ", "p pico"], ["G", "G گیگا", "G گیگا", "G giga"]]) }), F("what", "area", "توضیح", "ڕوونکردنەوە", "Description", { rows: 2 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" })],
    dur: (d) => prT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = prT(d), c = [{ t: 0.3, k: "swipe" }]; for (let i = 0; i < 8; i++) c.push({ t: t.b0 + i * t.step, k: "click" }); c.push({ t: t.ex, k: "coin" }); pts(d.points).forEach((_, i) => c.push({ t: t.p0 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = prT(d), top = d.title ? kit.heading(ctx, S, T, d.title, { center: E_.tall || E_.sq }) : M * 0.5, wide = E_.wide, h = H - top - M * 0.6;
      // ladder: 8 boxes (wide: one row; otherwise 2 columns x 4 rows, big to small)
      const cols = wide ? 8 : 2, rows = wide ? 1 : 4, gap = 12 * u, lh = wide ? Math.min(h * 0.46, 300 * u) : Math.min(h * 0.66, 720 * u), cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = (lh - gap * (rows - 1)) / rows, gx = M, gy = top + 10 * u;
      PRE.forEach(([sy, pw, nm], i) => { const r = wide ? 0 : Math.floor(i / 2), c0 = wide ? i : i % 2, c = S.rtl && !wide ? 1 - c0 : c0, x = gx + c * (cw + gap), y = gy + r * (ch + gap), p = prog(T, tm.b0 + i * tm.step, 0.45, ease.back); if (p <= 0) return; const on = sy === d.focus && T > tm.ex, base = pw === 0, col = base ? k.ink : pw > 0 ? k.accent : k.accent2 || "#e08a00", pulse = on ? 0.5 + 0.5 * Math.sin(T * 5) : 0;
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.7); ctx.translate(x + cw / 2, y + ch / 2); const s1 = (0.86 + 0.14 * Math.min(1.1, p)) * (1 + 0.04 * pulse); ctx.scale(s1, s1); ctx.translate(-x - cw / 2, -y - ch / 2 + (1 - clamp(p)) * 16 * u);
        kit.card(ctx, S, x, y, cw, ch, { r: k.radius * u * 0.5, stroke: on ? col : k.line }); if (on) NS.panel(ctx, x, y, cw, ch, k.radius * u * 0.5, { stroke: rgba(col, 0.9), lw: 4 * u });
        NS.text(ctx, sy || "1", x + cw / 2, y + ch * 0.4, Math.min(ch * 0.38, cw * 0.5, 110 * u), { color: col, w: 800, fam: k.F.display, rtl: false }); NS.text(ctx, L3(S, nm), x + cw / 2, y + ch * 0.64, Math.min(ch * 0.19, cw * 0.19, 34 * u), { color: k.ink, w: 700, fam: k.F.body });
        if (base) NS.text(ctx, "10⁰", x + cw / 2, y + ch * 0.86, Math.min(ch * 0.14, 28 * u), { color: k.muted || rgba(k.ink, 0.6), w: 600, fam: k.F.body, rtl: false }); else { const fz = Math.min(ch * 0.17, cw * 0.18, 30 * u); NS.text(ctx, "10", x + cw / 2 - fz * 0.4, y + ch * 0.86, fz, { color: k.muted || rgba(k.ink, 0.6), w: 600, fam: k.F.body, rtl: false }); NS.text(ctx, (pw < 0 ? "−" : "") + Math.abs(pw), x + cw / 2 + fz * 0.5, y + ch * 0.86 - fz * 0.38, fz * 0.62, { color: k.muted || rgba(k.ink, 0.6), w: 700, fam: k.F.body, rtl: false }); }
        ctx.restore(); });
      // arrows hint under the row: ÷1000 / ×1000
      const hp = prog(T, tm.b0 + 8 * tm.step, 0.5); if (hp > 0 && wide) { ctx.save(); ctx.globalAlpha *= hp; const y = gy + ch + 24 * u, x1 = gx + cw * 1.5, x2 = gx + cw * 7.5 + gap * 7; NS.line(ctx, x1, y, x2, y, rgba(k.ink, 0.35), 3 * u); NS.text(ctx, L3(S, ["× ۱۰۰۰ برابر بزرگ‌تر", "× ١٠٠٠ هێندە گەورەتر", "× 1000 bigger"]), gx + cw * 2, y + 30 * u, 24 * u, { color: k.accent, w: 700, fam: k.F.body }); NS.text(ctx, L3(S, ["÷ ۱۰۰۰ کوچک‌تر", "÷ ١٠٠٠ بچووکتر", "÷ 1000 smaller"]), gx + cw * 6, y + 30 * u, 24 * u, { color: k.accent2 || "#e08a00", w: 700, fam: k.F.body }); ctx.restore(); }
      // worked conversion + text
      const val = U.parseVal(d.value) || 4700, unit = d.unit || "Ω", t = { x: M, y: gy + lh + (wide ? 64 * u : 20 * u), w: W - M * 2, h: H - (gy + lh + (wide ? 64 * u : 20 * u)) - M * 0.5 }, plain = val.toLocaleString("en", { maximumFractionDigits: 12, useGrouping: false }), shown = `${plain} ${unit}`.trim(), conv = E.fmt(val, unit), ep = prog(T, tm.ex, 0.6, ease.back);
      const eh = Math.min(t.h * 0.34, 110 * u); if (ep > 0) { ctx.save(); ctx.globalAlpha *= clamp(ep * 1.6); ctx.translate(W / 2, t.y + eh / 2); const s2 = 0.85 + 0.15 * Math.min(1.1, ep); ctx.scale(s2, s2); ctx.translate(-W / 2, -(t.y + eh / 2)); kit.pill(ctx, S, kit.d(S, `${shown}  =  ${conv}`), W / 2, t.y + eh / 2, Math.min(eh * 0.55, 56 * u), { fill: k.accent, ink: "#fff", stroke: k.accent }); ctx.restore(); }
      U.block(ctx, S, T, { x: t.x, y: t.y + eh + 8 * u, w: t.w, h: Math.max(60 * u, t.h - eh - 8 * u) }, { name: "", what: d.what, points: pts(d.points), specs: [], formula: "", tm: { tt: 9e9, tw: tm.ex + 0.4, p0: tm.p0, ps: 1.2, s0: 99, tf: 99 }, wide });
    },
  });
})();
