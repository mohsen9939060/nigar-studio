/* Nigar Studio — editor store: project state, undo/redo, autosave, compiled timeline */
(function () {
  "use strict";
  const NS = window.NS, S = (NS.store = { id: null, P: null, C: null, sel: null, saveState: "saved", ev: {}, undo: [], redo: [], lastKey: null, lastAt: 0, assets: new Map(), pendingSave: false });
  S.on = (n, f) => ((S.ev[n] = S.ev[n] || []).push(f), f); S.emit = (n, a) => (S.ev[n] || []).forEach((f) => { try { f(a); } catch (e) { console.error(n, e); } });
  S.scene = (id) => S.P.scenes.find((s) => s.id === id); S.idx = (id) => S.P.scenes.findIndex((s) => s.id === id); S.cur = () => S.scene(S.sel) || S.P.scenes[0];
  S.item = (id) => S.C && S.C.items.find((i) => i.s.id === id);
  S.fonts = () => { const ids = new Set(["vazir", "mono"]), o = (S.P.theme && S.P.theme.over) || {}, th = NS.THEMES[S.P.theme.id] || NS.THEMES.porcelain; ids.add(th.fonts.display); ids.add(th.fonts.body); if (o.display) ids.add(o.display); if (o.body) ids.add(o.body); return [...ids]; };
  S.compile = () => { S.C = NS.compile(S.P); return S.C; };
  S.load = async (id) => {
    S.id = id; const r = await NS.api(`/api/projects/${id}/`); S.stamp = r.updated || null; const P = r.data && r.data.scenes ? r.data : {}; S.P = NS.deepFill(P, NS.DEFAULT_PROJECT()); S.P.scenes = (S.P.scenes || []).map(NS.normScene); S.title = r.title; S.P.title = S.P.title || r.title || "";
    S.sel = S.P.scenes[0] ? S.P.scenes[0].id : null; S.compile(); NS.img.onload = () => S.emit("redraw"); await NS.loadFonts(S.fonts()); return S;
  };
  const snap = () => JSON.stringify(S.P);
  S.touch = (o = {}) => { S.rev = (S.rev || 0) + 1; S.compile(); S.emit("change", o); S.setState("dirty"); S.autosave(); };
  /** change the project. fn(P). key coalesces rapid edits (typing) into one undo step. */
  S.mutate = (fn, key, o = {}) => {
    const now = Date.now(); if (!key || key !== S.lastKey || now - S.lastAt > 1500) { S.undo.push(snap()); if (S.undo.length > 100) S.undo.shift(); S.redo = []; }
    S.lastKey = key || null; S.lastAt = now; fn(S.P); S.touch(Object.assign({ key }, o)); S.emit("undo");
  };
  const restore = (json) => { const keep = S.sel; S.P = JSON.parse(json); S.sel = S.scene(keep) ? keep : S.P.scenes[0] && S.P.scenes[0].id; S.touch({ restore: true }); S.emit("undo"); };
  S.doUndo = () => { if (!S.undo.length) return; S.redo.push(snap()); restore(S.undo.pop()); S.lastKey = null; }; S.doRedo = () => { if (!S.redo.length) return; S.undo.push(snap()); restore(S.redo.pop()); S.lastKey = null; };
  S.select = (id, o = {}) => { if (id === S.sel && !o.force) return; S.sel = id; S.emit("sel", { id, seek: o.seek !== false }); };
  S.setState = (st) => { S.saveState = st; S.emit("state", st); };
  S.thumb = () => { try { const it = S.C.items[0]; if (!it) return ""; const cv = NS.thumb(S.C, S.C.items[Math.min(1, S.C.items.length - 1)] || it, 360), c2 = document.createElement("canvas"); c2.width = cv.width; c2.height = cv.height; c2.getContext("2d").drawImage(cv, 0, 0); return c2.toDataURL("image/jpeg", 0.72); } catch (e) { return ""; } };
  // v1.3.1 — saves are serialised (one PUT at a time), carry the `updated` stamp we last saw (so a second tab cannot silently
  // overwrite this one) and only use fetch-keepalive when the body fits the browsers' ~64 KB keepalive quota.
  const KEEPALIVE_MAX = 60000;
  S.save = async (o = {}) => {
    if (S.saveState === "saved" && !o.force) return;
    if (S.inflight) { S.pendingSave = true; return S.inflight; }
    S.setState("saving");
    const run = async () => {
      let overwrite = !!o.overwrite;
      for (;;) {
        const rev = S.rev || 0;      // edits made while the request is in flight must not be marked as saved
        const body = { title: S.P.title || S.title, data: S.P, duration: S.C.total, thumb: S.thumb(), base: S.stamp, force: overwrite };
        const small = o.keepalive && JSON.stringify(body).length < KEEPALIVE_MAX;
        try {
          const r = await NS.api(`/api/projects/${S.id}/`, { method: "PUT", body, keepalive: !!small });
          if (r && r.updated) S.stamp = r.updated;
          if (S.pendingSave || (S.rev || 0) !== rev) { S.pendingSave = false; S.setState("dirty"); S.autosave(); } else S.setState("saved");
          return;
        } catch (e) {
          if (e && e.status === 409 && !overwrite) {
            S.setState("err");
            if (await S.askOverwrite()) { S.stamp = (e.data && e.data.updated) || S.stamp; overwrite = true; S.setState("saving"); continue; }   // retry inside this same save (no re-entry)
            NS.toast(NS.i18n.t("save_conflict_kept"), "err", 6000); return;
          }
          S.pendingSave = false; S.setState("err"); return;
        }
      }
    };
    S.inflight = run().finally(() => { S.inflight = null; });
    return S.inflight;
  };
  /** another tab/device saved this project after we opened it: ask before overwriting (never silent). true = overwrite */
  S.askOverwrite = async () => {
    if (S.inConflict) return false; S.inConflict = true;
    try { return await NS.confirm(NS.i18n.t("save_conflict"), { title: NS.i18n.t("save_conflict_title"), ok: NS.i18n.t("overwrite_save"), danger: true }); }
    finally { S.inConflict = false; }
  };
  S.autosave = NS.debounce(() => S.save(), 1100);
  addEventListener("beforeunload", (e) => { if (S.saveState === "dirty" || S.saveState === "saving") { S.save({ keepalive: true, force: true }); e.preventDefault(); e.returnValue = ""; } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && S.saveState === "dirty") S.save(); });

  // ---- helpers used all over the editor ----------------------------------------------------------------------------------
  S.addScene = (type, at, data, extra) => {
    const def = NS.SCENES[type]; const sc = NS.normScene(Object.assign({ type, data: data || def.def() }, extra || {}));
    S.mutate((P) => { const i = at === undefined ? Math.max(0, S.idx(S.sel)) + 1 : at; P.scenes.splice(i, 0, sc); }); S.select(sc.id, { force: true }); return sc;
  };
  S.dupScene = (id) => { const s = S.scene(id), c = NS.clone(s); c.id = NS.uid(); S.mutate((P) => P.scenes.splice(S.idx(id) + 1, 0, c)); S.select(c.id, { force: true }); };
  S.delScene = (id) => { const i = S.idx(id); S.mutate((P) => P.scenes.splice(i, 1)); S.select((S.P.scenes[Math.min(i, S.P.scenes.length - 1)] || {}).id || null, { force: true }); };
  S.moveScene = (id, to) => S.mutate((P) => { const i = S.idx(id), [x] = P.scenes.splice(i, 1); P.scenes.splice(Math.max(0, Math.min(P.scenes.length, to)), 0, x); });
  S.audioKey = () => JSON.stringify([S.P.audio, S.P.live, S.C.total, S.C.items.map((i) => [i.s.audio, i.start, i.dur, i.tx.type, i.tx.dur, i.s.type, i.s.type === "quiz" || i.s.type === "code" || i.s.type === "timer" || i.s.type === "clip" ? i.s.data : 0])]);
})();
