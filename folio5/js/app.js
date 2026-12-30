// Folio student program, version 2: game rounds, no typing, school-day time limit.
(function () {
  'use strict';
  const F = window.Folio, API = window.FolioAPI, esc = F.esc, G = window.FolioGame;
  const CFG = window.FOLIO_CONFIG || {};
  const SES = Object.assign({ stopAt: '16:00', closedMinutes: 30, warnMinutes: 5, enforce: true, anytimeUsers: ['demo'] }, CFG.SESSION || {});
  if (CFG.SESSION && CFG.SESSION.end && !CFG.SESSION.stopAt) SES.stopAt = CFG.SESSION.end;
  const app = document.getElementById('app');
  const SAY = window.FolioSpeak || { ok: false, button: () => '', wire: () => {}, say: () => {}, stop: () => {} };
  const SECTION_MAX = { read: 35, word: 35, gram: 30 };
  const IDLE_MS = 180000;

  let S = blank();
  let saveTimer = null, tick = null, lastInput = Date.now(), saveState = '', warned = false, timeUp = false, lightning = null;

  function blank() { return { token: null, name: '', username: '', current: 1, total: 0, results: [], st: null, view: 'signin', shop: G.norm(null), shopOn: false }; }
  ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart'].forEach(e =>
    document.addEventListener(e, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.st) save(true); });

  const lessonOf = n => F.lessons()[n];
  const bind = (sel, fn) => { const el = document.querySelector(sel); if (el) el.addEventListener('click', fn); };
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const coinsSaved = () => F.coins(S.results);
  const coinsNow = () => coinsSaved() + (S.view === 'lesson' && S.st ? (S.st.coins || 0) : 0);
  // Coins he can spend in the shop: everything he earned minus what he spent.
  const walletNow = () => Math.max(0, coinsNow() - (S.shopOn ? S.shop.spent : 0));

  // ---------- seeded shuffling (same order every time for the same item) ----------
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function shuffled(arr, seed) {
    const a = arr.slice(); let h = hash(String(seed));
    for (let i = a.length - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // ---------- sound ----------
  let soundOn = localStorage.getItem('folio5_sound') !== 'off', actx = null;
  function beep(kind) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [660, 880], bad: [220], star: [523, 659, 784, 1047], tick: [880], warn: [440, 440] }[kind] || [600];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.2);
      });
    } catch (e) { /* sound not available */ }
  }

  // ---------- small effects ----------
  function toast(text, kind) {
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1600);
  }
  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti';
    c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const ctx = c.getContext('2d'), cols = ['#FFB547', '#3DD6C1', '#FF6B6B', '#9B8CFF', '#EEF2FF'];
    const ps = Array.from({ length: 120 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight / 3, vx: (Math.random() - .5) * 12, vy: Math.random() * -12 - 4, r: Math.random() * 6 + 3, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6 }));
    let f = 0;
    (function frame() {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
      if (++f < 110) requestAnimationFrame(frame); else c.remove();
    })();
  }

  // ---------- time limit ----------
  const toMin = hm => { const [h, m] = String(hm).split(':').map(Number); return h * 60 + (m || 0); };
  const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
  const fmtTime = hm => { let [h, m] = String(hm).split(':').map(Number); h = h % 12 || 12; return `${h}:${String(m || 0).padStart(2, '0')}`; };
  const isAnytime = u => (SES.anytimeUsers || []).map(x => String(x).toLowerCase()).includes(String(u || '').trim().toLowerCase());
  const limitOn = () => SES.enforce && !isAnytime(S.username);
  // Only one rule: at the stop time Folio signs him out and stays closed for a short while (30 minutes by default).
  const minsToStop = () => toMin(SES.stopAt) - nowMin();
  function windowNow() { const l = minsToStop(); return (l <= 0 && l > -SES.closedMinutes) ? 'after' : 'open'; }
  function clockHTML() {
    if (!limitOn()) return '';
    const left = minsToStop();
    if (left > 15 || left <= 0) return '<span id="clock" hidden></span>';
    const mm = Math.floor(left), ss = Math.floor((left - mm) * 60);
    const low = left <= SES.warnMinutes;
    return `<span class="clock ${low ? 'low' : ''}" id="clock" title="Time left today">\u23F1 ${mm}:${String(ss).padStart(2, '0')} left</span>`;
  }
  function updateClock() { const el = document.getElementById('clock'); if (el) el.outerHTML = clockHTML(); }
  function checkTime() {
    if (!S.token || !limitOn() || timeUp) return;
    updateClock();
    const left = minsToStop();
    if (left <= SES.warnMinutes && left > 0 && !warned) {
      warned = true; beep('warn');
      const b = document.createElement('div'); b.className = 'warnbar'; b.id = 'warnbar';
      b.innerHTML = `\u23F3 <b>${SES.warnMinutes} minutes left today!</b> Finish up this round. Don't worry, everything you do is saved.`;
      document.body.appendChild(b); document.body.classList.add('warned');
    }
    if (windowNow() === 'after') timesUp();
  }
  async function timesUp() {
    timeUp = true; lightning && clearInterval(lightning.timer);
    const wb = document.getElementById('warnbar'); if (wb) wb.remove();
    if (S.st) { clearTimeout(saveTimer); try { await API.call('f5_save_state', { p_token: S.token, p_state: S.st }); } catch (e) { /* ignore */ } }
    const o = document.createElement('div'); o.className = 'overlay timeup';
    o.innerHTML = `<div class="timeup-box"><div class="timeup-i">\u{1F31E}</div><h1>Have a good day!</h1><p>It's ${fmtTime(SES.stopAt)}, so Folio is turning off now. Great work today! Your coins, your town, and all your work are saved, and next time you'll pick up right where you left off.</p><p class="muted" id="tuCount">Signing out in 15 seconds.</p><button class="btn primary big" id="tuOut">Sign out now</button></div>`;
    document.body.appendChild(o);
    let n = 15;
    const t = setInterval(() => { n--; const el = document.getElementById('tuCount'); if (el) el.textContent = `Signing out in ${n} seconds.`; if (n <= 0) { clearInterval(t); finish(); } }, 1000);
    const finish = async () => { clearInterval(t); o.remove(); try { await API.call('f5_sign_out', { p_token: S.token }); } catch (e) { /* ignore */ } endSession('Have a good day! See you next time.'); };
    o.querySelector('#tuOut').addEventListener('click', finish);
  }

  // ---------- server ----------
  async function call(fn, args) {
    try { return await API.call(fn, args); }
    catch (e) { if (/SESSION_ENDED/.test(e.message)) endSession('Your session ended. Please sign in again.'); throw e; }
  }
  function endSession(msg) {
    clearInterval(tick); clearTimeout(saveTimer); tick = saveTimer = null;
    if (lightning) clearInterval(lightning.timer); lightning = null;
    sessionStorage.removeItem('folio5_token'); sessionStorage.removeItem('folio5_user');
    const wb = document.getElementById('warnbar'); if (wb) wb.remove(); document.body.classList.remove('warned');
    S = blank(); warned = false; timeUp = false; applyTheme();
    renderSignIn(msg);
  }
  function applyPayload(p) {
    S.token = p.token; S.name = p.name; S.current = p.current_lesson; S.total = p.total_score; S.results = p.results || [];
    S.st = (p.state && p.state.v === 2 && p.state.lesson === S.current) ? p.state : null;
    if (S.st && S.st.coins == null) S.st.coins = 0;
    if (S.st && !S.st.pu) S.st.pu = { used: [] };
    S.shopOn = Object.prototype.hasOwnProperty.call(p, 'shop');
    S.shop = G.norm(p.shop);
    // He now chooses what to build. Everything his coins already built stays, free.
    if (S.shop.voice != null && SAY.setVoice) SAY.setVoice(S.shop.voice);
    if (S.shopOn && !F.townChosen(S.shop)) { S.shop.town = F.townAuto(coinsSaved()); S.shop.townV = 2; saveShop(); }
    if (S.shopOn && S.shop.goalFrom == null) { S.shop.goalFrom = S.results.length; saveShop(); }
    applyTheme();
    sessionStorage.setItem('folio5_token', p.token);
  }
  function startClock() {
    clearInterval(tick);
    let n = 0;
    tick = setInterval(() => {
      n++;
      checkTime();
      if (S.view === 'lesson' && S.st && !document.hidden && Date.now() - lastInput < IDLE_MS) {
        S.st.activeMs = (S.st.activeMs || 0) + 1000;
        if (S.st.activeMs % 60000 === 0) save();
      }
      if (n % 120 === 0 && S.view !== 'lesson' && S.token) call('f5_ping', { p_token: S.token }).catch(() => {});
    }, 1000);
  }
  function save(now) {
    if (!S.st) return;
    clearTimeout(saveTimer); setSaveStatus('Saving\u2026');
    saveTimer = setTimeout(doSave, now ? 0 : 1000);
  }
  async function doSave() {
    if (!S.st || !S.token) return;
    try { await call('f5_save_state', { p_token: S.token, p_state: S.st }); setSaveStatus('Saved'); }
    catch (e) { if (!/SESSION_ENDED/.test(e.message)) setSaveStatus('Not saved: check the internet', true); }
  }
  function setSaveStatus(t, bad) { saveState = t; const el = document.getElementById('saveStatus'); if (el) { el.textContent = t; el.classList.toggle('bad', !!bad); } }

  // ---------- sign in ----------
  function renderSignIn(msg) {
    S.view = 'signin';
    app.innerHTML = `<main class="signin"><section class="signin-card">
      <div class="logo"><span class="logo-mark">F</span><h1 class="brand-lg">Folio</h1></div>
      <p class="signin-sub">Read, play, and level up. Sign in on any Chromebook and you will pick up right where you stopped.</p>
      <form id="signinForm" autocomplete="off">
        <label>Username<input id="u" autocapitalize="off" spellcheck="false" required></label>
        <label>PIN<input id="p" type="password" inputmode="numeric" required></label>
        <button class="btn primary big" type="submit" id="go">Sign in</button>
        <p class="form-msg" id="msg">${esc(msg || '')}</p>
      </form>
      ${API.live ? '' : '<p class="demo-note">Demo mode: progress is saved only on this computer. Try username <b>demo</b> and PIN <b>1234</b>.</p>'}
    </section></main>`;
    document.getElementById('u').focus();
    document.getElementById('signinForm').addEventListener('submit', async ev => {
      ev.preventDefault();
      const b = document.getElementById('go'), m = document.getElementById('msg'), user = document.getElementById('u').value.trim();
      if (SES.enforce && !isAnytime(user)) {
        if (windowNow() === 'after') { const back = toMin(SES.stopAt) + SES.closedMinutes; m.textContent = `Folio is off right now. Have a good day! It turns back on at ${fmtTime(Math.floor(back / 60) + ':' + (back % 60))}.`; return; }
      }
      b.disabled = true; m.textContent = '';
      try {
        const p = await API.call('f5_sign_in', { p_username: user, p_pin: document.getElementById('p').value, p_device: navigator.userAgent.slice(0, 180) });
        if (!p || !p.ok) { m.textContent = (p && p.error) || 'Sign in did not work. Check the username and PIN.'; b.disabled = false; return; }
        S.username = user; sessionStorage.setItem('folio5_user', user);
        if (F.folderFor(user) !== F.loadedFolder) await F.loadContent(F.folderFor(user));
        applyPayload(p); startClock(); renderHome();
      } catch (e) { m.textContent = e.message; b.disabled = false; }
    });
  }
  async function signOut() {
    if (S.st) { clearTimeout(saveTimer); try { await call('f5_save_state', { p_token: S.token, p_state: S.st }); } catch (e) { /* keep going */ } }
    try { await API.call('f5_sign_out', { p_token: S.token }); } catch (e) { /* already signed out */ }
    endSession('You are signed out. See you next time!');
  }

  // ---------- rounds for a lesson ----------
  function roundsFor(L) {
    const d = L.day || 1;
    const spell = d % 2 === 1 ? 'letters' : 'spot';
    const vocab = (d === 1 || d === 4) ? 'match' : 'context';
    const third = (L.num % 2 && L.tf) ? 'tf' : (L.timeline ? 'timeline' : (L.tf ? 'tf' : null));
    const R = [
      { type: 'read', sec: 'read', name: 'The Reading', icon: '\u{1F4D6}', how: 'Read the story one page at a time. Tap any underlined word to see what it means.' },
      { type: 'trail', sec: 'read', name: 'Question Trail', icon: '\u{1F9ED}', how: 'Answer questions about the reading. The story stays open next to you. Get them right on the first try to build a streak!' }
    ];
    if (third === 'tf') R.push({ type: 'tf', sec: 'read', name: 'True or False', icon: '\u2696\uFE0F', how: 'Decide if each statement is true or false. You get one try for each, so think it through!' });
    if (third === 'timeline') R.push({ type: 'timeline', sec: 'read', name: 'Timeline', icon: '\u{1F5D3}\uFE0F', how: 'Tap the events in the order they happened. First event first!' });
    R.push(spell === 'letters'
      ? { type: 'letters', sec: 'word', name: 'Letter Lab', icon: '\u{1F524}', how: 'Build each spelling word from the letter tiles. Watch out: some tiles are tricks!' }
      : { type: 'spot', sec: 'word', name: 'Spot the Speller', icon: '\u{1F50D}', how: 'Only one spelling is correct. Find it! Look closely at double letters and endings.' });
    R.push(vocab === 'match'
      ? { type: 'match', sec: 'word', name: 'Match Up', icon: '\u{1F9E9}', how: 'Tap a word, then tap its meaning. Match them all as fast as you can!' }
      : { type: 'context', sec: 'word', name: 'Context Clues', icon: '\u{1F4A1}', how: 'These sentences come from the reading. Pick the word that fills each blank.' });
    R.push({ type: 'grammar', sec: 'gram', name: 'Grammar Fix-It', icon: '\u{1F6E0}\uFE0F', how: 'Learn the rule, then use it. Some items are choices, and some ask you to rebuild a sentence from word tiles.' });
    R.push(d === 4
      ? { type: 'lightning', sec: 'bonus', name: 'Boss Battle', icon: '\u2694\uFE0F', how: 'Boss Battle! 90 seconds of review questions from your last four missions. Every right answer earns 2 coins and hits the Boss Bot. Get 12 right to beat it and win a treasure chest!', boss: true }
      : { type: 'lightning', sec: 'bonus', name: 'Lightning Round', icon: '\u26A1', how: '60 seconds. Answer as many quick questions as you can. Every right answer earns a coin!' });
    return R;
  }

  // ---------- misspellings for Spot the Speller and Lightning ----------
  // Real words that the rules below can make by accident. They are never used as a wrong spelling.
  const REAL_WORDS = new Set('slat pend bach baek bak ballon bam bans barley bars bats beats becket better binds blond boots bots bran braun brian brin canes canons cast cavs cbs chan chap chin chip chopped chow chp clam clan clem clicks clover collage cons cooke coped corps cost crave craved craving crewe crow dessert desserts dirk dishes drm drops entre father feel fel fellow filed firmer flat flopped flops forrest ful gant gloss glosses gods gran grin groin hamer hated hemp hippy hitch hors horus lap lather likes lines litter litters luk meddle messing mon moth mousse muse nosy peddle pele pinter pints piper pips pissed plant plants ple plots pom por prod quit reads realy rearing rein rely renner rift rin rods roster rots run saks salman scrapping searing shire shopped shops shore shrunk silt slid sliver sold spikes spits sprung starred state stats stem step stick stocks stocky stomped stops stored stripped strips strom strung swing theatres thine thon tiers tints tran travelled tres trial tricks tries troy try tubs vice warp wendy were wether while whole wives'.split(' '));
  const RUDE = /nig|sex|fuc|fuk|shit|piss|cunt|dick|slut|crap|damn|hell$|ass$|tit|bich/;
  function misspell(w, seed) {
    const out = new Set(), add = x => { if (x && x !== w && x.length > 2) out.add(x); };
    const swaps = [['tion', 'sion'], ['sion', 'tion'], ['ance', 'ence'], ['ence', 'ance'], ['able', 'ible'], ['ible', 'able'], ['ie', 'ei'], ['ei', 'ie'], ['ous', 'us'], ['ary', 'ery'], ['ery', 'ary'], ['ph', 'f'], ['ture', 'cher'], ['ce', 'se'], ['er', 'ar'], ['al', 'le'], ['le', 'el'], ['el', 'le'], ['y', 'ey'], ['ck', 'k']];
    swaps.forEach(([a, b]) => { const i = w.lastIndexOf(a); if (i > 0) add(w.slice(0, i) + b + w.slice(i + a.length)); });
    for (let i = 1; i < w.length; i++) if (w[i] === w[i - 1]) add(w.slice(0, i) + w.slice(i + 1));
    for (let i = 1; i < w.length - 1; i++) if ('lrstnmpc'.includes(w[i]) && w[i] !== w[i - 1] && w[i] !== w[i + 1]) { add(w.slice(0, i) + w[i] + w.slice(i)); }
    for (let i = 1; i < w.length - 1; i++) if ('aeiou'.includes(w[i])) { add(w.slice(0, i) + w.slice(i + 1)); const v = 'aeiou'.replace(w[i], ''); add(w.slice(0, i) + v[i % v.length] + w.slice(i + 1)); }
    for (let i = 1; i < w.length - 2; i++) add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    const good = () => [...out].filter(x => !REAL_WORDS.has(x) && !(RUDE.test(x) && !RUDE.test(w)));
    if (good().length < 4) [w + 'e', w + w[w.length - 1], w[0] + w, w.replace(/[aeiou]/, 'u$&'), w.replace(/[aeiou]/, '$&h')].forEach(add);
    return shuffled(good(), seed + w);
  }
  function spellOptions(w, seed, n) {
    const ms = misspell(w, seed);
    const picked = [];
    // prefer the most believable errors first (endings, doubles, vowel swaps)
    for (const m of ms) { if (picked.length >= n) break; if (!picked.includes(m)) picked.push(m); }
    return shuffled([w, ...picked], seed + 'o' + w);
  }

  // ---------- passage helpers ----------
  function pages(L) {
    const out = []; let cur = [], words = 0;
    L.passage.forEach(p => {
      const n = p.split(/\s+/).length;
      if (cur.length && words + n > 150) { out.push(cur); cur = []; words = 0; }
      cur.push(p); words += n;
    });
    if (cur.length) out.push(cur);
    return out;
  }
  function markVocab(html, L, used) {
    (L.vocab || []).forEach(v => {
      const key = v.w.toLowerCase(); if (used.has(key)) return;
      const re = new RegExp('\\b(' + escRe(esc(v.w)) + ')\\b', 'i');
      if (re.test(html)) { html = html.replace(re, `<button class="vw" data-def="${esc(v.d)}">$1</button>`); used.add(key); }
    });
    return html;
  }
  function passageHTML(L) {
    const used = new Set();
    return `<h1 class="p-title">${esc(L.title)}</h1>` + L.passage.map(p => `<p>${markVocab(esc(p), L, used)}</p>`).join('');
  }
  function wireVocab(root) {
    (root || document).querySelectorAll('.vw').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      document.querySelectorAll('.vpop').forEach(x => x.remove());
      const pop = document.createElement('div'); pop.className = 'vpop';
      pop.innerHTML = `<b>${esc(b.textContent)}</b>: ${esc(b.dataset.def)}`;
      document.body.appendChild(pop);
      const r = b.getBoundingClientRect();
      pop.style.left = Math.min(innerWidth - 300, Math.max(8, r.left)) + 'px';
      pop.style.top = (r.bottom + 8 + 90 > innerHeight ? r.top - 80 : r.bottom + 8) + 'px';
      setTimeout(() => document.addEventListener('click', () => pop.remove(), { once: true }), 0);
    }));
  }
  function sentencesWith(L, word) {
    const all = L.passage.join(' ').match(/[^.!?]+[.!?]+["\u201D]?/g) || [];
    return all.find(s => new RegExp('\\b' + escRe(word) + '\\b', 'i').test(s));
  }

  // ---------- home ----------
  function topbar(inLesson) {
    const c = coinsNow(), ts = townNow();
    return `<header class="topbar"><span class="brand"><span class="logo-mark sm">F</span>Folio</span>${meChip()}
      ${inLesson ? `<div class="roundbar" id="roundbar"></div>` : ''}
      <div class="top-right">${inLesson ? `<span id="saveStatus" class="save">${esc(saveState)}</span>` : ''}${clockHTML()}
        ${coinPill(c, ts)}${silverPill()}${gemPill()}
        ${SAY.ok && SAY.voices ? '<button class="icon-btn" id="voiceBtn" title="Choose the read-aloud voice">\u{1F5E3}\uFE0F</button>' : ''}
        <button class="icon-btn" id="sound" title="Sound on or off">${soundOn ? '\u{1F50A}' : '\u{1F507}'}</button>
        ${inLesson ? '<button class="btn small ghost" id="exit">Save and exit</button>' : '<button class="btn small ghost" id="signout">Sign out</button>'}</div></header>`;
  }
  function townNow() { return F.townState(coinsNow(), S.shopOn ? S.shop : null, S.shopOn ? walletNow() : null); }
  function coinPill(c, ts) {
    const w = S.shopOn ? walletNow() : c;
    const tip = !ts.next ? 'Your town is complete!' : ts.choose ? (ts.canBuild ? `You can build ${ts.canBuild === 1 ? 'something' : ts.canBuild + ' things'} in your town now!` : `${ts.need} more coins to build the ${esc(ts.next.name)}`) : `${ts.need} more coins to build the ${esc(ts.next.name)}`;
    return `<span class="coin-pill" id="coins" title="${S.shopOn ? 'Coins you can spend in the shop or your town. ' : ''}${tip}">\u{1FA99} <b>${w.toLocaleString()}</b>${ts.next ? `<span class="cp-next"><span class="cp-bar"><span style="width:${ts.pct}%"></span></span>${ts.next.icon}</span>` : ' \u{1F3C6}'}</span>`;
  }
  // Silver coins: for fixing a mistake, or for a right answer with help. Traded for gold or spent on pet treats.
  const silverNow = () => (S.shop.silver || 0) + (S.st && S.view === 'lesson' ? (S.st.silver || 0) : 0);
  function silverPill() {
    if (!S.shopOn) return '';
    return `<span class="gem-pill silver" id="silver" title="Silver coins. You earn them when you fix a mistake or use a hint. Trade ${G.SILVER_RATE} for 1 gold coin at the end of a mission.">\u{1F948} <b>${silverNow().toLocaleString()}</b></span>`;
  }
  function addSilver(why) {
    const st = S.st; if (!S.shopOn) { toast(why, 'info'); return; }
    const n = st.silverX ? 2 : 1; st.silver = (st.silver || 0) + n;
    toast(`${why} +${n} \u{1F948}`, 'good');
    setTimeout(() => { const el = document.getElementById('silver'); if (el) el.outerHTML = silverPill(); }, 0);
  }
  function gemPill() {
    if (!S.shopOn) return '';
    return `<span class="gem-pill" id="gems" title="Gems are rare. You earn them for special wins and spend them in the Gem Vault.">\u{1F48E} <b>${G.gemWallet(S.shop).toLocaleString()}</b></span>`;
  }
  function refreshGems() {
    const el = document.getElementById('gems'); if (!el) return;
    el.outerHTML = gemPill();
    const n = document.getElementById('gems'); if (n) { n.classList.add('bump'); setTimeout(() => n.classList.remove('bump'), 400); }
  }
  function meChip() {
    if (!S.token) return '';
    const lv = G.level(coinsNow()), av = G.byId(S.shop.equip.avatar), ti = G.byId(S.shop.equip.title);
    return `<span class="me" id="me" title="Level ${lv.lv}: ${lv.need - lv.into} more coins to level ${lv.lv + 1}">
      <span class="me-av">${av ? av.icon : '\u{1F642}'}</span><span class="me-t"><b>${esc(S.name)}</b>${ti ? `<span class="me-ti">${ti.icon} ${esc(ti.name)}</span>` : ''}<span class="me-lv">Level ${lv.lv}</span></span>
      <span class="me-bar"><span style="width:${lv.pct}%"></span></span></span>`;
  }
  function refreshMe() { const el = document.getElementById('me'); if (el) el.outerHTML = meChip(); }
  function applyTheme() {
    const t = S.shopOn && S.shop.equip.theme ? S.shop.equip.theme.replace(/^th-/, '') : '';
    if (t) document.body.dataset.theme = t; else delete document.body.dataset.theme;
  }
  function refreshCoins() {
    const el = document.getElementById('coins'); if (!el) return;
    el.outerHTML = coinPill(coinsNow(), townNow());
    const n = document.getElementById('coins'); if (n) { n.classList.add('bump'); setTimeout(() => n.classList.remove('bump'), 400); }
    refreshMe();
  }
  function wireTop() {
    bind('#sound', () => { soundOn = !soundOn; localStorage.setItem('folio5_sound', soundOn ? 'on' : 'off'); const b = document.getElementById('sound'); if (b) b.textContent = soundOn ? '\u{1F50A}' : '\u{1F507}'; });
    bind('#signout', signOut);
    bind('#voiceBtn', renderVoices);
    bind('#exit', () => { if (lightning) { clearInterval(lightning.timer); lightning = null; } save(true); renderHome(); });
  }
  function renderHome() {
    S.view = 'home';
    const n = S.current, L = lessonOf(n), c = coinsSaved(), ts = townNow(), av = F.skillAverages(S.results);
    const wk = Math.ceil(n / 4), day = ((n - 1) % 4) + 1;
    let mission;
    if (n > F.TOTAL) mission = `<p class="kicker">School year complete</p><h1 class="m-title">You finished all ${F.TOTAL} lessons!</h1><p class="m-sub">You earned ${c.toLocaleString()} coins. Show your teacher your town!</p>`;
    else if (!L) mission = `<p class="kicker">Mission ${n}</p><h1 class="m-title">Lesson ${n} is on its way.</h1><p class="m-sub">Tell your teacher you are ready for lesson ${n}.</p>`;
    else {
      const R = roundsFor(L), at = S.st ? S.st.r : 0, ch = G.challengeFor(n);
      mission = `<p class="kicker">Mission ${n} of ${F.TOTAL}${day === 4 ? ' · ⚔️ Boss Battle today!' : ''}</p>
        <h1 class="m-title">${esc(L.title)}</h1><p class="m-sub">${esc(L.genre)}</p>
        <ol class="lineup">${R.map((x, i) => `<li class="${S.st && i < at ? 'done' : i === at ? 'next' : ''}"><span class="lu-i">${x.icon}</span><span class="lu-n">${esc(x.name)}</span>${S.st && i < at ? '<span class="lu-c">✔</span>' : ''}</li>`).join('')}</ol>
        <p class="chal"><span class="chal-i">\u{1F3AF}</span><span><b>Today's challenge:</b> ${esc(ch.text)}. <span class="chal-r">+${G.CHALLENGE_COINS} \u{1FA99}</span></span></p>
        <button class="btn primary big" id="start">${S.st ? 'Continue mission' : 'Start mission'}</button>`;
    }
    const rw = claimRewards(), gemNew = gemIntroCheck();
    const tracks = G.allTracks(S.results, S.shop), tiers = tracks.reduce((t, x) => t + x.tier, 0);
    const near = tracks.slice().sort((a, b) => b.pct - a.pct)[0];
    const bag = G.puCount(S.shop);
    app.innerHTML = topbar(false) + `<main class="main home">
      <section class="mission">${mission}</section>
      <section class="records">
        <div class="goal"><div class="goal-top"><span class="goal-coins">\u{1FA99} ${(S.shopOn ? walletNow() : c).toLocaleString()} coins${S.shopOn ? ' to spend' : ''}</span>
            ${!ts.next ? '<span class="goal-next"><b>Your town is complete!</b></span>'
              : ts.choose ? `<span class="goal-next">${ts.canBuild ? `<b>\u{1F528} You can build ${ts.canBuild === 1 ? '1 thing' : ts.canBuild + ' things'}!</b>` : `Cheapest to build: <b>${ts.next.icon} ${esc(ts.next.name)}</b>`}${ts.prizeNext ? ' <span class="prize-tag">+ \u{1F39F}️ prize ticket</span>' : ''}</span>`
              : `<span class="goal-next">Next to build: <b>${ts.next.icon} ${esc(ts.next.name)}</b>${ts.prizeNext ? ' <span class="prize-tag">+ \u{1F39F}️ prize ticket</span>' : ''}</span>`}</div>
          ${!ts.next ? '' : ts.choose
            ? `<div class="goal-bar"><span style="width:${ts.pct}%"></span></div><p class="goal-s">${ts.canBuild ? 'Tap your town to choose what to build.' : `${ts.need} more coins and you can build the ${esc(ts.next.name)}.`} You have built ${ts.built} of ${F.TOWN.length}. You decide how to spend your coins.</p>`
            : `<div class="goal-bar"><span style="width:${ts.pct}%"></span></div><p class="goal-s">${ts.need} more coins earned builds it. You have built ${ts.built} of ${F.TOWN.length}.</p>`}</div>
        <button class="town-btn" id="townBtn" title="See all of your town">${F.townHTML(c, S.shop)}<span class="town-tap">${ts.choose && ts.canBuild ? '\u{1F528} Tap to build' : 'Tap to see your town'}</span></button>
        ${goalHTML()}
        <div class="hub">
          <button class="hub-b shop-b" id="shopBtn"><span class="hub-i">\u{1F6D2}</span><span><b>Shop</b><span>${S.shopOn ? `${bag} power-up${bag === 1 ? '' : 's'} in your bag · \u{1F48E} ${G.gemWallet(S.shop)} gem${G.gemWallet(S.shop) === 1 ? '' : 's'}` : 'Opening soon'}</span></span></button>
          <button class="hub-b" id="badgeBtn"><span class="hub-i">${near ? G.medalHTML(near, true) : '\u{1F3C5}'}</span><span><b>Badges</b><span>${tiers} earned${near ? ` · ${esc(near.t.name)} ${near.pct}%` : ''}</span></span></button>
          ${S.shopOn ? petHub() : ''}
        </div>
        <div><div class="shelf-head"><h2>Lessons this year</h2><p>${S.results.length} of ${F.TOTAL} done${av ? ` · average ${av.avg}%` : ''}</p></div>${F.shelfHTML(S.results, n)}</div>
      </section></main>`;
    wireTop(); bind('#start', startLesson); bind('#townBtn', renderTown); bind('#shopBtn', () => renderShop()); bind('#badgeBtn', renderBadges); bind('#petBtn', renderPets);
    if (rw.first) showWelcome(gemNew ? showGemIntro : null);
    else if (gemNew) showGemIntro(rw.got.length ? () => showRewards(rw.got) : null);
    else if (S.shopOn && !S.shop.newV) showNew(rw.got.length ? () => showRewards(rw.got) : null);
    else if (rw.got.length) showRewards(rw.got);
  }
  const goalNow = () => S.shopOn ? G.bonusGoal(S.username, S.results.length, S.shop) : null;
  function goalHTML() {
    const g = goalNow(); if (!g || S.current > F.TOTAL) return '';
    return `<div class="bgoal"><span class="bg-i">\u{1F3AF}</span><div><b>${g.total.toLocaleString()}-coin goal: ${g.got.toLocaleString()} so far</b>
      <span class="bg-dots">${Array.from({ length: g.of }, (_, i) => `<i class="${i < g.n ? 'on' : ''}"></i>`).join('')}</span>
      <span class="muted">Finish a mission and get ${g.each} extra coins. ${g.of - g.n} to go!</span></div></div>`;
  }
  // Shown once: what is new, from his own list of ideas.
  function showNew(onClose) {
    S.shop.newV = 1; saveShop(); beep('star'); setTimeout(confetti, 50);
    const g = goalNow();
    modal(`<div class="intro-i">\u{1F4EC}</div><h1>New in Folio!</h1>
      <ul class="new-list">
      <li>\u{1F43E} <b>Pets that grow.</b> Adopt one and it grows each time you finish a mission.</li>
      <li>\u{1F948} <b>Silver coins.</b> Fix a mistake and earn one. Trade ${G.SILVER_RATE} for a gold coin, or buy your pet a treat.</li>
      <li>\u26A1 <b>8 new power-ups</b> in the shop.</li>
      <li>\u{1F4A1} <b>Free hints</b> on every question, and easier spelling words.</li>
      ${g ? `<li>\u{1F3AF} <b>A ${g.total.toLocaleString()}-coin goal.</b> Each of your next ${g.of} missions pays ${g.each} extra coins.</li>` : ''}</ul>`, onClose);
  }

  // ---------- pets ----------
  function petNow() {
    const p = G.PETS.find(x => x.id === S.shop.pet); if (!p) return null;
    const n = S.shop.pets[p.id] || 0, g = G.petStage(n); return { p, n, g, icon: p.st[g] };
  }
  function petHub() {
    const me = petNow();
    return `<button class="hub-b" id="petBtn"><span class="hub-i">${me ? me.icon : '\u{1F43E}'}</span><span><b>${me ? esc(me.p.name) : 'Pets'}</b><span>${me ? G.PET_STAGE[me.g] : 'Pick your pet'}</span></span></button>`;
  }
  // The pet grows by n. Returns lines to show him.
  function growPet(n) {
    const me = petNow(), out = []; if (!me) return out;
    const was = me.g;
    for (let i = 0; i < n; i++) {
      const k = S.shop.pets[me.p.id] = (S.shop.pets[me.p.id] || 0) + 1, ev = G.petEvery(G.petStage(k));
      if (ev && k % ev === 0) { const pu = G.randomPower(); grantPower(pu); out.push(`Your pet found ${G.POWER[pu].icon} ${G.POWER[pu].name}!`); }
    }
    const now = petNow(); if (now.g > was) out.unshift(`${now.icon} Your ${me.p.name.toLowerCase()} grew!`);
    return out;
  }
  function renderPets() {
    S.view = 'pets';
    const me = petNow(), nextAt = me && G.PET_AT[me.g + 1], base = me && G.PET_AT[me.g], sv = S.shop.silver;
    app.innerHTML = topbar(false) + `<main class="main shop">
      <div class="sh-head"><div><h1>\u{1F43E} My Pets</h1><p class="muted">Your pet grows each time you finish a mission. It finds a free power-up every 4 steps, and a full-grown pet finds one every 2.</p></div><button class="btn" id="back">\u2190 Back</button></div>
      ${me ? `<section class="pt-me"><span class="pt-big s${me.g}">${me.icon}</span><div class="pt-t"><h2>${esc(me.p.name)} \u00B7 ${G.PET_STAGE[me.g]}</h2>
        ${nextAt ? `<div class="goal-bar"><span style="width:${Math.round(100 * (me.n - base) / (nextAt - base))}%"></span></div><p class="muted">${nextAt - me.n} more step${nextAt - me.n === 1 ? '' : 's'} until it grows. A mission or a treat is 1 step.</p>` : '<p class="muted">Full-grown! It finds a power-up every 2 steps.</p>'}</div>
        <button class="btn small primary" id="treat" ${sv < G.TREAT_PRICE ? 'disabled' : ''}>Give a treat \u{1F948} ${G.TREAT_PRICE}</button></section>` : '<p class="sh-note">You have no pet yet. Pick one to raise!</p>'}
      <div class="sh-grid">${G.PETS.map(p => {
        const own = p.id in S.shop.pets, on = S.shop.pet === p.id, cant = p.gem ? G.gemWallet(S.shop) < p.price : walletNow() < p.price;
        return `<div class="sh-card ${on ? 'on' : ''} ${p.gem ? 'gemc' : ''}"><span class="sh-i">${own ? p.st[G.petStage(S.shop.pets[p.id])] : p.st[1]}</span><div class="sh-txt"><b>${esc(p.name)}</b><span class="pt-st">${p.st.join(' \u2192 ')}</span></div>${on ? '<span class="sh-own">\u2714 With you now</span>'
          : own ? `<button class="btn small pick" data-id="${p.id}">Raise this one</button>`
          : `<button class="btn small primary buy ${p.gem ? 'gem' : ''} adopt" data-id="${p.id}" ${cant ? 'disabled' : ''}>Adopt ${p.gem ? '\u{1F48E}' : '\u{1FA99}'} ${p.price}</button>`}</div>`;
      }).join('')}</div></main>`;
    wireTop(); bind('#back', renderHome);
    bind('#treat', async () => {
      document.getElementById('treat').disabled = true;
      const before = JSON.parse(JSON.stringify(S.shop));
      S.shop.silver -= G.TREAT_PRICE; const got = growPet(1), r = await saveShop();
      if (!r || r.ok === false) { S.shop = G.norm(before); toast('Could not save. Check the internet.', 'info'); }
      else { beep('star'); toast(got[0] || 'Yum! Your pet loved it.', 'good'); if (got.length) confetti(); checkRewards(); }
      renderPets();
    });
    document.querySelectorAll('.pick').forEach(b => b.addEventListener('click', () => { S.shop.pet = b.dataset.id; saveShop(); beep('good'); renderPets(); }));
    document.querySelectorAll('.adopt').forEach(b => b.addEventListener('click', () => {
      const p = G.PETS.find(x => x.id === b.dataset.id), cur = p.gem ? '\u{1F48E}' : '\u{1FA99}', have = p.gem ? G.gemWallet(S.shop) : walletNow();
      if (have < p.price) return;
      const o = document.createElement('div'); o.className = 'overlay';
      o.innerHTML = `<div class="intro-card modal-card"><div class="intro-i">${p.st[1]}</div><h1>Adopt the ${esc(p.name.toLowerCase())}?</h1><p>It costs <b>${cur} ${p.price}</b>. You will have ${cur} ${(have - p.price).toLocaleString()} left.</p>
        <div class="actions"><button class="btn big" id="no">Not now</button><button class="btn primary big" id="yes">Yes!</button></div></div>`;
      document.body.appendChild(o);
      o.querySelector('#no').addEventListener('click', () => o.remove());
      o.querySelector('#yes').addEventListener('click', async e => {
        e.target.disabled = true; const before = JSON.parse(JSON.stringify(S.shop));
        if (p.gem) S.shop.gemSpent += p.price; else S.shop.spent += p.price;
        S.shop.stats.bought++; S.shop.pets[p.id] = 0; S.shop.pet = p.id;
        S.shop.log = S.shop.log.concat(Object.assign({ id: 'pet-' + p.id, c: p.price, at: new Date().toISOString() }, p.gem ? { g: 1 } : {})).slice(-40);
        const r = await saveShop(); o.remove();
        if (!r || r.ok === false) { if (!(r && r.shop)) S.shop = G.norm(before); toast((r && r.error) || 'Could not save. Check the internet.', 'info'); }
        else { beep('star'); setTimeout(confetti, 50); checkRewards(); }
        renderPets();
      });
      o.querySelector('#yes').focus();
    }));
  }

  // ---------- shop saving ----------
  let shopQ = Promise.resolve();
  function saveShop() {
    if (!S.shopOn || !S.token) return Promise.resolve({ ok: false, error: 'The shop is not set up yet.' });
    const snap = JSON.parse(JSON.stringify(S.shop)), tok = S.token;
    shopQ = shopQ.then(() => call('f5_shop_save', { p_token: tok, p_shop: snap }))
      .then(r => { if (r && r.ok === false && r.shop) { S.shop = G.norm(r.shop); applyTheme(); } return r || { ok: true }; })
      .catch(e => ({ ok: false, error: e.message }));
    return shopQ;
  }
  function grantPower(id, n) { S.shop.inv[id] = (S.shop.inv[id] || 0) + (n || 1); }
  function addGems(n, why) {
    if (!S.shopOn || !n) return;
    S.shop.gems = (Number(S.shop.gems) || 0) + n;
    S.shop.gemLog = (S.shop.gemLog || []).concat({ n, why, at: new Date().toISOString() }).slice(-30);
  }
  // Gems are new: the first time he sees them, explain how they work and give a small welcome gift.
  function gemIntroCheck() {
    if (!S.shopOn || S.shop.gemV) return false;
    S.shop.gemV = 1; addGems(G.GEMS.welcome, 'Welcome gift'); saveShop();
    return true;
  }
  function showGemIntro(onClose) {
    beep('star'); setTimeout(confetti, 50);
    modal(`<div class="intro-i">\u{1F48E}</div><h1>New: Gems!</h1>
      <p>Gems are a rare treasure. You can't get them from regular answers. You earn them for special wins:</p>
      <ul class="new-list gem-rules">${G.GEM_RULES.map(([i, t, n]) => `<li>${i} ${esc(t)} <b>+${n} \u{1F48E}</b></li>`).join('')}</ul>
      <p>Spend gems in the <b>\u{1F48E} Gem Vault</b> in the shop on things coins can't buy: Triple Coins, Mega Shield, Mystery Chests, a Dragon, a T-Rex, and more.</p>
      <p>Also new: power-ups are cheaper, there are 4 new ones, and <b>\u{1F4B0} Double Coins now lasts the whole rest of the mission</b>, so it really pays off!</p>
      <p>Here are <b>${G.GEMS.welcome} gems</b> to start.</p>`, onClose);
  }

  // New badge levels give a free power-up. The first time, he gets a welcome gift instead.
  // Gives out rewards he has not received yet. first: this is his first time with the new Folio.
  function claimRewards() {
    const out = { first: false, got: [] };
    if (!S.shopOn) return out;
    const tracks = G.allTracks(S.results, S.shop), got = out.got;
    if (!S.shop.claimed) {
      S.shop.claimed = {}; tracks.forEach(x => { S.shop.claimed[x.t.id] = x.tier; });
      ['hint', 'fifty', 'double'].forEach(id => grantPower(id, 1));
      saveShop();
      out.first = true;
      return out;
    }
    tracks.forEach(x => {
      const had = S.shop.claimed[x.t.id] || 0;
      for (let k = had + 1; k <= x.tier; k++) { const pu = G.randomPower(); grantPower(pu); addGems(G.GEMS.badge, 'Badge level: ' + x.t.name); got.push({ x, k, pu }); }
      if (x.tier > had) S.shop.claimed[x.t.id] = x.tier;
    });
    if (got.length) saveShop();
    return out;
  }
  function checkRewards(quiet) {
    if (S.shopOn && !S.shop.claimed && quiet) return [];
    const rw = claimRewards();
    if (!quiet) { if (rw.first) showWelcome(); else if (rw.got.length) showRewards(rw.got); }
    return rw.got;
  }
  function modal(html, onClose) {
    const o = document.createElement('div'); o.className = 'overlay'; o.innerHTML = `<div class="intro-card modal-card">${html}<button class="btn primary big" id="mOk">Awesome!</button></div>`;
    document.body.appendChild(o);
    const close = () => { o.remove(); if (onClose) onClose(); };
    o.querySelector('#mOk').addEventListener('click', close); o.querySelector('#mOk').focus();
  }
  function showWelcome(onClose) {
    beep('star'); setTimeout(confetti, 50);
    modal(`<div class="intro-i">\u{1F389}</div><h1>New in Folio!</h1>
      <ul class="new-list"><li>\u{1F6D2} <b>The Shop.</b> Spend your coins on power-ups, avatars, themes, titles, and things for your town. You choose!</li>
      <li>⚡ <b>Power-ups</b> you can use in your missions: hints, Fifty-Fifty, Double Coins, and more.</li>
      <li>\u{1F3C5} <b>Badges that never run out.</b> Every badge has levels: Bronze, Silver, Gold, Platinum, Diamond, then Legend forever.</li>
      <li>\u{1F3AF} <b>A daily challenge</b> in every mission, and a ⚔️ <b>Boss Battle</b> every 4th mission.</li></ul>
      <p>All your progress and coins are still here. Here's a welcome gift: <b>${['hint', 'fifty', 'double'].map(id => G.POWER[id].icon + ' ' + G.POWER[id].name).join(', ')}</b>.</p>`, onClose);
  }
  function showRewards(got) {
    beep('star'); setTimeout(confetti, 50);
    modal(`<div class="intro-i">\u{1F3C5}</div><h1>New badge level${got.length > 1 ? 's' : ''}!</h1>
      <ul class="new-list">${got.slice(0, 6).map(g => `<li>${G.medalHTML({ t: g.x.t, tier: g.k }, true)} <b>${esc(g.x.t.name)}: ${G.tierName(g.k)}</b><br><span class="muted">Reward: ${G.POWER[g.pu].icon} ${G.POWER[g.pu].name} and +${G.GEMS.badge} \u{1F48E}</span></li>`).join('')}</ul>
      ${got.length > 6 ? `<p>And ${got.length - 6} more!</p>` : ''}`);
  }

  // ---------- the shop page ----------
  let shopTab = 'power';
  function renderShop(tab) {
    S.view = 'shop';
    if (tab) shopTab = tab;
    const lv = G.level(coinsSaved()).lv, w = walletNow(), gw = G.gemWallet(S.shop);
    const off = !S.shopOn;
    const cards = G.CATALOG.filter(x => G.inTab(x, shopTab)).map(x => {
      const owned = x.cat === 'power' ? (S.shop.inv[x.id] || 0) : x.cat === 'chest' ? 0 : S.shop.own.includes(x.id);
      const equipped = x.cat !== 'power' && x.cat !== 'town' && x.cat !== 'chest' && S.shop.equip[x.cat] === x.id;
      const locked = lv < x.lvl;
      const cant = x.gem ? gw < x.price : w < x.price;
      const buyBtn = `<button class="btn small primary buy ${x.gem ? 'gem' : ''}" data-id="${x.id}" ${cant ? 'disabled' : ''}>Buy ${x.gem ? '\u{1F48E}' : '\u{1FA99}'} ${x.price}</button>`;
      let btn;
      if (off) btn = '<span class="sh-lock">Opening soon</span>';
      else if (locked) btn = `<span class="sh-lock">\u{1F512} Unlocks at level ${x.lvl}</span>`;
      else if (x.cat === 'power' || x.cat === 'chest') btn = buyBtn;
      else if (owned && x.cat === 'town') btn = '<span class="sh-own">✔ In your town</span>';
      else if (owned) btn = equipped ? `<button class="btn small ghost unequip" data-id="${x.id}">✔ Using it (take off)</button>` : `<button class="btn small equip" data-id="${x.id}">Use it</button>`;
      else btn = buyBtn;
      const pic = x.cat === 'theme' ? `<span class="sh-sw" style="background:linear-gradient(135deg, ${x.sw[0]} 50%, ${x.sw[1]} 50%)"></span>` : `<span class="sh-i">${x.icon}</span>`;
      const kind = { avatar: 'Avatar: shows next to your name.', title: 'Title: shows under your name.', town: 'Goes in your town.', power: 'Power-up.' }[x.cat] || '';
      const desc = x.gem && x.desc && x.cat === 'power' ? 'Gem power-up. ' + x.desc : (x.desc || kind);
      return `<div class="sh-card ${locked ? 'locked' : ''} ${equipped ? 'on' : ''} ${x.gem ? 'gemc' : ''}">${pic}<div class="sh-txt"><b>${esc(x.name)}</b><span>${esc(desc)}</span>${x.cat === 'power' && owned ? `<span class="sh-have">You have ${owned}</span>` : ''}</div>${btn}</div>`;
    }).join('');
    app.innerHTML = topbar(false) + `<main class="main shop">
      <div class="sh-head"><div><h1>${shopTab === 'gem' ? '\u{1F48E} The Gem Vault' : '\u{1F6D2} The Shop'}</h1><p class="muted">${off ? 'The shop is almost ready. Ask your teacher to finish setting it up.' : shopTab === 'gem' ? `You have <b class="gemc-t">\u{1F48E} ${gw.toLocaleString()} gem${gw === 1 ? '' : 's'}</b>. Gems buy special things that coins can't.` : `You have <b class="amber">\u{1FA99} ${w.toLocaleString()}</b> to spend. You are level ${lv}; new things unlock as you level up.`}</p></div>
        <button class="btn" id="back">← Back</button></div>
      <div class="sh-tabs">${G.CATS.map(([k, l]) => `<button class="sh-tab ${k === shopTab ? 'on' : ''} ${k === 'gem' ? 'gem' : ''}" data-k="${k}">${l}</button>`).join('')}</div>
      ${shopTab === 'power' ? `<p class="sh-note">Use up to ${G.PU_PER_MISSION} power-ups in each mission. A question you answer with a free hint or Fifty-Fifty still counts for your score, and it earns a silver coin instead of gold.</p>` : ''}
      ${shopTab === 'gem' ? `<p class="sh-note gem-how"><b>How to earn gems:</b> ${G.GEM_RULES.map(([i, t, n]) => `${i} ${esc(t)} (+${n})`).join(' · ')}</p>` : ''}
      <div class="sh-grid">${cards}</div></main>`;
    wireTop(); bind('#back', renderHome);
    document.querySelectorAll('.sh-tab').forEach(b => b.addEventListener('click', () => renderShop(b.dataset.k)));
    document.querySelectorAll('.buy').forEach(b => b.addEventListener('click', () => confirmBuy(b.dataset.id)));
    document.querySelectorAll('.equip').forEach(b => b.addEventListener('click', () => equip(b.dataset.id, true)));
    document.querySelectorAll('.unequip').forEach(b => b.addEventListener('click', () => equip(b.dataset.id, false)));
  }
  function confirmBuy(id) {
    const x = G.byId(id);
    const o = document.createElement('div'); o.className = 'overlay';
    const cur = x.gem ? '\u{1F48E}' : '\u{1FA99}', have = x.gem ? G.gemWallet(S.shop) : walletNow();
    o.innerHTML = `<div class="intro-card modal-card"><div class="intro-i">${x.icon}</div><h1>${x.cat === 'chest' ? 'Open' : 'Buy'} ${esc(x.name)}?</h1><p>It costs <b>${cur} ${x.price}</b>${x.gem ? ' gems' : ''}. You will have ${cur} ${(have - x.price).toLocaleString()} left.</p>
      <div class="actions"><button class="btn big" id="no">Not now</button><button class="btn primary big" id="yes">Buy it!</button></div></div>`;
    document.body.appendChild(o);
    o.querySelector('#no').addEventListener('click', () => o.remove());
    o.querySelector('#yes').addEventListener('click', async () => { o.querySelector('#yes').disabled = true; await buy(id); o.remove(); });
    o.querySelector('#yes').focus();
  }
  async function buy(id) {
    const x = G.byId(id);
    if (!x || G.level(coinsSaved()).lv < x.lvl) return;
    if (x.gem ? G.gemWallet(S.shop) < x.price : walletNow() < x.price) return;
    const before = JSON.parse(JSON.stringify(S.shop));
    if (x.gem) S.shop.gemSpent += x.price; else S.shop.spent += x.price;
    S.shop.stats.bought++;
    let prizes = null;
    if (x.cat === 'chest') { prizes = [G.randomPower(), G.randomPower(), G.randomPower()]; prizes.forEach(pu => grantPower(pu)); }
    else if (x.cat === 'power') grantPower(id); else if (!S.shop.own.includes(id)) S.shop.own.push(id);
    if (x.cat === 'avatar' || x.cat === 'theme' || x.cat === 'title') S.shop.equip[x.cat] = id;
    S.shop.log.push(Object.assign({ id, c: x.price, at: new Date().toISOString() }, x.gem ? { g: 1 } : {})); S.shop.log = S.shop.log.slice(-40);
    const r = await saveShop();
    if (!r || r.ok === false) { if (!(r && r.shop)) S.shop = G.norm(before); toast(r && r.error ? r.error : 'Could not buy it. Check the internet.', 'info'); renderShop(); return; }
    applyTheme(); beep('star');
    if (prizes) { setTimeout(confetti, 50); modal(`<div class="intro-i">\u{1F381}</div><h1>Mystery Chest!</h1><p>You found:</p><ul class="new-list">${prizes.map(pu => `<li>${G.POWER[pu].icon} <b>${esc(G.POWER[pu].name)}</b><br><span class="muted">${esc(G.POWER[pu].desc)}</span></li>`).join('')}</ul>`); }
    else toast(`${x.icon} ${x.name} is yours!`, 'good');
    checkRewards();
    renderShop(); refreshMe();
  }
  function equip(id, on) {
    const x = G.byId(id);
    if (on) S.shop.equip[x.cat] = id; else delete S.shop.equip[x.cat];
    applyTheme(); saveShop(); renderShop(); refreshMe();
  }

  // ---------- badges page ----------
  function renderBadges() {
    S.view = 'badges';
    const tracks = G.allTracks(S.results, S.shop), got = new Set(F.badgesEarned(S.results).map(b => b.id));
    app.innerHTML = topbar(false) + `<main class="main badgepage">
      <div class="sh-head"><div><h1>\u{1F3C5} Badges</h1><p class="muted">Every badge has levels that never run out: Bronze, Silver, Gold, Platinum, Diamond, then Legend 1, Legend 2, and on and on. ${S.shopOn ? 'Each new level gives you a free power-up!' : ''}</p></div>
        <button class="btn" id="back">← Back</button></div>
      <div class="bt-grid">${tracks.map(x => `<div class="bt ${x.tier ? 'on' : ''}">${G.medalHTML(x)}<div class="bt-txt"><b>${esc(x.t.name)}</b>
        <span class="bt-tier" style="color:${G.tierColor(x.tier)}">${x.tier ? G.tierName(x.tier) : 'Not started'}</span>
        <span class="bt-bar"><span style="width:${x.pct}%;background:${G.tierColor(x.tier + 1)}"></span></span>
        <span class="bt-s">${x.v.toLocaleString()} of ${x.next.toLocaleString()} ${esc(x.t.unit)} for ${G.tierName(x.tier + 1)}</span></div></div>`).join('')}</div>
      <div><h2 class="sec-h">Classic badges</h2><div class="badges">${F.BADGES.map(b => `<div class="badge ${got.has(b.id) ? 'on' : ''}" title="${esc(b.name)}: ${esc(b.desc)}"><span class="badge-i">${b.icon}</span><span class="badge-n">${esc(b.name)}</span></div>`).join('')}</div></div>
      </main>`;
    wireTop(); bind('#back', renderHome);
  }

  // ---------- read-aloud voice chooser ----------
  async function renderVoices() {
    if (!SAY.voices) return;
    SAY.stop();
    await SAY.whenVoices();
    // The recorded voice (natural, starts at once) is first when this program has recordings.
    const REC = '__recorded__', rec = SAY.recorded && SAY.recorded();
    const vs = (rec ? [{ name: REC, label: 'Recorded reader', natural: true }] : []).concat(SAY.voices().slice(0, rec ? 9 : 10));
    const cur = rec && !SAY.wanted() ? REC : SAY.voiceName();
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="intro-card modal-card vc-card"><div class="intro-i">\u{1F5E3}\uFE0F</div><h1>Pick a reading voice</h1>
      <p class="muted">Tap \u25B6 to hear a voice, then tap "Use it". The best-sounding voices are at the top.</p>
      ${vs.length ? `<ul class="vc-list">${vs.map((v, i) => `<li class="${v.name === cur ? 'on' : ''}"><button class="btn small vc-try" data-say="vc-try" data-i="${i}" title="Hear it">\u25B6</button>
        <span class="vc-n"><b>${esc(v.label)}</b>${v.natural ? ' <span class="vc-tag">\u2B50 sounds natural</span>' : ''}</span>
        ${v.name === cur ? '<span class="sh-own">\u2714 Using it</span>' : `<button class="btn small primary vc-use" data-i="${i}">Use it</button>`}</li>`).join('')}</ul>`
        : '<p>This Chromebook has no reading voices right now, so Folio will use an online voice.</p>'}
      <div class="actions"><button class="btn big" id="vcClose">Done</button></div></div>`;
    document.body.appendChild(o);
    const close = () => { SAY.stop(); o.remove(); };
    o.querySelector('#vcClose').addEventListener('click', close);
    o.querySelectorAll('.vc-try').forEach(b => b.addEventListener('click', () => {
      const v = vs[+b.dataset.i], keep = SAY.wanted();
      if (v.name === REC) { SAY.setVoice(''); SAY.say('vc-try', ['Hi! This is how I sound when I read to you.']); SAY.setVoice(keep); return; }
      SAY.setVoice(v.name); SAY.say('vc-try', ['Hi ' + (S.name || 'there') + '! This is how I sound when I read to you.']); SAY.setVoice(keep);
    }));
    o.querySelectorAll('.vc-use').forEach(b => b.addEventListener('click', () => {
      const v = vs[+b.dataset.i], name = v.name === REC ? '' : v.name;
      SAY.setVoice(name);
      if (S.shopOn) { S.shop.voice = name; saveShop(); }
      close(); toast('\u{1F5E3}\uFE0F New reading voice: ' + v.label, 'good');
    }));
  }

  // ---------- town page ----------
  // He picks what to build and pays for it with his coins (the same coins as the shop).
  function renderTown() {
    S.view = 'town';
    const c = coinsSaved(), ts = townNow(), has = new Set(ts.list);
    const items = ts.choose
      ? F.TOWN.slice().sort((x, y) => (has.has(x.i) - has.has(y.i)) || (x.cost - y.cost)).map(t => {
          if (has.has(t.i)) return `<li class="built"><span class="tp-i">${t.icon}</span><span class="tp-n">${esc(t.name)}</span><span class="tp-c">\u2714 Built</span></li>`;
          const can = ts.wallet >= t.cost;
          return `<li class="${can ? 'can' : 'cant'}"><span class="tp-i">${t.icon}</span><span class="tp-n">${esc(t.name)}</span><button class="btn small ${can ? 'primary' : ''} build" data-i="${t.i}" ${can ? '' : 'disabled'}>\u{1FA99} ${t.cost}</button></li>`;
        }).join('')
      : F.TOWN.map((t, i) => {
          const k = i < ts.built ? 'built' : i === ts.built ? 'next' : i <= ts.built + 2 ? 'soon' : 'locked';
          return `<li class="${k}"><span class="tp-i">${k === 'locked' ? '\u2753' : t.icon}</span><span class="tp-n">${k === 'locked' ? 'Mystery' : esc(t.name)}${F.isPrize(t) ? ' \u{1F39F}\uFE0F' : ''}</span><span class="tp-c">${k === 'built' ? '\u2714' : `\u{1FA99} ${t.at.toLocaleString()}`}</span></li>`; }).join('');
    const note = ts.choose
      ? `You choose what to build! Pick anything you have enough coins for. Your coins pay for the shop and your town, so spend them wisely. Things you build stay forever.${F.PRIZE_EVERY ? ` Every ${F.PRIZE_EVERY}th thing you build comes with a prize ticket \u{1F39F}\uFE0F. Show your teacher!` : ''}`
      : `Every answer you get right on the first try earns a coin. Your town grows with every coin you earn.${F.PRIZE_EVERY ? ` Every ${F.PRIZE_EVERY}th thing you build comes with a prize ticket \u{1F39F}\uFE0F. Show your teacher!` : ''}`;
    app.innerHTML = topbar(false) + `<main class="main townpage">
      <section class="tp-scene">${F.townHTML(c, S.shop)}</section>
      <section class="tp-list"><div class="tp-head"><h2>My Town</h2><p>${ts.built} of ${F.TOWN.length} built${F.PRIZE_EVERY ? ` \u00B7 \u{1F39F}\uFE0F ${ts.prizes} prize ticket${ts.prizes === 1 ? '' : 's'} earned` : ''}</p></div>
        ${ts.choose ? `<p class="tp-wallet">You have <b class="amber">\u{1FA99} ${ts.wallet.toLocaleString()}</b> to spend.${ts.prizeNext && ts.next ? ' The next thing you build comes with a \u{1F39F}\uFE0F prize ticket!' : ''}</p>` : ''}
        <ol class="tp-items">${items}</ol>
        <p class="tp-note">${note}</p>
        <button class="btn primary" id="back">\u2190 Back</button></section></main>`;
    wireTop(); bind('#back', renderHome);
    document.querySelectorAll('.build').forEach(b => b.addEventListener('click', () => confirmBuild(+b.dataset.i)));
    if (!ts.choose) { const nx = document.querySelector('.tp-items li.next'); if (nx) nx.scrollIntoView({ block: 'center' }); }
  }
  function confirmBuild(i) {
    const t = F.TOWN[i], ts = townNow();
    if (!t || ts.wallet < t.cost) return;
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="intro-card modal-card"><div class="intro-i">${t.icon}</div><h1>Build the ${esc(t.name)}?</h1><p>It costs <b>\u{1FA99} ${t.cost}</b>. You will have \u{1FA99} ${(ts.wallet - t.cost).toLocaleString()} left.</p>${ts.prizeNext ? '<p><b>\u{1F39F}\uFE0F It comes with a prize ticket!</b></p>' : ''}
      <div class="actions"><button class="btn big" id="no">Not now</button><button class="btn primary big" id="yes">Build it!</button></div></div>`;
    document.body.appendChild(o);
    o.querySelector('#no').addEventListener('click', () => o.remove());
    o.querySelector('#yes').addEventListener('click', async () => { o.querySelector('#yes').disabled = true; await build(i); o.remove(); });
    o.querySelector('#yes').focus();
  }
  async function build(i) {
    const t = F.TOWN[i], ts = townNow();
    if (!t || ts.list.includes(i) || ts.wallet < t.cost) return;
    const before = JSON.parse(JSON.stringify(S.shop));
    S.shop.spent += t.cost; S.shop.stats.bought++; S.shop.stats.built = (S.shop.stats.built || 0) + 1;
    S.shop.town = ts.list.concat(i);
    S.shop.log.push({ id: 'town-' + i, c: t.cost, at: new Date().toISOString() }); S.shop.log = S.shop.log.slice(-40);
    const r = await saveShop();
    if (!r || r.ok === false) { if (!(r && r.shop)) S.shop = G.norm(before); toast(r && r.error ? r.error : 'Could not build it. Check the internet.', 'info'); renderTown(); return; }
    beep('star'); setTimeout(confetti, 50);
    const after = townNow();
    if (after.prizes > ts.prizes) {
      renderTown();
      modal(`<div class="intro-i">\u{1F39F}\uFE0F</div><h1>You earned a prize ticket!</h1><p>You built the ${t.icon} <b>${esc(t.name)}</b>. Show this screen to your teacher.</p>`);
    } else { toast(`${t.icon} You built the ${t.name}!`, 'good'); renderTown(); }
    checkRewards(); refreshMe();
  }

  // ---------- lesson flow ----------
  const newItem = () => ({ tries: 0, picks: [], done: false, ok: false, placed: [], copy: false, wrongPos: [], matched: [], sel: null, missed: [], t0: 0 });
  function startLesson() {
    const n = S.current;
    if (!lessonOf(n)) { renderHome(); return; }
    if (!S.st) S.st = { v: 2, lesson: n, r: 0, phase: 'intro', idx: 0, item: newItem(), rp: [0, 0], pts: { read: [0, 0], word: [0, 0], gram: [0, 0] },
      coins: 0, streak: 0, best: 0, misses: [], log: [], page: 0, activeMs: 0, ruleSeen: false, pu: { used: [] }, shield: false, dbl: -1, mult: null };
    save(true); renderLesson();
  }
  function curRound() { return roundsFor(lessonOf(S.st.lesson))[S.st.r]; }

  // ---------- coins, streaks, and power-ups during a mission ----------
  // Double Coins (or Triple Coins) counts from the round he used it to the end of the mission.
  function multNow() { const st = S.st; if (st.mult && st.r >= st.mult.from) return st.mult.x; return st.dbl === st.r ? 2 : 1; }
  function addCoins(n) { const st = S.st, m = multNow(); st.coins = (st.coins || 0) + n * m; return n * m; }
  function breakStreak() {
    const st = S.st;
    if (st.streak > 0 && st.mega === st.r) { toast('\u{1F530} Mega Shield kept your streak!', 'good'); return; }
    if (st.streak > 0 && st.shield) { st.shield = false; toast('\u{1F6E1}\uFE0F Streak Shield saved your streak!', 'good'); return; }
    st.streak = 0;
  }
  const puLeft = () => G.PU_PER_MISSION - ((S.st && S.st.pu && S.st.pu.used.length) || 0);
  const haveCount = id => (S.shopOn ? (S.shop.inv[id] || 0) : 0);
  function usePU(id) {
    if (haveCount(id) <= 0) { toast('Buy this power-up in the shop first.', 'info'); return false; }
    if (puLeft() <= 0) { toast(`You can use ${G.PU_PER_MISSION} power-ups in each mission.`, 'info'); return false; }
    S.shop.inv[id]--; S.shop.stats.used++; (S.st.pu = S.st.pu || { used: [] }).used.push(id);
    saveShop(); save(); beep('star'); toast(`${G.POWER[id].icon} ${G.POWER[id].name}!`, 'good');
    return true;
  }
  // Buttons for the power-ups he owns that fit this spot.
  function puBar(ids) {
    if (!S.shopOn) return '';
    const left = puLeft();
    const btns = ids.filter(id => haveCount(id) > 0).map(id => `<button class="pu" data-pu="${id}" ${left <= 0 ? 'disabled' : ''} title="${esc(G.POWER[id].desc)}">${G.POWER[id].icon} ${esc(G.POWER[id].name)} <i>${haveCount(id)}</i></button>`).join('');
    return btns ? `<div class="pubar"><span class="pu-l">\u26A1 ${Math.max(0, left)} left:</span>${btns}</div>` : '';
  }
  function wirePU(handlers) {
    document.querySelectorAll('.pu').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.pu;
      if (handlers[id] && usePU(id)) { handlers[id](); save(); renderLesson(); }
    }));
  }
  function renderLesson() {
    S.view = 'lesson';
    const st = S.st, L = lessonOf(st.lesson), R = roundsFor(L), rd = R[st.r];
    app.innerHTML = topbar(true) + `<main class="main lesson" id="stage"></main>`;
    document.getElementById('roundbar').innerHTML = R.map((x, i) => `<span class="rb ${i < st.r ? 'done' : i === st.r ? 'now' : ''}" title="${esc(x.name)}">${x.icon}${i === st.r ? `<em>${esc(x.name)}</em>` : ''}</span>`).join('');
    wireTop();
    if (st.phase === 'intro') return renderIntro(rd, L);
    if (st.phase === 'done') return renderRoundEnd(rd, L);
    ({ read: renderRead, trail: renderMC, tf: renderMC, spot: renderMC, context: renderMC, grammar: renderGrammar, letters: renderLetters, timeline: renderTimeline, match: renderMatch, lightning: renderLightning })[rd.type](L, rd);
  }
  const stage = () => document.getElementById('stage');

  function renderIntro(rd, L) {
    const n = S.st.r + 1, total = roundsFor(L).length;
    const st = S.st, ids = [], ch = G.challengeFor(st.lesson), m = multNow();
    const q = rd.type !== 'read', streaky = q && rd.type !== 'lightning' && rd.type !== 'timeline';
    if (q && m === 1) ids.push('double', 'triple');
    if (streaky && !st.shield && st.mega !== st.r) ids.push('shield');
    if (streaky && st.mega !== st.r) ids.push('mega');
    if (streaky && st.magnet !== st.r) ids.push('magnet');
    if (rd.type === 'lightning' && st.charge !== st.r) ids.push('charge');
    if (!st.booster) ids.push('booster');
    if (!st.map) ids.push('map');
    if (streaky && !st.lucky) ids.push('lucky');
    if (streaky && st.star !== st.r) ids.push('star');
    if (streaky && !st.silverX) ids.push('silver');
    if (rd.type === 'letters' && st.sweep !== st.r) ids.push('sweep');
    if (rd.type === 'lightning' && st.head !== st.r) ids.push('head');
    if (!st.snack && petNow()) ids.push('snack');
    const on = [];
    if (m > 1) on.push(`${m === 3 ? G.POWER.triple.icon + ' Triple' : G.POWER.double.icon + ' Double'} Coins is ON until the end of the mission!`);
    if (st.shield && q) on.push(`${G.POWER.shield.icon} Streak Shield is ready.`);
    if (st.mega === st.r) on.push(`${G.POWER.mega.icon} Mega Shield is ON for this round.`);
    if (st.magnet === st.r) on.push(`${G.POWER.magnet.icon} Coin Magnet is ON for this round.`);
    if (st.charge === st.r) on.push(`${G.POWER.charge.icon} Overcharge is ON: up to ${rd.boss ? 50 : 25} coins!`);
    if (st.booster) on.push(`${G.POWER.booster.icon} Challenge Booster: win the challenge for ${G.CHALLENGE_COINS * 3} coins.`);
    if (st.lucky && q) on.push(`${G.POWER.lucky.icon} Lucky Clover: 5 in a row pays 6 extra coins.`);
    if (st.star === st.r) on.push(`${G.POWER.star.icon} Star Bet: get 3 stars on this round to win 15 coins.`);
    if (st.silverX && q) on.push(`${G.POWER.silver.icon} Silver Rush: silver coins count twice.`);
    if (st.sweep === st.r) on.push(`${G.POWER.sweep.icon} Tile Sweep: no trick tiles this round.`);
    if (st.head === st.r) on.push(`${G.POWER.head.icon} Head Start is ready.`);
    if (st.snack) on.push(`${G.POWER.snack.icon} Pet Snack: your pet will grow twice.`);
    if (st.map) on.push(`${G.POWER.map.icon} Treasure Map: score 90+ to find a chest.`);
    stage().innerHTML = `<div class="intro"><div class="intro-card ${rd.type === 'lightning' ? 'bolt' : ''}">
      <span class="intro-n">Round ${n} of ${total}</span><div class="intro-i">${rd.icon}</div><h1>${esc(rd.name)}</h1><p>${esc(rd.how)}</p>
      ${on.length ? `<p class="pu-on">${on.join('<br>')}</p>` : ''}${puBar(ids)}
      <p class="chal sm"><span class="chal-i">\u{1F3AF}</span><span>Challenge: ${esc(ch.text)}</span></p>
      <button class="btn primary big" id="go">${rd.type === 'lightning' ? 'Ready? Go!' : "Let's go"}</button></div></div>`;
    wirePU({ double: () => { st.mult = { from: st.r, x: 2 }; }, triple: () => { st.mult = { from: st.r, x: 3 }; }, shield: () => { st.shield = true; },
      mega: () => { st.mega = st.r; }, magnet: () => { st.magnet = st.r; }, charge: () => { st.charge = st.r; }, booster: () => { st.booster = true; }, map: () => { st.map = true; },
      lucky: () => { st.lucky = true; }, star: () => { st.star = st.r; }, silver: () => { st.silverX = true; }, sweep: () => { st.sweep = st.r; }, head: () => { st.head = st.r; }, snack: () => { st.snack = true; } });
    bind('#go', () => { S.st.phase = 'play'; S.st.idx = 0; S.st.item = newItem(); S.st.rp = [0, 0]; save(); renderLesson(); });
    document.getElementById('go').focus();
  }

  // scoring an item: 2 points first try, 1 point on the second try
  function score(ok, tries, kind) {
    const st = S.st, pts = ok ? (tries === 0 ? 2 : 1) : 0;
    st.rp[0] += pts; st.rp[1] += 2;
    if (ok && tries === 0) {
      st.streak++; st.best = Math.max(st.best, st.streak); beep('good');
      if (st.item && st.item.pu) addSilver('Correct!');
      else {
        let got = addCoins(1);
        if (st.streak % 5 === 0) { got += addCoins(st.lucky ? 6 : 2); toast(`\u{1F525} ${st.streak} in a row! +${got} \u{1FA99}`, 'hot'); }
        else toast(`+${got} \u{1FA99}`, 'good');
      }
      setTimeout(refreshCoins, 0);
    } else if (ok) {
      breakStreak(); beep('good');
      if (st.magnet === st.r && !(st.item && st.item.pu)) { const got = addCoins(1); toast(`\u{1F9F2} Fixed it! +${got} \u{1FA99}`, 'good'); setTimeout(refreshCoins, 0); }
      else addSilver('You fixed it!');
    }
    else { breakStreak(); beep('bad'); }
    return pts;
  }
  function miss(rd, q, his, correct) { S.st.misses.push({ round: rd.name, q, his, correct }); }
  function nextItem(count) {
    const st = S.st; st.idx++; st.item = newItem();
    if (st.idx >= count) { endRound(); return; }
    save(); renderLesson();
  }
  function endRound() {
    const st = S.st, rd = curRound();
    if (rd.sec !== 'bonus' && rd.type !== 'read') { st.pts[rd.sec][0] += st.rp[0]; st.pts[rd.sec][1] += st.rp[1]; }
    st.log.push({ name: rd.name, e: st.rp[0], p: st.rp[1] });
    st.starWon = st.star === st.r && starsFor(st.rp[0], st.rp[1]) === 3;
    if (st.starWon) st.coins = (st.coins || 0) + 15;
    st.phase = 'done'; save(); renderLesson();
  }
  function starsFor(e, p) { if (!p) return 3; const r = e / p; return r >= 0.9 ? 3 : r >= 0.7 ? 2 : 1; }
  function renderRoundEnd(rd, L) {
    const st = S.st, last = st.log[st.log.length - 1] || { e: 0, p: 0 }, R = roundsFor(L), isLast = st.r >= R.length - 1;
    let body;
    if (rd.type === 'read') body = `<p class="re-big">\u{1F4D6} Reading complete!</p><p class="muted">Now let's see what you remember.</p>`;
    else if (rd.type === 'lightning') {
      body = `<p class="re-big">\u{1FA99} +${last.e} coins</p><p class="muted">${last.p} right answers. Best streak: ${st.lbest || 0}.</p>`;
      if (rd.boss) body += st.bossWon ? `<p class="boss-won">\u2694\uFE0F You beat the Boss Bot! A treasure chest is waiting at the end of this mission.</p>` : `<p class="muted">The Boss Bot got away this time. ${G.BOSS_HP} right answers beats it.</p>`;
      if (rd.boss && st.bossWon) { setTimeout(confetti, 50); beep('star'); }
    }
    else {
      const s = starsFor(last.e, last.p);
      body = `<div class="stars">${[1, 2, 3].map(i => `<span class="${i <= s ? 'on' : ''}">\u2605</span>`).join('')}</div>
        <p class="re-big">${last.e} of ${last.p} points</p><p class="muted">${s === 3 ? 'Outstanding!' : s === 2 ? 'Nice work!' : 'Keep going. Every round makes you sharper.'}</p>`;
      if (st.star === st.r) body += st.starWon ? '<p class="boss-won">\u2B50 You won your Star Bet! +15 \u{1FA99}</p>' : '<p class="muted">\u2B50 No 3 stars this time, so the Star Bet did not pay.</p>';
      if (s === 3) { setTimeout(confetti, 50); beep('star'); }
    }
    const sil = isLast && S.shopOn ? silverNow() : 0, gold = Math.floor(sil / G.SILVER_RATE);
    if (sil) body += `<div class="silver-box"><p>\u{1F948} You have <b>${sil} silver coin${sil === 1 ? '' : 's'}</b>.</p>${gold ? `<button class="btn small" id="trade">Trade ${gold * G.SILVER_RATE} silver for \u{1FA99} ${gold}</button><p class="muted">Or keep them for pet treats (${G.TREAT_PRICE} silver each).</p>` : '<p class="muted">Keep them for next time.</p>'}</div>`;
    stage().innerHTML = `<div class="intro"><div class="intro-card"><span class="intro-n">${esc(rd.name)}</span>${body}
      <button class="btn primary big" id="next">${isLast ? 'See my results' : 'Next round \u2192'}</button></div></div>`;
    bind('#trade', () => { st.silver = (st.silver || 0) - gold * G.SILVER_RATE; st.coins = (st.coins || 0) + gold; beep('star'); toast(`+${gold} \u{1FA99}`, 'good'); save(true); renderLesson(); });
    bind('#next', () => { if (isLast) completeLesson(L); else { st.r++; st.phase = 'intro'; st.idx = 0; st.item = newItem(); save(); renderLesson(); } });
    document.getElementById('next').focus();
  }

  // ---------- round: reading (pages) ----------
  function renderRead(L, rd) {
    const st = S.st, P = pages(L), pg = Math.min(st.page || 0, P.length - 1);
    const used = new Set();
    for (let i = 0; i < pg; i++) P[i].forEach(p => markVocab(esc(p), L, used));
    const words = P[pg].join(' ').split(/\s+/).length, minSec = Math.max(8, Math.round(words / 250 * 60 * 0.6));
    stage().innerHTML = `<div class="reader">
      <article class="paper book" id="paper">${pg === 0 ? `<h1 class="p-title">${esc(L.title)}</h1><p class="p-genre">${esc(L.genre)}</p>` : ''}
        ${P[pg].map(p => `<p>${markVocab(esc(p), L, used)}</p>`).join('')}</article>
      <div class="reader-nav"><button class="btn ghost" id="prev" ${pg === 0 ? 'disabled' : ''}>\u2190 Back</button>
        <span class="pg-mid">${SAY.button('rd' + L.num + '-' + pg, 'Read to me')}<span class="pg">Page ${pg + 1} of ${P.length}</span></span>
        <button class="btn primary" id="turn"><span class="fill" id="fill"></span><span class="lbl">${pg + 1 < P.length ? 'Next page \u2192' : 'Finish reading \u2714'}</span></button></div>
      <p class="tip">Tip: tap an underlined word to see what it means.</p></div>`;
    wireVocab(stage());
    SAY.wire('rd' + L.num + '-' + pg, () => {
      const paras = [...document.querySelectorAll('#paper > p:not(.p-genre)')];
      return (pg === 0 ? [{ text: L.title + '.' }] : []).concat(paras.map(el => ({ text: el.textContent, el })));
    });
    const btn = document.getElementById('turn'), fill = document.getElementById('fill');
    const seen = (st.seenPages = st.seenPages || []);
    const already = seen.includes(pg);
    let t = already ? minSec : 0;
    btn.disabled = !already;
    fill.style.width = already ? '100%' : '0%';
    const iv = setInterval(() => {
      if (!document.body.contains(btn)) { clearInterval(iv); return; }
      if (document.hidden) return;
      t += 0.25; fill.style.width = Math.min(100, 100 * t / minSec) + '%';
      if (t >= minSec) { btn.disabled = false; clearInterval(iv); }
    }, 250);
    btn.addEventListener('click', () => {
      clearInterval(iv); if (!seen.includes(pg)) seen.push(pg);
      if (pg + 1 < P.length) { st.page = pg + 1; save(); renderLesson(); }
      else { st.rp = [0, 0]; endRound(); }
    });
    bind('#prev', () => { clearInterval(iv); st.page = Math.max(0, pg - 1); renderLesson(); });
  }

  // ---------- free hints ----------
  // The paragraph that shares the most (and the rarest) words with a line of text.
  function bestPara(L, text) {
    const ws = t => new Set(String(t).toLowerCase().match(/[a-z0-9]{3,}/g) || []), P = L.passage.map(ws);
    let best = 0, top = -1;
    P.forEach((p, i) => { let n = 0; ws(text).forEach(w => { if (p.has(w)) n += 1 / P.filter(x => x.has(w)).length; }); if (n > top) { top = n; best = i; } });
    return best;
  }
  function paraFromHint(L, q) {
    const m = /paragraphs? (\d+)/i.exec(q.hint || ''), i = m ? +m[1] - 1 : -1;
    return L.passage[i] ? i : null;
  }
  const hintBtn = show => show ? `<button class="btn small free-hint" id="freeHint" title="A right answer with a free hint earns a silver coin instead of gold">\u{1F4A1} Free hint</button>` : '';
  // The free hint is always there. It earns silver; a Hint Scroll shows the same hint and keeps the gold.
  function wireHint(it, show) { bind('#freeHint', () => { it.hintShown = true; it.pu = it.pu || 'free'; if (show) show(); save(); renderLesson(); }); }
  function showStory(L) {
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="intro-card modal-card story-card"><article class="paper">${passageHTML(L)}</article><button class="btn primary big" id="stOk">Back to the round</button></div>`;
    document.body.appendChild(o); wireVocab(o);
    o.querySelector('#stOk').addEventListener('click', () => o.remove());
  }

  // ---------- multiple-choice rounds ----------
  function mcItem(L, rd, i) {
    if (rd.type === 'trail') { const q = L.questions[i]; return { prompt: q.q, tag: q.skill, opts: q.o, a: q.a, hint: q.hint, para: paraFromHint(L, q), why: q.why, tries: 2, side: true, count: L.questions.length }; }
    if (rd.type === 'tf') { const s = L.tf[i]; return { prompt: s.s, tag: 'True or false?', opts: ['True', 'False'], a: s.t ? 0 : 1, hint: `Read paragraph ${bestPara(L, s.s) + 1} again. It is lit up in the story.`, para: bestPara(L, s.s), why: s.why, tries: 1, fixed: true, side: true, tf: true, count: L.tf.length }; }
    if (rd.type === 'spot') {
      const w = L.spelling.words[i], opts = spellOptions(w.w, L.num, 3);
      return { prompt: blankOut(w.s, w.w), tag: 'Pick the correct spelling', sub: 'Meaning: ' + w.d, opts, a: opts.indexOf(w.w), hint: `The right spelling ends with \u201C${w.w.slice(-3)}\u201D. Tap \u201CHear the word\u201D and listen for each sound.`, why: '', tries: 2, fixed: true, speak: w, count: L.spelling.words.length, big: true };
    }
    if (rd.type === 'context') {
      const V = L.vocab.filter(v => sentencesWith(L, v.w)), v = V[i];
      const sent = sentencesWith(L, v.w).trim();
      const opts = shuffled(L.vocab.map(x => x.w), L.num + 'c' + i);
      return { prompt: blankOut(sent, v.w), tag: 'Which word fits?', opts, a: opts.indexOf(v.w), hint: `Look for the word that means \u201C${v.d}.\u201D`, why: `\u201C${v.w}\u201D means ${v.d}.`, tries: 2, fixed: true, count: V.length };
    }
    return null;
  }
  const blankOut = (sentence, word) => esc(sentence).replace(new RegExp('\\b' + escRe(esc(word)) + '\\b', 'i'), '<span class="blank"></span>');
  function optOrder(q, seed) { return q.fixed ? q.opts.map((_, i) => i) : shuffled(q.opts.map((_, i) => i), seed); }
  function mcBlock(q, it, seed) {
    const order = optOrder(q, seed);
    const letter = i => 'ABCD'[order.indexOf(i)];
    const opts = `<div class="opts ${q.tf ? 'tf' : ''} ${q.big ? 'bigopts' : ''}">${order.map((i, pos) => {
      const gone = (it.removed || []).includes(i) && !it.done;
      const cls = it.done && i === q.a ? 'right' : it.picks.includes(i) ? 'wrong' : gone ? 'gone' : '';
      return `<button class="opt ${cls}" data-i="${i}" ${it.done || it.picks.includes(i) || gone ? 'disabled' : ''}>${q.tf ? '' : `<span class="opt-l">${'ABCD'[pos]}</span>`}<span>${esc(q.opts[i])}</span></button>`;
    }).join('')}</div>`;
    let fb = '';
    if (it.done && it.ok) fb = `<p class="fb-ok"><b>${it.tries ? 'Got it on the second try!' : 'Correct!'}</b> ${esc(q.why || '')}</p>`;
    else if (it.done) fb = `<p class="fb-bad"><b>${q.tf ? `It's ${q.opts[q.a].toLowerCase()}.` : `The answer is ${letter(q.a)}.`}</b> ${esc(q.why || '')}</p>`;
    else if (it.tries) fb = `<p class="fb-bad"><b>Not quite.</b> ${esc(q.hint || '')} Try again!</p>`;
    else if (it.hintShown && q.hint) fb = `<p class="fb-hint">\u{1F4A1} ${esc(q.hint)}</p>`;
    return { opts, fb };
  }
  function streakHTML() { const s = S.st.streak; return s >= 2 ? `<span class="streak">\u{1F525} ${s} in a row</span>` : ''; }
  // which power-ups fit a multiple-choice item right now
  function mcPU(q, it) {
    const ids = [];
    if (it.done || it.tries) return ids;
    if (q.hint && !it.hintShown) ids.push('hint');
    if (!q.tf && q.opts.length >= 3 && !it.removed) ids.push('fifty');
    if (q.tf && !it.extra) ids.push('second');
    return ids;
  }
  function mcHandlers(q, it, seed) {
    return {
      hint: () => { it.hintShown = true; },
      fifty: () => { it.removed = shuffled(q.opts.map((_, i) => i).filter(i => i !== q.a && !it.picks.includes(i)), 'ff' + seed).slice(0, q.opts.length >= 4 ? 2 : 1); it.pu = 'fifty'; },
      second: () => { it.extra = 1; }
    };
  }
  function pips(n, idx) { let h = '<div class="pips">'; for (let i = 0; i < n; i++) h += `<span class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></span>`; return h + '</div>'; }
  function renderMC(L, rd) {
    const st = S.st, q = mcItem(L, rd, st.idx), it = st.item, b = mcBlock(q, it, L.num + rd.type + st.idx);
    const sayKey = 'q' + L.num + rd.type + st.idx;
    const card = `<section class="qcard">
      <div class="qmeta"><span>${st.idx + 1} of ${q.count}</span><span class="skill">${esc(q.tag)}</span>${streakHTML()}${q.speak ? SAY.button(sayKey, 'Hear the word', 'qm-say') : SAY.button(sayKey, 'Read it to me', 'qm-say')}</div>${pips(q.count, st.idx)}
      <div class="help-row">${hintBtn(q.hint && !it.done && !it.tries && !it.hintShown)}${puBar(mcPU(q, it))}</div>${it.extra && !it.done ? `<p class="pu-on">${G.POWER.second.icon} Second Chance is on: you get two tries.</p>` : ''}
      <h2 class="q ${q.big ? 'q-sent' : ''}">${q.big || rd.type === 'context' ? q.prompt : esc(q.prompt)}</h2>${q.sub ? `<p class="clue">${esc(q.sub)}</p>` : ''}
      ${b.opts}<div class="fb">${b.fb}</div>
      ${it.done ? `<div class="actions"><button class="btn primary" id="next">${st.idx + 1 < q.count ? 'Next \u2192' : 'Finish round'}</button></div>` : ''}</section>`;
    stage().innerHTML = q.side
      ? `<div class="split"><article class="paper" id="paper">${passageHTML(L)}</article>${card}</div>`
      : `<div class="solo">${card}</div>`;
    const p = document.getElementById('paper'); if (p && st.paperTop) p.scrollTop = st.paperTop;
    if (p && q.para != null && !it.done && (it.hintShown || it.tries)) {
      const el = p.querySelectorAll('p')[q.para];
      if (el) { el.classList.add('hint-para'); if (it.hintAt !== st.idx) { it.hintAt = st.idx; st.paperTop = p.scrollTop = Math.max(0, el.offsetTop - p.offsetTop - 20); } }
    }
    if (p) { p.addEventListener('scroll', () => { st.paperTop = p.scrollTop; }, { passive: true }); wireVocab(p); }
    document.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => {
      if (it.done) return;
      const i = +btn.dataset.i;
      if (i === q.a) { it.done = true; it.ok = true; score(true, it.tries); if (it.tries) miss(rd, stripTags(q.prompt), it.picks.map(x => q.opts[x]), q.opts[q.a]); }
      else {
        it.picks.push(i); it.tries++;
        if (it.tries >= q.tries + (it.extra || 0)) { it.done = true; it.ok = false; score(false, it.tries); miss(rd, stripTags(q.prompt), it.picks.map(x => q.opts[x]), q.opts[q.a]); }
        else { beep('bad'); breakStreak(); }
      }
      save(); renderLesson();
    }));
    wirePU(mcHandlers(q, it, L.num + rd.type + st.idx)); wireHint(it);
    SAY.wire(sayKey, () => q.speak ? wordParts(q.speak) : questionParts(stripTags(q.prompt), q.tf ? [] : optOrder(q, L.num + rd.type + st.idx).map(i => q.opts[i]), q.tf ? 'True or false?' : ''));
    bind('#next', () => nextItem(q.count));
    const nx = document.getElementById('next'); if (nx) nx.focus();
  }
  const stripTags = h => String(h).replace(/<span class="blank"><\/span>/g, '____').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  // What the read-aloud buttons say.
  const wordParts = w => [w.w + '.', w.s, w.w + '.'];
  function questionParts(prompt, opts, lead) {
    const parts = [];
    if (lead) parts.push(lead);
    parts.push(String(prompt).replace(/_{2,}/g, ' blank '));
    // The letter is its own piece so each choice has one recorded clip, whatever its letter.
    (opts || []).forEach((o, i) => { parts.push('ABCD'[i] + '.'); parts.push(String(o) + '.'); });
    return parts;
  }

  // ---------- round: Letter Lab ----------
  function renderLetters(L, rd) {
    const st = S.st, words = L.spelling.words, w = words[st.idx], it = st.item, word = w.w.toLowerCase();
    const decoys = shuffled('aeioulnrst'.split('').filter(c => !word.includes(c)).concat(['e', 'i', 'a']), L.num + word).slice(0, 2);
    const noTricks = st.sweep === st.r;
    const tiles = shuffled([...word, ...(noTricks ? [] : decoys)], 'tiles' + L.num + word);
    const slots = [...word].map((_, i) => {
      const ti = it.placed[i], ch = ti != null ? tiles[ti] : '';
      return `<button class="slot ${ch ? 'full' : ''} ${it.wrongPos.includes(i) ? 'wrongpos' : ''}" data-s="${i}" ${it.done && !it.copy ? 'disabled' : ''}>${esc(ch)}</button>`;
    }).join('');
    const tileHTML = tiles.map((c, i) => `<button class="tile ${it.placed.includes(i) ? 'used' : ''}" data-t="${i}" ${it.placed.includes(i) || (it.done && !it.copy) ? 'disabled' : ''}>${esc(c)}</button>`).join('');
    let fb = '';
    if (it.copy) fb = `<p class="fb-bad"><b>The word is <span class="reveal">${esc(w.w)}</span>.</b> Build it once correctly to lock it in.</p>`;
    else if (it.done && it.ok) fb = `<p class="fb-ok"><b>${it.tries ? 'Got it on the second try!' : 'Perfect spelling!'}</b></p>`;
    else if (it.done) fb = `<p class="fb-ok"><b>Locked in!</b> This word goes on your practice list.</p>`;
    else if (it.tries) fb = `<p class="fb-bad"><b>Almost!</b> The red boxes have the wrong letter. Tap them to send the letters back, then fix them.</p>`;
    else if (it.hintShown) fb = `<p class="fb-hint">\u{1F4A1} The word starts with \u201C${esc(word.slice(0, it.peek ? 2 : 1))}\u201D. ${it.peek ? 'Those letters are' : "It's"} in place for you.</p>`;
    const full = it.placed.filter(x => x != null).length === word.length;
    stage().innerHTML = `<div class="solo"><section class="qcard lab">
      <div class="qmeta"><span>Word ${st.idx + 1} of ${words.length}</span><span class="skill">Spelling</span>${streakHTML()}</div>${pips(words.length, st.idx)}
      ${!it.done && !it.tries && !it.hintShown ? `<div class="help-row">${hintBtn(true)}${puBar(['hint', 'peek'])}</div>` : ''}
      <div class="lab-top">${SAY.button('lab' + L.num + '-' + st.idx, 'Hear it')}<p class="q-sent">${blankOut(w.s, w.w)}</p></div>
      <p class="clue">Meaning: ${esc(w.d)}</p>
      <div class="slots">${slots}</div><div class="tiles">${tileHTML}</div><div class="fb">${fb}</div>
      <div class="actions">${it.done && !it.copy ? `<button class="btn primary" id="next">${st.idx + 1 < words.length ? 'Next word \u2192' : 'Finish round'}</button>`
        : `<button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="check" ${full ? '' : 'disabled'}>${it.copy ? 'Lock it in' : 'Check'}</button>`}</div>
      </section></div>`;
    document.querySelectorAll('.tile').forEach(t => t.addEventListener('click', () => {
      const slot = [...word].findIndex((_, i) => it.placed[i] == null); if (slot < 0) return;
      it.placed[slot] = +t.dataset.t; it.wrongPos = it.wrongPos.filter(x => x !== slot); beep('tick'); renderLesson();
    }));
    document.querySelectorAll('.slot').forEach(s => s.addEventListener('click', () => { const i = +s.dataset.s; if (it.placed[i] == null) return; it.placed[i] = null; it.wrongPos = it.wrongPos.filter(x => x !== i); renderLesson(); }));
    bind('#clear', () => { it.placed = []; it.wrongPos = []; renderLesson(); });
    const place = n => {
      it.hintShown = true; it.peek = n > 1; it.placed = []; it.wrongPos = [];
      for (let i = 0; i < n; i++) { const ti = tiles.findIndex((c, k) => c === word[i] && !it.placed.includes(k)); if (ti >= 0) it.placed[i] = ti; }
    };
    wirePU({ hint: () => place(1), peek: () => place(2) });
    wireHint(it, () => place(1));
    SAY.wire('lab' + L.num + '-' + st.idx, () => wordParts(w));
    bind('#next', () => nextItem(words.length));
    bind('#check', () => {
      const built = [...word].map((_, i) => tiles[it.placed[i]]).join('');
      if (it.copy) { if (built === word) { it.copy = false; beep('good'); } else { it.wrongPos = [...word].map((c, i) => built[i] !== c ? i : -1).filter(i => i >= 0); beep('bad'); } save(); renderLesson(); return; }
      (it.attempts = it.attempts || []).push(built);
      if (built === word) { it.done = true; it.ok = true; score(true, it.tries); if (it.tries) miss(rd, w.w, it.attempts.slice(0, -1), w.w); }
      else {
        it.tries++;
        it.wrongPos = [...word].map((c, i) => built[i] !== c ? i : -1).filter(i => i >= 0);
        if (it.tries >= 2) { it.done = true; it.ok = false; it.copy = true; it.placed = []; it.wrongPos = []; score(false, it.tries); miss(rd, w.w, it.attempts.slice(), w.w); }
        else { beep('bad'); breakStreak(); }
      }
      save(); renderLesson();
    });
  }

  // ---------- round: Timeline ----------
  function renderTimeline(L, rd) {
    const st = S.st, ev = L.timeline, it = st.item, n = ev.length;
    const cards = shuffled(ev.map((_, i) => i), 'tl' + L.num);
    if (!it.t0) { it.t0 = 1; it.firstOk = []; }
    const slots = ev.map((_, i) => {
      const e = it.placed[i];
      const cls = it.done ? (e === i ? 'rightpos' : 'wrongpos') : it.wrongPos.includes(i) ? 'wrongpos' : '';
      return `<button class="tslot ${e != null ? 'full' : ''} ${cls}" data-s="${i}" ${it.done ? 'disabled' : ''}><span class="tnum">${i + 1}</span><span>${e != null ? esc(ev[e]) : ''}</span></button>`;
    }).join('');
    const pool = cards.map(e => `<button class="tcard ${it.placed.includes(e) ? 'used' : ''}" data-e="${e}" ${it.placed.includes(e) || it.done ? 'disabled' : ''}>${esc(ev[e])}</button>`).join('');
    let fb = '';
    if (it.done) fb = it.ok ? `<p class="fb-ok"><b>${it.tries ? 'Fixed it!' : 'Perfect order!'}</b></p>` : `<p class="fb-bad"><b>Here is the correct order.</b> Green events were in the right place.</p>`;
    else if (it.tries) fb = `<p class="fb-bad"><b>Close!</b> The red events are in the wrong place. Tap them to take them out and try again.</p>`;
    const full = it.placed.filter(x => x != null).length === n;
    stage().innerHTML = `<div class="timeline"><section class="tl-pool"><h2>Events</h2>${it.done ? '' : `<div class="help-row"><button class="btn small free-hint" id="story">\u{1F4A1} Free hint: look back at the story</button>${!it.tries && !it.anchor ? puBar(['anchor']) : ''}</div>`}${pool}</section>
      <section class="tl-slots"><h2>What happened first?</h2>${it.done && !it.ok ? ev.map((e, i) => `<div class="tslot rightpos"><span class="tnum">${i + 1}</span><span>${esc(e)}</span></div>`).join('') : slots}
      <div class="fb">${fb}</div><div class="actions">${it.done ? '<button class="btn primary" id="next">Finish round</button>' : `<button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="check" ${full ? '' : 'disabled'}>Check order</button>`}</div></section></div>`;
    document.querySelectorAll('.tcard').forEach(c => c.addEventListener('click', () => { const s = ev.findIndex((_, i) => it.placed[i] == null); if (s < 0) return; it.placed[s] = +c.dataset.e; it.wrongPos = it.wrongPos.filter(x => x !== s); beep('tick'); renderLesson(); }));
    document.querySelectorAll('.tslot[data-s]').forEach(s => s.addEventListener('click', () => { const i = +s.dataset.s; if (it.placed[i] == null) return; it.placed[i] = null; it.wrongPos = it.wrongPos.filter(x => x !== i); renderLesson(); }));
    bind('#clear', () => { it.placed = []; it.wrongPos = []; renderLesson(); });
    bind('#story', () => showStory(L));
    wirePU({ anchor: () => { it.anchor = true; it.placed = []; it.wrongPos = []; it.placed[0] = 0; it.placed[n - 1] = n - 1; } });
    bind('#next', () => nextItem(1));
    bind('#check', () => {
      const right = ev.map((_, i) => it.placed[i] === i);
      if (it.tries === 0) {
        right.forEach((r, i) => { st.rp[1] += 2; if (r) { st.rp[0] += 2; it.firstOk.push(i); } });
        if (it.firstOk.length) { const got = addCoins(it.firstOk.length); toast(`+${got} \u{1FA99}`, 'good'); setTimeout(refreshCoins, 0); }
        if (right.every(Boolean)) { it.done = true; it.ok = true; beep('good'); }
        else { it.tries = 1; it.wrongPos = right.map((r, i) => r ? -1 : i).filter(i => i >= 0); beep('bad'); breakStreak(); }
      } else {
        right.forEach((r, i) => { if (r && !it.firstOk.includes(i)) st.rp[0] += 1; });
        it.done = true; it.ok = right.every(Boolean); beep(it.ok ? 'good' : 'bad');
        if (!it.ok) miss(rd, 'Put the events in order', ev.map((_, i) => ev[it.placed[i]]), ev.join(' \u2192 '));
      }
      save(); renderLesson();
    });
  }

  // ---------- round: Match Up ----------
  function renderMatch(L, rd) {
    const st = S.st, it = st.item;
    const pairs = L.vocab.map(v => ({ w: v.w, d: v.d })).concat(L.spelling.words.slice(0, 2).map(x => ({ w: x.w, d: x.d })));
    const left = shuffled(pairs.map((_, i) => i), 'ml' + L.num), right = shuffled(pairs.map((_, i) => i), 'mr' + L.num);
    if (!it.t0) it.t0 = Date.now();
    const done = it.matched.length === pairs.length;
    const dim = i => !!(it.half && it.half.w === it.sel && !it.half.keep.includes(i) && !it.matched.includes(i));
    stage().innerHTML = `<div class="solo wide"><section class="qcard">
      <div class="qmeta"><span>${it.matched.length} of ${pairs.length} matched</span><span class="skill">Tap a word, then its meaning</span>${streakHTML()}</div>
      ${done ? '' : `<div class="help-row">${it.sel != null && !(it.half && it.half.w === it.sel) ? hintBtn(true) : `<span class="muted">${it.half && it.half.w === it.sel ? '\u{1F4A1} It is one of the two bright meanings.' : 'Need help? Tap a word, then tap the free hint.'}</span>`}</div>`}
      <div class="match"><div class="mcol">${left.map(i => `<button class="mw ${it.matched.includes(i) ? 'locked' : ''} ${it.sel === i ? 'sel' : ''}" data-w="${i}" ${it.matched.includes(i) ? 'disabled' : ''}>${esc(pairs[i].w)}</button>`).join('')}</div>
        <div class="mcol defs">${right.map(i => `<button class="md ${it.matched.includes(i) ? 'locked' : ''} ${dim(i) ? 'dim' : ''}" data-d="${i}" ${it.matched.includes(i) || dim(i) ? 'disabled' : ''}>${esc(pairs[i].d)}</button>`).join('')}</div></div>
      ${done ? `<div class="fb"><p class="fb-ok"><b>All matched in ${Math.round((it.t1 - it.t0) / 1000)} seconds!</b></p></div><div class="actions"><button class="btn primary" id="next">Finish round</button></div>` : ''}
      </section></div>`;
    document.querySelectorAll('.mw').forEach(b => b.addEventListener('click', () => { it.sel = +b.dataset.w; renderLesson(); }));
    document.querySelectorAll('.md').forEach(b => b.addEventListener('click', () => {
      if (it.sel == null) { toast('Tap a word first', 'info'); return; }
      const d = +b.dataset.d;
      if (d === it.sel) {
        const tries = it.missed.includes(d) ? 1 : 0;
        it.matched.push(d); it.pu = (it.helped || []).includes(d) ? 'free' : null; score(true, tries); if (tries) miss(rd, pairs[d].w, ['wrong meaning picked first'], pairs[d].d);
        it.sel = null;
        if (it.matched.length === pairs.length) it.t1 = Date.now();
        save(); renderLesson();
      } else {
        if (!it.missed.includes(it.sel)) it.missed.push(it.sel);
        breakStreak(); beep('bad');
        b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400);
      }
    }));
    bind('#freeHint', () => {
      const w = it.sel, other = shuffled(pairs.map((_, i) => i).filter(i => i !== w && !it.matched.includes(i)), 'mh' + w)[0];
      it.half = { w, keep: other == null ? [w] : [w, other] }; (it.helped = it.helped || []).push(w); save(); renderLesson();
    });
    bind('#next', () => nextItem(1));
  }

  // ---------- round: Grammar Fix-It ----------
  function renderGrammar(L, rd) {
    const st = S.st, g = L.grammar;
    const rule = `<div class="rule"><h2>\u{1F4D0} ${esc(g.topic)}</h2>${g.teach.map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="examples">${g.examples.map(e => `<p class="ex-bad"><span>\u2718</span>${esc(e.bad)}</p><p class="ex-good"><span>\u2714</span>${esc(e.good)}</p>`).join('')}</div></div>`;
    if (!st.ruleSeen) {
      stage().innerHTML = `<div class="solo wide"><section class="qcard"><div class="say-row">${SAY.button('rule' + L.num, 'Read the rule to me')}</div>${rule}<div class="actions"><button class="btn primary big" id="got">Got it! Start \u2192</button></div></section></div>`;
      SAY.wire('rule' + L.num, () => [g.topic + '.'].concat(g.teach, g.examples.map(e => 'Wrong: ' + e.bad + ' Right: ' + e.good)));
      bind('#got', () => { st.ruleSeen = true; save(); renderLesson(); });
      return;
    }
    const item = g.items[st.idx], it = st.item, n = g.items.length;
    let body = '', fb = '', actions = '';
    if (item.type === 'mc') {
      const q = { prompt: item.q, opts: item.o, a: item.a, hint: item.hint, why: item.why, tries: 2 };
      const b = mcBlock(q, it, L.num + 'g' + st.idx); body = b.opts; fb = b.fb;
    } else {
      const ans = item.answers[0].split(' '), wrong = item.sentence.split(' ');
      const pool = ans.slice(), decoys = [];
      wrong.forEach(t => { const k = pool.indexOf(t); if (k >= 0) pool.splice(k, 1); else decoys.push(t); });
      const tiles = shuffled([...ans, ...decoys], 'gt' + L.num + st.idx);
      const slots = ans.map((_, i) => { const ti = it.placed[i]; return `<button class="wslot ${ti != null ? 'full' : ''} ${it.wrongPos.includes(i) ? 'wrongpos' : ''}" data-s="${i}" ${it.done ? 'disabled' : ''}>${ti != null ? esc(tiles[ti]) : ''}</button>`; }).join('');
      body = `<p class="g-sent"><span class="g-lab">Fix this:</span> ${esc(item.sentence)}</p>` + (it.done
        ? `<p class="g-answer"><span class="g-lab">Correct:</span> ${esc(item.answers[0])}</p>`
        : `<div class="wslots">${slots}</div><div class="wtiles">${tiles.map((t, i) => `<button class="wtile ${it.placed.includes(i) ? 'used' : ''}" data-t="${i}" ${it.placed.includes(i) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>`);
      if (it.done) fb = it.ok ? `<p class="fb-ok"><b>${it.tries ? 'Fixed on the second try!' : 'Correct!'}</b> ${esc(item.why || '')}</p>` : `<p class="fb-bad"><b>Compare your sentence with the correct one.</b> ${esc(item.why || '')}</p>`;
      else if (it.tries) fb = `<p class="fb-bad"><b>Not yet.</b> ${esc(item.hint)} The red boxes need a different tile.</p>`;
      else if (it.hintShown) fb = `<p class="fb-hint">\u{1F4A1} ${esc(item.hint || '')}</p>`;
      const full = it.placed.filter(x => x != null).length === ans.length;
      if (!it.done) actions = `<button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="gcheck" ${full ? '' : 'disabled'}>Check</button>`;
      st._g = { ans, tiles };
    }
    if (it.done) actions = `<button class="btn primary" id="next">${st.idx + 1 < n ? 'Next \u2192' : 'Finish round'}</button>`;
    const gq = item.type === 'mc' ? { opts: item.o, a: item.a, hint: item.hint } : null;
    const gIds = item.type === 'mc' ? mcPU(gq, it) : (!it.done && !it.tries && !it.hintShown && item.hint ? ['hint'] : []);
    stage().innerHTML = `<div class="split gram"><aside class="rule-side">${rule}</aside><section class="qcard">
      <div class="qmeta"><span>${st.idx + 1} of ${n}</span><span class="skill">${item.type === 'mc' ? 'Choose' : 'Rebuild the sentence'}</span>${streakHTML()}${SAY.button('g' + L.num + '-' + st.idx, 'Read it to me', 'qm-say')}</div>${pips(n, st.idx)}<div class="help-row">${hintBtn(item.hint && !it.done && !it.tries && !it.hintShown)}${puBar(gIds)}</div>
      <h2 class="q">${esc(item.q)}</h2>${body}<div class="fb">${fb}</div><div class="actions">${actions}</div></section></div>`;
    SAY.wire('g' + L.num + '-' + st.idx, () => item.type === 'mc'
      ? questionParts(item.q, optOrder({ opts: item.o }, L.num + 'g' + st.idx).map(i => item.o[i]))
      : questionParts(item.q).concat(['Fix this: ' + item.sentence]));
    document.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => {
      if (it.done) return; const i = +btn.dataset.i;
      if (i === item.a) { it.done = true; it.ok = true; score(true, it.tries); if (it.tries) miss(rd, item.q, it.picks.map(x => item.o[x]), item.o[item.a]); }
      else { it.picks.push(i); it.tries++; if (it.tries >= 2) { it.done = true; score(false, 2); miss(rd, item.q, it.picks.map(x => item.o[x]), item.o[item.a]); } else { beep('bad'); breakStreak(); } }
      save(); renderLesson();
    }));
    document.querySelectorAll('.wtile').forEach(t => t.addEventListener('click', () => { const s = st._g.ans.findIndex((_, i) => it.placed[i] == null); if (s < 0) return; it.placed[s] = +t.dataset.t; it.wrongPos = it.wrongPos.filter(x => x !== s); beep('tick'); renderLesson(); }));
    document.querySelectorAll('.wslot').forEach(s => s.addEventListener('click', () => { const i = +s.dataset.s; if (it.placed[i] == null) return; it.placed[i] = null; it.wrongPos = it.wrongPos.filter(x => x !== i); renderLesson(); }));
    bind('#clear', () => { it.placed = []; it.wrongPos = []; renderLesson(); });
    wirePU(item.type === 'mc' ? mcHandlers(gq, it, L.num + 'g' + st.idx) : { hint: () => { it.hintShown = true; } });
    wireHint(it);
    bind('#next', () => nextItem(n));
    bind('#gcheck', () => {
      const { ans, tiles } = st._g, built = ans.map((_, i) => tiles[it.placed[i]]);
      (it.attempts = it.attempts || []).push(built.join(' '));
      if (built.join(' ') === ans.join(' ')) { it.done = true; it.ok = true; score(true, it.tries); if (it.tries) miss(rd, item.sentence, it.attempts.slice(0, -1), item.answers[0]); }
      else {
        it.tries++; it.wrongPos = ans.map((a, i) => built[i] !== a ? i : -1).filter(i => i >= 0);
        if (it.tries >= 2) { it.done = true; it.ok = false; score(false, 2); miss(rd, item.sentence, it.attempts.slice(), item.answers[0]); }
        else { beep('bad'); breakStreak(); }
      }
      save(); renderLesson();
    });
  }

  // ---------- round: Lightning / Final Review ----------
  function lightningPool(L, boss) {
    const lessons = boss ? [1, 2, 3, 4].map(d => lessonOf((L.week - 1) * 4 + d)).filter(Boolean) : [L];
    const pool = [];
    lessons.forEach(x => {
      x.spelling.words.forEach(w => { const o = spellOptions(w.w, Math.random(), 2); pool.push({ q: 'Which is spelled correctly?', opts: o, a: o.indexOf(w.w) }); });
      const words = x.vocab.concat(x.spelling.words.map(s => ({ w: s.w, d: s.d })));
      words.forEach(v => { const others = shuffled(words.filter(o => o.w !== v.w), Math.random()).slice(0, 2).map(o => o.w); const o = shuffled([v.w, ...others], Math.random()); pool.push({ q: `Which word means \u201C${v.d}\u201D?`, opts: o, a: o.indexOf(v.w) }); });
      (x.tf || []).forEach(s => pool.push({ q: s.s, opts: ['True', 'False'], a: s.t ? 0 : 1, tf: true }));
    });
    return shuffled(pool, Math.random());
  }
  const capFor = rd => (rd.boss ? 30 : 15) * (S.st.charge === S.st.r ? 5 / 3 : 1);
  function renderLightning(L, rd) {
    const st = S.st;
    if (!lightning) {
      lightning = { pool: lightningPool(L, rd.boss), i: 0, right: 0, head: rd.boss && st.head === st.r ? 3 : 0, xp: !rd.boss && st.head === st.r ? 4 : 0, streak: 0, best: 0, left: rd.boss ? 90 : 60, lock: false };
      lightning.timer = setInterval(() => {
        lightning.left--;
        const el = document.getElementById('ltime'); if (el) { el.textContent = lightning.left; el.parentElement.classList.toggle('hurry', lightning.left <= 10); }
        const bar = document.getElementById('lbar'); if (bar) bar.style.width = Math.min(100, 100 * lightning.left / (rd.boss ? 90 : 60)) + '%';
        if (lightning.left <= 0) {
          clearInterval(lightning.timer);
          const xp = Math.min(lightning.xp, capFor(rd)), right = lightning.right, head = lightning.head; st.lbest = lightning.best; lightning = null;
          const got = addCoins(xp); st.rp = [got, right];
          if (rd.boss) st.bossWon = right + head >= G.BOSS_HP;
          endRound();
        }
      }, 1000);
    }
    const lt = lightning, q = lt.pool[lt.i % lt.pool.length];
    const hp = Math.max(0, G.BOSS_HP - lt.right - lt.head), dbl = multNow(), cap = capFor(rd);
    const boss = rd.boss ? `<div class="boss ${hp === 0 ? 'beaten' : ''}"><span class="boss-i">${hp === 0 ? '\u{1F4A5}' : '\u{1F916}'}</span><span class="boss-t"><b>${hp === 0 ? 'Boss Bot beaten!' : 'Boss Bot'}</b><span class="boss-hp"><span style="width:${100 * hp / G.BOSS_HP}%"></span></span></span><span class="boss-n">${hp} / ${G.BOSS_HP}</span></div>` : '';
    stage().innerHTML = `<div class="solo"><section class="qcard bolt">
      <div class="lhead"><span class="ltimer"><span id="ltime">${lt.left}</span>s</span><span class="lscore">\u{1FA99} +${Math.min(lt.xp, cap) * dbl}</span>${lt.streak >= 2 ? `<span class="streak">\u{1F525} ${lt.streak}</span>` : ''}${!lt.frozen ? puBar(['freeze']) : ''}</div>
      <div class="lbar-t"><span id="lbar" style="width:${Math.min(100, 100 * lt.left / (rd.boss ? 90 : 60))}%"></span></div>${boss}
      <h2 class="q lq">${esc(q.q)}</h2>
      <div class="opts ${q.tf ? 'tf' : ''} lopts">${q.opts.map((o, i) => `<button class="opt" data-i="${i}"><span>${esc(o)}</span></button>`).join('')}</div>
      <p class="muted center-t">${rd.boss ? `Boss Battle: 2 coins per right answer (up to ${cap}). 12 right beats the Boss Bot!` : `1 coin per right answer (up to ${cap}).`}${dbl > 1 ? ` ${dbl === 3 ? 'Triple' : 'Double'} Coins is on!` : ''}</p></section></div>`;
    wirePU({ freeze: () => { lt.left += 15; lt.frozen = true; } });
    document.querySelectorAll('.lopts .opt').forEach(b => b.addEventListener('click', () => {
      if (lt.lock || !lightning) return; lt.lock = true;
      const ok = +b.dataset.i === q.a;
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) { const r = document.querySelector(`.lopts .opt[data-i="${q.a}"]`); if (r) r.classList.add('right'); }
      if (ok) { lt.right++; lt.streak++; lt.best = Math.max(lt.best, lt.streak); lt.xp += rd.boss ? 2 : 1; beep('good'); if (rd.boss && lt.right + lt.head === G.BOSS_HP) { toast('\u{1F4A5} You beat the Boss Bot!', 'hot'); beep('star'); } }
      else { lt.streak = 0; beep('bad'); }
      setTimeout(() => { if (!lightning) return; lt.i++; lt.lock = false; renderLightning(L, rd); }, ok ? 350 : 900);
    }));
  }

  // ---------- finish ----------
  function sectionScores(st) {
    const sc = {};
    ['read', 'word', 'gram'].forEach(k => { const [e, p] = st.pts[k]; sc[k] = p ? Math.round(SECTION_MAX[k] * e / p) : SECTION_MAX[k]; });
    return sc;
  }
  async function completeLesson(L) {
    const st = S.st, sc = sectionScores(st), total = Math.min(100, sc.read + sc.word + sc.gram);
    const ch = G.challengeFor(st.lesson), chalOK = !!ch.test(st, total), chalCoins = chalOK ? G.CHALLENGE_COINS * (st.booster ? 3 : 1) : 0;
    const before = S.results.slice(), coinsBefore = coinsSaved(), perfect = total === 100 ? 10 : 0, goal = goalNow(), goalCoins = goal ? goal.each : 0, earned = (st.coins || 0) + perfect + chalCoins + goalCoins;
    const used = (st.pu && st.pu.used) || [], bossWon = !!st.bossWon;
    stage().innerHTML = '<div class="intro"><div class="intro-card"><p class="muted">Saving your mission…</p></div></div>';
    clearTimeout(saveTimer);
    try {
      const p = await call('f5_complete_lesson', { p_token: S.token, p_lesson: st.lesson, p_score: total, p_comp: sc.read, p_spell: sc.word, p_gram: sc.gram,
        p_writ: earned, p_details: { v: 2, misses: st.misses, rounds: st.log, coins: earned, perfectBonus: perfect, bestStreak: st.best,
          challenge: { id: ch.id, text: ch.text, ok: chalOK, coins: chalCoins }, powerups: used, bossWon, goalCoins }, p_writing: '', p_minutes: Math.round((st.activeMs || 0) / 60000) });
      const misses = st.misses;
      applyPayload(p);
      // treasure chests and shop stats
      const chests = [], gems = []; let petNews = [];
      if (S.shopOn) {
        if (perfect) chests.push({ why: 'Perfect 100', pu: G.randomPower() });
        if (bossWon) chests.push({ why: 'Boss Bot beaten', pu: G.randomPower() });
        if (st.map && total >= 90) chests.push({ why: 'Treasure Map', pu: G.randomPower() }, { why: 'Treasure Map', pu: G.randomPower() });
        chests.forEach(c => grantPower(c.pu));
        if (chalOK) gems.push({ n: G.GEMS.challenge, why: 'Challenge won' });
        if (perfect) gems.push({ n: G.GEMS.perfect, why: 'Perfect 100' });
        if (bossWon) gems.push({ n: G.GEMS.boss, why: 'Boss Bot beaten' });
        if ((st.best || 0) >= 10) gems.push({ n: G.GEMS.streak10, why: `${st.best} in a row` });
        gems.forEach(g => addGems(g.n, g.why));
        S.shop.silver = Math.max(0, (S.shop.silver || 0) + (st.silver || 0));
        petNews = growPet(st.snack ? 2 : 1);
        S.shop.stats.chests += chests.length;
        if (chalOK) S.shop.stats.challenges++;
        if (bossWon) S.shop.stats.bosses++;
        saveShop();
      }
      const newTiers = checkRewards(true);
      renderSummary(L, sc, total, misses, before, coinsBefore, perfect, { ch, chalOK, chalCoins, chests, newTiers, gems, goal, petNews });
    } catch (e) {
      if (/SESSION_ENDED/.test(e.message)) return;
      stage().innerHTML = `<div class="intro"><div class="intro-card"><p class="fb-bad">${esc(e.message)}</p><button class="btn primary" id="retry">Try saving again</button></div></div>`;
      bind('#retry', () => completeLesson(L));
    }
  }
  function renderSummary(L, sc, total, misses, before, coinsBefore, perfect, x) {
    S.view = 'summary';
    x = x || { chests: [], newTiers: [] };
    const c = coinsSaved(), gained = c - coinsBefore, tsNow = townNow(), tb = tsNow.choose ? tsNow : F.townState(coinsBefore), ta = tsNow.choose ? tsNow : F.townState(c);
    const lvB = G.level(coinsBefore).lv, lvA = G.level(c).lv;
    const newBuilt = F.TOWN.slice(tb.built, ta.built), newPrizes = ta.prizes - tb.prizes;
    const had = new Set(F.badgesEarned(before).map(b => b.id)), newB = F.badgesEarned(S.results).filter(b => !had.has(b.id));
    const practice = [...new Set(misses.filter(m => /Letter Lab|Spot the Speller/.test(m.round)).map(m => m.correct))];
    const next = lessonOf(S.current);
    const left = limitOn() && minsToStop() > 0 ? minsToStop() : 999;
    const unlocked = lvA > lvB ? G.CATALOG.filter(i => i.lvl > lvB && i.lvl <= lvA) : [];
    const chips = [];
    if (x.ch) chips.push(x.chalOK ? `<span class="chip win">\u{1F3AF} Challenge won! +${x.chalCoins} \u{1FA99}</span>` : `<span class="chip">\u{1F3AF} Challenge missed: ${esc(x.ch.text)}</span>`);
    if (x.goal) chips.push(`<span class="chip win">\u{1F3AF} Goal bonus: +${x.goal.each} \u{1FA99} (${x.goal.n + 1} of ${x.goal.of})</span>`);
    (x.petNews || []).forEach(t => chips.push(`<span class="chip win">${esc(t)}</span>`));
    (x.gems || []).forEach(g => chips.push(`<span class="chip gem">\u{1F48E} +${g.n} gem${g.n === 1 ? '' : 's'}: ${esc(g.why)}</span>`));
    if (x.newTiers.length) chips.push(`<span class="chip gem">\u{1F48E} +${x.newTiers.length * G.GEMS.badge}: new badge level${x.newTiers.length === 1 ? '' : 's'}</span>`);
    x.chests.forEach(k => chips.push(`<span class="chip win">\u{1F381} ${esc(k.why)}: ${G.POWER[k.pu].icon} ${esc(G.POWER[k.pu].name)}</span>`));
    if (lvA > lvB) chips.push(`<span class="chip lv">⬆️ Level ${lvA}!${unlocked.length ? ` New in the shop: ${unlocked.slice(0, 3).map(i => i.icon).join(' ')}` : ''}</span>`);
    x.newTiers.slice(0, 3).forEach(g => chips.push(`<span class="chip">${G.medalHTML({ t: g.x.t, tier: g.k }, true)} ${esc(g.x.t.name)} ${G.tierName(g.k)} · ${G.POWER[g.pu].icon}</span>`));
    if (x.newTiers.length > 3) chips.push(`<span class="chip">+${x.newTiers.length - 3} more badge levels</span>`);
    newB.forEach(b => chips.push(`<span class="chip">${b.icon} ${esc(b.name)} badge</span>`));
    app.innerHTML = topbar(false) + `<main class="main summary"><section class="sum-card">
      <p class="kicker">Mission ${L.num} complete!</p><h1 class="m-title">${esc(L.title)}</h1>
      <div class="sum-row"><div class="sum-score"><span class="big">${total}</span><span class="of">/ 100</span></div>
        <div class="sum-xp"><span class="gain">+${gained} \u{1FA99}</span><span class="muted">coins earned${perfect ? ' (with +10 for a perfect lesson!)' : ''}</span></div></div>
      <div class="sum-bars">${F.barHTML('Reading', sc.read, 35)}${F.barHTML('Words and spelling', sc.word, 35)}${F.barHTML('Grammar', sc.gram, 30)}</div>
      ${chips.length ? `<div class="chips">${chips.join('')}</div>` : ''}
      ${newBuilt.length ? `<div class="built-new">${newBuilt.map(t => `<span class="bn-i">${t.icon}</span>`).join('')}<div><b>New in your town: ${newBuilt.map(t => esc(t.name)).join(' and ')}!</b><br><span class="muted">Tap your town on the home screen to see it.</span></div></div>` : ''}
      ${tsNow.choose && tsNow.canBuild ? `<div class="built-new"><span class="bn-i">\u{1F528}</span><div><b>You have enough coins to build ${tsNow.canBuild === 1 ? 'something' : tsNow.canBuild + ' things'} in your town!</b><br><span class="muted">Go to your town and choose what to build.</span></div><button class="btn small primary" id="toTown">\u{1F3D8}\uFE0F My Town</button></div>` : ''}
      ${newPrizes > 0 ? `<div class="ticket"><span class="tk-i">\u{1F39F}️</span><div><b>You earned a prize ticket!</b><br>Show this screen to your teacher.</div></div>` : ''}
      ${practice.length ? `<p class="practice"><b>Words to practice:</b> ${practice.map(esc).join(', ')}</p>` : ''}
      <div class="actions">${next && S.current <= F.TOTAL && left > 10 ? `<button class="btn primary big" id="nextL">Start mission ${S.current} →</button>` : ''}<button class="btn big" id="home">Back to home</button>${S.shopOn ? '<button class="btn big" id="toShop">\u{1F6D2} Shop</button>' : ''}</div>
      ${left <= 10 && left > 0 ? `<p class="muted">Only ${Math.max(1, Math.floor(left))} minutes left today. Mission ${S.current} will be waiting next time!</p>` : ''}
      </section></main>`;
    wireTop(); bind('#home', renderHome); bind('#nextL', startLesson); bind('#toShop', () => renderShop()); bind('#toTown', renderTown);
    if (total >= 90 || newB.length || newBuilt.length || x.chests.length || (x.gems || []).length || lvA > lvB) { setTimeout(confetti, 100); beep('star'); }
  }

  // ---------- start ----------
  (async function init() {
    const t = sessionStorage.getItem('folio5_token');
    S.username = sessionStorage.getItem('folio5_user') || '';
    await F.loadContent(F.folderFor(t ? S.username : ''));
    if (t) {
      try {
        if (limitOn() && windowNow() !== 'open') throw new Error('closed');
        const p = await API.call('f5_resume', { p_token: t });
        applyPayload(p); startClock();
        if (S.st) renderLesson(); else renderHome();
        return;
      } catch (e) { sessionStorage.removeItem('folio5_token'); }
    }
    renderSignIn();
  })();
})();
