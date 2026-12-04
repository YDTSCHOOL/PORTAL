/* Lets the program open with no internet after the first visit.
   Pages are fetched fresh whenever there is a connection, so an update shows up right away.
   Change VERSION whenever index.html changes. */
var VERSION="nigun-lab-v13";
var FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==VERSION}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function pageFirstFromNetwork(r){
  return new Promise(function(resolve){
    var done=false,cached=caches.match("./index.html");
    var timer=setTimeout(function(){cached.then(function(c){if(c&&!done){done=true;resolve(c)}})},4000);
    fetch(r.url,{cache:"no-store"}).then(function(res){
      if(res&&res.ok){var c2=res.clone();caches.open(VERSION).then(function(c){c.put("./index.html",c2)})}
      if(!done){done=true;clearTimeout(timer);resolve(res)}
    }).catch(function(){cached.then(function(c){if(!done){done=true;clearTimeout(timer);resolve(c||Response.error())}})});
  });
}
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  var u=new URL(r.url);if(u.origin!==self.location.origin)return;
  if(/\/(config|cloud)\.js$/.test(u.pathname)||/\/(login|teacher)\.html$/.test(u.pathname))return;
  if(r.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(pageFirstFromNetwork(r));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){
    var net=fetch(r).then(function(res){if(res&&res.ok){var c2=res.clone();caches.open(VERSION).then(function(c){c.put(r,c2)})}return res}).catch(function(){return hit});
    return hit||net;
  }));
});
