const fs=require("fs"); const { NS, createCanvas } = require("./harness");
(async()=>{
  let bad=0;
  for (const lang of ["fa","ku","en"]) for (const t of NS.TEMPLATES) {
    const P = NS.fromTemplate(t.id, lang); const C = NS.compile(P);
    const types = C.items.map(i=>i.s.type);
    if (C.items.length < 3) { console.log("TOO FEW", t.id, lang, types); bad++; }
    if (lang==="fa") console.log(t.id.padEnd(9), C.items.length, "scenes", C.total.toFixed(0)+"s", types.join(","));
    // render first, middle, last frames to be sure nothing throws
    const W=480,H=P.format.h>P.format.w?854:270; const cv=createCanvas(W,H), cx=cv.getContext("2d");
    for (const f of [0.1,0.5,0.9]) NS.renderFrame(cx,C,C.total*f,{W,H});
    if (lang==="fa" || t.id==="short") { P.format={w:W,h:H}; const it=C.items[Math.min(2,C.items.length-1)]; NS.renderFrame(cx,C,NS.keyTime(it),{W,H}); fs.writeFileSync(`out/tpl-${lang}-${t.id}.png`, cv.toBuffer("image/png")); }
  }
  console.log(bad? "FAIL":"templates ok");
  // outline round trip
  const P = NS.fromTemplate("concept","en"); const txt = NS.outline.stringify(P); const back = NS.outline.parse(txt);
  console.log("roundtrip", P.scenes.length, "->", back.length, back.map(s=>s.type).join(","));
  // zip writer
  const X = NS.exp; require("fs"); global.Blob = global.Blob || require("buffer").Blob;
})();
