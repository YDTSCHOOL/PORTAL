// Lists every line the read-aloud buttons can say, split into pieces exactly the way js/speech.js
// splits them, with the clip name for each piece.
// Usage: node tools/read-aloud-lines.js > lines.tsv     (key <TAB> text, readings first)
// Keep the builders below in step with what js/app.js passes to SAY.wire().
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const noop = () => {};
const ctx = { window: {}, console, MutationObserver: class { observe() {} }, requestAnimationFrame: noop,
  document: { readyState: 'complete', addEventListener: noop, getElementById: () => null, querySelectorAll: () => [], body: {} } };
ctx.window.window = ctx.window; ctx.window.addEventListener = noop;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/shared.js'), 'utf8'), ctx, { filename: 'shared.js' });
for (let w = 1; w <= 30; w++) {
  const f = path.join(root, 'content', 'week' + String(w).padStart(2, '0') + '.js');
  if (fs.existsSync(f)) vm.runInContext('var FL = window.FL;\n' + fs.readFileSync(f, 'utf8'), ctx, { filename: f });
}
vm.runInContext(fs.readFileSync(path.join(root, 'js/speech.js'), 'utf8'), ctx, { filename: 'speech.js' });
const SAY = ctx.window.FolioSpeak, L = ctx.window.FOLIO_LESSONS;

const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const blank = (sentence, word) => String(sentence).replace(new RegExp('\\b' + escRe(word) + '\\b', 'i'), '____');
const questionParts = (prompt, opts, lead) => {
  const parts = [];
  if (lead) parts.push(lead);
  parts.push(String(prompt).replace(/_{2,}/g, ' blank '));
  (opts || []).forEach((o, i) => { parts.push('ABCD'[i] + '.'); parts.push(String(o) + '.'); });
  return parts;
};
const wordParts = w => [w.w + '.', w.s, w.w + '.'];
const sentencesWith = (l, word) => (l.passage.join(' ').match(/[^.!?]+[.!?]+["\u201D]?/g) || []).find(s => new RegExp('\\b' + escRe(word) + '\\b', 'i').test(s));

const first = [], rest = [], seen = new Set();
const add = (bucket, parts) => parts.forEach(p => SAY.clipPieces(p).forEach(t => {
  const k = SAY.clipKey(t);
  if (!seen.has(k)) { seen.add(k); bucket.push([k, t]); }
}));
add(rest, ['Hi! This is how I sound when I read to you.']);          // voice chooser sample
Object.keys(L).map(Number).sort((a, b) => a - b).forEach(n => {
  const l = L[n];
  add(first, [l.title + '.'].concat(l.passage));                                   // The Reading
  l.questions.forEach(q => add(rest, questionParts(q.q, q.o)));                   // Question Trail
  l.tf.forEach(s => add(rest, questionParts(s.s, [], 'True or false?')));         // True or False
  l.spelling.words.forEach(w => add(rest, wordParts(w)));                          // Letter Lab and spelling
  l.vocab.forEach(v => { const s = sentencesWith(l, v.w); if (s) add(rest, questionParts(blank(s.trim(), v.w), l.vocab.map(x => x.w))); });
  const g = l.grammar;                                                            // Grammar Fix-It
  add(rest, [g.topic + '.'].concat(g.teach, g.examples.map(e => 'Wrong: ' + e.bad + ' Right: ' + e.good)));
  g.items.forEach(it => add(rest, it.type === 'mc' ? questionParts(it.q, it.o) : questionParts(it.q).concat(['Fix this: ' + it.sentence])));
});
first.concat(rest).forEach(([k, t]) => process.stdout.write(k + '\t' + t.replace(/[\t\n]/g, ' ') + '\n'));
process.stderr.write(`${Object.keys(L).length} lessons, ${first.length} reading pieces, ${rest.length} other pieces\n`);
