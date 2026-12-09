/* Learning Portal: app mode for every program.
   - Connects each page to the portal app (manifest.webmanifest), so the
     portal can be installed on a Chromebook and open in its own window
     with no address bar, just the program's name.
   - Inside the app window there is no Back button or address bar, so a
     small "Portal" button appears in the corner to get back to sign-in.
   - On the portal's sign-in page it shows an "Install as app" button when
     Chrome allows it. */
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
    ".lp-install{left:auto;right:12px;bottom:12px;opacity:1;background:#F4B400;color:#16202A;padding:9px 16px;font-size:15px}" +
    "@media print{.lp-btn{display:none}}";

  function ready(fn) { if (document.body) fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

    // "Portal" button: only inside the installed app, never on the portal itself.
    if (!onPortal && standalone()) {
      var a = document.createElement("a");
      a.className = "lp-btn"; a.href = base; a.title = "Back to the Learning Portal";
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>Portal';
      document.body.appendChild(a);
    }

    // "Install as app" button: portal sign-in page, normal browser tab only.
    if (onPortal && !standalone()) {
      var promptEvt = null, btn = null;
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault(); promptEvt = e;
        if (btn) return;
        btn = document.createElement("button");
        btn.className = "lp-btn lp-install"; btn.type = "button";
        btn.textContent = "Install as app";
        btn.onclick = function () {
          promptEvt.prompt();
          promptEvt.userChoice.then(function () { btn.remove(); btn = null; });
        };
        document.body.appendChild(btn);
      });
      window.addEventListener("appinstalled", function () { if (btn) btn.remove(); });
    }
  });
})();
