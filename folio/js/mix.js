// Folio Mix: a different kind of mission each day (detective, choose your path, escape room, editor), with regular lessons in between.
// Turned on in js/config.js (MIX). It wraps the 2.0 player. Missions are in content/mix.js, mix2.js, and mix3.js.
// shop.mx = the lesson number where the mixed weeks began. His regular lessons go on, in order, on the regular days and afterward.
// shop.mxn = how many days of the plan he finished before the mixed weeks were turned off (left out while they are running).
(function () {
  'use strict';
  const F = window.Folio, esc = F.esc, M = window.FOLIO_MIX, CFG = (window.FOLIO_CONFIG || {}).MIX || {};
  const KIND = {
    detective: { s: 5, name: 'Detective', unit: 'Case', icon: '🕵️', does: 'Open the clues and name the culprit' },
    path: { s: 6, name: 'Choose your path', unit: 'Adventure', icon: '🧭', does: 'Your choices change the story' },
    escape: { s: 7, name: 'Escape room', unit: 'Escape', icon: '🔐', does: 'Crack five locks to get out' },
    editor: { s: 8, name: 'Editor', unit: 'Issue', icon: '📰', does: 'Fix the front page and print it' },
    regular: { name: 'Regular mission', icon: '📖', does: 'The missions you know' }
  };
  // hidden from loadContent, which looks for a content file for every season it can list
  Object.values(KIND).forEach(k => { if (k.s) Object.defineProperty(F.SEASONS, k.s, { value: { name: k.name, title: k.name, icon: k.icon, unit: k.unit, n: 9 }, enumerable: false }); });

  const span = shop => (shop.mxn != null ? shop.mxn : M.plan.length);
  const slot = (n, shop) => (shop && shop.mx && n >= shop.mx && n < shop.mx + span(shop) ? M.plan[n - shop.mx] : null);
  // the same student without the mixed weeks, for the older code, which calls these functions again
  const plain = shop => (shop && shop.mx ? Object.assign({}, shop, { mx: 0 }) : shop);
  // how many mixed missions come before lesson number n: his regular lessons are pushed back by that many
  const pushed = (n, shop) => (shop && shop.mx && n > shop.mx ? M.plan.slice(0, Math.min(n - shop.mx, span(shop))).filter(x => typeof x === 'string').length : 0);
  // Called when he signs in. The mixed weeks begin at his next mission; one that he is in the middle of is finished first.
  F.mixCheck = (shop, current, busy) => {
    if (CFG.on && !shop.mx && current + (busy ? 1 : 0) + M.plan.length - 1 <= F.TOTAL) { shop.mx = current + (busy ? 1 : 0); return true; }
    if (CFG.on && shop.mx && shop.mxn != null && shop.mxn === 0) { shop.mx = current + (busy ? 1 : 0); delete shop.mxn; return true; }
    if (!CFG.on && shop.mx && shop.mxn == null) { shop.mxn = Math.max(0, Math.min(M.plan.length, current - shop.mx)); return true; }
    return false;
  };
  const allSteps = m => m.kind === 'detective' ? m.clues.flatMap(c => c.q).concat(m.prove) : m.kind === 'escape' ? m.locks.flatMap(l => l.q) : m.kind === 'editor' ? m.jobs : Object.values(m.nodes).flatMap(n => n.q || []).concat(m.report);
  const oldMission = F.missionFor, oldSpot = F.s2Spot;
  F.missionFor = (n, shop) => {
    const x = slot(n, shop); if (typeof x !== 'string') return oldMission(n - pushed(n, shop), plain(shop));
    const m = M[x], words = allSteps(m).filter(q => q.k === 'keys').flatMap(q => q.c.map(([w, d]) => ({ w, d }))).concat(allSteps(m).filter(q => q.k === 'dial').map(q => ({ w: q.w, d: q.q })));
    return { mx: m, s2: KIND[m.kind].s, ch: m.ch, num: n, title: m.title, genre: KIND[m.kind].name, tease: m.tease, recap: '', vocab: words, steps: [], passage: [], questions: [], spelling: { words: [] }, grammar: { items: [] } };
  };
  F.s2Spot = (n, shop) => { const x = slot(n, shop); return typeof x === 'string' ? { season: KIND[M[x].kind].s, ch: M[x].ch } : oldSpot(n - pushed(n, shop), plain(shop)); };
  F.mixPlan = M.plan.map(x => ({ k: KIND[typeof x === 'string' ? M[x].kind : 'regular'] }));

  const base = window.FolioSeasons;
  window.FolioSeasons = function (X) {
    const E = base(X), old = Object.assign({}, E);
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], stage = () => $('#stage');
    const on = (s, fn) => { const e = $(s); if (e) e.addEventListener('click', fn); };
    const st = () => X.S().st, ms = () => st().sx.m;
    const redraw = hard => { X.save(hard); X.renderLesson(); };
    const paras = p => p.map(t => `<p>${esc(t)}</p>`).join('');
    const ROUND = { read: 'Clues', word: 'Words', gram: 'Editing' };
    const mark = (sec, ok, tries, q, his, correct) => {
      const S = st(), r = [S.rp[0], S.rp[1]]; X.score(ok, tries);
      S.pts[sec][0] += S.rp[0] - r[0]; S.pts[sec][1] += S.rp[1] - r[1];
      if (!ok || tries) S.misses.push({ round: ROUND[sec], q, his, correct });
    };
    const wrong = () => { X.beep('bad'); X.breakStreak(); };
    const fresh = () => { st().item = X.newItem(); };
    const done = L => {
      const S = st();
      if (!S.sx.fin) { S.sx.fin = true; Object.keys(ROUND).forEach(k => { if (S.pts[k][1]) S.log.push({ name: ROUND[k], e: S.pts[k][0], p: S.pts[k][1] }); }); X.save(true); }
      X.completeLesson(L);
    };

    // ---------- home ----------
    E.homeHTML = (L, n) => {
      if (!L.mx) return old.homeHTML(L, n);
      const k = KIND[L.mx.kind], i = n - X.S().shop.mx, wk = Math.floor(i / 4) * 4;
      return `<p class="kicker">${k.icon} Today: ${esc(k.name)}</p><h1 class="m-title">${esc(L.title)}</h1><p class="s2-recap">${esc(L.mx.blurb || L.mx.brief[0])}</p>
        <ol class="mx-week">${F.mixPlan.slice(wk, wk + 4).map((d, j) => `<li class="${wk + j < i ? 'done' : wk + j === i ? 'now' : ''}"><span class="mx-wi">${wk + j < i ? '✔' : d.k.icon}</span><b>${esc(d.k.name)}</b></li>`).join('')}</ol>
        <p class="chal"><span class="chal-i">🎯</span><span><b>Today's challenge:</b> ${esc(X.challenge(L).text)}. <span class="chal-r">+${X.G.CHALLENGE_COINS} 🪙</span></span></p>
        <button class="btn primary big" id="start">${st() ? 'Keep going' : 'Start'}</button>`;
    };
    const progress = L => {
      const m = L.mx, x = st().sx.m || {};
      if (m.kind === 'detective') return ((x.done || []).length + (x.solved ? 1 + (x.pi || 0) / m.prove.length : 0)) / (m.clues.length + 2);
      if (m.kind === 'path') return x.end ? .8 + .05 * (x.ri || 0) : (x.trail || []).length / 5;
      if (m.kind === 'escape') return (x.open || 0) / (m.locks.length + 1);
      return (x.job || 0) / (m.jobs.length + 1);
    };
    E.barHTML = L => { if (!L.mx) return old.barHTML(L); const k = KIND[L.mx.kind]; return `<span class="s2-bar">${k.icon} <em>${esc(k.name)}</em><i><b style="width:${Math.min(100, Math.round(100 * progress(L)))}%"></b></i></span>`; };
    E.render = L => {
      if (!L.mx) return old.render(L);
      document.body.dataset.season = L.s2; const sx = st().sx;
      if (sx.fin) return done(L);
      if (!sx.m) return cover(L);
      ({ detective, path, escape, editor })[L.mx.kind](L, L.mx, sx.m);
      const n = $('#next'); if (n) n.focus({ preventScroll: true });
    };
    function cover(L) {
      const m = L.mx, k = KIND[m.kind], S = st(), ids = [], active = [];
      if (!S.mult) ids.push('double', 'triple'); else active.push(`${S.mult.x === 3 ? 'Triple' : 'Double'} Coins is ON for this mission.`);
      if (!S.shield && S.mega == null) ids.push('shield', 'mega'); else active.push('Your streak is protected.');
      if (!S.booster) ids.push('booster'); else active.push('Challenge Booster is ON.');
      if (!S.map) ids.push('map'); else active.push('Treasure Map: score 90 or more to find a chest.');
      const brief = m.brief || [m.blurb];
      stage().innerHTML = `<div class="mx-cover mx-${m.kind}"><div class="mx-cc"><span class="mx-ci">${k.icon}</span><h1>${esc(m.title)}</h1>${paras(brief)}${active.length ? `<p class="pu-on">${active.join('<br>')}</p>` : ''}
        <div class="actions"><button class="btn primary big" id="go">${{ detective: 'Open the case', path: 'Begin the adventure', escape: 'Look around the room', editor: 'Sit down at the desk' }[m.kind]}</button>${X.SAY.button('mxc', 'Read to me')}</div>${X.puBar(ids)}</div></div>`;
      X.SAY.wire('mxc', () => brief);
      X.wirePU({ double: () => { S.mult = { from: 0, x: 2 }; }, triple: () => { S.mult = { from: 0, x: 3 }; }, shield: () => { S.shield = true; }, mega: () => { S.mega = 0; }, booster: () => { S.booster = true; }, map: () => { S.map = true; } });
      on('#go', () => { X.SAY.stop(); S.sx.m = {}; fresh(); redraw(true); });
    }

    // ---------- one puzzle step: returns the card and how to wire it ----------
    const okLine = (it, y, msg) => it.ok ? `<p class="fb-ok"><b>${it.tries ? 'Got it on the second try!' : 'Correct!'}</b> ${esc(y || '')}</p>` : `<p class="fb-bad"><b>${msg}</b> ${esc(y || '')}</p>`;
    const again = (it, q) => it.tries ? `<p class="fb-bad"><b>Not quite.</b> ${esc(q.h || 'Look again.')} Try again!</p>` : it.hintShown ? `<p class="fb-hint">💡 ${esc(q.h)}</p>` : '';
    const settle = (q, ok, his, correct, text) => { const it = st().item; if (ok) { it.done = it.ok = true; mark(q.s, true, it.tries, text || q.q, his, correct); } else { it.tries++; if (it.tries >= 2) { it.done = true; mark(q.s, false, it.tries, text || q.q, his, correct); } else wrong(); } redraw(); };
    const tokens = s => s.split(/\s+/).map(t => ({ t, w: t.replace(/^[“"]|[.,!?”"]+$/g, '') }));

    function step(q, seed, next, nextText) {
      const it = st().item, h = (head, body, fb) => `<section class="qcard mx-q"><div class="qmeta"><span class="skill">${esc(q.tag)}</span>${X.streakHTML()}${X.SAY.button('mxq', q.k === 'dial' ? 'Hear the word' : 'Read it to me', 'qm-say')}</div><h2 class="q">${head}</h2>${body}<div class="fb" aria-live="polite">${fb || ''}</div>${it.done ? `<div class="actions"><button class="btn primary" id="next">${nextText || 'Continue →'}</button></div>` : ''}</section>`;
      const hint = !it.done && !it.tries && q.h && !it.hintShown ? ['hint'] : [];
      const wire = say => { X.SAY.wire('mxq', () => say); X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; }, fifty: () => { it.removed = X.shuffled(q.o.map((_, i) => i).filter(Boolean), 'ff' + seed).slice(0, 2); it.pu = 'fifty'; } }); on('#next', () => { X.SAY.stop(); next(); }); };

      if (q.k === 'mc') {
        const ord = X.shuffled(q.o.map((_, i) => i), 'mx' + seed), gone = it.removed || [];
        return { html: h(esc(q.q), `<div class="opts">${ord.map((i, p) => `<button class="opt ${it.done && !i ? 'right' : it.picks.includes(i) ? 'wrong' : !it.done && gone.includes(i) ? 'gone' : ''}" data-i="${i}" ${it.done || gone.includes(i) || it.picks.includes(i) ? 'disabled' : ''}><span class="opt-l">${'ABCD'[p]}</span><span>${esc(q.o[i])}</span></button>`).join('')}</div>${X.puBar(hint.length && !it.removed ? ['hint', 'fifty'] : hint)}`, it.done ? okLine(it, q.y, `The answer is ${'ABCD'[ord.indexOf(0)]}.`) : again(it, q)),
          wire: () => { $$('.mx-q .opt').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; if (i) it.picks.push(i); settle(q, !i, it.picks.map(x => q.o[x]), q.o[0]); })); wire([q.q].concat(ord.map((i, p) => 'ABCD'[p] + ', ' + q.o[i] + '.'))); } };
      }
      if (q.k === 'fix') {
        const T = tokens(q.q), good = q.q.split(/\s+/).map((t, i) => T[i].w === q.bad ? t.replace(q.bad, q.good) : t).join(' ');
        return { html: h('One word is wrong. Tap it.', `<p class="q-sent ftoks">${T.map((x, i) => { const bad = x.w === q.bad; return `<button class="ftok ${it.done && bad ? 'right' : it.picks.includes(i) ? 'wrong' : ''}" data-i="${i}" ${it.done || it.picks.includes(i) ? 'disabled' : ''}>${it.done && bad ? `<s>${esc(q.bad)}</s> ${esc(x.t.replace(q.bad, q.good))}` : esc(x.t)}</button>`; }).join(' ')}</p>${X.puBar(hint)}`, it.done ? okLine(it, q.y, `The mistake was “${esc(q.bad)}.”`) : again(it, q)),
          wire: () => { $$('.ftok').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, ok = T[i].w === q.bad; if (!ok) it.picks.push(i); settle(q, ok, it.picks.map(x => T[x].w), good); })); wire([q.q]); } };
      }
      if (q.k === 'tap') return { html: h(esc(q.q), `<p class="clue">👆 Tap a sentence in the paper.</p>${X.puBar(hint)}`, it.done ? okLine(it, q.y, 'The right sentence is marked in green.') : again(it, q)), wire: () => wire([q.q]) };
      if (q.k === 'dial') {
        const w = q.w, cols = [...w].map((c, i) => X.shuffled([c, ...X.shuffled([...'aeioulrstncdm'].filter(x => x !== c), w + i).slice(0, 3)], 'd' + w + i));
        it.dial = it.dial || cols.map((c, i) => { const p = X.shuffled([0, 1, 2, 3], 's' + w + i)[0]; return c[p] === w[i] ? (p + 1) % 4 : p; });
        const now = () => it.dial.map((p, i) => cols[i][p]).join('');
        return { html: h(esc(it.done ? q.x.replace('_____', w) : q.x), `<p class="clue">Spell the missing word. It means: ${esc(q.q)}</p><div class="mx-dials">${cols.map((c, i) => `<div class="mx-dial ${it.done ? 'ok' : it.bad && it.bad.includes(i) ? 'no' : ''}"><button data-i="${i}" data-d="3" aria-label="Letter ${i + 1}: previous" ${it.done ? 'disabled' : ''}>▲</button><b>${it.done ? w[i] : c[it.dial[i]]}</b><button data-i="${i}" data-d="1" aria-label="Letter ${i + 1}: next" ${it.done ? 'disabled' : ''}>▼</button></div>`).join('')}</div>${it.done ? '' : '<div class="actions"><button class="btn primary" id="check">Try the lock</button></div>'}`,
          it.done ? okLine(it, '', `The word is “${esc(w)}.”`) : it.tries ? '<p class="fb-bad"><b>It won\'t open.</b> The red dials are wrong. Try again!</p>' : ''),
          wire: () => { $$('.mx-dial button').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; it.dial[i] = (it.dial[i] + +b.dataset.d) % 4; it.bad = (it.bad || []).filter(x => x !== i); X.beep('tick'); b.parentNode.querySelector('b').textContent = cols[i][it.dial[i]]; b.parentNode.classList.remove('no'); X.save(); }));
            on('#check', () => { const v = now(); it.said = (it.said || []).concat(v === w ? [] : [v]); it.bad = [...w].map((c, i) => c === v[i] ? -1 : i).filter(i => i >= 0); settle(q, v === w, it.said, w, w); }); wire([w + '.', q.x.replace('_____', w)]); } };
      }
      if (q.k === 'cipher') {
        const w = q.w, AZ = 'abcdefghijklmnopqrstuvwxyz', code = q.m === 'num' ? [...w].map(c => AZ.indexOf(c) + 1) : q.m === 'next' ? [...w].map(c => AZ[(AZ.indexOf(c) + 1) % 26].toUpperCase()) : [...w].reverse().map(c => c.toUpperCase());
        it.typed = it.typed || [];
        const strip = q.m === 'back' ? '' : `<div class="mx-strip" aria-label="The alphabet">${[...AZ].map((c, i) => `<span>${c.toUpperCase()}${q.m === 'num' && i % 5 === 0 ? `<i>${i + 1}</i>` : ''}</span>`).join('')}</div>`;
        return { html: h(esc(q.q), `<div class="mx-ciph"><span class="mx-cw">Secret</span>${code.map(c => `<b>${c}</b>`).join('')}</div><div class="mx-ciph out"><span class="mx-cw">Real</span>${[...w].map((c, i) => `<b class="${it.done ? 'ok' : it.bad && it.bad.includes(i) ? 'no' : ''}">${it.done ? c.toUpperCase() : (it.typed[i] || '').toUpperCase()}</b>`).join('')}</div>${strip}${it.done ? '' : `<div class="sf-keys">${[...AZ].map(c => `<button class="sf-k" data-c="${c}">${c}</button>`).join('')}</div><div class="actions"><button class="btn ghost" id="undo">⌫ Erase</button><button class="btn primary" id="check" ${it.typed.length === w.length ? '' : 'disabled'}>Try the lock</button></div>`}${X.puBar(hint)}`, it.done ? okLine(it, q.y, `The word is “${esc(w)}.”`) : again(it, q)),
          wire: () => { $$('.sf-k').forEach(b => b.addEventListener('click', () => { if (it.typed.length < w.length) it.typed.push(b.dataset.c); it.bad = null; X.beep('tick'); redraw(); })); on('#undo', () => { it.typed.pop(); it.bad = null; redraw(); });
            on('#check', () => { const v = it.typed.join(''); it.bad = [...w].map((c, i) => c === v[i] ? -1 : i).filter(i => i >= 0); it.said = (it.said || []).concat(v === w ? [] : [v]); settle(q, v === w, it.said, w, 'Decode ' + code.join(' ')); }); wire([q.q]); } };
      }
      if (q.k === 'code') {
        it.code = it.code || q.c.map(() => 0);
        return { html: h(esc(q.q), `<div class="mx-code">${q.c.map(([t, a], i) => `<div class="mx-cl"><span>${esc(t)}</span><div class="mx-dial flat ${it.done ? 'ok' : it.bad && it.bad.includes(i) ? 'no' : ''}"><button data-i="${i}" data-d="9" aria-label="${esc(t)}: lower" ${it.done ? 'disabled' : ''}>−</button><b>${it.done ? a : it.code[i]}</b><button data-i="${i}" data-d="1" aria-label="${esc(t)}: higher" ${it.done ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>${it.done ? '' : '<div class="actions"><button class="btn primary" id="check">Try the lock</button></div>'}${X.puBar(hint)}`, it.done ? okLine(it, q.y, 'The code was ' + q.c.map(x => x[1]).join(' ') + '.') : it.tries ? again(it, q) : again(it, q)),
          wire: () => { $$('.mx-dial button').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; it.code[i] = (it.code[i] + +b.dataset.d) % 10; X.beep('tick'); b.parentNode.querySelector('b').textContent = it.code[i]; b.parentNode.classList.remove('no'); X.save(); }));
            on('#check', () => { it.bad = q.c.map((x, i) => x[1] === it.code[i] ? -1 : i).filter(i => i >= 0); it.said = (it.said || []).concat(it.bad.length ? [it.code.join(' ')] : []); settle(q, !it.bad.length, it.said, q.c.map(x => x[1]).join(' ')); }); wire([q.q].concat(q.c.map(x => x[0] + '.'))); } };
      }
      if (q.k === 'wire') {
        const ord = X.shuffled([0, 1, 2, 3], 'w' + seed);
        return { html: h('Which sentence has a mistake? Cut that wire.', `<div class="mx-wires">${ord.map((i, p) => `<button class="mx-wire c${p} ${it.done && !i ? 'cut' : it.picks.includes(i) ? 'zap' : ''}" data-i="${i}" ${it.done || it.picks.includes(i) ? 'disabled' : ''}><i></i><span>${esc(q.o[i])}</span><em>${it.done && !i ? '✂️' : it.picks.includes(i) ? '⚡' : '✂'}</em></button>`).join('')}</div>`, it.done ? okLine(it, q.y, 'The cut wire is the one with the mistake.') : it.tries ? '<p class="fb-bad"><b>Zap!</b> That sentence is correct. Try again!</p>' : ''),
          wire: () => { $$('.mx-wire').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; if (i) it.picks.push(i); settle(q, !i, it.picks.map(x => q.o[x]), q.o[0], 'Find the sentence with a mistake'); })); wire(ord.map(i => q.o[i])); } };
      }
      if (q.k === 'keys') {
        const n = q.c.length, K = X.shuffled(q.c.map((_, i) => i), 'k' + seed), D = X.shuffled(q.c.map((_, i) => i), 'v' + seed + 'x'); it.got = it.got || []; it.err = it.err || {};
        return { html: h(esc(q.q), `<p class="clue">Tap a key, then tap where it fits.</p><div class="mx-keys"><div>${K.map(i => `<button class="mx-key ${it.got.includes(i) ? 'got' : it.sel === i ? 'on' : ''}" data-k="${i}" ${it.got.includes(i) ? 'disabled' : ''}>🗝️ ${esc(q.c[i][0])}</button>`).join('')}</div><div>${D.map(i => `<button class="mx-hole ${it.got.includes(i) ? 'got' : ''}" data-h="${i}" ${it.got.includes(i) || it.sel == null ? 'disabled' : ''}><span>${it.got.includes(i) ? '🔓' : '🔒'}</span>${esc(q.c[i][1])}</button>`).join('')}</div></div>`, it.done ? '<p class="fb-ok"><b>All open!</b></p>' : it.msg ? `<p class="fb-bad">${esc(it.msg)}</p>` : ''),
          wire: () => { $$('.mx-key').forEach(b => b.addEventListener('click', () => { it.sel = +b.dataset.k; it.msg = ''; X.beep('tick'); redraw(); }));
            $$('.mx-hole').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.h, k = it.sel, [w, d] = q.c[k];
              if (i === k) { it.got.push(k); it.msg = ''; mark(q.s, !((it.err[k] || 0) > 1), it.err[k] || 0, w, it.err[k] ? ['a wrong match'] : [], d); if (it.got.length === n) it.done = it.ok = true; }
              else { it.err[k] = (it.err[k] || 0) + 1; it.msg = `“${w}” doesn't fit there. Try another one.`; wrong(); }
              it.sel = null; redraw(); })); wire(q.c.map(x => x[0]).concat(D.map(i => q.c[i][1] + '.'))); } };
      }
      if (q.k === 'order') {
        const o = q.o, ord = X.shuffled(o.map((_, i) => i), 'o' + seed); it.seq = it.seq || []; const all = it.seq.length === o.length;
        return { html: h(esc(q.q), `<div class="opts">${(it.done ? o.map((_, i) => i) : ord).map(i => { const at = it.done ? i : it.seq.indexOf(i); return `<button class="opt ${it.done ? 'right' : at >= 0 ? 'picked' : ''}" data-i="${i}" ${it.done ? 'disabled' : ''}><span class="opt-l">${at >= 0 ? at + 1 : ''}</span><span>${esc(o[i])}</span></button>`; }).join('')}</div>${it.done ? '' : `<div class="actions"><button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="check" ${all ? '' : 'disabled'}>Check</button></div>`}${X.puBar(hint)}`,
          it.done ? okLine(it, q.y, 'Here is the right order.') : it.tries ? `<p class="fb-bad"><b>Not quite.</b> ${it.keep ? `The first ${it.keep === 1 ? 'one is' : it.keep + ' are'} right.` : 'The first one is different.'} Try again!</p>` : again(it, q)),
          wire: () => { $$('.mx-q .opt').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, at = it.seq.indexOf(i); if (at >= 0) it.seq.splice(at); else it.seq.push(i); X.beep('tick'); redraw(); })); on('#clear', () => { it.seq = []; redraw(); });
            on('#check', () => { const ok = it.seq.every((v, i) => v === i); if (!ok) { it.said = (it.said || []).concat(it.seq.map(i => o[i].slice(0, 40)).join(' > ')); let k = 0; while (it.seq[k] === k) k++; it.keep = k; if (!it.tries) it.seq = it.seq.slice(0, k); } settle(q, ok, it.said || [], o.map(x => x.slice(0, 40)).join(' > ')); }); wire([q.q].concat(ord.map(i => o[i]))); } };
      }
      throw new Error('Unknown step ' + q.k);
    }
    // the same paper, with every sentence ready to tap
    function tapPaper(p, q) {
      const it = st().item; let n = -1; const all = [];
      const html = p.map(t => `<p>${F.sentences(t).map(s => { n++; all.push(s); const ok = s.startsWith(q.t); return `<span role="button" tabindex="0" class="sent ${it.done ? 'off' : ''} ${it.done && ok ? 'right' : it.picks.includes(n) ? 'wrong' : ''}" data-n="${n}">${esc(s)}</span>`; }).join(' ')}</p>`).join('');
      return { html, wire: () => $$('.sent').forEach(b => { const go = () => { const i = +b.dataset.n; if (it.done || it.picks.includes(i)) return; const ok = all[i].startsWith(q.t); if (!ok) it.picks.push(i); settle(q, ok, it.picks.map(x => all[x]), all.find(s => s.startsWith(q.t))); }; b.addEventListener('click', go); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }) };
    }

    // ==================== DETECTIVE ====================
    function detective(L, m, x) {
      x.done = x.done || []; x.cross = x.cross || [];
      if (x.clue != null) return clue(L, m, x);
      if (x.fin) return ending(L, m.end, '🕵️', 'Case closed', m.suspects.find(s => s.id === m.who).n);
      if (x.solved) {
        const q = m.prove[x.pi || 0], c = step(q, L.num + 'pv' + (x.pi || 0), () => { x.pi = (x.pi || 0) + 1; if (x.pi >= m.prove.length) x.fin = true; fresh(); redraw(true); });
        stage().innerHTML = `<div class="mx-board"><div class="mx-two"><div class="mx-notes"><h2>Your evidence</h2>${m.clues.map(c => `<details><summary>${c.i} ${esc(c.n)}</summary>${paras(c.p)}</details>`).join('')}</div>${c.html}</div></div>`; c.wire(); return;
      }
      const all = x.done.length === m.clues.length;
      stage().innerHTML = `<div class="mx-board">
        <div class="mx-suspects">${m.suspects.map(s => `<button class="mx-sus ${x.cross.includes(s.id) ? 'out' : ''} ${x.accuse ? 'pick' : ''}" data-s="${s.id}" aria-pressed="${x.cross.includes(s.id)}"><span class="mx-face">${s.i}</span><b>${esc(s.n)}</b><span>${esc(s.r)}</span></button>`).join('')}</div>
        <p class="mx-say">${x.accuse ? `<b>${esc(m.ask)}</b> Tap one suspect.` : all ? 'You have seen everything. Read any clue again, then make your accusation.' : 'Open the clues in any order you like. Tap a suspect to cross it off your list.'}</p>
        ${x.msg ? `<p class="fb-bad mx-msg">${esc(x.msg)}</p>` : ''}
        <div class="mx-clues">${m.clues.map((c, i) => `<button class="mx-ev ${x.done.includes(i) ? 'seen' : ''}" data-c="${i}"><span class="mx-pin"></span><span class="mx-ei">${x.done.includes(i) ? c.i : '✉️'}</span><b>${x.done.includes(i) ? esc(c.n) : 'Clue ' + (i + 1)}</b><span>${x.done.includes(i) ? 'Read again' : 'Sealed'}</span></button>`).join('')}</div>
        ${all ? `<div class="actions mx-mid">${x.accuse ? '<button class="btn" id="wait">Wait, let me think</button>' : '<button class="btn primary big" id="accuse">I know the answer</button>'}</div>` : ''}</div>`;
      $$('.mx-sus').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.s;
        if (!x.accuse) { x.cross = x.cross.includes(id) ? x.cross.filter(v => v !== id) : x.cross.concat(id); X.beep('tick'); return redraw(); }
        const it = st().item, name = v => m.suspects.find(s => s.id === v).n;
        if (id === m.who) { mark('read', it.tries < 2, it.tries, m.ask, it.picks.map(name), name(m.who)); x.solved = true; x.msg = ''; X.beep('star'); fresh(); }
        else { it.tries++; it.picks.push(id); x.accuse = false; x.msg = `Not ${name(id)}. ${m.no[id]}`; if (!x.cross.includes(id)) x.cross.push(id); wrong(); }
        redraw(true);
      }));
      $$('.mx-ev').forEach(b => b.addEventListener('click', () => { x.clue = +b.dataset.c; x.qi = -1; x.msg = x.accuse ? x.msg : ''; if (!x.accuse && x.done.length < m.clues.length) fresh(); redraw(); }));
      on('#accuse', () => { x.accuse = true; x.msg = ''; redraw(); }); on('#wait', () => { x.accuse = false; redraw(); });
    }
    function clue(L, m, x) {
      const c = m.clues[x.clue], seen = x.done.includes(x.clue), q = seen || x.qi < 0 ? null : c.q[x.qi];
      const back = () => { x.clue = null; redraw(); };
      const tp = q && q.k === 'tap' ? tapPaper(c.p, q) : null;
      const s = q && step(q, L.num + 'c' + x.clue + x.qi, () => { x.qi++; fresh(); if (x.qi >= c.q.length) { x.done.push(x.clue); x.clue = null; } redraw(true); }, x.qi + 1 >= c.q.length ? 'Pin it to the board →' : '');
      stage().innerHTML = `<div class="mx-board"><div class="${q ? 'mx-two' : 'mx-one'}"><article class="mx-paper"><span class="mx-pin"></span><h1>${c.i} ${esc(c.n)}</h1>${tp ? tp.html : paras(c.p)}${q ? '' : `<div class="actions"><button class="btn primary" id="on">${seen ? 'Back to the board' : 'I\'ve read it →'}</button>${X.SAY.button('mxd', 'Read to me')}</div>`}</article>${s ? s.html : ''}</div></div>`;
      if (s) s.wire(); if (tp) tp.wire(); if (!q) X.SAY.wire('mxd', () => c.p);
      on('#on', () => { X.SAY.stop(); if (seen) back(); else { x.qi = 0; redraw(); } });
    }

    // ==================== CHOOSE YOUR PATH ====================
    const HILL = { snow: ['#5C6F88', '#C9D5DF', '#E4ECF2', '#F7FAFC'], night: ['#0E1430', '#2F3B63', '#46557F', '#8E9DBD'], sun: ['#6DB3D9', '#FBE3B0', '#D9A45B', '#C2853F'],  gray: ['#7F93A8', '#B9C4CC', '#51665F', '#34483F'], storm: ['#2B3148', '#565E7C', '#37413F', '#1F2928'], rain: ['#4B6273', '#8397A0', '#35564A', '#20392F'], dusk: ['#2A2450', '#B5647A', '#2B2B4A', '#171A33'] };
    function sky(n) {
      const pal = { sea: { gray: ['#8A99A5', '#C3CCD1', '#5F7F8C', '#3F6170'], dusk: ['#2A2450', '#C97B6B', '#2F4A66', '#1D3047'] }, desert: { night: ['#17120F', '#3A2A20', '#4B3728', '#2A1E16'], dusk: ['#5A2F4B', '#E79A5F', '#A7663B', '#7A4527'] } }, c = (pal[n.land] || {})[n.sky] || HILL[n.sky], rain = n.sky === 'storm' || n.sky === 'rain', id = 'g' + n.sky + (n.land || ''), land = n.land === 'sea' ? ['M0 128 Q60 112 120 128 T240 128 T360 128 T480 128 T600 128 T720 128 T840 128 T960 128 T1080 128 T1200 128 V230 H0Z', 'M0 176 Q75 154 150 176 T300 176 T450 176 T600 176 T750 176 T900 176 T1050 176 T1200 176 V230 H0Z'] : n.land === 'desert' ? ['M0 150 Q180 70 380 138 T760 130 T1200 104 V230 H0Z', 'M0 198 Q220 142 470 190 T900 176 T1200 196 V230 H0Z'] : ['M0 150 L140 84 L260 140 L420 46 L560 132 L700 78 L860 146 L1010 70 L1200 150 V230 H0Z', 'M0 196 Q160 150 330 186 T680 178 T1010 188 T1200 168 V230 H0Z'];
      return `<svg class="mx-sky" viewBox="0 0 1200 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="1200" height="230" fill="url(#${id})"/>
        ${n.sky === 'dusk' ? '<circle cx="960" cy="58" r="24" fill="#FFE9B8"/>' : ''}${n.sky === 'storm' ? '<path d="M880 0 L850 62 L874 62 L838 128 L920 48 L892 48 L922 0Z" fill="#FFE27A"/>' : ''}
        ${n.sky === 'sun' ? '<circle cx="980" cy="56" r="30" fill="#FFF3C4"/>' : ''}<path d="${land[0]}" fill="${c[2]}"/><path d="${land[1]}" fill="${c[3]}"/>${n.sky === 'snow' ? Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 197) % 1200}" cy="${(i * 71) % 226}" r="${2 + i % 3}" fill="#fff" fill-opacity=".8"/>`).join('') : ''}
        ${rain ? Array.from({ length: 46 }, (_, i) => { const a = (i * 137) % 1200, b = (i * 61) % 190; return `<path d="M${a} ${b} l-7 24" stroke="#DCE8F2" stroke-opacity=".42" stroke-width="2"/>`; }).join('') : ''}</svg>`;
    }
    const ways = (m, at) => { const n = m.nodes[at || m.start]; return n.end ? 1 : (n.to ? n.to.map(t => t[1]) : [n.next]).reduce((t, k) => t + ways(m, k), 0); };
    function path(L, m, x) {
      if (!x.at) { x.at = m.start; x.trail = [m.start]; x.qi = 0; x.ph = 'read'; }
      const n = m.nodes[x.at], q = n.q || [], go = to => { x.at = to; x.trail.push(to); x.qi = 0; x.ph = 'read'; x.top = 0; fresh(); redraw(true); };
      const crumbs = `<div class="mx-trail"><b>Your trail</b>${x.trail.map((t, i) => `<span class="${i === x.trail.length - 1 ? 'here' : ''}">${esc(m.nodes[t].n)}</span>`).join('<i>›</i>')}</div>`;
      const scene = body => { stage().innerHTML = `<div class="mx-scene">${sky(n)}<div class="mx-body">${body}</div>${crumbs}</div>`; };
      if (n.end && !x.look) {
        x.end = x.at;
        if (x.ph === 'read') {
          scene(`<article class="mx-story"><span class="mx-badge">🏅 You finished as ${esc(n.badge)}</span><h1>${esc(n.n)}</h1>${paras(n.p)}<div class="actions"><button class="btn primary big" id="on">${esc(m.rep)} →</button>${X.SAY.button('mxs', 'Read to me')}</div></article>`);
          X.SAY.wire('mxs', () => n.p); on('#on', () => { X.SAY.stop(); x.ph = 'report'; x.ri = -1; fresh(); redraw(); }); return;
        }
        // first report item: put his own trip in order
        const tripQ = { k: 'order', s: 'read', tag: 'Your own trip', q: `${m.who} asks, “How did you get here?” Put YOUR trip in order.`, o: x.trail.slice(0, 5).map(t => m.nodes[t].n), h: `You began here: ${m.nodes[m.start].n.toLowerCase()}.`, y: 'That is exactly the way you came.' };
        const R = [tripQ, ...m.report], i = x.ri + 1;
        if (i < R.length) { const s = step(R[i], L.num + 'rp' + i, () => { x.ri++; fresh(); redraw(true); }); scene(`<div class="mx-solo">${s.html}</div>`); if (i === 0) { const c = $('.mx-trail'); if (c) c.remove(); } s.wire(); return; }
        scene(`<article class="mx-story"><h1>Report signed.</h1><p>There are ${ways(m)} ways through this adventure. Would you like to see what would have happened?</p><div class="actions"><button class="btn primary big" id="fin">Finish the mission</button><button class="btn big" id="look">Try another path</button></div><p class="mx-small">Trying another path is just for fun. It won't change your score.</p></article>`);
        on('#fin', () => done(L)); on('#look', () => { x.look = { trail: x.trail.slice(), at: x.at }; x.at = m.start; x.trail = [m.start]; x.ph = 'read'; redraw(); }); return;
      }
      if (n.end) { scene(`<article class="mx-story"><span class="mx-badge">🏅 ${esc(n.badge)}</span><h1>${esc(n.n)}</h1>${paras(n.p)}<div class="actions"><button class="btn primary big" id="fin">Finish the mission</button><button class="btn big" id="look">Try another path</button></div></article>`); on('#fin', () => done(L)); on('#look', () => { x.at = m.start; x.trail = [m.start]; redraw(); }); return; }
      const choices = () => n.ask ? `<h2 class="mx-ask">${esc(n.ask)}</h2><div class="mx-signs">${n.to.map(([t, id, d]) => `<button class="mx-sign" data-to="${id}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</div>` : `<div class="actions"><button class="btn primary big" id="next">${esc(n.go)} →</button></div>`;
      const wireGo = () => { $$('.mx-sign').forEach(b => b.addEventListener('click', () => { X.SAY.stop(); X.beep('good'); go(b.dataset.to); })); on('#next', () => { X.SAY.stop(); go(n.next); }); };
      if (x.look) { scene(`<article class="mx-story"><h1>${esc(n.n)}</h1>${paras(n.p)}${choices()}</article>`); return wireGo(); }
      if (x.ph === 'read') { scene(`<article class="mx-story"><h1>${esc(n.n)}</h1>${paras(n.p)}<div class="actions"><button class="btn primary big" id="on">Look closer →</button>${X.SAY.button('mxs', 'Read to me')}</div></article>`); X.SAY.wire('mxs', () => n.p); on('#on', () => { X.SAY.stop(); x.ph = 'ask'; redraw(); }); return; }
      if (x.qi < q.length) { const s = step(q[x.qi], L.num + x.at + x.qi, () => { x.qi++; fresh(); redraw(true); }); scene(`<div class="mx-two"><article class="mx-story">${paras(n.p)}</article>${s.html}</div>`); return s.wire(); }
      scene(`<article class="mx-story mx-choose">${n.ask ? '' : `<h1>${esc(n.n)}</h1><p>${esc(n.p[n.p.length - 1])}</p>`}${choices()}</article>`); wireGo();
    }

    // ==================== ESCAPE ROOM ====================
    function roomArt(room) {
      const wrap = b => `<svg class="mx-room" viewBox="0 0 1000 480" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
      if (room === 'ship') return wrap(`<rect width="1000" height="480" fill="#5A3A24"/><g stroke="#472C1A" stroke-width="4">${[1, 2, 3, 4, 5, 6].map(i => `<path d="M0 ${i * 56}H1000"/>`).join('')}</g><rect y="380" width="1000" height="100" fill="#3A2415"/>${[250, 480].map(x => `<circle cx="${x}" cy="120" r="66" fill="#B98A3A"/><circle cx="${x}" cy="120" r="50" fill="#9CC7D8"/><path d="M${x - 49} 130Q${x - 24} 116 ${x} 130T${x + 49} 130A50 50 0 0 1 ${x - 49} 130Z" fill="#2F6C86"/>`).join('')}<rect x="40" y="334" width="380" height="16" fill="#8A5E3C"/><rect x="66" y="350" width="16" height="70" fill="#6E4A2F"/><rect x="378" y="350" width="16" height="70" fill="#6E4A2F"/>`);
      if (room === 'tower') return wrap(`<rect width="1000" height="480" fill="#4A4038"/><rect y="370" width="1000" height="110" fill="#2E2721"/><circle cx="470" cy="180" r="150" fill="#E8DCC0"/><circle cx="470" cy="180" r="150" fill="none" stroke="#8C6B3A" stroke-width="14"/><g stroke="#3A2F24" stroke-width="7">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${470 + 118 * Math.cos(a)} ${180 + 118 * Math.sin(a)}L${470 + 134 * Math.cos(a)} ${180 + 134 * Math.sin(a)}"/>`; }).join('')}</g><path d="M470 180L372 124M470 180L552 134" stroke="#3A2F24" stroke-width="10" stroke-linecap="round"/><g fill="none" stroke="#A67C45" stroke-width="16" opacity=".5"><circle cx="150" cy="160" r="86"/><circle cx="800" cy="330" r="60"/></g>`);
      if (room === 'moon') return wrap(`<rect width="1000" height="480" fill="#C4CCD6"/><rect x="220" y="26" width="560" height="230" rx="40" fill="#0B1026"/><g fill="#fff">${Array.from({ length: 34 }, (_, i) => `<circle cx="${245 + (i * 83) % 510}" cy="${42 + (i * 47) % 160}" r="${1 + i % 3}"/>`).join('')}</g><circle cx="690" cy="92" r="34" fill="#3E8EDB"/><path d="M668 80Q690 62 706 82T716 108Q690 118 668 80Z" fill="#5DB36B"/><path d="M220 216Q340 180 480 212T780 200V216Q780 256 740 256H260Q220 256 220 216Z" fill="#9AA0A8"/><rect y="360" width="1000" height="120" fill="#8D97A5"/><g stroke="#AAB4C0" stroke-width="5">${[1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 125} 360V480"/>`).join('')}</g>`);
      return room === 'shop' ? `<svg class="mx-room" viewBox="0 0 1000 480" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="480" fill="#3A2B3F"/><rect y="350" width="1000" height="130" fill="#241A2B"/><g stroke="#4B3951" stroke-width="3">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${i * 100} 0V350"/>`).join('')}</g><rect x="20" y="326" width="430" height="16" fill="#8A5E3C"/><rect x="50" y="342" width="16" height="92" fill="#6E4A2F"/><rect x="404" y="342" width="16" height="92" fill="#6E4A2F"/><rect x="650" y="206" width="160" height="12" fill="#8A5E3C"/><g fill="none" stroke="#C08B4F" stroke-width="10" opacity=".45"><circle cx="230" cy="100" r="52"/><circle cx="316" cy="152" r="32"/></g><path d="M560 0 V70" stroke="#C9B28A" stroke-width="4"/><path d="M526 70H594L578 104H542Z" fill="#FFB547"/><path d="M526 104 L400 350 H720 L594 104Z" fill="#FFB547" opacity=".1"/></svg>`
        : `<svg class="mx-room" viewBox="0 0 1000 480" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="480" fill="#1F3440"/><path d="M0 60 Q500 -70 1000 60" fill="none" stroke="#35545F" stroke-width="16"/><g stroke="#35545F" stroke-width="8">${[1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 125} 20V330"/>`).join('')}</g><rect y="330" width="1000" height="150" fill="#14222B"/><g fill="#5A4632">${Array.from({ length: 17 }, (_, i) => `<rect x="${i * 62}" y="432" width="30" height="34"/>`).join('')}</g><g stroke="#A9B7BD" stroke-width="7"><path d="M0 440H1000M0 460H1000"/></g></svg>`;
    }
    function escape(L, m, x) {
      x.open = x.open || 0;
      const got = `<div class="mx-got" aria-label="Letters you have found">${m.locks.map((l, i) => `<span class="${i < x.open ? 'on' : ''}">${i < x.open ? l.letter.toUpperCase() : '?'}</span>`).join('')}</div>`;
      if (x.out) return ending(L, m.end, '🔓', 'You\'re out!', 'Five locks, five letters, one word: ' + m.word.toUpperCase());
      if (x.lock != null) {
        const l = m.locks[x.lock], q = l.q[x.qi];
        const s = step(q, L.num + 'l' + x.lock + x.qi, () => { x.qi++; fresh(); if (x.qi >= l.q.length) { x.open = Math.max(x.open, x.lock + 1); x.lock = null; x.just = l.letter; X.beep('star'); } redraw(true); }, x.qi + 1 >= l.q.length ? 'Open the lock 🔓' : '');
        stage().innerHTML = `<div class="mx-lockv"><div class="mx-ltop"><button class="btn small ghost" id="back">← The room</button><b>${l.i} ${esc(l.n)}</b><span class="mx-pips">${l.q.map((_, i) => `<i class="${i < x.qi ? 'on' : i === x.qi ? 'now' : ''}"></i>`).join('')}</span>${got}</div><div class="${l.p.join(' ').length > 170 ? 'mx-two' : 'mx-stack'}"><article class="mx-note">${paras(l.p)}</article>${s.html}</div></div>`;
        s.wire(); on('#back', () => { x.back = x.lock; x.lock = null; redraw(); }); return;
      }
      const n = x.open;
      if (x.door) {
        const it = st().item, w = m.word, T = m.locks.map(l => l.letter); it.placed = it.placed || [];
        const full = it.placed.length === w.length, word = it.placed.map(i => T[i]).join('');
        stage().innerHTML = `<div class="mx-lockv"><section class="qcard mx-q mx-door"><div class="qmeta"><span class="skill">The last door</span>${X.SAY.button('mxq', 'Read it to me', 'qm-say')}</div><h2 class="q">${esc(m.riddle)}</h2><div class="mx-slots">${[...w].map((c, i) => `<button class="${it.done ? 'ok' : ''}" data-p="${i}" ${it.done || it.placed[i] == null ? 'disabled' : ''}>${it.done ? c.toUpperCase() : it.placed[i] != null ? T[it.placed[i]].toUpperCase() : ''}</button>`).join('')}</div>
          ${it.done ? '' : `<div class="mx-tiles">${T.map((c, i) => `<button data-t="${i}" ${it.placed.includes(i) ? 'disabled' : ''}>${c.toUpperCase()}</button>`).join('')}</div>`}<div class="fb">${it.done ? `<p class="fb-ok"><b>${it.ok ? 'The door is moving!' : `The word was “${w}.”`}</b></p>` : it.tries ? `<p class="fb-bad"><b>The door buzzes.</b> The first letter is “${w[0].toUpperCase()}.” Try again!</p>` : ''}</div><div class="actions">${it.done ? '<button class="btn primary big" id="next">Walk out →</button>' : `<button class="btn ghost" id="clear">Clear</button><button class="btn primary" id="check" ${full ? '' : 'disabled'}>Open the door</button>`}</div></section></div>`;
        X.SAY.wire('mxq', () => [m.riddle]);
        $$('.mx-tiles button').forEach(b => b.addEventListener('click', () => { if (it.placed.length < w.length) it.placed.push(+b.dataset.t); X.beep('tick'); redraw(); }));
        $$('.mx-slots button').forEach(b => b.addEventListener('click', () => { it.placed.splice(+b.dataset.p, 1); redraw(); }));
        on('#clear', () => { it.placed = []; redraw(); });
        on('#check', () => { const ok = word === w; it.said = (it.said || []).concat(ok ? [] : [word]); if (!ok && !it.tries) it.placed = []; settle({ s: 'word', q: m.riddle }, ok, it.said, w); });
        on('#next', () => { x.out = true; fresh(); redraw(true); }); return;
      }
      stage().innerHTML = `<div class="mx-lockv"><div class="mx-ltop"><b>${n >= m.locks.length ? 'All five locks are open. Go to the door!' : x.just ? `The lock opened! You found the letter ${x.just.toUpperCase()}. What's next?` : 'Something in this room is glowing. Tap it.'}</b>${got}</div>
        <div class="mx-roomw">${roomArt(m.room)}${m.locks.map((l, i) => `<button class="mx-obj ${i < n ? 'open' : i === n ? 'glow' : 'shut'}" style="left:${l.at[0]}%;top:${l.at[1]}%" data-l="${i}" ${i === n ? '' : 'disabled'}><span>${l.i}</span><b>${esc(l.n)} ${i < n ? '🔓' : '🔒'}</b></button>`).join('')}</div>
        ${n >= m.locks.length ? '<div class="actions mx-mid"><button class="btn primary big" id="door">🚪 Go to the door</button></div>' : ''}</div>`;
      $$('.mx-obj.glow').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.l; if (x.back !== i) { x.qi = 0; fresh(); } x.back = null; x.lock = i; X.beep('tick'); redraw(); }));
      on('#door', () => { x.door = true; fresh(); redraw(); });
    }

    // ==================== EDITOR ====================
    const PIC = '<svg viewBox="0 0 300 170" role="img" aria-label="One person stands on a bridge made of triangles while a small crowd watches"><rect width="300" height="170" fill="#E4E1D8"/><rect y="138" width="300" height="32" fill="#B9B4A6"/><rect x="14" y="98" width="44" height="42" fill="#8D8878"/><rect x="242" y="98" width="44" height="42" fill="#8D8878"/><g fill="none" stroke="#3B3830" stroke-width="4" stroke-linejoin="round"><path d="M30 98H270M50 98L77 68L104 98L131 68L158 98L185 68L212 98L239 68L250 98M77 68H239"/></g><g fill="#3B3830"><circle cx="158" cy="22" r="8"/><path d="M150 32H166L168 50H162V67H154V50H148Z"/><path d="M150 34L136 22M166 34L180 22" stroke="#3B3830" stroke-width="4"/></g><g fill="#5C584C"><circle cx="90" cy="136" r="7"/><path d="M80 170V152Q90 142 100 152V170Z"/><circle cx="118" cy="140" r="7"/><path d="M108 170V156Q118 146 128 156V170Z"/><circle cx="196" cy="138" r="7"/><path d="M186 170V154Q196 144 206 154V170Z"/></g></svg>';
    const parseEd = t => { const out = []; let r = 0; t.replace(/\[([^\]|]+)\|([^\]]+)\]([.,”]*)|(\S+)/g, (_, a, b, p, w) => { if (a) out.push({ t: a, good: b, p, e: r++ }); else out.push({ t: w }); }); return out; };
    const PICS = { bridge: PIC,
      balloon: '<svg viewBox="0 0 300 170" role="img" aria-label="A round balloon carries a small box above the clouds"><rect width="300" height="170" fill="#4A4D52"/><rect y="70" width="300" height="100" fill="#8A8D90"/><circle cx="150" cy="56" r="44" fill="#F1EEE4"/><path d="M128 28Q112 44 118 66" fill="none" stroke="#fff" stroke-width="5"/><path d="M143 99H157L150 90ZM150 99V120" fill="#D9D5C6" stroke="#1C1B18" stroke-width="2"/><rect x="134" y="120" width="32" height="20" rx="3" fill="#2B2A26"/><circle cx="150" cy="130" r="5" fill="#E4E1D8"/><g fill="#EDEAE0"><circle cx="30" cy="164" r="26"/><circle cx="72" cy="170" r="30"/><circle cx="122" cy="176" r="26"/><circle cx="182" cy="176" r="28"/><circle cx="232" cy="168" r="30"/><circle cx="280" cy="164" r="26"/></g></svg>',
      canoe: '<svg viewBox="0 0 300 170" role="img" aria-label="Two people paddle a canoe in the rain"><rect width="300" height="170" fill="#C9C7BF"/><rect y="108" width="300" height="62" fill="#8F9294"/><path d="M50 98Q150 138 250 98Q240 134 200 136H100Q60 134 50 98Z" fill="#3B3830"/><g fill="#3B3830"><circle cx="112" cy="58" r="10"/><path d="M99 112V84Q112 66 125 84V114Z"/><circle cx="184" cy="58" r="10"/><path d="M171 114V84Q184 66 197 84V112Z"/></g><g stroke="#3B3830" stroke-width="4" stroke-linecap="round"><path d="M122 80L86 142M194 80L230 142"/></g><g stroke="#fff" stroke-width="2">'+Array.from({ length: 30 }, (_, i) => '<path d="M' + (i * 67) % 300 + ' ' + (i * 41) % 150 + 'l-5 14"/>').join('')+'</g></svg>',
      loaf: '<svg viewBox="0 0 300 170" role="img" aria-label="Many people lift one very long loaf of bread together"><rect width="300" height="170" fill="#E4E1D8"/><rect y="146" width="300" height="24" fill="#B9B4A6"/><g fill="#5C584C">'+[34, 80, 126, 172, 218, 264].map(x => '<circle cx="' + x + '" cy="82" r="10"/><path d="M' + (x - 12) + ' 156V108Q' + x + ' 90 ' + (x + 12) + ' 108V156Z"/><path d="M' + (x - 11) + ' 108L' + (x - 16) + ' 62M' + (x + 11) + ' 108L' + (x + 16) + ' 62" stroke="#5C584C" stroke-width="5"/>').join('')+'</g><rect x="4" y="32" width="292" height="32" rx="16" fill="#8A7A5C"/><g stroke="#D9CDAF" stroke-width="4" stroke-linecap="round">'+[40, 76, 112, 148, 184, 220, 256].map(x => '<path d="M' + (x - 7) + ' 41L' + (x + 7) + ' 54"/>').join('')+'</g></svg>' };
    function page(m, x, opt) {
      opt = opt || {}; const at = r => m.jobs.findIndex(j => j.r === r), J = r => m.jobs[at(r)], d = r => (x.job || 0) > at(r) || opt.all, ghost = t => `<div class="np-ghost">${t}</div>`;
      const story = d('order') ? m.lead.map((p, i) => i === m.at && !d('cut') ? p + ' ' + m.extra : p) : null, P = parseEd(J('proof').ed);
      return `<article class="np np-${m.pic}"><header><span>${esc(m.day)}</span><h1>${esc(m.paper)}</h1><span>${esc(m.price)}</span></header>
        <h2 class="np-head">${d('head') ? esc(J('head').o[0]) : ghost('Headline goes here')}</h2><div class="np-cols"><div class="np-lead">${opt.lead || (story ? story.map(p => `<p>${esc(p)}</p>`).join('') : ghost('The lead story is in pieces'))}</div>
        <div class="np-side"><figure>${PICS[m.pic]}<figcaption>${d('cap') ? esc(J('cap').o[0]) : ghost('Caption')}</figcaption></figure>
        <section class="np-dog"><h3>${esc(J('proof').head)}</h3><p>${opt.dog || P.map(w => w.good ? (d('proof') ? esc(w.good) : esc(w.t)) + w.p : esc(w.t)).join(' ')}</p></section>${m.letters && d('bins') ? `<p class="np-let">${esc(m.letters)}</p>` : ''}</div></div>${opt.by ? `<footer>Editor for the day: ${esc(X.S().name || 'You')}</footer>` : ''}</article>`;
    }
    function editor(L, m, x) {
      x.job = x.job || 0; const it = st().item, i = x.job, j = m.jobs[i], next = () => { x.job++; fresh(); if (x.job === m.jobs.length) X.beep('star'); redraw(true); };
      if (x.printed) { stage().innerHTML = `<div class="mx-desk"><div class="mx-two np-two">${page(m, x, { all: true, by: true })}<section class="qcard"><span class="skill">Hot off the press</span>${paras(m.end)}<div class="actions"><button class="btn primary big" id="fin">Finish the mission</button></div></section></div></div>`; on('#fin', () => done(L)); return; }
      const list = `<ol class="mx-jobs">${m.jobs.map((k, n) => `<li class="${n < i ? 'done' : n === i ? 'now' : ''}">${n < i ? '✔ ' : ''}${esc(k.n)}</li>`).join('')}</ol>`;
      if (!j) { stage().innerHTML = `<div class="mx-desk"><div class="mx-two np-two">${page(m, x, { all: true })}<section class="qcard"><h2 class="q">The page is ready.</h2>${list}<div class="actions"><button class="btn primary big" id="print">🖨️ Print!</button></div></section></div></div>`; on('#print', () => { x.printed = true; X.beep('star'); redraw(true); }); return; }
      let html, wire, opt = {};
      const card = (body, fb, d) => `<section class="qcard mx-q"><div class="qmeta"><span class="skill">${esc(j.tag)}</span>${X.streakHTML()}${X.SAY.button('mxq', 'Read it to me', 'qm-say')}</div><h2 class="q">${esc(j.q)}</h2>${body}<div class="fb" aria-live="polite">${fb}</div>${d ? '<div class="actions"><button class="btn primary" id="next">Put it on the page →</button></div>' : ''}</section>`;
      const both = () => { X.SAY.wire('mxq', () => [j.q]); on('#next', next); X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; } }); };
      const hint = !it.done && !it.tries && j.h && !it.hintShown ? X.puBar(['hint']) : '';
      if (j.k === 'mc' || j.k === 'order') { const s = step(j.k === 'order' ? Object.assign({ o: m.lead }, j) : j, L.num + 'j' + i, next, 'Put it on the page →'); html = s.html; wire = s.wire; }
      else if (j.k === 'cut') {
        const texts = m.lead.map((p, n) => n === m.at ? p + ' ' + m.extra : p), tp = tapPaper(texts, Object.assign({ t: m.extra }, j));
        opt.lead = tp.html; html = card(`<p class="clue">👆 Tap a sentence in the lead story.</p>${hint}`, it.done ? okLine(it, j.y, 'The line is marked in green.') : again(it, j), it.done); wire = () => { tp.wire(); both(); };
      } else if (j.k === 'proof') {
        const P = parseEd(j.ed), n = P.filter(w => w.good).length; it.got = it.got || []; it.bad = it.bad || []; const left = 4 - it.bad.length;
        opt.dog = P.map((w, k) => `<button class="ftok ${w.good && it.got.includes(k) ? 'right' : w.good && it.done ? 'wrong' : it.bad.includes(k) ? 'wrong' : ''}" data-w="${k}" ${it.done || it.got.includes(k) || it.bad.includes(k) ? 'disabled' : ''}>${w.good && (it.done || it.got.includes(k)) ? `<s>${esc(w.t)}</s> ${esc(w.good)}` : esc(w.t)}${w.p || ''}</button>`).join(' ');
        html = card(`<p class="mx-count">${it.got.length} of ${n} found</p><p class="clue">${it.done ? '' : `Wrong taps left: ${left}`}</p>`, it.done ? (it.ok ? '<p class="fb-ok"><b>Clean copy!</b> You found all five.</p>' : '<p class="fb-bad"><b>Out of taps.</b> The ones you missed are marked in red.</p>') : it.msg ? `<p class="fb-bad">${esc(it.msg)}</p>` : '', it.done);
        wire = () => { $$('.np-dog .ftok').forEach(b => b.addEventListener('click', () => { const k = +b.dataset.w, w = P[k]; it.msg = '';
          if (w.good) { it.got.push(k); mark('gram', true, 0, w.t, [], w.good); if (it.got.length === n) it.done = it.ok = true; }
          else { it.bad.push(k); it.msg = `“${w.t.replace(/[.,]/g, '')}” is fine. Keep looking.`; wrong(); if (it.bad.length >= 4) { it.done = true; P.forEach((v, q) => { if (v.good && !it.got.includes(q)) mark('gram', false, 2, v.t, ['not found'], v.good); }); } }
          redraw(); })); both(); };
      } else if (j.k === 'bins') {
        it.at = it.at || 0; const ord = X.shuffled(j.c.map((_, k) => k), 'b' + L.num), cur = j.c[ord[it.at]], end = it.at >= j.c.length; it.done = end;
        html = card(end ? '' : `<p class="mx-count">Card ${it.at + 1} of ${j.c.length}</p><p class="mx-slip">${esc(cur[0])}</p><div class="opts tf">${j.bins.map((b, k) => `<button class="opt" data-b="${k}">${esc(b)}</button>`).join('')}</div>`, it.msg ? `<p class="${it.last ? 'fb-ok' : 'fb-bad'}">${esc(it.msg)}</p>` : '', end);
        wire = () => { $$('.mx-q .opt').forEach(b => b.addEventListener('click', () => { const k = +b.dataset.b, ok = k === cur[1]; it.last = ok; it.msg = ok ? 'Right!' : `That one is “${j.bins[cur[1]].replace(/^\S+ /, '')}.” ${j.y || j.h}`; mark('read', ok, ok ? 0 : 2, cur[0], [j.bins[k]], j.bins[cur[1]]); it.at++; redraw(); })); both(); };
      }
      stage().innerHTML = `<div class="mx-desk"><div class="mx-two np-two">${page(m, x, opt)}<div class="mx-right">${html}${list}</div></div></div>`; wire();
      if (j.k === 'proof') { const d = $('.np-dog'); if (d) d.scrollIntoView({ block: 'nearest' }); }
    }

    function ending(L, p, icon, head, sub) {
      stage().innerHTML = `<div class="mx-cover mx-${L.mx.kind}"><div class="mx-cc"><span class="mx-ci">${icon}</span><h1>${esc(head)}</h1><p class="mx-sub">${esc(sub)}</p>${paras(p)}<div class="actions"><button class="btn primary big" id="fin">Finish the mission</button>${X.SAY.button('mxe', 'Read to me')}</div></div></div>`;
      X.SAY.wire('mxe', () => p); on('#fin', () => { X.SAY.stop(); done(L); });
    }
    return E;
  };
})();
