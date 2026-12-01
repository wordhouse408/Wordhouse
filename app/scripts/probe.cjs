const vm=require('vm'),fs=require('fs'),R='/home/user/wordhouse/';
const win={};win.window=win;const ctx=vm.createContext(win);
const files=['topics-grammar.js','topics-grammar-2.js','topics-grammar-3.js','topics-more.js','topics-accents.js','topics-accents-us.js','topics-better.js','lessons-grammar-1.js','lessons-grammar-2.js','lessons-grammar-3.js','lessons-more.js','topics-tenses.js','nuance.js','nuance-2.js','wh-words.js'];
for(const f of files){try{vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx,{filename:f})}catch(e){console.log('ERR',f,e.message)}}
const S=win.SECTIONS;for(const k in S){const s=S[k];console.log(k,Object.keys(s).join(','),s.topics?s.topics.length:'',s.units?s.units.map(u=>u.title+':'+(u.topics||u.ids||[]).length).join(' | '):'')}
console.log('words',win.WH_WORDS.length,'nuance',win.NUANCE.length);
const lv={};win.WH_WORDS.forEach(w=>{lv[w.level]=(lv[w.level]||0)+1});console.log(lv);
const tp={};win.WH_WORDS.forEach(w=>{tp[w.level+'/'+w.topic]=(tp[w.level+'/'+w.topic]||0)+1});console.log(Object.keys(tp).length, JSON.stringify(tp).slice(0,1500));
const g=S.grammar;console.log(JSON.stringify(g.units[0]).slice(0,400));console.log(JSON.stringify(S.accents.extra||'').slice(0,300));
const t=g.topics[0];console.log(Object.keys(t), JSON.stringify(t.qs[0]));
const keys={};for(const k in S)for(const t of S[k].topics)Object.keys(t).forEach(x=>keys[x]=(keys[x]||0)+1);console.log(keys);
console.log(JSON.stringify(win.NUANCE[0]).slice(0,600));
const wk={};win.WH_WORDS.forEach(w=>Object.keys(w).forEach(x=>wk[x]=1));console.log(Object.keys(wk).join(','));
