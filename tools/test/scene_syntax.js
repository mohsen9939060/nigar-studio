// Keeps docs/SCENE_SYNTAX.md true: every example goes through the real "From text" parser, and every scene
// type of the engine must be documented or listed below. RULES.md: a new scene type must work from text.
const fs = require("fs"), path = require("path"); const { NS } = require("./harness");

// Older types that cannot be written as text. Adding to this list needs the owner's approval.
const NOT_FROM_TEXT = ["split", "mindmap", "verse", "timer", "canvas", "profile", "gallery", "reveal", "clip"];

const guide = fs.readFileSync(path.join(__dirname, "../../docs/SCENE_SYNTAX.md"), "utf8").replace(/\r/g, "");
// Options whose sample content would show in the video when left out.
const SAMPLE = { windialog: ["message", "detail", "buttons"], winpath: ["alt"], component: ["ohms"], resistorcode: ["ohms"], ohm: ["v", "r"], scope: ["freq", "amp"], prefixes: ["value"] };
const documented = new Set(), errors = [];
// The engine silently drops script lines it does not understand, so the inner scripts are checked too.
const count = (text) => String(text || "").split("\n").filter((l) => l.trim()).length;
const INNER = {
  winscreen: (d) => NS.winTools.wplan(d).n === NS.demo.parse(d.steps).length,
  winanatomy: (d) => NS.winTools.parseItems(d.items, d).length === count(d.items),
  winkeys: (d) => NS.winTools.parseKeys(d.keys).length === count(d.keys),
  circuit: (d) => { const c = NS.elec.ui.parseCircuit(d.code); return Object.keys(c.comps).length + c.items.filter((i) => i.t === "wire").length + c.flows.length >= count(d.code); },
};
for (const [, types, text] of guide.matchAll(/^````nigar types=(\S+)\n([\s\S]*?)^````$/gm)) {
  const scenes = NS.outline.parse(text), got = scenes.map((s) => s.type), want = types.split(",");
  scenes.forEach((s) => (SAMPLE[s.type] || []).forEach((k) => { if (s.data[k] && s.data[k] === NS.SCENES[s.type].def()[k] && !text.includes(`${k}: `)) errors.push(`example of "${s.type}" shows the sample "${k}": write the option`); }));
  scenes.forEach((s) => { if (INNER[s.type] && !INNER[s.type](s.data)) errors.push(`example of "${s.type}" has script lines the engine ignores`); });
  if (got.join() !== want.join()) errors.push(`example expects ${want} but the parser gives ${got}`);
  want.forEach((t) => documented.add(t));
}
for (const type of Object.keys(NS.SCENES)) {
  const places = [documented.has(type), NOT_FROM_TEXT.includes(type)].filter(Boolean).length;
  if (places !== 1) errors.push(`scene type "${type}": document it in docs/SCENE_SYNTAX.md with an example (found in ${places} lists)`);
}
errors.forEach((e) => console.error(e));
console.log(`scene syntax: ${documented.size} documented, ${NOT_FROM_TEXT.length} without text form, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
