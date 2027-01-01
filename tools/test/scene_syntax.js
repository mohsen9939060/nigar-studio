// Keeps docs/SCENE_SYNTAX.md true: every example goes through the real "From text" parser, and every scene
// type of the engine must be documented or listed below. RULES.md: a new scene type must work from text.
const fs = require("fs"), path = require("path"); const { NS } = require("./harness");

// Types the parser can create but the guide does not explain yet (part 2). This list may only shrink.
const PENDING = ["winscreen", "winanatomy", "winkeys", "winpath", "windialog", "devices", "features", "download",
  "kinetic", "logoreveal", "pricing", "reviews", "platforms", "launch", "component", "resistorcode", "circuit",
  "ohm", "scope", "gates", "meter", "pinout", "breadboard", "symbols", "prefixes"];
// Older types that cannot be written as text. Adding to this list needs the owner's approval.
const NOT_FROM_TEXT = ["split", "mindmap", "verse", "timer", "canvas", "profile", "gallery", "reveal", "clip"];

const guide = fs.readFileSync(path.join(__dirname, "../../docs/SCENE_SYNTAX.md"), "utf8").replace(/\r/g, "");
const documented = new Set(), errors = [];
for (const [, types, text] of guide.matchAll(/^````nigar types=(\S+)\n([\s\S]*?)^````$/gm)) {
  const got = NS.outline.parse(text).map((s) => s.type), want = types.split(",");
  if (got.join() !== want.join()) errors.push(`example expects ${want} but the parser gives ${got}`);
  want.forEach((t) => documented.add(t));
}
for (const type of Object.keys(NS.SCENES)) {
  const places = [documented.has(type), PENDING.includes(type), NOT_FROM_TEXT.includes(type)].filter(Boolean).length;
  if (places !== 1) errors.push(`scene type "${type}": document it in docs/SCENE_SYNTAX.md with an example (found in ${places} lists)`);
}
errors.forEach((e) => console.error(e));
console.log(`scene syntax: ${documented.size} documented, ${PENDING.length} pending, ${NOT_FROM_TEXT.length} without text form, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
