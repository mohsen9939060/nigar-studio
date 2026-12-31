/* ===========================================================================
   Nigar Studio — video clips (the engine behind the "clip" scene)
   موتور ویدیو: بارگذاری، نگاشت زمان، پیش‌نمایش، و آماده‌سازی فریم برای خروجی
   موتۆری ڤیدیۆ: بارکردن، گۆڕینی کات، پێشبینین، ئامادەکردنی فریم بۆ دەرچوون

   renderFrame() is synchronous but a <video> only reaches a frame asynchronously, so there are three modes:
     "scrub"  (default) the preview is paused: seek the element, redraw when it says "seeked"
     "play"   the preview / real-time recorder is running: let the element play natively, correct drift
     "export" frame-exact export: NS.vid.prepare(C, t) is awaited BEFORE each frame, drawing only reads the element
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, clamp = NS.clamp;
  const V = (NS.vid = { map: new Map(), mode: "scrub", touched: new Set(), onUpdate: null, onMeta: null });
  const TOL = 0.035;      // seconds of allowed difference between wanted and shown time (≈ one frame at 30 fps)
  V.url = (id) => NS.config.assetBase + id + "/";

  // ---- time mapping (pure) -------------------------------------------------------------------------------------------------------------
  /** the clip's usable span in source seconds: from `start`, at most `len` (0 = to the end) */
  V.span = (d, srcDur) => { const st = Math.max(0, +d.start || 0), avail = srcDur > 0 ? Math.max(0.05, srcDur - st) : Infinity; return { st, len: +d.len > 0 ? Math.min(+d.len, avail) : avail }; };
  V.speed = (d) => clamp(+d.speed || 1, 0.25, 4);
  /** scene time T → source time. Past the end it holds the last frame, or loops when d.loop is set. */
  V.srcTime = (d, T, srcDur) => {
    const { st, len } = V.span(d, srcDur); let x = Math.max(0, T) * V.speed(d);
    if (d.loop && isFinite(len) && len > 0.05) x = ((x % len) + len) % len; else if (isFinite(len)) x = Math.min(x, Math.max(0, len - 0.04));
    return st + x;
  };
  /** natural length of the scene = the span played at the chosen speed (5 s while the file is still unknown) */
  V.naturalDur = (d, srcDur) => { const { len } = V.span(d, srcDur); return (isFinite(len) ? len : 5) / V.speed(d); };
  /** where an image of size iw×ih lands in a box for `fit` (cover | contain) — shared by video and tests */
  V.fitRect = (iw, ih, x, y, w, h, fit, focus) => {
    if (!iw || !ih) return null; const f = focus || [0.5, 0.5];
    if (fit === "contain") { const r = Math.min(w / iw, h / ih), dw = iw * r, dh = ih * r; return { sx: 0, sy: 0, sw: iw, sh: ih, dx: x + (w - dw) / 2, dy: y + (h - dh) / 2, dw, dh }; }
    const r = Math.max(w / iw, h / ih), sw = w / r, sh = h / r; return { sx: (iw - sw) * clamp(f[0]), sy: (ih - sh) * clamp(f[1]), sw, sh, dx: x, dy: y, dw: w, dh: h };
  };
  V.draw = (ctx, el, x, y, w, h, fit, focus) => {
    const vw = el.videoWidth || el.width, vh = el.videoHeight || el.height, r = V.fitRect(vw, vh, x, y, w, h, fit, focus); if (!r) return false;
    try { ctx.drawImage(el, r.sx, r.sy, r.sw, r.sh, r.dx, r.dy, r.dw, r.dh); return true; } catch (e) { return false; }
  };

  // ---- loading ---------------------------------------------------------------------------------------------------------------------------
  /** register an already-prepared source (used by the loader and by tests): el needs currentTime/paused/readyState/videoWidth */
  V.register = (id, el, info = {}) => {
    const e = { id, el, ready: true, dur: info.dur || el.duration || 0, w: info.w || el.videoWidth || el.width || 0, h: info.h || el.videoHeight || el.height || 0, want: 0, seeking: false, p: null };
    e.p = Promise.resolve(e); V.map.set(id, e);
    if (el.addEventListener) el.addEventListener("seeked", () => { e.seeking = false; if (V.mode === "scrub" && Math.abs(el.currentTime - e.want) > TOL) { e.seeking = true; el.currentTime = e.want; } else if (V.mode !== "play" && V.onUpdate) V.onUpdate(id); });
    return e;
  };
  V.load = (id) => {
    let e = V.map.get(id); if (e) return e.p;
    e = { id, ready: false, err: false }; V.map.set(id, e);
    e.p = fetch(V.url(id)).then((r) => { if (!r.ok) throw new Error("http " + r.status); return r.blob(); }).then((blob) => new Promise((res, rej) => {
      const el = document.createElement("video"); el.muted = true; el.defaultMuted = true; el.playsInline = true; el.preload = "auto"; el.loop = false; e.url = URL.createObjectURL(blob);
      const to = setTimeout(() => rej(new Error("timeout")), 30000); el.onloadeddata = () => { clearTimeout(to); res(el); }; el.onerror = () => { clearTimeout(to); rej(new Error("decode")); }; el.src = e.url;
    })).then((el) => { V.register(id, el); if (V.onMeta) V.onMeta(id); return V.map.get(id); }).catch(() => { e.err = true; return null; });
    return e.p;
  };
  /** sync getter used while drawing: the ready entry, or null (and the load is started) */
  V.get = (id) => { if (!id) return null; const e = V.map.get(id); if (!e) { V.load(id); return null; } return e.ready ? e : null; };
  V.forget = (id) => { const e = V.map.get(id); if (e && e.url) URL.revokeObjectURL(e.url); V.map.delete(id); };
  /** source length in seconds: from the decoded element if loaded, else from the asset library (the editor sets NS.assetInfo), else 0 = unknown */
  V.durOf = (id) => { if (!id) return 0; const e = V.map.get(id); if (e && e.ready && e.dur > 0 && isFinite(e.dur)) return e.dur; const a = NS.assetInfo && NS.assetInfo(id); return (a && +a.dur) || 0; };
  V.info = (id) => { const e = V.map.get(id); return e && e.ready ? { dur: e.dur, w: e.w, h: e.h } : null; };

  // ---- drawing-time access ---------------------------------------------------------------------------------------------------------------
  /** called by the clip scene while it draws. Returns the element to draw (or null while loading) and keeps it near source time `st`. */
  V.frame = (id, st, speed, hold) => {      // hold: keep it paused on st even while the preview plays (e.g. the live video before its start delay)
    const e = V.get(id); if (!e) return null; const el = e.el;
    if (V.mode === "passive") return el;      // thumbnails etc.: show whatever frame the element has, never drive it
    V.touched.add(id); e.want = st;
    if (V.mode === "export") return el;
    if (V.mode === "play" && !hold) {
      if (el.paused) { try { el.playbackRate = speed || 1; const p = el.play(); if (p && p.catch) p.catch(() => {}); } catch (x) { /* autoplay refused: scrubbing still works */ } }
      if (Math.abs(el.currentTime - st) > 0.35 && !e.seeking) { e.seeking = true; el.currentTime = st; }
    } else {
      if (!el.paused && el.pause) el.pause();
      if (Math.abs(el.currentTime - st) > TOL && !e.seeking) { e.seeking = true; el.currentTime = st; }
    }
    return el;
  };
  /** call after every drawn frame of the preview: clips that were not drawn must not keep playing in the background */
  V.endFrame = () => { V.map.forEach((e, id) => { if (e.ready && !V.touched.has(id) && e.el.pause && !e.el.paused) e.el.pause(); }); V.touched.clear(); };
  /** run a secondary render (thumbnail, script preview) without moving or playing any clip */
  V.passive = (fn) => { const m = V.mode; V.mode = "passive"; try { return fn(); } finally { V.mode = m; } };
  V.setMode = (m) => { V.mode = m; if (m !== "play") V.map.forEach((e) => { if (e.ready && e.el.pause && !e.el.paused) e.el.pause(); }); };

  // ---- export ----------------------------------------------------------------------------------------------------------------------------
  const seekTo = (e, st) => new Promise((res) => {
    const el = e.el; if (Math.abs(el.currentTime - st) <= 0.002 && el.readyState >= 2) return res();
    let done = false; const fin = () => { if (done) return; done = true; el.removeEventListener && el.removeEventListener("seeked", fin); clearTimeout(to); res(); }, to = setTimeout(fin, 4000);
    if (el.addEventListener) el.addEventListener("seeked", fin); e.want = st; el.currentTime = st; if (!el.addEventListener) fin();
  });
  /** the clip scenes visible at timeline time t (the same rule renderFrame uses) as [{ id, st, speed }] */
  V.needed = (C, t) => {
    const items = C.items, live = NS.live && NS.live.cfg(C.P), out = [];
    if (live && live.on) { const e = V.map.get(live.asset); out.push({ id: live.asset, st: NS.live.srcTime(live, Math.max(0, t), e && e.ready ? e.dur : 0), speed: 1 }); }
    if (!items.length) return out; t = clamp(t, 0, Math.max(0, C.total - 1e-4)); let act = items.filter((it) => t >= it.start && t < it.end); if (!act.length) act = [items[items.length - 1]];
    if (act.length >= 2) act = [act[0], act[act.length - 1]];
    act.forEach((it) => { const d = it.s.type === "clip" ? it.s.data : null; if (!d || !d.asset) return; const e = V.map.get(d.asset); out.push({ id: d.asset, st: V.srcTime(d, t - it.start, e && e.ready ? e.dur : 0), speed: V.speed(d) }); });
    return out;
  };
  /** load every clip of the project, then (per frame) await the right frame. Cheap no-ops when the project has no clip. */
  V.preload = async (C) => { const lv = NS.live && NS.live.cfg(C.P), ids = [...new Set([...C.items.filter((it) => it.s.type === "clip" && it.s.data.asset).map((it) => it.s.data.asset), ...(lv && lv.on ? [lv.asset] : [])])]; await Promise.all(ids.map((id) => V.load(id))); };
  V.prepare = async (C, t) => { const need = V.needed(C, t); for (const n of need) { const e = V.map.get(n.id); if (e && e.ready) { V.touched.add(n.id); await seekTo(e, n.st); } } };
})();
