/* ===========================================================================
   Nigar Studio — IT & programming scenes (6): flowchart · network map · sequence diagram · terminal · file tree · layers
   صحنه‌های آی‌تی و برنامه‌نویسی: فلوچارت · نقشه‌ی شبکه · دیاگرام توالی · ترمینال · درخت پوشه · لایه‌ها
   Each diagram is written as plain text (a tiny DSL) and laid out / animated automatically.
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix, N } = NS, kit = NS.kit, F = NS.F, OPT = NS.OPT, G = NS.graph;
  const IT = (NS.IT = NS.IT || {});
  const pickL = (v, lang) => (v && typeof v === "object" ? v[lang] || v.en || v.fa : v);
  const placeholder = (ctx, S, msg) => { const { E, k } = S; NS.text(ctx, msg, E.W / 2, E.H / 2, 34 * E.u, { color: k.muted, fam: k.F.body, w: 400 }); };
  const HELP = (fa, ku, en) => N(fa, ku, en);
  const snip = (n, v) => ({ n, v });

  // ============================================================================ shared vocabulary for the ready-made diagrams
  const VOC = {
    fa: { start: "شروع", end: "پایان", yes: "بله", no: "خیر", age: "دریافت سن", ageq: "سن >= 18 ؟", adult: "چاپ «بزرگسال»", minor: "چاپ «زیر سن»", init: "i = 1", iq: "i <= 5 ؟", pi: "چاپ i", inc: "i = i + 1", cred: "ورود نام‌کاربری و رمز", valid: "اطلاعات درست است؟", sess: "ساخت نشست (Session)", three: "۳ بار اشتباه؟", lock: "قفل‌کردن حساب", dash: "نمایش داشبورد", user: "کاربر", req: "ارسال درخواست", lb: "توزیع‌کننده‌ی بار", srv: "سرور وب", cache: "در حافظه‌ی نهان هست؟", db: "پایگاه داده", build: "ساخت پاسخ", render: "نمایش صفحه" },
    ku: { start: "دەستپێک", end: "کۆتایی", yes: "بەڵێ", no: "نەخێر", age: "خوێندنەوەی تەمەن", ageq: "تەمەن >= 18 ؟", adult: "چاپکردنی «گەورە»", minor: "چاپکردنی «منداڵ»", init: "i = 1", iq: "i <= 5 ؟", pi: "چاپکردنی i", inc: "i = i + 1", cred: "ناوی بەکارهێنەر و وشەی نهێنی", valid: "زانیارییەکان دروستن؟", sess: "دروستکردنی دانیشتن (Session)", three: "٣ جار هەڵە؟", lock: "داخستنی هەژمار", dash: "پیشاندانی داشبۆرد", user: "بەکارهێنەر", req: "ناردنی داواکاری", lb: "هاوسەنگکەری بار", srv: "سێرڤەری وێب", cache: "لە کاشدا هەیە؟", db: "بنکەدراوە", build: "دروستکردنی وەڵام", render: "پیشاندانی پەڕە" },
    en: { start: "Start", end: "End", yes: "Yes", no: "No", age: "Read the age", ageq: "age >= 18 ?", adult: 'Print "Adult"', minor: 'Print "Minor"', init: "i = 1", iq: "i <= 5 ?", pi: "Print i", inc: "i = i + 1", cred: "Enter username & password", valid: "Credentials valid?", sess: "Create a session", three: "3 failed attempts?", lock: "Lock the account", dash: "Show the dashboard", user: "User", req: "Send request", lb: "Load balancer", srv: "Web server", cache: "In the cache?", db: "Database", build: "Build the response", render: "Render the page" },
  };
  IT.voc = (lang) => VOC[lang] || VOC.en;
  const FLOWS = {
    ifelse: (v) => `direction TD\nstart([${v.start}]) --> in[/${v.age}/]\nin --> chk{${v.ageq}}\nchk -->|${v.yes}| adult[${v.adult}]\nchk -->|${v.no}| minor[${v.minor}]\nadult --> done([${v.end}])\nminor --> done`,
    loop: (v) => `direction TD\nstart([${v.start}]) --> init[${v.init}]\ninit --> cond{${v.iq}}\ncond -->|${v.yes}| body[/${v.pi}/]\nbody --> inc[${v.inc}]\ninc --> cond\ncond -->|${v.no}| done([${v.end}])`,
    login: (v) => `direction TD\nstart([${v.start}]) --> form[/${v.cred}/]\nform --> check{${v.valid}}\ncheck -->|${v.yes}| ok[${v.sess}]\ncheck -->|${v.no}| tries{${v.three}}\ntries -->|${v.no}| form\ntries -->|${v.yes}| lock[${v.lock}]:::bad\nok --> dash[${v.dash}]:::good\ndash --> done([${v.end}])\nlock --> done`,
    request: (v) => `direction LR\nuser((${v.user})) --> req[${v.req}]\nreq --> lb[${v.lb}]\nlb --> srv[${v.srv}]\nsrv --> cache{${v.cache}}\ncache -->|${v.yes}| resp[${v.build}]\ncache -->|${v.no}| db[(${v.db})]\ndb --> resp\nresp --> page[${v.render}]:::good`,
  };
  IT.flow = (name, lang) => FLOWS[name](VOC[lang] || VOC.en);

  // ============================================================================ FLOWCHART
  const FS = 30;
  const flowSizer = (ctx, k, horiz) => (n) => {
    const lay = NS.layout(ctx, n.text, horiz ? 230 : 320, FS, { fam: k.F.body, w: 700, lh: 1.25 }), tw = Math.ceil(lay.w), th = lay.h; n.lay = lay; let w, h;
    switch (n.shape) { case "decision": w = Math.max(160, tw * 1.55 + 44); h = Math.max(104, th * 1.9 + 36); break; case "circle": w = h = Math.max(76, Math.max(tw, th) + 36); break; case "terminal": w = Math.max(150, tw + 70); h = Math.max(62, th + 28); break; case "io": w = Math.max(176, tw + 84); h = Math.max(68, th + 30); break; case "db": w = Math.max(136, tw + 46); h = Math.max(96, th + 54); break; case "hex": w = Math.max(164, tw + 72); h = Math.max(78, th + 34); break; default: w = Math.max(144, tw + 50); h = Math.max(64, th + 30); }
    return { w, h };
  };
  const nodePalette = (k, n) => {
    const cc = G.CLASS_COLORS(k)[n.cls];
    if (cc) return { fill: rgba(cc, k.dark ? 0.22 : 0.14), stroke: cc, ink: k.ink };
    switch (n.shape) {
      case "terminal": return { fill: k.accent, stroke: k.accent, ink: k.accentInk };
      case "decision": return { fill: rgba(k.accent2, k.dark ? 0.22 : 0.16), stroke: k.accent2, ink: k.ink };
      case "io": return { fill: rgba(k.accent, k.dark ? 0.16 : 0.1), stroke: k.accent, ink: k.ink };
      case "db": return { fill: rgba(k.good, 0.14), stroke: k.good, ink: k.ink };
      case "circle": return { fill: k.accent2, stroke: k.accent2, ink: NS.readable("#ffffff", k.accent2, 3) };
      default: return { fill: k.surface, stroke: k.accent, ink: k.ink };
    }
  };
  const flowTimes = (g, n) => { const step = clamp(5 / Math.max(1, n), 0.2, 0.5); return { step, reveal: 0.5 + n * step + 0.8 }; };
  NS.regScene("flow", {
    icon: "⛓", grp: "it", n: N("فلوچارت", "فلۆچارت", "Flowchart"),
    def: () => ({ title: "", dir: "TD", follow: true, mirror: true, code: "start([Start]) --> a[Read input]\na --> b{Valid?}\nb -->|Yes| c[Process it]\nb -->|No| d[Show an error]\nc --> e([End])\nd --> e" }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("code", "code", "نمودار (متن)", "هێڵکاری (دەق)", "Diagram (text)", { rows: 10, help: HELP("هر خط: `a[متن] --> b{شرط؟}` · شکل‌ها: `[ ]` پردازش، `([ ])` شروع/پایان، `{ }` تصمیم، `[/ /]` ورودی/خروجی، `[( )]` پایگاه داده، `(( ))` اتصال · برچسب: `-->|بله|` · رنگ: `:::good` `:::bad` `:::warn`", "هەر دێڕ: `a[دەق] --> b{مەرج؟}` · شێوەکان: `[ ]` کار، `([ ])` دەستپێک/کۆتایی، `{ }` بڕیار، `[/ /]` ئینپوت/ئاوتپوت، `[( )]` بنکەدراوە · لەیبڵ: `-->|بەڵێ|` · ڕەنگ: `:::good` `:::bad`", "One line per link: `a[Text] --> b{Question?}` · shapes: `[ ]` process, `([ ])` start/end, `{ }` decision, `[/ /]` input/output, `[( )]` database, `(( ))` connector · label: `-->|Yes|` · colour: `:::good` `:::bad` `:::warn`"),
        snippets: [snip(N("اگر/آنگاه", "ئەگەر/ئەوا", "If / else"), { fa: IT.flow("ifelse", "fa"), ku: IT.flow("ifelse", "ku"), en: IT.flow("ifelse", "en") }), snip(N("حلقه", "گەڕان", "Loop"), { fa: IT.flow("loop", "fa"), ku: IT.flow("loop", "ku"), en: IT.flow("loop", "en") }), snip(N("ورود کاربر", "چوونەژوورەوە", "Login"), { fa: IT.flow("login", "fa"), ku: IT.flow("login", "ku"), en: IT.flow("login", "en") }), snip(N("چرخه‌ی درخواست وب", "خولی داواکاری وێب", "Web request"), { fa: IT.flow("request", "fa"), ku: IT.flow("request", "ku"), en: IT.flow("request", "en") })] }),
      F("dir", "sel", "جهت", "ئاراستە", "Direction", { opts: OPT([["TD", "بالا به پایین", "سەرەوە بۆ خوارەوە", "Top → down"], ["LR", "چپ به راست", "چەپ بۆ ڕاست", "Left → right"]]) }),
      F("follow", "bool", "انیمیشن مسیر اجرا (نقطه‌ی درخشان)", "ئەنیمەیشنی ڕێڕەوی جێبەجێکردن", "Animate the execution path (glowing dot)"), F("mirror", "bool", "برعکس‌شدن چپ‌به‌راست در زبان‌های راست‌به‌چپ", "پێچەوانەبوونەوە لە زمانە ڕاست‌بۆ‌چەپەکان", "Mirror left→right in right-to-left languages")],
    dur: (d) => { const g = G.parse(d.code), n = g.nodes.length, t = flowTimes(g, n), tr = d.follow ? G.trace(g).edges.length * 0.9 + 0.6 : 0.4; return clamp(t.reveal + tr + 1.2, 4, 60); },
    label: (d) => NS.stripMarkup(d.title || (G.parse(d.code).nodes[0] || {}).text || ""),
    cues: (d) => { const g = G.parse(d.code), t = flowTimes(g, g.nodes.length); return g.nodes.slice(0, 12).map((_, i) => ({ t: 0.5 + i * t.step, k: "pop" })); },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, M = kit.M(E), g = G.parse(d.code); if (!g.nodes.length) return placeholder(ctx, S, "—");
      const dir0 = g.dir || d.dir || "TD", dir = dir0 === "LR" && S.rtl && d.mirror !== false ? "RL" : dir0;
      const C = S.cache("fl" + dir + d.code, () => ({ L: G.layout(g, flowSizer(ctx, k, dir === "LR" || dir === "RL"), { dir }), tr: G.trace(g) })), L = C.L;
      const y0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.7, f = G.fit(L, M, y0, W - M * 2, kit.bottom(E) - y0 + M * 0.2), tm = flowTimes(g, L.nodes.length);
      const nT = []; L.order.forEach((ni, pos) => (nT[ni] = 0.5 + pos * tm.step));
      const trStart = tm.reveal - 0.2, seg = 0.9, tp = d.follow ? Math.max(0, T - trStart) : -1, curSeg = tp >= 0 ? Math.floor(tp / seg) : -1, curNode = curSeg >= 0 ? C.tr.nodes[Math.min(curSeg, C.tr.nodes.length - 1)] : null;
      const visitedEdges = new Set(C.tr.edges.slice(0, Math.max(0, Math.min(curSeg, C.tr.edges.length)))), visitedNodes = new Set(C.tr.nodes.slice(0, Math.max(0, Math.min(curSeg + 1, C.tr.nodes.length))));
      ctx.save(); ctx.translate(f.ox, f.oy); ctx.scale(f.s, f.s);
      // edges first
      L.edges.forEach((e) => {
        const et = Math.max(nT[e.a], nT[e.b]) + 0.1, p = prog(T, et, 0.5, ease.out); if (p <= 0) return; const hot = visitedEdges.has(e.k), col = hot ? k.accent : rgba(k.ink, k.dark ? 0.55 : 0.6);
        ctx.save(); if (hot) { ctx.shadowColor = rgba(k.accent, 0.7); ctx.shadowBlur = 12; } G.strokePath(ctx, e.sm, p, { w: (e.thick ? 5 : 3) * (hot ? 1.2 : 1), color: col, arrow: e.arrow, arrowStart: e.both, dash: e.dashed ? [10, 8] : null, head: 15 }); ctx.restore();
        if (e.label && p > 0.6) { const pt = G.at(e.sm, e.from && L.nodes[e.a].shape === "decision" ? 0.32 : 0.5), lw = NS.measure(ctx, e.label, 700, 23, k.F.body) + 22; ctx.save(); ctx.globalAlpha *= clamp((p - 0.6) / 0.4); NS.panel(ctx, pt.x - lw / 2, pt.y - 17, lw, 34, 17, { fill: k.surface, stroke: hot ? k.accent : k.line, lw: 2 }); NS.text(ctx, e.label, pt.x, pt.y + 8, 23, { color: k.ink, fam: k.F.body, w: 700 }); ctx.restore(); }
      });
      // nodes
      L.nodes.forEach((n) => {
        const p = prog(T, nT[n.i], 0.5, ease.back); if (p <= 0) return; const pal = nodePalette(k, n), on = curNode === n.id, vis = visitedNodes.has(n.id);
        ctx.save(); ctx.globalAlpha *= clamp(p * 2); const sc = clamp(p, 0, 1.06); ctx.translate(n.x, n.y); ctx.scale(sc, sc); ctx.translate(-n.x, -n.y);
        ctx.shadowColor = on ? rgba(k.accent, 0.85) : k.dark ? "rgba(0,0,0,.45)" : "rgba(20,30,60,.16)"; ctx.shadowBlur = on ? 26 : 14; ctx.shadowOffsetY = on ? 0 : 5; G.shapePath(ctx, n); ctx.fillStyle = pal.fill; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.lineWidth = on ? 5 : 3; ctx.strokeStyle = on ? k.accent : vis && d.follow ? mix(pal.stroke, k.accent, 0.5) : pal.stroke; G.shapePath(ctx, n); ctx.stroke();
        NS.drawLayout(ctx, n.lay, n.x, n.y - n.lay.h / 2, { align: "center", color: pal.ink, strong: n.shape === "terminal" ? pal.ink : k.accent }); ctx.restore();
      });
      // travelling token
      if (d.follow && tp >= 0 && C.tr.edges.length && curSeg < C.tr.edges.length) {
        const e = L.edges.find((x) => x.k === C.tr.edges[curSeg]); if (e) { const q = ease.io(clamp(tp / seg - curSeg)), pt = G.at(e.sm, q); NS.glow(ctx, pt.x, pt.y, 40, k.accent, 0.5); NS.circle(ctx, pt.x, pt.y, 10, "#ffffff", k.accent, 4); }
      }
      ctx.restore();
    },
  });

  // ============================================================================ NETWORK MAP
  const KINDS = { pc: "🖥️", laptop: "💻", server: "🗄️", router: "🌐", switch: "🔀", firewall: "🧱", cloud: "☁️", internet: "☁️", phone: "📱", ap: "📶", wifi: "📶", db: "🛢️", database: "🛢️", user: "👤", printer: "🖨️", camera: "📷", iot: "🔌", modem: "📟", dns: "📖", mail: "✉️", lock: "🔒", generic: "⬛" };
  IT.kinds = Object.keys(KINDS);
  const netSplit = (n) => { const m = /^([A-Za-z]+)\s*\|\s*(.*)$/.exec(n.text); if (m && KINDS[m[1].toLowerCase()]) return { kind: m[1].toLowerCase(), label: m[2] }; const g = /^([a-z]+)\d*$/i.exec(n.id); return { kind: g && KINDS[g[1].toLowerCase()] ? g[1].toLowerCase() : "generic", label: n.text }; };
  NS.regScene("network", {
    icon: "🖧", grp: "it", n: N("نقشه‌ی شبکه", "نەخشەی تۆڕ", "Network map"),
    def: () => ({ title: "", dir: "LR", packets: true, mirror: true, code: "pc1[laptop|Laptop] --- ap[ap|Wi-Fi]\nphone[phone|Phone] --- ap\nap --- router[router|Router]\nrouter ==> net[cloud|Internet]\nnet --- web[server|Web server]" }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("code", "code", "شبکه (متن)", "تۆڕ (دەق)", "Network (text)", { rows: 9, help: HELP("هر دستگاه: `شناسه[نوع|برچسب]` · اتصال‌ها: `---` بدون جهت، `-->` جهت‌دار، `==>` پرسرعت، `-.->` بی‌سیم · برچسب خط: `-->|HTTP|` · نوع‌ها: " + Object.keys(KINDS).join(", "), "هەر ئامێر: `ناسنامە[جۆر|لەیبڵ]` · بەستنەوە: `---` بێ ئاراستە، `-->` ئاراستەدار، `==>` خێرا، `-.->` بێتەل · جۆرەکان: " + Object.keys(KINDS).join(", "), "Each device: `id[kind|Label]` · links: `---` plain, `-->` directional, `==>` fast, `-.->` wireless · edge label: `-->|HTTP|` · kinds: " + Object.keys(KINDS).join(", ")) }),
      F("dir", "sel", "جهت", "ئاراستە", "Direction", { opts: OPT([["LR", "چپ به راست", "چەپ بۆ ڕاست", "Left → right"], ["TD", "بالا به پایین", "سەرەوە بۆ خوارەوە", "Top → down"]]) }),
      F("packets", "bool", "بسته‌های داده‌ی متحرک", "پاکێتی داتای جوڵاو", "Animated data packets"), F("mirror", "bool", "برعکس در زبان‌های راست‌به‌چپ", "پێچەوانە لە زمانە ڕاست‌بۆ‌چەپەکان", "Mirror in right-to-left languages")],
    dur: (d) => 3.4 + G.parse(d.code).nodes.length * 0.45 + (d.packets ? 2.5 : 0.5),
    label: (d) => NS.stripMarkup(d.title || ""),
    cues: (d) => G.parse(d.code).nodes.slice(0, 10).map((_, i) => ({ t: 0.5 + i * 0.4, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, M = kit.M(E), g = G.parse(d.code); if (!g.nodes.length) return placeholder(ctx, S, "—");
      const dir0 = g.dir || d.dir || "LR", dir = dir0 === "LR" && S.rtl && d.mirror !== false ? "RL" : dir0;
      const C = S.cache("nt" + dir + d.code, () => { const parts = g.nodes.map((n) => netSplit(n)); const sizer = (n) => { const i = g.nodes.indexOf(n), lay = NS.layout(ctx, parts[i].label, 200, 24, { fam: k.F.body, w: 700, lh: 1.2 }); n.lay = lay; n.kind = parts[i].kind; return { w: Math.max(150, lay.w + 24), h: 2 * (62 + lay.h + 14) }; }; return { L: G.layout(g, sizer, { dir, gapR: 90, gapN: 40, clip: () => ({ w: 104, h: 104, shape: "circle" }) }) }; }), L = C.L;
      const y0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.7, f = G.fit(L, M, y0, W - M * 2, kit.bottom(E) - y0 + M * 0.2, 1.5), step = clamp(4 / L.nodes.length, 0.2, 0.45), nT = []; L.order.forEach((ni, pos) => (nT[ni] = 0.4 + pos * step));
      ctx.save(); ctx.translate(f.ox, f.oy); ctx.scale(f.s, f.s);
      L.edges.forEach((e) => {
        const et = Math.max(nT[e.a], nT[e.b]) + 0.1, p = prog(T, et, 0.45, ease.out); if (p <= 0) return; const col = e.dashed ? k.accent2 : e.thick ? k.accent : rgba(k.ink, 0.5);
        G.strokePath(ctx, e.sm, p, { w: e.thick ? 8 : 4, color: col, arrow: e.arrow, arrowStart: e.both, dash: e.dashed ? [4, 12] : null, head: 16 });
        if (d.packets && p >= 1) { const n = e.thick ? 3 : 2, rev = !e.arrow && ((e.a + e.b) % 2 === 1); for (let i = 0; i < n; i++) { let q = (((T - et) * 0.28 + i / n) % 1 + 1) % 1; if (rev) q = 1 - q; const pt = G.at(e.sm, q), a = Math.sin(q * Math.PI); NS.glow(ctx, pt.x, pt.y, 22, k.accent2, 0.5 * a); NS.circle(ctx, pt.x, pt.y, 7, k.accent2); } }
        if (e.label && p > 0.6) { const pt = G.at(e.sm, 0.5), lw = NS.measure(ctx, e.label, 700, 21, k.F.body) + 20; NS.panel(ctx, pt.x - lw / 2, pt.y - 16, lw, 32, 16, { fill: k.surface, stroke: k.line, lw: 2 }); NS.text(ctx, e.label, pt.x, pt.y + 7, 21, { color: k.ink, fam: k.F.body, w: 700 }); }
      });
      L.nodes.forEach((n) => {
        const p = prog(T, nT[n.i], 0.5, ease.back); if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p * 2); const sc = clamp(p, 0, 1.08); ctx.translate(n.x, n.y); ctx.scale(sc, sc); ctx.translate(-n.x, -n.y);
        const top = n.y, hue = [k.accent, k.accent2][n.i % 2]; ctx.shadowColor = k.dark ? "rgba(0,0,0,.5)" : "rgba(20,30,60,.18)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; NS.circle(ctx, n.x, top, 48, k.surface, hue, 4); ctx.shadowColor = "transparent"; kit.icon(ctx, S, KINDS[n.kind], n.x, top, 54);
        NS.drawLayout(ctx, n.lay, n.x, top + 62, { align: "center", color: k.ink }); ctx.restore();
      });
      ctx.restore();
    },
  });

  // ============================================================================ SEQUENCE DIAGRAM
  const SQC = new Map();
  function seqParse(src) {
    src = String(src || ""); if (SQC.has(src)) return SQC.get(src); const parts = [], by = new Map(), events = []; let auto = false;
    const part = (id, label) => { id = id.trim(); let p = by.get(id); if (!p) { p = { id, label: label || id }; by.set(id, p); parts.push(p); } else if (label) p.label = label; return p; };
    for (const raw of src.split(/\r?\n/)) {
      const line = raw.trim(); if (!line || line.startsWith("%%")) continue; let m;
      if (/^autonumber$/i.test(line)) { auto = true; continue; }
      if ((m = /^(?:participant|actor)\s+(\S+?)(?:\s+as\s+(.+))?$/i.exec(line))) { part(m[1], m[2] && m[2].trim()); continue; }
      if ((m = /^note\s+(over|left of|right of)\s+([^:]+):\s*(.*)$/i.exec(line))) { const ids = m[2].split(",").map((s) => part(s).id); events.push({ type: "note", side: m[1].toLowerCase(), ids, text: m[3] }); continue; }
      if ((m = /^(.+?)\s*(-->>|->>|-->|->|--x|-x)\s*(.+?)\s*:\s*(.*)$/.exec(line))) { part(m[1]); part(m[3]); events.push({ type: "msg", a: m[1].trim(), b: m[3].trim(), text: m[4], dashed: m[2].startsWith("--"), lost: m[2].endsWith("x") }); }
    }
    const r = { parts, events, auto }; if (SQC.size > 60) SQC.delete(SQC.keys().next().value); SQC.set(src, r); return r;
  }
  NS.regScene("sequence", {
    icon: "⇅", grp: "it", n: N("دیاگرام توالی", "دیاگرامی زنجیرە", "Sequence diagram"),
    def: () => ({ title: "", mirror: false, code: "autonumber\nClient -> Server: GET /index.html\nNote over Server: Finds the file\nServer --> Client: 200 OK (HTML)\nClient -> Server: GET /style.css\nServer --> Client: 200 OK (CSS)" }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("code", "code", "پیام‌ها (متن)", "نامەکان (دەق)", "Messages (text)", { rows: 10, help: HELP("`A -> B: پیام` پیام ساده · `A --> B: پاسخ` خط‌چین · `Note over B: توضیح` یادداشت · `autonumber` شماره‌گذاری · `participant S as سرور` نام نمایشی", "`A -> B: نامە` · `A --> B: وەڵام` هێڵی پچڕاو · `Note over B: تێبینی` · `autonumber` ژمارەدان · `participant S as سێرڤەر` ناوی پیشاندان", "`A -> B: message` · `A --> B: reply` (dashed) · `Note over B: text` · `autonumber` · `participant S as Server` display name"),
        snippets: [snip("HTTP", "autonumber\nBrowser -> Server: GET /index.html\nServer --> Browser: 200 OK (HTML)\nBrowser -> Server: GET /logo.png\nServer --> Browser: 200 OK (image)"), snip("TCP", "autonumber\nClient -> Server: SYN\nServer --> Client: SYN + ACK\nClient -> Server: ACK\nNote over Client,Server: Connection established"), snip("DNS", "autonumber\nBrowser -> Resolver: example.com ?\nResolver -> Root: who knows .com ?\nRoot --> Resolver: ask the .com server\nResolver -> TLD: example.com ?\nTLD --> Resolver: ask ns1.example.com\nResolver -> Auth: example.com ?\nAuth --> Resolver: 93.184.216.34\nResolver --> Browser: 93.184.216.34")] }),
      F("mirror", "bool", "برعکس در زبان‌های راست‌به‌چپ", "پێچەوانە لە زمانە ڕاست‌بۆ‌چەپەکان", "Mirror in right-to-left languages")],
    dur: (d) => 2.2 + seqParse(d.code).events.length * 1.05,
    label: (d) => NS.stripMarkup(d.title || (seqParse(d.code).events.find((e) => e.type === "msg") || {}).text || ""),
    cues: (d) => seqParse(d.code).events.map((e, i) => ({ t: 1 + i * 1.0, k: e.type === "msg" ? "tick" : "pop" })).slice(0, 14),
    render(ctx, T, S) {
      const { E, k, d, dur } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), sq = seqParse(d.code), n = sq.parts.length; if (!n) return placeholder(ctx, S, "—");
      const mir = d.mirror && S.rtl, colW = Math.min((W - M * 2) / n, 460 * u), x0 = (W - colW * n) / 2, cx = (i) => x0 + colW * ((mir ? n - 1 - i : i) + 0.5), pi = new Map(sq.parts.map((p, i) => [p.id, i]));
      const top0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.7, hh = 70 * u, hy = top0, bottom = kit.bottom(E);
      sq.parts.forEach((p, i) => { const a = prog(T, 0.15 + i * 0.12, 0.5, ease.back); if (a <= 0) return; const bw = Math.min(colW * 0.86, 330 * u), x = cx(i); ctx.save(); ctx.globalAlpha *= clamp(a * 2); NS.panel(ctx, x - bw / 2, hy, bw, hh, k.radius * u * 0.5, { fill: [k.accent, k.accent2][i % 2], shadow: { c: "rgba(0,0,0,.25)", b: 16 * u, y: 5 * u } }); const fs = NS.fitLine(ctx, p.label, bw - 24 * u, 34 * u, { fam: k.F.body }); NS.text(ctx, p.label, x, hy + hh / 2 + fs * 0.34, fs, { color: NS.readable("#ffffff", [k.accent, k.accent2][i % 2], 3), fam: k.F.body }); ctx.restore(); const lp = prog(T, 0.4 + i * 0.12, 0.8); ctx.save(); ctx.strokeStyle = rgba(k.ink, 0.3); ctx.lineWidth = 2.5 * u; ctx.setLineDash([10 * u, 9 * u]); ctx.beginPath(); ctx.moveTo(x, hy + hh); ctx.lineTo(x, hy + hh + (bottom - hy - hh) * lp); ctx.stroke(); ctx.restore(); });
      const ev = sq.events, step = clamp((dur - 2) / Math.max(1, ev.length), 0.7, 1.4), evTop = hy + hh + 30 * u, evH = Math.min(120 * u, (bottom - evTop) / (ev.length + 0.3)); let num = 0;
      ev.forEach((e, i) => {
        const st = 0.9 + i * step, p = prog(T, st, 0.45, ease.out), y = evTop + evH * (i + 0.6); if (e.type === "msg") num++; if (p <= 0) return; const active = T < st + step, col = active ? k.accent : rgba(k.ink, 0.68);
        if (e.type === "note") { const xs = e.ids.map((id) => cx(pi.get(id))), xl = Math.min(...xs) - (e.side === "over" ? 100 * u : e.side === "left of" ? 230 * u : -10 * u), xr = Math.max(...xs) + (e.side === "over" ? 100 * u : e.side === "left of" ? -10 * u : 230 * u), lay = NS.fit(ctx, e.text, xr - xl - 30 * u, evH * 0.9, 28 * u, { fam: k.F.body, w: 400, lh: 1.25, min: 12 * u }), bh = lay.h + 20 * u; ctx.save(); ctx.globalAlpha *= clamp(p * 1.6); NS.panel(ctx, xl, y - bh / 2, xr - xl, bh, 12 * u, { fill: rgba(k.accent2, k.dark ? 0.25 : 0.2), stroke: k.accent2, lw: 2 * u }); NS.drawLayout(ctx, lay, (xl + xr) / 2, y - lay.h / 2, { align: "center", color: k.ink }); ctx.restore(); return; }
        const xa = cx(pi.get(e.a)), xb = cx(pi.get(e.b)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = (active ? 4.5 : 3) * u; ctx.lineCap = "round"; if (e.dashed) ctx.setLineDash([12 * u, 9 * u]);
        if (xa === xb) { const w = 70 * u; ctx.beginPath(); ctx.moveTo(xa, y - 14 * u); ctx.lineTo(xa + w * p, y - 14 * u); if (p > 0.5) { ctx.lineTo(xa + w, y + 18 * u); } if (p > 0.8) ctx.lineTo(xa, y + 18 * u); ctx.stroke(); ctx.setLineDash([]); if (p >= 0.98) NS.arrowHead(ctx, xa, y + 18 * u, Math.PI, 14 * u, col); NS.text(ctx, e.text, xa + w + 14 * u, y + 6 * u, 26 * u, { color: k.ink, fam: k.F.body, w: 400, align: "left", a: p }); }
        else { ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(lerp(xa, xb, p), y); ctx.stroke(); ctx.setLineDash([]); if (p >= 0.98) { if (e.lost) { ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(xb - 10 * u, y - 10 * u); ctx.lineTo(xb + 10 * u, y + 10 * u); ctx.moveTo(xb + 10 * u, y - 10 * u); ctx.lineTo(xb - 10 * u, y + 10 * u); ctx.stroke(); } else NS.arrowHead(ctx, xb, y, xb > xa ? 0 : Math.PI, 16 * u, col); }
          const lw = Math.abs(xb - xa) - 24 * u, lay = NS.fit(ctx, e.text, lw, evH * 0.55, 28 * u, { fam: k.F.body, w: 700, lh: 1.15, min: 11 * u }); ctx.globalAlpha *= clamp((p - 0.2) / 0.5); NS.drawLayout(ctx, lay, (xa + xb) / 2, y - lay.h - 8 * u, { align: "center", color: active ? k.ink : rgba(k.ink, 0.85), strong: k.accent }); }
        ctx.restore();
        if (sq.auto && e.type === "msg") { ctx.save(); ctx.globalAlpha *= clamp(p * 2); NS.circle(ctx, xa + (xb >= xa ? -22 * u : 22 * u), y, 15 * u, active ? k.accent : k.muted); NS.text(ctx, NS.digits(num, S.lang), xa + (xb >= xa ? -22 * u : 22 * u), y + 6 * u, 17 * u, { color: k.accentInk, fam: k.F.body, rtl: false }); ctx.restore(); }
      });
    },
  });

  // ============================================================================ TERMINAL
  const TC = new Map();
  function termPlan(d) {
    const key = d.code + "|" + d.speed; if (TC.has(key)) return TC.get(key); const spd = Math.max(6, +d.speed || 24), items = []; let t = 0.8, prev = null;
    for (const raw of String(d.code || "").split(/\r?\n/)) {
      let m;
      if ((m = /^(?:\$|>>>|PS>|C:\\>)\s?(.*)$/.exec(raw))) { if (prev === "out") t += 0.55; const start = t, end = t + Math.max(0.35, m[1].length / spd); items.push({ k: "cmd", text: m[1], start, end }); t = end + 0.4; prev = "cmd"; }
      else { const cls = raw.startsWith("!! ") ? "err" : raw.startsWith("++ ") ? "ok" : /^(#|\/\/) /.test(raw) ? "com" : ""; items.push({ k: "out", text: cls === "err" || cls === "ok" ? raw.slice(3) : raw, cls, start: t }); t += 0.11; prev = "out"; }
    }
    const r = { items, total: t }; if (TC.size > 60) TC.delete(TC.keys().next().value); TC.set(key, r); return r;
  }
  const TERM_COLORS = { bg: "#0d1117", fg: "#d6deeb", cmd: "#ffd166", flag: "#f78c6c", str: "#addb67", op: "#7fdbca", err: "#ff6b81", ok: "#56d364", com: "#7d8da8" };
  const promptParts = (d) => { const c = TERM_COLORS; if (d.prompt) return [[d.prompt + " ", "#7ee787"]]; return { linux: [["user@linux", "#7ee787"], [":", c.fg], ["~", "#79c0ff"], ["$ ", c.fg]], mac: [["user@mac ", "#7ee787"], ["~ ", "#79c0ff"], ["% ", c.fg]], powershell: [["PS C:\\Users\\user> ", "#7dd3fc"]], cmd: [["C:\\Users\\user>", c.fg]], python: [[">>> ", "#ffd166"]] }[d.style] || [["$ ", c.fg]]; };
  function termTokens(text) {
    const out = []; let first = true; const re = /("[^"]*"|'[^']*'|--?[A-Za-z0-9][\w-]*|[|&;<>]+|\s+|[^\s"'|&;<>]+)/g; let m;
    while ((m = re.exec(text))) { const t = m[0]; let c = TERM_COLORS.fg; if (/^\s+$/.test(t)) c = null; else if (/^["']/.test(t)) c = TERM_COLORS.str; else if (/^--?[A-Za-z0-9]/.test(t) && !first) c = TERM_COLORS.flag; else if (/^[|&;<>]+$/.test(t)) { c = TERM_COLORS.op; first = true; out.push([t, c]); continue; } else if (first) { c = TERM_COLORS.cmd; first = false; } out.push([t, c || TERM_COLORS.fg]); }
    return out;
  }
  NS.regScene("terminal", {
    icon: "⌨", grp: "it", n: N("ترمینال / خط فرمان", "تێرمیناڵ / هێڵی فەرمان", "Terminal / command line"),
    def: () => ({ title: "bash", style: "linux", prompt: "", speed: 24, code: "$ pwd\n/home/user\n$ ls -l\ntotal 8\ndrwxr-xr-x 2 user user 4096 docs\n-rw-r--r-- 1 user user  120 notes.txt\n$ cat notes.txt | grep \"todo\"\n++ todo: record the lesson" }),
    fields: [F("title", "text", "عنوان پنجره", "ناونیشانی پەنجەرە", "Window title"),
      F("style", "sel", "سبک", "شێواز", "Style", { opts: OPT([["linux", "لینوکس (bash)", "لینۆکس (bash)", "Linux (bash)"], ["mac", "macOS (zsh)", "macOS (zsh)", "macOS (zsh)"], ["powershell", "ویندوز PowerShell", "ویندۆز PowerShell", "Windows PowerShell"], ["cmd", "ویندوز CMD", "ویندۆز CMD", "Windows CMD"], ["python", "پایتون REPL", "پایسۆن REPL", "Python REPL"]]) }),
      F("code", "code", "اسکریپت ترمینال", "سکریپتی تێرمیناڵ", "Terminal script", { rows: 10, help: HELP("خطی که با `$` شروع شود دستور است (تایپ زنده)، بقیه خروجی‌اند · `!! متن` خطا (قرمز) · `++ متن` موفقیت (سبز) · `# متن` توضیح", "دێڕێک بە `$` دەست پێبکات فەرمانە (نووسینی زیندوو)، ئەوانی تر دەرچوونن · `!! دەق` هەڵە · `++ دەق` سەرکەوتن · `# دەق` تێبینی", "A line starting with `$` is a command (typed live); other lines are output · `!! text` error (red) · `++ text` success (green) · `# text` comment"),
        snippets: [snip("Linux", "$ whoami\nuser\n$ pwd\n/home/user\n$ mkdir project && cd project\n$ touch app.py\n$ ls -la\ntotal 8\n-rw-r--r-- 1 user user 0 app.py"), snip("apt", "$ sudo apt update\n++ Reading package lists... Done\n$ sudo apt install -y python3-venv\n++ Setting up python3-venv ... Done"), snip("git", "$ git init\nInitialized empty Git repository\n$ git add .\n$ git commit -m \"first commit\"\n++ [main (root-commit) 3f2a1b7] first commit\n$ git push origin main"), snip("PowerShell", "PS> Get-ChildItem\nMode   Name\n----   ----\nd----- docs\n-a---- notes.txt\nPS> python --version\nPython 3.12.2")] }),
      F("prompt", "text", "اعلان سفارشی (اختیاری)", "پرۆمپتی تایبەت (ئارەزوومەندانە)", "Custom prompt (optional)"), F("speed", "num", "سرعت تایپ (کاراکتر بر ثانیه)", "خێرایی نووسین (پیت لە چرکەیەکدا)", "Typing speed (chars/second)", { min: 6, max: 80 })],
    dur: (d) => termPlan(d).total + 1.8,
    label: (d) => NS.stripMarkup(d.title || ((termPlan(d).items.find((i) => i.k === "cmd") || {}).text || "")),
    cues: (d) => { const p = termPlan(d), c = []; p.items.forEach((it) => { if (it.k === "cmd") for (let t = it.start; t < it.end && c.length < 40; t += 0.28) c.push({ t, k: "key" }); }); return c; },
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), C = TERM_COLORS, plan = termPlan(d), items = plan.items; if (!items.length) return placeholder(ctx, S, "—");
      const pw = Math.min(W - M * 1.6, 1560 * u), ph = H - M * 1.5, px = (W - pw) / 2, py = M * 0.75, bar = 58 * u, pad = 28 * u, prompt = promptParts(d), plen = prompt.reduce((s, p) => s + p[0].length, 0), win = d.style === "powershell" || d.style === "cmd";
      const maxChars = Math.max(...items.map((it) => (it.k === "cmd" ? plen : 0) + it.text.length), 20), rowsFit = Math.min(items.length, 16), fs = clamp(Math.min(40 * u, (ph - bar - pad * 2) / (rowsFit + 0.6) / 1.5, (pw - pad * 2) / (maxChars * 0.62)), 12 * u, 60 * u), lh = fs * 1.5, vis = Math.max(2, Math.floor((ph - bar - pad * 2) / lh));
      const a = prog(T, 0, 0.6, ease.expo); ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 30 * u); NS.panel(ctx, px, py, pw, ph, 20 * u, { fill: win && d.style === "powershell" ? "#012456" : C.bg, stroke: "rgba(255,255,255,.12)", lw: 2 * u, shadow: { c: "rgba(0,0,0,.5)", b: 50 * u, y: 20 * u } });
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.save(); NS.rr(ctx, px, py, pw, ph, 20 * u); ctx.clip(); ctx.fillRect(px, py, pw, bar); ctx.restore();
      if (!win) ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => NS.circle(ctx, px + 36 * u + i * 30 * u, py + bar / 2, 9 * u, c)); else { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = NS.fontStr(400, 26 * u, NS.stack("mono")); ctx.direction = "ltr"; ctx.textAlign = "center"; ctx.fillText("—      ☐      ✕", px + pw - 120 * u, py + bar / 2 + 9 * u); }
      NS.text(ctx, d.title || "", px + pw / 2, py + bar / 2 + 9 * u, 24 * u, { color: "rgba(214,222,235,.75)", fam: NS.stack("mono"), w: 400, rtl: false });
      ctx.save(); ctx.beginPath(); ctx.rect(px + 2, py + bar, pw - 4, ph - bar - 4); ctx.clip(); ctx.font = NS.fontStr(400, fs, NS.stack("mono")); ctx.direction = "ltr"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; const cw = ctx.measureText("M").width;
      const started = items.filter((it) => T >= it.start).length, off = Math.max(0, started - vis), baseY = py + bar + pad;
      for (let i = off; i < started; i++) {
        const it = items[i], y = baseY + (i - off) * lh + fs * 1.05; let x = px + pad;
        if (it.k === "cmd") { prompt.forEach(([t, c]) => { ctx.fillStyle = c; ctx.fillText(t, x, y); x += cw * t.length; }); const typed = Math.floor(clamp((T - it.start) / (it.end - it.start)) * it.text.length); let used = 0; for (const [t, c] of termTokens(it.text)) { if (used >= typed) break; const s = t.slice(0, typed - used); ctx.fillStyle = c; ctx.fillText(s, x, y); x += cw * s.length; used += s.length; }
          if ((T < it.end + 0.4 || i === started - 1) && Math.floor(T * 2.2) % 2 === 0 && T < plan.total + 1.2) { ctx.fillStyle = "#ffd166"; ctx.fillRect(x + 2 * u, y - fs * 0.95, cw * 0.6, fs * 1.15); } }
        else { const al = clamp((T - it.start) / 0.18); ctx.globalAlpha = a * al; ctx.fillStyle = it.cls === "err" ? C.err : it.cls === "ok" ? C.ok : it.cls === "com" ? C.com : C.fg; ctx.fillText(it.text, x, y); ctx.globalAlpha = a; }
      }
      ctx.restore(); ctx.restore();
    },
  });

  // ============================================================================ FILE TREE
  const TRC = new Map();
  const EXT_ICON = { py: "🐍", js: "📜", ts: "📘", html: "🌐", css: "🎨", json: "🧾", md: "📝", txt: "📄", sql: "🗄️", sh: "⚙️", yml: "⚙️", yaml: "⚙️", toml: "⚙️", ini: "⚙️", env: "🔐", png: "🖼️", jpg: "🖼️", svg: "🖼️", zip: "📦", lock: "🔒", java: "☕", c: "🔧", go: "🐹", rs: "🦀", php: "🐘" };
  function treeParse(src) {
    src = String(src || ""); if (TRC.has(src)) return TRC.get(src); const rows = [];
    for (let raw of src.split(/\r?\n/)) {
      if (!raw.trim()) continue; let line = raw.replace(/\t/g, "    ").replace(/\|--|`--|\+--|\\--/g, "├──"); const hasTree = /[│├└─]/.test(line), pm = /^[\s│├└─┬┤|]*/.exec(line), prefix = pm[0], rest = line.slice(prefix.length); if (!rest.trim()) continue;
      const depth = hasTree ? Math.floor(prefix.length / 4) : Math.floor((prefix.match(/^ */)[0].length) / 2); let name = rest, comment = ""; const cm = /\s+(?:#|\/\/)\s*(.*)$/.exec(rest); if (cm) { name = rest.slice(0, cm.index); comment = cm[1]; }
      let mark = ""; if (/^[*+-]\S/.test(name)) { mark = name[0]; name = name.slice(1); } name = name.trim(); const folder = name.endsWith("/"); if (folder) name = name.slice(0, -1);
      rows.push({ name, folder, depth, mark, comment });
    }
    if (TRC.size > 60) TRC.delete(TRC.keys().next().value); TRC.set(src, rows); return rows;
  }
  const treeIcon = (r, open) => (r.folder ? (open ? "📂" : "📁") : EXT_ICON[(r.name.split(".").pop() || "").toLowerCase()] || "📄");
  const TREES = {
    django: "myshop/\n  manage.py            # run commands (runserver, migrate)\n  requirements.txt     # packages to install\n  config/              # project settings\n    settings.py        # configuration\n    urls.py            # root URL routes\n    wsgi.py\n  *shop/               # our app\n    models.py          # database tables\n    views.py           # request handlers\n    urls.py\n    templates/\n      shop/\n        index.html\n  static/\n    css/\n      style.css",
    python: "my_package/\n  pyproject.toml       # build metadata\n  README.md\n  src/\n    my_package/\n      __init__.py\n      core.py          # main logic\n  tests/\n    test_core.py       # unit tests\n  .gitignore",
    node: "my-app/\n  package.json         # dependencies and scripts\n  server.js            # entry point\n  src/\n    routes/\n      users.js\n    models/\n      user.js\n  public/\n    index.html\n  .env                 # secrets (never commit)\n  node_modules/        # installed packages",
  };
  IT.trees = TREES;
  NS.regScene("filetree", {
    icon: "🗂", grp: "it", n: N("درخت پوشه و فایل", "دار پەڕگە و بەرگ", "Folder / file tree"),
    def: () => ({ title: "", code: TREES.python }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("code", "code", "ساختار (با دو فاصله تورفتگی)", "پێکهاتە (بە دوو بۆشایی)", "Structure (indent with 2 spaces)", { rows: 12, help: HELP("پوشه با `/` پایان می‌یابد · توضیح بعد از `#` · `*نام` برجسته · `+نام` تازه (سبز) · `-نام` حذف‌شده (قرمز). می‌توانید خروجی `tree` را هم بچسبانید.", "بەرگ بە `/` کۆتایی دێت · تێبینی دوای `#` · `*ناو` دیار · `+ناو` نوێ · `-ناو` سڕاوە. دەتوانیت دەرچوونی `tree` یش بلکێنیت.", "Folders end with `/` · comment after `#` · `*name` highlight · `+name` new (green) · `-name` removed (red). You can also paste the output of `tree`."),
        snippets: [snip("Django", TREES.django), snip("Python", TREES.python), snip("Node.js", TREES.node)] })],
    dur: (d) => 2.4 + treeParse(d.code).length * 0.36,
    label: (d) => NS.stripMarkup(d.title || (treeParse(d.code)[0] || {}).name || ""),
    cues: (d) => treeParse(d.code).slice(0, 18).map((_, i) => ({ t: 0.7 + i * 0.32, k: "tick" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, H = E.H, M = kit.M(E), rows = treeParse(d.code); if (!rows.length) return placeholder(ctx, S, "—");
      const y0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.7, bottom = kit.bottom(E), mono = NS.stack("mono"), pad = 30 * u;
      const rowH = Math.min(62 * u, (bottom - y0 - pad * 2) / rows.length), fs = clamp(rowH * 0.5, 13 * u, 34 * u), indent = fs * 1.9;
      ctx.font = NS.fontStr(400, fs, mono); ctx.direction = "ltr"; const cw = ctx.measureText("M").width, nameW = Math.max(...rows.map((r) => r.depth * indent + (r.name.length + 4) * cw)), hasC = rows.some((r) => r.comment);
      const pw = Math.min(W - M * 2, Math.max(nameW + pad * 2 + (hasC ? 520 * u : 60 * u), 640 * u)), ph = rowH * rows.length + pad * 2, px = (W - pw) / 2, py = y0 + Math.max(0, (bottom - y0 - ph) / 2) * 0.6, a = prog(T, 0, 0.6, ease.out);
      ctx.save(); ctx.globalAlpha *= a; kit.card(ctx, S, px, py, pw, ph, { r: k.radius * u * 0.8 }); ctx.restore();
      const cx0 = px + pad, commentX = Math.min(px + pw - 260 * u, cx0 + nameW + 50 * u); const parentOf = rows.map((r, i) => { for (let j = i - 1; j >= 0; j--) if (rows[j].depth < r.depth) return j; return -1; });
      rows.forEach((r, i) => {
        const p = prog(T, 0.5 + i * 0.32, 0.45, ease.out); if (p <= 0) return; const y = py + pad + rowH * (i + 0.5), x = cx0 + r.depth * indent; ctx.save(); ctx.globalAlpha *= a * p; ctx.translate((1 - p) * -24 * u, 0);
        const col = r.mark === "+" ? k.good : r.mark === "-" ? k.bad : r.mark === "*" ? k.accent : r.folder ? k.accent : k.ink;
        if (r.mark === "*") { ctx.fillStyle = rgba(k.accent, k.dark ? 0.2 : 0.13); NS.rr(ctx, px + 10 * u, y - rowH * 0.46, pw - 20 * u, rowH * 0.92, 10 * u); ctx.fill(); }
        const pj = parentOf[i]; if (r.depth > 0 && pj >= 0) { const gx = cx0 + rows[pj].depth * indent + fs * 0.55; ctx.strokeStyle = rgba(k.ink, 0.25); ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(gx, py + pad + rowH * (pj + 0.5) + fs * 0.7); ctx.lineTo(gx, y); ctx.lineTo(x - fs * 0.1, y); ctx.stroke(); }
        kit.icon(ctx, S, treeIcon(r, true), x + fs * 0.55, y, fs * 1.05); ctx.font = NS.fontStr(r.folder ? 700 : 400, fs, mono); ctx.direction = "ltr"; ctx.textAlign = "left"; ctx.fillStyle = col; const tx = x + fs * 1.5, label = r.name + (r.folder ? "/" : ""); ctx.fillText(label, tx, y + fs * 0.34);
        if (r.mark === "-") { ctx.strokeStyle = k.bad; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(tx + cw * label.length, y); ctx.stroke(); }
        if (r.mark === "+") NS.text(ctx, "NEW", tx + cw * label.length + 14 * u, y + 7 * u, fs * 0.5, { color: k.good, fam: k.F.body, align: "left", rtl: false });
        if (r.comment) { ctx.fillStyle = k.muted; NS.text(ctx, "← " + r.comment, Math.max(commentX, tx + cw * label.length + 36 * u), y + fs * 0.32, fs * 0.82, { color: k.muted, fam: k.F.body, w: 400, align: "left" }); }
        ctx.restore();
      });
    },
  });

  // ============================================================================ LAYERS (OSI / TCP-IP / software stacks)
  const OSI = [{ n: "Application", d: "Services for programs", e: "HTTP · DNS · SMTP" }, { n: "Presentation", d: "Format, encryption, compression", e: "TLS · JSON · JPEG" }, { n: "Session", d: "Opens and keeps conversations", e: "Sockets · RPC" }, { n: "Transport", d: "End-to-end delivery", e: "TCP · UDP" }, { n: "Network", d: "Addressing and routing", e: "IP · ICMP" }, { n: "Data link", d: "Frames between neighbours", e: "Ethernet · Wi-Fi" }, { n: "Physical", d: "Bits on the wire", e: "Cable · radio" }];
  IT.osi = OSI;
  NS.regScene("layers", {
    icon: "☰", grp: "it", n: N("لایه‌ها / مدل OSI", "چین‌ەکان / مۆدێلی OSI", "Layers / OSI model"),
    def: () => ({ title: "OSI", numbering: "desc", packet: true, items: OSI.map((x) => Object.assign({}, x)) }),
    fields: [F("title", "text", "عنوان", "ناونیشان", "Title"),
      F("numbering", "sel", "شماره‌گذاری", "ژمارەدان", "Numbering", { opts: OPT([["desc", "از بالا کم‌شونده (مثل OSI: ۷…۱)", "لە سەرەوە کەمبوونەوە (وەک OSI)", "Descending from top (like OSI: 7…1)"], ["asc", "از بالا افزایشی (۱…n)", "لە سەرەوە زیادبوون (١…n)", "Ascending from top (1…n)"], ["none", "بدون شماره", "بێ ژمارە", "No numbers"]]) }),
      F("packet", "bool", "انیمیشن عبور بسته از لایه‌ها", "ئەنیمەیشنی تێپەڕبوونی پاکێت", "Animate a packet passing through the layers"),
      F("items", "list", "لایه‌ها (از بالا)", "چین‌ەکان (لە سەرەوە)", "Layers (top first)", { max: 10, add: () => ({ n: "", d: "", e: "" }), of: [F("n", "text", "نام", "ناو", "Name"), F("d", "text", "توضیح", "ڕوونکردنەوە", "Description"), F("e", "text", "نمونه‌ها", "نموونەکان", "Examples")] })],
    dur: (d) => 3.2 + (d.items || []).length * 0.6 + (d.packet ? (d.items || []).length * 0.5 + 0.8 : 0.6),
    label: (d) => NS.stripMarkup(d.title || ((d.items || [])[0] || {}).n || ""),
    cues: (d) => (d.items || []).slice(0, 10).map((_, i) => ({ t: 0.6 + i * 0.45, k: "pop" })),
    render(ctx, T, S) {
      const { E, k, d } = S, u = E.u, W = E.W, M = kit.M(E), items = (d.items || []).filter((it) => it.n || it.d), n = items.length; if (!n) return placeholder(ctx, S, "—");
      const y0 = d.title ? kit.heading(ctx, S, T, d.title) : M * 0.8, bottom = kit.bottom(E), gap = 12 * u, bh = Math.min(104 * u, (bottom - y0 - gap * (n - 1)) / n), total = bh * n + gap * (n - 1), top = y0 + Math.max(0, (bottom - y0 - total) / 2) * 0.5, bw = Math.min(W - M * 2, E.tall ? W - M * 2 : 1240 * u), bx = (W - bw) / 2;
      const buildT = (i) => 0.5 + (n - 1 - i) * 0.45, endBuild = 0.5 + n * 0.45 + 0.4, ps = 0.55; // bottom layer first
      items.forEach((it, i) => {
        const p = prog(T, buildT(i), 0.5, ease.back); if (p <= 0) return; const y = top + i * (bh + gap), hue = NS.hslHex(NS.hue(i * 2 + 2), 62, k.dark ? 58 : 46), pt = d.packet ? T - endBuild : -1, hit = pt >= 0 ? (Math.floor(pt / ps) === i || Math.floor(pt / ps) === 2 * n - 1 - i) : false;
        ctx.save(); ctx.globalAlpha *= clamp(p * 2); const sc = 0.9 + 0.1 * clamp(p, 0, 1); ctx.translate(W / 2, y + bh / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y + bh / 2));
        NS.panel(ctx, bx, y, bw, bh, k.radius * u * 0.5, { fill: hit ? rgba(hue, 0.9) : rgba(hue, k.dark ? 0.3 : 0.18), stroke: hue, lw: hit ? 5 * u : 2.5 * u, shadow: hit ? { c: rgba(hue, 0.6), b: 30 * u, y: 0 } : { c: "rgba(0,0,0,.18)", b: 12 * u, y: 4 * u } });
        const num = d.numbering === "desc" ? n - i : d.numbering === "asc" ? i + 1 : 0, ink = hit ? NS.readable("#ffffff", hue, 3) : k.ink, mx = (x0, x1) => (S.rtl ? [bx + bw - (x1 - bx), bx + bw - (x0 - bx)] : [x0, x1]);
        const colText = (L, x0, x1, yy, o2) => { const [a0, a1] = mx(x0, x1); NS.drawLayout(ctx, L, L.dir === "rtl" ? a1 : a0, yy, Object.assign({ align: "start" }, o2)); };
        if (num) { const [c0, c1] = mx(bx + 14 * u, bx + 74 * u), cx = (c0 + c1) / 2; NS.circle(ctx, cx, y + bh / 2, 30 * u, hit ? "#ffffff" : hue); NS.text(ctx, NS.digits(num, S.lang), cx, y + bh / 2 + 11 * u, 32 * u, { color: hit ? hue : NS.readable("#ffffff", hue, 3), fam: k.F.display, rtl: false }); }
        const nx0 = bx + (num ? 88 : 24) * u, wide = !E.tall, nx1 = bx + bw * (wide ? 0.36 : 0.6), dx0 = bx + bw * (wide ? 0.38 : 0.62), dx1 = bx + bw * (wide ? 0.7 : 0.98) - 16 * u, ex0 = bx + bw * 0.72, ex1 = bx + bw - 20 * u;
        const nameL = NS.fit(ctx, it.n || " ", Math.abs(nx1 - nx0), bh * 0.8, 40 * u, { fam: k.F.display, w: 700, lh: 1.15, min: 14 * u }); colText(nameL, nx0, nx1, y + (bh - nameL.h) / 2, { color: ink });
        if (it.d) { const dL = NS.fit(ctx, it.d, Math.abs(dx1 - dx0), bh * 0.8, wide ? 28 * u : 22 * u, { fam: k.F.body, w: 400, lh: 1.25, min: 10 * u }); colText(dL, dx0, dx1, y + (bh - dL.h) / 2, { color: hit ? ink : k.muted }); }
        if (it.e && wide) { const eL = NS.fit(ctx, it.e, Math.abs(ex1 - ex0), bh * 0.8, 26 * u, { fam: k.F.body, w: 700, lh: 1.2, min: 10 * u }); colText(eL, ex0, ex1, y + (bh - eL.h) / 2, { color: hit ? ink : k.ink, strong: ink }); }
        ctx.restore();
      });
      if (d.packet) { const pt = T - endBuild; if (pt >= 0 && pt < 2 * n * ps) { const idx = pt / ps, down = idx < n, pos = down ? idx : 2 * n - idx, y = top + clamp(pos, 0, n) * (bh + gap) - gap / 2 - (bh / 2) * 0 + 0, px = bx - 40 * u; ctx.save(); NS.glow(ctx, px, clamp(y, top, top + total), 60 * u, k.accent, 0.5); NS.circle(ctx, px, clamp(y, top, top + total), 15 * u, "#ffffff", k.accent, 5 * u); NS.text(ctx, down ? "▼" : "▲", px, clamp(y, top, top + total) + 6 * u, 16 * u, { color: k.accent, fam: k.F.body, rtl: false }); ctx.restore(); } }
    },
  });
})();
