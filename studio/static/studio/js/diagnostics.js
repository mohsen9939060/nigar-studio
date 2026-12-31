/* Nigar Studio — diagnostics page: builds a plain-text report (English, so it can be shared). */
(function () {
  "use strict";
  const NS = window.NS;
  function report() {
    const info = JSON.parse(NS.$("#dg-info").textContent), errors = NS.errorlog.list();
    return [
      "Nigar Studio diagnostics",
      `version: ${info.version}`, `server: Python ${info.python}, Django ${info.django}, ${info.os}`, `database: ${info.database}`,
      `browser: ${navigator.userAgent}`, `screen: ${window.innerWidth}x${window.innerHeight}, language: ${NS.i18n.lang}`,
      "", `browser errors (${errors.length}):`,
      ...(errors.length ? errors.map((e) => `${e.at} [${e.kind}] ${e.page} ${e.text}${e.n > 1 ? ` (x${e.n})` : ""}`) : ["none"]),
      "", `server log (last ${info.log.length} lines):`, ...(info.log.length ? info.log : ["none"]),
    ].join("\n");
  }
  NS.boot(() => {
    const box = NS.$("#dg-report"), status = NS.$("#dg-status");
    const draw = () => (box.value = report());
    let message = "";
    const say = (key) => { message = key; status.textContent = key ? NS.t(key) : ""; };
    NS.$("#switchers").append(...NS.switchers());
    NS.$("#dg-copy").onclick = async () => {
      draw();
      try { await navigator.clipboard.writeText(box.value); say("diag_copied"); }
      catch (e) { box.focus(); box.select(); say("diag_copy_failed"); } // no clipboard access: leave the text selected
    };
    NS.$("#dg-clear").onclick = () => { NS.errorlog.clear(); say("diag_cleared"); };
    window.addEventListener("ns-errorlog", draw);
    NS.i18n.onChange(() => { say(message); draw(); });
    draw();
  });
})();
