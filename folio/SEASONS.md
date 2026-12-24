# Folio 2.0 seasons
40 missions: Detective (12), Editor in Chief (8), Expedition (12), The Debate Room (8). At 4 a week that is 10 weeks.

- **Preview:** `preview.html`. Pretend student, saved only in that browser.
- **Turn on:** `js/config.js`, `SEASONS: { on: true, onePerDay: true }`. Each student starts at his next lesson (an unfinished lesson is completed first). The start number is saved in `shop.s2`, and the season order he picks in `shop.s2o`. Older lessons he has not done come back after mission 40.
- **onePerDay:** one new chapter per day, then the Word Vault review game. Set to `false` for no limit.
- **Code:** `js/seasons.js`, `css/seasons.css`. **Missions:** `content/season1.js` to `season4.js`.

Mission format: `# n | title`, `<<` recap, `>>` teaser, `~ word = meaning`, `@ type | heading` (paper), `?` question (`?w` words, `?g` grammar), `*` tap the sentence, `%` sort, `>` order, `&` spelling, `/` tap the mistake with `[wrong|right]`, `^` decision, `$` notebook vote, `+` right, `-` wrong, `h:` hint, `y:` explanation.

**2.0 has been off since Dec 24, 2026.** When it is turned off, `shop.s2n` keeps how many season missions the student finished, and his regular lessons go on right after them. To turn it on again for a student who has `s2n`, clear `s2`, `s2o` and `s2n` from his shop data as well.
