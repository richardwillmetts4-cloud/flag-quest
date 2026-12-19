/* Mystery Zoom: a tiny piece of a real photo zooms out bit by bit. Guess the bird or animal as early as you can.
   Photos are the lead pictures of Wikipedia articles, loaded on the device when needed. */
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
    ['Mandarinfish', 'Mandarin fish'], ['Ocean_sunfish', 'Sunfish'], ['Beluga_whale', 'Beluga whale'], ['Narwhal', 'Narwhal'], ['Pufferfish', 'Pufferfish']
  ]
};
const ZCATS = [['all', 'Everything'], ['birds', 'Birds'], ['animals', 'Animals'], ['sea', 'Sea creatures']];
const ZSTEPS = [7, 4.2, 2.6, 1.6, 1];
const IMG_KEY = 'genius-img-v1';
let imgCache = {};
try { imgCache = JSON.parse(localStorage.getItem(IMG_KEY) || '{}'); } catch (e) { imgCache = {}; }
const zstat = (id) => S.zoom.stats[id] || { c: 0, w: 0 };

async function photoFor(title) {
  if (imgCache[title]) return imgCache[title];
  const res = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title));
  if (!res.ok) throw new Error('no page');
  const j = await res.json();
  let src = (j.thumbnail && j.thumbnail.source) || (j.originalimage && j.originalimage.source);
  if (!src || !/^https:\/\/upload\.wikimedia\.org\//.test(src)) throw new Error('no photo');
  if (/\/\d+px-/.test(src)) src = src.replace(/\/\d+px-/, '/640px-');
  const page = (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title));
  imgCache[title] = { src, page };
  try { localStorage.setItem(IMG_KEY, JSON.stringify(imgCache)); } catch (e) { /* ignore */ }
  return imgCache[title];
}
function preload(src) { return new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(src); im.onerror = bad; im.src = src; }); }

SCREENS.zoom = function () {
  const known = Object.values(S.zoom.stats).filter((s) => s.c >= 1).length;
  const all = new Set(Object.values(ZOOM_ITEMS).flat().map((x) => x[0])).size;
  app.innerHTML = `${topbar('Mystery Zoom', 'home', `<span class="chip">${known} / ${all}</span>`)}
  <section class="card"><div class="small" style="font-weight:800">A tiny piece of a photo zooms out bit by bit.</div>
  <div class="small muted" style="margin-top:4px">Guess early for more points! Guessing at the very first zoom makes you a Sharp Eyes detective.</div></section>
  <div class="regions" role="group" aria-label="What to guess">${ZCATS.map(([id, label]) => `<button type="button" data-cat="${id}" aria-pressed="${S.zoom.cat === id}">${label}</button>`).join('')}</div>
  <button type="button" class="tile big-tile" id="startZoom" style="border-color:#FF7A2F">
    <span class="art" style="background:#FFF0E0;height:120px">${ICON.zoom('#FF7A2F', 64)}</span>
    <span class="name" style="font-size:20px">Start Mystery Zoom</span><span class="sub">10 mystery pictures · ${bestStars('zoom-play')}</span></button>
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
      try { const p = await photoFor(order[idx].t); await preload(p.src); return { item: order[idx], photo: p, idx }; }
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
      if (st.qn === 0) { app.innerHTML = `${topbar('Mystery Zoom', 'zoom')}<div class="card">The photos could not load. Check the internet connection and try again.</div>`; bindBack('zoom'); return; }
      return finish();
    }
    st.i = got.idx + 1;
    const sameCat = items.filter((x) => x.c === got.item.c && x.n !== got.item.n);
    const opts = shuffle([got.item].concat(shuffle(sameCat, r).slice(0, 3)), r);
    st.q = { item: got.item, photo: got.photo, opts, fx: 35 + r() * 30, fy: 35 + r() * 30 };
    st.k = 0; st.tries = 0; st.done = false;
    render();
    nextLoad = load(st.i);
    say('What is it? Look closely!');
  }
  function finish() {
    logActivity('zoom', st.qn);
    finishRound({ subject: 'zoom', id: 'zoom-' + (daily ? 'daily' : 'play'), title: 'Mystery Zoom', score: st.score, total: st.qn, points: st.points, daily,
      line: `You spotted ${st.score} out of ${st.qn}!`, again: ['zoomplay', game], back: daily ? ['home'] : ['zoom'] });
  }
  function render(fb = '') {
    const q = st.q; const z = ZSTEPS[st.k];
    app.innerHTML = `${quitBar((st.qn / N) * 100, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">What is it?</h1>
    <div class="zoombox"><img src="${esc(q.photo.src)}" alt="Mystery photo, zoomed in" style="transform-origin:${q.fx}% ${q.fy}%;transform:scale(${z})">
      <span class="count">${st.qn + 1} of ${N}</span>
      <span class="zoom-level">${st.k === ZSTEPS.length - 1 ? 'Full picture' : 'Zoom ' + (ZSTEPS.length - st.k) + ' of ' + ZSTEPS.length}</span></div>
    <button type="button" class="btn white wide" id="zoomOut" ${st.k >= ZSTEPS.length - 1 || st.done ? 'disabled' : ''} style="border:3px solid var(--line)">${ICON.magnifier('#2F6BFF', 22)} Zoom out a bit</button>
    <div class="answers">${q.opts.map((o, k) => `<div class="ans-row"><button type="button" class="ans" data-k="${k}">${esc(o.n)}</button><button type="button" class="say" data-say="${esc(o.n)}" aria-label="Hear ${esc(o.n)}">${ICON.speaker()}</button></div>`).join('')}</div>
    <div id="fb">${fb}</div>
    <a class="credit" href="${esc(q.photo.page)}" target="_blank" rel="noopener">Photo: Wikipedia</a>`;
    app.querySelector('#quit').addEventListener('click', () => go(daily ? 'home' : 'zoom'));
    app.querySelector('#zoomOut').addEventListener('click', () => { if (st.k < ZSTEPS.length - 1) { st.k++; sfx.tap(); zoomTo(); } });
    app.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => say(b.dataset.say)));
    app.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k, b)));
  }
  function zoomTo() {
    const img = app.querySelector('.zoombox img'); img.style.transform = `scale(${ZSTEPS[st.k]})`;
    app.querySelector('.zoom-level').textContent = st.k === ZSTEPS.length - 1 ? 'Full picture' : 'Zoom ' + (ZSTEPS.length - st.k) + ' of ' + ZSTEPS.length;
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
      const p = first ? (st.k === 0 ? 'Sharp eyes! ' + praise() : praise()) : 'You got it!';
      st.k = ZSTEPS.length - 1; zoomTo();
      say(`${p} It's a ${it.n}!`);
      btn.classList.add('right', 'pop');
      app.querySelectorAll('[data-k]').forEach((b) => { if (b !== btn && !b.classList.contains('wrong')) b.style.opacity = '.45'; });
      app.querySelector('#fb').innerHTML = feedbackGood(p, `It's a ${esc(it.n)}!${first ? ' +10 XP' : ''}`);
      bindNext(() => { st.qn++; next(); });
    } else {
      if (st.tries === 0) { S.zoom.stats[it.t].w++; save(); }
      st.tries++; sfx.wrong();
      const m = retry(); say(m);
      btn.classList.add('wrong', 'wob');
      if (st.k < ZSTEPS.length - 1) { st.k++; zoomTo(); }
      app.querySelector('#fb').innerHTML = feedbackBad(m.split(/[.!]/)[0] + '!', 'Here is a bigger look. Have another go!');
    }
  }
  app.innerHTML = `<div class="loading">Finding a mystery picture…</div>`;
  next();
};
