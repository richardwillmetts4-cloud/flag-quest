/* Flag Quest: a picture-based flag game. All progress is kept on this device only. */
'use strict';

const app = document.getElementById('app');
const KEY = 'flagquest-v1';
let C = [], byCode = {}, world = null, worldFeatures = null;

/* ---------- saved progress ---------- */
function defaults() {
  return {
    name: 'Oliver', xp: 0, stars: 0, stats: {}, badges: {}, best: {},
    cnt: { twins: 0, fakes: 0, maps: 0, speedBest: 0, rounds: 0, perfect: 0, daily: 0 },
    days: [], dailyDone: '', photo: '', muted: false, region: 'all'
  };
}
function load() {
  const d = defaults();
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    return Object.assign(d, s, { cnt: Object.assign(d.cnt, s.cnt || {}) });
  } catch (e) { return d; }
}
const S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } }

/* ---------- helpers ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const flagSrc = (code) => 'flags/' + code + '.svg';
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffle(arr, r = Math.random) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(arr, r = Math.random) { return arr[Math.floor(r() * arr.length)]; }
function pickWeighted(arr, wfn, r = Math.random) {
  const ws = arr.map(wfn); const total = ws.reduce((a, b) => a + b, 0);
  let x = r() * total; for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x <= 0) return arr[i]; }
  return arr[arr.length - 1];
}
const stat = (code) => S.stats[code] || { c: 0, w: 0 };
const learned = (code) => stat(code).c >= 2;

const ICON = {
  star: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="#FFC83D" stroke="#E0A200" stroke-width="1"/></svg>`,
  greyStar: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="#DDE4EF" stroke="#B5C1D6" stroke-width="1"/></svg>`,
  fire: (s = 18, c = '#FF7A2F') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 1 3 3 4 0-3-1-6 0-9z" fill="${c}"/></svg>`,
  close: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#4A5878" stroke-width="3" stroke-linecap="round"/></svg>',
  speaker: (c = '#2F6BFF') => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="${c}"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
  home: (c) => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="${c}"/></svg>`,
  globe: (c) => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="${c}" stroke-width="2"/></svg>`,
  medal: (c) => `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="none" stroke="${c}" stroke-width="2"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  lock: '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="#8A97B0"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#8A97B0" stroke-width="2.5"/></svg>',
  bolt: (s = 40, c = '#FFC83D') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="${c}"/></svg>`,
  pin: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" fill="#1E8A50"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>',
  clock: '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="#7B5CFF" stroke-width="2.5"/><path d="M12 13V9M10 2h4" stroke="#7B5CFF" stroke-width="2.5" stroke-linecap="round"/></svg>',
  magnifier: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6" fill="none" stroke="#C8323A" stroke-width="2.5"/><path d="M15 15l5 5" stroke="#C8323A" stroke-width="3" stroke-linecap="round"/></svg>',
  sad: '<svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFE1E3"/><circle cx="9" cy="10" r="1.4" fill="#C8323A"/><circle cx="15" cy="10" r="1.4" fill="#C8323A"/><path d="M8 15.5c2.5 2 5.5 2 8 0" fill="none" stroke="#C8323A" stroke-width="1.8" stroke-linecap="round"/></svg>',
  camera: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" fill="none" stroke="#1C2B4A" stroke-width="2"/><circle cx="12" cy="13" r="4" fill="none" stroke="#1C2B4A" stroke-width="2"/></svg>'
};
const outlineSvg = (c, cls = 'outline', label = 'Outline of the mystery country') =>
  `<svg class="${cls}" viewBox="-10 -10 220 220" role="img" aria-label="${esc(label)}"><path d="${c.outline}"/></svg>`;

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
  tick: () => tones([1200], 'square', 0, 0.05, 0.04)
};
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => /en-GB/i.test(v.lang) && /female|libby|sonia|serena|kate|martha|google uk english female/i.test(v.name))
    || vs.find((v) => /en-GB/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, delay = 0) {
  if (S.muted || !('speechSynthesis' in window)) return;
  const go = () => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.rate = 0.95; u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (e) { /* no speech */ }
  };
  delay ? setTimeout(go, delay) : go();
}
const PRAISE = ['Brilliant!', 'Well done, NAME!', 'Amazing!', "You're a flag genius!", 'Super star!', 'Fantastic!', 'Spot on!', 'Awesome job, NAME!', 'Wow, you really know your flags!', 'Incredible!', 'Nailed it!', 'Top marks!'];
const RETRY = ['Ooh, nearly! Have another go.', 'Not quite. Have another go!', 'Good try! Have another go.', "So close! You've got this."];
const praise = () => pick(PRAISE).replace('NAME', S.name || 'Oliver');
const retry = () => pick(RETRY);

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

/* ---------- levels and pools ---------- */
const LEVELS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000];
const TITLES = ['Flag Rookie', 'Flag Spotter', 'Flag Explorer', 'Flag Adventurer', 'Flag Expert', 'Flag Master', 'Flag Champion', 'Flag Hero', 'Flag Legend', 'Flag Wizard', 'Vexillologist'];
function levelInfo(xp) {
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1]) i++;
  const next = LEVELS[i + 1];
  return { lvl: i + 1, title: TITLES[i], from: LEVELS[i], next, pct: next ? (xp - LEVELS[i]) / (next - LEVELS[i]) : 1 };
}
const REGIONS = [['all', 'Everywhere'], ['Europe', 'Europe'], ['Africa', 'Africa'], ['Asia', 'Asia'], ['Americas', 'Americas'], ['Oceania', 'Oceania']];
function pool(needOutline = false) {
  const lvl = levelInfo(S.xp).lvl;
  let p;
  if (S.region !== 'all') p = C.filter((c) => c.region === S.region);
  else p = C.filter((c) => c.easy || (lvl >= 3 && (c.region === 'Europe' || c.region === 'Americas')) || lvl >= 5 || stat(c.code).w > 0);
  if (needOutline) p = p.filter((c) => c.outline);
  return p;
}
function weight(c) { const s = stat(c.code); return Math.max(0.3, 1 + 2 * s.w - 0.5 * s.c + (s.c === 0 ? 1 : 0)); }
function distractors(target, n, r, needOutline = false) {
  const lvl = levelInfo(S.xp).lvl;
  let cand = (lvl < 3 && S.region === 'all') ? C.filter((c) => c.easy) : C.filter((c) => c.region === target.region);
  if (needOutline) cand = cand.filter((c) => c.outline);
  cand = cand.filter((c) => c.code !== target.code);
  if (cand.length < n) cand = C.filter((c) => c.code !== target.code && (!needOutline || c.outline));
  return shuffle(cand, r).slice(0, n);
}

/* ---------- twins (lookalike flags) ---------- */
const TWINS = [['td', 'ro'], ['id', 'mc'], ['id', 'pl'], ['au', 'nz'], ['ie', 'ci'], ['nl', 'lu'], ['no', 'is'], ['sn', 'ml'], ['si', 'sk'], ['si', 'ru'], ['co', 'ec'], ['co', 've'], ['hn', 'ni'], ['ni', 'sv'], ['qa', 'bh'], ['it', 'mx'], ['it', 'ie'], ['eg', 'sy'], ['iq', 'sy'], ['ae', 'kw'], ['us', 'lr'], ['gn', 'ml'], ['cm', 'sn'], ['ye', 'eg'], ['ro', 'ad'], ['fr', 'nl'], ['hu', 'it'], ['ru', 'rs'], ['dk', 'no'], ['tn', 'tr']];

/* ---------- games ---------- */
const GAMES = {
  name: { title: 'Name the Country', n: 10, types: ['nameOutline'], intro: 'Which country is this? Look at the shape and the flag.' },
  match: { title: 'Flag Match', n: 10, types: ['flagMatch'], intro: 'Find the right flag!' },
  fake: { title: 'Spot the Fake', n: 10, types: ['fake'], intro: 'One flag is real. The others are fakes. Can you find the real one?' },
  twins: { title: 'Twins Trouble', n: 8, types: ['twins'], intro: 'These flags look almost the same. Which one is right?' },
  speed: { title: 'Speed Round', timed: 60, types: ['speed'], intro: 'Ready, steady, go! As many flags as you can in 60 seconds.' },
  daily: { title: "Today's Challenge", n: 10, types: ['nameOutline', 'flagMatch', 'fake', 'flagMatch', 'nameOutline'], seeded: true, intro: "Today's challenge. Ten flags. Let's go!" },
  map: { title: 'Map Drop' }
};

function makeQuestion(type, r, used) {
  if (type === 'twins') {
    const pair = pick(TWINS, r); const [a, b] = pair.map((x) => byCode[x]);
    const target = r() < 0.5 ? a : b;
    return { type, target, options: shuffle([a, b], r) };
  }
  const needOutline = type === 'nameOutline';
  let p = pool(needOutline).filter((c) => !used.has(c.code));
  if (p.length < 4) p = pool(needOutline);
  const target = pickWeighted(p, weight, r);
  used.add(target.code);
  if (type === 'fake') {
    const fakes = shuffle(['hue-rotate(110deg) saturate(1.3)', 'hue-rotate(220deg)', 'invert(1) hue-rotate(180deg)', 'hue-rotate(60deg) saturate(1.5)'], r).slice(0, 2);
    const flips = r() < 0.5;
    const opts = [{ c: target, filter: '', real: true }, { c: target, filter: fakes[0] }, { c: target, filter: fakes[1], flip: flips }];
    return { type, target, options: shuffle(opts, r) };
  }
  return { type, target, options: shuffle([target].concat(distractors(target, 3, r, needOutline)), r) };
}

/* ---------- screens ---------- */
let screen = 'home';
let cleanup = null;
function go(name, arg) {
  if (cleanup) { cleanup(); cleanup = null; }
  stopConfetti();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  screen = name;
  window.scrollTo(0, 0);
  ({ home, play, mapdrop, results, badges, mymap, settings })[name](arg);
}

function avatarHtml(cls = 'avatar') {
  const initial = esc((S.name || 'O').trim().charAt(0).toUpperCase() || 'O');
  return S.photo ? `<span class="${cls}" style="background-image:url('${S.photo}')" aria-hidden="true"></span>` : `<span class="${cls}" aria-hidden="true">${initial}</span>`;
}
function navHtml(cur) {
  const item = (id, label, icon) => `<button type="button" data-nav="${id}" ${cur === id ? 'aria-current="page"' : ''}>${icon(cur === id ? '#2F6BFF' : '#4A5878')}${label}</button>`;
  return `<nav class="nav" aria-label="Main">${item('home', 'Home', ICON.home)}${item('mymap', 'My map', ICON.globe)}${item('badges', 'Badges', ICON.medal)}</nav>`;
}
function bindNav() { app.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go(b.dataset.nav); })); }
function streak() {
  const days = new Set(S.days); let n = 0; const d = new Date();
  if (!days.has(today())) d.setDate(d.getDate() - 1);
  for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (days.has(k)) { n++; d.setDate(d.getDate() - 1); } else break; }
  return n;
}
function bestStars(id) { const b = S.best[id] || 0; return b ? `<span class="stars-mini">${'★'.repeat(b)}${'☆'.repeat(3 - b)}</span>` : 'Not played yet'; }

function home() {
  const L = levelInfo(S.xp);
  const dailyDone = S.dailyDone === today();
  const r = rng(hash(today()));
  const dflags = shuffle(C.filter((c) => c.easy), r).slice(0, 4);
  const img = (c, w = 40, h = 30) => `<img class="flag" src="${flagSrc(c)}" alt="" style="width:${w}px;height:${h}px">`;
  app.innerHTML = `
  <header class="row between">
    <div class="row">
      <button type="button" class="avatar" id="avatarBtn" aria-label="Change photo and settings" style="${S.photo ? `background-image:url('${S.photo}')` : ''}">${S.photo ? '' : esc((S.name || 'O').charAt(0).toUpperCase())}</button>
      <div><div class="small muted">Hi ${esc(S.name || 'Oliver')}!</div><h1 class="title">Flag Quest</h1></div>
    </div>
    <div class="row" style="gap:6px">
      <span class="chip" title="Days in a row">${ICON.fire()}${streak()}</span>
      <span class="chip" title="Stars">${ICON.star(18)}${S.stars}</span>
    </div>
  </header>
  <section class="card" aria-label="Your level">
    <div class="row between small" style="font-weight:800"><span>Level ${L.lvl} · ${L.title}</span><span class="muted">${L.next ? S.xp + ' / ' + L.next + ' XP' : S.xp + ' XP'}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${Math.round(L.pct * 100)}%"></span></div>
  </section>
  <button type="button" class="daily ${dailyDone ? 'done' : ''}" id="dailyBtn">
    <span class="flags4">${dflags.map((c) => `<img class="flag" src="${flagSrc(c.code)}" alt="">`).join('')}</span>
    <span><span class="caps" style="color:#FFE7A3">Today's challenge</span><br>
    <span class="fred" style="font-size:21px;font-weight:600">${dailyDone ? 'Done! Come back tomorrow' : '10 flags. Can you get them all?'}</span><br>
    <span class="go">${dailyDone ? 'Play again' : 'Play'}</span></span>
  </button>
  <section aria-label="Choose where in the world">
    <div class="regions" role="group" aria-label="Where in the world">${REGIONS.map(([id, label]) => `<button type="button" data-region="${id}" aria-pressed="${S.region === id}">${label}</button>`).join('')}</div>
  </section>
  <section class="games" aria-label="Games">
    <button type="button" class="tile" data-game="name" style="border-color:#FFC83D">
      <span class="art" style="background:#FFF6DC">${byCode.it ? `<svg class="outline" width="50" height="50" viewBox="-10 -10 220 220" aria-hidden="true"><path d="${byCode.it.outline}"/></svg>${img('it')}` : ''}</span>
      <span class="name">Name the Country</span><span class="sub">${bestStars('name')}</span></button>
    <button type="button" class="tile" data-game="map" style="border-color:#FFC83D">
      <span class="art" style="background:#DDF3E6">${ICON.pin}${img('fr', 34, 26)}${img('de', 34, 26)}</span>
      <span class="name">Map Drop</span><span class="sub">${bestStars('map')}</span></button>
    <button type="button" class="tile" data-game="match">
      <span class="art" style="background:#E6F0FF">${img('se', 34, 26)}${img('jp', 34, 26)}${img('br', 34, 26)}</span>
      <span class="name">Flag Match</span><span class="sub">${bestStars('match')}</span></button>
    <button type="button" class="tile" data-game="fake">
      <span class="art" style="background:#FFE9EA">${ICON.magnifier}${img('gb')}<img class="flag" src="${flagSrc('gb')}" alt="" style="width:40px;height:30px;filter:hue-rotate(110deg)"></span>
      <span class="name">Spot the Fake</span><span class="sub">${bestStars('fake')}</span></button>
    <button type="button" class="tile" data-game="twins">
      <span class="art" style="background:#FFF0E0">${img('ro')}${img('td')}</span>
      <span class="name">Twins Trouble</span><span class="sub">${bestStars('twins')}</span></button>
    <button type="button" class="tile" data-game="speed">
      <span class="art" style="background:#EEE8FF">${ICON.clock}<span class="fred" style="font-size:26px;font-weight:700;color:#5B3FD9">60s</span></span>
      <span class="name">Speed Round</span><span class="sub">${S.cnt.speedBest ? 'Best: ' + S.cnt.speedBest : 'Not played yet'}</span></button>
  </section>
  ${navHtml('home')}`;
  bindNav();
  app.querySelector('#avatarBtn').addEventListener('click', () => go('settings'));
  app.querySelector('#dailyBtn').addEventListener('click', () => { sfx.tap(); go('play', 'daily'); });
  app.querySelectorAll('[data-region]').forEach((b) => b.addEventListener('click', () => { S.region = b.dataset.region; save(); sfx.tap(); home(); }));
  app.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); b.dataset.game === 'map' ? go('mapdrop') : go('play', b.dataset.game); }));
}

/* ---------- question rounds ---------- */
function play(gameId) {
  const G = GAMES[gameId];
  const r = G.seeded ? rng(hash(today() + S.region)) : Math.random;
  const used = new Set();
  const st = { i: 0, score: 0, total: G.n || 0, q: null, tries: 0, done: false, timeLeft: G.timed || 0, answered: 0 };
  let timer = null;
  const next = () => {
    if (!G.timed && st.i >= G.n) return finish();
    const type = G.types[st.i % G.types.length];
    st.q = makeQuestion(type, r, used); st.tries = 0; st.done = false;
    render();
    const t = st.q.target;
    if (type === 'flagMatch') say('Find the flag of ' + t.name);
    else if (type === 'fake') say('Which is the real flag of ' + t.name + '?');
    else if (type === 'twins') say('Which one is ' + t.name + '?');
  };
  const finish = () => {
    if (timer) clearInterval(timer);
    const n = G.timed ? st.score : G.n;
    go('results', { gameId, score: st.score, total: G.timed ? st.answered : n });
  };
  cleanup = () => { if (timer) clearInterval(timer); };

  function header() {
    const pct = G.timed ? (st.timeLeft / G.timed) * 100 : (st.i / G.n) * 100;
    return `<div class="topbar">
      <button type="button" class="iconbtn" id="quit" aria-label="Stop and go home">${ICON.close}</button>
      <div class="bar yellow grow" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><span style="width:${pct}%"></span></div>
      ${G.timed ? `<span class="timer" id="timeLeft">${st.timeLeft}s</span>` : ''}
      <span class="chip">${ICON.star(18)}${S.stars + st.score}</span>
    </div>`;
  }
  function body() {
    const q = st.q, t = q.target;
    if (q.type === 'nameOutline') {
      return `<h1 class="prompt">Which country is this?</h1>
      <div class="stage">${outlineSvg(t)}<img class="corner-flag flag" src="${flagSrc(t.code)}" alt="Flag of the mystery country"><span class="count">${st.i + 1} of ${G.n}</span></div>
      <div class="answers">${q.options.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-k="${k}">${esc(o.name)}</button><button type="button" class="say" data-say="${esc(o.name)}" aria-label="Hear ${esc(o.name)}">${ICON.speaker()}</button></div>`).join('')}</div>`;
    }
    if (q.type === 'speed') {
      return `<div class="stage" style="min-height:200px"><img class="bigflag flag" src="${flagSrc(t.code)}" alt="Mystery flag"><span class="count">${st.score} right</span></div>
      <div class="answers">${q.options.map((o, k) => `<button type="button" class="ans" data-k="${k}">${esc(o.name)}</button>`).join('')}</div>`;
    }
    const nameBlock = (lead) => `<div class="card" style="display:flex;flex-direction:column;gap:6px;align-items:center">
        <div class="muted" style="font-size:16px">${lead}</div>
        <div class="bigname"><h2>${esc(t.name)}</h2><button type="button" class="say" data-say="${esc(t.name)}" aria-label="Hear ${esc(t.name)}">${ICON.speaker()}</button></div>
      </div>`;
    if (q.type === 'flagMatch') {
      return `<div class="card row" style="gap:14px">
        ${t.outline ? `<svg class="outline" width="110" height="110" viewBox="-10 -10 220 220" role="img" aria-label="Outline of ${esc(t.name)}"><path d="${t.outline}"/></svg>` : ''}
        <div class="grow"><div class="muted">Which flag belongs to</div><div class="bigname" style="justify-content:flex-start"><h2>${esc(t.name)}?</h2><button type="button" class="say" data-say="${esc(t.name)}" aria-label="Hear ${esc(t.name)}">${ICON.speaker()}</button></div></div>
      </div>
      <div class="flaggrid">${q.options.map((o, k) => `<button type="button" class="flagopt" data-k="${k}" aria-label="Flag ${k + 1}"><img src="${flagSrc(o.code)}" alt=""></button>`).join('')}</div>`;
    }
    if (q.type === 'fake') {
      return `${nameBlock('Which is the REAL flag of')}
      <div class="flaggrid three">${q.options.map((o, k) => `<button type="button" class="flagopt" data-k="${k}" aria-label="Flag ${k + 1}" style="padding:6px;min-height:80px"><img src="${flagSrc(o.c.code)}" alt="" style="${o.filter ? 'filter:' + o.filter + ';' : ''}${o.flip ? 'transform:scaleX(-1);' : ''}"></button>`).join('')}</div>`;
    }
    if (q.type === 'twins') {
      return `${nameBlock('Which one is')}
      <div class="flaggrid two">${q.options.map((o, k) => `<button type="button" class="flagopt" data-k="${k}" aria-label="Flag ${k + 1}"><img src="${flagSrc(o.code)}" alt=""></button>`).join('')}</div>`;
    }
    return '';
  }
  function render(feedback = '') {
    app.innerHTML = header() + body() + `<div id="fb">${feedback}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go('home'));
    app.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => say(b.dataset.say)));
    app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k, b)));
  }
  function isRight(k) { const o = st.q.options[k]; return st.q.type === 'fake' ? !!o.real : o.code === st.q.target.code; }
  function answer(k, btn) {
    if (st.done || btn.classList.contains('wrong')) return;
    const t = st.q.target;
    S.stats[t.code] = S.stats[t.code] || { c: 0, w: 0 };
    if (G.timed) {
      st.answered++;
      if (isRight(k)) { st.score++; S.stats[t.code].c++; sfx.right(); }
      else {
        S.stats[t.code].w++; sfx.wrong();
        btn.classList.add('wrong');
        const ri = st.q.options.findIndex((o) => o.code === t.code);
        app.querySelector(`[data-k="${ri}"]`).classList.add('right');
        st.done = true; save();
        setTimeout(() => { if (screen === 'play' && st.timeLeft > 0) next(); }, 700);
        return;
      }
      save(); st.i++; next(); return;
    }
    if (isRight(k)) {
      st.done = true;
      const first = st.tries === 0;
      if (first) { st.score++; S.stats[t.code].c++; if (st.q.type === 'twins') S.cnt.twins++; if (st.q.type === 'fake') S.cnt.fakes++; }
      save();
      sfx.right();
      const p = first ? praise() : 'You got it!';
      say(p + ' ' + (st.q.type === 'nameOutline' ? "It's " + t.name + '!' : ''));
      btn.classList.add('right', 'pop');
      app.querySelectorAll('[data-k]').forEach((b) => { if (b !== btn && !b.classList.contains('wrong')) b.style.opacity = '.45'; });
      const fact = t.capital ? `It's ${esc(t.name)}! The capital is ${esc(t.capital)}.` : `It's ${esc(t.name)}!`;
      app.querySelector('#fb').innerHTML = `<div class="feedback good pop">${ICON.star(42)}<div class="grow"><div class="t">${esc(p)}</div><div class="s">${fact}${first ? ' +10 XP' : ''}</div></div><button type="button" class="btn" id="nextBtn">Next</button></div>`;
      const nb = app.querySelector('#nextBtn'); nb.focus({ preventScroll: true });
      nb.addEventListener('click', () => { st.i++; next(); });
      nb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    } else {
      if (st.tries === 0) { S.stats[t.code].w++; save(); }
      st.tries++;
      sfx.wrong();
      const msg = retry();
      say(msg);
      btn.classList.add('wrong', 'wob');
      btn.setAttribute('aria-disabled', 'true');
      const hint = st.q.type === 'nameOutline' ? 'Look at the shape and the flag!' : st.q.type === 'fake' ? 'Look closely at the colours!' : 'Look carefully!';
      app.querySelector('#fb').innerHTML = `<div class="feedback bad pop">${ICON.sad}<div><div class="t">${esc(msg.split(/[.!]/)[0])}!</div><div class="s muted">Have another go. ${hint}</div></div></div>`;
    }
  }
  if (G.timed) {
    timer = setInterval(() => {
      st.timeLeft--;
      const el = app.querySelector('#timeLeft'); if (el) el.textContent = st.timeLeft + 's';
      const bar = app.querySelector('.bar > span'); if (bar) bar.style.width = (st.timeLeft / G.timed) * 100 + '%';
      if (st.timeLeft <= 5 && st.timeLeft > 0) sfx.tick();
      if (st.timeLeft <= 0) finish();
    }, 1000);
  }
  say(G.intro);
  next();
}

/* ---------- map drop ---------- */
const MAP_REGIONS = {
  Europe: { box: [-11, 35, 32, 61], from: ['Europe'] },
  Africa: { box: [-18, -35, 52, 37], from: ['Africa'] },
  Asia: { box: [26, -9, 146, 54], from: ['Asia'] },
  'North America': { box: [-128, 6, -58, 56], from: ['Americas'] },
  'South America': { box: [-82, -55, -34, 13], from: ['Americas'] },
  Oceania: { box: [110, -47, 180, -5], from: ['Oceania'] }
};
function mapdrop() {
  let names = Object.keys(MAP_REGIONS);
  if (S.region !== 'all') names = names.filter((n) => MAP_REGIONS[n].from.includes(S.region));
  if (S.region === 'all' && levelInfo(S.xp).lvl < 3) names = ['Europe', 'North America', 'South America', 'Europe'];
  const rname = pick(names); const R = MAP_REGIONS[rname];
  const W = 354, H = 300;
  const [x0, y0, x1, y1] = R.box;
  const boxGeo = { type: 'Polygon', coordinates: [[[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]]] };
  const proj = d3.geoMercator().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Feature', geometry: boxGeo }).clipExtent([[0, 0], [W, H]]);
  const path = d3.geoPath(proj);
  const featById = {}; worldFeatures.forEach((f) => { featById[f.id] = f; });
  const minPx = rname === 'Europe' ? 260 : 380;
  let cand = C.filter((c) => R.from.includes(c.region) && c.map && featById[c.id]).map((c) => {
    const p = proj([c.lon, c.lat]); return { c, p, a: path.area(featById[c.id]) };
  }).filter((o) => o.p && o.p[0] > 30 && o.p[0] < W - 30 && o.p[1] > 24 && o.p[1] < H - 24 && o.a > minPx);
  if (levelInfo(S.xp).lvl < 3 && S.region === 'all') { const easy = cand.filter((o) => o.c.easy); if (easy.length >= 6) cand = easy.concat(cand.filter((o) => !o.c.easy && Math.random() < 0.3)); }
  let chosen = [];
  for (const gap of [72, 64, 56]) {
    chosen = [];
    for (const o of shuffle(cand)) {
      if (chosen.every((x) => Math.hypot(x.p[0] - o.p[0], x.p[1] - o.p[1]) > gap)) chosen.push(o);
      if (chosen.length === 4) break;
    }
    if (chosen.length === 4) break;
  }
  const st = { sel: null, placed: new Set(), mistakes: 0 };
  const targetIds = new Set(chosen.map((o) => o.c.id));
  const land = worldFeatures.filter((f) => !targetIds.has(f.id)).map((f) => path(f)).filter(Boolean).join('');
  const trayOrder = shuffle(chosen);

  function render(msg) {
    app.innerHTML = `<div class="topbar">
      <button type="button" class="iconbtn" id="quit" aria-label="Stop and go home">${ICON.close}</button>
      <div class="grow"><h1 class="title" style="font-size:24px">Map Drop: ${esc(rname)}</h1><div class="small muted">Drag a flag to where it lives, or tap the flag then tap the space.</div></div>
    </div>
    <div class="mapbox" id="mapbox">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of ${esc(rname)} with four empty flag spaces"><path class="land" d="${land}"/>
      ${chosen.map((o) => `<path class="target ${st.placed.has(o.c.code) ? 'done' : ''}" d="${path(featById[o.c.id])}"/>`).join('')}</svg>
      ${chosen.map((o) => {
        const done = st.placed.has(o.c.code);
        return `<button type="button" class="slot ${done ? 'done' : st.sel ? 'armed' : ''}" data-slot="${o.c.code}" style="left:${(o.p[0] / W) * 100}%;top:${(o.p[1] / H) * 100}%" aria-label="${done ? esc(o.c.name) + ', placed' : 'Empty flag space'}">${done ? `<img src="${flagSrc(o.c.code)}" alt="">` : '?'}</button>`;
      }).join('')}
    </div>
    <section class="card">
      <div class="caps muted" style="margin-bottom:10px">Your flags</div>
      <div class="tray">${trayOrder.map((o, k) => `<button type="button" data-flag="${o.c.code}" class="${st.placed.has(o.c.code) ? 'used' : ''}" aria-pressed="${st.sel === o.c.code}" aria-label="Flag ${k + 1}${st.placed.has(o.c.code) ? ', placed' : ''}"><img src="${flagSrc(o.c.code)}" alt=""></button>`).join('')}</div>
    </section>
    <div id="fb">${msg || `<div class="feedback card">${ICON.star(36)}<div><div class="t">Ready?</div><div class="s muted">Pick a flag to start.</div></div></div>`}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go('home'));
    app.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => { if (st.sel) drop(st.sel, b.dataset.slot); }));
    app.querySelectorAll('[data-flag]').forEach((b) => {
      b.addEventListener('click', () => { if (dragMoved) return; if (st.placed.has(b.dataset.flag)) return; st.sel = st.sel === b.dataset.flag ? null : b.dataset.flag; sfx.tap(); render(st.sel ? `<div class="feedback card"><div><div class="t">Now tap a space</div><div class="s muted">Where does this flag live?</div></div></div>` : ''); });
      b.addEventListener('pointerdown', (e) => startDrag(e, b.dataset.flag));
    });
  }
  let dragMoved = false, ghost = null;
  function startDrag(e, code) {
    if (st.placed.has(code)) return;
    dragMoved = false;
    const sx = e.clientX, sy = e.clientY;
    const move = (ev) => {
      if (!dragMoved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
        dragMoved = true; ghost = document.createElement('img'); ghost.src = flagSrc(code); ghost.className = 'ghost flag'; ghost.alt = ''; document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ev.preventDefault(); }
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      if (ghost) {
        ghost.remove(); ghost = null;
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const slot = el && el.closest('[data-slot]');
        if (slot) drop(code, slot.dataset.slot);
        setTimeout(() => { dragMoved = false; }, 50);
      }
    };
    window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  function drop(code, slotCode) {
    if (st.placed.has(slotCode)) return;
    const c = byCode[code];
    S.stats[code] = S.stats[code] || { c: 0, w: 0 };
    if (code === slotCode) {
      st.placed.add(code); st.sel = null; S.stats[code].c++; save();
      sfx.right();
      if (st.placed.size === chosen.length) {
        S.cnt.maps++; save();
        say('Amazing! You placed every flag! Well done, ' + (S.name || 'Oliver') + '!');
        render(`<div class="feedback good pop">${ICON.star(42)}<div class="grow"><div class="t">You did it!</div><div class="s">All ${chosen.length} flags are home.</div></div></div>`);
        setTimeout(() => { if (screen === 'mapdrop') go('results', { gameId: 'map', score: Math.max(0, chosen.length - st.mistakes), total: chosen.length, mapScore: true }); }, 2200);
      } else {
        const p = praise(); say(p + ' That is ' + c.name + '!');
        render(`<div class="feedback good pop">${ICON.star(42)}<div class="grow"><div class="t">${esc(p)}</div><div class="s">That's ${esc(c.name)}! ${chosen.length - st.placed.size} to go.</div></div></div>`);
      }
    } else {
      st.mistakes++; S.stats[code].w++; save();
      sfx.wrong(); const m = retry(); say(m);
      render(`<div class="feedback bad pop">${ICON.sad}<div><div class="t">Not there!</div><div class="s muted">Have another go. You can do it!</div></div></div>`);
      const s = app.querySelector(`[data-slot="${slotCode}"]`); if (s) s.classList.add('wob');
    }
  }
  say('Map drop! Put each flag where it lives.');
  render();
}

/* ---------- badges ---------- */
const learnedIn = (region) => C.filter((c) => c.region === region && learned(c.code)).length;
const totalLearned = () => C.filter((c) => learned(c.code)).length;
const BADGES = [
  { id: 'first', name: 'First Flag', desc: 'Get your first flag right', bg: '#FFC83D', art: () => ICON.star(44), test: () => Object.values(S.stats).some((s) => s.c > 0) },
  { id: 'europe', name: 'Europe Explorer', desc: 'Learn 15 European flags', bg: '#2F6BFF', art: () => `<img src="${flagSrc('fr')}" alt="">`, test: () => learnedIn('Europe') >= 15 },
  { id: 'africa', name: 'Africa Ace', desc: 'Learn 15 African flags', bg: '#1E8A50', art: () => `<img src="${flagSrc('ke')}" alt="">`, test: () => learnedIn('Africa') >= 15 },
  { id: 'asia', name: 'Asia Ace', desc: 'Learn 15 Asian flags', bg: '#F2545B', art: () => `<img src="${flagSrc('jp')}" alt="">`, test: () => learnedIn('Asia') >= 15 },
  { id: 'americas', name: 'Americas Ace', desc: 'Learn 15 flags from the Americas', bg: '#7B5CFF', art: () => `<img src="${flagSrc('br')}" alt="">`, test: () => learnedIn('Americas') >= 15 },
  { id: 'oceania', name: 'Oceania Hero', desc: 'Learn 8 flags from Oceania', bg: '#00A3C4', art: () => `<img src="${flagSrc('au')}" alt="">`, test: () => learnedIn('Oceania') >= 8 },
  { id: 'perfect', name: 'Perfect 10', desc: 'Get 10 out of 10 in a round', bg: '#1E8A50', art: () => '<span class="fred" style="font-size:30px;font-weight:700;color:#fff">10</span>', test: () => S.cnt.perfect > 0 },
  { id: 'speed15', name: 'Speed Demon', desc: '15 flags in a Speed Round', bg: '#7B5CFF', art: () => ICON.bolt(), test: () => S.cnt.speedBest >= 15 },
  { id: 'speed25', name: 'Lightning', desc: '25 flags in a Speed Round', bg: '#1C2B4A', art: () => ICON.bolt(44, '#FFE066'), test: () => S.cnt.speedBest >= 25 },
  { id: 'twins', name: 'Twin Spotter', desc: 'Get 10 lookalike flags right', bg: '#F2545B', art: () => `<img src="${flagSrc('ro')}" alt="">`, test: () => S.cnt.twins >= 10 },
  { id: 'fakes', name: 'Fake Finder', desc: 'Spot 10 fake flags', bg: '#FF7A2F', art: () => ICON.magnifier.replace(/#C8323A/g, '#fff'), test: () => S.cnt.fakes >= 10 },
  { id: 'maps', name: 'Map Master', desc: 'Finish 5 Map Drops', bg: '#1E8A50', art: () => ICON.pin.replace('#1E8A50', '#fff').replace('fill="#fff"/>', 'fill="#1E8A50"/>'), test: () => S.cnt.maps >= 5 },
  { id: 'daily', name: 'Daily Champ', desc: "Finish today's challenge", bg: '#FFC83D', art: () => ICON.star(44), test: () => S.cnt.daily >= 1 },
  { id: 'week', name: 'Week Streak', desc: 'Play 7 days in a row', bg: '#FF7A2F', art: () => ICON.fire(44, '#fff'), test: () => streak() >= 7 },
  { id: 'fifty', name: '50 Flags', desc: 'Learn 50 flags', bg: '#2F6BFF', art: () => '<span class="fred" style="font-size:28px;font-weight:700;color:#fff">50</span>', test: () => totalLearned() >= 50 },
  { id: 'hundred', name: '100 Flags', desc: 'Learn 100 flags', bg: '#7B5CFF', art: () => '<span class="fred" style="font-size:26px;font-weight:700;color:#fff">100</span>', test: () => totalLearned() >= 100 },
  { id: 'vex', name: 'Vexillologist', desc: 'Learn 150 flags. A real flag expert!', bg: '#1C2B4A', art: () => ICON.star(48), test: () => totalLearned() >= 150 }
];
function checkBadges() {
  const fresh = [];
  BADGES.forEach((b) => { if (!S.badges[b.id] && b.test()) { S.badges[b.id] = today(); fresh.push(b); } });
  save(); return fresh;
}
function medal(b, earned) {
  return `<span class="medal ${earned ? '' : 'locked'}" style="background:${b.bg}">${earned ? b.art() : ICON.lock}</span>`;
}

/* ---------- results ---------- */
function results({ gameId, score, total, mapScore }) {
  const G = GAMES[gameId];
  const isSpeed = !!G.timed;
  const ratio = total ? score / total : 0;
  let stars = isSpeed ? (score >= 20 ? 3 : score >= 10 ? 2 : score > 0 ? 1 : 0) : ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  const xp = score * 10 + 20;
  S.xp += xp; S.stars += stars; S.cnt.rounds++;
  if (!isSpeed && !mapScore && score === total && total >= 10) S.cnt.perfect++;
  if (isSpeed && score > S.cnt.speedBest) S.cnt.speedBest = score;
  if (gameId === 'daily') { S.dailyDone = today(); S.cnt.daily++; }
  S.best[gameId] = Math.max(S.best[gameId] || 0, stars);
  if (!S.days.includes(today())) S.days.push(today());
  if (S.days.length > 400) S.days = S.days.slice(-400);
  const before = levelInfo(S.xp - xp).lvl, L = levelInfo(S.xp);
  save();
  const fresh = checkBadges();
  const nm = esc(S.name || 'Oliver');
  const head = stars === 3 ? `WOW, ${nm}!` : stars === 2 ? `Great job, ${nm}!` : `Well done, ${nm}!`;
  const line = isSpeed ? `You got ${score} flags in 60 seconds!` : mapScore ? `You put all ${total} flags in the right place${score === total ? ' first time!' : '!'}` : `You got ${score} out of ${total} right!`;
  app.innerHTML = `<div class="confetti-space"></div>
  <div class="result">
    ${avatarHtml('avatar big')}
    <h1>${head}</h1>
    <div style="font-size:18px" class="muted">${line}</div>
    <div class="bigstars">${[64, 84, 64].map((s, i) => (i < stars ? ICON.star(s) : ICON.greyStar(s))).join('')}</div>
  </div>
  <div class="stats2">
    <div class="stat"><b>+${xp}</b><span class="small muted">XP earned</span></div>
    <div class="stat"><b style="color:#E05A00">${streak()} ${streak() === 1 ? 'day' : 'days'}</b><span class="small muted">Flag streak</span></div>
  </div>
  ${L.lvl > before ? `<div class="newbadge pop" style="background:#1E8A50"><span class="medal" style="background:#FFC83D">${ICON.star(44)}</span><div><div class="caps" style="color:#FFE7A3">Level up!</div><div class="fred" style="font-size:22px;font-weight:600">Level ${L.lvl}: ${L.title}</div></div></div>` : ''}
  ${fresh.map((b) => `<div class="newbadge pop">${medal(b, true)}<div><div class="caps" style="color:#FFE7A3">New badge!</div><div class="fred" style="font-size:22px;font-weight:600">${b.name}</div><div class="small">${b.desc}</div></div></div>`).join('')}
  <div class="row" style="margin-top:auto;gap:12px">
    <button type="button" class="btn white grow" id="homeBtn">Home</button>
    <button type="button" class="btn grow" id="againBtn">Play again</button>
  </div>`;
  app.querySelector('#homeBtn').addEventListener('click', () => go('home'));
  app.querySelector('#againBtn').addEventListener('click', () => (gameId === 'map' ? go('mapdrop') : go('play', gameId)));
  sfx.fanfare(); confetti();
  let speech = head.replace(/&#39;/g, "'") + ' ' + line;
  if (L.lvl > before) speech += ' You reached level ' + L.lvl + '! You are now a ' + L.title + '!';
  if (fresh.length) speech += ' And you won a new badge: ' + fresh.map((b) => b.name).join(' and ') + '!';
  say(speech.replace(nm, S.name || 'Oliver'), 400);
}

/* ---------- badges screen ---------- */
function badges() {
  const n = BADGES.filter((b) => S.badges[b.id]).length;
  const L = levelInfo(S.xp);
  app.innerHTML = `<div class="topbar"><h1 class="title">My sticker book</h1></div>
  <section class="card">
    <div class="row between small" style="font-weight:800"><span>Level ${L.lvl} · ${L.title}</span><span class="muted">${n} of ${BADGES.length} stickers</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${Math.round((n / BADGES.length) * 100)}%"></span></div>
  </section>
  <section class="badges" aria-label="Badges">
    ${BADGES.map((b) => { const e = !!S.badges[b.id]; return `<div class="badge">${medal(b, e)}<span class="bn" ${e ? '' : 'style="color:#5A6785"'}>${b.name}</span><span class="bd">${b.desc}</span></div>`; }).join('')}
  </section>
  ${navHtml('badges')}`;
  bindNav();
}

/* ---------- my map ---------- */
function mymap() {
  const W = 960, H = 500;
  const proj = d3.geoEqualEarth().fitSize([W, H], { type: 'Sphere' });
  const path = d3.geoPath(proj);
  const byId = {}; C.forEach((c) => { byId[c.id] = c; });
  const fills = worldFeatures.map((f) => {
    const c = byId[f.id]; let fill = '#D5DCE8';
    if (c) { const s = stat(c.code); fill = learned(c.code) ? '#1E8A50' : s.c > 0 ? '#7FD3A0' : s.w > 0 ? '#FFC83D' : '#D5DCE8'; }
    return `<path d="${path(f)}" fill="${fill}"><title>${c ? esc(c.name) : ''}</title></path>`;
  }).join('');
  const total = totalLearned();
  const regs = ['Europe', 'Africa', 'Asia', 'Americas', 'Oceania'];
  app.innerHTML = `<div class="topbar"><h1 class="title">My world map</h1></div>
  <div class="card"><div class="fred" style="font-size:22px;font-weight:600">${total} of ${C.length} flags learned</div><div class="small muted">A country turns green when you get its flag right twice.</div></div>
  <svg class="worldmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map showing ${total} learned countries">${fills}</svg>
  <div class="legend"><span><i style="background:#1E8A50"></i>Learned</span><span><i style="background:#7FD3A0"></i>Got it once</span><span><i style="background:#FFC83D"></i>Keep practising</span><span><i style="background:#D5DCE8"></i>Not yet</span></div>
  <section class="card" style="display:flex;flex-direction:column;gap:10px">
    ${regs.map((r) => { const all = C.filter((c) => c.region === r).length; const l = learnedIn(r); return `<div><div class="row between small" style="font-weight:800"><span>${r}</span><span class="muted">${l} / ${all}</span></div><div class="bar" style="margin-top:4px"><span style="width:${(l / all) * 100}%;background:#1E8A50"></span></div></div>`; }).join('')}
  </section>
  ${navHtml('mymap')}`;
  bindNav();
}

/* ---------- settings ---------- */
function settings() {
  let confirmReset = false;
  const draw = () => {
    app.innerHTML = `<div class="topbar"><button type="button" class="iconbtn" id="back" aria-label="Back to home">${ICON.close}</button><h1 class="title">Settings</h1></div>
    <section class="card" style="display:flex;flex-direction:column;align-items:center;gap:12px">
      ${avatarHtml('avatar big')}
      <label class="btn white" style="display:inline-flex;align-items:center;gap:8px;border:3px solid var(--line);cursor:pointer">${ICON.camera}<span>${S.photo ? 'Change photo' : 'Add a photo'}</span><input type="file" id="photo" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label>
      ${S.photo ? '<button type="button" class="btn white" id="rmPhoto" style="font-size:15px;min-height:44px">Remove photo</button>' : ''}
      <div class="small muted" style="text-align:center">The photo stays on this device only. It is never uploaded.</div>
    </section>
    <section class="card" style="display:flex;flex-direction:column;gap:14px">
      <label class="field">Player name<input type="text" id="name" maxlength="20" value="${esc(S.name || '')}" autocomplete="off"></label>
      <div class="toggle"><span>Sounds and voice</span><button type="button" class="btn ${S.muted ? 'white' : 'blue'}" id="mute" aria-pressed="${!S.muted}" style="min-width:96px">${S.muted ? 'Off' : 'On'}</button></div>
      <button type="button" class="btn white" id="test" style="font-size:16px">${ICON.speaker()} Test the voice</button>
    </section>
    <section class="card" style="display:flex;flex-direction:column;gap:8px">
      <div class="small muted">Start again from zero. This clears stars, badges and the map on this device.</div>
      <button type="button" class="btn white" id="reset" style="color:#A8262E;border:3px solid #F2545B">${confirmReset ? 'Tap again to clear everything' : 'Reset progress'}</button>
    </section>`;
    app.querySelector('#back').addEventListener('click', () => go('home'));
    app.querySelector('#name').addEventListener('input', (e) => { S.name = e.target.value.trim().slice(0, 20) || 'Oliver'; save(); });
    app.querySelector('#mute').addEventListener('click', () => { S.muted = !S.muted; save(); draw(); });
    app.querySelector('#test').addEventListener('click', () => { sfx.right(); say(praise()); });
    app.querySelector('#reset').addEventListener('click', () => {
      if (!confirmReset) { confirmReset = true; draw(); return; }
      const keep = { name: S.name, photo: S.photo, muted: S.muted };
      Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, defaults(), keep); save(); go('home');
    });
    const rm = app.querySelector('#rmPhoto'); if (rm) rm.addEventListener('click', () => { S.photo = ''; save(); draw(); });
    app.querySelector('#photo').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const url = URL.createObjectURL(f); const im = new Image();
      im.onload = () => {
        const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
        const m = Math.min(im.width, im.height);
        cv.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, s, s);
        S.photo = cv.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url); save(); draw();
      };
      im.src = url;
    });
  };
  draw();
}

/* ---------- start ---------- */
async function start() {
  try {
    const [cs, w] = await Promise.all([fetch('data/countries.json').then((r) => r.json()), fetch('data/world-110m.json').then((r) => r.json())]);
    C = cs; C.forEach((c) => { byCode[c.code] = c; });
    world = w; worldFeatures = topojson.feature(w, w.objects.countries).features;
    go('home');
  } catch (e) {
    app.innerHTML = '<div class="loading">Could not load the flags. Check the internet and try again.</div>';
  }
}
start();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
