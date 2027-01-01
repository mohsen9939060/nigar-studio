/* Nigar Studio — scenes (2): image, split (image + text), compare, cards */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT;

  function placeholder(ctx, S, x, y, w, h, T) {
    const { k, E } = S, u = E.u; NS.panel(ctx, x, y, w, h, k.radius * u * 0.6, { fill: rgba(k.accent, 0.08), stroke: rgba(k.accent, 0.5), lw: 3 * u, dash: [14 * u, 10 * u] });
    kit.icon(ctx, S, "🖼", x + w / 2, y + h / 2, Math.min(w, h) * 0.25, { a: 0.7 });
  }
  /** image in a rounded box with slow Ken-Burns drift */
  function picture(ctx, S, id, x, y, w, h, T, o = {}) {
    const { k, E } = S, u = E.u, img = NS.img.get(id);
    if (!img) { placeholder(ctx, S, x, y, w, h, T); return; }
    ctx.save(); NS.rr(ctx, x, y, w, h, o.r ?? k.radius * u * 0.6); ctx.clip();
    const kb = o.kb === false ? 0 : 1, z = 1 + kb * (0.02 + 0.07 * clamp(T / Math.max(S.dur, 1)));
    NS.drawImage(ctx, img, x, y, w, h, o.fit || "cover", { zoom: z, px: kb * Math.sin(T * 0.12) * 0.04, py: kb * Math.cos(T * 0.1) * 0.03, focus: o.focus });
    ctx.restore();
  }
  kit.picture = picture;

  NS.regScene("image", {
    icon: "🖼", grp: "media", n: N("تصویر", "وێنە", "Image"),
    def: () => ({ asset: null, fit: "cover", title: "", caption: "", kenburns: true, dim: 0.35 }),
    fields: [F("asset", "asset", "تصویر", "وێنە", "Image"), F("fit", "sel", "نمایش", "پیشاندان", "Fit", { opts: OPT([["cover", "تمام‌صفحه", "تەواوی شاشە", "Full-bleed"], ["frame", "قاب", "چوارچێوە", "Framed"], ["contain", "کامل (بدون برش)", "تەواو", "Contain"]]) }),
      F("title", "text", "عنوان روی تصویر", "ناونیشان", "Title over image"), F("caption", "text", "زیرنویس تصویر", "ژێرنووس", "Caption"), F("kenburns", "bool", "حرکت آرام دوربین", "جوڵەی کامێرا", "Slow camera move"), F("dim", "range", "تیرگی برای خوانایی", "تاریکی", "Dim for legibility", { min: 0, max: 0.8, step: 0.05 })],
    dur: (d) => 4.5 + (d.title || d.caption ? 1 : 0),
    label: (d) => NS.stripMarkup(d.title || d.caption || ""),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), fit = d.fit || "cover", p = prog(T, 0, 0.9);
      const txt = (cy) => {
        if (d.title) { const L = NS.fit(ctx, d.title, W - M * 2.4, H * 0.25, 96 * u, { fam: k.F.display, w: 700, lh: 1.25, min: 24 * u }); NS.drawLayout(ctx, L, W / 2, cy - L.h, { align: "center", color: "#fff", shadow: { c: "rgba(0,0,0,.55)", b: 24 * u, y: 4 * u }, anim: NS.wordAnim(T, 0.5, S.es === "none" ? "none" : "rise", { u, step: 0.08 }) }); }
        if (d.caption) { const L = NS.fit(ctx, d.caption, W - M * 2.4, H * 0.14, 40 * u, { fam: k.F.body, w: 400, lh: 1.4, min: 14 * u }); NS.drawLayout(ctx, L, W / 2, cy + 8 * u, { align: "center", color: "rgba(255,255,255,.92)", shadow: { c: "rgba(0,0,0,.6)", b: 14 * u, y: 2 * u }, a: prog(T, 0.9, 0.7) }); }
      };
      if (fit === "cover") {
        picture(ctx, S, d.asset, 0, 0, W, H, T, { r: 0, kb: d.kenburns !== false });
        const g = ctx.createLinearGradient(0, H * 0.4, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${0.15 + (d.dim ?? 0.35) * 1.3})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha *= 1; txt(H - M * 1.3 - (d.caption ? 60 * u : 0));
      } else if (fit === "frame") {
        ctx.save(); const w = Math.min(W - M * 2, (H - M * 2.4 - (d.caption || d.title ? 120 * u : 0)) * (E.wide ? 1.5 : 1.1)), h = H - M * 2.4 - (d.caption || d.title ? 110 * u : 0), x = (W - w) / 2, y = M * 1.1 + (1 - p) * 40 * u;
        ctx.globalAlpha *= p; ctx.translate(W / 2, H / 2); ctx.rotate((1 - p) * -0.03); ctx.translate(-W / 2, -H / 2);
        kit.card(ctx, S, x - 18 * u, y - 18 * u, w + 36 * u, h + 36 * u, { r: k.radius * u * 0.5, fill: "#ffffff", stroke: "transparent" }); picture(ctx, S, d.asset, x, y, w, h, T, { r: k.radius * u * 0.3, kb: d.kenburns !== false }); ctx.restore();
        if (d.title || d.caption) { const L = NS.fit(ctx, d.title || d.caption, W - M * 2.4, 90 * u, 54 * u, { fam: k.F.display, w: 700, lh: 1.3 }); NS.drawLayout(ctx, L, W / 2, H - M * 0.9 - L.h, { align: "center", color: k.ink, a: prog(T, 0.6, 0.6) }); }
      } else {
        ctx.save(); ctx.globalAlpha *= p; ctx.fillStyle = k.dark ? "#000" : mix(k.bg[0], "#000", 0.08); ctx.fillRect(0, 0, W, H); picture(ctx, S, d.asset, M, M, W - M * 2, H - M * 2 - (d.caption ? 60 * u : 0), T, { fit: "contain", r: 0, kb: false }); ctx.restore(); if (d.caption) NS.text(ctx, d.caption, W / 2, H - M * 0.7, 38 * u, { color: "#fff", fam: k.F.body, w: 400, a: prog(T, 0.6, 0.6) });
      }
    },
  });

  NS.regScene("split", {
    icon: "◫", grp: "media", n: N("تصویر + متن", "وێنە + دەق", "Image + text"),
    def: () => ({ asset: null, head: "", body: "", points: [], side: "end" }),
    fields: [F("asset", "asset", "تصویر", "وێنە", "Image"), F("head", "text", "عنوان", "ناونیشان", "Heading"), F("body", "area", "متن", "دەق", "Text", { rows: 3 }), F("points", "list", "نکته‌ها", "خاڵەکان", "Points", { add: () => "", of: "str" }),
      F("side", "sel", "جای تصویر", "شوێنی وێنە", "Image side", { opts: OPT([["end", "سمت پایان", "لای کۆتایی", "End side"], ["start", "سمت آغاز", "لای دەستپێک", "Start side"]]) })],
    dur: (d) => 3.8 + NS.readSecs(d.body) * 0.7 + (d.points || []).length * 1.0,
    label: (d) => NS.stripMarkup(d.head || d.body).slice(0, 40),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), tall = E.tall, pts = (d.points || []).filter(Boolean);
      const imgW = tall ? W - M * 2 : (W - M * 2.5) * 0.46, imgH = tall ? H * 0.38 : H - M * 2;
      const imgAtEnd = (d.side || "end") === "end", imgOnRight = S.rtl ? !imgAtEnd : imgAtEnd;
      const ix = tall ? M : imgOnRight ? W - M - imgW : M, iy = tall ? M * 1.2 : M, p = prog(T, 0, 0.9, ease.expo);
      ctx.save(); ctx.globalAlpha *= clamp(p * 1.5); ctx.translate((imgOnRight ? 1 : -1) * (1 - p) * 60 * u * (tall ? 0 : 1), (tall ? -1 : 0) * (1 - p) * 60 * u);
      kit.card(ctx, S, ix, iy, imgW, imgH, { r: k.radius * u * 0.8, fill: k.surface }); picture(ctx, S, d.asset, ix, iy, imgW, imgH, T, { r: k.radius * u * 0.8 }); ctx.restore();
      const tw = tall ? W - M * 2 : W - M * 2 - imgW - 56 * u, tx = tall ? kit.edge(S) : S.rtl ? (imgOnRight ? W - M - imgW - 56 * u : W - M) : imgOnRight ? M : M + imgW + 56 * u + 0, sx = S.rtl ? (tall ? W - M : imgOnRight ? W - M - imgW - 56 * u : W - M) : (tall ? M : imgOnRight ? M : M + imgW + 56 * u), ty = tall ? iy + imgH + 40 * u : M * 1.1;
      let y = ty; const room = H - ty - M;
      if (d.head) { const L = NS.fit(ctx, d.head, tw, room * 0.28, 74 * u, { fam: k.F.display, w: 700, lh: 1.25, min: 22 * u }); NS.drawLayout(ctx, L, sx, y, { align: "start", color: k.ink, strong: k.accent, anim: NS.wordAnim(T, 0.4, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: 0.07 }) }); y += L.h + 24 * u; }
      if (d.body) { const L = NS.fit(ctx, d.body, tw, room * (pts.length ? 0.3 : 0.7), 46 * u, { fam: k.F.body, w: 400, lh: 1.6, min: 14 * u }); NS.drawLayout(ctx, L, sx, y, { align: "start", color: k.muted === k.ink ? k.ink : k.ink, strong: k.accent, mark: rgba(k.accent2, 0.38), anim: NS.wordAnim(T, 0.9, S.es === "none" ? "none" : "rise", { u, dir: L.dir, step: clamp(1.6 / Math.max(1, L.count), 0.03, 0.09) }) }); y += L.h + 26 * u; }
      pts.forEach((t, i) => { const pp = kit.stag(T, i, 1.6, 0.8); if (pp <= 0) return; ctx.save(); const sz = 42 * u, L = NS.layout(ctx, t, tw - 50 * u, sz, { fam: k.F.body, w: 700, lh: 1.35 }); if (y + L.h > H - M * 0.6) { ctx.restore(); return; } if (kit.in(ctx, S, pp, { cx: sx, cy: y })) { NS.circle(ctx, sx + kit.sign(S) * 14 * u, y + sz * 0.5, 9 * u, i % 2 ? k.accent2 : k.accent); NS.drawLayout(ctx, L, sx + kit.sign(S) * 40 * u, y, { align: "start", color: k.ink, strong: k.accent }); } ctx.restore(); y += L.h + 16 * u; });
    },
  });

  NS.regScene("compare", {
    icon: "⇄", grp: "learn", n: N("مقایسه", "بەراورد", "Compare"),
    def: () => ({ title: "", vs: "VS", a: { h: "", items: ["", ""] }, b: { h: "", items: ["", ""] }, marks: true }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("vs", "text", "نشان میانی", "نیشانی ناوەڕاست", "Middle badge"), F("marks", "bool", "نشان ✓ و ✗", "نیشانی ✓ و ✗", "Show ✓ / ✗ marks"),
      F("a", "obj", "ستون اول", "ستوونی یەکەم", "Column A", { of: [F("h", "text", "عنوان", "ناونیشان", "Heading"), F("items", "list", "موارد", "خاڵەکان", "Items", { add: () => "", of: "str" })] }),
      F("b", "obj", "ستون دوم", "ستوونی دووەم", "Column B", { of: [F("h", "text", "عنوان", "ناونیشان", "Heading"), F("items", "list", "موارد", "خاڵەکان", "Items", { add: () => "", of: "str" })] })],
    dur: (d) => 3.5 + ((d.a.items || []).length + (d.b.items || []).length) * 0.9,
    label: (d) => NS.stripMarkup(d.title || (d.a.h + " / " + d.b.h)),
    cues: (d) => [{ t: 0.4, k: "whoosh" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), tall = E.tall, y0 = kit.heading(ctx, S, T, d.title), gap = (tall ? 28 : 70) * u;
      const pw = tall ? W - M * 2 : (W - M * 2 - gap) / 2, nmax = Math.max((d.a.items || []).filter(Boolean).length, (d.b.items || []).filter(Boolean).length, 1), availH = tall ? (H - y0 - M - gap) / 2 : H - y0 - M, ph = Math.min(availH, 150 * u + nmax * 74 * u), yBase = tall ? y0 : y0 + Math.max(0, (availH - ph) / 2) * 0.7;
      const sides = [d.a, d.b], cols2 = [k.accent, k.accent2];
      sides.forEach((s, si) => {
        const first = si === 0, x = tall ? M : (first !== S.rtl ? M : M + pw + gap), y = tall ? y0 + si * (ph + gap) : yBase, p = prog(T, 0.3 + si * 0.25, 0.8, ease.expo), c = cols2[si];
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.4); ctx.translate((tall ? 0 : (first !== S.rtl ? -1 : 1) * (1 - p) * 80 * u), tall ? (1 - p) * 50 * u : 0);
        kit.card(ctx, S, x, y, pw, ph, { r: k.radius * u * 0.8 });
        NS.panel(ctx, x, y, pw, 96 * u, k.radius * u * 0.8, { fill: c }); ctx.fillStyle = c; ctx.fillRect(x, y + 60 * u, pw, 36 * u);
        const hh = NS.fitLine(ctx, s.h || " ", pw - 40 * u, 54 * u, { fam: k.F.display }); NS.text(ctx, s.h || "", x + pw / 2, y + 62 * u, hh, { color: NS.readable("#ffffff", c, 3.2), fam: k.F.display });
        const items = (s.items || []).filter(Boolean), isz = Math.min(54 * u, (ph - 150 * u) / Math.max(1, items.length) / 1.55);
        let yy = y + 130 * u;
        items.forEach((t, i) => {
          const ip = kit.stag(T, i * 2 + si, 1.0, 0.45); if (ip <= 0) return; const L = NS.layout(ctx, t, pw - 130 * u, isz, { fam: k.F.body, w: 400, lh: 1.35 });
          ctx.save(); if (kit.in(ctx, S, ip, { cx: x + pw / 2, cy: yy })) { const mx = S.rtl ? x + pw - 48 * u : x + 48 * u; if (d.marks !== false) { NS.circle(ctx, mx, yy + isz * 0.6, 17 * u, rgba(si ? k.bad : k.good, 0.18)); NS.text(ctx, si ? "✗" : "✓", mx, yy + isz * 0.6 + 9 * u, 26 * u, { color: si ? k.bad : k.good, fam: k.F.body, rtl: false }); } else NS.circle(ctx, mx, yy + isz * 0.6, 8 * u, c); NS.drawLayout(ctx, L, S.rtl ? x + pw - 88 * u : x + 88 * u, yy, { align: "start", color: k.ink, strong: c }); } ctx.restore(); yy += L.h + 18 * u;
        });
        ctx.restore();
      });
      if (d.vs) { const bp = prog(T, 0.9, 0.6, ease.back), cx = W / 2, cy = tall ? y0 + ph + gap / 2 : yBase + ph / 2; ctx.save(); ctx.translate(cx, cy); ctx.scale(bp, bp); NS.circle(ctx, 0, 0, 52 * u, k.surface, k.line, 4 * u); NS.text(ctx, d.vs, 0, 14 * u, 40 * u, { color: k.ink, fam: k.F.display, rtl: false }); ctx.restore(); }
    },
  });

  NS.regScene("cards", {
    icon: "▦", grp: "learn", n: N("کارت‌ها", "کارتەکان", "Feature cards"),
    def: () => ({ title: "", items: [{ i: "✨", h: "", d: "" }, { i: "🚀", h: "", d: "" }, { i: "🎯", h: "", d: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("items", "list", "کارت‌ها", "کارتەکان", "Cards", { add: () => ({ i: "⭐", h: "", d: "" }), of: [F("i", "emoji", "آیکن", "ئایکۆن", "Icon"), F("h", "text", "عنوان", "ناونیشان", "Heading"), F("d", "area", "توضیح", "ڕوونکردنەوە", "Description", { rows: 2 })] })],
    dur: (d) => 3 + (d.items || []).length * 0.9 + (d.items || []).reduce((s, i) => s + NS.readSecs(i.d) * 0.3, 0),
    label: (d) => NS.stripMarkup(d.title || (d.items[0] && d.items[0].h)),
    cues: (d, dur, at) => (d.items || []).map((_, i) => ({ t: NS.revealAt(at, i, 0.9, 0.5), k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), items = (d.items || []).filter((i) => i.h || i.d), n = items.length; if (!n) return;
      const y0 = kit.heading(ctx, S, T, d.title), cols = E.tall ? (n > 4 ? 2 : 1) : n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 28 * u;
      const cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = Math.min(E.tall ? 380 * u : 560 * u, (H - y0 - M - gap * (rows - 1)) / rows), oy = y0 + Math.max(0, (H - y0 - M - rows * ch - gap * (rows - 1)) / 2) * 0.6;
      items.forEach((it, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = M + c * (cw + gap), y = oy + r * (ch + gap), p = NS.prog(T, NS.revealAt(S.at, i, 0.7, 0.5), 0.7); if (p <= 0) return;
        ctx.save(); if (kit.in(ctx, S, p, { cx: x + cw / 2, cy: y + ch / 2 })) {
          kit.card(ctx, S, x, y, cw, ch, { r: k.radius * u * 0.8 }); const hue = [k.accent, k.accent2][i % 2], ir = Math.min(cw, ch) * 0.16;
          NS.circle(ctx, x + cw / 2, y + ch * 0.22 + ir * 0.2, ir, rgba(hue, 0.15), rgba(hue, 0.5), 3 * u); kit.icon(ctx, S, it.i, x + cw / 2, y + ch * 0.22 + ir * 0.2, ir * 1.05);
          const hy = y + ch * 0.22 + ir * 1.4 + 20 * u, hL = NS.fit(ctx, it.h || " ", cw - 50 * u, ch * 0.2, 46 * u, { fam: k.F.display, w: 700, lh: 1.25, min: 16 * u });
          NS.drawLayout(ctx, hL, x + cw / 2, hy, { align: "center", color: k.ink, strong: hue }); if (it.d) { const dL = NS.fit(ctx, it.d, cw - 56 * u, y + ch - hy - hL.h - 34 * u, 34 * u, { fam: k.F.body, w: 400, lh: 1.5, min: 12 * u }); NS.drawLayout(ctx, dL, x + cw / 2, hy + hL.h + 10 * u, { align: "center", color: k.muted }); }
        } ctx.restore();
      });
    },
  });
})();
