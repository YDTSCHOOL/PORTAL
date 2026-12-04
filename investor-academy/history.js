// Investor Academy - Price History (LAST 12 MONTHS), "Why it moved" and Projections (Company Terminal)
// Loads after analyst.js. Daily prices for the past year come from Twelve Data (free plan, 800 lookups/day).
// Each company is looked up once a day and kept on this computer, so the daily limit is never close.
// Projections are saved in S.analyst.proj with the rest of the student data. No new Supabase tables.

/* ---------- Market-wide events of the past year (shown on every chart they fall inside) ---------- */
window.RECENT_EVENTS = [
 {d:"2026-02-06",t:"Dow passes 50,000",w:"The Dow Jones Industrial Average closed above 50,000 for the first time ever. Stocks were at record highs, led by excitement about artificial intelligence.",k:"Excitement (greed)"},
 {d:"2026-02-28",t:"War with Iran begins",w:"A war began between the U.S. and Israel and Iran. Within days the Strait of Hormuz, a narrow sea lane that carries much of the world's oil, was closed. Oil prices jumped and stocks fell.",k:"Costs and inflation"},
 {d:"2026-03-30",t:"Spring low point",w:"With oil prices near their highest in years, the S&P 500 hit its lowest close of the year on March 30. Energy companies rose while companies that use a lot of fuel fell.",k:"Fear and panic"},
 {d:"2026-04-07",t:"Ceasefire, stocks recover",w:"A ceasefire was announced and the Strait of Hormuz began to reopen. Oil prices fell and stocks started a strong recovery.",k:"Recovery"},
 {d:"2026-06-12",t:"SpaceX IPO, the biggest ever",w:"SpaceX began trading on the stock market in the largest initial public offering (IPO) in history. Its shares closed 19% above the offering price on the first day.",k:"Excitement (greed)"},
 {d:"2026-06-15",t:"Plan to end the war",w:"The U.S. and Iran announced a framework to end the war. Oil prices fell and stock markets around the world rose.",k:"Recovery"},
 {d:"2026-08-31",t:"New clashes near Hormuz",w:"U.S. forces struck Iranian sites near the Strait of Hormuz. Oil prices rose again and stocks fell.",k:"Costs and inflation"},
 {d:"2026-09-16",t:"The Fed raises interest rates",w:"With fuel costs pushing inflation up, the Federal Reserve raised interest rates to 3.75%–4.00% and hinted at more. The Dow fell about 600 points that day.",k:"Interest rates"},
 {d:"2026-10-06",t:"Record high",w:"The S&P 500 reached its highest close of the year in early October. Then a slide began, led by the giant chip maker Nvidia.",k:"Excitement (greed)"},
 {d:"2026-11-20",t:"Market correction",w:"After Nvidia's CEO suddenly resigned on November 12, the market fell seven days in a row. On November 20 the S&P 500 closed more than 10% below its record, which is called a correction.",k:"Fear and panic"},
 {d:"2026-11-23",t:"Nvidia's CEO returns",w:"Nvidia's board brought its CEO back. Nvidia jumped about 31% in one day and the S&P 500 had its best day since April 2025. Uncertainty about leadership had been lifted.",k:"Company news"}
];
/* ---------- Company-specific events of the past year (blue dots) ---------- */
window.STOCK_EVENTS = {
 NVDA:[{d:"2026-11-12",t:"CEO suddenly resigns",w:"Nvidia's founder and CEO stepped down suddenly while the board investigated a security concern. Investors worried about who would lead the company. The stock fell sharply over the next week.",k:"Company news"},
       {d:"2026-11-17",t:"Record sales, but the stock falls",w:"Nvidia reported huge sales growth but said its profit margins would shrink a little. With the leadership question still open, the stock kept falling.",k:"Earnings"}],
 MRNA:[{d:"2026-08-19",t:"Cancer vaccine succeeds",w:"Moderna and Merck reported that their cancer vaccine for melanoma (a skin cancer) worked in a large late-stage trial. Moderna's stock rose about 177% in one day, then fell about 20% the next day as some investors took profits.",k:"Company news"}],
 MU:[{d:"2026-04-27",t:"Memory chip shortage",w:"Artificial intelligence data centers needed far more memory chips than factories could make. Micron said demand would stay high for years, and its stock kept climbing.",k:"Earnings"}],
 XOM:[{d:"2026-03-04",t:"Oil price spike",w:"When the Strait of Hormuz closed, oil prices shot up. Oil producers like Exxon earn more when oil is expensive, so energy became the best-performing sector of the year.",k:"Costs and inflation"}],
 CVX:[{d:"2026-03-04",t:"Oil price spike",w:"When the Strait of Hormuz closed, oil prices shot up. Oil producers like Chevron earn more when oil is expensive, so energy became the best-performing sector of the year.",k:"Costs and inflation"}]
};

const WHY_KINDS = {
 "Earnings":"The company's profits grew or shrank. Over many years, this is the biggest reason a stock rises or falls.",
 "Interest rates":"When rates rise, borrowing costs more and safe savings pay more, so stocks often fall. When rates fall, the opposite happens.",
 "Costs and inflation":"When the prices a company pays (oil, materials, wages) jump, profits shrink unless it can raise its own prices.",
 "Fear and panic":"Scary news makes people sell quickly. Prices often fall more than the business itself changed.",
 "Excitement (greed)":"New ideas make investors hopeful, and they pay higher prices for future profits that may or may not come.",
 "Recovery":"After a drop, patient buyers return and prices climb as worries fade.",
 "Government policy":"Taxes, tariffs, rules and lawsuits can change how much a company can earn.",
 "Company news":"Something specific happened to this company: a new product, a test result, a big purchase or a change in leaders."
};

window.ANALYST_BADGES = window.ANALYST_BADGES || [];
window.ANALYST_BADGES.push(
 ["an-proj1","🔭","Forecaster","Make your first price projection",()=>Object.keys((A().proj)||{}).length>=1],
 ["an-proj5","🧭","Scenario Planner","Make projections for 5 companies",()=>Object.keys((A().proj)||{}).length>=5],
 ["an-hist10","📜","Chart Historian","Study the price history of 10 companies",()=>Object.keys((A().hseen)||{}).length>=10]
);

/* ---------- Fetching (Twelve Data, one year of daily closes, cached for the day) ---------- */
var HC = {};
function hKey(){return (typeof C!=="undefined"&&C.TWELVE_KEY)||"";}
function hCacheGet(t){const day=new Date().toISOString().slice(0,10);if(HC[t]&&HC[t].day===day)return HC[t];try{const j=JSON.parse(localStorage.getItem("ia2_h1y_"+t)||"null");if(j&&j.day===day){HC[t]=j;return j;}}catch(e){}return null;}
function hCacheSet(t,j){HC[t]=j;try{localStorage.setItem("ia2_h1y_"+t,JSON.stringify(j));}catch(e){}}
async function hFetch(t){const c=hCacheGet(t);if(c)return c;const k=hKey();if(!k||k.startsWith("PASTE"))return{err:"nokey"};
 const sym=t.replace("-",".");
 try{const r=await fetch(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(sym)}&interval=1day&outputsize=260&order=asc&apikey=${k}`);const j=await r.json();
  if(j.status==="error"||!j.values){return{err:j.code===429?"busy":"none",msg:j.message||""};}
  const cut=new Date(Date.now()-366*864e5).toISOString().slice(0,10);
  const pts=j.values.map(v=>[v.datetime.slice(0,10),+v.close]).filter(p=>p[1]>0&&p[0]>=cut);
  if(pts.length<20)return{err:"none"};
  const out={day:new Date().toISOString().slice(0,10),pts};hCacheSet(t,out);return out;}catch(e){return{err:"net"};}}

/* ---------- Date and math helpers ---------- */
const d2n=s=>{const[y,m,d]=s.split("-").map(Number);return y+(m-1)/12+((d||1)-1)/365;};
const MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dName=s=>{const[y,m,d]=s.split("-").map(Number);return d?`${MN[m-1]} ${d}, ${y}`:`${MN[m-1]} ${y}`;};
const mName=s=>{const[y,m]=s.split("-").map(Number);return MN[m-1]+" "+y;};
function hStats(pts){const a=pts[0],b=pts[pts.length-1];
 const chg=(b[1]/a[1]-1)*100;
 let peak=pts[0],dd=0,ddPeak=null,ddLow=null;for(const p of pts){if(p[1]>peak[1])peak=p;const d=p[1]/peak[1]-1;if(d<dd){dd=d;ddPeak=peak;ddLow=p;}}
 let rec=null;if(ddPeak){const i=pts.indexOf(ddLow);for(let j=i;j<pts.length;j++)if(pts[j][1]>=ddPeak[1]){rec=pts[j];break;}}
 const mo={};pts.forEach(p=>{const k=p[0].slice(0,7);if(!mo[k])mo[k]={o:p[1]};mo[k].c=p[1];});
 const ms=Object.keys(mo).sort();const mret=ms.map((k,i)=>{const prev=i?mo[ms[i-1]].c:mo[k].o;return[k,(mo[k].c/prev-1)*100];});
 const up=mret.filter(x=>x[1]>0).length;
 let hi=pts[0],lo=pts[0];pts.forEach(p=>{if(p[1]>hi[1])hi=p;if(p[1]<lo[1])lo=p;});
 let big=null;for(let i=1;i<pts.length;i++){const r=(pts[i][1]/pts[i-1][1]-1)*100;if(!big||Math.abs(r)>Math.abs(big[1]))big=[pts[i][0],r];}
 return{a,b,chg,dd:dd*100,ddPeak,ddLow,rec,mret,up,hi,lo,big};}
function hMarkers(t,pts){const lo=d2n(pts[0][0]),hi=d2n(pts[pts.length-1][0]);const out=[];
 RECENT_EVENTS.forEach(e=>{const x=d2n(e.d);if(x>=lo&&x<=hi)out.push({x,d:e.d,label:dName(e.d),t:e.t,w:e.w,k:e.k,mk:true});});
 (STOCK_EVENTS[t]||[]).forEach(e=>{const x=d2n(e.d);if(x>=lo&&x<=hi)out.push({x,d:e.d,label:dName(e.d),t:e.t,w:e.w,k:e.k,co:true});});
 out.sort((p,q)=>p.x-q.x);out.forEach((m,i)=>m.n=i+1);return out;}
function priceAt(pts,x){let best=pts[0];for(const p of pts){if(d2n(p[0])<=x)best=p;else break;}return best[1];}

/* ---------- Chart (SVG) ---------- */
function hChart(pts,marks,opt){const W=760,H=300,L=56,R=14,T=12,B=28;
 let vis=pts;if(opt.range!=="12"){const cut=d2n(pts[pts.length-1][0])-(+opt.range)/12;vis=pts.filter(p=>d2n(p[0])>=cut);if(vis.length<2)vis=pts;}
 const x0=d2n(vis[0][0]);const lastX=d2n(vis[vis.length-1][0]);
 const pr=opt.proj;const x1=pr?Math.max(lastX,lastX+pr.yrs):lastX;
 let vals=vis.map(p=>p[1]);if(pr){[pr.bad,pr.mid,pr.good].forEach(g=>vals.push(pr.p*Math.pow(1+g/100,pr.yrs)));vals.push(pr.p);}
 const mn=Math.min(...vals),mx=Math.max(...vals);const pad=(mx-mn)*0.06||mx*0.05;const fmn=mn-pad,fmx=mx+pad;
 const X=x=>L+(x-x0)/((x1-x0)||1)*(W-L-R),Y=v=>T+(1-(v-fmn)/((fmx-fmn)||1))*(H-T-B);
 const ticks=[];const step=niceStep((mx-mn)/4||1);for(let v=Math.ceil(fmn/step)*step;v<=fmx;v+=step)ticks.push(v);
 const yl=ticks.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1e2b24"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" fill="#7f9488" font-size="11">${shortMoney(v)}</text>`).join("");
 // x labels: months (or years when a projection stretches the chart)
 const xl=[];if(x1-x0<=1.6){const s=new Date(vis[0][0]+"T12:00:00Z");let y=s.getUTCFullYear(),m=s.getUTCMonth()+1;const every=(x1-x0)>0.6?2:1;let i=0;
   while(true){const x=y+m/12;if(x>x1)break;if(x>=x0&&i++%every===0)xl.push(`<line x1="${X(x)}" x2="${X(x)}" y1="${T}" y2="${H-B}" stroke="#16211b"/><text x="${X(x)}" y="${H-8}" text-anchor="middle" fill="#7f9488" font-size="11">${MN[m%12]}${m%12===0?" "+(y+1):""}</text>`);m++;if(m>12){m=1;y++;}}}
  else{for(let y=Math.ceil(x0);y<=x1;y++)xl.push(`<line x1="${X(y)}" x2="${X(y)}" y1="${T}" y2="${H-B}" stroke="#16211b"/><text x="${X(y)}" y="${H-8}" text-anchor="middle" fill="#7f9488" font-size="11">${y}</text>`);}
 const path=vis.map((p,i)=>(i?"L":"M")+X(d2n(p[0])).toFixed(1)+","+Y(p[1]).toFixed(1)).join("");
 const area=path+`L${X(lastX).toFixed(1)},${H-B}L${X(x0).toFixed(1)},${H-B}Z`;
 let lastPx=-99,lift=0;const mk=marks.filter(m=>m.x>=x0&&m.x<=lastX).map(m=>{const v=priceAt(vis,m.x);const c=m.co?"#7fd1ff":"#f2a93b";const px=X(m.x);
  lift=px-lastPx<20?lift+22:0;lastPx=px;const cy=Math.max(T+10,Y(v)-lift);
  return`<g class="hmk" data-n="${m.n}" style="cursor:pointer"><line x1="${px}" x2="${px}" y1="${cy}" y2="${H-B}" stroke="${c}" stroke-dasharray="2 3" opacity=".55"/><circle cx="${px}" cy="${cy}" r="9" fill="#0d1210" stroke="${c}" stroke-width="2"/><text x="${px}" y="${cy+4}" text-anchor="middle" fill="${c}" font-size="10" font-weight="700">${m.n}</text></g>`;}).join("");
 let pj="";if(pr){const px=X(lastX),py=Y(pr.p);const end=g=>pr.p*Math.pow(1+g/100,pr.yrs);const ex=X(lastX+pr.yrs);
  const line=(g,c,lab)=>{const p2=[];for(let i=0;i<=24;i++){const tt=pr.yrs*i/24;p2.push(X(lastX+tt).toFixed(1)+","+Y(pr.p*Math.pow(1+g/100,tt)).toFixed(1));}
   return`<polyline points="${p2.join(" ")}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="6 4"/><text x="${ex-4}" y="${Y(end(g))-6}" text-anchor="end" fill="${c}" font-size="11" font-weight="700">${lab} ${shortMoney(end(g))}</text>`;};
  pj=`<rect x="${px}" y="${T}" width="${ex-px}" height="${H-T-B}" fill="#f2a93b" opacity=".05"/>${line(pr.good,"#46d27a","Good")}${line(pr.mid,"#f2a93b","Middle")}${line(pr.bad,"#ff6b5b","Bad")}<circle cx="${px}" cy="${py}" r="4" fill="#fff"/>`;}
 return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" id="hsvg" data-x0="${x0}" data-x1="${x1}" data-l="${L}" data-r="${R}" data-w="${W}">${yl}${xl.join("")}
  <path d="${area}" fill="#46d27a" opacity=".08"/><path d="${path}" fill="none" stroke="#46d27a" stroke-width="2"/>${pj}${mk}</svg>`;}
function niceStep(r){const p=Math.pow(10,Math.floor(Math.log10(r||1)));const n=r/p;return(n<1.5?1:n<3.5?2:n<7.5?5:10)*p;}
function shortMoney(v){return v>=1000?"$"+(v/1000).toFixed(v>=10000?0:1)+"k":v>=100?"$"+Math.round(v):v>=1?"$"+v.toFixed(v>=10?0:2):"$"+v.toFixed(2);}

/* ---------- Terminal section ---------- */
var HOPT={range:"12"};
function histSection(t){return`<h3>Price history: the last 12 months</h3><div id="hbox"><div class="dim">Loading price history…</div></div>
 <h3>Your projection <span class="dim" style="text-transform:none">(+15 XP)</span></h3><div id="pbox"></div>`;}

async function histMount(t){const box=document.getElementById("hbox");if(!box)return;
 const d=await hFetch(t);if(page!=="terminal"||pageArg!==t)return;
 if(d.err){box.innerHTML=`<div class="box dim">${d.err==="busy"?"Too many chart lookups this minute. Wait one minute, then open this Terminal again.":d.err==="nokey"?"Price history is not set up yet (missing Twelve Data key).":d.err==="net"?"Could not reach the price-history service. Check the internet connection and try again.":"Price history isn't available for "+esc(t)+" on our free data plan. Try another company."}</div>`;projMount(t,null);return;}
 const a=A();a.hseen=a.hseen||{};if(!a.hseen[t]){a.hseen[t]=today();save();}
 const pts=d.pts,s=hStats(pts),marks=hMarkers(t,pts);const thousand=1000*s.b[1]/s.a[1];
 const best=[...s.mret].sort((p,q)=>q[1]-p[1]).slice(0,2),worst=[...s.mret].sort((p,q)=>p[1]-q[1]).slice(0,2);
 const draw=()=>{const pr=(a.proj||{})[t];document.getElementById("hchart").innerHTML=hChart(pts,marks,{range:HOPT.range,proj:pr&&HOPT.showProj!==false?pr:null});wireChart(pts,marks);};
 box.innerHTML=`<div class="tbar" style="margin-bottom:6px">${[["1","1M"],["3","3M"],["6","6M"],["12","1Y"]].map(([v,l])=>`<span class="hbtn${HOPT.range===v?" on":""}" data-r="${v}">${l}</span>`).join("")}</div>
 <div style="position:relative"><div id="hchart"></div><div id="htip" class="htip" style="display:none"></div></div>
 <p class="dim" style="margin:4px 0 0">Daily closing prices, ${dName(s.a[0])} to ${dName(s.b[0])}. Tap a numbered dot to see why it moved. <span class="amb">● Market event</span> · <span style="color:#7fd1ff">● Company news</span></p>
 <div class="kv" style="margin-top:8px">
  <div><span class="amb">$1,000 invested one year ago</span><b>${money(thousand)} today</b><span class="dim">Price went ${money(s.a[1])} → ${money(s.b[1])}. Dividends not included.</span></div>
  <div><span class="amb">Change over the year</span><b class="${s.chg>=0?"tup":"tdn"}">${pct(s.chg)}</b><span class="dim">Year high ${money(s.hi[1])} (${dName(s.hi[0])}) · Year low ${money(s.lo[1])} (${dName(s.lo[0])})</span></div>
  <div><span class="amb">Worst drop from a high</span><b class="tdn">${s.dd.toFixed(0)}%</b><span class="dim">${s.ddPeak?dName(s.ddPeak[0])+" → "+dName(s.ddLow[0])+". "+(s.rec?"Back to the old high by "+dName(s.rec[0])+".":"It has not yet returned to that high."):""}</span></div>
  <div><span class="amb">Biggest one-day move</span><b class="${s.big&&s.big[1]>=0?"tup":"tdn"}">${s.big?pct(s.big[1]):"—"}</b><span class="dim">${s.big?"On "+dName(s.big[0])+". "+s.up+" up months · "+(s.mret.length-s.up)+" down months this year.":""}</span></div>
 </div>
 <h3>Why did it move?</h3>
 <div class="grid g2"><div class="box"><span class="tup">BEST MONTHS</span>${best.map(x=>hMonth(x,marks,t)).join("")}</div><div class="box"><span class="tdn">WORST MONTHS</span>${worst.map(x=>hMonth(x,marks,t)).join("")}</div></div>
 <div id="hmlist">${marks.length?`<details style="margin-top:6px"><summary class="amb" style="cursor:pointer">All ${marks.length} events on this chart</summary>${marks.map(m=>hMarkRow(m)).join("")}</details>`:""}</div>
 <details style="margin-top:6px"><summary class="amb" style="cursor:pointer">What makes a stock go up or down?</summary>${Object.entries(WHY_KINDS).map(([k,v])=>`<p style="margin:.4em 0"><b style="color:#fff">${esc(k)}:</b> ${esc(v)}</p>`).join("")}
  <p style="margin:.4em 0" class="dim">Most day-to-day moves have no clear reason at all. They are just buyers and sellers changing their minds. Over many years, profits matter most.</p></details>`;
 document.querySelectorAll(".hbtn[data-r]").forEach(b=>b.onclick=()=>{HOPT.range=b.dataset.r;document.querySelectorAll(".hbtn[data-r]").forEach(x=>x.classList.toggle("on",x===b));draw();});
 draw();projMount(t,{pts,s,redraw:draw});}

function hMonth([k,r],marks,t){const near=marks.filter(m=>m.d.slice(0,7)===k);
 return`<div style="margin:6px 0"><b style="color:#fff">${mName(k)}: <span class="${r>=0?"tup":"tdn"}">${pct(r)}</span></b>${near.length?`<div class="dim">What happened that month:</div>`+near.map(m=>`<div class="dim" style="color:#d8e6dc;font-size:.85rem">• <b>${esc(m.t)}</b> (${esc(m.k)}): ${esc(m.w)}</div>`).join("")+(near.some(m=>m.mk)?`<div class="dim">Did ${esc(t)} move with the market or against it? Why might that be?</div>`:""):`<div class="dim">No single headline explains this month. It was most likely a change in profits or in what investors expected. What do you think happened?</div>`}</div>`;}
function hMarkRow(m){return`<p style="margin:.4em 0"><span class="${m.co?"":"amb"}" style="${m.co?"color:#7fd1ff":""};font-weight:700">${m.n}. ${esc(m.label)}</span> <b style="color:#fff">${esc(m.t)}</b> <span class="dim">(${esc(m.k)})</span><br>${esc(m.w)}</p>`;}

function wireChart(pts,marks){const svg=document.getElementById("hsvg"),tip=document.getElementById("htip");if(!svg)return;
 const x0=+svg.dataset.x0,x1=+svg.dataset.x1,L=+svg.dataset.l,R=+svg.dataset.r,W=+svg.dataset.w;
 svg.querySelectorAll(".hmk").forEach(g=>g.onclick=ev=>{ev.stopPropagation();const m=marks.find(q=>q.n==g.dataset.n);
  tip.innerHTML=`<b style="color:${m.co?"#7fd1ff":"#f2a93b"}">${esc(m.label)}: ${esc(m.t)}</b><br>${esc(m.w)}<br><span class="dim">Why it moved: ${esc(m.k)}</span>`;tip.style.display="block";tip.style.left="8px";tip.style.right="8px";tip.style.top="8px";tip._pin=true;});
 svg.onmousemove=ev=>{if(tip._pin)return;const r=svg.getBoundingClientRect();const x=x0+((ev.clientX-r.left)/r.width*W-L)/(W-L-R)*(x1-x0);
  let best=null;for(const p of pts){if(!best||Math.abs(d2n(p[0])-x)<Math.abs(d2n(best[0])-x))best=p;}if(!best||x>d2n(pts[pts.length-1][0])+0.01){tip.style.display="none";return;}
  tip.innerHTML=`<b>${dName(best[0])}</b> ${money(best[1])}`;tip.style.display="block";tip.style.right="auto";tip.style.top="8px";tip.style.left=Math.min(Math.max(ev.clientX-r.left+10,4),r.width-150)+"px";};
 svg.onmouseleave=()=>{if(!tip._pin)tip.style.display="none";};
 svg.onclick=()=>{tip._pin=false;tip.style.display="none";};}

/* ---------- Projections ---------- */
function projMount(t,H){const box=document.getElementById("pbox");if(!box)return;const a=A();a.proj=a.proj||{};const pr=a.proj[t];
 const live=H?H.s.b[1]:null;const cg=H?H.s.chg:null;
 const check=pr?(()=>{const el=(Date.now()-new Date(pr.d+"T12:00:00").getTime())/31557600000;if(el<1/12)return`<p class="dim">Check back in a month or more to see how your projection is doing.</p>`;
  const now=live??pr.p;const exp=g=>pr.p*Math.pow(1+g/100,el);const close=[["bad",pr.bad],["middle",pr.mid],["good",pr.good]].sort((p,q)=>Math.abs(exp(p[1])-now)-Math.abs(exp(q[1])-now))[0][0];
  return`<div class="box"><span class="amb">CHECK-IN</span> ${(el*12).toFixed(0)} months since your projection. The price went ${money(pr.p)} → ${money(now)}. So far it is closest to your <b style="color:#fff">${close} case</b>. Remember: a short time tells you little about a long-term projection.</div>`;})():"";
 const m0=Math.round(Math.max(-10,Math.min(12,cg==null?7:cg/2)));const v=pr||{yrs:3,bad:m0-10,mid:m0,good:m0+8,why:""};
 box.innerHTML=`${pr?`<p>Saved ${esc(pr.d)} at ${money(pr.p)}. Your three paths are drawn on the chart as dashed lines.</p>${check}`:`<p>Nobody can predict prices. Professionals build <b style="color:#fff">scenarios</b> instead: a bad case, a middle case and a good case. Pick a yearly growth rate for each and explain your thinking.</p>`}
 ${cg!=null?`<p class="dim">Hint: this stock moved ${pct(cg)} over the past year. One year is a short time. The whole U.S. market has averaged roughly 10% per year over the long run. Will next year look like this year?</p>`:""}
 <div class="kv"><div><span class="amb">Years ahead</span><select id="pyrs" style="background:#131b17;color:#fff;border-color:#24332b">${[1,2,3,5].map(y=>`<option ${v.yrs==y?"selected":""}>${y}</option>`).join("")}</select></div>
 ${[["bad","Bad case","tdn"],["mid","Middle case","amb"],["good","Good case","tup"]].map(([k,l,c])=>`<div><span class="${c}">${l}: <b id="pv-${k}" style="display:inline">${v[k]}%</b> per year</span><input type="range" min="-30" max="40" step="1" value="${v[k]}" data-pk="${k}" style="padding:0;border:0;background:none"><span class="dim" id="pe-${k}"></span></div>`).join("")}</div>
 <label><span style="color:#fff">Why did you pick these numbers? What would have to happen for the good case? For the bad case? (at least 25 words)</span><textarea id="pwhy" style="min-height:4.5em;margin-top:4px">${esc(v.why||"")}</textarea></label>
 <button id="psave" style="margin-top:8px">${pr?"Update projection":"Save projection 🔭"}</button>${H?` <button class="ghost small" id="ptog" style="margin-top:8px;color:#d8e6dc;border-color:#24332b">${HOPT.showProj===false?"Show":"Hide"} projection on chart</button>`:""}`;
 const lg=(a.plog&&a.plog[t]||[]).slice(-1)[0];const base=(lg&&lg[0]===today()?lg[1]:null)??live??(lg||[])[1];
 const upd=()=>{const yrs=+document.getElementById("pyrs").value;["bad","mid","good"].forEach(k=>{const g=+document.querySelector(`[data-pk="${k}"]`).value;document.getElementById("pv-"+k).textContent=g+"%";
  const e=document.getElementById("pe-"+k);e.textContent=base?`${money(base)} → ${money(base*Math.pow(1+g/100,yrs))} in ${yrs} yr`:"";});};
 document.querySelectorAll("[data-pk]").forEach(r=>r.oninput=upd);document.getElementById("pyrs").onchange=upd;upd();
 document.getElementById("pwhy").oninput=e=>{if(pr){pr.why=e.target.value;save();}};
 const tg=document.getElementById("ptog");if(tg)tg.onclick=()=>{HOPT.showProj=HOPT.showProj===false;tg.textContent=(HOPT.showProj===false?"Show":"Hide")+" projection on chart";H.redraw();};
 document.getElementById("psave").onclick=()=>{const g=k=>+document.querySelector(`[data-pk="${k}"]`).value;const bad=g("bad"),mid=g("mid"),good=g("good");
  if(!(bad<=mid&&mid<=good))return toast("Bad case ≤ middle case ≤ good case, please.");
  const why=document.getElementById("pwhy").value;if(words(why)<25)return toast("Explain your thinking in at least 25 words.");
  if(!base)return toast("No current price yet. Try again in a moment.");
  const first=!a.proj[t];a.proj[t]={d:today(),p:base,from:today(),yrs:+document.getElementById("pyrs").value,bad,mid,good,why};
  if(first)award("pj-"+t,15);save();toast(first?"Projection saved 🔭":"Projection updated ✓");HOPT.showProj=true;if(H)H.redraw();projMount(t,H);};}

/* ---------- Teacher view ---------- */
function teacherProj(d){const p=(d.analyst||{}).proj||{};const rows=Object.entries(p).map(([t,v])=>`<div style="border-bottom:1px solid var(--line);padding:.5em 0"><b>🔭 ${esc(t)}</b> (${esc(v.d)}, price ${money(v.p)}, ${v.yrs} yr): bad ${v.bad}% · middle ${v.mid}% · good ${v.good}% per year<p style="margin:.3em 0"><i>Reasoning:</i> ${esc(v.why)}</p></div>`).join("");
 const seen=Object.keys((d.analyst||{}).hseen||{});
 return`<div class="card" style="margin-top:12px"><h3>📈 Price history and projections</h3><p class="muted">Charts studied: ${seen.length?esc(seen.join(", ")):"none yet"}</p>${rows||'<p class="muted">No projections yet.</p>'}</div>`;}

(function(){const s=document.createElement("style");s.textContent=`
.term .hbtn{cursor:pointer;user-select:none}.term .hbtn.on{background:#f2a93b;color:#0d1210;border-color:#f2a93b;font-weight:700}
.term .htip{position:absolute;background:#0d1210ee;border:1px solid #f2a93b;border-radius:8px;padding:6px 9px;font-size:.82rem;color:#d8e6dc;pointer-events:none;max-width:420px}
.term input[type=range]{width:100%;accent-color:#f2a93b}`;document.head.appendChild(s);})();
