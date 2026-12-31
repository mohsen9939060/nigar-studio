/* Nigar Studio — starter templates (written in the outline syntax, in three languages) */
(function () {
  "use strict";
  const NS = window.NS, N = NS.N;
  const T = (id, icon, n, d, o) => ({ id, icon, n, d, tag: o.tag, theme: o.theme, format: o.format || "yt1080", music: o.music || "calm", tx: o.tx, src: o.src });
  NS.TEMPLATES = [
    T("concept", "💡", N("توضیح یک مفهوم", "ڕوونکردنەوەی چەمکێک", "Explain a concept"), N("تعریف، مراحل، مقایسه و آزمون کوتاه", "پێناسە، هەنگاو، بەراورد و تاقیکردنەوە", "Definition, steps, comparison, mini quiz"), {
      theme: "porcelain", music: "inspire", src: {
        fa: `# فتوسنتز چطور کار می‌کند؟\nراز غذاسازی گیاهان در چند دقیقه\n// سلام! امروز می‌خواهیم ببینیم گیاهان چطور از نور خورشید غذا می‌سازند.\n\n## فتوسنتز\nفتوسنتز :: فرایندی که گیاه با نور، آب و دی‌اکسید کربن قند و اکسیژن می‌سازد.\nمثل یک آشپزخانه‌ی کوچک سبز در هر برگ.\n// فتوسنتز یعنی غذاسازی با نور.\n\n## سه گام اصلی\n1. جذب نور — کلروفیل نور خورشید را می‌گیرد\n2. تبدیل — آب و CO2 به قند تبدیل می‌شوند\n3. آزادسازی — اکسیژن وارد هوا می‌شود\n// این فرایند در سه گام ساده اتفاق می‌افتد.\n\n## روز در برابر شب\n- فتوسنتز فعال است\n- اکسیژن تولید می‌شود\n- انرژی ذخیره می‌شود\n---\n- فتوسنتز متوقف است\n- تنفس ادامه دارد\n- انرژی مصرف می‌شود\n\n##\n$$ 6CO_2 + 6H_2O -> C_6H_12O_6 + 6O_2\n// معادله‌ی کلی فتوسنتز را ببینید.\n\n##\n?? کدام گاز در فتوسنتز آزاد می‌شود؟\n- دی‌اکسید کربن\n- *اکسیژن\n- نیتروژن\n- هیدروژن\n\n# ممنون که تماشا کردید!\nلایک و اشتراک فراموش نشه`,
        ku: `# فۆتۆسێنتێز چۆن کار دەکات؟\nنهێنی خۆراکدروستکردنی ڕووەکەکان بە چەند خولەکێک\n// سڵاو! ئەمڕۆ دەبینین ڕووەکەکان چۆن لە تیشکی خۆر خۆراک دروست دەکەن.\n\n## فۆتۆسێنتێز\nفۆتۆسێنتێز :: پرۆسەیەک کە ڕووەک بە تیشک، ئاو و کاربۆن دایئۆکسید شەکر و ئۆکسجین دروست دەکات.\nوەک چێشتخانەیەکی بچووکی سەوز لە هەر گەڵایەکدا.\n// فۆتۆسێنتێز واتە خۆراکدروستکردن بە تیشک.\n\n## سێ هەنگاوی سەرەکی\n1. هەڵمژینی تیشک — کلۆرۆفیل تیشکی خۆر دەگرێت\n2. گۆڕین — ئاو و CO2 دەبن بە شەکر\n3. بەردانەوە — ئۆکسجین دەچێتە هەوا\n// ئەم پرۆسەیە بە سێ هەنگاوی ئاسان ڕوودەدات.\n\n## ڕۆژ بەرانبەر شەو\n- فۆتۆسێنتێز چالاکە\n- ئۆکسجین دروست دەبێت\n- وزە کۆدەبێتەوە\n---\n- فۆتۆسێنتێز ڕاوەستاوە\n- هەناسەدان بەردەوامە\n- وزە بەکاردێت\n\n##\n?? کامە گاز لە فۆتۆسێنتێزدا بەردەدرێت؟\n- کاربۆن دایئۆکسید\n- *ئۆکسجین\n- نایتڕۆجین\n- هایدرۆجین\n\n# سوپاس بۆ تەماشاکردن!\nلایک و سەبسکرایب لە بیر نەچێت`,
        en: `# How Does Photosynthesis Work?\nThe secret of plant food in a few minutes\n// Hi! Today we'll see how plants make food out of sunlight.\n\n## Photosynthesis\nPhotosynthesis :: The process where plants turn light, water and carbon dioxide into sugar and oxygen.\nLike a tiny green kitchen inside every leaf.\n// Photosynthesis simply means making food with light.\n\n## Three main steps\n1. Absorb light — chlorophyll captures sunlight\n2. Convert — water and CO2 become sugar\n3. Release — oxygen goes into the air\n// It all happens in three simple steps.\n\n## Day vs Night\n- Photosynthesis is active\n- Oxygen is produced\n- Energy is stored\n---\n- Photosynthesis stops\n- Respiration continues\n- Energy is used\n\n## Equation\n$$ 6CO_2 + 6H_2O -> C_6H_12O_6 + 6O_2\n// Here is the overall equation.\n\n## Quiz\n?? Which gas is released during photosynthesis?\n- Carbon dioxide\n- *Oxygen\n- Nitrogen\n- Hydrogen\n\n# Thanks for watching!\nDon't forget to like and subscribe` } }),
    T("tutorial", "🛠", N("آموزش گام‌به‌گام / کدنویسی", "فێرکاری هەنگاو بە هەنگاو / کۆد", "Step-by-step tutorial / coding"), N("مقدمه، مراحل، کد با تایپ زنده، جمع‌بندی", "پێشەکی، هەنگاو، کۆد، کۆتایی", "Intro, steps, live-typed code, recap"), {
      theme: "slate", music: "tech", src: {
        fa: `# اولین برنامه‌ی پایتون\nدر ۳ دقیقه از صفر شروع کن\n\n## در این ویدیو یاد می‌گیرید\n- نصب و اجرای پایتون\n- نوشتن اولین خط کد\n- استفاده از متغیر\n// در این ویدیو سه چیز یاد می‌گیریم.\n\n## مراحل کار\n1. نصب — پایتون را از سایت رسمی بگیرید\n2. ویرایشگر — یک ویرایشگر ساده باز کنید\n3. اجرا — فایل را ذخیره و اجرا کنید\n\n## اولین کد\n\`\`\`python\nname = "سارا"\nprint("سلام", name)\n\`\`\`\n// متغیر name نام شما را نگه می‌دارد و print آن را چاپ می‌کند.\n\n# تمام!\nتمرین: نام خودتان را چاپ کنید`,
        ku: `# یەکەم پڕۆگرامی پایسۆن\nلە ٣ خولەکدا لە سفرەوە دەست پێبکە\n\n## لەم ڤیدیۆیەدا فێر دەبیت\n- دابەزاندن و کارپێکردنی پایسۆن\n- نووسینی یەکەم دێڕی کۆد\n- بەکارهێنانی گۆڕاو\n// لەم ڤیدیۆیەدا سێ شت فێر دەبین.\n\n## هەنگاوەکان\n1. دابەزاندن — پایسۆن لە ماڵپەڕی فەرمی وەربگرە\n2. دەستکاریکەر — دەستکاریکەرێکی ساکار بکەرەوە\n3. کارپێکردن — فایلەکە پاشەکەوت بکە و کاری پێبکە\n\n## یەکەم کۆد\n\`\`\`python\nname = "Sara"\nprint("Hello", name)\n\`\`\`\n// گۆڕاوی name ناوەکەت هەڵدەگرێت و print چاپی دەکات.\n\n# تەواو!\nڕاهێنان: ناوی خۆت چاپ بکە`,
        en: `# Your First Python Program\nStart from zero in 3 minutes\n\n## What you will learn\n- Install and run Python\n- Write your first line of code\n- Use a variable\n// In this video we learn three things.\n\n## The workflow\n1. Install — get Python from the official site\n2. Editor — open a simple code editor\n3. Run — save the file and run it\n\n## First code\n\`\`\`python\nname = "Sara"\nprint("Hello", name)\n\`\`\`\n// The variable name holds your name and print shows it.\n\n# That's it!\nExercise: print your own name` } }),
    T("lecture", "🎓", N("درس / کلاس", "وانە / پۆل", "Lecture / class"), N("فهرست، بخش‌ها، آمار، نمودار، آزمون", "ڕیزبەندی، بەشەکان، ئامار، هێڵکاری", "Agenda, sections, stats, chart, quiz"), {
      theme: "parchment", music: "calm", src: {
        fa: `# درس جمعیت‌شناسی\nجلسه‌ی اول: رشد جمعیت جهان\n\n## برنامه‌ی امروز\n- جمعیت جهان در یک نگاه\n- روند رشد در صد سال\n- عوامل مؤثر\n- پرسش و پاسخ\n\n# بخش اول\n\n## اعداد کلیدی\n- ۸ میلیارد | جمعیت جهان\n- ۱٫۱% | رشد سالانه\n- ۲۰۵۰ | پیش‌بینی ۹٫۷ میلیارد\n\n## رشد جمعیت جهان (میلیارد)\n@chart line\n| | جمعیت |\n| --- | --- |\n| ۱۹۵۰ | 2.5 |\n| ۱۹۸۰ | 4.4 |\n| ۲۰۰۰ | 6.1 |\n| ۲۰۲۴ | 8.1 |\n\n##\n?? کدام عامل رشد جمعیت را بیشتر می‌کند؟\n- *کاهش مرگ‌ومیر\n- جنگ\n- خشکسالی\n\n# پایان جلسه\nسؤالی دارید؟`,
        ku: `# وانەی دانیشتووانناسی\nوانەی یەکەم: گەشەی دانیشتووانی جیهان\n\n## بەرنامەی ئەمڕۆ\n- دانیشتووانی جیهان بە کورتی\n- ڕەوتی گەشە لە سەد ساڵدا\n- هۆکارەکان\n- پرسیار و وەڵام\n\n# بەشی یەکەم\n\n## ژمارە سەرەکییەکان\n- ٨ ملیار | دانیشتووانی جیهان\n- ١٫١% | گەشەی ساڵانە\n- ٢٠٥٠ | پێشبینی ٩٫٧ ملیار\n\n## گەشەی دانیشتووانی جیهان (ملیار)\n@chart line\n| | دانیشتوو |\n| --- | --- |\n| ١٩٥٠ | 2.5 |\n| ١٩٨٠ | 4.4 |\n| ٢٠٠٠ | 6.1 |\n| ٢٠٢٤ | 8.1 |\n\n##\n?? کام هۆکار گەشەی دانیشتووان زیاتر دەکات؟\n- *کەمبوونەوەی مردن\n- جەنگ\n- وشکەساڵی\n\n# کۆتایی وانە\nپرسیارت هەیە؟`,
        en: `# Demography 101\nLesson 1: World population growth\n\n## Today's plan\n- The world population at a glance\n- A century of growth\n- What drives it\n- Questions\n\n# Part one\n\n## Key numbers\n- 8 billion | World population\n- 1.1% | Yearly growth\n- 2050 | Projected 9.7 billion\n\n## World population (billions)\n@chart line\n| | Population |\n| --- | --- |\n| 1950 | 2.5 |\n| 1980 | 4.4 |\n| 2000 | 6.1 |\n| 2024 | 8.1 |\n\n## Quiz\n?? Which factor increases population growth the most?\n- *Falling death rates\n- War\n- Drought\n\n# End of lesson\nAny questions?` } }),
    T("pitch", "🚀", N("معرفی ایده / محصول", "ناساندنی بیرۆکە / بەرهەم", "Pitch an idea / product"), N("مسئله، راه‌حل، ویژگی‌ها، اعداد، نقشه‌ی راه", "کێشە، چارەسەر، تایبەتمەندی، ژمارە", "Problem, solution, features, numbers, roadmap"), {
      theme: "midnight", music: "epic", src: {
        fa: `# نگار؛ دستیار هوشمند یادگیری\nیادگیری سریع‌تر، تصویری‌تر، لذت‌بخش‌تر\n\n## مسئله\nبیشتر آموزش‌ها **خسته‌کننده** هستند و ساختن ویدیوی خوب ساعت‌ها طول می‌کشد.\n\n## راه‌حل\nاز یادداشت خام تا ویدیوی حرفه‌ای فقط در **چند دقیقه**.\n\n## چرا نگار؟\n- سریع — از متن تا ویدیو در چند دقیقه — تولید خودکار صحنه‌ها از یادداشت شما\n- زیبا — طراحی حرفه‌ای با ۱۸ تم — هر ارائه شبیه کار یک طراح است\n- سه‌زبانه — فارسی، کردی و انگلیسی — راست‌به‌چپ و چپ‌به‌راست بی‌نقص\n\n## اعداد\n- ۱۰x | سریع‌تر از ساخت دستی\n- ۲۳ | نوع صحنه\n- ۴K | کیفیت خروجی\n\n## نقشه‌ی راه\n- ۱۴۰۵: نسخه‌ی اول\n- ۱۴۰۶: صدای خودکار\n- ۱۴۰۷: همکاری گروهی\n\n# ممنون!\n@nigar_studio`,
        ku: `# نیگار؛ یارمەتیدەری ژیری فێربوون\nفێربوونی خێراتر، وێنەیی‌تر، چێژبەخشتر\n\n## کێشە\nزۆربەی فێرکارییەکان **بێزارکەرن** و دروستکردنی ڤیدیۆی باش چەند کاتژمێر دەخایەنێت.\n\n## چارەسەر\nلە تێبینی خاوەوە بۆ ڤیدیۆی پیشەیی تەنها لە **چەند خولەکێکدا**.\n\n## بۆچی نیگار؟\n- خێرا — لە دەقەوە بۆ ڤیدیۆ لە چەند خولەکێکدا — دیمەنەکان خۆکارانە دروست دەبن\n- جوان — دیزاینی پیشەیی بە ١٨ ڕووکار — هەر پێشکەشکردنێک وەک کاری دیزاینەرێک دەبێت\n- سێ زمانە — فارسی، کوردی و ئینگلیزی — ڕاست بۆ چەپ و چەپ بۆ ڕاست\n\n## ژمارەکان\n- ١٠x | خێراتر لە دروستکردنی دەستی\n- ٢٣ | جۆری دیمەن\n- 4K | کوالیتی دەرچوون\n\n# سوپاس!\n@nigar_studio`,
        en: `# Nigar — your smart learning studio\nLearn faster, more visually, more joyfully\n\n## The problem\nMost lessons are **boring**, and a good video takes hours to make.\n\n## The solution\nFrom rough notes to a pro video in just **a few minutes**.\n\n## Why Nigar?\n- Fast — from text to video in minutes — scenes are generated from your notes\n- Beautiful — pro design with 18 themes — every talk looks designer-made\n- Three languages — Persian, Kurdish, English — flawless RTL and LTR\n\n## Numbers\n- 10x | faster than manual\n- 23 | scene types\n- 4K | export quality\n\n## Roadmap\n- 2026: first release\n- 2027: auto voice-over\n- 2028: team collaboration\n\n# Thank you!\n@nigar_studio` } }),
    T("short", "📱", N("ویدیوی کوتاه عمودی", "ڤیدیۆی کورتی ستوونی", "Vertical short video"), N("نکته‌ی سریع برای ریلز، شورتس و تیک‌تاک", "ئامۆژگاری خێرا بۆ ڕیڵز و شۆرتس", "Quick tip for Reels, Shorts and TikTok"), {
      theme: "neon", format: "vert", music: "tech", tx: { type: "slideU", dur: 0.5 }, src: {
        fa: `# ۳ ترفند برای تمرکز بیشتر\n\n## ترفند ۱\n**۲۵ دقیقه** کار، ۵ دقیقه استراحت\n\n## ترفند ۲\nگوشی را **از دید** دور کن\n\n## ترفند ۳\nهر روز **یک هدف** مهم انتخاب کن\n\n## یک گفت‌وگوی کوتاه\nسارا: راستی تمرکز چطور پیش رفت؟\nعلی: خیلی بهتره، همون سه ترفند رو امتحان کردم!\nسارا: عالیه، ادامه بده 💪\n\n# دنبال کن!\n@nigar_studio`,
        ku: `# ٣ ئامۆژگاری بۆ تێکۆشانی زیاتر\n\n## ١\n**٢٥ خولەک** کار، ٥ خولەک پشوو\n\n## ٢\nمۆبایلەکەت **لە بەرچاو** دووربخەرەوە\n\n## ٣\nهەموو ڕۆژێک **یەک ئامانجی** گرنگ هەڵبژێرە\n\n## گفتوگۆیەکی کورت\nسارا: ڕاستی تمرکزت چۆن بوو؟\nعەلی: زۆر باشتر بوو، هەر سێ ئامۆژگارییەکەم تاقی کردەوە!\nسارا: نایس، بەردەوام بە 💪\n\n# فۆڵۆم بکە!\n@nigar_studio`,
        en: `# 3 Tips to Focus Better\n\n## Tip 1\nWork **25 minutes**, rest 5\n\n## Tip 2\nKeep your phone **out of sight**\n\n## Tip 3\nPick **one big goal** each day\n\n## A quick chat\nSara: Hey, how did the focus thing go?\nAli: Way better, I tried all three tips!\nSara: Love that, keep going 💪\n\n# Follow for more!\n@nigar_studio` } }),
    T("vocab", "🔤", N("درس واژگان / زبان", "وانەی وشە / زمان", "Vocabulary / language lesson"), N("واژه‌ها با تلفظ و مثال، شعر و آزمون", "وشە، نموونە، شیعر و تاقیکردنەوە", "Words with pronunciation and examples, a poem, a quiz"), {
      theme: "tile", music: "oriental", src: {
        fa: `# واژه‌های امروز\nسه واژه‌ی زیبای فارسی\n\n## مهر\nمهر :: محبت، دوستی و همچنین خورشید.\nمهر تو در دل من جاودان است.\n\n## آرمان\nآرمان :: هدف بلند و آرزوی بزرگ.\nآرمان او ساختن دنیایی بهتر بود.\n\n##\n?? «آرمان» به چه معناست؟\n- *هدف بلند\n- غذای سنتی\n- نوعی ساز\n\n# تا واژه‌ی بعدی!`,
        ku: `# وشەکانی ئەمڕۆ\nسێ وشەی جوانی کوردی\n\n## مێهر\nمێهر :: خۆشەویستی، دۆستایەتی.\nمێهری تۆ لە دڵمدا هەمیشەیی دەمێنێتەوە.\n\n## ئاوات\nئاوات :: ئامانجی بەرز و ئارەزووی گەورە.\nئاواتی ئەو دروستکردنی جیهانێکی باشتر بوو.\n\n##\n?? «ئاوات» بە چی دەگەیەنێت؟\n- *ئامانجی بەرز\n- خواردنی نەریتی\n- جۆرە ئامێرێکی مۆسیقا\n\n# تا وشەی داهاتوو!`,
        en: `# Today's Words\nThree beautiful words\n\n## Serendipity\nSerendipity :: Finding something good without looking for it.\nMeeting her was pure serendipity.\n\n## Resilience\nResilience :: The ability to recover quickly from difficulty.\nHer resilience inspired everyone.\n\n## Quiz\n?? What does "resilience" mean?\n- *Bouncing back from difficulty\n- A kind of food\n- A musical instrument\n\n# See you next word!` } }),
    T("history", "🏛", N("تاریخ و خط زمان", "مێژوو و هێڵی کات", "History & timeline"), N("خط زمان، نقل‌قول و نقشه‌ی ذهنی", "هێڵی کات، وتە و نەخشەی بیر", "Timeline, quote and mind map"), {
      theme: "obsidian", music: "warm", src: {
        fa: `# تاریخ چاپ\nاز گوتنبرگ تا امروز\n\n## نقاط عطف\n- 1450: اختراع ماشین چاپ متحرک — گوتنبرگ در آلمان\n- 1605: اولین روزنامه — در استراسبورگ منتشر شد\n- 1870: چاپ ماشینی — تولید انبوه کتاب آغاز شد\n- 2007: کتاب دیجیتال — انقلاب خواندن\n\n## سخن بزرگان\n> کتاب‌ها آینه‌هایی هستند که روح انسان را نشان می‌دهند. — ویرجینیا وولف\n\n# پایان`,
        ku: `# مێژووی چاپ\nلە گوتنبێرگەوە تا ئەمڕۆ\n\n## خاڵە گرنگەکان\n- 1450: داهێنانی ئامێری چاپی جووڵاو — گوتنبێرگ لە ئەڵمانیا\n- 1605: یەکەم ڕۆژنامە — لە ستراسبۆرگ بڵاوکرایەوە\n- 1870: چاپی ماشێنی — بەرهەمهێنانی بەکۆمەڵی کتێب دەستی پێکرد\n- 2007: کتێبی دیجیتاڵ — شۆڕشی خوێندنەوە\n\n## وتەی گەورەکان\n> کتێبەکان ئاوێنەن کە ڕۆحی مرۆڤ نیشان دەدەن. — ڤێرجینیا وۆڵف\n\n# کۆتایی`,
        en: `# The History of Printing\nFrom Gutenberg to today\n\n## Milestones\n- 1450: Movable-type press invented — Gutenberg in Germany\n- 1605: The first newspaper — published in Strasbourg\n- 1870: Mechanised printing — mass book production begins\n- 2007: The e-book — a reading revolution\n\n## Words of wisdom\n> Books are mirrors that show the soul of humankind. — Virginia Woolf\n\n# The end` } }),
    T("math", "∑", N("درس ریاضی", "وانەی بیرکاری", "Math lesson"), N("فرمول‌های خوش‌حروف‌چین، مراحل حل و آزمون", "فۆرمول، هەنگاوەکانی چارەسەر و تاقیکردنەوە", "Typeset formulas, solution steps, a quiz"), {
      theme: "blueprint", music: "calm", src: {
        fa: `# قضیه‌ی فیثاغورس\nرابطه‌ای زیبا در مثلث قائم‌الزاویه\n\n## فرمول\n$$ a^2 + b^2 = c^2\n// مربع دو ضلع کوچک‌تر برابر است با مربع وتر.\n\n## یک مثال\n$$ 3^2 + 4^2 = c^2\n$$ 9 + 16 = c^2\n$$ c = sqrt(25) = 5\n// پس وتر برابر ۵ می‌شود.\n\n##\n?? اگر a=6 و b=8 باشد، c چقدر است؟\n- 9\n- *10\n- 12\n\n# آفرین!`,
        ku: `# تیۆرەمی فیساگۆرس\nپەیوەندییەکی جوان لە سێگۆشەی ڕێکدا\n\n## فۆرمول\n$$ a^2 + b^2 = c^2\n// دووجای دوو لایەکەی بچووکتر یەکسانە بە دووجای ڕێکوتە.\n\n## نموونەیەک\n$$ 3^2 + 4^2 = c^2\n$$ 9 + 16 = c^2\n$$ c = sqrt(25) = 5\n// کەواتە ڕێکوتە دەبێتە ٥.\n\n##\n?? ئەگەر a=6 و b=8 بێت، c چەندە؟\n- 9\n- *10\n- 12\n\n# ئافەرین!`,
        en: `# The Pythagorean Theorem\nA beautiful relation in right triangles\n\n## The formula\n$$ a^2 + b^2 = c^2\n// The squares of the two shorter sides add up to the square of the hypotenuse.\n\n## An example\n$$ 3^2 + 4^2 = c^2\n$$ 9 + 16 = c^2\n$$ c = sqrt(25) = 5\n// So the hypotenuse is 5.\n\n## Quiz\n?? If a=6 and b=8, what is c?\n- 9\n- *10\n- 12\n\n# Well done!` } }),
    T("webwork", "🌐", N("وب چطور کار می‌کند؟", "وێب چۆن کار دەکات؟", "How the Web works"), N("DNS، HTTP، لایه‌ها و شبکه — با دیاگرام توالی و نقشه‌ی شبکه", "DNS، HTTP، چینەکان و تۆڕ", "DNS, HTTP, layers and networks — with sequence and network diagrams"), { theme: "ocean", music: "tech", tag: "IT", src: {
      fa: `# وب چطور کار می‌کند؟
از تایپ آدرس تا دیدن صفحه
// هر بار که یک وب‌سایت را باز می‌کنید، مرورگر شما و یک سرور گفتگوی کوتاهی دارند. بیایید گام‌به‌گام آن را دنبال کنیم.

## سفر یک درخواست
\`\`\`network
direction LR
you[laptop|شما] --- router[router|مسیریاب]
router ==> net[cloud|اینترنت]
net --- srv[server|سرور وب]
\`\`\`
// درخواست شما از دستگاهتان خارج می‌شود، از مسیریاب می‌گذرد، اینترنت را طی می‌کند و به یک سرور وب می‌رسد.

## گام ۱: DNS آدرس را پیدا می‌کند
\`\`\`sequence
autonumber
مرورگر -> DNS: example.com ؟
DNS --> مرورگر: 93.184.216.34
\`\`\`
// رایانه‌ها با عدد حرف می‌زنند؛ پس مرورگر اول از DNS می‌خواهد نام را به آدرس IP تبدیل کند.

## گام ۲: درخواست و پاسخ HTTP
\`\`\`sequence
autonumber
مرورگر -> سرور: GET /index.html
Note over سرور: فایل را پیدا می‌کند
سرور --> مرورگر: 200 OK (HTML)
\`\`\`
// سپس یک درخواست HTTP می‌فرستد و سرور با یک کد وضعیت و خود صفحه جواب می‌دهد.

## لایه‌های پشت ماجرا
\`\`\`layers
برنامه | HTTP و DNS | مرورگر، API
انتقال | TCP داده را قطعه‌قطعه می‌کند | درگاه‌ها
اینترنت | آدرس IP و مسیریابی | مسیریاب‌ها
پیوند | فریم‌ها در شبکه‌ی محلی | اترنت، Wi-Fi
\`\`\`
// در زیر این‌ها، هر پیام از لایه‌هایی از پروتکل‌ها می‌گذرد که هرکدام یک کار کوچک انجام می‌دهند.

##
?? کدام پروتکل نام دامنه را به آدرس IP تبدیل می‌کند؟
- HTTP
- *DNS
- FTP
- SMTP

# ممنون که تماشا کردید!
قسمت بعد: HTTPS و کوکی‌ها`,
      ku: `# وێب چۆن کار دەکات؟
لە نووسینی ناونیشانەوە تا بینینی پەڕە
// هەر جارێک ماڵپەڕێک دەکەیتەوە، وێبگەڕەکەت و سێرڤەرێک گفتوگۆیەکی کورت دەکەن. با هەنگاو بە هەنگاو شوێنی بکەوین.

## گەشتی داواکارییەک
\`\`\`network
direction LR
you[laptop|تۆ] --- router[router|ڕاوتەر]
router ==> net[cloud|ئینتەرنێت]
net --- srv[server|سێرڤەری وێب]
\`\`\`
// داواکارییەکەت لە ئامێرەکەتەوە دەردەچێت، لە ڕاوتەر تێدەپەڕێت، ئینتەرنێت دەبڕێت و دەگاتە سێرڤەری وێب.

## هەنگاوی ١: DNS ناونیشان دەدۆزێتەوە
\`\`\`sequence
autonumber
وێبگەڕ -> DNS: example.com ؟
DNS --> وێبگەڕ: 93.184.216.34
\`\`\`
// کۆمپیوتەرەکان بە ژمارە قسە دەکەن؛ بۆیە وێبگەڕ یەکەم جار لە DNS دەپرسێت ناوەکە بکات بە IP.

## هەنگاوی ٢: داواکاری و وەڵامی HTTP
\`\`\`sequence
autonumber
وێبگەڕ -> سێرڤەر: GET /index.html
Note over سێرڤەر: فایلەکە دەدۆزێتەوە
سێرڤەر --> وێبگەڕ: 200 OK (HTML)
\`\`\`
// پاشان داواکاریی HTTP دەنێرێت و سێرڤەر بە کۆدی دۆخ و خودی پەڕەکە وەڵام دەداتەوە.

## چینەکانی پشتەوە
\`\`\`layers
بەرنامە | HTTP و DNS | وێبگەڕ، API
گواستنەوە | TCP داتا پارچە پارچە دەکات | دەرگاکان
ئینتەرنێت | ناونیشانی IP و ڕێدۆزی | ڕاوتەرەکان
بەستنەوە | فرەیمەکان لە تۆڕی ناوخۆ | ئیسێرنێت، Wi-Fi
\`\`\`
// لە ژێر ئەمانەوە، هەر نامەیەک بە چینێک لە پرۆتۆکۆڵەکان تێدەپەڕێت کە هەریەکە کارێکی بچووک دەکات.

##
?? کام پرۆتۆکۆڵ ناوی دۆمەین دەکات بە ناونیشانی IP؟
- HTTP
- *DNS
- FTP
- SMTP

# سوپاس بۆ تەماشاکردن!
دواتر: HTTPS و کووکییەکان`,
      en: `# How the Web Works
From typing a URL to seeing a page
// Every time you open a website, your browser and a server have a quick conversation. Let's follow it step by step.

## The journey of a request
\`\`\`network
direction LR
you[laptop|You] --- router[router|Router]
router ==> net[cloud|Internet]
net --- srv[server|Web server]
\`\`\`
// Your request leaves your device, passes your router, crosses the Internet and reaches a web server.

## Step 1: DNS finds the address
\`\`\`sequence
autonumber
Browser -> Resolver: example.com ?
Resolver --> Browser: 93.184.216.34
\`\`\`
// Computers talk with numbers, so the browser first asks DNS to translate the name into an IP address.

## Step 2: HTTP request and response
\`\`\`sequence
autonumber
Browser -> Server: GET /index.html
Note over Server: Finds the file
Server --> Browser: 200 OK (HTML)
\`\`\`
// Then it sends an HTTP request. The server answers with a status code and the page itself.

## The layers behind it
\`\`\`layers
Application | HTTP and DNS | Browsers, APIs
Transport | TCP splits data into segments | Ports
Internet | IP addresses and routing | Routers
Link | Frames on the local network | Ethernet, Wi-Fi
\`\`\`
// Underneath, every message passes through layers of protocols, each doing one small job.

##
?? Which protocol translates a domain name into an IP address?
- HTTP
- *DNS
- FTP
- SMTP

# Thanks for watching!
Next: HTTPS and cookies` } }),
    T("linuxterm", "🐧", N("مبانی ترمینال لینوکس", "بنەماکانی تێرمیناڵی لینۆکس", "Linux terminal basics"), N("ترمینال با تایپ زنده، درخت پوشه و مجوزها", "تێرمیناڵ بە نووسینی زیندوو و دار و مۆڵەت", "Live-typed terminal, folder tree and permissions"), { theme: "slate", music: "calm", tag: "IT", src: {
      fa: `# مبانی ترمینال لینوکس
ده دقیقه‌ی اول شما با خط فرمان
// ترمینال ترسناک به نظر می‌رسد، اما چند دستور ساده شما را خیلی جلو می‌برد. بیایید با تایپ‌کردن یادشان بگیریم.

## من کجا هستم؟ اینجا چه چیزی هست؟
\`\`\`terminal
$ pwd
/home/user
$ ls
Documents  Downloads  Music
$ cd Documents
$ pwd
/home/user/Documents
\`\`\`
// دستور pwd پوشه‌ی فعلی را چاپ می‌کند، ls محتوای آن را فهرست می‌کند و cd به پوشه‌ی دیگری می‌رود.

## چیزی بسازیم
\`\`\`terminal
$ mkdir project
$ cd project
$ echo "Hello" > hello.txt
$ cat hello.txt
Hello
$ ls -l
-rw-r--r-- 1 user user 6 hello.txt
\`\`\`
// mkdir پوشه می‌سازد، echo با پیکان متن را داخل فایل می‌نویسد و cat آن را نشان می‌دهد.

## یک پوشه‌ی پروژه‌ی مرتب
\`\`\`tree
project/
  src/              # کد برنامه
    main.py
  tests/            # آزمون‌های خودکار
  README.md         # مستندات
  *.gitignore       # فایل‌هایی که Git نادیده می‌گیرد
\`\`\`
// جدا نگه‌داشتن کد، آزمون و یادداشت‌ها هر پروژه‌ای را قابل‌فهم‌تر می‌کند.

## مجوزها
\`\`\`terminal
$ ./script.sh
!! bash: ./script.sh: Permission denied
$ chmod +x script.sh
$ ./script.sh
++ It works!
\`\`\`
// یک اسکریپت باید اجرایی باشد. chmod +x همین مجوز را به آن می‌دهد.

##
?? کدام دستور پوشه‌ی فعلی را چاپ می‌کند؟
- ls
- *pwd
- cd
- cat

# تمرین کنید!
یک ترمینال باز کنید و همه‌ی دستورها را خودتان امتحان کنید`,
      ku: `# بنەماکانی تێرمیناڵی لینۆکس
یەکەم دە خولەکی تۆ لەگەڵ هێڵی فەرمان
// تێرمیناڵ ترسناک دیارە، بەڵام چەند فەرمانێکی ساکار زۆر دەتبات بۆ پێشەوە. با بە نووسین فێریان ببین.

## من لە کوێم؟ لێرە چی هەیە؟
\`\`\`terminal
$ pwd
/home/user
$ ls
Documents  Downloads  Music
$ cd Documents
$ pwd
/home/user/Documents
\`\`\`
// pwd بەرگی ئێستا چاپ دەکات، ls ناوەڕۆکەکەی لیست دەکات و cd دەچێتە بەرگێکی تر.

## شتێک دروست بکەین
\`\`\`terminal
$ mkdir project
$ cd project
$ echo "Hello" > hello.txt
$ cat hello.txt
Hello
$ ls -l
-rw-r--r-- 1 user user 6 hello.txt
\`\`\`
// mkdir بەرگ دروست دەکات، echo بە تیر دەق دەنووسێتە ناو فایل و cat پیشانی دەدات.

## بەرگی پڕۆژەیەکی ڕێکوپێک
\`\`\`tree
project/
  src/              # کۆدی بەرنامە
    main.py
  tests/            # تاقیکردنەوەی خۆکار
  README.md         # بەڵگەنامە
  *.gitignore       # ئەو فایلانەی Git پشتگوێیان دەخات
\`\`\`
// جیاکردنەوەی کۆد، تاقیکردنەوە و تێبینییەکان هەر پڕۆژەیەک ڕوونتر دەکات.

## مۆڵەتەکان
\`\`\`terminal
$ ./script.sh
!! bash: ./script.sh: Permission denied
$ chmod +x script.sh
$ ./script.sh
++ It works!
\`\`\`
// سکریپت دەبێت جێبەجێکراو بێت. chmod +x ئەم مۆڵەتە دەداتێ.

##
?? کام فەرمان بەرگی ئێستا چاپ دەکات؟
- ls
- *pwd
- cd
- cat

# ڕاهێنان بکە!
تێرمیناڵێک بکەرەوە و هەموو فەرمانەکان خۆت تاقی بکەرەوە`,
      en: `# Linux Terminal Basics
Your first ten minutes on the command line
// The terminal looks scary, but a handful of commands will take you very far. Let's learn them by typing.

## Where am I? What is here?
\`\`\`terminal
$ pwd
/home/user
$ ls
Documents  Downloads  Music
$ cd Documents
$ pwd
/home/user/Documents
\`\`\`
// pwd prints the current folder, ls lists what is inside and cd moves into another folder.

## Create something
\`\`\`terminal
$ mkdir project
$ cd project
$ echo "Hello" > hello.txt
$ cat hello.txt
Hello
$ ls -l
-rw-r--r-- 1 user user 6 hello.txt
\`\`\`
// mkdir makes a folder, echo with the arrow writes text into a file, and cat shows it.

## A tidy project folder
\`\`\`tree
project/
  src/              # source code
    main.py
  tests/            # automatic tests
  README.md         # documentation
  *.gitignore       # files Git should skip
\`\`\`
// Keeping code, tests and notes in separate places makes any project easier to understand.

## Permissions
\`\`\`terminal
$ ./script.sh
!! bash: ./script.sh: Permission denied
$ chmod +x script.sh
$ ./script.sh
++ It works!
\`\`\`
// A script must be executable. chmod plus x gives it that permission.

##
?? Which command prints the current folder?
- ls
- *pwd
- cd
- cat

# Keep practising!
Open a terminal and try every command yourself` } }),
    T("proglogic", "🧠", N("منطق برنامه‌نویسی و فلوچارت", "لۆجیکی پڕۆگرامسازی و فلۆچارت", "Programming logic & flowcharts"), N("شرط، حلقه، فلوچارت متحرک و کد پایتون", "مەرج، گەڕان، فلۆچارتی جوڵاو و کۆدی پایسۆن", "Conditions, loops, animated flowcharts and Python"), { theme: "porcelain", music: "inspire", tag: "IT", src: {
      fa: `# مثل یک برنامه‌نویس فکر کنیم
فلوچارت، شرط و حلقه
// برنامه‌ها فقط تصمیم و تکرارند. فلوچارت اجازه می‌دهد منطق را پیش از نوشتن کد ببینیم.

## تصمیم‌گیری
\`\`\`flow
${NS.IT.flow("ifelse", "fa")}
\`\`\`
// لوزی یک پرسش بله یا خیر می‌پرسد و هر مسیر به کار خودش می‌رود.

## تکرار کارها
\`\`\`flow
${NS.IT.flow("loop", "fa")}
\`\`\`
// برای تکرار، یک پیکان به عقب می‌کشیم. حلقه وقتی شرط نادرست شود تمام می‌شود.

## در پایتون
\`\`\`python
age = 20
if age >= 18:
    print("بزرگسال")
else:
    print("زیر سن")
\`\`\`
// همین منطق در پایتون کوتاه و خوانا نوشته می‌شود.

##
?? در فلوچارت کدام شکل به معنای تصمیم است؟
- مستطیل
- *لوزی
- دایره
- متوازی‌الاضلاع

# آفرین!
پیش از نوشتن کد یک فلوچارت بکشید`,
      ku: `# وەک پڕۆگرامەرێک بیر بکەینەوە
فلۆچارت، مەرج و گەڕان
// بەرنامەکان تەنها بڕیار و دووبارەکردنەوەن. فلۆچارت وامان لێدەکات لۆجیکەکە ببینین پێش نووسینی کۆد.

## بڕیاردان
\`\`\`flow
${NS.IT.flow("ifelse", "ku")}
\`\`\`
// لۆزی پرسیارێکی بەڵێ یان نەخێر دەکات و هەر ڕێگایەک بۆ کاری خۆی دەچێت.

## دووبارەکردنەوەی کارەکان
\`\`\`flow
${NS.IT.flow("loop", "ku")}
\`\`\`
// بۆ دووبارەکردنەوە تیرێک بۆ دواوە دەکێشین. گەڕانەکە کاتێک مەرجەکە هەڵە بێت تەواو دەبێت.

## لە پایسۆن
\`\`\`python
age = 20
if age >= 18:
    print("گەورە")
else:
    print("منداڵ")
\`\`\`
// هەمان لۆجیک لە پایسۆن کورت و خوێنراوەیە.

##
?? لە فلۆچارتدا کام شێوە واتای بڕیار دەدات؟
- لاکێشە
- *لۆزی
- بازنە
- هاوتەریبی‌لاکێشە

# ئافەرین!
پێش نووسینی کۆد فلۆچارتێک بکێشە`,
      en: `# Thinking Like a Programmer
Flowcharts, conditions and loops
// Programs are just decisions and repetition. A flowchart lets us see the logic before writing any code.

## Making decisions
\`\`\`flow
${NS.IT.flow("ifelse", "en")}
\`\`\`
// The diamond asks a yes or no question and each path leads to its own action.

## Repeating things
\`\`\`flow
${NS.IT.flow("loop", "en")}
\`\`\`
// To repeat work we send an arrow back. The loop stops when the condition becomes false.

## In Python
\`\`\`python
age = 20
if age >= 18:
    print("Adult")
else:
    print("Minor")
\`\`\`
// The same logic written in Python is short and readable.

##
?? Which shape means a decision in a flowchart?
- Rectangle
- *Diamond
- Circle
- Parallelogram

# Great job!
Draw a flowchart before you write the code` } }),
  ];
  /** build a full project from a template in the chosen language */
  NS.fromTemplate = (id, lang, extra) => {
    const t = NS.TEMPLATES.find((x) => x.id === id), P = NS.DEFAULT_PROJECT(); P.lang = lang;
    if (t) { P.theme = { id: t.theme, over: {} }; const f = NS.exp && NS.exp.FORMATS[t.format] || { w: 1920, h: 1080 }; P.format = { preset: t.format, w: f.w, h: f.h, fps: 30 }; if (t.tx) P.defaultTx = t.tx; P.audio.music = Object.assign(P.audio.music, { src: "builtin", mood: t.music }); P.scenes = NS.outline.parse(t.src[lang] || t.src.en); P.title = (P.scenes[0] && P.scenes[0].data.title) || ""; }
    return Object.assign(P, extra || {});
  };
})();
