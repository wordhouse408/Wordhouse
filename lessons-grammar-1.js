// Wordhouse lessons, rewritten so anyone can follow: what it is, which form to use and when, why, and common mistakes.
// Batch 1: Grammar Level 1 (Basic) and Level 2 (Elementary).
// A line with " → " shows as a table row. "Wrong:" and "Right:" examples show in red and green.
(function(){ const G=window.SECTIONS&&window.SECTIONS.grammar; if(!G) return;
const set=(id,intro,learn)=>{ const t=G.topics.find(x=>x.id===id); if(t){ t.intro=intro; t.learn=learn; } };

set("nouns","A noun is a word for a person, a place, a thing or an idea. Almost every sentence has one.",[
 ["What is a noun?","A noun is a NAME word. If you can point at it, see it, or think about it, it is probably a noun.\nperson → teacher, baby, Maria\nplace → school, kitchen, London\nthing → phone, apple, car\nidea or feeling → love, time, music",["The teacher has a phone.","I love music."]],
 ["How to spot a noun","Put a, an or the in front of the word. If it sounds right, it's a noun.\nthe book → ✓ noun\nthe happy → ✗ not a noun (happy describes)\nthe run → ✓ when it means a run you go for",["I read the book.","She went for a run."]],
 ["Normal nouns and special names","A normal (common) noun is any person, place or thing. A special name (proper noun) is the name of ONE person, place, day or month, and it always starts with a capital letter.\ncity → London\nday → Monday\ngirl → Aisha\nriver → the Nile",["I visited a city. I visited Paris.","My birthday is in May."]],
 ["Common mistakes","Names of days, months, countries, languages and people always take a capital letter.",["Wrong: I speak english on monday.","Right: I speak English on Monday.","Wrong: my friend lives in india.","Right: My friend lives in India."]],
]);

set("pronouns","A pronoun is a short word that takes the place of a noun, so you don't repeat the same name again and again.",[
 ["What is a pronoun?","Pronouns are stand-in words. Instead of saying Sara, Sara, Sara, you say she.\nWithout pronouns → Sara is tall. Sara plays tennis. Sara is good.\nWith pronouns → Sara is tall. She plays tennis. She is good.",["Tom is my brother. He is ten."]],
 ["Doer pronouns: before the verb","Use these when the person DOES the action. They come before the verb.\nme speaking → I\nthe person I talk to → you\na man or boy → he\na woman or girl → she\na thing or animal → it\nme and others → we\nother people or things → they",["I play football.","She sings.","They are late."]],
 ["Receiver pronouns: after the verb","Use these when something happens TO the person. They come after a verb or after small words like to, for, with.\nI → me\nhe → him\nshe → her\nwe → us\nthey → them\nyou and it → stay the same",["Call me.","I saw them.","This gift is for her."]],
 ["They for one person","When you don't know if someone is a man or a woman, or it doesn't matter, use they.",["Someone left their bag. I hope they come back for it."]],
 ["Common mistakes","Before the verb, use I, he, she, we, they. After the verb, use me, him, her, us, them.",["Wrong: Me and my friend went home.","Right: My friend and I went home.","Wrong: Give it to he.","Right: Give it to him."]],
]);

set("verbs","A verb is a doing word or a being word. Every sentence needs one.",[
 ["What is a verb?","A verb tells you what someone DOES or what someone or something IS. No verb, no sentence.\ndoing → run, eat, write, think\nbeing → am, is, are, was, seem",["Birds fly.","She is happy."]],
 ["How to find the verb","Ask: what is happening? or what does the person do? The answer is the verb. You can also try putting I or they in front: I run ✓, I table ✗.",["The dog barks at night. (what happens? barks)"]],
 ["Verbs change with time","The same verb changes its shape to show now, before or later.\nnow → I walk\nbefore → I walked\nlater → I will walk",["I walk to school every day.","Yesterday I walked to school."]],
 ["Verbs change with the person","In the present, add -s to the verb after he, she or it.\nI, you, we, they → play\nhe, she, it → plays",["I play tennis. She plays tennis."]],
 ["Common mistakes","Don't forget the -s after he, she, it. And don't add -s after I, you, we, they.",["Wrong: She play the piano.","Right: She plays the piano.","Wrong: They likes pizza.","Right: They like pizza."]],
]);

set("adjectives","An adjective is a describing word. It tells you more about a noun: what it looks like, how it feels, how big it is.",[
 ["What is an adjective?","Adjectives describe people and things. They answer: what kind? which one? how many?\nwhat kind → a red car, a kind man\nhow big → a huge house\nhow many → three cats",["She has a small dog.","It was a funny film."]],
 ["Where adjectives go","An adjective usually goes BEFORE the noun, or AFTER verbs like is, are, looks, feels.\nbefore the noun → a cold day\nafter is/are → The day is cold.\nafter looks/feels → You look tired.",["It's a beautiful garden.","The garden is beautiful."]],
 ["Adjectives never change","In English, adjectives stay the same for one or many, man or woman. Never add -s.",["one green apple, two green apples"]],
 ["Order when there are many","Opinion first, then size, age, colour, then what it's made of: a lovely big old red wooden box. Usually two or three is enough.",["a beautiful little black cat"]],
 ["Common mistakes","Don't add -s to adjectives. Don't put them after the noun.",["Wrong: I have two reds cars.","Right: I have two red cars.","Wrong: a car red","Right: a red car"]],
]);

set("adverbs","An adverb tells you more about a verb: HOW, WHEN, WHERE or HOW OFTEN something happens.",[
 ["What is an adverb?","Adverbs describe actions. Many end in -ly.\nhow → slowly, quietly, well\nwhen → now, today, soon\nwhere → here, outside\nhow often → always, often, never",["She speaks quietly.","We'll leave soon."]],
 ["Making -ly adverbs","Take an adjective and add -ly. Adjective describes a thing; adverb describes an action.\nquick → quickly\ncareful → carefully\nhappy → happily (y becomes i)\ngood → well (special!)",["He is a careful driver. He drives carefully.","She is a good singer. She sings well."]],
 ["How-often words go before the main verb","always, usually, often, sometimes, never usually go before the main verb but after am, is, are.\nnormal verb → I always walk.\nwith be → I am always late.",["I often drink tea.","She is never angry."]],
 ["Common mistakes","Use the adverb (with -ly) to describe an action, not the adjective.",["Wrong: He drives very careful.","Right: He drives very carefully.","Wrong: She sings good.","Right: She sings well."]],
]);

set("conjunctions","Joining words (conjunctions) connect two ideas into one sentence: and, but, or, so, because.",[
 ["What do they do?","They are like glue between two ideas. Each one shows a different link.\nand → adds more\nbut → shows a surprise or difference\nor → gives a choice\nso → shows the result\nbecause → gives the reason",["I like tea and coffee.","It was cold, but we went out."]],
 ["So or because?","They look at the same story from opposite sides. Because gives the REASON. So gives the RESULT.\nreason → I was tired.\nresult → I went to bed.\nwith because → I went to bed because I was tired.\nwith so → I was tired, so I went to bed.",["I stayed home because it was raining.","It was raining, so I stayed home."]],
 ["Commas","Put a comma before but and so when they join two full sentences. Don't use a comma before because.",["She studied hard, so she passed.","She passed because she studied hard."]],
 ["Common mistakes","Don't use two joining words for one link. Because and so together is wrong.",["Wrong: Because I was hungry, so I ate.","Right: Because I was hungry, I ate.","Wrong: Although it was late, but we stayed.","Right: Although it was late, we stayed."]],
]);

set("be","Am, is and are are the three present forms of the verb be. It's the most used verb in English, so learn it first.",[
 ["What is be for?","Be joins a person or thing to information about it. It answers: who? what? what is it like? where?\nwho or what → I am a student.\nwhat it is like → The soup is hot.\nhow you feel → We are happy.\nwhere → They are at home.\nhow old → She is ten.",["I am a teacher.","The keys are on the table."]],
 ["Which one: am, is or are?","Choose by WHO you are talking about.\nI → am (only with I)\nhe, she, it, one person or thing → is\nyou, we, they, two or more → are",["I am tired.","My mum is a doctor.","The children are outside."]],
 ["Short forms","In speaking and friendly writing, we join them: I am → I'm, he is → he's, you are → you're, they are → they're.",["I'm late!","She's my sister.","We're ready."]],
 ["Not and questions","For not, add not after be: I am not, she is not (isn't), they are not (aren't). For a question, put be first.\nstatement → You are ready.\nquestion → Are you ready?\nnot → You aren't ready.",["Is he your brother?","It isn't cold today."]],
 ["Common mistakes","Use am only with I. Use is for one, are for more than one. Don't forget be: 'I hungry' needs am.",["Wrong: I is happy.","Right: I am happy.","Wrong: The dogs is hungry.","Right: The dogs are hungry.","Wrong: She very tired.","Right: She is very tired."]],
]);

set("wordorder","English has a fixed order: who + does + what, then where and when. Changing the order can change the meaning or make it wrong.",[
 ["The basic order","Doer → action → receiver. Subject, verb, object.\nwho → The cat\ndoes → chased\nwhat → the mouse",["The cat chased the mouse.","Sam eats apples."]],
 ["Order changes meaning","Swap the doer and the receiver and the story changes.\nThe dog bit the man. → the man is hurt\nThe man bit the dog. → the dog is hurt!",["The dog bit the man."]],
 ["Where and when go at the end","After the main part, add place, then time.\nwho + does + what → I met Ana\n+ where → at the park\n+ when → yesterday",["I met Ana at the park yesterday.","We play football in the garden on Sundays."]],
 ["Common mistakes","Don't put anything between the verb and its object.",["Wrong: I like very much pizza.","Right: I like pizza very much.","Wrong: She speaks well English.","Right: She speaks English well."]],
]);

set("plurals","A plural means more than one. Most nouns just add -s, but a few change in special ways.",[
 ["The normal rule: add -s","One → many: add -s.\ncat → cats\nbook → books\nfriend → friends",["I have two cats."]],
 ["Add -es after s, sh, ch, x","These endings need -es so you can say them.\nbus → buses\ndish → dishes\nwatch → watches\nbox → boxes",["Wash the dishes, please."]],
 ["Words ending in y","Consonant + y: change y to ies. Vowel + y: just add s.\nbaby → babies\ncity → cities\nboy → boys\nday → days",["The babies are asleep.","We stayed three days."]],
 ["Special words to learn by heart","Some plurals don't follow any rule.\nman → men\nwoman → women\nchild → children\nfoot → feet\ntooth → teeth\nmouse → mice\nperson → people\nsheep → sheep",["Three children and two women came."]],
 ["Common mistakes","Irregular plurals never take -s. After numbers bigger than one, use the plural.",["Wrong: two childs","Right: two children","Wrong: many peoples","Right: many people","Wrong: three book","Right: three books"]],
]);

set("articles","A, an and the are small words before nouns. A and an mean 'one, any one'. The means 'the one we both know'.",[
 ["A or an?","Both mean 'one'. Choose by the SOUND at the start of the next word, not the letter.\nconsonant sound → a cat, a university (you-niversity)\nvowel sound (a, e, i, o, u) → an apple, an hour (silent h)",["I ate an apple and a banana.","It took an hour."]],
 ["A/an: first time, any one","Use a or an when you mention something for the first time, or when it doesn't matter which one.",["I saw a dog in the park.","Can I have a pen? (any pen)"]],
 ["The: the one we both know","Use the when the listener knows WHICH one: you mentioned it before, there is only one, or it's clear from the situation.\nmentioned before → I saw a dog. The dog was huge.\nonly one → the sun, the moon\nclear from the place → Close the door.",["I bought a cake. The cake was delicious.","The sun is hot today."]],
 ["No article","Don't use a/an/the for things in general with plurals or uncountable words.",["I love dogs. (all dogs)","Water is important.","Music makes me happy."]],
 ["Common mistakes","Use a/an with one countable thing. Don't use the for things in general.",["Wrong: She is teacher.","Right: She is a teacher.","Wrong: I like the music. (meaning all music)","Right: I like music.","Wrong: a apple","Right: an apple"]],
]);

set("demonstratives","This, that, these and those point at things. They tell the listener which one, and how near.",[
 ["Near or far, one or many","Two questions decide the word: is it near or far? Is it one or many?\nnear + one → this\nnear + many → these\nfar + one → that\nfar + many → those",["This bag is mine.","Those birds are loud."]],
 ["Near and far in time too","This and these can mean now or soon. That and those can mean the past.",["This week is busy.","That day was amazing."]],
 ["On the phone and in introductions","Use this to introduce people and yourself on the phone.",["This is my friend Ali.","Hello, this is Sam."]],
 ["Common mistakes","These and those go with plural nouns. This and that go with one.",["Wrong: this shoes","Right: these shoes","Wrong: those car","Right: that car"]],
]);

set("possessives","Possessive words show who something belongs to: my, your, his, her, and 's.",[
 ["My, your, his, her…","These come before a noun to show the owner.\nI → my book\nyou → your book\nhe → his book\nshe → her book\nit → its tail\nwe → our book\nthey → their book",["This is my phone.","The dog wagged its tail."]],
 ["Add 's for a name or a noun","For a person or animal, add 's. For plurals ending in s, add only '.\none person → Tom's car\none girl → the girl's bag\nmany girls → the girls' bags",["This is Maria's house.","The students' books are here."]],
 ["Mine, yours, his, hers…","Use these alone, without a noun after them.\nmy book → it's mine\nyour book → it's yours\nher book → it's hers\nour book → it's ours\ntheir book → it's theirs",["That bag isn't mine. It's yours."]],
 ["Common mistakes","Its (belongs to it) has no apostrophe. It's means it is.",["Wrong: The cat licked it's paw.","Right: The cat licked its paw.","Wrong: This is the book of Tom.","Right: This is Tom's book."]],
]);

set("thereis","There is and there are tell someone that something exists, or where it is.",[
 ["What is it for?","Use it to say that something is in a place, or exists. The real subject comes AFTER is or are.\none thing → There is a cat in the garden.\nmany things → There are two cats in the garden.",["There is a bank near here.","There are many people at the party."]],
 ["Is or are?","Look at the noun after it.\none / uncountable (milk, water) → there is\nmore than one → there are",["There is some milk in the fridge.","There are three eggs."]],
 ["Questions and not","Question: put is or are first. Not: there isn't, there aren't.",["Is there a toilet here?","There aren't any chairs."]],
 ["There, their or they're?","There is about place or existence. Their means belonging to them. They're means they are.",["There is their car. They're inside."]],
 ["Common mistakes","Don't say 'It has' or 'Have' to mean there is.",["Wrong: It has a park near my house.","Right: There is a park near my house.","Wrong: There is two books.","Right: There are two books."]],
]);
})();
