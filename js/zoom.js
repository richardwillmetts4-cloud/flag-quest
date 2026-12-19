/* Mystery Zoom: a tiny piece of a real photo zooms out bit by bit. Guess the bird or animal as early as you can.
   Photos come from Wikimedia Commons and are stored in the app (zoom/), with credits in data/zoom-credits.json. */
'use strict';

const ZOOM_ITEMS = {
  birds: [
    ['European_robin', 'Robin'], ['Eurasian_blue_tit', 'Blue tit'], ['Atlantic_puffin', 'Puffin'], ['American_flamingo', 'Flamingo'], ['Indian_peafowl', 'Peacock'],
    ['Barn_owl', 'Barn owl'], ['Common_kingfisher', 'Kingfisher'], ['Emperor_penguin', 'Emperor penguin'], ['Toco_toucan', 'Toucan'], ['Bald_eagle', 'Bald eagle'],
    ['Mute_swan', 'Swan'], ['Mallard', 'Mallard duck'], ['Scarlet_macaw', 'Macaw'], ['Common_ostrich', 'Ostrich'], ['Ruby-throated_hummingbird', 'Hummingbird'],
    ['Snowy_owl', 'Snowy owl'], ['Great_spotted_woodpecker', 'Woodpecker'], ['Eurasian_magpie', 'Magpie'], ['Golden_eagle', 'Golden eagle'], ['Northern_cardinal', 'Cardinal'],
    ['Barn_swallow', 'Swallow'], ['Common_starling', 'Starling'], ['Grey_heron', 'Heron'], ['Common_pheasant', 'Pheasant'], ['Peregrine_falcon', 'Falcon'],
    ['Rock_dove', 'Pigeon'], ['Eurasian_wren', 'Wren'], ['Laughing_kookaburra', 'Kookaburra'], ['Shoebill', 'Shoebill'], ['Secretarybird', 'Secretary bird']
  ],
  animals: [
    ['Lion', 'Lion'], ['Tiger', 'Tiger'], ['Plains_zebra', 'Zebra'], ['Giraffe', 'Giraffe'], ['African_bush_elephant', 'Elephant'], ['Giant_panda', 'Giant panda'],
    ['Koala', 'Koala'], ['Red_fox', 'Fox'], ['European_hedgehog', 'Hedgehog'], ['Polar_bear', 'Polar bear'], ['Cheetah', 'Cheetah'], ['Hippopotamus', 'Hippo'],
    ['Red_kangaroo', 'Kangaroo'], ['Chimpanzee', 'Chimpanzee'], ['Western_gorilla', 'Gorilla'], ['Brown_bear', 'Brown bear'], ['Wolf', 'Wolf'], ['Red_squirrel', 'Red squirrel'],
    ['Meerkat', 'Meerkat'], ['Raccoon', 'Raccoon'], ['Snow_leopard', 'Snow leopard'], ['Dromedary', 'Camel'], ['Bornean_orangutan', 'Orangutan'], ['Red_panda', 'Red panda'],
    ['Leopard', 'Leopard'], ['Jaguar', 'Jaguar'], ['White_rhinoceros', 'Rhino'], ['Moose', 'Moose'], ['Reindeer', 'Reindeer'], ['European_badger', 'Badger'],
    ['Brown-throated_sloth', 'Sloth'], ['Giant_anteater', 'Anteater'], ['Platypus', 'Platypus'], ['Lynx', 'Lynx'], ['Ring-tailed_lemur', 'Lemur']
  ],
  sea: [
    ['Common_bottlenose_dolphin', 'Dolphin'], ['Great_white_shark', 'Great white shark'], ['Ocellaris_clownfish', 'Clownfish'], ['Green_sea_turtle', 'Sea turtle'],
    ['Common_octopus', 'Octopus'], ['Orca', 'Orca'], ['Humpback_whale', 'Humpback whale'], ['Walrus', 'Walrus'], ['Harbor_seal', 'Seal'], ['Sea_otter', 'Sea otter'],
    ['Giant_oceanic_manta_ray', 'Manta ray'], ['Hammerhead_shark', 'Hammerhead shark'], ['Atlantic_puffin', 'Puffin'], ['Moon_jellyfish', 'Jellyfish'], ['Lobster', 'Lobster'],
    ['Ocean_sunfish', 'Sunfish'], ['Beluga_whale', 'Beluga whale'], ['Narwhal', 'Narwhal'], ['Pufferfish', 'Pufferfish']
  ]
};
const ZNAMES_PL = {"Robin": "Rudzik", "Blue tit": "Modraszka", "Puffin": "Maskonur", "Flamingo": "Flaming", "Peacock": "Paw", "Barn owl": "Płomykówka", "Kingfisher": "Zimorodek", "Emperor penguin": "Pingwin cesarski", "Toucan": "Tukan", "Bald eagle": "Bielik amerykański", "Swan": "Łabędź", "Mallard duck": "Kaczka krzyżówka", "Macaw": "Ara", "Ostrich": "Struś", "Hummingbird": "Koliber", "Snowy owl": "Sowa śnieżna", "Woodpecker": "Dzięcioł", "Magpie": "Sroka", "Golden eagle": "Orzeł przedni", "Cardinal": "Kardynał", "Swallow": "Jaskółka", "Starling": "Szpak", "Heron": "Czapla", "Pheasant": "Bażant", "Falcon": "Sokół", "Pigeon": "Gołąb", "Wren": "Strzyżyk", "Kookaburra": "Kukabura", "Shoebill": "Trzewikodziób", "Secretary bird": "Sekretarz", "Lion": "Lew", "Tiger": "Tygrys", "Zebra": "Zebra", "Giraffe": "Żyrafa", "Elephant": "Słoń", "Giant panda": "Panda wielka", "Koala": "Koala", "Fox": "Lis", "Hedgehog": "Jeż", "Polar bear": "Niedźwiedź polarny", "Cheetah": "Gepard", "Hippo": "Hipopotam", "Kangaroo": "Kangur", "Chimpanzee": "Szympans", "Gorilla": "Goryl", "Brown bear": "Niedźwiedź brunatny", "Wolf": "Wilk", "Red squirrel": "Wiewiórka", "Meerkat": "Surykatka", "Raccoon": "Szop pracz", "Snow leopard": "Pantera śnieżna", "Camel": "Wielbłąd", "Orangutan": "Orangutan", "Red panda": "Pandka ruda", "Leopard": "Lampart", "Jaguar": "Jaguar", "Rhino": "Nosorożec", "Moose": "Łoś", "Reindeer": "Renifer", "Badger": "Borsuk", "Sloth": "Leniwiec", "Anteater": "Mrówkojad", "Platypus": "Dziobak", "Lynx": "Ryś", "Lemur": "Lemur", "Dolphin": "Delfin", "Great white shark": "Żarłacz biały", "Clownfish": "Błazenek", "Sea turtle": "Żółw morski", "Octopus": "Ośmiornica", "Orca": "Orka", "Humpback whale": "Humbak", "Walrus": "Mors", "Seal": "Foka", "Sea otter": "Wydra morska", "Manta ray": "Manta", "Hammerhead shark": "Rekin młot", "Jellyfish": "Meduza", "Lobster": "Homar", "Sunfish": "Samogłów", "Beluga whale": "Bieługa", "Narwhal": "Narwal", "Pufferfish": "Rozdymka"};
const zn = (o) => (isPl() ? ZNAMES_PL[o.n] || o.n : o.n);
const ZCATS = [['all', 'Everything', 'Wszystko'], ['birds', 'Birds', 'Ptaki'], ['animals', 'Animals', 'Zwierzęta'], ['sea', 'Sea creatures', 'Zwierzęta morskie']];
const zoomLevelText = (k) => (k === ZSTEPS.length - 1 ? L('Full picture', 'Całe zdjęcie') : L('Zoom ', 'Przybliżenie ') + (ZSTEPS.length - k) + L(' of ', ' z ') + ZSTEPS.length);
const ZSTEPS = [7, 4.2, 2.6, 1.6, 1];
const zstat = (id) => S.zoom.stats[id] || { c: 0, w: 0 };
let zoomCredits = null;
async function photoFor(title) {
  if (!zoomCredits) { try { zoomCredits = await fetch('data/zoom-credits.json').then((r) => r.json()); } catch (e) { zoomCredits = {}; } }
  const c = zoomCredits[title] || {};
  return { src: 'zoom/' + encodeURIComponent(title) + '.jpg', page: c.url || '', credit: c.artist ? `${c.artist}${c.license ? ', ' + c.license : ''}` : 'Wikimedia Commons' };
}
function preload(src) { return new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(src); im.onerror = bad; im.src = src; }); }

SCREENS.zoom = function () {
  const known = Object.values(S.zoom.stats).filter((s) => s.c >= 1).length;
  const all = new Set(Object.values(ZOOM_ITEMS).flat().map((x) => x[0])).size;
  app.innerHTML = `${topbar(L('Mystery Zoom', 'Tajemnicze zbliżenie'), 'home', `<span class="chip">${known} / ${all}</span>`)}
  <section class="card"><div class="small" style="font-weight:800">${L('A tiny piece of a photo zooms out bit by bit.', 'Malutki kawałek zdjęcia powoli się oddala.')}</div>
  <div class="small muted" style="margin-top:4px">${L('Guess early for more points! Guessing at the very first zoom makes you a Sharp Eyes detective.', 'Zgadnij wcześnie, a dostaniesz więcej punktów! Kto zgadnie przy pierwszym zbliżeniu, zostaje detektywem Sokole Oko.')}</div></section>
  <div class="regions" role="group" aria-label="${L('What to guess', 'Co zgadujemy')}">${ZCATS.map(([id, en, pl]) => `<button type="button" data-cat="${id}" aria-pressed="${S.zoom.cat === id}">${L(en, pl)}</button>`).join('')}</div>
  <button type="button" class="tile big-tile" id="startZoom" style="border-color:#FF7A2F">
    <span class="art" style="background:#FFF0E0;height:120px">${ICON.zoom('#FF7A2F', 64)}</span>
    <span class="name" style="font-size:20px">${L('Start Mystery Zoom', 'Zacznij grę')}</span><span class="sub">${L('10 mystery pictures', '10 tajemniczych zdjęć')} · ${bestStars('zoom-play')}</span></button>
  ${navHtml('home')}`;
  bindNav(); bindBack('home');
  app.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { S.zoom.cat = b.dataset.cat; save(); sfx.tap(); SCREENS.zoom(); }));
  app.querySelector('#startZoom').addEventListener('click', () => { sfx.tap(); go('zoomplay', 'play'); });
};

SCREENS.zoomplay = function (game) {
  const daily = game === 'daily';
  const r = daily ? rng(hash(today() + 'zoom')) : Math.random;
  const cat = daily ? 'all' : S.zoom.cat;
  const catsFor = cat === 'all' ? Object.keys(ZOOM_ITEMS) : [cat];
  const items = []; const seen = new Set();
  catsFor.forEach((c) => ZOOM_ITEMS[c].forEach(([t, n]) => { if (!seen.has(t)) { seen.add(t); items.push({ t, n, c }); } }));
  const order = []; const used = new Set();
  while (order.length < 14 && used.size < items.length) {
    const it = pickWeighted(items.filter((x) => !used.has(x.t)), (x) => { const s = zstat(x.t); return s.c >= 2 && s.c > s.w ? 0.3 : 1 + s.w; }, r);
    used.add(it.t); order.push(it);
  }
  const N = 10;
  const st = { i: 0, k: 0, score: 0, points: 0, tries: 0, done: false, q: null, qn: 0, fail: 0 };
  let alive = true;
  cleanup = () => { alive = false; };

  async function load(idx) {
    while (idx < order.length) {
      try {
        const p = await photoFor(order[idx].t);
        await preload(p.src);
        return { item: order[idx], photo: p, idx };
      }
      catch (e) { idx++; st.fail++; }
    }
    return null;
  }
  let nextLoad = null;
  async function next() {
    if (st.qn >= N) return finish();
    app.querySelector('#fb') && (app.querySelector('#fb').innerHTML = '');
    const got = await (nextLoad || load(st.i));
    nextLoad = null;
    if (!alive) return;
    if (!got) {
      if (st.qn === 0) { app.innerHTML = `${topbar(L('Mystery Zoom', 'Tajemnicze zbliżenie'), 'zoom')}<div class="card">${L('The photos could not load. Please try again.', 'Nie udało się wczytać zdjęć. Spróbuj ponownie.')}</div>`; bindBack('zoom'); return; }
      return finish();
    }
    st.i = got.idx + 1;
    const sameCat = items.filter((x) => x.c === got.item.c && x.n !== got.item.n);
    const opts = shuffle([got.item].concat(shuffle(sameCat, r).slice(0, 3)), r);
    st.q = { item: got.item, photo: got.photo, opts, fx: 35 + r() * 30, fy: 35 + r() * 30 };
    st.k = 0; st.tries = 0; st.done = false;
    render();
    nextLoad = load(st.i);
    say(L('What is it? Look closely!', 'Co to jest? Przyjrzyj się!'));
  }
  function finish() {
    logActivity('zoom', st.qn);
    finishRound({ subject: 'zoom', id: 'zoom-' + (daily ? 'daily' : 'play'), title: L('Mystery Zoom', 'Tajemnicze zbliżenie'), score: st.score, total: st.qn, points: st.points, daily,
      line: L(`You spotted ${st.score} out of ${st.qn}!`, `Rozpoznano ${st.score} z ${st.qn}!`), again: ['zoomplay', game], back: daily ? ['home'] : ['zoom'] });
  }
  function render(fb = '') {
    const q = st.q; const z = ZSTEPS[st.k];
    app.innerHTML = `${quitBar((st.qn / N) * 100, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">${L('What is it?', 'Co to jest?')}</h1>
    <div class="zoombox"><img src="${esc(q.photo.src)}" alt="${L('Mystery photo, zoomed in', 'Tajemnicze zdjęcie, przybliżone')}" style="transform-origin:${q.fx}% ${q.fy}%;transform:scale(${z})">
      <span class="count">${st.qn + 1} ${L('of', 'z')} ${N}</span>
      <span class="zoom-level">${zoomLevelText(st.k)}</span></div>
    <button type="button" class="btn white wide" id="zoomOut" ${st.k >= ZSTEPS.length - 1 || st.done ? 'disabled' : ''} style="border:3px solid var(--line)">${ICON.magnifier('#2F6BFF', 22)} ${L('Zoom out a bit', 'Oddal trochę')}</button>
    <div class="answers">${q.opts.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-k="${k}">${esc(zn(o))}</button><button type="button" class="say" data-say="${esc(zn(o))}" aria-label="${L('Hear', 'Posłuchaj:')} ${esc(zn(o))}">${ICON.speaker()}</button></div>`).join('')}</div>
    <div id="fb">${fb}</div>
    ${q.photo.page ? `<a class="credit" href="${esc(q.photo.page)}" target="_blank" rel="noopener">${L('Photo', 'Zdjęcie')}: ${esc(q.photo.credit)}</a>` : `<span class="credit">${L('Photo', 'Zdjęcie')}: ${esc(q.photo.credit)}</span>`}`;
    app.querySelector('#quit').addEventListener('click', () => go(daily ? 'home' : 'zoom'));
    app.querySelector('#zoomOut').addEventListener('click', () => { if (st.k < ZSTEPS.length - 1) { st.k++; sfx.tap(); zoomTo(); } });
    app.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => say(b.dataset.say)));
    app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k, b)));
  }
  function zoomTo() {
    const img = app.querySelector('.zoombox img'); img.style.transform = `scale(${ZSTEPS[st.k]})`;
    app.querySelector('.zoom-level').textContent = zoomLevelText(st.k);
    const zb = app.querySelector('#zoomOut'); zb.disabled = st.k >= ZSTEPS.length - 1;
  }
  function answer(k, btn) {
    if (st.done || btn.classList.contains('wrong')) return;
    const q = st.q; const it = q.item;
    S.zoom.stats[it.t] = S.zoom.stats[it.t] || { c: 0, w: 0 };
    if (q.opts[k].n === it.n) {
      st.done = true;
      const first = st.tries === 0;
      if (first) {
        st.score++; S.zoom.stats[it.t].c++;
        st.points += st.k === 0 ? 3 : st.k <= 2 ? 2 : 1;
        if (st.k === 0) S.zoom.sharp++;
      }
      save(); sfx.right();
      const p = first ? (st.k === 0 ? L('Sharp eyes! ', 'Sokole oko! ') + praise() : praise()) : L('You got it!', 'Udało się!');
      st.k = ZSTEPS.length - 1; zoomTo();
      say(`${p} ${L(`It's a ${it.n}!`, `To ${zn(it)}!`)}`);
      btn.classList.add('right', 'pop');
      app.querySelectorAll('[data-k]').forEach((b) => { if (b !== btn && !b.classList.contains('wrong')) b.style.opacity = '.45'; });
      app.querySelector('#fb').innerHTML = feedbackGood(p, `${L(`It's a ${esc(it.n)}!`, `To ${esc(zn(it))}!`)}${first ? ' +10 XP' : ''}`);
      bindNext(() => { st.qn++; next(); });
    } else {
      if (st.tries === 0) { S.zoom.stats[it.t].w++; save(); }
      st.tries++; sfx.wrong();
      const m = retry(); say(m);
      btn.classList.add('wrong', 'wob');
      if (st.k < ZSTEPS.length - 1) { st.k++; zoomTo(); }
      app.querySelector('#fb').innerHTML = feedbackBad(m.split(/[.!]/)[0] + '!', L('Here is a bigger look. Have another go!', 'Tu jest większy widok. Spróbuj jeszcze raz!'));
    }
  }
  app.innerHTML = `<div class="loading">${L('Finding a mystery picture…', 'Szukam tajemniczego zdjęcia…')}</div>`;
  next();
};
