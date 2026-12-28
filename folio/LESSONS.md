# Folio lessons, rounds, and rewards (updated Dec 24, 2026)

**Lessons:** `content/week01.js` to `week30.js`, 120 in all. 1-62 are the first set. 63-96 are new and come in different kinds (`k`): article, story, mystery, diary, interview, debate, play, tale, letters, how. 97-120 are copied from Folio 5 (articles Folio students had not read) and are a little easier. Replace them when harder ones are written.

**Extra parts of a lesson (all optional):** `pf` Proof Hunter `[claim, words from the proof sentence, why]`; `so` Sort It Out `{b: [bins], i: [[card, bin number]]}`; `ed` Proofreader, a paragraph with five `[wrong|right]` mistakes.

**Rounds:** `js/play.js` picks them (`roundsNew`). Crack the Safe, Memory Flip, Word Bank, and Treasure Dig are made from the lesson's own words, so every lesson gets them. A lesson begun before Dec 24, 2026 keeps its old rounds.

**Rewards:** `js/extras.js` holds the cards (60), pets (7), Moon Base (15), bosses (10), and new shop items, with their prices. Saved in shop data: `cards`, `pets`, `pet`, `base`, `trophies`, `road` (Choice Chests opened), `x3` (saw the welcome).

**Preview:** `preview.html` (regular missions) and `preview.html?s2` (2.0). Pretend student, saved only in that browser.

**Crack the Safe (Dec 28, 2026):** shows the word's story sentence with a blank, its meaning, and the first letter. Never ask for a word from its meaning alone: a student cannot know which word is wanted.

**Mixed weeks (preview only, Dec 28, 2026):** `mix.html` is six weeks (24 days, 18 mixed missions and 6 regular lessons) with a different kind of mission each day: detective, choose your path, escape room, editor, and a regular lesson once a week. Content is in `content/mix.js` (weeks 1-2 and the plan), `mix2.js` and `mix3.js` (weeks 3-6), the player in `js/mix.js` (it wraps the 2.0 player), the look in `css/mix.css`. `index.html` does not load any of it, so students do not see it. Not ready to switch on as is: the lesson numbers are fixed at 63-86 for the preview, and would need to start at the student's own next lesson.
