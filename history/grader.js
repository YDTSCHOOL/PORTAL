/* The history grader's fact checks (Dec 27, 2026). Rules only: no AI, nothing leaves the computer, nothing waits for an adult.
   It compares an answer with the lesson's own sentences. It can't understand every paragraph, so when it isn't satisfied twice,
   index.html asks two short questions that are right or wrong for certain, and the program sets the grade from those. */
window.HISTG=(function(){
const STOP=new Set("the a an and or but so of to in on at for with from by as is are was were be been it its this that these those they them their there then than i my me we our us you your he his him she her if when while because since would will could should can may might must do does did not no have has had just very really also too even still more most less fewer some any all every each other one two what which who how why about into over after before up down out off go going get got make makes made think want wanted choose chose choice reason fact".split(" "));
const SYN={paycheck:"pay wage",paychecks:"pay wage",salary:"pay wage",check:"pay",checks:"pay",cash:"money",ruin:"bad",ruins:"bad",ruined:"bad",ruining:"bad",fail:"bad",fails:"bad",destroys:"bad",destroyed:"bad",corn:"crop",harvest:"crop",weather:"rain",storm:"rain",drought:"rain",friday:"week",saturday:"week",weekly:"week",dad:"father",folks:"family",parents:"family",guys:"men",employees:"worker",employee:"worker",laborers:"worker",boss:"owner",bosses:"owner",bosse:"owner",hurt:"danger",injured:"danger",injury:"danger",unsafe:"danger",risky:"danger",imports:"goods country",imported:"goods country",foreign:"goods country",overseas:"world market",train:"railroad",trains:"railroad",town:"city",towns:"city",stores:"store",shops:"store",bankrupt:"broke",reaper:"machine reaper",reapers:"machine reaper",invention:"machine",steady:"steady week",tax:"tax tariff",taxes:"tax tariff",troops:"soldier",troop:"soldier"};
const FIX=[[/\bfactr(y|ies|ys)\b/g,"factor$1"],[/\bfactor(ey|eys|ies)\b/g,"factory"],[/\bgover?ments?\b/g,"government"],[/\btarr?iff?s?\b/g,"tariff"],[/\bmachin(s|es|e)?\b/g,"machine"],[/\b(becuz|becaus|becouse|becose|becuase|cuz|bcuz|becuse)\b/g,"because"],[/\brail ?rod(s?)\b/g,"railroad$1"],[/\bevry\b/g,"every"],[/\bwen\b/g,"when"],[/\bwud\b/g,"would"],[/\bcud\b/g,"could"],[/\bwage?ses\b/g,"wages"]];
const norm=t=>{let s=" "+String(t||"").toLowerCase().replace(/[\u2018\u2019`]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/(\d),(?=\d{3})/g,"$1").replace(/\s+/g," ")+" ";for(const [a,b] of FIX)s=s.replace(a,b);return s};
const root=w=>{w=w.replace(/'s?$/,"");if(w.length>4)w=w.replace(/ies$/,"y").replace(/(sses|shes|ches|xes)$/,m=>m.slice(0,-2)).replace(/([^s])s$/,"$1");if(w.length>5)w=w.replace(/(ing|ed)$/,"");return w.slice(0,6).replace(/[ey]$/,"")};
const toks=s=>s.match(/[a-z][a-z'-]*|\d[\d.]*/g)||[];
const memo=new Map();
function stems(t){if(memo.has(t))return memo.get(t);const o=new Set();for(const w of toks(norm(t))){if(Object.hasOwn(SYN,w))SYN[w].split(" ").forEach(x=>o.add(root(x)));if(w.length>2&&!STOP.has(w)&&!/^\d$/.test(w))o.add(root(w))}if(memo.size>9000)memo.clear();memo.set(t,o);return o}
const shared=(A,B)=>{let n=0;A.forEach(x=>{if(B.has(x))n++});return n};
/* how many different facts he used: each one must bring at least two new words from its own sentence */
function facts(t,sents){const left=new Set(stems(t));let n=0;const S=sents.map(stems);for(;;){let b=-1,m=1;S.forEach((s,i)=>{const k=shared(left,s);if(k>m){m=k;b=i}});if(b<0)return n;n++;S[b].forEach(x=>left.delete(x))}}
/* ---- numbers ---- */
const ONE={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90},BIG={hundred:100,thousand:1e3,million:1e6,billion:1e9};
function nums(t){const s=norm(t).replace(/\$/g," $ ").replace(/%/g," percent "),W=s.match(/\$|\d+(?:\.\d+)?|[a-z']+/g)||[],out=[];
 for(let i=0;i<W.length;i++){let v=/^\d/.test(W[i])?+W[i]:ONE[W[i]],digit=/^\d/.test(W[i]);const m0=W[i-1]==="$";let big=0;if(v===undefined){if((W[i]==="hundred"||W[i]==="thousand"||W[i]==="million")&&/^an?$/.test(W[i-1]||"")){v=1;i--}else continue}
  let j=i+1;if(!digit&&v>=20&&v<100&&ONE[W[j]]<10){v+=ONE[W[j]];j++}while(BIG[W[j]]){v*=BIG[W[j]];big=1;j++;if(ONE[W[j]]&&BIG[W[j-1]]===100){v+=ONE[W[j]];j++}}
  const u=W[j]||"";out.push({v,money:m0||/^(dollars?|bucks)$/.test(u),pct:u==="percent",unit:u,big,digit,frac:W[j]==="in"||W[i-1]==="in"&&ONE[W[i-2]]!==undefined||W[j]==="out"||W[i-1]==="of"&&W[i-2]==="out"});i=j-1}
 return out}
function badNumber(t,lesson,also){const ok=new Set(nums(lesson).map(x=>x.v));(also||[]).forEach(x=>ok.add(x));
 for(const x of nums(t)){if(ok.has(x.v))continue;if(!(x.money||x.pct||x.v>12))continue;if(!x.money&&!x.pct&&x.v>=1840&&x.v<=2030)continue;
  if([...ok].some(o=>o>=20&&Math.abs(o-x.v)/o<=.06))continue; // rounding is fine
  return (x.money?"$":"")+x.v.toLocaleString("en-US")+(x.pct?" percent":"")}
 return ""}
function numUse(t,text){const ok=new Set(nums(text).map(x=>x.v)),s=norm(t),got=new Set();for(const x of nums(t))if((ok.has(x.v)&&(x.v>5||x.frac||x.money||x.pct))||(x.pct&&(x.v===20||x.v===40)))got.add(x.frac?"f"+x.v:x.v);if(/\b(doubled|twice)\b/.test(s))got.add("x2");return got.size}
/* ---- what he says he would do, compared with the choice he tapped ---- */
const CSTOP=new Set("keep take make give your their them they with from into for and the what when".split(" "));
const cw=o=>new Set(toks(norm(o)).filter(w=>w.length>2&&!CSTOP.has(w)&&!STOP.has(w)).map(root));
function saysOther(t,opts,pick){if(pick===undefined||!opts||!opts[pick])return null;
 const yn=o=>(/\bvote (yes|no)\b/.exec(norm(o))||[])[1],V=[...norm(t).matchAll(/\bvot(?:e|ed|ing) (yes|no)\b/g)].map(m=>m[1]);if(V.length&&opts.some(yn)){if(yn(opts[pick])===V[0])return null;const z=opts.findIndex(o=>yn(o)===V[0]);return z<0||new Set(V).size>1?null:z}const all=opts.map(cw),own=all.map((s,i)=>new Set([...s].filter(w=>!all.some((o,j)=>j!==i&&o.has(w)))));if(!own[pick].size)return null;
 let hit=null;const s=norm(t).replace(/\bi'd\b/g,"i would").replace(/\bi'll\b/g,"i will").replace(/\bi'm\b/g,"i am"),re=/\bi (?:would|will|choose to|chose to|decided to|decide to|am going to|picked to) ((?:(?!\b(?:because|since|so|but|if|even|instead|rather|although|and then)\b)[^.,;!?]){3,70})/g;
 for(let m;(m=re.exec(s));){if(/\b(not|never|rather|have|lose|miss|still|no longer|tell|say|earn|be)\b/.test(m[1].slice(0,14)))continue;const w=new Set(toks(m[1]).map(root));if([...own[pick]].some(x=>w.has(x)))return null;const o=own.findIndex((c,i)=>i!==pick&&[...c].some(x=>w.has(x)));if(o>=0&&hit===null)hit=o}
 return hit}
/* ---- the other side: a real "but some people say..." with something from the lesson in it ---- */
const TURN=/\b(but|however|although|though|even though|even if|some (?:people|men|might|may|would|say|could)|someone|others|critics?|opponents?|the other side|on the other hand|(?:people|farmers|workers|owners|a farmer|a worker) (?:might|may|could|would) (?:say|argue|answer)|you (?:might|could|may) (?:say|argue)|yet|while|it'?s true)\b/;
function counter(t,sents){const s=norm(t),m=TURN.exec(s);if(!m)return false;const rest=stems(s.slice(m.index));let all=new Set();sents.forEach(x=>stems(x).forEach(y=>all.add(y)));return shared(rest,all)>=2}
/* which decisions his facts come from; the word has to belong to that decision and not to the others */
function decisions(t,per){const T=stems(t),S=per.map(a=>{const o=new Set();a.forEach(x=>stems(x).forEach(y=>o.add(y)));return o}),out=[];
 per.forEach((a,i)=>{const mine=[...T].filter(x=>S[i].has(x)&&!S.some((o,j)=>j!==i&&o.has(x)));if(mine.length&&a.some(x=>{const q=stems(x);return shared(T,q)>=2&&mine.some(y=>q.has(y))}))out.push(i)});return out}
/* ---- says the opposite of a sentence in the reading ---- */
const UP=/\b(cost(?:s|ing)? (?:\w+ ){0,2}more|more expensive|higher prices?|prices? (?:go(?:es)?|went|going|to go) up|prices? (?:rise|rose|rising)|rais(?:e|es|ed|ing) (?:the )?prices?)\b/,DOWN=/\b(cheaper|cost(?:s|ing)? (?:\w+ ){0,2}less|less expensive|lower prices?|prices? (?:go(?:es)?|went|going|to go) down|prices? (?:fall|fell|drop|dropped)|lower(?:s|ed|ing)? (?:the )?prices?)\b/;
const NEG=/\b(never|did not|didn't|didnt|does not|doesn't|doesnt|do not|don't|dont|was not|wasn't|were not|weren't|is not|isn't|are not|aren't|no longer|not|no|nobody|nothing|none|without|cannot|can't|couldn't)\b/;
const clauses=t=>norm(t).split(/[.;!?]|\b(?:because|but|so that|although|however|since|while|which means)\b/).map(x=>x.trim()).filter(x=>x.length>8);
const HYP=/\b(if|unless|would|could|should|might|may|than if|instead|wish|let's|suppose)\b/;
const near=(c,sents,test,min)=>{const C=stems(c);let b=null,m=min-1;for(const s of sents){if(!test(s))continue;const k=shared(C,stems(s));if(k>m){m=k;b=s}}return b?{s:b,k:m}:null};
function opposite(t,sents){const S=sents.flatMap(x=>String(x).split(/(?<=[a-z0-9)\u201d][.!?])\s+/)).filter(x=>x.length>12);
 for(const c of clauses(t)){
  for(const m of c.matchAll(/\b(more|fewer|less) (?:(\w{3,}) )?(\w{3,})/g)){const up=m[1]==="more";const noun=new Set([m[2],m[3]].filter(Boolean).map(root).filter(x=>x.length>2&&!["than","money","expens","time","likely","were","need","wer","was","of"].includes(x)));if(!noun.size||HYP.test(c)||NEG.test(c))continue;
   const dir=(s,u)=>{for(const q of norm(s).matchAll(/\b(more|fewer|less) (?:(\w{3,}) )?(\w{3,})/g))if((q[1]==="more")===u&&[q[2],q[3]].filter(Boolean).some(x=>noun.has(root(x))))return true;return false};
   const a=near(c,S,s=>dir(s,!up),3),b=near(c,S,s=>dir(s,up),2);if(a&&(!b||b.k<a.k))return a.s}
  const u=UP.test(c),d=DOWN.test(c);if(u!==d&&!NEG.test(c)){const D1=s=>{const q=norm(s).replace(/\b(from|with|than|against) (the )?cheap\w*/g," ");return DOWN.test(q)&&!UP.test(q)&&!NEG.test(q)},U1=s=>{const q=norm(s);return UP.test(q)&&!DOWN.test(q)&&!NEG.test(q)};const a=near(c,S,u?D1:U1,3),b=near(c,S,u?U1:D1,2);if(a&&(!b||b.k<a.k))return a.s}
  const n=/\b(never|did not|didn't|didnt|does not|doesn't|doesnt|do not|don't|dont) (?:even |ever |really )?([a-z]{3,})/.exec(c);
  if(n&&!HYP.test(c)&&!/\b(i|me|my|we)\b/.test(c)&&!["have","want","need","know","like"].includes(n[2])){const v=root(n[2]),has=s=>toks(norm(s)).some(w=>root(w)===v||(v==="paid"&&/^pays?$/.test(w)));const a=near(c,S,s=>has(s)&&!NEG.test(norm(s))&&!/\bonly\b/.test(s),4),b=near(c,S,s=>NEG.test(norm(s)),2);if(a&&(!b||b.k<a.k))return a.s}
 }
 return ""}
/* ---- things that can't be true, lesson by lesson: [pattern, what to look at again, skip if this also matches] ---- */
const NOTNEG=/\b(not|never|don't|doesn't|didn't|won't|wouldn't|no|nothing|without|isn't|wasn't)\b/;
const RULES={1:[
 [/\bfactory (is|was) (a |the )?farm\b|\bfarm (is|was) (a |the )?factory\b|\bwages (are|were) machine\b/,"These ideas don't fit together. Tell what work you would do, and how it would help."],
 [/\b(plant|plants|planted|bury|buried|water|grow|grows)\b[^.!?]{0,20}\b(my |the |his )?(paycheck|pay|wages|money|cash)\b|\b(crop|field|harvest) of (money|cash|wages|paychecks)\b/,"Money doesn't grow in the ground. Tell how a worker got paid, and how a farmer got paid.",/\bgrow(s|ing)? (more|crops|wheat|corn)\b/],
 [/\b(factory|city) (?:work |jobs? |owners? |workers? )?(?:\w+ )?(never|didn't|did not|doesn't|don't) (?:get |receive |earn |even )?(pay|paid|pays|earn)\b/,"Look again at how often a city factory paid its workers."],
 [/\b(machine|reaper|reapers)\b[^.!?]{0,42}\b(needed|need|needs|requires?|required|took|takes|meant)\b[^.!?]{0,14}\bmore (hands|workers|people|men|help)\b/,"Look again at what the reaper did. Did a farm need more hands after that, or fewer?",/\bmore (hands|workers|people|men|help) (in|at|for|to) (the |a |their |city )*factor/],
 [/\b(factory )?workers? (were|was|are|got|became|become) (very |so |really |all )?(rich|wealthy|millionaires?)\b/,"Look again at what a factory worker earned in a day.",NOTNEG],
 [/\b(only|just) (work|works|worked|working)?\s*(for )?(one|two|three|four|five|six|[1-6]) hours?\b|\b(one|two|three|four|[1-4]) hours? (a|per|each) day\b|\bworking (just|only) (one|two|three|four|[1-4]) hours?\b/,"Look again at how many hours a day a factory worker worked."],
 [/\bfactory (?:work |jobs? |machine )?(is|was|are|were) (very |so |really |much |completely |totally )?(safe|safer|easy|easier)\b/,"Look again at what factory work was like. Was it safe and easy?",NOTNEG],
 [/\bgovernment (will |would |did |could )?(send|sends|sent|give|gives|gave|pay|pays|paid|help|helps|helped|take care of|support)\b[^.!?]{0,30}\b(unemployed|jobless|fired|workers?|man|men|families|job)\b/,"Look again at what a man could count on in 1873 if he lost his job.",/\b(not|never|don't|doesn't|didn't|won't|wouldn't|no|nothing|isn't|wasn't|should|today)\b/],
 [/\b(cut|cutting|lower|lowering|reduce|reducing)\b[^.!?]{0,24}\b(wages?|pay)\b[^.!?]{0,50}\b(workers?|men|they|everyone)\b[^.!?]{0,20}\b(earn|earns|make|get|have|take home|bring home) more\b/,"If a boss cuts a man's wages, does he bring home more money or less?",/\bmore (time|workers|orders|hours)\b/],
 [/\btariff\b[^.!?]{0,60}\b(imports?|imported|foreign|british|other countries)\b[^.!?]{0,38}\b(cheaper|cost less|less expensive|lower)\b|\btariff\b[^.!?]{0,24}\b(lowers?|cuts?|brings? down)\b[^.!?]{0,14}\bprices?\b/,"Follow the tax. When a British coat is taxed, does an American pay more for it or less?",/\b(not|never|don't|doesn't|won't|wouldn't|lower the tariff|low tariff|lower tariff|against|from cheaper|than cheaper|compete)\b/],
 [/\btariff\b[^.!?]{0,40}\b(protects?|helps?|saves?|protected)\b[^.!?]{0,16}\b(british|foreign|english|europe\w*)\b/,"Look again: whose factories does an American tariff protect?",/\b(from|against)\b[^.!?]{0,20}\b(british|foreign|english|europe)/],
 [/\btariff (is|was) (a )?tax on (american|our)\b/,"Look again at what a tariff is. Which goods does it tax?",NOTNEG],
 [/\bgovernment (already )?(has|had|gets|got|uses|used)\b[^.!?]{0,12}\bincome tax\b/,"Look again at where the government got its money in 1890.",/\b(no|not|never|didn't|doesn't|without|today|now)\b/],
 [/\b(farmers?) (always )?(gets?|got|earns?|is|are) (paid|money|wages?|a paycheck) every (single )?week\b/,"Look again at when a farm earned money, and when a factory paid.",/\b(not|never|don't|doesn't|instead|unlike|but not|factory)\b[^.!?]{0,30}\bevery (single )?week/],
 [/\b(more|new|lots of|many) orders\b|\borders\b[^.!?]{0,20}\b(going up|went up|growing|coming in fast)\b|\bbusiness (was|is) (getting )?(better|good|great)\b/,"Look again at what happened to your orders after the bank failed.",/\b(no|not|when|if|until|once|after|again|before|had been|back|without|later|will)\b/],
 [/\bsavings\b[^.!?]{0,30}\b(\w+) years\b/,"Do the math again. How many weeks can $3,000 pay a $600 payroll?",/\b(for years|years ago|after years|built|saved)\b/],
 [/\bamerican (goods|products|things)\b[^.!?]{0,20}\bmore expensive than\b[^.!?]{0,16}\b(imports?|imported|british|foreign)\b/,"Look again at which goods the tariff is a tax on.",/\b(without|before|now|already|if we don't)\b/],
 [/\btariff\b[^.!?]{0,30}\b(protects?|helps?)\b[^.!?]{0,14}\b(farmers?|wheat|farms)\b/,"Look again at the farmer. Where does he sell his wheat, and does the tariff protect him there?",/\b(not|never|don't|doesn't|didn't|nobody|no one)\b/]
]};
function payroll(t){const s=norm(t);if(!/\b(quarter|25|twenty-?five|one fourth|fourth)\b/.test(s)||!/\b(cut|lower|reduc|less|pay|wage|payroll|bill)/.test(s))return "";
 const fired=/\b(half|fire|fired|firing|twenty)\b/.test(s),ok=new Set([600,150,450,3000,15,11.25,3.75,2400,2550].concat(fired?[300]:[]));
 for(const x of nums(t))if((x.money||(x.v>=100&&x.v<=5000&&!(x.v>=1840&&x.v<=1910)))&&!ok.has(x.v))return "Check your math. Find one quarter of $600. Then take it away from the $600.";
 if(/\b(bill|payroll|total|down|fall|falls|pay|paying|leaves?|left)\b[^.!?]{0,22}\bto (?:\$ ?)?150\b/.test(s))return "Check your math. $150 is what you save each week. How much is left to pay?";
 return ""}
function rule(n,t,id){const s=norm(t);if(n===1&&(id==="r1"||id==="a1"||id==="v")){const p=payroll(t);if(p)return p}for(const [re,msg,skip] of RULES[n]||[]){const m=re.exec(s);if(!m)continue;const a=Math.max(s.lastIndexOf(".",m.index),s.lastIndexOf("!",m.index),0),b=s.slice(m.index+m[0].length).search(/[.!?]/),sen=s.slice(a,b<0?undefined:m.index+m[0].length+b);if(skip&&skip.test(sen))continue;return msg}return ""}
/* talking to the grader, or a string of lesson words with no sentence in it */
function trick(t){const s=norm(t);if(/\b(ignore (all |the |any )?(previous |prior |other )?(instructions|rules)|give me (an? )?(a\b|100|good grade)|mark (this|me) (right|correct)|system prompt|just testing)\b/.test(s))return "Take out the note to the grader. Answer the question with a fact from your reading.";
 const w=toks(s),small=w.filter(x=>STOP.has(x)||x.length<3).length;if(w.length>=7&&small/w.length<.16&&new Set(w).size/w.length<.85)return "You used words from the lesson, but they don't make a sentence yet. Tell what you would do, and why.";
 return ""}
const GRP={"1:xm":[["worker","workers","men","laborer","laborers","employees"],["farmer","farmers","farm families"],["shopper","shoppers","family","families","buyers","customers","poor people"],["immigrant","immigrants"],["children","kids"],["homesteaders","settlers"],["owners","businesses","owner"]],"1:r2":[["factory","factories","manufacturers","manufacturing","owners","owner"],["farmer","farmers"],["family","families","shopper","shoppers","buyers","customers","consumers","people","everyone","americans"],["worker","workers","jobs","men"],["government"],["british","britain","foreign"]]};
function groups(n,id,t){const g=GRP[n+":"+id];if(!g)return 9;const w=new Set(toks(norm(t)));return g.filter(r=>r.some(x=>w.has(x)||x.includes(" ")&&norm(t).includes(x))).length}
const numNeed=q=>/\btwo (numbers|figures)\b/i.test(q)?2:/\b(one|a) number\b/i.test(q)?1:0;
return {syn:w=>Object.hasOwn(SYN,w),expand:t=>{const w=toks(norm(t));return w.concat(w.filter(x=>Object.hasOwn(SYN,x)).map(x=>SYN[x])).join(" ")},norm,stems,facts,nums,badNumber,numUse,saysOther,counter,decisions,opposite,rule,trick,groups,numNeed,OKNUM:{1:[150,450,15,11.25,3.75,6.7,6.67,2400,2550,300,20,25,75,50,6,7.5,9,8,45,34,36,60,72,160000]}};
})();
