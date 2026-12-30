// Folio game layer: the shop catalog, power-ups, levels, endless badge tiers, and daily challenges.
// Used by both the student program and the teacher view.
(function () {
  'use strict';
  const F = window.Folio;
  const G = window.FolioGame = {};
  const CFG = (window.FOLIO_CONFIG && window.FOLIO_CONFIG.GAME) || {};
  G.PU_PER_MISSION = CFG.powerupsPerMission != null ? CFG.powerupsPerMission : 3;
  G.CHALLENGE_COINS = CFG.challengeCoins != null ? CFG.challengeCoins : 15;
  G.BOSS_HP = 12;
  G.SILVER_RATE = Math.max(1, CFG.silverPerGold || 2);
  G.TREAT_PRICE = 8;   // silver coins for a pet treat

  // Bonus goal: extra coins for each of his next missions. Null when he has no goal or it is finished.
  // shop.goalFrom = how many lessons he had finished when the goal began.
  G.bonusGoal = (user, done, shop) => {
    const b = CFG.bonusGoal; if (!b || shop.goalFrom == null) return null;
    if (!(b.users || []).map(x => String(x).toLowerCase()).includes(String(user || '').trim().toLowerCase())) return null;
    const n = Math.max(0, done - shop.goalFrom);
    return n < b.missions ? { n, of: b.missions, each: b.coinsEach, total: b.missions * b.coinsEach, got: n * b.coinsEach } : null;
  };

  // ---------- pets: they grow when he finishes missions ----------
  G.PETS = [
    { id: 'chick', name: 'Chick', st: ['\u{1F95A}', '\u{1F423}', '\u{1F425}', '\u{1F413}'], price: 80 },
    { id: 'fly', name: 'Butterfly', st: ['\u{1F95A}', '\u{1F41B}', '\u{1F342}', '\u{1F98B}'], price: 100 },
    { id: 'pup', name: 'Puppy', st: ['\u{1F9B4}', '\u{1F436}', '\u{1F415}', '\u{1F9AE}'], price: 120 },
    { id: 'pony', name: 'Pony', st: ['\u{1F9FA}', '\u{1F434}', '\u{1F40E}', '\u{1F3C7}'], price: 150 },
    { id: 'lion', name: 'Lion', st: ['\u{1F9FA}', '\u{1F431}', '\u{1F408}', '\u{1F981}'], price: 200 },
    { id: 'dino', name: 'Dinosaur', st: ['\u{1F95A}', '\u{1F98E}', '\u{1F995}', '\u{1F996}'], price: 12, gem: true }
  ];
  G.PET_AT = [0, 1, 5, 12];           // growth needed for each stage
  G.PET_STAGE = ['Just arrived', 'Little', 'Growing', 'Full-grown'];
  G.petStage = n => { let s = 0; G.PET_AT.forEach((x, i) => { if (n >= x) s = i; }); return s; };
  G.petEvery = stage => stage >= 3 ? 2 : stage >= 1 ? 4 : 0;   // how often it finds a power-up

  // ---------- the shop ----------
  // cat: power (used up when he uses it), avatar, theme, title, town (extra things for his town).
  // lvl: the level he needs before he can buy it. Prices are in coins.
  // Prices were rebalanced in Dec 2026 so every power-up can pay for itself.
  // Avatars, themes, titles, and town extras were cut to half price on Dec 23, 2026.
  // gem: true means it is bought with gems in the Gem Vault, not with coins (price is in gems).
  G.POWER = {
    hint:    { icon: '\u{1F4A1}', name: 'Hint Scroll',       price: 10, desc: 'Shows the hint and you still earn a gold coin. (The free hint earns a silver coin.)', where: 'Reading questions, spelling, words, and grammar' },
    fifty:   { icon: '\u2702\uFE0F', name: 'Fifty-Fifty',   price: 12, desc: 'Takes away two wrong answers.', where: 'Questions with 3 or more choices' },
    second:  { icon: '\u{1F504}', name: 'Second Chance',     price: 8,  desc: 'Gives you a second try on a True or False question.', where: 'True or False' },
    shield:  { icon: '\u{1F6E1}\uFE0F', name: 'Streak Shield', price: 10, desc: 'Your next miss will not break your streak.', where: 'Use it at the start of any round' },
    double:  { icon: '\u{1F4B0}', name: 'Double Coins',      price: 30, desc: 'Every coin from this round to the END of the mission counts twice. Use it early and do well, and you win back way more than it costs!', where: 'Start of any round with questions' },
    freeze:  { icon: '\u2744\uFE0F', name: 'Time Freeze',   price: 10, desc: 'Adds 15 seconds to the clock.', where: 'Lightning Round and Boss Battle' },
    magnet:  { icon: '\u{1F9F2}', name: 'Coin Magnet',       price: 12, desc: 'For one round, fixing a mistake on your second try still earns a coin.', where: 'Start of any round with questions' },
    booster: { icon: '\u{1F4E3}', name: 'Challenge Booster', price: 15, desc: 'Win today\u2019s challenge and it pays 45 coins instead of 15.', where: 'Start of any round' },
    charge:  { icon: '\u{1F50B}', name: 'Overcharge',        price: 12, desc: 'Raises the Lightning Round limit from 15 to 25 coins (Boss Battle: 30 to 50).', where: 'Lightning Round and Boss Battle' },
    map:     { icon: '\u{1F5FA}\uFE0F', name: 'Treasure Map', price: 20, desc: 'Score 90 or more on this mission and you find a treasure chest with 2 power-ups.', where: 'Start of any round' },
    lucky:   { icon: '\u{1F340}', name: 'Lucky Clover',    price: 15, desc: 'Every 5 in a row pays 6 extra coins instead of 2, until the end of the mission.', where: 'Start of any round with questions' },
    star:    { icon: '\u2B50', name: 'Star Bet',           price: 6,  desc: 'Get 3 stars on this round and win 15 coins!', where: 'Start of a question round' },
    head:    { icon: '\u{1F3C1}', name: 'Head Start',      price: 8,  desc: 'Start the Lightning Round with 4 coins, or start the Boss Battle with 3 hits on the Boss Bot.', where: 'Lightning Round and Boss Battle' },
    silver:  { icon: '\u{1F948}', name: 'Silver Rush',     price: 8,  desc: 'Every silver coin counts twice until the end of the mission.', where: 'Start of any round with questions' },
    sweep:   { icon: '\u{1F9F9}', name: 'Tile Sweep',      price: 8,  desc: 'Sweeps away the trick tiles for the whole Letter Lab round.', where: 'Start of Letter Lab' },
    peek:    { icon: '\u{1F440}', name: 'Letter Peek',     price: 8,  desc: 'Puts the first two letters in place, and you still earn a gold coin.', where: 'Letter Lab' },
    anchor:  { icon: '\u2693', name: 'Time Anchor',        price: 10, desc: 'Puts the first and last events in place for you.', where: 'Timeline' },
    snack:   { icon: '\u{1F356}', name: 'Pet Snack',       price: 12, desc: 'Your pet grows twice as much from this mission.', where: 'Start of any round, when you have a pet' },
    triple:  { icon: '\u{1F451}', name: 'Triple Coins',      price: 6, gem: true, desc: 'Every coin from this round to the END of the mission counts THREE times.', where: 'Start of any round with questions' },
    mega:    { icon: '\u{1F530}', name: 'Mega Shield',       price: 3, gem: true, desc: 'For one whole round, no miss can break your streak.', where: 'Start of any round with questions' }
  };
  // Power-ups that come free in chests and badge rewards (never the gem ones).
  G.COIN_POWERS = Object.keys(G.POWER).filter(id => !G.POWER[id].gem);
  const item = (cat, id, icon, name, price, lvl, extra) => Object.assign({ cat, id, icon, name, price, lvl: lvl || 1 }, extra || {});
  G.CATALOG = [
    ...Object.keys(G.POWER).map(id => item('power', id, G.POWER[id].icon, G.POWER[id].name, G.POWER[id].price, 1, { desc: G.POWER[id].desc, gem: !!G.POWER[id].gem })),
    // avatars: shown next to his name and level
    item('avatar', 'av-owl', '\u{1F989}', 'Owl', 40), item('avatar', 'av-fox', '\u{1F98A}', 'Fox', 40), item('avatar', 'av-turtle', '\u{1F422}', 'Turtle', 40),
    item('avatar', 'av-panda', '\u{1F43C}', 'Panda', 60, 3), item('avatar', 'av-penguin', '\u{1F427}', 'Penguin', 60, 3), item('avatar', 'av-bear', '\u{1F43B}', 'Bear', 75, 5),
    item('avatar', 'av-lion', '\u{1F981}', 'Lion', 100, 8), item('avatar', 'av-tiger', '\u{1F42F}', 'Tiger', 100, 8), item('avatar', 'av-eagle', '\u{1F985}', 'Eagle', 150, 12),
    item('avatar', 'av-dolphin', '\u{1F42C}', 'Dolphin', 150, 12), item('avatar', 'av-shark', '\u{1F988}', 'Shark', 200, 16), item('avatar', 'av-race', '\u{1F3CE}️', 'Race Car', 250, 18),
    item('avatar', 'av-rocket', '\u{1F680}', 'Rocket', 350, 21), item('avatar', 'av-crown', '\u{1F451}', 'Crown', 500, 25),
    // themes: change the colors of the whole program
    item('theme', 'th-ocean', '\u{1F30A}', 'Ocean', 150, 4, { desc: 'Cool blue water colors.', sw: ['#0B1E2D', '#4FD1FF'] }),
    item('theme', 'th-forest', '\u{1F332}', 'Forest', 150, 6, { desc: 'Deep green woods.', sw: ['#0F1E17', '#8BE36B'] }),
    item('theme', 'th-sunset', '\u{1F305}', 'Sunset', 225, 10, { desc: 'Warm orange and plum.', sw: ['#24121F', '#FF8A5B'] }),
    item('theme', 'th-space', '\u{1F30C}', 'Outer Space', 300, 14, { desc: 'Purple night sky with stars.', sw: ['#07061A', '#B69CFF'] }),
    item('theme', 'th-gold', '\u{1F3C6}', 'Champion Gold', 600, 22, { desc: 'Black and gold, for champions.', sw: ['#17130A', '#FFD54A'] }),
    // titles: shown under his name
    item('title', 'ti-reader', '\u{1F4D8}', 'Bookworm', 50, 2), item('title', 'ti-hunter', '\u{1F3F9}', 'Word Hunter', 75, 4),
    item('title', 'ti-speller', '\u{1F524}', 'Spelling Champ', 100, 7), item('title', 'ti-scout', '\u{1F9ED}', 'Story Scout', 100, 7),
    item('title', 'ti-guard', '\u{1F6E1}️', 'Grammar Guard', 150, 11), item('title', 'ti-captain', '⚓', 'Story Captain', 175, 13),
    item('title', 'ti-knight', '⚔️', 'Lexicon Knight', 250, 17), item('title', 'ti-editor', '\u{1F58B}️', 'Master Editor', 400, 21),
    item('title', 'ti-legend', '\u{1F451}', 'Legend of Letters', 750, 26),
    // town extras: he chooses these and they appear in his town (x, y = spot in the town picture, s = size)
    item('town', 'tw-tent', '⛺', 'Campsite', 75, 2, { x: 3, y: 3, s: .7 }), item('town', 'tw-boat', '⛵', 'Sailboat', 100, 4, { x: 57, y: 47, s: .7 }),
    item('town', 'tw-giraffe', '\u{1F992}', 'Giraffe', 125, 6, { x: 74, y: 3, s: .75 }), item('town', 'tw-elephant', '\u{1F418}', 'Elephant', 125, 6, { x: 42, y: 3, s: .8 }),
    item('town', 'tw-carousel', '\u{1F3A0}', 'Carousel', 175, 9, { x: 26, y: 46, s: .9 }), item('town', 'tw-island', '\u{1F3DD}️', 'Island', 200, 11, { x: 62, y: 46, s: 1.0 }),
    item('town', 'tw-volcano', '\u{1F30B}', 'Volcano', 250, 14, { x: 3, y: 46, s: 1.4 }), item('town', 'tw-moon', '\u{1F319}', 'Moon', 250, 15, { x: 80, y: 78, s: .8 }),
    item('town', 'tw-satellite', '\u{1F6F0}️', 'Satellite', 300, 17, { x: 46, y: 86, s: .7 }), item('town', 'tw-fireworks', '\u{1F386}', 'Fireworks', 350, 19, { x: 24, y: 70, s: 1.0 }),
    item('town', 'tw-trophy', '\u{1F3C6}', 'Golden Trophy', 500, 23, { x: 50, y: 15, s: .9 }),
    // ---------- the Gem Vault: things only gems can buy (price is in gems) ----------
    item('chest', 'gm-chest', '\u{1F381}', 'Mystery Chest', 3, 1, { gem: true, desc: 'Open it right away for 3 surprise power-ups.' }),
    item('avatar', 'gm-trex', '\u{1F996}', 'T-Rex', 8, 1, { gem: true }), item('avatar', 'gm-dragon', '\u{1F409}', 'Dragon', 12, 1, { gem: true }),
    item('avatar', 'gm-ufo', '\u{1F6F8}', 'UFO', 15, 1, { gem: true }), item('avatar', 'gm-diamond', '\u{1F48E}', 'Diamond', 25, 1, { gem: true }),
    item('title', 'gm-ti-hunter', '\u{1F48E}', 'Gem Hunter', 6, 1, { gem: true }), item('title', 'gm-ti-star', '\u{1F31F}', 'Superstar Reader', 15, 1, { gem: true }),
    item('title', 'gm-ti-grand', '\u{1F3C5}', 'Grand Champion', 30, 1, { gem: true }),
    item('theme', 'th-crystal', '\u{1F9CA}', 'Crystal', 20, 1, { gem: true, desc: 'Icy blue and pink crystal colors.', sw: ['#0A1A2A', '#7FF0FF'] }),
    item('theme', 'th-ruby', '\u2764\uFE0F', 'Ruby', 20, 1, { gem: true, desc: 'Deep red gem colors.', sw: ['#1E0A10', '#FF5C7A'] }),
    item('town', 'gm-tw-star', '\u{1F320}', 'Shooting Star', 8, 1, { gem: true, x: 60, y: 86, s: .7 }),
    item('town', 'gm-tw-dino', '\u{1F995}', 'Dinosaur', 10, 1, { gem: true, x: 44, y: 3, s: .75 }),
    item('town', 'gm-tw-coaster', '\u{1F3A2}', 'Roller Coaster', 14, 1, { gem: true, x: 1, y: 20, s: 1.1 }),
    item('town', 'gm-tw-gem', '\u{1F48E}', 'Giant Gem', 20, 1, { gem: true, x: 97, y: 20, s: .9 })
  ];
  G.byId = id => G.CATALOG.find(x => x.id === id);
  G.CATS = [['power', '⚡ Power-ups'], ['avatar', '\u{1F9D1} Avatars'], ['theme', '\u{1F3A8} Themes'], ['title', '\u{1F3F7}️ Titles'], ['town', '\u{1F3D8}️ Town'], ['gem', '\u{1F48E} Gem Vault']];
  G.inTab = (x, tab) => tab === 'gem' ? !!x.gem : (!x.gem && x.cat === tab);

  // Make sure a saved shop has every part we need.
  G.norm = shop => {
    const s = Object.assign({}, shop || {});
    s.spent = Number(s.spent) || 0;
    s.inv = Object.assign({}, s.inv || {});
    s.own = Array.isArray(s.own) ? s.own.slice() : [];
    s.equip = Object.assign({}, s.equip || {});
    s.stats = Object.assign({ bought: 0, used: 0, challenges: 0, bosses: 0, chests: 0 }, s.stats || {});
    s.log = Array.isArray(s.log) ? s.log.slice(-40) : [];
    s.gems = Number(s.gems) || 0;            // gems earned, ever
    s.gemSpent = Number(s.gemSpent) || 0;    // gems spent in the Gem Vault
    s.silver = Math.max(0, Number(s.silver) || 0);   // silver coins he is holding
    s.pets = Object.assign({}, s.pets || {});        // pet id: how much it has grown
    s.gemLog = Array.isArray(s.gemLog) ? s.gemLog.slice(-30) : [];
    return s;
  };
  G.earned = results => F.coins(results);
  G.balance = (results, shop) => Math.max(0, G.earned(results) - G.norm(shop).spent);
  G.puCount = shop => Object.values(G.norm(shop).inv).reduce((t, n) => t + (n || 0), 0);
  G.randomPower = () => { const ids = G.COIN_POWERS; return ids[Math.floor(Math.random() * ids.length)]; };
  G.gemWallet = shop => { const s = G.norm(shop); return Math.max(0, s.gems - s.gemSpent); };

  // ---------- gems: a rare second money, earned only by doing something special ----------
  G.GEMS = { challenge: 1, perfect: 2, boss: 2, streak10: 1, badge: 1, welcome: 5 };
  G.GEM_RULES = [
    ['\u{1F3AF}', 'Win the daily challenge', G.GEMS.challenge],
    ['\u{1F4AF}', 'Score a perfect 100', G.GEMS.perfect],
    ['\u2694\uFE0F', 'Beat the Boss Bot', G.GEMS.boss],
    ['\u{1F525}', 'Get 10 right in a row in one mission', G.GEMS.streak10],
    ['\u{1F3C5}', 'Reach a new badge level', G.GEMS.badge]
  ];

  // ---------- levels: every coin he ever earned counts, spending never lowers it ----------
  // Level L needs 100 + 10*(L-1) more coins than the level before.
  G.level = earned => {
    let lv = 1, need = 100, at = 0;
    while (earned >= at + need) { at += need; lv++; need = 100 + 10 * (lv - 1); }
    return { lv, at, need, into: earned - at, pct: Math.round(100 * (earned - at) / need) };
  };

  // ---------- badges that never run out ----------
  G.TIERS = [['Bronze', '#CD8A4E'], ['Silver', '#C9D2E3'], ['Gold', '#FFCC4D'], ['Platinum', '#7FE7DC'], ['Diamond', '#9FC3FF']];
  G.tierName = k => k <= G.TIERS.length ? G.TIERS[k - 1][0] : 'Legend ' + (k - G.TIERS.length);
  G.tierColor = k => k <= 0 ? '#3A456E' : k <= G.TIERS.length ? G.TIERS[k - 1][1] : '#FF8FD0';
  const days = rs => new Set(rs.map(r => String(r.completed_at || '').slice(0, 10)).filter(Boolean)).size;
  const weeks = rs => { const set = new Set(rs.map(r => r.lesson_num)); let n = 0; for (let w = 1; w <= F.WEEKS; w++) if ([1, 2, 3, 4].every(d => set.has((w - 1) * 4 + d))) n++; return n; };
  // steps: the first goals, then +step for every tier after that, forever.
  G.TRACKS = [
    { id: 'lessons', icon: '\u{1F4DA}', name: 'Bookworm', unit: 'lessons finished', steps: [1, 5, 10, 20, 30, 45, 60, 75, 90, 105], step: 15, val: (rs) => rs.length },
    { id: 'perfect', icon: '\u{1F4AF}', name: 'Perfectionist', unit: 'perfect 100s', steps: [1, 3, 5, 8, 12, 16, 20], step: 5, val: rs => rs.filter(r => r.score >= 100).length },
    { id: 'sharp', icon: '\u{1F3AF}', name: 'Sharpshooter', unit: 'lessons scored 90+', steps: [1, 5, 10, 15, 25, 35], step: 10, val: rs => rs.filter(r => r.score >= 90).length },
    { id: 'coins', icon: '\u{1FA99}', name: 'Coin Collector', unit: 'coins earned', steps: [250, 500, 1000, 1500, 2000, 3000], step: 1000, val: rs => F.coins(rs) },
    { id: 'reader', icon: '\u{1F4D6}', name: 'Super Reader', unit: 'perfect Reading sections', steps: [1, 3, 6, 10, 15, 20], step: 10, val: rs => rs.filter(r => F.isV2(r) && r.comp >= 35).length },
    { id: 'speller', icon: '\u{1F524}', name: 'Spelling Star', unit: 'perfect Words sections', steps: [1, 3, 6, 10, 15, 20], step: 10, val: rs => rs.filter(r => F.isV2(r) && r.spell >= 35).length },
    { id: 'grammar', icon: '\u{1F6E0}️', name: 'Grammar Pro', unit: 'perfect Grammar sections', steps: [1, 3, 6, 10, 15, 20], step: 10, val: rs => rs.filter(r => F.isV2(r) && r.gram >= 30).length },
    { id: 'weeks', icon: '\u{1F5D3}️', name: 'Week Warrior', unit: 'full weeks', steps: [1, 2, 4, 6, 9, 12, 16, 20, 25, 30], step: 5, val: rs => weeks(rs) },
    { id: 'days', icon: '\u{1F525}', name: 'Keep Showing Up', unit: 'days with a finished lesson', steps: [3, 7, 14, 21, 30, 45], step: 15, val: rs => days(rs) },
    { id: 'chal', icon: '\u{1F3AF}', name: 'Challenger', unit: 'daily challenges won', steps: [1, 3, 6, 10, 15, 20], step: 10, val: (rs, sh) => sh.stats.challenges },
    { id: 'boss', icon: '⚔️', name: 'Boss Slayer', unit: 'bosses beaten', steps: [1, 2, 4, 6, 9, 12], step: 4, val: (rs, sh) => sh.stats.bosses },
    { id: 'shop', icon: '\u{1F6D2}', name: 'Big Spender', unit: 'things bought in the shop', steps: [1, 5, 10, 20, 30, 45], step: 15, val: (rs, sh) => sh.stats.bought }
  ];
  G.TRACKS.push({ id: 'pet', icon: '\u{1F43E}', name: 'Pet Trainer', unit: 'pet growth', steps: [1, 5, 12, 20, 30, 45], step: 15, val: (rs, sh) => Object.values(sh.pets || {}).reduce((t, n) => t + n, 0) });
  G.goalFor = (t, k) => k <= t.steps.length ? t.steps[k - 1] : t.steps[t.steps.length - 1] + t.step * (k - t.steps.length);
  G.trackState = (t, rs, shop) => {
    const v = t.val(rs || [], G.norm(shop));
    let tier = 0; while (v >= G.goalFor(t, tier + 1)) tier++;
    const prev = tier ? G.goalFor(t, tier) : 0, next = G.goalFor(t, tier + 1);
    return { t, v, tier, next, pct: Math.max(0, Math.min(100, Math.round(100 * (v - prev) / (next - prev)))) };
  };
  G.allTracks = (rs, shop) => G.TRACKS.map(t => G.trackState(t, rs, shop));
  G.tiersTotal = (rs, shop) => G.allTracks(rs, shop).reduce((n, x) => n + x.tier, 0);
  G.medalHTML = (x, small) => `<span class="medal ${small ? 'sm' : ''} ${x.tier ? 'on' : ''}" style="--mc:${G.tierColor(x.tier)}" title="${F.esc(x.t.name)}: ${x.tier ? G.tierName(x.tier) : 'not yet'}">${x.t.icon}${x.tier ? `<i>${x.tier > G.TIERS.length ? '★' : x.tier}</i>` : ''}</span>`;

  // ---------- daily challenges (one per mission, the same one every time for that mission) ----------
  const secLog = (st, re) => (st.log || []).filter(x => re.test(x.name));
  const perfectRound = (st, re) => { const l = secLog(st, re); return l.length > 0 && l.every(x => x.p > 0 && x.e >= x.p); };
  G.CHALLENGES = [
    { id: 'streak8', text: 'Get 8 right in a row', test: st => (st.best || 0) >= 8 },
    { id: 'score90', text: 'Score 90 or more on this mission', test: (st, total) => total >= 90 },
    { id: 'gram', text: 'Get every Grammar Fix-It item right on the first try', test: st => perfectRound(st, /Grammar/) },
    { id: 'spell', text: 'Perfect spelling round (no second tries)', test: st => perfectRound(st, /Letter Lab|Spot the Speller/) },
    { id: 'trail', text: 'Perfect Question Trail', test: st => perfectRound(st, /Question Trail/) },
    { id: 'nopu', text: 'Finish the mission without using any power-ups', test: st => !(st.pu && st.pu.used && st.pu.used.length) },
    { id: 'bolt', text: 'Earn 12 or more coins in the last round', test: st => { const l = secLog(st, /Lightning|Final Review|Boss/); return l.length > 0 && l[l.length - 1].e >= 12; } },
    { id: 'stars', text: 'Get 3 stars on every question round', test: st => { const l = (st.log || []).filter(x => !/Reading|Lightning|Final Review|Boss/.test(x.name)); return l.length > 0 && l.every(x => x.p && x.e / x.p >= 0.9); } }
  ];
  G.challengeFor = n => {
    let h = 2166136261; const s = 'chal' + n;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return G.CHALLENGES[h % G.CHALLENGES.length];
  };
})();
