/* Lets the program open with no internet after the first visit.
   Pages are fetched fresh whenever there is a connection, so an update shows up right away.
   Change VERSION whenever index.html changes. */
var VERSION="nigun-lab-v17";
var FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
var SAMPLES="nigun-lab-sounds";
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==VERSION&&x!==SAMPLES}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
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
  if(/\/samples\/[^\/]+\.json$/.test(u.pathname)){
    e.respondWith(caches.open(SAMPLES).then(function(c){return c.match(r.url,{ignoreSearch:true}).then(function(hit){
      if(hit)return hit;
      return fetch(r).then(function(res){if(res&&res.ok)c.put(r.url,res.clone());return res});
    })}));return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){
    var net=fetch(r).then(function(res){if(res&&res.ok){var c2=res.clone();caches.open(VERSION).then(function(c){c.put(r,c2)})}return res}).catch(function(){return hit});
    return hit||net;
  }));
});

/* Sound files live in their own store that survives updates. The page sends the list;
   any file not yet saved is downloaded one at a time in the background. */
var caching=false;
self.addEventListener("message",function(e){
  var d=e.data;if(!d||d.type!=="cache-samples"||!Array.isArray(d.files)||caching)return;caching=true;
  var job=caches.open(SAMPLES).then(function(c){
    return d.files.reduce(function(p,f){return p.then(function(){
      var url=new URL(f,self.registration.scope).href;
      return c.match(url).then(function(hit){if(hit)return;return fetch(url).then(function(res){if(res&&res.ok)return c.put(url,res)}).catch(function(){})});
    })},Promise.resolve());
  }).then(function(){caching=false},function(){caching=false});
  if(e.waitUntil)e.waitUntil(job);
});
