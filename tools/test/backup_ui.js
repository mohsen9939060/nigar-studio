// UI round trip for full backup/restore: the real home page in jsdom against a running Django server.
const { JSDOM, VirtualConsole, CookieJar } = require("jsdom");
const BASE = process.env.BASE || "http://127.0.0.1:8765";
const errors = [], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const vc = new VirtualConsole(); vc.on("jsdomError", (e) => errors.push(e.message));
let failed = 0;
const check = (name, ok) => { console.log((ok ? "ok   " : "FAIL ") + name); if (!ok) failed++; };
async function until(fn) { for (let i = 0; i < 200; i++) { if (fn()) return true; await sleep(50); } return false; }

(async () => {
  const jar = new CookieJar();
  let cookie = "";
  const dom = await JSDOM.fromURL(BASE + "/", { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc, cookieJar: jar,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      w.HTMLCanvasElement.prototype.getContext = () => null;
      Object.defineProperty(w.document, "fonts", { value: { ready: Promise.resolve(), load: () => Promise.resolve([]) } });
      // Node's fetch cannot read a jsdom FormData, so copy it into a native one.
      w.fetch = async (u, o = {}) => {
        let body = o.body;
        if (body instanceof w.FormData) {
          const fd = new FormData();
          for (const [k, v] of body) {
            const bytes = await new Promise((res) => { const fr = new w.FileReader(); fr.onload = () => res(fr.result); fr.readAsArrayBuffer(v); });
            fd.append(k, new Blob([Buffer.from(new Uint8Array(bytes))]), v.name);
          }
          body = fd;
        }
        return fetch(new URL(u, BASE), { ...o, body, headers: { ...o.headers, cookie }, redirect: "manual" });
      };
    } });
  const w = dom.window, d = w.document, $ = (s) => d.querySelector(s);
  await new Promise((r) => w.addEventListener("load", r));
  cookie = await jar.getCookieString(BASE + "/");
  const csrf = (cookie.match(/csrftoken=([^;]+)/) || [])[1];

  const made = await fetch(BASE + "/api/projects/", { method: "POST", headers: { cookie, "X-CSRFToken": csrf, "Content-Type": "application/json" }, body: JSON.stringify({ title: "backup-me" }) });
  check("seed project created", made.ok);
  const blob = await (await fetch(BASE + "/api/backup/", { headers: { cookie } })).arrayBuffer();
  const count = async () => (await (await fetch(BASE + "/api/projects/", { headers: { cookie } })).json()).projects.length;
  const before = await count();

  const choose = (bytes, name) => {
    const input = $("#bk-file"), file = new w.File([new w.Uint8Array(bytes)], name);
    Object.defineProperty(input, "files", { configurable: true, value: [file] });
    input.dispatchEvent(new w.Event("change"));
  };
  const status = $("#bk-status");
  check("download link points to the backup API", $("#bk-download").getAttribute("href") === "/api/backup/" && $("#bk-download").hasAttribute("download"));

  choose(blob, "backup.zip");
  check("confirmation is shown before restoring", await until(() => $(".dlg.touch")));
  [...d.querySelectorAll(".dlg-f .btn")][0].click();
  await sleep(300);
  check("cancel restores nothing", (await count()) === before && !$(".dlg.touch"));

  choose(blob, "backup.zip");
  await until(() => $(".dlg.touch"));
  $(".dlg-f .btn-primary").click();
  check("success message", await until(() => status.classList.contains("ok")));
  check("project added as a copy", (await count()) === before + 1);
  check("list refreshed", d.querySelectorAll(".pj").length === before + 1);
  check("buttons enabled again", !$("#bk-restore").disabled && !$("#bk-download").classList.contains("off"));

  w.NS.i18n.setLang("en");
  check("message follows the language", status.textContent.startsWith("Restored. Projects: 1"));

  choose(Buffer.from("not a zip"), "bad.zip");
  await until(() => $(".dlg.touch"));
  $(".dlg-f .btn-primary").click();
  check("bad file shows an error", await until(() => status.classList.contains("err") && /not a valid/.test(status.textContent)));
  check("bad file changes nothing", (await count()) === before + 1);

  check("no script errors", errors.length === 0);
  if (errors.length) console.log(errors.join("\n"));
  w.close(); process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
