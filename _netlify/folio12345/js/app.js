// Folio student program.
(function () {
  'use strict';
  const F = window.Folio, API = window.FolioAPI, C = window.FolioCheck, esc = F.esc;
  const app = document.getElementById('app');
  const PTS = { comp: [5, 2], spell: [3, 1], gram: [4, 2] };
  const MAX = { comp: 30, spell: 30, gram: 20, writ: 20 };
  const READ_MIN = 90;            // seconds of active reading before moving on
  const IDLE_MS = 180000;         // time stops counting after 3 minutes with no activity
  const STATIONS = ['Read', 'Questions', 'Spelling', 'Grammar', 'Writing'];

  let S = blank();
  let saveTimer = null, tick = null, ping = null, lastInput = Date.now(), saveState = '';
  let paperKeep = { key: '', top: 0 };

  function blank() { return { token: null, name: '', current: 1, total: 0, results: [], st: null, view: 'signin' }; }
  ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart', 'input'].forEach(e =>
    document.addEventListener(e, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.st) save(true); });

  const lessonOf = n => F.lessons()[n];
  const sum = s => s.comp + s.spell + s.gram + s.writ;
  const bind = (sel, fn) => { const el = document.querySelector(sel); if (el) el.addEventListener('click', fn); };
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const newItem = () => ({ tries: 0, picks: [], done: false, ok: false, pts: 0, copy: false, copyWrong: false, last: '', attempts: [] });

  // ---------- server ----------
  async function call(fn, args, opts) {
    try { return await API.call(fn, args, opts); }
    catch (e) { if (/SESSION_ENDED/.test(e.message)) endSession('Your session ended. Please sign in again.'); throw e; }
  }
  function endSession(msg) { stopTimers(); sessionStorage.removeItem('folio_token'); S = blank(); renderSignIn(msg); }
  function stopTimers() { clearInterval(tick); clearInterval(ping); clearTimeout(saveTimer); tick = ping = saveTimer = null; }
  function startTimers() {
    stopTimers();
    tick = setInterval(onTick, 1000);
    ping = setInterval(() => { if (S.token && S.view !== 'lesson') call('ela_ping', { p_token: S.token }).catch(() => {}); }, 120000);
  }
  function applyPayload(p) {
    S.token = p.token; S.name = p.name; S.current = p.current_lesson; S.total = p.total_score; S.results = p.results || [];
    S.st = (p.state && p.state.lesson === S.current) ? p.state : null;
    sessionStorage.setItem('folio_token', p.token);
  }
  function onTick() {
    if (S.view !== 'lesson' || !S.st || document.hidden) return;
    if (Date.now() - lastInput > IDLE_MS) return;
    S.st.activeMs = (S.st.activeMs || 0) + 1000;
    if (S.st.station === 0) { S.st.readSecs = (S.st.readSecs || 0) + 1; updateReadButton(); }
    if (S.st.activeMs % 60000 === 0) save();
  }
  function save(now) {
    if (!S.st) return;
    clearTimeout(saveTimer);
    setSaveStatus('Saving…');
    saveTimer = setTimeout(doSave, now ? 0 : 1200);
  }
  async function doSave() {
    if (!S.st || !S.token) return;
    try { await call('ela_save_state', { p_token: S.token, p_state: S.st }); setSaveStatus('Saved'); }
    catch (e) { if (!/SESSION_ENDED/.test(e.message)) setSaveStatus('Not saved. Check the internet connection.', true); }
  }
  function setSaveStatus(t, bad) {
    saveState = t;
    const el = document.getElementById('saveStatus');
    if (el) { el.textContent = t; el.classList.toggle('bad', !!bad); }
  }

  // ---------- sign in ----------
  function renderSignIn(msg) {
    S.view = 'signin';
    app.innerHTML = `<main class="signin"><section class="signin-card">
      <h1 class="brand-lg">Folio</h1>
      <p class="signin-sub">Reading, spelling, grammar, and writing. Sign in on any Chromebook and you will pick up exactly where you stopped.</p>
      <form id="signinForm" autocomplete="off">
        <label>Username<input id="u" autocapitalize="off" spellcheck="false" required></label>
        <label>PIN<input id="p" type="password" inputmode="numeric" required></label>
        <button class="btn primary big" type="submit" id="go">Sign in</button>
        <p class="form-msg" id="msg">${esc(msg || '')}</p>
      </form>
      ${API.live ? '' : '<p class="demo-note">Demo mode: progress is saved only on this computer until the database is connected. Try username <b>demo</b> and PIN <b>1234</b>.</p>'}
    </section></main>`;
    document.getElementById('u').focus();
    document.getElementById('signinForm').addEventListener('submit', async ev => {
      ev.preventDefault();
      const b = document.getElementById('go'), m = document.getElementById('msg');
      b.disabled = true; m.textContent = '';
      try {
        const p = await API.call('ela_sign_in', { p_username: document.getElementById('u').value, p_pin: document.getElementById('p').value, p_device: navigator.userAgent.slice(0, 180) });
        if (!p || !p.ok) { m.textContent = (p && p.error) || 'Sign in did not work. Check the username and PIN.'; b.disabled = false; return; }
        applyPayload(p); startTimers(); renderHome();
      } catch (e) { m.textContent = e.message; b.disabled = false; }
    });
  }
  async function signOut() {
    if (S.st) { clearTimeout(saveTimer); try { await call('ela_save_state', { p_token: S.token, p_state: S.st }); } catch (e) { /* keep going */ } }
    try { await API.call('ela_sign_out', { p_token: S.token }); } catch (e) { /* already signed out */ }
    endSession('You are signed out.');
  }

  // ---------- home ----------
  function topbarHome() {
    return `<header class="topbar"><span class="brand">Folio</span><div class="top-right"><span>${esc(S.name)}</span><span>Score <strong>${S.total.toLocaleString()}</strong></span><button class="btn small ghost" id="signout">Sign out</button></div></header>`;
  }
  function routeDesc(L, i) {
    if (i === 0) return `${L.passage.join(' ').split(/\s+/).length} words`;
    if (i === 1) return `${L.questions.length} questions`;
    if (i === 2) return `${L.spelling.words.length} words`;
    if (i === 3) return esc(L.grammar.topic);
    return `At least ${L.writing.min} words`;
  }
  function renderHome() {
    S.view = 'home';
    const n = S.current, L = lessonOf(n), r = F.rank(S.total), av = F.skillAverages(S.results);
    const wk = Math.ceil(n / 4), day = ((n - 1) % 4) + 1;
    let today;
    if (n > F.TOTAL) {
      today = `<p class="kicker">School year complete</p><h1 class="today-title">You finished all ${F.TOTAL} lessons.</h1><p class="today-text">Your final score is ${S.total.toLocaleString()}. Show your teacher your shelf.</p>`;
    } else if (!L) {
      today = `<p class="kicker">Week ${wk}, lesson ${day}</p><h1 class="today-title">Lesson ${n} is on its way.</h1><p class="today-text">The next reading has not been added yet. Tell your teacher you are ready for lesson ${n}.</p>`;
    } else {
      const at = S.st ? S.st.station : 0;
      today = `<p class="kicker">Week ${wk}, lesson ${day}. Lesson ${n} of ${F.TOTAL}.</p>
        <h1 class="today-title">${esc(L.title)}</h1><p class="today-text">${esc(L.genre)}</p>
        <ol class="route">${STATIONS.map((s, i) => `<li class="${S.st && i < at ? 'done' : i === at ? 'next' : ''}"><span class="route-n">${i + 1}</span><span>${s}</span><span class="route-d">${routeDesc(L, i)}</span></li>`).join('')}</ol>
        <button class="btn primary big" id="start">${S.st ? 'Continue lesson' : 'Start lesson'}</button>`;
    }
    app.innerHTML = topbarHome() + `<main class="main home"><section class="today">${today}</section>
      <section class="records">
        <div><div class="shelf-head"><h2>Your shelf</h2><p>Each book is one week of school, and each band is one lesson. Brighter bands mean higher scores.</p></div>${F.shelfHTML(S.results, n)}</div>
        <div class="stats">${F.statHTML('Total score', S.total.toLocaleString())}${F.statHTML('Rank', r.name, r.next ? `${(r.next[0] - S.total).toLocaleString()} points to ${r.next[1]}` : 'Highest rank')}${F.statHTML('Lessons finished', `${S.results.length} of ${F.TOTAL}`)}${F.statHTML('Average score', av ? av.avg + '%' : 'None yet')}</div>
        ${F.skillBarsHTML(av)}
      </section></main>`;
    bind('#signout', signOut); bind('#start', startLesson);
  }

  // ---------- lesson frame ----------
  function startLesson() {
    const n = S.current;
    if (!lessonOf(n)) { renderHome(); return; }
    if (!S.st) S.st = { lesson: n, station: 0, idx: 0, item: newItem(), scores: { comp: 0, spell: 0, gram: 0, writ: 0 }, readSecs: 0, readEnd: false,
      details: { comp: [], spell: [], gram: [], writ: null }, draft: '', checks: 0, firstIssues: null, lastIssues: null, checkedText: null, activeMs: 0 };
    save(true); renderLesson();
  }
  function renderLesson() {
    S.view = 'lesson';
    const st = S.st, L = lessonOf(st.lesson);
    const oldPaper = document.getElementById('paper');
    if (oldPaper) paperKeep = { key: oldPaper.dataset.key, top: oldPaper.scrollTop };
    app.innerHTML = `<header class="topbar lesson-bar"><span class="brand">Folio</span>
      <ol class="stepper">${STATIONS.map((s, i) => `<li class="${i < st.station ? 'done' : i === st.station ? 'now' : ''}"><span>${i + 1}</span>${s}</li>`).join('')}</ol>
      <div class="top-right"><span id="saveStatus" class="save">${esc(saveState)}</span><span>Lesson score <strong>${sum(st.scores)}</strong></span><button class="btn small ghost" id="exit">Save and exit</button></div></header>
      <main class="main lesson" id="stage"></main>`;
    bind('#exit', () => { save(true); renderHome(); });
    [renderRead, renderQuestions, renderSpelling, renderGrammar, renderWriting][st.station](L);
    const p = document.getElementById('paper');
    if (p) { p.dataset.key = st.lesson + '-' + st.station; if (paperKeep.key === p.dataset.key) p.scrollTop = paperKeep.top; }
  }
  const stage = () => document.getElementById('stage');
  function nextStation() { const st = S.st; st.station++; st.idx = 0; st.item = newItem(); paperKeep = { key: '', top: 0 }; save(); renderLesson(); }
  function advanceItem(count) { const st = S.st; st.idx++; st.item = newItem(); if (st.idx >= count) { nextStation(); return; } save(); renderLesson(); }
  function pips(n, idx) { let h = '<div class="pips">'; for (let i = 0; i < n; i++) h += `<span class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></span>`; return h + '</div>'; }
  function passageHTML(L) {
    const used = new Set();
    const paras = L.passage.map(p => {
      let h = esc(p);
      (L.vocab || []).forEach(v => {
        const w = v.w.toLowerCase();
        if (used.has(w)) return;
        const re = new RegExp('\\b(' + escRe(esc(v.w)) + ')\\b', 'i');
        if (re.test(h)) { h = h.replace(re, '<mark class="vw">$1</mark>'); used.add(w); }
      });
      return `<p>${h}</p>`;
    }).join('');
    return `<h1 class="p-title">${esc(L.title)}</h1><p class="p-genre">${esc(L.genre)}</p>${paras}`;
  }

  // ---------- 1. read ----------
  function renderRead(L) {
    stage().innerHTML = `<div class="split"><article class="paper" id="paper" tabindex="0">${passageHTML(L)}<p class="p-end">End of the reading</p></article>
      <aside class="side"><div class="panel"><h2>Words to know</h2><dl class="vocab">${L.vocab.map(v => `<dt>${esc(v.w)}</dt><dd>${esc(v.d)}</dd>`).join('')}</dl></div>
      <div class="panel quiet"><p>Read the whole passage carefully. The underlined words are explained above. The reading stays open while you answer the questions.</p></div>
      <button class="btn primary big" id="doneRead" disabled></button></aside></div>`;
    const paper = document.getElementById('paper');
    const chk = () => {
      if (paper.scrollTop + paper.clientHeight >= paper.scrollHeight - 30 && !S.st.readEnd) { S.st.readEnd = true; save(); }
      updateReadButton();
    };
    paper.addEventListener('scroll', chk, { passive: true });
    setTimeout(chk, 50);
    bind('#doneRead', () => nextStation());
  }
  function updateReadButton() {
    const b = document.getElementById('doneRead');
    if (!b || !S.st) return;
    const left = Math.max(0, READ_MIN - (S.st.readSecs || 0));
    if (!S.st.readEnd) { b.disabled = true; b.textContent = 'Scroll to the end of the reading'; }
    else if (left > 0) { b.disabled = true; b.textContent = `Finished reading (${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')})`; }
    else { b.disabled = false; b.textContent = 'Go to the questions'; }
  }

  // ---------- multiple choice (questions and grammar) ----------
  // Answer choices are shuffled in a fixed order per item, so the correct letter varies.
  function order(q) {
    const n = q.o.length, idx = [...Array(n).keys()];
    let h = 0; const key = q.q + '|' + S.st.lesson;
    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    for (let i = n - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }
  const letterOf = (q, i) => 'ABCD'[order(q).indexOf(i)];
  function optsHTML(q, it) {
    return `<div class="opts">${order(q).map((i, pos) => {
      const cls = it.done && i === q.a ? 'right' : it.picks.includes(i) ? 'wrong' : '';
      return `<button class="opt ${cls}" data-i="${i}" ${it.done || it.picks.includes(i) ? 'disabled' : ''}><span class="opt-l">${'ABCD'[pos]}</span><span>${esc(q.o[i])}</span></button>`;
    }).join('')}</div>`;
  }
  function mcFb(q, it) {
    if (!it.done && it.tries === 0) return '';
    if (!it.done) return `<p class="fb-bad"><b>Not yet.</b> ${esc(q.hint)} Try again.</p>`;
    if (it.ok) return `<p class="fb-ok"><b>Correct${it.tries ? ' on the second try' : ''}. +${it.pts} points.</b> ${esc(q.why || '')}</p>`;
    return `<p class="fb-bad"><b>The answer is ${letterOf(q, q.a)}.</b> ${esc(q.why || '')}</p>`;
  }
  function pickOption(kind, i) {
    const st = S.st, L = lessonOf(st.lesson), it = st.item;
    const q = kind === 'comp' ? L.questions[st.idx] : L.grammar.items[st.idx];
    if (it.done || it.picks.includes(i)) return;
    if (i === q.a) {
      it.done = true; it.ok = true; it.pts = PTS[kind][it.tries]; st.scores[kind] += it.pts;
      if (it.tries) st.details[kind].push({ q: q.q, picks: it.picks.map(p => q.o[p]), correct: q.o[q.a], ok: true });
    } else {
      it.picks.push(i); it.tries++;
      if (it.tries >= 2) { it.done = true; it.ok = false; it.pts = 0; st.details[kind].push({ q: q.q, picks: it.picks.map(p => q.o[p]), correct: q.o[q.a], ok: false }); }
    }
    save(); renderLesson();
  }

  // ---------- 2. questions ----------
  function renderQuestions(L) {
    const st = S.st, q = L.questions[st.idx], it = st.item, n = L.questions.length;
    stage().innerHTML = `<div class="split"><article class="paper small" id="paper" tabindex="0">${passageHTML(L)}</article>
      <aside class="side"><div class="panel qcard">
        <div class="qmeta"><span>Question ${st.idx + 1} of ${n}</span><span class="skill">${esc(q.skill)}</span></div>${pips(n, st.idx)}
        <h2 class="q">${esc(q.q)}</h2>${optsHTML(q, it)}
        <div class="fb">${mcFb(q, it)}</div>
        ${it.done ? `<div class="actions"><button class="btn primary" id="next">${st.idx + 1 < n ? 'Next question' : 'Go to spelling'}</button></div>` : ''}
      </div></aside></div>`;
    document.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => pickOption('comp', +b.dataset.i)));
    bind('#next', () => advanceItem(n));
    const nx = document.getElementById('next'); if (nx) nx.focus();
  }

  // ---------- 3. spelling ----------
  function speak(w) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    [w.w, w.s, w.w].forEach(t => { const u = new SpeechSynthesisUtterance(t); u.rate = 0.85; u.lang = 'en-US'; speechSynthesis.speak(u); });
  }
  function spellFb(w, it) {
    if (it.copy) return `<p class="fb-bad"><b>The correct spelling is <span class="reveal">${esc(w.w)}</span>.</b> Type it once correctly to lock it in.${it.copyWrong ? ' That was not quite it. Look carefully at each letter and try again.' : ''}</p>`;
    if (it.done && it.ok) return `<p class="fb-ok"><b>Correct${it.tries ? ' on the second try' : ''}. +${it.pts} points.</b></p>`;
    if (it.done) return `<p class="fb-ok"><b>Locked in.</b> This word goes on your practice list at the end of the lesson.</p>`;
    if (it.tries === 1) return `<p class="fb-bad"><b>Not yet.</b> Your spelling: <span class="diff">${C.spellDiff(it.last, w.w)}</span><br>Red letters are wrong or extra. A dashed box shows where a letter is missing. Fix it and check again.</p>`;
    return '';
  }
  function renderSpelling(L) {
    const st = S.st, sp = L.spelling, w = sp.words[st.idx], it = st.item, n = sp.words.length;
    const sentence = esc(w.s).replace(new RegExp('\\b' + escRe(esc(w.w)) + '\\b', 'i'), '<span class="blank" aria-label="missing word"></span>');
    const typing = !it.done || it.copy;
    stage().innerHTML = `<div class="split spell-split">
      <section class="panel spell-card">
        <div class="qmeta"><span>Word ${st.idx + 1} of ${n}</span><span class="skill">Spelling</span></div>${pips(n, st.idx)}
        ${'speechSynthesis' in window ? '<div><button class="btn" id="hear">Hear the word</button></div>' : ''}
        <p class="spell-sentence">${sentence}</p>
        <p class="clue">Meaning: ${esc(w.d)}</p>
        ${typing ? `<input id="sp" class="spell-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(it.copy ? '' : it.last)}" placeholder="${it.copy ? 'Type the correct spelling' : 'Type the missing word'}">` : ''}
        <div class="fb">${spellFb(w, it)}</div>
        <div class="actions">${typing ? `<button class="btn primary" id="check">${it.copy ? 'Lock it in' : 'Check spelling'}</button>` : `<button class="btn primary" id="next">${st.idx + 1 < n ? 'Next word' : 'Go to grammar'}</button>`}</div>
      </section>
      <aside class="side"><div class="panel"><h2>Spelling focus</h2><p>${esc(sp.note)}</p></div>
        <div class="panel quiet"><p>Press Hear the word, read the sentence, and type the missing word. You get two tries. A word missed twice must be typed correctly once before you go on.</p></div></aside></div>`;
    bind('#hear', () => speak(w)); bind('#check', checkSpell); bind('#next', () => advanceItem(n));
    const inp = document.getElementById('sp');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); checkSpell(); } }); }
    else { const nx = document.getElementById('next'); if (nx) nx.focus(); }
  }
  function checkSpell() {
    const st = S.st, w = lessonOf(st.lesson).spelling.words[st.idx], it = st.item;
    const v = (document.getElementById('sp').value || '').trim();
    if (!v) return;
    const ok = v.toLowerCase() === w.w.toLowerCase();
    if (it.copy) { if (ok) it.copy = false; else it.copyWrong = true; save(); renderLesson(); return; }
    it.attempts.push(v); it.last = v;
    if (ok) {
      it.done = true; it.ok = true; it.pts = PTS.spell[it.tries]; st.scores.spell += it.pts;
      if (it.tries) st.details.spell.push({ w: w.w, attempts: it.attempts.slice(0, -1), ok: true });
    } else {
      it.tries++;
      if (it.tries >= 2) { it.done = true; it.ok = false; it.pts = 0; it.copy = true; st.details.spell.push({ w: w.w, attempts: it.attempts.slice(), ok: false }); }
    }
    save(); renderLesson();
  }

  // ---------- 4. grammar ----------
  function renderGrammar(L) {
    const st = S.st, g = L.grammar, item = g.items[st.idx], it = st.item, n = g.items.length;
    const teach = `<div class="panel teach"><h2>${esc(g.topic)}</h2>${g.teach.map(p => `<p>${esc(p)}</p>`).join('')}
      <div class="examples">${g.examples.map(e => `<p class="ex-bad"><span>Incorrect</span>${esc(e.bad)}</p><p class="ex-good"><span>Correct</span>${esc(e.good)}</p>`).join('')}</div></div>`;
    let body, fb = '';
    if (item.type === 'mc') { body = optsHTML(item, it); fb = mcFb(item, it); }
    else {
      body = `<p class="g-sent">${esc(item.sentence)}</p>` + (it.done
        ? `<p class="g-answer">${esc(item.answers[0])}</p>`
        : `<textarea id="gfix" class="g-input" rows="3" spellcheck="false" autocorrect="off" autocapitalize="off" aria-label="Your corrected sentence">${esc(it.last || item.sentence)}</textarea>`);
      if (it.done && it.ok) fb = `<p class="fb-ok"><b>Correct${it.tries ? ' on the second try' : ''}. +${it.pts} points.</b> ${esc(item.why || '')}</p>`;
      else if (it.done) fb = `<p class="fb-bad"><b>Here is a correct version.</b> Compare it with yours. ${esc(item.why || '')}</p>`;
      else if (it.tries) { const d = C.wordDiff(it.last, item.answers); fb = `<p class="fb-bad"><b>Not yet.</b> ${esc(item.hint)}<br>Look at the marked words in your sentence: <span class="wdiff">${d.html}</span>${d.missing ? '<br>Something is also missing.' : ''}</p>`; }
    }
    stage().innerHTML = `<div class="split">${teach}<section class="panel qcard">
      <div class="qmeta"><span>Item ${st.idx + 1} of ${n}</span><span class="skill">${item.type === 'mc' ? 'Choose the answer' : 'Fix the sentence'}</span></div>${pips(n, st.idx)}
      <h2 class="q">${esc(item.q)}</h2>${body}<div class="fb">${fb}</div>
      <div class="actions">${it.done ? `<button class="btn primary" id="next">${st.idx + 1 < n ? 'Next item' : 'Go to writing'}</button>` : item.type === 'fix' ? '<button class="btn primary" id="gcheck">Check sentence</button>' : ''}</div>
      </section></div>`;
    document.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => pickOption('gram', +b.dataset.i)));
    bind('#gcheck', checkFix); bind('#next', () => advanceItem(n));
    const ta = document.getElementById('gfix');
    if (ta) { ta.focus(); ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); checkFix(); } }); }
  }
  function checkFix() {
    const st = S.st, item = lessonOf(st.lesson).grammar.items[st.idx], it = st.item;
    const v = document.getElementById('gfix').value;
    if (!v.trim()) return;
    it.attempts.push(v); it.last = v;
    if (item.answers.some(a => C.norm(a) === C.norm(v))) {
      it.done = true; it.ok = true; it.pts = PTS.gram[it.tries]; st.scores.gram += it.pts;
      if (it.tries) st.details.gram.push({ q: item.q + ' ' + item.sentence, attempts: it.attempts.slice(0, -1), correct: item.answers[0], ok: true });
    } else {
      it.tries++;
      if (it.tries >= 2) { it.done = true; it.ok = false; it.pts = 0; st.details.gram.push({ q: item.q + ' ' + item.sentence, attempts: it.attempts.slice(), correct: item.answers[0], ok: false }); }
    }
    save(); renderLesson();
  }

  // ---------- 5. writing ----------
  function wordsUsed(text, list) {
    const toks = String(text).toLowerCase().match(/[a-z']+/g) || [];
    return list.filter(w => {
      const lw = w.toLowerCase(), stem = lw.endsWith('e') ? lw.slice(0, -1) : lw;
      return toks.some(t => t === lw || (t.startsWith(stem) && t.length <= lw.length + 3));
    });
  }
  function writeState(L) {
    const st = S.st, W = L.writing, list = L.spelling.words.map(x => x.w);
    const wc = C.wordCount(st.draft), used = wordsUsed(st.draft, list);
    const checked = st.checks > 0 && st.checkedText === st.draft;
    const clean = checked && st.lastIssues && st.lastIssues.length === 0;
    const forced = checked && st.checks >= 3;
    return { W, list, wc, used, checked, clean, forced, lenOk: wc >= W.min, useOk: used.length >= W.use };
  }
  function issuesHTML() {
    const st = S.st;
    if (!st.checks) return `<h3>Spelling and grammar</h3><p class="muted">When your draft is done, press Check my writing. You will see exactly what to fix.</p>`;
    if (st.checkedText !== st.draft) return `<h3>Spelling and grammar</h3><p class="muted">You changed your writing. Press Check my writing again before you submit.</p>`;
    if (!st.lastIssues.length) return `<h3>Spelling and grammar</h3><p class="fb-ok" style="padding:10px 12px;border-radius:6px"><b>No problems found.</b> You can submit your writing. Your teacher reads every piece, so make sure it says what you mean.</p>`;
    return `<h3>Fix these (${st.lastIssues.length})</h3><ul>${st.lastIssues.map(i => `<li><b>${esc(i.kind)}:</b> ${esc(i.msg)}</li>`).join('')}</ul>
      ${st.checks >= 3 ? '<p class="muted" style="margin-top:10px">You may submit now, but problems still on this list cost points.</p>' : ''}`;
  }
  function updateReqs(L) {
    const x = writeState(L);
    const reqs = document.getElementById('reqs');
    if (!reqs) return;
    reqs.innerHTML = `<li class="${x.lenOk ? 'ok' : ''}">${x.wc} of ${x.W.min} words</li>
      <li class="${x.useOk ? 'ok' : ''}">Use at least ${x.W.use} spelling words, spelled correctly (${x.used.length} used)</li>
      <li class="${x.clean ? 'ok' : ''}">Check your writing and fix what it finds</li>`;
    document.getElementById('chips').innerHTML = x.list.map(w => `<span class="chip ${x.used.includes(w) ? 'on' : ''}">${esc(w)}</span>`).join('');
    document.getElementById('submitW').disabled = !(x.lenOk && x.useOk && (x.clean || x.forced));
    document.getElementById('issues').innerHTML = issuesHTML();
  }
  function renderWriting(L) {
    const st = S.st;
    stage().innerHTML = `<div class="split write-split">
      <aside class="side">
        <div class="panel"><h2>Writing</h2><p class="prompt">${esc(L.writing.prompt)}</p></div>
        <div class="panel issues" id="issues"></div>
        <div class="panel"><h3>Before you submit</h3><ul class="reqs" id="reqs"></ul><div class="chips" id="chips"></div></div>
      </aside>
      <section class="write-main"><textarea id="draft" class="draft" spellcheck="false" autocorrect="off" aria-label="Your writing" placeholder="Start writing here.">${esc(st.draft)}</textarea>
        <div class="actions"><button class="btn ghost" id="viewRead">View the reading</button><button class="btn" id="wcheck">Check my writing</button><button class="btn primary" id="submitW" disabled>Submit writing</button></div>
      </section></div>`;
    const ta = document.getElementById('draft');
    ta.addEventListener('input', () => { st.draft = ta.value; updateReqs(L); save(); });
    ta.addEventListener('paste', e => e.preventDefault());
    updateReqs(L);
    bind('#wcheck', () => checkWrite(L)); bind('#submitW', () => submitWrite(L)); bind('#viewRead', () => openReading(L));
    ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  }
  function checkWrite(L) {
    const st = S.st;
    if (!st.draft.trim()) return;
    if (st.checks > 0 && st.checkedText === st.draft) return;
    const list = [...L.spelling.words.map(x => x.w), ...L.vocab.map(v => v.w)];
    const res = C.checkWriting(st.draft, { list, reveal: st.checks >= 1 });
    st.checks++;
    if (st.firstIssues === null) st.firstIssues = res.issues.length;
    st.lastIssues = res.issues.map(i => ({ kind: i.kind, msg: i.msg }));
    st.checkedText = st.draft;
    save(); updateReqs(L);
  }
  function submitWrite(L) {
    const st = S.st, x = writeState(L);
    if (!(x.lenOk && x.useOk && (x.clean || x.forced))) return;
    st.scores.writ = 10 + (st.firstIssues === 0 ? 10 : x.clean ? 6 : 0);
    st.details.writ = { words: x.wc, checks: st.checks, firstIssues: st.firstIssues, remaining: x.clean ? [] : st.lastIssues.map(i => i.msg) };
    completeLesson(L);
  }
  function openReading(L) {
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="overlay-box"><button class="btn" id="closeRead">Back to my writing</button><article class="paper">${passageHTML(L)}</article></div>`;
    document.body.appendChild(o);
    const close = () => { o.remove(); const ta = document.getElementById('draft'); if (ta) ta.focus(); };
    o.querySelector('#closeRead').addEventListener('click', close);
    o.addEventListener('click', e => { if (e.target === o) close(); });
    o.querySelector('#closeRead').focus();
  }

  // ---------- finish ----------
  async function completeLesson(L) {
    const st = S.st, scores = Object.assign({}, st.scores), total = Math.min(100, sum(scores)), details = st.details, before = S.total;
    stage().innerHTML = '<div class="center"><p class="muted">Saving your lesson…</p></div>';
    clearTimeout(saveTimer);
    try {
      const p = await call('ela_complete_lesson', { p_token: S.token, p_lesson: st.lesson, p_score: total, p_comp: scores.comp, p_spell: scores.spell,
        p_gram: scores.gram, p_writ: scores.writ, p_details: details, p_writing: st.draft, p_minutes: Math.round((st.activeMs || 0) / 60000) });
      applyPayload(p);
      renderSummary(L, scores, total, details, before);
    } catch (e) {
      if (/SESSION_ENDED/.test(e.message)) return;
      stage().innerHTML = `<div class="center"><p class="fb-bad" style="padding:10px 14px;border-radius:6px">${esc(e.message)}</p><button class="btn primary" id="retry">Try saving again</button></div>`;
      bind('#retry', () => completeLesson(L));
    }
  }
  function renderSummary(L, sc, total, det, before) {
    S.view = 'summary';
    const rb = F.rank(before), ra = F.rank(S.total), next = lessonOf(S.current);
    const practice = det.spell.map(x => x.w);
    app.innerHTML = topbarHome() + `<main class="main summary"><section class="sum-card">
      <p class="kicker">Lesson ${L.num} complete</p><h1 class="today-title">${esc(L.title)}</h1>
      <div class="sum-score"><span class="big">${total}</span><span class="of">out of 100</span></div>
      <div class="sum-bars">${[['Reading questions', 'comp'], ['Spelling', 'spell'], ['Grammar', 'gram'], ['Writing', 'writ']].map(([l, k]) => F.barHTML(l, sc[k], MAX[k])).join('')}</div>
      ${ra.name !== rb.name ? `<p class="rankup">New rank: ${esc(ra.name)}</p>` : ''}
      ${practice.length ? `<p class="practice"><b>Words to practice:</b> ${practice.map(esc).join(', ')}</p>` : '<p class="practice">Every spelling word was right on the first try.</p>'}
      <div class="actions">${next && S.current <= F.TOTAL ? `<button class="btn primary big" id="nextL">Start lesson ${S.current}</button>` : ''}<button class="btn big" id="home">Back to my shelf</button></div>
      </section></main>`;
    bind('#signout', signOut); bind('#home', renderHome); bind('#nextL', startLesson);
  }

  // ---------- start ----------
  (async function init() {
    await F.loadContent();
    const t = sessionStorage.getItem('folio_token');
    if (t) {
      try {
        const p = await API.call('ela_resume', { p_token: t });
        applyPayload(p); startTimers();
        if (S.st) renderLesson(); else renderHome();
        return;
      } catch (e) { sessionStorage.removeItem('folio_token'); }
    }
    renderSignIn();
  })();
})();
