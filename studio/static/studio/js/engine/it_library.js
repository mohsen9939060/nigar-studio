/* ===========================================================================
   Nigar Studio — IT library: ready-made lesson scenes for IT, Internet and programming teachers.
   Add your own: push an object onto NS.IT_LIBRARY (see the bottom of this file for the shape).
   کتابخانه‌ی آی‌تی: صحنه‌های آماده برای آموزش آی‌تی، اینترنت و برنامه‌نویسی
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, N = NS.N, IT = NS.IT;
  NS.IT_CATS = [["basics", N("مبانی رایانه", "بنەماکانی کۆمپیوتەر", "Computer basics")], ["web", N("وب و HTTP", "وێب و HTTP", "Web & HTTP")], ["net", N("شبکه", "تۆڕ", "Networking")], ["linux", N("لینوکس و ترمینال", "لینۆکس و تێرمیناڵ", "Linux & terminal")], ["prog", N("برنامه‌نویسی", "پڕۆگرامسازی", "Programming")], ["git", N("گیت و ابزارها", "گیت و ئامرازەکان", "Git & tools")], ["db", N("پایگاه داده", "بنکەدراوە", "Databases")]];
  const L = (fa, ku, en) => ({ fa, ku, en });
  const P = (id, cat, ic, n, d, nar, make) => ({ id, cat, ic, n, d, nar, make });
  const seq = (title, code) => ({ type: "sequence", data: { title, code } });
  const net = (title, code) => ({ type: "network", data: { title, code, dir: "LR" } });
  const term = (title, code, style = "linux") => ({ type: "terminal", data: { title, style, code } });
  const tree = (title, code) => ({ type: "filetree", data: { title, code } });
  const flow = (title, name, lang, extra) => ({ type: "flow", data: Object.assign({ title, code: IT.flow(name, lang) }, extra || {}) });
  const layers = (title, items) => ({ type: "layers", data: { title, numbering: "desc", packet: true, items } });

  NS.IT_LIBRARY = [
    P("http", "web", "🌐", N("درخواست و پاسخ HTTP", "داواکاری و وەڵامی HTTP", "HTTP request & response"), N("گفتگوی مرورگر و سرور", "گفتوگۆی وێبگەڕ و سێرڤەر", "The browser–server conversation"),
      L("مرورگر یک درخواست GET می‌فرستد و سرور با کد وضعیت ۲۰۰ و محتوای صفحه جواب می‌دهد.", "وێبگەڕ داواکاریی GET دەنێرێت و سێرڤەر بە کۆدی ٢٠٠ و ناوەڕۆکی پەڕە وەڵام دەداتەوە.", "The browser sends a GET request and the server answers with status 200 and the page."),
      (l) => [seq("HTTP", "autonumber\nBrowser -> Server: GET /index.html HTTP/1.1\nNote over Server: Finds the file\nServer --> Browser: 200 OK + HTML\nBrowser -> Server: GET /style.css\nServer --> Browser: 200 OK + CSS")]),
    P("dns", "web", "📖", N("جستجوی DNS", "گەڕانی DNS", "DNS lookup"), N("نام دامنه چطور به IP تبدیل می‌شود", "ناوی دۆمەین چۆن دەبێت بە IP", "How a name becomes an IP address"),
      L("مرورگر از حل‌کننده می‌پرسد؛ او از ریشه، TLD و سرور معتبر می‌پرسد تا آدرس IP را بیابد.", "وێبگەڕ لە ڕیزۆڵڤەر دەپرسێت؛ ئەویش لە ڕەگ، TLD و سێرڤەری فەرمی دەپرسێت تا IP بدۆزێتەوە.", "The browser asks a resolver; it walks root → TLD → authoritative server to find the IP."),
      () => [seq("DNS", "autonumber\nBrowser -> Resolver: example.com ?\nResolver -> Root: who knows .com ?\nRoot --> Resolver: ask the .com server\nResolver -> TLD: example.com ?\nTLD --> Resolver: ask ns1.example.com\nResolver -> Auth: example.com ?\nAuth --> Resolver: 93.184.216.34\nResolver --> Browser: 93.184.216.34")]),
    P("tls", "web", "🔒", N("دست‌دهی TLS / HTTPS", "دەستدانی TLS / HTTPS", "TLS / HTTPS handshake"), N("ارتباط امن چطور ساخته می‌شود", "پەیوەندیی پارێزراو چۆن دروست دەبێت", "How a secure connection is built"),
      L("کلاینت و سرور روی الگوریتم‌ها توافق می‌کنند، گواهی بررسی می‌شود و کلید مشترک ساخته می‌شود.", "کڵایێنت و سێرڤەر لەسەر ئەلگۆریتمەکان ڕێک دەکەون، بڕوانامە دەپشکنرێت و کلیلی هاوبەش دروست دەبێت.", "Client and server agree on algorithms, the certificate is verified and a shared key is created."),
      () => [seq("HTTPS (TLS 1.3)", "autonumber\nClient -> Server: ClientHello (ciphers, key share)\nServer --> Client: ServerHello + Certificate\nNote over Client: Verifies the certificate\nClient -> Server: Finished (key derived)\nServer --> Client: Finished\nNote over Client,Server: Encrypted data flows")]),
    P("rest", "web", "🔌", N("فراخوانی REST API", "بانگکردنی REST API", "REST API call"), N("کلاینت ← API ← پایگاه داده", "کڵایێنت ← API ← بنکەدراوە", "Client → API → database"),
      L("کلاینت با POST یک کاربر می‌سازد؛ API آن را در پایگاه داده ذخیره می‌کند و ۲۰۱ برمی‌گرداند.", "کڵایێنت بە POST بەکارهێنەرێک دروست دەکات؛ API لە بنکەدراوە پاشەکەوتی دەکات و ٢٠١ دەگەڕێنێتەوە.", "The client creates a user with POST; the API stores it and returns 201 Created."),
      () => [seq("REST API", "autonumber\nClient -> API: POST /users {name: \"Sara\"}\nNote over API: Validates the data\nAPI -> DB: INSERT INTO users ...\nDB --> API: id = 42\nAPI --> Client: 201 Created {id: 42}")]),
    P("webreq", "web", "🧭", N("چرخه‌ی یک درخواست وب", "خولی داواکارییەکی وێب", "Life of a web request"), N("فلوچارت: بار، حافظه‌ی نهان، پایگاه داده", "فلۆچارت: بار، کاش، بنکەدراوە", "Flowchart: load balancer, cache, database"),
      L("درخواست از توزیع‌کننده‌ی بار عبور می‌کند؛ اگر در حافظه‌ی نهان باشد فوراً جواب می‌دهیم، وگرنه از پایگاه داده می‌خوانیم.", "داواکاری لە هاوسەنگکەری بار تێدەپەڕێت؛ ئەگەر لە کاشدا بێت دەستبەجێ وەڵام دەدەینەوە، ئەگینا لە بنکەدراوە دەیخوێنینەوە.", "The request passes the load balancer; a cache hit answers instantly, otherwise we read the database."),
      (l) => [flow("", "request", l)]),
    P("tcp", "net", "🤝", N("دست‌دهی سه‌مرحله‌ای TCP", "دەستدانی سێ‌هەنگاوی TCP", "TCP three-way handshake"), N("SYN، SYN-ACK، ACK و بستن اتصال", "SYN، SYN-ACK، ACK و داخستن", "SYN, SYN-ACK, ACK and closing"),
      L("پیش از ارسال داده، کلاینت و سرور با سه پیام اتصال را برقرار می‌کنند و در پایان با FIN آن را می‌بندند.", "پێش ناردنی داتا، کڵایێنت و سێرڤەر بە سێ نامە پەیوەندی دروست دەکەن و لە کۆتاییدا بە FIN دایدەخەن.", "Before data flows, three messages set up the connection; FIN closes it at the end."),
      () => [seq("TCP", "autonumber\nClient -> Server: SYN\nServer --> Client: SYN + ACK\nClient -> Server: ACK\nNote over Client,Server: Connection established\nClient -> Server: DATA\nServer --> Client: ACK\nClient -> Server: FIN\nServer --> Client: FIN + ACK")]),
    P("homenet", "net", "🏠", N("شبکه‌ی خانگی", "تۆڕی ماڵەوە", "Home network"), N("دستگاه‌ها، مودم، مسیریاب و اینترنت", "ئامێرەکان، مۆدێم، ڕاوتەر و ئینتەرنێت", "Devices, modem, router, Internet"),
      L("گوشی و لپ‌تاپ از طریق وای‌فای به مسیریاب وصل‌اند؛ مودم ما را به اینترنت می‌رساند.", "مۆبایل و لاپتۆپ بە وای‌فای بە ڕاوتەر بەستراون؛ مۆدێم ئێمە دەگەیەنێتە ئینتەرنێت.", "Phones and laptops join the router over Wi-Fi; the modem connects us to the Internet."),
      () => [net("", "laptop[laptop|Laptop] -.-> ap[ap|Wi-Fi]\nphone[phone|Phone] -.-> ap\nap --- router[router|Router]\nrouter --- modem[modem|Modem]\nmodem ==> net[cloud|Internet]\nnet --- web[server|Web server]")]),
    P("office", "net", "🏢", N("شبکه‌ی محلی اداری", "تۆڕی ناوخۆیی ئۆفیس", "Office LAN"), N("سوییچ، فایروال، مسیریاب و سرور", "سویچ، فایەرۆڵ، ڕاوتەر و سێرڤەر", "Switch, firewall, router, server"),
      L("رایانه‌ها به سوییچ وصل‌اند؛ فایروال ترافیک ورودی و خروجی را کنترل می‌کند.", "کۆمپیوتەرەکان بە سویچ بەستراون؛ فایەرۆڵ هاتوچۆی ناوەوە و دەرەوە کۆنترۆڵ دەکات.", "Computers plug into the switch; the firewall controls traffic in and out."),
      () => [net("", "pc1[pc|PC 1] --- sw[switch|Switch]\npc2[pc|PC 2] --- sw\nprinter[printer|Printer] --- sw\nsrv[server|File server] --- sw\nsw --- fw[firewall|Firewall]\nfw --- router[router|Router]\nrouter ==> net[cloud|Internet]")]),
    P("osi", "net", "📚", N("مدل ۷ لایه‌ی OSI", "مۆدێلی ٧ چینی OSI", "The OSI model"), N("هفت لایه با مثال و عبور بسته", "حەوت چین لەگەڵ نموونە", "Seven layers with examples and a packet"),
      L("داده از لایه‌ی کاربرد به سمت پایین می‌رود و در هر لایه سرآیند تازه‌ای می‌گیرد، سپس در مقصد برعکس باز می‌شود.", "داتا لە چینی بەرنامەوە بەرەو خوارەوە دەچێت و لە هەر چینێکدا سەرپەڕی نوێ وەردەگرێت، پاشان لە مەودا پێچەوانە دەکرێتەوە.", "Data travels down the layers gaining a header at each one, then is unwrapped in reverse at the destination."),
      () => [{ type: "layers", data: { title: "OSI", numbering: "desc", packet: true, items: IT.osi.map((x) => Object.assign({}, x)) } }]),
    P("tcpip", "net", "🧱", N("مدل ۴ لایه‌ی TCP/IP", "مۆدێلی ٤ چینی TCP/IP", "The TCP/IP model"), N("مدل ساده‌ی اینترنت", "مۆدێلی ئاسانی ئینتەرنێت", "The Internet's practical model"), L("اینترنت در عمل با چهار لایه کار می‌کند.", "ئینتەرنێت لە ڕاستیدا بە چوار چین کار دەکات.", "The Internet really works with four layers."),
      () => [layers("TCP/IP", [{ n: "Application", d: "HTTP, DNS, SMTP, SSH", e: "Browsers · Mail" }, { n: "Transport", d: "TCP (reliable), UDP (fast)", e: "Ports" }, { n: "Internet", d: "IP addressing and routing", e: "Routers" }, { n: "Link", d: "Frames on the local network", e: "Ethernet · Wi-Fi" }])]),
    P("lxbasic", "linux", "🐧", N("دستورهای پایه‌ی لینوکس", "فەرمانە سەرەتاییەکانی لینۆکس", "Basic Linux commands"), N("pwd، ls، cd، mkdir، cat", "pwd، ls، cd، mkdir، cat", "pwd, ls, cd, mkdir, cat"),
      L("pwd مسیر فعلی را نشان می‌دهد، ls محتوا را فهرست می‌کند و cd جابه‌جا می‌شود.", "pwd شوێنی ئێستا پیشان دەدات، ls ناوەڕۆک لیست دەکات و cd دەگوازێتەوە.", "pwd shows where you are, ls lists files and cd moves around."),
      () => [term("bash", "$ pwd\n/home/user\n$ ls\nDocuments  Downloads  Music\n$ cd Documents\n$ mkdir project && cd project\n$ echo \"Hello\" > hello.txt\n$ cat hello.txt\nHello")]),
    P("lxperm", "linux", "🔑", N("مجوزهای فایل (chmod)", "مۆڵەتی فایل (chmod)", "File permissions (chmod)"), N("خواندن، نوشتن، اجرا", "خوێندن، نووسین، جێبەجێکردن", "Read, write, execute"),
      L("ls -l مجوزها را نشان می‌دهد و chmod +x فایل را اجرایی می‌کند.", "ls -l مۆڵەتەکان پیشان دەدات و chmod +x فایل جێبەجێکراو دەکات.", "ls -l shows permissions and chmod +x makes a file executable."),
      () => [term("bash", "$ ls -l script.sh\n-rw-r--r-- 1 user user 52 script.sh\n$ ./script.sh\n!! bash: ./script.sh: Permission denied\n$ chmod +x script.sh\n$ ls -l script.sh\n-rwxr-xr-x 1 user user 52 script.sh\n$ ./script.sh\n++ It works!")]),
    P("lxapt", "linux", "📦", N("نصب بسته با apt", "دامەزراندنی پاکێج بە apt", "Installing packages with apt"), N("update و install", "update و install", "update and install"), L("پیش از نصب، فهرست بسته‌ها را به‌روز می‌کنیم.", "پێش دامەزراندن لیستی پاکێجەکان نوێ دەکەینەوە.", "Refresh the package list first, then install."),
      () => [term("bash", "$ sudo apt update\n++ Reading package lists... Done\n$ sudo apt install -y python3-venv\n++ Setting up python3-venv ... Done\n$ python3 --version\nPython 3.12.3")]),
    P("winps", "linux", "🪟", N("PowerShell ویندوز", "PowerShell ی ویندۆز", "Windows PowerShell"), N("فهرست فایل‌ها و نسخه‌ی پایتون", "لیستی فایل و وەشانی پایسۆن", "List files and check Python"), L("در PowerShell هم دستورها شبیه‌اند اما نام‌ها فرق دارد.", "لە PowerShell یش فەرمانەکان لەیەک دەچن بەڵام ناوەکان جیاوازن.", "PowerShell works the same way with different command names."),
      () => [term("PowerShell", "PS> Get-ChildItem\nMode   Name\n----   ----\nd----- docs\n-a---- notes.txt\nPS> python --version\nPython 3.12.2", "powershell")]),
    P("ifelse", "prog", "🔀", N("فلوچارت شرط (if/else)", "فلۆچارتی مەرج (if/else)", "If / else flowchart"), N("تصمیم‌گیری با لوزی", "بڕیاردان بە لۆزی", "Decisions with a diamond"), L("لوزی یعنی یک پرسش بله/خیر؛ هر مسیر به نتیجه‌ی خودش می‌رود.", "لۆزی واتە پرسیارێکی بەڵێ/نەخێر؛ هەر ڕێگایەک بۆ ئەنجامی خۆی دەچێت.", "The diamond asks a yes/no question and each path leads to its own result."), (l) => [flow("", "ifelse", l)]),
    P("loop", "prog", "🔁", N("فلوچارت حلقه", "فلۆچارتی گەڕان", "Loop flowchart"), N("تکرار تا برقراری شرط", "دووبارەکردنەوە تا مەرج", "Repeat while a condition holds"), L("پیکان برگشتی نشان می‌دهد که حلقه تا برقراری شرط تکرار می‌شود.", "تیری گەڕانەوە پیشان دەدات کە گەڕانەکە تا مەرجەکە ماوە دووبارە دەبێتەوە.", "The arrow going back shows the loop repeating while the condition is true."), (l) => [flow("", "loop", l)]),
    P("login", "prog", "👤", N("فلوچارت ورود کاربر", "فلۆچارتی چوونەژوورەوە", "Login flowchart"), N("اعتبارسنجی، تلاش مجدد و قفل", "پشکنین، هەوڵی دووبارە و قوفڵ", "Validation, retries and lockout"), L("اگر اطلاعات غلط باشد دوباره تلاش می‌کنیم و بعد از سه بار حساب قفل می‌شود.", "ئەگەر زانیاری هەڵە بێت دووبارە هەوڵ دەدەین و دوای سێ جار هەژمار دادەخرێت.", "Wrong credentials retry, and after three failures the account locks."), (l) => [flow("", "login", l)]),
    P("djtree", "prog", "🎸", N("ساختار پروژه‌ی Django", "پێکهاتەی پڕۆژەی Django", "Django project layout"), N("پوشه‌ها و فایل‌های اصلی", "بەرگ و فایلە سەرەکییەکان", "The main folders and files"), L("manage.py دستورها را اجرا می‌کند، پوشه‌ی config تنظیمات و هر اپ مدل‌ها و نماها را دارد.", "manage.py فەرمانەکان جێبەجێ دەکات، بەرگی config ڕێکخستنەکان و هەر ئەپێک مۆدێل و ڤیوەکانی هەیە.", "manage.py runs commands, config holds settings and each app has its models and views."), () => [tree("Django", IT.trees.django)]),
    P("pytree", "prog", "🐍", N("ساختار یک بسته‌ی پایتون", "پێکهاتەی پاکێجی پایسۆن", "Python package layout"), N("src، tests و pyproject", "src، tests و pyproject", "src, tests and pyproject"), L("کد در src، آزمون‌ها در tests و مشخصات بسته در pyproject.toml است.", "کۆد لە src، تاقیکردنەوەکان لە tests و تایبەتمەندییەکانی پاکێج لە pyproject.toml ە.", "Code in src, tests in tests and packaging metadata in pyproject.toml."), () => [tree("Python", IT.trees.python)]),
    P("nodetree", "prog", "🟩", N("ساختار پروژه‌ی Node.js", "پێکهاتەی پڕۆژەی Node.js", "Node.js project layout"), N("package.json و node_modules", "package.json و node_modules", "package.json and node_modules"), L("package.json وابستگی‌ها را نگه می‌دارد و .env رازها را؛ آن را هرگز commit نکنید.", "package.json پێویستییەکان هەڵدەگرێت و .env نهێنییەکان؛ هەرگیز commit ی مەکە.", "package.json lists dependencies; .env keeps secrets and must never be committed."), () => [tree("Node.js", IT.trees.node)]),
    P("diff", "prog", "±", N("تغییر کد (diff)", "گۆڕانی کۆد (diff)", "Code change (diff)"), N("خط‌های حذف‌شده و اضافه‌شده", "دێڕە سڕاوە و زیادکراوەکان", "Removed and added lines"), L("خط قرمز حذف و خط سبز اضافه شده است؛ همین چیزی است که در بازبینی کد می‌بینید.", "دێڕی سوور سڕاوەتەوە و سەوز زیادکراوە؛ ئەمە ئەوەیە لە پێداچوونەوەی کۆد دەیبینیت.", "Red lines were removed and green ones added — exactly what a code review shows."),
      () => [{ type: "code", data: { title: "app.py", lang: "diff", type: true, code: "@@ -1,4 +1,5 @@\n def greet(name):\n-    print('Hello ' + name)\n+    message = f'Hello {name}!'\n+    print(message)\n     return None" } }]),
    P("pyrepl", "prog", "🐍", N("پایتون در حالت تعاملی", "پایسۆن لە دۆخی کارلێک", "Python interactive shell"), N("REPL: همان‌جا امتحان کنید", "REPL: لەوێ تاقی بکەرەوە", "The REPL: try things live"), L("در REPL هر خط را می‌نویسید و فوراً نتیجه را می‌بینید.", "لە REPL هەر دێڕێک دەنووسیت و دەستبەجێ ئەنجامەکە دەبینیت.", "In the REPL you type a line and see the result immediately."),
      () => [term("python", ">>> name = \"Sara\"\n>>> print(\"Hello\", name)\nHello Sara\n>>> 2 ** 10\n1024\n>>> len(name)\n4", "python")]),
    P("stack", "prog", "🧩", N("معماری سه‌لایه‌ی یک اپ وب", "پێکهاتەی سێ چینی ئەپی وێب", "Three-tier web app"), N("رابط، منطق و داده", "ڕووکار، لۆجیک و داتا", "Frontend, backend, data"), L("رابط کاربری با API حرف می‌زند و API با پایگاه داده.", "ڕووکاری بەکارهێنەر لەگەڵ API قسە دەکات و API لەگەڵ بنکەدراوە.", "The UI talks to the API and the API talks to the database."),
      () => [layers("Web app", [{ n: "Frontend", d: "What the user sees", e: "HTML · CSS · JS" }, { n: "Backend", d: "Business logic and API", e: "Python · Node.js" }, { n: "Database", d: "Stores the data", e: "PostgreSQL · SQLite" }, { n: "Infrastructure", d: "Where it runs", e: "Linux · Docker" }])]),
    P("git", "git", "🌿", N("روند کاری Git", "ڕێڕەوی کاری Git", "Basic Git workflow"), N("init، add، commit، push", "init، add، commit، push", "init, add, commit, push"), L("با add تغییرها را آماده می‌کنیم، با commit ثبت و با push به سرور می‌فرستیم.", "بە add گۆڕانکارییەکان ئامادە دەکەین، بە commit تۆمار و بە push بۆ سێرڤەر دەینێرین.", "add stages changes, commit records them and push sends them to the server."),
      () => [term("git", "$ git init\nInitialized empty Git repository\n$ git add .\n$ git commit -m \"first commit\"\n++ [main (root-commit) 3f2a1b7] first commit\n$ git remote add origin git@github.com:me/app.git\n$ git push -u origin main\n++ Branch 'main' set up to track 'origin/main'.")]),
    P("branch", "git", "🔀", N("شاخه و ادغام در Git", "لق و تێکەڵکردن لە Git", "Git branch & merge"), N("نمودار شاخه‌ها", "هێڵکاری لقەکان", "Commit graph"), L("یک شاخه‌ی جدا برای قابلیت تازه می‌سازیم و بعد با شاخه‌ی اصلی ادغام می‌کنیم.", "لقێکی جیا بۆ تایبەتمەندیی نوێ دروست دەکەین و دواتر لەگەڵ لقی سەرەکی تێکەڵی دەکەین.", "A feature branch is created and later merged back into main."),
      () => [{ type: "flow", data: { title: "Git", dir: "LR", follow: true, code: "direction LR\nc1((C1)) --> c2((C2)) --> c3((C3)) --> m((Merge)):::good\nc2 --> f1((F1)):::info --> f2((F2)):::info --> m" } }]),
    P("sqlite", "db", "🗄️", N("SQL در ترمینال", "SQL لە تێرمیناڵ", "SQL in the terminal"), N("ساخت جدول، درج و SELECT", "دروستکردنی خشتە، دانان و SELECT", "CREATE, INSERT, SELECT"), L("جدول می‌سازیم، یک ردیف اضافه می‌کنیم و با SELECT می‌خوانیم.", "خشتەیەک دروست دەکەین، ڕیزێک زیاد دەکەین و بە SELECT دەیخوێنینەوە.", "Create a table, insert a row and read it with SELECT."),
      () => [term("sqlite3", "$ sqlite3 school.db\nsqlite> CREATE TABLE students(id INTEGER, name TEXT);\nsqlite> INSERT INTO students VALUES (1, 'Sara');\nsqlite> SELECT * FROM students;\n1|Sara")]),
  ];
  const bits = (data) => ({ type: "bits", data });
  const er = (title, name) => ({ type: "er", data: { title, dir: "LR", tour: true, code: IT.er[name] } });
  NS.IT_LIBRARY.unshift(
    P("bits8", "basics", "🔢", N("یک بایت: بیت‌ها و عدد", "یەک بایت: بیتەکان و ژمارە", "One byte: bits and number"), N("۸ بیت، ارزش مکانی، ده‌دهی/هگز/هشتایی", "٨ بیت، بەهای شوێن، دەیی/هێکس/هەشتی", "8 bits, place values, decimal/hex/octal"),
      L("هر بیت یک توان دو است؛ بیت‌های روشن را جمع می‌کنیم و عدد ده‌دهی به دست می‌آید. هر چهار بیت یک رقم هگزادسیمال است.", "هەر بیتێک توانی دووە؛ بیتە ڕووناکەکان کۆدەکەینەوە و ژمارەی دەیی دەردەکەوێت. هەر چوار بیت یەک ڕەقەمی هێکساکەیدییە.", "Every bit is a power of two; add the lit ones to get the decimal value. Each four bits make one hex digit."),
      () => [bits({ mode: "bits", value: 165, width: 8 })]),
    P("bitsneg", "basics", "➖", N("عدد منفی (مکمل دو)", "ژمارەی نەرێنی (تەواوکەری دوو)", "Negative numbers (two's complement)"), N("بیت علامت وزن ‎−۱۲۸ دارد", "بیتی نیشانە کێشی ‎−١٢٨ ی هەیە", "The sign bit weighs −128"),
      L("در مکمل دو، بیت اول وزن منفی دارد؛ پس ۱۱۱۱۱۰۱۱ برابر منفی پنج است.", "لە تەواوکەری دوو، بیتی یەکەم کێشی نەرێنی هەیە؛ بۆیە ١١١١١٠١١ دەکاتە نەرێنی پێنج.", "In two's complement the first bit has a negative weight, so 11111011 is −5."),
      () => [bits({ mode: "bits", value: -5, width: 8, signed: true })]),
    P("ipbits", "basics", "🌍", N("آدرس IP به‌صورت ۳۲ بیت", "ناونیشانی IP وەک ٣٢ بیت", "An IP address as 32 bits"), N("۱۹۲٫۱۶۸٫۱٫۱ در چهار بایت", "١٩٢٫١٦٨٫١٫١ لە چوار بایت", "192.168.1.1 in four bytes"),
      L("آدرس IPv4 در واقع یک عدد ۳۲ بیتی است که برای خواندن آسان‌تر به چهار بایت و با نقطه نوشته می‌شود.", "ناونیشانی IPv4 لە ڕاستیدا ژمارەیەکی ٣٢ بیتییە کە بۆ ئاسانی خوێندنەوە بە چوار بایت و بە خاڵ دەنووسرێت.", "An IPv4 address is really one 32-bit number, written as four dotted bytes to make it readable."),
      () => [bits({ mode: "bits", value: 3232235777, width: 32, dotted: true })]),
    P("hex16", "basics", "🅷", N("هگزادسیمال: ۰xBEEF", "هێکساکەیدی: ٠xBEEF", "Hexadecimal: 0xBEEF"), N("هر ۴ بیت = یک رقم هگز", "هەر ٤ بیت = یەک ڕەقەمی هێکس", "Every 4 bits = one hex digit"),
      L("هگزادسیمال راهی کوتاه برای نوشتن بیت‌هاست: چهار بیت می‌شود یک رقم.", "هێکساکەیدی ڕێگایەکی کورتە بۆ نووسینی بیتەکان: چوار بیت دەبێتە یەک ڕەقەم.", "Hex is a short way to write bits: four bits become one digit."),
      () => [bits({ mode: "bits", value: 48879, width: 16 })]),
    P("div2", "basics", "➗", N("تبدیل ده‌دهی به دودویی", "گۆڕینی دەیی بۆ دووانی", "Decimal → binary"), N("تقسیم پی‌درپی بر ۲", "دابەشکردنی بەردەوام بە ٢", "Repeated division by 2"),
      L("عدد را مدام بر دو تقسیم می‌کنیم و باقی‌مانده‌ها را از پایین به بالا می‌خوانیم.", "ژمارەکە بەردەوام بە دوو دابەش دەکەین و ماوەکان لە خوارەوە بەرەو سەرەوە دەخوێنینەوە.", "Divide by two again and again, then read the remainders from the bottom up."),
      () => [bits({ mode: "divide", value: 165, base: 2 })]),
    P("div16", "basics", "🔁", N("تبدیل ده‌دهی به هگزادسیمال", "گۆڕینی دەیی بۆ هێکساکەیدی", "Decimal → hex"), N("تقسیم پی‌درپی بر ۱۶", "دابەشکردنی بەردەوام بە ١٦", "Repeated division by 16"),
      L("همین روش برای مبنای شانزده هم کار می‌کند؛ باقی‌مانده‌های ۱۰ تا ۱۵ حرف A تا F می‌شوند.", "هەمان ڕێگا بۆ بنکەی شازدەش کاردەکات؛ ماوەی ١٠ تا ١٥ دەبن بە پیتی A تا F.", "The same method works for base 16; remainders 10–15 become the letters A–F."),
      () => [bits({ mode: "divide", value: 3054, base: 16 })]),
    P("utf8", "basics", "🔤", N("متن در بایت‌ها (ASCII / UTF-8)", "دەق لە بایتەکان (ASCII / UTF-8)", "Text as bytes (ASCII / UTF-8)"), N("چرا حرف فارسی ۲ بایت است", "بۆچی پیتی فارسی ٢ بایتە", "Why a Persian letter takes 2 bytes"),
      L("حروف انگلیسی یک بایت‌اند اما حروف فارسی و کردی در UTF-8 دو بایت می‌گیرند.", "پیتە ئینگلیزییەکان یەک بایتن بەڵام پیتی فارسی و کوردی لە UTF-8 دوو بایت دەگرن.", "English letters take one byte while Persian and Kurdish letters take two in UTF-8."),
      () => [bits({ mode: "text", text: "Hi س" })]),
  );
  NS.IT_LIBRARY.push(
    P("er_shop", "db", "🛒", N("ER فروشگاه آنلاین", "ER ی فرۆشگای ئۆنلاین", "ER: online shop"), N("مشتری، سفارش، محصول و ردیف سفارش", "کڕیار، داواکاری، بەرهەم", "Customer, order, product, order item"),
      L("هر مشتری چند سفارش دارد و هر سفارش چند ردیف؛ محصول و سفارش از طریق ردیف سفارش به هم وصل می‌شوند (رابطه‌ی چند به چند).", "هەر کڕیارێک چەند داواکارییەکی هەیە و هەر داواکارییەک چەند ڕیز؛ بەرهەم و داواکاری لە ڕێگەی ڕیزی داواکارییەوە دەبەسترێنەوە.", "A customer places many orders, each with many items; products and orders connect through order items (many-to-many)."),
      () => [er("", "shop")]),
    P("er_school", "db", "🎓", N("ER دانشگاه", "ER ی زانکۆ", "ER: school"), N("دانشجو، درس، گروه و ثبت‌نام", "قوتابی، وانە، بەش و تۆمارکردن", "Student, course, department, enrollment"),
      L("دانشجو و درس با جدول ثبت‌نام به هم وصل‌اند؛ این همان الگوی رابطه‌ی چند به چند است.", "قوتابی و وانە بە خشتەی تۆمارکردن دەبەسترێنەوە؛ ئەمە هەمان شێوازی پەیوەندی فرە بۆ فرەیە.", "Students and courses connect through an enrollment table — the classic many-to-many pattern."),
      () => [er("", "school")]),
    P("er_blog", "db", "📝", N("ER وبلاگ", "ER ی بلۆگ", "ER: blog"), N("کاربر، نوشته و نظر", "بەکارهێنەر، پۆست و کۆمێنت", "User, post, comment"),
      L("یک کاربر چند نوشته و چند نظر دارد؛ هر نظر به یک نوشته تعلق دارد.", "یەک بەکارهێنەر چەند پۆست و کۆمێنتی هەیە؛ هەر کۆمێنتێک سەر بە پۆستێکە.", "A user writes many posts and comments; each comment belongs to one post."),
      () => [er("", "blog")]),
  );
  /** insert-ready scenes of a preset, in the given language: [{type, data, narr}] */
  NS.itScenes = (id, lang) => { const p = NS.IT_LIBRARY.find((x) => x.id === id); if (!p) return []; return p.make(lang).map((s, i) => NS.normScene(Object.assign({}, s, { narr: i === 0 ? p.nar[lang] || p.nar.en : "" }))); };
  /*  Add your own preset:
      NS.IT_LIBRARY.push({ id: "mine", cat: "web", ic: "🚀", n: NS.N("fa","ku","en"), d: NS.N("fa","ku","en"),
        nar: {fa:"", ku:"", en:""}, make: (lang) => [{ type: "flow", data: { code: "a --> b" } }] });   */
})();
