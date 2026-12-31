// Diagnostics page in jsdom: errors are captured, user text is hidden, the report can be copied and cleared.
const { JSDOM, VirtualConsole } = require("jsdom");
const BASE = process.env.BASE || "http://127.0.0.1:8765";
let failed = 0, copied = "";
const check = (name, ok) => { console.log((ok ? "ok   " : "FAIL ") + name); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const scriptErrors = [], vc = new VirtualConsole(); vc.on("jsdomError", (e) => scriptErrors.push(e.message));
  await fetch(BASE + "/no-such-page-for-diagnostics/"); // leaves one line in the server log
  const dom = await JSDOM.fromURL(BASE + "/diagnostics/", { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      w.fetch = (u, o) => fetch(new URL(u, BASE), o); // jsdom has no fetch of its own
      Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (t) => { copied = t; } } });
    } });
  const w = dom.window, $ = (s) => w.document.querySelector(s);
  await new Promise((r) => w.addEventListener("load", r));
  const report = () => $("#dg-report").value;
  check("report has version and database", /version: \d+\.\d+\.\d+/.test(report()) && report().includes("database: sqlite"));
  check("server log line is listed", report().includes("status=404 path=/no-such-page-for-diagnostics/"));

  w.console.error(new w.Error('Unexpected token in "my private lesson text"'));
  w.console.error("scene", "title", { text: "object content" });
  w.console.error("scene", "title", { text: "object content" });
  w.dispatchEvent(new w.ErrorEvent("error", { message: "Cannot read 'foo' of متن خصوصی" }));
  check("errors are captured", report().includes("Unexpected token") && report().includes("Cannot read 'foo'"));
  check("user text is hidden", !/private lesson|object content|متن خصوصی/.test(report()));
  check("repeated errors are merged", report().includes("(x2)"));

  await w.NS.api("/api/projects/999999/?q=hidden").catch(() => {});
  check("failed API call is recorded without query", report().includes("GET /api/projects/999999/ 404") && !report().includes("q=hidden"));

  for (let i = 0; i < 40; i++) w.NS.errorlog.add("test", "n" + i);
  check("list is capped at 30", w.NS.errorlog.list().length === 30);

  $("#dg-copy").click(); await sleep(50);
  check("copy puts the report on the clipboard", copied === report() && $("#dg-status").textContent.length > 0);
  $("#dg-clear").click();
  check("clear empties browser errors", report().includes("browser errors (0):"));
  check("no script errors", scriptErrors.length === 0);
  w.close(); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
