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
/* Polish lists: common words, then the classic spelling traps (ó/u, rz/ż, ch/h). */
const SPELL_LEVELS_PL = [
  null,
  { name: 'Pierwsze słowa', words: 'dom kot pies mama tata las lato zima okno ryba lody auto sok ser nos oko noga ręka woda lampa balon kura koza mleko szkoła mysz kwiat piłka lis sowa babcia dziadek jabłko gęś ząb słoń miś' },
  { name: 'Ó i u', words: 'góra król ołówek wróbel ogórek córka mróz stół wiewiórka pióro sól łóżko wózek ból kółko dół lód nóż ogród samochód but ulica cukier butelka zupa sukienka kubek guzik kurtka lustro tulipan' },
  { name: 'Rz i ż', words: 'rzeka morze drzewo burza krzesło orzech przyjaciel grzyb rzecz marzec talerz jarzębina żaba żółw żyrafa plaża wieża łyżka żółty książka jeż żuk żaglówka żelazko wąż róża' },
  { name: 'Ch i h', words: 'chleb chmura ucho mucha dach chłopiec kuchnia ruch chomik choinka chodnik herbata hamak hałas hulajnoga huśtawka hipopotam helikopter historia hokej hotel humor harcerz' },
  { name: 'Trudniejsze słowa', words: 'pszczoła chrząszcz szczotka źrebię zwierzę wierzba przygoda grzmot kalendarz żołnierz korytarz malarz lekarz kucharz spódnica kłódka łódź jaskółka przedszkole wrzesień październik grzebień góral chrzan hałaśliwy żółtko' },
  { name: 'Mistrz ortografii', words: 'rzeczywiście użyteczny różnorodny wyobraźnia harmonogram horyzont ochrona chorągiew żółtodziób gżegżółka przejście rozwiązanie różowy wzruszenie uprzejmy spółdzielnia porządek wtorek wielbłąd pszenica' }
].map((l) => (l ? { name: l.name, words: l.words.split(' ') } : null));
const spellLv = () => (isPl() ? SPELL_LEVELS_PL : SPELL_LEVELS);
const MAX_SPELL = SPELL_LEVELS.length - 1;
const SENTENCES_PL = {
  morze: 'Latem jedziemy nad morze.', może: 'Może pójdziemy do parku?', góra: 'Wchodzimy na wysoką górę.', król: 'Król mieszka w zamku.', sól: 'Podaj mi sól.', lód: 'Na stawie jest lód.',
  but: 'Zgubiłem jeden but.', rzecz: 'To bardzo ważna rzecz.', wąż: 'Wąż syczy w trawie.', ruch: 'Na ulicy jest duży ruch.', dach: 'Kot siedzi na dachu.', hak: 'Wieszak ma hak.'
};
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
  spell: { title: 'Spell It', titlePl: 'Napisz to', n: 10, desc: 'Gets harder as you get better', descPl: 'Robi się trudniej, gdy idzie ci lepiej' },
  tricky: { title: 'My Tricky Words', titlePl: 'Moje trudne słowa', n: 10, desc: 'Words to practise' },
  school: { title: 'School Words', titlePl: 'Słowa ze szkoły', n: 10, desc: 'From your teacher' },
  daily: { title: "Today's Spelling Challenge", titlePl: 'Dzisiejsze wyzwanie z pisowni', n: 10, seeded: true }
};
const sgTitle = (g) => L(SGAMES[g].title, SGAMES[g].titlePl);
const trickyWords = () => Object.keys(S.spell.words).filter((w) => { const s = swords(w); return s.w > 0 && s.c < s.w + 2; });
const schoolWords = () => (S.parent.school || '').split(/[\s,;]+/).map((w) => w.trim()).filter((w) => /^[\p{L}'-]{2,30}$/u.test(w));

SCREENS.spelling = function () {
  const lv = S.spell.level; const tricky = trickyWords(), school = schoolWords();
  app.innerHTML = `${topbar(L('Spelling', 'Pisownia'), 'home', `<span class="chip">${L('Level', 'Poziom')} ${lv}</span>`)}
  <section class="card"><div class="row between small" style="font-weight:800"><span>${L('Level', 'Poziom')} ${lv} ${L('of', 'z')} ${MAX_SPELL}: ${spellLv()[lv].name}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${(lv / MAX_SPELL) * 100}%;background:#1E8A50"></span></div>
    <div class="small muted" style="margin-top:6px">${L(`Get 8 or more right in Spell It to go up a level. ${S.spell.total} words spelled so far.`, `Zdobądź 8 lub więcej punktów w grze Napisz to, żeby wejść poziom wyżej. Poprawnie napisane słowa: ${S.spell.total}.`)}</div></section>
  <section class="games" aria-label="${L('Spelling games', 'Gry z pisowni')}">
    <button type="button" class="tile" data-game="spell" style="border-color:#1E8A50"><span class="art" style="background:#DDF3E6">${ICON.speaker('#1E8A50', 32)}<span class="fred" style="font-size:22px;font-weight:700;color:#1E6B40">${L('b_e_c…', 'ż_ł_w…')}</span></span><span class="name">${sgTitle('spell')}</span><span class="sub">${L(SGAMES.spell.desc, SGAMES.spell.descPl)} · ${bestStars('spell-spell')}</span></button>
    <button type="button" class="tile" data-game="tricky" ${tricky.length ? '' : 'disabled'}><span class="art" style="background:#FFE9EA">${ICON.pencil('#C8323A')}<span class="fred" style="font-size:24px;font-weight:700;color:#A8262E">${tricky.length}</span></span><span class="name">${sgTitle('tricky')}</span><span class="sub">${tricky.length ? tricky.length + L(' to practise', ' do ćwiczenia') : L('None yet. Great!', 'Jeszcze żadnych. Super!')}</span></button>
    <button type="button" class="tile" data-game="school" ${school.length ? '' : 'disabled'}><span class="art" style="background:#FFF6DC">${ICON.pencil('#B07A00')}</span><span class="name">${sgTitle('school')}</span><span class="sub">${school.length ? school.length + ' ' + L('words', plPlural(school.length, 'słowo', 'słowa', 'słów')) : L('A grown-up can add these', 'Dorosły może je dodać')}</span></button>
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
    const LV = spellLv();
    const pool = LV[level].words.concat(level > 1 && r() < 0.5 ? LV[level - 1].words.slice(0, 10) : []);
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
    const w = list[st.i]; const s = (isPl() ? SENTENCES_PL : SENTENCES)[w.toLowerCase()];
    say(s ? `${w}. ${s} ${w}.` : L(`Spell: ${w}.`, `Napisz: ${w}.`), 0, slow ? 0.55 : 0.9);
  }
  function next() {
    if (st.i >= n) return finish();
    st.tries = 0; st.done = false; st.typed = ''; st.copy = false;
    const w = list[st.i];
    if (useTiles()) {
      const letters = w.toLowerCase().split('');
      let decoys;
      if (isPl()) {
        // Offer the letter it is usually confused with first: ó/u, ż/rz, h/ch.
        const twin = { 'ó': 'u', u: 'ó', 'ż': 'z', r: 'ż', h: 'c', c: 'h', 'ą': 'o', 'ę': 'e', 'ł': 'l', 'ś': 's', 'ć': 'c', 'ź': 'z', 'ń': 'n' };
        const want = [...new Set(letters.map((ch) => twin[ch]).filter((ch) => ch && !letters.includes(ch)))];
        const rest = shuffle('abcdeęgiklłmnoprsśtuwyz'.split('').filter((ch) => !letters.includes(ch) && !want.includes(ch)));
        decoys = shuffle(want).concat(rest).slice(0, 3);
      } else decoys = shuffle('abcdefghilmnoprstuwy'.split('').filter((ch) => !letters.includes(ch))).slice(0, 3);
      tiles = shuffle(letters.concat(decoys)).map((ch, k) => ({ ch, k, used: false }));
    }
    render(); speakWord();
  }
  function finish() {
    logActivity('spell', n);
    S.spell.total += st.score;
    const up = (game === 'spell' || game === 'daily') && n >= 10 && st.score >= 8 && S.spell.level < MAX_SPELL;
    finishRound({
      subject: 'spell', id: 'spell-' + game, title: sgTitle(game), score: st.score, total: n, points: st.points, daily: game === 'daily',
      line: L(`You spelled ${st.score} out of ${n} words right!`, `Dobrze napisane słowa: ${st.score} z ${n}!`),
      levelMsg: up ? [L('Spelling level up!', 'Nowy poziom z pisowni!'), `${L('Level', 'Poziom')} ${S.spell.level + 1}: ${spellLv()[S.spell.level + 1].name}`] : null,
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
      ? `<div class="answer-box word ${st.done ? 'right' : ''}" id="ansBox" aria-live="polite">${esc(st.typed) || `<span class="muted">${L('tap the letters', 'stuknij w litery')}</span>`}</div>
         <div class="tiles">${tiles.map((t) => `<button type="button" data-tile="${t.k}" ${t.used || st.done ? 'disabled' : ''}>${esc(t.ch)}</button>`).join('')}<button type="button" data-tile="del" aria-label="${L('Delete', 'Usuń')}" ${st.done ? 'disabled' : ''}>${ICON.backspace}</button></div>
         <button type="button" class="btn blue wide" id="checkBtn" ${st.done ? 'disabled' : ''}>${L('Check', 'Sprawdź')}</button>`
      : `<form class="typeform" id="typeForm" autocomplete="off"><label class="sr" for="typeIn">${L('Your spelling', 'Twoja odpowiedź')}</label>
          <input id="typeIn" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${st.copy ? L('Copy it here…', 'Przepisz tutaj…') : L('Type the word…', 'Wpisz słowo…')}" enterkeyhint="go" ${st.done ? 'disabled' : ''}>
          <button type="submit" class="btn blue" ${st.done ? 'disabled' : ''}>${L('Check', 'Sprawdź')}</button></form>
          ${isPl() && !st.done ? `<div class="plkeys" aria-label="Polskie litery">${'ąćęłńóśźż'.split('').map((ch) => `<button type="button" data-pl="${ch}">${ch}</button>`).join('')}</div>` : ''}`;
    app.innerHTML = `${quitBar(pct, `<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <h1 class="prompt">${L('Listen and spell', 'Posłuchaj i napisz')}</h1>
    <div class="stage" style="min-height:170px;flex-direction:column;gap:14px">
      <span class="count">${st.i + 1} ${L('of', 'z')} ${n}</span>
      ${st.copy ? `<div class="sum fred" style="font-size:40px">${esc(w)}</div><div class="small muted">${L('Type it once to help you remember.', 'Przepisz je raz, żeby zapamiętać.')}</div>` : `<button type="button" class="hear" id="hear">${ICON.speaker('#fff', 40)}<span>${L('Hear the word', 'Posłuchaj słowa')}</span></button>`}
      <button type="button" class="btn white" id="slow" style="min-height:44px;font-size:15px;border:3px solid var(--line)">${L('Say it slowly', 'Powiedz powoli')}</button>
    </div>
    ${input}
    <div id="hint" class="hint">${st.hint || ''}</div>
    <div id="fb">${fb}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go(game === 'daily' ? 'home' : 'spelling'));
    const h = app.querySelector('#hear'); if (h) h.addEventListener('click', () => speakWord());
    app.querySelector('#slow').addEventListener('click', () => speakWord(true));
    app.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => tileTap(b.dataset.tile)));
    const cb = app.querySelector('#checkBtn'); if (cb) cb.addEventListener('click', () => check(st.typed));
    app.querySelectorAll('[data-pl]').forEach((b) => b.addEventListener('click', () => { const i = app.querySelector('#typeIn'); if (!i) return; const a = i.selectionStart ?? i.value.length, z = i.selectionEnd ?? a; i.value = i.value.slice(0, a) + b.dataset.pl + i.value.slice(z); i.focus(); i.setSelectionRange(a + 1, a + 1); sfx.tap(); }));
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
      if (st.copy) { say(L('Great! Now you know it.', 'Super! Teraz już to wiesz.')); render(feedbackGood(L('Great remembering!', 'Świetnie zapamiętane!'), L(`${esc(w)} is in your tricky words now.`, `Słowo ${esc(w)} jest teraz w twoich trudnych słowach.`))); bindNext(() => { st.i++; next(); }); return; }
      const first = st.tries === 0;
      if (first) { st.score++; st.points++; rec.c++; }
      save(); sfx.right();
      const p = first ? praise() : L('You got it!', 'Udało się!'); say(p);
      render(feedbackGood(p, `<b>${esc(w)}</b>${first ? ' · +10 XP' : ''}`));
      bindNext(() => { st.i++; next(); });
      return;
    }
    if (st.copy) { sfx.wrong(); say(L('Look carefully and copy it.', 'Popatrz uważnie i przepisz.')); return; }
    st.tries++; if (st.tries === 1) { rec.w++; save(); }
    sfx.wrong();
    if (st.tries === 1) {
      const m = retry(); say(m);
      st.hint = `${L('Green letters are right:', 'Zielone litery są dobrze:')} <span class="mono">${clue(v, w)}</span>`;
      if (useTiles()) { tiles.forEach((t) => { t.used = false; }); st.typed = ''; st.order = []; }
      render(feedbackBad(m.split(/[.!]/)[0] + '!', L('Have another go. Listen again.', 'Spróbuj jeszcze raz. Posłuchaj ponownie.')));
    } else {
      say(L(`It is spelled ${w.split('').join(', ')}. Type it once to remember it.`, `Piszemy: ${w.split('').join(', ')}. Przepisz je raz, żeby zapamiętać.`), 0, 0.8);
      st.copy = true; st.hint = '';
      render(feedbackBad(L('Let\'s learn this one', 'Nauczmy się tego słowa'), L('Copy the word to help you remember it.', 'Przepisz słowo, żeby je zapamiętać.')));
    }
  }
  if (!n) { go('spelling'); return; }
  next();
};
