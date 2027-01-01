// Unit test of js/editor/a11y.js on a small DOM fixture (no server needed).
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok) => { console.log((ok ? "ok   " : "FAIL ") + name); if (!ok) failed++; };

(async () => {
  const dom = new JSDOM(`<div class="insp-b"><div class="grp closed"><div class="gh">G</div></div>
    <div class="field"><label>Name</label><input></div><div class="seg"><button class="on">A</button><button>B</button></div></div>`,
    { runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  w.eval(fs.readFileSync(path.join(__dirname, "../../studio/static/studio/js/editor/a11y.js"), "utf8"));
  w.NS.kbFocus = () => true;
  await sleep(80);
  const gh = d.querySelector(".gh"), label = d.querySelector("label");
  check("group header is a collapsed button", gh.getAttribute("role") === "button" && gh.tabIndex === 0 && gh.getAttribute("aria-expanded") === "false");
  check("label names its field", label.htmlFor === d.querySelector("input").id);
  check("segment state is exposed", [...d.querySelectorAll(".seg button")].map((b) => b.getAttribute("aria-pressed")).join() === "true,false");
  let clicks = 0; gh.onclick = () => clicks++;
  for (const key of ["Enter", " "]) gh.dispatchEvent(new w.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  check("Enter and Space activate", clicks === 2);
  const box = d.querySelector(".insp-b"), second = d.querySelectorAll(".seg button")[1];
  second.focus();
  box.innerHTML = box.innerHTML; // same controls, new nodes
  await sleep(80);
  check("focus survives a re-render", d.activeElement === d.querySelectorAll(".seg button")[1]);
  w.close(); process.exit(failed ? 1 : 0);
})();
