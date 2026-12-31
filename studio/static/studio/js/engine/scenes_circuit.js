/* Nigar Studio — electronics kit (C2): scene `circuit` — a schematic drawn from a tiny text language, wires and parts appear one by one,
   then current flows (animated dots). Grid coordinates: x to the right, y downwards, 1 unit = 1 cell.

   Language (one statement per line, # starts a comment):
     R1 resistor 1,1 5,1 "1kΩ"            two-terminal part between two points (named, kind, p1, p2, label, options)   p1 -> p2 sets the direction (diode A->K, battery +->-)
     Q1 npn 4,3 "BC547" rot=0 flip size=2  multi-terminal part centred at a point (terminals: Q1.B Q1.C Q1.E …)
     wire 1,1 R1.2 5,4 1,4                 polyline; points are x,y or Name.terminal (Name.1 / Name.2 = first / second terminal)
     dot 5,1                               junction dot            gnd 1,4   vcc 1,0 "+5V"          text 3,0.2 "label" size=1 color=accent
     flow 1,1 5,1 5,4 1,4 1,1  from=2.5   animated current along a polyline (conventional direction; speed=1.5, color=good, electron)
   Options on parts: lpos=down, size=2 (cells), rot=90, flip, on=1 (closed), onat=2.5 (switch closes at 2.5 s), glow=1, glowat=3 (LED/lamp lights at 3 s), gc=#ff3b3b, value, std=iec */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, E = NS.elec, U = E.ui;
  const NOOP = new Proxy({}, { get: (t, p) => (p in t ? t[p] : p === "measureText" ? () => ({ width: 0 }) : p === "createRadialGradient" || p === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => NOOP), set: (t, p, v) => { t[p] = v; return true; } });
  const KW = new Set(["wire", "dot", "gnd", "vcc", "text", "flow"]), COLORS = { accent: 0, ink: 1, good: 2, bad: 3, accent2: 4 };
  const pt = (s) => { const m = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(s); return m ? { x: +m[1], y: +m[2] } : null; }, ref = (s) => { const m = /^([A-Za-z_]\w*)\.([^\s.]+)$/.exec(s); return m ? { name: m[1], term: m[2] } : null; };
  const dry = (kind, w, o) => E.sym(NOOP, kind, 0, 0, w, Object.assign({}, o, { label: undefined }));
  /** parse the circuit language -> { items, comps, bbox, tEnd info }; never throws */
  U.parseCircuit = (src) => {
    const items = [], comps = {}, flows = [], bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, grow = (x, y, r = 0) => { bb.x0 = Math.min(bb.x0, x - r); bb.x1 = Math.max(bb.x1, x + r); bb.y0 = Math.min(bb.y0, y - r); bb.y1 = Math.max(bb.y1, y + r); };
    String(src || "").split("\n").forEach((raw) => {
      const line = raw.replace(/(^|\s)(#|\/\/).*$/, "").trim(); if (!line) return; const tk = line.match(/"[^"]*"|\S+/g) || []; if (!tk.length) return;
      const opts = {}, label = []; const words = tk.filter((t) => { if (t[0] === '"') { label.push(t.slice(1, -1)); return false; } const m = /^([A-Za-z]\w*)=(.*)$/.exec(t); if (m) { opts[m[1].toLowerCase()] = m[2]; return false; } if (/^(flip|electron)$/i.test(t)) { opts[t.toLowerCase()] = "1"; return false; } return true; });
      const head = words[0].toLowerCase();
      try {
        if (KW.has(head)) {
          const a = words.slice(1);
          if (head === "wire" || head === "flow") { const ps = a.map((s) => pt(s) || ref(s)).filter(Boolean); if (ps.length >= 2) { const it = { t: head, ps, opts }; items.push(it); if (head === "flow") flows.push(it); } }
          else if (head === "dot") { const p = pt(a[0]); if (p) { items.push({ t: "dot", p }); grow(p.x, p.y, 0.2); } }
          else if (head === "gnd" || head === "vcc") { const p = pt(a[0]); if (p) { items.push({ t: head, p, label: label[0], opts }); grow(p.x, p.y, 0); grow(p.x, p.y + (head === "gnd" ? 0.9 : -0.9), 0.4); } }
          else if (head === "text") { const p = pt(a[0]); if (p) { items.push({ t: "text", p, label: label[0] || a.slice(1).join(" "), opts }); grow(p.x, p.y, 0.5); } }
          return;
        }
        const name = words[0], kind = (words[1] || "").toLowerCase(); if (!E.KINDS[kind]) return; const coords = words.slice(2).map(pt).filter(Boolean);
        if (E.isTwoTerminal(kind) && coords.length >= 2) {
          const [p1, p2] = coords, dx = p2.x - p1.x, dy = p2.y - p1.y, dist = Math.hypot(dx, dy); if (dist < 0.01) return; const w = Math.min(dist, +opts.size || 2), rot = (Math.atan2(dy, dx) * 180) / Math.PI, mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
          const o = { rot, flip: !!opts.flip, std: opts.std }, T = dry(kind, w, o).map((t) => ({ n: t.n, x: mid.x + t.x, y: mid.y + t.y })), c = { t: "part", name, kind, p1, p2, mid, w, rot, flip: !!opts.flip, label: label[0], opts, terms: T }; comps[name.toLowerCase()] = c; items.push(c); grow(p1.x, p1.y, 0.15); grow(p2.x, p2.y, 0.15); grow(mid.x, mid.y, 0.45); if (label[0] && !(opts.lpos === undefined && false)) { const vert = Math.abs(Math.sin((rot * Math.PI) / 180)) > 0.5, dn = opts.lpos === "down" ? -1 : 1, len = Math.min(1.2, 0.18 * String(label[0]).length + 0.4); if (vert) grow(mid.x + dn * (0.55 + len / 2), mid.y, len / 2); else grow(mid.x, mid.y - dn * 0.8, 0.2); }
        } else if (coords.length >= 1) {
          const p = coords[0], w = +opts.size || 2, rot = +opts.rot || 0, o = { rot, flip: !!opts.flip, pins: +opts.pins || 8, std: opts.std }, T = dry(kind, w, o).map((t) => ({ n: t.n, x: p.x + t.x, y: p.y + t.y })), c = { t: "at", name, kind, p, w, rot, flip: !!opts.flip, label: label[0], opts, terms: T }; comps[name.toLowerCase()] = c; items.push(c); grow(p.x, p.y, w * 0.55); T.forEach((q) => grow(q.x, q.y, 0.1));
        }
      } catch (e) { /* a bad line is skipped */ }
    });
    const res = (r) => { if (r.x !== undefined) return r; const c = comps[r.name.toLowerCase()]; if (!c) return null; const t = c.terms.find((q) => String(q.n).toLowerCase() === String(r.term).toLowerCase()) || (/^[12]$/.test(r.term) ? c.terms[+r.term - 1] : null); return t ? { x: t.x, y: t.y } : null; };
    items.forEach((it) => { if (it.ps) { it.ps = it.ps.map(res).filter(Boolean); it.ps.forEach((p) => grow(p.x, p.y, 0.1)); } });
    const draw = items.filter((it) => !(it.t === "wire" && it.ps.length < 2) && it.t !== "flow");
    if (bb.x0 > bb.x1) { bb.x0 = 0; bb.x1 = 1; bb.y0 = 0; bb.y1 = 1; }
    return { items, draw, flows: items.filter((i) => i.t === "flow" && i.ps.length >= 2), comps, bb };
  };
  const SAMPLE = `# battery + switch + resistor + LED
B1 dcsource 1,1 1,5 "9V"
S1 switch 1,1 5,1 "S1" onat=2.6
R1 resistor 5,1 9,1 "330Ω"
D1 led 9,1 9,5 "LED" glowat=3 gc=#ff3b3b
wire 9,5 1,5
gnd 5,5
dot 5,5
flow 1,1 9,1 9,5 1,5 1,1 from=3`;
  const cT = (d) => { const P = U.parseCircuit(d.code), n = Math.max(1, P.draw.length), step = Math.min(0.42, 3.4 / n); let fl = 0.5 + n * step + 0.4; P.items.forEach((i) => { if (i.opts && (i.opts.onat || i.opts.glowat)) fl = Math.max(fl, +i.opts.onat || 0, +i.opts.glowat || 0); }); const np = (d.points || []).filter(Boolean).length; return { P, n, step, fl: Math.max(fl, 0.5 + n * step + 0.4), pts0: 0.5 + n * step + 0.8, end: Math.max(6, 0.5 + n * step + 0.8 + np * 1.2 + 3.4) }; };
  NS.regScene("circuit", {
    icon: "⚡", grp: "elec", n: N("مدار الکتریکی (با جریان متحرک)", "سووڕی کارەبایی (کارەنتی جوڵاو)", "Circuit diagram (animated current)"),
    def: () => ({ title: "", code: SAMPLE, points: ["", ""], mode: "conv", std: "ansi", caption: "" }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("code", "area", "مدار (زبان متنی؛ راهنما در بخش راهنما)", "سووڕ (زمانی دەقی)", "Circuit (text language — see the guide)", { rows: 12 }), F("points", "list", "نکته‌ها (هر کدام یک خط)", "خاڵەکان", "Notes (one line each)", { max: 6, add: () => "", of: "str" }),
      F("mode", "sel", "جهت جریان", "ئاراستەی کارەنت", "Current direction", { opts: OPT([["conv", "قراردادی (از + به −)", "ڕێککەوتوو (لە + بۆ −)", "Conventional (+ to −)"], ["electron", "الکترون‌ها (از − به +)", "ئەلکترۆنەکان (لە − بۆ +)", "Electrons (− to +)"]]) }),
      F("std", "sel", "نماد مقاومت", "هێمای بەرگر", "Resistor symbol", { opts: OPT([["ansi", "زیگزاگ", "زیگزاگ", "Zig-zag"], ["iec", "مستطیل", "کۆنەگۆشە", "Rectangle"]]) })],
    dur: (d) => cT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = cT(d), c = [{ t: 0.2, k: "swipe" }]; t.P.draw.slice(0, 10).forEach((it, i) => { if (it.t === "part" || it.t === "at") c.push({ t: 0.5 + i * t.step, k: "pop" }); }); t.P.items.forEach((it) => { if (it.opts && it.opts.onat) c.push({ t: +it.opts.onat, k: "click" }); if (it.opts && it.opts.glowat) c.push({ t: +it.opts.glowat, k: "sparkle" }); }); if (t.P.flows.length) c.push({ t: t.P.flows.reduce((m, f) => Math.min(m, +f.opts.from || t.fl), 99), k: "ding" }); (d.points || []).filter(Boolean).forEach((_, i) => c.push({ t: t.pts0 + i * 1.2, k: "tick" })); return c; },
    render(ctx, T, S) {
      const { E: E_, k, d } = S, u = E_.u, W = E_.W, H = E_.H, M = kit.M(E_), tm = cT(d), P = tm.P, pts = (d.points || []).filter((s) => s && String(s).trim()), top = d.title ? kit.heading(ctx, S, T, d.title, { center: E_.tall || E_.sq }) : M * 0.5, hasPts = pts.length > 0;
      let A, B; const h = H - top - M * 0.6, bw = P.bb.x1 - P.bb.x0, bh = P.bb.y1 - P.bb.y0, pad = 26 * u, size = (E_.wide ? 38 : E_.tall ? 44 : 38) * u;
      const notePlan = (w) => { const ls = pts.map((s) => NS.fit(ctx, s, w - pad * 2 - 34 * u, 380 * u, size, { fam: k.F.body, w: 500, lh: 1.4, min: 13 * u })); return { ls, tot: ls.reduce((s, l) => s + l.h + 16 * u, 0) }; };
      let NP = null, cell;
      if (!hasPts) { A = { x: M, y: top, w: W - M * 2, h }; cell = Math.min(A.w / (bw + 0.8), A.h / (bh + 0.8), 170 * u); }
      else if (E_.wide) { const pw = Math.min((W - M * 2) * 0.32, 640 * u); A = { x: M, y: top, w: W - M * 2 - pw - M * 0.6, h }; B = { x: M + A.w + M * 0.6, y: top, w: pw, h }; if (S.rtl) { const t2 = A.x; A.x = B.w + M * 0.6 + M; B.x = t2; } cell = Math.min(A.w / (bw + 0.8), A.h / (bh + 0.8), 170 * u); NP = notePlan(B.w); }
      else { const gp = M * 0.4; NP = notePlan(W - M * 2); const nh = Math.min(NP.tot + pad * 2, h * 0.42); cell = Math.min((W - M * 2) / (bw + 0.8), (h - nh - gp) / (bh + 0.8), 170 * u); const ah = (bh + 0.8) * cell, total = ah + gp + nh, y0 = top + Math.max(0, (h - total) / 2); A = { x: M, y: y0, w: W - M * 2, h: ah }; B = { x: M, y: y0 + ah + gp, w: W - M * 2, h: nh }; }
      const ox = A.x + A.w / 2 - ((P.bb.x0 + P.bb.x1) / 2) * cell, oy = A.y + A.h / 2 - ((P.bb.y0 + P.bb.y1) / 2) * cell, X = (x) => ox + x * cell, Y = (y) => oy + y * cell, lw = Math.max(2.2 * u, cell * 0.05), ink = k.ink;
      const tAt = (i) => 0.5 + i * tm.step, soft = (x) => clamp(x), smooth = (t0, dur) => ease.io(clamp((T - t0) / dur));
      // wires + parts + marks, in order of appearance
      P.draw.forEach((it, i) => {
        const p = prog(T, tAt(i), it.t === "wire" ? 0.55 : 0.4, it.t === "wire" ? ease.out : ease.back); if (p <= 0) return;
        if (it.t === "wire") { const L = []; let tot = 0; it.ps.forEach((q, j) => { if (j) { const l = Math.hypot(X(q.x) - X(it.ps[j - 1].x), Y(q.y) - Y(it.ps[j - 1].y)); L.push(l); tot += l; } }); let left = tot * clamp(p); ctx.save(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(X(it.ps[0].x), Y(it.ps[0].y)); for (let j = 1; j < it.ps.length && left > 0; j++) { const a = it.ps[j - 1], b = it.ps[j], l = L[j - 1], f = Math.min(1, left / l); ctx.lineTo(X(a.x + (b.x - a.x) * f), Y(a.y + (b.y - a.y) * f)); left -= l; } ctx.stroke(); ctx.restore(); }
        else if (it.t === "dot") { ctx.save(); ctx.globalAlpha *= clamp(p * 2); NS.circle(ctx, X(it.p.x), Y(it.p.y), lw * 1.9 * Math.min(1.2, p), ink); ctx.restore(); }
        else if (it.t === "text") { ctx.save(); ctx.globalAlpha *= clamp(p * 2); const c = it.opts.color; NS.text(ctx, it.label, X(it.p.x), Y(it.p.y), cell * 0.3 * (+it.opts.size || 1), { color: c === "accent" ? k.accent : c === "good" ? k.good : c === "bad" ? k.bad || "#e5484d" : ink, w: 700, fam: k.F.body, rtl: false }); ctx.restore(); }
        else if (it.t === "gnd" || it.t === "vcc") { ctx.save(); ctx.globalAlpha *= clamp(p * 2); const w = cell * 0.9, kind = it.t === "gnd" ? "ground" : "vcc", t0 = dry(kind, w, {})[0]; const T2 = E.sym(ctx, kind, X(it.p.x) - t0.x, Y(it.p.y) - t0.y, w, { c: ink, lw }); if (it.label) NS.text(ctx, it.label, X(it.p.x), Y(it.p.y) - cell * 0.6, cell * 0.3, { color: ink, w: 700, fam: k.F.body, rtl: false }); ctx.restore(); }
        else if (it.t === "part" || it.t === "at") {
          const o = it.opts, onv = o.onat ? smooth(+o.onat, 0.3) : o.on !== undefined ? +o.on : 0, gl = o.glowat ? smooth(+o.glowat, 0.5) * (0.85 + 0.15 * Math.sin(T * 7)) : o.glow !== undefined ? +o.glow : 0, cx0 = it.t === "part" ? it.mid.x : it.p.x, cy0 = it.t === "part" ? it.mid.y : it.p.y;
          ctx.save(); ctx.globalAlpha *= clamp(p * 1.8); ctx.translate(X(cx0), Y(cy0)); const sc = 0.85 + 0.15 * Math.min(1.1, p); ctx.scale(sc, sc); ctx.translate(-X(cx0), -Y(cy0));
          if (it.t === "part") { const t = it.terms; [[it.p1, t[0]], [it.p2, t[1]]].forEach(([a, b]) => { if (Math.hypot(a.x - b.x, a.y - b.y) > 0.02) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X(a.x), Y(a.y)); ctx.lineTo(X(b.x), Y(b.y)); ctx.stroke(); } }); }
          E.sym(ctx, it.kind, X(cx0), Y(cy0), it.w * cell, { c: ink, lw, rot: it.rot, flip: it.flip, on: onv, glow: gl, gc: o.gc || (it.kind === "led" ? "#ff4d4d" : "#ffd23f"), label: it.label, lpos: o.lpos || (it.t === "at" ? "right" : undefined), size: cell * 0.3, lc: k.accent, std: o.std || d.std, pins: +o.pins || 8, name: o.value || it.label, fill: it.kind === "led" && gl > 0.05 ? rgba(o.gc || "#ff4d4d", 0.35 + 0.4 * gl) : undefined });
          ctx.restore();
        }
      });
      // current: dots travelling along each flow polyline (after the drawing is complete or at its `from` time)
      P.flows.forEach((f) => { const t0 = +f.opts.from || tm.fl, a = prog(T, t0, 0.6); if (a <= 0) return; let ps = f.ps.slice(); if (d.mode === "electron" || f.opts.electron) ps.reverse(); const seg = [], tot = ps.reduce((s, q, j) => { if (!j) return 0; const l = Math.hypot(X(q.x) - X(ps[j - 1].x), Y(q.y) - Y(ps[j - 1].y)); seg.push(l); return s + l; }, 0); if (tot < 1) return;
        const spc = 64 * u * Math.max(0.8, cell / (110 * u)), sp = 120 * u * (+f.opts.speed || 1), n = Math.max(2, Math.round(tot / spc)), col = f.opts.color === "good" ? k.good : f.opts.color === "ink" ? k.ink : k.accent2 || k.accent, bodies = P.items.filter((i) => i.t === "part" || i.t === "at").map((i) => ({ x: X(i.t === "part" ? i.mid.x : i.p.x), y: Y(i.t === "part" ? i.mid.y : i.p.y), r: i.w * cell * (i.t === "part" ? 0.27 : 0.42) }));
        for (let i = 0; i < n; i++) { let s = (((i * tot) / n + (T - t0) * sp) % tot + tot) % tot, j = 0; while (j < seg.length - 1 && s > seg[j]) { s -= seg[j]; j++; } const A2 = ps[j], B2 = ps[j + 1], fr = clamp(s / seg[j]), x = X(A2.x + (B2.x - A2.x) * fr), y = Y(A2.y + (B2.y - A2.y) * fr); let vis = 1; bodies.forEach((b) => { const dd = Math.hypot(x - b.x, y - b.y); if (dd < b.r) vis = Math.min(vis, 0.12 + 0.88 * (dd / b.r) ** 2); }); ctx.save(); ctx.globalAlpha *= a * vis; const rg = Math.max(3.4 * u, cell * 0.042), g = ctx.createRadialGradient(x, y, 0, x, y, rg * 3.2); g.addColorStop(0, rgba(col, 0.5)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - rg * 3.2, y - rg * 3.2, rg * 6.4, rg * 6.4); NS.circle(ctx, x, y, rg, col); ctx.restore(); } });
      // notes: the card is only as tall as its content and sits centred in its zone
      if (B && NP) { const sc2 = Math.min(1, (B.h - pad * 2) / Math.max(1, NP.tot)), chh = Math.min(B.h, NP.tot * sc2 + pad * 2), cy1 = B.y + (B.h - chh) / 2; kit.card(ctx, S, B.x, cy1, B.w, chh, { r: k.radius * u * 0.7 }); let y = cy1 + pad;
        pts.forEach((s, i) => { const a2 = prog(T, tm.pts0 + i * 1.2, 0.5); if (a2 > 0) U.bullet(ctx, S, s, B.x + pad, y + (1 - a2) * 12 * u, B.w - pad * 2, size * sc2, a2); y += (NP.ls[i].h + 16 * u) * sc2; }); }
    },
  });
})();
