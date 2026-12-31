/* Nigar Studio — scenes (5): profile, gallery, chat conversation, before/after reveal
   صحنه‌های جدید: پروفایل فرد، گالری تصاویر، گفت‌وگوی چت، مقایسه‌ی قبل/بعد */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT;

  // ============================================================================ profile
  NS.regScene("profile", {
    icon: "🙂", grp: "media", n: N("پروفایل فرد", "پرۆفایلی کەس", "Person profile"),
    def: () => ({ asset: null, name: "", role: "", bio: "", handle: "" }),
    fields: [F("asset", "asset", "تصویر", "وێنە", "Photo"), F("name", "text", "نام", "ناو", "Name"), F("role", "text", "سمت / عنوان", "پلە / ناونیشان", "Role / title"),
      F("bio", "area", "معرفی کوتاه", "ناساندنی کورت", "Short bio", { rows: 3 }), F("handle", "text", "شناسه یا تماس (اختیاری)", "ناسنامە یان پەیوەندی (ئارەزوومەندانە)", "Handle or contact (optional)")],
    dur: (d) => 3.8 + NS.readSecs(d.bio) * 0.7 + (d.handle ? 0.6 : 0),
    label: (d) => NS.stripMarkup(d.name || d.role || ""),
    cues: () => [{ t: 0.1, k: "pop" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), tall = E.tall;
      const picD = tall ? Math.min(W - M * 2, H * 0.34) : Math.min(H - M * 2, W * 0.34);
      const picX = tall ? W / 2 - picD / 2 : S.rtl ? W - M - picD : M, picY = tall ? M * (E.wide ? 0.9 : 1.3) : (H - picD) / 2, r = picD * 0.16;
      const p = prog(T, 0, 0.8, ease.out);
      ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 30 * u);
      kit.card(ctx, S, picX, picY, picD, picD, { r }); kit.picture(ctx, S, d.asset, picX, picY, picD, picD, T, { r, kb: true }); ctx.restore();
      const gap = 44 * u, colX0 = tall ? M : S.rtl ? M : picX + picD + gap, colX1 = tall ? W - M : S.rtl ? picX - gap : W - M, colCx = (colX0 + colX1) / 2, colW = colX1 - colX0;
      const top = tall ? picY + picD + 36 * u : M * 1.05, bottom = H - M;
      let y = top;
      const nameL = NS.fit(ctx, d.name || " ", colW, (bottom - top) * 0.3, (tall ? 70 : 84) * u, { fam: k.F.display, w: 700, lh: 1.2, min: 22 * u });
      NS.drawLayout(ctx, nameL, colCx, y, { align: "center", color: k.ink, strong: k.accent, anim: NS.wordAnim(T, 0.25, S.es === "none" ? "none" : "rise", { u, step: 0.08 }) }); y += nameL.h + 14 * u;
      if (d.role) { const rp = prog(T, 0.55, 0.6); if (rp > 0) { ctx.save(); ctx.globalAlpha *= rp; kit.pill(ctx, S, d.role, colCx, y + 16 * u, 30 * u, { hue: 200 }); ctx.restore(); } y += 58 * u; }
      if (d.bio) { const bL = NS.fit(ctx, d.bio, colW, Math.max(10 * u, bottom - y - (d.handle ? 74 * u : 0)), 42 * u, { fam: k.F.body, w: 400, lh: 1.55, min: 14 * u }); NS.drawLayout(ctx, bL, colCx, y, { align: "center", color: k.muted, anim: NS.wordAnim(T, 0.9, S.es === "none" ? "none" : "fade", { step: 0.04 }) }); y += bL.h + 22 * u; }
      if (d.handle) { const hp = prog(T, 1.3, 0.6, ease.back); if (hp > 0) { ctx.save(); ctx.translate(colCx, y + 30 * u); ctx.scale(clamp(hp, 0, 1.1), clamp(hp, 0, 1.1)); const w = NS.measure(ctx, d.handle, 700, 32 * u, k.F.body) + 64 * u; NS.panel(ctx, -w / 2, -28 * u, w, 56 * u, 28 * u, { fill: k.accent }); NS.text(ctx, d.handle, 0, 10 * u, 32 * u, { color: k.accentInk, fam: k.F.body }); ctx.restore(); } }
    },
  });

  // ============================================================================ gallery
  NS.regScene("gallery", {
    icon: "🖼️", grp: "media", n: N("گالری تصاویر", "گالێریی وێنە", "Image gallery"),
    def: () => ({ title: "", items: [{ asset: null, caption: "" }, { asset: null, caption: "" }, { asset: null, caption: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("items", "list", "تصاویر", "وێنەکان", "Images", { max: 6, add: () => ({ asset: null, caption: "" }), of: [F("asset", "asset", "تصویر", "وێنە", "Image"), F("caption", "text", "زیرنویس", "ژێرنووس", "Caption")] })],
    dur: (d) => 2.6 + (d.items || []).length * 1.1,
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => (d.items || []).map((_, i) => ({ t: 0.6 + i * 0.4, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, M = kit.M(E), items = (d.items || []).filter((it) => it.asset || it.caption), n = items.length; if (!n) return;
      const y0 = kit.heading(ctx, S, T, d.title), y1 = kit.bottom(E), cols = E.tall ? (n > 4 ? 2 : Math.min(n, 2)) : n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), gap = 20 * u;
      const cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = Math.min(E.tall ? 320 * u : 460 * u, (y1 - y0 - gap * (rows - 1)) / rows), oy = y0 + Math.max(0, (y1 - y0 - rows * ch - (rows - 1) * gap) / 2) * 0.6;
      items.forEach((it, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = M + c * (cw + gap), y = oy + r * (ch + gap), p = kit.stag(T, i, 0.6, 0.4, 0.6); if (p <= 0) return;
        ctx.save(); if (kit.in(ctx, S, p, { cx: x + cw / 2, cy: y + ch / 2 })) {
          kit.card(ctx, S, x, y, cw, ch, { r: k.radius * u * 0.6 }); kit.picture(ctx, S, it.asset, x, y, cw, ch, T, { r: k.radius * u * 0.6 });
          if (it.caption) { ctx.save(); NS.rr(ctx, x, y, cw, ch, k.radius * u * 0.6); ctx.clip(); const g = ctx.createLinearGradient(0, y + ch * 0.55, 0, y + ch); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.65)"); ctx.fillStyle = g; ctx.fillRect(x, y + ch * 0.55, cw, ch * 0.45); ctx.restore();
            const L = NS.fit(ctx, it.caption, cw - 24 * u, ch * 0.3, 28 * u, { fam: k.F.body, w: 700, lh: 1.3, min: 12 * u }); NS.drawLayout(ctx, L, x + cw / 2, y + ch - L.h - 14 * u, { align: "center", color: "#fff", shadow: { c: "rgba(0,0,0,.6)", b: 8 * u } }); }
        } ctx.restore();
      });
    },
  });

  // ============================================================================ chat conversation
  NS.regScene("chat", {
    icon: "💬", grp: "text", n: N("گفت‌وگوی چت", "گفتوگۆی چات", "Chat conversation"),
    def: () => ({ title: "", a: "", b: "", items: [{ side: "a", text: "" }, { side: "b", text: "" }] }),
    fields: [F("title", "text", "نام مخاطب یا برنامه (اختیاری)", "ناوی گفتوگۆ (ئارەزوومەندانە)", "Contact / app name (optional)"),
      F("items", "list", "پیام‌ها", "نامەکان", "Messages", { max: 8, add: () => ({ side: "a", text: "" }), of: [
        F("side", "sel", "طرف پیام", "لای نامە", "Message side", { opts: OPT([["a", "طرف اول (ابتدا)", "لای یەکەم (دەستپێک)", "Side A (start)"], ["b", "طرف دوم (انتها)", "لای دووەم (کۆتایی)", "Side B (end)"]]) }),
        F("text", "area", "متن پیام", "دەقی نامە", "Message text", { rows: 2 })] })],
    dur: (d) => 1.2 + (d.items || []).reduce((s, it) => s + Math.max(1.1, NS.readSecs(it.text) * 0.55 + 0.5), 0),
    label: (d) => NS.stripMarkup((d.items[0] && d.items[0].text) || d.title || ""),
    cues: (d) => { const out = []; let t = 0.8; (d.items || []).forEach((it) => { out.push({ t, k: "tick" }); const dur = Math.max(1.1, NS.readSecs(it.text) * 0.55 + 0.5); out.push({ t: t + 0.5, k: "pop" }); t += dur; }); return out; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), items = (d.items || []).filter((it) => it.text); if (!items.length) return;
      const pw = Math.min(W - M * 2, E.tall ? W - M * 2 : Math.max(H * 0.56, 480 * u)), ph = H - M * 1.6, px = W / 2 - pw / 2, py = M * 0.8, barH = 68 * u;
      kit.card(ctx, S, px, py, pw, ph, { r: k.radius * u * 1.1, fill: k.surface });
      ctx.save(); NS.rr(ctx, px, py, pw, barH, k.radius * u * 1.1); ctx.clip(); ctx.fillStyle = rgba(k.accent, 0.14); ctx.fillRect(px, py, pw, barH); ctx.restore();
      if (d.title) NS.text(ctx, d.title, px + pw / 2, py + barH / 2 + 10 * u, 32 * u, { color: k.ink, fam: k.F.body, w: 700 });
      const dirA = S.rtl ? -1 : 1, dirB = -dirA, edgeA = S.rtl ? px + pw - 26 * u : px + 26 * u, edgeB = S.rtl ? px + 26 * u : px + pw - 26 * u, bx = (edge, dir, w) => (dir > 0 ? edge : edge - w), maxW = pw * 0.7;
      const avail = ph - barH - 32 * u, fs = Math.min(36 * u, avail / Math.max(1, items.length) / 2.3);
      const starts = []; let tt = 0.8; items.forEach((it) => { starts.push(tt); tt += Math.max(1.1, NS.readSecs(it.text) * 0.55 + 0.5); });
      ctx.save(); ctx.beginPath(); ctx.rect(px, py + barH, pw, ph - barH); ctx.clip();
      let y = py + barH + 20 * u;
      items.forEach((it, idx) => {
        const side = it.side === "b", dir = side ? dirB : dirA, edge = side ? edgeB : edgeA;
        const L = NS.layout(ctx, it.text, maxW, fs, { fam: k.F.body, w: 400, lh: 1.35 }), bw = Math.min(maxW, L.w + 40 * u), bh = L.h + 26 * u, st = starts[idx];
        const typP = NS.pulse(T, st - 0.5, st - 0.28, st - 0.14, st, ease.io);
        if (typP > 0.02 && y + bh < py + ph) { const dw = 64 * u, dh = 40 * u, x0 = bx(edge, dir, dw); ctx.save(); ctx.globalAlpha *= typP; NS.panel(ctx, x0, y, dw, dh, dh * 0.45, { fill: side ? rgba(k.accent, 0.22) : k.panel2 || k.surface, stroke: side ? null : k.line, lw: 1.5 * u }); for (let i = 0; i < 3; i++) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(T * 6 - i * 0.55)); NS.circle(ctx, x0 + dw * 0.26 + i * dw * 0.24, y + dh / 2, 4.5 * u, rgba(k.muted, a)); } ctx.restore(); }
        const p = prog(T, st, 0.4, ease.back);
        if (p > 0.01 && y + bh < py + ph + 60 * u) { ctx.save(); ctx.globalAlpha *= clamp(p * 1.4); const x0 = bx(edge, dir, bw), sc = clamp(p, 0, 1.08), cx = x0 + bw / 2, cy = y + bh / 2; ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
          NS.panel(ctx, x0, y, bw, bh, bh * 0.3, { fill: side ? k.accent : k.surface, stroke: side ? null : k.line, lw: 1.5 * u }); const tx = L.dir === "rtl" ? x0 + bw - 20 * u : x0 + 20 * u; NS.drawLayout(ctx, L, tx, y + 13 * u, { align: "start", color: side ? k.accentInk : k.ink, strong: side ? k.accentInk : k.accent }); ctx.restore(); }
        y += bh + 16 * u;
      });
      ctx.restore();
    },
  });

  // ============================================================================ before / after reveal
  NS.regScene("reveal", {
    icon: "⇆", grp: "media", n: N("قبل و بعد", "پێش و پاش", "Before / after"),
    def: () => ({ title: "", before: { asset: null, label: "" }, after: { asset: null, label: "" } }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("before", "obj", "تصویر «قبل»", "وێنەی «پێش»", "“Before” image", { of: [F("asset", "asset", "تصویر", "وێنە", "Image"), F("label", "text", "برچسب", "لەیبڵ", "Label")] }),
      F("after", "obj", "تصویر «بعد»", "وێنەی «پاش»", "“After” image", { of: [F("asset", "asset", "تصویر", "وێنە", "Image"), F("label", "text", "برچسب", "لەیبڵ", "Label")] })],
    dur: () => 5.2,
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: () => [{ t: 0.5, k: "swell" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E);
      kit.picture(ctx, S, d.before.asset, 0, 0, W, H, T, { r: 0, kb: false });
      const p = clamp(prog(T, 0.5, Math.max(1, S.dur - 1.3), ease.io)), lineX = p * W;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, lineX, H); ctx.clip(); kit.picture(ctx, S, d.after.asset, 0, 0, W, H, T, { r: 0, kb: false }); ctx.restore();
      if (lineX > 2 && lineX < W - 2) {
        ctx.save(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 5 * u; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 10 * u;
        ctx.beginPath(); ctx.moveTo(lineX, 0); ctx.lineTo(lineX, H); ctx.stroke(); ctx.shadowBlur = 0;
        NS.circle(ctx, lineX, H / 2, 28 * u, "#fff"); ctx.save(); ctx.translate(lineX, H / 2); ctx.strokeStyle = "#222"; ctx.lineWidth = 4 * u; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(-8 * u, -10 * u); ctx.lineTo(-16 * u, 0); ctx.lineTo(-8 * u, 10 * u); ctx.moveTo(8 * u, -10 * u); ctx.lineTo(16 * u, 0); ctx.lineTo(8 * u, 10 * u); ctx.stroke(); ctx.restore(); ctx.restore();
      }
      const labelY = M * 0.9;
      if (d.before.label) kit.pill(ctx, S, d.before.label, M + 90 * u, labelY, 28 * u, { fill: "rgba(10,10,14,.6)", ink: "#fff" });
      if (d.after.label) kit.pill(ctx, S, d.after.label, W - M - 90 * u, labelY, 28 * u, { fill: "rgba(10,10,14,.6)", ink: "#fff" });
      if (d.title) { const L = NS.fit(ctx, d.title, W - M * 2, H * 0.15, 54 * u, { fam: k.F.display, w: 700, lh: 1.25, min: 18 * u }); NS.drawLayout(ctx, L, W / 2, M * 1.7, { align: "center", color: "#fff", shadow: { c: "rgba(0,0,0,.6)", b: 14 * u }, a: prog(T, 0, 0.6) }); }
    },
  });
})();
