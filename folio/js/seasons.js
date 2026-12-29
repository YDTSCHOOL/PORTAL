// Folio 2.0: story seasons. Four seasons, 40 missions, 10 weeks at 4 a week.
// Missions are written in a short text format in content/season1.js to season4.js (see SEASONS.md).
(function () {
  'use strict';
  const F = window.Folio, esc = F.esc, CFG = (window.FOLIO_CONFIG || {}).SEASONS || {};
  F.SEASONS = {
    1: { name: 'Detective', title: 'The Harrow Street Case', icon: '🔎', n: 12, unit: 'Chapter', file: 'Case file', blurb: 'A rare map vanishes from a locked room. Read the evidence, catch the lies, and name the culprit.' },
    2: { name: 'Editor in Chief', title: 'The Millbrook Lantern', icon: '📰', n: 8, unit: 'Issue', file: 'Your desk', blurb: 'The newspaper is yours. Fix the stories, choose the headlines, and get the facts right before it prints.' },
    3: { name: 'Expedition', title: 'North to Station Nine', icon: '🧭', n: 12, unit: 'Day', file: 'Expedition log', blurb: 'Ice, wind, and a radio that went silent. Your choices keep the crew going.' },
    4: { name: 'The Debate Room', title: 'Make Your Case', icon: '⚖️', n: 8, unit: 'Round', file: 'The arguments', blurb: 'Hear both sides, find the weak spots, and build the stronger argument.' }
  };
  F.S2TOTAL = 40;
  F.METERS = { supplies: '🎒', health: '❤️', morale: '🔥' };
  window.FOLIO_S2 = window.FOLIO_S2 || {};

  // ---------- reading the mission format ----------
  window.FS = function (season, text) {
    let L = null, step = null, doc = null;
    const put = s => { step = s; doc = null; L.steps.push(s); };
    text.split('\n').forEach(raw => {
      const line = raw.trim(); if (!line) return;
      let m;
      const parts = s => s.split('|').map(x => x.trim());
      if ((m = line.match(/^# (\d+) \| (.+)$/))) {
        const p = parts(m[2]);
        L = { s2: season, ch: +m[1], title: p[0], genre: F.SEASONS[season].name, recap: '', tease: '', vocab: [], steps: [], passage: [], questions: [], spelling: { words: [] }, grammar: { items: [] } };
        window.FOLIO_S2[season + '-' + m[1]] = L; step = doc = null; return;
      }
      if ((m = line.match(/^<< (.+)$/))) { L.recap = m[1]; return; }
      if ((m = line.match(/^>> (.+)$/))) { L.tease = m[1]; return; }
      if ((m = line.match(/^~ (.+?) = (.+)$/))) { L.vocab.push({ w: m[1], d: m[2] }); return; }
      if ((m = line.match(/^@ (.+)$/))) { const p = parts(m[1]); const cond = p[2] && p[2].match(/^if:(\w+)(>=|<)(\d+)$/); const d = { k: 'doc', type: p[0], h: p[1] || '', p: [], cond: cond ? cond.slice(1) : null }; put(d); doc = d; return; }
      if ((m = line.match(/^\?([gw]?) (.+)$/))) { const p = parts(m[2]); put({ k: 'mc', sec: { g: 'gram', w: 'word' }[m[1]] || 'read', tag: p[0], q: p.slice(1).join(' | '), o: [] }); return; }
      if ((m = line.match(/^\*(g?) (.+)$/))) { const p = parts(m[2]); put({ k: 'tap', sec: m[1] ? 'gram' : 'read', tag: p[0], q: p[1], t: p[2] }); return; }
      if ((m = line.match(/^% (.+)$/))) { const p = parts(m[1]); put({ k: 'sort', sec: 'read', tag: p[0], q: p[1], bins: p[2].split(';').map(x => x.trim()), items: [] }); return; }
      if ((m = line.match(/^> (.+)$/))) { const p = parts(m[1]); put({ k: 'order', sec: 'read', tag: p[0], q: p[1], o: [] }); return; }
      if ((m = line.match(/^& (.+)$/))) { const p = parts(m[1]); put({ k: 'spell', sec: 'word', tag: 'Spelling', w: p[0], q: p[1] }); return; }
      if ((m = line.match(/^\/ (.+)$/))) { const p = parts(m[1].replace(/\[([^\]|]+)\|([^\]]+)\]/, '[$1^$2]')); put({ k: 'fix', sec: 'gram', tag: p[0], q: p[1] }); return; }
      if ((m = line.match(/^\^ (.+)$/))) { put({ k: 'choice', q: m[1], o: [] }); return; }
      if ((m = line.match(/^\$ (.+)$/))) { put({ k: 'vote', q: m[1], o: [] }); return; }
      if (doc) { doc.p.push(line); L.passage.push(line); return; }
      if (step && (m = line.match(/^([+-]) (.+)$/))) {
        if (step.k === 'choice') {
          const [a, b] = m[2].split('=>').map(x => x.trim()), fx = {};
          const res = (b || '').replace(/\{(\w+)([+-]\d+)\}/g, (_, k, v) => { fx[k] = +v; return ''; }).trim();
          step.o.push({ t: a, res, fx });
        } else step.o.push(m[2]);
        if (m[1] === '+' && step.k === 'mc') step.a = step.o.length - 1;
        return;
      }
      if (step && step.k === 'sort' && (m = line.match(/^([abc]): (.+)$/))) { step.items.push([m[2], 'abc'.indexOf(m[1])]); return; }
      if (step && (m = line.match(/^h: (.+)$/))) { step.hint = m[1]; return; }
      if (step && (m = line.match(/^y: (.+)$/))) { step.why = m[1]; return; }
      throw new Error('Season ' + season + ', mission ' + (L && L.ch) + ': cannot read line: ' + line);
    });
  };

  // ---------- which mission a lesson number is ----------
  // shop.s2 = the lesson number where 2.0 began. shop.s2o = the order of seasons he picked.
  // His unfinished older lessons come back after the 40 season missions, so nothing is lost.
  F.seasonsOn = () => !!CFG.on;
  // shop.s2n = how many season missions he finished before 2.0 was turned off (left out while 2.0 is running).
  // The regular lessons pick up right after them, so he does not skip any.
  F.s2len = shop => (shop && shop.s2n != null ? shop.s2n : F.S2TOTAL);
  F.s2Spot = (n, shop) => {
    if (!shop || !shop.s2 || n < shop.s2 || n >= shop.s2 + F.s2len(shop)) return null;
    let k = n - shop.s2 + 1; const order = shop.s2o || [1];
    for (const s of order) { const len = F.SEASONS[s].n; if (k <= len) return { season: s, ch: k }; k -= len; }
    return { pick: [1, 2, 3, 4].filter(s => !order.includes(s)) };
  };
  F.missionFor = (n, shop) => {
    const old = window.FOLIO_LESSONS || {};
    if (!shop || !shop.s2 || n < shop.s2) return old[n];
    const sp = F.s2Spot(n, shop);
    if (!sp) { return old[n - F.s2len(shop)]; }
    if (sp.pick) return null;
    const L = window.FOLIO_S2[sp.season + '-' + sp.ch];
    return L ? Object.assign({}, L, { num: n }) : null;
  };
  F.allMissions = (shop) => { const o = {}; for (let n = 1; n <= F.TOTAL; n++) { const L = F.missionFor(n, shop); if (L) o[n] = L; } return o; };

  // one chapter a day: true when he already finished a 2.0 chapter today. Only while 2.0 is on: the mixed weeks (js/mix.js) have no daily limit
  const dayOf = d => { const x = new Date(d); return x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate(); };
  F.s2DoneToday = (results, shop) => !!(CFG.on && CFG.onePerDay && shop && shop.s2 && (results || []).some(r => r.lesson_num >= shop.s2 && r.lesson_num < shop.s2 + F.S2TOTAL && r.completed_at && dayOf(r.completed_at) === dayOf(Date.now())));

  // ---------- helpers ----------
  const ABBR = /\b(Mr|Mrs|Dr|St|Capt)\./g;
  F.sentences = t => (String(t).replace(ABBR, '$1\u2024').match(/[^.!?]+(?:[.!?]+["\u201D\u2019')]*|$)\s*/g) || [t]).map(s => s.replace(/\u2024/g, '.').trim()).filter(Boolean);
  F.fixParts = q => { const m = q.match(/^(.*?)\[(.+?)\^(.+?)\](.*)$/); return m && { a: m[1], bad: m[2], good: m[3], b: m[4] }; };
  const DOC = { letter: ['✉️', 'Letter'], news: ['📰', 'News'], statement: ['🗣️', 'Statement'], journal: ['📓', 'Journal'], notice: ['📌', 'Notice'], note: ['📝', 'Note'], story: ['📖', 'Story'], radio: ['📻', 'Radio'], speech: ['🎤', 'Speech'], record: ['🗂️', 'Record'], draft: ['✏️', 'Draft'] };

  // ---------- the player ----------
  window.FolioSeasons = function (X) {
    const E = {}, $ = s => document.querySelector(s), stage = () => document.getElementById('stage');
    const bind = (s, fn) => { const e = $(s); if (e) e.addEventListener('click', fn); };
    const data = () => { const sh = X.S().shop; sh.s2d = sh.s2d || { votes: {}, m: { supplies: 6, health: 6, morale: 6 } }; return sh.s2d; };
    const fill = t => t.replace(/\{vote:(\d+)\}/g, (_, k) => data().votes['1-' + k] || 'someone else');
    const condOK = d => { if (!d.cond) return true; const v = data().m[d.cond[0]] || 0, n = +d.cond[2]; return d.cond[1] === '>=' ? v >= n : v < n; };
    const vocabHTML = (html, L, used) => { L.vocab.forEach(v => { if (used.has(v.w)) return; const re = new RegExp('\\b(' + v.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\b', 'i'); if (re.test(html)) { html = html.replace(re, `<button class="vw" data-def="${esc(v.d)}">$1</button>`); used.add(v.w); } }); return html; };
    const docHead = d => `<div class="sd-head"><span class="sd-type">${DOC[d.type] ? DOC[d.type][0] + ' ' + DOC[d.type][1] : esc(d.type)}</span><h1 class="p-title">${esc(d.h)}</h1></div>`;
    const docsUpTo = (L, i) => L.steps.slice(0, i).filter(s => s.k === 'doc' && condOK(s));
    const meters = () => `<div class="meters">${Object.keys(F.METERS).map(k => { const v = Math.max(0, Math.min(10, data().m[k])); return `<span class="meter" title="${k}: ${v} of 10">${F.METERS[k]} ${k}<i><b style="width:${v * 10}%" class="${v <= 3 ? 'low' : ''}"></b></i></span>`; }).join('')}</div>`;

    // ---------- the Word Vault: quick review of words and mistakes he has already met ----------
    const known = () => {
      const S = X.S(), nums = S.results.map(r => r.lesson_num), words = {}, fixes = [];
      nums.forEach(n => { const L = F.missionFor(n, S.shop); if (!L) return;
        (L.vocab || []).forEach(v => { if (v.d) words[v.w.toLowerCase()] = v.d; });
        if (L.s2) L.steps.forEach(s => { if (s.k === 'fix' && s.why) fixes.push(s); });
        ((L.spelling || {}).words || []).forEach(v => { if (v.d) words[v.w.toLowerCase()] = v.d; }); });
      return { words: Object.entries(words), fixes };
    };
    E.vaultReady = () => known().words.length >= 4;
    const pickN = (a, n) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
    E.vault = () => {
      const K = known(), qs = [], N = 12;
      pickN(K.words, N).forEach(([w, d], i) => {
        const others = pickN(K.words.filter(x => x[0] !== w), 3);
        if (i % 3 === 2 && w.length > 5) { const o = X.spellOptions(w, 'v' + Math.random(), 3); if (o.length > 2) return qs.push({ tag: 'Spelling', q: 'Which spelling is right? It means: ' + d, o, a: o.indexOf(w), why: w }); }
        if (i % 2) { const o = pickN([d, ...others.map(x => x[1])], 4); qs.push({ tag: 'Meaning', q: `What does “${w}” mean?`, o, a: o.indexOf(d), why: `${w}: ${d}` }); }
        else { const o = pickN([w, ...others.map(x => x[0])], 4); qs.push({ tag: 'Word', q: `Which word means: ${d}?`, o, a: o.indexOf(w), why: `${w}: ${d}` }); }
      });
      pickN(K.fixes, 4).forEach(s => { const f = F.fixParts(s.q); if (!/\w/.test(f.bad) || /\W/.test(f.good.replace(/['’]/g, ''))) return; const o = pickN([f.good, f.bad], 2); qs.push({ tag: s.tag, q: (f.a + '_____' + f.b), o, a: o.indexOf(f.good), why: s.why }); });
      const Q = pickN(qs, N); let i = 0, right = 0, run = 0, best = 0, pick = null;
      const draw = () => {
        if (i >= Q.length) return done();
        const q = Q[i];
        stage().innerHTML = `<div class="solo"><section class="qcard"><div class="qmeta"><span>${i + 1} of ${Q.length}</span><span class="skill">${esc(q.tag)}</span>${run > 1 ? `<span class="streak">🔥 ${run} in a row</span>` : ''}</div><h2 class="q">${esc(q.q)}</h2><div class="opts">${q.o.map((o, j) => `<button class="opt ${pick != null && j === q.a ? 'right' : pick === j ? 'wrong' : ''}" data-i="${j}" ${pick != null ? 'disabled' : ''}><span class="opt-l">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>
          <div class="fb">${pick == null ? '' : pick === q.a ? '<p class="fb-ok"><b>Correct!</b></p>' : `<p class="fb-bad"><b>Not this time.</b> ${esc(q.why)}</p>`}</div>${pick != null ? '<div class="actions"><button class="btn primary" id="next">Next →</button></div>' : ''}</section></div>`;
        document.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => { pick = +b.dataset.i; if (pick === q.a) { right++; run++; best = Math.max(best, run); X.beep('good'); } else { run = 0; X.beep('bad'); } draw(); }));
        bind('#next', () => { pick = null; i++; draw(); }); const n = $('#next'); if (n) n.focus();
      };
      const done = () => {
        const d = data(), today = dayOf(Date.now()), pass = right >= Math.ceil(Q.length * .8), gem = pass && d.vaultDay !== today, rec = right > (d.vaultBest || 0);
        d.vaultBest = Math.max(d.vaultBest || 0, right); d.vaultRuns = (d.vaultRuns || 0) + 1;
        if (gem) { d.vaultDay = today; X.addGems(1, 'Word Vault'); } X.saveShop(); if (pass) X.beep('star');
        stage().innerHTML = `<div class="intro"><div class="intro-card"><span class="intro-n">Word Vault</span><div class="intro-i">🗝️</div><h1>${right} of ${Q.length}</h1><p>${gem ? 'The vault is open! You earned a gem 💎' : pass ? 'The vault is open again!' : `Get ${Math.ceil(Q.length * .8)} right to open the vault.`}${rec ? ' New personal best!' : ''}</p><p>Best streak: ${best}</p><div class="actions"><button class="btn primary big" id="again">Play again</button><button class="btn big" id="home">Home</button></div></div></div>`;
        bind('#again', () => E.vault()); bind('#home', X.renderHome);
      };
      draw();
    };

    E.lockedHTML = (L) => { const s = F.SEASONS[L.s2]; return `<p class="kicker">${s.icon} ${esc(s.title)}</p><h1 class="m-title">Great work today!</h1><p class="s2-recap"><b>Next time:</b> ${s.unit} ${L.ch}, “${esc(L.title)}.”</p>
      <p class="s2-recap">It opens on your next school day. Until then, build your town, or crack the Word Vault for a gem.</p>${E.vaultReady() ? '<button class="btn primary big" id="vault">🗝️ Open the Word Vault</button>' : ''}`; };
    E.homeHTML = (L, n) => {
      const s = F.SEASONS[L.s2], st = X.S().st;
      return `<p class="kicker">${s.icon} ${esc(s.title)} · ${s.unit} ${L.ch} of ${s.n}</p><h1 class="m-title">${esc(L.title)}</h1>
        ${L.recap ? `<p class="s2-recap"><b>${L.ch === 1 ? 'The story' : 'Last time'}:</b> ${esc(fill(L.recap))}</p>` : `<p class="s2-recap">${esc(s.blurb)}</p>`}
        ${L.s2 === 3 ? meters() : ''}
        <div class="s2-dots" title="${s.unit} ${L.ch} of ${s.n}">${Array.from({ length: s.n }, (_, i) => `<span class="${i + 1 < L.ch ? 'done' : i + 1 === L.ch ? 'now' : ''}"></span>`).join('')}</div>
        <p class="chal"><span class="chal-i">🎯</span><span><b>Today's challenge:</b> ${esc(X.challenge(L).text)}. <span class="chal-r">+${X.G.CHALLENGE_COINS} 🪙</span></span></p>
        <button class="btn primary big" id="start">${st ? 'Keep going' : 'Open ' + s.unit.toLowerCase() + ' ' + L.ch}</button>`;
    };
    E.pickHTML = list => `<p class="kicker">Season complete!</p><h1 class="m-title">You choose what comes next.</h1><p class="m-sub">Pick your next season. You can do the others later.</p>
      <div class="s2-pick">${list.map(s => { const x = F.SEASONS[s]; return `<button class="s2-card" data-season="${s}"><span class="s2-i">${x.icon}</span><span><b>${esc(x.name)}</b><span>${esc(x.blurb)}</span></span></button>`; }).join('')}</div>`;

    E.newState = () => ({ s2: true, i: -1, pg: 0, tab: null });
    // the top strip while he plays
    E.barHTML = (L) => { const st = X.S().st, tot = L.steps.length, s = F.SEASONS[L.s2]; return `<span class="s2-bar" title="${Math.max(0, st.sx.i)} of ${tot} steps">${s.icon} <em>${s.unit} ${L.ch}</em><i><b style="width:${Math.round(100 * Math.max(0, st.sx.i) / tot)}%"></b></i></span>`; };

    const advance = L => {
      const st = X.S().st, sx = st.sx; X.SAY.stop(); sx.i++; sx.pg = 0; sx.tab = null; st.item = X.newItem();
      while (L.steps[sx.i] && L.steps[sx.i].k === 'doc' && !condOK(L.steps[sx.i])) sx.i++;
      if (sx.i >= L.steps.length) { finish(L); return; }
      X.save(); X.renderLesson();
    };
    const finish = L => {
      const st = X.S().st;
      if (!st.sx.fin) {
        st.sx.fin = true;
        [['read', 'Clues'], ['word', 'Words'], ['gram', 'Editing']].forEach(([k, nm]) => { if (st.pts[k][1]) st.log.push({ name: nm, e: st.pts[k][0], p: st.pts[k][1] }); });
        const all = ['read', 'word', 'gram'].reduce((a, k) => [a[0] + st.pts[k][0], a[1] + st.pts[k][1]], [0, 0]);
        if ((L.ch % 4 === 0) && all[1] && all[0] / all[1] >= .8) st.bossWon = true;
        X.save(true);
      }
      X.completeLesson(L);
    };
    // Half of each section comes from that section, half from the whole mission, so one slip in a short section is not a disaster.
    E.sectionScores = (st, MAX) => {
      const ks = ['read', 'word', 'gram'], e = ks.reduce((t, k) => t + st.pts[k][0], 0), p = ks.reduce((t, k) => t + st.pts[k][1], 0), all = p ? e / p : 1, sc = {};
      ks.forEach(k => { const [a, b] = st.pts[k]; sc[k] = Math.round(MAX[k] * (.5 * (b ? a / b : all) + .5 * all)); });
      return sc;
    };
    // record the result of a scored step
    const mark = (step, ok, tries, his, correct) => {
      const st = X.S().st, r = [st.rp[0], st.rp[1]];
      X.score(ok, tries);
      st.pts[step.sec][0] += st.rp[0] - r[0]; st.pts[step.sec][1] += st.rp[1] - r[1];
      if (!ok || tries) st.misses.push({ round: { read: 'Clues', word: 'Words', gram: 'Editing' }[step.sec], q: step.q, his, correct });
    };
    const wrong = () => { X.beep('bad'); X.breakStreak(); };

    E.render = L => {
      const st = X.S().st, sx = st.sx, step = L.steps[sx.i];
      document.body.dataset.season = L.s2;
      if (sx.fin) return finish(L);
      if (sx.i < 0) return cover(L);
      if (!step) return finish(L);
      ({ doc: rDoc, mc: rMC, tap: rTap, sort: rSort, order: rOrder, spell: rSpell, fix: rFix, choice: rChoice, vote: rVote })[step.k](L, step, st.item);
      const n = $('#next'); if (n) n.focus({ preventScroll: true });
    };

    function cover(L) {
      const st = X.S().st, s = F.SEASONS[L.s2], G = X.G, ids = [], on = [];
      if (!st.mult) ids.push('double', 'triple'); else on.push(`${st.mult.x === 3 ? 'Triple' : 'Double'} Coins is ON for this mission.`);
      if (!st.shield && st.mega == null) ids.push('shield', 'mega'); else on.push('Your streak is protected.');
      if (st.magnet == null) ids.push('magnet'); else on.push('Coin Magnet is ON.');
      if (!st.booster) ids.push('booster'); else on.push('Challenge Booster is ON.');
      if (!st.map) ids.push('map'); else on.push('Treasure Map: score 90+ to find a chest.');
      stage().innerHTML = `<div class="intro"><div class="intro-card s2-cover"><span class="intro-n">${esc(s.title)} · ${s.unit} ${L.ch}</span><div class="intro-i">${s.icon}</div><h1>${esc(L.title)}</h1>
        ${L.recap ? `<p>${esc(fill(L.recap))}</p>` : ''}${on.length ? `<p class="pu-on">${on.join('<br>')}</p>` : ''}${X.puBar(ids)}
        <button class="btn primary big" id="go">Begin</button></div></div>`;
      X.wirePU({ double: () => { st.mult = { from: 0, x: 2 }; }, triple: () => { st.mult = { from: 0, x: 3 }; }, shield: () => { st.shield = true; }, mega: () => { st.mega = 0; }, magnet: () => { st.magnet = 0; }, booster: () => { st.booster = true; }, map: () => { st.map = true; } });
      bind('#go', () => advance(L));
    }

    function docPages(d) {
      const out = []; let cur = [], w = 0;
      d.p.forEach(p => { const n = p.split(/\s+/).length; if (cur.length && w + n > 165) { out.push(cur); cur = []; w = 0; } cur.push(p); w += n; });
      if (cur.length) out.push(cur); return out;
    }
    function rDoc(L, d) {
      const st = X.S().st, sx = st.sx, P = docPages(d), pg = Math.min(sx.pg, P.length - 1), used = new Set(), key = 'sd' + L.num + '-' + sx.i + '-' + pg;
      const words = P[pg].join(' ').split(/\s+/).length, minSec = Math.max(4, Math.round(words / 250 * 60 * .55)), seenKey = sx.i + '.' + pg, seen = (sx.seen = sx.seen || []);
      stage().innerHTML = `<div class="reader">${L.s2 === 3 ? meters() : ''}<article class="paper book sdoc d-${d.type}" id="paper">${pg === 0 ? docHead(d) : ''}${P[pg].map(p => `<p>${vocabHTML(esc(fill(p)), L, used)}</p>`).join('')}</article>
        <div class="reader-nav"><button class="btn ghost" id="prev" ${pg === 0 ? 'disabled' : ''}>← Back</button><span class="pg-mid">${X.SAY.button(key, 'Read to me')}${P.length > 1 ? `<span class="pg">Page ${pg + 1} of ${P.length}</span>` : ''}</span>
        <button class="btn primary" id="turn"><span class="fill" id="fill"></span><span class="lbl">${pg + 1 < P.length ? 'Next page →' : 'Continue →'}</span></button></div></div>`;
      X.wireVocab(stage());
      X.SAY.wire(key, () => (pg === 0 ? [{ text: d.h + '.' }] : []).concat([...document.querySelectorAll('#paper > p')].map(el => ({ text: el.textContent, el }))));
      const btn = $('#turn'), bar = $('#fill'), had = seen.includes(seenKey); let t = had ? minSec : 0;
      btn.disabled = !had; bar.style.width = had ? '100%' : '0%';
      const iv = setInterval(() => { if (!document.body.contains(btn)) return clearInterval(iv); if (document.hidden) return; t += .25; bar.style.width = Math.min(100, 100 * t / minSec) + '%'; if (t >= minSec) { btn.disabled = false; clearInterval(iv); } }, 250);
      btn.addEventListener('click', () => { clearInterval(iv); if (!had) seen.push(seenKey); if (pg + 1 < P.length) { sx.pg = pg + 1; X.save(); X.renderLesson(); } else advance(L); });
      bind('#prev', () => { sx.pg = pg - 1; X.renderLesson(); });
    }

    // the papers he has read so far stay open beside every question
    function withPapers(L, card, body, only) {
      const st = X.S().st, sx = st.sx, docs = docsUpTo(L, sx.i), tab = body ? docs.length - 1 : Math.min(sx.tab == null ? docs.length - 1 : sx.tab, docs.length - 1), d = only || docs[tab], used = new Set();
      if (!d) { stage().innerHTML = `<div class="solo">${card}</div>`; return; }
      stage().innerHTML = `<div class="split s2-split"><div class="s2-left">${docs.length > 1 && !body ? `<div class="s2-tabs" aria-label="${F.SEASONS[L.s2].file}">${docs.map((x, i) => `<button class="s2-tab ${i === tab ? 'on' : ''}" data-tab="${i}">${DOC[x.type] ? DOC[x.type][0] : ''} ${esc(x.h)}</button>`).join('')}</div>` : ''}
        <article class="paper sdoc d-${d.type}" id="paper">${docHead(d)}${body || d.p.map(p => `<p>${vocabHTML(esc(fill(p)), L, used)}</p>`).join('')}</article></div>${card}</div>`;
      X.wireVocab($('#paper'));
      document.querySelectorAll('.s2-tab').forEach(b => b.addEventListener('click', () => { sx.tab = +b.dataset.tab; X.renderLesson(); }));
    }
    const card = (step, inner, fb, done, extra) => `<section class="qcard"><div class="qmeta"><span class="skill">${esc(step.tag || 'Your move')}</span>${X.streakHTML()}${X.SAY.button('s2q', 'Read it to me', 'qm-say')}</div>${extra || ''}<h2 class="q">${esc(fill(step.q))}</h2>${inner}<div class="fb">${fb || ''}</div>${done ? '<div class="actions"><button class="btn primary" id="next">Continue →</button></div>' : ''}</section>`;
    const sayQ = (step, opts) => X.SAY.wire('s2q', () => [fill(step.q)].concat((opts || []).map((o, i) => 'ABCD'[i] + ', ' + o + '.')));
    const feedback = (step, it, ans) => it.done ? (it.ok ? `<p class="fb-ok"><b>${it.tries ? 'Got it on the second try!' : 'Correct!'}</b> ${esc(step.why || '')}</p>` : `<p class="fb-bad"><b>${ans || 'Not this time.'}</b> ${esc(step.why || '')}</p>`)
      : it.tries ? `<p class="fb-bad"><b>Not quite.</b> ${esc(step.hint || 'Look again at the text.')} Try again!</p>` : it.hintShown ? `<p class="fb-hint">💡 ${esc(step.hint || '')}</p>` : '';

    function rMC(L, step, it) {
      const sx = X.S().st.sx, seed = L.num + 'mc' + sx.i, ord = X.shuffled(step.o.map((_, i) => i), seed), ids = [];
      if (!it.done && !it.tries) { if (step.hint && !it.hintShown) ids.push('hint'); if (step.o.length > 2 && !it.removed) ids.push('fifty'); }
      const opts = `<div class="opts">${ord.map((i, p) => { const gone = (it.removed || []).includes(i) && !it.done; return `<button class="opt ${it.done && i === step.a ? 'right' : it.picks.includes(i) ? 'wrong' : gone ? 'gone' : ''}" data-i="${i}" ${it.done || gone || it.picks.includes(i) ? 'disabled' : ''}><span class="opt-l">${'ABCD'[p]}</span><span>${esc(step.o[i])}</span></button>`; }).join('')}</div>`;
      const c = card(step, opts, feedback(step, it, `The answer is ${'ABCD'[ord.indexOf(step.a)]}.`), it.done, X.puBar(ids));
      if (step.sec === 'gram' && !/text|passage|letter|story|article/i.test(step.q)) stage().innerHTML = `<div class="solo">${c}</div>`; else withPapers(L, c);
      sayQ(step, ord.map(i => step.o[i]));
      document.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i;
        if (i === step.a) { it.done = it.ok = true; mark(step, true, it.tries, it.picks.map(x => step.o[x]), step.o[step.a]); }
        else { it.picks.push(i); it.tries++; if (it.tries >= (step.o.length < 3 ? 1 : 2)) { it.done = true; mark(step, false, it.tries, it.picks.map(x => step.o[x]), step.o[step.a]); } else wrong(); }
        X.save(); X.renderLesson();
      }));
      X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; }, fifty: () => { it.removed = X.shuffled(step.o.map((_, i) => i).filter(i => i !== step.a), 'ff' + seed).slice(0, step.o.length > 3 ? 2 : 1); it.pu = 'fifty'; } });
      bind('#next', () => advance(L));
    }

    // tap the sentence in the paper that proves it
    function rTap(L, step, it) {
      const sx = X.S().st.sx, docs = docsUpTo(L, sx.i), d = docs.slice().reverse().find(x => x.p.some(p => F.sentences(fill(p)).some(s => s.startsWith(step.t)))) || docs[docs.length - 1]; let n = -1;
      const sents = []; const body = d.p.map(p => `<p>${F.sentences(fill(p)).map(s => { n++; sents.push(s); const right = s.startsWith(step.t); return `<span role="button" tabindex="0" class="sent ${it.done ? 'off' : ''} ${it.done && right ? 'right' : it.picks.includes(n) ? 'wrong' : ''}" data-n="${n}">${esc(s)}</span>`; }).join(' ')}</p>`).join('');
      const ids = !it.done && !it.tries && step.hint && !it.hintShown ? ['hint'] : [];
      withPapers(L, card(step, '<p class="clue">👆 Tap the sentence in the paper.</p>', feedback(step, it, 'The right sentence is lit up in green.'), it.done, X.puBar(ids)), body, d);
      sayQ(step);
      if (it.done) { const r = $('.sent.right'); if (r) r.scrollIntoView({ block: 'nearest' }); }
      document.querySelectorAll('.sent').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }));
      document.querySelectorAll('.sent').forEach(b => b.addEventListener('click', () => {
        if (it.done || it.picks.includes(+b.dataset.n)) return;
        const i = +b.dataset.n, top = $('#paper').scrollTop;
        if (sents[i].startsWith(step.t)) { it.done = it.ok = true; mark(step, true, it.tries, it.picks.map(x => sents[x]), step.t); }
        else { it.picks.push(i); it.tries++; if (it.tries >= 2) { it.done = true; mark(step, false, it.tries, it.picks.map(x => sents[x]), step.t); } else wrong(); }
        X.save(); X.renderLesson(); if (!it.done) $('#paper').scrollTop = top;
      }));
      X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; } });
      bind('#next', () => advance(L));
    }

    // put every card in the right box
    function rSort(L, step, it) {
      it.put = it.put || {}; const ord = X.shuffled(step.items.map((_, i) => i), L.num + 'so' + X.S().st.sx.i), full = Object.keys(it.put).length === step.items.length;
      const inner = `<div class="s2-sort">${ord.map(i => { const [t, b] = step.items[i], bad = (it.done || it.tries) && it.checked && it.checked[i] === false; return `<div class="s2-row ${it.done ? (it.put[i] === b ? 'ok' : 'no') : bad && it.put[i] == null ? 'no' : ''}"><span>${esc(t)}</span><div class="s2-bins">${step.bins.map((x, j) => `<button class="s2-bin ${it.put[i] === j ? 'on' : ''} ${it.done && j === b ? 'ans' : ''}" data-i="${i}" data-j="${j}" ${it.done ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div></div>`; }).join('')}</div>${it.done ? '' : `<div class="actions"><button class="btn primary" id="check" ${full ? '' : 'disabled'}>Check</button></div>`}`;
      withPapers(L, card(step, inner, it.done ? feedback(step, it, 'The right boxes are outlined in green.') : it.tries ? `<p class="fb-bad"><b>Close.</b> The red ones are in the wrong box. ${esc(step.hint || '')}</p>` : '', it.done));
      sayQ(step);
      document.querySelectorAll('.s2-bin').forEach(b => b.addEventListener('click', () => { const sc = $('.qcard').scrollTop; it.put[b.dataset.i] = +b.dataset.j; X.save(); X.renderLesson(); $('.qcard').scrollTop = sc; }));
      bind('#check', () => {
        it.checked = step.items.map((x, i) => it.put[i] === x[1]); const ok = it.checked.every(Boolean), n = it.checked.filter(Boolean).length;
        if (ok) { it.done = it.ok = true; mark(step, true, it.tries, [], 'all sorted'); }
        else { it.tries++; if (it.tries >= 2) { it.done = true; mark(step, false, it.tries, [n + ' of ' + step.items.length + ' right'], step.items.map(x => x[0] + ' = ' + step.bins[x[1]]).join('; ')); } else { it.checked.forEach((v, i) => { if (!v) delete it.put[i]; }); wrong(); } }
        X.save(); X.renderLesson();
      });
      bind('#next', () => advance(L));
    }

    // put events in order
    function rOrder(L, step, it) {
      it.seq = it.seq || []; const ord = X.shuffled(step.o.map((_, i) => i), L.num + 'or' + X.S().st.sx.i), full = it.seq.length === step.o.length;
      const inner = `<div class="opts">${(it.done ? step.o.map((_, i) => i) : ord).map(i => { const at = it.done ? i : it.seq.indexOf(i); return `<button class="opt ${it.done ? (it.ok ? 'right' : '') : at >= 0 ? 'picked' : ''}" data-i="${i}" ${it.done ? 'disabled' : ''}><span class="opt-l">${at >= 0 ? at + 1 : ''}</span><span>${esc(step.o[i])}</span></button>`; }).join('')}</div>${it.done ? '' : `<div class="actions"><button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="check" ${full ? '' : 'disabled'}>Check</button></div>`}`;
      withPapers(L, card(step, `<p class="clue">Tap them in order, first to last.</p>${inner}`, it.done ? feedback(step, it, 'Here is the right order.') : it.tries ? `<p class="fb-bad"><b>Not quite.</b> ${it.keep ? `The first ${it.keep} ${it.keep === 1 ? 'is' : 'are'} right.` : 'The first one is different.'} Try again!</p>` : '', it.done));
      sayQ(step);
      document.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, at = it.seq.indexOf(i); if (at >= 0) it.seq.splice(at); else it.seq.push(i); X.save(); X.renderLesson(); }));
      bind('#clear', () => { it.seq = []; X.renderLesson(); });
      bind('#check', () => {
        if (it.seq.every((v, i) => v === i)) { it.done = it.ok = true; mark(step, true, it.tries, [], 'in order'); }
        else { it.tries++; if (it.tries >= 2) { it.done = true; mark(step, false, it.tries, [it.seq.map(i => step.o[i]).join(' > ')], step.o.join(' > ')); } else { let k = 0; while (it.seq[k] === k) k++; it.keep = k; it.seq = it.seq.slice(0, k); wrong(); } }
        X.save(); X.renderLesson();
      });
      bind('#next', () => advance(L));
    }

    function rSpell(L, step, it) {
      const word = step.w.toLowerCase(), extra = X.shuffled('aeiourstln'.split(''), L.num + word).filter(c => !word.includes(c)).slice(0, 2), tiles = X.shuffled([...word, ...extra], 'sp' + L.num + word), full = it.placed.filter(x => x != null).length === word.length;
      const inner = `<div class="slots">${[...word].map((c, i) => `<button class="slot ${it.placed[i] != null || it.done ? 'full' : ''} ${it.wrongPos.includes(i) ? 'wrongpos' : ''}" data-s="${i}" ${it.done ? 'disabled' : ''}>${it.done ? c : it.placed[i] != null ? tiles[it.placed[i]] : ''}</button>`).join('')}</div>
        ${it.done ? '' : `<div class="tiles">${tiles.map((c, i) => `<button class="tile ${it.placed.includes(i) ? 'used' : ''}" data-t="${i}" ${it.placed.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div><div class="actions"><button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="check" ${full ? '' : 'disabled'}>Check</button></div>`}`;
      stage().innerHTML = `<div class="solo">${card(step, inner, it.done ? feedback({ why: '' }, it, `The word is “${esc(step.w)}.”`) : it.tries ? '<p class="fb-bad"><b>Almost!</b> The red boxes are wrong. Tap them to take the letters back.</p>' : it.hintShown ? `<p class="fb-hint">💡 It starts with “${word[0]}” and ends with “${word[word.length - 1]}.”</p>` : '', it.done, X.puBar(!it.done && !it.tries && !it.hintShown ? ['hint'] : []))}</div>`;
      X.SAY.wire('s2q', () => [step.w + '.', step.q, step.w + '.']);
      const say = $('.qm-say'); if (say) say.innerHTML = say.innerHTML.replace('Read it to me', 'Hear the word');
      document.querySelectorAll('.tile').forEach(b => b.addEventListener('click', () => { const s = [...word].findIndex((_, i) => it.placed[i] == null); if (s < 0) return; it.placed[s] = +b.dataset.t; it.wrongPos = it.wrongPos.filter(x => x !== s); X.beep('tick'); X.renderLesson(); }));
      document.querySelectorAll('.slot').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.s; it.placed[i] = null; it.wrongPos = it.wrongPos.filter(x => x !== i); X.renderLesson(); }));
      bind('#clear', () => { it.placed = []; it.wrongPos = []; X.renderLesson(); });
      X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; } });
      bind('#check', () => {
        const built = [...word].map((_, i) => tiles[it.placed[i]]).join('');
        if (built === word) { it.done = it.ok = true; mark(Object.assign({}, step, { q: step.w }), true, it.tries, it.tries ? [it.first] : [], step.w); }
        else { it.tries++; if (it.tries >= 2) { it.done = true; mark(Object.assign({}, step, { q: step.w }), false, it.tries, [it.first, built], step.w); } else { it.first = built; it.wrongPos = [...word].map((c, i) => built[i] !== c ? i : -1).filter(i => i >= 0); wrong(); } }
        X.save(); X.renderLesson();
      });
      bind('#next', () => advance(L));
    }

    // tap the mistake in the sentence
    function rFix(L, step, it) {
      const f = F.fixParts(step.q), A = f.a.split(/\s+/).filter(Boolean), B = f.b.split(/\s+/).filter(Boolean), toks = [...A.map(t => [t, 0]), [f.bad, 1], ...B.map(t => [t, 0])];
      const glue = B.length && /^[^\w\s]/.test(f.b) ? A.length + 1 : -1;
      const line = toks.map(([t, bad], i) => i === glue ? '' : `<button class="ftok ${it.done && bad ? 'right' : it.picks.includes(i) ? 'wrong' : ''}" data-i="${i}" ${it.done || it.picks.includes(i) ? 'disabled' : ''}>${it.done && bad ? `<s>${esc(t)}</s> ${esc(f.good)}` : esc(t)}${i === glue - 1 ? esc(toks[glue][0]) : ''}</button>`).join(' ');
      const show = { tag: step.tag, q: 'One thing in this sentence is wrong. Tap it.' };
      stage().innerHTML = `<div class="solo">${card(show, `<p class="q-sent ftoks">${line}</p>`, feedback(step, it, `The mistake was “${esc(f.bad)}.”`), it.done, X.puBar(!it.done && !it.tries && step.hint && !it.hintShown ? ['hint'] : []))}</div>`;
      X.SAY.wire('s2q', () => [f.a + f.bad + f.b]);
      document.querySelectorAll('.ftok').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i, s2 = Object.assign({}, step, { q: f.a + f.bad + f.b }), good = f.a + f.good + f.b;
        if (toks[i][1]) { it.done = it.ok = true; mark(s2, true, it.tries, it.picks.map(x => toks[x][0]), good); }
        else { it.picks.push(i); it.tries++; if (it.tries >= 2) { it.done = true; mark(s2, false, it.tries, it.picks.map(x => toks[x][0]), good); } else wrong(); }
        X.save(); X.renderLesson();
      }));
      X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; } });
      bind('#next', () => advance(L));
    }

    function rChoice(L, step, it) {
      const o = it.pick != null ? step.o[it.pick] : null, fx = o ? Object.keys(o.fx) : [];
      const inner = `<div class="opts">${step.o.map((x, i) => `<button class="opt ${it.pick === i ? 'picked' : ''}" data-i="${i}" ${o ? 'disabled' : ''}><span class="opt-l">${i + 1}</span><span>${esc(x.t)}</span></button>`).join('')}</div>`;
      const fb = o ? `<p class="fb-hint">${esc(o.res)}${fx.length ? `<br><b>${fx.map(k => `${F.METERS[k]} ${k} ${o.fx[k] > 0 ? '+' : ''}${o.fx[k]}`).join('  ')}</b>` : ''}</p>` : '';
      withPapers(L, card(Object.assign({ tag: 'Your decision' }, step), (L.s2 === 3 ? meters() : '') + inner, fb, !!o));
      sayQ(step, step.o.map(x => x.t));
      document.querySelectorAll('.qcard .opt').forEach(b => b.addEventListener('click', () => { it.pick = +b.dataset.i; const m = data().m, f = step.o[it.pick].fx; Object.keys(f).forEach(k => { m[k] = Math.max(0, Math.min(10, (m[k] || 0) + f[k])); }); X.saveShop(); X.beep('good'); X.save(true); X.renderLesson(); }));
      bind('#next', () => advance(L));
    }
    function rVote(L, step, it) {
      const inner = `<div class="opts">${step.o.map((x, i) => `<button class="opt ${it.pick === i ? 'picked' : ''}" data-i="${i}" ${it.pick != null ? 'disabled' : ''}><span class="opt-l">🕵️</span><span>${esc(x)}</span></button>`).join('')}</div>`;
      withPapers(L, card(Object.assign({ tag: 'Your notebook' }, step), inner, it.pick != null ? `<p class="fb-hint">Written in your notebook. ${esc(step.why || '')}</p>` : '', it.pick != null));
      sayQ(step, step.o);
      document.querySelectorAll('.qcard .opt').forEach(b => b.addEventListener('click', () => { it.pick = +b.dataset.i; data().votes[L.s2 + '-' + L.ch] = step.o[it.pick]; X.saveShop(); X.beep('good'); X.save(true); X.renderLesson(); }));
      bind('#next', () => advance(L));
    }
    return E;
  };
})();
