/* Stars section: name the constellation, join the dots, star hopping and tonight's sky.
   Star positions come from d3-celestial (BSD licence, data/sky.json). Sky is drawn for 52°N, which suits the UK and Poland. */
'use strict';

let SKY = null;
async function loadSky() {
  if (!SKY) { SKY = await fetch('data/sky.json').then((r) => r.json()); SKY.byId = {}; SKY.cons.forEach((c) => { SKY.byId[c.id] = c; }); }
  return SKY;
}
const cnameSky = (c) => L(c.en, c.pl);
const skyStat = (id) => S.sky.stats[id] || { c: 0, w: 0 };
const skyKnown = () => Object.values(S.sky.stats).filter((s) => s.c >= 1).length;

const SKY_FACTS = {
  Ori: ['Orion the hunter. Look for the three stars in a row: his belt!', 'Orion, wielki myśliwy. Szukaj trzech gwiazd w rzędzie: to jego pas!'],
  UMa: ['The Great Bear. Seven of its stars make the Plough, or Big Dipper.', 'Wielka Niedźwiedzica. Siedem jej gwiazd tworzy Wielki Wóz.'],
  Cas: ['Cassiopeia, the queen. Her stars make a big W in the sky.', 'Kasjopeja, królowa. Jej gwiazdy tworzą na niebie wielką literę W.'],
  Tau: ['Taurus the bull. Its red eye is the star Aldebaran.', 'Byk. Jego czerwone oko to gwiazda Aldebaran.'],
  Leo: ['Leo the lion. His head looks like a backwards question mark.', 'Lew. Jego głowa wygląda jak odwrócony znak zapytania.'],
  Cyg: ['Cygnus the swan, flying along the Milky Way. Also called the Northern Cross.', 'Łabędź, który leci wzdłuż Drogi Mlecznej. Nazywa się go też Krzyżem Północy.'],
  Sco: ['Scorpius the scorpion, with a curly tail and a red heart called Antares.', 'Skorpion, z zakręconym ogonem i czerwonym sercem, gwiazdą Antares.'],
  UMi: ['The Little Bear. The tip of its tail is Polaris, the North Star.', 'Mała Niedźwiedzica. Koniec jej ogona to Gwiazda Polarna.'],
  Gem: ['Gemini, the twins Castor and Pollux, standing side by side.', 'Bliźnięta, czyli bracia Kastor i Polluks, stoją obok siebie.'],
  CMa: ['The Great Dog. It has Sirius, the brightest star in the night sky!', 'Wielki Pies. Ma Syriusza, najjaśniejszą gwiazdę nocnego nieba!'],
  Aur: ['Auriga the charioteer, with the bright yellow star Capella.', 'Woźnica, z jasną żółtą gwiazdą Kapellą.'],
  Per: ['Perseus the hero. Shooting stars called the Perseids come from here every August.', 'Perseusz, bohater. Co roku w sierpniu stąd lecą spadające gwiazdy, Perseidy.'],
  Lyr: ['Lyra the harp. Its star Vega is one of the brightest in summer.', 'Lutnia. Jej gwiazda Wega to jedna z najjaśniejszych latem.'],
  Aql: ['Aquila the eagle, with the bright star Altair.', 'Orzeł, z jasną gwiazdą Altair.'],
  Peg: ['Pegasus the flying horse. Look for its Great Square.', 'Pegaz, latający koń. Szukaj jego Wielkiego Kwadratu.'],
  Dra: ['Draco the dragon, curling around the Little Bear.', 'Smok, który wije się wokół Małej Niedźwiedzicy.'],
  Sgr: ['Sagittarius the archer. Its stars look like a teapot!', 'Strzelec. Jego gwiazdy wyglądają jak czajniczek!'],
  Cep: ['Cepheus the king. His stars look like a house drawn by a child.', 'Cefeusz, król. Jego gwiazdy wyglądają jak domek narysowany przez dziecko.'],
  And: ['Andromeda, the princess. Next to her is the Andromeda Galaxy, our neighbour.', 'Andromeda, królewna. Obok niej jest Galaktyka Andromedy, nasza sąsiadka.'],
  Boo: ['Boötes the herdsman, with orange Arcturus. It looks like an ice cream cone.', 'Wolarz, z pomarańczowym Arkturem. Wygląda jak rożek lodów.'],
  Her: ['Hercules, the strong hero. Look for the Keystone in the middle.', 'Herkules, silny bohater. Szukaj kamienia zwornikowego w środku.'],
  CrB: ['The Northern Crown, a little half circle of stars.', 'Korona Północna, mały półokrąg gwiazd.'],
  Cnc: ['Cancer the crab. Its stars are faint, so look on a dark night.', 'Rak. Jego gwiazdy są słabe, więc szukaj go w ciemną noc.'],
  CMi: ['The Little Dog. Just two stars, but one is bright Procyon.', 'Mały Pies. Tylko dwie gwiazdy, ale jedna to jasny Procjon.'],
  Lep: ['Lepus the hare, hiding under Orion\'s feet.', 'Zając, który chowa się pod stopami Oriona.'],
  Vir: ['Virgo, the biggest zodiac constellation, with the star Spica.', 'Panna, największy gwiazdozbiór zodiaku, z gwiazdą Spiką.']
};
const skyFact = (id) => (SKY_FACTS[id] ? L(SKY_FACTS[id][0], SKY_FACTS[id][1]) : '');

const SKY_LEVELS = [null,
  { en: 'With lines, bright ones', pl: 'Z liniami, najjaśniejsze', tiers: 1, lines: true, bg: 0 },
  { en: 'With lines, more of them', pl: 'Z liniami, więcej', tiers: 2, lines: true, bg: 0 },
  { en: 'Stars only', pl: 'Same gwiazdy', tiers: 2, lines: false, bg: 0 },
  { en: 'Stars only, all of them', pl: 'Same gwiazdy, wszystkie', tiers: 3, lines: false, bg: 3.8 },
  { en: 'Hidden in the full sky', pl: 'Ukryte na pełnym niebie', tiers: 3, lines: false, bg: 4.6, hide: true }
];
const MAX_SKY = SKY_LEVELS.length - 1;
const skyLvName = (lv) => L(SKY_LEVELS[lv].en, SKY_LEVELS[lv].pl);

/* ---------- drawing ---------- */
const SVGW = 360, SVGH = 300;
const starR = (mag) => Math.max(1.1, 5.2 - mag * 0.95);
function skyProj(points, pad = 34, w = SVGW, h = SVGH) {
  const cx = points.reduce((a, p) => a + Math.cos(p[0] * Math.PI / 180), 0), cy = points.reduce((a, p) => a + Math.sin(p[0] * Math.PI / 180), 0);
  const lon = Math.atan2(cy, cx) * 180 / Math.PI, lat = points.reduce((a, p) => a + p[1], 0) / points.length;
  return d3.geoStereographic().reflectX(true).rotate([-lon, -lat]).fitExtent([[pad, pad], [w - pad, h - pad]], { type: 'MultiPoint', coordinates: points.map((p) => [p[0], p[1]]) });
}
function bgStarsSvg(proj, maxMag, w = SVGW, h = SVGH, skip = null) {
  if (!maxMag) return '';
  const [lon0, lat0] = proj.invert([w / 2, h / 2]);
  return SKY.bg.filter((s) => s[2] <= maxMag && d3.geoDistance([s[0], s[1]], [lon0, lat0]) < 1.4).map((s) => {
    const p = proj([s[0], s[1]]); if (!p || p[0] < -5 || p[1] < -5 || p[0] > w + 5 || p[1] > h + 5) return '';
    if (skip && skip.some((q) => Math.abs(q[0] - p[0]) < 1.5 && Math.abs(q[1] - p[1]) < 1.5)) return '';
    return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${starR(s[2]).toFixed(1)}" class="bgstar"/>`;
  }).join('');
}
function linesSvg(c, proj, cls = 'cline') {
  return c.lines.map((poly) => { const pts = poly.map((i) => proj([c.stars[i][0], c.stars[i][1]])); return `<path class="${cls}" pathLength="1" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L')}"/>`; }).join('');
}
function consStarsSvg(c, proj, cls = 'cstar') {
  return c.stars.map((s, i) => { const p = proj([s[0], s[1]]); return `<circle data-star="${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(starR(s[2]) + 0.6).toFixed(1)}" class="${cls}"/>`; }).join('');
}
function svgPoint(svg, e) {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}
const ICON_STAR = (c = '#FFC83D', s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4-6.2-4.6-6.2 4.6 2.4-7.4L2 9.4h7.6z" fill="${c}"/></svg>`;

/* ---------- section screen ---------- */
SCREENS.stars = function () {
  const lv = S.sky.level;
  app.innerHTML = `${topbar(L('Stars', 'Gwiazdy'), 'home', `<span class="chip">${L('Level', 'Poziom')} ${lv}</span>`)}
  <section class="card"><div class="row between small" style="font-weight:800"><span>${L('Level', 'Poziom')} ${lv} ${L('of', 'z')} ${MAX_SKY}: ${skyLvName(lv)}</span><span class="muted">${skyKnown()} / 26</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${(lv / MAX_SKY) * 100}%;background:#3B3F9E"></span></div>
    <div class="small muted" style="margin-top:6px">${L('Get 9 or 10 right in Name the Stars to go up a level.', 'Zdobądź 9 lub 10 punktów w grze Nazwij gwiazdozbiór, żeby wejść poziom wyżej.')}</div></section>
  <section class="games" aria-label="${L('Star games', 'Gry z gwiazdami')}">
    <button type="button" class="tile" data-game="name" style="border-color:#3B3F9E"><span class="art night">${ICON_STAR('#FFE7A3', 30)}<span class="fred" style="font-size:20px;font-weight:700;color:#fff">?</span></span><span class="name">${L('Name the Stars', 'Nazwij gwiazdozbiór')}</span><span class="sub">${L('Gets harder as you get better', 'Robi się trudniej, gdy idzie ci lepiej')} · ${bestStars('stars-name')}</span></button>
    <button type="button" class="tile" data-game="join"><span class="art night"><svg width="70" height="44" viewBox="0 0 70 44" aria-hidden="true"><polyline points="6,36 22,10 40,24 62,8" fill="none" stroke="#9FB4FF" stroke-width="2"/><g fill="#fff"><circle cx="6" cy="36" r="3"/><circle cx="22" cy="10" r="3"/><circle cx="40" cy="24" r="3"/><circle cx="62" cy="8" r="3"/></g></svg></span><span class="name">${L('Join the Dots', 'Połącz kropki')}</span><span class="sub">${L('Draw the star pictures', 'Narysuj gwiezdne obrazki')} · ${bestStars('stars-join')}</span></button>
    <button type="button" class="tile" data-game="hop"><span class="art night"><svg width="70" height="44" viewBox="0 0 70 44" aria-hidden="true"><path d="M8 34 L52 12" stroke="#FFC83D" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M52 12l-9 0 5 6z" fill="#FFC83D"/><circle cx="8" cy="34" r="3" fill="#fff"/><circle cx="60" cy="8" r="4.5" fill="#FFE7A3"/></svg></span><span class="name">${L('Star Hop', 'Gwiezdne skoki')}</span><span class="sub">${L('Use one star to find another', 'Jedna gwiazda prowadzi do drugiej')} · ${bestStars('stars-hop')}</span></button>
    <button type="button" class="tile" data-game="tonight"><span class="art night">${ICON_STAR('#FFC83D', 26)}${ICON_STAR('#fff', 16)}${ICON_STAR('#9FB4FF', 20)}</span><span class="name">${L("Tonight's Sky", 'Niebo dziś wieczorem')}</span><span class="sub">${L("What's up at 8 pm", 'Co widać o 20:00')}</span></button>
  </section>
  ${navHtml('home')}`;
  bindNav(); bindBack('home');
  app.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); const g = b.dataset.game; go(g === 'tonight' ? 'tonight' : 'starplay', g); }));
};

/* ---------- games ---------- */
SCREENS.starplay = function (game) {
  app.innerHTML = `<div class="loading">${L('Looking at the stars…', 'Patrzymy w gwiazdy…')}</div>`;
  loadSky().then(() => { if (screen === 'starplay') (game === 'join' ? joinGame : game === 'hop' ? hopGame : nameGame)(game); })
    .catch(() => { app.innerHTML = `${topbar(L('Stars', 'Gwiazdy'), 'stars')}<div class="card">${L('The stars could not load. Please try again.', 'Nie udało się wczytać gwiazd. Spróbuj ponownie.')}</div>`; bindBack('stars'); });
};

function nameGame(game) {
  const daily = game === 'daily';
  const r = daily ? rng(hash(today() + 'stars')) : Math.random;
  const lv = daily ? Math.min(S.sky.level, 3) : S.sky.level; const LV = SKY_LEVELS[lv];
  const pool = SKY.cons.filter((c) => c.tier <= LV.tiers);
  const N = 10;
  const order = []; const used = new Set();
  while (order.length < N) {
    const left = pool.filter((c) => !used.has(c.id)); if (!left.length) used.clear();
    const c = pickWeighted(left.length ? left : pool, (x) => { const s = skyStat(x.id); return s.c >= 2 && s.c > s.w ? 0.4 : 1 + s.w; }, r);
    used.add(c.id); order.push(c);
  }
  const st = { i: 0, score: 0, points: 0, tries: 0, done: false, showLines: LV.lines };
  function next() {
    if (st.i >= N) return finish();
    const c = order[st.i];
    const same = pool.filter((x) => x.id !== c.id);
    st.opts = shuffle([c].concat(shuffle(same, r).slice(0, 3)), r);
    st.tries = 0; st.done = false; st.showLines = LV.lines; st.wrongs = [];
    render(); say(L('Which constellation is this?', 'Jaki to gwiazdozbiór?'));
  }
  function stage() {
    const c = order[st.i];
    const pts = c.stars.map((s) => [s[0], s[1]]);
    const proj = skyProj(pts, LV.hide ? 70 : 34);
    const mine = c.stars.map((s) => proj([s[0], s[1]]));
    const cls = LV.hide && !st.done && !st.showLines ? 'bgstar' : 'cstar';
    return `<svg class="sky" viewBox="0 0 ${SVGW} ${SVGH}" role="img" aria-label="${L('Stars in the night sky', 'Gwiazdy na nocnym niebie')}">
      ${bgStarsSvg(proj, LV.bg, SVGW, SVGH, mine)}
      <g class="${st.showLines || st.done ? 'draw' : 'hidden-lines'}">${linesSvg(c, proj)}</g>
      ${consStarsSvg(c, proj, cls)}
      ${st.done ? `<text x="${SVGW / 2}" y="${SVGH - 12}" class="skylabel">${esc(cnameSky(c))}</text>` : ''}</svg>`;
  }
  function render(fb = '') {
    app.innerHTML = `${quitBar((st.i / N) * 100, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">${L('Which constellation is this?', 'Jaki to gwiazdozbiór?')}</h1>
    <div class="skybox"><span class="count">${st.i + 1} ${L('of', 'z')} ${N}</span>${stage()}</div>
    <div class="answers">${st.opts.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-k="${k}">${esc(cnameSky(o))}</button><button type="button" class="say" data-say="${esc(cnameSky(o))}" aria-label="${L('Hear', 'Posłuchaj:')} ${esc(cnameSky(o))}">${ICON.speaker()}</button></div>`).join('')}</div>
    <div id="fb">${fb}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go(daily ? 'home' : 'stars'));
    app.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => say(b.dataset.say)));
    app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k, b)));
  }
  function answer(k, btn) {
    if (st.done || btn.classList.contains('wrong')) return;
    const c = order[st.i]; S.sky.stats[c.id] = S.sky.stats[c.id] || { c: 0, w: 0 };
    if (st.opts[k].id === c.id) {
      st.done = true; const first = st.tries === 0;
      if (first) { st.score++; st.points += LV.lines ? 1 : 2; S.sky.stats[c.id].c++; }
      save(); sfx.right();
      const p = first ? praise() : L('You got it!', 'Udało się!');
      say(`${p} ${L(`It's ${c.en}.`, `To ${c.pl}.`)} ${skyFact(c.id)}`);
      render(feedbackGood(p, `<b>${esc(cnameSky(c))}</b>. ${esc(skyFact(c.id))}${first ? ' +10 XP' : ''}`));
      const b2 = app.querySelectorAll('[data-k]')[k]; b2.classList.add('right', 'pop');
      bindNext(() => { st.i++; next(); });
    } else {
      if (st.tries === 0) { S.sky.stats[c.id].w++; save(); }
      st.tries++; sfx.wrong();
      const m = retry(); say(m);
      const hinted = !st.showLines; st.showLines = true;
      const wrongK = k; render(feedbackBad(m.split(/[.!]/)[0] + '!', hinted ? L('Here are the lines to help you. Have another go!', 'Oto linie, które ci pomogą. Spróbuj jeszcze raz!') : L('Have another go!', 'Spróbuj jeszcze raz!')));
      const wb = app.querySelectorAll('[data-k]')[wrongK]; wb.classList.add('wrong', 'wob');
      st.wrongs = (st.wrongs || []).concat(wrongK);
      st.wrongs.forEach((w) => app.querySelectorAll('[data-k]')[w].classList.add('wrong'));
    }
  }
  function finish() {
    logActivity('stars', N);
    const up = !daily && st.score >= 9 && S.sky.level < MAX_SKY;
    finishRound({ subject: 'stars', id: daily ? 'stars-daily' : 'stars-name', title: L('Name the Stars', 'Nazwij gwiazdozbiór'), score: st.score, total: N, points: st.points, daily,
      line: L(`You named ${st.score} out of ${N} constellations!`, `Rozpoznane gwiazdozbiory: ${st.score} z ${N}!`),
      levelMsg: up ? [L('Star level up!', 'Nowy poziom gwiazd!'), `${L('Level', 'Poziom')} ${S.sky.level + 1}: ${skyLvName(S.sky.level + 1)}`] : null,
      after: () => { if (up) S.sky.level++; else if (!daily && st.score <= 5 && S.sky.level > 1) S.sky.level--; },
      again: ['starplay', game], back: daily ? ['home'] : ['stars'] });
  }
  next();
}

/* Join the dots: the next star glows; tap it to draw the line. */
function joinGame() {
  const r = Math.random;
  const tierMax = Math.min(3, Math.max(1, S.sky.level - 1));
  const segCount = (c) => c.lines.reduce((a, p) => a + p.length - 1, 0);
  const pool = SKY.cons.filter((c) => c.tier <= tierMax && segCount(c) >= 3 && segCount(c) <= 16);
  const N = 5;
  const order = shuffle(pool, r).slice(0, N);
  const st = { i: 0, score: 0, points: 0 };
  let c, proj, segs, k, mistakes, drawn, xy;
  function next() {
    if (st.i >= order.length) return finish();
    c = order[st.i];
    proj = skyProj(c.stars.map((s) => [s[0], s[1]]), 30);
    xy = c.stars.map((s) => proj([s[0], s[1]]));
    segs = []; c.lines.forEach((poly) => { for (let j = 1; j < poly.length; j++) segs.push([poly[j - 1], poly[j]]); });
    k = 0; mistakes = 0; drawn = [];
    render();
    say(L(`Join the dots to draw ${c.en}. Tap the glowing star.`, `Połącz kropki i narysuj gwiazdozbiór ${c.pl}. Stuknij w świecącą gwiazdę.`));
  }
  function svg() {
    const done = k >= segs.length;
    const cur = done ? -1 : segs[k][0], nxt = done ? -1 : segs[k][1];
    const lines = drawn.map(([a, b]) => `<line x1="${xy[a][0].toFixed(1)}" y1="${xy[a][1].toFixed(1)}" x2="${xy[b][0].toFixed(1)}" y2="${xy[b][1].toFixed(1)}" class="jline"/>`).join('');
    return `<svg class="sky" id="joinSky" viewBox="0 0 ${SVGW} ${SVGH}" role="img" aria-label="${L('Stars to join', 'Gwiazdy do połączenia')}">
      ${lines}
      ${c.stars.map((s, i) => `<circle cx="${xy[i][0].toFixed(1)}" cy="${xy[i][1].toFixed(1)}" r="${(starR(s[2]) + 1.2).toFixed(1)}" class="cstar ${i === cur ? 'pen' : ''}"/>`).join('')}
      ${nxt >= 0 ? `<circle cx="${xy[nxt][0].toFixed(1)}" cy="${xy[nxt][1].toFixed(1)}" r="11" class="glow"/>` : ''}
      ${done ? `<text x="${SVGW / 2}" y="${SVGH - 10}" class="skylabel">${esc(cnameSky(c))}</text>` : ''}</svg>`;
  }
  function render(fb = '') {
    app.innerHTML = `${quitBar((st.i / order.length) * 100, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">${L('Join the dots', 'Połącz kropki')}: ${esc(cnameSky(c))}</h1>
    <div class="skybox"><span class="count">${st.i + 1} ${L('of', 'z')} ${order.length}</span>${svg()}</div>
    <div class="small muted" style="text-align:center">${k < segs.length ? L('Tap the glowing star', 'Stuknij w świecącą gwiazdę') + ` · ${k}/${segs.length}` : ''}</div>
    <div id="fb">${fb}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go('stars'));
    const el = app.querySelector('#joinSky');
    el.addEventListener('pointerdown', (e) => tap(svgPoint(el, e)));
  }
  function tap(p) {
    if (k >= segs.length) return;
    const nxt = segs[k][1];
    // Nearest star to the tap, within a finger's reach.
    let best = -1, bd = 1e9;
    xy.forEach((q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = i; } });
    if (bd > 30) return;
    if (best === nxt || (bd < 30 && Math.hypot(xy[nxt][0] - p.x, xy[nxt][1] - p.y) < 22)) {
      drawn.push(segs[k]); k++; sfx.tap();
      if (k >= segs.length) {
        const good = mistakes <= 2;
        if (good) { st.score++; st.points += 2; }
        S.sky.joined[c.id] = (S.sky.joined[c.id] || 0) + 1; S.sky.stats[c.id] = S.sky.stats[c.id] || { c: 0, w: 0 }; save();
        sfx.right(); const pz = praise();
        say(`${pz} ${L(`You drew ${c.en}!`, `Narysowano: ${c.pl}!`)} ${skyFact(c.id)}`);
        render(feedbackGood(pz, `<b>${esc(cnameSky(c))}</b>. ${esc(skyFact(c.id))}`));
        bindNext(() => { st.i++; next(); });
      } else render();
    } else { mistakes++; sfx.wrong(); const g = app.querySelector('.glow'); if (g) { g.classList.remove('wob'); void g.getBBox(); g.classList.add('wob'); } }
  }
  function finish() {
    logActivity('stars', order.length);
    finishRound({ subject: 'stars', id: 'stars-join', title: L('Join the Dots', 'Połącz kropki'), score: st.score, total: order.length, points: st.points,
      line: L(`You drew ${order.length} constellations!`, `Narysowane gwiazdozbiory: ${order.length}!`), again: ['starplay', 'join'], back: ['stars'] });
  }
  next();
}

/* Star hop: follow the arrow from stars you know to the one you want. */
const BELT = { Mintaka: [83.0017, -0.2991, 2.2], Alnitak: [85.1897, -1.9426, 1.7] };
const HOPS = [
  { from: 'UMa', a: 'Merak', b: 'Dubhe', to: 'Polaris', en: 'Find the Plough. Follow the two pointer stars to the North Star. Tap it!', pl: 'Znajdź Wielki Wóz. Idź za dwiema gwiazdami przewodnimi do Gwiazdy Polarnej. Stuknij w nią!', yay: ['The North Star never moves. It always shows the way north!', 'Gwiazda Polarna się nie rusza. Zawsze wskazuje północ!'] },
  { from: 'Ori', a: 'Mintaka', b: 'Alnitak', to: 'Sirius', en: "Follow Orion's belt down to the left. Tap the brightest star!", pl: 'Idź wzdłuż pasa Oriona w dół w lewo. Stuknij w najjaśniejszą gwiazdę!', yay: ['That is Sirius, the brightest star in the night sky.', 'To Syriusz, najjaśniejsza gwiazda nocnego nieba.'] },
  { from: 'Ori', a: 'Alnitak', b: 'Mintaka', to: 'Aldebaran', en: "Now follow Orion's belt up to the right. Tap the orange star!", pl: 'Teraz idź wzdłuż pasa Oriona w górę w prawo. Stuknij w pomarańczową gwiazdę!', yay: ['That is Aldebaran, the red eye of Taurus the bull.', 'To Aldebaran, czerwone oko Byka.'] },
  { from: 'Tau', a: 'Alnitak', b: 'Aldebaran', to: 'Alcyone', en: 'Keep going past Aldebaran to a tiny cluster of stars. Tap it!', pl: 'Idź dalej za Aldebaranem do małej gromadki gwiazd. Stuknij w nią!', yay: ['The Pleiades, or Seven Sisters. A whole family of young stars!', 'Plejady, czyli Siedem Sióstr. Cała rodzina młodych gwiazd!'], cluster: true },
  { from: 'UMa', a: 'Mizar', b: 'Alkaid', to: 'Arcturus', en: "Follow the curve of the Plough's handle. Arc to Arcturus! Tap it.", pl: 'Idź za łukiem rączki Wielkiego Wozu aż do Arktura. Stuknij w niego!', yay: ['Arcturus is an orange giant, much bigger than our Sun.', 'Arktur to pomarańczowy olbrzym, dużo większy od Słońca.'], arc: true },
  { from: 'Ori', a: 'Rigel', b: 'Betelgeuse', to: 'Pollux', en: "Go from Orion's foot, through his shoulder, up to the twins. Tap one of them!", pl: 'Idź od stopy Oriona przez jego ramię aż do bliźniaków. Stuknij w jednego z nich!', yay: ['Castor and Pollux, the Gemini twins.', 'Kastor i Polluks, Bliźnięta.'], alt: 'Castor' },
  { from: 'UMa', a: 'Dubhe', b: 'Polaris', to: 'Cas', en: 'Go from the Plough, past the North Star, to the big W on the other side. Tap a star of the W!', pl: 'Idź od Wielkiego Wozu, obok Gwiazdy Polarnej, do wielkiego W po drugiej stronie. Stuknij w gwiazdę z W!', yay: ['That W is Cassiopeia, the queen.', 'To W to Kasjopeja, królowa.'] }
];
function hopGame() {
  const N = HOPS.length;
  const st = { i: 0, score: 0, points: 0, tries: 0, done: false };
  const pos = (name) => SKY.named[name] || BELT[name];
  let proj, target, targets;
  function next() {
    if (st.i >= N) return finish();
    st.tries = 0; st.done = false;
    const h = HOPS[st.i];
    targets = h.to === 'Cas' ? SKY.byId.Cas.stars.map((s) => [s[0], s[1]]) : [pos(h.to)].concat(h.alt ? [pos(h.alt)] : []);
    const pts = SKY.byId[h.from].stars.map((s) => [s[0], s[1]]).concat(targets);
    proj = skyProj(pts, 26);
    target = targets.map((t) => proj([t[0], t[1]]));
    render(); say(L(h.en, h.pl));
  }
  function arrow() {
    const h = HOPS[st.i];
    const A = proj(pos(h.a).slice(0, 2)), B = proj(pos(h.b).slice(0, 2));
    const T = target.reduce((a, t) => [a[0] + t[0] / target.length, a[1] + t[1] / target.length], [0, 0]);
    // The arrow runs from a through b and on towards the target, stopping short so he still has to look.
    const d = Math.hypot(T[0] - B[0], T[1] - B[1]);
    const ux = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), uy = (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]);
    let path;
    if (h.arc) { const E = [B[0] + (T[0] - B[0]) * 0.8, B[1] + (T[1] - B[1]) * 0.8]; const C = [B[0] + ux * d * 0.45, B[1] + uy * d * 0.45]; path = `M${A[0]},${A[1]} L${B[0]},${B[1]} Q${C[0]},${C[1]} ${E[0]},${E[1]}`; }
    else { const len = d * 0.8; path = `M${A[0]},${A[1]} L${B[0] + ux * len},${B[1] + uy * len}`; }
    return `<path d="${path}" class="hoparrow" marker-end="url(#arrowhead)"/>`;
  }
  function render(fb = '') {
    const h = HOPS[st.i]; const from = SKY.byId[h.from];
    const mine = from.stars.map((s) => proj([s[0], s[1]]));
    app.innerHTML = `${quitBar((st.i / N) * 100, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt" style="font-size:20px">${esc(L(h.en, h.pl))}</h1>
    <div class="skybox"><span class="count">${st.i + 1} ${L('of', 'z')} ${N}</span>
    <svg class="sky" id="hopSky" viewBox="0 0 ${SVGW} ${SVGH}" role="img" aria-label="${L('Night sky', 'Nocne niebo')}">
      <defs><marker id="arrowhead" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#FFC83D"/></marker></defs>
      ${bgStarsSvg(proj, 4.6, SVGW, SVGH, mine)}
      <g class="draw">${linesSvg(from, proj)}</g>${consStarsSvg(from, proj)}
      ${st.done ? '' : arrow()}
      ${st.done ? target.map((t) => `<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="12" class="found"/>`).join('') : ''}
    </svg></div>
    <div id="fb">${fb}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go('stars'));
    const el = app.querySelector('#hopSky'); el.addEventListener('pointerdown', (e) => tap(svgPoint(el, e)));
  }
  function tap(p) {
    if (st.done) return;
    const h = HOPS[st.i];
    const hit = target.some((t) => Math.hypot(t[0] - p.x, t[1] - p.y) < (h.cluster ? 26 : 22));
    if (hit) {
      st.done = true; const first = st.tries === 0; if (first) { st.score++; st.points += 2; }
      S.sky.hops[st.i] = true; save(); sfx.right();
      const pz = first ? praise() : L('You found it!', 'Znalazłeś!');
      say(`${pz} ${L(h.yay[0], h.yay[1])}`);
      render(feedbackGood(pz, esc(L(h.yay[0], h.yay[1]))));
      bindNext(() => { st.i++; next(); });
    } else {
      st.tries++; sfx.wrong();
      const fb = app.querySelector('#fb'); fb.innerHTML = feedbackBad(L('Not quite!', 'Jeszcze nie!'), L('Follow the yellow arrow and look for a bright star.', 'Idź za żółtą strzałką i szukaj jasnej gwiazdy.'), false);
      if (st.tries >= 3) { const el = app.querySelector('#hopSky'); el.insertAdjacentHTML('beforeend', target.map((t) => `<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="12" class="glow"/>`).join('')); }
    }
  }
  function finish() {
    logActivity('stars', N);
    finishRound({ subject: 'stars', id: 'stars-hop', title: L('Star Hop', 'Gwiezdne skoki'), score: st.score, total: N, points: st.points,
      line: L(`You found ${st.score} out of ${N} stars first time!`, `Znalezione za pierwszym razem: ${st.score} z ${N}!`), again: ['starplay', 'hop'], back: ['stars'] });
  }
  next();
}

/* ---------- tonight's sky ---------- */
const SKY_LAT = 52;
function lstDeg(date, lonDeg) {
  const D = (date.getTime() / 86400000) + 2440587.5 - 2451545.0;
  const gmst = (18.697374558 + 24.06570982441908 * D) % 24;
  return ((gmst * 15 + lonDeg) % 360 + 360) % 360;
}
function altAz(ra, dec, lst, lat) {
  const H = (lst - ra) * Math.PI / 180, d = dec * Math.PI / 180, p = lat * Math.PI / 180;
  const alt = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(d), Math.cos(p) * Math.sin(d) - Math.sin(p) * Math.cos(d) * Math.cos(H));
  return [alt * 180 / Math.PI, ((az * 180 / Math.PI) + 360) % 360];
}
const DIRS = [['north', 'północ'], ['north-east', 'północny wschód'], ['east', 'wschód'], ['south-east', 'południowy wschód'], ['south', 'południe'], ['south-west', 'południowy zachód'], ['west', 'zachód'], ['north-west', 'północny zachód']];
SCREENS.tonight = function () {
  app.innerHTML = `<div class="loading">${L('Looking at the stars…', 'Patrzymy w gwiazdy…')}</div>`;
  loadSky().then(() => { if (screen === 'tonight') drawTonight(); }).catch(() => { app.innerHTML = `${topbar(L("Tonight's Sky", 'Niebo dziś wieczorem'), 'stars')}<div class="card">${L('The stars could not load. Please try again.', 'Nie udało się wczytać gwiazd. Spróbuj ponownie.')}</div>`; bindBack('stars'); });
};
function drawTonight(sel = null) {
  const t = new Date(); t.setHours(20, 0, 0, 0);
  const lon = -new Date(t.getFullYear(), 0, 1).getTimezoneOffset() / 4; // rough longitude from the winter time zone: UK 0°, Poland 15°
  const lst = lstDeg(t, Math.max(-10, Math.min(25, lon)));
  const W = 360, R = 165;
  const proj = d3.geoStereographic().reflectX(true).rotate([-(lst > 180 ? lst - 360 : lst), -SKY_LAT]).clipAngle(90).scale(R).translate([W / 2, W / 2]);
  // Which constellations are up, and where to look.
  const up = SKY.cons.map((c) => {
    const n = c.stars.length; const ra = Math.atan2(c.stars.reduce((a, s) => a + Math.sin(s[0] * Math.PI / 180), 0), c.stars.reduce((a, s) => a + Math.cos(s[0] * Math.PI / 180), 0)) * 180 / Math.PI;
    const dec = c.stars.reduce((a, s) => a + s[1], 0) / n;
    const [alt, az] = altAz(ra, dec, lst, SKY_LAT);
    return { c, alt, az, ra, dec };
  }).filter((x) => x.alt > 15).sort((a, b) => a.c.tier - b.c.tier || b.alt - a.alt);
  const dir = (x) => (x.alt > 70 ? L('right overhead', 'prosto nad głową') : L(DIRS[Math.round(x.az / 45) % 8][0], DIRS[Math.round(x.az / 45) % 8][1]));
  const bg = SKY.bg.filter((s) => s[2] <= 4.2).map((s) => { const p = proj([s[0], s[1]]); return p && Math.hypot(p[0] - W / 2, p[1] - W / 2) < R ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(starR(s[2]) * 0.8).toFixed(1)}" class="bgstar"/>` : ''; }).join('');
  const consSvg = up.map(({ c }) => {
    const on = sel === c.id;
    const lines = c.lines.map((poly) => { const pts = poly.map((i) => proj([c.stars[i][0], c.stars[i][1]])).filter(Boolean); return pts.length > 1 ? `<polyline class="${on ? 'cline sel' : 'cline dim'}" points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}"/>` : ''; }).join('');
    const ps = c.stars.map((s) => proj([s[0], s[1]])).filter(Boolean);
    const cx = ps.reduce((a, p) => a + p[0], 0) / ps.length, cy = ps.reduce((a, p) => a + p[1], 0) / ps.length;
    return `${lines}${ps.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(starR(c.stars[i][2]) * 0.85).toFixed(1)}" class="cstar"/>`).join('')}${on || c.tier === 1 ? `<text x="${cx.toFixed(1)}" y="${(cy + 4).toFixed(1)}" class="domelabel ${on ? 'sel' : ''}">${esc(cnameSky(c))}</text>` : ''}`;
  }).join('');
  const pick1 = up[0];
  app.innerHTML = `${topbar(L("Tonight's Sky", 'Niebo dziś wieczorem'), 'stars')}
  <section class="card small" style="font-weight:700">${L('The sky at 8 pm tonight. Hold it above your head with N pointing north.', 'Niebo dziś o 20:00. Trzymaj ekran nad głową, z literą N skierowaną na północ.')}</section>
  <div class="dome"><svg viewBox="0 0 ${W} ${W}" role="img" aria-label="${L('Map of tonight\'s sky', 'Mapa dzisiejszego nieba')}">
    <circle cx="${W / 2}" cy="${W / 2}" r="${R}" class="domebg"/>${bg}${consSvg}
    <text x="${W / 2}" y="12" class="compass">${L('N', 'N')}</text><text x="${W / 2}" y="${W - 2}" class="compass">${L('S', 'S')}</text>
    <text x="8" y="${W / 2 + 5}" class="compass">${L('E', 'E')}</text><text x="${W - 8}" y="${W / 2 + 5}" class="compass">${L('W', 'W')}</text></svg></div>
  <section class="card"><div class="fred" style="font-size:20px;font-weight:600;margin-bottom:8px">${L('Up tonight', 'Widać dziś')}</div>
    <div class="uplist">${up.map((x) => `<button type="button" class="upbtn ${sel === x.c.id ? 'on' : ''}" data-c="${x.c.id}"><b>${esc(cnameSky(x.c))}</b><span>${L('Look', 'Patrz')}: ${dir(x)}</span></button>`).join('')}</div></section>`;
  bindBack('stars');
  app.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
    const x = up.find((u) => u.c.id === b.dataset.c); sfx.tap(); drawTonight(x.c.id);
    say(`${cnameSky(x.c)}. ${L('Look', 'Patrz na')} ${dir(x)}. ${skyFact(x.c.id)}`);
  }));
  if (!sel && pick1) say(L(`Tonight, look for ${pick1.c.en}.`, `Dziś wieczorem poszukaj: ${pick1.c.pl}.`));
}
