/* American History: the testmaker (index.html?tm) and a boy's lesson on paper (index.html?pl=his id).
   Both open from the teacher page and use the same password. The questions come from the lesson files, so nothing here needs Claude or the internet.
   Server actions: test_list, test_save, test_close, test_open, test_del, test_mark and paper_done, all through hist_t_act. */
(function(){
"use strict";
const API=window.HIST_API,CFG=window.HIST_CFG||{};if(!API)return;
const $=i=>document.getElementById(i),R=()=>$("root");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const qs=new URLSearchParams(location.search),PL=qs.get("pl"),K="\u00b7";
const T={pass:"",role:"",g:qs.get("g")==="8"?"8":"7",d:null,view:"list",sel:null,f:null,err:"",prn:null,busy:false};
async function rpc(fn,args){
  const hd={"Content-Type":"application/json","apikey":CFG.key};if(String(CFG.key).startsWith("eyJ"))hd.Authorization="Bearer "+CFG.key;
  const r=await fetch(CFG.url+"/rest/v1/rpc/hist_"+fn,{method:"POST",headers:hd,body:JSON.stringify(args||{})});
  const t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw new Error((d&&(d.message||d.hint))||("The server answered "+r.status));return d}
const act=(a,s,v)=>rpc("t_act",{p_pass:T.pass,p_grade:T.g,p_action:a,p_student:s||null,p_val:v||null});
const REAL=API.LESSONS.map(m=>m.n).filter(n=>!API.isTest(n));
const PARTS=[["America Booms",1,8],["Fixing America",9,18],["World War I",19,24],["Boom and Bust",25,33],["World War II",34,39]];
const title=n=>{const m=API.LESSONS.find(x=>x.n===n);return m?m.L.title:""};
const nice=d=>new Date(d+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
// the same "random" order every time for the same seed, so a printed test and its answer key always match
function rng(seed){let h=1779033703^seed.length;for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19}return ()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor((r||Math.random)()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const css=`
.dk{color-scheme:light;background:#f3f4f6;color:#121417;font:16px/1.5 "Lexend",system-ui,sans-serif;min-height:100vh}
.dk .bar{background:#1b1408;color:#f6ecd2;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 16px}
.dk .bar b{font:800 21px "Fraunces",serif;color:#f3dc9a;margin-right:8px}.dk .bar .sp{flex:1}
.dk .bar button{font:inherit;background:#2c2312;color:#f6ecd2;border:1px solid #4a3c1e;border-radius:999px;padding:8px 14px;min-height:42px;cursor:pointer}.dk .bar button.on{background:#f3dc9a;color:#1b1408;font-weight:700}
.dk .wrap{max-width:1100px;margin:0 auto;padding:22px 16px 80px}.dk h1{font:800 36px/1.1 "Fraunces",serif;margin:0 0 6px}.dk h2{font:800 22px/1.2 "Fraunces",serif;margin:0 0 10px}
.dk .c{background:#fff;border:1px solid #dde0e5;border-radius:14px;padding:18px 20px;margin:0 0 16px}
.dk .n{color:#5b6270;font-size:14px;margin:4px 0}.dk .err{color:#b3261e;font-weight:700;min-height:1.4em}
.dk .btn{font:inherit;border:1px solid #c9ced6;background:#fff;color:#121417;border-radius:10px;padding:9px 14px;min-height:44px;cursor:pointer;font-weight:600}.dk .btn.go{background:#1f3b73;color:#fff;border-color:#1f3b73}.dk .btn:disabled{opacity:.5}.dk .btn.warn{color:#b3261e}
.dk .r{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:10px 0}
.dk input[type=text],.dk input[type=date],.dk input[type=number],.dk select,.dk textarea{font:inherit;color:inherit;background:#fff;border:1px solid #b9bfc9;border-radius:9px;padding:9px 10px;min-height:44px}
.dk input[type=number]{width:86px}.dk .ti{width:100%}.dk label.fl{display:block;font-weight:700;margin:14px 0 4px}
.dk .g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}@media(max-width:800px){.dk .g2{grid-template-columns:minmax(0,1fr)}}
.dk .les{display:grid;gap:2px}.dk .les label{display:flex;gap:10px;align-items:center;padding:5px 6px;border-radius:8px;cursor:pointer;min-height:36px}.dk .les label:hover{background:#f1f3f7}.dk .les input{width:20px;height:20px;flex:none}.dk .les em{margin-left:auto;font-style:normal;color:#5b6270;font-size:13px;white-space:nowrap}
.dk .ph{display:flex;align-items:center;justify-content:space-between;margin:14px 0 2px;font-weight:700}.dk .ph button{font:inherit;font-size:14px;background:none;border:0;color:#1f3b73;text-decoration:underline;cursor:pointer;min-height:36px}
.dk .seg{display:flex;flex-wrap:wrap;gap:6px}.dk .seg button{font:inherit;border:1px solid #b9bfc9;background:#fff;color:#121417;border-radius:9px;padding:8px 12px;min-height:44px;cursor:pointer}.dk .seg button.on{background:#1f3b73;color:#fff;border-color:#1f3b73;font-weight:700}
.dk table{width:100%;border-collapse:collapse}.dk th{text-align:left;font-size:13px;color:#5b6270;border-bottom:2px solid #dde0e5;padding:6px 8px}.dk td{border-bottom:1px solid #e7eaef;padding:8px;vertical-align:middle}.dk .sc{overflow-x:auto}
.dk .tag{display:inline-block;border-radius:7px;padding:2px 8px;font-size:13px;font-weight:700;background:#e9eef8;color:#1f3b73}.dk .tag.g{background:#e6f4ec;color:#0f6b38}.dk .tag.o{background:#fff1d6;color:#7a4b00}
.dk .qrow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;border-top:1px solid #e7eaef;padding:12px 0}.dk .qrow p{margin:0 0 4px;font-weight:700}.dk .qrow .a{color:#0f6b38;font-weight:700}.dk .qrow .w{color:#5b6270;font-size:15px}.dk .qrow .x{display:flex;flex-direction:column;gap:6px}
.dk .wtx{white-space:pre-wrap;background:#f6f7f9;border-radius:9px;padding:10px 12px;margin:4px 0 10px}
.ppr{color-scheme:light;background:#fff;color:#000;font:12pt/1.45 "Atkinson Hyperlegible Next","Lexend",Verdana,sans-serif;max-width:7.4in;margin:0 auto;padding:.1in 0 .4in}
.sheet1{background:#fff;max-width:8.5in;margin:0 auto 24px;padding:.5in;box-shadow:0 4px 24px rgba(0,0,0,.14)}
.ppr .ph1{display:flex;justify-content:space-between;gap:16px;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:14px;font-size:12pt}.ppr .ph1 span{flex:1}
.ppr h1{font:800 22pt/1.15 "Fraunces",Georgia,serif;margin:0 0 4px;color:#000}.ppr h2{font:800 15pt/1.2 "Fraunces",Georgia,serif;margin:20px 0 6px;color:#000;break-after:avoid}.ppr h3{font-weight:700;font-size:12.5pt;margin:14px 0 4px;break-after:avoid}
.ppr p{margin:0 0 8px}.ppr .pq0{break-inside:avoid;margin:0 0 13px}.ppr .pq0>b{display:block;margin-bottom:3px}.ppr .ol{display:grid;gap:3px;padding-left:20px}.ppr .ol2{grid-template-columns:1fr 1fr;column-gap:22px}
.ppr .ln{border-bottom:1px solid #000;height:26px}.ppr .bl{display:inline-block;border-bottom:1px solid #000;min-width:34px;text-align:center;margin-right:8px}
.ppr .box{border:1.5px solid #000;border-radius:6px;padding:8px 12px;margin:6px 0 12px}.ppr .st{font-size:12pt}.ppr ul{margin:4px 0 10px;padding-left:20px}.ppr li{margin-bottom:4px}
.ppr .two{display:grid;grid-template-columns:1fr 1.25fr;gap:4px 22px}.ppr .sm{font-size:11pt}.ppr table{border-collapse:collapse;width:100%}.ppr td,.ppr th{border:1px solid #999;padding:4px 8px;text-align:left;vertical-align:top}
.ppr .pg{break-before:page}
@media print{.noprint,.demo,.libd,.sheet,.over{display:none!important}body{background:#fff!important}.dk{background:#fff;min-height:0}.dk .wrap{max-width:none;padding:0}.sheet1{box-shadow:none;padding:0;margin:0;max-width:none}.sheet1+.sheet1{break-before:page}@page{margin:.6in}.dk .c{border:0;padding:0}}
`;
document.head.insertAdjacentHTML("beforeend",`<style>${css}</style>`);
document.querySelector(".demo").style.display="none";document.title=PL?"American History "+K+" Lesson on paper":"American History "+K+" Testmaker";
const bar=(t,b)=>`<div class="bar noprint"><b>${t}</b>${b||""}<span class="sp"></span><button data-k="home">Teacher page</button></div>`;

/* ---------- picking questions ---------- */
const std=n=>API.stdRefs(n),hard=n=>API.hardRefs(n).slice().reverse(); // the last ones first: boys haven't seen those on a checkpoint
const tyAll=n=>API.CS(n).t.map((_,i)=>n+"."+i);
function pool(f){return f.les.flatMap(n=>f.diff==="reg"?std(n):f.diff==="hard"?hard(n):std(n).concat(hard(n)))}
function deal(lists,want){const L=lists.map(a=>a.slice()),out=[];while(out.length<want&&L.some(a=>a.length))for(const a of L){if(out.length>=want)break;if(a.length)out.push(a.shift())}return out}
function build(f){
  const les=REAL.filter(n=>f.les.includes(n)),hs=n=>{const h=hard(n);return mix(h.slice(0,2)).concat(mix(h.slice(2)))},ss=n=>mix(std(n));let it;
  if(f.diff==="mix"){const h=deal(mix(les).map(hs),Math.ceil(f.n/2));it=h.concat(deal(mix(les).map(ss),f.n-h.length));if(it.length<f.n)it=it.concat(deal(mix(les).map(n=>hs(n).filter(r=>!it.includes(r))),f.n-it.length))}
  else it=deal(mix(les).map(f.diff==="hard"?hs:ss),f.n);
  const ord=r=>REAL.indexOf(+r.split(".")[0]);it.sort((a,b)=>ord(a)-ord(b));f.items=it;
  f.tyr=deal(mix(les).map(n=>mix(tyAll(n))),f.ty).sort((a,b)=>ord(a)-ord(b))}
function swap(f,i,ty){const cur=ty?f.tyr:f.items,n=+cur[i].split(".")[0],k=cur[i].split(".")[1],all=ty?f.les.flatMap(tyAll):k==="k"?hard(n):std(n);let c=all.filter(r=>!cur.includes(r));if(ty){const same=c.filter(r=>+r.split(".")[0]===n);if(same.length)c=same}if(!c.length&&!ty)c=pool(f).filter(r=>!cur.includes(r));if(!c.length)return false;cur[i]=mix(c)[0];return true}
const wrIdeas=f=>f.les.slice(0,8).map(n=>API.LESSONS.find(m=>m.n===n).L.verdict.q+" Use two facts to explain.");
const blank=()=>({id:null,title:"",les:[],n:20,diff:"mix",ty:5,wrn:0,wr:["","",""],wp:10,how:"laptop",date:"",stu:"some",min:15,sday:"",items:null,tyr:[]});
const fromSpec=t=>({...blank(),id:t.id,title:t.spec.title,les:t.spec.les.slice(),n:t.spec.items.length,diff:t.spec.diff||"mix",ty:t.spec.ty.length,wrn:t.spec.wr.length,wr:t.spec.wr.concat("","","").slice(0,3),wp:t.spec.wp||10,how:t.spec.how,date:t.spec.date,stu:t.spec.study?t.spec.study.day?"class":"some":"none",min:(t.spec.study||{}).min||15,sday:(t.spec.study||{}).day||"",items:t.spec.items.slice(),tyr:t.spec.ty.slice()});
const toSpec=f=>({title:f.title.trim(),les:REAL.filter(n=>f.les.includes(n)),items:f.items,ty:f.tyr,wr:f.wr.slice(0,f.wrn).map(x=>x.trim()).filter(Boolean),wp:f.wp,how:f.how,date:f.date,diff:f.diff,study:f.stu==="none"?null:f.stu==="class"?{day:f.sday,min:f.min}:{day:null,min:0}});

/* ---------- testmaker screens ---------- */
async function load(){try{const d=await act("test_list");if(d&&d.ok){T.d=d;T.err=""}else T.err="Couldn't load the tests. Sign in again on the teacher page."}catch(e){T.err="Could not reach the school server."}draw()}
const cur=()=>T.d&&T.d.tests.find(t=>t.id===T.sel);
const auto=t=>t.spec.items.length+t.spec.ty.length,wrT=t=>t.spec.wr.length*(t.spec.wp||10);
// a boy on the grade 5-6 reading version has his own test: fewer questions, three choices and a word bank, the same ones his laptop gives him
const own=(t,b,f)=>{const was=API.lvl(),tr=API.S.tr;try{API.lvl(!!b.lvl);return f()}finally{API.lvl(was);API.S.tr=tr}};
const autoB=(t,b)=>b.lvl?own(t,b,()=>API.tItems(t.spec).length+API.tTy(t.spec).length):auto(t);
function result(t,b){const m=(t.marks||{})[b.id]||{},r=(b.tests||{})[t.id]||{};if(m.ex)return {st:"Excused",m,r};
  // on the grade 5-6 reading version a boy gets fewer questions, so his points are counted out of his own total
  const has=t.spec.how==="paper"?m.p!==undefined:!!r.done,paperToo=m.p!==undefined,p=paperToo?m.p:r.pts,of=paperToo?autoB(t,b):r.of,ok=has||paperToo,need=wrT(t)>0&&m.w===undefined;
  return {st:ok?need?"Writing to mark":"Done":r.at||r.pg!==undefined?"Started":t.spec.how==="paper"?"No score yet":"Not taken",m,r,p,of,ok,pc:ok&&!need?Math.round((p+(m.w||0))/Math.max(1,of+wrT(t))*100):null,ap:ok&&of?Math.round(p/of*100):null}}
function listView(){const d=T.d,ts=d.tests;
  return `<h1>${T.g}th grade tests</h1><p class="n">Pick the lessons, the length and how hard it is. Give it on the laptops or print it. Checkpoints run by themselves and are not listed here.</p>
  <div class="r"><button class="btn go" data-k="new">Make a new test</button></div>
  ${ts.length?ts.map(t=>{const R1=d.boys.map(b=>result(t,b)),done=R1.filter(x=>x.ok).length,pcs=R1.map(x=>x.pc===null||x.pc===undefined?null:x.pc).filter(x=>x!==null),late=t.spec.date<d.today;
    return `<div class="c"><div class="r" style="margin:0;justify-content:space-between"><h2 style="margin:0">${esc(t.spec.title)}</h2><span><span class="tag ${t.closed?"":"g"}">${t.closed?"Closed":t.spec.date>d.today?"Coming up":t.spec.date===d.today?"Today":"Open"}</span> <span class="tag">${t.spec.how==="paper"?"On paper":"On the laptops"}</span></span></div>
    <p class="n">${nice(t.spec.date)} ${K} ${t.spec.les.length} lesson${t.spec.les.length>1?"s":""} ${K} ${t.spec.items.length} multiple choice${t.spec.ty.length?`, ${t.spec.ty.length} short answers`:""}${t.spec.wr.length?`, ${t.spec.wr.length} written`:""}${t.spec.study?t.spec.study.day?` ${K} class study time ${nice(t.spec.study.day)}`:` ${K} study button on`:""}</p>
    <p style="margin:6px 0"><b>${done} of ${d.boys.length}</b> ${t.spec.how==="paper"?"scores in":"boys finished"}${pcs.length?` ${K} class average <b>${Math.round(pcs.reduce((a,b)=>a+b)/pcs.length)}%</b>`:""}</p>
    ${late&&!t.closed&&t.spec.how==="laptop"&&done<d.boys.length?`<p class="n">A boy who missed it gets it at the start of his next class. To stop that, close the test or excuse him.</p>`:""}
    <div class="r"><button class="btn go" data-k="res" data-id="${t.id}">Scores</button><button class="btn" data-k="print" data-id="${t.id}">Print the test</button><button class="btn" data-k="edit" data-id="${t.id}">Change it</button><button class="btn" data-k="${t.closed?"open":"close"}" data-id="${t.id}">${t.closed?"Open it again":"Close the test"}</button><button class="btn warn" data-k="del" data-id="${t.id}">${T.arm===t.id?"Tap again to delete":"Delete"}</button></div></div>`}).join(""):`<div class="c"><p style="margin:0">No tests yet for ${T.g}th grade.</p></div>`}`}
const seg=(k,v,o)=>`<div class="seg">${o.map(x=>`<button data-k="set" data-f="${k}" data-v="${x[0]}" class="${String(v)===String(x[0])?"on":""}" aria-pressed="${String(v)===String(x[0])}">${x[1]}</button>`).join("")}</div>`;
function formView(){const f=T.f,d=T.d,fin=n=>d.boys.filter(b=>(b.done||[]).map(Number).includes(n)).length,pn=f.les.length?new Set(pool(f)).size:0,tn=f.les.length*4,ideas=f.les.length?wrIdeas(f):[];
  return `<h1>${f.id?"Change the test":"Make a test"}</h1><p class="n">${T.g}th grade</p><div class="g2"><div><div class="c"><h2>1. Which lessons?</h2>${PARTS.map(p=>{const ns=REAL.slice(p[1]-1,p[2]),all=ns.every(n=>f.les.includes(n));return `<div class="ph"><span>${p[0]}</span><button data-k="part" data-v="${ns.join(",")}">${all?"Take all off":"Pick all"}</button></div><div class="les">${ns.map(n=>`<label><input type="checkbox" data-k="les" data-n="${n}" ${f.les.includes(n)?"checked":""}><span>${API.dn(n)}. ${esc(title(n))}</span><em>${fin(n)} of ${d.boys.length} finished</em></label>`).join("")}</div>`}).join("")}</div></div>
  <div><div class="c"><h2>2. What kind of test?</h2><label class="fl" for="fT">Name of the test</label><input class="ti" id="fT" type="text" maxlength="70" value="${esc(f.title)}" placeholder="For example: Railroads and Big Business">
   <label class="fl">Multiple-choice questions</label>${seg("n",f.n,[[0,"None"],[10,"10"],[15,"15"],[20,"20"],[25,"25"],[30,"30"],[40,"40"],[50,"50"]])}
   <label class="fl">How hard?</label>${seg("diff",f.diff,[["reg","Regular"],["mix","Half and half"],["hard","Tricky"]])}<p class="n">${f.diff==="reg"?"Like the questions in the lessons.":f.diff==="hard"?"Like the checkpoints: every choice sounds possible.":"Half like the lessons, half like the checkpoints."}${f.les.length?pn<f.n?` These lessons have only ${pn} questions of this kind, so the test will have ${pn}.`:` ${pn} questions to choose from.`:""}</p>
   <label class="fl">Short answers (he types or writes a name, place, date or word)</label>${seg("ty",f.ty,[[0,"None"],[3,"3"],[5,"5"],[10,"10"]])}${f.les.length&&tn<f.ty?`<p class="n">These lessons have ${tn}.</p>`:""}
   <label class="fl">Written answers</label>${seg("wrn",f.wrn,[[0,"None"],[1,"1"],[2,"2"],[3,"3"]])}
   ${f.wrn?`<p class="n">Someone has to mark these by hand, using the scoring guide on the answer key. Only the principal can put in the points.</p>${Array.from({length:f.wrn},(_,i)=>`<label class="n" for="fW${i}">Question ${i+1}</label><textarea class="ti" id="fW${i}" data-w="${i}" rows="2" maxlength="300">${esc(f.wr[i])}</textarea>${ideas.length?`<select class="ti" data-k="idea" data-i="${i}" aria-label="Pick an idea" style="margin-top:4px"><option value="">Or pick an idea...</option>${ideas.map(x=>`<option>${esc(x)}</option>`).join("")}</select>`:""}`).join("")}<div class="r"><span>Points for each</span>${seg("wp",f.wp,[[5,"5"],[10,"10"],[20,"20"]])}</div>`:""}</div>
   <div class="c"><h2>3. When and how?</h2><label class="fl">Give it</label>${seg("how",f.how,[["laptop","On the laptops"],["paper","On paper"]])}
   <label class="fl" for="fD">Test date</label><input id="fD" type="date" value="${esc(f.date)}" min="${f.id?"":esc(d.today)}"><p class="n">${f.how==="laptop"?"On that day, the test opens by itself in place of the lesson when a boy signs in during class. A boy who is out gets it at his next class.":"You print it and give it out. Then you put in the scores here."}</p>
   <label class="fl">Study time</label>${seg("stu",f.stu,[["none","None"],["some","Study button"],["class","Class study time"]])}
   <p class="n">${f.stu==="none"?"The boys won't see anything ahead of time.":f.stu==="some"?"Until the test, boys see \u201cTest coming up\u201d and a Study button on their welcome screen and when they finish early. They get what to know from each lesson, plus practice questions that are not on the test.":"On the day you pick, every boy studies first. Then he goes on to his lesson or the test."}</p>
   ${f.stu==="class"?`<div class="r"><label>Day <input id="fS" type="date" value="${esc(f.sday)}"></label></div>${seg("min",f.min,[[10,"10 min"],[15,"15 min"],[20,"20 min"],[30,"30 min"],[45,"Whole class"]])}`:""}</div>
   <p class="err">${esc(T.err)}</p><div class="r"><button class="btn go" data-k="make">${f.items?"See the questions":"Pick the questions"}</button><button class="btn" data-k="list">Cancel</button></div></div></div>`}
function check(f){if(!f.title.trim())return "Give the test a name.";if(!f.les.length)return "Pick at least one lesson.";if(!f.date)return "Pick a date for the test.";if(!f.id&&f.date<T.d.today)return "That date has passed.";if(!f.n&&!f.ty&&!f.wrn)return "The test needs at least one question.";
  if(f.wrn&&f.wr.slice(0,f.wrn).some(x=>!x.trim()))return "Type each written question, or pick an idea.";if(f.stu==="class"&&!f.sday)return "Pick a day for class study time.";if(f.stu==="class"&&f.sday>f.date)return "The study day has to be on or before the test date.";if(f.stu==="class"&&f.how==="paper"&&f.sday===f.date)return "For a paper test, pick a study day before the test date.";return ""}
const qLine=(q,i)=>`<p>${i}. ${q.q}</p><div class="a">\u2713 ${q.o[0]}</div><div class="w">${q.o.slice(1).join(" "+K+" ")}</div>`;
function pickView(){const f=T.f;let i=0;
  return `<h1>${esc(f.title)}</h1><p class="n">${f.items.length} multiple choice, ${f.tyr.length} short answers, ${f.wrn} written ${K} ${f.how==="paper"?"on paper":"on the laptops"} ${K} ${nice(f.date)}. The right answer is marked. The boys see everything in mixed order.</p>
  <p class="err">${esc(T.err)}</p><div class="r"><button class="btn go" data-k="save">Save the test</button><button class="btn" data-k="back">Back</button><button class="btn" data-k="redo">Pick all new questions</button></div>
  <div class="c">${f.items.map((r,k)=>{const n=+r.split(".")[0];return `<div class="qrow"><div><span class="n">Lesson ${API.dn(n)}: ${esc(title(n))}${r.includes(".k.")?` <span class="tag o">Tricky</span>`:""}</span>${qLine(API.qOf(r),++i)}</div><div class="x"><button class="btn" data-k="sw" data-i="${k}">Swap</button><button class="btn" data-k="rm" data-i="${k}">Take off</button></div></div>`}).join("")}
  ${f.tyr.map((r,k)=>{const n=+r.split(".")[0],q=API.tyQ(r);return `<div class="qrow"><div><span class="n">Lesson ${API.dn(n)}: ${esc(title(n))} <span class="tag">Short answer</span></span><p>${++i}. ${q[0]}</p><div class="a">\u2713 ${esc(API.tyShow(q[1]))}</div></div><div class="x"><button class="btn" data-k="swt" data-i="${k}">Swap</button><button class="btn" data-k="rmt" data-i="${k}">Take off</button></div></div>`}).join("")}
  ${f.wr.slice(0,f.wrn).map(x=>`<div class="qrow"><div><span class="tag">Written, ${f.wp} points</span><p>${++i}. ${esc(x)}</p></div></div>`).join("")}</div>
  <div class="r"><button class="btn go" data-k="save">Save the test</button></div>`}
function resView(){const t=cur();if(!t)return listView();const d=T.d,pr=d.role==="principal",W=wrT(t),paper=t.spec.how==="paper",miss={};d.boys.forEach(b=>{const r=(b.tests||{})[t.id];if(r&&r.done)for(const n in r.miss||{})miss[n]=(miss[n]||0)+1});const top=Object.keys(miss).sort((a,b)=>miss[b]-miss[a]).slice(0,3);
  const rows=d.boys.map(b=>({b,x:result(t,b)})),pcs=rows.map(y=>y.x.pc).filter(x=>x!==null&&x!==undefined),wrote=rows.filter(y=>y.x.r.done&&t.spec.wr.length);
  return `<h1>${esc(t.spec.title)}</h1><p class="n">${T.g}th grade ${K} ${nice(t.spec.date)} ${K} worth ${auto(t)+W} points${W?` (${W} for writing)`:""}${pcs.length?` ${K} class average ${Math.round(pcs.reduce((a,b)=>a+b)/pcs.length)}%`:""}</p><p class="err">${esc(T.err)}</p>
  <div class="r noprint"><button class="btn" data-k="list">All tests</button><button class="btn" data-k="wprint">Print the scores</button></div>
  ${top.length?`<div class="c"><b>Hardest lessons for the class:</b> ${top.map(n=>`Lesson ${API.dn(+n)}, ${esc(title(+n))} (${miss[n]} boy${miss[n]>1?"s":""} missed something)`).join("; ")}.</div>`:""}
  <div class="c sc"><table><thead><tr><th>Boy</th><th>Where it stands</th><th>${paper?`Points (of ${auto(t)})`:"Questions"}</th>${W?`<th>Writing (of ${W})</th>`:""}<th>Score</th>${paper?"":"<th>Left the test</th>"}<th class="noprint"></th></tr></thead><tbody>${rows.map(({b,x})=>`<tr><td><b>${esc(b.name)}</b></td><td><span class="tag ${x.st==="Done"?"g":x.st==="Writing to mark"||x.st==="Started"?"o":""}">${x.st}</span></td>
   <td>${x.st==="Excused"?"":paper||(!x.r.done&&(x.m.p!==undefined||T.pp===b.id))?`<input type="number" min="0" max="${autoB(t,b)}" step="1" data-mk="p" data-s="${esc(b.id)}" value="${x.m.p===undefined?"":x.m.p}" aria-label="Points for ${esc(b.name)}">${autoB(t,b)!==auto(t)?` of ${autoB(t,b)}`:""}`:x.ok?`${x.p} of ${x.of}`:"\u2014"}</td>
   ${W?`<td>${x.st==="Excused"||!x.ok?"":pr?`<input type="number" min="0" max="${W}" step="1" data-mk="w" data-s="${esc(b.id)}" value="${x.m.w===undefined?"":x.m.w}" aria-label="Writing points for ${esc(b.name)}">`:x.m.w===undefined?"Principal marks this":x.m.w}</td>`:""}
   <td><b>${x.pc===null||x.pc===undefined?x.ap!==null&&x.ap!==undefined?`${x.ap}% without writing`:"\u2014":x.pc+"%"}</b></td>${paper?"":`<td>${x.r.leaves?x.r.leaves+"\u00d7":""}</td>`}<td class="noprint">${x.r.done?"":`<button class="btn" data-k="ex" data-s="${esc(b.id)}" data-v="${x.m.ex?0:1}">${x.m.ex?"Undo":"Excuse"}</button>`}${!paper&&!x.ok&&!x.m.ex?` <button class="btn" data-k="pp" data-s="${esc(b.id)}">Took it on paper</button>`:""}</td></tr>`).join("")}</tbody></table></div>
  ${wrote.length?`<h2>Written answers</h2>${wrote.map(({b,x})=>`<div class="c"><h2>${esc(b.name)}</h2>${t.spec.wr.map((q,i)=>`<p style="margin:0"><b>${esc(q)}</b></p><div class="wtx">${esc((x.r.w||{})[i]||"(nothing written)")}</div>`).join("")}</div>`).join("")}<div class="c"><h2>How to mark writing (${t.spec.wp} points each)</h2>${guide(t.spec.wp)}</div>`:""}`}
const guide=wp=>{const a=wp/5;return `<ul style="margin:0"><li><b>${2*a} points:</b> he answers the question and takes a clear side.</li><li><b>${2*a} points:</b> two true facts from the lessons (${a} each).</li><li><b>${a} point${a===1?"":"s"}:</b> he tells how the facts prove his answer.</li></ul><p class="n">Don't take off points for spelling or grammar.</p>`};

/* ---------- a printed test: two versions with the same questions in a different order ---------- */
const LET="ABCDEFGHIJKLMNOP";
function testPaper(t,v,b){return b?own(t,b,()=>testPaper1(t,v,b)):testPaper1(t,v)}
function testPaper1(t,v,b){const r=rng("t"+t.id+(b?b.id:v)),items=mix(b?API.tItems(t.spec):t.spec.items,r),ty=mix(b?(((b.tests||{})[t.id]||{}).ty||API.tTy(t.spec)):t.spec.ty,r),key=[],pts=items.length+ty.length;let i=0;
  const mc=items.map(x=>{const q=API.qOf(x),o=mix(q.o.map((_,j)=>j),r);key.push([++i,LET[o.indexOf(0)]]);const short=q.o.every(z=>z.length<34);return `<div class="pq0"><small>${title(+x.split(".")[0])}</small><b>${i}. ${q.q}</b><div class="ol ${short?"ol2":""}">${o.map((j,k)=>`<div>${LET[k]}. ${q.o[j]}</div>`).join("")}</div></div>`}).join("");
  const sh=ty.map(x=>{const q=API.tyQ(x);key.push([++i,API.tyShow(q[1])]);return `<div class="pq0"><b>${i}. ${q[0]}</b><div class="ln" style="width:60%"></div></div>`}).join("");
  const wr=t.spec.wr.map(x=>`<div class="pq0"><b>${++i}. ${esc(x)} (${t.spec.wp} points)</b>${"<div class='ln'></div>".repeat(t.spec.wp>10?14:10)}</div>`).join("");
  return {html:`<div class="ppr"><div class="ph1"><span>Name${b?": "+esc(b.name):""}</span><span>Date</span><span style="flex:.5;text-align:right">Version ${v}</span></div><h1>${esc(t.spec.title)}</h1><p class="sm">American History ${K} ${pts+wrT(t)} points</p>${mc?`<h2>Circle the letter of the best answer. (1 point each)</h2>${mc}`:""}${sh?`<h2>Write a short answer. (1 point each)</h2>${b&&b.lvl?`<div class="box">Word bank: ${mix(ty,r).map(x=>esc(API.tyShow(API.tyQ(x)[1]))).join(" &nbsp;/&nbsp; ")}</div>`:""}${sh}`:""}${wr?`<h2>Write in full sentences.</h2>${wr}`:""}</div>`,key}}
const keyHTML=(t,v,key,b)=>`<div class="ppr"><h1>Answer key${b?" for "+esc(b.name):", version "+v}</h1><p>${esc(t.spec.title)} ${K} ${T.g}th grade ${K} for the teacher and principal only</p><div style="columns:${key.some(k=>String(k[1]).length>2)?2:4};column-gap:28px">${key.map(k=>`<p style="margin:0 0 5px;break-inside:avoid"><b>${k[0]}.</b> ${esc(k[1])}</p>`).join("")}</div>${t.spec.wr.length?`<h2>How to mark the writing (${t.spec.wp} points each)</h2>${guide(t.spec.wp)}`:""}</div>`;
function printView(){const t=cur();if(!t)return listView();const w=T.prn||"A",A=testPaper(t,"A"),Bv=testPaper(t,"B"),mine=T.d.boys.filter(b=>b.lvl),bo=mine.find(b=>"b"+b.id===w||"k"+b.id===w),P1=bo&&testPaper(t,"A",bo);
  const h=bo?w[0]==="b"?P1.html:keyHTML(t,"A",P1.key,bo):w==="B"?Bv.html:w==="key"?keyHTML(t,"A",A.key)+`</div><div class="sheet1">`+keyHTML(t,"B",Bv.key):A.html,bt=x=>`<button class="btn ${w===x[0]?"go":""}" data-k="pv" data-v="${esc(x[0])}">${x[1]}</button>`;
  return `<div class="noprint"><h1>Print the test</h1><p class="n">Two versions have the same questions in a different order, so neighbors can't copy. The answer key has both.</p><div class="r">${[["A","Version A"],["B","Version B"],["key","Answer key"]].map(bt).join("")}<button class="btn go" data-k="wprint">Print this</button><button class="btn" data-k="list">All tests</button></div>
  ${mine.length?`<p class="n">These boys have their own test. It matches the one their laptop gives them, and nothing on it says so. Don't give them version A or B.</p>${mine.map(b=>`<div class="r">${bt(["b"+b.id,esc(b.name)+"'s test"])}${bt(["k"+b.id,"His answer key"])}</div>`).join("")}`:""}</div><div class="sheet1">${h}</div>`}
function draw(){if(PL)return;const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart;
  R().innerHTML=`<div class="dk">${bar("Testmaker",`<button data-k="g" data-v="7" class="${T.g==="7"?"on":""}">7th grade</button><button data-k="g" data-v="8" class="${T.g==="8"?"on":""}">8th grade</button>`)}<div class="wrap">${!T.d?`<p>${esc(T.err||"Loading...")}</p>`:T.view==="form"?formView():T.view==="pick"?pickView():T.view==="res"?resView():T.view==="print"?printView():(T.err?`<p class="err">${esc(T.err)}</p>`:"")+listView()}</div></div>`;
  if(id&&$(id)&&T.view==="form"){$(id).focus();try{$(id).setSelectionRange(ss,ss)}catch(e){}}}
async function send(a,s,v){if(T.busy)return false;T.busy=true;try{const d=await act(a,s,v);T.err=d.ok?"":d.message||(d.error==="principal"?"Only the principal can do that.":"That didn't work.");return d.ok?d:false}catch(e){T.err="Could not reach the school server.";return false}finally{T.busy=false}}
document.addEventListener("input",e=>{const f=T.f,t=e.target;if(!f||PL)return;if(t.id==="fT")f.title=t.value;else if(t.dataset.w!==undefined)f.wr[+t.dataset.w]=t.value});
document.addEventListener("change",async e=>{const t=e.target,f=T.f;if(PL)return;
  if(t.dataset.k==="les"){const n=+t.dataset.n;f.les=f.les.includes(n)?f.les.filter(x=>x!==n):f.les.concat(n);f.items=null;const y=scrollY;draw();scrollTo(0,y)}
  else if(t.dataset.k==="idea"&&t.value){f.wr[+t.dataset.i]=t.value;draw()}
  else if(t.id==="fD"){f.date=t.value}else if(t.id==="fS"){f.sday=t.value}
  else if(t.dataset.mk){const v=t.value.trim(),k={id:T.sel};k[t.dataset.mk]=v===""?null:Math.round(+v);const bb=T.d.boys.find(x=>x.id===t.dataset.s);if(t.dataset.mk==="p"&&bb&&+v>autoB(cur(),bb)){T.err=`His test is worth ${autoB(cur(),bb)} points.`;draw();return}await send("test_mark",t.dataset.s,k);const er=T.err,y=scrollY;await load();T.err=er;draw();scrollTo(0,y)}});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("button[data-k]");if(!b||PL&&b.dataset.k!=="home")return;const k=b.dataset.k,v=b.dataset.v,f=T.f,id=+b.dataset.id,top=()=>scrollTo(0,0),y=scrollY;
  if(k==="home"){location.href="teacher.html";return}if(k==="wprint"){window.print();return}
  if(k==="g"){T.g=v;T.d=null;T.view="list";T.f=null;T.sel=null;T.err="";draw();load();return}
  if(!T.d)return;T.err="";
  if(k==="new"){T.f=blank();T.view="form";top()}else if(k==="list"){T.view="list";T.f=null;top()}
  else if(k==="part"){const ns=v.split(",").map(Number),all=ns.every(n=>f.les.includes(n));f.les=all?f.les.filter(n=>!ns.includes(n)):[...new Set(f.les.concat(ns))];f.items=null;draw();scrollTo(0,y);return}
  else if(k==="set"){const x=b.dataset.f;f[x]=["n","ty","wrn","wp","min"].includes(x)?+v:v;if(["n","ty","diff"].includes(x))f.items=null;draw();scrollTo(0,y);return}
  else if(k==="make"){T.err=check(f);if(!T.err){if(!f.items)build(f);T.view="pick";top()}}
  else if(k==="back"){T.view="form";top()}else if(k==="redo")build(f);
  else if(k==="sw"||k==="swt"){if(!swap(f,+b.dataset.i,k==="swt"))T.err="There are no other questions of this kind in these lessons."}
  else if(k==="rm")f.items.splice(+b.dataset.i,1);else if(k==="rmt")f.tyr.splice(+b.dataset.i,1);
  else if(k==="save"){const d=await send("test_save",null,{id:f.id,spec:toSpec(f)});if(d){T.view="list";T.f=null;await load();top()}}
  else if(k==="edit"){T.f=fromSpec(T.d.tests.find(t=>t.id===id));T.view="form";top()}
  else if(k==="res"||k==="print"){T.sel=id;T.view=k==="res"?"res":"print";T.prn="A";T.pp=null;top()}
  else if(k==="close"||k==="open"){if(await send("test_"+k,null,{id}))await load()}
  else if(k==="del"){if(T.arm!==id){T.arm=id;setTimeout(()=>{if(T.arm===id){T.arm=null;if(T.view==="list")draw()}},6000)}else{T.arm=null;const ok=await send("test_del",null,{id}),er=T.err;await load();T.err=er}}
  else if(k==="ex"){await send("test_mark",b.dataset.s,{id:T.sel,ex:v==="1"?true:null});const er=T.err;await load();T.err=er}
  else if(k==="pp")T.pp=b.dataset.s;else if(k==="pv")T.prn=v;
  draw();if(["sw","swt","rm","rmt","ex","pp"].includes(k))scrollTo(0,y)});

/* ---------- a boy's lesson on paper (principal only) ---------- */
const PP={b:null,st:null,n:null,mode:"left",story:true,deep:true,view:"les",msg:"",right:"",dright:""};
function boyLesson(){const s=PP.st||{},done=(s.done||[]).map(Number),les=s.lessons||{};const ord=API.ORDER.filter(n=>!done.includes(n)),prog=ord.find(n=>les[n]);return prog||ord[0]||null}
function paperBuild(){ // goes through the lesson page by page and turns every activity into something he can do with a pencil
  const g=T.g,n=PP.n,lv=!!PP.b.lvl,saved=(PP.st.lessons||{})[n],keep=Math.random;Math.random=rng("p"+PP.b.id+n);
  try{API.lvl(lv);API.S.tr=PP.b.track||"core";API.S.seed=PP.b.name;API.load(n);API.S.view=g;const C=API.get(),{L,D,X,QUICK}=C,st=API.P(),use=saved&&!!saved.lv===lv&&saved.fv?saved:null;if(use)Object.assign(st,JSON.parse(JSON.stringify(use)));st.tr=PP.b.track||"core";if(lv)st.lv=1;
  const S=C.SCR,left=PP.mode==="left"&&!!use,from=left?Math.min(st.step||0,S.length-1):0,out=[],key=[],seen={},place=use?API.where(st.step||0):"";let q=0,qd=0,inDeep=false;
  const say=(no,a)=>key.push([no,a]);
  const mc=(t,o,right,note)=>{const m=mix(o.map((_,j)=>j)),no=++q,short=o.every(z=>API.kwTxt(z).length<34);say(no,LET[m.indexOf(right||0)]);return `<div class="pq0"><b>${no}. ${t}</b>${note?`<p class="sm">${note}</p>`:""}<div class="ol ${short?"ol2":""}">${m.map((j,k)=>`<div>${LET[k]}. ${o[j]}</div>`).join("")}</div></div>`};
  const three=o=>lv?o.slice(0,3):o;
  const matchP=(items,t,a)=>{const m=mix(items.map((_,j)=>j)),r=mix(items.map((_,j)=>j));return `<div class="pq0"><p>${t}</p><div class="two"><div>${m.map(j=>{const no=++q;say(no,LET[r.indexOf(j)]);return `<p>${no}. <span class="bl">&nbsp;</span>${items[j][0]}</p>`}).join("")}</div><div>${r.map((j,k)=>`<p>${LET[k]}. ${items[j][1]}</p>`).join("")}</div></div></div>`};
  const evid=i=>{if(seen["e"+i])return "";seen["e"+i]=1;const d=D[i];return `<div class="box"><h3 style="margin-top:0">The evidence: ${d.name}</h3>${API.byG(st,d,"setup").split("\n\n").map(p=>`<p>${p}</p>`).join("")}${d.stats&&d.stats.length?`<ul>${d.stats.map(s=>`<li><b>${s[0]}</b> ${s[1]}</li>`).join("")}</ul>`:""}${d.quote?`<p><b>${d.quote[0]}:</b> ${d.quote[1]}</p>`:""}${d.doc?`<p><b>${d.doc[0]}</b> ${d.doc[1]}<br>${d.doc[2]}</p>`:""}<p><b>Facts</b></p>${d.ev.concat(g==="8"?d.ev8||[]:[]).map((e,k)=>`<p>Fact ${k+1}. ${e}</p>`).join("")}</div>`};
  const caseP=b=>{const cs=API.CS(n);
   if(/^r\d$/.test(b.id)){const i=+b.id[1],d=D[i],c=cs.c[i],pk=st.ans["c"+i],ex=c.map(x=>Array.isArray(x)?x[0]:x).slice(0,lv?3:4),m=mix(ex.map((_,j)=>j)),no=++q;let h="";
     if(pk===undefined)h+=`<div class="pq0"><b>Make your decision. Circle one. (There is no wrong choice.)</b><div class="ol">${d.ch.map(x=>`<div>\u25cb ${x}</div>`).join("")}</div></div>`;else h+=`<p><b>Your decision:</b> ${d.ch[pk]}</p>`;
     h+=`<div class="pq0"><b>${no}. Which is the strongest reason for the choice you made?</b><div class="ol">${m.map((j,k)=>`<div>${LET[k]}. ${ex[j]}</div>`).join("")}</div></div>`;const ch=pk===undefined?d.ch.map((_,k)=>k):[pk];say(no,ch.map(k=>(ch.length>1?`if he chose \u201c${API.kwTxt(d.ch[k])}\u201d: `:"")+LET[m.indexOf(k)]).join("; "));
     if(!lv){const n2=++q;h+=`<div class="pq0"><b>${n2}. Which fact in the evidence box proves that reason? Write its number.</b> Fact <span class="bl">&nbsp;</span></div>`;say(n2,ch.map(k=>(ch.length>1?`if he chose \u201c${API.kwTxt(d.ch[k])}\u201d: `:"")+"Fact "+(c[k][1]+1)).join("; "))}
     if(!lv&&(g==="8"||st.tr==="ch")){ // the other side's best argument, as on the laptop
       const a=st.a["cs"+b.id]||{},n3=++q;let x=a.p===pk?a.x:undefined;if(pk!==undefined&&x===undefined)x=API.caseOther(st,b,pk);
       h+=x!==undefined?`<div class="pq0"><b>${n3}. Another boy chose \u201c${d.ch[x]}.\u201d Which reason above is his best argument? Write its letter.</b> <span class="bl">&nbsp;</span></div>`:`<div class="pq0"><b>${n3}. Another boy chose something else. Pick one of the choices you did not make and put a star beside it. Which reason above is his best argument? Write its letter.</b> <span class="bl">&nbsp;</span></div>`;
       say(n3,x!==undefined?LET[m.indexOf(x)]:d.ch.map((_,k)=>`if he starred \u201c${API.kwTxt(d.ch[k])}\u201d: `+LET[m.indexOf(k)]).join("; "))}
     return evid(i)+h}
   if(b.id==="v"){const pk=st.ans.vs,k0=lv?2:3,all=mix([0,1].flatMap(s=>cs.f[s].slice(0,k0).map(t=>[t,s]))),no=++q;let h=pk===undefined?`<div class="pq0"><b>${L.verdict.q} Circle your side.</b><div class="ol">${L.verdict.sides.map(x=>`<div>\u25cb ${x}</div>`).join("")}</div></div>`:`<p><b>${L.verdict.q}</b> Your side: ${L.verdict.sides[pk]}</p>`;
     h+=`<div class="pq0"><b>${no}. Which ${k0===2?"two":"three"} facts support your side? Write the letters.</b> <span class="bl" style="min-width:90px">&nbsp;</span><div class="ol">${all.map((x,k)=>`<div>${LET[k]}. ${x[0]}</div>`).join("")}</div></div>`;const S2=pk===undefined?[0,1]:[pk];say(no,S2.map(s=>(S2.length>1?`${L.verdict.sides[s]}: `:"")+all.map((x,k)=>x[1]===s?LET[k]:"").filter(Boolean).join(", ")).join("; ")+" (all must be right)");
     return h+(lv?"":mc("Which conclusion does today's evidence support best?",cs.j))}
   if(b.id==="dd"){if(lv)return mc("Which sentence sums up today's lesson best?",cs.j.slice(0,3));const x=cs["d"+g];return mc(x[0],x.slice(1))}
   const V=(window.HIST_DIVE||{})[n],k4=lv?4:5;if(!V)return "";
   if(b.id==="d2")return V.c.map(x=>mc(x[0],x.slice(1,k4))).join("");
   if(b.id==="d3"){const k0=lv?2:3,all=mix(V.f.slice(0,k0).map(t=>[t,1]).concat(V.t.slice(0,k0).map(t=>[t,0]))),no=++q;say(no,all.map((x,k)=>x[1]?LET[k]:"").filter(Boolean).join(", ")+" (all must be right)");
     return `<div class="pq0"><b>${no}. ${k0===2?"Two":"Three"} of these ${k0*2} claims are false. Write their letters.</b> <span class="bl" style="min-width:90px">&nbsp;</span><div class="ol">${all.map((x,k)=>`<div>${LET[k]}. ${x[0]}</div>`).join("")}</div></div>`+V.p.map(x=>mc(x[0],x.slice(1,k4))).join("")}
   return ""};
  const one=b=>{switch(b.t){
   case "story":return PP.story||!left?`<h2>${left?"The story (to look back at)":"The story"}</h2>${API.storyOf(st).map(p=>{let h="",t=p;if(t.startsWith("#")){const i=t.indexOf("\n");h=`<h3>${t.slice(1,i)}</h3>`;t=t.slice(i+1)}return h+t.split("\n\n").map(x=>`<p>${x}</p>`).join("")}).join("")}`:"";
   case "words":return `<div class="box"><h3 style="margin-top:0">Words to know</h3>${L.words.map(w=>`<p><b>${w[0]}:</b> ${w[1]}</p>`).join("")}</div>`;
   case "psrc":{const P=L.source;return `<div class="box"><p>${P["intro"+g]||P.intro}</p>${(P["items"+g]||P.items).map(x=>`<p><b>${x.src}</b></p><p>${x.text}</p>`).join("")}${(P["gloss"+g]||P.gloss)?`<p class="sm">${P["gloss"+g]||P.gloss}</p>`:""}</div>`}
   case "quick":return mc(QUICK.q,QUICK.o);
   case "tap":return mc(b.cfg.q,b.cfg.o);
   case "paper":return mc(`${b.cfg.paper}, ${b.cfg.date}. ${b.cfg.q}`,b.cfg.o);
   case "map":return mc(X.map.q,X.map.spots.map(s=>s[2]),X.map.correct);
   case "evidence":return evid(b.i);
   case "mc":{const d=D[b.d],m=st.mc[b.d];return evid(b.d)+m.slots.map((qi,s)=>left&&m.done[s]?"":mc(d.mc[qi].q,three(d.mc[qi].o))).join("")}
   case "rq":{const d=D[b.d];return `<div class="box"><h3 style="margin-top:0">What really happened: ${d.ht}</h3>${API.byG(st,d,"real").split("\n\n").map(p=>`<p>${p}</p>`).join("")}</div>${mc(d.rq.q,three(d.rq.o))}`}
   case "sort":{const c=API.cut(st,b,b.cfg(st.g));return `<div class="pq0"><p><b>Write A or B beside each one.</b> A = ${c.sides[0]}. B = ${c.sides[1]}.</p>${mix(c.cards.map((_,j)=>j)).map(j=>{const no=++q;say(no,"AB"[c.cards[j][1]]);return `<p>${no}. <span class="bl">&nbsp;</span>${c.cards[j][0]}</p>`}).join("")}</div>`}
   case "match":{const c=b.cfg(st.g);if(c.book)return `<div class="box"><h3 style="margin-top:0">Codebook</h3><div style="columns:3">${c.items.concat(X.code.decoys).slice().sort((x,y)=>x[0]-y[0]).map(x=>`<div>${x[0]} = ${x[1]}</div>`).join("")}</div></div><p><b>Find each number in the codebook and write what it means.</b></p>${c.items.map(x=>{const no=++q;say(no,API.kwTxt(x[1]));return `<div class="pq0">${no}. <b>${x[0]}</b> <span class="bl" style="min-width:220px">&nbsp;</span></div>`}).join("")}`;
     return matchP(c.items,`<b>${b.id==="vocab"?"Write the letter of the meaning beside each word.":b.id==="cause"?"Write the letter of the effect beside its cause.":"Write the letter of the match."}</b>`)}
   case "order":{const it=b.cfg(st.g).items,m=mix(it.map((_,j)=>j));return `<div class="pq0"><p><b>Number these from 1 (first) to ${it.length} (last).</b></p>${m.map(j=>{const no=++q;say(no,String(j+1));return `<p>${no}. <span class="bl">&nbsp;</span>${it[j]}</p>`}).join("")}</div>`}
   case "fix":{const d=D[b.d];API.B.fix.r(st,b);const it=st.a["fx"+b.d].it,w=it.map((x,i)=>x[1]?i:-1).filter(i=>i>=0),no=++q;say(no,w.map(i=>i+1).join(" and "));return evid(b.d)+`<div class="pq0"><b>${no}. ${w.length===1?"One of these notes is":"Two of these four notes are"} wrong. Circle the number${w.length===1?"":"s"} of the wrong note${w.length===1?"":"s"}.</b>${it.map((x,i)=>`<p>&nbsp;${i+1}. ${d.mc[x[0]].q} <b>${d.mc[x[0]].o[x[1]]}</b></p>`).join("")}</div>`}
   case "back":{API.B.back.r(st,b);const l=st.a.bk.q.map((x,s)=>[API.backQ(x),s,x[0]]).filter(x=>x[0]&&!(left&&(st.a["bk"+x[1]]||{}).ok));return l.length?`<p><b>From lessons you already finished:</b></p>`+l.map(x=>mc(x[0].q,x[0].o,0,API.lname(x[2]))).join(""):""}
   case "views":{const V=(window.HIST_DIVE||{})[n];return V?`<div class="box">${V.v.map(x=>`<p><b>${x[0]}</b></p><p>\u201c${x[1]}\u201d</p>`).join("")}<p class="sm">These two people are made up for this lesson. What they say fits the facts of the time.</p></div>`:""}
   case "cloze":{const it=API.clozeItems(st.g);if(!it.length)return "";return `<div class="pq0"><p><b>Fill the gaps. Use each answer once:</b> ${mix(it.map(x=>x[1])).join(" &nbsp;/&nbsp; ")}</p>${it.map(x=>{const no=++q;say(no,x[1]);return `<p>${no}. ${esc(x[0])}<span class="bl" style="min-width:110px">&nbsp;</span>${esc(x[2])}</p>`}).join("")}</div>`}
   case "doc":case "plain":return b.doc?`<div class="box"><p><b>${b.doc[0]}</b> ${b.doc[1]}</p><p>${b.doc[2]}</p></div>`:"";
   case "codeintro":return `<p>${b.text}</p>`;
   case "case":return caseP(b);
   case "short":return `<div class="pq0"><p><b>Write a short answer.</b></p></div>${lv?`<div class="box">Word bank: ${mix(API.CS(n).t).map(x=>esc(API.tyShow(x[1]))).join(" &nbsp;/&nbsp; ")}</div>`:""}${API.shortQ(st).map(x=>{const no=++q;say(no,API.tyShow(x[1]));return `<div class="pq0"><b>${no}. ${x[0]}</b><div class="ln" style="width:60%"></div></div>`}).join("")}`;
   case "source":{const dd=L.deep[g];return `<div class="box"><p><b>${dd.src}</b></p><p>${dd.text}</p></div>`}
   case "dmc":return L.deep[g].mc.map(x=>mc(x.q,three(x.o))).join("");
   case "tq":case "tfix":{if(seen.tq)return "";seen.tq=1;return cpQ()}
   default:return ""}};
  const cpQ=()=>{const T1=st.a.tst,refs=API.tst(st).q;return refs.map((r,s)=>left&&T1&&T1.p[s]!==undefined?"":(x=>x?mc(x.q,x.o):"")(API.qOf(r))).join("")};
  S.forEach((sc,i)=>{if(sc.done||sc.fix||sc.tr||i<from)return;const deep=sc.step===5&&!API.isTest(n);if(deep&&!PP.deep)return;const q0=q;const bl=(sc.L||[]).concat(sc.R||[]).filter(b=>!b.g||b.g===g),
    body=bl.map(b=>{const work=!["story","words","evidence","psrc","doc","plain","codeintro","source"].includes(b.t);if(left&&i===from&&work&&!["rq"].includes(b.t)&&API.B[b.t].done(st,b))return "";return one(b)}).join("");
    if(deep)qd+=q-q0;if(!body)return;const h=typeof sc.h==="function"?sc.h():sc.h;if(deep&&!inDeep){inDeep=true;out.push(`<h2>Deep Dive</h2><p class="sm">This part can only help your grade.</p>`)}out.push(sc.hero?body:`<h2>${h}</h2>${body}`)});
  if(left&&from>0&&PP.story&&!API.isTest(n))out.push(`<div class="pg"></div>${one({t:"story"})}`);
  return {html:out.join(""),key,q:q-qd,qd,title:L.title,place,left:left&&from>0}}finally{Math.random=keep;API.S.seed=""}}
function drawPaper(){const b=PP.b;if(!b){R().innerHTML=`<div class="dk">${bar("Lesson on paper")}<div class="wrap"><p>${esc(T.err||"Loading...")}</p></div></div>`;return}
  if(!PP.n){R().innerHTML=`<div class="dk">${bar("Lesson on paper")}<div class="wrap"><h1>${esc(b.name)}</h1><p>He has finished every lesson.</p></div></div>`;return}
  let P1;try{P1=paperBuild()}catch(e){console.error(e);R().innerHTML=`<div class="dk">${bar("Lesson on paper")}<div class="wrap"><p class="err">This lesson could not be printed. ${esc(e.message)}</p></div></div>`;return}
  const started=!!((PP.st.lessons||{})[PP.n]&&((PP.st.lessons||{})[PP.n]).fv),ln=API.lname(PP.n);
  const head=`<div class="ph1"><span>Name: ${esc(b.name)}</span><span style="text-align:right">Date</span></div>`;
  R().innerHTML=`<div class="dk">${bar("Lesson on paper")}<div class="wrap"><div class="noprint"><h1>${esc(b.name)}</h1><div class="c" style="border:2px solid #1f3b73"><p class="n" style="margin:0">Where he is up to</p><p style="margin:2px 0 0;font-size:20px"><b>${ln}: ${esc(P1.title.replace(/^Checkpoint: /,""))}</b></p><p style="margin:4px 0 0">${started?P1.place?`He stopped at: <b>${esc(P1.place)}</b>`:"He has started it.":"He hasn't started this lesson yet."}</p></div>
   ${started?`<div class="r"><button class="btn ${PP.mode==="left"?"go":""}" data-pp="left">Only what's left</button><button class="btn ${PP.mode==="all"?"go":""}" data-pp="all">The whole lesson</button>${PP.mode==="left"&&P1.left&&!API.isTest(PP.n)?`<label><input type="checkbox" id="ppS" ${PP.story?"checked":""}> Add the story to look back at</label>`:""}</div>`:""}
   ${API.isTest(PP.n)?"":`<div class="r"><label><input type="checkbox" id="ppD" ${PP.deep?"checked":""}> Add the Deep Dive (all three rounds)</label></div>`}
   <div class="r"><button class="btn ${PP.view==="les"?"go":""}" data-pp="v-les">Lesson pages</button><button class="btn ${PP.view==="key"?"go":""}" data-pp="v-key">Answer key</button><button class="btn go" data-pp="print">Print this</button></div>
   <p class="n">\u201cLesson pages\u201d is what you print for him. Nothing on them says what group or level he is in. The answer key matches these pages.</p>
   <div class="c"><h2>When he hands it in</h2><p style="margin:0 0 8px">Check it with the key and put in how many he got right.${P1.qd?` The Deep Dive is questions ${P1.q+1} to ${P1.q+P1.qd}. Leave it blank if he didn't do it. It can raise his grade, never lower it.`:""} The program turns this into a lesson grade by the same rule as the laptop, so 7 out of 10 comes to about 85%${API.isTest(PP.n)?" on a lesson. A checkpoint is a plain percent":""}. Then he starts the next lesson at his next class. If he is signed in now, he will be signed out.</p>
   <div class="r"><label>Right <input type="number" id="ppR" min="0" max="${P1.q}" value="${esc(PP.right)}"></label><b>out of ${P1.q}</b>${P1.qd?`<label>Deep Dive <input type="number" id="ppX" min="0" max="${P1.qd}" value="${esc(PP.dright)}"></label><b>out of ${P1.qd}</b>`:""}<button class="btn go" data-pp="done">Mark it done for ${esc(b.name)}</button></div><p class="err">${esc(PP.msg)}</p></div></div>
   <div class="sheet1">${PP.view==="key"?`<div class="ppr"><h1>Answer key</h1><p>${esc(b.name)} ${K} ${ln}: ${esc(P1.title.replace(/^Checkpoint: /,""))} ${K} ${P1.q} points${P1.qd?`, and ${P1.qd} for the Deep Dive`:""} ${K} for adults only</p><div style="columns:${P1.key.some(x=>x[1].length>30)?2:4};column-gap:26px">${P1.key.map(x=>`<p style="margin:0 0 5px;break-inside:avoid"><b>${x[0]}.</b> ${esc(x[1])}</p>`).join("")}</div></div>`
    :`<div class="ppr">${head}<h1>${esc(P1.title.replace(/^Checkpoint: /,""))}</h1><p class="sm">American History ${K} ${ln}. Use the reading on these pages to answer. Circle the letter of the best answer unless it says something else.</p>${P1.html}</div>`}</div></div></div>`;
  PP.of=P1.q;PP.dof=P1.qd}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("button[data-pp]");if(!b||!PL)return;const k=b.dataset.pp;PP.msg="";if($("ppR"))PP.right=$("ppR").value;if($("ppX"))PP.dright=$("ppX").value;
  if(k==="print"){window.print();return}if(k==="left"||k==="all"){PP.mode=k;PP.right=PP.dright=""}else if(k.startsWith("v-"))PP.view=k.slice(2);
  else if(k==="done"){const v=PP.right.trim();if(!/^\d+$/.test(v)||+v>PP.of){PP.msg=`Put in how many he got right, from 0 to ${PP.of}.`;drawPaper();return}
    const dv=PP.dof?PP.dright.trim():"";if(dv&&(!/^\d+$/.test(dv)||+dv>PP.dof)){PP.msg=`For the Deep Dive, put in a number from 0 to ${PP.dof}, or leave it blank.`;drawPaper();return}
    const ln=API.lname(PP.n),d=await send("paper_done",PP.b.id,{lesson:PP.n,right:+v,of:PP.of,dright:dv?+dv:null,dof:dv?PP.dof:null,whole:PP.mode==="all"||!((PP.st.lessons||{})[PP.n]||{}).fv});if(d){await openBoy();PP.right=PP.dright="";PP.mode="left";PP.view="les";PP.msg=`${ln} is marked done: ${d.final}%. This is his next one, if you need it. Wrong boy? Open him on the teacher page and press Undo.`}else PP.msg=T.err}
  drawPaper()});
document.addEventListener("change",e=>{if(e.target.id==="ppS"){PP.story=e.target.checked;drawPaper()}if(e.target.id==="ppD"){PP.deep=e.target.checked;PP.right=$("ppR")?$("ppR").value:"";drawPaper()}});
async function openBoy(d0){try{const d=d0||await rpc("t_data",{p_pass:T.pass,p_grade:T.g}),b=(d.students||[]).find(x=>x.id===PL),s=await rpc("t_student",{p_pass:T.pass,p_student:PL});if(!b||!s||!s.ok){T.err="That boy isn't on this class list.";PP.b=null}else{PP.b={...b,lvl:b.grp==="r56"};PP.st=s.state||{};PP.n=boyLesson()}}catch(e){T.err="Could not reach the school server."}drawPaper()}
function start(p,d){T.pass=p;T.role=d.role;if(PL){if(d.role!=="principal"){T.err="Only the principal can print a boy's lesson.";drawPaper();return}openBoy(d)}else{draw();load()}}
const saved=(()=>{try{return sessionStorage.getItem("hist_tp")||""}catch(e){return ""}})();
const no=m=>{R().innerHTML=`<div class="dk">${bar(PL?"Lesson on paper":"Testmaker")}<div class="wrap"><p>${m}</p><button class="btn go" data-k="home">Go to the teacher page</button></div></div>`};
if(!saved)no("Sign in on the teacher page first, then open this again.");
else rpc("t_data",{p_pass:saved,p_grade:T.g}).then(d=>{if(d&&d.ok)start(saved,d);else no("Sign in on the teacher page again.")}).catch(()=>no("Could not reach the school server."));
window.HIST_DESK={T,PP,build,blank,testPaper,paperBuild,draw,drawPaper,toSpec};
})();
