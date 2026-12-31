// renders the promo-kit scenes to PNGs in out/ (visual check) and fails on any exception
const fs = require("fs"); fs.mkdirSync("out", { recursive: true });
const { NS, createCanvas } = require("./harness");
const [,, lang = "fa", theme = "porcelain", W = "1280", H = "720", times = "0.5,0.9"] = process.argv;
const S = (type, data) => NS.normScene({ type, data });
const TX = { fa: { app: "نیگار استودیو", sub: "ساخت فیلم آموزشی و تبلیغاتی در چند دقیقه", f: ["سریع", "امن", "زیبا", "آفلاین", "سه‌زبانه", "رایگان"], fd: ["خروجی در چند ثانیه", "داده‌ها روی دستگاه شما", "قالب‌های آماده", "بدون اینترنت", "فارسی، کوردی، انگلیسی", "بدون محدودیت"], cap: "اپلیکیشن را همه‌جا ببرید" },
  en: { app: "Nigar Studio", sub: "Make tutorial and promo videos in minutes", f: ["Fast", "Private", "Beautiful", "Offline", "3 languages", "Free"], fd: ["Export in seconds", "Data stays on your device", "Ready-made templates", "No internet needed", "Persian, Kurdish, English", "No limits"], cap: "Take your app everywhere" } }[lang] || {};
const X = { fa: { kin: ["ایده‌ات را **زنده** کن", "ساده", "سریع", "**نیگار استودیو**"], pn: ["رایگان", "حرفه‌ای", "تیمی"], pf: "فیلم نامحدود\nخروجی HD\nپشتیبانی", q: ["بهترین ابزار ساخت ویدیوی آموزشی که دیده‌ام؛ ساده و سریع.", "با چند کلیک تبلیغ برنامه‌ام آماده شد."], who: ["سارا احمدی", "علی رضایی"], role: ["مدرس", "توسعه‌دهنده"], cnt: "+۱۰ هزار کاربر", soon: "به زودی", out: "همین حالا!", sub: "برای اندروید، ویندوز و لینوکس", tag: "ساخت فیلم در چند دقیقه" },
  en: { kin: ["Turn your idea **alive**", "Simple", "Fast", "**Nigar Studio**"], pn: ["Free", "Pro", "Team"], pf: "Unlimited videos\nHD export\nSupport", q: ["The best tool I have used for tutorial videos; simple and fast.", "My app promo was ready in a few clicks."], who: ["Sara Ahmadi", "Ali Rezaei"], role: ["Teacher", "Developer"], cnt: "10k+ users", soon: "Coming soon", out: "Out now!", sub: "For Android, Windows and Linux", tag: "Make videos in minutes" } }[lang] || {};
const ic = ["⚡", "🔒", "🎨", "📴", "🌍", "🎁"];
const scenes = {
  phone: S("devices", { title: TX.app, device: "phone", platform: "android", caption: TX.cap }),
  laptop: S("devices", { title: TX.app, device: "laptop", platform: "none", caption: TX.cap }),
  win: S("devices", { title: TX.app, device: "desktop", platform: "windows" }),
  linux: S("devices", { title: TX.app, device: "desktop", platform: "linux" }),
  multi: S("devices", { title: TX.app, device: "multi", platform: "android", caption: TX.cap }),
  tablet: S("devices", { device: "tablet", platform: "none" }),
  feat6: S("features", { title: TX.app, items: TX.f.map((t, i) => ({ i: ic[i], t, s: TX.fd[i] })) }),
  feat3: S("features", { title: TX.app, items: TX.f.slice(0, 3).map((t, i) => ({ i: ic[i], t, s: TX.fd[i] })) }),
  dl: S("download", { app: TX.app, sub: TX.sub, android: true, windows: true, linux: true, ver: "1.9.0", url: "nigar.example.com" }),
  dl5: S("download", { app: TX.app, sub: TX.sub, android: true, windows: true, linux: true, mac: true, web: true, url: "nigar.example.com" }),
  kin: S("kinetic", { lines: X.kin, style: "mix" }),
  logo: S("logoreveal", { name: TX.app, tagline: X.tag }),
  price: S("pricing", { title: TX.app, cur: "$", plans: [{ n: X.pn[0], p: "0", per: "", f: X.pf, hot: false }, { n: X.pn[1], p: "9", per: lang === "en" ? "mo" : "ماه", f: X.pf, hot: true }, { n: X.pn[2], p: "29", per: lang === "en" ? "mo" : "ماه", f: X.pf, hot: false }] }),
  rev: S("reviews", { title: TX.app, rating: 4.8, count: X.cnt, items: [0, 1].map((i) => ({ q: X.q[i], who: X.who[i], role: X.role[i] })) }),
  hub: S("platforms", { title: TX.cap, app: TX.app, android: true, windows: true, linux: true, mac: true, web: true }),
  launch: S("launch", { title: X.soon, count: 3, reveal: X.out, sub: X.sub, url: "nigar.example.com" }),
};
(async () => {
  const w = +W, h = +H, P = NS.DEFAULT_PROJECT(); P.lang = lang; P.theme = { id: theme, over: {} }; P.format = { w, h, fps: 30 };
  let bad = 0;
  for (const k of Object.keys(scenes)) {
    P.scenes = [scenes[k]]; const C = NS.compile(P), it = C.items[0], cues = NS.cues ? 0 : 0;
    for (const tt of times.split(",")) {
      const cv = createCanvas(w, h), ctx = cv.getContext("2d"); const t = tt === "end" ? it.dur - 0.3 : tt === "key" ? NS.keyTime(it) : +tt * it.dur;
      try { NS.renderFrame(ctx, C, t, { W: w, H: h }); } catch (e) { bad++; console.log("FAIL", k, tt, e.message); continue; }
      fs.writeFileSync(`out/promo-${lang}-${theme}-${k}-${tt}.png`, cv.toBuffer("image/png"));
    }
    process.stdout.write(`${k}(${it.dur.toFixed(1)}s) `);
  }
  console.log(bad ? `\nFAILED ${bad}` : "\nok"); process.exit(bad ? 1 : 0);
})();
