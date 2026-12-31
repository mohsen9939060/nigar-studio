/* ===========================================================================
   Nigar Studio — graph engine: text → diagram.
   Mermaid-flavoured DSL, layered (Sugiyama-style) auto-layout, smooth edge routing, drawing helpers.
   Shared by the "flow" (flowchart) and "network" scenes; use NS.graph from your own scene types too.
   موتور گراف: از متن تا نمودار — چیدمان خودکار، مسیریابی نرم یال‌ها، رسم
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, lerp, ease, prog, rgba, mix } = NS;
  const G = (NS.graph = {});

  // ---- parser ---------------------------------------------------------------------------------------------------------------
  const SHAPES = [["([", "])", "terminal"], ["[(", ")]", "db"], ["((", "))", "circle"], ["{{", "}}", "hex"], ["[/", "/]", "io"], ["[\\", "\\]", "io"], ["[", "]", "process"], ["(", ")", "round"], ["{", "}", "decision"]];
  const ID_RE = /^[^\s\[\](){}|<>=;"'\-:,]+/;
  const TERM_RE = /^(start|begin|end|stop|finish|شروع|پایان|دەستپێک|کۆتایی)$/i;
  const EDGE_OPS = [[/^<-->/, { both: true, arrow: true }], [/^<==>/, { both: true, arrow: true, thick: true }], [/^-\.+->/, { dashed: true, arrow: true }], [/^-\.-+/, { dashed: true }], [/^==+>/, { thick: true, arrow: true }], [/^===+/, { thick: true }], [/^--+>/, { arrow: true }], [/^---+/, {}]];

  function readNode(s, i) {
    const m = ID_RE.exec(s.slice(i)); if (!m) return null;
    const id = m[0]; let j = i + id.length, text = null, shape = null, cls = null;
    for (const [o, c, sh] of SHAPES) {
      if (!s.startsWith(o, j)) continue; let k = j + o.length, t;
      if (s[k] === '"') { const e = s.indexOf('"', k + 1); if (e < 0) break; t = s.slice(k + 1, e); k = e + 1; const ce = s.indexOf(c, k); if (ce < 0) break; k = ce + c.length; }
      else { const ce = s.indexOf(c, k); if (ce < 0) break; t = s.slice(k, ce); k = ce + c.length; }
      text = t.replace(/<br\s*\/?>|\\n/gi, "\n").trim(); shape = sh; j = k; break;
    }
    if (s.startsWith(":::", j)) { const cm = /^:::([A-Za-z]+)/.exec(s.slice(j)); if (cm) { cls = cm[1].toLowerCase(); j += cm[0].length; } }
    return { id, text, shape, cls, end: j };
  }
  function readEdge(s, i) {
    const rest = s.slice(i); let m, e = null, len = 0;
    if ((m = /^--\s+([^<>\n]*?)\s+(--+>|---+)/.exec(rest))) { e = { arrow: m[2].endsWith(">"), label: m[1].trim() }; len = m[0].length; }
    else if ((m = /^==\s+([^<>\n]*?)\s+(==+>|===+)/.exec(rest))) { e = { arrow: m[2].endsWith(">"), thick: true, label: m[1].trim() }; len = m[0].length; }
    else for (const [re, props] of EDGE_OPS) { if ((m = re.exec(rest))) { e = Object.assign({}, props); len = m[0].length; break; } }
    if (!e) return null;
    const lm = /^\s*\|([^|]*)\|/.exec(rest.slice(len)); if (lm) { e.label = lm[1].trim(); len += lm[0].length; }
    e.len = len; return e;
  }
  function splitLine(line) {
    const out = []; let cur = "", depth = 0, q = false;
    for (const ch of line) { if (ch === '"') q = !q; if (!q) { if ("[({".includes(ch)) depth++; else if ("])}".includes(ch)) depth = Math.max(0, depth - 1); } if (!q && depth === 0 && ch === ";") { out.push(cur); cur = ""; } else cur += ch; }
    out.push(cur); return out.map((x) => x.trim()).filter(Boolean);
  }
  const PC = new Map();
  /** parse the DSL → {dir, nodes:[{id,text,shape,cls}], edges:[{from,to,label,arrow,dashed,thick,both}], errors} (cached) */
  G.parse = (src) => {
    src = String(src || ""); if (PC.has(src)) return PC.get(src);
    const g = { dir: null, nodes: [], edges: [], errors: [] }, byId = new Map();
    const addNode = (n) => { let x = byId.get(n.id); if (!x) { x = { id: n.id, text: n.text ?? n.id, shape: n.shape || (TERM_RE.test(n.id) && n.text === null ? "terminal" : "process"), cls: n.cls || null }; byId.set(n.id, x); g.nodes.push(x); } else { if (n.text !== null) x.text = n.text; if (n.shape) x.shape = n.shape; if (n.cls) x.cls = n.cls; } return x; };
    for (const raw of src.split(/\r?\n/)) {
      const line = raw.trim(); if (!line || line.startsWith("%%")) continue;
      const hm = /^(?:graph|flowchart|direction)\s+(TD|TB|BT|LR|RL)\s*$/i.exec(line); if (hm) { g.dir = hm[1].toUpperCase() === "TB" ? "TD" : hm[1].toUpperCase(); continue; }
      for (const stmt of splitLine(line)) {
        let i = 0, prev = null, pend = null;
        while (i < stmt.length) {
          while (i < stmt.length && /\s/.test(stmt[i])) i++; if (i >= stmt.length) break;
          const e = prev && !pend ? readEdge(stmt, i) : null; if (e) { pend = e; i += e.len; continue; }
          const n = readNode(stmt, i); if (!n) { g.errors.push(stmt.slice(i, i + 24)); break; }
          const node = addNode(n); i = n.end;
          if (prev && pend) { const { len, ...props } = pend; g.edges.push(Object.assign({ from: prev.id, to: node.id }, props)); pend = null; }
          prev = node;
        }
      }
    }
    if (PC.size > 80) PC.delete(PC.keys().next().value); PC.set(src, g); return g;
  };
  /** the path a "token" follows: from the first root along first unvisited edges (one back-edge to show loops) */
  G.trace = (g) => {
    if (!g.nodes.length) return { nodes: [], edges: [] };
    const indeg = new Map(g.nodes.map((n) => [n.id, 0])); g.edges.forEach((e) => e.from !== e.to && indeg.set(e.to, (indeg.get(e.to) || 0) + 1));
    let cur = (g.nodes.find((n) => !indeg.get(n.id)) || g.nodes[0]).id; const seen = new Set([cur]), nodes = [cur], edges = []; let looped = false;
    for (let step = 0; step < 40; step++) {
      const outs = g.edges.map((e, i) => ({ e, i })).filter((x) => x.e.from === cur && x.e.to !== cur); if (!outs.length) break;
      let pick = outs.find((x) => !seen.has(x.e.to)); if (!pick) { if (looped) break; pick = outs[0]; looped = true; }
      edges.push(pick.i); cur = pick.e.to; seen.add(cur); nodes.push(cur); if (looped) break;
    }
    return { nodes, edges };
  };

  // ---- layout ----------------------------------------------------------------------------------------------------------------------
  const bound = (n, dx, dy) => { // distance factor from centre to the shape boundary along (dx,dy)
    const a = Math.abs(dx) / (n.w / 2) || 0, b = Math.abs(dy) / (n.h / 2) || 0;
    if (n.shape === "decision") return 1 / Math.max(a + b, 1e-6);
    if (n.shape === "circle") return 1 / Math.max(Math.hypot(a, b), 1e-6);
    return 1 / Math.max(a, b, 1e-6);
  };
  const clipEnd = (pts, n, atStart) => {
    const i = atStart ? 0 : pts.length - 1, j = atStart ? 1 : pts.length - 2, dx = pts[j][0] - pts[i][0], dy = pts[j][1] - pts[i][1], d = Math.hypot(dx, dy) || 1, t = bound(n, dx, dy) + (atStart ? 0 : 0);
    pts[i] = [pts[i][0] + (dx / d) * Math.min(t * d, d * 0.95) + (atStart ? 0 : 0), pts[i][1] + (dy / d) * Math.min(t * d, d * 0.95)];
  };
  G.smooth = (pts, r = 16) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], a = pts[i - 1], b = pts[i + 1], d1 = Math.hypot(p[0] - a[0], p[1] - a[1]), d2 = Math.hypot(b[0] - p[0], b[1] - p[1]), rr = Math.min(r, d1 / 2, d2 / 2); if (rr < 1) { out.push(p); continue; }
      const p1 = [p[0] - ((p[0] - a[0]) / d1) * rr, p[1] - ((p[1] - a[1]) / d1) * rr], p2 = [p[0] + ((b[0] - p[0]) / d2) * rr, p[1] + ((b[1] - p[1]) / d2) * rr];
      for (let s = 0; s <= 6; s++) { const t = s / 6, q = 1 - t; out.push([q * q * p1[0] + 2 * q * t * p[0] + t * t * p2[0], q * q * p1[1] + 2 * q * t * p[1] + t * t * p2[1]]); }
    }
    out.push(pts[pts.length - 1]);
    const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return { pts: out, cum, len: cum[cum.length - 1] };
  };
  /** point (and angle) at fraction f of a smoothed path */
  G.at = (sm, f) => {
    const L = sm.len * clamp(f), c = sm.cum; let i = 1; while (i < c.length - 1 && c[i] < L) i++;
    const a = sm.pts[i - 1], b = sm.pts[i], seg = c[i] - c[i - 1] || 1, t = clamp((L - c[i - 1]) / seg); return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  /**
   * layered layout. sizeOf(node) → {w,h}. returns {nodes:[{…node, i,x,y,w,h,rank,ord}], edges:[{…edge, sm, selfLoop}], W, H}
   */
  G.layout = (g, sizeOf, o = {}) => {
    const N = g.nodes.length; if (!N) return null;
    const gapR = o.gapR ?? 74, gapN = o.gapN ?? 54, dir = o.dir || g.dir || "TD", horiz = dir === "LR" || dir === "RL";
    const idx = new Map(g.nodes.map((n, i) => [n.id, i])), sz = g.nodes.map((n) => sizeOf(n));
    const E = []; g.edges.forEach((e, k) => { if (idx.has(e.from) && idx.has(e.to)) E.push(Object.assign({ k, a: idx.get(e.from), b: idx.get(e.to) }, e)); });
    const out = Array.from({ length: N }, () => []); E.forEach((e, k) => out[e.a].push(k));
    const indeg = new Array(N).fill(0); E.forEach((e) => e.a !== e.b && indeg[e.b]++);
    const st = new Array(N).fill(0), disc = []; const dfs = (u) => { st[u] = 1; disc.push(u); for (const k of out[u]) { const e = E[k]; if (e.a === e.b) { e.self = true; continue; } if (st[e.b] === 1) e.back = true; else if (st[e.b] === 0) dfs(e.b); } st[u] = 2; };
    const roots = [...Array(N).keys()].filter((i) => !indeg[i]); (roots.length ? roots : [0]).forEach((r) => st[r] === 0 && dfs(r)); for (let i = 0; i < N; i++) if (!st[i]) dfs(i);
    // ranks (longest path on the DAG made by reversing back edges)
    const rk = new Array(N).fill(0), adj = Array.from({ length: N }, () => []), ind = new Array(N).fill(0);
    E.forEach((e) => { if (e.self) return; const [u, v] = e.back ? [e.b, e.a] : [e.a, e.b]; adj[u].push(v); ind[v]++; });
    const q = []; for (let i = 0; i < N; i++) if (!ind[i]) q.push(i); while (q.length) { const u = q.shift(); for (const v of adj[u]) { rk[v] = Math.max(rk[v], rk[u] + 1); if (--ind[v] === 0) q.push(v); } }
    // virtual nodes for long forward edges
    const V = g.nodes.map((n, i) => ({ real: i, rank: rk[i], aw: horiz ? sz[i].h : sz[i].w, ah: horiz ? sz[i].w : sz[i].h, ord: 0, x: 0, y: 0 })), segs = [];
    E.forEach((e) => { if (e.self || e.back) return; let prev = e.a; e.chain = [e.a]; for (let r = rk[e.a] + 1; r < rk[e.b]; r++) { V.push({ real: -1, rank: r, aw: 10, ah: 0, ord: 0, x: 0, y: 0 }); const v = V.length - 1; segs.push([prev, v]); e.chain.push(v); prev = v; } segs.push([prev, e.b]); e.chain.push(e.b); });
    const R = Math.max(...V.map((v) => v.rank)) + 1, layers = Array.from({ length: R }, () => []);
    const seen = new Set(); disc.forEach((i) => { layers[V[i].rank].push(i); seen.add(i); }); V.forEach((v, i) => { if (!seen.has(i)) layers[v.rank].push(i); });
    layers.forEach((L) => L.forEach((v, i) => (V[v].ord = i)));
    const up = V.map(() => []), down = V.map(() => []); segs.forEach(([u, v]) => { down[u].push(v); up[v].push(u); });
    const reorder = (L, nb) => { const keyed = L.map((v) => ({ v, b: nb[v].length ? nb[v].reduce((s, u) => s + V[u].ord, 0) / nb[v].length : V[v].ord, o: V[v].ord })); keyed.sort((x, y) => x.b - y.b || x.o - y.o); keyed.forEach((kk, i) => { L[i] = kk.v; V[kk.v].ord = i; }); };
    for (let it = 0; it < 8; it++) { if (it % 2 === 0) for (let r = 1; r < R; r++) reorder(layers[r], up); else for (let r = R - 2; r >= 0; r--) reorder(layers[r], down); }
    const rankH = layers.map((L) => Math.max(0, ...L.map((v) => V[v].ah))); let yy = 0; const ry = rankH.map((h) => { const c = yy + h / 2; yy += h + gapR; return c; }); V.forEach((v) => (v.y = ry[v.rank]));
    const sep = (a, b) => (V[a].aw + V[b].aw) / 2 + (V[a].real < 0 || V[b].real < 0 ? 26 : gapN);
    layers.forEach((L) => { let x = 0; L.forEach((v, i) => { if (i) x += sep(L[i - 1], v); V[v].x = x; }); const mid = (V[L[0]].x + V[L[L.length - 1]].x) / 2; L.forEach((v) => (V[v].x -= mid)); });
    const place = (L, nb) => { const des = L.map((v) => (nb[v].length ? nb[v].reduce((s, u) => s + V[u].x, 0) / nb[v].length : V[v].x)), f = [], b = []; L.forEach((v, i) => (f[i] = i ? Math.max(des[i], f[i - 1] + sep(L[i - 1], v)) : des[i])); for (let i = L.length - 1; i >= 0; i--) b[i] = i < L.length - 1 ? Math.min(des[i], b[i + 1] - sep(L[i], L[i + 1])) : des[i]; L.forEach((v, i) => (V[v].x = (f[i] + b[i]) / 2)); };
    for (let it = 0; it < 4; it++) { for (let r = 1; r < R; r++) place(layers[r], up); for (let r = R - 2; r >= 0; r--) place(layers[r], down); for (let r = 1; r < R; r++) place(layers[r], up); }
    let minX = Infinity, maxX = -Infinity; V.forEach((v) => { minX = Math.min(minX, v.x - v.aw / 2); maxX = Math.max(maxX, v.x + v.aw / 2); }); V.forEach((v) => (v.x -= minX)); maxX -= minX;
    // abstract → final coordinates
    const T = (x, y) => (dir === "TD" ? [x, y] : dir === "BT" ? [x, -y] : dir === "LR" ? [y, x] : [-y, x]);
    const nodes = g.nodes.map((n, i) => { const [x, y] = T(V[i].x, V[i].y); return Object.assign({}, n, { i, x, y, w: sz[i].w, h: sz[i].h, rank: V[i].rank, ord: V[i].ord }); });
    const cn = nodes.map((n) => (o.clip ? Object.assign({}, n, o.clip(n)) : n)); let lane = 0; const edges = E.map((e) => {
      let pts, selfLoop = false;
      if (e.self) { const n = nodes[e.a]; pts = [[n.x + n.w / 2, n.y - n.h * 0.2], [n.x + n.w / 2 + 38, n.y - n.h * 0.2], [n.x + n.w / 2 + 38, n.y + n.h * 0.2], [n.x + n.w / 2, n.y + n.h * 0.2]]; selfLoop = true; }
      else if (e.back) { const laneX = maxX + 40 + 34 * lane++, A = V[e.a], B = V[e.b]; pts = [T(A.x, A.y), T(laneX, A.y), T(laneX, B.y), T(B.x, B.y)]; clipEnd(pts, cn[e.a], true); clipEnd(pts, cn[e.b], false); }
      else { pts = e.chain.map((v) => T(V[v].x, V[v].y)); clipEnd(pts, cn[e.a], true); clipEnd(pts, cn[e.b], false); }
      return Object.assign({}, e, { pts, selfLoop, sm: G.smooth(pts, 18) });
    });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; nodes.forEach((n) => { x0 = Math.min(x0, n.x - n.w / 2); y0 = Math.min(y0, n.y - n.h / 2); x1 = Math.max(x1, n.x + n.w / 2); y1 = Math.max(y1, n.y + n.h / 2); }); edges.forEach((e) => e.sm.pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
    const pad = 14; nodes.forEach((n) => { n.x += pad - x0; n.y += pad - y0; }); edges.forEach((e) => { e.sm.pts = e.sm.pts.map(([x, y]) => [x + pad - x0, y + pad - y0]); });
    const order = nodes.map((n) => n.i).sort((a, b) => nodes[a].rank - nodes[b].rank || nodes[a].ord - nodes[b].ord);
    return { nodes, edges, W: x1 - x0 + pad * 2, H: y1 - y0 + pad * 2, order, dir };
  };

  // ---- drawing helpers ---------------------------------------------------------------------------------------------------------------
  /** trace the outline of a node shape (path only) */
  G.shapePath = (ctx, n) => {
    const { x, y, w, h } = n, l = x - w / 2, t = y - h / 2;
    switch (n.shape) {
      case "decision": ctx.beginPath(); ctx.moveTo(x, t); ctx.lineTo(l + w, y); ctx.lineTo(x, t + h); ctx.lineTo(l, y); ctx.closePath(); break;
      case "circle": ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, 6.283); break;
      case "terminal": NS.rr(ctx, l, t, w, h, h / 2); break;
      case "round": NS.rr(ctx, l, t, w, h, Math.min(26, h / 2)); break;
      case "hex": { const k = Math.min(h * 0.5, w * 0.2); ctx.beginPath(); ctx.moveTo(l + k, t); ctx.lineTo(l + w - k, t); ctx.lineTo(l + w, y); ctx.lineTo(l + w - k, t + h); ctx.lineTo(l + k, t + h); ctx.lineTo(l, y); ctx.closePath(); break; }
      case "io": { const k = Math.min(h * 0.4, w * 0.16); ctx.beginPath(); ctx.moveTo(l + k, t); ctx.lineTo(l + w, t); ctx.lineTo(l + w - k, t + h); ctx.lineTo(l, t + h); ctx.closePath(); break; }
      case "db": { const e = Math.min(h * 0.22, 22); ctx.beginPath(); ctx.moveTo(l, t + e); ctx.ellipse(x, t + e, w / 2, e, 0, Math.PI, 0); ctx.lineTo(l + w, t + h - e); ctx.ellipse(x, t + h - e, w / 2, e, 0, 0, Math.PI); ctx.closePath(); break; }
      default: NS.rr(ctx, l, t, w, h, 12);
    }
  };
  /** stroke a smoothed path up to fraction p, with an optional arrow head */
  G.strokePath = (ctx, sm, p, o) => {
    if (p <= 0.001) return; const L = sm.len * clamp(p); ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = o.w; ctx.strokeStyle = o.color; if (o.dash) ctx.setLineDash(o.dash);
    ctx.beginPath(); ctx.moveTo(sm.pts[0][0], sm.pts[0][1]); for (let i = 1; i < sm.pts.length; i++) { if (sm.cum[i] <= L) ctx.lineTo(sm.pts[i][0], sm.pts[i][1]); else { const t = (L - sm.cum[i - 1]) / (sm.cum[i] - sm.cum[i - 1] || 1); ctx.lineTo(lerp(sm.pts[i - 1][0], sm.pts[i][0], t), lerp(sm.pts[i - 1][1], sm.pts[i][1], t)); break; } }
    ctx.stroke(); ctx.setLineDash([]);
    if (o.arrow && p >= 0.98) { const a = sm.pts[sm.pts.length - 2], b = sm.pts[sm.pts.length - 1]; NS.arrowHead(ctx, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), o.head || 15, o.color); }
    if (o.arrowStart && p >= 0.98) { const a = sm.pts[1], b = sm.pts[0]; NS.arrowHead(ctx, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), o.head || 15, o.color); }
    ctx.restore();
  };
  /** fit a layout inside a rectangle; returns {s, ox, oy} */
  G.fit = (L, x, y, w, h, maxScale = 1.35) => { const s = Math.min(w / L.W, h / L.H, maxScale); return { s, ox: x + (w - L.W * s) / 2, oy: y + (h - L.H * s) / 2 }; };
  G.CLASS_COLORS = (k) => ({ good: k.good, bad: k.bad, warn: "#f59e0b", info: "#38bdf8", muted: k.muted, accent: k.accent, accent2: k.accent2 });
})();
