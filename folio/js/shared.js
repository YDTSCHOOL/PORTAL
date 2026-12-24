// Folio shared helpers: content loading, XP, ranks, badges, the shelf, skill bars.
(function () {
  'use strict';
  const F = window.Folio = {};
  F.TOTAL = 120; F.WEEKS = 30; F.DAYS = 4;
  F.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.FOLIO_LESSONS = window.FOLIO_LESSONS || {};
  F.lessons = () => window.FOLIO_LESSONS || {};

  // Compact lesson format used by content/week04.js and later.
  // q and grammar mc items list the correct answer FIRST; the program shuffles the choices.
  window.FL = function (n, c) {
    const qs = (c.q || []).map(([skill, q, o, hint, why]) => ({ skill, q, o, a: 0, hint, why }));
    const items = (c.gi || []).map(x => x[0] === 'mc'
      ? { type: 'mc', q: x[1], o: x[2], a: 0, hint: x[3], why: x[4] }
      : { type: 'fix', q: x[1], sentence: x[2], answers: [x[3]], hint: x[4], why: x[5] });
    window.FOLIO_LESSONS[n] = {
      num: n, week: Math.ceil(n / 4), day: ((n - 1) % 4) + 1, title: c.t, genre: c.g, passage: c.p,
      vocab: c.v.map(([w, d]) => ({ w, d })), questions: qs,
      spelling: { note: c.sn, words: c.s.map(([w, d, s]) => ({ w, d, s })) },
      grammar: { topic: c.gt, teach: c.gx, examples: c.ge.map(([bad, good]) => ({ bad, good })), items },
      kind: c.k || '', proof: c.pf || null, sort: c.so || null, edit: c.ed || '',
      tf: (c.tf || []).map(([s, t, why]) => ({ s, t, why })), timeline: c.tl || [],
      writing: { prompt: '', min: 0, use: 0 }
    };
  };


  // Which lesson set a student gets. Students listed in GRADE_LEVEL_USERS (config.js)
  // get the 5th-6th grade set in content-gl/; everyone else gets content/.
  // A listed name also matches usernames that start with it (yaakov matches yaakov2).
  F.folderFor = function (username) {
    const list = ((window.FOLIO_CONFIG || {}).GRADE_LEVEL_USERS || []).map(x => String(x).trim().toLowerCase()).filter(Boolean);
    const u = String(username || '').trim().toLowerCase();
    return u && list.some(x => u === x || u.startsWith(x)) ? 'content-gl' : 'content';
  };
  F.loadedFolder = null;

  // Loads <folder>/week01.js ... week30.js. Missing weeks are skipped.
  F.loadContent = function (folder) {
    folder = folder || 'content';
    window.FOLIO_LESSONS = {};
    F.loadedFolder = folder;
    const jobs = [];
    const v = Date.now().toString(36).slice(0, -3);
    for (let w = 1; w <= F.WEEKS; w++) {
      jobs.push(new Promise(res => {
        const s = document.createElement('script');
        s.src = folder + '/week' + String(w).padStart(2, '0') + '.js?v=' + v;
        s.onload = () => { s.remove(); res(); }; s.onerror = () => { s.remove(); res(); };
        document.head.appendChild(s);
      }));
    }
    // Folio 2.0 seasons
    if (F.SEASONS) Object.keys(F.SEASONS).forEach(k => jobs.push(new Promise(res => {
      const s = document.createElement('script'); s.src = 'content/season' + k + '.js?v=' + v;
      s.onload = () => { s.remove(); res(); }; s.onerror = () => { s.remove(); res(); };
      document.head.appendChild(s);
    })));
    return Promise.all(jobs);
  };

  // Version 2 lessons: score = reading + words + grammar, and "writ" holds bonus XP.
  F.isV2 = r => (r.comp || 0) + (r.spell || 0) + (r.gram || 0) === r.score;
  F.bonusOf = r => (F.isV2(r) ? (r.writ || 0) : 0);
  F.xp = (total, results) => total + (results || []).reduce((t, r) => t + F.bonusOf(r), 0);

  F.RANKS = [[0, 'Apprentice', '\u{1FAB6}'], [300, 'Page Turner', '\u{1F4C4}'], [800, 'Word Hunter', '\u{1F3F9}'], [1600, 'Story Scout', '\u{1F9ED}'],
    [2800, 'Grammar Guard', '\u{1F6E1}\uFE0F'], [4500, 'Lexicon Knight', '\u2694\uFE0F'], [7000, 'Master Editor', '\u{1F58B}\uFE0F'], [10000, 'Legend of Letters', '\u{1F451}']];
  F.rank = xp => {
    let r = F.RANKS[0], next = null;
    for (const x of F.RANKS) { if (xp >= x[0]) r = x; else { next = x; break; } }
    const pct = next ? Math.round(100 * (xp - r[0]) / (next[0] - r[0])) : 100;
    return { name: r[1], icon: r[2], at: r[0], next, pct };
  };

  F.skillAverages = rs => {
    if (!rs || !rs.length) return null;
    let a = 0, b = 0, c = 0, s = 0;
    rs.forEach(r => {
      const v2 = F.isV2(r);
      a += (r.comp || 0) / (v2 ? 35 : 30); b += (r.spell || 0) / (v2 ? 35 : 30); c += (r.gram || 0) / (v2 ? 30 : 20); s += r.score || 0;
    });
    const n = rs.length, p = x => Math.min(100, Math.round(100 * x / n));
    return { comp: p(a), spell: p(b), gram: p(c), avg: Math.round(s / n) };
  };

  // ---------- story seasons: what he really got right, kept apart from the game score ----------
  // The game score blends each section with the whole mission, so it cannot be read as a skill percent.
  F.SEASON_ROUND = { read: 'Clues', word: 'Words', gram: 'Editing' };
  F.isSeason = r => !!(r && r.details && r.details.s2);
  F.seasonPoints = (r, k) => {
    if (!F.isSeason(r) || !Array.isArray(r.details.rounds) || !F.SEASON_ROUND[k]) return null;
    const rows = r.details.rounds.filter(x => x && x.name === F.SEASON_ROUND[k]);
    if (rows.length !== 1) return null;
    const { e, p } = rows[0];
    return Number.isFinite(e) && Number.isFinite(p) && p > 0 && e >= 0 && e <= p ? { e, p } : null;
  };
  // last four season missions he finished: add up the points, then divide once
  F.seasonSkills = rs => {
    const last = (rs || []).filter(F.isSeason).sort((a, b) => new Date(a.completed_at) - new Date(b.completed_at)).slice(-4), o = { of: last.length };
    Object.keys(F.SEASON_ROUND).forEach(k => { const v = last.map(r => F.seasonPoints(r, k)).filter(Boolean);
      o[k] = v.length ? { e: v.reduce((t, x) => t + x.e, 0), p: v.reduce((t, x) => t + x.p, 0), n: v.length } : null; });
    return o;
  };
  F.seasonSkillsHTML = rs => {
    const s = F.seasonSkills(rs); if (!s.of) return '';
    return `<div class="skills"><h2>Story seasons: practice points</h2>${[['Reading', 'read'], ['Words and spelling', 'word'], ['Editing', 'gram']].map(([l, k]) => s[k]
      ? F.barHTML(l, s[k].e, s[k].p) + `<p class="muted" style="font-size:13px;margin:0 0 6px">${Math.round(100 * s[k].e / s[k].p)}% over ${s[k].n} mission${s[k].n === 1 ? '' : 's'}${s[k].n < 4 ? '. Early result' : ''}</p>`
      : `<p class="muted">${l}: breakdown unavailable</p>`).join('')}<p class="muted" style="font-size:13px">From his last ${s.of === 1 ? 'mission' : s.of + ' missions'}. Includes points earned on a second try.</p></div>`;
  };

  const weeksDone = rs => {
    const set = new Set(rs.map(r => r.lesson_num));
    let n = 0;
    for (let w = 1; w <= F.WEEKS; w++) if ([1, 2, 3, 4].every(d => set.has((w - 1) * 4 + d))) n++;
    return n;
  };
  F.BADGES = [
    { id: 'first', icon: '\u{1F4D8}', name: 'First Chapter', desc: 'Finish a lesson', test: rs => rs.length >= 1 },
    { id: 'perfect', icon: '\u{1F4AF}', name: 'Perfect Page', desc: 'Score 100 on a lesson', test: rs => rs.some(r => r.score >= 100) },
    { id: 'week', icon: '\u{1F5D3}\uFE0F', name: 'Full Week', desc: 'Finish all 4 lessons of a week', test: rs => weeksDone(rs) >= 1 },
    { id: 'bolt', icon: '\u{1FA99}', name: 'Coin Collector', desc: 'Earn 40 coins in one lesson', test: rs => rs.some(r => F.bonusOf(r) >= 40) },
    { id: 'hat', icon: '\u{1F3A9}', name: 'Hat Trick', desc: 'Score 100 on 3 lessons', test: rs => rs.filter(r => r.score >= 100).length >= 3 },
    { id: 'ten', icon: '\u{1F51F}', name: 'Ten Down', desc: 'Finish 10 lessons', test: rs => rs.length >= 10 },
    { id: 'storm', icon: '\u{1F48E}', name: 'Treasure Day', desc: 'Earn 55 coins in one lesson', test: rs => rs.some(r => F.bonusOf(r) >= 55) },
    { id: 'sharp', icon: '\u{1F3AF}', name: 'Sharp Shooter', desc: 'Average 90+ over 8 lessons', test: rs => rs.length >= 8 && rs.reduce((t, r) => t + r.score, 0) / rs.length >= 90 },
    { id: 'quarter', icon: '\u{1F3C5}', name: 'Quarter Mark', desc: 'Finish 30 lessons', test: rs => rs.length >= 30 },
    { id: 'five', icon: '\u{1F525}', name: 'Five Weeks Strong', desc: 'Finish 5 full weeks', test: rs => weeksDone(rs) >= 5 },
    { id: 'half', icon: '\u{1F3C6}', name: 'Halfway Hero', desc: 'Finish 60 lessons', test: rs => rs.length >= 60 },
    { id: 'year', icon: '\u{1F451}', name: 'Year Complete', desc: 'Finish all 120 lessons', test: rs => rs.length >= 120 }
  ];
  F.badgesEarned = rs => F.BADGES.filter(b => b.test(rs || []));
  F.badgesHTML = rs => {
    const got = new Set(F.badgesEarned(rs).map(b => b.id));
    return `<div class="badges">${F.BADGES.map(b => `<div class="badge ${got.has(b.id) ? 'on' : ''}" title="${F.esc(b.name)}: ${F.esc(b.desc)}"><span class="badge-i">${b.icon}</span><span class="badge-n">${F.esc(b.name)}</span></div>`).join('')}</div>`;
  };


  // ---------- Coins and the Town ----------
  // Coins: 1 for every answer right on the first try, plus streak, lightning, and perfect-lesson bonuses.
  F.coins = results => (results || []).reduce((t, r) => t + F.bonusOf(r), 0);
  // 35 things to build, in order. x/y are percent positions in the scene; s is size; layer: sky, back, front.
  F.TOWN = [
    ['\u{1F3E0}', 'Little House', 12, 16, 1.0], ['\u{1F333}', 'Oak Tree', 6, 13, 1.0], ['\u{1F415}', 'Puppy', 18, 4, .55], ['\u{1F6B2}', 'Bicycle', 24, 4, .6],
    ['\u{1F3E1}', 'Garden House', 30, 16, 1.0], ['\u{1F33B}', 'Flower Garden', 37, 6, .6], ['\u{1F3EA}', 'Corner Store', 45, 18, 1.1], ['\u2601\uFE0F', 'Clouds', 32, 76, .9],
    ['\u{1F68C}', 'School Bus', 52, 3, .75], ['\u{1F3EB}', 'School', 60, 19, 1.3], ['\u{1F332}', 'Pine Forest', 70, 14, 1.0], ['\u26F2', 'Fountain', 77, 6, .75],
    ['\u{1F692}', 'Fire Truck', 64, 2, .75], ['\u{1F3E4}', 'Post Office', 84, 18, 1.1], ['\u{1F40E}', 'Horse', 92, 6, .7], ['\u{1F69C}', 'Tractor', 94, 2, .65],
    ['\u{1F3F0}', 'Castle', 11, 33, 1.5], ['\u{1F388}', 'Hot-Air Balloon', 68, 70, .85], ['\u{1F3E2}', 'Office Tower', 21, 33, 1.5], ['\u{1F682}', 'Train', 40, 30, .9],
    ['\u{1F3DB}\uFE0F', 'Library', 32, 33, 1.4], ['\u{1F691}', 'Ambulance', 30, 2, .7], ['\u{1F3E5}', 'Hospital', 50, 34, 1.4], ['\u{1F681}', 'Helicopter', 14, 78, .8],
    ['\u{1F3D4}\uFE0F', 'Mountains', 80, 44, 2.0], ['\u{1F3ED}', 'Factory', 60, 35, 1.4], ['\u2708\uFE0F', 'Airplane', 86, 82, .75], ['\u{1F3A1}', 'Ferris Wheel', 90, 33, 1.5],
    ['\u{1F3DF}\uFE0F', 'Stadium', 70, 34, 1.5], ['\u{1F308}', 'Rainbow', 48, 64, 1.9], ['\u{1F411}', 'Sheep', 86, 4, .55], ['\u{1F5FC}', 'Lookout Tower', 7, 30, 1.6],
    ['\u{1F54D}', 'Shul', 40, 17, 1.4], ['\u{1F309}', 'Bridge', 84, 33, 1.3], ['\u{1F680}', 'Rocket', 91, 58, 1.2]
  ].map(([icon, name, x, y, s], i) => ({ icon, name, x, y, s, i, cost: 5 * Math.round((5 + 27 * s) / 5) }));   // 20 to 60 coins, by size: about one mission's coins or less
  let acc = 0; F.TOWN.forEach(t => { acc += 80 + Math.round(3.5 * (t.i + 1)); t.at = acc; });   // t.at: only for the old automatic town, kept as it was
  F.PRIZE_EVERY = (window.FOLIO_CONFIG && window.FOLIO_CONFIG.PRIZE_EVERY != null) ? window.FOLIO_CONFIG.PRIZE_EVERY : 5;
  // Old way: the town built itself as coins were earned. Used only when the shop is not set up.
  F.townAuto = coins => F.TOWN.filter(t => coins >= t.at).map(t => t.i);
  // He chooses: shop.town lists what he built, in the order he built it (shop.townV = 2).
  F.townChosen = shop => !!(shop && shop.townV === 2);
  F.townBuilt = (coins, shop) => {
    if (!F.townChosen(shop)) return F.townAuto(coins);
    const seen = new Set();
    return (Array.isArray(shop.town) ? shop.town : []).map(Number).filter(i => F.TOWN[i] && !seen.has(i) && seen.add(i));
  };
  // wallet: coins he can spend now (left out = earned minus spent).
  F.townState = (coins, shop, wallet) => {
    const list = F.townBuilt(coins, shop), built = list.length;
    const prizes = F.PRIZE_EVERY ? Math.floor(built / F.PRIZE_EVERY) : 0;
    if (F.townChosen(shop)) {
      const w = wallet != null ? wallet : Math.max(0, coins - (Number(shop.spent) || 0));
      const has = new Set(list), left = F.TOWN.filter(t => !has.has(t.i));
      const next = left.slice().sort((a, b) => a.cost - b.cost)[0] || null;   // the cheapest one he can still build
      return { built, list, next, choose: true, wallet: w, left: left.length, canBuild: left.filter(t => t.cost <= w).length,
        need: next ? Math.max(0, next.cost - w) : 0, pct: next ? Math.min(100, Math.round(100 * w / next.cost)) : 100, prizes,
        prizeNext: !!(F.PRIZE_EVERY && (built + 1) % F.PRIZE_EVERY === 0) };
    }
    const next = F.TOWN[built] || null, prev = built ? F.TOWN[built - 1].at : 0;
    const pct = next ? Math.round(100 * (coins - prev) / (next.at - prev)) : 100;
    return { built, list, next, choose: false, need: next ? next.at - coins : 0, pct, prizes, prizeNext: !!(next && F.isPrize(next)) };
  };
  F.isPrize = t => F.PRIZE_EVERY && (t.i + 1) % F.PRIZE_EVERY === 0;
  // shop: his shop data; things he bought for his town appear too.
  F.townHTML = (coins, shop) => {
    const ts = F.townState(coins, shop);
    const G = window.FolioGame, own = (shop && Array.isArray(shop.own)) ? shop.own : [];
    const extras = G ? G.CATALOG.filter(x => x.cat === 'town' && own.includes(x.id)) : [];
    const items = ts.list.map(i => F.TOWN[i]).concat(extras).map(t => `<span class="ti${t.cat ? ' extra' : ''}" style="left:${t.x}%;bottom:${t.y}%;font-size:calc(${t.s} * 17cqh);z-index:${100 - t.y}" title="${F.esc(t.name)}">${t.icon}</span>`).join('');
    const ghost = ts.next && !ts.choose ? `<span class="ti ghost" style="left:${ts.next.x}%;bottom:${ts.next.y}%;font-size:calc(${ts.next.s} * 17cqh);z-index:${100 - ts.next.y}" title="Coming next: ${F.esc(ts.next.name)}">${ts.next.icon}</span>` : '';
    return `<div class="town"><span class="sun">\u2600\uFE0F</span><div class="hills"></div><div class="ground"></div><div class="road"></div>${items}${ghost}
      ${ts.built === 0 && !extras.length ? `<p class="town-empty">${ts.choose ? 'Your town is empty. Pick something to build!' : 'Your town is empty. Earn coins to build it!'}</p>` : ''}</div>`;
  };

  F.barHTML = (label, v, max, pct) => {
    const p = pct != null ? pct : (max ? Math.round(100 * v / max) : 0);
    return `<div class="bar"><span class="bar-l">${label}</span><span class="bar-t"><span class="bar-f" style="width:${p}%"></span></span><span class="bar-v">${pct != null ? p + '%' : v + ' / ' + max}</span></div>`;
  };
  F.skillBarsHTML = av => `<div class="skills"><h2>Skills</h2>${av
    ? [['Reading', 'comp'], ['Words and spelling', 'spell'], ['Grammar', 'gram']].map(([l, k]) => F.barHTML(l, 0, 0, av[k])).join('')
    : '<p class="muted">Skill averages appear after the first finished lesson.</p>'}</div>`;
  F.statHTML = (l, v, sub) => `<div class="stat"><span class="stat-l">${l}</span><span class="stat-v">${v}</span>${sub ? `<span class="stat-s">${sub}</span>` : ''}</div>`;

  // The shelf: 30 books, one per school week. Each book has 4 bands, one per lesson.
  F.shelfHTML = (results, current) => {
    const by = {};
    (results || []).forEach(r => { by[r.lesson_num] = r; });
    const curWeek = Math.ceil(current / 4);
    let h = `<div class="shelf" role="img" aria-label="${(results || []).length} of ${F.TOTAL} lessons finished">`;
    for (let w = 1; w <= F.WEEKS; w++) {
      const ht = 70 + ((w * 37) % 29);
      let bands = '';
      for (let d = 1; d <= 4; d++) {
        const n = (w - 1) * 4 + d, r = by[n];
        let c = 'empty', tip = `Mission ${n}`;
        if (r) { c = r.score >= 90 ? 'b1' : r.score >= 75 ? 'b2' : 'b3'; tip += `: ${r.score} of 100`; }
        else if (n === current) { c = 'cur'; tip += ': up next'; }
        bands += `<span class="band ${c}" title="${tip}"></span>`;
      }
      h += `<div class="spine t${w % 4}${w === curWeek ? ' is-cur' : ''}" style="height:${ht}%"><div class="bands">${bands}</div><span class="spine-n">${w}</span></div>`;
    }
    return h + '</div>';
  };
})();
