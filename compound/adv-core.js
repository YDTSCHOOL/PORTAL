/* Compound Advanced (weeks 26-35) and Expert (weeks 36-45): one hundred lessons written at a 10th-12th grade and early college level.
   Each lesson day: a longer lesson, 2 decision questions, a Case File and a Deep Dive.
   Same rules as the rest of the course: no typed math. Numbers are shown and explained, never asked. */
function advDay(w, d, o){
  const k = w+"-"+d;
  const steps = o.steps.map(s => ({h:s[0], t:s[1], b: typeof s[2]==="function" ? s[2] : () => s[2] ? work(s[2], s[3]||[], s[4]) : ""}));
  const practice = (o.dec||[]).map((x,i) => {
    const name = `adv${w}_${d}_${i}`;
    G[name] = rng => ({q:x[0], choices:shuffle(rng,[x[1],x[2],x[3],x[4]]), correctText:x[1], hint:x[6]||"Look back at the lesson. The reasoning is in it.", steps:[x[5]]});
    return name;
  });
  if(o.dive) DIVES[k] = {title:o.dive[0], sections:o.dive[1], qs:o.dive[2].map(q=>({q:q[0], choices:[q[1],q[2],q[3],q[4]], why:q[5]}))};
  if(o.kase) C(k, o.kase[0], o.kase[1], o.kase[2]);
  return {title:o.title, desc:o.desc, steps, practice, noWalk:true};
}
function advQuiz(w, title){
  return {quiz:true, title:"Week quiz", desc:`10 reading and decision questions from this week, ${PASS_MARK}% opens the next week`, steps:[
    {h:"Before the quiz", t:`<p>Ten questions from this week's Case Files and Deep Dives. No hints, one try each. You need ${PASS_MARK}% to open the next week.</p><p>These are harder than the earlier units. Read every choice before you pick: the wrong answers are built from the most common misunderstandings.</p>`,
     b:()=>work(`This week: ${title}`, WEEKS[w-1].days.filter(D=>!D.quiz).map(D=>D.title))}
  ], quizFrom: WEEKS[w-1] && WEEKS[w-1].days ? [] : []};
}
function advWeek(n, title, sub, days, gloss){
  const W = {title, sub, days:days.map((o,i)=>advDay(n, i+1, o))};
  addWeek(n, W);
  W.days.push(advQuiz(n, title));
  W.days[W.days.length-1].quizFrom = W.days.flatMap(D=>D.practice||[]);
  (gloss||[]).forEach(g => GLOSSARY.push([g[0], g[1], n]));
}
