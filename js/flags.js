/* Flags section: Name the Country, Map Drop, Flag Match, Type It, Peek, Spot the Fake, Twins Trouble, Speed Round, world map. */
'use strict';

let C = [], byCode = {}, worldFeatures = null;
const flagSrc = (code) => 'flags/' + code + '.svg';
const fstat = (code) => S.flags.stats[code] || { c: 0, w: 0 };
const learned = (code) => fstat(code).c >= 2;
const mastered = (code) => { const s = fstat(code); return s.c >= 3 && s.c > s.w * 2; };
const outlineSvg = (c, cls = 'outline', label = 'Outline of the mystery country') =>
  `<svg class="${cls}" viewBox="-10 -10 220 220" role="img" aria-label="${esc(label)}"><path d="${c.outline}"/></svg>`;
const ALIASES = {
  us: ['usa', 'america', 'unitedstatesofamerica', 'theunitedstates'], gb: ['uk', 'britain', 'greatbritain', 'england', 'theuk', 'theunitedkingdom'],
  ae: ['uae'], cd: ['congo', 'democraticrepublicofthecongo', 'drc'], cg: ['congo', 'republicofthecongo'], ci: ['ivorycoast', 'cotedivoire'],
  kr: ['korea', 'southkorea'], kp: ['northkorea'], nl: ['holland', 'thenetherlands'], cz: ['czechrepublic', 'czechia'], mm: ['burma'],
  sz: ['swaziland'], tl: ['easttimor'], va: ['vatican', 'vaticancity'], ru: ['russia'], cv: ['capeverde'], mk: ['macedonia'], tr: ['turkey', 'turkiye'],
  ph: ['thephilippines'], bs: ['thebahamas'], gm: ['thegambia'], fm: ['micronesia'], st: ['saotome'], vc: ['stvincent'], kn: ['stkitts'], lc: ['stlucia']
};

const REGIONS = [['all', 'Everywhere'], ['Europe', 'Europe'], ['Africa', 'Africa'], ['Asia', 'Asia'], ['Americas', 'Americas'], ['Oceania', 'Oceania']];
/* Difficulty adapts to what he knows: tier 2 = famous flags plus Europe and the Americas, tier 3 = every flag. */
function flagTier() {
  const t2 = C.filter((c) => c.easy || c.region === 'Europe' || c.region === 'Americas');
  const known = t2.filter((c) => learned(c.code)).length;
  return known >= t2.length * 0.5 ? 3 : 2;
}
function fpool(needOutline = false) {
  const tier = flagTier();
  let p = S.flags.region !== 'all' ? C.filter((c) => c.region === S.flags.region)
    : C.filter((c) => tier === 3 || c.easy || c.region === 'Europe' || c.region === 'Americas' || fstat(c.code).w > 0);
  if (needOutline) p = p.filter((c) => c.outline);
  return p;
}
function fweight(c) { const s = fstat(c.code); if (mastered(c.code)) return 0.15; return Math.max(0.4, 1 + 2 * s.w - 0.4 * s.c + (s.c === 0 ? 1.2 : 0) + (c.easy ? 0 : 0.4)); }
function distractors(target, n, r, needOutline = false) {
  const ok = (c) => c.code !== target.code && !tooSimilar(c.code, target.code) && (!needOutline || c.outline);
  let cand = C.filter((c) => c.region === target.region && ok(c));
  // Prefer neighbours in the same part of the world: harder and more useful.
  const sub = cand.filter((c) => c.sub === target.sub);
  let out = shuffle(sub, r).slice(0, Math.min(2, sub.length));
  out = out.concat(shuffle(cand.filter((c) => !out.includes(c)), r)).slice(0, n);
  if (out.length < n) out = out.concat(shuffle(C.filter((c) => ok(c) && !out.includes(c)), r)).slice(0, n);
  // Never two lookalike flags among the choices.
  return out.filter((c, i) => !out.slice(0, i).some((d) => tooSimilar(c.code, d.code)));
}

/* Flags that look the same at this size: never shown together. */
const IDENTICAL = [['td', 'ro'], ['id', 'mc']];
const tooSimilar = (a, b) => IDENTICAL.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
const TWINS = [['id', 'pl'], ['mc', 'pl'], ['au', 'nz'], ['ie', 'ci'], ['nl', 'lu'], ['no', 'is'], ['sn', 'ml'], ['si', 'sk'], ['si', 'ru'], ['co', 'ec'], ['co', 've'], ['hn', 'ni'], ['ni', 'sv'], ['qa', 'bh'], ['it', 'mx'], ['it', 'ie'], ['eg', 'sy'], ['iq', 'sy'], ['ae', 'kw'], ['us', 'lr'], ['gn', 'ml'], ['cm', 'sn'], ['ye', 'eg'], ['ro', 'ad'], ['fr', 'nl'], ['hu', 'it'], ['ru', 'rs'], ['dk', 'no'], ['tn', 'tr'], ['se', 'fi'], ['ee', 'bw'], ['jo', 'sd'], ['bo', 'gh'], ['lv', 'at'], ['dm', 'jm'], ['sg', 'id'], ['mx', 'ir']];

/* ---------- Spot the Fake: fakes are drawn on a canvas and kept only if they really look different ---------- */
const FW = 160, FH = 120;
function loadFlagImage(code) {
  return fetch(flagSrc(code)).then((r) => r.text()).then((txt) => new Promise((ok, bad) => {
    const svg = txt.replace('<svg ', `<svg width="${FW}" height="${FH}" preserveAspectRatio="none" `);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const im = new Image(); im.onload = () => { ok(im); setTimeout(() => URL.revokeObjectURL(url), 1000); }; im.onerror = bad; im.src = url;
  }));
}
function hueRotate(d, deg) {
  const a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const m = [0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715, 0.072 - cos * 0.072 + sin * 0.928,
    0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.140, 0.072 - cos * 0.072 - sin * 0.283,
    0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715, 0.072 + cos * 0.928 + sin * 0.072];
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    d[i] = m[0] * r + m[1] * g + m[2] * b; d[i + 1] = m[3] * r + m[4] * g + m[5] * b; d[i + 2] = m[6] * r + m[7] * g + m[8] * b;
  }
}
function drawFake(im, kind) {
  const c = document.createElement('canvas'); c.width = FW; c.height = FH; const x = c.getContext('2d');
  x.save(); if (kind === 'mirrorH') { x.translate(FW, 0); x.scale(-1, 1); } if (kind === 'mirrorV') { x.translate(0, FH); x.scale(1, -1); }
  x.drawImage(im, 0, 0, FW, FH); x.restore();
  const img = x.getImageData(0, 0, FW, FH); const d = img.data;
  if (kind.startsWith('hue')) hueRotate(d, +kind.slice(3));
  if (kind === 'swapRB') for (let i = 0; i < d.length; i += 4) { const t = d[i]; d[i] = d[i + 2]; d[i + 2] = t; }
  if (kind === 'swapRG') for (let i = 0; i < d.length; i += 4) { const t = d[i]; d[i] = d[i + 1]; d[i + 1] = t; }
  x.putImageData(img, 0, 0);
  return { c, d };
}
function pixelDiff(a, b) { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4) / 765; }
async function buildFakes(target, r) {
  const real = { real: true, src: flagSrc(target.code) };
  try {
    const im = await loadFlagImage(target.code);
    const base = drawFake(im, 'none');
    const kept = [base.d]; const fakes = [];
    for (const kind of shuffle(['hue120', 'hue240', 'swapRB', 'swapRG', 'mirrorH', 'mirrorV', 'hue60', 'hue180', 'hue300'], r)) {
      const f = drawFake(im, kind);
      if (kept.every((d) => pixelDiff(d, f.d) > 0.035)) { kept.push(f.d); fakes.push({ src: f.c.toDataURL('image/png') }); }
      if (fakes.length === 3) break;
    }
    if (fakes.length) return shuffle([real].concat(fakes), r);
  } catch (e) { /* canvas not available: fall back to colour filters, which always change a coloured flag */ }
  return shuffle([real, { src: real.src, css: 'filter:hue-rotate(120deg) saturate(1.4)' }, { src: real.src, css: 'filter:hue-rotate(240deg) saturate(1.4)' }], r);
}

const FGAMES = {
  name: { title: 'Name the Country', n: 10, types: ['nameOutline'], intro: 'Which country is this? Look at the shape and the flag.', desc: 'Shape plus flag' },
  match: { title: 'Flag Match', n: 10, types: ['flagMatch'], intro: 'Find the right flag!', desc: 'Find the flag' },
  type: { title: 'Type It', n: 10, types: ['typeIt'], intro: 'Type the name of the country. You can do it!', desc: 'Hard: type the name' },
  peek: { title: 'Peek-a-Flag', n: 10, types: ['peek'], intro: 'The flag is hiding! Guess it as early as you can.', desc: 'Guess before it shows' },
  fake: { title: 'Spot the Fake', n: 10, types: ['fake'], intro: 'One flag is real. The others are fakes. Can you find the real one?', desc: 'Which one is real?' },
  twins: { title: 'Twins Trouble', n: 10, types: ['twins'], intro: 'These flags look almost the same. Which one is right?', desc: 'Lookalike flags' },
  speed: { title: 'Speed Round', timed: 60, types: ['speed'], intro: 'Ready, steady, go! As many flags as you can in 60 seconds.', desc: '60 seconds' },
  daily: { title: "Today's Flag Challenge", n: 10, types: ['nameOutline', 'flagMatch', 'typeIt', 'fake', 'peek'], seeded: true, intro: "Today's challenge. Ten flags. Let's go!" }
};

function makeFlagQ(type, r, used) {
  if (type === 'twins') {
    const pair = pick(TWINS, r); const [a, b] = pair.map((x) => byCode[x]);
    const target = r() < 0.5 ? a : b;
    return { type, target, options: shuffle([a, b], r) };
  }
  const needOutline = type === 'nameOutline';
  let p = fpool(needOutline).filter((c) => !used.has(c.code));
  if (p.length < 4) p = fpool(needOutline);
  const target = pickWeighted(p, fweight, r);
  used.add(target.code);
  if (type === 'fake') return { type, target, options: [], r };
  if (type === 'typeIt') return { type, target, options: [] };
  return { type, target, options: shuffle([target].concat(distractors(target, 3, r, needOutline)), r) };
}

/* ---------- flags section screen ---------- */
SCREENS.flags = function () {
  const img = (c, w = 40, h = 30, extra = '') => `<img class="flag" src="${flagSrc(c)}" alt="" style="width:${w}px;height:${h}px;${extra}">`;
  const tier = flagTier();
  const tile = (id, bg, art, border = '') => { const g = FGAMES[id] || { title: 'Map Drop', desc: 'Drag flags onto the map' }; return `<button type="button" class="tile" data-game="${id}" style="${border}"><span class="art" style="background:${bg}">${art}</span><span class="name">${g.title}</span><span class="sub">${g.desc} · ${bestStars('flags-' + id)}</span></button>`; };
  const known = C.filter((c) => learned(c.code)).length;
  app.innerHTML = `${topbar('Flags', 'home', `<span class="chip">${known} learned</span>`)}
  <section class="card"><div class="row between small" style="font-weight:800"><span>${tier === 3 ? 'All 194 flags unlocked' : 'Stage 2: famous flags, Europe and the Americas'}</span></div>
  <div class="small muted" style="margin-top:4px">${tier === 3 ? 'Every country in the world can come up now!' : 'Learn half of these to unlock every flag in the world.'}</div></section>
  <div class="regions" role="group" aria-label="Where in the world">${REGIONS.map(([id, label]) => `<button type="button" data-region="${id}" aria-pressed="${S.flags.region === id}">${label}</button>`).join('')}</div>
  <section class="games" aria-label="Flag games">
    ${tile('name', '#FFF6DC', `${byCode.it ? `<svg class="outline" width="50" height="50" viewBox="-10 -10 220 220" aria-hidden="true"><path d="${byCode.it.outline}"/></svg>` : ''}${img('it')}`)}
    ${tile('map', '#DDF3E6', `${ICON.pin}${img('fr', 34, 26)}${img('de', 34, 26)}`)}
    ${tile('match', '#E6F0FF', `${img('se', 34, 26)}${img('jp', 34, 26)}${img('br', 34, 26)}`)}
    ${tile('type', '#EEE8FF', `${img('pt')}<span class="fred" style="font-size:20px;font-weight:700;color:#5B3FD9">P_RT…</span>`, 'border-color:#7B5CFF')}
    ${tile('peek', '#FFF0E0', `<span style="position:relative;display:inline-block">${img('ca', 56, 42)}<span style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,#C98A3A 0 13px,transparent 13px 15px);opacity:.85;border-radius:6px;clip-path:polygon(0 0,100% 0,100% 60%,40% 60%,40% 100%,0 100%)"></span></span>`, 'border-color:#FF7A2F')}
    ${tile('fake', '#FFE9EA', `${ICON.magnifier()}${img('gb')}${img('gb', 40, 30, 'filter:hue-rotate(110deg)')}`)}
    ${tile('twins', '#FFF0E0', `${img('ro')}${img('td')}`)}
    ${tile('speed', '#EEE8FF', `${ICON.clock}<span class="fred" style="font-size:26px;font-weight:700;color:#5B3FD9">60s</span>`)}
    <button type="button" class="tile" data-game="mymap"><span class="art" style="background:#DDF3E6">${ICON.globe('#1E8A50', 40)}</span><span class="name">My world map</span><span class="sub">${known} of ${C.length} flags</span></button>
  </section>
  ${navHtml('home')}`;
  bindNav(); bindBack('home');
  app.querySelectorAll('[data-region]').forEach((b) => b.addEventListener('click', () => { S.flags.region = b.dataset.region; save(); sfx.tap(); SCREENS.flags(); }));
  app.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => {
    sfx.tap(); const g = b.dataset.game;
    if (g === 'map') go('mapdrop'); else if (g === 'mymap') go('mymap'); else go('flagplay', g);
  }));
};

/* ---------- flag rounds ---------- */
SCREENS.flagplay = function (gameId) {
  const G = FGAMES[gameId];
  const r = G.seeded ? rng(hash(today() + 'flags')) : Math.random;
  const used = new Set();
  const st = { i: 0, score: 0, points: 0, q: null, tries: 0, done: false, timeLeft: G.timed || 0, answered: 0 };
  let timer = null, peekTimer = null;
  const next = () => {
    if (peekTimer) { clearInterval(peekTimer); peekTimer = null; }
    if (!G.timed && st.i >= G.n) return finish();
    const type = G.types[st.i % G.types.length];
    st.q = makeFlagQ(type, r, used); st.tries = 0; st.done = false; st.wasMastered = mastered(st.q.target.code);
    if (type === 'fake') {
      const q = st.q;
      buildFakes(q.target, q.r).then((opts) => { if (screen !== 'flagplay' || st.q !== q) return; q.options = opts; render(); say('Which is the real flag of ' + q.target.name + '?'); });
      return;
    }
    render();
    const t = st.q.target;
    if (type === 'flagMatch') say('Find the flag of ' + t.name);
    else if (type === 'twins') say('Which one is ' + t.name + '?');
    if (type === 'peek') startPeek();
  };
  const finish = () => {
    if (timer) clearInterval(timer);
    if (peekTimer) clearInterval(peekTimer);
    logActivity('flags', G.timed ? st.answered : G.n);
    finishRound({
      subject: 'flags', id: 'flags-' + gameId, title: G.title, score: st.score, total: G.timed ? st.answered : G.n, points: st.points,
      timed: G.timed ? [10, 20] : null, daily: gameId === 'daily',
      line: G.timed ? `You got ${st.score} flags in 60 seconds!` : `You got ${st.score} out of ${G.n} right!`,
      after: () => {
        if (G.timed && st.score > S.flags.cnt.speedBest) S.flags.cnt.speedBest = st.score;
        if (!G.timed && st.score === G.n) S.flags.cnt.perfect++;
      },
      again: ['flagplay', gameId], back: gameId === 'daily' ? ['home'] : ['flags']
    });
  };
  cleanup = () => { if (timer) clearInterval(timer); if (peekTimer) clearInterval(peekTimer); };

  function header() {
    const pct = G.timed ? (st.timeLeft / G.timed) * 100 : (st.i / G.n) * 100;
    return quitBar(pct, `${G.timed ? `<span class="timer" id="timeLeft">${st.timeLeft}s</span>` : ''}<span class="chip">${ICON.star(18)}${st.score}</span>`);
  }
  const sayBtn = (name) => `<button type="button" class="say" data-say="${esc(name)}" aria-label="Hear ${esc(name)}">${ICON.speaker()}</button>`;
  function body() {
    const q = st.q, t = q.target;
    const count = `<span class="count">${st.i + 1} of ${G.n}</span>`;
    const nameAnswers = () => `<div class="answers">${q.options.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-k="${k}">${esc(o.name)}</button>${sayBtn(o.name)}</div>`).join('')}</div>`;
    if (q.type === 'nameOutline') {
      return `<h1 class="prompt">Which country is this?</h1>
      <div class="stage">${outlineSvg(t)}<img class="corner-flag flag" src="${flagSrc(t.code)}" alt="Flag of the mystery country">${count}</div>${nameAnswers()}`;
    }
    if (q.type === 'peek') {
      const tiles = Array.from({ length: 12 }, (_, k) => `<span class="peek-tile" data-tile="${k}"></span>`).join('');
      return `<h1 class="prompt">Which flag is hiding?</h1>
      <div class="stage" style="min-height:220px"><div class="peek"><img class="flag" src="${flagSrc(t.code)}" alt="Hidden flag">${'<div class="peek-cover">' + tiles + '</div>'}</div>${count}</div>${nameAnswers()}`;
    }
    if (q.type === 'typeIt') {
      return `<h1 class="prompt">Type the country</h1>
      <div class="stage" style="min-height:200px"><img class="bigflag flag" src="${flagSrc(t.code)}" alt="Mystery flag">${count}</div>
      <form class="typeform" id="typeForm" autocomplete="off"><label class="sr" for="typeIn">Country name</label>
        <input id="typeIn" type="text" inputmode="text" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="Type here…" enterkeyhint="go">
        <button type="submit" class="btn blue">Check</button></form>
      <div id="hint" class="hint"></div>`;
    }
    if (q.type === 'speed') {
      return `<div class="stage" style="min-height:200px"><img class="bigflag flag" src="${flagSrc(t.code)}" alt="Mystery flag"><span class="count">${st.score} right</span></div>
      <div class="answers">${q.options.map((o, k) => `<button type="button" class="ans" data-k="${k}">${esc(o.name)}</button>`).join('')}</div>`;
    }
    const nameBlock = (lead) => `<div class="card" style="display:flex;flex-direction:column;gap:6px;align-items:center">
        <div class="muted" style="font-size:16px">${lead}</div>
        <div class="bigname"><h2>${esc(t.name)}</h2>${sayBtn(t.name)}</div></div>`;
    if (q.type === 'flagMatch') {
      return `<div class="card row" style="gap:14px">
        ${t.outline ? `<svg class="outline" width="110" height="110" viewBox="-10 -10 220 220" role="img" aria-label="Outline of ${esc(t.name)}"><path d="${t.outline}"/></svg>` : ''}
        <div class="grow"><div class="muted">Which flag belongs to</div><div class="bigname" style="justify-content:flex-start"><h2>${esc(t.name)}?</h2>${sayBtn(t.name)}</div></div></div>
      <div class="flaggrid">${q.options.map((o, k) => `<button type="button" class="flagopt" data-k="${k}" aria-label="Flag ${k + 1}"><img src="${flagSrc(o.code)}" alt=""></button>`).join('')}</div>`;
    }
    if (q.type === 'fake') {
      return `${nameBlock('Which is the REAL flag of')}
      <div class="flaggrid ${q.options.length === 3 ? 'three' : ''}">${q.options.map((o, k) => `<button type="button" class="flagopt" data-k="${k}" aria-label="Flag ${k + 1}"><img src="${o.src}" alt="" style="${o.css || ''}"></button>`).join('')}</div>`;
    }
    if (q.type === 'twins') {
      return `${nameBlock('Which one is')}
      <div class="flaggrid two">${q.options.map((o, k) => `<button type="button" class="flagopt" data-k="${k}" aria-label="Flag ${k + 1}"><img src="${flagSrc(o.code)}" alt=""></button>`).join('')}</div>`;
    }
    return '';
  }
  function render() {
    app.innerHTML = header() + body() + '<div id="fb"></div>';
    app.querySelector('#quit').addEventListener('click', () => go(gameId === 'daily' ? 'home' : 'flags'));
    app.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => say(b.dataset.say)));
    app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k, b)));
    const f = app.querySelector('#typeForm');
    if (f) { f.addEventListener('submit', (e) => { e.preventDefault(); typed(); }); setTimeout(() => app.querySelector('#typeIn').focus(), 50); }
  }
  function startPeek() {
    const order = shuffle([...Array(12).keys()]); let k = 0;
    st.revealed = 0;
    const step = () => { if (k >= order.length) { clearInterval(peekTimer); peekTimer = null; return; } const el = app.querySelector(`[data-tile="${order[k++]}"]`); if (el) el.classList.add('gone'); st.revealed = k; };
    step();
    peekTimer = setInterval(step, 1100);
  }
  function revealAll() { if (peekTimer) { clearInterval(peekTimer); peekTimer = null; } app.querySelectorAll('.peek-tile').forEach((t) => t.classList.add('gone')); }
  function isRight(k) { const o = st.q.options[k]; return st.q.type === 'fake' ? !!o.real : o.code === st.q.target.code; }
  function markStat(right) {
    const t = st.q.target; S.flags.stats[t.code] = S.flags.stats[t.code] || { c: 0, w: 0 };
    if (right) S.flags.stats[t.code].c++; else S.flags.stats[t.code].w++;
  }
  function correct(btn, extra = '') {
    st.done = true;
    const t = st.q.target; const first = st.tries === 0;
    if (first) {
      st.score++; markStat(true);
      // Minutes only for flags he hasn't mastered yet (or the tricky games), so replaying easy ones earns nothing.
      const counts = !st.wasMastered || ['twins', 'fake', 'typeIt'].includes(st.q.type);
      if (counts) st.points += st.q.type === 'typeIt' ? 2 : 1;
      if (st.q.type === 'twins') S.flags.cnt.twins++;
      if (st.q.type === 'fake') S.flags.cnt.fakes++;
      if (st.q.type === 'typeIt') S.flags.cnt.typed++;
      if (st.q.type === 'peek' && st.revealed <= 4) { S.flags.cnt.peek++; extra += ' Eagle eyes!'; }
    }
    save(); sfx.right();
    if (st.q.type === 'peek') revealAll();
    const p = first ? praise() : 'You got it!';
    say(p + ' ' + (['nameOutline', 'typeIt', 'peek'].includes(st.q.type) ? "It's " + t.name + '!' : ''));
    if (btn) btn.classList.add('right', 'pop');
    app.querySelectorAll('[data-k]').forEach((b) => { if (b !== btn && !b.classList.contains('wrong')) b.style.opacity = '.45'; });
    const fact = t.capital ? `It's ${esc(t.name)}! The capital is ${esc(t.capital)}.` : `It's ${esc(t.name)}!`;
    app.querySelector('#fb').innerHTML = feedbackGood(p, fact + (first ? ' +10 XP' : '') + extra);
    bindNext(() => { st.i++; next(); });
  }
  function wrong(btn) {
    if (st.tries === 0) { markStat(false); save(); }
    st.tries++;
    sfx.wrong(); const msg = retry(); say(msg);
    if (btn) { btn.classList.add('wrong', 'wob'); btn.setAttribute('aria-disabled', 'true'); }
    const hint = st.q.type === 'nameOutline' ? 'Look at the shape and the flag!' : st.q.type === 'fake' ? 'Look closely at the colours and which way it faces!' : 'Look carefully!';
    app.querySelector('#fb').innerHTML = feedbackBad(msg.split(/[.!]/)[0] + '!', 'Have another go. ' + hint);
  }
  function answer(k, btn) {
    if (st.done || btn.classList.contains('wrong')) return;
    const t = st.q.target;
    if (G.timed) {
      st.answered++;
      if (isRight(k)) { st.score++; st.points++; markStat(true); sfx.right(); save(); st.i++; next(); return; }
      markStat(false); sfx.wrong(); btn.classList.add('wrong');
      const ri = st.q.options.findIndex((o) => o.code === t.code);
      app.querySelector(`[data-k="${ri}"]`).classList.add('right');
      st.done = true; save();
      setTimeout(() => { if (screen === 'flagplay' && st.timeLeft > 0) next(); }, 700);
      return;
    }
    if (isRight(k)) correct(btn); else wrong(btn);
  }
  function typed() {
    if (st.done) return;
    const input = app.querySelector('#typeIn'); const v = norm(input.value);
    if (!v) return;
    const t = st.q.target; const goal = norm(t.name);
    const ok = v === goal || (ALIASES[t.code] || []).includes(v) || (goal.length >= 5 && lev(v, goal) <= (goal.length >= 9 ? 2 : 1));
    if (ok) { input.disabled = true; input.value = t.name; input.classList.add('right'); app.querySelector('#hint').innerHTML = ''; correct(null); return; }
    st.tries++;
    if (st.tries === 1) { markStat(false); save(); }
    sfx.wrong(); input.classList.add('wob'); setTimeout(() => input.classList.remove('wob'), 700);
    const hintEl = app.querySelector('#hint');
    if (st.tries === 1) { say('Not quite. Here is a clue!'); hintEl.innerHTML = `Clue: it starts with <b>${esc(t.name.charAt(0))}</b> and has ${t.name.replace(/[^A-Za-z]/g, '').length} letters.`; }
    else if (st.tries === 2) { say('Have another go. Here is a bigger clue.'); hintEl.innerHTML = `Clue: <b class="mono">${esc(t.name.split('').map((ch, i) => (i < Math.ceil(t.name.length / 2) || ch === ' ' ? ch : '_')).join(' '))}</b>`; }
    else {
      st.done = true; input.disabled = true;
      say("It's " + t.name + '. You will get it next time!');
      app.querySelector('#fb').innerHTML = `<div class="feedback bad pop">${ICON.sad}<div class="grow"><div class="t">It's ${esc(t.name)}</div><div class="s muted">Remember it for next time!</div></div><button type="button" class="btn" id="nextBtn">Next</button></div>`;
      bindNext(() => { st.i++; next(); });
      return;
    }
    input.select();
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
};

/* ---------- map drop ---------- */
const MAP_REGIONS = {
  Europe: { box: [-11, 35, 32, 61], from: ['Europe'] },
  Africa: { box: [-18, -35, 52, 37], from: ['Africa'] },
  Asia: { box: [26, -9, 146, 54], from: ['Asia'] },
  'North America': { box: [-128, 6, -58, 56], from: ['Americas'] },
  'South America': { box: [-82, -55, -34, 13], from: ['Americas'] },
  Oceania: { box: [110, -47, 180, -5], from: ['Oceania'] }
};
SCREENS.mapdrop = function () {
  let names = Object.keys(MAP_REGIONS);
  if (S.flags.region !== 'all') names = names.filter((n) => MAP_REGIONS[n].from.includes(S.flags.region));
  const rname = pick(names); const R = MAP_REGIONS[rname];
  const W = 354, H = 300;
  const [x0, y0, x1, y1] = R.box;
  const boxGeo = { type: 'Polygon', coordinates: [[[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]]] };
  const proj = d3.geoMercator().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Feature', geometry: boxGeo }).clipExtent([[0, 0], [W, H]]);
  const path = d3.geoPath(proj);
  const featById = {}; worldFeatures.forEach((f) => { featById[f.id] = f; });
  const minPx = rname === 'Europe' ? 200 : 300;
  const cand = C.filter((c) => R.from.includes(c.region) && c.map && featById[c.id]).map((c) => {
    const p = proj([c.lon, c.lat]); return { c, p, a: path.area(featById[c.id]) };
  }).filter((o) => o.p && o.p[0] > 30 && o.p[0] < W - 30 && o.p[1] > 24 && o.p[1] < H - 24 && o.a > minPx);
  const nTargets = flagTier() === 3 ? 5 : 4;
  let chosen = [];
  for (const gap of [70, 62, 54]) {
    chosen = [];
    for (const o of shuffle(cand).sort((a, b) => fweight(b.c) * Math.random() - fweight(a.c) * Math.random())) {
      if (chosen.every((x) => Math.hypot(x.p[0] - o.p[0], x.p[1] - o.p[1]) > gap)) chosen.push(o);
      if (chosen.length === nTargets) break;
    }
    if (chosen.length >= 4) break;
  }
  const st = { sel: null, placed: new Set(), mistakes: 0, points: 0 };
  const targetIds = new Set(chosen.map((o) => o.c.id));
  const land = worldFeatures.filter((f) => !targetIds.has(f.id)).map((f) => path(f)).filter(Boolean).join('');
  const trayOrder = shuffle(chosen);

  function render(msg) {
    app.innerHTML = `<div class="topbar">
      <button type="button" class="iconbtn" id="quit" aria-label="Stop and go back">${ICON.close}</button>
      <div class="grow"><h1 class="title" style="font-size:24px">Map Drop: ${esc(rname)}</h1><div class="small muted">Drag a flag to where it lives, or tap the flag then tap the space.</div></div>
    </div>
    <div class="mapbox" id="mapbox">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of ${esc(rname)} with empty flag spaces"><path class="land" d="${land}"/>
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
    app.querySelector('#quit').addEventListener('click', () => go('flags'));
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
  cleanup = () => { if (ghost) ghost.remove(); };
  function drop(code, slotCode) {
    if (st.placed.has(slotCode)) return;
    const c = byCode[code];
    S.flags.stats[code] = S.flags.stats[code] || { c: 0, w: 0 };
    if (code === slotCode) {
      if (!mastered(code)) st.points++;
      st.placed.add(code); st.sel = null; S.flags.stats[code].c++; save();
      sfx.right();
      if (st.placed.size === chosen.length) {
        S.flags.cnt.maps++; save();
        say('Amazing! You placed every flag! Well done, ' + kidName() + '!');
        render(`<div class="feedback good pop">${ICON.star(42)}<div class="grow"><div class="t">You did it!</div><div class="s">All ${chosen.length} flags are home.</div></div></div>`);
        setTimeout(() => {
          if (screen !== 'mapdrop') return;
          logActivity('flags', chosen.length);
          const score = Math.max(0, chosen.length - st.mistakes);
          finishRound({ subject: 'flags', id: 'flags-map', title: 'Map Drop', score, total: chosen.length, points: st.points,
            line: `You put all ${chosen.length} flags in the right place${score === chosen.length ? ' first time!' : '!'}`, again: ['mapdrop'], back: ['flags'] });
        }, 2000);
      } else {
        const p = praise(); say(p + ' That is ' + c.name + '!');
        render(feedbackGood(p, `That's ${esc(c.name)}! ${chosen.length - st.placed.size} to go.`, false));
      }
    } else {
      st.mistakes++; S.flags.stats[code].w++; save();
      sfx.wrong(); say(retry());
      render(feedbackBad('Not there!', 'Have another go. You can do it!'));
      const s = app.querySelector(`[data-slot="${slotCode}"]`); if (s) s.classList.add('wob');
    }
  }
  say('Map drop! Put each flag where it lives.');
  render();
};

/* ---------- my world map ---------- */
const learnedIn = (region) => C.filter((c) => c.region === region && learned(c.code)).length;
const totalLearned = () => C.filter((c) => learned(c.code)).length;
SCREENS.mymap = function () {
  const W = 960, H = 500;
  const proj = d3.geoEqualEarth().fitSize([W, H], { type: 'Sphere' });
  const path = d3.geoPath(proj);
  const byId = {}; C.forEach((c) => { byId[c.id] = c; });
  const fills = worldFeatures.map((f) => {
    const c = byId[f.id]; let fill = '#D5DCE8';
    if (c) { const s = fstat(c.code); fill = learned(c.code) ? '#1E8A50' : s.c > 0 ? '#7FD3A0' : s.w > 0 ? '#FFC83D' : '#D5DCE8'; }
    return `<path d="${path(f)}" fill="${fill}"><title>${c ? esc(c.name) : ''}</title></path>`;
  }).join('');
  const total = totalLearned();
  const regs = ['Europe', 'Africa', 'Asia', 'Americas', 'Oceania'];
  app.innerHTML = `${topbar('My world map')}
  <div class="card"><div class="fred" style="font-size:22px;font-weight:600">${total} of ${C.length} flags learned</div><div class="small muted">A country turns green when you get its flag right twice.</div></div>
  <svg class="worldmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map showing ${total} learned countries">${fills}</svg>
  <div class="legend"><span><i style="background:#1E8A50"></i>Learned</span><span><i style="background:#7FD3A0"></i>Got it once</span><span><i style="background:#FFC83D"></i>Keep practising</span><span><i style="background:#D5DCE8"></i>Not yet</span></div>
  <section class="card" style="display:flex;flex-direction:column;gap:10px">
    ${regs.map((r) => { const all = C.filter((c) => c.region === r).length; const l = learnedIn(r); return `<div><div class="row between small" style="font-weight:800"><span>${r}</span><span class="muted">${l} / ${all}</span></div><div class="bar" style="margin-top:4px"><span style="width:${(l / all) * 100}%;background:#1E8A50"></span></div></div>`; }).join('')}
  </section>
  ${navHtml('home')}`;
  bindNav(); bindBack('flags');
};
