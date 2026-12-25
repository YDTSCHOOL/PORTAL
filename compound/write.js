/* Written answers. By default only the midterm (Week 35 essay) and the final (Week 45 project) have writing.
   WRITE_DAILY and WRITE_WEEKS in core.js can add it to lesson days and other weekly quizzes. Nothing can be left blank: a page only finishes when it has real sentences. */
const WRITE_MIN = {day:{words:25, sents:2, max:1500}, memo:{words:60, sents:4, max:4000}, part:{words:20, sents:2, max:2000}};
const WRITE_POINTS = {day:10, memo:30, project:100};
const isExam = w => w===35 || w===45;
/* What has to be written now? null means nothing. */
function writeTask(w,d,day){
  if(!WRITING_ON) return null;
  if(!day.quiz) return WRITE_DAILY&&WQ[w]&&WQ[w][d-1] ? {kind:"day", key:w+"-"+d, title:"Your turn", parts:[["",WQ[w][d-1]]], min:WRITE_MIN.day} : null;
  if(!WRITE_WEEKS.includes(w)) return null;
  if(w===45) return {kind:"project", key:"45-q", title:PROJECT.title, intro:PROJECT.intro, parts:PROJECT.parts, min:WRITE_MIN.part};
  return MEMO[w] ? {kind:"memo", key:w+"-q", title:(w===35?"Midterm essay: ":"Weekly memo: ")+MEMO[w][0], parts:[["",MEMO[w][1]]], min:WRITE_MIN.memo} : null;
}
function goWriteOrFinish(){
  if(!L.boss && writeTask(L.w,L.d,L.day)){L.phase="write"; L.dr=L.dr||[]; persistCur(); renderLesson(); return}
  finishDay(false);
}

/* ---------- Is it a real answer? Returns "" if yes, or a friendly note about what's missing. ---------- */
const plainText = h => String(h||"").replace(/<[^>]*>/g," ").replace(/&\w+;/g," ");
const wordsOf = t => (String(t).toLowerCase().replace(/[’‘]/g,"'").match(/[a-z][a-z']*/g)||[]);
let VOCAB=null;
function vocab(){ if(VOCAB) return VOCAB; VOCAB=new Set("i i'm i'd i'll i've me my mine we we're you're don't won't can't wouldn't shouldn't couldn't isn't aren't doesn't didn't wasn't think believe agree disagree opinion feel maybe probably definitely honestly personally".split(" "));
  const add=t=>wordsOf(plainText(t)).forEach(x=>VOCAB.add(x));
  WEEKS.forEach(W=>(W.days||[]).forEach(D=>D.steps.forEach(s=>add(s.t))));
  Object.values(CASES).forEach(c=>{c.sections.forEach(s=>add(s[1])); c.qs.forEach(q=>add(q.q+" "+q.choices.join(" ")))});
  Object.values(DIVES).forEach(c=>c.sections.forEach(s=>add(s[1])));
  Object.values(WQ).flat().forEach(add); return VOCAB }
const grams = (ws,n) => {const g=new Set(); for(let i=0;i+n<=ws.length;i++) g.add(ws.slice(i,i+n).join(" ")); return g};
const sentsOf = t => String(t).split(/[.!?]+(?=\s|$|["'”])|\n+/).filter(s=>wordsOf(s).length>=3).length;
function writingIssue(text, min, source, earlier){
  const ws=wordsOf(text), n=ws.length;
  if(!n) return "This is still blank. Write what you think. There's no single right answer.";
  if(n<min.words) return `Good start: ${n} word${n===1?"":"s"} so far. Write at least ${min.words}. Try adding "because" and your reason.`;
  if(new Set(ws).size/n < (n>150?.3:.45) || /(.)\1{4,}/.test(text)) return "Some of this repeats. Say something new in each sentence.";
  if(window.YDTW){ const y=YDTW.check(text,{min:1,noPage:true,context:source+" "+TERMS()}); if(!y.ok) return y.msg }
  const V=vocab(), known=ws.filter(x=>V.has(x)||V.has(x.replace(/'?s$/,""))||V.has(x.replace(/(ed|ing|ly|er)$/,""))).length;
  if(!(window.YDTW&&YDTW.ready()) && known/n < .6) return "I can't make out some of these words. Check the spelling and write in full sentences.";
  if(sentsOf(text)<min.sents) return `Write at least ${min.sents} full sentences, each ending with a period.`;
  const g=grams(ws,8), src=grams(wordsOf(source),8); let c=0; g.forEach(x=>{if(src.has(x))c++});
  if(c>=3) return "Part of this is copied from the page. Put it in your own words.";
  for(const e of earlier||[]){ const eg=grams(wordsOf(e),8); let k=0; g.forEach(x=>{if(eg.has(x))k++}); if(k>=6) return "You've written this before. Answer this question with new thoughts." }
  return "";
}
function writeSource(T){ const k=key(L.w,L.d), days=L.day.quiz?WEEKS[L.w-1].days.map((_,i)=>key(L.w,i+1)):[k];
  return T.parts.map(p=>p[1]).join(" ")+" "+days.map(x=>{const [w,d]=x.split("-").map(Number), D=WEEKS[w-1].days[d-1];
    return D.steps.map(s=>plainText(s.t)).join(" ")+" "+((CASES[x]||{}).sections||[]).map(s=>s[1]).join(" ")+" "+((DIVES[x]||{}).sections||[]).map(s=>s[1]).join(" ")}).join(" ") }

/* ---------- The writing coach: the same one the history class uses (../writing-check.js) ----------
   It runs on the Chromebook and sends nothing anywhere. It asks for one better try (two if the answer looks off topic).
   After that the answer goes through, because only a person can judge an idea, and the teacher sees a note in the Writing tab. */
let TERMS_=null; const MONEY=" money save saving spend buy buyer sell seller price cost company business owner worker customer job pay salary wage risk safe lose loss profit earn invest stock bond bank loan debt borrow interest tax market trade store rent insurance government law rule fair honest cheat promise trust plan choice reason future growth value worth expensive cheap";
const TERMS=()=>TERMS_||(TERMS_=GLOSSARY.map(g=>g[0]+" "+g[1]).join(" ")+MONEY);
const COACH_NOTES={topic:"May be off topic", copied:"May be partly copied", end:"Ends in the middle of a sentence"};
function coachStep(text,q,source,mem){
  if(!window.YDTW||!YDTW.step) return {hold:false,msg:"",next:[],flags:[]};
  const O=YDTW.overlap(text,q+" "+source+MONEY), off=O.size>=4&&O.hits<=(O.size>=7?1:0);   // tuned on real-sounding answers: 17 on topic, 6 off
  if(off&&(mem.held||0)<2){mem.held=(mem.held||0)+1; return {hold:true,msg:"Almost. This doesn't seem to answer the question. Read it again and write about what it asks."}}
  const r=YDTW.step(text,{prompt:"",reading:source,topic:false,proof:false},mem);
  if(r.hold) return {hold:true,msg:"Almost. "+r.tips.map(t=>t.msg).slice(0,2).join(" ")};
  return {hold:false,msg:"",next:r.tips.filter(t=>!t.hold).map(t=>t.msg),flags:r.tips.filter(t=>t.hold).map(t=>t.k).concat(off?["topic"]:[])};
}

/* ---------- The writing page ---------- */
let draftT=null;
function renderWrite(){
  const T=writeTask(L.w,L.d,L.day); if(!T){finishDay(false);return}
  L.dr=L.dr||[]; L.wh=L.wh||{}; clearInterval(stepTimer);
  const many=T.parts.length>1;
  $("lPhase").textContent=T.kind==="day"?partOf("write")+"Your turn: write your answer":T.kind==="memo"?L.w===35?"You passed. Last step: the midterm essay":"You passed. Last step: the weekly memo":"You passed. Last step: the final project";
  $("lBody").className="lbody"; $("lLeft").className="col lesson-text writing";
  $("lLeft").innerHTML=`<h2>${esc(T.title)}</h2>${T.intro?`<p>${esc(T.intro)}</p>`:""}${T.parts.map((p,i)=>`<div class="wpart">${p[0]?`<h3>${i+1}. ${esc(p[0])}</h3>`:""}<label for="wt${i}">${esc(p[1])}</label>
    <textarea id="wt${i}" data-p="${i}" rows="${many?5:9}" maxlength="${T.min.max}" spellcheck="true" autocomplete="off" placeholder="I think…">${esc(L.dr[i]||"")}</textarea>
    <div class="wmeta"><span id="wc${i}"></span><span id="we${i}" class="werr" role="status"></span></div></div>`).join("")}`;
  $("lRight").innerHTML=`<div class="board remind"><h4>What makes a good answer</h4><ol><li>Say what you think.</li><li>Give a reason. Use the word <b>because</b>.</li><li>Use one idea or example from ${L.day.quiz?"this week":"today"}.</li></ol>
    <p class="muted" style="margin:10px 0">There's no single right answer, and spelling mistakes won't cost you anything. Your teacher will read it.</p>
    ${L.day.quiz?"":`<h4>Look back at the lesson</h4>${L.day.steps.map((s,i)=>`<button class="rm" data-s="${i}"><span>${i+1}</span>${s.h}</button>`).join("")}`}
    <p class="muted" style="margin:12px 0 0;font-size:13px">Your work saves as you type. If class ends, you can finish it next time.</p></div>`;
  $("lNav").innerHTML=`<span class="muted" style="font-size:13px">${many?"Every part needs an answer.":`At least ${T.min.sents} sentences and ${T.min.words} words.`}</span><span class="spacer"></span><button class="btn" id="wDone">${T.kind==="day"?"Finish day":T.kind==="memo"?L.w===35?"Hand in the essay":"Hand in the memo":"Hand in the project"}</button>`;
  $("lRight").querySelectorAll(".rm").forEach(b=>b.onclick=()=>reviewLesson(+b.dataset.s));
  const boxes=[...$("lLeft").querySelectorAll("textarea")];
  const count=i=>{const n=wordsOf(boxes[i].value).length; $("wc"+i).textContent=`${n} of ${T.min.words} words`; $("wc"+i).className=n>=T.min.words?"ok":""};
  boxes.forEach((b,i)=>{ count(i);
    b.oninput=()=>{L.dr[i]=b.value; if(S.cur){S.cur.dr=L.dr.slice(); dirty=true} count(i); $("we"+i).textContent=""; b.classList.remove("bad"); clearTimeout(draftT); draftT=setTimeout(()=>save(),4000)};
    b.onpaste=b.ondrop=e=>{e.preventDefault(); toast("Pasting is off here. Type it in your own words.")} });
  $("wDone").onclick=()=>{
    const src=writeSource(T), earlier=Object.entries(S.wr).filter(([k])=>k!==T.key).flatMap(([,v])=>v.a); let first=null;
    boxes.forEach((b,i)=>{const e=writingIssue(b.value,T.min,src,earlier.concat(boxes.slice(0,i).map(x=>x.value))); $("we"+i).textContent=e; b.classList.toggle("bad",!!e); if(e&&!first) first=b});
    if(first){first.focus(); first.scrollIntoView({block:"center"}); return}
    const next=[], flags=[];   // the page is complete, so now the coach reads it
    boxes.forEach((b,i)=>{const r=coachStep(b.value,T.parts.map(p=>p[1]).join(" "),src,L.wh[i]=L.wh[i]||{}); if(r.hold){$("we"+i).textContent=r.msg; b.classList.add("bad"); if(!first) first=b} else {next.push(...r.next); flags.push(...r.flags)}});
    if(first){persistCur(); first.focus(); first.scrollIntoView({block:"center"}); return}
    clearTimeout(draftT); $("wDone").disabled=true;
    S.wr[T.key]={at:new Date().toISOString(), a:boxes.map(b=>b.value.trim())}; if(flags.length) S.wr[T.key].f=[...new Set(flags)];
    L.wrote=WRITE_POINTS[T.kind];
    save("writing",`Week ${L.w} ${T.kind==="day"?"day "+L.d+" written answer":T.kind==="memo"?"memo":"final project"}: ${boxes.reduce((a,b)=>a+wordsOf(b.value).length,0)} words`);
    finishDay(false);
    const tips=[...new Set(next)].slice(0,2), row=$("resBox").querySelector(".row");
    if(tips.length&&row) row.insertAdjacentHTML("beforebegin",`<div class="fb hint" style="text-align:left"><b>For next time:</b> ${tips.map(esc).join(" ")}</div>`);
  };
  if(!many) setTimeout(()=>boxes[0]&&boxes[0].focus(),40);
}

/* ---------- Teacher view: His writing ---------- */
const readStore={get(){try{return JSON.parse(localStorage.getItem("compound-read")||"{}")}catch(e){return {}}}, set(v){try{localStorage.setItem("compound-read",JSON.stringify(v))}catch(e){}}};
function writingInfo(k){ const [w,d]=k.split("-"); if(d==="q") return +w===45?{t:"Final project",qs:PROJECT.parts.map(p=>p.join(": "))}:{t:`${+w===35?"Midterm essay":`Week ${w} memo`}: ${MEMO[w]?MEMO[w][0]:""}`,qs:[MEMO[w]?MEMO[w][1]:""]};
  const D=WEEKS[w-1]&&WEEKS[w-1].days&&WEEKS[w-1].days[d-1]; return {t:`Week ${w}, day ${d}: ${D?D.title:""}`,qs:[(WQ[w]||[])[d-1]||""]} }
function writingList(){ const out=[]; ((LAST_ADMIN&&LAST_ADMIN.students)||[]).forEach(s=>Object.entries((s.state&&s.state.wr)||{}).forEach(([k,v])=>{if(v&&Array.isArray(v.a)) out.push({id:s.id+"|"+k+"|"+v.at,name:s.name,k,at:v.at,a:v.a,f:v.f||[]})})); return out.sort((a,b)=>a.at<b.at?1:-1) }
const writingHTML=(x,isNew)=>{const I=writingInfo(x.k); return `<article class="wread">${isNew?'<span class="tag gold">New</span> ':""}<b>${esc(x.name)}</b> <span class="muted">${new Date(x.at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</span>${(x.f||[]).map(k=>COACH_NOTES[k]?` <span class="tag bad">${COACH_NOTES[k]}</span>`:"").join("")}<h4>${esc(I.t)}</h4>${x.a.map((a,i)=>`<p class="muted">${esc(I.qs[i]||"")}</p><p class="wans">${esc(a)}</p>`).join("")}${x.k==="45-q"?`<h4>To ask him, one on one</h4><ol>${PROJECT.talk.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`:""}</article>`};
(function(){ const lt=loadTeacher; loadTeacher=async function(){ await lt.apply(this,arguments);
  const tabs=CUR_SCREEN==="teacher"&&$("teacher").querySelector(".tgrid .tabs"); if(!tabs||$("tTabWrite")) return;
  const list=writingList(), read=readStore.get(), fresh=list.filter(x=>!read[x.id]).length;
  const b=document.createElement("button"); b.id="tTabWrite"; b.textContent="Writing"+(fresh?` (${fresh} new)`:""); tabs.insertBefore(b,tabs.firstChild);
  const box=document.createElement("div"); box.id="tWrite"; box.hidden=true; $("tLogBox").after(box);
  box.innerHTML=list.length?`<div style="display:flex;gap:8px;margin-bottom:10px"><button class="btn small ghost" id="wPrint">Print all</button>${fresh?`<button class="btn small" id="wRead">Mark all as read</button>`:""}</div>${list.map(x=>writingHTML(x,!read[x.id])).join("")}`:`<p class="muted">Written answers will show up here. He writes an essay with the midterm (Week 35) and a project with the final exam (Week 45).</p>`;
  const others=[...tabs.querySelectorAll("button")].filter(x=>x!==b);
  others.forEach(o=>o.addEventListener("click",()=>{box.hidden=true; b.classList.remove("on")}));
  b.onclick=()=>{others.forEach(o=>o.classList.remove("on")); b.classList.add("on"); ["tMsgs","tLogBox","tGame"].forEach(i=>{if($(i))$(i).hidden=true}); box.hidden=false};
  if($("wRead")) $("wRead").onclick=()=>{const r=readStore.get(); list.forEach(x=>r[x.id]=1); readStore.set(r); b.textContent="Writing"; $("wRead").remove(); box.querySelectorAll(".tag.gold").forEach(t=>t.remove())};
  if($("wPrint")) $("wPrint").onclick=()=>{const w=window.open("","_blank"); if(!w){toast("Allow pop-ups to print.");return} w.document.write(`<title>Compound: written answers</title><style>body{font:15px/1.5 Georgia,serif;max-width:680px;margin:30px auto}article{border-top:1px solid #999;padding:14px 0;break-inside:avoid}.muted{color:#555}.wans{white-space:pre-wrap}</style><h1>Written answers</h1>${list.map(x=>writingHTML(x,false)).join("")}`); w.document.close(); w.print()};
}})();
HELP_PHASES.write=["Writing your answer","<p>Say what you think and give a reason. There's no single right answer, and spelling mistakes don't cost you anything.</p><p>The writing coach reads your answer first. It may ask for one better try.</p><p>The page finishes when you've written enough full sentences in your own words. If you're stuck, start with <b>I think… because…</b>, or click a part of the lesson on the right to look at it again.</p><p>Your work saves as you type, so you can finish it next time if class ends.</p>"];
