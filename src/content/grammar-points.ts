/**
 * Grammar explanations written and checked by hand.
 * A model never writes a rule here: it only adds sentences on the topic of the lesson.
 */
import type { Choice } from "../ai/kit.ts";

export interface GrammarPoint {
  title: string;
  overview: string;
  rules: { title: string; formula: string; note: string }[];
  examples: { sentence: string; explanation: string }[];
  formNames: [string, string];
  comparison: { aspect: string; formA: string; formB: string }[];
  mistakes: { wrong: string; right: string; why: string }[];
  exercises: Choice[];
  /** Finds sentences with this structure in a text. */
  inText: RegExp;
}

const V3 =
  "(?:[a-z]{2,}ed|been|become|begun|brought|built|bought|chosen|come|done|drawn|driven|eaten|fallen|felt|found|flown|forgotten|given|gone|grown|heard|held|hidden|kept|known|learnt|left|lost|made|met|paid|put|read|ridden|run|said|seen|sent|shown|sold|spent|spoken|stolen|taken|taught|thought|told|understood|used|won|worn|written)";
const ADVERB = "(?:(?:not|also|often|usually|always|never|ever|already|just|still|even|mostly|recently|widely|[a-z]+ly) )?";

export const GRAMMAR_POINTS: GrammarPoint[] = [
  {
    title: "Present Perfect and Past Simple",
    overview: "The Present Perfect links the past with now. The Past Simple puts an action at a finished moment in the past.",
    rules: [
      { title: "Present Perfect", formula: "have / has + V3", note: "Signal words: already, yet, ever, never, just, since, for." },
      { title: "Past Simple", formula: "V2 (did + V1 in questions and negatives)", note: "Signal words: yesterday, last week, in 2023, two years ago." },
    ],
    examples: [
      { sentence: "Our class has finished three projects this term.", explanation: "The term is not over yet." },
      { sentence: "We finished the project last Friday.", explanation: "Last Friday is a finished moment." },
    ],
    formNames: ["Present Perfect", "Past Simple"],
    comparison: [
      { aspect: "Time", formA: "Connected with now", formB: "Finished" },
      { aspect: "Signal words", formA: "since, for, yet, already", formB: "yesterday, ago, last week" },
      { aspect: "Question", formA: "Have you read it?", formB: "Did you read it?" },
    ],
    mistakes: [
      { wrong: "I have visited Astana two years ago.", right: "I visited Astana two years ago.", why: "“Ago” needs the Past Simple." },
      { wrong: "She didn't finished the task yet.", right: "She hasn't finished the task yet.", why: "“Yet” goes with the Present Perfect." },
    ],
    exercises: [
      { question: "We ___ this textbook since October.", correct: "have used", wrong: ["used", "are using", "use"], why: "“Since” shows a period up to now." },
      { question: "Aigerim ___ the English debate last month.", correct: "won", wrong: ["has won", "wins", "have won"], why: "“Last month” is finished." },
      { question: "Have you ___ the new article yet?", correct: "read", wrong: ["reading", "reads", "been read"], why: "After “have” comes V3." },
    ],
    inText: new RegExp(`\\b(?:have|has|haven't|hasn't) ${ADVERB}${V3}\\b`, "i"),
  },
  {
    title: "First and Second Conditional",
    overview: "Conditionals show what happens, or could happen, if something else is true.",
    rules: [
      { title: "First Conditional: a real future", formula: "If + Present Simple, will + V1", note: "The situation is possible." },
      { title: "Second Conditional: an imagined present", formula: "If + Past Simple, would + V1", note: "The situation is not real or not likely." },
    ],
    examples: [
      { sentence: "If it rains tomorrow, we will stay at school.", explanation: "Rain is possible." },
      { sentence: "If I lived near the mountains, I would hike every weekend.", explanation: "I do not live there now." },
    ],
    formNames: ["First", "Second"],
    comparison: [
      { aspect: "Meaning", formA: "Possible", formB: "Imagined" },
      { aspect: "After “if”", formA: "Present Simple", formB: "Past Simple" },
      { aspect: "Other part", formA: "will + V1", formB: "would + V1" },
    ],
    mistakes: [
      { wrong: "If it will rain, we will stay inside.", right: "If it rains, we will stay inside.", why: "No “will” after “if”." },
      { wrong: "If I would have time, I would read more.", right: "If I had time, I would read more.", why: "Past Simple after “if”, not “would”." },
    ],
    exercises: [
      { question: "If she ___ every day, her speaking will improve.", correct: "practises", wrong: ["will practise", "practised", "would practise"], why: "First Conditional: Present Simple after “if”." },
      { question: "If I ___ near the sea, I would swim every day.", correct: "lived", wrong: ["live", "will live", "have lived"], why: "Second Conditional: Past Simple after “if”." },
      { question: "They ___ on time if the internet works.", correct: "will finish", wrong: ["finished", "would finish", "finishes"], why: "A real condition needs “will”." },
    ],
    inText: /\bif\b[^.!?]*\b(?:will|would|won't|wouldn't|can|could)\b|\b(?:will|would|won't|wouldn't)\b[^.!?]*\bif\b/i,
  },
  {
    title: "Passive Voice",
    overview: "The passive puts the focus on what happens to a thing, not on who does it.",
    rules: [
      { title: "Present Simple passive", formula: "am / is / are + V3", note: "For facts and regular processes." },
      { title: "Past Simple passive", formula: "was / were + V3", note: "For finished events." },
    ],
    examples: [
      { sentence: "English is spoken in many countries.", explanation: "Who speaks it is not important here." },
      { sentence: "The library was opened in 2024.", explanation: "The library matters, not the person who opened it." },
    ],
    formNames: ["Active", "Passive"],
    comparison: [
      { aspect: "Focus", formA: "Who does it", formB: "What it happens to" },
      { aspect: "Structure", formA: "Subject + verb + object", formB: "Object + be + V3 (+ by …)" },
      { aspect: "Typical use", formA: "Stories, conversation", formB: "News, science, instructions" },
    ],
    mistakes: [
      { wrong: "The book was wrote by a teacher.", right: "The book was written by a teacher.", why: "The passive needs V3, not V2." },
      { wrong: "The house built in 1990.", right: "The house was built in 1990.", why: "Do not forget “was”." },
    ],
    exercises: [
      { question: "English ___ in classrooms around the world.", correct: "is spoken", wrong: ["speaks", "was spoke", "speaking"], why: "A general fact: is + V3." },
      { question: "The new lab ___ last September.", correct: "was opened", wrong: ["is opened", "opened by", "were opened"], why: "A finished event, singular: was + V3." },
      { question: "These cars ___ in Japan every year.", correct: "are made", wrong: ["is made", "make", "are making"], why: "Plural subject: are + V3." },
    ],
    inText: new RegExp(`\\b(?:is|are|was|were|be|been|being) ${ADVERB}(?!used to|excited|interested|tired|worried|surprised|bored|pleased|scared|need|come|run|become)${V3}\\b`, "i"),
  },
  {
    title: "Comparatives and superlatives",
    overview: "A comparative shows how two things are different. A superlative names the one that is first or last in a group.",
    rules: [
      { title: "Short adjectives", formula: "adjective + -er than / the + adjective + -est", note: "One syllable, or two with -y: tall, taller, the tallest; easy, easier, the easiest." },
      { title: "Long adjectives", formula: "more + adjective + than / the most + adjective", note: "Two or more syllables: more useful, the most interesting." },
    ],
    examples: [
      { sentence: "The train is faster than the bus.", explanation: "Two things: -er and “than”." },
      { sentence: "This is the most interesting museum in the city.", explanation: "One of the whole group: “the most”." },
    ],
    formNames: ["Comparative", "Superlative"],
    comparison: [
      { aspect: "How many things", formA: "Two", formB: "Three or more" },
      { aspect: "Signal words", formA: "than, much, a little", formB: "the, in the class, of all" },
      { aspect: "Irregular", formA: "better, worse, farther", formB: "the best, the worst, the farthest" },
    ],
    mistakes: [
      { wrong: "My bag is more heavy than yours.", right: "My bag is heavier than yours.", why: "“Heavy” is short: -y becomes -ier." },
      { wrong: "He is the most fast in our class.", right: "He is the fastest in our class.", why: "One syllable takes -est." },
    ],
    exercises: [
      { question: "This exercise is ___ than the last one.", correct: "easier", wrong: ["more easy", "easy", "the easiest"], why: "“Easy” ends in -y: easier than." },
      { question: "It was the ___ day of my life.", correct: "happiest", wrong: ["happier", "most happy", "happy"], why: "One day out of all: the + -est." },
      { question: "Books are often ___ useful than short videos.", correct: "more", wrong: ["most", "the most", "much"], why: "A long adjective with “than” needs “more”." },
    ],
    inText: /\b(?:more|less) [a-z]+ than\b|\b[a-z]+er than\b|\bthe most [a-z]+\b|\bthe (?!forest|interest|harvest|rest|test|west|guest|request|protest|nest)[a-z]+est\b|\b(?:better|worse) than\b/i,
  },
  {
    title: "Articles: a, an, the",
    overview: "“A” and “an” go with one thing that is new to the listener. “The” goes with a thing both people know.",
    rules: [
      { title: "a / an", formula: "a + consonant sound, an + vowel sound", note: "The first time you name one thing, and before a job: a dog, an apple, an engineer." },
      { title: "the", formula: "the + known thing", note: "The second time, the only one, or one of a group: the sun, the first lesson, the best film." },
      { title: "No article", formula: "plural or uncountable in general", note: "Dogs are friendly. Water is important. Also before most cities and countries: Astana, Kazakhstan." },
    ],
    examples: [
      { sentence: "I saw a dog in the street. The dog was white.", explanation: "The first time “a”, then “the”." },
      { sentence: "She waited for an hour.", explanation: "The first sound of “hour” is a vowel." },
    ],
    formNames: ["a / an", "the"],
    comparison: [
      { aspect: "The listener", formA: "Does not know which one", formB: "Knows which one" },
      { aspect: "Number", formA: "Only one thing", formB: "One or many" },
      { aspect: "Example", formA: "Give me a pen. (any pen)", formB: "Give me the pen. (that pen)" },
    ],
    mistakes: [
      { wrong: "My father is doctor.", right: "My father is a doctor.", why: "A job needs “a” or “an”." },
      { wrong: "The life is beautiful.", right: "Life is beautiful.", why: "Life in general has no article." },
    ],
    exercises: [
      { question: "He wants to be ___ engineer.", correct: "an", wrong: ["a", "the", "no article"], why: "A job, and “engineer” starts with a vowel sound." },
      { question: "___ sun is very bright today.", correct: "The", wrong: ["A", "An", "No article"], why: "There is only one sun." },
      { question: "We bought a cake. ___ cake was delicious.", correct: "The", wrong: ["A", "An", "No article"], why: "The second time we know which cake." },
    ],
    inText: /\b(?:a|an|the) [a-z]+/i,
  },
  {
    title: "Modal verbs: must, should, can",
    overview: "Modal verbs add a meaning to another verb: a duty, advice or an ability. They have no -s and no “to”.",
    rules: [
      { title: "must / mustn't", formula: "must + V1", note: "A strong rule. “Mustn't” means it is not allowed." },
      { title: "should / shouldn't", formula: "should + V1", note: "Advice: it is a good or a bad idea." },
      { title: "can / can't", formula: "can + V1", note: "Ability or permission." },
    ],
    examples: [
      { sentence: "You must stop when the light is red.", explanation: "It is the law." },
      { sentence: "You should drink more water.", explanation: "It is advice." },
    ],
    formNames: ["must", "should"],
    comparison: [
      { aspect: "Meaning", formA: "A rule", formB: "Advice" },
      { aspect: "Negative", formA: "mustn't: not allowed", formB: "shouldn't: a bad idea" },
      { aspect: "Example", formA: "You must wear a seat belt.", formB: "You should see this film." },
    ],
    mistakes: [
      { wrong: "You must to do it today.", right: "You must do it today.", why: "No “to” after “must”." },
      { wrong: "She cans swim well.", right: "She can swim well.", why: "Modal verbs have no -s." },
    ],
    exercises: [
      { question: "You look tired. You ___ go to bed earlier.", correct: "should", wrong: ["should to", "shoulds", "are should"], why: "Advice: should + V1." },
      { question: "Drivers ___ stop at a red light.", correct: "must", wrong: ["must to", "musts", "are must"], why: "A rule: must + V1." },
      { question: "My little brother ___ already read.", correct: "can", wrong: ["cans", "can to", "is can"], why: "Ability: can + V1, no -s." },
    ],
    inText: /\b(?:must|mustn't|should|shouldn't|can|can't|cannot)\b/i,
  },
  {
    title: "Reported speech",
    overview: "We use reported speech to tell what somebody said. The tense usually moves one step back into the past.",
    rules: [
      { title: "Statements", formula: "said (that) / told + person + (that)", note: "am → was, do → did, will → would, can → could, have done → had done." },
      { title: "Yes / no questions", formula: "asked if + subject + verb", note: "The word order is the same as in a statement: She asked if I was ready." },
    ],
    examples: [
      { sentence: "Dana said that she was tired.", explanation: "Her words: “I am tired.”" },
      { sentence: "He told me that he would call later.", explanation: "His words: “I will call later.”" },
    ],
    formNames: ["Direct speech", "Reported speech"],
    comparison: [
      { aspect: "Present", formA: "“I like tea.”", formB: "She said she liked tea." },
      { aspect: "Future", formA: "“I will help.”", formB: "He said he would help." },
      { aspect: "Time words", formA: "today, tomorrow", formB: "that day, the next day" },
    ],
    mistakes: [
      { wrong: "She said me that she was busy.", right: "She told me that she was busy.", why: "“Told” takes a person, “said” does not." },
      { wrong: "He asked where was the station.", right: "He asked where the station was.", why: "In a reported question the subject goes before the verb." },
    ],
    exercises: [
      { question: "“I am hungry.” He said that he ___ hungry.", correct: "was", wrong: ["is", "am", "will be"], why: "“Am” becomes “was”." },
      { question: "She ___ me that the lesson was cancelled.", correct: "told", wrong: ["said", "say", "spoke"], why: "With a person use “told”." },
      { question: "“I will come.” Dana said that she ___ come.", correct: "would", wrong: ["will", "comes", "has"], why: "“Will” becomes “would”." },
    ],
    inText: /\b(?:said|says) that\b|\b(?:told|asked) (?:\w+ )?(?:that|if|whether)\b/i,
  },
  {
    title: "Present Simple and Present Continuous",
    overview: "The Present Simple is for habits and facts. The Present Continuous is for what is happening now or around now.",
    rules: [
      { title: "Present Simple", formula: "V1 (he / she / it + -s)", note: "Signal words: always, usually, every day, on Mondays." },
      { title: "Present Continuous", formula: "am / is / are + V-ing", note: "Signal words: now, at the moment, today, look!" },
    ],
    examples: [
      { sentence: "She walks to school every day.", explanation: "It is a habit." },
      { sentence: "She is walking to school now.", explanation: "It is happening at this moment." },
    ],
    formNames: ["Present Simple", "Present Continuous"],
    comparison: [
      { aspect: "Meaning", formA: "Habit or fact", formB: "Now or these days" },
      { aspect: "Question", formA: "Do you play chess?", formB: "Are you playing chess?" },
      { aspect: "Know, like, want", formA: "I know the answer.", formB: "Not used with these verbs" },
    ],
    mistakes: [
      { wrong: "I am knowing this song.", right: "I know this song.", why: "“Know” is a state, so it has no -ing form here." },
      { wrong: "Look! It rains.", right: "Look! It is raining.", why: "It is happening now." },
    ],
    exercises: [
      { question: "Be quiet, please. The baby ___.", correct: "is sleeping", wrong: ["sleeps", "sleep", "are sleeping"], why: "It is happening now." },
      { question: "My father usually ___ up at six.", correct: "gets", wrong: ["is getting", "get", "getting"], why: "“Usually” shows a habit." },
      { question: "I ___ this word. It means “tree”.", correct: "know", wrong: ["am knowing", "knows", "knowing"], why: "“Know” is a state verb." },
    ],
    inText: /\b(?:am|is|are) (?:not |also |still |now |[a-z]+ly )?(?!interesting|amazing|exciting|boring|surprising|nothing|something|during|morning|evening|building|king|ring|spring)[a-z]{2,}ing\b/i,
  },
];

export const grammarPoint = (title: string) => GRAMMAR_POINTS.find((p) => p.title === title) ?? GRAMMAR_POINTS[0];

/** The structure that a text shows best, with sentences from the text. Articles are in every text, so they are the last choice. */
export function grammarInText(sentences: string[]): { point: GrammarPoint; examples: string[] } {
  const found = GRAMMAR_POINTS.map((point) => ({ point, examples: sentences.filter((s) => point.inText.test(s)) }));
  const special = found.filter((f) => !f.point.title.startsWith("Articles") && f.examples.length > 0);
  // A rarer structure tells more about the text than modal verbs, which are almost everywhere.
  const best = special.sort((a, b) => Math.min(b.examples.length, 2) - Math.min(a.examples.length, 2))[0] ?? found.find((f) => f.point.title.startsWith("Articles"))!;
  return { point: best.point, examples: best.examples.slice(0, 3) };
}
