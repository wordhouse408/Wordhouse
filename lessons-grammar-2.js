// Wordhouse lessons, batch 2: Grammar Level 3 (Intermediate) and Level 4 (Upper intermediate).
// Same standard: what it is, which form and when, why, common mistakes.
(function(){ const G=window.SECTIONS&&window.SECTIONS.grammar; if(!G) return;
const set=(id,intro,learn)=>{ const t=G.topics.find(x=>x.id===id); if(t){ t.intro=intro; t.learn=learn; } };

set("present","English has two ways to talk about now: one for habits and facts, one for what is happening at this moment.",[
 ["Two kinds of now","Present simple is for things that are always or usually true. Present continuous is for things happening right now, or just for a short time.\nhabits, routines → I walk to school every day.\nfacts that are always true → Water boils at 100°C.\nhappening at this moment → I am walking to school now.\nfor a short time → I'm staying with my aunt this week.",["She plays tennis on Saturdays.","Look! She is playing tennis."]],
 ["How to make present simple","Use the base verb. After he, she, it add -s (or -es).\nI, you, we, they → work\nhe, she, it → works\nnot → don't work / doesn't work\nquestion → Do you work? / Does she work?",["He watches TV every night.","She doesn't eat meat."]],
 ["How to make present continuous","am / is / are + verb-ing.\nI → am eating\nhe, she, it → is eating\nyou, we, they → are eating",["They are watching a film.","Is it raining?"]],
 ["Clue words","Words in the sentence tell you which one to use.\nalways, usually, often, every day, never → present simple\nnow, right now, at the moment, look!, listen! → present continuous",["I usually drink tea, but today I'm drinking coffee."]],
 ["Verbs that don't take -ing","Verbs about thinking, feeling and owning usually stay simple, even now: know, like, love, want, need, believe, understand, own.",["Wrong: I am knowing the answer.","Right: I know the answer."]],
 ["Common mistakes","Remember the -s after he, she, it, and be (am/is/are) before -ing.",["Wrong: He go to work by bus.","Right: He goes to work by bus.","Wrong: I reading now.","Right: I am reading now."]],
]);

set("questions","To ask a question in English, you usually put a helper verb before the person. Question words come first.",[
 ["Yes/no questions: flip it","With be, can, will, have: move it to the front.\nYou are ready. → Are you ready?\nShe can swim. → Can she swim?\nThey have finished. → Have they finished?",["Is it cold outside?","Can you help me?"]],
 ["With other verbs, add do/does/did","Normal verbs need a helper. The main verb goes back to its base form.\nyou, I, we, they (now) → Do you like it?\nhe, she, it (now) → Does she like it?\nany person (past) → Did they like it?",["Does he live here?","Did you see that?"]],
 ["Question words go first","Start with the question word, then the yes/no question order.\nwhat → thing\nwho → person\nwhere → place\nwhen → time\nwhy → reason\nhow → way",["Where do you live?","Why is she crying?"]],
 ["Who did it? No do","When who or what is the doer of the action, don't use do/does/did.\nWho called you? → who is the doer\nWho did you call? → you are the doer",["Who broke the window?","What happened?"]],
 ["Common mistakes","Don't forget the helper, and don't add -s or -ed after does/did.",["Wrong: Where you live?","Right: Where do you live?","Wrong: Does she likes it?","Right: Does she like it?","Wrong: Did you went?","Right: Did you go?"]],
]);

set("past","Past simple tells a finished story. Past continuous sets the scene: what was going on at that moment.",[
 ["Past simple: finished actions","For things that started and finished in the past, often with a time (yesterday, last week, in 2010).\nregular verbs → add -ed: walk → walked, play → played\nirregular verbs → learn by heart: go → went, see → saw, eat → ate\nnot → didn't + base verb: I didn't go\nquestion → Did + base verb: Did you go?",["I visited Paris last year.","She didn't call me."]],
 ["Past continuous: the background","was / were + verb-ing. For something in progress at a past moment.\nI, he, she, it → was walking\nyou, we, they → were walking",["At 8 pm I was cooking dinner.","They were playing football."]],
 ["Together: background + event","The long action is past continuous. The short action that interrupts it is past simple. Use when or while.\nlong action → I was having a shower\nshort action → when the phone rang.",["I was walking home when it started to rain.","While she was sleeping, the cat ate her dinner."]],
 ["Common irregular verbs","be → was/were\nhave → had\ndo → did\ngo → went\nsee → saw\ncome → came\ntake → took\nmake → made\nsay → said\nget → got",["We had pizza and came home early."]],
 ["Common mistakes","After did / didn't, use the base form. Use was with I/he/she/it and were with you/we/they.",["Wrong: I didn't saw him.","Right: I didn't see him.","Wrong: We was late.","Right: We were late."]],
]);

set("future","English has three common ways to talk about the future. Each one shows how sure or how planned it is.",[
 ["Will: decisions now, promises, guesses","Use will when you decide at the moment of speaking, promise, offer, or guess.\ndecide now → I'm thirsty. I'll get some water.\npromise or offer → I'll help you.\nguess → I think it will rain.",["Don't worry, I'll call you later."]],
 ["Going to: plans and things you can see coming","Use am/is/are going to + verb for something you already planned, or something you can see is about to happen.\nalready planned → I'm going to visit my gran on Sunday.\nyou can see it → Look at those clouds. It's going to rain.",["We're going to buy a new car."]],
 ["Present continuous: fixed arrangements","For plans with a time and other people involved, like something in your diary.",["I'm meeting Sam at 6.","We're flying to Rome on Friday."]],
 ["Which one?","Ask yourself: did I just decide (will), did I plan it (going to), or is it booked with a time (present continuous)?",["A: We have no milk. B: I'll buy some. (just decided)","I'm going to buy milk after work. (planned)"]],
 ["Common mistakes","After will, use the base verb with no to. Don't use will after when or if.",["Wrong: I will to call you.","Right: I will call you.","Wrong: When I will arrive, I'll text you.","Right: When I arrive, I'll text you."]],
]);

set("prepositions","In, on and at are small words for place and time. Think of them as a target: at is the smallest point, on is a surface, in is inside a space.",[
 ["Time: at, on, in","From small to big.\nexact time → at 5 o'clock, at night, at the weekend (UK)\ndays and dates → on Monday, on 3 May, on my birthday\nmonths, years, seasons, parts of the day → in July, in 2020, in summer, in the morning",["The film starts at 8 on Friday.","I was born in 2010."]],
 ["Place: at, on, in","at → a point or a place where something happens: at the bus stop, at school, at home\non → a surface or a line: on the table, on the wall, on the bus\nin → inside something: in the box, in the room, in London",["The keys are on the table in the kitchen.","I'm at the station."]],
 ["Getting around","get in / out of → a car or taxi (small)\nget on / off → a bus, train, plane, bike (big or you stand on it)",["Get in the car!","We got off the train."]],
 ["Common mistakes","Use on for days and in for months. Use in for cities and countries.",["Wrong: I'll see you in Monday.","Right: I'll see you on Monday.","Wrong: She lives at London.","Right: She lives in London."]],
]);

set("comparatives","To compare two things, use -er or more. To say something is number one in a group, use -est or most.",[
 ["Short words: -er and -est","One-syllable adjectives (and two-syllable ones ending in -y) add -er and -est.\ntall → taller → the tallest\nbig → bigger → the biggest (double the last letter)\nhappy → happier → the happiest (y becomes i)",["My brother is taller than me.","It's the biggest city in the country."]],
 ["Long words: more and most","Adjectives with two or more syllables use more and most.\nbeautiful → more beautiful → the most beautiful\ninteresting → more interesting → the most interesting",["This book is more interesting than that one."]],
 ["Special words","good → better → the best\nbad → worse → the worst\nfar → further → the furthest",["Your English is better than mine.","That was the worst day ever."]],
 ["Than and the","Use than after the comparative. Use the before the superlative.",["She's faster than him.","She's the fastest in the team."]],
 ["Common mistakes","Never use more and -er together. Don't forget than and the.",["Wrong: more bigger","Right: bigger","Wrong: She is the more beautiful.","Right: She is the most beautiful.","Wrong: He is taller that me.","Right: He is taller than me."]],
]);

set("countable","Some things you can count (one apple, two apples). Some you can't (water, money, advice). The words for amount depend on which kind it is.",[
 ["Countable or not?","Countable nouns have a plural. Uncountable nouns don't; they are like a mass or an idea.\ncountable → an apple, two apples, a chair, three chairs\nuncountable → water, rice, money, information, advice, furniture",["I need some advice.","I need two chairs."]],
 ["Much, many, a lot of","many → countable (many apples)\nmuch → uncountable, mostly in questions and not (much water)\na lot of → both, in any sentence",["How many eggs do we need?","We don't have much time.","There are a lot of people here."]],
 ["A few and a little","Small amounts. A few with countable, a little with uncountable.\ncountable → a few friends\nuncountable → a little sugar",["I have a few questions.","Add a little salt."]],
 ["Some and any","some → positive sentences and offers\nany → questions and not",["I have some money.","Do you have any money?","I don't have any money."]],
 ["Common mistakes","Uncountable nouns never take -s or a/an.",["Wrong: I need an advice.","Right: I need some advice.","Wrong: How much people?","Right: How many people?","Wrong: informations","Right: information"]],
]);

set("perfect","Present perfect (have + past participle) links the past to now. Use it when WHEN it happened doesn't matter, or when it's still true now.",[
 ["How to make it","have / has + past participle (the 3rd form).\nI, you, we, they → have eaten\nhe, she, it → has eaten\nnot → haven't / hasn't eaten\nquestion → Have you eaten?",["I have finished my homework.","She has lost her keys."]],
 ["When to use it","experience in your life (no time) → I have been to Japan.\nresult you can see now → I've broken my arm.\nstarted in the past, still going → I have lived here for five years.\nnews → The team has won!",["Have you ever seen snow?","We've known each other since 2015."]],
 ["Present perfect or past simple?","If you say WHEN (yesterday, last year, in 2019), use past simple. If the time is not finished or not said, use present perfect.\nfinished time → I saw that film last week.\nno time / life so far → I have seen that film.",["I went to Spain in 2019. I've been to Spain three times."]],
 ["For and since","for + a length of time; since + the starting point.\nfor → for two hours, for ten years\nsince → since Monday, since 2010, since I was a child",["I've waited for an hour.","I've waited since 3 o'clock."]],
 ["Common mistakes","Don't use present perfect with finished times like yesterday or ago.",["Wrong: I have seen him yesterday.","Right: I saw him yesterday.","Wrong: I live here since 2010.","Right: I have lived here since 2010."]],
]);

set("usedto","Used to talks about things that were true or happened often in the past, but are not true now.",[
 ["What it means","used to + base verb = this was true before, but it's not true now.\npast habit → I used to play football every day. (I don't now)\npast state → She used to have long hair. (now it's short)",["We used to live in a small town."]],
 ["Not and questions","Use did, and the form is use to (no d).\nnot → I didn't use to like coffee.\nquestion → Did you use to walk to school?",["Did you use to have a dog?"]],
 ["Not the same: be used to","be used to + -ing = to be comfortable with something because you do it a lot. It is about now, not the past.\nused to (past habit) → I used to get up early.\nam used to (normal for me) → I'm used to getting up early.",["I'm used to the cold now."]],
 ["Common mistakes","Used to is only for the past. For present habits use usually.",["Wrong: I use to walk to work every day now.","Right: I usually walk to work.","Wrong: I used to going there.","Right: I used to go there."]],
]);

set("modals","Can, must, should, might and the others are helper verbs that add a feeling: ability, need, advice or possibility.",[
 ["What each one means","can → ability or permission: I can swim. Can I go?\nmust → a strong need or rule: You must wear a seatbelt.\nhave to → a need from outside: I have to work tomorrow.\nshould → advice: You should rest.\nmight / may → maybe: It might rain.\ncould → past ability, or polite request: Could you help me?",["You should see a doctor.","I can't come today."]],
 ["How to use them","Modal + base verb. No -s, no to, no -ed.\nwrong → She cans swim. / She can to swim.\nright → She can swim.",["He must leave now.","It may be true."]],
 ["Mustn't and don't have to","They are NOT the same.\nmustn't → it's not allowed: You mustn't smoke here.\ndon't have to → it's not necessary: You don't have to come (but you can).",["You mustn't touch that! It's hot.","It's Sunday. I don't have to get up early."]],
 ["How sure are you?","must → I'm almost sure it's true: He must be tired.\nmight / may / could → maybe: He might be tired.\ncan't → I'm almost sure it's not true: He can't be tired, he just woke up.",["That must be Ana. She said she'd come."]],
 ["Common mistakes","No to after modals (except have to, ought to). No -s with he/she/it.",["Wrong: You should to go.","Right: You should go.","Wrong: She musts study.","Right: She must study."]],
]);

set("gerunds","After some verbs you use to + verb (to swim). After others you use the -ing form (swimming). It depends on the first verb.",[
 ["Verbs + -ing","These are followed by verb-ing.\nlikes and dislikes → enjoy, love, hate, mind, can't stand\nstopping and finishing → finish, stop, give up, avoid\nothers → suggest, keep, practise, miss",["I enjoy reading.","She finished cleaning."]],
 ["Verbs + to","These are followed by to + verb. Many are about the future or a plan.\nwants and plans → want, hope, plan, decide, expect\npromises and tries → promise, agree, refuse, try, manage\nothers → need, learn, would like",["I want to travel.","He decided to stay."]],
 ["After little words, always -ing","After prepositions (about, of, at, for, without, before, after), use -ing.",["I'm good at drawing.","Thanks for helping me.","She left without saying goodbye."]],
 ["Stop: two meanings","stop + -ing → no longer do it: I stopped smoking.\nstop + to → pause to do something else: I stopped to smoke.",["We stopped to buy water."]],
 ["Common mistakes","",["Wrong: I enjoy to dance.","Right: I enjoy dancing.","Wrong: I want going home.","Right: I want to go home.","Wrong: I'm interested in learn English.","Right: I'm interested in learning English."]],
]);

set("pastperfect","Past perfect (had + past participle) shows that one past action happened BEFORE another past action.",[
 ["How to make it","had + past participle, the same for everyone.\npositive → I had eaten.\nnot → She hadn't seen it.\nquestion → Had they left?",["When I arrived, the film had started."]],
 ["The earlier past","Two things in the past: the earlier one uses had.\nfirst → The train left. (had left)\nsecond → I got to the station. (got)\ntogether → When I got to the station, the train had left.",["I was hungry because I hadn't eaten all day."]],
 ["When it matters","If you tell events in order, you don't need it. Use it when you jump back in time.\nin order → I ate, then I went out.\njumping back → I went out. I had eaten before.",["She told me she had lost her phone."]],
 ["Common mistakes","Don't use past perfect for one simple past event.",["Wrong: I had gone to the cinema yesterday.","Right: I went to the cinema yesterday.","Wrong: When I arrived, they already left.","Right: When I arrived, they had already left."]],
]);

set("conditionals","If sentences talk about a condition and its result. The tense tells you how real or likely it is.",[
 ["Zero: always true","If + present, present. For facts and things that always happen.\nIf you heat ice, → it melts.",["If I drink coffee at night, I can't sleep."]],
 ["First: real and possible future","If + present, will + verb. Something that could really happen.\nIf it rains tomorrow, → we will stay home.",["If you study, you'll pass."]],
 ["Second: unreal or unlikely now","If + past, would + verb. Something imaginary or very unlikely.\nIf I won the lottery, → I would buy a house.\nadvice → If I were you, I would wait.",["If I had wings, I would fly."]],
 ["Third: the past you can't change","If + had + past participle, would have + past participle. About a past that didn't happen.\nIf I had studied, → I would have passed. (but I didn't study)",["If we had left earlier, we wouldn't have missed the train."]],
 ["Common mistakes","Don't put will or would in the if part.",["Wrong: If it will rain, we'll stay home.","Right: If it rains, we'll stay home.","Wrong: If I would have money, I would travel.","Right: If I had money, I would travel."]],
]);

set("passive","Active says who does the action. Passive puts the focus on what happens, when the doer is unknown, obvious or not important.",[
 ["Active vs passive","active → Someone stole my bike. (focus on the thief)\npassive → My bike was stolen. (focus on the bike)",["English is spoken here.","The museum was built in 1900."]],
 ["How to make it","be (in the right tense) + past participle.\npresent → is / are made\npast → was / were made\nfuture → will be made\nperfect → has been made",["These phones are made in Korea.","The report will be finished tomorrow."]],
 ["Adding the doer: by","If the doer is important, add by.",["The book was written by J.K. Rowling."]],
 ["When to use it","Use passive when the doer is unknown, obvious, or not important, and in news, science and formal writing.",["My wallet has been stolen.","The results were checked twice."]],
 ["Common mistakes","Don't forget be, and use the past participle, not the past form.",["Wrong: The house built in 1990.","Right: The house was built in 1990.","Wrong: The window was broke.","Right: The window was broken."]],
]);
})();
