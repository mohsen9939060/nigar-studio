/* Nigar Studio — editor accessibility: names, states and keyboard activation for rendered controls, and focus
   that survives re-renders. It watches the DOM, so individual panels need no accessibility code of their own. */
(function () {
  "use strict";
  const NS = (window.NS = window.NS || {});
  const CTL = "input:not([type=hidden]):not([hidden]),select,textarea";
  const FOCUS = "button:not([disabled]),input:not([hidden]),select,textarea,[tabindex]:not([tabindex='-1'])";
  const BOX = ".insp-b,.insp-tabs,.list-b,.dlg";
  const each = (s, f) => document.querySelectorAll(s).forEach(f);
  const set = (el, k, v) => { if (el.getAttribute(k) !== String(v)) el.setAttribute(k, v); };
  const clickable = (el) => { set(el, "role", "button"); set(el, "tabindex", 0); };
  let seq = 0, last = null, queued = false;

  /** true when focus came from the keyboard; a mouse click must not steal Space from play/pause */
  NS.kbFocus = (el) => { try { return el.matches(":focus-visible"); } catch (e) { return true; } };

  function enhance() {
    queued = false;
    each(".field > label:not([for]), .field > .lbl:not([for])", (l) => {
      const c = l.parentElement.querySelectorAll(CTL); if (c.length !== 1) return;
      if (!c[0].id) c[0].id = "a11y-f" + ++seq;
      l.setAttribute("for", c[0].id);
    });
    each(".gh", (el) => { clickable(el); set(el, "aria-expanded", !el.parentElement.classList.contains("closed")); });
    each(".tl-blk", clickable);
    each(".asset", (el) => { if (el.style.cursor === "default") return; clickable(el); if (!el.textContent.trim() && !el.title) set(el, "aria-label", (el.querySelector("img") || {}).alt || "asset"); });
    each(".sw", (el) => set(el, "aria-label", el.style.background));
    each(".sw, .th-card, .seg button, .insp-tabs button", (el) => set(el, "aria-pressed", el.classList.contains("on")));
    each(".sc", (el) => set(el, "aria-current", el.classList.contains("sel")));
    // a re-render removed the focused control: focus the one now at the same position
    if (last && !last.el.isConnected && last.box.isConnected && document.activeElement === document.body) {
      const list = last.box.querySelectorAll(FOCUS), el = list[Math.min(last.i, list.length - 1)];
      if (el) el.focus({ preventScroll: true });
    }
  }
  const queue = () => { if (!queued) { queued = true; setTimeout(enhance, 30); } };

  document.addEventListener("focusin", (e) => {
    const box = e.target.closest && e.target.closest(BOX);
    last = box ? { el: e.target, box, i: [...box.querySelectorAll(FOCUS)].indexOf(e.target) } : null;
  });
  document.addEventListener("keydown", (e) => {
    const el = e.target;
    if ((e.key !== "Enter" && e.key !== " ") || !el.matches || !el.matches(".sc, [role=button]:not(button)") || !NS.kbFocus(el)) return;
    e.preventDefault(); e.stopPropagation(); el.click();
  }, true);
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  queue();
})();
