// Folio content: Week 2 (lessons 5 to 8)
window.FOLIO_LESSONS = window.FOLIO_LESSONS || {};

window.FOLIO_LESSONS[5] = {
  num: 5, week: 2, day: 1,
  title: "Letters Made of Metal",
  genre: "History of invention",
  passage: [
    "Nearly six hundred years ago, every book in Europe had to be copied by hand. A single book could take a skilled scribe many months to finish, which made books rare and expensive. Most people never owned one. Then, around 1450, a goldsmith in the German city of Mainz named Johannes Gutenberg found a way to change that forever.",
    "Printing itself was not new. In China and Korea, printers had used carved wooden blocks, and even movable type, for centuries. In Europe, some printers carved an entire page into a single block of wood. But carving took a long time, and if one letter was wrong, the whole block was ruined.",
    "Gutenberg's idea was to make each letter a separate piece of metal. These pieces, called type, could be arranged into words and lines, inked, printed, and then taken apart and used again for a new page. Using his skill as a metalworker, he invented a hand mold that could cast thousands of identical letters quickly. He mixed lead, tin, and antimony to make a metal that melted easily but became hard when it cooled.",
    "Gutenberg needed more than type. Ordinary ink, made for pens, ran off metal, so he developed a thick, oil-based ink that stuck to the letters. He also adapted a screw press, the kind used to squeeze grapes and olives, to push paper evenly against the inked type. With this system, a small team could print hundreds of pages in a single day.",
    "The invention spread quickly. By the year 1500, there were printing presses in more than two hundred cities across Europe, and millions of books had been printed. Printing soon reached Hebrew books as well. In 1475, the first dated printed Hebrew book was produced in Italy: Rashi's commentary on the Torah. Before long, Jewish printers were producing seforim that students could study from their own copies.",
    "Because books became cheaper, more people learned to read. Ideas that once reached only a few scholars could now travel across countries in a few months. Many historians consider the printing press one of the most important inventions in history, and it all began with a goldsmith who wondered whether letters could be made of metal."
  ],
  vocab: [
    { w: "scribe", d: "a person whose job was to copy writing by hand" },
    { w: "movable type", d: "separate letters that can be arranged, used, and rearranged" },
    { w: "adapted", d: "changed something so it could be used for a new purpose" },
    { w: "seforim", d: "holy books of Jewish learning" }
  ],
  questions: [
    { skill: "Main idea", q: "Which sentence best states the main idea of the passage?",
      o: ["Gutenberg's printing system made books faster and cheaper to produce, which changed how ideas spread.", "Gutenberg was the first person in the world to print anything.", "Scribes were paid more than goldsmiths in the 1400s.", "Most books in Europe were printed in China."],
      a: 0, hint: "Think about the problem in paragraph 1 and the results in the last paragraph.", why: "The passage shows how Gutenberg's system made books cheaper and helped ideas spread." },
    { skill: "Key detail", q: "Why did Gutenberg need a new kind of ink?",
      o: ["Ordinary ink was too expensive.", "Ordinary ink ran off the metal type.", "Ordinary ink faded in sunlight.", "Ordinary ink could not be made in Germany."],
      a: 1, hint: "Paragraph 4 explains the problem with ink made for pens.", why: "Ink made for pens ran off metal, so he made a thick oil-based ink." },
    { skill: "Compare", q: "How was Gutenberg's method different from carving a whole page in wood?",
      o: ["His letters could be taken apart and used again.", "He used softer wood that was easier to carve.", "His method was slower but more beautiful.", "His method was only used in China."],
      a: 0, hint: "What happened to a wooden block when one letter was wrong?", why: "Metal type could be rearranged and reused, while a carved block was used for one page only." },
    { skill: "Inference", q: "How did being a goldsmith help Gutenberg?",
      o: ["He could pay for the invention with his gold.", "He already knew how to melt and shape metal.", "Goldsmiths were trained to read many languages.", "He used gold to make the letters."],
      a: 1, hint: "What material were his letters made from?", why: "His skill as a metalworker helped him cast metal letters." },
    { skill: "Words in context", q: "Gutenberg “adapted a screw press” used for grapes and olives. What does adapted mean here?",
      o: ["Broke apart", "Changed so it could be used for a new purpose", "Bought from another country", "Painted a new color"],
      a: 1, hint: "The press was first made for squeezing food. What did Gutenberg use it for?", why: "He changed a press made for food so it could print on paper." },
    { skill: "Cause and effect", q: "According to the passage, what was one effect of cheaper books?",
      o: ["Scribes earned more money.", "More people learned to read.", "Fewer books were written.", "Books became harder to find."],
      a: 1, hint: "Look at the first sentence of the last paragraph.", why: "When books became cheaper, more people learned to read." }
  ],
  spelling: {
    note: "Remember “separate” by finding the word “a rat” hiding in the middle: sep-A-RAT-e. Words ending in -ary and -ory sound alike but are spelled differently: ordinary, commentary, history. Double letters appear in arranged (rr) and millions (ll).",
    words: [
      { w: "separate", d: "apart; not joined to anything else", s: "Each letter was a separate piece of metal." },
      { w: "ordinary", d: "normal; common", s: "Ordinary ink ran off the metal letters." },
      { w: "history", d: "everything that happened in the past", s: "The printing press changed history." },
      { w: "invention", d: "something new that someone creates", s: "The invention spread across Europe." },
      { w: "expensive", d: "costing a lot of money", s: "Handwritten books were very expensive." },
      { w: "identical", d: "exactly alike", s: "The mold made thousands of identical letters." },
      { w: "scholars", d: "people who study deeply", s: "Ideas reached scholars in distant countries." },
      { w: "commentary", d: "writing that explains the meaning of a text", s: "Rashi's commentary was printed in 1475." },
      { w: "arranged", d: "put in a certain order", s: "The letters were arranged into lines." },
      { w: "millions", d: "many thousands of thousands", s: "Millions of books were printed by 1500." }
    ]
  },
  grammar: {
    topic: "Run-on sentences and comma splices",
    teach: [
      "A run-on sentence jams two complete sentences together with no punctuation. A comma splice joins two complete sentences with only a comma.",
      "Fix them in one of three ways: use a period to make two sentences, use a comma with a joining word (and, but, so), or use a semicolon."
    ],
    examples: [
      { bad: "Gutenberg cast the letters, he arranged them into lines.", good: "Gutenberg cast the letters. He arranged them into lines." },
      { bad: "Books were rare they were expensive.", good: "Books were rare, and they were expensive." }
    ],
    items: [
      { type: "mc", q: "Which sentence is a comma splice?", o: ["The ink was thick, so it stuck to the type.", "The press was strong, it squeezed the paper flat.", "The press was strong. It squeezed the paper flat.", "The press was strong and heavy."], a: 1,
        hint: "Look for two complete sentences joined by only a comma.", why: "“The press was strong” and “it squeezed the paper flat” are both complete sentences joined by only a comma." },
      { type: "mc", q: "Which is a correct way to fix this run-on? “The book was finished it was beautiful.”", o: ["The book was finished, it was beautiful.", "The book was finished. It was beautiful.", "The book was, finished it was beautiful.", "The book was finished it, was beautiful."], a: 1,
        hint: "A comma alone is not enough to join two sentences.", why: "A period separates the two complete sentences correctly." },
      { type: "fix", q: "Fix the comma splice by changing the comma to a period. Remember the capital letter.", sentence: "Scribes copied books by hand, the work took months.",
        answers: ["Scribes copied books by hand. The work took months."], hint: "A new sentence starts with a capital letter.", why: "Now each complete thought is its own sentence." },
      { type: "fix", q: "Fix the run-on by adding a comma and the word “and” between the two sentences.", sentence: "Printing spread quickly presses opened in many cities.",
        answers: ["Printing spread quickly, and presses opened in many cities."], hint: "Find where the first complete thought ends.", why: "A comma and “and” correctly join two complete sentences." },
      { type: "fix", q: "Fix the comma splice by adding the joining word “so” after the comma.", sentence: "Books became cheaper, more people learned to read.",
        answers: ["Books became cheaper, so more people learned to read."], hint: "Keep the comma and add the joining word right after it.", why: "“So” joins the sentences and shows the result." }
    ]
  },
  writing: {
    prompt: "A cheaper way to make books changed the world. Write a paragraph that explains two effects of the printing press, using details from the reading. Make sure every sentence is complete, with no run-ons or comma splices.",
    min: 120, use: 3
  }
};

window.FOLIO_LESSONS[6] = {
  num: 6, week: 2, day: 2,
  title: "Two Hundred Thousand Miles from Home",
  genre: "Space history",
  passage: [
    "On April 11, 1970, Apollo 13 launched toward the moon carrying three astronauts: James Lovell, Jack Swigert, and Fred Haise. It was supposed to be the third mission to land men on the lunar surface. For two days, everything went so smoothly that some television networks did not even bother to show the crew's broadcast from space.",
    "Then, nearly fifty-six hours into the flight and about two hundred thousand miles from Earth, the crew heard a loud bang. An oxygen tank in the service module had exploded. Warning lights flashed, and the ship's main supply of oxygen and electric power began to drain away. Swigert radioed Mission Control: “Houston, we've had a problem here.”",
    "The landing was over. Now the only question was whether the men could survive. The command module, where the astronauts normally lived, had to save its power for the return through Earth's atmosphere. So the crew moved into the lunar module, a small craft built to keep two men alive for about two days on the moon. Now it had to keep three men alive for about four days.",
    "On the ground, hundreds of engineers and flight controllers, led by flight director Gene Kranz, worked around the clock. One problem grew dangerous fast. As the astronauts breathed, carbon dioxide built up in the lunar module, and the filters that cleaned the air were wearing out. Spare filters from the command module were square, but the openings in the lunar module were round. Engineers on the ground invented a fix using only things the crew had on board: plastic bags, cardboard, a sock, and tape. They read the instructions over the radio, and the astronauts built it. The air began to clear.",
    "The ship swung around the far side of the moon and headed home. The cabin grew as cold as the inside of a refrigerator, and water was so limited that the men became dehydrated. On April 17, the crew climbed back into the command module, powered it up, and fell through the atmosphere. After several tense minutes of radio silence, three parachutes appeared over the Pacific Ocean.",
    "Apollo 13 never reached the moon, but it has often been called a “successful failure.” It proved that calm thinking, teamwork, and creative problem solving can overcome even a disaster in deep space."
  ],
  vocab: [
    { w: "lunar", d: "having to do with the moon" },
    { w: "module", d: "a separate section of a spacecraft" },
    { w: "filters", d: "devices that clean air or liquid as it passes through" },
    { w: "tense", d: "full of worry and nervous waiting" }
  ],
  questions: [
    { skill: "Main idea", q: "What is the main idea of the passage?",
      o: ["Teamwork and creative problem solving brought the Apollo 13 crew home safely.", "Apollo 13 was the third mission to land on the moon.", "Television networks did not care about space travel.", "The lunar module was the largest part of the spacecraft."],
      a: 0, hint: "The landing never happened. What does most of the passage describe instead?", why: "The passage shows how the crew and engineers solved problem after problem to survive." },
    { skill: "Key detail", q: "Why did the crew move into the lunar module?",
      o: ["It was warmer than the command module.", "The command module had to save its power for the return to Earth.", "It had more room for three people.", "Mission Control wanted to test it."],
      a: 1, hint: "Paragraph 3 explains what the command module needed its power for.", why: "The command module's power had to be saved for reentry through the atmosphere." },
    { skill: "Problem and solution", q: "What problem did the square filters cause?",
      o: ["They were too heavy to lift.", "They did not fit the round openings in the lunar module.", "They let in too much oxygen.", "They were broken in the explosion."],
      a: 1, hint: "Compare the shape of the filters with the shape of the openings.", why: "Square filters could not fit into round openings without a homemade adapter." },
    { skill: "Inference", q: "Why did some television networks not show the crew's broadcast at first?",
      o: ["The flight seemed routine and uneventful.", "The broadcast was against the rules.", "The networks could not reach the spacecraft.", "The astronauts asked them not to."],
      a: 0, hint: "Reread how the first two days of the flight are described.", why: "Everything went so smoothly that the flight did not seem exciting." },
    { skill: "Words in context", q: "The engineers “worked around the clock.” What does this mean?",
      o: ["They worked next to a large clock.", "They worked day and night without stopping.", "They worked only in the morning.", "They worked slowly and carefully."],
      a: 1, hint: "A clock shows all the hours of the day. What does going all the way around it suggest?", why: "Working around the clock means working through every hour, day and night." },
    { skill: "Author's purpose", q: "Why has Apollo 13 been called a “successful failure”?",
      o: ["It failed to land on the moon but succeeded in bringing the crew home safely.", "It landed on the moon but broke apart afterward.", "It was successful at first and then failed at the end.", "It failed because the astronauts made mistakes."],
      a: 0, hint: "Think about what the mission did not do and what it did do.", why: "The landing failed, but the rescue of the crew succeeded." }
  ],
  spelling: {
    note: "Many science words come from Greek. “Astro” means star and “naut” means sailor, so an astronaut is a star sailor. “Atmo” means vapor, and “sphere” means ball. Knowing these parts helps you remember the spelling: astro-naut, atmo-sphere.",
    words: [
      { w: "astronauts", d: "people trained to travel in space", s: "Three astronauts flew toward the moon." },
      { w: "atmosphere", d: "the layer of air around the Earth", s: "The capsule fell through Earth's atmosphere." },
      { w: "oxygen", d: "the gas people need to breathe", s: "An oxygen tank blew apart on the way to the moon." },
      { w: "mission", d: "an important job or trip with a goal", s: "The mission became a rescue." },
      { w: "exploded", d: "burst apart with great force", s: "The tank exploded with a loud bang." },
      { w: "television", d: "a system that sends pictures and sound to screens", s: "Some television networks did not show the broadcast." },
      { w: "parachutes", d: "large cloths that slow something as it falls", s: "Three parachutes opened over the ocean." },
      { w: "dehydrated", d: "lacking enough water in the body", s: "The men became dehydrated because water was limited." },
      { w: "creative", d: "using imagination to make something new", s: "Engineers found a creative solution." },
      { w: "electric", d: "run by electricity", s: "The ship lost most of its electric power." }
    ]
  },
  grammar: {
    topic: "Commas after introductions",
    teach: [
      "When a sentence begins with an introductory word, phrase, or clause, put a comma after it. Introductions often begin with words like after, when, because, although, however, suddenly, or without.",
      "The comma tells the reader where the introduction ends and the main sentence begins."
    ],
    examples: [
      { bad: "After the explosion the crew moved into the lunar module.", good: "After the explosion, the crew moved into the lunar module." },
      { bad: "However the filters did not fit.", good: "However, the filters did not fit." }
    ],
    items: [
      { type: "mc", q: "Which sentence uses the comma correctly?", o: ["On April 17 the crew, returned to Earth.", "On April 17, the crew returned to Earth.", "On April, 17 the crew returned to Earth.", "On April 17 the crew returned, to Earth."], a: 1,
        hint: "Find where the introduction ends and the main sentence begins.", why: "“On April 17” is the introduction, so the comma goes right after it." },
      { type: "fix", q: "Add the missing comma.", sentence: "Suddenly the crew heard a loud bang.",
        answers: ["Suddenly, the crew heard a loud bang."], hint: "The first word is an introduction.", why: "A comma follows an introductory word like “suddenly.”" },
      { type: "fix", q: "Add the missing comma.", sentence: "When the air filled with carbon dioxide the astronauts grew worried.",
        answers: ["When the air filled with carbon dioxide, the astronauts grew worried."], hint: "Where does the “when” part end?", why: "The comma separates the introductory clause from the main sentence." },
      { type: "mc", q: "Where does the comma belong? “Because the cabin was so cold the men could hardly sleep.”", o: ["after “Because”", "after “cold”", "after “men”", "after “sleep”"], a: 1,
        hint: "The introduction is the whole “because” part.", why: "“Because the cabin was so cold” is the introduction, so the comma goes after “cold.”" },
      { type: "fix", q: "Add the missing comma.", sentence: "Without a working filter the air would have become deadly.",
        answers: ["Without a working filter, the air would have become deadly."], hint: "The sentence starts with an introductory phrase.", why: "The comma comes after the introductory phrase “Without a working filter.”" }
    ]
  },
  writing: {
    prompt: "The engineers on the ground had to solve the filter problem using only things the astronauts had with them. Write a paragraph explaining why this was so difficult and what it teaches about solving problems. Begin at least two sentences with an introductory word or phrase followed by a comma.",
    min: 120, use: 3
  }
};

window.FOLIO_LESSONS[7] = {
  num: 7, week: 2, day: 3,
  title: "Meeting at Promontory",
  genre: "American history",
  passage: [
    "In the 1860s, a trip from New York to California could take months. Travelers could cross the continent in a wagon, sail around the tip of South America, or risk a dangerous shortcut through the jungles of Panama. Americans dreamed of a railroad that would connect the two coasts, and in 1862, in the middle of the Civil War, Congress passed a law to build one.",
    "Two companies took on the job. The Central Pacific started in Sacramento, California, and built east. The Union Pacific started near Omaha, Nebraska, and built west. The government paid each company for every mile of track it laid, so the two companies turned the work into a race.",
    "The Central Pacific faced the hardest ground first: the Sierra Nevada mountains. Most of its workers were immigrants from China, who made up the large majority of the company's workforce. They blasted tunnels through solid granite, sometimes advancing only a foot or so per day. They worked through winters so snowy that some crews lived and worked in tunnels dug beneath the snow. Many died in avalanches and explosions, and they were paid less than white workers for the same dangerous work.",
    "The Union Pacific's crews included many Irish immigrants and former soldiers from both sides of the Civil War. They laid track across the flat Great Plains at a fast pace, but they faced fierce resistance. The railroad cut through land where Native American nations such as the Lakota and Cheyenne lived and hunted. For these nations, the railroad brought settlers, soldiers, and hunters who would nearly wipe out the buffalo herds they depended on.",
    "On May 10, 1869, the two lines finally met at Promontory Summit in Utah. A ceremonial golden spike was tapped into the last tie, and a telegraph operator sent a one-word message across the country: “DONE.” Celebrations broke out in cities from New York to San Francisco.",
    "The railroad changed the nation. A journey that once took months now took about a week. Goods, mail, and people flowed between the coasts. But the achievement came at a high price, paid by the workers who risked their lives and by the Native nations whose lands and way of life were taken."
  ],
  vocab: [
    { w: "majority", d: "more than half" },
    { w: "workforce", d: "all the workers in a company" },
    { w: "granite", d: "a very hard type of rock" },
    { w: "fierce", d: "strong and violent" }
  ],
  questions: [
    { skill: "Main idea", q: "Which sentence best states the main idea of the passage?",
      o: ["The transcontinental railroad connected the country, but at a great human cost.", "The Union Pacific was a better company than the Central Pacific.", "Travelers preferred to sail around South America.", "The golden spike was the most important part of the railroad."],
      a: 0, hint: "Look at both halves of the last paragraph.", why: "The passage describes both the achievement and the price that was paid for it." },
    { skill: "Key detail", q: "Why did the two companies race each other?",
      o: ["The winner would receive the golden spike.", "They were paid for every mile of track they laid.", "Congress ordered them to finish in one year.", "They wanted to reach Panama first."],
      a: 1, hint: "Paragraph 2 explains how the companies were paid.", why: "Each mile of track meant more money, so each company wanted to lay as many miles as possible." },
    { skill: "Compare", q: "How was the Central Pacific's work different from the Union Pacific's?",
      o: ["The Central Pacific cut through mountains, while the Union Pacific crossed flat plains.", "The Central Pacific built west, while the Union Pacific built east.", "The Central Pacific used no immigrant workers.", "The Union Pacific had to dig tunnels under the snow."],
      a: 0, hint: "Compare the land each company had to cross.", why: "The Central Pacific faced the Sierra Nevada, and the Union Pacific crossed the Great Plains." },
    { skill: "Inference", q: "What does “sometimes advancing only a foot or so per day” suggest about the tunnel work?",
      o: ["The workers were lazy.", "The work was extremely slow and difficult.", "The tunnels were very short.", "The workers stopped to rest every hour."],
      a: 1, hint: "Think about what kind of rock they were cutting through.", why: "Solid granite was so hard that progress was painfully slow." },
    { skill: "Point of view", q: "How did the railroad affect Native American nations on the plains?",
      o: ["It helped them trade buffalo with the East.", "It brought settlers, soldiers, and hunters who threatened their land and the buffalo.", "It did not affect them at all.", "It gave them jobs as engineers."],
      a: 1, hint: "Reread the end of paragraph 4.", why: "The railroad brought people who took their land and nearly destroyed the buffalo herds." },
    { skill: "Author's purpose", q: "Why does the author include the final sentence of the passage?",
      o: ["To remind readers that the success had a cost for workers and Native nations", "To prove that the railroad was a mistake", "To describe the celebrations in San Francisco", "To explain how fast trains could travel"],
      a: 0, hint: "Notice the word “But” at the start of the sentence.", why: "The author wants readers to remember who paid the price for the achievement." }
  ],
  spelling: {
    note: "Watch for letters that are easy to miss: the n in gover-n-ment and the double m in i-mm-igrants. Achievement follows “i before e.” The word part tele- means far, as in telegraph and television. Notice the -ance and -ence endings: resistance ends in -ance.",
    words: [
      { w: "immigrants", d: "people who move to a new country to live", s: "Many immigrants from China worked on the railroad." },
      { w: "government", d: "the group that runs a country", s: "The government paid for every mile of track." },
      { w: "achievement", d: "something done successfully with great effort", s: "The railroad was a great achievement." },
      { w: "ceremonial", d: "used for a formal event", s: "A ceremonial golden spike was tapped into place." },
      { w: "telegraph", d: "a machine that sends messages over wires", s: "The telegraph carried the news across the country." },
      { w: "tunnels", d: "passages dug underground or through rock", s: "Workers blasted tunnels through the mountains." },
      { w: "avalanches", d: "huge slides of snow down a mountain", s: "Avalanches buried some of the workers." },
      { w: "resistance", d: "fighting back against something", s: "The railroad met fierce resistance on the plains." },
      { w: "celebrations", d: "happy events to mark something special", s: "Celebrations broke out in many cities." },
      { w: "settlers", d: "people who come to live in a new area", s: "Settlers moved west on the new railroad." }
    ]
  },
  grammar: {
    topic: "Apostrophes that show belonging",
    teach: [
      "Use an apostrophe to show that something belongs to someone. For a singular noun, add 's (the worker's tools). For a plural noun that ends in s, add only an apostrophe (the workers' camp).",
      "For a plural noun that does not end in s, add 's (the men's tents). Never use an apostrophe just to make a word plural: write “two railroads,” not “two railroad's.”"
    ],
    examples: [
      { bad: "The companys' track reached Utah.", good: "The company's track reached Utah." },
      { bad: "The worker's laid miles of track.", good: "The workers laid miles of track." }
    ],
    items: [
      { type: "mc", q: "One company owned the tracks. Choose the correct form.", o: ["the companys tracks", "the company's tracks", "the companies' tracks", "the companys' tracks"], a: 1,
        hint: "There is only one company. Add 's to the singular word.", why: "For one company, add 's: company's." },
      { type: "mc", q: "Many workers shared one camp. Choose the correct form.", o: ["the workers camp", "the worker's camp", "the workers' camp", "the workers's camp"], a: 2,
        hint: "The plural word already ends in s.", why: "For a plural ending in s, add only an apostrophe: workers'." },
      { type: "fix", q: "Fix the apostrophe error.", sentence: "The two railroad's met in Utah.",
        answers: ["The two railroads met in Utah."], hint: "Does anything belong to the railroads here, or is the word just plural?", why: "Nothing belongs to the railroads, so no apostrophe is needed." },
      { type: "fix", q: "Add the missing apostrophe to show belonging.", sentence: "The mens tents were buried in snow.",
        answers: ["The men's tents were buried in snow."], hint: "“Men” is plural but does not end in s.", why: "For a plural that does not end in s, add 's: men's." },
      { type: "fix", q: "Add the missing apostrophe. The hunting grounds belong to one nation.", sentence: "The railroad crossed the Lakota nations hunting grounds.",
        answers: ["The railroad crossed the Lakota nation's hunting grounds."], hint: "There is one nation. Add 's to it.", why: "For one nation, add 's: nation's." }
    ]
  },
  writing: {
    prompt: "The author says the railroad's success “came at a high price.” Write a paragraph explaining who paid that price and how. Use details about at least two groups of people from the reading.",
    min: 120, use: 3
  }
};

window.FOLIO_LESSONS[8] = {
  num: 8, week: 2, day: 4,
  title: "Reading with Fingertips",
  genre: "Biography",
  passage: [
    "In 1812, in a small French village, a three-year-old boy named Louis Braille wandered into his father's workshop. His father made leather harnesses for horses, and the boy picked up a sharp tool called an awl. As he tried to punch a hole in a piece of leather, the tool slipped and struck his eye. An infection spread to both eyes, and by the age of five, Louis was completely blind.",
    "Louis was bright and determined, and he did well at the village school by listening carefully. At age ten, he won a place at the Royal Institute for Blind Youth in Paris, one of the first schools of its kind in the world. The school had a small library of books for blind readers, printed with large raised letters that students traced with their fingers. The books were huge and heavy, and reading them was painfully slow. Worse, students had no way to write in the system themselves.",
    "When Louis was twelve, a former army captain named Charles Barbier visited the school. He had invented a system called “night writing,” which used patterns of raised dots so that messages could be read in the dark without lighting a lamp. Barbier's system was clever but complicated. It used up to twelve dots for a single sound, and it had no punctuation or numbers.",
    "Louis saw the idea's potential and began to improve it. Working late at night and during school holidays, he experimented with dozens of patterns. By the time he was fifteen, he had created a system based on a small cell of just six dots, arranged in two columns of three. Each letter, number, and punctuation mark had its own pattern, and a single fingertip could feel an entire cell at once.",
    "Louis Braille later became a teacher at the institute, and his students loved the system. Yet many sighted teachers resisted it, preferring raised letters they could read with their eyes. For a time, the school even discouraged students from using it. Louis kept improving his code, adding ways to write music and math.",
    "Louis Braille died in 1852, at only forty-three. Two years later, the school officially adopted his system. Today, braille is used around the world in nearly every language, all because a blind teenager refused to accept that reading had to be slow."
  ],
  vocab: [
    { w: "harnesses", d: "sets of straps placed on a horse to guide and control it" },
    { w: "awl", d: "a pointed tool for making holes in leather or wood" },
    { w: "resisted", d: "fought against; refused to accept" },
    { w: "adopted", d: "officially chose to use" }
  ],
  questions: [
    { skill: "Main idea", q: "What is the main idea of the passage?",
      o: ["Louis Braille created a reading system that changed life for blind people.", "Charles Barbier invented the system that blind people use today.", "The Royal Institute was the largest school in Paris.", "Blind students preferred raised letters to dots."],
      a: 0, hint: "Whose story is told from beginning to end?", why: "The passage follows how Louis Braille created his system and how it spread." },
    { skill: "Key detail", q: "What was wrong with the raised-letter books at the school?",
      o: ["They were too small to feel.", "They were heavy and slow to read, and students could not write with them.", "They were written in a foreign language.", "They fell apart after one use."],
      a: 1, hint: "Paragraph 2 lists several problems.", why: "The books were huge, slow to read, and offered no way to write." },
    { skill: "Compare", q: "How was Braille's system better than Barbier's?",
      o: ["It used a small six-dot cell and included punctuation and numbers.", "It used more dots for each sound.", "It could be read with the eyes instead of the fingers.", "It was used only by soldiers."],
      a: 0, hint: "Compare paragraph 3 with paragraph 4.", why: "Braille's six-dot cell was simpler and included letters, numbers, and punctuation." },
    { skill: "Inference", q: "Why did many sighted teachers resist braille?",
      o: ["They could not easily read the dots and preferred letters they could see.", "They thought braille was too easy for students.", "Braille was too expensive to print.", "Louis Braille asked them not to use it."],
      a: 0, hint: "Reread what the sighted teachers preferred.", why: "Sighted teachers preferred raised letters they could read with their eyes." },
    { skill: "Words in context", q: "Louis “saw the idea's potential.” What does this mean?",
      o: ["He noticed the idea was too dangerous.", "He saw that the idea could become something very useful.", "He saw the idea written on a wall.", "He decided to give up on the idea."],
      a: 1, hint: "What did he do with Barbier's idea next?", why: "Potential means the possibility of becoming useful or great, and he went on to improve the idea." },
    { skill: "Sequence", q: "Which of these events happened first?",
      o: ["Charles Barbier visited the school.", "Louis became blind after an accident.", "The school officially adopted braille.", "Louis created the six-dot system."],
      a: 1, hint: "Look for the earliest date in the passage.", why: "The accident in 1812 came before all of the other events." }
  ],
  spelling: {
    note: "Some words have a silent letter at the end: the n in colum-n-s. Watch the -ly endings: complete + ly keeps the e (completely), and official + ly makes a double l (officially). Do not skip the first r in li-b-r-ary.",
    words: [
      { w: "complicated", d: "hard to understand or use", s: "Barbier's system was clever but complicated." },
      { w: "punctuation", d: "marks such as periods and commas used in writing", s: "Braille included punctuation marks." },
      { w: "potential", d: "the possibility of becoming useful or great", s: "Louis saw the idea's potential." },
      { w: "library", d: "a collection of books", s: "The school had a small library of raised-letter books." },
      { w: "infection", d: "an illness caused by germs", s: "An infection spread to both of his eyes." },
      { w: "completely", d: "totally", s: "By age five, he was completely blind." },
      { w: "officially", d: "in a formal, approved way", s: "The school officially adopted his system in 1854." },
      { w: "columns", d: "lines of things arranged one above another", s: "The six dots form two columns of three." },
      { w: "discouraged", d: "tried to stop someone from doing something", s: "The school discouraged students from using braille." },
      { w: "institute", d: "a school or organization for a special purpose", s: "He studied at an institute for blind students in Paris." }
    ]
  },
  grammar: {
    topic: "Pronouns that match",
    teach: [
      "A pronoun (he, it, they, his, its, their, them) takes the place of a noun. The noun it replaces is called its antecedent. The pronoun must match the antecedent: singular with singular, plural with plural.",
      "Make sure the reader can tell which noun a pronoun refers to. If it is unclear, replace the pronoun with the noun."
    ],
    examples: [
      { bad: "The books were heavy, and it was hard to carry.", good: "The books were heavy, and they were hard to carry." },
      { bad: "Louis met Barbier, and he explained the system.", good: "Louis met Barbier, and Barbier explained the system." }
    ],
    items: [
      { type: "mc", q: "Choose the correct pronoun: “The students loved the new code because ___ was fast.”", o: ["they", "it", "them"], a: 1,
        hint: "What was fast? Find that noun.", why: "The code was fast. “Code” is singular, so the pronoun is “it.”" },
      { type: "mc", q: "Choose the correct pronoun: “The raised-letter books were slow, so the boys disliked ___.”", o: ["it", "them", "him"], a: 1,
        hint: "What did the boys dislike? Is it one thing or many?", why: "“Books” is plural, so the pronoun is “them.”" },
      { type: "fix", q: "The pronoun does not match its noun. Fix the pronoun and the verb.", sentence: "The school had a library, but they were very small.",
        answers: ["The school had a library, but it was very small."], hint: "The library is one thing, so the pronoun and the verb must both be singular.", why: "“Library” is singular, so the sentence needs “it was.”" },
      { type: "mc", q: "Which sentence is the clearest?", o: ["Louis showed Barbier his idea, and he liked it.", "Louis showed Barbier his idea, and Barbier liked it.", "He showed him his idea, and he liked it.", "Louis showed him it, and he liked it."], a: 1,
        hint: "In which sentence can you tell exactly who liked the idea?", why: "Naming Barbier makes it clear who liked the idea." },
      { type: "fix", q: "The pronoun does not match its noun. Fix it.", sentence: "The dots were small, but a fingertip could feel it all at once.",
        answers: ["The dots were small, but a fingertip could feel them all at once."], hint: "What could the fingertip feel? Is it one thing or many?", why: "“Dots” is plural, so the pronoun is “them.”" }
    ]
  },
  writing: {
    prompt: "Louis Braille was only fifteen when he created his system. Write a paragraph about which of his qualities helped him succeed, using at least two examples from the reading. Make sure every pronoun clearly matches the noun it replaces.",
    min: 120, use: 3
  }
};

// ---------- Game content (true or false, timeline) ----------
Object.assign(window.FOLIO_LESSONS[5], {
  tf: [
    { s: "Before Gutenberg, books in Europe were copied by hand.", t: true, why: "Scribes copied every book by hand." },
    { s: "No one anywhere had printed anything before Gutenberg.", t: false, why: "Printers in China and Korea had printed for centuries." },
    { s: "Gutenberg's letters were carved out of wood.", t: false, why: "He cast them from metal." },
    { s: "Gutenberg made a thick, oil-based ink that stuck to metal.", t: true, why: "Ordinary ink ran off metal letters." },
    { s: "The first dated printed Hebrew book was Rashi's commentary on the Torah.", t: true, why: "It was printed in Italy in 1475." }
  ],
  timeline: [
    "Printers in China and Korea use carved blocks and movable type.",
    "Gutenberg begins casting metal letters in Mainz.",
    "Rashi's commentary on the Torah is printed in Italy.",
    "Printing presses are working in more than two hundred cities."
  ]
});
Object.assign(window.FOLIO_LESSONS[6], {
  tf: [
    { s: "Apollo 13 landed on the moon.", t: false, why: "The landing was canceled after the explosion." },
    { s: "An oxygen tank exploded in the service module.", t: true, why: "This caused the loss of oxygen and power." },
    { s: "The lunar module was built to keep three men alive for four days.", t: false, why: "It was built for two men for about two days." },
    { s: "The air filter fix used plastic bags, cardboard, a sock, and tape.", t: true, why: "Engineers designed it from items on board." },
    { s: "The crew came down in the Pacific Ocean.", t: true, why: "Three parachutes appeared over the Pacific." }
  ],
  timeline: [
    "Apollo 13 launches toward the moon.",
    "An oxygen tank explodes.",
    "The crew moves into the lunar module.",
    "Engineers invent a fix for the air filters.",
    "Parachutes open over the Pacific Ocean."
  ]
});
Object.assign(window.FOLIO_LESSONS[7], {
  tf: [
    { s: "Congress passed the railroad law during the Civil War.", t: true, why: "It passed in 1862, in the middle of the war." },
    { s: "The Central Pacific started in Omaha and built west.", t: false, why: "The Central Pacific started in Sacramento and built east." },
    { s: "Most of the Central Pacific's workers were immigrants from China.", t: true, why: "They made up the large majority of its workforce." },
    { s: "Chinese workers were paid more than white workers.", t: false, why: "They were paid less for the same dangerous work." },
    { s: "The two lines met at Promontory Summit in Utah.", t: true, why: "They met there on May 10, 1869." }
  ],
  timeline: [
    "Congress passes a law to build the railroad.",
    "Two companies start building toward each other.",
    "Workers blast tunnels through the Sierra Nevada.",
    "A golden spike is tapped into the last tie.",
    "A telegraph sends the message “DONE.”"
  ]
});
Object.assign(window.FOLIO_LESSONS[8], {
  tf: [
    { s: "Louis Braille was born blind.", t: false, why: "He became blind after an accident when he was three." },
    { s: "The raised-letter books were heavy and slow to read.", t: true, why: "They were huge, and reading them was painfully slow." },
    { s: "Barbier's night writing used up to twelve dots for a sound.", t: true, why: "That made it clever but complicated." },
    { s: "Braille's system was built on a cell of eight dots.", t: false, why: "It used six dots in two columns of three." },
    { s: "The school adopted braille two years after Louis died.", t: true, why: "He died in 1852, and the school adopted it in 1854." }
  ],
  timeline: [
    "Louis is hurt in his father's workshop.",
    "He enters the Royal Institute for Blind Youth.",
    "Charles Barbier visits the school.",
    "Louis creates his six-dot system.",
    "The school officially adopts braille."
  ]
});
