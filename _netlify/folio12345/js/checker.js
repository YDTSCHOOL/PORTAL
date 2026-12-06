// Folio checker: spelling comparisons, sentence comparisons, and the writing check.
(function () {
  'use strict';
  const C = window.FolioCheck = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  C.norm = s => String(s || '').replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').trim();

  function lcsOps(a, b) {
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const ops = []; let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { ops.push({ t: 'k', v: a[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: 'd', v: a[i] }); i++; }
      else { ops.push({ t: 'i', v: b[j] }); j++; }
    }
    while (i < n) ops.push({ t: 'd', v: a[i++] });
    while (j < m) ops.push({ t: 'i', v: b[j++] });
    return ops;
  }

  // Shows the student's own spelling with wrong letters marked and gaps where letters are missing.
  // It never shows the correct letters.
  C.spellDiff = (attempt, correct) => {
    const ops = lcsOps([...String(attempt).toLowerCase()], [...String(correct).toLowerCase()]);
    let html = '';
    ops.forEach((o, k) => {
      if (o.t === 'k') html += esc(o.v);
      else if (o.t === 'd') html += '<span class="bad">' + esc(o.v) + '</span>';
      else {
        const adj = (ops[k - 1] && ops[k - 1].t === 'd') || (ops[k + 1] && ops[k + 1].t === 'd');
        if (!adj) html += '<span class="gap" aria-label="missing letter"></span>';
      }
    });
    return html;
  };

  // Marks the words in the student's sentence that do not match the closest correct answer.
  C.wordDiff = (attempt, answers) => {
    const a = C.norm(attempt).split(' ');
    let best = null;
    answers.forEach(ans => {
      const ops = lcsOps(a, C.norm(ans).split(' '));
      const keep = ops.filter(o => o.t === 'k').length;
      if (!best || keep > best.keep) best = { ops, keep };
    });
    let html = '', missing = 0;
    best.ops.forEach(o => {
      if (o.t === 'k') html += esc(o.v) + ' ';
      else if (o.t === 'd') html += '<span class="bad">' + esc(o.v) + '</span> ';
      else missing++;
    });
    return { html: html.trim(), missing };
  };

  function lev(a, b) {
    const m = a.length, n = b.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }

  // Finds a lesson word that the student probably meant but misspelled.
  function nearListWord(w, list) {
    if (w.length < 4 || list.includes(w)) return null;
    for (const L of list) {
      if (L.length < 5 || L.includes(' ')) continue;
      if (w.length > L.length && w.startsWith(L.slice(0, Math.max(4, L.length - 2)))) continue; // a longer form like "pressures"
      if (L.startsWith(w) || w[0] !== L[0]) continue;
      const d = lev(w, L), thr = L.length >= 7 ? 2 : 1;
      if (d > 0 && d <= thr) return L;
    }
    return null;
  }

  const COMMON = {
    alot: 'a lot', recieve: 'receive', recieved: 'received', beleive: 'believe', beleived: 'believed', definately: 'definitely', definatly: 'definitely',
    seperate: 'separate', seperated: 'separated', untill: 'until', becuase: 'because', becasue: 'because', beacuse: 'because', thier: 'their', wierd: 'weird',
    occured: 'occurred', occurence: 'occurrence', goverment: 'government', enviroment: 'environment', tommorow: 'tomorrow', tomorow: 'tomorrow',
    wich: 'which', realy: 'really', finaly: 'finally', begining: 'beginning', freind: 'friend', freinds: 'friends', truely: 'truly', arguement: 'argument',
    acheive: 'achieve', acheived: 'achieved', neccessary: 'necessary', necesary: 'necessary', sucess: 'success', succesful: 'successful', sucessful: 'successful',
    accross: 'across', allready: 'already', alright: 'all right', basicly: 'basically', calender: 'calendar', comming: 'coming', completly: 'completely',
    diffrent: 'different', dissapear: 'disappear', dissapeared: 'disappeared', embarass: 'embarrass', exept: 'except', excercise: 'exercise', experiance: 'experience',
    familar: 'familiar', foward: 'forward', garantee: 'guarantee', gaurd: 'guard', happend: 'happened', imediately: 'immediately', immediatly: 'immediately',
    independant: 'independent', intrested: 'interested', knowlege: 'knowledge', libary: 'library', mispell: 'misspell', noticable: 'noticeable', ocasion: 'occasion',
    peice: 'piece', persue: 'pursue', posession: 'possession', prefered: 'preferred', probly: 'probably', probally: 'probably', publically: 'publicly',
    reccomend: 'recommend', recomend: 'recommend', rember: 'remember', remeber: 'remember', resturant: 'restaurant', rythm: 'rhythm', sieze: 'seize',
    similiar: 'similar', strenght: 'strength', suprise: 'surprise', suprised: 'surprised', supprised: 'surprised', togather: 'together', tounge: 'tongue',
    truley: 'truly', unforseen: 'unforeseen', wether: 'whether', whitch: 'which', writting: 'writing', alittle: 'a little', infront: 'in front',
    everytime: 'every time', thru: 'through', becomeing: 'becoming', hieght: 'height', wieght: 'weight', biulding: 'building', buisness: 'business', busness: 'business',
    beautifull: 'beautiful', carefull: 'careful', successfull: 'successful', helpfull: 'helpful', usefull: 'useful', dosent: "doesn't", didnt: "didn't",
    dont: "don't", doesnt: "doesn't", isnt: "isn't", wasnt: "wasn't", werent: "weren't", couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't",
    havent: "haven't", hasnt: "hasn't", hadnt: "hadn't", arent: "aren't", im: "I'm", ive: "I've", thats: "that's", theyre: "they're", youre: "you're (or your)",
    whats: "what's", theres: "there's", ect: 'etc.', alway: 'always', explaination: 'explanation', pronounciation: 'pronunciation', maintainance: 'maintenance',
    temprature: 'temperature', tempature: 'temperature', interupt: 'interrupt', mountian: 'mountain', mountians: 'mountains', captian: 'captain', certian: 'certain',
    distroy: 'destroy', distroyed: 'destroyed', disapointed: 'disappointed', importent: 'important', diffcult: 'difficult', dificult: 'difficult',
    enought: 'enough', enuf: 'enough', thougth: 'thought', throught: 'through', brang: 'brought', brung: 'brought', payed: 'paid', alond: 'along', stoped: 'stopped', droped: 'dropped', steped: 'stepped', runing: 'running', swiming: 'swimming', geting: 'getting', planing: 'planning', shiped: 'shipped'
  };

  C.checkWriting = (text, opts) => {
    opts = opts || {};
    const issues = [];
    const t = String(text || '');
    const reveal = !!opts.reveal;
    const list = (opts.list || []).map(x => String(x).toLowerCase());
    const words = t.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
    const paras = t.split(/\n+/).map(p => p.trim()).filter(Boolean);

    paras.forEach(p => {
      const sents = p.split(/(?<=[.!?]["\u201D')\]]?)\s+/).filter(Boolean);
      sents.forEach((s, si) => {
        const parts = s.split(/\s+/);
        const preview = parts.slice(0, 5).join(' ');
        const first = s.replace(/^[^A-Za-z0-9]+/, '').charAt(0);
        if (first >= 'a' && first <= 'z') issues.push({ kind: 'Capital letter', msg: `Start this sentence with a capital letter: \u201C${preview}\u2026\u201D` });
        const sw = (s.match(/[A-Za-z']+/g) || []).length;
        if (sw > 45) issues.push({ kind: 'Run-on', msg: `This sentence is ${sw} words long. Break it into shorter sentences: \u201C${preview}\u2026\u201D` });
        if (si === sents.length - 1 && !/[.!?]["\u201D')\]]?$/.test(s)) issues.push({ kind: 'End mark', msg: `End this sentence with a period, question mark, or exclamation point: \u201C\u2026${parts.slice(-5).join(' ')}\u201D` });
      });
    });

    if (/(^|[^A-Za-z'])i([^A-Za-z']|$)/.test(t)) issues.push({ kind: 'Capital letter', msg: 'When you write about yourself, the word \u201CI\u201D is always a capital letter.' });

    const lower = words.map(w => w.toLowerCase());
    const seen = new Set();
    for (let k = 1; k < lower.length; k++) {
      if (lower[k] === lower[k - 1] && !['had', 'that'].includes(lower[k]) && !seen.has('rep:' + lower[k])) {
        seen.add('rep:' + lower[k]);
        issues.push({ kind: 'Repeated word', msg: `\u201C${words[k]} ${words[k]}\u201D: the same word is typed twice in a row.` });
      }
    }

    (t.match(/\b[Aa]\s+[AEIOaeio][a-z]+/g) || []).forEach(m => {
      const w = m.split(/\s+/)[1];
      if (/^(one|once|eu|uni|use)/i.test(w)) return;
      issues.push({ kind: 'Grammar', msg: reveal ? `\u201C${m}\u201D should be \u201Can ${w}.\u201D` : `\u201C${m}\u201D: use \u201Can\u201D before a word that starts with a vowel sound.` });
    });

    (t.match(/\b(could|should|would|must|might)\s+of\b/gi) || []).forEach(m => {
      issues.push({ kind: 'Grammar', msg: reveal ? `\u201C${m}\u201D should be \u201C${m.split(/\s+/)[0]} have.\u201D` : `\u201C${m}\u201D is not correct. Say it slowly: what word do you really mean after \u201C${m.split(/\s+/)[0]}\u201D?` });
    });

    lower.forEach((w, k) => {
      if (seen.has(w)) return;
      let fix = Object.prototype.hasOwnProperty.call(COMMON, w) ? COMMON[w] : null;
      let fromList = false;
      if (!fix) { fix = nearListWord(w, list); fromList = !!fix; }
      if (fix) {
        seen.add(w);
        issues.push({ kind: 'Spelling', msg: reveal
          ? `\u201C${words[k]}\u201D is misspelled. The correct spelling is \u201C${fix}.\u201D`
          : `\u201C${words[k]}\u201D is misspelled. Fix the spelling.${fromList ? ' It is one of this lesson\u2019s words.' : ''}` });
      }
    });

    return { wordCount: words.length, issues };
  };

  C.wordCount = text => (String(text || '').match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []).length;
})();
