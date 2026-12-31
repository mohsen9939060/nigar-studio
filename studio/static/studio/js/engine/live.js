/* ===========================================================================
   Nigar Studio — live background ("my own video behind the lesson")
   پس‌زمینه‌ی زنده: ویدیوی خودِ شما پشت همه‌ی صحنه‌ها، که پس‌زمینه‌ی خودشان شفاف می‌شود
   پاشخانی زیندوو: ڤیدیۆی خۆت لە پشت هەموو دیمەنەکان، کە پاشخانی خۆیان شەفاف دەبێت

   Three layouts (P.live.mode, and per scene: scene.lv = full | corner | split | off):
     full    the video is drawn under everything, scenes are transparent (glass palette)
     corner  scenes keep their own background; the video is a small rounded card or circle in a corner (picture-in-picture)
     split   the frame is divided: the video takes one side, the scene is rendered into the OTHER part as if it were its own smaller screen
     off     this scene has no video (normal full-screen scene)
   Between scenes with different layouts the video moves / cross-fades instead of jumping.

   One switch on the project (P.live.on). While it is on (full layout):
     • the video is drawn ONCE under everything, continuously across scenes (transitions blend on top of it)
     • scenes do not paint their own background (a scene that has its own background — solid / gradient / style — keeps it)
     • the palette switches to a "glass" look so text and cards stay readable on a moving picture
     • the video's own sound joins the audio plan (it is your explanation)
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp } = NS, L = (NS.live = {});

  /** normalised settings of a project (works for old projects that have no P.live) */
  L.cfg = (P) => {
    const l = (P && P.live) || {}, dim = +l.dim;
    return { on: !!l.on && typeof l.asset === "number", asset: typeof l.asset === "number" ? l.asset : null, fit: l.fit === "contain" ? "contain" : "cover", mirror: !!l.mirror,
      start: Math.max(0, +l.start || 0), delay: Math.max(0, +l.delay || 0), dim: clamp(Number.isFinite(dim) ? dim : 0.25, 0, 0.85), look: l.look === "dark" || l.look === "keep" ? l.look : "light", sound: l.sound !== false, vol: clamp(l.vol === undefined ? 1 : +l.vol, 0, 1),
      mode: L.MODES.includes(l.mode) && l.mode !== "off" ? l.mode : "full", corner: ["tl", "tr", "bl", "br"].includes(l.corner) ? l.corner : "auto", shape: l.shape === "round" ? "round" : "card",
      size: clamp(Number.isFinite(+l.size) && l.size !== undefined ? +l.size : 0.28, 0.16, 0.5), side: ["l", "r", "t", "b"].includes(l.side) ? l.side : "auto", ratio: clamp(Number.isFinite(+l.ratio) && l.ratio !== undefined ? +l.ratio : 0.5, 0.3, 0.7), focus: clamp(Number.isFinite(+l.focus) && l.focus !== undefined ? +l.focus : 0.5, 0, 1) };
  };
  L.MODES = ["full", "corner", "split", "off"];
  /** the layout of one scene: its own choice (scene.lv) or the project's */
  L.modeOf = (cfg, scene) => (scene && L.MODES.includes(scene.lv) ? scene.lv : cfg.mode);

  /** source time of the video for project time t (the video simply plays along with the project) */
  L.srcTime = (cfg, t, srcDur) => NS.vid.srcTime({ start: cfg.start, speed: 1 }, t - cfg.delay, srcDur);

  // ---- palette ---------------------------------------------------------------------------------------------------------------------------
  // light = white text on dark glass (default; works on almost any picture) · dark = dark text on light glass · keep = the theme untouched
  const GLASS = {
    light: { dark: true, ink: "#ffffff", muted: "rgba(255,255,255,.82)", surface: "rgba(12,17,30,.62)", line: "rgba(255,255,255,.24)", good: "#3ddc97", bad: "#ff6b81" },
    dark: { dark: false, ink: "#0f1b33", muted: "#33415e", surface: "rgba(255,255,255,.80)", line: "rgba(15,27,51,.20)", good: "#0f9d6a", bad: "#d93a4a" },
  };
  const memo = new WeakMap();
  L.theme = (k, cfg) => {
    const g = GLASS[cfg.look]; if (!g) return k;
    let m = memo.get(k); if (!m) memo.set(k, (m = {})); if (m[cfg.look]) return m[cfg.look];
    return (m[cfg.look] = Object.assign({}, k, g, { chip: (h) => NS.chip(h, g.dark) }));
  };

  // ---- geometry --------------------------------------------------------------------------------------------------------------------------
  /** where the video goes and where the scene is drawn, for one layout: { mode, video:{x,y,w,h,r}|null, vp:{x,y,w,h} } (pure) */
  L.layout = (cfg, mode, W, H, lang) => {
    const E = NS.env(W, H), full = { x: 0, y: 0, w: W, h: H };
    if (mode === "full") return { mode, video: Object.assign({ r: 0 }, full), vp: full };
    if (mode === "off") return { mode, video: null, vp: full };
    if (mode === "corner") {
      const mg = E.m * 0.85, round = cfg.shape === "round"; let w = clamp(cfg.size * W * (E.tall ? 1.5 : 1), 0.1 * W, 0.6 * W), h = round ? w : w * 0.75;
      if (h > H * 0.42) { const k = (H * 0.42) / h; w *= k; h *= k; }
      const c = cfg.corner === "auto" ? (lang === "en" ? "tr" : "tl") : cfg.corner;      // auto: a TOP corner at the END of the reading direction, away from the scene title
      return { mode, video: { x: c.includes("l") ? mg : W - mg - w, y: c.includes("t") ? mg : H - mg - h, w, h, r: round ? w / 2 : Math.min(w, h) * 0.14 }, vp: full };
    }
    let side = cfg.side; if (side === "auto") side = E.tall ? "t" : lang === "en" ? "r" : "l";      // auto: the speaker on the side where reading ENDS (right for English, left for fa/ku); on top in a tall frame
    if (side === "l" || side === "r") { const n = Math.round(W * cfg.ratio); return side === "l" ? { mode: "split", video: { x: 0, y: 0, w: n, h: H, r: 0 }, vp: { x: n, y: 0, w: W - n, h: H }, side } : { mode: "split", video: { x: W - n, y: 0, w: n, h: H, r: 0 }, vp: { x: 0, y: 0, w: W - n, h: H }, side }; }
    const n = Math.round(H * cfg.ratio); return side === "t" ? { mode: "split", video: { x: 0, y: 0, w: W, h: n, r: 0 }, vp: { x: 0, y: n, w: W, h: H - n }, side } : { mode: "split", video: { x: 0, y: H - n, w: W, h: n, r: 0 }, vp: { x: 0, y: 0, w: W, h: H - n }, side };
  };
  L.layoutFor = (cfg, item, W, H, lang) => L.layout(cfg, L.modeOf(cfg, item.s), W, H, lang);
  const lerp = (a, b, q) => a + (b - a) * q, lerpRect = (A, B, q) => ({ x: lerp(A.x, B.x, q), y: lerp(A.y, B.y, q), w: lerp(A.w, B.w, q), h: lerp(A.h, B.h, q), r: lerp(A.r || 0, B.r || 0, q) });
  /** what to draw for the video at one moment. items = the 1 or 2 scenes on screen, q = 0..1 progress of the transition into the second.
      under: opacity of the full-frame video behind the scenes · over: video instances drawn on top of the scenes · capVp: where captions go */
  L.plan = (cfg, items, q, W, H, lang) => {
    const lays = items.map((it) => L.layoutFor(cfg, it, W, H, lang)), out = { under: 0, over: [], capVp: lays[lays.length - 1].vp, lays };
    if (lays.length === 1) { const a = lays[0]; if (a.mode === "full") out.under = 1; else if (a.video) out.over.push({ rect: a.video, alpha: 1, mode: a.mode }); return out; }
    const [A, B] = lays, wa = 1 - q, wb = q, oa = A.video && A.mode !== "full", ob = B.video && B.mode !== "full"; out.capVp = q < 0.5 ? A.vp : B.vp;
    out.under = (A.mode === "full" ? wa : 0) + (B.mode === "full" ? wb : 0);
    if (oa && ob) out.over.push({ rect: lerpRect(A.video, B.video, q), alpha: 1, mode: q < 0.5 ? A.mode : B.mode });      // e.g. corner ↔ corner / split: the video travels
    else { if (oa) out.over.push({ rect: A.video, alpha: wa, mode: A.mode }); if (ob) out.over.push({ rect: B.video, alpha: wb, mode: B.mode }); }      // otherwise it cross-fades with the full-frame one
    return out;
  };

  // ---- drawing ---------------------------------------------------------------------------------------------------------------------------
  /** one instance of the video: v = { rect, alpha, mode }. Before the video starts (delay) it waits on its first frame. */
  L.paint = (ctx, t, v, cfg) => {
    const V = NS.vid, id = cfg.asset, st = L.srcTime(cfg, t, V.durOf(id)), el = V.frame(id, st, 1, t < cfg.delay), R = v.rect, a = v.alpha === undefined ? 1 : v.alpha; if (a < 0.003) return;
    const u = Math.min(R.w, R.h) / 1000;
    ctx.save(); ctx.globalAlpha *= a;
    if (v.mode === "corner") { ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = R.w * 0.07; ctx.shadowOffsetY = R.w * 0.025; NS.rr(ctx, R.x, R.y, R.w, R.h, R.r); ctx.fillStyle = "#05070d"; ctx.fill(); ctx.shadowColor = "transparent"; }
    ctx.save(); if (R.r > 0.5) { NS.rr(ctx, R.x, R.y, R.w, R.h, R.r); ctx.clip(); } else { ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip(); }
    ctx.fillStyle = "#05070d"; ctx.fillRect(R.x, R.y, R.w, R.h);
    if (el) { ctx.save(); ctx.translate(R.x, R.y); if (cfg.mirror) { ctx.translate(R.w, 0); ctx.scale(-1, 1); } V.draw(ctx, el, 0, 0, R.w, R.h, cfg.fit, [cfg.mirror ? 1 - cfg.focus : cfg.focus, 0.38]); ctx.restore(); }
    if (v.mode === "full" && cfg.dim > 0) { ctx.fillStyle = `rgba(0,0,0,${cfg.dim})`; ctx.fillRect(R.x, R.y, R.w, R.h); }
    ctx.restore();
    if (v.mode === "corner") { NS.rr(ctx, R.x, R.y, R.w, R.h, R.r); ctx.lineWidth = Math.max(2, 14 * u); ctx.strokeStyle = "rgba(255,255,255,.92)"; ctx.stroke(); }
    ctx.restore();
  };
})();
