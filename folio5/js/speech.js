// Folio read-aloud.
// Tries, in order, until one of them is actually heard:
//   1. the Chromebook's built-in speech voice (best voice it can find)
//   2. a spoken audio file streamed from the internet (works even when the
//      Chromebook has no working speech voice, which is common on school-managed
//      Chromebooks where the speech add-on is turned off or blocked)
//   3. the Chromebook's default speech voice
// Whatever worked is remembered on that Chromebook, so the next tap starts
// straight away with the way that works. If nothing can be heard, a short
// message tells the student to check that the sound is on.
// Any button with data-say="key" shows "Stop" while it is reading, and the
// reading stops by itself when that button leaves the screen.
(function () {
  'use strict';
  const hasTTS = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const hasAudio = typeof window.Audio === 'function';
  const ok = hasTTS || hasAudio;
  const synth = hasTTS ? window.speechSynthesis : null;
  const MODE_KEY = 'folio_read_mode';
  let voices = [], voice = null, bad = new Set(), keep = [], key = null, guard = null, watchdog = null;

  function getMode() { try { return localStorage.getItem(MODE_KEY) || ''; } catch (e) { return ''; } }
  function setMode(m) { try { localStorage.setItem(MODE_KEY, m); } catch (e) { /* ignore */ } }

  function loadVoices() {
    if (!hasTTS) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    voice = pickVoice();
  }
  function pickVoice() {
    const en = voices.filter(v => /^en([-_]|$)/i.test(v.lang || '') && !bad.has(v.voiceURI || v.name));
    const us = v => /en[-_]us/i.test(v.lang);
    return en.find(v => v.localService && us(v)) || en.find(v => v.localService) || en.find(us) || en[0] || null;
  }
  if (hasTTS) {
    loadVoices();
    try { synth.addEventListener('voiceschanged', loadVoices); } catch (e) { synth.onvoiceschanged = loadVoices; }
  }

  // Short pieces are far more reliable than one long one (and the audio files allow at most 200 letters).
  function pieces(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    const out = [];
    const safe = t.replace(/\b(Mr|Mrs|Ms|Dr|St|Mt|Jr|Sr|vs)\./g, '$1\u2024').replace(/\b([A-Z])\.(?=[A-Z]?\.?\s*[a-zA-Z,])/g, '$1\u2024');
    (safe.match(/[^.!?;:]+[.!?;:]*["”’)]*\s*/g) || [t]).forEach(s => {
      s = s.replace(/\u2024/g, '.').trim(); if (!s) return;
      while (s.length > 180) { let i = s.lastIndexOf(' ', 180); if (i < 40) i = 180; out.push(s.slice(0, i)); s = s.slice(i).trim(); }
      if (s) out.push(s);
    });
    return out;
  }

  // ---------- small message when nothing can be heard ----------
  function notice(text) {
    let el = document.getElementById('say-notice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'say-notice';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;max-width:90vw;' +
        'background:#16202A;color:#fff;font:500 15px Lexend,Arial,sans-serif;padding:12px 18px;border-radius:12px;' +
        'box-shadow:0 6px 24px rgba(0,0,0,.35);text-align:center;cursor:pointer';
      el.addEventListener('click', () => { el.style.display = 'none'; });
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.display = 'block';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.display = 'none'; }, 7000);
  }

  // ---------- shared state ----------
  const player = hasAudio ? new Audio() : null;
  let job = null;
  function clearTimers() { clearTimeout(guard); clearTimeout(watchdog); guard = watchdog = null; }
  function setKey(k) { key = k; refresh(); }
  function unmark() { document.querySelectorAll('.say-now').forEach(el => el.classList.remove('say-now')); }
  function mark(el) {
    unmark();
    if (el) { el.classList.add('say-now'); try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* ignore */ } }
  }
  function silence() {
    if (hasTTS) { try { synth.cancel(); } catch (e) { /* ignore */ } }
    if (player) {
      player.onplaying = player.onended = player.onerror = null;
      try { player.pause(); } catch (e) { /* ignore */ }
    }
  }
  function stop() {
    if (job) job.alive = false;
    job = null; clearTimers(); keep = []; unmark();
    silence();
    setKey(null);
  }

  // ---------- way 1 and 3: the Chromebook's speech voice ----------
  function runTTS(J, list, from, useVoice, fail) {
    if (!hasTTS) { fail(); return; }
    if (!voices.length) loadVoices();
    const v = useVoice ? voice : null;
    if (useVoice && !v) { fail(); return; }      // no voice to pick from: go on to the next way
    const run = ++J.run;
    J.started = false; keep = [];
    for (let n = from; n < list.length; n++) {
      const item = list[n], u = new SpeechSynthesisUtterance(item.t);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.rate = J.opts.rate || 0.9; u.pitch = 1; u.volume = 1;
      u.onstart = () => {
        if (!J.alive || run !== J.run) return;
        J.started = true; J.at = n; J.heard = true; mark(item.el);
        if (n === from) setMode(useVoice ? 'tts' : 'tts-default');
        clearTimeout(watchdog);
      };
      u.onend = () => {
        if (!J.alive || run !== J.run) return;
        if (n === list.length - 1) J.finish();
        else armWatchdog(J, run, fail);
      };
      u.onerror = e => {
        if (!J.alive || run !== J.run) return;
        const why = e && e.error;
        if (why === 'interrupted' || why === 'canceled') return;
        if (useVoice && v) bad.add(v.voiceURI || v.name);
        fail();
      };
      keep.push(u);
      try { synth.speak(u); } catch (e) { fail(); return; }
    }
    clearTimeout(guard);
    // Nothing started within 3 seconds: this way is not working here.
    guard = setTimeout(() => {
      if (!J.alive || run !== J.run || J.started) return;
      fail();
    }, 3000);
  }
  // Between pieces: if the next piece never starts, Chrome has stalled.
  function armWatchdog(J, run, fail) {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      if (!J.alive || run !== J.run) return;
      try { if (synth.speaking && !synth.paused) return; } catch (e) { /* ignore */ }
      fail();
    }, 4000);
  }

  // ---------- way 2: spoken audio from the internet ----------
  function audioUrl(t) {
    return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=' + encodeURIComponent(t);
  }
  function runAudio(J, list, from, fail) {
    if (!player || (navigator.onLine === false)) { fail(); return; }
    const run = ++J.run;
    let n = from, started = false;
    const next = () => {
      if (!J.alive || run !== J.run) return;
      if (n >= list.length) { J.finish(); return; }
      const item = list[n];
      player.onplaying = () => {
        if (!J.alive || run !== J.run) return;
        if (!started) { started = true; setMode('audio'); }
        J.at = n; J.heard = true; mark(item.el);
        clearTimeout(guard);
      };
      player.onended = () => { if (!J.alive || run !== J.run) return; n++; next(); };
      player.onerror = () => { if (!J.alive || run !== J.run) return; fail(); };
      player.src = audioUrl(item.t);
      player.playbackRate = (J.opts.rate || 0.9) < 0.95 ? 0.95 : 1;
      player.volume = 1;
      player.muted = false;
      const p = player.play();
      if (p && p.catch) p.catch(() => { if (J.alive && run === J.run) fail(); });
      // Fetch the next piece early so there is no gap.
      if (n + 1 < list.length) { try { const pre = new Audio(); pre.preload = 'auto'; pre.src = audioUrl(list[n + 1].t); } catch (e) { /* ignore */ } }
      clearTimeout(guard);
      guard = setTimeout(() => { if (J.alive && run === J.run && !player.currentTime) fail(); }, 6000);
    };
    next();
  }

  // parts: an array of strings, or of { text, el } (el gets highlighted while it is read).
  function say(k, parts, opts) {
    if (!ok) return false;
    stop();
    const list = [];
    (parts || []).forEach(p => {
      const text = typeof p === 'string' ? p : p && p.text, el = p && p.el;
      pieces(text).forEach(t => list.push({ t, el }));
    });
    if (!list.length) return false;
    const J = job = { alive: true, run: 0, started: false, heard: false, at: 0, opts: opts || {} };
    J.finish = () => { if (!J.alive) return; J.alive = false; job = null; clearTimers(); keep = []; unmark(); setKey(null); };
    setKey(k);

    // The ways to try, starting with the one that worked last time on this Chromebook.
    const all = {
      tts: (from, fail) => runTTS(J, list, from, true, fail),
      audio: (from, fail) => runAudio(J, list, from, fail),
      'tts-default': (from, fail) => runTTS(J, list, from, false, fail)
    };
    let order = ['tts', 'audio', 'tts-default'];
    const last = getMode();
    if (all[last]) order = [last].concat(order.filter(x => x !== last));

    let step = 0;
    const tryNext = () => {
      if (!J.alive) return;
      clearTimers();
      silence();
      if (step >= order.length) {
        J.finish();
        notice(J.heard
          ? 'The reading stopped. Tap 🔊 to try again.'
          : '🔇 No sound came out. Check that the Chromebook volume is up and not on mute, then tap 🔊 again.');
        return;
      }
      const way = order[step++];
      let used = false;
      const fail = () => { if (used) return; used = true; tryNext(); };   // each way can give up only once
      // Keep going from the piece that was being read, not from the start.
      setTimeout(() => { if (J.alive) all[way](J.at, fail); }, 180);
    };
    tryNext();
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

  window.FolioSpeak = { ok, say, stop, button, wire, active: () => key, mode: getMode, voiceName: () => (voice ? voice.name : 'default') };
})();
