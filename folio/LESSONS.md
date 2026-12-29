# Folio lessons, rounds, and rewards (updated Dec 24, 2026)

**Lessons:** `content/week01.js` to `week30.js`, 120 in all. 1-62 are the first set. 63-96 are new and come in different kinds (`k`): article, story, mystery, diary, interview, debate, play, tale, letters, how. 97-120 are copied from Folio 5 (articles Folio students had not read) and are a little easier. Replace them when harder ones are written.

**Extra parts of a lesson (all optional):** `pf` Proof Hunter `[claim, words from the proof sentence, why]`; `so` Sort It Out `{b: [bins], i: [[card, bin number]]}`; `ed` Proofreader, a paragraph with five `[wrong|right]` mistakes.

**Rounds:** `js/play.js` picks them (`roundsNew`). Crack the Safe, Memory Flip, Word Bank, and Treasure Dig are made from the lesson's own words, so every lesson gets them. A lesson begun before Dec 24, 2026 keeps its old rounds.

**Rewards:** `js/extras.js` holds the cards (60), pets (7), Moon Base (15), bosses (10), and new shop items, with their prices. Saved in shop data: `cards`, `pets`, `pet`, `base`, `trophies`, `road` (Choice Chests opened), `x3` (saw the welcome).

**Preview:** `preview.html` (regular missions) and `preview.html?s2` (2.0). Pretend student, saved only in that browser.

**Crack the Safe (Dec 28, 2026):** shows the word's story sentence with a blank, its meaning, and the first letter. Never ask for a word from its meaning alone: a student cannot know which word is wanted.

**Mixed weeks (ON since Dec 28, 2026):** six weeks, 24 days: 18 mixed missions and 6 regular lessons, with a different kind of mission each day (detective, choose your path, escape room, editor). The switch is `MIX: { on: true }` in `js/config.js`. Content: `content/mix.js` (the plan and weeks 1-2), `mix2.js` and `mix3.js` (weeks 3-6). Player: `js/mix.js`, which wraps the 2.0 player. Look: `css/mix.css`.

- They start at the student's next mission (saved in `shop.mx`). A mission he is in the middle of is finished first.
- His regular lessons go on in order, on the regular days and after the six weeks. They are pushed back by 18, so the last 18 lessons no longer fit in the year's 120.
- Turning it off: `shop.mxn` keeps how many days he finished, and his regular lessons go on where they were. To turn it on again for him, clear `mx` and `mxn` from his shop data.
- To add weeks while they run, add to the end of `plan`, before he reaches the end of it.
- Preview: `mix.html`, a pretend student.

**Daily limit fix (Dec 29, 2026):** 2.0's one-a-day rule (`SEASONS.onePerDay`) also locked the mixed weeks for a student who once had 2.0 on (`shop.s2` is set), so he was stopped after one mission a day. `F.s2DoneToday` now applies only while 2.0 is on. Test with a student who has `s2` and `s2n` saved, not only the preview student.
