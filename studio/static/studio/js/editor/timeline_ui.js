/* Nigar Studio — timeline panel (bottom): scene blocks, narration waveforms, music, playhead, zoom */
(function () {
  "use strict";
  const NS = window.NS, S = NS.store, h = NS.h, t = NS.t, Z = NS.stage;
  const TLN = (NS.timeline = { pps: 70 }); let host, sc, inner, ph, zoom, timeEl;
  const pickN = (n) => NS.pick(n, NS.i18n.lang), X = (sec) => 14 + sec * TLN.pps;
  function render() {
    if (!inner || !S.C) return; const C = S.C, total = Math.max(C.total, 8), W = X(total) + 120; inner.style.width = W + "px"; inner.replaceChildren();
    const ruler = h("div", { class: "tl-ruler" }); const step = TLN.pps >= 120 ? 1 : TLN.pps >= 55 ? 2 : TLN.pps >= 28 ? 5 : 10; for (let s = 0; s <= total + 5; s += step) ruler.append(h("span", { class: "ltr", style: { left: X(s) + "px" } }, NS.fmtTime(s))); inner.append(ruler);
    const scenes = h("div", { class: "tl-row" }); C.items.forEach((it) => {
      const blk = h("div", { class: "tl-blk" + (S.sel === it.s.id ? " sel" : ""), style: { left: X(it.start) + "px", width: Math.max(26, it.dur * TLN.pps - 2) + "px" }, onclick: (e) => { S.select(it.s.id, { seek: false }); Z.seek(it.start + (it.i ? it.tx.dur : 0) + 0.02); }, title: NS.sceneLabel(it.s) },
        h("span", {}, `${NS.digits(it.i + 1, NS.i18n.lang)}  ${NS.sceneLabel(it.s) || pickN(it.def.n)}`), h("div", { class: "rz", onpointerdown: (e) => resize(e, it) }));
      scenes.append(blk);
      if (it.i && it.tx.type !== "cut") scenes.append(h("div", { class: "tl-tx", style: { left: X(it.start + it.tx.dur / 2) + "px" }, title: pickN(NS.TRANSITIONS[it.tx.type].n), onclick: () => { S.select(it.s.id, { force: true }); NS.inspector.show("scene"); } }, "⇄"));
    }); inner.append(scenes);
    // narration clips
    const nar = h("div", { class: "tl-row sm" }); C.items.forEach((it) => { const a = it.s.audio; if (!a || !a.asset) return; const info = NS.assetInfo(a.asset), dur = (info && info.dur) || it.dur - 0.3, start = it.start + (it.i ? it.tx.dur * 0.5 : 0) + (a.offset || 0) + 0.15, cl = h("div", { class: "tl-clip", style: { left: X(start) + "px", width: Math.max(10, dur * TLN.pps) + "px" }, title: info ? info.name : "" }); const cvs = h("canvas", { width: Math.max(10, Math.round(dur * TLN.pps)), height: 40 }); cl.append(cvs); nar.append(cl); NS.audio.load(a.asset).then((buf) => { if (!buf) return; const pk = NS.audio.peaks(buf, Math.round(cvs.width / 3)), x = cvs.getContext("2d"); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent"); pk.forEach((p, i) => x.fillRect(i * 3, 20 - p * 18, 2, Math.max(1, p * 36))); }); }); inner.append(nar);
    // music
    const mu = S.P.audio.music; if (mu.src && mu.src !== "none") inner.append(h("div", { class: "tl-row sm" }, h("div", { class: "tl-music", style: { left: X(0) + "px", width: Math.max(10, C.total * TLN.pps) + "px" } }, "♪ ", mu.src === "builtin" ? pickN(NS.audio.MOODS[mu.mood].n) : (NS.assetInfo(mu.asset) || {}).name || t("music_upload"))));
    ph = h("div", { class: "tl-ph" }); inner.append(ph); place();
  }
  function place() { if (ph) ph.style.left = X(Z.t) - 1 + "px"; if (timeEl) timeEl.textContent = NS.fmtTime(Z.t) + " / " + NS.fmtTime(S.C.total); }
  function resize(e, it) {
    e.stopPropagation(); e.preventDefault(); const x0 = e.clientX, d0 = it.dur, id = it.s.id; const mv = (ev) => { const nd = Math.max(1, Math.round((d0 + (ev.clientX - x0) / TLN.pps) * 10) / 10); S.mutate((P) => { P.scenes.find((x) => x.id === id).dur = nd; }, "rz" + id, { field: false }); }, up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up);
  }
  TLN.init = (el) => {
    host = el; timeEl = h("span", { class: "ltr tnum muted" }); zoom = h("input", { type: "range", "data-i18n-label": "tl_zoom", "aria-label": NS.t("tl_zoom"), min: 20, max: 220, value: TLN.pps, style: { width: "120px" }, oninput: () => { TLN.pps = +zoom.value; render(); } });
    inner = h("div", { class: "tl-in" }); sc = h("div", { class: "tl-sc" }, inner);
    host.append(h("div", { class: "tl-h" }, h("b", { i18n: "timeline" }), timeEl, h("span", { class: "sp" }), h("span", { class: "muted tiny", i18n: "zoom" }), zoom, h("button", { class: "btn btn-sm btn-ghost", onclick: () => { TLN.pps = Math.max(20, Math.min(220, (sc.clientWidth - 60) / Math.max(8, S.C.total))); zoom.value = TLN.pps; render(); } }, NS.icon("fit", 14), t("fit"))), sc);
    sc.addEventListener("pointerdown", (e) => { if (e.target.closest(".tl-blk,.tl-tx,.rz")) return; const rect = inner.getBoundingClientRect(), mv = (ev) => Z.seek(Math.max(0, (ev.clientX - rect.left - 14) / TLN.pps)); mv(e); const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); });
    S.on("change", (o) => (o && o.key && o.key.startsWith("rz") ? render() : render())); S.on("sel", () => { inner.querySelectorAll(".tl-blk").forEach((b, i) => b.classList.toggle("sel", S.C.items[i] && S.C.items[i].s.id === S.sel)); });
    Z.on("time", () => { place(); if (Z.playing) { const x = X(Z.t), l = sc.scrollLeft, w = sc.clientWidth; if (x > l + w - 60 || x < l) sc.scrollLeft = Math.max(0, x - 80); } }); NS.i18n.onChange(render); render();
  };
  TLN.render = render;
})();
