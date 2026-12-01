// Wordhouse: "Say it better". Swap "very + plain word" for one precise word. Each topic: a lesson, then games.
(function(){ const S=window.SECTIONS=window.SECTIONS||{};
// [plain, better, meaning, when/how it differs, daily example]
const SETS={
feel:{title:"Feelings",icon:"😊",level:"Basic",intro:"Swap “very + feeling” for one strong word. You sound more natural and more exact.",w:[
["very confused","bewildered","not able to understand what is happening","Stronger than confused: you're lost and surprised.","I was bewildered by the instructions."],
["very disappointed","gutted","extremely disappointed","Informal, very British. Fine with friends, not in a work email.","I was gutted when our trip was cancelled."],
["very embarrassed","mortified","extremely embarrassed","So embarrassed you want to disappear.","I was mortified when I forgot her name."],
["very eager","keen","interested and eager to do something","Positive and polite. Often “keen to” + verb.","I'm keen to learn more."],
["very annoyed","exasperated","very annoyed after the same problem again and again","Shows you've been patient for a long time.","I was exasperated after calling three times."],
["very sleepy","drowsy","feeling ready to fall asleep","Soft, heavy tiredness, often after food or medicine.","I feel drowsy after lunch."],
["very happy","delighted","very pleased","Warm and polite; great in emails and speeches.","We're delighted to welcome you."],
["very angry","furious","extremely angry","The strongest common word for anger.","Dad was furious about the broken window."],
["very scared","terrified","extremely frightened","Real, strong fear.","She's terrified of spiders."],
["very surprised","astonished","extremely surprised","Big surprise, often good.","I was astonished by how fast she learned."],
["very tired","exhausted","so tired you have no energy left","Body and mind are empty, not just sleepy.","I'm exhausted after the long shift."],
["very sad","heartbroken","extremely sad, usually because of a loss","For deep sadness about people, pets or love.","She was heartbroken when her dog died."]]},
things:{title:"Places & things",icon:"🏡",level:"Basic",intro:"Describe rooms, objects and places with one exact word.",w:[
["very comfortable","cozy","comfortable, warm and pleasant","For small, warm places. UK spelling: cosy.","This room is cozy."],
["very roomy","spacious","having plenty of space","For rooms, homes and cars with lots of space.","Their new apartment is spacious."],
["very crowded","cramped","with too little room to move comfortably","Negative: you feel squeezed.","The back seat felt cramped."],
["very delicate","fragile","easily broken or damaged","For glass, plates, and also feelings or health.","Be careful, this glass is fragile."],
["very strong","sturdy","solid and unlikely to break","For furniture, shoes, bags and buildings.","We need a sturdy table."],
["very big","enormous","extremely large","Bigger than big; good for size and amounts.","They live in an enormous house."],
["very small","tiny","extremely small","Everyday and friendly.","She has a tiny dog."],
["very old","ancient","extremely old, from long ago","For history; jokingly for old things.","We visited an ancient temple."],
["very clean","spotless","perfectly clean, not one mark","Praise for a clean place.","The kitchen is spotless."],
["very dirty","filthy","extremely dirty","Strong and a bit shocking.","His shoes were filthy after the hike."],
["very beautiful","gorgeous","extremely beautiful or attractive","Warm, informal praise for people, places and things.","What a gorgeous view!"],
["very ugly","hideous","extremely ugly","Strong; can be rude about people.","That old sofa is hideous."]]},
people:{title:"People",icon:"🧑‍🤝‍🧑",level:"Intermediate",intro:"Describe people exactly, kindly and clearly.",w:[
["very dependable","reliable","someone or something you can count on","The top word for teammates and machines.","She's a reliable teammate."],
["very welcoming","hospitable","friendly and generous to guests","For hosts, homes, towns and countries.","Our hosts were hospitable."],
["very clever","brilliant","extremely clever or skilled","Strong praise; British people also use it for “great”.","He's a brilliant engineer."],
["very funny","hilarious","extremely funny","You laugh out loud.","The film was hilarious."],
["very shy","timid","shy and easily frightened","Quiet and nervous, a bit like a small animal.","The new student is a little timid."],
["very brave","fearless","not afraid of anything","Stronger than brave.","The firefighters were fearless."],
["very talkative","chatty","liking to talk a lot, in a friendly way","Positive and friendly. “Talkative” is neutral.","Our taxi driver was chatty."],
["very rude","obnoxious","extremely rude and unpleasant","Very negative; use with care.","The man behind us was obnoxious."],
["very kind","compassionate","caring and wanting to help people who suffer","Deep kindness, often for people in trouble.","Nurses need to be compassionate."],
["very calm","composed","calm and in control, even under pressure","Great for work and interviews.","She stayed composed during the crisis."]]},
work:{title:"Work & email",icon:"💼",level:"Intermediate",intro:"Sound clear and professional in meetings and emails.",w:[
["very sensible","practical","useful and suited to real situations","Shows it will really work.","That's a practical solution."],
["very easy to use","convenient","saving you time or effort","For times, places and tools.","Is this a convenient time to talk?"],
["very cheap","affordable","priced so that people can pay","Positive. “Cheap” can sound low quality.","We're looking for an affordable hotel."],
["very short","concise","using few words but still clear","Praise for writing and talks.","Please keep your email concise."],
["very detailed","thorough","careful and covering all the important points","Praise for work and checks.","Thank you for the thorough explanation."],
["very boring","tedious","tiring because it's slow or repeated","For tasks, not people.","Entering all those numbers was tedious."],
["very quick","prompt","done without delay","Polite email word for fast replies.","Thank you for your prompt reply."],
["very important","crucial","extremely important; something depends on it","Stronger than important.","This meeting is crucial for the project."],
["very busy","swamped","having far too much work","Informal but common at work.","I'm swamped this week. Can we talk Monday?"],
["very difficult","challenging","difficult in a way that tests your skill","Positive tone: hard but worth it.","The new role is challenging."],
["very good","excellent","extremely good","Clear praise, fine in any situation.","You did an excellent job."],
["very simple","straightforward","easy to understand or do","For tasks, plans and instructions.","The process is straightforward."]]},
daily:{title:"Food & weather",icon:"🌦️",level:"Basic",intro:"Everyday words you can use today, at lunch or when you step outside.",w:[
["very hungry","starving","extremely hungry","Informal; people say it all the time.","I'm starving. Let's eat!"],
["very tasty","delicious","having a very good taste","The everyday top word for food.","This soup is delicious."],
["very hot","scorching","extremely hot (weather)","For burning sun and summer days.","It was a scorching day."],
["very cold","freezing","extremely cold","For weather, rooms and hands.","It's freezing outside."],
["very wet","soaked","completely wet","After rain or a splash.","I got soaked on the way home."],
["very thirsty","parched","extremely thirsty, with a dry mouth","Strong and vivid.","After the run I was parched."],
["very full","stuffed","having eaten too much","Informal, after a big meal.","No dessert for me, I'm stuffed."],
["very noisy","deafening","so loud it hurts your ears","For music, crowds and machines.","The music was deafening."],
["very quiet","silent","with no sound at all","Complete quiet.","The room went silent."],
["very windy","blustery","with strong, sudden winds","Good for describing weather.","It's a blustery afternoon."]]}};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const pick=(arr,n,not)=>arr.filter(x=>x!==not).sort(()=>Math.random()-.5).slice(0,n);
const topics=Object.entries(SETS).map(([id,T])=>{
  const W=T.w, learn=[];
  for(let i=0;i<W.length;i+=3){ const g=W.slice(i,i+3);
    learn.push([g.map(x=>x[1]).join(", "),g.map(x=>`${x[0]} → ${x[1]}`).join("\n")+"\n"+g.map(x=>`${cap(x[1])}: ${x[2]}. ${x[3]}`).join("\n"),g.map(x=>x[4])]); }
  learn[0][1]=("Why use one word instead of very + a plain word? One precise word is shorter and sounds more natural, and it shows exactly what kind of feeling or thing you mean. Very only says 'more'.\nWhy not use the strong word everywhere? Each one has its own tone and situation, so read the note on when to use it.\n")+learn[0][1];
  const qs=[], nots=o=>o.map(y=>`Not ${y[1]}: that means ${y[2]}.`).join(" ");
  W.forEach(x=>{ const others=W.filter(y=>y!==x);
    let o=pick(others,3); qs.push({p:`Say it better: “${x[0]}”`,a:x[1],w:o.map(y=>y[1]),y:`${cap(x[1])} means ${x[2]}. “${x[4]}” ${nots(o)}`});
    const re=new RegExp("\\b"+x[1]+"\\b","i");
    o=pick(others,3); if(re.test(x[4])) qs.push({a:x[4],w:o.map(y=>x[4].replace(re,y[1])),y:`${cap(x[1])} means ${x[2]}, which fits this sentence. ${nots(o)}`});
    o=pick(others,3); qs.push({p:`Which word means “${x[2]}”?`,a:x[1],w:o.map(y=>y[1]),y:`${cap(x[1])}. ${x[3]} ${nots(o)}`}); });
  return {id:"b_"+id,title:T.title,icon:T.icon,level:T.level,intro:T.intro,learn,qs};
});
S.better={title:"Say it better",icon:"💬",desc:"Swap “very + plain word” for one precise word: very confused → bewildered, very quick → prompt.",topics,
  units:[["Everyday",["b_feel","b_daily","b_things"]],["People & work",["b_people","b_work"]]]};
})();
