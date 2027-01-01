// "[>]" marks in narration: list items appear in step with the words, and the mark is never shown or spoken.
const { NS, createCanvas } = require("./harness");
let failed = 0;
const ok = (name, cond, extra = "") => { console.log(`${cond ? "ok  " : "FAIL"} ${name} ${cond ? "" : extra}`); if (!cond) failed++; };
const filler = "word ".repeat(10).trim(), list = { bullets: "- Alpha\n- Bravo\n- Delta", steps: "1. Alpha\n2. Bravo\n3. Delta", cards: "- Alpha \u2014 first card here\n- Bravo \u2014 second card here\n- Delta \u2014 third card here", timeline: "- 1991: Alpha\n- 1993: Bravo\n- 2004: Delta" };
const project = (text) => ({ lang: "en", format: { w: 960, h: 540 }, theme: {}, defaultTx: { type: "cut", dur: 0 }, cam: "none", scenes: NS.outline.parse(text) });
const drawn = (C, t) => { const cv = createCanvas(960, 540), ctx = cv.getContext("2d"), seen = [], real = ctx.fillText.bind(ctx); ctx.fillText = (s, ...a) => { seen.push(s); real(s, ...a); }; NS.renderFrame(ctx, C, t, { W: 960, H: 540 }); return seen.join(" "); };

ok("narrText removes marks", NS.narrText("one [>] two[>]three") === "one two three");
ok("narrText leaves other text alone", NS.narrText("a  b\nc") === "a  b\nc");
ok("narrMarks counts words", NS.narrMarks("a b [>] c d [>]").join() === "0.5,1");
for (const [type, body] of Object.entries(list)) {
  const C = NS.compile(project(`## T\n${body}\n// [>] ${filler} [>] ${filler} [>] ${filler}`)), it = C.items[0], at = NS.marksOf(it);
  ok(`${type}: one time per mark`, it.s.type === type && at && at.length === 3 && at[0] < at[1] && at[1] < at[2], `${it.s.type} ${at}`);
  const before = drawn(C, at[1] - 0.2), after = drawn(C, at[1] + 1.5);
  ok(`${type}: second item waits for its mark`, before.includes("Alpha") && !before.includes("Bravo") && after.includes("Bravo") && !after.includes("Delta"), `${before} | ${after}`);
  ok(`${type}: sounds follow the marks`, NS.cues(C).filter((c) => c.k === "pop").every((c, i) => Math.abs(c.t - (it.start + at[i])) < 0.01));
}
const marked = project(`## T\n${list.bullets}\n// one two [>] three four`), plain = project(`## T\n${list.bullets}\n// one two three four`);
ok("marks do not count as words", marked.scenes[0].dur === plain.scenes[0].dur);
ok("captions hide marks", NS.captionCues(NS.compile(marked)).every((c) => !c.text.includes("[>]")));
ok("text round trip keeps marks", NS.outline.stringify(marked).includes("[>]"));
ok("no marks, no change", NS.marksOf(NS.compile(plain).items[0]) === null);
const C = NS.compile(marked); C.items[0].s.audio = { asset: 1, dur: 8, offset: 2 };
ok("a recording moves the marks with the voice", Math.abs(NS.marksOf(C.items[0])[0] - (2.15 + Math.min(8, C.items[0].dur - 2.15) / 2)) < 0.01, NS.marksOf(C.items[0]));
console.log(failed ? `FAILED: ${failed}` : "reveal: all passed");
process.exit(failed ? 1 : 0);
