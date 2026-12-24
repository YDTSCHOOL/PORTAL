// Preview of Folio 2.0 for the teacher. Uses a pretend student saved only in this browser. Never touches real students.
(function () {
  'use strict';
  const C = window.FOLIO_CONFIG, KEY = 'folio_s2_preview';
  C.SUPABASE_URL = ''; C.DEMO_KEY = KEY; C.SEASONS = { on: true }; C.SESSION.enforce = false;
  const LEN = [[1, 'Detective', 12], [2, 'Editor', 8], [3, 'Expedition', 12], [4, 'Debate', 8]];
  function fresh() {
    const now = new Date().toISOString();
    return { teacher: 'demo', students: [{ id: 'p1', username: 'demo', display_name: 'Preview', pin: '1234', current_lesson: 1, total_score: 0, state: null, created_at: now, shop: { s2: 1, s2o: [1, 2, 3, 4], town: [0, 1, 4], townV: 2, spent: 0, inv: { hint: 3, fifty: 2, double: 1 } } }],
      results: [], sessions: [{ id: 's1', student_id: 'p1', signed_in_at: now, last_seen_at: now }], tokens: { t1: { student_id: 'p1', session_id: 's1' } } };
  }
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
  if (!d || !d.tokens.t1) { d = fresh(); localStorage.setItem(KEY, JSON.stringify(d)); }
  sessionStorage.setItem('folio_token', 't1'); sessionStorage.setItem('folio_user', 'demo');
  addEventListener('DOMContentLoaded', () => {
    const cur = d.students[0].current_lesson; let n = 0;
    const bar = document.createElement('div'); bar.className = 'pv-bar';
    bar.innerHTML = '<b>Preview</b><select aria-label="Jump to a mission">' + LEN.map(([, nm, c]) => `<optgroup label="${nm}">` + Array.from({ length: c }, (_, i) => { n++; return `<option value="${n}" ${n === cur ? 'selected' : ''}>${nm} ${i + 1}</option>`; }).join('') + '</optgroup>').join('') + '</select>';
    document.body.prepend(bar); document.body.classList.add('pv');
    bar.querySelector('select').addEventListener('change', e => {
      const x = JSON.parse(localStorage.getItem(KEY)); x.students[0].current_lesson = +e.target.value; x.students[0].state = null;
      localStorage.setItem(KEY, JSON.stringify(x)); location.reload();
    });
  });
})();
