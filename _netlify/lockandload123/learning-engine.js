/* learning-engine.js  –  adaptive 100-level curriculum (math, reading & words, science) */
(function(root){
"use strict";
/* ===== core utilities and item builder ===== */
var LE={v:2,STEPS:{M:[],L:[],S:[],W:[],K:[]},
  STRANDS:{M:{n:"Math",cat:"Math",ico:"🧮",w:.4,col:"#3ea0ff"},L:{n:"Reading & Words",cat:"ELA",ico:"📖",w:.35,col:"#37d67a"},S:{n:"Science",cat:"Science",ico:"🔬",w:.25,col:"#b78cff"},W:{n:"Spelling",cat:"ELA",ico:"✏️",w:.2,col:"#ffb02e"},K:{n:"Word Links",cat:"ELA",ico:"🔗",w:.12,col:"#ff6b9a"}},
  ERR:{},LESSON:{}};
function r(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function pick(a){return a[r(0,a.length-1)]}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=r(0,i),t=a[i];a[i]=a[j];a[j]=t}return a}
function pad2(n){return n<10?"0"+n:""+n}
function fr(n,d){return '<span class="frac"><b>'+n+'</b><i></i><b>'+d+'</b></span>'}
function plain(h){return String(h).replace(/<[^>]*>/g,"").replace(/&nbsp;/g," ")}
/* build one multiple-choice item. wrongs: strings or {h,e}. */
function mk(p,v,right,wrongs,why,hint,sg,n){
  n=n||4;var coded=[],plainW=[],seen={};seen[right]=1;
  (wrongs||[]).forEach(function(w){if(typeof w==="string")w={h:w};if(seen[w.h])return;seen[w.h]=1;(w.e?coded:plainW).push(w)});
  var ws=shuf(coded).concat(shuf(plainW)).slice(0,n-1);
  if(ws.length<1)return null;
  var o=shuf([{h:right,ok:true}].concat(ws.map(function(w){return{h:w.h,ok:false,e:w.e||null}})));
  var long=o.some(function(x){return plain(x.h).length>16});
  return{p:p,v:v||"",o:o,w:why||"",hn:hint||"",sg:sg||(plain(p)+"|"+plain(right)),cols:long?1:2};
}
function nOpts(ans,errs,f){
  f=f||String;var w=[],used={};used[ans]=1;
  (errs||[]).forEach(function(e){if(e.v!==ans&&!used[e.v]&&isFinite(e.v)&&(e.v>=0||ans<0)){used[e.v]=1;w.push({h:f(e.v),e:e.e})}});
  var ds=shuf([1,-1,2,-2,10,-10,5,-5,3,-3,4,-4]);
  for(var i=0;i<ds.length&&w.length<6;i++){var v=ans+ds[i];if(!used[v]&&(v>=0||ans<0)){used[v]=1;w.push({h:f(v)})}}
  return{right:f(ans),wrongs:w};
}
function def(s,t,tf,g){var a=LE.STEPS[s];a.push({id:s+pad2(a.length+1),i:a.length,s:s,t:t,tf:tf||15,g:g})}
function ERR(code,label,lesson){LE.ERR[code]=label;if(lesson)LE.LESSON[code]=lesson}

/* ===== visuals (self-contained SVG / HTML) ===== */
var V={};
function svg(vb,inner){return '<svg class="scene" viewBox="'+vb+'" role="img" aria-hidden="true">'+inner+'</svg>'}
V.big=function(h){return '<div class="qbig">'+h+'</div>'};
V.emoji=function(e,t){return '<div class="qemo">'+e+(t?'<div class="qcap">'+t+'</div>':'')+'</div>'};
V.cards=function(list){return '<div class="qcards">'+list.map(function(x){return '<div class="qcard">'+x+'</div>'}).join("")+'</div>'};
V.frame=function(a,b,mode){
  var s='',n=a+(mode==="sub"?0:b),frames=n>10||a>10?2:1,i,c;
  for(var f=0;f<frames;f++)s+='<rect x="'+(10+f*160)+'" y="20" width="150" height="62" rx="4" fill="#0f1d2b" stroke="#6ea0d0" stroke-width="2"/><path d="M'+(10+f*160)+' 51H'+(160+f*160)+'" stroke="#6ea0d0" stroke-width="1.5"/>';
  for(i=0;i<20;i++){
    var fi=Math.floor(i/10),k=i%10,cx=10+fi*160+15+(k%5)*30,cy=36+Math.floor(k/5)*31,col=null,cross=false;
    if(i<a)col="#3ea0ff";else if(mode!=="sub"&&i<a+b)col="#ffb02e";
    if(mode==="sub"&&i>=a-b&&i<a){col="#3ea0ff";cross=true}
    if(col)s+='<circle cx="'+cx+'" cy="'+cy+'" r="11" fill="'+col+'"/>'+(cross?'<path d="M'+(cx-9)+' '+(cy-9)+'L'+(cx+9)+' '+(cy+9)+'M'+(cx+9)+' '+(cy-9)+'L'+(cx-9)+' '+(cy+9)+'" stroke="#ff5d4d" stroke-width="4" stroke-linecap="round"/>':'');
  }
  return svg("0 0 "+(frames*160+10)+" 100",s);
};
V.blocks=function(t,o){
  var s='',i,j,x=10;
  for(i=0;i<t;i++){s+='<rect x="'+x+'" y="14" width="16" height="100" rx="2" fill="#3ea0ff" stroke="#0d3c70" stroke-width="1.5"/>';for(j=1;j<10;j++)s+='<path d="M'+x+' '+(14+j*10)+'H'+(x+16)+'" stroke="#0d3c70" stroke-width="1"/>';x+=24}
  x+=t?14:0;
  for(i=0;i<o;i++){s+='<rect x="'+(x+(i%5)*20)+'" y="'+(70+Math.floor(i/5)*22)+'" width="16" height="16" rx="2" fill="#ffb02e" stroke="#7a4a00" stroke-width="1.5"/>'}
  return svg("0 0 "+Math.max(260,x+110)+" 124",s);
};
V.array=function(rw,cl){
  var s='',i,j;for(i=0;i<rw;i++)for(j=0;j<cl;j++)s+='<circle cx="'+(24+j*30)+'" cy="'+(22+i*30)+'" r="11" fill="#ffc928" stroke="#7a5a00" stroke-width="1.5"/>';
  return svg("0 0 "+(cl*30+20)+" "+(rw*30+14),s);
};
V.numline=function(min,max,marks,every){
  var W=340,x=function(v){return 10+(v-min)/(max-min)*W},s='<path d="M8 50H'+(W+12)+'" stroke="#9db0c1" stroke-width="3"/>',i;
  every=every||1;
  for(i=min;i<=max+1e-9;i+=every){var big=Math.abs(i-Math.round(i))<1e-9;s+='<path d="M'+x(i)+' '+(big?40:44)+'V'+(big?60:56)+'" stroke="#9db0c1" stroke-width="2"/>';if(big&&(max-min<=24||Math.round(i)%5===0))s+='<text x="'+x(i)+'" y="80" text-anchor="middle" font-size="13" fill="#cfd9e2" font-family="Arial,sans-serif">'+(Math.round(i*100)/100)+'</text>'}
  (marks||[]).forEach(function(m){s+='<circle cx="'+x(m.v)+'" cy="50" r="9" fill="'+(m.c||"#ffc928")+'" stroke="#13181d" stroke-width="2"/>'+(m.l?'<text x="'+x(m.v)+'" y="30" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Arial,sans-serif">'+m.l+'</text>':'')});
  return svg("0 0 "+(W+20)+" 92",s);
};
var COIN={25:[22,"#c5ced6","#5a6772","25¢"],10:[15,"#c5ced6","#5a6772","10¢"],5:[18,"#b9c2ca","#5a6772","5¢"],1:[16,"#d08a4a","#6b3a10","1¢"]};
V.coins=function(list){
  var s='',x=8,y=8,rowH=52,i;
  list.forEach(function(c,k){var d=COIN[c],R=d[0];if(x+R*2>330){x=8;y+=rowH}s+='<circle cx="'+(x+R)+'" cy="'+(y+R)+'" r="'+R+'" fill="'+d[1]+'" stroke="'+d[2]+'" stroke-width="2.5"/><text x="'+(x+R)+'" y="'+(y+R+4)+'" text-anchor="middle" font-size="'+(R>17?11:9)+'" font-weight="700" fill="#13181d" font-family="Arial,sans-serif">'+d[3]+'</text>';x+=R*2+8});
  return svg("0 0 340 "+(y+rowH),s);
};
V.clock=function(h,mi){
  var s='<circle cx="100" cy="100" r="96" fill="#c5ced6" stroke="#39424b" stroke-width="3"/><circle cx="100" cy="100" r="86" fill="#f7f4ea"/>',i;
  for(i=0;i<60;i++){var a=i*6*Math.PI/180,big=i%5===0,r0=big?72:78;s+='<line x1="'+(100+r0*Math.sin(a)).toFixed(1)+'" y1="'+(100-r0*Math.cos(a)).toFixed(1)+'" x2="'+(100+82*Math.sin(a)).toFixed(1)+'" y2="'+(100-82*Math.cos(a)).toFixed(1)+'" stroke="#39424b" stroke-width="'+(big?2.6:1)+'"/>'}
  for(i=1;i<=12;i++){var b=i*30*Math.PI/180;s+='<text x="'+(100+62*Math.sin(b)).toFixed(1)+'" y="'+(106-62*Math.cos(b)).toFixed(1)+'" text-anchor="middle" font-size="18" font-weight="700" fill="#13181d" font-family="Arial,sans-serif">'+i+'</text>'}
  var ha=(h%12+mi/60)*30,ma=mi*6;
  s+='<rect x="96.5" y="56" width="7" height="48" rx="3.5" fill="#13181d" transform="rotate('+ha+' 100 100)"/><rect x="97.5" y="28" width="5" height="76" rx="2.5" fill="#b53a2c" transform="rotate('+ma+' 100 100)"/><circle cx="100" cy="100" r="7" fill="#c9a227"/>';
  return '<div style="max-width:230px;margin:0 auto">'+svg("0 0 200 200",s)+'</div>';
};
V.ruler=function(x0,x1,total){
  total=total||6;var X=20,PI=(340-X)/total,s='',i;
  s+='<rect x="'+(X+x0*PI)+'" y="22" width="'+((x1-x0)*PI)+'" height="26" rx="4" fill="#9aa7b2" stroke="#39424b" stroke-width="2"/><rect x="'+(X+x0*PI-8)+'" y="18" width="10" height="34" rx="3" fill="#6b7782" stroke="#39424b" stroke-width="2"/>';
  s+='<rect x="'+X+'" y="64" width="'+(total*PI)+'" height="48" rx="4" fill="#ffd54a" stroke="#7a5a00" stroke-width="2"/>';
  for(i=0;i<=total*8;i++){var xx=X+i*PI/8,len=i%8===0?24:(i%4===0?18:(i%2===0?13:8));s+='<line x1="'+xx.toFixed(1)+'" y1="64" x2="'+xx.toFixed(1)+'" y2="'+(64+len)+'" stroke="#13181d" stroke-width="'+(i%8===0?2:1)+'"/>';if(i%8===0)s+='<text x="'+xx.toFixed(1)+'" y="'+(64+len+14)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#13181d" font-family="Arial,sans-serif">'+(i/8)+'</text>'}
  s+='<line x1="'+(X+x0*PI)+'" y1="52" x2="'+(X+x0*PI)+'" y2="64" stroke="#ff5d4d" stroke-width="2" stroke-dasharray="3 2"/><line x1="'+(X+x1*PI)+'" y1="52" x2="'+(X+x1*PI)+'" y2="64" stroke="#ff5d4d" stroke-width="2" stroke-dasharray="3 2"/>';
  return svg("0 0 360 124",s);
};
function wedge(cx,cy,R,a0,a1){var x0=cx+R*Math.cos(a0),y0=cy+R*Math.sin(a0),x1=cx+R*Math.cos(a1),y1=cy+R*Math.sin(a1);return"M"+cx+" "+cy+"L"+x0.toFixed(1)+" "+y0.toFixed(1)+"A"+R+" "+R+" 0 "+((a1-a0)>Math.PI?1:0)+" 1 "+x1.toFixed(1)+" "+y1.toFixed(1)+"Z"}
V.pie=function(n,d,cx,cy,R,col){
  cx=cx||100;cy=cy||100;R=R||80;var s='',i;
  for(i=0;i<d;i++){var a0=-Math.PI/2+i*2*Math.PI/d,a1=a0+2*Math.PI/d;s+='<path d="'+wedge(cx,cy,R,a0+.01,a1-.01)+'" fill="'+(i<n?(col||"#ffc928"):"#25323f")+'" stroke="#9db0c1" stroke-width="2.5"/>'}
  return s;
};
V.pies=function(n,d){return '<div style="max-width:210px;margin:0 auto">'+svg("0 0 200 200",V.pie(n,d))+'</div>'};
V.bar=function(n,d,y,w){
  y=y||10;w=w||300;var s='',i;for(i=0;i<d;i++)s+='<rect x="'+(10+i*w/d)+'" y="'+y+'" width="'+(w/d)+'" height="34" fill="'+(i<n?"#3ea0ff":"#25323f")+'" stroke="#9db0c1" stroke-width="2.5"/>';
  return s;
};
V.bars=function(a,b){return svg("0 0 320 112",V.bar(a[0],a[1],10)+V.bar(b[0],b[1],62)+'<text x="4" y="32" font-size="1" fill="none">.</text>')};
V.rect=function(l,w,grid,lab){
  var u=Math.min(34,Math.floor(300/l),Math.floor(150/w)),s='',i,j,X=36,Y=20;
  s+='<rect x="'+X+'" y="'+Y+'" width="'+(l*u)+'" height="'+(w*u)+'" fill="#3b82d6" opacity=".35" stroke="#9fd1ff" stroke-width="3"/>';
  if(grid){for(i=1;i<l;i++)s+='<path d="M'+(X+i*u)+' '+Y+'V'+(Y+w*u)+'" stroke="#9fd1ff" stroke-width="1"/>';for(j=1;j<w;j++)s+='<path d="M'+X+' '+(Y+j*u)+'H'+(X+l*u)+'" stroke="#9fd1ff" stroke-width="1"/>'}
  if(lab!==false)s+='<text x="'+(X+l*u/2)+'" y="'+(Y-5)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Arial,sans-serif">'+l+' units</text><text x="'+(X-6)+'" y="'+(Y+w*u/2+5)+'" text-anchor="end" font-size="15" font-weight="700" fill="#fff" font-family="Arial,sans-serif">'+w+'</text>';
  return svg("0 0 "+(l*u+60)+" "+(w*u+36),s);
};
V.thermo=function(t,lo,hi){
  lo=lo===undefined?-10:lo;hi=hi===undefined?40:hi;var y=function(v){return 150-(v-lo)/(hi-lo)*130},s='<rect x="50" y="14" width="18" height="150" rx="9" fill="#dfe8ee" stroke="#8aa0b0" stroke-width="2"/><circle cx="59" cy="168" r="15" fill="#ff5d4d" stroke="#8a1f16" stroke-width="2"/><rect x="55" y="'+y(t)+'" width="8" height="'+(168-y(t))+'" fill="#ff5d4d"/>',v;
  for(v=lo;v<=hi;v+=10){s+='<path d="M70 '+y(v)+'H80" stroke="#9db0c1" stroke-width="2"/><text x="86" y="'+(y(v)+4)+'" font-size="12" fill="#cfd9e2" font-family="Arial,sans-serif">'+v+'°</text>'}
  return '<div style="max-width:150px;margin:0 auto">'+svg("0 0 130 190",s)+'</div>';
};
V.circuit=function(o){
  var s='',lit=o.batt&&!o.gap&&o.sw!=="open"&&o.bulb!==false&&!o.loose;
  s+='<rect width="360" height="190" rx="8" fill="#0f5a3a"/>';
  var path=o.gap?'M60 60V30H300V60M300 120V160H210M60 120V160H150':'M60 60V30H300V160H60V120M60 60V120';
  s+='<path d="'+path+'" fill="none" stroke="#e58f3e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
  if(o.batt!==false)s+='<rect x="38" y="60" width="44" height="60" rx="6" fill="#1f2a35" stroke="#0d1319" stroke-width="2"/><rect x="38" y="76" width="44" height="18" fill="#ffc928"/><text x="60" y="89" text-anchor="middle" font-size="14" font-weight="700" fill="#13181d" font-family="Arial,sans-serif">+ −</text>';
  else s+='<rect x="38" y="60" width="44" height="60" rx="6" fill="none" stroke="#6ad6a2" stroke-width="2" stroke-dasharray="5 4"/><text x="60" y="95" text-anchor="middle" font-size="12" fill="#6ad6a2" font-family="Arial,sans-serif">no battery</text>';
  if(lit)s+='<circle cx="300" cy="95" r="44" fill="#ffd65e" opacity=".55"/>';
  s+='<circle cx="300" cy="95" r="22" fill="'+(lit?'#ffe27a':'#dfe8ee')+'" stroke="#8aa0b0" stroke-width="2.5"/><path d="M291 105L294 91L300 101L306 91L309 105" fill="none" stroke="#8a6a1a" stroke-width="2.4"/>';
  if(o.sw){var open=o.sw==="open";s+='<circle cx="150" cy="160" r="6" fill="#c9a227"/><circle cx="210" cy="160" r="6" fill="#c9a227"/><path d="M150 160L'+(open?'204 126':'210 160')+'" stroke="#eef3f7" stroke-width="6" stroke-linecap="round"/>'}
  if(o.gap)s+='<rect x="146" y="140" width="68" height="40" rx="8" fill="none" stroke="#6ad6a2" stroke-width="2" stroke-dasharray="5 4"/>';
  return svg("0 0 360 190",s);
};
V.moon=function(k){
  var f=[0,.25,.5,.75,1,.75,.5,.25][k],waxing=k<4,R=60,s='<circle cx="80" cy="80" r="'+R+'" fill="#1a2433" stroke="#4a5c6e" stroke-width="2"/>';
  if(f>0){var rx=R*Math.abs(1-2*f),sw=f>.5?1:0;
    var d='M80 '+(80-R)+'A'+R+' '+R+' 0 0 1 80 '+(80+R)+'A'+rx+' '+R+' 0 0 '+sw+' 80 '+(80-R)+'Z';
    s+='<path d="'+d+'" fill="#f4f1d8" transform="'+(waxing?'':'translate(160 0) scale(-1 1)')+'"/>'}
  return '<div style="max-width:170px;margin:0 auto">'+svg("0 0 160 160",s)+'</div>';
};
V.gears=function(a,b,dir){
  var s='',gp=function(t,ro,ri){var p=[],n=t*4,i;for(i=0;i<n;i++){var an=i/n*Math.PI*2,k=i%4,rad=(k===1||k===2)?ro:ri;p.push((Math.cos(an)*rad).toFixed(1)+","+(Math.sin(an)*rad).toFixed(1))}return"M"+p.join("L")+"Z"};
  s+='<g transform="translate(90,90)"><path d="'+gp(a,52,44)+'" fill="#aab4bd" stroke="#39424b" stroke-width="2"/><circle r="12" fill="#39424b"/><text y="6" text-anchor="middle" font-size="15" font-weight="700" fill="#13181d" font-family="Arial,sans-serif">A</text></g>';
  var rb=b>=a?64:38;
  s+='<g transform="translate('+(90+44+rb+6)+',90)"><path d="'+gp(b,rb+8,rb)+'" fill="#d8b04a" stroke="#6b4f00" stroke-width="2"/><circle r="12" fill="#6b4f00"/><text y="6" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Arial,sans-serif">B</text></g>';
  s+='<text x="90" y="24" text-anchor="middle" font-size="20" fill="#3ee0ff" font-family="Arial,sans-serif">'+(dir==="cw"?"↻":"↺")+'</text>';
  return svg("0 0 "+(90+44+rb*2+80)+" 180",s);
};
LE.V=V;

/* ===== MATH: 36 levels ===== */
ERR("carry","Forgets to carry (regroup) when adding or multiplying","<b>Carrying:</b> when a column adds up to 10 or more, write the ones digit and <b>carry 1</b> to the next column. Example: 27 + 15 → 7 + 5 = 12, write 2, carry 1 → 2 + 1 + 1 = 4 → <b>42</b>.");
ERR("smallbig","Subtracts the smaller digit from the bigger one in each column","<b>Borrowing:</b> if the top digit is smaller, borrow 10 from the next column. Example: 42 − 17 → 12 − 7 = 5, then 3 − 1 = 2 → <b>25</b>. The top number always stays on top.");
ERR("opswap","Mixes up adding and subtracting (or multiplying and dividing)","<b>Read the sign:</b> + means put together, − means take away, × means equal groups, ÷ means share equally. Circle the sign before you start.");
ERR("adddenom","Adds the bottom numbers when adding fractions","<b>Same-size pieces:</b> when fractions have the same bottom number, add only the tops. The bottom stays the same. 1/4 + 2/4 = 3/4 (not 3/8).");
ERR("flipfrac","Reads fractions upside down","<b>Fractions:</b> the <b>bottom</b> number tells how many equal parts the whole is cut into. The <b>top</b> number tells how many parts we are talking about.");
ERR("unshaded","Counts the empty parts instead of the shaded parts","<b>Count the colored parts</b> for the top number, and <b>all the parts</b> for the bottom number.");
ERR("swapdig","Swaps the tens and ones digits","<b>Place value:</b> the left digit is the tens, the right digit is the ones. 47 means 4 tens and 7 ones, not 7 tens and 4 ones.");
ERR("digit","Uses a digit's face value instead of its place value","<b>Place value:</b> a digit's value depends on where it sits. In 47, the 4 is worth <b>40</b> because it is in the tens place.");
ERR("countcoins","Counts how many coins instead of how much they are worth","<b>Coins:</b> add up what each coin is worth: penny 1¢, nickel 5¢, dime 10¢, quarter 25¢. Start with the biggest coins.");
ERR("hands","Mixes up the hour hand and the minute hand","<b>Clocks:</b> the <b>short</b> hand shows the hour. The <b>long</b> hand shows the minutes (each number is 5 minutes).");
ERR("addmult","Adds when the problem needs multiplying","<b>Multiplying</b> is adding the same number again and again. 4 × 3 means 3 + 3 + 3 + 3 = 12, not 4 + 3.");
ERR("shift","Forgets to shift (add a zero) when multiplying by tens","<b>Multi-digit multiplying:</b> when you multiply by the tens digit, the answer is worth ten times more. 14 × 12 = 14 × 10 + 14 × 2 = 140 + 28 = <b>168</b>.");
ERR("rem","Mixes up the quotient and the remainder","<b>Division with leftovers:</b> 17 ÷ 5 = 3 <b>R2</b>: 5 fits in 17 three whole times (quotient), and 2 are left over (remainder).");
ERR("align","Does not line up the decimal points","<b>Decimals:</b> always line up the decimal points before adding or subtracting. 3.25 + 1.4 → 3.25 + 1.40 = <b>4.65</b>.");
ERR("pa","Mixes up perimeter and area","<b>Perimeter</b> is the distance <i>around</i> (add all the sides). <b>Area</b> is the space <i>inside</i> (length × width).");
ERR("order","Works left to right and ignores order of operations","<b>Order of operations:</b> do parentheses first, then × and ÷, then + and −. 2 + 3 × 4 = 2 + 12 = <b>14</b>.");
ERR("inverse","Uses the wrong operation to undo in an equation","<b>Equations:</b> do the <b>opposite</b> operation on both sides. x + 5 = 12 → subtract 5 → x = 7.");
ERR("longer","Thinks a decimal with more digits is bigger","<b>Compare decimals:</b> line them up. 0.5 = 0.50, and 0.50 is bigger than 0.45 even though 0.45 has more digits.");
ERR("subpct","Subtracts the percent as if it were a plain number","<b>Percent</b> means 'out of 100'. 25% of 40 is 40 ÷ 4 = 10. (50% = half, 25% = a quarter, 10% = divide by 10.)");
ERR("negsign","Makes a sign mistake with negative numbers","<b>Number line:</b> adding a positive moves right, adding a negative moves left. −3 + 5: start at −3, move 5 to the right → <b>2</b>.");
ERR("median","Mixes up mean, median, and mode","<b>Mode</b> = shows up most. <b>Median</b> = the middle number when sorted. <b>Mean</b> = add them all, divide by how many.");
ERR("bigdenom","Thinks a bigger bottom number means a bigger fraction","<b>Fractions:</b> the bigger the bottom number, the <b>smaller</b> each piece. 1/3 of a pizza is bigger than 1/5 of the same pizza.");
function E(t){return '<b style="font-size:1.6em">'+t+' = ?</b>'}
function mixed(w,n,d){return '<span style="display:inline-flex;align-items:center;gap:3px">'+w+fr(n,d)+'</span>'}
function money(c){return (c/100).toFixed(2)}
function tstr(h,m){return h+":"+pad2(m)}
function qf(v){var w=Math.floor(v/4),q=v%4;return w+(q===0?"":q===1?"¼":q===2?"½":"¾")}
function numItem(txt,ans,errs,vis,why,hint,tag,f){var o=nOpts(ans,errs,f);return mk(E(txt),vis,o.right,o.wrongs,why||(txt+" = "+(f?f(ans):ans)),hint||"Take your time and check your work.",tag||("n|"+txt))}

def("M","Which number is bigger?",9,function(d){
  var hi=[10,20,50,99][d],a=r(1,hi),b=r(1,hi),gap=[3,2,1,1][d],t=0;while(Math.abs(a-b)<gap&&t++<30)b=r(1,hi);if(a===b)b=a+1;
  var big=r(0,1)===1,ans=big?Math.max(a,b):Math.min(a,b),oth=ans===a?b:a;
  return mk('Which number is <b>'+(big?'bigger':'smaller')+'</b>?',V.cards([a,b]),String(ans),[String(oth)],ans+' is '+(big?'bigger':'smaller')+' than '+oth+'.','Think about which one comes later when you count.','cmp|'+a+'|'+b+'|'+big,2);
});
def("M","Add within 10",10,function(d){
  var ans=r(d>=2?7:2,[5,8,10,10][d]),a=r(1,ans-1),b=ans-a;
  return numItem(a+' + '+b,ans,[],d<2?V.frame(a,b,"add"):"",null,"Count all the dots: blue and orange.","a10|"+a+"|"+b);
});
def("M","Subtract within 10",10,function(d){
  var a=r(d>=2?7:3,[6,8,10,10][d]),b=r(1,a-1),ans=a-b;
  return numItem(a+' − '+b,ans,[{v:a+b,e:"opswap"}],d<2?V.frame(a,b,"sub"):"",null,"Start with all the dots, then cross out the red ones.","s10|"+a+"|"+b);
});
def("M","Add within 20",12,function(d){
  var a,b;if(d===0){a=r(2,9);b=r(1,Math.min(5,14-a))}else if(d===1){a=r(6,9);b=r(3,9)}else if(d===2){a=r(7,9);b=r(7,9)}else{a=r(10,16);b=r(3,9)}
  var ans=a+b;return numItem(a+' + '+b,ans,[{v:ans-10,e:"carry"},{v:Math.abs(a-b),e:"opswap"}],"",null,"Make a ten first: "+a+" + "+(10-a>0&&10-a<=b?(10-a)+" = 10, then add "+(b-(10-a)):b)+".","a20|"+a+"|"+b);
});
def("M","Subtract within 20",12,function(d){
  var a,b;if(d===0){a=r(11,15);b=r(1,a-10)}else if(d===1){a=r(12,18);b=r(a-9,9)}else if(d===2){a=r(13,18);b=r(6,9)}else{a=r(15,20);b=r(6,12)}
  if(b>=a)b=a-1;var ans=a-b;return numItem(a+' − '+b,ans,[{v:a+b,e:"opswap"},{v:ans+10,e:"carry"}],"",null,"Count up from "+b+" to "+a+".","s20|"+a+"|"+b);
});
def("M","Skip counting",14,function(d){
  var s=pick([[2,5,10],[3,4],[6,7,8,9],[25,50,100]][d]),st=r(0,3)*s,seq=[],i;for(i=0;i<5;i++)seq.push(st+i*s);
  var k=r(2,4),ans=seq[k];seq[k]="?";
  var o=nOpts(ans,[{v:ans+1},{v:ans-1},{v:ans+s,e:"skip"},{v:ans-s,e:"skip"}]);
  return mk('Count by <b>'+s+'s</b>. What number is missing?',V.cards(seq),o.right,o.wrongs,'Counting by '+s+'s: '+seq.map(function(x){return x==="?"?ans:x}).join(", ")+'.','Add '+s+' each time.','skip|'+s+'|'+st+'|'+k);
});
def("M","Place value: tens and ones",16,function(d){
  var t,o;
  if(d===0){t=r(1,5);o=r(0,9);var n=t*10+o,q=nOpts(n,[{v:o*10+t,e:"swapdig"},{v:t+o,e:"digit"}]);return mk('How many in all?',V.blocks(t,o),q.right,q.wrongs,t+' tens and '+o+' ones is '+n+'.','Each blue rod is 10. Each orange cube is 1.','pv0|'+t+'|'+o)}
  if(d===1){t=r(2,9);o=r(1,9);var tens=r(0,1)===1,dg=tens?t:o,val=tens?t*10:o,q1=nOpts(val,[{v:dg,e:"digit"},{v:tens?o:t*10,e:"swapdig"}]);return mk('What is the <b>value</b> of the <b>'+dg+'</b> in <b>'+t+''+o+'</b>?',V.big(t+''+o),q1.right,q1.wrongs,'In '+t+o+', the '+dg+' is worth '+val+'.','Which place is the '+dg+' in: tens or ones?','pv1|'+t+o+'|'+tens)}
  if(d===2){var h=r(1,9),tt=r(1,9),oo=r(1,9),n3=h*100+tt*10+oo,q2=nOpts(oo,[{v:oo*10,e:"digit"},{v:oo*100,e:"digit"}]);return mk('<b>'+n3+' = '+h*100+' + '+tt*10+' + ?</b>',"",q2.right,q2.wrongs,n3+' = '+h*100+' + '+tt*10+' + '+oo+'.','What is left after the hundreds and tens?','pv2|'+n3)}
  var n4=r(11,99)*10+r(0,9)*0,q3=nOpts(n4/10,[{v:n4,e:"digit"},{v:n4/100,e:"digit"}]);return mk('How many <b>tens</b> are in <b>'+n4+'</b>?',V.big(n4),q3.right,q3.wrongs,n4+' has '+n4/10+' tens.','Cut off the last zero.','pv3|'+n4);
});
function addNoReg(d){var a1=r(1,[3,5,7,9][d]),b1=r(1,9-a1>0?9-a1:1),a0=d===0?0:r(0,8),b0=d===0?0:r(0,9-a0);return[a1*10+a0,b1*10+b0]}
def("M","Add within 100 (no carrying)",14,function(d){var p=addNoReg(d),a=p[0],b=p[1],ans=a+b;return numItem(a+' + '+b,ans,[{v:ans+10},{v:Math.abs(a-b),e:"opswap"}],"",null,"Add the tens, then add the ones.","a100n|"+a+"|"+b)});
def("M","Subtract within 100 (no borrowing)",14,function(d){var a1=r(2,[5,7,9,9][d]),b1=r(1,a1-1),a0=d===0?0:r(1,9),b0=d===0?0:r(0,a0),a=a1*10+a0,b=b1*10+b0,ans=a-b;return numItem(a+' − '+b,ans,[{v:a+b,e:"opswap"},{v:ans+10}],"",null,"Subtract the ones, then the tens.","s100n|"+a+"|"+b)});
def("M","Add within 100 (carrying)",16,function(d){
  var a0=r(2,9),b0=r(10-a0,9),a1=r(1,[3,5,7,8][d]),b1=r(1,[3,4,6,9][d]),a=a1*10+a0,b=b1*10+b0,ans=a+b;
  return numItem(a+' + '+b,ans,[{v:ans-10,e:"carry"},{v:ans+10},{v:Math.abs(a-b),e:"opswap"}],"",null,"Ones add to 10 or more. Carry 1 to the tens.","a100c|"+a+"|"+b);
});
def("M","Subtract within 100 (borrowing)",18,function(d){
  var a0=r(0,7),b0=r(a0+1,9),a1=r(3,[5,7,9,9][d]),b1=r(1,a1-1),a=a1*10+a0,b=b1*10+b0,ans=a-b,wrong=Math.abs(a1-b1)*10+(b0-a0);
  return numItem(a+' − '+b,ans,[{v:wrong,e:"smallbig"},{v:ans+10},{v:a+b,e:"opswap"}],"",null,"The top ones digit is too small. Borrow 10 from the tens.","s100b|"+a+"|"+b);
});
def("M","Counting coins",18,function(d){
  var L=[],i,n;
  if(d===0){n=r(1,4);for(i=0;i<n;i++)L.push(10);n=r(1,5);for(i=0;i<n;i++)L.push(1)}
  else if(d===1){n=r(1,3);for(i=0;i<n;i++)L.push(10);n=r(1,3);for(i=0;i<n;i++)L.push(5);n=r(0,3);for(i=0;i<n;i++)L.push(1)}
  else if(d===2){n=r(1,3);for(i=0;i<n;i++)L.push(25);n=r(0,2);for(i=0;i<n;i++)L.push(10);n=r(0,2);for(i=0;i<n;i++)L.push(5)}
  else{n=r(2,4);for(i=0;i<n;i++)L.push(25);n=r(1,3);for(i=0;i<n;i++)L.push(10);n=r(1,2);for(i=0;i<n;i++)L.push(5);n=r(0,3);for(i=0;i<n;i++)L.push(1)}
  var sum=L.reduce(function(a,b){return a+b},0),o=nOpts(sum,[{v:L.length,e:"countcoins"},{v:sum+5},{v:sum-5}],function(v){return v+"¢"});
  return mk('How much money is this?',V.coins(L),o.right,o.wrongs,'Added up, the coins are worth '+sum+'¢.','Start with the biggest coins and add on.','coin|'+L.join(","));
});
def("M","Time: hours and half hours",16,function(d){
  var h=r(1,12),mi=d===0?0:(d===1?30:pick([0,30])),ans=tstr(h,mi),W=[{h:tstr(h%12+1,mi),e:"hour"},{h:tstr((h+10)%12+1,mi),e:"hour"},{h:tstr(h,mi===0?30:0),e:"hands"},{h:tstr(mi===0?6:h===12?1:h,mi===0?0:h*5%60),e:"hands"}];
  return mk('What time is it?',V.clock(h,mi),ans,W,'The short hand is on '+h+(mi?' and the long hand is on the 6':' and the long hand is on the 12')+', so it is '+ans+'.','Short hand = hour. Long hand = minutes.','clk1|'+h+'|'+mi);
});
def("M","Time: quarter hours and 5 minutes",20,function(d){
  var h=r(1,12),pool=[[15,45],[5,10,15,20,25,30,35,40,45,50,55],[1,2,3,4,6,7,8,9,11,12,13,14,16,17,18,19,21,22,23,24,26,27,28,29],[15,30,45,5,10,20]][d],mi=pick(pool);
  if(d===3){var add=pick([15,30,45]),t0=h*60+mi,t1=t0+add,h2=Math.floor(t1/60)%12||12,m2=t1%60,ans2=tstr(h2,m2);
    return mk('It is the time on the clock. What time will it be in <b>'+add+' minutes</b>?',V.clock(h,mi),ans2,[tstr(h2%12+1,m2),tstr(h2,(m2+add)%60),tstr(h,(mi+add)%60)],'Start at '+tstr(h,mi)+' and add '+add+' minutes: '+ans2+'.','Count on from the time shown.','clk3|'+h+'|'+mi+'|'+add)}
  var ans=tstr(h,mi);
  return mk('What time is it?',V.clock(h,mi),ans,[{h:tstr(h,(mi+5)%60)},{h:tstr(h%12+1,mi)},{h:tstr(h,(mi+55)%60)},{h:tstr(Math.floor(mi/5)||12,h*5%60),e:"hands"}],'It is '+ans+'.','Each number on the clock is 5 minutes.','clk2|'+h+'|'+mi);
});
def("M","Multiplying with arrays",18,function(d){
  var rw=[r(2,2),5,r(2,5),r(3,6)][d],cl=r(2,[5,6,8,8][d]),ans=rw*cl;
  return mk('How many dots in all? ('+rw+' rows of '+cl+')',V.array(rw,cl),String(ans),[{h:String(rw+cl),e:"addmult"},{h:String(ans+rw)},{h:String(ans-cl)}],rw+' × '+cl+' = '+ans+'.','Count one row, then count by that number.','arr|'+rw+'|'+cl);
});
def("M","Times tables: 3s and 4s",12,function(d){
  var a=pick(d<2?[3,4]:[2,3,4,5,10]),b=r(1,d===0?5:10);
  if(d===3){var f=r(2,10),prod=a*f,o=nOpts(f,[{v:prod-a},{v:f+1},{v:f+2}]);
    return mk('<b style="font-size:1.6em">'+a+' × ? = '+prod+'</b>',"",o.right,o.wrongs,a+' × '+f+' = '+prod+'.','What do you multiply '+a+' by to get '+prod+'?',"t34m|"+a+"|"+f)}
  var ans=a*b;return numItem(a+' × '+b,ans,[{v:a+b,e:"addmult"},{v:ans+a},{v:ans-a}],"",null,"Count by "+a+"s, "+b+" times.","t34|"+a+"|"+b);
});
def("M","Times tables: 6 through 12",14,function(d){
  var a=pick(d===0?[6,7]:[6,7,8,9,11,12]),b=r(2,d<2?9:12),ans=a*b;
  if(d===3){var miss=r(3,12),prod=a*miss,o3=nOpts(miss,[{v:prod-a},{v:miss+1},{v:miss-1<1?miss+2:miss-1}]);return mk('<b style="font-size:1.6em">? × '+a+' = '+prod+'</b>',"",o3.right,o3.wrongs,'? × '+a+' = '+prod+' because '+a+' × '+miss+' = '+prod+'.','Divide '+prod+' by '+a+'.',"t712m|"+a+"|"+miss)}
  return numItem(a+' × '+b,ans,[{v:a+b,e:"addmult"},{v:ans+a},{v:ans-b},{v:ans+10}],"",null,"Break it up: "+a+" × "+b+" = "+a+" × "+(b-1)+" + "+a+".","t712|"+a+"|"+b);
});
def("M","Division facts",16,function(d){
  var b=r(2,[5,9,10,12][d]),q=r(2,[6,9,10,12][d]),a=b*q;
  if(d===2){var item=pick(["bolts","nuts","washers","screws"]);return mk('<b>'+a+' '+item+'</b> are shared equally into <b>'+b+' boxes</b>. How many in each box?',V.big(a+' ÷ '+b),String(q),[{h:String(a-b),e:"opswap"},{h:String(a*b),e:"opswap"},{h:String(q+1)},{h:String(q-1)}],a+' ÷ '+b+' = '+q+'.','Think: '+b+' times what makes '+a+'?','div2|'+a+'|'+b)}
  return numItem(a+' ÷ '+b,q,[{v:a*b,e:"opswap"},{v:a-b,e:"opswap"},{v:q+1}],"","","Think: "+b+" times what number makes "+a+"?","div|"+a+"|"+b);
});
def("M","Add and subtract 3-digit numbers",24,function(d){
  var a,b,op;
  if(d===0){op="+";a=r(1,4)*100+r(1,4)*10+r(1,4);b=r(1,4)*100+r(1,4)*10+r(1,4)}
  else if(d===1){op="+";a=r(2,6)*100+r(2,8)*10+r(4,9);b=r(1,3)*100+r(1,5)*10+r(5,9)}
  else if(d===2){op="−";a=r(5,9)*100+r(1,5)*10+r(0,4);b=r(1,4)*100+r(1,4)*10+r(5,9)}
  else{op="−";a=r(4,9)*100+r(0,0)*10+r(0,3);b=r(1,3)*100+r(1,8)*10+r(4,9)}
  var ans=op==="+"?a+b:a-b;if(ans<0){var t=a;a=b;b=t;ans=-ans}
  var errs=op==="+"?[{v:ans-10,e:"carry"},{v:ans+10},{v:ans-100,e:"carry"}]:[{v:ans+10,e:"smallbig"},{v:ans+100,e:"smallbig"},{v:a+b,e:"opswap"}];
  return numItem(a+' '+op+' '+b,ans,errs,"",null,op==="+"?"Add ones, then tens, then hundreds. Carry when needed.":"Borrow from the next column when the top digit is too small.","a3|"+a+op+b);
});
def("M","Measuring with a ruler",22,function(d){
  var x0=0,x1,unit=d===0?8:(d===1?4:2);
  if(d<3){x1=unit*(d===0?r(1,5):(d===1?r(2,11):r(3,22)));}
  else{x0=r(1,2)*8;x1=x0+2*r(3,12)}
  if(x1>46)x1=46-(46%unit);var len=x1-x0;
  var fs=["","⅛","¼","⅜","½","⅝","¾","⅞"],q=function(e){return Math.floor(e/8)+fs[e%8]};
  var ans=q(len)+" in",W=[{h:q(len+unit)+" in"},{h:q(Math.max(unit,len-unit))+" in"},{h:q(len+(unit===8?4:unit===4?2:4))+" in"}];
  if(d===3)W.unshift({h:q(x1)+" in",e:"start"});
  return mk(d===3?'How long is the bolt? (It does <b>not</b> start at 0.)':'How long is the bolt?',V.ruler(x0/8,x1/8,6),ans,W,'The bolt is '+ans+' long.','Look at where the bolt ends, and where it starts.','rul|'+x0+'|'+x1);
});
ERR("start","Reads where an object ends without subtracting where it starts","<b>Measuring:</b> if the object does not start at 0, subtract the starting number from the ending number.");
ERR("skip","Counts by the wrong amount when skip counting","<b>Skip counting:</b> look at the first two numbers to find how much each jump is.");
ERR("hour","Reads the hour hand wrong","<b>Clocks:</b> the short hand points to the hour. Check which number it is closest to (before the next hour).");
function miniPie(n,d){return'<svg viewBox="0 0 200 200" width="72" height="72" style="vertical-align:middle">'+V.pie(n,d)+'</svg>'}
var GRIDS={4:[2,2],6:[2,3],8:[2,4],9:[3,3],10:[2,5],12:[3,4]};
def("M","Fractions: parts of a whole",18,function(d){
  var den=pick([[2,3,4],[2,3,4,5,6],[3,4,5,6,8],[4,5,6,8,10,12]][d]),n=r(1,den-1);
  var fmt=pick(d===0?["pie","bar","set","word"]:["pie","bar","grid","set","pick","word","word"]);
  if(fmt==="grid"&&!GRIDS[den])fmt="bar";
  var ans=fr(n,den),W=[{h:fr(den,n),e:"flipfrac"},{h:fr(den-n,den),e:"unshaded"},{h:fr(n,den+1)},{h:fr(Math.min(n+1,den),den)},{h:fr(Math.max(1,n-1),den)}];
  W=W.filter(function(w){return w.h!==ans});
  var why=n+' out of '+den+' equal parts, so it is '+n+'/'+den+'.',hint='Count the colored parts for the top number. Count all the parts for the bottom number.';
  if(fmt==="pie")return mk('What fraction of the circle is shaded?',V.pies(n,den),ans,W,why,hint,'fpie|'+n+'|'+den);
  if(fmt==="bar")return mk('What fraction of the bar is colored?',svg("0 0 320 54",V.bar(n,den,10,300)),ans,W,why,hint,'fbar|'+n+'|'+den);
  if(fmt==="grid"){var g=GRIDS[den],cells=shuf(Array.apply(null,{length:den}).map(function(_,i){return i})).slice(0,n),u=40,s='',i;
    for(i=0;i<den;i++){var rx=i%g[1],ry=Math.floor(i/g[1]);s+='<rect x="'+(4+rx*u)+'" y="'+(4+ry*u)+'" width="'+(u-4)+'" height="'+(u-4)+'" rx="5" fill="'+(cells.indexOf(i)>=0?'#ffc928':'#25323f')+'" stroke="#9db0c1" stroke-width="2"/>'}
    return mk('What fraction of the squares are yellow?','<div style="max-width:'+(g[1]*60)+'px;margin:0 auto">'+svg("0 0 "+(g[1]*u+4)+" "+(g[0]*u+4),s)+'</div>',ans,W,why,hint,'fgrid|'+n+'|'+den+'|'+cells.sort().join(""))}
  if(fmt==="set"){var col=pick([["red","#e8302a"],["blue","#1e7bff"],["green","#37d67a"],["orange","#ff9f1a"]]),thing=pick(["balls","marbles","lights","buttons"]),ord=shuf(Array.apply(null,{length:den}).map(function(_,i){return i<n})),ss='';
    ord.forEach(function(on,i){ss+='<circle cx="'+(26+i*44)+'" cy="26" r="18" fill="'+(on?col[1]:'#e9eef2')+'" stroke="#39424b" stroke-width="2.5"/>'});
    return mk('What fraction of the '+thing+' are <b>'+col[0]+'</b>?','<div style="max-width:'+(den*48)+'px;margin:0 auto">'+svg("0 0 "+(den*44+8)+" 52",ss)+'</div>',ans,W,n+' of the '+den+' '+thing+' are '+col[0]+', so it is '+n+'/'+den+'.','Count the '+col[0]+' ones for the top number. Count them all for the bottom number.','fset|'+n+'|'+den+'|'+col[0]+'|'+ord.map(Number).join(""))}
  if(fmt==="pick"){var opts=[{h:miniPie(den-n,den),e:"unshaded"},{h:miniPie(n,Math.min(12,den+1))},{h:miniPie(Math.min(den-1,n+1),den)},{h:miniPie(Math.max(1,n-1),den)}];
    return mk('Which picture shows <b>'+fr(n,den)+'</b>?',"",miniPie(n,den),opts,'The circle with '+n+' of its '+den+' parts shaded shows '+n+'/'+den+'.','Find the circle cut into '+den+' equal parts. Then count the shaded ones.','fpick|'+n+'|'+den)}
  var food=pick([["pizza","slices"],["pie","pieces"],["chocolate bar","squares"],["sandwich","pieces"],["cake","slices"]]),who=pick(["Sam","Ben","Leo","Omar","Jay","Dev","Max","Eli"]),left=r(0,1)===1&&d>=1;
  var q='A '+food[0]+' is cut into <b>'+den+' equal '+food[1]+'</b>. '+who+' eats <b>'+n+'</b>. What fraction '+(left?'is <b>left</b>':'did he eat')+'?';
  var a2=left?fr(den-n,den):ans,W2=[{h:left?ans:fr(den-n,den),e:"unshaded"},{h:fr(left?n:den,left?den:n),e:"flipfrac"},{h:fr(left?den-n:n,den+1)},{h:fr(1,den)}].filter(function(w){return w.h!==a2});
  return mk(q,V.emoji(food[0]==="pizza"?"🍕":food[0]==="pie"?"🥧":food[0]==="cake"?"🎂":food[0]==="sandwich"?"🥪":"🍫"),a2,W2,left?(den-n)+' of the '+den+' '+food[1]+' are left: '+(den-n)+'/'+den+'.':who+' ate '+n+' of '+den+' '+food[1]+': '+n+'/'+den+'.','The bottom number is how many '+food[1]+' in all.','fword|'+food[0]+'|'+who+'|'+n+'|'+den+'|'+left);
});
def("M","Fractions: compare and equal",22,function(d){
  var a,b,den;
  if(d===0){den=r(4,8);a=r(1,den-2);b=r(a+1,den-1);return mk('Which fraction is <b>bigger</b>?',V.bars([a,den],[b,den]),fr(b,den),[fr(a,den)],fr(b,den)+' has more parts shaded than '+fr(a,den)+'.','Same size pieces: more pieces = bigger.','fc0|'+a+'|'+b+'|'+den,2)}
  if(d===1){var x=r(2,5),y=r(x+1,x+4);return mk('Which fraction is <b>bigger</b>?',V.bars([1,x],[1,y]),fr(1,x),[{h:fr(1,y),e:"bigdenom"}],fr(1,x)+' is bigger: cutting into fewer pieces makes bigger pieces.','Bigger bottom number = smaller pieces.','fc1|'+x+'|'+y,2)}
  if(d===2){var f=pick([[1,2],[1,3],[2,3],[3,4],[1,4]]),m=r(2,4),top=f[0]*m,bot=f[1]*m,o=nOpts(top,[{v:f[0]+m,e:"adddenom"},{v:f[0]}]);
    return mk(fr(f[0],f[1])+' = '+fr('?',bot),V.bars([f[0],f[1]],[top,bot]),o.right,o.wrongs,fr(f[0],f[1])+' = '+fr(top,bot)+' (multiply top and bottom by '+m+').','Whatever you multiply the bottom by, multiply the top by too.','fe|'+f+'|'+m)}
  var pairs=[[2,3,3,5],[3,4,2,3],[5,6,3,4],[3,5,1,2],[4,5,3,4]],p=pick(pairs),v1=p[0]/p[1],v2=p[2]/p[3],big=v1>v2?[p[0],p[1]]:[p[2],p[3]],sm=v1>v2?[p[2],p[3]]:[p[0],p[1]];
  return mk('Which fraction is <b>bigger</b>?',V.bars([p[0],p[1]],[p[2],p[3]]),fr(big[0],big[1]),[fr(sm[0],sm[1])],fr(big[0],big[1])+' is bigger.','Look at the bars. Which one is shaded more?','fc3|'+p,2);
});
def("M","Add and subtract fractions (same bottom)",24,function(d){
  var den=r(3,[8,8,10,8][d]),n1=r(1,den-2),n2=r(1,den-n1-(d===2?0:1)),sub=d===1,a,b,ans;
  if(d===3){n1=r(den-2,den-1);n2=r(2,den-1);ans=fr(n1+n2,den);return mk(E(fr(n1,den)+' + '+fr(n2,den)).replace('?','?'),V.big(fr(n1,den)+' + '+fr(n2,den)),ans,[{h:fr(n1+n2,den*2),e:"adddenom"},{h:fr(n1+n2,den+1)},{h:fr(Math.abs(n1-n2),den)}],fr(n1,den)+' + '+fr(n2,den)+' = '+fr(n1+n2,den)+' (more than 1 whole).','Add the tops. Keep the bottom.','fa3|'+n1+'|'+n2+'|'+den)}
  if(sub){a=r(3,den-1);b=r(1,a-1);ans=fr(a-b,den);return mk(E(fr(a,den)+' − '+fr(b,den)),"",ans,[{h:fr(a-b,0>1?1:den-den+1),e:"adddenom"},{h:fr(a+b,den),e:"opswap"},{h:fr(a-b,den-1)}],fr(a,den)+' − '+fr(b,den)+' = '+fr(a-b,den)+'.','Subtract the tops. The bottom stays the same.','fs|'+a+'|'+b+'|'+den)}
  var sum=n1+n2;ans=sum===den?"1":fr(sum,den);
  return mk(E(fr(n1,den)+' + '+fr(n2,den)),V.bars([n1,den],[n2,den]),ans,[{h:fr(sum,den*2),e:"adddenom"},{h:fr(sum,den+1)},{h:fr(Math.max(1,n1-n2),den)}],fr(n1,den)+' + '+fr(n2,den)+' = '+(sum===den?"1 whole":fr(sum,den))+'.','Add the tops. Keep the bottom the same.','fa|'+n1+'|'+n2+'|'+den);
});
def("M","Multiply a 2-digit number by 1 digit",24,function(d){
  var b=r(2,[3,5,6,9][d]),a;
  if(d===0){a=r(1,3)*10+r(1,3)}else if(d===1){a=r(1,3)*10+r(4,9)}else{a=r(12,49)}
  var ans=a*b,t=Math.floor(a/10),o=a%10,drop=(t*b)*10+(o*b)%10;
  return numItem(a+' × '+b,ans,[{v:drop,e:"carry"},{v:ans+10},{v:ans-10},{v:a+b,e:"addmult"}],"",null,"Multiply the ones, carry, then multiply the tens.","m21|"+a+"|"+b);
});
def("M","Division with remainders",28,function(d){
  var b=r(2,[5,9,9,9][d]),q=r(3,[12,15,40,12][d]),rem=d===0?0:r(1,b-1),a=b*q+rem;
  if(d===3){var box=r(4,9),nuts=r(20,80),qq=Math.floor(nuts/box),rr=nuts%box;
    return mk('You have <b>'+nuts+' bolts</b>. A box holds <b>'+box+'</b>. How many <b>full boxes</b> can you fill, and how many bolts are left over?',V.big(nuts+' ÷ '+box),qq+" R"+rr,[{h:rr+" R"+qq,e:"rem"},{h:(qq+1)+" R"+rr},{h:qq+" R"+(rr+1>=box?rr-1:rr+1),e:"rem"}],nuts+' ÷ '+box+' = '+qq+' R'+rr+'.','How many times does '+box+' fit in '+nuts+'?','dr3|'+nuts+'|'+box)}
  var ans=rem?q+" R"+rem:String(q);
  if(!rem){var o=nOpts(q,[{v:a*b,e:"opswap"},{v:q+1}]);return mk(E(a+' ÷ '+b),"",o.right,o.wrongs,a+' ÷ '+b+' = '+q+'.','Think: '+b+' times what makes '+a+'?','dv|'+a+'|'+b)}
  return mk(E(a+' ÷ '+b),"",ans,[{h:rem+" R"+q,e:"rem"},{h:(q+1)+" R"+rem},{h:q+" R"+(rem+1>=b?rem-1:rem+1),e:"rem"}],a+' ÷ '+b+' = '+q+' R'+rem+'.','How many whole times does '+b+' fit? What is left?','dr|'+a+'|'+b);
});
def("M","Decimals: tenths",22,function(d){
  var t=r(1,9);
  if(d===0){return mk('<b>'+t+' tenths</b> is written as…',V.pies(t,10),"0."+t,[{h:t+".0",e:"digit"},{h:"0.0"+t,e:"digit"},{h:"0."+(10-t)}],t+' tenths = 0.'+t+'.','The first place after the point is tenths.','dc0|'+t)}
  if(d===1){return mk('Which decimal is marked on the number line?',V.numline(0,1,[{v:t/10,l:"?"}],.1),"0."+t,[{h:"0."+(t===9?8:t+1)},{h:"0."+(t===1?2:t-1)},{h:t+".0",e:"digit"}],'It is at '+t+' tenths = 0.'+t+'.','Count the little ticks from 0.','dc1|'+t)}
  if(d===2){var a=r(1,9)/10,b=(r(10,a*10===1?9:Math.max(10,a*10*10-1))+0)/100;if(b>=a)b=a-0.05;b=Math.round(b*100)/100;if(b<=0)b=0.03;var big=a>b?a:b;return mk('Which is <b>bigger</b>?',V.cards([a.toFixed(a*10%1?2:1),b.toFixed(2)]),(a>b?a.toFixed(a*10%1?2:1):b.toFixed(2)),[{h:(a>b?b.toFixed(2):a.toFixed(a*10%1?2:1)),e:"longer"}],'Write '+a+' as '+a.toFixed(2)+'. Then compare.','Line up the decimal points. Add zeros.','dc2|'+a+'|'+b,2)}
  var m=pick([[1,4],[3,4],[1,2],[1,5]]),dec=m[0]/m[1];return mk('<b>'+dec+'</b> is the same as which fraction?',"",fr(m[0],m[1]),[fr(m[1],m[0]),fr(m[0]+1,m[1]),fr(1,10)],dec+' = '+m[0]+'/'+m[1]+'.','Think of money: 0.25 is a quarter.','dc3|'+dec);
});
def("M","Add and subtract decimals",26,function(d){
  var a,b,op="+";
  if(d===0){a=r(1,5)/10;b=r(1,4)/10}else if(d===1){a=r(10,50)/10;b=r(11,29)/10}else if(d===2){a=r(100,500)/100;b=r(110,290)/100}else{a=10;b=r(100,999)/100;op="−"}
  a=Math.round(a*100)/100;b=Math.round(b*100)/100;var ans=Math.round((op==="+"?a+b:a-b)*100)/100;
  var f=function(v){return v.toFixed(2).replace(/0$/,function(){return d<2?"":"0"}).replace(/\.$/,"")},fx=function(v){return d<2?v.toFixed(1):v.toFixed(2)};
  var W=[{h:fx(ans+0.9<10?ans+0.9:ans-0.9),e:"align"},{h:fx(ans+0.1)},{h:fx(Math.max(0.1,ans-0.1))},{h:fx(ans+1),e:"carry"}];
  return mk(E(fx(a)+' '+op+' '+fx(b)),V.big(fx(a)+'<br>'+op+' '+fx(b)),fx(ans),W,fx(a)+' '+op+' '+fx(b)+' = '+fx(ans)+'.','Line up the decimal points first.','da|'+a+op+b);
});
def("M","Perimeter and area",26,function(d){
  var l=r(3,[8,8,9,10][d]),w=r(2,Math.min(l-1,[5,6,7,8][d])),p=2*(l+w),ar=l*w;
  if(d===0){var o=nOpts(p,[{v:ar,e:"pa"},{v:l+w}]);return mk('What is the <b>perimeter</b> (distance around) of this rectangle?',V.rect(l,w,false),o.right,o.wrongs,'Add all four sides: '+l+' + '+w+' + '+l+' + '+w+' = '+p+'.','Add up all four sides.','pa0|'+l+'|'+w)}
  if(d===1){var o1=nOpts(ar,[{v:p,e:"pa"},{v:l+w}]);return mk('What is the <b>area</b> (squares inside) of this rectangle?',V.rect(l,w,true),o1.right,o1.wrongs,'Area = '+l+' × '+w+' = '+ar+'.','Count the squares, or multiply length × width.','pa1|'+l+'|'+w)}
  if(d===2){var fence=r(0,1)===1;var q=fence?nOpts(p,[{v:ar,e:"pa"}]):nOpts(ar,[{v:p,e:"pa"}]);return mk(fence?'A garden is <b>'+l+' ft by '+w+' ft</b>. How many feet of <b>fence</b> go all the way around it?':'A floor is <b>'+l+' ft by '+w+' ft</b>. How many <b>square feet of tile</b> cover it?',V.rect(l,w,false),q.right,q.wrongs,fence?'Fence = perimeter = '+p+'.':'Tile = area = '+ar+'.','Around = perimeter. Inside = area.','pa2|'+l+'|'+w+'|'+fence)}
  var o3=nOpts(w,[{v:ar-l,e:"opswap"},{v:l+w}]);return mk('A rectangle has an <b>area of '+ar+'</b> and a length of <b>'+l+'</b>. What is the width?',V.big(ar+' = '+l+' × ?'),o3.right,o3.wrongs,ar+' ÷ '+l+' = '+w+'.','Area = length × width. Divide to find the missing side.','pa3|'+ar+'|'+l);
});
def("M","Multiply 2-digit by 2-digit",32,function(d){
  var a,b;
  if(d===0){a=r(11,29);b=pick([10,20,30])}else if(d===1){a=r(11,19);b=r(11,15)}else if(d===2){a=r(12,35);b=r(12,25)}else{a=r(23,59);b=r(21,48)}
  var ans=a*b,b1=Math.floor(b/10),b0=b%10,wrong=a*b1+a*b0;
  var W=[{v:wrong,e:"shift"},{v:ans+10},{v:ans-a},{v:ans+a}];
  return numItem(a+' × '+b,ans,W,"",null,"Split "+b+" into "+b1*10+" + "+b0+". Multiply each part. Add.","m22|"+a+"|"+b);
});
def("M","Mixed numbers and unlike denominators",34,function(d){
  var den,n,w;
  if(d===0){den=r(3,5);w=r(1,3);n=r(1,den-1);var imp=w*den+n;return mk('Write <b>'+fr(imp,den)+'</b> as a mixed number.',"",mixed(w,n,den),[{h:mixed(w+1,n,den)},{h:mixed(w,den-n,den)},{h:mixed(w,n,den+1)}],fr(imp,den)+' = '+w+' and '+n+'/'+den+'.','How many whole groups of '+den+' fit in '+imp+'?','mn0|'+imp+'|'+den)}
  if(d===1){den=r(2,5);w=r(1,3);n=r(1,den-1);var imp1=w*den+n;return mk('Write <b>'+mixed(w,n,den)+'</b> as an improper fraction.',"",fr(imp1,den),[{h:fr(w+n,den),e:"flipfrac"},{h:fr(w*n,den)},{h:fr(imp1,den+1)}],w+' × '+den+' + '+n+' = '+imp1+', so '+fr(imp1,den)+'.','Whole × bottom + top.','mn1|'+w+'|'+n+'|'+den)}
  var pairs=d===2?[[1,2,1,4],[1,2,1,8],[1,4,1,8],[1,3,1,6],[2,3,1,6],[1,2,1,6]]:[[1,3,1,4],[1,2,1,3],[2,3,1,4],[3,4,1,6],[1,5,1,10],[3,5,1,2]],p=pick(pairs);
  var lcm=p[1]*p[3]/gcd(p[1],p[3]),top=p[0]*lcm/p[1]+p[2]*lcm/p[3],g=gcd(top,lcm),ans=top/g+"/"+lcm/g;
  var ansH=(lcm/g===1)?String(top/g):fr(top/g,lcm/g);
  return mk(E(fr(p[0],p[1])+' + '+fr(p[2],p[3])),"",ansH,[{h:fr(p[0]+p[2],p[1]+p[3]),e:"adddenom"},{h:fr(p[0]+p[2],Math.max(p[1],p[3]))},{h:fr(top/g+1,lcm/g)}],fr(p[0],p[1])+' + '+fr(p[2],p[3])+' = '+ansH.replace(/<[^>]*>/g,"")+'.','Make the bottoms the same first.','mn2|'+p);
});
function gcd(a,b){return b?gcd(b,a%b):a}
def("M","Percent",34,function(d){
  var n,p,ans;
  if(d===0){p=pick([50,100,25]);n=p===25?r(1,10)*4:r(1,12)*2;ans=n*p/100}
  else if(d===1){p=pick([10,25,50,20]);n=pick([20,40,60,80,100,120,200]);ans=n*p/100}
  else if(d===2){var price=pick([20,40,60,80,100]),off=pick([10,25,50,20]),dis=price*off/100;
    var q=nOpts(price-dis,[{v:dis,e:"subpct"},{v:price-off,e:"subpct"}],function(v){return "$"+v});
    return mk('A tool costs <b>$'+price+'</b>. It is <b>'+off+'% off</b>. What is the <b>sale price</b>?',V.big(off+'% off $'+price),q.right,q.wrongs,off+'% of $'+price+' is $'+dis+'. $'+price+' − $'+dis+' = $'+(price-dis)+'.','Find the discount first. Then subtract it from the price.','pc2|'+price+'|'+off)}
  else{p=pick([5,15,20,30,75]);n=pick([40,60,80,120,200]);ans=n*p/100}
  var o=nOpts(ans,[{v:n-p,e:"subpct"},{v:p,e:"subpct"},{v:n*p/10}]);
  return mk('What is <b>'+p+'%</b> of <b>'+n+'</b>?',V.big(p+'% of '+n),o.right,o.wrongs,p+'% of '+n+' = '+ans+'.',p===50?'50% is half.':(p===25?'25% is a quarter.':'10% is dividing by 10. Build from that.'),'pc|'+p+'|'+n);
});
def("M","Rates and unit rates",34,function(d){
  var u,q,t;
  if(d===0){u=r(2,9);q=r(3,8);t=u*q;var o=nOpts(u,[{v:t-q,e:"opswap"},{v:q}],function(v){return "$"+v});return mk('<b>'+q+' bolts</b> cost <b>$'+t+'</b>. How much is <b>one</b> bolt?',V.big('$'+t+' ÷ '+q),o.right,o.wrongs,'$'+t+' ÷ '+q+' = $'+u+' each.','Divide the price by how many.','rt0|'+u+'|'+q)}
  if(d===1){var mph=r(3,9)*10,h=r(2,5),o1=nOpts(mph,[{v:mph*h,e:"opswap"},{v:mph+h}]);return mk('A truck drives <b>'+mph*h+' miles</b> in <b>'+h+' hours</b>. How many miles <b>per hour</b>?',V.big(mph*h+' ÷ '+h),o1.right,o1.wrongs,mph*h+' ÷ '+h+' = '+mph+' mph.','Miles per hour = miles ÷ hours.','rt1|'+mph+'|'+h)}
  if(d===2){var sp=r(4,9)*10,hr=r(2,5),o2=nOpts(sp*hr,[{v:sp+hr,e:"addmult"},{v:sp*hr+sp}]);return mk('A car goes <b>'+sp+' miles per hour</b> for <b>'+hr+' hours</b>. How far does it go?',V.big(sp+' × '+hr),o2.right,o2.wrongs,sp+' × '+hr+' = '+sp*hr+' miles.','Distance = speed × time.','rt2|'+sp+'|'+hr)}
  var n1=r(3,6),c1=r(2,5)*n1+r(0,0),per1=c1/n1,n2=n1+r(2,4),per2=Math.round(per1*(r(80,125))/100*10)/10,c2=Math.round(per2*n2*100)/100;
  var A=Math.round(c1/n1*100)/100,Bp=Math.round(c2/n2*100)/100,bet=A<Bp?"A":"B";
  return mk('<b>Deal A:</b> '+n1+' for $'+c1.toFixed(2)+'. <b>Deal B:</b> '+n2+' for $'+c2.toFixed(2)+'. Which is the <b>better buy</b> (cheaper each)?',V.big('$'+A.toFixed(2)+' each vs $'+Bp.toFixed(2)+' each'),"Deal "+bet,["Deal "+(bet==="A"?"B":"A")],'Deal A is $'+A.toFixed(2)+' each. Deal B is $'+Bp.toFixed(2)+' each.','Divide each price by the number you get.','rt3|'+n1+'|'+c1+'|'+n2+'|'+c2,2);
});
def("M","Negative numbers",30,function(d){
  var a,b;
  if(d===0){a=r(1,9)*(-1);b=r(1,9);return mk('Which is <b>colder</b>?',V.cards(["−"+Math.abs(a)+"°","+"+b+"°"]),"−"+Math.abs(a)+"°",["+"+b+"°"],'Below zero is colder than above zero.','Negative numbers are below zero.','ng0|'+a+'|'+b,2)}
  if(d===1){var s=shuf([r(-9,-1),r(-9,-1),r(1,9),0].filter(function(x,i,ar){return ar.indexOf(x)===i}));var m=Math.min.apply(null,s);if(s.length<3)s=[-6,-2,3];var mn=Math.min.apply(null,s),sh=function(x){return x<0?"−"+Math.abs(x):String(x)};return mk('Which number is the <b>smallest</b>?',V.cards(s.map(sh)),sh(mn),s.filter(function(x){return x!==mn}).map(function(x){return{h:sh(x),e:(x<0?"negsign":null)}}),sh(mn)+' is farthest to the left on the number line.','The farther left, the smaller.','ng1|'+s,3)}
  if(d===2){a=r(-8,-1);b=r(2,9);var ans=a+b,sh2=function(x){return x<0?"−"+Math.abs(x):String(x)},o=nOpts(ans,[{v:a-b,e:"negsign"},{v:Math.abs(a)+b,e:"negsign"},{v:-(b-Math.abs(a)),e:"negsign"}],sh2);return mk(E(sh2(a)+' + '+b),V.numline(-10,10,[{v:a,l:sh2(a)}],1),o.right,o.wrongs,sh2(a)+' + '+b+' = '+sh2(ans)+'.','Start at '+sh2(a)+' and move '+b+' to the right.','ng2|'+a+'|'+b)}
  a=r(-9,-1);b=r(2,6);var ans3=a-b,sh3=function(x){return x<0?"−"+Math.abs(x):String(x)},o3=nOpts(ans3,[{v:a+b,e:"negsign"},{v:Math.abs(a)-b,e:"negsign"}],sh3);
  return mk(E(sh3(a)+' − '+b),V.numline(-15,5,[{v:a,l:sh3(a)}],1),o3.right,o3.wrongs,sh3(a)+' − '+b+' = '+sh3(ans3)+'.','Subtracting moves you to the left.','ng3|'+a+'|'+b);
});
def("M","Solving one-step equations",32,function(d){
  var x=r(2,12),a=r(2,9),f;
  if(d===0){f="x + "+a+" = "+(x+a);var o=nOpts(x,[{v:x+2*a,e:"inverse"},{v:a}]);return mk('Solve: <b>'+f+'</b>',V.big(f),o.right,o.wrongs,'Subtract '+a+' from both sides: x = '+x+'.','Do the opposite of adding '+a+'.','eq0|'+f)}
  if(d===1){var ty=pick(["x − "+a+" = "+(x-a>0?x-a:1),a+"x = "+a*x]);var isMul=ty.indexOf("x")>0&&ty.indexOf("=")>ty.indexOf("x")&&/^\d/.test(ty);if(isMul){var o1=nOpts(x,[{v:a*x*a,e:"inverse"},{v:a*x-a,e:"inverse"},{v:a*x+a,e:"inverse"}]);return mk('Solve: <b>'+ty+'</b>',V.big(ty),o1.right,o1.wrongs,'Divide both sides by '+a+': x = '+x+'.','Do the opposite of multiplying.','eq1|'+ty)}
    var xv=x;ty="x − "+a+" = "+x;xv=x+a;var o2=nOpts(xv,[{v:x-a,e:"inverse"},{v:a},{v:x*a,e:"inverse"}]);return mk('Solve: <b>'+ty+'</b>',V.big(ty),o2.right,o2.wrongs,'Add '+a+' to both sides: x = '+xv+'.','Do the opposite of subtracting '+a+'.','eq1b|'+ty)}
  if(d===2){f="x ÷ "+a+" = "+x;var o3=nOpts(x*a,[{v:x/a<1?x+a:Math.round(x/a),e:"inverse"},{v:x+a,e:"inverse"},{v:x-a,e:"inverse"}]);return mk('Solve: <b>'+f+'</b>',V.big(f),o3.right,o3.wrongs,'Multiply both sides by '+a+': x = '+x*a+'.','Do the opposite of dividing.','eq2|'+f)}
  var b=r(1,9);f=a+"x + "+b+" = "+(a*x+b);var o4=nOpts(x,[{v:a*x+b-b,e:"inverse"},{v:(a*x+b)/a,e:"inverse"},{v:x+b}]);
  return mk('Solve: <b>'+f+'</b>',V.big(f),o4.right,o4.wrongs,'Subtract '+b+' first, then divide by '+a+': x = '+x+'.','Undo the + first. Then undo the ×.','eq3|'+f);
});
def("M","Order of operations",34,function(d){
  var a=r(2,9),b=r(2,9),c=r(2,6),e,ans,wrong;
  if(d===0){e=a+" + "+b+" × "+c;ans=a+b*c;wrong=(a+b)*c}
  else if(d===1){e="("+a+" + "+b+") × "+c;ans=(a+b)*c;wrong=a+b*c}
  else if(d===2){var dd=r(1,a);e=a+" × "+c+" − "+dd+" × "+r(1,1);ans=a*c-dd;wrong=(a*c-dd)*1+dd}
  else{e=a+" + "+c+"² ";ans=a+c*c;wrong=(a+c)*(a+c)}
  var o=nOpts(ans,[{v:wrong,e:"order"},{v:ans+c},{v:ans-1}]);
  return mk(E(e),V.big(e),o.right,o.wrongs,e+' = '+ans+'.','Multiply or divide before you add or subtract (but do parentheses first).','oo|'+e);
});
def("M","Mean, median, and mode",36,function(d){
  var n=d<2?5:(d===2?5:7),L=[],i;
  var base=r(3,9);for(i=0;i<n;i++)L.push(base+r(-2,3));
  if(d===0){var m=pick(L);L[0]=m;L[1]=m}
  var sorted=L.slice().sort(function(a,b){return a-b}),med=sorted[Math.floor(n/2)],sum=L.reduce(function(a,b){return a+b},0),mean=Math.round(sum/n*10)/10;
  if(d===2||d===3){var adj=sum%n;if(adj){L[0]+=n-adj;sorted=L.slice().sort(function(a,b){return a-b});med=sorted[Math.floor(n/2)];sum=L.reduce(function(a,b){return a+b},0);mean=sum/n}}
  var cnt={},mode=L[0];L.forEach(function(x){cnt[x]=(cnt[x]||0)+1});Object.keys(cnt).forEach(function(k){if(cnt[k]>cnt[mode])mode=+k});
  var ask=d===0?"mode":(d===1?"median":(d===2?"mean":pick(["mean","median"]))),ans=ask==="mode"?mode:(ask==="median"?med:mean);
  var o=nOpts(ans,[{v:ask==="median"?mean:med,e:"median"},{v:ask==="mean"?med:mean,e:"median"},{v:Math.max.apply(null,L)}]);
  return mk('Find the <b>'+ask+'</b> of these numbers.',V.cards(L),o.right,o.wrongs,'The '+ask+' is '+ans+'.',ask==="mode"?'Mode = the number that shows up most.':(ask==="median"?'Put them in order. The median is in the middle.':'Add them all up and divide by how many there are.'),'st|'+L+'|'+ask);
});

/* ===== READING & WORDS (1 of 2): levels 1-17 ===== */
ERR("bd","Mixes up look-alike letters (b/d/p/q) or similar sounds","<b>Look and listen:</b> say the word slowly and stretch the first sound. <b>b</b> has its belly on the right, <b>d</b> has its belly on the left.");
ERR("vowel","Chooses the wrong vowel sound in a word","<b>Vowels</b> (a, e, i, o, u) make the middle sound in short words. Say the word slowly: c-<b>a</b>-t. Which vowel do you hear?");
ERR("magice","Forgets the silent e that makes a vowel say its name","<b>Silent e:</b> a final e makes the vowel before it say its own name. cap → cape, kit → kite, hop → hope.");
ERR("plural","Uses the wrong rule to make more than one","<b>Plurals:</b> most words add -s. Words ending in s, x, ch, sh add -es. Words ending in consonant + y change y to -ies. Some change completely (foot → feet).");
ERR("caps","Forgets capital letters or end marks in sentences","<b>Sentences</b> start with a capital letter and end with a . ? or ! Names, days, and places also start with capitals.");
ERR("tense","Mixes up past and present verbs","<b>Verbs</b> show when something happens: today we <i>jump</i> (present), yesterday we <i>jumped</i> (past). Some change completely: go → went.");
ERR("homo","Mixes up words that sound the same","<b>Homophones</b> sound the same but mean different things. Ask: what does the sentence mean? (there = place, their = belongs to them, they're = they are)");
ERR("prefix","Misses what a prefix or suffix changes","<b>Word parts:</b> un- and dis- mean not; re- means again; -less means without; -ful means full of. Take the word apart to find the meaning.");
var LET="abcdefghijklmnopqrstuvwxyz".split("");
var BEG=[["ball","⚽","b"],["bus","🚌","b"],["cat","🐱","c"],["car","🚗","c"],["dog","🐶","d"],["duck","🦆","d"],["fish","🐟","f"],["fire","🔥","f"],["goat","🐐","g"],["hat","🎩","h"],["hammer","🔨","h"],["lion","🦁","l"],["moon","🌙","m"],["mouse","🐭","m"],["nose","👃","n"],["pig","🐷","p"],["pizza","🍕","p"],["rabbit","🐰","r"],["ring","💍","r"],["sun","☀️","s"],["snake","🐍","s"],["tent","⛺","t"],["tree","🌳","t"],["van","🚐","v"],["wolf","🐺","w"],["zebra","🦓","z"],["key","🔑","k"],["jeans","👖","j"]];
var ENDS=[["cat","🐱","t"],["dog","🐶","g"],["pig","🐷","g"],["sun","☀️","n"],["hat","🎩","t"],["bus","🚌","s"],["van","🚐","n"],["bed","🛏️","d"],["web","🕸️","b"],["cup","☕","p"],["fox","🦊","x"],["bug","🐛","g"]];
var CONF={b:["d","p","q"],d:["b","p","q"],p:["q","b","d"],q:["p","d","b"],m:["n","w","h"],n:["m","h","r"],f:["v","t","s"],v:["f","w","b"],s:["z","c","f"],z:["s","x","c"],w:["m","v","u"]};
def("L","Beginning sounds",12,function(d){
  var e;if(d===3){e=pick(ENDS);var ws=LET.filter(function(x){return x!==e[2]});return mk('Which letter does <b>'+e[0]+'</b> <b>end</b> with?',V.emoji(e[1]),e[2],shuf(ws).slice(0,3).map(function(x){return{h:x,e:CONF[e[2]]&&CONF[e[2]].indexOf(x)>=0?"bd":null}}),e[0]+' ends with the sound /'+e[2]+'/.','Say the word slowly. What sound do you hear last?','end|'+e[0],4)}
  e=pick(BEG);var c=CONF[e[2]]||[],W=(d>=1?c:[]).concat(shuf(LET.filter(function(x){return x!==e[2]&&c.indexOf(x)<0}))).slice(0,3);
  return mk('Which letter does <b>'+e[0]+'</b> start with?',V.emoji(e[1]),e[2],W.map(function(x){return{h:x,e:c.indexOf(x)>=0?"bd":null}}),e[0]+' starts with the sound /'+e[2]+'/.','Sound the word out slowly and listen to the first sound.','beg|'+e[0],4);
});
var CVC=[["cat","🐱"],["dog","🐶"],["pig","🐷"],["sun","☀️"],["hat","🎩"],["bed","🛏️"],["bus","🚌"],["cup","☕"],["fox","🦊"],["bug","🐛"],["map","🗺️"],["bat","🦇"],["cap","🧢"],["van","🚐"],["web","🕸️"],["hen","🐔"],["log","🪵"],["pin","📌"],["pot","🍲"],["rug","🧶"],["jet","✈️"],["net","🥅"],["box","📦"],["wig","💇"]];
def("L","Spelling short words (CVC)",14,function(d){
  var e=pick(CVC),w=e[0],V0=["a","e","i","o","u"],mid=w.charAt(1),wrongs=[];
  V0.forEach(function(x){if(x!==mid)wrongs.push({h:w.charAt(0)+x+w.charAt(2),e:"vowel"})});
  if(d>=1){var sw={b:"d",d:"b",p:"q",t:"d",g:"j"};var l=w.charAt(w.length-1),l2=sw[l]||(l==="n"?"m":"t");wrongs.unshift({h:w.slice(0,2)+l2,e:"bd"});}
  if(d>=2){wrongs.unshift({h:w.charAt(0)+w.charAt(2)+mid});wrongs.unshift({h:w+w.charAt(2)});}
  return mk('Which is the correct spelling?',V.emoji(e[1]),w,wrongs,'The word is spelled '+w.split("").join("-")+'.','Say each sound: '+w.split("").join(" - ")+'.','cvc|'+w,d>=2?4:3);
});
var RH=[[["cat","🐱"],["hat","🎩"],["bat","🦇"]],[["bee","🐝"],["tree","🌳"],["key","🔑"]],[["moon","🌙"],["spoon","🥄"],["balloon","🎈"]],[["frog","🐸"],["dog","🐶"]],[["house","🏠"],["mouse","🐭"]],[["train","🚆"],["rain","🌧️"],["plane","✈️"]],[["boat","⛵"],["coat","🧥"],["goat","🐐"]],[["bear","🐻"],["pear","🍐"]],[["clock","🕒"],["sock","🧦"]],[["ring","💍"],["king","👑"]],[["truck","🚚"],["duck","🦆"]],[["fish","🐟"],["dish","🍽️"]],[["cake","🎂"],["snake","🐍"]],[["car","🚗"],["star","⭐"]]];
def("L","Rhyming words",12,function(d){
  var gi=r(0,RH.length-1),grp=RH[gi],t=pick(grp),cor=pick(grp.filter(function(x){return x!==t})),n=d===0?3:4,pool=[];
  RH.forEach(function(g,i){if(i!==gi)g.forEach(function(x){pool.push(x)})});
  var opts=[cor].concat(shuf(pool).slice(0,n-1)),pics=d<2;
  var o=shuf(opts).map(function(x){return{h:(pics?'<span class="em">'+x[1]+'</span><br>':'')+x[0],ok:x===cor}});
  return{p:'Which one rhymes with <b>'+t[0]+'</b>?',v:V.emoji(t[1],t[0]),o:o,w:t[0]+' and '+cor[0]+' rhyme: they end with the same sound.',hn:'Say both words. Do the endings sound the same?',sg:'rh|'+t[0]+'|'+cor[0],cols:2};
});
var SIGHT=[["The truck ___ red.","is","in","it"],["We ___ going to the park.","are","at","as"],["She ___ hello to me.","said","sat","say"],["I have a dog and ___ have a cat.","they","then","them"],["Can you come ___ me?","with","will","what"],["I ___ a new bike.","have","has","hat"],["___ is my best friend.","He","Be","We"],["Please ___ the door.","open","upon","over"],["We ___ at the shop.","were","went","where"],["Look at ___ big truck!","that","this","than"],["I like to ___ my bike.","ride","read","run"],["Where ___ you go?","did","dig","dad"],["Give ___ the wrench.","me","my","may"],["It is ___ cold today.","very","every","even"],["___ is the cat?","Where","Were","When"],["I ___ my coat on.","put","pat","pit"],["My dad ___ me a gift.","gave","give","gone"],["We will go ___ lunch.","after","every","over"],["Do you ___ the answer?","know","now","no"],["I want ___ eat.","to","too","two"],["She ___ a good friend.","is","its","if"],["Tell me ___ you did.","what","want","went"],["I will ___ you help.","let","lit","let's"],["Come here ___.","now","new","not"],["He ___ the ball far.","threw","through","though"],["We ___ eat at six.","always","almost","also"],["This is ___ own car.","our","or","out"],["Do ___ know him?","you","your","yours"]];
function bankGen(bank,tag,opt){
  opt=opt||{};
  return function(d){
    var n=bank.length,lo=[0,.2,.4,.55][d],hi=[.5,.7,.9,1][d],a=Math.floor(n*lo),b=Math.max(a+4,Math.floor(n*hi));
    var e=pick(bank.slice(a,Math.min(n,b))),wr=(e[2]||[]).slice();
    if(wr.length<3&&opt.pool){shuf(bank).forEach(function(x){if(wr.length<3&&x[1]!==e[1]&&wr.indexOf(x[1])<0)wr.push(x[1])})}
    return mk(e[0],e[5]||"",e[1],wr.map(function(w){return typeof w==="string"?{h:w,e:opt.err||null}:w}),e[3]||('The answer is '+plain(e[1])+'.'),e[4]||opt.hint||"Read it again slowly.",tag+"|"+plain(e[0])+"|"+plain(e[1]));
  };
}
function cz(arr){return arr.map(function(x){return[x[0],x[1],[x[2],x[3]].filter(Boolean)]})}
def("L","Sight words",15,bankGen(cz(SIGHT),"sw",{err:"homo",hint:"Read the whole sentence. Which word makes sense?"}));
var BLD=[["stop","st",["sp","sk"]],["frog","fr",["fl","gr"]],["flag","fl",["fr","gl"]],["clap","cl",["cr","cr"]],["trip","tr",["dr","br"]],["swim","sw",["sl","sm"]],["snap","sn",["sm","sp"]],["plan","pl",["bl","cl"]],["drum","dr",["tr","br"]],["grab","gr",["gl","br"]],["blue","bl",["pl","cl"]],["crab","cr",["cl","gr"]],["skip","sk",["st","sp"]],["spin","sp",["st","sn"]],["glad","gl",["gr","bl"]],["plug","pl",["bl","pr"]],["clock","cl",["cr","bl"]],["truck","tr",["dr","tw"]],["brick","br",["bl","dr"]],["sled","sl",["sp","sw"]],["stamp","st",["sp","sk"]],["train","tr",["dr","br"]]];
def("L","Blends (st, bl, tr...)",16,function(d){
  var e=pick(BLD),w=e[0],blank=w.slice(e[1].length),wr=e[2].slice();
  if(d>=2)wr.push(pick(["sh","ch","th"]));
  return mk('Which blend finishes the word?',V.big('<b>__'+blank+'</b>'),e[1],wr.map(function(x){return{h:x,e:"bd"}}),w+' starts with '+e[1]+'.','Say the word out loud. Listen to the two sounds at the start.','bld|'+w,d>=2?4:3);
});
var DIG=[["shop","sh","op",["ch","th"]],["ship","sh","ip",["ch","th"]],["fish","sh","fi",["ch","th"],1],["dish","sh","di",["ch","th"],1],["wish","sh","wi",["ch","th"],1],["chin","ch","in",["sh","th"]],["chip","ch","ip",["sh","th"]],["rich","ch","ri",["sh","th"],1],["lunch","ch","lun",["sh","th"],1],["much","ch","mu",["sh","th"],1],["thin","th","in",["sh","ch"]],["this","th","is",["sh","ch"]],["bath","th","ba",["sh","ch"],1],["math","th","ma",["sh","ch"],1],["then","th","en",["sh","ch"]],["whale","wh","ale",["sh","ch"]],["wheel","wh","eel",["sh","th"]],["white","wh","ite",["sh","th"]],["when","wh","en",["sh","th"]]];
def("L","Digraphs (sh, ch, th, wh)",16,function(d){
  var e=pick(DIG),pre=e[4]?e[2]:"",post=e[4]?"":e[2],disp=e[4]?pre+"__":"__"+post,wr=e[3].slice();if(d>=2)wr.push(e[1]==="wh"?"ph":"wh");
  return mk('Which letters finish the word?',V.big('<b>'+disp+'</b>'),e[1],wr.map(function(x){return{h:x,e:"bd"}}),'The word is '+(e[4]?e[2]+e[1]:e[1]+e[2])+'.','Two letters together make one sound: sh, ch, th, wh.','dig|'+e[0],d>=2?4:3);
});
var SE=[["cap","cape"],["tap","tape"],["kit","kite"],["hop","hope"],["tub","tube"],["pin","pine"],["not","note"],["cut","cute"],["rob","robe"],["plan","plane"],["mad","made"],["can","cane"],["hat","hate"],["fin","fine"],["rod","rode"],["mat","mate"],["bit","bite"],["slid","slide"]];
var SE2=[["I wear a ___ on my head.","cap","cape"],["I fly a ___ in the wind.","kite","kit"],["The puppy is so ___!","cute","cut"],["The ___ flies in the sky.","plane","plan"],["We went down the ___.","slide","slid"],["She ___ a cake for me.","made","mad"],["The weather is ___ today.","fine","fin"],["We ___ our bikes to school.","rode","rod"],["He walks with a ___.","cane","can"],["The dog might ___ you.","bite","bit"],["I ___ broccoli.","hate","hat"],["Dad wrote me a ___.","note","not"],["Please ___ the ball to me.","toss","tos"],["The ___ of the box is tight.","lid","lide"]];
def("L","Silent e (magic e)",16,function(d){
  var e=pick(SE);
  if(d===0)return mk('Add a silent <b>e</b> to <b>'+e[0]+'</b>. What new word do you make?',"",e[1],[{h:e[0]+"y",e:"magice"},{h:e[0]+e[0].charAt(e[0].length-1)+"e",e:"magice"},{h:e[0]+"ee",e:"magice"}],e[0]+' + e = '+e[1]+'.','The e is silent. It makes the vowel say its name.','se0|'+e[0],4);
  if(d===1)return mk('Which word has a <b>long</b> vowel sound (the vowel says its name)?',"",e[1],[{h:e[0],e:"magice"}],e[1]+' has the silent e, so the vowel is long.','Look for the silent e at the end.','se1|'+e[0],2);
  if(d===2){var q=pick(SE2);return mk('Which word fits? <b>'+q[0]+'</b>',"",q[1],[{h:q[2],e:"magice"}],'The word is '+q[1]+'.','Try both words in the sentence.','se2|'+q[0],2)}
  return mk('Which word is spelled correctly?',"",e[1],[{h:e[0]+"e"+e[0].charAt(e[0].length-1),e:"magice"},{h:e[1].replace(/e$/,"")+"ee",e:"magice"},{h:e[1].slice(0,-2)+e[1].slice(-1)+"e"}],'It is spelled '+e[1]+'.','Silent e goes at the very end.','se3|'+e[0],4);
});
var VT=[["rain","ai",["ay","ee","oa"]],["train","ai",["ay","ea","oo"]],["mail","ai",["ay","ee","ow"]],["tray","ay",["ai","ee","oa"]],["play","ay",["ai","ea","oy"]],["tree","ee",["ea","ai","oo"]],["feet","ee",["ea","oa","ai"]],["jeep","ee",["ea","ai","ow"]],["seat","ea",["ee","ai","oa"]],["leaf","ea",["ee","oo","ai"]],["boat","oa",["ow","oo","ou"]],["road","oa",["ow","oo","ea"]],["toad","oa",["ow","ou","oi"]],["soap","oa",["ow","oo","ea"]],["snow","ow",["oa","ou","oo"]],["moon","oo",["ou","oa","ow"]],["coin","oi",["oy","ou","oa"]],["boy","oy",["oi","ou","ow"]],["cloud","ou",["ow","oo","oa"]],["claw","aw",["au","ow","ay"]]];
def("L","Vowel teams (ai, ee, oa...)",18,function(d){
  var e=pick(VT),w=e[0],i=w.indexOf(e[1]),disp=w.slice(0,i)+"__"+w.slice(i+2),wr=e[2].slice(0,d<1?2:3);
  return mk('Which vowel team finishes the word?',V.big('<b>'+disp+'</b>'),e[1],wr.map(function(x){return{h:x,e:"vowel"}}),w+' has the vowel team '+e[1]+'.','Two vowels together make one sound. Say the word.','vt|'+w,d<1?3:4);
});
var RC=[["car","ar"],["star","ar"],["jar","ar"],["farm","ar"],["barn","ar"],["shark","ar"],["bird","ir"],["girl","ir"],["shirt","ir"],["fur","ur"],["burn","ur"],["turn","ur"],["nurse","ur"],["horn","or"],["fork","or"],["corn","or"],["storm","or"],["fern","er"],["her","er"],["tiger","er"]];
def("L","R-controlled vowels (ar, or, ir...)",18,function(d){
  var e=pick(RC),w=e[0],i=w.indexOf(e[1]),disp=w.slice(0,i)+"__"+w.slice(i+2),pool=["ar","or","ir","ur","er"].filter(function(x){return x!==e[1]});
  return mk('Which letters finish the word?',V.big('<b>'+disp+'</b>'),e[1],shuf(pool).slice(0,d<1?2:3).map(function(x){return{h:x,e:"vowel"}}),w+' is spelled with '+e[1]+'.','The r changes the vowel sound. Say the word slowly.','rc|'+w,d<1?3:4);
});
var PL=[["truck","trucks",0],["bolt","bolts",0],["wheel","wheels",0],["bike","bikes",0],["hammer","hammers",0],["tire","tires",0],["door","doors",0],["box","boxes",1],["bus","buses",1],["dish","dishes",1],["watch","watches",1],["brush","brushes",1],["fox","foxes",1],["wrench","wrenches",1],["glass","glasses",1],["baby","babies",2],["fly","flies",2],["city","cities",2],["leaf","leaves",2],["wolf","wolves",2],["shelf","shelves",2],["knife","knives",2],["foot","feet",3],["tooth","teeth",3],["child","children",3],["man","men",3],["woman","women",3],["mouse","mice",3],["goose","geese",3]];
def("L","Plurals (more than one)",16,function(d){
  var pool=PL.filter(function(x){return x[2]<=d}),e=d===0?pick(PL.filter(function(x){return x[2]<=1})):pick(pool.filter(function(x){return x[2]>=Math.max(0,d-1)}));
  var s=e[0],W=[{h:s+"s",e:"plural"},{h:s+"es",e:"plural"},{h:s.replace(/y$/,"ies"),e:"plural"},{h:s.replace(/f$|fe$/,"ves"),e:"plural"},{h:s+"en",e:"plural"}].filter(function(x){return x.h!==e[1]&&x.h!==s});
  return mk('More than one <b>'+s+'</b> is…',V.emoji(""),e[1],W,'One '+s+', two '+e[1]+'.',e[2]===1?'Words that end in s, x, ch, or sh add -es.':(e[2]===2?'Change the y to ies, or f to ves.':'Add -s to most words.'),'pl|'+s,4);
});
var CMP=[["sun","flower"],["rain","bow"],["foot","ball"],["cup","cake"],["tooth","brush"],["door","bell"],["sail","boat"],["air","plane"],["bed","room"],["butter","fly"],["pop","corn"],["snow","man"],["base","ball"],["star","fish"],["sea","shell"],["wind","mill"],["fire","fly"],["head","light"],["motor","cycle"],["wheel","chair"],["screw","driver"],["sand","box"],["back","pack"],["book","case"],["day","light"],["hand","shake"],["key","board"],["moon","light"],["pan","cake"],["tooth","paste"],["tea","spoon"],["wall","paper"],["work","shop"],["tool","box"],["race","car"],["door","knob"],["bath","tub"],["bird","house"]];
def("L","Compound words",18,function(d){
  var e=pick(CMP.slice(0,d<2?22:CMP.length)),ans=e[0]+e[1],W=shuf(CMP.filter(function(x){return x[0]+x[1]!==ans})).slice(0,3).map(function(x){return x[0]+x[1]});
  return mk('<b>'+e[0]+'</b> + <b>'+e[1]+'</b> = ?',"",ans,W,e[0]+' + '+e[1]+' = '+ans+'.','Put the two small words together to make one big word.','cw|'+ans,4);
});
var SY=[["dog",1],["cat",1],["truck",1],["wrench",1],["table",2],["robot",2],["pizza",2],["engine",2],["hammer",2],["tractor",2],["airplane",2],["banana",3],["elephant",3],["bicycle",3],["computer",3],["butterfly",3],["umbrella",3],["mechanic",3],["battery",3],["gasoline",3],["dinosaur",3],["helicopter",4],["motorcycle",4],["generator",4],["transportation",4],["electricity",5],["refrigerator",5]];
def("L","Counting syllables",16,function(d){
  var pool=SY.filter(function(x){return d===0?x[1]<=2:(d===1?x[1]<=3:(d===2?x[1]>=2:x[1]>=3))}),e=pick(pool),wr=[1,2,3,4,5].filter(function(x){return x!==e[1]});
  return mk('How many <b>syllables</b> (clap beats) are in <b>'+e[0]+'</b>?',"",String(e[1]),shuf(wr).slice(0,3).map(String),e[0]+' has '+e[1]+' syllable'+(e[1]>1?'s':'')+': '+e[0]+'.','Clap or tap your chin for each beat.','syl|'+e[0],4);
});
var ANT=[["hot","cold"],["up","down"],["big","small"],["fast","slow"],["day","night"],["in","out"],["wet","dry"],["full","empty"],["hard","soft"],["happy","sad"],["light","dark"],["old","new"],["loud","quiet"],["near","far"],["start","stop"],["open","close"],["win","lose"],["tight","loose"],["rough","smooth"],["strong","weak"],["push","pull"],["buy","sell"],["early","late"],["above","below"],["front","back"],["thick","thin"],["clean","dirty"],["brave","afraid"],["easy","hard"],["top","bottom"],["inside","outside"],["safe","dangerous"],["accept","refuse"],["ancient","modern"],["expand","shrink"],["increase","decrease"],["victory","defeat"],["generous","selfish"]];
def("L","Opposites",16,function(d){
  var n=ANT.length,e=pick(ANT.slice(Math.floor(n*[0,.2,.4,.6][d]),Math.floor(n*[.5,.7,.9,1][d]))),flip=r(0,1),w=flip?e[1]:e[0],ans=flip?e[0]:e[1],W=shuf(ANT.filter(function(x){return x!==e})).slice(0,3).map(function(x){return pick(x)});
  return mk('What is the <b>opposite</b> of <b>'+w+'</b>?',"",ans,W,w+' and '+ans+' are opposites.','An opposite means the reverse.','ant|'+w,4);
});
var SYN=[["big","large"],["small","tiny"],["fast","quick"],["happy","glad"],["begin","start"],["end","finish"],["smart","clever"],["mad","angry"],["tired","sleepy"],["shut","close"],["buy","purchase"],["fix","repair"],["choose","select"],["help","assist"],["huge","enormous"],["simple","easy"],["rapid","swift"],["brave","courageous"],["strange","odd"],["build","construct"],["damage","harm"],["quiet","silent"],["shout","yell"],["tidy","neat"],["ruin","destroy"],["exhausted","weary"],["observe","notice"],["difficult","challenging"]];
def("L","Words that mean the same",16,function(d){
  var n=SYN.length,e=pick(SYN.slice(Math.floor(n*[0,.2,.4,.6][d]),Math.floor(n*[.5,.7,.9,1][d]))),flip=r(0,1),w=flip?e[1]:e[0],ans=flip?e[0]:e[1],W=shuf(SYN.filter(function(x){return x!==e})).slice(0,3).map(function(x){return pick(x)});
  return mk('Which word means almost the <b>same</b> as <b>'+w+'</b>?',"",ans,W,w+' and '+ans+' mean almost the same.','Try each word in place of '+w+'.','syn|'+w,4);
});
var CAP=[["the truck is red","The truck is red."],["we go to the park","We go to the park."],["i like my new bike","I like my new bike."],["my dad fixes cars","My dad fixes cars."],["the dog ran home","The dog ran home."],["she has a blue hat","She has a blue hat."]];
var PUN=[["Can we go now","Can we go now?","Can we go now."],["What is your name","What is your name?","What is your name."],["Watch out","Watch out!","Watch out."],["Where is the wrench","Where is the wrench?","Where is the wrench."],["That was amazing","That was amazing!","That was amazing?"]];
var NAMES=[["sam and i went to detroit on monday","Sam and I went to Detroit on Monday."],["mia fixed the bike on saturday","Mia fixed the bike on Saturday."],["we visit michigan in july","We visit Michigan in July."],["mr. cruz opens the shop on friday","Mr. Cruz opens the shop on Friday."],["ben lives in chicago","Ben lives in Chicago."]];
var LST=[["We need bolts nuts and washers.","We need bolts, nuts, and washers."],["I packed a wrench a hammer and a saw.","I packed a wrench, a hammer, and a saw."],["She bought apples pears and grapes.","She bought apples, pears, and grapes."]];
def("L","Capitals and punctuation",18,function(d){
  if(d===0){var e=pick(CAP),w1=e[0].charAt(0).toUpperCase()+e[0].slice(1);return mk('Which sentence is written <b>correctly</b>?',"",e[1],[{h:e[0]+".",e:"caps"},{h:w1,e:"caps"},{h:e[0],e:"caps"}],'A sentence starts with a capital and ends with a period.','Check the first letter and the last mark.','cap0|'+e[1],4)}
  if(d===1){var p=pick(PUN);return mk('Which sentence has the <b>right end mark</b>?',"",p[1],[{h:p[2],e:"caps"},{h:p[0],e:"caps"},{h:p[0]+",",e:"caps"}],p[1].slice(-1)==="?"?'A question ends with a question mark.':'A strong feeling ends with an exclamation mark.','Is it a question, a statement, or an exclamation?','cap1|'+p[1],4)}
  if(d===2){var n=pick(NAMES),words=n[1].replace(/[.]$/,"").split(" "),low=words.map(function(w,i){return i===0?w:w.toLowerCase()}).join(" ")+".";return mk('Which sentence uses <b>capital letters</b> correctly?',"",n[1],[{h:n[0].charAt(0).toUpperCase()+n[0].slice(1)+".",e:"caps"},{h:low,e:"caps"},{h:n[0]+".",e:"caps"}],'Names, days, months, and places start with capitals.','Look for names, days, months, and cities.','cap2|'+n[1],4)}
  var l=pick(LST);return mk('Which sentence uses <b>commas</b> correctly?',"",l[1],[{h:l[0],e:"caps"},{h:l[1].replace(/, and/," and,"),e:"caps"},{h:l[1].replace(/,/g,"")+"",e:"caps"}],'Use commas to separate items in a list.','Put a comma between each thing in the list.','cap3|'+l[1],4);
});
var SENT=[["The dog runs fast.",["The","dog","runs","fast"]],["I like red trucks.",["I","like","red","trucks"]],["Mom drives a big van.",["Mom","drives","a","big","van"]],["We play at the park.",["We","play","at","the","park"]],["The cat sat on the mat.",["The","cat","sat","on","the","mat"]],["She fixed my bike today.",["She","fixed","my","bike","today"]],["Birds fly over the lake.",["Birds","fly","over","the","lake"]],["My sister reads a book.",["My","sister","reads","a","book"]],["The boys build a model car.",["The","boys","build","a","model","car"]],["A small bug crawled up the wall.",["A","small","bug","crawled","up","the","wall"]],["Dad checks the oil.",["Dad","checks","the","oil"]],["The truck stops at the light.",["The","truck","stops","at","the","light"]],["Jan rides her bike home.",["Jan","rides","her","bike","home"]],["We pump air into the tire.",["We","pump","air","into","the","tire"]],["The gear turns the wheel.",["The","gear","turns","the","wheel"]],["I fill the tank with gas.",["I","fill","the","tank","with","gas"]],["He wears a helmet to ride.",["He","wears","a","helmet","to","ride"]],["The boat floats on the water.",["The","boat","floats","on","the","water"]],["Our class visits the farm.",["Our","class","visits","the","farm"]],["She turns the key and starts the car.",["She","turns","the","key","and","starts","the","car"]],["Mia paints a picture of a rocket.",["Mia","paints","a","picture","of","a","rocket"]],["The little robot walks slowly.",["The","little","robot","walks","slowly"]],["A strong wind blew the hat away.",["A","strong","wind","blew","the","hat","away"]],["Tom holds the ladder for his dad.",["Tom","holds","the","ladder","for","his","dad"]]];
def("L","Putting words in order",18,function(d){
  var e=pick(SENT.slice(0,d<2?6:SENT.length)),ws=e[1],wrong=[],t=0;
  while(wrong.length<3&&t++<40){var c=ws.slice(),i=r(0,c.length-2),j=r(i+1,c.length-1),tmp=c[i];c[i]=c[j];c[j]=tmp;var s=c.join(" ");s=s.charAt(0).toUpperCase()+s.slice(1).replace(/^([A-Z])/,"$1")+".";if(c.join(" ")!==ws.join(" ")&&wrong.indexOf(s)<0&&s!==e[0])wrong.push(s)}
  return mk('Which sentence makes sense?',"",e[0],wrong,'The words are in the right order: '+e[0],'Read each one out loud. Which sounds right?','wo|'+e[0],4);
});
var NVA=[["The red truck zooms down the road.","truck","zooms","red"],["A tiny bird sings a song.","bird","sings","tiny"],["The big dog chases a cat.","dog","chases","big"],["My brother paints the old fence.","brother","paints","old"],["The loud engine roars.","engine","roars","loud"],["A shiny car races past us.","car","races","shiny"],["Our teacher reads a funny story.","teacher","reads","funny"],["The cold wind blows hard.","wind","blows","cold"],["The mechanic fixes a broken wheel.","mechanic","fixes","broken"],["Heavy rain falls on the roof.","rain","falls","heavy"],["The brave firefighter climbs the tall ladder.","firefighter","climbs","tall"],["Soft snow covers the quiet town.","snow","covers","quiet"]];
def("L","Nouns, verbs, and describing words",18,function(d){
  var e=pick(NVA),ask=d===0?"verb":(d===1?"noun":(d===2?"adj":pick(["verb","noun","adj"]))),idx={noun:1,verb:2,adj:3}[ask==="adj"?"adj":ask]||3;
  var ans=ask==="verb"?e[2]:(ask==="noun"?e[1]:e[3]),words=e[0].replace(/[.]/g,"").split(" ").filter(function(w){return w.length>2&&w!==ans&&["the","and","her","his","our","for"].indexOf(w.toLowerCase())<0}).slice(0,6),label={verb:"verb</b> (action word)",noun:"noun</b> (person, place, or thing)",adj:"describing word</b> (adjective)"}[ask];
  return mk('Which word is the <b>'+label+' in this sentence?',V.big(e[0]),ans,shuf(words).slice(0,3),ans+' is the '+ask+'.',ask==="verb"?'A verb shows action: what is happening?':(ask==="noun"?'A noun is a person, place, or thing.':'A describing word tells what something is like.'),'nva|'+e[0]+ask,4);
});

/* ===== READING & WORDS (2 of 2): levels 18-34 ===== */
ERR("seq","Mixes up the order of events","<b>Order words</b> help: first, next, then, last. Picture each step happening one after the other.");
ERR("detail","Picks a detail that is true but does not answer the question","<b>Check the question:</b> underline the question word (who, what, where, why). Then find that exact answer in the text.");
ERR("mainidea","Chooses a small detail instead of the main idea","<b>Main idea</b> = what the whole paragraph is about. Details are the small facts that support it.");
ERR("infer","Does not use clues to figure out what is not said","<b>Inferring:</b> use the clues in the text plus what you already know. Ask: what must be true?");
ERR("cause","Mixes up the cause and the effect","<b>Cause</b> = why something happened. <b>Effect</b> = what happened. Ask 'What happened?' (effect) and 'Why?' (cause).");
ERR("literal","Takes a figure of speech literally","<b>Figures of speech</b> do not mean the exact words. 'Piece of cake' does not mean cake: it means very easy.");
ERR("spell","Misspells tricky words","<b>Tricky words:</b> look at the word, say it by syllables, and picture the hard part. Writing it three times helps your memory.");
var NAMES2=["Sam","Mia","Ben","Lena","Omar","Rosa","Jay","Nina","Leo","Tara","Dev","Ana"],OBJ=["bike","truck","kite","drum","robot","wagon","scooter","boat","wrench","skateboard"],ADJ=["red","blue","big","small","green","old","new","shiny"],PLC=["park","shop","barn","beach","garage","lake","school","hill","farm","yard"];
def("L","Reading: who, what, where",16,function(d){
  var n=pick(NAMES2),n2=pick(NAMES2.filter(function(x){return x!==n})),o=pick(OBJ),a=pick(ADJ),p=pick(PLC),o2=pick(OBJ.filter(function(x){return x!==o})),txt,q,ans,wr;
  var s1=n+' has a '+a+' '+o+'.',s2=n+' takes it to the '+p+'.',s3=n2+' meets '+n+' there.',s4=n2+' brings a '+o2+'.';
  var pass=[s1,[s1,s2],[s1,s2,s3],[s1,s2,s3,s4]][d];if(d===0)pass=[s1];txt=pass.join(" ");
  var kinds=[["what",'What does '+n+' have?',a+" "+o,function(){return shuf(ADJ.filter(function(x){return x!==a})).slice(0,2).map(function(x){return x+" "+o}).concat([a+" "+o2])}]];
  if(d>=0)kinds.push(["adj",'What is the '+o+' like?',a,function(){return shuf(ADJ.filter(function(x){return x!==a})).slice(0,3)}]);
  if(d>=1)kinds.push(["where",'Where does '+n+' take it?',p,function(){return shuf(PLC.filter(function(x){return x!==p})).slice(0,3)}]);
  if(d>=2)kinds.push(["who",'Who meets '+n+'?',n2,function(){return shuf(NAMES2.filter(function(x){return x!==n&&x!==n2})).slice(0,3)}]);
  if(d>=3)kinds.push(["what2",'What does '+n2+' bring?','a '+o2,function(){return shuf(OBJ.filter(function(x){return x!==o2})).slice(0,3).map(function(x){return"a "+x})}]);
  var k=pick(kinds);
  return mk('Read the story. '+k[1],V.big(txt),k[2],k[3]().map(function(x){return{h:x,e:"detail"}}),'The story says: '+txt,'Find the exact words in the story.','rd|'+txt+k[0],4);
});
var PROC=[["change a flat tire",["Loosen the lug nuts","Lift the car with a jack","Take off the flat tire","Put on the spare tire","Tighten the lug nuts"]],["fill a bike tire",["Remove the valve cap","Attach the pump","Pump in air","Remove the pump","Put the cap back on"]],["plant a seed",["Dig a small hole","Drop in the seed","Cover it with soil","Add water","Put it in the sun"]],["make a sandwich",["Get two slices of bread","Spread on peanut butter","Add the jelly","Put the slices together","Cut it in half"]],["wash a car",["Rinse the car","Wash it with soap","Scrub the wheels","Rinse off the soap","Dry it with a towel"]],["build a birdhouse",["Measure the wood","Cut the pieces","Nail them together","Paint it","Hang it in a tree"]],["check the oil",["Park on flat ground","Pull out the dipstick","Wipe it clean","Put it back and pull it out again","Read the oil level"]],["charge a phone",["Plug the cable into the charger","Plug in the phone","Wait for it to charge","Unplug the phone"]],["tie a shoe",["Cross the laces","Make a loop","Wrap the other lace around","Pull it through","Pull it tight"]],["brush your teeth",["Put paste on the brush","Brush your top and bottom teeth","Spit out the paste","Rinse your mouth","Put the brush away"]],["bake cookies",["Mix the dough","Scoop it onto a tray","Bake it in the oven","Let the cookies cool","Eat them"]],["change a light bulb",["Turn off the lamp","Let the bulb cool","Unscrew the old bulb","Screw in the new bulb","Turn the lamp on"]],["mail a letter",["Write the letter","Put it in an envelope","Write the address","Put on a stamp","Drop it in the mailbox"]]];
def("L","Reading: what happens in order",18,function(d){
  var pr=pick(PROC),st=pr[1],a=st.length>4?r(0,st.length-4):0,seg=st.slice(a,a+4),lab=["First","Next","Then","Last"],txt='How to '+pr[0]+': '+seg.map(function(x,i){return lab[i]+', '+x.charAt(0).toLowerCase()+x.slice(1)+'.'}).join(" "),others=shuf(PROC.filter(function(x){return x!==pr}))[0][1];
  var q,ans,wr;
  if(d===0){q='What happens <b>first</b>?';ans=seg[0];wr=seg.slice(1)}
  else if(d===1){q='What happens <b>last</b>?';ans=seg[3];wr=seg.slice(0,3)}
  else if(d===2){var i=r(0,1);q='What happens <b>right after</b> “'+seg[i].toLowerCase()+'”?';ans=seg[i+1];wr=seg.filter(function(x,k){return k!==i+1&&k!==i}).concat([pick(others)])}
  else{var j=r(2,3);q='What happens <b>just before</b> “'+seg[j].toLowerCase()+'”?';ans=seg[j-1];wr=seg.filter(function(x,k){return k!==j-1&&k!==j}).concat([pick(others)])}
  return mk(q,V.big(txt),ans,wr.map(function(x){return{h:x,e:"seq"}}),'In order: '+seg.join(", then ")+'.','Look for the order words: first, next, then, last.','sq|'+pr[0]+a+d+q,4);
});
function aff(bank,tag,tpl){return bankGen(bank.map(function(x){return['What does <b>'+x[0]+'</b> mean?',x[1],x[2],x[3]||"",x[4]||"Take the word apart: prefix or suffix + base word."]}),tag,{pool:true,err:"prefix"})}
def("L","Prefixes (un-, re-, dis-...)",18,aff([["unhappy","not happy",["very happy","happy again"]],["unlock","to open a lock",["to lock again","a kind of key"]],["unsafe","not safe",["very safe","safe again"]],["redo","to do again",["to not do","to do before"]],["rebuild","to build again",["to not build","to build first"]],["reread","to read again",["to not read","to read before"]],["refill","to fill again",["to empty","to fill first"]],["replay","to play again",["to stop playing","to play first"]],["preview","to see before",["to see again","to not see"]],["prepay","to pay before",["to pay again","to not pay"]],["disagree","to not agree",["to agree again","to agree a lot"]],["dislike","to not like",["to like again","to like a lot"]],["disappear","to go out of sight",["to appear again","to appear first"]],["misspell","to spell wrong",["to spell again","to spell before"]],["misplace","to put in the wrong place",["to place again","to place first"]],["nonstop","without stopping",["stopping again","stopping first"]],["overheat","to heat too much",["to heat again","to heat less"]],["overload","to load too much",["to load again","to load less"]],["underpaid","paid too little",["paid again","paid too much"]],["reuse","to use again",["to not use","to use before"]],["unfair","not fair",["very fair","fair again"]],["dishonest","not honest",["very honest","honest again"]],["mislead","to lead the wrong way",["to lead again","to lead first"]],["undercook","to cook too little",["to cook again","to cook too much"]]],"pre"));
def("L","Suffixes (-ful, -less, -er, -ly...)",18,aff([["helpful","full of help",["without help","help again"]],["careless","without care",["full of care","care again"]],["teacher","a person who teaches",["something to teach","not teaching"]],["painful","full of pain",["without pain","pain again"]],["builder","a person who builds",["something to build","not building"]],["hopeless","without hope",["full of hope","hope again"]],["colorful","full of color",["without color","color again"]],["thankful","full of thanks",["without thanks","thanks again"]],["useless","without use",["full of use","use again"]],["slowly","in a slow way",["not slow","very fast"]],["quickly","in a quick way",["not quick","very slow"]],["singer","a person who sings",["a song to sing","not singing"]],["sadness","the feeling of being sad",["not sad","very happy"]],["harmless","without harm",["full of harm","harm again"]],["powerful","full of power",["without power","power again"]],["kindness","the quality of being kind",["not kind","very mean"]],["walked","walked in the past",["walking right now","will walk later"]],["jumping","jumping right now",["jumped in the past","will jump later"]]],"suf"));
var CON=[["do not","don't",["doesn't","didn't"]],["can not","can't",["cant'","can'nt"]],["I am","I'm",["I'am","Im'"]],["it is","it's",["its'","its"]],["we are","we're",["wer'e","we'er"]],["they are","they're",["there","their"]],["she is","she's",["shes'","she'is"]],["will not","won't",["willn't","wont'"]],["did not","didn't",["did'nt","didnt'"]],["is not","isn't",["is'nt","isnt'"]],["you are","you're",["your","youre'"]],["I will","I'll",["Ill'","I'wll"]],["we will","we'll",["wel'l","we'ill"]],["should not","shouldn't",["should'nt","shouldnt'"]],["could not","couldn't",["could'nt","couldnt'"]],["I have","I've",["I'hve","Ive'"]],["would not","wouldn't",["would'nt","wouldnt'"]],["let us","let's",["lets'","let'us"]],["who is","who's",["whose","whos'"]],["that is","that's",["thats'","that'is"]]];
def("L","Contractions",18,function(d){
  var e=pick(CON.slice(0,d<2?12:CON.length));
  if(r(0,1)||d<1)return mk('Which contraction means <b>'+e[0]+'</b>?',"",e[1],e[2].map(function(x){return{h:x,e:"homo"}}),e[0]+' = '+e[1]+'. The apostrophe takes the place of the missing letters.','The apostrophe (’) shows where letters were left out.','con|'+e[1],4);
  var wr=shuf(CON.filter(function(x){return x!==e})).slice(0,3).map(function(x){return x[0]});
  return mk('What two words make <b>'+e[1]+'</b>?',"",e[0],wr,e[1]+' = '+e[0]+'.','Put the missing letters back.','con2|'+e[1],4);
});
var HOM=[["Put the box over ___.","there",["their","they're"]],["The kids packed ___ bags.","their",["there","they're"]],["___ going to be late.","They're",["There","Their"]],["I have ___ bikes.","two",["to","too"]],["Can I come ___?","too",["to","two"]],["We went ___ the store.","to",["too","two"]],["The dog wagged ___ tail.","its",["it's"]],["___ a nice day.","It's",["Its"]],["Is that ___ coat?","your",["you're"]],["___ my best friend.","You're",["Your"]],["I will ___ a letter.","write",["right","rite"]],["Turn ___ at the corner.","right",["write","rite"]],["I can ___ the ocean from here.","see",["sea"]],["We swam in the ___.","sea",["see"]],["Do you ___ the news?","hear",["here"]],["Come over ___.","here",["hear"]],["He ___ the answer.","knew",["new","gnu"]],["I got a ___ bike.","new",["knew"]],["Dad will ___ a new truck.","buy",["by","bye"]],["The shop is ___ the school.","by",["buy","bye"]],["The whole pizza ___ gone.","was",["wuz"]],["There is a ___ in my sock.","hole",["whole"]],["I ate the ___ cake.","whole",["hole"]],["She will ___ the race.","win",["when"]]];
def("L","Words that sound alike",20,bankGen(HOM.map(function(x){return[x[0],x[1],x[2],x[1]+" is the right word here.","Think about the meaning in the sentence."]}),"hom",{err:"homo"}));
var CTX=[["The mechanic was <b>meticulous</b>. He checked every bolt twice.","very careful",["lazy","angry","loud"]],["The elephant was <b>enormous</b>. It was bigger than a bus.","very big",["very small","very fast","very loud"]],["Glass is <b>fragile</b>, so pack it carefully.","easy to break",["very heavy","very old","easy to clean"]],["The cheetah is <b>rapid</b>. It can outrun any animal.","very fast",["very slow","very quiet","very tall"]],["Water is <b>scarce</b> in the desert. There is very little.","hard to find",["easy to find","very dirty","very cold"]],["Max was <b>reluctant</b> to jump. He did not want to.","not willing",["excited","very tall","angry"]],["The <b>ancient</b> coin was thousands of years old.","very old",["brand new","very shiny","very small"]],["The house was <b>vacant</b>. Nobody lived there.","empty",["full","very old","very loud"]],["A <b>sturdy</b> table will not wobble or break.","strong",["weak","very small","very pretty"]],["Rosa had to <b>hesitate</b> before she answered. She paused.","pause or wait",["shout","run","sing"]],["Steel is <b>durable</b>. It lasts a very long time.","long lasting",["easily bent","very light","very rare"]],["A rubber band is <b>flexible</b>. It bends and stretches.","able to bend",["hard to bend","very hot","very heavy"]],["The metal rod was <b>rigid</b>. It would not bend at all.","stiff",["soft","very short","very warm"]],["Apples are <b>abundant</b> this year. There are so many.","plentiful",["rare","sour","tiny"]],["Be <b>cautious</b> near the edge. Watch every step.","careful",["careless","brave","loud"]],["The artist used <b>vivid</b> colors that really stood out.","bright and clear",["dull","dark","faded"]],["The crowd was <b>frantic</b>, running in every direction.","wildly excited or scared",["calm","sleepy","bored"]],["The lake was <b>tranquil</b>. Not one ripple moved.","calm and peaceful",["stormy","loud","freezing"]],["The tiny plant was <b>resilient</b>. It grew back after the storm.","able to recover",["easy to break","very tall","very old"]],["The scientist was <b>skeptical</b>. She wanted proof first.","doubtful",["certain","angry","sleepy"]]];
def("L","Vocabulary clues in sentences",22,bankGen(CTX.map(function(x){return['What does the bold word mean? '+x[0],x[1],x[2],"Look at the clue words around it.","Reread the sentence. The clues are right there."]}),"ctx",{err:"detail"}));
var MAIN=[["Bees make honey. They also help flowers grow by moving pollen. Without bees, many plants would not grow.","Bees are important.",["Bees are black and yellow.","Honey tastes sweet.","Flowers are pretty."]],["Wheels make moving things easier. Carts, cars, and bikes all use wheels. Wheels let us carry heavy loads far.","Wheels help us move things.",["Bikes have two wheels.","Carts are heavy.","Wheels are round."]],["A good night's sleep helps your body and mind. You feel stronger and think better. Most kids need about nine hours.","Sleep is important for kids.",["Kids like bedtime.","Nine is a number.","Strong kids run fast."]],["Dogs help people in many ways. Some guide people who cannot see. Others find lost hikers or help police.","Dogs do many helpful jobs.",["Dogs like to play.","Hikers get lost.","Police wear uniforms."]],["Recycling saves trees and energy. It also keeps trash out of landfills. Sorting bottles and paper is easy.","Recycling is good for the Earth.",["Paper comes from trees.","Landfills are big.","Bottles can be glass."]],["Before a trip, check your tires. Make sure you have enough gas. Test the lights and brakes. A short check can prevent big problems.","Check your car before a trip.",["Tires are round.","Gas costs money.","Lights are bright."]],["The Moon has no air or water. Its days are very hot and its nights are freezing. Footprints last for years because there is no wind.","The Moon is very different from Earth.",["The Moon has footprints.","Nights are cold.","There is no wind."]],["Magnets attract iron and steel. They can pick up paper clips and nails. But magnets do not stick to wood or plastic.","Magnets attract some materials, but not all.",["Magnets pick up nails.","Wood is a material.","Plastic is light."]],["Mr. Ortiz teaches kids to fix bikes after school. He gives free lessons and lends tools. Many kids now fix their own flat tires.","Mr. Ortiz helps kids learn bike repair.",["Bikes can get flat tires.","Lessons are after school.","Tools can be lent."]],["Hurricanes are huge storms with strong winds and heavy rain. They form over warm ocean water. They can cause floods when they reach land.","Hurricanes are powerful storms.",["The ocean is warm.","Floods are wet.","Rain falls from clouds."]],["Some animals, like bears, sleep through the winter. This is called hibernation. Their hearts slow down and they use little energy.","Some animals hibernate in winter.",["Bears are big.","Winter is cold.","Hearts beat."]],["Electric cars run on batteries, not gas. They are quiet and make no exhaust smoke. But they must be charged, so drivers plan their trips.","Electric cars run on batteries and have pros and cons.",["Cars are quiet.","Gas is used in engines.","Trips can be long."]],["Cars need oil to run smoothly. Oil keeps the moving parts from rubbing and getting too hot. Without oil, an engine can break. Drivers should check the oil often.","Oil keeps engines running well.",["Engines are hot.","Cars have many parts.","Drivers are careful."]],["Fire drills teach students how to leave a building safely. Everyone walks quickly and quietly to a safe spot. Practicing helps people stay calm in a real fire.","Fire drills help people stay safe.",["Fire is hot.","Students walk quickly.","Buildings have doors."]],["Frogs start life as eggs in the water. The eggs hatch into tadpoles. Tadpoles grow legs and lose their tails. Soon they become frogs that can live on land.","A frog changes a lot as it grows.",["Frogs lay eggs.","Tadpoles swim.","Land is dry."]],["Libraries are more than books. You can borrow movies, use computers, and join clubs. Many offer free classes, too.","Libraries offer many things besides books.",["Movies are fun.","Clubs meet at night.","Computers are fast."]]];
def("L","Reading: the main idea",22,bankGen(MAIN.map(function(x){return['Read the paragraph. What is the <b>main idea</b>? '+'<div class="qpar">'+x[0]+'</div>',x[1],x[2],"The main idea covers the whole paragraph.","Ask: what is the whole paragraph about?"]}),"main",{err:"mainidea"}));
var INF=[["Sam's hands were black with oil. He wiped them on a rag. What was Sam probably doing?","Fixing an engine",["Baking a cake","Reading a book","Swimming"]],["Mia grabbed her umbrella and raincoat before she left. What is the weather probably like?","Rainy",["Sunny","Snowy","Windless"]],["Jay kept checking his watch and tapping his foot. How did he feel?","Impatient",["Sleepy","Proud","Silly"]],["Lena's eyes were red and she held a tissue. How did she feel?","Sad",["Excited","Hungry","Sleepy"]],["The puppy wagged its tail and jumped up when Omar came home. How did the puppy feel?","Happy to see him",["Afraid of him","Angry at him","Sleepy"]],["The streets were empty and the stores were dark. When was it most likely?","Late at night",["Noon","Morning rush","Afternoon"]],["Ben put on a heavy coat, gloves, and a hat. What is the weather?","Cold",["Hot","Sunny and warm","Humid"]],["The tire was flat and a nail stuck out of it. What probably caused the flat?","The nail",["Too much air","A new tire","The rain"]],["Dad put on safety glasses and picked up the saw. What will he do next?","Cut some wood",["Bake bread","Take a nap","Read a book"]],["Nina studied every night for a week. On test day she smiled. How did she probably do?","Well",["Badly","She did not take it","She was absent"]],["The cookies were gone and Leo had chocolate on his face. What happened?","Leo ate the cookies",["The cookies were stolen by a bird","The cookies were never baked","Leo washed the dishes"]],["The engine coughed and a warning light came on. What does this probably mean?","Something is wrong with the car",["The car is brand new","The car is very clean","The car is happy"]],["Rosa's plant was drooping and the soil was dry. What does it need?","Water",["More sunlight only","A bigger pot","Cold air"]],["The crowd stood up and clapped when the band finished. What did the audience think?","They enjoyed the show",["They were bored","They were leaving early","They were angry"]],["Tom's shoes were caked in mud and his clothes were soaked. Where had he probably been?","Outside in the rain",["In the library","In a warm bath","At a movie"]],["The bridge was closed with orange cones. What should drivers do?","Take a different road",["Drive faster","Drive around the cones","Stop and wait for a year"]],["The baby yawned, rubbed her eyes, and put her head down. What does she need?","A nap",["A snack only","A bath","A toy car"]],["The mechanic listened to the engine, tightened a belt, and the loud squeal stopped. What was the problem?","A loose belt",["No gas","A flat tire","A dead battery"]],["Maya's grandfather smiled for a long time at the old photo. How did he feel?","Fond of his memories",["Angry","Afraid","Bored"]],["The scientist frowned at her results and ran the test again. What did she think?","Something might be wrong",["Everything was perfect","She was done for the day","She forgot the test"]]];
def("L","Reading: figuring things out",24,bankGen(INF.map(function(x){return[x[0],x[1],x[2],"The clues in the story lead to this answer.","Use the clues, plus what you already know."]}),"inf",{err:"infer"}));
var ADV=[["Which word is an <b>adverb</b>? The truck moved slowly.","slowly",["truck","moved","The"]],["Which word is an <b>adjective</b>? A loud engine roared.","loud",["engine","roared","A"]],["He runs ___. (how?)","quickly",["quick","quicker"]],["She is a ___ driver. (describes the driver)","careful",["carefully","care"]],["Which word is an <b>adverb</b>? The cat sleeps quietly.","quietly",["cat","sleeps","The"]],["She sang ___. (how?)","beautifully",["beautiful","beauty"]],["The ___ dog barked. (describes the dog)","hungry",["hungrily","hunger"]],["Which word tells <b>how</b>? He closed the door gently.","gently",["door","closed","He"]],["He lifted the box ___. (how?)","easily",["easy","ease"]],["Which word is an <b>adjective</b>? Soft snow covered the old barn.","soft",["covered","barn","the"]],["The race was ___. (describes the race)","exciting",["excitingly","excite"]],["Which word is an <b>adverb</b>? The boy ran quickly home.","quickly",["boy","ran","home"]],["She is a ___ singer.","good",["well","goodly"]],["He sings ___.","well",["good","goodly"]],["Which word is an <b>adjective</b>? Three brave firefighters arrived.","brave",["arrived","firefighters","Three"]],["The turtle moves ___.","slowly",["slow","slower"]],["Which word describes the noun? The sticky tape stuck to my hand.","sticky",["stuck","tape","hand"]],["They worked ___ on the engine. (how?)","hard",["hardly","harder"]]];
def("L","Adjectives and adverbs",20,bankGen(ADV.map(function(x){return[x[0],x[1],x[2],x[1]+' is correct. Adjectives describe nouns. Adverbs tell how, when, or where.',"Adjectives describe things. Adverbs describe actions."]}),"adv",{pool:false}));
var TNS=[["Yesterday, I ___ to school.","walked",["walk","walking"]],["We ___ at the park last week.","played",["play","playing"]],["She ___ the door right now.","opens",["opened","opening"]],["Dad ___ the car yesterday.","fixed",["fix","fixing"]],["Yesterday we ___ to the store.","went",["go","goed"]],["She ___ the ball last night.","threw",["throw","throwed"]],["Last week I ___ a big pizza.","ate",["eat","eated"]],["He ___ a bird in the tree.","saw",["see","seed"]],["They ___ fast in the race yesterday.","ran",["run","runned"]],["I ___ a story last night.","wrote",["write","writed"]],["Mom ___ us to school yesterday.","drove",["drive","drived"]],["She ___ my hand and said hello.","took",["take","taked"]],["The workers ___ a bridge last year.","built",["build","builded"]],["Lena ___ her lunch to school today.","brought",["bring","brang"]],["Right now, the dog ___ at the door.","barks",["barked","barking"]],["Tomorrow we ___ to the lake.","will go",["went","goed"]],["He ___ the answer, so he raised his hand.","knew",["know","knowed"]],["The engine ___ loudly yesterday.","roared",["roar","roaring"]]];
def("L","Verb tenses (past and present)",22,bankGen(TNS.map(function(x){return[x[0],x[1],x[2],"The right verb is "+x[1]+".","Is it happening now, in the past, or later?"]}),"tns",{err:"tense"}));
var SPL=[["because",["becuase","becase","becouse"]],["friend",["freind","frend","frind"]],["said",["sed","siad","sayd"]],["people",["peple","peeple","poeple"]],["school",["scool","skool","schol"]],["again",["agen","agian","agin"]],["together",["togather","togethar","toghether"]],["different",["diffrent","diferent","differant"]],["favorite",["favrite","favorit","faverite"]],["beautiful",["beutiful","beautifull","butiful"]],["tomorrow",["tomorow","tommorow","tomarrow"]],["necessary",["neccessary","necesary","necessery"]],["separate",["seperate","separete","seperat"]],["mechanic",["mecanic","mechanik","mechenic"]],["engine",["enjine","engin","enginne"]],["machine",["machene","mashine","machin"]],["Wednesday",["Wensday","Wendsday","Wednsday"]],["February",["Febuary","Februery","Feburary"]],["believe",["beleive","belive","beleve"]],["receive",["recieve","receeve","receve"]],["knowledge",["knowlege","nowledge","knolledge"]],["government",["goverment","govenment","goverenment"]],["environment",["enviroment","enviornment","envirmont"]],["restaurant",["restraunt","restarant","resturant"]],["definitely",["definately","definitly","defanitely"]],["interesting",["intresting","interresting","intersting"]]];
def("L","Spelling tricky words",22,function(d){
  var n=SPL.length,e=pick(SPL.slice(Math.floor(n*[0,.15,.35,.55][d]),Math.floor(n*[.5,.7,.9,1][d])));
  return mk('Which is the <b>correct</b> spelling?',"",e[0],e[1].map(function(x){return{h:x,e:"spell"}}),'The correct spelling is '+e[0]+'.','Say it by syllables and look for the tricky part.','spl|'+e[0],4);
});
var CE=[["The battery died.","The car would not start."],["It rained all day.","The soccer field was muddy."],["Ben forgot his coat.","He felt cold."],["The tire went flat.","They had to stop and fix it."],["Mia studied hard.","She got a good grade."],["The ice melted.","The puddle grew bigger."],["Leo touched the hot pan.","He yelled, “Ouch!”"],["The dog barked loudly.","The baby woke up."],["The plants got no water.","They started to droop."],["Dad filled the gas tank.","The truck could go farther."],["A storm knocked down a tree.","The road was blocked."],["Rosa saved her money.","She could buy a bike."],["The bridge was closed.","Drivers took a different road."],["The oven was too hot.","The cookies burned."],["It snowed overnight.","School was canceled."],["Ana did not charge her phone.","It shut off."],["The sun came out.","The snow began to melt."],["The brakes squeaked.","The mechanic replaced the pads."]];
def("L","Cause and effect",22,function(d){
  var e=pick(CE),eff=r(0,1)===1||d<1;
  if(eff){var wr=shuf(CE.filter(function(x){return x!==e})).slice(0,3).map(function(x){return x[1]});return mk('<b>'+e[0]+'</b> What happened <b>because</b> of that?',"",e[1],wr.map(function(x){return{h:x,e:"cause"}}),e[0]+' → '+e[1],'The cause comes first. The effect is what happens after.','ce|'+e[0],4)}
  var wr2=shuf(CE.filter(function(x){return x!==e})).slice(0,3).map(function(x){return x[0]});return mk('<b>'+e[1]+'</b> <b>Why</b> did that happen?',"",e[0],wr2.map(function(x){return{h:x,e:"cause"}}),e[0]+' → '+e[1],'Ask: what made this happen?','ce2|'+e[1],4);
});
var FIG=[["“Piece of cake” means…","very easy",["a dessert","a small slice","very hard"]],["“It’s raining cats and dogs” means…","raining very hard",["animals are falling","a light drizzle","it is windy"]],["“As busy as a bee” means…","very busy",["not busy","covered in honey","afraid of bugs"]],["“The classroom was a zoo” means…","very noisy and wild",["full of animals","very quiet","very clean"]],["“He has a heart of gold” means…","he is very kind",["his heart is gold","he is sick","he is rich"]],["“Break a leg!” means…","good luck",["get hurt","run fast","be careful"]],["“Under the weather” means…","feeling sick",["standing in the rain","very tall","very happy"]],["“Hit the sack” means…","go to bed",["punch a bag","go shopping","wake up"]],["“As quiet as a mouse” means…","very quiet",["tiny","scared","very loud"]],["“Time is money” means…","time is valuable",["clocks cost money","money is time","wait for pay"]],["Which sentence is a <b>simile</b> (uses like or as)?","The truck was as big as a house.",["The truck was a house.","The truck was big.","The truck zoomed."]],["Which sentence is a <b>metaphor</b> (says one thing IS another)?","The road was a ribbon.",["The road was like a ribbon.","The road was long.","The road curved."]],["“Cold feet” (before a big event) means…","feeling nervous",["freezing toes","wearing socks","very fast"]],["“Spill the beans” means…","tell a secret",["drop food","cook dinner","make a mess on purpose"]],["“The wind whispered through the trees” is an example of…","giving a thing human actions",["a number fact","a real whisper","a rhyme"]],["“Burn the midnight oil” means…","stay up late working",["light a lamp","spill oil","cook at night"]],["“Back to the drawing board” means…","start over with a new plan",["go draw a picture","go home","finish early"]],["“A blessing in disguise” means…","something bad that turns out good",["a costume","a gift in a box","a surprise party"]]];
def("L","Figures of speech",24,bankGen(FIG.map(function(x){return[x[0],x[1],x[2],x[1]+".","Think about what the whole phrase means, not each word."]}),"fig",{err:"literal"}));
var TXT=[["Which part of a book tells where to find each <b>chapter</b>?","table of contents",["index","glossary","title page"]],["Which part of a book lists <b>topics</b> in ABC order with page numbers?","index",["table of contents","cover","chapter"]],["Which part of a book tells what <b>hard words</b> mean?","glossary",["index","title page","chapter"]],["The <b>bold heading</b> above a section tells you…","what the section is about",["who wrote the book","when it was printed","where to buy it"]],["A <b>caption</b> under a photo tells you…","what the picture shows",["the page number","who the author is","how long the book is"]],["A <b>diagram</b> with labels helps you…","see the parts of something",["hear a story","count the pages","find the title"]],["In a manual, a <b>numbered list</b> shows…","steps in order",["a list of words","a funny story","a poem"]],["A <b>parts list</b> in a manual tells you…","what pieces come in the box",["who made it","how loud it is","where to sit"]],["Where would you look to find <b>page numbers</b> for “brakes” fast?","the index",["the cover","the glossary","a caption"]],["A <b>warning</b> in a manual (like “Wear safety glasses”) is there to…","keep you safe",["make it fun","make it long","sell more tools"]]];
def("L","Instructions and text features",24,function(d){
  if(r(0,2)>0&&d>=1){var pr=pick(PROC),st=pr[1],k=r(1,st.length-2),wr=shuf(st.filter(function(x,i){return i!==k})).slice(0,3);
    return mk('You are following the steps to <b>'+pr[0]+'</b>. Which step comes <b>right after</b> “'+st[k-1].toLowerCase()+'”?',V.big(st.map(function(x,i){return (i+1)+'. '+(i===k?'<u>?</u>':x)}).join("<br>")),st[k],wr.map(function(x){return{h:x,e:"seq"}}),'After “'+st[k-1].toLowerCase()+'” comes “'+st[k].toLowerCase()+'”.','Picture doing the job. What must you do next?','ins|'+pr[0]+k,4)}
  var e=pick(TXT);return mk(e[0],"",e[1],e[2],e[1]+'.','Think about what that part of a book or manual is for.','txt|'+e[0],4);
});
var ROOT=[["tele","far","telescope","a tool for seeing far away",["a tool for hearing","a tool for digging"]],["tele","far","telephone","a device for talking to someone far away",["a device for cooking","a device for flying"]],["auto","self","automatic","working by itself",["working slowly","working backward"]],["auto","self","autograph","your own signature",["a picture of a car","a speed record"]],["port","carry","transport","to carry from place to place",["to stop moving","to break apart"]],["port","carry","portable","able to be carried",["very heavy","not moving"]],["struct","build","construct","to build",["to knock down","to paint"]],["struct","build","structure","something that is built",["something that is broken","something that is wet"]],["aqua","water","aquarium","a tank for water animals",["a tank for gas","a box for toys"]],["photo","light","photograph","a picture made with light",["a fast car","a loud sound"]],["graph","write","autograph","your name written by yourself",["a speed record","a picture"]],["phon","sound","microphone","a tool that picks up sound",["a tool that picks up light","a tool for heat"]],["bio","life","biology","the study of living things",["the study of rocks","the study of stars"]],["therm","heat","thermometer","a tool that measures heat",["a tool that measures weight","a tool that measures sound"]],["hydro","water","hydrant","a pipe that gives water",["a pipe that gives gas","a lamp"]],["dict","say","predict","to say what will happen",["to forget","to repeat"]],["spect","see","spectator","a person who watches",["a person who sings","a person who builds"]],["scrib","write","describe","to tell or write about something",["to throw away","to forget"]],["aero","air","aerospace","air and space travel",["underwater travel","travel by foot"]],["mech","machine","mechanic","a person who works on machines",["a person who sings","a person who cooks"]]];
def("L","Word roots (tele, auto, port...)",26,function(d){
  var e=pick(ROOT.slice(0,d<2?14:ROOT.length)),wr=shuf(ROOT.filter(function(x){return x[3]!==e[3]})).slice(0,3).map(function(x){return x[3]});
  return mk('The root <b>'+e[0]+'</b> means “<b>'+e[1]+'</b>”. What does <b>'+e[2]+'</b> mean?',"",e[3],wr.concat(e[4]).map(function(x){return{h:x,e:"prefix"}}),e[2]+' uses the root '+e[0]+' ('+e[1]+'), so it means '+e[3]+'.','Use the root meaning to figure out the whole word.','root|'+e[2],4);
});
var PASS=[
 {b:2,t:"Lena wanted to build a birdhouse. First, she measured and cut the wood. Next, she nailed the pieces together. Then she painted it bright blue. Finally, she hung it in the tree, and a small wren moved in the very next week.",q:[["seq","What did Lena do <b>right after</b> she nailed the pieces together?","She painted it.",["She cut the wood.","She hung it in the tree.","She measured the wood."]],["lit","What color did Lena paint the birdhouse?","Blue",["Red","Green","Yellow"]],["main","What is this passage mostly about?","Lena builds a birdhouse that a bird moves into.",["Lena likes to paint.","Wrens are small.","Trees are tall."]]]},
 {b:2,t:"Gears are wheels with teeth. When one gear turns, its teeth push the teeth of the next gear, so the next gear turns the other way. A small gear connected to a big gear spins faster than the big one. Machines use gears to change speed and strength.",q:[["lit","Which spins faster: the small gear or the big gear connected to it?","The small gear",["The big gear","They spin the same","Neither one spins"]],["inf","If gear A turns clockwise, which way does gear B (touching it) turn?","Counterclockwise",["Clockwise","It does not turn","Up and down"]],["main","What is the main idea?","Gears help machines change speed and strength.",["Gears are made of wood.","Gears are always big.","Machines are loud."]]]},
 {b:2,t:"Every morning, Mr. Cruz opens his bike shop. He lays out his tools: wrenches, pumps, and patches. One day, a boy named Jay rolled in with a flat tire. Mr. Cruz found a tiny nail stuck in the tire. He patched the hole, and Jay rode away with a smile.",q:[["lit","What was stuck in the tire?","A tiny nail",["A small rock","A piece of glass","A stick"]],["inf","Why did Jay smile?","His bike was fixed.",["He lost his bike.","He bought a new pump.","He closed the shop."]],["seq","What did Mr. Cruz do <b>after</b> he found the nail?","He patched the hole.",["He opened the shop.","He laid out his tools.","He sent Jay home."]]]},
 {b:2,t:"Hot air balloons float because hot air is lighter than cold air. A burner heats the air inside the balloon. As the air gets hotter, the balloon rises. To come down, the pilot lets the air cool.",q:[["cause","Why does the balloon rise?","The air inside gets hotter and lighter.",["The pilot jumps out.","The wind pushes it down.","The basket is heavy."]],["seq","To land, what does the pilot do?","Lets the air cool.",["Heats the air more.","Turns on the burner.","Adds more cold balloons."]],["main","What is the main idea?","Hot air makes balloons float.",["Pilots are brave.","Balloons are colorful.","Cold air is heavy."]]]},
 {b:2,t:"Rosa's team had practiced all week for the science fair. On the big day, their model volcano would not erupt. Rosa thought for a moment, then added more baking soda and vinegar. Foam poured out of the top. The judges clapped.",q:[["cause","Why did the foam pour out?","Rosa added more baking soda and vinegar.",["The judges clapped.","The volcano was too big.","The team went home."]],["inf","How did Rosa probably feel at the start?","Worried",["Bored","Sleepy","Angry at the judges"]],["main","What is the main idea?","Rosa fixed her volcano and it worked.",["Rosa likes science.","Judges clap loudly.","Foam is white."]]]},
 {b:3,t:"A car engine makes power by burning gas and air inside small spaces called cylinders. Each cylinder has a piston that moves up and down. First, the piston moves down and pulls in air and gas. Next, it moves up and squeezes the mixture. Then a spark plug makes a tiny spark, and the mixture burns, pushing the piston down hard. Last, the piston moves up and pushes out the used gas. This cycle happens hundreds of times each minute.",q:[["seq","What happens <b>right after</b> the piston squeezes the mixture?","A spark plug makes a spark.",["The piston pushes out used gas.","The piston pulls in air.","The engine stops."]],["cause","What pushes the piston down hard?","The burning mixture",["The spark plug itself","The used gas","The cylinder"]],["lit","What is a cylinder?","A small space where the piston moves",["A kind of gas","A part of the tire","A spark"]]]},
 {b:3,t:"The old truck had been sitting behind the barn for twenty years. Its tires were flat and rust covered the doors. Maya's grandfather said, “She just needs a little love.” Together they cleaned the engine, replaced the old tires, and changed the oil. When Maya turned the key, the engine coughed, then roared to life. Her grandfather laughed so hard that tears ran down his cheeks.",q:[["inf","Why did the grandfather laugh?","He was happy and proud that the truck started.",["He was sad about the rust.","He wanted a new truck.","He was angry at Maya."]],["vocab","“Roared to life” means…","Started with a loud sound",["Turned off slowly","Broke into pieces","Got very quiet"]],["seq","What did they do <b>before</b> Maya turned the key?","They cleaned the engine, replaced the tires, and changed the oil.",["They sold the truck.","They painted the barn.","They laughed together."]]]},
 {b:3,t:"Bridges can look very different, but they all solve the same problem: how to cross a gap safely. A beam bridge is just a flat piece laid across a gap. It works for short distances. An arch bridge curves upward, which spreads the weight to the ground at each end. A suspension bridge hangs the road from strong cables, so it can cross very wide rivers.",q:[["lit","Which bridge can cross very wide rivers?","A suspension bridge",["A beam bridge","An arch bridge","A flat road"]],["cause","Why does an arch bridge curve upward?","To spread weight to the ground at each end",["To look pretty","To save money","To make cars go faster"]],["main","What is the main idea?","Different bridges are built for different needs.",["Bridges are made of cables.","All bridges are the same.","Rivers are wide."]]]},
 {b:3,t:"Electric cars have no gas tank. Instead, they have a large battery that stores electricity. When the driver presses the pedal, the battery sends power to an electric motor, which turns the wheels. Because there is no engine burning gas, electric cars make no exhaust smoke. However, the battery must be charged, and long trips need planning for charging stops.",q:[["lit","What is one problem with electric cars?","The battery must be charged.",["They make a lot of smoke.","They have no wheels.","They cannot be driven."]],["cause","Why do electric cars make no exhaust smoke?","There is no engine burning gas.",["They are very small.","They use more gas.","They are always parked."]],["inf","What can you tell about a long trip in an electric car?","You should plan where to charge.",["You never need to stop.","You must buy a gas can.","You cannot go far at all."]]]},
 {b:3,t:"Sofia's family was moving to a new town, and she was nervous. On the first day at her new school, she sat alone at lunch. A girl named Priya waved and asked if she liked robots. Sofia said she built one last summer. Soon they were drawing robot plans on a napkin and laughing. By the end of lunch, Sofia did not feel alone anymore.",q:[["inf","How did Sofia feel at the start of the day?","Nervous and alone",["Excited and loud","Angry at Priya","Bored of robots"]],["cause","Why did Sofia stop feeling alone?","Priya shared her interest in robots and became her friend.",["The bell rang.","She moved back home.","She ate lunch quickly."]],["main","What is the main idea?","A shared interest helped Sofia make a friend.",["Sofia built a robot last summer.","Lunch is at noon.","Napkins are for drawing."]]]}];
def("L","Reading longer passages",30,function(d){
  var pool=PASS.filter(function(p){return d<2?p.b===2:true}),p=pick(pool),q=pick(p.q);
  return mk(q[1],'<div class="qpar">'+p.t+'</div>',q[2],q[3].map(function(x){return{h:x,e:q[0]==="main"?"mainidea":(q[0]==="seq"?"seq":(q[0]==="cause"?"cause":(q[0]==="inf"?"infer":"detail")))}}),q[2],'Go back to the passage and look for the clue.','pass|'+p.t.slice(0,20)+q[1],4);
});

/* ===== SCIENCE: 30 levels ===== */
ERR("sci","Mixes up a science idea or vocabulary word","Look at the clue words in the question. Think about what the word means and an example you know.");
ERR("force","Mixes up how forces work","<b>Forces</b> are pushes and pulls. Gravity pulls things down. Friction slows things that rub together.");
ERR("circ","Does not see what a circuit needs","<b>A circuit needs a complete loop</b>: a battery, wires with no gaps, and a closed switch. Then electricity can flow and the bulb lights.");
ERR("gearr","Mixes up which way gears turn","<b>Gears:</b> touching gears turn in <b>opposite</b> directions. A small gear spins faster than a big gear it drives.");
function S(arr,tag,hint){var base=bankGen(arr.map(function(x){return[x[0],x[1],x[2],x[3]||(plain(x[1])+"."),x[5]||hint||"Think about what you know, then pick the best answer.",x[4]||""]}),tag,{err:"sci"});
  return function(d){
    if(r(0,9)<4){var e=pick(arr);if(/…$/.test(e[0])){var t=r(0,1)===1,fill=t?e[1]:pick(e[2]),st=e[0].replace(/…$/," "+fill+".");
      return mk('<b>True or false?</b> '+st,"",t?"True":"False",[{h:t?"False":"True",e:"sci"}],(t?'True. ':'False. ')+e[0].replace(/…$/," "+e[1]+"."),"","tf|"+tag+"|"+st,2)}}
    return base(d)}}
function bin(list,qf,A,B,tag,errc,wq){
  return function(d){
    if(wq&&r(0,1)===1){var wantA=r(0,1)===1,pos=list.filter(function(x){return !!x.k===wantA}),neg=list.filter(function(x){return !!x.k!==wantA});
      if(pos.length&&neg.length>=3){var c=pick(pos),ws=shuf(neg).slice(0,3),lb=function(x){return(x.em?x.em+" ":"")+x.n};
        return mk(wq(wantA),"",lb(c),ws.map(function(x){return{h:lb(x),e:errc||"sci"}}),c.w(!!c.k),"",tag+"|w|"+wantA+"|"+c.n+"|"+ws.map(function(x){return x.n}).sort().join(","),4)}}
    var n=list.length,e=pick(list.slice(Math.floor(n*[0,.15,.35,.5][d]),Math.floor(n*[.5,.7,.9,1][d]))),a=!!e.k;
    return mk(qf(e),e.v||"",a?A:B,[{h:a?B:A,e:errc||"sci"}],e.w(a),e.hn||"Think about it. Do you have an example?",tag+"|"+e.n,2);
  };
}
function L1(arr,keyIdx){return arr}
var LIV=[["dog","🐶",1],["ball","⚽",0],["tree","🌳",1],["car","🚗",0],["fish","🐟",1],["flower","🌹",1],["brick","🧱",0],["bee","🐝",1],["hammer","🔨",0],["butterfly","🦋",1],["cat","🐱",1],["key","🔑",0],["cactus","🌵",1],["shoe","👟",0],["mushroom","🍄",1],["house","🏠",0],["frog","🐸",1],["chair","🪑",0],["turtle","🐢",1],["spider","🕷️",1],["chair","🪑",0],["robot","🤖",0],["bicycle","🚲",0],["sunflower","🌻",1],["horse","🐴",1],["pencil","✏️",0],["ant","🐜",1],["phone","📱",0],["oak tree","🌳",1],["television","📺",0],["chicken","🐔",1],["bus","🚌",0],["fern","🌿",1],["clock","🕒",0],["shark","🦈",1],["backpack","🎒",0],["owl","🦉",1],["guitar","🎸",0]].map(function(x){return{n:x[0],em:x[1],v:V.emoji(x[1]),k:x[2],w:function(a){return x[0]+(a?' is a living thing. Living things grow, need food and air, and can reproduce.':' is not a living thing. It does not grow or need food.')}}});
def("S","Living and non-living things",12,bin(LIV,function(e){return'Is a <b>'+e.n+'</b> living or non-living?'},"Living","Non-living","liv",null,function(a){return a?"Which one is <b>living</b>?":"Which one is <b>not living</b>?"}));
var ST=[["ice","🧊","solid"],["water","💧","liquid"],["steam","♨️","gas"],["milk","🥛","liquid"],["a helium balloon's gas","🎈","gas"],["honey","🍯","liquid"],["a key","🔑","solid"],["juice","🧃","liquid"],["cooking oil","🛢️","liquid"],["a brick","🧱","solid"],["a chocolate bar","🍫","solid"],["the air in a tire","🛞","gas"],["a puddle","💦","liquid"],["gasoline","⛽","liquid"],["a baseball bat","🏏","solid"],["the bubbles in soda","🥤","gas"],["the air we breathe","🌬️","gas"],["syrup","🍁","liquid"],["a pencil","✏️","solid"],["fog? (tiny water droplets)","🌫️","liquid"]];
def("S","Solids, liquids, and gases",14,function(d){
  if(r(0,1)){var cat=pick(["solid","liquid","gas"]),pos=ST.filter(function(x){return x[2]===cat}),neg=shuf(ST.filter(function(x){return x[2]!==cat})).slice(0,3),c=pick(pos);
    return mk('Which one is a <b>'+cat+'</b>?',"",c[1]+' '+c[0],neg.map(function(x){return{h:x[1]+' '+x[0],e:"sci"}}),c[0]+' is a '+cat+'.','','stw|'+cat+'|'+c[0]+'|'+neg.map(function(x){return x[0]}).sort().join(","),4)}
  var e=pick(ST.slice(0,d<2?14:ST.length)),opts=["solid","liquid","gas"].filter(function(x){return x!==e[2]});
  return mk('Is <b>'+e[0]+'</b> a solid, a liquid, or a gas?',V.emoji(e[1]),e[2],opts.map(function(x){return{h:x,e:"sci"}}),e[0]+' is a '+e[2]+'. Solids keep their shape, liquids flow, gases spread out.','Solids keep their shape. Liquids pour. Gases fill the space.','st|'+e[0],3);
});
var TMP=[["Which is the <b>hottest</b>?","boiling water",["ice cream","a snowman","a cold drink"]],["Which is the <b>coldest</b>?","ice",["a warm bath","a cup of cocoa","a sunny sidewalk"]],["Water boils at…","100°C",["0°C","50°C","10°C"]],["Water freezes at…","0°C",["100°C","37°C","50°C"]],["A healthy body temperature is about…","37°C",["10°C","70°C","100°C"]],["A comfortable room is about…","20°C",["0°C","50°C","90°C"]],["Which is <b>hotter</b>?","a campfire",["a snowball","a glass of ice water","a freezer"]],["The Sun feels warm because it gives off…","heat",["cold","water","wind"]],["Which temperature is the best for a swim on a hot day?","30°C",["−10°C","0°C","5°C"]],["What tool measures temperature?","thermometer",["ruler","scale","clock"]]];
def("S","Hot, cold, and temperature",16,function(d){
  if(r(0,1)){var t=r(0,8)*5;return mk('What temperature does the thermometer show?',V.thermo(t,-10,40),t+"°C",[{h:(t+5)+"°C"},{h:(t-5)+"°C"},{h:(t+10)+"°C"},{h:(t-10)+"°C"}],'The red line stops at '+t+'°C.','Find where the top of the red line is. Read the number next to it.','thm|'+t,4)}
  var e=pick(TMP);return mk(e[0],"",e[1],e[2].map(function(x){return{h:x,e:"sci"}}),e[1]+'.','Think about what you know about hot and cold.','tmp|'+e[0],4);
});
var FL=[["apple","🍎",1],["balloon","🎈",1],["key","🔑",0],["basketball","🏀",1],["hammer","🔨",0],["ice cube","🧊",1],["anchor","⚓",0],["rubber duck","🦆",1],["paper clip","📎",0],["leaf","🍃",1],["soccer ball","⚽",1],["nut and bolt","🔩",0],["orange","🍊",1],["watermelon","🍉",1],["potato","🥔",0],["brick","🧱",0],["wooden boat","⛵",1],["big steel ship","🚢",1],["pushpin","📌",0],["pencil","✏️",1],["plastic bottle (empty, capped)","🧴",1],["coin","🪙",0],["marble","🔮",0],["beach ball","🏐",1],["ping-pong ball","🏓",1],["bolt","🔩",0],["golf ball","⛳",0],["cork","🍾",1],["crayon","🖍️",0]];
var FLW={apple:"Apples have air inside.",balloon:"It is full of air.",basketball:"It is full of air.","ice cube":"Ice is lighter than water.","rubber duck":"It is hollow and light.",leaf:"It is very light.","soccer ball":"It is full of air.",orange:"The peel traps air.",watermelon:"It has air pockets inside.","wooden boat":"Wood is lighter than water.","big steel ship":"Its shape holds lots of air, so even heavy ships float.",key:"Metal is denser than water.",hammer:"Metal is denser than water.",anchor:"Heavy metal.","paper clip":"Metal is denser than water.","nut and bolt":"Metal is denser than water.",potato:"Potatoes are denser than water.",brick:"Bricks are dense and heavy.",pushpin:"Tiny, but metal is dense."};
def("S","Sink or float?",14,bin(FL.map(function(x){return{n:x[0],em:x[1],v:V.emoji(x[1]),k:x[2],w:function(a){return'The '+x[0]+(a?' floats. ':' sinks. ')+FLW[x[0]]}}}),function(e){return'Will the <b>'+e.n+'</b> sink or float in water?'},"Float","Sink","fl",null,function(a){return a?"Which one will <b>float</b>?":"Which one will <b>sink</b>?"}));
var MG=[["a steel paper clip","📎",1],["an iron nail","🔩",1],["a steel screw","🔩",1],["a steel can","🥫",1],["a steel hinge","🚪",1],["a cotton shirt","👕",0],["a ceramic plate","🍽️",0],["an iron wrench","🔧",1],["scissors (steel blades)","✂️",1],["a copper wire","🧵",0],["aluminum foil","📄",0],["a plastic spoon","🥄",0],["a wooden pencil","✏️",0],["a rubber band","➰",0],["a glass marble","🔮",0],["a sheet of paper","📃",0],["a gold ring","💍",0]];
def("S","Magnets: what do they pick up?",16,bin(MG.map(function(x){return{n:x[0],em:x[1],v:V.emoji(x[1]),k:x[2],w:function(a){return'A magnet '+(a?'picks up ':'does not pick up ')+x[0]+'. Magnets attract iron and steel.'}}}),function(e){return'Will a magnet stick to <b>'+e.n+'</b>?'},"Yes","No","mg",null,function(a){return a?"Which one will a magnet <b>pick up</b>?":"Which one will a magnet <b>not</b> pick up?"}));
var CD=[["a copper wire","🧵",1],["a steel nail","🔩",1],["aluminum foil","📄",1],["a gold ring","💍",1],["an iron wrench","🔧",1],["a coin","🪙",1],["a silver spoon","🥄",1],["a copper pipe","🔧",1],["a cotton shirt","👕",0],["a plastic bottle","🧴",0],["a rubber glove","🧤",0],["a plastic spoon","🥄",0],["a glass cup","🥛",0],["a wool sock","🧦",0],["a sheet of paper","📃",0],["a wooden stick","🥢",0],["a ceramic mug","☕",0],["a tire","🛞",0]];
def("S","Conductors and insulators",18,bin(CD.map(function(x){return{n:x[0],em:x[1],v:V.emoji(x[1]),k:x[2],w:function(a){return x[0]+' is '+(a?'a conductor: electricity flows through it (metals).':'an insulator: it blocks electricity.')}}}),function(e){return'Is <b>'+e.n+'</b> a conductor (lets electricity flow) or an insulator (blocks it)?'},"Conductor","Insulator","cd","circ",function(a){return a?"Which one is a <b>conductor</b> (lets electricity through)?":"Which one is an <b>insulator</b> (blocks electricity)?"}));
def("S","Simple circuits",18,function(d){
  if(d>=1&&r(0,2)===0){var q=pick([["The path electricity follows is called a…","circuit",["bridge","switch","shadow"]],["What gives a circuit its energy?","a battery",["a switch","a wire","a bulb"]],["Which part opens and closes a circuit?","a switch",["a battery","a bulb","a wire"]],["A circuit with a break in it is called…","an open circuit",["a closed circuit","a short loop","a series bulb"]],["What do the wires do in a circuit?","carry electricity",["make light","store energy","make sound"]],["A bulb lights up when electricity…","flows through it",["stops","hides","freezes"]]]);return mk(q[0],"",q[1],q[2].map(function(x){return{h:x,e:"circ"}}),q[1]+".","Think about the loop electricity needs.","circq|"+q[0],4)}
  var o;
  if(d===0)o=pick([{batt:true,gap:false,sw:null},{batt:true,gap:false,sw:null},{batt:false,gap:false,sw:null},{batt:true,gap:true,sw:null}]);
  else if(d===1)o=pick([{batt:true,gap:false,sw:null},{batt:true,gap:true,sw:null},{batt:false,gap:false,sw:null}]);
  else o=pick([{batt:true,gap:false,sw:"closed"},{batt:true,gap:false,sw:"open"},{batt:true,gap:true,sw:"closed"},{batt:false,gap:false,sw:"closed"}]);
  var lit=o.batt&&!o.gap&&o.sw!=="open";
  if(d===3&&!lit){var why=!o.batt?"There is no battery.":(o.gap?"There is a gap in the wire.":"The switch is open.");var wr=["There is no battery.","There is a gap in the wire.","The switch is open.","The bulb is too big."].filter(function(x){return x!==why});
    return mk('The bulb is <b>not</b> lit. Why?',V.circuit(o),why,wr.slice(0,3).map(function(x){return{h:x,e:"circ"}}),why+' A circuit needs a battery, a closed switch, and a complete loop.','Look for what is missing or open.','circ3|'+JSON.stringify(o),4)}
  return mk('Will the bulb <b>light up</b>?',V.circuit(o),lit?"Yes, it will light.":"No, it will not light.",[{h:lit?"No, it will not light.":"Yes, it will light.",e:"circ"}],lit?'The loop is complete, so electricity flows.':(!o.batt?'There is no battery.':(o.gap?'There is a gap, so the loop is not complete.':'The switch is open, so the loop is broken.')),'Trace the loop with your finger. Is it complete?','circ|'+JSON.stringify(o),2);
});
var PPL=[["kicking a ball","push"],["pushing a shopping cart","push"],["closing a drawer","push"],["pressing a doorbell","push"],["throwing a ball","push"],["hammering a nail","push"],["pushing a lawn mower","push"],["sliding a box across the floor","push"],["pedaling a bike","push"],["pressing a button","push"],["rolling a bowling ball","push"],["pushing a friend on a swing","push"],["typing on a keyboard","push"],["shutting a car door","push"],["pushing a wheelbarrow","push"],["pressing the gas pedal","push"],["sweeping with a broom","push"],["squishing clay","push"],["opening a drawer","pull"],["pulling a wagon","pull"],["playing tug of war","pull"],["opening a refrigerator door","pull"],["pulling weeds","pull"],["reeling in a fish","pull"],["zipping up a jacket","pull"],["pulling on socks","pull"],["towing a car","pull"],["pulling a sled up a hill","pull"],["raising a flag with a rope","pull"],["dragging a suitcase behind you","pull"],["unplugging a cord","pull"],["picking an apple off a tree","pull"],["pulling a tissue from a box","pull"],["stretching a rubber band","pull"],["lifting a bucket from a well by its rope","pull"],["opening a door toward you","pull"]];
def("S","Pushes, pulls, and forces",14,function(d){
  if(d>=2&&r(0,3)===0){var q=pick([["A push or a pull is called a…","force",["speed","weight","shadow"]],["What can a force do to an object?","start it, stop it, or change its direction",["make it invisible","make it older","turn it into a liquid"]],["A bigger force makes an object speed up…","more",["less","never","backwards only"]],["Which force moves something away from you?","a push",["a pull","gravity only","no force"]],["Which force moves something toward you?","a pull",["a push","a shadow","no force"]]]);return mk(q[0],"",q[1],q[2].map(function(x){return{h:x,e:"force"}}),q[1]+'.','','pp2|'+q[0],4)}
  if(r(0,1)===1){var want=pick(["push","pull"]),pos=PPL.filter(function(x){return x[1]===want}),neg=shuf(PPL.filter(function(x){return x[1]!==want})).slice(0,3),c=pick(pos);
    return mk('Which one is a <b>'+want+'</b>?',"",c[0],neg.map(function(x){return{h:x[0],e:"force"}}),c[0].charAt(0).toUpperCase()+c[0].slice(1)+' is a '+want+'.','','ppw|'+want+'|'+c[0]+'|'+neg.map(function(x){return x[0]}).sort().join(","),4)}
  var e=pick(PPL);return mk('Is <b>'+e[0]+'</b> a push or a pull?',"",e[1],[{h:e[1]==="push"?"pull":"push",e:"force"}],e[0].charAt(0).toUpperCase()+e[0].slice(1)+' is a '+e[1]+'.','','pp|'+e[0],2);
});
def("S","Gravity and friction",18,S([["What force pulls everything toward the ground?","gravity",["magnetism","friction","wind"]],["Which surface has the <b>most</b> friction?","sandpaper",["ice","glass","wet soap"]],["Which surface has the <b>least</b> friction?","ice",["carpet","sandpaper","grass"]],["Why do we put oil on a bike chain?","to reduce friction",["to make it heavier","to make it louder","to change its color"]],["Friction makes moving objects…","slow down",["speed up","float","disappear"]],["Rubbing your hands together makes them warm because of…","friction",["gravity","magnets","sound"]],["Why do tires have treads (grooves)?","to grip the road (more friction)",["to make them lighter","to look cool","to float"]],["When you throw a ball up, what pulls it back down?","gravity",["friction","magnetism","light"]],["Which would be <b>easiest</b> to slide across a floor?","a box on wheels",["a box with sandpaper on the bottom","a box stuck to the floor","a box covered in rubber"]],["Gravity on the Moon is…","weaker than on Earth",["stronger than on Earth","exactly the same","zero everywhere"]],["Brakes stop a car using…","friction",["gravity","magnetism","light"]],["What happens to a feather and a hammer dropped together on the Moon?","They fall at the same speed",["The feather falls faster","The hammer floats","Neither falls"]],["A skater glides farther on ice than on grass because ice has…","less friction",["more friction","more gravity","more air"]],["Which force slows a sled sliding on snow?","friction",["gravity only","magnetism","sound"]],["Which is easier to push across the floor?","an empty box",["the same box full of books","the same box glued down","the same box with sandpaper under it"]],["Friction between two surfaces makes…","heat",["cold","light","sound only"]],["Smooth, shiny surfaces usually have…","less friction",["more friction","no gravity","more mass"]]],"gf"));
var SM=[["a seesaw","lever"],["a wheelbarrow","lever"],["a crowbar","lever"],["a ramp","inclined plane"],["a slide","inclined plane"],["stairs","inclined plane"],["a bike wheel","wheel and axle"],["a doorknob","wheel and axle"],["a flagpole rope","pulley"],["an axe blade","wedge"],["a knife blade","wedge"],["a screw in wood","screw"],["a jar lid","screw"],["a window blind cord","pulley"],["a nail","wedge"],["a bottle cap thread","screw"],["a pizza cutter wheel","wheel and axle"],["a wheelchair ramp","inclined plane"],["a well crank","wheel and axle"]];
def("S","Simple machines",20,function(d){
  if(r(0,1)){var mach=pick(["lever","inclined plane","wheel and axle","pulley","wedge","screw"]),pos=SM.filter(function(x){return x[1]===mach}),neg=shuf(SM.filter(function(x){return x[1]!==mach})).slice(0,3);
    if(pos.length){var c=pick(pos);return mk('Which one is a <b>'+mach+'</b>?',"",c[0],neg.map(function(x){return{h:x[0],e:"sci"}}),c[0]+' is a '+mach+'.','','smw|'+mach+'|'+c[0]+'|'+neg.map(function(x){return x[0]}).sort().join(","),4)}}
  var e=pick(SM.slice(0,d<2?9:SM.length)),names=["lever","inclined plane","wheel and axle","pulley","wedge","screw"].filter(function(x){return x!==e[1]});
  return mk('<b>'+e[0]+'</b> is an example of which simple machine?',"",e[1],shuf(names).slice(0,3).map(function(x){return{h:x,e:"sci"}}),e[0]+' is a '+e[1]+'.','Think about how it makes work easier.','sm|'+e[0],4);
});
def("S","Levers",22,S([["The point a lever turns on is called the…","fulcrum",["load","effort","handle"]],["The thing you lift with a lever is the…","load",["fulcrum","effort","arm"]],["The force you push with on a lever is the…","effort",["load","fulcrum","friction"]],["To lift a heavy rock with a lever, put the fulcrum…","close to the rock",["far from the rock","at the very end","under your hand"]],["A longer lever arm on your side makes lifting…","easier",["harder","impossible","exactly the same"]],["A seesaw is a…","lever",["pulley","wedge","screw"]],["Which tool is a lever?","a crowbar",["a ramp","a bike wheel","a screw"]],["Scissors are two levers joined at the…","fulcrum",["load","blade","handle"]],["On a wheelbarrow, the wheel is the…","fulcrum",["effort","handle","load"]],["The closer the fulcrum is to the load, the…","less effort you need",["more effort you need","the heavier the load","the slower the lever"]],["A lever can change the direction of a force or…","make a force bigger",["make friction disappear","make gravity stronger","stop time"]],["Which is a lever?","a baseball bat",["a doorstop","a ladder step","a jar of nails"]],["A bottle opener is a…","lever",["wedge","screw","pulley"]],["Where is the fulcrum on a seesaw?","in the middle (where it pivots)",["at one end","on top of the load","nowhere"]],["A longer lever needs…","less effort",["more effort","no effort","a heavier load"]],["Which of these is NOT a lever?","a ramp",["a seesaw","a crowbar","a wheelbarrow"]],["Using a lever, a small force can move…","a heavy load",["nothing at all","only light things","only water"]]],"lv"));
def("S","Gears",22,function(d){
  if(d===0){var cw=r(0,1)?"cw":"ccw";return mk('Gear A turns <b>'+(cw==="cw"?"clockwise ↻":"counterclockwise ↺")+'</b>. Which way does gear B (touching it) turn?',V.gears(12,12,cw),cw==="cw"?"Counterclockwise":"Clockwise",[{h:cw==="cw"?"Clockwise":"Counterclockwise",e:"gearr"},{h:"It does not turn"}],'Touching gears turn in opposite directions.','Picture the teeth pushing each other.','gr0|'+cw,3)}
  if(d===1){var c1=r(0,1)?"cw":"ccw";return mk('Three gears are in a row: A, B, C. Gear A turns <b>'+(c1==="cw"?"clockwise":"counterclockwise")+'</b>. Which way does gear C turn?',"",c1==="cw"?"Clockwise":"Counterclockwise",[{h:c1==="cw"?"Counterclockwise":"Clockwise",e:"gearr"},{h:"It does not turn"}],'A and B turn opposite; B and C turn opposite, so C turns the same way as A.','Each gear flips the direction.','gr1|'+c1,3)}
  if(d===2){var ta=pick([10,12,15,20]),tb=ta*pick([2,3]),turns=r(2,5)*(tb/ta),ans=turns*ta/tb;return mk('Gear A has <b>'+ta+' teeth</b>. Gear B has <b>'+tb+' teeth</b>. Gear A turns <b>'+turns+' times</b>. How many times does gear B turn?',V.gears(ta<=12?10:12,tb<=24?18:22,"cw"),String(ans),[{h:String(turns),e:"gearr"},{h:String(turns*tb/ta),e:"gearr"},{h:String(ans+1)}],'B turns '+turns+' × '+ta+' ÷ '+tb+' = '+ans+' times.','The bigger gear turns slower. Divide the teeth counts.','gr2|'+ta+'|'+tb+'|'+turns,4)}
  var q=pick([["A small gear drives a big gear. The big gear turns…","slower, with more force",["faster, with less force","at the same speed","backwards only"]],["A big gear drives a small gear. The small gear turns…","faster, with less force",["slower, with more force","at the same speed","not at all"]],["Why is a low gear on a bike good for climbing a hill?","it gives more force",["it gives more speed","it gives more gravity","it removes friction"]],["Gears with more teeth turn…","more slowly",["more quickly","backwards only","not at all"]]]);
  return mk(q[0],"",q[1],q[2].map(function(x){return{h:x,e:"gearr"}}),q[1]+'.','Bigger gear = slower but stronger.','gr3|'+q[0],4);
});
var EN=[["a glowing light bulb","light"],["a hot stove","heat"],["a drum being hit","sound"],["a rolling ball","motion"],["a battery","chemical"],["gasoline","chemical"],["a power line","electrical"],["a speaker playing music","sound"],["the Sun","light and heat"],["a moving car","motion"],["food","chemical"],["a campfire","heat and light"],["a ringing bell","sound"],["a flashlight beam","light"],["a charging phone","electrical"],["a hot cup of cocoa","heat"],["a rolling skateboard","motion"]];
def("S","Forms of energy",20,function(d){
  if(r(0,1)){var single=EN.filter(function(x){return x[1].indexOf(" and ")<0}),form=pick(["light","heat","sound","motion","chemical","electrical"]),pos=single.filter(function(x){return x[1]===form}),neg=shuf(single.filter(function(x){return x[1]!==form})).slice(0,3);
    if(pos.length&&neg.length>=3){var c=pick(pos);return mk('Which one has <b>'+form+'</b> energy?',"",c[0],neg.map(function(x){return{h:x[0],e:"sci"}}),c[0]+' has '+form+' energy.','','enw|'+form+'|'+c[0]+'|'+neg.map(function(x){return x[0]}).sort().join(","),4)}}
  var e=pick(EN),all=["light","heat","sound","motion","chemical","electrical"],ans=e[1],wr=shuf(all.filter(function(x){return ans.indexOf(x)<0})).slice(0,3);
  return mk('Which kind of energy does <b>'+e[0]+'</b> have or give off?',"",ans,wr.map(function(x){return{h:x,e:"sci"}}),e[0]+' has '+ans+' energy.','Light, heat, sound, motion, chemical, electrical: which fits?','en|'+e[0],4);
});
def("S","Energy changing form",22,S([["A toaster changes electrical energy into…","heat",["sound","motion","food"]],["A solar panel changes light into…","electricity",["sound","wind","water"]],["A car engine changes the chemical energy in gas into…","motion and heat",["light only","sound only","electricity only"]],["A generator changes motion into…","electricity",["gas","heat only","mass"]],["A speaker changes electricity into…","sound",["gas","heat only","wind"]],["A light bulb changes electricity into…","light and heat",["sound","motion","chemical energy"]],["Your body changes the energy in food into…","motion and heat",["batteries","sound only","light only"]],["A fan changes electricity into…","motion",["food","chemical energy","light only"]],["A battery stores…","chemical energy",["motion","sound","heat only"]],["A windmill changes the motion of wind into…","electricity",["heat only","gas","sound only"]],["A campfire changes chemical energy in wood into…","heat and light",["motion only","sound only","electricity only"]],["Energy cannot be created or destroyed. It only…","changes form",["disappears","gets bigger","turns into mass only"]],["A microphone changes sound into…","electrical signals",["heat","motion","gas"]],["A hand-crank flashlight changes motion into…","electricity and light",["gas","only sound","food"]],["A hair dryer changes electricity into…","heat and moving air",["only light","only sound","food"]],["Plants change light energy into…","chemical energy (food)",["sound energy","motion only","gas"]]],"ec"));
def("S","Earth's spin, the Sun, and seasons",22,S([["Day and night happen because Earth…","spins once a day",["moves around the Sun once a day","gets hotter and colder","stops moving"]],["The Sun appears to rise in the…","east",["west","north","south"]],["The Sun sets in the…","west",["east","north","south"]],["Earth takes about how long to go around the Sun?","one year",["one day","one month","one week"]],["Seasons happen because Earth is…","tilted",["closer to the Sun in summer only","flat","bigger in winter"]],["One full spin of Earth takes about…","24 hours",["365 days","12 hours","7 days"]],["The Sun is a…","star",["planet","moon","comet"]],["When it is summer in Michigan, our part of Earth is…","tilted toward the Sun",["tilted away from the Sun","closer to the Moon","spinning backward"]],["Shadows are longest…","early morning and late afternoon",["at noon","at midnight","never"]],["Earth's path around the Sun is called its…","orbit",["axis","phase","crater"]],["Which direction does the Sun seem to move across the sky?","east to west",["west to east","north to south","it does not move"]],["When it is night where you are, it is day…","on the other side of Earth",["nowhere","everywhere","on the Moon only"]],["Earth spins on an imaginary line called its…","axis",["orbit","equator","phase"]],["One day is the time it takes Earth to…","spin once",["orbit once","tilt once","freeze once"]],["The longest day of the year in Michigan is in…","June",["December","February","October"]],["Earth takes a little more than 365 days to go around the Sun, so every four years we add a…","leap day",["new month","new season","second Moon"]]],"es"));
def("S","The solar system",20,S([["Which planet is closest to the Sun?","Mercury",["Venus","Earth","Mars"]],["Which planet is the third from the Sun?","Earth",["Venus","Mars","Jupiter"]],["Which planet is called the Red Planet?","Mars",["Venus","Jupiter","Mercury"]],["Which is the largest planet?","Jupiter",["Saturn","Earth","Neptune"]],["Which planet is famous for its rings?","Saturn",["Mars","Mercury","Venus"]],["Which planet is the hottest?","Venus",["Mercury","Mars","Neptune"]],["Which planet is the smallest?","Mercury",["Mars","Earth","Venus"]],["Which planet is the farthest from the Sun?","Neptune",["Uranus","Saturn","Jupiter"]],["Which planet comes right after Mars?","Jupiter",["Saturn","Earth","Venus"]],["Which planet comes right before Earth?","Venus",["Mars","Mercury","Jupiter"]],["How many planets orbit the Sun?","eight",["nine","seven","ten"]],["The Moon orbits…","Earth",["the Sun","Mars","Jupiter"]],["Our Sun is a…","star",["planet","moon","comet"]],["Which planet do we live on?","Earth",["Mars","Venus","Saturn"]],["Which planet has the Great Red Spot?","Jupiter",["Mars","Venus","Neptune"]],["Which planet spins on its side?","Uranus",["Mars","Mercury","Earth"]],["About how long does the Moon take to orbit Earth?","one month",["one day","one year","one week"]]],"ss"));
var MN=["New Moon","Waxing Crescent","First Quarter","Waxing Gibbous","Full Moon","Waning Gibbous","Last Quarter","Waning Crescent"];
def("S","Phases of the Moon",22,function(d){
  if(d>=2&&r(0,2)===0){var k=r(0,7);return mk('What phase comes <b>right after</b> the <b>'+MN[k]+'</b>?',"",MN[(k+1)%8],[MN[(k+2)%8],MN[(k+7)%8],MN[(k+4)%8]].map(function(x){return{h:x,e:"sci"}}),'The order is: '+MN.join(", ")+'.','The Moon goes through the same eight phases in order.','mn2|'+k,4)}
  var pool=d===0?[0,4,2,6]:(d===1?[0,1,2,3,4,5,6,7]:[1,3,5,7,2,6]),k2=pick(pool),near=[MN[(k2+1)%8],MN[(k2+7)%8],MN[(k2+4)%8]];
  return mk('What phase of the Moon is shown?',V.moon(k2),MN[k2],near.map(function(x){return{h:x,e:"sci"}}),'This is the '+MN[k2]+'.','Is the lit part growing (waxing) or shrinking (waning)?','mn|'+k2,4);
});
def("S","Weather and the water cycle",22,S([["Water turning into water vapor is called…","evaporation",["condensation","precipitation","freezing"]],["Water vapor cooling into tiny drops is called…","condensation",["evaporation","precipitation","melting"]],["Rain, snow, and hail are called…","precipitation",["evaporation","condensation","humidity"]],["Which tool measures air temperature?","thermometer",["barometer","anemometer","rain gauge"]],["Which tool measures wind speed?","anemometer",["thermometer","rain gauge","barometer"]],["Which tool measures rainfall?","rain gauge",["anemometer","thermometer","compass"]],["Which tool measures air pressure?","barometer",["thermometer","anemometer","rain gauge"]],["Clouds are made of…","tiny water droplets or ice crystals",["smoke","cotton","gas only"]],["The Sun's heat makes water…","evaporate",["freeze","disappear forever","turn to rock"]],["Which is the correct order of the water cycle?","evaporation, condensation, precipitation",["precipitation, evaporation, condensation","condensation, precipitation, evaporation","evaporation, precipitation, condensation"]],["Tall dark storm clouds that bring thunderstorms are…","cumulonimbus",["cirrus","stratus","fog"]],["Thin, wispy clouds high in the sky are…","cirrus",["cumulonimbus","stratus","fog"]],["Frozen rain that falls as balls of ice is…","hail",["snow","fog","dew"]],["A swirling funnel of wind that touches the ground is a…","tornado",["hurricane","drizzle","breeze"]],["Water vapor that cools near the ground makes…","fog",["hail","thunder","a rainbow"]],["Wind is…","moving air",["still air","a type of rain","a cloud"]]],"wx"));
def("S","Plants: parts and needs",20,S([["Which part of a plant takes in water from the soil?","roots",["leaves","flower","stem"]],["Which part makes food using sunlight?","leaves",["roots","stem","seeds"]],["Which part holds the plant up?","stem",["roots","flower","leaf"]],["Which part makes seeds?","flower",["roots","stem","leaf"]],["Plants need sunlight, water, and…","air (carbon dioxide)",["candy","music","plastic"]],["The way plants make food is called…","photosynthesis",["digestion","evaporation","hibernation"]],["Seeds grow into new…","plants",["rocks","animals","clouds"]],["Plants give off a gas we need to breathe. It is…","oxygen",["carbon dioxide","helium","smoke"]],["Leaves take in…","carbon dioxide",["oxygen","sand","soil"]],["Why are most leaves green?","they contain chlorophyll",["they are painted","they are cold","they are dry"]],["What happens to a plant kept in a dark closet?","it grows weak and pale",["it grows faster","it makes more food","nothing at all"]],["Roots also help plants by…","holding them in the soil",["making seeds","making flowers","making oxygen"]],["Tiny openings on leaves that let air in are called…","stomata",["roots","petals","seeds"]],["Bees help flowers by moving…","pollen",["roots","soil","water"]],["Carrots are the __ of the plant.","root",["leaf","flower","seed"]]],"pl"));
var AN=[["dog","🐶","mammal"],["fish (goldfish)","🐟","fish"],["frog","🐸","amphibian"],["snake","🐍","reptile"],["turtle","🐢","reptile"],["butterfly","🦋","insect"],["elephant","🐘","mammal"],["shark","🦈","fish"],["eagle","🦅","bird"],["penguin","🐧","bird"],["dolphin","🐬","mammal"],["ant","🐜","insect"],["lizard","🦎","reptile"],["whale","🐋","mammal"],["owl","🦉","bird"],["bee","🐝","insect"],["crocodile","🐊","reptile"],["bat","🦇","mammal"]];
def("S","Animal groups",22,function(d){
  if(r(0,1)){var grp=pick(["mammal","bird","reptile","insect","fish"]),pos=AN.filter(function(x){return x[2]===grp}),neg=shuf(AN.filter(function(x){return x[2]!==grp})).slice(0,3);
    if(pos.length){var c=pick(pos);return mk('Which animal is a <b>'+grp+'</b>?',"",c[1]+' '+c[0],neg.map(function(x){return{h:x[1]+' '+x[0],e:"sci"}}),'A '+c[0]+' is a '+grp+'.','','anw|'+grp+'|'+c[0]+'|'+neg.map(function(x){return x[0]}).sort().join(","),4)}}
  var e=pick(AN.slice(0,d<2?12:AN.length)),all=["mammal","fish","reptile","bird","amphibian","insect"].filter(function(x){return x!==e[2]});
  return mk('A <b>'+e[0]+'</b> is a…',V.emoji(e[1]),e[2],shuf(all).slice(0,3).map(function(x){return{h:x,e:"sci"}}),'A '+e[0]+' is a '+e[2]+'.','Think: does it have fur, feathers, scales, or six legs?','an|'+e[0],4);
});
def("S","Food chains",22,S([["In a food chain, plants are called…","producers",["consumers","predators","decomposers"]],["An animal that eats only plants is a…","herbivore",["carnivore","omnivore","producer"]],["An animal that eats only other animals is a…","carnivore",["herbivore","omnivore","producer"]],["An animal that eats both plants and animals is an…","omnivore",["herbivore","carnivore","producer"]],["Grass → rabbit → ?","fox",["sun","worm","tree"]],["What do decomposers do?","break down dead things",["make sunlight","hunt prey","drink water"]],["Where does the energy in a food chain start?","the Sun",["the soil","the rabbit","the fox"]],["If all the grass died, rabbits would…","have less food",["have more food","grow bigger","not change"]],["Which is a predator?","a lion",["a deer","grass","a rabbit"]],["Which is a producer?","a tree",["a hawk","a snake","a mouse"]],["A hawk eats a snake. The snake is the hawk's…","prey",["predator","producer","decomposer"]],["Mushrooms and worms that break down dead plants are…","decomposers",["producers","predators","herbivores"]],["Which is a food chain?","grass → grasshopper → frog → snake",["snake → grass → frog","frog → grass → snake","grasshopper → snake → grass"]],["An animal that hunts other animals is a…","predator",["producer","decomposer","herbivore"]],["A food web shows…","many food chains connected",["one animal only","only plants","the weather"]]],"fc"));
def("S","Body systems",22,S([["The heart is part of the…","circulatory system",["digestive system","respiratory system","nervous system"]],["The lungs are part of the…","respiratory system",["digestive system","circulatory system","skeletal system"]],["The stomach is part of the…","digestive system",["nervous system","respiratory system","muscular system"]],["The brain is part of the…","nervous system",["digestive system","circulatory system","skeletal system"]],["Bones make up the…","skeletal system",["muscular system","circulatory system","digestive system"]],["Muscles help your body…","move",["think","digest air","grow hair"]],["Which organ pumps blood?","the heart",["the lungs","the stomach","the brain"]],["What do your lungs take in?","oxygen",["sugar","water only","bones"]],["Which body system carries blood around the body?","circulatory system",["nervous system","skeletal system","digestive system"]],["Which organ controls your thinking and movement?","the brain",["the heart","the stomach","the lungs"]],["Food is broken down in the…","digestive system",["respiratory system","skeletal system","nervous system"]],["Your skeleton protects your…","organs and supports your body",["thoughts only","blood only","hair"]],["Which system sends messages through your body?","nervous system",["skeletal system","digestive system","muscular system"]],["Your heart is a…","muscle that pumps blood",["bone","kind of lung","part of the brain"]],["Air goes down the windpipe to your…","lungs",["stomach","heart","brain"]]],"bd"));
def("S","Mixtures and properties of matter",24,S([["Which dissolves in water?","sugar",["sand","pebbles","oil"]],["Oil and water do not…","mix",["boil","freeze","weigh anything"]],["Mass is measured in…","grams or kilograms",["liters","degrees","minutes"]],["Volume (space taken up) of a liquid is measured in…","liters or milliliters",["kilograms","degrees","meters"]],["Which has more mass?","a bowling ball",["a balloon","a feather","a paper clip"]],["Salt water is a…","mixture",["single element","rock","gas"]],["You can separate sand from water by…","filtering",["freezing","magnets","sound"]],["Which property tells how hot or cold something is?","temperature",["mass","volume","color"]],["Which can be separated from iron filings using a magnet?","iron filings from sand",["sugar from water","salt from water","oil from water"]],["Sugar disappears in water. This is called…","dissolving",["melting","burning","freezing"]],["Density tells how much mass is in a…","given volume (space)",["given color","given sound","given time"]],["A property you can see, like color or shape, is…","a physical property",["a chemical property","a temperature","a force"]],["Which of these is a mixture?","trail mix",["pure water","one iron nail","a single salt crystal"]],["A solution is made when something…","dissolves evenly in a liquid",["sinks to the bottom","burns","freezes solid"]],["To help sugar dissolve faster, you can…","stir it and warm the water",["use cold water and not stir","add more sand","wait a year"]]],"mx"));
var PC=[["melting ice","physical"],["rusting iron","chemical"],["burning wood","chemical"],["cutting paper","physical"],["baking a cake","chemical"],["tearing cloth","physical"],["boiling water","physical"],["milk going sour","chemical"],["dissolving sugar in water","physical"],["fruit rotting","chemical"],["crushing a can","physical"],["fireworks exploding","chemical"],["freezing juice","physical"],["mixing salt and pepper","physical"],["a car's metal rusting","chemical"],["bleach whitening a shirt","chemical"],["chopping wood","physical"],["silver turning dark (tarnishing)","chemical"],["steam fogging a mirror","physical"]];
def("S","Physical and chemical changes",24,function(d){
  if(r(0,1)){var ty=pick(["physical","chemical"]),pos=PC.filter(function(x){return x[1]===ty}),neg=shuf(PC.filter(function(x){return x[1]!==ty})).slice(0,3),c=pick(pos);
    return mk('Which one is a <b>'+ty+'</b> change?',"",c[0],neg.map(function(x){return{h:x[0],e:"sci"}}),c[0].charAt(0).toUpperCase()+c[0].slice(1)+' is a '+ty+' change.','','pcw|'+ty+'|'+c[0]+'|'+neg.map(function(x){return x[0]}).sort().join(","),4)}
  var e=pick(PC);return mk('Is <b>'+e[0]+'</b> a physical change or a chemical change?',"",e[1],[{h:e[1]==="physical"?"chemical":"physical",e:"sci"}],e[0]+' is a '+e[1]+' change. '+(e[1]==="physical"?'It changes how it looks, but it is still the same stuff.':'It makes a brand-new substance.'),'Ask: is it still the same stuff, or did something new form?','pc|'+e[0],2);
});
def("S","Series and parallel circuits",26,S([["In a <b>series</b> circuit, if one bulb goes out, the others…","also go out",["stay lit","get brighter","turn blue"]],["In a <b>parallel</b> circuit, if one bulb goes out, the others…","stay lit",["also go out","get dimmer only","explode"]],["Holiday lights where one broken bulb turns them all off are probably wired in…","series",["parallel","a loop of rubber","reverse"]],["A circuit with only one path for electricity is…","series",["parallel","broken","magnetic"]],["A circuit with more than one path is…","parallel",["series","broken","magnetic"]],["Why are house outlets wired in parallel?","so one device off does not turn the others off",["to waste electricity","to make them louder","to cool the wires"]],["What does a switch do?","opens or closes the circuit",["makes electricity","stores energy","makes light"]],["Wires are usually made of copper because it is a…","good conductor",["good insulator","magnet","heavy rock"]],["A circuit must be…","a complete loop",["open at one end","made of plastic","a straight line"]],["Adding more bulbs in series makes each bulb…","dimmer",["brighter","hotter than the sun","unchanged"]],["If you cut the wire in a series circuit, the bulbs…","all turn off",["all stay on","get brighter","turn blue"]],["A parallel circuit gives each bulb its own…","path",["battery","shadow","sound"]],["Which wiring keeps full brightness when you add more bulbs?","parallel",["series","neither one","both get dim"]],["A fuse or breaker protects a circuit by…","opening it when there is too much current",["adding more electricity","making bulbs brighter","closing the switch forever"]],["Electric current needs a closed…","loop",["door","bridge","book"]]],"sp"));
def("S","How engines work",28,S([["The four strokes of an engine in order are…","intake, compression, power, exhaust",["power, intake, exhaust, compression","exhaust, power, intake, compression","compression, exhaust, intake, power"]],["During the intake stroke, the piston pulls in…","air and fuel",["only water","only oil","exhaust"]],["The spark plug makes its spark during the…","power stroke",["intake stroke","exhaust stroke","compression only"]],["What does motor oil do?","reduces friction between moving parts",["makes the engine louder","cools the tires","fills the gas tank"]],["What does a radiator do?","cools the engine",["warms the tires","makes the car louder","fills the gas tank"]],["What does a car battery do when you start the car?","gives electricity to start the engine",["makes gas","cleans the oil","cools the engine"]],["The fuel for most car engines is…","gasoline",["water","salt","sand"]],["What does a spark plug do?","lights the fuel and air mixture",["cools the engine","pumps the oil","turns the wheels"]],["What does a muffler do?","makes exhaust quieter",["cools the tires","fills the tank","makes oil"]],["Why do tires need the right air pressure?","for safety and fuel savings",["to make them taller","to change color","to be louder"]],["Pistons move…","up and down",["in a circle only","sideways only","not at all"]],["An engine turns heat energy from burning fuel into…","motion",["cold","water","mass"]],["What is the job of a piston?","moves up and down to make power",["stores gas","cleans oil","makes light"]],["The transmission helps…","send engine power to the wheels",["cool the engine","light the road","fill the tank"]],["What does a car's air filter do?","keeps dirt out of the engine",["makes the car louder","cools the tires","stores oil"]]],"eg"));
def("S","Sound and light",26,S([["Sound is made by…","vibrations",["colors","magnets","heat"]],["A higher pitch means the vibrations are…","faster",["slower","bigger only","quieter"]],["Sound cannot travel through…","empty space (a vacuum)",["air","water","a wall"]],["Light travels faster than…","sound",["nothing","a jet","a comet"]],["A mirror bouncing light back is called…","reflection",["refraction","absorption","evaporation"]],["A straw looks bent in a glass of water because of…","refraction (light bending)",["gravity","friction","magnets"]],["A shadow forms when…","an object blocks light",["light bends","light is a liquid","there is more light"]],["White light is made of…","all the colors",["only blue","no colors","only red"]],["We see lightning before we hear thunder because…","light travels faster than sound",["thunder is quieter","lightning is closer","sound is a light"]],["Which material lets light pass through easily?","clear glass",["wood","a brick","metal"]],["A louder sound has a bigger…","vibration",["color","shadow","weight"]],["Echoes are caused by sound…","bouncing off a surface",["being absorbed","turning into light","stopping"]],["Which travels faster?","light",["sound","both the same","neither one moves"]],["Loud sounds are measured in…","decibels",["degrees","grams","liters"]],["A prism splits white light into…","a rainbow of colors",["a shadow","a sound","heat"]]],"sl"));
def("S","Rocks and Earth's layers",26,S([["Rock formed from cooled lava or magma is…","igneous",["sedimentary","metamorphic","mineral"]],["Rock formed from layers of pressed sand and mud is…","sedimentary",["igneous","metamorphic","lava"]],["Rock changed by heat and pressure is…","metamorphic",["igneous","sedimentary","fossil"]],["The outer layer of Earth is the…","crust",["mantle","core","atmosphere"]],["The hottest, innermost part of Earth is the…","core",["crust","mantle","ocean"]],["The layer between the crust and the core is the…","mantle",["crust","core","sky"]],["Fossils are most often found in…","sedimentary rock",["igneous rock","metamorphic rock","lava"]],["Weathering is…","the breaking down of rock",["the building of mountains","a type of lava","a kind of cloud"]],["Which is the thinnest layer of Earth?","the crust",["the mantle","the outer core","the inner core"]],["Slow rock breaking caused by water and wind is called…","erosion",["evaporation","eruption","explosion"]],["Magma that cools slowly underground makes…","igneous rock with large crystals",["sedimentary rock","fossils","sand"]],["Marble is a metamorphic rock made from…","limestone",["lava","sand","wood"]],["Sandstone is a…","sedimentary rock",["igneous rock","metamorphic rock","mineral"]],["The layer of Earth that we live on is the…","crust",["core","mantle","atmosphere"]],["The rock cycle shows that rocks…","can change from one type to another",["never change","only come from lava","only come from sand"]]],"rk"));
def("S","Plates, earthquakes, and volcanoes",28,S([["Earth's crust is broken into huge pieces called…","tectonic plates",["craters","islands","fossils"]],["An earthquake happens when…","plates move and release energy",["the Moon is full","it rains too much","the wind blows"]],["Hot melted rock underground is called…","magma",["lava","ash","granite"]],["Melted rock that flows out of a volcano is called…","lava",["magma","ash","coal"]],["A mountain with an opening where lava erupts is a…","volcano",["canyon","plateau","glacier"]],["The crack where plates meet and slip is a…","fault",["crater","valley","delta"]],["Scientists measure earthquakes with a…","seismograph",["thermometer","barometer","telescope"]],["Most volcanoes and earthquakes happen near…","the edges of plates",["the middle of plates","the North Pole only","deserts only"]],["When ocean plates slide under other plates, they can make…","volcanoes",["rainbows","deserts","rivers"]],["The “Ring of Fire” is an area with many…","volcanoes and earthquakes",["deserts","glaciers","lakes"]],["Mountains can form when plates…","push together",["stop moving","disappear","turn into lava"]],["The spot on the surface right above where an earthquake starts is the…","epicenter",["crater","fault","vent"]],["Volcanic ash comes from…","an erupting volcano",["a campfire only","clouds","the ocean floor only"]],["A tsunami is usually caused by…","an undersea earthquake",["a strong wind","the Moon phase","heavy rain"]]],"pt"));
def("S","Speed, work, and the scientific method",30,function(d){
  if(d===0){var sp=r(3,9)*10,h=r(2,5),o=nOpts(sp,[{v:sp*h,e:"force"},{v:sp+h}]);return mk('A car travels <b>'+sp*h+' miles</b> in <b>'+h+' hours</b>. What is its speed?',V.big(sp*h+' ÷ '+h+' = ?'),o.right+" mph",o.wrongs.map(function(w){return{h:w.h+" mph",e:w.e}}),'Speed = distance ÷ time = '+sp+' mph.','Speed = distance ÷ time.','sc0|'+sp+'|'+h,4)}
  if(d===1){var F=r(2,9)*5,dd=r(2,8),w=F*dd,o1=nOpts(w,[{v:F+dd,e:"force"},{v:F},{v:dd}]);return mk('You push a box with a force of <b>'+F+' N</b> for <b>'+dd+' m</b>. Work = force × distance. How much work (in joules)?',V.big(F+' × '+dd+' = ?'),o1.right+" J",o1.wrongs.map(function(x){return{h:x.h+" J",e:x.e}}),'Work = '+F+' × '+dd+' = '+w+' J.','Multiply force by distance.','sc1|'+F+'|'+dd,4)}
  if(d===2){var eff=r(2,6)*5,ma=r(2,5),load=eff*ma,o2=nOpts(ma,[{v:load-eff,e:"force"},{v:load},{v:eff}]);return mk('A lever lifts a <b>'+load+' N</b> load using only <b>'+eff+' N</b> of effort. The mechanical advantage is load ÷ effort. What is it?',V.big(load+' ÷ '+eff+' = ?'),o2.right,o2.wrongs,'Mechanical advantage = '+load+' ÷ '+eff+' = '+ma+'.','Divide the load by the effort.','sc2|'+load+'|'+eff,4)}
  var q=pick([["In an experiment, the thing you <b>change</b> is the…","independent variable",["dependent variable","hypothesis","conclusion"]],["The thing you <b>measure</b> is the…","dependent variable",["independent variable","hypothesis","control"]],["A hypothesis is…","a testable prediction",["a proven fact","a guess with no test","a conclusion"]],["Why do scientists repeat experiments?","to check the results are reliable",["to waste time","to change the question","to avoid data"]],["Variables you keep the same are…","controlled variables (constants)",["independent variables","dependent variables","results"]],["After an experiment, a scientist writes a…","conclusion",["hypothesis","variable","question"]]]);
  return mk(q[0],"",q[1],q[2].map(function(x){return{h:x,e:"sci"}}),q[1]+'.','Think about the steps of a fair test.','sc3|'+q[0],4);
});

/* ===== SPELLING (W): 40 levels, generated from graded word lists ===== */
var VCF={ea:["ee","ie","ai"],ee:["ea","ie","e"],ai:["ay","ea","ae"],ay:["ai","ey","a"],oa:["ow","oe","o"],ow:["ou","oa","o"],ou:["ow","oo","u"],oo:["ou","u","ew"],oi:["oy","io","ou"],oy:["oi","io","oey"],ie:["ei","ee","ea"],ei:["ie","ai","ee"],ue:["oo","ew","u"],ew:["ue","oo","u"],au:["aw","a","ou"],aw:["au","a","ow"],ar:["er","or","are"],or:["ar","er","ur"],er:["ir","ur","ar"],ir:["er","ur","or"],ur:["er","ir","or"],a:["e","o","u"],e:["a","i","u"],i:["e","y","a"],o:["a","u","e"],u:["o","a","i"],io:["eo","oi","ia"],ia:["ea","io","ai"]};
var CONS=/[b-df-hj-np-tv-z]/,KNOWN=null;
var KNOWNX="hop not tub plan rod hat bit hid pet pan pin pine tap tape cap cape kit kite cut cute can cane mat mate fin fine rob robe mad made cod code rat rate hug huge win wine dim dime pal pale bat bet but bad bed bid bud big bag beg bog bug cot cat cop cup dig dog dug dad did den don fig fog fun fan fed fit fat gap get got gum gun hen hit hot hut jab jam jet job jog jug lap led leg let lid lip lit log lot mop map men met mix mud mug nap net nod nut pat pen pig pit pot pop pup rag ram ran rid rip rot rub rug run sad sat set sip sit sob sub sum sun tag tan ten tin tip top tug van vet wag web wet wig yes zip rain ran rein tail tall tell mail mall meal wait wit paint pint point brake break bake steak stake tire tier flame snake snack slid slide side sled sell star stir stare step stop stoop drive drove dive fine fire hire hide hid ride rid wide wade bike bake like lake lack look luck made mad mud mode mood moon moan more mere meet meat team tame time tome tune tone tube tuba use used user";
function knownSet(){if(KNOWN)return KNOWN;KNOWN={};KNOWNX.split(" ").forEach(function(x){KNOWN[x]=1});SPL_LISTS.forEach(function(L){L[1].split(" ").forEach(function(x){KNOWN[x.toLowerCase()]=1})});if(typeof KC!=="undefined")Object.keys(KC).forEach(function(k){KC[k][1].forEach(function(x){KNOWN[x.toLowerCase()]=1})});return KNOWN}
function badSpell(w){
  var out=[],m,re=/[aeiou]+/g,gr=[];
  function add(x){if(x&&x!==w&&x.length>=3&&out.indexOf(x)<0&&!knownSet()[x.toLowerCase()])out.push(x)}
  while((m=re.exec(w)))gr.push([m.index,m[0]]);
  gr.forEach(function(g){(VCF[g[1]]||[]).forEach(function(x){add(w.slice(0,g[0])+x+w.slice(g[0]+g[1].length))})});
  var dd=w.match(/([b-df-hj-np-tv-z])\1/);
  if(dd)add(w.replace(dd[0],dd[1]));
  else if(w.length>4){var k=r(1,w.length-3);if(CONS.test(w.charAt(k))&&w.charAt(k)!==w.charAt(k+1))add(w.slice(0,k+1)+w.charAt(k)+w.slice(k+1))}
  if(/e$/.test(w)&&w.length>3)add(w.slice(0,-1));else if(w.length<7&&/[aeiou][b-df-hj-np-tv-z]$/.test(w))add(w+"e");
  if(w.length>3){var i=r(1,w.length-3);add(w.slice(0,i)+w.charAt(i+1)+w.charAt(i)+w.slice(i+2))}
  [["tion","shun"],["sion","shun"],["ph","f"],["ight","ite"],["ck","k"],["ough","uff"],["ce","se"],["kn","n"],["wr","r"],["gh",""],["ous","us"],["able","ible"],["ible","able"],["ance","ence"],["ence","ance"],["ful","full"],["ss","s"],["ll","l"],["tch","ch"]].forEach(function(p){if(w.indexOf(p[0])>0||(p[0].length===2&&w.indexOf(p[0])===0&&p[0]==="kn")||(p[0]==="wr"&&w.indexOf("wr")===0))add(w.replace(p[0],p[1]))});
  if(out.length<3&&w.length>3){var j=r(1,w.length-2);add(w.slice(0,j)+w.slice(j+1));add(w.slice(0,j)+w.charAt(j)+w.charAt(j)+w.slice(j+1))}
  return shuf(out);
}
function clusterOf(w){
  var res=[],m,re=/[aeiou]+/g,dd=w.match(/([b-df-hj-np-tv-z])\1/);
  while((m=re.exec(w))){if(m[0].length<w.length&&VCF[m[0]]&&m.index>0)res.push({i:m.index,c:m[0],alts:VCF[m[0]]})}
  if(dd)res.push({i:dd.index,c:dd[0],alts:[dd[1],dd[1]==="s"?"ss":dd[1]+(dd[1]==="t"?"d":"s"),"ck"].filter(function(x){return x!==dd[0]})});
  return res;
}
var SPL_LISTS=[
["Spelling: short vowel words","cat hat map bat cap van sad ran fan jam bag tap mad can dad sit big pin lip hit dog hot pot mop top box fox cup bus run sun bug rug bed red pen net ten leg wet"],
["Spelling: blends (st, fr, bl)","stop frog flag clap trip swim snap plan drum grab blue crab skip spin glad plug clock truck brick sled stamp train black green sleep spoon crash flat grill track"],
["Spelling: sh, ch, th, wh","ship shop fish dish wish chin chip rich lunch much thin this bath math then whale wheel white when shell check chest thick thumb shark church cash path with which"],
["Spelling: silent e","make bike home cake time game line rope tube note five nine safe wave gate lake hope ride rode wire drive brake smoke stone flame shape snake plane slide prize"],
["Spelling: ai and ay","rain train mail wait paint tail snail brain chain stain play day stay tray say way away today spray delay gray birthday pay clay"],
["Spelling: ee and ea","tree feet jeep seed sleep green week speed wheel teeth seat leaf meat read team beach clean dream cream steam speak reach each heat beat easy season"],
["Spelling: oa, ow, oe","boat road soap coat toad goat load roast float throat snow slow grow show blow own yellow window follow below toe goes toast"],
["Spelling: ou, ow, oi, oy","house cloud mouse loud found round ground sound mouth south brown town down crown clown flower power tower coin oil boil point join boy toy enjoy royal voice noise spoil"],
["Spelling: oo, ew, ue","moon spoon food cool tool pool room roof boot zoom book look cook foot good wood stood blue glue true clue new grew flew chew drew few news"],
["Spelling: ar and or","car star jar farm barn shark park dark hard start market garden sharp horn fork corn storm short sport north born horse morning more store before order forest"],
["Spelling: er, ir, ur","her fern verb tiger water number winter paper letter finger bird shirt first dirt third circle fur burn turn nurse hurt church turtle purple return thirty"],
["Spelling: words ending in -ing","running jumping sitting making riding driving racing hoping swimming shopping stopping winning hitting digging baking using taking coming having writing skating chasing pushing pulling building fixing painting drilling"],
["Spelling: words ending in -ed","jumped played helped walked asked wanted looked needed stopped hopped dropped planned tripped raced hoped used liked moved tried cried carried studied worried fixed painted started washed packed"],
["Spelling: plurals with -s and -es","cars bikes trucks wheels tools boxes buses dishes watches brushes foxes glasses wrenches classes lunches churches crashes taxes passes patches benches"],
["Spelling: tricky plurals","babies flies cities puppies stories bodies families parties leaves wolves shelves knives lives thieves feet teeth children men mice geese people"],
["Spelling: words you see all the time","said was were they there where what when who want have give come some from your because again people friend would could should once only other before after every always"],
["Spelling: more everyday words","through thought though enough laugh laughed bought brought caught taught neighbor weight eight height group country young early learn heard whole whose great break minute beautiful special different"],
["Spelling: garage words","wheel brake hood trunk engine motor wrench pliers hammer ladder garage mechanic bumper fender gasoline battery tire radiator exhaust muffler dashboard steering headlight windshield transmission"],
["Spelling: silent letters","knife knee know knock knot write wrong wrist wrap wrench lamb climb thumb comb bomb listen castle whistle island hour honest ghost answer sword half calm walk talk chalk"],
["Spelling: words ending in -tion and -sion","action station motion nation vacation question section fraction direction collection invention education position addition subtraction multiplication decision television division explosion conclusion confusion expression permission transmission pollution competition production protection"],
["Spelling: soft c and g","city circle center cent face race price voice space police fence since giant gem gentle magic change orange page stage large danger energy engine bridge edge judge package"],
["Spelling: ph, gh, igh","phone photo graph phrase elephant dolphin alphabet laugh enough tough rough cough night light right fight flight bright tight sight weigh high straight caught"],
["Spelling: compound words","sunflower rainbow football cupcake toothbrush doorbell sailboat airplane bedroom butterfly popcorn snowman baseball starfish seashell windmill headlight motorcycle screwdriver backpack bookcase daylight keyboard moonlight pancake toolbox racecar doorknob bathtub birdhouse"],
["Spelling: un-, re-, dis-, mis-","unhappy unlock unsafe untie unfair undo rebuild reread refill replay reuse repaint preview prepay prefix preheat disagree dislike disappear dishonest disconnect misspell mistake misplace mislead misread misuse"],
["Spelling: -ful, -less, -ly, -ness, -ment","helpful careful painful useful powerful thankful colorful careless hopeless useless harmless endless quickly slowly safely loudly kindness darkness sadness illness movement payment enjoyment equipment shipment achievement"],
["Spelling: doubled letters","running stopping hitting swimming planned dropped shopped begged winner bigger hottest saddest funny bubble summer letter dinner happen rabbit button ladder mirror pillow yellow zipper traffic address accident tomorrow community"],
["Spelling: ie, igh, y sounds","high night light flight sight tight might fly try sky cry dry why my type style pie tie lie die field piece chief brief thief shield yield"],
["Spelling: three-part words","banana elephant bicycle computer tomato potato remember together important animal family favorite yesterday adventure chocolate dinosaur fantastic gasoline hospital mechanic battery electric passenger accident delivery direction engineer exercise vacation difficult"],
["Spelling: words people often misspell","because friend said people school again together different favorite beautiful tomorrow Wednesday February believe receive separate definitely necessary interesting restaurant library probably usually surprise government environment knowledge calendar answer"],
["Spelling: more tricky words","embarrass occasion success address thorough privilege guarantee immediately independent experience equipment temperature vegetable business schedule convenient disappear conscience recommend accommodate apparent argument basically beginning committee completely desperate disastrous familiar"],
["Spelling: racing and sports words","race racer track speed finish winner champion trophy driver stadium referee tournament practice team coach score goal helmet crash qualify accelerate competition podium victory athlete marathon gymnastics endurance"],
["Spelling: -able and -ible","comfortable reasonable valuable enjoyable reliable capable portable available adjustable breakable washable possible terrible horrible visible flexible incredible responsible sensible impossible edible legible invisible reversible accessible"],
["Spelling: -ous and -ious","famous nervous dangerous enormous jealous serious curious furious obvious mysterious delicious various previous anxious generous adventurous courageous humorous victorious ridiculous precious spacious glorious ambitious cautious"],
["Spelling: ie and ei","believe friend field piece chief brief thief niece shield yield receive ceiling neighbor weigh eight either neither seize protein foreign height weird science ancient fierce achieve pierce relief retrieve"],
["Spelling: -ance, -ence, -ant, -ent","importance distance balance insurance performance appearance ambulance entrance difference silence science patience evidence experience confidence absence audience excellent different important instant elegant pleasant student accident president intelligent independent innocent apparent"],
["Spelling: word parts (roots)","transport portable export import construct structure destruction instruct telephone television telescope automatic autograph thermometer thermal microphone symphony biology biography photograph geography aquarium aquatic hydrant inspect spectator predict dictionary describe manuscript"],
["Spelling: science and engine words","electricity gravity friction energy magnet circuit battery generator pressure engine piston cylinder combustion exhaust transmission suspension aerodynamic velocity acceleration momentum torque horsepower hydraulic voltage current conductor insulator element molecule experiment"],
["Spelling: very hard words","necessary separate rhythm library mischievous pronunciation vacuum parallel privilege conscience bureau exaggerate millennium silhouette questionnaire miscellaneous maintenance entrepreneur hierarchy occurrence perseverance surveillance acquaintance accommodate committee correspondence unnecessary"],
["Spelling: school words (grade 7 and 8)","analyze hypothesis evidence conclusion variable calculate estimate decimal fraction percentage perimeter diameter circumference parallel perpendicular equation geometry algebra symmetry probability democracy constitution civilization ancient continent climate environment population resource technology"],
["Spelling: champion challenge",""]
];
var SPL_ALL=[];SPL_LISTS.forEach(function(L,i){if(i>=28&&L[1])SPL_ALL=SPL_ALL.concat(L[1].split(" "))});
SPL_LISTS[39][1]=SPL_ALL.join(" ");
var PICW=[["bike","🚲"],["bus","🚌"],["car","🚗"],["tree","🌳"],["moon","🌙"],["star","⭐"],["ship","🚢"],["boat","⛵"],["fish","🐟"],["frog","🐸"],["duck","🦆"],["bird","🐦"],["cake","🎂"],["ring","💍"],["key","🔑"],["book","📖"],["clock","🕒"],["truck","🚚"],["train","🚆"],["plane","✈️"],["house","🏠"],["rain","🌧️"],["snow","❄️"],["sock","🧦"],["shoe","👟"],["drum","🥁"],["bell","🔔"],["apple","🍎"],["pizza","🍕"],["flag","🏁"],["robot","🤖"],["tent","⛺"],["wheel","🛞"],["hammer","🔨"],["wrench","🔧"],["gear","⚙️"],["fire","🔥"],["spoon","🥄"],["sun","☀️"],["hat","🎩"]];
def("W","Spelling: easy picture words",12,function(d){
  var e=pick(PICW),bad=badSpell(e[0]);if(bad.length<2)return null;
  return mk('How do you spell this?',V.emoji(e[1]),e[0],bad.slice(0,d>=2?3:2).map(function(x){return{h:x,e:"spell"}}),e[0]+' is spelled '+e[0].split("").join("-")+'.','Say each sound. Then pick the one that looks right.','sp00|'+e[0],d>=2?4:3);
});
SPL_LISTS.slice(1).forEach(function(L){
  var words=L[1].split(" ");
  def("W",L[0],14,function(d){
    var w,bad,tr=0;do{w=pick(words);bad=badSpell(w)}while(bad.length<2&&tr++<20);if(bad.length<2)return null;
    var cl=clusterOf(w);
    if(d===0&&cl.length){
      var c=pick(cl),alts=shuf(c.alts.filter(function(x){return x!==c.c&&!knownSet()[(w.slice(0,c.i)+x+w.slice(c.i+c.c.length)).toLowerCase()]})).slice(0,2);
      if(alts.length>=2)return mk('Which letters finish the word? <b style="font-size:1.5em">'+w.slice(0,c.i)+'__'+w.slice(c.i+c.c.length)+'</b>',"",c.c,alts.map(function(x){return{h:x,e:"spell"}}),w+' is spelled '+w+'.','Say the word slowly. Which letters fit?','sp0|'+w,3);
    }
    if(d<=2){
      var shown=bad[0],opts=bad.slice(1,d===2?4:3).map(function(x){return{h:x,e:"spell"}});
      return mk('This word is spelled wrong: <b style="font-size:1.4em">'+shown+'</b>. Which is the <b>right</b> spelling?',"",w,opts,'The right spelling is '+w+'.','Say the word out loud. Then picture how it looks.','sp1|'+w+'|'+shown,d===2?4:3);
    }
    var others=shuf(words.filter(function(x){return x!==w})).slice(0,3);if(others.length<3)return null;
    return mk('Three of these words are spelled right. Which one is spelled <b>wrong</b>?',"",bad[0],others.map(function(x){return{h:x,e:"spell"}}),bad[0]+' is wrong. The right spelling is '+w+'.','Check each word. Which one looks odd?','sp3|'+w,4);
  });
});

ERR("link","Mixes up which group a word belongs to","<b>Word groups:</b> ask what the words have in common (kind of animal, car part, tool, food). The odd one out is the word from a different group.");
/* ===== WORD LINKS (K): 24 levels - categories, odd one out, analogies ===== */
var KC={
 animals:["animals","dog cat horse cow pig sheep goat lion tiger bear rabbit fox wolf deer"],
 birds:["birds","eagle owl robin duck goose parrot hawk crow sparrow penguin swan"],
 sea:["sea animals","shark whale dolphin octopus crab seal turtle jellyfish"],
 insects:["insects","ant bee fly beetle moth wasp cricket ladybug"],
 fruits:["fruits","apple banana orange grape lemon peach pear cherry melon mango"],
 veggies:["vegetables","carrot potato onion corn pea bean pepper celery cabbage lettuce"],
 drinks:["drinks","milk juice water soda tea cocoa lemonade"],
 sports:["sports","soccer baseball hockey tennis golf boxing swimming football basketball"],
 gear:["sports gear","helmet bat glove racket puck net whistle jersey"],
 vehicles:["vehicles","car truck bus bike train plane boat ship van tractor helicopter motorcycle"],
 carparts:["car parts","wheel engine brake seat hood trunk bumper mirror horn tire"],
 tools:["tools","hammer wrench saw drill pliers screwdriver chisel shovel"],
 clothes:["clothes","shirt pants jacket socks hat shoes gloves coat sweater boots"],
 body:["body parts","arm leg head hand foot knee elbow shoulder neck finger"],
 weather:["weather","rain snow wind storm fog hail thunder sunshine"],
 colors:["colors","red blue green yellow purple pink brown black white gray"],
 shapes:["shapes","circle square triangle rectangle oval star diamond cube sphere cone"],
 school:["school things","pencil desk book notebook ruler eraser backpack"],
 kitchen:["kitchen things","spoon fork plate bowl cup pan pot oven stove"],
 rooms:["rooms","kitchen bedroom bathroom garage attic basement hallway"],
 music:["instruments","drum guitar piano violin trumpet flute harp"],
 jobs:["jobs","mechanic pilot doctor farmer builder driver chef firefighter"],
 planets:["planets","Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune"],
 feelings:["feelings","happy sad angry scared proud excited tired nervous"]
};
var KK=Object.keys(KC);KK.forEach(function(k){KC[k][1]=KC[k][1].split(" ")});
var KNEAR={fruits:"veggies",veggies:"fruits",animals:"birds",birds:"insects",sea:"animals",insects:"birds",sports:"gear",gear:"tools",vehicles:"carparts",carparts:"tools",tools:"kitchen",kitchen:"tools",body:"clothes",school:"tools",rooms:"kitchen",drinks:"kitchen"};
var KAN=[["Wheel is to car as wing is to…","airplane",["road","bird nest","water"]],["Hot is to cold as up is to…","down",["high","over","top"]],["Hand is to glove as foot is to…","shoe",["leg","toe","walk"]],["Bird is to nest as bee is to…","hive",["honey","flower","wing"]],["Pen is to write as knife is to…","cut",["eat","sharp","fork"]],["Fish is to swim as bird is to…","fly",["nest","feather","sing"]],["Driver is to car as pilot is to…","plane",["sky","wing","airport"]],["Hammer is to nail as screwdriver is to…","screw",["wood","tool","turn"]],["Teacher is to school as mechanic is to…","garage",["tool","car","oil"]],["Eye is to see as ear is to…","hear",["listen","sound","head"]],["Day is to night as summer is to…","winter",["sun","warm","spring"]],["Cow is to milk as chicken is to…","egg",["feather","farm","bird"]],["Finger is to hand as toe is to…","foot",["shoe","leg","nail"]],["Brake is to stop as gas pedal is to…","go",["car","fast","foot"]],["Book is to read as song is to…","listen",["sing","music","radio"]],["Tire is to car as boot is to…","shoe",["foot","walking","mud"]],["Sun is to day as moon is to…","night",["stars","sky","dark"]],["Key is to lock as password is to…","computer",["secret","letters","screen"]],["Engine is to car as heart is to…","body",["blood","beat","chest"]],["Gas is to car as food is to…","person",["plate","eat","kitchen"]],["Referee is to game as judge is to…","court",["law","trial","gavel"]],["Speed is to fast as weight is to…","heavy",["scale","light","pounds"]]];
var KKINDS=function(k){return k<6?["odd"]:(k<12?["odd","name"]:(k<18?["odd","name","fits"]:["odd","name","fits","analogy"]))};
function kw(k){return pick(KC[k][1])}
function ksample(k,n,not){var a=shuf(KC[k][1].filter(function(x){return not.indexOf(x)<0}));return a.slice(0,n)}
for(var kl=0;kl<24;kl++)(function(kl){
  var size=4+Math.floor(kl/6),start=(kl*2)%KK.length,pool=[],q;
  for(q=0;q<size;q++)pool.push(KK[(start+q)%KK.length]);
  var title="Word links: "+pool.slice(0,2).map(function(k){return KC[k][0]}).join(", ")+" and more";
  def("K",title,16,function(d){
    var kinds=KKINDS(kl),kind=pick(kinds);
    if(kind==="analogy"){var a=pick(KAN);return mk('<b>'+a[0]+'</b>',"",a[1],a[2].map(function(x){return{h:x,e:"link"}}),a[0].replace("…"," ")+a[1]+'.','Think about how the first two words go together.','kan|'+a[0],4)}
    var cat=pick(pool);
    if(kind==="odd"){
      var nc=(d>=2&&KNEAR[cat])?KNEAR[cat]:pick(KK.filter(function(x){return x!==cat&&x!==KNEAR[cat]}));
      var three=ksample(cat,3,[]),odd=kw(nc);if(three.indexOf(odd)>=0||three.length<3)return null;
      return mk('Which word does <b>not</b> belong with the others?',V.cards(shuf(three.concat([odd]))),odd,three.map(function(x){return{h:x,e:"link"}}),three.join(", ")+' are all '+KC[cat][0]+'. '+odd+' is '+(KC[nc][0].match(/^[aeiou]/)?'an':'a')+' '+KC[nc][0].replace(/s$/,"")+'.','Which one is from a different group?','kodd|'+three.join(",")+odd,4);
    }
    if(kind==="name"){
      var ws=ksample(cat,3,[]),wrong=shuf(KK.filter(function(x){return x!==cat&&x!==KNEAR[cat]})).slice(0,2);if(d>=2&&KNEAR[cat])wrong.unshift(KNEAR[cat]);
      return mk('These words are all kinds of…',V.cards(ws),KC[cat][0],wrong.slice(0,3).map(function(x){return{h:KC[x][0],e:"link"}}),ws.join(", ")+' are '+KC[cat][0]+'.','What group could you put them in?','kname|'+ws.join(",")+cat,4);
    }
    var three2=ksample(cat,4,[]),ans=three2.pop(),oth=shuf(KK.filter(function(x){return x!==cat})).slice(0,3).map(kw);
    if(d>=2&&KNEAR[cat])oth[0]=kw(KNEAR[cat]);
    return mk('Which word belongs <b>with</b> these?',V.cards(three2),ans,oth.map(function(x){return{h:x,e:"link"}}),ans+' is '+(KC[cat][0].match(/^[aeiou]/)?'an':'a')+' kind of '+KC[cat][0].replace(/s$/,"")+' too.','They are all in the same group.','kfit|'+three2.join(",")+ans,4);
  });
})(kl);

/* ===== VARIETY BOOSTERS: extra question formats layered on existing levels ===== */
function stepByTitle(s,t){var a=LE.STEPS[s];for(var i=0;i<a.length;i++)if(a[i].t===t)return a[i];throw new Error("no step "+t)}
function mixG(st,alt,p){var g0=st.g;st.g=function(d){if(Math.random()<(p||.5)){var it=alt(d);if(it)return it}return g0(d)}}
var BOYS=["Sam","Ben","Omar","Jay","Leo","Dev","Max","Eli","Noah","Ari","Jake","Sol"];
function whichOne(list,ki,wi,pf,tag,hintf){return function(d){var keys={};list.forEach(function(x){keys[x[ki]]=1});var k=pick(Object.keys(keys)),pos=list.filter(function(x){return String(x[ki])===String(k)}),neg=shuf(list.filter(function(x){return String(x[ki])!==String(k)})).slice(0,3);if(!pos.length||neg.length<3)return null;var c=pick(pos);
  return mk(pf(k),"",c[wi],neg.map(function(x){return{h:x[wi]}}),c[wi]+' '+(hintf?'':'has '+k+'.'),hintf?hintf(k):'Say each word slowly and listen for '+k+'.',tag+'|'+k+'|'+c[wi]+'|'+neg.map(function(x){return x[wi]}).sort().join(","),4)}}
function revWrap(st,extract,promptf,tag){var g0=st.g;return function(d){var pool=[],t=0;while(pool.length<4&&t++<40){var it=g0(d);if(!it)continue;var w=extract(it);if(!w)continue;var m=plain(it.o.filter(function(o){return o.ok})[0].h);if(pool.some(function(p){return p.w===w||p.m===m}))continue;pool.push({w:w,m:m})}
  if(pool.length<4)return null;var c=pool[0];return mk(promptf(c.m),"",c.w,pool.slice(1).map(function(p){return{h:p.w,e:"prefix"}}),c.w+' means '+c.m+'.','Take each word apart. Which part gives this meaning?',tag+'|'+c.w+'|'+pool.slice(1).map(function(p){return p.w}).sort().join(","),4)}}
/* phonics: which word has ... */
mixG(stepByTitle("L","Blends (st, bl, tr...)"),whichOne(BLD,1,0,function(k){return'Which word starts with the blend <b>'+k+'</b>?'},"bldw"));
mixG(stepByTitle("L","Digraphs (sh, ch, th, wh)"),whichOne(DIG,1,0,function(k){return'Which word has the <b>'+k+'</b> sound?'},"digw"));
mixG(stepByTitle("L","Vowel teams (ai, ee, oa...)"),whichOne(VT,1,0,function(k){return'Which word has the vowel team <b>'+k+'</b>?'},"vtw"));
mixG(stepByTitle("L","R-controlled vowels (ar, or, ir...)"),whichOne(RC,1,0,function(k){return'Which word has <b>'+k+'</b> in it?'},"rcw"));
mixG(stepByTitle("L","Counting syllables"),whichOne(SY,1,0,function(k){return'Which word has <b>'+k+'</b> syllable'+(k==="1"?'':'s')+'?'},"syw",function(){return'Clap each word. Count the beats.'}));
/* reversed meaning questions */
var bTag=function(it){var m=String(it.p).match(/<b>([^<]+)<\/b>/g);return m?plain(m[m.length-1]):null};
mixG(stepByTitle("L","Prefixes (un-, re-, dis-...)"),revWrap(stepByTitle("L","Prefixes (un-, re-, dis-...)"),bTag,function(m){return'Which word means “<b>'+m+'</b>”?'},"prew"));
mixG(stepByTitle("L","Suffixes (-ful, -less, -er, -ly...)"),revWrap(stepByTitle("L","Suffixes (-ful, -less, -er, -ly...)"),bTag,function(m){return'Which word means “<b>'+m+'</b>”?'},"sufw"));
mixG(stepByTitle("L","Word roots (tele, auto, port...)"),revWrap(stepByTitle("L","Word roots (tele, auto, port...)"),bTag,function(m){return'Which word means “<b>'+m+'</b>”?'},"rootw"));
mixG(stepByTitle("L","Figures of speech"),revWrap(stepByTitle("L","Figures of speech"),function(it){var m=plain(it.p).match(/^“([^”]+)”/);return m?"“"+m[1]+"”":null},function(m){return'Which saying means “<b>'+m+'</b>”?'},"figw"));
/* verb tense sentence builder */
var VERBS=[["fix","fixed","fixing","fixes","the bike"],["drive","drove","driving","drives","the truck"],["build","built","building","builds","a ramp"],["go","went","going","goes","to the shop"],["eat","ate","eating","eats","lunch"],["throw","threw","throwing","throws","the ball"],["ride","rode","riding","rides","his bike"],["write","wrote","writing","writes","a note"],["buy","bought","buying","buys","new tires"],["run","ran","running","runs","to the track"],["take","took","taking","takes","the bus"],["see","saw","seeing","sees","a race"],["make","made","making","makes","a sandwich"],["paint","painted","painting","paints","the fence"],["wash","washed","washing","washes","the car"],["play","played","playing","plays","soccer"],["jump","jumped","jumping","jumps","over the puddle"],["push","pushed","pushing","pushes","the cart"],["carry","carried","carrying","carries","the box"],["win","won","winning","wins","the race"],["bring","brought","bringing","brings","his tools"],["swim","swam","swimming","swims","in the lake"],["drink","drank","drinking","drinks","water"],["catch","caught","catching","catches","the ball"],["sing","sang","singing","sings","a song"]];
mixG(stepByTitle("L","Verb tenses (past and present)"),function(d){var v=pick(VERBS.slice(0,d<2?14:VERBS.length)),n=pick(BOYS),k=r(0,3);
  var stems=[["Yesterday, "+n+" ___ "+v[4]+".",1],["Right now, "+n+" is ___ "+v[4]+".",2],["Every day, "+n+" ___ "+v[4]+".",3],["Tomorrow, "+n+" will ___ "+v[4]+".",0]],st=stems[k],ans=v[st[1]];
  return mk(st[0],"",ans,[0,1,2,3].filter(function(i){return i!==st[1]&&v[i]!==ans}).map(function(i){return{h:v[i],e:"tense"}}),'“'+st[0].replace("___",ans)+'”','Look at the time word: yesterday, right now, every day, or tomorrow.','tnsg|'+v[0]+'|'+k+'|'+n,4)},.6);
/* adjectives and adverbs builder */
var ADJ2=[["quick","quickly"],["slow","slowly"],["careful","carefully"],["loud","loudly"],["quiet","quietly"],["safe","safely"],["easy","easily"],["happy","happily"],["neat","neatly"],["brave","bravely"],["smooth","smoothly"],["gentle","gently"],["proud","proudly"],["calm","calmly"],["angry","angrily"],["soft","softly"],["bad","badly"],["sudden","suddenly"]];
mixG(stepByTitle("L","Adjectives and adverbs"),function(d){var p=pick(ADJ2),n=pick(BOYS),adv=r(0,1)===1;
  var t=adv?pick([n+" drove the cart ___.",n+" fixed the wheel ___.","The engine ran ___.",n+" closed the hood ___.",n+" spoke ___ to the coach."]):pick([n+" is a ___ driver.","That was a ___ ride.","The ___ mechanic fixed it.",n+" gave a ___ answer."]);
  var ans=adv?p[1]:p[0];return mk(t+' <span class="meta">('+(adv?'how?':'describes a thing')+')</span>',"",ans,[{h:adv?p[0]:p[1],e:"tense"}],'“'+t.replace("___",ans)+'”',adv?'Telling HOW someone does something? Add -ly.':'Describing a person or thing? No -ly.','adjg|'+p[0]+'|'+t,2)},.6);
/* capitals builder */
var CITIES=["Detroit","Chicago","Lansing","Toledo","Cleveland","Grand Rapids","Ann Arbor","Flint"],DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Sunday"],MONTHS=["January","March","April","June","July","October","November","December"];
mixG(stepByTitle("L","Capitals and punctuation"),function(d){var a=pick(BOYS),b=pick(BOYS.filter(function(x){return x!==a})),c=pick(CITIES),dy=pick(DAYS),mo=pick(MONTHS);
  var right=pick([a+" and "+b+" went to "+c+" on "+dy+".",a+" visited "+c+" in "+mo+".","On "+dy+", "+a+" fixed the bike.",a+" has a race in "+c+" in "+mo+"."]);
  var low=function(s,w){return s.replace(w,w.toLowerCase())},W=[{h:right.charAt(0).toLowerCase()+right.slice(1),e:"caps"},{h:low(right,right.indexOf(c)>=0?c:dy),e:"caps"},{h:right.replace(/\.$/,""),e:"caps"},{h:low(right,right.indexOf(mo)>=0?mo:a),e:"caps"}].filter(function(w){return w.h!==right});
  return mk('Which sentence is written <b>correctly</b>?',"",right,W,'Names, places, days, and months start with capitals, and a sentence ends with a period.','Check the first letter, every name, and the end mark.','capg|'+right,4)},.5);
/* word order builder */
mixG(stepByTitle("L","Putting words in order"),function(d){var v=pick(VERBS),n=pick(BOYS),ws=(n+" "+v[3]+" "+v[4]).split(" "),right=ws.join(" ")+".",wrong=[],t=0;
  while(wrong.length<3&&t++<30){var c2=ws.slice(),i=r(0,c2.length-2),j=r(i+1,c2.length-1),tmp=c2[i];c2[i]=c2[j];c2[j]=tmp;var s=c2.join(" ");s=s.charAt(0).toUpperCase()+s.slice(1)+".";if(s!==right&&wrong.indexOf(s)<0)wrong.push(s)}
  return mk('Which sentence makes sense?',"",right,wrong,'The words are in the right order: '+right,'Read each one out loud. Which sounds right?','wog|'+right,4)},.5);
/* science & math picture choices */
mixG(stepByTitle("S","Simple circuits"),function(d){var good={batt:true,gap:false,sw:d>=2?"closed":null},bads=shuf([{batt:false,gap:false,sw:d>=2?"closed":null},{batt:true,gap:true,sw:d>=2?"closed":null},{batt:true,gap:false,sw:"open"}]);
  var box=function(o){return'<div style="width:150px">'+V.circuit(o)+'</div>'};return mk('Which bulb will <b>light up</b>?',"",box(good),bads.map(function(o){return{h:box(o),e:"circ"}}),'Only the complete loop with a battery and a closed switch lights up.','Look for the one with power and no breaks in the loop.','cirpick|'+d+'|'+bads.map(function(o){return JSON.stringify(o)}).join(""),4)},.45);
mixG(stepByTitle("S","Phases of the Moon"),function(d){var k=r(0,7),opts=shuf([1,2,3,4,5,6,7].map(function(x){return(k+x)%8})).slice(0,3),box=function(i){return'<div style="width:90px">'+V.moon(i)+'</div>'};
  if(r(0,1))return mk('What phase comes <b>just before</b> the <b>'+MN[k]+'</b>?',"",MN[(k+7)%8],[MN[(k+1)%8],MN[(k+4)%8],MN[(k+6)%8]].map(function(x){return{h:x,e:"sci"}}),'The order is: '+MN.join(", ")+'.','Say the phases in order, then go back one.','mnb|'+k,4);
  return mk('Which picture shows the <b>'+MN[k]+'</b>?',"",box(k),opts.map(function(i){return{h:box(i),e:"sci"}}),'That picture shows the '+MN[k]+'.','How much is lit? Is the lit part on the right (growing) or left (shrinking)?','mnpick|'+k+'|'+opts.sort().join(""),4)},.5);
var PLN=["Mercury","Venus","Earth","Mars","Jupiter","Saturn","Uranus","Neptune"],ORDN=["first","second","third","fourth","fifth","sixth","seventh","eighth"];
mixG(stepByTitle("S","The solar system"),function(d){var i=r(0,7),q=r(0,2);
  if(q===0&&i<7)return mk('Which planet comes <b>right after</b> '+PLN[i]+'?',"",PLN[i+1],shuf(PLN.filter(function(x,j){return j!==i+1&&j!==i})).slice(0,3),'The order is '+PLN.join(", ")+'.','Use the memory trick: My Very Easy Method Just Speeds Up Naming.','plna|'+i,4);
  if(q===1&&i>0)return mk('Which planet comes <b>just before</b> '+PLN[i]+'?',"",PLN[i-1],shuf(PLN.filter(function(x,j){return j!==i-1&&j!==i})).slice(0,3),'The order is '+PLN.join(", ")+'.','Use the memory trick, then go back one.','plnb|'+i,4);
  return mk('Which planet is the <b>'+ORDN[i]+'</b> from the Sun?',"",PLN[i],shuf(PLN.filter(function(x,j){return j!==i})).slice(0,3),PLN[i]+' is number '+(i+1)+'.','Count on your fingers with the memory trick.','plno|'+i,4)},.5);
mixG(stepByTitle("S","Hot, cold, and temperature"),function(d){var a=r(-10,40),b=r(-10,40),t=0;while(Math.abs(a-b)<(d<2?8:2)&&t++<20)b=r(-10,40);if(a===b)b=a+5;var hot=r(0,1)===1,ans=hot?Math.max(a,b):Math.min(a,b),fm=function(v){return(v<0?"−"+Math.abs(v):v)+"°C"};
  return mk('Which temperature is <b>'+(hot?'hotter':'colder')+'</b>?',"",fm(ans),[{h:fm(ans===a?b:a),e:"sci"}],fm(ans)+' is '+(hot?'hotter':'colder')+'.','Higher numbers are hotter. Numbers below zero are very cold.','tcmp|'+a+'|'+b+'|'+hot,2)},.45);
mixG(stepByTitle("M","Time: hours and half hours"),function(d){var h=r(1,12),mi=d===0?0:pick([0,30]),box=function(hh,mm){return'<div style="width:96px">'+V.clock(hh,mm)+'</div>'};
  var W=[[h%12+1,mi],[h,mi===0?30:0],[mi===0?6:(h===12?1:h),mi===0?(h*5)%60:0]].filter(function(x){return!(x[0]===h&&x[1]===mi)});
  return mk('Which clock shows <b>'+tstr(h,mi)+'</b>?',"",box(h,mi),W.map(function(x,i){return{h:box(x[0],x[1]),e:i===2?"hands":"hour"}}),'The short hand points to '+h+(mi?' (just past it) and the long hand points to 6.':' and the long hand points to 12.'),'Short hand = hour. Long hand = minutes.','clkpick|'+h+'|'+mi,4)},.45);
mixG(stepByTitle("L","Spelling short words (CVC)"),whichOne(CVC.map(function(x){return[x[1]+" "+x[0],x[0].charAt(1)]}),1,0,function(k){return'Which word has the short <b>'+k+'</b> sound?'},"cvcw",function(k){return'Say each word. Listen to the middle sound.'}));
mixG(stepByTitle("L","Plurals (more than one)"),function(d){var c=pick(PL),others=shuf(PL.filter(function(x){return x!==c})).slice(0,3);return mk('Which word means <b>more than one</b>?',"",c[1],others.map(function(x){return{h:x[0],e:"plural"}}),c[1]+' means more than one '+c[0]+'.','Look for the word that names more than one thing.','plw|'+c[1]+'|'+others.map(function(x){return x[0]}).sort().join(","),4)});
mixG(stepByTitle("L","Spelling tricky words"),function(d){var c=pick(SPL),others=shuf(SPL.filter(function(x){return x!==c})).slice(0,3),bad=pick(c[1]);return mk('Three words are spelled right. Which one is spelled <b>wrong</b>?',"",bad,others.map(function(x){return{h:x[0],e:"spell"}}),bad+' is wrong. It should be '+c[0]+'.','Check each word slowly, part by part.','splw|'+c[0]+'|'+others.map(function(x){return x[0]}).sort().join(","),4)});
mixG(stepByTitle("S","Gears"),function(d){var q=r(0,2);
  if(q===0){var ta=pick([8,10,12,15,16,20,24,30]),tb=pick([8,10,12,15,16,20,24,30].filter(function(x){return x!==ta})),fast=ta<tb?"A":"B";
    return mk('Gear A has <b>'+ta+' teeth</b>. Gear B has <b>'+tb+' teeth</b>. They touch. Which one spins <b>faster</b>?',V.gears(ta<tb?10:16,ta<tb?18:10,"cw"),'Gear '+fast+' ('+(fast==="A"?ta:tb)+' teeth)',[{h:'Gear '+(fast==="A"?"B":"A")+' ('+(fast==="A"?tb:ta)+' teeth)',e:"gearr"},{h:"They spin at the same speed",e:"gearr"}],'The gear with fewer teeth spins faster.','Fewer teeth means it has to go around more times.','gfast|'+ta+'|'+tb,3)}
  if(q===1){var n=r(3,8),cw=Math.ceil(n/2);return mk('<b>'+n+' gears</b> are in a row, each touching the next. Gear 1 turns clockwise. How many of the '+n+' gears turn <b>clockwise</b>?',"",String(cw),[String(n),String(n-cw===cw?cw+1:n-cw),String(1)].filter(function(x){return x!==String(cw)}).map(function(x){return{h:x,e:"gearr"}}),'Gears 1, 3, 5… turn clockwise. That is '+cw+' of the '+n+'.','Every other gear turns the same way as gear 1.','gchain|'+n,4)}
  var ta2=pick([10,12,15,20]),m=pick([2,3,4]),tb2=ta2*m,turnsB=r(1,5),turnsA=turnsB*m;
  return mk('Gear A ('+ta2+' teeth) drives gear B ('+tb2+' teeth). Gear B turns <b>'+turnsB+'</b> time'+(turnsB>1?'s':'')+'. How many times did gear A turn?',"",String(turnsA),[{h:String(turnsB),e:"gearr"},{h:String(turnsA+m),e:"gearr"},{h:String(Math.max(1,turnsA-m)),e:"gearr"}].filter(function(x){return x.h!==String(turnsA)}),'A is '+m+' times smaller, so it turns '+m+' times as much: '+turnsA+'.','The small gear must turn more times to keep up with the big one.','gturns|'+ta2+'|'+tb2+'|'+turnsB,4)},.6);

/* ===== AGE-APPROPRIATE (GRADES 6-8) REPLACEMENTS AND ADDITIONS ===== */
function retitle(s,oldT,newT,g){var st=stepByTitle(s,oldT);st.t=newT;if(g)st.g=g;return st}
/* L01: sounds and tricky spellings */
var SNDG={f:{t:["phone","photo","physical","pharmacy","trophy"],ok:["fuel","fast","fender","finish","football"],trap:["pilot","panel","plug","pump"]},n:{t:["knife","knot","knee","knuckle","knock"],ok:["nail","net","number","north","nickel"],trap:["kick","kit","key","kettle"]},r:{t:["wrench","wrist","wreck","wrong","wrap"],ok:["radio","race","rocket","rubber","rescue"],trap:["wall","wagon","window","wheel"]},s:{t:["city","cent","cycle","cell","circle"],ok:["signal","sport","safety","seven","sunset"],trap:["cable","coach","cup","camera"]},j:{t:["gym","giant","gem","gentle","germ"],ok:["jacket","jump","judge","jet","jersey"],trap:["gas","gate","goal","guitar"]},k:{t:["chorus","chrome","chemical","character"],ok:["kit","kick","cable","coach","kayak"],trap:["chain","chip","check","chair"]},sh:{t:["chef","chute","chandelier"],ok:["shield","shift","ship","shop","shoulder"],trap:["chain","chip","cheese","church"]}};
retitle("L","Beginning sounds","Sounds and tricky spellings (ph, kn, wr, soft c and g)",function(d){
  var keys=Object.keys(SNDG),k=pick(keys),G=SNDG[k],t=pick(G.t),ans=pick(G.ok),oth=pick(keys.filter(function(x){return x!==k})),W=shuf(G.trap).slice(0,2).map(function(x){return{h:x,e:"bd"}}).concat([{h:pick(SNDG[oth].ok)}]);
  return mk('Which word starts with the same <b>sound</b> as <b>'+t+'</b>?',"",ans,W,t+' starts with the /'+k+'/ sound, like '+ans+'. Some letters are silent or make a different sound.','Say the word out loud. Listen to the first sound, not the first letter.','snd|'+t+'|'+ans+'|'+W.map(function(x){return x.h}).sort().join(","),4)});
/* L02: long and short vowels */
var VOW={"short a":["track","gas","hand","flag","crash","map","plan","lap"],"long a":["race","brake","plate","chain","frame","safe","gate","trade"],"short i":["kit","lift","trim","chip","fix","grip","spin","drill"],"long i":["drive","tire","bike","line","ride","slide","time","wire"],"short o":["lock","shop","stop","knob","rock","job","spot","clock"],"long o":["road","chrome","code","smoke","stone","hose","phone","coast"],"short u":["bus","jump","truck","hub","plug","rust","pump","cut"],"long u":["tube","fuel","huge","cube","rule","use","mute","cute"]};
var VEX={"short a":"track","long a":"race","short i":"kit","long i":"drive","short o":"lock","long o":"road","short u":"bus","long u":"tube"};
retitle("L","Spelling short words (CVC)","Long and short vowel sounds",function(d){
  var keys=Object.keys(VOW),k=pick(keys),pair=k.indexOf("short")===0?k.replace("short","long"):k.replace("long","short"),ex=pick(VOW[k].filter(function(w){return w!==VEX[k]})),W=shuf(VOW[pair]).slice(0,2).map(function(x){return{h:x,e:"vowel"}}).concat([{h:pick(VOW[pick(keys.filter(function(x){return x!==k&&x!==pair}))])}]);
  return mk('Which word has the <b>'+k+'</b> sound, like in <b>'+VEX[k]+'</b>?',"",ex,W,ex+' has the '+k+' sound.','Long vowels say their own name. Short vowels do not. A silent e or two vowels together often make a long sound.','vow|'+k+'|'+ex+'|'+W.map(function(x){return x.h}).sort().join(","),4)});
/* L03: syllable splitting */
var SYLW=["mo-tor-cy-cle","trans-mis-sion","bas-ket-ball","com-pu-ter","me-chan-ic","bat-ter-y","en-gi-neer","cham-pi-on-ship","dan-ger-ous","im-por-tant","e-lec-tric","re-mem-ber","un-der-stand","hel-i-cop-ter","gas-o-line","sig-nal","prac-tice","prob-lem","fan-tas-tic","to-mor-row","ad-ven-ture","hos-pi-tal","Sep-tem-ber","va-ca-tion","di-rec-tion","to-geth-er","char-ac-ter","mag-net-ic","ra-di-a-tor","in-ter-sec-tion","high-way","ac-ci-dent"];
retitle("L","Rhyming words","Breaking long words into syllables",function(d){
  var right=pick(SYLW),word=right.replace(/-/g,""),parts=right.split("-"),W=[],t=0;
  while(W.length<3&&t++<40){var p=parts.slice(),i=r(0,p.length-2),mv=r(0,1);if(mv&&p[i].length>1){p[i+1]=p[i].slice(-1)+p[i+1];p[i]=p[i].slice(0,-1)}else if(p[i+1].length>1){p[i]=p[i]+p[i+1].charAt(0);p[i+1]=p[i+1].slice(1)}else continue;if(r(0,3)===0&&p.length>2){p[i]=p[i]+p[i+1];p.splice(i+1,1)}var w=p.join("-");if(w!==right&&W.indexOf(w)<0)W.push(w)}
  return mk('Which is the right way to split <b>'+word+'</b> into syllables?',"",right,W.map(function(x){return{h:x,e:"vowel"}}),word+' = '+right+' ('+parts.length+' syllables).','Clap the word. Each clap is one syllable. Each part needs a vowel sound.','sylsp|'+word+'|'+W.sort().join(","),4)});
/* L04: commonly confused words (replaces sight words) */
var CONF2=[["The coach will ___ your apology.","accept",["except"]],["Everyone passed the test ___ Jordan.","except",["accept"]],["Loud music can ___ your hearing.","affect",["effect"]],["The new rule had a big ___ on the team.","effect",["affect"]],["My truck is faster ___ yours.","than",["then"]],["Finish your work, and ___ we can go.","then",["than"]],["Don't ___ your keys again.","lose",["loose"]],["This bolt is ___. Tighten it.","loose",["lose"]],["The library is very ___.","quiet",["quite"]],["That ramp is ___ steep.","quite",["quiet"]],["Take a deep ___ before the free throw.","breath",["breathe"]],["It is hard to ___ in thick smoke.","breathe",["breath"]],["My uncle gave me good ___ about buying a car.","advice",["advise"]],["I ___ you to wear safety glasses.","advise",["advice"]],["Yesterday he ___ the blue team.","chose",["choose"]],["You can ___ any seat you want.","choose",["chose"]],["We had ice cream for ___.","dessert",["desert"]],["Cactuses grow in the ___.","desert",["dessert"]],["There are ___ cars in the lot today.","fewer",["less"]],["There is ___ traffic on Sunday.","less",["fewer"]],["Last season he ___ the team in scoring.","led",["lead"]],["Old paint can contain ___, a toxic metal.","lead",["led"]],["He was ___ after the fall and could still talk.","conscious",["conscience"]],["His ___ told him to return the wallet.","conscience",["conscious"]],["___ are my gloves?","Where",["Were","We're"]],["They ___ late to practice yesterday.","were",["where","we're"]],["___ almost done with the engine.","We're",["Were","Where"]],["Turn the music down so I can ___.","concentrate",["concentration"]],["The ___ of the car was dented.","rear",["rare"]],["Steaks cooked ___ are pink inside.","rare",["rear"]],["Please ___ the trash can by the door.","set",["sit"]],["Find a chair and ___ down.","sit",["set"]]];
retitle("L","Sight words","Commonly confused words",bankGen(CONF2.map(function(x){return[x[0],x[1],x[2],'The right word is '+x[1]+'.','Read the whole sentence. Which word makes sense here?']}),"conf2",{err:"homo"}));
/* L23: sound-alike words for older students */
var HOM2=[["The car would not stop because the ___ pads were worn out.","brake",["break"]],["Let's take a ___ after this lap.","break",["brake"]],["___ going to the game after school.","They're",["There","Their"]],["The players left ___ bags in the locker room.","their",["there","they're"]],["Park the truck over ___.","there",["their","they're"]],["Check the ___ before the hike.","weather",["whether"]],["I don't know ___ the store is open.","whether",["weather"]],["The ___ called a meeting for all students.","principal",["principle"]],["Honesty is an important ___.","principle",["principal"]],["The building ___ was muddy after the rain.","site",["sight","cite"]],["The finish line finally came into ___.","sight",["site","cite"]],["He ___ the ball to second base.","threw",["through"]],["We drove ___ the tunnel.","through",["threw"]],["The car drove right ___ the school.","past",["passed"]],["He ___ his driving test on the first try.","passed",["past"]],["___ jacket is this?","Whose",["Who's"]],["___ ready for the race?","Who's",["Whose"]],["The team won ___ first game.","its",["it's"]],["___ time to go.","It's",["Its"]],["Is this ___ phone?","your",["you're"]],["___ next in line.","You're",["Your"]],["The quiz was ___ hard for me.","too",["to","two"]],["The race is ___ laps long.","two",["too","to"]],["The thief tried to ___ a bike.","steal",["steel"]],["The bridge is made of ___.","steel",["steal"]],["Don't ___ water.","waste",["waist"]],["The belt goes around your ___.","waist",["waste"]],["I was ___ during the long movie.","bored",["board"]],["Write the answer on the ___.","board",["bored"]],["The golf ___ has 18 holes.","course",["coarse"]],["Sandpaper feels ___.","coarse",["course"]],["Students are ___ to use calculators.","allowed",["aloud"]],["Read the poem ___.","aloud",["allowed"]],["The cut on his hand will ___ soon.","heal",["heel"]],["The bus ___ is two dollars.","fare",["fair"]],["It's not ___ to cheat.","fair",["fare"]],["He couldn't ___ the coach over the crowd.","hear",["here"]]];
retitle("L","Words that sound alike","Words that sound alike",bankGen(HOM2.map(function(x){return[x[0],x[1],x[2],x[1]+' is the right word here.','Think about what the sentence means, not how the word sounds.']}),"hom2",{err:"homo"}));
/* L24, L25, L26: more teen content */
var CTX2=[["Rain was <b>inevitable</b>; dark clouds had covered the sky all morning.","certain to happen",["impossible","unlikely","quiet"]],["Flip phones are almost <b>obsolete</b>; hardly anyone uses them now.","out of date",["brand new","very costly","broken"]],["The directions were <b>ambiguous</b>, so half the class went the wrong way.","unclear",["very clear","short","funny"]],["Gasoline is <b>hazardous</b>, so keep it away from flames.","dangerous",["cheap","sticky","safe"]],["The garage is <b>adjacent</b> to the kitchen; you walk right in.","right next to",["far from","under","above"]],["Our team won five <b>consecutive</b> games, one after another.","in a row",["lost","separate","random"]],["Without paint, the wood began to <b>deteriorate</b> and rot.","get worse",["improve","grow","shine"]],["Marcus was <b>diligent</b>; he studied every single night.","hard-working",["lazy","sleepy","forgetful"]],["The new driver was a <b>novice</b> who had never been on a highway.","beginner",["expert","coach","judge"]],["The <b>veteran</b> mechanic had fixed cars for thirty years.","very experienced",["brand new","nervous","young"]],["The sign said running is <b>prohibited</b> near the pool.","not allowed",["required","fun","encouraged"]],["The two classes will <b>collaborate</b> on one big project.","work together",["compete","argue","quit"]],["The new engine is more <b>efficient</b>; it uses less gas to go farther.","wastes less",["louder","older","slower"]],["We have <b>sufficient</b> water for the trip, so no need to buy more.","enough",["too little","dirty","frozen"]],["The road closure is <b>temporary</b>; it reopens Monday.","for a short time",["forever","dangerous","new"]],["The scar is <b>permanent</b>; it will never go away.","lasting forever",["short-lived","painful","small"]],["The goalie was <b>vulnerable</b> when he left the net empty.","open to attack",["protected","tired","proud"]],["A <b>versatile</b> player can play almost any position.","able to do many things",["slow","good at only one thing","injured"]],["Insurance will <b>compensate</b> him for the damage by paying for repairs.","pay back",["punish","ignore","blame"]],["Is it <b>feasible</b> to finish by Friday, or is that impossible?","possible",["boring","expensive","forbidden"]],["His diet was <b>deficient</b> in vitamins, so the doctor gave him pills.","lacking",["full of","careful","sweet"]],["The store's <b>revenue</b>, the money it took in, doubled this year.","income",["rent","workers","debt"]],["Press the pedal to <b>accelerate</b> and pass the truck.","speed up",["slow down","stop","turn"]],["Firefighters <b>evacuated</b> the building, getting everyone out safely.","emptied of people",["painted","locked","rebuilt"]],["The witness gave a <b>vague</b> description, so police couldn't find the car.","not detailed",["exact","loud","false"]]];
retitle("L","Vocabulary clues in sentences","Vocabulary clues in sentences",bankGen(CTX.concat(CTX2).map(function(x){return['What does the bold word mean? '+x[0],x[1],x[2],"Look at the clue words around it.","Reread the sentence. The clues are right there."]}),"ctx2",{err:"detail"}));
var MAIN2=[["Before a big game, top athletes sleep at least eight hours. Sleep helps muscles repair and keeps reaction time sharp. Tired players make more mistakes.","Sleep helps athletes perform better.",["Games are exciting.","Muscles are strong.","Players make mistakes."]],["Changing a car's oil on time protects the engine. Old oil gets thick and dirty, so parts rub and wear out. Fresh oil keeps everything moving smoothly.","Changing oil on time protects an engine.",["Oil is thick.","Engines have parts.","Cars need gas."]],["Many jobs that pay well do not require college. Electricians, welders, and mechanics learn through training programs and apprenticeships. These trades are in high demand.","Skilled trades can be good careers without college.",["Welders use metal.","College is expensive.","Electricians fix wires."]],["The Wright brothers ran a bicycle shop before they built airplanes. Their skill with gears, chains, and light frames helped them design the first powered plane in 1903.","Bike-building skills helped the Wright brothers build an airplane.",["Bicycles have chains.","Planes fly high.","1903 was long ago."]],["Looking at a phone for five seconds at highway speed is like driving the length of a football field blindfolded. That is why texting while driving is illegal in most states.","Using a phone while driving is very dangerous.",["Football fields are long.","Highways are fast.","Phones are popular."]],["Electric cars are getting more common. Battery prices have dropped, charging stations are spreading, and cars now go farther on one charge.","Electric cars are becoming more practical.",["Batteries are heavy.","Charging takes time.","Cars are expensive."]],["Lightning is hotter than the surface of the Sun. A bolt heats the air so fast that the air bursts outward, which makes the sound we call thunder.","Lightning is extremely hot and causes thunder.",["The Sun is hot.","Storms are loud.","Air is invisible."]],["Practicing a little every day works better than cramming. The brain needs time to store new skills. Short, steady practice builds strong memory.","Steady daily practice helps you learn best.",["Cramming is fun.","The brain is big.","Memory is important."]],["Michigan is known as the car capital of the world. Henry Ford built factories in the Detroit area, and major car companies still have their headquarters there.","Michigan has a long history in the car industry.",["Detroit is a big city.","Henry Ford was rich.","Factories are loud."]],["Bridges must handle heavy loads, strong wind, and changing temperatures. Engineers test models and use strong materials like steel so bridges stay safe for decades.","Engineers design bridges to stay safe under stress.",["Steel is strong.","Wind can be strong.","Models are small."]]];
retitle("L","Reading: the main idea","Reading: the main idea",bankGen(MAIN.concat(MAIN2).map(function(x){return['Read the paragraph. What is the <b>main idea</b>? <div class="qpar">'+x[0]+'</div>',x[1],x[2],"The main idea covers the whole paragraph.","Ask: what is the whole paragraph about?"]}),"main2",{err:"mainidea"}));
var INF2=[["The scoreboard read 3–2. The fans in red were silent and heading for the exits. Which team probably lost?","The red team",["The other team","Nobody lost","Both teams"]],["Jalen's phone buzzed nonstop after the game, and he kept smiling at the messages. What probably happened?","He played well and people were congratulating him",["He lost his phone","He was in trouble","The game was canceled"]],["The engine clicked but would not crank, and the headlights were very dim. What is the likely problem?","A weak battery",["No gas","A flat tire","Too much oil"]],["Andre looked at the menu for a long time, then ordered the cheapest thing. What can you tell?","He was trying to save money",["He was not hungry","He loves salads","The food was bad"]],["The bus driver kept checking the clock and drove faster than usual. Why?","The bus was running late",["He was bored","The bus was early","It was a holiday"]],["There was sawdust on Mike's shirt and a pencil behind his ear. What was he doing?","Building something out of wood",["Swimming","Baking bread","Sleeping"]],["The coach blew the whistle and pointed to the bench. The player walked off, shaking his head. What happened?","The player was taken out of the game",["The player scored","The game ended","The coach got hurt"]],["Every seat in the gym was full, and people stood along the walls. What does this tell you?","Lots of people wanted to see the event",["Nobody cared","It was canceled","It was a small practice"]],["The tire pressure light came on, and the car pulled to the right. What should the driver check?","The right tire's air pressure",["The radio","The wipers","The left headlight"]],["Eli's backpack was soaked, and his shoes squeaked as he walked into class. What was the weather like?","Rainy",["Sunny","Dry and snowy","Hot and calm"]],["The new student ate lunch alone and kept his eyes on his tray. How did he probably feel?","Lonely or nervous",["Excited","Angry at the food","Proud"]],["The store sign said, “Back in 10 minutes.” The lights were on, but the door was locked. Where was the worker?","Out for a short time",["Closed for good","Asleep inside","On vacation"]],["The phone screen was cracked, and its case was lying in the parking lot. What probably happened?","The phone was dropped",["It was brand new","It was charging","It was in a store"]],["Smoke came from under the hood, and the temperature gauge was in the red. What is the problem?","The engine is overheating",["The tires are low","The radio is broken","The car is out of gas"]],["Daniel set three alarms and laid out his clothes the night before. What can you tell about the next day?","Something important was happening",["He had nothing to do","He planned to sleep in","It was a holiday"]]];
retitle("L","Reading: figuring things out","Reading: figuring things out",bankGen(INF.concat(INF2).map(function(x){return[x[0],x[1],x[2],"The clues in the story lead to this answer.","Use the clues, plus what you already know."]}),"inf2",{err:"infer"}));
/* W01: everyday words (no pictures) */
var EVW="ticket jacket phone wallet helmet hockey pocket rocket gadget budget fridge bridge lunch wrench truck coach match switch garage battery muscle laptop charger sneakers basketball hammer weekend".split(" ");
retitle("W","Spelling: easy picture words","Spelling: everyday words",function(d){
  var w,bad,tr=0;do{w=pick(EVW);bad=badSpell(w)}while(bad.length<2&&tr++<20);if(bad.length<2)return null;
  if(d>=2){var oth=shuf(EVW.filter(function(x){return x!==w})).slice(0,3);return mk('Three of these words are spelled right. Which one is spelled <b>wrong</b>?',"",bad[0],oth.map(function(x){return{h:x,e:"spell"}}),bad[0]+' is wrong. It should be '+w+'.','Check each word slowly, part by part.','evw3|'+w+'|'+oth.sort().join(","),4)}
  return mk('This word is spelled wrong: <b style="font-size:1.4em">'+bad[0]+'</b>. Which is the <b>right</b> spelling?',"",w,bad.slice(1,d===1?4:3).map(function(x){return{h:x,e:"spell"}}),'The right spelling is '+w+'.','Say the word out loud. Then picture how it looks.','evw|'+w+'|'+bad[0],d===1?4:3)});
/* S07: electric circuits at grade 8 level */
function symSvg(k){var s='<svg viewBox="0 0 160 80" width="100%" style="max-width:220px" role="img" aria-label="circuit symbol"><g stroke="#eef3f7" stroke-width="4" fill="none" stroke-linecap="round">';
  if(k==="battery")s+='<path d="M10 40H66M94 40H150"/><path d="M66 18V62" stroke-width="5"/><path d="M80 28V52" stroke-width="9"/><path d="M94 18V62" stroke-width="5"/><path d="M80 28V52" stroke="none"/>';
  if(k==="cell")s+='<path d="M10 40H72M88 40H150"/><path d="M72 16V64" stroke-width="5"/><path d="M88 28V52" stroke-width="10"/>';
  if(k==="resistor")s+='<path d="M10 40H40L48 24L60 56L72 24L84 56L96 24L108 56L116 40H150"/>';
  if(k==="lamp")s+='<path d="M10 40H56M104 40H150"/><circle cx="80" cy="40" r="24"/><path d="M63 23L97 57M97 23L63 57"/>';
  if(k==="switch")s+='<path d="M10 40H56M104 40H150"/><circle cx="58" cy="40" r="4" fill="#eef3f7"/><circle cx="102" cy="40" r="4" fill="#eef3f7"/><path d="M58 40L98 18"/>';
  if(k==="fuse")s+='<path d="M10 40H150"/><rect x="50" y="28" width="60" height="24" rx="4"/>';
  return s+'</g></svg>'}
var SYMN={battery:"battery (several cells)",cell:"single cell",resistor:"resistor",lamp:"lamp (light bulb)",switch:"open switch",fuse:"fuse"};
var CIRQ=[["A circuit with a break in it is called…","an open circuit",["a closed circuit","a short circuit","a series circuit"]],["When a wire connects a battery's two ends with almost no resistance, it causes…","a short circuit",["an open circuit","a parallel circuit","a dim bulb"]],["Electric current is measured in…","amps (A)",["volts (V)","ohms (Ω)","watts (W)"]],["Voltage, the push that moves current, is measured in…","volts (V)",["amps (A)","ohms (Ω)","meters"]],["Resistance is measured in…","ohms (Ω)",["volts (V)","amps (A)","watts (W)"]],["What does a fuse do?","breaks the circuit if the current gets too high",["makes the current bigger","stores electricity","makes light"]],["Most car batteries are about…","12 volts",["1.5 volts","120 volts","1,000 volts"]],["While a car's engine runs, the battery is recharged by the…","alternator",["radiator","muffler","spark plugs"]],["A multimeter is a tool that measures…","volts, amps, and ohms",["tire pressure","oil level","engine speed"]],["If resistance goes up and voltage stays the same, the current…","goes down",["goes up","stays the same","doubles"]],["Putting batteries end to end in series makes the total voltage…","higher",["lower","zero","the same"]],["The best material for the inside of a wire is…","copper",["rubber","glass","plastic"]],["In a series circuit, the current through each part is…","the same",["different in every part","zero","always doubled"]],["In a parallel circuit, each branch gets…","the same voltage",["no voltage","half the current","no current"]],["A circuit breaker in a house is like a fuse that can be…","reset",["eaten","painted","charged"]]];
var OLD_S07=stepByTitle("S","Simple circuits").g;
retitle("S","Simple circuits","Electric circuits (volts, amps, ohms)",function(d){
  var f=r(0,9);
  if(d===0&&f<4)return OLD_S07(d);
  if(f<3){var keys=Object.keys(SYMN),k=pick(keys);return mk('What does this circuit symbol stand for?','<div style="background:#13181d;border-radius:12px;padding:10px;display:flex;justify-content:center">'+symSvg(k)+'</div>',SYMN[k],shuf(keys.filter(function(x){return x!==k})).slice(0,3).map(function(x){return{h:SYMN[x],e:"circ"}}),'That is the symbol for a '+SYMN[k]+'.','Lamp = circle with an X. Resistor = zigzag. Cell = one long and one short line.','sym|'+k,4)}
  if(f<5||d===0){var q=pick(CIRQ.slice(0,d<2?12:CIRQ.length));return mk(q[0],"",q[1],q[2].map(function(x){return{h:x,e:"circ"}}),q[1]+'.','','cirq|'+q[0],4)}
  var I=r(1,d<2?4:8),R=pick(d<2?[2,3,4,5,6]:[2,3,4,5,6,8,10,12,15,20]),VV=I*R,form=pick(d<2?["I"]:["I","V","R","ser","par","P"]);
  var u=function(v,un){return v+" "+un};
  if(form==="I")return mk('A <b>'+VV+'-volt</b> battery is connected to a <b>'+R+'-ohm</b> resistor. How much current flows? (I = V ÷ R)',V.big('I = '+VV+' ÷ '+R),u(I,"A"),[{h:u(VV*R,"A"),e:"circ"},{h:u(VV+R,"A"),e:"circ"},{h:u(I+1,"A")}],'I = V ÷ R = '+VV+' ÷ '+R+' = '+I+' amps.','Ohm\'s Law: current = voltage ÷ resistance.','ohmI|'+VV+'|'+R);
  if(form==="V")return mk('<b>'+I+' amps</b> flow through a <b>'+R+'-ohm</b> resistor. What is the voltage? (V = I × R)',V.big('V = '+I+' × '+R),u(VV,"V"),[{h:u(I+R,"V"),e:"circ"},{h:u(Math.max(1,Math.round(R/I)),"V"),e:"circ"},{h:u(VV+I,"V")}],'VV = I × R = '+I+' × '+R+' = '+VV+' volts.','Ohm\'s Law: voltage = current × resistance.','ohmV|'+I+'|'+R);
  if(form==="R")return mk('A <b>'+VV+'-volt</b> battery pushes <b>'+I+' amps</b> through a part. What is its resistance? (R = V ÷ I)',V.big('R = '+VV+' ÷ '+I),u(R,"Ω"),[{h:u(VV*I,"Ω"),e:"circ"},{h:u(VV+I,"Ω"),e:"circ"},{h:u(R+2,"Ω")}],'R = V ÷ I = '+VV+' ÷ '+I+' = '+R+' ohms.','Ohm\'s Law: resistance = voltage ÷ current.','ohmR|'+VV+'|'+I);
  if(form==="ser"){var a=pick([2,3,4,5,6,8,10]),b=pick([2,3,4,5,6,8,10]),c3=r(0,1)?pick([1,2,3,4,5]):0,tot=a+b+c3;return mk('Resistors of <b>'+a+' Ω</b>, <b>'+b+' Ω</b>'+(c3?', and <b>'+c3+' Ω</b>':'')+' are wired in <b>series</b>. What is the total resistance?',"",u(tot,"Ω"),[{h:u(a*b,"Ω"),e:"circ"},{h:u(Math.max(1,Math.round(a*b/(a+b))),"Ω"),e:"circ"},{h:u(tot+2,"Ω")}],'In series, add them up: '+tot+' Ω.','Series = one path, so the resistances add together.','ser|'+a+'|'+b+'|'+c3)}
  if(form==="par"){var rr0=pick([4,6,8,10,12,20,30]),nn=pick([2,3]);while(rr0%nn)rr0+=1;return mk('<b>'+nn+'</b> identical <b>'+rr0+' Ω</b> resistors are wired in <b>parallel</b>. What is the total resistance?',"",u(rr0/nn,"Ω"),[{h:u(rr0*nn,"Ω"),e:"circ"},{h:u(rr0,"Ω"),e:"circ"},{h:u(rr0+nn,"Ω")}],'Identical resistors in parallel: '+rr0+' ÷ '+nn+' = '+(rr0/nn)+' Ω. More paths means less resistance.','Parallel gives current more paths, so total resistance goes DOWN.','par|'+rr0+'|'+nn)}
  var Vp=pick([6,9,12,24]),Ip=r(1,5);return mk('A <b>'+Vp+'-volt</b> device draws <b>'+Ip+' amps</b>. How much power does it use? (P = V × I)',V.big('P = '+Vp+' × '+Ip),u(Vp*Ip,"W"),[{h:u(Vp+Ip,"W"),e:"circ"},{h:u(Math.max(1,Math.round(Vp/Ip)),"W"),e:"circ"},{h:u(Vp*Ip+Vp,"W")}],'P = V × I = '+Vp+' × '+Ip+' = '+(Vp*Ip)+' watts.','Power (watts) = volts × amps.','pow|'+Vp+'|'+Ip);
});

/* ===== SCIENCE MINI-LESSONS (shown before questions) + level hints ===== */
LE.STEPLESSON={
S01:{t:"Living or not living?",e:"🐶 🌳 ⚽ 🚗",h:"<b>Living things</b> grow, need food, water, and air, and can make more of their own kind (babies or seeds). A dog and a tree are living.<br><b>Non-living things</b> do not grow, eat, or breathe. A ball and a car are not living, even though a car moves.",k:["living","non-living"],hint:"Ask yourself: does it grow, eat or drink, and breathe?"},
S02:{t:"Solids, liquids, and gases",e:"🧊 💧 ♨️",h:"A <b>solid</b> keeps its own shape, like a rock or a key.<br>A <b>liquid</b> flows and takes the shape of its cup, like water or juice.<br>A <b>gas</b> spreads out to fill any space, like air or steam.<br>Heat can change one into another: ice melts into water, and water boils into steam.",k:["solid","liquid","gas"],hint:"Picture holding it. Does it keep its shape, pour like water, or float away like air?"},
S03:{t:"Hot, cold, and temperature",e:"🌡️ 🔥 ❄️",h:"<b>Temperature</b> tells how hot or cold something is. We measure it with a <b>thermometer</b>, in degrees (°).<br>Water freezes at <b>0°C</b> and boils at <b>100°C</b>. Your body is about <b>37°C</b>.<br>To read a thermometer, find the top of the red line and read the number beside it.",k:["temperature","thermometer","degrees"],hint:"Higher numbers mean hotter. Find where the red line stops."},
S04:{t:"Sink or float?",e:"🎈 ⚓ 🛶",h:"Things that are <b>lighter than the same amount of water</b> float. Things that are heavier sink.<br>Things full of air, like balls and balloons, usually float. Most metal things sink, unless they are shaped like a boat that holds lots of air inside.",k:["float","sink"],hint:"Is it full of air or very light? Or is it solid and heavy, like metal or stone?"},
S05:{t:"Magnets",e:"🧲 📎 🔩",h:"A <b>magnet</b> pulls (attracts) things made of <b>iron or steel</b>, like nails, paper clips, and steel cans.<br>Magnets do <b>not</b> pull plastic, wood, glass, paper, or cloth. They also do not pull most other metals, like copper, gold, and aluminum.",k:["magnet","attract","iron","steel"],hint:"What is it made of? Only iron and steel stick to a magnet."},
S06:{t:"Conductors and insulators",e:"⚡ 🔌 🧤",h:"<b>Conductors</b> let electricity flow through them. Metals are conductors: copper, steel, aluminum, gold.<br><b>Insulators</b> block electricity: rubber, plastic, wood, glass, and cloth.<br>That is why a wire is metal inside and covered with plastic outside.",k:["conductor","insulator"],hint:"Is it made of metal? Think about what wires are made of, and what covers them."},
S07:{t:"Electric circuits",e:"🔋 ⚡ 💡",h:"A <b>circuit</b> is a complete loop for electricity. <b>Voltage</b> (volts, V) is the push. <b>Current</b> (amps, A) is how much electricity flows. <b>Resistance</b> (ohms, Ω) slows the flow.<br><b>Ohm's Law:</b> V = I × R, so I = V ÷ R and R = V ÷ I.<br>In <b>series</b>, resistances add up. In <b>parallel</b>, there are more paths, so total resistance goes down.<br>Symbols: a cell is a long and a short line, a resistor is a zigzag, a lamp is a circle with an X. A <b>fuse</b> or breaker cuts the circuit if current gets dangerously high. A car runs on a <b>12-volt</b> battery that the <b>alternator</b> recharges.",k:["voltage","current","resistance","Ohm's Law","series","parallel"],hint:"Write down what you know (V, I, or R), then use V = I × R to find the missing one."},
S08:{t:"Pushes and pulls",e:"🛒 🪢 ⚽",h:"A <b>force</b> is a push or a pull.<br>A <b>push</b> moves something away from you, like kicking a ball.<br>A <b>pull</b> moves something toward you, like opening a drawer.<br>Forces can make things start, stop, speed up, or turn.",k:["force","push","pull"],hint:"Act it out with your hands. Does the thing move away from you, or toward you?"},
S09:{t:"Gravity and friction",e:"🍎 🛷 🛞",h:"<b>Gravity</b> is the force that pulls everything down toward the ground.<br><b>Friction</b> slows things down when two surfaces rub together. Rough surfaces (sandpaper, carpet) have lots of friction. Smooth or slippery ones (ice, oil) have very little.<br>Brakes and tire treads use friction to stop and grip.",k:["gravity","friction"],hint:"Is the question about falling down, or about rubbing and slowing? Rough means more rubbing."},
S10:{t:"Simple machines",e:"⚖️ 🛝 🔩",h:"Simple machines make work easier.<br><b>Lever:</b> a bar that tips on a point (seesaw). <b>Inclined plane:</b> a ramp. <b>Wheel and axle:</b> a wheel on a rod (doorknob). <b>Pulley:</b> a rope over a wheel (flagpole). <b>Wedge:</b> a thin edge that splits (axe). <b>Screw:</b> a ramp wrapped around a pole (jar lid).",k:["lever","ramp","wheel and axle","pulley","wedge","screw"],hint:"Picture it working. Does it tip, slope, turn, lift with a rope, split, or twist?"},
S11:{t:"Levers",e:"⚖️ 🪨 💪",h:"A <b>lever</b> is a stiff bar that turns on one point, called the <b>fulcrum</b>.<br>The <b>load</b> is the thing you lift. The <b>effort</b> is your push.<br>Moving the fulcrum closer to the load makes lifting easier.",k:["fulcrum","load","effort"],hint:"Find three things: the turning point, the thing being lifted, and the push."},
S12:{t:"Gears",e:"⚙️ ⚙️ 🚲",h:"<b>Gears</b> are wheels with teeth.<br>Two gears that touch turn in <b>opposite</b> directions.<br>A <b>small</b> gear spins <b>faster</b> than a big gear it is connected to. A <b>big</b> gear turns <b>slower</b>, but with more force.",k:["gear","teeth","opposite direction"],hint:"Imagine the teeth pushing each other. Bigger gears go around fewer times."},
S13:{t:"Forms of energy",e:"💡 🔥 🥁 🔋",h:"<b>Energy</b> makes things happen. It comes in different forms:<br>light (a lamp), heat (a stove), sound (a drum), motion (a rolling ball), electrical (wires and power lines), and chemical (stored in food, gasoline, and batteries).",k:["energy","light","heat","sound","motion","electrical","chemical"],hint:"What does it do? Does it glow, warm things up, make noise, move, carry power through wires, or store energy inside?"},
S14:{t:"Energy changes form",e:"🔌 ➡️ 🔥",h:"Energy can <b>change</b> from one form to another.<br>A toaster changes electrical energy into heat. A car engine changes the chemical energy in gas into motion. A solar panel changes light into electricity.",k:["energy change"],hint:"Ask two questions: what goes into the machine, and what comes out?"},
S15:{t:"Day, night, and seasons",e:"🌍 ☀️ 🌙",h:"Earth <b>spins</b> once every 24 hours. The side facing the Sun has day. The other side has night.<br>Earth travels all the way around the Sun once a <b>year</b>.<br>Earth is <b>tilted</b>, so we have seasons. It is summer when our part of Earth leans toward the Sun.",k:["spin","orbit","tilt","seasons"],hint:"Spinning makes one thing, the trip around the Sun makes another, and the tilt makes another."},
S16:{t:"The solar system",e:"☀️ 🪐 🌍",h:"Eight planets travel around the Sun. In order from the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.<br>Memory trick: <b>M</b>y <b>V</b>ery <b>E</b>asy <b>M</b>ethod <b>J</b>ust <b>S</b>peeds <b>U</b>p <b>N</b>aming.<br>Mars looks red. Jupiter is the biggest. Saturn has bright rings. Venus is the hottest.",k:["planet","orbit","Sun"],hint:"Say the memory trick and count the planets on your fingers."},
S17:{t:"Phases of the Moon",e:"🌑 🌓 🌕",h:"The Moon makes no light of its own. We see the part the Sun shines on.<br>Over about a month it changes: <b>New Moon</b> (dark), <b>Crescent</b> (thin sliver), <b>Quarter</b> (half), <b>Gibbous</b> (almost full), <b>Full Moon</b>, then back again.<br>When the lit part grows, it is <b>waxing</b>. When it shrinks, it is <b>waning</b>.",k:["new moon","crescent","quarter","gibbous","full moon"],hint:"How much is lit: none, a sliver, half, almost all, or all of it? Is it growing or shrinking?"},
S18:{t:"Weather and the water cycle",e:"☀️ ☁️ 🌧️",h:"The Sun warms water, and it rises into the air as vapor: <b>evaporation</b>.<br>High up it cools into tiny drops that make clouds: <b>condensation</b>.<br>When the drops get heavy they fall as rain or snow: <b>precipitation</b>.<br>Weather tools: thermometer (temperature), rain gauge (rain), anemometer (wind speed), barometer (air pressure).",k:["evaporation","condensation","precipitation"],hint:"Follow a drop of water: up from the ground, into a cloud, then back down."},
S19:{t:"Plants",e:"🌱 🌻 ☀️",h:"<b>Roots</b> take in water from the soil and hold the plant in place.<br>The <b>stem</b> holds the plant up and carries water.<br><b>Leaves</b> use sunlight, water, and air to make food. This is called <b>photosynthesis</b>, and it gives off oxygen.<br><b>Flowers</b> make seeds.",k:["roots","stem","leaves","flower","photosynthesis"],hint:"Think about where each part is, from the ground up, and what job it does there."},
S20:{t:"Animal groups",e:"🐶 🐦 🐍 🐸 🐟 🐜",h:"<b>Mammals</b> have fur or hair and feed milk to their babies (dog, whale, bat).<br><b>Birds</b> have feathers. <b>Reptiles</b> have dry scales (snake, turtle).<br><b>Amphibians</b> start life in water, then live on land (frog).<br><b>Fish</b> breathe with gills. <b>Insects</b> have six legs.",k:["mammal","bird","reptile","amphibian","fish","insect"],hint:"Look at the body: fur, feathers, scales, slimy skin, gills, or six legs?"},
S21:{t:"Food chains",e:"🌿 🐇 🦊",h:"A <b>food chain</b> shows who eats whom. Energy starts with the Sun and plants, which are <b>producers</b>.<br>Animals that eat plants are <b>herbivores</b>. Animals that eat other animals are <b>carnivores</b>. <b>Omnivores</b> eat both.<br><b>Decomposers</b>, like worms and mushrooms, break down dead things.",k:["producer","consumer","herbivore","carnivore","omnivore","decomposer"],hint:"Follow the arrows of eating, starting from the Sun and the plants."},
S22:{t:"Body systems",e:"❤️ 🫁 🧠 🦴",h:"Body systems are teams of body parts.<br><b>Circulatory:</b> heart and blood. <b>Respiratory:</b> lungs and breathing. <b>Digestive:</b> stomach breaks down food. <b>Nervous:</b> brain and nerves send messages. <b>Skeletal:</b> bones. <b>Muscular:</b> muscles move you.",k:["circulatory","respiratory","digestive","nervous","skeletal","muscular"],hint:"What does that body part do all day: pump, breathe, digest, think, hold you up, or move you?"},
S23:{t:"Mixtures and matter",e:"🥣 🧂 💧",h:"A <b>mixture</b> is two or more things mixed together, like trail mix or salt water.<br>Some things <b>dissolve</b> (disappear) in water, like sugar and salt. Some do not, like sand and oil.<br><b>Mass</b> is measured in grams. Liquid <b>volume</b> is measured in liters.",k:["mixture","dissolve","mass","volume"],hint:"Picture stirring it into a glass of water. Does it disappear, or can you still see it?"},
S24:{t:"Physical and chemical changes",e:"🧊 🔥 🔩",h:"In a <b>physical change</b>, something changes shape or form but is still the same stuff: melting ice, cutting paper, crushing a can.<br>In a <b>chemical change</b>, a brand-new substance is made: burning wood, rusting metal, baking a cake.<br>Clues of a chemical change: a new color, a new smell, bubbles of gas, or it can't easily change back.",k:["physical change","chemical change"],hint:"Is it still the same stuff in a new shape, or did something brand new form?"},
S25:{t:"Series and parallel circuits",e:"💡 💡 🔋",h:"A <b>series</b> circuit has only <b>one path</b>. If one bulb breaks, the path is broken and all the bulbs go out.<br>A <b>parallel</b> circuit gives each bulb <b>its own path</b>. If one bulb breaks, the others stay on.<br>Houses are wired in parallel.",k:["series","parallel"],hint:"Count the paths. One path, or a separate path for each bulb?"},
S26:{t:"How engines work",e:"🚗 🔥 ⚙️",h:"A car engine burns fuel and air inside <b>cylinders</b>. A <b>piston</b> moves up and down in four strokes:<br>1. <b>Intake</b>: pulls in air and fuel. 2. <b>Compression</b>: squeezes it. 3. <b>Power</b>: the spark plug lights it and the blast pushes the piston. 4. <b>Exhaust</b>: pushes out the used gas.<br><b>Oil</b> cuts friction. The <b>radiator</b> keeps the engine cool.",k:["piston","cylinder","spark plug","intake","compression","power","exhaust"],hint:"Picture the piston: breathe in, squeeze, bang, breathe out. Which part does this job?"},
S27:{t:"Sound and light",e:"🔊 💡 🪞",h:"<b>Sound</b> is made by things <b>vibrating</b> (shaking fast). Faster vibrations make a higher pitch. Sound cannot travel through empty space.<br><b>Light</b> travels in straight lines and is much faster than sound. A mirror bounces light back (<b>reflection</b>). Water bends light (<b>refraction</b>). White light holds all the colors.",k:["vibration","pitch","reflection","refraction"],hint:"Is it about shaking that makes noise, or about light bouncing or bending?"},
S28:{t:"Rocks and Earth's layers",e:"🌋 🪨 🌍",h:"<b>Igneous</b> rock forms when hot melted rock cools down.<br><b>Sedimentary</b> rock forms from layers of sand and mud pressed together. Fossils are found here.<br><b>Metamorphic</b> rock is changed by great heat and pressure.<br>Earth's layers: the <b>crust</b> (outside), the <b>mantle</b> (middle), and the <b>core</b> (center, the hottest).",k:["igneous","sedimentary","metamorphic","crust","mantle","core"],hint:"Think about how it was made: from fire, from layers, or from squeezing. For layers, go from outside to center."},
S29:{t:"Plates, earthquakes, and volcanoes",e:"🌍 🌋 📈",h:"Earth's outer shell is broken into giant pieces called <b>plates</b> that move very slowly.<br>When plates suddenly slip, the ground shakes: an <b>earthquake</b>. Scientists measure earthquakes with a <b>seismograph</b>.<br>Melted rock underground is <b>magma</b>. When it erupts out of a <b>volcano</b>, it is called <b>lava</b>.",k:["plates","earthquake","magma","lava","volcano"],hint:"Is the rock underground or above ground? Is the ground shaking, or melting rock coming out?"},
S30:{t:"Speed, work, and fair tests",e:"🏎️ 📏 🧪",h:"<b>Speed</b> = distance ÷ time. <b>Work</b> = force × distance. <b>Mechanical advantage</b> = load ÷ effort.<br>In an experiment, the thing you <b>change</b> is the independent variable. The thing you <b>measure</b> is the dependent variable. Everything else stays the same so the test is fair.",k:["speed","work","variable"],hint:"Find the two numbers, then pick the right formula: divide for speed, multiply for work."}
};
var GENERIC_H=["Think about what you know, then pick the best answer.","Think about it. Do you have an example?","Read it again slowly.","Take your time and check your work."];
function hintWord(t,w){w=String(w).toLowerCase().trim();if(w.length<3)return false;return new RegExp("(^|[^a-z0-9])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"([^a-z0-9]|$)","i").test(t)}
/* ===== REAL HINTS: built from each question's own content =====
   A hint must (1) be about THIS question, (2) give a concrete clue or a step to try,
   (3) never contain the answer. safeHint() below uses this first. */
var CATCLUE={"animals":"Every one of these has fur or hair and lives on land.","birds":"Every one of these has feathers and wings.","sea animals":"Every one of these lives in the ocean.","insects":"Every one of these is a small animal with six legs.","fruits":"These grow on trees or vines and taste sweet.","vegetables":"These grow in gardens and get served with dinner.","drinks":"You pour these into a cup and sip them.","sports":"People play these as games against an opponent.","sports gear":"Players wear or use these during a game.","vehicles":"You ride in or on these to get somewhere.","car parts":"You would find each of these on or inside a car.","tools":"A mechanic or builder holds these to fix or build things.","clothes":"You wear these.","body parts":"Every person has these.","weather":"You hear about these in a forecast.","colors":"These describe how something looks. A box of crayons has all of them.","shapes":"You could draw the outline of each one.","school things":"You would find these in a classroom or a backpack.","kitchen things":"You use these to cook or to eat a meal.","rooms":"These are the parts of a house or building.","instruments":"Musicians play these to make sound.","jobs":"People do these to earn money.","planets":"These travel around the Sun.","feelings":"These are what a person feels inside."};
function catKey(x){x=String(x||"").toLowerCase().trim();if(CATCLUE[x])return x;if(CATCLUE[x+"s"])return x+"s";if(x==="veggie"||x==="veggies")return"vegetables";if(x==="vegetable")return"vegetables";return null}
var KANH={"Wheel is to car as wing is to?":"A wheel is a part that a car needs. A wing is a part of what?","Hot is to cold as up is to?":"Hot and cold are opposites. What is the opposite of up?","Hand is to glove as foot is to?":"A glove is what you wear on your hand. What do you wear on your foot?","Bird is to nest as bee is to?":"A nest is the home a bird lives in. What is a bee's home?","Pen is to write as knife is to?":"A pen is used for writing. That is its job. What job do you use a knife for?","Fish is to swim as bird is to?":"A fish gets around by swimming. How does a bird get around in the air?","Driver is to car as pilot is to?":"A driver controls a car. What does a pilot control?","Hammer is to nail as screwdriver is to?":"A hammer works on nails. What does a screwdriver work on?","Teacher is to school as mechanic is to?":"A teacher works at a school. Where does a mechanic work?","Eye is to see as ear is to?":"An eye is for seeing. That is its job. What is an ear's job?","Day is to night as summer is to?":"Day and night are opposites. Which season is the opposite of summer?","Cow is to milk as chicken is to?":"A cow gives us milk. What food do we get from a chicken?","Finger is to hand as toe is to?":"A finger is one part of a hand. A toe is one part of what?","Brake is to stop as gas pedal is to?":"A brake makes the car stop. What does the gas pedal make the car do?","Book is to read as song is to?":"You read a book. What do you do with a song, using your ears?","Tire is to car as boot is to?":"A tire is something a car wears on its wheels. A boot is something you wear on your feet. What other thing do you wear on your feet?","Sun is to day as moon is to?":"The Sun is in the sky during the day. When do you see the Moon?","Key is to lock as password is to?":"A key gets you into a lock. A password gets you into what?","Engine is to car as heart is to?":"The engine keeps a car running. The heart keeps what running?","Gas is to car as food is to?":"Gas gives a car the energy to go. Who needs food for energy?","Referee is to game as judge is to?":"A referee makes sure the rules are followed in a game. Where does a judge make sure the rules are followed?","Speed is to fast as weight is to?":"Something with a lot of speed is fast. Something with a lot of weight is what?"};
var HOMH={"lose":"Is the sentence about not winning or misplacing something? That word has one o and rhymes with “shoes”.","loose":"Is the sentence about something that is not tight? That word has two o’s and rhymes with “goose”.","choose":"The sentence is about picking something now. The word you need is the present tense, with two o’s.","chose":"The sentence tells about something that already happened. Pick the past tense word.","breathe":"The blank is an action (a verb). Can you put “to” in front of it? That word ends in a silent e.","breath":"The blank is a thing (a noun): the air that goes in and out. You could say “a deep ___.”","then":"Is the sentence about time, or what happens next? Or is it comparing two things? Decide which job the blank does.","than":"Is the sentence comparing two things (bigger, faster, older)? Decide whether the blank is for comparing or for time.","effect":"Put “the” in front of the blank. If it works, you need the noun that means a result.","affect":"Does the blank mean “to change or influence”? You need the verb, the action word.","advice":"You can give someone this. It is a noun (a thing). It ends with the same sound as “ice”.","advise":"The blank is a verb: to tell someone what to do. It ends like “wise”.","accept":"One word means “to receive or agree to”, and one means “leaving out”. Which meaning fits the sentence?","except":"One word means “leaving out”, and one means “to receive or agree to”. Which meaning fits the sentence?","quite":"One word means “very” or “fairly”. The other means “silent”. Which meaning fits the sentence?","quiet":"One word means “silent, not noisy”. The other means “very”. Which meaning fits the sentence?","lead":"Is the sentence about right now, or about a heavy metal? If it is not about the past, use the present-tense spelling.","led":"The sentence is about the past. Pick the past tense of the verb that means “to guide”.","fewer":"Could you count what is being talked about one by one (cars, bolts)? If so, use the word for things you can count.","less":"Can you NOT count what is being talked about one by one (water, time, air)? If so, use the word for amounts.","desert":"The blank names a dry, sandy place. Only one of the choices has a single s in the middle.","dessert":"The blank names a sweet food after a meal. Remember: it has two s’s, because you want seconds.","conscience":"This noun is your inner voice about right and wrong. Look for the word “science” hiding inside the spelling.","conscious":"This word means awake and aware. It ends like “delicious”, with -ous.","concentrate":"The sentence needs the action (a verb). The other choice is the noun, and it ends in -tion.","we’re":"Try “we are” in the blank. If it fits, you need the contraction.","we're":"Try “we are” in the blank. If it fits, you need the contraction.","where":"Does the blank ask about a place? The word “here” is hiding inside it.","were":"The sentence is in the past and talks about more than one person or thing, or about “you”. Try “was” and see if it works for one person only.","set":"Does the sentence mean to put something down in a place? The other choice is what a person does in a chair.","sit":"Does a person rest their body in a seat? Pick the word for resting on a chair.","rear":"Does the blank mean “the back part”? Think of the back of a truck.","rare":"Does the blank mean “not common”? That word ends with a silent e.","weather":"Is the sentence about rain, sun, or wind? That word has “eat” in the middle.","whether":"Does the blank mean “if”? That word starts with “wh”, like “which”.","break":"Does the blank mean “to snap into pieces” or “a rest”? That word has “ea” like “steak”.","brake":"Does the sentence talk about stopping a car or a bike? That word ends in a silent e.","past":"Does the blank name a time before now, or a place beyond something? It is not an action.","passed":"Does the blank show an action that already happened? Try “went by” in its place.","there":"Is the blank pointing to a place? The word “here” is hiding inside it.","their":"Does the blank show who owns something? Try “our” in its place.","they're":"Try “they are” in the blank. If it fits, you need the contraction.","they’re":"Try “they are” in the blank. If it fits, you need the contraction.","site":"Does the blank mean a place or spot, like a building ___ or a web___?","sight":"Does the blank mean the ability to see? It has “igh” like “light”.","threw":"Does the blank show a past action, like tossing a ball? Pick the past tense of “throw”.","through":"Does the blank mean passing from one side to the other? That is the long word with “ough”.","whose":"Try “who is” in the blank. If it does not fit, the word shows who owns something.","who's":"Try “who is” in the blank. If it fits, you need the contraction.","who’s":"Try “who is” in the blank. If it fits, you need the contraction.","its":"Try “it is” in the blank. If it does not fit, the word shows who owns something.","it's":"Try “it is” in the blank. If it fits, you need the contraction.","it’s":"Try “it is” in the blank. If it fits, you need the contraction.","principle":"Does the blank mean a rule or a belief? That word ends in -le, like “rule”.","principal":"Does the blank mean the head of a school, or the main one? That word ends in -pal, like “pal”.","steal":"Does the blank mean to take something that is not yours? That word has “ea” in the middle.","steel":"Does the blank name a hard, strong metal? That word has a double e.","too":"Does the blank mean “also” or “more than enough”? That word has an extra o.","two":"Does the blank mean the number after one? That word has a w, like “twin” and “twice”.","your":"Try “you are” in the blank. If it does not fit, the word shows who owns something.","you're":"Try “you are” in the blank. If it fits, you need the contraction.","you’re":"Try “you are” in the blank. If it fits, you need the contraction.","waste":"Does the blank mean to use badly, or garbage? That word has a t and ends in a silent e.","waist":"Does the blank mean the middle part of your body, where a belt goes?","allowed":"Does the blank mean “permitted”? The word “allow” is hiding inside it.","aloud":"Does the blank mean “in a voice people can hear”? The word “loud” is hiding inside it.","course":"Does the blank mean a class or a path (a golf ___)? That word has “our” in it.","coarse":"Does the blank mean rough, not smooth? That word has “oar” in the middle.","board":"Does the blank mean a flat piece of wood, or getting on a plane? That word has “oar” in it.","bored":"Does the blank describe feeling like nothing is interesting? That word ends in -ed, like a feeling word.","hear":"Do you use your ears for this action? The word “ear” is inside it.","fare":"Does the blank mean the price of a ride, like on a bus? That word ends in a silent e.","fair":"Does the blank mean “just and equal”, or a carnival? That word has “air” in the middle.","heal":"Does the blank mean “to get better after an injury”? That word has “ea”, like “health”."};
function hRegion(i,n){var f=(i+.5)/Math.max(1,n);return f<.34?"beginning":(f>.72?"end":"middle")}
function spellRule(R,X){
  if(/tch/.test(R)&&X.indexOf("tch")<0)return"After a short vowel, the “ch” sound is often spelled with a t in front.";
  if(/ck$/.test(R)&&!/ck$/.test(X))return"After a short vowel, the /k/ sound at the end is often spelled “ck”.";
  if(/dge/.test(R)&&X.indexOf("dge")<0)return"After a short vowel, the /j/ sound is often spelled with a d in front.";
  if((/ie/.test(R)&&!/ie/.test(X))||(/ei/.test(R)&&!/ei/.test(X)))return"Try the rule: i before e, except after c, or when it says “ay” like in neighbor.";
  if(/([b-df-hj-np-tv-z])\1/.test(R)&&!/([b-df-hj-np-tv-z])\1/.test(X))return"Check whether a consonant needs to be doubled.";
  if(/able$/.test(R)&&/ible$/.test(X)||/ible$/.test(R)&&/able$/.test(X))return"Think of a related word. If the root is a whole word by itself, the ending is usually -able.";
  if(/ance$|ant$/.test(R)&&/ence$|ent$/.test(X)||/ence$|ent$/.test(R)&&/ance$|ant$/.test(X))return"The ending can be spelled two ways. Think of a related word to hear which vowel is really there.";
  if(/e$/.test(R)&&!/e$/.test(X))return"Listen for a long vowel. A silent e at the end often makes the vowel say its name.";
  return"";
}
/* Spelling hint from a right spelling and a wrong one. odd=true when the wrong word is the answer itself. */
function spellHint(right,wrong,odd){
  var R=String(right).toLowerCase(),X=String(wrong).toLowerCase(),n=R.length,m=X.length,i=0,j=0,kind,loc,rule=spellRule(R,X);
  while(i<Math.min(n,m)&&R.charAt(i)===X.charAt(i))i++;
  while(j<Math.min(n,m)-i&&R.charAt(n-1-j)===X.charAt(m-1-j))j++;
  var rr=R.slice(i,n-j),xx=X.slice(i,m-j);loc=hRegion(i,Math.max(n,m));
  if(rr.length===2&&xx.length===2&&rr.charAt(0)===xx.charAt(1)&&rr.charAt(1)===xx.charAt(0))kind="swap";
  else if(rr.length===0&&xx.length>0)kind="extra";
  else if(xx.length===0&&rr.length>0)kind="missing";
  else kind="wrong";
  var vow=/^[aeiouy]+$/.test(rr)&&/^[aeiouy]+$/.test(xx),subj=odd?"The misspelled word":"“"+wrong+"”",h;
  if(kind==="swap")h=subj+" has two letters in the wrong order, near the "+loc+" of the word. Sound the word out slowly and check the order of the sounds there.";
  else if(kind==="extra")h=subj+" has a letter that does not belong, near the "+loc+". The right spelling has "+n+" letters. Sound it out slowly and listen for each sound.";
  else if(kind==="missing")h=subj+" is missing a letter near the "+loc+". The right spelling has "+n+" letters. Sound it out slowly and listen for a sound that is not written.";
  else h=subj+" has the wrong "+(vow?"vowel sound":"letters")+" near the "+loc+" of the word"+(!odd&&n===m?", in the gap here: “"+X.slice(0,i)+new Array(xx.length+1).join("_")+X.slice(m-j)+"”":"")+". Sound it out slowly and "+(vow?"listen for which vowel you really hear.":"think about which spelling pattern makes that sound.");
  if(odd)h=h+" Look at the "+loc+" of each word.";
  if(rule)h+=" "+rule;
  return h;
}
function listAns(it){var o=it.o.filter(function(x){return x.ok})[0];return o?plain(o.h):""}
function tokSentences(t){return plain(t).replace(/\s+/g," ").trim().split(/(?<=[.!?])\s+/).filter(Boolean)}
var STOPW=" a an the is are was were be been of to in on at for and or but with that this it he she they we you i his her their its as by from what who why how when where which did do does has have had after before first next then main idea probably start end mean means story passage paragraph about because most best only also very ".split(" ");
function keyWords(q){return plain(q).toLowerCase().replace(/[^a-z0-9' ]/g," ").split(/\s+/).filter(function(w){return w.length>2&&STOPW.indexOf(w)<0})}
/* Science facts: one hint per question (keyed by the start of the question text) */
var SFACT={
"which is the coldest":"Think of freezing. Which choice is frozen or below the freezing point of water?",
"a comfortable room is about":"Picture a room where you need no coat and no fan. It is not hot and not cold.",
"which temperature is the best for a swim on a hot day":"Pick a number that is warm outside, but nowhere near freezing (0°) or boiling (100°).",
"a healthy body temperature is about":"Your body is warmer than a comfortable room but much cooler than boiling water. Think of what a thermometer shows when you check for a fever.",
"what tool measures temperature":"The first part of the tool's name means “heat”.",
"water boils at":"Boiling is the hottest point on the scale. Look for the number with three digits.",
"the sun feels warm because it gives off":"Besides light, what do you feel on your skin when you stand in the Sun?",
"water freezes at":"Freezing is where the Celsius scale starts counting. Which number is the starting point?",
"which is the hottest":"Rank the choices from coolest to hottest. Which one would burn your hand fastest?",
"which is hotter":"Compare the two. Which one has flames or gives off more heat if you held your hand near it?",
"friction makes moving objects":"Slide your hand along a table while pressing down. What happens to your hand's speed?",
"when you throw a ball up, what pulls it back down":"An invisible force pulls everything toward the center of the Earth.",
"which surface has the most friction":"More friction means rougher. Which surface would feel scratchy when you rub your hand on it?",
"why do tires have treads":"Think about what the grooves do to the way the tire grabs the road, especially in rain.",
"which surface has the least friction":"Less friction means smoother and slipperier. Which surface would you slide across easily?",
"why do we put oil on a bike chain":"Oil makes metal parts slippery. What does that change about the rubbing between the parts?",
"what force pulls everything toward the ground":"Name the force that keeps you from floating off the Earth.",
"rubbing your hands together makes them warm because of":"What force acts between two surfaces that rub against each other?",
"brakes stop a car using":"The brake pads rub against the wheel. What force comes from rubbing?",
"gravity on the moon is":"The Moon is much smaller than Earth. Would a smaller world pull harder or softer?",
"which would be easiest to slide across a floor":"Find the choice that rolls or glides instead of dragging. Less rubbing on the floor means easier.",
"a skater glides farther on ice than on grass because ice has":"Think about how smooth ice is compared to grass. Rough surfaces rub more.",
"which is easier to push across the floor":"The heavier something is, the harder it presses on the floor and the more it rubs. Which choice weighs less?",
"which force slows a sled sliding on snow":"A sled slows down as its bottom rubs against the snow. Which force comes from rubbing?",
"what happens to a feather and a hammer dropped together on the moon":"The Moon has no air to slow the feather. With nothing pushing back, think about whether weight changes how fast things fall.",
"friction between two surfaces makes":"Rub your palms together fast. What do you feel?",
"smooth, shiny surfaces usually have":"Think about how easily your hand slides on a smooth, shiny surface compared with a rough one.",
"the sun is a":"Stars make their own light and heat. Does the Sun make its own light, or reflect someone else's?",
"earth takes about how long to go around the sun":"This trip is the one that a calendar measures. How many months are on a calendar?",
"the sun appears to rise in the":"The Sun comes up where the day begins. On a compass, it is the side on your right when you face north.",
"the sun sets in the":"It sets on the opposite side from where it rises. On a compass, it is the side on your left when you face north.",
"one full spin of earth takes about":"One spin of Earth makes one day. How many hours are in a day?",
"seasons happen because earth is":"Seasons come from how Earth's axis leans, not from how close Earth is to the Sun.",
"day and night happen because earth":"Only half of Earth faces the Sun at a time. What does Earth do that moves your side in and out of the light?",
"when it is summer in michigan, our part of earth is":"In summer the Sun's rays hit Michigan more directly. How must Earth lean for that to happen?",
"which direction does the sun seem to move across the sky":"It starts where it rises and ends where it sets. Put those two directions in order.",
"shadows are longest":"Shadows are long when the Sun is low in the sky. When is the Sun lowest?",
"earth's path around the sun is called its":"It is the path a planet follows around a star. It is shaped like a slightly stretched circle.",
"earth spins on an imaginary line called its":"Picture the stick through the middle of a spinning top. What would you call that line on Earth?",
"one day is the time it takes earth to":"Day and night come from one of Earth's two movements. Is it the spin, or the trip around the Sun?",
"when it is night where you are, it is day":"Half of Earth always faces the Sun. Where is that half compared with you?",
"earth takes a little more than 365 days":"The extra bit of a day adds up over four years. What do we add to the calendar to catch up?",
"the longest day of the year in michigan is in":"The longest day is at the start of summer, when the north end of Earth leans most toward the Sun. Which month starts summer?",
"clouds are made of":"Clouds form when water vapor cools high in the air. What do tiny bits of cooled water look like?",
"which tool measures rainfall":"It collects rain in a container with marks on the side.",
"rain, snow, and hail are called":"All of these fall from the sky. What is the word for water falling?",
"water vapor cooling into tiny drops is called":"Think of a cold glass on a hot day. What forms on the outside?",
"water turning into water vapor is called":"Think of a puddle drying up in the Sun. Where does the water go?",
"which tool measures air temperature":"The first part of the tool's name means “heat”.",
"which tool measures air pressure":"The first part of the tool's name comes from a word meaning “weight” or “pressure”.",
"which tool measures wind speed":"The first part of this tool's name comes from the Greek word for wind.",
"which is the correct order of the water cycle":"Water goes up first, then cools, then falls. Put those three steps in order.",
"tall dark storm clouds that bring thunderstorms are":"The word “nimbus” in a cloud's name means rain. Look for a choice that has it.",
"the sun's heat makes water":"Think of a puddle on a hot day. What does the puddle do?",
"a swirling funnel of wind that touches the ground is a":"It looks like a spinning funnel and can destroy buildings. Which one is it?",
"frozen rain that falls as balls of ice is":"Think of balls of ice bouncing off cars during a storm.",
"thin, wispy clouds high in the sky are":"These are the highest, thinnest clouds. Their name means “a curl of hair”.",
"wind is":"You can feel wind but not see it. What is moving?",
"water vapor that cools near the ground makes":"It is a cloud that touches the ground, so it is hard to see far.",
"which dissolves in water":"Stir each choice into water. Which one seems to disappear and leave clear water?",
"oil and water do not":"Think of salad dressing: the oil floats on top. What does that say about oil and water blending together?",
"salt water is a":"Salt is spread through the water but can still be separated out. What do we call two things blended without making a new substance?",
"which has more mass":"Mass is how much stuff is in an object. Which choice would feel heavier to hold?",
"volume (space taken up) of a liquid is measured in":"Think of the label on a soda bottle. What units show how much liquid it holds?",
"you can separate sand from water by":"Which tool lets water pass through but catches the sand?",
"mass is measured in":"Think of the units on a scale, or on food you buy by weight.",
"sugar disappears in water":"The sugar breaks into pieces too small to see and spreads evenly. Choose the word for that process.",
"which can be separated from iron filings using a magnet":"A magnet only picks up iron and steel. Which mixture has iron plus something that is not magnetic?",
"which property tells how hot or cold something is":"You measure it with a thermometer.",
"which of these is a mixture":"A mixture has different things you could pick apart by hand. Which choice has several kinds of food together?",
"density tells how much mass is in a":"Density compares the mass of something to the space it takes up.",
"a property you can see, like color or shape, is":"You can observe it without changing what the substance is. Which kind of property is that?",
"a solution is made when something":"Think of sugar in water. It spreads out evenly so you cannot see it.",
"to help sugar dissolve faster, you can":"Two things speed it up: moving the water around and making the water hotter."
};
var SMH={"wheelbarrow":"You lift the handles while the wheel works as the turning point.","bike wheel":"A big wheel is fixed to a rod through its middle, and the two turn together.","slide":"It is a slanted surface you move along instead of lifting straight up.","flagpole rope":"You pull down on a rope that runs over a wheel to raise something.","seesaw":"A board rests on a turning point in the middle. One end goes up when the other goes down.","doorknob":"Turning a small wheel makes a rod in the middle turn.","ramp":"It is a slanted surface that lets you move things up without lifting straight up.","crowbar":"A bar pivots on a turning point so a small push lifts something heavy.","stairs":"They make a slanted path up to a higher level, broken into steps.","jar lid":"Turning it makes it move forward along a spiral groove.","axe blade":"A thin edge that gets wider splits things apart as it is pushed in.","well crank":"A handle turns a rod in the middle to wind up a rope.","wheelchair ramp":"It is a slanted surface that replaces lifting straight up.","knife blade":"A sharp edge that gets wider splits things apart.","bottle cap thread":"A spiral ridge that turns to move something along.","nail":"A pointed end that gets wider pushes things apart as it is driven in.","pizza cutter wheel":"A small wheel spins around a rod in its center.","screw in wood":"A spiral ridge wrapped around a post bites into the wood as you turn it.","window blind cord":"A cord runs over a wheel so pulling one way lifts the other."};
function sFactHint(it){
  var raw=plain(it.p).toLowerCase().replace(/^true or false\?\s*/,"").trim(),m=raw.match(/^(.+?) is an example of which simple machine/);
  if(m&&SMH[m[1].replace(/^(a|an|the)\s+/,"")])return SMH[m[1].replace(/^(a|an|the)\s+/,"")];
  var k,best=null;for(k in SFACT){if(raw.indexOf(k)===0&&(!best||k.length>best.length))best=k}
  return best?SFACT[best]:null;
}
var HINTFN={
  /* spelling */
  sp1:function(it,p){return spellHint(p[1],p[2],false)},
  evw:function(it,p){return spellHint(p[1],p[2],false)},
  sp3:function(it,p){return spellHint(p[1],listAns(it),true)},
  evw3:function(it,p){return spellHint(p[1],listAns(it),true)},
  splw:function(it,p){return spellHint(p[1],listAns(it),true)},
  sp0:function(it){var m=plain(it.p).match(/([A-Za-z]*)(_{2,})([A-Za-z]*)/),pat=m?m[0]:"",vowels=it.o.every(function(o){return/^[aeiouy]$/i.test(plain(o.h))}),where=m?(m[1].length===0?"start":(m[3].length===0?"end":"middle")):"middle";
    return"Sound the word out with each choice in the gap"+(pat?" ("+pat+")":"")+". "+(vowels?"The gap is a vowel sound in the "+where+" of the word. Short words like this usually have a short vowel, so listen for which one you really hear.":"The missing sound is at the "+where+" of the word. Keep the choice that makes a real word you know.")},
  spl:function(it,p){var R=String(p[1]).toLowerCase(),wr=it.o.filter(function(o){return!o.ok}).map(function(o){return plain(o.h).toLowerCase()}),cnt={b:0,m:0,e:0};
    wr.forEach(function(X){var i=0,n=R.length;while(i<Math.min(n,X.length)&&R.charAt(i)===X.charAt(i))i++;var g=hRegion(i,Math.max(n,X.length));cnt[g==="beginning"?"b":(g==="end"?"e":"m")]++});
    var loc=cnt.b>=cnt.m&&cnt.b>=cnt.e?"beginning":(cnt.e>cnt.m?"end":"middle"),rl=wr.map(function(X){return spellRule(R,X)}).filter(Boolean),rule=rl.length*2>=wr.length&&rl.length?rl[0]:"";
    return"The right spelling has "+R.length+" letters. Most of the wrong choices go wrong near the "+loc+" of the word, so study that part. Break the word into syllables and check each one."+(rule?" "+rule:"")},
  tmp:sFactHint,gf:sFactHint,sm:sFactHint,es:sFactHint,wx:sFactHint,mx:sFactHint,tf:sFactHint,
  /* opposites, plurals, word order */
  ant:function(it,p){var w=p[1];return w?"Think of what “not "+w+"” means. Which choice means about the same as “not "+w+"”?":null},
  plw:function(it){var a=listAns(it).toLowerCase();return/s$/.test(a)?"Look at the endings of the words. The one that means more than one adds an ending like -s or -es.":"Look closely at the spelling. This word means more than one, but it changes inside the word instead of adding -s."},
  wo:function(){return"Find who or what is doing the action. That goes first, then the action word, then the rest. Cross out any choice that starts with the action word or a describing word."},
  wog:function(){return"Find who or what is doing the action. That goes first, then the action word, then the rest. Cross out any choice that starts with the action word or a describing word."},
  /* word links */
  kodd:function(it){var m=plain(it.w).match(/are all ([^.]+)\./);return m?"Three of these words are all "+m[1]+". Find the one that is not.":null},
  kname:function(it){var c=catKey(listAns(it));return c?"Say what these words have in common. "+CATCLUE[c]:null},
  kfit:function(it){var m=plain(it.w).match(/kind of ([a-z ]+?) too/i),c=m?catKey(m[1]):null;return c?"First look at the three words and say what they have in common. "+CATCLUE[c]+" Which choice has that too?":null},
  kan:function(it,p){return KANH[String(p[1]).replace(/…$/,"?")]||null},
  /* reading */
  hom2:function(it){return HOMH[listAns(it).toLowerCase()]||null},
  conf2:function(it){return HOMH[listAns(it).toLowerCase()]||null},
  ctx2:function(it){var raw=String(it.p),m=raw.match(/<b>([^<]+)<\/b>/g),all=m?m.map(function(x){return x.replace(/<[^>]*>/g,"")}):[],word=all.length?all[all.length-1]:"",body=plain(raw.replace(/^[^?]*\?/,"")),sents=tokSentences(body);
    if(!word||!sents.length)return null;
    var other=sents.filter(function(s){return s.toLowerCase().indexOf(word.toLowerCase())<0});
    if(other.length)return"Look at the words around “"+word+"”. The sentence next to it says: “"+other[0]+"” What does that tell you about the word?";
    return"Cover up “"+word+"” and read the sentence again. Put each choice in that spot. Which one keeps the sentence making sense?"},
  main2:function(it){var m=String(it.p).match(/<div class="qpar">([\s\S]*?)<\/div>/),s=m?tokSentences(m[1]):[];
    if(s.length<2)return null;
    return"Cross out any choice about only one small detail. The paragraph starts with “"+s[0]+"” and ends with “"+s[s.length-1]+"” The main idea is often in one of them, and the rest of the paragraph should back it up."},
  inf2:function(it){var s=tokSentences(it.p);if(s.length<2)return null;var clue=s.slice(0,s.length-1).join(" ");
    return"Focus on the clue: “"+clue+"” Think about what a person usually knows or feels when this happens. Which choice matches that?"},
  pass:function(it){var v=String(it.v||""),m=v.match(/<div class="qpar">([\s\S]*?)<\/div>/);if(!m)return null;
    var q=plain(it.p),ptxt=plain(m[1]),sents=tokSentences(m[1]);
    if(/main idea|mostly about|best title/i.test(q)&&sents.length>1)return"The main idea covers the whole passage, not one detail. Read the first sentence, “"+sents[0]+"” and the last sentence, “"+sents[sents.length-1]+"” Which choice fits what the whole passage is about?";
    if(/\b(feel|felt|feeling|mood)\b/i.test(q))return"Look for what the person does or says in the passage. Actions and words show feelings. Find the sentence about the person and ask how someone who does that would feel.";
    var pl=ptxt.toLowerCase(),kw=keyWords(q).filter(function(w){return pl.indexOf(w)>=0&&listAns(it).toLowerCase().split(/[^a-z]+/).indexOf(w)<0}).sort(function(a,b){return b.length-a.length}).slice(0,2);
    if(!kw.length)return null;var dir=/\bafter\b|\bnext\b|\bthen\b|\blast\b/i.test(q)?" Then read the sentence that comes right after it.":(/\bbefore\b|\bfirst\b/i.test(q)?" Then read the sentence that comes right before it.":" The answer is in that sentence or the one next to it.");
    return"Go back to the story and find where it mentions "+kw.map(function(w){return"“"+w+"”"}).join(" and ")+"."+dir}
};
/* ===== Reading hints written for each question (they give a way to THINK, not "reread") ===== */
var CTXH={"sturdy":"A sturdy chair does not shake when you sit on it. Which choice describes something built that way?","frantic":"Picture people in a panic when an alarm goes off. Do they move slowly and quietly, or fast and scared?","durable":"A durable phone case survives drops and years of use. Which choice describes how long something like that holds up?","tranquil":"Think of a quiet lake at sunrise with no wind. What feeling does that scene give you?","inevitable":"Dark clouds all morning mean rain is coming no matter what anyone does. Which choice fits something you cannot stop?","reluctant":"If you are reluctant to do something, you hold back and drag your feet. How willing are you?","obsolete":"Think of cassette tapes: almost nobody uses them anymore. What do we call something that newer things have replaced?","skeptical":"A skeptical person says “prove it.” How much do they believe something without proof?","flexible":"A flexible straw bends without snapping. Which choice describes that quality?","ancient":"Pyramids are called this. Is it a little old, or extremely old?","hesitate":"Imagine standing on a diving board and stopping for a moment before you jump. What did you do?","abundant":"At a buffet with food piled everywhere, nobody runs short. Which choice describes having more than enough?","scarce":"In a desert, a drink of water is hard to come by. Which choice describes something there is very little of?","rapid":"Think of a rapid river or a rapid heartbeat. What do they have in common?","meticulous":"A meticulous person double-checks every tiny detail. How careful are they?","enormous":"Something bigger than a bus is past “large.” Which size word is even bigger than that?","fragile":"Boxes marked “fragile” say to be gentle. What could happen to what is inside if you drop it?","rigid":"A rigid ruler stays straight when you push on it. How much does it bend?","resilient":"Think of a rubber ball that bounces back to its shape after being squished. What quality is that?","cautious":"A cautious driver slows down on ice. How much attention do they pay to danger?","vacant":"A vacant parking space has nothing in it. What would a house be if no one was inside?","vivid":"A vivid sunset has colors so strong you cannot miss them. Which choice describes colors like that, instead of dull ones?","hazardous":"A hazardous waste sign warns of harm. What should you expect from something hazardous?","consecutive":"Monday, Tuesday, and Wednesday are consecutive days. How are they arranged?","diligent":"A diligent student keeps working even when it gets boring. Which choice describes someone like that?","prohibited":"A “No Swimming” sign says swimming is prohibited. Are you allowed to do it?","ambiguous":"If directions can be read two different ways, people end up confused. Which choice describes directions like that?","novice":"Everyone is this on the first day of a new job or sport. Which choice describes that person?","deteriorate":"Think of what happens to a banana left out for weeks. Does it get better or break down?","adjacent":"Two houses next door to each other are this. How close are they?","veteran":"A veteran pilot has flown for years and seen everything. How much experience do they have?","compensate":"If someone breaks your window, they compensate you by giving something back. What do they do about your loss?","feasible":"The sentence puts this word next to “impossible,” so they are opposites. Which choice is the opposite of impossible?","sufficient":"If you have sufficient food, nobody goes hungry. Is that too little, or just what you need?","versatile":"A versatile tool, like a multi-tool, does lots of different jobs. Which choice describes that?","efficient":"An efficient car goes far on little gas, with nothing wasted. What does it do with fuel that a poor car does not?","temporary":"A temporary detour is only there for a few days. How long does it last?","permanent":"A permanent marker does not wash off. How long does something permanent last?","vulnerable":"A boxer who drops his guard is open to a hit. Which choice describes being easy to attack?","collaborate":"Two people building a project as a team collaborate. What are they doing with each other?","deficient":"If a diet is deficient in vitamins, it does not have enough of them. Which choice describes not having enough?","revenue":"A store's sales add up to this. Is it money coming in, or money going out?","accelerate":"Pressing the gas pedal makes a car do this. What happens to its speed?","evacuated":"In a fire drill, everyone leaves the building. What happens to the people inside?","vague":"A vague description does not give enough detail to find anyone. Which choice describes a lack of detail?"};
var PASSH={
"Hot air balloons|To land, what does the pilot do?":"Heating the air made the balloon go up. To come down, the pilot has to do the opposite to the air. What is the opposite of heating?",
"Hot air balloons|What is the main idea?":"The passage begins with a claim about why balloons float, then explains it step by step. Which choice matches that opening claim and not just one detail?",
"Hot air balloons|Why does the balloon rise?":"Warm air is lighter than cool air, like a bubble rising in water. What happens to the air inside the balloon as the burner works?",
"Lena wanted|What color did Lena paint the birdhouse?":"The sentence about painting gives the color with a strength word in front of it, like “bright.” The color is the word right after that.",
"Lena wanted|What is this passage mostly about?":"The story starts with Lena wanting to build something and ends with what happened to it. Which choice covers both the start and the end?",
"Lena wanted|What did Lena do right after she nailed the pieces together?":"The steps use order words: First, Next, Then, Finally. Nailing goes with “Next.” Which step comes after that one?",
"Rosa's team|How did Rosa probably feel at the start?":"They practiced all week, and then the volcano would not work on the big day. How would you feel if your project failed when it mattered?",
"Rosa's team|Why did the foam pour out?":"Rosa stopped to think, then did something, and right after that the foam came out. What did she do between those two moments?",
"Rosa's team|What is the main idea?":"At first things went wrong, then Rosa did something and it worked. Which choice tells the whole story, not one small detail?",
"Gears are|Which spins faster: the small gear or the big gear connected to it?":"A small gear has to spin around more times to keep up with the teeth of a bigger gear. Which one has to work harder to keep up?",
"Gears are|If gear A turns clockwise, which way does gear B (touching it) turn?":"Touching gears push each other's teeth, so they move in opposite directions. If A goes one way, what must B do?",
"Gears are|What is the main idea?":"The passage says what gears are, how they turn, and what machines use them for. Which choice names that purpose?",
"Every morning|Why did Jay smile?":"Jay arrived with a flat tire and rode away. Why would that make someone smile?",
"Every morning|What was stuck in the tire?":"Mr. Cruz found the reason for the flat. The sentence that says he “found” it names the object right after a size word.",
"Every morning|What did Mr. Cruz do after he found the nail?":"He found the problem, and then he did something about it. What would a bike shop owner do next to fix a flat?",
"A car engine|What happens right after the piston squeezes the mixture?":"The engine steps use order words: First, Next, Then, Last. Squeezing goes with “Next.” What does “Then” add?",
"A car engine|What is a cylinder?":"Think of the tube of a bike pump that the handle slides up and down in. Which choice describes that kind of space?",
"A car engine|What pushes the piston down hard?":"The spark makes the mixture burn. What does that burning do to the piston?",
"The old truck|“Roared to life” means…":"A roar is a loud sound, and “to life” means the engine is starting. Put those two pieces together.",
"The old truck|Why did the grandfather laugh?":"He laughed until he cried, but nothing sad happened. After twenty years, the truck did something. How would that make him feel?",
"The old truck|What did they do before Maya turned the key?":"Before turning the key, they did a list of jobs to get the truck ready. Which choice lists all of them?",
"Electric cars|What is one problem with electric cars?":"The sentence that starts with “However” turns to a downside. Which choice matches the downside?",
"Electric cars|What can you tell about a long trip in an electric car?":"The battery must be charged, so a long trip needs something done ahead of time. What would you have to do?",
"Electric cars|Why do electric cars make no exhaust smoke?":"Exhaust smoke comes from burning gas. What do electric cars not have that burns gas?",
"Sofia's family|Why did Sofia stop feeling alone?":"Sofia met someone who liked the same thing she did. Why would that stop someone from feeling alone?",
"Sofia's family|What is the main idea?":"Think about what changed from the start of lunch to the end. Which choice says what caused that change?",
"Sofia's family|How did Sofia feel at the start of the day?":"She was moving to a new town and sat alone at lunch on the first day. How would you feel? Two feelings fit.",
"Bridges can|Why does an arch bridge curve upward?":"The curve is a design trick for handling weight. Where does the weight go when the bridge is curved?",
"Bridges can|What is the main idea?":"The passage describes three kinds of bridges and how each one works. Which choice says what is true of all of them?",
"Bridges can|Which bridge can cross very wide rivers?":"Wide rivers need a bridge that does not need support in the middle. Which bridge hangs its road from strong cables?"
};
var INFH=[
["engine coughed","A warning light on a dashboard is there to alert the driver. What does an alert like that mean about the car?"],
["heavy coat, gloves","People bundle up to protect themselves from something in the air. What?"],
["puppy wagged","A wagging tail and jumping up are what dogs do when they like what they see. What feeling goes with that?"],
["eyes were red","Red eyes and a tissue are what people have after crying. What feeling causes crying?"],
["crowd stood up and clapped","Standing and clapping is how audiences show approval. What does that say about the show?"],
["checking his watch","Watch-checking and foot-tapping are what people do when something is taking too long. What feeling is that?"],
["cookies were gone","The clues are missing cookies and chocolate on a face. Who is the evidence pointing at?"],
["umbrella and raincoat","You take both of those only when the sky is doing something. What?"],
["caked in mud","Mud on shoes and soaked clothes come from the same place and the same weather. Where was he, and what was falling?"],
["streets were empty","Empty streets and dark stores mean nobody is out and the shops are closed. What time of day is that?"],
["nail stuck out","Something sharp sticking out of a tire lets the air escape. Which choice names what did that?"],
["plant was drooping","A droopy plant in dry soil is missing something it needs to stand up. What do plants drink?"],
["baby yawned","Yawning, rubbing eyes, and putting her head down all point to the same need. What is it?"],
["safety glasses and picked up the saw","Safety glasses protect eyes from flying bits, and a saw makes them. What job is he about to do?"],
["studied every night","Studying every night usually leads to a good result, and smiling on test day tells you how it went. How did she do?"],
["orange cones","Orange cones and a closed bridge mean you cannot go that way. What would you do to still get across town?"],
["hands were black with oil","Oil on your hands comes from working on something that uses oil. What kind of machine?"],
["frowned at her results","A frown plus running the test again means the first result did not look right. What does she suspect?"],
["3–2","Fans who go silent and leave early are the ones whose team lost. Which team are those fans for?"],
["phone buzzed nonstop","Lots of messages and smiling after a game means people are saying something nice. What would they say about how he played?"],
["menu for a long time","Choosing the cheapest item after a long look tells you what he was thinking about. What?"],
["listened to the engine","The squeal stopped after one fix. What does the fix tell you was wrong before?"],
["old photo","Smiling for a long time at an old photo means the photo brings something back. What kind of feeling is that?"],
["would not crank","Dim headlights and a click with no start mean there is not enough electrical power. What part stores that power?"],
["Every seat in the gym","A full gym with people standing means a lot of people showed up. Why would that many come?"],
["checking the clock","Checking the clock and speeding up means a deadline is close. What does that say about the bus?"],
["blew the whistle","A coach pointing at the bench and a player walking off shaking his head: what was the coach telling him to do?"],
["sawdust","Sawdust is what is left when wood is cut or sanded, and a pencil behind the ear is for marking. What job uses both?"],
["backpack was soaked","A soaked backpack and wet squeaky shoes come from the same weather. What?"],
["ate lunch alone","Eating alone and staring at a tray is what people do when they do not know anyone. What feelings fit?"],
["tire pressure light","The warning is about air in the tires, and the car pulled toward one side. Which tire would pull it that way?"],
["Back in 10 minutes","Lights on, door locked, and a sign about coming back mean the worker left on purpose for a short while. Where?"],
["Smoke came from under the hood","Smoke and a gauge in the red mean something is far too hot. What part under the hood makes that heat?"],
["three alarms","Setting three alarms and laying out clothes the night before are what you do when you cannot be late. What kind of day is coming?"],
["screen was cracked","A cracked screen and a case lying in the parking lot point to the phone hitting something hard. What happened to it?"]
];
var MAINH=[
["Recycling saves","The details: it saves trees and energy, it keeps trash out of landfills, and sorting is easy. What do all three say about recycling?"],
["Dogs help people","The details: guiding people who cannot see, finding lost hikers, helping police. What do all of those jobs have in common?"],
["Cars need oil","The details: oil stops parts from rubbing and overheating, an engine can break without it, and drivers should check it. What is the one point?"],
["good night's sleep","The details: you feel stronger, you think better, and kids need about nine hours. What do they say about sleep?"],
["Magnets attract","Magnets pick up iron and steel, but they do not stick to wood or plastic. Which choice includes both halves of that?"],
["Hurricanes are","The details: huge storms, strong winds, heavy rain, floods. What kind of storm is being described?"],
["Wheels make","Carts, cars, and bikes all use them, and they help carry heavy loads. What do wheels do for people?"],
["Mr. Ortiz","The details: he teaches after school, the lessons are free, he lends tools, and kids now fix their own tires. Who is it about, and what does he do?"],
["Electric cars run on batteries","The paragraph gives good things (quiet, no exhaust) and a bad thing (charging). Which choice covers both sides?"],
["Bees make honey","The details: bees make honey, they help flowers grow, and without them plants would suffer. What do these show about bees?"],
["Before a trip","The details: tires, gas, lights, and brakes. What are all four examples of?"],
["hibernation","The details name something bears do, give it a name, and tell what happens to their hearts. What is the behavior?"],
["no air or water","No air, no water, extreme heat and cold, and long-lasting footprints. These all compare the Moon with something. What?"],
["Fire drills","The details: leaving safely, walking quickly and quietly, and staying calm. What is the purpose of fire drills?"],
["more than books","The first sentence says libraries are “more than books,” and the rest lists movies, computers, clubs, and classes. Which choice covers that list?"],
["Changing a car's oil","Old oil gets thick and dirty so parts wear out, while fresh oil keeps things smooth. What does changing it on time do for the engine?"],
["Frogs start life","Eggs, then tadpoles, then legs and no tail, then frogs. What is happening to the animal across those steps?"],
["top athletes sleep","The details: athletes sleep eight hours, muscles repair, reactions stay sharp, and tired players make mistakes. What does sleep do for them?"],
["Wright brothers","They ran a bicycle shop, and their skills with gears, chains, and light frames helped them. What connects the shop to the airplane?"],
["football field blindfolded","The football-field comparison shows how far you travel while looking away. Why does the paragraph say texting is illegal?"],
["pay well","Electricians, welders, and mechanics learn through training, and these trades are in demand. What does that say about careers?"],
["getting more common","The details: cheaper batteries, more charging stations, longer range. What is changing about electric cars?"],
["Lightning is hotter","The details: hotter than the Sun's surface, and air bursting outward makes thunder. Which choice covers both?"],
["Practicing a little","The details: daily practice beats cramming, the brain needs time, and short steady practice builds memory. What does the paragraph recommend?"],
["Bridges must handle","The details: heavy loads, wind, and temperature changes, and engineers test models and use steel. What is the engineers' goal?"],
["car capital","The details: Henry Ford built factories near Detroit, and major car companies still have headquarters there. What does that show about Michigan?"]
];
var IDIOMH=[
["quiet as a mouse","Think of how little noise a mouse makes. A comparison with “as… as” pushes a quality to the extreme."],
["busy as a bee","Bees buzz from flower to flower and never stop. Which quality does that picture show about a person?"],
["under the weather","Nobody is really beneath the weather. People say it when they stay home from school. How are they feeling?"],
["heart of gold","Gold is precious and valuable. Imagine someone whose heart is made of that. What are they like on the inside?"],
["cats and dogs","Cats and dogs do not really fall from the sky. It is an over-the-top picture of weather. How hard would it be pouring?"],
["piece of cake","Cake is easy and enjoyable to eat. How does a job feel if it is that simple?"],
["break a leg","Nobody really wants a broken leg. Performers say this before a show to wish each other something. What do you wish someone before a performance?"],
["hit the sack","A sack here is a bed. When do people hit the bed?"],
["was a zoo","Picture a zoo full of animals making noise and running around. What would a classroom like that be?"],
["Time is money","People say this to remind us that wasting time costs us the way wasting money does. What does that say about how valuable time is?"],
["wind whispered","Wind cannot really talk. What is it called when a non-living thing is described doing something a person does?"],
["Spill the beans","Imagine knocking over a jar of beans so everyone sees what was inside. What do you do with a secret when you do that?"],
["cold feet","When your feet go cold you want to stop and back away. When do people feel that right before a big event?"],
["midnight oil","Before electricity, people burned oil lamps late at night to keep working. What would someone who does that be doing?"],
["blessing in disguise","A blessing is something good. “In disguise” means it did not look good at first. What happens to the bad thing?"],
["drawing board","A drawing board is where plans get drawn. If the plan failed, what do you do there?"],
["simile","A simile compares two things using the word “like” or “as.” Check each choice for one of those words."],
["metaphor","A metaphor says one thing IS another, with no “like” or “as.” Find the choice that makes that kind of statement."]
];
var TXTH=[
["hard words mean","It works like a mini-dictionary for the book's tricky words, usually near the back."],
["lists topics in ABC","It is the alphabetical list near the back that sends you to a page number for any topic."],
["page numbers for","You want to jump straight to a topic. Which part of a book is alphabetical and lists page numbers for topics?"],
["parts list","Before you start building, you check the box against this list. What does it help you check?"],
["numbered list","The numbers tell you an order. What kind of directions have to be done in order?"],
["diagram with labels","Labels are words with lines that point at the picture. What do the lines point at?"],
["bold heading","A heading is like a title for the part underneath it. What does a title tell you?"],
["caption under","A caption is the short line of words next to a picture. What does it explain?"],
["where to find each chapter","It is the list at the very front that shows each chapter and the page it starts on."],
["warning in a manual","Warnings exist because something could go wrong. What do they help you do?"]
];
var CEH={"tire went flat":["A car cannot roll well on a flat tire. What does the driver have to do before the trip can go on?","Someone had to stop and fix something on the car. What went wrong that made that necessary?"],"battery died":["A car's battery gives the electric spark to get going. What happens when there is none?","A car would not start. Which part loses power and causes that?"],"filled the gas tank":["More gas in the tank changes how far you can drive. What does that let the truck do?","A truck could go farther. What did Dad do that gave it more to burn?"],"touched the hot pan":["Touching something hot hurts right away. What is the usual reaction?","Someone yelled in pain. What did he touch?"],"oven was too hot":["Food left in a too-hot oven gets too much heat. What happens to cookies then?","Cookies burned. What was wrong with the oven?"],"rained all day":["Rain soaks the ground. What does the ground become?","A field was muddy. What kind of weather caused that?"],"did not charge her phone":["A phone runs on a battery. What happens when it has no power left?","A phone shut off. What did Ana forget to do?"],"saved her money":["Saving money for a while builds up what you can spend. What could that let her do?","She could buy a bike. What did Rosa do earlier to make that possible?"],"sun came out":["Warm sunshine adds heat to cold things. What happens to snow?","Snow started to melt. What changed in the sky?"],"brakes squeaked":["A squeak means the brake parts are worn. What would a mechanic do about it?","A mechanic replaced parts. What sound told the owner something was wrong?"],"knocked down a tree":["A fallen tree lands where cars drive. What would that do to the road?","A road was blocked. What happened to cause it?"],"snowed overnight":["Deep snow makes roads dangerous for buses. What would a school decide?","School was canceled. What happened to the weather overnight?"],"bridge was closed":["A closed bridge cannot be crossed. What would drivers have to do?","Drivers went a different way. What was wrong with the usual way?"],"forgot his coat":["Going outside in cold weather without a coat is a problem. How would he feel?","He felt cold. What did he forget?"],"ice melted":["Melting turns solid ice into water. What happens to the puddle?","A puddle grew bigger. What happened to the ice next to it?"],"studied hard":["Hard work before a test usually pays off. What does she get?","She got a good grade. What did she do before the test?"],"dog barked":["A loud noise near a sleeping baby does something. What?","A baby woke up. What loud thing happened?"],"got no water":["Plants need water to stand up straight. What happens when they get none?","Plants drooped. What did they not get?"]};
function ctxHint(it){var m=String(it.p).match(/<b>([^<]+)<\/b>/g),w=m?m[m.length-1].replace(/<[^>]*>/g,"").toLowerCase():"";return CTXH[w]||null}
function substrHint(arr,text){var i,t=text.toLowerCase();for(i=0;i<arr.length;i++)if(t.indexOf(arr[i][0].toLowerCase())>=0)return arr[i][1];return null}
var ROOTH={"photograph":["The other half, “graph,” has to do with writing or drawing. Put light and drawing together.","Look for a choice that begins with the root for “light” (photo) and ends with the root for “write” (graph)."],"biology":["The ending “ology” means the study of. Put that together with life.","Look for the choice that joins the root for “life” (bio) with “ology,” which means the study of."],"thermometer":["The ending “meter” means measure. Put that together with heat.","Look for a choice that joins the root for “heat” (therm) with the root for “measure” (meter)."],"telephone":["The other half, “phone,” means sound or voice. Put far and sound together.","Look for a choice that joins the root for “far” (tele) with the root for “sound” (phone)."],"autograph":["“auto” means self and “graph” means write. Put the two together.","Look for a choice built from “auto,” which means self, and “graph,” which means write."],"automatic":["“Matic” is about acting or moving. Put it together with self.","Look for a choice that begins with “auto,” the root for self."],"microphone":["“Micro” means very small and “phon” means sound. What would you use to catch small sounds?","Look for a choice that has “micro,” meaning very small, and “phone,” meaning sound."],"portable":["The ending “able” means can be done. Put it together with carry.","Look for a choice with “port,” which means carry, and “able,” which means can be done."],"telescope":["“Scope” means to look at. Put it together with far.","Look for a choice that joins “tele,” meaning far, with “scope,” meaning to look."],"construct":["“Con” means together. What are you doing when you put things together using “struct,” the root for build?","Look for a choice that has “struct,” the root for build."],"aquarium":["An aquarium holds a particular kind of living thing. Think of the root for water.","Look for a choice that begins with “aqua,” the root for water."],"structure":["Adding “ure” turns the verb into the result of the action. What is the result of building?","Look for a choice that has “struct,” the root for build, and names a thing, not an action."],"transport":["“Trans” means across. Put it together with carry.","Look for a choice that has “port,” the root for carry, with a front piece meaning across."],"predict":["“Pre” means before. Put it together with say.","Look for a choice with “dict,” the root for say, and “pre,” which means before."],"hydrant":["A hydrant sits on the street for firefighters. What do they need from it, using the root for water?","Look for a choice that begins with “hydr,” the root for water."],"aerospace":["“Space” is the other half. Put it together with the root for air.","Look for a choice that has “aero,” the root for air."],"spectator":["A spectator sits in the stands. What do they do there, using the root for see?","Look for a choice with “spect,” the root for see."],"mechanic":["“Ic” often means a person or thing connected to something. Put that together with machine.","Look for a choice that begins with “mech,” the root for machine."],"describe":["“De” means down and “scrib” means write. What do you do when you put something down in words?","Look for a choice that has “scrib,” the root for write."]};
var PREFM={non:"not",dis:"not",un:"not",re:"again",pre:"before",mis:"wrongly",over:"too much",under:"too little"},SUFM={ness:"the state of being",less:"without",ful:"full of",ing:"something happening right now",ed:"something that already happened",er:"a person who",ly:"in a way"};
function affixSplit(word,map){var k,best=null;for(k in map){if(word.indexOf(k)===0&&word.length-k.length>=2&&(!best||k.length>best.k.length))best={k:k,base:word.slice(k.length)}}return best}
function sufSplit(word){var k,best=null;for(k in SUFM){if(word.length-k.length>=2&&word.slice(-k.length)===k&&(!best||k.length>best.k.length))best={k:k,base:word.slice(0,-k.length)}}return best}
function affixHint(it,back,isSuffix){
  var a=listAns(it).toLowerCase();
  if(back){var s=isSuffix?sufSplit(a):affixSplit(a,PREFM);if(!s)return null;
    return isSuffix?"Start with the base word “"+s.base+"”. Look for the choice that adds a small ending meaning “"+SUFM[s.k]+"”.":"The base word is “"+s.base+"”. Look for the choice that is “"+s.base+"” with a small piece in front meaning “"+PREFM[s.k]+"”."}
  var w=(plain(it.p).match(/What does (\w+) mean/i)||[])[1];if(!w)return null;w=w.toLowerCase();
  var sp=isSuffix?sufSplit(w):affixSplit(w,PREFM);if(!sp)return null;
  return isSuffix?"Split “"+w+"” into “"+sp.base+"” and the ending “"+sp.k+"”. The ending means “"+SUFM[sp.k]+"”. Combine that with “"+sp.base+"”.":"Split “"+w+"” into the front piece “"+sp.k+"” and “"+sp.base+"”. The front piece means “"+PREFM[sp.k]+"”. Combine that with “"+sp.base+"”."}
HINTFN.ctx2=ctxHint;HINTFN.ctx=ctxHint;
HINTFN.main2=function(it){return substrHint(MAINH,plain(it.p))};HINTFN.main=HINTFN.main2;
HINTFN.inf2=function(it){return substrHint(INFH,plain(it.p))};HINTFN.inf=HINTFN.inf2;
HINTFN.pass=function(it){var v=plain(it.v||""),k;for(k in PASSH){var pq=k.split("|");if(v.indexOf(pq[0])===0&&plain(it.p).replace(/\s+/g," ").trim()===pq[1])return PASSH[k]}return null};
HINTFN.fig=function(it){return substrHint(IDIOMH,plain(it.p)+" "+listAns(it))};HINTFN.figw=HINTFN.fig;
HINTFN.txt=function(it){return substrHint(TXTH,plain(it.p))};
HINTFN.prew=function(it){return affixHint(it,true,false)};HINTFN.sufw=function(it){return affixHint(it,true,true)};
HINTFN.pre=function(it){return affixHint(it,false,false)};HINTFN.suf=function(it){return affixHint(it,false,true)};
HINTFN.root=function(it){var w=(plain(it.p).match(/What does (\w+) mean/i)||[])[1];return w&&ROOTH[w.toLowerCase()]?ROOTH[w.toLowerCase()][0]:null};
HINTFN.rootw=function(it){var r=ROOTH[listAns(it).toLowerCase()];return r?r[1]:null};
HINTFN.ce=function(it){var p=plain(it.p).toLowerCase(),k;for(k in CEH)if(p.indexOf(k)>=0)return CEH[k][0];return null};
HINTFN.ce2=function(it){var a=listAns(it).toLowerCase(),k;for(k in CEH)if(a.indexOf(k)>=0)return CEH[k][1];return null};
HINTFN.rd=function(it,p){var kind=String(p[1]||"").split(".").pop(),n=(plain(it.p).match(/What is the (\w+) like/)||[])[1];
  if(kind==="adj"&&n)return"The story says who has the "+n+". Whatever describes the "+n+" sits right in front of that word in the story.";
  return"The story says who has something. The answer is everything the person has, so include the describing word that goes with the thing.";};
HINTFN.sq=function(it){var q=plain(it.p).toLowerCase(),t=(String(it.sg).split("|")[1]||"").replace(/\d+$/,"").trim();
  if(/first/.test(q))return"Picture really doing this: "+t+". What would you have to do before any other step could happen?";
  if(/last/.test(q))return"Picture really doing this: "+t+". What would you do once everything else is finished?";
  return"Picture really doing this: "+t+". Which step needs the earlier steps done first?"};
HINTFN.ins=function(it){var q=plain(it.p),m=q.match(/steps to (.+?)\. Which step comes right after “(.+?)”/);if(!m)return null;return"Imagine really doing this job: "+m[1]+". After you "+m[2].toLowerCase()+", what is still left to do before the next listed step could make sense?"};
LE.realHint=function(it,stepId){
  var sg=String(it.sg||"").split("|"),fn=HINTFN[sg[0]],h=null;
  if(!fn)return null;try{h=fn(it,sg)}catch(e){h=null}
  return h&&String(h).length>12?h:null;
};
LE.safeHint=function(it,stepId){
  var h=plain(it.hn||""),right=it.o.filter(function(o){return o.ok})[0],ans=right?plain(right.h):"",wr=it.o.filter(function(o){return!o.ok}).map(function(o){return plain(o.h)});
  function leaks(t){return hintWord(t,ans)&&!wr.some(function(w){return hintWord(t,w)})}
  var rh=LE.realHint(it,stepId);if(rh&&!leaks(rh)&&!(/___/.test(rh)&&false))return rh;
  if(!h||GENERIC_H.indexOf(h)>=0||leaks(h)){var L=LE.STEPLESSON[stepId],fb=[];if(L&&L.hint)fb.push(L.hint);if(L)fb.push("Tap 📘 Lesson to read about it again. Cross out the choices that can't be right.");fb.push("Read it again slowly. Cross out the choices that can't be right, then pick from the rest.","Look at each choice carefully. Cross out any that can't be right.","Read the question once more, and look closely at every choice.");
    h=fb.filter(function(x){return!leaks(x)})[0]||"Look closely at every choice."}
  return h;
};

/* ===== ADAPTIVE ENGINE ===== */
var STR=[],LEN={};LE.TOTAL=0;LE.STR=STR;
LE.clock=function(){return Date.now()};
LE.REWARDS=[];LE.TK=10;LE.MINC=12;
LE.PROFILES={
  workshop:{strands:["M","L","S"],split:[],w:{M:.4,L:.35,S:.25},rewards:[{id:"lock",at:0},{id:"gear",at:0},{id:"gp",at:6},{id:"power",at:4},{id:"launch",at:8},{id:"spark",at:12},{id:"lever",at:16},{id:"teardown",at:20}]},
  lockandlaunch:{strands:["M","W","L","K","S"],split:["M"],w:{M:.3,W:.2,L:.2,K:.12,S:.18},rewards:[{id:"gp",at:0},{id:"lock",at:0},{id:"launch",at:0},{id:"power",at:0},{id:"gear",at:14},{id:"spark",at:34},{id:"lever",at:56},{id:"teardown",at:80}]}
};
LE.profile="workshop";
LE.use=function(name){
  var P=LE.PROFILES[name]?LE.PROFILES[name]:LE.PROFILES.workshop;LE.profile=LE.PROFILES[name]?name:"workshop";
  STR.length=0;Object.keys(LEN).forEach(function(k){delete LEN[k]});var out={},tot=0;
  P.strands.forEach(function(s){
    STR.push(s);var base=LE.BASE[s],arr=[];
    base.forEach(function(b){
      if(P.split.indexOf(s)>=0){[[0,1," (basic)"],[2,3," (challenge)"]].forEach(function(h){var i=arr.length;arr.push({id:s+pad2(i+1),i:i,s:s,t:b.t+h[2],tf:b.tf,g:b.g,dlo:h[0],dhi:h[1]})})}
      else{var j=arr.length;arr.push({id:s+pad2(j+1),i:j,s:s,t:b.t,tf:b.tf,g:b.g,dlo:0,dhi:3})}
    });
    out[s]=arr;LEN[s]=arr.length;tot+=arr.length;LE.STRANDS[s].w=P.w[s];
  });
  LE.STEPS=out;LE.TOTAL=tot;LE.REWARDS=P.rewards.slice();return LE;
};
LE.stepById=function(id){var a=LE.STEPS[id.charAt(0)];return a?a[parseInt(id.slice(1),10)-1]:null};
var CALM=["spark","lock","teardown"];
function dayNum(){return Math.floor((LE.clock()-new Date(LE.clock()).getTimezoneOffset()*-60000)/864e5)}
function dayStr(){var d=new Date(LE.clock());return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())}
function coreKey(it){var r=it.o.filter(function(o){return o.ok})[0],ans=r?plain(r.h):"";if(it.o.length<=2||!ans)ans=plain(it.p)+"#"+ans+(ans?"":String(it.sg));return hash(ans)}
function hash(s){var h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)}
LE.newState=function(){var pos={},rq={};STR.forEach(function(s){pos[s]=0;rq[s]=[]});return{v:1,prof:LE.profile,placed:false,pos:pos,st:{},en:0,cs:0,wr:0,relief:false,bonus:false,rw:{last:0,n:0,hist:[]},pref:{},unl:LE.REWARDS.filter(function(x){return x.at===0}).map(function(x){return x.id}),hist:[],errs:{},rq:rq,tot:{n:0,c:0},ses:0,ts:0}};
function stepState(ad,id){var s=ad.st[id];if(!s){var sp=LE.stepById(id);s=ad.st[id]={p:.25,n:0,c:0,h:"",d:sp?sp.dlo:0,sc:0,k:0,e:{},m:0,due:0,iv:0,s:[],t:0,l:{}}}return s}
LE.level=function(ad){var t=Math.max(LE.done(ad),ad.hw||0);return Math.max(1,Math.min(LE.TOTAL,t+1))};
LE.done=function(ad){var t=0;STR.forEach(function(s){t+=ad.pos[s]||0});return t};
LE.stepAt=function(strand,i){return LE.STEPS[strand][Math.max(0,Math.min(LEN[strand]-1,i))]};
LE.bkt=function(p,ok){var slip=.1,guess=.22,T=.12,post=ok?(p*(1-slip))/(p*(1-slip)+(1-p)*guess):(p*slip)/(p*slip+(1-p)*(1-guess));return post+(1-post)*T};
LE.dueSteps=function(ad){
  var t=dayNum(),out=[];
  Object.keys(ad.st).forEach(function(id){var s=ad.st[id];if(s.m&&s.due<=t)out.push({id:id,strand:id.charAt(0),i:parseInt(id.slice(1),10)-1,due:s.due})});
  return out.sort(function(a,b){return a.due-b.due});
};
/* ---------- choosing and building an item ---------- */
LE.build=function(ad,strand,i,kind,dOverride){
  var step=LE.stepAt(strand,i),s=stepState(ad,step.id),d=dOverride!==undefined?dOverride:s.d,it=null,tries=0;
  d=Math.max(step.dlo,Math.min(step.dhi,d));
  if(kind==="reteach"||kind==="review")d=Math.max(step.dlo,Math.min(d,Math.min(step.dhi,2)));
  var rc=s.rc||(s.rc=[]),best=null,fb=null;
  while(tries++<28){it=step.g(d);if(!it)continue;var h0=hash(it.sg),ck=coreKey(it),fm=String(it.sg).split("|")[0];
    var okS=s.s.indexOf(h0)<0,okC=rc.indexOf(ck)<0,okF=tries>14||fm!==s.lf;
    if(okS&&okC&&okF){best=it;break}if(!fb&&okS&&okC)fb=it}
  it=best||fb||it||step.g(d);
  s.s.push(hash(it.sg));if(s.s.length>30)s.s.shift();rc.push(coreKey(it));if(rc.length>6)rc.shift();s.lf=String(it.sg).split("|")[0];
  it.hn=LE.safeHint(it,step.id);it.les=!!LE.STEPLESSON[step.id];
  return{id:step.id,strand:strand,i:step.i,d:d,kind:kind,t:step.t,item:it,tf:step.tf};
};
/* ---------- placement ("find your starting level") ---------- */
LE.placeInit=function(ad){
  ad.pl={n:0,s:{}};STR.forEach(function(s){var i=Math.round(LEN[s]*.18);ad.pl.s[s]={i:i,k:0,w0:0,done:0,last:1,tr:[i]}});
};
var JUMPS=[6,4,3,2,1,1,1];
function pf(s){return LEN[s]>40?Math.min(1.5,LEN[s]/34):1}
function poff(s){return LEN[s]>40?Math.round(2.8*pf(s)):2}
LE.placeNext=function(ad){
  if(!ad.pl)LE.placeInit(ad);
  var order=STR.filter(function(s){return !ad.pl.s[s].done});
  if(!order.length)return null;
  var strand=order[ad.pl.n%order.length];ad.pl.n++;
  var ps=ad.pl.s[strand];
  var a=LE.build(ad,strand,ps.i,"placement",1);
  stepState(ad,a.id).s.pop();// placement items do not count as 'seen'
  a.ps=true;return a;
};
LE.placeAnswer=function(ad,a,ok){
  var ps=ad.pl.s[a.strand],j=Math.max(1,Math.round(JUMPS[Math.min(ps.k,JUMPS.length-1)]*pf(a.strand)));
  ps.k++;ps.last=ok?1:0;
  if(!ok&&ps.k<=3&&ps.w0===ps.k-1)ps.w0++;
  if(ok)ps.i=Math.min(LEN[a.strand]-1,ps.i+j);else ps.i=Math.max(0,ps.i-j);
  ps.tr.push(ps.i);
  if(ps.w0>=3){ps.i=0;ps.tr=[0];ps.done=1}
  if(ps.k>=(STR.length>3?6:7))ps.done=1;
  var all=STR.every(function(s){return ad.pl.s[s].done});
  if(all)return LE.placeFinish(ad);
  return null;
};
LE.placeFinish=function(ad){
  var t=dayNum(),out={};
  STR.forEach(function(s){
    var ps=ad.pl.s[s],tr=ps.tr.slice(-4),avg=tr.reduce(function(a,b){return a+b},0)/tr.length,est=Math.max(0,Math.min(LEN[s]-1,Math.round(avg)-poff(s)));
    ad.pos[s]=est;out[s]=est;
    for(var i=0;i<est;i++){var st=stepState(ad,LE.STEPS[s][i].id);if(!st.m){st.m=1;st.p=.8;st.iv=3;st.due=t+2+(i%7);st.s=[]}}
  });
  ad.placed=true;ad.pl=null;LE.checkUnlocks(ad);LE.snapshot(ad);return{placed:out};
};
/* ---------- answering ---------- */
LE.answer=function(ad,a,res){
  var out={ok:!!res.ok,events:[]},s=stepState(ad,a.id),t=dayNum(),tf=a.tf||15,ok=!!res.ok&&!res.idk;
  ad.tot.n++;if(ok)ad.tot.c++;
  var d0=ad.day||(ad.day={d:dayStr(),n:0,c:0});if(d0.d!==dayStr()){ad.day={d:dayStr(),n:0,c:0};d0=ad.day}d0.n++;if(ok)d0.c++;
  if(a.kind==="placement"){LE.addErr(ad,a,res,out);var pr=LE.placeAnswer(ad,a,ok);if(pr)out.placed=pr.placed;return out}
  var w=1;if(ok&&res.hints)w=.4;else if(ok&&res.t>tf*2.5)w=.6;
  var p0=s.p,pn=LE.bkt(p0,ok);s.p=p0+(pn-p0)*(ok?w:1);s.n++;if(ok)s.c++;
  s.h=(s.h+(ok?"1":"0")).slice(-10);s.t=s.t?s.t*.7+res.t*.3:res.t;
  var stp=LE.stepAt(a.strand,a.i);
  if(ok&&!res.hints){s.sc++;if(s.sc>=2&&res.t<=tf*1.8&&s.d<stp.dhi){s.d++;s.sc=0}}
  else if(!ok){s.sc=0;s.d=Math.max(stp.dlo,s.d-1)}
  if(ok&&a.d>=Math.min(stp.dhi,2))s.k++;
  LE.addErr(ad,a,res,out);
  if(ok){ad.cs++;ad.wr=0;ad.tk=(ad.tk||0)+1}
  else{ad.cs=0;ad.wr++;if(ad.wr>=3){ad.relief=true;ad.wr=0;s.d=stp.dlo;out.relief=true}}
  if(a.kind==="learn"){
    var last10=s.h.slice(-10),c10=(last10.match(/1/g)||[]).length;
    var pass=s.p>=.92&&s.c>=LE.MINC&&c10>=8&&(s.k>=3||s.n>=30);
    var rec=s.h.slice(-8),c8=(rec.match(/1/g)||[]).length;
    if(!pass&&s.n>=8&&rec.length>=8&&c8<=3){
      var fr0=ad.pos[a.strand],drop=Math.min(fr0,c8<=1?3:(c8<=2?2:1)),k2;
      if(fr0>0){for(k2=1;k2<=drop;k2++){var pst=LE.stepAt(a.strand,fr0-k2),pv=stepState(ad,pst.id);pv.m=0;pv.p=Math.min(pv.p,.6);pv.h="";pv.n=Math.min(pv.n,3);pv.d=pst.dlo;pv.sc=0;pv.k=0}
        ad.pos[a.strand]=fr0-drop;s.h="";s.n=0;s.c=0;s.d=stp.dlo;s.sc=0;s.p=.3;s.k=0;out.fallback={strand:a.strand,to:fr0-drop,title:LE.stepAt(a.strand,fr0-drop).t}}
      else{s.h="";s.n=Math.min(s.n,4);s.d=stp.dlo;s.sc=0;s.p=.3;out.fallback={strand:a.strand,to:0,title:LE.stepAt(a.strand,0).t}}
    }
    var stuck=false;
    if(pass){
      s.m=1;s.iv=1;s.due=t+1;
      var from=ad.pos[a.strand];if(from<LEN[a.strand]){ad.pos[a.strand]=from+1}
      var quick=false,skipped=0;ad.fz=ad.fz||{};ad.fz[a.strand]=quick?(ad.fz[a.strand]||0)+1:0;
      if(ad.fz[a.strand]>=2){var sk=Math.min(2,LEN[a.strand]-ad.pos[a.strand]),q2;for(q2=0;q2<sk;q2++){var sps=LE.stepAt(a.strand,ad.pos[a.strand]+q2),sst=stepState(ad,sps.id);sst.m=1;sst.p=.8;sst.iv=3;sst.due=t+3+q2}ad.pos[a.strand]+=sk;skipped=sk;ad.fz[a.strand]=0}
      ad.bonus=true;
      var tot=LE.done(ad),fresh=tot>(ad.hw||0);if(fresh)ad.hw=tot;
      out.levelUp={strand:a.strand,from:from,to:ad.pos[a.strand],done:LE.stepAt(a.strand,from).t,next:ad.pos[a.strand]<LEN[a.strand]?LE.stepAt(a.strand,ad.pos[a.strand]).t:null,restored:!fresh};
      var un=LE.checkUnlocks(ad);if(un.length)out.unlocked=un;if(!fresh)ad.bonus=false;LE.compact(ad);
      out.levelUp.skipped=skipped;out.finished=ad.pos[a.strand]>=LEN[a.strand];
    }
  }else{
    if(ok){s.iv=Math.min(60,Math.round((s.iv||1)*2.4+.5));s.due=t+s.iv;s.p=Math.max(s.p,a.kind==="reteach"?Math.min(.95,s.p+.2):.9)}
    else{s.p=Math.min(s.p,.55);s.iv=1;s.due=t+1;var q=ad.rq[a.strand];if(q.indexOf(a.i)<0&&q.length<3)q.push(a.i)}
  }
  out.mastery=Math.round(s.p*100);
  ad.en=Math.min(100,Math.round((ad.tk||0)/LE.TK*100));LE.snapshot(ad);
  return out;
};
LE.addErr=function(ad,a,res,out){
  if(res.ok||!res.opt||!res.opt.e)return;var code=res.opt.e,s=stepState(ad,a.id);
  s.e[code]=(s.e[code]||0)+1;ad.errs[code]=(ad.errs[code]||0)+1;
  if(s.e[code]>=3&&!s.l[code]&&LE.LESSON[code]){out.lesson=code;s.l[code]=1;s.e[code]=0}
};
LE.snapshot=function(ad){
  var ds=dayStr(),h=ad.hist,last=h[h.length-1],d=ad.day||{n:0,c:0};
  if(!last||last.d!==ds){last={d:ds,n:0,c:0};h.push(last);if(h.length>280)h.shift()}
  STR.forEach(function(s){last[s]=ad.pos[s]||0});last.n=d.n;last.c=d.c;
};
LE.compact=function(ad){Object.keys(ad.st).forEach(function(id){var s=ad.st[id];if(s.m&&s.s&&s.s.length>6)s.s=s.s.slice(-6);if(s.m){delete s.rc;delete s.lf}});if(ad.hist.length>240)ad.hist=ad.hist.slice(-240)};
LE.checkUnlocks=function(ad){
  var tot=LE.done(ad),n=[];
  LE.REWARDS.forEach(function(r0){if(r0.at<=tot&&ad.unl.indexOf(r0.id)<0){ad.unl.push(r0.id);n.push(r0.id)}});
  return n;
};
/* ---------- rewards: the program decides when ---------- */
LE.chooseReward=function(ad,relief){
  var last=ad.rw.hist.slice(-2).map(function(x){return x.g}),best=null,bs=-1e9;
  ad.unl.forEach(function(g){
    var sc=(last.indexOf(g)<0?2:0)+(ad.pref[g]===undefined?(g==="gp"?.95:.5):ad.pref[g])*2+(g==="gp"?.8:(g==="lock"||g==="power"?.7:0))+Math.random();
    if(relief&&CALM.indexOf(g)>=0)sc+=1.5;
    if(g===last[last.length-1])sc-=3;
    if(sc>bs){bs=sc;best=g}
  });
  return best||"lock";
};
LE.rewardDue=function(ad,ctx){
  ad.relief=false;
  if((ad.tk||0)>=LE.TK){ad.tk-=LE.TK;ad.en=Math.round(ad.tk/LE.TK*100);return{kind:"reward",game:LE.chooseReward(ad,false),secs:120,why:"earned"}}
  if(ad.bonus&&ctx.sinceRw>=60&&(ctx.bonusN||0)<2){ad.bonus=false;return{kind:"reward",game:LE.chooseReward(ad,false),secs:75,why:"levelup"}}
  return null;
};
LE.rewardChoices=function(ad,n){
  var last=ad.rw.hist.slice(-1).map(function(x){return x.g}),fav={gp:1.6,lock:1.4,power:1.4};
  return ad.unl.slice().sort(function(a,b){function sc(g){return(fav[g]||0)+(ad.pref[g]===undefined?.5:ad.pref[g])-(last.indexOf(g)>=0?.8:0)}return sc(b)-sc(a)}).slice(0,n||3);
};
LE.afterReward=function(ad,game,rounds,secs,early){
  var rate=Math.min(1,(rounds/Math.max(.5,secs/60))/5),old=ad.pref[game]===undefined?.5:ad.pref[game],nv=early?Math.max(0,rate-.3):rate;
  ad.pref[game]=Math.round((old*.6+nv*.4)*100)/100;
  ad.rw.last=LE.clock();ad.rw.n++;ad.rw.hist.push({g:game,r:rounds,s:Math.round(secs)});if(ad.rw.hist.length>20)ad.rw.hist.shift();
  ad.en=Math.round((ad.tk||0)/LE.TK*100);ad.bonus=false;
};
/* ---------- what next? ---------- */
LE.chooseStrand=function(ad,ctx){
  var best=null,bs=-1e9,n=ctx.items+1;
  STR.forEach(function(s){
    if(ad.pos[s]>=LEN[s]&&STR.some(function(x){return ad.pos[x]<LEN[x]}))return;
    var sc=LE.STRANDS[s].w*n-(ctx.cnt[s]||0)+Math.random()*.4;
    if(ctx.run>=2&&ctx.last===s)sc-=3;
    if(sc>bs){bs=sc;best=s}
  });
  return best||STR[0];
};
LE.next=function(ad,ctx){
  if(!ad.placed){var pa=LE.placeNext(ad);if(pa)return{kind:"item",a:pa}}
  if(ctx.elapsed>=ctx.goal)return{kind:"end"};
  var rw=LE.rewardDue(ad,ctx);if(rw)return rw;
  var due=LE.dueSteps(ad),strand=LE.chooseStrand(ad,ctx),kind="learn",pickI=null;
  if(ad.rq[strand].length){kind="reteach";pickI=ad.rq[strand].shift()}
  else if(due.length&&((ctx.items<3)||(ctx.items>5&&Math.random()<.18))){var dd=due.filter(function(x){return x.strand===strand});var c=dd.length?dd[0]:due[0];kind="review";strand=c.strand;pickI=c.i}
  else if(ad.pos[strand]>=LEN[strand]){kind="review";pickI=LEN[strand]-1}
  else if(ctx.items>3&&ad.pos[strand]>=2&&Math.random()<.25){
    var mixed=[],q;for(q=Math.max(0,ad.pos[strand]-9);q<ad.pos[strand];q++){var ms=ad.st[LE.STEPS[strand][q].id];if(ms&&ms.m)mixed.push(q)}
    if(mixed.length){kind="review";pickI=mixed[r(0,mixed.length-1)]}
  }
  var cur=ad.pos[strand];
  if(ctx.relief){kind="confidence"}
  var a;
  if(kind==="confidence"){var m=Math.max(0,cur-1-r(0,3));a=LE.build(ad,strand,m,"review",0)}
  else a=LE.build(ad,strand,pickI!==null?pickI:cur,kind,undefined);
  return{kind:"item",a:a};
};
LE.lesson=function(code){return{title:LE.ERR[code]||"",html:LE.LESSON[code]||""}};
/* compact view for the dashboard */
LE.summary=function(ad){
  return{level:LE.level(ad),pos:ad.pos,placed:!!ad.placed,acc:ad.tot.n?Math.round(ad.tot.c/ad.tot.n*100):0,errs:ad.errs,due:LE.dueSteps(ad).length};
};

LE.BASE=LE.STEPS;LE.STEPS={};LE.use("workshop");

root.LE=LE;
if(typeof module!=="undefined")module.exports=LE;
})(typeof window!=="undefined"?window:globalThis);
