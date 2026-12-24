// Folio data layer: talks to Supabase when configured, otherwise a local demo database.
(function () {
  'use strict';
  const cfg = window.FOLIO_CONFIG || {};
  const url = String(cfg.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(cfg.SUPABASE_ANON_KEY || '').trim();
  const LIVE = /^https:\/\//.test(url) && key.length > 20 && !/PASTE/i.test(url + key);

  async function liveCall(fn, args, opts) {
    let r;
    try {
      r = await fetch(url + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        keepalive: !!(opts && opts.keepalive),
        headers: Object.assign({ 'Content-Type': 'application/json', apikey: key },
          /^eyJ/.test(key) ? { Authorization: 'Bearer ' + key } : {}),
        body: JSON.stringify(args || {})
      });
    } catch (e) {
      throw new Error('No connection to the server. Check the internet connection and try again.');
    }
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!r.ok) throw new Error((data && data.message) || ('Server error ' + r.status));
    return data;
  }

  // ---------- demo database (localStorage) ----------
  const KEY = cfg.DEMO_KEY || 'folio_demo_v1';
  const now = () => new Date().toISOString();
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
  function db() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
    if (!d) {
      d = { teacher: 'demo', students: [{ id: 'demo1', username: 'demo', display_name: 'Demo Student', pin: '1234', current_lesson: 1, total_score: 0, state: null, created_at: now() }], results: [], sessions: [], tokens: {} };
      put(d);
    }
    return d;
  }
  function put(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage full or blocked */ } }
  function sid(d, t) {
    const k = d.tokens[t];
    if (!k) throw new Error('SESSION_ENDED');
    const s = d.sessions.find(x => x.id === k.session_id);
    if (s) s.last_seen_at = now();
    return k.student_id;
  }
  function payload(d, id, t) {
    const s = d.students.find(x => x.id === id);
    return {
      ok: true, token: t, name: s.display_name, current_lesson: s.current_lesson, total_score: s.total_score, state: s.state, shop: s.shop || {},
      results: d.results.filter(r => r.student_id === id).sort((a, b) => a.lesson_num - b.lesson_num)
        .map(r => ({ lesson_num: r.lesson_num, score: r.score, comp: r.comp, spell: r.spell, gram: r.gram, writ: r.writ, completed_at: r.completed_at }))
    };
  }
  function teacher(d, c) { if (c !== d.teacher) throw new Error('Teacher code is not correct.'); }
  function student(d, id) { const s = d.students.find(x => x.id === id); if (!s) throw new Error('Student not found.'); return s; }

  const demo = {
    ela_sign_in(a, d) {
      const s = d.students.find(x => x.username === String(a.p_username || '').trim().toLowerCase());
      if (!s || s.pin !== String(a.p_pin)) return { ok: false, error: 'Username or PIN is not correct.' };
      d.sessions.forEach(x => { if (x.student_id === s.id && !x.signed_out_at) x.signed_out_at = x.last_seen_at; });
      Object.keys(d.tokens).forEach(t => { if (d.tokens[t].student_id === s.id) delete d.tokens[t]; });
      const ses = { id: uid(), student_id: s.id, signed_in_at: now(), signed_out_at: null, last_seen_at: now(), device: a.p_device || '' };
      d.sessions.push(ses);
      const t = uid();
      d.tokens[t] = { student_id: s.id, session_id: ses.id };
      return payload(d, s.id, t);
    },
    ela_resume(a, d) { return payload(d, sid(d, a.p_token), a.p_token); },
    ela_ping(a, d) { sid(d, a.p_token); return { ok: true }; },
    ela_save_state(a, d) { const id = sid(d, a.p_token); student(d, id).state = a.p_state; return { ok: true }; },
    ela_complete_lesson(a, d) {
      const id = sid(d, a.p_token), s = student(d, id);
      if (a.p_lesson !== s.current_lesson) return payload(d, id, a.p_token);
      const sc = clamp(a.p_score, 0, 100);
      const r = d.results.find(x => x.student_id === id && x.lesson_num === a.p_lesson);
      const old = r ? r.score : 0;
      const rec = { student_id: id, lesson_num: a.p_lesson, score: sc, comp: a.p_comp, spell: a.p_spell, gram: a.p_gram, writ: a.p_writ, details: a.p_details, writing: a.p_writing, minutes: a.p_minutes, completed_at: now() };
      if (r) Object.assign(r, rec); else d.results.push(rec);
      s.total_score += sc - old; s.current_lesson = a.p_lesson + 1; s.state = null;
      return payload(d, id, a.p_token);
    },
    ela_shop_save(a, d) {
      const id = sid(d, a.p_token), s = student(d, id);
      const shop = a.p_shop && typeof a.p_shop === 'object' ? a.p_shop : null;
      if (!shop) throw new Error('Bad shop data.');
      const oldSpent = (s.shop && s.shop.spent) || 0, spent = Math.max(Number(shop.spent) || 0, oldSpent);
      const earned = d.results.filter(r => r.student_id === id && (r.comp || 0) + (r.spell || 0) + (r.gram || 0) === r.score).reduce((t, r) => t + (r.writ || 0), 0);
      if (spent > earned) return { ok: false, error: 'Not enough coins.', shop: s.shop || {} };
      s.shop = Object.assign({}, shop, { spent });
      return { ok: true, shop: s.shop };
    },
    ela_sign_out(a, d) {
      const k = d.tokens[a.p_token];
      if (k) { const s = d.sessions.find(x => x.id === k.session_id); if (s) { s.signed_out_at = now(); s.last_seen_at = now(); } delete d.tokens[a.p_token]; }
      return { ok: true };
    },
    ela_t_overview(a, d) {
      teacher(d, a.p_code);
      return d.students.map(s => {
        const rs = d.results.filter(r => r.student_id === s.id), ss = d.sessions.filter(x => x.student_id === s.id);
        return { id: s.id, username: s.username, display_name: s.display_name, current_lesson: s.current_lesson, total_score: s.total_score,
          lessons_done: rs.length, avg_score: rs.length ? Math.round(rs.reduce((t, r) => t + r.score, 0) / rs.length) : null,
          last_seen: ss.length ? ss.map(x => x.last_seen_at).sort().pop() : null, in_lesson: !!s.state };
      }).sort((x, y) => x.display_name.localeCompare(y.display_name));
    },
    ela_t_student(a, d) {
      teacher(d, a.p_code);
      const s = student(d, a.p_student);
      return {
        student: { id: s.id, username: s.username, display_name: s.display_name, current_lesson: s.current_lesson, total_score: s.total_score, state: s.state, created_at: s.created_at, shop: s.shop || {} },
        results: d.results.filter(r => r.student_id === s.id).sort((x, y) => x.lesson_num - y.lesson_num),
        sessions: d.sessions.filter(x => x.student_id === s.id).sort((x, y) => y.signed_in_at.localeCompare(x.signed_in_at)).slice(0, 300)
      };
    },
    ela_t_add_student(a, d) {
      teacher(d, a.p_code);
      const u = String(a.p_username || '').trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) throw new Error('Username must be 3 to 30 letters or numbers, with no spaces.');
      if (!/^\d{4,8}$/.test(String(a.p_pin || ''))) throw new Error('PIN must be 4 to 8 digits.');
      if (d.students.some(x => x.username === u)) throw new Error('That username is already taken.');
      const s = { id: uid(), username: u, display_name: String(a.p_name || '').trim() || u, pin: String(a.p_pin), current_lesson: 1, total_score: 0, state: null, created_at: now() };
      d.students.push(s);
      return { ok: true, id: s.id };
    },
    ela_t_update_student(a, d) {
      teacher(d, a.p_code);
      const s = student(d, a.p_student);
      if (a.p_name && String(a.p_name).trim()) s.display_name = String(a.p_name).trim();
      if (a.p_pin != null) { if (!/^\d{4,8}$/.test(String(a.p_pin))) throw new Error('PIN must be 4 to 8 digits.'); s.pin = String(a.p_pin); }
      if (a.p_lesson != null) { s.current_lesson = clamp(a.p_lesson, 1, 121); s.state = null; }
      return { ok: true };
    },
    ela_t_delete_student(a, d) {
      teacher(d, a.p_code);
      d.students = d.students.filter(x => x.id !== a.p_student);
      d.results = d.results.filter(x => x.student_id !== a.p_student);
      d.sessions = d.sessions.filter(x => x.student_id !== a.p_student);
      Object.keys(d.tokens).forEach(t => { if (d.tokens[t].student_id === a.p_student) delete d.tokens[t]; });
      return { ok: true };
    }
  };

  async function demoCall(fn, args) {
    const d = db();
    const f = demo[fn];
    if (!f) throw new Error('Unknown action ' + fn);
    const out = f(args || {}, d);
    put(d);
    return JSON.parse(JSON.stringify(out));
  }

  window.FolioAPI = { live: LIVE, call: (fn, args, opts) => (LIVE ? liveCall(fn, args, opts) : demoCall(fn, args)) };
})();
