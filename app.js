/* Full-screen mode, built into every program.
   - As soon as a student clicks or types in a program, the program fills the
     whole screen: no address bar, no tabs, just the program. If he presses Esc
     to leave full screen, his next click brings it back.
   - Teacher pages (dashboard, teacher and admin pages) are left alone.
   - The portal goes full screen on the first click too (once per visit, so
     the principal can leave it with Esc while using the teacher section).
   - A small "Portal" button in the corner leads back to sign-in, since full
     screen has no Back button.
   - Progress is not touched: every program keeps the same address and the
     same saved data as before.
   The program also stays installable as its own app (manifest), for anyone
   who prefers that. */
(function () {
  var me = document.currentScript;
  var base = new URL(".", me.src).href;              // .../portal/
  var here = location.href.split(/[?#]/)[0];
  var onPortal = here === base || here === base + "index.html";

  function add(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    document.head.appendChild(el);
  }
  if (!document.querySelector('link[rel="manifest"]')) add("link", { rel: "manifest", href: base + "manifest.webmanifest" });
  if (!document.querySelector('meta[name="theme-color"]')) add("meta", { name: "theme-color", content: "#16202A" });
  if (!document.querySelector('link[rel~="icon"]')) add("link", { rel: "icon", type: "image/png", href: base + "favicon.png" });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(base + "sw.js", { scope: base }).catch(function () {});
    });
  }

  var standalone = function () {
    return window.matchMedia("(display-mode: standalone)").matches ||
           window.matchMedia("(display-mode: fullscreen)").matches ||
           window.matchMedia("(display-mode: minimal-ui)").matches;
  };

  var css = ".lp-btn{position:fixed;z-index:2147483000;left:8px;bottom:8px;display:flex;align-items:center;gap:6px;" +
    "padding:6px 12px 6px 9px;border:0;border-radius:999px;background:#16202A;color:#fff;" +
    "font:600 13px/1 Arial,Helvetica,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25);" +
    "opacity:.55;transition:opacity .15s;cursor:pointer}" +
    ".lp-btn:hover,.lp-btn:focus-visible{opacity:1;outline:3px solid #F4B400;outline-offset:2px}" +
    ".lp-btn svg{width:15px;height:15px;flex:none}" +
    "@media print{.lp-btn{display:none}}";

  function ready(fn) { if (document.body) fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

    // Tab and window titles read "YDT Learning · <program>".
    var BRAND = "YDT Learning";
    function brand() {
      var t = document.title || "";
      if (t.indexOf(BRAND) === 0) return;
      var nt = t ? BRAND + " \u00b7 " + t : BRAND;
      if (document.title !== nt) document.title = nt;
    }
    brand();
    var tEl = document.querySelector("title");
    if (tEl && window.MutationObserver) new MutationObserver(brand).observe(tEl, { childList: true, characterData: true, subtree: true });

    var path = location.pathname;
    var teacherPage = /\/(teacher|admin)\.html$/.test(path) || /\/dashboard\//.test(path);
    function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
    function goFull() {
      if (isFull() || standalone()) return;
      var el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!f) return;
      try { var pr = f.call(el, { navigationUI: "hide" }); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    }

    // Students reach programs through the portal; remember that for the Portal button.
    if (onPortal) { try { sessionStorage.setItem("lp-portal-app", "1"); } catch (e) {} }
    var fromPortal = false; try { fromPortal = sessionStorage.getItem("lp-portal-app") === "1"; } catch (e) {}

    // Students: no right-click menu (except in typing boxes), no view-source or inspect shortcuts.
    if (!teacherPage) {
      document.addEventListener("contextmenu", function (e) {
        var t = e.target;
        if (t && t.closest && t.closest("input, textarea, [contenteditable=''], [contenteditable='true']")) return;
        e.preventDefault();
      }, true);
      document.addEventListener("keydown", function (e) {
        var k = (e.key || "").toLowerCase(), c = e.ctrlKey || e.metaKey;
        if (k === "f12" || (c && k === "u") || (c && e.shiftKey && (k === "i" || k === "j" || k === "c"))) {
          e.preventDefault(); e.stopPropagation();
        }
      }, true);
    }

    if (!teacherPage) {
      var once = onPortal, used = false;
      var trigger = function (e) {
        if (e.type === "keydown" && (e.key === "Escape" || e.key === "F11")) return;
        if (once && used) return;
        used = true; goFull();
      };
      document.addEventListener("pointerdown", trigger, true);
      document.addEventListener("keydown", trigger, true);
    }

    // "Portal" button: in full screen (or the installed app) on a program opened from the portal.
    var home = null;
    function updateHome() {
      var show = !onPortal && !teacherPage && fromPortal && (isFull() || standalone());
      if (show && !home) {
        home = document.createElement("a");
        home.className = "lp-btn"; home.href = base; home.title = "Back to the Learning Portal";
        home.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>Portal';
        document.body.appendChild(home);
      } else if (!show && home) { home.remove(); home = null; }
    }
    document.addEventListener("fullscreenchange", updateHome);
    document.addEventListener("webkitfullscreenchange", updateHome);
    updateHome();
  });
})();
