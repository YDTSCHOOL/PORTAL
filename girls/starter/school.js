/* Sign-in and saving for a new program. Leave this file as it is.
   SCHOOL.start({ key, title, onReady(student) })  shows the sign-in box, then calls onReady({name, data}).
   SCHOOL.save(data, progress, event, detail)      saves. progress is the line shown on the dashboard, like "Level 3 of 20".
   SCHOOL.signOut()                                signs out and shows the sign-in box again. */
window.SCHOOL = (function () {
  var API = "https://belathxxgwayxdmiqvpd.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_Kxuxi919RbsmEk-p8iNt-w_zm6BsRI9";
  var opt = null, token = null, busy = false, next = null;
  async function rpc(fn, a) {
    var b = JSON.stringify(a);
    var r = await fetch(API + fn, { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY }, body: b, keepalive: b.length < 60000 });
    var d = null; try { d = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error((d && d.message) || "Server error " + r.status);
    return d;
  }
  function state(t) { var e = document.getElementById("saveState"); if (e) e.textContent = t; }
  function box(msg) {
    var old = document.getElementById("schoolGate"); if (old) old.remove();
    var g = document.createElement("div"); g.id = "schoolGate";
    g.innerHTML = '<form><h1></h1><label>Your name<input id="sgN" autocomplete="off" required></label><label>Your 4-number code<input id="sgP" type="password" inputmode="numeric" maxlength="4" autocomplete="off" required></label><p role="alert"></p><button>Sign in</button></form>';
    g.querySelector("h1").textContent = opt.title; var p = g.querySelector("p"); p.textContent = msg || "";
    document.body.appendChild(g); g.querySelector("#sgN").focus();
    g.querySelector("form").onsubmit = async function (e) {
      e.preventDefault(); p.textContent = "Checking…";
      try {
        var r = await rpc("gs_app_login", { p_program: opt.key, p_name: g.querySelector("#sgN").value, p_pin: g.querySelector("#sgP").value });
        if (!r.ok) { p.textContent = r.error; return; }
        token = r.token; next = null; g.remove(); state("Saved"); opt.onReady({ name: r.name, data: r.data || {} });
      } catch (x) { p.textContent = "Can’t reach the school’s database. Check the internet and try again."; }
    };
  }
  async function flush() {
    if (busy || !next || !token) return;
    busy = true; var job = next; next = null; state("Saving…");
    try {
      var r = await rpc("gs_app_save", Object.assign({ p_token: token }, job));
      busy = false;
      if (r.signedOut) { token = null; next = null; box("Please sign in again."); return; }
      state(r.ok ? "Saved" : "Not saved"); flush();
    } catch (e) { busy = false; if (!next) next = job; state("Not saved yet. Trying again."); setTimeout(flush, 4000); }
  }
  return {
    start: function (o) { opt = o; box(); },
    save: function (data, progress, event, detail) {
      if (!token) return;
      var ev = event || null, de = detail || null;
      if (next && next.p_event && !ev) { ev = next.p_event; de = next.p_detail; }   // keep a "finished a level" note that is still waiting
      next = JSON.parse(JSON.stringify({ p_data: data, p_progress: progress || null, p_event: ev, p_detail: de })); flush();
    },
    signOut: async function () {
      for (var i = 0; i < 30 && (busy || next); i++) await new Promise(function (r) { setTimeout(r, 150); });
      if (busy || next) { state("Not saved yet. Check the internet, then sign out."); return; }
      var t = token; token = null; box("You are signed out. Your work is saved.");
      try { await rpc("gs_app_signout", { p_token: t }); } catch (e) {}
    }
  };
})();
