// Mind map, poem and wanted-picture text forms: parse, write back, parse again.
const { NS } = require("./harness");
let failed = 0;
const ok = (name, cond, extra = "") => { console.log(`${cond ? "ok  " : "FAIL"} ${name} ${cond ? "" : extra}`); if (!cond) failed++; };
const O = NS.outline, round = (scenes) => O.parse(O.stringify(Object.assign(NS.DEFAULT_PROJECT(), { scenes })));
const same = (a, b) => JSON.stringify(a.map((s) => [s.type, s.data, s.note, s.narr])) === JSON.stringify(b.map((s) => [s.type, s.data, s.note, s.narr]));
const text = "## Centre\n```mindmap\n- One\n  - a\n  - b\n- Two\n```\n// n\n\n## Song\n```verse\npoet: P\nfirst | tr\nsecond\n```\n\n## Pic\n[[image: a red cable]]\nUnder it\n// look";
const s = O.parse(text), [m, v, i] = s;
ok("mind map", m.type === "mindmap" && m.data.center === "Centre" && JSON.stringify(m.data.branches) === JSON.stringify([{ t: "One", kids: ["a", "b"] }, { t: "Two", kids: [] }]), JSON.stringify(m.data));
ok("poem", v.type === "verse" && v.data.poet === "P" && v.data.lines.length === 2 && v.data.lines[0].tr === "tr", JSON.stringify(v.data));
ok("picture description goes to the note, not the screen", i.type === "image" && i.data.caption === "Under it" && i.note.includes("a red cable") && !JSON.stringify(i.data).includes("red cable"), JSON.stringify(i));
ok("round trip", same(s, round(s)), O.stringify({ scenes: s }));
ok("plain [[image]] still works", O.parse("## P\n[[image]]")[0].type === "image" && O.parse("## P\n[[image]]")[0].note === "");
const list = O.parse("## L\n- a\n- b\n[[image: x y]]");
ok("description is kept beside other content", list[0].type === "bullets" && list[0].note.includes("x y"));
console.log(failed ? `FAILED: ${failed}` : "more_text: all passed");
process.exit(failed ? 1 : 0);
