/* App mode for the portal and every program.
   - Every program has its own app file (manifest), name and icon, so each one
     can be installed on a Chromebook by itself and opens in its own window
     with no address bar, just the program's name. The portal is an app too.
   - In a normal Chrome tab, an "Install as app" button appears (bottom right)
     whenever Chrome allows installing that page. Students can close it.
   - When a student opens a program from inside the installed portal app, a
     small "Portal" button appears in the corner to get back to sign-in
     (app windows have no Back button). */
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
    ".lp-install{left:auto;right:12px;bottom:12px;opacity:1;background:#F4B400;color:#16202A;padding:0;gap:0;cursor:default}" +
    ".lp-install button{border:0;background:none;color:inherit;font:600 14px/1 Arial,Helvetica,sans-serif;cursor:pointer}" +
    ".lp-go{padding:9px 6px 9px 16px}.lp-x{padding:9px 12px 9px 8px;font-size:17px!important}" +
    "@media print{.lp-btn{display:none}}";

  function ready(fn) { if (document.body) fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

    // Remember that this window is the portal app, so programs opened from it get a way back.
    if (onPortal && standalone()) { try { sessionStorage.setItem("lp-portal-app", "1"); } catch (e) {} }
    var fromPortal = false; try { fromPortal = sessionStorage.getItem("lp-portal-app") === "1"; } catch (e) {}

    // "Portal" button: only inside the installed portal app, never on the portal itself.
    if (!onPortal && standalone() && fromPortal) {
      var a = document.createElement("a");
      a.className = "lp-btn"; a.href = base; a.title = "Back to the Learning Portal";
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>Portal';
      document.body.appendChild(a);
    }

    // "Install as app" button: any page in a normal browser tab, when Chrome allows it.
    if (!standalone()) {
      var promptEvt = null, box = null, closed = false;
      try { closed = sessionStorage.getItem("lp-install-closed") === "1"; } catch (e) {}
      var nameMeta = document.querySelector('meta[name="application-name"]');
      var appName = onPortal ? "Learning Portal" : (nameMeta ? nameMeta.content : "");
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault(); promptEvt = e;
        if (box || closed) return;
        box = document.createElement("div");
        box.className = "lp-btn lp-install";
        var go = document.createElement("button"); go.type = "button"; go.className = "lp-go";
        go.textContent = appName ? "Install " + appName + " as app" : "Install as app";
        var x = document.createElement("button"); x.type = "button"; x.className = "lp-x";
        x.setAttribute("aria-label", "Close"); x.textContent = "\u00d7";
        go.onclick = function () {
          promptEvt.prompt();
          promptEvt.userChoice.then(function () { box.remove(); box = null; });
        };
        x.onclick = function () { box.remove(); box = null; closed = true;
          try { sessionStorage.setItem("lp-install-closed", "1"); } catch (e) {} };
        box.appendChild(go); box.appendChild(x);
        document.body.appendChild(box);
      });
      window.addEventListener("appinstalled", function () { if (box) box.remove(); });
    }
  });
})();
