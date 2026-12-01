// One-time import: reads the current app's data files and writes JSON content for the new app.
// Run: node scripts/import-content.cjs   (from app/). Old files are read, never changed.
const vm=require('vm'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../..')+'/', OUT=path.resolve(__dirname,'../content')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
// Pull the literal value of `const NAME = <literal>` out of a script, by bracket matching.
function literal(src,name){
  const m=new RegExp('const\\s+'+name+'\\s*=\\s*').exec(src); if(!m) throw new Error('missing '+name);
  let i=m.index+m[0].length, start=i, depth=0, q=null;
  for(;i<src.length;i++){const c=src[i];
    if(q){ if(c==='\\'){i++;continue} if(c===q) q=null; continue }
    if(c==='"'||c==="'"||c==='`'){q=c;continue}
    if(c==='/'&&src[i+1]==='/'){i=src.indexOf('\n',i);continue}
    if('[{('.includes(c))depth++;
    else if(']})'.includes(c)){depth--; if(depth===0){i++;break}}
    else if(depth===0&&(c===';'||c===','||c==='\n')) break;
  }
  return vm.runInNewContext('('+src.slice(start,i)+')',{S:(viewBox,body)=>({viewBox,body})});
}
const win={};win.window=win;const ctx=vm.createContext(win);
const load=f=>vm.runInContext(read(f),ctx,{filename:f});
['topics-grammar.js','topics-grammar-2.js','topics-grammar-3.js','topics-more.js','topics-accents.js','topics-accents-us.js','topics-better.js','lessons-grammar-1.js','lessons-grammar-2.js','lessons-grammar-3.js','lessons-more.js','topics-tenses.js','nuance.js','nuance-2.js','wh-words.js'].forEach(load);
const V=read('vocab.html'), SM=read('index.html'), GJ=read('games.js'), CJ=read('courses.js');
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const LEVELS=['starter','basic','intermediate','advanced','pro','expert','master'];

// Words: stable word id + sense id. Same headword twice gets a second sense.
const seen={}, words=win.WH_WORDS.map(w=>{
  const id=slug(w.word); seen[id]=(seen[id]||0)+1;
  const level=w.level.toLowerCase();
  return {id, sense:id+'#'+seen[id], word:w.word, level, district:slug(level+'-'+w.topic), pos:w.pos, meaning:w.meaning,
    examples:(w.examples&&w.examples.length?w.examples:[w.example]).filter(Boolean), uk:w.uk||[], collocation:w.collocation||'',
    synonyms:(w.synList||[]).map(([word,note])=>({word,note:note||''})), alternatives:w.alt||[], opposite:w.opposite||'',
    cloze:w.cloze||'', origin:w.origin||'', from:w.from||'', parts:w.parts||null, why:w.why||'', not:w.not||'', nuance:w.ns||'',
    source:'Wordhouse hand-written (v39-v60)', license:'original', review:'published'};
});
// R2: Expert level words, hand-written for this app (content-src/expert/words-*.txt).
// Line: topic|word|pos|meaning|ex;;ex;;ex|syn:note;;syn:note|opposite|cloze|contrast note
const topicOf={};
// Master (1 Dec): its own curriculum for eloquence, rhetoric and storytelling, same line format (content-src/master/).
for(const [folder,lvl,src] of [['expert','expert','SkillMansion hand-written (R2)'],['master','master','SkillMansion Master curriculum (R2)'],['a1','starter','SkillMansion A1 list words (R2)']])
{const dir=path.join(__dirname,'../content-src/'+folder);
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort())
  for(const line of fs.readFileSync(path.join(dir,f),'utf8').split('\n')){if(!line.trim())continue;
   const [topic,word,pos,meaning,ex,syn,opp,cloze,not]=line.split('|');
   const id=slug(word); if(seen[id]) throw new Error('expert word already exists: '+word); seen[id]=1;
   const district=slug(lvl+'-'+topic); topicOf[district]=topic;
   words.push({id,sense:id+'#1',word,level:lvl,district,pos,meaning,examples:ex.split(';;'),uk:[],collocation:'',
    synonyms:syn==='—'||!syn?[]:syn.split(';;').map(s=>{const [w,...n]=s.split(':');return {word:w,note:n.join(':')}}),alternatives:[],opposite:opp==='—'?'':opp,
    cloze,origin:'',from:'',parts:null,why:'',not,nuance:'',source:src,license:'original',review:'published'});}}
// 1 Dec (Shaik): no topic categories. Each level is one list of words, learned mission by mission.
const LEVEL_TITLE=id=>id[0].toUpperCase()+id.slice(1);
// 1 Dec (Shaik, decision card): the old Master words are Cambridge C2, so they belong in Expert.
// Master becomes its own curriculum (eloquence, rhetoric, storytelling), written in content-src/master/.
for(const w of words) if(w.level==='master'&&w.source!=='SkillMansion Master curriculum (R2)') w.level='expert';
// 1 Dec (Shaik: "official lists, then 1,500"): words the open CEFR lists place LOWER move down to that level.
{const mv=JSON.parse(fs.readFileSync(path.join(__dirname,'../content-src/levels-cefr.json'),'utf8')).moves;
 for(const w of words) if(mv[w.sense]) w.level=mv[w.sense];}
for(const w of words){ w.district=w.level+'-words'; topicOf[w.district]=LEVEL_TITLE(w.level); }
words.sort((a,b)=>LEVELS.indexOf(a.level)-LEVELS.indexOf(b.level));
const districts=[];const dseen={};
for(const w of words){if(!dseen[w.district]){const orig=win.WH_WORDS.find(x=>slug(x.level.toLowerCase()+'-'+x.topic)===w.district);dseen[w.district]={id:w.district,level:w.level,title:topicOf[w.district],words:0};districts.push(dseen[w.district])}dseen[w.district].words++}
const levels=LEVELS.map(id=>({id,title:id[0].toUpperCase()+id.slice(1),openByDefault:id==='starter'||id==='basic',
  // Standards (Shaik, 1 Dec): institutional reference and selection criteria for each level.
  standard:{starter:'Oxford A1, Cambridge A1',basic:'Oxford A2, Cambridge A2',intermediate:'Oxford B1, Cambridge B1',advanced:'Oxford B2, Cambridge B2',pro:'Oxford C1, Cambridge C1',expert:'Cambridge C2',master:'Specialized curriculum'}[id],
  purpose:{starter:'Essential, frequently used words',basic:'Familiar situations and routine interactions',intermediate:'Independent expression and paraphrasing',advanced:'Broader vocabulary and complex discussions',pro:'Precision, flexibility and contextual appropriateness',expert:'Subtle meanings, idiomatic usage and connotations',master:'Eloquence, rhetoric, storytelling and expressive mastery'}[id],
  desc:(literal(V,'LEVEL_DESC')||{})[id]||''}));
// R1: detailed origins, hand-written per word (content-src/origins/*.txt).
{const dir=path.join(__dirname,'../content-src/origins');const det={};
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt')))
  for(const line of fs.readFileSync(path.join(dir,f),'utf8').split('\n')){if(!line.trim())continue;
   const [sense,era,journey,story,family,tip]=line.split('|');
   det[sense]={era,journey:journey.split(' > ').map(s=>s.trim()),story,family:family?family.split(',').map(s=>s.trim()).filter(Boolean):[],tip:tip||''};}
 for(const w of words) if(det[w.sense]) w.originDetail=det[w.sense];
 console.log('detailed origins:',Object.keys(det).length);}
const nuance=win.NUANCE.map(n=>({id:n.id,idea:n.idea,words:n.words.map(([word,strength,tone,when,example])=>({word,strength,tone,when,example})),picks:(n.picks||[]).map(([situation,answer,why])=>({situation,answer,why}))}));
// R1 additions: close words for tables that held only one word (content-src/nuance-r1.json, written for this app).
{const add=JSON.parse(fs.readFileSync(path.join(__dirname,'../content-src/nuance-r1.json'),'utf8'));
 for(const n of nuance){const a=add.tables[n.id];if(!a)continue;
  n.words.push(...a.words.map(([word,strength,tone,when,example])=>({word,strength,tone,when,example,source:add.source})));
  n.picks.push(...a.picks.map(([situation,answer,why])=>({situation,answer,why,source:add.source})));}}
// Compare for every word (Shaik, 1 Dec: "learn through comparing"): new tables from content-src/nuance-r2.txt,
// then any word without a table is linked to an existing table that holds it.
{const f2=path.join(__dirname,'../content-src/nuance-r2.txt');
 if(fs.existsSync(f2)){let cur=null;
  for(const line of fs.readFileSync(f2,'utf8').split('\n')){
   if(!line.trim()||line.startsWith('#'))continue;
   if(line.startsWith('= ')){const [id,idea,link]=line.slice(2).split('|');cur={id,idea,words:[],picks:[],link:(link||'').split(',').map(x=>x.trim()).filter(Boolean),source:'SkillMansion compare tables (R2)'};nuance.push(cur);continue;}
   if(line.startsWith('? ')){const [situation,answer,why]=line.slice(2).split('|');cur.picks.push({situation,answer,why});continue;}
   const [word,strength,tone,when,example]=line.split('|');cur.words.push({word,strength:Number(strength),tone,when,example});}
  const byId=new Map(nuance.map(n=>[n.id,n]));
  for(const n of nuance) for(const lw of (n.link||[])) for(const w of words) if(w.word.toLowerCase()===lw.toLowerCase()) w.nuance=n.id;
  for(const n of nuance) delete n.link;}
 const home=new Map();for(const n of nuance)if(n.words.length>=2)for(const x of n.words){const k=x.word.toLowerCase();if(!home.has(k))home.set(k,n.id);}
 let linked=0;for(const w of words){const ok=w.nuance&&nuance.some(n=>n.id===w.nuance&&n.words.length>=2);if(!ok&&home.has(w.word.toLowerCase())){w.nuance=home.get(w.word.toLowerCase());linked++;}}
 console.log('compare: linked',linked,'words to existing tables; without a table:',words.filter(w=>!nuance.some(n=>n.id===w.nuance&&n.words.length>=2)).length);}
// Lessons: every course with its units and topics, as the current app shows them.
const courses=Object.entries(win.SECTIONS).map(([id,s])=>({id,title:s.title,icon:s.icon,desc:s.desc,extra:s.extra||null,
  units:s.units.map(([title,ids])=>({title,topics:ids})), topics:s.topics}));
const out={
  'levels.json':levels, 'districts.json':districts, 'words.json':words, 'nuance.json':nuance, 'lessons.json':courses,
  'speaking.json':{smalltalk:literal(V,'SMALLTALK'),roleplays:literal(V,'ROLEPLAYS'),lines:literal(V,'SPEAK_LINES')},
  'accent-practice.json':{words:literal(V,'ACCENT_WORDS'),usListen:literal(V,'US_LISTEN'),ukListen:literal(V,'UK_LISTEN'),usText:literal(V,'US_TEXT'),ukText:literal(V,'UK_TEXT'),wordDiff:literal(V,'WORD_DIFF'),spelling:literal(V,'SPELL')},
  'mansion.json':{rooms:literal(V,'ROOMS'),items:literal(V,'ITEMS'),milestones:literal(V,'MILESTONES'),libraryStages:literal(SM,'libraryStages')},
  'skillmansion-extras.json':{comparisons:literal(SM,'comparisons'),upgrades:literal(SM,'upgrades')},
  // Placement: the current app's questions, plus 3 hand-written Expert questions (R2).
  'placement.json':(()=>{const a=literal(V,'PLACEMENT'),e=JSON.parse(fs.readFileSync(path.join(__dirname,'../content-src/expert/placement.json'),'utf8'));const m=JSON.parse(fs.readFileSync(path.join(__dirname,'../content-src/master/placement.json'),'utf8'));const i=a.findIndex(x=>x[0]==='master');return [...a.slice(0,i),...e.slice(0,1),...a.slice(i).map(x=>x[0]==='master'?['expert',...x.slice(1)]:x),...m]})(),
  'games.json':literal(GJ,'GAMES'),
  'courses.json':{courses:literal(CJ,'COURSES'),outcomes:literal(CJ,'OUTCOMES')},
};
// More synonyms and alternatives for every word (Princeton WordNet 3.1, see content-src/extra/build-extra.py and LICENSE-WORDNET.txt).
// Hand-written ones stay first; WordNet ones are added after them, each with a note on how it differs.
{ const X=JSON.parse(fs.readFileSync(path.join(__dirname,'../content-src/extra/wordnet-extra.json'),'utf8')); let ns=0,na=0;
  for(const w of words){ const x=X[w.sense]; if(!x) continue; const have=new Set([w.word,w.opposite,...w.synonyms.map(s=>s.word),...(w.alternatives||[]).map(a=>Array.isArray(a)?a[0]:a)].filter(Boolean).map(s=>String(s).toLowerCase()));
    for(const [word,note] of x.s||[]){ if(w.synonyms.length>=10||have.has(word)) continue; have.add(word); w.synonyms.push({word,note}); ns++; }
    if(!Array.isArray(w.alternatives)) w.alternatives=[];
    for(const [word,note] of x.a||[]){ if(w.alternatives.length>=8||have.has(word)) continue; have.add(word); w.alternatives.push([word,note]); na++; } }
  console.log('wordnet extra: +'+ns+' synonyms, +'+na+' alternatives'); }
{ const {pronounce}=require('./pronunciation.cjs'); let miss=[]; for(const w of words){ const p=pronounce(w.word); if(p) w.pron=p; else miss.push(w.word);} console.log('pronunciation:', words.length-miss.length, 'of', words.length, miss.length?'missing: '+miss.join(', '):''); }
for(const [f,v] of Object.entries(out)) fs.writeFileSync(OUT+f, JSON.stringify(v,null,0));
const counts={words:words.length,senses:new Set(words.map(w=>w.sense)).size,districts:districts.length,nuance:nuance.length,
  courses:courses.length,lessons:courses.reduce((a,c)=>a+c.topics.length,0),questions:courses.reduce((a,c)=>a+c.topics.reduce((b,t)=>b+t.qs.length,0),0),
  smalltalk:out['speaking.json'].smalltalk.length,roleplays:Object.keys(out['speaking.json'].roleplays).length,rooms:out['mansion.json'].rooms.length,items:out['mansion.json'].items.length,milestones:out['mansion.json'].milestones.length,games:out['games.json'].length,courses100:out['courses.json'].courses.length,placement:out['placement.json'].length};
fs.writeFileSync(OUT+'counts.json',JSON.stringify(counts,null,1));console.log(counts);
