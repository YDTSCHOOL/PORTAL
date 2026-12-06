// Folio shared helpers: content loading, ranks, the shelf, skill bars.
(function () {
  'use strict';
  const F = window.Folio = {};
  F.TOTAL = 120; F.WEEKS = 30; F.DAYS = 4;
  F.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.FOLIO_LESSONS = window.FOLIO_LESSONS || {};
  F.lessons = () => window.FOLIO_LESSONS;

  // Loads content/week01.js ... content/week30.js. Missing weeks are skipped,
  // so new weeks can be added later just by dropping the file into the content folder.
  F.loadContent = function () {
    const jobs = [];
    for (let w = 1; w <= F.WEEKS; w++) {
      jobs.push(new Promise(res => {
        const s = document.createElement('script');
        s.src = 'content/week' + String(w).padStart(2, '0') + '.js?v=' + Date.now().toString(36).slice(0, -3);
        s.onload = res; s.onerror = res;
        document.head.appendChild(s);
      }));
    }
    return Promise.all(jobs);
  };

  F.RANKS = [[0, 'Apprentice'], [400, 'Reader'], [1200, 'Close Reader'], [2400, 'Analyst'], [4000, 'Critic'], [6000, 'Scholar'], [8500, 'Editor'], [10500, 'Master of Letters']];
  F.rank = total => {
    let r = F.RANKS[0], next = null;
    for (const x of F.RANKS) { if (total >= x[0]) r = x; else { next = x; break; } }
    return { name: r[1], at: r[0], next };
  };

  F.skillAverages = rs => {
    if (!rs || !rs.length) return null;
    const t = { comp: 0, spell: 0, gram: 0, writ: 0, score: 0 };
    rs.forEach(r => { t.comp += r.comp || 0; t.spell += r.spell || 0; t.gram += r.gram || 0; t.writ += r.writ || 0; t.score += r.score || 0; });
    const n = rs.length;
    return { comp: Math.round(100 * t.comp / (30 * n)), spell: Math.round(100 * t.spell / (30 * n)), gram: Math.round(100 * t.gram / (20 * n)), writ: Math.round(100 * t.writ / (20 * n)), avg: Math.round(t.score / n) };
  };

  F.barHTML = (label, v, max, pct) => {
    const p = pct != null ? pct : (max ? Math.round(100 * v / max) : 0);
    return `<div class="bar"><span class="bar-l">${label}</span><span class="bar-t"><span class="bar-f" style="width:${p}%"></span></span><span class="bar-v">${pct != null ? p + '%' : v + ' / ' + max}</span></div>`;
  };
  F.skillBarsHTML = av => `<div class="skills"><h2>Skills</h2>${av
    ? [['Reading questions', 'comp'], ['Spelling', 'spell'], ['Grammar', 'gram'], ['Writing', 'writ']].map(([l, k]) => F.barHTML(l, 0, 0, av[k])).join('')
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
        let c = 'empty', tip = `Week ${w}, lesson ${d}`;
        if (r) { c = r.score >= 90 ? 'b1' : r.score >= 75 ? 'b2' : 'b3'; tip += `: ${r.score} of 100`; }
        else if (n === current) { c = 'cur'; tip += ': up next'; }
        bands += `<span class="band ${c}" title="${tip}"></span>`;
      }
      h += `<div class="spine t${w % 4}${w === curWeek ? ' is-cur' : ''}" style="height:${ht}%"><div class="bands">${bands}</div><span class="spine-n">${w}</span></div>`;
    }
    return h + '</div>';
  };
})();
