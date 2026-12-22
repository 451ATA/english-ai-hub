/** Ready practice for students. Works without a model. */
import type { QuizItem } from "../ai/exercises.ts";

const q = (prompt: string, answer: string, wrong: string[], why: string, position = 1): QuizItem => ({
  prompt,
  answer,
  options: wrong.toSpliced(position, 0, answer),
  why,
});

export interface GrammarSet {
  rule: string;
  formula: string;
  note: string;
  items: QuizItem[];
}

export const GRAMMAR_SETS: GrammarSet[] = [
  {
    rule: "Present Perfect and Past Simple",
    formula: "have / has + V3, or V2",
    note: "A finished time (yesterday, in 2023) needs the Past Simple. A link with now (since, yet, already) needs the Present Perfect.",
    items: [
      q("I ___ in Shymkent since 2020.", "have lived", ["lived", "live", "am living"], "“Since” links the past with now.", 2),
      q("She ___ her homework an hour ago.", "finished", ["has finished", "finishes", "have finished"], "“Ago” shows a finished time.", 0),
      q("Have you ever ___ a horse?", "ridden", ["rode", "ride", "riding"], "After “have” comes V3: ride, rode, ridden.", 1),
      q("We ___ to Turkistan last spring.", "went", ["have gone", "go", "have been"], "“Last spring” is finished.", 3),
      q("He hasn't called me ___.", "yet", ["already", "ago", "since"], "“Yet” goes at the end of a negative sentence.", 1),
    ],
  },
  {
    rule: "Conditionals",
    formula: "if + present, will; if + past, would",
    note: "The first conditional is about a real future. The second is about something imagined.",
    items: [
      q("If it ___ tomorrow, we will stay at home.", "rains", ["will rain", "rained", "rain"], "After “if” use the present simple.", 1),
      q("If I had more time, I ___ the guitar.", "would learn", ["will learn", "learned", "learn"], "Past after “if”, “would” in the other part.", 2),
      q("She will pass the exam if she ___ hard.", "works", ["will work", "worked", "would work"], "A real condition: present simple after “if”.", 0),
      q("If I ___ you, I would talk to the teacher.", "were", ["am", "will be", "would be"], "The fixed phrase is “if I were you”.", 3),
      q("What would you do if you ___ a wallet?", "found", ["find", "will find", "would find"], "An imagined situation: past after “if”.", 1),
    ],
  },
  {
    rule: "Passive Voice",
    formula: "be + V3",
    note: "The passive is about what happens to a thing. The verb “be” shows the time.",
    items: [
      q("This bread ___ every morning.", "is baked", ["bakes", "is baking", "was bake"], "A regular fact: is + V3.", 2),
      q("The bridge ___ in 1998.", "was built", ["built", "is built", "has built"], "A finished time: was + V3.", 0),
      q("The letters ___ yesterday.", "were sent", ["was sent", "sent", "are sent"], "“Letters” is plural: were + V3.", 1),
      q("The film was made ___ a young director.", "by", ["from", "with", "of"], "“By” shows who did it.", 3),
      q("English ___ in many countries.", "is spoken", ["speaks", "is spoke", "spoken"], "V3 of “speak” is “spoken”.", 1),
    ],
  },
  {
    rule: "Articles",
    formula: "a / an, the, no article",
    note: "“A” names one of many. “The” points at the one we both know. Plural and uncountable things in general take no article.",
    items: [
      q("She wants to be ___ engineer.", "an", ["a", "the", "no article"], "A job needs a/an; “engineer” starts with a vowel sound.", 1),
      q("___ sun is very bright today.", "The", ["A", "An", "No article"], "There is only one sun.", 0),
      q("I bought a book. ___ book is about space.", "The", ["A", "An", "No article"], "The second time we know which book.", 2),
      q("He goes to school by ___ bus.", "no article", ["a", "the", "an"], "By bus, by car, by train: no article.", 3),
      q("We waited for ___ hour.", "an", ["a", "the", "no article"], "The “h” in “hour” is silent.", 1),
    ],
  },
  {
    rule: "Comparatives and superlatives",
    formula: "-er than, more … than, the -est, the most",
    note: "Short words take -er and -est. Longer words take “more” and “most”. Never use both.",
    items: [
      q("Almaty is ___ than our town.", "bigger", ["more big", "more bigger", "biggest"], "Short adjective: big, bigger.", 1),
      q("This is the ___ film I have ever seen.", "most interesting", ["interestingest", "more interesting", "interesting"], "A long adjective takes “most”.", 0),
      q("My English is ___ than last year.", "better", ["gooder", "more good", "more better"], "Good, better, the best.", 2),
      q("Today is ___ day of the winter.", "the coldest", ["colder", "the most cold", "coldest than"], "The superlative needs “the”.", 1),
      q("She runs as ___ as her brother.", "fast", ["faster", "fastest", "more fast"], "Between “as … as” use the normal form.", 3),
    ],
  },
  {
    rule: "Prepositions",
    formula: "in, on, at and fixed pairs",
    note: "On Monday, in June, at five o'clock. Many verbs and adjectives have their own preposition: learn them together.",
    items: [
      q("My birthday is ___ June.", "in", ["on", "at", "by"], "Months take “in”.", 1),
      q("The lesson starts ___ nine o'clock.", "at", ["in", "on", "to"], "Clock time takes “at”.", 2),
      q("She is good ___ drawing.", "at", ["in", "on", "with"], "The pair is “good at”.", 0),
      q("It depends ___ the weather.", "on", ["from", "of", "with"], "The pair is “depend on”.", 3),
      q("We listen ___ music every evening.", "to", ["no word", "for", "at"], "The pair is “listen to”.", 1),
    ],
  },
];

export interface ReadingText {
  title: string;
  level: string;
  paragraphs: string[];
  items: QuizItem[];
}

export const READINGS: ReadingText[] = [
  {
    title: "The bus that was late",
    level: "A2",
    paragraphs: [
      "Every morning Dana takes the number 12 bus to school. One Tuesday in January the bus was late. It was minus twenty-five, and the street was empty.",
      "An old man opened the door of his small shop. “Come in,” he said, “you will be ice in ten minutes.” He gave Dana a cup of hot tea. They talked about books, and the man told her that he had been a teacher for forty years.",
      "The bus came at last. Dana was late for her first lesson, but she did not feel sad. Now she visits the shop every Friday, and they read English stories together.",
    ],
    items: [
      q("Why did Dana go into the shop?", "It was very cold outside", ["She wanted to buy tea", "She worked there", "The bus stopped there"], "It was minus twenty-five and the man asked her in.", 1),
      q("What was the old man's job before?", "Teacher", ["Driver", "Writer", "Doctor"], "He had been a teacher for forty years.", 0),
      q("How did Dana feel when she came to school late?", "Not sad", ["Angry", "Afraid", "Very tired"], "“She did not feel sad.”", 2),
      q("What happens every Friday now?", "They read stories together", ["The bus is late", "Dana sells tea", "The shop is closed"], "The last sentence of the text.", 3),
    ],
  },
  {
    title: "A garden on the roof",
    level: "B1",
    paragraphs: [
      "When the students of one city school asked for a garden, the director had to say no. The school stood between two busy roads and had no free land. The students did not give up. They pointed at the one empty place that nobody used: the flat roof.",
      "First they asked an engineer whether the roof was strong enough. Then they built light wooden boxes and filled them with soil. In spring they planted onions, mint and strawberries. The plants protected the classrooms below from the heat, so the rooms became cooler in May.",
      "The garden is small, but it has changed the school. The canteen uses the mint for tea, biology lessons take place outside, and students who used to run home after lessons now stay to water the plants.",
    ],
    items: [
      q("Why couldn't the school have a normal garden?", "There was no free land", ["The director disliked plants", "It was too expensive", "The winter was too long"], "It stood between two busy roads and had no free land.", 1),
      q("What did the students do first?", "Asked an engineer about the roof", ["Planted strawberries", "Built boxes", "Sold mint tea"], "Paragraph 2 starts with “First”.", 0),
      q("What unexpected result does the text describe?", "The classrooms became cooler", ["The roof broke", "The roads became quiet", "The lessons became shorter"], "The plants protected the rooms from the heat.", 2),
      q("What does “did not give up” mean?", "They continued to try", ["They were not angry", "They did not give money", "They went home"], "To give up is to stop trying.", 1),
    ],
  },
  {
    title: "Why we forget words",
    level: "B2",
    paragraphs: [
      "Most learners know the feeling: a word that was perfectly clear on Monday has vanished by Thursday. It is tempting to blame a poor memory, but forgetting is a normal process. The brain keeps what it meets often and lets go of what seems useless.",
      "The solution, therefore, is not to read the same list ten times in one evening. Researchers have repeatedly found that short reviews spread over several days work better than one long session. Each time you almost forget a word and then manage to recall it, the memory becomes stronger.",
      "Recalling matters more than reading. If you cover the translation and try to remember it, you will learn more than if you simply look at it again, even though the second method feels easier. In other words, a little difficulty is a sign that learning is taking place.",
    ],
    items: [
      q("What does the writer say about forgetting?", "It is a normal process", ["It shows a poor memory", "It happens only to adults", "It can be stopped completely"], "Paragraph 1: “forgetting is a normal process”.", 0),
      q("Which plan would the writer recommend?", "Five minutes a day for a week", ["Two hours on Sunday", "Reading a list ten times", "Only listening to music"], "Short reviews spread over several days work better.", 2),
      q("Why is covering the translation useful?", "It makes you recall the word", ["It saves time", "It feels easier", "It keeps the page clean"], "Recalling matters more than reading.", 1),
      q("“Vanished” in paragraph 1 is closest to", "disappeared", ["improved", "repeated", "arrived"], "The word is no longer in memory.", 3),
    ],
  },
];

export const DICTATIONS: Record<string, string[]> = {
  A2: [
    "My brother goes to school by bus.",
    "We had soup and bread for lunch.",
    "There are twenty students in my class.",
    "She is wearing a warm winter coat.",
    "I usually read a book before bed.",
  ],
  B1: [
    "We have just finished our project about water.",
    "If the weather is good, we will go to the mountains.",
    "The museum was opened three years ago.",
    "You should drink more water when it is hot.",
    "My friend is better at chess than I am.",
  ],
  B2: [
    "Although the exam was difficult, most students managed to pass it.",
    "The results of the study have not been published yet.",
    "I would rather walk home than wait for the next bus.",
    "She suggested meeting at the library instead of the park.",
    "The new rules are expected to reduce waste in schools.",
  ],
};

export const ORDER_SENTENCES = [
  "She is the best player in our team.",
  "How often do you speak English after school?",
  "We have never been to the sea.",
  "If it rains, we will stay at home.",
  "They were reading when the teacher came in.",
  "My sister is taller than my mother.",
  "The letter was written by a famous poet.",
  "You don't have to wear a uniform on Saturday.",
  "I am looking forward to meeting your family.",
  "There were not many people at the concert.",
];
