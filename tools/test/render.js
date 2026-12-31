const fs = require("fs"); fs.mkdirSync("out", { recursive: true }); const { NS, createCanvas } = require("./harness");
const [,, lang = "fa", theme = "porcelain", only = "", W = "1280", H = "720"] = process.argv;
const S = (type, data, extra = {}) => NS.normScene(Object.assign({ type, data }, extra));
const T = {
 fa: { title: ["یادگیری **ماشین** از صفر", "یک سفر ساده و تصویری به دنیای هوش مصنوعی", "مدرس: سارا احمدی"], bullets: ["سه اصل مهم", ["یادگیری از داده‌ها", "الگوها را پیدا می‌کند", "پیش‌بینی می‌کند"]], text: "هر مدل فقط به اندازه‌ی **داده‌هایی** که دیده است ==هوشمند== است و اگر داده بد باشد نتیجه هم بد می‌شود.", quote: ["آنچه را که نمی‌توانی اندازه بگیری، نمی‌توانی بهبود بدهی.", "پیتر دراکر", "استاد مدیریت"], term: ["الگوریتم", "al-go-ri-tm", "اسم", "دنباله‌ای از گام‌های دقیق برای حل یک مسئله.", "دستور پخت یک غذا هم یک الگوریتم است.", "کلمه از نام خوارزمی گرفته شده."], compare: ["نظارت‌شده در برابر بی‌نظارت", "نظارت‌شده", ["داده‌ی برچسب‌دار", "دقت بالا", "نیازمند هزینه"], "بی‌نظارت", ["بدون برچسب", "کشف الگو", "تفسیر سخت‌تر"]], steps: ["چرخه‌ی پروژه", [["جمع‌آوری","داده‌ها را گرد بیاورید"],["آموزش","مدل را آموزش دهید"],["ارزیابی","دقت را بسنجید"],["استقرار","مدل را منتشر کنید"]]], stat: ["نتایج یک نگاه", [[87,"","%","دقت مدل","🎯"],[12,"","ms","زمان پاسخ","⚡"],[1500,"+","","کاربر فعال","👥"]]], chart: ["رشد فروش فصلی", ["بهار","تابستان","پاییز","زمستان"], [["۱۴۰۳",[30,55,42,70]],["۱۴۰۴",[40,60,66,95]]]], quiz: ["کدام یک نوعی یادگیری ماشین است؟", ["نظارت‌شده","پخت‌وپز","نقاشی","خیاطی"], 0] },
 ku: { title: ["فێربوونی **ئامێر** لە سفرەوە", "گەشتێکی ئاسان بۆ جیهانی ژیریی دەستکرد", "مامۆستا: سارا ئەحمەد"], bullets: ["سێ بنەمای گرنگ", ["فێربوون لە داتاکان", "ڕێبازەکان دەدۆزێتەوە", "پێشبینی دەکات"]], text: "هەر مۆدێلێک تەنها بەقەد **داتاکان** ==ژیرە== کە دیویەتی.", quote: ["ئەوەی ناتوانی بیپێوی، ناتوانی باشی بکەیت.", "پیتەر دراکەر", "مامۆستا"], term: ["ئەلگۆریتم", "al-go-ri-tm", "ناو", "زنجیرەیەک هەنگاوی ورد بۆ چارەسەرکردنی کێشەیەک.", "ڕێچکەی ئامادەکردنی خواردنێک ئەلگۆریتمە.", "وشەکە لە ناوی خوارزمی وەرگیراوە."], compare: ["چاودێریکراو و بێ چاودێری", "چاودێریکراو", ["داتای لەیبڵکراو", "ورتەی بەرز", "تێچووی زۆر"], "بێ چاودێری", ["بێ لەیبڵ", "دۆزینەوەی ڕێباز", "لێکدانەوەی سەختتر"]], steps: ["خولی پڕۆژە", [["کۆکردنەوە","داتا کۆبکەرەوە"],["ڕاهێنان","مۆدێل ڕابهێنە"],["هەڵسەنگاندن","ورتە بپێوە"],["بڵاوکردنەوە","مۆدێل بڵاوبکەرەوە"]]], stat: ["ئەنجامەکان", [[87,"","%","ورتەی مۆدێل","🎯"],[12,"","ms","کاتی وەڵام","⚡"],[1500,"+","","بەکارهێنەری چالاک","👥"]]], chart: ["گەشەی فرۆشتن", ["بەهار","هاوین","پایز","زستان"], [["٢٠٢٤",[30,55,42,70]],["٢٠٢٥",[40,60,66,95]]]], quiz: ["کامیان جۆرێکی فێربوونی ئامێرە؟", ["چاودێریکراو","چێشتلێنان","نیگارکێشان","دروومان"], 0] },
 en: { title: ["Machine **Learning** from Scratch", "A simple visual journey into artificial intelligence", "Instructor: Sara Ahmadi"], bullets: ["Three key principles", ["Learn from data", "Find the patterns", "Predict the future"]], text: "A model is only as ==smart== as the **data** it has seen. Bad data in, bad results out.", quote: ["What you cannot measure, you cannot improve.", "Peter Drucker", "Management thinker"], term: ["Algorithm", "AL-guh-rith-um", "noun", "A precise sequence of steps for solving a problem.", "A cooking recipe is an algorithm too.", "Named after the mathematician al-Khwarizmi."], compare: ["Supervised vs Unsupervised", "Supervised", ["Labeled data", "High accuracy", "Costly to label"], "Unsupervised", ["No labels", "Finds structure", "Harder to interpret"]], steps: ["The project cycle", [["Collect","Gather the data"],["Train","Fit the model"],["Evaluate","Measure accuracy"],["Deploy","Ship the model"]]], stat: ["Results at a glance", [[87,"","%","Model accuracy","🎯"],[12,"","ms","Response time","⚡"],[1500,"+","","Active users","👥"]]], chart: ["Quarterly sales growth", ["Spring","Summer","Autumn","Winter"], [["2024",[30,55,42,70]],["2025",[40,60,66,95]]]], quiz: ["Which one is a type of machine learning?", ["Supervised","Cooking","Painting","Sewing"], 0] },
}[lang];
const scenes = {
 title: S("title", { title: T.title[0], sub: T.title[1], meta: T.title[2] }),
 section: S("section", { title: T.bullets[0], sub: T.title[1] }),
 bullets: S("bullets", { title: T.bullets[0], style: "numbers", items: T.bullets[1].map((t) => ({ t, s: "" })) }),
 bulletsCards: S("bullets", { title: T.bullets[0], style: "cards", items: T.bullets[1].map((t, i) => ({ t, s: T.title[1], i: ["🧠","📊","🔮"][i] })) }),
 text: S("text", { head: T.bullets[0], body: T.text, mode: "plain" }),
 statement: S("text", { body: T.text, mode: "statement" }),
 quote: S("quote", { text: T.quote[0], who: T.quote[1], role: T.quote[2] }),
 term: S("term", { term: T.term[0], pron: T.term[1], kind: T.term[2], def: T.term[3], example: T.term[4], extra: T.term[5] }),
 compare: S("compare", { title: T.compare[0], a: { h: T.compare[1], items: T.compare[2] }, b: { h: T.compare[3], items: T.compare[4] } }),
 steps: S("steps", { title: T.steps[0], steps: T.steps[1].map(([h, d]) => ({ h, d })) }),
 timeline: S("timeline", { title: T.steps[0], events: T.steps[1].map(([h, d], i) => ({ when: "20" + (20 + i), h, d })) }),
 stats: S("stats", { title: T.stat[0], style: "big", items: T.stat[1].map(([v, pre, suf, l, i]) => ({ v, pre, suf, l, i })) }),
 statsRing: S("stats", { title: T.stat[0], style: "ring", items: T.stat[1].slice(0, 3).map(([v, pre, suf, l, i]) => ({ v: Math.min(v, 100), pre, suf, l, i })) }),
 column: S("chart", { title: T.chart[0], type: "column", labels: T.chart[1], series: T.chart[2].map(([name, values]) => ({ name, values })) }),
 line: S("chart", { title: T.chart[0], type: "line", labels: T.chart[1], series: T.chart[2].map(([name, values]) => ({ name, values })) }),
 donut: S("chart", { title: T.chart[0], type: "donut", labels: T.chart[1], series: [{ name: "", values: [30, 20, 25, 25] }], unit: "" }),
 bar: S("chart", { title: T.chart[0], type: "bar", labels: T.chart[1], series: [T.chart[2][0]].map(([name, values]) => ({ name, values })) }),
 table: S("table", { title: T.chart[0], head: ["", ...T.chart[1].slice(0, 2)], rows: [[T.chart[2][0][0], "30", "55"], [T.chart[2][1][0], "40", "60"]] }),
 code: S("code", { title: "model.py", lang: "python", code: "from sklearn import tree\n\nX = [[0, 0], [1, 1]]\ny = [0, 1]\nclf = tree.DecisionTreeClassifier()\nclf = clf.fit(X, y)  # train\nprint(clf.predict([[2., 2.]]))", hl: "6" }),
 formula: S("formula", { title: T.bullets[0], lines: [{ t: "y = w_1 x_1 + w_2 x_2 + b" }, { t: "E = (1/2) * sum((y - t)^2)", note: "" }, { t: "x = (-b +- sqrt(b^2 - 4ac)) / (2a)" }] }),
 quiz: S("quiz", { q: T.quiz[0], opts: T.quiz[1], ans: T.quiz[2], time: 4, expl: T.text }),
 mindmap: S("mindmap", { center: T.title[0].replace(/\*/g, ""), branches: T.bullets[1].map((t) => ({ t, kids: [T.steps[1][0][0], T.steps[1][1][0]] })).concat([{ t: T.steps[1][2][0], kids: [T.steps[1][3][0]] }]) }),
 verse: S("verse", { title: T.bullets[0], poet: T.quote[1], lines: T.bullets[1].map((t) => ({ t, tr: T.title[1] })) }),
 timer: S("timer", { title: T.bullets[0], sub: T.title[1], secs: 30 }),
 outro: S("outro", { title: lang === "en" ? "Thank you!" : lang === "ku" ? "سوپاس!" : "ممنون!", sub: T.title[1], lines: ["nigar.studio/learn", "@sara"], handle: "@sara_ai" }),
 image: S("image", { asset: 1, fit: "cover", title: T.title[0], caption: T.title[1] }),
 split: S("split", { asset: 1, head: T.bullets[0], body: T.text, points: T.bullets[1] }),
 cards: S("cards", { title: T.bullets[0], items: T.bullets[1].map((h, i) => ({ i: ["🧠","📊","🔮"][i], h, d: T.title[1] })) }),
 canvas: S("canvas", { els: [Object.assign(NS.canvasEl("shape"), { x: 10, y: 15, w: 35, h: 70 }), Object.assign(NS.canvasEl("text"), { x: 52, y: 25, w: 40, h: 40, text: T.title[0], fs: 8, al: "start" }), Object.assign(NS.canvasEl("emoji"), { x: 20, y: 35, w: 15, h: 25, text: "🚀" })] }),
 bits: S("bits", { value: 165, width: 8 }),
 bits32: S("bits", { value: 3232235777, width: 32, dotted: true }),
 bitsneg: S("bits", { value: -5, width: 8, signed: true }),
 divide: S("bits", { mode: "divide", value: 165, base: 2 }),
 dividehex: S("bits", { mode: "divide", value: 3054, base: 16 }),
 btext: S("bits", { mode: "text", text: "Hi س" }),
 er: S("er", { title: T.bullets[0], code: NS.IT.er.shop }),
 demo: S("demo", { title: T.bullets[0] }),
 clip: S("clip", { title: T.bullets[0] }),
 winscreen: S("winscreen", { title: T.bullets[0] }), winanatomy: S("winanatomy", { title: T.bullets[0] }), winkeys: S("winkeys", { title: T.bullets[0] }), winpath: S("winpath", { title: T.bullets[0] }), windialog: S("windialog", {}),
 erschool: S("er", { code: NS.IT.er.school }),
 flow: S("flow", { title: T.steps[0], code: NS.IT.flow("login", lang), follow: true }),
 flowloop: S("flow", { code: NS.IT.flow("loop", lang) }),
 flowreq: S("flow", { code: NS.IT.flow("request", lang), dir: "LR" }),
 network: S("network", { title: T.bullets[0], code: "pc1[laptop|Laptop] --- ap[ap|Wi-Fi]\nphone[phone|Phone] --- ap\nap --- router[router|Router]\nrouter ==> net[cloud|Internet]\nnet --- web[server|Web server]\nnet --- db[db|Database]" }),
 sequence: S("sequence", { title: "HTTP", code: "autonumber\nBrowser -> Server: GET /index.html\nNote over Server: Finds the file\nServer --> Browser: 200 OK (HTML)\nBrowser -> Server: GET /style.css\nServer --> Browser: 200 OK (CSS)" }),
 terminal: S("terminal", {}),
 tree: S("filetree", { title: "Django", code: NS.IT.trees.django }),
 layers: S("layers", {}),
 diff: S("code", { title: "app.py", lang: "diff", code: "@@ -1,4 +1,5 @@\n def greet(name):\n-    print('Hello ' + name)\n+    message = f'Hello {name}!'\n+    print(message)\n     return None" }),
 profile: S("profile", { asset: 1, name: T.quote[1], role: T.quote[2], bio: T.title[1], handle: "@sara_ai" }),
 gallery: S("gallery", { title: T.bullets[0], items: [1, 1, 1].map((a, i) => ({ asset: a, caption: T.bullets[1][i] })) }),
 chat: S("chat", { title: T.bullets[0], items: [{ side: "a", text: T.title[0] }, { side: "b", text: T.title[1] }, { side: "a", text: T.quiz[0] }] }),
 reveal: S("reveal", { title: T.bullets[0], before: { asset: 1, label: lang === "en" ? "Before" : lang === "ku" ? "پێش" : "قبل" }, after: { asset: 1, label: lang === "en" ? "After" : lang === "ku" ? "پاش" : "بعد" } }),
};
(async () => {
  const keys = only ? only.split(",") : Object.keys(scenes);
  const w = +W, h = +H;
  await NS.img.load(1);
  const P = NS.DEFAULT_PROJECT(); P.lang = lang; P.theme = { id: theme, over: {} }; P.format = { w, h, fps: 30 };
  for (const k of keys) {
    P.scenes = [scenes[k]]; const C = NS.compile(P), it = C.items[0];
    const cv = createCanvas(w, h), ctx = cv.getContext("2d");
    const t = NS.keyTime(it); NS.renderFrame(ctx, C, k === "quiz" ? it.dur - 1.2 : t, { W: w, H: h });
    fs.writeFileSync(`out/${lang}-${theme}-${k}.png`, cv.toBuffer("image/png"));
    process.stdout.write(`${k}(${it.dur.toFixed(1)}s) `);
  }
  console.log("\nok");
})().catch((e) => { console.error(e); process.exit(1); });
