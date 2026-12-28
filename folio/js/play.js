// Folio play (Dec 24, 2026): seven newer round types, and the pages for cards, pets, and the Moon Base.
(function () {
  'use strict';
  const F = window.Folio, G = window.FolioGame, esc = F.esc;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], stage = () => document.getElementById('stage');
  const bind = (s, fn) => { const e = $(s); if (e) e.addEventListener('click', fn); };
  F.KINDS = { mystery: '🕵️ Mini-mystery', diary: '📓 Diary', interview: '🎙️ Interview', debate: '⚖️ Two sides', story: '📖 Short story', play: '🎭 Play script', tale: '🪓 Tall tale', letters: '✉️ Letters', how: '⚙️ How it works', article: '📰 True story' };
  const ROUND = {
    proof: { sec: 'read', name: 'Proof Hunter', icon: '🕵️', how: 'Someone makes a claim. Tap the sentence in the story that proves it!' },
    sort: { sec: 'read', name: 'Sort It Out', icon: '🗂️', how: 'Put each card where it belongs. You get one try for each card.' },
    safe: { sec: 'word', name: 'Crack the Safe', icon: '🔐', how: 'Read the sentence, work out the missing word, and spell it. The alarm goes off after 6 wrong letters!' },
    memory: { sec: 'word', name: 'Memory Flip', icon: '🃏', how: 'Flip two cards. Match each word with its meaning. Remember where the cards are!' },
    bank: { sec: 'word', name: 'Word Bank', icon: '🏦', how: 'Fill every blank from the word bank. Watch out: two words are extras!' },
    edit: { sec: 'gram', name: 'Proofreader', icon: '🖍️', how: 'Someone wrote this too fast. Tap the 5 mistakes to fix them!' },
    dig: { sec: 'bonus', name: 'Treasure Dig', icon: '🏝️', how: 'Every right answer is one dig. Find coins, a hidden power-up, and maybe a gem! There is no clock.' }
  };
  const R = t => Object.assign({ type: t }, ROUND[t]);

  // The rounds for a mission. They change from day to day, so no two days in a row feel the same.
  F.roundsNew = (L, base) => {
    const n = L.num, pick = (list, i) => list[((i % list.length) + list.length) % list.length];
    const out = [base.read, base.trail];
    if (L.proof) out.push(R('proof')); else if (L.sort) out.push(R('sort'));
    else if (L.timeline.length && (n > 62 && n < 97 || !(n % 2) || !L.tf.length)) out.push(base.timeline); else if (L.tf.length) out.push(base.tf);
    const sp = pick(['letters', 'spot', 'safe'], n); out.push(base[sp] || R(sp));
    const vo = pick(['memory', 'match', 'bank', 'context'], n + Math.floor((n - 1) / 4)); out.push(base[vo] || R(vo));
    out.push(base.grammar); if (L.edit) out.push(R('edit'));
    out.push(L.day === 4 ? base.boss : n % 2 ? R('dig') : base.lightning);
    return out;
  };

  window.FolioPlay = function (X) {
    const E = { rounds: {} }, S = () => X.S(), st = () => X.S().st;
    const redraw = () => { X.save(); X.renderLesson(); };
    const meta = (a, tag, say) => `<div class="qmeta"><span>${a}</span><span class="skill">${tag}</span>${X.streakHTML()}${say || ''}</div>`;
    const nextBtn = (last, w) => `<div class="actions"><button class="btn primary" id="next">${last ? 'Finish round' : (w || 'Next') + ' →'}</button></div>`;
    const words = L => L.vocab.map(v => ({ w: v.w, d: v.d })).concat(L.spelling.words.map(x => ({ w: x.w, d: x.d }))).filter((x, i, a) => a.findIndex(y => y.w.toLowerCase() === x.w.toLowerCase() || y.d === x.d) === i);

    // ---------- Proof Hunter ----------
    E.rounds.proof = (L, rd) => {
      const s = st(), it = s.item, [claim, snip, why] = L.proof[s.idx], n = L.proof.length, key = 'pf' + L.num + '-' + s.idx;
      let k = 0, para = 0; const all = [];
      const html = L.passage.map((p, pi) => '<p>' + F.sentences(p).map(t => { const i = k++, ok = t.includes(snip); all.push(t); if (ok) para = pi + 1;
        return `<span role="button" tabindex="0" class="sent ${it.done && ok ? 'right' : it.picks.includes(i) ? 'wrong' : ''} ${it.done ? 'off' : ''}" data-i="${i}">${esc(t)}</span>`; }).join(' ') + '</p>').join('');
      const fb = it.done ? (it.ok ? `<p class="fb-ok"><b>${it.tries ? 'You found it!' : 'That proves it!'}</b> ${esc(why)}</p>` : `<p class="fb-bad"><b>The proof is marked in green.</b> ${esc(why)}</p>`)
        : it.tries || it.hintShown ? `<p class="${it.tries ? 'fb-bad' : 'fb-hint'}">${it.tries ? '<b>That one doesn\'t prove it.</b> ' : '💡 '}Look in paragraph ${para}.</p>` : '<p class="muted">Tap a sentence in the story.</p>';
      stage().innerHTML = `<div class="split"><article class="paper" id="paper"><h1 class="p-title">${esc(L.title)}</h1>${html}</article><section class="qcard">
        ${meta(`${s.idx + 1} of ${n}`, 'Find the proof', X.SAY.button(key, 'Read it to me', 'qm-say'))}${X.pips(n, s.idx)}${!it.done && !it.tries && !it.hintShown ? X.puBar(['hint']) : ''}
        <p class="clue">Which sentence proves this?</p><h2 class="q">${esc(claim)}</h2><div class="fb">${fb}</div>${it.done ? nextBtn(s.idx + 1 >= n) : ''}</section></div>`;
      const paper = $('#paper'); paper.scrollTop = s.paperTop || 0; paper.addEventListener('scroll', () => { s.paperTop = paper.scrollTop; }, { passive: true });
      if (it.done && !it.ok) { const g = $('.sent.right'); if (g) g.scrollIntoView({ block: 'center' }); }
      X.SAY.wire(key, () => ['Which sentence proves this?', claim]);
      X.wirePU({ hint: () => { it.hintShown = true; it.pu = 'hint'; } });
      $$('.sent').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i; if (it.done || it.picks.includes(i)) return;
        if (all[i].includes(snip)) { it.done = it.ok = true; X.score(true, it.tries); }
        else { it.picks.push(i); it.tries++; if (it.tries >= 3) { it.done = true; X.score(false, 2); } else { X.breakStreak(); X.beep('bad'); } }
        if (it.done && it.tries) X.miss(rd, 'Prove it: ' + claim, it.picks.map(x => all[x]), all.find(t => t.includes(snip)));
        redraw();
      }));
      $$('.sent').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }));
      bind('#next', () => X.nextItem(n));
    };

    // ---------- Sort It Out ----------
    E.rounds.sort = (L, rd) => {
      const s = st(), it = s.item, bins = L.sort.b, ord = X.shuffled(L.sort.i.map((_, i) => i), 'so' + L.num), n = ord.length, cur = ord[s.idx], [text, ans] = L.sort.i[cur], key = 'so' + L.num + '-' + s.idx;
      const placed = ord.slice(0, s.idx + (it.done ? 1 : 0));
      stage().innerHTML = `<div class="solo wide"><section class="qcard">${meta(`${s.idx + 1} of ${n}`, 'Where does it go?', X.SAY.button(key, 'Read it to me', 'qm-say'))}${X.pips(n, s.idx)}
        <h2 class="q so-card ${it.done ? (it.ok ? 'ok' : 'no') : ''}">${esc(text)}</h2>
        <div class="so-bins" style="--n:${bins.length}">${bins.map((b, i) => `<button class="so-bin ${it.done && i === ans ? 'ans' : ''}" data-b="${i}" ${it.done ? 'disabled' : ''}><b>${esc(b)}</b>${placed.filter(c => L.sort.i[c][1] === i).map(c => `<span>${esc(L.sort.i[c][0])}</span>`).join('')}</button>`).join('')}</div>
        <div class="fb">${it.done ? (it.ok ? '<p class="fb-ok"><b>Right!</b></p>' : `<p class="fb-bad"><b>That one goes under “${esc(bins[ans])}.”</b></p>`) : ''}</div>${it.done ? nextBtn(s.idx + 1 >= n, 'Next card') : ''}</section></div>`;
      X.SAY.wire(key, () => [text, ...bins.map(b => b + '?')]);
      $$('.so-bin').forEach(b => b.addEventListener('click', () => { if (it.done) return; const i = +b.dataset.b; it.done = true; it.ok = i === ans; X.score(it.ok, it.ok ? 0 : 2); if (!it.ok) X.miss(rd, text, [bins[i]], bins[ans]); redraw(); }));
      bind('#next', () => X.nextItem(n)); const nx = $('#next'); if (nx) nx.focus();
    };

    // ---------- Crack the Safe ----------
    E.rounds.safe = (L, rd) => {
      const s = st(), it = s.item, W = X.shuffled(L.spelling.words, 'safe' + L.num).slice(0, 5), n = W.length, w = W[s.idx], word = w.w.toLowerCase();
      const g = it.guess = it.guess || []; if (!g.includes(word[0])) g.push(word[0]);   // the first letter is a gift, and the story sentence is the clue, so he never has to guess blindly
      const sent = w.s.replace(new RegExp('\\b' + w.w + '\\b', 'gi'), '_____'), lives = 6 + (it.life || 0), wrong = g.filter(c => !word.includes(c)).length, open = [...word].every(c => g.includes(c)), fail = wrong >= lives;
      const show = [...word].map(c => `<span class="sf-l ${g.includes(c) ? 'on' : fail ? 'lost' : ''}">${g.includes(c) || fail ? esc(c) : ''}</span>`).join('');
      stage().innerHTML = `<div class="solo"><section class="qcard">${meta(`Safe ${s.idx + 1} of ${n}`, 'Spelling')}${X.pips(n, s.idx)}${!it.done && !it.life ? X.puBar(['life']) : ''}
        <div class="sf-top"><span class="sf-i">${open ? '🔓' : fail ? '🚨' : '🔐'}</span><div><p class="clue">Fill the blank. The first letter is free.</p><h2 class="q">${esc(it.done ? w.s : sent)}</h2><p class="clue">It means: ${esc(w.d)}</p></div><span class="sf-lives" title="Wrong letters left">${'❤️'.repeat(Math.max(0, lives - wrong))}${'🖤'.repeat(Math.min(wrong, lives))}</span></div>
        <div class="sf-word">${show}</div>
        ${it.done ? '' : `<div class="sf-keys">${'abcdefghijklmnopqrstuvwxyz'.split('').map(c => `<button class="sf-k ${g.includes(c) ? (word.includes(c) ? 'hit' : 'miss') : ''}" data-c="${c}" ${g.includes(c) ? 'disabled' : ''}>${c}</button>`).join('')}</div>`}
        <div class="fb">${it.done ? (it.ok ? `<p class="fb-ok"><b>${wrong <= 3 ? 'The safe is open!' : 'Just in time! The safe is open.'}</b> ${esc(w.s)}</p>` : `<p class="fb-bad"><b>The alarm went off! The word was “${esc(w.w)}.”</b> ${esc(w.s)}</p>`) : '<p class="muted">3 wrong letters or fewer earns the coin.</p>'}</div>${it.done ? nextBtn(s.idx + 1 >= n, 'Next safe') : ''}</section></div>`;
      X.wirePU({ life: () => { it.life = 3; } });
      $$('.sf-k').forEach(b => b.addEventListener('click', () => {
        if (it.done) return; g.push(b.dataset.c); const bad = g.filter(c => !word.includes(c)).length;
        if ([...word].every(c => g.includes(c))) { it.done = it.ok = true; X.score(true, bad <= 3 ? 0 : 1); if (bad > 3) X.miss(rd, w.w, ['used ' + bad + ' wrong letters'], w.w); }
        else if (bad >= 6 + (it.life || 0)) { it.done = true; X.score(false, 2); X.miss(rd, w.w, ['the alarm went off'], w.w); }
        else X.beep(word.includes(b.dataset.c) ? 'tick' : 'bad');
        redraw();
      }));
      bind('#next', () => X.nextItem(n)); const nx = $('#next'); if (nx) nx.focus();
    };

    // ---------- Memory Flip ----------
    let flipBack = null;
    E.rounds.memory = (L, rd) => {
      const s = st(), it = s.item, P = X.shuffled(words(L).filter(x => x.d.length < 62), 'mem' + L.num).slice(0, 6), n = P.length;
      const cards = X.shuffled(P.flatMap((_, i) => [[i, 0], [i, 1]]), 'mc' + L.num);
      it.up = it.up || []; it.seen = it.seen || []; it.flips = it.flips || 0; const done = it.matched.length === n;
      clearTimeout(flipBack); if (it.up.length === 2) flipBack = setTimeout(close, 1500);
      function close() { clearTimeout(flipBack); if (st() !== s || s.item !== it || it.up.length !== 2) return; it.up = []; if (S().view === 'lesson') X.renderLesson(); }
      stage().innerHTML = `<div class="solo wide"><section class="qcard">${meta(`${it.matched.length} of ${n} pairs`, 'Match each word with its meaning')}
        <div class="mm">${cards.map(([p, m], i) => { const got = it.matched.includes(p), up = got || it.up.includes(i); return `<button class="mmc ${up ? 'up' : ''} ${got ? 'got' : ''} ${m ? 'def' : ''}" data-i="${i}" ${got ? 'disabled' : ''} aria-label="${up ? '' : 'Hidden card ' + (i + 1)}">${up ? esc(m ? P[p].d : P[p].w) : '<span class="mm-b">F</span>'}</button>`; }).join('')}</div>
        <div class="fb">${done ? `<p class="fb-ok"><b>All matched in ${it.flips} turns!</b></p>` : '<p class="muted">You only lose a coin if you miss a pair after you have seen both cards.</p>'}</div>${done ? nextBtn(true) : ''}</section></div>`;
      $$('.mmc').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i; if (it.up.length === 2) { it.up = []; } else if (it.up.includes(i)) return;
        it.up.push(i); X.beep('tick');
        if (it.up.length === 2) {
          it.flips++; const [a, c] = it.up, pa = cards[a][0], pc = cards[c][0];
          if (pa === pc) { it.matched.push(pa); it.up = []; const t = it.missed.includes(pa) ? 1 : 0; X.score(true, t); if (t) X.miss(rd, P[pa].w, ['needed another look'], P[pa].d); }
          else { const mate = cards.findIndex((x, j) => x[0] === pa && j !== a); if (it.seen.includes(a) && it.seen.includes(mate)) { if (!it.missed.includes(pa)) it.missed.push(pa); X.breakStreak(); } }
          [a, c].forEach(x => { if (!it.seen.includes(x)) it.seen.push(x); });
        }
        redraw();
      }));
      bind('#next', () => X.nextItem(1));
    };

    // ---------- Word Bank ----------
    E.rounds.bank = (L, rd) => {
      const s = st(), it = s.item, W = X.shuffled(L.spelling.words, 'bank' + L.num), Q = W.slice(0, 5), n = Q.length, tiles = X.shuffled(W.slice(0, 7).map(x => x.w), 'bt' + L.num), key = 'bk' + L.num;
      const at = it.sel != null ? it.sel : Q.findIndex((_, i) => it.placed[i] == null);
      const full = Q.every((_, i) => it.placed[i] != null);
      const row = (w, i) => { const v = it.done ? w.w : it.placed[i], bad = it.wrongPos.includes(i); const parts = w.s.split(new RegExp('\\b' + w.w + '\\b', 'i'));
        return `<li class="${it.done ? 'ok' : ''}">${esc(parts[0])}<button class="bk-s ${v ? 'full' : ''} ${bad ? 'wrongpos' : ''} ${!it.done && i === at ? 'now' : ''}" data-s="${i}" ${it.done ? 'disabled' : ''} aria-label="Blank ${i + 1}">${v ? esc(v) : '&nbsp;'}</button>${esc(parts.slice(1).join(w.w))}</li>`; };
      stage().innerHTML = `<div class="solo wide"><section class="qcard">${meta('5 sentences', 'Tap a word to fill the bright blank', X.SAY.button(key, 'Read the words', 'qm-say'))}
        <div class="bk-t">${tiles.map(t => `<button class="wtile ${it.placed.includes(t) ? 'used' : ''}" data-w="${esc(t)}" ${it.done || it.placed.includes(t) ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
        <ol class="bk">${Q.map(row).join('')}</ol>
        <div class="fb">${it.done ? `<p class="${it.ok ? 'fb-ok' : 'fb-bad'}"><b>${it.ok ? (it.tries ? 'Fixed them all!' : 'Perfect!') : 'Here are the right words.'}</b></p>` : it.tries ? '<p class="fb-bad"><b>Close!</b> The red ones don\'t fit. Tap them to take them out.</p>' : ''}</div>
        ${it.done ? nextBtn(true) : `<div class="actions"><button class="btn primary" id="check" ${full ? '' : 'disabled'}>Check</button></div>`}</section></div>`;
      X.SAY.wire(key, () => tiles.map(t => t + '.'));
      $$('.wtile').forEach(b => b.addEventListener('click', () => { if (at < 0) return; it.placed[at] = b.dataset.w; it.wrongPos = it.wrongPos.filter(x => x !== at); it.sel = null; X.beep('tick'); redraw(); }));
      $$('.bk-s').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.s; it.placed[i] = null; it.wrongPos = it.wrongPos.filter(x => x !== i); it.sel = i; redraw(); }));
      bind('#next', () => X.nextItem(1));
      bind('#check', () => {
        const ok = Q.map((w, i) => it.placed[i] === w.w); it.good = it.good || [];
        if (!it.tries) { Q.forEach((w, i) => { if (ok[i]) { it.good.push(i); X.score(true, 0); } }); }
        if (ok.every(Boolean)) { Q.forEach((w, i) => { if (!it.good.includes(i)) { X.score(true, 1); X.miss(rd, w.w, ['wrong blank at first'], w.w); } }); it.done = it.ok = true; }
        else if (it.tries) { Q.forEach((w, i) => { if (!it.good.includes(i)) { X.score(ok[i], ok[i] ? 1 : 2); X.miss(rd, w.w, [it.placed[i]], w.w); } }); it.done = true; }
        else { it.tries = 1; it.sel = null; it.wrongPos = ok.map((o, i) => o ? -1 : i).filter(i => i >= 0); X.breakStreak(); X.beep('bad'); }
        redraw();
      });
    };

    // ---------- Proofreader ----------
    E.rounds.edit = (L, rd) => {
      const s = st(), it = s.item, toks = []; let k = 0;
      L.edit.split(/(\[[^\]]+\])/).forEach(p => { const m = p.match(/^\[(.+?)\|(.+?)\]$/); if (m) toks.push({ bad: m[1], good: m[2], k: k++ }); else p.split(/(\s+)/).forEach(w => { if (w) toks.push({ w }); }); });
      const n = k, F1 = it.found = it.found || {}, left = toks.filter(t => t.bad && !F1[t.k]), done = !left.length; it.t = it.t || 0;
      stage().innerHTML = `<div class="solo wide"><section class="qcard">${meta(`${n - left.length} of ${n} fixed`, 'Tap the mistakes')}${X.pips(n, n - left.length)}
        <p class="q-sent ed">${toks.map((t, i) => t.bad ? (F1[t.k] ? `<span class="ed-ok ${F1[t.k] === 2 ? 'told' : ''}"><s>${esc(t.bad)}</s> ${esc(t.good)}</span>` : `<button class="ftok" data-i="${i}">${esc(t.bad)}</button>`) : /\s/.test(t.w) ? ' ' : /\w/.test(t.w) ? `<button class="ftok ${(it.bad || []).includes(i) ? 'wrong' : ''}" data-i="${i}" ${done ? 'disabled' : ''}>${esc(t.w)}</button>` : esc(t.w)).join('')}</p>
        <div class="fb">${done ? '<p class="fb-ok"><b>All fixed!</b> It is ready to send.</p>' : it.msg || '<p class="muted">Look for wrong spelling, wrong words, and wrong verbs.</p>'}</div>${done ? nextBtn(true) : ''}</section></div>`;
      $$('.ftok').forEach(b => b.addEventListener('click', () => {
        if (done) return; const i = +b.dataset.i, t = toks[i];
        if (t.bad) { F1[t.k] = 1; X.score(true, it.t ? 1 : 0); if (it.t) X.miss(rd, t.bad, ['tapped a correct word first'], t.good); it.t = 0; it.bad = []; it.msg = `<p class="fb-ok"><b>Good eye!</b> “${esc(t.bad)}” should be “${esc(t.good)}.”</p>`; }
        else {
          it.t++; (it.bad = it.bad || []).push(i);
          if (it.t >= 3) { const x = left[0]; F1[x.k] = 2; X.score(false, 2); X.miss(rd, x.bad, ['not found'], x.good); it.t = 0; it.bad = []; it.msg = `<p class="fb-bad"><b>Here is one:</b> “${esc(x.bad)}” should be “${esc(x.good)}.”</p>`; }
          else { X.breakStreak(); X.beep('bad'); it.msg = `<p class="fb-bad">“${esc(t.w)}” is fine. Keep looking!</p>`; }
        }
        redraw();
      }));
      bind('#next', () => X.nextItem(1));
    };

    // ---------- Treasure Dig ----------
    const COLS = 6, TILES = 18, DIGQ = 10;
    E.rounds.dig = (L, rd) => {
      const s = st(), it = s.item;
      if (!it.map) {
        it.map = X.shuffled([5, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 0, 0, 0, 'p', 'g'], Math.random()); it.open = []; it.digs = 0; it.n = 0; it.right = 0; it.coins = 0;
        it.pool = X.lightningPool(L, false).slice(0, DIGQ); X.save();
      }
      const q = it.pool[it.n], over = it.n >= it.pool.length && !it.digs, face = v => v === 'p' ? '⚡' : v === 'g' ? '💎' : v === 0 ? '🪨' : '🪙<b>' + v + '</b>', m = X.multNow();
      stage().innerHTML = `<div class="split dg"><section class="qcard">${meta(it.digs ? 'Time to dig!' : over ? 'All done' : `Question ${it.n + 1} of ${it.pool.length}`, 'Treasure Dig')}${!it.sh ? X.puBar(['shovel']) : ''}
        ${over ? `<h2 class="q">You found 🪙 ${it.coins * m}!</h2><p class="muted">${it.right} right answers.</p>${nextBtn(true)}`
        : it.digs ? `<div class="dg-go"><span>⛏️</span><h2 class="q">${it.digs === 1 ? 'Pick a spot on the island!' : `Pick ${it.digs} spots on the island!`}</h2><p class="muted">${it.msg || ''}</p></div>`
        : `<h2 class="q">${esc(q.q)}</h2><div class="opts ${q.tf ? 'tf' : ''}">${q.opts.map((o, i) => `<button class="opt ${it.pick != null && i === q.a ? 'right' : it.pick === i ? 'wrong' : ''}" data-i="${i}" ${it.pick != null ? 'disabled' : ''}><span>${esc(o)}</span></button>`).join('')}</div><div class="fb">${it.pick != null ? '<p class="fb-bad"><b>Not this time.</b> The right answer is green.</p>' : ''}</div>${it.pick != null ? nextBtn(false, 'Next question') : ''}`}</section>
        <section class="isle"><div class="isle-g" style="--c:${COLS}">${it.map.map((v, i) => `<button class="spot ${it.open.includes(i) ? 'open' : ''} ${it.digs && !it.open.includes(i) ? 'can' : ''}" data-i="${i}" ${it.digs && !it.open.includes(i) ? '' : 'disabled'} aria-label="Spot ${i + 1}">${it.open.includes(i) ? face(v) : over ? `<span class="ghosty">${face(v)}</span>` : ''}</button>`).join('')}</div><p class="isle-t">🪙 ${it.coins * m}${m > 1 ? ' (coins ×' + m + ')' : ''} · one 💎 and one ⚡ are hidden here</p></section></div>`;
      X.wirePU({ shovel: () => { it.digs += Math.min(3, TILES - it.open.length); it.sh = 1; } });
      $$('.dg .opt').forEach(b => b.addEventListener('click', () => { if (it.pick != null) return; const i = +b.dataset.i; if (i === q.a) { it.right++; it.n++; it.digs = 1; it.msg = 'Correct!'; X.beep('good'); } else { it.pick = i; X.beep('bad'); } redraw(); }));
      $$('.spot').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i, v = it.map[i]; if (!it.digs || it.open.includes(i)) return; it.open.push(i); it.digs--;
        if (v === 'g') { X.addGems(1, 'Treasure Dig'); X.saveShop(); X.toast('💎 You dug up a gem!', 'hot'); X.beep('star'); X.refreshGems(); }
        else if (v === 'p') { const p = G.randomPower(); X.grantPower(p); X.saveShop(); X.toast(`${G.POWER[p].icon} You found: ${G.POWER[p].name}!`, 'hot'); X.beep('star'); }
        else if (v) { it.coins += v; const got = X.addCoins(v); X.toast(`+${got} 🪙`, 'good'); X.beep('good'); } else { X.toast('Just a rock!', 'info'); X.beep('tick'); }
        redraw();
      }));
      bind('#next', () => { if (over) { s.rp = [it.coins * m, it.right]; X.endRound(); } else { it.pick = null; it.n++; redraw(); } });
    };

    // =====================================================================================
    // Rewards: cards, pets, Moon Base, Choice Chests
    // =====================================================================================
    const shop = () => { const s = S().shop; s.cards = s.cards || []; s.pets = s.pets || {}; s.base = s.base || []; s.trophies = s.trophies || []; return s; };
    const cardHTML = (c, isNew) => `<div class="cc ${isNew ? 'new' : ''}"><span class="cc-i">${c.icon}</span><b>${esc(c.name)}</b><span class="cc-f">${esc(c.fact)}</span></div>`;
    const giveCards = n => { const s = shop(), out = [];
      while (n-- > 0) { const left = G.CARDS.filter(c => !s.cards.includes(c.id)); if (!left.length) break; const c = left[Math.floor(Math.random() * left.length)]; s.cards.push(c.id); out.push(c); }
      const sets = G.CARD_SETS.filter(x => x.cards.every(c => s.cards.includes(c.id)) && !s.own.includes(x.av)); sets.forEach(x => { s.own.push(x.av); X.addGems(G.SET_GEMS, 'Card set: ' + x.name); });
      return { cards: out, sets };
    };
    const setLine = sets => sets.map(x => `<p class="set-win">${x.icon} You finished the <b>${esc(x.name)}</b> set! +${G.SET_GEMS} 💎 and a new avatar: ${x.avIcon} ${esc(x.avName)}</p>`).join('');

    // called once when a mission is saved
    E.afterMission = ({ total, bossWon, week }) => {
      if (!S().shopOn) return null; const s = shop(), out = { chips: [] };
      const g = giveCards(1 + (total >= 90 ? 1 : 0) + (bossWon ? 1 : 0)); out.cards = g.cards; out.sets = g.sets;
      const p = G.PETS.find(x => x.id === s.pet);
      if (p) { const was = G.petStage(s.pets[p.id] || 0), n = s.pets[p.id] = (s.pets[p.id] || 0) + 1, now = G.petStage(n), ev = G.petEvery(now);
        if (now > was) out.chips.push(`${p.st[now]} Your ${esc(p.name.toLowerCase())} grew!`);
        if (ev && n % ev === 0) { const pu = G.randomPower(); X.grantPower(pu); out.chips.push(`${p.st[now]} Your pet found ${G.POWER[pu].icon} ${esc(G.POWER[pu].name)}`); } }
      if (bossWon && week) { const b = G.bossFor(week); if (!s.trophies.includes(b.i)) { s.trophies.push(b.i); out.chips.push(`${b.icon} New trophy: ${esc(b.name)}`); } }
      return out;
    };
    E.cardsHTML = o => o && o.cards.length ? `<div class="cc-row">${o.cards.map(c => cardHTML(c, true)).join('')}</div>${setLine(o.sets)}` : '';

    // First time he sees all this
    E.intro = () => {
      if (!S().shopOn || S().shop.x3) return false; const s = shop(); s.x3 = 1; s.road = Math.floor(S().results.length / G.ROAD); const g = giveCards(3); X.saveShop();
      X.beep('star'); setTimeout(X.confetti, 50);
      X.modal(`<div class="intro-i">🎉</div><h1>Your missions are back!</h1><p>The missions you like, with a lot more in them:</p>
        <ul class="new-list"><li>🕵️ <b>New kinds of missions.</b> Mini-mysteries, diaries, plays, tall tales, and true stories.</li>
        <li>🔐 <b>7 new rounds.</b> Crack the Safe, Proof Hunter, Treasure Dig, Memory Flip, and more.</li>
        <li>🃏 <b>Collector cards.</b> Win cards in every mission. There are 60.</li>
        <li>🐾 <b>Pets</b> that grow and find power-ups, a 🌙 <b>Moon Base</b>, and a 🎁 <b>Choice Chest</b> every 5 missions.</li></ul>
        <p>Here are your first 3 cards!</p><div class="cc-row">${g.cards.map(c => cardHTML(c, true)).join('')}</div>`, X.renderHome);
      return true;
    };

    // Choice Chest: every 5 missions he picks one of three prizes
    E.roadHTML = () => { if (!S().shopOn) return ''; const n = S().results.length % G.ROAD, left = G.ROAD - n; return `<p class="road" title="Every ${G.ROAD} missions you pick a prize"><span>🎁</span>${Array.from({ length: G.ROAD }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<span>${left === 1 ? '1 more mission' : left + ' more missions'} to a Choice Chest</span></p>`; };
    E.road = () => {
      const s = S().shop; if (!S().shopOn || !s.x3 || Math.floor(S().results.length / G.ROAD) <= (s.road || 0) || $('.overlay')) return;
      const o = document.createElement('div'); o.className = 'overlay';
      o.innerHTML = `<div class="intro-card modal-card"><div class="intro-i">🎁</div><h1>Choice Chest!</h1><p>You finished ${((s.road || 0) + 1) * G.ROAD} missions. Pick one prize.</p><div class="road-p"><button data-k="card"><span>🃏</span><b>3 cards</b></button><button data-k="gem"><span>💎</span><b>3 gems</b></button><button data-k="pow"><span>⚡</span><b>3 power-ups</b></button></div></div>`;
      document.body.appendChild(o); X.beep('star');
      o.querySelectorAll('button').forEach(b => b.addEventListener('click', async () => {
        o.remove(); const before = JSON.parse(JSON.stringify(S().shop)), t = shop(); t.road = (t.road || 0) + 1; let body;
        if (b.dataset.k === 'gem') { X.addGems(3, 'Choice Chest'); body = '<p class="re-big">+3 💎</p>'; }
        else if (b.dataset.k === 'pow') { const ps = [0, 1, 2].map(() => G.randomPower()); ps.forEach(p => X.grantPower(p)); body = `<ul class="new-list">${ps.map(p => `<li>${G.POWER[p].icon} <b>${esc(G.POWER[p].name)}</b></li>`).join('')}</ul>`; }
        else { const g = giveCards(3); if (!g.cards.length) { X.addGems(3, 'Choice Chest'); body = '<p class="re-big">You have every card, so here are 3 💎!</p>'; } else body = `<div class="cc-row">${g.cards.map(c => cardHTML(c, true)).join('')}</div>${setLine(g.sets)}`; }
        const r = await X.saveShop(); if (!r || r.ok === false) { S().shop = G.norm(before); X.toast('Could not save. Check the internet.', 'info'); return X.renderHome(); }
        X.confetti(); X.modal(`<div class="intro-i">🎁</div><h1>It's yours!</h1>${body}`, X.renderHome);
      }));
    };

    // ---------- spending ----------
    const spend = (o, after) => {
      const have = o.gem ? G.gemWallet(S().shop) : X.wallet(), cur = o.gem ? '💎' : '🪙'; if (have < o.cost) return;
      const d = document.createElement('div'); d.className = 'overlay';
      d.innerHTML = `<div class="intro-card modal-card"><div class="intro-i">${o.icon}</div><h1>${o.title}</h1><p>It costs <b>${cur} ${o.cost}</b>. You will have ${cur} ${(have - o.cost).toLocaleString()} left.</p><div class="actions"><button class="btn big" id="no">Not now</button><button class="btn primary big" id="yes">Yes!</button></div></div>`;
      document.body.appendChild(d); d.querySelector('#no').addEventListener('click', () => d.remove());
      d.querySelector('#yes').addEventListener('click', async e => {
        e.target.disabled = true; const before = JSON.parse(JSON.stringify(S().shop)), s = shop();
        if (o.gem) s.gemSpent += o.cost; else s.spent += o.cost; s.stats.bought++; s.log = s.log.concat(Object.assign({ id: o.id, c: o.cost, at: new Date().toISOString() }, o.gem ? { g: 1 } : {})).slice(-40);
        const res = o.apply(s), r = await X.saveShop(); d.remove();
        if (!r || r.ok === false) { if (!(r && r.shop)) S().shop = G.norm(before); X.toast((r && r.error) || 'Could not buy it. Check the internet.', 'info'); return after(null); }
        X.beep('star'); X.confetti(); after(res);
      }); d.querySelector('#yes').focus();
    };
    const page = (view, title, sub, body) => { S().view = view; X.app.innerHTML = X.topbar(false) + `<main class="main shop"><div class="sh-head"><div><h1>${title}</h1><p class="muted">${sub}</p></div><button class="btn" id="back">← Back</button></div>${body}</main>`; X.wireTop(); bind('#back', X.renderHome); };
    const wal = () => `You have <b class="amber">🪙 ${X.wallet().toLocaleString()}</b> to spend.`;

    E.cards = () => {
      const s = shop(), all = s.cards.length >= G.CARDS.length, can = X.wallet() >= G.CARD_PRICE;
      page('cards', '🃏 My Cards', `${s.cards.length} of ${G.CARDS.length} collected. You get 1 card for every mission, 1 more for a score of 90 or higher, and 1 more for beating a boss.`,
        `<div class="cd-buy"><span>${wal()} ${all ? 'You have them all!' : ''}</span>${all ? '' : `<button class="btn small primary" id="pack" ${can ? '' : 'disabled'}>Buy a card 🪙 ${G.CARD_PRICE}</button>`}</div>
        <div class="cd-sets">${G.CARD_SETS.map(x => { const n = x.cards.filter(c => s.cards.includes(c.id)).length; return `<section class="cd-set ${n === 6 ? 'full' : ''}"><h2>${x.icon} ${esc(x.name)} <span>${n} of 6 · prize: ${x.avIcon} avatar + ${G.SET_GEMS} 💎${n === 6 ? ' ✔' : ''}</span></h2><div class="cd-g">${x.cards.map(c => s.cards.includes(c.id) ? cardHTML(c) : '<div class="cc off"><span class="cc-i">?</span></div>').join('')}</div></section>`; }).join('')}
        <section class="cd-set"><h2>⚔️ Boss Trophies <span>${s.trophies.length} of ${G.BOSSES.length}</span></h2><div class="cd-g">${G.BOSSES.map(b => s.trophies.includes(b.i) ? `<div class="cc"><span class="cc-i">${b.icon}</span><b>${esc(b.name)}</b><span class="cc-f">Beaten!</span></div>` : '<div class="cc off"><span class="cc-i">?</span></div>').join('')}</div></section></div>`);
      bind('#pack', () => spend({ id: 'card', icon: '🃏', title: 'Buy a card?', cost: G.CARD_PRICE, apply: () => giveCards(1) }, g => { E.cards(); if (g) X.modal(`<h1>New card!</h1><div class="cc-row">${g.cards.map(c => cardHTML(c, true)).join('')}</div>${setLine(g.sets)}`); }));
    };

    const petNow = () => { const s = S().shop, p = G.PETS.find(x => x.id === s.pet); if (!p) return null; const n = (s.pets || {})[p.id] || 0, g = G.petStage(n); return { p, n, g, icon: p.st[g] }; };
    E.pets = () => {
      const s = shop(), me = petNow(), nextAt = me && G.PET_AT[me.g + 1];
      page('pets', '🐾 My Pets', `Your pet grows each time you finish a mission. A pet finds a free power-up every 4 missions, and a full-grown pet finds one every 2. ${wal()}`,
        `${me ? `<section class="pt-me"><span class="pt-big s${me.g}">${me.icon}</span><div><h2>${esc(me.p.name)} · ${G.PET_STAGE[me.g]}</h2><p>${me.n} mission${me.n === 1 ? '' : 's'} together</p>${nextAt ? `<div class="goal-bar"><span style="width:${Math.round(100 * (me.n - G.PET_AT[me.g]) / (nextAt - G.PET_AT[me.g]))}%"></span></div><p class="muted">${nextAt - me.n} more to grow</p>` : '<p class="muted">Full-grown! It finds a power-up every 2 missions.</p>'}</div></section>` : '<p class="sh-note">You have no pet yet. Pick one to raise!</p>'}
        <div class="sh-grid">${G.PETS.map(p => { const own = p.id in s.pets, on = s.pet === p.id, cant = p.gem ? G.gemWallet(s) < p.price : X.wallet() < p.price, cur = p.gem ? '💎' : '🪙';
          return `<div class="sh-card ${on ? 'on' : ''}"><span class="sh-i">${own ? p.st[G.petStage(s.pets[p.id])] : p.st[1]}</span><div class="sh-txt"><b>${esc(p.name)}</b><span>${p.st.join(' → ')}</span></div>${on ? '<span class="sh-own">✔ With you now</span>' : own ? `<button class="btn small pick" data-id="${p.id}">Raise this one</button>` : `<button class="btn small primary adopt" data-id="${p.id}" ${cant ? 'disabled' : ''}>Adopt ${cur} ${p.price}</button>`}</div>`; }).join('')}</div>`);
      $$('.pick').forEach(b => b.addEventListener('click', () => { shop().pet = b.dataset.id; X.saveShop(); X.beep('good'); E.pets(); }));
      $$('.adopt').forEach(b => b.addEventListener('click', () => { const p = G.PETS.find(x => x.id === b.dataset.id); spend({ id: 'pet-' + p.id, icon: p.st[1], title: `Adopt the ${esc(p.name.toLowerCase())}?`, cost: p.price, gem: p.gem, apply: s => { s.pets[p.id] = 0; s.pet = p.id; return true; } }, () => E.pets()); }));
    };

    E.baseOpen = () => X.town().built >= G.BASE_AT || (S().shop.base || []).length > 0;
    E.base = () => {
      const s = shop(), w = X.wallet(); S().view = 'base';
      X.app.innerHTML = X.topbar(false) + `<main class="main townpage"><section class="tp-scene">${G.baseHTML(s.base)}</section><section class="tp-list"><div class="tp-head"><h2>🌙 Moon Base</h2><p>${s.base.length} of ${G.BASE.length} built</p></div><p class="tp-wallet">${wal()}</p>
        <ol class="tp-items">${G.BASE.slice().sort((a, b) => (s.base.includes(a.i) - s.base.includes(b.i)) || a.cost - b.cost).map(t => s.base.includes(t.i) ? `<li class="built"><span class="tp-i">${t.icon}</span><span class="tp-n">${esc(t.name)}</span><span class="tp-c">✔ Built</span></li>` : `<li class="${w >= t.cost ? 'can' : 'cant'}"><span class="tp-i">${t.icon}</span><span class="tp-n">${esc(t.name)}</span><button class="btn small ${w >= t.cost ? 'primary' : ''} mb" data-i="${t.i}" ${w >= t.cost ? '' : 'disabled'}>🪙 ${t.cost}</button></li>`).join('')}</ol>
        <button class="btn primary" id="back">← Back</button></section></main>`;
      X.wireTop(); bind('#back', X.renderHome);
      $$('.mb').forEach(b => b.addEventListener('click', () => { const t = G.BASE[+b.dataset.i]; spend({ id: 'base-' + t.i, icon: t.icon, title: `Build: ${esc(t.name)}?`, cost: t.cost, apply: s => { if (!s.base.includes(t.i)) s.base.push(t.i); return true; } }, () => E.base()); }));
    };

    // the extra buttons on the home screen
    E.hubHTML = () => {
      if (!S().shopOn) return ''; const s = S().shop, me = petNow(), open = E.baseOpen(), b = (id, i, t, d, off) => `<button class="hub-b" id="${id}" ${off ? 'disabled' : ''}><span class="hub-i">${i}</span><span><b>${t}</b><span>${d}</span></span></button>`;
      return b('cardsBtn', '🃏', 'Cards', `${(s.cards || []).length} of ${G.CARDS.length}`) + b('petBtn', me ? me.icon : '🐾', me ? esc(me.p.name) : 'Pets', me ? G.PET_STAGE[me.g] : 'Pick your pet')
        + b('baseBtn', open ? '🌙' : '🔒', 'Moon Base', open ? `${(s.base || []).length} of ${G.BASE.length} built` : `Build ${G.BASE_AT} town things`, !open) + b('vaultBtn', '🗝️', 'Word Vault', 'Review for a gem', !X.vaultReady());
    };
    E.wireHub = () => { bind('#cardsBtn', E.cards); bind('#petBtn', E.pets); bind('#baseBtn', E.base); bind('#vaultBtn', X.openVault); };
    return E;
  };
})();
