/* =====================================================================
   school-sync.js  –  shared by every school program and the dashboard.
   Gives a program: student sign-in (name + PIN), saved progress that
   follows the student to any computer, and activity tracking for the
   principal's dashboard.

   A program only needs three things:
     SchoolSync.loginUI(containerEl, function (info) { ...start app... });
     SchoolSync.saveProgress({ ...anything you want remembered... });
     SchoolSync.log('activity', { label: 'Finished lesson 3', ok: true });
   Optional: SchoolSync.setSummary(function () { return {...}; });
   ===================================================================== */
(function (w) {
  "use strict";
  var C = w.SCHOOL_CONFIG || {};
  var enabled = !!(C.url && C.anonKey && String(C.url).indexOf("YOUR-") < 0 && String(C.anonKey).indexOf("YOUR-") < 0);
  var st = { token: null, session: null, student: null, queue: [], pending: null, summaryFn: null,
             hb: 0, fl: 0, sv: 0, idleT: 0, onExpired: null, idleOff: null, onStatus: null };
  var ADMIN_KEY = "sch_admin_token";

  function headers() {
    var h = { "Content-Type": "application/json", apikey: C.anonKey };
    if (/^eyJ/.test(C.anonKey)) h.Authorization = "Bearer " + C.anonKey; // legacy JWT keys only
    return h;
  }
  function api(fn, body, keep) {
    var url = String(C.url).replace(/\/+$/, "") + "/rest/v1/rpc/" + fn;
    return fetch(url, { method: "POST", headers: headers(), body: JSON.stringify(body || {}), keepalive: !!keep })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
          if (!r.ok) { var err = new Error((j && j.message) || ("HTTP " + r.status)); err.status = r.status; throw err; }
          return j;
        });
      });
  }

  /* ------------------------------------------------------ students */
  function startTimers() {
    stopTimers();
    st.hb = setInterval(heartbeat, 20000);
    st.fl = setInterval(flush, 5000);
  }
  function stopTimers() { clearInterval(st.hb); clearInterval(st.fl); clearTimeout(st.sv); st.hb = st.fl = 0; }

  function login(username, pin) {
    // p_app tells the school server which program this is, so it can check the teacher's ticks.
    // If the server hasn't been updated yet, sign in the old way.
    var app = C.app || (/lockandlaunch/i.test(location.pathname) ? "lockandlaunch" : "workshop");
    return api("sch_student_login", { p_username: username, p_pin: pin, p_program: C.program, p_app: app })
      .catch(function (e) {
        if (e && (e.status === 404 || /could not find|schema cache/i.test(e.message || "")))
          return api("sch_student_login", { p_username: username, p_pin: pin, p_program: C.program });
        throw e;
      })
      .then(function (r) {
        if (!r || !r.ok) return { ok: false, error: (r && r.error) || "bad_login" };
        st.token = r.token; st.session = r.session_id; st.student = r.student; st.queue = []; st.pending = null;
        startTimers();
        return { ok: true, student: r.student, progress: r.progress || {} };
      })
      .catch(function (e) { return { ok: false, error: "network", detail: (e && e.status ? "Error " + e.status + ": " : "") + String((e && e.message) || "").slice(0, 90) }; });
  }

  function expired(e) {
    if (e && /not_signed_in/.test(e.message || "") && st.token) {
      st.token = null; stopTimers();
      if (st.onExpired) st.onExpired();
    }
  }
  function heartbeat() {
    if (!st.token) return;
    var sm = null; try { sm = st.summaryFn ? st.summaryFn() : null; } catch (e) {}
    api("sch_student_heartbeat", { p_token: st.token, p_session: st.session, p_summary: sm }).catch(expired);
    flush(); doSave();
  }
  function log(kind, data) {
    if (!st.token) return;
    st.queue.push({ k: kind, d: data || {}, t: Date.now() });
    if (st.queue.length >= 25) flush();
  }
  function flush() {
    if (!st.token || !st.queue.length) return;
    var evs = st.queue.splice(0, 100);
    api("sch_student_log", { p_token: st.token, p_session: st.session, p_events: evs })
      .catch(function (e) { st.queue = evs.concat(st.queue).slice(0, 500); expired(e); });
  }
  function saveProgress(data) {
    if (!st.token) return;
    st.pending = data;
    clearTimeout(st.sv); st.sv = setTimeout(doSave, 2000);
  }
  function doSave() {
    if (!st.token || !st.pending) return;
    var d = st.pending; st.pending = null;
    api("sch_student_save_progress", { p_token: st.token, p_program: C.program, p_data: d })
      .then(function () { if (st.onStatus) st.onStatus(true); })
      .catch(function (e) { if (!st.pending) st.pending = d; if (st.onStatus) st.onStatus(false); expired(e); });
  }
  /* Saves everything and signs out in ONE call (also used when the page closes). */
  function logout(reason, summary, progress) {
    if (!st.token) return Promise.resolve();
    var tok = st.token, sid = st.session, evs = st.queue.splice(0, 200), prog = progress || st.pending;
    stopTimers(); if (st.idleOff) { st.idleOff(); st.idleOff = null; }
    st.token = null; st.pending = null;
    return api("sch_student_close", { p_token: tok, p_session: sid, p_reason: reason || "signed_out",
        p_summary: summary || null, p_progress: prog || null, p_events: evs }, true)
      .catch(function () {});
  }
  w.addEventListener("pagehide", function () {
    if (st.token) { var sm = null; try { sm = st.summaryFn ? st.summaryFn() : null; } catch (e) {} logout("closed", sm, null); }
  });

  function watchIdle(ms, cb) {
    if (st.idleOff) st.idleOff();
    function reset() { clearTimeout(st.idleT); st.idleT = setTimeout(function () { cb(); }, ms); }
    var evs = ["pointerdown", "keydown", "touchstart", "mousemove"];
    evs.forEach(function (e) { w.addEventListener(e, reset, true); });
    reset();
    st.idleOff = function () { clearTimeout(st.idleT); evs.forEach(function (e) { w.removeEventListener(e, reset, true); }); };
  }

  /* ------------------------------------------------------ login screen */
  var CSS = ".ssl{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;font-family:'Atkinson Hyperlegible',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#eef3f7}" +
    ".ssl *{box-sizing:border-box}.ssl-card{width:100%;max-width:380px;background:linear-gradient(180deg,#1f2b37,#17202a);border:2px solid #2d3b49;border-radius:18px;padding:22px 18px;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.45)}" +
    ".ssl-logo{font-size:3rem;line-height:1}.ssl h1{font-family:'Barlow Condensed','Arial Narrow',Impact,sans-serif;font-size:2.4rem;margin:.1rem 0 0;color:#ffc928}.ssl-sub{color:#9db0c1;margin:.2rem 0 14px}" +
    ".ssl label{display:block;text-align:left;font-weight:700;margin-bottom:12px}.ssl input{width:100%;font:inherit;font-size:1.2rem;background:#0f161d;color:#eef3f7;border:2px solid #3a4a59;border-radius:12px;padding:12px;margin-top:6px}" +
    ".ssl-dots{display:flex;gap:10px;justify-content:center;min-height:30px;margin:6px 0 10px}.ssl-dots i{width:20px;height:20px;border-radius:50%;background:#ffc928;box-shadow:0 0 8px rgba(255,201,40,.6)}.ssl-dots span{color:#9db0c1;font-size:.95rem}" +
    ".ssl-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.ssl-pad button{height:64px;font:inherit;font-size:1.6rem;font-weight:700;color:#eef3f7;background:linear-gradient(#2c3b4a,#1d2833);border:2px solid #3a4a59;border-radius:14px;box-shadow:0 4px 0 rgba(0,0,0,.4);touch-action:manipulation}" +
    ".ssl-pad button:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.4)}.ssl-pad .go{background:linear-gradient(#ffe885,#ffc928 50%,#e0a800);color:#13181d;border-color:#6b4f00}" +
    ".ssl-err{min-height:1.5em;color:#ff7a6e;font-weight:700;margin:10px 0 0}" +
    "@media (max-height:720px){.ssl{align-items:flex-start;padding:8px}.ssl-card{padding:10px 16px}.ssl-logo{font-size:2rem}.ssl h1{font-size:1.9rem}.ssl-sub{margin:0 0 6px}.ssl label{margin-bottom:6px}.ssl input{padding:8px;font-size:1.1rem}.ssl-pad{gap:6px}.ssl-pad button{height:46px;font-size:1.3rem}.ssl-dots{min-height:22px;margin:4px 0 6px}.ssl-err{margin:6px 0 0;min-height:1.2em}}";
  var ERR = {
    bad_login: "That name or PIN didn’t match. Try again.",
    locked: "Too many tries. Please ask your teacher, or wait 10 minutes.",
    not_enrolled: "This program isn’t turned on for you. Please ask your teacher.",
    network: "Can’t reach the school server. Check the internet and try again."
  };
  function loginUI(container, onOk, opts) {
    opts = opts || {};
    if (!document.getElementById("ssl-css")) { var s = document.createElement("style"); s.id = "ssl-css"; s.textContent = CSS; document.head.appendChild(s); }
    var last = ""; try { last = localStorage.getItem("sch_last_user") || ""; } catch (e) {}
    var pin = "", busy = false;
    container.innerHTML = '<div class="ssl"><div class="ssl-card"><div class="ssl-logo">' + (opts.logo || C.logo || "⚙️") + '</div><h1>Sign in</h1><p class="ssl-sub">' +
      String(opts.programName || C.programName || "School program").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + '</p>' +
      '<label>Your name<input id="ssl-u" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" value=""></label>' +
      '<div class="ssl-dots" id="ssl-d"></div><div class="ssl-pad" id="ssl-pad"></div><div class="ssl-err" id="ssl-e" aria-live="polite"></div></div></div>';
    var u = container.querySelector("#ssl-u"), d = container.querySelector("#ssl-d"), pad = container.querySelector("#ssl-pad"), er = container.querySelector("#ssl-e");
    u.value = last;
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "Go"];
    pad.innerHTML = keys.map(function (k) { return '<button type="button" data-k="' + k + '"' + (k === "Go" ? ' class="go"' : '') + '>' + (k === "Go" ? "Go ▶" : k) + '</button>'; }).join("");
    function paintDots() { var h = ""; for (var i = 0; i < pin.length; i++) h += "<i></i>"; d.innerHTML = h || "<span>Type your PIN</span>"; }
    function show(m) { er.textContent = m || ""; }
    function submit() {
      if (busy) return;
      var name = u.value.trim();
      if (!name) { show("Type your name first."); u.focus(); return; }
      if (pin.length < 4) { show("Your PIN has at least 4 numbers."); return; }
      busy = true; show("Signing in…");
      login(name, pin).then(function (r) {
        busy = false;
        if (r.ok) { try { localStorage.setItem("sch_last_user", name.toLowerCase()); } catch (e) {} document.removeEventListener("keydown", onKey, true); show(""); onOk(r); }
        else { pin = ""; paintDots(); show((ERR[r.error] || ERR.bad_login) + (r.detail ? " (" + r.detail + ")" : "")); }
      });
    }
    function press(k) {
      show("");
      if (k === "⌫") pin = pin.slice(0, -1);
      else if (k === "Go") { submit(); return; }
      else if (pin.length < 8) pin += k;
      paintDots();
    }
    pad.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) press(b.getAttribute("data-k")); });
    function onKey(e) {
      if (document.activeElement === u) { if (e.key === "Enter") { e.preventDefault(); submit(); } return; }
      if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("⌫"); else if (e.key === "Enter") press("Go");
    }
    document.addEventListener("keydown", onKey, true);
    paintDots();
  }

  /* ------------------------------------------------------ principal */
  function adminLogin(pw) {
    return api("sch_admin_login", { p_password: pw }).then(function (r) {
      if (r && r.ok) { try { sessionStorage.setItem(ADMIN_KEY, r.token); } catch (e) {} return { ok: true }; }
      return { ok: false, error: (r && r.error) || "bad_login" };
    }).catch(function (e) { return { ok: false, error: "network", detail: (e && e.status ? "Error " + e.status + ": " : "") + String((e && e.message) || "").slice(0, 90) }; });
  }
  function adminToken() { try { return sessionStorage.getItem(ADMIN_KEY); } catch (e) { return null; } }
  function adminLogout() { try { sessionStorage.removeItem(ADMIN_KEY); } catch (e) {} }
  function admin(fn, args) {
    var a = {}; for (var k in (args || {})) a[k] = args[k];
    a.p_token = adminToken();
    return api(fn, a);
  }

  w.SchoolSync = {
    enabled: enabled, config: C, api: api,
    login: login, logout: logout, loginUI: loginUI, saveProgress: saveProgress, log: log,
    setSummary: function (fn) { st.summaryFn = fn; }, watchIdle: watchIdle,
    onExpired: function (cb) { st.onExpired = cb; },
    onStatus: function (cb) { st.onStatus = cb; },
    saveNow: function () { clearTimeout(st.sv); doSave(); },
    student: function () { return st.student; }, signedIn: function () { return !!st.token; },
    adminLogin: adminLogin, admin: admin, adminSignedIn: function () { return !!adminToken(); }, adminLogout: adminLogout
  };
})(window);
