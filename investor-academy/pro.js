// Investor Academy - 🏦 INVESTOR PRO (Part 2 of the year). Loads before the main script.
// A harder, "real thing" program: 20 missions on a career ladder (Analyst Trainee → Chief Investment Officer).
// Each level: Khan Academy video briefing (embedded, watch-tracked) → Bronze/Silver/Gold drills with
// fresh random numbers every attempt (no guessing) → a Live Desk task with real company data → tier "boss" cases.
// Plus Daily Briefing and a 2-minute Sprint. Progress lives in S.pro and saves with the rest of the student data.
// Videos: Khan Academy "Finance & Capital Markets" series (Sal Khan, voice + blackboard).

/* ================= small helpers ================= */
const pr$ = (n,d=2)=>Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const prM = (n,d=2)=>(n<0?"-$":"$")+pr$(Math.abs(n),d);
const prP = (n,d=1)=>pr$(n,d)+"%";
function ri(a,b,s=1){return a+s*Math.floor(Math.random()*(Math.floor((b-a)/s)+1));}
function rp(a){return a[Math.floor(Math.random()*a.length)];}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// problem: q (html), a (number, or index for mc), u: "$" | "%" | "x" | "yrs" | "" , h: how to round, s: worked solution
function P(q,a,o={}){return{q,a,u:o.u||"",h:o.h||"",s:o.s||"",mc:o.mc||null,tol:o.t??0.01,abs:o.abs??0.011};}
function MCQ(q,opts,a,s){return P(q,a,{mc:opts,s});}
const H$="Answer in dollars, rounded to the cent.",H$0="Answer in dollars, rounded to the nearest dollar.",HP="Answer as a percent (example: 7.5), one decimal.",HX="Answer as a number, two decimals.",HB="Answer in billions of dollars (example: 12.4 means $12.4 billion).",HM="Answer in millions of dollars (example: 85.3).";

/* ================= the videos (all verified Khan Academy uploads) ================= */
const KV={
 interest:["GtaoP0skPWc","Introduction to interest"],
 compound:["Rm6UdfRs3gw","Compound interest introduction"],
 r72:["mec-QpjQMXY","The rule of 72 for compound interest"],
 pv:["ks33lMoxst0","Introduction to present value"],
 dcf:["6WCfVjUTTEY","Present value 4 (and discounted cash flow)"],
 income:["Z7C4cz2HkeY","Introduction to the income statement"],
 balance:["hZvjH3Az87A","Balance sheet and income statement relationship"],
 cashflow:["Mioqyv_IW3E","Basic cash flow statement"],
 mcap:["5lmHzAHbtzg","Market capitalization"],
 pricecap:["fa-VZ-SDxgY","Price and market capitalization"],
 pe:["cppxO67e6eo","Introduction to the price-to-earnings ratio"],
 pedisc:["V-rko8jgJ9o","P/E discussion"],
 pecon:["VrFbXxkl9JU","P/E conundrum"],
 ev:["pa92UdJCaos","Enterprise value"],
 startup:["8OCjwBkMJ_E","Raising money for a startup"],
 eqdebt:["yQtUyBrRBx4","Equity vs. debt"],
 bonds:["Qh-M3_L4xYk","Introduction to bonds"],
 bondrate:["I7FDx4DPapw","Relationship between bond prices and interest rates"],
 yieldc:["b_cAxh44aNQ","Introduction to the yield curve"],
 inflation:["yahEP620480","What is inflation?"],
 modinf:["Z_DcXewHHA8","Moderate inflation in a good economy"],
 etf:["SFdsY9Rdh6w","Exchange traded funds (ETFs)"],
 mutual:["zqRxV9ICn4I","Open-ended mutual funds"]
};

/* ================= generators ================= */
const G={};
// ---- L1 interest
G.L1={1:[
 ()=>{const p=ri(1000,9000,500),r=ri(3,9),t=ri(2,6),I=p*r/100*t;return P(`You lend <b>${prM(p,0)}</b> to a business at <b>${r}%</b> <i>simple</i> interest per year for <b>${t} years</b>. How much interest do you earn in total?`,I,{u:"$",h:H$,s:`Simple interest = principal × rate × years = ${prM(p,0)} × ${r/100} × ${t} = <b>${prM(I)}</b>.`});},
 ()=>{const p=ri(1000,5000,100),r=ri(4,10),y1=p*(1+r/100),A=y1*(1+r/100);return P(`You invest <b>${prM(p,0)}</b> at <b>${r}%</b> compounded once a year. What is it worth after <b>2 years</b>?`,A,{u:"$",h:H$,s:`Year 1: ${prM(p,0)} × ${1+r/100} = ${prM(y1)}. Year 2: ${prM(y1)} × ${1+r/100} = <b>${prM(A)}</b>. In year 2 you earned interest on your interest.`});},
 ()=>{const p=ri(2000,8000,500),r=ri(5,12),t=ri(2,5),T=p*(1+r/100*t);return P(`A company borrows <b>${prM(p,0)}</b> at <b>${r}%</b> simple interest for <b>${t} years</b>. What is the TOTAL it must pay back (loan + interest)?`,T,{u:"$",h:H$,s:`Interest = ${prM(p,0)} × ${r/100} × ${t} = ${prM(p*r/100*t)}. Total = ${prM(p,0)} + interest = <b>${prM(T)}</b>.`});}
],2:[
 ()=>{const p=ri(2000,20000,1000),r=ri(5,12),t=ri(5,15),A=p*Math.pow(1+r/100,t);return P(`<b>${prM(p,0)}</b> grows at <b>${r}%</b> per year, compounded yearly, for <b>${t} years</b>. What is it worth at the end?`,A,{u:"$",h:H$0,t:.005,abs:1,s:`A = P × (1 + r)<sup>t</sup> = ${prM(p,0)} × ${(1+r/100).toFixed(2)}<sup>${t}</sup> = ${prM(p,0)} × ${Math.pow(1+r/100,t).toFixed(4)} = <b>${prM(A)}</b>.`});},
 ()=>{const p=ri(5000,20000,1000),r=ri(6,12),t=ri(8,20),A=p*Math.pow(1+r/100,t),Sm=p*(1+r/100*t),D=A-Sm;return P(`Two accounts each start with <b>${prM(p,0)}</b> at <b>${r}%</b> for <b>${t} years</b>. One pays simple interest, the other compounds yearly. How much MORE does the compound account end with?`,D,{u:"$",h:H$0,t:.01,abs:1,s:`Compound: ${prM(p,0)} × ${(1+r/100).toFixed(2)}<sup>${t}</sup> = ${prM(A)}. Simple: ${prM(p,0)} × (1 + ${r/100} × ${t}) = ${prM(Sm)}. Difference = <b>${prM(D)}</b>.`});},
 ()=>{const p=ri(5000,20000,1000),r=ri(5,10),t=ri(6,12),a=p*Math.pow(1+r/100,t-1),I=a*r/100;return P(`<b>${prM(p,0)}</b> compounds at <b>${r}%</b> a year. How much interest is earned <b>in year ${t} alone</b>?`,I,{u:"$",h:H$,t:.01,abs:.5,s:`At the start of year ${t} the balance is ${prM(p,0)} × ${(1+r/100).toFixed(2)}<sup>${t-1}</sup> = ${prM(a)}. Interest that year = ${prM(a)} × ${r/100} = <b>${prM(I)}</b>. (Year 1 earned only ${prM(p*r/100)}.)`});}
],3:[
 ()=>{const p=ri(5000,25000,1000),r=ri(4,12),t=ri(3,10),A=p*Math.pow(1+r/1200,12*t);return P(`<b>${prM(p,0)}</b> earns <b>${r}%</b> a year, compounded <b>monthly</b>, for <b>${t} years</b>. What is it worth?`,A,{u:"$",h:H$0,t:.004,abs:1,s:`Monthly rate = ${r}% ÷ 12 = ${(r/12).toFixed(4)}%. Number of months = ${12*t}. A = ${prM(p,0)} × (1 + ${(r/1200).toFixed(6)})<sup>${12*t}</sup> = <b>${prM(A)}</b>.`});},
 ()=>{const p=ri(2000,10000,1000),r=ri(4,15),t=ri(4,10),A=Math.round(p*Math.pow(1+r/100,t));return P(`An investment grew from <b>${prM(p,0)}</b> to <b>${prM(A,0)}</b> in <b>${t} years</b>, compounding yearly. What yearly return did it earn?`,r,{u:"%",h:HP,t:0,abs:.15,s:`(1 + r)<sup>${t}</sup> = ${A} ÷ ${p} = ${(A/p).toFixed(4)}. Take the ${t}th root: 1 + r = ${(Math.pow(A/p,1/t)).toFixed(4)}, so r ≈ <b>${r}%</b>.`});},
 ()=>{const k=rp([3,4,5]),r=ri(6,12),y=Math.ceil(Math.log(k)/Math.log(1+r/100));return P(`At <b>${r}%</b> a year (compounded yearly), how many <b>full years</b> until money becomes at least <b>${k} times</b> bigger?`,y,{u:"yrs",h:"Answer as a whole number of years.",t:0,abs:.01,s:`You need ${(1+r/100).toFixed(2)}<sup>n</sup> ≥ ${k}. n ≥ log(${k}) ÷ log(${(1+r/100).toFixed(2)}) = ${(Math.log(k)/Math.log(1+r/100)).toFixed(2)}, so <b>${y} years</b>.`});}
]};
// ---- L2 rule of 72
G.L2={1:[
 ()=>{const r=rp([3,4,6,8,9,12,18]);return P(`Using the Rule of 72: at <b>${r}%</b> a year, about how many years does it take money to double?`,72/r,{u:"yrs",h:"Answer in years (one decimal if needed).",abs:.05,s:`Years ≈ 72 ÷ rate = 72 ÷ ${r} = <b>${pr$(72/r,1)}</b> years.`});},
 ()=>{const n=rp([6,8,9,12,18,24]);return P(`You want your money to double in <b>${n} years</b>. Using the Rule of 72, what yearly return do you need?`,72/n,{u:"%",h:HP,abs:.05,s:`Rate ≈ 72 ÷ years = 72 ÷ ${n} = <b>${pr$(72/n,1)}%</b>.`});},
 ()=>{const o=shuf([3,6,8,12]);return MCQ(`Which yearly return doubles your money FASTEST?`,o.map(x=>`${x}% a year`),o.indexOf(12),`The higher the rate, the faster the doubling: 72 ÷ 12 = 6 years, while 72 ÷ 3 = 24 years.`);}
],2:[
 ()=>{const r=rp([6,8,9,12]),D=72/r,k=ri(2,4),Y=D*k,p=ri(1000,5000,500),A=p*Math.pow(2,k);return P(`Use the Rule of 72. <b>${prM(p,0)}</b> grows at <b>${r}%</b> a year for <b>${Y} years</b>. About how much will it be worth?`,A,{u:"$",h:H$0,abs:1,s:`Doubling time = 72 ÷ ${r} = ${D} years. ${Y} ÷ ${D} = ${k} doublings. ${prM(p,0)} × 2<sup>${k}</sup> = <b>${prM(A,0)}</b>.`});},
 ()=>{const r=rp([4,6,8,9,12]),Y=rp([36,48,72]);const k=Y/(72/r);return P(`At <b>${r}%</b> a year, how many times does money double in <b>${Y} years</b>? (Rule of 72)`,k,{u:"",h:"Answer as a number.",abs:.05,s:`Doubling time = 72 ÷ ${r} = ${pr$(72/r,1)} years. ${Y} ÷ ${pr$(72/r,1)} = <b>${pr$(k,1)}</b> doublings.`});},
 ()=>{const r=rp([18,24,36]);return P(`A credit card charges <b>${r}%</b> a year. If you never pay, about how many years until the debt <b>doubles</b>?`,72/r,{u:"yrs",h:"Answer in years.",abs:.05,s:`72 ÷ ${r} = <b>${pr$(72/r,1)}</b> years. The Rule of 72 works against you when you OWE money.`});}
],3:[
 ()=>{const r=rp([5,7,10,15]),e=Math.log(2)/Math.log(1+r/100);return P(`The Rule of 72 is an estimate. What is the EXACT doubling time at <b>${r}%</b> compounded yearly?`,e,{u:"yrs",h:"Answer in years, two decimals.",abs:.03,s:`Solve (1.${String(r).padStart(2,"0")})<sup>n</sup> = 2 → n = log 2 ÷ log(${(1+r/100).toFixed(2)}) = 0.6931 ÷ ${Math.log(1+r/100).toFixed(4)} = <b>${pr$(e)}</b> years. (Rule of 72 says ${pr$(72/r)}.)`});},
 ()=>{const r=rp([4,6,8,9,12]);return P(`Using the Rule of 72, about how many years to <b>QUADRUPLE</b> (4×) your money at <b>${r}%</b>?`,144/r,{u:"yrs",h:"Answer in years.",abs:.05,s:`4× is two doublings. One doubling = 72 ÷ ${r} = ${pr$(72/r,1)} years. Two = <b>${pr$(144/r,1)}</b> years.`});},
 ()=>{const age=ri(13,15),r=rp([8,9,12]),D=72/r,p=ri(1,5)*1000,end=65,k=Math.floor((end-age)/D),A=p*Math.pow(2,k);return P(`You are ${age} and invest <b>${prM(p,0)}</b> at <b>${r}%</b> a year. Using full doublings only (Rule of 72), about how much will you have by age <b>${end}</b>?`,A,{u:"$",h:H$0,abs:1,s:`Doubling time = 72 ÷ ${r} = ${D} years. From ${age} to ${end} is ${end-age} years → ${k} full doublings. ${prM(p,0)} × 2<sup>${k}</sup> = <b>${prM(A,0)}</b>. That is why starting young matters.`});}
]};
// ---- L3 present value
G.L3={1:[
 ()=>{const F=ri(1000,10000,100),r=ri(3,12),pv=F/(1+r/100);return P(`Someone promises you <b>${prM(F,0)}</b> one year from now. Money can safely earn <b>${r}%</b> a year. What is that promise worth TODAY?`,pv,{u:"$",h:H$,s:`PV = future ÷ (1 + r) = ${prM(F,0)} ÷ ${(1+r/100).toFixed(2)} = <b>${prM(pv)}</b>.`});},
 ()=>{const now=ri(90,98)*100,F=ri(100,110)*100,r=ri(4,10),pv=F/(1+r/100),a=pv>now?1:0;return MCQ(`Choose: <b>${prM(now,0)} today</b> or <b>${prM(F,0)} one year from now</b>? You can earn <b>${r}%</b> a year.`,[`${prM(now,0)} today`,`${prM(F,0)} in one year`],a,`Bring the future amount back to today: ${prM(F,0)} ÷ ${(1+r/100).toFixed(2)} = ${prM(pv)}. Compare with ${prM(now,0)}: the ${a?"future payment":"money today"} is worth more.`);},
 ()=>{const target=ri(5,20)*1000,r=ri(3,10),pv=target/(1+r/100);return P(`How much must you invest TODAY at <b>${r}%</b> to have exactly <b>${prM(target,0)}</b> one year from now?`,pv,{u:"$",h:H$,s:`${prM(target,0)} ÷ ${(1+r/100).toFixed(2)} = <b>${prM(pv)}</b>.`});}
],2:[
 ()=>{const F=ri(5,50)*1000,r=ri(3,10),n=ri(2,10),pv=F/Math.pow(1+r/100,n);return P(`What is <b>${prM(F,0)}</b> received in <b>${n} years</b> worth today, at a <b>${r}%</b> discount rate?`,pv,{u:"$",h:H$0,t:.005,abs:1,s:`PV = ${prM(F,0)} ÷ ${(1+r/100).toFixed(2)}<sup>${n}</sup> = ${prM(F,0)} ÷ ${Math.pow(1+r/100,n).toFixed(4)} = <b>${prM(pv)}</b>.`});},
 ()=>{const now=ri(40,60)*1000,F=ri(60,90)*1000,n=ri(3,8),r=ri(5,10),pv=F/Math.pow(1+r/100,n),d=Math.abs(pv-now);return P(`Offer A: <b>${prM(now,0)}</b> today. Offer B: <b>${prM(F,0)}</b> in <b>${n} years</b>. Discount rate <b>${r}%</b>. By how much is the BETTER offer worth more, in today's dollars?`,d,{u:"$",h:H$0,t:.01,abs:2,s:`PV of B = ${prM(F,0)} ÷ ${(1+r/100).toFixed(2)}<sup>${n}</sup> = ${prM(pv)}. Difference from ${prM(now,0)} = <b>${prM(d)}</b>. ${pv>now?"Offer B":"Offer A"} is better.`});},
 ()=>{const F=ri(10,40)*1000,n=ri(5,15),r=ri(4,9),pv=F/Math.pow(1+r/100,n);return P(`You want <b>${prM(F,0)}</b> for college in <b>${n} years</b>. If you can earn <b>${r}%</b> a year, how much do you need to put away today?`,pv,{u:"$",h:H$0,t:.005,abs:1,s:`${prM(F,0)} ÷ ${(1+r/100).toFixed(2)}<sup>${n}</sup> = <b>${prM(pv)}</b>.`});}
],3:[
 ()=>{const F=ri(50,200)*1000,n=ri(5,10),r1=ri(3,5),r2=r1+ri(2,4),a=F/Math.pow(1+r1/100,n),b=F/Math.pow(1+r2/100,n);return P(`A payment of <b>${prM(F,0)}</b> arrives in <b>${n} years</b>. Interest rates rise from <b>${r1}%</b> to <b>${r2}%</b>. By how much does its present value DROP?`,a-b,{u:"$",h:H$0,t:.01,abs:2,s:`At ${r1}%: ${prM(a)}. At ${r2}%: ${prM(b)}. Drop = <b>${prM(a-b)}</b>. Higher rates make future money worth less today. This is a big reason stocks fall when rates rise.`});},
 ()=>{const r=ri(5,9);const raw=[[10000,0],[ri(105,118)*100,1],[ri(118,140)*100,3],[ri(135,175)*100,6]];const o=raw.map(([a,n])=>[`${prM(a,0)} ${n?`in ${n} year${n>1?"s":""}`:"today"}`,a/Math.pow(1+r/100,n)]);
  const s=shuf(o),best=s.reduce((bi,x,i)=>x[1]>s[bi][1]?i:bi,0);
  return MCQ(`Discount rate <b>${r}%</b>. Which is worth the MOST today?`,s.map(x=>x[0]),best,s.map(x=>`${x[0]} → ${prM(x[1])} today`).join("<br>"));},
 ()=>{const p=ri(5,9)*1000,r=ri(4,12),n=ri(3,8),F=Math.round(p*Math.pow(1+r/100,n));return P(`A bond costs <b>${prM(p,0)}</b> today and pays <b>${prM(F,0)}</b> in <b>${n} years</b> (nothing in between). What yearly return does that equal?`,r,{u:"%",h:HP,t:0,abs:.15,s:`(1 + r)<sup>${n}</sup> = ${F} ÷ ${p} = ${(F/p).toFixed(4)} → 1 + r = ${Math.pow(F/p,1/n).toFixed(4)} → r ≈ <b>${r}%</b>.`});}
]};
// ---- L4 discounted cash flow
G.L4={1:[
 ()=>{const c1=ri(10,50)*100,c2=ri(10,50)*100,r=ri(5,12),v=c1/(1+r/100)+c2/Math.pow(1+r/100,2);return P(`A small business will pay you <b>${prM(c1,0)}</b> next year and <b>${prM(c2,0)}</b> the year after. Discount rate <b>${r}%</b>. What are those payments worth today?`,v,{u:"$",h:H$,t:.005,abs:.5,s:`${prM(c1,0)} ÷ ${(1+r/100).toFixed(2)} = ${prM(c1/(1+r/100))}. ${prM(c2,0)} ÷ ${(1+r/100).toFixed(2)}² = ${prM(c2/Math.pow(1+r/100,2))}. Total = <b>${prM(v)}</b>.`});},
 ()=>MCQ(`If the discount rate goes UP, what happens to the value of a business's future cash flows today?`,["It goes up","It goes down","It stays the same","It depends on the stock price"],1,`Each future dollar is divided by a bigger number, so the present value goes DOWN.`),
 ()=>{const c=ri(5,20)*100,r=rp([5,8,10]),v=c/(r/100);return P(`A rental property pays <b>${prM(c,0)}</b> a year <b>forever</b>. Discount rate <b>${r}%</b>. What is it worth today? (Perpetuity: value = cash flow ÷ rate)`,v,{u:"$",h:H$0,abs:1,s:`${prM(c,0)} ÷ ${r/100} = <b>${prM(v,0)}</b>.`});}
],2:[
 ()=>{const c=[ri(10,40),ri(10,40),ri(10,40)].map(x=>x*1000),r=ri(6,12),v=c.reduce((t,x,i)=>t+x/Math.pow(1+r/100,i+1),0);return P(`Projected free cash flow: Year 1 <b>${prM(c[0],0)}</b>, Year 2 <b>${prM(c[1],0)}</b>, Year 3 <b>${prM(c[2],0)}</b>. Discount rate <b>${r}%</b>. Total present value?`,v,{u:"$",h:H$0,t:.005,abs:2,s:c.map((x,i)=>`${prM(x,0)} ÷ ${(1+r/100).toFixed(2)}<sup>${i+1}</sup> = ${prM(x/Math.pow(1+r/100,i+1))}`).join("<br>")+`<br>Total = <b>${prM(v)}</b>.`});},
 ()=>{const c=ri(5,20)*1000,n=5,r=ri(5,10),v=c*(1-Math.pow(1+r/100,-n))/(r/100);return P(`A contract pays <b>${prM(c,0)}</b> at the end of each year for <b>5 years</b>. Discount rate <b>${r}%</b>. What is the contract worth today?`,v,{u:"$",h:H$0,t:.005,abs:2,s:`Add the five present values: ${[1,2,3,4,5].map(i=>prM(c/Math.pow(1+r/100,i),0)).join(" + ")} = <b>${prM(v)}</b>. (Notice the later payments are worth less.)`});},
 ()=>{const c=ri(2,9)*1e6,r1=rp([8,10]),r2=r1+2,a=c/(r1/100),b=c/(r2/100),d=(b/a-1)*100;return P(`A company makes <b>${prM(c,0)}</b> of cash a year forever. If investors' required return rises from <b>${r1}%</b> to <b>${r2}%</b>, by what percent does the company's value change?`,d,{u:"%",h:"Answer as a percent, one decimal (use a minus sign for a drop).",abs:.15,s:`At ${r1}%: ${prM(a,0)}. At ${r2}%: ${prM(b,0)}. Change = ${prM(b,0)} ÷ ${prM(a,0)} − 1 = <b>${pr$(d,1)}%</b>.`});}
],3:[
 ()=>{const c=ri(10,30),g=rp([2,3]),r=rp([8,9,10]),tv=c*(1+g/100)/((r-g)/100),v=c/(1+r/100)+c*(1+g/100)/Math.pow(1+r/100,2)+tv/Math.pow(1+r/100,2);return P(`Value this business (in millions). Year 1 cash flow: <b>$${c}M</b>. Year 2: grows ${g}% to <b>$${pr$(c*(1+g/100))}M</b>. After year 2 it grows <b>${g}% forever</b>, so its value at the end of year 2 is Year-3 cash ÷ (r − g). Discount rate <b>${r}%</b>. Total value today?`,v,{u:"$",h:HM,t:.01,abs:.2,s:`Year-3 cash = ${pr$(c*(1+g/100))} × ${(1+g/100).toFixed(2)} = ${pr$(c*Math.pow(1+g/100,2))}. Value at end of year 2 = ${pr$(c*Math.pow(1+g/100,2))} ÷ (${r/100} − ${g/100}) = ${pr$(tv)}.<br>PV = ${c} ÷ ${(1+r/100).toFixed(2)} + ${pr$(c*(1+g/100))} ÷ ${(1+r/100).toFixed(2)}² + ${pr$(tv)} ÷ ${(1+r/100).toFixed(2)}² = <b>$${pr$(v)}M</b>. This is a real DCF model.`});},
 ()=>{const c=ri(5,15),r=rp([8,10,12]),g=rp([0,2,4]),v=c/((r-g)/100);return P(`A business earns <b>$${c} million</b> next year and will grow <b>${g}%</b> a year forever. Required return <b>${r}%</b>. Value (Gordon Growth: cash ÷ (r − g))?`,v,{u:"$",h:HM,abs:.1,s:`${c} ÷ (${r/100} − ${g/100}) = ${c} ÷ ${((r-g)/100).toFixed(2)} = <b>$${pr$(v,1)} million</b>.`});},
 ()=>{const price=ri(40,90)*1e6,c=ri(4,9)*1e6,r=rp([8,10]),v=c/(r/100),a=v>price?0:1;return MCQ(`A company is for sale for <b>${prM(price,0)}</b>. It makes <b>${prM(c,0)}</b> of cash a year, forever, with no growth. Your required return is <b>${r}%</b>. Should you buy?`,["Yes, it is worth more than the price","No, the price is higher than its value"],a,`Value = ${prM(c,0)} ÷ ${r/100} = ${prM(v,0)}, versus a price of ${prM(price,0)}. ${a?"Too expensive.":"A bargain!"}`);}
]};
// ---- L5 income statement (numbers in millions)
function incCo(){const R=ri(200,900,10),cg=ri(40,70),ox=ri(10,25),COGS=R*cg/100,GP=R-COGS,OX=R*ox/100,OI=GP-OX,INT=ri(2,15),NI=(OI-INT)*0.79,SH=ri(20,90);return{R,COGS,GP,OX,OI,INT,NI,SH};}
const incTbl=c=>`<table style="max-width:420px"><tr><td>Revenue</td><td>$${pr$(c.R,1)}M</td></tr><tr><td>Cost of goods sold</td><td>$${pr$(c.COGS,1)}M</td></tr><tr><td>Operating expenses</td><td>$${pr$(c.OX,1)}M</td></tr><tr><td>Interest expense</td><td>$${pr$(c.INT,1)}M</td></tr><tr><td>Tax rate</td><td>21%</td></tr><tr><td>Shares</td><td>${c.SH}M</td></tr></table>`;
G.L5={1:[
 ()=>{const c=incCo();return P(`${incTbl(c)}What is the <b>gross profit</b>?`,c.GP,{u:"$",h:HM,abs:.1,s:`Gross profit = revenue − cost of goods sold = ${pr$(c.R,1)} − ${pr$(c.COGS,1)} = <b>$${pr$(c.GP,1)}M</b>.`});},
 ()=>{const c=incCo();return P(`${incTbl(c)}What is the <b>gross margin</b>?`,c.GP/c.R*100,{u:"%",h:HP,abs:.1,s:`Gross margin = gross profit ÷ revenue = ${pr$(c.GP,1)} ÷ ${pr$(c.R,1)} = <b>${pr$(c.GP/c.R*100,1)}%</b>.`});},
 ()=>MCQ(`Which line comes FIRST (at the top) of an income statement?`,["Net income","Revenue","Taxes","Earnings per share"],1,`Revenue is the "top line". Net income is the "bottom line".`)
],2:[
 ()=>{const c=incCo();return P(`${incTbl(c)}What is the <b>operating income</b> (profit from the business before interest and taxes)?`,c.OI,{u:"$",h:HM,abs:.1,s:`Gross profit ${pr$(c.GP,1)} − operating expenses ${pr$(c.OX,1)} = <b>$${pr$(c.OI,1)}M</b>.`});},
 ()=>{const c=incCo();return P(`${incTbl(c)}What is the <b>operating margin</b>?`,c.OI/c.R*100,{u:"%",h:HP,abs:.1,s:`Operating income = ${pr$(c.GP,1)} − ${pr$(c.OX,1)} = ${pr$(c.OI,1)}. ÷ revenue ${pr$(c.R,1)} = <b>${pr$(c.OI/c.R*100,1)}%</b>.`});},
 ()=>{const R=ri(100,500,10),m1=ri(20,40),m2=m1+ri(3,8);return P(`Revenue stays at <b>$${R}M</b>, but gross margin improves from <b>${m1}%</b> to <b>${m2}%</b>. How much more gross profit is that?`,R*(m2-m1)/100,{u:"$",h:HM,abs:.1,s:`${R} × ${m2}% − ${R} × ${m1}% = ${R} × ${m2-m1}% = <b>$${pr$(R*(m2-m1)/100,1)}M</b>.`});}
],3:[
 ()=>{const c=incCo();return P(`${incTbl(c)}What is the <b>net income</b>? (Operating income − interest, then subtract 21% tax.)`,c.NI,{u:"$",h:HM,abs:.15,s:`Operating income = ${pr$(c.R,1)} − ${pr$(c.COGS,1)} − ${pr$(c.OX,1)} = ${pr$(c.OI,1)}. Before tax: ${pr$(c.OI,1)} − ${pr$(c.INT,1)} = ${pr$(c.OI-c.INT,1)}. After 21% tax: × 0.79 = <b>$${pr$(c.NI,1)}M</b>.`});},
 ()=>{const c=incCo();return P(`${incTbl(c)}What are the <b>earnings per share (EPS)</b>?`,c.NI/c.SH,{u:"$",h:H$,t:.01,abs:.02,s:`Net income = (${pr$(c.OI,1)} − ${pr$(c.INT,1)}) × 0.79 = ${pr$(c.NI,2)}M. EPS = ${pr$(c.NI,2)}M ÷ ${c.SH}M shares = <b>${prM(c.NI/c.SH)}</b>.`});},
 ()=>{const c=incCo();return P(`${incTbl(c)}What is the <b>net profit margin</b>?`,c.NI/c.R*100,{u:"%",h:HP,abs:.15,s:`Net income = (${pr$(c.OI,1)} − ${pr$(c.INT,1)}) × 0.79 = ${pr$(c.NI,1)}. ÷ revenue ${pr$(c.R,1)} = <b>${pr$(c.NI/c.R*100,1)}%</b>.`});}
]};
// ---- L6 balance sheet
G.L6={1:[
 ()=>{const A=ri(200,900,10),L=ri(50,A-50,10);return P(`A company has <b>$${A}M</b> of assets and <b>$${L}M</b> of liabilities. What is the shareholders' <b>equity</b>?`,A-L,{u:"$",h:HM,abs:.1,s:`Assets = Liabilities + Equity, so Equity = ${A} − ${L} = <b>$${A-L}M</b>.`});},
 ()=>{const E=ri(100,500,10),L=ri(50,600,10);return P(`Liabilities are <b>$${L}M</b> and equity is <b>$${E}M</b>. What are total <b>assets</b>?`,L+E,{u:"$",h:HM,abs:.1,s:`Assets = Liabilities + Equity = ${L} + ${E} = <b>$${L+E}M</b>.`});},
 ()=>MCQ(`A company borrows $50 million from a bank and keeps the cash. What happens on the balance sheet?`,["Assets up $50M, liabilities up $50M","Assets up $50M, equity up $50M","Equity down $50M","Nothing changes"],0,`Cash (an asset) rises by $50M, and so does debt (a liability). The balance sheet still balances.`)
],2:[
 ()=>{const L=ri(100,800,10),E=ri(100,600,10);return P(`Liabilities <b>$${L}M</b>, equity <b>$${E}M</b>. What is the <b>debt-to-equity ratio</b> (liabilities ÷ equity)?`,L/E,{u:"x",h:HX,abs:.01,s:`${L} ÷ ${E} = <b>${pr$(L/E)}</b>. Above about 2 usually means a lot of borrowing.`});},
 ()=>{const CA=ri(100,600,10),CL=ri(80,500,10);return P(`Current assets (cash and things turning into cash within a year) are <b>$${CA}M</b>. Current liabilities (bills due within a year) are <b>$${CL}M</b>. What is the <b>current ratio</b>?`,CA/CL,{u:"x",h:HX,abs:.01,s:`${CA} ÷ ${CL} = <b>${pr$(CA/CL)}</b>. Below 1 means more bills are coming than cash on hand.`});},
 ()=>{const a=[ri(15,25)/10,ri(5,9)/10],o=shuf([0,1]);return MCQ(`Which company is SAFER at paying its bills this year?`,o.map(i=>`Current ratio ${a[i].toFixed(1)}`),o.indexOf(0),`A current ratio of ${a[0].toFixed(1)} means ${a[0].toFixed(1)} dollars of short-term assets for every $1 due soon. ${a[1].toFixed(1)} means less than $1.`);}
],3:[
 ()=>{const E=ri(200,900,10),S2=ri(20,80);return P(`Equity is <b>$${E}M</b> and there are <b>${S2}M shares</b>. What is the <b>book value per share</b>?`,E/S2,{u:"$",h:H$,abs:.02,s:`${E}M ÷ ${S2}M = <b>${prM(E/S2)}</b> per share.`});},
 ()=>{const NI=ri(20,120),E=ri(200,900,10);return P(`Net income <b>$${NI}M</b>, shareholders' equity <b>$${E}M</b>. What is the <b>return on equity (ROE)</b>?`,NI/E*100,{u:"%",h:HP,abs:.1,s:`ROE = ${NI} ÷ ${E} = <b>${pr$(NI/E*100,1)}%</b>. Warren Buffett looks for companies that keep ROE above about 15%.`});},
 ()=>{const E=ri(200,900,10),S2=ri(20,80),pr=ri(10,60);const bv=E/S2;return P(`Equity <b>$${E}M</b>, <b>${S2}M shares</b>, share price <b>${prM(pr,0)}</b>. What is the <b>price-to-book ratio</b>?`,pr/bv,{u:"x",h:HX,abs:.02,s:`Book value per share = ${E} ÷ ${S2} = ${prM(bv)}. P/B = ${pr} ÷ ${pr$(bv)} = <b>${pr$(pr/bv)}</b>.`});}
]};
// ---- L7 cash flow
G.L7={1:[
 ()=>{const cfo=ri(50,400,5),cap=ri(10,cfo+60,5);return P(`Cash from operations: <b>$${cfo}M</b>. Capital expenditures (new buildings, machines): <b>$${cap}M</b>. What is <b>free cash flow</b>?`,cfo-cap,{u:"$",h:HM+" Use a minus sign if negative.",abs:.1,s:`FCF = ${cfo} − ${cap} = <b>$${cfo-cap}M</b>.`});},
 ()=>MCQ(`Which is NOT a cash expense, so it gets ADDED BACK when going from net income to cash from operations?`,["Wages","Depreciation","Rent","Raw materials"],1,`Depreciation spreads the cost of a machine over many years on paper. No cash leaves this year, so it is added back.`),
 ()=>MCQ(`A company reports a big profit but its cash keeps shrinking. What is a likely cause?`,["Customers are not paying their bills yet (receivables are growing)","It has too much cash","Its stock price went up","It paid no taxes"],0,`Profit is counted when the sale is made, but cash arrives when the customer pays. Growing receivables can make a "profitable" company run low on cash.`)
],2:[
 ()=>{const ni=ri(40,200),da=ri(10,60),inv=ri(5,40),ar=ri(5,40),cfo=ni+da-inv-ar;return P(`Net income <b>$${ni}M</b>. Depreciation <b>$${da}M</b>. Inventory INCREASED by <b>$${inv}M</b>. Receivables INCREASED by <b>$${ar}M</b>. What is cash from operations?`,cfo,{u:"$",h:HM,abs:.1,s:`${ni} + ${da} (add back depreciation) − ${inv} (cash went into inventory) − ${ar} (customers haven't paid) = <b>$${cfo}M</b>.`});},
 ()=>{const ni=ri(40,200),da=ri(10,60),ap=ri(5,30),cap=ri(20,120),cfo=ni+da+ap;return P(`Net income <b>$${ni}M</b>, depreciation <b>$${da}M</b>, accounts payable (bills it owes suppliers) INCREASED <b>$${ap}M</b>, capital expenditures <b>$${cap}M</b>. What is <b>free cash flow</b>?`,cfo-cap,{u:"$",h:HM,abs:.1,s:`Cash from operations = ${ni} + ${da} + ${ap} = ${cfo} (not paying suppliers yet keeps cash in). FCF = ${cfo} − ${cap} = <b>$${cfo-cap}M</b>.`});},
 ()=>{const f=ri(20,200),R=ri(400,2000,50);return P(`Free cash flow <b>$${f}M</b> on revenue of <b>$${R}M</b>. What is the <b>free-cash-flow margin</b>?`,f/R*100,{u:"%",h:HP,abs:.1,s:`${f} ÷ ${R} = <b>${pr$(f/R*100,1)}%</b>.`});}
],3:[
 ()=>{const f=ri(1,20),cap=ri(20,400);return P(`Free cash flow is <b>$${f} billion</b> a year and the market cap is <b>$${cap} billion</b>. What is the <b>free-cash-flow yield</b>?`,f/cap*100,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`${f} ÷ ${cap} = <b>${pr$(f/cap*100)}%</b>. Compare it with what a safe bond pays.`});},
 ()=>{const f=ri(100,900),sh=ri(50,400);return P(`Free cash flow <b>$${f}M</b>, <b>${sh}M shares</b>. What is <b>free cash flow per share</b>?`,f/sh,{u:"$",h:H$,abs:.02,s:`${f} ÷ ${sh} = <b>${prM(f/sh)}</b>.`});},
 ()=>{const ni=ri(80,200),da=ri(20,60),inv=ri(40,90),ar=ri(40,90),cap=ri(40,90),f=ni+da-inv-ar-cap;return P(`Net income <b>$${ni}M</b>, depreciation <b>$${da}M</b>, inventory up <b>$${inv}M</b>, receivables up <b>$${ar}M</b>, capital spending <b>$${cap}M</b>. What is free cash flow? (It may be negative.)`,f,{u:"$",h:HM+" Use a minus sign if negative.",abs:.1,s:`CFO = ${ni} + ${da} − ${inv} − ${ar} = ${ni+da-inv-ar}. FCF = ${ni+da-inv-ar} − ${cap} = <b>$${f}M</b>. ${f<0?"Profitable on paper, burning cash in real life.":""}`});}
]};
// ---- L8 market cap
G.L8={1:[
 ()=>{const p=ri(20,400),sh=ri(100,3000,10),c=p*sh/1000;return P(`Share price <b>${prM(p,0)}</b>. Shares outstanding <b>${sh.toLocaleString()} million</b>. What is the <b>market capitalization</b>?`,c,{u:"$",h:HB,abs:.05,s:`${prM(p,0)} × ${sh.toLocaleString()}M = $${pr$(p*sh,0)}M = <b>$${pr$(c,1)} billion</b>.`});},
 ()=>{const c=ri(10,900),sh=ri(100,5000,50),p=c*1000/sh;return P(`Market cap <b>$${c} billion</b>, <b>${sh.toLocaleString()} million</b> shares. What is the share price?`,p,{u:"$",h:H$,abs:.02,s:`$${c},000M ÷ ${sh.toLocaleString()}M shares = <b>${prM(p)}</b>.`});},
 ()=>MCQ(`Company A's stock is $50. Company B's stock is $500. Which company is worth more?`,["Company A","Company B","They are worth the same","You can't tell without the number of shares"],3,`Value of the whole company = price × number of shares. A $50 stock with 10 billion shares is worth far more than a $500 stock with 10 million shares.`)
],2:[
 ()=>{const ni=ri(500,9000,100),sh=ri(200,4000,50);return P(`Net income <b>$${ni.toLocaleString()} million</b>, <b>${sh.toLocaleString()} million</b> shares. What is EPS?`,ni/sh,{u:"$",h:H$,abs:.02,s:`${ni} ÷ ${sh} = <b>${prM(ni/sh)}</b> per share.`});},
 ()=>{const p=ri(150,900),k=rp([2,3,4,5,10]);return P(`A stock trades at <b>${prM(p,0)}</b> and does a <b>${k}-for-1 split</b>. What is the new share price (before the market moves)?`,p/k,{u:"$",h:H$,abs:.02,s:`Each share becomes ${k}. Price ÷ ${k} = <b>${prM(p/k)}</b>. The company's total value doesn't change.`});},
 ()=>{const sh=ri(5,50),own=ri(1,5)*100;return P(`A company has <b>${sh} million</b> shares. You own <b>${own}</b> shares. What percent of the company do you own?`,own/(sh*1e6)*100,{u:"%",h:"Answer as a percent with 5 decimals (example: 0.00042).",t:.01,abs:.0000005,s:`${own} ÷ ${(sh*1e6).toLocaleString()} × 100 = <b>${(own/(sh*1e6)*100).toFixed(6)}%</b>.`});}
],3:[
 ()=>{const sh=ri(100,400,10),nw=ri(10,80,5),you=ri(1,5)*1e6/1e6;const b=you/sh*100,a=you/(sh+nw)*100;return P(`A company has <b>${sh}M</b> shares and you own <b>${you}M</b> of them. It sells <b>${nw}M</b> NEW shares to raise money. What percent do you own now?`,a,{u:"%",h:"Answer as a percent, two decimals.",abs:.01,s:`Before: ${you} ÷ ${sh} = ${pr$(b)}%. After: ${you} ÷ ${sh+nw} = <b>${pr$(a)}%</b>. This is called <i>dilution</i>.`});},
 ()=>{const c=ri(100,800),t=Math.round(c*rp([1.4,1.75,2.5,3.2]));const g=(t/c-1)*100;return P(`A company is worth <b>$${c} billion</b>. By what percent must its market cap grow to reach <b>$${t} billion</b>?`,g,{u:"%",h:HP,abs:.1,s:`${t} ÷ ${c} − 1 = <b>${pr$(g,1)}%</b>. Always ask: how much bigger must this company get for my investment to pay off?`});},
 ()=>{const p=ri(30,200),sh=ri(500,3000,10),bb=ri(2,8);const c=p*sh,ns=sh*(1-bb/100),np=c/ns;return P(`Price <b>${prM(p,0)}</b>, <b>${sh}M</b> shares. The company uses cash to buy back <b>${bb}%</b> of its shares. If the market cap stays the same, what is the new price?`,np,{u:"$",h:H$,abs:.02,s:`Market cap = ${prM(p,0)} × ${sh}M = $${pr$(c,0)}M. New shares = ${pr$(ns,1)}M. Price = ${pr$(c,0)} ÷ ${pr$(ns,1)} = <b>${prM(np)}</b>. Buybacks give each remaining share a bigger slice.`});}
]};
// ---- L9 P/E
G.L9={1:[
 ()=>{const e=ri(1,15)+rp([0,.25,.5,.75]),pe=ri(8,40),p=e*pe;return P(`Share price <b>${prM(p)}</b>. EPS <b>${prM(e)}</b>. What is the <b>P/E ratio</b>?`,pe,{u:"x",h:"Answer as a number, one decimal.",abs:.05,s:`${pr$(p)} ÷ ${pr$(e)} = <b>${pe}</b>. Investors pay $${pe} for every $1 of yearly profit.`});},
 ()=>{const pe=ri(8,50);return P(`A stock has a P/E of <b>${pe}</b>. What is its <b>earnings yield</b> (EPS ÷ price)?`,100/pe,{u:"%",h:"Answer as a percent, two decimals.",abs:.01,s:`Earnings yield = 1 ÷ P/E = 1 ÷ ${pe} = <b>${pr$(100/pe)}%</b>. If you bought the whole company, that is the yearly profit you'd earn for each dollar paid.`});},
 ()=>MCQ(`Two companies both earn $5 per share. Stock A trades at $50, stock B at $150. What does that tell you?`,["A is a worse company","Investors expect B to grow much faster (or see it as safer)","B has more shares","A will go up tomorrow"],1,`Same earnings, 3× the price: investors are paying a P/E of 30 for B versus 10 for A, usually because they expect B's profits to grow faster.`)
],2:[
 ()=>{const e=ri(2,12)+rp([0,.5]),pe=ri(10,35);return P(`EPS is <b>${prM(e)}</b>. Similar companies trade at a P/E of <b>${pe}</b>. What share price would match that P/E?`,e*pe,{u:"$",h:H$,abs:.02,s:`Price = EPS × P/E = ${prM(e)} × ${pe} = <b>${prM(e*pe)}</b>.`});},
 ()=>{const pe=ri(10,60),p=ri(30,600);return P(`Price <b>${prM(p,0)}</b>, P/E <b>${pe}</b>. What is EPS?`,p/pe,{u:"$",h:H$,abs:.02,s:`EPS = price ÷ P/E = ${p} ÷ ${pe} = <b>${prM(p/pe)}</b>.`});},
 ()=>{const ni=ri(5,100),c=ni*ri(10,40);return P(`Market cap <b>$${c} billion</b>. Net income <b>$${ni} billion</b>. What is the P/E? (Whole-company version: market cap ÷ net income.)`,c/ni,{u:"x",h:"Answer as a number, one decimal.",abs:.05,s:`${c} ÷ ${ni} = <b>${pr$(c/ni,1)}</b>. Same answer as price ÷ EPS.`});}
],3:[
 ()=>{const e=ri(2,10),pe=ri(15,30),g=ri(10,40),p=e*pe,np=e*(1+g/100)*pe;return P(`EPS <b>${prM(e,0)}</b>, P/E <b>${pe}</b>. Next year EPS grows <b>${g}%</b> and the P/E stays the same. What is the new price?`,np,{u:"$",h:H$,abs:.02,s:`Now: ${e} × ${pe} = ${prM(p)}. New EPS = ${e} × ${(1+g/100).toFixed(2)} = ${prM(e*(1+g/100))}. New price = ${prM(e*(1+g/100))} × ${pe} = <b>${prM(np)}</b> (+${g}%).`});},
 ()=>{const pe1=ri(30,50),pe2=ri(15,pe1-8),g=ri(10,40),ch=((1+g/100)*pe2/pe1-1)*100;return P(`A hot stock has a P/E of <b>${pe1}</b>. Earnings grow <b>${g}%</b> this year, but investors calm down and the P/E falls to <b>${pe2}</b>. What is the stock's percent change?`,ch,{u:"%",h:"Answer as a percent, one decimal (minus sign for a loss).",abs:.15,s:`New price ÷ old price = (1 + ${g/100}) × ${pe2} ÷ ${pe1} = ${((1+g/100)*pe2/pe1).toFixed(4)} → <b>${pr$(ch,1)}%</b>. Great growth can still lose money if you overpay.`});},
 ()=>{const pe=ri(12,40),by=ri(3,6),ey=100/pe,a=ey>by?0:1;return MCQ(`A stock's P/E is <b>${pe}</b>. A safe government bond yields <b>${by}%</b>. Ignoring growth, which earns more per dollar invested?`,["The stock (higher earnings yield)","The bond (higher yield)"],a,`Earnings yield = 1 ÷ ${pe} = ${pr$(ey)}% vs bond ${by}%. ${a?"The bond pays more, so the stock needs growth to be worth it.":"The stock earns more, even before growth."}`);}
]};
// ---- L10 P/E + growth
G.L10={1:[
 ()=>{const pe=ri(10,60),g=ri(5,40);return P(`P/E <b>${pe}</b>, expected earnings growth <b>${g}%</b> a year. What is the <b>PEG ratio</b> (P/E ÷ growth)?`,pe/g,{u:"x",h:HX,abs:.01,s:`${pe} ÷ ${g} = <b>${pr$(pe/g)}</b>. Around 1 is often called fair; well above 2 is expensive for its growth.`});},
 ()=>{const a=[ri(15,25),ri(25,35)],b=[ri(30,45),ri(8,14)];const pa=a[0]/a[1],pb=b[0]/b[1],o=shuf([0,1]);const L=[`Stock A: P/E ${a[0]}, growth ${a[1]}%`,`Stock B: P/E ${b[0]}, growth ${b[1]}%`];return MCQ(`Which is CHEAPER for its growth (lower PEG)?`,o.map(i=>L[i]),o.indexOf(pa<pb?0:1),`PEG A = ${a[0]} ÷ ${a[1]} = ${pr$(pa)}. PEG B = ${b[0]} ÷ ${b[1]} = ${pr$(pb)}. Lower PEG = cheaper for its growth.`);},
 ()=>MCQ(`Why might investors happily pay a P/E of 60?`,["They expect profits to grow very fast","The company has no profits","The stock price is low","P/E doesn't matter"],0,`A high P/E is a bet that earnings will grow so much that today's price will look cheap later.`)
],2:[
 ()=>{const e=ri(1,8)+rp([0,.5]),g=ri(10,30),n=ri(3,6),f=e*Math.pow(1+g/100,n);return P(`EPS is <b>${prM(e)}</b> and grows <b>${g}%</b> a year. What will EPS be in <b>${n} years</b>?`,f,{u:"$",h:H$,abs:.02,s:`${prM(e)} × ${(1+g/100).toFixed(2)}<sup>${n}</sup> = <b>${prM(f)}</b>.`});},
 ()=>{const e=ri(2,10),g=ri(10,40),p=e*ri(20,60);return P(`Price <b>${prM(p,0)}</b>, this year's EPS <b>${prM(e,0)}</b>, next year's EPS expected to grow <b>${g}%</b>. What is the <b>forward P/E</b> (price ÷ next year's EPS)?`,p/(e*(1+g/100)),{u:"x",h:"Answer as a number, one decimal.",abs:.06,s:`Next year EPS = ${e} × ${(1+g/100).toFixed(2)} = ${prM(e*(1+g/100))}. Forward P/E = ${p} ÷ ${pr$(e*(1+g/100))} = <b>${pr$(p/(e*(1+g/100)),1)}</b>.`});},
 ()=>{const pe=ri(20,60),g=ri(10,30);const t=pe/g;return P(`A stock has a PEG of exactly <b>1.0</b> at a P/E of <b>${pe}</b>. What growth rate is the market expecting?`,pe,{u:"%",h:HP,abs:.05,s:`PEG = P/E ÷ growth → 1.0 = ${pe} ÷ g → g = <b>${pe}%</b> a year.`});}
],3:[
 ()=>{const e=ri(2,6),pe=ri(30,50),g=ri(15,30),n=3,pe2=ri(15,25),p0=e*pe,p1=e*Math.pow(1+g/100,n)*pe2,ann=(Math.pow(p1/p0,1/n)-1)*100;return P(`Today: EPS <b>${prM(e,0)}</b>, P/E <b>${pe}</b>. EPS grows <b>${g}%</b> a year for <b>3 years</b>, and by then the P/E settles to <b>${pe2}</b>. What is your average yearly return?`,ann,{u:"%",h:"Answer as a percent, one decimal (minus sign if negative).",abs:.2,s:`Price now = ${e} × ${pe} = ${prM(p0)}. EPS in 3 yrs = ${e} × ${(1+g/100).toFixed(2)}³ = ${prM(e*Math.pow(1+g/100,n))}. Price then = × ${pe2} = ${prM(p1)}. Yearly return = (${pr$(p1)} ÷ ${pr$(p0)})<sup>1/3</sup> − 1 = <b>${pr$(ann,1)}%</b>. This is how professionals think about "paying up" for growth.`});},
 ()=>{const p=ri(50,300),e=ri(2,8),pe=p/e,g=ri(8,20),need=Math.log(pe/15)/Math.log(1+g/100);return P(`A stock trades at <b>${prM(p,0)}</b> with EPS <b>${prM(e,0)}</b>. If the price never moves, how many years of <b>${g}%</b> EPS growth until its P/E falls to <b>15</b>?`,need,{u:"yrs",h:"Answer in years, one decimal.",abs:.1,s:`P/E now = ${pr$(pe,1)}. You need EPS to grow by ${pr$(pe/15,3)}×. Years = log(${pr$(pe/15,3)}) ÷ log(${(1+g/100).toFixed(2)}) = <b>${pr$(need,1)}</b>.`});},
 ()=>{const peA=ri(12,18),gA=ri(3,6),peB=ri(35,55),gB=ri(30,45);const pa=peA/gA,pb=peB/gB,o=shuf([0,1]);const L=[`Steady Co: P/E ${peA}, growth ${gA}%`,`Rocket Co: P/E ${peB}, growth ${gB}%`];return MCQ(`Which is the better value BY PEG, even though its P/E looks scary?`,o.map(i=>L[i]),o.indexOf(pa<pb?0:1),`PEG Steady = ${pr$(pa)}. PEG Rocket = ${pr$(pb)}. A "low" P/E is not cheap if there's no growth.`);}
]};
// ---- L11 enterprise value
G.L11={1:[
 ()=>{const c=ri(20,500),d=ri(0,150),ca=ri(0,120);return P(`Market cap <b>$${c}B</b>, debt <b>$${d}B</b>, cash <b>$${ca}B</b>. What is the <b>enterprise value</b>?`,c+d-ca,{u:"$",h:HB,abs:.05,s:`EV = market cap + debt − cash = ${c} + ${d} − ${ca} = <b>$${c+d-ca}B</b>.`});},
 ()=>MCQ(`Why do we ADD debt when calculating enterprise value?`,["Debt makes the company more valuable","If you buy the whole company, you also take over its debt","Debt is a kind of cash","Banks require it"],1,`A buyer of the whole company must pay off (or take over) its loans, so the true cost goes up.`),
 ()=>MCQ(`Why do we SUBTRACT cash?`,["Cash is bad","When you buy the company, its cash becomes yours, lowering your true cost","Cash is taxed","Cash belongs to the CEO"],1,`If you pay $100 for a company holding $20 of cash, you really paid $80 for the business.`)
],2:[
 ()=>{const ev=ri(20,400),eb=ri(2,40);return P(`Enterprise value <b>$${ev}B</b>, EBITDA (yearly operating earnings before depreciation) <b>$${eb}B</b>. What is <b>EV/EBITDA</b>?`,ev/eb,{u:"x",h:"Answer as a number, one decimal.",abs:.06,s:`${ev} ÷ ${eb} = <b>${pr$(ev/eb,1)}</b>.`});},
 ()=>{const c=ri(50,200),cash=ri(30,c-10),eb=ri(5,20),o=shuf([0,1]);const L=[`Company A: market cap $${c}B, cash $${cash}B, no debt`,`Company B: market cap $${c}B, no cash, debt $${cash}B`];return MCQ(`Both earn EBITDA of $${eb}B. Which is CHEAPER to buy outright?`,o.map(i=>L[i]),o.indexOf(0),`EV A = ${c} − ${cash} = $${c-cash}B. EV B = ${c} + ${cash} = $${c+cash}B. Same market cap, very different true price.`);},
 ()=>{const c=ri(20,300),d=ri(5,100),ca=ri(5,80),eb=ri(3,30);return P(`Market cap <b>$${c}B</b>, debt <b>$${d}B</b>, cash <b>$${ca}B</b>, EBITDA <b>$${eb}B</b>. What is EV/EBITDA?`,(c+d-ca)/eb,{u:"x",h:"Answer as a number, one decimal.",abs:.06,s:`EV = ${c} + ${d} − ${ca} = ${c+d-ca}. ÷ ${eb} = <b>${pr$((c+d-ca)/eb,1)}</b>.`});}
],3:[
 ()=>{const eb=ri(2,15),m=ri(8,14),ev=eb*m,d=ri(1,Math.max(2,Math.floor(ev*.4))),ca=ri(2,20),sh=ri(200,900,10),eq=ev-d+ca,p=eq*1000/sh;return P(`Similar companies sell for <b>${m}× EBITDA</b>. This company's EBITDA is <b>$${eb}B</b>, debt <b>$${d}B</b>, cash <b>$${ca}B</b>, <b>${sh}M shares</b>. What share price does that imply?`,p,{u:"$",h:H$,abs:.03,s:`EV = ${eb} × ${m} = $${ev}B. Equity value = EV − debt + cash = ${ev} − ${d} + ${ca} = $${eq}B = $${eq*1000}M. ÷ ${sh}M shares = <b>${prM(p)}</b>.`});},
 ()=>{const p=ri(20,90),sh=ri(100,500,10),d=ri(1,20),ca=ri(1,10),prem=ri(20,40);const cap=p*sh/1000,offer=cap*(1+prem/100),ev=offer+d-ca;return P(`A buyer offers a <b>${prem}% premium</b> over today's price of <b>${prM(p,0)}</b> for all <b>${sh}M</b> shares, and takes on <b>$${d}B</b> of debt while getting <b>$${ca}B</b> of cash. What is the buyer's TOTAL true cost (enterprise value paid)?`,ev,{u:"$",h:"Answer in billions, two decimals.",abs:.02,t:.002,s:`Market cap = ${p} × ${sh}M = $${pr$(cap)}B. With premium: × ${(1+prem/100).toFixed(2)} = $${pr$(offer)}B. + debt ${d} − cash ${ca} = <b>$${pr$(ev)}B</b>.`});},
 ()=>{const c=ri(50,150),d=ri(80,200),eb=ri(8,20);return P(`A company looks cheap: market cap only <b>$${c}B</b> while EBITDA is <b>$${eb}B</b>. But it owes <b>$${d}B</b> of debt and has no cash. What is EV/EBITDA?`,(c+d)/eb,{u:"x",h:"Answer as a number, one decimal.",abs:.06,s:`EV = ${c} + ${d} = $${c+d}B. ÷ ${eb} = <b>${pr$((c+d)/eb,1)}</b>. Market cap ÷ EBITDA alone (${pr$(c/eb,1)}) hides the debt.`});}
]};
// ---- L12 raising money
G.L12={1:[
 ()=>{const pre=ri(2,20),inv=ri(1,10);return P(`A startup is valued at <b>$${pre}M</b> before a funding round (pre-money). Investors put in <b>$${inv}M</b>. What is the <b>post-money valuation</b>?`,pre+inv,{u:"$",h:HM,abs:.05,s:`Post-money = pre-money + new money = ${pre} + ${inv} = <b>$${pre+inv}M</b>.`});},
 ()=>{const pre=ri(2,20),inv=ri(1,10);return P(`Pre-money <b>$${pre}M</b>, investment <b>$${inv}M</b>. What percent of the company do the new investors own?`,inv/(pre+inv)*100,{u:"%",h:HP,abs:.1,s:`${inv} ÷ (${pre} + ${inv}) = ${inv} ÷ ${pre+inv} = <b>${pr$(inv/(pre+inv)*100,1)}%</b>.`});},
 ()=>MCQ(`What is the biggest difference between raising money with EQUITY versus DEBT?`,["Equity must be paid back with interest; debt doesn't","Equity gives away part-ownership; debt must be paid back but keeps ownership","They are the same","Debt gives the bank voting rights"],1,`Selling shares (equity) means sharing future profits and control. Borrowing (debt) keeps ownership but you owe payments no matter what.`)
],2:[
 ()=>{const f=ri(50,100),pre=ri(4,20),inv=ri(1,8),a=f*pre/(pre+inv);return P(`A founder owns <b>${f}%</b> of his company. It raises <b>$${inv}M</b> at a <b>$${pre}M</b> pre-money valuation. What percent does he own after?`,a,{u:"%",h:HP,abs:.1,s:`His share shrinks by pre ÷ post = ${pre} ÷ ${pre+inv}. ${f}% × ${pr$(pre/(pre+inv),4)} = <b>${pr$(a,1)}%</b>.`});},
 ()=>{const f=ri(40,80),pre=ri(10,40),inv=ri(5,15);const pct=f*pre/(pre+inv),val=pct/100*(pre+inv);return P(`A founder owns <b>${f}%</b>. The company raises <b>$${inv}M</b> at <b>$${pre}M</b> pre-money. What is the founder's stake WORTH right after?`,val,{u:"$",h:HM+" Two decimals.",abs:.02,s:`New ownership = ${f}% × ${pre}/${pre+inv} = ${pr$(pct,2)}%. × post-money $${pre+inv}M = <b>$${pr$(val)}M</b>. Before, it was worth ${f}% × ${pre} = $${pr$(f*pre/100)}M: the same! Smaller slice, same value.`});},
 ()=>{const r=ri(5,9),loan=ri(2,10);return P(`Instead of selling shares, the company borrows <b>$${loan}M</b> at <b>${r}%</b> a year. How much interest does it pay each year?`,loan*r/100,{u:"$",h:HM+" Two decimals.",abs:.01,s:`${loan} × ${r/100} = <b>$${pr$(loan*r/100)}M</b> a year, whether business is good or bad.`});}
],3:[
 ()=>{const f=100,p1=ri(3,8),i1=ri(1,3),p2=ri(15,40),i2=ri(5,15);const a=f*p1/(p1+i1),b=a*p2/(p2+i2);return P(`A founder starts with <b>100%</b>. Round A: <b>$${i1}M</b> at <b>$${p1}M</b> pre-money. Round B: <b>$${i2}M</b> at <b>$${p2}M</b> pre-money. What does he own after Round B?`,b,{u:"%",h:HP,abs:.1,s:`After A: 100% × ${p1}/${p1+i1} = ${pr$(a,2)}%. After B: ${pr$(a,2)}% × ${p2}/${p2+i2} = <b>${pr$(b,1)}%</b>.`});},
 ()=>{const own=ri(5,20),ipo=ri(500,5000,100);return P(`An early investor owns <b>${own}%</b> of a startup. Years later it goes public with a market cap of <b>$${ipo.toLocaleString()}M</b>. What is his stake worth?`,own/100*ipo,{u:"$",h:HM,abs:.1,s:`${own}% × ${ipo} = <b>$${pr$(own/100*ipo,1)}M</b>.`});},
 ()=>{const inv=ri(1,5),pct=ri(10,25),exit=ri(100,800,50);const post=inv/(pct/100),mult=exit*pct/100/inv;return P(`An investor puts in <b>$${inv}M</b> for <b>${pct}%</b> of a startup (no more dilution). The company is later sold for <b>$${exit}M</b>. What multiple of his money does he get?`,mult,{u:"x",h:"Answer as a number, one decimal (example: 12.5 means 12.5×).",abs:.06,s:`Implied post-money = ${inv} ÷ ${pct/100} = $${pr$(post,1)}M. At the sale he gets ${pct}% × ${exit} = $${pr$(exit*pct/100,1)}M. ÷ ${inv} = <b>${pr$(mult,1)}×</b>.`});}
]};
// ---- L13 bonds
G.L13={1:[
 ()=>{const F=1000,c=ri(2,9);return P(`A <b>$1,000</b> bond pays a <b>${c}%</b> coupon. How much interest does it pay each year?`,F*c/100,{u:"$",h:H$,abs:.01,s:`$1,000 × ${c/100} = <b>${prM(F*c/100)}</b>.`});},
 ()=>{const c=ri(2,8),n=ri(5,30);return P(`A <b>$1,000</b>, <b>${c}%</b> bond lasts <b>${n} years</b>. Including the $1,000 at the end, how much does it pay in TOTAL?`,1000+1000*c/100*n,{u:"$",h:H$0,abs:.5,s:`Coupons: ${prM(10*c,0)} × ${n} = ${prM(10*c*n,0)}. Plus $1,000 back = <b>${prM(1000+10*c*n,0)}</b>.`});},
 ()=>MCQ(`Interest rates in the economy go UP. What happens to the price of bonds you already own?`,["Up","Down","No change","They turn into stocks"],1,`New bonds now pay more, so nobody wants your old lower-paying bond unless its price drops.`)
],2:[
 ()=>{const c=ri(3,8),p=ri(850,1100,10);return P(`A $1,000 bond with a <b>${c}%</b> coupon now trades at <b>${prM(p,0)}</b>. What is its <b>current yield</b> (yearly coupon ÷ price)?`,c*10/p*100,{u:"%",h:"Answer as a percent, two decimals.",abs:.01,s:`Coupon = ${prM(10*c,0)}. ${10*c} ÷ ${p} = <b>${pr$(c*1000/p)}%</b>.`});},
 ()=>{const c=ri(3,8),r=ri(2,10),p=(1000+10*c)/(1+r/100);return P(`A $1,000 bond pays a <b>${c}%</b> coupon and matures in <b>1 year</b> (you get ${prM(1000+10*c,0)} then). New 1-year bonds yield <b>${r}%</b>. What is this bond's fair price today?`,p,{u:"$",h:H$,abs:.02,s:`${prM(1000+10*c,0)} ÷ ${(1+r/100).toFixed(2)} = <b>${prM(p)}</b>. ${r>c?"Below":"Above"} $1,000 because rates are ${r>c?"higher":"lower"} than its coupon.`});},
 ()=>{const c=ri(3,6),r=c+ri(1,3),o=shuf([0,1,2]);const L=["Above $1,000","Below $1,000","Exactly $1,000"];return MCQ(`A bond's coupon is <b>${c}%</b> but similar new bonds pay <b>${r}%</b>. Its price will be…`,o.map(i=>L[i]),o.indexOf(1),`Buyers can get ${r}% elsewhere, so they only buy the ${c}% bond at a discount.`);}
],3:[
 ()=>{const c=ri(3,8),r=ri(2,10),p=10*c/(1+r/100)+(1000+10*c)/Math.pow(1+r/100,2);return P(`A $1,000 bond, <b>${c}%</b> coupon, <b>2 years</b> left. Market rate <b>${r}%</b>. Fair price? (Discount each payment.)`,p,{u:"$",h:H$,abs:.03,s:`${prM(10*c,0)} ÷ ${(1+r/100).toFixed(2)} + ${prM(1000+10*c,0)} ÷ ${(1+r/100).toFixed(2)}² = ${prM(10*c/(1+r/100))} + ${prM((1000+10*c)/Math.pow(1+r/100,2))} = <b>${prM(p)}</b>.`});},
 ()=>{const c=5,n=rp([2,10]),r2=rp([6,7]);const pv=(r)=>{let s=0;for(let i=1;i<=n;i++)s+=50/Math.pow(1+r/100,i);return s+1000/Math.pow(1+r/100,n);};const p=pv(r2),ch=(p/1000-1)*100;return P(`You own a $1,000, <b>5%</b> bond with <b>${n} years</b> left, priced at $1,000. Rates jump to <b>${r2}%</b>. By what percent does its price fall?`,ch,{u:"%",h:"Answer as a percent, one decimal (minus sign).",abs:.15,s:`New price = each $50 coupon and the $1,000 discounted at ${r2}% = ${prM(p)}. Change = <b>${pr$(ch,1)}%</b>. Longer bonds fall MORE when rates rise.`});},
 ()=>{const c=ri(3,7),p=ri(900,980,5),cy=c*10/p*100;return P(`A $1,000 bond pays <b>${c}%</b> and costs <b>${prM(p,0)}</b>, maturing in <b>1 year</b>. What is your TOTAL return if you hold to maturity (coupon + price gain)?`,((1000+10*c)/p-1)*100,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`You pay ${p}, get back ${1000+10*c}. Return = ${1000+10*c} ÷ ${p} − 1 = <b>${pr$(((1000+10*c)/p-1)*100)}%</b> (current yield alone is only ${pr$(cy)}%).`});}
]};
// ---- L14 inflation & yield curve
G.L14={1:[
 ()=>{const n=ri(4,12),i=ri(2,6);return P(`Your investment earns <b>${n}%</b>. Inflation is <b>${i}%</b>. Roughly what is your <b>real return</b>?`,n-i,{u:"%",h:HP,abs:.05,s:`Real ≈ nominal − inflation = ${n} − ${i} = <b>${n-i}%</b>. That is how much more stuff you can actually buy.`});},
 ()=>{const p=ri(2,10)+rp([0,.5]),i=ri(2,8),n=ri(3,10),f=p*Math.pow(1+i/100,n);return P(`A slice of pizza costs <b>${prM(p)}</b>. With <b>${i}%</b> inflation a year, what will it cost in <b>${n} years</b>?`,f,{u:"$",h:H$,abs:.02,s:`${prM(p)} × ${(1+i/100).toFixed(2)}<sup>${n}</sup> = <b>${prM(f)}</b>.`});},
 ()=>MCQ(`Why do most central banks aim for about 2% inflation instead of 0%?`,["To make everyone poorer","A little steady inflation keeps people spending and investing instead of waiting for lower prices","Because inflation is free money","They can't control it at all"],1,`If prices were falling (deflation), people would delay buying, which slows the economy. Mild, predictable inflation is considered healthy.`)
],2:[
 ()=>{const p=ri(5,50)*1000,i=ri(2,7),n=ri(5,20),r=p/Math.pow(1+i/100,n);return P(`You hide <b>${prM(p,0)}</b> under your mattress for <b>${n} years</b> with <b>${i}%</b> inflation. What is it worth in TODAY's buying power?`,r,{u:"$",h:H$0,t:.005,abs:1,s:`${prM(p,0)} ÷ ${(1+i/100).toFixed(2)}<sup>${n}</sup> = <b>${prM(r)}</b>. Cash loses value just by sitting there.`});},
 ()=>{const n=ri(5,12),i=ri(2,7),r=((1+n/100)/(1+i/100)-1)*100;return P(`Nominal return <b>${n}%</b>, inflation <b>${i}%</b>. What is the EXACT real return: (1 + nominal) ÷ (1 + inflation) − 1?`,r,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`${(1+n/100).toFixed(2)} ÷ ${(1+i/100).toFixed(2)} − 1 = <b>${pr$(r)}%</b> (the quick estimate says ${n-i}%).`});},
 ()=>{const i=rp([2,3,4,6,8,9]);return P(`At <b>${i}%</b> inflation, about how many years until prices DOUBLE? (Rule of 72)`,72/i,{u:"yrs",h:"Answer in years.",abs:.05,s:`72 ÷ ${i} = <b>${pr$(72/i,1)}</b> years.`});}
],3:[
 ()=>MCQ(`The yield curve "inverts": 2-year bonds pay MORE than 10-year bonds. What do investors usually read into that?`,["The economy is about to boom","Investors expect rates to fall later, often because a slowdown or recession is coming","Bonds are broken","Inflation will be zero forever"],1,`Normally longer loans pay more. When short rates are higher, markets expect the central bank to cut later, which often happens in a slowdown.`),
 ()=>{const real=ri(2,5),i=ri(2,6),n=((1+real/100)*(1+i/100)-1)*100;return P(`You want a <b>${real}%</b> REAL return and expect <b>${i}%</b> inflation. What NOMINAL return do you need (exact)?`,n,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(1 + ${real/100}) × (1 + ${i/100}) − 1 = <b>${pr$(n)}%</b>.`});},
 ()=>{const sal=ri(40,90)*1000,rise=ri(2,5),i=ri(4,8),r=((1+rise/100)/(1+i/100)-1)*100;return P(`A worker earning <b>${prM(sal,0)}</b> gets a <b>${rise}%</b> raise, but inflation is <b>${i}%</b>. What is his real raise (exact formula)?`,r,{u:"%",h:"Answer as a percent, two decimals (minus sign if negative).",abs:.02,s:`${(1+rise/100).toFixed(2)} ÷ ${(1+i/100).toFixed(2)} − 1 = <b>${pr$(r)}%</b>. A "raise" can still be a pay cut in real terms.`});}
]};
// ---- L15 funds
G.L15={1:[
 ()=>{const b=ri(5,100)*1000,er=rp([0.03,0.1,0.2,0.5,0.75,1]);return P(`You have <b>${prM(b,0)}</b> in a fund with an expense ratio of <b>${er}%</b>. How much do you pay in fees this year?`,b*er/100,{u:"$",h:H$,abs:.02,s:`${prM(b,0)} × ${er}% = <b>${prM(b*er/100)}</b>.`});},
 ()=>{const a=ri(100,900),l=ri(1,20),sh=ri(5,40);return P(`A fund holds <b>$${a}M</b> of stocks, owes <b>$${l}M</b>, and has <b>${sh}M</b> shares. What is its <b>NAV</b> (net asset value) per share?`,(a-l)/sh,{u:"$",h:H$,abs:.02,s:`(${a} − ${l}) ÷ ${sh} = <b>${prM((a-l)/sh)}</b>.`});},
 ()=>MCQ(`What is a key difference between an ETF and a traditional mutual fund?`,["ETFs trade all day on an exchange like a stock; mutual funds are bought or sold once a day at the closing NAV","Mutual funds hold no stocks","ETFs can't be diversified","There is no difference"],0,`ETF shares trade on the stock exchange during the day. Open-ended mutual funds create or redeem shares at the end-of-day NAV.`)
],2:[
 ()=>{const w=[ri(20,50),0,0];w[1]=ri(10,90-w[0]);w[2]=100-w[0]-w[1];const r=[ri(-10,30),ri(-10,30),ri(-10,30)],t=w.reduce((s,x,i)=>s+x*r[i]/100,0);return P(`Your fund is <b>${w[0]}%</b> in Stock A (return ${r[0]}%), <b>${w[1]}%</b> in Stock B (return ${r[1]}%), <b>${w[2]}%</b> in Stock C (return ${r[2]}%). What is the fund's return?`,t,{u:"%",h:HP+" Use a minus sign if negative.",abs:.05,s:`${w.map((x,i)=>`${x}% × ${r[i]}%`).join(" + ")} = ${w.map((x,i)=>pr$(x*r[i]/100,2)).join(" + ")} = <b>${pr$(t,1)}%</b>.`});},
 ()=>{const b=ri(10,50)*1000,r=rp([7,8,9]),er=rp([0.5,1,1.5]),n=rp([10,20,30]);const a=b*Math.pow(1+r/100,n),c=b*Math.pow(1+(r-er)/100,n);return P(`<b>${prM(b,0)}</b> grows <b>${r}%</b> a year for <b>${n} years</b>. How much LESS do you end with if a fund charges <b>${er}%</b> a year (so you only earn ${r-er}%)?`,a-c,{u:"$",h:H$0,t:.01,abs:5,s:`At ${r}%: ${prM(a,0)}. At ${r-er}%: ${prM(c,0)}. Fees cost you <b>${prM(a-c,0)}</b>.`});},
 ()=>{const w=ri(40,70),ra=ri(5,15),rb=ri(-5,5);return P(`A portfolio is <b>${w}% stocks</b> (return ${ra}%) and <b>${100-w}% bonds</b> (return ${rb}%). What is its total return?`,(w*ra+(100-w)*rb)/100,{u:"%",h:HP,abs:.05,s:`${w}% × ${ra} + ${100-w}% × ${rb} = <b>${pr$((w*ra+(100-w)*rb)/100,1)}%</b>.`});}
],3:[
 ()=>{const b=10000,n=30,r=8,a=b*Math.pow(1+(r-0.03)/100,n),c=b*Math.pow(1+(r-1)/100,n);return P(`Two funds both earn 8% before fees. Index ETF fee: <b>0.03%</b>. Active fund fee: <b>1%</b>. You invest <b>$10,000</b> for <b>30 years</b>. How much more do you have with the ETF?`,a-c,{u:"$",h:H$0,t:.01,abs:5,s:`ETF: $10,000 × 1.0797³⁰ = ${prM(a,0)}. Active: $10,000 × 1.07³⁰ = ${prM(c,0)}. Difference = <b>${prM(a-c,0)}</b>. A 1% fee ate about ${pr$((a-c)/a*100,0)}% of the result.`});},
 ()=>{const v=[ri(20,60),ri(10,40),ri(10,40),ri(5,20)].map(x=>x*100),tot=v.reduce((a,b)=>a+b,0),mx=Math.max(...v);return P(`Your holdings: ${v.map((x,i)=>`${"ABCD"[i]} <b>${prM(x,0)}</b>`).join(", ")}. What percent of your portfolio is your LARGEST holding?`,mx/tot*100,{u:"%",h:HP,abs:.1,s:`Total = ${prM(tot,0)}. Largest = ${prM(mx,0)}. ${mx} ÷ ${tot} = <b>${pr$(mx/tot*100,1)}%</b>. Many funds cap any single stock at 10–25%.`});},
 ()=>{const fe=rp([1,1.5,2]),r=8;const y1=72/r,y2=72/(r-fe);return P(`Before fees your fund earns <b>8%</b>. After a <b>${fe}%</b> fee you earn ${r-fe}%. Using the Rule of 72, how many EXTRA years does it take to double your money because of the fee?`,y2-y1,{u:"yrs",h:"Answer in years, one decimal.",abs:.06,s:`72 ÷ ${r} = ${pr$(y1,1)} years. 72 ÷ ${r-fe} = ${pr$(y2,1)} years. Extra = <b>${pr$(y2-y1,1)}</b> years.`});}
]};

/* ================= live desk tasks (real data) ================= */
const LIVE_POOL=["AAPL","MSFT","GOOGL","AMZN","NVDA","META","KO","PEP","WMT","COST","HD","LOW","MCD","NKE","JNJ","PG","V","MA","JPM","XOM","CVX","CAT","DIS","SBUX","TGT","CSCO","ORCL","ADBE","CRM","UNH","ABBV","MRK","IBM","QCOM","TXN","HON","UPS","GE","DE","LMT"];
async function liveCo(need){const pool=shuf(LIVE_POOL);for(const t of pool.slice(0,6)){try{const d=await tData(t);const q=await quote(t);const v={t,n:(d.p&&d.p.name)||(COMAP[t]||{}).n||t,price:q?q.c:null,
  sh:pick(d.p||{},"shareOutstanding"),cap:pick(d.m,"marketCapitalization")??pick(d.p||{},"marketCapitalization"),pe:pick(d.m,"peTTM","peBasicExclExtraTTM","peExclExtraTTM"),
  rps:pick(d.m,"revenuePerShareTTM"),npm:pick(d.m,"netProfitMarginTTM","netProfitMarginAnnual"),bv:pick(d.m,"bookValuePerShareQuarterly","bookValuePerShareAnnual"),
  g5:pick(d.m,"epsGrowth5Y","epsGrowthTTMYoy"),roe:pick(d.m,"roeTTM","roeRfy")};
  if(need.every(k=>v[k]!=null&&v[k]>0&&(k!=="pe"||v[k]<200)))return v;}catch(e){}}return null;}
const LIVE={
 L1:{title:"Your fund, compounded",intro:"Real numbers from YOUR Main Portfolio.",async build(){const tk=Object.keys(S.holdings);await loadPrices(tk);const V=portfolio("main").total;
  return{facts:[["Your Main Portfolio today",prM(V)]],qs:[P(`If your portfolio earns <b>8%</b> a year, compounded, what will it be worth in <b>10 years</b>?`,V*Math.pow(1.08,10),{u:"$",h:H$0,t:.005,abs:2,s:`${prM(V)} × 1.08¹⁰ = ${prM(V*Math.pow(1.08,10))}`}),
   P(`How much MORE would you have in 10 years at <b>10%</b> instead of 8%?`,V*(Math.pow(1.1,10)-Math.pow(1.08,10)),{u:"$",h:H$0,t:.01,abs:3,s:`${prM(V*Math.pow(1.1,10))} − ${prM(V*Math.pow(1.08,10))}`})],
  write:"The stock market has averaged roughly 10% a year over long periods, but some years it falls 20% or more. What yearly return do you think is realistic for YOUR portfolio, and why?"};}},
 L5:{title:"A real income statement",intro:"Live numbers for a real company (last 12 months).",async build(){const c=await liveCo(["rps","sh","npm"]);if(!c)return null;const rev=c.rps*c.sh/1000,ni=rev*c.npm/100,revR=+rev.toFixed(1),npmR=+c.npm.toFixed(1);
  return{co:c,facts:[["Company",`${c.n} (${c.t})`],["Revenue, last 12 months",`$${pr$(revR,1)} billion`],["Net profit margin",`${pr$(npmR,1)}%`]],qs:[P(`What was ${esc(c.n)}'s <b>net income</b> over the last 12 months?`,revR*npmR/100,{u:"$",h:"Answer in billions, two decimals.",t:.02,abs:.02,s:`${pr$(revR,1)} × ${pr$(npmR,1)}% = $${pr$(revR*npmR/100)}B`}),
   P(`If revenue grows <b>10%</b> next year and the margin stays the same, what will net income be?`,revR*1.1*npmR/100,{u:"$",h:"Answer in billions, two decimals.",t:.02,abs:.02,s:`${pr$(revR*1.1,2)} × ${pr$(npmR,1)}% = $${pr$(revR*1.1*npmR/100)}B`})],
  write:`${c.n} keeps ${pr$(npmR,1)} cents of profit from every dollar of sales. Is that high or low? What about this kind of business explains it?`};}},
 L6:{title:"Price vs. book value",intro:"Live price and balance-sheet numbers.",async build(){const c=await liveCo(["price","bv"]);if(!c)return null;const p=+c.price.toFixed(2),bv=+c.bv.toFixed(2);
  return{co:c,facts:[["Company",`${c.n} (${c.t})`],["Share price now",prM(p)],["Book value per share",prM(bv)],...(c.roe!=null?[["Return on equity",pr$(c.roe,1)+"%"]]:[])],qs:[P(`What is ${esc(c.n)}'s <b>price-to-book ratio</b>?`,p/bv,{u:"x",h:HX,t:.015,abs:.02,s:`${pr$(p)} ÷ ${pr$(bv)} = ${pr$(p/bv)}`}),
   MCQ(`What does a price-to-book ratio of ${pr$(p/bv,1)} mean?`,["Investors pay MORE than the accounting value of the company's net assets","Investors pay LESS than the accounting value","The company has no debt","The stock is guaranteed to fall"],p/bv>1?0:1,p/bv>1?"Above 1: the market values brands, technology, people and future profits that aren't on the balance sheet.":"Below 1: the market values it at less than its net assets. Sometimes a bargain, sometimes a warning.")],
  write:`Why might investors pay ${pr$(p/bv,1)} times book value for ${c.n}? What does the company have that is NOT counted on its balance sheet?`};}},
 L8:{title:"Market cap, live",intro:"Live price and share count.",async build(){const c=await liveCo(["price","sh"]);if(!c)return null;const p=+c.price.toFixed(2),sh=+c.sh.toFixed(1),cap=p*sh/1000,tgt=Math.ceil(cap*1.5/50)*50;
  return{co:c,facts:[["Company",`${c.n} (${c.t})`],["Share price now",prM(p)],["Shares outstanding",`${pr$(sh,1)} million`]],qs:[P(`What is ${esc(c.n)}'s <b>market cap</b>?`,cap,{u:"$",h:HB,t:.01,abs:.1,s:`${pr$(p)} × ${pr$(sh,1)}M = $${pr$(cap,1)}B`}),
   P(`What share price would make ${esc(c.n)} worth <b>$${tgt.toLocaleString()} billion</b>?`,tgt*1000/sh,{u:"$",h:H$,t:.01,abs:.05,s:`$${tgt.toLocaleString()},000M ÷ ${pr$(sh,1)}M = ${prM(tgt*1000/sh)}`})],
  write:`Would ${c.n} reaching a $${tgt.toLocaleString()} billion value be realistic in the next 5 years? What would have to go right?`};}},
 L9:{title:"P/E, live",intro:"Live price and P/E ratio.",async build(){const c=await liveCo(["price","pe"]);if(!c)return null;const p=+c.price.toFixed(2),pe=+c.pe.toFixed(1);
  return{co:c,facts:[["Company",`${c.n} (${c.t})`],["Share price now",prM(p)],["P/E ratio (last 12 months)",pr$(pe,1)]],qs:[P(`What are ${esc(c.n)}'s <b>earnings per share</b>?`,p/pe,{u:"$",h:H$,t:.01,abs:.03,s:`${pr$(p)} ÷ ${pr$(pe,1)} = ${prM(p/pe)}`}),
   P(`What is its <b>earnings yield</b>?`,100/pe,{u:"%",h:"Answer as a percent, two decimals.",t:.01,abs:.02,s:`1 ÷ ${pr$(pe,1)} = ${pr$(100/pe)}%`})],
  write:`A 10-year US government bond pays roughly 4%. ${c.n}'s earnings yield is ${pr$(100/pe,1)}%. Would you rather own the stock or the bond? Explain using growth and risk.`};}},
 L10:{title:"PEG, live",intro:"Live P/E and 5-year earnings growth.",async build(){const c=await liveCo(["pe","g5"]);if(!c)return null;const pe=+c.pe.toFixed(1),g=+c.g5.toFixed(1);
  return{co:c,facts:[["Company",`${c.n} (${c.t})`],["P/E ratio",pr$(pe,1)],["Earnings growth (yearly, past 5 years)",pr$(g,1)+"%"]],qs:[P(`What is ${esc(c.n)}'s <b>PEG ratio</b>, using past growth?`,pe/g,{u:"x",h:HX,t:.015,abs:.02,s:`${pr$(pe,1)} ÷ ${pr$(g,1)} = ${pr$(pe/g)}`}),
   P(`If its earnings keep growing ${pr$(g,1)}% a year and the P/E stays at ${pr$(pe,1)}, what yearly return would the stock give (ignoring dividends)?`,g,{u:"%",h:HP,abs:.1,s:`If P/E stays the same, price grows exactly as fast as EPS: ${pr$(g,1)}% a year.`})],
  write:`Past growth doesn't promise future growth. Do you think ${c.n} can keep growing earnings around ${pr$(g,0)}% a year? What could speed it up or slow it down?`};}}
};

/* ================= the missions ================= */
window.PRO = [
 {id:"L1",tier:1,ic:"💵",title:"Interest & Compounding",vids:["interest","compound"],
  notes:["<b>Simple interest</b>: interest = principal × rate × years. You earn interest only on the original money.","<b>Compound interest</b>: A = P × (1 + r)<sup>t</sup>. Every year you earn interest on your interest too.","Over long periods compounding wins by a lot. Time is the secret ingredient.","Monthly compounding: use r ÷ 12 as the rate and 12 × years as the number of periods."],
  listen:[["With compound interest, you earn interest on…",["Only the money you started with","The money you started with AND the interest already earned","Only the interest","Nothing until the end"],1],["You borrow $100 at 10% SIMPLE interest for 2 years. How much interest in total?",["$10","$20","$21","$200"],1],["Which grows faster over 30 years?",["Simple interest","Compound interest","They are the same"],1]]},
 {id:"L2",tier:1,ic:"⏩",title:"The Rule of 72",vids:["r72"],
  notes:["Years to double ≈ <b>72 ÷ interest rate</b>.","Rate needed to double in N years ≈ <b>72 ÷ N</b>.","It also works backwards for debt and for inflation (how fast prices double).","Exact doubling time: log 2 ÷ log(1 + r). The Rule of 72 is a fast estimate."],
  listen:[["At 6% a year, money doubles in about…",["6 years","12 years","18 years","72 years"],1],["The Rule of 72 gives…",["An exact answer","A quick, close estimate","The interest rate of a bank","A stock's price"],1],["Why does the Rule of 72 matter for debt?",["It doesn't","It shows how fast an unpaid debt doubles","It lowers interest","It cancels debt"],1]]},
 {id:"L3",tier:1,ic:"⌛",title:"Present Value",vids:["pv"],
  notes:["A dollar today is worth more than a dollar in the future, because today's dollar can be invested.","<b>Present value</b> = future amount ÷ (1 + r)<sup>n</sup>.","The higher the interest (discount) rate, the less future money is worth today.","To compare offers paid at different times, bring them all back to TODAY's dollars."],
  listen:[["Why is $100 today worth more than $100 in one year?",["Because of taxes","Because today's $100 can be invested to earn interest","It isn't","Because banks say so"],1],["To find present value, you ___ the future amount by (1 + rate).",["multiply","divide","add","subtract"],1],["If the discount rate goes up, present value…",["goes up","goes down","stays the same"],1]]},
 {id:"L4",tier:1,ic:"🧮",title:"Discounted Cash Flow (DCF)",vids:["dcf"],
  notes:["A business is worth the <b>present value of all the cash it will produce</b>.","Discount each year's cash flow by (1 + r)<sup>year</sup> and add them up.","<b>Perpetuity</b> (forever, no growth): value = cash ÷ r. With growth g: value = next year's cash ÷ (r − g).","This is exactly how Wall Street analysts value companies."],
  listen:[["In a DCF, each future payment is…",["added at full value","discounted back to today","multiplied by the stock price","ignored after year 1"],1],["Money received further in the future is worth ___ today.",["more","less","the same"],1],["What is the value of a company in a DCF?",["Its revenue this year","The present value of its future cash flows","Its stock price yesterday","Its number of employees"],1]]},
 {id:"B1",tier:1,boss:true,ic:"🏆",title:"Case: The Prize Decision"},
 {id:"L5",tier:2,ic:"📄",title:"The Income Statement",vids:["income"],
  notes:["Revenue (top line) − cost of goods sold = <b>gross profit</b>.","Gross profit − operating expenses = <b>operating income</b>.","Operating income − interest − taxes = <b>net income</b> (bottom line).","Margins = each profit ÷ revenue. EPS = net income ÷ shares."],
  listen:[["What is the \"top line\"?",["Net income","Revenue","Taxes","Expenses"],1],["Net income is what is left after…",["only cost of goods sold","all expenses, interest and taxes","paying dividends","buying new factories"],1],["The income statement shows…",["what a company owns on one day","how much it earned over a period of time","its stock price","its number of shareholders"],1]]},
 {id:"L6",tier:2,ic:"⚖️",title:"The Balance Sheet",vids:["balance"],
  notes:["<b>Assets = Liabilities + Equity</b>. Always.","Equity is what belongs to the owners (shareholders) after all debts.","Debt-to-equity = liabilities ÷ equity. Current ratio = current assets ÷ current liabilities.","ROE = net income ÷ equity. Price-to-book = price ÷ book value per share."],
  listen:[["Assets equal…",["Revenue minus expenses","Liabilities plus equity","Cash plus profit","Debt minus cash"],1],["The balance sheet is a snapshot of…",["one moment in time","a whole year","only cash","only debt"],0],["When a company earns a profit and keeps it, its equity…",["goes up","goes down","doesn't change"],0]]},
 {id:"L7",tier:2,ic:"💧",title:"The Cash Flow Statement",vids:["cashflow"],
  notes:["Profit is an accounting number. <b>Cash</b> is real.","Cash from operations = net income + depreciation − increases in inventory and receivables + increases in payables.","<b>Free cash flow</b> = cash from operations − capital expenditures.","A company can show a profit and still run out of cash."],
  listen:[["Why can profit and cash be different?",["They are always the same","Sales may be recorded before customers actually pay, and some expenses are non-cash","Because of the stock price","Because of taxes only"],1],["Depreciation is…",["a cash payment","a non-cash expense","a type of revenue","a loan"],1],["Free cash flow is cash from operations minus…",["dividends","capital expenditures","revenue","taxes"],1]]},
 {id:"B2",tier:2,boss:true,ic:"🏆",title:"Case: Two Companies, One Choice"},
 {id:"L8",tier:3,ic:"🏢",title:"Market Cap & Share Price",vids:["mcap","pricecap"],
  notes:["<b>Market cap</b> = share price × shares outstanding. That's what the market says the whole company is worth.","A share price alone tells you nothing about size.","Splits change the price per share but not the company's value.","Issuing new shares dilutes owners; buybacks concentrate ownership."],
  listen:[["Market cap equals…",["Revenue × profit","Share price × number of shares","Assets − liabilities","Price ÷ earnings"],1],["A $1,000 stock is always a bigger company than a $10 stock.",["True","False"],1],["After a 2-for-1 split, the company's total value…",["doubles","halves","stays the same"],2]]},
 {id:"L9",tier:3,ic:"🔍",title:"The P/E Ratio",vids:["pe","pedisc"],
  notes:["<b>P/E</b> = price ÷ earnings per share (or market cap ÷ net income).","Earnings yield = 1 ÷ P/E. Compare it with bond yields.","A high P/E usually means the market expects fast growth.","Price = EPS × P/E, so a stock moves when EITHER earnings OR the P/E changes."],
  listen:[["P/E stands for…",["Profit/Expense","Price/Earnings","Percent/Equity","Payment/Exchange"],1],["A P/E of 20 means investors pay…",["$20 for each $1 of yearly earnings","$1 for each $20 of earnings","20% interest","20 shares per dollar"],0],["A very high P/E usually signals that investors expect…",["the company to shrink","fast future growth","bankruptcy","no change"],1]]},
 {id:"L10",tier:3,ic:"🚀",title:"Growth & the P/E Puzzle",vids:["pecon"],
  notes:["P/E alone can mislead. Two companies with the same P/E can grow at very different speeds.","<b>PEG</b> = P/E ÷ growth rate. Around 1 is often seen as fair.","Forward P/E uses NEXT year's expected earnings.","Paying a huge P/E only works if the growth really happens."],
  listen:[["Why can't you judge a stock by P/E alone?",["Because P/E is always wrong","Because it ignores how fast earnings are growing (and other factors like debt)","Because P/E only works for banks","Because it ignores the CEO's name"],1],["A company with fast-growing profits may deserve…",["a lower P/E","a higher P/E","no P/E"],1],["Comparing P/E ratios only makes sense when…",["companies are in different industries","you understand each company's growth and risk","the prices are the same"],1]]},
 {id:"L11",tier:3,ic:"🏗️",title:"Enterprise Value",vids:["ev"],
  notes:["<b>EV</b> = market cap + debt − cash. It's the true price to buy the whole business.","EV/EBITDA compares companies regardless of how much they borrowed.","Two companies with the same market cap can have very different EVs.","Equity value = EV − debt + cash. Divide by shares to get a price."],
  listen:[["Enterprise value adds ___ and subtracts ___ to market cap.",["cash, debt","debt, cash","revenue, expenses","profit, taxes"],1],["Why is EV useful?",["It shows the real cost of buying the whole company","It replaces revenue","It shows the CEO's pay","It is always smaller than market cap"],0],["If a company holds lots of cash, its EV is ___ its market cap.",["higher than","lower than","equal to"],1]]},
 {id:"B3",tier:3,boss:true,ic:"🏆",title:"Case: Valuation Showdown (live)"},
 {id:"L12",tier:4,ic:"🌱",title:"Raising Money: Equity vs. Debt",vids:["startup","eqdebt"],
  notes:["Pre-money + new investment = <b>post-money</b> valuation.","New investor ownership = investment ÷ post-money.","Founders get <b>diluted</b> each round: smaller slice, hopefully of a bigger pie.","Equity: share ownership. Debt: keep ownership, but you must pay interest no matter what."],
  listen:[["Post-money valuation equals…",["pre-money minus investment","pre-money plus investment","investment only","revenue × 10"],1],["When a startup sells new shares, the founder's percentage…",["goes up","goes down","stays the same"],1],["Which must be paid back even if the business struggles?",["Equity","Debt"],1]]},
 {id:"L13",tier:4,ic:"📜",title:"Bonds & Interest Rates",vids:["bonds","bondrate"],
  notes:["A bond is a loan: you get coupons each year and the face value at the end.","Coupon = face value × coupon rate. Current yield = coupon ÷ price.","<b>Rates up → bond prices down</b>, and long bonds move the most.","Bond price = present value of all its payments."],
  listen:[["When you buy a bond, you are…",["buying part of a company","lending money","buying a stock option","paying a fee"],1],["If market interest rates rise, existing bond prices…",["rise","fall","don't change"],1],["A bond's coupon is…",["its yearly interest payment","its price","its owner","its maturity date"],0]]},
 {id:"L14",tier:4,ic:"🎈",title:"Inflation & the Yield Curve",vids:["yieldc","inflation","modinf"],
  notes:["Inflation = prices rising over time. Your money buys less.","<b>Real return</b> ≈ nominal return − inflation.","The yield curve plots bond yields from short to long. Normally it slopes up.","An inverted curve (short rates above long) often comes before a slowdown."],
  listen:[["Inflation means…",["prices are falling","prices are rising over time","interest rates are zero","stocks always go up"],1],["A normal yield curve slopes…",["upward (longer bonds pay more)","downward","flat forever"],0],["Moderate inflation in a growing economy is generally…",["a disaster","normal and manageable","illegal"],1]]},
 {id:"B4",tier:4,boss:true,ic:"🏆",title:"Case: The Rate Shock"},
 {id:"L15",tier:5,ic:"🧺",title:"Funds, ETFs & Fees",vids:["etf","mutual"],
  notes:["Funds pool money to own many stocks at once (diversification).","NAV per share = (assets − liabilities) ÷ shares.","Portfolio return = weighted average of each holding's return.","Fees compound against you. 1% a year can eat a big share of your wealth over decades."],
  listen:[["An ETF trades…",["once a year","on a stock exchange throughout the day","only through the government"],1],["Mutual fund shares are created or redeemed at…",["any price the buyer wants","the end-of-day net asset value","the CEO's decision"],1],["Why do low fees matter so much?",["They don't","Fees are taken every year and compound against your returns","Fees go to charity"],1]]},
 {id:"B5",tier:5,boss:true,ic:"🎓",title:"Final: Pitch Your Fund"}
];
const PRO_TIERS=["","Analyst Trainee","Junior Analyst","Equity Analyst","Senior Analyst","Portfolio Manager"];
const PRO_XP={listen:20,1:30,2:40,3:60,live:50,boss:150};

/* ================= bosses ================= */
const BOSS={
 B1:{intro:`You work at a fund. A client won a prize and must choose: <b>$400,000 today</b>, or <b>$100,000 a year for 5 years</b> (first payment one year from now). He asks you which is worth more.`,
  facts:[["Option A","$400,000 today"],["Option B","$100,000 at the end of each year, 5 years"],["Discount rate (what he could earn)","7%"]],
  qs:()=>[P(`What is Option B worth today at <b>7%</b>?`,100000*(1-Math.pow(1.07,-5))/.07,{u:"$",h:H$0,t:.002,abs:2,s:`Sum of $100,000 ÷ 1.07ⁿ for n = 1 to 5 = ${prM(100000*(1-Math.pow(1.07,-5))/.07)}`}),
   P(`What is Option B worth today if he could earn <b>10%</b> instead?`,100000*(1-Math.pow(1.1,-5))/.1,{u:"$",h:H$0,t:.002,abs:2,s:`Sum of $100,000 ÷ 1.10ⁿ for n = 1 to 5 = ${prM(100000*(1-Math.pow(1.1,-5))/.1)}`})],
  memo:"Write your recommendation to the client (at least 60 words). Which option should he take? Use both of your numbers, and explain how the answer depends on the rate he can earn."},
 B2:{intro:`Your boss wants to invest in ONE of two manufacturers. Here are last year's numbers (millions of dollars). Tax rate 21%.`,
  table:`<table><tr><th></th><th>Northfield Tools</th><th>Brightline Gadgets</th></tr><tr><td>Revenue</td><td>800</td><td>1,200</td></tr><tr><td>Cost of goods sold</td><td>480</td><td>840</td></tr><tr><td>Operating expenses</td><td>160</td><td>270</td></tr><tr><td>Interest expense</td><td>20</td><td>50</td></tr><tr><td>Total liabilities</td><td>300</td><td>1,100</td></tr><tr><td>Shareholders' equity</td><td>600</td><td>400</td></tr><tr><td>Cash from operations</td><td>150</td><td>70</td></tr><tr><td>Capital expenditures</td><td>60</td><td>110</td></tr></table>`,
  qs:()=>[P(`Northfield's <b>net profit margin</b>?`,13.825,{u:"%",h:HP,abs:.1,s:`(800 − 480 − 160 − 20) × 0.79 = 110.6. ÷ 800 = 13.8%`}),P(`Brightline's <b>net profit margin</b>?`,2.6333,{u:"%",h:HP,abs:.1,s:`(1,200 − 840 − 270 − 50) × 0.79 = 31.6. ÷ 1,200 = 2.6%`}),
   P(`Brightline's <b>debt-to-equity</b> ratio?`,2.75,{u:"x",h:HX,abs:.01,s:`1,100 ÷ 400 = 2.75 (Northfield: 300 ÷ 600 = 0.50)`}),P(`Brightline's <b>free cash flow</b>?`,-40,{u:"$",h:HM+" Use a minus sign if negative.",abs:.1,s:`70 − 110 = −40 (Northfield: 150 − 60 = +90)`})],
  memo:"Write a memo to your boss (at least 60 words). Which company is healthier and why? Use at least two numbers you calculated. Is there anything that might make the bigger company (Brightline) attractive anyway?"},
 B3:{live:true,intro:`Two real competitors. Live data. You decide which stock is the better value right now.`,
  memo:"Write your investment memo (at least 60 words): which of the two is the better value today, and why? Use the earnings yields you calculated, and mention at least one thing besides P/E that matters (growth, debt, brand, risk)."},
 B4:{intro:`You manage a bond portfolio. You own a <b>$1,000 bond</b> paying a <b>5% coupon</b> with <b>2 years</b> left. Overnight, market rates jump to <b>7%</b>. Inflation is running at <b>4%</b>.`,
  facts:[["Face value","$1,000"],["Coupon","5% ($50 a year)"],["Years left","2"],["New market rate","7%"],["Inflation","4%"]],
  qs:()=>[P(`What is your bond worth now at <b>7%</b>?`,50/1.07+1050/1.07/1.07,{u:"$",h:H$,abs:.03,s:`$50 ÷ 1.07 + $1,050 ÷ 1.07² = $46.73 + $917.11 = $963.84`}),
   P(`If you hold to maturity, you earn 5% a year. With 4% inflation, what is your approximate <b>real return</b>?`,1,{u:"%",h:HP,abs:.1,s:`5% − 4% = about 1% (exact: 1.05 ÷ 1.04 − 1 = 0.96%)`})],
  memo:"Write a note to your clients (at least 60 words): explain why the bond's price fell, whether they actually lose money if they hold it to the end, and what rising rates and inflation usually do to STOCK prices too."},
 B5:{port:true,intro:`Final exam. You are pitching your own fund to investors, using your REAL Main Portfolio.`,
  memo:"Write your fund pitch (at least 120 words). Give your fund a strategy: what you buy and why, how you control risk (diversification, position sizes), what fees and inflation mean for your investors, and one mistake you learned from this year. Use at least three numbers."}
};
async function bossBuild(id){const B=BOSS[id];
 if(B.live){const pairs=shuf([["KO","PEP"],["HD","LOW"],["V","MA"],["MSFT","GOOGL"],["WMT","COST"],["XOM","CVX"],["MCD","SBUX"],["JPM","BAC"],["NKE","LULU"],["ORCL","CRM"]]);
  for(const [a,b] of pairs.slice(0,5)){const [da,db]=await Promise.all([tData(a),tData(b)]);const pa=pick(da.m,"peTTM","peBasicExclExtraTTM"),pb=pick(db.m,"peTTM","peBasicExclExtraTTM");
   if(pa>0&&pb>0&&pa<200&&pb<200){const A=+pa.toFixed(1),Bp=+pb.toFixed(1),na=(da.p&&da.p.name)||a,nb=(db.p&&db.p.name)||b;const ga=pick(da.m,"revenueGrowthTTMYoy"),gb=pick(db.m,"revenueGrowthTTMYoy"),ma=pick(da.m,"netProfitMarginTTM"),mb=pick(db.m,"netProfitMarginTTM");
    return{tickers:[a,b],table:`<table><tr><th></th><th>${esc(na)} (${a})</th><th>${esc(nb)} (${b})</th></tr><tr><td>P/E</td><td>${pr$(A,1)}</td><td>${pr$(Bp,1)}</td></tr><tr><td>Revenue growth (1 yr)</td><td>${ga==null?"—":pr$(ga,1)+"%"}</td><td>${gb==null?"—":pr$(gb,1)+"%"}</td></tr><tr><td>Net profit margin</td><td>${ma==null?"—":pr$(ma,1)+"%"}</td><td>${mb==null?"—":pr$(mb,1)+"%"}</td></tr></table>`,
     qs:[P(`${esc(na)}'s <b>earnings yield</b>?`,100/A,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,t:.01,s:`1 ÷ ${pr$(A,1)} = ${pr$(100/A)}%`}),P(`${esc(nb)}'s <b>earnings yield</b>?`,100/Bp,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,t:.01,s:`1 ÷ ${pr$(Bp,1)} = ${pr$(100/Bp)}%`}),
      MCQ(`Based ONLY on P/E, which is cheaper?`,[`${esc(na)}`,`${esc(nb)}`],A<Bp?0:1,`Lower P/E = less paid per $1 of profit: ${A<Bp?na:nb}.`)]};}}
  return null;}
 if(B.port){const tk=Object.keys(S.holdings);await loadPrices(tk);const pf=portfolio("main"),tot=pf.total;const rows=pf.rows.slice().sort((x,y)=>y.v-x.v);const ret=(tot/S.deposits-1)*100;
  const qs=[P(`What is your portfolio's <b>total return</b> since you started (total value ÷ money put in − 1)?`,ret,{u:"%",h:"Answer as a percent, one decimal (minus sign if negative).",abs:.15,s:`${prM(tot)} ÷ ${prM(S.deposits)} − 1 = ${pr$(ret,1)}%`})];
  if(rows.length)qs.push(P(`What percent of your portfolio is your largest holding (<b>${rows[0].t}</b>)?`,rows[0].v/tot*100,{u:"%",h:HP,abs:.15,s:`${prM(rows[0].v)} ÷ ${prM(tot)} = ${pr$(rows[0].v/tot*100,1)}%`}));
  qs.push(P(`If your fund charged investors a <b>1%</b> yearly fee, how much would that be on today's value?`,tot*.01,{u:"$",h:H$,abs:.02,t:.002,s:`${prM(tot)} × 1% = ${prM(tot*.01)}`}));
  return{table:`<table><tr><th>Holding</th><th>Value</th></tr>${rows.map(r=>`<tr><td>${r.t}</td><td>${prM(r.v)}</td></tr>`).join("")}<tr><td>Cash</td><td>${prM(S.cash)}</td></tr><tr><th>Total</th><th>${prM(tot)}</th></tr><tr><td>Money put in</td><td>${prM(S.deposits)}</td></tr></table>`,qs};}
 return{qs:B.qs(),table:B.table||"",facts:B.facts};}

/* ================= state ================= */
function PS(){if(!S.pro)S.pro={on:today(),rating:1000,lv:{},v:{},memo:{},daily:{},sprint:{best:0,n:0,days:{}},fund:"",att:0,log:[]};return S.pro;}
function LV(id){const p=PS();if(!p.lv[id])p.lv[id]={};return p.lv[id];}
const proStages=M=>M.boss?["boss"]:["brief","d1","d2","d3"].concat(LIVE[M.id]?["live"]:[]);
const stageDone=(M,s)=>{const L=PS().lv[M.id]||{};return !!L[s];};
const missionDone=M=>proStages(M).every(s=>stageDone(M,s));
function curIdx(){const i=PRO.findIndex(M=>!missionDone(M));return i<0?PRO.length:i;}
const unlocked=i=>i<=curIdx();
function proTitle(){const b=PRO.filter(M=>M.boss&&missionDone(M)).length;return b>=5?"Chief Investment Officer":PRO_TIERS[Math.min(5,b+1)];}
function proLog(t){const p=PS();p.log.push({d:today(),t});if(p.log.length>200)p.log.shift();}
function availLevels(){const i=curIdx();return PRO.filter((M,k)=>!M.boss&&G[M.id]&&(k<i||(k===i&&stageDone(M,"brief"))));}

/* ================= styles ================= */
(function(){const st=document.createElement("style");st.textContent=`
body.pro #top{background:#0c1626;border-bottom:3px solid #c99a2e}
body.pro{--paper:#eef1f5}
.pro-hero{background:linear-gradient(120deg,#0c1626,#1b2c48);color:#f2efe6;border-radius:16px;padding:16px 20px;display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.pro-hero h1{margin:0;color:#fff}.pro-hero .muted{color:#b8c3d4}
.pro-kpi{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 14px;min-width:120px}.pro-kpi b{display:block;font-family:var(--fd);font-size:1.4rem;color:#f5d27a}.pro-kpi span{font-size:.8rem;color:#b8c3d4}
.ladder{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
.mis{border:1.5px solid var(--line);border-radius:12px;padding:9px 11px;background:#fff;cursor:pointer;text-align:left;color:var(--ink);font-weight:400}
.mis.done{border-color:#1f7a4d;background:#eaf6ee}.mis.cur{border-color:#c99a2e;box-shadow:0 0 0 2px #f5d27a}.mis.lock{opacity:.45;cursor:not-allowed}
.mis.boss{background:#fbf5e6}.mis .t{font-weight:700;font-size:.92rem;display:block}.mis .s{font-size:.78rem;color:var(--muted)}
.stg{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 12px}.stg button{background:#fff;color:var(--ink);border:1.5px solid var(--line);font-weight:700;font-size:.85rem;padding:.35em .7em}
.stg button.on{background:#0c1626;color:#fff;border-color:#0c1626}.stg button.ok{border-color:#1f7a4d;color:#1f7a4d}.stg button:disabled{opacity:.4}
.vidbox{position:relative;width:100%;max-width:620px;aspect-ratio:16/9;background:#0c1626;border-radius:12px;overflow:hidden}
.vidbox>div,.vidbox iframe{position:absolute;inset:0;width:100%;height:100%}
.vidend{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;background:#0c1626;text-align:center;padding:14px}
.vbar{height:7px;border-radius:9px;background:var(--line);overflow:hidden;max-width:620px}.vbar i{display:block;height:100%;background:#c99a2e}
.prob{font-size:1.06rem}.prob table{margin:.5em 0;font-size:.95rem}.ansrow{display:flex;gap:8px;max-width:420px;margin-top:10px}.ansrow input{font-size:1.1rem}
.sol{background:#f3f6fa;border-left:4px solid #1d5fa8;padding:.6em .8em;border-radius:8px;margin-top:8px;font-size:.95rem}
.dots{display:flex;gap:5px}.dots i{width:13px;height:13px;border-radius:50%;background:var(--line)}.dots i.r{background:#1f7a4d}.dots i.w{background:#b4432f}.dots i.c{background:#c99a2e}
.tierh{font-family:var(--fd);font-weight:800;margin:14px 0 6px;font-size:1rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
.sprint-t{font-family:var(--fd);font-size:2.2rem;font-weight:800}
`;document.head.appendChild(st);})();

/* ================= YouTube player + watch tracking ================= */
let YTP=null,YTFAIL=false;const YTW={};
function ytApi(){if(window.YT&&YT.Player)return Promise.resolve(true);if(YTP)return YTP;
 YTP=new Promise(res=>{const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res(true);};const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{YTFAIL=true;res(false);};document.head.appendChild(s);setTimeout(()=>{if(!(window.YT&&YT.Player)){YTFAIL=true;res(false);}},12000);});return YTP;}
function vidRec(v){const p=PS();if(!p.v[v])p.v[v]={b:"",pct:0};return p.v[v];}
const vidOK=v=>{const r=PS().v[v];return !!r&&(r.pct>=0.7||r.err);};
async function mountVid(key){const [vid]=KV[key];const box=document.getElementById("yt-"+key);if(!box)return;
 const ok=await ytApi();if(!document.getElementById("yt-"+key))return;
 if(!ok){box.innerHTML=`<div class="vidend"><b>⚠️ Videos can't load on this computer right now.</b><span>Read the Desk Notes carefully instead, then continue.</span></div>`;vidRec(key).err=true;save();updLock();return;}
 const holder=document.createElement("div");box.innerHTML="";box.appendChild(holder);
 const w=YTW[key]={p:null,dur:0,last:-1};
 w.p=new YT.Player(holder,{host:"https://www.youtube-nocookie.com",videoId:vid,playerVars:{rel:0,modestbranding:1,iv_load_policy:3,playsinline:1,origin:location.origin},
  events:{onReady:()=>{w.dur=w.p.getDuration()||0;},
   onStateChange:e=>{if(e.data===0){const r=vidRec(key);const end=document.createElement("div");end.className="vidend";end.innerHTML=`<div style="font-size:2rem">✅</div><b>Video finished</b><span>${r.pct>=.7?"Briefing video complete.":"You skipped parts. Watch the rest to unlock the check."}</span><button class="small" id="rw-${key}">▶ Watch again</button>`;box.appendChild(end);
     end.querySelector("button").onclick=()=>{end.remove();w.p.seekTo(0);w.p.playVideo();};}},
   onError:()=>{vidRec(key).err=true;save();box.innerHTML=`<div class="vidend"><b>⚠️ This video can't play here.</b><span>Use the Desk Notes, then continue.</span></div>`;updLock();}}});}
setInterval(()=>{if(!S||!S.pro)return;let ch=false;for(const k in YTW){const w=YTW[k];if(!document.getElementById("yt-"+k)){delete YTW[k];continue;}
 try{if(w.p&&w.p.getPlayerState&&w.p.getPlayerState()===1){if(!w.dur)w.dur=w.p.getDuration()||0;if(!w.dur)continue;const nb=Math.ceil(w.dur/5),b=Math.floor(w.p.getCurrentTime()/5);const r=vidRec(k);
  let s=r.b.padEnd(nb,"0");if(s[b]!=="1"){s=s.slice(0,b)+"1"+s.slice(b+1);r.b=s;const pct=(s.match(/1/g)||[]).length/nb;if(pct>r.pct){const was=r.pct;r.pct=Math.min(1,pct);ch=true;if(was<.7&&r.pct>=.7){toast("🎬 Video complete!");}}}
  const bar=document.getElementById("vb-"+k);if(bar)bar.style.width=Math.round(r.pct*100)+"%";}}catch(e){}}
 if(ch){save();updLock();}},1000);
function updLock(){const el=document.getElementById("listenBox");if(el&&el.dataset.locked==="1"&&pageArg){const [id]=String(pageArg).split(":");const M=PRO.find(x=>x.id===id);if(M&&M.vids.every(vidOK)){el.dataset.locked="0";drawListen(M);}}}

/* ================= answer checking ================= */
function chk(p,raw){if(p.mc)return +raw===p.a;let s=String(raw||"").replace(/[$,%\s]/g,"").replace(/[−–]/g,"-").replace(/x$/i,"");if(!/^-?\d*\.?\d+$/.test(s))return null;let x=parseFloat(s);
 const ok=v=>Math.abs(v-p.a)<=Math.max(p.abs,Math.abs(p.a)*p.tol);if(ok(x))return true;if(p.u==="%"&&Math.abs(x)<1&&Math.abs(p.a)>=1&&ok(x*100))return true;return false;}
let LASTIN="";
function probHTML(p,id,disabled,picked){return`<div class="prob">${p.q}</div>${p.mc?p.mc.map((o,i)=>`<button class="choice ${picked===i?(i===p.a?"right":"wrong"):""} ${disabled&&i===p.a?"right":""}" ${disabled?"disabled":""} data-mc="${i}">${o}</button>`).join(""):
 `<div class="muted" style="font-size:.85rem;margin-top:6px">${p.h}</div><div class="ansrow"><input id="${id}" inputmode="decimal" autocomplete="off" ${disabled?`disabled value="${esc(LASTIN)}"`:""} placeholder="Your answer"><button id="${id}-go" ${disabled?"disabled":""}>Check</button></div>`}`;}
function wireProb(p,id,cb){document.querySelectorAll("[data-mc]").forEach(b=>b.onclick=()=>cb(+b.dataset.mc));const i=document.getElementById(id),g=document.getElementById(id+"-go");
 if(i){i.focus();const f=()=>{const r=chk(p,i.value);if(r===null)return toast("Type a number (you can use decimals and a minus sign).");LASTIN=i.value;cb(i.value);};g.onclick=f;i.onkeydown=e=>{if(e.key==="Enter")f();};}}

/* ================= pages ================= */
function proShell(inner){return`<div class="wrap">${inner}</div>`;}
function pPro(m){const p=PS(),i=curIdx(),M=PRO[i];const done=PRO.filter(missionDone).length;
 const nextStage=M?proStages(M).find(s=>!stageDone(M,s)):null;const SN={brief:"🎬 Briefing",d1:"🥉 Bronze drill",d2:"🥈 Silver drill",d3:"🥇 Gold drill",live:"📡 Live Desk",boss:"🏆 Case"};
 const dailyDone=!!p.daily[today()];
 m.innerHTML=proShell(`<div class="pro-hero"><div style="font-size:2.6rem">${S.profile.avatar}</div><div class="sp"><div class="muted" style="font-size:.85rem">INVESTOR PRO · ${esc(p.fund||"Name your fund →")}</div><h1>${esc(proTitle())}</h1><div class="muted">${esc(S.profile.name)} · Mission ${Math.min(i+1,PRO.length)} of ${PRO.length}</div></div>
  <div class="pro-kpi"><b>${p.rating}</b><span>Analyst Rating</span></div><div class="pro-kpi"><b>${done}/${PRO.length}</b><span>Missions done</span></div><div class="pro-kpi"><b>${p.sprint.best}</b><span>Sprint record</span></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="card">${M?`<div class="muted" style="font-size:.85rem">YOUR NEXT ASSIGNMENT</div><h2 style="margin:.2em 0">${M.ic} ${esc(M.title)}</h2><p style="margin:.2em 0 10px">Next step: <b>${SN[nextStage]}</b></p>
   <div class="stg">${proStages(M).map(s=>`<button class="${stageDone(M,s)?"ok":""}" disabled>${stageDone(M,s)?"✓ ":""}${SN[s]}</button>`).join("")}</div>
   <button onclick="go('pmis','${M.id}:${nextStage}')">Continue ▶</button>`:`<h2>🎓 You finished Investor Pro!</h2><p>You are a <b>Chief Investment Officer</b>. Keep your rating sharp in the Sprint and Daily Briefing, and keep managing your fund.</p>`}</div>
  <div class="card"><h3>☕ Daily Briefing</h3><p class="muted" style="margin:.2em 0 8px">5 mixed problems from what you've learned. ${dailyDone?"✅ Done today. Extra practice still counts toward your rating.":"+25 XP if you get 3 or more right."}</p><button class="${dailyDone?"ghost":""}" onclick="go('pdaily')">${dailyDone?"Practice more":"Start today's briefing"}</button>
   <h3 style="margin-top:14px">⏱️ 2-Minute Sprint</h3><p class="muted" style="margin:.2em 0 8px">As many correct answers as you can in 2 minutes. Beat your record: <b>${p.sprint.best}</b>.</p><button class="ghost" onclick="go('psprint')">Start sprint</button></div></div>
 <div class="card" style="margin-top:14px"><div class="row"><h3 class="sp" style="margin:0">🗺️ Career ladder</h3><button class="small ghost" onclick="proFundName()">✏️ Fund name</button></div>${ladderHTML()}</div>`);}
function ladderHTML(){const i=curIdx();let out="",t=0;PRO.forEach((M,k)=>{if(M.tier!==t){t=M.tier;out+=(t>1?"</div>":"")+`<div class="tierh">Tier ${t} · ${PRO_TIERS[t]}</div><div class="ladder">`;}
 const d=missionDone(M),lock=k>i;out+=`<button class="mis ${d?"done":""} ${k===i?"cur":""} ${lock?"lock":""} ${M.boss?"boss":""}" ${lock?"disabled":""} onclick="go('pmis','${M.id}')"><span class="t">${d?"✅":lock?"🔒":M.ic} ${esc(M.title)}</span><span class="s">${M.boss?"Promotion case":proStages(M).filter(s=>stageDone(M,s)).length+" / "+proStages(M).length+" steps"}</span></button>`;});return out+"</div>";}
function proFundName(){const v=prompt("Name your fund (example: Lion Capital, Summit Growth Fund):",PS().fund||"");if(v==null)return;PS().fund=v.trim().slice(0,40);save();render();}
function pPMap(m){m.innerHTML=proShell(`<div class="card"><h1>🗺️ Career ladder</h1><p class="muted">Finish each mission to unlock the next. Every tier ends with a promotion case.</p>${ladderHTML()}</div>`);}

function pPMis(m){let [id,stage]=String(pageArg||"").split(":");const k=PRO.findIndex(x=>x.id===id),M=PRO[k];if(!M)return go("pro");if(!unlocked(k))return go("pro");
 const st=proStages(M);if(!stage)stage=st.find(s=>!stageDone(M,s))||st[0];
 const SN={brief:"🎬 Briefing",d1:"🥉 Bronze",d2:"🥈 Silver",d3:"🥇 Gold",live:"📡 Live Desk",boss:"🏆 Case"};
 const canOpen=s=>{const j=st.indexOf(s);return j===0||stageDone(M,st[j-1])||stageDone(M,s);};
 if(!canOpen(stage))stage=st.find(s=>!stageDone(M,s));
 const head=`<div class="row"><button class="ghost small" onclick="go('pro')">◀ Desk</button><h2 class="sp" style="margin:0">${M.ic} ${esc(M.title)}</h2><span class="pill">Tier ${M.tier} · ${PRO_TIERS[M.tier]}</span></div>
  <div class="stg">${st.map(s=>`<button class="${s===stage?"on":""} ${stageDone(M,s)?"ok":""}" ${canOpen(s)?"":"disabled"} onclick="go('pmis','${M.id}:${s}')">${stageDone(M,s)?"✓ ":""}${SN[s]}</button>`).join("")}</div>`;
 m.innerHTML=proShell(head+`<div id="stageBody"></div>`);const B=$("#stageBody");
 if(stage==="brief")return stBrief(B,M);if(stage==="live")return stLive(B,M);if(stage==="boss")return stBoss(B,M);return stDrill(B,M,+stage[1]);}
function nextAfter(M,s){const st=proStages(M),j=st.indexOf(s);if(j<st.length-1)return`go('pmis','${M.id}:${st[j+1]}')`;const k=PRO.indexOf(M);return PRO[k+1]?`go('pmis','${PRO[k+1].id}')`:`go('pro')`;}
function finishStage(M,s,xp){const L=LV(M.id);if(!L[s]){L[s]=today();award(`pro-${M.id}-${s}`,xp);proLog(`${M.id} ${s}`);}if(missionDone(M)){const k=PRO.indexOf(M);if(M.boss)toast(`🎉 PROMOTED! You are now: ${proTitle()}`);else if(PRO[k+1])toast(`✅ Mission complete! ${PRO[k+1].boss?"Promotion case unlocked.":"Next mission unlocked."}`);}save();}

/* ---- briefing ---- */
function stBrief(B,M){const L=LV(M.id);const allV=M.vids.every(vidOK);
 B.innerHTML=`<div class="grid g2"><div>${M.vids.map((k,i)=>`<div class="card" style="margin-bottom:12px"><div class="row" style="margin-bottom:6px"><b class="sp">🎬 ${i+1}. ${esc(KV[k][1])}</b><span class="muted" style="font-size:.8rem">Khan Academy</span></div><div class="vidbox" id="yt-${k}"><div class="vidend">Loading video…</div></div><div class="vbar" style="margin-top:6px"><i id="vb-${k}" style="width:${Math.round((vidRec(k).pct||0)*100)}%"></i></div><div class="muted" style="font-size:.78rem">Watch at least 70% to unlock the check. ${vidOK(k)?"✅ Done":""}</div></div>`).join("")}</div>
 <div><div class="card"><h3>📝 Desk Notes</h3><ul style="margin:.2em 0;padding-left:1.2em">${M.notes.map(n=>`<li style="margin:.3em 0">${n}</li>`).join("")}</ul></div>
 <div class="card" style="margin-top:12px" id="listenBox" data-locked="${allV||L.brief?0:1}"></div></div></div>`;
 M.vids.forEach(mountVid);drawListen(M);}
let LQ=null;
function drawListen(M){const box=$("#listenBox");if(!box)return;const L=LV(M.id);
 if(L.brief){box.innerHTML=`<h3>✅ Briefing complete</h3><p>Your next step is the Bronze drill: 5 problems with fresh numbers. Get 4 right to pass.</p><button onclick="go('pmis','${M.id}:d1')">Start Bronze drill ▶</button>`;return;}
 if(box.dataset.locked==="1"){box.innerHTML=`<h3>🔒 Briefing check</h3><p class="muted">Watch the video${M.vids.length>1?"s":""} first (at least 70%${M.vids.length>1?" of each":""}). Then answer 3 quick questions to unlock the drills.</p>`;return;}
 if(!LQ||LQ.id!==M.id)LQ={id:M.id,ord:M.listen.map(q=>shuf(q[1].map((_,i)=>i))),pick:{},checked:false};
 box.innerHTML=`<h3>🎯 Briefing check</h3>${M.listen.map((q,qi)=>`<p style="margin:.6em 0 .2em"><b>${qi+1}. ${esc(q[0])}</b></p>${LQ.ord[qi].map(oi=>{const sel=LQ.pick[qi]===oi;const cl=LQ.checked&&sel?(oi===q[2]?"right":"wrong"):sel?"sel":"";return`<button class="choice ${cl}" data-lq="${qi}:${oi}">${esc(q[1][oi])}</button>`}).join("")}`).join("")}<button id="lqgo" style="margin-top:8px">Check answers</button><p id="lqm"></p>`;
 box.querySelectorAll("[data-lq]").forEach(b=>b.onclick=()=>{const [qi,oi]=b.dataset.lq.split(":").map(Number);LQ.pick[qi]=oi;LQ.checked=false;drawListen(M);});
 $("#lqgo").onclick=()=>{if(Object.keys(LQ.pick).length<M.listen.length)return toast("Answer all 3 questions.");LQ.checked=true;const ok=M.listen.every((q,qi)=>LQ.pick[qi]===q[2]);
  if(ok){LQ=null;finishStage(M,"brief",PRO_XP.listen);drawListen(M);}else{drawListen(M);$("#lqm").innerHTML=`<span class="fb no" style="display:block">Some answers are wrong (in red). Rewatch that part of the video, change your answer, and check again.</span>`;}};}

/* ---- drills ---- */
let DR=null;
function newDrill(M,d){const gens=G[M.id][d];const order=shuf(gens);const probs=[];for(let i=0;i<5;i++)probs.push(order[i%order.length]());return{id:M.id,d,probs,i:0,res:[],picked:null,show:false};}
function stDrill(B,M,d){const L=LV(M.id),key="d"+d,name=["","🥉 Bronze","🥈 Silver","🥇 Gold"][d];
 if(!DR||DR.id!==M.id||DR.d!==d){if(L[key]&&!(DR&&DR.id===M.id&&DR.d===d)){B.innerHTML=`<div class="card lcard"><h2>${name} drill ✅ passed</h2><p>Passed on ${L[key]}. Best score: ${(L[key+"b"]||5)}/5. Practicing again still moves your Analyst Rating.</p><div class="row"><button onclick="DR=null;DRF('${M.id}',${d})">Practice again</button><button class="ghost" onclick="${nextAfter(M,key)}">Next step ▶</button></div></div>`;return;}DR=newDrill(M,d);}
 const R=DR,p=R.probs[R.i];
 if(R.i>=5){const sc=R.res.filter(Boolean).length,pass=sc>=4;
  if(!R.counted){R.counted=1;L[key+"n"]=(L[key+"n"]||0)+1;if(pass){const first=!L[key];L[key+"b"]=Math.max(L[key+"b"]||0,sc);if(first)finishStage(M,key,PRO_XP[d]);}save();}
  B.innerHTML=`<div class="card lcard"><h2>${pass?"✅ Passed!":"❌ Not yet"} ${sc} / 5</h2><div class="dots" style="margin:8px 0">${R.res.map(x=>`<i class="${x?"r":"w"}"></i>`).join("")}</div>
   ${pass?`<p>${d===3?"Gold. That's professional-level work.":"Nice work. The next level is harder."}</p><div class="row"><button onclick="DR=null;${nextAfter(M,key)}">Next step ▶</button><button class="ghost" onclick="DR=null;DRF('${M.id}',${d})">Practice again</button></div>`
   :`<p>You need 4 out of 5. Study the worked solutions below, then try a NEW set (new numbers every time).</p>${R.probs.map((q,i)=>R.res[i]?"":`<div class="card" style="margin:8px 0"><div class="prob">${q.q}</div>${q.mc?`<p><b>Answer:</b> ${q.mc[q.a]}</p>`:""}<div class="sol">${q.s}</div></div>`).join("")}<div class="row"><button onclick="DR=null;DRF('${M.id}',${d})">Try a new set</button><button class="ghost" onclick="DR=null;go('pmis','${M.id}:brief')">Rewatch the briefing</button></div>`}</div>`;
  return;}
 B.innerHTML=`<div class="card lcard"><div class="row"><h3 class="sp" style="margin:0">${name} drill · Problem ${R.i+1} of 5</h3><div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<R.i?(R.res[i]?"r":"w"):i===R.i?"c":""}"></i>`).join("")}</div></div><hr style="border:0;border-top:1px solid var(--line)">
  ${probHTML(p,"pa",R.show,R.picked)}<div id="fbx">${R.show?fbHTML(p,R.res[R.i]):""}</div>
  ${R.show?`<button style="margin-top:10px" id="nxt">${R.i<4?"Next problem ▶":"See results"}</button>`:""}<p class="muted" style="font-size:.8rem;margin-top:10px">🧮 You may use a calculator. Analyst Rating: <b>${PS().rating}</b></p></div>`;
 if(R.show){$("#nxt").onclick=()=>{R.i++;R.show=false;R.picked=null;render();};$("#nxt").focus();return;}
 wireProb(p,"pa",v=>{const ok=chk(p,v);R.res[R.i]=!!ok;R.picked=p.mc?+v:null;R.show=true;rate(!!ok,d);render();});}
function DRF(id,d){DR=newDrill(PRO.find(x=>x.id===id),d);render();}
function fbHTML(p,ok){return`<div class="fb ${ok?"ok":"no"}">${ok?"✅ Correct!":"❌ Not quite."}${p.mc?"":` Answer: <b>${p.u==="$"?prM(p.a):pr$(p.a,2)+(p.u==="%"?"%":"")}</b>`}</div><div class="sol">${p.s}</div>`;}
function rate(ok,d){const p=PS();p.rating=Math.max(100,p.rating+(ok?6+3*d:-5));}

/* ---- live desk ---- */
let LVT=null;
async function stLive(B,M){const L=LV(M.id),T=LIVE[M.id];
 if(L.live&&!LVT&&LVFORCE!==M.id){B.innerHTML=`<div class="card lcard"><h2>📡 ${esc(T.title)} ✅</h2>${L.liveCo?`<p>Company: <b>${esc(L.liveCo)}</b></p>`:""}<p><i>Your analysis:</i> ${esc(L.liveW||"")}</p><div class="row"><button onclick="LVT=null;LIVE_NEW('${M.id}')">Try another company</button><button class="ghost" onclick="${nextAfter(M,"live")}">Next ▶</button></div></div>`;return;}
 if(!LVT||LVT.id!==M.id){B.innerHTML=`<div class="card lcard"><p class="muted">📡 Loading live market data…</p></div>`;const x=await T.build();if(!$("#stageBody"))return;
  if(!x){B.innerHTML=`<div class="card lcard"><p class="fb no">The market data service is busy. Wait a minute and try again.</p><button onclick="render()">Try again</button></div>`;return;}LVT={id:M.id,x,i:0,tries:0,res:[],picked:null,show:false,w:""};}
 const R=LVT,X=R.x;const facts=`<table style="max-width:520px;margin-bottom:8px">${X.facts.map(f=>`<tr><td class="muted">${f[0]}</td><td><b>${f[1]}</b></td></tr>`).join("")}</table>`;
 if(R.i>=X.qs.length){B.innerHTML=`<div class="card lcard"><h2>📡 ${esc(T.title)}</h2>${facts}<div class="fb ok">✅ Numbers checked. Now think like an analyst.</div><p style="margin-top:10px"><b>${esc(X.write)}</b></p><textarea id="lw" placeholder="At least 30 words">${esc(R.w)}</textarea><button id="lws" style="margin-top:8px">Submit analysis</button></div>`;
  $("#lw").oninput=e=>R.w=e.target.value;$("#lws").onclick=()=>{const q=window.IAQ?IAQ.check(R.w):{count:words(R.w),junk:false};if(q.junk)return toast(IAQ.msg?IAQ.msg(q.why):"Write real sentences.");if(q.count<30)return toast(`Write at least 30 real words (you have ${q.count}).`);
   L.liveW=R.w;L.liveCo=X.co?`${X.co.n} (${X.co.t})`:"Your portfolio";finishStage(M,"live",PRO_XP.live);LVT=null;LVFORCE=null;render();};return;}
 const p=X.qs[R.i];
 B.innerHTML=`<div class="card lcard"><div class="row"><h3 class="sp" style="margin:0">📡 ${esc(T.title)}</h3><span class="pill">LIVE</span></div><p class="muted">${esc(T.intro)}</p>${facts}<hr style="border:0;border-top:1px solid var(--line)">
  <p class="muted" style="margin:0">Question ${R.i+1} of ${X.qs.length}</p>${probHTML(p,"lv",R.show,R.picked)}<div>${R.show?(R.res[R.i]?fbHTML(p,true):`<div class="fb no">❌ Not quite. ${R.tries>=3?"Here is the work:":"Check your math and try again."}</div>${R.tries>=3?`<div class="sol">${p.s}</div>`:""}`):""}</div>
  ${R.show?`<button style="margin-top:10px" id="nxt">${R.res[R.i]||R.tries>=3?"Continue ▶":"Try again"}</button>`:""}</div>`;
 if(R.show){$("#nxt").onclick=()=>{if(R.res[R.i]||R.tries>=3){if(!R.res[R.i]&&R.tries>=3){LVT=null;toast("New company loaded. Try again with fresh numbers.");render();return;}R.i++;R.tries=0;}R.show=false;R.picked=null;render();};return;}
 wireProb(p,"lv",v=>{const ok=!!chk(p,v);R.res[R.i]=ok;R.picked=p.mc?+v:null;if(!ok)R.tries++;R.show=true;rate(ok,2);render();});}
let LVFORCE=null;function LIVE_NEW(id){LVT=null;LVFORCE=id;render();}

/* ---- boss cases ---- */
let BS=null;
async function stBoss(B,M){const L=LV(M.id),C=BOSS[M.id];
 if(L.boss&&!BS){B.innerHTML=`<div class="card lcard"><h2>🏆 ${esc(M.title)} ✅</h2><p>Passed on ${L.boss}.</p><p><b>Your memo:</b></p><p style="white-space:pre-wrap">${esc(PS().memo[M.id]||"")}</p><button onclick="${nextAfter(M,"boss")}">Next ▶</button></div>`;return;}
 if(!BS||BS.id!==M.id){B.innerHTML=`<div class="card lcard"><p class="muted">Preparing the case…</p></div>`;const x=await bossBuild(M.id);if(!$("#stageBody"))return;
  if(!x){B.innerHTML=`<div class="card lcard"><p class="fb no">The market data service is busy. Wait a minute and try again.</p><button onclick="render()">Try again</button></div>`;return;}BS={id:M.id,x,ans:{},checked:false,memo:PS().memo[M.id]||""};}
 const R=BS,X=R.x;const facts=X.facts?`<table style="max-width:520px">${X.facts.map(f=>`<tr><td class="muted">${f[0]}</td><td><b>${f[1]}</b></td></tr>`).join("")}</table>`:"";
 const right=X.qs.map((q,i)=>R.checked&&chk(q,R.ans[i])===true);const allRight=R.checked&&right.every(Boolean);const minW=M.id==="B5"?120:60;
 B.innerHTML=`<div class="card"><h2>${M.ic} ${esc(M.title)}</h2><p>${C.intro}</p>${facts}${X.table||""}
  <h3 style="margin-top:14px">Step 1 · Run the numbers</h3>${X.qs.map((q,i)=>`<div style="margin:10px 0;padding:10px;border:1.5px solid ${R.checked?(right[i]?"#1f7a4d":"#b4432f"):"var(--line)"};border-radius:10px"><div class="prob">${i+1}. ${q.q}</div>
   ${q.mc?q.mc.map((o,oi)=>`<button class="choice ${R.ans[i]==oi?"sel":""}" data-bq="${i}:${oi}">${o}</button>`).join(""):`<div class="muted" style="font-size:.85rem">${q.h}</div><input data-bi="${i}" inputmode="decimal" style="max-width:260px" value="${esc(R.ans[i]??"")}">`}
   ${R.checked&&!right[i]?`<div class="fb no">❌ Not right yet.${R.tries>=2?`<div class="sol">${q.s}</div>`:""}</div>`:""}${R.checked&&right[i]?`<div class="fb ok">✅</div>`:""}</div>`).join("")}
  <button id="bchk">Check my numbers</button>
  ${allRight?`<h3 style="margin-top:16px">Step 2 · Write the memo</h3><p><b>${esc(C.memo)}</b></p><textarea id="bm" style="min-height:9em" placeholder="At least ${minW} words">${esc(R.memo)}</textarea><div class="row" style="margin-top:8px"><button id="bsub">Submit for promotion</button><span class="muted" id="bwc"></span></div>`:""}</div>`;
 B.querySelectorAll("[data-bi]").forEach(e=>e.oninput=()=>{R.ans[+e.dataset.bi]=e.value;});
 B.querySelectorAll("[data-bq]").forEach(e=>e.onclick=()=>{const [i,o]=e.dataset.bq.split(":").map(Number);R.ans[i]=o;R.checked=false;stBoss(B,M);});
 $("#bchk").onclick=()=>{R.checked=true;R.tries=(R.tries||0)+1;const ok=X.qs.every((q,i)=>chk(q,R.ans[i])===true);X.qs.forEach((q,i)=>rate(chk(q,R.ans[i])===true,3));save();stBoss(B,M);if(ok)toast("All numbers correct. Now write the memo.");};
 const bm=$("#bm");if(bm){const wc=()=>{const q=window.IAQ?IAQ.check(bm.value):{count:words(bm.value)};$("#bwc").textContent=`${q.count} / ${minW} words`;};wc();bm.oninput=()=>{R.memo=bm.value;PS().memo[M.id]=bm.value;wc();save();};
  $("#bsub").onclick=()=>{const q=window.IAQ?IAQ.check(R.memo):{count:words(R.memo),junk:false};if(q.junk)return toast(IAQ.msg?IAQ.msg(q.why):"Write real sentences.");if(q.count<minW)return toast(`Your memo needs at least ${minW} real words (you have ${q.count}).`);
   const nums=(R.memo.match(/\d[\d,.]*%?/g)||[]).length;if(nums<(M.id==="B5"?3:2))return toast(`Use at least ${M.id==="B5"?3:2} numbers from your analysis in the memo.`);
   PS().memo[M.id]=R.memo;finishStage(M,"boss",PRO_XP.boss);BS=null;render();};}}

/* ---- daily briefing ---- */
let DB=null;
function mixed(n,dmax){const lv=availLevels();if(!lv.length)return Array.from({length:n},()=>rp(G.L1[1])());return Array.from({length:n},()=>{const M=rp(lv),L=PS().lv[M.id]||{};const top=L.d3?3:L.d2?2:L.d1?2:1;const d=ri(1,Math.min(dmax||3,top));return rp(G[M.id][d])();});}
function pPDaily(m){const p=PS();if(!DB||DB.day!==today())DB={day:today(),probs:mixed(5),i:0,res:[],show:false,picked:null};const R=DB;
 if(R.i>=5){const sc=R.res.filter(Boolean).length;if(!p.daily[today()]&&sc>=3){p.daily[today()]=sc;award("pro-daily-"+today(),25);proLog("daily "+sc);}save();
  m.innerHTML=proShell(`<div class="card lcard"><h2>☕ Daily Briefing: ${sc} / 5</h2><div class="dots">${R.res.map(x=>`<i class="${x?"r":"w"}"></i>`).join("")}</div><p>${sc>=3?"Good briefing.":"Below 3. Do another round to earn today's XP."} Analyst Rating: <b>${p.rating}</b></p><div class="row"><button onclick="DB=null;go('pdaily')">Another round</button><button class="ghost" onclick="go('pro')">Back to the Desk</button></div></div>`);return;}
 const q=R.probs[R.i];m.innerHTML=proShell(`<div class="card lcard"><div class="row"><h3 class="sp" style="margin:0">☕ Daily Briefing · ${R.i+1} of 5</h3><div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<R.i?(R.res[i]?"r":"w"):i===R.i?"c":""}"></i>`).join("")}</div></div><hr style="border:0;border-top:1px solid var(--line)">${probHTML(q,"da",R.show,R.picked)}${R.show?fbHTML(q,R.res[R.i])+`<button style="margin-top:10px" id="nxt">Next ▶</button>`:""}</div>`);
 if(R.show){$("#nxt").onclick=()=>{R.i++;R.show=false;R.picked=null;render();};$("#nxt").focus();return;}
 wireProb(q,"da",v=>{const ok=!!chk(q,v);R.res[R.i]=ok;R.picked=q.mc?+v:null;R.show=true;rate(ok,1);render();});}

/* ---- sprint ---- */
let SP=null,SPT=null;
function pPSprint(m){const p=PS();
 if(!SP){m.innerHTML=proShell(`<div class="card lcard" style="text-align:center"><h1>⏱️ 2-Minute Sprint</h1><p>Problems from every level you've unlocked. Wrong answers just move on, no penalty. Your record: <b>${p.sprint.best}</b></p><p class="muted">Tip: Bronze and Silver problems only. Calculator allowed.</p><button onclick="SP={end:Date.now()+120000,n:0,ok:0,q:mixed(1,2)[0],fb:''};render()">GO ▶</button></div>`);return;}
 const left=Math.max(0,Math.ceil((SP.end-Date.now())/1000));
 if(left<=0){clearInterval(SPT);SPT=null;const sc=SP.ok;const rec=sc>p.sprint.best;if(rec)p.sprint.best=sc;p.sprint.n++;const d=today();p.sprint.days[d]=Math.max(p.sprint.days[d]||0,sc);p.sprint.xp=p.sprint.xp||{};const xp=Math.min(sc*4,40-(p.sprint.xp[d]||0));if(xp>0){p.sprint.xp[d]=(p.sprint.xp[d]||0)+xp;award("pro-sprint-"+d+"-"+p.sprint.n,xp);}proLog("sprint "+sc);save();
  m.innerHTML=proShell(`<div class="card lcard" style="text-align:center"><h1>${rec?"🏆 NEW RECORD!":"⏱️ Time!"}</h1><p class="sprint-t">${sc} correct</p><p>${SP.n} attempted · Record: <b>${p.sprint.best}</b></p><div class="row" style="justify-content:center"><button onclick="SP=null;render()">Again</button><button class="ghost" onclick="SP=null;go('pro')">Desk</button></div></div>`);SP=null;return;}
 const q=SP.q;m.innerHTML=proShell(`<div class="card lcard"><div class="row"><span class="sprint-t sp">⏱️ <span id="spt">${left}</span>s</span><span class="pill">✅ ${SP.ok} / ${SP.n}</span></div>${SP.fb}<hr style="border:0;border-top:1px solid var(--line)">${probHTML(q,"sp",false,null)}</div>`);
 if(!SPT)SPT=setInterval(()=>{if(page!=="psprint"||!SP){clearInterval(SPT);SPT=null;return;}const l=Math.max(0,Math.ceil((SP.end-Date.now())/1000));const e=$("#spt");if(e)e.textContent=l;if(l<=0)render();},500);
 wireProb(q,"sp",v=>{const ok=!!chk(q,v);SP.n++;if(ok)SP.ok++;rate(ok,1);SP.fb=ok?`<div class="fb ok">✅ Correct</div>`:`<div class="fb no">❌ Answer was ${q.mc?q.mc[q.a]:(q.u==="$"?prM(q.a):pr$(q.a,2)+(q.u==="%"?"%":""))}</div>`;SP.q=mixed(1,2)[0];render();});}

/* ================= intro + teacher view ================= */
function showProIntro(){const d=document.createElement("div");d.className="modal";document.body.appendChild(d);
 d.innerHTML=`<div><h1>🏦 Welcome to Investor Pro</h1><p>Investor Academy taught you the basics. <b>This is the real thing.</b> You're starting a career at an investment firm.</p>
 <ul><li>🎬 <b>Briefings</b>: Khan Academy videos right inside the program, plus Desk Notes. A quick check unlocks the drills.</li>
 <li>🥉🥈🥇 <b>Drills</b>: real problems analysts solve (compounding, present value, P/E, bonds, DCF). New numbers every time, so you have to actually work them out. 4 of 5 to pass.</li>
 <li>📡 <b>Live Desk</b>: real companies, live market data.</li><li>🏆 <b>Promotion cases</b>: pass them to climb from Analyst Trainee to Chief Investment Officer.</li>
 <li>📈 Your <b>Analyst Rating</b> goes up with every correct answer and down with every miss.</li></ul>
 <p class="muted">Your Part 1 work, portfolios and XP are all still here (top menu → 📘 Part 1). Keep a calculator handy.</p><button id="pgo" style="width:100%">Start my career ▶</button></div>`;
 d.querySelector("#pgo").onclick=()=>{PS().intro=today();save();d.remove();const n=prompt("First, name your fund (example: Lion Capital). You can change it later.","");if(n&&n.trim()){PS().fund=n.trim().slice(0,40);save();}render();};}
function teacherPro(d){const p=d.pro;if(!p)return`<div class="card" style="margin-top:12px"><h3>🏦 Investor Pro</h3><p class="muted">Not started yet.</p></div>`;
 const rows=PRO.map(M=>{const L=p.lv[M.id]||{};const st=proStages(M);return`<tr><td>${M.ic} ${esc(M.title)}</td><td>${st.map(s=>`${s}${L[s]?" ✅":" —"}`).join(" · ")}</td><td>${["d1","d2","d3"].map(k=>L[k+"n"]?`${k}: ${L[k+"n"]} tries`:"").filter(Boolean).join(", ")}</td></tr>`;}).join("");
 const vids=Object.entries(KV).filter(([k])=>p.v[k]).map(([k,v])=>`${esc(v[1])}: ${p.v[k].err?"couldn't play":Math.round(p.v[k].pct*100)+"%"}`).join(" · ")||"none yet";
 const memos=Object.entries(p.memo||{}).map(([id,t])=>`<div style="border-bottom:1px solid var(--line);padding:.4em 0"><b>${esc((PRO.find(x=>x.id===id)||{}).title||id)}</b><p style="white-space:pre-wrap;margin:.2em 0">${esc(t)}</p></div>`).join("")||'<p class="muted">None yet.</p>';
 const lw=PRO.filter(M=>(p.lv[M.id]||{}).liveW).map(M=>`<p style="margin:.3em 0"><b>${esc(M.title)}</b> (${esc(p.lv[M.id].liveCo||"")}): ${esc(p.lv[M.id].liveW)}</p>`).join("")||'<p class="muted">None yet.</p>';
 return`<div class="card" style="margin-top:12px"><h3>🏦 Investor Pro</h3><p>Fund: <b>${esc(p.fund||"—")}</b> · Analyst Rating: <b>${p.rating}</b> · Sprint record: <b>${p.sprint.best}</b> · Daily briefings done: <b>${Object.keys(p.daily||{}).length}</b></p>
 <table><tr><th>Mission</th><th>Steps</th><th>Drill attempts</th></tr>${rows}</table><h3 style="margin-top:12px">🎬 Videos watched</h3><p>${vids}</p><h3>📝 Case memos</h3>${memos}<h3>📡 Live Desk analysis</h3>${lw}</div>`;}

/* ================= badges ================= */
window.ANALYST_BADGES=(window.ANALYST_BADGES||[]).concat([
 ["pro-start","🏦","Hired","Finish your first Investor Pro briefing",()=>S.pro&&Object.values(S.pro.lv).some(l=>l.brief)],
 ["pro-gold","🥇","Gold Analyst","Pass a Gold drill",()=>S.pro&&Object.values(S.pro.lv).some(l=>l.d3)],
 ["pro-promo","📈","Promoted","Pass your first promotion case",()=>S.pro&&PRO.some(M=>M.boss&&missionDone(M))],
 ["pro-live","📡","Live Desk","Finish a Live Desk task",()=>S.pro&&Object.values(S.pro.lv).some(l=>l.live)],
 ["pro-sprint","⏱️","Speed Analyst","Score 10+ in a Sprint",()=>S.pro&&S.pro.sprint.best>=10],
 ["pro-rating","🎯","Rated 1500","Reach an Analyst Rating of 1500",()=>S.pro&&S.pro.rating>=1500],
 ["pro-cio","🎓","Chief Investment Officer","Finish Investor Pro",()=>S.pro&&PRO.every(missionDone)]
]);
