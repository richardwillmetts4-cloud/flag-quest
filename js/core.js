/* Oliver Genius: shared state, sound, voice, rewards and helpers. All progress stays on this device. */
'use strict';

const app = document.getElementById('app');
const KEY = 'genius-v1';

/* ---------- saved progress ---------- */
function defaults() {
  return {
    name: 'Oliver', lang: '', photo: '', muted: false, xp: 0, stars: 0, badges: {}, days: [], best: {},
    dailyDone: '',
    flags: { stats: {}, cnt: { twins: 0, fakes: 0, maps: 0, speedBest: 0, typed: 0, peek: 0, perfect: 0 }, region: 'all' },
    maths: { level: 3, total: 0, tables: {}, clockBest: 0 },
    spell: { level: 1, words: {}, total: 0 },
    zoom: { stats: {}, sharp: 0, cat: 'all' },
    cars: { stats: {}, models: {}, level: 2, close: 0, typed: 0 },
    sky: { stats: {}, joined: {}, hops: {}, level: 1 },
    wallet: { balance: 0, carry: 0, total: 0, byDay: {}, log: [] },
    parent: { pin: '', cap: 30, rate: 5, school: '' },
    activity: {}
  };
}
function deepMerge(base, add) {
  for (const k of Object.keys(add || {})) {
    if (add[k] && typeof add[k] === 'object' && !Array.isArray(add[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], add[k]);
    else base[k] = add[k];
  }
  return base;
}
function load() {
  const d = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const o = JSON.parse(raw); const m = deepMerge(d, o); if (!('lang' in o)) m.lang = 'en'; return m; }
    const old = JSON.parse(localStorage.getItem('flagquest-v1') || 'null');
    if (old) {
      // Carry over progress from the first version (Flag Quest).
      Object.assign(d, { name: old.name || 'Oliver', lang: 'en', photo: old.photo || '', muted: !!old.muted, xp: old.xp || 0, stars: old.stars || 0, days: old.days || [], dailyDone: '' });
      d.flags.stats = old.stats || {};
      deepMerge(d.flags.cnt, old.cnt || {});
      d.flags.region = old.region || 'all';
      Object.keys(old.best || {}).forEach((k) => { d.best['flags-' + k] = old.best[k]; });
      const keep = { first: 1, europe: 1, africa: 1, asia: 1, americas: 1, oceania: 1, perfect: 1, speed15: 1, speed25: 1, twins: 1, fakes: 1, maps: 1, week: 1, fifty: 1, hundred: 1, vex: 1 };
      Object.keys(old.badges || {}).forEach((k) => { if (keep[k]) d.badges[k] = old.badges[k]; });
    }
  } catch (e) { /* start fresh */ }
  return d;
}
const S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } }

/* ---------- language ---------- */
const isPl = () => S.lang === 'pl';
const L = (en, pl) => (S.lang === 'pl' ? pl : en);
const tr = L; /* same as L, for places where L is a local name */
/* Polish plural forms: 1 minuta, 2-4 minuty, 5+ minut. */
function plPlural(n, one, few, many) { const a = Math.abs(n), t = a % 10, h = a % 100; if (a === 1) return one; if (t >= 2 && t <= 4 && (h < 12 || h > 14)) return few; return many; }
const minWord = (n) => L(n === 1 ? 'minute' : 'minutes', plPlural(n, 'minuta', 'minuty', 'minut'));
const cname = (c) => (isPl() ? (c.namePl || c.name) : c.name);
const appTitle = () => (isPl() ? (S.name ? `${S.name} Genius` : 'Genius') : 'Oliver Genius');
function setDocLang() { document.documentElement.lang = isPl() ? 'pl' : 'en'; document.title = appTitle(); }

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const dayKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dayKey(new Date());
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(arr, r = Math.random) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(arr, r = Math.random) { return arr[Math.floor(r() * arr.length)]; }
const randInt = (a, b, r = Math.random) => a + Math.floor(r() * (b - a + 1));
function pickWeighted(arr, wfn, r = Math.random) {
  const ws = arr.map(wfn); const total = ws.reduce((a, b) => a + b, 0);
  let x = r() * total; for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x <= 0) return arr[i]; }
  return arr[arr.length - 1];
}
function lev(a, b) {
  const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i].concat(Array(n).fill(0)));
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
function logActivity(subject, n = 1) {
  const d = today(); S.activity[d] = S.activity[d] || {}; S.activity[d][subject] = (S.activity[d][subject] || 0) + n;
  const keys = Object.keys(S.activity).sort(); while (keys.length > 60) delete S.activity[keys.shift()];
}

const ICON = {
  star: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="#FFC83D" stroke="#E0A200" stroke-width="1"/></svg>`,
  greyStar: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="#DDE4EF" stroke="#B5C1D6" stroke-width="1"/></svg>`,
  fire: (s = 18, c = '#FF7A2F') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 1 3 3 4 0-3-1-6 0-9z" fill="${c}"/></svg>`,
  close: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#4A5878" stroke-width="3" stroke-linecap="round"/></svg>',
  back: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#4A5878" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  speaker: (c = '#2F6BFF', s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="${c}"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
  home: (c) => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="${c}"/></svg>`,
  globe: (c, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="${c}" stroke-width="2"/></svg>`,
  medal: (c) => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="none" stroke="${c}" stroke-width="2"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  clockIcon: (c, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M12 7v5l3 3" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  shield: (c) => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
  lock: '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="#8A97B0"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#8A97B0" stroke-width="2.5"/></svg>',
  bolt: (s = 40, c = '#FFC83D') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="${c}"/></svg>`,
  pin: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" fill="#1E8A50"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>',
  clock: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="#7B5CFF" stroke-width="2.5"/><path d="M12 13V9M10 2h4" stroke="#7B5CFF" stroke-width="2.5" stroke-linecap="round"/></svg>',
  magnifier: (c = '#C8323A', s = 30) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M15 15l5 5" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
  sad: '<svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFE1E3"/><circle cx="9" cy="10" r="1.4" fill="#C8323A"/><circle cx="15" cy="10" r="1.4" fill="#C8323A"/><path d="M8 15.5c2.5 2 5.5 2 8 0" fill="none" stroke="#C8323A" stroke-width="1.8" stroke-linecap="round"/></svg>',
  camera: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" fill="none" stroke="#1C2B4A" stroke-width="2"/><circle cx="12" cy="13" r="4" fill="none" stroke="#1C2B4A" stroke-width="2"/></svg>',
  pencil: (c = '#1E8A50', s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z" fill="${c}"/><path d="M14 7l3 3" stroke="#fff" stroke-width="1.5"/></svg>`,
  plusminus: (c = '#7B5CFF', s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8M3 7h8M14 17h7M5 21l14-14" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  zoom: (c = '#FF7A2F', s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M15 15l5.5 5.5M10 7v6M7 10h6" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  ticket: (c = '#1C2B4A', s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M14 6v12" stroke="${c}" stroke-width="2" stroke-dasharray="2 2"/></svg>`,
  backspace: '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z" fill="none" stroke="#1C2B4A" stroke-width="2" stroke-linejoin="round"/><path d="M12 9l6 6M18 9l-6 6" stroke="#1C2B4A" stroke-width="2" stroke-linecap="round"/></svg>'
};

/* ---------- sound and voice ---------- */
let actx = null;
function tones(notes, type = 'triangle', gap = 0.11, len = 0.3, vol = 0.22) {
  if (S.muted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * gap);
      g.gain.exponentialRampToValueAtTime(vol, t + i * gap + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * gap + len);
      o.connect(g); g.connect(actx.destination); o.start(t + i * gap); o.stop(t + i * gap + len + 0.02);
    });
  } catch (e) { /* no audio */ }
}
const sfx = {
  right: () => tones([523, 659, 784, 1047]),
  wrong: () => tones([330, 262], 'sine', 0.14, 0.28, 0.18),
  tap: () => tones([880], 'sine', 0, 0.08, 0.08),
  fanfare: () => tones([523, 659, 784, 1047, 784, 1047, 1319], 'triangle', 0.12, 0.35, 0.22),
  coin: () => tones([988, 1319], 'square', 0.08, 0.2, 0.08),
  tick: () => tones([1200], 'square', 0, 0.05, 0.04)
};
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  if (isPl()) { voice = vs.find((v) => /^pl/i.test(v.lang) && /zosia|ewa|paulina|female|google/i.test(v.name)) || vs.find((v) => /^pl/i.test(v.lang)) || null; return; }
  voice = vs.find((v) => /en-GB/i.test(v.lang) && /female|libby|sonia|serena|kate|martha|google uk english female/i.test(v.name))
    || vs.find((v) => /en-GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, delay = 0, rate = 0.95) {
  if (S.muted || !('speechSynthesis' in window)) return;
  const go = () => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = voice ? voice.lang : (isPl() ? 'pl-PL' : 'en-GB');
      u.rate = rate; u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech */ }
  };
  delay ? setTimeout(go, delay) : go();
}
const PRAISE_PL = ['Brawo!', 'Brawo, NAME!', 'Świetnie!', 'Jesteś geniuszem!', 'Super!', 'Rewelacja!', 'Doskonale!', 'Ekstra, NAME!', 'Wow, ale jesteś mądry!', 'Niesamowite!', 'Mistrzowsko!', 'Na szóstkę!', 'Geniusz!', 'Fantastycznie, NAME!'];
const RETRY_PL = ['Prawie! Spróbuj jeszcze raz.', 'Nie całkiem. Spróbuj jeszcze raz!', 'Dobra próba! Spróbuj jeszcze raz.', 'Tak blisko! Dasz radę.'];
const PRAISE = ['Brilliant!', 'Well done, NAME!', 'Amazing!', "You're a genius!", 'Super star!', 'Fantastic!', 'Spot on!', 'Awesome job, NAME!', 'Wow, clever you!', 'Incredible!', 'Nailed it!', 'Top marks!', 'Genius!', 'Outstanding, NAME!'];
const RETRY = ['Ooh, nearly! Have another go.', 'Not quite. Have another go!', 'Good try! Have another go.', "So close! You've got this."];
const kidName = () => (S.name || (isPl() ? 'Geniusz' : 'Oliver'));
const praise = () => pick(isPl() ? PRAISE_PL : PRAISE).replace('NAME', kidName());
const retry = () => pick(isPl() ? RETRY_PL : RETRY);

/* ---------- confetti ---------- */
let confettiRun = 0;
function stopConfetti() { confettiRun++; const cv = document.getElementById('confetti'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); }
function confetti() {
  if (reduceMotion()) return;
  const run = ++confettiRun;
  const cv = document.getElementById('confetti'); const ctx = cv.getContext('2d');
  const W = cv.width = innerWidth * devicePixelRatio, H = cv.height = innerHeight * devicePixelRatio;
  const cols = ['#FFC83D', '#2F6BFF', '#F2545B', '#1E8A50', '#7B5CFF', '#FF7A2F'];
  const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: -Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 4, vy: 3 + Math.random() * 5, s: (6 + Math.random() * 8) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: pick(cols) }));
  let frames = 0;
  (function step() {
    if (run !== confettiRun) return;
    ctx.clearRect(0, 0, W, H);
    ps.forEach((p) => { p.x += p.vx; p.y += p.vy * devicePixelRatio; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); ctx.restore(); });
    if (++frames < 200) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
  })();
}

/* ---------- levels ---------- */
const LEVELS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000, 5000, 6200, 7600, 9200];
const TITLES_PL = ['Nowicjusz', 'Myśliciel', 'Odkrywca', 'Mądrala', 'Bystrzak', 'Ekspert', 'Mistrz', 'Wielki Umysł', 'Bohater', 'Legenda', 'Czarodziej', 'Supermózg', 'Profesor', 'Arcymistrz', 'Geniusz'];
const TITLES = ['Rookie', 'Thinker', 'Explorer', 'Brainbox', 'Whizz', 'Expert', 'Champion', 'Mastermind', 'Hero', 'Legend', 'Wizard', 'Superbrain', 'Professor', 'Grand Master', 'Genius'];
function levelInfo(xp) {
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1]) i++;
  const next = LEVELS[i + 1];
  return { lvl: i + 1, title: (isPl() ? TITLES_PL : TITLES)[i], from: LEVELS[i], next, pct: next ? (xp - LEVELS[i]) / (next - LEVELS[i]) : 1 };
}
function streak() {
  const days = new Set(S.days); let n = 0; const d = new Date();
  if (!days.has(today())) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- minutes wallet ---------- */
function earnedToday() { return S.wallet.byDay[today()] || 0; }
/* points = answers that count (correct, first try, at his level). Returns minutes added. */
function earnMinutes(points, bonus = 0, note = '') {
  const w = S.wallet, P = S.parent;
  const rate = Math.max(1, P.rate || 5);
  const total = (w.carry || 0) + points;
  let mins = Math.floor(total / rate) + bonus;
  w.carry = total % rate;
  const room = Math.max(0, (P.cap || 30) - earnedToday());
  const capped = mins > room;
  mins = Math.min(mins, room);
  if (mins > 0) {
    w.balance += mins; w.total += mins; w.byDay[today()] = earnedToday() + mins;
    w.log.unshift({ t: Date.now(), type: 'earn', min: mins, note });
    if (w.log.length > 200) w.log.length = 200;
  }
  save();
  return { mins, capped, toNext: rate - w.carry };
}

/* ---------- navigation ---------- */
let screen = 'home';
let cleanup = null;
const SCREENS = {};
function go(name, arg) {
  if (cleanup) { cleanup(); cleanup = null; }
  stopConfetti();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  screen = name;
  window.scrollTo(0, 0);
  SCREENS[name](arg);
}
function avatarHtml(cls = 'avatar') {
  const initial = esc(kidName().trim().charAt(0).toUpperCase() || 'O');
  return S.photo ? `<span class="${cls}" style="background-image:url('${S.photo}')" aria-hidden="true"></span>` : `<span class="${cls}" aria-hidden="true">${initial}</span>`;
}
function navHtml(cur) {
  const item = (id, label, icon) => `<button type="button" data-nav="${id}" ${cur === id ? 'aria-current="page"' : ''}>${icon(cur === id ? '#2F6BFF' : '#4A5878')}${label}</button>`;
  return `<nav class="nav" aria-label="${L('Main', 'Menu')}">${item('home', L('Home', 'Start'), ICON.home)}${item('wallet', L('Minutes', 'Minuty'), ICON.clockIcon)}${item('badges', L('Badges', 'Odznaki'), ICON.medal)}${item('parent', L('Grown-ups', 'Dorośli'), ICON.shield)}</nav>`;
}
function bindNav() { app.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go(b.dataset.nav); })); }
function topbar(title, backTo = 'home', extra = '') {
  return `<div class="topbar"><button type="button" class="iconbtn" id="backBtn" aria-label="${L('Back', 'Wstecz')}">${ICON.back}</button><h1 class="title grow">${title}</h1>${extra}</div>`;
}
function bindBack(backTo = 'home', arg) { const b = app.querySelector('#backBtn'); if (b) b.addEventListener('click', () => go(backTo, arg)); }
function bestStars(id) { const b = S.best[id] || 0; return b ? `<span class="stars-mini">${'★'.repeat(b)}${'☆'.repeat(3 - b)}</span>` : L('Not played yet', 'Jeszcze nie grano'); }
function feedbackGood(title, sub, withNext = true) {
  return `<div class="feedback good pop">${ICON.star(42)}<div class="grow"><div class="t">${esc(title)}</div><div class="s">${sub}</div></div>${withNext ? `<button type="button" class="btn" id="nextBtn">${L('Next', 'Dalej')}</button>` : ''}</div>`;
}
function feedbackBad(title, sub) {
  return `<div class="feedback bad pop">${ICON.sad}<div><div class="t">${esc(title)}</div><div class="s muted">${sub}</div></div></div>`;
}
function bindNext(fn) {
  const nb = app.querySelector('#nextBtn'); if (!nb) return;
  nb.focus({ preventScroll: true });
  nb.addEventListener('click', fn);
  nb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
}
function quitBar(pct, extra = '') {
  return `<div class="topbar">
      <button type="button" class="iconbtn" id="quit" aria-label="${L('Stop and go back', 'Zakończ i wróć')}">${ICON.close}</button>
      <div class="bar yellow grow" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><span style="width:${pct}%"></span></div>
      ${extra}
    </div>`;
}

/* ---------- round results (all subjects) ---------- */
/* opts: { subject, id, title, score, total, points, bonusMins, line, again, back, perfectable, timed } */
function finishRound(o) {
  const ratio = o.total ? o.score / o.total : 0;
  const stars = o.timed ? (o.score >= o.timed[1] ? 3 : o.score >= o.timed[0] ? 2 : o.score > 0 ? 1 : 0) : ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  const xp = o.score * 10 + 20;
  S.xp += xp; S.stars += stars;
  S.best[o.id] = Math.max(S.best[o.id] || 0, stars);
  if (!S.days.includes(today())) S.days.push(today());
  if (S.days.length > 400) S.days = S.days.slice(-400);
  let bonus = o.bonusMins || 0;
  const isDaily = o.daily && S.dailyDone !== today();
  if (isDaily) { S.dailyDone = today(); bonus += 3; }
  if (stars === 3 && !o.timed) bonus += 1;
  const before = levelInfo(S.xp - xp).lvl, lvi = levelInfo(S.xp);
  const earn = earnMinutes(o.points || 0, bonus, o.title);
  if (o.after) o.after(stars);
  save();
  const fresh = checkBadges();
  const nm = esc(kidName());
  const head = isPl() ? (stars === 3 ? `WOW, ${nm}!` : stars === 2 ? `Świetna robota, ${nm}!` : `Brawo, ${nm}!`) : (stars === 3 ? `WOW, ${nm}!` : stars === 2 ? `Great job, ${nm}!` : `Well done, ${nm}!`);
  app.innerHTML = `<div class="confetti-space"></div>
  <div class="result">
    ${avatarHtml('avatar big')}
    <h1>${head}</h1>
    <div style="font-size:18px" class="muted">${o.line}</div>
    <div class="bigstars">${[64, 84, 64].map((s, i) => (i < stars ? ICON.star(s) : ICON.greyStar(s))).join('')}</div>
  </div>
  <div class="stats3">
    <div class="stat"><b>+${xp}</b><span class="small muted">XP</span></div>
    <div class="stat"><b style="color:#1E8A50">+${earn.mins}</b><span class="small muted">${minWord(earn.mins)}</span></div>
    <div class="stat"><b style="color:#E05A00">${streak()}</b><span class="small muted">${L('day streak', 'dni z rzędu')}</span></div>
  </div>
  <div class="small muted" style="text-align:center">${earn.capped ? L('You reached today\'s minutes limit. Amazing work!', 'Masz już dzisiejszy limit minut. Wspaniała praca!') : L(`${earn.toNext} more right ${earn.toNext === 1 ? 'answer' : 'answers'} for your next minute.`, `Jeszcze ${earn.toNext} ${plPlural(earn.toNext, 'dobra odpowiedź', 'dobre odpowiedzi', 'dobrych odpowiedzi')} do kolejnej minuty.`)}${isDaily ? L(' Daily challenge bonus: +3 minutes!', ' Bonus za wyzwanie dnia: +3 minuty!') : ''}</div>
  ${o.levelMsg ? `<div class="newbadge pop" style="background:#7B5CFF">${ICON.bolt(44)}<div><div class="caps" style="color:#FFE7A3">${o.levelMsg[0]}</div><div class="fred" style="font-size:21px;font-weight:600">${o.levelMsg[1]}</div></div></div>` : ''}
  ${lvi.lvl > before ? `<div class="newbadge pop" style="background:#1E8A50"><span class="medal" style="background:#FFC83D">${ICON.star(44)}</span><div><div class="caps" style="color:#FFE7A3">${tr('Level up!', 'Nowy poziom!')}</div><div class="fred" style="font-size:22px;font-weight:600">${tr('Level', 'Poziom')} ${lvi.lvl}: ${lvi.title}</div></div></div>` : ''}
  ${fresh.map((b) => `<div class="newbadge pop">${medal(b, true)}<div><div class="caps" style="color:#FFE7A3">${tr('New badge!', 'Nowa odznaka!')}</div><div class="fred" style="font-size:22px;font-weight:600">${bName(b)}</div><div class="small">${bDesc(b)}</div></div></div>`).join('')}
  <div class="row" style="margin-top:auto;gap:12px">
    <button type="button" class="btn white grow" id="homeBtn">${tr('Back', 'Wróć')}</button>
    <button type="button" class="btn grow" id="againBtn">${tr('Play again', 'Zagraj jeszcze raz')}</button>
  </div>`;
  app.querySelector('#homeBtn').addEventListener('click', () => go(o.back[0], o.back[1]));
  app.querySelector('#againBtn').addEventListener('click', () => go(o.again[0], o.again[1]));
  sfx.fanfare(); confetti();
  if (earn.mins > 0) setTimeout(sfx.coin, 900);
  let speech = head.replace(nm, kidName()) + ' ' + o.line.replace(/<[^>]+>/g, '');
  if (earn.mins > 0) speech += tr(` You earned ${earn.mins} ${minWord(earn.mins)}!`, ` Zdobywasz ${earn.mins} ${minWord(earn.mins)}!`);
  if (o.levelMsg) speech += ' ' + o.levelMsg[1] + '!';
  if (lvi.lvl > before) speech += tr(' You reached level ' + lvi.lvl + '!', ' Masz poziom ' + lvi.lvl + '!');
  if (fresh.length) speech += tr(' And you won a new badge: ', ' I nowa odznaka: ') + fresh.map(bName).join(tr(' and ', ' i ')) + '!';
  say(speech, 400);
}

/* ---------- number pad (maths, PIN) ---------- */
function numpad(id = 'pad', withMinus = false) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', withMinus ? '−' : '', '0', 'del'];
  return `<div class="numpad" id="${id}">${keys.map((k) => k === '' ? '<span></span>' : `<button type="button" data-key="${k}" ${k === 'del' ? `aria-label="${L('Delete', 'Usuń')}"` : ''}>${k === 'del' ? ICON.backspace : k}</button>`).join('')}</div>`;
}
