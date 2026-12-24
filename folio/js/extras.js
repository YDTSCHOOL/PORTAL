// Folio extras (Dec 24, 2026): collector cards, pets, the Moon Base, bosses, and more things for the shop.
// Everything he earns here is saved in his shop data: cards, pets, pet, base, trophies, road, x3.
(function () {
  'use strict';
  const F = window.Folio, G = window.FolioGame;

  // ---------- collector cards: 10 sets of 6. He never gets the same card twice. ----------
  // Each set: [id, name, icon, prize avatar, prize name, cards]. Finishing a set wins gems and an avatar no shop sells.
  G.CARD_SETS = [
    ['sea', 'Deep Sea', '🌊', '🐙', 'Octopus', [
      ['🐙', 'Octopus', 'It has three hearts and blue blood.'], ['🐋', 'Blue Whale', 'The largest animal that has ever lived.'], ['🦀', 'Crab', 'Many crabs can grow back a lost claw.'],
      ['🐬', 'Dolphin', 'It sleeps with half of its brain awake.'], ['🦈', 'Shark', 'Its skeleton is made of cartilage, not bone.'], ['🐡', 'Pufferfish', 'It gulps water to blow itself up like a ball.']]],
    ['bird', 'Bird Watch', '🪶', '🦉', 'Wise Owl', [
      ['🦉', 'Owl', 'Its feathers are shaped to make almost no sound.'], ['🐧', 'Emperor Penguin', 'It can stay under water for over 20 minutes.'], ['🦅', 'Bald Eagle', 'Its nest can weigh as much as a car.'],
      ['🦜', 'Parrot', 'It copies sounds without any vocal cords.'], ['🦩', 'Flamingo', 'It turns pink because of the food it eats.'], ['🦆', 'Duck', 'Water rolls right off its oily feathers.']]],
    ['wild', 'Wild Animals', '🐾', '🦒', 'Giraffe', [
      ['🦒', 'Giraffe', 'Its neck has seven bones, the same as yours.'], ['🐘', 'Elephant', 'Its trunk has thousands of muscles.'], ['🐻‍❄️', 'Polar Bear', 'Under its white fur, its skin is black.'],
      ['🦘', 'Kangaroo', 'A newborn is about the size of a jelly bean.'], ['🐪', 'Camel', 'Its hump stores fat, not water.'], ['🦥', 'Sloth', 'It climbs down about once a week.']]],
    ['space', 'Outer Space', '🪐', '👨‍🚀', 'Astronaut', [
      ['🪐', 'Saturn', 'Its rings are made mostly of ice.'], ['🌕', 'The Moon', 'Footprints there can last for millions of years.'], ['☀️', 'The Sun', 'A million Earths could fit inside it.'],
      ['🔴', 'Mars', 'It looks red because of rust in its soil.'], ['☄️', 'Comet', 'A ball of ice and dust with a glowing tail.'], ['🛰️', 'Space Station', 'It circles the Earth about 16 times a day.']]],
    ['inv', 'Inventions', '💡', '🤖', 'Robot', [
      ['💡', 'Light Bulb', 'One in California has glowed since 1901.'], ['☎️', 'Telephone', 'Bell called his helper from the next room in 1876.'], ['✈️', 'Airplane', 'The first flight lasted twelve seconds.'],
      ['🖍️', 'Crayon', 'The first Crayola box cost a nickel.'], ['🔑', 'Lock and Key', 'Ancient Egyptians had locks made of wood.'], ['🚲', 'Bicycle', 'Early ones had no pedals at all.']]],
    ['build', 'Great Builders', '🏗️', '👷', 'Builder', [
      ['🌉', 'Golden Gate Bridge', 'A safety net saved 19 workers.'], ['🗽', 'Statue of Liberty', 'She came from France in 350 pieces.'], ['🏙️', 'Empire State Building', 'It went up in a little over a year.'],
      ['🧱', 'Great Wall of China', 'It runs for thousands of miles.'], ['🚇', 'Channel Tunnel', 'Trains go under the sea to France.'], ['🌊', 'Hoover Dam', 'It holds back the mighty Colorado River.']]],
    ['earth', 'Wild Earth', '🌋', '🌋', 'Volcano', [
      ['🌋', 'Volcano', 'One made a new island near Iceland in 1963.'], ['⚡', 'Lightning', 'It is hotter than the surface of the sun.'], ['🌪️', 'Tornado', 'Its winds can pass 200 miles an hour.'],
      ['❄️', 'Snowflake', 'Almost every one has six sides.'], ['🏔️', 'Mount Everest', 'It is still growing a tiny bit each year.'], ['🌈', 'Rainbow', 'From an airplane, it can look like a full circle.']]],
    ['bug', 'Tiny Creatures', '🐜', '🐝', 'Busy Bee', [
      ['🐝', 'Honeybee', 'It dances to tell others where flowers are.'], ['🐜', 'Ant', 'It can lift many times its own weight.'], ['🕷️', 'Spider', 'For its weight, its silk is stronger than steel.'],
      ['🦋', 'Monarch Butterfly', 'It can fly thousands of miles to Mexico.'], ['🐌', 'Snail', 'It can sleep for months at a time.'], ['🦗', 'Cricket', 'It has ears on its front legs.']]],
    ['word', 'Word Masters', '📚', '✍️', 'Master Writer', [
      ['📖', 'Dictionary', 'Noah Webster worked on his for more than 20 years.'], ['✒️', 'Pen', 'People once wrote with feathers dipped in ink.'], ['🔤', 'Alphabet', '“The quick brown fox jumps over the lazy dog” has all 26 letters.'],
      ['⠿', 'Braille', 'Louis Braille worked it out as a teenager.'], ['🖨️', 'Printing Press', 'Gutenberg printed with movable metal letters.'], ['❓', 'Question Mark', 'It ends every good mystery.']]],
    ['food', 'Food Facts', '🍕', '🍕', 'Pizza', [
      ['🍯', 'Honey', 'It can last for thousands of years.'], ['🍿', 'Popcorn', 'A drop of water inside makes it pop.'], ['🧊', 'Popsicle', 'An 11-year-old invented it by accident.'],
      ['🍌', 'Banana', 'To a scientist, a banana is a berry.'], ['🥕', 'Carrot', 'Many carrots were once purple.'], ['🍫', 'Chocolate', 'It begins as the seeds of a cacao tree.']]]
  ].map(([id, name, icon, av, avName, cards], s) => ({ id, name, icon, av: 'cs-' + id, avIcon: av, avName, cards: cards.map(([i, n, f], k) => ({ id: s * 6 + k, icon: i, name: n, fact: f })) }));
  G.CARDS = G.CARD_SETS.reduce((a, s) => a.concat(s.cards.map(c => Object.assign(c, { set: s }))), []);
  G.CARD_PRICE = 60; G.SET_GEMS = 5;

  // ---------- pets: they grow when he finishes missions ----------
  G.PETS = [
    { id: 'chick', name: 'Chick', st: ['🥚', '🐣', '🐥', '🐓'], price: 80 },
    { id: 'pup', name: 'Puppy', st: ['🦴', '🐶', '🐕', '🦮'], price: 120 },
    { id: 'fly', name: 'Butterfly', st: ['🥚', '🐛', '🍂', '🦋'], price: 100 },
    { id: 'pony', name: 'Pony', st: ['🧺', '🐴', '🐎', '🏇'], price: 150 },
    { id: 'eagle', name: 'Eagle', st: ['🪺', '🐣', '🐤', '🦅'], price: 150 },
    { id: 'lion', name: 'Lion', st: ['🧺', '🐱', '🐈', '🦁'], price: 200 },
    { id: 'dragon', name: 'Dragon', st: ['🥚', '🦎', '🐊', '🐉'], price: 12, gem: true }
  ];
  G.PET_AT = [0, 1, 5, 12];           // missions together needed for each stage
  G.PET_STAGE = ['Just arrived', 'Little', 'Growing', 'Full-grown'];
  G.petStage = n => { let s = 0; G.PET_AT.forEach((x, i) => { if (n >= x) s = i; }); return s; };
  G.petEvery = stage => stage >= 3 ? 2 : stage >= 1 ? 4 : 0;   // how often it finds a power-up

  // ---------- the Moon Base: a second place to build, open after 10 town buildings ----------
  G.BASE_AT = 10;
  G.BASE = [
    ['🛖', 'Moon Hut', 12, 8, 1.0, 40], ['🚙', 'Moon Rover', 24, 3, .7, 40], ['🌍', 'View of Earth', 74, 66, 1.3, 50], ['🤖', 'Robot Helper', 34, 5, .7, 50], ['📡', 'Radio Dish', 44, 12, .95, 60],
    ['🌱', 'Greenhouse', 54, 5, .8, 60], ['🔭', 'Telescope', 64, 8, .85, 70], ['🪐', 'Saturn', 14, 70, 1.0, 80], ['🚀', 'Rocket Pad', 80, 12, 1.5, 100], ['👨‍🚀', 'Astronaut Crew', 71, 2, .75, 60],
    ['☄️', 'Comet', 46, 74, .8, 80], ['🎢', 'Moon Coaster', 2, 24, 1.3, 120], ['🛸', 'Visiting Ship', 34, 60, .9, 120], ['⛳', 'Moon Golf', 91, 4, .8, 70], ['🏟️', 'Moon Stadium', 50, 26, 1.3, 150]
  ].map(([icon, name, x, y, s, cost], i) => ({ i, icon, name, x, y, s, cost }));
  G.baseHTML = list => `<div class="town moon">${G.BASE.filter(t => list.includes(t.i)).map(t => `<span class="ti" style="left:${t.x}%;bottom:${t.y}%;font-size:calc(${t.s} * 17cqh);z-index:${100 - t.y}" title="${F.esc(t.name)}">${t.icon}</span>`).join('')}<div class="mground"></div>${list.length ? '' : '<p class="town-empty">Your Moon Base is empty. Pick something to build!</p>'}</div>`;

  // ---------- bosses: a new one each week, and beating one wins its trophy ----------
  G.BOSSES = [['🤖', 'Boss Bot'], ['🐲', 'Comma Dragon'], ['🦑', 'Ink Squid'], ['🦂', 'Typo Scorpion'], ['🦖', 'Grammar-saurus'], ['🌪️', 'Spelling Storm'], ['🥷', 'Word Ninja'], ['🗿', 'Stone Silent-E'], ['🏴‍☠️', 'Captain Run-On'], ['🐺', 'Fragment Wolf']]
    .map(([icon, name], i) => ({ i, icon, name }));
  G.bossFor = week => G.BOSSES[(Math.max(1, week) - 1) % G.BOSSES.length];

  G.ROAD = 5;   // every 5 missions he picks a Choice Chest

  // ---------- more for the shop ----------
  const add = (cat, id, icon, name, price, lvl, x) => G.CATALOG.push(Object.assign({ cat, id, icon, name, price, lvl }, x || {}));
  const POW = {
    life: { icon: '❤️', name: 'Extra Life', price: 8, desc: 'Three more tries at opening a safe.', where: 'Crack the Safe' },
    shovel: { icon: '⛏️', name: 'Golden Shovel', price: 12, desc: 'Three extra digs right away.', where: 'Treasure Dig' }
  };
  Object.keys(POW).forEach(id => { G.POWER[id] = POW[id]; G.COIN_POWERS.push(id); add('power', id, POW[id].icon, POW[id].name, POW[id].price, 1, { desc: POW[id].desc, gem: false }); });
  [['av-hedge', '🦔', 'Hedgehog', 50, 1], ['av-koala', '🐨', 'Koala', 60, 4], ['av-frog', '🐸', 'Frog', 60, 4], ['av-train', '🚂', 'Steam Train', 120, 9], ['av-detective', '🕵️', 'Detective', 175, 13], ['av-chess', '♟️', 'Chess Player', 200, 15], ['av-whale', '🐳', 'Whale', 250, 19], ['av-planet', '🪐', 'Planet', 400, 23], ['av-trophy', '🏆', 'Trophy', 600, 28]].forEach(a => add('avatar', ...a));
  add('theme', 'th-mint', '🌿', 'Mint', 175, 7, { desc: 'Cool mint and white.', sw: ['#0C2224', '#7CF2C8'] });
  add('theme', 'th-berry', '🫐', 'Blueberry', 250, 12, { desc: 'Rich blue and violet.', sw: ['#141233', '#8FA2FF'] });
  add('theme', 'th-lava', '🌋', 'Lava', 450, 20, { desc: 'Glowing red and black.', sw: ['#1C0B08', '#FF7A3C'] });
  [['ti-proof', '🔍', 'Proof Hunter', 90, 5], ['ti-safe', '🔐', 'Safe Cracker', 125, 9], ['ti-boss', '⚔️', 'Boss Beater', 225, 15], ['ti-mayor', '🎩', 'Mayor of the Town', 300, 18], ['ti-moon', '🌙', 'Moon Commander', 500, 24]].forEach(a => add('title', ...a));
  // prizes: never for sale, won by finishing a card set
  G.CARD_SETS.forEach(s => add('avatar', s.av, s.avIcon, s.avName, 0, 1, { prize: s.name }));

  // two more endless badges, and challenges that know the new rounds
  G.TRACKS.push(
    { id: 'cards', icon: '🃏', name: 'Card Collector', unit: 'cards collected', steps: [3, 10, 20, 30, 45, 60], step: 1000, val: (rs, sh) => (sh.cards || []).length },
    { id: 'pet', icon: '🐾', name: 'Pet Trainer', unit: 'missions with a pet', steps: [1, 5, 12, 20, 30, 45], step: 15, val: (rs, sh) => Object.values(sh.pets || {}).reduce((t, n) => t + n, 0) });
})();
