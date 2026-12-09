// Investor Pro — expansion: 30 more levels and 15 promotion exams (60 missions in total). Loads after pro.js.
// All videos are Khan Academy uploads (Finance & Capital Markets, Microeconomics, Macroeconomics series by Sal Khan).

Object.assign(KV,{
 apr:["RuPMsK0mQC8","Annual percentage rate (APR) and effective APR"],
 mortgage:["y-1Gh4ewklY","Introduction to mortgage loans"],
 mortrate:["vy_pvstdBhg","Mortgage interest rates"],
 arm:["S-mTwg73jCY","Adjustable rate mortgages (ARMs)"],
 cashacct:["FfdpupKByiU","Cash accounting"],
 accrual:["NNhyZFHAzaA","Accrual basis of accounting"],
 deprec:["uX2w0b8Qlss","Depreciation in cash flow"],
 ebitda:["v4Fq9LEspzw","EBITDA"],
 ownstock:["98qfFzqDKR8","What it means to buy a company's stock"],
 ipo:["ywOr4OYqXOs","An IPO"],
 ipo2:["opEy6iN9kqc","More on IPOs"],
 acq:["DMd9mTyzj6k","Acquisitions with shares"],
 acqprice:["7zBqVOuEKYE","Price behavior after announced acquisition"],
 lbo:["LVMLs2z1JYg","Basic leveraged buyout (LBO)"],
 ch7:["-oW4M3vpuRM","Chapter 7: Bankruptcy liquidation"],
 ch11:["mxVWyzzMOXM","Chapter 11: Bankruptcy restructuring"],
 treasury:["mS7t91U9Qqg","Treasury bond prices and yields"],
 currency:["itoNb1lb5hY","Currency exchange introduction"],
 demand:["ShzPtU7IOXs","Law of demand"],
 normal:["wYuAwm-5-Bk","Normal and inferior goods"],
 supply:["3xCzhdVtdMI","Law of supply"],
 supplyf:["0isM0GF-rMI","Factors affecting supply"],
 equil:["PEMkfgrifDw","Market equilibrium"],
 oil:["ZxtlcZ-d90o","Short-run oil prices"],
 elastic:["slP8XZ6Nq40","Price elasticity of demand (midpoint method)"],
 gdp:["lBDT2w5Wl84","Real GDP and nominal GDP"],
 unemp:["C9onjpQGpSg","Unemployment rate primer"],
 compadv:["xx9xNJlPOJo","Comparative advantage and gains from trade"],
 hedge:["Qb7tbWuDc2U","Hedge funds intro"]
});
const pmt=(L,a,y)=>{const r=a/1200,n=12*y;return L*r/(1-Math.pow(1+r,-n));};

/* ---------- N1 APR ---------- */
G.N1={1:[
 ()=>{const a=rp([12,15,18,21,24]),b=ri(5,40)*100;return P(`A credit card has an APR of <b>${a}%</b>. You owe <b>${prM(b,0)}</b>. How much interest is charged for ONE month?`,b*a/1200,{u:"$",h:H$,abs:.01,s:`Monthly rate = ${a}% ÷ 12 = ${pr$(a/12,2)}%. ${prM(b,0)} × ${pr$(a/1200,4)} = <b>${prM(b*a/1200)}</b>.`});},
 ()=>{const a=rp([6,12,18,24,30]);return P(`An APR of <b>${a}%</b> is charged monthly. What is the MONTHLY interest rate?`,a/12,{u:"%",h:"Answer as a percent, two decimals.",abs:.01,s:`${a} ÷ 12 = <b>${pr$(a/12)}%</b> a month.`});},
 ()=>MCQ(`A loan has a 12% APR, compounded monthly. Its effective annual rate is…`,["Exactly 12%","A bit MORE than 12%","A bit LESS than 12%","1% a year"],1,`Each month you pay interest on last month's interest too, so the true yearly cost (effective APR) is higher: 1.01¹² − 1 = 12.68%.`)
],2:[
 ()=>{const a=rp([6,9,12,15,18,24]),e=(Math.pow(1+a/1200,12)-1)*100;return P(`APR <b>${a}%</b>, compounded monthly. What is the <b>effective annual rate</b>?`,e,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(1 + ${pr$(a/1200,4)})¹² − 1 = <b>${pr$(e)}%</b>.`});},
 ()=>{const a=rp([15,18,21,24]),b=ri(10,50)*100,v=b*Math.pow(1+a/1200,12);return P(`You owe <b>${prM(b,0)}</b> on a card at <b>${a}% APR</b> (monthly compounding) and pay nothing for a year. How much do you owe?`,v,{u:"$",h:H$,t:.002,abs:.5,s:`${prM(b,0)} × (1 + ${pr$(a/1200,4)})¹² = <b>${prM(v)}</b>.`});},
 ()=>{const a=ri(5,12),e1=(Math.pow(1+a/1200,12)-1)*100,e2=(Math.pow(1+a/36500,365)-1)*100;return P(`Same <b>${a}%</b> APR. How much higher is the effective rate with DAILY compounding than with MONTHLY? (in percentage points)`,e2-e1,{u:"%",h:"Answer in percentage points, three decimals (example: 0.012).",t:.03,abs:.0015,s:`Monthly: ${pr$(e1,4)}%. Daily: (1 + ${a/100}/365)³⁶⁵ − 1 = ${pr$(e2,4)}%. Difference = <b>${pr$(e2-e1,3)}</b> points.`});}
],3:[
 ()=>{const b=rp([300,400,500]),fee=rp([15,20,30,45]);const apr=fee/b*26*100;return P(`A payday loan charges a <b>${prM(fee,0)}</b> fee to borrow <b>${prM(b,0)}</b> for <b>2 weeks</b>. What APR is that? (26 two-week periods a year)`,apr,{u:"%",h:HP,abs:.1,s:`${fee} ÷ ${b} = ${pr$(fee/b*100,2)}% per 2 weeks. × 26 = <b>${pr$(apr,1)}%</b> APR.`});},
 ()=>{const b=rp([300,400,500]),fee=rp([15,20,30]);const e=(Math.pow(1+fee/b,26)-1)*100;return P(`Same idea: a <b>${prM(fee,0)}</b> fee on <b>${prM(b,0)}</b> every 2 weeks, rolled over all year. What is the EFFECTIVE annual rate?`,e,{u:"%",h:HP,t:.005,abs:.5,s:`(1 + ${pr$(fee/b,4)})²⁶ − 1 = <b>${pr$(e,1)}%</b>. This is why payday loans are dangerous.`});},
 ()=>{const b=ri(20,60)*100,a=rp([18,21,24]),p=ri(5,15)*10;const i=b*a/1200;return P(`You owe <b>${prM(b,0)}</b> at <b>${a}% APR</b> and pay <b>${prM(p,0)}</b> a month. After ONE month, how much do you owe? (interest is added first, then your payment)`,b+i-p,{u:"$",h:H$,abs:.01,s:`Interest = ${prM(b,0)} × ${pr$(a/12,2)}% = ${prM(i)}. ${prM(b,0)} + ${prM(i)} − ${prM(p,0)} = <b>${prM(b+i-p)}</b>. ${p<=i?"Your payment doesn't even cover the interest!":"Only "+prM(p-i)+" went to paying down the debt."}`});}
]};
/* ---------- N2 mortgages ---------- */
G.N2={1:[
 ()=>{const pr=ri(200,600,10)*1000,d=rp([5,10,20]);return P(`A house costs <b>${prM(pr,0)}</b>. You put <b>${d}%</b> down. How much do you need to borrow?`,pr*(1-d/100),{u:"$",h:H$0,abs:1,s:`Down payment = ${prM(pr*d/100,0)}. Loan = ${prM(pr,0)} − ${prM(pr*d/100,0)} = <b>${prM(pr*(1-d/100),0)}</b>.`});},
 ()=>{const L=ri(150,500,10)*1000,a=rp([4,5,6,7]);return P(`Mortgage of <b>${prM(L,0)}</b> at <b>${a}%</b> a year. How much interest is owed in the FIRST month?`,L*a/1200,{u:"$",h:H$,abs:.01,s:`${prM(L,0)} × ${a}% ÷ 12 = <b>${prM(L*a/1200)}</b>.`});},
 ()=>MCQ(`Who legally holds the house as security until a mortgage is paid off?`,["The real estate agent","The lender (bank)","The city","Nobody"],1,`The house is collateral. If the borrower stops paying, the bank can take the house (foreclosure).`)
],2:[
 ()=>{const L=ri(150,500,10)*1000,a=rp([4,5,6,7]),y=rp([15,30]),m=pmt(L,a,y);return P(`Loan <b>${prM(L,0)}</b>, <b>${a}%</b>, <b>${y} years</b>, monthly payments. What is the monthly payment? Use M = L × r ÷ (1 − (1 + r)<sup>−n</sup>), r = monthly rate, n = number of months.`,m,{u:"$",h:H$,t:.003,abs:.5,s:`r = ${a}% ÷ 12 = ${pr$(a/1200,5)}, n = ${12*y}. M = ${prM(L,0)} × ${pr$(a/1200,5)} ÷ (1 − ${(1+a/1200).toFixed(5)}<sup>−${12*y}</sup>) = <b>${prM(m)}</b>.`});},
 ()=>{const m=ri(10,30)*100,y=rp([15,30]);return P(`A mortgage payment is <b>${prM(m,0)}</b> a month for <b>${y} years</b>. How much is paid in total?`,m*12*y,{u:"$",h:H$0,abs:1,s:`${prM(m,0)} × ${12*y} months = <b>${prM(m*12*y,0)}</b>.`});},
 ()=>{const L=ri(200,400,10)*1000,a=rp([5,6,7]),m=pmt(L,a,30),i=L*a/1200;return P(`Loan <b>${prM(L,0)}</b> at <b>${a}%</b>, monthly payment <b>${prM(m)}</b>. How much of the FIRST payment goes to paying down the loan (principal)?`,m-i,{u:"$",h:H$,abs:.02,s:`Interest in month 1 = ${prM(L,0)} × ${a}% ÷ 12 = ${prM(i)}. Principal = ${prM(m)} − ${prM(i)} = <b>${prM(m-i)}</b>. Early payments are mostly interest.`});}
],3:[
 ()=>{const L=ri(200,500,10)*1000,a=rp([5,6,7]),y=30,m=pmt(L,a,y);const ti=m*360-L;return P(`Loan <b>${prM(L,0)}</b>, <b>${a}%</b>, 30 years. How much TOTAL interest is paid over the life of the loan?`,ti,{u:"$",h:H$0,t:.004,abs:5,s:`Payment = ${prM(m)}. × 360 = ${prM(m*360,0)}. Minus the ${prM(L,0)} borrowed = <b>${prM(ti,0)}</b> of interest.`});},
 ()=>{const L=ri(200,500,10)*1000,a=rp([5,6,7]);const i30=pmt(L,a,30)*360-L,i15=pmt(L,a-0.5,15)*180-L;return P(`Loan <b>${prM(L,0)}</b>. Option A: 30 years at <b>${a}%</b>. Option B: 15 years at <b>${a-0.5}%</b>. How much interest does Option B SAVE?`,i30-i15,{u:"$",h:H$0,t:.005,abs:10,s:`A: ${prM(pmt(L,a,30))} × 360 − ${prM(L,0)} = ${prM(i30,0)}. B: ${prM(pmt(L,a-0.5,15))} × 180 − ${prM(L,0)} = ${prM(i15,0)}. Saved = <b>${prM(i30-i15,0)}</b> (but B's monthly payment is higher).`});},
 ()=>{const L=ri(200,500,10)*1000,a1=rp([5,6]),a2=a1+rp([1,2]);const d=pmt(L,a2,30)-pmt(L,a1,30);return P(`How much MORE per month is a 30-year <b>${prM(L,0)}</b> mortgage at <b>${a2}%</b> than at <b>${a1}%</b>?`,d,{u:"$",h:H$,t:.003,abs:.5,s:`${prM(pmt(L,a2,30))} − ${prM(pmt(L,a1,30))} = <b>${prM(d)}</b> a month. That's why home prices are sensitive to interest rates.`});}
]};
/* ---------- N3 fixed vs adjustable ---------- */
G.N3={1:[
 ()=>MCQ(`An adjustable-rate mortgage (ARM) starts at 4%. Interest rates in the economy rise. What happens after the fixed period ends?`,["The payment goes up","The payment goes down","Nothing changes","The bank cancels the loan"],0,`An ARM resets to current rates, so rising rates mean higher payments.`),
 ()=>{const L=ri(200,400,10)*1000,a=rp([3,4]),b=a+rp([2,3]);return P(`Loan balance <b>${prM(L,0)}</b>. The rate resets from <b>${a}%</b> to <b>${b}%</b>. How much more interest is charged in ONE month?`,L*(b-a)/1200,{u:"$",h:H$,abs:.01,s:`${prM(L,0)} × (${b}% − ${a}%) ÷ 12 = <b>${prM(L*(b-a)/1200)}</b>.`});},
 ()=>MCQ(`Why would someone choose a FIXED-rate mortgage?`,["It always has the lowest rate","The payment never changes, so there's no surprise if rates rise","It has no interest","It can't be paid off early"],1,`You pay for certainty: the rate is locked for the whole loan.`)
],2:[
 ()=>{const L=ri(200,400,10)*1000,a=rp([3,4]),b=a+rp([2,3]),n=25;const p1=pmt(L,a,n),p2=pmt(L,b,n);return P(`After the teaser period, <b>${prM(L,0)}</b> is still owed with <b>25 years</b> left. The rate jumps from <b>${a}%</b> to <b>${b}%</b>. What is the NEW monthly payment?`,p2,{u:"$",h:H$,t:.003,abs:.5,s:`M = ${prM(L,0)} × r ÷ (1 − (1 + r)<sup>−300</sup>) with r = ${b}% ÷ 12 → <b>${prM(p2)}</b> (was ${prM(p1)} at ${a}%).`});},
 ()=>{const L=ri(200,400,10)*1000,a=rp([3,4]),b=a+rp([2,3]);const p1=pmt(L,a,25),p2=pmt(L,b,25);return P(`Same situation: <b>${prM(L,0)}</b>, 25 years left, rate goes from <b>${a}%</b> to <b>${b}%</b>. By what PERCENT does the payment rise?`,(p2/p1-1)*100,{u:"%",h:HP,abs:.15,s:`${prM(p2)} ÷ ${prM(p1)} − 1 = <b>${pr$((p2/p1-1)*100,1)}%</b>.`});}
],3:[
 ()=>{const L=300000,f=rp([6,6.5,7]),a=f-rp([1.5,2]),b=f+rp([1,2]);const pf=pmt(L,f,30),pa=pmt(L,a,30);const yrs=5;const saved=(pf-pa)*12*yrs;return P(`$300,000, 30-year loan. Fixed rate <b>${f}%</b> or a 5-year ARM at <b>${a}%</b>. How much LESS do you pay with the ARM during the first 5 years?`,saved,{u:"$",h:H$0,t:.005,abs:5,s:`Fixed payment ${prM(pf)}, ARM payment ${prM(pa)}. Difference ${prM(pf-pa)} × 60 months = <b>${prM(saved,0)}</b>. The risk comes after year 5.`});},
 ()=>{const L=ri(200,400,10)*1000,a=rp([3,4]),cap=2,max=a+cap;return P(`An ARM starts at <b>${a}%</b> with a cap: the rate can rise at most <b>${cap} points</b> at the first reset. Market rates jump to ${a+4}%. On a <b>${prM(L,0)}</b> balance, what is the highest monthly INTEREST charge right after the reset?`,L*max/1200,{u:"$",h:H$,abs:.01,s:`The cap limits the rate to ${a}% + ${cap} = ${max}%. ${prM(L,0)} × ${max}% ÷ 12 = <b>${prM(L*max/1200)}</b>.`});}
]};
/* ---------- N4 cash vs accrual ---------- */
G.N4={1:[
 ()=>MCQ(`Under ACCRUAL accounting, revenue is recorded when…`,["the cash arrives","the product or service is delivered (earned)","the CEO decides","the year ends"],1,`Accrual matches revenue to when it is earned, not when cash moves.`),
 ()=>{const s=ri(10,60)*1000;return MCQ(`In December a company delivers <b>${prM(s,0)}</b> of goods. The customer pays in January. Under CASH accounting, how much December revenue is recorded?`,[`$0`,prM(s,0),prM(s/2,0),`It depends on the price`],0,`Cash accounting only records money when it arrives, so December shows $0 and January shows ${prM(s,0)}.`);},
 ()=>MCQ(`Why do investors prefer accrual accounting for big companies?`,["It shows cash better","It matches revenue and costs to the period they belong to, giving a truer picture of profit","It is easier","It avoids taxes"],1,`Cash timing can be lumpy. Accrual shows what the business really earned that period.`)
],2:[
 ()=>{const y=ri(6,24)*100;return P(`A customer pays <b>${prM(y,0)}</b> in January for a full year of service. Under accrual accounting, how much revenue is recorded EACH month?`,y/12,{u:"$",h:H$,abs:.01,s:`${prM(y,0)} ÷ 12 = <b>${prM(y/12)}</b> a month. The rest sits as "unearned revenue" (a liability) until it's earned.`});},
 ()=>{const y=ri(6,24)*1200,m=ri(2,9);return P(`A customer prepays <b>${prM(y,0)}</b> for 12 months of service starting January. After <b>${m} months</b>, how much is still "unearned revenue"?`,y*(12-m)/12,{u:"$",h:H$0,abs:1,s:`Earned so far: ${m}/12 × ${prM(y,0)} = ${prM(y*m/12,0)}. Unearned = <b>${prM(y*(12-m)/12,0)}</b>.`});}
],3:[
 ()=>{const R=ri(200,900),C=R-ri(10,80);return P(`Accrual revenue this year: <b>$${R}M</b>. Cash actually collected from customers: <b>$${C}M</b>. By how much did accounts receivable change?`,R-C,{u:"$",h:HM,abs:.1,s:`Revenue not yet collected = ${R} − ${C} = <b>+$${R-C}M</b> added to receivables.`});},
 ()=>{const rev=ri(300,800),coll=rev-ri(30,120),exp=ri(150,rev-50),paid=exp-ri(10,40);const ap=rev-exp,cp=coll-paid;return P(`Revenue earned <b>$${rev}M</b>, cash collected <b>$${coll}M</b>. Expenses incurred <b>$${exp}M</b>, cash paid <b>$${paid}M</b>. How much bigger is ACCRUAL profit than CASH profit? (negative if smaller)`,ap-cp,{u:"$",h:HM+" Use a minus sign if negative.",abs:.1,s:`Accrual profit = ${rev} − ${exp} = ${ap}. Cash profit = ${coll} − ${paid} = ${cp}. Difference = <b>$${ap-cp}M</b>.`});}
]};
/* ---------- N5 depreciation ---------- */
G.N5={1:[
 ()=>{const c=ri(20,200)*1000,sv=ri(0,5)*1000,l=rp([4,5,8,10]);return P(`A machine costs <b>${prM(c,0)}</b>, lasts <b>${l} years</b>, and will be worth <b>${prM(sv,0)}</b> at the end. Straight-line depreciation per year?`,(c-sv)/l,{u:"$",h:H$,abs:.01,s:`(${prM(c,0)} − ${prM(sv,0)}) ÷ ${l} = <b>${prM((c-sv)/l)}</b> a year.`});},
 ()=>MCQ(`Depreciation lowers reported profit. Does it use up cash THIS year?`,["Yes, it's a cash payment","No, the cash was spent when the machine was bought","Only if taxes are paid","Only for banks"],1,`The cash left when the machine was bought. Depreciation spreads that cost over its useful life on paper.`)
],2:[
 ()=>{const c=ri(20,200)*1000,l=rp([5,8,10]),n=ri(1,l-1);return P(`A <b>${prM(c,0)}</b> machine, <b>${l}-year</b> life, no salvage value. What is its BOOK VALUE after <b>${n} years</b>?`,c-c/l*n,{u:"$",h:H$0,abs:1,s:`Depreciation = ${prM(c/l,0)}/yr. After ${n} years: ${prM(c,0)} − ${n} × ${prM(c/l,0)} = <b>${prM(c-c/l*n,0)}</b>.`});},
 ()=>{const d=ri(10,80)*1000,t=21;return P(`Depreciation of <b>${prM(d,0)}</b> lowers taxable income. With a <b>21%</b> tax rate, how much tax does it save? (the "tax shield")`,d*.21,{u:"$",h:H$0,abs:1,s:`${prM(d,0)} × 21% = <b>${prM(d*.21,0)}</b>. Depreciation saves REAL cash through lower taxes.`});}
],3:[
 ()=>{const eb=ri(50,200),d=ri(10,40);const ni=(eb-d)*.79;return P(`EBITDA <b>$${eb}M</b>, depreciation <b>$${d}M</b>, no interest, tax <b>21%</b>. What is the cash from operations (net income + depreciation)?`,ni+d,{u:"$",h:HM+" Two decimals.",abs:.02,s:`Net income = (${eb} − ${d}) × 0.79 = ${pr$(ni)}. + ${d} = <b>$${pr$(ni+d)}M</b>.`});},
 ()=>{const eb=ri(50,200),d1=ri(10,30),d2=d1+ri(10,20);const c1=(eb-d1)*.79+d1,c2=(eb-d2)*.79+d2;return P(`EBITDA <b>$${eb}M</b>, tax 21%. If depreciation rises from <b>$${d1}M</b> to <b>$${d2}M</b>, how much does CASH from operations change?`,c2-c1,{u:"$",h:HM+" Two decimals.",abs:.02,s:`Cash = (EBITDA − D) × 0.79 + D. Each extra $1 of depreciation adds 0.21 of cash (lower taxes). ${d2-d1} × 0.21 = <b>+$${pr$(c2-c1)}M</b>, even though profit FELL.`});}
]};
/* ---------- N6 EBITDA ---------- */
G.N6={1:[
 ()=>{const oi=ri(20,300),da=ri(5,80);return P(`Operating income (EBIT) <b>$${oi}M</b>, depreciation & amortization <b>$${da}M</b>. What is EBITDA?`,oi+da,{u:"$",h:HM,abs:.1,s:`EBITDA = EBIT + D&A = ${oi} + ${da} = <b>$${oi+da}M</b>.`});},
 ()=>{const ni=ri(20,200),i=ri(5,40),t=ri(5,50),da=ri(5,60);return P(`Net income <b>$${ni}M</b>, interest <b>$${i}M</b>, taxes <b>$${t}M</b>, D&A <b>$${da}M</b>. EBITDA?`,ni+i+t+da,{u:"$",h:HM,abs:.1,s:`Add back everything: ${ni} + ${i} + ${t} + ${da} = <b>$${ni+i+t+da}M</b>.`});}
],2:[
 ()=>{const e=ri(20,300),r=ri(e+50,e*6);return P(`EBITDA <b>$${e}M</b> on revenue of <b>$${r}M</b>. EBITDA margin?`,e/r*100,{u:"%",h:HP,abs:.1,s:`${e} ÷ ${r} = <b>${pr$(e/r*100,1)}%</b>.`});},
 ()=>{const e=ri(20,300),d=ri(10,e*5),c=ri(0,Math.floor(d/2));return P(`Debt <b>$${d}M</b>, cash <b>$${c}M</b>, EBITDA <b>$${e}M</b>. What is net debt ÷ EBITDA ("leverage")?`,(d-c)/e,{u:"x",h:HX,abs:.01,s:`Net debt = ${d} − ${c} = ${d-c}. ÷ ${e} = <b>${pr$((d-c)/e)}×</b>. Lenders get nervous above about 4×.`});}
],3:[
 ()=>{const e=ri(20,300),i=ri(3,60);return P(`EBITDA <b>$${e}M</b>, interest expense <b>$${i}M</b>. What is the interest coverage ratio (EBITDA ÷ interest)?`,e/i,{u:"x",h:HX,abs:.01,s:`${e} ÷ ${i} = <b>${pr$(e/i)}×</b>. Under about 2× means interest eats most of the earnings.`});},
 ()=>MCQ(`Company A: EBITDA $100M, capital spending $10M. Company B: EBITDA $100M, capital spending $90M. Which really produces more cash for owners?`,["A","B","The same, EBITDA is equal"],0,`EBITDA ignores capital spending. A keeps ~$90M; B must reinvest almost everything just to keep running.`),
 ()=>{const e=ri(50,200),cap=ri(10,e-10),t=ri(5,30),i=ri(5,30);return P(`EBITDA <b>$${e}M</b>, capital spending <b>$${cap}M</b>, cash taxes <b>$${t}M</b>, interest <b>$${i}M</b>. Roughly how much free cash flow is left for shareholders?`,e-cap-t-i,{u:"$",h:HM+" Minus sign if negative.",abs:.1,s:`${e} − ${cap} − ${t} − ${i} = <b>$${e-cap-t-i}M</b>.`});}
]};
/* ---------- N7 splits & buybacks ---------- */
G.N7={1:[
 ()=>{const sh=ri(10,200),k=rp([2,3,4,10]);return P(`You own <b>${sh}</b> shares. The company does a <b>${k}-for-1 split</b>. How many shares do you own now?`,sh*k,{u:"",h:"Answer as a whole number.",abs:.01,s:`${sh} × ${k} = <b>${sh*k}</b> shares. Your total value is unchanged.`});},
 ()=>{const p=ri(2,9),k=rp([5,10,20]);return P(`A <b>${prM(p,0)}</b> stock does a <b>1-for-${k} REVERSE split</b>. New price (before the market moves)?`,p*k,{u:"$",h:H$,abs:.01,s:`Every ${k} shares become 1, so the price × ${k} = <b>${prM(p*k)}</b>.`});}
],2:[
 ()=>{const ni=ri(100,900),sh=ri(100,500),bb=ri(3,10);const e1=ni/sh,e2=ni/(sh*(1-bb/100));return P(`Net income <b>$${ni}M</b>, <b>${sh}M</b> shares. The company buys back <b>${bb}%</b> of its shares. New EPS (same net income)?`,e2,{u:"$",h:H$,abs:.01,s:`Shares after = ${pr$(sh*(1-bb/100),1)}M. EPS = ${ni} ÷ ${pr$(sh*(1-bb/100),1)} = <b>${prM(e2)}</b> (was ${prM(e1)}).`});},
 ()=>{const bb=ri(2,15);const g=(1/(1-bb/100)-1)*100;return P(`If a company buys back <b>${bb}%</b> of its shares and profit stays the same, by what percent does EPS rise?`,g,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`EPS × 1 ÷ (1 − ${bb/100}) → +<b>${pr$(g)}%</b>.`});}
],3:[
 ()=>{const p=ri(50,300),sh=ri(200,800),cash=ri(2,15);const n=cash*1000/p;return P(`Share price <b>${prM(p,0)}</b>, <b>${sh}M</b> shares. The company spends <b>$${cash}B</b> on buybacks at that price. How many million shares remain?`,sh-n,{u:"",h:"Answer in millions of shares, one decimal.",abs:.06,s:`$${cash},000M ÷ ${prM(p,0)} = ${pr$(n,1)}M shares bought. ${sh} − ${pr$(n,1)} = <b>${pr$(sh-n,1)}M</b>.`});},
 ()=>{const p=ri(50,200),pe=ri(12,30),y=rp([2,3,4]);const ey=100/pe;return MCQ(`A company can use spare cash to (A) buy back stock at a P/E of <b>${pe}</b> (earnings yield ${pr$(ey,1)}%) or (B) leave it in the bank at <b>${y}%</b>. Which adds more earnings per share?`,["Buy back stock","Keep cash in the bank"],ey>y?0:1,`Buying back earns the earnings yield (${pr$(ey,1)}%) versus ${y}% in the bank. ${ey>y?"Buybacks win.":"The bank wins: the stock is too expensive to buy back."}`);}
]};
/* ---------- N8 P/E in depth ---------- */
G.N8={1:[
 ()=>{const est=ri(1,8)+rp([0,.25,.5]),b=ri(3,15),pe=ri(15,30);const act=est*(1+b/100);return P(`Analysts expected EPS of <b>${prM(est)}</b>. The company reports <b>${prM(act)}</b>. By what percent did it beat?`,b,{u:"%",h:HP,abs:.1,s:`${prM(act)} ÷ ${prM(est)} − 1 = <b>${b}%</b>.`});},
 ()=>MCQ(`"Trailing" P/E uses…`,["next year's expected earnings","the last 12 months of actual earnings","the stock's price history","the CEO's forecast"],1,`Trailing = past 12 months. Forward = next 12 months (estimates).`)
],2:[
 ()=>{const e=ri(2,10),pe=ri(15,30),b=ri(5,15);const p1=e*pe,p2=e*(1+b/100)*pe;return P(`EPS was expected at <b>${prM(e,0)}</b> and the stock traded at a P/E of <b>${pe}</b> on that. Actual EPS comes in <b>${b}% higher</b>. If the P/E holds, what's the new price?`,p2,{u:"$",h:H$,abs:.02,s:`New EPS = ${prM(e*(1+b/100))}. × ${pe} = <b>${prM(p2)}</b> (from ${prM(p1)}).`});},
 ()=>{const e=ri(2,10),avg=ri(15,25),pe=ri(10,35);return P(`A company earns <b>${prM(e,0)}</b> a share. Its industry trades at an average P/E of <b>${avg}</b>. What price would it have at the industry average?`,e*avg,{u:"$",h:H$,abs:.01,s:`${prM(e,0)} × ${avg} = <b>${prM(e*avg)}</b>.`});}
],3:[
 ()=>{const ni=ri(100,500),one=ri(20,100),sh=ri(50,200),p=ri(40,200);const adj=(ni-one)/sh;return P(`Net income <b>$${ni}M</b> includes a ONE-TIME gain of <b>$${one}M</b> from selling a building. <b>${sh}M</b> shares, price <b>${prM(p,0)}</b>. What is the P/E using earnings WITHOUT the one-time gain?`,p/adj,{u:"x",h:"Answer as a number, one decimal.",abs:.06,s:`Adjusted EPS = (${ni} − ${one}) ÷ ${sh} = ${prM(adj)}. P/E = ${p} ÷ ${pr$(adj)} = <b>${pr$(p/adj,1)}</b> (reported: ${pr$(p/(ni/sh),1)}). One-time gains make stocks look cheaper than they are.`});},
 ()=>{const e=ri(2,8),pe1=ri(20,30),miss=ri(5,15),pe2=pe1-ri(3,8);const ch=((1-miss/100)*pe2/pe1-1)*100;return P(`EPS misses expectations by <b>${miss}%</b>, and disappointed investors cut the P/E from <b>${pe1}</b> to <b>${pe2}</b>. Stock's percent change?`,ch,{u:"%",h:"Answer as a percent, one decimal (minus sign).",abs:.15,s:`(1 − ${miss/100}) × ${pe2} ÷ ${pe1} − 1 = <b>${pr$(ch,1)}%</b>. Misses hurt twice: lower earnings AND a lower multiple.`});}
]};
/* ---------- N9 dividends ---------- */
G.N9={1:[
 ()=>{const d=ri(1,8)+rp([0,.2,.4,.6]),p=ri(30,200);return P(`A stock pays <b>${prM(d)}</b> a year in dividends and costs <b>${prM(p,0)}</b>. Dividend yield?`,d/p*100,{u:"%",h:"Answer as a percent, two decimals.",abs:.01,s:`${pr$(d)} ÷ ${p} = <b>${pr$(d/p*100)}%</b>.`});},
 ()=>{const q=rp([.25,.5,.75,1,1.25]),sh=ri(10,300);return P(`A company pays <b>${prM(q)}</b> per share every QUARTER. You own <b>${sh}</b> shares. How much do you receive in a year?`,q*4*sh,{u:"$",h:H$,abs:.01,s:`${prM(q)} × 4 × ${sh} = <b>${prM(q*4*sh)}</b>.`});}
],2:[
 ()=>{const d=ri(1,5),e=ri(d+1,12);return P(`Dividend <b>${prM(d,0)}</b> per share, EPS <b>${prM(e,0)}</b>. What is the payout ratio?`,d/e*100,{u:"%",h:HP,abs:.1,s:`${d} ÷ ${e} = <b>${pr$(d/e*100,1)}%</b> of profit paid out. The rest is reinvested.`});},
 ()=>{const d=ri(1,5),g=ri(3,10),n=ri(5,10);return P(`A <b>${prM(d,0)}</b> dividend grows <b>${g}%</b> a year. What will it be in <b>${n} years</b>?`,d*Math.pow(1+g/100,n),{u:"$",h:H$,abs:.01,s:`${prM(d,0)} × ${(1+g/100).toFixed(2)}<sup>${n}</sup> = <b>${prM(d*Math.pow(1+g/100,n))}</b>.`});}
],3:[
 ()=>{const p0=ri(40,120),p1=p0+ri(-10,20),d=ri(1,5);return P(`You buy at <b>${prM(p0,0)}</b>, collect <b>${prM(d,0)}</b> in dividends, and the price ends the year at <b>${prM(p1,0)}</b>. Total return?`,(p1-p0+d)/p0*100,{u:"%",h:HP+" Minus sign if negative.",abs:.1,s:`(${p1} − ${p0} + ${d}) ÷ ${p0} = <b>${pr$((p1-p0+d)/p0*100,1)}%</b>.`});},
 ()=>{const d=ri(1,4),g=ri(2,5),r=g+ri(3,6);const v=d*(1+g/100)/((r-g)/100);return P(`A stock just paid <b>${prM(d,0)}</b>. Dividends grow <b>${g}%</b> forever and you require <b>${r}%</b>. Fair price? (Gordon: next dividend ÷ (r − g))`,v,{u:"$",h:H$,abs:.02,s:`Next dividend = ${prM(d*(1+g/100))}. ÷ (${r/100} − ${g/100}) = <b>${prM(v)}</b>.`});}
]};
/* ---------- N10 IPOs ---------- */
G.N10={1:[
 ()=>{const s=ri(10,80),p=ri(15,60);return P(`A company sells <b>${s}M</b> shares at <b>${prM(p,0)}</b> in its IPO. How much money is raised?`,s*p,{u:"$",h:HM,abs:.1,s:`${s}M × ${p} = <b>$${s*p}M</b>.`});},
 ()=>{const o=ri(15,50),c=o+ri(-3,25);return P(`IPO price <b>${prM(o,0)}</b>. First-day close <b>${prM(c,0)}</b>. First-day "pop"?`,(c/o-1)*100,{u:"%",h:HP+" Minus sign if it fell.",abs:.1,s:`${c} ÷ ${o} − 1 = <b>${pr$((c/o-1)*100,1)}%</b>.`});}
],2:[
 ()=>{const old=ri(100,400),nw=ri(10,80);return P(`Before the IPO there are <b>${old}M</b> shares. The IPO sells <b>${nw}M</b> NEW shares. What percent of the company do new investors own?`,nw/(old+nw)*100,{u:"%",h:HP,abs:.1,s:`${nw} ÷ (${old} + ${nw}) = <b>${pr$(nw/(old+nw)*100,1)}%</b>.`});},
 ()=>{const sh=ri(10,60),p=ri(15,60),own=ri(5,30);const total=ri(100,400);return P(`A founder owns <b>${own}%</b> of a company with <b>${total}M</b> shares after the IPO. Shares close at <b>${prM(p,0)}</b> on day one. What is his stake worth?`,own/100*total*p,{u:"$",h:HM,abs:.1,s:`${own}% × ${total}M = ${pr$(own/100*total,1)}M shares × ${p} = <b>$${pr$(own/100*total*p,1)}M</b>.`});}
],3:[
 ()=>{const s=ri(10,60),p=ri(15,60),fee=7;return P(`<b>${s}M</b> shares sold at <b>${prM(p,0)}</b>. The investment banks keep a <b>7%</b> fee. Net money to the company?`,s*p*.93,{u:"$",h:HM+" Two decimals.",abs:.02,s:`Raised = $${s*p}M. × 0.93 = <b>$${pr$(s*p*.93)}M</b>.`});},
 ()=>{const s=ri(10,60),o=ri(15,40),c=o+ri(5,25);return P(`<b>${s}M</b> shares were sold at <b>${prM(o,0)}</b> but closed at <b>${prM(c,0)}</b> on day one. How much "money was left on the table" (extra the company could have raised)?`,s*(c-o),{u:"$",h:HM,abs:.1,s:`${s}M × (${c} − ${o}) = <b>$${s*(c-o)}M</b>. A big pop is great for buyers, but costly for the company.`});}
]};
/* ---------- N11 leverage ---------- */
G.N11={1:[
 ()=>{const eq=rp([20,25,50]),g=ri(5,20);return P(`You buy a <b>$100</b> asset using <b>$${eq}</b> of your own money and <b>$${100-eq}</b> borrowed (no interest, to keep it simple). The asset rises <b>${g}%</b>. What is the return on YOUR money?`,g*100/eq,{u:"%",h:HP,abs:.1,s:`Gain = $${g}. ÷ your $${eq} = <b>${pr$(g*100/eq,1)}%</b>. Leverage multiplied a ${g}% gain by ${100/eq}.`});},
 ()=>MCQ(`Leverage (borrowing to invest) makes…`,["gains bigger and losses smaller","gains AND losses bigger","only losses bigger","no difference"],1,`It's a magnifier both ways. That's why the simulator doesn't allow margin.`)
],2:[
 ()=>{const eq=rp([20,25,40,50]),g=ri(8,20),r=ri(3,7);const debt=100-eq,ret=(g-debt*r/100)/eq*100;return P(`$100 asset: <b>$${eq}</b> yours, <b>$${debt}</b> borrowed at <b>${r}%</b>. The asset gains <b>${g}%</b> in a year. Return on your money after paying interest?`,ret,{u:"%",h:HP,abs:.1,s:`Gain $${g} − interest $${pr$(debt*r/100)} = $${pr$(g-debt*r/100)}. ÷ $${eq} = <b>${pr$(ret,1)}%</b>.`});}
],3:[
 ()=>{const eq=rp([20,25,50]),f=ri(5,20);return P(`Same setup: <b>$${eq}</b> yours, <b>$${100-eq}</b> borrowed. The asset FALLS <b>${f}%</b>. What percent of YOUR money is lost? (ignore interest)`,-f*100/eq,{u:"%",h:"Answer as a percent, one decimal (minus sign).",abs:.1,s:`Loss $${f} ÷ $${eq} = <b>−${pr$(f*100/eq,1)}%</b>.`});},
 ()=>{const eq=rp([10,20,25]);return P(`With <b>$${eq}</b> of your money and <b>$${100-eq}</b> borrowed, how far can the asset fall before your money is completely wiped out?`,eq,{u:"%",h:HP,abs:.05,s:`You lose everything once the loss equals your $${eq}: a <b>${eq}%</b> drop. In 2008, banks with 3% equity were wiped out by small drops.`});}
]};
/* ---------- N12 mergers with shares ---------- */
G.N12={1:[
 ()=>{const pa=ri(40,150),r=rp([0.5,0.75,1.2,1.5,2]),pt=Math.round(pa*r*0.8);return P(`Acquirer stock: <b>${prM(pa,0)}</b>. It offers <b>${r}</b> of its shares for each target share. What is the offer worth per target share?`,pa*r,{u:"$",h:H$,abs:.01,s:`${r} × ${prM(pa,0)} = <b>${prM(pa*r)}</b>.`});},
 ()=>{const t=ri(20,80),pr=ri(15,50);const o=t*(1+pr/100);return P(`Target trades at <b>${prM(t,0)}</b>. The offer is <b>${prM(o)}</b>. What premium is that?`,pr,{u:"%",h:HP,abs:.1,s:`${pr$(o)} ÷ ${t} − 1 = <b>${pr}%</b>.`});}
],2:[
 ()=>{const ts=ri(50,300),r=rp([0.5,0.8,1.2,1.5]);return P(`Target has <b>${ts}M</b> shares. Each gets <b>${r}</b> acquirer shares. How many NEW acquirer shares are issued (millions)?`,ts*r,{u:"",h:"Answer in millions, one decimal.",abs:.06,s:`${ts} × ${r} = <b>${pr$(ts*r,1)}M</b>.`});},
 ()=>{const as=ri(200,800),ts=ri(50,300),r=rp([0.5,0.8,1.2]);const n=ts*r;return P(`Acquirer has <b>${as}M</b> shares and issues <b>${pr$(n,1)}M</b> new ones to target holders. What percent of the combined company do former target holders own?`,n/(as+n)*100,{u:"%",h:HP,abs:.1,s:`${pr$(n,1)} ÷ (${as} + ${pr$(n,1)}) = <b>${pr$(n/(as+n)*100,1)}%</b>.`});}
],3:[
 ()=>{const na=ri(200,800),sa=ri(100,400),nt=ri(30,200),n=ri(20,120);const e0=na/sa,e1=(na+nt)/(sa+n);return P(`Acquirer: net income <b>$${na}M</b>, <b>${sa}M</b> shares. Target: net income <b>$${nt}M</b>. Acquirer issues <b>${n}M</b> new shares to buy it. Combined EPS?`,e1,{u:"$",h:H$,abs:.01,s:`(${na} + ${nt}) ÷ (${sa} + ${n}) = <b>${prM(e1)}</b> (before: ${prM(e0)}). ${e1>e0?"Accretive: EPS goes up.":"Dilutive: EPS goes down."}`});}
]};
/* ---------- N13 merger arbitrage ---------- */
G.N13={1:[
 ()=>{const o=ri(30,100),c=o-ri(1,6);return P(`A buyout offers <b>${prM(o,0)}</b> per share in cash. The target now trades at <b>${prM(c,0)}</b>. What is the "spread" in percent?`,(o/c-1)*100,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`${o} ÷ ${c} − 1 = <b>${pr$((o/c-1)*100)}%</b>.`});},
 ()=>MCQ(`Why does a target's stock usually trade a little BELOW the offer price?`,["Investors don't know the price","There's a chance the deal falls apart, and money is tied up until it closes","The offer is always lowered","Brokers charge more"],1,`The gap pays investors for the risk the deal fails and for waiting.`)
],2:[
 ()=>{const pre=ri(20,60),o=pre+ri(8,25),p=ri(70,95);const ev=p/100*o+(1-p/100)*pre;return P(`Before the deal the stock was <b>${prM(pre,0)}</b>. Offer: <b>${prM(o,0)}</b>. If the deal fails, it falls back to ${prM(pre,0)}. With a <b>${p}%</b> chance of success, what is the stock's expected value?`,ev,{u:"$",h:H$,abs:.02,s:`${p}% × ${o} + ${100-p}% × ${pre} = <b>${prM(ev)}</b>.`});}
],3:[
 ()=>{const pre=ri(20,60),o=pre+ri(8,25),c=pre+Math.round((o-pre)*(ri(60,95)/100));const pr=(c-pre)/(o-pre)*100;return P(`Pre-deal <b>${prM(pre,0)}</b>, offer <b>${prM(o,0)}</b>, now trading at <b>${prM(c,0)}</b>. What chance of success is the market pricing in?`,pr,{u:"%",h:HP,abs:.15,s:`(${c} − ${pre}) ÷ (${o} − ${pre}) = <b>${pr$(pr,1)}%</b>.`});},
 ()=>{const o=ri(40,100),c=o-ri(1,4),m=rp([3,4,6]);const r=(o/c-1)*100,a=(Math.pow(o/c,12/m)-1)*100;return P(`Buy at <b>${prM(c,0)}</b>, receive <b>${prM(o,0)}</b> when the deal closes in <b>${m} months</b>. What's the ANNUALIZED return (compounded)?`,a,{u:"%",h:HP,abs:.2,s:`Return = ${pr$(r)}% in ${m} months. Annualized: (${pr$(o/c,4)})<sup>12/${m}</sup> − 1 = <b>${pr$(a,1)}%</b>.`});}
]};
/* ---------- N14 LBOs ---------- */
G.N14={1:[
 ()=>{const p=ri(100,900,10),d=rp([50,60,70,80]);return P(`A private-equity firm buys a company for <b>$${p}M</b>, borrowing <b>${d}%</b> of the price. How much of its OWN money does it put in?`,p*(100-d)/100,{u:"$",h:HM,abs:.1,s:`${100-d}% × ${p} = <b>$${pr$(p*(100-d)/100,1)}M</b>.`});},
 ()=>MCQ(`In a leveraged buyout, who ends up responsible for repaying the borrowed money?`,["The private-equity firm's partners personally","The bought company, out of its own cash flow","The government","The old shareholders"],1,`The debt is put on the company itself. Its profits pay it down, which is risky if business slows.`)
],2:[
 ()=>{const p=ri(200,800,10),d=0.7,eq=p*.3,sell=Math.round(p*rp([1.2,1.4,1.6])),left=Math.round(p*d*rp([.4,.5,.6]));const v=sell-left;return P(`Bought for <b>$${p}M</b> with <b>$${pr$(eq,0)}M</b> of equity. Five years later it's sold for <b>$${sell}M</b>, and <b>$${left}M</b> of debt is still owed. What is the equity worth now?`,v,{u:"$",h:HM,abs:.1,s:`${sell} − ${left} = <b>$${v}M</b>.`});},
 ()=>{const eq=ri(100,300),v=eq*rp([2,2.5,3,4]);return P(`Equity invested <b>$${eq}M</b>, equity value at sale <b>$${v}M</b>. Multiple of money (MOIC)?`,v/eq,{u:"x",h:"Answer as a number, one decimal.",abs:.05,s:`${v} ÷ ${eq} = <b>${pr$(v/eq,1)}×</b>.`});}
],3:[
 ()=>{const m=rp([2,2.5,3,4]),n=rp([3,4,5,6]);const irr=(Math.pow(m,1/n)-1)*100;return P(`An LBO returns <b>${m}×</b> the equity in <b>${n} years</b>. What is the yearly return (IRR)?`,irr,{u:"%",h:HP,abs:.15,s:`${m}<sup>1/${n}</sup> − 1 = <b>${pr$(irr,1)}%</b> a year.`});},
 ()=>{const p=500,eq=150,sell=rp([450,500,550]),left=rp([250,300]);const v=sell-left;return P(`Bought for <b>$500M</b> (<b>$150M</b> equity + $350M debt). The business does NOT grow: sold for <b>$${sell}M</b>, but debt was paid down to <b>$${left}M</b> from cash flow. Equity multiple?`,v/eq,{u:"x",h:HX,abs:.02,s:`Equity = ${sell} − ${left} = $${v}M. ÷ 150 = <b>${pr$(v/eq)}×</b>. Paying down debt alone made money for the owners.`});}
]};
/* ---------- N15 Chapter 7 ---------- */
G.N15={1:[
 ()=>{const a=ri(50,200),s=ri(20,a-10);return P(`A bankrupt company sells everything for <b>$${a}M</b>. Secured lenders (paid first) are owed <b>$${s}M</b>. How much is left after them?`,a-s,{u:"$",h:HM,abs:.1,s:`${a} − ${s} = <b>$${a-s}M</b>.`});},
 ()=>MCQ(`In a liquidation, who gets paid LAST?`,["Secured lenders","Bondholders","Suppliers","Shareholders"],3,`Shareholders own what is left after EVERY creditor. In most bankruptcies that is nothing.`)
],2:[
 ()=>{const a=ri(80,200),s=ri(20,60),u=ri(a-s+10,a-s+120);const left=a-s,rec=left/u*100;return P(`Assets sold for <b>$${a}M</b>. Secured debt <b>$${s}M</b>. Unsecured debt <b>$${u}M</b>. What percent of their money do unsecured creditors get back?`,rec,{u:"%",h:HP,abs:.1,s:`Left after secured: ${a} − ${s} = ${left}. ${left} ÷ ${u} = <b>${pr$(rec,1)}%</b>. Shareholders get $0.`});}
],3:[
 ()=>{const a=ri(150,300),s=ri(30,80),u=ri(40,100),sh=ri(10,50);const eq=Math.max(0,a-s-u);return P(`Assets <b>$${a}M</b>, secured debt <b>$${s}M</b>, unsecured debt <b>$${u}M</b>, <b>${sh}M</b> shares. If everything is paid in order, how much does each SHARE receive?`,eq/sh,{u:"$",h:H$,abs:.01,s:`${a} − ${s} − ${u} = $${eq}M left. ÷ ${sh}M shares = <b>${prM(eq/sh)}</b> a share.`});},
 ()=>{const a=ri(80,160),s=ri(20,50),u=ri(a-s+20,a-s+100);const c=(a-s)/u*100;return P(`A $1,000 unsecured bond. Assets <b>$${a}M</b>, secured debt <b>$${s}M</b>, unsecured debt <b>$${u}M</b>. How many dollars does the bondholder recover?`,c*10,{u:"$",h:H$,abs:.05,s:`Recovery = (${a} − ${s}) ÷ ${u} = ${pr$(c,2)}%. × $1,000 = <b>${prM(c*10)}</b>.`});}
]};
/* ---------- N16 Chapter 11 ---------- */
G.N16={1:[
 ()=>MCQ(`What is the main goal of Chapter 11 bankruptcy?`,["Close the company and sell everything","Keep the business running while it reorganizes its debts","Pay shareholders first","Avoid all taxes"],1,`Chapter 11 lets a company survive by restructuring. Chapter 7 shuts it down.`),
 ()=>{const d=ri(200,900,10),c=ri(30,70);return P(`A company owes <b>$${d}M</b>. In Chapter 11, bondholders agree to swap <b>${c}%</b> of that debt for shares. How much debt remains?`,d*(100-c)/100,{u:"$",h:HM,abs:.1,s:`${100-c}% × ${d} = <b>$${pr$(d*(100-c)/100,1)}M</b>.`});}
],2:[
 ()=>{const d=ri(200,900,10),c=ri(30,70),r=ri(6,12);return P(`<b>$${pr$(d*c/100,1)}M</b> of debt paying <b>${r}%</b> interest is turned into shares. How much yearly interest does the company save?`,d*c/100*r/100,{u:"$",h:HM+" Two decimals.",abs:.02,s:`${pr$(d*c/100,1)} × ${r}% = <b>$${pr$(d*c/100*r/100)}M</b> a year.`});}
],3:[
 ()=>{const old=ri(50,200),nw=old*rp([3,4,9]);return P(`Old shareholders own <b>${old}M</b> shares. In the reorganization, <b>${nw}M</b> new shares go to bondholders. What percent do OLD shareholders own after?`,old/(old+nw)*100,{u:"%",h:HP,abs:.1,s:`${old} ÷ (${old} + ${nw}) = <b>${pr$(old/(old+nw)*100,1)}%</b>. Old owners are usually nearly wiped out.`});},
 ()=>{const v=ri(200,800,10),p=ri(60,95);return P(`After Chapter 11 the company's equity is worth <b>$${v}M</b>, and bondholders received <b>${p}%</b> of the new shares for their bonds. What is their stake worth?`,v*p/100,{u:"$",h:HM,abs:.1,s:`${p}% × ${v} = <b>$${pr$(v*p/100,1)}M</b>.`});}
]};
/* ---------- N17 bond prices deeper (zero-coupon) ---------- */
G.N17={1:[
 ()=>{const n=ri(1,10),r=ri(2,8);return P(`A zero-coupon bond pays <b>$1,000</b> in <b>${n} years</b> and nothing before. Market rate <b>${r}%</b>. Price today?`,1000/Math.pow(1+r/100,n),{u:"$",h:H$,abs:.02,s:`$1,000 ÷ ${(1+r/100).toFixed(2)}<sup>${n}</sup> = <b>${prM(1000/Math.pow(1+r/100,n))}</b>.`});},
 ()=>{const o=shuf([2,10,30]);return MCQ(`Rates rise 1 point. Which bond's price falls the MOST?`,o.map(y=>`${y}-year bond`),o.indexOf(30),`The longer you're locked in at the old rate, the more the price must fall.`);}
],2:[
 ()=>{const n=rp([5,10,20,30]),r1=ri(3,5),r2=r1+1;const p1=1000/Math.pow(1+r1/100,n),p2=1000/Math.pow(1+r2/100,n);return P(`A <b>${n}-year</b> zero-coupon bond. Rates rise from <b>${r1}%</b> to <b>${r2}%</b>. Percent change in price?`,(p2/p1-1)*100,{u:"%",h:"Answer as a percent, one decimal (minus sign).",abs:.1,s:`${prM(p1)} → ${prM(p2)}: <b>${pr$((p2/p1-1)*100,1)}%</b>.`});}
],3:[
 ()=>{const F=1000,c=ri(3,8),n=ri(5,15),P0=ri(850,1100,5);const y=(10*c+(F-P0)/n)/((F+P0)/2)*100;return P(`A $1,000 bond, <b>${c}%</b> coupon, <b>${n} years</b> left, price <b>${prM(P0,0)}</b>. Approximate yield to maturity = (coupon + (1000 − price) ÷ years) ÷ ((1000 + price) ÷ 2).`,y,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(${10*c} + ${pr$((F-P0)/n)}) ÷ ${pr$((F+P0)/2)} = <b>${pr$(y)}%</b>.`});},
 ()=>{const n=rp([10,20,30]),r=ri(3,6);const p=1000/Math.pow(1+r/100,n);return P(`You pay <b>${prM(p)}</b> for a zero-coupon bond that pays <b>$1,000</b> in <b>${n} years</b>. What yearly return is that?`,r,{u:"%",h:HP,abs:.05,s:`(1000 ÷ ${pr$(p)})<sup>1/${n}</sup> − 1 = <b>${r}%</b>.`});}
]};
/* ---------- N18 Treasuries ---------- */
G.N18={1:[
 ()=>{const p=ri(9500,9900,10);return P(`A 1-year Treasury bill pays <b>$10,000</b> at maturity and costs <b>${prM(p,0)}</b> today. What is its yield?`,(10000/p-1)*100,{u:"%",h:"Answer as a percent, two decimals.",abs:.01,s:`10,000 ÷ ${p} − 1 = <b>${pr$((10000/p-1)*100)}%</b>.`});},
 ()=>MCQ(`Why are US Treasury bonds considered the safest bonds?`,["They never change price","They are backed by the US government, which can tax and print dollars","They pay the highest interest","They are insured by banks"],1,`Default risk is seen as near zero, so other bonds are priced as Treasuries + extra.`)
],2:[
 ()=>{const t=ri(30,50)/10,s=ri(50,400);return P(`A 10-year Treasury yields <b>${pr$(t,1)}%</b>. A company's 10-year bond yields <b>${pr$(t+s/100,2)}%</b>. What is the credit spread in <b>basis points</b>? (1% = 100 bps)`,s,{u:"",h:"Answer in basis points.",abs:.5,s:`${pr$(t+s/100,2)} − ${pr$(t,1)} = ${pr$(s/100,2)}% = <b>${s} bps</b>.`});},
 ()=>{const y=ri(30,55)/10;return P(`A 1-year T-bill must yield <b>${pr$(y,1)}%</b>. What price should a <b>$10,000</b> bill sell for?`,10000/(1+y/100),{u:"$",h:H$,abs:.02,s:`10,000 ÷ ${(1+y/100).toFixed(3)} = <b>${prM(10000/(1+y/100))}</b>.`});}
],3:[
 ()=>{const t=ri(35,50)/10,i=ri(20,40)/10;return P(`10-year Treasury yield <b>${pr$(t,1)}%</b>, expected inflation <b>${pr$(i,1)}%</b>. Approximate REAL yield?`,t-i,{u:"%",h:"Answer as a percent, one decimal.",abs:.05,s:`${pr$(t,1)} − ${pr$(i,1)} = <b>${pr$(t-i,1)}%</b>.`});},
 ()=>{const s1=ri(80,150),s2=s1+ri(150,400);return MCQ(`A company's bond spread jumps from <b>${s1}</b> to <b>${s2}</b> basis points. What are investors signaling?`,["The company looks safer","Investors see more risk the company won't pay","Treasury rates fell","Nothing"],1,`A wider spread means investors demand more extra yield, so they see more default risk.`);}
]};
/* ---------- N19 yield curve ---------- */
G.N19={1:[
 ()=>{const a=ri(30,50)/10,b=ri(30,55)/10;const bp=Math.round((b-a)*100);return P(`2-year yield <b>${pr$(a,1)}%</b>, 10-year yield <b>${pr$(b,1)}%</b>. What is the 10y − 2y spread in basis points? (negative = inverted)`,bp,{u:"",h:"Answer in basis points (minus sign if negative).",abs:.5,s:`${pr$(b,1)} − ${pr$(a,1)} = ${pr$(b-a,2)}% = <b>${bp} bps</b>. ${bp<0?"Inverted!":"Normal (upward)."}`});},
 ()=>MCQ(`Normally, a 10-year loan pays MORE interest than a 1-year loan because…`,["the government says so","lenders want extra pay for tying up money longer and facing more uncertainty","short loans are illegal","inflation is zero"],1,`Longer = more risk (inflation, rate changes), so lenders demand more.`)
],2:[
 ()=>{const r1=ri(30,50)/10,r2=r1+ri(-5,10)/10;const f=(Math.pow(1+r2/100,2)/(1+r1/100)-1)*100;return P(`1-year rate <b>${pr$(r1,1)}%</b>, 2-year rate <b>${pr$(r2,1)}%</b> per year. What 1-year rate does the market expect ONE YEAR from now? (forward rate = (1+r₂)² ÷ (1+r₁) − 1)`,f,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(${(1+r2/100).toFixed(3)})² ÷ ${(1+r1/100).toFixed(3)} − 1 = <b>${pr$(f)}%</b>.`});}
],3:[
 ()=>{const y=[ri(40,55)/10,ri(35,50)/10,ri(30,45)/10];return MCQ(`Yields: 1-year <b>${pr$(y[0],1)}%</b>, 5-year <b>${pr$(y[1],1)}%</b>, 10-year <b>${pr$(y[2],1)}%</b>. What does this shape suggest?`,["Investors expect rates to fall, often a sign of slowdown ahead","A booming economy with rising rates","Nothing at all","Bonds are free"],y[0]>y[2]?0:1,`${y[0]>y[2]?"Short rates above long rates = inverted curve: markets expect cuts.":"Long rates above short = normal curve: growth and rising rates expected."}`);},
 ()=>{const r1=ri(40,55)/10,r2=r1-ri(5,15)/10;const f=(Math.pow(1+r2/100,2)/(1+r1/100)-1)*100;return P(`Inverted: 1-year <b>${pr$(r1,1)}%</b>, 2-year <b>${pr$(r2,1)}%</b>. What 1-year rate is implied for next year?`,f,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(${(1+r2/100).toFixed(3)})² ÷ ${(1+r1/100).toFixed(3)} − 1 = <b>${pr$(f)}%</b>, below today's ${pr$(r1,1)}%. The market expects rate cuts.`});}
]};
/* ---------- N20 CPI & real returns ---------- */
G.N20={1:[
 ()=>{const c1=ri(280,320),c2=c1+ri(3,20);return P(`The Consumer Price Index went from <b>${c1}</b> to <b>${c2}</b> in a year. Inflation rate?`,(c2/c1-1)*100,{u:"%",h:HP,abs:.05,s:`${c2} ÷ ${c1} − 1 = <b>${pr$((c2/c1-1)*100,1)}%</b>.`});},
 ()=>MCQ(`Moderate inflation in a growing economy usually comes with…`,["rising wages and spending","falling prices","zero growth","a stock crash every year"],0,`When demand is healthy, prices and wages both tend to rise gently.`)
],2:[
 ()=>{const c1=ri(200,260),c2=ri(290,320),w=ri(40,80)*1000;return P(`A salary was <b>${prM(w,0)}</b> when CPI was <b>${c1}</b>. CPI is now <b>${c2}</b>. What salary today has the same buying power?`,w*c2/c1,{u:"$",h:H$0,abs:1,s:`${prM(w,0)} × ${c2} ÷ ${c1} = <b>${prM(w*c2/c1,0)}</b>.`});}
],3:[
 ()=>{const c1=ri(200,240),c2=ri(280,320),n=rp([5,8,10]);const a=(Math.pow(c2/c1,1/n)-1)*100;return P(`CPI rose from <b>${c1}</b> to <b>${c2}</b> over <b>${n} years</b>. Average yearly inflation?`,a,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(${c2} ÷ ${c1})<sup>1/${n}</sup> − 1 = <b>${pr$(a)}%</b>.`});},
 ()=>{const r=ri(5,12),i=ri(2,6),n=rp([10,20,30]),p=10000;const real=p*Math.pow((1+r/100)/(1+i/100),n);return P(`<b>$10,000</b> grows <b>${r}%</b> a year for <b>${n} years</b>; inflation is <b>${i}%</b>. What is it worth in TODAY's dollars?`,real,{u:"$",h:H$0,t:.005,abs:5,s:`$10,000 × (${(1+r/100).toFixed(2)} ÷ ${(1+i/100).toFixed(2)})<sup>${n}</sup> = <b>${prM(real,0)}</b> (nominal: ${prM(p*Math.pow(1+r/100,n),0)}).`});}
]};
/* ---------- N21 GDP ---------- */
G.N21={1:[
 ()=>{const a=[ri(2,10),ri(50,200)],b=[ri(10,40),ri(20,80)];return P(`A tiny economy makes <b>${a[1]}</b> pizzas at <b>${prM(a[0],0)}</b> and <b>${b[1]}</b> shirts at <b>${prM(b[0],0)}</b>. Nominal GDP?`,a[0]*a[1]+b[0]*b[1],{u:"$",h:H$0,abs:.5,s:`${a[1]} × ${a[0]} + ${b[1]} × ${b[0]} = <b>${prM(a[0]*a[1]+b[0]*b[1],0)}</b>.`});},
 ()=>MCQ(`Why do economists use REAL GDP instead of nominal GDP to measure growth?`,["Real GDP is bigger","Real GDP removes the effect of price changes, so it measures how much MORE stuff was made","Nominal GDP is illegal","They are always equal"],1,`Nominal GDP can rise just because prices rose. Real GDP holds prices constant.`)
],2:[
 ()=>{const g1=ri(18,26)*1000,g2=g1*(1+ri(2,7)/100);return P(`Real GDP rose from <b>$${g1.toLocaleString()}B</b> to <b>$${Math.round(g2).toLocaleString()}B</b>. Growth rate?`,(Math.round(g2)/g1-1)*100,{u:"%",h:HP,abs:.05,s:`${Math.round(g2)} ÷ ${g1} − 1 = <b>${pr$((Math.round(g2)/g1-1)*100,1)}%</b>.`});}
],3:[
 ()=>{const q1=ri(100,200),q2=q1+ri(5,30),p1=ri(5,10),p2=p1+ri(1,4);const ng=(q2*p2/(q1*p1)-1)*100,rg=(q2/q1-1)*100;return P(`Year 1: <b>${q1}</b> units at <b>${prM(p1,0)}</b>. Year 2: <b>${q2}</b> units at <b>${prM(p2,0)}</b>. Using Year 1 prices, what is REAL GDP growth?`,rg,{u:"%",h:HP,abs:.1,s:`Real: ${q2} × ${p1} vs ${q1} × ${p1} → <b>${pr$(rg,1)}%</b>. (Nominal growth looks like ${pr$(ng,1)}% because prices rose.)`});},
 ()=>{const n=ri(4,8),i=ri(2,5);return P(`Nominal GDP grew <b>${n}%</b> and prices rose <b>${i}%</b>. Approximately how much did REAL GDP grow?`,n-i,{u:"%",h:HP,abs:.05,s:`${n} − ${i} = <b>${n-i}%</b>.`});}
]};
/* ---------- N22 unemployment ---------- */
G.N22={1:[
 ()=>{const e=ri(140,170),u=ri(4,12);return P(`<b>${e}M</b> people are employed and <b>${u}M</b> are unemployed (looking for work). Unemployment rate?`,u/(e+u)*100,{u:"%",h:HP,abs:.05,s:`Labor force = ${e} + ${u} = ${e+u}. ${u} ÷ ${e+u} = <b>${pr$(u/(e+u)*100,1)}%</b>.`});},
 ()=>MCQ(`Someone who stopped looking for work is counted as…`,["unemployed","employed","not in the labor force","retired by law"],2,`Only people actively looking count as unemployed. Discouraged workers drop out of the labor force, which can make the rate look better than reality.`)
],2:[
 ()=>{const lf=ri(160,175),pop=ri(260,270);return P(`Labor force <b>${lf}M</b>, working-age population <b>${pop}M</b>. Labor force participation rate?`,lf/pop*100,{u:"%",h:HP,abs:.05,s:`${lf} ÷ ${pop} = <b>${pr$(lf/pop*100,1)}%</b>.`});}
],3:[
 ()=>{const e=ri(150,160),u=ri(6,10),d=ri(1,3);const r1=u/(e+u)*100,r2=(u-d)/(e+u-d)*100;return P(`<b>${e}M</b> employed, <b>${u}M</b> unemployed. Then <b>${d}M</b> unemployed people give up looking (leave the labor force). New unemployment rate?`,r2,{u:"%",h:"Answer as a percent, two decimals.",abs:.02,s:`(${u} − ${d}) ÷ (${e} + ${u} − ${d}) = <b>${pr$(r2)}%</b>, down from ${pr$(r1)}%, but no one found a job!`});},
 ()=>MCQ(`When unemployment rises sharply, which companies' sales usually suffer MOST?`,["Sellers of luxury goods and big purchases (cars, vacations)","Sellers of basic groceries and medicine","Electric utilities","All equally"],0,`People cut optional spending first. Basics hold up better.`)
]};
/* ---------- N23 demand ---------- */
G.N23={1:[
 ()=>{const a=ri(80,200),b=ri(2,6),p=ri(5,Math.floor(a/b)-5);return P(`Demand for sneakers: Q = ${a} − ${b}P (P in dollars). How many are demanded at <b>${prM(p,0)}</b>?`,a-b*p,{u:"",h:"Answer as a number.",abs:.01,s:`${a} − ${b} × ${p} = <b>${a-b*p}</b>.`});},
 ()=>MCQ(`Incomes rise and people buy LESS of a product. That product is…`,["a normal good","an inferior good","a luxury good","illegal"],1,`Inferior goods (like the cheapest instant noodles) are bought less when people can afford better.`)
],2:[
 ()=>{const a=ri(100,300),b=ri(2,8),q=ri(20,a-20);return P(`Demand: Q = ${a} − ${b}P. What price sells exactly <b>${q}</b> units?`,(a-q)/b,{u:"$",h:H$,abs:.01,s:`${q} = ${a} − ${b}P → P = (${a} − ${q}) ÷ ${b} = <b>${prM((a-q)/b)}</b>.`});},
 ()=>{const a=ri(100,300),b=ri(2,8),p=ri(5,Math.floor(a/b)-5);return P(`Demand: Q = ${a} − ${b}P. What is total revenue at <b>${prM(p,0)}</b>?`,p*(a-b*p),{u:"$",h:H$0,abs:.5,s:`Q = ${a-b*p}. Revenue = ${p} × ${a-b*p} = <b>${prM(p*(a-b*p),0)}</b>.`});}
],3:[
 ()=>{const a=ri(100,300),b=ri(2,8);const p=a/(2*b);return P(`Demand: Q = ${a} − ${b}P. Which price brings in the MOST revenue? (Revenue is maximized at P = a ÷ (2b).)`,p,{u:"$",h:H$,abs:.01,s:`${a} ÷ (2 × ${b}) = <b>${prM(p)}</b>, selling ${pr$(a-b*p,1)} units for revenue of ${prM(p*(a-b*p))}.`});}
]};
/* ---------- N24 supply ---------- */
G.N24={1:[
 ()=>{const c=ri(0,30),d=ri(2,8),p=ri(5,40);return P(`Supply: Q = ${c} + ${d}P. How many units do sellers offer at <b>${prM(p,0)}</b>?`,c+d*p,{u:"",h:"Answer as a number.",abs:.01,s:`${c} + ${d} × ${p} = <b>${c+d*p}</b>.`});},
 ()=>{const o=shuf(["The cost of a key ingredient rises","A new factory technology cuts costs","The government gives producers a subsidy","More companies enter the market"]);return MCQ(`Which of these REDUCES supply (shifts it left)?`,o,o.indexOf("The cost of a key ingredient rises"),`Higher costs make producing less profitable, so less is supplied at every price.`);}
],2:[
 ()=>{const c=ri(0,30),d=ri(2,8),q=ri(40,200);return P(`Supply: Q = ${c} + ${d}P. What price is needed for sellers to offer <b>${q}</b> units?`,(q-c)/d,{u:"$",h:H$,abs:.01,s:`P = (${q} − ${c}) ÷ ${d} = <b>${prM((q-c)/d)}</b>.`});}
],3:[
 ()=>MCQ(`A drought destroys half the coffee crop. Coffee company stocks that BUY beans will likely…`,["rise, because coffee prices rise","fall, because their costs rise and margins shrink","not move","double"],1,`Lower supply → higher bean prices → higher costs for coffee shops and roasters.`),
 ()=>{const c=ri(10,30),d=ri(2,6),s=ri(10,40),p=ri(10,30);return P(`Supply: Q = ${c} + ${d}P. A new machine lets producers make <b>${s}</b> MORE units at every price. How many are supplied at <b>${prM(p,0)}</b> now?`,c+s+d*p,{u:"",h:"Answer as a number.",abs:.01,s:`New supply: Q = ${c+s} + ${d}P → ${c+s} + ${d} × ${p} = <b>${c+s+d*p}</b>.`});}
]};
/* ---------- N25 equilibrium ---------- */
G.N25={1:[
 ()=>{const b=ri(2,6),d=ri(2,6),p=ri(10,40),c=ri(0,20),a=c+(b+d)*p;return P(`Demand: Q = ${a} − ${b}P. Supply: Q = ${c} + ${d}P. What is the equilibrium price?`,p,{u:"$",h:H$,abs:.01,s:`Set equal: ${a} − ${b}P = ${c} + ${d}P → ${a-c} = ${b+d}P → P = <b>${prM(p)}</b>.`});},
 ()=>MCQ(`If the price is set ABOVE equilibrium, what happens?`,["A shortage","A surplus (unsold goods)","Nothing","Demand rises"],1,`Higher price → buyers want less, sellers offer more → leftover goods.`)
],2:[
 ()=>{const b=ri(2,6),d=ri(2,6),p=ri(10,40),c=ri(0,20),a=c+(b+d)*p;return P(`Demand: Q = ${a} − ${b}P. Supply: Q = ${c} + ${d}P. What is the equilibrium QUANTITY?`,c+d*p,{u:"",h:"Answer as a number.",abs:.01,s:`P = ${p}. Q = ${c} + ${d} × ${p} = <b>${c+d*p}</b>.`});},
 ()=>{const b=ri(2,6),d=ri(2,6),p=ri(15,40),c=ri(0,20),a=c+(b+d)*p,cap=p-ri(3,8);return P(`Demand: Q = ${a} − ${b}P. Supply: Q = ${c} + ${d}P. The government caps the price at <b>${prM(cap,0)}</b>. How big is the shortage?`,(a-b*cap)-(c+d*cap),{u:"",h:"Answer as a number of units.",abs:.01,s:`Demanded: ${a-b*cap}. Supplied: ${c+d*cap}. Shortage = <b>${(a-b*cap)-(c+d*cap)}</b>.`});}
],3:[
 ()=>{const b=ri(2,6),d=ri(2,6),p=ri(15,40),c=ri(0,20),a=c+(b+d)*p,s=ri(10,40);const p2=(a+s-c)/(b+d);return P(`Demand: Q = ${a} − ${b}P. Supply: Q = ${c} + ${d}P. A hot trend adds <b>${s}</b> to demand at every price. New equilibrium price?`,p2,{u:"$",h:H$,abs:.01,s:`${a+s} − ${b}P = ${c} + ${d}P → P = ${a+s-c} ÷ ${b+d} = <b>${prM(p2)}</b> (was ${prM(p)}).`});},
 ()=>MCQ(`In the short run, people can't quickly change how much gasoline they use. If oil supply drops a little, prices will…`,["barely move","jump a lot","fall","stay exactly the same"],1,`When demand can't adjust, a small supply cut causes a big price change. That's why oil prices swing so hard.`)
]};
/* ---------- N26 elasticity ---------- */
G.N26={1:[
 ()=>{const q1=ri(80,200),q2=q1-ri(5,40),p1=ri(5,20),p2=p1+ri(1,5);const e=((q2-q1)/((q1+q2)/2))/((p2-p1)/((p1+p2)/2));return P(`Price rises from <b>${prM(p1,0)}</b> to <b>${prM(p2,0)}</b>, quantity falls from <b>${q1}</b> to <b>${q2}</b>. Price elasticity of demand (midpoint method)? Give the absolute value.`,Math.abs(e),{u:"",h:"Answer as a number, two decimals.",abs:.01,t:.01,s:`%ΔQ = ${q2-q1} ÷ ${(q1+q2)/2} = ${pr$((q2-q1)/((q1+q2)/2)*100)}%. %ΔP = ${p2-p1} ÷ ${(p1+p2)/2} = ${pr$((p2-p1)/((p1+p2)/2)*100)}%. Elasticity = <b>${pr$(Math.abs(e))}</b>.`});},
 ()=>MCQ(`An elasticity of 0.3 means demand is…`,["elastic (very price-sensitive)","inelastic (not very price-sensitive)","perfectly elastic","illegal"],1,`Below 1 = inelastic: customers keep buying even if the price rises.`)
],2:[
 ()=>{const o=shuf(["Insulin","A specific brand of candy bar","Gasoline (in the short run)","Table salt"]);return MCQ(`Which has the MOST elastic demand (customers switch easily)?`,o,o.indexOf("A specific brand of candy bar"),`Many close substitutes = elastic. If one candy bar costs more, people grab another.`);},
 ()=>{const e=rp([0.3,0.5,2,3]),r=ri(5,20);const qc=-e*r;return P(`Demand elasticity is <b>${e}</b>. A company raises its price <b>${r}%</b>. Roughly by what percent does quantity sold change?`,qc,{u:"%",h:"Answer as a percent, one decimal (minus sign).",abs:.1,s:`−${e} × ${r}% = <b>${pr$(qc,1)}%</b>.`});}
],3:[
 ()=>{const e=rp([0.3,0.5,2,3]),r=ri(5,20);const rev=((1+r/100)*(1-e*r/100)-1)*100;return P(`Elasticity <b>${e}</b>, price raised <b>${r}%</b>. Using (1 + price change) × (1 + quantity change) − 1, what happens to REVENUE?`,rev,{u:"%",h:"Answer as a percent, one decimal (minus sign if it falls).",abs:.15,s:`Quantity change ≈ −${pr$(e*r,1)}%. (1 + ${r/100}) × (1 − ${pr$(e*r/100,3)}) − 1 = <b>${pr$(rev,1)}%</b>. ${e<1?"Inelastic: raising prices INCREASES revenue. That's pricing power.":"Elastic: raising prices LOSES revenue."}`});},
 ()=>MCQ(`Warren Buffett loves companies with "pricing power." In elasticity terms that means…`,["demand is elastic","demand is inelastic, so it can raise prices without losing many customers","it has no customers","it sells at a loss"],1,`Inelastic demand lets a company pass on higher costs, protecting profits from inflation.`)
]};
/* ---------- N27 comparative advantage ---------- */
G.N27={1:[
 ()=>{const a=ri(2,10),b=ri(2,10);return P(`In one day, Yossi can make <b>${a*2}</b> chairs OR <b>${b*2}</b> tables. What is his opportunity cost of making ONE table, in chairs?`,a/b,{u:"",h:"Answer as a number, two decimals.",abs:.01,s:`Giving up ${a*2} chairs for ${b*2} tables → ${a*2} ÷ ${b*2} = <b>${pr$(a/b)}</b> chairs per table.`});},
 ()=>MCQ(`Comparative advantage means producing something at a lower…`,["price","opportunity cost","speed","quality"],1,`Even someone worse at EVERYTHING can have a comparative advantage in the thing he gives up the least to make.`)
],2:[
 ()=>{let a1=ri(4,12),a2=ri(4,12),b1=ri(2,10),b2=ri(2,10);while(a1/a2===b1/b2){b2=ri(2,10);}const ca=(a2/a1)<(b2/b1)?0:1;return MCQ(`Per day: Dovid makes <b>${a1}</b> loaves or <b>${a2}</b> cakes. Moshe makes <b>${b1}</b> loaves or <b>${b2}</b> cakes. Who should specialize in CAKES?`,["Dovid","Moshe"],ca,`Cost of 1 cake: Dovid gives up ${pr$(a1/a2)} loaves, Moshe gives up ${pr$(b1/b2)}. ${["Dovid","Moshe"][ca]} gives up less, so he should make cakes.`);}
],3:[
 ()=>{const a=ri(20,40),b=ri(5,15);return P(`Country A makes <b>${a}</b> computers or <b>${b}</b> tons of wheat with the same resources. Country B makes <b>${Math.round(a/2)}</b> computers or <b>${b*2}</b> tons of wheat. Country A's opportunity cost of 1 ton of wheat, in computers?`,a/b,{u:"",h:"Answer as a number, two decimals.",abs:.01,s:`${a} ÷ ${b} = <b>${pr$(a/b)}</b> computers. (B's is ${pr$(Math.round(a/2)/(b*2))}, so B should grow the wheat.)`});},
 ()=>MCQ(`Why does trade based on comparative advantage help BOTH countries?`,["One country always loses","Each specializes in what it gives up least to make, so total output rises and both can have more","Trade only helps the bigger country","It doesn't"],1,`Specialization makes the whole pie bigger.`)
]};
/* ---------- N28 currency ---------- */
G.N28={1:[
 ()=>{const r=ri(85,98)/100,u=ri(100,2000,50);return P(`1 US dollar = <b>${r.toFixed(2)}</b> euros. How many euros do you get for <b>${prM(u,0)}</b>?`,u*r,{u:"",h:"Answer in euros, two decimals.",abs:.01,s:`${u} × ${r.toFixed(2)} = <b>€${pr$(u*r)}</b>.`});},
 ()=>{const r=ri(140,160),y=ri(1000,20000,500);return P(`1 US dollar = <b>${r}</b> Japanese yen. A gadget costs <b>¥${y.toLocaleString()}</b>. Price in dollars?`,y/r,{u:"$",h:H$,abs:.01,s:`${y} ÷ ${r} = <b>${prM(y/r)}</b>.`});}
],2:[
 ()=>{const r1=ri(140,150),r2=r1+ri(5,15);return P(`The dollar goes from buying <b>${r1}</b> yen to <b>${r2}</b> yen. By what percent did the dollar strengthen against the yen?`,(r2/r1-1)*100,{u:"%",h:HP,abs:.05,s:`${r2} ÷ ${r1} − 1 = <b>${pr$((r2/r1-1)*100,1)}%</b>.`});},
 ()=>MCQ(`The US dollar gets STRONGER. What happens to a US company that sells most of its products in Europe?`,["Its euro sales are worth MORE dollars","Its euro sales are worth FEWER dollars","No effect","It must close"],1,`Each euro now converts into fewer dollars, so reported sales and profits shrink.`)
],3:[
 ()=>{const s=ri(10,60),r1=ri(105,115)/100,ch=ri(5,12);const r2=r1*(1-ch/100);return P(`A US company earns <b>€${s}B</b> in Europe. The euro falls from <b>$${r1.toFixed(2)}</b> to <b>$${r2.toFixed(3)}</b>. How many fewer DOLLARS (billions) do those sales bring in?`,s*(r1-+r2.toFixed(3)),{u:"$",h:"Answer in billions, two decimals.",abs:.02,t:.01,s:`Before: ${s} × ${r1.toFixed(2)} = $${pr$(s*r1)}B. After: ${s} × ${r2.toFixed(3)} = $${pr$(s*+r2.toFixed(3))}B. Lost: <b>$${pr$(s*(r1-+r2.toFixed(3)))}B</b>, with no change in the business.`});},
 ()=>{const r=ri(30,55)/10,u=ri(5,15)/10;return MCQ(`Interest rates are <b>${pr$(r,1)}%</b> in the US and <b>${pr$(u,1)}%</b> in Japan. Where would global investors prefer to keep cash, all else equal, and what does that do to the dollar?`,["The US: demand for dollars rises, pushing the dollar up","Japan: the dollar falls","Neither: rates don't matter"],0,`Higher rates attract money, raising demand for that currency.`);}
]};
/* ---------- N29 mutual funds & fees ---------- */
G.N29={1:[
 ()=>{const x=ri(5,50)*1000,l=rp([3,4,5,5.75]);return P(`You invest <b>${prM(x,0)}</b> in a fund with a <b>${l}%</b> front-end "load" (sales fee). How much actually gets invested?`,x*(1-l/100),{u:"$",h:H$,abs:.01,s:`${prM(x,0)} × (1 − ${l/100}) = <b>${prM(x*(1-l/100))}</b>.`});},
 ()=>{const n1=ri(20,40),n2=n1+ri(-3,8);return P(`A fund's NAV goes from <b>${prM(n1,0)}</b> to <b>${prM(n2,0)}</b>. Return?`,(n2/n1-1)*100,{u:"%",h:HP+" Minus sign if negative.",abs:.05,s:`${n2} ÷ ${n1} − 1 = <b>${pr$((n2/n1-1)*100,1)}%</b>.`});}
],2:[
 ()=>{const x=10000,l=5,r=rp([7,8,10]),n=rp([10,20]);const a=x*(1-l/100)*Math.pow(1+r/100,n),b=x*Math.pow(1+r/100,n);return P(`$10,000, <b>${r}%</b> a year for <b>${n} years</b>. How much LESS do you end with after paying a <b>5%</b> load up front?`,b-a,{u:"$",h:H$0,abs:1,t:.002,s:`No load: ${prM(b,0)}. With load: $9,500 × ${(1+r/100).toFixed(2)}<sup>${n}</sup> = ${prM(a,0)}. Difference = <b>${prM(b-a,0)}</b>.`});}
],3:[
 ()=>{const a=ri(30,70),b=100-a,ra=ri(-10,25),rb=ri(-5,10),fee=rp([0.5,1]);const net=(a*ra+b*rb)/100-fee;return P(`A fund is <b>${a}%</b> stocks (returned ${ra}%) and <b>${b}%</b> bonds (returned ${rb}%). It charges <b>${fee}%</b>. Investors' net return?`,net,{u:"%",h:HP+" Minus sign if negative.",abs:.05,s:`${a}% × ${ra} + ${b}% × ${rb} = ${pr$((a*ra+b*rb)/100,2)}%. − ${fee}% fee = <b>${pr$(net,1)}%</b>.`});},
 ()=>MCQ(`Most actively managed funds trail the S&P 500 index over 15+ years. What is a main reason?`,["Managers aren't allowed to buy stocks","Higher fees and trading costs, every year","Index funds cheat","Stocks always fall"],1,`Fees compound against investors. Beating the market by more than your fees, year after year, is very hard.`)
]};
/* ---------- N30 hedge funds ---------- */
G.N30={1:[
 ()=>{const aum=ri(100,900,10);return P(`A hedge fund manages <b>$${aum}M</b> and charges a <b>2%</b> management fee. Yearly management fee?`,aum*.02,{u:"$",h:HM+" Two decimals.",abs:.01,s:`${aum} × 2% = <b>$${pr$(aum*.02)}M</b>, whether it makes money or not.`});},
 ()=>MCQ(`"2 and 20" means…`,["2% of profits and 20% of assets","2% of assets each year plus 20% of the profits","20 trades and 2 rules","a 2-for-20 split"],1,`A management fee on everything, plus a big share of any gains.`)
],2:[
 ()=>{const x=ri(1,10)*100000,g=ri(5,30);const gain=x*g/100,fee=x*.02+gain*.2;return P(`You invest <b>${prM(x,0)}</b>. The fund gains <b>${g}%</b> before fees. With "2 and 20" (2% of the starting amount + 20% of the gain), total fees?`,fee,{u:"$",h:H$0,abs:1,s:`2% × ${prM(x,0)} = ${prM(x*.02,0)}. 20% × ${prM(gain,0)} = ${prM(gain*.2,0)}. Total = <b>${prM(fee,0)}</b>.`});}
],3:[
 ()=>{const g=ri(5,30);const net=g-2-0.2*g;return P(`A fund gains <b>${g}%</b> before fees. After "2 and 20" (2% of assets + 20% of the gain), what is YOUR return?`,net,{u:"%",h:HP,abs:.05,s:`${g} − 2 − 0.2 × ${g} = <b>${pr$(net,1)}%</b>. An index fund at 0.03% would keep almost all ${g}%.`});},
 ()=>{const g=ri(4,9);const net=g-2-0.2*g,idx=ri(Math.ceil(net)+1,12);return MCQ(`A hedge fund earns <b>${g}%</b> before fees. A cheap S&P 500 index fund earned <b>${idx}%</b>. Which did investors do better in?`,["The hedge fund","The index fund"],1,`Hedge fund after fees: ${g} − 2 − ${pr$(0.2*g,1)} = ${pr$(net,1)}% vs ${idx}% for the index.`);}
]};

/* ================= new level definitions ================= */
const NEW_LV=[
 {id:"N1",ic:"💳",title:"APR & the True Cost of Debt",vids:["apr"],notes:["<b>APR</b> is the yearly rate. Credit cards charge APR ÷ 12 each month.","<b>Effective APR</b> = (1 + APR/12)<sup>12</sup> − 1. It's higher because interest compounds.","Payday loans hide huge APRs in small fees.","If your payment doesn't cover the interest, the debt grows."],
  listen:[["APR stands for…",["Annual percentage rate","Average price return","Annual profit ratio"],0],["Monthly compounding makes the effective yearly rate…",["higher than the APR","lower than the APR","equal to the APR"],0],["A small fee on a 2-week loan can equal…",["a tiny APR","an enormous APR","no interest"],1]]},
 {id:"N2",ic:"🏠",title:"Mortgages",vids:["mortgage","mortrate"],notes:["A mortgage is a loan to buy a home, with the house as collateral.","Monthly payment M = L × r ÷ (1 − (1 + r)<sup>−n</sup>), r = yearly rate ÷ 12, n = months.","Early payments are mostly interest; later ones mostly principal.","Higher rates raise payments a lot, which is why home prices react to rates."],
  listen:[["If you stop paying your mortgage, the bank can…",["take the house","raise your salary","nothing"],0],["Over a 30-year mortgage, total interest paid is usually…",["tiny","a large amount, often more than half the loan","zero"],1],["When mortgage rates rise, monthly payments on new loans…",["rise","fall","stay the same"],0]]},
 {id:"N3",ic:"🔁",title:"Fixed vs. Adjustable Rates",vids:["arm"],notes:["A <b>fixed-rate</b> loan keeps the same rate and payment for its whole life.","An <b>ARM</b> starts low, then resets with market rates.","Caps limit how much an ARM rate can jump.","ARMs shift the risk of rising rates from the bank to the borrower."],
  listen:[["An adjustable-rate mortgage's rate can…",["change over time","never change","only go down"],0],["ARMs often start with…",["a higher rate than fixed","a lower 'teaser' rate","no rate"],1],["Who carries the risk of rising rates in an ARM?",["The bank","The borrower","The government"],1]]},
 {id:"N4",ic:"🧾",title:"Cash vs. Accrual Accounting",vids:["cashacct","accrual"],notes:["<b>Cash accounting</b> records money when it moves.","<b>Accrual accounting</b> records revenue when earned and costs when incurred.","Prepaid money is a liability (unearned revenue) until it's earned.","Revenue earned but not collected becomes accounts receivable."],
  listen:[["Cash accounting records revenue when…",["the cash is received","the product is made","the year ends"],0],["Accrual accounting records revenue when…",["it is earned","cash arrives","the CEO approves"],0],["Which gives a truer picture of a big company's profit in a period?",["Cash accounting","Accrual accounting"],1]]},
 {id:"N5",ic:"🏭",title:"Depreciation",vids:["deprec"],notes:["Straight-line depreciation = (cost − salvage) ÷ useful life.","Book value = cost − total depreciation so far.","Depreciation is NOT a cash expense, but it lowers taxes (the tax shield).","Cash from operations adds depreciation back to net income."],
  listen:[["Depreciation spreads a machine's cost over…",["its useful life","one day","forever"],0],["In the cash flow statement, depreciation is…",["subtracted again","added back to net income","ignored"],1],["Depreciation lowers taxes because it lowers…",["taxable income","revenue","the stock price"],0]]},
 {id:"N6",ic:"📊",title:"EBITDA",vids:["ebitda"],notes:["EBITDA = earnings before interest, taxes, depreciation and amortization.","EBITDA = EBIT + D&A, or net income + interest + taxes + D&A.","Net debt ÷ EBITDA measures leverage; EBITDA ÷ interest measures safety.","EBITDA ignores capital spending, so it can flatter capital-heavy businesses."],
  listen:[["The 'D' in EBITDA stands for…",["Dividends","Depreciation","Debt"],1],["EBITDA is useful for comparing companies because it ignores…",["how they're financed and taxed","their sales","their customers"],0],["A weakness of EBITDA is that it ignores…",["revenue","capital spending needed to keep the business running","employees"],1]]},
 {id:"N7",ic:"✂️",title:"Stock Splits & Buybacks",vids:["pricecap"],notes:["A split changes the number of shares and the price, not the company's value.","A buyback reduces shares, so each remaining share owns more of the profit.","EPS after buyback = net income ÷ fewer shares.","Buybacks are smart when the stock's earnings yield beats other uses of the cash."],
  listen:[["Changing the share price alone (like a split) changes the company's value…",["a lot","not at all","only on Fridays"],1],["Market cap depends on…",["share price × number of shares","the price only","the CEO"],0],["If shares outstanding go down and value stays the same, the price per share…",["goes up","goes down","stays the same"],0]]},
 {id:"N8",ic:"🔬",title:"P/E in Depth",vids:["pedisc"],notes:["Trailing P/E uses the last 12 months; forward P/E uses next year's estimates.","Earnings surprises move prices: price = EPS × P/E.","Strip out one-time gains to see the real earnings power.","Misses hurt twice: lower EPS and often a lower P/E."],
  listen:[["Should you compare P/E ratios across very different industries without thinking?",["Yes, always","No, growth and risk differ","Only for banks"],1],["A one-time gain makes P/E look…",["lower (cheaper) than it really is","higher","unchanged"],0],["Price = EPS × …",["P/E","dividends","shares"],0]]},
 {id:"N9",ic:"💰",title:"Dividends",vids:["ownstock"],notes:["Owning a share means owning a slice of the company's profits.","Dividend yield = yearly dividend ÷ price. Payout ratio = dividend ÷ EPS.","Total return = price change + dividends.","Gordon model: price = next dividend ÷ (required return − growth)."],
  listen:[["Buying a share means you own…",["a piece of the company","a loan to the company","nothing"],0],["As an owner, you have a claim on the company's…",["profits and assets","employees","customers"],0],["A company can share profits with owners by paying…",["dividends","salaries","rent"],0]]},
 {id:"N10",ic:"🔔",title:"IPOs",vids:["ipo","ipo2"],notes:["An IPO is a company's first sale of shares to the public.","Money raised = shares sold × price, minus bank fees.","A big first-day 'pop' means the company may have sold too cheaply.","After an IPO, insiders own a smaller percentage of a bigger, public company."],
  listen:[["IPO stands for…",["Initial public offering","Internal profit order","Investor payment option"],0],["In an IPO, the company raises money by…",["selling shares to the public","taking a loan","cutting costs"],0],["Who usually helps a company price and sell its IPO?",["Investment banks","The post office","Its customers"],0]]},
 {id:"N11",ic:"🎚️",title:"Leverage: Debt Magnifies",vids:["eqdebt"],notes:["Borrowing to invest magnifies gains AND losses.","Return on equity = (gain − interest) ÷ your own money.","With 20% equity, a 20% drop wipes you out.","That's why the simulator bans margin."],
  listen:[["Equity holders get paid…",["before lenders","after lenders","never"],1],["Debt must be repaid…",["only if profitable","no matter what","never"],1],["More debt makes the owners' results…",["more extreme, up and down","safer","unchanged"],0]]},
 {id:"N12",ic:"🤝",title:"Mergers with Shares",vids:["acq"],notes:["Offer value = exchange ratio × acquirer's price.","Premium = offer ÷ target's old price − 1.","New shares issued = target shares × ratio.","Combined EPS shows if a deal is accretive (EPS up) or dilutive (EPS down)."],
  listen:[["In a stock deal, target shareholders receive…",["shares of the acquirer","only cash","nothing"],0],["Acquirers usually pay a premium, meaning…",["more than the current price","less than the current price","exactly the current price"],0],["Issuing new shares for a deal can make EPS…",["go down (dilution)","always go up","disappear"],0]]},
 {id:"N13",ic:"🎯",title:"Merger Arbitrage",vids:["acqprice"],notes:["After a deal is announced, the target trades just below the offer.","Spread = offer ÷ price − 1.","Implied odds = (price − old price) ÷ (offer − old price).","Annualize short returns to compare them fairly."],
  listen:[["After a cash offer is announced, the target's stock usually moves…",["close to the offer price","to zero","far above the offer"],0],["The gap below the offer reflects…",["the risk the deal fails and time to close","nothing","taxes only"],0],["If the deal fails, the stock usually…",["falls back","doubles","stays at the offer"],0]]},
 {id:"N14",ic:"🏗️",title:"Leveraged Buyouts",vids:["lbo"],notes:["An LBO buys a company mostly with borrowed money.","The company's own cash flow pays down the debt.","Equity value at exit = sale price − remaining debt.","MOIC = exit equity ÷ equity invested. IRR = MOIC<sup>1/years</sup> − 1."],
  listen:[["An LBO uses mostly…",["borrowed money","the buyer's savings","government grants"],0],["The debt in an LBO is paid using…",["the acquired company's cash flows","new stock","customer donations"],0],["Why use so much debt?",["To magnify the buyer's return on its small equity","Because it's required by law","To avoid owning anything"],0]]},
 {id:"N15",ic:"⚰️",title:"Bankruptcy: Liquidation",vids:["ch7"],notes:["Chapter 7 closes the company and sells everything.","Pay order: secured lenders → unsecured creditors → shareholders.","Recovery % = what's left ÷ what's owed.","Shareholders are last and usually get nothing."],
  listen:[["In Chapter 7, the company…",["is shut down and its assets sold","keeps operating","becomes public"],0],["Who is paid first?",["Secured creditors","Shareholders","Employees' friends"],0],["Shareholders in a liquidation usually get…",["little or nothing","everything","double"],0]]},
 {id:"N16",ic:"🩹",title:"Bankruptcy: Restructuring",vids:["ch11"],notes:["Chapter 11 keeps the business alive while it fixes its debts.","Bondholders often swap debt for new shares.","Less debt = less interest = a healthier company.","Old shareholders are usually heavily diluted."],
  listen:[["Chapter 11 lets a company…",["keep operating while restructuring","close immediately","skip all debts with no deal"],0],["Lenders in a restructuring often become…",["the new owners","customers","employees"],0],["Old shareholders after Chapter 11 typically…",["own much less or nothing","own more","get paid first"],0]]},
 {id:"N17",ic:"⏳",title:"Bond Prices Deep Dive",vids:["bondrate"],notes:["Zero-coupon price = face ÷ (1 + r)<sup>n</sup>.","Longer bonds move MORE when rates change.","Approximate YTM = (coupon + (face − price) ÷ years) ÷ ((face + price) ÷ 2).","Buy below face value → you earn extra on top of the coupon."],
  listen:[["When rates rise, bond prices…",["fall","rise","stay put"],0],["Why? Because new bonds now pay…",["more, so old bonds must get cheaper","less","the same"],0],["Bond prices and interest rates move in…",["opposite directions","the same direction","no relation"],0]]},
 {id:"N18",ic:"🏛️",title:"Treasury Bonds",vids:["treasury"],notes:["Treasuries are loans to the US government, seen as default-free.","T-bill yield = face ÷ price − 1.","Credit spread = company yield − Treasury yield (in basis points; 1% = 100 bps).","Real yield ≈ Treasury yield − inflation."],
  listen:[["Treasury bonds are issued by…",["the US government","banks","companies"],0],["If a Treasury's price rises, its yield…",["falls","rises","doesn't change"],0],["Treasuries are used as the 'risk-free' benchmark because…",["default risk is seen as near zero","they never move","they pay the most"],0]]},
 {id:"N19",ic:"📈",title:"The Yield Curve",vids:["yieldc"],notes:["The yield curve plots yields from short to long maturities.","Normal: upward slope. Inverted: short rates above long rates.","10y − 2y spread in basis points is a closely watched signal.","Forward rate = (1 + r₂)² ÷ (1 + r₁) − 1: what the market expects next year."],
  listen:[["The yield curve shows yields across different…",["maturities (lengths)","companies","countries"],0],["A normal yield curve slopes…",["upward","downward"],0],["An inverted curve has often come before…",["a recession","a boom every time","nothing"],0]]},
 {id:"N20",ic:"🛒",title:"CPI & Real Returns",vids:["modinf"],notes:["Inflation rate = CPI now ÷ CPI before − 1.","Same buying power = old amount × new CPI ÷ old CPI.","Average inflation over n years = (CPI ratio)<sup>1/n</sup> − 1.","Real growth of money = ((1 + return) ÷ (1 + inflation))<sup>n</sup>."],
  listen:[["Moderate inflation is often a sign of…",["a healthy, growing economy","a collapse","nothing"],0],["If wages rise slower than prices, workers' real pay…",["falls","rises"],0],["Inflation means a dollar buys ___ over time.",["less","more"],0]]},
 {id:"N21",ic:"🌎",title:"GDP: Real vs. Nominal",vids:["gdp"],notes:["GDP = total value of goods and services produced.","Nominal GDP uses current prices; real GDP uses fixed (base-year) prices.","Real growth ≈ nominal growth − inflation.","Company sales tend to rise and fall with GDP."],
  listen:[["Nominal GDP can rise just because…",["prices rose","more was produced, only"],0],["Real GDP adjusts for…",["inflation (price changes)","population","weather"],0],["To compare output between years fairly, use…",["real GDP","nominal GDP"],0]]},
 {id:"N22",ic:"👷",title:"Unemployment & the Economy",vids:["unemp"],notes:["Unemployment rate = unemployed ÷ labor force.","Labor force = employed + unemployed (looking for work).","People who stop looking leave the labor force.","Rising unemployment hurts spending on optional items first."],
  listen:[["To count as unemployed, a person must be…",["actively looking for work","asleep","retired"],0],["The labor force includes…",["employed plus unemployed people","everyone in the country","only adults over 65"],0],["If discouraged workers stop looking, the unemployment rate can…",["fall even though no one got a job","rise","not change"],0]]},
 {id:"N23",ic:"📉",title:"Demand",vids:["demand","normal"],notes:["Law of demand: higher price → lower quantity demanded.","Linear demand: Q = a − bP.","Revenue = P × Q, and it peaks at P = a ÷ (2b).","Normal goods: buy more when richer. Inferior goods: buy less."],
  listen:[["The law of demand says that when price rises, quantity demanded…",["falls","rises","stays the same"],0],["A normal good is bought MORE when…",["incomes rise","incomes fall"],0],["An inferior good is bought LESS when…",["incomes rise","incomes fall"],0]]},
 {id:"N24",ic:"🚚",title:"Supply",vids:["supply","supplyf"],notes:["Law of supply: higher price → more supplied.","Linear supply: Q = c + dP.","Higher input costs shift supply left; better technology shifts it right.","Supply shocks change costs for companies that BUY the product."],
  listen:[["The law of supply says higher prices lead producers to supply…",["more","less"],0],["Cheaper technology shifts supply…",["right (more at every price)","left"],0],["A jump in raw-material costs shifts supply…",["left (less at every price)","right"],0]]},
 {id:"N25",ic:"⚖️",title:"Equilibrium & Price Shocks",vids:["equil","oil"],notes:["Equilibrium: where quantity demanded = quantity supplied.","Price above equilibrium → surplus. Below → shortage.","Price caps cause shortages.","When demand can't adjust quickly (like gasoline), small supply changes cause big price swings."],
  listen:[["Market equilibrium is where…",["supply equals demand","price is zero","the government sets it"],0],["In the short run, oil demand is…",["not very responsive to price","extremely responsive"],0],["So a small drop in oil supply can cause…",["a large price jump","no change"],0]]},
 {id:"N26",ic:"🧲",title:"Elasticity & Pricing Power",vids:["elastic"],notes:["Elasticity = % change in quantity ÷ % change in price (midpoint method).","Above 1 = elastic (price-sensitive). Below 1 = inelastic.","Inelastic demand → raising prices increases revenue.","Pricing power protects profits from inflation."],
  listen:[["The midpoint method uses the ___ of the two values as the base.",["average","larger","smaller"],0],["If quantity barely changes when price changes, demand is…",["inelastic","elastic"],0],["Elasticity measures how sensitive quantity is to…",["price","weather","advertising only"],0]]},
 {id:"N27",ic:"🔄",title:"Comparative Advantage & Trade",vids:["compadv"],notes:["Opportunity cost = what you give up to make something.","Comparative advantage = lower opportunity cost.","Specializing by comparative advantage and trading grows total output.","Global companies are built on this idea."],
  listen:[["Comparative advantage is about having a lower…",["opportunity cost","price","wage"],0],["Specialization and trade let both sides…",["have more in total","lose","stay the same"],0],["Can someone worse at everything still gain from trade?",["Yes","No"],0]]},
 {id:"N28",ic:"💱",title:"Currency Exchange",vids:["currency"],notes:["An exchange rate is the price of one currency in another.","Convert by multiplying or dividing by the rate.","A strong dollar shrinks the dollar value of foreign sales.","Higher interest rates tend to attract money and strengthen a currency."],
  listen:[["An exchange rate tells you…",["how much of one currency buys another","a stock's price","the inflation rate"],0],["If the dollar strengthens, American goods become ___ for foreigners.",["more expensive","cheaper"],0],["Exchange rates are set mainly by…",["supply and demand for currencies","one person","the weather"],0]]},
 {id:"N29",ic:"🏦",title:"Mutual Funds & Fees",vids:["mutual"],notes:["Mutual fund shares are bought and sold at end-of-day NAV.","Front-end loads take a % of your money before it's invested.","Fund return = weighted holdings' return − fees.","Low-cost index funds beat most active funds over long periods."],
  listen:[["An open-ended mutual fund creates new shares when…",["investors put in money","the CEO asks","prices fall"],0],["Mutual fund shares trade at…",["the end-of-day NAV","any price all day"],0],["When investors pull money out, the fund may need to…",["sell holdings","print shares for free","do nothing"],0]]},
 {id:"N30",ic:"🦅",title:"Hedge Funds",vids:["hedge"],notes:["Hedge funds are private funds for wealthy investors with fewer rules.","Typical fees: '2 and 20' (2% of assets + 20% of profits).","After fees, many trail a cheap index fund.","Fees matter as much as skill."],
  listen:[["Hedge funds are usually open to…",["wealthy or institutional investors","everyone","only children"],0],["Compared with mutual funds, hedge funds have…",["fewer restrictions","more restrictions"],0],["Hedge fund fees are typically…",["much higher than index funds","lower than index funds"],0]]}
];

/* ================= final mission order: 15 tiers × (3 levels + promotion exam) = 60 ================= */
(function(){const by={};(window.PRO_BASE||[]).concat(NEW_LV).forEach(l=>by[l.id]=l);
 const TIERS=[["L1","L2","N1"],["L3","L4","N2"],["N3","N4","L5"],["N5","L6","L7"],["N6","L8","N7"],["L9","N8","L10"],["L11","N9","N10"],["L12","N11","N12"],["N13","N14","N15"],["N16","L13","N17"],["N18","N19","L14"],["N20","N21","N22"],["N23","N24","N25"],["N26","N27","N28"],["L15","N29","N30"]];
 const out=[];TIERS.forEach((ids,t)=>{ids.forEach(id=>{const l=by[id];l.tier=t+1;out.push(l);});out.push({id:"X"+(t+1),tier:t+1,boss:true,ic:"🏆",title:`Promotion Exam: ${PRO_TIERS[t+2]||PRO_GRAD}`,lv:ids});});
 window.PRO=out;})();
