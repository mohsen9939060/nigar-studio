/* Nigar Studio — home page */
(function () {
  "use strict";
  const NS = window.NS, h = NS.h, t = NS.t; let projects = [];
  const grid = () => NS.$("#projs");
  function tplCards() {
    const L = NS.i18n.lang; NS.$("#tpls").replaceChildren(...NS.TEMPLATES.map((x) => { const th = NS.THEMES[x.theme]; return h("button", { class: "tpl", onclick: () => NS.newProject({ tab: "tpl", tpl: x.id }) }, h("div", { class: "art", style: { background: `linear-gradient(135deg, ${th.bg[0]}, ${th.bg[1]})`, color: th.accent } }, x.icon), x.tag ? h("span", { class: "chip acc tag" }, x.tag) : null, h("div", { class: "bd" }, h("b", {}, NS.pick(x.n, L)), h("span", {}, NS.pick(x.d, L)))); }));
  }
  function card(p) {
    const more = h("button", { class: "btn btn-ghost btn-icon btn-sm more", tip: "more", "data-k": "more" + p.id, "aria-haspopup": "menu", onclick: (e) => { e.preventDefault(); NS.menu(e.currentTarget, [
      { label: t("open"), icon: "film", onclick: () => (location.href = "/p/" + p.id + "/") }, { label: t("rename"), icon: "text", onclick: () => rename(p) }, { label: t("duplicate"), icon: "copy", onclick: () => dup(p) },
      { label: t("export_bundle"), icon: "download", onclick: () => (location.href = `/api/projects/${p.id}/bundle/`) }, "sep", { label: t("delete"), icon: "trash", danger: true, onclick: () => del(p) }]); } }, NS.icon("more"));
    const star = h("button", { class: "star", tip: "star", "aria-pressed": String(!!p.starred), "data-k": "star" + p.id, onclick: async (e) => { e.preventDefault(); await NS.api(`/api/projects/${p.id}/`, { method: "PUT", body: { starred: !p.starred } }); load(); } }, p.starred ? "★" : "☆");
    return h("div", { class: "pj" }, h("a", { class: "cover", href: "/p/" + p.id + "/", "aria-label": p.title }),
      h("div", { class: "th", style: p.thumb ? { backgroundImage: `url(${p.thumb})` } : {} }, p.thumb ? null : "🎬", p.duration ? h("span", { class: "dur ltr" }, NS.fmtTime(p.duration)) : null), star,
      h("div", { class: "bd" }, h("div", { class: "grow" }, h("b", {}, p.title || t("untitled")), h("small", {}, t("scenes_n", { n: NS.digits(p.scenes, NS.i18n.lang) }) + " · " + NS.ago(p.updated))), more));
  }
  function draw() {
    const q = NS.$("#q").value.trim().toLowerCase(), s = NS.$("#sort").value; let list = projects.filter((p) => !q || (p.title || "").toLowerCase().includes(q));
    list.sort((a, b) => (b.starred - a.starred) || (s === "title" ? (a.title || "").localeCompare(b.title || "") : s === "dur" ? b.duration - a.duration : new Date(b.updated) - new Date(a.updated)));
    NS.$("#pcount").textContent = NS.digits(projects.length, NS.i18n.lang);
    const held = grid().contains(document.activeElement) && document.activeElement.dataset.k;
    grid().replaceChildren(...(list.length ? list.map(card) : [h("div", { class: "empty", style: { gridColumn: "1/-1" } }, h("div", { style: { fontSize: "46px" } }, "🎬"), h("p", {}, projects.length ? t("no_match") : t("no_projects")), projects.length ? null : h("button", { class: "btn btn-primary", onclick: () => NS.newProject() }, t("new_project")))]));
    if (held) { const el = grid().querySelector(`[data-k="${held}"]`); if (el) el.focus(); }
  }
  async function load() { try { projects = (await NS.api("/api/projects/")).projects; } catch (e) { NS.toast(NS.err(e), "err"); } draw(); }
  async function rename(p) { const v = await NS.prompt(t("rename"), p.title); if (v !== null) { await NS.api(`/api/projects/${p.id}/`, { method: "PUT", body: { title: v } }); load(); } }
  async function dup(p) { await NS.api(`/api/projects/${p.id}/`, { method: "POST" }); NS.toast(t("duplicated"), "ok"); load(); }
  async function del(p) { if (await NS.confirm(t("delete_confirm", { name: p.title || t("untitled") }), { danger: true, ok: t("delete") })) { await NS.api(`/api/projects/${p.id}/`, { method: "DELETE" }); load(); } }
  // ---- full backup / restore ----
  let bkState = null; // {key, kind, vars}; kept so the message can be redrawn after a language change
  function bkStatus(key, kind = "", vars) { bkState = key ? { key, kind, vars } : null; bkDraw(); }
  function bkDraw() {
    const el = NS.$("#bk-status"); el.className = "bk-status small " + ((bkState && bkState.kind) || "");
    if (!bkState) { el.textContent = ""; return; }
    const vars = {}; for (const k in bkState.vars || {}) vars[k] = NS.digits(bkState.vars[k], NS.i18n.lang);
    el.textContent = t(bkState.key, vars);
  }
  function bkBusy(on) {
    NS.$("#bk-restore").disabled = on; NS.$("#bk-download").classList.toggle("off", on);
    NS.$("#bk-download").setAttribute("aria-disabled", String(on)); NS.$(".backup").setAttribute("aria-busy", String(on));
  }
  function bkError(e) {
    if (e.status === 413 || e.code === "too large") return "err_large";
    if (e.code === "not a backup") return "bk_bad_file";
    return NS.err(e) === t("err_network") ? "err_network" : "bk_failed";
  }
  const bkConfirm = (name) => new Promise((res) => NS.dialog({ title: t("bk_restore"), width: 460, class: "touch",
    body: h("div", {}, h("p", { class: "ltr", style: { margin: "0 0 10px", overflowWrap: "anywhere" } }, name), h("p", { style: { margin: 0, lineHeight: 1.8 } }, t("bk_warn"))),
    onclose: (v) => res(!!v), buttons: [{ label: t("cancel"), value: 0 }, { label: t("bk_go"), kind: "primary", value: 1 }] }));
  async function restore(e) {
    const input = e.target, file = input.files[0]; if (!file) return;
    input.value = ""; // allows choosing the same file again
    if (!(await bkConfirm(file.name))) return;
    const fd = new FormData(); fd.append("file", file);
    bkBusy(true); bkStatus("bk_restoring");
    try {
      const r = await NS.api("/api/backup/restore/", { form: fd });
      bkStatus("bk_done", "ok", { projects: r.projects, assets: r.assets }); await load();
    } catch (er) { bkStatus(bkError(er), "err"); }
    bkBusy(false);
  }
  function initBackup() {
    NS.$("#bk-restore").onclick = () => NS.$("#bk-file").click();
    NS.$("#bk-file").onchange = restore;
    // A plain link streams to disk; fetching it as a blob would hold the whole backup in memory.
    NS.$("#bk-download").onclick = (e) => { if (e.currentTarget.classList.contains("off")) return e.preventDefault(); bkStatus("bk_preparing"); };
    NS.i18n.onChange(bkDraw);
  }

  // Counted from the engine registry, so the number stays right when scene types are added.
  function typeCount() { NS.$("#f-types").textContent = t("f1_t", { n: NS.digits(Object.keys(NS.SCENES).length, NS.i18n.lang) }); }

  NS.boot(() => {
    initBackup();
    NS.$("#switchers").append(...NS.switchers());
    NS.$("#btn-new").onclick = () => NS.newProject(); NS.$("#btn-text").onclick = () => NS.newProject({ tab: "text" }); NS.$("#btn-ai").onclick = () => NS.newProject({ tab: "ai" });
    NS.$("#btn-import").onclick = () => NS.$("#imp-file").click();
    NS.$("#q").oninput = draw; NS.$("#sort").onchange = draw;
    NS.$("#imp-file").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const fd = new FormData(); fd.append("file", f); try { const r = await NS.api("/api/projects/import/", { form: fd }); location.href = "/p/" + r.id + "/"; } catch (er) { NS.toast(NS.err(er), "err"); } e.target.value = ""; };
    NS.i18n.onChange(() => { typeCount(); tplCards(); draw(); NS.$("#foot").textContent = t("footer"); }); typeCount(); tplCards(); NS.$("#foot").textContent = t("footer");
    NS.fontsReady && NS.fontsReady(["vazir"]); load();
  });
})();
