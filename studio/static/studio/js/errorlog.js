/* Nigar Studio — keeps the last browser errors on this device for the diagnostics page.
   Loaded before every other script. localStorage is used so errors survive a page change. */
(function () {
  "use strict";
  const NS = (window.NS = window.NS || {});
  const KEY = "ns_errors", MAX = 30;

  // Error texts can quote user content: keep short identifiers, hide every other quoted text and data URL.
  const redact = (s) => String(s)
    .replace(/(data|blob):[^\s"')]+/g, "$1:…")
    .replace(/\?[^\s"')]*/g, "")
    .replace(/(["'`])((?:(?!\1)[^\\\n]|\\.)*)(\1|$)/gm, (m, q, v) => (/^[\w$.-]{1,40}$/.test(v) ? m : q + "…" + q))
    .replace(/[^\x20-\x7e…]+/g, "…") // UI errors are ASCII; other scripts are most likely project text
    .slice(0, 300);
  const frame = (e) => { const m = String((e && e.stack) || "").match(/\/(static\/[^\s?):]+)(?:\?[^\s:)]*)?:(\d+):(\d+)/); return m ? ` @ ${m[1]}:${m[2]}:${m[3]}` : ""; };
  const describe = (v) => (v && v.name && v.message !== undefined ? redact(v.name + ": " + v.message) + frame(v) : typeof v === "string" ? redact(v) : "[" + typeof v + "]");

  function list() { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* storage full or blocked */ } window.dispatchEvent(new window.CustomEvent("ns-errorlog")); }
  function add(kind, text) {
    const a = list(), page = location.pathname, last = a[a.length - 1];
    if (last && last.kind === kind && last.text === text && last.page === page) last.n++; // a render loop must not flood the list
    else a.push({ at: new Date().toISOString(), kind, page, text, n: 1 });
    save(a.slice(-MAX));
  }
  NS.errorlog = { add, list, redact, clear: () => save([]) };

  window.addEventListener("error", (e) => {
    const file = String(e.filename || "").replace(/^https?:\/\/[^/]+/, "").split("?")[0];
    add("error", e.error ? describe(e.error) : redact(e.message || "error") + (file ? ` @ ${file}:${e.lineno}` : ""));
  });
  window.addEventListener("unhandledrejection", (e) => add("promise", describe(e.reason)));
  const original = console.error.bind(console);
  console.error = (...args) => { original(...args); try { add("console", args.map(describe).join(" ")); } catch (e) { /* logging must never throw */ } };
})();
