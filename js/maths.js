/* Maths section: adaptive Maths Mix, Times Tables and Beat the Clock. */
'use strict';

const MATHS_LEVELS = [
  null,
  { name: 'Adding up to 10', pl: 'Dodawanie do 10', gen: (r) => { const a = randInt(0, 9, r), b = randInt(0, 10 - a, r); return q(`${a} + ${b}`, a + b, { dots: [a, b] }); } },
  { name: 'Adding and taking away to 10', pl: 'Dodawanie i odejmowanie do 10', gen: (r) => { if (r() < 0.5) { const a = randInt(1, 9, r), b = randInt(1, 10 - a, r); return q(`${a} + ${b}`, a + b); } const a = randInt(2, 10, r), b = randInt(1, a, r); return q(`${a} − ${b}`, a - b); } },
  { name: 'Adding and taking away to 20', pl: 'Dodawanie i odejmowanie do 20', gen: (r) => { if (r() < 0.5) { const a = randInt(3, 15, r), b = randInt(2, 20 - a, r); return q(`${a} + ${b}`, a + b); } const a = randInt(8, 20, r), b = randInt(2, a - 1, r); return q(`${a} − ${b}`, a - b); } },
  { name: 'Missing numbers', pl: 'Brakujące liczby', gen: (r) => { const t = pick([10, 20, 20, 100], r); if (t === 100) { const a = randInt(1, 9, r) * 10; return q(`${a} + ? = 100`, 100 - a); } const a = randInt(1, t - 1, r); return r() < 0.5 ? q(`${a} + ? = ${t}`, t - a) : q(`? + ${a} = ${t}`, t - a); } },
  { name: 'Two-digit adding and taking away', pl: 'Dodawanie i odejmowanie liczb dwucyfrowych', gen: (r) => { const k = randInt(0, 3, r); if (k === 0) { const a = randInt(11, 89, r), b = randInt(2, 9, r); return q(`${a} + ${b}`, a + b); } if (k === 1) { const a = randInt(20, 99, r), b = randInt(2, 9, r); return q(`${a} − ${b}`, a - b); } if (k === 2) { const a = randInt(11, 60, r), b = randInt(11, 39, r); return q(`${a} + ${b}`, a + b); } const a = randInt(40, 99, r), b = randInt(11, a - 10, r); return q(`${a} − ${b}`, a - b); } },
  { name: '2, 5 and 10 times tables', pl: 'Tabliczka mnożenia przez 2, 5 i 10', gen: (r) => { const a = pick([2, 5, 10], r), b = randInt(1, 12, r); return r() < 0.5 ? q(`${a} × ${b}`, a * b) : q(`${b} × ${a}`, a * b); } },
  { name: '3, 4 and 8 times tables', pl: 'Tabliczka mnożenia przez 3, 4 i 8', gen: (r) => { const a = pick([3, 4, 8, 2, 5], r), b = randInt(2, 12, r); return q(`${a} × ${b}`, a * b); } },
  { name: 'All times tables to 12', pl: 'Cała tabliczka mnożenia do 12', gen: (r) => { const a = randInt(2, 12, r), b = randInt(2, 12, r); return q(`${a} × ${b}`, a * b); } },
  { name: 'Dividing', pl: 'Dzielenie', gen: (r) => { const a = randInt(2, 12, r), b = randInt(2, 12, r); return r() < 0.7 ? q(`${a * b} ÷ ${a}`, b) : q(`${a} × ${b}`, a * b); } },
  { name: 'Bigger multiplying', pl: 'Większe mnożenie', gen: (r) => { const k = randInt(0, 2, r); if (k === 0) { const a = randInt(12, 49, r), b = randInt(2, 9, r); return q(`${a} × ${b}`, a * b); } if (k === 1) { const a = randInt(2, 12, r), b = randInt(2, 9, r) * 10; return q(`${a} × ${b}`, a * b); } const a = randInt(3, 9, r), b = randInt(11, 25, r); return q(`${a * b} ÷ ${a}`, b); } },
  { name: 'Big numbers and fractions', pl: 'Duże liczby i ułamki', gen: (r) => { const k = randInt(0, 3, r); if (k === 0) { const a = randInt(120, 799, r), b = randInt(105, 199, r); return q(`${a} + ${b}`, a + b); } if (k === 1) { const a = randInt(300, 999, r), b = randInt(101, 299, r); return q(`${a} − ${b}`, a - b); } if (k === 2) { const b = randInt(4, 40, r) * 2; return q(L(`Half of ${b}`, `Połowa z ${b}`), b / 2); } const b = randInt(2, 25, r) * 4; return q(L(`A quarter of ${b}`, `Ćwierć z ${b}`), b / 4); } },
  { name: 'Brain busters', pl: 'Łamigłówki', gen: (r) => { const k = randInt(0, 4, r); if (k === 0) { const a = randInt(2, 9, r), b = randInt(2, 9, r), c = randInt(2, 20, r); return q(`${a} × ${b} + ${c}`, a * b + c); } if (k === 1) { const a = randInt(2, 15, r); return q(L(`${a} squared (${a} × ${a})`, `${a} do kwadratu (${a} × ${a})`), a * a); } if (k === 2) { const b = randInt(1, 20, r) * 10; return q(L(`10% of ${b}`, `10% z ${b}`), b / 10); } if (k === 3) { const a = randInt(3, 9, r), b = randInt(3, 9, r), c = randInt(1, a * b - 1, r); return q(`${a} × ${b} − ${c}`, a * b - c); } const a = randInt(2, 9, r), b = randInt(11, 19, r); return q(`${a} × ${b}`, a * b); } }
];
const MAX_MATHS = MATHS_LEVELS.length - 1;
function q(text, answer, extra = {}) {
  const w = isPl() ? [' razy ', ' podzielić przez ', ' minus ', ' plus ', ' ile ', ' równa się ', ' procent '] : [' times ', ' divided by ', ' take away ', ' plus ', ' what ', ' equals ', ' percent '];
  const speak = text.replace(/×/g, w[0]).replace(/÷/g, w[1]).replace(/−/g, w[2]).replace(/\+/g, w[3]).replace(/\?/g, w[4]).replace(/=/g, w[5]).replace(/%/g, w[6]);
  return Object.assign({ text, answer, speak }, extra);
}
const mlName = (lv) => L(MATHS_LEVELS[lv].name, MATHS_LEVELS[lv].pl);
const mgTitle = (g) => L(MGAMES[g].title, MGAMES[g].titlePl);
const mgDesc = (g) => L(MGAMES[g].desc, MGAMES[g].descPl);

const MGAMES = {
  mix: { title: 'Maths Mix', titlePl: 'Mieszanka matematyczna', n: 10, desc: 'Gets harder as you get better', descPl: 'Robi się trudniej, gdy idzie ci lepiej' },
  clock: { title: 'Beat the Clock', titlePl: 'Wyścig z czasem', timed: 60, desc: '60 seconds', descPl: '60 sekund' },
  tables: { title: 'Times Tables', titlePl: 'Tabliczka mnożenia', n: 12, desc: 'Pick a table', descPl: 'Wybierz liczbę' },
  daily: { title: "Today's Maths Challenge", titlePl: 'Dzisiejsze wyzwanie z matematyki', n: 10, seeded: true }
};

SCREENS.maths = function () {
  const lv = S.maths.level;
  const tbl = (n) => { const b = S.maths.tables[n] || 0; return `<button type="button" class="tbl ${b >= 11 ? 'done' : ''}" data-table="${n}" aria-label="${L(n + ' times table', 'mnożenie przez ' + n)}${b ? L(', best ', ', najlepszy wynik ') + b + '/12' : ''}"><b>${n}×</b><span>${b ? b + '/12' : '–'}</span></button>`; };
  app.innerHTML = `${topbar(L('Maths', 'Matematyka'), 'home', `<span class="chip">${L('Level', 'Poziom')} ${lv}</span>`)}
  <section class="card"><div class="row between small" style="font-weight:800"><span>${L('Level', 'Poziom')} ${lv} ${L('of', 'z')} ${MAX_MATHS}: ${mlName(lv)}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${(lv / MAX_MATHS) * 100}%;background:#7B5CFF"></span></div>
    <div class="small muted" style="margin-top:6px">${L('Get 9 or 10 right in Maths Mix to go up a level.', 'Zdobądź 9 lub 10 punktów w Mieszance, żeby wejść poziom wyżej.')}</div></section>
  <section class="games" aria-label="${L('Maths games', 'Gry matematyczne')}">
    <button type="button" class="tile" data-game="mix" style="border-color:#7B5CFF"><span class="art" style="background:#EEE8FF"><span class="fred" style="font-size:26px;font-weight:700;color:#5B3FD9">7 + 5 = ?</span></span><span class="name">${mgTitle('mix')}</span><span class="sub">${mgDesc('mix')} · ${bestStars('maths-mix')}</span></button>
    <button type="button" class="tile" data-game="clock"><span class="art" style="background:#FFF0E0">${ICON.clock}<span class="fred" style="font-size:26px;font-weight:700;color:#B3540A">60s</span></span><span class="name">${mgTitle('clock')}</span><span class="sub">${S.maths.clockBest ? L('Best: ', 'Rekord: ') + S.maths.clockBest : L('Not played yet', 'Jeszcze nie grano')}</span></button>
  </section>
  <section class="card"><div class="fred" style="font-size:20px;font-weight:600;margin-bottom:10px">${mgTitle('tables')}</div>
    <div class="tables">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(tbl).join('')}<button type="button" class="tbl" data-table="0"><b>${L('Mix', 'Mix')}</b><span>${L('all', 'wszystko')}</span></button></div>
    <div class="small muted" style="margin-top:8px">${L('Get 11 or 12 out of 12 to turn a table green.', 'Zdobądź 11 lub 12 na 12, a liczba zrobi się zielona.')}</div></section>
  ${navHtml('home')}`;
  bindNav(); bindBack('home');
  app.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go('mathplay', { game: b.dataset.game }); }));
  app.querySelectorAll('[data-table]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go('mathplay', { game: 'tables', table: +b.dataset.table }); }));
};

SCREENS.mathplay = function ({ game, table }) {
  const G = MGAMES[game];
  const r = G.seeded ? rng(hash(today() + 'maths')) : Math.random;
  const st = { i: 0, score: 0, points: 0, tries: 0, done: false, input: '', timeLeft: G.timed || 0, answered: 0, q: null, level: S.maths.level, run: 0 };
  const n = G.n || 0;
  let tableOrder = null;
  if (game === 'tables') tableOrder = shuffle([...Array(12).keys()].map((k) => k + 1));
  let timer = null;
  const title = game === 'tables' ? (table ? L(`${table} times table`, `Mnożenie przez ${table}`) : L('Times tables mix', 'Tabliczka mnożenia: mix')) : mgTitle(game);

  function makeQ() {
    if (game === 'tables') {
      const b = tableOrder[st.i % 12]; const a = table || randInt(2, 12);
      if (S.maths.level >= 9 && r() < 0.3) return q(`${a * b} ÷ ${a}`, b);
      return r() < 0.5 ? q(`${a} × ${b}`, a * b) : q(`${b} × ${a}`, a * b);
    }
    // In-round challenge: 4 right in a row at his level gives a harder question.
    const lvl = Math.min(MAX_MATHS, st.level + (st.run >= 4 ? 1 : 0));
    const out = MATHS_LEVELS[lvl].gen(r); out.lvl = lvl; return out;
  }
  function next() {
    if (!G.timed && st.i >= n) return finish();
    st.q = makeQ(); st.tries = 0; st.done = false; st.input = '';
    render();
    if (!G.timed) say(st.q.speak);
  }
  function finish() {
    if (timer) clearInterval(timer);
    logActivity('maths', G.timed ? st.answered : n);
    S.maths.total += st.score;
    let levelMsg = null;
    const total = G.timed ? st.answered : n;
    finishRound({
      subject: 'maths', id: 'maths-' + game, title, score: st.score, total, points: st.points, daily: game === 'daily',
      timed: G.timed ? [8, 16] : null,
      line: G.timed ? L(`You answered ${st.score} sums in 60 seconds!`, `Rozwiązano ${st.score} ${plPlural(st.score, 'działanie', 'działania', 'działań')} w 60 sekund!`) : L(`You got ${st.score} out of ${n} right!`, `Dobrze: ${st.score} z ${n}!`),
      after: () => {
        if (game === 'mix' || game === 'daily') {
          if (st.score >= 9 && S.maths.level < MAX_MATHS) { S.maths.level++; }
          else if (st.score <= 5 && S.maths.level > 1) { S.maths.level--; }
        }
        if (game === 'tables' && table) S.maths.tables[table] = Math.max(S.maths.tables[table] || 0, st.score);
        if (G.timed && st.score > S.maths.clockBest) S.maths.clockBest = st.score;
      },
      levelMsg: (game === 'mix' || game === 'daily') && st.score >= 9 && S.maths.level < MAX_MATHS ? [L('Maths level up!', 'Nowy poziom z matematyki!'), `${L('Level', 'Poziom')} ${S.maths.level + 1}: ${mlName(S.maths.level + 1)}`] : levelMsg,
      again: ['mathplay', { game, table }], back: game === 'daily' ? ['home'] : ['maths']
    });
  }
  cleanup = () => { if (timer) clearInterval(timer); document.removeEventListener('keydown', onKey); };

  function render(fb = '') {
    const pct = G.timed ? (st.timeLeft / G.timed) * 100 : (st.i / n) * 100;
    const dots = st.q.dots ? `<div class="dots" aria-hidden="true">${'<i></i>'.repeat(st.q.dots[0])}<b>+</b>${'<i class="b"></i>'.repeat(st.q.dots[1])}</div>` : '';
    app.innerHTML = `${quitBar(pct, `${G.timed ? `<span class="timer" id="timeLeft">${st.timeLeft}s</span>` : ''}<span class="chip">${ICON.star(18)}${st.score}</span>`)}
    <div class="stage maths-stage">
      ${G.timed ? `<span class="count">${st.score} ${L('right', 'dobrze')}</span>` : `<span class="count">${st.i + 1} ${L('of', 'z')} ${n}</span>`}
      <button type="button" class="say corner-say" id="sayQ" aria-label="${L('Hear the question', 'Posłuchaj pytania')}">${ICON.speaker()}</button>
      <div class="sum fred" aria-live="polite">${esc(st.q.text.includes('?') ? st.q.text : st.q.text + ' =')}</div>
      ${dots}
      <div class="answer-box ${st.done ? 'right' : ''}" id="ansBox" aria-label="${L('Your answer', 'Twoja odpowiedź')}">${esc(st.input) || '<span class="muted">?</span>'}</div>
    </div>
    ${numpad('pad')}
    <button type="button" class="btn blue wide" id="checkBtn" ${st.done ? 'disabled' : ''}>${L('Check', 'Sprawdź')}</button>
    <div id="fb">${fb}</div>`;
    app.querySelector('#quit').addEventListener('click', () => go(game === 'daily' ? 'home' : 'maths'));
    app.querySelector('#sayQ').addEventListener('click', () => say(st.q.speak));
    app.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => key(b.dataset.key)));
    app.querySelector('#checkBtn').addEventListener('click', check);
  }
  function key(k) {
    if (st.done) return;
    if (k === 'del') st.input = st.input.slice(0, -1);
    else if (st.input.length < 6) st.input += k;
    sfx.tap();
    const box = app.querySelector('#ansBox'); box.innerHTML = esc(st.input) || '<span class="muted">?</span>';
  }
  function onKey(e) {
    if (screen !== 'mathplay') return;
    if (/^[0-9]$/.test(e.key)) { key(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { key('del'); e.preventDefault(); }
    else if (e.key === 'Enter') { if (st.done) { const nb = app.querySelector('#nextBtn'); if (nb) nb.click(); } else check(); e.preventDefault(); }
  }
  document.addEventListener('keydown', onKey);
  function check() {
    if (st.done || st.input === '') return;
    const v = parseInt(st.input, 10);
    if (G.timed) {
      st.answered++;
      if (v === st.q.answer) { st.score++; st.points++; sfx.right(); }
      else { sfx.wrong(); }
      next(); return;
    }
    if (v === st.q.answer) {
      st.done = true;
      const first = st.tries === 0;
      if (first) { st.score++; st.points++; st.run++; } else st.run = 0;
      sfx.right();
      const p = first ? praise() : L('You got it!', 'Udało się!');
      say(p);
      render(feedbackGood(p, `${esc(st.q.text.replace('?', st.q.answer))}${st.q.text.includes('?') ? '' : ' = ' + st.q.answer}${first ? ' · +10 XP' : ''}`));
      bindNext(() => { st.i++; next(); });
    } else {
      st.tries++; st.run = 0;
      sfx.wrong();
      if (st.tries === 1) {
        const m = retry(); say(m);
        st.input = '';
        const hint = st.q.answer > v ? L('Try a bigger number.', 'Spróbuj większej liczby.') : L('Try a smaller number.', 'Spróbuj mniejszej liczby.');
        render(feedbackBad(m.split(/[.!]/)[0] + '!', L('Have another go. ', 'Spróbuj jeszcze raz. ') + hint));
        app.querySelector('#ansBox').classList.add('wob');
      } else {
        st.done = true;
        say(L(`The answer is ${st.q.answer}. You will get it next time!`, `Odpowiedź to ${st.q.answer}. Następnym razem się uda!`));
        render(`<div class="feedback bad pop">${ICON.sad}<div class="grow"><div class="t">${L('The answer is', 'Odpowiedź to')} ${st.q.answer}</div><div class="s muted">${esc(st.q.text.replace('?', st.q.answer))}${st.q.text.includes('?') ? '' : ' = ' + st.q.answer}</div></div><button type="button" class="btn" id="nextBtn">${L('Next', 'Dalej')}</button></div>`);
        bindNext(() => { st.i++; next(); });
      }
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
    say(L('Ready, steady, go!', 'Do biegu, gotowi, start!'));
  }
  next();
};
