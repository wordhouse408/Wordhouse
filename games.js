// Wordhouse games hub: 7 original games. Every answer feeds the word review (srs) and the estate (gain).
// Loaded after the main script, so it can use its helpers: state, save, srs, esc, shuffle, take, speak, pref, verdict, gain, toast, checkMilestones, renderBar.
let gs=null; // current game state
const GAMES=[
  {id:"tiles",name:"Letter Tiles",icon:"🔤",color:"#f4b23a",desc:"Read the meaning, tap the letters to spell the word."},
  {id:"race",name:"Synonym Race",icon:"🏁",color:"#3cb6c6",desc:"60 seconds. Pick the closest word. Right answers add time."},
  {id:"builder",name:"Sentence Builder",icon:"🧱",color:"#7a5ac8",desc:"Tap the word blocks into the right order."},
  {id:"listen",name:"Listen & Tap",icon:"👂",color:"#3f9b55",desc:"Hear a word, tap how it's written."},
  {id:"cross",name:"Mini Crossword",icon:"✏️",color:"#d8624f",desc:"Solve a small crossword from meanings."},
  {id:"boss",name:"Word Boss",icon:"🐉",color:"#5b3f8c",desc:"Beat the boss with right answers. 3 hearts, 8 seconds a question."},
  {id:"daily",name:"Daily Clue Ladder",icon:"🪜",color:"#e8873a",desc:"One mystery word a day. Fewer clues, more stars."},
];
// ---- shared helpers ----
const glevel=()=>state.vlevel||"basic";
const gpool=()=>allWordsUpTo(glevel());
// Words for games: due for review first, then today's and yesterday's, then new ones at your level.
function gwords(n,filter=()=>true){
  const out=[],seen=new Set(),add=W=>{ if(W&&!seen.has(W.w)&&filter(W)&&out.length<n){ seen.add(W.w); out.push(W); } };
  shuffle(dueWords()).forEach(add);
  shuffle(Object.entries(state.ws).filter(([,r])=>r.first===today()||r.first===addDays(today(),-1)).map(([w])=>wordByName(w))).forEach(add);
  newWords(glevel(),n*3).filter(filter).slice(0,n).forEach(add);
  for(let k=0;k<4&&out.length<n;k++) take(gpool(),n*2).forEach(add);
  return shuffle(out);
}
let actx=null; const sndOn=()=>state.sound!==false;
function beep(ok){ if(!sndOn()) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const t=actx.currentTime;
  (ok?[660,880]:[220,170]).forEach((f,i)=>{ const o=actx.createOscillator(),g=actx.createGain(); o.type=ok?"sine":"square"; o.frequency.value=f; g.gain.setValueAtTime(.0001,t+i*.09); g.gain.exponentialRampToValueAtTime(ok?.15:.05,t+i*.09+.02); g.gain.exponentialRampToValueAtTime(.0001,t+i*.09+.16); o.connect(g).connect(actx.destination); o.start(t+i*.09); o.stop(t+i*.09+.18); }); }catch(e){} }
function gright(W,coins=5,kind="vocab"){ gs.score++; gs.coins+=coins; state.coins+=coins; state.xp+=5; state.correct++; gain(kind,true); if(W) srs(W.w,true,Date.now()-(gs.t0||0)); beep(true); save(); renderBar(); }
function gwrong(W){ if(W) srs(W.w,false); beep(false); save(); }
function gend(extra=""){
  clearInterval(gs.timer); const id=gs.id; state.gbest=state.gbest||{}; const best=state.gbest[id]||0, nb=gs.score>best; if(nb) state.gbest[id]=gs.score;
  state.types["g_"+id]=(state.types["g_"+id]||0)+1; state.rounds++; practiced(); save(); checkMilestones();
  const G=GAMES.find(g=>g.id===id);
  $("view").innerHTML=`<div class="quiz result gres" style="--gc:${G.color}"><div class="gbadge">${G.icon}</div><span class="eyebrow">${esc(G.name)}</span>
    <div class="big">${gs.score}${gs.total?` / ${gs.total}`:""}</div>${extra}<p class="sub">${nb?"🏆 New best score!":`Best: ${best}`}</p>
    <div class="earn"><span>+${gs.coins} coins</span></div>
    <div class="qfoot" style="justify-content:center"><button class="btn ghost" id="gall">All games</button><button class="btn" id="gagain">Play again</button></div></div>`;
  $("gall").onclick=()=>{gs=null;render()}; $("gagain").onclick=()=>startG(id);
}
function ghead(G,mid){ return `<div class="ghud gtop" style="--gc:${G.color}"><span>${G.icon} ${esc(G.name)}</span>${mid||""}<span>Score <b>${gs.score}</b></span></div>`; }
const guard=f=>{ const me=gs; return ()=>{ if(gs===me&&tab==="games") f(); }; }; // ignore late callbacks after leaving a game
const optBtns=(opts,attr="go")=>`<div class="opts">${opts.map(o=>`<button class="opt" data-${attr}="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
function markOpts(ans,picked,attr="go"){ document.querySelectorAll(`[data-${attr}]`).forEach(x=>{ x.disabled=true; if(x.dataset[attr]===ans) x.classList.add("ok"); else if(x===picked) x.classList.add("no"); }); }

// ---- hub ----
function renderGames(){
  if(gs) return gRender[gs.id]();
  const best=state.gbest||{}; const dd=state.dailyClue&&state.dailyClue.d===today();
  $("view").innerHTML=`<div class="sec-title"><div><span class="eyebrow" style="color:var(--accent)">Games</span><h2>Play, and learn without noticing</h2></div>
    <p>Every game uses your words: ones due for review, today's and yesterday's, and new ones at your level.</p></div>
    <div class="ghub">${GAMES.map(G=>`<button class="gcard" data-g="${G.id}" style="--gc:${G.color}"><span class="gi">${G.icon}</span><b>${esc(G.name)}</b><span class="gd">${esc(G.desc)}</span>
      <span class="gb">${G.id==="daily"?(dd?`Done today ${"★".repeat(state.dailyClue.stars)}`:"New puzzle today!"):best[G.id]?`Best ${best[G.id]}`:"Not played yet"}</span></button>`).join("")}</div>
    <p style="text-align:center"><button class="chip" id="snd">${sndOn()?"🔊 Sound on":"🔈 Sound off"}</button></p>`;
  document.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>startG(b.dataset.g));
  $("snd").onclick=()=>{state.sound=!sndOn();save();render()};
}
function startG(id){ clearInterval(gs&&gs.timer); gs={id,score:0,coins:0,i:0}; gInit[id](); tab="games"; render(); window.scrollTo(0,0); }
const gInit={}, gRender={};

// ---- 1. Letter Tiles ----
gInit.tiles=()=>{ gs.qs=gwords(10,W=>/^[a-z]{4,10}$/.test(W.w)); gs.total=gs.qs.length; tilesNew(); };
function tilesNew(){ const W=gs.qs[gs.i]; if(!W) return; gs.pick=[]; gs.hint=0; gs.done=false; gs.t0=Date.now();
  const extra=shuffle("eaiorstnl".split("")).slice(0,W.w.length>7?1:2); gs.tiles=shuffle(W.w.split("").concat(extra)).map((c,k)=>({c,k,used:false})); }
gRender.tiles=()=>{
  const G=GAMES[0]; const W=gs.qs[gs.i]; if(!W) return gend();
  $("view").innerHTML=`<div class="quiz game">${ghead(G,`<span>${gs.i+1}/${gs.total}</span>`)}
    <div class="prompt">${esc(W.mean)}</div><p class="sub">${esc(W.pos)} · ${W.w.length} letters</p>
    <div class="slots">${W.w.split("").map((c,k)=>`<span class="slot ${gs.pick[k]?"full":""} ${k<gs.hint?"hint":""}">${gs.pick[k]!==undefined?esc(gs.tiles[gs.pick[k]].c):k<gs.hint?esc(c):""}</span>`).join("")}</div>
    <div class="tiles">${gs.tiles.map((t,k)=>`<button class="tile" data-t="${k}" ${t.used||gs.done?"disabled":""}>${esc(t.c)}</button>`).join("")}</div>
    <div id="gfb" hidden></div>
    <div class="qfoot" id="tfoot"><button class="btn ghost" id="tclear">Clear</button><button class="btn ghost" id="thint">Hint</button><button class="btn" id="tcheck" ${gs.pick.length===W.w.length?"":"disabled"}>Check</button></div></div>`;
  document.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ const k=+b.dataset.t; if(gs.pick.length>=W.w.length) return; gs.tiles[k].used=true; gs.pick.push(k); gRender.tiles(); });
  $("tclear").onclick=()=>{ gs.pick=[]; gs.tiles.forEach(t=>t.used=false); gRender.tiles(); };
  $("thint").onclick=()=>{ if(gs.hint<W.w.length-1){ gs.hint++; gs.pick=[]; gs.tiles.forEach(t=>t.used=false); const need=W.w.slice(0,gs.hint).split(""); need.forEach(c=>{ const t=gs.tiles.find(t=>!t.used&&t.c===c); if(t){ t.used=true; gs.pick.push(gs.tiles.indexOf(t)); } }); gRender.tiles(); } };
  $("tcheck").onclick=()=>{ if(gs.done) return; gs.done=true; const guess=gs.pick.map(k=>gs.tiles[k].c).join(""), ok=guess===W.w;
    if(ok) gright(W,gs.hint?3:6); else gwrong(W); $("tfoot").hidden=true;
    const nxt=()=>{ gs.i++; if(gs.i>=gs.total) return gend(); tilesNew(); gRender.tiles(); };
    verdict($("gfb"),ok,W.w,`It means “${esc(W.mean)}”.${W[pref()]&&W[pref()][0]?` Example: “${esc(W[pref()][0])}”`:""}`,ok?"":`You spelled “${esc(guess)}”.`,guard(nxt)); };
};

// ---- 2. Synonym Race ----
gInit.race=()=>{ gs.bank=gwords(60,W=>W.syn&&W.syn.length); gs.left=60; gs.t0=Date.now(); gs.q=raceQ(); clearInterval(gs.timer);
  gs.timer=setInterval(()=>{ if(!gs||gs.id!=="race"){ return; } gs.left--; const el=$("rtime"); if(el){ el.textContent=gs.left+"s"; el.parentElement.style.setProperty("--p",(gs.left/60*100)+"%"); } if(gs.left<=0){ clearInterval(gs.timer); gend(`<p class="sub">Words answered: ${gs.i}</p>`); } },1000); };
function raceQ(){ const W=gs.bank[gs.i%gs.bank.length]; const s=W.syn[0][0]; const others=shuffle(gpool().filter(x=>x.w!==W.w&&x.syn&&x.syn.length)).slice(0,3).map(x=>x.syn[0][0]);
  return {W,ans:s,note:W.syn[0][1],opts:shuffle([s,...others])}; }
gRender.race=()=>{
  const G=GAMES[1], q=gs.q; gs.t0=Date.now();
  $("view").innerHTML=`<div class="quiz game">${ghead(G,`<span class="rtimer" style="--p:${gs.left/60*100}%"><i></i><b id="rtime">${gs.left}s</b></span>`)}
    <div class="prompt">Closest in meaning to <b>${esc(q.W.w)}</b>?</div>${optBtns(q.opts)}<div id="gfb" hidden></div></div>`;
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ if(gs.lock) return; gs.lock=true; const ok=b.dataset.go===q.ans; markOpts(q.ans,b);
    if(ok){ gright(q.W,5); gs.left+=2; } else gwrong(q.W);
    const nxt=()=>{ gs.lock=false; if(!gs||gs.left<=0) return; gs.i++; gs.q=raceQ(); gRender.race(); };
    if(ok){ verdict($("gfb"),true,"","","",guard(nxt)); } else { gs.left=Math.max(1,gs.left); verdict($("gfb"),false,q.ans,`<b>${esc(q.W.w)}</b>: ${esc(q.W.mean)}<br><b>${esc(q.ans)}</b>: ${esc(q.note)}`,`You chose “${esc(b.dataset.go)}”.`,guard(nxt)); } });
};

// ---- 3. Sentence Builder ----
gInit.builder=()=>{ const G=(window.SECTIONS||{}).grammar; const units=G&&G.units||[]; const td=state.tdone||{};
  let ids=units.flatMap(u=>u[1]); const doneIds=ids.filter(id=>td["t_grammar_"+id]); const upto=Math.max(8,ids.indexOf(ids.find(id=>!td["t_grammar_"+id]))+2); ids=ids.slice(0,upto).concat(doneIds);
  const bank=G.topics.filter(t=>ids.includes(t.id)).flatMap(t=>t.qs.filter(q=>!q.p&&/^[A-Za-z',.!? ]+$/.test(q.a)&&q.a.split(" ").length>=4&&q.a.split(" ").length<=10).map(q=>[t,q]));
  gs.qs=take(bank,8); gs.total=gs.qs.length; builderNew(); };
function builderNew(){ const [,q]=gs.qs[gs.i]||[]; if(!q) return; gs.words=shuffle(q.a.split(" ").map((w,k)=>({w,k}))); gs.order=[]; gs.done=false; }
gRender.builder=()=>{
  const G=GAMES[2]; const item=gs.qs[gs.i]; if(!item) return gend(); const [t,q]=item;
  $("view").innerHTML=`<div class="quiz game">${ghead(G,`<span>${gs.i+1}/${gs.total}</span>`)}
    <div class="prompt">Build a correct sentence</div><p class="sub">${t.icon} ${esc(t.title)} · tap the blocks in order</p>
    <div class="bline">${gs.order.map((k,i)=>`<button class="blk on" data-bo="${i}" ${gs.done?"disabled":""}>${esc(gs.words[k].w)}</button>`).join("")||'<span class="sub">Your sentence appears here</span>'}</div>
    <div class="bpool">${gs.words.map((x,k)=>gs.order.includes(k)?`<span class="blk ghost">${esc(x.w)}</span>`:`<button class="blk" data-bk="${k}" ${gs.done?"disabled":""}>${esc(x.w)}</button>`).join("")}</div>
    <div id="gfb" hidden></div><div class="qfoot" id="bfoot"><button class="btn ghost" id="bclear">Clear</button><button class="btn" id="bcheck" ${gs.order.length===gs.words.length?"":"disabled"}>Check</button></div></div>`;
  document.querySelectorAll("[data-bk]").forEach(b=>b.onclick=()=>{ gs.order.push(+b.dataset.bk); gRender.builder(); });
  document.querySelectorAll("[data-bo]").forEach(b=>b.onclick=()=>{ gs.order.splice(+b.dataset.bo,1); gRender.builder(); });
  $("bclear").onclick=()=>{ gs.order=[]; gRender.builder(); };
  $("bcheck").onclick=()=>{ if(gs.done) return; gs.done=true; const s=gs.order.map(k=>gs.words[k].w).join(" "), ok=s===q.a;
    if(ok){ gs.score++; gs.coins+=6; state.coins+=6; state.xp+=5; state.correct++; gain("grammar",true); beep(true); save(); renderBar(); } else beep(false);
    $("bfoot").hidden=true; verdict($("gfb"),ok,q.a,esc(q.y),ok?"":`You built “${esc(s)}”.`,guard(()=>{ gs.i++; if(gs.i>=gs.total) return gend(); builderNew(); gRender.builder(); })); };
};

// ---- 4. Listen & Tap ----
gInit.listen=()=>{ gs.qs=gwords(10,W=>/^[a-z]{4,12}$/.test(W.w)); gs.total=gs.qs.length; gs.opts=null; };
function soundAlikes(W){ const pool=gpool().filter(x=>x.w!==W.w&&/^[a-z]+$/.test(x.w)); const sc=x=>{ let s=0; if(x.w[0]===W.w[0]) s+=3; if(x.w.slice(-2)===W.w.slice(-2)) s+=2; s-=Math.abs(x.w.length-W.w.length); return s+Math.random(); };
  return pool.sort((a,b)=>sc(b)-sc(a)).slice(0,3).map(x=>x.w); }
gRender.listen=()=>{
  const G=GAMES[3]; const W=gs.qs[gs.i]; if(!W) return gend(); if(!gs.opts) gs.opts=shuffle([W.w,...soundAlikes(W)]); gs.t0=Date.now();
  const can="speechSynthesis" in window; const lang=pref()==="uk"?"en-GB":"en-US";
  $("view").innerHTML=`<div class="quiz game">${ghead(G,`<span>${gs.i+1}/${gs.total}</span>`)}
    <div class="prompt">Which word did you hear?</div>${can?"":`<p class="sub">Your browser can't play speech here. Try Chrome or the phone app later.</p>`}
    <div class="listen big"><button id="lplay">🔊 Play</button><button id="lslow">🐢 Slower</button></div>${optBtns(gs.opts)}<div id="gfb" hidden></div></div>`;
  $("lplay").onclick=()=>speak(W.w,lang,.9); $("lslow").onclick=()=>speak(W.w,lang,.55); setTimeout(()=>speak(W.w,lang,.9),300);
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ if(gs.lock) return; gs.lock=true; const ok=b.dataset.go===W.w; markOpts(W.w,b);
    if(ok) gright(W,6); else gwrong(W);
    verdict($("gfb"),ok,W.w,`<b>${esc(W.w)}</b> (${esc(W.pos)}): ${esc(W.mean)}`,ok?"":`You chose “${esc(b.dataset.go)}”. Listen again and compare the two.`,guard(()=>{ gs.lock=false; gs.i++; gs.opts=null; gRender.listen(); })); });
};

// ---- 5. Mini Crossword ----
gInit.cross=()=>{ for(let tries=0;tries<12;tries++){ const words=gwords(14,W=>/^[a-z]{3,8}$/.test(W.w)); const cw=buildCross(words); if(cw.list.length>=5){ gs.cw=cw; break; } }
  gs.total=gs.cw?gs.cw.list.length:0; gs.solved={}; gs.tries={}; gs.sel=0; };
function buildCross(words){
  const N=15, g={}, list=[], key=(r,c)=>r+","+c; const at=(r,c)=>g[key(r,c)];
  const fits=(w,r,c,d)=>{ const dr=d?1:0, dc=d?0:1; if(r<0||c<0||r+dr*(w.length-1)>=N||c+dc*(w.length-1)>=N) return -1;
    if(at(r-dr,c-dc)||at(r+dr*w.length,c+dc*w.length)) return -1; let cross=0;
    for(let i=0;i<w.length;i++){ const rr=r+dr*i, cc=c+dc*i, x=at(rr,cc); if(x){ if(x!==w[i]) return -1; cross++; } else if(at(rr+dc,cc+dr)||at(rr-dc,cc-dr)) return -1; }
    return cross; };
  const place=(W,r,c,d)=>{ for(let i=0;i<W.w.length;i++) g[key(r+(d?i:0),c+(d?0:i))]=W.w[i]; list.push({W,r,c,d}); };
  const ws=words.slice().sort((a,b)=>b.w.length-a.w.length);
  place(ws[0],7,Math.floor((N-ws[0].w.length)/2),0);
  for(const W of ws.slice(1)){ if(list.length>=7) break; let best=null;
    for(const p of list) for(let i=0;i<p.W.w.length;i++) for(let j=0;j<W.w.length;j++){ if(p.W.w[i]!==W.w[j]) continue;
      const d=1-p.d, pr=p.r+(p.d?i:0), pc=p.c+(p.d?0:i), r=pr-(d?j:0), c=pc-(d?0:j); const f=fits(W.w,r,c,d); if(f>0&&(!best||f>best.f)) best={r,c,d,f}; }
    if(best) place(W,best.r,best.c,best.d); }
  const rs=Object.keys(g).map(k=>+k.split(",")[0]), cs=Object.keys(g).map(k=>+k.split(",")[1]); const r0=Math.min(...rs), c0=Math.min(...cs);
  list.forEach(p=>{p.r-=r0;p.c-=c0;}); const grid={}; Object.entries(g).forEach(([k,v])=>{ const [r,c]=k.split(",").map(Number); grid[(r-r0)+","+(c-c0)]=v; });
  list.sort((a,b)=>a.r-b.r||a.c-b.c); let n=0; const num={}; list.forEach(p=>{ const k=p.r+","+p.c; if(!num[k]) num[k]=++n; p.n=num[k]; });
  return {grid,list,rows:Math.max(...rs)-r0+1,cols:Math.max(...cs)-c0+1,num};
}
gRender.cross=()=>{
  const G=GAMES[4]; const cw=gs.cw; if(!cw) return gend();
  const shown={}; cw.list.forEach((p,i)=>{ if(gs.solved[i]) for(let k=0;k<p.W.w.length;k++) shown[(p.r+(p.d?k:0))+","+(p.c+(p.d?0:k))]=gs.solved[i]; });
  const selP=cw.list[gs.sel]; const selCells=new Set(); for(let k=0;k<selP.W.w.length;k++) selCells.add((selP.r+(selP.d?k:0))+","+(selP.c+(selP.d?0:k)));
  let cells=""; for(let r=0;r<cw.rows;r++) for(let c=0;c<cw.cols;c++){ const k=r+","+c, v=cw.grid[k];
    cells+=v?`<span class="cc ${selCells.has(k)?"sel":""} ${shown[k]==="rev"?"rev":""}">${cw.num[k]?`<i>${cw.num[k]}</i>`:""}${shown[k]?esc(v):""}</span>`:`<span class="cx"></span>`; }
  const clue=(p,i)=>`<button class="clue ${i===gs.sel?"on":""} ${gs.solved[i]?"ok":""}" data-cl="${i}"><b>${p.n} ${p.d?"↓":"→"}</b> ${esc(p.W.mean)} <small>(${p.W.w.length})</small></button>`;
  const all=Object.keys(gs.solved).length===cw.list.length;
  $("view").innerHTML=`<div class="quiz game">${ghead(G,`<span>${Object.keys(gs.solved).length}/${cw.list.length}</span>`)}
    <div class="cgrid" style="grid-template-columns:repeat(${cw.cols},1fr);max-width:${Math.min(360,cw.cols*34)}px">${cells}</div>
    ${all?"":`<div class="cin"><b>${selP.n} ${selP.d?"down":"across"}:</b> ${esc(selP.W.mean)} (${selP.W.w.length} letters)
      <div class="crow"><input id="cguess" maxlength="${selP.W.w.length}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${"_ ".repeat(selP.W.w.length).trim()}"><button class="btn" id="cgo">Check</button></div><div id="gfb" hidden></div></div>`}
    <div class="clues">${cw.list.map(clue).join("")}</div>
    <div class="qfoot"><button class="btn ${all?"":"ghost"}" id="cdone">${all?"Finish":"Give up and finish"}</button></div></div>`;
  document.querySelectorAll("[data-cl]").forEach(b=>b.onclick=()=>{ gs.sel=+b.dataset.cl; gRender.cross(); setTimeout(()=>{const i=$("cguess"); if(i) i.focus();},50); });
  $("cdone").onclick=()=>gend();
  const inp=$("cguess"); if(!inp) return; gs.t0=gs.t0||Date.now();
  const check=()=>{ const v=inp.value.trim().toLowerCase(); if(!v) return; const W=selP.W, ok=v===W.w; gs.tries[gs.sel]=(gs.tries[gs.sel]||0)+(ok?0:1);
    const nextOpen=()=>{ const i=cw.list.findIndex((_,k)=>!gs.solved[k]); if(i>=0) gs.sel=i; gRender.cross(); };
    if(ok){ gs.solved[gs.sel]=1; gright(W,6); verdict($("gfb"),true,"","","",guard(nextOpen)); }
    else if(gs.tries[gs.sel]>=2){ gs.solved[gs.sel]="rev"; gwrong(W); verdict($("gfb"),false,W.w,`It means “${esc(W.mean)}”.`,`You wrote “${esc(v)}”.`,guard(nextOpen)); }
    else { beep(false); $("gfb").innerHTML=`<div class="verdict bad"><div class="vhead">✗ Not quite. Try once more.</div><p>Hint: it starts with <b>${esc(W.w[0].toUpperCase())}</b>.</p></div>`; $("gfb").hidden=false; inp.select(); } };
  $("cgo").onclick=check; inp.onkeydown=e=>{ if(e.key==="Enter") check(); };
};

// ---- 6. Word Boss ----
gInit.boss=()=>{ const due=dueWords(); gs.qs=(due.length>=6?shuffle(due):[]).concat(gwords(30)).slice(0,30); gs.hp=10; gs.max=10; gs.hearts=3; gs.q=null; };
function bossQ(){ const W=gs.qs[gs.i%gs.qs.length]; const g=gameQuestion([W],allWords()); return {W,...g}; }
gRender.boss=()=>{
  const G=GAMES[5]; if(gs.hp<=0||gs.hearts<=0){ clearInterval(gs.timer); const win=gs.hp<=0; if(win){ state.coins+=50; gs.coins+=50; save(); }
    return gend(`<p class="sub">${win?"🏆 You beat the Word Boss! +50 bonus coins":"The boss won this time. Missed words will come back in your review."}</p>`); }
  if(!gs.q) gs.q=bossQ(); const q=gs.q; gs.t0=Date.now(); gs.left=8;
  $("view").innerHTML=`<div class="quiz game boss">${ghead(G,`<span>${"❤️".repeat(gs.hearts)}${"🤍".repeat(3-gs.hearts)}</span>`)}
    <div class="bossbox"><div class="bossface ${gs.hit?"hit":""}">🐉</div><div class="hpbar"><i style="width:${gs.hp/gs.max*100}%"></i></div><small>Boss ${gs.hp}/${gs.max}</small></div>
    <div class="qtimer"><i id="qt"></i></div><div class="prompt">${q.p}</div>${optBtns(q.opts)}<div id="gfb" hidden></div></div>`;
  gs.hit=false; const qt=$("qt"); requestAnimationFrame(()=>{ qt.style.transition="width 8s linear"; qt.style.width="0%"; });
  clearInterval(gs.timer); gs.timer=setTimeout(guard(()=>answer(null)),8000);
  const answer=b=>{ if(gs.lock) return; gs.lock=true; clearTimeout(gs.timer); const ok=!!b&&b.dataset.go===q.ans; markOpts(q.ans,b); qt.style.transition="none";
    if(ok){ gright(q.W,8); gs.hp--; gs.hit=true; } else { gwrong(q.W); gs.hearts--; }
    const nxt=()=>{ gs.lock=false; gs.i++; gs.q=null; gRender.boss(); };
    verdict($("gfb"),ok,q.ans,q.why,ok?"":b?`You chose “${esc(b.dataset.go)}”.`:"Time ran out.",guard(nxt)); };
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>answer(b));
};

// ---- 7. Daily Clue Ladder ----
function dailyWord(){ const pool=allWordsUpTo(glevel()).filter(W=>/^[a-z]{4,10}$/.test(W.w)&&W.syn&&W.syn.length&&W[pref()]&&W[pref()].length);
  let h=0; for(const ch of today()) h=(h*31+ch.charCodeAt(0))>>>0; return pool[h%pool.length]; }
gInit.daily=()=>{ gs.W=dailyWord(); gs.clue=1; gs.total=0; gs.wrong=[]; const d=state.dailyClue; gs.over=d&&d.d===today(); if(gs.over){ gs.clue=5; } };
gRender.daily=()=>{
  const G=GAMES[6], W=gs.W; const ex=(W[pref()][0]||"").replace(new RegExp("\\b"+W.w+"\\w*","ig"),"_____");
  const clues=[[`A ${esc(W.pos)} with ${W.w.length} letters`],[`Meaning: ${esc(W.mean)}`],[`A close word: <b>${esc(W.syn[0][0])}</b>`],[`In a sentence: “${esc(ex)}”`],[`It starts with <b>${esc(W.w[0].toUpperCase())}</b> and ends with <b>${esc(W.w.slice(-1).toUpperCase())}</b>`]];
  const d=state.dailyClue&&state.dailyClue.d===today()?state.dailyClue:null;
  $("view").innerHTML=`<div class="quiz game">${ghead(G,`<span>${today()}</span>`)}
    <div class="prompt">Today's mystery word</div><p class="sub">Guess with fewer clues to earn more stars. New puzzle every day.</p>
    <ol class="ladder">${clues.map((c,i)=>`<li class="${i<gs.clue?"open":""}"><span class="rung">${i+1}</span>${i<gs.clue?c[0]:"🔒 Locked clue"}</li>`).join("")}</ol>
    ${d?`<div class="verdict ${d.stars?"good":"bad"}"><div class="vhead">${d.stars?`✓ Solved with ${6-d.stars} clue${d.stars===5?"":"s"} · ${"★".repeat(d.stars)}`:"Today's word was:"} <b>${esc(W.w)}</b></div><p>${esc(W.mean)}</p><p class="sub">Come back tomorrow for a new word!</p></div>`
      :`<div class="crow"><input id="dguess" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your guess"><button class="btn" id="dgo">Guess</button></div>
      ${gs.wrong.length?`<p class="sub">Not it: ${gs.wrong.map(esc).join(", ")}</p>`:""}<div id="gfb" hidden></div>
      <div class="qfoot">${gs.clue<5?`<button class="btn ghost" id="dmore">Show next clue</button>`:`<button class="btn ghost" id="dgive">Show the answer</button>`}</div>`}
    <div class="qfoot"><button class="btn ghost" id="dback">All games</button></div></div>`;
  $("dback").onclick=()=>{gs=null;render()}; if(d) return;
  const finish=(stars)=>{ state.dailyClue={d:today(),stars,w:W.w}; if(stars){ gs.score=stars; const c=stars*10; gs.coins+=c; state.coins+=c; state.xp+=stars*5; gain("vocab",true); srs(W.w,true); beep(true); } else { srs(W.w,false); beep(false); } state.types.g_daily=(state.types.g_daily||0)+1; practiced(); save(); renderBar(); checkMilestones(); gRender.daily(); };
  const guess=()=>{ const v=$("dguess").value.trim().toLowerCase(); if(!v) return; if(v===W.w) return finish(6-gs.clue);
    gs.wrong.push(v); beep(false); if(gs.clue<5) gs.clue++; gRender.daily(); };
  $("dgo").onclick=guess; $("dguess").onkeydown=e=>{ if(e.key==="Enter") guess(); };
  if($("dmore")) $("dmore").onclick=()=>{ gs.clue++; gRender.daily(); }; if($("dgive")) $("dgive").onclick=()=>finish(0);
};

// ---- wiring: a Games tab, back button, rendering ----
(function(){
  const nav=$("tabLearn"); const b=document.createElement("button"); b.id="tabGames"; b.setAttribute("role","tab"); b.setAttribute("aria-selected","false"); b.innerHTML=`<span class="bi" aria-hidden="true">🎮</span>Games`; nav.after(b);
  b.onclick=()=>{ stopScene(); clearInterval(gs&&gs.timer); gs=null; tab="games"; render(); window.scrollTo(0,0); };
  const css=document.createElement("style"); css.textContent=`
.ghub{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.gcard{border:0;border-radius:20px;padding:14px;text-align:left;display:flex;flex-direction:column;gap:4px;cursor:pointer;color:#fff;font:inherit;background:linear-gradient(150deg,var(--gc),color-mix(in srgb,var(--gc) 60%,#000));box-shadow:0 6px 0 color-mix(in srgb,var(--gc) 55%,#000);transition:transform .12s}
.gcard:hover,.gcard:focus-visible{transform:translateY(-3px)}.gcard:active{transform:translateY(2px);box-shadow:0 2px 0 color-mix(in srgb,var(--gc) 55%,#000)}
.gcard .gi{font-size:2rem}.gcard b{font-size:1.05rem}.gcard .gd{font-size:.82rem;opacity:.92}.gcard .gb{margin-top:auto;font-size:.78rem;font-weight:800;background:rgba(255,255,255,.2);border-radius:99px;padding:2px 10px;align-self:flex-start}
.gtop{border-bottom:3px solid var(--gc)}
.gres .gbadge{font-size:3rem;animation:cpop .5s}
.slots{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:14px 0}.slot{width:38px;height:46px;border-radius:10px;border:2px dashed var(--line);display:grid;place-items:center;font-weight:900;font-size:1.3rem;text-transform:uppercase}
.slot.full{border-style:solid;border-color:var(--accent);background:var(--surface-2);animation:cpop .2s}.slot.hint{color:var(--accent)}
.tiles{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0}.tile{width:46px;height:50px;border:0;border-radius:12px;background:#f4b23a;color:#3b2a06;font-weight:900;font-size:1.3rem;text-transform:uppercase;box-shadow:0 4px 0 #c98a1a;cursor:pointer}
.tile:disabled{opacity:.25;box-shadow:none}.tile:active{transform:translateY(3px);box-shadow:0 1px 0 #c98a1a}
.rtimer{position:relative;min-width:84px;height:24px;border-radius:99px;background:var(--surface-2);overflow:hidden;display:inline-grid;place-items:center}.rtimer i{position:absolute;inset:0 auto 0 0;width:var(--p);background:#3cb6c6;transition:width 1s linear}.rtimer b{position:relative}
.bline{min-height:54px;border-radius:14px;border:2px dashed var(--line);padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0}
.bpool{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}.blk{border:0;border-radius:10px;padding:10px 12px;font:inherit;font-weight:800;background:#7a5ac8;color:#fff;box-shadow:0 4px 0 #5b3f8c;cursor:pointer}
.blk.on{background:var(--surface);color:var(--fg);box-shadow:0 0 0 2px #7a5ac8 inset;animation:cpop .2s}.blk.ghost{background:var(--surface-2);color:transparent;box-shadow:none}
.listen.big button{font-size:1.1rem;padding:12px 20px}
.cgrid{display:grid;gap:2px;margin:10px auto}.cc,.cx{aspect-ratio:1;display:grid;place-items:center;font-weight:900;text-transform:uppercase;position:relative;font-size:.95rem}
.cc{background:var(--surface);border:2px solid var(--line);border-radius:5px}.cc.sel{border-color:#d8624f;background:#fde8e4}.cc.rev{color:#e8873a}.cc i{position:absolute;top:0;left:2px;font-size:.55rem;font-style:normal;color:var(--muted)}
.cin{background:var(--surface-2);border-radius:14px;padding:10px 12px;margin:8px 0}.crow{display:flex;gap:8px;margin-top:8px}.crow input{flex:1;min-width:0;font:inherit;font-size:1.1rem;padding:10px 12px;border-radius:12px;border:2px solid var(--line);background:var(--surface);color:var(--fg);text-transform:lowercase;letter-spacing:2px}
.clues{display:flex;flex-direction:column;gap:6px;margin:8px 0}.clue{text-align:left;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:8px 10px;font:inherit;color:var(--fg);cursor:pointer}.clue.on{border-color:#d8624f;box-shadow:0 0 0 1px #d8624f inset}.clue.ok{opacity:.55;text-decoration:line-through}
.bossbox{text-align:center;margin:6px 0}.bossface{font-size:4rem;display:inline-block;animation:bob 2s ease-in-out infinite}.bossface.hit{animation:shake .4s}
.hpbar{height:12px;border-radius:99px;background:var(--surface-2);overflow:hidden;max-width:260px;margin:4px auto}.hpbar i{display:block;height:100%;background:linear-gradient(90deg,#d8624f,#e8873a);transition:width .4s}
.qtimer{height:6px;border-radius:99px;background:var(--surface-2);overflow:hidden;margin:8px 0}.qtimer i{display:block;height:100%;width:100%;background:#5b3f8c}
@keyframes bob{50%{transform:translateY(-6px)}}@keyframes shake{25%{transform:translateX(-8px) rotate(-8deg)}75%{transform:translateX(8px) rotate(8deg)}}
.ladder{list-style:none;padding:0;margin:10px 0;display:flex;flex-direction:column;gap:6px}.ladder li{display:flex;gap:10px;align-items:center;background:var(--surface-2);border-radius:12px;padding:8px 10px;color:var(--muted)}
.ladder li.open{background:var(--surface);border:2px solid #e8873a;color:var(--fg);animation:fadein .3s}.rung{flex:none;width:28px;height:28px;border-radius:50%;background:#e8873a;color:#fff;display:grid;place-items:center;font-weight:900}
@media (prefers-reduced-motion:reduce){.bossface{animation:none}}
@media (max-width:440px){nav.tabs{gap:4px}nav.tabs button{padding:8px 11px;font-size:.92rem}}`;
  document.head.appendChild(css);
  const _render=render; render=function(){ $("tabGames").setAttribute("aria-selected",tab==="games"); if(tab==="games"){ $("backBtn").hidden=false; if(!navPushed){ try{ history.pushState({wordhouse:1},""); navPushed=true; }catch(e){} } $("tabLearn").setAttribute("aria-selected",false); $("tabHouse").setAttribute("aria-selected",false); renderBar(); renderGames(); return; } _render(); };
  const _goBack=goBack; goBack=function(){ if(tab==="games"){ clearInterval(gs&&gs.timer); clearTimeout(gs&&gs.timer); if(gs) gs=null; else tab="learn"; render(); window.scrollTo(0,0); return; } _goBack(); };
  const _learn=$("tabLearn").onclick, _house=$("tabHouse").onclick;
  $("tabLearn").onclick=()=>{ clearInterval(gs&&gs.timer); gs=null; _learn(); }; $("tabHouse").onclick=()=>{ clearInterval(gs&&gs.timer); gs=null; _house(); };
})();
