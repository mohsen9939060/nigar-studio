/* Nigar Studio — electronics kit (A): schematic symbols.
   NS.elec.sym(ctx, kind, cx, cy, w, o) draws one symbol centred at (cx, cy), `w` = length between its terminals, and returns the
   terminals as [{n, x, y}] in canvas coordinates, so wires can be attached exactly.
   o: { c: stroke colour, lw: line width, rot: 0|90|180|270 (degrees, clockwise), flip: mirror vertically, std: "ansi" | "iec" (resistor/capacitor style),
        on: 0..1 (switch / pushbutton / relay closed amount), glow: 0..1 (LED / lamp brightness), gc: glow colour, fill: body fill, label, lpos: "up" | "down" | "right" | "left", size: label size } */
(function () {
  "use strict";
  const NS = window.NS, E = (NS.elec = NS.elec || {}), PI = Math.PI;
  /** kinds: key -> [fa, ku, en] names (also used by the component scene and the library) */
  E.KINDS = {
    resistor: ["مقاومت", "بەرگر", "Resistor"], pot: ["پتانسیومتر", "پۆتێنشیۆمەتەر", "Potentiometer"], ldr: ["مقاومت نوری (LDR)", "بەرگری ڕووناکی (LDR)", "Photoresistor (LDR)"], ntc: ["ترمیستور", "تێرمیستۆر", "Thermistor"],
    capacitor: ["خازن", "کۆکەرەوە", "Capacitor"], ecap: ["خازن الکترولیتی", "کۆکەرەوەی ئەلکترۆلیتی", "Electrolytic capacitor"], inductor: ["سلف (القاگر)", "سیم‌پێچ (ئینداکتەر)", "Inductor"], transformer: ["ترانسفورماتور", "گۆڕەر (ترانسفۆرمەر)", "Transformer"],
    diode: ["دیود", "دایۆد", "Diode"], led: ["دیود نورانی (LED)", "دایۆدی ڕووناک (LED)", "LED"], zener: ["دیود زنر", "دایۆدی زێنەر", "Zener diode"], schottky: ["دیود شاتکی", "دایۆدی شۆتکی", "Schottky diode"], photodiode: ["فتودیود", "فۆتۆدایۆد", "Photodiode"],
    npn: ["ترانزیستور NPN", "ترانزیستۆری NPN", "NPN transistor"], pnp: ["ترانزیستور PNP", "ترانزیستۆری PNP", "PNP transistor"], nmos: ["ماسفت کانال N", "ماسفێتی کەناڵی N", "N-channel MOSFET"], pmos: ["ماسفت کانال P", "ماسفێتی کەناڵی P", "P-channel MOSFET"], scr: ["تریستور (SCR)", "تایریستۆر (SCR)", "Thyristor (SCR)"],
    cell: ["پیل", "پیل", "Cell"], battery: ["باتری", "بەتەری", "Battery"], dcsource: ["منبع ولتاژ DC", "سەرچاوەی ڤۆڵتی DC", "DC voltage source"], acsource: ["منبع ولتاژ AC", "سەرچاوەی ڤۆڵتی AC", "AC voltage source"], isource: ["منبع جریان", "سەرچاوەی کارەنت", "Current source"],
    ground: ["زمین", "زەوی", "Ground"], vcc: ["تغذیه (Vcc)", "دابینکردن (Vcc)", "Supply (Vcc)"],
    switch: ["کلید", "کلیل", "Switch"], spdt: ["کلید دوحالته", "کلیلی دوو دۆخی", "SPDT switch"], button: ["شاسی (کلید فشاری)", "دوگمە (کلیلی پەستانی)", "Pushbutton"], relay: ["رله", "ڕێلە", "Relay"], fuse: ["فیوز", "فیوز", "Fuse"],
    lamp: ["لامپ", "گلۆپ", "Lamp"], motor: ["موتور", "مۆتۆر", "Motor"], speaker: ["بلندگو", "بەرزکەرەوە", "Speaker"], buzzer: ["بازر", "بەزەر", "Buzzer"], mic: ["میکروفون", "مایکرۆفۆن", "Microphone"], crystal: ["کریستال", "کریستاڵ", "Crystal"],
    voltmeter: ["ولت‌متر", "ڤۆڵتمەتەر", "Voltmeter"], ammeter: ["آمپرمتر", "ئەمپێرمەتەر", "Ammeter"], opamp: ["آپ‌امپ", "ئۆپ‌ئەمپ", "Op-amp"],
    and: ["گیت AND", "دەروازەی AND", "AND gate"], or: ["گیت OR", "دەروازەی OR", "OR gate"], not: ["گیت NOT", "دەروازەی NOT", "NOT gate"], nand: ["گیت NAND", "دەروازەی NAND", "NAND gate"], nor: ["گیت NOR", "دەروازەی NOR", "NOR gate"], xor: ["گیت XOR", "دەروازەی XOR", "XOR gate"], xnor: ["گیت XNOR", "دەروازەی XNOR", "XNOR gate"], buf: ["بافر", "بافەر", "Buffer"],
    ic: ["مدار مجتمع (IC)", "سووڕی تێکەڵ (IC)", "Integrated circuit"], junction: ["اتصال سیم‌ها", "بەستنەوەی دەمەکان", "Junction"],
  };
  const TWO = new Set(["resistor", "ldr", "ntc", "capacitor", "ecap", "inductor", "diode", "led", "zener", "schottky", "photodiode", "cell", "battery", "dcsource", "acsource", "isource", "switch", "button", "fuse", "lamp", "motor", "speaker", "buzzer", "mic", "crystal", "voltmeter", "ammeter"]);
  E.isTwoTerminal = (k) => TWO.has(k);
  const txt = (ctx, s, x, y, size, c, w = 600) => { ctx.save(); ctx.fillStyle = c; ctx.font = `${w} ${size}px ${NS.stack ? NS.stack("inter") : "sans-serif"}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); ctx.restore(); };

  /** body drawers in a local frame: x runs terminal-to-terminal (-a..a), y downwards. Each returns its terminals. */
  function body(ctx, kind, a, o, P) {
    const b = a * 0.5, h = b * 0.42, L = (x1, y1, x2, y2) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }, S = () => ctx.stroke(), B = () => ctx.beginPath(), lw = ctx.lineWidth;
    const T2 = [{ n: "1", x: -a, y: 0 }, { n: "2", x: a, y: 0 }], leads = (l = b, r = b) => { B(); L(-a, 0, -l, 0); L(r, 0, a, 0); S(); };
    const arrow = (x1, y1, x2, y2, s = a * 0.16) => { const t = Math.atan2(y2 - y1, x2 - x1); B(); L(x1, y1, x2, y2); S(); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - s * Math.cos(t - 0.45), y2 - s * Math.sin(t - 0.45)); ctx.lineTo(x2 - s * Math.cos(t + 0.45), y2 - s * Math.sin(t + 0.45)); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); };
    const circle = (r, fill) => { B(); ctx.arc(0, 0, r, 0, PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } S(); };
    const glow = (r) => { if (o.glow > 0.01) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.4); const c = o.gc || "#ffd23f"; g.addColorStop(0, c); g.addColorStop(1, "rgba(255,210,63,0)"); ctx.save(); ctx.globalAlpha = Math.min(1, o.glow) * 0.85; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, PI * 2); ctx.fill(); ctx.restore(); } };
    switch (kind) {
      case "resistor": {
        leads(); B();
        if (o.std === "iec") { ctx.rect(-b, -h * 0.8, b * 2, h * 1.6); } else { ctx.moveTo(-b, 0); for (let i = 0; i < 6; i++) ctx.lineTo(-b + (2 * b * (i + 0.5)) / 6, i % 2 ? h : -h); ctx.lineTo(b, 0); } S(); return T2;
      }
      case "pot": {
        leads(); B(); if (o.std === "iec") ctx.rect(-b, -h * 0.8, b * 2, h * 1.6); else { ctx.moveTo(-b, 0); for (let i = 0; i < 6; i++) ctx.lineTo(-b + (2 * b * (i + 0.5)) / 6, i % 2 ? h : -h); ctx.lineTo(b, 0); } S();
        const wy = -a * 0.95, wx = o.wiper === undefined ? 0 : (o.wiper - 0.5) * b * 1.4; arrow(wx, wy, wx, -h * 1.1); return [{ n: "A", x: -a, y: 0 }, { n: "B", x: a, y: 0 }, { n: "W", x: wx, y: wy }];
      }
      case "ldr": case "ntc": {
        leads(); B(); ctx.rect(-b, -h * 0.8, b * 2, h * 1.6); S();
        if (kind === "ldr") { circle(b * 1.28); arrow(-b * 1.5, -b * 1.6, -b * 0.55, -b * 0.7, a * 0.14); arrow(-b * 0.7, -b * 1.75, b * 0.25, -b * 0.85, a * 0.14); }
        else { B(); L(-b * 0.7, h * 1.5, -b * 0.2, h * 1.5); L(-b * 0.2, h * 1.5, b * 0.7, -h * 1.5); S(); txt(ctx, "t°", b * 0.1, -h * 2.3, a * 0.22, ctx.strokeStyle); }
        return T2;
      }
      case "capacitor": case "ecap": {
        const g = b * 0.16, hh = b * 0.85, R = hh * 1.35, phi = Math.asin(hh / R), apex = g + R * (1 - Math.cos(phi));
        B(); L(-a, 0, -g, 0); L(kind === "ecap" ? apex : g, 0, a, 0); S(); ctx.lineWidth = lw * 1.6; B(); L(-g, -hh, -g, hh); if (kind === "capacitor") L(g, -hh, g, hh); S();
        if (kind === "ecap") { B(); ctx.arc(g - R * Math.cos(phi), 0, R, -phi, phi, false); S(); } ctx.lineWidth = lw;
        if (kind === "ecap") txt(ctx, "+", -g - a * 0.16, -hh * 1.05, a * 0.26, ctx.strokeStyle, 800); return T2;
      }
      case "inductor": {
        leads(); const r = b / 4; B(); for (let i = 0; i < 4; i++) ctx.arc(-b + r * (2 * i + 1), 0, r, PI, 0, false); S();
        if (o.core) { B(); L(-b, -r * 1.5, b, -r * 1.5); L(-b, -r * 1.9, b, -r * 1.9); S(); } return T2;
      }
      case "transformer": {
        const t = a * 0.62, r = (a * 0.62) / 4, cx = a * 0.3; B(); L(-a, -t, -cx - r * 0.0, -t); L(-a, t, -cx, t); L(a, -t, cx, -t); L(a, t, cx, t); S();
        B(); for (let i = 0; i < 4; i++) ctx.arc(-cx, -t + r * (2 * i + 1), r, -PI / 2, PI / 2, true); S(); B(); for (let i = 0; i < 4; i++) ctx.arc(cx, -t + r * (2 * i + 1), r, -PI / 2, PI / 2, false); S();
        B(); L(-a * 0.07, -t, -a * 0.07, t); L(a * 0.07, -t, a * 0.07, t); S(); return [{ n: "P1", x: -a, y: -t }, { n: "P2", x: -a, y: t }, { n: "S1", x: a, y: -t }, { n: "S2", x: a, y: t }];
      }
      case "diode": case "led": case "zener": case "schottky": case "photodiode": {
        const t = b * 0.55; if (kind === "led") glow(b); leads(-t * 1, t); B(); ctx.moveTo(-t, -t); ctx.lineTo(-t, t); ctx.lineTo(t, 0); ctx.closePath(); if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); } S(); B(); if (kind === "zener") { L(t, -t, t, t); L(t, -t, t + t * 0.4, -t - t * 0.3); L(t, t, t - t * 0.4, t + t * 0.3); } else if (kind === "schottky") { L(t, -t, t, t); L(t, -t, t - t * 0.4, -t); L(t - t * 0.4, -t, t - t * 0.4, -t * 0.7); L(t, t, t + t * 0.4, t); L(t + t * 0.4, t, t + t * 0.4, t * 0.7); } else L(t, -t, t, t); S();
        if (kind === "led") { arrow(-t * 0.1, -t * 1.15, t * 0.8, -t * 2.05, a * 0.14); arrow(t * 0.45, -t * 0.95, t * 1.35, -t * 1.85, a * 0.14); }
        if (kind === "photodiode") { arrow(t * 0.8, -t * 2.05, -t * 0.1, -t * 1.15, a * 0.14); arrow(t * 1.35, -t * 1.85, t * 0.45, -t * 0.95, a * 0.14); }
        return [{ n: "A", x: -a, y: 0 }, { n: "K", x: a, y: 0 }];
      }
      case "npn": case "pnp": {
        const r = a * 0.62, bx = -r * 0.32; circle(r); B(); L(-a, 0, bx, 0); S(); ctx.lineWidth = lw * 1.8; B(); L(bx, -r * 0.55, bx, r * 0.55); S(); ctx.lineWidth = lw;
        const cx = r * 0.42; B(); L(bx, -r * 0.26, cx, -r * 0.72); L(cx, -r * 0.72, cx, -a); L(bx, r * 0.26, cx, r * 0.72); L(cx, r * 0.72, cx, a); S();
        if (kind === "npn") arrow(bx + (cx - bx) * 0.55, r * 0.26 + (r * 0.46) * 0.55, cx, r * 0.72, a * 0.16); else arrow(cx, r * 0.72, bx + (cx - bx) * 0.3, r * 0.26 + (r * 0.46) * 0.3, a * 0.16);
        return [{ n: "B", x: -a, y: 0 }, { n: "C", x: cx, y: -a }, { n: "E", x: cx, y: a }];
      }
      case "nmos": case "pmos": {
        const r = a * 0.62, gx = -r * 0.42, cx = -r * 0.12, dx = r * 0.5; circle(r); B(); L(-a, 0, gx, 0); S(); B(); L(gx, -r * 0.55, gx, r * 0.55); S(); ctx.lineWidth = lw * 1.6; B(); L(cx, -r * 0.6, cx, -r * 0.3); L(cx, -r * 0.15, cx, r * 0.15); L(cx, r * 0.3, cx, r * 0.6); S(); ctx.lineWidth = lw;
        B(); L(cx, -r * 0.45, dx, -r * 0.45); L(dx, -r * 0.45, dx, -a); L(cx, r * 0.45, dx, r * 0.45); L(dx, r * 0.45, dx, a); L(cx, 0, dx, 0); L(dx, 0, dx, r * 0.45); S();
        if (kind === "nmos") arrow(dx, 0, cx + r * 0.02, 0, a * 0.15); else arrow(cx, 0, dx - r * 0.02, 0, a * 0.15);
        return [{ n: "G", x: -a, y: 0 }, { n: "D", x: dx, y: -a }, { n: "S", x: dx, y: a }];
      }
      case "scr": {
        const t = b * 0.55; leads(-t, t); B(); ctx.moveTo(-t, -t); ctx.lineTo(-t, t); ctx.lineTo(t, 0); ctx.closePath(); S(); B(); L(t, -t, t, t); S(); B(); L(0, t * 0.45, t * 0.4, a * 0.95); S(); return [{ n: "A", x: -a, y: 0 }, { n: "K", x: a, y: 0 }, { n: "G", x: t * 0.4, y: a * 0.95 }];
      }
      case "cell": case "battery": {
        const n = kind === "cell" ? 1 : 3, gap = b * 0.34, tot = (n - 1) * gap * 2 + gap, x0 = -tot / 2; B(); L(-a, 0, x0, 0); L(-x0, 0, a, 0); S();
        for (let i = 0; i < n; i++) { const x = x0 + i * gap * 2; ctx.lineWidth = lw; B(); L(x, -b * 0.8, x, b * 0.8); S(); ctx.lineWidth = lw * 2.4; B(); L(x + gap, -b * 0.42, x + gap, b * 0.42); S(); ctx.lineWidth = lw; }
        txt(ctx, "+", x0 - a * 0.14, -b * 0.95, a * 0.24, ctx.strokeStyle, 800); return [{ n: "+", x: -a, y: 0 }, { n: "−", x: a, y: 0 }];
      }
      case "dcsource": case "acsource": case "isource": {
        const r = b * 0.95; leads(r, r); circle(r, o.fill);
        if (kind === "dcsource") { txt(ctx, "+", -r * 0.42, 0, a * 0.36, ctx.strokeStyle, 800); txt(ctx, "−", r * 0.42, 0, a * 0.36, ctx.strokeStyle, 800); }
        else if (kind === "acsource") { B(); for (let i = 0; i <= 24; i++) { const x = -r * 0.62 + (r * 1.24 * i) / 24; ctx[i ? "lineTo" : "moveTo"](x, -Math.sin((i / 24) * PI * 2) * r * 0.32); } S(); } else arrow(-r * 0.55, 0, r * 0.55, 0, a * 0.18);
        return [{ n: "+", x: -a, y: 0 }, { n: "−", x: a, y: 0 }];
      }
      case "ground": { B(); L(0, -a, 0, 0); S(); B(); L(-b * 0.9, 0, b * 0.9, 0); L(-b * 0.58, a * 0.2, b * 0.58, a * 0.2); L(-b * 0.26, a * 0.4, b * 0.26, a * 0.4); S(); return [{ n: "g", x: 0, y: -a }]; }
      case "vcc": { B(); L(0, a, 0, 0); S(); B(); L(-b * 0.7, 0, b * 0.7, 0); S(); return [{ n: "v", x: 0, y: a }]; }
      case "switch": case "button": {
        const x0 = -b, x1 = b, on = o.on === undefined ? 0 : o.on; leads(); B(); ctx.arc(x0, 0, lw * 1.2, 0, PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); ctx.beginPath(); ctx.arc(x1, 0, lw * 1.2, 0, PI * 2); ctx.fill();
        if (kind === "switch") { const ang = -0.5 * (1 - on); B(); L(x0, 0, x0 + Math.cos(ang) * b * 2, Math.sin(ang) * b * 2); S(); }
        else { const lift = (1 - on) * b * 0.5; B(); L(x0, -lift, x1, -lift); L(0, -lift, 0, -lift - b * 0.6); L(-b * 0.35, -lift - b * 0.6, b * 0.35, -lift - b * 0.6); S(); }
        return T2;
      }
      case "spdt": { const on = o.on === undefined ? 0 : o.on, ty = b * 0.7; B(); L(-a, 0, -b, 0); L(b, -ty, a, -ty); L(b, ty, a, ty); S(); [[-b, 0], [b, -ty], [b, ty]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, lw * 1.2, 0, PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); }); const ty2 = ty * (1 - 2 * on); B(); L(-b, 0, b * 0.92, ty2 * 0.92); S(); return [{ n: "C", x: -a, y: 0 }, { n: "1", x: a, y: -ty }, { n: "2", x: a, y: ty }]; }
      case "relay": {
        const on = o.on === undefined ? 0 : o.on, cx = -a * 0.45, w2 = a * 0.34, hh = a * 0.5; B(); ctx.rect(cx - w2 / 2, -hh * 0.6, w2, hh * 1.2); S(); B(); L(cx, -a, cx, -hh * 0.6); L(cx, hh * 0.6, cx, a); S();
        const sx = a * 0.2, ty = a * 0.6, top = ty * (on ? 0.1 : 1); B(); L(sx, a, sx, a * 0.2); L(sx, a * 0.2, sx + a * 0.55, a * 0.2 - (on ? a * 0.6 : a * 0.2) * 0.0 - a * 0.35 * (on ? 0.25 : 1)); S(); B(); L(sx + a * 0.55, -a, sx + a * 0.55, -a * 0.35); S();
        ctx.save(); ctx.setLineDash([a * 0.07, a * 0.07]); B(); L(cx + w2 / 2, 0, sx + a * 0.3, 0); S(); ctx.restore(); return [{ n: "C1", x: cx, y: -a }, { n: "C2", x: cx, y: a }, { n: "COM", x: sx, y: a }, { n: "NO", x: sx + a * 0.55, y: -a }];
      }
      case "fuse": { leads(); B(); ctx.rect(-b, -h * 0.7, b * 2, h * 1.4); S(); B(); L(-b, 0, b, 0); S(); return T2; }
      case "lamp": { const r = b * 0.9; leads(r, r); glow(r); circle(r, o.fill); B(); const d = r * 0.7; L(-d, -d, d, d); L(-d, d, d, -d); S(); return T2; }
      case "motor": { const r = b * 0.95; leads(r, r); circle(r, o.fill); txt(ctx, "M", 0, r * 0.04, r * 1.05, ctx.strokeStyle, 700); return T2; }
      case "speaker": { leads(-b * 0.1, b * 0.9); const s = b * 0.5; B(); ctx.rect(-b * 0.75, -s * 0.5, b * 0.5, s); ctx.moveTo(-b * 0.25, -s * 0.5); ctx.lineTo(b * 0.4, -s * 1.4); ctx.lineTo(b * 0.4, s * 1.4); ctx.lineTo(-b * 0.25, s * 0.5); S(); return T2; }
      case "buzzer": { leads(-b * 0.1, b); const r = b * 0.85; B(); ctx.arc(-b * 0.1, 0, r, -PI / 2, PI / 2, false); ctx.closePath(); S(); txt(ctx, "+", -b * 0.55, -r * 0.55, a * 0.22, ctx.strokeStyle, 800); return T2; }
      case "mic": { const r = b * 0.85; leads(r, r); circle(r); B(); L(-r * 0.2, -r * 0.6, -r * 0.2, r * 0.6); S(); B(); ctx.arc(r * 0.05, 0, r * 0.6, -PI / 2.2, PI / 2.2, false); S(); return T2; }
      case "crystal": { const g = b * 0.55; B(); L(-a, 0, -g * 0.7, 0); L(g * 0.7, 0, a, 0); S(); ctx.lineWidth = lw * 1.8; B(); L(-g * 0.7, -b * 0.6, -g * 0.7, b * 0.6); L(g * 0.7, -b * 0.6, g * 0.7, b * 0.6); S(); ctx.lineWidth = lw; B(); ctx.rect(-g * 0.34, -b * 0.7, g * 0.68, b * 1.4); S(); return T2; }
      case "voltmeter": case "ammeter": { const r = b * 0.95; leads(r, r); circle(r, o.fill); txt(ctx, kind === "voltmeter" ? "V" : "A", 0, r * 0.04, r * 1.1, ctx.strokeStyle, 700); return T2; }
      case "opamp": {
        const hh = a * 0.82, x0 = -a * 0.55, x1 = a * 0.62; B(); ctx.moveTo(x0, -hh); ctx.lineTo(x0, hh); ctx.lineTo(x1, 0); ctx.closePath(); S(); B(); L(-a, -hh * 0.5, x0, -hh * 0.5); L(-a, hh * 0.5, x0, hh * 0.5); L(x1, 0, a, 0); S();
        txt(ctx, "−", x0 + a * 0.16, -hh * 0.5, a * 0.3, ctx.strokeStyle, 800); txt(ctx, "+", x0 + a * 0.16, hh * 0.5, a * 0.3, ctx.strokeStyle, 800); return [{ n: "-", x: -a, y: -hh * 0.5 }, { n: "+", x: -a, y: hh * 0.5 }, { n: "out", x: a, y: 0 }];
      }
      case "and": case "or": case "not": case "nand": case "nor": case "xor": case "xnor": case "buf": {
        const hh = a * 0.55, x0 = -a * 0.5, x1 = a * 0.42, inv = kind === "not" || kind === "nand" || kind === "nor" || kind === "xnor", y1 = kind === "not" || kind === "buf" ? 0 : -hh * 0.5, y2 = hh * 0.5, br = a * 0.09;
        B();
        if (kind === "and" || kind === "nand") { ctx.moveTo(x0, -hh); ctx.lineTo(0, -hh); ctx.arc(0, 0, hh, -PI / 2, PI / 2, false); ctx.lineTo(x0, hh); ctx.closePath(); }
        else if (kind === "not" || kind === "buf") { ctx.moveTo(x0, -hh); ctx.lineTo(x0, hh); ctx.lineTo(x1 - (inv ? br * 2 : 0), 0); ctx.closePath(); }
        else { ctx.moveTo(x0, -hh); ctx.quadraticCurveTo(a * 0.12, -hh, x1, 0); ctx.quadraticCurveTo(a * 0.12, hh, x0, hh); ctx.quadraticCurveTo(x0 + a * 0.28, 0, x0, -hh); ctx.closePath(); }
        S(); if (kind === "xor" || kind === "xnor") { B(); ctx.moveTo(x0 - a * 0.14, -hh); ctx.quadraticCurveTo(x0 + a * 0.14, 0, x0 - a * 0.14, hh); S(); }
        const ox = kind === "and" || kind === "nand" ? hh : x1; let outx = ox; if (inv) { B(); ctx.arc(ox + (kind === "not" ? -br : br) , 0, br, 0, PI * 2); ctx.fillStyle = o.fill || "rgba(0,0,0,0)"; if (o.fill) ctx.fill(); S(); outx = ox + (kind === "not" ? -br : br) + br; if (kind === "not") outx = x1; }
        B(); L(outx, 0, a, 0); const ix = kind === "xor" || kind === "xnor" ? x0 - a * 0.1 : x0; if (kind === "not" || kind === "buf") L(-a, 0, x0, 0); else { L(-a, y1, ix + (kind === "or" || kind === "nor" || kind === "xor" || kind === "xnor" ? a * 0.07 : 0), y1); L(-a, y2, ix + (kind === "or" || kind === "nor" || kind === "xor" || kind === "xnor" ? a * 0.07 : 0), y2); } S();
        return kind === "not" || kind === "buf" ? [{ n: "in", x: -a, y: 0 }, { n: "out", x: a, y: 0 }] : [{ n: "a", x: -a, y: y1 }, { n: "b", x: -a, y: y2 }, { n: "out", x: a, y: 0 }];
      }
      case "ic": {
        const pins = Math.max(2, o.pins || 8), per = Math.ceil(pins / 2), hh = a * 0.12 * per + a * 0.2, w2 = a * 0.7, T = []; B(); ctx.rect(-w2, -hh, w2 * 2, hh * 2); if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); } S();
        for (let i = 0; i < per; i++) { const y = -hh + ((i + 0.5) * hh * 2) / per; B(); L(-a, y, -w2, y); S(); T.push({ n: String(i + 1), x: -a, y }); }
        for (let i = 0; i < pins - per; i++) { const y = hh - ((i + 0.5) * hh * 2) / (pins - per); B(); L(a, y, w2, y); S(); T.push({ n: String(per + i + 1), x: a, y }); }
        if (o.name) txt(ctx, o.name, 0, 0, Math.min(w2 * 0.5, a * 0.3), ctx.strokeStyle, 700); return T;
      }
      case "junction": { B(); ctx.arc(0, 0, lw * 2.2, 0, PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); return [{ n: "j", x: 0, y: 0 }]; }
    }
    return T2;
  }
  E.sym = (ctx, kind, cx, cy, w, o = {}) => {
    const rot = ((o.rot || 0) * PI) / 180, a = w / 2, lw = o.lw || Math.max(1.5, w * 0.03);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); if (o.flip) ctx.scale(1, -1); ctx.strokeStyle = o.c || "#222"; ctx.fillStyle = o.c || "#222"; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const T = body(ctx, kind, a, o, PI); ctx.restore();
    const cs = Math.cos(rot), sn = Math.sin(rot), fy = o.flip ? -1 : 1, out = T.map((t) => ({ n: t.n, x: cx + t.x * cs - t.y * fy * sn, y: cy + t.x * sn + t.y * fy * cs }));
    if (o.label) {
      const size = o.size || w * 0.2, lc = o.lc || o.c || "#222", ang = rot, vertical = Math.abs(Math.sin(ang)) > 0.5, two = TWO.has(kind), side = o.lpos === "right" || o.lpos === "left";
      if (side) { ctx.save(); ctx.font = `700 ${size}px ${NS.stack ? NS.stack("inter") : "sans-serif"}`; const tw = ctx.measureText ? ctx.measureText(o.label).width : size * o.label.length * 0.6; ctx.restore(); const dx = (w * 0.66 + tw / 2 + size * 0.3) * (o.lpos === "right" ? 1 : -1); txt(ctx, o.label, cx + dx, cy, size, lc, 700); }
      else { const up = o.lpos !== "down", off = w * (two ? 0.34 : 0.62) + size * 0.5; txt(ctx, o.label, cx + (vertical ? (up ? 1 : -1) * off : 0), cy + (vertical ? 0 : (up ? -1 : 1) * off), size, lc, 600); }
    }
    return out;
  };
  E.kindName = (k, lang) => (E.KINDS[k] || [k, k, k])[{ fa: 0, ku: 1, en: 2 }[lang] ?? 2];
})();
