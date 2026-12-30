# Folio 5 — project handoff

*Updated December 30, 2026*

## What Folio 5 is

Folio 5 is an ELA program for 5th graders working at grade level (a 5th–6th grade reading level). It looks and plays exactly like **Folio**, the advanced program Elazar uses, but it is a **separate program with its own students**. You can sign up any 5th grader.

- **First student:** Yaakov (username `yaakov`). His progress was copied over from Folio, so he still has his lesson, coins and history.
- **Student page:** https://ydtschool.github.io/PORTAL/folio5/
- **Teacher page:** https://ydtschool.github.io/PORTAL/folio5/teacher.html (same teacher code as Folio; the code is not written here because this file is on a public website)
- **Portal:** there is a "Folio 5" tile, and it is ticked for Yaakov. His Folio tick was removed, so his old Folio account can't be used anymore.

## Each session (same as Folio)

There are 4 lessons a week, and each lesson has 6 rounds:

1. **The Reading:** a passage of about 250–300 words, at a 5th–6th grade level, with tap-to-define vocabulary words.
2. **Question Trail:** 6 comprehension questions: main idea, key detail, words in context, cause and effect, sequence, character and author's purpose.
3. **Either True/False** (odd-numbered lessons) **or Timeline** (even-numbered lessons).
4. **Spelling,** done one of two ways: Letter Lab builds the word from letter tiles with the "Hear it" read-aloud (odd days), and "Pick the correct spelling" chooses from options (even days).
5. **Word Match:** match each vocabulary word to its meaning.
6. **Grammar Fix-It:** a short rule card, then 5 practice items, either multiple choice or "rebuild the sentence."

The game parts are the same as Folio: coins, a shop with power-ups, avatars and themes, a town to build, badges that keep leveling up, a daily challenge, a Boss Battle every 4th lesson, prize tickets every 5 buildings, and a hard stop at 4:00.

**The town:** since December 17, 2026 the student chooses what to build. He opens My Town and buys any of the 35 buildings, in any order, with his coins (84 to 203 coins each), from the same wallet as the shop. Every 5th building still earns a prize ticket. Buildings already built before the change stay, free. Owned buildings are saved in the shop data (`shop.town`).

**Read aloud** is optional. There is a 🔊 button on the reading pages, the questions, the grammar rule and spelling. Tapping it again stops the reading. Since December 17, 2026 it plays **recorded clips**: every sentence of all 120 lessons was recorded ahead of time with a natural-sounding voice (Piper "Lessac") and is stored in `audio/` (list of clips in `audio/index.js`). A clip starts at once and the next one is loaded while it plays. The 🗣️ voice chooser lists "Recorded reader" first; if a student picks one of the Chromebook's live voices instead, that voice is used. A line without a clip is read by the live voice. After changing or adding lesson text, run `node tools/read-aloud-lines.js > /tmp/lines.tsv`, then `python3 tools/make-audio.py /tmp/lines.tsv en-us-lessac-medium.onnx` (needs `pip install piper-tts`, `ffmpeg`, and `voice-en-us-lessac-medium.tar.gz` from the rhasspy/piper v0.0.2 release on GitHub). It records only the missing clips. If you change what a 🔊 button reads in `js/app.js`, make the same change in `tools/read-aloud-lines.js`.

## Lessons written so far

All 120 lessons (weeks 1–30) are written, in `content/week01.js` to `content/week30.js`. That is the full year; Folio holds at most 30 weeks. A student who finishes lesson 120 has finished the year.

| Weeks | Lessons | Topics |
|---|---|---|
| 1–4 | 1–16 | Brooklyn Bridge, Molasses Flood, Shackleton, bee dance, Gutenberg, Apollo 13, transcontinental railroad, Louis Braille, Wright brothers, Panama Canal and mosquitoes, Mount St. Helens, telegraph, Great Fire of London, Venus flytrap, Erie Canal, Edison |
| 5–8 | 17–32 | Lewis and Clark, octopus, Franklin's kite, Great Wall, Statue of Liberty, emperor penguins, Jackie Robinson, Hoover Dam, monarch migration, Pony Express, George Washington Carver, the race to Nome, earthquakes, Bell's telephone, fall leaves, Empire State Building |
| 9–12 | 33–48 | Bald eagle comeback, Gold Rush, Nellie Bly, coral reefs, Everest, beavers, Liberty Bell, hot air balloon, Lewis Latimer, camels, Paul Revere, seasons, Oregon Trail, water cycle, Jonas Salk, glaciers |
| 13–16 | 49–64 | Louisiana Purchase, bats, Golden Gate Bridge, tornadoes, Fulton's steamboat, elephants, young Abraham Lincoln, Mariana Trench, guide dogs, hurricanes, Amelia Earhart, ants, the U.S. Mint, polar bears, moon landing, how seeds travel |
| 17–20 | 65–80 | Mount Rushmore, how ears hear, Wilma Rudolph, tides, Noah Webster, salmon, Blizzard of 1888, magnets, Washington crossing the Delaware, rainforest layers, Garrett Morgan, shark senses, first car trip across America, Hawaii's volcanoes, Sequoyah, owls |
| 21–24 | 81–96 | Channel Tunnel, can recycling, Dr. Charles Drew, hummingbirds, Eiffel Tower, moon phases, Roberto Clemente, maple syrup, lighthouses, Hubble telescope, Johnny Appleseed, how glass is made, history of the bicycle, spider silk, Helen Keller, Snowflake Bentley |
| 25–28 | 97–112 | Mackinac Bridge, lightning, Benjamin Banneker, sea turtles, Velcro, northern lights, the Star-Spangled Banner, woodpeckers, Ford's assembly line, caves, Matthew Henson, cheetahs, time zones, Old Faithful, Jim Thorpe, the heart |
| 29–30 | 113–120 | Soo Locks, Arctic tern, the microwave oven, saguaro cactus, Niagara Falls, sloths, Carnegie libraries, the Great Lakes |

**Grammar** follows a 5th–6th grade sequence: sentences, fragments and run-ons; agreement; pronouns; verb tenses; commas (lists, introductions, compound sentences, dates, letters); quotation marks; apostrophes; commonly confused words (its/it's, their/there/they're, your/you're, to/too/two, than/then, lose/loose, accept/except, and others); prefixes and suffixes; and figurative language (simile, metaphor, personification, idioms, onomatopoeia). Weeks 25–29 add perfect tenses, tag questions, -self pronouns, who/whom, consistent pronouns, prepositional phrases, coordinating conjunctions, parentheses, semicolons, affect/effect, breath/breathe and advice/advise, prefixes dis- and non-, suffixes -able and -ible, Greek and Latin roots, synonyms and antonyms, homographs, connotation, hyperbole, and adages and proverbs. Weeks 24 and 30 are review.

**Content rules:** every reading has to meet the school's standards. History is told plainly. There is no romance and no mythology, and passages avoid content built around other religions. For example, "churches" was written as "barns" or "bells." Sad events are mentioned gently, without graphic detail.

## How to write more lessons

Each week is one file holding four lessons. Lessons use the `FL(number, {...})` format. **List the correct answer first,** and the program shuffles the choices. Copy any lesson in `content/week24.js` as a model. The keys are:

- `t` title, `g` genre
- `p` paragraphs (5–6, about 250–300 words in total)
- `v` 4 vocabulary words as `[word, meaning]`. **Each word must appear in the passage.**
- `q` 6 questions as `[skill, question, [correct, wrong, wrong, wrong], hint, explanation]`
- `sn` a spelling note
- `s` 10 spelling words as `[word, meaning, sentence]`. Use lowercase letters only, 4 or more letters, and the word must appear in its sentence.
- `gt` grammar topic, `gx` 2 rule lines, `ge` 2 `[wrong, right]` examples
- `gi` 5 items: `["mc", question, [correct, ...], hint, explanation]` or `["fix", instruction, wrong sentence, right sentence, hint, explanation]`
- `tf` 5 items as `[statement, true or false, explanation]`
- `tl` 5 timeline events, in order

Before publishing, run a check that every vocabulary word appears in its passage, every spelling word appears in its sentence, and the counts are right. The previous project did this with a small Node script.

## Where everything lives

- **GitHub:** account `YDTSCHOOL`, repository `PORTAL`, folder `folio5/`. Pushing to `main` publishes the site through GitHub Pages in about 2 minutes.
  - `index.html`, `teacher.html`, `css/folio.css`
  - `js/config.js`: settings (database address and public key, 4:00 stop, prize tickets, game settings)
  - `js/app.js` (student program), `js/teacher.js`, `js/backend.js` (database calls; with an empty `SUPABASE_URL` it runs a demo stored in the browser, signed in as `demo` with PIN `1234`), `js/shared.js`, `js/game.js` (shop and badges), `js/speech.js` (read aloud)
  - `content/`: the lessons
  - `setup.sql`: the whole Folio 5 database (tables and functions). It has already been run.
- **Supabase:** project **SCHOOL**. Folio 5 uses tables and functions that start with `f5_`: `f5_students`, `f5_results`, `f5_sessions`, `f5_tokens` and `f5_settings`. Folio uses `ela_`. The two never mix.
- **Principal dashboard:** shows Folio 5 activity and progress. `dashboard/setup.sql` version 1.2 includes Folio 5.
- **Portal list (`dashboard/students-setup.sql` v1.7):** Folio is now matched only by `/folio/`. Folio 5 is a plain portal link with its own sign-in. That means the dashboard's Students page does **not** create Folio 5 accounts by itself.

## Adding a new 5th grader

1. Open the teacher page, enter the teacher code, choose **Add a student**, and enter a name, a username and a 4-digit PIN.
2. On the portal's Teacher page, tick **Folio 5** for that student. Use the same 4-digit code you use on the portal, so the student only has one code to remember.

## Status and open items

- **Done:** all 120 lessons written and checked (weeks 25–30 added December 14, 2026). The program is live, Yaakov has been moved over with his progress, the portal and dashboard are updated, and the read-aloud is fixed.
- **December 30, 2026 (Yaakov's feedback note):**
  - **Spelling:** 221 of the 1,200 spelling words were swapped for shorter, easier ones, with new recorded clips. Wrong spellings that are real words or rude are never shown.
  - **Free hint** on every question outside the timed last round. A right answer with a free hint earns a silver coin instead of gold and still gets full points. The Hint Scroll keeps the gold coin.
  - **Silver coins** (`shop.silver`): 1 for fixing a mistake or answering with a free hint or Fifty-Fifty. 2 silver trade for 1 gold at the end of a mission, or 8 silver buy a pet treat.
  - **Growing pets** (`shop.pets`, `shop.pet`): 6 pets, 4 stages, 1 step for each mission or treat.
  - **8 new power-ups:** Lucky Clover, Star Bet, Head Start, Silver Rush, Tile Sweep, Letter Peek, Time Anchor, Pet Snack.
  - **1,000-coin goal:** 100 extra coins for each of the next 10 missions, for `yaakov` only. Change or end it in `js/config.js` (`GAME.bonusGoal`).
  - No database change was needed.
- **Old account:** Yaakov's old Folio account still exists (paused, lesson 3), so he shows up twice on the dashboard. It can be deleted from the Folio teacher page once you're happy with Folio 5.
- **Possible upgrade:** let the dashboard's Students page create Folio 5 accounts automatically, the way it does for Folio. That needs a new `f5` kind in `dashboard/students-setup.sql`.
- **Watch the URL:** keep the address as `/folio5/`. Changing it would break the portal tile.
