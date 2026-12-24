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

  /* ---------- the writing coach: free, runs on the Chromebook, sends nothing anywhere ----------
     YDTW.coach(text,{prompt, reading, topic}) -> [{k, msg, hold}]
     hold tips ask for one better try (two if it looks off topic). After that the answer goes through, because rules can be wrong and only a person can judge an idea.
     The others are small fixes shown next to the accepted answer. */
  var DULL = new Set("think thing things really good nice bad people person make made makes know knew want wanted feel feels felt going went come came said says tell told like liked likes lot much many some time times day days way ways would could should because also still even ever never always something someone anything everything everyone first last next back around again little maybe reason answer question write story text example shows show showed proves prove important different same better best great happy sad fun cool help helped your mine being doing does done took take gets getting got give gave look looked seen seem seems kind sort part into were with that this them they then than have what when where which while about after before other another only over very well just".split(" "));
  function stem(w) { w = w.replace(/(ings|ing|edly|ed|ies|es|s|ly|ers|er|ment|ness)$/, ""); return w.replace(/(.)\1$/, "$1").replace(/[ey]$/, "").slice(0, 7); }
  function content(s) { var o = new Set(); toks(s).forEach(function (t) { var w = bare(t); if (w.length > 3 && !STOP.has(w) && !DULL.has(w)) o.add(stem(w)); }); return o; }
  function plain(x) { return typeof x === "string" ? x.replace(/<[^>]+>/g, " ") : x ? JSON.stringify(x).replace(/<[^>]+>/g, " ").replace(/\\[nrt"]/g, " ") : ""; }
  function coach(text, o) {
    o = o || {}; build(); text = String(text || "").trim(); var tips = [], add = function (k, msg, hold) { tips.push({ k: k, msg: msg, hold: !!hold }); };
    if (!text) return tips;
    var pr = plain(o.prompt), rd = plain(o.reading), mine = content(text), pSet = content(pr), rSet = content(rd), hits = 0, fresh = 0;
    mine.forEach(function (w) { if (rSet.has(w) || pSet.has(w)) hits++; if (rSet.has(w) && !pSet.has(w)) fresh++; });
    var own = /\b(if you|you were|would you|have you|you ever|your own|your (life|family|friend)|do you think|predict|imagine|pretend|wonder|a time|someone could|besides)\b/i.test(pr);   // his own idea: any honest answer can be right
    var off = o.topic !== false && !own && rSet.size > 25 && mine.size >= 4 && hits <= (mine.size >= 9 ? 1 : 0);
    if (o.must && o.must.length && !o.must.some(function (m) { return text.toLowerCase().indexOf(String(m).toLowerCase()) >= 0; })) off = true;
    if (off) add("topic", "This doesn't seem to answer the question. Read the question again and write about what it asks.", true);
    else {
      // copied: a long run of the reading, word for word, that makes up most of the answer
      var A = toks(text.replace(/["\u201c][^"\u201d]*["\u201d]/g, " ")).map(bare), Rr = " " + toks(rd).map(bare).join(" ") + " ", run = 0, i = 0, n;
      while (i < A.length) { n = 0; while (i + n < A.length && Rr.indexOf(" " + A.slice(i, i + n + 1).join(" ") + " ") >= 0) n++; if (n >= 8) run += n; i += Math.max(1, n); }
      if (run >= 8 && run / A.length > 0.55) add("copied", "Most of this is copied from the reading. Say it in your own words, then tell what it shows.", true);
      if (o.proof !== false && !own && rSet.size > 25 && /\b(why|how|explain|describe|prove|evidence|what does|what did|tell)\b/i.test(pr) && !fresh) add("proof", "Add one detail from the reading: a name, a thing that happened, or something someone did.", true);
      if (A.length < 15 && /\b(why|explain|reason)\b/i.test(pr) && !/\b(because|becuz|becaus|becose|cause|since|so|therefore|that'?s why|this shows|shows|proves|means|reason|to (help|show|keep|make|get|protect|save)|in order|wanted to|if)\b/i.test(text)) add("why", "The question asks why. Tell the reason. \u201cBecause\u201d can help you start.", true);
    }
    if (/\b(because|and|but|so|the|a|an|to|of|with|since|if|that|or|for|my|his|their)[\s.!?,]*$/i.test(text) && !/\b(so|that|to|for|with|his|of) *[.!?]$/i.test(text)) add("end", "Your last sentence stops in the middle. Finish the thought.", true);
    // small fixes
    if (/(^|\s)i(\s|'|$)/.test(text)) add("i", "Write \u201cI\u201d with a capital letter.");
    if (/^[a-z]/.test(text) || /[.!?]\s+[a-z]/.test(text.replace(/\b([a-z]\.)+|\b(mr|mrs|dr|st|vs)\./gi, ""))) add("cap", "Start each sentence with a capital letter.");
    if (!/[.!?]["'\u201d\u2019)]*$/.test(text)) add("stop", "End your last sentence with a period.");
    if (text.split(/[.!?;\n]+/).some(function (x) { return toks(x).length > 45; })) add("long", "One sentence is very long. Break it into two or three.");
    if (D) { var ctx = new Set(toks(pr + " " + rd).map(bare)), sp = [];
      toks(text).forEach(function (t) { var w = bare(t); if (w.length > 3 && /^[a-z]/.test(t) && !/\d|'/.test(t) && !ctx.has(w) && !known(w) && near(w) && sp.indexOf(w) < 0) sp.push(w); });
      if (sp.length) add("spell", "Check the spelling of " + sp.slice(0, 4).map(function (x) { return "\u201c" + x + "\u201d"; }).join(", ") + "."); }
    return tips;
  }
  // html for a list of tips; only fixed messages and his own plain-letter words go in, and those are escaped
  function list(tips) { return tips.length ? "<ul style=\"margin:.4em 0 0;padding-left:1.2em\">" + tips.map(function (t) { return "<li>" + t.msg.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</li>"; }).join("") + "</ul>" : ""; }
  // the usual flow: the first try may be held once for a better one
  function step(text, o, mem) { var t = coach(text, o), h = t.filter(function (x) { return x.hold; }); if (h.length && (mem.held || 0) < (h[0].k === "topic" ? 2 : 1)) { mem.held = (mem.held || 0) + 1; return { hold: true, html: list(h.slice(0, 2)), tips: h }; } return { hold: false, html: list(t.filter(function (x) { return !x.hold; }).slice(0, 3)), tips: t }; }
  // how many of his meaningful words connect to a text
  function overlap(a, b) { build(); var A = content(a), B = content(b), h = [], n = 0; A.forEach(function (w) { if (B.has(w)) { n++; h.push(w); } }); return { size: A.size, hits: n, words: h }; }
  return { overlap: overlap, coach: coach, step: step, check: check, ready: function () { return build(); }, mash: mash };
})();
