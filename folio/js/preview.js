// Folio preview for the teacher. Uses a pretend student saved only in this browser. Never touches real students.
// preview.html shows the regular missions. preview.html?s2 shows the Folio 2.0 story seasons.
(function () {
  'use strict';
  const S2 = /[?&]s2\b/.test(location.search), C = window.FOLIO_CONFIG, KEY = S2 ? 'folio_s2_preview' : 'folio_preview3';
  C.SUPABASE_URL = ''; C.DEMO_KEY = KEY; C.SEASONS = { on: S2 }; C.SESSION.enforce = false;
  const LEN = S2 ? [['Detective', 12], ['Editor', 8], ['Expedition', 12], ['Debate', 8]] : [['New missions', 34, 63], ['Later missions', 24, 97], ['Missions he may have done', 62, 1]];
  function fresh() {
    const now = new Date().toISOString(), shop = { townV: 2, town: [0, 1, 4, 5, 6, 8, 9, 10, 11, 13], spent: 300, inv: { hint: 3, fifty: 2, double: 1, life: 1, shovel: 1 }, claimed: {}, gemV: 1, gems: 14 };
    if (S2) Object.assign(shop, { s2: 1, s2o: [1, 2, 3, 4] });
    const results = S2 ? [] : Array.from({ length: 24 }, (_, i) => ({ id: 'r' + i, student_id: 'p1', lesson_num: i + 1, score: 92, comp: 33, spell: 32, gram: 27, writ: 45, minutes: 25, details: {}, completed_at: new Date(Date.now() - (60 - i) * 864e5).toISOString() }));
    return { teacher: 'demo', students: [{ id: 'p1', username: 'demo', display_name: 'Preview', pin: '1234', current_lesson: S2 ? 1 : 63, total_score: 0, state: null, created_at: now, shop }],
      results, sessions: [{ id: 's1', student_id: 'p1', signed_in_at: now, last_seen_at: now }], tokens: { t1: { student_id: 'p1', session_id: 's1' } } };
  }
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
  if (!d || !d.tokens.t1) { d = fresh(); localStorage.setItem(KEY, JSON.stringify(d)); }
  sessionStorage.setItem('folio_token', 't1'); sessionStorage.setItem('folio_user', 'demo');
  addEventListener('DOMContentLoaded', () => {
    const cur = d.students[0].current_lesson; let n = 0;
    const bar = document.createElement('div'); bar.className = 'pv-bar';
    bar.innerHTML = '<b>Preview</b><select aria-label="Jump to a mission">' + LEN.map(([nm, c, from]) => `<optgroup label="${nm}">` + Array.from({ length: c }, (_, i) => { const v = from ? from + i : ++n; return `<option value="${v}" ${v === cur ? 'selected' : ''}>${from ? 'Mission ' + v : nm + ' ' + (i + 1)}</option>`; }).join('') + '</optgroup>').join('') + '</select>';
    document.body.prepend(bar); document.body.classList.add('pv');
    const sel = bar.querySelector('select');
    if (!S2) { const t = setInterval(() => { const L = window.FOLIO_LESSONS || {}; if (!L[120]) return; clearInterval(t); [...sel.options].forEach(o => { const x = L[o.value]; if (x) o.textContent = `${o.value}. ${x.title}`; }); }, 300); }
    sel.addEventListener('change', e => {
      const x = JSON.parse(localStorage.getItem(KEY)); x.students[0].current_lesson = +e.target.value; x.students[0].state = null;
      localStorage.setItem(KEY, JSON.stringify(x)); location.reload();
    });
  });
})();
