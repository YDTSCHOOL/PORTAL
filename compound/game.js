/* Compound game layer (4.3): tokens, daily challenges, streaks, the weekly League, the Rewards shop,
   and the Teacher view's engagement panel. Loaded after app.js; it wraps a few app functions rather than changing them.
   Set GAME_ON = false in core.js to switch all of it off. */

/* ================= Settings and helpers ================= */
const COIN = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6" fill="#E3C26F" stroke="#9A7426" stroke-width="1.4"/><circle cx="10" cy="10" r="5.4" fill="none" stroke="#9A7426" stroke-width="1.1"/><path d="M10 6.6v6.8" stroke="#9A7426" stroke-width="1.3"/></svg>';
const TOK_DAY = 10, TOK_QUIZ = 25, TOK_SWEEP = 15, TOK_WEEKLY = 40, TOK_BOSS = 5, BOSS_TOK_PER_DAY = 3;
const STREAK_PRIZE = {3:10, 5:20, 10:40, 15:50, 20:80, 30:120, 40:150, 50:200};
const LEAGUE_PRIZE = [50, 30, 15, 0, 0];
const INTEREST = 0.05, INTEREST_MAX = 20, SHIELD_MAX = 2;
const hashStr = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const addDays = (ds, n) => { const d = new Date(ds + "T12:00"); d.setDate(d.getDate() + n); return dstr(d) };
const shortDate = ds => new Date(ds + "T12:00").toLocaleDateString("en-US", {month:"short", day:"numeric"});

/* Game settings from the Teacher view (reward list, school days, days off). Falls back to core.js. */
let GCFG = {};
async function fetchGame() {
  try { const r = await rpc("finance_get_settings", {}); if (r && r.ok && r.game) GCFG = r.game } catch (e) {}
}
const schoolDays = () => Array.isArray(GCFG.school_days) && GCFG.school_days.length ? GCFG.school_days : SCHOOL_DAYS;
const daysOff = () => Array.isArray(GCFG.days_off) ? GCFG.days_off : [];
const isSchool = ds => schoolDays().includes(new Date(ds + "T12:00").getDay()) && !daysOff().includes(ds);
const rewardList = () => (Array.isArray(GCFG.rewards) && GCFG.rewards.length ? GCFG.rewards : DEFAULT_REWARDS).filter(r => r && r.name && r.cost > 0);
const lgWeek = () => weekDates()[0];
const weekSchoolDays = wk => [...Array(7)].map((_, i) => addDays(wk, i)).filter(isSchool);

/* ================= State ================= */
function normG(g) {
  g = g || {};
  return {tok: g.tok || 0, life: g.life || 0, ch: g.ch || null, chh: g.chh || {}, wk: g.wk || null,
    st: g.st || {n: 0, best: 0, last: null, chk: null}, shield: g.shield === undefined ? 1 : g.shield, dbl: g.dbl || null,
    inv: g.inv || {}, cost: g.cost || {}, lg: g.lg || null, lh: g.lh || [], iw: g.iw || null, red: g.red || [], bt: g.bt || {}, log: g.log || []};
}
(function () { const n0 = normState; normState = function (st) { const o = n0(st); o.g = normG(st && st.g); return o } })();
S.g = normG(S.g);

function earn(n, why, o) {
  o = o || {};
  if (!n) return 0;
  if (o.dbl && S.g.dbl === today()) n *= 2;
  S.g.tok += n; S.g.life += n;
  if (!o.noLeague) { ensureLeague(); S.g.lg.pts += n }
  S.g.log.push({d: today(), n, w: why}); if (S.g.log.length > 60) S.g.log = S.g.log.slice(-60);
  return n;
}

/* ================= Daily challenges ================= */
const CH = {
  finish:   {lv:1, t:"On the board",     d:"Finish a lesson day",                                           tok:5,  test:e => e.type === "day"},
  combo3:   {lv:1, t:"Hot hand",         d:"Get 3 answers in a row right on the first try",                tok:5,  test:e => e.type === "day" && e.maxCombo >= 3},
  mins20:   {lv:1, t:"Clocked in",       d:"Work for 20 active minutes today",                             tok:5,  test:() => actOf(today()).m >= 1200},
  combo5:   {lv:2, t:"On a roll",        d:"Reach a combo of 5 in a lesson day",                           tok:10, test:e => e.type === "day" && e.maxCombo >= 5},
  nohint:   {lv:2, t:"No lifelines",     d:"Finish a lesson day without pressing Hint",                    tok:10, test:e => e.type === "day" && !e.hint},
  dive3:    {lv:2, t:"Deep diver",       d:"Get 3 of 3 on the Deep Dive",                                  tok:10, test:e => e.type === "day" && e.dive === 3},
  boss:     {lv:2, t:"Boss fight",       d:"Beat a boss round",                                            tok:10, test:e => e.type === "boss" && e.won},
  caseclean:{lv:3, t:"Clean Case File",  d:"Answer every Case File question right on the first try",       tok:15, test:e => e.type === "day" && e.caseClean},
  perfect:  {lv:3, t:"Perfect day",      d:"Score 100% on a lesson day",                                   tok:15, test:e => e.type === "day" && e.pct === 100},
  fastboss: {lv:3, t:"Speedrun",         d:"Beat a boss round in under 75 seconds",                        tok:15, test:e => e.type === "boss" && e.won && e.secs < 75},
  two:      {lv:3, t:"Double shift",     d:"Finish 2 lesson days today",                                   tok:15, test:() => actOf(today()).n >= 2},
  quizpass: {lv:2, t:"Exam day",         d:"Pass this week's quiz",                                        tok:10, quiz:true, test:e => e.type === "quiz" && e.passed},
  quizhi:   {lv:3, t:"Top of the class", d:"Score 95% or better on the weekly quiz",                       tok:15, quiz:true, test:e => e.type === "quiz" && e.pct >= 95}
};
const LV = ["Easy", "Medium", "Hard"];
function genCh() {
  const t = today(); if (S.g.ch && S.g.ch.d === t && S.g.ch.ids.every(id => CH[id])) return;
  const rng = mulberry(hashStr(t + "|" + NAME)), nx = upNext();
  const quiz = !nx.none && WEEKS[nx.w - 1].days && WEEKS[nx.w - 1].days[nx.d - 1].quiz;
  const ids = quiz ? ["mins20", "quizpass", "quizhi"]
    : [1, 2, 3].map(lv => pick(rng, Object.keys(CH).filter(k => CH[k].lv === lv && !CH[k].quiz)));
  S.g.ch = {d: t, ids, done: [], sweep: false};
}
function chEvent(e) {
  genCh();
  const c = S.g.ch, got = [];
  c.ids.forEach(id => { if (!c.done.includes(id) && CH[id].test(e)) {
    c.done.push(id); got.push([`Challenge: ${CH[id].t}`, earn(CH[id].tok, "Challenge: " + CH[id].t, {dbl:true})]); wkBump("ch") } });
  if (c.done.length === c.ids.length && !c.sweep) { c.sweep = true; got.push(["Clean sweep", earn(TOK_SWEEP, "Clean sweep", {dbl:true})]) }
  S.g.chh[today()] = c.done.length;
  const keys = Object.keys(S.g.chh).sort(); if (keys.length > 40) keys.slice(0, keys.length - 40).forEach(k => delete S.g.chh[k]);
  return got;
}

/* ================= Weekly challenge ================= */
const WCH = {
  goal:   {t:"Full week",     d:n => `Finish ${n} lesson days this week`,            base:WEEKLY_GOAL, cnt:() => weekCount()},
  bosses: {t:"Boss hunter",   d:n => `Beat ${n} boss rounds this week`,              base:3},
  dives:  {t:"Scholar",       d:n => `Get 3 of 3 on ${n} Deep Dives this week`,      base:3},
  ch:     {t:"Challenger",    d:n => `Complete ${n} daily challenges this week`,     base:7},
  combo:  {t:"Sharpshooter",  d:n => `Reach a combo of 6 on ${n} different days`,    base:2}
};
const wkNeed = id => { const days = weekSchoolDays(lgWeek()).length || 1; return Math.max(1, Math.min(WCH[id].base, Math.round(WCH[id].base * Math.min(days, 4) / 4))) };
const wkCount = () => { const w = S.g.wk; return WCH[w.id].cnt ? WCH[w.id].cnt() : w.c };
function ensureWeekly() {
  const wk = lgWeek(); if (S.g.wk && S.g.wk.w === wk && WCH[S.g.wk.id]) return;
  const ids = Object.keys(WCH), prev = S.g.wk && S.g.wk.id;
  let id = pick(mulberry(hashStr(wk + "|wk|" + NAME)), ids); if (id === prev) id = ids[(ids.indexOf(id) + 1) % ids.length];
  S.g.wk = {w: wk, id, c: 0, done: false, cd: null};
}
const WBUMP = {boss:"bosses", dive:"dives", ch:"ch", combo:"combo"};
function wkBump(kind) {
  ensureWeekly(); const w = S.g.wk; if (w.id !== WBUMP[kind]) return;
  if (kind === "combo") { if (w.cd === today()) return; w.cd = today() }
  w.c++;
}
function wkCheck() {
  ensureWeekly(); const w = S.g.wk;
  if (w.done || wkCount() < wkNeed(w.id)) return [];
  w.done = true; return [[`Weekly challenge: ${WCH[w.id].t}`, earn(TOK_WEEKLY, "Weekly challenge: " + WCH[w.id].t)]];
}

/* ================= Streak ================= */
/* A streak counts school days in a row with a finished lesson day. Days off and non-school days don't break it.
   A missed school day uses a streak shield if he has one; otherwise the streak starts over. */
function streakScan() {
  const st = S.g.st, t = today(), y = addDays(t, -1), out = {used: [], broke: 0};
  if (!st.last) { st.chk = y; return out }
  let dd = addDays(st.chk && st.chk > st.last ? st.chk : st.last, 1);
  while (dd < t) {
    if (isSchool(dd) && !(actOf(dd).n > 0)) {
      if (S.g.shield > 0) { S.g.shield--; out.used.push(dd) }
      else { out.broke = st.n; st.n = 0; st.last = null; S.g.shield += out.used.length; out.used = []; break } // shields aren't wasted on a streak that ends anyway
    }
    dd = addDays(dd, 1);
  }
  st.chk = y; return out;
}
function streakHit() {
  const st = S.g.st, t = today(); streakScan();
  if (st.last === t) return [];
  st.n++; st.last = t; st.best = Math.max(st.best, st.n);
  const p = STREAK_PRIZE[st.n];
  return p ? [[`${st.n}-day streak`, earn(p, `${st.n}-day streak`)]] : [[`Streak: ${st.n} day${st.n > 1 ? "s" : ""}`, 0]];
}

/* ================= The League ================= */
/* Each week he trades against four computer-run firms. Their scores grow through the school days of the week;
   his score is the tokens he earns that week. Top 2 move up a tier, last place moves down. */
const FIRMS = ["Hudson Capital","Granite Partners","Blue Harbor Fund","Ironwood Trading","Summit Ridge Capital","Redline Capital",
  "Northgate Asset Management","Cedar Point Fund","Atlas Securities","Keystone Traders","Silver Oak Capital","Beacon Street Fund"];
const TIERS = [["Bronze", .25, .75], ["Silver", .4, .9], ["Gold", .55, 1.0], ["Platinum", .65, 1.1], ["Diamond", .75, 1.2], ["Wall Street", .85, 1.3]];
const PAR_DAY = 35; // about what a good school day earns: a lesson day, two or three challenges, and part of a sweep
function ensureLeague() { if (!S.g.lg) S.g.lg = {w: lgWeek(), tier: 0, pts: 0} }
function lgBoard(lg, final) {
  const days = weekSchoolDays(lg.w), rng = mulberry(hashStr(lg.w + "|" + lg.tier + "|" + NAME));
  const names = shuffle(rng, FIRMS).slice(0, 4), [, lo, hi] = TIERS[lg.tier], par = PAR_DAY * days.length, t = today(), nm = nowMin();
  const bots = names.map(n => {
    const target = par * (lo + rng() * (hi - lo)), w = days.map(() => .4 + rng() * 1.2), tw = w.reduce((a, b) => a + b, 0) || 1;
    let v = 0; days.forEach((ds, i) => { if (final || ds < t) v += w[i]; else if (ds === t) v += w[i] * Math.min(1, Math.max(0, (nm - 480) / 480)) });
    return {name: n, pts: Math.round(target * v / tw)};
  });
  return bots.concat([{name: "You", pts: lg.pts, me: true}]).sort((a, b) => b.pts - a.pts || (a.me ? -1 : b.me ? 1 : 0));
}
function settleLeague(lg) {
  const days = weekSchoolDays(lg.w);
  if (!days.length) return {lg, place: 0, tier: lg.tier, newTier: lg.tier, prize: 0, void: true};
  const board = lgBoard(lg, true), place = board.findIndex(r => r.me) + 1;
  let nt = lg.tier; if (place <= 2 && lg.pts > 0) nt = Math.min(TIERS.length - 1, nt + 1); if (place === 5) nt = Math.max(0, nt - 1);
  const prize = lg.pts > 0 ? LEAGUE_PRIZE[place - 1] : 0;
  return {lg, place, tier: lg.tier, newTier: nt, prize};
}
const ord = n => n + ({1:"st", 2:"nd", 3:"rd"}[n] || "th");

/* ================= Start of each session: new day, new week ================= */
let gsKey = "";
async function gameStart() {
  if (!GAME_ON) return;
  const k = NAME + "|" + today(); if (gsKey === k) return; gsKey = k;
  if (!DEMO) await Promise.race([fetchGame(), new Promise(r => setTimeout(r, 3000))]);
  const notes = [], logs = [], wk = lgWeek();
  // the week rolled over: settle the League, pay interest, new weekly challenge
  ensureLeague();
  if (S.g.lg.w !== wk) {
    const r = settleLeague(S.g.lg);
    if (!r.void) {
      const up = r.newTier > r.tier, down = r.newTier < r.tier;
      if (r.prize) earn(r.prize, `League: ${ord(r.place)} place`, {noLeague: true});
      S.g.lh.push({w: r.lg.w, tier: r.tier, place: r.place, pts: r.lg.pts}); if (S.g.lh.length > 30) S.g.lh = S.g.lh.slice(-30);
      notes.push(`<b>Last week's League:</b> you finished <b>${ord(r.place)}</b> of 5 in the ${TIERS[r.tier][0]} League with ${r.lg.pts} tokens.` +
        (r.prize ? ` Prize: +${r.prize} tokens.` : "") +
        (up ? ` <b>Promoted to the ${TIERS[r.newTier][0]} League!</b>` : down ? ` You dropped to the ${TIERS[r.newTier][0]} League. Win it back this week.` : ` You stay in the ${TIERS[r.newTier][0]} League.`));
      logs.push(`League week of ${shortDate(r.lg.w)}: ${ord(r.place)} in ${TIERS[r.tier][0]}${up ? ", promoted" : down ? ", moved down" : ""}`);
    }
    S.g.lg = {w: wk, tier: r.newTier, pts: 0};
  }
  if (S.g.iw !== wk) {
    if (S.g.iw) { const i = Math.min(INTEREST_MAX, Math.floor(S.g.tok * INTEREST)); if (i > 0) { earn(i, "Savings interest", {noLeague: true}); notes.push(`<b>Interest paid:</b> your saved tokens earned +${i} this week, like money in a savings account.`) } }
    S.g.iw = wk;
  }
  ensureWeekly();
  const sc = streakScan();
  if (sc.used.length) notes.push(`<b>A streak shield saved your streak.</b> It covered ${sc.used.map(shortDate).join(" and ")}. ${S.g.shield ? `You have ${S.g.shield} left.` : "You have none left. You can buy more in Rewards."}`);
  if (sc.broke) { notes.push(`Your ${sc.broke}-day streak ended. Finish a lesson day today to start a new one.`); logs.push(`Streak of ${sc.broke} days ended`) }
  genCh(); chEvent({type: "tick"});
  if (logs.length) save("game", logs.join("; ")); else save();
  if (notes.length) gModal("While you were away", notes.map(n => `<p>${n}</p>`).join(""));
}
function gModal(title, html) {
  const m = document.createElement("div"); m.className = "gmodal";
  m.innerHTML = `<div class="card"><h3>${title}</h3>${html}<div style="text-align:right;margin-top:8px"><button class="btn" id="gmOk">OK</button></div></div>`;
  document.body.appendChild(m); $("gmOk").focus(); $("gmOk").onclick = () => m.remove();
}

/* ================= Hooks into the lesson engine ================= */
function tokLines(lines) {
  const tot = lines.reduce((a, x) => a + (x[1] || 0), 0); if (!lines.length) return;
  const box = $("resBox"), html = `<div class="tokbox">${COIN}<b>${tot ? "+" + tot + " tokens" : "Tokens"}</b><span>${lines.map(x => esc(x[0]) + (x[1] ? ` +${x[1]}` : "")).join(" &middot; ")}</span></div>`;
  const a = box.querySelector(".boss-card") || box.querySelector(".row");
  if (a) a.insertAdjacentHTML("beforebegin", html); else box.insertAdjacentHTML("beforeend", html);
  sideTok();
}
(function () {
  const fd0 = finishDay;
  finishDay = function (timedOut) {
    if (!GAME_ON || L.boss) return fd0.apply(this, arguments);
    const day = L.day, pct = Math.round(L.pts / L.qs.length * 100), passed = day.quiz ? pct >= PASS_MARK : pct >= MASTERY;
    const hint = Object.values(L.qh || {}).some(h => h.hint || h.setup);
    const kq = L.qs.map((q, i) => [q, i]).filter(([q]) => q.kase), caseClean = kq.length > 0 && kq.every(([, i]) => L.res[i] === 1);
    const maxCombo = L.maxCombo, dive = L.diveScore;
    fd0.apply(this, arguments);
    const lines = [];
    if (passed) { lines.push(day.quiz ? ["Quiz passed", earn(TOK_QUIZ, "Weekly quiz passed")] : ["Lesson day", earn(TOK_DAY, "Lesson day finished")]); lines.push(...streakHit()) }
    const e = day.quiz ? {type: "quiz", passed, pct} : passed ? {type: "day", pct, maxCombo, hint, caseClean, dive} : {type: "fail"};
    if (e.type === "day") { if (dive === 3) wkBump("dive"); if (maxCombo >= 6) wkBump("combo") }
    lines.push(...chEvent(e), ...wkCheck());
    tokLines(lines); save();
  };
  const fb0 = finishBoss;
  finishBoss = function (timedOut) {
    if (!GAME_ON) return fb0.apply(this, arguments);
    const right = L.res.filter(x => x === 1).length, secs = Math.min(BOSS_SECONDS, Math.round((Date.now() - L.t0) / 1000)), won = !timedOut && right >= BOSS_WIN;
    fb0.apply(this, arguments);
    const lines = [];
    if (won) { wkBump("boss"); const t = today(); S.g.bt = {[t]: (S.g.bt[t] || 0)}; if (S.g.bt[t] < BOSS_TOK_PER_DAY) { S.g.bt[t]++; lines.push(["Boss beaten", earn(TOK_BOSS, "Boss beaten")]) } }
    lines.push(...chEvent({type: "boss", won, secs}), ...wkCheck());
    tokLines(lines); save();
  };
})();

/* ================= Dashboard ================= */
function chCardHTML() {
  genCh(); ensureWeekly();
  const c = S.g.ch, w = S.g.wk, need = wkNeed(w.id), have = Math.min(need, wkCount()), dbl = S.g.dbl === today();
  return `<div class="card chcard"><h3>Today's challenges <span class="tag ${c.done.length === 3 ? "good" : "gold"}">${c.done.length} of 3</span>${dbl ? ` <span class="tag good">Double tokens</span>` : ""}<span class="hnote">All 3: +${TOK_SWEEP} bonus</span></h3>
    <div class="chlist">${c.ids.map(id => { const x = CH[id], ok = c.done.includes(id);
      return `<div class="ch ${ok ? "done" : ""}"><span class="ck">${ok ? "&#10003;" : ""}</span><div class="ct"><span class="lv lv${x.lv}">${LV[x.lv - 1]}</span> <b>${x.t}:</b> <span class="cd">${x.d}</span></div><span class="tk">${COIN}+${x.tok * (dbl ? 2 : 1)}</span></div>` }).join("")}</div>
    <div class="wkch ${w.done ? "done" : ""}"><div class="ct"><b>Weekly:</b> <span>${WCH[w.id].d(need)}</span></div><div class="meter gold"><i style="width:${have / need * 100}%"></i></div><span class="tk">${w.done ? "Done" : `${have}/${need}`} &middot; ${COIN}+${TOK_WEEKLY}</span></div>
    </div>`;
}
function leagueMiniHTML() {
  ensureLeague(); const lg = S.g.lg, b = lgBoard(lg, false), me = b.findIndex(r => r.me) + 1, top = lg.tier === TIERS.length - 1;
  return `<div class="card lgmini"><h3>${TIERS[lg.tier][0]} League <span class="muted">${me <= 2 ? (top ? "you're on top" : "promotion zone") : me === 5 && lg.tier ? "danger zone" : "top 2 move up"}</span><button class="btn small ghost" id="goLeague">Open</button></h3>
    <table class="tbl lgt">${b.map((r, i) => `<tr class="${r.me ? "me" : ""} ${i < 2 && !top ? "up" : i === 4 && lg.tier ? "down" : ""}"><td class="pl">${i + 1}</td><td>${r.me ? `<b>You</b>` : esc(r.name)}</td><td class="num">${r.pts}</td></tr>`).join("")}</table></div>`;
}
function tokKPI() {
  const st = S.g.st;
  return `<div class="k">Tokens</div><div class="v tokv">${COIN}${S.g.tok.toLocaleString("en-US")}</div><div class="s">${st.n ? `Streak: ${st.n} day${st.n > 1 ? "s" : ""}${st.last === today() ? "" : ", keep it going"}` : "Streak: start one today"}</div>`;
}
(function () {
  const rd0 = renderDash;
  renderDash = function () {
    rd0.apply(this, arguments);
    if (!GAME_ON) return;
    const deco = () => {
      if (CUR_SCREEN !== "dash") return;
      const kp = $("dash").querySelectorAll(".kpi"), cards = $("dash").querySelectorAll(".dash-grid > .card");
      if (kp[1]) kp[1].innerHTML = tokKPI();
      if (cards[1]) cards[1].outerHTML = chCardHTML();
      if (cards[2]) cards[2].outerHTML = leagueMiniHTML();
      if ($("goLeague")) $("goLeague").onclick = renderLeague;
      sideTok();
    };
    deco();
    gameStart().then(deco);
  };
})();

/* ================= League page ================= */
function renderLeague() {
  ensureLeague(); ensureWeekly(); genCh();
  const lg = S.g.lg, b = lgBoard(lg, false), top = lg.tier === TIERS.length - 1, st = S.g.st, wd = weekDates(), dn = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const last = S.g.lh.slice(-4).reverse();
  $("league").innerHTML = `
   <div class="card"><div class="lghead"><div><span class="eyebrow">Week of ${shortDate(lg.w)}</span><h2>${TIERS[lg.tier][0]} League</h2></div>
     <div class="tiers">${TIERS.map((t, i) => `<span class="${i === lg.tier ? "cur" : i < lg.tier ? "past" : ""}">${t[0]}</span>`).join("")}</div></div>
    <table class="tbl lgt big"><tr><th></th><th>Trader</th><th class="num">Tokens this week</th><th class="num">Prize</th></tr>
     ${b.map((r, i) => `<tr class="${r.me ? "me" : ""} ${i < 2 && !top ? "up" : i === 4 && lg.tier ? "down" : ""}"><td class="pl">${i + 1}</td><td>${r.me ? `<b>You (${esc(NAME)})</b>` : esc(r.name)}</td><td class="num">${r.pts}</td><td class="num">${LEAGUE_PRIZE[i] ? "+" + LEAGUE_PRIZE[i] : ""}</td></tr>`).join("")}</table>
    <p class="muted" style="font-size:13px;margin:10px 0 0">You are trading against four computer-run firms. Their scores go up every school day, whether you work or not. Your score is the tokens you earn this week. On Saturday night the top 2 ${top ? "keep their crown" : "move up a League"}${lg.tier ? " and last place moves down" : ""}. Higher Leagues have tougher firms.</p>
    ${last.length ? `<p class="muted" style="font-size:13px;margin:6px 0 0">Past weeks: ${last.map(h => `${ord(h.place)} in ${TIERS[h.tier][0]}`).join(", ")}.</p>` : ""}
   </div>
   <div class="lgside">
    <div class="card"><h3>Streak</h3><div class="stk"><b>${st.n}</b><span>school day${st.n === 1 ? "" : "s"} in a row<br><span class="muted">Best: ${st.best}. Shields: ${S.g.shield} of ${SHIELD_MAX}.</span></span></div>
     <div class="wkstrip">${wd.map((d, i) => { const a = actOf(d), sch = isSchool(d); return `<div class="${d === today() ? "td" : ""} ${a.n ? "has" : ""} ${sch ? "" : "off"}"><span>${dn[i]}</span><b>${a.n ? "&#10003;" : sch ? (d < today() ? "&times;" : "&middot;") : ""}</b><em>${sch ? "" : "off"}</em></div>` }).join("")}</div>
     <p class="muted" style="font-size:12.5px;margin:8px 0 0">Prizes at 3, 5, 10, 15, 20, 30 days. A shield covers one missed school day.</p></div>
    <div class="card"><h3>How to earn tokens</h3><table class="tbl earn">
     <tr><td>Finish a lesson day</td><td class="num">+${TOK_DAY}</td></tr><tr><td>Pass a weekly quiz</td><td class="num">+${TOK_QUIZ}</td></tr>
     <tr><td>Daily challenges (easy, medium, hard)</td><td class="num">+5, +10, +15</td></tr><tr><td>All 3 challenges in one day</td><td class="num">+${TOK_SWEEP}</td></tr>
     <tr><td>Weekly challenge</td><td class="num">+${TOK_WEEKLY}</td></tr><tr><td>Beat a boss (up to 3 a day)</td><td class="num">+${TOK_BOSS}</td></tr>
     <tr><td>League: 1st, 2nd, 3rd</td><td class="num">+50, +30, +15</td></tr><tr><td>Savings interest on uninvested tokens, weekly</td><td class="num">5% (up to ${INTEREST_MAX})</td></tr></table></div>
   </div>`;
  show("league");
}

/* ================= Rewards (the Vault) ================= */
const POWER = [
  {id:"shield", name:"Streak shield", desc:`Covers one missed school day so your streak survives. You can hold ${SHIELD_MAX}.`, cost:40},
  {id:"double", name:"Double-token day", desc:"Today's challenges pay double. Buy it before you finish them.", cost:30}
];
/* The Market: he can invest tokens in five simulated funds. Prices move every market day (Mon-Fri) from one shared,
   repeatable simulation, with occasional news events tied to what the course teaches (rates, inflation, earnings, trade). */
const FUNDS = [
  {id:"bond", name:"Treasury Bond Fund",     risk:"Low",    mu:.0004, sd:.0018, about:"Loans to the U.S. government. Slow and steady."},
  {id:"sp",   name:"S&P 500 Index Fund",     risk:"Medium", mu:.0010, sd:.0090, about:"The 500 biggest U.S. companies in one fund."},
  {id:"gold", name:"Gold Fund",              risk:"Medium", mu:.0003, sd:.0110, about:"Tends to rise when people are nervous or prices are climbing."},
  {id:"em",   name:"Emerging Markets Fund",  risk:"High",   mu:.0007, sd:.0160, about:"Companies in fast-growing countries. Big swings."},
  {id:"tech", name:"Tech Growth Fund",       risk:"High",   mu:.0014, sd:.0210, about:"Young, fast-growing tech companies. The biggest swings."}
];
const MKT_START = "2026-11-02";
const MKT_EVENTS = [
  {h:"The Fed raises interest rates by a quarter point",       m:{bond:-.006, sp:-.015, tech:-.03,  em:-.02,  gold:-.005}},
  {h:"The Fed cuts interest rates",                             m:{bond:.006,  sp:.015,  tech:.03,   em:.02,   gold:.008}},
  {h:"Inflation comes in hotter than expected",                 m:{bond:-.008, sp:-.012, tech:-.02,  em:-.01,  gold:.02}},
  {h:"Inflation cools faster than expected",                    m:{bond:.006,  sp:.012,  tech:.02,   gold:-.012}},
  {h:"Strong jobs report: hiring beats forecasts",              m:{sp:.012,    tech:.015, em:.01,    bond:-.003}},
  {h:"A giant tech company misses its earnings forecast",       m:{tech:-.045, sp:-.008}},
  {h:"Chipmaker earnings smash expectations",                   m:{tech:.04,   sp:.009}},
  {h:"The dollar weakens against other currencies",             m:{em:.025,    gold:.012}},
  {h:"Trade tensions rise between major economies",             m:{em:-.03,    sp:-.01,   tech:-.015, gold:.015}},
  {h:"Recession fears grow as factory orders fall",             m:{sp:-.02,    tech:-.025, em:-.02,   bond:.006, gold:.015}},
  {h:"GDP growth beats expectations",                           m:{sp:.012,    tech:.012, em:.01}},
  {h:"Oil prices spike after a supply cut",                     m:{sp:-.01,    em:-.012,  gold:.01,  tech:-.008}}
];
let MKT = null;
function market() {
  const t = today(); if (MKT && MKT.t === t) return MKT;
  const px = {}, hist = {}, dates = [], news = []; FUNDS.forEach(f => { px[f.id] = 100; hist[f.id] = [] });
  for (let d = MKT_START; d <= t; d = addDays(d, 1)) {
    const dow = new Date(d + "T12:00").getDay(); if (dow === 0 || dow === 6) continue;
    const rng = mulberry(hashStr("mkt|" + d)); const ev = rng() < .16 ? MKT_EVENTS[Math.floor(rng() * MKT_EVENTS.length)] : null;
    if (ev) news.push({d, h: ev.h, m: ev.m});
    FUNDS.forEach(f => { const g = Math.sqrt(-2 * Math.log(rng() || 1e-9)) * Math.cos(2 * Math.PI * rng());
      px[f.id] *= 1 + Math.max(-.12, f.mu + f.sd * g + (ev && ev.m[f.id] || 0)); hist[f.id].push(px[f.id]) });
    dates.push(d);
  }
  return MKT = {t, px, hist, dates, news};
}
const pctTxt = x => (x >= 0 ? "+" : "−") + Math.abs(x * 100).toFixed(1) + "%";
const chg = (id, n) => { const h = market().hist[id], a = h[h.length - 1 - n] || h[0]; return h[h.length - 1] / a - 1 };
const holdVal = id => Math.floor((S.g.inv[id] || 0) * market().px[id]);
const investedVal = () => FUNDS.reduce((a, f) => a + holdVal(f.id), 0);
let mktSel = "sp";
/* Price chart scaled to the price range, so moves are easy to see */
function mktChart(vals, dates) {
  const W = 420, H = 190, L = 40, B = 22, T = 8, R = 10, lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * .12 || 1, mn = lo - pad, mx = hi + pad;
  const x = i => L + (W - L - R) * i / Math.max(1, vals.length - 1), y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
  const col = vals[vals.length - 1] >= vals[0] ? "var(--good)" : "var(--bad)";
  let g = ""; for (let k = 0; k <= 3; k++) { const v = mn + (mx - mn) * k / 3; g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(0)}</text>` }
  dates.forEach((d, i) => { if (i % 7 === 0) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${shortDate(d)}</text>` });
  g += `<polygon points="${L},${H - B} ${vals.map((v, i) => x(i) + "," + y(v)).join(" ")} ${x(vals.length - 1)},${H - B}" fill="${col}" opacity=".08"/>`;
  g += `<polyline fill="none" stroke="${col}" stroke-width="2.5" points="${vals.map((v, i) => x(i) + "," + y(v)).join(" ")}"/>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Price chart">${g}</svg>`;
}
let vaultTab = "real", MYRW = null;
async function fetchMyRewards() {
  if (DEMO || !TOKEN) return;
  try { const r = await rpc("finance_my_rewards", {p_token: TOKEN}); if (r && r.ok) MYRW = r.rewards } catch (e) { MYRW = null }
}
function renderVault() {
  const tok = S.g.tok, M = market();
  const item = (key, name, desc, cost, state) => `<div class="shop-row"><div><b>${esc(name)}</b>${desc ? `<span>${esc(desc)}</span>` : ""}</div><span class="tk">${COIN}${cost}</span>${
    state ? `<span class="tag plain">${state}</span>` : `<button class="btn small ${tok >= cost ? "" : "ghost"}" data-buy="${key}" ${tok >= cost ? "" : "disabled"}>${tok >= cost ? "Buy" : `Need ${cost - tok} more`}</button>`}</div>`;
  let body = "";
  if (vaultTab === "real") {
    const mine = (MYRW || S.g.red.map(r => ({item: r.n, cost: r.c, at: r.d + "T12:00", given_at: null}))).slice(0, 5);
    body = `<p class="muted tabnote">Spend tokens on a real reward. Your teacher gets a message and will give it to you.</p>
      ${rewardList().map((r, i) => item("r" + i, r.name, "", r.cost)).join("")}
      ${mine.length ? `<h4 class="mini">Your rewards</h4>${mine.map(m => `<div class="myrw"><span>${esc(m.item)}</span><span class="muted">${shortDate(String(m.at).slice(0, 10))}</span>${m.given_at ? `<span class="tag good">Given</span>` : `<span class="tag gold">Waiting for your teacher</span>`}</div>`).join("")}` : ""}`;
  } else if (vaultTab === "power") {
    body = `<p class="muted tabnote">Power-ups help you keep your streak and earn more.</p>` +
      POWER.map(p => item(p.id, p.name, p.desc, p.cost, p.id === "shield" && S.g.shield >= SHIELD_MAX ? `You have ${SHIELD_MAX}` : p.id === "double" && S.g.dbl === today() ? "Active today" : p.id === "double" && S.g.ch && S.g.ch.d === today() && S.g.ch.done.length === 3 ? "Challenges done" : "")).join("");
  } else {
    body = `<p class="muted tabnote">Invest your tokens. Prices move every market day. You can win or lose. Selling turns your shares back into tokens.</p>` +
      FUNDS.map(f => { const v = holdVal(f.id), c = S.g.cost[f.id] || 0, d1 = chg(f.id, 1), d20 = chg(f.id, 20);
        return `<div class="fund ${mktSel === f.id ? "sel" : ""}" data-fund="${f.id}"><div class="fn"><b>${f.name}</b> <span class="tag ${f.risk === "Low" ? "good" : f.risk === "High" ? "bad" : "gold"}">${f.risk} risk</span>
          <span>Today <i class="${d1 >= 0 ? "up" : "dn"}">${pctTxt(d1)}</i> &middot; Last month <i class="${d20 >= 0 ? "up" : "dn"}">${pctTxt(d20)}</i>${v ? ` &middot; Yours: <b>${v}</b> <i class="${v >= c ? "up" : "dn"}">(${v - c >= 0 ? "+" : "−"}${Math.abs(v - c)})</i>` : ""}</span></div>
          <div class="fb2"><button class="btn small" data-inv="${f.id}:10" ${tok >= 10 ? "" : "disabled"}>Buy 10</button><button class="btn small" data-inv="${f.id}:50" ${tok >= 50 ? "" : "disabled"}>Buy 50</button>${v ? `<button class="btn small ghost" data-sell="${f.id}">Sell</button>` : ""}</div></div>` }).join("");
  }
  const f = FUNDS.find(x => x.id === mktSel), h = M.hist[mktSel].slice(-30), ds = M.dates.slice(-30), inv = investedVal();
  const news = M.news.slice(-3).reverse();
  $("vault").innerHTML = `
   <div class="card vleft"><div class="bal"><div>${COIN}<b>${tok.toLocaleString("en-US")}</b><span>tokens</span></div><div class="muted">Invested: <strong>${inv.toLocaleString("en-US")}</strong> &middot; Net worth: <strong>${(tok + inv).toLocaleString("en-US")}</strong><br>Uninvested tokens earn 5% savings interest a week (up to ${INTEREST_MAX}).</div></div>
    <div class="mkt"><div class="mkh"><b>${f.name}</b><span class="muted">last ${h.length} market days</span><span class="${chg(mktSel, h.length - 1) >= 0 ? "up" : "dn"}">${pctTxt(chg(mktSel, h.length - 1))}</span></div>
     ${mktChart(h, ds)}
     <p class="muted about">${f.about} Click a fund in the Invest tab to see its chart.</p></div>
    <div class="news"><h4 class="mini">Market news</h4>${news.length ? news.map(n => `<div><span class="muted">${shortDate(n.d)}</span> ${esc(n.h)}</div>`).join("") : `<p class="muted">Quiet markets so far.</p>`}</div></div>
   <div class="card vright"><div class="tabs" style="align-self:flex-start;margin-bottom:10px"><button data-vt="real" class="${vaultTab === "real" ? "on" : ""}">Real rewards</button><button data-vt="invest" class="${vaultTab === "invest" ? "on" : ""}">Invest</button><button data-vt="power" class="${vaultTab === "power" ? "on" : ""}">Power-ups</button></div>
    <div class="shop">${body}</div></div>`;
  $("vault").querySelectorAll("[data-vt]").forEach(b => b.onclick = () => { vaultTab = b.dataset.vt; renderVault() });
  $("vault").querySelectorAll("[data-buy]").forEach(b => b.onclick = () => confirmBuy(b));
  $("vault").querySelectorAll("[data-fund]").forEach(el => el.onclick = e => { if (e.target.closest("button")) return; mktSel = el.dataset.fund; renderVault() });
  $("vault").querySelectorAll("[data-inv]").forEach(b => b.onclick = () => { const [id, amt] = b.dataset.inv.split(":"); invest(id, +amt) });
  $("vault").querySelectorAll("[data-sell]").forEach(b => b.onclick = () => sellFund(b.dataset.sell));
  show("vault");
}
function invest(id, amt) {
  if (S.g.tok < amt) return;
  const f = FUNDS.find(x => x.id === id), p = market().px[id];
  S.g.tok -= amt; S.g.inv[id] = (S.g.inv[id] || 0) + amt / p; S.g.cost[id] = (S.g.cost[id] || 0) + amt;
  S.g.log.push({d: today(), n: -amt, w: "Invested in " + f.name});
  save("invest", `Invested ${amt} tokens in ${f.name}`); mktSel = id; toast(`Invested ${amt} tokens in the ${f.name}.`); sideTok(); renderVault();
}
function sellFund(id) {
  const f = FUNDS.find(x => x.id === id), v = holdVal(id), c = S.g.cost[id] || 0;
  S.g.tok += v; delete S.g.inv[id]; delete S.g.cost[id];
  S.g.log.push({d: today(), n: v, w: "Sold " + f.name});
  save("invest", `Sold ${f.name} for ${v} tokens (${v - c >= 0 ? "gain" : "loss"} of ${Math.abs(v - c)})`);
  toast(v >= c ? `Sold for ${v} tokens. A gain of ${v - c}.` : `Sold for ${v} tokens. A loss of ${c - v}. That's risk.`); sideTok(); renderVault();
}
function confirmBuy(b) {
  const k = b.dataset.buy, it = /^r\d+$/.test(k) ? rewardList()[+k.slice(1)] : POWER.find(p => p.id === k);
  if (!it) return;
  const wrap = document.createElement("span"); wrap.className = "confirm";
  wrap.innerHTML = `Spend ${it.cost}? <button class="btn small gold">Yes</button><button class="btn small ghost">No</button>`;
  b.replaceWith(wrap);
  const [yes, no] = wrap.querySelectorAll("button");
  no.onclick = renderVault; yes.onclick = () => buy(k, it);
}
async function buy(k, it) {
  if (S.g.tok < it.cost) return renderVault();
  S.g.tok -= it.cost;
  S.g.log.push({d: today(), n: -it.cost, w: "Bought: " + it.name});
  if (k === "shield") { S.g.shield = Math.min(SHIELD_MAX, S.g.shield + 1); toast("Streak shield ready. It will be used only if you miss a school day.") }
  else if (k === "double") { S.g.dbl = today(); toast("Double tokens are on for today's challenges.") }
  else {
    let ok = false;
    if (!DEMO && TOKEN) {
      try { const r = await rpc("finance_redeem", {p_token: TOKEN, p_item: it.name, p_cost: it.cost});
        if (r && r.ok) ok = true;
        else if (r && r.error === "limit") { S.g.tok += it.cost; toast("That's enough rewards for one day. Try again tomorrow."); return renderVault() } } catch (e) {}
    }
    S.g.red.unshift({n: it.name, c: it.cost, d: today()}); S.g.red = S.g.red.slice(0, 20);
    save(ok ? null : "reward", ok ? null : `Redeemed: ${it.name} (${it.cost} tokens)`);
    if (ok) await fetchMyRewards();
    toast("Done. Your teacher has been told and will give you your reward.");
    sideTok(); return renderVault();
  }
  save("shop", `Bought ${it.name} (${it.cost} tokens)`); sideTok(); renderVault();
}

/* ================= Screens and navigation ================= */
HELP_PAGES.league = ["The League", "<p>Every week you compete against four computer-run trading firms. Your score is the tokens you earn this week. Their scores go up every school day.</p><p>On Saturday night the top 2 move up to a harder League and last place moves down. 1st, 2nd and 3rd also win tokens.</p><p><b>Streak:</b> finish a lesson day on every school day to grow it. A streak shield (from Rewards) covers one missed day.</p>"];
HELP_PAGES.vault = ["Rewards", "<p>Spend your tokens here. <b>Real rewards</b> come from your teacher, who gets a message when you buy one. <b>Power-ups</b> protect your streak or double a day's challenge tokens. <b>Invest</b> lets you put tokens into five funds whose prices move every market day, with news that moves the market. You can gain or lose. Sell to turn shares back into tokens.</p><p>Tokens you don't invest earn 5% savings interest every week, up to 20 tokens.</p>"];
HELP_PAGES.dash[1] += "<p><b>Today's challenges</b> are three small goals that change every day. Finish them for tokens. All three earn a bonus. The <b>League</b> card shows this week's race.</p>";
MODE.league = "app"; MODE.vault = "app"; TITLES.league = "The League"; TITLES.vault = "Rewards";
PAGES.league = renderLeague; PAGES.vault = async () => { await fetchMyRewards(); renderVault() };
function sideTok() { const el = $("sTok"); if (el) el.innerHTML = GAME_ON && (TOKEN || DEMO) ? `${COIN}${S.g.tok.toLocaleString("en-US")} tokens${S.g.st.n ? `, ${S.g.st.n}-day streak` : ""}` : "" }
(function () {
  const sh0 = show;
  show = function (id) { sh0.apply(this, arguments); sideTok(); if ((id === "lesson" || id === "result") && GAME_ON && (TOKEN || DEMO)) $("topPill").innerHTML = `${esc(rankOf(S.xp))}, ${S.xp} points &middot; ${COIN}${S.g.tok}` };
  if (!GAME_ON) document.querySelectorAll('#nav [data-go="league"],#nav [data-go="vault"]').forEach(b => b.hidden = true);
})();

/* ================= Teacher view: engagement and rewards ================= */
let LAST_ADMIN = null;
(function () { const r0 = rpc; rpc = async function (fn, args, keep) { const r = await r0(fn, args, keep); if (fn === "finance_admin_data") LAST_ADMIN = r; return r } })();

/* How is each student doing? Read from his saved progress. */
function engagement(st) {
  const act = st.act || {}, g = normG(st.g), t = today();
  const doneDays = Object.keys(act).filter(d => (act[d].n || 0) > 0).sort(), lastd = doneDays[doneDays.length - 1] || null;
  let missed = 0; for (let dd = addDays(t, -1), k = 0; k < 30 && (!lastd || dd > lastd); dd = addDays(dd, -1), k++) if (isSchool(dd)) missed++;
  const todayDone = (act[t] && act[t].n) > 0;
  let status = !lastd ? ["plain", "Hasn't finished a lesson day yet"] : missed >= 2 ? ["bad", `Not working: missed ${missed} school days in a row`] : missed === 1 ? ["gold", "Missed the last school day"] : ["good", "On track"];
  const warn = [];
  // minutes per school day this week vs the three weeks before
  const wk = lgWeek(), sumMin = (a, b) => Object.keys(act).filter(d => d >= a && d < b).reduce((x, d) => x + (act[d].m || 0), 0) / 60;
  const nowDays = weekSchoolDays(wk).filter(d => d <= t).length, prevStart = addDays(wk, -21);
  const prevDays = [0, 7, 14].reduce((a, o) => a + weekSchoolDays(addDays(prevStart, o)).length, 0);
  const thisPer = sumMin(wk, addDays(wk, 7)) / Math.max(1, nowDays), prevPer = sumMin(prevStart, wk) / Math.max(1, prevDays);
  if (prevPer >= 10 && nowDays >= 2 && thisPer < prevPer * .6) warn.push(`Working ${Math.round((1 - thisPer / prevPer) * 100)}% fewer minutes a day than his usual`);
  const fails = (st.hist || []).filter(h => h.d >= wk && !h.ok && h.t !== "Boss round" && !/quiz/.test(h.k)).length;
  if (fails >= 2) warn.push(`Failed ${fails} lesson days this week (rushing, or stuck?)`);
  const recent = doneDays.slice(-3); if (recent.length === 3 && recent.every(d => !(g.chh[d] > 0))) warn.push("Skipping the daily challenges");
  const lh = g.lh[g.lh.length - 1]; if (lh && lh.place === 5) warn.push("Came last in his League last week");
  if (g.st.n === 0 && lastd && g.st.best >= 3) warn.push(`Lost his streak (best was ${g.st.best})`);
  const chToday = g.ch && g.ch.d === t ? g.ch.done.length : 0;
  return {status, warn, lastd, missed, todayDone, todayMin: Math.round(((act[t] || {}).m || 0) / 60), chToday, g};
}
let TGAME = null, TRW = [];
(function () {
  const lt0 = loadTeacher;
  loadTeacher = async function () {
    await lt0.apply(this, arguments);
    if (!GAME_ON || CUR_SCREEN !== "teacher" || !LAST_ADMIN || !LAST_ADMIN.ok) return;
    let ok = true;
    try { const r = await rpc("finance_admin_rewards", {p_pass: TPASS}); if (r.ok) { TRW = r.rewards || []; TGAME = r.game || {}; GCFG = TGAME } else ok = false } catch (e) { ok = false; TGAME = null; TRW = [] }
    const pend = TRW.filter(r => !r.given_at).length;
    const rows = LAST_ADMIN.students.map(s => { const st = normState(s.state), e = engagement(st), lg = e.g.lg;
      return `<tr><td><b>${esc(s.name)}</b></td><td><span class="tag ${e.status[0]}">${e.status[1]}</span></td>
        <td>${e.todayDone ? `<span class="tag good">Done</span>` : isSchool(today()) ? `<span class="tag plain">Not yet</span>` : `<span class="muted">No school</span>`} <span class="muted">${e.todayMin} min, ${e.chToday}/3 challenges</span></td>
        <td class="num">${e.lastd ? shortDate(e.lastd) : "Never"}</td><td class="num">${e.g.st.n} <span class="muted">(best ${e.g.st.best})</span></td><td class="num">${e.g.tok}${(v => v ? `<div class="muted" style="font-size:11.5px">+${v} invested</div>` : "")(FUNDS.reduce((a, f) => a + Math.floor((e.g.inv[f.id] || 0) * market().px[f.id]), 0))}</td>
        <td>${lg ? `${TIERS[lg.tier][0]}` : "None yet"}</td>
        <td>${e.warn.length ? e.warn.map(w => `<div class="warn">${esc(w)}</div>`).join("") : `<span class="muted">None</span>`}</td></tr>` }).join("");
    const card = document.createElement("div"); card.className = "card engage";
    card.innerHTML = `<h3>Is he working? <span class="muted" style="font-family:var(--sans);font-size:13px">School days: ${schoolDays().map(d => ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d]).join(", ")}${pend ? ` &middot; <span class="tag gold">${pend} reward${pend > 1 ? "s" : ""} to give</span>` : ""}</span></h3>
      <div class="scroll"><table class="tbl"><tr><th>Student</th><th>Status</th><th>Today</th><th class="num">Last lesson day</th><th class="num">Streak</th><th class="num">Tokens</th><th>League</th><th>Warning signs</th></tr>${rows || `<tr><td colspan="8">No students yet.</td></tr>`}</table></div>`;
    const tg = $("teacher").querySelector(".tgrid"); if (tg) tg.before(card);
    // third tab: Rewards & alerts
    const tabs = $("teacher").querySelector(".tgrid .tabs");
    if (tabs) {
      const b = document.createElement("button"); b.id = "tTabGame"; b.textContent = "Rewards & alerts" + (pend ? ` (${pend})` : ""); tabs.appendChild(b);
      const box = document.createElement("div"); box.id = "tGame"; box.hidden = true; $("tLogBox").after(box);
      const sel = id => { ["tTabMsgs", "tTabLog", "tTabGame"].forEach(x => $(x).classList.toggle("on", x === id)); $("tMsgs").hidden = id !== "tTabMsgs"; $("tLogBox").hidden = id !== "tTabLog"; $("tGame").hidden = id !== "tTabGame" };
      $("tTabMsgs").onclick = () => sel("tTabMsgs"); $("tTabLog").onclick = () => sel("tTabLog"); b.onclick = () => sel("tTabGame");
      fillTeacherGame(ok);
    }
  };
})();
function fillTeacherGame(ok) {
  const box = $("tGame"); if (!box) return;
  if (!ok) { box.innerHTML = `<p><b>One more step to turn these on.</b> Run <b>game-setup.sql</b> (in the compound folder) in Supabase: SQL Editor, New query, paste the whole file, Run. Then click Refresh.</p><p class="muted">Until then, the game still works for the student. Rewards he buys show up in the Activity log, and there is no daily email.</p>`; return }
  const g = TGAME || {}, rw = (Array.isArray(g.rewards) && g.rewards.length ? g.rewards : DEFAULT_REWARDS).map(r => ({...r}));
  const off = (g.days_off || []).slice().sort(), sd = schoolDays();
  const fmtT = t => new Date(t).toLocaleString("en-US", {month:"short", day:"numeric", hour:"numeric", minute:"2-digit"});
  const pend = TRW.filter(r => !r.given_at), given = TRW.filter(r => r.given_at).slice(0, 5);
  box.innerHTML = `
    <h4 class="mini">Rewards to give</h4>
    ${pend.length ? pend.map(r => `<div class="myrw"><span><b>${esc(r.name || "")}</b>: ${esc(r.item)} <span class="muted">(${r.cost} tokens, ${fmtT(r.at)})</span></span><button class="btn small" data-given="${r.id}">Mark given</button></div>`).join("") : `<p class="muted">Nothing waiting.</p>`}
    ${given.length ? `<p class="muted" style="font-size:12.5px">Recently given: ${given.map(r => esc(r.item)).join("; ")}</p>` : ""}
    <h4 class="mini">Reward shop <span class="muted">(what he can buy, and the price in tokens)</span></h4>
    <div id="rwEd">${rw.map((r, i) => `<div class="rwrow"><input value="${esc(r.name)}" data-rn="${i}" maxlength="80"><input type="number" min="1" max="9999" value="${r.cost}" data-rc="${i}"><button class="link" data-rx="${i}">Remove</button></div>`).join("")}</div>
    <div style="display:flex;gap:8px;margin-top:6px"><button class="btn small ghost" id="rwAdd">Add a reward</button><button class="btn small" id="rwSave">Save rewards</button></div>
    <p class="muted" style="font-size:12px;margin:4px 0 0">A good school week earns him about 130 to 170 tokens.</p>
    <h4 class="mini">School days and days off</h4>
    <div class="sdays">${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((n, i) => `<label><input type="checkbox" data-sd="${i}" ${sd.includes(i) ? "checked" : ""}> ${n}</label>`).join("")}</div>
    <div style="display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap"><button class="btn small ghost" id="offToday">No school today</button><input type="date" id="offDate"><button class="btn small ghost" id="offAdd">Add day off</button></div>
    <div class="offs">${off.length ? off.map(d => `<span class="tag plain">${shortDate(d)} <button class="link" data-offx="${d}">&times;</button></span>`).join(" ") : `<span class="muted" style="font-size:12.5px">No days off marked. Days off don't break his streak and don't trigger the email.</span>`}</div>
    <h4 class="mini">Daily email</h4>
    <div class="sdays"><label><input type="checkbox" id="alOn" ${g.alert_on === false ? "" : "checked"}> On</label>
      <label>Send at <input type="time" id="alTime" value="${esc(g.alert_time || "15:20")}"></label>
      <select id="alMode"><option value="missed" ${g.alert_mode === "daily" ? "" : "selected"}>Only when he didn't work</option><option value="daily" ${g.alert_mode === "daily" ? "selected" : ""}>Every school day</option></select></div>
    <div style="display:flex;gap:8px;margin-top:6px"><button class="btn small" id="gSave">Save days and email</button><button class="btn small ghost" id="alTest">Send a test now</button></div>
    <p class="muted" style="font-size:12px;margin:4px 0 0">Goes to the help-email address above. It tells you who did not finish a lesson day that school day.</p>`;
  const setGame = async (patch, msg) => { try { const r = await rpc("finance_admin_set_game", {p_pass: TPASS, p_game: patch}); if (r.ok) { Object.assign(TGAME, patch); GCFG = TGAME; toast(msg); return true } } catch (e) {} toast("Couldn't save. Check the password, and that game-setup.sql has been run."); return false };
  box.querySelectorAll("[data-given]").forEach(b => b.onclick = async () => { const r = await rpc("finance_admin_reward_given", {p_pass: TPASS, p_id: +b.dataset.given}); if (r.ok) { const x = TRW.find(y => y.id === +b.dataset.given); if (x) x.given_at = new Date().toISOString(); fillTeacherGame(true); toast("Marked as given. He'll see it next time he signs in.") } });
  const readRw = () => [...box.querySelectorAll("[data-rn]")].map(el => ({name: el.value.trim(), cost: Math.round(+box.querySelector(`[data-rc="${el.dataset.rn}"]`).value)})).filter(r => r.name && r.cost > 0);
  $("rwAdd").onclick = () => { TGAME.rewards = readRw().concat([{name: "", cost: 100}]); fillTeacherGame(true) };
  box.querySelectorAll("[data-rx]").forEach(b => b.onclick = () => { const l = readRw(); l.splice(+b.dataset.rx, 1); TGAME.rewards = l; fillTeacherGame(true) });
  $("rwSave").onclick = () => { const l = readRw(); if (!l.length) { toast("Add at least one reward."); return } setGame({rewards: l}, "Rewards saved. He'll see them the next time he opens Rewards.") };
  const saveOff = (list, msg) => setGame({days_off: [...new Set(list)].sort()}, msg).then(o => o && fillTeacherGame(true));
  $("offToday").onclick = () => saveOff(off.concat([today()]), "Today is marked as a day off.");
  $("offAdd").onclick = () => { const v = $("offDate").value; if (!v) { toast("Pick a date first."); return } saveOff(off.concat([v]), `${shortDate(v)} is marked as a day off.`) };
  box.querySelectorAll("[data-offx]").forEach(b => b.onclick = () => saveOff(off.filter(d => d !== b.dataset.offx), "Day off removed."));
  $("gSave").onclick = () => { const days = [...box.querySelectorAll("[data-sd]")].filter(c => c.checked).map(c => +c.dataset.sd);
    if (!days.length) { toast("Pick at least one school day."); return }
    setGame({school_days: days, alert_on: $("alOn").checked, alert_time: $("alTime").value || "15:20", alert_mode: $("alMode").value}, "Saved.") };
  $("alTest").onclick = async () => { try { const r = await rpc("finance_admin_test_alert", {p_pass: TPASS});
    toast(r.ok ? (r.result === "sent" ? "Test sent. Check your inbox (and spam) in a minute." : r.result === "nothing to send" ? "No students to report on yet." : "Not sent. Save your email and Resend key above first.") + (r.cron === false ? " Note: pg_cron is off, so the daily email won't run by itself." : "") : "Couldn't send.") } catch (e) { toast("Couldn't send. Has game-setup.sql been run?") } };
}
