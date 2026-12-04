// Investor Academy - 🎮 Challenges (loads before the main script).
// Four activities that are NOT trading: Market Detective (real stock moves from the past 12 months),
// Company Showdown (real company numbers from Finnhub), Money Math Sprint and CEO Challenge.
// Progress lives in S.arena and saves with the rest of the student data. No new Supabase tables.
// XP is for learning and effort only, never for stock prices, and is capped each day.

/* ================= Market Detective: real cases from the past 12 months ================= */
window.DETECTIVE = [
 {id:"D1",tk:"NVDA",date:"Nov 23, 2026",head:"Nvidia: +31% in ONE day",
  setup:"Nvidia is one of the most valuable companies in the world. On Monday, November 23, its stock jumped about 31% in a single day. For a company this big, that added hundreds of billions of dollars of value in a few hours. The whole S&P 500 rose about 5%, its best day since April 2025.",
  q:"What caused the jump?",opts:["Nvidia announced a stock split","Nvidia's board brought back its CEO, who had suddenly resigned 11 days earlier","The government bought Nvidia shares","Nvidia paid a giant one-time dividend"],a:1,
  ex:"Nvidia's founder and CEO had resigned on November 12 during an investigation, and the stock fell hard as investors worried about who would lead the company. When the board reinstated him, that uncertainty disappeared and buyers rushed back in.",
  think:"Why can one person, the CEO, change the value of a giant company so much? Use the word uncertainty in your answer."},
 {id:"D2",tk:"NVDA",date:"Nov 12–20, 2026",head:"Nvidia falls, even with record sales",
  setup:"On November 17, Nvidia reported that its sales had roughly doubled compared with a year earlier, a record. But its stock kept falling that week, and the whole market fell seven days in a row.",
  q:"How can a stock fall when sales are at a record?",opts:["The sales numbers were fake","Investors care about the future: the CEO had just resigned and the company said profit margins would shrink a little","Nvidia stopped selling chips","Stock prices never react to sales"],a:1,
  ex:"Stock prices are based on what investors expect in the future, not only on last quarter. A leadership crisis and a warning about slightly lower margins outweighed the great sales report.",
  think:"Explain in your own words why a stock can fall even when the business is growing."},
 {id:"D3",tk:"MRNA",date:"Aug 19, 2026",head:"Moderna: +177% in one day, then −20%",
  setup:"Moderna's stock rose about 177% in one day, almost tripling. The very next day it fell about 20%.",
  q:"What news caused the huge jump?",opts:["Moderna was bought by another company","Its cancer vaccine for melanoma (a skin cancer), made with Merck, worked in a large late-stage trial","It won a lawsuit","It announced a new COVID vaccine"],a:1,
  ex:"A successful late-stage trial means a new medicine could reach the market and earn billions. Investors raced to buy. The next day, some took profits and others decided the price had run too far, too fast.",
  think:"Why would a stock fall 20% the very next day after amazing news? Give at least one reason."},
 {id:"D4",tk:"XOM",date:"March 2026",head:"Exxon rises while the market falls",
  setup:"In March 2026 the S&P 500 fell to its lowest point of the year. But oil companies like Exxon Mobil and Chevron went UP. Energy ended up the best-performing sector of 2026.",
  q:"Why did oil companies rise while most stocks fell?",opts:["Oil companies are always safe","The Strait of Hormuz closed during the war with Iran, so oil prices shot up and oil producers earned more","Exxon announced a new electric car","The government banned oil imports"],a:1,
  ex:"When oil prices rise, every barrel an oil company sells brings in more money. The same event that hurt most companies (higher fuel costs) helped the companies that sell the fuel.",
  think:"Name a kind of company that is HURT by high oil prices and explain why."},
 {id:"D5",tk:"MU",date:"2026",head:"Micron more than doubles this year",
  setup:"Micron makes memory chips, the parts that store data in computers and phones. Its stock rose more than 150% in 2026.",
  q:"What drove Micron's rise?",opts:["Phones got cheaper","Artificial intelligence data centers needed far more memory chips than factories could make, so prices and profits rose","Micron stopped paying taxes","Micron merged with Apple"],a:1,
  ex:"When demand is much bigger than supply, prices rise. Memory chips became scarce because AI computers use enormous amounts of memory. Micron could charge more for every chip.",
  think:"Memory chip prices have crashed before when factories caught up. What could end this shortage, and what would that do to Micron's profits?"},
 {id:"D6",tk:"",date:"Jun 12, 2026",head:"SpaceX's IPO jumps 19% on day one",
  setup:"SpaceX sold shares to the public for the first time in the biggest initial public offering (IPO) in history. Its shares closed 19% above the offering price on the first day.",
  q:"Why do hot IPOs often jump on the first day?",opts:["The law requires it","Banks usually set the offering price a little low so every share sells, and many investors who couldn't get shares in the IPO buy on day one","The company buys its own shares","First-day prices are not real prices"],a:1,
  ex:"The offering price is set by the company and its banks before trading starts. If more people want shares than were sold, those buyers bid the price up once trading begins.",
  think:"Would you buy a famous company's stock on its first day of trading? Give one reason for and one reason against."},
 {id:"D7",tk:"SPY",date:"Sep 16, 2026",head:"The Fed raises rates and the Dow drops 600 points",
  setup:"Fuel costs had pushed inflation up, so the Federal Reserve raised interest rates to 3.75%–4.00% and hinted it might raise them again. The Dow fell about 600 points that day.",
  q:"Why do higher interest rates often push stock prices down?",opts:["Higher rates close the stock market","Borrowing costs more for companies, and safe savings and bonds pay more, so some investors move money out of stocks","Rates only affect banks","Higher rates make companies pay more dividends"],a:1,
  ex:"Higher rates squeeze companies that borrow and make safe choices (like bonds) more attractive. Investors then pay less for each dollar of future profits.",
  think:"Which kinds of companies are hurt most by higher interest rates? Explain why."},
 {id:"D8",tk:"SPY",date:"Feb 28 – Mar 30, 2026",head:"The market's spring slide",
  setup:"Stocks were at record highs in February. A month later, on March 30, the S&P 500 hit its lowest close of the year. Over the same weeks, the price of a barrel of oil rose from about $72 to over $110.",
  q:"What was the main cause of the slide?",opts:["A computer glitch","A war with Iran closed the Strait of Hormuz, oil prices soared, and investors feared higher costs and inflation","Companies reported losses all at once","The stock market closed for a month"],a:1,
  ex:"Oil is used to make and ship almost everything. When it suddenly costs much more, profits shrink across the economy and inflation rises, so investors pay less for stocks.",
  think:"Explain how a war far away can change the price of a stock in your portfolio."},
 {id:"D9",tk:"SPY",date:"Apr 7, 2026",head:"Stocks rally before the war is over",
  setup:"On April 7 a two-week ceasefire was announced and the Strait of Hormuz began to reopen. Stocks started a strong recovery, even though there was no peace deal yet.",
  q:"Why did stocks rise before the war actually ended?",opts:["Markets look ahead: prices move on what investors expect, not only on what has already happened","The ceasefire made companies' sales jump the next day","The government ordered stocks to rise","Prices always rise in April"],a:0,
  ex:"Investors try to price in the future. When the chance of a long oil shock dropped, they bought before the good news was official. Waiting for certainty usually means paying higher prices.",
  think:"What is the risk of waiting until all the bad news is over before you invest? Explain."},
 {id:"D10",tk:"SPY",date:"Nov 20, 2026",head:"One company drags down the whole market",
  setup:"On November 20 the S&P 500 closed more than 10% below its record, a correction. The slide was led by Nvidia. Today the 10 biggest companies make up about 40% of the S&P 500.",
  q:"Why can one company move an index of 500 companies so much?",opts:["Each company counts equally","The S&P 500 is weighted by company size, so giant companies like Nvidia count far more than small ones","Nvidia owns the other 499 companies","Indexes only track tech companies"],a:1,
  ex:"In a size-weighted index, a company worth trillions moves the index much more than one worth a few billion. Owning an index fund spreads your money, but a big share still rides on a few giants.",
  think:"If you own an S&P 500 fund, are you as diversified as you think? Explain your answer."},
 {id:"D11",tk:"XOM",date:"Jun 15, 2026",head:"Peace news: which stocks fall?",
  setup:"The U.S. and Iran announced a framework to end the war. Oil prices fell about 4.5% and stock markets around the world rose.",
  q:"Which kind of stock was most likely to FALL on this good news?",opts:["Airlines","Oil producers like Exxon and Chevron","Restaurants","Online shopping companies"],a:1,
  ex:"Peace meant oil would flow again and prices would drop. That is good for companies that BUY fuel (airlines, shippers) and bad for companies that SELL it.",
  think:"Good news for the world can be bad news for some companies. Explain why, using this example."},
 {id:"D12",tk:"SPY",date:"Feb 6, 2026",head:"The Dow passes 50,000",
  setup:"The Dow Jones Industrial Average closed above 50,000 for the first time ever. News headlines celebrated the milestone.",
  q:"Does crossing a round number like 50,000 make the companies in the Dow more valuable?",opts:["Yes, round numbers attract investors and add value","No. The milestone is just a number. Value comes from the companies' profits and future","Yes, the Dow pays a bonus at 50,000","No, because the Dow is fake"],a:1,
  ex:"Milestones make headlines and can affect feelings, but a company is worth the same at 49,999 as at 50,001. Professionals pay attention to profits, not round numbers.",
  think:"Why do you think news headlines love round-number milestones? Should an investor care?"}
];

/* ================= helpers ================= */
function AR(){S.arena=S.arena||{det:{},sd:{n:0,right:0,streak:0,best:0,log:[]},sp:{best:{},plays:[]},ceo:{best:null,games:[]}};return S.arena;}
var ARENA_RET=null;  // session number that sent the student here (for the session's Daily Challenge)
function arenaDayXP(kind,amt,max){const k=`ar-${kind}-${today()}-`;let i=0;while(S.xpLog[k+i])i++;if(i<max)award(k+i,amt);}
function arenaGood(txt,prompt,min){const n=words(txt);if(n<min)return`Write at least ${min} real words.`;if(window.IAQ&&!IAQ.relevant(txt,prompt))return"Connect your answer to the question. Use ideas from the question in your answer.";return"";}
function arenaDone(kind){if(ARENA_RET==null)return"";const st=S.sessions[ARENA_RET];if(!st)return"";
 const need=(st.chKind||kind);if(need!==kind)return"";
 if(kind==="sd"&&(st.chSd||0)<3)return`<p class="muted">Daily Challenge: ${st.chSd||0} of 3 rounds done.</p>`;
 st.chDone=true;save();return`<div class="fb ok">✅ Daily Challenge complete! <button onclick="ARENA_RET=null;go('learn')">Back to your session ▶</button></div>`;}

/* ================= Hub page ================= */
function pArena(m){const R=AR();const arg=String(pageArg||"");
 if(arg.startsWith("det:"))return arDetective(m,arg.slice(4));
 if(arg==="det")return arDetList(m);
 if(arg==="sd")return arShowdown(m);
 if(arg==="sp")return arSprint(m);
 if(arg==="ceo")return arCEO(m);
 const solved=Object.values(R.det).filter(x=>x.done).length;
 const best=Object.values(R.sp.best).reduce((a,b)=>Math.max(a,b),0);
 const card=(k,ic,t,d,stat)=>`<div class="card arc" onclick="go('arena','${k}')"><div style="font-size:2.2rem">${ic}</div><h2 style="margin:.2em 0">${t}</h2><p class="muted" style="margin:0 0 .5em">${d}</p><span class="pill">${stat}</span></div>`;
 m.innerHTML=`<div class="wrap"><div class="an-hero"><h1>🎮 Challenges</h1><p>No trading here. These are puzzles, competitions and simulations that use real companies and real news from the past 12 months.</p></div>
 ${ARENA_RET!=null?`<div class="fb ok" style="margin-top:10px">You came here from Session ${ARENA_RET}'s Daily Challenge. <a href="#" onclick="ARENA_RET=null;go('learn');return false">Back to the session</a></div>`:""}
 <div class="grid g2" style="margin-top:14px">
 ${card("det","🕵️","Market Detective","Real stock moves from the past year. Figure out WHY the price moved before you see the answer.",`${solved} / ${DETECTIVE.length} cases solved`)}
 ${card("sd","⚔️","Company Showdown","Two real companies, one question. Which has the higher profit margin? Faster growth? Check with live numbers.",`${R.sd.right} right · best streak ${R.sd.best}`)}
 ${card("sp","⏱️","Money Math Sprint","90 seconds of percent changes, P/E ratios, margins and compound growth. Beat your personal best.",best?`Personal best: ${best}`:"No score yet")}
 ${card("ceo","🏭","CEO Challenge","Run Summit Bikes for 8 quarters. Set prices, spend on ads, borrow, build a factory. Don't run out of cash!",R.ceo.best!=null?`Best company value: ${money(R.ceo.best)}`:"Not played yet")}
 </div></div>`;}

/* ================= Market Detective ================= */
function arDetList(m){const R=AR();
 m.innerHTML=`<div class="wrap lcard"><button class="ghost small" onclick="go('arena')">◀ Challenges</button><div class="card" style="margin-top:10px"><h1>🕵️ Market Detective</h1><p>Every case is a real stock move from the past 12 months. Read the clues, pick the cause, then explain your thinking. +15 XP per case.</p>
 ${DETECTIVE.map(c=>{const st=R.det[c.id]||{};return`<div class="an-ls" onclick="go('arena','det:${c.id}')"><span>${st.done?(st.pick===c.a?"✅":"🟡"):"🔎"}</span><b>${esc(c.head)}</b><span class="muted">${esc(c.date)}</span></div>`;}).join("")}</div></div>`;}
function arDetective(m,id){const R=AR();const c=DETECTIVE.find(x=>x.id===id);if(!c)return go("arena","det");const st=R.det[id]=R.det[id]||{};
 const i=DETECTIVE.indexOf(c),nx=DETECTIVE[i+1];
 m.innerHTML=`<div class="wrap lcard"><button class="ghost small" onclick="go('arena','det')">◀ All cases</button><div class="card" style="margin-top:10px">
 <div class="row"><span class="pill">Case ${i+1} of ${DETECTIVE.length}</span><span class="muted sp">${esc(c.date)}</span>${c.tk&&COMAP[c.tk]?`<button class="ghost small" onclick="go('terminal','${c.tk}')">📈 See the ${c.tk} chart</button>`:""}</div>
 <h1 style="margin:.3em 0">${esc(c.head)}</h1><p style="font-size:1.08em">${esc(c.setup)}</p>
 <h3>${esc(c.q)}</h3>${c.opts.map((o,j)=>{let k="";if(st.pick!=null)k=j===c.a?"right":j===st.pick?"wrong":"";return`<button class="choice ${k}" data-dp="${j}" ${st.pick!=null?"disabled":""}>${esc(o)}</button>`;}).join("")}
 ${st.pick!=null?`<div class="fb ${st.pick===c.a?"ok":"no"}">${st.pick===c.a?"Case cracked! ":"Not quite. "}${esc(c.ex)}</div>
  <h3>🧠 Think deeper</h3><p>${esc(c.think)}</p><textarea id="dthink" ${st.done?"disabled":""} style="min-height:5em">${esc(st.why||"")}</textarea>
  ${st.done?`<p class="fb ok">Case closed ✓</p>${arenaDone("det")}${nx?`<button onclick="go('arena','det:${nx.id}')">Next case ▶</button>`:`<button onclick="go('arena','det')">All cases</button>`}`:`<p class="muted">At least 15 real words.</p><button id="dsub">Close the case ✓</button>`}`:""}
 </div></div>`;
 document.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{st.pick=+b.dataset.dp;save();render();});
 const t=$("#dthink");if(t)t.oninput=()=>{st.why=t.value;save();};
 const sb=$("#dsub");if(sb)sb.onclick=()=>{const e=arenaGood(st.why,c.think,15);if(e)return toast(e);st.done=today();award("det-"+c.id,st.pick===c.a?15:10);save();render();};}

/* ================= Company Showdown ================= */
const SD_CATS=[
 {k:"margin",q:"Which company keeps more PROFIT from each $1 of sales? (higher net profit margin)",get:m=>pick(m,"netProfitMarginTTM","netProfitMarginAnnual"),fmt:v=>v.toFixed(1)+"%",hint:"Think about the type of business. Software and medicine often keep a lot; stores and airlines keep little."},
 {k:"growth",q:"Which company's SALES grew faster over the past year?",get:m=>pick(m,"revenueGrowthTTMYoy","revenueGrowthQuarterlyYoy"),fmt:v=>(v>=0?"+":"")+v.toFixed(1)+"%",hint:"Which one is riding a bigger trend right now?"},
 {k:"pe",q:"Which stock is more EXPENSIVE for each $1 of profit? (higher P/E ratio)",get:m=>{const v=pick(m,"peTTM","peBasicExclExtraTTM","peNormalizedAnnual");return v!=null&&v>0&&v<1000?v:null;},fmt:v=>v.toFixed(1),hint:"Investors pay more for companies they expect to grow fast."},
 {k:"ret",q:"Which stock did BETTER over the past 12 months?",get:m=>pick(m,"52WeekPriceReturnDaily"),fmt:v=>(v>=0?"+":"")+v.toFixed(1)+"%",hint:"Think about the news of the past year: oil, AI, interest rates."},
 {k:"cap",q:"Which company is BIGGER? (higher total market value)",get:m=>pick(m,"marketCapitalization"),fmt:v=>bigMoney(v),hint:"Market value = share price × number of shares."},
 {k:"div",q:"Which stock pays the higher DIVIDEND yield?",get:m=>{const v=pick(m,"currentDividendYieldTTM","dividendYieldIndicatedAnnual");return v;},fmt:v=>v.toFixed(2)+"%",hint:"Older, steady companies usually pay more of their profit as dividends."}
];
var SDR=null;  // current round (memory only)
async function sdNewRound(){const pool=COS.filter(c=>c.sec!=="ETF");
 for(let tries=0;tries<6;tries++){const a=pool[Math.floor(Math.random()*pool.length)];const same=pool.filter(c=>c.sec===a.sec&&c.t!==a.t);const b=(Math.random()<0.6&&same.length?same:pool.filter(c=>c.t!==a.t))[Math.floor(Math.random()*(same.length?same.length:pool.length-1))]||pool[0];
  if(!b||b.t===a.t)continue;const [da,db]=await Promise.all([tData(a.t),tData(b.t)]);
  const cats=SD_CATS.filter(c=>{const x=c.get(da.m),y=c.get(db.m);return x!=null&&y!=null&&Math.abs(x-y)>Math.max(0.05*Math.max(Math.abs(x),Math.abs(y)),0.3);});
  if(!cats.length)continue;const cat=cats[Math.floor(Math.random()*cats.length)];
  return{a,b,cat,va:cat.get(da.m),vb:cat.get(db.m),pick:null,why:""};}
 return null;}
async function arShowdown(m){const R=AR();
 const shell=inner=>`<div class="wrap lcard"><button class="ghost small" onclick="go('arena')">◀ Challenges</button><div class="card" style="margin-top:10px"><div class="row"><h1 class="sp" style="margin:0">⚔️ Company Showdown</h1><span class="pill">✅ ${R.sd.right} / ${R.sd.n} · 🔥 streak ${R.sd.streak} · best ${R.sd.best}</span></div>${inner}</div></div>`;
 if(!SDR){m.innerHTML=shell(`<p class="muted">Picking two companies and loading their real numbers…</p>`);SDR=await sdNewRound();if(page!=="arena"||pageArg!=="sd")return;
  if(!SDR){m.innerHTML=shell(`<p class="fb no">Couldn't load company numbers right now (the price service may be busy). Wait a minute and try again.</p><button onclick="go('arena','sd')">Try again</button>`);return;}}
 const r=SDR,show=r.pick!=null;const win=r.va>r.vb?"a":"b";
 const side=(c,k,v)=>`<div class="card sdcard ${show?(win===k?"sdwin":"sdlose"):""} ${r.pick===k?"sdpick":""}" ${show?"":`data-sp="${k}"`}><div style="font-size:2rem">${c.ic||"🏢"}</div><h2 style="margin:.2em 0">${esc(c.n)} <span class="muted">${esc(c.t)}</span></h2><p class="muted" style="margin:0">${esc(c.sec)}${c.ind?" · "+esc(c.ind):""}</p>
  ${c.adv?`<p style="margin:.5em 0"><b>The story:</b> ${esc(c.what)}</p>`:`<p style="margin:.5em 0"><b>What it does:</b> ${esc(c.what)}</p><p style="margin:.5em 0"><b>How it makes money:</b> ${esc(c.money)}</p>`}
  ${show?`<div class="stat" style="margin-top:8px"><span>${esc(r.cat.k==="cap"?"Market value":r.cat.k==="pe"?"P/E ratio":r.cat.k==="ret"?"12-month return":r.cat.k==="div"?"Dividend yield":r.cat.k==="growth"?"Sales growth":"Net profit margin")}</span><b>${r.cat.fmt(v)}</b></div>`:`<button style="margin-top:8px;width:100%">Pick ${esc(c.t)}</button>`}</div>`;
 m.innerHTML=shell(`<h3 style="font-size:1.25em">${esc(r.cat.q)}</h3><p class="muted">💡 ${esc(r.cat.hint)}</p>
 <label><b>Your reason (at least 8 real words), then pick a company:</b><textarea id="sdw" ${show?"disabled":""} style="min-height:3.5em">${esc(r.why)}</textarea></label>
 <div class="grid g2" style="margin-top:10px">${side(r.a,"a",r.va)}${side(r.b,"b",r.vb)}</div>
 ${show?`<div class="fb ${r.pick===win?"ok":"no"}">${r.pick===win?"Correct! ":"Not this time. "}${esc((win==="a"?r.a:r.b).n)} wins on this one. Numbers are the latest available from Finnhub.</div>${arenaDone("sd")}<button id="sdnext">Next showdown ▶</button>`:""}`);
 const w=$("#sdw");if(w)w.oninput=()=>{r.why=w.value;};
 document.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{r.why=$("#sdw").value;const e=arenaGood(r.why,r.cat.q+" "+r.a.n+" "+r.b.n+" "+r.a.what+" "+r.b.what,8);if(e)return toast(e);
  r.pick=b.dataset.sp;const ok=r.pick===win;R.sd.n++;if(ok){R.sd.right++;R.sd.streak++;R.sd.best=Math.max(R.sd.best,R.sd.streak);}else R.sd.streak=0;
  R.sd.log.push({d:today(),a:r.a.t,b:r.b.t,cat:r.cat.k,pick:r.pick==="a"?r.a.t:r.b.t,ok,why:r.why});if(R.sd.log.length>60)R.sd.log.shift();
  if(ARENA_RET!=null&&S.sessions[ARENA_RET])S.sessions[ARENA_RET].chSd=(S.sessions[ARENA_RET].chSd||0)+1;
  arenaDayXP("sd",ok?5:3,6);save();render();});
 const nx=$("#sdnext");if(nx)nx.onclick=()=>{SDR=null;render();};}

/* ================= Money Math Sprint ================= */
const R2=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const SP_LEVELS={rookie:{n:"Rookie",d:"Percent change, profit, gains and losses"},pro:{n:"Pro",d:"Adds margins, P/E ratios and dividend yields"},analyst:{n:"Analyst",d:"Adds compound growth, the Rule of 72 and market value"}};
function spQuestion(lvl){const kinds=["chg","gain","profit"];if(lvl!=="rookie")kinds.push("margin","pe","yield","chg");if(lvl==="analyst")kinds.push("comp","r72","cap","comp");
 const k=kinds[Math.floor(Math.random()*kinds.length)];
 if(k==="chg"){const a=R2(4,40)*5,p=[-50,-40,-25,-20,-10,10,20,25,30,40,50,60,75,100][R2(0,13)],b=a*(1+p/100);return{q:`A stock went from $${a} to $${+b.toFixed(2)}. What was the percent change?`,ans:p,tol:0.6,unit:"%",how:`(${+b.toFixed(2)} − ${a}) ÷ ${a} × 100 = ${p}%`};}
 if(k==="gain"){const sh=R2(2,30),buy=R2(10,90),sell=buy+R2(-8,20);return{q:`You bought ${sh} shares at $${buy} and sold them at $${sell}. What was your total gain or loss in dollars? (use − for a loss)`,ans:sh*(sell-buy),tol:0.5,unit:"$",how:`${sh} × (${sell} − ${buy}) = ${sh*(sell-buy)}`};}
 if(k==="profit"){const rev=R2(20,90)*10,cost=R2(5,rev/10-1)*10;return{q:`A lemonade stand sold $${rev} of lemonade and spent $${cost} on lemons, sugar and cups. What was its profit in dollars?`,ans:rev-cost,tol:0.5,unit:"$",how:`${rev} − ${cost} = ${rev-cost}`};}
 if(k==="margin"){const rev=R2(2,20)*50,mg=[5,8,10,12,15,20,25,30,40][R2(0,8)];return{q:`A company had $${rev} million in sales and $${rev*mg/100} million in profit. What is its profit margin?`,ans:mg,tol:0.6,unit:"%",how:`${rev*mg/100} ÷ ${rev} × 100 = ${mg}%`};}
 if(k==="pe"){const eps=R2(1,12),pe=[8,10,12,15,18,20,25,30,40][R2(0,8)];return{q:`A stock costs $${eps*pe} and the company earns $${eps} of profit per share each year. What is its P/E ratio?`,ans:pe,tol:0.3,unit:"",how:`${eps*pe} ÷ ${eps} = ${pe}`};}
 if(k==="yield"){const p=R2(2,10)*10,y=[1,2,3,4,5][R2(0,4)];return{q:`A stock costs $${p} and pays $${+(p*y/100).toFixed(2)} in dividends per year. What is its dividend yield?`,ans:y,tol:0.15,unit:"%",how:`${+(p*y/100).toFixed(2)} ÷ ${p} × 100 = ${y}%`};}
 if(k==="comp"){const P=[1000,2000,5000,10000][R2(0,3)],r=[5,8,10,12][R2(0,3)],n=[2,3,5][R2(0,2)],v=P*Math.pow(1+r/100,n);return{q:`You invest $${P} and it grows ${r}% per year for ${n} years. About how much will you have? (nearest dollar)`,ans:Math.round(v),tol:Math.max(5,v*0.01),unit:"$",how:`${P} × (1.${String(r).padStart(2,"0")})^${n} ≈ ${Math.round(v)}`};}
 if(k==="r72"){const r=[4,6,8,9,12][R2(0,4)];return{q:`Using the Rule of 72: about how many years does money take to double at ${r}% per year?`,ans:72/r,tol:0.3,unit:"years",how:`72 ÷ ${r} = ${72/r}`};}
 const sh=R2(1,9),pr=R2(2,20)*10;return{q:`A company has ${sh} billion shares at $${pr} each. What is its market value in billions of dollars?`,ans:sh*pr,tol:0.5,unit:"$ billion",how:`${sh} × ${pr} = ${sh*pr}`};}
var SPR=null;
function arSprint(m){const R=AR();
 if(!SPR||SPR.done&&SPR.reset){SPR=null;}
 if(!SPR){m.innerHTML=`<div class="wrap lcard"><button class="ghost small" onclick="go('arena')">◀ Challenges</button><div class="card" style="margin-top:10px"><h1>⏱️ Money Math Sprint</h1><p>Answer as many as you can in 90 seconds. Type a number and press Enter. Wrong answers cost time, not points. Calculator allowed!</p>
  <div class="grid g3">${Object.entries(SP_LEVELS).map(([k,v])=>`<div class="card arc" data-lv="${k}"><h2 style="margin:0">${v.n}</h2><p class="muted">${v.d}</p><span class="pill">Best: ${R.sp.best[k]||0}</span></div>`).join("")}</div></div></div>`;
  document.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{SPR={lvl:b.dataset.lv,score:0,tries:0,end:Date.now()+90000,q:spQuestion(b.dataset.lv),log:[]};render();});return;}
 const s=SPR;
 if(s.done){const pb=(R.sp.best[s.lvl]||0);m.innerHTML=`<div class="wrap lcard"><div class="card" style="text-align:center"><div style="font-size:3rem">⏱️</div><h1>${s.score} correct</h1><p>${SP_LEVELS[s.lvl].n} level · ${s.tries} tried · ${s.newBest?"🏆 NEW PERSONAL BEST!":"Personal best: "+pb}</p>${arenaDone("sp")}
  <details style="text-align:left"><summary>Review your answers</summary>${s.log.map(x=>`<p style="margin:.4em 0">${x.ok?"✅":"❌"} ${esc(x.q)}<br><span class="muted">You: ${esc(x.you)} · Answer: ${esc(x.how)}</span></p>`).join("")}</details>
  <div class="row" style="justify-content:center;margin-top:10px"><button onclick="SPR={lvl:'${s.lvl}',score:0,tries:0,end:Date.now()+90000,q:spQuestion('${s.lvl}'),log:[]};render()">Play again</button><button class="ghost" onclick="SPR=null;render()">Change level</button></div></div></div>`;return;}
 m.innerHTML=`<div class="wrap lcard"><div class="card"><div class="row"><span class="pill">${SP_LEVELS[s.lvl].n}</span><span class="sp"></span><b id="sptime" style="font-size:1.4em">90</b><span class="muted">sec</span><span class="pill">Score ${s.score}</span></div>
  <h2 style="margin:.8em 0;font-size:1.35em">${esc(s.q.q)}</h2><div class="row"><input id="spin" type="text" inputmode="decimal" autocomplete="off" style="max-width:220px;font-size:1.3em" placeholder="${esc(s.q.unit)}"><button id="spgo">Enter</button><button class="ghost" id="spskip">Skip</button></div>
  <p id="spfb" class="muted">${s.fb||""}</p></div></div>`;
 const inp=$("#spin");inp.focus();
 const tick=()=>{const left=Math.max(0,Math.ceil((s.end-Date.now())/1000));const e=$("#sptime");if(e)e.textContent=left;if(left<=0)finish();};
 clearInterval(window._spT);window._spT=setInterval(()=>{if(page!=="arena"||pageArg!=="sp"||SPR!==s){clearInterval(window._spT);return;}tick();},250);
 const finish=()=>{clearInterval(window._spT);if(s.done)return;s.done=true;R.sp.plays.push({d:today(),lvl:s.lvl,score:s.score,tries:s.tries});if(R.sp.plays.length>60)R.sp.plays.shift();
  if(s.score>(R.sp.best[s.lvl]||0)){s.newBest=!!R.sp.best[s.lvl];R.sp.best[s.lvl]=s.score;if(s.newBest)award(`sp-best-${s.lvl}-${s.score}`,10);}
  if(s.score>=5)arenaDayXP("sp",10,3);else toast("Get at least 5 correct to earn XP.");save();render();};
 const submit=skip=>{const raw=String(inp.value).replace(/[$,%\s]/g,"").replace("−","-");if(!skip&&raw==="")return;const v=parseFloat(raw);
  const ok=!skip&&!isNaN(v)&&Math.abs(v-s.q.ans)<=s.q.tol;s.tries++;s.log.push({q:s.q.q,you:skip?"skipped":raw,ok,how:s.q.how});
  if(ok){s.score++;s.fb="✅ Correct!";}else{s.fb=skip?"Skipped.":`❌ ${s.q.how}`;s.end-=skip?0:3000;}
  s.q=spQuestion(s.lvl);if(Date.now()>=s.end)return finish();render();};
 $("#spgo").onclick=()=>submit(false);$("#spskip").onclick=()=>submit(true);inp.onkeydown=e=>{if(e.key==="Enter")submit(false);};}

/* ================= CEO Challenge ================= */
const CEO_EVENTS=[
 {t:"Recession",w:"The economy slows. Families cut back, and bike demand falls 25% this quarter.",dem:0.75},
 {t:"A rival launches a cheap bike",w:"Customers who wanted a deal now have another choice. If your price is High, demand falls an extra 25%.",rival:true},
 {t:"Steel prices jump",w:"Metal costs more. Each bike costs $60 more to make this quarter.",cost:60},
 {t:"Viral review",w:"A famous cycling channel calls your bike the best of the year. Demand rises 30%!",dem:1.3},
 {t:"Interest rates rise",w:"Banks charge more. Interest on any loan doubles this quarter.",rate:2},
 {t:"Spring season",w:"Warm weather brings riders outside. Demand rises 15%.",dem:1.15}
];
const CEO_PRICE={low:{p:300,f:1.35,n:"Low ($300)"},mid:{p:400,f:1,n:"Medium ($400)"},high:{p:520,f:0.7,n:"High ($520)"}};
const CEO_ADS={0:{f:1,n:"$0"},20000:{f:1.15,n:"$20,000"},50000:{f:1.3,n:"$50,000"}};
function ceoNew(){const ev=[null,null,...CEO_EVENTS].sort(()=>Math.random()-.5).slice(0,8);return{q:0,cash:150000,debt:0,cap:1500,build:0,ev,hist:[],dec:{price:"mid",ads:20000,factory:false,loan:"none"}};}
function ceoRun(G){const d=G.dec,e=G.ev[G.q]||{};const P=CEO_PRICE[d.price];
 if(d.loan==="borrow"){G.debt+=100000;G.cash+=100000;}if(d.loan==="repay"&&G.debt>0){const r=Math.min(G.debt,100000,G.cash);G.debt-=r;G.cash-=r;}
 let factory=0;if(d.factory&&!G.build){factory=150000;G.build=2;}
 let dem=1500*P.f*CEO_ADS[d.ads].f*(e.dem||1);if(e.rival&&d.price==="high")dem*=0.75;dem=Math.round(dem*(0.95+Math.random()*0.1));
 const sold=Math.min(dem,G.cap),rev=sold*P.p,unit=250+(e.cost||0),cogs=sold*unit,fixed=150000,interest=Math.round(G.debt*0.02*(e.rate||1));
 const profit=rev-cogs-fixed-d.ads-interest;G.cash+=profit-factory;
 if(G.build){G.build--;if(G.build===0)G.cap+=1000;}
 G.hist.push({q:G.q+1,ev:e.t||"",price:d.price,ads:d.ads,dem,sold,rev,cogs,fixed,ads$:d.ads,interest,profit,factory,cash:G.cash,debt:G.debt,cap:G.cap,lost:Math.max(0,dem-sold)});
 G.q++;if(G.cash<0)G.bust=true;if(G.q>=8||G.bust)G.over=true;}
function ceoValue(G){const yearProfit=G.hist.slice(-4).reduce((a,h)=>a+h.profit,0);return Math.round(G.cash-G.debt+Math.max(0,yearProfit)*3+(G.cap>1500?100000:0));}
function arCEO(m){const R=AR();R.ceo.cur=R.ceo.cur||null;const G=R.ceo.cur;
 const back=`<button class="ghost small" onclick="go('arena')">◀ Challenges</button>`;
 if(!G){m.innerHTML=`<div class="wrap lcard">${back}<div class="card" style="margin-top:10px"><h1>🏭 CEO Challenge: Summit Bikes</h1>
  <p>You are the new CEO of <b>Summit Bikes</b>, a made-up company that builds mountain bikes. You start with <b>$150,000</b> in cash and a factory that can build <b>1,500 bikes per quarter</b>. Each bike costs <b>$250</b> to make, and rent and salaries cost <b>$150,000</b> every quarter no matter what.</p>
  <p>Each quarter (3 months) you choose your price, your advertising, whether to borrow money, and whether to build a bigger factory. Surprise events will hit. <b>If your cash goes below $0, the company goes bankrupt.</b></p>
  <p>At the end of 2 years (8 quarters), your company is valued at: cash − debt + 3 × your last year's profit (+$100,000 if you built the bigger factory).</p>
  <button onclick="AR().ceo.cur=ceoNew();save();render()">Start as CEO ▶</button>
  ${R.ceo.games.length?`<h3>Your past games</h3>${R.ceo.games.slice(-5).reverse().map(g=>`<p class="muted" style="margin:.2em 0">${esc(g.d)}: ${g.bust?"💥 bankrupt in quarter "+g.q:"company value "+money(g.v)}</p>`).join("")}`:""}</div></div>`;return;}
 const h=G.hist;const tbl=h.length?`<div style="overflow-x:auto"><table class="ceot"><tr><th>Q</th><th>Event</th><th>Price</th><th>Wanted</th><th>Sold</th><th>Sales</th><th>Costs</th><th>Profit</th><th>Margin</th><th>Cash</th></tr>
  ${h.map(x=>`<tr><td>${x.q}</td><td>${esc(x.ev||"—")}</td><td>$${CEO_PRICE[x.price].p}</td><td>${x.dem}</td><td>${x.sold}${x.lost?` <span class="down" title="Lost sales: not enough factory space">(−${x.lost})</span>`:""}</td><td>${money(x.rev)}</td><td>${money(x.cogs+x.fixed+x.ads$+x.interest)}</td><td class="${cls(x.profit)}">${money(x.profit)}</td><td>${x.rev?(x.profit/x.rev*100).toFixed(0)+"%":"—"}</td><td class="${cls(x.cash)}">${money(x.cash)}</td></tr>`).join("")}</table></div>`:"";
 if(G.over){const v=ceoValue(G);if(!G.saved){G.saved=true;R.ceo.games.push({d:today(),v,bust:!!G.bust,q:G.q});if(R.ceo.games.length>30)R.ceo.games.shift();if(!G.bust&&(R.ceo.best==null||v>R.ceo.best))R.ceo.best=v;save();}
  m.innerHTML=`<div class="wrap lcard">${back}<div class="card" style="margin-top:10px;text-align:center"><div style="font-size:3rem">${G.bust?"💥":"🏆"}</div><h1>${G.bust?"Summit Bikes ran out of cash":"Two years complete!"}</h1>
  <p style="font-size:1.2em">${G.bust?`Bankrupt in quarter ${G.q}. Even profitable companies fail when they run out of cash.`:`Company value: <b>${money(v)}</b>${R.ceo.best===v?" · 🏆 your best ever!":""}`}</p></div>
  <div class="card" style="margin-top:10px">${tbl}<h3>CEO reflection</h3><p>What was your best decision and your worst decision? Use the numbers in the table.</p><textarea id="ceor" ${G.refl?"disabled":""}>${esc(G.reflText||"")}</textarea>
  ${G.refl?`<p class="fb ok">Saved ✓</p>${arenaDone("ceo")}<button onclick="AR().ceo.cur=null;save();render()">Play again</button>`:`<p class="muted">At least 20 real words.</p><button id="ceosub">Save reflection ✓</button>`}</div></div>`;
  const t=$("#ceor");if(t)t.oninput=()=>{G.reflText=t.value;save();};
  const sb=$("#ceosub");if(sb)sb.onclick=()=>{const e=arenaGood(G.reflText,"best decision worst decision price profit cash sales factory advertising loan",20);if(e)return toast(e);G.refl=true;
   R.ceo.games[R.ceo.games.length-1].refl=G.reflText;arenaDayXP("ceo",25,1);save();render();};return;}
 const d=G.dec,e=G.ev[G.q];
 const opt=(grp,val,label,on)=>`<button class="small ${on?"sel":""}" data-ceo="${grp}:${val}">${label}</button>`;
 m.innerHTML=`<div class="wrap lcard">${back}<div class="card" style="margin-top:10px"><div class="row"><h1 class="sp" style="margin:0">🏭 Summit Bikes</h1><span class="pill">Quarter ${G.q+1} of 8</span></div>
 <div class="grid g3" style="margin-top:10px"><div class="stat"><span>Cash</span><b class="${cls(G.cash)}">${money(G.cash)}</b></div><div class="stat"><span>Debt</span><b>${money(G.debt)}</b></div><div class="stat"><span>Factory can build</span><b>${G.cap.toLocaleString()} bikes</b><span>${G.build?"Bigger factory ready in "+G.build+" quarter"+(G.build>1?"s":""):""}</span></div></div>
 ${e?`<div class="fb no" style="margin-top:10px">📰 <b>News this quarter: ${esc(e.t)}.</b> ${esc(e.w)}</div>`:`<div class="fb ok" style="margin-top:10px">📰 A normal quarter. No big news.</div>`}
 <h3>Your decisions</h3>
 <p><b>Price per bike:</b> ${Object.entries(CEO_PRICE).map(([k,v])=>opt("price",k,v.n,d.price===k)).join(" ")}<br><span class="muted">Lower prices sell more bikes but earn less on each one.</span></p>
 <p><b>Advertising:</b> ${Object.entries(CEO_ADS).map(([k,v])=>opt("ads",k,v.n,d.ads==k)).join(" ")}<br><span class="muted">Ads bring more customers, but they cost money every quarter.</span></p>
 <p><b>Money:</b> ${opt("loan","none","No change",d.loan==="none")} ${opt("loan","borrow","Borrow $100,000 (2% interest per quarter)",d.loan==="borrow")} ${G.debt?opt("loan","repay","Repay $100,000",d.loan==="repay"):""}</p>
 <p><b>Factory:</b> ${G.build||G.cap>1500?`<span class="muted">${G.cap>1500?"Your bigger factory is built.":"Under construction."}</span>`:opt("factory","no","Keep current factory",!d.factory)+" "+opt("factory","yes","Build bigger factory: $150,000, +1,000 bikes per quarter (ready in 2 quarters)",d.factory)}</p>
 <button id="ceogo">Run quarter ${G.q+1} ▶</button>${tbl?`<h3 style="margin-top:14px">Results so far</h3>${tbl}`:""}</div></div>`;
 document.querySelectorAll("[data-ceo]").forEach(b=>b.onclick=()=>{const[g,v]=b.dataset.ceo.split(":");if(g==="ads")d.ads=+v;else if(g==="factory")d.factory=v==="yes";else d[g]=v;save();render();});
 $("#ceogo").onclick=()=>{ceoRun(G);G.dec={price:d.price,ads:d.ads,factory:false,loan:"none"};save();render();};}

/* ================= Session hook: which challenge does today's session use? ================= */
function sessionChallenge(n){const R=AR();const order=["det","sd","sp","ceo"];let k=order[Math.floor(n/2)%order.length];
 if(k==="det"&&DETECTIVE.every(c=>(R.det[c.id]||{}).done))k="sp";return k;}
function sessionChallengeInfo(k){return{det:["🕵️ Market Detective","Solve the next case: a real stock move from the past 12 months. Pick the cause and explain your thinking."],
 sd:["⚔️ Company Showdown","Win 3 showdown rounds. Compare two real companies using live numbers."],
 sp:["⏱️ Money Math Sprint","Play one 90-second sprint at any level. Try to beat your personal best."],
 ceo:["🏭 CEO Challenge","Run Summit Bikes for 8 quarters and write your CEO reflection."]}[k];}
function goSessionChallenge(n){const st=S.sessions[n];const k=st.chKind;ARENA_RET=n;
 if(k==="det"){const R=AR();const c=DETECTIVE.find(x=>!(R.det[x.id]||{}).done);go("arena",c?"det:"+c.id:"sp");}
 else if(k==="sp"){SPR=null;go("arena","sp");}else if(k==="ceo"){AR().ceo.cur=null;go("arena","ceo");}else{SDR=null;go("arena","sd");}}

/* ================= Teacher view ================= */
function teacherArena(d){const R=d.arena||{};const det=R.det||{},sd=R.sd||{},sp=R.sp||{},ceo=R.ceo||{};const fl=d.flags||[];
 return`<div class="card" style="margin-top:12px"><h3>🎮 Challenges</h3>
 <p><b>Market Detective:</b> ${Object.values(det).filter(x=>x.done).length} of ${DETECTIVE.length} cases solved</p>
 ${DETECTIVE.filter(c=>(det[c.id]||{}).done).map(c=>`<p style="margin:.3em 0 .3em 1em">${det[c.id].pick===c.a?"✅":"🟡"} <b>${esc(c.head)}</b>: <i>${esc(det[c.id].why)}</i></p>`).join("")}
 <p><b>Company Showdown:</b> ${sd.right||0} right out of ${sd.n||0} · best streak ${sd.best||0}</p>
 <p><b>Money Math Sprint:</b> best scores: ${Object.entries(sp.best||{}).map(([k,v])=>SP_LEVELS[k].n+" "+v).join(" · ")||"none yet"} · ${(sp.plays||[]).length} sprints played</p>
 <p><b>CEO Challenge:</b> ${(ceo.games||[]).length} games · best value ${ceo.best!=null?money(ceo.best):"—"}</p>${(ceo.games||[]).filter(g=>g.refl).slice(-3).map(g=>`<p style="margin:.3em 0 .3em 1em"><i>${esc(g.refl)}</i></p>`).join("")}
 </div><div class="card" style="margin-top:12px"><h3>🚩 Nonsense answers blocked</h3>${fl.length?`<p class="muted">These answers were NOT accepted (random letters, repeated words or word lists). Newest first.</p>${fl.slice().reverse().slice(0,20).map(f=>`<p style="margin:.3em 0"><span class="muted">${esc(f.d)}</span> · <code>${esc(f.text)}</code></p>`).join("")}`:'<p class="muted">None so far.</p>'}</div>`;}

(function(){const s=document.createElement("style");s.textContent=`
.arc{cursor:pointer;transition:transform .12s}.arc:hover{transform:translateY(-2px)}
.sdcard{background:#fff;cursor:pointer;border:2px solid var(--line)}.sdcard.sdpick{border-color:var(--accent)}.sdcard.sdwin{border-color:#1f7a5a;background:#eef8f2}.sdcard.sdlose{opacity:.75}
table.ceot{font-size:.85rem;border-collapse:collapse;width:100%}table.ceot td,table.ceot th{padding:.3em .4em;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}table.ceot td:nth-child(2),table.ceot th:nth-child(2){text-align:left;white-space:normal}`;document.head.appendChild(s);})();
