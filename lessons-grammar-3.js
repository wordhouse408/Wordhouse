// Wordhouse lessons, batch 3: Grammar Level 5 (Advanced) and Level 6 (Expert).
// Same standard: what it is, which form and when, why, common mistakes.
(function(){ const G=window.SECTIONS&&window.SECTIONS.grammar; if(!G) return;
const set=(id,intro,learn)=>{ const t=G.topics.find(x=>x.id===id); if(t){ t.intro=intro; t.learn=learn; } };

set("reported","Reported speech is how you tell someone what another person said, without quoting their exact words.",[
 ["Direct and reported","Direct speech uses the exact words in quotes. Reported speech retells them, usually with said or told.\ndirect → Sam said, \"I am tired.\"\nreported → Sam said (that) he was tired.",["She said she was hungry."]],
 ["Go one step back in time","When the reporting verb is past (said, told), the tense usually moves back one step.\nam / is → was\npresent → past: I like → she liked\nwill → would\ncan → could\npast → had + past participle: I saw → he had seen",["\"I will help.\" → He said he would help.","\"I can swim.\" → She said she could swim."]],
 ["Change people, places and times","Words like I, here, now, today change to fit the new speaker.\nI → he / she\nhere → there\ntoday → that day\ntomorrow → the next day\nyesterday → the day before",["\"I'll come tomorrow.\" → She said she would come the next day."]],
 ["Say or tell?","tell needs a person after it. say doesn't.\ntell → She told me (that) she was busy.\nsay → She said (that) she was busy.",["He told us a story.","He said it was late."]],
 ["Reporting questions","Use asked, and normal word order (no do/does/did, no question mark). For yes/no questions, add if.\n\"Where do you live?\" → She asked where I lived.\n\"Are you OK?\" → He asked if I was OK.",["They asked what time it was."]],
 ["Common mistakes","",["Wrong: She said me that she was busy.","Right: She told me that she was busy.","Wrong: He asked where did I live.","Right: He asked where I lived."]],
]);

set("relative","Who, which and that join extra information about a noun into the same sentence, so you don't need two short sentences.",[
 ["Which word for what","who → people\nwhich → things and animals\nthat → people or things (in everyday English)\nwhere → places\nwhose → belonging to",["The woman who lives next door is a doctor.","This is the phone which I bought."]],
 ["Joining two sentences","Replace the repeated noun with who, which or that.\ntwo sentences → I have a friend. My friend speaks five languages.\none sentence → I have a friend who speaks five languages.",["That's the café where we met."]],
 ["Needed or extra?","Needed information tells you WHICH one: no commas. Extra information just adds a fact: use commas, and don't use that.\nneeded → The students who studied passed. (only those students)\nextra → My sister, who lives in Rome, is a chef. (I have one sister)",["My car, which is very old, still works."]],
 ["Leaving the word out","If who/which/that is the receiver (not the doer), you can leave it out.\nThe film (that) I watched was great. → that can go\nThe man who called me was angry. → who must stay (he did the calling)",["The book I'm reading is brilliant."]],
 ["Common mistakes","",["Wrong: The man which helped me.","Right: The man who helped me.","Wrong: The book that I read it was good.","Right: The book that I read was good.","Wrong: My mother, that is a nurse, works nights.","Right: My mother, who is a nurse, works nights."]],
]);

set("wish","Wish and if only talk about things you want to be different from how they really are.",[
 ["Wishes about now","wish + past simple: you want the present to be different.\nreal now → I don't have a car.\nwish → I wish I had a car.\nwith be → I wish I were taller. (were for everyone in careful English)",["I wish I knew the answer.","If only it weren't raining."]],
 ["Wishes about the past (regrets)","wish + had + past participle: you are sorry about something that happened.\nreal past → I didn't study.\nregret → I wish I had studied.",["I wish I hadn't said that."]],
 ["Wishes about other people's behaviour","wish + would: you want someone to change, often because it annoys you.",["I wish you would stop talking.","I wish it would stop raining."]],
 ["If only: stronger","If only means the same as I wish but sounds stronger, more emotional.",["If only I had more time!"]],
 ["Common mistakes","Don't use will or the present after wish.",["Wrong: I wish I have more money.","Right: I wish I had more money.","Wrong: I wish I didn't go.","Right: I wish I hadn't gone."]],
]);

set("mixedcond","Mixed conditionals mix times: a past cause with a present result, or a present fact with a past result.",[
 ["Past cause → present result","If + had + past participle, would + verb now.\nreal past → I didn't take the job.\nreal now → I'm not rich.\nmixed → If I had taken the job, I would be rich now.",["If I had slept more, I wouldn't be so tired now."]],
 ["Present fact → past result","If + past simple (always true), would have + past participle.\nreal fact → I'm not brave.\nreal past → I didn't jump.\nmixed → If I were braver, I would have jumped.",["If she spoke French, she would have understood him."]],
 ["How to choose","Look at the time of each half. Each half takes the form of its own time.",["If I hadn't missed the bus (past), I'd be home now (present)."]],
 ["Common mistakes","",["Wrong: If I had studied medicine, I would have been a doctor now.","Right: If I had studied medicine, I would be a doctor now."]],
]);

set("participles","Participle clauses use -ing or -ed forms to make sentences shorter and more stylish, especially in writing.",[
 ["-ing: doing at the same time or just before","An -ing clause replaces a full clause when the doer is the same.\nlong → As I walked home, I saw an old friend.\nshort → Walking home, I saw an old friend.",["Feeling tired, she went to bed early."]],
 ["-ed: passive meaning","An -ed (past participle) clause has a passive meaning.\nlong → The book, which was written in 1900, is still popular.\nshort → Written in 1900, the book is still popular.",["Built in 1890, the bridge is still used today."]],
 ["Having + past participle: finished first","Use having done to show one action finished before the next.",["Having finished my work, I went out."]],
 ["Same doer!","The hidden doer of the participle must be the subject of the main sentence. If not, it sounds silly.",["Wrong: Walking down the street, a dog bit me. (the dog was walking?)","Right: Walking down the street, I was bitten by a dog."]],
]);

set("inversion","Inversion swaps the subject and the helper verb, like in a question, to add strong emphasis in formal speech and writing.",[
 ["After negative words at the start","When a sentence starts with never, rarely, not only, no sooner, under no circumstances, use question order.\nnormal → I have never seen such a mess.\ninverted → Never have I seen such a mess.",["Rarely do we get snow here.","Not only is she smart, but she is also kind."]],
 ["Only + time or condition","Only after, only when, only then, only if at the start also need inversion.",["Only then did I understand.","Only when you finish can you leave."]],
 ["No sooner… than, hardly… when","Two things happened very quickly one after the other.",["No sooner had I sat down than the phone rang.","Hardly had we arrived when it started to rain."]],
 ["Formal if without if","Should, had and were can replace if.\nIf you need help → Should you need help, call me.\nIf I had known → Had I known, I would have come.",["Were I in your position, I would accept."]],
 ["Common mistakes","Without do/does/did when there's no helper verb.",["Wrong: Never I have seen this.","Right: Never have I seen this.","Wrong: Rarely we go out.","Right: Rarely do we go out."]],
]);

set("deduction","Must have, can't have and might have are for guessing about the past, with exactly the right amount of certainty.",[
 ["How sure are you?","All three use modal + have + past participle.\nalmost sure it happened (about 95%) → must have done\nmaybe (about 50%) → might / may / could have done\nalmost sure it didn't happen (about 5%) → can't / couldn't have done",["The streets are wet. It must have rained.","She can't have seen us; she didn't wave.","He might have missed the bus."]],
 ["Should have: regret or criticism","should have done = it was the right thing, but it didn't happen.",["You should have told me!","I shouldn't have eaten so much."]],
 ["Needn't have vs didn't need to","needn't have done → you did it, but it wasn't necessary\ndidn't need to do → it wasn't necessary (and usually you didn't)",["I needn't have brought an umbrella. It was sunny.","I didn't need to bring an umbrella, so I left it."]],
 ["Common mistakes","The opposite of must have is can't have, not mustn't have. Always use the past participle.",["Wrong: He mustn't have heard me.","Right: He can't have heard me.","Wrong: She must have went home.","Right: She must have gone home."]],
]);

set("cleft","Cleft sentences split one sentence into two parts to shine a spotlight on the most important bit.",[
 ["It was … who/that","Put the important part after It is / It was.\nnormal → Maria found the keys.\nspotlight on Maria → It was Maria who found the keys. (not someone else)\nspotlight on the keys → It was the keys that Maria found.",["It's the noise that I can't stand."]],
 ["What … is/was","Start with What to build suspense, then reveal the important part at the end.\nnormal → I need a holiday.\nspotlight → What I need is a holiday.",["What surprised me was his calm."]],
 ["Other openers","All, the thing, the reason, the place, the person work the same way.",["All I want is some sleep.","The reason I called is to say sorry."]],
 ["Common mistakes","",["Wrong: What I need it is a holiday.","Right: What I need is a holiday.","Wrong: All what I want is sleep.","Right: All I want is sleep."]],
]);

set("subjunctive","The subjunctive is a formal pattern for demands, suggestions and unreal situations. It makes you sound precise in emails, reports and speeches.",[
 ["After suggest, insist, recommend, demand","Use that + the base verb for everyone, even he and she (no -s). British English often adds should.\nnormal present → He applies.\nsubjunctive → I suggest that he apply early.\nUK → I suggest that he should apply early.",["They insisted that she be present."]],
 ["After essential, vital, important","Same pattern after these adjectives.",["It is vital that everyone arrive on time.","It's important that he be told."]],
 ["Were for unreal situations","In formal English, use were for all persons in unreal situations.",["If I were you, I'd wait.","She acts as if she were the boss."]],
 ["It's (high) time + past","It's time something happened, and it hasn't yet.",["It's high time we left."]],
 ["Common mistakes","",["Wrong: I recommend that he goes.","Right: I recommend that he go.","Wrong: It's time we go.","Right: It's time we went."]],
]);

set("futureperfect","Future perfect and future continuous let you stand at a point in the future and look back, or describe what will be happening then.",[
 ["Future perfect: finished by then","will have + past participle: done before a future time.\nby Friday → I will have finished the report.\nby 2030 → I'll have paid off my loan.",["She'll have left by the time you arrive."]],
 ["Future continuous: in the middle of it","will be + -ing: in progress at a future moment. Also a soft, polite way to ask about plans.\nat 9 tomorrow → I'll be sitting my exam.\npolite question → Will you be using the car tonight?",["This time tomorrow, I'll be flying to Tokyo."]],
 ["How long: future perfect continuous","will have been + -ing: how long something will have been going on at a future point.",["In June, I'll have been working here for ten years."]],
 ["Common mistakes","",["Wrong: By Friday, I will finish already.","Right: By Friday, I will have finished.","Wrong: At 9 tomorrow, I will sleep. (meaning in progress)","Right: At 9 tomorrow, I will be sleeping."]],
]);

set("ellipsis","Native speakers leave out words that are already clear. This is called ellipsis, and it makes you sound natural.",[
 ["So and not","Use so and not to replace a whole idea after think, hope, expect, suppose, I'm afraid.\nyes → Will she come? I think so.\nno → Is it going to rain? I hope not.\nno (with think) → I don't think so.",["Are we late? I'm afraid so."]],
 ["So do I, neither can I","Agree using so (positive) or neither (negative) + helper verb + person.\nI love jazz. → So do I.\nI can't swim. → Neither can I.\nShe's tired. → So am I.",["I haven't been there. Neither have I."]],
 ["Leave out repeated verbs","After to or a helper verb, drop the words already said.",["I didn't want to go, but I had to.","He said he'd call, and he did."]],
 ["Common mistakes","",["Wrong: I think not so.","Right: I don't think so.","Wrong: So I do.","Right: So do I."]],
]);

set("linkers","Linking words connect ideas in speeches, essays and emails, and show how they relate: contrast, cause, or adding more.",[
 ["Contrast: the surprise","These show something unexpected. Watch what follows each one.\nhowever, nevertheless → start a new sentence\nalthough, even though → + full sentence\ndespite, in spite of → + noun or -ing\nwhereas → compares two different things",["Despite the rain, we went out.","Although it rained, we went out."]],
 ["Cause and result","because of, due to, owing to → + noun (the cause)\ntherefore, as a result, consequently → start the result sentence",["The flight was delayed due to fog.","The road was closed. As a result, we were late."]],
 ["Adding more","moreover, furthermore, in addition, what's more → add a point in the same direction.",["The hotel is cheap. Moreover, it's close to the beach."]],
 ["Common mistakes","Despite never takes a full sentence and never takes of.",["Wrong: Despite it was raining, we went out.","Right: Despite the rain, we went out.","Wrong: Despite of the rain…","Right: Despite the rain…"]],
]);
})();
