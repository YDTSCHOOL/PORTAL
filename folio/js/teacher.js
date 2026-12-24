// Folio teacher view.
(function () {
  'use strict';
  const F = window.Folio, API = window.FolioAPI, esc = F.esc, G = window.FolioGame;
  const app = document.getElementById('app');
  let code = sessionStorage.getItem('folio_tcode') || '';
  let students = [], sel = null, detail = null, tab = 'lessons';

  const fmtD = s => s ? new Date(s).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  const fmtT = s => s ? new Date(s).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
  const bind = (sel, fn) => { const el = document.querySelector(sel); if (el) el.addEventListener('click', fn); };
  const tcall = (fn, args) => API.call(fn, Object.assign({ p_code: code }, args || {}));

  function renderLogin(msg) {
    app.innerHTML = `<main class="signin"><section class="signin-card">
      <h1 class="brand-lg">Folio</h1><p class="signin-sub">Teacher view. Enter the teacher code you set up with the database.</p>
      <form id="tf" autocomplete="off"><label>Teacher code<input id="tc" type="password" required></label>
      <button class="btn primary big" id="go">Open teacher view</button><p class="form-msg" id="msg">${esc(msg || '')}</p></form>
      ${API.live ? '' : '<p class="demo-note">Demo mode: the teacher code is <b>demo</b>. Data here is only what was saved on this computer.</p>'}
      </section></main>`;
    document.getElementById('tc').focus();
    document.getElementById('tf').addEventListener('submit', async e => {
      e.preventDefault();
      code = document.getElementById('tc').value;
      document.getElementById('go').disabled = true;
      try { students = await tcall('ela_t_overview'); sessionStorage.setItem('folio_tcode', code); renderMain(); }
      catch (err) { document.getElementById('msg').textContent = err.message; document.getElementById('go').disabled = false; }
    });
  }

  async function refresh() {
    try {
      students = await tcall('ela_t_overview');
      if (sel && students.some(s => s.id === sel)) detail = await tcall('ela_t_student', { p_student: sel });
      else { sel = null; detail = null; }
      renderMain();
    } catch (e) { alert(e.message); }
  }

  function renderMain() {
    app.innerHTML = `<header class="topbar"><span class="brand">Folio</span><span class="tag">Teacher view</span>
      <div class="top-right"><button class="btn small ghost" id="refresh">Refresh</button><button class="btn small ghost" id="out">Sign out</button></div></header>
      <main class="main teacher"><aside class="t-list panel"><h2>Students</h2>
        <ul class="students">${students.map(s => `<li><button class="stu ${s.id === sel ? 'on' : ''}" data-id="${s.id}">
          <span class="stu-n">${esc(s.display_name)}</span>
          <span class="stu-m">${s.current_lesson > 120 ? 'Finished the year' : 'On lesson ' + s.current_lesson}${s.avg_score != null ? ', average game score ' + s.avg_score : ''}</span>
          <span class="stu-m">${s.last_seen ? 'Last active ' + fmtD(s.last_seen) + ', ' + fmtT(s.last_seen) : 'Has not signed in yet'}</span></button></li>`).join('') || '<li class="muted">No students yet. Add one below.</li>'}</ul>
        <details class="add" ${students.length ? '' : 'open'}><summary>Add a student</summary>
          <form id="addForm" autocomplete="off"><label>Name<input id="an" required></label>
          <label>Username (he types this to sign in)<input id="au" required autocapitalize="off" spellcheck="false"></label>
          <label>PIN, 4 to 8 digits<input id="ap" required inputmode="numeric"></label>
          <button class="btn primary">Add student</button><p class="form-msg" id="am"></p></form></details>
      </aside><section class="t-detail">${detailHTML()}</section></main><div id="modal"></div>`;
    bind('#refresh', refresh);
    bind('#out', () => { sessionStorage.removeItem('folio_tcode'); code = ''; sel = null; detail = null; renderLogin(); });
    document.querySelectorAll('.stu').forEach(b => b.addEventListener('click', async () => {
      sel = b.dataset.id; tab = 'lessons';
      try { detail = await tcall('ela_t_student', { p_student: sel }); renderMain(); } catch (e) { alert(e.message); }
    }));
    document.getElementById('addForm').addEventListener('submit', async e => {
      e.preventDefault();
      const m = document.getElementById('am');
      try {
        const r = await tcall('ela_t_add_student', { p_name: document.getElementById('an').value, p_username: document.getElementById('au').value, p_pin: document.getElementById('ap').value });
        sel = r.id; await refresh();
      } catch (err) { m.textContent = err.message; }
    });
    document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; renderMain(); }));
    document.querySelectorAll('tr.click').forEach(tr => tr.addEventListener('click', () => openLesson(+tr.dataset.n)));
    bind('#setLesson', async () => {
      const v = prompt(`Move ${detail.student.display_name} to which lesson? Enter a number from 1 to 120.\nAny unfinished work on his current lesson will be cleared.`, detail.student.current_lesson);
      if (v == null) return;
      const n = parseInt(v, 10);
      if (!(n >= 1 && n <= 120)) { alert('Enter a number from 1 to 120.'); return; }
      try { await tcall('ela_t_update_student', { p_student: sel, p_name: null, p_pin: null, p_lesson: n }); await refresh(); } catch (e) { alert(e.message); }
    });
    bind('#setPin', async () => {
      const v = prompt(`New PIN for ${detail.student.display_name} (4 to 8 digits):`);
      if (v == null) return;
      try { await tcall('ela_t_update_student', { p_student: sel, p_name: null, p_pin: v.trim(), p_lesson: null }); alert('PIN changed.'); } catch (e) { alert(e.message); }
    });
    bind('#del', async () => {
      if (!confirm(`Remove ${detail.student.display_name} and all of his progress? This cannot be undone.`)) return;
      try { await tcall('ela_t_delete_student', { p_student: sel }); sel = null; detail = null; await refresh(); } catch (e) { alert(e.message); }
    });
  }

  function detailHTML() {
    if (!detail) return '<div class="empty"><p>Choose a student to see his progress.</p></div>';
    const s = detail.student, rs = detail.results, av = F.skillAverages(rs), oldRs = rs.filter(r => !F.isSeason(r)), coins = F.coins(rs), ts = F.townState(coins, s.shop && s.shop.townV === 2 ? s.shop : null);
    const loaded = Object.keys(F.allMissions(detail && detail.student.shop)).length;
    const cur = s.current_lesson > 120 ? 'Finished' : s.current_lesson + (s.state ? ', in progress' : '');
    const spot = F.s2Spot(s.current_lesson, s.shop), picking = !!(spot && spot.pick);
    const warn = s.current_lesson <= 120 && !picking && !F.allMissions(detail && detail.student.shop)[s.current_lesson]
      ? `<p class="fb-bad" style="padding:10px 12px;border-radius:6px">Lesson ${s.current_lesson} has not been added to the program yet, so he cannot continue. Add the next week of lessons to the content folder.</p>`
      : picking ? '<p class="muted">He is choosing his next story season.</p>' : '';
    return `<div class="t-head"><div><h1 class="t-name">${esc(s.display_name)}</h1><p class="muted">Signs in as ${esc(s.username)}. ${loaded} of 120 lessons are loaded in the program.</p></div>
      <div class="t-actions"><button class="btn small" id="setLesson">Move to lesson</button><button class="btn small" id="setPin">Change PIN</button><button class="btn small ghost" id="del">Remove</button></div></div>
      ${warn}
      <div class="stats">${F.statHTML('Current lesson', cur)}${F.statHTML('Coins', coins.toLocaleString(), `${ts.built} of ${F.TOWN.length} built` + (F.PRIZE_EVERY ? ` · \u{1F39F}️ ${ts.prizes} prize ticket${ts.prizes === 1 ? '' : 's'}` : ''))}${F.statHTML('Lessons finished', rs.length + ' of 120')}${F.statHTML('Average game score', av ? av.avg : 'None yet')}</div>
      <div class="t-grid"><div>${F.townHTML(coins, s.shop)}</div><div>${F.seasonSkillsHTML(rs)}${oldRs.length || !rs.length ? F.skillBarsHTML(F.skillAverages(oldRs)) : ''}</div></div>
      ${gameHTML(s, rs, coins)}
      ${!ts.next ? '' : ts.choose ? `<p class="muted">He chooses what to build. He has ${ts.wallet.toLocaleString()} coins to spend${ts.canBuild ? ` and can afford ${ts.canBuild} of the ${ts.left} things left` : `; the cheapest thing left is the ${ts.next.icon} ${esc(ts.next.name)} at ${ts.next.cost}`}.${ts.prizeNext ? ' The next thing he builds comes with a prize ticket.' : ''}</p>`
        : `<p class="muted">Next for him to build: ${ts.next.icon} ${esc(ts.next.name)}, ${ts.need} coins away.${ts.prizeNext ? ' That one comes with a prize ticket.' : ''}</p>`}
      <div>${F.shelfHTML(rs, s.current_lesson)}</div>
      <div><h2 class="sec-h">Badges earned</h2>${F.badgesHTML(rs)}</div>
      <div class="tabs"><button class="tab ${tab === 'lessons' ? 'on' : ''}" data-tab="lessons">Lessons</button><button class="tab ${tab === 'sessions' ? 'on' : ''}" data-tab="sessions">Sign-ins</button></div>
      <div>${tab === 'lessons' ? lessonsTable(rs) : sessionsTable(detail.sessions)}</div>`;
  }

  function gameHTML(s, rs, coins) {
    if (!Object.prototype.hasOwnProperty.call(s, 'shop')) return `<p class="fb-bad" style="padding:10px 12px;border-radius:6px">The shop is not turned on yet. Run <b>update-shop.sql</b> once in Supabase (SQL Editor), then press Refresh. Until then he sees "Opening soon" in the shop.</p>`;
    const sh = G.norm(s.shop), lv = G.level(coins), bal = Math.max(0, coins - sh.spent);
    const owned = sh.own.map(G.byId).filter(Boolean), eq = ['avatar', 'title', 'theme'].map(k => G.byId(sh.equip[k])).filter(Boolean);
    const inv = Object.keys(G.POWER).filter(k => sh.inv[k]).map(k => `${G.POWER[k].icon} ${esc(G.POWER[k].name)} ×${sh.inv[k]}`);
    const tiers = G.tiersTotal(rs, sh);
    const recent = sh.log.slice(-6).reverse().map(l => { const it = G.byId(l.id); return it ? `${it.icon} ${esc(it.name)} (${l.c}${l.g ? ' gems' : ''}) ${fmtD(l.at)}` : ''; }).filter(Boolean);
    return `<div class="panel t-game"><h2 class="sec-h">Shop and game</h2>
      <div class="stats">${F.statHTML('Level', lv.lv, `${lv.need - lv.into} coins to the next level`)}${F.statHTML('Coins to spend', bal.toLocaleString(), `${sh.spent.toLocaleString()} spent so far`)}${F.statHTML('Badge levels', tiers)}${F.statHTML('Challenges won', sh.stats.challenges, `Bosses beaten: ${sh.stats.bosses}`)}${F.statHTML('Gems', G.gemWallet(sh), `${sh.gems} earned, ${sh.gemSpent} spent`)}</div>
      <p><b>Power-ups in his bag:</b> ${inv.length ? inv.join(', ') : 'none'}. He has used ${sh.stats.used} power-up${sh.stats.used === 1 ? '' : 's'} in all.</p>
      <p><b>Using:</b> ${eq.length ? eq.map(i => `${i.icon} ${esc(i.name)}`).join(', ') : 'nothing yet'}. <b>Owns:</b> ${owned.length ? owned.map(i => `${i.icon} ${esc(i.name)}`).join(', ') : 'nothing yet'}.</p>
      ${recent.length ? `<p class="muted">Recent purchases: ${recent.join(' · ')}</p>` : ''}</div>`;
  }

  function lessonsTable(rs) {
    if (!rs.length) return '<p class="muted">No finished lessons yet.</p>';
    return `<table><thead><tr><th>Lesson</th><th>Title</th><th>Finished</th><th>Mission points</th><th>Reading</th><th>Words</th><th>Grammar</th><th>Coins</th><th>Minutes</th></tr></thead><tbody>
      ${rs.slice().reverse().map(r => { const L = F.allMissions(detail && detail.student.shop)[r.lesson_num], v2 = F.isV2(r);
        const sp = k => { const x = F.seasonPoints(r, k); return x ? `${x.e} of ${x.p}` : 'Unavailable'; }, s2 = F.isSeason(r);
        return `<tr class="click" data-n="${r.lesson_num}" title="Open this lesson"><td>${r.lesson_num}</td><td>${esc(L ? L.title : '')}</td><td>${fmtD(r.completed_at)}</td><td><b>${r.score}</b></td>${s2 ? `<td>${sp('read')}</td><td>${sp('word')}</td><td>${sp('gram')}</td>` : `<td>${r.comp}/${v2 ? 35 : 30}</td><td>${r.spell}/${v2 ? 35 : 30}</td><td>${r.gram}/${v2 ? 30 : 20}</td>`}<td>${v2 ? (r.writ || 0) : 'writing ' + r.writ + '/20'}</td><td>${r.minutes != null ? r.minutes : ''}</td></tr>`; }).join('')}
      </tbody></table><p class="muted" style="margin-top:8px;font-size:13px">Select a lesson to see every item he missed. In story seasons, Reading, Words and Grammar show the points he really earned, including second tries. Mission points are his game score, which is kinder.</p>`;
  }

  function sessionsTable(ss) {
    if (!ss.length) return '<p class="muted">He has not signed in yet.</p>';
    return `<table><thead><tr><th>Date</th><th>Signed in</th><th>Signed out</th><th>Minutes</th></tr></thead><tbody>
      ${ss.map(x => { const end = x.signed_out_at || x.last_seen_at; const mins = Math.max(0, Math.round((new Date(end) - new Date(x.signed_in_at)) / 60000));
        return `<tr><td>${fmtD(x.signed_in_at)}</td><td>${fmtT(x.signed_in_at)}</td><td>${x.signed_out_at ? fmtT(x.signed_out_at) : `Did not sign out (last active ${fmtT(x.last_seen_at)})`}</td><td>${mins}</td></tr>`; }).join('')}
      </tbody></table>`;
  }

  function missList(items, kind) {
    if (!items || !items.length) return '<p class="muted">Nothing missed.</p>';
    return `<ul class="miss">${items.map(m => {
      const tag = m.ok ? '<span class="tagok">Right on the second try.</span>' : '<span class="tagbad">Missed.</span>';
      if (kind === 'spell') return `<li><b>${esc(m.w)}</b>. He typed: ${m.attempts.map(a => `“${esc(a)}”`).join(', ')}. ${tag}</li>`;
      const tried = m.picks ? m.picks.map(esc).join(' / ') : (m.attempts || []).map(a => `“${esc(a)}”`).join(' / ');
      return `<li>${esc(m.q)}<br>He answered: ${tried}<br>Correct: ${esc(m.correct)} ${tag}</li>`;
    }).join('')}</ul>`;
  }

  function openLesson(n) {
    const r = detail.results.find(x => x.lesson_num === n);
    if (!r) return;
    const L = F.allMissions(detail && detail.student.shop)[n], d = r.details || {}, w = d.writ || {};
    const box = document.getElementById('modal');
    if (d.v === 2) {
      const ms = d.misses || [];
      box.innerHTML = `<div class="overlay"><div class="modal-box">
        <div class="t-head"><div><h2>Lesson ${n}${L ? ': ' + esc(L.title) : ''}</h2><p class="muted">Finished ${fmtD(r.completed_at)} at ${fmtT(r.completed_at)}. ${d.s2 ? `${F.SEASONS[d.s2.season] ? esc(F.SEASONS[d.s2.season].name) + ', ' + F.SEASONS[d.s2.season].unit.toLowerCase() + ' ' + esc(d.s2.ch) + '. ' : ''}Mission points ${r.score} of 100 (game score)` : `Score ${r.score} of 100 (reading ${r.comp}/35, words ${r.spell}/35, grammar ${r.gram}/30)`}. Coins earned ${r.writ || 0}. Best streak ${d.bestStreak || 0}. About ${r.minutes || 0} minutes of active work.${d.challenge ? ` Daily challenge (${esc(d.challenge.text)}): ${d.challenge.ok ? 'won' : 'not won'}.` : ''}${d.powerups ? ` Power-ups used: ${d.powerups.length ? d.powerups.map(k => G.POWER[k] ? G.POWER[k].name : k).join(', ') : 'none'}.` : ''}${d.bossWon ? ' Beat the Boss Bot.' : ''}</p></div><button class="btn small" id="closeM">Close</button></div>
        <div><h3>${d.s2 ? 'Practice points, including second tries' : 'Rounds'}</h3><table><thead><tr><th>Round</th><th>Points</th></tr></thead><tbody>${(d.rounds || []).filter(x => x.name !== 'The Reading').map(x => `<tr><td>${esc(x.name)}</td><td>${/Lightning|Boss|Final Review/.test(x.name) ? `${x.e} coins (${x.p} right)` : `${x.e} of ${x.p}`}</td></tr>`).join('')}</tbody></table></div>
        <div><h3>Items he missed or needed a second try on (${ms.length})</h3>${ms.length ? `<ul class="miss">${ms.map(m => `<li><span class="muted">${esc(m.round)}</span><br>${esc(m.q)}<br>He answered: ${(m.his || []).map(x => `“${esc(x)}”`).join(', ')}<br>Correct: ${esc(m.correct)}</li>`).join('')}</ul>` : '<p class="muted">Everything was right on the first try.</p>'}</div>
        </div></div>`;
      bind('#closeM', () => { box.innerHTML = ''; });
      box.querySelector('.overlay').addEventListener('click', e => { if (e.target.classList.contains('overlay')) box.innerHTML = ''; });
      return;
    }
    box.innerHTML = `<div class="overlay"><div class="modal-box">
      <div class="t-head"><div><h2>Lesson ${n}${L ? ': ' + esc(L.title) : ''}</h2><p class="muted">Finished ${fmtD(r.completed_at)} at ${fmtT(r.completed_at)}. Score ${r.score} of 100. About ${r.minutes || 0} minutes of active work.</p></div><button class="btn small" id="closeM">Close</button></div>
      <div><h3>Writing</h3>${L ? `<p class="muted" style="margin-bottom:8px">${esc(L.writing.prompt)}</p>` : ''}<div class="paper">${esc(r.writing || '')}</div>
        <p class="muted" style="margin-top:8px">${w.words || 0} words. He checked his writing ${w.checks || 0} time${w.checks === 1 ? '' : 's'}; the first check found ${w.firstIssues || 0} problem${w.firstIssues === 1 ? '' : 's'}.</p>
        ${w.remaining && w.remaining.length ? `<p class="muted">Submitted with these still unfixed:</p><ul class="miss">${w.remaining.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <div><h3>Reading questions</h3>${missList(d.comp, 'comp')}</div>
      <div><h3>Spelling</h3>${missList(d.spell, 'spell')}</div>
      <div><h3>Grammar</h3>${missList(d.gram, 'gram')}</div>
      </div></div>`;
    const close = () => { box.innerHTML = ''; };
    bind('#closeM', close);
    box.querySelector('.overlay').addEventListener('click', e => { if (e.target.classList.contains('overlay')) close(); });
  }

  (async function init() {
    await F.loadContent();
    if (code) { try { students = await tcall('ela_t_overview'); renderMain(); return; } catch (e) { sessionStorage.removeItem('folio_tcode'); code = ''; } }
    renderLogin();
  })();
})();
