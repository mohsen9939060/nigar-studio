/* Nigar Studio — scenes (4): quiz, mindmap, verse, timer, outro, canvas */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT;

  // ============================================================================ quiz
  const LETTERS = { fa: ["الف", "ب", "ج", "د", "ه", "و"], ku: ["ا", "ب", "ج", "د", "ه", "و"], en: ["A", "B", "C", "D", "E", "F"] };
  const quizT = (d) => { const n = (d.opts || []).filter(Boolean).length, think = Math.max(2, +d.time || 5), qs = 1.2 + n * 0.35; return { qs, think, rev: qs + think, end: qs + think + 0.4 + (d.expl ? 2.8 : 1.6) }; };
  NS.regScene("quiz", {
    icon: "?", grp: "learn", n: N("پرسش و پاسخ", "پرسیار و وەڵام", "Quiz"),
    def: () => ({ q: "", opts: ["", "", "", ""], ans: 0, time: 5, expl: "" }),
    fields: [F("q", "area", "پرسش", "پرسیار", "Question", { rows: 2 }), F("opts", "list", "گزینه‌ها", "هەڵبژاردەکان", "Options", { max: 6, add: () => "", of: "str" }), F("ans", "num", "شماره‌ی گزینه‌ی درست (از ۱)", "ژمارەی وەڵامی دروست", "Correct option number (from 1)", { oneBased: true, min: 1, max: 6 }), F("time", "num", "زمان فکر کردن (ثانیه)", "کاتی بیرکردنەوە", "Thinking time (s)", { min: 2, max: 30 }), F("expl", "area", "توضیح پاسخ", "ڕوونکردنەوە", "Explanation", { rows: 2 })],
    dur: (d) => quizT(d).end,
    label: (d) => NS.stripMarkup(d.q).slice(0, 40),
    cues: (d) => { const t = quizT(d), c = [{ t: 0.3, k: "whoosh" }]; for (let i = 0; i < Math.floor(t.think); i++) c.push({ t: t.qs + i, k: "tick" }); c.push({ t: t.rev, k: "ding" }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), opts = (d.opts || []).filter((o) => o !== undefined && o !== null && String(o).length), n = opts.length, tm = quizT(d), ans = clamp((+d.ans || 0), 0, n - 1);
      const qL = NS.fit(ctx, d.q || " ", W - M * 2, H * 0.24, (E.tall ? 74 : 72) * u, { fam: k.F.display, w: 700, lh: 1.3, min: 24 * u }); const qtop = M * (E.tall ? 1.5 : 0.9) + 40 * u;
      NS.drawLayout(ctx, qL, W / 2, qtop, { align: "center", color: k.ink, strong: k.accent, anim: NS.wordAnim(T, 0.1, S.es === "none" ? "none" : "rise", { u, step: 0.06 }) });
      const oy1 = H - M * 1.9, cols = E.tall || n <= 2 ? 1 : 2, rows = Math.ceil(n / cols), gap = 24 * u, ow = (W - M * 2 - gap * (cols - 1)) / cols, oh = Math.min(150 * u, (oy1 - (qtop + qL.h + 50 * u) - gap * (rows - 1)) / rows), oy0 = qtop + qL.h + 50 * u + Math.max(0, (oy1 - (qtop + qL.h + 50 * u) - rows * oh - gap * (rows - 1)) / 2) * 0.6, lett = LETTERS[S.lang] || LETTERS.en;
      const rv = prog(T, tm.rev, 0.5, ease.out);
      opts.forEach((o, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = M + c * (ow + gap), y = oy0 + r * (oh + gap), p = prog(T, 1.0 + i * 0.35, 0.6, ease.back); if (p <= 0) return;
        const good = i === ans; ctx.save(); ctx.globalAlpha *= clamp(p * 2); const sc = 0.9 + 0.1 * Math.min(1, p) + (good ? 0.03 * rv : 0); ctx.translate(x + ow / 2, y + oh / 2); ctx.scale(sc, sc); ctx.translate(-x - ow / 2, -y - oh / 2);
        if (rv > 0 && !good) ctx.globalAlpha *= 1 - 0.6 * rv;
        const fill = good && rv > 0 ? mix(k.surface, k.good, 0.2 * rv) : k.surface, stroke = good && rv > 0 ? k.good : k.line;
        NS.panel(ctx, x, y, ow, oh, k.radius * u * 0.55, { fill, stroke, lw: (good && rv > 0 ? 5 : 2) * u, shadow: { c: k.dark ? "rgba(0,0,0,.4)" : "rgba(20,30,60,.1)", b: 24 * u, y: 8 * u } });
        const bx = S.rtl ? x + ow - 56 * u : x + 56 * u; NS.circle(ctx, bx, y + oh / 2, 32 * u, good && rv > 0 ? k.good : rgba(k.accent, 0.16)); NS.text(ctx, good && rv > 0.5 ? "✓" : lett[i], bx, y + oh / 2 + 12 * u, 34 * u, { color: good && rv > 0 ? "#fff" : k.accent, fam: k.F.display, rtl: false });
        const L = NS.fit(ctx, String(o), ow - 150 * u, oh - 24 * u, 44 * u, { fam: k.F.body, w: 700, lh: 1.25, min: 14 * u }); NS.drawLayout(ctx, L, S.rtl ? x + ow - 110 * u : x + 110 * u, y + (oh - L.h) / 2, { align: "start", color: k.ink }); ctx.restore();
      });
      // countdown
      const ct = clamp((T - tm.qs) / tm.think), left = Math.ceil(tm.think * (1 - ct)); if (T >= tm.qs - 0.2 && rv < 1) { const R = 42 * u, cx = W / 2, cy = H - M * 0.95 - R * 0.2; ctx.save(); ctx.globalAlpha *= 1 - rv; NS.circle(ctx, cx, cy, R, null, rgba(k.accent, 0.2), 9 * u); ctx.strokeStyle = left <= 2 ? k.bad : k.accent; ctx.lineWidth = 9 * u; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (1 - ct) * Math.PI * 2); ctx.stroke(); NS.text(ctx, NS.digits(Math.max(0, left), S.lang), cx, cy + 14 * u, 42 * u, { color: k.ink, fam: k.F.display, rtl: false }); ctx.restore(); }
      if (d.expl && T > tm.rev + 0.3) { const ep = prog(T, tm.rev + 0.3, 0.6), L = NS.fit(ctx, d.expl, W - M * 2.4, M * 1.5, 36 * u, { fam: k.F.body, w: 400, lh: 1.35, min: 14 * u }); NS.drawLayout(ctx, L, W / 2, H - M * 0.55 - L.h, { align: "center", color: k.ink, strong: k.good, a: ep }); }
    },
  });

  // ============================================================================ mindmap
  NS.regScene("mindmap", {
    icon: "✺", grp: "learn", n: N("نقشه‌ی ذهنی", "نەخشەی بیر", "Mind map"),
    def: () => ({ center: "", branches: [{ t: "", kids: [""] }, { t: "", kids: [""] }, { t: "", kids: [""] }] }),
    fields: [F("center", "text", "موضوع مرکزی", "بابەتی ناوەند", "Central topic"), F("branches", "list", "شاخه‌ها", "لقەکان", "Branches", { max: 7, add: () => ({ t: "", kids: [""] }), of: [F("t", "text", "شاخه", "لق", "Branch"), F("kids", "list", "زیرشاخه‌ها", "ژێرلقەکان", "Sub-branches", { add: () => "", of: "str" })] })],
    dur: (d) => 3.5 + (d.branches || []).length * 1.0 + (d.branches || []).reduce((s, b) => s + (b.kids || []).length * 0.35, 0),
    label: (d) => NS.stripMarkup(d.center),
    cues: (d) => (d.branches || []).map((_, i) => ({ t: 1.0 + i * 0.8, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), br = (d.branches || []).filter((b) => b.t), n = br.length, cx = W / 2, cy = H / 2, rx = (W - M * 2) * (E.tall ? 0.26 : 0.27), ry = (H - M * 2) * (E.tall ? 0.27 : 0.24);
      const cp = prog(T, 0, 0.8, ease.back); const cs = NS.fitLine(ctx, d.center || " ", Math.min(W * 0.3, 420 * u), 56 * u, { fam: k.F.display, min: 20 * u }), cw = NS.measure(ctx, d.center || " ", 700, cs, k.F.display) + cs * 1.6, ch = cs * 2.2;
      const pos = br.map((b, i) => { const a = -Math.PI / 2 + (i / Math.max(1, n)) * Math.PI * 2 + (n % 2 ? 0 : Math.PI / n); return { a, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }; });
      pos.forEach((p, i) => { const gp = prog(T, 0.8 + i * 0.7, 0.7), col = [k.accent, k.accent2][i % 2] === k.accent ? NS.hslHex(NS.hue(i * 2 + 3), 62, k.dark ? 62 : 46) : NS.hslHex(NS.hue(i * 2 + 3), 62, k.dark ? 62 : 46); p.col = col;
        if (gp > 0) { ctx.save(); ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = 6 * u; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy); const mx = lerp(cx, p.x, 0.5), my = lerp(cy, p.y, 0.5); ctx.quadraticCurveTo(mx + (p.y - cy) * 0.12, my - (p.x - cx) * 0.12, lerp(cx, p.x, gp), lerp(cy, p.y, gp)); ctx.stroke(); ctx.restore(); } });
      ctx.save(); ctx.translate(cx, cy); ctx.scale(cp, cp); NS.panel(ctx, -cw / 2, -ch / 2, cw, ch, ch / 2, { fill: k.accent, shadow: { c: rgba(k.accent, 0.45), b: 40 * u, y: 10 * u } }); NS.text(ctx, d.center || "", 0, cs * 0.34, cs, { color: k.accentInk, fam: k.F.display }); ctx.restore();
      br.forEach((b, i) => {
        const p = pos[i], bp = prog(T, 1.0 + i * 0.7, 0.6, ease.back); if (bp <= 0) return; const fs = Math.min(50 * u, E.W / (n + 3) / 3.4 + 16 * u), tw = NS.measure(ctx, b.t, 700, fs, k.F.body) + fs * 1.6, th = fs * 2.1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(clamp(bp, 0, 1.1), clamp(bp, 0, 1.1)); NS.panel(ctx, -tw / 2, -th / 2, tw, th, th / 2, { fill: rgba(p.col, k.dark ? 0.28 : 0.16), stroke: p.col, lw: 4.5 * u }); NS.text(ctx, b.t, 0, fs * 0.34, fs, { color: k.ink, fam: k.F.body }); ctx.restore();
        const kids = (b.kids || []).filter(Boolean), dx = Math.cos(p.a), dy = Math.sin(p.a), side = Math.abs(dx) >= 0.35, ks = fs * 0.74, kh = ks * 1.95, gap2 = 12 * u;
        kids.forEach((kd, j) => {
          const kp = prog(T, 1.5 + i * 0.7 + j * 0.3, 0.5, ease.back); if (kp <= 0) return; const kw = NS.measure(ctx, kd, 400, ks, k.F.body) + ks * 1.4; let kx, ky;
          if (side) { kx = p.x + Math.sign(dx) * (tw / 2 + 34 * u + kw / 2); ky = p.y + (j - (kids.length - 1) / 2) * (kh + gap2); }
          else { kx = p.x; ky = p.y + Math.sign(dy) * (th / 2 + 36 * u + kh / 2 + j * (kh + gap2)); }
          kx = clamp(kx, M + kw / 2, W - M - kw / 2); ky = clamp(ky, M + kh / 2, H - M - kh / 2);
          ctx.save(); ctx.globalAlpha *= clamp(kp * 1.5); ctx.strokeStyle = rgba(p.col, 0.55); ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(kx, ky); ctx.stroke();
          ctx.translate(kx, ky); ctx.scale(clamp(kp, 0, 1.1), clamp(kp, 0, 1.1)); NS.panel(ctx, -kw / 2, -kh / 2, kw, kh, kh / 2, { fill: k.surface, stroke: rgba(p.col, 0.8), lw: 2.5 * u }); NS.text(ctx, kd, 0, ks * 0.34, ks, { color: k.ink, fam: k.F.body, w: 400 }); ctx.restore();
        });
      });
    },
  });

  // ============================================================================ verse (poem / lyrics / subtitles in two languages)
  NS.regScene("verse", {
    icon: "♪", grp: "text", n: N("شعر / ترانه", "شیعر / گۆرانی", "Poem / lyrics"),
    def: () => ({ title: "", poet: "", lines: [{ t: "", tr: "" }, { t: "", tr: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("poet", "text", "شاعر", "شاعیر", "Poet"), F("lines", "list", "مصرع‌ها", "دێڕەکان", "Lines", { add: () => ({ t: "", tr: "" }), of: [F("t", "text", "مصرع", "دێڕ", "Line"), F("tr", "text", "ترجمه (اختیاری)", "وەرگێڕان", "Translation (optional)")] })],
    dur: (d) => 2 + (d.lines || []).length * 1.8,
    label: (d) => NS.stripMarkup(d.title || (d.lines[0] && d.lines[0].t)),
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), lines = (d.lines || []).filter((l) => l.t), n = lines.length; if (!n) return;
      const hasT = lines.some((l) => l.tr), top = d.title ? M * (E.tall ? 1.6 : 1) + 90 * u : M, bot = H - M - (d.poet ? 70 * u : 0);
      if (d.title) NS.text(ctx, d.title, W / 2, M * (E.tall ? 1.6 : 1) + 50 * u, 60 * u, { color: k.accent, fam: k.F.display, a: prog(T, 0, 0.8) });
      const step = clamp((dur - 2) / n, 1, 3), rowH = (bot - top) / n; let size = Math.min(84 * u, rowH / (hasT ? 2.6 : 1.7)), maxW = W - M * 2.6;
      lines.forEach((l, i) => { const st = 0.7 + i * step, p = prog(T, st, 0.9), nxt = prog(T, 0.7 + (i + 1) * step, 0.6); if (p <= 0) return; const cy = top + rowH * (i + 0.5); ctx.save(); ctx.globalAlpha *= p * (1 - 0.5 * nxt); ctx.translate(0, (1 - p) * 26 * u);
        const L = NS.fit(ctx, l.t, maxW, rowH * (hasT ? 0.55 : 0.9), size, { fam: k.F.display, w: 700, lh: 1.35, min: 16 * u }); const tl = l.tr ? NS.fit(ctx, l.tr, maxW, rowH * 0.4, size * 0.55, { fam: k.F.body, w: 400, lh: 1.35, min: 12 * u }) : null; const tot = L.h + (tl ? tl.h + 6 * u : 0), y = cy - tot / 2;
        NS.drawLayout(ctx, L, W / 2, y, { align: "center", color: nxt > 0.5 ? k.ink : k.ink, strong: k.accent, shadow: k.dark && !nxt ? { c: rgba(k.accent, 0.35), b: 20 * u } : null }); if (tl) NS.drawLayout(ctx, tl, W / 2, y + L.h + 6 * u, { align: "center", color: k.muted }); ctx.restore(); });
      if (d.poet) NS.text(ctx, "— " + d.poet, W / 2, H - M * 0.8, 38 * u, { color: k.muted, fam: k.F.body, w: 400, a: prog(T, 1.0 + n * step * 0.5, 0.8) });
    },
  });

  // ============================================================================ timer
  NS.regScene("timer", {
    icon: "⏱", grp: "learn", n: N("شمارش معکوس", "ژمێرەری کات", "Countdown"),
    def: () => ({ title: "", sub: "", secs: 60 }),
    fields: [F("title", "text", "عنوان (مثلاً استراحت)", "ناونیشان", "Title (e.g. Break)"), F("sub", "text", "توضیح", "ڕوونکردنەوە", "Subtitle"), F("secs", "num", "ثانیه", "چرکە", "Seconds", { min: 3, max: 3600 })],
    dur: (d) => Math.max(3, +d.secs || 10) + 1,
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const s = Math.min(10, +d.secs || 10), out = []; for (let i = 0; i < s; i++) out.push({ t: (+d.secs || 10) + 0.5 - (s - i), k: "tick" }); return out; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), secs = Math.max(3, +d.secs || 10), left = Math.max(0, secs - Math.max(0, T - 0.5)), cx = W / 2, cy = H / 2 + (d.title ? 30 * u : 0), R = Math.min(W, H) * 0.3, frac = left / secs;
      if (d.title) { const L = NS.fit(ctx, d.title, W - M * 2, H * 0.15, 80 * u, { fam: k.F.display, w: 700, lh: 1.2, min: 24 * u }); NS.drawLayout(ctx, L, cx, M * 0.9 + (E.tall ? 40 * u : 0), { align: "center", color: k.ink, strong: k.accent, anim: NS.wordAnim(T, 0.1, "rise", { u }) }); }
      ctx.save(); ctx.globalAlpha *= prog(T, 0, 0.6); NS.circle(ctx, cx, cy, R, rgba(k.surface, 0.6), null); NS.circle(ctx, cx, cy, R, null, rgba(k.accent, 0.18), 22 * u); ctx.strokeStyle = frac < 0.15 ? k.bad : k.accent; ctx.lineWidth = 22 * u; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
      const sec = Math.ceil(left), mm = Math.floor(sec / 60), ss = sec % 60, txt = NS.digits(secs >= 60 ? `${mm}:${String(ss).padStart(2, "0")}` : String(sec), S.lang), pulse = 1 + 0.03 * Math.pow(1 - (left % 1), 6);
      NS.text(ctx, txt, cx, cy + R * 0.28, R * 0.85 * pulse, { color: k.ink, fam: k.F.display, rtl: false }); ctx.restore();
      if (d.sub) NS.text(ctx, d.sub, cx, cy + R + 70 * u, 44 * u, { color: k.muted, fam: k.F.body, w: 400, a: prog(T, 0.5, 0.6) });
    },
  });

  // ============================================================================ outro (thank you / call to action) with deterministic confetti
  NS.regScene("outro", {
    icon: "★", grp: "text", n: N("پایان", "کۆتایی", "Outro"),
    def: () => ({ title: "", sub: "", lines: [], handle: "", confetti: true }),
    fields: [F("title", "text", "عنوان (مثلاً ممنون!)", "ناونیشان", "Title (e.g. Thank you!)"), F("sub", "text", "زیرعنوان", "ژێرناونیشان", "Subtitle"), F("lines", "list", "پیوندها / تماس", "بەستەرەکان", "Links / contact", { add: () => "", of: "str" }), F("handle", "text", "شناسه (@نام)", "ناسنامە", "Handle (@name)"), F("confetti", "bool", "کانفتی", "کۆنفێتی", "Confetti")],
    dur: (d) => 4 + (d.lines || []).length * 0.4,
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: () => [{ t: 0.1, k: "tada" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), cx = W / 2, lines = (d.lines || []).filter(Boolean);
      if (d.confetti !== false) { const r = NS.rng(99), cols = [k.accent, k.accent2, k.good, NS.hslHex(300, 70, 60), NS.hslHex(48, 90, 55)]; ctx.save(); for (let i = 0; i < 70; i++) { const x0 = r(), sp = 0.5 + r() * 0.9, rot0 = r() * 6.28, rs = (r() - 0.5) * 8, w = (10 + r() * 16) * u, vx = (r() - 0.5) * 0.35, delay = r() * 0.5, tt = T - delay; if (tt < 0) continue; const y = -40 * u + tt * sp * H * 0.28 + 0.5 * 90 * u * tt * tt * 0.0, x = x0 * W + vx * tt * W * 0.2 + Math.sin(tt * 2 + i) * 24 * u; if (y > H + 40) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(rot0 + rs * tt); ctx.globalAlpha *= clamp(1 - (T - 3.5) / 1.5, 0, 1) * 0.9; ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-w / 2, -w / 4, w, w / 2); ctx.restore(); } ctx.restore(); }
      kit.ornament(ctx, cx, H / 2, Math.min(W, H) * 0.4, T, k, prog(T, 0, 1.2));
      const L = NS.fit(ctx, d.title || " ", W - M * 2.4, H * 0.28, (E.tall ? 150 : 170) * u, { fam: k.F.display, w: 700, lh: 1.25, min: 28 * u }), subL = d.sub ? NS.fit(ctx, d.sub, W - M * 3, H * 0.14, 54 * u, { fam: k.F.body, w: 400, lh: 1.4, min: 16 * u }) : null;
      const tot = L.h + (subL ? subL.h + 30 * u : 0) + (lines.length ? lines.length * 80 * u + 30 * u : 0) + (d.handle ? 90 * u : 0), top = Math.max(M, H / 2 - tot / 2);
      NS.drawLayout(ctx, L, cx, top, { align: "center", color: k.ink, strong: k.accent, anim: NS.wordAnim(T, 0.2, S.es === "none" ? "none" : "pop", { u, step: 0.12, dur: 0.7 }) });
      let y = top + L.h + 24 * u; if (subL) { NS.drawLayout(ctx, subL, cx, y, { align: "center", color: k.muted, anim: NS.wordAnim(T, 0.9, "fade", { step: 0.05 }) }); y += subL.h + 30 * u; }
      lines.forEach((l, i) => { const p = kit.stag(T, i, 1.2, 0.3); ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 20 * u); kit.pill(ctx, S, l, cx, y + 34 * u, 34 * u); ctx.restore(); y += 80 * u; });
      if (d.handle) { const p = prog(T, 1.6 + lines.length * 0.3, 0.7, ease.back); ctx.save(); ctx.translate(cx, y + 56 * u); ctx.scale(p, p); const w = NS.measure(ctx, d.handle, 700, 46 * u, k.F.body) + 80 * u; NS.panel(ctx, -w / 2, -42 * u, w, 84 * u, 42 * u, { fill: k.accent }); NS.text(ctx, d.handle, 0, 15 * u, 46 * u, { color: k.accentInk, fam: k.F.body }); ctx.restore(); }
    },
  });

  // ============================================================================ canvas: free layout of elements (positions in % of the frame)
  const COLORS = (k) => ({ ink: k.ink, muted: k.muted, accent: k.accent, accent2: k.accent2, good: k.good, bad: k.bad, surface: k.surface, white: "#ffffff", black: "#000000", none: null });
  NS.canvasColor = (k, c) => (c && c[0] === "#" ? c : COLORS(k)[c] || c || k.ink);
  NS.canvasEl = (kind) => ({ text: { k: "text", x: 20, y: 38, w: 60, h: 24, text: "متن / Text", fs: 7, color: "ink", al: "center", anim: "rise", delay: 0, dur: 0.6, rot: 0, op: 1 }, shape: { k: "shape", sh: "round", x: 35, y: 30, w: 30, h: 40, fill: "accent", stroke: "none", anim: "pop", delay: 0, dur: 0.6, rot: 0, op: 1 }, emoji: { k: "emoji", text: "⭐", x: 42, y: 38, w: 16, h: 24, fs: 14, anim: "pop", delay: 0, dur: 0.6, rot: 0, op: 1 }, image: { k: "image", asset: null, x: 25, y: 20, w: 50, h: 60, fit: "cover", anim: "fade", delay: 0, dur: 0.7, rot: 0, op: 1 }, line: { k: "line", x: 20, y: 50, w: 60, h: 0, stroke: "accent", sw: 1.2, arrow: true, anim: "slide", delay: 0, dur: 0.7, rot: 0, op: 1 } }[kind]);
  function shapePath(ctx, sh, x, y, w, h, r) {
    if (sh === "ellipse") { ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 6.283); } else if (sh === "round") NS.rr(ctx, x, y, w, h, r); else if (sh === "triangle") { ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); } else if (sh === "star") NS.star(ctx, x + w / 2, y + h / 2, Math.min(w, h) / 2, Math.min(w, h) / 4.2, 5); else if (sh === "diamond") { ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h / 2); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x, y + h / 2); ctx.closePath(); } else { ctx.beginPath(); ctx.rect(x, y, w, h); }
  }
  NS.regScene("canvas", {
    icon: "✥", grp: "free", n: N("بوم آزاد", "تابلۆی ئازاد", "Free canvas"),
    def: () => ({ els: [] }),
    fields: [F("els", "canvasels", "عناصر", "توخمەکان", "Elements")],
    dur: (d) => Math.max(3, 1.5 + Math.max(0, ...(d.els || []).map((e) => (e.delay || 0) + (e.dur || 0.6))) + 1.5),
    label: (d) => { const t = (d.els || []).find((e) => e.k === "text" && e.text); return t ? NS.stripMarkup(t.text).slice(0, 30) : ""; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, col = (c) => NS.canvasColor(k, c);
      (d.els || []).forEach((e) => {
        const p = prog(T, 0.3 + (e.delay || 0), e.dur || 0.6, e.anim === "pop" ? ease.back : ease.out); if (p <= 0.002) return;
        const x = (e.x / 100) * W, y = (e.y / 100) * H, w = (e.w / 100) * W, h = (e.h / 100) * H; ctx.save(); ctx.globalAlpha *= e.op ?? 1;
        ctx.translate(x + w / 2, y + h / 2); if (e.rot) ctx.rotate((e.rot * Math.PI) / 180); ctx.translate(-w / 2, -h / 2);
        if (NS.enter(ctx, p, e.anim || "fade", { u, dir: S.rtl ? "rtl" : "ltr", cx: w / 2, cy: h / 2 })) {
          if (e.k === "shape") { shapePath(ctx, e.sh || "round", 0, 0, w, h, k.radius * u * 0.6); if (col(e.fill)) { ctx.fillStyle = col(e.fill); ctx.fill(); } if (col(e.stroke)) { ctx.lineWidth = 4 * u; ctx.strokeStyle = col(e.stroke); ctx.stroke(); } }
          else if (e.k === "text") { const L = NS.fit(ctx, e.text || " ", w, h, (e.fs || 7) * (H / 100), { fam: e.mono ? k.F.mono : e.disp === false ? k.F.body : k.F.display, w: 700, lh: 1.3, min: 10 * u }), ty = h > L.h ? (h - L.h) / 2 : 0, al = e.al || "center"; NS.drawLayout(ctx, L, al === "center" ? w / 2 : (al === "start") === (L.dir === "rtl") ? w : 0, ty, { align: al, color: col(e.color), strong: k.accent, mark: rgba(k.accent2, 0.38), shadow: e.glow ? { c: rgba(k.accent, 0.6), b: 24 * u } : null }); }
          else if (e.k === "emoji") kit.icon(ctx, S, e.text, w / 2, h / 2, (e.fs || 14) * (H / 100));
          else if (e.k === "image") { const img = NS.img.get(e.asset); if (img) { ctx.save(); NS.rr(ctx, 0, 0, w, h, e.round ? k.radius * u * 0.6 : 0); ctx.clip(); NS.drawImage(ctx, img, 0, 0, w, h, e.fit || "cover"); ctx.restore(); } else { NS.panel(ctx, 0, 0, w, h, 12 * u, { fill: rgba(k.accent, 0.08), stroke: rgba(k.accent, 0.5), lw: 3 * u, dash: [12 * u, 8 * u] }); kit.icon(ctx, S, "🖼", w / 2, h / 2, Math.min(w, h) * 0.3, { a: 0.7 }); } }
          else if (e.k === "line") { const c = col(e.stroke) || k.accent, sw = (e.sw || 1) * u * 6, len = w * p; ctx.strokeStyle = c; ctx.lineWidth = sw; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(S.rtl && false ? w : 0, h / 2); ctx.lineTo(len, h / 2 + (h ? 0 : 0)); ctx.stroke(); if (e.arrow && p > 0.9) NS.arrowHead(ctx, len, h / 2, 0, sw * 3.2, c); }
        } ctx.restore();
      });
    },
  });
})();
