// Every UI theme in tokens.css must keep text at a 4.5:1 contrast ratio or better.
const fs = require("fs"), path = require("path");
const css = fs.readFileSync(path.join(__dirname, "../../studio/static/studio/css/tokens.css"), "utf8");
const lum = (h, s, l) => {
  s /= 100; l /= 100; const a = s * Math.min(l, 1 - l);
  const [r, g, b] = [0, 8, 4].map((n) => { const k = (n + h / 30) % 12, x = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const PAIRS = [["ink", "bg"], ["ink", "panel2"], ["muted", "bg"], ["muted", "panel"], ["muted", "panel2"], ["primary-ink", "primary"], ["primary-ink", "primary-h"], ["primary", "bg"], ["primary", "panel"], ["danger", "panel"]];
let failed = 0, themes = 0;
for (const [, sel, body] of css.matchAll(/(:root[^{]*)\{([^}]*)\}/g)) {
  const c = {}; for (const [, k, h, s, l] of body.matchAll(/--([\w-]+): hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\)/g)) c[k] = lum(+h, +s, +l);
  if (!("bg" in c)) continue;
  themes++;
  for (const [fg, bg] of PAIRS) {
    const r = (Math.max(c[fg], c[bg]) + 0.05) / (Math.min(c[fg], c[bg]) + 0.05);
    if (!(r >= 4.5)) { failed++; console.log(`FAIL ${sel.trim()} ${fg} on ${bg}: ${r.toFixed(2)}`); }
  }
}
console.log(`${themes} themes checked, ${failed} failures`);
process.exit(failed || themes !== 5 ? 1 : 0);
