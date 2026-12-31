/* Nigar Studio — on-canvas editing for the "free canvas" scene: drag, resize, nudge, double-click to edit text */
(function () {
  "use strict";
  const NS = window.NS, S = NS.store, h = NS.h, Z = NS.stage;
  let boxes = [], lastSig = "";
  const active = () => { const s = S.cur(); if (!s || s.type !== "canvas") return null; const it = S.item(s.id); return it && Z.t >= it.start && Z.t < it.end + 0.01 ? s : null; };
  const mutEl = (i, fn, key) => S.mutate((P) => { const sc = P.scenes.find((x) => x.id === S.sel); if (sc && sc.data.els[i]) fn(sc.data.els[i]); }, key, { field: true });
  function build() {
    const s = active(), sig = s ? s.id + ":" + s.data.els.length + ":" + NS.cv.sel : "";
    if (!s) { if (Z.ov.firstChild) Z.ov.replaceChildren(); lastSig = ""; return; }
    if (sig === lastSig) { position(s); return; } lastSig = sig; Z.ov.replaceChildren();
    s.data.els.forEach((e, i) => {
      const el = h("div", { class: "cv-el" + (i === NS.cv.sel ? " sel" : ""), "data-i": i, onpointerdown: (ev) => down(ev, i, "move"), ondblclick: () => edit(i) }, ["nw", "ne", "sw", "se"].map((c) => h("div", { class: "hd " + c, onpointerdown: (ev) => down(ev, i, c) })));
      Z.ov.append(el);
    }); position(s);
  }
  function position(s) { [...Z.ov.children].forEach((el, i) => { const e = s.data.els[i]; if (!e) return; el.style.left = e.x + "%"; el.style.top = e.y + "%"; el.style.width = e.w + "%"; el.style.height = e.h + "%"; el.style.transform = `rotate(${e.rot || 0}deg)`; el.classList.toggle("sel", i === NS.cv.sel); }); }
  function down(ev, i, mode) {
    ev.stopPropagation(); ev.preventDefault(); const s = active(); if (!s) return; NS.cv.sel = i; position(s); NS.cv.redraw && NS.cv.redraw();
    const r = Z.box.getBoundingClientRect(), e0 = Object.assign({}, s.data.els[i]), x0 = ev.clientX, y0 = ev.clientY;
    const mv = (m) => { const dx = ((m.clientX - x0) / r.width) * 100, dy = ((m.clientY - y0) / r.height) * 100, q = (v) => Math.round(v * 2) / 2;
      mutEl(i, (e) => { if (mode === "move") { e.x = q(e0.x + dx); e.y = q(e0.y + dy); } else { if (mode.includes("e")) e.w = Math.max(2, q(e0.w + dx)); if (mode.includes("s")) e.h = Math.max(e0.k === "line" ? 0 : 2, q(e0.h + dy)); if (mode.includes("w")) { e.x = q(e0.x + dx); e.w = Math.max(2, q(e0.w - dx)); } if (mode.includes("n")) { e.y = q(e0.y + dy); e.h = Math.max(2, q(e0.h - dy)); } } }, "cvd" + i); };
    const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); NS.cv.redraw && NS.cv.redraw(); }; addEventListener("pointermove", mv); addEventListener("pointerup", up);
  }
  async function edit(i) { const s = active(), e = s && s.data.els[i]; if (!e || !("text" in e)) return; const v = await NS.prompt(NS.t("edit_text"), e.text, { area: true }); if (v !== null) { mutEl(i, (x) => { x.text = v; }); NS.cv.redraw && NS.cv.redraw(); } }
  NS.canvasEdit = { init() {
    Z.on("drawn", build); S.on("sel", () => { lastSig = ""; build(); });
    addEventListener("keydown", (e) => { const s = active(); if (!s || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; const i = NS.cv.sel; if (!s.data.els[i]) return; const step = e.shiftKey ? 2 : 0.5;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); S.mutate((P) => { P.scenes.find((x) => x.id === s.id).data.els.splice(i, 1); }); lastSig = ""; NS.cv.redraw && NS.cv.redraw(); }
      else if (e.key.startsWith("Arrow") && !e.ctrlKey && !e.metaKey && document.activeElement === document.body && e.altKey) { e.preventDefault(); mutEl(i, (x) => { if (e.key === "ArrowLeft") x.x -= step; if (e.key === "ArrowRight") x.x += step; if (e.key === "ArrowUp") x.y -= step; if (e.key === "ArrowDown") x.y += step; }, "cvn" + i); } });
  } };
})();
