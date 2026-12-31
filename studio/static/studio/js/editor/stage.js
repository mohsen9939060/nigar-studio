/* Nigar Studio — preview stage: canvas, transport, playback with audio */
(function () {
  "use strict";
  const NS = window.NS, S = NS.store, h = NS.h, Z = (NS.stage = { t: 0, playing: false, loopScene: false, guides: null, muted: false, ev: {} });
  Z.on = (n, f) => ((Z.ev[n] = Z.ev[n] || []).push(f)); Z.emit = (n, a) => (Z.ev[n] || []).forEach((f) => f(a));
  let host, wrap, box, cv, ctx, ov, raf = 0, handle = null, plan = null, planKey = "", cw = 0, chh = 0, want = false;
  Z.init = (el) => {
    host = el; wrap = h("div", { class: "stage-wrap" }); box = h("div", { class: "stage" }); cv = h("canvas"); ov = h("div", { class: "ov" }); box.append(cv, ov); wrap.append(box); host.prepend(wrap); ctx = cv.getContext("2d", { alpha: false });
    Z.cv = cv; Z.box = box; Z.ov = ov; new ResizeObserver(layout).observe(wrap);
    S.on("change", () => { layout(); draw(); }); S.on("redraw", draw); S.on("sel", ({ id, seek }) => { if (seek) Z.focusScene(id); });
    cv.addEventListener("dblclick", () => Z.fullscreenPreview && Z.fullscreenPreview());
    initPick(cv);
  };
  /** Alt+click on the preview of a "demo" scene appends `click x,y`; Alt+drag appends `highlight x1,y1 x2,y2` (percent of the screenshot, camera zoom undone) */
  function initPick(el) {
    let a = null;
    const pt = (ev) => { const g = NS.demo && NS.demo.geom, r = el.getBoundingClientRect(); if (!g || !r.width) return null; const k = g.W / r.width, sx = (ev.clientX - r.left) * k, sy = (ev.clientY - r.top) * k, x = g.ax + (sx - g.ax) / g.z, y = g.ay + (sy - g.ay) / g.z, q = (v) => Math.round(Math.max(0, Math.min(100, v)) * 10) / 10; return { x: q(((x - g.x) / g.w) * 100), y: q(((y - g.y) / g.h) * 100) }; };
    el.addEventListener("pointerdown", (ev) => { if (!ev.altKey || ev.button !== 0 || !S.C) return; const it = S.C.items.find((i) => Z.t >= i.start && Z.t < i.end); if (!it || it.s.type !== "demo") return; const p = pt(ev); if (!p) return; ev.preventDefault(); a = { id: it.s.id, p, cx: ev.clientX, cy: ev.clientY }; });
    addEventListener("pointerup", (ev) => {
      if (!a) return; const st = a; a = null; const p = pt(ev); if (!p) return; const drag = Math.hypot(ev.clientX - st.cx, ev.clientY - st.cy) > 8, line = drag ? `highlight ${st.p.x},${st.p.y} ${p.x},${p.y}` : `click ${st.p.x},${st.p.y}`;
      S.mutate((P) => { const sc = P.scenes.find((x) => x.id === st.id); if (!sc) return; const cur = String(sc.data.steps || "").replace(/\s+$/, ""); sc.data.steps = (cur ? cur + "\n" : "") + line; });
      NS.toast(line, "ok", 2200); NS.inspector && NS.inspector.render && NS.inspector.render();
    });
  }
  function layout() {
    if (!S.P) return; const { w, h: hh } = S.P.format, pad = 32, aw = wrap.clientWidth - pad, ah = wrap.clientHeight - pad; if (aw <= 0 || ah <= 0) return;
    const sc = Math.min(aw / w, ah / hh), W = Math.max(160, Math.floor(w * sc)), H = Math.max(90, Math.floor(hh * sc)); box.style.width = W + "px"; box.style.height = H + "px";
    const dpr = Math.min(devicePixelRatio || 1, 2), pw = Math.min(w, Math.round(W * dpr)), ph = Math.round((pw * hh) / w); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } cw = W; chh = H; Z.emit("layout", { W, H });
  }
  Z.size = () => ({ W: cw, H: chh });
  function draw() { if (!S.C || !cv.width) return; NS.renderFrame(ctx, S.C, Z.t, { W: cv.width, H: cv.height, guides: Z.guides }); NS.vid.endFrame(); Z.emit("time", Z.t); Z.emit("drawn"); }
  Z.draw = draw; Z.layout = layout;
  Z.seek = (t, keep) => { Z.t = Math.max(0, Math.min(S.C.total, t)); if (Z.playing && !keep) restartAudio(); draw(); };
  Z.focusScene = (id) => { const it = S.item(id); if (!it) { draw(); return; } Z.seek(NS.keyTime(it)); };
  Z.ensureVisible = (id) => { const it = S.item(id); if (it && !(Z.t >= it.start && Z.t < it.end)) Z.seek(NS.keyTime(it), true); else draw(); };
  const getPlan = async () => { const k = S.audioKey(); if (!plan || k !== planKey) { plan = await NS.audio.plan(S.C); planKey = k; } return plan; };
  Z.prepare = async () => { await NS.exp.preload(S.P, S.C); return getPlan(); };
  async function startAudio() { stopAudio(); if (Z.muted) return; try { const p = await getPlan(); if (!Z.playing) return; if (p.clips.length || p.music || p.sfx.length) handle = await NS.audio.play(S.C, Z.t, p); } catch (e) { console.warn("audio", e); } }
  function stopAudio() { if (handle) { handle.stop(); handle = null; } }
  function restartAudio() { want = true; startAudio(); }
  Z.play = async () => {
    if (Z.playing || !S.C.items.length) return; if (Z.t >= S.C.total - 0.05) Z.t = Z.loopScene ? Z.t : 0; Z.playing = true; Z.emit("state", true);
    await Z.prepare().catch(() => 0); if (!Z.playing) return; NS.vid.setMode("play"); const t0 = performance.now(), from = Z.t; await startAudio(); const base = performance.now(), fromAudio = Z.t;
    let loopA = 0, loopB = S.C.total; if (Z.loopScene) { const it = S.item(S.sel); if (it) { loopA = it.start; loopB = it.end; if (Z.t < loopA || Z.t >= loopB) Z.t = loopA; } }
    const tick = () => {
      if (!Z.playing) return; const nowT = handle ? handle.from + (NS.audio.ctx().currentTime - handle.ctxTime0) : fromAudio + (performance.now() - base) / 1000;
      if (nowT >= loopB - 0.001) { if (Z.loopScene) { Z.seek(loopA); return void (raf = requestAnimationFrame(tick)); } Z.t = S.C.total; Z.pause(); draw(); return; }
      Z.t = Math.max(Z.t, nowT); draw(); raf = requestAnimationFrame(tick);
    }; raf = requestAnimationFrame(tick);
  };
  Z.pause = () => { Z.playing = false; cancelAnimationFrame(raf); stopAudio(); NS.vid.setMode("scrub"); Z.emit("state", false); draw(); };
  Z.toggle = () => (Z.playing ? Z.pause() : Z.play());
  Z.step = (dt) => Z.seek(Z.t + dt);
  Z.setGuides = (g) => { Z.guides = g; draw(); };
  Z.invalidateAudio = () => { plan = null; };
  // jump to previous / next scene
  Z.jump = (dir) => { const items = S.C.items; let i = items.findIndex((it) => Z.t >= it.start && Z.t < it.end); if (i < 0) i = 0; const j = Math.max(0, Math.min(items.length - 1, i + dir)); if (items[j]) { S.select(items[j].s.id, { seek: false }); Z.seek(items[j].start + (items[j].i ? items[j].tx.dur : 0) + 0.01); } };
  Z.thumbBlob = (type = "image/png") => NS.exp.frame(S.C, Z.t, S.P.format.w, S.P.format.h, type);
})();
