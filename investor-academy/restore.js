// Investor Academy - ♻️ Restore my progress (Dec 2026).
// From Dec 1 to Dec 7, 2026 a saving bug kept some work from reaching the server.
// This shows the student a short explanation and lets him check off what he already
// finished. Each item he checks is marked complete with full XP and flagged "restored"
// so the teacher can see it. Loads after arena.js, before the main script.
window.IA_RESTORE = {
  version: "r1",
  steps: [
    { icon: "😟", title: "Some of your work didn't save, and it wasn't your fault",
      body: "Since December 1, a technical problem in Investor Academy stopped some of your work from reaching the school's server. You did the work. The program just failed to store it." },
    { icon: "✅", title: "What is safe",
      body: "Your lessons up to Session 12, your portfolio, your research, your predictions, your journals before December 1 and all your XP from before then are safe." },
    { icon: "📭", title: "What went missing",
      body: "Work from December 1 on didn't save: Explore activities, Challenges, Analyst Level lessons, and sessions after Session 12. That's why those parts look like they are starting over." },
    { icon: "🔧", title: "It's fixed",
      body: "The problem has been found and fixed. Everything you do from now on saves, just like before." },
    { icon: "♻️", title: "You do NOT have to redo your work",
      body: "On the next screen, check off everything you already finished: sessions, Analyst lessons, Explore activities and Market Detective cases. Each one is marked complete and you get the full XP back. Please be honest. Your teacher sees the list." },
    { icon: "🛡️", title: "A thank-you for sticking with it",
      body: "You worked hard on this, so you'll also get the Comeback Investor badge and +50 bonus XP when you restore your progress." }
  ]
};

(window.ANALYST_BADGES = window.ANALYST_BADGES || []).push(
  ["comeback", "🛡️", "Comeback Investor", "Kept going after a tech problem lost your work", () => !!(S.restored && S.restored.at)]
);

function showRestoreIntro(){const W=window.IA_RESTORE;let i=0;const d=document.createElement("div");d.className="modal";document.body.appendChild(d);
 const draw=()=>{const s=W.steps[i],last=i===W.steps.length-1;
  d.innerHTML=`<div style="max-width:580px"><div class="steps">${W.steps.map((_,j)=>`<i class="${j<i?"done":j===i?"cur":""}"></i>`).join("")}</div>
  <div style="font-size:2.6rem">${s.icon}</div><h2>${esc(s.title)}</h2><p style="font-size:1.08rem">${esc(s.body)}</p>
  <div class="row" style="margin-top:16px"><span class="muted sp">${i+1} of ${W.steps.length}</span>${i>0?`<button class="ghost" id="rb">Back</button>`:""}<button id="rn">${last?"Restore my progress ▶":"Next"}</button></div></div>`;
  if(i>0)d.querySelector("#rb").onclick=()=>{i--;draw();};
  d.querySelector("#rn").onclick=()=>{if(!last){i++;draw();return;}d.remove();S.restoreSeen=W.version;save();go("restore");};};
 draw();}

function rsSessList(){return (typeof SESS!=="undefined"?SESS:[]);}
function pRestore(m){const R=S.restored||{};const X0=X(),A0=A(),AR0=AR();
 const sess=rsSessList();const nextIdx=sess.findIndex(x=>!(S.sessions[x.session_no]||{}).done);
 const sessOpts=nextIdx<0?[]:sess.slice(nextIdx,nextIdx+20);
 const box=(key,label,done,extra)=>`<label class="rs-it ${done?"rs-done":""}"><input type="checkbox" data-rs="${key}" ${done?"checked disabled":""} ${extra||""}> <span>${label}</span>${done?`<span class="muted">already done</span>`:""}</label>`;
 const mods=(window.ANALYST_MODULES||[]).map(M=>`<h3>${esc(M.title)}</h3>${M.lessons.map((L,k)=>box(`al:${L.id}`,`Lesson ${k+1}: ${esc(L.title)}`,!!(A0.lessons[L.id]||{}).done,`data-mod="${M.id}" data-ord="${k}"`)).join("")}
   ${M.challenge?box(`my:${M.id}`,`🔍 ${esc(M.challenge.title||"Mystery Challenge")}`,!!(A0.mystery[M.id]||{}).done,`data-mymod="${M.id}"`):""}`).join("");
 const ex=(window.IA_EXPLORE||[]).map(T=>`<h3>${T.icon} ${esc(T.title)}</h3>${T.items.map(it=>box(`x:${it.id}`,`${it.icon} ${esc(it.title)}`,!!(X0[it.id]||{}).done)).join("")}`).join("");
 const det=(window.DETECTIVE||[]).map((c,k)=>box(`d:${c.id}`,`Case ${k+1}: ${esc(c.head)}`,!!(AR0.det[c.id]||{}).done)).join("");
 m.innerHTML=`<div class="wrap lcard"><style>.rs-it{display:flex;gap:10px;align-items:center;padding:.45em .6em;border:1.5px solid var(--line);border-radius:10px;background:#fff;margin:5px 0;cursor:pointer}
 .rs-it input{width:1.2em;height:1.2em}.rs-it span:nth-child(2){flex:1}.rs-done{opacity:.6}.rs-sec{margin-top:12px}</style>
 <div class="x-hero"><h1>♻️ Restore my progress</h1><p>Check off everything you already finished. You'll get the XP back and won't have to do it again. Your teacher can see what you restore.</p></div>
 ${R.at?`<div class="fb ok" style="margin-top:10px">You restored your progress on ${esc(R.at)}. Remembered something else? Check it below and press Restore again.</div>`:""}
 <div class="card rs-sec"><h2>📘 Sessions</h2>${sessOpts.length?`<p>Your next session here is <b>Session ${sessOpts[0].session_no}</b>. What was the last session you finished?</p>
  <select id="rsSess" style="font-size:1rem;padding:.4em;max-width:100%"><option value="">I hadn't finished any more sessions</option>${sessOpts.map(x=>`<option value="${x.session_no}">Session ${x.session_no}: ${esc(x.title)}</option>`).join("")}</select>`:`<p class="muted">All sessions are already done.</p>`}</div>
 <div class="card rs-sec"><h2>🧠 Analyst Level</h2>${mods||'<p class="muted">None.</p>'}</div>
 <div class="card rs-sec"><h2>🧭 Explore</h2>${ex||'<p class="muted">None.</p>'}</div>
 <div class="card rs-sec"><h2>🕵️ Market Detective cases</h2>${det||'<p class="muted">None.</p>'}
  <p class="muted">Company Showdown, Money Math Sprint and CEO Challenge are score games, so they start fresh. Your new scores save from now on.</p></div>
 <div class="row rs-sec"><span class="sp muted" id="rsCount"></span><button id="rsGo">♻️ Restore what I checked</button></div></div>`;
 const count=()=>{const n=document.querySelectorAll("[data-rs]:checked:not(:disabled)").length+($("#rsSess")&&$("#rsSess").value?1:0);$("#rsCount").textContent=n?`${n} item${n>1?"s":""} selected`:"";};
 // Analyst lessons unlock in order, so checking a lesson checks the ones before it.
 document.querySelectorAll("[data-mod]").forEach(b=>b.onchange=()=>{if(b.checked)document.querySelectorAll(`[data-mod="${b.dataset.mod}"]`).forEach(o=>{if(+o.dataset.ord<+b.dataset.ord)o.checked=true;});count();});
 document.querySelectorAll("[data-mymod]").forEach(b=>b.addEventListener("change",()=>{if(b.checked)document.querySelectorAll(`[data-mod="${b.dataset.mymod}"]`).forEach(o=>o.checked=true);count();}));
 document.querySelectorAll("[data-rs]").forEach(b=>b.addEventListener("change",count));
 if($("#rsSess"))$("#rsSess").onchange=count;
 $("#rsGo").onclick=()=>{const keys=[...document.querySelectorAll("[data-rs]:checked:not(:disabled)")].map(b=>b.dataset.rs);const upTo=$("#rsSess")?+$("#rsSess").value||0:0;
  if(!keys.length&&!upTo&&R.at)return toast("Check something first.");
  doRestore(keys,upTo);};}

function doRestore(keys,upTo){const R=S.restored=S.restored||{sessions:[],analyst:[],explore:[],det:[]};const d=today();let xp=0;const add=(k,n)=>{if(!S.xpLog[k]){S.xpLog[k]=n;S.xp+=n;xp+=n;}};
 if(upTo){rsSessList().forEach(x=>{const n=x.session_no;if(n<=upTo&&!(S.sessions[n]||{}).done){S.sessions[n]={step:7,card:0,act:{},quiz:{ans:{}},refl:[],done:d,restored:true};R.sessions.push(n);add(`s${n}-restored`,40);}});}
 keys.forEach(k=>{const [t,id]=[k.slice(0,k.indexOf(":")),k.slice(k.indexOf(":")+1)];
  if(t==="al"){A().lessons[id]=Object.assign(A().lessons[id]||{},{done:d,restored:true,step:99});R.analyst.push(id);add("al-rest-"+id,55);}
  if(t==="my"){const M=(window.ANALYST_MODULES||[]).find(x=>x.id===id);const C=M&&M.challenge;const st=A().mystery[id]=A().mystery[id]||{picks:{},why:{}};
   if(C&&C.answerKey){st.picks=Object.assign({},C.answerKey);(C.companies||[]).forEach(co=>{st.why[co.label]=st.why[co.label]||"(restored)";});st.score=(C.companies||[]).length;}
   st.done=d;st.restored=true;R.analyst.push(id+" mystery");add("my-rest-"+id,60);}
  if(t==="x"){const f=xFind(id);if(!f)return;X()[id]=Object.assign(X()[id]||{},{done:d,restored:true,step:9,qa:{},tries:[],shown:99});R.explore.push(id);add("x-"+id,f.it.xp||25);}
  if(t==="d"){const c=(window.DETECTIVE||[]).find(x=>x.id===id);if(!c)return;AR().det[id]={pick:c.a,why:"(restored)",done:d,restored:true};R.det.push(id);add("det-"+id,15);}});
 const first=!R.at;R.at=R.at||d;R.last=d;if(first)add("restore-thanks",50);
 S.restoreSeen=IA_RESTORE.version;save();flush();
 const n=keys.length+(upTo?1:0);toast(xp?`♻️ Restored! +${xp} XP`:"Saved");
 if(first)setTimeout(()=>toast("🛡️ Badge earned: Comeback Investor!"),2700);
 render();}

function teacherRestore(d){const R=d.restored;if(!R||!R.at)return"";const ex=R.explore||[],an=R.analyst||[],de=R.det||[],se=R.sessions||[];
 return`<div class="card" style="margin-top:12px"><h3>♻️ Restored progress (saving bug, Dec 1–7)</h3><p class="muted">First restored ${esc(R.at)}${R.last&&R.last!==R.at?`, last ${esc(R.last)}`:""}. The student checked these off as already finished.</p>
 ${se.length?`<p><b>Sessions:</b> ${se.join(", ")}</p>`:""}${an.length?`<p><b>Analyst:</b> ${an.map(esc).join(", ")}</p>`:""}
 ${ex.length?`<p><b>Explore (${ex.length}):</b> ${ex.map(id=>{const f=xFind(id);return esc(f?f.it.title:id);}).join(", ")}</p>`:""}
 ${de.length?`<p><b>Market Detective:</b> ${de.join(", ")}</p>`:""}</div>`;}
