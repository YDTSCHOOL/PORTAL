/* YDT Learning: one gibberish check for every program where students write.
   YDTW.check(text, {min, context}) -> {ok, msg, why, real}
   - Only real words count toward the minimum, so padding with "asdf jkl" never helps.
   - Honest misspellings (becuz, skool, peeple) count as real words.
   - Names and words that appear on the screen or in `context` always count.
   It cannot judge whether a real sentence is true or on topic. That is for a teacher.
   The word list is shared with Investor Academy (investor-academy/quality.js). */
window.YDTW = (function () {
  var D = null, KEYS = null, me = document.currentScript, STOP = new Set(("a an the and or but so because if then than that this these those it its is are was were be been being am i you he she we they me him us them my your his her our their to of in on at for with from by about as into over after before not no yes do does did dont didnt have has had will would can could should may might must there here what which who why how when where also very just more most some any all up out off down only too got get like when while until since said").split(" "));
  var SHORT = new Set("a i an as at am be by do go he hi if in is it me my no of oh ok on or so to up us we ax ox pa ma mr dr ms st tv vs pm uk un us ii iv co ad id re ed al jr sr".split(" "));
  var NOVOWEL = new Set("mr mrs dr st tv vs hmm shh nth pbs nyc ww wwi wwii iii pm ft lbs hrs yrs".split(" "));
  function load() {
    if (window.__IAQ_WORDS || !me) return;
    var s = document.createElement("script"); s.src = new URL("investor-academy/quality.js", me.src).href; s.async = true; document.head.appendChild(s);
  }
  load();
  function key(w) {                       // how a word sounds, roughly: becuz = because, skool = school
    w = w.replace(/^kn/, "n").replace(/^wr/, "r").replace(/^wh/, "w").replace(/sch/g, "sk").replace(/ph/g, "f").replace(/ght/g, "t").replace(/tion|sion|shun/g, "xn").replace(/ck|c(?![eiyh])|q/g, "k").replace(/c(?=[eiy])/g, "s").replace(/z/g, "s").replace(/e$/, "").replace(/(.)\1+/g, "$1");
    return w[0] + w.slice(1).replace(/[aeiouyw]+/g, "a");
  }
  function build() {
    if (D || !window.__IAQ_WORDS) return !!D;
    D = new Set(window.__IAQ_WORDS.split(" ").filter(function (w) { return w.length > 2 ? /[aeiouy]/.test(w) && !/(.)\1\1/.test(w) : SHORT.has(w); }));
    KEYS = new Set(); D.forEach(function (w) { if (w.length > 3) KEYS.add(key(w)); });
    return true;
  }
  function known(w) {
    return SHORT.has(w) || NOVOWEL.has(w) || D.has(w) || (/s$/.test(w) && D.has(w.slice(0, -1))) || (/(es|ed|ly|er)$/.test(w) && (D.has(w.slice(0, -2)) || D.has(w.slice(0, -1)))) ||
      (/ing$/.test(w) && w.length > 5 && (D.has(w.slice(0, -3)) || D.has(w.slice(0, -3) + "e") || D.has(w.slice(0, -4)))) || (/est$/.test(w) && D.has(w.slice(0, -3))) || (/ness$/.test(w) && D.has(w.slice(0, -4)));
  }
  function near(w) {                      // one slip of the finger in a longer word, or a sound-it-out spelling
    var i, j, c, AB = "abcdefghijklmnopqrstuvwxyz";
    if (w.length > 18 || !/[aeiouy]/.test(w)) return false;
    if (w.length >= 5) {
      for (i = 0; i < w.length; i++) { if (D.has(w.slice(0, i) + w.slice(i + 1))) return true; if (i < w.length - 1 && D.has(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2))) return true; }
      for (i = 0; i <= w.length; i++) for (j = 0; j < 26; j++) { c = AB[j]; if (D.has(w.slice(0, i) + c + w.slice(i)) || (i < w.length && D.has(w.slice(0, i) + c + w.slice(i + 1)))) return true; }
    }
    return w.length >= 4 && KEYS.has(key(w));
  }
  function mash(w) {                      // keys hit at random
    if (NOVOWEL.has(w)) return false;
    return (w.length > 2 && !/[aeiouy]/.test(w)) || /(.)\1\1/.test(w) || /[bcdfghjklmnpqrstvwxz]{6,}/.test(w) || /asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|werty|uiop|zxcv|xcvb|cvbn|vbnm|lkjh|fdsa|jkjk|dfdf|fjfj|sdsd/.test(w) || w.length > 22;
  }
  function toks(s) { return String(s || "").normalize("NFKC").replace(/[\u2018\u2019`]/g, "'").match(/[A-Za-z0-9$%][A-Za-z0-9$%'.,]*/g) || []; }
  function bare(t) { return t.toLowerCase().replace(/[.,']+$/, "").replace(/'(s|t|re|ve|ll|d|m)$/, "$1").replace(/'/g, ""); }
  function pageWords() { try { return document.body ? document.body.innerText : ""; } catch (e) { return ""; } }
  var no = function (why, msg, real) { return { ok: false, why: why, msg: msg, real: real || 0 }; };

  function check(text, o) {
    o = o || {}; build(); load();
    var T = [], ctx = new Set(), min = o.min || 1;
    toks(String(text || "").replace(/\b([A-Za-z])\.(?=[A-Za-z]\b)/g, "$1")).forEach(function (t) { t.split(/[.,](?=[A-Za-z])/).forEach(function (x) { if (x) T.push(x); }); });
    if (!T.length) return no("empty", "You haven't written anything yet.");
    toks(o.context).forEach(function (t) { t = bare(t); if (t.length > 1) ctx.add(t); });
    if (!o.noPage) toks(pageWords()).forEach(function (t) { t = bare(t); if (t.length > 2 && !mash(t)) ctx.add(t); });
    var real = 0, bad = [], mashed = 0, nums = 0, stops = 0, seen = {}, n = 0, names = {};
    T.forEach(function (t) {
      if (/^\$?[\d.,]+(%|st|nd|rd|th|s)?[.,]*$/i.test(t)) { nums++; return; }
      var w = bare(t); if (!w || /^[A-Z]$/.test(t)) return; n++;
      var base = w.replace(/(s|re|ve|ll|d|m|t)$/, ""), good = ctx.has(w) || (D ? known(w) || (/'/.test(t) && known(base)) : !mash(w));
      if (!good && mash(w)) { mashed++; bad.push(t); return; }
      if (!good && D) good = near(w);
      if (!good && /^[A-Z][a-z]+$/.test(t) && Object.keys(names).length < 3) { names[w] = 1; good = true; }  // a name we don't know
      if (!good) { bad.push(t); return; }
      seen[w] = (seen[w] || 0) + 1; if (STOP.has(w) || /n't$|^(i|you|he|she|it|we|they)'/i.test(t)) stops++; if (seen[w] <= Math.max(3, T.length * 0.12)) real++;
    });
    var good = n - bad.length, kinds = Object.keys(seen).length, list = bad.slice(0, 4).map(function (x) { return "\u201c" + x.slice(0, 18) + "\u201d"; }).join(", ");
    if (mashed >= 3 || (mashed && mashed / n > 0.08) || (bad.length >= 2 && bad.length / n > 0.25) || (n <= 2 && bad.length)) return no("letters", "These are not real words: " + list + ". Take them out and write a real answer. (Spelling mistakes are fine.)", real);
    if (nums > good && nums > 2) return no("numbers", "Numbers alone are not an answer. Explain what they mean.", real);
    if (good >= 8 && kinds / good < 0.42) return no("repeat", "You're using the same words over and over. Say something new in each sentence.", real);
    var phr = {}, W = T.map(bare), i, p, rep = 0;
    for (i = 0; i + 4 <= W.length; i++) { p = W.slice(i, i + 4).join(" "); if (phr[p]) rep++; phr[p] = 1; }
    if (W.length >= 12 && rep / (W.length - 3) > 0.3) return no("repeat", "You wrote the same thing more than once. Say something new in each sentence.", real);
    if (good >= 10 && stops / good < 0.16) return no("list", "That's a list of words, not sentences. Write full sentences that say something.", real);
    if (/\b(blah[\s,.]+blah|i (do not|don'?t) know what to (write|say|put|type)|just (writing|typing) (random |any )?(words|stuff|anything)|random words|need(ed)? \d+ (more )?words|word limit)\b/i.test(text)) return no("filler", "That's filler, not an answer. Tell what you really think about the question.", real);
    var count = real + Math.min(nums, Math.floor(real / 3));
    if (count < min) return no("short", "Write at least " + min + " real words. You have " + count + ".", count);
    return { ok: true, why: "", msg: "", real: count };
  }
  return { check: check, ready: function () { return build(); }, mash: mash };
})();
