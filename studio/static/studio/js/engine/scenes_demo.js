/* ===========================================================================
   Nigar Studio — interactive demo scene (software tutorials)
   صحنه‌ی دموی تعاملی: اسکرین‌شات + اشاره‌گر متحرک، کلیک، تایپ، قاب نورافکن، کلیدهای میان‌بر
   دیمەنی دیمۆی کارلێککەر: وێنەی شاشە + نیشانەدەری جوڵاو، کرتە، نووسین، کلیل

   The script is plain text, one step per line:   verb  args  | note shown in the bottom bar
     click 42,18 | Open the File menu        dblclick 30,40        rclick 30,40
     move 50,50                              type 55,45 "Nigar Studio" | Name it
     highlight 10,20 40,35 | Look here       key Ctrl+S | Save      wait 1.5      say | only a note
   Coordinates are percentages (0–100) of the screenshot, so they survive any image size.
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT;
  const HELP = (fa, ku, en) => N(fa, ku, en), snip = (n, v) => ({ n, v });

  // ---- script ------------------------------------------------------------------------------------------------------------------------------
  const VERBS = {
    click: "click", left: "click", "کلیک": "click", "کرتە": "click", dblclick: "dblclick", double: "dblclick", "دابل": "dblclick", "دوبار": "dblclick", "دووکرتە": "dblclick",
    rclick: "rclick", right: "rclick", "راست‌کلیک": "rclick", "راست": "rclick", "کرتەی‌ڕاست": "rclick", move: "move", "حرکت": "move", "جووڵە": "move",
    type: "type", write: "type", "تایپ": "type", "بنویس": "type", "بنووسە": "type", highlight: "highlight", hl: "highlight", box: "highlight", "قاب": "highlight", "دور": "highlight", "دیاریبکە": "highlight",
    key: "key", keys: "key", "کلید": "key", "کلیل": "key", wait: "wait", pause: "wait", "مکث": "wait", "وەستان": "wait", say: "say", note: "say", "توضیح": "say", "ڕوونکردنەوە": "say", screen: "screen", go: "screen", show: "screen", "صفحه": "screen", "برو": "screen", "شاشە": "screen",
  };
  const asciiDigits = (s) => String(s).replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 1776).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[٫،]/g, (c) => (c === "٫" ? "." : ","));
  /** split "args | note" at the first | that is not inside quotes */
  const splitNote = (s) => { let q = "", i = 0; for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ""; } else if (c === '"' || c === "“" || c === "«") q = c === "“" ? "”" : c === "«" ? "»" : c; else if (c === "|") break; } return i < s.length ? [s.slice(0, i), s.slice(i + 1).trim()] : [s, ""]; };
  const pct = (v) => clamp(+v, 0, 100);

  /** text → [{ k, x?, y?, x2?, y2?, text?, secs?, note }] — unknown lines are ignored, never an error */
  function demoParse(code) {
    const out = [];
    String(code || "").split(/\r?\n/).slice(0, 80).forEach((raw) => {
      const line = raw.trim(); if (!line || line[0] === "#") return;
      const m = line.match(/^(\S+)\s*(.*)$/), w0 = m ? m[1].toLowerCase() : "", k = m && (VERBS[w0] || VERBS[w0.replace(/\u200c/g, "")]); if (!k) return;
      let [args, note] = splitNote(m[2]); args = asciiDigits(args);
      const quoted = args.match(/"([^"]*)"|“([^”]*)”|«([^»]*)»/), text = quoted ? quoted[1] ?? quoted[2] ?? quoted[3] ?? "" : null, bare = args.replace(/"[^"]*"|“[^”]*”|«[^»]*»/g, " "), nums = (bare.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
      const st = { k, note: note.slice(0, 240) }, refs = (bare.match(/@([A-Za-z0-9_]+)/g) || []).map((x) => x.slice(1)).slice(0, 4);      // @name = a named element of the screen (resolved by the plan)
      if (k === "click" || k === "dblclick" || k === "rclick" || k === "move") { if (nums.length >= 2) { st.x = pct(nums[0]); st.y = pct(nums[1]); } else if (refs.length) st.refs = refs; else return; }
      else if (k === "type") { st.text = (text !== null ? text : bare.replace(/@[A-Za-z0-9_]+/g, "").replace(/-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?/, "").trim()).slice(0, 120); if (nums.length >= 2) { st.x = pct(nums[0]); st.y = pct(nums[1]); } else if (refs.length) st.refs = refs; }
      else if (k === "highlight") { if (nums.length >= 4) { st.x = pct(Math.min(nums[0], nums[2])); st.y = pct(Math.min(nums[1], nums[3])); st.x2 = pct(Math.max(nums[0], nums[2])); st.y2 = pct(Math.max(nums[1], nums[3])); } else if (refs.length) st.refs = refs; else return; }
      else if (k === "screen") { const m = bare.replace(/@[A-Za-z0-9_]+/g, "").trim().split(/\s+/).filter(Boolean); st.screen = (m[0] || "").toLowerCase(); st.page = (m[1] || "").toLowerCase(); if (!st.screen) return; }      // changes the simulated screen (Windows scenes)
      else if (k === "key") { st.text = (text !== null ? text : bare).trim().slice(0, 40); if (!st.text) return; }
      else if (k === "wait") st.secs = clamp(nums[0] || 1, 0.2, 10);
      else if (k === "say") { st.note = (note || (text !== null ? text : bare.trim())).slice(0, 240); if (!st.note) return; }
      out.push(st);
    });
    return out.slice(0, 40);
  }

  const START = { x: 90, y: 88 };
  /** timeline of the script: every step gets start/end, the cursor path (from → to) and the moments of clicks / typing */
  function demoPlan(d, anch) {
    const steps = demoParse(d.steps), out = [], state = { screen: d.screen, page: d.page || "home" }; let t = 0.9, pos = { x: START.x, y: START.y };
    steps.forEach((s) => {
      if (s.refs) {      // named targets → coordinates; a name the screen does not know drops the step (never an error)
        const rs = anch ? s.refs.map((n) => anch(n, state)) : [null]; if (rs.some((r) => !r)) return;
        const x1 = Math.min(...rs.map((r) => r.x)), y1 = Math.min(...rs.map((r) => r.y)), x2 = Math.max(...rs.map((r) => r.x + r.w)), y2 = Math.max(...rs.map((r) => r.y + r.h));
        if (s.k === "highlight") { s.x = pct(x1); s.y = pct(y1); s.x2 = pct(x2); s.y2 = pct(y2); } else if (s.k === "type") { s.x = pct(x1 + Math.min(1.4, (x2 - x1) * 0.1)); s.y = pct((y1 + y2) / 2); } else { s.x = pct((x1 + x2) / 2); s.y = pct((y1 + y2) / 2); }
      }
      const st = Object.assign({}, s, { start: t, from: { x: pos.x, y: pos.y } });
      const tgt = s.k === "highlight" ? { x: (s.x + s.x2) / 2, y: (s.y + s.y2) / 2 } : s.x !== undefined ? { x: s.x, y: s.y } : null, dist = tgt ? Math.hypot(tgt.x - pos.x, tgt.y - pos.y) : 0;
      st.mv = tgt ? clamp(0.45 + dist / 70, 0.5, 1.4) : 0; st.to = tgt || { x: pos.x, y: pos.y }; st.clicks = []; let hold = 1.2;
      if (s.k === "click" || s.k === "rclick") { st.clicks = [st.mv + 0.12]; hold = st.mv + 0.85; }
      else if (s.k === "dblclick") { st.clicks = [st.mv + 0.12, st.mv + 0.42]; hold = st.mv + 1.1; }
      else if (s.k === "move") hold = st.mv + 0.45;
      else if (s.k === "type") { st.chars = Array.from(s.text || "").length; st.typeAt = st.mv + (s.x !== undefined ? 0.5 : 0.1); st.typeDur = clamp(st.chars * 0.075, 0.3, 6); if (s.x !== undefined) st.clicks = [st.mv + 0.12]; hold = st.typeAt + st.typeDur + 0.55; }
      else if (s.k === "highlight") hold = st.mv + 1.8;
      else if (s.k === "key") hold = 1.6;
      else if (s.k === "wait") hold = s.secs;
      else if (s.k === "say") hold = 1.4;
      else if (s.k === "screen") { const pv = out[out.length - 1]; hold = 0.05; st.at = pv && pv.clicks && pv.clicks.length ? pv.start + pv.clicks[pv.clicks.length - 1] + 0.32 : t; state.screen = s.screen; state.page = s.page || "home"; }      // the screen changes just after the click that caused it
      if (s.note) hold = Math.max(hold, Math.min(6, NS.readSecs(s.note) * 0.85 + 0.5));
      st.dur = hold; st.end = t + hold; t = st.end; pos = st.to; out.push(st);
    });
    return { steps: out, total: t + 1.1, n: out.length };
  }
  const WZ = { click: 1, dblclick: 1, rclick: 1, type: 1, highlight: 0.6, move: 0.4, key: 0.5, wait: 0.5, say: 0.4, screen: 0.5 };   // how far the camera leans in per step kind

  /** where is the cursor / which step is active / how far is the camera zoomed at time T */
  function demoAt(plan, T) {
    const st = plan.steps; let i = -1; for (let j = 0; j < st.length; j++) if (T >= st[j].start) i = j; else break;
    if (i < 0) return { i: -1, x: START.x, y: START.y, zf: 0, local: 0, a: prog(T, 0.2, 0.5) };
    const s = st[i], local = T - s.start; let x = s.to.x, y = s.to.y;
    if (s.mv > 0 && local < s.mv) { const p = ease.io(clamp(local / s.mv)), dx = s.to.x - s.from.x, dy = s.to.y - s.from.y, bend = Math.sin(Math.PI * p) * 0.1; x = lerp(s.from.x, s.to.x, p) - dy * bend; y = lerp(s.from.y, s.to.y, p) + dx * bend; }
    const w = WZ[s.k] ?? 0.4, wp = i > 0 ? WZ[st[i - 1].k] ?? 0.4 : 0; let zf = lerp(wp, w, ease.io(clamp(local / 0.9)));
    if (i === st.length - 1 && T > s.end) zf = lerp(w, 0, ease.io(clamp((T - s.end) / 1.0)));
    return { i, s, local, x, y, zf, a: 1 };
  }

  // ---- drawing helpers ---------------------------------------------------------------------------------------------------------------------
  const ARROW = [[0, 0], [0, 17], [4.4, 13.4], [7.2, 19.8], [9.6, 18.8], [6.8, 12.4], [12.4, 12.4]];
  function cursor(ctx, x, y, size, press) {
    ctx.save(); ctx.translate(x, y); const s = size * (1 - 0.14 * press); ctx.scale(s, s); ctx.beginPath(); ARROW.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 6 * size; ctx.shadowOffsetY = 2 * size; ctx.fillStyle = "#ffffff"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.strokeStyle = "#111827"; ctx.stroke(); ctx.restore();
  }
  /** a believable app window (no screenshot needed) — the default script points at these spots */
  function mock(ctx, S, x, y, w, h) {
    const { k, E } = S, u = E.u, dark = k.dark, base = dark ? "#171d2b" : "#ffffff", soft = dark ? "#222b40" : "#eef2f9", line = dark ? "#2c3650" : "#d6deeb", ink = dark ? "#c9d3ea" : "#a9b4c9", X = (p) => x + (p / 100) * w, Y = (p) => y + (p / 100) * h, R = (a, b, c, d, r, f) => { NS.rr(ctx, X(a), Y(b), (c / 100) * w, (d / 100) * h, r); ctx.fillStyle = f; ctx.fill(); };
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h); R(0, 0, 100, 12, 0, soft); ctx.fillStyle = line; ctx.fillRect(x, Y(12), w, Math.max(1, u * 1.5));
    [[3, 10], [14, 9], [24, 12]].forEach(([a, bw], i) => { R(a, 3.2, bw, 5.6, h * 0.012, i === 0 ? rgba(k.accent, 0.22) : dark ? "#2b3550" : "#dde5f2"); });
    R(0, 12, 20, 88, 0, soft); for (let i = 0; i < 6; i++) { R(3, 18 + i * 9, i === 1 ? 14 : 11 + (i % 3) * 1.5, 3.4, h * 0.01, i === 1 ? rgba(k.accent, 0.35) : dark ? "#2f3a57" : "#d3dcec"); }
    R(28, 19, 30, 4.6, h * 0.01, dark ? "#3a4768" : "#c3cee3"); for (let i = 0; i < 2; i++) R(28, 27 + i * 5.2, 62 - i * 14, 2.6, h * 0.008, ink);
    R(28, 40, 52, 10, h * 0.014, dark ? "#101624" : "#ffffff"); NS.rr(ctx, X(28), Y(40), (52 / 100) * w, (10 / 100) * h, h * 0.014); ctx.lineWidth = Math.max(1.5, u * 2); ctx.strokeStyle = line; ctx.stroke();
    R(60, 62, 18, 9, h * 0.016, k.accent); R(36, 62, 18, 9, h * 0.016, dark ? "#2b3550" : "#e1e8f4"); for (let i = 0; i < 3; i++) R(28, 78 + i * 5.2, 56 - i * 11, 2.4, h * 0.008, ink);
  }
  const keycap = (ctx, S, label, cx, cy, size, press) => {
    const { k } = S, u = S.E.u, w = Math.max(size * 1.9, NS.measure(ctx, label, 700, size, k.F.body) + size * 1.1), h = size * 1.95, y0 = cy - h / 2 + press * size * 0.12;
    NS.panel(ctx, cx - w / 2, y0 + size * 0.14, w, h, size * 0.3, { fill: k.dark ? "#0b0f19" : "#9aa7c2" }); NS.panel(ctx, cx - w / 2, y0, w, h, size * 0.3, { fill: k.surface, stroke: k.line, lw: Math.max(1.5, u * 2) });
    NS.text(ctx, label, cx, y0 + h / 2 + size * 0.34, size, { color: k.ink, w: 700, fam: k.F.body }); return w;
  };

  // ---- the scene ---------------------------------------------------------------------------------------------------------------------------
  const EX = {
    form: ['click 9,6 | Open the File menu', 'highlight 28,38 80,52 | Fill in the name field', 'type 40,45 "Nigar Studio" | Type a name', 'click 69,67 | Press Save', 'key Ctrl+S | Or use the shortcut'].join("\n"),
    menu: ['move 50,50', 'click 9,6 | Open the menu', 'say | The sidebar shows your projects', 'dblclick 10,28 | Double-click a project to open it', 'rclick 40,45 | Right-click for more actions', 'key Ctrl+Shift+N | New project'].join("\n"),
  };
  NS.demo = { parse: demoParse, plan: demoPlan, at: demoAt, EXAMPLES: EX, render: renderDemo, keycap, cursor, mock };

  /** the shared renderer: o = { plan, asp, mock(ctx,S,x,y,w,h,T), frame, zoomAmt, noAsset } — used by "demo" and by the Windows screens */
  function renderDemo(ctx, T, S, o) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), plan = o.plan, at = demoAt(plan, T), cur = at.s, frame = o.frame || d.frame || "window";
      const top = d.title ? kit.heading(ctx, S, T, d.title, { center: E.tall }) : M * 0.55, barH = d.bar === false ? 0 : (E.tall ? 120 : 88) * u, reserve = (barH ? barH + M * 0.45 + 26 * u : M * 0.55);
      const img = d.asset ? NS.img.get(d.asset) : null, iw = img ? img.naturalWidth || img.width : 0, ih = img ? img.naturalHeight || img.height : 0, asp = iw && ih ? iw / ih : o.asp || 1.6, chrome = frame === "none" ? 0 : 38 * u;
      const ax = M, ay = top + 8 * u, aw = W - M * 2, ah = H - reserve - ay - chrome; if (ah < 40 * u || aw < 40 * u) return;
      const ch = Math.min(ah, aw / asp), cw = ch * asp, fw = cw, fh = ch + chrome, fx = (W - fw) / 2, fy = ay + (ah + chrome - fh) / 2, cx = fx, cy = fy + chrome, R = k.radius * u * 0.3, p = prog(T, 0, 0.8, ease.out);
      const px = (v) => cx + (v / 100) * cw, py = (v) => cy + (v / 100) * ch;
      // ---- window + content (camera zoom is applied only to the content area)
      ctx.save(); ctx.globalAlpha *= p; ctx.translate(W / 2, fy + fh / 2); ctx.scale(0.965 + 0.035 * p, 0.965 + 0.035 * p); ctx.translate(-W / 2, -(fy + fh / 2) + (1 - p) * 26 * u);
      kit.card(ctx, S, fx, fy, fw, fh, { r: R, fill: k.dark ? "#171d2b" : "#ffffff" });
      if (chrome) { ctx.save(); NS.rr(ctx, fx, fy, fw, chrome + R, R); ctx.clip(); ctx.fillStyle = k.dark ? "#0f1420" : "#e4e9f3"; ctx.fillRect(fx, fy, fw, chrome); ctx.restore();
        const dy = fy + chrome / 2, dr = 6.5 * u; ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { ctx.beginPath(); ctx.arc(fx + 22 * u + i * 20 * u, dy, dr, 0, 7); ctx.fillStyle = c; ctx.fill(); });
        if (frame === "browser") { const uw = Math.min(fw * 0.55, 560 * u), uh = chrome * 0.62; NS.panel(ctx, fx + (fw - uw) / 2, dy - uh / 2, uw, uh, uh / 2, { fill: k.dark ? "#1b2336" : "#ffffff", stroke: k.line, lw: Math.max(1, u * 1.5) }); NS.text(ctx, d.url || "example.com", fx + fw / 2, dy + uh * 0.18, uh * 0.52, { color: k.muted, fam: k.F.body, w: 500 }); } }
      ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.clip();
      const zoomOn = d.zoom !== false, z = 1 + (zoomOn ? o.zoomAmt || 0.3 : 0) * ease.io(at.zf), ax0 = px(at.x), ay0 = py(at.y); ctx.translate(ax0, ay0); ctx.scale(z, z); ctx.translate(-ax0, -ay0); NS.demo.geom = { x: cx, y: cy, w: cw, h: ch, z, ax: ax0, ay: ay0, W };      // used by Alt+click picking in the editor
      if (d.asset && !o.noAsset) kit.picture(ctx, S, d.asset, cx, cy, cw, ch, T, { fit: "contain", r: 0, kb: false }); else (o.mock || mock)(ctx, S, cx, cy, cw, ch, T);
      // spotlight + frame around the highlighted area
      if (cur && cur.k === "highlight") { const a = NS.pulse(at.local, 0, cur.mv + 0.3, cur.dur - 0.35, cur.dur), x1 = px(cur.x), y1 = py(cur.y), x2 = px(cur.x2), y2 = py(cur.y2), pad = 8 * u, g = 0.9 + 0.1 * a;
        ctx.beginPath(); ctx.rect(cx - 2, cy - 2, cw + 4, ch + 4); ctx.rect(x1 - pad, y1 - pad, x2 - x1 + pad * 2, y2 - y1 + pad * 2); ctx.fillStyle = `rgba(0,0,0,${0.4 * a})`; ctx.fill("evenodd");
        NS.rr(ctx, x1 - pad * g, y1 - pad * g, x2 - x1 + pad * 2 * g, y2 - y1 + pad * 2 * g, 10 * u); ctx.lineWidth = 4 * u / z; ctx.strokeStyle = rgba(k.accent, a); ctx.stroke(); }
      // text typed so far (stays visible once typed)
      plan.steps.forEach((s) => { if (s.k !== "type" || T < s.start + s.typeAt - 0.05 || !s.text) return; const n = Math.floor(clamp((T - s.start - s.typeAt) / s.typeDur, 0, 1) * s.chars + (T >= s.start + s.typeAt + s.typeDur ? 1 : 0)), shown = Array.from(s.text).slice(0, n).join(""), fs = clamp(ch * 0.038, 13 * u, 46 * u), rtl = NS.isRTL(s.text), ox = px(s.to.x), ty = py(s.to.y);
        const tw = Math.max(NS.measure(ctx, shown || " ", 600, fs, k.F.body, rtl), fs * 0.3), bw = tw + fs * 1.1, bx = rtl ? ox - bw + fs * 0.4 : ox - fs * 0.4, blink = Math.floor(T * 2.2) % 2 === 0 && T < s.end + 0.2;
        NS.panel(ctx, bx, ty - fs * 0.95, bw, fs * 1.55, fs * 0.28, { fill: k.dark ? "rgba(16,22,36,.94)" : "rgba(255,255,255,.96)", stroke: rgba(k.accent, 0.7), lw: Math.max(1.5, u * 2) });
        NS.text(ctx, shown, rtl ? bx + bw - fs * 0.55 : bx + fs * 0.55, ty + fs * 0.1, fs, { color: k.dark ? "#e8eefc" : "#142036", fam: k.F.body, w: 600, align: rtl ? "right" : "left", rtl });
        if (blink) { ctx.fillStyle = k.accent; ctx.fillRect(rtl ? bx + bw - fs * 0.55 - tw - fs * 0.1 : bx + fs * 0.55 + tw + fs * 0.08, ty - fs * 0.62, Math.max(2, fs * 0.07), fs * 0.95); } });
      // click ripples + the cursor (kept at a constant on-screen size while the camera zooms)
      let press = 0; if (cur) cur.clicks.forEach((ct) => { const l = at.local - ct; if (l >= 0 && l < 0.7) { const q = l / 0.7, rx = px(cur.to.x), ry = py(cur.to.y); ctx.beginPath(); ctx.arc(rx, ry, ((10 + 52 * ease.out(q)) * u) / z, 0, 7); ctx.lineWidth = (7 * u * (1 - q) + 1.5) / z; ctx.fillStyle = rgba(cur.k === "rclick" ? k.accent2 : k.accent, 0.16 * (1 - q)); ctx.fill(); ctx.strokeStyle = rgba(cur.k === "rclick" ? k.accent2 : k.accent, Math.min(1, 1.4 * (1 - q))); ctx.stroke(); }
        if (l >= -0.06 && l < 0.2) press = Math.max(press, Math.sin((Math.PI * (l + 0.06)) / 0.26)); });
      ctx.save(); ctx.globalAlpha *= at.a; ctx.translate(ax0, ay0); ctx.scale(1 / z, 1 / z); ctx.translate(-ax0, -ay0); cursor(ctx, ax0, ay0, 1.55 * u, press); ctx.restore();
      ctx.restore(); ctx.restore();
      // ---- keys + step bar (never zoomed)
      if (cur && cur.k === "key") { const parts = cur.text.split(/\s*\+\s*/).filter(Boolean), fs = 34 * u, a = NS.pulse(at.local, 0, 0.35, cur.dur - 0.3, cur.dur), pr = at.local > 0.45 && at.local < 0.75 ? 1 : 0, ws = parts.map((x) => Math.max(fs * 1.9, NS.measure(ctx, x, 700, fs, k.F.body) + fs * 1.1)), tot = ws.reduce((x, y) => x + y, 0) + (parts.length - 1) * fs * 0.9;
        ctx.save(); ctx.globalAlpha *= a; let x = W / 2 - tot / 2; const yy = fy + fh - fs * 2.3 - (1 - a) * 12 * u; NS.panel(ctx, x - fs * 0.9, yy - fs * 1.35, tot + fs * 1.8, fs * 2.7, fs * 1.35, { fill: "rgba(8,12,22,.74)" }); parts.forEach((pt, i) => { keycap(ctx, S, pt, x + ws[i] / 2, yy, fs, pr); x += ws[i]; if (i < parts.length - 1) { NS.text(ctx, "+", x + fs * 0.45, yy + fs * 0.34, fs, { color: k.muted, w: 700, fam: k.F.body }); x += fs * 0.9; } }); ctx.restore(); }
      if (barH && cur && cur.note) { const a = NS.pulse(at.local, 0, 0.4, cur.dur - 0.3, cur.dur), bw = Math.min(W - M * 2, 1500 * u), bx = (W - bw) / 2, by = H - M * 0.45 - barH + (1 - a) * 14 * u, circ = barH * 0.56, pad = barH * 0.22, tw = bw - circ - pad * 3, L = NS.fit(ctx, cur.note, tw, barH - pad * 1.2, 38 * u, { fam: k.F.body, w: 600, lh: 1.22, min: 15 * u }), rtl = S.rtl;
        ctx.save(); ctx.globalAlpha *= a; NS.panel(ctx, bx, by, bw, barH, barH / 2, { fill: k.surface, stroke: k.line, lw: Math.max(1.5, u * 2), shadow: { c: k.dark ? "rgba(0,0,0,.5)" : "rgba(20,30,60,.16)", b: 30 * u, y: 10 * u } });
        const ccx = rtl ? bx + bw - pad - circ / 2 - pad * 0.4 : bx + pad + circ / 2 + pad * 0.4, tcx = rtl ? ccx - circ / 2 - pad - tw / 2 : ccx + circ / 2 + pad + tw / 2;
        ctx.beginPath(); ctx.arc(ccx, by + barH / 2, circ / 2, 0, 7); ctx.fillStyle = k.accent; ctx.fill(); NS.text(ctx, kit.d(S, String(Math.max(1, plan.steps.slice(0, at.i + 1).filter((x) => x.note).length))), ccx, by + barH / 2 + circ * 0.19, circ * 0.52, { color: "#ffffff", w: 700, fam: k.F.body });
        NS.drawLayout(ctx, L, tcx, by + (barH - L.h) / 2, { align: "center", color: k.ink, strong: k.accent, mark: rgba(k.accent2, 0.35) }); ctx.restore(); }
  }
  NS.regScene("demo", {
    icon: "🖱", grp: "it", n: N("دموی نرم‌افزار (اشاره‌گر متحرک)", "دیمۆی نەرمەواڵە (نیشانەدەری جوڵاو)", "Software demo (animated cursor)"),
    def: () => ({ asset: null, title: "", frame: "window", url: "", zoom: true, bar: true, steps: EX.form }),
    fields: [F("asset", "asset", "اسکرین‌شات (اختیاری)", "وێنەی شاشە (دڵخواز)", "Screenshot (optional)"), F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("steps", "code", "گام‌ها (متن)", "هەنگاوەکان (دەق)", "Steps (text)", { rows: 9, help: HELP("هر خط یک گام: `click 42,18 | توضیح` · `dblclick x,y` · `rclick x,y` · `move x,y` · `type x,y \"متن\"` · `highlight x1,y1 x2,y2` · `key Ctrl+S` · `wait 1.5` · `say | فقط توضیح`. مختصات درصدی است (۰ تا ۱۰۰ از چپ/بالای تصویر). بدون اسکرین‌شات، یک پنجره‌ی نمونه کشیده می‌شود. نکته: روی پیش‌نمایش Alt+کلیک کنید تا گام کلیک با مختصات درست اضافه شود، و Alt+کشیدن یک قاب می‌سازد.", "هەر دێڕ هەنگاوێک: `click 42,18 | ڕوونکردنەوە` · `dblclick x,y` · `rclick x,y` · `move x,y` · `type x,y \"دەق\"` · `highlight x1,y1 x2,y2` · `key Ctrl+S` · `wait 1.5` · `say | تەنیا ڕوونکردنەوە`. ڕاستەکان سەدی‌ن (٠ بۆ ١٠٠ لە چەپ/سەرەوە). بێ وێنە، پەنجەرەیەکی نموونە دەکێشرێت. ئامۆژگاری: Alt+کرتە لەسەر پێشبینین هەنگاوی کرتە زیاد دەکات و Alt+ڕاکێشان چوارچێوە دروست دەکات.", "One step per line: `click 42,18 | note` · `dblclick x,y` · `rclick x,y` · `move x,y` · `type x,y \"text\"` · `highlight x1,y1 x2,y2` · `key Ctrl+S` · `wait 1.5` · `say | note only`. Coordinates are percentages (0–100 from the top-left of the image). Without a screenshot a sample window is drawn. Tip: Alt+click on the preview adds a click step with the right coordinates; Alt+drag makes a highlight box."),
        snippets: [snip(N("فرم و ذخیره", "فۆرم و پاشەکەوت", "Form & save"), EX.form), snip(N("منو و میان‌بر", "مێنیو و کورتەڕێ", "Menu & shortcuts"), EX.menu)] }),
      F("frame", "sel", "قاب", "چوارچێوە", "Frame", { opts: OPT([["window", "پنجره", "پەنجەرە", "Window"], ["browser", "مرورگر", "وێبگەڕ", "Browser"], ["none", "بدون قاب", "بێ چوارچێوە", "None"]]) }),
      F("url", "text", "نشانی (برای قاب مرورگر)", "ناونیشان (بۆ وێبگەڕ)", "Address (browser frame)"), F("zoom", "bool", "زوم نرم روی نقطه‌ی کار", "زووم لەسەر شوێنی کار", "Gentle zoom on the action"), F("bar", "bool", "نوار توضیح پایین", "ستوونی ڕوونکردنەوە", "Note bar at the bottom")],
    dur: (d) => clamp(demoPlan(d).total, 3, 180),
    label: (d) => NS.stripMarkup(d.title || (demoPlan(d).steps.find((s) => s.note) || {}).note || ""),
    cues: (d) => { const p = demoPlan(d), c = []; p.steps.forEach((s) => { s.clicks.forEach((ct) => c.push({ t: s.start + ct, k: "pop" })); if (s.k === "type") for (let i = 0; i < Math.min(18, s.chars); i += 2) c.push({ t: s.start + s.typeAt + (i / Math.max(1, s.chars)) * s.typeDur, k: "key" }); if (s.k === "key") c.push({ t: s.start + 0.3, k: "tick" }); }); return c.slice(0, 60); },
    render(ctx, T, S) { return renderDemo(ctx, T, S, { plan: demoPlan(S.d) }); },
  });
})();
