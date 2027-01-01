/* Nigar Studio — scenes (3): steps, timeline, chart, stats, table, code, formula */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT;
  const palette = (k, i) => [k.accent, k.accent2, NS.hslHex(NS.hue(i + 1), 62, k.dark ? 62 : 46), NS.hslHex(NS.hue(i + 4), 60, k.dark ? 64 : 44), NS.hslHex(NS.hue(i + 7), 58, k.dark ? 62 : 46)][i % 5] ;

  // ============================================================================ steps & timeline
  function track(ctx, S, T, items, o) {
    const { E, k } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), n = items.length; if (!n) return;
    const y0 = kit.heading(ctx, S, T, S.d.title), y1 = kit.bottom(E), tall = E.tall || n > 6 && !E.wide;
    const step = 0.45, timeOf = (i) => NS.revealAt(S.at, i, 0.7, step);
    // with marks the line grows up to each item as it appears
    const lp = !S.at ? prog(T, 0.5, Math.min(2.2, 0.6 + n * 0.45), ease.io) : items.slice(1).reduce((s, _, i) => s + prog(T, timeOf(i + 1) - 0.4, 0.4, ease.io), 0) / Math.max(1, n - 1);
    if (!tall) {
      const lineY = y0 + (y1 - y0) * (o.timeline ? 0.5 : 0.3), x0 = M, x1 = W - M, cw = (x1 - x0) / n;
      ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 8 * u; ctx.strokeStyle = rgba(k.accent, 0.18); ctx.beginPath(); ctx.moveTo(x0 + cw / 2, lineY); ctx.lineTo(x1 - cw / 2, lineY); ctx.stroke();
      const a = S.rtl ? x1 - cw / 2 : x0 + cw / 2, b = S.rtl ? x0 + cw / 2 : x1 - cw / 2; ctx.strokeStyle = k.accent; ctx.beginPath(); ctx.moveTo(a, lineY); ctx.lineTo(lerp(a, b, lp), lineY); ctx.stroke(); ctx.restore();
      items.forEach((it, i) => {
        const c = S.rtl ? n - 1 - i : i, cx = x0 + cw * (c + 0.5), p = prog(T, timeOf(i), 0.6, ease.back); if (p <= 0) return;
        const up = o.timeline && i % 2 === 0, r = 38 * u; ctx.save(); const sc = clamp(p, 0, 1.15); ctx.translate(cx, lineY); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(p * 2);
        NS.circle(ctx, 0, 0, r, [k.accent, k.accent2][i % 2]); NS.text(ctx, o.timeline ? "" : NS.digits(i + 1, S.lang), 0, 14 * u, 40 * u, { color: k.accentInk, fam: k.F.display, rtl: false }); if (o.timeline) NS.circle(ctx, 0, 0, 13 * u, k.accentInk); ctx.restore();
        const tp = prog(T, timeOf(i) + 0.2, 0.6); if (tp <= 0) return; ctx.save(); ctx.globalAlpha *= tp;
        const bw = cw - 24 * u, avail = o.timeline ? (y1 - y0) * 0.5 - 70 * u : y1 - lineY - 80 * u, hL = NS.fit(ctx, it.h || " ", bw, avail * 0.4, 54 * u, { fam: k.F.display, w: 700, lh: 1.25, min: 14 * u }), dL = it.d ? NS.fit(ctx, it.d, bw, avail - hL.h - 14 * u, 38 * u, { fam: k.F.body, w: 400, lh: 1.45, min: 11 * u }) : null;
        const when = it.when ? NS.fitLine(ctx, it.when, bw, 34 * u, { fam: k.F.body }) : 0;
        if (o.timeline) {
          const blockH = hL.h + (dL ? dL.h + 14 * u : 0) + (it.when ? 56 * u : 0), by = up ? lineY - 70 * u - blockH : lineY + 70 * u;
          let yy = by; if (it.when) { kit.pill(ctx, S, it.when, cx, yy + 20 * u, when, { fill: rgba(k.accent, 0.14), stroke: rgba(k.accent, 0.5), ink: k.ink }); yy += 56 * u; }
          NS.drawLayout(ctx, hL, cx, yy, { align: "center", color: k.ink, strong: k.accent }); if (dL) NS.drawLayout(ctx, dL, cx, yy + hL.h + 14 * u, { align: "center", color: k.muted });
          NS.line(ctx, cx, lineY + (up ? -r : r), cx, up ? lineY - 62 * u : lineY + 62 * u, rgba(k.accent, 0.5), 3 * u);
        } else { const by = lineY + 76 * u; NS.drawLayout(ctx, hL, cx, by, { align: "center", color: k.ink, strong: k.accent }); if (dL) NS.drawLayout(ctx, dL, cx, by + hL.h + 14 * u, { align: "center", color: k.muted }); }
        ctx.restore();
      });
    } else {
      const lx = S.rtl ? W - M - 38 * u : M + 38 * u, sg = kit.sign(S), rowH = (y1 - y0) / n, tx = lx + sg * 84 * u, tw = W - M * 2 - 84 * u;
      ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 8 * u; ctx.strokeStyle = rgba(k.accent, 0.18); ctx.beginPath(); ctx.moveTo(lx, y0 + rowH / 2); ctx.lineTo(lx, y1 - rowH / 2); ctx.stroke(); ctx.strokeStyle = k.accent; ctx.beginPath(); ctx.moveTo(lx, y0 + rowH / 2); ctx.lineTo(lx, lerp(y0 + rowH / 2, y1 - rowH / 2, lp)); ctx.stroke(); ctx.restore();
      items.forEach((it, i) => {
        const cy = y0 + rowH * (i + 0.5), p = prog(T, timeOf(i), 0.6, ease.back); if (p <= 0) return;
        ctx.save(); const sc = clamp(p, 0, 1.15); ctx.translate(lx, cy); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(p * 2); NS.circle(ctx, 0, 0, 34 * u, [k.accent, k.accent2][i % 2]); if (o.timeline) NS.circle(ctx, 0, 0, 11 * u, k.accentInk); else NS.text(ctx, NS.digits(i + 1, S.lang), 0, 13 * u, 36 * u, { color: k.accentInk, fam: k.F.display, rtl: false }); ctx.restore();
        const tp = prog(T, timeOf(i) + 0.2, 0.6); if (tp <= 0) return; ctx.save(); ctx.globalAlpha *= tp; ctx.translate(sg * (1 - tp) * -30 * u, 0);
        let yy = cy - rowH * 0.42; const hL = NS.fit(ctx, (it.when ? it.when + " — " : "") + (it.h || " "), tw, rowH * 0.45, 46 * u, { fam: k.F.display, w: 700, lh: 1.2, min: 14 * u }); NS.drawLayout(ctx, hL, tx, yy, { align: "start", color: k.ink, strong: k.accent });
        if (it.d) { const dL = NS.fit(ctx, it.d, tw, rowH * 0.5 - hL.h, 32 * u, { fam: k.F.body, w: 400, lh: 1.4, min: 11 * u }); NS.drawLayout(ctx, dL, tx, yy + hL.h + 4 * u, { align: "start", color: k.muted }); } ctx.restore();
      });
    }
  }
  NS.regScene("steps", {
    icon: "①", grp: "learn", n: N("مراحل", "هەنگاوەکان", "Steps"),
    def: () => ({ title: "", steps: [{ h: "", d: "" }, { h: "", d: "" }, { h: "", d: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("steps", "list", "مراحل", "هەنگاوەکان", "Steps", { add: () => ({ h: "", d: "" }), of: [F("h", "text", "عنوان", "ناونیشان", "Heading"), F("d", "area", "توضیح", "ڕوونکردنەوە", "Description", { rows: 2 })] })],
    dur: (d) => 2.6 + (d.steps || []).length * 1.1 + (d.steps || []).reduce((s, i) => s + NS.readSecs(i.d) * 0.3, 0),
    label: (d) => NS.stripMarkup(d.title || (d.steps[0] && d.steps[0].h)),
    cues: (d, dur, at) => (d.steps || []).map((_, i) => ({ t: NS.revealAt(at, i, 0.7, 0.45), k: "pop" })),
    render(ctx, T, S) { track(ctx, S, T, (S.d.steps || []).filter((s) => s.h || s.d), {}); },
  });
  NS.regScene("timeline", {
    icon: "⟷", grp: "learn", n: N("خط زمان", "هێڵی کات", "Timeline"),
    def: () => ({ title: "", events: [{ when: "", h: "", d: "" }, { when: "", h: "", d: "" }, { when: "", h: "", d: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("events", "list", "رویدادها", "ڕووداوەکان", "Events", { add: () => ({ when: "", h: "", d: "" }), of: [F("when", "text", "زمان", "کات", "When"), F("h", "text", "عنوان", "ناونیشان", "Heading"), F("d", "area", "توضیح", "ڕوونکردنەوە", "Description", { rows: 2 })] })],
    dur: (d) => 2.8 + (d.events || []).length * 1.2,
    label: (d) => NS.stripMarkup(d.title || (d.events[0] && d.events[0].h)),
    cues: (d, dur, at) => (d.events || []).map((_, i) => ({ t: NS.revealAt(at, i, 0.7, 0.45), k: "pop" })),
    render(ctx, T, S) { track(ctx, S, T, (S.d.events || []).filter((s) => s.h || s.d || s.when), { timeline: true }); },
  });

  // ============================================================================ chart
  const niceMax = (v) => { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
  const chartData = (d) => { const labels = (d.labels || []).map(String), series = (d.series || []).map((s) => ({ name: s.name || "", values: (s.values || []).map((v) => +v || 0), color: s.color })); return { labels, series }; };
  NS.regScene("chart", {
    icon: "▥", grp: "data", n: N("نمودار", "هێڵکاری", "Chart"),
    def: () => ({ title: "", type: "column", labels: ["A", "B", "C", "D"], series: [{ name: "", values: [30, 55, 42, 70] }], unit: "", legend: true, values: true, order: "auto", note: "" }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("type", "sel", "نوع نمودار", "جۆری هێڵکاری", "Chart type", { opts: OPT([["column", "ستونی", "ستوونی", "Column"], ["bar", "میله‌ای افقی", "ئاسۆیی", "Bar"], ["line", "خطی", "هێڵی", "Line"], ["area", "ناحیه‌ای", "ناوچەیی", "Area"], ["pie", "دایره‌ای", "بازنەیی", "Pie"], ["donut", "دونات", "دۆنات", "Donut"]]) }),
      F("chartdata", "chart", "داده‌ها", "داتا", "Data"), F("unit", "text", "واحد (مثلاً % یا $)", "یەکە", "Unit (e.g. % or $)"), F("values", "bool", "نمایش مقادیر", "نیشاندانی بەهاکان", "Show values"), F("legend", "bool", "راهنما", "ڕێنمایی", "Legend"),
      F("order", "sel", "ترتیب افقی", "ڕیزبەندی", "Horizontal order", { opts: OPT([["auto", "خودکار (زبان)", "خۆکار", "Auto (language)"], ["ltr", "چپ به راست", "چەپ بۆ ڕاست", "Left → right"], ["rtl", "راست به چپ", "ڕاست بۆ چەپ", "Right → left"]]) }), F("note", "text", "یادداشت زیر نمودار", "تێبینی", "Note below")],
    dur: (d) => 4.5 + Math.min(3, (d.labels || []).length * 0.25),
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: () => [{ t: 0.6, k: "swell" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), { labels, series } = chartData(d); if (!labels.length || !series.length) return;
      const y0 = kit.heading(ctx, S, T, d.title), multi = series.length > 1, legendH = d.legend !== false && (multi || ["pie", "donut"].includes(d.type)) ? 70 * u : 0, noteH = d.note ? 60 * u : 0;
      const px0 = M, px1 = W - M, py0 = y0, py1 = kit.bottom(E) - legendH - noteH, type = d.type || "column", flip = d.order === "rtl" || (d.order !== "ltr" && S.rtl), unit = d.unit || "";
      const fmt = (v) => kit.d(S, NS.num(v, S.lang, { group: false })) + unit, lbl = Math.min(34 * u, (px1 - px0) / Math.max(4, labels.length) / 3.2 + 12 * u);
      const col = (si, i) => (series[si].color || palette(k, si));
      const gp = prog(T, 0.5, 1.6, ease.out);
      if (type === "pie" || type === "donut") {
        const vals = series[0].values.slice(0, labels.length), tot = vals.reduce((a, b) => a + Math.max(0, b), 0) || 1, R = Math.min(px1 - px0, py1 - py0) / 2 * 0.92, cx = E.wide ? (S.rtl ? px1 - R - 20 * u : px0 + R + 20 * u) : (px0 + px1) / 2, cy = E.wide ? (py0 + py1) / 2 : py0 + R + 10 * u;
        let a0 = -Math.PI / 2; const sweepAll = gp * Math.PI * 2;
        vals.forEach((v, i) => { const sw = (Math.max(0, v) / tot) * Math.PI * 2, from = a0 - -0, drawn = clamp((sweepAll - (a0 + Math.PI / 2)) / sw, 0, 1) * sw; if (drawn > 0) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a0 + drawn); ctx.closePath(); ctx.fillStyle = palette(k, i); ctx.fill(); ctx.strokeStyle = k.bg[0]; ctx.lineWidth = 4 * u; ctx.stroke(); if (drawn >= sw * 0.98 && d.values !== false && sw > 0.25) { const am = a0 + sw / 2; NS.text(ctx, fmt(Math.round(v / tot * 1000) / 10).replace(unit, "") + "%", cx + Math.cos(am) * R * (type === "donut" ? 0.78 : 0.66), cy + Math.sin(am) * R * (type === "donut" ? 0.78 : 0.66) + 10 * u, 30 * u, { color: NS.readable("#fff", palette(k, i), 3), fam: k.F.body, a: prog(T, 1.8, 0.5) }); } } a0 += sw; });
        if (type === "donut") { NS.circle(ctx, cx, cy, R * 0.52, k.bg[0]); NS.text(ctx, fmt(tot), cx, cy + 16 * u, 56 * u * (R / (300 * u)) ** 0.5, { color: k.ink, fam: k.F.display, a: prog(T, 1.2, 0.6) }); }
        if (E.wide) { const lx = S.rtl ? px0 + 20 * u : px1 - 20 * u; labels.forEach((l, i) => { const p = kit.stag(T, i, 1.0, 0.18); if (p <= 0) return; const yy = cy - (labels.length * 62 * u) / 2 + i * 62 * u + 30 * u; ctx.save(); ctx.globalAlpha *= p; const bx = S.rtl ? lx : lx - 360 * u; NS.rr(ctx, S.rtl ? lx + 330 * u : lx, yy - 14 * u, 24 * u, 24 * u, 6 * u); ctx.fillStyle = palette(k, i); ctx.fill(); NS.text(ctx, l + "  " + fmt(vals[i] || 0), S.rtl ? lx + 322 * u : lx - 10 * u + 0, yy + 8 * u, 34 * u, { color: k.ink, fam: k.F.body, w: 400, align: S.rtl ? "right" : "right" }); ctx.restore(); }); }
        else legend(ctx, S, T, labels, (i) => palette(k, i), py1 + 30 * u, px0, px1);
      } else if (type === "bar") {
        const max = niceMax(Math.max(...series.flatMap((s) => s.values), 1)), lw = Math.min(280 * u, (px1 - px0) * 0.28), ax = S.rtl ? px1 - lw : px0 + lw, aw = px1 - px0 - lw - 20 * u, rowH = (py1 - py0) / labels.length, bh = Math.min(70 * u, (rowH * 0.8) / series.length);
        for (let g = 0; g <= 4; g++) { const gx = S.rtl ? ax - (g / 4) * aw : ax + (g / 4) * aw; NS.line(ctx, gx, py0, gx, py1, rgba(k.ink, 0.1), 2 * u); NS.text(ctx, kit.d(S, NS.num(max * g / 4, S.lang, { group: false })), gx, py1 + 26 * u, 24 * u, { color: k.muted, fam: k.F.body, w: 400, rtl: false }); }
        labels.forEach((l, i) => { const cy = py0 + rowH * (i + 0.5), lp = kit.stag(T, i, 0.4, 0.1); NS.text(ctx, l, S.rtl ? px1 : px0, cy + 10 * u, lbl, { color: k.ink, fam: k.F.body, align: S.rtl ? "right" : "left", a: lp });
          series.forEach((s, si) => { const v = s.values[i] || 0, p = prog(T, 0.6 + i * 0.1, 1.0, ease.out), w = (v / max) * aw * p, y = cy - (series.length * bh) / 2 + si * bh; ctx.fillStyle = col(si, i); NS.rr(ctx, S.rtl ? ax - w : ax, y + 3 * u, Math.max(0.1, w), bh - 6 * u, 8 * u); ctx.fill(); if (d.values !== false && p > 0.7) NS.text(ctx, fmt(v), S.rtl ? ax - w - 12 * u : ax + w + 12 * u, y + bh / 2 + 10 * u, 30 * u, { color: k.ink, fam: k.F.body, align: S.rtl ? "right" : "left", a: (p - 0.7) / 0.3 }); }); });
        if (legendH) legend(ctx, S, T, series.map((s) => s.name), (i) => col(i), py1 + 60 * u, px0, px1);
      } else {
        const max = niceMax(Math.max(...series.flatMap((s) => s.values), 1)), ax0 = px0 + 70 * u, ax1 = px1, plotH = py1 - py0 - 50 * u, base = py0 + plotH, n = labels.length, cw = (ax1 - ax0) / n;
        for (let g = 0; g <= 4; g++) { const gy = base - (g / 4) * plotH; NS.line(ctx, ax0, gy, ax1, gy, rgba(k.ink, g ? 0.1 : 0.35), g ? 2 * u : 3 * u); NS.text(ctx, kit.d(S, NS.num(max * g / 4, S.lang, { group: false })), S.rtl ? ax1 + 0 : ax0 - 10 * u, gy + 8 * u, 24 * u, { color: k.muted, fam: k.F.body, w: 400, align: S.rtl ? "left" : "right", rtl: false, a: 0 + 1 }); }
        const X = (i) => ax0 + cw * ((flip ? n - 1 - i : i) + 0.5);
        labels.forEach((l, i) => NS.text(ctx, l, X(i), base + 42 * u, lbl, { color: k.ink, fam: k.F.body, a: kit.stag(T, i, 0.4, 0.08) }));
        if (type === "column") {
          const bw = Math.min(110 * u, (cw * 0.72) / series.length);
          series.forEach((s, si) => s.values.slice(0, n).forEach((v, i) => { const p = prog(T, 0.6 + i * 0.09 + si * 0.05, 0.9, ease.out), h = (v / max) * plotH * p, x = X(i) - (series.length * bw) / 2 + si * bw; ctx.fillStyle = col(si, i); NS.rr(ctx, x + 3 * u, base - h, bw - 6 * u, Math.max(0.1, h), Math.min(10 * u, bw / 3)); ctx.fill(); if (d.values !== false && p > 0.75) NS.text(ctx, fmt(v), x + bw / 2, base - h - 14 * u, Math.min(32 * u, bw * 0.4 + 6 * u), { color: k.ink, fam: k.F.body, a: (p - 0.75) / 0.25 }); }));
        } else series.forEach((s, si) => {
          const pts = s.values.slice(0, n).map((v, i) => [X(i), base - (v / max) * plotH]); if (pts.length < 2) return;
          const sorted = flip ? pts.slice().reverse() : pts, tot = sorted.length - 1, drawTo = gp * tot; ctx.save(); const c = col(si);
          const pathTo = (m) => { ctx.beginPath(); ctx.moveTo(sorted[0][0], sorted[0][1]); for (let i = 1; i <= Math.floor(m); i++) ctx.lineTo(sorted[i][0], sorted[i][1]); const f = m - Math.floor(m); if (f > 0 && Math.floor(m) < tot) { const a = sorted[Math.floor(m)], b = sorted[Math.floor(m) + 1]; ctx.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } };
          if (type === "area") { pathTo(drawTo); const lx = ctx.__lx; const last = Math.min(drawTo, tot), fx = last >= tot ? sorted[tot][0] : lerp(sorted[Math.floor(last)][0], sorted[Math.min(tot, Math.floor(last) + 1)][0], last - Math.floor(last)); ctx.lineTo(fx, base); ctx.lineTo(sorted[0][0], base); ctx.closePath(); const g = ctx.createLinearGradient(0, py0, 0, base); g.addColorStop(0, rgba(c, 0.45)); g.addColorStop(1, rgba(c, 0.02)); ctx.fillStyle = g; ctx.fill(); }
          pathTo(drawTo); ctx.strokeStyle = c; ctx.lineWidth = 7 * u; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
          sorted.forEach((p, i) => { if (i > drawTo) return; NS.circle(ctx, p[0], p[1], 11 * u, k.bg[0], c, 5 * u); if (d.values !== false && series.length === 1) { const v = s.values[flip ? tot - i : i]; NS.text(ctx, fmt(v), p[0], p[1] - 26 * u, 28 * u, { color: k.ink, fam: k.F.body, a: clamp((gp * tot - i) * 2) }); } }); ctx.restore();
        });
        if (legendH) legend(ctx, S, T, series.map((s) => s.name), (i) => col(i), py1 + 20 * u, px0, px1);
      }
      if (d.note) NS.text(ctx, d.note, W / 2, kit.bottom(E) - 8 * u, 32 * u, { color: k.muted, fam: k.F.body, w: 400, a: prog(T, 1.5, 0.6) });
    },
  });
  function legend(ctx, S, T, names, colorOf, y, x0, x1) {
    const { k, E } = S, u = E.u, sz = 30 * u, items = names.map((n) => ({ n, w: NS.measure(ctx, n, 400, sz, k.F.body) + 56 * u })), tot = items.reduce((a, b) => a + b.w, 0); let x = (x0 + x1) / 2 - tot / 2;
    if (S.rtl) x = (x0 + x1) / 2 + tot / 2;
    items.forEach((it, i) => { const p = kit.stag(T, i, 1.2, 0.12); ctx.save(); ctx.globalAlpha *= p; const bx = S.rtl ? x - 22 * u : x; NS.rr(ctx, bx, y - 10 * u, 22 * u, 22 * u, 6 * u); ctx.fillStyle = colorOf(i); ctx.fill(); NS.text(ctx, it.n, S.rtl ? x - 34 * u : x + 34 * u, y + 10 * u, sz, { color: k.ink, fam: k.F.body, w: 400, align: S.rtl ? "right" : "left" }); ctx.restore(); x += (S.rtl ? -1 : 1) * it.w; });
  }

  // ============================================================================ stats
  NS.regScene("stats", {
    icon: "%", grp: "data", n: N("اعداد کلیدی", "ژمارە سەرەکییەکان", "Key numbers"),
    def: () => ({ title: "", style: "big", items: [{ v: 100, pre: "", suf: "%", l: "", i: "📈" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("style", "sel", "سبک", "شێواز", "Style", { opts: OPT([["big", "عدد بزرگ", "ژمارەی گەورە", "Big number"], ["ring", "حلقه‌ی پیشرفت", "بازنەی پێشکەوتن", "Progress ring"], ["bar", "نوار پیشرفت", "هێڵی پێشکەوتن", "Progress bar"]]) }),
      F("items", "list", "اعداد", "ژمارەکان", "Numbers", { max: 4, add: () => ({ v: 50, pre: "", suf: "%", l: "", i: "⭐" }), of: [F("v", "num", "مقدار", "بەها", "Value"), F("pre", "text", "پیشوند", "پێشگر", "Prefix"), F("suf", "text", "پسوند", "پاشگر", "Suffix"), F("l", "text", "برچسب", "لەیبڵ", "Label"), F("i", "emoji", "آیکن", "ئایکۆن", "Icon")] })],
    dur: (d) => 4 + (d.items || []).length * 0.5,
    label: (d) => NS.stripMarkup(d.title || (d.items[0] && d.items[0].l)),
    cues: (d) => (d.items || []).map((_, i) => ({ t: 0.7 + i * 0.3, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), items = (d.items || []).slice(0, 4), n = items.length; if (!n) return;
      const y0 = kit.heading(ctx, S, T, d.title), y1 = kit.bottom(E), style = d.style || "big", cols = E.tall ? 1 : n <= 2 ? n : n === 3 ? 3 : 2, rows = Math.ceil(n / cols), gap = 30 * u;
      const cw = Math.min(520 * u, (W - M * 2 - gap * (cols - 1)) / cols), totW = cols * cw + (cols - 1) * gap, chh = Math.min(E.tall ? 400 * u : 520 * u, (y1 - y0 - gap * (rows - 1)) / rows), oy = y0 + Math.max(0, (y1 - y0 - rows * chh - (rows - 1) * gap) / 2) * 0.7, ox = (W - totW) / 2;
      items.forEach((it, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = ox + c * (cw + gap), y = oy + r * (chh + gap), p = kit.stag(T, i, 0.5, 0.3, 0.7); if (p <= 0) return;
        ctx.save(); if (kit.in(ctx, S, p, { cx: x + cw / 2, cy: y + chh / 2 })) {
          kit.card(ctx, S, x, y, cw, chh, { r: k.radius * u * 0.9 }); const cp = prog(T, 0.9 + i * 0.3, 1.6, ease.out), v = (+it.v || 0) * cp, hue = [k.accent, k.accent2][i % 2], dec = Number.isInteger(+it.v) ? 0 : 1;
          const txt = (it.pre || "") + NS.num(v, S.lang, { dec }) + (it.suf || ""); if (it.i && style !== "ring") kit.icon(ctx, S, it.i, x + cw / 2, y + chh * 0.2, chh * 0.17);
          if (style === "ring") { const R = Math.min(cw, chh) * 0.3, cy = y + chh * 0.42; NS.circle(ctx, x + cw / 2, cy, R, null, rgba(hue, 0.18), R * 0.22); ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = hue; ctx.lineWidth = R * 0.22; ctx.beginPath(); ctx.arc(x + cw / 2, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp((+it.v || 0) / 100) * cp); ctx.stroke(); ctx.restore(); NS.text(ctx, txt, x + cw / 2, cy + R * 0.2, NS.fitLine(ctx, txt, R * 1.5, R * 0.62, { fam: k.F.display }), { color: k.ink, fam: k.F.display, rtl: false }); if (it.l) NS.text(ctx, it.l, x + cw / 2, y + chh - 40 * u, NS.fitLine(ctx, it.l, cw - 40 * u, 40 * u, { fam: k.F.body }), { color: k.muted, fam: k.F.body, w: 400 }); }
          else { const fs = NS.fitLine(ctx, txt, cw - 50 * u, (style === "bar" ? 110 : 150) * u, { fam: k.F.display, min: 30 * u }); NS.text(ctx, txt, x + cw / 2, y + chh * (style === "bar" ? 0.5 : 0.56), fs, { color: hue, fam: k.F.display, rtl: false, shadow: k.dark ? { c: rgba(hue, 0.5), b: 24 * u } : null });
            if (style === "bar") { const bx = x + 40 * u, bw = cw - 80 * u, by = y + chh * 0.66; NS.rr(ctx, bx, by, bw, 22 * u, 11 * u); ctx.fillStyle = rgba(hue, 0.18); ctx.fill(); const w = bw * clamp((+it.v || 0) / 100) * cp; if (w > 1) { NS.rr(ctx, S.rtl ? bx + bw - w : bx, by, w, 22 * u, 11 * u); ctx.fillStyle = hue; ctx.fill(); } }
            if (it.l) { const L = NS.fit(ctx, it.l, cw - 60 * u, chh * 0.22, 40 * u, { fam: k.F.body, w: 400, lh: 1.3, min: 14 * u }); NS.drawLayout(ctx, L, x + cw / 2, y + chh - L.h - 36 * u, { align: "center", color: k.muted }); } }
        } ctx.restore();
      });
    },
  });

  // ============================================================================ table
  NS.regScene("table", {
    icon: "▤", grp: "data", n: N("جدول", "خشتە", "Table"),
    def: () => ({ title: "", head: ["", "", ""], rows: [["", "", ""], ["", "", ""]], zebra: true }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("tabledata", "table", "جدول", "خشتە", "Table"), F("zebra", "bool", "ردیف‌های راه‌راه", "ڕیزی ڕێڕەو", "Striped rows")],
    dur: (d) => 3 + (d.rows || []).length * 0.7,
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => (d.rows || []).map((_, i) => ({ t: 0.9 + i * 0.35, k: "tick" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, M = kit.M(E), head = d.head || [], rows = d.rows || [], nc = Math.max(head.length, ...rows.map((r) => r.length), 1), y0 = kit.heading(ctx, S, T, d.title), y1 = kit.bottom(E);
      const tw = W - M * 2, nr = rows.length + 1; let fs = Math.min(46 * u, (y1 - y0) / nr / 1.6);
      const cell = (r, c) => String((r && r[c]) ?? ""), wid = []; for (let c = 0; c < nc; c++) { let m = NS.measure(ctx, cell(head, c), 700, fs, k.F.body); rows.forEach((r) => { m = Math.max(m, NS.measure(ctx, cell(r, c), 400, fs, k.F.body)); }); wid.push(m + fs * 1.4); }
      let sum = wid.reduce((a, b) => a + b, 0); if (sum > tw) { const s = tw / sum; fs *= s; wid.forEach((w, i) => (wid[i] = w * s)); sum = tw; } else { const extra = (tw - sum) / nc; wid.forEach((w, i) => (wid[i] = w + extra)); sum = tw; }
      const rh = Math.min(fs * 1.9, (y1 - y0) / nr), x0 = M, hp = prog(T, 0.3, 0.6);
      const colX = (c) => { let x = x0; if (S.rtl) { let a = 0; for (let i = 0; i < c; i++) a += wid[i]; return x0 + tw - a - wid[c]; } for (let i = 0; i < c; i++) x += wid[i]; return x; };
      ctx.save(); ctx.globalAlpha *= hp; kit.card(ctx, S, x0, y0, tw, rh * nr, { r: k.radius * u * 0.5 }); NS.panel(ctx, x0, y0, tw, rh, k.radius * u * 0.5, { fill: k.accent }); ctx.fillStyle = k.accent; ctx.fillRect(x0, y0 + rh / 2, tw, rh / 2);
      for (let c = 0; c < nc; c++) NS.text(ctx, cell(head, c), colX(c) + wid[c] / 2, y0 + rh / 2 + fs * 0.34, fs, { color: k.accentInk, fam: k.F.body }); ctx.restore();
      rows.forEach((r, i) => { const p = kit.stag(T, i, 0.9, 0.35, 0.5); if (p <= 0) return; const y = y0 + rh * (i + 1); ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 20 * u); if (d.zebra !== false && i % 2) { ctx.fillStyle = rgba(k.accent, k.dark ? 0.08 : 0.06); ctx.fillRect(x0 + 2 * u, y, tw - 4 * u, rh); } NS.line(ctx, x0 + 14 * u, y, x0 + tw - 14 * u, y, rgba(k.ink, 0.08), 2 * u); for (let c = 0; c < nc; c++) NS.text(ctx, cell(r, c), colX(c) + wid[c] / 2, y + rh / 2 + fs * 0.34, fs, { color: k.ink, fam: k.F.body, w: c === 0 ? 700 : 400 }); ctx.restore(); });
    },
  });

  // ============================================================================ code
  const KW = {
    js: "const let var function return if else for while do switch case break continue new class extends import from export default async await try catch finally throw typeof instanceof in of this null undefined true false yield static get set",
    py: "def return if elif else for while in not and or is import from as class try except finally raise with lambda pass break continue None True False yield global async await self print",
    c: "int long short char float double void unsigned signed const static struct enum union typedef return if else for while do switch case break continue sizeof new delete class public private protected namespace using template this null true false bool string var final override interface extends implements package import try catch throw throws finally",
    sql: "select from where group by order having join left right inner outer on as and or not in is null insert into values update set delete create table alter drop index limit offset distinct union all case when then else end like between count sum avg min max primary key foreign references",
    bash: "if then else elif fi for do done while case esac function in echo cd ls cat grep sed awk export source sudo apt pip npm git python node mkdir rm cp mv chmod return exit",
    css: "", html: "", json: "true false null",
  };
  const ALIAS = { javascript: "js", ts: "js", typescript: "js", jsx: "js", python: "py", java: "c", cpp: "c", "c++": "c", cs: "c", csharp: "c", go: "c", rust: "c", php: "c", sh: "bash", shell: "bash", htm: "html", xml: "html" };
  const HLC = {};
  function tokenize(code, lang) {
    lang = ALIAS[lang] || lang || "js"; const key = lang + "\u0001" + code; if (HLC[key]) return HLC[key];
    if (lang === "diff") { const o = code.split("\n").map((l) => [{ t: l, c: /^\+\+\+|^---/.test(l) ? "hunk" : l[0] === "+" ? "add" : l[0] === "-" ? "del" : /^@@/.test(l) ? "hunk" : "p" }]); return (HLC[key] = o); }
    const kw = new Set((KW[lang] || KW.c).split(" ")), hash = lang === "py" || lang === "bash", out = [];
    code.split("\n").forEach((line) => {
      const toks = []; let i = 0; const push = (t, c) => t && toks.push({ t, c });
      while (i < line.length) {
        const ch = line[i], rest = line.slice(i);
        if (lang === "html" && ch === "<") { const m = rest.match(/^<\/?[\w-]*|^<!--.*?-->/); if (m) { push(m[0], m[0].startsWith("<!") ? "com" : "kw"); i += m[0].length; continue; } }
        if (lang === "html" && ch === ">") { push(">", "kw"); i++; continue; }
        if ((hash && ch === "#") || rest.startsWith("//") || (lang === "sql" && rest.startsWith("--")) || (lang === "css" && rest.startsWith("/*"))) { push(rest, "com"); break; }
        let m;
        if ((m = rest.match(/^("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)/))) { push(m[0], "str"); i += m[0].length; continue; }
        if ((m = rest.match(/^\d+(\.\d+)?/)) && !/\w/.test(line[i - 1] || "")) { push(m[0], "num"); i += m[0].length; continue; }
        if ((m = rest.match(/^[A-Za-z_$@][\w$-]*/))) { const w = m[0], nx = line.slice(i + w.length).match(/^\s*\(/), lw = lang === "sql" ? w.toLowerCase() : w; push(w, kw.has(lw) ? "kw" : lang === "css" && /^[a-z-]+$/.test(w) && /^\s*:/.test(line.slice(i + w.length)) ? "fn" : nx ? "fn" : lang === "json" && /^\s*:/.test(line.slice(i + w.length)) ? "fn" : /^[A-Z]/.test(w) ? "typ" : "p"); i += w.length; continue; }
        if (/[=+\-*/<>!&|%^~?:]/.test(ch)) { push(ch, "op"); i++; continue; }
        push(ch, "p"); i++;
      }
      out.push(toks);
    });
    return (HLC[key] = out);
  }
  NS.tokenizeCode = tokenize;
  const hlLines = (s) => { const set = new Set(); String(s || "").split(",").forEach((p) => { const m = p.trim().match(/^(\d+)(?:-(\d+))?$/); if (m) for (let i = +m[1]; i <= +(m[2] || m[1]); i++) set.add(i); }); return set; };
  NS.regScene("code", {
    icon: "</>", grp: "it", n: N("کد", "کۆد", "Code"),
    def: () => ({ title: "main.py", lang: "python", code: "print('Hello')", hl: "", type: true, note: "" }),
    fields: [F("title", "text", "نام فایل", "ناوی فایل", "File name"), F("lang", "sel", "زبان", "زمان", "Language", { opts: OPT([["python", "Python", "Python", "Python"], ["js", "JavaScript", "JavaScript", "JavaScript"], ["html", "HTML", "HTML", "HTML"], ["css", "CSS", "CSS", "CSS"], ["sql", "SQL", "SQL", "SQL"], ["bash", "Bash", "Bash", "Bash"], ["json", "JSON", "JSON", "JSON"], ["c", "C / Java / C#", "C / Java / C#", "C / Java / C#"], ["diff", "تفاوت (diff / git)", "جیاوازی (diff / git)", "Diff (git changes)"]]) }),
      F("code", "code", "کد", "کۆد", "Code", { rows: 8 }), F("hl", "text", "خط‌های برجسته (مثلاً 2-4,7)", "هێڵە دیارەکان (٢-٤,٧)", "Highlight lines (e.g. 2-4,7)"), F("type", "bool", "انیمیشن تایپ", "ئەنیمەیشنی نووسین", "Typing animation"), F("note", "text", "توضیح زیر کد", "ڕوونکردنەوە", "Note below the code")],
    dur: (d) => 2.4 + Math.min(35, (d.code || "").length / (26 * NS.TYPE_RATE)) + ((d.code || "").split("\n").length > 0 && d.hl ? 1.5 : 0.8),
    label: (d) => d.title || (d.code || "").split("\n")[0].slice(0, 30),
    cues: (d, dur) => { const n = Math.min(40, Math.floor((d.code || "").length / 14)), tm = Math.min(35, (d.code || "").length / (26 * NS.TYPE_RATE)); return d.type === false ? [] : Array.from({ length: n }, (_, i) => ({ t: 0.9 + (i / Math.max(1, n)) * tm, k: "key" })); },
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), lines = tokenize(d.code || "", d.lang), hl = hlLines(d.hl), mono = NS.stack("mono"), total = (d.code || "").length;
      const noteH = d.note ? 90 * u : 0, bx = M, bw = W - M * 2, barH = 64 * u, pad = 34 * u, maxBh = H - M * 1.8 - noteH, nLines = Math.max(1, lines.length), want = barH + pad * 2 + nLines * 46 * u * 1.5, bh = Math.min(maxBh, Math.max(want, maxBh * 0.45)), by = (H - bh - noteH) / 2;
      const maxLen = Math.max(8, ...lines.map((l) => l.reduce((s, t) => s + t.t.length, 0))), gut = 70 * u;
      let fs = Math.min(46 * u, (bh - barH - pad * 2) / Math.max(1, lines.length) / 1.5, (bw - gut - pad * 2) / (maxLen * 0.61)); fs = Math.max(fs, 12 * u);
      const p = prog(T, 0, 0.7, ease.expo), dark = true, bg = "#0e1422", fg = "#d6deeb", cm = { add: "#a5e075", del: "#ff8aa0", hunk: "#7fdbca", kw: "#c792ea", str: "#addb67", num: "#f78c6c", com: "#637799", fn: "#82aaff", op: "#7fdbca", typ: "#ffcb6b", p: fg };
      ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 40 * u);
      NS.panel(ctx, bx, by, bw, bh, 22 * u, { fill: bg, stroke: "rgba(255,255,255,.1)", lw: 2 * u, shadow: { c: "rgba(0,0,0,.45)", b: 50 * u, y: 20 * u } });
      ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(bx + 2 * u, by + 2 * u, bw - 4 * u, barH); ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => NS.circle(ctx, bx + 36 * u + i * 30 * u, by + barH / 2, 9 * u, c));
      NS.text(ctx, d.title || "", bx + bw / 2, by + barH / 2 + 9 * u, 26 * u, { color: "rgba(214,222,235,.7)", fam: mono, w: 400, rtl: false });
      const typed = d.type === false ? total : Math.floor(prog(T, 0.9, Math.min(35, total / (26 * NS.TYPE_RATE)) + 0.01, ease.lin) * total), done = typed >= total, lh = fs * 1.5, y0 = by + barH + pad;
      const focus = hl.size && done ? prog(T, 0.9 + Math.min(35, total / (26 * NS.TYPE_RATE)) + 0.2, 0.6) : 0; let count = 0;
      ctx.font = NS.fontStr(400, fs, mono); ctx.direction = "ltr"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; const cw = ctx.measureText("M").width;
      lines.forEach((toks, li) => {
        const lineLen = toks.reduce((s, t) => s + t.t.length, 0), y = y0 + li * lh, isHl = hl.has(li + 1);
        if (count > typed) return; ctx.save(); if (focus && hl.size && !isHl) ctx.globalAlpha *= 1 - 0.65 * focus;
        if (toks[0] && (toks[0].c === "add" || toks[0].c === "del")) { ctx.fillStyle = toks[0].c === "add" ? "rgba(86,211,100,.14)" : "rgba(255,107,129,.14)"; ctx.fillRect(bx + 4 * u, y - 4 * u, bw - 8 * u, lh); }
        if (isHl && focus) { ctx.fillStyle = `rgba(255,214,102,${0.14 * focus})`; ctx.fillRect(bx + 4 * u, y - 4 * u, bw - 8 * u, lh); ctx.fillStyle = `rgba(255,214,102,${focus})`; ctx.fillRect(bx + 4 * u, y - 4 * u, 6 * u, lh); }
        ctx.fillStyle = "rgba(214,222,235,.3)"; ctx.font = NS.fontStr(400, fs * 0.85, mono); ctx.textAlign = "right"; ctx.fillText(String(li + 1), bx + pad + gut * 0.55, y + fs * 1.05); ctx.textAlign = "left"; ctx.font = NS.fontStr(400, fs, mono);
        let x = bx + pad + gut, vis = Math.min(lineLen, typed - count);
        for (const t of toks) { if (vis <= 0) break; const s = t.t.slice(0, vis); ctx.fillStyle = cm[t.c] || fg; if (t.c === "com") ctx.font = NS.fontStr(400, fs, mono); ctx.fillText(s, x, y + fs * 1.05); x += cw * s.length; vis -= s.length; }
        if (!done && typed - count <= lineLen && typed - count >= 0 && Math.floor(T * 2) % 2 === 0) { ctx.fillStyle = "#ffd166"; ctx.fillRect(x + 2 * u, y + 4 * u, 4 * u, fs * 1.2); }
        ctx.restore(); count += lineLen + 1;
      });
      ctx.restore();
      if (d.note) { const L = NS.fit(ctx, d.note, W - M * 2, noteH - 10 * u, 38 * u, { fam: k.F.body, w: 400, lh: 1.35, min: 14 * u }); NS.drawLayout(ctx, L, W / 2, by + bh + 22 * u, { align: "center", color: k.ink, strong: k.accent, a: prog(T, 1.4, 0.6) }); }
    },
  });

  // ============================================================================ formula + mini math typesetter
  const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", theta: "θ", lambda: "λ", mu: "μ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", omega: "ω", Delta: "Δ", Sigma: "Σ", Omega: "Ω", Pi: "Π", infty: "∞", sum: "∑", int: "∫", deg: "°", times: "×", cdot: "·", pm: "±", approx: "≈", neq: "≠", leq: "≤", geq: "≥", to: "→", partial: "∂", nabla: "∇", sqrt: "√" };
  function mparse(src) {
    src = src.replace(/\s+/g, "").replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=/g, "≠").replace(/\+-/g, "±").replace(/->/g, "→").replace(/\\([A-Za-z]+)/g, (m, n) => GREEK[n] || m).replace(/\*/g, "·");
    let i = 0; const peek = () => src[i];
    const run = (re) => { let s = ""; while (i < src.length && re.test(src[i])) s += src[i++]; return s; };
    function group() { i++; const k = seq(")"); if (peek() === ")") i++; return { t: "grp", k }; }
    function atom() {
      const c = peek(); if (c === undefined) return null;
      if (c === "(") return group();
      if (src.startsWith("sqrt(", i)) { i += 4; const g = group(); return { t: "sqrt", k: g.k }; }
      if (/[A-Za-z0-9.]/.test(c)) return { t: "txt", s: run(/[A-Za-z0-9.]/), v: /[A-Za-z]/.test(c) };
      i++; return { t: "txt", s: c === "-" ? "−" : c, op: /[=+\-−<>≤≥≠±→·×≈]/.test(c) };
    }
    function arg() { if (peek() === "(") { return group().k; } const neg = peek() === "-" || peek() === "−" ? (i++, "−") : ""; const s = /[0-9]/.test(peek() || "") ? run(/[0-9.]/) : /[A-Za-z]/.test(peek() || "") ? src[i++] : ""; return [{ t: "txt", s: neg + s }]; }
    function seq(stop) { const out = []; while (i < src.length && peek() !== stop) { let a = atom(); if (!a) break; while (peek() === "^" || peek() === "_") { const c = src[i++]; if (a.t !== "scr") a = { t: "scr", b: a }; a[c === "^" ? "sup" : "sub"] = arg(); } if (peek() === "/" && a.t !== "txt" || (peek() === "/" && a.t === "txt" && !a.op)) { i++; let d = atom(); if (d) { while (peek() === "^" || peek() === "_") { const c = src[i++]; if (d.t !== "scr") d = { t: "scr", b: d }; d[c === "^" ? "sup" : "sub"] = arg(); } const strip = (n) => (n.t === "grp" ? n.k : [n]); a = { t: "frac", n: strip(a), d: strip(d) }; } } out.push(a); } return out; }
    return seq(null);
  }
  function mbox(ctx, nodes, size, fam, color) {
    const parts = nodes.map((n) => nbox(ctx, n, size, fam, color)); let w = 0, asc = size * 0.78, desc = size * 0.24; parts.forEach((p) => { w += p.w; asc = Math.max(asc, p.asc); desc = Math.max(desc, p.desc); });
    return { w, asc, desc, draw(c, x, y) { let cx = x; parts.forEach((p) => { p.draw(c, cx, y); cx += p.w; }); } };
  }
  function nbox(ctx, n, s, fam, color) {
    if (n.t === "txt") { ctx.font = NS.fontStr(n.v && n.s.length === 1 ? 700 : 400, s, fam); ctx.direction = "ltr"; const gap = n.op ? s * 0.22 : 0, w = ctx.measureText(n.s).width + gap * 2; return { w, asc: s * 0.78, desc: s * 0.24, draw(c, x, y) { c.font = NS.fontStr(n.v && n.s.length === 1 ? 700 : 400, s, fam); c.direction = "ltr"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = color; c.fillText(n.s, x + gap, y); } }; }
    if (n.t === "grp") { const inner = mbox(ctx, n.k, s, fam, color), pw = s * 0.34; return { w: inner.w + pw * 2, asc: inner.asc, desc: inner.desc, draw(c, x, y) { c.font = NS.fontStr(400, s * (1 + (inner.asc + inner.desc - s) / s * 0.6), fam); const pf = NS.fontStr(400, s * (1 + Math.max(0, inner.asc + inner.desc - s) / s * 0.55), fam); c.font = pf; c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("(", x, y); inner.draw(c, x + pw, y); c.font = pf; c.fillStyle = color; c.fillText(")", x + pw + inner.w, y); } }; }
    if (n.t === "scr") { const b = nbox(ctx, n.b, s, fam, color), ss = s * 0.62, sup = n.sup ? mbox(ctx, n.sup, ss, fam, color) : null, sub = n.sub ? mbox(ctx, n.sub, ss, fam, color) : null, w = b.w + Math.max(sup ? sup.w : 0, sub ? sub.w : 0) + s * 0.04; return { w, asc: Math.max(b.asc, sup ? s * 0.42 + sup.asc : 0), desc: Math.max(b.desc, sub ? s * 0.2 + sub.desc : 0), draw(c, x, y) { b.draw(c, x, y); if (sup) sup.draw(c, x + b.w + s * 0.04, y - s * 0.42); if (sub) sub.draw(c, x + b.w + s * 0.04, y + s * 0.2); } }; }
    if (n.t === "frac") { const fs = s * 0.9, a = mbox(ctx, n.n, fs, fam, color), b = mbox(ctx, n.d, fs, fam, color), w = Math.max(a.w, b.w) + s * 0.3, axis = s * 0.3, gap = s * 0.12; return { w, asc: axis + gap + a.desc + a.asc, desc: b.asc + b.desc + gap - axis, draw(c, x, y) { c.strokeStyle = color; c.lineWidth = Math.max(1.5, s * 0.05); c.beginPath(); c.moveTo(x + s * 0.05, y - axis); c.lineTo(x + w - s * 0.05, y - axis); c.stroke(); a.draw(c, x + (w - a.w) / 2, y - axis - gap - a.desc); b.draw(c, x + (w - b.w) / 2, y - axis + gap + b.asc); } }; }
    if (n.t === "sqrt") { const inner = mbox(ctx, n.k, s, fam, color), rw = s * 0.62; return { w: inner.w + rw + s * 0.1, asc: inner.asc + s * 0.22, desc: inner.desc, draw(c, x, y) { c.strokeStyle = color; c.lineWidth = Math.max(1.5, s * 0.055); c.lineJoin = "round"; c.beginPath(); c.moveTo(x, y - s * 0.28); c.lineTo(x + rw * 0.25, y - s * 0.34); c.lineTo(x + rw * 0.52, y + inner.desc); c.lineTo(x + rw, y - inner.asc - s * 0.1); c.lineTo(x + rw + inner.w + s * 0.1, y - inner.asc - s * 0.1); c.stroke(); inner.draw(c, x + rw + s * 0.05, y); } }; }
    return { w: 0, asc: 0, desc: 0, draw() {} };
  }
  NS.math = { parse: mparse, box: (ctx, src, size, fam, color) => mbox(ctx, mparse(String(src || "")), size, fam, color) };
  NS.regScene("formula", {
    icon: "∑", grp: "learn", n: N("فرمول", "فۆرمول", "Formula"),
    def: () => ({ title: "", lines: [{ t: "a^2 + b^2 = c^2", note: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("lines", "list", "مراحل (هر خط یک معادله)", "هەنگاوەکان", "Steps (one equation per line)", { add: () => ({ t: "", note: "" }), of: [F("t", "text", "معادله (x^2، a/b، sqrt(x)، \\pi)", "هاوکێشە", "Equation (x^2, a/b, sqrt(x), \\pi)"), F("note", "text", "توضیح", "ڕوونکردنەوە", "Note")] })],
    dur: (d) => 3 + (d.lines || []).length * 1.8,
    label: (d) => NS.stripMarkup(d.title || (d.lines[0] && d.lines[0].t)),
    cues: (d) => (d.lines || []).map((_, i) => ({ t: 0.8 + i * 1.6, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, W = E.W, M = kit.M(E), lines = (d.lines || []).filter((l) => l.t || l.note), n = lines.length; if (!n) return;
      const y0 = kit.heading(ctx, S, T, d.title), y1 = kit.bottom(E), fam = '"Bitter", "Amiri", serif', step = clamp((dur - 1.6) / n, 0.9, 2.4);
      let size = Math.min(120 * u, (y1 - y0) / n / 2.7); const build = (sz) => lines.map((l) => NS.math.box(ctx, l.t, sz, fam, k.ink)); let boxes = build(size);
      const mw = Math.max(...boxes.map((b) => b.w)); if (mw > W - M * 2) { size *= (W - M * 2) / mw; boxes = build(size); }
      const rowH = (y1 - y0) / n; boxes.forEach((b, i) => {
        const p = kit.stag(T, i, 0.8, step, 0.7); if (p <= 0) return; const cy = y0 + rowH * (i + 0.5), last = i === n - 1;
        ctx.save(); if (kit.in(ctx, S, p, { cx: W / 2, cy })) { if (last && n > 1) { const pad = 30 * u; NS.panel(ctx, W / 2 - b.w / 2 - pad, cy - b.asc - pad * 0.6, b.w + pad * 2, b.asc + b.desc + pad * 1.2, 18 * u, { fill: rgba(k.accent, 0.1), stroke: rgba(k.accent, 0.55), lw: 3 * u }); }
          const bb = NS.math.box(ctx, lines[i].t, size, fam, last && n > 1 ? k.accent : k.ink); bb.draw(ctx, W / 2 - bb.w / 2, cy + (bb.asc - bb.desc) / 2); if (lines[i].note) NS.text(ctx, lines[i].note, S.rtl ? W - M : M, cy + 10 * u, Math.min(34 * u, size * 0.38), { color: k.muted, fam: k.F.body, w: 400, align: S.rtl ? "right" : "left" }); } ctx.restore();
      });
    },
  });
})();
