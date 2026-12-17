// Folio read-aloud.
// Folio 5 first plays recorded clips (audio/, natural voice, every sentence of every lesson) when a line has them
// and the student has not picked a live voice; everything below is the live voice used otherwise.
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
  const MODE_KEY = 'folio_read_mode', VOICE_KEY = 'folio_voice';
  let voices = [], voice = null, bad = new Set(), keep = [], key = null, guard = null, watchdog = null;
  let wanted = '';   // the voice the student picked (by name), if any

  function getMode() { try { return localStorage.getItem(MODE_KEY) || ''; } catch (e) { return ''; } }
  function setMode(m) { try { localStorage.setItem(MODE_KEY, m); } catch (e) { /* ignore */ } }
  try { wanted = localStorage.getItem(VOICE_KEY) || ''; } catch (e) { /* ignore */ }

  function loadVoices() {
    if (!hasTTS) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
    voice = pickVoice();
  }
  // How natural a voice sounds. Natural and online voices sound like a person;
  // the old built-in voices (eSpeak and similar) sound like a robot.
  function score(v) {
    const n = (v.name || '') + ' ' + (v.voiceURI || '');
    let s = 0;
    if (/natural|neural|online|enhanced|premium|wavenet|studio/i.test(n)) s += 100;
    if (/^Google (US|UK) English/i.test(v.name || '')) s += 80;
    if (/samantha|aria|jenny|ava|allison|emma|andrew|brian|michelle|ana\b|guy|libby|sonia|serena|karen|daniel|moira|tessa/i.test(n)) s += 60;
    if (/espeak|robot|novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/i.test(n)) s -= 200;
    if (/en[-_]us/i.test(v.lang || '')) s += 10; else if (/en[-_](gb|au|ca|ie)/i.test(v.lang || '')) s += 5;
    if (v.default) s += 2;
    return s;
  }
  function english() {
    return voices.filter(v => /^en([-_]|$)/i.test(v.lang || '') && !bad.has(v.voiceURI || v.name));
  }
  function pickVoice() {
    const en = english();
    const mine = wanted && en.find(v => v.name === wanted);
    if (mine) return mine;
    return en.slice().sort((a, b) => score(b) - score(a))[0] || null;
  }
  // Voices often show up a moment after the page opens; wait a little for them instead of giving up.
  function whenVoices(ms) {
    return new Promise(res => {
      if (!hasTTS) { res(); return; }
      loadVoices();
      if (voices.length) { res(); return; }
      let done = false;
      const fin = () => { if (done) return; done = true; loadVoices(); res(); };
      try { synth.addEventListener('voiceschanged', fin, { once: true }); } catch (e) { /* ignore */ }
      const t0 = Date.now(), poll = setInterval(() => { try { if ((synth.getVoices() || []).length || Date.now() - t0 > ms) { clearInterval(poll); fin(); } } catch (e) { clearInterval(poll); fin(); } }, 50);
    });
  }
  if (hasTTS) {
    loadVoices();
    try { synth.addEventListener('voiceschanged', loadVoices); } catch (e) { synth.onvoiceschanged = loadVoices; }
    // Wake the speech engine up on the first tap, so the first reading starts right away.
    let warmed = false;
    const warm = () => {
      if (warmed) return; warmed = true;
      loadVoices();
      if (key !== null) return;
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; if (voice) { u.voice = voice; u.lang = voice.lang; } synth.speak(u); } catch (e) { /* ignore */ }
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, warm, { once: true, capture: true, passive: true }));
  }

  // Short pieces are far more reliable than one long one (and the audio files allow at most 200 letters).
  // rawPieces: the sentence pieces (the recorded clips are named after these).
  function rawPieces(text) {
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
  function pieces(text) {
    const out = rawPieces(text);
    // A short first piece starts speaking sooner.
    if (out.length && out[0].length > 70) {
      const f = out[0], i = f.indexOf(', ', 25);
      if (i > 0 && i < f.length - 15) out.splice(0, 1, f.slice(0, i + 1), f.slice(i + 2));
    }
    return out;
  }

  // ---------- recorded clips (Folio 5) ----------
  // audio/index.js sets window.FOLIO_AUDIO = { base: 'audio/', ext: '.ogg', keys: 'k1,k2,...' }.
  // Each clip is named after its piece of text (a 53-bit hash in base 36), so a changed sentence simply has no clip.
  function clipKey(text) {
    const s = String(text).replace(/\s+/g, ' ').trim();
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  let clipSet = null, clipBase = 'audio/', clipExt = '.ogg', clipPlayer = null;
  function clips() {
    if (clipSet) return clipSet;
    const A = window.FOLIO_AUDIO;
    if (!A || !A.keys) return null;
    clipSet = new Set(String(A.keys).split(','));
    clipBase = A.base || clipBase; clipExt = A.ext || clipExt;
    return clipSet;
  }
  // Clips are used unless he picked a live voice in the voice chooser.
  const clipsOn = () => hasAudio && !wanted && !!clips();
  const clipUrl = k => clipBase + k.slice(0, 2) + '/' + k + clipExt;
  // Clips loaded early are kept, so they play at once without being fetched again.
  const cache = new Map();
  function loaded(url) {
    let a = cache.get(url);
    if (!a) {
      a = new Audio(); a.preload = 'auto'; a.src = url; cache.set(url, a);
      if (cache.size > 40) cache.delete(cache.keys().next().value);
    }
    return a;
  }
  // The pieces of one part, with their clips when every piece of the part has one.
  function partPieces(text) {
    if (clipsOn()) {
      const raw = rawPieces(text), set = clips();
      if (raw.length && raw.every(t => set.has(clipKey(t)))) return raw.map(t => ({ t, k: clipKey(t) }));
    }
    return pieces(text).map(t => ({ t, k: null }));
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
    if (clipPlayer) {
      clipPlayer.onplaying = clipPlayer.onended = clipPlayer.onerror = null;
      try { clipPlayer.pause(); clipPlayer.currentTime = 0; } catch (e) { /* ignore */ }
      clipPlayer = null;
    }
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
      u.rate = J.opts.rate || (v && score(v) >= 60 ? 0.97 : 0.92); u.pitch = 1; u.volume = 1;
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
    // Nothing started in time: this way is not working here. Online voices get a little longer.
    guard = setTimeout(() => {
      if (!J.alive || run !== J.run || J.started) return;
      fail();
    }, v && !v.localService ? 4000 : 2500);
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

  // ---------- way 0: recorded clips ----------
  function runClips(J, list, from, fail) {
    const run = ++J.run;
    let n = from;
    const next = () => {
      if (!J.alive || run !== J.run) return;
      if (n >= list.length) { J.finish(); return; }
      const item = list[n];
      if (!item.k) { fail(); return; }                 // a part with no clips: the live voice reads from here on
      const a = loaded(clipUrl(item.k));
      clipPlayer = a;
      a.onplaying = () => { if (!J.alive || run !== J.run) return; J.at = n; J.heard = true; mark(item.el); clearTimeout(guard); };
      a.onended = () => { if (!J.alive || run !== J.run) return; cache.delete(a.src); n++; next(); };
      a.onerror = () => { if (!J.alive || run !== J.run) return; cache.delete(a.src); fail(); };
      a.playbackRate = 1; a.volume = 1; a.muted = false;
      try { a.currentTime = 0; } catch (e) { /* ignore */ }
      const p = a.play();
      if (p && p.catch) p.catch(err => { if (J.alive && run === J.run && !(err && err.name === 'AbortError')) fail(); });
      // Load the next two clips now so they follow with no gap.
      for (let m = n + 1; m <= n + 2 && m < list.length; m++) if (list[m].k) loaded(clipUrl(list[m].k));
      clearTimeout(guard);
      guard = setTimeout(() => { if (J.alive && run === J.run && !a.currentTime) fail(); }, 5000);
    };
    next();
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
      partPieces(text).forEach(x => list.push({ t: x.t, k: x.k, el }));
    });
    if (!list.length) return false;
    const J = job = { alive: true, run: 0, started: false, heard: false, at: 0, opts: opts || {} };
    J.finish = () => { if (!J.alive) return; J.alive = false; job = null; clearTimers(); keep = []; unmark(); setKey(null); };
    setKey(k);

    // The ways to try, starting with the one that worked last time on this Chromebook.
    const all = {
      clips: (from, fail) => runClips(J, list, from, fail),
      tts: (from, fail) => runTTS(J, list, from, true, fail),
      audio: (from, fail) => runAudio(J, list, from, fail),
      'tts-default': (from, fail) => runTTS(J, list, from, false, fail)
    };
    let order = ['tts', 'audio', 'tts-default'];
    const last = getMode();
    // A natural voice on this Chromebook always goes first; otherwise start with what worked last time.
    if (!(voice && score(voice) >= 60) && all[last]) order = [last].concat(order.filter(x => x !== last));
    if (list[0].k) order = ['clips'].concat(order);   // recorded clips go first when the reading starts with one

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
      const fail = () => {                      // each way can give up only once
        if (used) return; used = true;
        // Clips reached a part without clips: the live voice goes on from that part.
        if (way === 'clips' && J.heard && list[J.at + 1] && !list[J.at + 1].k) J.at++;
        tryNext();
      };
      // Keep going from the piece that was being read, not from the start.
      // The first way starts at once; a fallback waits a moment so the old one can stop.
      if (step === 1) all[way](J.at, fail);
      else setTimeout(() => { if (J.alive) all[way](J.at, fail); }, 150);
    };
    if (hasTTS && !voices.length && !list[0].k) whenVoices(1200).then(() => { if (J.alive) tryNext(); });
    else tryNext();
    return true;
  }

  // ---------- choosing a voice ----------
  // English voices on this Chromebook, most natural first.
  function list() {
    loadVoices();
    return english().slice().sort((a, b) => score(b) - score(a)).map(v => ({
      name: v.name, lang: v.lang, natural: score(v) >= 60, online: !v.localService,
      label: v.name.replace(/^(Microsoft|Google|Chrome OS|Apple)\s+/i, '').replace(/\s*\((Natural|Online)\)/gi, '').replace(/\s+-\s+English.*$/i, '')
    }));
  }
  function setVoice(name) {
    wanted = name || '';
    try { if (wanted) localStorage.setItem(VOICE_KEY, wanted); else localStorage.removeItem(VOICE_KEY); } catch (e) { /* ignore */ }
    try { localStorage.removeItem(MODE_KEY); } catch (e) { /* ignore */ }
    bad.delete(wanted); loadVoices();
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
    let warmed = false;
    document.querySelectorAll('[data-say="' + k + '"]').forEach(b => {
      if (b._sayWired) return; b._sayWired = true;
      // Load the first clips before the tap, so the reading starts at once.
      if (!warmed && clipsOn()) {
        warmed = true;
        setTimeout(() => { try { const ps = getParts() || []; const first = ps.length ? partPieces(typeof ps[0] === 'string' ? ps[0] : ps[0].text) : []; first.slice(0, 2).forEach(x => { if (x.k) loaded(clipUrl(x.k)); }); } catch (e) { /* ignore */ } }, 300);
      }
      b.addEventListener('click', e => {
        e.stopPropagation();
        if (key === k) { stop(); return; }
        say(k, getParts(), opts);
      });
    });
  }

  window.FolioSpeak = { ok, say, stop, button, wire, active: () => key, mode: getMode, voiceName: () => (voice ? voice.name : 'default'),
    voices: list, setVoice, wanted: () => wanted, whenVoices: () => whenVoices(1500),
    recorded: () => hasAudio && !!clips(), clipPieces: rawPieces, clipKey };
})();
