// Wordhouse 100-day courses: one per level. Each day has must-do lessons and games, plus optional extras.
// Weekly rhythm: 5 learning days, a review-games day, a check-up test. Checkpoints every 10 days, mid test on Day 50, final on Day 100.
(function(){
const COURSES=[
 {id:"basics",title:"English Basics",lv:"basic",icon:"🌱",desc:"Everyday grammar, everyday words and clear sounds."},
 {id:"everyday",title:"Everyday English",lv:"intermediate",icon:"☕",desc:"Talk about your life, work and plans with ease."},
 {id:"confident",title:"Confident English",lv:"advanced",icon:"💪",desc:"Longer sentences, richer words, natural rhythm."},
 {id:"pro",title:"Pro English",lv:"pro",icon:"🚀",desc:"Expert grammar and precise words for work and study."},
 {id:"master",title:"Master English",lv:"master",icon:"👑",desc:"Rare words, fine shades of meaning, native-like flow."}];
const OUTCOMES={
 basics:["Introduce yourself and talk about your family, home and daily routine","Ask and answer simple questions (Where…? What time…? How much…?)","Shop, order food, ask for directions and book a room","Say what you did yesterday and what you will do tomorrow","Understand people who speak slowly and clearly","Use about 1,000 everyday words"],
 everyday:["Chat about work, hobbies, travel and news","Tell a story about something that happened, in the right order","Give your opinion and a reason (I think… because…)","Handle travel, the doctor, the bank and phone calls","Write a clear, polite email","Understand the main points when people speak at normal speed"],
 confident:["Discuss many topics in detail and explain pros and cons","Take part in meetings and keep a conversation going","Follow films, podcasts and fast speech most of the time","Sound natural: linking, stress and the American T","Write detailed emails and short reports","Use about 4,000 words and many phrasal verbs"],
 pro:["Speak fluently at work without stopping to search for words","Lead meetings, present ideas and handle questions","Disagree, negotiate and give feedback politely","Use the words professionals use (insight, leverage, mitigate…)","Switch easily between formal and casual English","Understand fast native speech, accents and jokes"],
 master:["Express fine shades of meaning with the exact word","Use idioms and rare words naturally and correctly","Understand almost everything you hear or read","Persuade, tell stories and speak with style","Sound natural: native-like rhythm, melody and connected speech","Write and speak at the level of an educated native speaker"]};
const DAYS=100, SECS_ORDER=["grammar","better","accents","pron","sentences","phrasal","mistakes","spelling","writing"];
const SPEAK=["speak","talk","role"];
window.cs=null; window.CTASK=null;
const CS=()=>{ state.courses=state.courses||{}; return state.courses; };
const rec=cid=>{ const C=CS(); return C[cid]=C[cid]||{done:{},skip:0}; };

// Split every section's topics (in course order) into 5 parts, one per course
function topicsFor(ci){ const out=[]; const S=window.SECTIONS||{};
  SECS_ORDER.forEach(sec=>{ const X=S[sec]; if(!X) return; const ids=(X.units||[["",X.topics.map(t=>t.id)]]).flatMap(u=>u[1]).filter(id=>X.topics.some(t=>t.id===id));
    const a=Math.round(ids.length*ci/5), b=Math.round(ids.length*(ci+1)/5); ids.slice(a,b).forEach(id=>out.push({sec,id})); });
  // interleave sections so grammar comes most days, others in between
  const g=out.filter(x=>x.sec==="grammar"), o=out.filter(x=>x.sec!=="grammar"), mix=[]; let gi=0, oi=0;
  while(gi<g.length||oi<o.length){ if(gi<g.length) mix.push(g[gi++]); if(gi<g.length&&mix.length%3===1) mix.push(g[gi++]); if(oi<o.length) mix.push(o[oi++]); }
  return mix; }
const kindOf=d=>d===100?"final":d===50?"mid":d%10===0?"check":d%7===0?"week":d%7===6?"review":"learn";
const topicOf=x=>{ const S=(window.SECTIONS||{})[x.sec]; return S&&S.topics.find(t=>t.id===x.id); };
const KIND={final:["🏆","Final test"],mid:["⭐","Mid-course test"],check:["📝","Checkpoint test"],week:["🧩","Week check-up"],review:["🔁","Review games"],learn:["📘","Learn"]};

// Build the 100-day plan for a course (cached)
const PLANS={};
function plan(ci){ if(PLANS[ci]) return PLANS[ci]; const C=COURSES[ci], words=levelWords(C.lv), nCh=Math.max(1,Math.floor(words.length/20));
  const tops=topicsFor(ci), steps=tops.flatMap(x=>[{...x,part:"A"},{...x,part:"B"}]);
  const learnDays=[]; for(let d=1;d<=DAYS;d++) if(kindOf(d)==="learn") learnDays.push(d);
  const LD=learnDays.length, days={}; let lastSi=-1, lastCh=-1, covered=[], wcov=[], rot=0, since=[], wsince=[];
  for(let d=1;d<=DAYS;d++){ const k=kindOf(d), must=[], extra=[];
    if(k==="learn"){ const L=learnDays.indexOf(d);
      const si=Math.floor(L*steps.length/LD), ch=Math.min(nCh-1,Math.floor(L*nCh/LD));
      if(si!==lastSi&&steps[si]){ const s=steps[si]; lastSi=si; const t=topicOf(s); const k2="t_"+s.sec+"_"+s.id;
        if(s.part==="A"){ must.push({type:"lesson",key:k2,sec:s.sec,id:s.id,label:`Lesson: ${t.title}`,icon:t.icon}); must.push({type:"quiz",key:k2,sec:s.sec,id:s.id,label:`Game: ${t.title}`,sub:"Choose the answer · 70% to pass",icon:"🎯"}); covered.push(s); since.push(s); }
        else { const g=["rw","build","race"][si%3]==="build"&&t.qs.filter(q=>!q.p&&q.a.split(" ").length>=3).length<3?"rw":["rw","build","race"][si%3];
          const nm={rw:"Right or wrong?",build:"Build it",race:"Speed race"}[g];
          must.push({type:"tgame",key:k2+"_"+g,g,sec:s.sec,id:s.id,label:`${nm}: ${t.title}`,sub:"Practise what you learned · 70% to pass",icon:{rw:"✅",build:"🧱",race:"⏱️"}[g]}); }
      } else { // practice day: speaking + a fast game on something recent
        const sp=SPEAK[rot++%SPEAK.length], L2=LESSONS[sp]; must.push({type:"quiz",key:sp,min:0,label:`Speaking: ${L2.title}`,sub:L2.desc,icon:L2.icon,kind:sp});
        const r=covered[covered.length-1-(rot%Math.max(1,Math.min(4,covered.length)))]; if(r){ const t=topicOf(r); must.push({type:"tgame",key:"t_"+r.sec+"_"+r.id+"_race",g:"race",sec:r.sec,id:r.id,label:`Speed race: ${t.title}`,sub:"60 seconds · 70% right to pass",icon:"⏱️"}); } }
      if(ch!==lastCh){ lastCh=ch; const list=words.slice(ch*20,ch*20+20).map(W=>W.w); must.push({type:"words",ch,list,label:`20 new words (set ${ch+1})`,sub:list.slice(0,4).join(" · ")+" …",icon:"📖"}); must.push({type:"wgame",ch,list,label:"Word game: today's 20 words",sub:"14 of 20 right to pass",icon:"🎮"}); wcov.push(ch); wsince.push(ch); }
      else must.push({type:"wmix",label:"Word review game",sub:"Today's, yesterday's and due words",icon:"🔁"});
      extra.push({type:"better",label:"Say it better",icon:"💬"},{type:"shadow",label:"Shadow a real clip (Accents · 30-day plan)",icon:"🎧"});
    } else if(k==="review"){ must.push({type:"wmix",label:"Word review game",sub:"Today's, yesterday's and due words",icon:"🔁"});
      const r=since[since.length-1]||covered[covered.length-1]; if(r){ const t=topicOf(r); must.push({type:"tgame",key:"t_"+r.sec+"_"+r.id+"_race",g:"race",sec:r.sec,id:r.id,label:`Speed race: ${t.title}`,sub:"60 seconds",icon:"⏱️"}); }
      extra.push({type:"better",label:"Say it better",icon:"💬"});
    } else { // tests
      const n={final:30,mid:20,check:15,week:10}[k]; const scope=k==="final"?covered.slice():k==="mid"?covered.slice():since.slice();
      const wscope=(k==="final"||k==="mid")?wcov.slice():wsince.slice();
      must.push({type:"test",n,scope,wscope,label:`${KIND[k][1]}: ${n} questions`,sub:k==="final"?"Pass (70%) to complete the course":"70% to pass",icon:KIND[k][0]});
      if(k!=="week"||d%10===0){ since=[]; wsince=[]; } if(k==="week"){ since=[]; wsince=[]; }
    }
    days[d]={d,k,must,extra}; }
  return PLANS[ci]=days; }

const dayDone=(cid,d,ci)=>{ const P=plan(ci)[d], R=rec(cid); if(R.skip>=d) return true; const dn=R.done[d]||{}; return P.must.every((_,i)=>dn[i]); };
const curDay=(cid,ci)=>{ for(let d=1;d<=DAYS;d++) if(!dayDone(cid,d,ci)) return d; return DAYS+1; };
const lvCi=()=>Math.max(0,COURSES.findIndex(C=>C.lv===state.vlevel));
const courseOpen=ci=>ci<=lvCi()||(ci>0&&curDay(COURSES[ci-1].id,ci-1)>DAYS);
window.COURSES=COURSES;

// Home banner
window.courseBanner=()=>{ const ci=lvCi(), C=COURSES[ci], d=Math.min(DAYS,curDay(C.id,ci)), done=curDay(C.id,ci)>DAYS;
  return `<button class="cbanner" data-course="${ci}"><span class="cb-ico">${C.icon}</span><span class="cb-t"><b>${C.title} · 100-day course</b><span>${done?"Course complete! 🏆":`Day ${d} of ${DAYS} · ${KIND[plan(ci)[d].k][1]}`}</span><i class="cb-bar"><i style="width:${(Math.min(DAYS,curDay(C.id,ci)-1))/DAYS*100}%"></i></i></span><span class="cb-go">${done?"View":"Continue ▶"}</span></button>`; };
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-course]"); if(!b) return; openCourse(+b.dataset.course, b.classList.contains("cbanner")); });
window.openCourse=(ci,toDay)=>{ quiz=null; vs=null; ts=null; menu=null; const C=COURSES[ci]; window.CTASK=null;
  window.cs={ci,screen:toDay&&courseOpen(ci)&&curDay(C.id,ci)<=DAYS?"day":"overview",d:Math.min(DAYS,curDay(C.id,ci))}; render(); window.scrollTo(0,0); };

// Completion hook, called from lessons, games and tests
window.courseHook=(type,key,ratio)=>{ const T=window.CTASK; if(!T||!window.cs) return; const t=T.task;
  if(t.type!==type) return; if(t.key&&key!==undefined&&t.key!==key) return;
  const min=t.min!==undefined?t.min:.7; if(ratio!==undefined&&ratio<min) return;
  const R=rec(COURSES[T.ci].id); R.done[T.d]=R.done[T.d]||{}; if(!R.done[T.d][T.i]){ R.done[T.d][T.i]=1; state.coins+=5; save(); toast("Course task done ✓ +5 coins"); } };

function launch(ci,d,i,t){ window.CTASK={ci,d,i,task:t}; const done=()=>window.courseHook(t.type,t.key);
  if(t.type==="lesson") return openTopics(t.sec,t.id);
  if(t.type==="quiz"&&t.kind) return startQuiz(t.kind);
  if(t.type==="quiz") return startPlay(t.key);
  if(t.type==="tgame"){ const S=SECS()[t.sec], tp=S.topics.find(x=>x.id===t.id); ts={sec:t.sec,screen:"list"}; return window.startTopicGame(t.g,tp,"t_"+t.sec+"_"+t.id); }
  const all=LEVELS.flatMap(l=>levelWords(l)), byW=w=>all.find(x=>x.w===w);
  if(t.type==="words"){ const list=t.list.map(byW).filter(Boolean); vs={screen:"card",l:COURSES[ci].lv,si:-1,list,i:0,tab:"meaning"}; render(); return window.scrollTo(0,0); }
  if(t.type==="wgame") return startGame(COURSES[ci].lv,-1,null,t.list.map(byW).filter(Boolean));
  if(t.type==="wmix") return startGame(COURSES[ci].lv,-1);
  if(t.type==="better"){ window.CTASK=null; return openTopics("better"); }
  if(t.type==="shadow"){ window.CTASK=null; return openTopics("accents","plan"); }
  if(t.type==="test") return startTest(ci,d,i,t); }

function startTest(ci,d,i,t){ const qs=[], S=window.SECTIONS||{};
  const tq=[]; (t.scope.length?t.scope:topicsFor(ci).slice(0,3)).forEach(x=>{ const tp=topicOf(x); if(tp) tp.qs.forEach(q=>tq.push({p:q.p||"Which is correct?",a:q.a,opts:shuffle([q.a,...q.w]),y:q.y})); });
  const all=levelWords(COURSES[ci].lv), wq=[]; (t.wscope.length?t.wscope:[0]).forEach(ch=>all.slice(ch*20,ch*20+20).forEach(W=>wq.push(W)));
  const nw=Math.round(t.n*(tq.length?.4:1)), nt=t.n-Math.min(nw,wq.length);
  shuffle(wq).slice(0,nw).forEach(W=>{ const o=shuffle(all.filter(x=>x.mean!==W.mean)).slice(0,3).map(x=>x.mean); qs.push({p:`What does “${W.w}” mean?`,a:W.mean,opts:shuffle([W.mean,...o]),y:""}); });
  (tq.length?take(tq,nt):[]).forEach(q=>qs.push(q));
  window.cs={ci,screen:"test",d,i,t,qs:shuffle(qs),k:0,score:0}; render(); window.scrollTo(0,0); }

// Skip ahead: a test on everything before Day N
function startSkip(ci,d){ const P=plan(ci); const scope=[], wscope=new Set();
  for(let x=1;x<d;x++) P[x].must.forEach(t=>{ if(t.type==="lesson") scope.push({sec:t.sec,id:t.id}); if(t.type==="words") wscope.add(t.ch); });
  startTest(ci,d,-1,{type:"test",n:15,scope,wscope:[...wscope],skipTo:d}); }

window.renderCourse=()=>{ const v=$("view"), c=window.cs, C=COURSES[c.ci], R=rec(C.id), P=plan(c.ci), cur=curDay(C.id,c.ci);
  if(c.screen==="test"){ const q=c.qs[c.k];
    if(!q){ const ratio=c.qs.length?c.score/c.qs.length:0, ok=ratio>=.7;
      if(ok&&c.t.skipTo){ R.skip=Math.max(R.skip,c.t.skipTo-1); save(); }
      if(ok&&!c.t.skipTo){ window.CTASK={ci:c.ci,d:c.d,i:c.i,task:c.t}; window.courseHook("test",undefined,ratio); }
      const fin=ok&&c.d===DAYS&&!c.t.skipTo;
      v.innerHTML=`<div class="quiz result"><span class="eyebrow" style="color:var(--accent)">${C.title} · ${c.t.skipTo?`Unlock Day ${c.t.skipTo}`:`Day ${c.d}`}</span><div class="big">${c.score} / ${c.qs.length}</div>
        <h2>${fin?"🏆 Course complete!":ok?(c.t.skipTo?`Day ${c.t.skipTo} is open! 🔓`:"Passed ✓"):"Not yet"}</h2>
        <p class="sub">${fin?`You finished all 100 days of ${C.title}. ${COURSES[c.ci+1]?COURSES[c.ci+1].title+" is now open.":"You are a Wordhouse master!"}`:ok?"Great work.":`You need ${Math.ceil(c.qs.length*.7)} right. Look back at the lessons and try again.`}</p>
        <div class="qfoot" style="justify-content:center"><button class="btn ghost" id="cagain">Try again</button><button class="btn" id="cback">Back to the course</button></div></div>`;
      if(fin&&COURSES[c.ci+1]&&LEVELS.indexOf(state.vlevel)<LEVELS.indexOf(COURSES[c.ci+1].lv)){ state.vlevel=COURSES[c.ci+1].lv; save(); }
      $("cagain").onclick=()=>c.t.skipTo?startSkip(c.ci,c.t.skipTo):startTest(c.ci,c.d,c.i,c.t);
      $("cback").onclick=()=>{ window.CTASK=null; window.cs={ci:c.ci,screen:c.t.skipTo&&ok?"day":(ok?"day":"day"),d:c.t.skipTo&&ok?c.t.skipTo:c.d}; render(); };
      return; }
    v.innerHTML=`<div class="quiz"><div class="qhead"><span>${C.title} · ${c.t.skipTo?"Skip test":KIND[kindOf(c.d)][1]} · ${c.k+1} of ${c.qs.length}</span><span>Score ${c.score}</span></div>
      <div class="pbar"><i style="width:${c.k/c.qs.length*100}%"></i></div><div class="prompt">${esc(q.p)}</div>
      <div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-co="${i}">${esc(o)}</button>`).join("")}</div><div id="cfb" hidden></div></div>`;
    v.querySelectorAll("[data-co]").forEach(b=>b.onclick=()=>{ if(c.lock) return; c.lock=true; const ok=q.opts[+b.dataset.co]===q.a;
      v.querySelectorAll("[data-co]").forEach(x=>{ x.disabled=true; if(q.opts[+x.dataset.co]===q.a) x.classList.add("ok"); else if(x===b) x.classList.add("no"); });
      if(ok) c.score++; verdict($("cfb"),ok,q.a,esc(q.y||""),"",()=>{ c.lock=false; c.k++; render(); window.scrollTo(0,0); }); });
    return; }
  const tabs=`<div class="ctabs lvtabs" role="tablist" style="margin:10px 0 6px">${COURSES.map((X,i)=>`<button role="tab" aria-selected="${i===c.ci}" data-cc="${i}">${courseOpen(i)?"":"🔒 "}${X.icon} ${LEVEL_NAME[X.lv]}</button>`).join("")}</div>`;
  if(!courseOpen(c.ci)){ const prev=COURSES[c.ci-1];
    v.innerHTML=`<div class="sec-title"><div><span class="eyebrow" style="color:var(--accent)">100-day courses</span><h2>${C.icon} ${C.title}</h2></div></div>${tabs}
      <div class="jump locked-lv"><b>🔒 ${C.title} is locked</b><span>Finish ${prev.title} (all 100 days), or pass the ${LEVEL_NAME[C.lv]} test: 10 words, 7 right. Passing opens this course.</span>
      <div class="qfoot" style="justify-content:flex-start;margin:6px 0 0"><button class="btn small" id="cjump">⏭ Take the ${LEVEL_NAME[C.lv]} test</button></div></div>`;
    $("cjump").onclick=()=>{ window.cs=null; levelTest(C.lv,true); }; bindTabs(); return; }
  if(c.screen==="overview"){
    v.innerHTML=`<div class="sec-title"><div><span class="eyebrow" style="color:var(--accent)">100-day courses</span><h2>${C.icon} ${C.title}</h2></div></div>${tabs}
      <p class="sub">${esc(C.desc)} About 15 to 20 minutes a day. Each day opens when the one before is done.</p>
      <details class="cout"><summary><b>By the end you can…</b></summary><ul>${(OUTCOMES[C.id]||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>
      <div class="pbar" style="margin:6px 0"><i style="width:${(Math.min(DAYS,cur-1))/DAYS*100}%"></i></div><p class="from">${Math.min(DAYS,cur-1)} of ${DAYS} days done</p>
      ${cur<=DAYS?`<div class="qfoot" style="justify-content:flex-start"><button class="btn" data-cday="${cur}">▶ Continue: Day ${cur}</button></div>`:`<p><b>🏆 Course complete!</b></p>`}
      <div class="cgrid">${Array.from({length:DAYS},(_,j)=>{ const d=j+1, k=kindOf(d), dn=dayDone(C.id,d,c.ci), open=d<=cur;
        return `<button class="cday ${dn?"done":""} ${d===cur?"now":""} ${open?"":"lock"} k-${k}" data-cday="${d}" aria-label="Day ${d}">${dn?"✓":k==="learn"?d:KIND[k][0]}<em>${d}</em></button>`; }).join("")}</div>
      <p class="from">📘 learn · 🔁 review games · 🧩 week check-up · 📝 checkpoint · ⭐ Day 50 · 🏆 Day 100</p>`;
    v.querySelectorAll("[data-cday]").forEach(b=>b.onclick=()=>{ window.cs={ci:c.ci,screen:"day",d:+b.dataset.cday}; render(); window.scrollTo(0,0); });
    bindTabs(); return; }
  // day screen
  const d=c.d, D=P[d], open=d<=cur, dn=R.done[d]||{}, allDone=dayDone(C.id,d,c.ci);
  if(!open){ v.innerHTML=`<div class="quiz"><span class="eyebrow" style="color:var(--accent)">${C.title}</span><h2>🔒 Day ${d}</h2>
      <p class="sub">Day ${d} opens when Day ${d-1} is done. Already know this? Pass a 15-question test on Days 1 to ${d-1} (70%) and jump straight here.</p>
      <div class="qfoot"><button class="btn ghost" id="cov">All days</button><button class="btn" id="cskip">Test to unlock Day ${d}</button></div></div>`;
    $("cov").onclick=()=>{ window.cs={ci:c.ci,screen:"overview"}; render(); }; $("cskip").onclick=()=>startSkip(c.ci,d); return; }
  const row=(t,i,must)=>{ const ok=must&&(dn[i]||R.skip>=d); return `<div class="stage ${ok?"":""}"><div class="st-info"><b><span class="stepn ${ok?"ok":""}">${ok?"✓":t.icon}</span> ${esc(t.label)}</b>${t.sub?`<span>${esc(t.sub)}</span>`:""}</div>
      <div class="st-btns"><button class="btn small ${ok||!must?"ghost":""}" data-ct="${must?"m":"x"}${i}">${ok?"Again":"Start"}</button></div></div>`; };
  v.innerHTML=`<div class="sec-title"><div><span class="eyebrow" style="color:var(--accent)">${C.icon} ${C.title}</span><h2>Day ${d} of ${DAYS}</h2></div><p><span class="chip">${KIND[D.k][0]} ${KIND[D.k][1]}</span></p></div>
    <div class="pbar" style="margin:4px 0 10px"><i style="width:${D.must.filter((_,i)=>dn[i]||R.skip>=d).length/D.must.length*100}%"></i></div>
    ${allDone?`<div class="jump"><b>🎉 Day ${d} complete!</b><span>${d<DAYS?`Day ${d+1} is open.`:"You finished the course!"}</span>${d<DAYS?`<div class="qfoot" style="justify-content:flex-start;margin:6px 0 0"><button class="btn small" id="cnext">Day ${d+1} ▶</button></div>`:""}</div>`:""}
    <section class="group"><div class="ghead"><span class="step">Must do</span><h3>Today's plan</h3></div>${D.must.map((t,i)=>row(t,i,true)).join("")}</section>
    ${D.extra.length?`<section class="group"><div class="ghead"><span class="step">Extra</span><h3>If you want more</h3></div>${D.extra.map((t,i)=>row(t,i,false)).join("")}</section>`:""}
    <div class="qfoot"><button class="btn ghost" id="cov">All 100 days</button></div>`;
  if(allDone&&!R["paid"+d]){ R["paid"+d]=1; state.coins+=20; state.xp+=20; save(); toast(`Day ${d} complete! +20 coins 🎉`); try{ renderBar() }catch(e){} }
  v.querySelectorAll("[data-ct]").forEach(b=>b.onclick=()=>{ const m=b.dataset.ct[0]==="m", i=+b.dataset.ct.slice(1); launch(c.ci,d,m?i:-1,(m?D.must:D.extra)[i]); });
  $("cov").onclick=()=>{ window.cs={ci:c.ci,screen:"overview"}; render(); window.scrollTo(0,0); };
  if($("cnext")) $("cnext").onclick=()=>{ window.cs={ci:c.ci,screen:"day",d:d+1}; render(); window.scrollTo(0,0); };
};
function bindTabs(){ document.querySelectorAll("[data-cc]").forEach(b=>b.onclick=()=>{ const ci=+b.dataset.cc; window.cs={ci,screen:"overview"}; render(); }); }

const css=document.createElement("style"); css.textContent=`
.cbanner{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:18px;padding:14px;margin:10px 0 4px;background:var(--accent);color:var(--accent-fg);font:inherit;text-align:left;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.15)}
.cb-ico{font-size:2rem}.cb-t{flex:1;display:grid;gap:3px;min-width:0}.cb-t b{font-size:1.02rem}.cb-t span{font-size:.88rem;opacity:.9}
.cb-bar{display:block;height:6px;border-radius:99px;background:rgba(255,255,255,.3);overflow:hidden}.cb-bar i{display:block;height:100%;background:#fff}
.cb-go{font-weight:800;white-space:nowrap}
.cout summary{cursor:pointer}.cout{background:var(--surface-2);border-radius:14px;padding:10px 14px;margin:8px 0}.cout ul{margin:6px 0 0;padding-left:20px}.cout li{margin:3px 0}
.cgrid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin:10px 0}
.cday{aspect-ratio:1;border:0;border-radius:10px;background:var(--surface-2);color:var(--fg);font:inherit;font-weight:800;font-size:.72rem;display:grid;place-items:center;position:relative;padding:0;cursor:pointer}
.cday em{display:none}.cday.done{background:var(--good);color:#fff}.cday.now{outline:3px solid var(--accent)}.cday.lock{opacity:.4}
.cday.k-week,.cday.k-check,.cday.k-mid,.cday.k-final{background:var(--sun);color:var(--sun-ink)}.cday.k-week.done,.cday.k-check.done,.cday.k-mid.done,.cday.k-final.done{background:var(--good);color:#fff}
`; document.head.appendChild(css);

// Bottom bar: Home · Course · Games · My estate
(function(){ const nav=$("tabLearn"); if(!nav||$("tabCourse")) return; const b=document.createElement("button"); b.id="tabCourse"; b.setAttribute("role","tab"); b.setAttribute("aria-selected","false"); b.innerHTML=`<span class="bi" aria-hidden="true">📅</span>Course`; nav.after(b);
  b.onclick=()=>{ $("tabLearn").onclick(); openCourse(lvCi()); };
  const _r=render; render=function(){ _r(); const on=tab==="learn"&&!!window.cs; b.setAttribute("aria-selected",on); if(on) $("tabLearn").setAttribute("aria-selected",false); };
})();
})();