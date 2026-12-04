// Investor Academy - Analyst Level (loads before the main script).
// Pages: analyst, alesson, mystery, terminal. All progress lives in S.analyst, saved with the rest of the student data.
// No new Supabase tables are needed.

var LIBCOL = "";        // Library collection filter
var MC = {};            // Finnhub metric/profile cache (memory only)

const COL_DESC = {
  "Israeli Innovators": "Companies founded or built in Israel, from cybersecurity to chips to medicine.",
  "Global Giants": "Big companies from outside the U.S. that trade on American exchanges. Watch for country and currency risk.",
  "Century Club": "Companies more than 100 years old. How did they survive wars, depressions and new technology?",
  "Comeback Stories": "Companies that crashed, nearly failed, or reinvented themselves. Some came back; some are still trying.",
  "Hidden Champions": "Quiet leaders that dominate a small niche most people never think about.",
  "Boring but Brilliant": "Simple, steady businesses that have rewarded patient owners for decades.",
  "Picks and Shovels": "Companies that sell the tools behind big trends like AI, the cloud and electricity demand.",
  "Disruptors": "Young, risky companies chasing big new ideas. Many have little or no profit yet.",
  "Everyday Brands": "Brands you see in stores, restaurants and apps.",
  "Energy and Materials": "Oil, gas, metals, fertilizer and power. Profits swing with world prices.",
  "Transportation and Machines": "Planes, trucks, ships, tractors and the companies that move the world's goods.",
  "Health and Science": "Medical devices, medicines, hospitals and lab science.",
  "Money and Finance": "Banks, brokers, payment companies and the firms that manage investors' money."
};

const TERM_GENERIC_Q = [
  "Look at the margins in the Key Numbers. Is this company's net margin high or low for its industry? What does that tell you about its business?",
  "Look at debt-to-equity and the current ratio. Is this company financially safe for the kind of business it is? Explain.",
  "Look at the P/E ratio and revenue growth. Are investors expecting fast growth or slow growth? Do you agree with them?"
];
const TERM_GENERIC_V = "Based on the numbers and the story, would you buy, hold or avoid this stock? Defend your answer with at least two facts from this Terminal.";

window.ANALYST_BADGES = [
  ["an-first","🧠","Analyst Rookie","Finish your first Analyst lesson",()=>aDone()>=1],
  ["an-mod1","📑","Statement Reader","Finish all of Module 1",()=>{const M=(window.ANALYST_MODULES||[])[0];return !!M&&aDone()>=M.lessons.length}],
  ["an-boss","⚔️","Boss Slayer","Answer 5 Boss Questions",()=>Object.values(A().lessons).filter(x=>x.bossDone).length>=5],
  ["an-myst","🕵️","Mystery Solver","Get 4/4 on the Mystery Company challenge",()=>Object.values(A().mystery).some(x=>x.score===4)],
  ["an-term1","📟","Terminal Operator","Complete 5 Terminal briefings",()=>Object.values(A().term).filter(x=>x.d).length>=5],
  ["an-term2","🛰️","Senior Analyst","Complete 25 Terminal briefings",()=>Object.values(A().term).filter(x=>x.d).length>=25],
  ["an-global","🌍","Global Thinker","Brief 3 companies from Global Giants",()=>Object.keys(A().term).filter(t=>A().term[t].d&&(COMAP[t]||{}).col==="Global Giants").length>=3],
  ["an-history","🏛️","Historian","Brief 3 Century Club companies",()=>Object.keys(A().term).filter(t=>A().term[t].d&&(COMAP[t]||{}).col==="Century Club").length>=3]
];

function A(){if(!S.analyst)S.analyst={lessons:{},mystery:{},term:{},plog:{}};const a=S.analyst;a.lessons=a.lessons||{};a.mystery=a.mystery||{};a.term=a.term||{};a.plog=a.plog||{};return a;}
function aDone(){return Object.values(A().lessons).filter(x=>x.done).length;}
function aMods(){return window.ANALYST_MODULES||[];}
function aLessonById(id){for(const M of aMods()){const i=M.lessons.findIndex(l=>l.id===id);if(i>=0)return{M,L:M.lessons[i],i};}return null;}
function aUnlocked(M,i){return i===0||!!(A().lessons[M.lessons[i-1].id]||{}).done;}

/* ---------- styles ---------- */
document.head.insertAdjacentHTML("beforeend",`<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&display=swap" rel="stylesheet"><style>
@media(max-width:1440px){#top #nav a{padding:.4em .42em;font-size:.88rem}body #top .brand{font-size:1rem}body #top{gap:10px}}
.an-hero{background:var(--ink);color:#f3eedf;border-radius:14px;padding:18px 20px}
.an-hero h1{color:#fff;margin:0}.an-hero p{margin:.4em 0 0;color:#cfd8cf}
.an-step{display:flex;gap:6px;margin:8px 0 12px}.an-step span{flex:1;height:7px;border-radius:9px;background:var(--line)}.an-step span.on{background:var(--accent)}
.an-ls{display:flex;gap:10px;align-items:center;padding:.6em .7em;border-radius:10px;border:1.5px solid var(--line);background:#fff;margin:6px 0;cursor:pointer}
.an-ls.lock{opacity:.5;cursor:not-allowed}.an-ls b{flex:1}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.chip{background:#fff;color:var(--ink);border:1.5px solid var(--line);border-radius:99px;padding:.25em .75em;font-size:.86rem;font-weight:700}
.chip.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.term{background:#0d1210;color:#d8e6dc;border-radius:12px;padding:14px 16px;font-family:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;font-size:.92rem}
.term h2,.term h3{font-family:"IBM Plex Mono",ui-monospace,monospace;color:#f2a93b;text-transform:uppercase;letter-spacing:.06em;font-size:.95rem;margin:14px 0 6px}
.term .tk{font-size:1.6rem;font-weight:600;color:#fff}.term .amb{color:#f2a93b}.term .dim{color:#7f9488;font-size:.8rem}
.term .tup{color:#46d27a}.term .tdn{color:#ff6b5b}
.term .kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px 14px}
.term .kv div{border-bottom:1px dashed #24332b;padding:4px 0}.term .kv b{display:block;color:#fff;font-size:1.05rem}
.term .tl{border-left:2px solid #f2a93b;margin-left:6px;padding-left:12px}.term .tl p{margin:.35em 0}.term .tl .yr{color:#f2a93b;font-weight:600;margin-right:8px}
.term .box{border:1px solid #24332b;border-radius:8px;padding:8px 10px;margin:6px 0}
.term a{color:#7fd1ff}
.term textarea{background:#131b17;color:#e8f1ea;border-color:#24332b;font-family:var(--fb)}
.tbar{display:flex;gap:6px;flex-wrap:wrap}.tbar span{background:#18231d;border:1px solid #24332b;border-radius:6px;padding:2px 8px}
</style>`);

/* ---------- Analyst home ---------- */
function pAnalyst(m){const a=A();const mods=aMods();const tdone=Object.values(a.term).filter(x=>x.d).length;
 const profiles=Object.keys(window.TERMINAL||{}).filter(t=>COMAP[t]);
 m.innerHTML=`<div class="wrap"><div class="an-hero"><h1>🧠 Analyst Level</h1><p>Harder lessons, real company numbers and the Company Terminal. This is how professional analysts study businesses.</p></div>
 <div class="grid g2" style="margin-top:14px">
 <div class="grid" style="align-content:start">${mods.map(M=>{const done=M.lessons.filter(l=>(a.lessons[l.id]||{}).done).length;return`<div class="card"><div class="row"><h2 class="sp" style="margin:0">Module ${esc(M.id.replace("A",""))}: ${esc(M.title)}</h2><span class="pill">${done} / ${M.lessons.length}</span></div><p class="muted">${esc(M.summary)}</p>
  ${M.lessons.map((l,i)=>{const st=a.lessons[l.id]||{};const un=aUnlocked(M,i);return`<div class="an-ls ${un?"":"lock"}" ${un?`onclick="go('alesson','${l.id}')"`:""}><span>${st.done?"✅":un?"▶️":"🔒"}</span><b>${i+1}. ${esc(l.title)}</b><span class="muted">${st.quizDone?`Quiz ${st.score}/${l.quiz.length}`:""}</span></div>`;}).join("")}
  ${M.challenge?`<div class="an-ls ${done===M.lessons.length?"":"lock"}" ${done===M.lessons.length?`onclick="go('mystery','${M.id}')"`:""}><span>${(a.mystery[M.id]||{}).done?"✅":done===M.lessons.length?"🕵️":"🔒"}</span><b>${esc(M.challenge.title)}</b><span class="muted">${(a.mystery[M.id]||{}).done?`${a.mystery[M.id].score}/4`:"Unlocks after all lessons"}</span></div>`:""}</div>`;}).join("")}
  <div class="card"><h3>Coming next</h3><p class="muted" style="margin:0">Module 3: Reading the economy (interest rates, inflation, oil and how they move stocks). New Terminal histories are added in batches.</p></div></div>
 <div class="grid" style="align-content:start">
  <div class="card"><div class="row"><h2 class="sp" style="margin:0">📟 Company Terminal</h2><span class="pill">${tdone} briefings</span></div>
  <p class="muted">Every company has a Terminal page with live key numbers. These companies also have a full history from their founding:</p>
  <div class="chips">${profiles.map(t=>`<button class="chip ${(a.term[t]||{}).d?"on":""}" onclick="go('terminal','${t}')">${t}</button>`).join("")}</div>
  <p class="muted" style="margin:0">Finish a briefing (answer the analyst questions and give a verdict) for +30 XP.</p></div>
  <div class="card"><h2>🗂️ Collections</h2><p class="muted">Explore the 300 new companies by theme.</p><div class="chips">${Object.keys(COL_DESC).map(c=>`<button class="chip" onclick="LIBCOL='${c}';go('library')">${esc(c)}</button>`).join("")}</div></div>
 </div></div></div>`;}

/* ---------- Lesson player ---------- */
const AN_STEPS=["Read","Quiz","Boss Question","Journal"];
function pALesson(m){const f=aLessonById(pageArg);if(!f)return go("analyst");const {M,L,i}=f;if(!aUnlocked(M,i))return go("analyst");
 const st=A().lessons[L.id]=A().lessons[L.id]||{step:0,qa:{}};st.qa=st.qa||{};
 const bar=`<div class="an-step">${AN_STEPS.map((x,k)=>`<span class="${k<=st.step||st.done?"on":""}" title="${x}"></span>`).join("")}</div>`;
 const head=`<button class="ghost small" onclick="go('analyst')">◀ Analyst Level</button><div class="card" style="margin-top:10px"><div class="row"><span class="pill">Lesson ${i+1} of ${M.lessons.length}</span><span class="muted sp">${AN_STEPS[Math.min(st.step,3)]}${st.done?" · finished "+st.done:""}</span></div><h1 style="margin:.3em 0">${esc(L.title)}</h1><p class="muted" style="margin:0">🎯 ${esc(L.objective)}</p>${bar}`;
 let body="";
 if(st.step===0){body=`${L.sections.map(s=>`<h3>${esc(s.heading)}</h3><p>${esc(s.text)}</p>`).join("")}
  <div class="fb ok"><b>Worked example: ${esc(((M.practiceCompany||{}).name||"Pretzel Works").replace(/ (Inc|Co)\.$/,""))}</b><br>${esc(L.workedExample)}</div>
  <h3 style="margin-top:12px">Words to know</h3>${L.terms.map(t=>`<p style="margin:.25em 0"><b>${esc(t.term)}:</b> ${esc(t.def)}</p>`).join("")}
  <button id="anx" style="margin-top:10px">I've read it: go to the quiz ▶</button>`;}
 else if(st.step===1){const done=!!st.quizDone;body=`<h2>📝 Quiz</h2>${L.quiz.map((q,k)=>`<p><b>${k+1}. ${esc(q.q)}</b></p>${q.options.map((o,j)=>{let c="";if(done)c=j===q.answer?"right":st.qa[k]===j?"wrong":"";else if(st.qa[k]===j)c="sel";return`<button class="choice ${c}" data-q="${k}" data-o="${j}" ${done?"disabled":""}>${esc(o)}</button>`}).join("")}${done?`<p class="fb ${st.qa[k]===q.answer?"ok":"no"}">${esc(q.explain)}</p>`:""}`).join("")}
  ${done?`<p class="fb ok"><b>Score: ${st.score} / ${L.quiz.length}</b></p><button id="anx">Next: Boss Question ▶</button>`:`<button id="anchk">Check my answers</button>`}`;}
 else if(st.step===2){body=`<h2>⚔️ Boss Question</h2><p>${esc(L.boss.question)}</p><p class="muted">Show your math and reasoning. At least 25 words. You can't see the model answer until you submit.</p>
  <textarea id="anb" ${st.bossDone?"disabled":""} style="min-height:8em">${esc(st.boss||"")}</textarea>
  ${st.bossDone?`<div class="fb ok"><b>Model answer:</b> ${esc(L.boss.answer)}</div><label><b>Compare: what did you get right, and what did you miss?</b><textarea id="anbc">${esc(st.bossCmp||"")}</textarea></label><button id="anx">Next: Journal ▶</button>`:`<button id="anbs">Submit my answer</button>`}`;}
 else{body=`<h2>📓 Journal</h2><p>${esc(L.journal)}</p><p class="muted">At least 30 words.</p><textarea id="anj" style="min-height:8em">${esc(st.journal||"")}</textarea>
  <button id="anfin">${st.done?"Save changes ✓":"Finish lesson ✓"}</button>`;}
 m.innerHTML=`<div class="wrap lcard">${head}${body}</div></div>`;
 const x=$("#anx");if(x)x.onclick=()=>{if(st.step===0)award("al-read-"+L.id,10);st.step++;save();render();$("#main").scrollTop=0;};
 document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{st.qa[+b.dataset.q]=+b.dataset.o;save();render();});
 const ck=$("#anchk");if(ck)ck.onclick=()=>{if(L.quiz.some((q,k)=>st.qa[k]==null))return toast("Answer every question first.");
  st.score=L.quiz.filter((q,k)=>st.qa[k]===q.answer).length;st.quizDone=true;award("al-q-"+L.id,st.score*5);save();render();};
 const tb=$("#anb");if(tb)tb.oninput=()=>{st.boss=tb.value;save();};
 const bs=$("#anbs");if(bs)bs.onclick=()=>{if(words(st.boss)<25)return toast("Write at least 25 words. Show your thinking!");st.bossDone=true;award("al-b-"+L.id,20);save();render();};
 const bc=$("#anbc");if(bc)bc.oninput=()=>{st.bossCmp=bc.value;save();};
 const tj=$("#anj");if(tj)tj.oninput=()=>{st.journal=tj.value;save();};
 const fin=$("#anfin");if(fin)fin.onclick=()=>{if(words(st.journal)<30)return toast("Write at least 30 words.");if(!st.done){st.done=today();award("al-j-"+L.id,15);toast("Lesson complete! 🎉");}save();
  const nx=M.lessons[i+1];go(nx?"alesson":"analyst",nx?nx.id:null);};}

/* ---------- Mystery challenge ---------- */
function pMystery(m){const M=aMods().find(x=>x.id===pageArg)||aMods()[0];if(!M||!M.challenge)return go("analyst");const C=M.challenge;
 if(M.lessons.some(l=>!(A().lessons[l.id]||{}).done))return go("analyst");
 const st=A().mystery[M.id]=A().mystery[M.id]||{picks:{},why:{}};const done=!!st.done;
 m.innerHTML=`<div class="wrap lcard"><button class="ghost small" onclick="go('analyst')">◀ Analyst Level</button><div class="card" style="margin-top:10px"><h1>🕵️ ${esc(C.title)}</h1><p>${esc(C.instructions)}</p>
 ${C.companies.map(co=>{const ok=done&&st.picks[co.label]===C.answerKey[co.label];return`<div class="card" style="margin:10px 0;background:#fff"><h3>${esc(co.label)}</h3><p>${esc(co.clues)}</p>
  <select data-mp="${esc(co.label)}" ${done?"disabled":""}><option value="">Which business is it?</option>${C.choices.map(ch=>`<option ${st.picks[co.label]===ch?"selected":""}>${esc(ch)}</option>`).join("")}</select>
  <textarea data-mw="${esc(co.label)}" placeholder="Your reasoning (at least 15 words)" style="margin-top:6px">${esc(st.why[co.label]||"")}</textarea>
  ${done?`<p class="fb ${ok?"ok":"no"}">${ok?"Correct!":"Answer: "+esc(C.answerKey[co.label])}</p>`:""}</div>`}).join("")}
 ${done?`<p class="fb ok"><b>Score: ${st.score} / ${C.companies.length}</b></p><label><b>${esc(C.reflection)}</b><textarea id="mref">${esc(st.refl||"")}</textarea></label>`:`<button id="msub">Submit my answers</button>`}</div></div>`;
 document.querySelectorAll("[data-mp]").forEach(s=>s.onchange=()=>{st.picks[s.dataset.mp]=s.value;save();});
 document.querySelectorAll("[data-mw]").forEach(t=>t.oninput=()=>{st.why[t.dataset.mw]=t.value;save();});
 const r=$("#mref");if(r)r.oninput=()=>{st.refl=r.value;if(words(r.value)>=20)award("my-r-"+M.id,10);save();};
 const sb=$("#msub");if(sb)sb.onclick=()=>{if(C.companies.some(co=>!st.picks[co.label]))return toast("Pick an answer for every company.");
  if(C.companies.some(co=>words(st.why[co.label])<15))return toast("Explain each choice in at least 15 words.");
  st.score=C.companies.filter(co=>st.picks[co.label]===C.answerKey[co.label]).length;st.done=today();award("my-"+M.id,10*st.score+20);save();render();};}

/* ---------- Company Terminal ---------- */
async function fh(path){if(!C.FINNHUB_KEY||C.FINNHUB_KEY.startsWith("PASTE"))return null;
 for(const k of [C.FINNHUB_KEY,C.FINNHUB_KEY2].filter(Boolean)){try{const r=await fetch(`https://finnhub.io/api/v1/${path}&token=${k}`);if(r.ok){const j=await r.json();if(j&&Object.keys(j).length)return j;}}catch(e){}}return null;}
async function tData(t){if(MC[t]&&Date.now()-MC[t].at<3600000)return MC[t];
 const [met,pro]=await Promise.all([fh(`stock/metric?symbol=${encodeURIComponent(t)}&metric=all`),fh(`stock/profile2?symbol=${encodeURIComponent(t)}`)]);
 const d={m:(met&&met.metric)||{},p:pro||{},at:Date.now()};MC[t]=d;return d;}
const pick=(o,...ks)=>{for(const k of ks){const v=o[k];if(v!==undefined&&v!==null&&v!==""&&!Number.isNaN(+v))return +v;}return null;};
function bigMoney(mil){if(mil==null)return"—";if(mil>=1e6)return"$"+(mil/1e6).toFixed(2)+" trillion";if(mil>=1e3)return"$"+(mil/1e3).toFixed(1)+" billion";return"$"+Math.round(mil)+" million";}
const f2=(v,s="")=>v==null?"—":v.toFixed(2)+s, f1=(v,s="")=>v==null?"—":v.toFixed(1)+s;
function keyNumbers(d){const m=d.m,p=d.p;const pe=pick(m,"peTTM","peBasicExclExtraTTM","peExclExtraTTM");const dy=pick(m,"currentDividendYieldTTM","dividendYieldIndicatedAnnual");const g=pick(m,"revenueGrowthTTMYoy");
 return[
  ["Market value",bigMoney(pick(m,"marketCapitalization")??pick(p,"marketCapitalization")),"Share price × all shares. What the market says the whole company is worth."],
  ["P/E ratio",pe==null?"—":pe<0?"n/a (losing money)":pe.toFixed(1),"Dollars investors pay for $1 of yearly profit. (Lesson 8)"],
  ["EPS (last 12 months)",(()=>{const e=pick(m,"epsTTM","epsBasicExclExtraItemsTTM","epsExclExtraItemsTTM");return e==null?"—":money(e)})(),"Profit per share. (Lesson 8)"],
  ["Revenue growth (1 yr)",g==null?"—":(g>=0?"+":"")+g.toFixed(1)+"%","How much sales grew compared to a year ago."],
  ["Gross margin",f1(pick(m,"grossMarginTTM"),"%"),"Cents kept from each sales dollar after product costs. (Lesson 3)"],
  ["Operating margin",f1(pick(m,"operatingMarginTTM"),"%"),"Cents kept after running the business. (Lesson 3)"],
  ["Net margin",f1(pick(m,"netProfitMarginTTM"),"%"),"Cents of final profit from each sales dollar. (Lesson 3)"],
  ["Debt-to-equity",f2(pick(m,"totalDebt/totalEquityQuarterly","totalDebt/totalEquityAnnual")),"Borrowed money compared to owners' money. (Lesson 5)"],
  ["Current ratio",f2(pick(m,"currentRatioQuarterly","currentRatioAnnual")),"Short-term assets ÷ short-term bills. Above 1 is safer. (Lesson 5)"],
  ["Return on equity",f1(pick(m,"roeTTM","roeRfy"),"%"),"Profit earned on the owners' money each year."],
  ["Dividend yield",dy==null||dy===0?"none":dy.toFixed(2)+"%","Yearly dividends as a percent of the share price."],
  ["52-week range",(()=>{const l=pick(m,"52WeekLow"),h=pick(m,"52WeekHigh");return l==null||h==null?"—":money(l)+" – "+money(h)})(),"Lowest and highest price in the past year."],
  ["Beta",f2(pick(m,"beta")),"How much it swings compared to the market. Above 1 = bumpier."]
 ];}
function pTerminal(m){const t=pageArg,c=COMAP[t];if(!c)return go("library");const P=(window.TERMINAL||{})[t];const a=A();
 const tb=a.term[t]=a.term[t]||{a:["","",""],v:""};const Q=P?P.analystQuestions:TERM_GENERIC_Q,V=P?P.verdictPrompt:TERM_GENERIC_V;
 const link=x=>{const tk=(x.match(/^[A-Z.]{1,5}$/)||[])[0];return tk&&COMAP[tk]?`<a href="#" onclick="go('terminal','${tk}');return false">${tk}</a>`:esc(x);};
 m.innerHTML=`<div class="wrap"><div class="row"><button class="ghost small" onclick="go('company','${t}')">◀ ${esc(c.n)}</button><button class="ghost small" onclick="go('analyst')">🧠 Analyst Level</button></div>
 <div class="term" style="margin-top:10px">
  <div class="row"><span class="tk">${t}</span><span class="amb">${esc(c.n.toUpperCase())}</span><span class="sp"></span><span class="tk" id="tpx">…</span><span id="tch"></span></div>
  <div class="tbar" style="margin-top:6px"><span>${esc(c.sec)}</span>${c.ind?`<span>${esc(c.ind)}</span>`:""}${P||c.yr?`<span>Founded ${P?P.founded:c.yr}</span>`:""}${c.col?`<span>${esc(c.col)}</span>`:""}<span id="tex"></span></div>
  ${P?`<p style="font-size:1.05rem;color:#fff;margin:12px 0 0">“${esc(P.tagline)}”</p><p class="dim">Founders: ${esc(P.founders)} · HQ: ${esc(P.hq)} · Listed: ${esc(P.listed)}</p>`:c.adv?`<p style="color:#fff;margin:12px 0 0">${esc(c.what)}</p>`:`<p style="color:#fff;margin:12px 0 0">${esc(c.what)}</p>`}
  <h3>Key numbers (live)</h3><div class="kv" id="tkv"><div class="dim">Loading…</div></div>
  <h3>Your price log</h3><div id="tlog"></div>
  ${typeof histSection==="function"?histSection(t):""}
  ${P?`<h3>Timeline</h3><div class="tl">${P.timeline.map(e=>`<p><span class="yr">${e.year}</span>${esc(e.event)}</p>`).join("")}</div>
  <h3>Then vs now</h3><div class="grid g2"><div class="box"><span class="amb">THEN</span><br>${esc(P.thenVsNow.then)}</div><div class="box"><span class="amb">NOW</span><br>${esc(P.thenVsNow.now)}</div></div>
  <h3>Money map</h3><div class="tbar">${P.moneyMap.map(x=>`<span>${esc(x)}</span>`).join("")}</div>
  <h3>Rivals</h3><p>${P.rivals.map(link).join(" · ")}</p>
  <h3>Turning point: ${esc(P.turningPoint.title)}</h3><div class="box"><p style="margin:0 0 6px">${esc(P.turningPoint.story)}</p><p style="margin:0" class="amb">LESSON: <span style="color:#d8e6dc">${esc(P.turningPoint.lesson)}</span></p></div>`
  :`<p class="dim" style="margin-top:10px">A full history profile for ${t} is coming in a later batch. You can still do a briefing using the live numbers.</p>`}
  <h3>Analyst briefing ${tb.d?`<span class="tup">✔ done ${tb.d}</span>`:"(+30 XP)"}</h3>
  ${Q.map((q,k)=>`<label><span style="color:#fff">${k+1}. ${esc(q)}</span><textarea data-tq="${k}" style="min-height:3.6em;margin:4px 0 8px">${esc(tb.a[k]||"")}</textarea></label>`).join("")}
  <label><span class="amb">VERDICT:</span> <span style="color:#fff">${esc(V)}</span><textarea id="tv" style="min-height:5em;margin-top:4px">${esc(tb.v||"")}</textarea></label>
  <button id="tsub" style="margin-top:8px">${tb.d?"Update briefing ✓":"Submit briefing ✓"}</button><p class="dim">At least 15 words per answer and 25 for the verdict. Numbers come from Finnhub and may be delayed or missing for some companies.</p>
 </div></div>`;
 document.querySelectorAll("[data-tq]").forEach(x=>x.oninput=()=>{tb.a[+x.dataset.tq]=x.value;save();});
 $("#tv").oninput=e=>{tb.v=e.target.value;save();};
 $("#tsub").onclick=()=>{if(tb.a.some(x=>words(x)<15))return toast("Each answer needs at least 15 words.");if(words(tb.v)<25)return toast("Your verdict needs at least 25 words.");
  const first=!tb.d;tb.d=today();if(first)award("tb-"+t,30);save();toast(first?"Briefing filed 📟":"Briefing updated ✓");render();};
 if(typeof histMount==="function")histMount(t);
 (async()=>{const q=await quote(t);if(page!=="terminal"||pageArg!==t)return;
  if(q){$("#tpx").textContent=money(q.c);const ch=(q.c/q.pc-1)*100;$("#tch").innerHTML=`<span class="${ch>=0?"tup":"tdn"}">${pct(ch)}</span>`;
   const L=a.plog[t]=a.plog[t]||[];if(!L.length||L[L.length-1][0]!==today()){L.push([today(),q.c]);if(L.length>200)L.shift();save();}else{L[L.length-1][1]=q.c;}}
  const L=a.plog[t]||[];$("#tlog").innerHTML=L.length>=2?`<div style="background:#fff;border-radius:8px;padding:6px">${spark(L.map(x=>x[1]))}</div><p class="dim">${L.length} days logged since ${L[0][0]}: ${money(L[0][1])} → ${money(L[L.length-1][1])}</p>`:`<p class="dim">Your price log starts today. Each day you open this Terminal, it adds a point.</p>`;
  const d=await tData(t);if(page!=="terminal"||pageArg!==t)return;const kn=keyNumbers(d);const any=kn.some(r=>r[1]!=="—"&&r[1]!=="none");
  $("#tkv").innerHTML=any?kn.map(([l,v,h])=>`<div><span class="amb">${esc(l)}</span><b>${esc(v)}</b><span class="dim">${esc(h)}</span></div>`).join(""):`<div class="dim">Key numbers are not available right now. Try again later.</div>`;
  const p=d.p||{};$("#tex").textContent=[p.exchange,p.country,p.ipo?"IPO "+p.ipo:""].filter(Boolean).join(" · ");})();}

/* ---------- Teacher view ---------- */
function teacherAnalyst(d){const a=d.analyst;if(!a)return`<div class="card" style="margin-top:12px"><h3>🧠 Analyst Level</h3><p class="muted">Not started yet.</p></div>`;
 const rows=aMods().map(M=>M.lessons.map(l=>{const st=(a.lessons||{})[l.id];if(!st)return"";return`<div style="border-bottom:1px solid var(--line);padding:.5em 0"><b>${esc(l.id)} ${esc(l.title)}</b> — ${st.done?"finished "+st.done:"in progress"}${st.quizDone?` · quiz ${st.score}/${l.quiz.length}`:""}
  ${st.boss?`<p><i>Boss answer:</i> ${esc(st.boss)}</p>`:""}${st.bossCmp?`<p><i>His comparison:</i> ${esc(st.bossCmp)}</p>`:""}${st.journal?`<p><i>Journal:</i> ${esc(st.journal)}</p>`:""}</div>`;}).join("")).join("");
 const my=Object.entries(a.mystery||{}).filter(([k,v])=>v.done).map(([k,v])=>`<p><b>Mystery Company (${esc(k)}):</b> ${v.score}/4. ${Object.entries(v.why||{}).map(([l,w])=>`<br><i>${esc(l)} → ${esc((v.picks||{})[l])}:</i> ${esc(w)}`).join("")}${v.refl?`<br><i>Reflection:</i> ${esc(v.refl)}`:""}</p>`).join("");
 const tb=Object.entries(a.term||{}).filter(([t,v])=>v.d).map(([t,v])=>`<div style="border-bottom:1px solid var(--line);padding:.5em 0"><b>📟 ${esc(t)}</b> (${v.d})<ol style="margin:.3em 0">${(v.a||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ol><p style="margin:0"><i>Verdict:</i> ${esc(v.v)}</p></div>`).join("");
 return`<div class="card" style="margin-top:12px"><h3>🧠 Analyst Level</h3>${rows||'<p class="muted">No lessons yet.</p>'}${my}<h3 style="margin-top:10px">Terminal briefings</h3>${tb||'<p class="muted">None yet.</p>'}</div>`;}
