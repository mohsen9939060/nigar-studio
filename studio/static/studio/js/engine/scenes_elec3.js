/* Nigar Studio — electronics kit (D2): scenes `meter` (multimeter measuring a part), `pinout` (IC / transistor / regulator pin diagrams), `breadboard` (anatomy + building an LED circuit). */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, E = NS.elec, U = E.ui, L3 = U.L3;
  const pts = (a) => (a || []).filter((s) => s && String(s).trim());
  const MONO = '"DejaVu Sans Mono", "Nigar Symbols", monospace';

  // ============================================================================ multimeter
  const MODES = {
    dcv: { dial: 1, unit: "V", obj: "battery_9v", def: "9.12", n: ["اندازه‌گیری ولتاژ DC", "پێوانی ڤۆڵتاژی DC", "Measuring DC voltage"] },
    acv: { dial: 2, unit: "V", obj: "transformer", def: "12.1", n: ["اندازه‌گیری ولتاژ AC", "پێوانی ڤۆڵتاژی AC", "Measuring AC voltage"] },
    dca: { dial: 3, unit: "mA", obj: "led", def: "20.3", n: ["اندازه‌گیری جریان", "پێوانی کارەنت", "Measuring current"] },
    ohm: { dial: 4, unit: "kΩ", obj: "resistor", def: "4.70", n: ["اندازه‌گیری مقاومت", "پێوانی بەرگر", "Measuring resistance"] },
    cont: { dial: 5, unit: "", obj: "fuse", def: "0.00", n: ["تست پیوستگی (بوق)", "تاقیکردنەوەی بەستراوی (بیپ)", "Continuity test (beep)"] },
    diode: { dial: 6, unit: "V", obj: "diode", def: "0.62", n: ["تست دیود", "تاقیکردنەوەی دایۆد", "Diode test"] },
  };
  const DIAL = ["OFF", "DCV", "ACV", "A", "Ω", "CONT", "DIODE"];
  /** where the probes touch each picture (part units, 100-unit box): [red, black] */
  const PROBE = { battery_9v: [[8, -48], [-9, -48]], battery_aa: [[50, 0], [-50, 0]], resistor: [[48, 0], [-48, 0]], led: [[-8, 48], [8, 40]], diode: [[-48, 0], [48, 0]], transformer: [[8, 48], [22, 48]], fuse: [[-42, 0], [42, 0]], wire: [[44, -10], [-44, 10]], motor: [[10, 48], [-10, 48]], ceramiccap: [[7, 48], [-7, 48]] };
  const mT = (d) => ({ dial: 0.5, leads: 1.6, read: 2.4, p0: 4.2, end: 4.2 + pts(d.points).length * 1.2 + 2.6 });
  NS.regScene("meter", {
    icon: "🔬", grp: "elec", n: N("مولتی‌متر (اندازه‌گیری)", "مەڵتیمیتەر (پێوان)", "Multimeter (measuring)"),
    def: () => ({ title: "", mode: "dcv", reading: "", object: "auto", range: "", what: "", points: [""] }),
    fields: [F("title", "text", "عنوان (خالی = نام حالت)", "ناونیشان", "Title (empty = mode name)"), F("mode", "sel", "حالت اندازه‌گیری", "دۆخی پێوان", "Measuring mode", { opts: OPT(Object.keys(MODES).map((k) => [k, ...MODES[k].n])) }),
      F("reading", "text", "عدد نمایش‌داده‌شده (مثلاً 9.12)", "ژمارەی پیشاندراو", "Displayed reading (e.g. 9.12)"), F("object", "sel", "قطعه‌ی مورد اندازه‌گیری", "پارچەی پێوراو", "Part being measured", { opts: OPT([["auto", "خودکار", "خۆکار", "Auto"], ...Object.keys(PROBE).map((k) => [k, ...(E.PART_NAMES[k] || [k, k, k])])]) }),
      F("range", "text", "برد (مثلاً 20 V)", "بەرد", "Range (e.g. 20 V)"), F("what", "area", "توضیح کوتاه", "ڕوونکردنەوە", "Short description", { rows: 2 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" })],
    dur: (d) => mT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = mT(d), c = [{ t: 0.2, k: "pop" }, { t: t.dial, k: "click" }, { t: t.leads, k: "swipe" }, { t: t.read, k: "riser" }]; if (d.mode === "cont") c.push({ t: t.read + 1.0, k: "notify" }, { t: t.read + 1.7, k: "notify" }); else c.push({ t: t.read + 1.0, k: "ding" }); pts(d.points).forEach((_, i) => c.push({ t: t.p0 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = mT(d), md = MODES[d.mode] || MODES.dcv, obj = d.object && d.object !== "auto" && PROBE[d.object] ? d.object : md.obj, R = U.split(E_, M, M * 0.5, { vw: 0.54, vt: 0.44, vs: 0.46 }), v = R.vis;
      kit.card(ctx, S, v.x, v.y, v.w, v.h, { r: k.radius * u * 0.8 });
      const mh = Math.min(v.h * 0.78, v.w * 1.1), s = mh / 190, mcx = v.x + v.w * 0.27 + (v.w < v.h ? v.w * 0.03 : 0), mcy = v.y + v.h * 0.47, os = Math.min(v.w * 0.42, v.h * 0.62), ocx = v.x + v.w * 0.73, ocy = v.y + v.h * 0.45, mp = prog(T, 0.1, 0.7, ease.back);
      // the object being measured
      const op = prog(T, 0.3, 0.7, ease.back); ctx.save(); ctx.globalAlpha *= clamp(op * 1.6); E.part(ctx, obj, ocx, ocy, os, { dark: k.dark, value: 4700, glow: obj === "led" && T > tm.read ? 0.6 : 0, color: "#ff3b3b" }); ctx.restore();
      // meter body
      ctx.save(); ctx.globalAlpha *= clamp(mp * 1.6); ctx.translate(mcx, mcy); const sc = 0.85 + 0.15 * Math.min(1.08, mp); ctx.scale(s * sc, s * sc);
      NS.panel(ctx, -46, -95, 92, 190, 14, { fill: "#f0b400", stroke: "#a87600", lw: 2.5, shadow: { c: "rgba(0,0,0,.35)", b: 26, y: 10 } }); NS.panel(ctx, -40, -89, 80, 178, 10, { fill: "#f9c62d" });
      NS.panel(ctx, -35, -82, 70, 36, 4, { fill: "#bccba6", stroke: "#52584a", lw: 1.6 }); const dec = ((d.reading || md.def).split(".")[1] || "").length, val = parseFloat(d.reading || md.def) || 0, q = clamp((T - tm.read) / 1.0), jitter = T > tm.read && q < 1 ? (Math.sin(T * 40) * (1 - q)) * val * 0.04 : 0, shown = (T < tm.read ? 0 : val * ease.out(q) + jitter).toFixed(dec), fs = Math.min(24, 58 / Math.max(3, shown.length * 0.64));
      ctx.font = `700 ${fs}px ${MONO}`; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(60,75,50,.16)"; ctx.fillText(shown.replace(/\d/g, "8"), 30, -62); ctx.fillStyle = "#1d2515"; ctx.fillText(shown, 30, -62); ctx.font = `700 8px ${MONO}`; ctx.textAlign = "right"; ctx.fillText(md.unit, 31, -50); ctx.textAlign = "left"; ctx.fillText(d.mode === "acv" ? "AC" : d.mode === "dcv" || d.mode === "dca" ? "DC" : "", -31, -76);
      if (d.mode === "cont" && T > tm.read + 0.9) { const bq = Math.sin((T - tm.read) * 9) > 0 ? 1 : 0.35; ctx.globalAlpha *= bq; ctx.strokeStyle = "#1d2515"; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-18, -64, 5 + i * 5, -0.8, 0.8); ctx.stroke(); } ctx.globalAlpha /= bq; }
      // dial
      const ang = (i) => ((-135 + i * 45) * Math.PI) / 180, cur = lerp(ang(0), ang(md.dial), ease.io(clamp((T - tm.dial) / 1.0))); NS.circle(ctx, 0, 24, 25, "#2a2d36", "#111", 2); NS.circle(ctx, 0, 24, 19, "#3b3f4b"); ctx.save(); ctx.translate(0, 24); ctx.rotate(cur); NS.panel(ctx, -3, -24, 6, 22, 2, { fill: "#ffffff" }); ctx.restore();
      DIAL.forEach((lbl, i) => { const a = ang(i), on = i === md.dial && T > tm.dial + 0.9; NS.text(ctx, lbl, Math.sin(a) * 37, 24 - Math.cos(a) * 37 + 2.2, 6.2, { color: on ? "#a30000" : "#4a3600", w: 800, fam: k.F.body, rtl: false }); });
      [[-24, "10A", "#d62828"], [0, "COM", "#1e2230"], [24, "VΩ", "#d62828"]].forEach(([x, lb, c]) => { NS.circle(ctx, x, 78, 7.5, "#262932", c, 2.4); NS.circle(ctx, x, 78, 3, "#0a0b0e"); NS.text(ctx, lb, x, 91, 5.6, { color: "#4a3600", w: 800, fam: k.F.body, rtl: false }); }); ctx.restore();
      // probe leads (drawn over the body, starting at the COM / VΩ sockets)
      const lp = prog(T, tm.leads, 0.8, ease.out), sock = [[24, 78], [0, 78]], tips = (PROBE[obj] || PROBE.wire).map(([px, py]) => [ocx + (px * os) / 100, ocy + (py * os) / 100]), cols = ["#d62828", "#1e2230"];
      if (lp > 0) tips.forEach(([tx, ty], i) => { const sx = mcx + sock[i][0] * s, sy = mcy + sock[i][1] * s, ex = sx + (tx - sx) * lp, ey = sy + (ty - sy) * lp; ctx.save(); ctx.strokeStyle = cols[i]; ctx.lineWidth = Math.max(3 * u, 3.4 * s); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx, mcy + 118 * s, Math.max(ex - 30 * s, mcx + (60 + i * 14) * s), ey + 80 * s, ex, ey); ctx.stroke(); NS.circle(ctx, ex, ey, Math.max(4 * u, 4 * s), "#d9dde6", cols[i], 2 * u); ctx.restore(); });
      // text
      const name = d.title || L3(S, md.n), specs = []; if (d.range) specs.push({ k: L3(S, ["برد", "بەرد", "Range"]), v: d.range }); specs.push({ k: L3(S, ["نمایش", "پیشاندان", "Reading"]), v: `${d.reading || md.def} ${md.unit}`.trim() });
      U.block(ctx, S, T, R.txt, { name, what: d.what, points: pts(d.points), specs, formula: "", tm: { tt: 1.0, tw: 1.4, p0: tm.p0, ps: 1.2, s0: 3.4, tf: 99 }, wide: R.wide });
    },
  });

  // ============================================================================ pinouts
  const KIND = { pwr: [["تغذیه", "دابینکردن", "Power"], "#d62828"], gnd: [["زمین", "زەوی", "Ground"], "#2b2f3a"], in: [["ورودی", "تێکەڵ", "Input"], "#2d6ad6"], out: [["خروجی", "دەرچوو", "Output"], "#1f9e5b"], ctl: [["کنترل", "کۆنترۆڵ", "Control"], "#e08a00"], nc: [["بدون اتصال", "بێ بەستن", "Not connected"], "#8a93a3"] };
  const CHIPS = {
    ne555: { name: "NE555", pkg: "dip", pins: [["GND", "gnd"], ["TRIG", "in"], ["OUT", "out"], ["RESET", "ctl"], ["CTRL", "ctl"], ["THR", "in"], ["DIS", "out"], ["VCC", "pwr"]], what: ["تایمر ۵۵۵", "تایمەری ٥٥٥", "555 timer"] },
    lm741: { name: "LM741", pkg: "dip", pins: [["OFFSET", "ctl"], ["IN−", "in"], ["IN+", "in"], ["V−", "pwr"], ["OFFSET", "ctl"], ["OUT", "out"], ["V+", "pwr"], ["NC", "nc"]], what: ["آپ‌امپ ۷۴۱", "ئۆپ‌ئەمپی ٧٤١", "741 op-amp"] },
    lm358: { name: "LM358", pkg: "dip", pins: [["OUT1", "out"], ["IN1−", "in"], ["IN1+", "in"], ["GND", "gnd"], ["IN2+", "in"], ["IN2−", "in"], ["OUT2", "out"], ["VCC", "pwr"]], what: ["آپ‌امپ دوتایی", "ئۆپ‌ئەمپی دووانە", "Dual op-amp"] },
    hc00: { name: "74HC00", pkg: "dip", pins: [["1A", "in"], ["1B", "in"], ["1Y", "out"], ["2A", "in"], ["2B", "in"], ["2Y", "out"], ["GND", "gnd"], ["3Y", "out"], ["3A", "in"], ["3B", "in"], ["4Y", "out"], ["4A", "in"], ["4B", "in"], ["VCC", "pwr"]], what: ["چهار گیت NAND", "چوار دەروازەی NAND", "Quad NAND gates"] },
    hc04: { name: "74HC04", pkg: "dip", pins: [["1A", "in"], ["1Y", "out"], ["2A", "in"], ["2Y", "out"], ["3A", "in"], ["3Y", "out"], ["GND", "gnd"], ["4Y", "out"], ["4A", "in"], ["5Y", "out"], ["5A", "in"], ["6Y", "out"], ["6A", "in"], ["VCC", "pwr"]], what: ["شش گیت NOT", "شەش دەروازەی NOT", "Hex inverters"] },
    l293d: { name: "L293D", pkg: "dip", pins: [["EN1,2", "ctl"], ["IN1", "in"], ["OUT1", "out"], ["GND", "gnd"], ["GND", "gnd"], ["OUT2", "out"], ["IN2", "in"], ["VS", "pwr"], ["EN3,4", "ctl"], ["IN3", "in"], ["OUT3", "out"], ["GND", "gnd"], ["GND", "gnd"], ["OUT4", "out"], ["IN4", "in"], ["VCC", "pwr"]], what: ["درایور موتور", "درایڤەری مۆتۆر", "Motor driver"] },
    cd4017: { name: "CD4017", pkg: "dip", pins: [["Q5", "out"], ["Q1", "out"], ["Q0", "out"], ["Q2", "out"], ["Q6", "out"], ["Q7", "out"], ["Q3", "out"], ["VSS", "gnd"], ["Q8", "out"], ["Q4", "out"], ["Q9", "out"], ["CO", "out"], ["INH", "ctl"], ["CLK", "in"], ["RST", "ctl"], ["VDD", "pwr"]], what: ["شمارنده‌ی دهدهی", "ژمێرەری دە‌دەیی", "Decade counter"] },
    bc547: { name: "BC547", pkg: "to92", pins: [["C", "out"], ["B", "in"], ["E", "gnd"]], what: ["ترانزیستور NPN (نمای روبه‌رو)", "ترانزیستۆری NPN (ڕووی پێشەوە)", "NPN transistor (front view)"] },
    l7805: { name: "L7805", pkg: "to220", pins: [["IN", "in"], ["GND", "gnd"], ["OUT", "out"]], what: ["رگولاتور ۵ ولت (نمای روبه‌رو)", "ڕێکخەری ٥ ڤۆڵت (ڕووی پێشەوە)", "5 V regulator (front view)"] },
  };
  const pT = (d) => { const n = (CHIPS[d.chip] || CHIPS.ne555).pins.length; return { p0: 0.9, step: Math.min(0.28, 2.8 / n), t1: 0.9 + n * Math.min(0.28, 2.8 / n) + 0.4, end: Math.max(6, 0.9 + n * Math.min(0.28, 2.8 / n) + 0.4 + pts(d.points).length * 1.2 + 2.4) }; };
  NS.regScene("pinout", {
    icon: "🔢", grp: "elec", n: N("پایه‌های آی‌سی و ترانزیستور (پین‌اوت)", "قاچەکانی ئای‌سی و ترانزیستۆر (پین‌ئاوت)", "Pinout (IC, transistor, regulator)"),
    def: () => ({ title: "", chip: "ne555", focus: "", what: "", points: [""] }),
    fields: [F("title", "text", "عنوان (خالی = نام قطعه)", "ناونیشان", "Title (empty = chip name)"), F("chip", "sel", "قطعه", "پارچە", "Part", { opts: OPT(Object.keys(CHIPS).map((k) => [k, CHIPS[k].name, CHIPS[k].name, CHIPS[k].name])) }),
      F("focus", "text", "پایه‌های مهم (مثلاً 2,6)", "قاچە گرنگەکان", "Pins to highlight (e.g. 2,6)"), F("what", "area", "توضیح کوتاه", "ڕوونکردنەوە", "Short description", { rows: 2 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" })],
    dur: (d) => pT(d).end, label: (d) => NS.stripMarkup(d.title || (CHIPS[d.chip] || CHIPS.ne555).name),
    cues: (d) => { const t = pT(d), n = (CHIPS[d.chip] || CHIPS.ne555).pins.length, c = [{ t: 0.2, k: "pop" }]; for (let i = 0; i < Math.min(n, 12); i++) c.push({ t: t.p0 + i * t.step * (n / Math.min(n, 12)), k: "click" }); c.push({ t: t.t1, k: "sparkle" }); pts(d.points).forEach((_, i) => c.push({ t: t.t1 + 0.6 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = pT(d), ch = CHIPS[d.chip] || CHIPS.ne555, R = U.split(E_, M, M * 0.5, { vw: 0.5, vt: 0.5, vs: 0.52 }), v = R.vis, n = ch.pins.length, focus = String(d.focus || "").split(/[\s,;]+/).map(Number).filter(Boolean);
      kit.card(ctx, S, v.x, v.y, v.w, v.h, { r: k.radius * u * 0.8 }); const pop = prog(T, 0.15, 0.7, ease.back), pulse = 0.5 + 0.5 * Math.sin(T * 5); ctx.save(); ctx.globalAlpha *= clamp(pop * 1.6);
      const chipLabel = (lx, ly, txt, kind, al, size, on) => { const c = KIND[kind][1]; ctx.font = `800 ${size}px ${NS.stack("inter")}`; const w = ctx.measureText(txt).width + size * 0.9, h = size * 1.55, x = al === "right" ? lx - w : al === "center" ? lx - w / 2 : lx; NS.panel(ctx, x, ly - h / 2, w, h, h / 2, { fill: c, stroke: on ? k.accent : undefined, lw: on ? 3 * u : 0 }); NS.text(ctx, txt, x + w / 2, ly + size * 0.34, size, { color: "#fff", w: 800, fam: k.F.body, rtl: false }); };
      if (ch.pkg === "dip") {
        const per = n / 2, pad = 16 * u, legendH = 44 * u, ah = v.h - pad * 2 - legendH, pitch = Math.min(112 * u, ah / per), bh = pitch * per, bw = Math.min(v.w * 0.26, bh * 0.62), cx = v.x + v.w / 2, cy = v.y + pad + ah / 2, top = cy - bh / 2, lsz = Math.min(pitch * 0.5, 36 * u), pl = 0;
        NS.panel(ctx, cx - bw / 2, top, bw, bh, 8 * u, { fill: k.dark ? "#16181d" : "#23262d", stroke: k.dark ? "rgba(255,255,255,.3)" : "#0b0c0f", lw: 2 * u }); ctx.beginPath(); ctx.arc(cx, top, bw * 0.14, 0, Math.PI); ctx.fillStyle = k.dark ? "#05060a" : "#0e1014"; ctx.fill(); NS.circle(ctx, cx - bw / 2 + bw * 0.16, top + pitch * 0.5, Math.max(3 * u, bw * 0.04), "#454a57");
        NS.text(ctx, ch.name, cx, cy + Math.min(bw * 0.2, 28 * u) * 0.32, Math.min(bw * 0.2, 30 * u), { color: "#dfe3ea", w: 800, fam: k.F.display, rtl: false, rot: -Math.PI / 2 });
        ch.pins.forEach(([ab, kind], i) => { const pn = i + 1, left = i < per, y = left ? top + pitch * (i + 0.5) : top + pitch * (per - (i - per) - 0.5), p = prog(T, tm.p0 + i * tm.step, 0.4, ease.back); if (p <= 0) return; const on = focus.includes(pn), x0 = left ? cx - bw / 2 : cx + bw / 2; ctx.save(); ctx.globalAlpha *= clamp(p * 1.8); NS.panel(ctx, left ? x0 - pitch * 0.62 : x0, y - pitch * 0.17, pitch * 0.62, pitch * 0.34, 3 * u, { fill: "#c9ced8", stroke: "#8892a3", lw: 1.2 * u }); NS.text(ctx, String(pn), left ? x0 + pitch * 0.32 : x0 - pitch * 0.32, y + Math.min(pitch * 0.12, 9 * u), Math.min(pitch * 0.34, 19 * u), { color: "#9aa3b5", w: 700, fam: k.F.body, rtl: false }); chipLabel(left ? x0 - pitch * 0.74 : x0 + pitch * 0.74, y, ab, kind, left ? "right" : "left", lsz, on && pulse > 0.2); if (on) { ctx.strokeStyle = rgba(k.accent, 0.6 + 0.4 * pulse); ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(left ? x0 - pitch * 0.31 : x0 + pitch * 0.31, y, pitch * 0.34, 0, 7); ctx.stroke(); } ctx.restore(); });
      } else {
        const to = ch.pkg === "to92" ? "bjt" : "to220", topU = to === "bjt" ? 0.28 : 0.48, tot = topU + 0.5 + 0.42, avail = v.h - 72 * u, sz = Math.min(v.w * 0.55, avail / tot), cx = v.x + v.w / 2, cy = v.y + 10 * u + Math.max(0, (avail - tot * sz) / 2) + topU * sz, xs = to === "bjt" ? [-12, 0, 12] : [-14, 0, 14], lab = Math.min(sz * 0.1, 30 * u);
        E.part(ctx, to, cx, cy, sz, { dark: k.dark, name: ch.name });
        ch.pins.forEach(([ab, kind], i) => { const p = prog(T, tm.p0 + i * tm.step * 1.6, 0.5, ease.back); if (p <= 0) return; const px = cx + (xs[i] * sz) / 100, py = cy + 0.5 * sz, on = focus.includes(i + 1); ctx.save(); ctx.globalAlpha *= clamp(p * 1.8); ctx.strokeStyle = KIND[kind][1]; ctx.lineWidth = 2.4 * u; ctx.setLineDash([6 * u, 5 * u]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + 0.12 * sz); ctx.stroke(); ctx.setLineDash([]); chipLabel(px, py + 0.22 * sz, ab, kind, "center", lab, on); NS.text(ctx, String(i + 1), px, py + 0.37 * sz, Math.min(sz * 0.085, 24 * u), { color: k.muted || rgba(k.ink, 0.65), w: 700, fam: k.F.body, rtl: false }); ctx.restore(); });
      }
      // legend of the pin types that appear
      const kinds = [...new Set(ch.pins.map((p) => p[1]))], lp = prog(T, tm.t1, 0.6), lsize = Math.min(28 * u, v.h * 0.05); if (lp > 0) { ctx.save(); ctx.globalAlpha *= lp; ctx.font = `700 ${lsize}px ${NS.stack("inter")}`; const items = kinds.map((kd) => [KIND[kd][1], L3(S, KIND[kd][0])]), ws = items.map((it) => ctx.measureText(it[1]).width + lsize * 1.9), tot = ws.reduce((a, b) => a + b, 0), scl = Math.min(1, (v.w - 24 * u) / tot); let x = v.x + (v.w - tot * scl) / 2; const y = v.y + v.h - 22 * u; items.forEach(([c, lb], i) => { NS.circle(ctx, x + lsize * 0.5 * scl, y, lsize * 0.42 * scl, c); NS.text(ctx, lb, x + lsize * 1.15 * scl + (ws[i] - lsize * 1.9) * scl / 2, y + lsize * 0.34 * scl, lsize * scl, { color: k.ink, w: 700, fam: k.F.body }); x += ws[i] * scl; }); ctx.restore(); }
      ctx.restore();
      U.block(ctx, S, T, R.txt, { name: d.title || ch.name, what: d.what || L3(S, ch.what), points: pts(d.points), specs: [{ k: L3(S, ["پایه‌ها", "قاچەکان", "Pins"]), v: String(n) }, { k: L3(S, ["بسته‌بندی", "پاکێج", "Package"]), v: ch.pkg === "dip" ? "DIP-" + n : ch.pkg === "to92" ? "TO-92" : "TO-220" }], formula: "", tm: { tt: 1.0, tw: 1.5, p0: tm.t1 + 0.6, ps: 1.2, s0: 2.2, tf: 99 }, wide: R.wide });
    },
  });

  // ============================================================================ breadboard
  const COLS = 24, ROWY = { "t+": 0.5, "t-": 1.5, a: 3.3, b: 4.3, c: 5.3, d: 6.3, e: 7.3, f: 9.5, g: 10.5, h: 11.5, i: 12.5, j: 13.5, "b-": 15.3, "b+": 16.3 }, BH = 16.8;
  const bT = (d) => (d.mode === "led" ? { a: 1.2, b: 2.2, c: 3.2, e: 4.2, flow: 5.3, p0: 6.4, end: 6.4 + pts(d.points).length * 1.2 + 2.4 } : { a: 1.4, b: 2.5, c: 3.7, e: 4.9, flow: 6.0, p0: 7.0, end: 7.0 + pts(d.points).length * 1.2 + 2.4 });
  NS.regScene("breadboard", {
    icon: "🧪", grp: "elec", n: N("بردبورد (ساختار و ساخت مدار)", "بۆردبۆرد (پێکهاتە و دروستکردن)", "Breadboard (anatomy & building)"),
    def: () => ({ title: "", mode: "anatomy", what: "", points: [""] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("mode", "sel", "حالت", "دۆخ", "Mode", { opts: OPT([["anatomy", "ساختار داخلی (کدام سوراخ‌ها وصل‌اند)", "پێکهاتە (کام کونەکان بەستراون)", "Anatomy (which holes connect)"], ["led", "ساخت مدار LED روی بردبورد", "دروستکردنی سووڕی LED", "Build an LED circuit"]]) }),
      F("what", "area", "توضیح کوتاه", "ڕوونکردنەوە", "Short description", { rows: 2 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Notes", { max: 4, add: () => "", of: "str" })],
    dur: (d) => bT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = bT(d), c = [{ t: 0.2, k: "pop" }]; if (d.mode === "led") c.push({ t: t.a, k: "click" }, { t: t.b, k: "click" }, { t: t.c, k: "click" }, { t: t.e, k: "click" }, { t: t.flow, k: "riser" }, { t: t.flow + 0.5, k: "sparkle" }); else c.push({ t: t.a, k: "swipe" }, { t: t.b, k: "swipe" }, { t: t.c, k: "click" }, { t: t.e, k: "click" }, { t: t.flow, k: "ding" }); pts(d.points).forEach((_, i) => c.push({ t: t.p0 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = bT(d), led = d.mode === "led", top = d.title ? kit.heading(ctx, S, T, d.title, { center: E_.tall || E_.sq }) : M * 0.5, R = U.split(E_, M, top, { vw: 0.6, vt: 0.42, vs: 0.46 }), v = R.vis;
      const bw = COLS + 1.6, p = Math.min((v.w - 16 * u) / bw, (v.h - 16 * u) / BH), ox = v.x + (v.w - bw * p) / 2, oy = v.y + (v.h - BH * p) / 2, X = (c) => ox + (0.8 + c - 0.5) * p, Y = (r) => oy + ROWY[r] * p, hole = (c, r) => [X(c), Y(r)], bp = prog(T, 0.1, 0.7, ease.back);
      ctx.save(); ctx.globalAlpha *= clamp(bp * 1.6); NS.panel(ctx, ox, oy - p * 0.3, bw * p, (BH + 0.6) * p, p * 0.5, { fill: k.dark ? "#e9e5d9" : "#f4f1e6", stroke: "#b9b39f", lw: 2 * u, shadow: { c: "rgba(0,0,0,.3)", b: 24 * u, y: 8 * u } });
      // centre channel + rail stripes
      NS.panel(ctx, ox + p * 0.4, oy + 8.15 * p, (bw - 0.8) * p, p * 0.9, p * 0.1, { fill: "#d6d0bd" }); [["t+", "#d33"], ["t-", "#26a"], ["b-", "#26a"], ["b+", "#d33"]].forEach(([r, c], i) => { ctx.fillStyle = rgba(c, 0.8); ctx.fillRect(ox + p * 0.7, Y(r) - (i < 2 ? -0.62 : -0.62) * p * (i % 2 ? 1 : -1) * 0 + (r === "t+" ? -0.62 * p : r === "t-" ? 0.62 * p : r === "b-" ? -0.62 * p : 0.62 * p) - p * 0.03, (bw - 1.4) * p, Math.max(1.6, p * 0.06)); });
      const dots = (rows, cols) => rows.forEach((r) => cols.forEach((c) => { const [x, y] = hole(c, r); ctx.fillStyle = "#2b2b2b"; ctx.fillRect(x - p * 0.13, y - p * 0.13, p * 0.26, p * 0.26); }));
      const rc = []; for (let c = 1; c <= COLS; c++) if (c % 6 !== 0) rc.push(c); dots(["t+", "t-", "b-", "b+"], rc); const mc = []; for (let c = 1; c <= COLS; c++) mc.push(c); dots(["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], mc);
      for (let c = 5; c <= COLS; c += 5) { NS.text(ctx, String(c), X(c), Y("a") - p * 0.62, p * 0.42, { color: "#8d8672", w: 700, fam: k.F.body, rtl: false }); } ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].forEach((r) => NS.text(ctx, r, ox + p * 0.45, Y(r) + p * 0.14, p * 0.42, { color: "#8d8672", w: 700, fam: k.F.body, rtl: false })); [["t+", "+", "#d33"], ["t-", "−", "#26a"], ["b-", "−", "#26a"], ["b+", "+", "#d33"]].forEach(([r, s, c]) => NS.text(ctx, s, ox + p * 0.45, Y(r) + p * 0.16, p * 0.55, { color: c, w: 800, fam: k.F.body, rtl: false }));
      const glowLine = (x1, y1, x2, y2, col, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = rgba(col, 0.35); ctx.lineWidth = p * 0.55; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = p * 0.16; ctx.stroke(); ctx.restore(); };
      const wire = (a, b, col, t0) => { const q = prog(T, t0, 0.6, ease.out); if (q <= 0) return; const [x1, y1] = a, [x2, y2] = b, ex = x1 + (x2 - x1) * q, ey = y1 + (y2 - y1) * q; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = p * 0.3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + ex) / 2, Math.min(y1, ey) - p * 1.6 * q, ex, ey); ctx.stroke(); NS.circle(ctx, x1, y1, p * 0.2, "#2b2b2b"); if (q >= 1) NS.circle(ctx, x2, y2, p * 0.2, "#2b2b2b"); ctx.restore(); };
      if (!led) {
        const g = (t0, dur) => prog(T, t0, dur || 0.8);
        // power rails are connected along their whole length
        glowLine(X(1), Y("t+"), lerp(X(1), X(COLS), g(tm.a)), Y("t+"), "#ff4d4d", 1); glowLine(X(1), Y("t-"), lerp(X(1), X(COLS), g(tm.a + 0.3)), Y("t-"), "#4d8dff", 1);
        glowLine(X(1), Y("b-"), lerp(X(1), X(COLS), g(tm.b)), Y("b-"), "#4d8dff", 1); glowLine(X(1), Y("b+"), lerp(X(1), X(COLS), g(tm.b + 0.3)), Y("b+"), "#ff4d4d", 1);
        // five holes of one column are connected
        const cg = g(tm.c, 0.6); if (cg > 0) { glowLine(X(12), Y("a"), X(12), lerp(Y("a"), Y("e"), cg), k.accent, 1); NS.text(ctx, "5", X(12) + p * 0.9, (Y("a") + Y("e")) / 2 + p * 0.3, p * 0.8, { color: k.accent, w: 800, fam: k.F.display, rtl: false, a: cg }); }
        const cg2 = g(tm.e, 0.6); if (cg2 > 0) { glowLine(X(12), Y("f"), X(12), lerp(Y("f"), Y("j"), cg2), "#e08a00", 1); NS.text(ctx, "5", X(12) + p * 0.9, (Y("f") + Y("j")) / 2 + p * 0.3, p * 0.8, { color: "#e08a00", w: 800, fam: k.F.display, rtl: false, a: cg2 }); }
        // a DIP chip straddles the channel: the two sides are NOT connected
        const dp = prog(T, tm.flow, 0.7, ease.back); if (dp > 0) { ctx.save(); ctx.globalAlpha *= clamp(dp * 1.6); const x0 = X(17), x1 = X(20), y0 = Y("e") - p * 0.2, y1 = Y("f") + p * 0.2; for (let i = 0; i < 4; i++) { ctx.fillStyle = "#b9c0cc"; ctx.fillRect(X(17 + i) - p * 0.12, y0, p * 0.24, p * 0.55); ctx.fillRect(X(17 + i) - p * 0.12, y1 - p * 0.35, p * 0.24, p * 0.55); } NS.panel(ctx, x0 - p * 0.45, Y("e") + p * 0.35, x1 - x0 + p * 0.9, Y("f") - Y("e") - p * 0.7, p * 0.15, { fill: "#23262d", stroke: "#0b0c0f", lw: 1.5 * u }); NS.text(ctx, "NE555", (x0 + x1) / 2, (Y("e") + Y("f")) / 2 + p * 0.2, p * 0.55, { color: "#dfe3ea", w: 800, fam: k.F.display, rtl: false }); ctx.restore(); }
      } else {
        const plus = hole(6, "t+"), minus = hole(18, "t-"), a1 = hole(8, "b"), r1 = hole(8, "d"), r2 = hole(14, "d"), la = hole(14, "b"), lk = hole(15, "b"), k1 = hole(15, "a");
        wire(plus, a1, "#e5484d", tm.a); const rp = prog(T, tm.b, 0.6, ease.back); if (rp > 0) { ctx.save(); ctx.globalAlpha *= clamp(rp * 1.7); const rcx = (r1[0] + r2[0]) / 2, rcy = r1[1]; E.part(ctx, "resistor", rcx, rcy, r2[0] - r1[0], { dark: false, value: 330 }); ctx.restore(); }
        const lp2 = prog(T, tm.c, 0.6, ease.back), glow = T > tm.flow + 0.3 ? clamp((T - tm.flow - 0.3) / 0.5) * (0.85 + 0.15 * Math.sin(T * 7)) : 0;
        if (lp2 > 0) { ctx.save(); ctx.globalAlpha *= clamp(lp2 * 1.7); const lcx = (la[0] + lk[0]) / 2, lcy = la[1] + p * 0.1, rr = p * 1.15 * (0.8 + 0.2 * Math.min(1.1, lp2));   // top view of a 5 mm LED: round dome, flat rim on the cathode side
          if (glow > 0) { const g = ctx.createRadialGradient(lcx, lcy, 0, lcx, lcy, rr * 3.6); g.addColorStop(0, "rgba(255,70,70,.8)"); g.addColorStop(1, "rgba(255,70,70,0)"); ctx.globalAlpha *= glow; ctx.fillStyle = g; ctx.fillRect(lcx - rr * 3.6, lcy - rr * 3.6, rr * 7.2, rr * 7.2); ctx.globalAlpha /= Math.max(glow, 0.001); }
          NS.circle(ctx, lcx, lcy, rr * 1.12, "#c9a3a3", "#8d6a6a", 1.5 * u); NS.circle(ctx, lcx, lcy, rr, glow > 0.05 ? mix("#d62828", "#ff9a9a", glow) : "#c93a3a"); ctx.save(); ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.ellipse(lcx - rr * 0.3, lcy - rr * 0.35, rr * 0.28, rr * 0.2, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = Math.max(1.5, p * 0.07); ctx.beginPath(); ctx.moveTo(lcx + rr * 1.12, lcy - rr * 0.5); ctx.lineTo(lcx + rr * 1.12, lcy + rr * 0.5); ctx.stroke(); ctx.restore(); }
        wire(k1, minus, "#2b2f3a", tm.e);
        // current dots: + rail -> wire -> column 8 -> resistor -> column 14 -> LED -> column 15 -> wire -> - rail
        const fp = prog(T, tm.flow, 0.5); if (fp > 0) { const path = [plus, a1, r1, r2, la, lk, k1, minus], seg = path.map((q, i) => (i ? Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) : 0)), tot = seg.reduce((a, b) => a + b, 0), nD = Math.max(8, Math.round(tot / (p * 1.5))); for (let i = 0; i < nD; i++) { let s = (((i * tot) / nD + (T - tm.flow) * p * 4) % tot + tot) % tot, j = 1; while (j < seg.length - 1 && s > seg[j]) { s -= seg[j]; j++; } const A = path[j - 1], B = path[j], f = clamp(s / seg[j]); ctx.save(); ctx.globalAlpha *= fp; NS.circle(ctx, A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - (j === 1 || j === 7 ? p * 0.5 * Math.sin(f * Math.PI) : 0), p * 0.17, k.accent2 || "#ffb020"); ctx.restore(); } }
      }
      ctx.restore();
      const name = d.title ? "" : L3(S, led ? ["ساخت مدار LED", "دروستکردنی سووڕی LED", "Building an LED circuit"] : ["ساختار بردبورد", "پێکهاتەی بۆردبۆرد", "How a breadboard connects"]);
      U.block(ctx, S, T, R.txt, { name, what: d.what, points: pts(d.points), specs: [], formula: "", tm: { tt: 1.0, tw: 1.4, p0: tm.p0, ps: 1.2, s0: 99, tf: 99 }, wide: R.wide });
    },
  });
})();
