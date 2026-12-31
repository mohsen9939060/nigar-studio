/* Nigar Studio — promo kit (2): kinetic text, logo reveal, pricing, reviews, platform hub, launch countdown */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, P = NS.promo, PLAT = P.PLAT, tr = P.tr;
  const rnd = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  /** deterministic confetti burst — the same picture for the same time, so scrubbing and export agree */
  const burst = (ctx, S, cx, cy, t, n, seed, o = {}) => {
    if (t <= 0 || t > 2.8) return; const k = S.k, u = S.E.u, cols = [k.accent, k.accent2, "#ffc83d", "#ff5d73", "#3ddc97", "#ffffff"];
    for (let i = 0; i < n; i++) {
      const a = rnd(i, seed) * Math.PI * 2, sp = (o.speed || 700) * u * (0.35 + rnd(i, seed + 1)), f = t * (1 - 0.3 * Math.min(t, 1.4)), x = cx + Math.cos(a) * sp * f, y = cy + Math.sin(a) * sp * f + 380 * u * t * t * (o.grav ?? 1);
      ctx.save(); ctx.globalAlpha *= clamp(1 - (t - 1.3) / 1.4) * (o.a ?? 1); ctx.fillStyle = cols[i % cols.length]; ctx.translate(x, y); ctx.rotate(rnd(i, seed + 2) * 6 + t * (3 + rnd(i, seed + 3) * 6));
      const s = (7 + rnd(i, seed + 4) * 9) * u; if (i % 3) ctx.fillRect(-s / 2, -s / 4, s, s / 2); else { ctx.beginPath(); ctx.arc(0, 0, s / 3, 0, 7); ctx.fill(); } ctx.restore();
    }
  };
  NS.promo.burst = burst;
  const sec = (S, a) => a[P.li(S)];

  // ============================================================================ kinetic typography
  const kLines = (d) => (d.lines || []).filter((s) => s && String(s).trim());
  const kT = (d) => { const n = Math.max(1, kLines(d).length), per = clamp(+d.per || 1.0, 0.5, 3); return { per, n, end: 0.3 + n * per + 1.4 }; };
  const STY = ["slam", "slide", "zoom", "rise"];
  NS.regScene("kinetic", {
    icon: "🅰", grp: "promo", n: N("تایپوگرافی متحرک", "تایپۆگرافیی جوڵاو", "Kinetic typography"),
    def: () => ({ lines: ["", "", ""], style: "mix", per: 1.0, flash: true }),
    fields: [F("lines", "list", "جمله‌ها (هر کدام یک ضربه)", "ڕستەکان", "Lines (one beat each)", { max: 10, add: () => "", of: "str" }),
      F("style", "sel", "سبک حرکت", "شێوازی جوڵە", "Motion style", { opts: OPT([["mix", "ترکیبی", "تێکەڵ", "Mixed"], ["slam", "کوبیدن", "کوتان", "Slam"], ["slide", "لغزش", "خزین", "Slide"], ["zoom", "زوم", "زووم", "Zoom"], ["rise", "بالا آمدن", "بەرزبوونەوە", "Rise"]]) }),
      F("per", "range", "زمان هر جمله (ثانیه)", "کاتی هەر ڕستەیەک", "Seconds per line", { min: 0.5, max: 3, step: 0.1 }), F("flash", "bool", "فلش نور روی هر ضربه", "فلاشی ڕووناکی", "Light flash on each beat")],
    dur: (d) => kT(d).end, label: (d) => NS.stripMarkup(kLines(d)[0] || ""),
    cues: (d) => { const t = kT(d), L = kLines(d), c = []; L.forEach((_, i) => c.push({ t: 0.3 + i * t.per, k: i === L.length - 1 ? "stinger" : (d.style || "mix") === "slide" ? "swipe" : "impact" })); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), L = kLines(d), tm = kT(d); if (!L.length) return;
      const idx = clamp(Math.floor((T - 0.3) / tm.per), -1, L.length - 1), lt = T - 0.3 - idx * tm.per, last = idx === L.length - 1;
      if (d.flash !== false && idx >= 0) { const f = Math.exp(-lt * 7); ctx.save(); ctx.fillStyle = rgba(k.accent, 0.22 * f); ctx.fillRect(0, 0, W, H); ctx.restore(); }
      // faint ring pulse behind the words
      if (idx >= 0) { const q = clamp(lt / 0.9); NS.circle(ctx, W / 2, H / 2, Math.min(W, H) * (0.15 + 0.5 * q), null, rgba(k.accent, 0.35 * (1 - q)), 6 * u); }
      for (let j = Math.max(0, idx - 1); j <= idx; j++) {
        const t0 = j * tm.per, tt = T - 0.3 - t0, out = j < idx ? clamp((T - 0.3 - (t0 + tm.per)) / 0.22) : 0, p = prog(T, 0.3 + t0, 0.45, ease.out), st = d.style && d.style !== "mix" ? d.style : STY[j % 4];
        if (p <= 0 || out >= 1) continue; const isLast = j === L.length - 1, size = (E.tall ? 150 : 170) * u;
        const Lay = NS.fit(ctx, String(L[j]), W - M * 2, H - M * 3, size, { fam: k.F.display, w: 800, lh: 1.15, min: 30 * u });
        ctx.save(); ctx.globalAlpha *= (1 - out) * clamp(p * 2.5); ctx.translate(W / 2, H / 2);
        if (st === "slam") { const s = 1 + 0.9 * Math.exp(-tt * 9) * (1 - clamp(tt / 0.5)); ctx.scale(s, s); ctx.translate(0, Math.sin(tt * 60) * 5 * u * Math.exp(-tt * 10)); }
        else if (st === "slide") { ctx.translate((S.rtl ? -1 : 1) * (1 - p) * -W * 0.35 + out * (S.rtl ? 1 : -1) * W * 0.2, 0); }
        else if (st === "zoom") { const s = 0.4 + 0.6 * p + out * 1.2; ctx.scale(s, s); }
        else { ctx.translate(0, (1 - p) * 90 * u - out * 70 * u); }
        NS.drawLayout(ctx, Lay, 0, -Lay.h / 2, { align: "center", color: isLast ? k.accent : k.ink, strong: isLast ? k.ink : k.accent, shadow: { c: rgba(k.accent, 0.25), b: 30 * u, y: 6 * u } }); ctx.restore();
        if (isLast) { const bp = prog(T, 0.3 + t0 + 0.35, 0.6, ease.out), bw = Math.min(Lay.w || W * 0.4, W - M * 2) * 0.6; NS.panel(ctx, W / 2 - bw * bp / 2, H / 2 + Lay.h / 2 + 22 * u, bw * bp, 10 * u, 5 * u, { fill: k.accent2 }); }
      }
    },
  });

  // ============================================================================ logo reveal
  NS.regScene("logoreveal", {
    icon: "◈", grp: "promo", n: N("نمایش لوگو (سینمایی)", "پیشاندانی لۆگۆ (سینەمایی)", "Logo reveal"),
    def: () => ({ asset: null, name: "", tagline: "", burst: true }),
    fields: [F("asset", "asset", "لوگو (PNG شفاف بهتر است)", "لۆگۆ", "Logo (transparent PNG works best)"), F("name", "text", "نام برند یا برنامه", "ناوی براند", "Brand / app name"), F("tagline", "text", "شعار", "درووشم", "Tagline"), F("burst", "bool", "انفجار ذرات", "تەقینەوەی پارچەکان", "Particle burst")],
    dur: () => 5.4, label: (d) => NS.stripMarkup(d.name || ""),
    cues: () => [{ t: 0.05, k: "riser" }, { t: 1.25, k: "impact" }, { t: 1.3, k: "sparkle" }, { t: 2.1, k: "stinger" }],
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), cx = W / 2, cy = H * (d.name || d.tagline ? 0.4 : 0.5), sz = Math.min(W, H) * (E.tall ? 0.34 : 0.4), hit = 1.25;
      // spotlight that opens before the hit
      const sp = prog(T, 0, hit, ease.io), g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * (0.2 + 0.5 * sp)); g.addColorStop(0, rgba(k.accent, 0.1 + 0.3 * sp)); g.addColorStop(1, rgba(k.accent, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // converging lines before the hit
      if (T < hit) for (let i = 0; i < 14; i++) { const a = rnd(i, 3) * 6.28, r0 = Math.max(W, H) * (0.9 - 0.8 * sp) + rnd(i, 4) * 60 * u; NS.line(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * (r0 + 90 * u * sp), cy + Math.sin(a) * (r0 + 90 * u * sp), rgba(k.accent2, 0.5 * sp), 3 * u); }
      const ht = T - hit, lp = prog(T, hit, 0.9, ease.back), fl = ht > 0 ? Math.exp(-ht * 5) : 0;
      if (T >= hit) { for (let r = 0; r < 3; r++) { const q = clamp((ht - r * 0.12) / 1.1); NS.circle(ctx, cx, cy, sz * (0.5 + 1.8 * q), null, rgba(k.accent, 0.5 * (1 - q)), (10 - r * 3) * u); } ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.35 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (T >= hit) { ctx.save(); ctx.globalAlpha *= clamp(lp * 3); ctx.translate(cx, cy); const s = 0.55 + 0.45 * Math.min(1.12, lp); ctx.scale(s, s); ctx.translate(-cx, -cy);
        if (d.asset) kit.picture(ctx, S, d.asset, cx - sz / 2, cy - sz / 2, sz, sz, T, { fit: "contain", r: 0, kb: false }); else { NS.panel(ctx, cx - sz / 2, cy - sz / 2, sz, sz, sz * 0.26, { fill: k.accent, shadow: { c: rgba(k.accent, 0.55), b: 60 * u, y: 16 * u } }); kit.mark(ctx, cx, cy, sz * 0.22, { ink: "#fff", accent: "#fff", accent2: "rgba(255,255,255,.7)" }); }
        const sw = prog(T, hit + 0.5, 0.9); if (sw > 0 && sw < 1) { ctx.beginPath(); ctx.rect(cx - sz / 2, cy - sz / 2, sz, sz); ctx.clip(); const gx = cx - sz + sw * sz * 2, gl = ctx.createLinearGradient(gx - sz * 0.2, 0, gx + sz * 0.2, 0); gl.addColorStop(0, "rgba(255,255,255,0)"); gl.addColorStop(0.5, "rgba(255,255,255,.55)"); gl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gl; ctx.fillRect(cx - sz / 2, cy - sz / 2, sz, sz); }
        ctx.restore(); }
      if (d.burst !== false) burst(ctx, S, cx, cy, ht, 46, 11, { speed: 760 });
      let y = cy + sz / 2 + 44 * u;
      if (d.name) { const nL = NS.fit(ctx, d.name, W - M * 2, 150 * u, 96 * u, { fam: k.F.display, w: 800, lh: 1.1, min: 28 * u }); NS.drawLayout(ctx, nL, cx, y, { align: "center", color: k.ink, strong: k.accent, a: prog(T, hit + 0.6, 0.5), anim: NS.wordAnim(T, hit + 0.6, S.es === "none" ? "none" : "rise", { u, step: 0.12 }) }); y += nL.h + 12 * u; }
      if (d.tagline) { const tL = NS.fit(ctx, d.tagline, W - M * 2.4, 110 * u, 42 * u, { fam: k.F.body, w: 500, lh: 1.35, min: 15 * u }); NS.drawLayout(ctx, tL, cx, y, { align: "center", color: k.muted || rgba(k.ink, 0.7), a: prog(T, hit + 1.2, 0.7) }); }
    },
  });

  // ============================================================================ pricing
  const plans = (d) => (d.plans || []).filter((p) => p && (p.n || p.p));
  const prT = (d) => { const n = Math.max(1, plans(d).length); return { start: 0.9, step: 0.4, end: 0.9 + n * 0.4 + 3.8 }; };
  const num0 = (s) => { const m = String(s).replace(/[,٬\s]/g, "").match(/^\d+(\.\d+)?$/); return m ? +m[0] : null; };
  NS.regScene("pricing", {
    icon: "💳", grp: "promo", n: N("قیمت و پلن‌ها", "نرخ و پلانەکان", "Pricing plans"),
    def: () => ({ title: "", cur: "", plans: [{ n: "", p: "0", per: "", f: "", hot: false }, { n: "", p: "", per: "", f: "", hot: true }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("cur", "text", "واحد پول (مثلاً $ یا تومان)", "یەکەی دراو", "Currency (e.g. $)"),
      F("plans", "list", "پلن‌ها", "پلانەکان", "Plans", { max: 4, add: () => ({ n: "", p: "", per: "", f: "", hot: false }), of: [F("n", "text", "نام پلن", "ناوی پلان", "Plan name"), F("p", "text", "قیمت (۰ = رایگان)", "نرخ", "Price (0 = free)"), F("per", "text", "دوره (ماه، سال…)", "ماوە", "Period"), F("f", "area", "ویژگی‌ها (هر خط یکی)", "تایبەتمەندییەکان", "Features (one per line)", { rows: 4 }), F("hot", "bool", "پیشنهاد ویژه", "پێشنیاری تایبەت", "Highlight (popular)")] })],
    dur: (d) => prT(d).end, label: (d) => NS.stripMarkup(d.title || (plans(d)[0] || {}).n || ""),
    cues: (d) => { const t = prT(d), c = [{ t: 0.3, k: "swipe" }]; plans(d).forEach((p, i) => { c.push({ t: t.start + i * t.step, k: "pop" }); if (p.hot) c.push({ t: t.start + i * t.step + 0.6, k: "coin" }); }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), pl = plans(d), n = pl.length; if (!n) return; const tm = prT(d), top = kit.heading(ctx, S, T, d.title, { center: E.tall });
      const cols = E.tall ? 1 : n, rows = E.tall ? n : 1, gap = 24 * u, ay = top + 20 * u, ah = H - ay - M * 0.7, cw = Math.min((W - M * 2 - gap * (cols - 1)) / cols, E.tall ? 900 * u : 420 * u), chh = Math.min((ah - gap * (rows - 1)) / rows, E.tall ? 330 * u : 640 * u), gx = (W - (cw * cols + gap * (cols - 1))) / 2, gy = ay + Math.max(0, (ah - chh * rows - gap * (rows - 1)) / 2);
      pl.forEach((o, i) => {
        const c0 = E.tall ? 0 : i, c = S.rtl ? cols - 1 - c0 : c0, r = E.tall ? i : 0, hot = !!o.hot, p = prog(T, tm.start + i * tm.step, 0.6, ease.back); if (p <= 0) return;
        const x = gx + c * (cw + gap), y = gy + r * (chh + gap), sc = (0.85 + 0.15 * Math.min(1.1, p)) * (hot ? 1.04 + 0.012 * Math.sin(T * 3) : 1), pad = 26 * u;
        ctx.save(); ctx.globalAlpha *= clamp(p * 1.7); ctx.translate(x + cw / 2, y + chh / 2); ctx.scale(sc, sc); ctx.translate(-x - cw / 2, -y - chh / 2 + (1 - clamp(p)) * 36 * u);
        kit.card(ctx, S, x, y, cw, chh, { r: k.radius * u * 0.8, fill: hot ? k.accent : k.surface, stroke: hot ? k.accent2 : k.line }); const ink = hot ? "#fff" : k.ink, sub = hot ? "rgba(255,255,255,.8)" : (k.muted || rgba(k.ink, 0.65));
        const side = E.tall, lw = side ? cw * 0.44 : cw, lx = S.rtl && side ? x + cw - lw : x, tx = lw - pad * 2, mx = lx + lw / 2; let yy = y + pad;
        const nm = NS.fitLine(ctx, o.n || " ", tx - (hot && !side ? 120 * u : 0), 40 * u, { w: 800, fam: k.F.display, min: 14 * u }); NS.text(ctx, o.n, mx, yy + nm * 0.9, nm, { color: ink, w: 800, fam: k.F.display }); yy += nm * 1.5;
        if (hot) kit.pill(ctx, S, "★ " + sec(S, ["محبوب‌ترین", "بەناوبانگترین", "Most popular"]), x + cw / 2, y - 6 * u, 24 * u, { fill: "#ffc83d", ink: "#1b1b1b", stroke: "#ffc83d", sc: clamp(prog(T, tm.start + i * tm.step + 0.5, 0.4, ease.back)) });
        const v = num0(o.p), q = prog(T, tm.start + i * tm.step + 0.25, 0.9), shown = v === null ? o.p : (v === 0 ? sec(S, ["رایگان", "بێبەرامبەر", "Free"]) : (Math.round(v * q * 100) / 100).toLocaleString("en"));
        const ps = NS.fitLine(ctx, String(shown), tx * 0.9, (side ? 72 : 96) * u, { w: 800, fam: k.F.display, min: 20 * u }); NS.text(ctx, kit.d(S, String(shown)), mx, yy + ps * 0.95, ps, { color: ink, w: 800, fam: k.F.display, rtl: false }); yy += ps * 1.15;
        const cur = [d.cur, o.per ? "/ " + o.per : ""].filter(Boolean).join("  "); if (cur && v !== 0) { NS.text(ctx, cur, mx, yy + 22 * u, 28 * u, { color: sub, w: 500, fam: k.F.body }); } yy += 40 * u;
        const feats = String(o.f || "").split("\n").map((s) => s.trim()).filter(Boolean), fy0 = side ? y + pad : yy, fx0 = side ? (S.rtl ? x + pad : x + lw + pad * 0.4) : x + pad, fw = side ? cw - lw - pad * 1.4 : cw - pad * 2, rowH = Math.min(side ? 62 * u : 58 * u, (y + chh - pad - fy0) / Math.max(1, feats.length)), fs = Math.min(rowH * 0.6, 38 * u);
        if (side) NS.line(ctx, S.rtl ? x + cw - lw : x + lw, y + pad, S.rtl ? x + cw - lw : x + lw, y + chh - pad, hot ? "rgba(255,255,255,.35)" : k.line, 2 * u);
        feats.forEach((s, j) => { const fp = prog(T, tm.start + i * tm.step + 0.6 + j * 0.12, 0.35); if (fp <= 0) return; const fy = fy0 + j * rowH, ex = S.rtl ? fx0 + fw : fx0, al = S.rtl ? "right" : "left"; ctx.save(); ctx.globalAlpha *= fp; P.check(ctx, S.rtl ? ex - fs * 0.45 : ex + fs * 0.45, fy + rowH * 0.5, fs * 0.8, hot ? "#fff" : k.good); NS.text(ctx, s, ex + (S.rtl ? -1 : 1) * fs * 1.4, fy + rowH * 0.62, fs, { color: ink, w: 500, fam: k.F.body, align: al }); ctx.restore(); });
        ctx.restore();
      });
    },
  });

  // ============================================================================ reviews + rating
  const rv = (d) => (d.items || []).filter((o) => o && o.q);
  const rT = (d) => { const n = rv(d).length; return { q0: 2.4, per: 2.7, end: 2.4 + Math.max(1, n) * 2.7 + 0.5 }; };
  const star = (ctx, cx, cy, R, fill, stroke) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.42 : R; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = R * 0.12; ctx.lineJoin = "round"; ctx.stroke(); } };
  NS.regScene("reviews", {
    icon: "⭐", grp: "promo", n: N("امتیاز و نظر کاربران", "هەڵسەنگاندن و بۆچوونی بەکارهێنەران", "Rating & testimonials"),
    def: () => ({ title: "", rating: 4.8, count: "", items: [{ q: "", who: "", role: "" }] }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("rating", "range", "امتیاز", "هەڵسەنگاندن", "Rating", { min: 1, max: 5, step: 0.1 }), F("count", "text", "تعداد (مثلاً «+۱۰ هزار کاربر»)", "ژمارە", "Count (e.g. “10k+ users”)"),
      F("items", "list", "نظرها", "بۆچوونەکان", "Testimonials", { max: 5, add: () => ({ q: "", who: "", role: "" }), of: [F("q", "area", "متن نظر", "دەقی بۆچوون", "Quote", { rows: 3 }), F("who", "text", "نام", "ناو", "Name"), F("role", "text", "نقش یا شهر", "ڕۆڵ", "Role / city")] })],
    dur: (d) => rT(d).end, label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => { const t = rT(d), c = [{ t: 0.4, k: "swipe" }, { t: 1.3, k: "sparkle" }]; rv(d).forEach((_, i) => c.push({ t: t.q0 + i * t.per, k: "notify" })); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), tm = rT(d), it = rv(d), rating = clamp(+d.rating || 5, 0, 5), top = kit.heading(ctx, S, T, d.title, { center: true });
      // big rating + stars
      const rp = prog(T, 0.4, 1.4, ease.out), R = (E.tall ? 54 : 62) * u, sw = R * 2.3, sy = top + 90 * u + (E.tall ? 40 * u : 0), sx = W / 2 - sw * 2;
      NS.text(ctx, kit.d(S, (rating * rp).toFixed(1)), W / 2, sy - R * 0.9, 110 * u, { color: k.ink, w: 800, fam: k.F.display, rtl: false, a: clamp(rp * 3) });
      for (let i = 0; i < 5; i++) { const cx = sx + i * sw, sp = clamp(prog(T, 0.6 + i * 0.16, 0.4, ease.back)); if (sp <= 0.01) continue; ctx.save(); ctx.translate(cx, sy + R * 0.6); ctx.scale(sp, sp); ctx.translate(-cx, -(sy + R * 0.6)); star(ctx, cx, sy + R * 0.6, R, rgba(k.ink, 0.1), null);
        const fr = clamp((rating - i), 0, 1) * rp; if (fr > 0) { ctx.save(); ctx.beginPath(); ctx.rect(cx - R, sy - R, R * 2 * fr, R * 3); ctx.clip(); star(ctx, cx, sy + R * 0.6, R, "#ffc83d", null); ctx.restore(); } ctx.restore(); }
      if (d.count) NS.text(ctx, kit.d(S, d.count), W / 2, sy + R * 2.1, 34 * u, { color: k.muted || rgba(k.ink, 0.7), w: 600, fam: k.F.body, a: prog(T, 1.4, 0.6) });
      // testimonial cards, one at a time
      if (!it.length) return; const idx = clamp(Math.floor((T - tm.q0) / tm.per), -1, it.length - 1); if (idx < 0) return; const lt = T - tm.q0 - idx * tm.per, p = prog(T, tm.q0 + idx * tm.per, 0.55, ease.out), out = idx < it.length - 1 ? clamp((lt - (tm.per - 0.4)) / 0.4) : 0, o = it[idx];
      const cw = Math.min(W - M * 2, 1100 * u), room = Math.max(120 * u, H - (sy + R * 3.1) - M * 0.9), chh = Math.min(room, (E.tall ? 520 : 420) * u), cy0 = sy + R * 3.1 + Math.max(0, room - chh) * 0.5, cx0 = (W - cw) / 2;
      ctx.save(); ctx.globalAlpha *= clamp(p * 1.8) * (1 - out); ctx.translate(0, (1 - p) * 40 * u - out * 20 * u); kit.card(ctx, S, cx0, cy0, cw, chh, { r: k.radius * u * 0.8 });
      const pad = 30 * u, av = Math.min(86 * u, chh * 0.32), ax = S.rtl ? cx0 + cw - pad - av / 2 : cx0 + pad + av / 2, tx = S.rtl ? ax - av / 2 - pad * 0.7 : ax + av / 2 + pad * 0.7, tw = cw - pad * 2.7 - av;
      NS.circle(ctx, ax, cy0 + pad + av / 2, av / 2, rgba(k.accent, 0.18)); NS.text(ctx, [...String(o.who || "؟")][0] || "؟", ax, cy0 + pad + av / 2 + av * 0.17, av * 0.5, { color: k.accent, w: 800, fam: k.F.display });
      NS.text(ctx, o.who, ax, cy0 + pad + av + 30 * u, Math.min(28 * u, av * 0.34), { color: k.ink, w: 700, fam: k.F.body }); if (o.role) NS.text(ctx, o.role, ax, cy0 + pad + av + 30 * u + 28 * u, 22 * u, { color: k.muted || rgba(k.ink, 0.6), w: 400, fam: k.F.body });
      const qL = NS.fit(ctx, "“" + o.q + "”", tw, chh - pad * 2, (E.tall ? 54 : 46) * u, { fam: k.F.body, w: 500, lh: 1.45, min: 15 * u }); NS.drawLayout(ctx, qL, tx, cy0 + (chh - qL.h) / 2, { align: NS.alignStart(S, qL), color: k.ink, strong: k.accent }); ctx.restore();
    },
  });

  // ============================================================================ platform hub
  const hubP = (d) => { const l = ["android", "windows", "linux", "mac", "web"].filter((p) => d[p]); return l.length ? l : ["android", "windows", "linux"]; };
  NS.regScene("platforms", {
    icon: "🖥", grp: "promo", n: N("همه‌ی پلتفرم‌ها (مرکز و شاخه‌ها)", "هەموو پلاتفۆرمەکان", "All platforms (hub)"),
    def: () => ({ title: "", app: "", android: true, windows: true, linux: true, mac: false, web: false }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"), F("app", "text", "نام برنامه (مرکز)", "ناوی بەرنامە", "App name (centre)"), F("android", "bool", "اندروید", "ئەندرۆید", "Android"), F("windows", "bool", "ویندوز", "ویندۆز", "Windows"), F("linux", "bool", "لینوکس", "لینوکس", "Linux"), F("mac", "bool", "مک", "ماک", "macOS"), F("web", "bool", "وب", "وێب", "Web")],
    dur: (d) => 3.6 + hubP(d).length * 0.5, label: (d) => NS.stripMarkup(d.title || d.app || ""),
    cues: (d) => { const c = [{ t: 0.2, k: "pop" }]; hubP(d).forEach((_, i) => c.push({ t: 1.0 + i * 0.35, k: "coin" })); c.push({ t: 1.2 + hubP(d).length * 0.35, k: "sparkle" }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), pl = hubP(d), n = pl.length, top = d.title ? kit.heading(ctx, S, T, d.title, { center: true }) : M * 0.6;
      const cx = W / 2, cy = top + (H - top - M * 0.4) / 2, Rx = Math.min(W * 0.36, E.tall ? W * 0.34 : 520 * u), Ry = Math.min((H - top - M) * 0.36, E.tall ? 520 * u : 270 * u), ms = Math.min(W, H) * (E.tall ? 0.2 : 0.22), hp = prog(T, 0.1, 0.7, ease.back);
      pl.forEach((pk, i) => {
        const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2 + (n === 1 ? 0 : 0), tx = cx + Math.cos(a) * Rx, ty = cy + Math.sin(a) * Ry, t0 = 1.0 + i * 0.35, lp = prog(T, t0 - 0.3, 0.4), tp = prog(T, t0, 0.55, ease.back);
        if (lp > 0) { ctx.save(); ctx.setLineDash([10 * u, 10 * u]); ctx.lineDashOffset = -T * 40 * u; NS.line(ctx, cx, cy, cx + (tx - cx) * lp, cy + (ty - cy) * lp, rgba(k.accent, 0.55), 4 * u); ctx.restore(); }
        if (tp <= 0) return; const ts = Math.min(W, H) * (E.tall ? 0.17 : 0.19), pulse = 1 + 0.03 * Math.sin(T * 3 + i);
        ctx.save(); ctx.globalAlpha *= clamp(tp * 2); ctx.translate(tx, ty); ctx.scale(Math.min(1.1, tp) * pulse, Math.min(1.1, tp) * pulse); NS.panel(ctx, -ts / 2, -ts / 2, ts, ts, ts * 0.24, { fill: k.surface, stroke: k.line, lw: 2 * u, shadow: { c: k.dark ? "rgba(0,0,0,.5)" : "rgba(20,30,60,.16)", b: 30 * u, y: 10 * u } });
        kit.icon(ctx, S, PLAT[pk].g, 0, -ts * 0.08, ts * 0.46); const nm = tr(S, PLAT[pk].n); NS.text(ctx, nm, 0, ts * 0.34, NS.fitLine(ctx, nm, ts * 0.86, ts * 0.17, { w: 800, fam: k.F.display, min: 10 * u }), { color: k.ink, w: 800, fam: k.F.display }); ctx.restore();
      });
      ctx.save(); ctx.globalAlpha *= clamp(hp * 1.6); ctx.translate(cx, cy); ctx.scale(Math.min(1.1, hp), Math.min(1.1, hp)); NS.panel(ctx, -ms / 2, -ms / 2, ms, ms, ms * 0.26, { fill: k.accent, shadow: { c: rgba(k.accent, 0.5), b: 44 * u, y: 12 * u } }); kit.mark(ctx, 0, -ms * (d.app ? 0.06 : 0), ms * 0.2, { ink: "#fff", accent: "#fff", accent2: "rgba(255,255,255,.7)" });
      if (d.app) { const s = NS.fitLine(ctx, d.app, ms * 0.9, ms * 0.17, { w: 800, fam: k.F.display, min: 10 * u }); NS.text(ctx, d.app, 0, ms * 0.36, s, { color: "#fff", w: 800, fam: k.F.display }); } ctx.restore();
    },
  });

  // ============================================================================ launch countdown
  const lT = (d) => { const c = clamp(Math.round(+d.count || 3), 1, 10); return { c, hit: 0.6 + c, end: 0.6 + c + 3.4 }; };
  NS.regScene("launch", {
    icon: "🚀", grp: "promo", n: N("شمارش معکوس عرضه", "ژمێرەی پاشەوە بۆ دەرچوون", "Launch countdown"),
    def: () => ({ title: "", count: 3, reveal: "", sub: "", url: "" }),
    fields: [F("title", "text", "عنوان بالای شمارش (مثلاً «به زودی»)", "ناونیشان", "Line above the count (e.g. “Coming soon”)"), F("count", "num", "شمارش از (ثانیه)", "ژمێرە لە", "Count from (seconds)", { min: 1, max: 10 }), F("reveal", "text", "متن بعد از شمارش (مثلاً «همین حالا!»)", "دەق دوای ژمێرە", "Text after the count (e.g. “Out now!”)"), F("sub", "text", "توضیح زیر آن", "ڕوونکردنەوە", "Line below it"), F("url", "text", "نشانی سایت", "ناونیشانی ماڵپەڕ", "Website address")],
    dur: (d) => lT(d).end, label: (d) => NS.stripMarkup(d.reveal || d.title || ""),
    cues: (d) => { const t = lT(d), c = []; for (let i = 0; i < t.c; i++) c.push({ t: 0.6 + i, k: "tick" }); c.push({ t: t.hit - 0.8, k: "riser" }, { t: t.hit, k: "impact" }, { t: t.hit + 0.05, k: "tada" }, { t: t.hit + 0.3, k: "sparkle" }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), tm = lT(d), cx = W / 2, cy = H / 2;
      if (T < tm.hit) {
        const t = T - 0.6, step = Math.floor(clamp(t, 0, tm.c - 0.001)), fr = t - step, left = tm.c - step, R = Math.min(W, H) * 0.26;
        if (d.title) NS.text(ctx, d.title, cx, cy - R - 50 * u, NS.fitLine(ctx, d.title, W - M * 2, 70 * u, { w: 700, fam: k.F.display, min: 20 * u }), { color: k.muted || k.ink, w: 700, fam: k.F.display, a: prog(T, 0.1, 0.5) });
        if (t >= -0.2) { const a = prog(T, 0.3, 0.3); NS.circle(ctx, cx, cy, R, null, rgba(k.ink, 0.12 * a), 14 * u); ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = k.accent; ctx.lineWidth = 14 * u; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(fr)); ctx.stroke(); ctx.restore();
          const s = 1 + 0.35 * Math.exp(-fr * 8), al = clamp(1 - Math.max(0, fr - 0.8) * 5); ctx.save(); ctx.globalAlpha *= al * a; ctx.translate(cx, cy); ctx.scale(s, s); NS.text(ctx, kit.d(S, String(left)), 0, R * 0.42, R * 1.25, { color: k.ink, w: 800, fam: k.F.display, rtl: false, shadow: { c: rgba(k.accent, 0.35), b: 30 * u } }); ctx.restore(); }
      } else {
        const ht = T - tm.hit, p = prog(T, tm.hit, 0.7, ease.back), fl = Math.exp(-ht * 6); ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.5 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore();
        burst(ctx, S, cx, cy - 20 * u, ht, 70, 21, { speed: 900 });
        ctx.save(); ctx.globalAlpha *= clamp(p * 2.5); ctx.translate(cx, cy - 20 * u); const s = 0.5 + 0.5 * Math.min(1.1, p); ctx.scale(s, s); const L = NS.fit(ctx, d.reveal || " ", W - M * 2, H * 0.34, (E.tall ? 150 : 170) * u, { fam: k.F.display, w: 800, lh: 1.12, min: 30 * u }); NS.drawLayout(ctx, L, 0, -L.h / 2, { align: "center", color: k.accent, strong: k.ink, shadow: { c: rgba(k.accent, 0.4), b: 40 * u, y: 8 * u } }); ctx.restore();
        let y = cy - 20 * u + (L ? 0 : 0) + H * 0.14; const L2 = d.reveal ? 0 : 0;
        if (d.sub) { const sL = NS.fit(ctx, d.sub, W - M * 2.4, 120 * u, 44 * u, { fam: k.F.body, w: 500, lh: 1.35, min: 15 * u }); NS.drawLayout(ctx, sL, cx, y + 30 * u, { align: "center", color: k.muted || rgba(k.ink, 0.75), a: prog(T, tm.hit + 0.6, 0.6) }); y += sL.h + 30 * u; }
        if (d.url) kit.pill(ctx, S, kit.d(S, d.url), cx, Math.min(H - M * 0.9, y + 70 * u), 34 * u, { fill: k.accent, ink: "#fff", stroke: k.accent, a: prog(T, tm.hit + 1.0, 0.5), sc: 0.9 + 0.1 * prog(T, tm.hit + 1.0, 0.5, ease.back) });
      }
    },
  });
})();
