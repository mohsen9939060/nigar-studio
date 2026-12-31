/* Nigar Studio — electronics kit (C1): scenes `component` (part + symbol + facts) and `resistorcode` (colour-code decoder).
   Every layout reads E.wide (16:9, 4K, 21:9) / E.sq (1:1) / E.tall (9:16, 4:5). */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, E = NS.elec, U = (E.ui = E.ui || {});
  NS.SCENE_GROUPS.splice(NS.SCENE_GROUPS.length - 1, 0, ["elec", N("الکترونیک", "ئەلکترۆنیک", "Electronics")]);
  const li = (S) => (S.lang === "fa" ? 0 : S.lang === "ku" ? 1 : 2), L3 = (S, a) => a[li(S)];
  U.li = li; U.L3 = L3;
  /** names of the realistic parts */
  E.PART_NAMES = { resistor: ["مقاومت", "بەرگر", "Resistor"], ceramiccap: ["خازن سرامیکی", "کۆکەرەوەی سیرامیکی", "Ceramic capacitor"], ecap: ["خازن الکترولیتی", "کۆکەرەوەی ئەلکترۆلیتی", "Electrolytic capacitor"], filmcap: ["خازن فیلمی", "کۆکەرەوەی فیلمی", "Film capacitor"], inductor: ["سلف حلقوی", "سیم‌پێچی بازنەیی", "Toroidal inductor"], led: ["LED", "LED", "LED"], diode: ["دیود یکسوساز", "دایۆدی ڕاستکەرەوە", "Rectifier diode"], zener: ["دیود زنر", "دایۆدی زێنەر", "Zener diode"], bjt: ["ترانزیستور BJT", "ترانزیستۆری BJT", "BJT transistor"], to220: ["قطعه‌ی TO-220", "پارچەی TO-220", "TO-220 part"], dip: ["آی‌سی DIP", "ئای‌سی DIP", "DIP chip"], battery_aa: ["باتری قلمی AA", "بەتەری AA", "AA battery"], battery_9v: ["باتری ۹ ولت", "بەتەری ٩ ڤۆڵت", "9 V battery"], coincell: ["باتری سکه‌ای", "بەتەری دراوی", "Coin cell"], li18650: ["باتری لیتیومی ۱۸۶۵۰", "بەتەری لیسیۆمی ١٨٦٥٠", "18650 Li-ion cell"], toggle: ["کلید اهرمی", "کلیلی دەستکێش", "Toggle switch"], tactile: ["شاسی (کلید فشاری)", "دوگمەی پەستانی", "Tactile button"], slidesw: ["کلید کشویی", "کلیلی خلیسکێن", "Slide switch"], relay: ["رله", "ڕێلە", "Relay"], fuse: ["فیوز شیشه‌ای", "فیوزی شووشەیی", "Glass fuse"], buzzer: ["بازر", "بەزەر", "Buzzer"], speaker: ["بلندگو", "بەرزکەرەوە", "Speaker"], pot: ["پتانسیومتر", "پۆتێنشیۆمەتەر", "Potentiometer"], trimmer: ["تریمر", "تریمەر", "Trimmer"], ldr: ["مقاومت نوری LDR", "بەرگری ڕووناکی LDR", "LDR"], ntc: ["ترمیستور NTC", "تێرمیستۆری NTC", "NTC thermistor"], crystal: ["کریستال", "کریستاڵ", "Crystal"], transformer: ["ترانسفورماتور", "گۆڕەر", "Transformer"], motor: ["موتور DC", "مۆتۆری DC", "DC motor"], servo: ["سروو موتور", "سێرڤۆ مۆتۆر", "Servo motor"], breadboard: ["بردبورد", "بۆرد بۆرد", "Breadboard"], jumper: ["سیم جامپر", "دەمی جەمپەر", "Jumper wire"], seg7: ["نمایشگر هفت‌قسمتی", "پیشاندەری حەوت‌بەشی", "7-segment display"], optocoupler: ["اپتوکوپلر", "ئۆپتۆکەپڵەر", "Optocoupler"], ultrasonic: ["سنسور اولتراسونیک", "حەسەری ئۆڵتراسۆنیک", "Ultrasonic sensor"], bridge: ["پل دیود", "پردی دایۆد", "Bridge rectifier"], arduino: ["برد آردوینو", "بۆردی ئاردوینۆ", "Arduino board"], heatsink: ["هیت‌سینک", "گەرمی‌وەرگر", "Heat sink"], wire: ["سیم", "دەم", "Wire"] };
  const PART_SYM = { resistor: "resistor", ceramiccap: "capacitor", ecap: "ecap", filmcap: "capacitor", inductor: "inductor", led: "led", diode: "diode", zener: "zener", bjt: "npn", to220: "ic", dip: "ic", battery_aa: "cell", battery_9v: "battery", coincell: "cell", li18650: "cell", toggle: "switch", tactile: "button", slidesw: "spdt", relay: "relay", fuse: "fuse", buzzer: "buzzer", speaker: "speaker", pot: "pot", trimmer: "pot", ldr: "ldr", ntc: "ntc", crystal: "crystal", transformer: "transformer", motor: "motor", optocoupler: "ic", bridge: "diode" };
  const ASPECT = { resistor: 0.34, diode: 0.34, zener: 0.34, fuse: 0.34, battery_aa: 0.34, li18650: 0.36, inductor: 0.62, crystal: 0.9, dip: 0.72, bjt: 0.85, battery_9v: 0.95, toggle: 0.95, servo: 0.75, motor: 0.62, ultrasonic: 0.62, breadboard: 0.7, arduino: 0.72, wire: 0.7, jumper: 0.75, heatsink: 0.8, relay: 0.9, transformer: 0.85, speaker: 0.85, tactile: 0.85, coincell: 0.8 };
  const LEDC = { red: "#ff3b3b", green: "#2ee66b", blue: "#3b82ff", yellow: "#ffd23f", white: "#f4f6ff", orange: "#ff8a1f" };
  /** "4.7k" -> 4700, "100n" -> 1e-7, "2M2" not supported */
  const SI = { p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };
  U.parseVal = (s) => { const m = /^\s*([\d.]+)\s*([pnuµmkKMG]?)/.exec(String(s || "")); return m ? parseFloat(m[1]) * (SI[m[2]] || 1) : 0; };
  U.LEDC = LEDC;
  /** layout regions for "visual + text" scenes: wide -> side by side, square/tall -> stacked */
  U.split = (E_, M, top, o = {}) => {
    const { W, H, u } = E_, wide = E_.wide, y0 = top, h = H - y0 - M * 0.7;
    if (wide) { const vw = Math.min((W - M * 2) * (o.vw || 0.44), (H - y0 - M) * 1.1), vx = M; return { wide: true, vis: { x: vx, y: y0, w: vw, h }, txt: { x: vx + vw + M * 0.8, y: y0, w: W - M * 2 - vw - M * 0.8, h } }; }
    const vh = Math.min(h * (E_.tall ? (o.vt || 0.34) : (o.vs || 0.4)), (W - M * 2) * 0.62); return { wide: false, vis: { x: M, y: y0, w: W - M * 2, h: vh }, txt: { x: M, y: y0 + vh + M * 0.35, w: W - M * 2, h: h - vh - M * 0.35 } };
  };
  /** bullet paragraph with an accent dot; returns the height used */
  U.bullet = (ctx, S, text, x, y, w, size, a, dot = true) => {
    const { k, E: E_ } = S, u = E_.u, Lay = NS.fit(ctx, text, w - (dot ? 34 * u : 0), 400 * u, size, { fam: k.F.body, w: 500, lh: 1.4, min: 14 * u }), ex = S.rtl ? x + w : x, tx = S.rtl ? x + w - (dot ? 34 * u : 0) : x + (dot ? 34 * u : 0);
    ctx.save(); ctx.globalAlpha *= a; if (dot) NS.circle(ctx, S.rtl ? x + w - 10 * u : x + 10 * u, y + size * 0.72, 7 * u, k.accent); NS.drawLayout(ctx, Lay, tx, y, { align: NS.alignStart(S, Lay), color: k.ink, strong: k.accent }); ctx.restore(); return Lay.h;
  };
  /** spec chips (label over value), wrapped into rows */
  U.chips = (ctx, S, items, x, y, w, size, tAt, T, dry) => {
    const { k, E: E_ } = S, u = E_.u, pad = 16 * u, gap = 12 * u, rows = []; let row = [], rw = 0;
    const meas = items.map((o) => Math.max(NS.measure(ctx, String(o.k || ""), 500, size * 0.62, k.F.body), NS.measure(ctx, String(o.v || ""), 800, size, k.F.display)) + pad * 2);
    items.forEach((o, i) => { if (row.length && rw + meas[i] > w) { rows.push(row); row = []; rw = 0; } row.push(i); rw += meas[i] + gap; }); if (row.length) rows.push(row);
    const ch = size * 2.1 + pad; if (dry) return rows.length * (ch + gap); let yy = y; rows.forEach((r) => { const tot = r.reduce((s, i) => s + meas[i] + gap, -gap); let xx = S.rtl ? x + w : x; r.forEach((i) => { const o = items[i], cw = meas[i], p = prog(T, tAt + i * 0.18, 0.45, ease.back); if (p > 0) { const cx = S.rtl ? xx - cw : xx; ctx.save(); ctx.globalAlpha *= clamp(p * 1.8); ctx.translate(cx + cw / 2, yy + ch / 2); const sc = 0.85 + 0.15 * Math.min(1.1, p); ctx.scale(sc, sc); ctx.translate(-cx - cw / 2, -yy - ch / 2); NS.panel(ctx, cx, yy, cw, ch, 14 * u, { fill: rgba(k.accent, k.dark ? 0.16 : 0.1), stroke: rgba(k.accent, 0.4), lw: 1.5 * u }); NS.text(ctx, kit.d(S, String(o.k || "")), cx + cw / 2, yy + pad * 0.95 + size * 0.3, size * 0.62, { color: k.muted || rgba(k.ink, 0.65), w: 500, fam: k.F.body }); NS.text(ctx, kit.d(S, String(o.v || "")), cx + cw / 2, yy + pad * 0.9 + size * 1.35, size, { color: k.ink, w: 800, fam: k.F.display, rtl: false }); ctx.restore(); } xx += S.rtl ? -(cw + gap) : cw + gap; }); yy += ch + gap; });
    return yy - y;
  };

  /** the shared text column of the electronics scenes: title, one-liner, bullets, spec chips, formula pill.
      The whole block is measured first (independent of time), scaled to fit its zone and centred; items only fade in over time.
      spec: { name, what, points[], specs[{k,v}], formula, tm: {tt, tw, p0, ps, s0, tf}, wide } */
  U.block = (ctx, S, T, t, spec) => {
    const { k, E: E_ } = S, u = E_.u, tm = spec.tm, tw = Math.min(t.w, 1150 * u), tx = S.rtl ? t.x + t.w - tw : t.x, base = spec.wide ? { ti: 96, wh: 44, bu: 38, ch: 32 } : E_.tall ? { ti: 84, wh: 46, bu: 44, ch: 36 } : { ti: 84, wh: 42, bu: 38, ch: 32 }, P = spec.points || [], sp2 = spec.specs || [], name = spec.name || "";
    const plan = (sc) => { const o = { sc, ti: name ? NS.fit(ctx, name, tw, 220 * u, base.ti * u * sc, { fam: k.F.display, w: 800, lh: 1.12, min: 24 * u }) : null, h: 0, wh: null, bu: [] }; if (o.ti) o.h += o.ti.h + 10 * u + 6 * u + 20 * u;
      if (spec.what) { o.wh = NS.fit(ctx, spec.what, tw, 360 * u, base.wh * u * sc, { fam: k.F.body, w: 500, lh: 1.4, min: 14 * u }); o.h += o.wh.h + 16 * u; }
      P.forEach((s) => { const L = NS.fit(ctx, s, tw - 34 * u, 400 * u, base.bu * u * sc, { fam: k.F.body, w: 500, lh: 1.4, min: 13 * u }); o.bu.push(L); o.h += L.h + 12 * u; });
      if (sp2.length) o.h += 6 * u + U.chips(ctx, S, sp2, tx, 0, tw, base.ch * u * sc, 0, 0, true); if (spec.formula) o.h += 78 * u * sc; return o; };
    let pl = plan(1.12); for (const sc of [1.0, 0.9, 0.8, 0.7, 0.6]) { if (pl.h <= t.h * 0.98) break; pl = plan(sc); }
    let y = t.y + Math.max(0, (t.h - pl.h) / 2); const ts = pl.sc;
    if (pl.ti) { const tp = prog(T, tm.tt, 0.6, ease.out); if (tp > 0) { NS.drawLayout(ctx, pl.ti, S.rtl ? tx + tw : tx, y + (1 - tp) * 12 * u, { align: NS.alignStart(S, pl.ti), color: k.ink, strong: k.accent, a: tp }); NS.panel(ctx, S.rtl ? tx + tw - 90 * u * tp : tx, y + pl.ti.h + 10 * u, 90 * u * tp, 6 * u, 3 * u, { fill: k.accent }); } y += pl.ti.h + 10 * u + 6 * u + 20 * u; }
    if (pl.wh) { const wp = prog(T, tm.tw, 0.6); if (wp > 0) NS.drawLayout(ctx, pl.wh, S.rtl ? tx + tw : tx, y, { align: NS.alignStart(S, pl.wh), color: k.ink, strong: k.accent, a: wp }); y += pl.wh.h + 16 * u; }
    P.forEach((s, i) => { const a2 = prog(T, tm.p0 + i * tm.ps, 0.5), L = pl.bu[i]; if (a2 > 0) U.bullet(ctx, S, s, tx, y + (1 - a2) * 14 * u, tw, base.bu * u * ts, a2); y += L.h + 12 * u; });
    if (sp2.length) { y += 6 * u; if (T > tm.s0) U.chips(ctx, S, sp2, tx, y, tw, base.ch * u * ts, tm.s0, T); y += U.chips(ctx, S, sp2, tx, y, tw, base.ch * u * ts, 0, 0, true); }
    if (spec.formula) { const fp = prog(T, tm.tf, 0.6, ease.back); if (fp > 0) kit.pill(ctx, S, kit.d(S, spec.formula), tx + tw / 2, y + 34 * u * ts, 40 * u * ts, { sc: 0.85 + 0.15 * fp, a: clamp(fp * 2), fill: k.accent, ink: "#fff", stroke: k.accent }); }
  };

  // ============================================================================ component
  const items = (a) => (a || []).filter((o) => o && (o.k || o.v)), pts = (a) => (a || []).filter((s) => s && String(s).trim());
  const cT = (d) => { const np = pts(d.points).length, ns = items(d.specs).length; return { p0: 2.4, ps: 1.15, s0: 2.4 + np * 1.15 + 0.3, end: 3.4 + np * 1.15 + (ns ? 1.4 : 0) + (d.formula ? 1.2 : 0) + Math.min(2, NS.readSecs(d.what || "") * 0.3) }; };
  NS.regScene("component", {
    icon: "🔌", grp: "elec", n: N("معرفی قطعه‌ی الکترونیکی", "ناساندنی پارچەی ئەلکترۆنی", "Component introduction"),
    def: () => ({ title: "", part: "resistor", sym: "auto", ohms: "1k", chip: "", color: "red", what: "", points: ["", ""], specs: [{ k: "", v: "" }], formula: "" }),
    fields: [F("title", "text", "عنوان (خالی = نام قطعه)", "ناونیشان (بەتاڵ = ناوی پارچە)", "Title (empty = part name)"),
      F("part", "sel", "تصویر قطعه", "وێنەی پارچە", "Part picture", { opts: OPT(Object.keys(E.PART_NAMES).map((k) => [k, ...E.PART_NAMES[k]])) }),
      F("sym", "sel", "نماد در مدار", "هێما لە سووڕدا", "Schematic symbol", { opts: OPT([["auto", "خودکار", "خۆکار", "Auto"], ["none", "بدون نماد", "بێ هێما", "None"], ...Object.keys(E.KINDS).map((k) => [k, ...E.KINDS[k]])]) }),
      F("ohms", "text", "مقدار مقاومت (مثلاً 4.7k)", "بەهای بەرگر", "Resistor value (e.g. 4.7k)"), F("chip", "text", "نوشته‌ی روی آی‌سی یا قطعه", "نووسراوەی سەر ئای‌سی", "Text printed on the chip"),
      F("color", "sel", "رنگ LED", "ڕەنگی LED", "LED colour", { opts: OPT([["red", "قرمز", "سوور", "Red"], ["green", "سبز", "سەوز", "Green"], ["blue", "آبی", "شین", "Blue"], ["yellow", "زرد", "زەرد", "Yellow"], ["white", "سفید", "سپی", "White"], ["orange", "نارنجی", "پرتەقاڵی", "Orange"]]) }),
      F("what", "area", "کار قطعه (یک یا دو جمله)", "کاری پارچە", "What it does (one or two sentences)", { rows: 3 }), F("points", "list", "نکته‌ها (چطور کار می‌کند، کاربرد)", "خاڵەکان", "Key points (how it works, uses)", { max: 6, add: () => "", of: "str" }),
      F("specs", "list", "مشخصات (برچسب و مقدار)", "تایبەتمەندییەکان", "Specs (label and value)", { max: 6, add: () => ({ k: "", v: "" }), of: [F("k", "text", "برچسب", "ناونیشان", "Label"), F("v", "text", "مقدار", "بەها", "Value")] }), F("formula", "text", "فرمول یا نکته‌ی کلیدی", "فۆرمول", "Formula / key fact")],
    dur: (d) => cT(d).end, label: (d) => NS.stripMarkup(d.title || (E.PART_NAMES[d.part] || [""])[0] || ""),
    cues: (d) => { const t = cT(d), c = [{ t: 0.2, k: "pop" }, { t: 0.9, k: "swipe" }]; pts(d.points).forEach((_, i) => c.push({ t: t.p0 + i * t.ps, k: "tick" })); if (items(d.specs).length) c.push({ t: t.s0, k: "pop" }); if (d.formula) c.push({ t: t.end - 1.6, k: "ding" }); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = cT(d), part = d.part || "resistor", symK = d.sym === "none" ? null : d.sym && d.sym !== "auto" ? d.sym : PART_SYM[part];
      const name = d.title || L3(S, E.PART_NAMES[part] || ["", "", ""]), top = M * 0.5, R = U.split(E_, M, top), v = R.vis, pad = 24 * u;
      // --- pictures
      const sp = prog(T, 0.15, 0.8, ease.back), yp = prog(T, 0.85, 0.7, ease.back), led = part === "led" || symK === "led", glow = led ? clamp(0.55 + 0.45 * Math.sin(T * 3.2)) * clamp(T - 0.8) : 0, lc = LEDC[d.color] || LEDC.red;
      const partBox = R.wide ? { x: v.x, y: v.y, w: v.w, h: v.h * 0.6 } : { x: v.x, y: v.y, w: v.w * 0.56, h: v.h }, symBox = R.wide ? { x: v.x, y: v.y + v.h * 0.62, w: v.w, h: v.h * 0.36 } : { x: v.x + v.w * 0.58, y: v.y, w: v.w * 0.42, h: v.h };
      kit.card(ctx, S, partBox.x, partBox.y, partBox.w, partBox.h, { r: k.radius * u * 0.8 });
      ctx.save(); ctx.globalAlpha *= clamp(sp * 1.6); const asp = ASPECT[part] || 1, pc = Math.min(partBox.w * 0.9, (partBox.h * 0.8) / asp, partBox.w * 0.9 * 1.0), cx = partBox.x + partBox.w / 2, cy = partBox.y + partBox.h / 2; ctx.translate(cx, cy); const sc = 0.8 + 0.2 * Math.min(1.08, sp); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
      E.part(ctx, part, cx, cy, pc, { dark: k.dark, value: U.parseVal(d.ohms) || 1000, color: part === "led" ? lc : undefined, glow, name: d.chip || undefined, pins: part === "dip" && d.chip && /4N|PC8|817/i.test(d.chip) ? 4 : undefined }); ctx.restore();
      if (symK) { kit.card(ctx, S, symBox.x, symBox.y, symBox.w, symBox.h, { r: k.radius * u * 0.8 }); ctx.save(); ctx.globalAlpha *= clamp(yp * 1.6); const sw = Math.min(symBox.w * 0.72, symBox.h * 1.5, 360 * u), sx = symBox.x + symBox.w / 2, sy = symBox.y + symBox.h / 2 - 10 * u, onv = 0.5 + 0.5 * Math.sin(T * 1.8) > 0.5 ? 1 : 0;
        E.sym(ctx, symK, sx, sy, sw, { c: k.ink, lw: Math.max(2, sw * 0.028), glow: led ? glow : 0, gc: lc, on: lerp(0, 1, onv), pins: /PC8|4N2|817/.test(d.chip || "") || part === "optocoupler" ? 4 : part === "dip" ? 8 : part === "to220" || part === "bjt" ? 3 : 6, name: d.chip || "IC", core: part === "inductor" });
        NS.text(ctx, L3(S, ["نماد در مدار", "هێما لە سووڕدا", "Schematic symbol"]), sx, symBox.y + symBox.h - 22 * u, 22 * u, { color: k.muted || rgba(k.ink, 0.6), w: 500, fam: k.F.body }); ctx.restore(); }
      U.block(ctx, S, T, R.txt, { name, what: d.what, points: pts(d.points), specs: items(d.specs), formula: d.formula, tm: { tt: 1.2, tw: 1.6, p0: tm.p0, ps: tm.ps, s0: tm.s0, tf: tm.end - 1.6 }, wide: R.wide });
    },
  });
  // ============================================================================ resistor colour code
  const TOLC = { 0.25: ["blue", "#1d5fd1"], 0.5: ["green", "#2a9d4f"], 1: ["brown", "#7a4a21"], 2: ["red", "#d62828"], 5: ["gold", "#c9a227"], 10: ["silver", "#bfc5cc"] };
  const MULT = (exp) => (exp >= 0 ? [E.COLORS[Math.min(9, exp)][0], E.COLORS[Math.min(9, exp)][1]] : exp === -1 ? ["gold", "#c9a227"] : ["silver", "#bfc5cc"]);
  /** the bands of a resistor: [{role, name, hex, text}], plus the equation */
  U.bandPlan = (ohms, tol, five) => {
    const v = Math.max(0.01, ohms || 1), t = TOLC[tol] ? +tol : 5, out = [];
    if (!five) { const r = E.resBands(v, t); r.digits.forEach((dg, i) => out.push({ role: i, name: r.names[i], hex: r.bands[i], text: String(dg) })); out.push({ role: 3, name: r.names[2], hex: r.bands[2], text: "×" + E.fmt(Math.pow(10, r.exp), "").trim() }); out.push({ role: 4, name: r.names[3], hex: r.bands[3], text: "±" + t + "%" }); const m = r.digits[0] * 10 + r.digits[1]; return { bands: out, eq: `${m} × ${E.fmt(Math.pow(10, r.exp), "").trim()} = ${r.text}`, total: r.text }; }
    let exp = Math.floor(Math.log10(v)) - 2, mant = Math.round(v / Math.pow(10, exp)); if (mant >= 1000) { mant = Math.round(mant / 10); exp++; } const ds = String(mant).padStart(3, "0").split("").map(Number);
    ds.forEach((dg, i) => out.push({ role: i, name: E.COLORS[dg][0], hex: E.COLORS[dg][1], text: String(dg) })); const m = MULT(exp); out.push({ role: 3, name: m[0], hex: m[1], text: "×" + E.fmt(Math.pow(10, exp), "").trim() }); const tc = TOLC[t]; out.push({ role: 4, name: tc[0], hex: tc[1], text: "±" + t + "%" });
    return { bands: out, eq: `${mant} × ${E.fmt(Math.pow(10, exp), "").trim()} = ${E.fmt(v, "Ω")}`, total: E.fmt(v, "Ω") };
  };
  const ROLE = [["رقم اول", "ژمارەی یەکەم", "1st digit"], ["رقم دوم", "ژمارەی دووەم", "2nd digit"], ["رقم سوم", "ژمارەی سێیەم", "3rd digit"], ["ضریب", "لێکدەر", "Multiplier"], ["تلرانس", "تۆلەرانس", "Tolerance"]];
  const rcT = (d) => { const n = d.five ? 5 : 4; return { n, b0: 1.2, step: 1.25, res: 1.2 + n * 1.25 + 0.3, end: 1.2 + n * 1.25 + 0.3 + (d.chart === false ? 2.6 : 4.2) }; };
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); };
  NS.regScene("resistorcode", {
    icon: "🌈", grp: "elec", n: N("خواندن مقاومت با نوار رنگی", "خوێندنەوەی بەرگر بە ڕەنگ", "Resistor colour code"),
    def: () => ({ title: "", ohms: "4.7k", tol: "5", five: false, chart: true }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("ohms", "text", "مقدار مقاومت (مثلاً 4.7k یا 220)", "بەهای بەرگر", "Resistor value (e.g. 4.7k or 220)"),
      F("tol", "sel", "تلرانس", "تۆلەرانس", "Tolerance", { opts: OPT([["0.25", "±۰٫۲۵٪", "±٠.٢٥٪", "±0.25%"], ["0.5", "±۰٫۵٪", "±٠.٥٪", "±0.5%"], ["1", "±۱٪", "±١٪", "±1%"], ["2", "±۲٪", "±٢٪", "±2%"], ["5", "±۵٪", "±٥٪", "±5%"], ["10", "±۱۰٪", "±١٠٪", "±10%"]]) }),
      F("five", "bool", "مقاومت ۵ نواری", "بەرگری ٥ ڕەنگی", "5-band resistor"), F("chart", "bool", "جدول رنگ‌ها (۰ تا ۹)", "خشتەی ڕەنگەکان", "Colour chart (0–9)")],
    dur: (d) => rcT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = rcT(d), c = [{ t: 0.2, k: "pop" }]; for (let i = 0; i < t.n; i++) c.push({ t: t.b0 + i * t.step, k: "click" }); c.push({ t: t.res, k: "coin" }, { t: t.res + 0.1, k: "sparkle" }); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = rcT(d), ohms = U.parseVal(d.ohms) || 1000, pl = U.bandPlan(ohms, +d.tol || 5, !!d.five), bd = pl.bands, wide = E_.wide, tall = E_.tall;
      const top = d.title ? kit.heading(ctx, S, T, d.title, { center: true }) : M * 0.5, h = H - top - M * 0.6;
      const fr = wide ? [0.33, 0.26, 0.17, d.chart === false ? 0 : 0.2] : tall ? [0.2, 0.33, 0.15, d.chart === false ? 0 : 0.26] : [0.27, 0.31, 0.15, d.chart === false ? 0 : 0.22], gap = 14 * u, sum = fr.reduce((s, x) => s + x, 0), yy = []; let acc = top + 6 * u; fr.forEach((f) => { yy.push(acc); acc += (f / sum) * (h - 6 * u) ; });
      // resistor with bands appearing one by one
      const shown = clamp(Math.floor((T - tm.b0) / tm.step) + 1, 0, tm.n), rp = prog(T, 0.15, 0.7, ease.back), rh = ((yy[1] - yy[0]) - gap), rw = Math.min(W - M * 2, rh * 3.4 * 1.05, 1100 * u), size = rw, cx = W / 2, cy = yy[0] + rh / 2 + 10 * u;
      ctx.save(); ctx.globalAlpha *= clamp(rp * 1.6); ctx.translate(cx, cy); const s0 = 0.8 + 0.2 * Math.min(1.08, rp); ctx.scale(s0, s0); ctx.translate(-cx, -cy); E.part(ctx, "resistor", cx, cy, size, { dark: k.dark, bands: bd.map((b) => b.hex), show: shown }); ctx.restore();
      const xs = d.five ? E.BAND_X5 : E.BAND_X4, sc2 = size / 100;
      for (let i = 0; i < shown; i++) { const ba = prog(T, tm.b0 + i * tm.step, 0.35, ease.back), bx = cx + xs[i] * sc2, by = cy - 14 * sc2 - 14 * u, r2 = clamp(3.4 * sc2, 11 * u, 24 * u); ctx.save(); ctx.globalAlpha *= clamp(ba * 1.5); NS.line(ctx, bx, by + r2, bx, cy - 11 * sc2, rgba(k.ink, 0.45), 2 * u); NS.circle(ctx, bx, by, r2 * Math.min(1.1, ba), k.accent); NS.text(ctx, kit.d(S, String(i + 1)), bx, by + r2 * 0.34, r2 * 1.15, { color: "#fff", w: 800, fam: k.F.display }); ctx.restore(); }
      // meaning cards, one per band
      const cols = wide ? tm.n : 2, rows = Math.ceil(tm.n / cols), cy0 = yy[1], chh = Math.min((yy[2] - yy[1] - gap) / rows - gap * 0.4, wide ? 230 * u : 190 * u), cw = Math.min((W - M * 2 - gap * (cols - 1)) / cols, 420 * u), gx = (W - (cw * cols + gap * (cols - 1))) / 2;
      bd.forEach((b, i) => { const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = gx + c * (cw + gap), y = cy0 + r * (chh + gap * 0.5), p = prog(T, tm.b0 + i * tm.step, 0.5, ease.back); if (p <= 0) return; const on = T < tm.b0 + (i + 1) * tm.step ? 1 : 0;
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.7); ctx.translate(x + cw / 2, y + chh / 2); const s1 = 0.86 + 0.14 * Math.min(1.1, p); ctx.scale(s1, s1); ctx.translate(-x - cw / 2, -y - chh / 2 + (1 - clamp(p)) * 18 * u);
        kit.card(ctx, S, x, y, cw, chh, { r: k.radius * u * 0.6, stroke: on ? k.accent : k.line }); const sw = Math.min(chh * 0.5, 70 * u), sx = S.rtl ? x + cw - 22 * u - sw / 2 : x + 22 * u + sw / 2, sy = y + chh * 0.42; NS.circle(ctx, sx, sy, sw / 2, b.hex, rgba(k.ink, 0.35), 2 * u); NS.text(ctx, kit.d(S, String(i + 1)), sx, sy + sw * 0.17, sw * 0.5, { color: lum(b.hex) > 140 ? "#111" : "#fff", w: 800, fam: k.F.display });
        const tx = S.rtl ? sx - sw / 2 - 16 * u : sx + sw / 2 + 16 * u, al = S.rtl ? "right" : "left", tw = cw - sw - 60 * u; NS.text(ctx, L3(S, E.COLOR_NAMES[b.name] || [b.name, b.name, b.name]), tx, y + chh * 0.3, Math.min(34 * u, chh * 0.2), { color: k.ink, w: 700, fam: k.F.body, align: al });
        NS.text(ctx, kit.d(S, b.text), tx, y + chh * 0.62, NS.fitLine(ctx, kit.d(S, b.text), tw, chh * 0.34, { w: 800, fam: k.F.display, min: 14 * u }), { color: k.accent, w: 800, fam: k.F.display, align: al, rtl: false }); NS.text(ctx, L3(S, ROLE[b.role]), x + cw / 2, y + chh - 16 * u, Math.min(24 * u, chh * 0.13), { color: k.muted || rgba(k.ink, 0.6), w: 500, fam: k.F.body }); ctx.restore(); });
      // result: value pill + the equation under it
      const rr2 = prog(T, tm.res, 0.6, ease.back); if (rr2 > 0) { const r0 = yy[2], rh2 = (yy[3] || H - M * 0.5) - yy[2]; ctx.save(); ctx.globalAlpha *= clamp(rr2 * 1.6); ctx.translate(W / 2, r0 + rh2 * 0.45); const s2 = 0.8 + 0.2 * Math.min(1.1, rr2); ctx.scale(s2, s2); ctx.translate(-W / 2, -(r0 + rh2 * 0.45)); const txt = kit.d(S, `${pl.total}  ±${+d.tol || 5}%`); kit.pill(ctx, S, txt, W / 2, r0 + rh2 * 0.3, Math.min((wide ? 64 : 56) * u, rh2 * 0.36), { fill: k.accent, ink: "#fff", stroke: k.accent }); NS.text(ctx, kit.d(S, pl.eq), W / 2, r0 + rh2 * 0.8, Math.min(34 * u, rh2 * 0.2), { color: k.muted || rgba(k.ink, 0.75), w: 600, fam: k.F.body, rtl: false }); ctx.restore(); }
      // chart 0-9 + gold + silver
      if (d.chart !== false && fr[3]) { const cp = prog(T, tm.res + 0.8, 0.7); if (cp > 0) { const items2 = [...E.COLORS.map((c) => [c[1], String(c[2]), c[0]]), ["#c9a227", "×0.1", "gold"], ["#bfc5cc", "×0.01", "silver"]], cc = wide ? 12 : tall ? 4 : 6, cr = Math.ceil(items2.length / cc), top2 = yy[3], ah = H - top2 - M * 0.5, cgap = 8 * u, cw2 = Math.min((W - M * 2 - cgap * (cc - 1)) / cc, 150 * u), ch2 = Math.min((ah - cgap * (cr - 1)) / cr, 120 * u), gx2 = (W - (cw2 * cc + cgap * (cc - 1))) / 2;
        items2.forEach(([hex, tx2, nm], i) => { const r = Math.floor(i / cc), c0 = i % cc, c = S.rtl ? cc - 1 - c0 : c0, x = gx2 + c * (cw2 + cgap), y = top2 + r * (ch2 + cgap); ctx.save(); ctx.globalAlpha *= cp; NS.panel(ctx, x, y, cw2, ch2, 10 * u, { fill: hex, stroke: rgba(k.ink, 0.25), lw: 1.5 * u }); NS.text(ctx, kit.d(S, tx2), x + cw2 / 2, y + ch2 * 0.42, Math.min(ch2 * 0.42, cw2 * 0.4), { color: lum(hex) > 140 ? "#111" : "#fff", w: 800, fam: k.F.display, rtl: false }); NS.text(ctx, L3(S, E.COLOR_NAMES[nm]), x + cw2 / 2, y + ch2 * 0.82, Math.min(ch2 * 0.2, cw2 * 0.17, 22 * u), { color: lum(hex) > 140 ? "#222" : "#eee", w: 600, fam: k.F.body }); ctx.restore(); }); } }
    },
  });
})();
