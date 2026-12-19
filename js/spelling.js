/* Spelling section: hear a word, then spell it with letter tiles or the keyboard. Word lists follow the UK National Curriculum. */
'use strict';

const SPELL_LEVELS = [
  null,
  { name: 'First words', words: 'the said was were there come some one once ask friend school put push pull full house our today they be he me she we no go so by my here where love your of to do is his has you' },
  { name: 'Year 2 words', words: 'door floor poor because find kind mind behind child children wild climb most only both old cold gold hold told every everybody even great break pretty beautiful after fast last past father class grass pass plant path bath hour move prove improve sure sugar eye could should would who whole any many clothes busy people water again half money parents' },
  { name: 'Year 3 and 4 words (part 1)', words: 'accident actually address answer appear arrive believe bicycle breath breathe build business calendar caught centre century certain circle complete consider continue decide describe different difficult disappear early earth eight eighth enough exercise experience experiment extreme famous favourite February forward fruit grammar group guard guide heard heart height history imagine' },
  { name: 'Year 3 and 4 words (part 2)', words: 'increase important interest island knowledge learn length library material medicine mention minute natural naughty notice occasion often opposite ordinary particular peculiar perhaps popular position possess possible potatoes pressure probably promise purpose quarter question recent regular reign remember sentence separate special straight strange strength suppose surprise therefore though although thought through various weight woman women' },
  { name: 'Year 5 and 6 words (part 1)', words: 'accommodate accompany according achieve aggressive amateur ancient apparent appreciate attached available average awkward bargain bruise category cemetery committee communicate community competition conscience conscious controversy convenience correspond criticise curiosity definite desperate determined develop dictionary disastrous embarrass environment equip especially exaggerate excellent existence explanation' },
  { name: 'Year 5 and 6 words (part 2)', words: 'familiar foreign forty frequently government guarantee harass hindrance identity immediately individual interfere interrupt language leisure lightning marvellous mischievous muscle necessary neighbour nuisance occupy occur opportunity parliament persuade physical prejudice privilege profession programme pronunciation queue recognise recommend relevant restaurant rhyme rhythm sacrifice secretary shoulder signature sincere soldier stomach sufficient suggest symbol system temperature thorough twelfth variety vegetable vehicle yacht' }
].map((l) => (l ? { name: l.name, words: l.words.split(' ') } : null));
const MAX_SPELL = SPELL_LEVELS.length - 1;
/* Sentences for words that sound like other words. */
const SENTENCES = {
  there: 'The ball is over there.', their: 'They put on their coats.', our: 'This is our house.', hour: 'The film lasts one hour.', be: 'I want to be a pilot.', by: 'Sit by the window.',
  no: 'No, thank you.', so: 'I was so happy.', to: 'We went to the park.', one: 'I have one brother.', where: 'Where is my shoe?', here: 'Come over here.', break: 'Do not break the glass.',
  whole: 'He ate the whole cake.', heard: 'I heard a loud bang.', past: 'We walked past the shop.', eight: 'Spiders have eight legs.', weight: 'What is the weight of the parcel?', reign: 'The queen had a long reign.',
  knowledge: 'He has great knowledge of flags.', minute: 'Wait a minute.', who: 'Who is at the door?', some: 'Can I have some cake?', son: 'He is their son.', great: 'That was a great game!',
  would: 'Would you like a drink?', could: 'Could you help me?', poor: 'The poor dog was cold.', guard: 'The guard stood at the gate.', guide: 'Our guide showed us the castle.', fruit: 'An apple is a fruit.',
  forty: 'Forty is four tens.', lightning: 'Thunder and lightning.', principal: 'The principal is in charge.', programme: 'We watched a TV programme.', queue: 'We stood in a long queue.', rhyme: 'Cat and hat rhyme.', yacht: 'The yacht sailed across the sea.',
  sure: 'Are you sure?', eye: 'Close one eye.', hold: 'Hold my hand.', told: 'She told me a story.', centre: 'Stand in the centre of the circle.', site: 'A building site.', advice: 'Thank you for your advice.', practice: 'Football practice is on Monday.',
  though: 'It was sunny, though cold.', thought: 'I thought so.', through: 'We walked through the forest.', breath: 'Take a deep breath.', breathe: 'Fish breathe under water.', aloud: 'Read it aloud.', allowed: 'Dogs are not allowed.'
};
const swords = (w) => S.spell.words[w] || { c: 0, w: 0 };

const SGAMES = {
  spell: { title: 'Spell It', n: 10, desc: 'Gets harder as you get better' },
  tricky: { title: 'My Tricky Words', n: 10, desc: 'Words to practise' },
  school: { title: 'School Words', n: 10, desc: 'From your teacher' },
  daily: { title: "Today's Spelling Challenge", n: 10, seeded: true }
};
const trickyWords = () => Object.keys(S.spell.words).filter((w) => { const s = swords(w); return s.w > 0 && s.c < s.w + 2; });
const schoolWords = () => (S.parent.school || '').split(/[\s,;]+/).map((w) => w.trim()).filter((w) => /^[A-Za-z'-]{2,30}$/.test(w));

SCREENS.spelling = function () {
  const L = S.spell.level; const tricky = trickyWords(), school = schoolWords();
  app.innerHTML = `${topbar('Spelling', 'home', `<span class="chip">Level ${L}</span>`)}
  <section class="card"><div class="row between small" style="font-weight:800"><span>Level ${L} of ${MAX_SPELL}: ${SPELL_LEVELS[L].name}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${(L / MAX_SPELL) * 100}%;background:#1E8A50"></span></div>
    <div class="small muted" style="margin-top:6px">Get 8 or more right in Spell It to go up a level. ${S.spell.total} words spelled so far.</div></section>
  <section class="games" aria-label="Spelling games">
    <button type="button" class="tile" data-game="spell" style="border-color:#1E8A50"><span class="art" style="background:#DDF3E6">${ICON.speaker('#1E8A50', 32)}<span class="fred" style="font-size:22px;font-weight:700;color:#1E6B40">b_e_c…</span></span><span class="name">Spell It</span><span class="sub">${SGAMES.spell.desc} · ${bestStars('spell-spell')}</span></button>
    <button type="button" class="tile" data-game="tricky" ${tricky.length ? '' : 'disabled'}><span class="art" style="background:#FFE9EA">${ICON.pencil('#C8323A')}<span class="fred" style="font-size:24px;font-weight:700;color:#A8262E">${tricky.length}</span></span><span class="name">My Tricky Words</span><span class="sub">${tricky.length ? tricky.length + ' to practise' : 'None yet. Great!'}</span></button>
    <button type="button" class="tile" data-game="school" ${school.length ? '' : 'disabled'}><span class="art" style="background:#FFF6DC">${ICON.pencil('#B07A00')}</span><span class="name">School Words</span><span class="sub">${school.length ? school.length + ' words' : 'A grown-up can add these'}</span></button>
  </section>
  ${navHtml('home')}`;
  bindNav(); bindBack('home');
  app.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go('spellplay', b.dataset.game); }));
};

SCREENS.spellplay = function (game) {
  const G = SGAMES[game];
  const r = G.seeded ? rng(hash(today() + 'spell')) : Math.random;
  const level = S.spell.level;
  let list;
  if (game === 'tricky') list = shuffle(trickyWords(), r);
  else if (game === 'school') list = shuffle(schoolWords(), r);
  else {
    const pool = SPELL_LEVELS[level].words.concat(level > 1 && r() < 0.5 ? SPELL_LEVELS[level - 1].words.slice(0, 10) : []);
    list = [];
    const used = new Set();
    while (list.length < G.n && used.size < pool.length) {
      const w = pickWeighted(pool.filter((x) => !used.has(x)), (x) => { const s = swords(x); return s.c >= 2 && s.c > s.w ? 0.2 : 1 + s.w; }, r);
      used.add(w); list.push(w);
    }
  }
  list = list.slice(0, G.n);
  const n = list.length;
  const st = { i: 0, score: 0, points: 0, tries: 0, done: false, typed: '', copy: false };
  const useTiles = () => level <= 2 && game !== 'school';
  let tiles = [];

  function speakWord(slow = false) {
    const w = list[st.i]; const s = SENTENCES[w.toLowerCase()];
    say(s ? `${w}. ${s} ${w}.` : `Spell: ${w}.`, 0, slow ? 0.55 : 0.9);
  }
  function next() {
    if (st.i >= n) return finish();
    st.tries = 0; st.done = false; st.typed = ''; st.copy = false;
    const w = list[st.i];
    if (useTiles()) {
      const letters = w.toLowerCase().split('');
      const decoys = shuffle('abcdefghilmnoprstuwy'.split('').filter((ch) => !letters.includes(ch))).slice(0, 3);
      tiles = shuffle(letters.concat(decoys)).map((ch, k) => ({ ch, k, used: false }));
    }
    render(); speakWord();
  }
  function finish() {
    logActivity('spell', n);
    S.spell.total += st.score;
    const up = (game === 'spell' || game === 'daily') && n >= 10 && st.score >= 8 && S.spell.level < MAX_SPELL;
    finishRound({
      subject: 'spell', id: 'spell-' + game, title: G.title, score: st.score, total: n, points: st.points, daily: game === 'daily',
      line: `You spelled ${st.score} out of ${n} words right!`,
      levelMsg: up ? ['Spelling level up!', `Level ${S.spell.level + 1}: ${SPELL_LEVELS[S.spell.level + 1].name}`] : null,
      after: () => {
        if (game === 'spell' || game === 'daily') { if (up) S.spell.level++; else if (st.score <= 4 && S.spell.level > 1) S.spell.level--; }
      },
      again: ['spellplay', game], back: game === 'daily' ? ['home'] : ['spelling']
    });
  }
  function render(fb = '') {
    const w = list[st.i];
    const pct = (st.i / n) * 100;
    const input = useTiles() && !st.copy
      ? `<div class="answer-box word ${st.done ? 'right' : ''}" id="ansBox" aria-live="polite">${esc(st.typed) || '<span class="muted">tap the letters</span>'}</div>
         <div class="tiles">${tiles.map((t) => `<button type="button" data-tile="${t.k}" ${t.used || st.done ? 'disabled' : ''}>${esc(t.ch)}</button>`).join('')}<button type="button" data-tile="del" aria-label="Delete" ${st.done ? 'disabled' : ''}>${ICON.backspace}</button></div>
         <button type="button" class="btn blue wide" id="checkBtn" ${st.done ? 'disabled' : ''}>Check</button>`
      : `<form class="typeform" id="typeForm" autocomplete="off"><label class="sr" for="typeIn">Your spelling</label>
          <input id="typeIn" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${st.copy ? 'Copy it here…' : 'Type the word…'}" enterkeyhint="go" ${st.done ? 'disabled' : ''}>
          <button type="submit" class="btn blue" ${st.done ? 'disabled' : ''}>Check</button></form>`;
    app.innerHTML = `${quitBar(pct, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">Listen and spell</h1>
    <div class="stage" style="min-height:170px;flex-direction:column;gap:14px">
      <span class="count">${st.i + 1} of ${n}</span>
      ${st.copy ? `<div class="sum fred" style="font-size:40px">${esc(w)}</div><div class="small muted">Type it once to help you remember.</div>` : `<button type="button" class="hear" id="hear">${ICON.speaker('#fff', 40)}<span>Hear the word</span></button>`}
      <button type="button" class="btn white" id="slow" style="min-height:44px;font-size:15px;border:3px solid var(--line)">Say it slowly</button>
    </div>
    ${input}
    <div id="hint" class="hint">${st.hint || ''}</div>
    <div id="fb">${fb}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go(game === 'daily' ? 'home' : 'spelling'));
    const h = app.querySelector('#hear'); if (h) h.addEventListener('click', () => speakWord());
    app.querySelector('#slow').addEventListener('click', () => speakWord(true));
    app.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => tileTap(b.dataset.tile)));
    const cb = app.querySelector('#checkBtn'); if (cb) cb.addEventListener('click', () => check(st.typed));
    const f = app.querySelector('#typeForm');
    if (f) { f.addEventListener('submit', (e) => { e.preventDefault(); check(app.querySelector('#typeIn').value); }); if (!st.done) setTimeout(() => { const i = app.querySelector('#typeIn'); if (i) i.focus(); }, 50); }
  }
  function tileTap(k) {
    if (st.done) return;
    sfx.tap();
    if (k === 'del') { const last = st.order && st.order.pop(); if (last !== undefined) { tiles[last].used = false; st.typed = st.typed.slice(0, -1); } }
    else { const t = tiles[+k]; if (t.used) return; t.used = true; st.order = st.order || []; st.order.push(+k); st.typed += t.ch; }
    render(app.querySelector('#fb').innerHTML);
  }
  function clue(guess, w) {
    const g = guess.toLowerCase(), t = w.toLowerCase();
    return t.split('').map((ch, i) => (g[i] === ch ? `<b class="ok">${esc(w[i])}</b>` : '<b class="miss">_</b>')).join('');
  }
  function check(val) {
    if (st.done) return;
    const w = list[st.i]; const v = String(val || '').trim();
    if (!v) return;
    const rec = S.spell.words[w] = S.spell.words[w] || { c: 0, w: 0 };
    if (v.toLowerCase() === w.toLowerCase()) {
      st.done = true; st.hint = '';
      if (st.copy) { say('Great! Now you know it.'); render(feedbackGood('Great remembering!', `${esc(w)} is in your tricky words now.`)); bindNext(() => { st.i++; next(); }); return; }
      const first = st.tries === 0;
      if (first) { st.score++; st.points++; rec.c++; }
      save(); sfx.right();
      const p = first ? praise() : 'You got it!'; say(p);
      render(feedbackGood(p, `<b>${esc(w)}</b>${first ? ' · +10 XP' : ''}`));
      bindNext(() => { st.i++; next(); });
      return;
    }
    if (st.copy) { sfx.wrong(); say('Look carefully and copy it.'); return; }
    st.tries++; if (st.tries === 1) { rec.w++; save(); }
    sfx.wrong();
    if (st.tries === 1) {
      const m = retry(); say(m);
      st.hint = `Green letters are right: <span class="mono">${clue(v, w)}</span>`;
      if (useTiles()) { tiles.forEach((t) => { t.used = false; }); st.typed = ''; st.order = []; }
      render(feedbackBad(m.split(/[.!]/)[0] + '!', 'Have another go. Listen again.'));
    } else {
      say(`It is spelled ${w.split('').join(', ')}. Type it once to remember it.`, 0, 0.8);
      st.copy = true; st.hint = '';
      render(feedbackBad('Let\'s learn this one', 'Copy the word to help you remember it.'));
    }
  }
  if (!n) { go('spelling'); return; }
  next();
};
