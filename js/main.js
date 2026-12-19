/* Home, minutes wallet, vouchers, grown-ups page, badges, settings and start-up. */
'use strict';

const SUBJECTS = {
  flags: { name: 'Flags', color: '#2F6BFF', soft: '#E6F0FF', screen: 'flags', daily: () => go('flagplay', 'daily') },
  maths: { name: 'Maths', color: '#7B5CFF', soft: '#EEE8FF', screen: 'maths', daily: () => go('mathplay', { game: 'daily' }) },
  spell: { name: 'Spelling', color: '#1E8A50', soft: '#DDF3E6', screen: 'spelling', daily: () => go('spellplay', 'daily') },
  zoom: { name: 'Mystery Zoom', color: '#E05A00', soft: '#FFF0E0', screen: 'zoom', daily: () => go('zoomplay', 'daily') }
};
const dailySubject = () => ['flags', 'maths', 'spell', 'zoom'][Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5) % 4];

/* ---------- home ---------- */
SCREENS.home = function () {
  const L = levelInfo(S.xp);
  const ds = dailySubject(); const D = SUBJECTS[ds];
  const done = S.dailyDone === today();
  const card = (id, art, sub) => { const s = SUBJECTS[id]; return `<button type="button" class="section-card" data-sec="${id}" style="--c:${s.color};--soft:${s.soft}"><span class="art">${art}</span><span class="name">${s.name}</span><span class="sub">${sub}</span></button>`; };
  const fl = (c) => `<img class="flag" src="${flagSrc(c)}" alt="" style="width:44px;height:33px">`;
  app.innerHTML = `
  <header class="row between">
    <div class="row">
      <button type="button" class="avatar" id="avatarBtn" aria-label="Change photo and settings" style="${S.photo ? `background-image:url('${S.photo}')` : ''}">${S.photo ? '' : esc(kidName().charAt(0).toUpperCase())}</button>
      <div><div class="small muted">Hi ${esc(kidName())}!</div><h1 class="title">Oliver Genius</h1></div>
    </div>
    <div class="row" style="gap:6px">
      <span class="chip" title="Days in a row">${ICON.fire()}${streak()}</span>
      <button type="button" class="chip mins" id="walletChip" aria-label="${S.wallet.balance} minutes saved">${ICON.clockIcon('#1E8A50', 18)}${S.wallet.balance} min</button>
    </div>
  </header>
  <section class="card" aria-label="Your level">
    <div class="row between small" style="font-weight:800"><span>Level ${L.lvl} · ${L.title}</span><span class="muted">${L.next ? S.xp + ' / ' + L.next + ' XP' : S.xp + ' XP'}</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${Math.round(L.pct * 100)}%"></span></div>
  </section>
  <button type="button" class="daily ${done ? 'done' : ''}" id="dailyBtn" style="${done ? '' : `background:${D.color}`}">
    <span class="daily-icon">${done ? ICON.star(48) : ICON.bolt(48)}</span>
    <span><span class="caps" style="color:#FFE7A3">Today's challenge: ${D.name}</span><br>
    <span class="fred" style="font-size:20px;font-weight:600">${done ? 'Done! New one tomorrow' : '10 questions. +3 bonus minutes!'}</span><br>
    <span class="go">${done ? 'Play again' : 'Play'}</span></span>
  </button>
  <section class="sections" aria-label="Subjects">
    ${card('flags', `${fl('gb')}${fl('jp')}`, `${typeof totalLearned === 'function' ? totalLearned() : 0} flags learned`)}
    ${card('maths', '<span class="fred" style="font-size:30px;font-weight:700;color:#5B3FD9">7×8</span>', `Level ${S.maths.level}: ${MATHS_LEVELS[S.maths.level].name}`)}
    ${card('spell', `<span class="fred" style="font-size:28px;font-weight:700;color:#1E6B40">a b c</span>`, `Level ${S.spell.level}: ${SPELL_LEVELS[S.spell.level].name}`)}
    ${card('zoom', ICON.zoom('#E05A00', 46), `${Object.values(S.zoom.stats).filter((s) => s.c >= 1).length} spotted`)}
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
  const fmt = (t) => new Date(t).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  app.innerHTML = `<div class="topbar"><h1 class="title">My minutes</h1></div>
  <section class="wallet-card">
    <div class="caps" style="color:#CFF5DD">Saved up</div>
    <div class="fred balance">${w.balance}<span> min</span></div>
    <div class="small">Today: ${earnedToday()} of ${P.cap} minutes earned</div>
    <div class="bar" style="margin-top:8px;background:rgba(255,255,255,.3)"><span style="width:${Math.min(100, (earnedToday() / P.cap) * 100)}%;background:#FFC83D"></span></div>
  </section>
  <section class="card">
    <div class="fred" style="font-size:20px;font-weight:600">How to earn</div>
    <div class="small muted" style="margin-top:4px">Every ${P.rate} right answers = 1 minute. Today's challenge = 3 bonus minutes. 3 stars = 1 bonus minute. Hard games like Type It and Mystery Zoom earn faster!</div>
  </section>
  <section class="card">
    <div class="fred" style="font-size:20px;font-weight:600;margin-bottom:10px">Swap minutes for screen time</div>
    <div class="spend">${amounts.map((a) => `<button type="button" class="btn ${w.balance >= a ? '' : 'white'}" data-spend="${a}" ${w.balance >= a ? '' : 'disabled'}>${ICON.ticket()} ${a} min</button>`).join('')}</div>
    <div class="small muted" style="margin-top:8px">A grown-up types the PIN to say yes.</div>
  </section>
  <section class="card">
    <div class="fred" style="font-size:18px;font-weight:600;margin-bottom:6px">History</div>
    ${w.log.length ? `<ul class="log">${w.log.slice(0, 12).map((l) => `<li><span>${fmt(l.t)} · ${esc(l.note || (l.type === 'spend' ? 'Screen time' : 'Earned'))}</span><b style="color:${l.min > 0 && l.type !== 'spend' ? '#1E8A50' : '#A8262E'}">${l.type === 'spend' ? '−' : l.min >= 0 ? '+' : '−'}${Math.abs(l.min)}</b></li>`).join('')}</ul>` : '<div class="small muted">Play a game to earn your first minutes!</div>'}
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
    container.innerHTML = `<div class="pindots ${bad ? 'wob' : ''}" aria-label="${pin.length} of 4 digits">${[0, 1, 2, 3].map((i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>${numpad('pinpad')}`;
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
    app.innerHTML = `${topbar('Screen time voucher', 'wallet')}
    <div class="card"><div class="fred" style="font-size:22px;font-weight:600">A grown-up needs to set a PIN first</div><div class="small muted" style="margin-top:6px">Open Grown-ups, choose a 4-digit PIN, then come back here.</div></div>
    <button type="button" class="btn blue wide" id="toParent">Go to Grown-ups</button>`;
    bindBack('wallet'); app.querySelector('#toParent').addEventListener('click', () => go('parent'));
    return;
  }
  app.innerHTML = `${topbar('Screen time voucher', 'wallet')}
  <section class="voucher pop">
    <div class="caps">Oliver Genius voucher</div>
    <div class="fred v-amt">${amount} minutes</div>
    <div>of extra screen time for <b>${esc(kidName())}</b></div>
    <div class="small">${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} · Code ${code}</div>
  </section>
  <div class="card" style="text-align:center"><div class="fred" style="font-size:20px;font-weight:600">Grown-up: type your PIN to say yes</div><div id="pinArea" style="margin-top:12px"></div></div>`;
  bindBack('wallet');
  say(`Show this to a grown-up. ${amount} minutes of screen time.`);
  pinPad(app.querySelector('#pinArea'), async (pin) => {
    if ((await pinHash(pin)) !== S.parent.pin) return false;
    S.wallet.balance -= amount;
    S.wallet.log.unshift({ t: Date.now(), type: 'spend', min: amount, note: `Screen time voucher ${code}` });
    save(); sfx.fanfare(); confetti();
    say(`Approved! Enjoy your ${amount} minutes, ${kidName()}!`);
    app.innerHTML = `<div class="confetti-space"></div><section class="voucher approved pop">
      <div class="caps">Approved</div><div class="fred v-amt">${amount} minutes</div><div>Enjoy, ${esc(kidName())}!</div><div class="small">Code ${code}</div></section>
      <div class="card"><div class="fred" style="font-size:18px;font-weight:600">For the grown-up</div>
      <div class="small muted" style="margin-top:6px">Now add the time on his device. iPhone or iPad: approve his "Ask For More Time" request, or go to Settings, Screen Time, App Limits. Android: open Family Link and give bonus time.</div></div>
      <button type="button" class="btn wide" id="done">Done</button>`;
    app.querySelector('#done').addEventListener('click', () => go('wallet'));
    return true;
  });
};

/* ---------- grown-ups ---------- */
let parentUnlocked = false;
SCREENS.parent = function () {
  if (!S.parent.pin) {
    let first = null;
    app.innerHTML = `<div class="topbar"><h1 class="title">Grown-ups</h1></div>
    <div class="card"><div class="fred" style="font-size:20px;font-weight:600" id="pinMsg">Choose a 4-digit PIN</div>
    <div class="small muted" style="margin-top:4px">You'll use it to approve screen time vouchers and change settings. Keep it secret from ${esc(kidName())}!</div><div id="pinArea" style="margin-top:12px"></div></div>
    ${navHtml('parent')}`;
    bindNav();
    pinPad(app.querySelector('#pinArea'), async (pin) => {
      if (!first) { first = pin; app.querySelector('#pinMsg').textContent = 'Type it again to check'; return false; }
      if (pin !== first) { first = null; app.querySelector('#pinMsg').textContent = "They didn't match. Choose a PIN"; return false; }
      S.parent.pin = await pinHash(pin); save(); parentUnlocked = true; sfx.right(); SCREENS.parent(); return true;
    });
    return;
  }
  if (!parentUnlocked) {
    app.innerHTML = `<div class="topbar"><h1 class="title">Grown-ups</h1></div>
    <div class="card" style="text-align:center"><div class="fred" style="font-size:20px;font-weight:600">Type your PIN</div><div id="pinArea" style="margin-top:12px"></div></div>
    ${navHtml('parent')}`;
    bindNav();
    pinPad(app.querySelector('#pinArea'), async (pin) => { if ((await pinHash(pin)) !== S.parent.pin) return false; parentUnlocked = true; SCREENS.parent(); return true; });
    return;
  }
  const days = []; const d = new Date();
  for (let k = 0; k < 7; k++) { days.push(dayKey(d)); d.setDate(d.getDate() - 1); }
  const spentOn = (k) => S.wallet.log.filter((l) => l.type === 'spend' && dayKey(new Date(l.t)) === k).reduce((a, l) => a + l.min, 0);
  const rows = days.map((k) => { const a = S.activity[k] || {}; const label = new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }); return `<tr><th scope="row">${label}</th><td>${a.flags || 0}</td><td>${a.maths || 0}</td><td>${a.spell || 0}</td><td>${a.zoom || 0}</td><td>${S.wallet.byDay[k] || 0}</td><td>${spentOn(k)}</td></tr>`; }).join('');
  const stepper = (id, label, val, unit = '') => `<div class="toggle"><span>${label}</span><span class="stepper"><button type="button" class="iconbtn" data-step="${id}" data-d="-1" aria-label="Less">−</button><b id="${id}Val">${val}${unit}</b><button type="button" class="iconbtn" data-step="${id}" data-d="1" aria-label="More">+</button></span></div>`;
  let confirmReset = false;
  app.innerHTML = `<div class="topbar"><h1 class="title grow">Grown-ups</h1><button type="button" class="btn white" id="lock" style="min-height:44px;font-size:15px">Lock</button></div>
  <section class="card"><div class="fred" style="font-size:20px;font-weight:600;margin-bottom:8px">Last 7 days</div>
    <div class="tablewrap"><table class="report"><thead><tr><th scope="col">Day</th><th scope="col">Flags</th><th scope="col">Maths</th><th scope="col">Spell</th><th scope="col">Zoom</th><th scope="col">Min +</th><th scope="col">Min −</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="small muted" style="margin-top:6px">Questions answered each day, minutes earned and minutes spent. Balance now: <b>${S.wallet.balance} min</b>.</div></section>
  <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="fred" style="font-size:20px;font-weight:600">Minutes rules</div>
    ${stepper('cap', 'Most minutes he can earn a day', S.parent.cap, ' min')}
    ${stepper('rate', 'Right answers for 1 minute', S.parent.rate)}
    <div class="toggle"><span>Add or take away minutes</span><span class="stepper"><button type="button" class="btn white" data-adj="-5" style="min-height:44px">−5</button><button type="button" class="btn white" data-adj="5" style="min-height:44px">+5</button></span></div></section>
  <section class="card" style="display:flex;flex-direction:column;gap:12px"><div class="fred" style="font-size:20px;font-weight:600">Levels</div>
    <div class="small muted">These go up and down by themselves as he plays. You can set them here too.</div>
    ${stepper('mlev', 'Maths level', S.maths.level)}
    <div class="small muted" id="mlevName">${MATHS_LEVELS[S.maths.level].name}</div>
    ${stepper('slev', 'Spelling level', S.spell.level)}
    <div class="small muted" id="slevName">${SPELL_LEVELS[S.spell.level].name}</div></section>
  <section class="card" style="display:flex;flex-direction:column;gap:8px"><label class="field" for="school">School spelling words</label>
    <div class="small muted">Paste this week's words, separated by spaces or new lines. They appear in Spelling as School Words.</div>
    <textarea id="school" rows="4">${esc(S.parent.school || '')}</textarea>
    <button type="button" class="btn blue" id="saveSchool">Save words</button><span class="small" id="schoolMsg" aria-live="polite"></span></section>
  <section class="card" style="display:flex;flex-direction:column;gap:8px">
    <button type="button" class="btn white" id="newPin" style="border:3px solid var(--line)">Change PIN</button>
    <button type="button" class="btn white" id="reset" style="color:#A8262E;border:3px solid #F2545B">Reset all progress</button>
    <div class="small muted">Everything is saved in this browser only. Nothing is uploaded.</div></section>
  ${navHtml('parent')}`;
  bindNav();
  const limits = { cap: [5, 180, 5], rate: [2, 20, 1], mlev: [1, MAX_MATHS, 1], slev: [1, MAX_SPELL, 1] };
  const getV = { cap: () => S.parent.cap, rate: () => S.parent.rate, mlev: () => S.maths.level, slev: () => S.spell.level };
  const setV = { cap: (v) => { S.parent.cap = v; }, rate: (v) => { S.parent.rate = v; }, mlev: (v) => { S.maths.level = v; }, slev: (v) => { S.spell.level = v; } };
  app.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.step; const [lo, hi, step] = limits[id];
    const v = Math.max(lo, Math.min(hi, getV[id]() + step * +b.dataset.d)); setV[id](v); save();
    app.querySelector('#' + id + 'Val').textContent = v + (id === 'cap' ? ' min' : '');
    if (id === 'mlev') app.querySelector('#mlevName').textContent = MATHS_LEVELS[v].name;
    if (id === 'slev') app.querySelector('#slevName').textContent = SPELL_LEVELS[v].name;
  }));
  app.querySelectorAll('[data-adj]').forEach((b) => b.addEventListener('click', () => {
    const a = +b.dataset.adj; S.wallet.balance = Math.max(0, S.wallet.balance + a);
    S.wallet.log.unshift({ t: Date.now(), type: 'adjust', min: a, note: 'Changed by a grown-up' }); save(); SCREENS.parent();
  }));
  app.querySelector('#saveSchool').addEventListener('click', () => { S.parent.school = app.querySelector('#school').value.slice(0, 3000); save(); app.querySelector('#schoolMsg').textContent = `Saved ${schoolWords().length} words.`; });
  app.querySelector('#lock').addEventListener('click', () => { parentUnlocked = false; go('home'); });
  app.querySelector('#newPin').addEventListener('click', () => { S.parent.pin = ''; save(); SCREENS.parent(); });
  app.querySelector('#reset').addEventListener('click', (e) => {
    if (!confirmReset) { confirmReset = true; e.target.textContent = 'Tap again to clear everything'; return; }
    const keep = { name: S.name, photo: S.photo, muted: S.muted, parent: S.parent };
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
  { id: 'allround', name: 'All-Rounder', desc: 'Play all 4 subjects in one day', bg: '#7B5CFF', art: () => ICON.star(44), test: () => { const a = S.activity[today()] || {}; return a.flags && a.maths && a.spell && a.zoom; } }
];
function checkBadges() {
  const fresh = [];
  BADGES.forEach((b) => { try { if (!S.badges[b.id] && b.test()) { S.badges[b.id] = today(); fresh.push(b); } } catch (e) { /* data not loaded */ } });
  save(); return fresh;
}
function medal(b, earned) { return `<span class="medal ${earned ? '' : 'locked'}" style="background:${b.bg}">${earned ? b.art() : ICON.lock}</span>`; }
SCREENS.badges = function () {
  const n = BADGES.filter((b) => S.badges[b.id]).length;
  app.innerHTML = `<div class="topbar"><h1 class="title">My sticker book</h1></div>
  <section class="card"><div class="row between small" style="font-weight:800"><span>${n} of ${BADGES.length} stickers</span><span class="muted">${S.stars} stars</span></div>
    <div class="bar" style="margin-top:8px"><span style="width:${Math.round((n / BADGES.length) * 100)}%"></span></div></section>
  <section class="badges" aria-label="Badges">
    ${BADGES.map((b) => { const e = !!S.badges[b.id]; return `<div class="badge">${medal(b, e)}<span class="bn" ${e ? '' : 'style="color:#5A6785"'}>${b.name}</span><span class="bd">${b.desc}</span></div>`; }).join('')}
  </section>
  ${navHtml('badges')}`;
  bindNav();
};

/* ---------- player settings ---------- */
SCREENS.settings = function () {
  const draw = () => {
    app.innerHTML = `${topbar('My settings')}
    <section class="card" style="display:flex;flex-direction:column;align-items:center;gap:12px">
      ${avatarHtml('avatar big')}
      <label class="btn white" style="display:inline-flex;align-items:center;gap:8px;border:3px solid var(--line);cursor:pointer;position:relative">${ICON.camera}<span>${S.photo ? 'Change photo' : 'Add a photo'}</span><input type="file" id="photo" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0"></label>
      ${S.photo ? '<button type="button" class="btn white" id="rmPhoto" style="font-size:15px;min-height:44px">Remove photo</button>' : ''}
      <div class="small muted" style="text-align:center">The photo stays on this device only. It is never uploaded.</div>
    </section>
    <section class="card" style="display:flex;flex-direction:column;gap:14px">
      <label class="field">Player name<input type="text" id="name" maxlength="20" value="${esc(S.name || '')}" autocomplete="off"></label>
      <div class="toggle"><span>Sounds and voice</span><button type="button" class="btn ${S.muted ? 'white' : 'blue'}" id="mute" aria-pressed="${!S.muted}" style="min-width:96px">${S.muted ? 'Off' : 'On'}</button></div>
      <button type="button" class="btn white" id="test" style="font-size:16px">${ICON.speaker()} Test the voice</button>
    </section>`;
    bindBack('home');
    app.querySelector('#name').addEventListener('input', (e) => { S.name = e.target.value.trim().slice(0, 20) || 'Oliver'; save(); });
    app.querySelector('#mute').addEventListener('click', () => { S.muted = !S.muted; save(); draw(); });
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

/* ---------- start ---------- */
async function start() {
  try {
    const [cs, w] = await Promise.all([fetch('data/countries.json').then((r) => r.json()), fetch('data/world-110m.json').then((r) => r.json())]);
    C = cs; C.forEach((c) => { byCode[c.code] = c; });
    worldFeatures = topojson.feature(w, w.objects.countries).features;
    go('home');
  } catch (e) {
    app.innerHTML = '<div class="loading">Could not load. Check the internet and try again.</div>';
  }
}
start();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
