/* Nigar Studio — promo kit (1): device showcase, feature grid, download / CTA badges */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT;
  NS.SCENE_GROUPS.splice(NS.SCENE_GROUPS.length - 1, 0, ["promo", N("تبلیغات و معرفی محصول", "ڕیکلام و ناساندنی بەرهەم", "Promo & product")]);

  // ---- shared helpers (also used by the rest of the promo kit) -------------------------------------------------------------------
  const li = (S) => (S.lang === "fa" ? 0 : S.lang === "ku" ? 1 : 2), tr = (S, a) => a[li(S)];
  /** platforms: glyph + names (generic glyphs only — no trademarked logos) */
  const PLAT = {
    android: { g: "🤖", n: ["اندروید", "ئەندرۆید", "Android"], f: ["فایل APK", "فایلی APK", "APK file"] },
    windows: { g: "🪟", n: ["ویندوز", "ویندۆز", "Windows"], f: ["نصب‌کننده‌ی EXE", "دامەزرێنەری EXE", "EXE installer"] },
    linux: { g: "🐧", n: ["لینوکس", "لینوکس", "Linux"], f: ["بسته‌ی deb / AppImage", "deb / AppImage", "deb / AppImage"] },
    mac: { g: "🍎", n: ["مک", "ماک", "macOS"], f: ["فایل DMG", "فایلی DMG", "DMG file"] },
    web: { g: "🌐", n: ["وب", "وێب", "Web"], f: ["بدون نصب، در مرورگر", "بێ دامەزراندن لە وێبگەڕ", "No install, in the browser"] },
  };
  const platOpts = OPT([["none", "بدون نشان", "بێ نیشان", "No badge"], ["android", "اندروید", "ئەندرۆید", "Android"], ["windows", "ویندوز", "ویندۆز", "Windows"], ["linux", "لینوکس", "لینوکس", "Linux"], ["mac", "مک", "ماک", "macOS"], ["web", "وب", "وێب", "Web"]]);
  /** alignment for text anchored at one edge of a column: the layout's own direction may differ from the project's (Latin words in a Persian project) */
  NS.alignStart = (S, L) => (S.rtl ? (L.dir === "rtl" ? "start" : "end") : L.dir === "rtl" ? "end" : "start");
  NS.promo = { PLAT, platOpts, li, tr };
  /** a tick drawn as a path (the ✓ glyph is missing from many fonts) */
  NS.promo.check = (ctx, cx, cy, s, color, lw) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || Math.max(2, s * 0.22); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.02); ctx.lineTo(cx - s * 0.12, cy + s * 0.4); ctx.lineTo(cx + s * 0.52, cy - s * 0.4); ctx.stroke(); ctx.restore(); };

  /** content of a screen: the user's screenshot, or the built-in sample app UI */
  const screen = (ctx, S, asset, x, y, w, h, T, r) => {
    ctx.save(); NS.rr(ctx, x, y, w, h, r); ctx.clip();
    if (asset) kit.picture(ctx, S, asset, x, y, w, h, T, { fit: "cover", r: 0, kb: false }); else NS.demo.mock(ctx, S, x, y, w, h, T);
    ctx.restore();
  };
  /** diagonal light sweep over a screen */
  const glare = (ctx, x, y, w, h, r, q) => {
    if (q <= 0 || q >= 1) return; ctx.save(); NS.rr(ctx, x, y, w, h, r); ctx.clip();
    const cx = x - w * 0.4 + q * w * 1.8, g = ctx.createLinearGradient(cx - w * 0.18, y, cx + w * 0.18, y + h * 0.4); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore();
  };

  // ---- device frames: each draws the hardware + screen and returns the screen rect -----------------------------------------------
  const ASPECT = { phone: 0.47, tablet: 1.4, laptop: 1.5, desktop: 1.6 };
  const frameOf = (ctx, S, kind, x, y, w, h, T, asset, plat) => {
    const { k, E } = S, u = E.u, dark = k.dark, body = dark ? "#0b0f19" : "#1a2133", edge = dark ? "#2a3550" : "#cfd7e6";
    if (kind === "phone" || kind === "tablet") {
      const ph = kind === "phone", r = (ph ? 0.15 : 0.05) * Math.min(w, h), bz = (ph ? 0.036 : 0.03) * Math.min(w, h) * (ph ? 2.1 : 1.6);
      NS.panel(ctx, x, y, w, h, r, { fill: body, stroke: edge, lw: Math.max(2, u * 3), shadow: { c: "rgba(0,0,0,.45)", b: 50 * u, y: 20 * u } });
      const sx = x + bz, sy = y + bz, sw = w - bz * 2, sh = h - bz * 2, sr = r - bz * 0.6;
      screen(ctx, S, asset, sx, sy, sw, sh, T, sr);
      if (ph) { if (plat === "android" || plat === "none" || !plat) NS.circle(ctx, x + w / 2, sy + sw * 0.045, sw * 0.022, "#05070c"); else { NS.panel(ctx, x + w * 0.34, sy + sw * 0.02, w * 0.32, sw * 0.07, sw * 0.035, { fill: "#05070c" }); } NS.panel(ctx, x + w * 0.36, y + h - bz * 0.62, w * 0.28, Math.max(2, u * 4), 4 * u, { fill: "rgba(255,255,255,.55)" }); }
      return { x: sx, y: sy, w: sw, h: sh, r: sr };
    }
    if (kind === "laptop") {
      const lidH = h * 0.93, bz = w * 0.018, r = w * 0.022;
      NS.panel(ctx, x + w * 0.04, y, w * 0.92, lidH, r, { fill: body, stroke: edge, lw: Math.max(2, u * 3), shadow: { c: "rgba(0,0,0,.4)", b: 46 * u, y: 18 * u } });
      const sx = x + w * 0.04 + bz, sy = y + bz, sw = w * 0.92 - bz * 2, sh = lidH - bz * 2; screen(ctx, S, asset, sx, sy, sw, sh, T, r * 0.5);
      NS.circle(ctx, x + w / 2, y + bz * 0.5, Math.max(1.5, bz * 0.14), "#2a3550");
      ctx.beginPath(); ctx.moveTo(x, y + lidH); ctx.lineTo(x + w, y + lidH); ctx.lineTo(x + w * 0.975, y + h); ctx.lineTo(x + w * 0.025, y + h); ctx.closePath(); ctx.fillStyle = dark ? "#222c42" : "#c3ccdd"; ctx.fill();
      NS.panel(ctx, x + w * 0.42, y + lidH, w * 0.16, h * 0.028, h * 0.014, { fill: dark ? "#141b2c" : "#a9b4cb" });
      return { x: sx, y: sy, w: sw, h: sh, r: r * 0.5 };
    }
    // desktop window — title bar follows the platform's style
    const R = k.radius * u * 0.35, tb = Math.max(34 * u, h * 0.07);
    NS.panel(ctx, x, y, w, h, R, { fill: dark ? "#171d2b" : "#ffffff", stroke: edge, lw: Math.max(2, u * 2.5), shadow: { c: "rgba(0,0,0,.42)", b: 50 * u, y: 20 * u } });
    ctx.save(); NS.rr(ctx, x, y, w, tb + R, R); ctx.clip(); ctx.fillStyle = dark ? "#0f1420" : (plat === "linux" ? "#dfe3ec" : "#e8edf6"); ctx.fillRect(x, y, w, tb); ctx.restore();
    const my = y + tb / 2, ic = tb * 0.26, lw = Math.max(1.6, u * 2.2); ctx.save(); ctx.strokeStyle = dark ? "#9fb0d0" : "#5a6784"; ctx.lineWidth = lw; ctx.lineCap = "round";
    if (plat === "windows") { for (let i = 0; i < 3; i++) { const cx = x + w - tb * (0.75 + (2 - i) * 1.15); ctx.beginPath(); if (i === 0) { ctx.moveTo(cx - ic, my); ctx.lineTo(cx + ic, my); } else if (i === 1) { ctx.rect(cx - ic, my - ic, ic * 2, ic * 2); } else { ctx.moveTo(cx - ic, my - ic); ctx.lineTo(cx + ic, my + ic); ctx.moveTo(cx + ic, my - ic); ctx.lineTo(cx - ic, my + ic); } ctx.stroke(); } }
    else if (plat === "linux") { NS.circle(ctx, x + w - tb * 0.8, my, tb * 0.3, dark ? "#2a3550" : "#c5cde0"); ctx.beginPath(); const c = x + w - tb * 0.8, s = tb * 0.12; ctx.moveTo(c - s, my - s); ctx.lineTo(c + s, my + s); ctx.moveTo(c + s, my - s); ctx.lineTo(c - s, my + s); ctx.stroke(); }
    else ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => NS.circle(ctx, x + tb * 0.7 + i * tb * 0.55, my, tb * 0.19, c));
    ctx.restore();
    const sx = x, sy = y + tb, sw = w, sh = h - tb; ctx.save(); NS.rr(ctx, x, y, w, h, R); ctx.clip(); screen(ctx, S, asset, sx, sy, sw, sh, T, 0); ctx.restore();
    return { x: sx, y: sy, w: sw, h: sh, r: 0 };
  };
  NS.promo.frame = frameOf;

  // ============================================================================ devices
  const dT = (d) => ({ end: 4.8 + (d.caption ? 0.8 : 0) });
  NS.regScene("devices", {
    icon: "📱", grp: "promo", n: N("نمایش محصول روی دستگاه", "پیشاندانی بەرهەم لەسەر ئامێر", "Product on a device"),
    def: () => ({ title: "", device: "phone", platform: "android", asset: null, asset2: null, caption: "", float: true, tilt: true }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("device", "sel", "دستگاه", "ئامێر", "Device", { opts: OPT([["phone", "موبایل", "مۆبایل", "Phone"], ["tablet", "تبلت", "تابلێت", "Tablet"], ["laptop", "لپ‌تاپ", "لاپتۆپ", "Laptop"], ["desktop", "پنجره‌ی دسکتاپ", "پەنجەرەی دێسکتۆپ", "Desktop window"], ["multi", "لپ‌تاپ + موبایل", "لاپتۆپ + مۆبایل", "Laptop + phone"]]) }),
      F("platform", "sel", "پلتفرم (سبک قاب و نشان)", "پلاتفۆرم", "Platform (frame style & badge)", { opts: platOpts }),
      F("asset", "asset", "اسکرین‌شات برنامه", "سکرینشۆتی بەرنامە", "App screenshot"), F("asset2", "asset", "اسکرین‌شات دوم (برای حالت ترکیبی)", "سکرینشۆتی دووەم", "Second screenshot (combo)"),
      F("caption", "text", "زیرنویس", "ژێرنووس", "Caption"), F("float", "bool", "شناور شدن آرام", "ئاوا بوونی هێمن", "Gentle floating"), F("tilt", "bool", "ورود با چرخش", "هاتنە ژوورەوە بە لار بوونەوە", "Tilted entrance")],
    dur: (d) => dT(d).end, label: (d) => NS.stripMarkup(d.title || d.caption || ""),
    cues: (d) => [{ t: 0.15, k: "swipe" }, { t: 0.75, k: "pop" }, { t: 1.5, k: "sparkle" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), kind = d.device || "phone", plat = d.platform || "none";
      const top = d.title ? kit.heading(ctx, S, T, d.title, { center: E.tall }) : M * 0.6, res = (d.caption ? 110 : 0) * u + (plat !== "none" ? 70 * u : 0) + M * 0.5;
      const ax = M, ay = top + 10 * u, aw = W - M * 2, ah = H - ay - res; if (ah < 60 * u || aw < 60 * u) return;
      const asp = kind === "multi" ? (E.tall ? 1.2 : 1.9) : ASPECT[kind] || 1; let dh = Math.min(ah, aw / asp), dw = dh * asp;
      const p = prog(T, 0.15, 1.0, ease.back), fl = d.float === false ? 0 : Math.sin(T * 1.5) * 7 * u * clamp(p), cx = W / 2, cy = ay + ah / 2 + fl;
      // soft glow behind the hardware
      const gr = Math.max(dw, dh) * 0.75, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr); g.addColorStop(0, rgba(k.accent, 0.34 + 0.06 * Math.sin(T * 2))); g.addColorStop(1, rgba(k.accent, 0)); ctx.save(); ctx.globalAlpha *= clamp(p * 1.4); ctx.fillStyle = g; ctx.fillRect(cx - gr, cy - gr, gr * 2, gr * 2); ctx.restore();
      ctx.save(); ctx.globalAlpha *= clamp(p * 1.5); const sc = 0.82 + 0.18 * Math.min(1.08, p); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(d.tilt === false ? 0 : (1 - clamp(p)) * (S.rtl ? 0.12 : -0.12)); ctx.translate(-cx, -cy + (1 - clamp(p)) * 60 * u);
      const x0 = cx - dw / 2, y0 = cy - dh / 2; let scr;
      if (kind === "multi") {
        const lw = dw * 0.74, lh = lw / ASPECT.laptop, pw = dh * 0.82 * ASPECT.phone, ph = dh * 0.82, lx = S.rtl ? x0 + dw - lw : x0, px = S.rtl ? x0 : x0 + dw - pw;
        frameOf(ctx, S, "laptop", lx, y0 + (dh - lh) * 0.35, lw, lh, T, d.asset, plat);
        const pp = prog(T, 0.55, 0.9, ease.back); ctx.save(); ctx.globalAlpha *= clamp(pp * 1.5); ctx.translate(0, (1 - clamp(pp)) * 40 * u); scr = frameOf(ctx, S, "phone", px, y0 + dh - ph, pw, ph, T, d.asset2 || d.asset, plat === "windows" || plat === "linux" ? "android" : plat); ctx.restore();
      } else scr = frameOf(ctx, S, kind, x0, y0, dw, dh, T, d.asset, plat);
      if (scr) glare(ctx, scr.x, scr.y, scr.w, scr.h, scr.r, prog(T, 1.3, 1.0));
      ctx.restore();
      let by = ay + ah + 36 * u;
      if (plat !== "none" && PLAT[plat]) { const pp = prog(T, 1.2, 0.6, ease.back); if (pp > 0) { const wd = kit.pill(ctx, S, `${PLAT[plat].g}  ${tr(S, PLAT[plat].n)}`, W / 2, by + 14 * u, 30 * u, { sc: pp, a: clamp(pp * 2) }); by += 66 * u; } }
      if (d.caption) { const L = NS.fit(ctx, d.caption, W - M * 2.4, 100 * u, 44 * u, { fam: k.F.body, w: 500, lh: 1.35, min: 16 * u }); NS.drawLayout(ctx, L, W / 2, by + 6 * u, { align: "center", color: k.ink, strong: k.accent, a: prog(T, 1.5, 0.7) }); }
    },
  });
  // ============================================================================ features
  const fItems = (d) => (d.items || []).filter((it) => it && (it.t || it.s));
  const fT = (d) => { const n = Math.max(1, fItems(d).length); return { start: 1.0, step: 0.38, all: 1.0 + n * 0.38 + 0.6, end: 1.0 + n * 0.38 + 0.6 + Math.max(2.2, n * 0.8) }; };
  NS.regScene("features", {
    icon: "✨", grp: "promo", n: N("ویژگی‌های محصول", "تایبەتمەندییەکانی بەرهەم", "Feature highlights"),
    def: () => ({ title: "", items: [{ i: "⚡", t: "", s: "" }, { i: "🔒", t: "", s: "" }, { i: "🎨", t: "", s: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("items", "list", "ویژگی‌ها", "تایبەتمەندییەکان", "Features", { max: 9, add: () => ({ i: "✨", t: "", s: "" }), of: [F("i", "emoji", "آیکن", "ئایکۆن", "Icon"), F("t", "text", "عنوان ویژگی", "ناونیشان", "Feature name"), F("s", "text", "توضیح کوتاه", "ڕوونکردنەوە", "Short description")] })],
    dur: (d) => fT(d).end, label: (d) => NS.stripMarkup(d.title || (fItems(d)[0] || {}).t || ""),
    cues: (d) => { const t = fT(d), c = [{ t: 0.3, k: "swipe" }]; fItems(d).forEach((_, i) => c.push({ t: t.start + i * t.step, k: "pop" })); c.push({ t: t.all, k: "sparkle" }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), it = fItems(d), n = it.length; if (!n) return; const tm = fT(d);
      const top = kit.heading(ctx, S, T, d.title, { center: E.tall }), cols = E.tall ? (n > 5 ? 2 : 1) : n <= 2 ? n : n === 4 ? 2 : n <= 6 && n !== 5 ? 3 : 3, rows = Math.ceil(n / cols), gap = 22 * u;
      const ay = top + 14 * u, ah = H - ay - M * 0.8, cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = Math.min(ah / rows - gap * (rows > 1 ? (rows - 1) / rows : 0), cols === 1 ? 190 * u : 330 * u);
      const gy = ay + Math.max(0, (ah - rows * ch - (rows - 1) * gap) / 2), hi = T > tm.all ? Math.floor((T - tm.all) / 0.95) % n : -1;
      it.forEach((o, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, x = M + c * (cw + gap), y = gy + r * (ch + gap), p = prog(T, tm.start + i * tm.step, 0.6, ease.back); if (p <= 0) return;
        const on = i === hi ? ease.io(1 - Math.abs(((T - tm.all) % 0.95) / 0.95 * 2 - 1)) : 0, pad = 24 * u;
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.6); const sc = 0.86 + 0.14 * Math.min(1.1, p) + 0.025 * on; ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(sc, sc); ctx.translate(-x - cw / 2, -y - ch / 2 + (1 - clamp(p)) * 28 * u);
        kit.card(ctx, S, x, y, cw, ch, { r: k.radius * u * 0.7, stroke: on > 0.05 ? mix(k.line, k.accent, on) : k.line });
        if (on > 0.02) { NS.panel(ctx, x, y, cw, ch, k.radius * u * 0.7, { stroke: rgba(k.accent, 0.9 * on), lw: 4 * u }); }
        const row = cols === 1 || ch < 200 * u, ib = Math.min(ch * 0.36, 86 * u) * (row ? 1.15 : 1), ix = S.rtl ? x + cw - pad - ib / 2 : x + pad + ib / 2, iy = row ? y + ch / 2 : y + pad + ib / 2;
        NS.circle(ctx, ix, iy, ib / 2, rgba(k.accent, 0.14 + 0.1 * on)); kit.icon(ctx, S, o.i || "✨", ix, iy, ib * 0.58);
        const tx = row ? (S.rtl ? ix - ib / 2 - pad * 0.7 : ix + ib / 2 + pad * 0.7) : (S.rtl ? x + cw - pad : x + pad), tw = row ? cw - pad * 2.6 - ib : cw - pad * 2, ty = row ? y + pad * 0.7 : y + pad + ib + 14 * u, th = y + ch - pad * 0.6 - ty;
        const tL = NS.fit(ctx, o.t || " ", tw, th * 0.42, 44 * u, { fam: k.F.display, w: 700, lh: 1.2, min: 16 * u }); NS.drawLayout(ctx, tL, tx, ty, { align: NS.alignStart(S, tL), color: k.ink, strong: k.accent });
        if (o.s) { const sL = NS.fit(ctx, o.s, tw, th - tL.h - 8 * u, 30 * u, { fam: k.F.body, w: 400, lh: 1.4, min: 13 * u }); NS.drawLayout(ctx, sL, tx, ty + tL.h + 8 * u, { align: NS.alignStart(S, sL), color: k.muted || rgba(k.ink, 0.7) }); }
        ctx.restore();
      });
    },
  });

  // ============================================================================ download / call to action
  const LB = { get: ["دریافت برای", "وەرگرتن بۆ", "Get it for"], dl: ["در حال دانلود…", "دابەزاندن…", "Downloading…"], ok: ["آماده‌ی نصب", "ئامادەیە بۆ دامەزراندن", "Ready to install"], ver: ["نسخه", "وەشان", "Version"] };
  const dlPlats = (d) => { const l = ["android", "windows", "linux", "mac", "web"].filter((p) => d[p]); return l.length ? l : ["android", "windows", "linux"]; };
  const dlT = (d) => { const n = dlPlats(d).length, tp = 1.0 + n * 0.3 + 0.5; return { tp, fill: tp + 0.5, done: tp + 0.5 + 1.5, end: tp + 0.5 + 1.5 + 2.2 }; };
  NS.regScene("download", {
    icon: "⬇️", grp: "promo", n: N("دانلود و دعوت به اقدام", "دابەزاندن و بانگەواز", "Download & call to action"),
    def: () => ({ app: "", sub: "", android: true, windows: true, linux: true, mac: false, web: false, url: "", ver: "" }),
    fields: [F("app", "text", "نام برنامه", "ناوی بەرنامە", "App name"), F("sub", "text", "شعار یا توضیح کوتاه", "درووشم", "Tagline"),
      F("android", "bool", "اندروید", "ئەندرۆید", "Android"), F("windows", "bool", "ویندوز", "ویندۆز", "Windows"), F("linux", "bool", "لینوکس", "لینوکس", "Linux"), F("mac", "bool", "مک", "ماک", "macOS"), F("web", "bool", "نسخه‌ی وب", "وەشانی وێب", "Web version"),
      F("ver", "text", "شماره‌ی نسخه (اختیاری)", "ژمارەی وەشان", "Version (optional)"), F("url", "text", "نشانی سایت", "ناونیشانی ماڵپەڕ", "Website address")],
    dur: (d) => dlT(d).end, label: (d) => NS.stripMarkup(d.app || ""),
    cues: (d) => { const t = dlT(d), c = [{ t: 0.3, k: "swipe" }]; dlPlats(d).forEach((_, i) => c.push({ t: 1.0 + i * 0.3, k: "pop" })); c.push({ t: t.tp, k: "click" }, { t: t.fill, k: "riser" }, { t: t.done, k: "download" }, { t: t.done + 0.05, k: "sparkle" }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), pl = dlPlats(d), n = pl.length, tm = dlT(d), tall = E.tall;
      // app mark + name + tagline
      const hp = prog(T, 0.1, 0.8, ease.back), hy = M * (tall ? 1.7 : 0.9), ms = (tall ? 120 : 96) * u; ctx.save(); ctx.globalAlpha *= clamp(hp * 1.5); ctx.translate(W / 2, hy + ms / 2); ctx.scale(0.7 + 0.3 * Math.min(1.1, hp), 0.7 + 0.3 * Math.min(1.1, hp)); NS.panel(ctx, -ms / 2, -ms / 2, ms, ms, ms * 0.26, { fill: k.accent, shadow: { c: rgba(k.accent, 0.5), b: 40 * u, y: 10 * u } }); kit.mark(ctx, 0, 0, ms * 0.3, { ink: "#fff", accent: "#fff", accent2: rgba("#ffffff", 0.7) }); ctx.restore();
      let y = hy + ms + 26 * u; const nL = NS.fit(ctx, d.app || " ", W - M * 2, 130 * u, 84 * u, { fam: k.F.display, w: 800, lh: 1.15, min: 28 * u }); NS.drawLayout(ctx, nL, W / 2, y, { align: "center", color: k.ink, strong: k.accent, anim: NS.wordAnim(T, 0.4, S.es === "none" ? "none" : "rise", { u, step: 0.08 }) }); y += nL.h + 10 * u;
      if (d.sub) { const sL = NS.fit(ctx, d.sub, W - M * 2.6, 100 * u, 40 * u, { fam: k.F.body, w: 500, lh: 1.35, min: 15 * u }); NS.drawLayout(ctx, sL, W / 2, y, { align: "center", color: k.muted || rgba(k.ink, 0.7), a: prog(T, 0.8, 0.6) }); y += sL.h; }
      // badges
      const by0 = y + 36 * u, byEnd = H - M * (d.url || d.ver ? 2.5 : 1.7) - 70 * u, cols = tall ? 1 : Math.min(n, 3), rows = Math.ceil(n / cols), gap = 22 * u, bw = Math.min((W - M * 2 - gap * (cols - 1)) / cols, 520 * u), bh = Math.min(150 * u, (byEnd - by0 - gap * (rows - 1)) / rows), gx0 = (W - (bw * cols + gap * (cols - 1))) / 2;
      const pr = prog(T, tm.tp, 0.35), press = pr > 0 && pr < 1 ? Math.sin(pr * Math.PI) : 0;
      pl.forEach((pk, i) => {
        const r = Math.floor(i / cols), c0 = i % cols, c = S.rtl ? cols - 1 - c0 : c0, rowN = Math.min(cols, n - r * cols), off = (cols - rowN) * (bw + gap) / 2, x = gx0 + c * (bw + gap) + (S.rtl ? -off : off), yy = by0 + r * (bh + gap), p = prog(T, 1.0 + i * 0.3, 0.55, ease.back); if (p <= 0) return;
        const first = i === 0; ctx.save(); ctx.globalAlpha *= clamp(p * 1.7); const sc = (0.85 + 0.15 * Math.min(1.1, p)) * (first ? 1 - 0.05 * press : 1); ctx.translate(x + bw / 2, yy + bh / 2); ctx.scale(sc, sc); ctx.translate(-x - bw / 2, -yy - bh / 2 + (1 - clamp(p)) * 30 * u);
        NS.panel(ctx, x, yy, bw, bh, bh * 0.24, { fill: k.dark ? "#0b0f19" : "#111827", stroke: first && T > tm.tp ? k.accent : "rgba(255,255,255,.18)", lw: Math.max(2, u * 3), shadow: { c: "rgba(0,0,0,.35)", b: 30 * u, y: 10 * u } });
        const gx = S.rtl ? x + bw - bh * 0.5 : x + bh * 0.5; kit.icon(ctx, S, PLAT[pk].g, gx, yy + bh / 2, bh * 0.46);
        const tx = S.rtl ? gx - bh * 0.42 : gx + bh * 0.42, al = S.rtl ? "right" : "left", tw = bw - bh * 1.15;
        NS.text(ctx, tr(S, LB.get), tx, yy + bh * 0.36, bh * 0.17, { color: "rgba(255,255,255,.7)", w: 500, fam: k.F.body, align: al }); const nm = tr(S, PLAT[pk].n), ns = NS.fitLine(ctx, nm, tw, bh * 0.34, { w: 800, fam: k.F.display, min: 12 * u });
        NS.text(ctx, nm, tx, yy + bh * 0.68, ns, { color: "#fff", w: 800, fam: k.F.display, align: al }); const fs = NS.fitLine(ctx, tr(S, PLAT[pk].f), tw, bh * 0.15, { w: 400, fam: k.F.body, min: 10 * u }); NS.text(ctx, tr(S, PLAT[pk].f), tx, yy + bh * 0.88, fs, { color: "rgba(255,255,255,.55)", w: 400, fam: k.F.body, align: al });
        if (first && pr > 0 && pr < 1) { NS.panel(ctx, x - pr * 26 * u, yy - pr * 26 * u, bw + pr * 52 * u, bh + pr * 52 * u, bh * 0.24 + pr * 26 * u, { stroke: rgba(k.accent, 0.6 * (1 - pr)), lw: 4 * u }); }
        ctx.restore();
      });
      // progress -> ready
      const fy = Math.min(H - M * 2.2 - 40 * u, by0 + rows * (bh + gap) + 64 * u), fp = prog(T, tm.fill, tm.done - tm.fill, ease.io), dn = T >= tm.done ? prog(T, tm.done, 0.5, ease.back) : 0, ba = prog(T, tm.tp, 0.3);
      if (ba > 0) { const bw2 = Math.min(W - M * 2, 760 * u), bx = (W - bw2) / 2, bh2 = 16 * u; ctx.save(); ctx.globalAlpha *= ba * (1 - 0.0 * dn); NS.panel(ctx, bx, fy, bw2, bh2, bh2 / 2, { fill: rgba(k.ink, 0.12) }); if (fp > 0) NS.panel(ctx, bx, fy, Math.max(bh2, bw2 * fp), bh2, bh2 / 2, { fill: dn > 0 ? k.good : k.accent });
        const lab = dn > 0 ? tr(S, LB.ok) : tr(S, LB.dl), lw2 = NS.measure(ctx, lab, 700, 30 * u, k.F.body), off = dn > 0 ? 22 * u : 0;
        NS.text(ctx, lab, W / 2 + off, fy + bh2 + 40 * u, 30 * u, { color: dn > 0 ? k.good : k.muted || k.ink, w: 700, fam: k.F.body, scale: dn > 0 ? 1 + 0.08 * Math.sin(Math.min(1, dn) * Math.PI) : 1 });
        if (dn > 0) NS.promo.check(ctx, W / 2 + off - lw2 / 2 - 26 * u, fy + bh2 + 30 * u, 22 * u, k.good); ctx.restore(); }
      const ep = prog(T, tm.done + 0.3, 0.6, ease.out), by2 = H - M * 0.95;
      if (ep > 0) {   // version pill (left) + address pill (right), centred as a pair
        const vs = d.ver ? kit.d(S, `${tr(S, LB.ver)} ${d.ver}`) : "", us = d.url ? kit.d(S, d.url) : "", sz = 30 * u, wv = vs ? NS.measure(ctx, vs, 700, sz, k.F.body) + sz * 1.5 : 0, wu = us ? NS.measure(ctx, us, 700, sz, k.F.body) + sz * 1.5 : 0, g2 = vs && us ? 18 * u : 0, x0 = W / 2 - (wv + wu + g2) / 2;
        if (vs) kit.pill(ctx, S, vs, x0 + wv / 2, by2, sz, { a: ep, sc: 0.9 + 0.1 * ep });
        if (us) kit.pill(ctx, S, us, x0 + wv + g2 + wu / 2, by2, sz, { a: ep, sc: 0.9 + 0.1 * ep, fill: k.accent, ink: "#fff", stroke: k.accent });
      }
    },
  });
})();
