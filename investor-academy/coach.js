/* Writing coach for Investor Academy and Pro. Uses ../writing-check.js.
   It looks at an answer after it is long enough and before it is handed in, and asks for one better try (two if off topic).
   Answers that are too short or not real words are still refused by each page's own check. */
(function () {
  // [button, writing boxes, shortest answer, the question (a selector near the box, or null to use the box's label), check that it is on topic]
  var RULES = [
    ["#nx", "#rv", 5], ["#nx", "#jr", 30], ["#nx", "[data-rf]", 0], ["#chk", "#scw", 15], ["#rsv", "[data-ra]", 10], ["#go", "#why", 10], ["#pgo", "#pr", 15],
    ["[data-ps]", "[data-pf]", 15], ["#ns", "#nt", 5], ["#anbs", "#anb", 25], ["#anfin", "#anj", 30], ["#msub", "[data-mw]", 15], ["#tsub", "[data-tq],#tv", 15],
    ["#dsub", "#dthink", 15], ["#ceosub", "#ceor", 20], ["[data-sp]", "#sdw", 8], ["#psave", "#pwhy", 25], ["#xfin", "#xt", 10]];
  var held = {};
  function where() { try { return page + "|" + pageArg; } catch (e) { return ""; } }
  // what the question and the page say, without the buttons
  function text(card) { if (!card) return ""; var c = card.cloneNode(true); c.querySelectorAll("button,textarea,.muted,.wcoach").forEach(function (x) { x.remove(); }); return c.textContent; }
  var BIZ = "money stock stocks share shares invest investor investing company companies business profit price prices risk market grow growth growing revenue customer customers sales sold sell seller selling debt value earn earned earnings cash saved saving savings trade buyer buyers bought buying owner product products brand compete competitor competition cost costs cheap cheaper expensive paid paying spend spending store stores factory demand supply loan borrow bank interest dollar dollars percent lose losing loss dropped drop rise rose fell sector industry management leader technology advertise advertising popular wanted order orders contract worker workers wage employees fees worth afford tickets repairs risky safe safer diversify diversified fund index dividend dividends bond bonds inflation economy recession margin margins growth moat patent patents research number numbers average compare compared ratio report quarter yearly annual market forecast future plan plans strategy";
  var G = null; function terms() { return G || (G = BIZ + " " + (window.IA_GLOSSARY || []).map(function (g) { return g[0]; }).join(" ")); }
  function story() { var o = ""; try { (window.IA_EXPLORE || []).forEach(function (T) { T.items.forEach(function (it) { if (it.id === pageArg) o = JSON.stringify(it); }); }); var c = typeof COMAP !== "undefined" ? COMAP[String(pageArg).replace("lab:", "")] : null; if (c) o += JSON.stringify(c); } catch (e) {} return o; }
  // off topic: hardly any of his words connect to the page, the story or business. Tested on real answers so good ones are not stopped.
  function offTopic(t, card) { var C = YDTW.overlap(t.value, text(card) + " " + terms() + " " + story()); return C.size >= 4 && C.hits <= (C.size >= 8 ? 1 : 0); }
  function clear(t) { var n = t.nextElementSibling; if (n && n.className === "fb no wcoach") n.remove(); }
  document.addEventListener("input", function (e) { if (e.target.tagName === "TEXTAREA") clear(e.target); }, true);
  document.addEventListener("click", function (e) {
    if (!window.YDTW || !YDTW.step || !e.target.closest) return;
    var b = e.target.closest("button,[data-sp]"); if (!b || b.disabled) return;
    var small = [], stop = null;
    RULES.forEach(function (r) {
      if (!b.matches(r[0])) return;
      var boxes = b.matches("[data-ps]") ? document.querySelectorAll('[data-pf="' + b.dataset.ps + '"]') : document.querySelectorAll(r[1]), ready = [];
      boxes.forEach(function (t) { if (!t.disabled && t.offsetParent) ready.push(t); });
      ready.forEach(function (t) {
        if (words(t.value) < Math.max(3, r[2])) return;
        var card = t.closest(".card"), id = where() + "|" + (t.id || JSON.stringify(t.dataset)), m = held[id] = held[id] || {}, res;
        if (!/^(rv|nt)$/.test(t.id) && (m.held || 0) < 2 && offTopic(t, card)) { m.held = (m.held || 0) + 1; res = { hold: true, html: "This doesn't seem to answer the question. Read the question again and write about what it asks." }; }
        else res = YDTW.step(t.value, { prompt: "", reading: text(card), topic: false, proof: false }, m);
        clear(t);
        if (res.hold) { var d = document.createElement("div"); d.className = "fb no wcoach"; d.setAttribute("role", "alert"); d.innerHTML = "<b>Take one more look, then try again.</b> " + res.html; t.after(d); stop = stop || t; }
        else res.tips.forEach(function (x) { if (!x.hold && small.indexOf(x.msg) < 0) small.push(x.msg); });
      });
    });
    if (stop) { e.preventDefault(); e.stopImmediatePropagation(); stop.focus(); return; }
    if (small.length) setTimeout(function () { toast("Next time: " + small.slice(0, 2).join(" ")); }, 2700);
  }, true);
})();
