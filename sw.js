/* Learning Portal app helper.
   Lets Chrome install the portal as an app (its own window, no address bar).
   It does NOT store pages: every page always loads fresh from the internet,
   so updates to any program show up right away. With no internet, students
   see a short "no connection" message instead of a browser error. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>No connection</title><body style="margin:0;height:100vh;display:grid;place-items:center;' +
      'background:#E6EBF0;color:#16202A;font:500 18px Arial,sans-serif;text-align:center">' +
      '<div><h1 style="margin:0 0 8px">No internet connection</h1>' +
      '<p>Check the Wi-Fi, then try again.</p>' +
      '<button onclick="location.reload()" style="font:inherit;padding:10px 22px;border:0;border-radius:8px;' +
      'background:#F4B400;cursor:pointer">Try again</button></div></body>',
      { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }));
});
