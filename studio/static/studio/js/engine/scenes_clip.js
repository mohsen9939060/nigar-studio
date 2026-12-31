/* ===========================================================================
   Nigar Studio — video clip scene
   صحنه‌ی ویدیو/کلیپ: پخش بخشی از یک ویدیو (برش، سرعت، حلقه، صدا) با عنوان و زیرنویس
   دیمەنی ڤیدیۆ/کلیپ: لێدانی بەشێک لە ڤیدیۆیەک (بڕین، خێرایی، سووڕ، دەنگ) لەگەڵ ناونیشان
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, prog, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, V = NS.vid;

  function placeholder(ctx, S, x, y, w, h, msg) {
    const { k, E } = S, u = E.u; ctx.save(); NS.rr(ctx, x, y, w, h, 0); ctx.fillStyle = k.dark ? "#0b0f19" : "#1a2236"; ctx.fill();
    NS.text(ctx, "🎬", x + w / 2, y + h / 2 - 8 * u, 84 * u, { color: "#fff", a: 0.8 }); if (msg) NS.text(ctx, msg, x + w / 2, y + h / 2 + 62 * u, 30 * u, { color: "rgba(255,255,255,.7)", fam: k.F.body, w: 500 }); ctx.restore();
  }
  NS.regScene("clip", {
    icon: "🎬", grp: "media", n: N("ویدیو / کلیپ", "ڤیدیۆ / کلیپ", "Video clip"),
    def: () => ({ asset: null, start: 0, len: 0, speed: 1, loop: false, sound: true, vol: 1, fit: "cover", title: "", caption: "", dim: 0.3 }),
    fields: [F("asset", "asset", "ویدیو", "ڤیدیۆ", "Video", { kind: "video" }), F("title", "text", "عنوان روی ویدیو", "ناونیشان", "Title over video"), F("caption", "text", "توضیح زیر ویدیو", "ڕوونکردنەوە", "Caption"),
      F("start", "range", "شروع از (ثانیه)", "دەستپێکردن لە (چرکە)", "Start at (seconds)", { min: 0, max: 600, step: 0.1 }), F("len", "range", "طول بخش (۰ = تا انتها)", "درێژی بەش (٠ = تا کۆتایی)", "Length of the part (0 = to the end)", { min: 0, max: 600, step: 0.1 }),
      F("speed", "range", "سرعت", "خێرایی", "Speed", { min: 0.25, max: 4, step: 0.05 }), F("loop", "bool", "تکرار اگر صحنه طولانی‌تر باشد", "دووبارەبوونەوە ئەگەر دیمەن درێژتر بێت", "Loop if the scene is longer"),
      F("sound", "bool", "صدای خود ویدیو (فقط با سرعت ۱×)", "دەنگی ڤیدیۆکە (تەنیا بە ١×)", "Use the video's own sound (1× speed only)"), F("vol", "range", "بلندی صدا", "بەرزی دەنگ", "Volume", { min: 0, max: 1, step: 0.05 }),
      F("fit", "sel", "نمایش", "پیشاندان", "Fit", { opts: OPT([["cover", "تمام‌صفحه", "تەواوی شاشە", "Full-bleed"], ["contain", "کامل (بدون برش)", "تەواو", "Contain"], ["frame", "قاب", "چوارچێوە", "Framed"]]) }),
      F("dim", "range", "تیرگی برای خوانایی متن", "تاریکی", "Dim for legibility", { min: 0, max: 0.8, step: 0.05 })],
    dur: (d) => (d.asset ? clamp(V.naturalDur(d, V.durOf(d.asset)), 1, 600) : 4),
    label: (d) => NS.stripMarkup(d.title || d.caption || ""),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), fit = d.fit || "cover", id = d.asset, p = prog(T, 0, 0.7);
      const el = id ? V.frame(id, V.srcTime(d, T, V.durOf(id)), V.speed(d)) : null, msg = id ? "…" : "";
      const text = (cy) => {
        if (d.title) { const L = NS.fit(ctx, d.title, W - M * 2.4, H * 0.25, 96 * u, { fam: k.F.display, w: 700, lh: 1.25, min: 24 * u }); NS.drawLayout(ctx, L, W / 2, cy - L.h, { align: "center", color: "#fff", shadow: { c: "rgba(0,0,0,.55)", b: 24 * u, y: 4 * u }, anim: NS.wordAnim(T, 0.4, S.es === "none" ? "none" : "rise", { u, step: 0.08 }) }); }
        if (d.caption) { const L = NS.fit(ctx, d.caption, W - M * 2.4, H * 0.14, 40 * u, { fam: k.F.body, w: 400, lh: 1.4, min: 14 * u }); NS.drawLayout(ctx, L, W / 2, cy + 8 * u, { align: "center", color: "rgba(255,255,255,.92)", shadow: { c: "rgba(0,0,0,.6)", b: 14 * u, y: 2 * u }, a: prog(T, 0.8, 0.7) }); }
      };
      /** title + caption stacked above a bottom edge (framed / contained layouts) */
      const foot = (yb, color, shadow) => { let y = yb;
        if (d.caption) { const L = NS.fit(ctx, d.caption, W - M * 2.4, 76 * u, 32 * u, { fam: k.F.body, w: 400, lh: 1.35, min: 13 * u }); y -= L.h; NS.drawLayout(ctx, L, W / 2, y, { align: "center", color, shadow, a: prog(T, 0.8, 0.6) }); y -= 10 * u; }
        if (d.title) { const L = NS.fit(ctx, d.title, W - M * 2.4, 92 * u, 52 * u, { fam: k.F.display, w: 700, lh: 1.3, min: 18 * u }); y -= L.h; NS.drawLayout(ctx, L, W / 2, y, { align: "center", color, shadow, a: prog(T, 0.6, 0.6) }); } };
      const draw = (x, y, w, h, f) => { if (!el || !V.draw(ctx, el, x, y, w, h, f)) placeholder(ctx, S, x, y, w, h, msg); };
      if (fit === "cover") {
        ctx.save(); ctx.globalAlpha *= p; draw(0, 0, W, H, "cover"); ctx.restore();
        if (d.title || d.caption) { const g = ctx.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${0.15 + (d.dim ?? 0.3) * 1.3})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); text(H - M * 1.3 - (d.caption ? 60 * u : 0)); }
      } else if (fit === "frame") {
        const hasT = d.title || d.caption, h = H - M * 2.4 - (hasT ? (d.title && d.caption ? 170 : 110) * u : 0), w = Math.min(W - M * 2, h * (E.wide ? 1.78 : 1.2)), x = (W - w) / 2, y = M * 1.1 + (1 - p) * 40 * u;
        ctx.save(); ctx.globalAlpha *= p; kit.card(ctx, S, x - 14 * u, y - 14 * u, w + 28 * u, h + 28 * u, { r: k.radius * u * 0.45, fill: "#0b0f19", stroke: "transparent" });
        ctx.save(); NS.rr(ctx, x, y, w, h, k.radius * u * 0.3); ctx.clip(); draw(x, y, w, h, "cover"); ctx.restore(); ctx.restore();
        if (hasT) foot(H - M * 0.8, k.ink);
      } else {
        ctx.save(); ctx.globalAlpha *= p; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); draw(0, 0, W, H, "contain"); ctx.restore();
        if (d.title || d.caption) { const g = ctx.createLinearGradient(0, H * 0.7, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = g; ctx.fillRect(0, H * 0.7, W, H * 0.3); foot(H - M * 0.7, "#fff", { c: "rgba(0,0,0,.7)", b: 14 * u, y: 2 * u }); }
      }
    },
  });
})();
