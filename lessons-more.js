// Wordhouse lessons, batch 4: Sentences, Pronunciation, Phrasal verbs, Mistakes, Spelling, Writing.
// Same standard: what it is, which form and when, why, common mistakes.
(function(){ const S=window.SECTIONS||{};
const set=(sec,id,intro,learn)=>{ const t=S[sec]&&S[sec].topics.find(x=>x.id===id); if(t){ t.intro=intro; t.learn=learn; } };

// ---------- Sentence building ----------
set("sentences","svo","Every full English sentence needs a WHO (subject) and a DOES (verb), in that order. Everything else is extra.",[
 ["The two must-haves","A sentence needs a subject (who or what) and a verb (what they do or are). Without both, it's not a full sentence.\nWhy does English need both? English doesn't use word endings to show who does what, so the subject must be said and come before the verb. Some languages drop the subject (Is raining), but English can't: It is raining.\nsubject + verb → Birds fly.\nsubject + verb → She laughed.\nonly a subject → The children in the garden. ✗\nonly a verb → Playing in the garden. ✗",["Babies cry.","The bus stopped."]],
 ["Add a receiver","An object is who or what receives the action. It comes right after the verb.\nWhy does the receiver come right after the verb? Its position shows it's the receiver. If you move it, the listener can't tell who did what.\nwho → She\ndoes → told\nwhat → a joke",["Birds build nests.","Sam kicked the ball."]],
 ["Add details at the end","How, where and when usually come after the main part, in that order.\nWhy details at the end? The main part (who does what) comes first so the listener understands quickly. Place and time are extra, so they wait until the end.\nmain part → She told a joke\nhow → loudly\nwhere → at dinner\nwhen → yesterday",["She told a joke loudly at dinner yesterday."]],
 ["Common mistakes","Keep the verb and its object together. Don't drop the subject.",["Wrong: Plays my sister tennis.","Right: My sister plays tennis.","Wrong: Is raining.","Right: It is raining."]],
]);
set("sentences","compound","Join two full sentences with and, but, or, so. Each word shows how the ideas are linked.",[
 ["Which joining word?","and → adds another idea\nWhy choose carefully? Each joining word shows a different link: and adds, but contrasts, so shows a result, or gives a choice. The wrong one changes the meaning.\nbut → shows a contrast or surprise\nor → gives a choice\nso → shows the result",["I was tired, so I went to bed.","She likes tea, but he prefers coffee."]],
 ["Comma before the joining word","When both halves are full sentences (each has a subject and a verb), put a comma before and, but, or, so.\nWhy a comma before the joining word? It marks the small pause where two full sentences meet. Why not a comma alone? A comma can't join two full sentences by itself. It needs and, but or so.",["It was late, so we went home."]],
 ["Common mistakes","A comma alone can't join two full sentences. Use a joining word or a full stop.",["Wrong: It was late, we went home.","Right: It was late, so we went home.","Right: It was late. We went home."]],
]);
set("sentences","complex","Because, when, if, although add a reason, a time, a condition or a contrast to your main idea.",[
 ["What each one adds","because → the reason\nWhy use these words? Because, although, when and if show how one idea depends on another: reason, contrast, time or condition.\nwhen → the time\nif → the condition\nalthough → a surprising contrast",["I stayed home because I was sick.","Although it was cold, we went swimming."]],
 ["Order and comma","The because/when/if part can come first or second. If it comes first, add a comma after it.\nWhy a comma only when the small part comes first? When the because or if part opens the sentence, the comma shows where the main part starts. At the end, the joining word already shows the link.\nfirst → When I got home, I made dinner.\nsecond → I made dinner when I got home.",["If you need help, call me."]],
 ["Common mistakes","A because/when/if part alone is not a sentence. And don't add but after although.\nWhy is 'Because I was tired.' not a sentence? Because makes the idea depend on another one. Without the main part, the listener is left waiting: because… what happened?",["Wrong: Because I was tired.","Right: I left early because I was tired.","Wrong: Although it was cold, but we swam.","Right: Although it was cold, we swam."]],
]);
set("sentences","variety","Good speakers and writers mix short and long sentences and start them in different ways. It keeps people listening.",[
 ["Start in different ways","Begin with a time, a place, an -ing phrase or a feeling word.\nWhy vary the start? If every sentence starts with I or The, writing sounds flat and repetitive. A different opening keeps the reader interested.\ntime → Last summer, we saw the northern lights.\nfeeling → Exhausted, she fell asleep.\n-ing → Smiling, he walked onto the stage.",["After the match, everyone cheered."]],
 ["Short for impact","After long sentences, one short sentence hits hard.\nWhy short sentences? After longer ones, a short sentence lands hard. It makes the reader stop and notice.",["We planned for months, saved every penny and packed for days. Then it rained."]],
 ["Join choppy sentences","Several tiny sentences sound robotic. Join them with who, which, -ing or adjectives.\nWhy join choppy sentences? Many very short sentences sound like a list and repeat words. Joining them shows how the ideas connect.",["Choppy: I have a dog. It is brown. It is friendly.","Smooth: I have a friendly brown dog."]],
]);

// ---------- Pronunciation ----------
set("pron","th","TH has two sounds, both made with the tip of your tongue between your teeth. Many learners say T, D, F or S instead.",[
 ["How to make it","Put the tip of your tongue lightly between your top and bottom teeth. Blow air out.\nWhy is TH hard? Very few languages have this sound, so learners swap it for t, d, s or z. The tongue between the teeth is what makes it English.\nsoft TH (no voice) → think, three, bath, month\nbuzzing TH (voice on) → this, that, mother, breathe",["I think it's Thursday.","This is my mother."]],
 ["Which TH?","Small everyday words (the, this, that, they, there, then, with) use the buzzing TH. Most other words use the soft TH.\nWhy two TH sounds? One has your voice on (this, mother), one has it off (think, three). Small grammar words like the, this and they almost always use the buzzing one.",["They thanked the three of them."]],
 ["Common mistakes","Without the tongue between the teeth, TH turns into another sound, and the word changes.\nthink → not sink or fink\nthree → not tree\nthey → not day or zey",["thin, tin, fin, sin"]],
]);
set("pron","vowels","Some English words differ only in how long the vowel is. Ship and sheep, full and fool. Getting it right avoids confusion.",[
 ["Short i and long ee","Short i is quick and relaxed. Long ee is longer, with a smile.\nWhy does it matter? English uses vowel length to tell words apart: ship and sheep, live and leave. Use the wrong one and you say a different word.\nshort → ship, live, fit, sit\nlong → sheep, leave, feet, seat",["Don't leave; live here!"]],
 ["Short u and long oo","Short u (as in full) is quick. Long oo (as in fool) is longer, with round lips.\nWhy are full and pool different? They're spelled with u and oo, but the sound is decided by each word. Short u (full, put) is relaxed; long oo (pool, food) pushes your lips forward.\nshort → full, pull, look\nlong → fool, pool, food",["The pool is full."]],
 ["Silent e changes the vowel","An e at the end is silent, but it makes the vowel before it say its name.\nWhy does silent e change the vowel? Hundreds of years ago, the final e was spoken. It made the vowel before it long. The e went silent, but the long vowel stayed: kit → kite.\nhat → hate\nkit → kite\nhop → hope\ncut → cute",["I hope you hop."]],
 ["Common mistakes","Making every vowel the same length. Say the pairs slowly, then faster.",["ship / sheep","full / fool","sit / seat"]],
]);
set("pron","stress","In every word with two or more parts, one part is louder and longer. Wrong stress can make you hard to understand even if every sound is right.",[
 ["What stress is","The stressed part is louder, longer and higher. The other parts are quick and soft.\nWhy does stress matter? English listeners recognise words by their stress first. Wrong stress can make a word impossible to recognise, even with perfect sounds.\nBAnana? → no\nbaNAna → yes\nPHOtograph → PHO is strong",["I love baNAnas."]],
 ["Nouns first, verbs second","Many two-part words that are both a noun and a verb change stress.\nWhy do nouns and verbs differ? English likes to stress the first part of thing-words (nouns), while many verbs kept the later stress they had in French.\nnoun → a PREsent, a REcord, an OBject\nverb → to preSENT, to reCORD, to obJECT",["She gave me a PREsent.","Let me preSENT my idea."]],
 ["Endings that move the stress","With -tion, -sion, -ic, -ity, the stress falls just before the ending.\nWhy do endings move the stress? Endings like -tion and -ic pull the stress to the syllable just before them, so photo → phoTOgraphy → photoGRAphic.\n-tion → inforMAtion, eduCAtion\n-ic → fanTAStic, eLECtric\n-ity → uniVERsity, abILity",["The university gave us information."]],
 ["Common mistakes","Stressing every part the same, or the wrong part.",["deVELop, not DEvelop","comFORtable is COMfortable (3 parts: COMF-ta-ble)"]],
]);
set("pron","ed","The -ed ending on past verbs has three different sounds: /t/, /d/ and /id/. Only one of them adds an extra syllable.",[
 ["Three sounds, one rule","Look at the last sound before -ed.\nWhy three sounds? It's about what's easy to say. After a soft sound that is just air (p, k, s), -ed is just air too: t. After a sound where your voice buzzes (a vowel, l, n), it's d. After t or d you need an extra syllable, id, or you couldn't hear it (wanted).\nafter t or d → /id/, an extra syllable: wanted (want-id), needed\nafter a soft sound (p, k, s, sh, ch, f) → /t/: stopped (stopt), walked, washed\nafter any other sound → /d/: played, cleaned, lived",["I wanted to go.","We walked home.","She lived in Rome."]],
 ["Why it matters","Adding an extra syllable where there isn't one sounds unnatural.\nWhy does it matter? If you add id to every word (walk-id), listeners hear an extra syllable and the word sounds wrong.",["walked = walkt (one syllable), not walk-ed"]],
 ["Common mistakes","",["Wrong: look-ed, stop-ped","Right: lookt, stopt","Right: start-ed, end-ed (extra syllable only after t and d)"]],
]);
set("pron","linking","In natural speech, words join together. That's why fast English sounds like one long word.",[
 ["Consonant + vowel join","When a word ends in a consonant and the next starts with a vowel, they join.\nWhy join? English speakers think in phrases, not single words. A final consonant moves forward to start the next vowel, so speech flows.\nturn it off → tur-ni-toff\nan apple → a-napple\npick it up → pi-ki-tup",["Turn it off.","Pick it up."]],
 ["Short forms in relaxed speech","going to → gonna\nWhy shorten? Very common phrases get worn down in fast speech, like going to → gonna. Why not write them? In writing they look careless.\nwant to → wanna\ngot to → gotta\nSay them in casual speech, but write the full form.",["I'm going to call you. (sounds like: I'm gonna call you)"]],
 ["D and T blend with Y","did you → didja\nWhy does d + y become j? The tongue moves from d to y so fast that the two sounds melt into one: did you → didja.\nwould you → wouldja\ndon't you → doncha\nwhat are you → whatcha",["Did you eat?","What are you doing?"]],
]);

// ---------- Phrasal verbs ----------
set("phrasal","pv1","A phrasal verb is a verb plus a small word (up, off, on, out, after…). Together they have a NEW meaning, often different from the verb alone.",[
 ["What is a phrasal verb?","The small word changes the meaning. You can't always guess it.\nWhy is the meaning different from the verb alone? The small word (up, out, after) changes the meaning, often in a way you can't guess. Look for = search, but look after = take care of.\nlook → use your eyes\nlook for → search\nlook after → take care of\nlook up → find information",["I'm looking for my keys.","Can you look after my cat?"]],
 ["Daily routine","get up → leave your bed\nwake up → stop sleeping\nput on → start wearing\ntake off → stop wearing\nturn on / off → start / stop a machine",["Put on your coat.","Turn off the lights."]],
 ["Moving around","go out → leave home for fun\ncome back → return\nsit down → take a seat\nstand up → get on your feet",["Let's go out tonight.","Please sit down."]],
 ["Common mistakes","Don't leave out the small word: it changes everything.\nWhy do learners say 'look my phone'? Some verbs need their small word. Look needs for when it means search. Without it, the sentence is incomplete.",["Wrong: I'm looking my phone.","Right: I'm looking for my phone.","Wrong: Turn of the TV.","Right: Turn off the TV."]],
]);
set("phrasal","pv2","Phrasal verbs for plans, work and problems. They are used every day at school and at work.",[
 ["Plans","set up → arrange or start\ncall off → cancel\nput off → delay\ncarry on → continue",["They called off the match.","We put off the meeting till Friday."]],
 ["Problems","figure out → understand or solve\nrun out of → have none left\ndeal with → handle\nsort out → fix",["We've run out of milk.","I'll deal with it."]],
 ["Where the object goes","With a noun, put it in the middle or at the end. With it/them/him/her, it MUST go in the middle.\nWhy does it go in the middle? With it, them or him, the pronoun must go between the verb and the small word: call it off, not call off it. With a longer noun, both orders work: call off the meeting / call the meeting off.\nnoun → Turn the TV off. / Turn off the TV.\npronoun → Turn it off. ✓ Turn off it. ✗",["Call it off.","Put them away."]],
 ["Common mistakes","",["Wrong: Turn off it.","Right: Turn it off.","Wrong: We ran out milk.","Right: We ran out of milk."]],
]);
set("phrasal","pv3","Phrasal verbs about people and feelings. They come up in every conversation about friends and family.",[
 ["Relationships","get along (with) → be friendly\nfall out (with) → argue and stop being friends\nmake up → become friends again\nbreak up → end a relationship\nlook up to → respect and admire",["We fell out, but we made up.","I look up to my grandmother."]],
 ["Feelings","cheer up → become happier\ncalm down → become calm\nput up with → tolerate\nlet down → disappoint",["Cheer up! It's not that bad.","Don't let me down."]],
 ["Opposites","look up to (respect) ↔ look down on (think you're better than)\nget along ↔ fall out",["She looks down on people who can't cook."]],
 ["Common mistakes","\nWhy is 'put up the noise' wrong? Put up with is a three-part verb, and you need all three parts. Put up alone means something else (put up a shelf).",["Wrong: I can't put up the noise.","Right: I can't put up with the noise.","Wrong: We fell up.","Right: We fell out."]],
]);

// ---------- Common mistakes ----------
set("mistakes","m1","These word pairs sound the same but mean different things. Even native speakers mix them up in writing.",[
 ["Your / you're","your → belongs to you: your bag\nWhy do people mix them up? They sound exactly the same. Your shows owning (your bag). You're is short for you are. Test: say you are. If it fits, write you're.\nyou're → you are: you're late\ntest → can you say 'you are'? Then write you're.",["You're right about your answer."]],
 ["Their / there / they're","their → belongs to them: their car\nWhy three spellings? They come from different words: there (place), their (belonging to them), they're (they are). Test: try they are, then a place.\nthere → a place, or there is/are: over there\nthey're → they are: they're coming",["They're parking their car over there."]],
 ["Its / it's","its → belongs to it: the dog wagged its tail\nWhy no apostrophe in its? Possessive pronouns (his, hers, its) never take one. It's always means it is or it has.\nit's → it is or it has: it's raining",["It's hot, and the cat is in its bed."]],
 ["Then / than, lose / loose","than → comparing: taller than me\nWhy then and than? Then is about time (first this, then that). Than is for comparing (bigger than). Lose (not win, not find) has one o; loose (not tight) has two.\nthen → time, next: then we left\nlose → not find, not win: lose your keys\nloose → not tight: loose jeans",["She's older than me. Then we left."]],
 ["Common mistakes","",["Wrong: Your welcome.","Right: You're welcome.","Wrong: Their going home.","Right: They're going home.","Wrong: I'm taller then him.","Right: I'm taller than him."]],
]);
set("mistakes","m2","Some verbs naturally go with certain words. These partners are called collocations, and the wrong partner sounds strange.",[
 ["Make or do?","make → create something, or these: a mistake, a decision, a plan, money, noise, friends\nWhy make or do? Make is for creating something new (make a cake, make a mistake). Do is for tasks and activities (do homework, do the dishes). Some phrases are just fixed, so learn them.\ndo → tasks and work, or these: homework, the dishes, a favour, your best, exercise",["I made a mistake.","Can you do me a favour?"]],
 ["Say or tell?","tell → a person comes after it: tell me, tell her\nWhy say or tell? Tell needs a person after it (tell me). Say is about the words, and needs to if you add a person (say to me).\nsay → no person, or say to someone: say hello\ntell also goes with → a story, a joke, the truth, a lie",["She told me the news.","She said hello."]],
 ["Borrow or lend?","borrow → you take (for a while)\nWhy borrow or lend? They're opposite directions. You borrow FROM someone (you take). You lend TO someone (you give). Test: who is giving?\nlend → you give (for a while)",["Can I borrow your pen?","Can you lend me your pen?"]],
 ["Common mistakes","",["Wrong: I did a mistake.","Right: I made a mistake.","Wrong: He said me a secret.","Right: He told me a secret.","Wrong: Can you borrow me money?","Right: Can you lend me money?"]],
]);
set("mistakes","m3","Small slips that make English sound foreign. Fix these and you'll sound much more fluent.",[
 ["For, since, ago","for → a length of time: for 5 years\nWhy ago with the past simple? Ago counts back from now to a finished moment, so the action is finished. For and since connect the past to now, so they go with the present perfect.\nsince → the starting point: since 2020\nago → how far back, with past simple: 5 years ago",["I've lived here for 5 years / since 2020.","I moved here 5 years ago."]],
 ["Fewer or less","fewer → things you can count: fewer cars, fewer people\nWhy fewer or less? Fewer is for things you count (fewer cars), less is for things you don't (less time). Many people say less cars, but in careful English use fewer.\nless → things you can't count: less time, less water",["There are fewer cars on Sundays, so there's less noise."]],
 ["Each and every + singular","each, every, everyone, everybody → singular noun and singular verb\nWhy a singular noun after each and every? They look at the members one by one, so the noun and verb are singular: every child needs.",["Every student has a book.","Everyone is here."]],
 ["Common mistakes","",["Wrong: I'm here since two hours.","Right: I've been here for two hours.","Wrong: less people","Right: fewer people","Wrong: Every children need love.","Right: Every child needs love."]],
]);

// ---------- Spelling ----------
set("spelling","sp1","English spelling looks random, but a few rules cover most words. Learn these and you'll make far fewer mistakes.",[
 ["Double the last letter","Short word, one vowel, one consonant at the end: double the consonant before -ing, -ed, -er.\nWhy double the letter? It keeps the vowel short. Running keeps the short u; runing would look like it rhymes with tuning.\nstop → stopped\nrun → running\nbig → bigger\nbut not → rain → raining (two vowels), help → helping (two consonants)",["We were running and stopped."]],
 ["Drop the silent e","Remove the silent e before -ing or -ed.\nWhy drop the silent e? The -ing already starts with a vowel, which keeps the vowel long, so the e isn't needed: write → writing.\nmake → making\nwrite → writing\nlove → loved",["She is writing a story."]],
 ["Y changes to i","Consonant + y: change y to i before most endings. Keep y before -ing.\nWhy change y to i? English spelling avoids y in the middle of words before most endings: happy → happiness. Why not before -ing? Then you'd get ii (studiing), so y stays: studying.\nhappy → happier, happily\ncarry → carried\ncarry → carrying (keep y)",["The baby cried, then stopped crying."]],
 ["I before e, except after c","When it sounds like ee, write ie, but write ei after c.\nWhy i before e? It's a pattern, not a law: believe, piece. After c it's usually ei: receive, ceiling. There are exceptions (weird, science), so learn those.\nie → believe, field, piece\nafter c → receive, ceiling",["I believe I received it."]],
 ["Common mistakes","",["Wrong: runing, writeing, recieve","Right: running, writing, receive"]],
]);
set("spelling","sp2","American and British English spell some words differently. Both are correct. Pick one and stay with it.",[
 ["-or and -our","US → color, favor, neighbor\nWhy are US and UK spellings different? In 1828, Noah Webster made an American dictionary and simplified some spellings: colour → color. Britain kept the older French-style spellings.\nUK → colour, favour, neighbour",["My favorite color (US) / My favourite colour (UK)"]],
 ["-ize and -ise","US → organize, realize\nWhy -ize and -ise? Both are old. American English chose -ize, British English uses both but -ise is more common.\nUK → usually organise, realise",["I realized (US) / I realised (UK)"]],
 ["-er and -re, single or double l","US → center, theater, traveled\nWhy centre and center? Britain kept the French spelling -re, and Webster changed it to -er to match the sound.\nWhy does the UK double the l? British spelling doubles a final l before -ed and -ing (travelled). American spelling only doubles it when the stress is at the end (compelled).\nUK → centre, theatre, travelled",["The city center (US) / centre (UK)"]],
 ["Common mistakes","Mixing both in one text looks careless.",["Wrong: My favourite color.","Right: My favorite color. (all US)","Right: My favourite colour. (all UK)"]],
]);
set("spelling","sp3","A word family is a group of words that grow from one root. Learn the root and you know four words.",[
 ["One root, four jobs","decide → verb (to decide)\nWhy learn word families? One root gives you four words: decide, decision, decisive, decisively. Learn the endings and you can build them yourself.\ndecision → noun (a decision)\ndecisive → adjective (a decisive person)\ndecisively → adverb (act decisively)",["She decided quickly. Her decision was decisive."]],
 ["Endings tell you the job","-tion, -ment, -ness, -ity → noun\nWhy do endings show the job? Each ending carries a meaning: -tion and -ness make nouns, -ous and -ful make adjectives, -en and -ize make verbs, -ly makes adverbs.\n-ful, -ous, -ive, -able, -al → adjective\n-ly → adverb\n-ize, -en, -ify → verb",["happy → happiness","danger → dangerous","wide → widen"]],
 ["Common mistakes","Using the wrong family member for the job.",["Wrong: I need to make a decide.","Right: I need to make a decision.","Wrong: She is very success.","Right: She is very successful."]],
]);

// ---------- Punctuation and writing ----------
set("writing","pw1","Capital letters and end marks make every message look right and easy to read.",[
 ["When to use a capital letter","start of a sentence → The\nWhy capitals? They signal the start of a sentence and names of special things. Why is I always capital? A small i alone looked like a mistake in old handwriting, so writers made it tall.\nI (always) → I\nnames of people and pets → Sara, Max\nplaces → London, India, the Nile\ndays, months, holidays → Monday, May, Diwali\nlanguages and nationalities → English, French",["On Monday, I'm flying to Spain with Ana."]],
 ["How to end a sentence","statement → full stop (UK) / period (US): .\nWhy end marks? They tell the reader how to read the sentence: . finished, ? a question, ! strong feeling.\nquestion → question mark: ?\nstrong feeling → exclamation mark: !",["Are you coming? Great!"]],
 ["Common mistakes","",["Wrong: i live in london.","Right: I live in London.","Wrong: Do you speak english.","Right: Do you speak English?"]],
]);
set("writing","pw2","Commas and apostrophes are the two marks people get wrong most often. A few rules fix almost everything.",[
 ["Commas","between items in a list → eggs, milk and bread\nWhy commas? They show small pauses and separate items, so the reader doesn't mix ideas up. Let's eat, Grandma vs Let's eat Grandma!\nafter an opening phrase → After lunch, we went home.\nbefore and/but/so joining two sentences → It rained, so we stayed in.",["I bought eggs, milk and bread."]],
 ["Apostrophes: two jobs","owning → Tom's car, the dog's bone\nWhy apostrophes? They show owning (Tom's) or missing letters (don't = do not). They never make a plural.\nshort forms → don't, it's, I'm (the apostrophe replaces missing letters)",["The cat's toy.","It's raining."]],
 ["Never for plurals","Plural just adds -s. No apostrophe.\nWhy never for plurals? A plural just means more than one, nothing is owned and nothing is missing, so there's no reason for an apostrophe.",["Wrong: two apple's","Right: two apples","Wrong: The 1990's","Right: The 1990s"]],
]);
set("writing","pw3","Polite, clear messages get faster answers. Say what you need early, and match the tone to the person.",[
 ["Polite requests","Softer than giving orders.\nWhy could you please? It's a question, so the other person can say no, which makes it polite. Orders like Send me the report sound rude in English.\ndirect (can sound rude) → Send me the file.\npolite → Could you send me the file?\nmore polite → Would you mind sending me the file?\nvery polite → I was wondering if you could send me the file.",["Could you please check this?"]],
 ["Formal or friendly?","formal (work, strangers) → Dear Ms Lee, … Kind regards, Aisha\nWhy match the tone? Using friendly language with a boss can seem disrespectful. Formal language with friends can seem cold.\nfriendly (friends) → Hi Sam, … Thanks! Aisha",["Dear Mr Patel, Thank you for your reply. Kind regards, Aisha"]],
 ["Get to the point","Say why you're writing in the first one or two lines.\nWhy get to the point? Busy readers decide in the first line whether to keep reading. Say why you're writing first, then the details.",["I'm writing to ask about the job advert."]],
 ["Common mistakes","",["Wrong: Hey, give me the report now.","Right: Hi, could you send me the report today, please?","Wrong: Dear Sir, what's up?","Right: Dear Sir, I am writing to ask about…"]],
]);
})();
