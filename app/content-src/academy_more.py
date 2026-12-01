# Lessons 2 and 3 for the academies that have no full course yet.
# Format: lesson(id, title, icon, intro, pages, qs). pages = [title, text, examples]; text lines "a → b" become rows, "Why…?" lines become tip boxes.
def L(p,a,w,y): return {'p':p,'a':a,'w':w,'y':y}
def lesson(id,title,icon,intro,pages,qs,level='Basic'): return {'id':id,'title':title,'icon':icon,'level':level,'intro':intro,'learn':pages,'qs':qs}
MORE={}

MORE['collocations']=[
 lesson('colloc2','Take, have and get','🔗','Three small verbs with many partners. Learning their pairs makes you sound natural fast.',[
  ['Take or have?','Take often means you choose to do something or use something. Have is for experiences, meals and things that happen to you.\nWhy not "make a shower"? English simply pairs shower with take (US) or have (UK). These pairs are habits of the language, so learn them as chunks.\ntake → a photo, a break, a taxi, a risk, notes\nhave → breakfast, a good time, a chat, a problem, an idea',['Let\'s take a break.','We had a great time.']],
  ['Get: becoming and receiving','Get often means become (get tired, get married) or receive (get a message).\nWhy is get so common? It is short and informal, so people use it in speech instead of become or receive.\nget → ready, lost, better, a job, an email',['I got lost in the city.','Did you get my email?']]],[
  L('I\'m tired. Let\'s ___ a break.','take',['make','do','get'],'We take a break: you choose to stop for a while.'),
  L('We ___ breakfast at eight.','have',['take','make','do'],'Meals go with have: have breakfast, have lunch.'),
  L('Without a map, I ___ lost.','got',['made','took','had'],'Get + adjective means become: get lost, get tired.'),
  L('He likes to ___ risks.','take',['make','do','have'],'We take risks, take chances.')]),
 lesson('colloc3','Work collocations','💼','At work, a few fixed pairs appear in every meeting and email.',[
  ['Meetings and deadlines','You hold or have a meeting; you meet or miss a deadline; you set a goal; you reach an agreement.\nWhy not "do a meeting"? Do is for tasks; a meeting is an event you hold or attend.\nhold → a meeting, a conference\nmeet / miss → a deadline\nset / reach → a goal, a target\nreach → an agreement, a decision',['We need to meet the deadline.','We reached an agreement.']],
  ['Strong verbs for results','Raise awareness, run a business, launch a product, solve a problem, take responsibility.\nWhy learn these? Plain verbs (do, make) sound vague. These pairs sound precise and professional.',['She runs a small business.','We launched the app in May.']]],[
  L('If you finish on time, you ___ the deadline.','meet',['do','make','win'],'You meet a deadline (on time) or miss it (late).'),
  L('After a long talk, both sides ___ an agreement.','reached',['did','made up','took'],'You reach an agreement, like arriving at a place.'),
  L('She ___ her own company.','runs',['makes','does','drives'],'You run a business or company: you manage it every day.'),
  L('Which is natural?','launch a product',['open a product','start up a product','fire a product'],'Companies launch new products.')])]

MORE['idioms']=[
 lesson('idioms2','Work idioms','💼','These idioms come up in offices every day. Knowing them helps you follow meetings.',[
  ['Everyday office idioms','Why learn them? Colleagues use them without thinking, and they are rarely explained.\non the same page → agreeing, understanding the same thing\nback to square one → starting again from the beginning\nthe ball is in your court → it\'s your turn to decide or act\ncut corners → do something cheaply or badly to save time',['Let\'s make sure we\'re on the same page.','The deal failed, so we\'re back to square one.']],
  ['When not to use them','Idioms are informal. Why be careful? In formal writing or with people learning English, plain words are clearer.\ninformal → Let\'s touch base next week.\nclear → Let\'s talk again next week.',['Let\'s touch base on Monday.']]],[
  L('"We\'re on the same page" means…','we agree and understand the same thing',['we are reading a book','we sit together','we are lost'],'Same page = same understanding.'),
  L('The plan failed and we must start again. We\'re…','back to square one',['on the same page','cutting corners','in your court'],'Square one is the start of a board game.'),
  L('"The ball is in your court" means…','it\'s your turn to act',['you are good at tennis','you lost','wait for me'],'Like tennis: now you must hit the ball.'),
  L('In a formal report, it\'s better to write…','plain words, not idioms',['as many idioms as possible','slang','texting short forms'],'Formal writing should be clear to everyone.')]),
 lesson('idioms3','Feelings idioms','💛','Idioms often describe feelings with pictures.',[
  ['Pictures for feelings','Why use them? They make feelings vivid and friendly in conversation.\nover the moon → very happy\nfeel blue → feel sad\non edge → nervous\nget cold feet → become too nervous to do something you planned',['She was over the moon about the new job.','He got cold feet before the wedding.']],
  ['Strength matters','Over the moon is stronger than happy. Feel blue is softer than depressed.\nWhy care? Using a strong idiom for a small feeling sounds funny or dramatic.',['I\'m a bit on edge before the test.']]],[
  L('She got the job she wanted. She\'s…','over the moon',['feeling blue','on edge','getting cold feet'],'Over the moon = very happy.'),
  L('"I feel blue" means…','I feel sad',['I feel cold','I am angry','I am sick'],'Blue is linked to sadness, as in blues music.'),
  L('He planned to propose but became too nervous. He…','got cold feet',['was over the moon','felt blue','broke the ice'],'Cold feet = losing courage before something.'),
  L('Before the exam, he was nervous. He was…','on edge',['on the same page','over the moon','back to square one'],'On edge = tense and nervous.')])]

MORE['reading']=[
 lesson('read2','Find the main idea','🎯','Every paragraph has one main idea. Finding it is the key reading skill.',[
  ['Where is the main idea?','Usually in the first sentence (the topic sentence), sometimes in the last.\nWhy? Writers often say the point, then support it. Look for the sentence the others explain.\ntopic sentence → the point\nsupporting sentences → reasons, examples, details',['Exercise helps the brain. It increases blood flow and improves memory.']],
  ['Signal words','Some words tell you what comes next.\nhowever, but → a change or contrast\nfor example → a detail, not the main idea\ntherefore, so → a result or conclusion\nWhy watch them? After "however" the writer often gives their real point.',['Many people think cats are lazy. However, they are very active at night.']]],[
  L('In most paragraphs, the main idea is usually in…','the first sentence',['the middle word','a footnote','the title only'],'The topic sentence usually comes first.'),
  L('"For example" introduces…','a detail that supports the point',['the main idea','a contrast','the conclusion'],'Examples support; they are not the main point.'),
  L('After "however", the writer usually…','changes direction or gives their real point',['repeats the same idea','gives an example','ends the text'],'However signals a contrast.'),
  L('"Therefore" shows…','a result or conclusion',['a new topic','a question','an example'],'Therefore = so, as a result.')]),
 lesson('read3','Guess words from context','🔍','You don\'t need a dictionary for every new word. The sentence around it gives clues.',[
  ['Four kinds of clues','definition → "A nomad, a person who moves from place to place, …"\nopposite → "Unlike his talkative sister, Tom is taciturn."\nexample → "Citrus fruits, such as lemons and oranges, …"\ngeneral sense → "After the long hike, we were famished and ate everything."\nWhy guess? Stopping for every word breaks your understanding of the whole text.',['After the hike, we were famished.']],
  ['When to use a dictionary','Use it when the word appears many times or the meaning changes the whole sentence.\nWhy not always? Reading speed and enjoyment drop, and you remember less of the story.',[]]],[
  L('"Unlike his talkative sister, Tom is taciturn." Taciturn means…','quiet, not talking much',['very friendly','tall','angry'],'Unlike talkative = the opposite of talkative.'),
  L('"After the hike we were famished and ate everything." Famished means…','very hungry',['very tired','very happy','very cold'],'Ate everything is the clue.'),
  L('"Citrus fruits, such as lemons and oranges" — the clue type is…','example',['opposite','definition','sound'],'Such as gives examples.'),
  L('You should use a dictionary when…','the word appears many times or is key',['you see any new word','never','only for short words'],'Look up words that matter to the meaning.')])]

MORE['listening']=[
 lesson('listen2','Weak forms','🎧','Small words like to, for and can are said very quickly in normal speech.',[
  ['Strong and weak','In fast speech, small grammar words lose their full vowel and become a short "uh" sound (schwa).\nto → tuh (I want tuh go)\nfor → fer (This is fer you)\ncan → kn (I kn swim)\nand → n (rock n roll)\nWhy? English stresses the important words and rushes the small ones, so the rhythm stays even.',['I want to go.','This is for you.']],
  ['Can or can\'t?','In American English, can is short (kn) and can\'t keeps a full vowel and a stop: "I CAN\'T go".\nWhy it matters: hearing the vowel length tells you yes or no, because the final t is often silent.',['I can swim.','I can\'t swim.']]],[
  L('In fast speech, "for you" often sounds like…','fer you',['four you','far you','fore you'],'For becomes a weak "fer".'),
  L('Which word is usually stressed in "I want to go home"?','home',['to','I','want to'],'Content words like home get stress; to is weak.'),
  L('How can you hear "can\'t" (not can)?','it has a longer, stronger vowel',['the t is always loud','it is said faster','it is never said'],'Can is short and weak; can\'t is strong.'),
  L('The weak "uh" sound is called…','schwa',['vowel','diphthong','flap'],'Schwa is the most common sound in English.')]),
 lesson('listen3','Listen for meaning, not every word','👂','You do not need every word. Listen for the stressed words: they carry the message.',[
  ['Content words','Nouns, main verbs, adjectives and negatives are stressed. Grammar words are not.\nWhy listen this way? The stressed words alone tell the story: "NEED ... REPORT ... FRIDAY".',['I need the report by Friday.']],
  ['Ask, don\'t panic','If you miss something, ask about the part you missed.\nWhy? It shows you were listening, and it is faster than "Sorry?".\nfull → Sorry, when did you say?\nfull → Did you say Friday or Thursday?',['Sorry, did you say Friday?']]],[
  L('Which words carry the message?','stressed content words',['small grammar words','only the first word','only the last word'],'Content words are stressed and carry meaning.'),
  L('From "I NEED the REPORT by FRIDAY" you understand…','the report is needed by Friday',['someone likes reports','Friday is free','nothing'],'The stressed words tell the story.'),
  L('You missed the day. Best question:','Sorry, which day did you say?',['What?','Repeat everything.','I don\'t understand English.'],'Ask about the exact part you missed.'),
  L('Is it OK not to hear every word?','Yes, focus on the stressed words',['No, you must hear all','Only for experts','Never'],'Natives also skip small words when listening.')])]

MORE['voice']=[
 lesson('voice2','The power of the pause','⏸️','A pause is not empty. It gives weight to what comes next and time for people to think.',[
  ['Where to pause','before a key point → "The answer is... (pause) yes."\nafter a key point → let it land\ninstead of "um" → silence sounds confident\nWhy? Listeners need a moment to process. Without pauses, important ideas get lost in the stream.',['The result was... record sales.']],
  ['Pause vs filler','Fillers (um, uh, like) fill silence because we are nervous. A pause does the same job but sounds calm.\nWhy not keep fillers? Many fillers make you sound unsure and distract people.',[]]],[
  L('Instead of saying "um", it\'s better to…','pause silently',['speak faster','say "like"','apologise'],'A short silence sounds calmer than a filler.'),
  L('A pause before a key point…','builds attention',['wastes time','looks rude','means you forgot'],'Listeners lean in during the pause.'),
  L('After an important point, you should…','pause to let it land',['rush to the next idea','laugh','repeat um'],'Give people time to take it in.'),
  L('Many fillers make you sound…','unsure',['expert','funny','calm'],'Fillers signal nervousness.')]),
 lesson('voice3','Stress changes meaning','🔊','The word you stress tells people what matters most.',[
  ['One sentence, many meanings','I didn\'t say he stole it.\nI didn\'t SAY → maybe I wrote it\nI didn\'t say HE → someone else did\nI didn\'t say he STOLE it → maybe he borrowed it\nWhy learn this? Stressing the wrong word can send the wrong message.',['I didn\'t SAY he stole it.']],
  ['Stress the new information','In answers, stress the new part.\nQ: Is the meeting on Monday? A: No, it\'s on TUESDAY.\nWhy? The listener already knows "meeting"; Tuesday is the news.',['No, it\'s on TUESDAY.']]],[
  L('"I didn\'t say HE stole it" suggests…','someone else stole it',['I wrote it','he borrowed it','nothing was stolen'],'Stress on HE points to the person.'),
  L('Q: Is it at 3? A: No, it\'s at FOUR. Why stress four?','it\'s the new information',['it\'s the longest word','by habit','it\'s a number'],'Stress the new part of the answer.'),
  L('Stressing the wrong word can…','change the meaning',['make no difference','correct grammar','make you faster'],'Stress tells people what matters.'),
  L('"I didn\'t say he STOLE it" suggests…','he did something else with it',['someone else stole it','I didn\'t speak','he stole it'],'Stress on STOLE questions the action.')])]

MORE['conversation']=[
 lesson('conv2','Keep a conversation going','🔄','Conversations die when answers are too short. Add a little, then ask back.',[
  ['Answer + extra + question','A short answer ends the talk. Add one detail and return the question.\nshort → "Fine."\nbetter → "Good, thanks. I went hiking on Saturday. How about you?"\nWhy does it work? The detail gives the other person something to ask about, and the question shares the turn.',['Good, thanks. I tried a new café. Did you do anything fun?']],
  ['Follow-up questions','Listen for a detail and ask about it.\nThey: "I just got back from Spain."\nYou: "Oh nice! What was the best part?"\nWhy not change the topic? Following up shows you were really listening.',['What was the best part?']]],[
  L('"How was your weekend?" Best answer:','Great! I visited my cousins. How was yours?',['Fine.','Weekend.','Why do you ask?'],'Answer, add a detail, ask back.'),
  L('They say "I started learning guitar." Best follow-up:','Oh cool! What made you start?',['I like football.','OK.','Guitars are expensive.'],'Ask about the detail they gave.'),
  L('Why add a small detail to your answer?','it gives the other person something to talk about',['to sound clever','to end the talk','it is grammar'],'Details keep the talk going.'),
  L('Changing the topic right away can seem…','like you weren\'t listening',['polite','smart','normal always'],'Follow-ups show interest.')]),
 lesson('conv3','Disagree politely','🤝','You can disagree and still keep the relationship warm.',[
  ['Soften, then say it','blunt → You\'re wrong.\nsoft → I see your point, but I think…\nsoft → That\'s true, although…\nsoft → I\'m not sure I agree. What about…?\nWhy soften? People listen better when they don\'t feel attacked.',['I see your point, but I think we need more time.']],
  ['Disagree with the idea, not the person','Say "That plan might be risky" not "You\'re careless".\nWhy? Criticising the person makes them defend themselves instead of thinking about the idea.',['That plan might be risky because…']]],[
  L('Most polite way to disagree:','I see your point, but I think…',['You\'re wrong.','That\'s stupid.','No.'],'Acknowledge, then give your view.'),
  L('Better to criticise…','the idea, not the person',['the person','nobody ever','their accent'],'Talk about the plan, not the character.'),
  L('Why soften disagreement?','people listen better when not attacked',['it\'s grammar','to lose','to be vague'],'Softening keeps the door open.'),
  L('"That\'s true, although…" is used to…','partly agree, then add a different view',['fully agree','end the talk','ask a question'],'Although introduces a contrast.')])]

MORE['thinking']=[
 lesson('think2','Name things around you','🏷️','The fastest way to start thinking in English: name what you see and do, in English, all day.',[
  ['The naming habit','Look around and name things silently: cup, window, laptop, I\'m opening the door.\nWhy does it work? Your brain links objects directly to English words, without your first language in the middle.',['I\'m making coffee. The water is boiling.']],
  ['Describe your actions','Talk to yourself in short sentences while you cook, walk or tidy.\nWhy short? Short sentences are easy to make fast, which builds speed and confidence.',['Now I\'m chopping onions.']]],[
  L('The naming habit means…','naming things you see in English',['translating every word','writing essays','memorising lists only'],'Name objects directly in English.'),
  L('Why use short sentences when talking to yourself?','they build speed and confidence',['they are more formal','grammar needs it','they are longer'],'Short and fast builds the habit.'),
  L('Thinking in English skips…','the translation step',['grammar','vocabulary','listening'],'You go straight from idea to English.'),
  L('A good moment to practise is…','while cooking or walking',['only in class','never alone','only when writing'],'Everyday moments are perfect.')]),
 lesson('think3','Describe, don\'t translate','🔄','When you don\'t know a word, describe it. Don\'t stop to translate.',[
  ['Talk around the word','Forgot "ladder"? Say "the thing you climb to reach high places".\nUseful frames → It\'s a kind of… / It\'s like… but… / You use it to…\nWhy? Describing keeps you talking, and people usually give you the word.',['It\'s a kind of tool you use to open bottles.']],
  ['Think in chunks','Learn whole phrases: "I\'m not sure", "It depends", "Let me think".\nWhy chunks? You pull them out ready-made instead of building each word from scratch.',['It depends on the weather.']]],[
  L('You forget "ladder". Best move:','say "the thing you climb to reach high places"',['stop talking','use your own language','say nothing'],'Describe it and keep going.'),
  L('"You use it to cut paper" describes…','scissors',['a pen','glue','a ruler'],'The frame "You use it to…" describes function.'),
  L('Why learn chunks like "It depends"?','you can use them ready-made, fast',['they are rare','they are formal only','for spelling'],'Chunks save thinking time.'),
  L('Describing a word you forgot helps because…','you keep talking and others help',['it is grammar','it impresses people','it is shorter'],'Communication continues.')])]

MORE['impromptu']=[
 lesson('imp2','Buy time gracefully','⏳','You don\'t have to answer instantly. A short bridge phrase gives you seconds to think.',[
  ['Bridge phrases','That\'s a great question.\nLet me think about that for a second.\nThere are a couple of ways to look at this.\nWhy use them? They sound thoughtful, not stuck, and give your brain 3 to 5 seconds.',['That\'s a great question. Let me think for a second.']],
  ['Don\'t overuse them','One bridge is enough. Why? Three in a row sounds like avoiding the question.',[]]],[
  L('A good phrase to buy time:','Let me think about that for a second.',['Um um um.','I don\'t know.','Next question.'],'Bridges sound thoughtful.'),
  L('How many bridge phrases should you use before answering?','one',['three','five','none ever'],'More than one sounds like avoiding.'),
  L('Bridge phrases give you about…','3 to 5 seconds to think',['a minute','an hour','no time'],'A few seconds is enough to plan.'),
  L('"There are a couple of ways to look at this" also…','sets up a structured answer',['ends the talk','changes topic','is rude'],'It promises two clear points.')]),
 lesson('imp3','Past, present, future','🕐','A simple structure for any "What do you think about…?" question.',[
  ['Three time steps','past → how it used to be\npresent → how it is now\nfuture → where it\'s going\nWhy does this work? Time order is natural for listeners, and it gives you three things to say about anything.',['Phones used to be for calls. Now they run our lives. Soon they may replace wallets.']],
  ['PREP or time?','Use PREP (Point, Reason, Example, Point) for opinions. Use past-present-future for "tell me about" or trend questions.\nWhy two? Different questions need different shapes.',[]]],[
  L('"What do you think about remote work?" A time-structure answer starts with…','how work used to be',['your salary','a joke','the end'],'Past first, then present, then future.'),
  L('Past-present-future works well for…','trend or change questions',['yes/no questions','spelling','apologies'],'It shows how things change.'),
  L('For a clear opinion, use…','PREP',['past-present-future','silence','a list of facts'],'PREP gives point, reason, example, point.'),
  L('Why is time order easy to follow?','it is natural for listeners',['it is shorter','it is formal','it avoids grammar'],'People expect stories in time order.')])]

MORE['storytelling']=[
 lesson('story2','Start in the action','🎬','Boring stories start with background. Great stories start in the middle of something happening.',[
  ['Cut the warm-up','slow → "So, last year, in March, I was working at a company and…"\nstrong → "The fire alarm went off in the middle of my presentation."\nWhy start there? Action creates a question in the listener\'s mind: what happens next?',['The fire alarm went off in the middle of my presentation.']],
  ['Add the background later','Give the context in one sentence after the hook.\nWhy? Once people care, they want the background.',[]]],[
  L('Which opening is strongest?','"My phone rang at 3 a.m."',['"So, let me tell you some background."','"This might be boring, but…"','"Um, it was a normal day."'],'Start in the action.'),
  L('Why start in the action?','it makes people want to know what happens next',['it is shorter grammar','it hides the end','it is formal'],'A hook creates curiosity.'),
  L('When should you give the background?','after the hook, briefly',['first, in detail','never','at the very end only'],'Context comes once people care.'),
  L('"This might be boring, but…" is a…','weak opening',['strong hook','good ending','question'],'Never tell people your story is boring.')]),
 lesson('story3','Show, don\'t tell','🎨','Telling names a feeling. Showing gives details so people feel it themselves.',[
  ['Details beat labels','tell → "I was nervous."\nshow → "My hands were shaking and I read the same line three times."\nWhy? Details create a picture; labels just give information.',['My hands were shaking.']],
  ['Use the senses','What did you see, hear, smell? One sense detail is enough to bring a scene alive.\nWhy one? Too many slow the story down.',['The room smelled of fresh coffee.']]],[
  L('Which line shows (not tells) nervousness?','My hands were shaking.',['I was nervous.','I felt bad.','It was a feeling.'],'Physical details show the feeling.'),
  L('Show, don\'t tell means…','use details so people feel it',['say the feeling directly','skip the story','use big words'],'Let listeners draw the conclusion.'),
  L('How many sense details are usually enough?','one well-chosen detail',['ten','none','all five senses'],'One vivid detail brings the scene alive.'),
  L('"The crowd went silent" shows…','tension or surprise',['happiness only','nothing','boredom'],'Silence shows a strong moment.')])]

MORE['public']=[
 lesson('ps2','Three-part talk','🧱','Almost every good talk has the same shape: tell them what, tell them, tell them again.',[
  ['Opening, body, close','opening → hook + what the talk is about\nbody → two or three main points\nclose → repeat the key message + one action\nWhy repeat? Listeners can\'t re-read. Repetition helps the message stick.',['Today I\'ll share three ways to save time.']],
  ['The rule of three','Three points feel complete. Why not seven? People can\'t remember long lists from a talk.',[]]],[
  L('How many main points work best in a short talk?','two or three',['ten','one hundred','none'],'Three is easy to remember.'),
  L('Why repeat your key message at the end?','listeners can\'t re-read a talk',['to fill time','it is grammar','to confuse them'],'Repetition makes it stick.'),
  L('A strong close includes…','the key message and one action',['an apology','new topics','"That\'s it, I guess."'],'End with what to remember and do.'),
  L('The opening should include…','a hook and the topic',['all details','your full CV','the ending'],'Hook first, then the topic.')]),
 lesson('ps3','Handle nerves','😮‍💨','Nerves are normal, even for professionals. The goal is not zero nerves, it is useful nerves.',[
  ['Body first','Breathe out slowly (longer out than in). Stand with weight on both feet. Hold something still, not a pen to click.\nWhy breathe out? A long out-breath slows your heart rate.',['Breathe in for 4, out for 6.']],
  ['Reframe it','Say "I\'m excited", not "I\'m nervous". The body feeling is almost the same.\nWhy does it help? Excitement points energy forward instead of into fear.',[]]],[
  L('To calm down, make your out-breath…','longer than your in-breath',['shorter','stop it','very fast'],'A long out-breath slows the heart.'),
  L('Saying "I\'m excited" instead of "I\'m nervous"…','turns the energy into something useful',['is lying','makes it worse','is rude'],'Same feeling, better direction.'),
  L('The goal with nerves is…','useful nerves, not zero nerves',['no feelings at all','to hide forever','to cancel'],'Some energy helps performance.'),
  L('While speaking, hold…','still, with weight on both feet',['a pen to click','your breath','your phone'],'A stable stance looks and feels calm.')])]

MORE['show']=[
 lesson('show2','Energy and contrast','⚡','Audiences notice change. Loud then quiet, fast then slow: contrast keeps attention.',[
  ['Change something','Vary pace, volume and movement.\nflat → same speed, same volume, same spot\nalive → slow for the key line, quick for the story, a step forward for the big point\nWhy contrast? Our brains stop noticing anything that doesn\'t change.',['(quietly) And then... (loud) the lights came on!']],
  ['Match energy to the room','A big hall needs bigger energy; a small meeting needs calm energy.\nWhy? Too much energy in a small room feels like a show, not a talk.',[]]],[
  L('What keeps attention best?','contrast: changes in pace and volume',['one steady tone','reading slides','standing still always'],'Change is what we notice.'),
  L('For a key line, try…','slowing down',['speeding up','mumbling','turning around'],'Slow = important.'),
  L('In a small meeting, energy should be…','calm and warm',['huge and loud','none','theatrical'],'Match the room.'),
  L('"Flat" delivery means…','same speed and volume all the time',['speaking clearly','good energy','using stories'],'Flat = no contrast.')]),
 lesson('show3','The power of a surprise','🎁','A small surprise wakes up an audience: a question, a prop, a twist.',[
  ['Three easy surprises','a surprising number → "We waste 40 minutes a day looking for things."\na prop → hold up a real object\na twist → "Everything I just said… is wrong."\nWhy? Surprise makes the brain pay attention and remember.',['We waste 40 minutes a day looking for things.']],
  ['Keep it true','A surprise must be honest and connected to your message.\nWhy? A fake shock breaks trust, and people remember being tricked.',[]]],[
  L('Which is a good surprise opening?','a surprising true number',['a long apology','reading the agenda','a fake fact'],'Surprising facts wake people up.'),
  L('A surprise must be…','true and connected to the message',['as shocking as possible','random','false but funny'],'Trust matters more than shock.'),
  L('Why do surprises work?','they make the brain pay attention and remember',['they fill time','they confuse','they are rude'],'Surprise boosts attention.'),
  L('Holding up a real object is a…','prop',['slide','footnote','filler'],'Props make ideas concrete.')])]

MORE['body']=[
 lesson('body2','Eye contact','👀','Eye contact builds trust, but too much feels like staring.',[
  ['How much?','In conversation, look at the other person about half to two-thirds of the time, more when listening than when speaking.\nWhy look away sometimes? Constant eye contact can feel aggressive; looking away while thinking is natural.',[]],
  ['In a group','Give each person a few seconds, a full thought each, not a fast scan.\nWhy? Scanning looks nervous; holding a thought with one person makes everyone feel included in turn.',[]]],[
  L('Healthy eye contact in conversation is about…','half to two-thirds of the time',['100% of the time','never','5% of the time'],'Too much feels like staring.'),
  L('You usually make more eye contact when…','listening',['speaking','eating','reading'],'Listeners look more to show attention.'),
  L('In a group, it\'s best to…','hold one thought with one person, then move',['scan quickly','look at the floor','look at one person only'],'One thought, one person.'),
  L('Looking away while thinking is…','natural',['rude','a lie','always nervous'],'People often look away to think.')]),
 lesson('body3','Hands and gestures','🙌','Your hands can support your words or distract from them.',[
  ['Useful gestures','open palms → honesty, openness\ncounting on fingers → "three reasons"\nshowing size → "it\'s this big"\nWhy use them? Gestures help people see your ideas and help you find words.',[]],
  ['Distracting habits','touching your face, clicking a pen, hands in pockets the whole time.\nWhy avoid them? They pull attention away from what you say and can look nervous.',[]]],[
  L('Open palms usually show…','honesty and openness',['anger','boredom','lying'],'Open hands say "nothing to hide".'),
  L('Which is a distracting habit?','clicking a pen',['counting points on fingers','open palms','showing size'],'Repeated fidgets pull attention.'),
  L('Gestures help speakers…','find words and show ideas',['hide nerves only','talk faster','skip points'],'Gestures support thinking.'),
  L('To show "three reasons", you can…','count on your fingers',['cross your arms','touch your face','turn away'],'Counting gestures organise ideas.')])]

MORE['social']=[
 lesson('soc2','Read the room','👥','Before you speak, notice the mood: energy, formality and what people need.',[
  ['Three things to notice','energy → tired, excited, tense?\nformality → jokes OK, or serious?\nneed → do they want ideas, comfort, or a decision?\nWhy? The same words can work in one room and fail in another.',[]],
  ['Adjust','Tired room → be brief. Tense room → be calm and clear. Happy room → a light joke is fine.\nWhy adjust? Matching people\'s state makes them open to you.',[]]],[
  L('The team is tired after a long day. You should…','be brief',['give a long talk','tell many jokes','add more topics'],'Respect their energy.'),
  L('"Read the room" means…','notice the mood before you speak',['read a book aloud','look at the walls','ignore people'],'Sense energy, formality and needs.'),
  L('In a tense meeting, it\'s best to be…','calm and clear',['loud and funny','silent always','sarcastic'],'Calm lowers tension.'),
  L('Why adjust to the room?','matching people\'s state makes them open',['to copy them','it\'s required by law','to win'],'People listen when they feel understood.')]),
 lesson('soc3','Remember names','📛','Using someone\'s name makes them feel noticed. Most people forget names in seconds.',[
  ['Say it, use it, link it','say it back → "Nice to meet you, Priya."\nuse it once → "Priya, what do you do?"\nlink it → connect it to something (Priya, project manager, likes chess)\nWhy? Using the name quickly moves it into memory.',['Nice to meet you, Priya.']],
  ['If you forget','Be honest and quick: "I\'m sorry, tell me your name again?"\nWhy not avoid it? Asking early is fine; avoiding it for months is awkward.',[]]],[
  L('Best way to remember a new name:','say it back and use it once',['just listen','write it later','never use it'],'Using it fixes it in memory.'),
  L('You forgot someone\'s name. Best:','Sorry, tell me your name again?',['Hey you!','Avoid them','Guess a name'],'Asking early is honest and fine.'),
  L('Using someone\'s name makes them feel…','noticed',['annoyed','confused','small'],'Names show attention.'),
  L('"Link it" means…','connect the name to something about the person',['write it down','forget it','spell it'],'Links help memory.')])]

MORE['emotional']=[
 lesson('eq2','Name the feeling','🏷️','Naming an emotion precisely makes it smaller and easier to manage.',[
  ['Beyond "bad"','Instead of "I feel bad", find the exact word.\nbad → disappointed, frustrated, anxious, embarrassed, lonely\nWhy? Each one needs a different solution. Frustrated needs a fix; lonely needs people.',['I\'m not angry, I\'m disappointed.']],
  ['Name it to tame it','Saying "I notice I\'m frustrated" creates a small distance from the feeling.\nWhy does it help? It moves you from reacting to thinking.',['I notice I\'m frustrated right now.']]],[
  L('"Frustrated" is the best word when…','something keeps blocking you',['you miss someone','you are embarrassed','you are scared'],'Frustration comes from blocked goals.'),
  L('Why name a feeling precisely?','each feeling needs a different solution',['to sound smart','to hide it','it is grammar'],'The right name points to the right fix.'),
  L('"I notice I\'m anxious" helps because…','it creates distance from the feeling',['it makes it stronger','it ends it','it blames others'],'Naming moves you to thinking.'),
  L('Feeling bad because others saw your mistake is…','embarrassed',['lonely','bored','proud'],'Embarrassment is about being seen.')]),
 lesson('eq3','Give feedback without hurting','💬','Good feedback is specific, kind and about behaviour, not personality.',[
  ['Situation, behaviour, impact','situation → "In today\'s meeting,"\nbehaviour → "you interrupted Sara twice,"\nimpact → "so we didn\'t hear her idea."\nWhy this shape? It describes facts, not character, so people don\'t get defensive.',[]],
  ['Behaviour, not personality','"You\'re rude" attacks who they are. "You interrupted" describes what they did.\nWhy? People can change actions; they can\'t easily change who they are.',[]]],[
  L('Best feedback:','In the meeting, you interrupted Sara, so we missed her idea.',['You\'re rude.','You always do this.','Everyone hates that.'],'Situation, behaviour, impact.'),
  L('Feedback should be about…','behaviour',['personality','their family','their looks'],'Actions can change.'),
  L('Why use situation-behaviour-impact?','it describes facts, so people aren\'t defensive',['it is shorter','it hides the problem','it is a law'],'Facts are easier to hear.'),
  L('"You always…" is a problem because…','it exaggerates and attacks',['it is too specific','it is polite','it is a question'],'Always/never make people defend themselves.')])]

MORE['humor']=[
 lesson('hum2','Self-deprecating humour','🙃','Laughing gently at yourself makes you relatable. It works when it\'s small and confident.',[
  ['Small, not sad','good → "I\'m great with directions. I only got lost twice on the way here."\ntoo much → "I\'m useless at everything."\nWhy the difference? A small joke shows confidence; a big one sounds like low self-worth.',[]],
  ['Not at work-critical moments','Don\'t joke about your skill in the area people trust you with.\nWhy? A surgeon joking about shaky hands is not funny.',[]]],[
  L('Good self-deprecating humour is…','small and confident',['harsh about yourself','about others','constant'],'Small jokes show confidence.'),
  L('"I\'m useless at everything" sounds…','like low self-worth',['funny','confident','professional'],'Too much self-criticism worries people.'),
  L('Avoid joking about…','the skill people trust you for',['the weather','traffic','your coffee habit'],'It can damage trust.'),
  L('Why does self-deprecating humour work?','it makes you relatable',['it shows superiority','it insults others','it is formal'],'People connect with honest imperfection.')]),
 lesson('hum3','The rule of three','3️⃣','Two normal things, then a surprise: a simple joke shape.',[
  ['Pattern, pattern, break','"I need three things in the morning: coffee, sunlight, and a full week off."\nWhy funny? The first two set a pattern; the third breaks it.',['Coffee, sunlight, and a full week off.']],
  ['Timing','Pause a moment before the third item.\nWhy? The pause lets people expect the pattern, so the surprise lands.',[]]],[
  L('In the rule of three, the joke is usually in…','the third item',['the first item','the second item','the title'],'The third breaks the pattern.'),
  L('"I love Mondays, early alarms, and… no, I don\'t." The funny part is…','the twist at the end',['the first word','the alarms','Mondays'],'The break creates the laugh.'),
  L('Before the third item, it helps to…','pause briefly',['speed up','explain the joke','whisper'],'Timing lets the surprise land.'),
  L('The first two items should…','set a normal pattern',['be the jokes','be random','be very long'],'A pattern sets expectations.')])]

MORE['charisma']=[
 lesson('char2','Full presence','🎯','Charismatic people make you feel like the only person in the room.',[
  ['Be fully there','phone away, eyes on the person, no checking the door.\nWhy does it matter? People feel attention instantly, and they remember how you made them feel.',[]],
  ['Listen to understand','Ask, then really listen; reply to what they said.\nWhy? Waiting for your turn to talk shows, and it breaks the connection.',[]]],[
  L('The fastest way to show presence:','phone away, eyes on the person',['check messages','look around the room','talk about yourself'],'Attention is felt instantly.'),
  L('Listening to understand means…','replying to what they actually said',['waiting for your turn','planning your story','nodding only'],'Real replies show real listening.'),
  L('People remember most…','how you made them feel',['your exact words','your shoes','your job title'],'Feelings stay longest.'),
  L('Charisma combines…','warmth and confidence',['volume and speed','jokes and slang','money and status'],'Warm + strong = charismatic.')]),
 lesson('char3','Warm voice, steady body','🌤️','Warmth and power show in small signals.',[
  ['Warmth signals','smile with your eyes, nod, lean in a little, use their name.\nWhy? These say "I like you and I\'m safe".',[]],
  ['Power signals','steady posture, slower speech, fewer fillers, finish sentences with a falling tone.\nWhy falling tone? Rising at the end can sound like a question, even when it\'s a statement.',['We\'ll launch on Monday. (falling)']]],[
  L('A warmth signal is…','leaning in a little',['crossing arms','looking at your phone','talking faster'],'Leaning in shows interest.'),
  L('A power signal is…','slower, steady speech',['many fillers','rushing','rising tone on every sentence'],'Calm speed shows confidence.'),
  L('Ending a statement with a rising tone can sound…','like a question',['very confident','angry','formal'],'Falling tone sounds certain.'),
  L('Warmth without power can seem…','nice but not convincing',['arrogant','scary','charismatic'],'You need both.')])]

MORE['critical']=[
 lesson('crit2','Spot weak arguments','🕳️','Some arguments sound strong but have holes. Learn the common ones.',[
  ['Three common traps','attacking the person → "Don\'t listen to her, she\'s young."\neveryone does it → "It must be good, everyone uses it."\nonly two choices → "Either we cut costs or we close."\nWhy are they weak? None of them gives a real reason about the idea itself.',[]],
  ['Ask: what\'s the evidence?','When you hear a claim, ask "How do we know?"\nWhy? Strong claims need evidence; confidence is not evidence.',['How do we know that?']]],[
  L('"Ignore his idea, he\'s new." This attacks…','the person, not the idea',['the evidence','the data','the plan'],'Attacking the person avoids the argument.'),
  L('"Either we do this or we fail" may be…','a false choice',['proof','a strong argument','evidence'],'There are often more options.'),
  L('"Everyone uses it, so it\'s good" is weak because…','popularity isn\'t proof',['it\'s too long','it uses data','it is polite'],'Many people can be wrong.'),
  L('The best question for any claim:','How do we know?',['Who cares?','Why are you here?','Is it long?'],'Ask for evidence.')]),
 lesson('crit3','Build a strong argument','🏗️','Claim, reason, evidence: the three parts of every strong argument.',[
  ['Claim, reason, evidence','claim → We should start meetings at 10.\nreason → People are more focused after their first tasks.\nevidence → Last month, 10 a.m. meetings finished 15 minutes faster.\nWhy all three? A claim alone is an opinion; with reason and evidence it can persuade.',[]],
  ['Answer the other side','Mention the best objection and reply to it.\nWhy? It shows fairness and makes your argument harder to knock down.',['Some say 10 is late, but…']]],[
  L('An argument needs claim, reason and…','evidence',['volume','jokes','length'],'Evidence supports the reason.'),
  L('"Meetings at 10 finished 15 minutes faster" is…','evidence',['a claim','a joke','an opinion'],'Facts and data are evidence.'),
  L('Why mention the other side?','it shows fairness and strengthens your case',['it weakens you','it wastes time','it confuses'],'Answering objections builds trust.'),
  L('A claim without reasons is…','just an opinion',['an argument','evidence','a fact'],'Reasons turn opinion into argument.')])]

MORE['persuasion']=[
 lesson('pers2','Start with their why','🎯','People are persuaded by their own reasons, not yours.',[
  ['Find what they care about','Ask first: "What matters most to you here?"\nThen connect: "This saves time, which you said is the big issue."\nWhy? People defend their own goals; they resist goals pushed on them.',['What matters most to you here?']],
  ['Benefits, not features','feature → "The app has reminders."\nbenefit → "You\'ll never miss a deadline."\nWhy? People buy results, not specifications.',[]]],[
  L('Before persuading, ask…','what matters most to them',['for a decision','them to hurry','about their salary'],'Their reasons persuade best.'),
  L('"You\'ll never miss a deadline" is a…','benefit',['feature','price','fact sheet'],'Benefits describe results for them.'),
  L('"It has 12 GB of memory" is a…','feature',['benefit','story','emotion'],'Features describe the product.'),
  L('Why connect to their goals?','people defend their own goals',['it\'s faster','it\'s legal','it avoids talking'],'Ownership creates agreement.')]),
 lesson('pers3','Social proof and stories','📣','Examples of real people and short stories persuade more than lists of facts.',[
  ['Real examples','"Three teams already use this and cut meeting time by a third."\nWhy does it work? People feel safer following others like them.',[]],
  ['Honest only','Never invent numbers or testimonials.\nWhy? If people discover it, you lose all trust, and the next true claim won\'t be believed.',[]]],[
  L('"Three teams already use it" is…','social proof',['a threat','a feature','a joke'],'Others\' choices reassure us.'),
  L('Invented testimonials are…','dishonest and destroy trust',['clever','normal','persuasive long-term'],'Persuasion must be honest.'),
  L('Why do stories persuade?','people remember and feel them',['they are long','they avoid facts','they are formal'],'Stories create emotion and memory.'),
  L('Social proof works best with examples of…','people similar to the listener',['famous strangers only','robots','nobody'],'Similar people feel relevant.')])]

MORE['negotiation']=[
 lesson('neg2','Ask, then listen','👂','The best negotiators ask more questions than they make statements.',[
  ['Open questions','What would make this work for you?\nWhat\'s most important in this deal?\nWhy open questions? They reveal interests that a yes/no question would hide.',['What would make this work for you?']],
  ['Silence is a tool','After an offer, wait. Don\'t rush to fill the silence.\nWhy? People often add information or improve their offer to end the silence.',[]]],[
  L('Best question in a negotiation:','What would make this work for you?',['Yes or no?','Why are you difficult?','Is that your final answer?'],'Open questions reveal interests.'),
  L('After making an offer, you should…','wait in silence',['lower it immediately','keep talking','leave'],'Silence invites the other side to move.'),
  L('Open questions usually start with…','what, how, why',['do, is, can','yes, no','never'],'They need full answers.'),
  L('Good negotiators mostly…','ask and listen',['talk loudly','threaten','repeat demands'],'Information wins deals.')]),
 lesson('neg3','Trade, don\'t give','🔄','Never give something for nothing. Every concession should get something back.',[
  ['If… then…','"If you can sign today, then we can include delivery."\nWhy this form? It links your concession to theirs, so value moves both ways.',['If you can pay upfront, then we can lower the price.']],
  ['Know your walk-away point','Decide before you start: what is the least you will accept?\nWhy? Without it, pressure in the moment pushes you to accept a bad deal.',[]]],[
  L('Best way to offer a concession:','"If you sign today, then we can include delivery."',['"OK, free delivery."','"Fine, whatever."','"Please accept."'],'Trade: something for something.'),
  L('A walk-away point is…','the least you will accept, decided before',['where you leave the room','the first offer','the price list'],'It protects you from pressure.'),
  L('Giving something for nothing teaches the other side…','to keep asking',['to stop','to thank you','to leave'],'Free concessions invite more demands.'),
  L('"If… then…" links…','your concession to theirs',['two prices','two meetings','two people'],'Value moves both ways.')])]

MORE['business']=[
 lesson('biz2','Clear emails','📧','A good work email gets the point across in the first two lines.',[
  ['Point first','weak → "Hi, I hope you\'re well. I wanted to touch base about several things…"\nstrong → "Hi Sam, can you approve the budget by Friday? Details below."\nWhy? Busy people read the top and decide whether to read the rest.',['Can you approve the budget by Friday? Details below.']],
  ['One email, one ask','Put the action and the deadline clearly. Use short paragraphs or bullets.\nWhy? Several asks in one email means some get missed.',[]]],[
  L('The main request should be…','in the first two lines',['at the end','hidden in the middle','in the subject only'],'People read the top first.'),
  L('Which subject is best?','Budget approval needed by Friday',['Hi','Some things','Question'],'Clear subjects get opened.'),
  L('Why one main ask per email?','several asks get missed',['emails must be short by law','it\'s rude','to save paper'],'One clear action gets done.'),
  L('A clear request includes…','the action and a deadline',['a long greeting','an apology','a joke'],'What and when.')]),
 lesson('biz3','Speak up in meetings','🗣️','Short, structured contributions get heard.',[
  ['Useful openers','Can I add something here?\nBuilding on Ana\'s point…\nI see it a bit differently…\nWhy openers? They let you enter politely and show how your idea connects.',['Building on Ana\'s point, we could…']],
  ['Say it in 30 seconds','Point, one reason, stop.\nWhy stop? Long speeches lose people; a short point invites questions.',[]]],[
  L('A polite way to join a discussion:','Can I add something here?',['Stop talking.','Listen to me.','Wrong.'],'Ask to come in politely.'),
  L('"Building on Ana\'s point" shows…','your idea connects to hers',['you disagree strongly','you weren\'t listening','you want to leave'],'It links ideas and respects colleagues.'),
  L('A strong meeting contribution is…','a point and one reason, then stop',['a 10-minute speech','only questions','silence'],'Short points get heard.'),
  L('To disagree politely, say…','I see it a bit differently…',['You\'re wrong.','No way.','That\'s silly.'],'Soft openers keep it professional.')])]

MORE['leadership']=[
 lesson('lead2','Say no with respect','🙅','Leaders protect focus. That means saying no clearly and kindly.',[
  ['No + reason + alternative','"I can\'t take this on this week because of the launch. I could look at it on Monday."\nWhy this shape? It is clear, explains the limit, and still helps.',[]],
  ['Avoid vague maybes','"Maybe, let\'s see" creates false hope.\nWhy is that worse? People plan around your maybe, then feel let down.',[]]],[
  L('Best way to say no:','I can\'t this week because of the launch. Monday?',['Maybe, let\'s see.','No.','Ask someone else.'],'No + reason + alternative.'),
  L('A vague "maybe" can…','create false hope',['always help','sound strong','end the request'],'Clear answers are kinder.'),
  L('Assertive means…','clear about your needs and respectful',['aggressive','silent','always agreeing'],'Clear and respectful.'),
  L('Offering an alternative shows…','you still want to help',['weakness','you are lying','you are busy'],'It keeps the relationship strong.')]),
 lesson('lead3','Give clear direction','🧭','Clear direction answers three questions: what, why, and by when.',[
  ['What, why, when','"Please prepare the client summary (what) so we can decide on pricing (why) by Thursday noon (when)."\nWhy all three? Without why, people can\'t make good choices; without when, priorities clash.',[]],
  ['Check understanding','Ask: "What will you do first?" instead of "Is that clear?"\nWhy? People say yes to "Is that clear?" even when it isn\'t.',['What will you do first?']]],[
  L('Clear direction includes…','what, why and by when',['only what','only a deadline','a long story'],'All three remove confusion.'),
  L('Better than "Is that clear?":','What will you do first?',['Got it?','OK?','Any questions? No? Good.'],'It checks real understanding.'),
  L('Why explain the reason?','people can make better choices',['to fill time','it\'s polite only','to sound smart'],'Context helps judgement.'),
  L('Without a deadline…','priorities can clash',['work is faster','nothing changes','everyone agrees'],'When matters.')])]

MORE['executive']=[
 lesson('exec2','Lead with the answer','📌','Senior people want the answer first, then the support.',[
  ['Bottom line up front','weak → "So we looked at five options, and then…"\nstrong → "We should choose option B. It\'s cheapest and fastest. Here\'s why."\nWhy? Leaders have little time; the answer first lets them decide or ask.',['We should choose option B.']],
  ['Then three reasons, max','Why three? More reasons dilute the strongest ones.',[]]],[
  L('With senior leaders, start with…','the answer or recommendation',['the history','all five options','an apology'],'Bottom line up front.'),
  L('How many reasons should follow?','up to three',['ten','none','as many as possible'],'Fewer, stronger reasons.'),
  L('"So we looked at five options and then…" is…','a slow start',['bottom line up front','a strong opening','a recommendation'],'It delays the point.'),
  L('Why lead with the answer?','leaders can decide or ask quickly',['it is shorter grammar','to hide details','to sound casual'],'Respect their time.')]),
 lesson('exec3','Stay calm under questions','🧊','How you answer a hard question matters as much as the answer.',[
  ['Pause, answer, stop','Pause, give a direct answer, stop.\nWhy stop? Over-explaining sounds defensive.',['Good question. Yes, it will cost more in year one.']],
  ['If you don\'t know','"I don\'t know yet. I\'ll find out and reply by tomorrow."\nWhy is this strong? Guessing damages credibility; a clear follow-up builds it.',[]]],[
  L('When you don\'t know the answer, say…','I don\'t know yet. I\'ll reply by tomorrow.',['Make up a number','Change the topic','Talk for five minutes'],'Honest + follow-up = credible.'),
  L('After a direct answer, you should…','stop',['keep explaining','apologise','ask for praise'],'Over-explaining sounds unsure.'),
  L('A short pause before answering looks…','thoughtful',['weak','rude','confused'],'Calm pauses show control.'),
  L('Guessing an answer can…','damage credibility',['build trust','save time always','impress'],'Wrong guesses are remembered.')])]
