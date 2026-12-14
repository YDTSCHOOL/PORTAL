// Folio read-aloud. Works around the usual Chromebook speech problems:
//  - voices that load late (or not at all until the first try)
//  - online "Google" voices that a school network blocks, so nothing is heard
//  - Chrome dropping speech that starts right after a stop
//  - Chrome cutting off long speech after about 15 seconds
// Any button with data-say="key" shows "Stop" while it is reading, and the
// reading stops by itself when that button leaves the screen.
(function () {
  'use strict';
  const ok = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const synth = ok ? window.speechSynthesis : null;
  let voices = [], voice = null, bad = new Set(), keep = [], key = null, timer = null, guard = null;

  function loadVoices() {
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    voice = pickVoice();
  }
  function pickVoice() {
    const en = voices.filter(v => /^en([-_]|$)/i.test(v.lang || '') && !bad.has(v.voiceURI || v.name));
    const us = v => /en[-_]us/i.test(v.lang);
    // Voices that live on the Chromebook itself work even when the network blocks Google's.
    return en.find(v => v.localService && us(v)) || en.find(v => v.localService) || en.find(us) || en[0] || null;
  }
  if (ok) {
    loadVoices();
    try { synth.addEventListener('voiceschanged', loadVoices); } catch (e) { synth.onvoiceschanged = loadVoices; }
  }

  // Short pieces are far more reliable than one long one.
  function pieces(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    const out = [];
    // Do not break after Mr. / St. / D.C. and the like.
    const safe = t.replace(/\b(Mr|Mrs|Ms|Dr|St|Mt|Jr|Sr|vs)\./g, '$1\u2024').replace(/\b([A-Z])\.(?=[A-Z]?\.?\s*[a-zA-Z,])/g, '$1\u2024');
    (safe.match(/[^.!?;:]+[.!?;:]*["”’)]*\s*/g) || [t]).forEach(s => {
      s = s.replace(/\u2024/g, '.').trim(); if (!s) return;
      while (s.length > 180) { let i = s.lastIndexOf(' ', 180); if (i < 40) i = 180; out.push(s.slice(0, i)); s = s.slice(i).trim(); }
      if (s) out.push(s);
    });
    return out;
  }

  function clearTimers() { clearInterval(timer); clearTimeout(guard); timer = guard = null; }
  function setKey(k) { key = k; refresh(); }
  function unmark() { document.querySelectorAll('.say-now').forEach(el => el.classList.remove('say-now')); }
  let job = null;
  function stop() {
    if (job) job.alive = false;
    job = null; clearTimers(); keep = []; unmark();
    if (ok) { try { synth.cancel(); } catch (e) { /* ignore */ } }
    setKey(null);
  }

  // parts: an array of strings, or of { text, el } (el gets highlighted while it is read).
  function say(k, parts, opts) {
    if (!ok) return false;
    opts = opts || {};
    stop();
    const list = [];
    (parts || []).forEach(p => {
      const text = typeof p === 'string' ? p : p && p.text, el = p && p.el;
      pieces(text).forEach(t => list.push({ t, el }));
    });
    if (!list.length) return false;
    const J = job = { alive: true, batch: 0, started: false, retried: false, at: 0 };
    setKey(k);

    const finish = () => { if (!J.alive) return; J.alive = false; job = null; clearTimers(); keep = []; unmark(); setKey(null); };
    // A voice failed or stayed silent: switch to another voice once, from where it stopped.
    const switchVoice = () => {
      if (!J.alive) return;
      if (J.retried) { finish(); return; }
      J.retried = true;
      if (voice) bad.add(voice.voiceURI || voice.name);
      loadVoices();
      J.batch++;
      try { synth.cancel(); } catch (x) { /* ignore */ }
      setTimeout(() => speakFrom(J.at), 200);
    };
    const speakFrom = i => {
      if (!J.alive) return;
      if (!voices.length) loadVoices();
      const b = J.batch; J.started = false; keep = [];
      for (let n = i; n < list.length; n++) {
        const item = list[n], u = new SpeechSynthesisUtterance(item.t);
        if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
        u.rate = opts.rate || 0.9; u.pitch = 1; u.volume = 1;
        u.onstart = () => {
          if (!J.alive || b !== J.batch) return;
          J.started = true; J.at = n; unmark();
          if (item.el) { item.el.classList.add('say-now'); try { item.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* ignore */ } }
        };
        u.onend = () => { if (J.alive && b === J.batch && n === list.length - 1) finish(); };
        u.onerror = e => {
          if (!J.alive || b !== J.batch) return;
          const why = e && e.error;
          if (why === 'interrupted' || why === 'canceled') return;
          switchVoice();
        };
        keep.push(u);
        synth.speak(u);
      }
      try { synth.resume(); } catch (e) { /* ignore */ }
      clearTimeout(guard);
      guard = setTimeout(() => {
        if (!J.alive || b !== J.batch || J.started) return;
        if (synth.speaking) return;      // some voices never send "start" but do speak
        switchVoice();
      }, 3500);
    };

    // Chrome can swallow speech that starts right after a cancel, so wait a moment.
    setTimeout(() => {
      if (!J.alive) return;
      speakFrom(0);
      // Keep long readings going (Chrome stops online voices after ~15 seconds) and notice when it ends.
      timer = setInterval(() => {
        if (!J.alive) { clearInterval(timer); return; }
        try {
          if (synth.paused) synth.resume();
          else if (J.started && !synth.speaking && !synth.pending) finish();
          else if (voice && !voice.localService && synth.speaking) { synth.pause(); synth.resume(); }
        } catch (e) { /* ignore */ }
      }, 5000);
    }, 160);
    return true;
  }

  // Update every read-aloud button on screen, and stop if the active one is gone.
  function refresh() {
    document.querySelectorAll('[data-say]').forEach(b => {
      const on = key !== null && b.dataset.say === key;
      b.classList.toggle('saying', on);
      const lbl = b.querySelector('.say-l');
      if (lbl) lbl.textContent = on ? 'Stop' : (b.dataset.sayLabel || 'Read to me');
      const ic = b.querySelector('.say-i');
      if (ic) ic.textContent = on ? '⏹' : '\u{1F50A}';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  let pending = false;
  const mo = new MutationObserver(() => {
    if (pending) return; pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (key !== null && !document.querySelector('[data-say="' + key.replace(/"/g, '') + '"]')) stop();
      else refresh();
    });
  });
  function watch() { const root = document.getElementById('app') || document.body; mo.observe(root, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  window.addEventListener('pagehide', stop);

  // Button HTML. label: what the button says when not reading.
  function button(k, label, cls) {
    if (!ok) return '';
    const on = key === k;
    return `<button type="button" class="btn small say ${cls || ''} ${on ? 'saying' : ''}" data-say="${k}" data-say-label="${label}" aria-pressed="${on}"><span class="say-i">${on ? '⏹' : '\u{1F50A}'}</span><span class="say-l">${on ? 'Stop' : label}</span></button>`;
  }
  // Wire a button: click reads, click again stops.
  function wire(k, getParts, opts) {
    document.querySelectorAll('[data-say="' + k + '"]').forEach(b => {
      if (b._sayWired) return; b._sayWired = true;
      b.addEventListener('click', e => {
        e.stopPropagation();
        if (key === k) { stop(); return; }
        say(k, getParts(), opts);
      });
    });
  }

  window.FolioSpeak = { ok, say, stop, button, wire, active: () => key, voiceName: () => (voice ? voice.name : 'default') };
})();
