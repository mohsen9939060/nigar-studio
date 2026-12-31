// Caption timing tests (pure logic, no browser): node captions.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const { NS } = require("./harness");
vm.runInThisContext(fs.readFileSync(path.join(__dirname, "../../studio/static/studio/js/engine/audio.js"), "utf8"), { filename: "audio.js" });
let failed = 0; const ok = (name, c, x = "") => { console.log((c ? "  ✔ " : "  ✘ ") + name + (x ? "  " + x : "")); if (!c) failed++; };
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
const A = NS.audio;

// ---- capBreak: long sentences are cut at clauses, then at words
const long = "وقتی داده‌ها را جمع‌آوری می‌کنیم، باید مطمئن شویم که تمیز و کامل هستند، وگرنه مدل نتیجه‌ی اشتباه یاد می‌گیرد و همه‌ی تلاش ما بی‌فایده می‌شود.";
const parts = NS.capBreak(long);
ok("long sentence is split", parts.length >= 2 && parts.every((p) => p.length <= 90), parts.map((p) => p.length).join("+"));
ok("split keeps every word", parts.join(" ") === long);
ok("short sentence stays whole", NS.capBreak("سلام دنیا.").length === 1);
const noSpaceLong = "word ".repeat(40).trim(); ok("no-punctuation text splits at spaces", NS.capBreak(noSpaceLong).length >= 2);

// ---- capPlan: proportional timing, merging, short windows
const three = NS.capPlan("First one is here. Second sentence is a little bit longer than the first. Third.", 10, 22);
ok("3 sentences → cues cover the window exactly", three.length >= 2 && near(three[0].start, 10, 1e-9) && near(three[three.length - 1].end, 22, 1e-9));
ok("cues are contiguous and ordered", three.every((c, i) => i === 0 || near(c.start, three[i - 1].end, 1e-9)) && three.every((c) => c.end > c.start));
ok("longer sentence gets more time", (three[1].end - three[1].start) > (three[0].end - three[0].start));
ok("window < 2.5s → one cue", NS.capPlan("One. Two. Three.", 0, 2).length === 1);
const tiny = NS.capPlan("A. B. C. D. E. F.", 0, 4.2);
ok("tiny pieces are merged to ≥ ~1s each", tiny.length < 6 && tiny.every((c) => c.end - c.start >= 0.95), tiny.map((c) => (c.end - c.start).toFixed(2)).join(","));
ok("empty text → no cues", NS.capPlan("   ", 0, 5).length === 0);

// ---- pause snapping
const two = "This is the first sentence of the pair. This is the second sentence of the pair.";
const plain = NS.capPlan(two, 0, 10), snapped = NS.capPlan(two, 0, 10, [{ t: 2, d: 0.3 }, { t: 5.8, d: 0.6 }]);
ok("without pauses the boundary is proportional", near(plain[0].end, 5, 0.3), plain[0].end.toFixed(2));
ok("boundary snaps to the real pause", near(snapped[0].end, 5.8, 1e-9) && near(snapped[1].start, 5.8, 1e-9), snapped[0].end.toFixed(2));
const far = NS.capPlan(two, 0, 10, [{ t: 9, d: 1 }]); ok("a pause that is far away is ignored", near(far[0].end, plain[0].end, 1e-9));

// ---- speechInfo on a synthetic signal
const sr = 8000, seg = (sec, amp) => Float32Array.from({ length: Math.round(sec * sr) }, (_, i) => amp * Math.sin((2 * Math.PI * 220 * i) / sr));
const cat = (...a) => { const out = new Float32Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; a.forEach((x) => { out.set(x, o); o += x.length; }); return out; };
const sig = cat(seg(0.5, 0), seg(1, 0.5), seg(0.1, 0), seg(0.4, 0.5), seg(0.6, 0), seg(1, 0.5), seg(0.3, 0));
const info = A.speechInfo({ getChannelData: () => sig, sampleRate: sr, duration: sig.length / sr });
ok("speech starts after the leading silence", near(info.s, 0.5, 0.05), info.s.toFixed(2));
ok("speech ends before the trailing silence", near(info.e, 3.6, 0.05), info.e.toFixed(2));
ok("only the real pause is found (0.1s gap ignored)", info.pauses.length === 1 && near(info.pauses[0].t, 2.3, 0.08) && near(info.pauses[0].d, 0.6, 0.06), JSON.stringify(info.pauses));
const silent = A.speechInfo({ getChannelData: () => new Float32Array(8000), sampleRate: 8000, duration: 1 }); ok("pure silence does not crash", silent.pauses.length === 0);

// ---- captionCues on a compiled project
const mk = (extra) => NS.normScene(Object.assign({ type: "text", data: { body: "x" }, narr: "First sentence is here. Second sentence follows it closely. And a third one ends it." }, extra));
const build = (scenes) => NS.compile(Object.assign(NS.DEFAULT_PROJECT(), { scenes }));
let C = build([mk({ audio: { asset: 7, dur: 6, fit: true, offset: 0, vol: 1 } })]), it = C.items[0];
A.info.clear(); A.ver = 0; let cues = NS.captionCues(C);
ok("with a known duration, cues follow the voice window", near(cues[0].start, it.start + 0.15) && near(cues[cues.length - 1].end, it.start + 0.15 + 6) && cues[cues.length - 1].end < it.end, `${cues[0].start.toFixed(2)}–${cues[cues.length - 1].end.toFixed(2)} (scene ${it.end.toFixed(2)})`);
A.info.set(7, { s: 0.4, e: 5.2, pauses: [{ t: 3.7, d: 0.5 }, { t: 3.0, d: 0.25 }] }); A.ver++;
cues = NS.captionCues(C);
ok("memo is refreshed when the audio analysis arrives", near(cues[0].start, it.start + 0.15 + 0.4 - 0.08) && near(cues[cues.length - 1].end, it.start + 0.15 + 5.2 + 0.12), `${cues[0].start.toFixed(2)}–${cues[cues.length - 1].end.toFixed(2)}`);
ok("a boundary sits on the detected pause (the mid-sentence one is ignored)", cues.some((c) => near(c.start, it.start + 0.15 + 3.7, 1e-6)) && !cues.some((c) => near(c.start, it.start + 0.15 + 3.0, 1e-6)), cues.map((c) => c.start.toFixed(2)).join(" | "));
ok("repeat calls are cached (same array)", NS.captionCues(C) === cues);
A.info.clear(); A.ver = 0;
C = build([mk({}), mk({})]); cues = NS.captionCues(C);
ok("no audio → old behaviour (scene minus 0.3s margins)", near(cues[0].start, C.items[0].start + 0.3) && near(cues[cues.length - 1].end, C.items[1].end - 0.3));
const srt = NS.toSRT(C); ok("SRT is well formed", /^1\n\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}\n/.test(srt));

console.log(failed ? "\nFAILED: " + failed : "\nALL CAPTION CHECKS PASSED"); process.exit(failed ? 1 : 0);
