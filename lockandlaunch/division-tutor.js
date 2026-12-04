/* =========================================================
   Lock & Launch — Division Tutor (drop-in add-on)
   ---------------------------------------------------------
   Add ONE line before </body> in the Lock & Launch page:
     <script src="division-tutor.js" defer></script>

   A "How to divide" button appears ONLY while the question
   on screen involves division (or harder: remainders, long
   division, dividing fractions/decimals, averages, unit rates).
   It never shows the answer to the real question — every
   example uses different numbers.

   Optional settings (put BEFORE the script tag):
     <script>
       window.DIVISION_TUTOR_CONFIG = {
         questionSelector: '#question',  // only read this element
         position: 'right'               // 'right' or 'left'
       };
     </script>

   Optional controls from your own code:
     DivisionTutor.setEnabled(false)   // hide for a student
     DivisionTutor.open()              // open it yourself
   ========================================================= */
(function () {
  'use strict';
  if (window.DivisionTutor) return;

  var CFG = Object.assign({ questionSelector: null, position: 'right', enabled: true },
    window.DIVISION_TUTOR_CONFIG || {});

  /* ---------- detection ---------- */
  var DIV_WORDS = /\b(divide|divided|divides|dividing|division|quotient|remainders?|divisor|dividend|split (?:it |them )?(?:evenly|equally)|shared? (?:evenly|equally)|equal groups|how many groups|average|unit rate)\b/i;
  var DIV_SYMBOL = /÷|\d\s+\/\s+\d/;
  var DIV_SHARE = /\b(?:split|splits|share|shares|shared|divvy|divvies|packs?|puts?)\b[^.?!]{0,50}\b(?:equally|evenly|equal groups|equal rows|equal teams)\b/i;
  var FRACTION = /\d+\s*\/\s*\d+\s*÷|÷\s*\d+\s*\/\s*\d+|\bfractions?\b/i;
  var DECIMAL = /\d*\.\d+\s*÷|÷\s*\d*\.\d+/;
  var PROBLEM = /(\d[\d,]*)\s*(?:÷|\s\/\s|divided by)\s*(\d[\d,]*)/i;

  function getText() {
    var roots = CFG.questionSelector ? Array.prototype.slice.call(document.querySelectorAll(CFG.questionSelector)) : [document.body];
    var out = [], seen = new Map();
    roots.forEach(function (rootEl) {
    var w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p || p.closest('#dt-root,.dt-inline,script,style,noscript,template')) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (w.nextNode()) {
      var p = w.currentNode.parentElement, v = seen.get(p);
      if (v === undefined) {
        v = p.getClientRects().length > 0 && getComputedStyle(p).visibility !== 'hidden';
        seen.set(p, v);
      }
      if (v) out.push(w.currentNode.nodeValue);
    }
    });
    return out.join(' ');
  }

  function analyze(text) {
    var isDiv = DIV_WORDS.test(text) || DIV_SYMBOL.test(text) || DIV_SHARE.test(text);
    var info = { isDiv: isDiv, text: text, fraction: false, decimal: false, prob: null };
    if (!isDiv) return info;
    info.fraction = FRACTION.test(text) && /÷|divid/i.test(text);
    info.decimal = DECIMAL.test(text);
    if (!info.fraction && !info.decimal) {
      var m = text.match(PROBLEM);
      if (m) {
        var n = parseInt(m[1].replace(/,/g, ''), 10), d = parseInt(m[2].replace(/,/g, ''), 10);
        if (n > 0 && d > 1 && n < 100000) info.prob = { n: n, d: d };
      }
    }
    return info;
  }

  /* ---------- helpers ---------- */
  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function digitsLen(x) { return String(x).length; }

  // A problem the same size as the real one, but never the same numbers.
  function parallelLong(n, d) {
    var len = Math.min(digitsLen(n), 4), nn, nd, tries = 0;
    do {
      nd = d <= 9 ? rand(2, 9) : rand(Math.pow(10, digitsLen(d) - 1), Math.pow(10, digitsLen(d)) - 1);
      nn = rand(Math.max(Math.pow(10, len - 1), nd), Math.pow(10, len) - 1);
      tries++;
    } while ((nn === n || (d <= 9 && nd === d)) && tries < 50);
    return { n: nn, d: nd };
  }
  function parallelFact(n, d) {
    var nd, q, tries = 0;
    do { nd = rand(2, 9); q = rand(2, 10); tries++; } while ((nd === d || nd * q === n) && tries < 50);
    return { d: nd, q: q };
  }
  function timesRow(d, hit, over) {
    var h = '<div class="dt-chips" aria-label="Counting by ' + d + '">';
    for (var i = 1; i <= 10; i++) {
      var cls = i === hit ? ' is-hit' : (i === over ? ' is-over' : '');
      h += '<span class="dt-chip' + cls + '"><small>' + d + '×' + i + '</small>' + d * i + '</span>';
    }
    return h + '</div>';
  }
  function frac(a, b) { return '<span class="dt-frac"><span>' + a + '</span><span>' + b + '</span></span>'; }

  /* ---------- long division engine ---------- */
  function ldBuild(n, d) {
    var ds = String(n).split('').map(Number), i = 0, cur = ds[0], steps = [];
    while (cur < d && i < ds.length - 1) { i++; cur = cur * 10 + ds[i]; }
    for (;;) {
      var q = Math.floor(cur / d), p = q * d, r = cur - p;
      steps.push({ cur: cur, q: q, p: p, r: r, col: i, next: i + 1 < ds.length ? ds[i + 1] : null });
      if (i + 1 >= ds.length) break;
      i++; cur = r * 10 + ds[i];
    }
    var seq = [], idx = {};
    steps.forEach(function (s, k) {
      ['D', 'M', 'S'].concat(s.next !== null ? ['B'] : []).forEach(function (st) {
        idx[k + st] = seq.length; seq.push([k, st]);
      });
    });
    seq.push([-1, 'done']);
    return { n: n, d: d, ds: ds, steps: steps, seq: seq, idx: idx, t: -1 };
  }

  /* ---------- state ---------- */
  var S = {
    lesson: 0, chart: false, info: { isDiv: false },
    eq: null, ff: null, rm: null, ld: null, fx: { f: 0, d: 0 },
    pr: { level: 1, streak: 0, miss: 0, cur: null, fb: null, hint: 0, solved: false }
  };
  var EQ_SETS = [[12, 3], [15, 5], [18, 3], [20, 4], [24, 6], [16, 4], [21, 7], [18, 6]];
  function newEq() { var s = EQ_SETS[rand(0, EQ_SETS.length - 1)]; S.eq = { total: s[0], groups: s[1], dealt: 0 }; }
  function newFf(f) { f = f || { d: rand(2, 9), q: rand(3, 10) }; S.ff = { d: f.d, q: f.q, jumps: 0 }; }
  function newRm() { var d = rand(3, 7), q = rand(2, 5); S.rm = { d: d, n: d * q + rand(1, d - 1) }; }
  function newLd(p) { p = p || { n: rand(300, 999), d: rand(3, 8) }; S.ld = ldBuild(p.n, p.d); }
  function newPractice() {
    var L = S.pr.level, d = rand(2, 9), n;
    if (L === 1) n = d * rand(2, 10);
    else if (L === 2) n = d * rand(2, 9) + rand(1, d - 1);
    else if (L === 3) n = rand(d * 10, 99);
    else n = rand(100, 999);
    S.pr.cur = { n: n, d: d }; S.pr.fb = null; S.pr.hint = 0; S.pr.solved = false;
  }
  newEq(); newFf(); newRm(); newLd(); newPractice();

  var LESSONS = ['Equal groups', 'Flip the times', 'Leftovers', 'Long division', 'Fractions & decimals', 'Try it'];

  /* ---------- lesson views ---------- */
  function vEqual() {
    var e = S.eq, each = e.total / e.groups, done = e.dealt === e.total, h = '';
    h += '<p>Division splits a total into equal groups. You have <b>' + e.total + ' lug nuts</b> and <b>' +
      e.groups + ' wheels</b>. Every wheel gets the same number.</p>';
    h += '<div class="dt-pile" aria-label="' + (e.total - e.dealt) + ' lug nuts left">';
    for (var i = 0; i < e.total - e.dealt; i++) h += '<span class="dt-nut"></span>';
    if (done) h += '<span class="dt-muted">All dealt out.</span>';
    h += '</div><div class="dt-wheels">';
    for (var w = 0; w < e.groups; w++) {
      var c = Math.floor(e.dealt / e.groups) + (w < e.dealt % e.groups ? 1 : 0);
      h += '<div class="dt-wheelwrap"><div class="dt-wheel">';
      for (var j = 0; j < c; j++) h += '<span class="dt-nut"></span>';
      h += '</div><span class="dt-count">' + c + '</span></div>';
    }
    h += '</div><div class="dt-row">';
    h += '<button class="dt-btn dt-go" data-act="eq-deal"' + (done ? ' disabled' : '') + '>Give each wheel one</button>';
    h += '<button class="dt-btn" data-act="eq-all"' + (done ? ' disabled' : '') + '>Deal them all</button>';
    h += '<button class="dt-btn" data-act="eq-new">New numbers</button></div>';
    if (done) {
      h += '<div class="dt-result"><div class="dt-eq">' + e.total + ' ÷ ' + e.groups + ' = ' + each + '</div>' +
        '<p>total ÷ number of groups = how many in each group</p></div>';
    }
    return h;
  }

  function vFlip() {
    var f = S.ff, n = f.d * f.q, h = '';
    h += '<p>Every division problem is a times problem turned around. If you know the times fact, you know the division fact.</p>';
    h += '<div class="dt-family"><span>' + f.q + ' × ' + f.d + ' = ' + n + '</span><span class="dt-arrow" aria-hidden="true">⇄</span><span>' +
      n + ' ÷ ' + f.d + ' = ' + f.q + '</span></div>';
    h += '<p>Don’t remember the fact? Count by <b>' + f.d + '</b> until you reach <b>' + n + '</b>. The number of jumps is the answer.</p>';
    h += '<div class="dt-problem">' + n + ' ÷ ' + f.d + ' = ?</div><div class="dt-chips">';
    for (var i = 1; i <= f.jumps; i++) {
      h += '<span class="dt-chip' + (i * f.d === n ? ' is-hit' : '') + '"><small>jump ' + i + '</small>' + i * f.d + '</span>';
    }
    if (!f.jumps) h += '<span class="dt-muted">Press Jump to start counting.</span>';
    h += '</div>';
    var done = f.jumps * f.d >= n;
    h += '<div class="dt-row"><button class="dt-btn dt-go" data-act="ff-jump"' + (done ? ' disabled' : '') + '>Jump +' + f.d + '</button>' +
      '<button class="dt-btn" data-act="ff-reset">Start over</button><button class="dt-btn" data-act="ff-new">New numbers</button></div>';
    if (done) h += '<div class="dt-result"><p>You reached ' + n + ' in <b>' + f.jumps + ' jumps</b>.</p><div class="dt-eq">' + n + ' ÷ ' + f.d + ' = ' + f.jumps + '</div></div>';
    return h;
  }

  function vLeft() {
    var m = S.rm, q = Math.floor(m.n / m.d), r = m.n % m.d, h = '';
    h += '<p>Some totals don’t split evenly. Whatever can’t fill another full group is the <b>remainder</b>, written with an <b>R</b>.</p>';
    h += '<p>Pack <b>' + m.n + ' bolts</b> into boxes that hold <b>' + m.d + '</b> each:</p><div class="dt-boxes">';
    for (var b = 0; b < q; b++) {
      h += '<div class="dt-box">';
      for (var i = 0; i < m.d; i++) h += '<span class="dt-nut"></span>';
      h += '</div>';
    }
    h += '<div class="dt-loose" aria-label="' + r + ' left over">';
    for (var k = 0; k < r; k++) h += '<span class="dt-nut is-left"></span>';
    h += '</div></div>';
    h += '<div class="dt-result"><div class="dt-eq">' + m.n + ' ÷ ' + m.d + ' = ' + q + ' R ' + r + '</div>' +
      '<p>' + q + ' full boxes, ' + r + ' left over. Check: ' + q + ' × ' + m.d + ' + ' + r + ' = ' + m.n + '.</p></div>';
    h += '<p class="dt-rule">The remainder is always smaller than the number you divide by. If it isn’t, another group still fits.</p>';
    h += '<div class="dt-row"><button class="dt-btn" data-act="rm-new">New numbers</button></div>';
    return h;
  }

  function vLong() {
    var L = S.ld, cells = [], cur = L.t >= 0 ? L.seq[L.t] : null;
    function vis(k, st) { var i = L.idx[k + st]; return i !== undefined && i <= L.t; }
    function cell(row, col, txt, cls) {
      cells.push('<span class="dt-cell ' + (cls || '') + '" style="grid-row:' + row + ';grid-column:' + (col + 2) + '">' + txt + '</span>');
    }
    var activeK = cur && (cur[1] === 'D' || cur[1] === 'M' || cur[1] === 'S') ? cur[0] : -1;
    // divisor + dividend
    cells.push('<span class="dt-cell dt-dvs" style="grid-row:2;grid-column:1">' + L.d + '</span>');
    L.ds.forEach(function (dg, c) {
      var hl = activeK === 0 && c <= L.steps[0].col ? ' dt-hl' : '';
      cell(2, c, dg, 'dt-top' + (c === 0 ? ' dt-brk' : '') + hl);
    });
    L.steps.forEach(function (s, k) {
      var isNew = cur && cur[0] === k;
      if (vis(k, 'D')) cell(1, s.col, s.q, 'dt-q' + (isNew && cur[1] === 'D' ? ' dt-new' : ''));
      var curLen = k === 0 ? s.col + 1 : String(L.steps[k - 1].r).length + 1;
      if (vis(k, 'M')) {
        var p = String(s.p), w = Math.max(p.length, curLen);
        for (var c = s.col - w + 1; c <= s.col; c++) {
          var j = c - (s.col - p.length + 1);
          cell(3 + 2 * k, c, j >= 0 ? p[j] : '', 'dt-ul' + (isNew && cur[1] === 'M' ? ' dt-new' : ''));
        }
        cell(3 + 2 * k, s.col - w, '−', 'dt-minus');
      }
      if (vis(k, 'S')) {
        var r = String(s.r), hlNext = activeK === k + 1 ? ' dt-hl' : '';
        for (var i = 0; i < r.length; i++) cell(4 + 2 * k, s.col - r.length + 1 + i, r[i], hlNext + (isNew && cur[1] === 'S' ? ' dt-new' : ''));
        if (vis(k, 'B')) cell(4 + 2 * k, s.col + 1, s.next, 'dt-down' + hlNext + (isNew && cur[1] === 'B' ? ' dt-new' : ''));
      }
    });

    var moves = [['D', 'Divide'], ['M', 'Multiply'], ['S', 'Subtract'], ['B', 'Bring down']], h = '';
    h += '<p>Big numbers use the same four moves over and over. This example is like your question, with different numbers.</p>';
    h += '<ol class="dt-moves">';
    moves.forEach(function (m) { h += '<li class="' + (cur && cur[1] === m[0] ? 'is-on' : '') + '">' + m[1] + '</li>'; });
    h += '</ol><div class="dt-ldwrap"><div class="dt-ld" role="img" aria-label="Long division of ' + L.n + ' by ' + L.d + '">' + cells.join('') + '</div></div>';
    h += '<div class="dt-say" aria-live="polite">' + ldText() + '</div>';
    var end = L.t >= L.seq.length - 1;
    h += '<div class="dt-row"><button class="dt-btn dt-go" data-act="ld-next"' + (end ? ' disabled' : '') + '>Next step</button>' +
      '<button class="dt-btn" data-act="ld-back"' + (L.t < 0 ? ' disabled' : '') + '>Step back</button>' +
      '<button class="dt-btn" data-act="ld-new">New problem</button></div>';
    return h;
  }

  function ldText() {
    var L = S.ld, d = L.d;
    if (L.t < 0) return 'Here’s the problem: <b>' + L.n + ' ÷ ' + d + '</b>. Press <b>Next step</b> to start.';
    var e = L.seq[L.t], k = e[0], st = e[1];
    if (st === 'done') {
      var q = Math.floor(L.n / d), r = L.n % d;
      return 'Nothing left to bring down. <b>' + L.n + ' ÷ ' + d + ' = ' + q + (r ? ' R ' + r : '') + '</b>. Check it: ' +
        q + ' × ' + d + ' = ' + q * d + (r ? ', plus ' + r + ' = ' + L.n : '') + '. It matches.';
    }
    var s = L.steps[k];
    if (st === 'D') {
      var pre = k === 0 && s.col > 0 ? d + ' doesn’t fit into ' + L.ds[0] + ', so use the first ' + (s.col + 1) + ' digits: <b>' + s.cur + '</b>. ' : '';
      if (s.q === 0) return pre + '<b>Divide:</b> how many ' + d + 's fit into <b>' + s.cur + '</b>? None, ' + d + ' is bigger. Write <b>0</b> on top.' + (d <= 12 ? timesRow(d, 0, 1) : '');
      return pre + '<b>Divide:</b> how many ' + d + 's fit into <b>' + s.cur + '</b>? ' + d + ' × ' + s.q + ' = ' + s.p +
        ', and ' + d + ' × ' + (s.q + 1) + ' = ' + (s.q + 1) * d + ' is too big. Write <b>' + s.q + '</b> on top.' + (d <= 12 ? timesRow(d, s.q, s.q + 1) : '');
    }
    if (st === 'M') return '<b>Multiply:</b> ' + s.q + ' × ' + d + ' = <b>' + s.p + '</b>. Write it under ' + s.cur + '.';
    if (st === 'S') return '<b>Subtract:</b> ' + s.cur + ' − ' + s.p + ' = <b>' + s.r + '</b>. That’s smaller than ' + d + ', so the top digit is right.';
    return '<b>Bring down</b> the next digit, <b>' + s.next + '</b>. Now you have <b>' + (s.r * 10 + s.next) + '</b>. Start the four moves again.';
  }

  function vFrac() {
    var f = S.fx.f, dc = S.fx.d, h = '';
    var fs = [
      'Keep the first fraction: ' + frac(2, 3),
      'Change ÷ into ×',
      'Flip the second fraction: ' + frac(1, 4) + ' becomes ' + frac(4, 1),
      'Multiply: ' + frac(2, 3) + ' × ' + frac(4, 1) + ' = ' + frac(8, 3) + ' = 2' + frac(2, 3)
    ];
    var dsx = [
      'Move the decimal point in 0.6 one place right. It becomes <b>6</b>.',
      'Move it the same in 4.8. It becomes <b>48</b>.',
      'Now it’s a fact you know: <b>48 ÷ 6 = 8</b>. So 4.8 ÷ 0.6 = 8.'
    ];
    h += '<div class="dt-card"><h3>Dividing fractions: keep, change, flip</h3><div class="dt-problem">' + frac(2, 3) + ' ÷ ' + frac(1, 4) + '</div><ol class="dt-list">';
    for (var i = 0; i < f; i++) h += '<li>' + fs[i] + '</li>';
    h += '</ol>' + (f < fs.length ? '<button class="dt-btn dt-go" data-act="fx-f">Show next step</button>' :
      '<p class="dt-rule">Why it’s bigger than 1: you’re asking how many quarters fit into two-thirds. More than two do.</p>') + '</div>';
    h += '<div class="dt-card"><h3>Dividing by a decimal: make it whole</h3><div class="dt-problem">4.8 ÷ 0.6</div><ol class="dt-list">';
    for (var j = 0; j < dc; j++) h += '<li>' + dsx[j] + '</li>';
    h += '</ol>' + (dc < dsx.length ? '<button class="dt-btn dt-go" data-act="fx-d">Show next step</button>' :
      '<p class="dt-rule">Whatever you do to the number you divide by, do the same to the other number.</p>') + '</div>';
    if (f || dc) h += '<div class="dt-row"><button class="dt-btn" data-act="fx-reset">Start over</button></div>';
    return h;
  }

  var LEVEL_NAMES = ['Division facts', 'Facts with leftovers', '2-digit long division', '3-digit long division'];
  function vTry() {
    var P = S.pr, c = P.cur, h = '';
    h += '<p class="dt-level">Level ' + P.level + ' of 4: ' + LEVEL_NAMES[P.level - 1] + '<span class="dt-streak">' +
      (P.streak ? ' · ' + P.streak + ' in a row' : '') + '</span></p>';
    h += '<div class="dt-problem">' + c.n + ' ÷ ' + c.d + ' = ?</div>';
    h += '<div class="dt-answer"><label>Answer<input class="dt-in" id="dt-a" inputmode="numeric" autocomplete="off"' + (P.solved ? ' disabled' : '') + '></label>';
    if (P.level >= 2) h += '<label>Leftover (R)<input class="dt-in" id="dt-r" inputmode="numeric" autocomplete="off" placeholder="0"' + (P.solved ? ' disabled' : '') + '></label>';
    h += '</div>';
    if (P.fb) h += '<div class="dt-fb ' + (P.fb.ok ? 'is-ok' : 'is-no') + '" aria-live="polite">' + P.fb.msg + '</div>';
    if (P.hint && !P.solved) {
      if (P.level <= 2) h += '<div class="dt-say">Count by ' + c.d + ' and stop before you pass ' + c.n + '.' + timesRow(c.d) + '</div>';
      else {
        var s0 = ldBuild(c.n, c.d).steps[0];
        h += '<div class="dt-say">Start on the left. How many ' + c.d + 's fit into <b>' + s0.cur + '</b>? Then Multiply, Subtract, Bring down.' + timesRow(c.d) + '</div>';
      }
    }
    h += '<div class="dt-row">';
    if (P.solved) h += '<button class="dt-btn dt-go" data-act="pr-next">Next problem</button>';
    else h += '<button class="dt-btn dt-go" data-act="pr-check">Check</button>' +
      '<button class="dt-btn" data-act="pr-hint"' + (P.hint ? ' disabled' : '') + '>Hint</button>' +
      (P.level >= 3 ? '<button class="dt-btn" data-act="pr-steps">Walk me through it</button>' : '');
    h += '</div>';
    return h;
  }

  function prCheck() {
    var P = S.pr, c = P.cur, a = document.getElementById('dt-a'), rIn = document.getElementById('dt-r');
    var qa = parseInt((a && a.value || '').trim(), 10), ra = rIn && rIn.value.trim() ? parseInt(rIn.value.trim(), 10) : 0;
    if (isNaN(qa)) { P.fb = { ok: false, msg: 'Type your answer first.' }; return; }
    var q = Math.floor(c.n / c.d), r = c.n % c.d;
    if (qa === q && ra === r) {
      P.solved = true; P.miss = 0; P.streak++;
      var msg = 'Correct. ' + q + ' × ' + c.d + (r ? ' + ' + r : '') + ' = ' + c.n + '.';
      if (P.streak >= 3 && P.level < 4) { P.level++; P.streak = 0; msg += ' Level up: ' + LEVEL_NAMES[P.level - 1] + '.'; }
      P.fb = { ok: true, msg: msg };
    } else {
      P.streak = 0; P.miss++;
      var m;
      if (ra >= c.d) m = 'Your leftover is ' + c.d + ' or more, so another ' + c.d + ' still fits. Try one more on top.';
      else if (qa === q) m = 'The top number is right. Now check the leftover: ' + qa + ' × ' + c.d + ' = ' + qa * c.d + '. How far is that from ' + c.n + '?';
      else if (qa * c.d > c.n) m = qa + ' × ' + c.d + ' = ' + qa * c.d + ', which is more than ' + c.n + '. Try a smaller number.';
      else m = 'Not yet. ' + qa + ' × ' + c.d + ' = ' + qa * c.d + '. Can another ' + c.d + ' fit into ' + c.n + '?';
      if (P.miss >= 3 && P.level > 1) { P.level--; m += ' Let’s step back a level for a bit.'; newPractice(); P.fb = { ok: false, msg: m }; P.miss = 0; return; }
      P.fb = { ok: false, msg: m };
    }
  }

  var VIEWS = [vEqual, vFlip, vLeft, vLong, vFrac, vTry];

  /* ---------- chrome ---------- */
  var CSS = "\
#dt-root{--a:#1B2632;--a2:#223243;--a3:#2D4157;--y:#F2C230;--c:#EEF2F5;--m:#9DADBE;--g:#52C98F;--f:#FF8A65;\
font-family:'Atkinson Hyperlegible',system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--c)}\
#dt-root *{box-sizing:border-box}\
#dt-root button{font:inherit}\
#dt-root :focus-visible{outline:3px solid var(--y);outline-offset:2px}\
.dt-launch{position:fixed;bottom:18px;z-index:2147483000;display:flex;align-items:center;gap:10px;padding:8px 20px 8px 8px;border:0;border-radius:999px;\
background:var(--y);color:var(--a);font:700 19px/1 'Barlow Condensed','Arial Narrow',sans-serif !important;letter-spacing:.02em;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.35);animation:dtIn .3s ease-out}\
.dt-launch[hidden]{display:none}\
.dt-ico{width:38px;height:38px;border-radius:50%;background:var(--a);color:var(--y);display:grid;place-items:center;font-size:26px;line-height:1}\
.dt-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(8,13,19,.72);display:flex;align-items:center;justify-content:center;padding:16px}\
.dt-ov[hidden]{display:none}\
.dt-panel{width:100%;max-width:780px;max-height:calc(100vh - 32px);background:var(--a);border-radius:14px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}\
.dt-flag{height:10px;flex:none;background:repeating-conic-gradient(var(--c) 0 25%,#0E151C 0 50%) 0 0/10px 10px}\
.dt-head{display:flex;align-items:center;gap:12px;padding:14px 20px 8px}\
.dt-head h2{margin:0;flex:1;font:700 30px/1.05 'Barlow Condensed','Arial Narrow',sans-serif;letter-spacing:.01em}\
.dt-nav{display:flex;gap:4px;padding:0 14px;overflow-x:auto;border-bottom:1px solid var(--a3);flex:none}\
.dt-nav button{display:flex;align-items:center;gap:7px;white-space:nowrap;background:none;border:0;border-bottom:3px solid transparent;color:var(--m);padding:10px 8px;cursor:pointer;font-size:15px}\
.dt-nav button b{width:24px;height:24px;border-radius:50%;background:var(--a3);display:grid;place-items:center;font-size:13px;color:var(--c)}\
.dt-nav button.is-on{color:var(--c);border-bottom-color:var(--y)}\
.dt-nav button.is-on b{background:var(--y);color:var(--a)}\
.dt-body{padding:18px 22px 22px;overflow-y:auto;font-size:19px;line-height:1.5;flex:1}\
.dt-body p{margin:0 0 14px;max-width:62ch}\
.dt-foot{display:flex;justify-content:space-between;gap:10px;padding:12px 20px;border-top:1px solid var(--a3);flex:none}\
.dt-btn{border:2px solid var(--m);background:transparent;color:var(--c);padding:9px 16px;border-radius:9px;cursor:pointer;font-size:17px}\
.dt-btn:hover:not(:disabled){border-color:var(--c)}\
.dt-btn:disabled{opacity:.4;cursor:default}\
.dt-btn.dt-go{background:var(--y);border-color:var(--y);color:var(--a);font-weight:700}\
.dt-row{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}\
.dt-muted{color:var(--m);font-size:16px}\
.dt-eq{font:700 46px/1.1 'Barlow Condensed','Arial Narrow',sans-serif;color:var(--y);font-variant-numeric:tabular-nums}\
.dt-problem{font:700 40px/1.2 'Barlow Condensed','Arial Narrow',sans-serif;margin:6px 0 12px;font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:10px}\
.dt-result{background:var(--a2);border-left:5px solid var(--y);border-radius:8px;padding:12px 16px;margin:10px 0}\
.dt-result p{margin:4px 0 0;color:var(--m);font-size:17px}\
.dt-rule{color:var(--m);font-size:17px;border-left:3px solid var(--a3);padding-left:12px}\
.dt-nut{width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,var(--a) 0 3px,#C3CDD6 4px);display:inline-block}\
.dt-nut.is-left{background:radial-gradient(circle,var(--a) 0 3px,var(--f) 4px)}\
.dt-pile{display:flex;flex-wrap:wrap;gap:6px;min-height:30px;margin-bottom:14px;align-items:center}\
.dt-wheels{display:flex;flex-wrap:wrap;gap:16px}\
.dt-wheelwrap{display:flex;flex-direction:column;align-items:center;gap:4px}\
.dt-wheel{width:118px;height:118px;border-radius:50%;border:12px solid #0C1218;background:var(--a3);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:4px;padding:10px}\
.dt-count{font:700 24px 'Barlow Condensed','Arial Narrow',sans-serif;color:var(--y)}\
.dt-family{display:flex;flex-wrap:wrap;align-items:center;gap:14px;font:700 34px 'Barlow Condensed','Arial Narrow',sans-serif;margin:4px 0 16px}\
.dt-arrow{color:var(--y)}\
.dt-chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}\
.dt-chip{display:flex;flex-direction:column;align-items:center;min-width:52px;padding:4px 8px;border-radius:8px;background:var(--a3);font:700 22px/1.1 'Barlow Condensed','Arial Narrow',sans-serif}\
.dt-chip small{font:400 12px 'Atkinson Hyperlegible',sans-serif;color:var(--m)}\
.dt-chip.is-hit{background:var(--y);color:var(--a)}\
.dt-chip.is-hit small{color:var(--a)}\
.dt-chip.is-over{opacity:.45;text-decoration:line-through}\
.dt-boxes{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}\
.dt-box{display:flex;flex-wrap:wrap;gap:4px;max-width:100px;padding:8px;border:2px solid var(--m);border-radius:6px}\
.dt-loose{display:flex;gap:4px;padding:8px;border:2px dashed var(--f);border-radius:6px}\
.dt-moves{display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0;margin:0 0 14px;counter-reset:mv}\
.dt-moves li{counter-increment:mv;padding:5px 12px;border-radius:999px;background:var(--a2);color:var(--m);font-size:16px}\
.dt-moves li::before{content:counter(mv) '. '}\
.dt-moves li.is-on{background:var(--y);color:var(--a);font-weight:700}\
.dt-ldwrap{overflow-x:auto;padding:6px 0 10px}\
.dt-ld{display:inline-grid;grid-auto-columns:auto;font:700 38px/1 'Barlow Condensed','Arial Narrow',sans-serif;font-variant-numeric:tabular-nums}\
.dt-cell{width:.95em;height:1.3em;display:grid;place-items:center}\
.dt-dvs{width:auto;padding-right:.3em;justify-self:end}\
.dt-top{border-top:3px solid var(--c)}\
.dt-brk{border-left:3px solid var(--c);border-top-left-radius:14px}\
.dt-ul{border-bottom:3px solid var(--m)}\
.dt-minus{color:var(--m)}\
.dt-q{color:var(--y)}\
.dt-down{color:var(--g)}\
.dt-hl{background:rgba(242,194,48,.2);border-radius:4px}\
.dt-new{animation:dtPop .3s ease-out}\
.dt-say{background:var(--a2);border-radius:10px;padding:12px 16px;margin:4px 0;max-width:62ch}\
.dt-card{background:var(--a2);border-radius:10px;padding:14px 18px;margin-bottom:14px}\
.dt-card h3{margin:0 0 6px;font:700 24px 'Barlow Condensed','Arial Narrow',sans-serif}\
.dt-list{margin:0 0 10px;padding-left:24px}\
.dt-list li{margin:6px 0}\
.dt-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 3px}\
.dt-frac span:first-child{border-bottom:2px solid currentColor;padding:0 3px}\
.dt-level{color:var(--m);font-size:16px}\
.dt-streak{color:var(--g)}\
.dt-answer{display:flex;flex-wrap:wrap;gap:16px}\
.dt-answer label{display:flex;flex-direction:column;gap:4px;font-size:15px;color:var(--m)}\
.dt-in{width:5.5em;font:700 30px 'Barlow Condensed','Arial Narrow',sans-serif;padding:6px 10px;background:var(--a2);border:2px solid var(--m);border-radius:8px;color:var(--c)}\
.dt-fb{margin:12px 0 0;padding:10px 14px;border-radius:8px;max-width:62ch}\
.dt-fb.is-ok{background:rgba(82,201,143,.16);border-left:5px solid var(--g)}\
.dt-fb.is-no{background:rgba(255,138,101,.14);border-left:5px solid var(--f)}\
.dt-chart{padding:10px 20px 14px;border-bottom:1px solid var(--a3);overflow-x:auto;flex:none}\
.dt-chart table{border-collapse:collapse;font:700 17px 'Barlow Condensed','Arial Narrow',sans-serif;font-variant-numeric:tabular-nums}\
.dt-chart td,.dt-chart th{width:38px;height:30px;text-align:center;border:1px solid var(--a3)}\
.dt-chart th{color:var(--y)}\
.dt-chart tr.is-focus td{background:rgba(242,194,48,.22)}\
@keyframes dtPop{from{transform:scale(1.5);color:var(--y)}to{transform:scale(1)}}\
@keyframes dtIn{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}\
@media (prefers-reduced-motion:reduce){#dt-root *{animation:none !important}}\
@media (max-width:600px){.dt-ov{padding:0}.dt-panel{max-height:100vh;height:100%;border-radius:0}.dt-body{font-size:18px}}";

  var root, launch, ov, panel, bodyEl, navEl, chartEl, backBtn, nextBtn, lastFocus;

  function build() {
    if (!document.querySelector('link[data-dt-font]')) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.setAttribute('data-dt-font', '');
      l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Barlow+Condensed:wght@600;700&display=swap';
      document.head.appendChild(l);
    }
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

    root = document.createElement('div'); root.id = 'dt-root';
    root.innerHTML =
      '<button class="dt-launch" type="button" hidden aria-haspopup="dialog"><span class="dt-ico" aria-hidden="true">÷</span>How to divide</button>' +
      '<div class="dt-ov" hidden><section class="dt-panel" role="dialog" aria-modal="true" aria-labelledby="dt-title" tabindex="-1">' +
      '<div class="dt-flag" aria-hidden="true"></div>' +
      '<div class="dt-head"><h2 id="dt-title">How to divide</h2>' +
      '<button class="dt-btn" type="button" data-act="chart" aria-pressed="false">Times chart</button>' +
      '<button class="dt-btn" type="button" data-act="close">Back to my question</button></div>' +
      '<div class="dt-chart" hidden></div><nav class="dt-nav" aria-label="Lessons"></nav><div class="dt-body"></div>' +
      '<div class="dt-foot"><button class="dt-btn" type="button" data-act="prev">Back</button><button class="dt-btn dt-go" type="button" data-act="next">Next</button></div>' +
      '</section></div>';
    document.body.appendChild(root);
    launch = root.querySelector('.dt-launch');
    launch.style[CFG.position === 'left' ? 'left' : 'right'] = '18px';
    ov = root.querySelector('.dt-ov'); panel = root.querySelector('.dt-panel');
    bodyEl = root.querySelector('.dt-body'); navEl = root.querySelector('.dt-nav'); chartEl = root.querySelector('.dt-chart');
    backBtn = root.querySelector('[data-act=prev]'); nextBtn = root.querySelector('[data-act=next]');
    navEl.innerHTML = LESSONS.map(function (t, i) { return '<button type="button" data-act="go" data-i="' + i + '"><b>' + (i + 1) + '</b>' + t + '</button>'; }).join('');

    launch.addEventListener('click', function () { open(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    panel.addEventListener('click', onClick);
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Enter' && e.target.classList.contains('dt-in')) { e.preventDefault(); prCheck(); render(); focusInput(); }
      if (e.key === 'Tab') trapTab(e);
    });
  }

  function trapTab(e) {
    var f = panel.querySelectorAll('button:not([disabled]),input:not([disabled])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function focusInput() { var a = document.getElementById('dt-a'); if (a && !a.disabled) a.focus(); }

  function focusD() {
    return [null, S.ff.d, S.rm.d, S.ld.d, null, S.pr.cur.d][S.lesson];
  }
  function renderChart() {
    var fd = focusD(), h = '<table aria-label="Times chart"><tr><th>×</th>';
    for (var c = 1; c <= 10; c++) h += '<th>' + c + '</th>';
    h += '</tr>';
    for (var r = 1; r <= 10; r++) {
      h += '<tr' + (r === fd ? ' class="is-focus"' : '') + '><th>' + r + '</th>';
      for (var k = 1; k <= 10; k++) h += '<td>' + r * k + '</td>';
      h += '</tr>';
    }
    chartEl.innerHTML = h + '</table>';
  }

  function render() {
    bodyEl.innerHTML = VIEWS[S.lesson]();
    navEl.querySelectorAll('button').forEach(function (b, i) {
      b.classList.toggle('is-on', i === S.lesson);
      if (i === S.lesson) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    backBtn.disabled = S.lesson === 0;
    nextBtn.hidden = S.lesson === LESSONS.length - 1;
    if (S.lesson < LESSONS.length - 1) nextBtn.textContent = 'Next: ' + LESSONS[S.lesson + 1];
    chartEl.hidden = !S.chart;
    if (S.chart) renderChart();
  }

  function onClick(e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-act');
    switch (a) {
      case 'close': close(); return;
      case 'chart': S.chart = !S.chart; b.setAttribute('aria-pressed', S.chart); break;
      case 'go': S.lesson = +b.getAttribute('data-i'); bodyEl.scrollTop = 0; break;
      case 'prev': if (S.lesson > 0) S.lesson--; bodyEl.scrollTop = 0; break;
      case 'next': if (S.lesson < LESSONS.length - 1) S.lesson++; bodyEl.scrollTop = 0; break;
      case 'eq-deal': S.eq.dealt = Math.min(S.eq.total, S.eq.dealt + S.eq.groups); break;
      case 'eq-all': S.eq.dealt = S.eq.total; break;
      case 'eq-new': newEq(); break;
      case 'ff-jump': S.ff.jumps++; break;
      case 'ff-reset': S.ff.jumps = 0; break;
      case 'ff-new': newFf(); break;
      case 'rm-new': newRm(); break;
      case 'ld-next': if (S.ld.t < S.ld.seq.length - 1) S.ld.t++; break;
      case 'ld-back': if (S.ld.t >= 0) S.ld.t--; break;
      case 'ld-new': newLd(); break;
      case 'fx-f': S.fx.f++; break;
      case 'fx-d': S.fx.d++; break;
      case 'fx-reset': S.fx = { f: 0, d: 0 }; break;
      case 'pr-check': prCheck(); break;
      case 'pr-hint': S.pr.hint = 1; break;
      case 'pr-next': newPractice(); break;
      case 'pr-steps': newLd(S.pr.cur); S.lesson = 3; break;
    }
    render();
    if (a === 'pr-next' || (a === 'pr-check' && !S.pr.solved)) focusInput();
    if (a === 'go' || a === 'prev' || a === 'next') {
      var on = navEl.querySelector('.is-on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  // Open to the lesson that fits the question on screen, using look-alike numbers.
  function setupFromQuestion() {
    var i = S.info;
    if (i.fraction || i.decimal) { S.lesson = 4; return; }
    if (i.prob) {
      var n = i.prob.n, d = i.prob.d;
      if (d <= 12 && n <= 144 && n % d === 0) { newFf(parallelFact(n, d)); S.lesson = 1; return; }
      if (d <= 12 && n <= 100) { newRm(); S.lesson = 2; return; }
      newLd(parallelLong(n, d)); S.lesson = 3; return;
    }
    S.lesson = /remainder|left ?over/i.test(i.text || '') ? 2 : 0;
  }

  function open(lesson) {
    lastFocus = document.activeElement;
    if (typeof lesson === 'number') S.lesson = Math.max(0, Math.min(5, lesson)); else setupFromQuestion();
    render(); ov.hidden = false; panel.focus();
  }
  function close() {
    ov.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- watch the page ---------- */
  var timer = null;
  function scan() {
    timer = null;
    S.info = analyze(getText());
    var show = CFG.enabled && S.info.isDiv;
    if (!CFG.mount) { launch.hidden = !show; return; }
    // Inline mode: a button inside the program's own tool row
    launch.hidden = true;
    var m = document.querySelector(CFG.mount), ex = document.querySelector('.dt-inline');
    if (show && m) {
      if (!ex || !m.contains(ex)) {
        if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
        var b = document.createElement('button');
        b.type = 'button'; b.className = (CFG.mountClass || '') + ' dt-inline';
        b.textContent = '➗ How to divide';
        b.addEventListener('click', function () { open(); });
        m.appendChild(b);
      }
    } else if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
  }
  function schedule(records) {
    if (records && records.every(function (r) { return root.contains(r.target); })) return;
    if (!timer) timer = setTimeout(scan, 200);
  }

  function init() {
    build(); scan();
    new MutationObserver(schedule).observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden']
    });
  }

  window.DivisionTutor = {
    open: function (lesson) { if (root) open(lesson); },
    close: function () { if (root) close(); },
    rescan: function () { if (root) scan(); },
    setEnabled: function (on) { CFG.enabled = !!on; if (root) scan(); },
    _test: { analyze: analyze, ldBuild: ldBuild, parallelLong: parallelLong, S: S }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
