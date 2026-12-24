/* Student Intelligence: confidential profiles, goals, notes and analytics for individualized resource students.
   - Uses a separate administrator sign-in (Supabase Auth). The teacher-password dashboard login is unchanged.
   - Every confidential read and write goes through intel_ database functions that check the administrator list
     inside the database. Nothing confidential is stored in this file or in the browser beyond the current tab.
   - American History is a classroom program and is left out of everything here. */
(function () {
"use strict";
var SUPA = "https://belathxxgwayxdmiqvpd.supabase.co", KEY = "sb_publishable_Kxuxi919RbsmEk-p8iNt-w_zm6BsRI9";
var SKEY = "intel.session", EKEY = "intel.email", IDLE_MIN = 30;
var H = null;                       // helpers handed over by the dashboard
var S = null;                       // admin session {access, refresh, exp, email}
var st = { who: null, roster: null, unlinked: [], sel: null, tab: "summary", rec: null, apex: {}, apexDays: 365,
           form: null, dirty: false, msg: "", ok: true, showAll: false, loading: false, report: null, term: "" };
var pendingRecovery = null, idleT = null;

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function nrm(n) { return String(n || "").toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim(); }
function isHistory(p) { return /history/i.test(p || ""); }
function pct(a, b) { return b ? Math.round(100 * a / b) : null; }
function pctCls(p) { return p == null ? "" : p >= 75 ? "pct-ok" : p >= 50 ? "pct-mid" : "pct-low"; }
function showPct(p, n) { return p == null ? '<span class="muted">no data</span>' : '<span class="' + pctCls(p) + '">' + p + '%</span>' + (n != null ? ' <span class="muted">of ' + n + '</span>' : ''); }
function fmtDate(d) { if (!d) return ""; var x = new Date(String(d).length === 10 ? d + "T12:00:00" : d); return x.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }); }
function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
function uid() { return "g" + Math.random().toString(36).slice(2, 10); }
function mins(m) { m = Math.round(m || 0); return m < 60 ? m + " min" : Math.floor(m / 60) + " hr " + (m % 60) + " min"; }
function badge(k) { return k === "m" ? '<span class="badge b-meas">Measured</span>' : k === "t" ? '<span class="badge b-teach">Teacher</span>' : '<span class="badge b-sugg">Suggested</span>'; }

/* ------------------------------------------------------------------ administrator sign-in (Supabase Auth) */
function loadSess() { try { S = JSON.parse(sessionStorage.getItem(SKEY) || "null"); } catch (e) { S = null; } }
function saveSess(s) { S = s; try { if (s) sessionStorage.setItem(SKEY, JSON.stringify(s)); else sessionStorage.removeItem(SKEY); } catch (e) {} }
function fromTok(j, email) { return { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (Number(j.expires_in) || 3600) * 1000, email: (j.user && j.user.email) || email || "" }; }
function authFetch(path, method, body, bearer) {
  var h = { apikey: KEY, "Content-Type": "application/json" }; if (bearer) h.Authorization = "Bearer " + bearer;
  return fetch(SUPA + "/auth/v1/" + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
    .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : {}; } catch (e) { j = {}; }
      if (!r.ok) { var m = j.msg || j.error_description || j.message || j.error || ("Error " + r.status); var er = new Error(m); er.status = r.status; throw er; }
      return j; }); });
}
function friendlyAuth(e) {
  var m = String(e && e.message || e);
  if (/invalid login|invalid_grant|invalid credentials/i.test(m)) return "That email and password don't match. If you haven't set a password yet, use \"Set or reset password\".";
  if (/not confirmed/i.test(m)) return "This email address hasn't been verified yet. Check your inbox for the Supabase confirmation email.";
  if (/rate|too many/i.test(m)) return "Too many tries. Wait a minute and try again.";
  if (/failed to fetch|network/i.test(m)) return "Can't reach the database. Check the internet connection.";
  return m;
}
function signIn(email, password) {
  return authFetch("token?grant_type=password", "POST", { email: email, password: password }).then(function (j) { saveSess(fromTok(j, email)); });
}
var refreshing = null;
function token() {
  if (!S) return Promise.reject(needLogin());
  if (Date.now() < S.exp - 60000) return Promise.resolve(S.access);
  if (!refreshing) refreshing = authFetch("token?grant_type=refresh_token", "POST", { refresh_token: S.refresh })
    .then(function (j) { saveSess(fromTok(j, S && S.email)); refreshing = null; return S.access; },
          function (e) { refreshing = null; saveSess(null); throw needLogin(); });
  return refreshing;
}
function needLogin() { var e = new Error("Please sign in again."); e.login = true; return e; }
function call(fn, args) {
  return token().then(function (t) {
    return fetch(SUPA + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (x) { var j = null; try { j = x ? JSON.parse(x) : null; } catch (e) {}
        if (r.status === 401) { saveSess(null); throw needLogin(); }
        if (!r.ok) { var m = (j && (j.message || j.hint)) || ("Error " + r.status);
          if (/not authorized/i.test(m)) { var d = new Error("This account is not on the administrator list."); d.denied = true; throw d; }
          if (/could not find the function|PGRST202/i.test(m + (j && j.code))) throw new Error("The database part isn't set up yet. Run dashboard/intel-setup.sql in the Supabase SQL Editor.");
          throw new Error(m); }
        return j; }); });
  });
}
function signOut(msg) {
  var s = S; saveSess(null); clearTimeout(idleT);
  if (s) fetch(SUPA + "/auth/v1/logout", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + s.access } }).catch(function () {});
  st.who = null; st.roster = null; st.rec = null; st.apex = {}; st.sel = null; st.form = null; st.dirty = false; st.report = null; st.unlinked = [];
  st.msg = msg || ""; st.ok = !msg; draw();
}
function poke() { if (!S) return; clearTimeout(idleT); idleT = setTimeout(function () { signOut("Signed out of confidential profiles after " + IDLE_MIN + " minutes without activity."); }, IDLE_MIN * 60000); }
["click", "keydown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, poke, { passive: true }); });

/* Password recovery / setup: the email link returns here with tokens in the address. Read them before anything else. */
(function catchLink() {
  var h = location.hash || ""; if (h.length < 2) return;
  var p = {}; h.slice(1).split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) p[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); });
  if (!p.access_token && !p.error && !p.error_code) return;
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  if (p.error || p.error_code) { pendingRecovery = { error: p.error_description || p.error || "That link didn't work." }; return; }
  var s = fromTok(p);
  if (p.type === "recovery" || p.type === "invite") pendingRecovery = { sess: s };
  else saveSess(s);   // email confirmation or magic link: just signed in
})();

function recoveryModal() {
  if (!pendingRecovery) return;
  var box = document.createElement("div"); box.className = "iv-modal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
  if (pendingRecovery.error) {
    box.innerHTML = '<div><h2>That link didn\'t work</h2><p>' + esc(pendingRecovery.error) + '</p><p class="muted">Password links work once and expire after a while. Open the dashboard, go to Student Intelligence and choose "Set or reset password" to get a new one.</p><button class="btn primary" id="ivRx">OK</button></div>';
    document.body.appendChild(box); box.querySelector("#ivRx").onclick = function () { box.remove(); pendingRecovery = null; }; return;
  }
  box.innerHTML = '<div><h2>Set your administrator password</h2><p class="muted">For the confidential Student Intelligence profiles. This is separate from the teacher password.</p>' +
    '<form id="ivRf"><label class="muted" for="ivP1">New password (at least 10 characters)</label><input type="password" id="ivP1" autocomplete="new-password" minlength="10" required>' +
    '<label class="muted" for="ivP2">Type it again</label><input type="password" id="ivP2" autocomplete="new-password" minlength="10" required>' +
    '<p class="iv-msg bad" id="ivRm"></p><button class="btn primary" type="submit">Save password</button> <button class="btn" type="button" id="ivRc">Cancel</button></form></div>';
  document.body.appendChild(box);
  box.querySelector("#ivP1").focus();
  box.querySelector("#ivRc").onclick = function () { box.remove(); pendingRecovery = null; };
  box.querySelector("#ivRf").onsubmit = function (ev) {
    ev.preventDefault(); var a = box.querySelector("#ivP1").value, b = box.querySelector("#ivP2").value, m = box.querySelector("#ivRm");
    if (a.length < 10) { m.textContent = "Use at least 10 characters."; return; }
    if (a !== b) { m.textContent = "The two passwords don't match."; return; }
    m.textContent = "Saving…"; m.className = "iv-msg";
    authFetch("user", "PUT", { password: a }, pendingRecovery.sess.access).then(function (j) {
      var s = pendingRecovery.sess; if (j && j.email) s.email = j.email; saveSess(s); pendingRecovery = null;
      box.querySelector("div").innerHTML = '<h2>Password saved</h2><p>You\'re signed in to the confidential profiles. Open <b>Student Intelligence</b> after the teacher sign-in to use them.</p><button class="btn primary" id="ivRd">Done</button>';
      box.querySelector("#ivRd").onclick = function () { box.remove(); start(); };
    }, function (e) { m.className = "iv-msg bad"; m.textContent = friendlyAuth(e); });
  };
}

/* ------------------------------------------------------------------ loading */
function fail(e) {
  st.loading = false;
  if (e && e.login) { saveSess(null); st.who = null; st.msg = "Please sign in again."; st.ok = false; }
  else { st.msg = (e && e.message) || "Something went wrong."; st.ok = false; }
  draw();
}
function start() {
  if (!S) { draw(); return; }
  st.loading = true; draw(); poke();
  call("intel_whoami").then(function (w) {
    st.who = w; if (!w || !w.admin) { st.loading = false; draw(); return; }
    return loadRoster();
  }).catch(fail);
}
function loadRoster() {
  return call("intel_roster").then(function (r) {
    st.roster = r.students || []; st.loading = false;
    st.roster.filter(function (s) { return s.has_apex; }).forEach(function (s) { loadApex(s.id, true); });
    if (r.unlinked) return call("intel_unlinked").then(function (u) { st.unlinked = u.rows || []; draw(); });
    st.unlinked = []; draw();
  }).catch(fail);
}
function loadApex(id, quiet) {
  if (st.apex[id] && st.apex[id].days === st.apexDays) return Promise.resolve(st.apex[id]);
  return call("intel_apex", { p_student: id, p_days: st.apexDays }).then(function (a) {
    st.apex[id] = { days: st.apexDays, raw: a, s: apexStats(a) }; safeDraw();
    return st.apex[id];
  }).catch(function (e) { if (!quiet) fail(e); });
}
function openStudent(id) {
  if (st.dirty && !confirm("You have unsaved profile changes. Leave without saving?")) return;
  st.sel = id; st.tab = "summary"; st.rec = null; st.form = null; st.dirty = false; st.report = null; st.msg = ""; draw();
  var stu = rosterStu(id);
  call("intel_get_profile", { p_student: id }).then(function (r) {
    if (!r.ok) throw new Error("That student isn't on the portal list.");
    st.rec = r; st.form = JSON.parse(JSON.stringify(r.profile || {})); normalizeForm(st.form); draw();
  }).catch(fail);
  if (stu && stu.has_apex) loadApex(id);
  try { window.scrollTo(0, $("intelView").offsetTop - 10); } catch (e) {}
}
function rosterStu(id) { return (st.roster || []).filter(function (s) { return s.id === id; })[0]; }

/* ------------------------------------------------------------------ program feed (teacher dashboard data) */
function feedFor(name) {
  var d = H && H.getData(); if (!d) return [];
  var n = nrm(name);
  return H.allRows().filter(function (r) { return nrm(r.student) === n && !isHistory(r.program); });
}
function llFor(name) {
  var l = H && H.getLL(); if (!l || !l.rows) return null; var n = nrm(name);
  var rows = l.rows.filter(function (r) { return nrm(r.student) === n; }); if (!rows.length) return null;
  var c = 0, t = 0; rows.forEach(function (r) { (r.days || []).forEach(function (d) { c += Number(d.c) || 0; t += Number(d.n) || 0; }); });
  return { c: c, n: t };
}
function weekMinutes(name) { var k = feedFor(name).filter(function (r) { return typeof r.week === "number"; }); return k.length ? k.reduce(function (a, r) { return a + r.week; }, 0) : null; }

/* ------------------------------------------------------------------ Apex Karts analytics (all from stage_log by student ID) */
var TOPICS = { "Split it up": "Division and long division", "Fair shares": "Fraction basics", "Count the cash": "Decimals and money",
  "Find the rate": "Unit rates and speed", "Scale it up": "Proportions", "Gains and losses": "Negative numbers", "Tax, deals and growth": "Percents",
  "Cut and measure": "Multiplying and dividing fractions", "Solve for it": "Equations and inequalities", "Map the track": "Scale, area and circles",
  "Odds and averages": "Probability and mean" };
var DAY = 86400000;
function tally(list) {
  var t = { n: list.length, s1: 0, s2: 0, part: 0, team: 0, miss: 0, bonus: 0, pro: 0 };
  list.forEach(function (x) { if (x.how === "solo1") t.s1++; else if (x.how === "solo2") t.s2++; else if (x.how === "team") t.team++; else if (x.how === "miss") t.miss++; else t.part++; if (x.bonus === "bonus") t.bonus++; if (x.bonus === "pro") t.pro++; });
  t.first = pct(t.s1, t.n); t.own = pct(t.s1 + t.s2, t.n); t.helped = t.team + t.part; t.help = pct(t.helped, t.n); t.missP = pct(t.miss, t.n); return t;
}
function weekKey(d) { var x = new Date(d); x.setHours(12, 0, 0, 0); var wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x.toISOString().slice(0, 10); }
function apexStats(a) {
  var now = Date.now();
  var solves = ((a && a.solves) || []).map(function (r) { return { at: new Date(r[0]).getTime(), skill: r[1], topic: TOPICS[r[1]] || r[1], lvl: r[2], how: r[3], bonus: r[4], fresh: r[5] }; });
  var days = ((a && a.days) || []).map(function (d) { return { day: d.day, t: new Date(d.day + "T12:00:00").getTime(), min: Number(d.minutes) || 0, races: d.races || 0, guesses: d.guesses || 0, lessons: d.lessons || 0 }; });
  var s = { solves: solves, days: days, any: solves.length > 0 || days.length > 0 };
  if (!s.any) return s;
  var first = Math.min(solves.length ? solves[0].at : Infinity, days.length ? days[0].t : Infinity);
  s.start = first;
  s.all = tally(solves);
  s.last28 = tally(solves.filter(function (x) { return x.at >= now - 28 * DAY; }));
  s.first28 = tally(solves.filter(function (x) { return x.at < first + 28 * DAY; }));
  s.longEnough = now - first >= 42 * DAY;   // need 6+ weeks before "start vs now" means anything
  var since = function (n) { return days.filter(function (d) { return d.t >= now - n * DAY; }); };
  s.min7 = since(7).reduce(function (a, d) { return a + d.min; }, 0);
  s.min28 = since(28).reduce(function (a, d) { return a + d.min; }, 0);
  s.days14 = since(14).filter(function (d) { return d.min > 0 || d.races; }).length;
  s.daysPrev14 = days.filter(function (d) { return d.t < now - 14 * DAY && d.t >= now - 28 * DAY && (d.min > 0 || d.races); }).length;
  s.days28 = since(28).filter(function (d) { return d.min > 0 || d.races; }).length;
  s.races = days.reduce(function (a, d) { return a + d.races; }, 0);
  s.races28 = since(28).reduce(function (a, d) { return a + d.races; }, 0);
  s.guesses28 = since(28).reduce(function (a, d) { return a + d.guesses; }, 0);
  s.lessons = days.reduce(function (a, d) { return a + d.lessons; }, 0);
  s.lastDay = days.length ? days[days.length - 1].day : null;
  // weeks
  var W = {}; days.forEach(function (d) { var k = weekKey(d.t); W[k] = W[k] || { min: 0, days: 0, races: 0, list: [] }; W[k].min += d.min; if (d.min > 0 || d.races) W[k].days++; W[k].races += d.races; });
  solves.forEach(function (x) { var k = weekKey(x.at); W[k] = W[k] || { min: 0, days: 0, races: 0, list: [] }; W[k].list.push(x); });
  var keys = []; for (var t = new Date(weekKey(first)).getTime(); t <= now; t += 7 * DAY) keys.push(new Date(t + 12 * 3600000).toISOString().slice(0, 10));
  s.weeks = keys.map(function (k) { var w = W[k] || { min: 0, days: 0, races: 0, list: [] }; var tl = tally(w.list); return { week: k, min: w.min, days: w.days, races: w.races, t: tl }; });
  var recent = s.weeks.slice(-4);
  s.avgDays4 = recent.length ? Math.round(10 * recent.reduce(function (a, w) { return a + w.days; }, 0) / recent.length) / 10 : 0;
  s.avgProb4 = recent.length ? Math.round(recent.reduce(function (a, w) { return a + w.t.n; }, 0) / recent.length) : 0;
  s.avgBonus4 = recent.length ? Math.round(10 * recent.reduce(function (a, w) { return a + w.t.bonus + w.t.pro; }, 0) / recent.length) / 10 : 0;
  s.activeWeeks = s.weeks.filter(function (w) { return w.days > 0; }).length;
  // topics
  var T = {}; solves.forEach(function (x) { (T[x.topic] = T[x.topic] || []).push(x); });
  s.topics = Object.keys(T).map(function (k) {
    var L = T[k], h = Math.floor(L.length / 2);
    return { topic: k, all: tally(L), early: tally(L.slice(0, h)), late: tally(L.slice(h)), maxLvl: Math.max.apply(null, L.map(function (x) { return x.lvl || 0; })),
             last: L[L.length - 1].at, recent: tally(L.filter(function (x) { return x.at >= now - 28 * DAY; })), retention: retention(L) };
  }).sort(function (a, b) { return b.all.n - a.all.n; });
  s.coverage = s.topics.length;
  // recurring sticking points (last 60 days): a topic and level where misses + help keep coming up
  var R = {}; solves.filter(function (x) { return x.at >= now - 60 * DAY; }).forEach(function (x) { var k = x.topic + "|" + x.lvl; (R[k] = R[k] || []).push(x); });
  s.sticking = Object.keys(R).map(function (k) { var t = tally(R[k]); return { topic: k.split("|")[0], lvl: +k.split("|")[1], t: t, hard: t.helped + t.miss }; })
    .filter(function (x) { return x.hard >= 3 && x.hard / x.t.n >= 0.5; }).sort(function (a, b) { return b.hard - a.hard; });
  return s;
}
/* retention: after a break of 7+ days from a topic, how did his first-try work compare with just before the break? */
function retention(L) {
  var before = [], after = [];
  for (var i = 1; i < L.length; i++) {
    if (L[i].at - L[i - 1].at >= 7 * DAY) { before = before.concat(L.slice(Math.max(0, i - 10), i)); after = after.concat(L.slice(i, i + 5)); }
  }
  if (before.length < 5 || after.length < 5) return null;
  var b = tally(before), a = tally(after); return { before: b.first, after: a.first, nb: b.n, na: a.n };
}

/* ------------------------------------------------------------------ goals and suggestions */
var METRICS = {
  "": { label: "Not linked to program data (track with notes)" },
  manual: { label: "Teacher-measured: I enter the current value" },
  apex_min_week: { label: "Apex Karts: math minutes in the last 7 days", get: function (s) { return Math.round(s.min7); } },
  apex_days_week: { label: "Apex Karts: days with math per week (last 4 weeks)", get: function (s) { return s.avgDays4; } },
  apex_prob_week: { label: "Apex Karts: problems worked per week (last 4 weeks)", get: function (s) { return s.avgProb4; } },
  apex_own_first: { label: "Apex Karts: % solved on his own, first try (last 4 weeks)", get: function (s) { return s.last28.first; } },
  apex_own_any: { label: "Apex Karts: % solved on his own, any try (last 4 weeks)", get: function (s) { return s.last28.own; } },
  apex_bonus_week: { label: "Apex Karts: extra problems he chose per week (last 4 weeks)", get: function (s) { return s.avgBonus4; } },
  apex_topics: { label: "Apex Karts: math topics practiced (of 11)", get: function (s) { return s.coverage; } },
  ll_first: { label: "Lock & Launch: % of reading questions right on first try (current feed)", ll: true }
};
function goalNow(g, stu) {
  var m = METRICS[g.metric || ""]; if (!m) return null;
  if (g.metric === "manual") { var v = parseFloat(g.current); return isNaN(v) ? null : v; }
  if (m.ll) { var l = llFor(stu.name); return l && l.n ? pct(l.c, l.n) : null; }
  if (m.get) { var a = st.apex[stu.id]; if (!a || !a.s || !a.s.any) return null; var x = m.get(a.s); return x == null ? null : x; }
  return null;
}
function goalProgress(g, now) {
  var b = parseFloat(g.baseline), t = parseFloat(g.target);
  if (now == null || isNaN(b) || isNaN(t) || b === t) return null;
  return Math.max(0, Math.min(100, Math.round(100 * (now - b) / (t - b))));
}
function suggestions(stu, prof) {
  var out = [], a = st.apex[stu.id], s = a && a.s;
  if (s && s.any) {
    s.topics.forEach(function (tp) { var r = tp.recent; if (r.n >= 8 && r.own != null && r.own < 50) out.push(tp.topic + ": in the last 4 weeks he solved " + r.own + "% of " + r.n + " problems on his own. A short reteach or revisiting Ezra's lesson for this topic may help."); });
    s.sticking.slice(0, 3).forEach(function (x) { out.push("Recurring sticking point: " + x.topic + ", level " + x.lvl + " (" + x.hard + " of " + x.t.n + " recent problems needed help or were missed)."); });
    s.topics.forEach(function (tp) { var r = tp.retention; if (r && r.before != null && r.after != null && r.before - r.after >= 25) out.push(tp.topic + ": first-try accuracy was " + r.before + "% before a break from the topic and " + r.after + "% when he came back. A quick review may help it stick."); });
    if (s.daysPrev14 >= 4 && s.days14 <= s.daysPrev14 / 2) out.push("Math sessions in Apex Karts went from " + s.daysPrev14 + " days to " + s.days14 + " days over the last two two-week periods. Check whether his schedule or access changed.");
    else if (s.lastDay && Date.now() - new Date(s.lastDay + "T12:00:00").getTime() > 10 * DAY && s.activeWeeks >= 2) out.push("No Apex Karts activity since " + fmtDate(s.lastDay) + ". Check whether his schedule or access changed.");
  }
  var l = llFor(stu.name); if (l && l.n >= 15 && pct(l.c, l.n) < 60) out.push("Lock & Launch: " + pct(l.c, l.n) + "% of " + l.n + " reading questions right on the first try in the current period. Review missed questions with him.");
  ((prof && prof.goals) || []).forEach(function (g) {
    if (g.status === "met" || g.status === "paused") return;
    var now = goalNow(g, stu), b = parseFloat(g.baseline), t = parseFloat(g.target);
    if (now != null && !isNaN(b) && !isNaN(t) && ((t > b && now < b) || (t < b && now > b))) out.push("Goal \"" + short(g.goal) + "\" is currently below its starting point (" + now + " vs " + b + "). Consider reviewing the strategy for this goal.");
    if (now != null && !isNaN(t) && ((t >= b && now >= t) || (t < b && now <= t))) out.push("Goal \"" + short(g.goal) + "\" has reached its target (" + now + "). Consider marking it met or setting the next step.");
  });
  return out;
}
function short(t) { t = String(t || "").trim(); return t.length > 70 ? t.slice(0, 67) + "…" : t; }

/* ------------------------------------------------------------------ profile form */
var TEXT = [
  ["background", "Academic background"], ["strengths", "Strengths"], ["challenges", "Academic challenges"],
  ["behavioral", "Behavioral and emotional considerations", "Your own knowledge. The dashboard never draws conclusions about this from program data."],
  ["interests", "Interests and motivation"], ["preferences", "Learning preferences"], ["strategies", "Effective teaching strategies"],
  ["response", "Response to challenges"], ["independence", "Independence and persistence"]];
var TEXT2 = [["indicators", "Success indicators", "What will show you he is succeeding?"], ["observations", "Teacher observations (general)", "For dated observations, use Progress notes."]];
var SUBJECTS = ["Math", "Reading", "Writing", "English Language Arts", "Science", "Social Studies", "Spelling", "Work habits"];
var STATUS = { active: "Working on it", met: "Met", revised: "Revised", paused: "Paused" };
function normalizeForm(f) { if (!Array.isArray(f.levels)) f.levels = []; if (!Array.isArray(f.goals)) f.goals = []; f.goals.forEach(function (g) { if (!g.id) g.id = uid(); if (!g.status) g.status = "active"; }); }
function collect() {
  var f = { grade: val("ivGrade") };
  TEXT.concat(TEXT2).forEach(function (x) { f[x[0]] = val("iv_" + x[0]); });
  f.levels = Array.prototype.map.call(document.querySelectorAll("[data-lv]"), function (row) {
    return { subject: row.querySelector("[data-k=subject]").value.trim(), level: row.querySelector("[data-k=level]").value.trim(), notes: row.querySelector("[data-k=notes]").value.trim() };
  }).filter(function (x) { return x.subject || x.level || x.notes; });
  f.goals = Array.prototype.map.call(document.querySelectorAll("[data-goal]"), function (row) {
    var g = { id: row.getAttribute("data-goal") }; ["subject", "goal", "baseline", "target", "metric", "current", "status", "started"].forEach(function (k) { var el = row.querySelector("[data-k=" + k + "]"); g[k] = el ? el.value.trim() : ""; });
    return g;
  }).filter(function (g) { return g.goal || g.subject || g.baseline || g.target; });
  Object.keys(f).forEach(function (k) { if (f[k] === "") delete f[k]; });
  return f;
}
function val(id) { var el = $(id); return el ? el.value.trim() : ""; }
function profileForm() {
  var f = st.form || {}, stu = rosterStu(st.sel), h = '';
  var orig = (st.rec && st.rec.original) || [];
  if (orig.length) {
    h += '<div class="iv-card"><h3>Original saved profile ' + badge("t") + '</h3><p class="muted">This is the profile that was saved before this feature, kept exactly as it was. It is never changed.' +
      (isEmptyProfile(st.rec.profile) ? ' You can copy it into the form below, review it and save.' : '') + '</p>' +
      orig.map(flatOrig).map(function (o) { return '<dl class="iv-kv">' + Object.keys(o).filter(function (k) { return o[k] != null && o[k] !== "" && !/^(id|created_at|updated_at|student_id|user_id)$/.test(k); }).map(function (k) { return '<dt>' + esc(k.replace(/_/g, " ")) + '</dt><dd>' + esc(typeof o[k] === "object" ? JSON.stringify(o[k], null, 1) : o[k]) + '</dd>'; }).join("") + '</dl>'; }).join("<hr>") +
      (isEmptyProfile(st.rec.profile) ? '<p><button class="btn" data-act="copyorig">Copy into the form</button></p>' : '') + '</div>';
  }
  h += '<div class="iv-card"><form id="ivForm" autocomplete="off"><div class="iv-f">' +
    '<div><label for="ivGrade">Grade</label><input id="ivGrade" value="' + esc(f.grade) + '" placeholder="e.g. 6"></div><div></div>' +
    '<div class="full"><label>Academic functioning level by subject</label>' + (f.levels.length ? f.levels : [{}]).map(function (l, i) {
      return '<div class="iv-rep" data-lv="' + i + '"><button type="button" class="btn rm iv-link" data-act="rmlv" data-i="' + i + '">Remove</button><div class="iv-f">' +
        '<div><label>Subject</label><input data-k="subject" list="ivSubj" value="' + esc(l.subject) + '"></div>' +
        '<div><label>Functioning level</label><input data-k="level" value="' + esc(l.level) + '" placeholder="e.g. about 4th grade"></div>' +
        '<div class="full"><label>Notes</label><input data-k="notes" value="' + esc(l.notes) + '"></div></div></div>';
    }).join("") + '<button type="button" class="btn" data-act="addlv">Add a subject</button><datalist id="ivSubj">' + SUBJECTS.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join("") + '</datalist></div>' +
    TEXT.map(field).join("") +
    '<div class="full"><label>Individualized academic goals</label><p class="hint">Progress is measured against his own starting point. Link a goal to program data to track it automatically, or choose teacher-measured and update the current value yourself.</p>' +
    f.goals.map(function (g) {
      return '<div class="iv-rep" data-goal="' + esc(g.id) + '"><button type="button" class="btn rm iv-link" data-act="rmgoal" data-id="' + esc(g.id) + '">Remove</button><div class="iv-f">' +
        '<div><label>Subject</label><input data-k="subject" list="ivSubj" value="' + esc(g.subject) + '"></div>' +
        '<div><label>Status</label><select data-k="status">' + Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (g.status === k ? " selected" : "") + '>' + STATUS[k] + '</option>'; }).join("") + '</select></div>' +
        '<div class="full"><label>Goal</label><textarea data-k="goal" rows="2">' + esc(g.goal) + '</textarea></div>' +
        '<div class="full"><label>How progress is measured</label><select data-k="metric">' + Object.keys(METRICS).map(function (k) { return '<option value="' + k + '"' + ((g.metric || "") === k ? " selected" : "") + '>' + esc(METRICS[k].label) + '</option>'; }).join("") + '</select></div>' +
        '<div><label>Starting point (baseline)</label><input data-k="baseline" value="' + esc(g.baseline) + '" placeholder="number, if measured"></div>' +
        '<div><label>Target</label><input data-k="target" value="' + esc(g.target) + '"></div>' +
        '<div><label>Current value (teacher-measured only)</label><input data-k="current" value="' + esc(g.current) + '"></div>' +
        '<div><label>Started</label><input type="date" data-k="started" value="' + esc(g.started) + '"></div></div></div>';
    }).join("") + '<button type="button" class="btn" data-act="addgoal">Add a goal</button></div>' +
    TEXT2.map(field).join("") +
    '</div><div class="iv-save"><button type="submit" class="btn primary">Save profile</button><span class="muted" id="ivSaveNote">' +
    (st.rec && st.rec.updated_at ? "Last saved " + esc(new Date(st.rec.updated_at).toLocaleString()) + ". Earlier versions are kept." : "Not saved yet.") + '</span></div></form></div>';
  return h;
  function field(x) { return '<div class="full"><label for="iv_' + x[0] + '">' + esc(x[1]) + '</label><textarea id="iv_' + x[0] + '" rows="3">' + esc(f[x[0]]) + '</textarea>' + (x[2] ? '<p class="hint">' + esc(x[2]) + '</p>' : '') + '</div>'; }
}
function flatOrig(o) {   /* original rows may keep their fields inside a "profile" object */
  var out = {}; Object.keys(o || {}).forEach(function (k) {
    var v = o[k]; if (k === "profile" && v && typeof v === "object" && !Array.isArray(v)) Object.keys(v).forEach(function (j) { out[j] = v[j]; }); else out[k] = v; });
  return out;
}
function isEmptyProfile(p) { return !p || !Object.keys(p).some(function (k) { var v = p[k]; return Array.isArray(v) ? v.length : v; }); }
function copyOriginal() {
  var f = collect(); normalizeForm(f);
  var map = [[/strength/i, "strengths"], [/strateg|teaching|support/i, "strategies"], [/background|history|program|source/i, "background"], [/challeng|weakness|difficult/i, "challenges"],
    [/behav|emotion|social/i, "behavioral"], [/interest|motiv/i, "interests"], [/prefer|style/i, "preferences"], [/respon/i, "response"], [/independ|persist/i, "independence"],
    [/indicator|success/i, "indicators"], [/observ|note|comment/i, "observations"], [/^grade$/i, "grade"]];
  var leftovers = [];
  (st.rec.original || []).map(flatOrig).forEach(function (o) {
    Object.keys(o).forEach(function (k) {
      var v = o[k]; if (v == null || v === "" || /^(id|created_at|updated_at|student_id|user_id|student_name|name)$/i.test(k)) return;
      var text = typeof v === "object" ? JSON.stringify(v, null, 1) : String(v);
      if (/goal/i.test(k)) { f.goals.push({ id: uid(), goal: text, status: "active" }); return; }
      if (/level|functioning|baseline/i.test(k)) { var sub = /math/i.test(k) ? "Math" : /read/i.test(k) ? "Reading" : ""; f.levels.push({ subject: sub, level: text, notes: "" }); return; }
      var hit = map.filter(function (m) { return m[0].test(k); })[0];
      if (hit) { var key = hit[1]; f[key] = f[key] ? f[key] + "\n\n" + text : text; } else leftovers.push(k.replace(/_/g, " ") + ": " + text);
    });
  });
  if (leftovers.length) f.background = (f.background ? f.background + "\n\n" : "") + leftovers.join("\n");
  st.form = f; st.dirty = true; st.msg = "Copied. Review the form, then press Save profile."; st.ok = true; draw();
}
function saveProfile() {
  var f = collect(); st.form = f; normalizeForm(st.form); st.msg = "Saving…"; st.ok = true; drawMsg();
  call("intel_save_profile", { p_student: st.sel, p_profile: f, p_version: st.rec.version == null ? null : st.rec.version }).then(function (r) {
    if (!r.ok) {
      if (r.error === "conflict") { st.msg = "This profile was saved from another device or tab since you opened it. Your changes are still in the form. Copy anything you need, then reopen the student to see the newer version."; st.ok = false; return drawMsg(); }
      throw new Error({ student: "That student isn't on the portal list.", too_long: "The profile is too long to save." }[r.error] || r.error);
    }
    st.dirty = false; st.msg = "Saved."; st.ok = true;
    return call("intel_get_profile", { p_student: st.sel }).then(function (x) { st.rec = x; st.form = JSON.parse(JSON.stringify(x.profile || {})); normalizeForm(st.form); refreshRosterQuiet(); draw(); });
  }).catch(fail);
}
function refreshRosterQuiet() { call("intel_roster").then(function (r) { st.roster = r.students || st.roster; }).catch(function () {}); }

/* ------------------------------------------------------------------ drawing */
function draw() {
  var root = $("intelRoot"); if (!root) return;
  var keepY = window.scrollY;
  root.innerHTML = authCard() + body();
  if (st.sel && st.tab === "profile") wireForm();
  window.scrollTo(0, keepY);
}
function safeDraw() {   /* background updates never wipe out a form being filled in */
  var root = $("intelRoot"); if (!root) return;
  if (st.sel && (st.tab === "profile" || st.tab === "report" || st.tab === "notes")) return;
  var a = document.activeElement; if (a && root.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
  draw();
}
function drawMsg() { var el = $("ivMsg"); if (el) { el.textContent = st.msg; el.className = "iv-msg " + (st.ok ? "ok" : "bad"); } else draw(); }
function authCard() {
  var m = '<p class="iv-msg ' + (st.ok ? "ok" : "bad") + '" id="ivMsg" role="status">' + esc(st.msg) + '</p>';
  if (!S) {
    var em = ""; try { em = localStorage.getItem(EKEY) || ""; } catch (e) {}
    return '<section class="iv-card"><h2>Confidential student profiles</h2><p class="muted">Profiles, goals and notes open only for the school administrator, with a separate sign-in. The teacher password does not open them.</p>' +
      '<form class="iv-login" id="ivLogin"><div><label for="ivEmail">Administrator email</label><input type="email" id="ivEmail" autocomplete="username" required value="' + esc(em) + '"></div>' +
      '<div><label for="ivPass">Password</label><input type="password" id="ivPass" autocomplete="current-password" required></div>' +
      '<button class="btn primary" type="submit">Sign in</button></form>' +
      '<p style="margin:10px 0 0"><button class="iv-link" data-act="reset">Set or reset password</button> <span class="muted">— sends a link to the email above.</span></p>' + m + '</section>';
  }
  var who = esc(S.email || "administrator");
  if (st.loading && !st.who) return '<section class="iv-card iv-auth"><span class="muted">Checking your administrator account…</span></section>';
  if (!st.who) return '<section class="iv-card"><div class="iv-auth"><span>Signed in as <b>' + who + '</b>.</span><span class="grow"></span><button class="btn" data-act="retry">Try again</button><button class="btn" data-act="signout">Sign out</button></div>' + m + '</section>';
  if (st.who && !st.who.admin) return '<section class="iv-card"><div class="iv-auth"><span>Signed in as <b>' + who + '</b>.</span><span class="grow"></span><button class="btn" data-act="signout">Sign out</button></div><p class="iv-msg bad">This account is not on the administrator list, so confidential profiles stay closed.</p></section>';
  return '<section class="iv-card iv-auth"><span class="lock">🔒 Confidential</span><span class="muted">Signed in as ' + who + '. Signs out by itself after ' + IDLE_MIN + ' idle minutes or when this tab closes.</span><span class="grow"></span><button class="btn" data-act="signout">Sign out of profiles</button>' + m + '</section>';
}
function body() {
  if (!S || !st.who || !st.who.admin) return feedOnly();
  if (!st.roster) return '<div class="iv-card"><span class="muted">Loading…</span></div>';
  return st.sel ? studentView() : overview();
}
/* without the administrator sign-in: only what the teacher dashboard already shows */
function feedOnly() {
  var d = H && H.getData(); if (!d) return "";
  var names = {}; H.allRows().forEach(function (r) { if (!isHistory(r.program)) names[r.student] = 1; });
  var list = Object.keys(names).sort();
  return '<section class="iv-card"><h2>Program activity ' + badge("m") + '</h2><p class="muted">From the teacher dashboard feed (matched by the name shown in each program). American History is not included. Time is engagement, not mastery. Sign in above for profiles, goals and full analysis.</p>' +
    '<div class="iv-table"><table><thead><tr><th>Student</th><th>Programs</th><th>Last 7 days</th></tr></thead><tbody>' +
    list.map(function (n) { var rr = feedFor(n), w = weekMinutes(n); return '<tr><td><b>' + esc(n) + '</b></td><td>' + esc(rr.map(function (r) { return r.program; }).join(", ")) + '</td><td>' + (w == null ? '<span class="muted">not timed</span>' : esc(mins(w))) + '</td></tr>'; }).join("") +
    '</tbody></table></div></section>';
}
function overview() {
  var all = st.roster.filter(function (s) { return !(H.hideTests() && H.isTest(s.name)); });
  var list = all.filter(function (s) { return st.showAll || s.resource || s.has_profile; });
  var withProf = list.filter(function (s) { return s.has_profile; }).length, goals = list.reduce(function (a, s) { return a + (s.goals || 0); }, 0);
  var monthAgo = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10), noted = list.filter(function (s) { return s.last_note && s.last_note >= monthAgo; }).length;
  var h = '<div class="iv-tiles"><div><b>' + list.length + '</b><span>resource students</span></div><div><b>' + withProf + '</b><span>with a profile</span></div><div><b>' + goals + '</b><span>individualized goals</span></div><div><b>' + noted + '</b><span>with a note in the last 30 days</span></div></div>';
  if (st.unlinked.length) {
    h += '<section class="iv-card"><h2>Original profile to attach</h2><p class="muted">This profile was saved before this feature without a portal student ID. Choose the student it belongs to. Nothing is matched by name automatically.</p>' +
      st.unlinked.map(function (u) { var d = u.data || {}, label = d.student_name || d.name || d.student || Object.keys(d).slice(0, 3).map(function (k) { return k + ": " + String(d[k]).slice(0, 30); }).join(", ");
        return '<div class="iv-auth" style="margin:8px 0"><span>' + esc(label) + '</span><select data-link="' + esc(u.key) + '"><option value="">Choose student…</option>' + all.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>'; }).join("") + '</select><button class="btn" data-act="link" data-key="' + esc(u.key) + '">Attach</button></div>'; }).join("") + '</section>';
  }
  h += '<section class="iv-card"><h2>Individualized resource students</h2><p class="muted">Choose a student for his complete picture. Progress is compared with his own starting point and goals. Blank means no data, not a low score.</p>' +
    '<label class="muted" style="cursor:pointer"><input type="checkbox" data-act="showall"' + (st.showAll ? " checked" : "") + '> Include students with no resource program</label>' +
    '<div class="iv-table"><table><thead><tr><th>Student</th><th>Grade</th><th>Programs</th><th>Profile</th><th>Goals</th><th>Last note</th><th>Last 7 days</th><th>Data flags</th></tr></thead><tbody>' +
    list.map(function (s) {
      var progs = (s.programs || []).filter(function (p) { return !isHistory(p); }), w = weekMinutes(s.name), a = st.apex[s.id];
      var sug = (a || !s.has_apex) ? suggestions(s, null).length : null;
      return '<tr class="iv-row" data-open="' + esc(s.id) + '" tabindex="0"><td><b>' + esc(s.name) + '</b></td><td>' + esc(s.grade || "") + '</td><td>' + esc(progs.join(", ") || "—") + '</td>' +
        '<td>' + (s.has_profile ? "Updated " + esc(fmtDate(s.updated_at)) : s.has_original ? '<span class="muted">Original only</span>' : '<span class="muted">Not started</span>') + '</td>' +
        '<td>' + (s.goals || '<span class="muted">0</span>') + '</td><td>' + (s.last_note ? esc(fmtDate(s.last_note)) : '<span class="muted">—</span>') + '</td>' +
        '<td>' + (w == null ? '<span class="muted">—</span>' : esc(mins(w))) + '</td><td>' + (sug == null ? '<span class="muted">…</span>' : sug ? '<b>' + sug + '</b> to review' : '<span class="muted">none</span>') + '</td></tr>';
    }).join("") + '</tbody></table></div></section>';
  return h;
}
function studentView() {
  var stu = rosterStu(st.sel) || { name: "", programs: [] }, progs = (stu.programs || []).filter(function (p) { return !isHistory(p); });
  var tabs = [["summary", "Summary"], ["profile", "Profile"], ["notes", "Progress notes"]];
  if (stu.has_apex) tabs.push(["apex", "Apex Karts"]);
  tabs.push(["report", "Report card prep"], ["history", "Earlier versions"]);
  var h = '<div class="iv-head"><button class="btn" data-act="back">← All students</button><h2>' + esc(stu.name) + '</h2><span class="muted">' +
    (st.form && st.form.grade ? "Grade " + esc(st.form.grade) + " · " : "") + esc(progs.join(", ")) + '</span></div>' +
    '<div class="iv-tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (st.tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join("") + '</div>';
  if (!st.rec) return h + '<div class="iv-card"><span class="muted">Loading his profile…</span></div>';
  if (st.tab === "profile") return h + profileForm();
  if (st.tab === "notes") return h + notesTab(stu);
  if (st.tab === "apex") return h + apexTab(stu);
  if (st.tab === "report") return h + reportTab(stu);
  if (st.tab === "history") return h + historyTab();
  return h + summaryTab(stu);
}
function summaryTab(stu) {
  var p = st.rec.profile || {}, a = st.apex[stu.id], s = a && a.s, h = '<div class="iv-grid"><div>';
  // measured
  h += '<section class="iv-card"><h2>Measured results ' + badge("m") + '</h2>';
  var any = false;
  if (stu.has_apex) {
    if (!s) h += '<p class="muted">Loading Apex Karts…</p>';
    else if (s.any) { any = true;
      h += '<h3>Apex Karts math</h3><div class="iv-stat"><div><b>' + mins(s.min7) + '</b><span>math time, last 7 days</span></div><div><b>' + s.avgDays4 + '</b><span>days a week (last 4 weeks)</span></div>' +
        '<div><b>' + showPct(s.last28.first) + '</b><span>on his own, first try (4 wks)</span></div><div><b>' + s.coverage + ' of 11</b><span>topics practiced</span></div></div>' +
        (s.longEnough && s.first28.n >= 10 && s.last28.n >= 10 ? '<p>Compared with his first 4 weeks: on his own, first try went from <b>' + s.first28.first + '%</b> to <b>' + s.last28.first + '%</b>; problems per week now average ' + s.avgProb4 + '.</p>' : '<p class="muted">Not enough weeks yet to compare with his starting point.</p>') +
        '<p class="muted">Effort and independence, not a mastery grade. Details are in the Apex Karts tab.</p>';
    }
  }
  var l = llFor(stu.name);
  if (l && l.n) { any = true; h += '<h3>Lock &amp; Launch reading</h3><p>' + showPct(pct(l.c, l.n), l.n) + ' questions right on the first try in the current dashboard period. <span class="muted">(matched by portal name)</span></p>'; }
  var rows = feedFor(stu.name);
  if (rows.length) { any = true;
    h += '<h3>Program activity</h3><div class="iv-table"><table><thead><tr><th>Program</th><th>Where he is</th><th>Last 7 days</th><th>Last on</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + esc(r.program) + '</td><td>' + esc(r.progress || "—") + '</td><td>' + (typeof r.week === "number" ? esc(mins(r.week)) : '<span class="muted">not timed</span>') + '</td><td>' + esc(r.last ? H.ago(r.last) : "—") + '</td></tr>'; }).join("") +
      '</tbody></table></div><p class="muted">From the teacher dashboard feed, matched by portal name. Program levels and rewards are not academic mastery.</p>';
  }
  if (!any) h += '<p class="muted">No measured program data yet. That is missing data, not a low result.</p>';
  h += '</section>';
  // goals
  h += '<section class="iv-card"><h2>Individualized goals</h2>';
  var goals = p.goals || [];
  if (!goals.length) h += '<p class="muted">No goals yet. Add them in the Profile tab.</p>';
  goals.forEach(function (g) {
    var now = goalNow(g, stu), pr = goalProgress(g, now), m = METRICS[g.metric || ""] || METRICS[""];
    var notes = (st.rec.notes || []).filter(function (n) { return n.goal === g.id; });
    h += '<div class="iv-goal"><div class="t">' + esc(g.goal || "(no wording yet)") + '</div><div class="muted">' + esc([g.subject, STATUS[g.status] || "", g.started ? "since " + fmtDate(g.started) : ""].filter(Boolean).join(" · ")) + '</div>' +
      '<div style="margin-top:6px">' + esc(m.label) + (g.baseline || g.target ? ' · start ' + esc(g.baseline || "?") + ' → target ' + esc(g.target || "?") : '') +
      (now != null ? ' · now <b>' + esc(now) + '</b> ' + (g.metric === "manual" ? badge("t") : badge("m")) : (g.metric && g.metric !== "manual" ? ' · <span class="muted">no data yet</span>' : '')) + '</div>' +
      (pr != null ? '<div class="iv-bar" title="' + pr + '% of the way from start to target"><i style="width:' + pr + '%"></i></div>' : '') +
      (notes.length ? '<div class="muted" style="margin-top:6px">Latest note (' + esc(fmtDate(notes[0].date)) + '): ' + esc(short(notes[0].note)) + '</div>' : '') + '</div>';
  });
  h += '</section></div><div>';
  // suggestions
  var sug = suggestions(stu, p);
  h += '<section class="iv-card"><h2>Things to review ' + badge("s") + '</h2><p class="muted">Suggestions worked out from measured data only. They are prompts for your judgment, not conclusions, and nothing here changes any program.</p>' +
    (sug.length ? '<ul class="iv-list">' + sug.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' : '<p class="muted">Nothing flagged.' + (stu.has_apex && !s ? ' (Still loading Apex Karts.)' : '') + '</p>') + '</section>';
  // teacher knowledge
  var kv = TEXT.concat(TEXT2).filter(function (x) { return p[x[0]]; });
  h += '<section class="iv-card"><h2>What you know about him ' + badge("t") + '</h2>' +
    ((p.levels || []).length ? '<h3>Functioning levels</h3><ul class="iv-list">' + p.levels.map(function (l) { return '<li><b>' + esc(l.subject || "—") + ':</b> ' + esc(l.level) + (l.notes ? ' <span class="muted">— ' + esc(l.notes) + '</span>' : '') + '</li>'; }).join("") + '</ul>' : '') +
    (kv.length ? '<dl class="iv-kv">' + kv.map(function (x) { return '<dt>' + esc(x[1]) + '</dt><dd>' + esc(p[x[0]]) + '</dd>'; }).join("") + '</dl>' : (isEmptyProfile(p) ? '<p class="muted">No profile saved yet.' + ((st.rec.original || []).length ? ' The original profile is shown in the Profile tab.' : '') + '</p>' : '')) + '</section>';
  var notes = (st.rec.notes || []).slice(0, 3);
  h += '<section class="iv-card"><h2>Recent notes ' + badge("t") + '</h2>' + (notes.length ? notes.map(noteHtml).join("") : '<p class="muted">No notes yet.</p>') + '</section>';
  return h + '</div></div>';
}
function noteHtml(n) {
  var g = ((st.rec.profile || {}).goals || []).filter(function (x) { return x.id === n.goal; })[0];
  return '<div class="iv-note"><div class="meta">' + esc(fmtDate(n.date)) + ' · ' + (n.kind === "observation" ? "Observation" : "Progress note") + (n.subject ? ' · ' + esc(n.subject) : '') + (g ? ' · Goal: ' + esc(short(g.goal)) : '') + '</div><p>' + esc(n.note) + '</p></div>';
}
function notesTab() {
  var goals = (st.rec.profile || {}).goals || [];
  return '<section class="iv-card"><h2>Add a dated note</h2><form id="ivNote" class="iv-add"><div class="iv-f">' +
    '<div><label for="ivND">Date</label><input type="date" id="ivND" value="' + today() + '" required></div>' +
    '<div><label for="ivNK">Kind</label><select id="ivNK"><option value="progress">Progress note</option><option value="observation">Teacher observation</option></select></div>' +
    '<div><label for="ivNS">Subject</label><input id="ivNS" list="ivSubj2"><datalist id="ivSubj2">' + SUBJECTS.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join("") + '</datalist></div>' +
    '<div><label for="ivNG">Goal (optional)</label><select id="ivNG"><option value="">—</option>' + goals.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(short(g.goal)) + '</option>'; }).join("") + '</select></div>' +
    '<div class="full"><label for="ivNT">Note</label><textarea id="ivNT" required maxlength="5000"></textarea></div></div>' +
    '<p style="margin:10px 0 0"><button class="btn primary" type="submit">Add note</button> <span class="muted">Notes are kept permanently and can\'t be edited. To correct one, add a new note.</span></p></form></section>' +
    '<section class="iv-card"><h2>All notes ' + badge("t") + '</h2>' + ((st.rec.notes || []).length ? st.rec.notes.map(noteHtml).join("") : '<p class="muted">No notes yet.</p>') + '</section>';
}
function apexTab(stu) {
  var a = st.apex[stu.id], s = a && a.s;
  var h = '<section class="iv-card"><h2>Apex Karts: math effort and independence ' + badge("m") + '</h2>' +
    '<p class="muted">From his solve events, linked by his portal student ID. His main goal is sustained math effort and engagement, so these numbers describe effort and independence, not mastery or placement. This view only reads data: the game, its difficulty and his choices are not changed.</p>' +
    '<label class="muted">Period <select data-act="apexdays">' + [[30, "Last 30 days"], [90, "Last 90 days"], [365, "Last 12 months"]].map(function (o) { return '<option value="' + o[0] + '"' + (st.apexDays === o[0] ? " selected" : "") + '>' + o[1] + '</option>'; }).join("") + '</select></label>';
  if (!s) return h + '<p class="muted">Loading…</p></section>';
  if (!s.any) return h + '<p class="muted">No Apex Karts activity in this period.</p></section>';
  var t = s.all;
  h += '<div class="iv-stat"><div><b>' + t.n + '</b><span>problems worked</span></div><div><b>' + showPct(t.first) + '</b><span>on his own, first try</span></div><div><b>' + showPct(pct(t.s2, t.n)) + '</b><span>on his own after a second try</span></div>' +
    '<div><b>' + showPct(t.help) + '</b><span>with Ezra\'s help' + (t.part ? ' (' + t.part + ' he finished himself)' : '') + '</span></div><div><b>' + showPct(t.missP) + '</b><span>missed (shown the answer)</span></div><div><b>' + mins(s.min28) + '</b><span>math time, last 28 days</span></div></div>';
  h += '<h3>Effort, consistency and persistence</h3><div class="iv-stat"><div><b>' + s.avgDays4 + '</b><span>days a week (last 4 weeks)</span></div><div><b>' + s.activeWeeks + ' of ' + s.weeks.length + '</b><span>weeks with math</span></div>' +
    '<div><b>' + (t.bonus + t.pro) + '</b><span>extra problems he chose' + (t.pro ? ' (' + t.pro + ' harder "pro")' : '') + '</span></div><div><b>' + (t.s2 + t.part) + '</b><span>stuck with it and finished after the first try</span></div>' +
    '<div><b>' + s.races + '</b><span>races finished</span></div><div><b>' + s.lessons + '</b><span>lessons and videos opened</span></div><div><b>' + s.guesses28 + '</b><span>too-fast answers (last 28 days)</span></div></div>';
  var maxM = Math.max.apply(null, s.weeks.map(function (w) { return w.min; }).concat([1]));
  h += '<h3>Math minutes by week</h3><div class="iv-weeks">' + s.weeks.slice(-26).map(function (w) { return '<i class="' + (w.min ? "" : "z") + '" style="height:' + Math.max(2, Math.round(60 * w.min / maxM)) + 'px" title="Week of ' + esc(fmtDate(w.week)) + ': ' + Math.round(w.min) + ' min, ' + w.days + ' days, ' + w.t.n + ' problems"></i>'; }).join("") + '</div><p class="muted" style="margin:0">Each bar is one week (hover or tap for details). Time counts gaps of 10 minutes or less between his actions.</p>';
  h += '<h3>Week by week</h3><div class="iv-table"><table><thead><tr><th>Week of</th><th>Minutes</th><th>Days</th><th>Problems</th><th>Own, first try</th><th>With help</th><th>Extra by choice</th><th>Races</th></tr></thead><tbody>' +
    s.weeks.slice().reverse().slice(0, 16).map(function (w) { return '<tr><td>' + esc(fmtDate(w.week)) + '</td><td class="num">' + Math.round(w.min) + '</td><td class="num">' + w.days + '</td><td class="num">' + w.t.n + '</td><td>' + showPct(w.t.first) + '</td><td>' + (w.t.n ? w.t.help + '%' : '<span class="muted">—</span>') + '</td><td class="num">' + (w.t.bonus + w.t.pro) + '</td><td class="num">' + w.races + '</td></tr>'; }).join("") + '</tbody></table></div>';
  h += '<h3>By topic</h3><div class="iv-table"><table><thead><tr><th>Math topic</th><th>Problems</th><th>Own, first try</th><th>Own, any try</th><th>With help</th><th>Missed</th><th>Highest level</th><th>Earlier → later</th><th>After a break</th><th>Last practiced</th></tr></thead><tbody>' +
    s.topics.map(function (tp) { var r = tp.retention;
      return '<tr><td><b>' + esc(tp.topic) + '</b></td><td class="num">' + tp.all.n + '</td><td>' + showPct(tp.all.first) + '</td><td>' + showPct(tp.all.own) + '</td><td>' + tp.all.help + '%</td><td>' + tp.all.missP + '%</td><td class="num">' + tp.maxLvl + '</td>' +
        '<td>' + (tp.all.n >= 10 ? tp.early.first + '% → ' + tp.late.first + '%' : '<span class="muted">too few</span>') + '</td>' +
        '<td>' + (r ? r.before + '% → ' + r.after + '%' : '<span class="muted">—</span>') + '</td><td>' + esc(fmtDate(new Date(tp.last).toISOString())) + '</td></tr>'; }).join("") + '</tbody></table></div>' +
    '<p class="muted">"Earlier → later" compares the first and second half of his problems in that topic (first try, on his own). "After a break" compares first-try work just before and just after a gap of 7+ days from the topic. The problems may not have been equally hard, so treat it as a hint, not proof. Levels rise as he works; they are not grade levels. Work saved before this update may count a problem as "on his own, second try" when Ezra had started it with him; it cannot be separated now.</p>';
  h += '<h3>Recurring sticking points (last 60 days)</h3>' + (s.sticking.length ? '<ul class="iv-list">' + s.sticking.map(function (x) { return '<li><b>' + esc(x.topic) + ', level ' + x.lvl + '</b>: ' + x.t.helped + ' with help, ' + x.t.miss + ' missed, out of ' + x.t.n + '</li>'; }).join("") + '</ul>' : '<p class="muted">None: no topic and level where most recent problems needed help or were missed.</p>');
  var p = st.rec && st.rec.profile || {}, gl = (p.goals || []).filter(function (g) { return /^apex_/.test(g.metric || ""); });
  h += '<h3>His individualized goals</h3>' + (gl.length ? gl.map(function (g) { var now = goalNow(g, stu), pr = goalProgress(g, now); return '<div class="iv-goal"><div class="t">' + esc(g.goal) + '</div><div>' + esc(METRICS[g.metric].label) + ': now <b>' + esc(now == null ? "no data" : now) + '</b> (start ' + esc(g.baseline || "?") + ', target ' + esc(g.target || "?") + ')</div>' + (pr != null ? '<div class="iv-bar"><i style="width:' + pr + '%"></i></div>' : '') + '</div>'; }).join("") :
    '<p class="muted">No goals are linked to Apex Karts data yet. In the Profile tab, add a goal and choose an Apex Karts measure (for example, days with math per week) to track it here against his own starting point.</p>');
  return h + '</section>';
}
function historyTab() {
  var hs = st.rec.history || [];
  return '<section class="iv-card"><h2>Earlier versions</h2><p class="muted">Each time the profile is saved, the version before it is kept here permanently (most recent 30 shown).</p>' +
    (hs.length ? hs.map(function (x, i) { return '<details class="iv-note"><summary>Version ' + esc(x.version) + ' · saved ' + esc(new Date(x.saved_at).toLocaleString()) + '</summary>' + profileRead(x.profile) + '</details>'; }).join("") : '<p class="muted">No earlier versions yet.</p>') + '</section>';
}
function profileRead(p) {
  p = p || {}; var kv = [["grade", "Grade"]].concat(TEXT, TEXT2).filter(function (x) { return p[x[0]]; });
  return '<dl class="iv-kv">' + kv.map(function (x) { return '<dt>' + esc(x[1]) + '</dt><dd>' + esc(p[x[0]]) + '</dd>'; }).join("") +
    ((p.levels || []).length ? '<dt>Functioning levels</dt><dd>' + esc(p.levels.map(function (l) { return (l.subject || "—") + ": " + (l.level || "") + (l.notes ? " (" + l.notes + ")" : ""); }).join("\n")) + '</dd>' : '') +
    ((p.goals || []).length ? '<dt>Goals</dt><dd>' + esc(p.goals.map(function (g) { return "• " + (g.goal || "") + (g.baseline || g.target ? " [" + (g.baseline || "?") + " → " + (g.target || "?") + "]" : ""); }).join("\n")) + '</dd>' : '') + '</dl>';
}

/* ------------------------------------------------------------------ report card preparation (no grades, no template yet) */
var RSECT = [["performance", "Academic performance"], ["goals", "Individualized goals"], ["observations", "Teacher observations"], ["effort", "Effort and work habits"],
  ["strengths", "Academic strengths"], ["improve", "Areas for improvement"], ["comment", "Suggested comment"]];
function reportSuggest(stu) {
  var p = st.rec.profile || {}, a = st.apex[stu.id], s = a && a.s, first = stu.name.split(" ")[0], out = {};
  var perf = [];
  if (s && s.any && s.last28.n) perf.push("Apex Karts math (last 4 weeks): " + s.last28.n + " problems; " + s.last28.first + "% solved on his own on the first try and " + s.last28.own + "% on his own overall. Topics practiced: " + s.topics.slice(0, 5).map(function (t) { return t.topic; }).join(", ") + ".");
  var l = llFor(stu.name); if (l && l.n) perf.push("Lock & Launch reading: " + pct(l.c, l.n) + "% of " + l.n + " questions right on the first try (current period).");
  (p.levels || []).forEach(function (lv) { if (lv.subject) perf.push(lv.subject + ": functioning " + lv.level + "."); });
  out.performance = perf.join("\n") || "";
  out.goals = (p.goals || []).map(function (g) { var now = goalNow(g, stu); return "• " + (g.goal || "") + " (" + (STATUS[g.status] || "") + (now != null ? "; now " + now + ", started at " + (g.baseline || "?") + ", target " + (g.target || "?") : "") + ")"; }).join("\n");
  out.observations = (st.rec.notes || []).filter(function (n) { return n.kind === "observation"; }).slice(0, 5).map(function (n) { return fmtDate(n.date) + ": " + n.note; }).join("\n") || (p.observations || "");
  var eff = [];
  if (s && s.any) eff.push(first + " worked on math in Apex Karts on an average of " + s.avgDays4 + " days a week over the last 4 weeks (" + mins(s.min28) + " in total)" + ((s.all.bonus + s.all.pro) ? ", and chose " + (s.all.bonus + s.all.pro) + " extra problems on his own" : "") + (s.all.s2 + s.all.part ? ". " + (s.all.s2 + s.all.part === 1 ? "Once" : s.all.s2 + s.all.part + " times") + " he stuck with a problem he did not get right away and finished it" : "") + ".");
  if (p.independence) eff.push(p.independence);
  out.effort = eff.join("\n");
  out.strengths = p.strengths || "";
  var imp = []; if (p.challenges) imp.push(p.challenges); if (s && s.sticking.length) imp.push("Still building: " + s.sticking.slice(0, 3).map(function (x) { return x.topic.toLowerCase(); }).join(", ") + ".");
  out.improve = imp.join("\n");
  var c = [];
  if (s && s.any && s.avgDays4) c.push(first + " practiced math on about " + s.avgDays4 + " days a week over the last month" + ((s.all.bonus + s.all.pro) ? ", sometimes choosing extra problems on his own" : "") + ".");
  if (p.strengths) c.push("His strengths include " + lc(firstLine(p.strengths)) + ".");
  var met = (p.goals || []).filter(function (g) { return g.status === "met"; }); if (met.length) c.push("He met his goal to " + lc(firstLine(met[0].goal)) + ".");
  var act = (p.goals || []).filter(function (g) { return g.status === "active"; }); if (act.length) c.push("Next, he is working toward " + lc(firstLine(act[0].goal)) + ".");
  out.comment = c.join(" ");
  return out;
}
function firstLine(t) { return String(t || "").split(/\n|\. /)[0].replace(/[.\s]+$/, ""); }
function lc(t) { return t ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
function reportTab(stu) {
  var r = st.report, sug = reportSuggest(stu);
  var h = '<section class="iv-card"><h2>Report card preparation</h2><p class="muted">Suggested text is assembled from measured results ' + badge("m") + ' and your profile and notes ' + badge("t") + '. Nothing is used until you review and edit it. No grades are suggested: that waits for your school\'s report card template.</p>' +
    '<form id="ivTerm" class="iv-auth"><label for="ivTermIn" class="muted">Marking period</label><input id="ivTermIn" style="max-width:220px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg)" placeholder="e.g. Term 1" value="' + esc(st.term) + '" required><button class="btn" type="submit">Open</button></form></section>';
  if (!r) return h;
  h += '<section class="iv-card"><h2>' + esc(st.term) + (r.status === "reviewed" ? ' <span class="badge b-meas">Reviewed</span>' : ' <span class="badge b-sugg">Draft</span>') + '</h2><form id="ivRep">';
  RSECT.forEach(function (x) {
    var k = x[0], cur = (r.edited || {})[k], sg = sug[k] || "";
    h += '<div class="iv-rep"><label style="font-weight:700">' + esc(x[1]) + '</label>' +
      '<p class="muted" style="margin:4px 0;white-space:pre-wrap">' + (sg ? '<b>Suggested:</b> ' + esc(sg) : 'No suggestion: not enough information yet.') + '</p>' +
      (sg ? '<button type="button" class="iv-link" data-act="usesug" data-k="' + k + '">Use suggestion</button>' : '') +
      '<textarea data-rk="' + k + '" rows="3" style="width:100%;margin-top:6px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)" placeholder="Your wording">' + esc(cur == null ? "" : cur) + '</textarea></div>';
  });
  h += '<div class="iv-save"><button class="btn" type="submit" data-status="draft">Save draft</button><button class="btn primary" type="submit" data-status="reviewed">Save as reviewed</button><span class="muted">' + (r.updated_at ? "Last saved " + esc(new Date(r.updated_at).toLocaleString()) : "Not saved yet") + '</span></div></form></section>';
  return h;
}

/* ------------------------------------------------------------------ events */
function wireForm() { var f = $("ivForm"); if (f) f.addEventListener("input", function () { st.dirty = true; }); }
document.addEventListener("click", function (ev) {
  var t = ev.target.closest && ev.target.closest("[data-act],[data-tab],[data-open]"); if (!t || !$("intelRoot") || !$("intelRoot").contains(t)) return;
  var act = t.getAttribute("data-act");
  if (t.hasAttribute("data-open")) return openStudent(t.getAttribute("data-open"));
  if (t.hasAttribute("data-tab")) {
    if (st.tab === "profile" && $("ivForm")) st.form = collect(), normalizeForm(st.form);
    st.tab = t.getAttribute("data-tab"); st.msg = ""; draw(); return;
  }
  if (act === "signout") { if (st.dirty && !confirm("You have unsaved profile changes. Sign out anyway?")) return; return signOut(); }
  if (act === "reset") {
    var em = val("ivEmail"); if (!em) { st.msg = "Type your administrator email first."; st.ok = false; return drawMsg(); }
    st.msg = "Sending…"; st.ok = true; drawMsg();
    authFetch("recover?redirect_to=" + encodeURIComponent(location.origin + location.pathname), "POST", { email: em }).then(function () {
      st.msg = "If that email has an account, a link is on its way. Open it on this or any device to set your password."; st.ok = true; drawMsg();
    }, function (e) { st.msg = friendlyAuth(e); st.ok = false; drawMsg(); });
    return;
  }
  if (act === "back") { if (st.dirty && !confirm("You have unsaved profile changes. Leave without saving?")) return; st.sel = null; st.rec = null; st.dirty = false; st.msg = ""; draw(); return; }
  if (act === "addlv" || act === "rmlv" || act === "addgoal" || act === "rmgoal") {
    var f = collect(); normalizeForm(f);
    if (act === "addlv") f.levels.push({ subject: "", level: "", notes: "" });
    if (act === "rmlv") f.levels.splice(+t.getAttribute("data-i"), 1);
    if (act === "addgoal") f.goals.push({ id: uid(), status: "active", started: today() });
    if (act === "rmgoal") { if (!confirm("Remove this goal? (The previous version stays in Earlier versions after you save.)")) return; f.goals = f.goals.filter(function (g) { return g.id !== t.getAttribute("data-id"); }); }
    st.form = f; st.dirty = true; draw(); return;
  }
  if (act === "retry") { st.msg = ""; return start(); }
  if (act === "copyorig") return copyOriginal();
  if (act === "link") {
    var sel = document.querySelector('[data-link="' + CSS.escape(t.getAttribute("data-key")) + '"]'); if (!sel || !sel.value) return;
    var name = sel.options[sel.selectedIndex].text; if (!confirm("Attach this original profile to " + name + "?")) return;
    call("intel_link_original", { p_key: t.getAttribute("data-key"), p_student: sel.value }).then(function (r) { if (!r.ok) throw new Error("Couldn't attach it."); st.msg = "Attached to " + name + "."; st.ok = true; return loadRoster(); }).catch(fail);
    return;
  }
  if (act === "usesug") { var k = t.getAttribute("data-k"), ta = document.querySelector('[data-rk="' + k + '"]'), stu = rosterStu(st.sel); if (ta && stu) ta.value = reportSuggest(stu)[k] || ""; return; }
});
document.addEventListener("change", function (ev) {
  var t = ev.target; if (!$("intelRoot") || !$("intelRoot").contains(t)) return;
  if (t.getAttribute("data-act") === "showall") { st.showAll = t.checked; draw(); }
  if (t.getAttribute("data-act") === "apexdays") { st.apexDays = +t.value; delete st.apex[st.sel]; loadApex(st.sel); draw(); }
});
document.addEventListener("submit", function (ev) {
  var f = ev.target; if (!$("intelRoot") || !$("intelRoot").contains(f)) return;
  ev.preventDefault();
  if (f.id === "ivLogin") {
    var em = val("ivEmail"), pw = $("ivPass").value; try { localStorage.setItem(EKEY, em); } catch (e) {}
    st.msg = "Signing in…"; st.ok = true; drawMsg();
    signIn(em, pw).then(function () { st.msg = ""; start(); }, function (e) { st.msg = friendlyAuth(e); st.ok = false; drawMsg(); });
  }
  if (f.id === "ivForm") saveProfile();
  if (f.id === "ivNote") {
    var note = val("ivNT"); if (!note) return;
    st.msg = "Saving note…"; st.ok = true;
    call("intel_add_note", { p_student: st.sel, p_date: val("ivND") || today(), p_kind: val("ivNK"), p_subject: val("ivNS"), p_goal: val("ivNG"), p_note: note }).then(function (r) {
      if (!r.ok) throw new Error("The note wasn't saved.");
      return call("intel_get_profile", { p_student: st.sel }).then(function (x) { st.rec.notes = x.notes; st.msg = "Note added."; st.ok = true; refreshRosterQuiet(); draw(); });
    }).catch(fail);
  }
  if (f.id === "ivTerm") {
    st.term = val("ivTermIn"); if (!st.term) return;
    call("intel_get_report", { p_student: st.sel, p_term: st.term }).then(function (r) { st.report = r.found ? r : { edited: {}, status: "draft" }; draw(); }).catch(fail);
  }
  if (f.id === "ivRep") {
    var status = (ev.submitter && ev.submitter.getAttribute("data-status")) || "draft", stu = rosterStu(st.sel), edited = {};
    document.querySelectorAll("[data-rk]").forEach(function (ta) { edited[ta.getAttribute("data-rk")] = ta.value; });
    call("intel_save_report", { p_student: st.sel, p_term: st.term, p_suggested: reportSuggest(stu), p_edited: edited, p_status: status }).then(function (r) {
      if (!r.ok) throw new Error("The draft wasn't saved.");
      return call("intel_get_report", { p_student: st.sel, p_term: st.term }).then(function (x) { st.report = x; st.msg = status === "reviewed" ? "Saved as reviewed." : "Draft saved."; st.ok = true; draw(); });
    }).catch(fail);
  }
});
window.addEventListener("beforeunload", function (e) { if (st.dirty) { e.preventDefault(); e.returnValue = ""; } });

/* ------------------------------------------------------------------ hooks for the dashboard */
window.Intel = {
  init: function (helpers) { H = helpers; loadSess(); recoveryModal(); if (S) start(); },
  /* the dashboard refreshes its feed every 15 seconds; never redraw over a form being typed in */
  render: function () {
    if (!$("intelRoot") || $("intelView").classList.contains("hidden")) return;
    safeDraw();
  },
  shown: function () { draw(); }
};
})();
