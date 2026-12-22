/* Cars section: name the make, then the model. Photos come from Wikimedia Commons and are stored in the app (cars/),
   with credits in data/car-credits.json. */
'use strict';

/* tier 1 = easy to spot, 3 = for experts. group is used to pick tricky wrong answers. */
const CAR_MAKES = {
  'Ferrari': [1, 'super', 'it'], 'Lamborghini': [1, 'super', 'it'], 'Porsche': [1, 'lux', 'de'], 'Mini': [1, 'small', 'gb'], 'Volkswagen': [1, 'every', 'de'],
  'Tesla': [1, 'us', 'us'], 'Land Rover': [1, 'off', 'gb'], 'Jeep': [1, 'off', 'us'], 'Fiat': [1, 'small', 'it'], 'Bugatti': [1, 'super', 'fr'],
  'Mercedes-Benz': [1, 'lux', 'de'], 'BMW': [1, 'lux', 'de'], 'Ford': [1, 'every', 'us'], 'McLaren': [1, 'super', 'gb'],
  'Audi': [2, 'lux', 'de'], 'Toyota': [2, 'every', 'jp'], 'Honda': [2, 'every', 'jp'], 'Nissan': [2, 'every', 'jp'], 'Aston Martin': [2, 'super', 'gb'],
  'Rolls-Royce': [2, 'lux', 'gb'], 'Bentley': [2, 'lux', 'gb'], 'Jaguar': [2, 'lux', 'gb'], 'Volvo': [2, 'every', 'se'], 'Škoda': [2, 'every', 'cz'],
  'Chevrolet': [2, 'us', 'us'], 'Dodge': [2, 'us', 'us'], 'Citroën': [2, 'small', 'fr'], 'Renault': [2, 'small', 'fr'], 'Peugeot': [2, 'small', 'fr'],
  'Koenigsegg': [3, 'super', 'se'], 'Pagani': [3, 'super', 'it'], 'Lotus': [3, 'super', 'gb'], 'DeLorean': [3, 'us', 'us'], 'Kia': [3, 'every', 'kr'],
  'Hyundai': [3, 'every', 'kr'], 'Mazda': [3, 'every', 'jp'], 'Subaru': [3, 'every', 'jp'], 'Alfa Romeo': [3, 'lux', 'it'], 'Maserati': [3, 'super', 'it'], 'FSO': [3, 'small', 'pl'],
  'Mitsubishi': [2, 'every', 'jp'], 'Vauxhall': [2, 'every', 'gb'], 'Saab': [3, 'every', 'se'], 'TVR': [3, 'super', 'gb'], 'Rover': [3, 'every', 'gb']
};
const CAR_COUNTRY = { it: ['Italy', 'z Włoch'], de: ['Germany', 'z Niemiec'], gb: ['Britain', 'z Wielkiej Brytanii'], us: ['the USA', 'z USA'], fr: ['France', 'z Francji'], jp: ['Japan', 'z Japonii'], se: ['Sweden', 'ze Szwecji'], cz: ['Czechia', 'z Czech'], kr: ['South Korea', 'z Korei Południowej'], pl: ['Poland', 'z Polski'] };
const CAR_ALIASES = { volkswagen: ['vw'], mercedesbenz: ['mercedes', 'merc', 'benz'], rollsroyce: ['rolls', 'rollsroyce'], landrover: ['landrover', 'rangerover'], astonmartin: ['aston'], chevrolet: ['chevy'], alfaromeo: ['alfa'], fso: ['polonez', 'syrena'], vauxhall: ['opel'] };
const CAR_LEVELS = [null,
  { en: 'Famous makes', pl: 'Słynne marki', tiers: 1, opts: 4, same: 0, mopts: 3 },
  { en: 'More makes', pl: 'Więcej marek', tiers: 2, opts: 4, same: 0.5, mopts: 3 },
  { en: 'Lookalikes', pl: 'Podobne auta', tiers: 3, opts: 4, same: 1, mopts: 4 },
  { en: 'Six choices', pl: 'Sześć odpowiedzi', tiers: 3, opts: 6, same: 1, mopts: 4 },
  { en: 'Type the make', pl: 'Wpisz markę', tiers: 3, opts: 0, same: 1, mopts: 4 }
];
const MAX_CARS = CAR_LEVELS.length - 1;
/* Switched on once the car photos are in the app. */
const CARS_ON = false;
const carLvName = (lv) => L(CAR_LEVELS[lv].en, CAR_LEVELS[lv].pl);
let CARS = null;
async function loadCars() {
  if (!CARS) {
    const cr = await fetch('data/car-credits.json').then((r) => r.json());
    CARS = Object.entries(cr).filter(([, c]) => CAR_MAKES[c.make]).map(([key, c]) => ({ key, make: c.make, model: c.model, tier: CAR_MAKES[c.make][0], group: CAR_MAKES[c.make][1], cc: CAR_MAKES[c.make][2], credit: c.artist ? `${c.artist}${c.license ? ', ' + c.license : ''}` : 'Wikimedia Commons', page: c.url || '' }));
  }
  return CARS;
}
const carSrc = (c) => 'cars/' + c.key + '.jpg';
const carStat = (k) => S.cars.stats[k] || { c: 0, w: 0 };
const carsSpotted = () => Object.values(S.cars.stats).filter((s) => s.c >= 1).length;
const carNorm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]/g, '');
function carFact(c) { const k = CAR_COUNTRY[c.cc]; return k ? L(`${c.make} comes from ${k[0]}.`, `${c.make} pochodzi ${k[1]}.`) : ''; }
function carPreload(src) { return new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(src); im.onerror = bad; im.src = src; }); }
const ICON_CAR = (c = '#C8323A', s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15v-3l2-5a2 2 0 0 1 2-1.3h10A2 2 0 0 1 19 7l2 5v3a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1z" fill="${c}"/><path d="M6.5 11.5l1.4-3.6h8.2l1.4 3.6z" fill="#fff" opacity=".85"/><circle cx="7" cy="16" r="1.6" fill="#1C2B4A"/><circle cx="17" cy="16" r="1.6" fill="#1C2B4A"/></svg>`;

/* ---------- section screen ---------- */
SCREENS.cars = function () {
  const lv = S.cars.level;
  app.innerHTML = `<div class="loading">${L('Opening the garage…', 'Otwieramy garaż…')}</div>`;
  loadCars().then((all) => {
    if (screen !== 'cars') return;
    app.innerHTML = `${topbar(L('Cars', 'Samochody'), 'home', `<span class="chip">${L('Level', 'Poziom')} ${lv}</span>`)}
    <section class="card"><div class="row between small" style="font-weight:800"><span>${L('Level', 'Poziom')} ${lv} ${L('of', 'z')} ${MAX_CARS}: ${carLvName(lv)}</span><span class="muted">${carsSpotted()} / ${all.length}</span></div>
      <div class="bar" style="margin-top:8px"><span style="width:${(lv / MAX_CARS) * 100}%;background:#C8323A"></span></div>
      <div class="small muted" style="margin-top:6px">${L('Get 9 or 10 makes right in Make and Model to go up a level.', 'Zgadnij 9 lub 10 marek w grze Marka i model, żeby wejść poziom wyżej.')}</div></section>
    <section class="games" aria-label="${L('Car games', 'Gry z samochodami')}">
      <button type="button" class="tile" data-game="play" style="border-color:#C8323A"><span class="art" style="background:#FFE9EA">${ICON_CAR('#C8323A', 54)}</span><span class="name">${L('Make and Model', 'Marka i model')}</span><span class="sub">${L('Name the make, then the model', 'Nazwij markę, potem model')} · ${bestStars('cars-play')}</span></button>
      <button type="button" class="tile" data-game="close"><span class="art" style="background:#FFF0E0">${ICON.zoom('#E05A00', 40)}${ICON_CAR('#E05A00', 30)}</span><span class="name">${L('Close-ups', 'Zbliżenia')}</span><span class="sub">${L('Just a headlight or a wheel', 'Tylko reflektor albo koło')} · ${bestStars('cars-close')}</span></button>
      <button type="button" class="tile" data-game="garage"><span class="art" style="background:#E6F0FF">${ICON.star(34)}${ICON_CAR('#2F6BFF', 44)}</span><span class="name">${L('Dream Garage', 'Wymarzony garaż')}</span><span class="sub">${carsSpotted()} ${L('of', 'z')} ${all.length} ${L('cars', 'aut')}</span></button>
    </section>
    ${navHtml('home')}`;
    bindNav(); bindBack('home');
    app.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); const g = b.dataset.game; go(g === 'garage' ? 'garage' : 'carplay', g); }));
  }).catch(() => { app.innerHTML = `${topbar(L('Cars', 'Samochody'), 'home')}<div class="card">${L('The cars could not load. Please try again.', 'Nie udało się wczytać aut. Spróbuj ponownie.')}</div>`; bindBack('home'); });
};

/* ---------- games ---------- */
SCREENS.carplay = function (game) {
  app.innerHTML = `<div class="loading">${L('Starting the engine…', 'Odpalamy silnik…')}</div>`;
  loadCars().then((all) => { if (screen === 'carplay') carGame(game, all); });
};
function carGame(game, all) {
  const daily = game === 'daily', close = game === 'close';
  const r = daily ? rng(hash(today() + 'cars')) : Math.random;
  const lv = daily ? Math.min(S.cars.level, 3) : close ? Math.min(S.cars.level, 3) : S.cars.level;
  const LV = CAR_LEVELS[lv];
  const pool = all.filter((c) => c.tier <= LV.tiers);
  const makes = [...new Set(all.map((c) => c.make))];
  const N = 10;
  const order = []; const used = new Set(); const usedMake = {};
  while (order.length < N + 4 && used.size < pool.length) {
    const left = pool.filter((c) => !used.has(c.key) && (usedMake[c.make] || 0) < 2);
    if (!left.length) break;
    const c = pickWeighted(left, (x) => { const s = carStat(x.key); return s.c >= 2 && s.c > s.w ? 0.3 : 1 + s.w; }, r);
    used.add(c.key); usedMake[c.make] = (usedMake[c.make] || 0) + 1; order.push(c);
  }
  const ZS = [3.4, 2.3, 1.6, 1];
  const st = { i: 0, qn: 0, score: 0, models: 0, points: 0, tries: 0, phase: 'make', done: false, k: 0 };
  let alive = true; cleanup = () => { alive = false; };

  function makeOpts(c) {
    const n = close ? 4 : LV.opts;
    const same = makes.filter((m) => m !== c.make && CAR_MAKES[m][1] === c.group && CAR_MAKES[m][0] <= LV.tiers + 1);
    const other = makes.filter((m) => m !== c.make && CAR_MAKES[m][0] <= Math.max(LV.tiers, 2) && !same.includes(m));
    const out = [];
    shuffle(same, r).forEach((m) => { if (out.length < n - 1 && r() < (LV.same || 0.3)) out.push(m); });
    shuffle(other, r).concat(shuffle(same, r)).forEach((m) => { if (out.length < n - 1 && !out.includes(m)) out.push(m); });
    return shuffle([c.make].concat(out), r);
  }
  function modelOpts(c) {
    const sib = all.filter((x) => x.make === c.make && x.model !== c.model).map((x) => x.model);
    return shuffle([c.model].concat(shuffle(sib, r).slice(0, LV.mopts - 1)), r);
  }
  async function next() {
    if (st.qn >= N || st.i >= order.length) return finish();
    const c = order[st.i];
    try { await carPreload(carSrc(c)); } catch (e) { st.i++; return next(); }
    if (!alive) return;
    st.c = c; st.tries = 0; st.phase = 'make'; st.done = false; st.k = 0; st.wrongs = [];
    st.opts = LV.opts || close ? makeOpts(c) : null;
    st.fx = 35 + r() * 30; st.fy = 40 + r() * 20;
    render();
    say(close ? L('Which make is this car? Look closely!', 'Jakiej marki jest to auto? Przyjrzyj się!') : L('Which make is this car?', 'Jakiej marki jest to auto?'));
  }
  function photo() {
    const c = st.c; const z = close ? ZS[st.k] : 1;
    return `<div class="carbox ${close ? 'zoombox' : ''}"><img src="${esc(carSrc(c))}" alt="${L('A mystery car', 'Tajemnicze auto')}" style="${close ? `transform-origin:${st.fx}% ${st.fy}%;transform:scale(${z})` : ''}">
      <span class="count">${st.qn + 1} ${L('of', 'z')} ${N}</span>
      ${close ? `<span class="zoom-level">${st.k === ZS.length - 1 ? L('Whole car', 'Całe auto') : L('Zoom ', 'Przybliżenie ') + (ZS.length - st.k) + L(' of ', ' z ') + ZS.length}</span>` : ''}</div>`;
  }
  function answers() {
    if (st.phase === 'model') return `<div class="answers">${st.mopts.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-m="${k}">${esc(st.c.make)} ${esc(o)}</button></div>`).join('')}</div>`;
    if (!st.opts) return `<form class="typeform" id="typeForm" autocomplete="off"><label class="sr" for="typeIn">${L('Car make', 'Marka auta')}</label>
      <input id="typeIn" type="text" autocapitalize="words" autocorrect="off" spellcheck="false" placeholder="${L('Type the make…', 'Wpisz markę…')}" enterkeyhint="go" ${st.done ? 'disabled' : ''}>
      <button type="submit" class="btn blue" ${st.done ? 'disabled' : ''}>${L('Check', 'Sprawdź')}</button></form>`;
    return `<div class="answers ${st.opts.length > 4 ? 'six' : ''}">${st.opts.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-k="${k}">${esc(o)}</button></div>`).join('')}</div>`;
  }
  function render(fb = '') {
    const c = st.c;
    app.innerHTML = `${quitBar((st.qn / N) * 100, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">${st.phase === 'model' ? L(`Bonus! Which ${c.make} is it?`, `Bonus! Który to ${c.make}?`) : L('Which make is it?', 'Jaka to marka?')}</h1>
    ${photo()}
    ${close && st.phase === 'make' ? `<button type="button" class="btn white wide" id="zoomOut" ${st.k >= ZS.length - 1 || st.done ? 'disabled' : ''} style="border:3px solid var(--line)">${ICON.magnifier('#2F6BFF', 22)} ${L('Zoom out a bit', 'Oddal trochę')}</button>` : ''}
    ${answers()}
    <div id="fb">${fb}</div>
    ${c.page ? `<a class="credit" href="${esc(c.page)}" target="_blank" rel="noopener">${L('Photo', 'Zdjęcie')}: ${esc(c.credit)}</a>` : ''}`;
    app.querySelector('#quit').addEventListener('click', () => go(daily ? 'home' : 'cars'));
    (st.wrongs || []).forEach((w) => { const b = app.querySelector(`[data-${st.phase === 'model' ? 'm' : 'k'}="${w}"]`); if (b) b.classList.add('wrong'); });
    const zb = app.querySelector('#zoomOut'); if (zb) zb.addEventListener('click', () => { if (st.k < ZS.length - 1) { st.k++; sfx.tap(); render(app.querySelector('#fb').innerHTML); } });
    app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => pickMake(st.opts[+b.dataset.k], +b.dataset.k)));
    app.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => pickModel(+b.dataset.m)));
    const f = app.querySelector('#typeForm');
    if (f) { f.addEventListener('submit', (e) => { e.preventDefault(); pickMake(app.querySelector('#typeIn').value, -1); }); if (!st.done) setTimeout(() => { const i = app.querySelector('#typeIn'); if (i) i.focus(); }, 50); }
  }
  function typedOk(v, make) {
    const g = carNorm(v), t = carNorm(make);
    if (!g) return false;
    return g === t || (CAR_ALIASES[t] || []).includes(g) || (t.length >= 5 && lev(g, t) <= 1);
  }
  function pickMake(v, k) {
    if (st.done || st.phase !== 'make') return;
    const c = st.c; S.cars.stats[c.key] = S.cars.stats[c.key] || { c: 0, w: 0 };
    const ok = k >= 0 ? v === c.make : typedOk(v, c.make);
    if (!String(v || '').trim()) return;
    if (ok) {
      const first = st.tries === 0;
      if (first) { st.score++; st.points += close ? (st.k === 0 ? 3 : st.k === 1 ? 2 : 1) : (lv >= 4 ? 2 : 1); S.cars.stats[c.key].c++; if (k < 0) S.cars.typed++; if (close && st.k === 0) S.cars.close++; }
      save(); sfx.right();
      const p = first ? praise() : L('You got it!', 'Udało się!');
      st.k = ZS.length - 1;
      const mo = modelOpts(c);
      if (mo.length > 1 && !close) {
        st.phase = 'model'; st.mopts = mo; st.tries = 0; st.wrongs = [];
        say(`${p} ${L(`It's a ${c.make}! Now, which model?`, `To ${c.make}! A jaki to model?`)}`);
        render(feedbackGood(p, `${L(`It's a ${esc(c.make)}!`, `To ${esc(c.make)}!`)} ${esc(carFact(c))}`, false));
      } else {
        st.done = true;
        say(`${p} ${L(`It's a ${c.make} ${c.model}!`, `To ${c.make} ${c.model}!`)}`);
        render(feedbackGood(p, `<b>${esc(c.make)} ${esc(c.model)}</b>. ${esc(carFact(c))}${first ? ' +10 XP' : ''}`));
        bindNext(() => { st.i++; st.qn++; next(); });
      }
    } else {
      if (st.tries === 0) { S.cars.stats[c.key].w++; save(); }
      st.tries++; sfx.wrong();
      if (k >= 0) st.wrongs.push(k);
      if (close && st.k < ZS.length - 1) st.k++;
      if (k < 0 && st.tries >= 2) {
        // Typing: after two goes, show four choices instead.
        st.opts = makeOpts(c).slice(0, 4); if (!st.opts.includes(c.make)) st.opts[0] = c.make; st.opts = shuffle(st.opts);
      }
      const m = retry(); say(m);
      render(feedbackBad(m.split(/[.!]/)[0] + '!', close ? L('Here is a bigger look. Have another go!', 'Tu jest większy widok. Spróbuj jeszcze raz!') : k < 0 && st.tries >= 2 ? L('Pick from these.', 'Wybierz z tych.') : L('Have another go!', 'Spróbuj jeszcze raz!')));
      const b = k >= 0 && app.querySelector(`[data-k="${k}"]`); if (b) b.classList.add('wob');
    }
  }
  function pickModel(k) {
    if (st.done) return;
    const c = st.c;
    if (st.mopts[k] === c.model) {
      st.done = true; const first = st.tries === 0;
      if (first) { st.models++; st.points++; S.cars.models[c.key] = true; }
      save(); sfx.coin();
      const p = first ? L('Brilliant! Bonus points!', 'Genialnie! Punkty bonusowe!') : L('You got it!', 'Udało się!');
      say(`${p} ${c.make} ${c.model}!`);
      render(feedbackGood(p, `<b>${esc(c.make)} ${esc(c.model)}</b>${first ? ' · +1' : ''}`));
      bindNext(() => { st.i++; st.qn++; next(); });
    } else {
      st.tries++; sfx.wrong(); st.wrongs.push(k);
      if (st.tries >= 2) {
        st.done = true; say(L(`It's the ${c.model}. You'll get it next time!`, `To ${c.model}. Następnym razem się uda!`));
        render(`<div class="feedback bad pop">${ICON.sad}<div class="grow"><div class="t">${esc(c.make)} ${esc(c.model)}</div><div class="s muted">${L('Models are tricky. Keep going!', 'Modele są trudne. Graj dalej!')}</div></div><button type="button" class="btn" id="nextBtn">${L('Next', 'Dalej')}</button></div>`);
        bindNext(() => { st.i++; st.qn++; next(); });
      } else { const m = retry(); say(m); render(feedbackBad(m.split(/[.!]/)[0] + '!', L('One more go at the model!', 'Jeszcze jedna próba z modelem!'))); }
    }
  }
  function finish() {
    const n = Math.max(1, st.qn);
    logActivity('cars', n);
    const up = !daily && !close && st.score >= 9 && S.cars.level < MAX_CARS;
    finishRound({ subject: 'cars', id: daily ? 'cars-daily' : close ? 'cars-close' : 'cars-play', title: close ? L('Close-ups', 'Zbliżenia') : L('Make and Model', 'Marka i model'), score: st.score, total: n, points: st.points, daily,
      line: close ? L(`You named ${st.score} out of ${n} cars!`, `Rozpoznane auta: ${st.score} z ${n}!`) : L(`${st.score} makes and ${st.models} models right!`, `Dobre marki: ${st.score}, dobre modele: ${st.models}!`),
      levelMsg: up ? [L('Cars level up!', 'Nowy poziom aut!'), `${L('Level', 'Poziom')} ${S.cars.level + 1}: ${carLvName(S.cars.level + 1)}`] : null,
      after: () => { if (up) S.cars.level++; else if (!daily && !close && st.score <= 5 && S.cars.level > 1) S.cars.level--; },
      again: ['carplay', game], back: daily ? ['home'] : ['cars'] });
  }
  if (!order.length) { go('cars'); return; }
  next();
}

/* ---------- Dream Garage ---------- */
SCREENS.garage = function () {
  loadCars().then((all) => {
    if (screen !== 'garage') return;
    const got = all.filter((c) => carStat(c.key).c >= 1);
    const byMake = {}; all.forEach((c) => { (byMake[c.make] = byMake[c.make] || []).push(c); });
    const mk = Object.keys(byMake).sort((a, b) => CAR_MAKES[a][0] - CAR_MAKES[b][0] || a.localeCompare(b));
    app.innerHTML = `${topbar(L('Dream Garage', 'Wymarzony garaż'), 'cars', `<span class="chip">${got.length} / ${all.length}</span>`)}
    <section class="card small muted">${L('Every car you name gets parked here. Get the model right too for a gold star!', 'Każde rozpoznane auto parkuje tutaj. Zgadnij też model, a dostaniesz złotą gwiazdkę!')}</section>
    ${mk.map((m) => `<section class="card"><div class="fred" style="font-size:18px;font-weight:600;margin-bottom:8px">${esc(m)} <img class="flag" src="${flagSrc(CAR_MAKES[m][2])}" alt="" style="width:24px;height:18px;vertical-align:-2px"></div>
      <div class="garage">${byMake[m].map((c) => { const has = carStat(c.key).c >= 1; return `<div class="gcar ${has ? '' : 'locked'}">${has ? `<img src="${esc(carSrc(c))}" alt="" loading="lazy">` : `<span class="gl">${ICON.lock}</span>`}<span>${has ? esc(c.model) : '?'}${S.cars.models[c.key] ? ' ' + ICON.star(14) : ''}</span></div>`; }).join('')}</div></section>`).join('')}`;
    bindBack('cars');
  });
};
