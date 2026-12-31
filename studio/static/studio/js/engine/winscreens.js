/* ===========================================================================
   Nigar Studio — Windows 10 / 11 simulator (part 2: screens)
   Screens: desktop · start · search · quick · context · filemenu · run · settings · explorer · taskmgr   (each in Windows 11 and Windows 10, light / dark)
   Settings pages: home · display · personalization · network · update
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, Win = NS.win, W0 = Win.W0, H0 = Win.H0, TB = 64, TOP = H0 - TB;      // TOP = y of the taskbar
  const SC = (Win.SCREENS = {});
  Win.PAGES = ["home", "display", "personalization", "network", "update"];

  const first = (g, name, x, y, w, h) => { if (!g.anchors[name]) g.A(name, x, y, w, h); };      // an anchor that never overrides an earlier one

  // ---- start ---------------------------------------------------------------------------------------------------------------------------
  const APPS11 = [["edge", "Edge", "edge"], ["store", "Store", "store"], ["photos", "Photos", "photos"], ["settings", "Settings", "gear"], ["calculator", "Calculator", "calc"], ["notepad", "Notepad", "note"], ["paint", "Paint", "paint"], ["clock", "Clock", "clock"], ["mail", "Mail", "mail"], ["calendar", "Calendar", "calendar"], ["explorer", "File Explorer", "folder"], ["camera", "Camera", "camera"], ["clipchamp", "Clipchamp", "clipchamp"], ["xbox", "Xbox", "xbox"], ["terminal", "Terminal", "terminal"], ["weather", "Weather", "weather"], ["maps", "Maps", "maps"], ["movies", "Movies & TV", "movie"]];
  const REC = [["Budget 2026.xlsx", "sheet", "Recently added"], ["Lesson plan.docx", "doc", "2h ago"], ["Holiday.jpg", "image", "Yesterday"], ["Notes.txt", "file", "Yesterday"], ["Report.pdf", "file", "Monday"], ["Slides.pptx", "doc", "Monday"]];
  SC.start = (g) => {
    const p = g.p;
    if (g.ver === "11") {
      const x = 480, y = 96, w = 640, h = 724; g.R(x, y, w, h, 18, p.fly, g.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.12)", 1.5, { b: 50, y: 16, c: "rgba(0,0,0,.34)" }); g.A("startmenu", x, y, w, h);
      g.R(x + 40, y + 28, w - 80, 54, 27, p.card, p.line, 1.5); g.icon("search", x + 76, y + 55, 24, p.sub); g.T("Search for apps, settings, and documents", x + 108, y + 55, 19, p.sub); g.A("startsearch", x + 40, y + 28, w - 80, 54);
      g.T("Pinned", x + 48, y + 124, 21, p.ink, { w: 700 }); g.R(x + w - 160, y + 104, 112, 40, 8, p.hot); g.T("All", x + w - 128, y + 124, 17); g.icon("chev", x + w - 82, y + 124, 16, p.ink, "right"); g.A("allapps", x + w - 160, y + 104, 112, 40); g.A("pinned", x + 36, y + 150, w - 72, 340);
      APPS11.forEach(([id, name, ic], i) => { const cx = x + 36 + (i % 6) * 94 + 47, cy = y + 150 + Math.floor(i / 6) * 102 + 36; g.icon(ic, cx, cy, 42, ic === "gear" ? p.ink : undefined); g.T(name.length > 13 ? name.slice(0, 12) + "…" : name, cx, cy + 46, 14.5, p.ink, { align: "center" }); g.A("app_" + id, cx - 46, cy - 40, 92, 104); });
      g.T("Recommended", x + 48, y + 476, 21, p.ink, { w: 700 }); g.A("recommended", x + 36, y + 500, w - 72, 130);
      REC.slice(0, 4).forEach(([n, ic, t], i) => { const cx = x + 56 + (i % 2) * 290, cy = y + 532 + Math.floor(i / 2) * 62; g.icon(ic, cx + 20, cy, 34, p.sub); g.T(n, cx + 54, cy - 9, 17); g.T(t, cx + 54, cy + 13, 14, p.sub); g.A("rec" + (i + 1), cx - 8, cy - 28, 276, 58); });
      g.R(x, y + h - 76, w, 76, 0, g.dark ? "rgba(0,0,0,.18)" : "rgba(0,0,0,.04)"); g.circle(x + 70, y + h - 38, 22, p.acc); g.icon("user", x + 70, y + h - 38, 22, p.accInk); g.T("Ali", x + 108, y + h - 38, 19); g.A("user", x + 40, y + h - 70, 160, 64);
      g.icon("power", x + w - 66, y + h - 38, 28, p.ink); g.A("power", x + w - 96, y + h - 70, 60, 64);
    } else {
      const x = 0, y = 168, w = 760, h = TOP - 168; g.R(x, y, w, h, 0, p.fly, null, 0, { b: 40, y: 0, c: "rgba(0,0,0,.4)" }); g.A("startmenu", x, y, w, h);
      g.R(0, y, 66, h, 0, "rgba(255,255,255,.06)"); [["power", "power", h - 40], ["rail_settings", "gear", h - 112], ["rail_pictures", "image", h - 184], ["rail_documents", "doc", h - 256], ["user", "user", h - 328]].forEach(([n, ic, oy]) => { g.icon(ic, 33, y + oy, 26, "#ffffff"); g.A(n, 0, y + oy - 30, 66, 60); });
      [0, 7, 14].forEach((o) => g.line(20, y + 36 + o * 0.9, 46, y + 36 + o * 0.9, "#ffffff", 2)); g.T("Most used", 90, y + 44, 17, "#9fb4d0");
      [["edge", "Microsoft Edge", "edge"], ["notepad", "Notepad", "note"], ["calculator", "Calculator", "calc"], ["clock", "Alarms & Clock", "clock"], ["calendar", "Calendar", "calendar"], ["camera", "Camera", "camera"], ["explorer", "File Explorer", "folder"], ["mail", "Mail", "mail"], ["paint", "Paint", "paint"]].forEach(([id, n, ic], i) => { const ry = y + 84 + i * 58; g.icon(ic, 112, ry + 24, 32, ic === "clock" ? "#ffffff" : undefined); g.T(n, 150, ry + 24, 19, "#ffffff"); g.A("app_" + id, 76, ry, 270, 52); });
      g.alias("app_settings", "rail_settings"); g.T("Explore", 382, y + 44, 17, "#9fb4d0"); g.A("pinned", 366, y + 72, 380, 380);
      [["mail", "Mail", "#0a5db0"], ["calendar", "Calendar", "#1f7a4d"], ["edge", "Edge", "#1766b8"], ["photos", "Photos", "#5b3fa0"], ["store", "Store", "#0b6e4f"], ["weather", "Weather", "#2b7fbf"], ["maps", "Maps", "#a63d40"], ["xbox", "Xbox", "#107c10"], ["movies", "Movies & TV", "#6b2fa5"]].forEach(([id, n, c], i) => { const tx = 366 + (i % 3) * 126, ty = y + 72 + Math.floor(i / 3) * 126; g.R(tx, ty, 118, 118, 0, c); g.icon(id === "movies" ? "movie" : id, tx + 59, ty + 50, 46); g.T(n, tx + 8, ty + 100, 15, "#ffffff"); first(g, "app_" + id, tx, ty, 118, 118); });
    }
    Win.taskbar(g, { start: true }); if (g.ver === "10") g.alias("startsearch", "search");
  };

  // ---- search --------------------------------------------------------------------------------------------------------------------------
  SC.search = (g) => {
    const p = g.p;
    if (g.ver === "11") {
      const x = 480, y = 96, w = 640, h = 724; g.R(x, y, w, h, 18, p.fly, g.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.12)", 1.5, { b: 50, y: 16, c: "rgba(0,0,0,.34)" }); g.A("startmenu", x, y, w, h);
      g.R(x + 40, y + 28, w - 80, 54, 27, p.card, p.acc, 2.5); g.icon("search", x + 76, y + 55, 24, p.sub); g.A("search_box", x + 40, y + 28, w - 80, 54);
      g.T("Top apps", x + 48, y + 138, 21, p.ink, { w: 700 }); ["edge", "calc", "note", "paint", "camera", "gear"].forEach((ic, i) => { const cx = x + 40 + i * 98 + 49; g.icon(ic, cx, y + 214, 44, ic === "gear" ? p.ink : undefined); g.T(["Edge", "Calculator", "Notepad", "Paint", "Camera", "Settings"][i], cx, y + 262, 14.5, p.ink, { align: "center" }); g.A("top_" + i, cx - 46, y + 166, 92, 118); });
      g.T("Quick searches", x + 48, y + 336, 21, p.ink, { w: 700 }); ["Weather", "Today in history", "Top news", "New movies"].forEach((t, i) => { g.R(x + 40, y + 364 + i * 60, w - 80, 52, 8, p.hot); g.icon("search", x + 74, y + 390 + i * 60, 20, p.sub); g.T(t, x + 106, y + 390 + i * 60, 18); });
      g.A("search_results", x + 40, y + 364, w - 80, 240);
    } else {
      const x = 66, y = 196, w = 700, h = TOP - 196; g.R(x, y, w, h, 0, p.fly, null, 0, { b: 40, y: 0, c: "rgba(0,0,0,.4)" }); g.A("startmenu", x, y, w, h);
      g.T("Top apps", x + 28, y + 40, 19, "#ffffff", { w: 700 }); ["edge", "calc", "note", "paint", "camera"].forEach((ic, i) => { g.R(x + 28 + i * 126, y + 68, 112, 112, 0, "rgba(255,255,255,.08)"); g.icon(ic, x + 84 + i * 126, y + 112, 44); g.T(["Edge", "Calculator", "Notepad", "Paint", "Camera"][i], x + 84 + i * 126, y + 158, 15, "#ffffff", { align: "center" }); });
      g.T("Recent", x + 28, y + 232, 19, "#ffffff", { w: 700 }); REC.slice(0, 4).forEach(([n, ic], i) => { g.icon(ic, x + 58, y + 282 + i * 60, 30); g.T(n, x + 96, y + 282 + i * 60, 18, "#ffffff"); });
      g.A("search_results", x + 20, y + 250, w - 40, 250);
    }
    Win.taskbar(g, { active: "search" }); if (g.ver === "10") { g.alias("search_box", "search"); }
  };

  // ---- quick settings / action center ----------------------------------------------------------------------------------------------------
  SC.quick = (g) => {
    const p = g.p;
    if (g.ver === "11") {
      const x = 1134, y = 350, w = 450, h = 470; g.R(x, y, w, h, 16, p.fly, g.dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.12)", 1.5, { b: 44, y: 14, c: "rgba(0,0,0,.34)" }); g.A("quickpanel", x, y, w, h);
      [["wifi", "Wi-Fi", "qs_wifi", true], ["bluetooth", "Bluetooth", "qs_bluetooth", true], ["plane", "Airplane mode", "qs_airplane", false], ["battery", "Battery saver", "qs_battery", false], ["access", "Accessibility", "qs_access", false], ["monitor", "Cast", "qs_cast", false]].forEach(([ic, n, id, on], i) => { const tx = x + 22 + (i % 3) * 138, ty = y + 24 + Math.floor(i / 3) * 108; g.R(tx, ty, 130, 84, 8, on ? p.acc : p.card, on ? null : p.line, 1.5); g.icon(ic, tx + 34, ty + 30, 26, on ? p.accInk : p.ink); g.T(n, tx + 14, ty + 64, 14.5, on ? p.accInk : p.ink); g.A(id, tx, ty, 130, 84); });
      g.icon("sun", x + 44, y + 262, 26, p.ink); g.slider(x + 86, y + 262, w - 136, 0.62); g.A("qs_brightness", x + 70, y + 238, w - 100, 48);
      g.icon("volume", x + 44, y + 332, 26, p.ink); g.slider(x + 86, y + 332, w - 136, 0.45); g.A("qs_volume", x + 70, y + 308, w - 100, 48);
      g.line(x + 20, y + 390, x + w - 20, y + 390, p.line, 1.5); g.icon("battery", x + 50, y + 430, 26, p.ink); g.T("86%", x + 76, y + 430, 18); g.icon("gear", x + w - 50, y + 430, 24, p.ink); g.A("qs_settings", x + w - 80, y + 404, 60, 52);
    } else {
      const x = W0 - 440, y = 0, w = 440, h = TOP; g.R(x, y, w, h, 0, "rgba(28,28,28,.97)", null, 0, { b: 40, y: 0, c: "rgba(0,0,0,.4)" }); g.A("quickpanel", x, y, w, h);
      g.T("Notifications", x + 24, 40, 20, "#ffffff", { w: 700 }); g.R(x + 20, 70, w - 40, 110, 0, "rgba(255,255,255,.1)"); g.T("Security and Maintenance", x + 40, 96, 17, "#ffffff"); g.T("No action needed", x + 40, 130, 16, "#c8c8c8"); g.A("notifications_list", x + 20, 70, w - 40, 110);
      [["network", "Network", "qs_wifi", true], ["bluetooth", "Bluetooth", "qs_bluetooth", true], ["sun", "Night light", "qs_nightlight", false], ["plane", "Airplane mode", "qs_airplane", false], ["access", "Focus assist", "qs_focus", false], ["battery", "Battery saver", "qs_battery", false], ["monitor", "Project", "qs_project", false], ["gear", "All settings", "qs_settings", false]].forEach(([ic, n, id, on], i) => { const tx = x + 20 + (i % 4) * 100, ty = 520 + Math.floor(i / 4) * 100; g.R(tx, ty, 94, 94, 0, on ? p.acc : "rgba(255,255,255,.12)"); g.icon(ic, tx + 47, ty + 36, 30, on ? p.accInk : "#ffffff"); g.T(n, tx + 47, ty + 76, 13, on ? p.accInk : "#ffffff", { align: "center" }); g.A(id, tx, ty, 94, 94); });
      g.icon("brush", x + 40, 460, 24, "#ffffff"); g.slider(x + 80, 460, w - 130, 0.62); g.A("qs_brightness", x + 70, 436, w - 100, 48);
    }
    Win.taskbar(g, { active: g.ver === "11" ? undefined : "notifications" });
  };

  // ---- right-click menu on the desktop ------------------------------------------------------------------------------------------------------
  function menu(g, x, y, w, items, prefix) {
    const p = g.p, rh = g.ver === "11" ? 50 : 46, v11 = g.ver === "11", total = items.reduce((a, it) => a + (it === "-" ? 14 : rh), 0) + 16; y = Math.max(20, Math.min(y, TOP - total - 14)); g.R(x, y, w, total, v11 ? 12 : 0, v11 ? p.fly : g.dark ? "#2b2b2b" : "#f2f2f2", g.dark ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.2)", 1.5, { b: 36, y: 12, c: "rgba(0,0,0,.34)" }); let cy = y + 8;
    items.forEach((it) => { if (it === "-") { g.line(x + 14, cy + 7, x + w - 14, cy + 7, p.line, 1.5); cy += 14; return; } const [name, id, ic, sub] = it; if (ic) g.icon(ic, x + 34, cy + rh / 2, 22, p.ink); g.T(name, x + (ic ? 66 : 28), cy + rh / 2, 19, p.ink); if (sub === ">") g.icon("chev", x + w - 30, cy + rh / 2, 16, p.sub, "right"); else if (sub) g.T(sub, x + w - 24, cy + rh / 2, 15, p.sub, { align: "right" }); if (id) g.A(id, x + 4, cy, w - 8, rh); cy += rh; });
    g.A("contextmenu", x, y, w, total); return total;
  }
  SC.context = (g) => {
    Win.taskbar(g);
    const items = g.ver === "11" ? [["View", "ctx_view", "monitor", ">"], ["Sort by", "ctx_sort", "apps", ">"], ["Refresh", "ctx_refresh", "refresh"], "-", ["New", "ctx_new", "plus", ">"], "-", ["Display settings", "ctx_display", "monitor"], ["Personalize", "ctx_personalize", "brush"], "-", ["Open in Terminal", "ctx_terminal", "terminal"], ["Show more options", "ctx_more", "apps", "Shift+F10"]] : [["View", "ctx_view", null, ">"], ["Sort by", "ctx_sort", null, ">"], ["Refresh", "ctx_refresh"], "-", ["Paste", "ctx_paste"], ["Paste shortcut", "ctx_pasteshortcut"], "-", ["New", "ctx_new", null, ">"], "-", ["Display settings", "ctx_display", "monitor"], ["Personalize", "ctx_personalize", "brush"]];
    menu(g, 620, 250, g.ver === "11" ? 420 : 440, items);
  };

  // ---- Run dialog ----------------------------------------------------------------------------------------------------------------------
  SC.run = (g) => {
    Win.taskbar(g, { start: false }); const p = g.p, v11 = g.ver === "11", x = 28, w = 660, h = 340, y = TOP - 16 - h;
    g.R(x, y, w, h, v11 ? 14 : 0, p.win, g.dark ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.2)", 1.5, { b: 44, y: 14, c: "rgba(0,0,0,.4)" }); g.A("rundialog", x, y, w, h);
    g.icon("terminal", x + 30, y + 30, 24); g.T("Run", x + 58, y + 30, 19); g.icon("close", x + w - 36, y + 30, 20, p.ink); g.A("run_close", x + w - 64, y, 64, 60);
    g.icon("apps", x + 62, y + 118, 56, p.acc); g.T("Type the name of a program, folder, document, or", x + 120, y + 98, 18); g.T("Internet resource, and Windows will open it for you.", x + 120, y + 128, 18);
    g.T("Open:", x + 34, y + 202, 19); g.R(x + 120, y + 174, w - 160, 56, v11 ? 8 : 2, p.card, p.acc, 2.5); g.A("run_input", x + 120, y + 174, w - 160, 56); g.icon("chev", x + w - 60, y + 202, 18, p.sub);
    g.btn("OK", x + w - 440, y + h - 76, 120, 52, true); g.A("run_ok", x + w - 440, y + h - 76, 120, 52); g.btn("Cancel", x + w - 308, y + h - 76, 120, 52); g.A("run_cancel", x + w - 308, y + h - 76, 120, 52); g.btn("Browse…", x + w - 176, y + h - 76, 140, 52); g.A("run_browse", x + w - 176, y + h - 76, 140, 52);
  };

  // ---- Settings ------------------------------------------------------------------------------------------------------------------------
  const NAV11 = [["system", "System", "monitor"], ["bluetooth", "Bluetooth & devices", "bluetooth"], ["network", "Network & internet", "wifi"], ["personalization", "Personalization", "brush"], ["apps", "Apps", "apps"], ["accounts", "Accounts", "user"], ["time", "Time & language", "clock"], ["gaming", "Gaming", "game"], ["accessibility", "Accessibility", "access"], ["privacy", "Privacy & security", "shield"], ["update", "Windows Update", "refresh"]];
  const SEL = { home: "system", display: "system", personalization: "personalization", network: "network", update: "update" };
  const TITLES = { home: "System", display: "System  ›  Display", personalization: "Personalization", network: "Network & internet", update: "Windows Update" };
  const row = (g, x, y, w, h, ic, t, sub, right, id, on) => {
    const p = g.p; g.R(x, y, w, h, g.ver === "11" ? 8 : 0, p.card, p.line, 1.5); if (ic) g.icon(ic, x + 40, y + h / 2, 28, p.ink); g.T(t, x + (ic ? 82 : 24), y + h / 2 - (sub ? 12 : 0), 20, p.ink); if (sub) g.T(sub, x + (ic ? 82 : 24), y + h / 2 + 15, 15, p.sub);
    if (right === ">") g.icon("chev", x + w - 36, y + h / 2, 18, p.sub, "right"); else if (right === "toggle") g.toggle(x + w - 100, y + h / 2 - 16, on); else if (right && right.startsWith("drop:")) g.drop(right.slice(5), x + w - 290, y + h / 2 - 24, 260, 48); else if (right && right.startsWith("btn:")) g.btn(right.slice(4), x + w - 224, y + h / 2 - 26, 190, 52, true);
    if (id) g.A(id, x, y, w, h);
  };
  /** the main controls of a settings page (the same in both Windows versions) */
  function controls(g, page, x, y, w) {
    const p = g.p, rh = 84, gap = 10, R = (i, ic, t, sub, right, id, on) => row(g, x, y + i * (rh + gap), w, rh, ic, t, sub, right, id, on);
    if (page === "home") { [["monitor", "Display", "Monitors, brightness, night light, display profile", "card_display"], ["volume", "Sound", "Volume levels, output, input, sound devices", "card_sound"], ["bell", "Notifications", "Alerts from apps and system", "card_notifications"], ["power", "Power & battery", "Sleep, battery usage, battery saver", "card_power"], ["desktop", "Storage", "Storage space, drives, configuration rules", "card_storage"], ["monitor", "About", "Device specifications, rename PC, Windows specifications", "card_about"]].forEach(([ic, t, s, id], i) => R(i, ic, t, s, ">", id)); }
    else if (page === "display") { row(g, x, y, w, 100, "brush", "Brightness", "Adjust the brightness of the built-in display", null, "brightness_row"); g.slider(x + w - 360, y + 50, 300, 0.62); g.A("brightness", x + w - 380, y + 24, 340, 52);
      row(g, x, y + 110, w, rh, "clock", "Night light", "Use warmer colors to help block blue light", "toggle", "nightlight", false); g.A("nightlight_toggle", x + w - 110, y + 110 + 20, 80, 44);
      row(g, x, y + 204, w, rh, "monitor", "Scale", "Change the size of text, apps, and other items", "drop:125%", "scale"); row(g, x, y + 298, w, rh, "monitor", "Display resolution", "Adjust the resolution to fit your connected display", "drop:1920 × 1080", "resolution"); row(g, x, y + 392, w, rh, "refresh", "Display orientation", null, "drop:Landscape", "orientation"); }
    else if (page === "personalization") { g.R(x, y, w, 170, 10, g.dark ? "#16284f" : "#bcd3f3", g.p.line, 1.5); g.R(x + 40, y + 24, 250, 122, 8, g.dark ? "#2a5dc4" : "#6fa0e8"); g.R(x + 310, y + 24, 400, 36, 6, g.p.card); g.T("Select a theme to apply", x + 330, y + 42, 17, g.p.sub); [0, 1, 2, 3].forEach((i) => g.R(x + 310 + i * 100, y + 76, 90, 70, 8, ["#3a7bd5", "#6a4fc4", "#1d9a6c", "#c9582b"][i])); g.A("theme_preview", x, y, w, 170);
      [["image", "Background", "Background image, color, slideshow", "card_background"], ["brush", "Colors", "Accent color, transparency effects, color theme", "card_colors"], ["monitor", "Themes", "Install, create, manage", "card_themes"], ["desktop", "Lock screen", "Lock screen images, apps, animations", "card_lockscreen"], ["taskview", "Taskbar", "Taskbar behaviors, system pins", "card_taskbar"]].forEach(([ic, t, s, id], i) => row(g, x, y + 184 + i * 94, w, rh, ic, t, s, ">", id)); }
    else if (page === "network") { row(g, x, y, w, 110, "wifi", "Wi-Fi", "Connected, secured", "toggle", "card_wifi", true); g.A("wifi_toggle", x + w - 110, y + 30, 80, 44); row(g, x, y + 120, w, rh, "network", "Ethernet", "Authentication, metered network", ">", "card_ethernet"); row(g, x, y + 214, w, rh, "shield", "VPN", "Add, connect, manage", ">", "card_vpn"); row(g, x, y + 308, w, rh, "plane", "Airplane mode", "Stop all wireless communication", "toggle", "card_airplane", false); g.A("airplane_toggle", x + w - 110, y + 308 + 20, 80, 44); row(g, x, y + 402, w, rh, "wifi", "Mobile hotspot", "Share your internet connection with other devices", "toggle", "card_hotspot", false); }
    else if (page === "update") { g.R(x, y, w, 190, g.ver === "11" ? 10 : 0, g.p.card, g.p.line, 1.5); g.icon("refresh", x + 70, y + 70, 56, g.p.acc); g.T("You're up to date", x + 130, y + 56, 26, g.p.ink, { w: 700 }); g.T("Last checked: today, 10:35 AM", x + 130, y + 96, 17, g.p.sub); g.btn("Check for updates", x + 130, y + 124, 230, 52, true); g.A("check_updates", x + 130, y + 124, 230, 52); g.A("update_status", x, y, w, 190);
      row(g, x, y + 204, w, rh, "clock", "Pause updates", null, "drop:Pause for 1 week", "card_pause"); row(g, x, y + 298, w, rh, "refresh", "Update history", null, ">", "card_history"); row(g, x, y + 392, w, rh, "gear", "Advanced options", "Optional updates, delivery optimization", ">", "card_advanced"); }
  }
  SC.settings = (g) => {
    const p = g.p, page = Win.PAGES.includes(g.d.page) ? g.d.page : "home", v11 = g.ver === "11", wx = 200, wy = 50, ww = 1200, wh = 746, f = Win.windowFrame(g, wx, wy, ww, wh, "Settings", "gear");
    if (v11) {
      g.R(wx + 24, f.top + 10, 300, 52, 26, p.card, p.line, 1.5); g.icon("search", wx + 58, f.top + 36, 22, p.sub); g.T("Find a setting", wx + 88, f.top + 36, 18, p.sub); g.A("settings_search", wx + 24, f.top + 10, 300, 52);
      NAV11.forEach(([id, n, ic], i) => { const y = f.top + 74 + i * 54, sel = SEL[page] === id; if (sel) { g.R(wx + 16, y, 316, 48, 8, p.sel); g.R(wx + 16, y + 11, 4, 26, 2, p.acc); } g.icon(ic, wx + 52, y + 24, 24, p.ink); g.T(n, wx + 88, y + 24, 18.5, p.ink); g.A("nav_" + id, wx + 16, y, 316, 48); });
      g.T(TITLES[page], wx + 372, f.top + 40, 32, p.ink, { w: 700 }); g.A("page_title", wx + 366, f.top + 14, 700, 56); controls(g, page, wx + 366, f.top + 84, ww - 366 - 36);
    } else if (page === "home") {
      g.R(wx, f.top, ww, f.h, 0, p.win); g.R(wx + 360, f.top + 16, 480, 48, 2, p.card, p.line, 1.5); g.icon("search", wx + 394, f.top + 40, 22, p.sub); g.T("Find a setting", wx + 424, f.top + 40, 18, p.sub); g.A("settings_search", wx + 360, f.top + 16, 480, 48);
      [["system", "System", "Display, sound, notifications, power", "monitor"], ["bluetooth", "Devices", "Bluetooth, printers, mouse", "bluetooth"], ["phone", "Phone", "Link your Android, iPhone", "monitor"], ["network", "Network & Internet", "Wi-Fi, airplane mode, VPN", "wifi"], ["personalization", "Personalization", "Background, lock screen, colors", "brush"], ["apps", "Apps", "Uninstall, defaults, optional features", "apps"], ["accounts", "Accounts", "Your accounts, email, sync, work, family", "user"], ["time", "Time & Language", "Speech, region, date", "clock"], ["gaming", "Gaming", "Game bar, captures, Game Mode", "game"], ["accessibility", "Ease of Access", "Narrator, magnifier, high contrast", "access"], ["privacy", "Privacy", "Location, camera, microphone", "shield"], ["update", "Update & Security", "Windows Update, recovery, backup", "refresh"]].forEach(([id, n, s, ic], i) => { const tx = wx + 40 + (i % 3) * 380, ty = f.top + 100 + Math.floor(i / 3) * 146; g.R(tx, ty, 360, 128, 0, p.card); g.icon(ic, tx + 52, ty + 52, 40, p.acc); g.T(n, tx + 100, ty + 44, 21, p.ink); g.T(s.length > 30 ? s.slice(0, 29) + "…" : s, tx + 100, ty + 78, 14.5, p.sub); g.A("nav_" + id, tx, ty, 360, 128); });
    } else {
      const left = { display: ["Display", "Sound", "Notifications & actions", "Focus assist", "Power & sleep", "Storage"], personalization: ["Background", "Colors", "Lock screen", "Themes", "Start", "Taskbar"], network: ["Status", "Wi-Fi", "Ethernet", "Dial-up", "VPN", "Airplane mode"], update: ["Windows Update", "Delivery Optimization", "Windows Security", "Backup", "Troubleshoot", "Recovery"] }[page], ids = { display: ["display", "sound", "notifications", "focus", "power", "storage"], personalization: ["background", "colors", "lockscreen", "themes", "start", "taskbar"], network: ["status", "wifi", "ethernet", "dialup", "vpn", "airplane"], update: ["windowsupdate", "delivery", "security", "backup", "troubleshoot", "recovery"] }[page];
      g.R(wx + 24, f.top + 16, 40, 40, 0, p.hot); g.icon("home", wx + 44, f.top + 36, 22, p.ink); g.T(page === "display" ? "System" : TITLES[page].split("›")[0].trim(), wx + 80, f.top + 36, 22, p.ink, { w: 700 });
      g.R(wx + 24, f.top + 72, 300, 46, 0, p.card, p.line, 1.5); g.icon("search", wx + 52, f.top + 95, 20, p.sub); g.T("Find a setting", wx + 76, f.top + 95, 17, p.sub); left.forEach((n, i) => { const y = f.top + 136 + i * 56; if (i === 0) { g.R(wx + 24, y, 300, 50, 0, p.sel); g.R(wx + 24, y, 5, 50, 0, p.acc); } g.T(n, wx + 52, y + 25, 18.5, p.ink); g.A("card_" + ids[i], wx + 24, y, 300, 50); });
      g.T(left[0], wx + 372, f.top + 40, 30, p.ink, { w: 700 }); controls(g, page === "display" ? "display" : page, wx + 366, f.top + 84, ww - 366 - 36);
      g.alias("nav_" + SEL[page], "card_" + ids[0]);
    }
    Win.taskbar(g, { active: "settings" });
  };

  // ---- File Explorer -------------------------------------------------------------------------------------------------------------------
  const FILES = [["Projects", "folder"], ["Photos", "folder"], ["Reports", "folder"], ["Budget 2026.xlsx", "sheet"], ["Notes.txt", "file"], ["Lesson.docx", "doc"], ["Holiday.jpg", "image"], ["Slides.pptx", "doc"]];
  const META = [["Today 09:12", "File folder", ""], ["Yesterday 18:40", "File folder", ""], ["Mon 14:03", "File folder", ""], ["12/10/2026 11:20", "Excel Worksheet", "48 KB"], ["12/09/2026 08:01", "Text Document", "2 KB"], ["12/08/2026 16:45", "Word Document", "126 KB"], ["12/02/2026 20:15", "JPG File", "3.2 MB"], ["11/28/2026 10:30", "PowerPoint", "2.1 MB"]];
  function explorer(g, selected) {
    const p = g.p, v11 = g.ver === "11", wx = 150, wy = 44, ww = 1300, wh = 756, f = Win.windowFrame(g, wx, wy, ww, wh, "Documents", "folder"); let y = f.top;
    if (v11) { g.R(wx + 12, y + 2, ww - 24, 60, 8, p.win); g.R(wx + 20, y + 10, 128, 44, 8, p.hot); g.icon("plus", wx + 50, y + 32, 22, p.ink); g.T("New", wx + 78, y + 32, 18); g.icon("chev", wx + 128, y + 32, 14, p.ink); g.A("ex_new", wx + 20, y + 10, 128, 44);
      [["cut", "ex_cut", "cut"], ["copy", "ex_copy", "copy"], ["paste", "ex_paste", "paste"], ["rename", "ex_rename", "brush"], ["share", "ex_share", "share"], ["delete", "ex_delete", "trash"]].forEach(([n, id, ic], i) => { const x = wx + 176 + i * 62; g.icon(ic, x + 24, y + 32, 24, p.ink); g.A(id, x, y + 8, 50, 48); });
      g.T("Sort", wx + 580, y + 32, 18); g.icon("chev", wx + 624, y + 32, 14, p.ink); g.A("ex_sort", wx + 560, y + 8, 100, 48); g.T("View", wx + 700, y + 32, 18); g.icon("chev", wx + 744, y + 32, 14, p.ink); g.A("ex_view", wx + 680, y + 8, 100, 48); y += 66; }
    else { ["File", "Home", "Share", "View"].forEach((t, i) => { const x = wx + 20 + i * 110; if (i === 1) g.R(x, y + 4, 100, 40, 0, p.pane, p.line, 1.5); g.T(t, x + 50, y + 24, 18, i === 0 ? "#ffffff" : p.ink, { align: "center" }); if (i === 0) { g.R(x, y + 4, 100, 40, 0, p.acc); g.T(t, x + 50, y + 24, 18, "#ffffff", { align: "center" }); } g.A("ribbon_" + t.toLowerCase(), x, y + 4, 100, 40); });
      g.R(wx, y + 44, ww, 118, 0, p.pane, p.line, 1.5); [["copy", "Copy", "ex_copy", "copy", 40], ["paste", "Paste", "ex_paste", "paste", 130], ["cut", "Cut", "ex_cut", "cut", 220], ["move", "Move to", "ex_moveto", "folder", 340], ["delete", "Delete", "ex_delete", "trash", 450], ["rename", "Rename", "ex_rename", "brush", 560], ["new", "New folder", "ex_new", "folder", 700]].forEach(([k, n, id, ic, ox]) => { g.icon(ic, wx + ox + 36, y + 84, 36, p.ink); g.T(n, wx + ox + 36, y + 140, 15, p.ink, { align: "center" }); g.A(id, wx + ox - 4, y + 52, 84, 104); }); g.alias("ex_view", "ribbon_view"); g.alias("ex_sort", "ribbon_view"); y += 168; }
    // address bar + search
    g.icon("chev", wx + 40, y + 28, 20, p.sub, "left"); g.icon("chev", wx + 86, y + 28, 20, p.sub, "right"); g.icon("chev", wx + 132, y + 28, 20, p.sub, "up");
    g.R(wx + 170, y + 4, ww - 560, 48, v11 ? 8 : 0, p.card, p.line, 1.5); g.icon("folder", wx + 204, y + 28, 24); g.T("This PC   ›   Documents", wx + 236, y + 28, 18.5); g.A("addressbar", wx + 170, y + 4, ww - 560, 48);
    g.R(wx + ww - 366, y + 4, 340, 48, v11 ? 8 : 0, p.card, p.line, 1.5); g.icon("search", wx + ww - 330, y + 28, 22, p.sub); g.T("Search Documents", wx + ww - 300, y + 28, 17.5, p.sub); g.A("ex_search", wx + ww - 366, y + 4, 340, 48); y += 64;
    // navigation pane
    g.R(wx + 12, y, 280, f.top + f.h - y - 40, 0, "rgba(0,0,0,0)"); const nav = v11 ? [["ex_home", "Home", "home"], ["ex_gallery", "Gallery", "image"], null, ["ex_desktop", "Desktop", "desktop"], ["ex_downloads", "Downloads", "download"], ["ex_documents", "Documents", "doc"], ["ex_pictures", "Pictures", "image"], ["ex_music", "Music", "music"], ["ex_videos", "Videos", "video"], null, ["ex_thispc", "This PC", "monitor"], ["ex_network", "Network", "network"]] : [["ex_quick", "Quick access", "home"], ["ex_desktop", "Desktop", "desktop"], ["ex_downloads", "Downloads", "download"], ["ex_documents", "Documents", "doc"], ["ex_pictures", "Pictures", "image"], null, ["ex_onedrive", "OneDrive", "network"], ["ex_thispc", "This PC", "monitor"], ["ex_network", "Network", "network"]];
    let ny = y + 6; nav.forEach((it) => { if (!it) { g.line(wx + 28, ny + 8, wx + 276, ny + 8, p.line, 1.5); ny += 18; return; } const [id, n, ic] = it, sel = id === "ex_documents"; if (sel) g.R(wx + 16, ny, 268, 44, v11 ? 8 : 0, p.sel); g.icon(ic, wx + 48, ny + 22, 24, p.ink); g.T(n, wx + 84, ny + 22, 18); g.A(id, wx + 16, ny, 268, 44); ny += 48; });
    g.line(wx + 300, y, wx + 300, f.top + f.h - 40, p.line, 1.5);
    // file list
    const lx = wx + 322, lw = ww - 346; g.T("Name", lx + 66, y + 20, 16, p.sub); g.T("Date modified", lx + 440, y + 20, 16, p.sub); g.T("Type", lx + 660, y + 20, 16, p.sub); g.T("Size", lx + 850, y + 20, 16, p.sub); g.line(lx, y + 42, lx + lw, y + 42, p.line, 1.5); g.A("ex_columns", lx, y, lw, 42);
    const rp = Math.min(58, (f.top + f.h - 44 - (y + 48)) / 8);      // row pitch: all 8 rows must fit inside the window (the Windows 10 ribbon takes room)
    FILES.forEach(([n, ic], i) => { const ry = y + 48 + i * rp; if (selected === i + 1) g.R(lx, ry, lw, rp - 4, v11 ? 8 : 0, p.sel, p.acc, 1.5); g.icon(ic, lx + 34, ry + (rp - 4) / 2, 34, ic === "file" ? "#8a8a8a" : undefined); g.T(n, lx + 66, ry + (rp - 4) / 2, 18.5); g.T(META[i][0], lx + 440, ry + (rp - 4) / 2, 16, p.sub); g.T(META[i][1], lx + 660, ry + (rp - 4) / 2, 16, p.sub); g.T(META[i][2], lx + 850, ry + (rp - 4) / 2, 16, p.sub); g.A("item" + (i + 1), lx, ry, lw, rp - 4); });
    g.A("items", lx, y + 48, lw, rp * 8); g.T("8 items", wx + 24, f.top + f.h - 22, 16, p.sub);
    return { y, lx, lw, rp };
  }
  SC.explorer = (g) => { explorer(g, 0); Win.taskbar(g, { active: "explorer" }); };
  SC.filemenu = (g) => {
    const info = explorer(g, 6); Win.taskbar(g, { active: "explorer" }); const x = info.lx + 360, y = Math.max(20, Math.min(info.y + 48 + 5 * info.rp + 20, TOP - 590 - 14));
    if (g.ver === "11") { const p = g.p, w = 400; g.R(x, y, w, 590, 12, p.fly, g.dark ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.2)", 1.5, { b: 36, y: 12, c: "rgba(0,0,0,.34)" }); g.A("contextmenu", x, y, w, 590);
      [["cut", "fm_cut"], ["copy", "fm_copy"], ["brush", "fm_rename"], ["share", "fm_share"], ["trash", "fm_delete"]].forEach(([ic, id], i) => { g.icon(ic, x + 48 + i * 76, y + 42, 26, p.ink); g.A(id, x + 14 + i * 76, y + 10, 68, 64); }); g.line(x + 14, y + 86, x + w - 14, y + 86, p.line, 1.5);
      [["Open", "fm_open", "folder", "Enter"], ["Open with", "fm_openwith", "apps", ">"], ["Add to Favorites", null, "star"], ["Compress to ZIP file", null, "folder"], ["Copy as path", null, "file", "Ctrl+Shift+C"], ["Properties", "fm_properties", "gear", "Alt+Enter"], "-", ["Show more options", "fm_more", "apps", "Shift+F10"]].forEach((it, i, arr) => { if (it === "-") { g.line(x + 14, y + 98 + i * 58 + 8, x + w - 14, y + 98 + i * 58 + 8, p.line, 1.5); return; } const [n, id, ic, sub] = it, ry = y + 98 + i * 58 - (i > 6 ? 40 : 0); if (ic && ic !== "star") g.icon(ic, x + 40, ry + 25, 22, p.ink); else if (ic === "star") g.icon("home", x + 40, ry + 25, 22, p.ink); g.T(n, x + 76, ry + 25, 18.5); if (sub === ">") g.icon("chev", x + w - 30, ry + 25, 16, p.sub, "right"); else if (sub) g.T(sub, x + w - 22, ry + 25, 14.5, p.sub, { align: "right" }); if (id) g.A(id, x + 6, ry, w - 12, 50); }); }
    else menu(g, x, y, 420, [["Open", "fm_open"], ["Open with", "fm_openwith", null, ">"], ["Share", "fm_share"], "-", ["Send to", null, null, ">"], "-", ["Cut", "fm_cut"], ["Copy", "fm_copy"], "-", ["Create shortcut", null], ["Delete", "fm_delete"], ["Rename", "fm_rename"], "-", ["Properties", "fm_properties"]]);
  };

  // ---- Task Manager --------------------------------------------------------------------------------------------------------------------
  SC.taskmgr = (g) => {
    const p = g.p, v11 = g.ver === "11", wx = 190, wy = 46, ww = 1220, wh = 750, f = Win.windowFrame(g, wx, wy, ww, wh, "Task Manager", "monitor"); let x0 = wx, y0 = f.top;
    if (v11) { g.R(wx, y0, 240, f.h, 0, p.pane); [["tm_processes", "Processes", "apps"], ["tm_performance", "Performance", "monitor"], ["tm_history", "App history", "clock"], ["tm_startup", "Startup apps", "power"], ["tm_users", "Users", "user"], ["tm_details", "Details", "doc"], ["tm_services", "Services", "gear"]].forEach(([id, n, ic], i) => { const y = y0 + 20 + i * 58; if (i === 0) { g.R(wx + 12, y, 216, 50, 8, p.sel); g.R(wx + 12, y + 12, 4, 26, 2, p.acc); } g.icon(ic, wx + 44, y + 25, 24, p.ink); g.T(n, wx + 78, y + 25, 18.5); g.A(id, wx + 12, y, 216, 50); }); x0 = wx + 240; }
    else { ["Processes", "Performance", "App history", "Startup", "Users", "Details", "Services"].forEach((n, i) => { const x = wx + 14 + i * 140; if (i === 0) g.R(x, y0 + 8, 136, 44, 0, p.card, p.line, 1.5); g.T(n, x + 68, y0 + 30, 18, p.ink, { align: "center" }); g.A(["tm_processes", "tm_performance", "tm_history", "tm_startup", "tm_users", "tm_details", "tm_services"][i], x, y0 + 8, 136, 44); }); y0 += 56; }
    const tx = x0 + 26, tw = wx + ww - tx - 26; g.T("Processes", tx, y0 + 40, v11 ? 30 : 22, p.ink, { w: 700 }); if (v11) { g.btn("Run new task", wx + ww - 440, y0 + 14, 190, 52); g.A("tm_runtask", wx + ww - 440, y0 + 14, 190, 52); g.btn("End task", wx + ww - 236, y0 + 14, 190, 52, false); g.A("tm_endtask", wx + ww - 236, y0 + 14, 190, 52); }
    const hy = y0 + (v11 ? 90 : 60), cols = [["Name", 0, "tm_name"], ["Status", 360, "tm_status"], ["CPU", 500, "tm_cpu"], ["Memory", 620, "tm_memory"], ["Disk", 740, "tm_disk"], ["Network", 850, "tm_network"]]; g.R(tx, hy, tw, 50, 0, "rgba(0,0,0,0)"); cols.forEach(([n, ox, id]) => { g.T(n, tx + 34 + ox, hy + 25, 17, p.sub); g.A(id, tx + ox + 20, hy, 120, 50); }); g.line(tx, hy + 52, tx + tw, hy + 52, p.line, 1.5);
    const rows = [["Chrome (3)", "Not responding", "0%", "812.4 MB", "0 MB/s", "0 Mbps", "folder"], ["Microsoft Edge (6)", "", "1.2%", "386.0 MB", "0.1 MB/s", "0.2 Mbps", "edge"], ["Notepad", "", "0%", "8.1 MB", "0 MB/s", "0 Mbps", "note"], ["Desktop Window Manager", "", "1.9%", "96.4 MB", "0 MB/s", "0 Mbps", "monitor"], ["Windows Explorer", "", "0.3%", "74.8 MB", "0 MB/s", "0 Mbps", "folder"], ["Antimalware Service Executable", "", "2.4%", "211.7 MB", "0.2 MB/s", "0 Mbps", "shield"]];
    g.T("Apps (3)", tx + 14, hy + 82, 17, p.acc, { w: 700 }); rows.forEach((r, i) => { const ry = hy + 104 + i * 62 + (i > 2 ? 40 : 0); if (i === 3) g.T("Background processes (3)", tx + 14, ry - 36, 17, p.acc, { w: 700 }); if (i === 0) g.R(tx, ry, tw, 56, v11 ? 8 : 0, p.sel, p.acc, 1.5); g.icon(r[6], tx + 36, ry + 28, 26, r[6] === "note" ? undefined : p.ink); g.T(r[0], tx + 70, ry + 28, 18); g.T(r[1], tx + 394, ry + 28, 17, i === 0 ? "#d13438" : p.sub); [[r[2], 500 + 30], [r[3], 620 + 30], [r[4], 740 + 30], [r[5], 850 + 30]].forEach(([t, ox], k) => { if (k < 2 && i < 3) g.R(tx + ox - 14, ry + 6, 110, 44, 0, `rgba(255,185,0,${0.1 + (i === 0 && k === 1 ? 0.35 : i === 1 ? 0.18 : 0.06)})`); g.T(t, tx + ox, ry + 28, 17, p.ink); }); g.A("tm_row" + (i + 1), tx, ry, tw, 56); });
    if (!v11) { g.btn("End task", wx + ww - 220, wy + wh - 72, 180, 48); g.A("tm_endtask", wx + ww - 220, wy + wh - 72, 180, 48); g.A("tm_runtask", wx + 30, wy + 6, 1, 1); }
    Win.taskbar(g, { active: "explorer" });
  };

  SC.desktop = (g) => { Win.taskbar(g); };

  // ---- composing + public API -------------------------------------------------------------------------------------------------------------
  function compose(g) { Win.wallpaper(g); Win.desktopIcons(g); (SC[g.d.screen] || SC.desktop)(g); }
  const cache = new Map();
  /** all named elements of a screen as percentages of the screen: { start: {x,y,w,h}, … } (cached) */
  Win.anchors = (d) => {
    const dd = { ver: d.ver === "10" ? "10" : "11", screen: SC[d.screen] ? d.screen : "desktop", page: Win.PAGES.includes(d.page) ? d.page : "home" }, key = dd.ver + "|" + dd.screen + "|" + dd.page; let a = cache.get(key);
    if (!a) { const g = Win.make(null, null, dd, true); compose(g); a = g.anchors; cache.set(key, a); } return a;
  };
  Win.anchor = (d, name) => Win.anchors(d)[String(name).toLowerCase()] || null;
  /** paints the screen into the rectangle (x, y, w, h) of ctx */
  Win.draw = (ctx, S, x, y, w, h, d) => {
    const g = Win.make(ctx, S, d, false); ctx.save(); ctx.translate(x, y); ctx.scale(w / W0, h / H0); ctx.beginPath(); ctx.rect(0, 0, W0, H0); ctx.clip(); compose(g); ctx.restore();
  };
  Win.screenNames = () => Object.keys(SC);
})();
