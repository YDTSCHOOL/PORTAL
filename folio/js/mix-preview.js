// Preview of the mixed weeks. A pretend student, saved only in this browser. It never touches real students.
(function () {
  'use strict';
  const C = window.FOLIO_CONFIG, KEY = 'folio_mix_preview2', FIRST = 63, now = new Date().toISOString();
  C.SUPABASE_URL = ''; C.DEMO_KEY = KEY; C.SEASONS = { on: false }; C.MIX = { on: true }; C.SESSION.enforce = false;
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
  if (!d || !d.tokens || !d.tokens.t1) {
    const shop = { townV: 2, town: [0, 1, 4, 5, 6, 8, 9, 10, 11, 13], spent: 300, inv: { hint: 3, fifty: 2, double: 1 }, claimed: {}, gemV: 1, gems: 14, x3: 1, road: 5, mx: FIRST };
    d = { teacher: 'demo', students: [{ id: 'p1', username: 'demo', display_name: 'Preview', pin: '1234', current_lesson: 63, total_score: 0, state: null, created_at: now, shop }],
      results: Array.from({ length: 24 }, (_, i) => ({ id: 'r' + i, student_id: 'p1', lesson_num: i + 1, score: 92, comp: 33, spell: 32, gram: 27, writ: 45, minutes: 25, details: {}, completed_at: new Date(Date.now() - (60 - i) * 864e5).toISOString() })),
      sessions: [{ id: 's1', student_id: 'p1', signed_in_at: now, last_seen_at: now }], tokens: { t1: { student_id: 'p1', session_id: 's1' } } };
    localStorage.setItem(KEY, JSON.stringify(d));
  }
  sessionStorage.setItem('folio_token', 't1'); sessionStorage.setItem('folio_user', 'demo');
  addEventListener('DOMContentLoaded', () => {
    const cur = d.students[0].current_lesson, bar = document.createElement('div'); bar.className = 'pv-bar';
    const opt = (x, i) => `<option value="${x.n}" ${x.n === cur ? 'selected' : ''}>Week ${Math.floor((x.n - FIRST) / 4) + 1}, day ${i % 4 + 1}: ${x.k.name}</option>`, P = window.Folio.mixPlan.map((x, i) => ({ n: FIRST + i, k: x.k }));
    bar.innerHTML = `<b>Preview</b><select aria-label="Jump to a day">${Array.from({ length: P.length / 4 }, (_, w) => `<optgroup label="Week ${w + 1}">${P.slice(w * 4, w * 4 + 4).map(opt).join('')}</optgroup>`).join('')}</select>`;
    document.body.prepend(bar); document.body.classList.add('pv');
    bar.querySelector('select').addEventListener('change', e => { const x = JSON.parse(localStorage.getItem(KEY)); x.students[0].current_lesson = +e.target.value; x.students[0].state = null; localStorage.setItem(KEY, JSON.stringify(x)); location.reload(); });
  });
})();
