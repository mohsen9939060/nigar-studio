/* ===========================================================================
   Nigar Studio — outline → video. Paste notes or Markdown and get a complete storyboard.
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, O = (NS.outline = {});
  const NUM = /^(.*?[\d۰-۹٠-٩].*?)\s*\|\s*(.+)$/, YEAR = /^((?:1|2)\d{3}|[۰-۹٠-٩]{3,4}|\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})\s*[:—–|-]\s*(.+)$/, DIG = { "۰": 0, "۱": 1, "۲": 2, "۳": 3, "۴": 4, "۵": 5, "۶": 6, "۷": 7, "۸": 8, "۹": 9, "٠": 0, "١": 1, "٢": 2, "٣": 3, "٤": 4, "٥": 5, "٦": 6, "٧": 7, "٨": 8, "٩": 9 };
  const latin = (s) => String(s).replace(/[۰-۹٠-٩]/g, (d) => DIG[d]).replace(/[٬,](?=\d{3})/g, "").replace(/٫/g, ".");
  const bulletRe = /^\s*(?:[-*•+]|\d+[.)]|[۰-۹٠-٩]+[.)])\s+(.*)$/, numRe = /^\s*(?:\d+[.)]|[۰-۹٠-٩]+[.)])\s+/;
  const splitRow = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

  /** direction marks: "@name value". Before the first heading they set the whole video; under a heading, that scene. */
  const DIR = /^@(theme|music|transition|camera|enter|style)\s+(\S+)$/i, STYLES = { bullets: ["style", ["dots", "numbers", "check", "cards"]], text: ["mode", ["plain", "statement", "callout"]] };
  // the home page does not load audio.js, so the moods are listed here too (tools/test/direction.js keeps them equal)
  O.MOODS = ["none", "calm", "inspire", "tech", "epic", "warm", "oriental", "lofi", "promo", "neon", "cinema", "sunny"];
  const pick = (list, v) => list.find((k) => k.toLowerCase() === String(v).toLowerCase());
  const VALID = { theme: (v) => pick(Object.keys(NS.THEMES), v), music: (v) => pick(O.MOODS, v), transition: (v) => pick(Object.keys(NS.TRANSITIONS), v), camera: (v) => pick(Object.keys(NS.CAMS), v), enter: (v) => pick(NS.ENTER, v) };
  /** the whole-video settings written in a text; theme and music count anywhere, the rest only before the first heading */
  O.settings = (src) => {
    const out = {}; let fence = false, head = false;
    for (const raw of String(src || "").split("\n")) {
      const line = raw.trim();
      if (/^```/.test(line)) { fence = !fence; head = true; continue; }
      if (fence || !line) continue;
      const m = DIR.exec(line); if (!m) { head = true; continue; }
      const k = m[1].toLowerCase(); if (k === "style" || (head && k !== "theme" && k !== "music")) continue;
      const v = VALID[k](m[2]); if (v) out[k] = v;
    }
    return out;
  };
  /** puts the settings of a text on a project; keepTheme: the user chose a theme by hand, which wins */
  O.apply = (P, src, o = {}) => {
    const s = O.settings(src);
    if (s.theme && !o.keepTheme && P.theme.id !== s.theme) P.theme = { id: s.theme, over: {} };
    if (s.music) Object.assign(P.audio.music, s.music === "none" ? { src: "none" } : { src: "builtin", mood: s.music });
    if (s.camera) P.cam = s.camera;
    if (s.enter) P.enter = s.enter;
    if (s.transition) P.defaultTx = Object.assign({}, P.defaultTx, { type: s.transition });
    return P;
  };
  function direct(dir, scenes) {
    scenes.forEach((s, i) => {
      const tx = dir.transition && VALID.transition(dir.transition), cam = dir.camera && VALID.camera(dir.camera), enter = dir.enter && VALID.enter(dir.enter), st = STYLES[s.type], style = dir.style && st && pick(st[1], dir.style);
      if (tx && i === 0) s.tx = { type: tx, dur: 0.7 };
      if (cam) s.anim.cam = cam;
      if (enter) s.anim.style = enter;
      if (style) s.data[st[0]] = style;
    });
    return scenes;
  }
  /** the direction lines of one scene, for stringify */
  const marks = (s) => {
    const d = s.data || {}, a = s.anim || {}, out = [];
    if (s.tx && s.tx.type) out.push(`@transition ${s.tx.type}`);
    if (a.cam) out.push(`@camera ${a.cam}`);
    if (a.style) out.push(`@enter ${a.style}`);
    if (s.type === "bullets" && d.style && d.style !== "dots") out.push(`@style ${d.style}`);
    if (s.type === "text" && d.mode && d.mode !== (String(d.body || "").length < 90 ? "statement" : "plain")) out.push(`@style ${d.mode}`);
    return out;
  };
  const header = (P) => {
    const out = [], mu = (P.audio && P.audio.music) || {}, id = P.theme && P.theme.id;
    if (id && id !== "porcelain" && NS.THEMES[id]) out.push(`@theme ${id}`);
    if (mu.src === "builtin" && mu.mood && mu.mood !== "none") out.push(`@music ${mu.mood}`);
    if (P.cam && P.cam !== "slow") out.push(`@camera ${P.cam}`);
    if (P.enter && P.enter !== "rise") out.push(`@enter ${P.enter}`);
    if (P.defaultTx && P.defaultTx.type !== "fade") out.push(`@transition ${P.defaultTx.type}`);
    return out.length ? out.join("\n") + "\n\n" : "";
  };

  const PICTURE = "🖼 ";

  /** parse text → array of normalised scenes */
  O.parse = (src) => {
    const lines = String(src || "").replace(/\r/g, "").split("\n"), out = []; let cur = null, firstH1 = true, code = null, tableBuf = [], chartType = null;
    const flushTable = () => { if (!tableBuf.length) return; const rows = tableBuf.filter((r) => !/^[\s|:-]+$/.test(r.join(""))); tableBuf = []; if (!rows.length) return; cur = cur || start(); cur.tables.push({ rows, chart: chartType }); chartType = null; };
    const start = (type, title) => { const sc = { kind: type || "auto", dir: {}, title: title || "", sub: "", paras: [], lists: [], quotes: [], tables: [], codes: [], formulas: [], narr: [], note: [], terms: [], quiz: null, img: false, blank: false }; out.push(sc); return sc; };
    for (let raw of lines) {
      if (code) { if (/^\s*```/.test(raw)) { cur.codes.push(code); code = null; } else code.code.push(raw); continue; }
      const line = raw.trim();
      if (/^```/.test(line)) { cur = cur || start(); code = { lang: line.slice(3).trim().toLowerCase() || "js", code: [] }; continue; }
      if (/^\|/.test(line)) { tableBuf.push(splitRow(line)); continue; } else flushTable();
      if (!line) { if (cur && cur.lists.length && cur.lists[cur.lists.length - 1].open) cur.lists[cur.lists.length - 1].open = false; continue; }
      let m;
      if ((m = DIR.exec(line))) { if (cur) cur.dir[m[1].toLowerCase()] = m[2]; continue; }
      if ((m = line.match(/^#\s+(.*)/))) { cur = start(firstH1 ? "title" : "section", m[1]); firstH1 = false; continue; }
      if ((m = line.match(/^#{2,3}(?:\s+(.*))?$/))) { cur = start("auto", m[1] || ""); continue; }
      if (!cur) cur = start("title", "");
      if ((m = line.match(/^\/\/\s?(.*)/))) { cur.narr.push(m[1]); continue; }
      if ((m = line.match(/^%%\s?(.*)/))) { cur.note.push(m[1]); continue; }
      if ((m = line.match(/^@chart\s*(column|bar|line|area|pie|donut)?/i))) { chartType = (m[1] || "column").toLowerCase(); continue; }
      if ((m = line.match(/^\[\[\s*image\s*(?::\s*(.*?))?\s*\]\]/i))) { cur.img = true; if (m[1]) cur.note.push(PICTURE + m[1]); continue; }
      if (/^!\[.*\]\(.*\)/.test(line)) { cur.img = true; continue; }
      if ((m = line.match(/^\$\$\s*(.*)/))) { cur.formulas.push(m[1]); continue; }
      if ((m = line.match(/^\?\?\s*(.*)/))) { cur.quiz = { q: m[1], opts: [], ans: 0 }; continue; }
      if (/^-{3,}\s*$/.test(line)) { cur.lists.push({ items: [], open: true, split: true }); continue; }
      if ((m = line.match(/^>\s?(.*)/))) { cur.quotes.push(m[1]); continue; }
      if ((m = line.match(bulletRe))) {
        let t = m[1].trim();
        if (cur.quiz) { const ok = /^\*\s*/.test(t); t = t.replace(/^\*\s*/, ""); if (ok) cur.quiz.ans = cur.quiz.opts.length; cur.quiz.opts.push(t); continue; }
        let L = cur.lists[cur.lists.length - 1]; if (!L || (!L.open && !L.split)) { L = { items: [], open: true, numbered: numRe.test(line) }; cur.lists.push(L); } else L.numbered = L.numbered || (L.items.length === 0 && numRe.test(line)); L.items.push(t); continue;
      }
      if ((m = line.match(/^(.{1,60}?)\s+::\s+(.+)$/))) { cur.terms.push({ term: m[1], def: m[2] }); continue; }
      if ((m = line.match(/^([^:\n]{1,24}):\s+(.+)$/)) && !/^(https?|ftp):/i.test(line)) (cur.chat = cur.chat || []).push({ who: m[1].trim(), text: m[2].trim() });
      cur.paras.push(line);
    }
    flushTable(); if (code) cur.codes.push(code);
    const last = out[out.length - 1]; if (out.length > 2 && last && last.kind === "section" && !last.lists.length && !last.codes.length && !last.tables.length) last.kind = "outro";
    return out.map((sc) => direct(sc.dir, build(sc).filter(Boolean))).flat();
  };

  const FENCE = { mindmap: "mindmap", mind: "mindmap", verse: "verse", poem: "verse", flow: "flow", flowchart: "flow", mermaid: "flow", graph: "flow", terminal: "terminal", console: "terminal", term: "terminal", sequence: "sequence", seq: "sequence", tree: "filetree", files: "filetree", filetree: "filetree", network: "network", net: "network", topology: "network", layers: "layers", stack: "layers", bits: "bits", binary: "bits", hex: "bits", er: "er", erd: "er", database: "er", demo: "demo", cursor: "demo", tutorial: "demo", winscreen: "winscreen", windows: "winscreen", winanatomy: "winanatomy", winparts: "winanatomy", winkeys: "winkeys", winpath: "winpath", windialog: "windialog", devices: "devices", device: "devices", mockup: "devices", features: "features", highlights: "features", download: "download", cta: "download", kinetic: "kinetic", logoreveal: "logoreveal", logo: "logoreveal", pricing: "pricing", plans: "pricing", reviews: "reviews", testimonials: "reviews", platforms: "platforms", hub: "platforms", launch: "launch", countdown: "launch", component: "component", part: "component", resistorcode: "resistorcode", colorcode: "resistorcode", circuit: "circuit", schematic: "circuit", ohm: "ohm", ohmslaw: "ohm", scope: "scope", oscilloscope: "scope", gates: "gates", gate: "gates", meter: "meter", multimeter: "meter", pinout: "pinout", breadboard: "breadboard", symbols: "symbols", prefixes: "prefixes" };
  /** Windows scenes: `key: value` lines at the top of the fence are options; the rest is the script ("code" field) */
  const WIN = { winscreen: { code: "steps", opts: ["ver", "screen", "page", "mode"] }, winanatomy: { code: "items", opts: ["ver", "screen", "page", "mode"] }, winkeys: { code: "keys", opts: [] }, winpath: { code: null, opts: ["ver", "path", "alt", "badge"] }, windialog: { code: "notes", opts: ["ver", "kind", "title", "message", "detail", "buttons", "mode"] } };
  const winParse = (type, sc, c) => { const spec = WIN[type], d = {}, rest = []; c.code.forEach((l) => { const m = /^\s*([A-Za-z]+)\s*:\s*(.*)$/.exec(l); if (m && spec.opts.includes(m[1].toLowerCase())) d[m[1].toLowerCase()] = m[2].replace(/\\n/g, "\n").trim(); else rest.push(l); }); if (spec.code) d[spec.code] = rest.join("\n").trim(); else if (!d.path) d.path = rest.join(" ").trim(); if (d.badge !== undefined) d.badge = !/^(0|false|no)$/i.test(d.badge); if (sc.title && d.title === undefined) d.title = sc.title; return d; };
  const winExport = (type, d, nar) => { const spec = WIN[type], lines = spec.opts.filter((k) => d[k] !== undefined && d[k] !== "" && !(k === "title" && type === "windialog")).map((k) => `${k}: ${String(d[k]).replace(/\n/g, "\\n")}`); if (spec.code) lines.push(String(d[spec.code] || "")); return `## ${d.title || ""}\n\`\`\`${type}\n${lines.join("\n")}\n\`\`\`${nar}`; };

  /** promo-kit scenes: `key: value` option lines at the top of the fence, then one item per line */
  const PROMO_PLATS = ["android", "windows", "linux", "mac", "web"], BOOLS = ["float", "tilt", "flash", "burst"], NUMS = { kinetic: ["per"], reviews: ["rating"], launch: ["count"] };
  const PR = { devices: { opts: ["device", "platform", "caption", "float", "tilt"] }, features: { opts: [] }, download: { opts: ["app", "sub", "ver", "url", "platforms"] }, kinetic: { opts: ["style", "per", "flash"] }, logoreveal: { opts: ["name", "tagline", "burst"] }, pricing: { opts: ["cur"] }, reviews: { opts: ["rating", "count"] }, platforms: { opts: ["app", "platforms"] }, launch: { opts: ["count", "reveal", "sub", "url"] } };
  const sp = (l) => l.split("|").map((x) => x.trim());
  const promoParse = (type, sc, c) => {
    const spec = PR[type], d = {}, rest = []; c.code.forEach((l) => { const m = /^\s*([A-Za-z]+)\s*:\s*(.*)$/.exec(l); if (m && spec.opts.includes(m[1].toLowerCase())) d[m[1].toLowerCase()] = m[2].trim(); else if (l.trim()) rest.push(l.trim()); });
    BOOLS.forEach((k) => { if (d[k] !== undefined) d[k] = !/^(0|false|no)$/i.test(d[k]); }); (NUMS[type] || []).forEach((k) => { if (d[k] !== undefined) d[k] = +d[k] || 0; });
    if (d.platforms !== undefined) { const on = d.platforms.toLowerCase().split(/[\s,;]+/); PROMO_PLATS.forEach((k) => (d[k] = on.includes(k))); delete d.platforms; }
    if (type === "features") d.items = rest.map((l) => { const [i, t, s] = sp(l); return t === undefined ? { i: "✨", t: i, s: "" } : { i: i || "✨", t: t || "", s: s || "" }; });
    if (type === "kinetic") d.lines = rest;
    if (type === "pricing") d.plans = rest.map((l) => { const [n, p, per, f, hot] = sp(l); return { n: n || "", p: p || "", per: per || "", f: String(f || "").split(/\s*;\s*/).filter(Boolean).join("\n"), hot: /^(\*|1|true|yes|hot)$/i.test(hot || "") }; });
    if (type === "reviews") d.items = rest.map((l) => { const [q, who, role] = sp(l); return { q: q || "", who: who || "", role: role || "" }; });
    if (sc.title) { if (type === "logoreveal") d.name = d.name || sc.title; else if (type === "download") d.app = d.app || sc.title; else if (type !== "kinetic") d.title = sc.title; }
    return d;
  };
  const promoExport = (type, d, nar) => {
    const spec = PR[type], lines = spec.opts.filter((k) => k !== "platforms" && d[k] !== undefined && d[k] !== "" && d[k] !== null && !(type === "logoreveal" && k === "name")).map((k) => `${k}: ${String(d[k]).replace(/\n/g, " ")}`);
    if (spec.opts.includes("platforms")) lines.push("platforms: " + PROMO_PLATS.filter((k) => d[k]).join(", "));
    if (type === "features") (d.items || []).forEach((o) => lines.push([o.i || "", o.t || "", o.s || ""].join(" | ")));
    if (type === "kinetic") (d.lines || []).forEach((s) => lines.push(String(s)));
    if (type === "pricing") (d.plans || []).forEach((o) => lines.push([o.n || "", o.p || "", o.per || "", String(o.f || "").split("\n").filter(Boolean).join("; "), o.hot ? "*" : ""].join(" | ").replace(/( \| )+$/, "")));
    if (type === "reviews") (d.items || []).forEach((o) => lines.push([o.q || "", o.who || "", o.role || ""].join(" | ").replace(/( \| )+$/, "")));
    const head = type === "logoreveal" ? d.name : type === "download" ? d.app : type === "kinetic" ? "" : d.title;
    return `## ${head || ""}\n\`\`\`${type}\n${lines.join("\n")}\n\`\`\`${nar}`;
  };

  /** electronics scenes: `key: value` options, then `- notes` (bullets), `label | value` (specs of a component) and — for circuits — the circuit text itself */
  const ER = { component: { opts: ["part", "sym", "ohms", "chip", "color", "what", "formula"], bullets: "points", specs: true }, resistorcode: { opts: ["ohms", "tol", "five", "chart"] }, circuit: { opts: ["mode", "std"], bullets: "points", code: true }, ohm: { opts: ["solve", "v", "i", "r"], bullets: "points" }, scope: { opts: ["wave", "freq", "amp", "duty", "what", "formula"], bullets: "points" }, gates: { opts: ["gate", "what", "table"], bullets: "points" }, meter: { opts: ["mode", "reading", "object", "range", "what"], bullets: "points" }, pinout: { opts: ["chip", "focus", "what"], bullets: "points" }, breadboard: { opts: ["mode", "what"], bullets: "points" }, symbols: { opts: ["set", "kinds", "parts"] }, prefixes: { opts: ["value", "unit", "focus", "what"], bullets: "points" } };
  const EBOOL = ["five", "chart", "table", "parts"], BUL = /^\s*[-•]\s+(.*)$/;
  const elecParse = (type, sc, c) => {
    const spec = ER[type], d = {}, rest = []; c.code.forEach((l) => { const m = /^\s*([A-Za-z0-9]+)\s*:\s*(.*)$/.exec(l); if (m && spec.opts.includes(m[1].toLowerCase()) && !(spec.code && /^(wire|flow|dot|gnd|vcc|text)$/i.test(m[1]))) d[m[1].toLowerCase()] = m[2].trim(); else if (l.trim()) rest.push(l); });
    EBOOL.forEach((k) => { if (d[k] !== undefined) d[k] = !/^(0|false|no)$/i.test(d[k]); }); if (d.duty !== undefined) d.duty = +d.duty || 50;
    const pts = [], specs = [], other = []; rest.forEach((l) => { const b = BUL.exec(l); if (b) pts.push(b[1].trim()); else if (spec.specs && l.includes("|")) { const [k, v] = sp(l); specs.push({ k: k || "", v: v || "" }); } else other.push(l.trim()); });
    if (spec.bullets) d.points = pts; if (spec.specs) d.specs = specs; if (spec.code) d.code = other.join("\n");
    if (sc.title) d.title = sc.title; return d;
  };
  const elecExport = (type, d, nar) => {
    const spec = ER[type], lines = spec.opts.filter((k) => d[k] !== undefined && (d[k] !== "" || type === "ohm") && d[k] !== null && !(EBOOL.includes(k) && ((k === "five" && !d[k]) || (k !== "five" && d[k] !== false)))).map((k) => `${k}: ${String(d[k]).replace(/\n/g, " ")}`);
    (spec.specs ? d.specs || [] : []).forEach((o) => { if (o && (o.k || o.v)) lines.push(`${o.k || ""} | ${o.v || ""}`); });
    if (spec.code) String(d.code || "").split("\n").forEach((l) => lines.push(l));
    if (spec.bullets) (d.points || []).filter((s) => s && String(s).trim()).forEach((s) => lines.push("- " + String(s).replace(/\n/g, " ")));
    return `## ${d.title || ""}\n\`\`\`${type}\n${lines.join("\n")}\n\`\`\`${nar}`;
  };
  O.FENCE = FENCE;
  function fenced(sc, mk) {
    const c = sc.codes[0], type = FENCE[c.lang]; if (!type) return null; const code = c.code.join("\n");
    if (type === "bits") { const d = { mode: "bits" }; c.code.forEach((l) => { const m = /^\s*(\w+)\s*[:=]\s*(.+?)\s*$/.exec(l); if (!m) return; const key = m[1].toLowerCase(), v = m[2]; if (["value", "width", "base"].includes(key)) d[key] = +v; else if (["signed", "dotted"].includes(key)) d[key] = /^(1|true|yes)$/i.test(v); else if (key === "mode" || key === "text") d[key] = v; }); if (c.lang === "hex" && !d.mode) d.mode = "bits"; return mk("bits", Object.assign(d, sc.title ? { title: sc.title } : {})); }
    if (type === "layers") return mk("layers", { title: sc.title, items: c.code.filter((l) => l.trim()).map((l) => { const [n, d, e] = l.split("|").map((x) => x.trim()); return { n: n || "", d: d || "", e: e || "" }; }) });
    if (type === "mindmap") {      // the heading is the centre; "- branch", and indented lines are its sub-branches
      const branches = [];
      c.code.filter((l) => l.trim()).forEach((l) => { const t = l.trim().replace(/^[-*•]\s+/, ""), last = branches[branches.length - 1]; if (/^\s/.test(l) && last) last.kids.push(t); else branches.push({ t, kids: [] }); });
      return mk(type, { center: sc.title, branches });
    }
    if (type === "verse") {      // "poet: name", then one line of the poem per line, optionally "line | translation"
      let poet = ""; const lines = [];
      c.code.filter((l) => l.trim()).forEach((l) => { const m = /^\s*poet\s*:\s*(.*)$/i.exec(l); if (m && !lines.length) poet = m[1].trim(); else { const [t, ...tr] = l.split("|"); lines.push({ t: t.trim(), tr: tr.join("|").trim() }); } });
      return mk(type, { title: sc.title, poet, lines });
    }
    if (WIN[type]) return mk(type, winParse(type, sc, c));
    if (PR[type]) return mk(type, promoParse(type, sc, c));
    if (ER[type]) return mk(type, elecParse(type, sc, c));
    return mk(type, type === "terminal" ? { title: sc.title || "bash", code } : type === "demo" ? { title: sc.title, steps: code } : { title: sc.title, code });
  }
  function build(sc) {
    const mk = (type, data, extra = {}) => { const s = NS.normScene(Object.assign({ type, data, narr: sc.narr.join(" "), note: sc.note.join("\n") }, extra)); if (s && s.narr.trim()) s.dur = NS.narrDur(s); return s; }, res = [];
    const lists = sc.lists.filter((l) => l.items.length), first = lists[0];
    if (sc.kind === "title") return [mk("title", { title: sc.title, sub: sc.paras.join(" "), meta: sc.lists[0] ? sc.lists[0].items.join(" · ") : "" })];
    if (sc.kind === "outro") { const handle = sc.paras.find((p) => /^@\S+/.test(p)) || ""; return [mk("outro", { title: sc.title, sub: sc.paras.filter((p) => p !== handle).join(" "), lines: [], handle })]; }
    if (sc.kind === "section") return [mk("section", { title: sc.title, sub: sc.paras.join(" ") })];
    let used = false;
    if (sc.quiz && sc.quiz.opts.length >= 2) { res.push(mk("quiz", { q: sc.quiz.q || sc.title, opts: sc.quiz.opts, ans: sc.quiz.ans, time: 5, expl: sc.paras.join(" ") })); used = true; }
    if (!used && sc.formulas.length) { res.push(mk("formula", { title: sc.title, lines: sc.formulas.map((t) => ({ t, note: "" })) })); used = true; }
    if (!used && sc.codes.length && FENCE[sc.codes[0].lang]) { res.push(fenced(sc, mk)); used = true; }
    if (!used && sc.codes.length) { const c = sc.codes[0]; res.push(mk("code", { title: sc.title || "code", lang: c.lang, code: c.code.join("\n"), note: sc.paras.join(" ") })); used = true; }
    if (!used && sc.tables.length) {
      const t = sc.tables[0], head = t.rows[0], body = t.rows.slice(1), numeric = body.length && body.every((r) => r.slice(1).every((c) => /^[\d.,٬٫۰-۹٠-٩\s%$€]+$/.test(c)));
      if (t.chart && numeric) res.push(mk("chart", { title: sc.title, type: t.chart, labels: body.map((r) => r[0]), series: head.slice(1).map((n, i) => ({ name: n, values: body.map((r) => +latin(r[i + 1].replace(/[^\d.\-]/g, "")) || 0) })) }));
      else res.push(mk("table", { title: sc.title, head, rows: body })); used = true;
    }
    if (!used && sc.terms.length) { sc.terms.forEach((t) => res.push(mk("term", { term: t.term, def: t.def, example: sc.paras[0] || "" }))); used = true; }
    if (!used && sc.chat && sc.chat.length >= 2 && new Set(sc.chat.map((x) => x.who)).size <= 2) {
      const names = [...new Set(sc.chat.map((x) => x.who))];
      res.push(mk("chat", { title: sc.title, items: sc.chat.map((x) => ({ side: x.who === names[0] ? "a" : "b", text: x.text })) }));
      used = true;
    }
    if (!used && sc.quotes.length) { const q = sc.quotes.join(" "), m = q.match(/^(.*?)\s+[—–-]{1,2}\s+(.{2,50})$/); res.push(mk("quote", { text: m ? m[1] : q, who: m ? m[2] : sc.title, role: "" })); used = true; }
    if (!used && first) {
      const items = first.items;
      if (lists.length >= 2 && (sc.lists.some((l) => l.split) || /\bvs\b|\bversus\b|\bبرابر\b|\bبەرانبەر\b|\bو\b.*\bمقایسه\b/i.test(sc.title))) { const parts = sc.title.split(/\s+(?:vs\.?|versus|در برابر|بەرانبەر)\s+/i); res.push(mk("compare", { title: sc.title, a: { h: parts[0] || "A", items: lists[0].items }, b: { h: parts[1] || "B", items: lists[1].items }, vs: "VS" })); used = true; }
      else if (items.length >= 2 && items.every((i) => YEAR.test(i))) { res.push(mk("timeline", { title: sc.title, events: items.map((i) => { const m = i.match(YEAR), [h, d] = splitHD(m[2]); return { when: m[1], h, d }; }) })); used = true; }
      else if (items.length <= 4 && items.every((i) => NUM.test(i))) { res.push(mk("stats", { title: sc.title, style: "big", items: items.map((i) => { const m = i.match(NUM), raw = m[1].trim(), v = parseFloat(latin(raw).replace(/[^\d.\-]/g, "")); return { v: isFinite(v) ? v : 0, pre: (raw.match(/^[^\d۰-۹٠-٩.\-]+/) || [""])[0], suf: (raw.match(/[^\d۰-۹٠-٩.]+$/) || [""])[0].replace(/^\s+/, " "), l: m[2], i: "" }; }) })); used = true; }
      else if (first.numbered && items.length >= 3 && items.length <= 6) { res.push(mk("steps", { title: sc.title, steps: items.map((i) => { const [h, d] = splitHD(i); return { h, d }; }) })); used = true; }
      else if (items.length >= 3 && items.length <= 6 && items.every((i) => /^.{2,40}?\s+[—–]\s+.{6,}$/.test(i))) { res.push(mk("cards", { title: sc.title, items: items.map((i) => { const [h, d] = splitHD(i); return { i: "✨", h, d }; }) })); used = true; }
      else { if (sc.paras.length) res.push(mk("text", { head: sc.title, body: sc.paras.join(" "), mode: "plain" }, { narr: "" })); res.push(mk("bullets", { title: sc.paras.length ? "" : sc.title, style: "dots", items: items.map((t) => { const [h, d] = splitHD(t); return { t: h, s: d }; }) })); used = true; }
    }
    if (!used && sc.img) { res.push(mk("image", { asset: null, fit: "cover", title: sc.title, caption: sc.paras.join(" ") })); used = true; }
    if (!used && (sc.paras.length || sc.title)) { const body = sc.paras.join(" "); res.push(mk("text", { head: body ? sc.title : "", body: body || sc.title, mode: !body || body.length < 90 ? "statement" : "plain" })); }
    return res;
  }
  function splitHD(s) { const m = s.match(/^(.{2,60}?)\s+(?:—|–|::|:)\s+(.+)$/); return m ? [m[1], m[2]] : [s, ""]; }

  /** reverse: current scenes → outline text (so people can edit the whole video as text) */
  O.stringify = (P) => header(P) + (P.scenes || []).map((s) => {
    const text = body(s), add = marks(s); if (!add.length) return text;
    const cut = text.indexOf("\n"); return cut < 0 ? `${text}\n${add.join("\n")}` : `${text.slice(0, cut)}\n${add.join("\n")}${text.slice(cut)}`;
  }).join("\n\n");
  const body = (s) => {
    const d = s.data || {}, nar = s.narr ? `\n// ${s.narr.replace(/\n/g, " ")}` : "", L = [];
    switch (s.type) {
      case "title": return `# ${d.title}\n${d.sub || ""}${nar}`;
      case "section": return `# ${d.title}\n${d.sub || ""}${nar}`;
      case "bullets": return `## ${d.title}\n${(d.items || []).map((x) => `- ${x.t}${x.s ? " — " + x.s : ""}`).join("\n")}${nar}`;
      case "steps": return `## ${d.title}\n${(d.steps || []).map((x, n) => `${n + 1}. ${x.h}${x.d ? " — " + x.d : ""}`).join("\n")}${nar}`;
      case "timeline": return `## ${d.title}\n${(d.events || []).map((x) => `- ${x.when}: ${x.h}${x.d ? " — " + x.d : ""}`).join("\n")}${nar}`;
      case "text": return `## ${d.head}\n${d.body}${nar}`;
      case "quote": return `## ${d.who}\n> ${d.text} — ${d.who}${nar}`;
      case "term": return `## ${d.term}\n${d.term} :: ${d.def}${nar}`;
      case "quiz": return `## \n?? ${d.q}\n${(d.opts || []).map((o, n) => `- ${n === d.ans ? "*" : ""}${o}`).join("\n")}${nar}`;
      case "formula": return `## ${d.title}\n${(d.lines || []).map((x) => `$$ ${x.t}`).join("\n")}${nar}`;
      case "flow": return `## ${d.title}\n\`\`\`flow\n${d.code}\n\`\`\`${nar}`;
      case "network": return `## ${d.title}\n\`\`\`network\n${d.code}\n\`\`\`${nar}`;
      case "sequence": return `## ${d.title}\n\`\`\`sequence\n${d.code}\n\`\`\`${nar}`;
      case "terminal": return `## ${d.title}\n\`\`\`terminal\n${d.code}\n\`\`\`${nar}`;
      case "filetree": return `## ${d.title}\n\`\`\`tree\n${d.code}\n\`\`\`${nar}`;
      case "winscreen": case "winanatomy": case "winkeys": case "winpath": case "windialog": return winExport(s.type, d, nar);
      case "devices": case "features": case "download": case "kinetic": case "logoreveal": case "pricing": case "reviews": case "platforms": case "launch": return promoExport(s.type, d, nar);
      case "component": case "resistorcode": case "circuit": case "ohm": case "scope": case "gates": case "meter": case "pinout": case "breadboard": case "symbols": case "prefixes": return elecExport(s.type, d, nar);
      case "demo": return `## ${d.title || ""}\n\`\`\`demo\n${d.steps || ""}\n\`\`\`${nar}`;
      case "er": return `## ${d.title}\n\`\`\`er\n${d.code}\n\`\`\`${nar}`;
      case "bits": return `## ${d.title}\n\`\`\`bits\nmode: ${d.mode}\nvalue: ${d.value}\nwidth: ${d.width}\nbase: ${d.base}\ntext: ${d.text}\nsigned: ${d.signed}\ndotted: ${d.dotted}\n\`\`\`${nar}`;
      case "mindmap": return `## ${d.center}\n\`\`\`mindmap\n${(d.branches || []).map((x) => [`- ${x.t}`, ...(x.kids || []).filter(Boolean).map((k) => `  - ${k}`)].join("\n")).join("\n")}\n\`\`\`${nar}`;
      case "verse": return `## ${d.title}\n\`\`\`verse\n${[d.poet ? `poet: ${d.poet}` : "", ...(d.lines || []).map((x) => (x.tr ? `${x.t} | ${x.tr}` : x.t))].filter(Boolean).join("\n")}\n\`\`\`${nar}`;
      case "image": { const wanted = String(s.note || "").split("\n").find((l) => l.startsWith(PICTURE)); return `## ${d.title || ""}\n[[image${wanted ? ": " + wanted.slice(PICTURE.length) : ""}]]${d.caption ? "\n" + d.caption : ""}${nar}`; }
      case "layers": return `## ${d.title}\n\`\`\`layers\n${(d.items || []).map((x) => [x.n, x.d, x.e].join(" | ")).join("\n")}\n\`\`\`${nar}`;
      case "code": return `## ${d.title}\n\`\`\`${d.lang}\n${d.code}\n\`\`\`${nar}`;
      case "compare": return `## ${d.title}\n${(d.a.items || []).map((x) => `- ${x}`).join("\n")}\n---\n${(d.b.items || []).map((x) => `- ${x}`).join("\n")}${nar}`;
      case "stats": return `## ${d.title}\n${(d.items || []).map((x) => `- ${x.pre || ""}${x.v}${x.suf || ""} | ${x.l}`).join("\n")}${nar}`;
      case "table": return `## ${d.title}\n| ${(d.head || []).join(" | ")} |\n| ${(d.head || []).map(() => "---").join(" | ")} |\n${(d.rows || []).map((r) => `| ${r.join(" | ")} |`).join("\n")}${nar}`;
      case "chart": return `## ${d.title}\n@chart ${d.type}\n| | ${(d.series || []).map((x) => x.name).join(" | ")} |\n| --- | ${(d.series || []).map(() => "---").join(" | ")} |\n${(d.labels || []).map((l, n) => `| ${l} | ${(d.series || []).map((x) => x.values[n]).join(" | ")} |`).join("\n")}${nar}`;
      default: return `## ${NS.sceneLabel(s) || s.type}\n${nar.replace(/^\n/, "")}`;
    }
  };
})();
