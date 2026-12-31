/* ===========================================================================
   Nigar Studio — audio: built-in royalty-free music & sound effects (generated, no files),
   narration clips, ducking, live playback, offline mixdown for export, microphone recording
   صدا: موسیقی و جلوه‌های صوتی داخلی (تولید زنده) · ضبط صدا · میکس برای خروجی
   =========================================================================== */
(function () {
  "use strict";
  const NS = window.NS, { clamp, N } = NS;
  const SR = 44100;
  const A = (NS.audio = { cache: new Map(), sfxBuf: {}, musicBuf: new Map() });
  A.ctx = () => (A._ctx || (A._ctx = new (window.AudioContext || window.webkitAudioContext)()));
  A.MOODS = {
    none: { n: N("بدون موسیقی", "بێ مۆسیقا", "No music") },
    calm: { n: N("آرام", "ئارام", "Calm"), bpm: 72 }, inspire: { n: N("الهام‌بخش", "ئیلهامبەخش", "Inspiring"), bpm: 100 }, tech: { n: N("فناوری", "تەکنەلۆجی", "Tech"), bpm: 112 },
    epic: { n: N("حماسی", "حەماسی", "Epic"), bpm: 84 }, warm: { n: N("گرم و صمیمی", "گەرم", "Warm"), bpm: 92 }, oriental: { n: N("شرقی", "ڕۆژهەڵاتی", "Oriental"), bpm: 78 }, lofi: { n: N("لوفی", "لۆفی", "Lo-fi"), bpm: 80 },
    // promo kit (1.9.0)
    promo: { n: N("تبلیغاتی پرانرژی", "ڕیکلامی بەهێز", "Promo drive"), bpm: 124 }, neon: { n: N("نئون (سینتی‌وِیو)", "نیۆن (سینتوەیڤ)", "Neon synthwave"), bpm: 108 },
    cinema: { n: N("سینمایی", "سینەمایی", "Cinematic build"), bpm: 90 }, sunny: { n: N("شاد و روشن", "دڵخۆش و ڕووناک", "Sunny upbeat"), bpm: 100 },
  };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const PROG = {   // chords as MIDI note arrays, one bar each
    calm: [[48, 55, 59, 64], [45, 52, 57, 60], [41, 48, 52, 57], [43, 50, 55, 59]],
    inspire: [[48, 52, 55, 60], [43, 47, 50, 55], [45, 48, 52, 57], [41, 45, 48, 53]],
    tech: [[45, 48, 52, 57], [41, 45, 48, 53], [48, 52, 55, 60], [43, 47, 50, 55]],
    epic: [[38, 45, 50, 53], [34, 41, 46, 50], [41, 48, 53, 57], [36, 43, 48, 52]],
    warm: [[43, 50, 55, 59], [40, 47, 52, 55], [48, 52, 55, 60], [38, 45, 50, 54]],
    lofi: [[50, 53, 57, 60], [43, 47, 50, 53], [48, 52, 55, 59], [45, 48, 52, 55]],
    oriental: [[50, 57, 62], [50, 57, 62], [48, 55, 60], [50, 57, 62]],
    promo: [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]],
    neon: [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]],
    cinema: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]],
    sunny: [[48, 52, 55, 60], [41, 45, 48, 53], [43, 47, 50, 55], [48, 52, 55, 60]],
  };
  const HIJAZ = [50, 51, 54, 55, 57, 58, 60, 62, 63, 66, 67, 69];   // D Eb F# G A Bb C D…

  /** one loop of music (8 bars) → AudioBuffer (async: OfflineAudioContext) */
  A.music = async (mood) => {
    if (A.musicBuf.has(mood)) return A.musicBuf.get(mood);
    const m = A.MOODS[mood]; if (!m || !m.bpm) return null;
    const beat = 60 / m.bpm, bar = beat * 4, bars = 8, len = bar * bars, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, oc = new OC(2, Math.ceil(len * SR), SR), rnd = NS.rng(NS.hash(mood));
    const out = oc.createGain(); out.gain.value = 0.9; out.connect(oc.destination);
    const env = (g, t, a, d, peak, sus = 0, rel = 0.1) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0002), t + a + d); g.gain.linearRampToValueAtTime(0, t + a + d + rel); };
    const osc = (type, f, t, dur, peak, a, det = 0, dest = out, lp = 0) => { const o = oc.createOscillator(), g = oc.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; let node = g; if (lp) { const fl = oc.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = lp; g.connect(fl); node = fl; } o.connect(g); node.connect(dest); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + dur - Math.min(a * 2, dur * 0.4)); g.gain.linearRampToValueAtTime(0, t + dur); o.start(t); o.stop(t + dur + 0.05); };
    const pluck = (f, t, peak, type = "triangle", dec = 0.5, lp = 3200) => { const o = oc.createOscillator(), g = oc.createGain(), fl = oc.createBiquadFilter(); o.type = type; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.setValueAtTime(lp, t); fl.frequency.exponentialRampToValueAtTime(500, t + dec); o.connect(g); g.connect(fl); fl.connect(out); env(g, t, 0.006, dec, peak, 0.0002, 0.08); o.start(t); o.stop(t + dec + 0.2); };
    const noiseBuf = (() => { const b = oc.createBuffer(1, SR, SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; return b; })();
    const hat = (t, peak, dec = 0.05) => { const s = oc.createBufferSource(), g = oc.createGain(), f = oc.createBiquadFilter(); s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = 7000; s.connect(f); f.connect(g); g.connect(out); env(g, t, 0.002, dec, peak, 0.0002, 0.02); s.start(t); s.stop(t + dec + 0.1); };
    const kick = (t, peak = 0.55) => { const o = oc.createOscillator(), g = oc.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); o.connect(g); g.connect(out); env(g, t, 0.003, 0.22, peak, 0.0002, 0.05); o.start(t); o.stop(t + 0.35); };
    const clap = (t, peak) => { const s = oc.createBufferSource(), g = oc.createGain(), f = oc.createBiquadFilter(); s.buffer = noiseBuf; f.type = "bandpass"; f.frequency.value = 1800; s.connect(f); f.connect(g); g.connect(out); env(g, t, 0.003, 0.12, peak, 0.0002, 0.04); s.start(t); s.stop(t + 0.25); };
    for (let b = 0; b < bars; b++) {
      const t0 = b * bar, ch = PROG[mood][b % 4];
      if (mood === "oriental") {
        osc("sine", mtof(38), t0, bar, 0.2, 0.3); osc("triangle", mtof(50), t0, bar, 0.08, 0.4, 5, out, 900);
        for (let i = 0; i < 8; i++) { const idx = Math.floor(rnd() * 7) + (i % 4 === 0 ? 0 : 2), tt = t0 + i * beat * 0.5; if (rnd() > 0.22) pluck(mtof(HIJAZ[idx] + (rnd() > 0.7 ? 12 : 0)), tt + (i % 2 ? beat * 0.03 : 0), 0.13, "triangle", 0.7, 2800); }
        if (b % 2 === 0) { kick(t0, 0.3); } clap(t0 + beat * 2, 0.07); for (let i = 0; i < 8; i++) hat(t0 + i * beat * 0.5 + beat * 0.25, 0.025);
        continue;
      }
      // pad
      ch.forEach((n, i) => { osc(mood === "epic" ? "sawtooth" : "triangle", mtof(n + 12), t0, bar, mood === "epic" ? 0.045 : 0.06, bar * 0.35, i * 4 - 6, out, mood === "epic" ? 1400 : 1800); osc("sine", mtof(n), t0, bar, 0.05, bar * 0.3); });
      osc("sine", mtof(ch[0] - 12), t0, bar, 0.22, 0.05);   // bass
      if (mood === "calm") { for (let i = 0; i < 4; i++) if (rnd() > 0.25) pluck(mtof(ch[(i + b) % ch.length] + 24), t0 + i * beat + (rnd() > 0.5 ? beat * 0.5 : 0), 0.07, "sine", 1.2, 4000); }
      if (mood === "inspire" || mood === "warm") { for (let i = 0; i < 8; i++) pluck(mtof(ch[i % 4] + (i % 4 === 3 ? 24 : 12)), t0 + i * beat * 0.5, mood === "warm" ? 0.1 : 0.085, mood === "warm" ? "triangle" : "sawtooth", 0.4, 2600); for (let i = 0; i < 4; i++) { if (mood === "inspire" || i % 2 === 0) kick(t0 + i * beat, 0.32); } if (mood === "inspire") for (let i = 0; i < 8; i++) hat(t0 + i * beat * 0.5 + beat * 0.25, 0.022); if (mood === "inspire") { clap(t0 + beat, 0.06); clap(t0 + beat * 3, 0.06); } }
      if (mood === "tech") { for (let i = 0; i < 16; i++) { const n = ch[[0, 2, 1, 3][i % 4]] + (i % 8 > 4 ? 24 : 12); pluck(mtof(n), t0 + i * beat * 0.25, 0.07, "square", 0.18, 2200); } for (let i = 0; i < 4; i++) kick(t0 + i * beat, 0.38); for (let i = 0; i < 16; i++) hat(t0 + i * beat * 0.25 + (i % 2 ? 0 : 0), i % 2 ? 0.03 : 0.012, 0.03); clap(t0 + beat, 0.07); clap(t0 + beat * 3, 0.07); }
      if (mood === "epic") { for (let i = 0; i < 4; i++) kick(t0 + i * beat, 0.5); for (let i = 0; i < 8; i++) pluck(mtof(ch[i % 3] + 12), t0 + i * beat * 0.5, 0.06, "sawtooth", 0.3, 1800); clap(t0 + beat * 2, 0.12); }
      if (mood === "lofi") { for (let i = 0; i < 4; i++) { const sw = i % 2 ? beat * 0.16 : 0; if (i === 0 || i === 2) kick(t0 + i * beat + sw, 0.3); hat(t0 + i * beat + beat * 0.5 + sw, 0.03); } clap(t0 + beat, 0.06); clap(t0 + beat * 3, 0.06); ch.forEach((n, i) => pluck(mtof(n + 12), t0 + i * beat * 0.5 + (i % 2 ? beat * 0.12 : 0), 0.08, "sine", 0.9, 2500)); }
      // ---- promo kit moods ----
      if (mood === "promo") {   // four-on-the-floor, off-beat hats, 16th arpeggio, pumping bass
        for (let i = 0; i < 4; i++) kick(t0 + i * beat, 0.42);
        for (let i = 0; i < 8; i++) hat(t0 + i * beat * 0.5 + beat * 0.25, i % 2 ? 0.03 : 0.018, 0.04);
        clap(t0 + beat, 0.09); clap(t0 + beat * 3, 0.09);
        for (let i = 0; i < 16; i++) { const n = ch[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + (i % 8 < 4 ? 12 : 24); pluck(mtof(n), t0 + i * beat * 0.25, 0.055, "sawtooth", 0.16, 3000); }
        for (let i = 0; i < 8; i++) pluck(mtof(ch[0] - 12), t0 + i * beat * 0.5 + beat * 0.25, 0.16, "sine", 0.2, 700);
      }
      if (mood === "neon") {    // synthwave: gated bass, big clap, bright saw arps
        kick(t0, 0.4); kick(t0 + beat * 2, 0.4); if (b % 2) kick(t0 + beat * 3.5, 0.3);
        clap(t0 + beat, 0.14); clap(t0 + beat * 3, 0.14);
        for (let i = 0; i < 8; i++) hat(t0 + i * beat * 0.5 + beat * 0.25, 0.026, 0.05);
        for (let i = 0; i < 16; i++) pluck(mtof(ch[0] - 12), t0 + i * beat * 0.25, 0.12, "sawtooth", 0.16, 900);
        for (let i = 0; i < 8; i++) pluck(mtof(ch[[0, 2, 1, 3][i % 4]] + (i < 4 ? 12 : 24)), t0 + i * beat * 0.5, 0.075, "sawtooth", 0.3, 2600);
      }
      if (mood === "cinema") {  // slow build: low strings, taiko hits, rising tension, a lift in the second half
        osc("sawtooth", mtof(ch[0] - 12), t0, bar, 0.07, bar * 0.5, 0, out, 520); osc("sawtooth", mtof(ch[1]), t0, bar, 0.04, bar * 0.5, 6, out, 900);
        kick(t0, b >= 4 ? 0.55 : 0.4); if (b >= 4) { kick(t0 + beat * 2, 0.45); clap(t0 + beat * 2, 0.12); for (let i = 0; i < 8; i++) kick(t0 + i * beat * 0.5, 0.14); }
        if (b >= 2) for (let i = 0; i < 4; i++) pluck(mtof(ch[i % 4] + 24), t0 + i * beat, 0.05 + b * 0.004, "sine", 1.4, 3800);
        if (b >= 5) for (let i = 0; i < 16; i++) hat(t0 + i * beat * 0.25, 0.01 + (i / 16) * 0.02, 0.03);
      }
      if (mood === "sunny") {   // bouncy, off-beat strums, light kick, hand-clap feel
        kick(t0, 0.3); kick(t0 + beat * 2, 0.3); clap(t0 + beat, 0.08); clap(t0 + beat * 3, 0.08);
        for (let i = 0; i < 4; i++) hat(t0 + i * beat + beat * 0.5, 0.03, 0.05);
        [0.5, 1.5, 2.5, 3.5].forEach((o, k) => ch.forEach((n, i) => pluck(mtof(n + 12), t0 + o * beat + i * 0.012, 0.07, "triangle", 0.35, 3400)));
        for (let i = 0; i < 4; i++) pluck(mtof(ch[i % 2 ? 2 : 0] - 12), t0 + i * beat, 0.16, "sine", 0.3, 800);
      }
    }
    const buf = await oc.startRendering(); A.musicBuf.set(mood, buf); return buf;
  };

  // ---- sound effects (synchronous DSP) ------------------------------------------------------------------------------------
  /** sound effects: [length in seconds, mix gain]. The promo kit adds riser, impact, sparkle, swipe, click, notify, coin, glitch, stinger, drop, download. */
  A.SFX = { whoosh: [0.6, 0.7], pop: [0.18, 0.9], tick: [0.06, 0.5], ding: [1.0, 0.8], key: [0.03, 0.35], swell: [1.4, 0.6], tada: [1.3, 0.9],
    riser: [1.6, 0.6], impact: [1.1, 0.9], sparkle: [0.9, 0.6], swipe: [0.35, 0.6], click: [0.05, 0.5], notify: [0.7, 0.7], coin: [0.9, 0.8], glitch: [0.4, 0.5], stinger: [1.4, 0.8], drop: [1.6, 0.9], download: [0.8, 0.7] };
  A.sfx = (kind) => {
    if (A.sfxBuf[kind]) return A.sfxBuf[kind];
    const dur = (A.SFX[kind] ? A.SFX[kind][0] : 0.3), n = Math.floor(dur * SR), d = new Float32Array(n), r = NS.rng(NS.hash(kind));
    let lp = 0, ph = 0;
    const sp = kind === "sparkle" ? Array.from({ length: 8 }, (_, i) => ({ s: i * 0.075 + r() * 0.04, f: [1760, 2093, 2637, 3136, 3520, 4186][Math.floor(r() * 6)] })) : null;
    for (let i = 0; i < n; i++) {
      const t = i / SR, q = t / dur; let v = 0;
      if (kind === "whoosh") { const c = 0.02 + 0.55 * Math.sin(Math.PI * q) ** 2, x = r() * 2 - 1; lp += c * (x - lp); v = lp * 2.6 * Math.sin(Math.PI * q) ** 1.5; }
      else if (kind === "pop") v = Math.sin(2 * Math.PI * (520 - 300 * q) * t) * Math.exp(-q * 7) * 0.8;
      else if (kind === "tick") v = Math.sin(2 * Math.PI * 1500 * t) * Math.exp(-t * 90) * 0.55;
      else if (kind === "ding") v = (Math.sin(2 * Math.PI * 880 * t) * 0.6 + Math.sin(2 * Math.PI * 1320 * t) * 0.3 + Math.sin(2 * Math.PI * 1760 * t) * 0.15) * Math.exp(-t * 4.2) * Math.min(1, t * 400);
      else if (kind === "key") { const x = r() * 2 - 1; lp += 0.7 * (x - lp); v = (x - lp) * Math.exp(-t * 180) * 0.8; }
      else if (kind === "swell") { const x = r() * 2 - 1; lp += (0.01 + 0.3 * q * q) * (x - lp); v = lp * 2.2 * q * (1 - q) * 4 * 0.5; }
      else if (kind === "tada") { [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => { const s = k * 0.09; if (t > s) v += Math.sin(2 * Math.PI * f * (t - s)) * Math.exp(-(t - s) * 3.2) * 0.3; }); }
      // ---- promo kit sounds (1.9.0) ----
      else if (kind === "riser") { const x = r() * 2 - 1; lp += (0.02 + 0.5 * q * q) * (x - lp); ph += (2 * Math.PI * (200 + 1600 * q * q)) / SR; v = (Math.sin(ph) * 0.22 + lp * 1.3) * q ** 1.5 * (q > 0.96 ? (1 - q) / 0.04 : 1); }
      else if (kind === "impact") { ph += (2 * Math.PI * (35 + 75 * Math.exp(-t * 18))) / SR; const x = r() * 2 - 1; lp += 0.12 * (x - lp); v = Math.sin(ph) * Math.exp(-t * 3.2) * 0.95 + lp * Math.exp(-t * 26) * 1.4; }
      else if (kind === "sparkle") { sp.forEach((o) => { if (t > o.s) { const u = t - o.s; v += (Math.sin(2 * Math.PI * o.f * u) + 0.3 * Math.sin(2 * Math.PI * o.f * 2 * u)) * Math.exp(-u * 16) * 0.16; } }); }
      else if (kind === "swipe") { const x = r() * 2 - 1; lp += 0.25 * (x - lp); v = (x - lp) * Math.sin(Math.PI * q) ** 2 * 1.5; }
      else if (kind === "click") v = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 160) * 0.5 + (r() * 2 - 1) * Math.exp(-t * 400) * 0.4;
      else if (kind === "notify") { [[988, 0], [1318, 0.13]].forEach(([f, s]) => { if (t > s) { const u = t - s; v += (Math.sin(2 * Math.PI * f * u) + 0.25 * Math.sin(2 * Math.PI * f * 2 * u)) * Math.exp(-u * 6) * Math.min(1, u * 500) * 0.4; } }); }
      else if (kind === "coin") { const f = t < 0.07 ? 988 : 1319, u = t < 0.07 ? t : t - 0.07; v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 3 * t)) * (t < 0.07 ? 0.4 : Math.exp(-u * 5) * 0.4); }
      else if (kind === "glitch") { const seg = Math.floor(t / 0.035), gate = ((seg * 2654435761) >>> 0) % 3 !== 0; v = gate ? (Math.sign(Math.sin(2 * Math.PI * (300 + ((seg * 97) % 900)) * t)) * 0.3 + (r() * 2 - 1) * 0.22) * Math.exp(-q * 2) : 0; }
      else if (kind === "stinger") { [523.25, 659.25, 783.99, 987.77].forEach((f, k) => { v += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.6) * 0.17; }); v += Math.sin(2 * Math.PI * 2093 * t) * Math.exp(-t * 5) * 0.12 + Math.sin(2 * Math.PI * 130.8 * t) * Math.exp(-t * 3) * 0.3; v *= Math.min(1, t * 220); }
      else if (kind === "drop") { ph += (2 * Math.PI * (30 + 190 * Math.exp(-t * 3))) / SR; const x = r() * 2 - 1; lp += 0.05 * (x - lp); v = Math.sin(ph) * Math.exp(-t * 1.6) * 0.9 + lp * Math.exp(-t * 6) * 0.8; }
      else if (kind === "download") { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => { const s = k * 0.09; if (t > s) v += Math.sin(2 * Math.PI * f * (t - s)) * Math.exp(-(t - s) * 9) * 0.3; }); }
      d[i] = clamp(v, -1, 1);
    }
    // promo-kit sounds are levelled to a fixed peak (no clipping, none too quiet); the original seven keep their classic levels
    const tgt = { riser: 0.8, impact: 0.85, sparkle: 0.6, swipe: 0.7, click: 0.6, notify: 0.7, coin: 0.7, glitch: 0.6, stinger: 0.8, drop: 0.85, download: 0.7 }[kind];
    if (tgt) { let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); if (pk > 0) { const g = tgt / pk; for (let i = 0; i < n; i++) d[i] *= g; } }
    const ctx = A.offline || (A.offline = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, SR)), b = ctx.createBuffer(1, n, SR); b.copyToChannel(d, 0); return (A.sfxBuf[kind] = b);
  };

  // ---- assets ------------------------------------------------------------------------------------------------------------------
  A.load = (id) => {
    if (!id) return Promise.resolve(null); let p = A.cache.get(id);
    if (!p) { p = fetch(NS.config.assetBase + id + "/").then((r) => r.arrayBuffer()).then((b) => A.ctx().decodeAudioData(b)).then((buf) => { if (buf) A.noteInfo(id, buf); return buf; }).catch(() => null); A.cache.set(id, p); }
    return p;
  };
  A.forget = (id) => { A.cache.delete(id); A.info.delete(id); A.ver++; };
  A.info = new Map(); A.ver = 0;      // id → { s, e, pauses:[{t,d}] }: where speech really starts/ends and where it pauses (drives subtitle timing)
  A.noteInfo = (id, buf) => { try { A.info.set(id, A.speechInfo(buf)); A.ver++; } catch (e) { /* analysis is optional */ } };
  /** find the real speech span and the pauses inside it (silence ≥ minPause), from the decoded samples. Pure → unit-testable. */
  A.speechInfo = (buf, minPause = 0.22) => {
    const d = buf.getChannelData(0), sr = buf.sampleRate || 44100, win = Math.max(64, Math.round(sr * 0.02)), n = Math.floor(d.length / win), rms = new Float32Array(n);
    for (let i = 0; i < n; i++) { let acc = 0, c = 0; for (let j = i * win; j < (i + 1) * win; j += 2) { acc += d[j] * d[j]; c++; } rms[i] = Math.sqrt(acc / Math.max(1, c)); }
    const sorted = Array.from(rms).sort((x, y) => x - y), loud = sorted[Math.floor(sorted.length * 0.95)] || 0, thr = Math.max(0.003, loud * 0.1);
    let first = 0, last = n - 1; while (first < n && rms[first] < thr) first++; while (last > first && rms[last] < thr) last--;
    if (first >= n) return { s: 0, e: buf.duration || n * 0.02, pauses: [] };
    const sec = (i) => (i * win) / sr, pauses = []; let run = -1;
    for (let i = first; i <= last + 1; i++) { const quiet = i <= last && rms[i] < thr; if (quiet && run < 0) run = i; if (!quiet && run >= 0) { const dur = sec(i) - sec(run); if (dur >= minPause) pauses.push({ t: (sec(run) + sec(i)) / 2, d: dur }); run = -1; } }
    return { s: sec(first), e: sec(last + 1), pauses };
  };
  /** make sure every scene's voice is decoded (and analysed) before something reads caption timing, e.g. SRT export */
  A.preload = async (C) => { await Promise.all(C.items.map((it) => (it.s.audio && it.s.audio.asset ? A.load(it.s.audio.asset) : null))); };
  A.peaks = (buf, n = 200) => { if (!buf) return []; const d = buf.getChannelData(0), step = Math.max(1, Math.floor(d.length / n)), out = []; for (let i = 0; i < n; i++) { let m = 0; for (let j = i * step; j < Math.min(d.length, (i + 1) * step); j += Math.max(1, step >> 4)) m = Math.max(m, Math.abs(d[j])); out.push(m); } return out; };

  /** everything audible, resolved to buffers + times (async because buffers must be decoded) */
  A.plan = async (C) => {
    const P = C.P, au = P.audio || {}, clips = [];
    for (const it of C.items) { const a = it.s.audio; if (a && a.asset) { const buf = await A.load(a.asset); if (buf) clips.push({ buf, start: it.start + (it.i ? it.tx.dur * 0.5 : 0) + (a.offset || 0) + 0.15, vol: a.vol ?? 1, dur: buf.duration }); } }
    for (const it of C.items) {      // the sound of a video clip: same place and length as its picture (speed ≠ 1 is muted: Web Audio would change the pitch)
      const d = it.s.data; if (it.s.type !== "clip" || !d.asset || d.sound === false || (+d.speed || 1) !== 1 || !(d.vol > 0 || d.vol === undefined)) continue;
      const buf = await A.load(d.asset); if (!buf) continue; const st = Math.max(0, +d.start || 0), avail = Math.max(0.05, buf.duration - st), part = +d.len > 0 ? Math.min(+d.len, avail) : avail, sceneLen = it.end - it.start;
      for (let at = 0, n = 0; at < sceneLen - 0.02 && n < 60; n++) { const seg = Math.min(part, sceneLen - at); clips.push({ buf, start: it.start + at, vol: d.vol ?? 1, dur: seg, off: st, len: seg }); if (!d.loop) break; at += part; }
    }
    const lv = NS.live.cfg(C.P);      // the "live" video: its own sound plays from the project start (after its delay)
    if (lv.on && lv.sound && lv.vol > 0) { const buf = await A.load(lv.asset); if (buf) { const seg = Math.max(0.05, Math.min(buf.duration - lv.start, C.total - lv.delay)); clips.push({ buf, start: lv.delay, vol: lv.vol, dur: seg, off: lv.start, len: seg }); } }
    let music = null; const mu = au.music || {};
    if (mu.src === "builtin" && mu.mood !== "none") { const b = await A.music(mu.mood); if (b) music = { buf: b, vol: mu.vol ?? 0.4, loop: true, duck: mu.duck ?? 0.3, fadeIn: mu.fadeIn ?? 1.5, fadeOut: mu.fadeOut ?? 2.5 }; }
    else if (mu.src === "asset" && mu.asset) { const b = await A.load(mu.asset); if (b) music = { buf: b, vol: mu.vol ?? 0.4, loop: mu.loop !== false, duck: mu.duck ?? 0.3, fadeIn: mu.fadeIn ?? 1.5, fadeOut: mu.fadeOut ?? 2.5 }; }
    const sfx = []; if (au.sfx && au.sfx.on) NS.cues(C).forEach((c) => sfx.push({ buf: A.sfx(c.k), start: c.t, vol: (au.sfx.vol ?? 0.5) * ((A.SFX[c.k] && A.SFX[c.k][1]) || 0.7) }));
    return { clips, music, sfx, total: C.total };
  };
  /** wire the plan into any (Offline)AudioContext. from = timeline second at which the context's time 0 sits. */
  A.build = (ctx, plan, from, dest) => {
    const master = ctx.createGain(); master.gain.value = 0.95; master.connect(dest || ctx.destination);
    const t0 = ctx.currentTime || 0, srcs = [];
    const at = (tl) => t0 + (tl - from);
    plan.clips.forEach((c) => { if (c.start + c.dur <= from) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = c.buf; g.gain.value = c.vol; s.connect(g); g.connect(master); const when = at(c.start), skip = Math.max(0, from - c.start); s.start(Math.max(when, t0), (c.off || 0) + skip, c.len ? Math.max(0.01, c.len - skip) : undefined); srcs.push(s); });
    plan.sfx.forEach((c) => { if (c.start < from) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = c.buf; g.gain.value = c.vol; s.connect(g); g.connect(master); s.start(at(c.start)); srcs.push(s); });
    if (plan.music) {
      const m = plan.music, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = m.buf; s.loop = m.loop; s.connect(g); g.connect(master);
      const offset = m.loop ? from % m.buf.duration : from, total = plan.total; s.start(t0, Math.min(offset, Math.max(0, m.buf.duration - 0.01)));
      const base = m.vol, fi = Math.max(0.01, m.fadeIn), fo = Math.max(0.01, m.fadeOut), vAt = (t) => base * clamp(t / fi) * clamp((total - t) / fo);
      g.gain.setValueAtTime(vAt(from), t0); const step = 0.25; for (let t = Math.ceil(from / step) * step; t <= total; t += step) { let v = vAt(t); if (plan.clips.some((c) => t >= c.start - 0.15 && t <= c.start + c.dur + 0.1)) v *= m.duck; g.gain.linearRampToValueAtTime(v, at(t)); }
      srcs.push(s);
    }
    return { stop() { srcs.forEach((s) => { try { s.stop(); } catch (e) {} }); try { master.disconnect(); } catch (e) {} } };
  };
  /** live playback from `from` seconds */
  A.play = async (C, from, plan) => { const ctx = A.ctx(); if (ctx.state === "suspended") await ctx.resume(); plan = plan || (await A.plan(C)); const h = A.build(ctx, plan, from, ctx.destination); h.ctxTime0 = ctx.currentTime; h.from = from; return h; };
  /** offline mixdown of the whole timeline → AudioBuffer (stereo) for the exporter */
  A.mixdown = async (C, sr = 48000, plan) => {
    plan = plan || (await A.plan(C)); if (!plan.clips.length && !plan.music && !plan.sfx.length) return null;
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, oc = new OC(2, Math.ceil(C.total * sr), sr); A.build(oc, plan, 0, oc.destination); return oc.startRendering();
  };

  // ---- microphone recording -------------------------------------------------------------------------------------------------
  A.recorder = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }), ctx = A.ctx(), src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 512; src.connect(an);
    const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "", mr = new MediaRecorder(stream, mime ? { mimeType: mime } : {}), chunks = [], buf = new Uint8Array(an.fftSize);
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data); const t0 = { v: 0 };
    return {
      start() { mr.start(250); t0.v = performance.now(); },
      level() { an.getByteTimeDomainData(buf); let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x - 128)); return m / 128; },
      elapsed: () => (performance.now() - t0.v) / 1000,
      stop() { return new Promise((res) => { mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); try { src.disconnect(); } catch (e) {} res(new Blob(chunks, { type: mr.mimeType || "audio/webm" })); }; if (mr.state !== "inactive") mr.stop(); else res(new Blob(chunks)); }); },
      cancel() { try { mr.onstop = null; if (mr.state !== "inactive") mr.stop(); } catch (e) {} stream.getTracks().forEach((t) => t.stop()); },
    };
  };
})();
