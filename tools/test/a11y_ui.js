// Keyboard and screen-reader behaviour of the home page, in jsdom against a running Django server.
const { JSDOM } = require("jsdom");
const BASE = process.env.BASE || "http://127.0.0.1:8765";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok) => { console.log((ok ? "ok   " : "FAIL ") + name); if (!ok) failed++; };

(async () => {
  const dom = await JSDOM.fromURL(BASE + "/", { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      w.HTMLCanvasElement.prototype.getContext = () => null;
      Object.defineProperty(w.document, "fonts", { value: { ready: Promise.resolve(), load: () => Promise.resolve([]) } });
      w.fetch = async () => ({ ok: true, status: 200, headers: { get: () => "application/json" }, json: async () => ({ projects: [] }) });
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 200 && !d.querySelector("#projs .empty"); i++) await sleep(50);
  const key = (k, shiftKey = false) => d.activeElement.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, shiftKey, bubbles: true, cancelable: true }));

  const title1 = () => d.querySelector("#f-types").textContent, total = Object.keys(w.NS.SCENES).length;
  for (const l of ["fa", "ku", "en"]) {
    w.NS.i18n.setLang(l);
    check(`scene-type count matches the engine (${l}: ${title1()})`, title1().includes(w.NS.digits(total, l)));
  }
  w.NS.i18n.setLang("fa");
  check("import is a real button", d.querySelector("#btn-import").tagName === "BUTTON");
  check("search and sort are named", ["#q", "#sort"].every((s) => d.querySelector(s).getAttribute("aria-label")));

  const opener = d.querySelector("#btn-new"); opener.focus(); opener.click(); await sleep(80);
  const dlg = d.querySelector(".dlg"), title = d.getElementById(dlg.getAttribute("aria-labelledby"));
  check("dialog is named by its title", !!title && !!title.textContent);
  check("focus starts inside the dialog", dlg.contains(d.activeElement));
  const items = [...dlg.querySelectorAll("button:not([disabled]),select,input,textarea")];
  items[items.length - 1].focus(); key("Tab");
  check("Tab wraps to the first control", d.activeElement === items[0]);
  key("Tab", true);
  check("Shift+Tab wraps to the last control", d.activeElement === items[items.length - 1]);
  dlg.querySelectorAll(".tabs button")[1].click();
  check("focus survives a tab switch", d.activeElement.getAttribute("aria-pressed") === "true");
  key("Escape");
  check("Escape closes and returns focus", !d.querySelector(".dlg") && d.activeElement === opener);

  w.NS.confirm("x", { danger: true }); await sleep(80);
  check("destructive confirm focuses Cancel", d.activeElement === d.querySelector(".dlg-f button"));
  key("Escape");

  const lang = d.querySelector("#switchers button"); lang.focus(); lang.click();
  const menu = [...d.querySelectorAll(".menu button")];
  check("menu takes focus", d.activeElement === menu[0]);
  key("ArrowUp");
  check("arrow keys wrap in the menu", d.activeElement === menu[menu.length - 1]);
  key("Escape");
  check("Escape closes the menu and returns focus", !d.querySelector(".menu") && d.activeElement === lang);

  w.close(); process.exit(failed ? 1 : 0);
})();
