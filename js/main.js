/* Home, minutes wallet, vouchers, grown-ups page, badges, settings and start-up. */
'use strict';

const SUBJECTS = {
  flags: { name: 'Flags', pl: 'Flagi', color: '#2F6BFF', soft: '#E6F0FF', screen: 'flags', daily: () => go('flagplay', 'daily') },
  maths: { name: 'Maths', pl: 'Matematyka', color: '#7B5CFF', soft: '#EEE8FF', screen: 'maths', daily: () => go('mathplay', { game: 'daily' }) },
  spell: { name: 'Spelling', pl: 'Pisownia', color: '#1E8A50', soft: '#DDF3E6', screen: 'spelling', daily: () => go('spellplay', 'daily') },
  zoom: { name: 'Mystery Zoom', pl: 'Tajemnicze zbliżenie', color: '#E05A00', soft: '#FFF0E0', screen: 'zoom', daily: () => go('zoomplay', 'daily') },
  cars: { name: 'Cars', pl: 'Samochody', color: '#C8323A', soft: '#FFE9EA', screen: 'cars', daily: () => go('carplay', 'daily') },
  stars: { name: 'Stars', pl: 'Gwiazdy', color: '#3B3F9E', soft: '#1C2150', screen: 'stars', daily: () => go('starplay', 'daily') }
};
const sname = (s) => L(s.name, s.pl);
const dailySubject = () => { const subs = ['flags', 'maths', 'spell', 'zoom', 'cars', 'stars'].filter((s) => s !== 'cars' || CARS_ON); return subs[Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5) % subs.length]; };

/* ---------- home ---------- */
SCREENS.home = function () {
  const li = levelInfo(S.xp);
  const ds = dailySubject(); const D = SUBJECTS[ds];
  const done = S.dailyDone === today();
  const card = (id, art, sub) => { const s = SUBJECTS[id]; return `<button type="button" class="section-card" data-sec="${id}" style="--c:${s.color};--soft:${s.soft}"><span class="art">${art}</span><span class="name">${sname(s)}</span><span class="sub">${sub}</span></button>`; };
  const fl = (c) => `<img class="flag" src="${flagSrc(c)}" alt="" style="width:44px;height:33px">`;
  app.innerHTML = `
  <header class="row between">
    <div class="row">
      <button type="button" class="avatar" id="avatarBtn" aria-label="${L('Change photo and settings', 'Zmień zdjęcie i ustawienia')}" style="${S.photo ? `background-image:url('${S.photo}')` : ''}">${S.photo ? '' : esc(kidName().charAt(0).toUpperCase())}</button>
      <div><div class="small muted">${L('Hi', 'Cześć,')} ${esc(kidName())}!</div><h1 class="title">${esc(appTitle())}</h1></div>
    </div>
    <div class="row" style="gap:6px">
      <span class="chip" title="${L('Days in a row', 'Dni z rzędu')}">${ICON.fire()}${streak()}</span>
      <button type="button" class="chip mins" id="walletChip" aria-label="${S.wallet.balance} ${minWord(S.wallet.balance)}">${ICON.clockIcon('#1E8A50', 18)}${S.wallet.balance} min</button>
    </div>
  </header>
  <section class="card" aria-label="${L('Your level', 'Twój poziom')}">
    <div class="row between small" style="font-weight:800"><span>${L('Level', 'Poziom')} ${li.lvl} · ${li.title}</span><span class="muted">${li.next ? S.xp + ' / ' + li.next + ' XP' : S.xp + ' XP'}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${Math.round(li.pct * 100)}%"></span></div>
  </section>
  <button type="button" class="daily ${done ? 'done' : ''}" id="dailyBtn" style="${done ? '' : `background:${D.color}`}">
    <span class="daily-icon">${done ? ICON.star(48) : ICON.bolt(48)}</span>
    <span><span class="caps" style="color:#FFE7A3">${L("Today's challenge", 'Wyzwanie dnia')}: ${sname(D)}</span><br>
    <span class="fred" style="font-size:20px;font-weight:600">${done ? L('Done! New one tomorrow', 'Zrobione! Jutro nowe') : L('10 questions. +3 bonus minutes!', '10 pytań. +3 minuty bonusu!')}</span><br>
    <span class="go">${done ? L('Play again', 'Zagraj znowu') : L('Play', 'Graj')}</span></span>
  </button>
  <section class="sections" aria-label="${L('Subjects', 'Przedmioty')}">
    ${card('flags', `${fl('gb')}${fl('jp')}`, (() => { const t = typeof totalLearned === 'function' ? totalLearned() : 0; return L(`${t} flags learned`, `Poznane flagi: ${t}`); })())}
    ${card('maths', '<span class="fred" style="font-size:30px;font-weight:700;color:#5B3FD9">7×8</span>', `${L('Level', 'Poziom')} ${S.maths.level}: ${mlName(S.maths.level)}`)}
    ${card('spell', `<span class="fred" style="font-size:28px;font-weight:700;color:#1E6B40">a b c</span>`, `${L('Level', 'Poziom')} ${S.spell.level}: ${spellLv()[S.spell.level].name}`)}
    ${card('zoom', ICON.zoom('#E05A00', 46), (() => { const t = Object.values(S.zoom.stats).filter((s) => s.c >= 1).length; return L(`${t} spotted`, `Rozpoznane: ${t}`); })())}
    ${CARS_ON ? card('cars', ICON_CAR('#C8323A', 58), `${L('Level', 'Poziom')} ${S.cars.level}: ${carLvName(S.cars.level)}`) : ''}
    ${card('stars', `${ICON_STAR('#FFC83D', 34)}${ICON_STAR('#fff', 20)}${ICON_STAR('#9FB4FF', 26)}`, `${L('Level', 'Poziom')} ${S.sky.level}: ${skyLvName(S.sky.level)}`)}
  </section>
  ${navHtml('home')}`;
  bindNav();
  app.querySelector('#avatarBtn').addEventListener('click', () => go('settings'));
  app.querySelector('#walletChip').addEventListener('click', () => go('wallet'));
  app.querySelector('#dailyBtn').addEventListener('click', () => { sfx.tap(); D.daily(); });
  app.querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go(SUBJECTS[b.dataset.sec].screen); }));
};

/* ---------- minutes wallet ---------- */
SCREENS.wallet = function () {
  const w = S.wallet, P = S.parent;
  const amounts = [10, 15, 30, 60];
  const fmt = (t) => new Date(t).toLocaleDateString(isPl() ? 'pl-PL' : undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  app.innerHTML = `<div class="topbar"><h1 class="title">${L('My minutes', 'Moje minuty')}</h1></div>
  <section class="wallet-card">
    <div class="caps" style="color:#CFF5DD">${L('Saved up', 'Zaoszczędzone')}</div>
    <div class="fred balance">${w.balance}<span> min</span></div>
    <div class="small">${L(`Today: ${earnedToday()} of ${P.cap} minutes earned`, `Dzisiaj zdobyte: ${earnedToday()} z ${P.cap} min`)}</div>
    <div class="bar" style="margin-top:8px;background:rgba(255,255,255,.3)"><span style="width:${Math.min(100, (earnedToday() / P.cap) * 100)}%;background:#FFC83D"></span></div>
  </section>
  <section class="card">
    <div class="fred" style="font-size:20px;font-weight:600">${L('How to earn', 'Jak zdobywać minuty')}</div>
    <div class="small muted" style="margin-top:4px">${L(`Every ${P.rate} right answers = 1 minute. Today's challenge = 3 bonus minutes. 3 stars = 1 bonus minute. Hard games like Type It and Mystery Zoom earn faster!`, `Każde ${P.rate} dobrych odpowiedzi = 1 minuta. Wyzwanie dnia = 3 minuty bonusu. 3 gwiazdki = 1 minuta bonusu. Trudne gry, jak Wpisz nazwę i Tajemnicze zbliżenie, dają minuty szybciej!`)}</div>
  </section>
  <section class="card">
    <div class="fred" style="font-size:20px;font-weight:600;margin-bottom:10px">${L('Swap minutes for screen time', 'Wymień minuty na czas przed ekranem')}</div>
    <div class="spend">${amounts.map((a) => `<button type="button" class="btn ${w.balance >= a ? '' : 'white'}" data-spend="${a}" ${w.balance >= a ? '' : 'disabled'}>${ICON.ticket()} ${a} min</button>`).join('')}</div>
    <div class="small muted" style="margin-top:8px">${L('A grown-up types the PIN to say yes.', 'Dorosły wpisuje PIN, żeby się zgodzić.')}</div>
  </section>
  <section class="card">
    <div class="fred" style="font-size:18px;font-weight:600;margin-bottom:6px">${L('History', 'Historia')}</div>
    ${w.log.length ? `<ul class="log">${w.log.slice(0, 12).map((l) => `<li><span>${fmt(l.t)} · ${esc(l.note || (l.type === 'spend' ? L('Screen time', 'Czas przed ekranem') : L('Earned', 'Zdobyte')))}</span><b style="color:${l.min > 0 && l.type !== 'spend' ? '#1E8A50' : '#A8262E'}">${l.type === 'spend' ? '−' : l.min >= 0 ? '+' : '−'}${Math.abs(l.min)}</b></li>`).join('')}</ul>` : `<div class="small muted">${L('Play a game to earn your first minutes!', 'Zagraj, żeby zdobyć pierwsze minuty!')}</div>`}
  </section>
  ${navHtml('wallet')}`;
  bindNav();
  app.querySelectorAll('[data-spend]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); go('voucher', +b.dataset.spend); }));
};

async function pinHash(pin) {
  const data = new TextEncoder().encode('oliver-genius:' + pin);
  if (window.crypto && crypto.subtle) { const buf = await crypto.subtle.digest('SHA-256', data); return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join(''); }
  return 'h' + hash('oliver-genius:' + pin);
}
/* A 4-digit PIN entry. onDone(pin) returns true to accept, false to shake and clear. */
function pinPad(container, onDone) {
  let pin = '';
  const draw = (bad) => {
    container.innerHTML = `<div class="pindots ${bad ? 'wob' : ''}" aria-label="${pin.length} ${L('of 4 digits', 'z 4 cyfr')}">${[0, 1, 2, 3].map((i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>${numpad('pinpad')}`;
    container.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', async () => {
      const k = b.dataset.key;
      if (k === 'del') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
      sfx.tap();
      if (pin.length === 4) { const ok = await onDone(pin); if (!ok) { pin = ''; sfx.wrong(); draw(true); return; } return; }
      draw();
    }));
  };
  draw();
}

SCREENS.voucher = function (amount) {
  const code = Math.random().toString(36).slice(2, 7).toUpperCase();
  if (!S.parent.pin) {
    app.innerHTML = `${topbar(L('Screen time voucher', 'Bon na czas przed ekranem'), 'wallet')}
    <div class="card"><div class="fred" style="font-size:22px;font-weight:600">${L('A grown-up needs to set a PIN first', 'Najpierw dorosły musi ustawić PIN')}</div><div class="small muted" style="margin-top:6px">${L('Open Grown-ups, choose a 4-digit PIN, then come back here.', 'Otwórz zakładkę Dorośli, wybierz 4-cyfrowy PIN i wróć tutaj.')}</div></div>
    <button type="button" class="btn blue wide" id="toParent">${L('Go to Grown-ups', 'Przejdź do zakładki Dorośli')}</button>`;
    bindBack('wallet'); app.querySelector('#toParent').addEventListener('click', () => go('parent'));
    return;
  }
  app.innerHTML = `${topbar(L('Screen time voucher', 'Bon na czas przed ekranem'), 'wallet')}
  <section class="voucher pop">
    <div class="caps">${L(`${esc(appTitle())} voucher`, `Bon ${esc(appTitle())}`)}</div>
    <div class="fred v-amt">${amount} ${minWord(amount)}</div>
    <div>${L('of extra screen time for', 'dodatkowego czasu przed ekranem dla')} <b>${esc(kidName())}</b></div>
    <div class="small">${new Date().toLocaleDateString(isPl() ? 'pl-PL' : undefined, { weekday: 'long', day: 'numeric', month: 'long' })} · ${L('Code', 'Kod')} ${code}</div>
  </section>
  <div class="card" style="text-align:center"><div class="fred" style="font-size:20px;font-weight:600">${L('Grown-up: type your PIN to say yes', 'Dorosły: wpisz PIN, żeby się zgodzić')}</div><div id="pinArea" style="margin-top:12px"></div></div>`;
  bindBack('wallet');
  say(L(`Show this to a grown-up. ${amount} minutes of screen time.`, `Pokaż to dorosłemu. ${amount} ${minWord(amount)} przed ekranem.`));
  pinPad(app.querySelector('#pinArea'), async (pin) => {
    if ((await pinHash(pin)) !== S.parent.pin) return false;
    S.wallet.balance -= amount;
    S.wallet.log.unshift({ t: Date.now(), type: 'spend', min: amount, note: `${L('Screen time voucher', 'Bon na czas przed ekranem')} ${code}` });
    save(); sfx.fanfare(); confetti();
    say(L(`Approved! Enjoy your ${amount} minutes, ${kidName()}!`, `Zatwierdzone! Miłej zabawy, ${kidName()}!`));
    app.innerHTML = `<div class="confetti-space"></div><section class="voucher approved pop">
      <div class="caps">${L('Approved', 'Zatwierdzone')}</div><div class="fred v-amt">${amount} ${minWord(amount)}</div><div>${L('Enjoy', 'Miłej zabawy')}, ${esc(kidName())}!</div><div class="small">${L('Code', 'Kod')} ${code}</div></section>
      <div class="card"><div class="fred" style="font-size:18px;font-weight:600">${L('For the grown-up', 'Dla dorosłego')}</div>
      <div class="small muted" style="margin-top:6px">${L('Now add the time on his device. iPhone or iPad: approve his "Ask For More Time" request, or go to Settings, Screen Time, App Limits. Android: open Family Link and give bonus time.', 'Teraz dodaj czas na urządzeniu dziecka. iPhone lub iPad: zatwierdź prośbę „Poproś o więcej czasu” albo wejdź w Ustawienia, Czas przed ekranem, Limity aplikacji. Android: otwórz Family Link i dodaj dodatkowy czas.')}</div></div>
      <button type="button" class="btn wide" id="done">${L('Done', 'Gotowe')}</button>`;
    app.querySelector('#done').addEventListener('click', () => go('wallet'));
    return true;
  });
};

/* ---------- grown-ups ---------- */
let parentUnlocked = false;
SCREENS.parent = function () {
  if (!S.parent.pin) {
    let first = null;
    app.innerHTML = `<div class="topbar"><h1 class="title">${L('Grown-ups', 'Dorośli')}</h1></div>
    <div class="card"><div class="fred" style="font-size:20px;font-weight:600" id="pinMsg">${L('Choose a 4-digit PIN', 'Wybierz 4-cyfrowy PIN')}</div>
    <div class="small muted" style="margin-top:4px">${L(`You'll use it to approve screen time vouchers and change settings. Keep it secret from ${esc(kidName())}!`, `Posłuży do zatwierdzania bonów i zmiany ustawień. Nie zdradzaj go: ${esc(kidName())} nie może go znać!`)}</div><div id="pinArea" style="margin-top:12px"></div></div>
    ${navHtml('parent')}`;
    bindNav();
    pinPad(app.querySelector('#pinArea'), async (pin) => {
      if (!first) { first = pin; app.querySelector('#pinMsg').textContent = L('Type it again to check', 'Wpisz go jeszcze raz'); return false; }
      if (pin !== first) { first = null; app.querySelector('#pinMsg').textContent = L("They didn't match. Choose a PIN", 'Nie pasują do siebie. Wybierz PIN'); return false; }
      S.parent.pin = await pinHash(pin); save(); parentUnlocked = true; sfx.right(); SCREENS.parent(); return true;
    });
    return;
  }
  if (!parentUnlocked) {
    app.innerHTML = `<div class="topbar"><h1 class="title">${L('Grown-ups', 'Dorośli')}</h1></div>
    <div class="card" style="text-align:center"><div class="fred" style="font-size:20px;font-weight:600">${L('Type your PIN', 'Wpisz PIN')}</div><div id="pinArea" style="margin-top:12px"></div></div>
    ${navHtml('parent')}`;
    bindNav();
    pinPad(app.querySelector('#pinArea'), async (pin) => { if ((await pinHash(pin)) !== S.parent.pin) return false; parentUnlocked = true; SCREENS.parent(); return true; });
    return;
  }
  const days = []; const d = new Date();
  for (let k = 0; k < 7; k++) { days.push(dayKey(d)); d.setDate(d.getDate() - 1); }
  const spentOn = (k) => S.wallet.log.filter((l) => l.type === 'spend' && dayKey(new Date(l.t)) === k).reduce((a, l) => a + l.min, 0);
  const rows = days.map((k) => { const a = S.activity[k] || {}; const label = new Date(k + 'T12:00').toLocaleDateString(isPl() ? 'pl-PL' : undefined, { weekday: 'short', day: 'numeric' }); return `<tr><th scope="row">${label}</th><td>${a.flags || 0}</td><td>${a.maths || 0}</td><td>${a.spell || 0}</td><td>${a.zoom || 0}</td><td>${a.cars || 0}</td><td>${a.stars || 0}</td><td>${S.wallet.byDay[k] || 0}</td><td>${spentOn(k)}</td></tr>`; }).join('');
  const stepper = (id, label, val, unit = '') => `<div class="toggle"><span>${label}</span><span class="stepper"><button type="button" class="iconbtn" data-step="${id}" data-d="-1" aria-label="${L('Less', 'Mniej')}">−</button><b id="${id}Val">${val}${unit}</b><button type="button" class="iconbtn" data-step="${id}" data-d="1" aria-label="${L('More', 'Więcej')}">+</button></span></div>`;
  let confirmReset = false;
  app.innerHTML = `<div class="topbar"><h1 class="title grow">${L('Grown-ups', 'Dorośli')}</h1><button type="button" class="btn white" id="lock" style="min-height:44px;font-size:15px">${L('Lock', 'Zablokuj')}</button></div>
  <section class="card"><div class="fred" style="font-size:20px;font-weight:600;margin-bottom:8px">${L('Last 7 days', 'Ostatnie 7 dni')}</div>
    <div class="tablewrap"><table class="report"><thead><tr><th scope="col">${L('Day', 'Dzień')}</th><th scope="col">${L('Flags', 'Flagi')}</th><th scope="col">${L('Maths', 'Mat.')}</th><th scope="col">${L('Spell', 'Pis.')}</th><th scope="col">${L('Zoom', 'Zbl.')}</th><th scope="col">${L('Cars', 'Auta')}</th><th scope="col">${L('Stars', 'Gw.')}</th><th scope="col">Min +</th><th scope="col">Min −</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="small muted" style="margin-top:6px">${L('Questions answered each day, minutes earned and minutes spent. Balance now:', 'Odpowiedzi każdego dnia, zdobyte i wydane minuty. Stan konta:')} <b>${S.wallet.balance} min</b>.</div></section>
  <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="fred" style="font-size:20px;font-weight:600">${L('Minutes rules', 'Zasady minut')}</div>
    ${stepper('cap', L('Most minutes he can earn a day', 'Najwięcej minut do zdobycia dziennie'), S.parent.cap, ' min')}
    ${stepper('rate', L('Right answers for 1 minute', 'Dobre odpowiedzi za 1 minutę'), S.parent.rate)}
    <div class="toggle"><span>${L('Add or take away minutes', 'Dodaj lub odejmij minuty')}</span><span class="stepper"><button type="button" class="btn white" data-adj="-5" style="min-height:44px">−5</button><button type="button" class="btn white" data-adj="5" style="min-height:44px">+5</button></span></div></section>
  <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="fred" style="font-size:20px;font-weight:600">${L('Levels', 'Poziomy')}</div>
    <div class="small muted">${L('These go up and down by themselves as he plays. You can set them here too.', 'Zmieniają się same podczas gry. Możesz je też ustawić tutaj.')}</div>
    ${stepper('mlev', L('Maths level', 'Poziom matematyki'), S.maths.level)}
    <div class="small muted" id="mlevName">${mlName(S.maths.level)}</div>
    ${stepper('slev', L('Spelling level', 'Poziom pisowni'), S.spell.level)}
    <div class="small muted" id="slevName">${spellLv()[S.spell.level].name}</div></section>
  <section class="card" style="display:flex;flex-direction:column;gap:8px"><label class="field" for="school">${L('School spelling words', 'Słowa ze szkoły')}</label>
    <div class="small muted">${L("Paste this week's words, separated by spaces or new lines. They appear in Spelling as School Words.", 'Wklej słowa z tego tygodnia, oddzielone spacjami lub nowymi liniami. Pojawią się w Pisowni jako Słowa ze szkoły.')}</div>
    <textarea id="school" rows="4">${esc(S.parent.school || '')}</textarea>
    <button type="button" class="btn blue" id="saveSchool">${L('Save words', 'Zapisz słowa')}</button><span class="small" id="schoolMsg" aria-live="polite"></span></section>
  <section class="card" style="display:flex;flex-direction:column;gap:8px">
    <button type="button" class="btn white" id="newPin" style="border:3px solid var(--line)">${L('Change PIN', 'Zmień PIN')}</button>
    <button type="button" class="btn white" id="reset" style="color:#A8262E;border:3px solid #F2545B">${L('Reset all progress', 'Wyczyść wszystkie postępy')}</button>
    <div class="small muted">${L('Everything is saved in this browser only. Nothing is uploaded.', 'Wszystko jest zapisane tylko w tej przeglądarce. Nic nie jest wysyłane.')}</div></section>
  ${navHtml('parent')}`;
  bindNav();
  const limits = { cap: [5, 180, 5], rate: [2, 20, 1], mlev: [1, MAX_MATHS, 1], slev: [1, MAX_SPELL, 1] };
  const getV = { cap: () => S.parent.cap, rate: () => S.parent.rate, mlev: () => S.maths.level, slev: () => S.spell.level };
  const setV = { cap: (v) => { S.parent.cap = v; }, rate: (v) => { S.parent.rate = v; }, mlev: (v) => { S.maths.level = v; }, slev: (v) => { S.spell.level = v; } };
  app.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.step; const [lo, hi, step] = limits[id];
    const v = Math.max(lo, Math.min(hi, getV[id]() + step * +b.dataset.d)); setV[id](v); save();
    app.querySelector('#' + id + 'Val').textContent = v + (id === 'cap' ? ' min' : '');
    if (id === 'mlev') app.querySelector('#mlevName').textContent = mlName(v);
    if (id === 'slev') app.querySelector('#slevName').textContent = spellLv()[v].name;
  }));
  app.querySelectorAll('[data-adj]').forEach((b) => b.addEventListener('click', () => {
    const a = +b.dataset.adj; S.wallet.balance = Math.max(0, S.wallet.balance + a);
    S.wallet.log.unshift({ t: Date.now(), type: 'adjust', min: a, note: L('Changed by a grown-up', 'Zmienione przez dorosłego') }); save(); SCREENS.parent();
  }));
  app.querySelector('#saveSchool').addEventListener('click', () => { S.parent.school = app.querySelector('#school').value.slice(0, 3000); save(); app.querySelector('#schoolMsg').textContent = L(`Saved ${schoolWords().length} words.`, `Zapisano słowa: ${schoolWords().length}.`); });
  app.querySelector('#lock').addEventListener('click', () => { parentUnlocked = false; go('home'); });
  app.querySelector('#newPin').addEventListener('click', () => { S.parent.pin = ''; save(); SCREENS.parent(); });
  app.querySelector('#reset').addEventListener('click', (e) => {
    if (!confirmReset) { confirmReset = true; e.target.textContent = L('Tap again to clear everything', 'Stuknij jeszcze raz, żeby wszystko wyczyścić'); return; }
    const keep = { name: S.name, lang: S.lang, photo: S.photo, muted: S.muted, parent: S.parent };
    Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, defaults(), keep); save(); parentUnlocked = false; go('home');
  });
};

/* ---------- badges ---------- */
const BADGES = [
  { id: 'first', name: 'First Flag', desc: 'Get your first flag right', bg: '#FFC83D', art: () => ICON.star(44), test: () => Object.values(S.flags.stats).some((s) => s.c > 0) },
  { id: 'europe', name: 'Europe Explorer', desc: 'Learn 15 European flags', bg: '#2F6BFF', art: () => `<img src="${flagSrc('fr')}" alt="">`, test: () => learnedIn('Europe') >= 15 },
  { id: 'africa', name: 'Africa Ace', desc: 'Learn 15 African flags', bg: '#1E8A50', art: () => `<img src="${flagSrc('ke')}" alt="">`, test: () => learnedIn('Africa') >= 15 },
  { id: 'asia', name: 'Asia Ace', desc: 'Learn 15 Asian flags', bg: '#F2545B', art: () => `<img src="${flagSrc('jp')}" alt="">`, test: () => learnedIn('Asia') >= 15 },
  { id: 'americas', name: 'Americas Ace', desc: 'Learn 15 flags from the Americas', bg: '#7B5CFF', art: () => `<img src="${flagSrc('br')}" alt="">`, test: () => learnedIn('Americas') >= 15 },
  { id: 'oceania', name: 'Oceania Hero', desc: 'Learn 8 flags from Oceania', bg: '#00A3C4', art: () => `<img src="${flagSrc('au')}" alt="">`, test: () => learnedIn('Oceania') >= 8 },
  { id: 'typist', name: 'Flag Typist', desc: 'Type 20 country names right', bg: '#5B3FD9', art: () => '<span class="fred" style="font-size:26px;font-weight:700;color:#fff">Abc</span>', test: () => S.flags.cnt.typed >= 20 },
  { id: 'eagle', name: 'Eagle Eye', desc: 'Guess 10 hidden flags early', bg: '#B3540A', art: () => ICON.magnifier('#fff', 40), test: () => S.flags.cnt.peek >= 10 },
  { id: 'speed15', name: 'Speed Demon', desc: '15 flags in a Speed Round', bg: '#7B5CFF', art: () => ICON.bolt(), test: () => S.flags.cnt.speedBest >= 15 },
  { id: 'twins', name: 'Twin Spotter', desc: 'Get 10 lookalike flags right', bg: '#F2545B', art: () => `<img src="${flagSrc('ro')}" alt="">`, test: () => S.flags.cnt.twins >= 10 },
  { id: 'fakes', name: 'Fake Finder', desc: 'Spot 10 fake flags', bg: '#FF7A2F', art: () => ICON.magnifier('#fff', 40), test: () => S.flags.cnt.fakes >= 10 },
  { id: 'maps', name: 'Map Master', desc: 'Finish 5 Map Drops', bg: '#1E8A50', art: () => ICON.globe('#fff', 44), test: () => S.flags.cnt.maps >= 5 },
  { id: 'fifty', name: '50 Flags', desc: 'Learn 50 flags', bg: '#2F6BFF', art: () => '<span class="fred" style="font-size:28px;font-weight:700;color:#fff">50</span>', test: () => totalLearned() >= 50 },
  { id: 'vex', name: 'Vexillologist', desc: 'Learn 150 flags. A real flag expert!', bg: '#1C2B4A', art: () => ICON.star(48), test: () => totalLearned() >= 150 },
  { id: 'ninja', name: 'Number Ninja', desc: 'Reach maths level 6', bg: '#7B5CFF', art: () => '<span class="fred" style="font-size:24px;font-weight:700;color:#fff">+−</span>', test: () => S.maths.level >= 6 },
  { id: 'tables', name: 'Times Table Hero', desc: 'Turn every times table green', bg: '#5B3FD9', art: () => '<span class="fred" style="font-size:26px;font-weight:700;color:#fff">12×</span>', test: () => [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].every((n) => (S.maths.tables[n] || 0) >= 11) },
  { id: 'mathgenius', name: 'Maths Genius', desc: 'Reach the top maths level', bg: '#1C2B4A', art: () => '<span class="fred" style="font-size:26px;font-weight:700;color:#FFC83D">π</span>', test: () => S.maths.level >= MAX_MATHS },
  { id: 'clock', name: 'Quick Thinker', desc: '20 sums in Beat the Clock', bg: '#FF7A2F', art: () => ICON.clockIcon('#fff', 44), test: () => S.maths.clockBest >= 20 },
  { id: 'speller', name: 'Super Speller', desc: 'Spell 50 words right', bg: '#1E8A50', art: () => ICON.pencil('#fff', 40), test: () => S.spell.total >= 50 },
  { id: 'bee', name: 'Spelling Bee', desc: 'Reach spelling level 4', bg: '#FFC83D', art: () => '<span class="fred" style="font-size:26px;font-weight:700;color:#1C2B4A">Aa</span>', test: () => S.spell.level >= 4 },
  { id: 'wordwiz', name: 'Word Wizard', desc: 'Reach the top spelling level', bg: '#1C2B4A', art: () => ICON.pencil('#FFC83D', 40), test: () => S.spell.level >= MAX_SPELL },
  { id: 'sharp', name: 'Sharp Eyes', desc: 'Guess 10 mystery photos at the first zoom', bg: '#E05A00', art: () => ICON.zoom('#fff', 40), test: () => S.zoom.sharp >= 10 },
  { id: 'birds', name: 'Bird Spotter', desc: 'Spot 15 different birds', bg: '#00A3C4', art: () => ICON.zoom('#fff', 40), test: () => ZOOM_ITEMS.birds.filter(([t]) => zstat(t).c >= 1).length >= 15 },
  { id: 'wild', name: 'Wildlife Expert', desc: 'Spot 20 different animals', bg: '#1E8A50', art: () => ICON.zoom('#fff', 40), test: () => ZOOM_ITEMS.animals.filter(([t]) => zstat(t).c >= 1).length >= 20 },
  { id: 'firstmin', name: 'First Minute', desc: 'Earn your first minute', bg: '#1E8A50', art: () => ICON.clockIcon('#fff', 44), test: () => S.wallet.total >= 1 },
  { id: 'hour', name: 'Hour Hero', desc: 'Earn 60 minutes in total', bg: '#FFC83D', art: () => ICON.clockIcon('#1C2B4A', 44), test: () => S.wallet.total >= 60 },
  { id: 'daily', name: 'Daily Champ', desc: "Finish a daily challenge", bg: '#2F6BFF', art: () => ICON.bolt(44), test: () => !!S.dailyDone },
  { id: 'week', name: 'Week Streak', desc: 'Play 7 days in a row', bg: '#FF7A2F', art: () => ICON.fire(44, '#fff'), test: () => streak() >= 7 },
  { id: 'carspot', name: 'Car Spotter', desc: 'Name 20 different cars', bg: '#C8323A', art: () => ICON_CAR('#fff', 44), test: () => carsSpotted() >= 20 },
  { id: 'carmodel', name: 'Model Expert', desc: 'Get 15 car models right', bg: '#1C2B4A', art: () => ICON_CAR('#FFC83D', 44), test: () => Object.keys(S.cars.models).length >= 15 },
  { id: 'carclose', name: 'Headlight Hero', desc: 'Name 10 cars at the closest zoom', bg: '#E05A00', art: () => ICON.zoom('#fff', 40), test: () => S.cars.close >= 10 },
  { id: 'cartop', name: 'Car Genius', desc: 'Reach the top cars level', bg: '#FFC83D', art: () => ICON_CAR('#1C2B4A', 44), test: () => S.cars.level >= MAX_CARS },
  { id: 'stargazer', name: 'Stargazer', desc: 'Name 10 different constellations', bg: '#3B3F9E', art: () => ICON_STAR('#FFC83D', 40), test: () => skyKnown() >= 10 },
  { id: 'dots', name: 'Dot Joiner', desc: 'Draw 10 constellations', bg: '#1C2150', art: () => ICON_STAR('#fff', 40), test: () => Object.values(S.sky.joined).reduce((a, n) => a + n, 0) >= 10 },
  { id: 'hopper', name: 'Star Hopper', desc: 'Find every star in Star Hop', bg: '#5B3FD9', art: () => ICON_STAR('#9FB4FF', 40), test: () => Object.keys(S.sky.hops).length >= HOPS.length },
  { id: 'skytop', name: 'Astronomer', desc: 'Reach the top stars level', bg: '#1C2B4A', art: () => ICON_STAR('#FFC83D', 44), test: () => S.sky.level >= MAX_SKY },
  { id: 'allround', name: 'All-Rounder', desc: 'Play 4 subjects in one day', bg: '#7B5CFF', art: () => ICON.star(44), test: () => { const a = S.activity[today()] || {}; return ['flags', 'maths', 'spell', 'zoom', 'cars', 'stars'].filter((k) => a[k]).length >= 4; } }
];
const BADGES_PL = {
  first: ['Pierwsza flaga', 'Rozpoznaj pierwszą flagę'], europe: ['Odkrywca Europy', 'Poznaj 15 flag z Europy'], africa: ['As Afryki', 'Poznaj 15 flag z Afryki'],
  asia: ['As Azji', 'Poznaj 15 flag z Azji'], americas: ['As Ameryk', 'Poznaj 15 flag z Ameryk'], oceania: ['Bohater Oceanii', 'Poznaj 8 flag z Oceanii'],
  typist: ['Mistrz pisania', 'Wpisz poprawnie 20 nazw krajów'], eagle: ['Orle oko', 'Zgadnij wcześnie 10 ukrytych flag'], speed15: ['Błyskawica', '15 flag w Szybkiej rundzie'],
  twins: ['Łowca bliźniaków', 'Rozpoznaj 10 podobnych flag'], fakes: ['Łowca podróbek', 'Znajdź 10 fałszywych flag'], maps: ['Mistrz map', 'Ukończ 5 gier z mapą'],
  fifty: ['50 flag', 'Poznaj 50 flag'], vex: ['Weksylolog', 'Poznaj 150 flag. Prawdziwy ekspert od flag!'], ninja: ['Liczbowy ninja', 'Osiągnij 6. poziom matematyki'],
  tables: ['Bohater tabliczki', 'Zazieleń całą tabliczkę mnożenia'], mathgenius: ['Geniusz matematyki', 'Osiągnij najwyższy poziom matematyki'], clock: ['Szybki umysł', '20 działań w Wyścigu z czasem'],
  speller: ['Super pisarz', 'Napisz dobrze 50 słów'], bee: ['Ortograficzna pszczoła', 'Osiągnij 4. poziom pisowni'], wordwiz: ['Czarodziej słów', 'Osiągnij najwyższy poziom pisowni'],
  sharp: ['Sokole oko', 'Zgadnij 10 zdjęć przy pierwszym zbliżeniu'], birds: ['Obserwator ptaków', 'Rozpoznaj 15 różnych ptaków'], wild: ['Ekspert przyrody', 'Rozpoznaj 20 różnych zwierząt'],
  firstmin: ['Pierwsza minuta', 'Zdobądź pierwszą minutę'], hour: ['Bohater godziny', 'Zdobądź łącznie 60 minut'], daily: ['Mistrz dnia', 'Ukończ wyzwanie dnia'],
  week: ['Tydzień z rzędu', 'Graj 7 dni z rzędu'], allround: ['Wszechstronny', 'Zagraj w 4 przedmioty jednego dnia'],
  carspot: ['Łowca aut', 'Rozpoznaj 20 różnych aut'], carmodel: ['Ekspert od modeli', 'Zgadnij 15 modeli aut'], carclose: ['Bohater reflektorów', 'Rozpoznaj 10 aut przy największym zbliżeniu'], cartop: ['Geniusz motoryzacji', 'Osiągnij najwyższy poziom aut'],
  stargazer: ['Obserwator gwiazd', 'Rozpoznaj 10 różnych gwiazdozbiorów'], dots: ['Mistrz kropek', 'Narysuj 10 gwiazdozbiorów'], hopper: ['Gwiezdny skoczek', 'Znajdź każdą gwiazdę w Gwiezdnych skokach'], skytop: ['Astronom', 'Osiągnij najwyższy poziom gwiazd']
};
const bName = (b) => (isPl() && BADGES_PL[b.id] ? BADGES_PL[b.id][0] : b.name);
const bDesc = (b) => (isPl() && BADGES_PL[b.id] ? BADGES_PL[b.id][1] : b.desc);
function checkBadges() {
  const fresh = [];
  BADGES.forEach((b) => { try { if (!S.badges[b.id] && b.test()) { S.badges[b.id] = today(); fresh.push(b); } } catch (e) { /* data not loaded */ } });
  save(); return fresh;
}
function medal(b, earned) { return `<span class="medal ${earned ? '' : 'locked'}" style="background:${b.bg}">${earned ? b.art() : ICON.lock}</span>`; }
SCREENS.badges = function () {
  const list = BADGES.filter((b) => CARS_ON || !b.id.startsWith('car'));
  const n = list.filter((b) => S.badges[b.id]).length;
  app.innerHTML = `<div class="topbar"><h1 class="title">${L('My sticker book', 'Mój album naklejek')}</h1></div>
  <section class="card"><div class="row between small" style="font-weight:800"><span>${n} ${L('of', 'z')} ${list.length} ${L('stickers', 'naklejek')}</span><span class="muted">${S.stars} ${L('stars', plPlural(S.stars, 'gwiazdka', 'gwiazdki', 'gwiazdek'))}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${Math.round((n / list.length) * 100)}%"></span></div></section>
  <section class="badges" aria-label="${L('Badges', 'Odznaki')}">
    ${list.map((b) => { const e = !!S.badges[b.id]; return `<div class="badge">${medal(b, e)}<span class="bn" ${e ? '' : 'style="color:#5A6785"'}>${bName(b)}</span><span class="bd">${bDesc(b)}</span></div>`; }).join('')}
  </section>
  ${navHtml('badges')}`;
  bindNav();
};

/* ---------- player settings ---------- */
SCREENS.settings = function () {
  const draw = () => {
    app.innerHTML = `${topbar(L('My settings', 'Moje ustawienia'))}
    <section class="card" style="display:flex;flex-direction:column;align-items:center;gap:12px">
      ${avatarHtml('avatar big')}
      <label class="btn white" style="display:inline-flex;align-items:center;gap:8px;border:3px solid var(--line);cursor:pointer;position:relative">${ICON.camera}<span>${S.photo ? L('Change photo', 'Zmień zdjęcie') : L('Add a photo', 'Dodaj zdjęcie')}</span><input type="file" id="photo" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label>
      ${S.photo ? `<button type="button" class="btn white" id="rmPhoto" style="font-size:15px;min-height:44px">${L('Remove photo', 'Usuń zdjęcie')}</button>` : ''}
      <div class="small muted" style="text-align:center">${L('The photo stays on this device only. It is never uploaded.', 'Zdjęcie zostaje tylko na tym urządzeniu. Nigdy nie jest wysyłane.')}</div>
    </section>
    <section class="card" style="display:flex;flex-direction:column;gap:14px">
      <label class="field">${L('Player name', 'Imię gracza')}<input type="text" id="name" maxlength="20" value="${esc(S.name || '')}" autocomplete="off"></label>
      <div class="toggle"><span>${L('Language', 'Język')}</span><span class="stepper"><button type="button" class="btn ${isPl() ? 'white' : 'blue'}" data-lang="en" aria-pressed="${!isPl()}" style="min-height:44px">English</button><button type="button" class="btn ${isPl() ? 'blue' : 'white'}" data-lang="pl" aria-pressed="${isPl()}" style="min-height:44px">Polski</button></span></div>
      <div class="toggle"><span>${L('Sounds and voice', 'Dźwięki i głos')}</span><button type="button" class="btn ${S.muted ? 'white' : 'blue'}" id="mute" aria-pressed="${!S.muted}" style="min-width:96px">${S.muted ? L('Off', 'Wył.') : L('On', 'Wł.')}</button></div>
      <button type="button" class="btn white" id="test" style="font-size:16px">${ICON.speaker()} ${L('Test the voice', 'Sprawdź głos')}</button>
    </section>`;
    bindBack('home');
    app.querySelector('#name').addEventListener('input', (e) => { S.name = e.target.value.trim().slice(0, 20) || (isPl() ? '' : 'Oliver'); save(); setDocLang(); });
    app.querySelector('#mute').addEventListener('click', () => { S.muted = !S.muted; save(); draw(); });
    app.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); draw(); }));
    app.querySelector('#test').addEventListener('click', () => { sfx.right(); say(praise()); });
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
};

/* ---------- first launch: language and name ---------- */
function setLang(lang) { S.lang = lang === 'pl' ? 'pl' : 'en'; save(); setDocLang(); if ('speechSynthesis' in window) pickVoice(); }
SCREENS.welcome = function () {
  let chosen = '';
  const draw = () => {
    const pl = chosen === 'pl';
    const T = (en, p) => (pl ? p : en);
    app.innerHTML = `<div class="welcome">
      <h1 class="title" style="text-align:center;font-size:30px">${chosen ? T('Welcome!', 'Witaj!') : 'Hello! Cześć!'}</h1>
      <div class="small muted" style="text-align:center">${chosen ? T('What is your name?', 'Jak masz na imię?') : 'Choose a language · Wybierz język'}</div>
      <div class="langpick" role="group" aria-label="Language / Język">
        <button type="button" class="langbtn" data-lang="en" aria-pressed="${chosen === 'en'}"><img src="${flagSrc('gb')}" alt=""><span>English</span></button>
        <button type="button" class="langbtn" data-lang="pl" aria-pressed="${pl}"><img src="${flagSrc('pl')}" alt=""><span>Polski</span></button>
      </div>
      ${chosen ? `<form id="nameForm" class="card" style="display:flex;flex-direction:column;gap:12px" autocomplete="off">
        <label class="field">${T('Your name', 'Twoje imię')}<input type="text" id="wname" maxlength="20" autocomplete="off" placeholder="${T('Type your name', 'Wpisz imię')}"></label>
        <button type="submit" class="btn blue wide">${T("Let's go!", 'Zaczynamy!')}</button></form>` : ''}
    </div>`;
    app.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { chosen = b.dataset.lang; sfx.tap(); draw(); const i = app.querySelector('#wname'); if (i) i.focus(); }));
    const f = app.querySelector('#nameForm');
    if (f) f.addEventListener('submit', (e) => {
      e.preventDefault();
      const nm = app.querySelector('#wname').value.trim().slice(0, 20);
      if (nm) S.name = nm; else if (chosen === 'pl') S.name = '';
      setLang(chosen); sfx.right();
      say(L(`Hello ${kidName()}! Let's play.`, `Cześć, ${kidName()}! Zaczynamy.`));
      go('home');
    });
  };
  draw();
};

/* ---------- start ---------- */
async function start() {
  try {
    const [cs, w] = await Promise.all([fetch('data/countries.json').then((r) => r.json()), fetch('data/world-110m.json').then((r) => r.json())]);
    C = cs; C.forEach((c) => { byCode[c.code] = c; });
    worldFeatures = topojson.feature(w, w.objects.countries).features;
    setDocLang();
    go(S.lang ? 'home' : 'welcome');
  } catch (e) {
    app.innerHTML = `<div class="loading">${L('Could not load. Check the internet and try again.', 'Nie udało się wczytać. Sprawdź internet i spróbuj ponownie.')}</div>`;
  }
}
start();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
