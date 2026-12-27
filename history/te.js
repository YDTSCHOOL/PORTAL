/* American History: Teacher's Edition.
   Opens with index.html?te (teacher or principal password). Three ways to use it:
   1. Lesson guide: every page the boys see, in order, with the main point and every answer.
   2. Do the lesson: the real program with the answers marked and the notes beside it. Nothing is saved.
   3. Follow my class: shows which page most of the class is on and jumps there.
   Use is written to the principal's activity log. Built on window.HIST_API from index.html. */
(function(){
"use strict";
const API=window.HIST_API,NOTES=window.TE_NOTES||{},CFG=window.HIST_CFG||{};
if(!API)return;
const $=i=>document.getElementById(i);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const strip=s=>String(s==null?"":s).replace(/<br\s*\/?>/gi,"\n").replace(/<[^>]+>/g,"");
const qs=new URLSearchParams(location.search);
if(qs.get("r")==="56"&&window.HIST_56)API.lvl(true);
const TE={pass:"",role:"",view:qs.get("v")==="practice"?"practice":"guide",g:qs.get("g")==="8"?"8":"7",
  n:(n=>API.LESSONS.some(m=>m.n===n)?n:null)(+qs.get("l")),jump:qs.has("p")?+qs.get("p"):null,
  ans:true,follow:false,cls:null,logged:{},since:Date.now(),timer:0,lastFollow:""};
const K="\u00b7";

/* ---------- server ---------- */
async function rpc(fn,args){
  const hd={"Content-Type":"application/json","apikey":CFG.key};if(String(CFG.key).startsWith("eyJ"))hd.Authorization="Bearer "+CFG.key;
  const r=await fetch(CFG.url+"/rest/v1/rpc/hist_"+fn,{method:"POST",headers:hd,body:JSON.stringify(args||{})});
  const t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw new Error((d&&(d.message||d.hint))||("The server answered "+r.status));return d;
}
function log(key,detail){if(TE.logged[key])return;TE.logged[key]=1;rpc("t_te",{p_pass:TE.pass,p_grade:TE.g,p_detail:detail}).catch(()=>{})}
function logTime(){const m=Math.round((Date.now()-TE.since)/60000);if(TE.n&&m>=1)rpc("t_te",{p_pass:TE.pass,p_grade:TE.g,p_detail:`Spent ${m} min on ${API.lname(TE.n)} (${TE.view==="practice"?"doing the lesson":"guide"}, ${TE.g}th grade)`}).catch(()=>{});TE.since=Date.now()}

/* ---------- styles ---------- */
const css=`
body.te .demo #vd,body.te .demo #v7,body.te .demo #v8,body.te .demo label,body.te .demo .sep:first-of-type{display:none}
body.te.guide .demo{display:none}
.tebar{position:sticky;top:0;z-index:40;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 14px;background:#1b1408;color:#f6ecd2;font:14px "Lexend",system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25)}
.tebar .tt{font:800 19px "Fraunces",serif;color:#f3dc9a;margin-right:6px;white-space:nowrap}
.tebar button,.tebar select{font:inherit;background:#2c2312;color:#f6ecd2;border:1px solid #4a3c1e;border-radius:999px;padding:7px 13px;min-height:38px;cursor:pointer}
.tebar select{border-radius:10px;max-width:330px}
.tebar button.on{background:#f3dc9a;color:#1b1408;border-color:#f3dc9a;font-weight:700}
.tebar .sp{flex:1}
.tebar .live{background:#0f5132;border-color:#1f8a4c}.tebar .live.off{background:#2c2312;border-color:#4a3c1e}
.tebar .chip{background:#f3dc9a;color:#1b1408;border-radius:10px;padding:5px 10px;font-weight:700;font-size:13px;cursor:pointer;border:0}
.tebar .chip.dim{background:#3a2f17;color:#d8c9a0;font-weight:500;cursor:default}
.teg{color-scheme:light;background:#f6f3ec;color:#16130d;font:16px/1.6 "Lexend",system-ui,sans-serif;min-height:100vh;padding:20px 16px 80px}
.teg .wrap{max-width:1040px;margin:0 auto}
.teg h1{font:800 38px/1.1 "Fraunces",serif;margin:4px 0 6px}
.teg h2{font:800 24px/1.2 "Fraunces",serif;margin:0 0 10px}
.teg h3{font:700 17px/1.3 "Lexend",sans-serif;margin:16px 0 6px}
.teg .kick{color:#8a6219;font-weight:700;font-size:14px;margin:0;letter-spacing:.02em}
.teg .sub{color:#5b5444;margin:0 0 16px}
.teg .card{background:#fff;border:1px solid #e2dccd;border-radius:14px;padding:18px 20px;margin:0 0 16px;break-inside:avoid-page}
.teg .cheat{border:2px solid #b8892b;background:#fffdf6}
.teg mark,.teg .hl{background:#fff1a8;color:inherit;padding:0 3px;border-radius:3px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.teg .opt-talk{margin-top:14px;border-top:2px dashed #d8cfb8;padding-top:4px}
.teg .say{background:#16202a;color:#fff;border-radius:12px;padding:14px 18px;font:19px/1.55 "Newsreader",Georgia,serif}
.teg .say b{display:block;font:700 13px "Lexend",sans-serif;color:#f3dc9a;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
.teg table{width:100%;border-collapse:collapse;font-size:15px}
.teg th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#6b6352;border-bottom:2px solid #e2dccd;padding:6px 8px}
.teg td{border-bottom:1px solid #eee7d6;padding:8px;vertical-align:top}
.teg .know li{margin:4px 0}
.teg .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
@media(max-width:760px){.teg .two{grid-template-columns:minmax(0,1fr)}}
.teg .page{border-left:6px solid #b8892b;scroll-margin-top:120px}
.teg .page.here{outline:4px solid #1f8a4c;outline-offset:2px}
.teg .phead{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;margin-bottom:6px}
.teg .pnum{background:#16202a;color:#fff;border-radius:8px;padding:2px 9px;font-weight:700;font-size:14px}
.teg .plabel{font-weight:700;color:#8a6219}
.teg .now{background:#1f8a4c;color:#fff;border-radius:8px;padding:2px 9px;font-weight:700;font-size:13px}
.teg .main{background:#fff1a8;border-radius:10px;padding:10px 14px;margin:6px 0 12px;font-size:17px}
.teg .main b{font-size:12px;letter-spacing:.06em;text-transform:uppercase;display:block;color:#7a5a10}
.teg .blk{border-top:1px solid #eee7d6;padding:10px 0 2px}
.teg .bt{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b6352;font-weight:700;margin:0 0 4px}
.teg .tag{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:1px 7px;margin-left:6px;vertical-align:middle;background:#e9eef8;color:#1f3b73}
.teg .tag.ch{background:#e6f3f1;color:#0f6d62}
.teg .q{margin:6px 0 10px}
.teg .q p{margin:0 0 2px;font-weight:600}
.teg .a{color:#0f6b38;font-weight:700}
.teg .a::before{content:"\\2713  "}
.teg .wrong{color:#857c69;font-size:14px}
.teg .story{font:17px/1.7 "Newsreader",Georgia,serif;max-width:74ch}
.teg .story h4{font:700 15px "Lexend",sans-serif;color:#8a6219;margin:14px 0 2px}
.teg .story p{margin:0 0 10px}
.teg .src{border-left:4px solid #d8cfb8;padding:4px 0 4px 14px;font:17px/1.6 "Newsreader",Georgia,serif;white-space:pre-wrap}
.teg .tstats{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.teg .tstats div{background:#f2ede0;color:#16130d;border-radius:10px;padding:6px 10px;font-size:14px}.teg .tstats b{display:block;font-size:17px}
.teg .cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.teg .cols ul{margin:4px 0;padding-left:18px}
.teg .pairs td:first-child{width:45%}
.teg .note{color:#6b6352;font-size:14px}
.teg .toc{display:flex;flex-wrap:wrap;gap:6px}.teg .toc a{background:#f2ede0;border-radius:8px;padding:4px 9px;color:#16130d;text-decoration:none;font-size:14px}
.teg .toc a.dz{background:#16202a;color:#fff}
.teg .lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.teg .lgrid button{text-align:left;background:#fff;border:1px solid #e2dccd;border-radius:12px;padding:12px;font:inherit;cursor:pointer;color:inherit}
.teg .lgrid button b{display:block;font-family:"Fraunces",serif;font-size:18px}
.teg .lgrid button.today{border:2px solid #1f8a4c}
.tenotes{position:fixed;right:0;top:var(--tebar,56px);bottom:0;width:min(420px,92vw);z-index:45;background:#f6f3ec;color:#16130d;border-left:3px solid #b8892b;box-shadow:-6px 0 24px rgba(0,0,0,.2);overflow:auto;transform:translateX(100%);transition:transform .2s}
.tenotes.show{transform:none}
.tenotes .teg{min-height:0;padding:12px 14px 60px}.tenotes .teg .card{padding:12px 14px}
.tenotes .x{position:sticky;top:0;display:flex;gap:8px;align-items:center;background:#1b1408;color:#f3dc9a;padding:8px 12px;font:700 15px "Lexend",sans-serif;z-index:1}
.tenotes .x button{margin-left:auto;background:#2c2312;color:#f6ecd2;border:1px solid #4a3c1e;border-radius:999px;padding:5px 12px;font:inherit;font-weight:500;cursor:pointer}
body.te.notes-open .app{margin-right:min(420px,92vw)}
body.te-ans .opt[data-o="0"],body.te-ans .opt.hl[data-o="0"]{box-shadow:0 0 0 4px #e0a800!important;position:relative}
body.te-ans .opt[data-o="0"]::after{content:"answer";position:absolute;top:-9px;right:8px;background:#e0a800;color:#1b1408;font:700 10px "Lexend",sans-serif;padding:1px 6px;border-radius:6px;text-transform:uppercase}
body.te-ans .sbtn[data-ok="1"]{box-shadow:0 0 0 3px #e0a800 inset}
.telogin{max-width:440px;margin:60px auto;background:#fff;color:#16130d;border:1px solid #e2dccd;border-radius:14px;padding:24px;font:16px "Lexend",sans-serif}
.telogin h1{font:800 32px "Fraunces",serif;margin:0 0 6px}.telogin input{display:block;width:100%;margin:8px 0 14px;padding:12px;border:2px solid #e2dccd;border-radius:10px;font-size:17px}
.telogin button{width:100%;background:#1b1408;color:#f3dc9a;border:0;border-radius:10px;padding:13px;font-weight:700;min-height:48px;font-size:16px;cursor:pointer}
.telogin .err{color:#c8372d;font-weight:700;min-height:1.4em}
@media print{.tebar,.demo,.tenotes,.lp-btn,.noprint{display:none!important}.teg{background:#fff;padding:0}.teg .card{border-color:#ccc;box-shadow:none}body.print-sheet .teg .pagebypage{display:none}.teg .page{break-inside:auto}@page{margin:.45in}body.print-sheet .teg .wrap>.kick,body.print-sheet .teg .wrap>h1,body.print-sheet .teg .wrap>.sub,body.print-sheet .teg .wrap>.note{display:none!important}body.print-sheet .teg .cheat{break-inside:auto!important;border:0!important;padding:0!important;margin:0!important}body.print-sheet .teg .cheat h2{font-size:18pt!important;margin:0 0 4px!important}body.print-sheet .teg .cheat h3{font-size:11.5pt!important;margin:9px 0 3px!important}body.print-sheet .teg .cheat p,body.print-sheet .teg .cheat td,body.print-sheet .teg .cheat th,body.print-sheet .teg .cheat li{font-size:10.5pt!important;line-height:1.3!important}body.print-sheet .teg .cheat td,body.print-sheet .teg .cheat th{padding:3px 6px!important}body.print-sheet .teg .cheat .say{font-size:12pt!important;padding:4px 10px!important;margin:4px 0!important}body.print-sheet .teg .cheat .note{font-size:10pt!important;margin:3px 0!important}body.print-sheet .teg .cheat tr{break-inside:avoid}body.print-sheet .teg .cheat .keep{break-inside:avoid}body.print-sheet .teg .cheat .say{color:#16130d!important}body.print-sheet .teg .cheat table.walk td,body.print-sheet .teg .cheat table.walk th{font-size:10pt!important;line-height:1.25!important;padding:2px 5px!important}body.print-sheet .teg .cheat h3.pb{break-before:page;margin-top:0!important}body.print-sheet .teg .cheat .opt-talk .say{font-size:10.5pt!important}body.print-sheet .teg .cheat .opt-talk p{margin:4px 0!important}body.print-sheet .teg .cheat .opt-talk .q{margin:3px 0!important}body.print-sheet .teg .cheat .pairs td{padding:2px 6px!important}body.print-sheet .teg .cheat .know li{margin:2px 0!important}}
`;
document.head.insertAdjacentHTML("beforeend",`<style>${css}</style>`);
document.body.classList.add("te");
document.title="American History · Teacher's Edition";

/* ---------- lesson data in a form the guide can read ---------- */
function useLesson(n,g){API.load(n);API.S.view=g;return API.get()}
const plabel=sc=>sc.hero?"Story":sc.reveal!==undefined?"What happened":sc.deep?"Deep Dive":sc.kick().split(" "+K+" ").pop();
const isCounter=grp=>Array.isArray(grp)&&grp.includes("however");
function ideas(spec){
  return (spec.g||[]).map(grp=>isCounter(grp)?"the other side (but / however / someone might say)":grp.slice(0,4).join(" / "));
}
function writeKey(b,g,D){
  let sp;try{sp=b.spec(g)}catch(e){return ""}
  const q=b.q?b.q(g):"",min=sp.min,need=sp.need||(sp.g||[]).length,id=ideas(sp);
  const extra=[];if(sp.why)extra.push("a reason with \u201cbecause\u201d");if(sp.counter)extra.push("an answer to the other side");
  return `<div class="q"><p>${esc(q)}</p>
   <div class="note">${b.id==="te"?"At least":"About"} <b>${min} words</b>${b.id==="te"?"":" (a shorter answer passes if it has everything)"}. The program looks for <b>${need}</b> of these ideas${extra.length?" and include "+extra.join(" and "):""}:</div>
   <ul class="know">${id.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
   <div class="note">Fewer ideas: B or C (C means rewrite). The program grades every answer by itself, so you don't have to. After each decision's reason he gets one quick fact question; missing it turns an A into a B. If his second try still isn't clear, it asks him two short questions and sets the grade from those. Rules can miss a mistake; only the principal can change a grade.</div></div>`;
}
const opts=(o,lead)=>`<div class="a">${esc(o[0])}</div><div class="wrong">Other choices: ${o.slice(1).map(esc).join(" \u00b7 ")}</div>`;
function boldWords(text,words){let t=esc(text);(words||[]).forEach(w=>{const k=w[0];if(!k)return;t=t.replace(new RegExp("\\b("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")\\b","i"),"<b>$1</b>")});return t}
function storyHTML(L,g){
  const sc=L["story"+g]||L.story;let used=[];
  return `<div class="story">${sc.map(p=>{let h="",t=p;if(t.startsWith("#")){const i=t.indexOf("\n");h=t.slice(1,i).trim();t=t.slice(i+1)}
    return `${h?`<h4>${esc(h)}</h4>`:""}${t.split("\n\n").map(x=>`<p>${boldWords(x,L.words.filter(w=>{if(used.includes(w[0]))return false;if(new RegExp("\\b"+w[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","i").test(x)){used.push(w[0]);return true}return false}))}</p>`).join("")}`}).join("")}</div>`;
}
function block(b,g,C,seen){
  const {L,D,X,QUICK,EXTRA}=C,t=b.t;
  if(b.g&&b.g!==g)return "";
  const tg=b.tr==="ch"?`<span class="tag ch">Advanced boys only</span>`:"";
  const box=(title,body)=>`<div class="blk"><p class="bt">${title}${tg}</p>${body}</div>`;
  try{
  switch(t){
  case "story":return box("The story (what the boys read)",storyHTML(L,g));
  case "psrc":{const P=L.source;return box("Primary source",`<p class="note">${esc(strip(P["intro"+g]||P.intro))}</p>${(P["items"+g]||P.items).map(x=>`<p class="note"><b>${esc(x.src)}</b></p><div class="src">${esc(strip(x.text))}</div>`).join("")}${(P["gloss"+g]||P.gloss)?`<p class="note">Words: ${strip(P["gloss"+g]||P.gloss)}</p>`:""}`)}
  case "gut":{const d=D[0];return box("First call (gut choice on Decision 1)",`<p>${esc(strip(d.setup||d["setup"+g]))}</p>${`<p>${d.ch.map(esc).join(" / ")}</p>`}<p class="note">No right answer and no points. It gets him to pick a side in the first minute so he reads looking for a fact that could change his mind. On the Decision 1 page he sees his first call again.</p>`)}
  case "quick":return box("Quick start",`<div class="q"><p>${esc(QUICK.q)}</p>${opts(QUICK.o)}</div>`);
  case "words":return box("Words to know",`<table class="pairs">${L.words.map(w=>`<tr><td><b>${esc(w[0])}</b></td><td>${esc(w[1])}</td></tr>`).join("")}</table>`);
  case "opinion":return box(b.post?"Your opinion (again, after the lesson)":"Your opinion (before the lesson)",`<p>\u201c${esc(X.opinion.q)}\u201d</p><p class="note">His own opinion, so it isn't graded. They pick from Strongly disagree to Strongly agree${b.post?", then see whether they changed their mind":""}.</p>`);
  case "match":{const c=b.cfg(g);const title=b.id==="vocab"?"Word match":b.id==="who"?"Who did it?":b.id==="cause"?"Chain reaction (cause \u2192 effect)":c.book?"Decoder":(b.name||"Match");
    return box(title+" \u00b7 answer key",`<table class="pairs">${c.items.map(x=>`<tr><td>${esc(strip(x[0]))}</td><td class="a">${esc(strip(x[1]))}</td></tr>`).join("")}</table>${c.decoys&&c.decoys.length?`<p class="note">Wrong choices mixed in: ${c.decoys.map(esc).join(", ")}</p>`:""}`)}
  case "order":{const c=b.cfg(g);return box("Timeline \u00b7 correct order",`<ol>${c.items.map(x=>`<li>${esc(strip(x))}</li>`).join("")}</ol>`)}
  case "evidence":{const d=D[b.i],setup=d["setup"+g]||d.setup;
    if(seen){if(seen["ev"+b.i])return box("The evidence",`<p class="note">Same evidence as page ${seen["ev"+b.i]}. The boys can read it again on this page.</p>`);seen["ev"+b.i]=seen.page}
    return box("The evidence",`${setup.split("\n\n").map(p=>`<p>${esc(p)}</p>`).join("")}
     ${d.stats?`<div class="tstats">${d.stats.map(s=>`<div><b>${esc(s[0])}</b>${esc(s[1])}</div>`).join("")}</div>`:""}
     ${d.quote?`<div class="src"><b>${esc(d.quote[0])}</b>\n${esc(strip(d.quote[1]))}</div>`:""}
     <ul>${d.ev.map(e=>`<li>${esc(strip(e))}</li>`).join("")}${(d.ev8||[]).map(e=>`<li>${esc(strip(e))}</li>`).join("")}</ul>`)}
  case "mc":{const d=D[b.d];return box(`Investigate \u00b7 all ${d.mc.length} questions and answers`,`<p class="note">${API.lvl()?"He gets 2 of these in mixed order.":`Each boy gets ${g==="8"?"5":"4"} of these 6 in mixed order (Advanced boys get all 6).`} A wrong answer swaps in another question from this list.</p>${d.mc.map((q,i)=>`<div class="q"><p>${i+1}. ${esc(q.q)}</p>${opts(q.o)}</div>`).join("")}`)}
  case "sort":{const c=b.cfg(g),A=c.cards.filter(x=>x[1]===0),Bc=c.cards.filter(x=>x[1]===1);
    return box((b.id==="fact"?"Fact check":"Card sort")+" \u00b7 answer key",`<div class="cols"><div><b>${esc(c.sides[0])}</b><ul>${A.map(x=>`<li>${esc(strip(x[0]))}</li>`).join("")}</ul></div><div><b>${esc(c.sides[1])}</b><ul>${Bc.map(x=>`<li>${esc(strip(x[0]))}</li>`).join("")}</ul></div></div>${b.id==="fact"?"":`<p class="note">Boys who need support sort only 4 of these cards.</p>`}`)}
  case "tap":{const c=b.cfg;return box(esc(c.station||"Question"),`<div class="q"><p>${esc(strip(c.q))}</p>${opts(c.o.map(strip))}${c.yes&&c.yes!=="Right. +2"?`<p class="note">Why: ${esc(strip(c.yes).replace(/\s*\+\d+\.?$/,""))}</p>`:""}</div>`)}
  case "paper":{const c=b.cfg;return box("Front page: "+esc(c.mast)+" ("+esc(c.date)+")",`<div class="q"><p>${esc(c.q)}</p>${opts(c.o)}</div>`)}
  case "map":{const m=X.map;return box("Map room",`<div class="q"><p>${esc(m.q)}</p><div class="a">Spot ${"ABCD"[m.correct]}: ${esc(m.spots[m.correct][2])}</div></div>`)}
  case "codeintro":return box(esc(b.label||"Intercepted"),`<p>${esc(strip(b.text))}</p>`);
  case "plain":case "doc":{const d=b.doc;return d?box(esc(b.label||"Document"),`<div class="src"><b>${esc(strip(d[0]))}</b> ${esc(strip(d[1]))}\n${esc(strip(d[2]))}</div>`):""}
  case "choose":{if(b.id==="vs")return box("Final verdict: take a side",`<p>${L.verdict.sides.map(esc).join(" or ")}</p><p class="note">Either side can earn an A. What counts is backing it up with the right facts.</p>`);
    const i=+b.id.slice(1),d=D[i];return box("Decide",`<ul>${d.ch.map((c,k)=>`<li>${k===d.hist?`<mark><b>${esc(c)}</b></mark> \u2190 what really happened`:esc(c)}</li>`).join("")}</ul><p class="note">Any choice can earn full points. What counts is backing it up. Boys don't see what history did until the next page.</p>`)}
  case "write":return box(esc(b.name||"Writing"),writeKey(b,g,D));
  case "case":{const cs=API.CS(L.n0),lv=API.lvl(),out=[],r=c=>Array.isArray(c)?c[0]:c;
    if(/^r\d$/.test(b.id)){const i=+b.id[1],d=D[i],c=cs.c[i];out.push(`<p class="note">First he taps the strongest reason for his own choice. ${lv?"":"Then he taps the fact that proves it."}${g==="8"&&!lv?" Then he finds the best argument of a boy who chose something else.":lv?"":" Advanced boys also find the best argument of a boy who chose something else."}</p><table class="pairs"><tr><th>If he chose</th><th>Strongest reason</th>${lv?"":"<th>The fact that proves it</th>"}</tr>${d.ch.map((x,k)=>`<tr><td>${esc(strip(x))}</td><td class="a">${esc(r(c[k]))}</td>${lv?"":`<td>${esc(strip(d.ev[c[k][1]]))}</td>`}</tr>`).join("")}</table><p class="note">Not true, so never right: ${c.slice(d.ch.length).map(x=>"\u201c"+esc(r(x))+"\u201d").join(" ")}</p>`)}
    else if(b.id==="v"){const m=lv?2:3;out.push(`<p class="note">He taps the ${m===2?"two":"three"} facts that support his side.</p><div class="cols">${[0,1].map(s=>`<div><b>${esc(L.verdict.sides[s])}</b><ul>${cs.f[s].slice(0,m).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>${lv?"":`<div class="q"><p>Which conclusion does today's evidence support best?</p>${opts(cs.j)}</div>`}`)}
    else if(b.id==="d2")window.HIST_DIVE[L.n0].c.forEach(q=>out.push(`<div class="q"><p>${esc(q[0])}</p>${opts(q.slice(1,lv?4:5))}</div>`));
    else if(b.id==="d3"){const V=window.HIST_DIVE[L.n0],m=lv?2:3,ul=a=>`<ul>${a.slice(0,m).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;out.push(`<div class="cols"><div><b>False: he taps these</b>${ul(V.f)}</div><div><b>True</b>${ul(V.t)}</div></div>${V.p.map(q=>`<div class="q"><p>${esc(q[0])}</p>${opts(q.slice(1,lv?4:5))}</div>`).join("")}`)}
    else{const x=b.id==="xm"?cs.x:cs["d"+g];out.push(lv&&b.id==="dd"?`<div class="q"><p>Which sentence sums up today's lesson best?</p>${opts(cs.j.slice(0,3))}</div>`:`<div class="q"><p>${esc(x[0])}</p>${opts(x.slice(1))}</div>`)}
    return box(esc((b.name||"").replace(": Reason",": back it up")),out.join("")+`<p class="note">No misses is an A, one miss is a B, more is a C.</p>`)}
  case "views":return box("Two views (made up for this lesson)",window.HIST_DIVE[L.n0].v.map(x=>`<p class="note"><b>${esc(x[0])}</b></p><div class="src">${esc(x[1])}</div>`).join(""));
  case "dgoal":return "";
  case "short":return box("Short answers",`<p class="note">He types these. Small spelling mistakes are accepted.${g==="8"?"":" Average and Support boys get the first three."}</p>${API.CS(L.n0).t.slice(0,API.lvl()?2:4).map(x=>`<div class="q"><p>${esc(x[0])}</p><div class="a">${esc(API.tyShow(x[1]))}</div></div>`).join("")}`);
  case "predict":{const d=D[b.d];return box("Predict what really happened",`<p class="note">He guesses what history chose. No points. The answer: <b>${esc(d.ch[d.hist])}</b>.</p>`)}
  case "rank":return box("Rank the facts",`<p class="note">He taps the four facts from strongest to weakest. No answer key. Ask him why number 1 is first.</p>`);
  case "exh":return box("Choose three facts",`<p class="note">He picks any three facts from today's evidence. No answer key. They should help the side he takes.</p>`);
  case "fix":{const d=D[b.d];return box("Find the mistakes",`<p class="note">He sees four of these questions with answers filled in. Two answers are wrong, and he taps those two. Each boy gets different ones. The right answers:</p><table class="pairs">${d.mc.map(q=>`<tr><td>${esc(q.q)}</td><td class="a">${esc(q.o[0])}</td></tr>`).join("")}</table>`)}
  case "cloze":return box("Fill the gaps",`<p class="note">Sentences from today's \u201cWhat really happened\u201d cards with a number or a name missing. Every gap must be right.</p>`);
  case "back":return box("Look back",`<p class="note">Two questions from lessons he already finished: one from last time and one from further back. Each boy gets different ones.</p>`);
  case "tint":return box("Before he starts",`<p class="note">He sees which lessons it covers. No hints and no Library. One try at each question.</p>`);
  case "tq":return b.k===0?box("Questions he may get",`<p class="note">Each boy gets ${API.lvl()?"12":g==="8"?"24":"20 or 21"} questions in his own order. Most come from this list, and a few come from the lessons.</p>${API.UNITS[L.n0-61].les.map(m=>`<h3>${API.lname(m)}: ${esc(API.lessonOf(m).L.title)}</h3>${(API.lvl()?API.stdRefs(m):API.CS(m).k.slice(0,6).map((_,i)=>m+".k."+i)).map(r=>{const q=API.qOf(r);return `<div class="q"><p>${esc(strip(q.q))}</p>${opts(q.o.map(strip))}</div>`}).join("")}`).join("")}`):"";
  case "tend":return "";
  case "tfix":return box("Fix it",`<p class="note">His score is already saved. Now he has to get the questions he missed right (up to 10) before he goes on.</p>`);
  case "poll":return box("Quick vote",`<p>${esc(b.q)}</p><p class="note">No right answer: ${b.o.map(esc).join(" / ")}</p>`);
  case "rq":{const d=D[b.d],real=d["real"+g]||d.real;return box("What really happened",`${real.split("\n\n").map(p=>`<p>${esc(p)}</p>`).join("")}<div class="q"><p>Reading check: ${esc(d.rq.q)}</p>${opts(d.rq.o)}</div>`)}
  case "mine":return box("Your decisions today",`<p class="note">Each boy sees his three choices next to what history did.</p>`);
  case "source":{const dd=L.deep[g];return box("Deep Dive source: "+esc(dd.title),`<p class="note"><b>${esc(dd.src)}</b></p><div class="src">${esc(strip(dd.text))}</div>`)}
  case "dmc":{const dd=L.deep[g];return box("Deep Dive questions",dd.mc.map((q,i)=>`<div class="q"><p>${i+1}. ${esc(q.q)}</p>${opts(q.o)}</div>`).join(""))}
  case "xsrc":return box("Extra mission: "+esc(EXTRA.title),`<p class="note"><b>${esc(EXTRA.src)}</b></p><div class="src">${esc(strip(EXTRA.text))}</div>`);
  case "xmc":return box("Extra mission question",`<div class="q"><p>${esc(EXTRA.mc.q)}</p>${opts(EXTRA.mc.o)}</div>`);
  default:return "";
  }}catch(e){return box(esc(t),`<p class="note">(This part is in the program.)</p>`)}
}
function mainPoint(sc,i,C,n){
  const {L,D}=C,N=NOTES[n]||{},kick=sc.kick(),lab=kick.split(" "+K+" ").pop();
  if(sc.hero)return L.why;
  if(/Primary source/.test(kick))return "A real source from the time. "+strip(L.source["intro"+API.S.view]||L.source.intro||"");
  if(/Warm-up/.test(kick))return "The words and dates they need for the whole lesson. Every match and the order must be right to go on.";
  if(API.isTest(n))return "A checkpoint. Boys work alone, with no hints. It takes about 15 to 20 minutes.";
  if(sc.reveal!==undefined){const d=D[sc.reveal];return `<strong>${esc(d.ht)}.</strong> `+esc((d.real.match(/^.*?[.!?](\s|$)/)||[d.real])[0]);}
  if(API.isTest(n))return "A checkpoint. Boys work alone, with no hints. It takes about 15 to 20 minutes.";
  if(sc.step>=1&&sc.step<=3&&D[sc.step-1]){const d=D[sc.step-1],dn=(N.dec||[])[sc.step-1];
    if(lab==="Investigate")return dn?esc(dn):esc(d.name);
    if(lab==="Decide")return `Every choice can earn full points if he backs it up. <strong>History chose: ${esc(d.ch[d.hist])}.</strong>`;
    if(lab==="Analyze")return "Sort the facts: which ones push toward each side of the decision. Every card must be right.";
    if(/Work it out/.test(lab))return "Quick math with the lesson's real numbers. It sets up the decision.";
    if(/Front page/.test(lab))return "The same events through two different newspapers: each paper puts first the facts its readers care about.";
    if(/Fact check/.test(lab))return "True or not true? Each statement is checked against the evidence.";
    if(/Decoder/.test(lab))return "They decode the document with a codebook, then answer what it says.";
    if(/Fix the notes/.test(lab))return "Two of the four notes are wrong. He finds them with the evidence.";
    return esc(lab);
  }
  if(sc.step===4)return `<strong>${esc(L.verdict.q)}</strong> They type a few short answers, take a side, pick the facts that support it, and choose the conclusion that the evidence really proves.`;
  if(sc.tr==="ch")return "For Advanced boys, and for any boy whose Deep Dive counts for the Elite with 10 minutes or more of class left. Saved to their Historian's Journal.";
  if(sc.deep)return "For boys who finish early: three rounds that get harder. All three with no more than 2 misses (Support: 3) counts toward the Elite. His lesson is already finished, so a boy who runs out of time loses nothing.";
  return "";
}
function classHere(){
  const out={};if(!TE.follow||!TE.cls)return out;
  (TE.cls.students||[]).forEach(s=>{const L=s.live||{},fresh=s.last_seen&&(Date.now()-new Date(s.last_seen).getTime()<20000);
    if(!fresh||!L.lesson||L.status==="off")return;const k=L.lesson+":"+L.step;out[k]=(out[k]||0)+1});
  return out;
}
function guideHTML(n,g){
  const C=useLesson(n,g),{L,D,SCR}=C,N=NOTES[n]||{},here=classHere();
  const pages=SCR.map((sc,i)=>({sc,i})).filter(x=>!x.sc.done);
  const sec=i=>{const sc=SCR[i];return sc.tr?"Extra":API.STEPN[sc.step]};
  let toc="",last="";pages.forEach((p,k)=>{const s=sec(p.i);toc+=`${s!==last?`${last?"</span> ":""}<span>`:""}<a href="#p${p.i}" class="${p.sc.deep||p.sc.tr?"dz":""}">${k+1}. ${esc(plabel(p.sc))}</a>`;last=s});
  const prog=g==="7"?"Turning Points (7th grade)":"The Verdict (8th grade)";
  // what the teacher sees on a boy's screen in each layout
  const F=API.isTest(n)?0:API.fmOf(n),SEE={
   1:"Answering questions, sorting fact cards, then making a choice and tapping the reason and the fact that prove it.",
   2:"Answering a reporter's questions one by one, tapping the facts that fit, then a choice he backs up with facts.",
   3:"Opening exhibits, putting facts on a scale, then a choice he backs up and a prediction.",
   4:"Tug of war with the facts first. Then climbing a ladder of questions and a choice he backs up.",
   5:"What really happened comes first. Then questions one at a time, the facts, and what he would have done.",
   6:"Early on, only the questions and facts. Later, choices he backs up. At the end, what happened.",
   7:"Tug of war first, then a choice he backs up. The questions come after that.",
   8:"Opening displays, putting facts on a scale, then a choice he backs up.",
   9:"Questions one at a time, finding the wrong notes, then a choice he backs up.",
   10:"Taking callers' questions, putting facts on a scale, then a choice he backs up and a prediction."}[F]||"",
   WARM=F===2?" Words and dates come after Decision 1.":F===6?" Words and dates come after all three problems.":F===8?" Words and dates come right before the verdict.":" Then words and dates.",
   VS=(F===8||F===9?"Filling gaps from memory, then ":"")+(F===3||F===8?(F===8?"choosing three facts, then ":"Choosing three facts, then "):"");
  const walk=[
   ["Any part: a boy clicking fast","He may be tapping without reading.","He should be able to show you the fact behind his answer.","\u201cPoint to the fact you used.\u201d"],
   ["Briefing","A first call on Decision 1, the story, and a real source from the time."+WARM,"Eyes on the text, not racing. Keep reading appears once he has had time to read.",!D.length?"":`\u201cOn \u2018${strip(D[0].name).replace(/\?$/,"")}\u2019, which way are you leaning? Show me a line in the story that could change your mind.\u201d`],
   ...D.map((d,i)=>[`Decision ${i+1}: ${d.name}`,`${(N.dec||[])[i]||d.name}`,SEE,`\u201cOn \u2018${strip(d.name).replace(/\?$/,"")}\u2019, which choice are you leaning toward? Show me the fact that helped you decide.\u201d`]),
   ["Final verdict",L.verdict.q,VS?VS+"typing short answers and picking the facts for his side.":"Typing short answers, then picking the facts that support his side.","\u201cWhich side are you on? Show me one fact from Decision 1 or 2 that proves it.\u201d"],
   ["Deep Dive","Only boys who finish early: three rounds: a real document, two people who disagree, and a case to crack.","A fast finisher with nothing on screen should be here.","\u201cYou're done early, so the Deep Dive is your job now.\u201d"]];
  const cheat=`<section class="card cheat" id="sheet">
   <p class="kick">${API.lname(n)} ${K} ${esc(prog)} ${K} one-page sheet</p><h2>${esc(L.title)}</h2>
   <div class="opener"><p><b>Say this when class starts</b> (read it out loud as written):</p><div class="say">\u201cMake your first call. Find one fact that might change your mind. At the end, I may ask one of you what you chose and why.\u201d</div></div>
   <h3>While you walk around the room</h3>
   ${F?`<p class="note keep"><b>Today's layout: ${esc(API.FM[F].name)}.</b> ${esc(API.FM[F].how)}</p>`:""}
   <p class="note">Your main job is to keep every boy working. Stand where you can see the screens and walk the rows. Red on the dashboard means <b>check in</b>, not that he's off task. Look at his screen before you say anything. Each boy's screen shows which part he's on (for example \u201cDecision 2\u201d).</p>
   <table class="walk"><thead><tr><th>Part</th><th>What it's about</th><th>What you should see</th><th>If he's stuck, say</th></tr></thead><tbody>
   ${walk.map(w=>`<tr><td><b>${esc(w[0])}</b></td><td>${esc(w[1])}</td><td>${esc(w[2])}</td><td>${esc(w[3])}</td></tr>`).join("")}</tbody></table>
   <p class="note keep">Signs of a problem: a different tab or a blank screen, the same page for a long time, or clicking without reading (the program slows him down by itself). The program does all the grading. For any problem, send a “Memo to the principal.” The Help button gives hints, never answers, so send boys to Help before you answer for them.</p>
   <h3 class="pb">This lesson in one minute</h3>
   ${N.one?`<p><mark>${esc(N.one)}</mark></p>`:`<p>${esc(L.why)}</p>`}
   <h3>The three decisions and what really happened</h3>
   <table><thead><tr><th>Decision</th><th>What really happened</th></tr></thead><tbody>
   ${D.map((d,i)=>`<tr><td><b>${i+1}. ${esc(d.name)}</b> <span class="note">${esc(d.when)}</span></td><td><mark><b>${esc(d.ht)}</b></mark></td></tr>`).join("")}</tbody></table>
   <p class="note">Any choice can earn full points. What counts is backing it up with the right reason and fact.</p>
   <div class="two"><div><h3>Every boy should know by the end</h3><ul class="know">${(N.know||[]).map(x=>`<li><mark>${esc(x)}</mark></li>`).join("")}</ul></div>
   <div><h3>Words to know</h3><table class="pairs">${L.words.map(w=>`<tr><td><b>${esc(w[0])}</b></td><td>${esc(w[1])}</td></tr>`).join("")}</table></div></div>
   <div class="opt-talk"><h3>Optional: if you want to talk to the class</h3>
   <p class="note">Only if you're comfortable. The program works without it.</p>
   ${N.open?`<p><b>To open the class</b> (you can read it out loud as written):</p><div class="say">${esc(N.open)}</div>`:""}
   <p style="margin-top:12px"><b>If there's time at the end:</b> ask one boy what he chose in Decision 1, and which fact proves it.</p>
   ${(N.ask||[]).length?`<p style="margin-top:12px"><b>A question you could ask at the end</b>, or ask one boy while you walk around:</p>${(N.ask||[]).map(a=>`<div class="q"><p>${esc(a[0])}</p><div class="note">A good answer mentions: ${esc(a[1])}</div></div>`).join("")}`:""}
   </div>
  </section>`;
  const seen={};const body=pages.map((p,k)=>{seen.page=k+1;const sc=p.sc,h=typeof sc.h==="function"?sc.h():sc.h,cnt=here[n+":"+p.i]||0,
     blocks=(sc.L||[]).concat(sc.R||[]).map(b=>block(b,g,C,seen)).join(""),mp=mainPoint(sc,p.i,C,n);
     return `<section class="card page ${cnt?"here":""}" id="p${p.i}"><div class="phead"><span class="pnum">Page ${k+1}</span><span class="plabel">${esc(sc.kick())}</span>${sc.tr?`<span class="tag ch">Advanced boys only</span>`:""}${cnt?`<span class="now">${cnt} boy${cnt>1?"s":""} here now</span>`:""}</div>
      <h2>${esc(strip(h||""))}</h2>${mp?`<div class="main"><b>Main point</b>${mp}</div>`:""}${blocks}</section>`}).join("");
  return `<div class="teg"><div class="wrap">
   <p class="kick">Teacher's Edition ${K} ${esc(prog)}</p><h1>${API.isTest(n)?"":API.lname(n)+": "}${esc(L.title)}</h1>
   <p class="sub">${esc(L.why)}</p>
   ${API.isTest(n)?`<section class="card cheat"><h2>Running a checkpoint</h2><p>It opens by itself when a boy finishes the last lesson it covers, so boys take it on different days. Keep it quiet around him. He gets one try at each question, with no hints and no Library.</p><p>The questions are meant to be tricky: every choice sounds possible. If a boy asks for help, say: \u201cRead all four choices before you tap.\u201d</p><p>The program scores it by itself. Then he fixes the ones he missed. His score shows on the teacher page.</p></section>`:cheat}
   <div class="pagebypage"><section class="card noprint"><h3 style="margin-top:0">Every page the boys see, in order</h3><div class="toc">${toc}</span></div>
   <p class="note">Yellow boxes are the main points. Green check marks are the right answers. The boys see the questions in mixed order, so go by the words, not the position.${TE.follow?"":" Turn on <b>Follow my class</b> to see which page the boys are on."}</p></section>
   ${body}</div>
   <p class="note">The principal can see when the Teacher's Edition is used.</p></div></div>`;
}
function pickerHTML(){
  const today=TE.todayLesson;
  return `<div class="teg"><div class="wrap"><p class="kick">Teacher's Edition</p><h1>Pick a lesson</h1>
  <p class="sub">Every lesson has a one-page sheet to read out loud from, and every page the boys see with the main point and the answers. Or press <b>Do the lesson</b> to go through it like a student, with the answers marked.</p>
  <div class="lgrid">${API.LESSONS.map(m=>`<button data-ln="${m.n}" class="${m.n===today?"today":""}"><span class="note">${API.lname(m.n)}${API.isTest(m.n)?"":" \u00b7 "+API.FM[API.fmOf(m.n)].name}${m.n===today?" \u00b7 most boys are here":""}</span><b>${esc(m.L.title)}</b></button>`).join("")}</div></div></div>`;
}

/* ---------- top bar ---------- */
function barH(){const b=$("tebar");if(b)document.documentElement.style.setProperty("--tebar",b.offsetHeight+"px")}
window.addEventListener("resize",barH);
function bar(){
  let b=$("tebar");if(!b){b=document.createElement("div");b.id="tebar";b.className="tebar";document.body.insertBefore(b,document.body.firstChild)}
  setTimeout(barH,0);
  const today=TE.todayLesson;
  const opts=`<option value="">Pick a lesson...</option>`+API.LESSONS.map(m=>`<option value="${m.n}" ${m.n===TE.n?"selected":""}>${API.isTest(m.n)?"":API.lname(m.n)+": "}${esc(m.L.title)}${m.n===today?" (most boys)":""}</option>`).join("");
  let pg="";if(TE.view==="practice"&&TE.n){const C=API.get(),st=API.P(),vis=C.SCR.map((s,i)=>({s,i})).filter(x=>!x.s.done&&(!x.s.tr||x.s.tr===st.tr));
    pg=`<select id="tePg" aria-label="Jump to page">${vis.map((x,k)=>`<option value="${x.i}" ${x.i===st.step?"selected":""}>Page ${k+1}: ${esc(plabel(x.s))}</option>`).join("")}</select>`}
  const live=followSummary();
  b.innerHTML=`<span class="tt">Teacher's Edition</span>
   <button data-tv="guide" class="${TE.view==="guide"?"on":""}">Lesson guide</button><button data-tv="practice" class="${TE.view==="practice"?"on":""}">Do the lesson</button>
   <select id="teLn" aria-label="Lesson">${opts}</select>
   <button data-tg="7" class="${TE.g==="7"?"on":""}">7th</button><button data-tg="8" class="${TE.g==="8"?"on":""}">8th</button><button id="te56" class="${API.lvl()?"on":""}" title="The easier version, for a boy whose reading level the principal set to grade 5-6">Grade 5-6 reading</button>
   ${TE.view==="practice"?`${pg}<button id="teAns" class="${TE.ans?"on":""}">${TE.ans?"Answers shown":"Answers hidden"}</button><button id="teNotes" class="${document.body.classList.contains("notes-open")?"on":""}">Notes for this page</button>`:`${TE.n?`<button id="tePr1">Print the sheet (2 pages)</button><button id="tePr2">Print everything</button>`:""}`}
   <span class="sp"></span>
   <button id="teFol" class="live ${TE.follow?"":"off"}">${TE.follow?"Following my class":"Follow my class"}</button>${live}
   <button id="teBack">Teacher page</button>`;
  b.querySelectorAll("[data-tv]").forEach(x=>x.onclick=()=>{logTime();TE.view=x.dataset.tv;show()});
  b.querySelectorAll("[data-tg]").forEach(x=>x.onclick=()=>{logTime();TE.g=x.dataset.tg;TE.cls=null;show();if(TE.follow)poll()});
  $("te56").onclick=()=>{logTime();API.lvl(!API.lvl());show()};
  $("teLn").onchange=e=>{logTime();TE.n=+e.target.value||null;TE.jump=null;show();window.scrollTo(0,0)};
  if($("tePg"))$("tePg").onchange=e=>{const st=API.P();st.step=+e.target.value;st.shownAt=Date.now();API.render();bar();window.scrollTo(0,0)};
  if($("teAns"))$("teAns").onclick=()=>{TE.ans=!TE.ans;document.body.classList.toggle("te-ans",TE.ans);bar()};
  if($("teNotes"))$("teNotes").onclick=()=>{document.body.classList.toggle("notes-open");$("tenotes").classList.toggle("show",document.body.classList.contains("notes-open"));notes();bar()};
  if($("tePr1"))$("tePr1").onclick=()=>{document.body.classList.add("print-sheet");window.print();setTimeout(()=>document.body.classList.remove("print-sheet"),500);log("print1:"+TE.n+TE.g,`Printed the one-page sheet for ${API.lname(TE.n)} (${TE.g}th grade)`)};
  if($("tePr2"))$("tePr2").onclick=()=>{window.print();log("print2:"+TE.n+TE.g,`Printed the full guide for ${API.lname(TE.n)} (${TE.g}th grade)`)};
  $("teFol").onclick=()=>{TE.follow=!TE.follow;if(TE.follow){poll();clearInterval(TE.timer);TE.timer=setInterval(poll,5000)}else{clearInterval(TE.timer);TE.cls=null}show(true)};
  $("teBack").onclick=()=>{location.href="teacher.html"};
  const go=$("teGo");if(go)go.onclick=()=>goToClass(true);
}
function followSummary(){
  if(!TE.follow)return "";
  if(!TE.cls)return `<span class="chip dim">Loading ${TE.g}th grade...</span>`;
  const c=TE.cls.class||{},here=classHere(),keys=Object.keys(here);
  if(!keys.length)return `<span class="chip dim">${c.open?"No boys signed in yet":"Class is closed"} \u00b7 most boys: ${TE.todayLesson?API.lname(TE.todayLesson):"?"}</span>`;
  const top=keys.sort((a,b)=>here[b]-here[a])[0],[ln,st]=top.split(":").map(Number),tot=keys.reduce((s,k)=>s+here[k],0);
  let label="";try{const sc=API.LESSONS.find(m=>m.n===ln).screens()[st];label=sc.done?"Finished":API.STEPN[sc.step]+" "+K+" "+plabel(sc)}catch(e){}
  return `<button class="chip" id="teGo" title="Go to that page">${here[top]} of ${tot} boys: ${API.lname(+ln)} ${K} ${esc(label)} \u2192</button>`;
}
function goToClass(force){
  const here=classHere(),keys=Object.keys(here);if(!keys.length)return;
  const top=keys.sort((a,b)=>here[b]-here[a])[0],[ln,st]=top.split(":").map(Number);
  if(!force&&TE.lastFollow===top)return;TE.lastFollow=top;
  if(TE.view==="practice"){TE.view="guide"}
  if(TE.n!==ln){TE.n=ln}
  show();const el=$("p"+st);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});
}
async function poll(){
  if(!TE.follow)return;
  try{const d=await rpc("t_data",{p_pass:TE.pass,p_grade:TE.g});if(d&&d.ok){TE.cls=d;
    if(TE.view==="guide"&&TE.n){const y=window.scrollY;$("root").innerHTML=guideHTML(TE.n,TE.g);bindGuide();window.scrollTo(0,y)}
    bar()}}catch(e){}
}

/* ---------- views ---------- */
function bindGuide(){document.querySelectorAll("[data-ln]").forEach(x=>x.onclick=()=>{TE.n=+x.dataset.ln;show();window.scrollTo(0,0)})}
function notes(){
  const box=$("tenotes");if(!box||!box.classList.contains("show")||TE.view!=="practice"||!TE.n)return;
  const C=API.get(),st=API.P(),sc=C.SCR[st.step];if(!sc)return;
  if(sc.done){box.innerHTML=`<div class="x">Notes<button id="tnx">Close</button></div><div class="teg"><p>Lesson finished.</p></div>`;$("tnx").onclick=closeNotes;return}
  const h=typeof sc.h==="function"?sc.h():sc.h,mp=mainPoint(sc,st.step,C,TE.n);
  box.innerHTML=`<div class="x">Notes for this page<button id="tnx">Close</button></div><div class="teg"><p class="kick">${esc(sc.kick())}</p><h2>${esc(strip(h||""))}</h2>${mp?`<div class="main"><b>Main point</b>${mp}</div>`:""}
   <div class="card">${(sc.L||[]).concat(sc.R||[]).filter(b=>b.t!=="story"&&b.t!=="evidence"&&b.t!=="psrc").map(b=>block(b,TE.g,C)).join("")||"<p class='note'>Nothing to answer on this page.</p>"}</div>
   <p class="note">The story and the evidence are on the screen. Everything else on this page is answered here.</p></div>`;
  $("tnx").onclick=closeNotes;
}
function closeNotes(){document.body.classList.remove("notes-open");$("tenotes").classList.remove("show");bar()}
function show(soft){
  document.body.classList.toggle("guide",TE.view==="guide");
  document.body.classList.toggle("te-ans",TE.view==="practice"&&TE.ans);
  if(TE.view==="guide"){
    closeNotesQuiet();
    if(!TE.n){$("root").innerHTML=pickerHTML();bindGuide();bar();return}
    $("root").innerHTML=guideHTML(TE.n,TE.g);bindGuide();bar();
    log("guide:"+TE.n+":"+TE.g,`Opened the guide for ${API.lname(TE.n)} (${TE.g}th grade)`);
    if(TE.jump!=null){const el=$("p"+TE.jump);TE.jump=null;if(el)setTimeout(()=>el.scrollIntoView({block:"start"}),50)}
    return;
  }
  if(!TE.n)TE.n=TE.todayLesson||1;
  if(!soft||API.S.lesson!==TE.n||API.S.view!==TE.g){
    API.load(TE.n);API.S.view=TE.g;
    if(TE.jump!=null){API.P().step=Math.min(TE.jump,API.get().SCR.length-1);TE.jump=null}
  }
  const sel=$("lessonPick");if(sel)sel.value=TE.n;
  API.render();bar();notes();
  log("practice:"+TE.n+":"+TE.g,`Started doing ${API.lname(TE.n)} as a student (${TE.g}th grade practice)`);
}
function closeNotesQuiet(){document.body.classList.remove("notes-open");const n=$("tenotes");if(n)n.classList.remove("show")}

/* ---------- sign-in ---------- */
function login(msg){
  document.body.classList.add("guide");
  $("root").innerHTML=`<div class="telogin"><p style="color:#8a6219;font-weight:700;margin:0">YDT ${K} American History</p><h1>Teacher's Edition</h1>
  <p>Every lesson, every page the boys see, with the main points and the answers.</p>
  <form id="tef"><label for="tep" style="font-weight:700">Teacher password</label><input id="tep" type="password" autocomplete="current-password"><button>Open the Teacher's Edition</button><p class="err" id="tee">${msg||""}</p></form>
  <p style="color:#6b6352;font-size:14px">Same password as the teacher page. The principal can see when the Teacher's Edition is used.</p></div>`;
  $("tep").focus();
  $("tef").onsubmit=async e=>{e.preventDefault();const p=$("tep").value;if(!p)return;$("tee").textContent="Checking...";
    try{const d=await rpc("t_data",{p_pass:p,p_grade:TE.g});if(!d||!d.ok){$("tee").textContent="That password isn't right.";return}
      try{sessionStorage.setItem("hist_tp",p)}catch(x){}start(p,d)}catch(x){$("tee").textContent="Could not reach the school server."}};
}
// the lesson most boys are on now (each boy moves on by himself), or the lesson the teacher stopped the class at
function classLesson(d){
  const c=(d&&d.class)||{},all=API.LESSONS.map(m=>m.n),n={};if(c.auto===false)return c.lesson;
  ((d&&d.students)||[]).forEach(s=>{const k=all.find(x=>!(s.done||[]).includes(x));if(k)n[k]=(n[k]||0)+1});
  return +(Object.keys(n).sort((a,b)=>n[b]-n[a]||a-b)[0]||1);
}
function start(p,d){
  TE.pass=p;TE.role=d.role;TE.cls=d;TE.todayLesson=classLesson(d);
  if(!TE.n&&qs.get("l")==="today"&&d.class)TE.n=TE.todayLesson;
  const n=document.createElement("aside");n.id="tenotes";n.className="tenotes";document.body.appendChild(n);
  const small=document.querySelector(".demo small");if(small)small.textContent="Practice: nothing is saved and no one sees your answers. No timers or lockouts for you.";
  const pick=$("lessonPick");if(pick)pick.addEventListener("change",e=>{TE.n=+e.target.value;bar();notes()});
  new MutationObserver(()=>{if(TE.view==="practice"){const s=API.P();if(s&&s.step!==TE._step){TE._step=s.step;bar();notes();
    const sc=API.get().SCR[s.step];if(sc&&!sc.done&&sc.step>0)log("pstep:"+TE.n+":"+TE.g+":"+sc.step,`Doing ${API.lname(TE.n)} (${TE.g}th grade): reached ${API.STEPN[sc.step]}`)}}}).observe($("root"),{childList:true});
  ["tcore","tboost","tch","t56"].forEach(id=>{const b=$(id);if(b)b.addEventListener("click",()=>setTimeout(()=>{bar();notes()},0))});
  window.addEventListener("pagehide",logTime);
  log("open","Opened the Teacher's Edition");
  TE.cls=null; // the class data is only kept while following the class
  API.S.name="Teacher practice";
  show();
}
const saved=(()=>{try{return sessionStorage.getItem("hist_tp")||""}catch(e){return ""}})();
if(saved){rpc("t_data",{p_pass:saved,p_grade:TE.g}).then(d=>{if(d&&d.ok)start(saved,d);else login()}).catch(()=>login("Could not reach the school server."))}
else login();
})();
