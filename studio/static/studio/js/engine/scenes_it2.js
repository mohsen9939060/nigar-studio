/* ===========================================================================
   Nigar Studio — IT scenes (part 2): number systems (bits · divide · text/UTF-8) and ER diagrams
   اعداد دودویی و هگزادسیمال · نمودار ER پایگاه داده
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, G = NS.graph;
  const HELP = (fa, ku, en) => N(fa, ku, en), snip = (n, v) => ({ n, v });
  const MONO = () => NS.stack("mono");
  const placeholder = (ctx, S, msg) => NS.text(ctx, msg, S.E.W / 2, S.E.H / 2, 34 * S.E.u, { color: S.k.muted, fam: S.k.F.body, w: 400 });

  // ============================================================================ BITS · DIVIDE · TEXT
  const toBits = (v, w, signed) => { const mod = Math.pow(2, w); let n = Math.round(+v || 0); n = ((n % mod) + mod) % mod; const bits = []; for (let i = w - 1; i >= 0; i--) bits.push(Math.floor(n / Math.pow(2, i)) % 2); return { bits, n, dec: signed && bits[0] ? n - mod : n, mod }; };
  const divRows = (v, b) => { let n = Math.min(Math.abs(Math.floor(+v || 0)), 4e9); const rows = []; if (n === 0) rows.push({ n: 0, q: 0, r: 0 }); while (n > 0) { const q = Math.floor(n / b), r = n % b; rows.push({ n, q, r }); n = q; } return rows; };
  const utf8 = (ch) => { if (typeof TextEncoder !== "undefined") return Array.from(new TextEncoder().encode(ch)); const c = ch.codePointAt(0); return c < 0x80 ? [c] : c < 0x800 ? [0xc0 | (c >> 6), 0x80 | (c & 63)] : c < 0x10000 ? [0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)] : [0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)]; };
  const textBytes = (s) => { const rows = []; for (const ch of Array.from(String(s || "")).slice(0, 10)) { const bytes = utf8(ch); bytes.forEach((b, i) => rows.push({ ch, b, i, of: bytes.length })); } return rows.slice(0, 14); };
  const SUB = { 2: "₂", 8: "₈", 10: "₁₀", 16: "₁₆" };
  const bitsDur = (d) => (d.mode === "divide" ? 1.6 + divRows(d.value, +d.base || 2).length * 0.7 + 3 : d.mode === "text" ? 1.6 + textBytes(d.text).length * 0.6 + 2.4 : 2.2 + (+d.width || 8) * 0.075 + 3);
  NS.regScene("bits", {
    icon: "01", grp: "it", n: N("اعداد دودویی / هگزادسیمال", "ژمارەی دووانی / هێکساکەیدی", "Binary / hex numbers"),
    def: () => ({ title: "", mode: "bits", value: 165, width: 8, signed: false, dotted: false, base: 2, text: "A س" }),
    fields: [F("title", "text", "عنوان (اختیاری)", "ناونیشان (ئارەزوومەندانە)", "Title (optional)"),
      F("mode", "sel", "حالت نمایش", "دۆخی پیشاندان", "View", { opts: OPT([["bits", "بیت‌ها (۰ و ۱) + ده‌دهی، هگز، هشتایی", "بیتەکان (٠ و ١) + دەیی، هێکس، هەشتی", "Bits (0/1) + decimal, hex, octal"], ["divide", "تبدیل با تقسیم‌های پی‌درپی", "گۆڕین بە دابەشکردنی بەردەوام", "Conversion by repeated division"], ["text", "متن ← بایت‌ها (ASCII / UTF-8)", "دەق ← بایت (ASCII / UTF-8)", "Text → bytes (ASCII / UTF-8)"]]) }),
      F("value", "num", "عدد (برای دو حالت اول)", "ژمارە (بۆ دوو دۆخی یەکەم)", "Number (bits & division modes)", { min: -2147483648, max: 4294967295 }),
      F("width", "sel", "پهنای ثبات (حالت بیت‌ها)", "پانی تۆمارگە (دۆخی بیت)", "Register width (bits mode)", { opts: OPT([[8, "۸ بیت (۱ بایت)", "٨ بیت (١ بایت)", "8 bits (1 byte)"], [16, "۱۶ بیت", "١٦ بیت", "16 bits"], [32, "۳۲ بیت", "٣٢ بیت", "32 bits"]]) }),
      F("signed", "bool", "عدد علامت‌دار (مکمل دو)", "ژمارەی نیشانەدار (تەواوکەری دوو)", "Signed number (two's complement)"), F("dotted", "bool", "نمایش بایت‌ها به‌صورت نقطه‌دار (مثل آدرس IP)", "پیشاندانی بایتەکان بە خاڵ (وەک IP)", "Show bytes dotted (IP-address style)"),
      F("base", "sel", "مبنای مقصد (حالت تقسیم)", "بنکەی مەبەست (دۆخی دابەشکردن)", "Target base (division mode)", { opts: OPT([[2, "دودویی (۲)", "دووانی (٢)", "Binary (2)"], [8, "هشتایی (۸)", "هەشتی (٨)", "Octal (8)"], [16, "هگزادسیمال (۱۶)", "هێکساکەیدی (١٦)", "Hex (16)"]]) }),
      F("text", "text", "متن (حالت متن)", "دەق (دۆخی دەق)", "Text (text mode)", { help: HELP("حروف فارسی/کردی در UTF-8 معمولاً ۲ بایت‌اند؛ همین را نشان دهید.", "پیتی فارسی/کوردی لە UTF-8 زۆربەی کات ٢ بایتن؛ ئەمە پیشان بدە.", "Persian/Kurdish letters usually take 2 bytes in UTF-8 — show it!") })],
    dur: bitsDur,
    label: (d) => NS.stripMarkup(d.title || (d.mode === "text" ? d.text : d.mode === "divide" ? d.value + " → base " + d.base : d.value + " (" + d.width + "-bit)")),
    cues: (d) => { const n = d.mode === "divide" ? divRows(d.value, +d.base || 2).length : d.mode === "text" ? textBytes(d.text).length : Math.min(16, +d.width || 8); return Array.from({ length: n }, (_, i) => ({ t: 0.6 + i * (d.mode === "bits" ? 0.14 : 0.65), k: d.mode === "bits" ? "tick" : "pop" })); },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, M = kit.M(E), mono = MONO(), mode = d.mode || "bits";
      const y0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.7, bottom = kit.bottom(E), availW = W - M * 2;
      if (mode === "text") {
        const rows = textBytes(d.text); if (!rows.length) return placeholder(ctx, S, "—");
        const cols = [0.1, 0.28, 0.42, 0.76], tw = Math.min(availW, 1300 * u), tx = (W - tw) / 2, rh = Math.min(76 * u, (bottom - y0 - 120 * u) / (rows.length + 1)), fs = rh * 0.52, ty = y0 + 6 * u;
        const hp = prog(T, 0.2, 0.5); ctx.save(); ctx.globalAlpha *= hp; kit.card(ctx, S, tx - 20 * u, ty - 6 * u, tw + 40 * u, rh * (rows.length + 1) + 22 * u, { r: k.radius * u * 0.6 }); [["Char", cols[0]], ["Dec", cols[1]], ["Hex", cols[2]], ["Binary", cols[3] + 0.03]].forEach(([l, c]) => NS.text(ctx, l, tx + tw * c, ty + rh * 0.66, fs * 0.62, { color: k.muted, fam: k.F.body, rtl: false })); ctx.restore();
        rows.forEach((r, i) => { const p = prog(T, 0.8 + i * 0.6, 0.45, ease.out); if (p <= 0) return; const y = ty + rh * (i + 1) + rh * 0.66; ctx.save(); ctx.globalAlpha *= p; ctx.translate((1 - p) * -20 * u, 0); if (i % 2 === 0) { ctx.fillStyle = rgba(k.accent, k.dark ? 0.08 : 0.06); ctx.fillRect(tx - 10 * u, y - rh * 0.66, tw + 20 * u, rh); }
          if (r.i === 0) NS.text(ctx, r.ch === " " ? "·" : r.ch, tx + tw * cols[0], y + fs * 0.1, fs * 1.25, { color: k.ink, fam: k.F.display }); else NS.text(ctx, "+" + (r.i + 1) + "/" + r.of, tx + tw * cols[0], y, fs * 0.6, { color: k.muted, fam: k.F.body, rtl: false });
          NS.text(ctx, String(r.b), tx + tw * cols[1], y, fs, { color: k.ink, fam: mono, rtl: false }); NS.text(ctx, r.b.toString(16).toUpperCase().padStart(2, "0"), tx + tw * cols[2], y, fs, { color: k.accent2, fam: mono, rtl: false });
          const bits = r.b.toString(2).padStart(8, "0"), bw = fs * 0.78, bx = tx + tw * cols[3] - bw * 4; for (let j = 0; j < 8; j++) { const on = bits[j] === "1", x = bx + j * bw + (j >= 4 ? bw * 0.4 : 0); NS.text(ctx, bits[j], x, y, fs, { color: on ? k.accent : rgba(k.ink, 0.35), fam: mono, rtl: false, w: on ? 700 : 400 }); }
          ctx.restore(); });
        const total = prog(T, 1 + rows.length * 0.6, 0.6); if (total > 0) NS.text(ctx, `${rows.length} bytes · UTF-8`, W / 2, ty + rh * (rows.length + 1) + 62 * u, 32 * u, { color: k.muted, fam: k.F.body, w: 400, rtl: false, a: total }); return;
      }
      if (mode === "divide") {
        const b = +d.base || 2, rows = divRows(d.value, b), n = rows.length, wide = !E.tall, tw = wide ? availW * 0.56 : availW, rh = Math.min(70 * u, (bottom - y0 - (wide ? 20 * u : 230 * u)) / (n + 0.6)), fs = rh * 0.55, tx = M, ty = y0 + 10 * u;
        kit.card(ctx, S, tx, ty, tw, rh * (n + 0.5) + 14 * u, { r: k.radius * u * 0.6 }); const digs = rows.map((r) => r.r.toString(b).toUpperCase()).reverse().join("");
        rows.forEach((r, i) => { const st = 0.7 + i * 0.7, p = prog(T, st, 0.45, ease.out), cp = prog(T, st + 0.35, 0.4, ease.back), y = ty + rh * (i + 0.9) + 8 * u;
          if (p > 0) { ctx.save(); ctx.globalAlpha *= p; NS.text(ctx, String(r.n), tx + tw * 0.2, y, fs, { color: k.ink, fam: mono, rtl: false, align: "right" }); NS.text(ctx, `÷ ${b} =`, tx + tw * 0.27, y, fs * 0.85, { color: k.muted, fam: mono, rtl: false, align: "left" }); NS.text(ctx, String(r.q), tx + tw * 0.55, y, fs, { color: k.accent2, fam: mono, rtl: false, align: "right" }); ctx.restore(); }
          if (cp > 0) { ctx.save(); const cx = tx + tw * 0.8, cy = y - fs * 0.3; ctx.translate(cx, cy); ctx.scale(clamp(cp, 0, 1.1), clamp(cp, 0, 1.1)); NS.panel(ctx, -fs * 1.6, -fs * 0.8, fs * 3.2, fs * 1.6, fs * 0.8, { fill: rgba(k.accent, 0.18), stroke: k.accent, lw: 2.5 * u }); NS.text(ctx, "r = " + r.r.toString(b).toUpperCase(), 0, fs * 0.3, fs * 0.8, { color: k.accent, fam: mono, rtl: false }); ctx.restore(); } });
        const endT = 0.7 + n * 0.7 + 0.4, ap = prog(T, endT, 0.8, ease.io);
        if (ap > 0) { const ax = tx + tw * 0.8 + fs * 2.2, ya = ty + rh * (n + 0.5), yb = ty + rh * 0.7; ctx.save(); ctx.strokeStyle = k.good; ctx.lineWidth = 6 * u; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(ax, ya); ctx.lineTo(ax, lerp(ya, yb, ap)); ctx.stroke(); if (ap > 0.97) NS.arrowHead(ctx, ax, yb, -Math.PI / 2, 22 * u, k.good); ctx.restore(); }
        const rx = wide ? tx + tw + 40 * u : tx, rw = wide ? availW - tw - 40 * u : availW, ry = wide ? ty + 40 * u : ty + rh * (n + 0.5) + 50 * u, rp = prog(T, endT + 0.6, 0.6, ease.out);
        if (rp > 0) { ctx.save(); ctx.globalAlpha *= rp; kit.card(ctx, S, rx, ry, rw, wide ? Math.min(330 * u, bottom - ry) : 170 * u, { r: k.radius * u * 0.6 }); NS.text(ctx, S.lang === "en" ? "Read the remainders from the bottom up" : S.lang === "ku" ? "ماوەکان لە خوارەوە بەرەو سەرەوە بخوێنەوە" : "باقی‌مانده‌ها را از پایین به بالا بخوانید", rx + rw / 2, ry + 56 * u, 28 * u, { color: k.muted, fam: k.F.body, w: 400 });
          const label = digs.length > 14 ? digs.slice(0, 14) + "…" : digs, rs = NS.fitLine(ctx, label, rw - 60 * u, 120 * u, { fam: mono, w: 700, min: 20 * u }), cwid = NS.measure(ctx, "0", 700, rs, mono, false), x = rx + rw / 2 - (cwid * label.length) / 2, shown = Math.floor(clamp((T - (endT + 0.9)) / (label.length * 0.2)) * label.length + 0.001);
          for (let i = 0; i < label.length; i++) if (i < shown) NS.text(ctx, label[i], x + cwid * (i + 0.5), ry + (wide ? 160 : 130) * u, rs, { color: k.accent, fam: mono, w: 700, rtl: false });
          NS.text(ctx, SUB[b] || "", rx + rw / 2 + (cwid * label.length) / 2 + rs * 0.25, ry + (wide ? 190 : 150) * u, rs * 0.5, { color: k.accent2, fam: k.F.body, rtl: false, align: "left" }); NS.text(ctx, `${Math.abs(Math.floor(+d.value || 0))}${SUB[10]} = ${digs}${SUB[b] || ""}`, rx + rw / 2, ry + (wide ? 280 : 160) * u, 30 * u, { color: k.ink, fam: mono, rtl: false, a: clamp((T - endT - 2) / 0.6) }); ctx.restore(); }
        return;
      }
      // ---- bits
      const w = +d.width || 8, B = toBits(d.value, w, d.signed), cols = E.tall ? 8 : Math.min(w, 16), rowsN = w / cols, nibGap = 12 * u, byteGap = 20 * u, gaps = (cols / 4 - 1) * nibGap + Math.max(0, cols / 8 - 1) * byteGap;
      let cs = Math.min((w === 8 ? 150 : 112) * u, (availW - gaps) / cols); const rowH0 = (c) => c + 36 * u + 58 * u + 18 * u; cs = Math.max(26 * u, Math.min(cs, (bottom - y0 - 190 * u) / rowsN - 112 * u));
      const gridW = cols * cs + gaps, gx = (W - gridW) / 2, rowH = rowH0(cs), contentH = rowsN * rowH + 70 * u + 170 * u, gy = y0 + 8 * u + Math.max(0, (bottom - y0 - contentH) * 0.45);
      const xOf = (c) => gx + c * cs + Math.floor(c / 4) * nibGap + Math.max(0, Math.floor(c / 8)) * byteGap, bitT = (i) => 0.5 + i * (w > 16 ? 0.06 : 0.1), tAll = bitT(w - 1) + 0.4;
      const terms = []; B.bits.forEach((bt, i) => { if (bt && T >= bitT(i) + 0.15) terms.push(Math.pow(2, w - 1 - i) * (d.signed && i === 0 ? -1 : 1)); });
      B.bits.forEach((bt, i) => {
        const r = Math.floor(i / cols), c = i % cols, x = xOf(c), y = gy + r * rowH + 36 * u, p = prog(T, bitT(i), 0.35, ease.back); if (p <= 0) return; const lit = bt === 1 && T >= bitT(i) + 0.15, sign = d.signed && i === 0, col = sign ? k.accent2 : k.accent, exp = w - 1 - i, val = Math.pow(2, exp);
        ctx.save(); ctx.globalAlpha *= clamp(p * 2); const cx = x + cs / 2, cy = y + cs / 2, sc = clamp(p, 0, 1.08); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
        NS.text(ctx, val > 9999 ? "2^" + exp : (sign ? "-" : "") + val, cx, y - 10 * u, Math.min(cs * 0.26, 30 * u), { color: k.muted, fam: mono, rtl: false, w: 400 });
        if (lit) { ctx.shadowColor = rgba(col, 0.7); ctx.shadowBlur = 22 * u; } NS.panel(ctx, x, y, cs, cs, cs * 0.2, { fill: lit ? col : k.surface, stroke: lit ? col : k.line, lw: 3 * u }); ctx.shadowColor = "transparent";
        NS.text(ctx, String(bt), cx, cy + cs * 0.17, cs * 0.55, { color: lit ? NS.readable("#ffffff", col, 3) : rgba(k.ink, 0.4), fam: mono, w: 700, rtl: false }); ctx.restore();
      });
      const hp = prog(T, tAll, 0.6, ease.back); if (hp > 0) for (let r = 0; r < rowsN; r++) for (let nb = 0; nb < cols / 4; nb++) { let v = 0; for (let q = 0; q < 4; q++) v = v * 2 + B.bits[r * cols + nb * 4 + q]; const x0 = xOf(nb * 4), x1 = xOf(nb * 4 + 3) + cs, y = gy + r * rowH + 36 * u + cs + 22 * u; ctx.save(); ctx.globalAlpha *= clamp(hp * 1.5); ctx.strokeStyle = rgba(k.accent2, 0.6); ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); NS.text(ctx, v.toString(16).toUpperCase(), (x0 + x1) / 2, y + Math.min(cs * 0.62, 56 * u), Math.min(cs * 0.7, 62 * u) * clamp(hp, 0, 1.05), { color: k.accent2, fam: mono, w: 700, rtl: false }); ctx.restore(); }
      const ey = gy + rowsN * rowH + 14 * u, eq = (terms.length ? terms.map((t, i) => (i ? (t < 0 ? " − " + -t : " + " + t) : String(t))).join("") : "0") + (T >= tAll ? " = " + B.dec : ""), eqS = NS.fitLine(ctx, eq, availW, 44 * u, { fam: mono, w: 700, min: 18 * u });
      NS.text(ctx, eq, W / 2, ey + eqS, eqS, { color: k.ink, fam: mono, w: 700, rtl: false, a: prog(T, 0.9, 0.5) });
      const cp = prog(T, tAll + 0.7, 0.7, ease.out); if (cp > 0) {
        const hex = B.n.toString(16).toUpperCase().padStart(w / 4, "0"), oct = B.n.toString(8), ascii = w === 8 && B.n >= 33 && B.n < 127 ? String.fromCharCode(B.n) : null, dot = w === 32 ? [24, 16, 8, 0].map((s) => Math.floor(B.n / Math.pow(2, s)) % 256).join(".") : w === 16 ? [8, 0].map((s) => Math.floor(B.n / Math.pow(2, s)) % 256).join(".") : String(B.n);
        const cards = [["Decimal", String(B.dec), k.accent], ["Hex", "0x" + hex, k.accent2], ["Octal", "0o" + oct, k.good], d.dotted || ascii === null ? [d.dotted ? "Dotted" : "Binary", d.dotted ? dot : "0b" + B.bits.join("").replace(/(.{4})(?=.)/g, "$1_"), k.muted] : ["ASCII", "'" + ascii + "'", k.muted]], cwid = (availW - 3 * 20 * u) / 4, cy = Math.min(ey + eqS + 50 * u, bottom - 130 * u), chh = Math.min(128 * u, bottom - cy);
        cards.forEach(([l, v, c], i) => { const x = M + i * (cwid + 20 * u); ctx.save(); ctx.globalAlpha *= cp; ctx.translate(0, (1 - cp) * 24 * u); kit.card(ctx, S, x, cy, cwid, chh, { r: k.radius * u * 0.5 }); NS.text(ctx, l, x + cwid / 2, cy + 34 * u, 24 * u, { color: k.muted, fam: k.F.body, rtl: false }); const vs = NS.fitLine(ctx, v, cwid - 28 * u, 46 * u, { fam: mono, w: 700, min: 12 * u }); NS.text(ctx, v, x + cwid / 2, cy + chh * 0.72, vs, { color: c, fam: mono, w: 700, rtl: false }); ctx.restore(); });
      }
    },
  });

  // ============================================================================ ER DIAGRAM
  const ERC = new Map(), CARD = { "||": "one", "|o": "zero-one", "o|": "zero-one", "}o": "zero-many", "o{": "zero-many", "}|": "one-many", "|{": "one-many" };
  function erParse(src) {
    src = String(src || ""); if (ERC.has(src)) return ERC.get(src); const ents = [], by = new Map(), rels = []; let cur = null;
    const ent = (n) => { let e = by.get(n); if (!e) { e = { name: n, attrs: [] }; by.set(n, e); ents.push(e); } return e; };
    for (const raw of src.split(/\r?\n/)) {
      if (!raw.trim() || raw.trim().startsWith("%%")) continue; let m;
      if ((m = /^\s*(\S+)\s+(\|\||\|o|\}o|\}\|)(--|\.\.)(\|\||o\||o\{|\|\{)\s+(\S+)(?:\s*:\s*(.*))?$/.exec(raw))) { ent(m[1]); ent(m[5]); rels.push({ a: m[1], b: m[5], l: CARD[m[2]], r: CARD[m[4]], dashed: m[3] === "..", label: (m[6] || "").replace(/^"|"$/g, "").trim() }); continue; }
      if (!/^\s/.test(raw)) { if ((m = /^(?:entity\s+)?([^\s{}]+)\s*\{?\s*$/i.exec(raw.trim()))) cur = ent(m[1]); continue; }
      const line = raw.trim(); if (line === "}" || !cur) continue; const cm = /\s+#\s*(.*)$/.exec(line), body = cm ? line.slice(0, cm.index) : line; if ((m = /^([*^+]?)\s*([^\s:]+)\s*(?::\s*|\s+)?(\S+)?\s*(.*)$/.exec(body))) cur.attrs.push({ key: m[1] === "*" ? "pk" : m[1] === "^" ? "fk" : "", name: m[2], type: m[3] || "", note: m[4] || "" });
    }
    const r = { ents, rels }; if (ERC.size > 50) ERC.delete(ERC.keys().next().value); ERC.set(src, r); return r;
  }
  const ER_EX = {
    school: "Student\n  *id : int\n  name : text\n  email : text unique\n  ^dept_id : int\nDepartment\n  *id : int\n  name : text\nCourse\n  *id : int\n  title : text\n  ^dept_id : int\nEnrollment\n  *id : int\n  ^student_id : int\n  ^course_id : int\n  grade : float\n\nDepartment ||--o{ Student : has\nDepartment ||--o{ Course : offers\nStudent ||--o{ Enrollment : takes\nCourse ||--o{ Enrollment : includes",
    shop: "Customer\n  *id : int\n  name : text\n  email : text unique\nOrder\n  *id : int\n  ^customer_id : int\n  created_at : datetime\nProduct\n  *id : int\n  name : text\n  price : decimal\nOrderItem\n  *id : int\n  ^order_id : int\n  ^product_id : int\n  quantity : int\n\nCustomer ||--o{ Order : places\nOrder ||--|{ OrderItem : contains\nProduct ||--o{ OrderItem : appears in",
    blog: "User\n  *id : int\n  username : text unique\nPost\n  *id : int\n  ^author_id : int\n  title : text\n  body : text\nComment\n  *id : int\n  ^post_id : int\n  ^user_id : int\n  text : text\n\nUser ||--o{ Post : writes\nPost ||--o{ Comment : has\nUser ||--o{ Comment : leaves",
  };
  (NS.IT = NS.IT || {}).er = ER_EX;
  const entSize = (ctx, k, e) => { const fs = 24; ctx.font = NS.fontStr(700, 30, k.F.display); ctx.direction = "ltr"; let w = ctx.measureText(e.name).width + 70; e.attrs.forEach((a) => { const nw = NS.measure(ctx, a.name, a.key ? 700 : 400, fs, k.F.body, false), tw = NS.measure(ctx, a.type + (a.note ? "  " + a.note : ""), 400, fs * 0.85, MONO(), false); w = Math.max(w, nw + tw + 120); }); return { w: Math.max(230, Math.ceil(w)), h: 56 + Math.max(1, e.attrs.length) * 38 + 10 }; };
  const crow = (ctx, px, py, dx, dy, kind, col, bg) => {
    const nx = -dy, ny = dx, P = (d, s = 0) => [px + dx * d + nx * s, py + dy * d + ny * s]; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.fillStyle = bg;
    const bar = (d) => { const a = P(d, -11), b = P(d, 11); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }, circ = (d) => { const c = P(d); ctx.beginPath(); ctx.arc(c[0], c[1], 7, 0, 6.283); ctx.fill(); ctx.stroke(); }, foot = () => { const a = P(26); [0, -12, 12].forEach((s) => { const b = P(0, s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }); };
    if (kind === "one") { bar(14); bar(24); } else if (kind === "zero-one") { bar(14); circ(31); } else if (kind === "one-many") { foot(); bar(34); } else { foot(); circ(40); } ctx.restore();
  };
  NS.regScene("er", {
    icon: "🗃", grp: "it", n: N("نمودار ER (پایگاه داده)", "دیاگرامی ER (بنکەدراوە)", "ER diagram (database)"),
    def: () => ({ title: "", dir: "LR", tour: true, code: ER_EX.shop }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("code", "code", "موجودیت‌ها و رابطه‌ها (متن)", "ئەنتیتی و پەیوەندییەکان (دەق)", "Entities & relationships (text)", { rows: 14, help: HELP("نام موجودیت در یک خط؛ ستون‌ها با تورفتگی: `*id : int` کلید اصلی، `^user_id : int` کلید خارجی، `name : text unique` · رابطه: `Customer ||--o{ Order : places` (پای کلاغی: `||` دقیقاً یک، `|o` صفر یا یک، `}o` صفر یا چند، `}|` یک یا چند؛ سمت راست آینه‌ای: `o{` `|{` `o|`) · `..` به‌جای `--` یعنی خط‌چین", "ناوی ئەنتیتی لە دێڕێک؛ ستوونەکان بە ڕاکێشان: `*id : int` کلیلی سەرەکی، `^user_id : int` کلیلی دەرەکی · پەیوەندی: `Customer ||--o{ Order : places` (`||` یەک، `|o` سفر یان یەک، `}o` سفر یان زۆر، `}|` یەک یان زۆر)", "Entity name on its own line; columns indented: `*id : int` primary key, `^user_id : int` foreign key, `name : text unique` · relation: `Customer ||--o{ Order : places` (crow's foot: `||` exactly one, `|o` zero or one, `}o` zero or many, `}|` one or many; right side mirrored `o{` `|{` `o|`) · `..` instead of `--` = dashed"),
        snippets: [snip(N("فروشگاه", "فرۆشگا", "Shop"), ER_EX.shop), snip(N("دانشگاه", "زانکۆ", "School"), ER_EX.school), snip(N("وبلاگ", "بلۆگ", "Blog"), ER_EX.blog)] }),
      F("dir", "sel", "جهت", "ئاراستە", "Direction", { opts: OPT([["LR", "چپ به راست", "چەپ بۆ ڕاست", "Left → right"], ["TD", "بالا به پایین", "سەرەوە بۆ خوارەوە", "Top → down"]]) }),
      F("tour", "bool", "نمایش نوبتیِ رابطه‌ها (۱:N، N:M…)", "پیشاندانی ڕێکخراوی پەیوەندییەکان (١:N، N:M…)", "Highlight relationships one by one (1:N, N:M…)")],
    dur: (d) => { const e = erParse(d.code); return clamp(2.4 + e.ents.length * 0.7 + e.rels.length * 0.5 + (d.tour ? e.rels.length * 1.4 : 1), 4, 60); },
    label: (d) => NS.stripMarkup(d.title || erParse(d.code).ents.map((e) => e.name).slice(0, 3).join(" · ")),
    cues: (d) => erParse(d.code).ents.slice(0, 10).map((_, i) => ({ t: 0.5 + i * 0.7, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, W = E.W, M = kit.M(E), er = erParse(d.code); if (!er.ents.length) return placeholder(ctx, S, "—");
      const g = { dir: d.dir === "TD" ? "TD" : "LR", nodes: er.ents.map((e) => ({ id: e.name, text: e.name, shape: "process", ent: e })), edges: er.rels.map((r, i) => ({ from: r.a, to: r.b, label: r.label, rel: r, ri: i })) };
      const C = S.cache("er" + d.dir + d.code, () => ({ L: G.layout(g, (n) => entSize(ctx, k, n.ent), { dir: g.dir, gapR: g.dir === "LR" ? 190 : 120, gapN: 60 }) })), L = C.L, y0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.7, f = G.fit(L, M, y0, W - M * 2, kit.bottom(E) - y0 + M * 0.3, 1.5);
      const step = clamp(5 / L.nodes.length, 0.35, 0.8), nT = []; L.order.forEach((ni, pos) => (nT[ni] = 0.5 + pos * step)); const revealEnd = 0.5 + L.nodes.length * step + 1.2, tour = d.tour ? Math.floor(Math.max(0, T - revealEnd) / 1.4) % Math.max(1, L.edges.length) : -1, tourOn = d.tour && T > revealEnd;
      ctx.save(); ctx.translate(f.ox, f.oy); ctx.scale(f.s, f.s);
      L.edges.forEach((e) => {
        const et = Math.max(nT[e.a], nT[e.b]) + 0.5, p = prog(T, et, 0.55, ease.out); if (p <= 0) return; const hot = tourOn && e.ri === tour, col = hot ? k.accent : rgba(k.ink, k.dark ? 0.6 : 0.62), sm = e.sm, a0 = sm.pts[0], a1 = sm.pts[1], b0 = sm.pts[sm.pts.length - 1], b1 = sm.pts[sm.pts.length - 2];
        ctx.save(); if (hot) { ctx.shadowColor = rgba(k.accent, 0.7); ctx.shadowBlur = 14; } G.strokePath(ctx, sm, p, { w: hot ? 5 : 3, color: col, dash: e.rel.dashed ? [10, 8] : null }); ctx.restore();
        if (p >= 0.98) { const u1 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, u2 = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) || 1; crow(ctx, a0[0], a0[1], (a1[0] - a0[0]) / u1, (a1[1] - a0[1]) / u1, e.rel.l, col, k.bg[0]); crow(ctx, b0[0], b0[1], (b1[0] - b0[0]) / u2, (b1[1] - b0[1]) / u2, e.rel.r, col, k.bg[0]); }
        if (e.label && p > 0.7) { const pt = G.at(sm, 0.5), many = (x) => x.includes("many"), kind = (many(e.rel.l) ? "N" : "1") + ":" + (many(e.rel.r) ? "N" : "1"), txt = hot ? `${e.label}  (${kind})` : e.label, lw = NS.measure(ctx, txt, 700, 22, k.F.body) + 24; ctx.save(); ctx.globalAlpha *= clamp((p - 0.7) / 0.3); NS.panel(ctx, pt.x - lw / 2, pt.y - 18, lw, 36, 18, { fill: hot ? k.accent : k.surface, stroke: hot ? k.accent : k.line, lw: 2 }); NS.text(ctx, txt, pt.x, pt.y + 8, 22, { color: hot ? k.accentInk : k.ink, fam: k.F.body, w: 700 }); ctx.restore(); }
      });
      L.nodes.forEach((n, ni) => {
        const p = prog(T, nT[ni], 0.5, ease.back); if (p <= 0) return; const e = n.ent, hue = [k.accent, k.accent2, NS.hslHex(NS.hue(ni * 2 + 3), 60, k.dark ? 60 : 44)][ni % 3], x = n.x - n.w / 2, y = n.y - n.h / 2;
        ctx.save(); ctx.globalAlpha *= clamp(p * 2); const sc = clamp(p, 0, 1.05); ctx.translate(n.x, n.y); ctx.scale(sc, sc); ctx.translate(-n.x, -n.y);
        ctx.shadowColor = k.dark ? "rgba(0,0,0,.5)" : "rgba(20,30,60,.18)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; NS.rr(ctx, x, y, n.w, n.h, 14); ctx.fillStyle = k.surface; ctx.fill(); ctx.shadowColor = "transparent"; ctx.save(); NS.rr(ctx, x, y, n.w, n.h, 14); ctx.clip(); ctx.fillStyle = hue; ctx.fillRect(x, y, n.w, 52); ctx.restore(); NS.rr(ctx, x, y, n.w, n.h, 14); ctx.lineWidth = 3; ctx.strokeStyle = hue; ctx.stroke();
        NS.text(ctx, e.name, n.x, y + 36, 30, { color: NS.readable("#ffffff", hue, 3), fam: k.F.display, rtl: false });
        e.attrs.forEach((a, ai) => { const ap = prog(T, nT[ni] + 0.3 + ai * 0.09, 0.3), ry = y + 56 + ai * 38; if (ap <= 0) return; ctx.save(); ctx.globalAlpha *= ap; if (ai % 2 === 1) { ctx.fillStyle = rgba(hue, k.dark ? 0.1 : 0.07); ctx.fillRect(x + 2, ry, n.w - 4, 38); }
          if (a.key) { const bc = a.key === "pk" ? k.accent2 : k.accent; NS.panel(ctx, x + 12, ry + 8, 36, 22, 6, { fill: rgba(bc, 0.2), stroke: bc, lw: 1.5 }); NS.text(ctx, a.key === "pk" ? "PK" : "FK", x + 30, ry + 24, 14, { color: bc, fam: k.F.body, rtl: false }); }
          NS.text(ctx, a.name, x + 58, ry + 27, 24, { color: k.ink, fam: k.F.body, w: a.key === "pk" ? 700 : 400, align: "left", rtl: false }); NS.text(ctx, a.type + (a.note ? "  " + a.note : ""), x + n.w - 14, ry + 26, 20, { color: k.muted, fam: MONO(), w: 400, align: "right", rtl: false }); ctx.restore(); });
        ctx.restore();
      });
      ctx.restore();
    },
  });
})();
