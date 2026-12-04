/* Learning Hub: student sign-in and saved progress. Loaded by every page of the hub.
   Students sign in with a name and PIN. Their progress is saved to their account a few seconds after every change,
   and put back when they sign in, so it follows them even if the computer clears itself after each session. */
(function(){
"use strict";
var C=window.CLOUD||{};
/* works whether the hub sits at the top of a site or inside a folder (e.g. /PORTAL/hub/) */
var ROOT=(function(){try{var u=new URL(document.currentScript.src);return u.pathname.replace(/cloud\.js$/,"")}catch(e){return "/"}})();
var path="/"+location.pathname.slice(ROOT.length);
var KEYS={studio:"shlomo-studio-v2",vault:"vault-of-words-v1",lab:"nigun-lab-v1"},BYKEY={},SESSION="hub-session",OWNER="hub-owner",DIRTY="hub-dirty";
Object.keys(KEYS).forEach(function(p){BYKEY[KEYS[p]]=p});
var ls=null;try{ls=window.localStorage;ls.getItem("x")}catch(e){ls=null}
var API={on:!!(C.url&&C.key&&ls),keys:KEYS};window.HubCloud=API;
if(!API.on)return;
var base=String(C.url).replace(/\/+$/,"");
var origSet=Storage.prototype.setItem,suppress=false,closing=false;

/* ---- talking to the saving service ---- */
function hdr(){var h={"Content-Type":"application/json",apikey:C.key};if(/^eyJ/.test(C.key))h.Authorization="Bearer "+C.key;return h}
function rpc(fn,args,opt){
  var body=JSON.stringify(args||{}),o={method:"POST",headers:hdr(),body:body};
  if(opt&&opt.keepalive&&body.length<60000)o.keepalive=true;
  return fetch(base+"/rest/v1/rpc/"+fn,o).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}if(j===null||typeof j!=="object"||(!r.ok&&j.ok===undefined))return {ok:false,error:"network",detail:t.slice(0,200)};return j})}).catch(function(){return {ok:false,error:"offline"}});
}
API.rpc=rpc;
function readJSON(k){try{return JSON.parse(ls.getItem(k)||"null")}catch(e){return null}}
function put(k,v){origSet.call(ls,k,v)}
function session(){var s=readJSON(SESSION);return (s&&s.token&&s.exp>Date.now())?s:null}
API.session=session;
function dirtyList(){var d=readJSON(DIRTY);return Array.isArray(d)?d.filter(function(x){return KEYS[x]}):[]}
function setDirty(l){try{put(DIRTY,JSON.stringify(l))}catch(e){}}
function wipeData(){Object.keys(KEYS).forEach(function(p){try{ls.removeItem(KEYS[p])}catch(e){}});try{ls.removeItem(DIRTY)}catch(e){}}
function norm(s){return String(s||"").trim().toLowerCase()}
function localName(){var n=null;Object.keys(KEYS).forEach(function(p){if(n)return;var d=readJSON(KEYS[p]);if(d&&d.meta&&d.meta.name)n=d.meta.name;else if(d&&typeof d.name==="string")n=d.name});return n}

/* ---- saving ---- */
var timers={},chip=null,chipText=null,state="idle";
function ui(s){state=s;if(!chipText)return;var m={pending:"Saving soon",saving:"Saving\u2026",saved:"All work saved",retry:"Offline. Will save when connected",expired:"Please sign in again to keep saving"};chipText.textContent=m[s]||"";if(chip)chip.setAttribute("data-s",s)}
function mark(p){var d=dirtyList();if(d.indexOf(p)<0){d.push(p);setDirty(d)}ui("pending");clearTimeout(timers.f);timers.f=setTimeout(function(){flush()},3000)}
function flush(opt){
  var s=session();if(!s)return Promise.resolve(false);
  var list=dirtyList();if(!list.length){ui("saved");return Promise.resolve(true)}
  setDirty([]);ui("saving");
  return Promise.all(list.map(function(p){
    var data=readJSON(KEYS[p]);if(!data||typeof data!=="object"||Array.isArray(data))return Promise.resolve({p:p,skip:true});
    return rpc("hub_save",{p_token:s.token,p_program:p,p_data:data},opt).then(function(r){return {p:p,r:r}});
  })).then(function(res){
    var left=[],expired=false;res.forEach(function(x){if(x.skip||(x.r&&x.r.ok))return;left.push(x.p);if(x.r&&x.r.error==="expired")expired=true});
    if(left.length){var cur=dirtyList();left.forEach(function(p){if(cur.indexOf(p)<0)cur.push(p)});setDirty(cur)}
    if(!left.length){ui(dirtyList().length?"pending":"saved");return !dirtyList().length}
    if(expired){ui("expired");return false}
    ui("retry");clearTimeout(timers.r);timers.r=setTimeout(function(){flush()},15000);return false;
  });
}
API.flush=flush;
Storage.prototype.setItem=function(k,v){if(closing&&this===ls&&BYKEY[k])return;origSet.apply(this,arguments);if(!suppress&&this===ls&&BYKEY[k])mark(BYKEY[k])};

/* ---- signing in ---- */
function pushLocal(tok,p){var d=readJSON(KEYS[p]);if(!d||typeof d!=="object"||Array.isArray(d))return Promise.resolve(false);return rpc("hub_save",{p_token:tok,p_program:p,p_data:d}).then(function(r){return !!(r&&r.ok)})}
API.login=function(username,pin){
  return rpc("hub_student_login",{p_username:username,p_pin:pin}).then(function(r){
    if(!r||!r.ok)return r||{ok:false,error:"offline"};
    var sid=r.sid,tok=r.token,prev=ls.getItem(OWNER),dirty=dirtyList(),pushes=[];
    if(prev&&prev!==sid){wipeData()}else if(prev===sid){dirty.forEach(function(p){pushes.push(pushLocal(tok,p))})}
    return Promise.all(pushes).then(function(){return rpc("hub_load",{p_token:tok})}).then(function(L){
      if(!L||!L.ok)return {ok:false,error:"load"};
      var prog=L.progress||{},mine=(prev===sid),legacy=!prev,adopt=[],nm=localName(),sameName=!!nm&&norm(nm).split(/\s+/)[0]===norm(r.name).split(/\s+/)[0];
      Object.keys(KEYS).forEach(function(p){
        var cloud=prog[p]&&prog[p].data,local=ls.getItem(KEYS[p]);
        if(mine&&dirty.indexOf(p)>=0&&local)return;
        if(cloud){suppress=true;try{put(KEYS[p],JSON.stringify(cloud))}finally{suppress=false}}
        else if(local&&legacy&&sameName){adopt.push(p)}
        else if(local){try{ls.removeItem(KEYS[p])}catch(e){}}
      });
      put(OWNER,sid);put(SESSION,JSON.stringify({token:tok,sid:sid,name:r.name,exp:Date.parse(r.expires)||(Date.now()+11*3600000)}));setDirty([]);
      return Promise.all(adopt.map(function(p){return pushLocal(tok,p)})).then(function(){return {ok:true,name:r.name,adopted:adopt}});
    });
  });
};
API.logout=function(){
  return flush().then(function(ok){
    var left=dirtyList().length>0;
    if(left&&!confirm("Some of your latest work has not been saved yet. Sign out anyway?"))return;
    var s=session(),done=function(){try{ls.removeItem(SESSION)}catch(e){}if(!left){closing=true;wipeData();try{ls.removeItem(OWNER)}catch(e){}}location.replace(ROOT+"login.html")};
    if(s)rpc("hub_student_logout",{p_token:s.token}).then(done,done);else done();
  });
};

/* ---- who needs to be signed in ---- */
var isProgram=/^\/(math|english|music)(\/|$)/.test(path),isHub=(path==="/"||/^\/index\.html$/.test(path));
var s0=session();
if((isProgram||isHub)&&!s0){
  try{document.documentElement.style.visibility="hidden"}catch(e){}
  try{window.stop()}catch(e){}
  location.replace(ROOT+"login.html?next="+encodeURIComponent(location.pathname+location.search));
  return;
}
if(!s0)return;
var lastOwner=ls.getItem(OWNER);
if(lastOwner&&lastOwner!==s0.sid&&isProgram){wipeData();try{ls.removeItem(SESSION)}catch(e){}try{window.stop()}catch(e){}location.replace(ROOT+"login.html?next="+encodeURIComponent(location.pathname));return}

/* ---- the small "saved" tag at the bottom of the screen ---- */
function mount(){
  if(!(isProgram||isHub)||document.getElementById("hubchip"))return;
  var st=document.createElement("style");st.textContent="#hubchip{position:fixed;left:8px;bottom:8px;z-index:99990;display:flex;gap:8px;align-items:center;font:600 11px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;color:#C9D3EA;background:rgba(9,13,26,.88);border:1px solid rgba(255,255,255,.14);padding:5px 6px 5px 10px;border-radius:999px;max-width:calc(100vw - 16px)}#hubchip button{font:inherit;color:#E8EDF5;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px 9px;cursor:pointer}#hubchip[data-s=retry],#hubchip[data-s=expired]{border-color:#D6B066;color:#F0D9A8}#hubchip .nm{opacity:.85}";document.head.appendChild(st);
  chip=document.createElement("div");chip.id="hubchip";chip.setAttribute("role","status");
  var nm=document.createElement("span");nm.className="nm";nm.textContent=s0.name;chipText=document.createElement("span");
  var out=document.createElement("button");out.type="button";out.textContent="Sign out";out.onclick=function(){API.logout()};
  chip.appendChild(nm);chip.appendChild(chipText);chip.appendChild(out);document.body.appendChild(chip);ui(dirtyList().length?"pending":"saved");
  if(dirtyList().length){clearTimeout(timers.f);timers.f=setTimeout(function(){flush()},1500)}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")flush({keepalive:true})});
window.addEventListener("pagehide",function(){flush({keepalive:true})});
window.addEventListener("online",function(){flush()});
})();
