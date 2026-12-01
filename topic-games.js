// Wordhouse: different games for every topic (after the lesson). Uses the topic's own questions.
// Right or wrong? · Build it · Speed race. (Choose the answer is the normal 20-question game.)
(function(){
const TG_N=12, RACE_S=60;
const sentenceQs=t=>t.qs.filter(q=>!q.p&&q.a.split(" ").length>=3&&q.a.split(" ").length<=12);
const pass=(k,score,total,gid)=>{ try{ window.courseHook&&courseHook("tgame",k+"_"+gid,total?score/total:0) }catch(e){} if(total&&score/total>=.7){ state.tdone=state.tdone||{}; if(!state.tdone[k]){ state.tdone[k]=1; toast("Step complete ✓"); } } };
const reward=(kind)=>{ state.coins+=5; state.xp+=5; state.correct=(state.correct||0)+1; try{ gain(kind,true) }catch(e){} try{ window.beep&&beep(true) }catch(e){} renderBar(); };
const miss=()=>{ try{ window.beep&&beep(false) }catch(e){} };

window.topicGameTiles=(t)=>{ const g=[["choose","🎯","Choose","Pick the right answer"],["rw","✅","Right or wrong?","Is this sentence correct?"]];
  if(sentenceQs(t).length>=3) g.push(["build","🧱","Build it","Put the words in order"]);
  g.push(["race","⏱️","Speed race",`${RACE_S} seconds, as many as you can`]);
  return `<div class="tgtiles">${g.map(([id,ic,n,d])=>`<button class="tgtile" data-tg="${id}"><span>${ic}</span><b>${n}</b><em>${d}</em></button>`).join("")}</div>`; };
window.mountTopicGames=(t,k)=>{ document.querySelectorAll("[data-tg]").forEach(b=>b.onclick=()=>{ const id=b.dataset.tg; if(id==="choose") return startPlay(k); startTopicGame(id,t,k); }); };

window.startTopicGame=(id,t,k)=>startTopicGame(id,t,k);
function startTopicGame(id,t,k){ const sec=ts.sec; let g={id,k,sec,tid:t.id,i:0,score:0,done:false};
  if(id==="rw") g.items=take(t.qs,TG_N).map(q=>{ const ok=Math.random()<.5; return {q,shown:ok?q.a:q.w[Math.floor(Math.random()*q.w.length)],ok}; });
  if(id==="build") g.items=take(sentenceQs(t),Math.min(8,sentenceQs(t).length*2)).map(q=>({q,words:shuffle(q.a.split(" ").map((w,i)=>({w,i}))),pick:[]}));
  if(id==="race"){ g.items=take(t.qs,60).map(q=>({q,opts:shuffle([q.a,...q.w])})); g.left=RACE_S; g.wrong=0; }
  ts={sec,screen:"tgame",id:t.id,g}; render(); window.scrollTo(0,0);
  if(id==="race"){ clearInterval(window._tgT); window._tgT=setInterval(()=>{ if(!ts||ts.screen!=="tgame"||ts.g!==g){ clearInterval(window._tgT); return; } g.left--; const el=$("tgleft"); if(el) el.textContent=g.left+"s"; const bar=$("tgbar"); if(bar) bar.style.width=(g.left/RACE_S*100)+"%"; if(g.left<=0){ clearInterval(window._tgT); g.done=true; render(); } },1000); }
}

window.renderTopicGame=()=>{ const v=$("view"), g=ts.g, S=SECS()[g.sec], t=S.topics.find(x=>x.id===g.tid);
  const name={rw:"Right or wrong?",build:"Build it",race:"Speed race"}[g.id];
  const head=`<div class="ghud"><span>${t.icon} ${esc(typeof tShort==="function"?tShort(t):t.title)} · ${name}</span><span>Score <b>${g.score}</b></span>${g.id==="race"?`<span id="tgleft">${g.left}s</span>`:`<span>${Math.min(g.i+1,g.items.length)}/${g.items.length}</span>`}</div>
    <div class="pbar"><i id="tgbar" style="width:${g.id==="race"?g.left/RACE_S*100:g.i/g.items.length*100}%"></i></div>`;
  if(g.done||(g.id!=="race"&&g.i>=g.items.length)){ const total=g.id==="race"?g.score+g.wrong:g.items.length; pass(g.k,g.score,total,g.id); state.vbest["g_"+g.k+"_"+g.id]=Math.max(state.vbest["g_"+g.k+"_"+g.id]||0,g.score); save();
    v.innerHTML=`<div class="quiz result"><span class="eyebrow" style="color:var(--accent)">${name}</span><div class="big">${g.score}${g.id==="race"?"":" / "+total}</div>
      <p class="sub">${g.id==="race"?`right answers in ${RACE_S} seconds (${g.wrong} wrong). Best: ${state.vbest["g_"+g.k+"_"+g.id]}`:g.score/total>=.7?"Great work! This step counts as done.":"Keep practising. 70% completes the step."}</p>
      <div class="qfoot" style="justify-content:center"><button class="btn ghost" id="tgback">Lesson</button><button class="btn" id="tgagain">Play again</button></div>${window.topicGameTiles(t)}</div>`;
    $("tgback").onclick=()=>{ ts={sec:g.sec,screen:"learn",id:g.tid,step:t.learn.length}; render(); };
    $("tgagain").onclick=()=>startTopicGame(g.id,t,g.k); window.mountTopicGames(t,g.k); return; }
  const it=g.items[g.i];
  if(g.id==="rw"){
    v.innerHTML=`<div class="quiz">${head}<p class="sub">${esc(it.q.p||"Is this sentence correct?")}</p><div class="rwcard">${esc(it.shown)}</div>
      <div class="rwbtns"><button class="btn rwno" data-rw="0">✗ Wrong</button><button class="btn rwyes" data-rw="1">✓ Right</button></div><div id="tgfb" hidden></div></div>`;
    v.querySelectorAll("[data-rw]").forEach(b=>b.onclick=()=>{ if(g.lock) return; g.lock=true; const said=b.dataset.rw==="1", ok=said===it.ok; v.querySelectorAll("[data-rw]").forEach(x=>x.disabled=true);
      if(ok){ g.score++; reward(g.k); } else miss();
      const why=(it.ok?`Yes, “${esc(it.shown)}” is correct. `:`“${esc(it.shown)}” is wrong. The right one is “${esc(it.q.a)}”. `)+esc(it.q.y);
      verdict($("tgfb"),ok,it.ok?"Right":"Wrong",why,"",()=>{ g.lock=false; g.i++; render(); }); });
    return; }
  if(g.id==="build"){
    const line=it.pick.map(i=>`<button class="blk on" data-un="${i}">${esc(it.words[i].w)}</button>`).join("");
    v.innerHTML=`<div class="quiz">${head}<p class="sub">Tap the words in the right order to build a correct sentence.</p>
      <div class="bline">${line||'<span class="from">Your sentence appears here</span>'}</div>
      <div class="bpool">${it.words.map((x,i)=>`<button class="blk ${it.pick.includes(i)?"ghost":""}" data-pk="${i}" ${it.pick.includes(i)?"disabled":""}>${esc(x.w)}</button>`).join("")}</div>
      <div class="qfoot"><button class="btn ghost" id="bclear">Clear</button><button class="btn" id="bcheck" ${it.pick.length===it.words.length?"":"disabled"}>Check</button></div><div id="tgfb" hidden></div></div>`;
    v.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{ it.pick.push(+b.dataset.pk); render(); });
    v.querySelectorAll("[data-un]").forEach(b=>b.onclick=()=>{ it.pick=it.pick.filter(i=>i!==+b.dataset.un); render(); });
    $("bclear").onclick=()=>{ it.pick=[]; render(); };
    $("bcheck").onclick=()=>{ if(g.lock) return; g.lock=true; const said=it.pick.map(i=>it.words[i].w).join(" "), ok=said===it.q.a; $("bcheck").disabled=true;
      if(ok){ g.score++; reward(g.k); } else miss();
      verdict($("tgfb"),ok,it.q.a,esc(it.q.y),ok?"":`You built: “${esc(said)}”`,()=>{ g.lock=false; g.i++; render(); }); };
    return; }
  if(g.id==="race"){
    if(!it){ g.done=true; return render(); }
    v.innerHTML=`<div class="quiz">${head}<div class="prompt">${esc(it.q.p||"Which sentence is correct?")}</div>
      <div class="opts">${it.opts.map((o,i)=>`<button class="opt" data-ro="${i}">${esc(o)}</button>`).join("")}</div><div id="tgfb" class="racefb" hidden></div></div>`;
    v.querySelectorAll("[data-ro]").forEach(b=>b.onclick=()=>{ if(g.lock) return; g.lock=true; const ok=it.opts[+b.dataset.ro]===it.q.a;
      v.querySelectorAll("[data-ro]").forEach(x=>{ x.disabled=true; if(it.opts[+x.dataset.ro]===it.q.a) x.classList.add("ok"); else if(x===b) x.classList.add("no"); });
      if(ok){ g.score++; reward(g.k); setTimeout(()=>{ g.lock=false; g.i++; if(ts&&ts.g===g&&!g.done) render(); },350); }
      else { g.wrong++; miss(); verdict($("tgfb"),false,it.q.a,esc(it.q.y),"",()=>{ g.lock=false; g.i++; if(ts&&ts.g===g&&!g.done) render(); }); } });
    return; }
};

const css=document.createElement("style"); css.textContent=`
.tgtiles{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:12px 0}
.tgtile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;border:0;border-radius:18px;padding:12px;background:var(--surface-2);color:var(--fg);font:inherit;cursor:pointer;text-align:left;box-shadow:0 3px 0 var(--line)}
.tgtile span{font-size:1.6rem}.tgtile b{font-size:1rem}.tgtile em{font-style:normal;font-size:.8rem;color:var(--muted)}.tgtile:active{transform:translateY(2px)}
.rwcard{font-size:1.25rem;font-weight:800;padding:22px 16px;border-radius:18px;background:var(--surface-2);text-align:center;margin:12px 0}
.rwbtns{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rwbtns .btn{font-size:1.1rem;padding:14px}.rwno{background:var(--bad)!important;color:#fff!important}.rwyes{background:var(--good)!important;color:#fff!important}
`; document.head.appendChild(css);
})();
