/**
 * Grammar questions made by code from correct sentences.
 * A small model writes good sentences but makes mistakes in tests, so it is asked only for sentences.
 * The code finds the form in the sentence, hides it and adds forms that cannot be right there.
 */
import { checkText, VERBS } from "../lib/grammar-rules.ts";
import { stableShuffle } from "../lib/doc.ts";
import { list, object, text } from "../lib/schema.ts";
import { wordCount } from "../lib/text-tools.ts";
import type { Ask } from "../server/ai/types.ts";
import type { Choice } from "./kit.ts";

/** V2, V3 and the -ing form of irregular verbs. */
const IRREGULAR = [
  "became become becoming",
  "began begun beginning",
  "bit bitten biting",
  "broke broken breaking",
  "brought brought bringing",
  "built built building",
  "bought bought buying",
  "caught caught catching",
  "chose chosen choosing",
  "did done doing",
  "drew drawn drawing",
  "drove driven driving",
  "ate eaten eating",
  "fed fed feeding",
  "felt felt feeling",
  "found found finding",
  "flew flown flying",
  "forgot forgotten forgetting",
  "gave given giving",
  "went gone going",
  "grew grown growing",
  "heard heard hearing",
  "held held holding",
  "hid hidden hiding",
  "kept kept keeping",
  "knew known knowing",
  "learnt learnt learning",
  "left left leaving",
  "lost lost losing",
  "made made making",
  "met met meeting",
  "paid paid paying",
  "rode ridden riding",
  "saw seen seeing",
  "sent sent sending",
  "showed shown showing",
  "sang sung singing",
  "sold sold selling",
  "slept slept sleeping",
  "spent spent spending",
  "spoke spoken speaking",
  "stole stolen stealing",
  "swam swum swimming",
  "took taken taking",
  "taught taught teaching",
  "thought thought thinking",
  "told told telling",
  "understood understood understanding",
  "won won winning",
  "wore worn wearing",
  "wrote written writing",
].map((forms) => forms.split(" "));
const V3_TO_ING = Object.fromEntries(IRREGULAR.map(([, v3, ing]) => [v3, ing]));
const V2_TO_V3 = Object.fromEntries(IRREGULAR.map(([v2, v3]) => [v2, v3]));
const V3 = `(?:[a-z]{2,}ed|${Object.keys(V3_TO_ING).join("|")})`;
const V2 = `(?:[a-z]{2,}ed|${Object.keys(V2_TO_V3).join("|")})`;
const ingOf = (v3: string) => V3_TO_ING[v3] ?? (/ied$/.test(v3) ? v3.replace(/ied$/, "ying") : v3.replace(/ed$/, "ing"));

const BASES = Object.keys(VERBS);
const THIRD = Object.fromEntries(BASES.map((b) => [VERBS[b][0], b]));
const PAST = BASES.map((b) => VERBS[b][1]);
const any = (words: string[]) => words.join("|");
const upper = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

type Build = (sentence: string) => (Omit<Choice, "question"> & { hide: string; at: number }) | null;

/** Match a pattern whose first group is the form to hide. */
const hide = (
  pattern: RegExp,
  wrong: (form: string, groups: string[], sentence: string) => string[],
  why: string | ((form: string, groups: string[]) => string),
): Build => {
  const exact = new RegExp(pattern, `${pattern.flags}d`);
  return (sentence) => {
    const match = exact.exec(sentence);
    if (!match) return null;
    const [, form, ...groups] = match;
    return {
      hide: form,
      at: match.indices![1][0],
      correct: form,
      wrong: wrong(form, groups, sentence),
      why: typeof why === "string" ? why : why(form, groups),
    };
  };
};

/** "will pass" → "will to be pass", "will go" → "will going": never right after a modal verb. */
const afterModal = (form: string) => {
  const [modal, verb] = form.split(" ");
  return `${modal} ${VERBS[verb]?.[2] ?? `to be ${verb}`}`;
};
/** Words that look the same in singular and plural, so "is" and "are" can both be right. */
const SAME_PLURAL = /\b(?:spacecraft|aircraft|fish|sheep|deer|series|species|team|family|class|staff|police|government)\b/i;

const swapBe: Record<string, string> = { is: "are", are: "is", was: "were", were: "was", am: "is", have: "has", has: "have" };

const PREPOSITIONS: [RegExp, string[]][] = [
  [/\binterested (in)\b/, ["on", "at", "for"]],
  [/\bgood (at) (?!all|first|night)/, ["in", "on", "of"]],
  [/\bafraid (of)\b/, ["from", "with", "at"]],
  [/\bproud (of)\b/, ["for", "with", "on"]],
  [/\bfamous (for)\b/, ["with", "of", "at"]],
  [/\bdifferent (from)\b/, ["of", "on", "at"]],
  [/\blisten(?:s|ed|ing)? (to)\b/, ["at", "on", "with"]],
  [/\bwait(?:s|ed|ing)? (for)\b/, ["to", "at", "of"]],
  [/\bdepend(?:s|ed)? (on)\b/, ["from", "of", "at"]],
  [/\bbelong(?:s|ed)? (to)\b/, ["for", "at", "of"]],
  [/\b(on) (?:Mondays?|Tuesdays?|Wednesdays?|Thursdays?|Fridays?|Saturdays?|Sundays?)\b/i, ["in", "at", "to"]],
  [
    /\b(in) (?:January|February|March|April|May|June|July|August|September|October|November|December|spring|summer|autumn|winter|20\d\d)\b/i,
    ["on", "at", "to"],
  ],
  [/\b(in) the (?:morning|afternoon|evening)\b/i, ["on", "at", "to"]],
  [/\b(at) (?:night|noon|midnight|\w+ o'clock)\b/i, ["in", "on", "to"]],
];

const VOWEL_SOUND = /^(?!uni|use|usu|eu|one\b|once\b)[aeiou]|^(?:hour|hono|heir)/i;

const BUILDERS: { is: RegExp; ask: string; build: Build[] }[] = [
  {
    is: /perfect/i,
    ask: "Four sentences are in the Present Perfect with “since” or “for” (We have lived here since 2015). Four sentences are in the Past Simple with “yesterday”, “last week” or “ago” (She visited Astana last week).",
    build: [
      hide(
        new RegExp(`\\b((?:have|has) ${V3})\\b[^.]*\\b(?:since|for)\\b`),
        (form) => {
          const [have, v3] = form.split(" ");
          return [`${swapBe[have]} ${v3}`, `${have} ${ingOf(v3)}`, `${swapBe[have]} ${ingOf(v3)}`];
        },
        "“Since” and “for” connect the past with now: have or has + V3.",
      ),
      hide(
        // The verb right after a short subject, in a sentence with a finished time.
        new RegExp(
          `^(?=.*\\b(?:yesterday|last [a-z]+|ago)\\b)(?:(?:Yesterday|Last [a-z]+|[A-Z][a-z]+ [a-z]+ ago),? )?(?:I|We|They|You|He|She|It|(?:(?:The|A|An|My|Our|Some|Many) )?(?:[a-z]+ )?[A-Za-z]+) (${V2})\\b`,
          "i",
        ),
        (form) => {
          const v3 = V2_TO_V3[form] ?? form;
          return [`has ${v3}`, `is ${ingOf(v3)}`, ingOf(v3)];
        },
        "The time is finished, so use the Past Simple.",
      ),
    ],
  },
  {
    is: /conditional/i,
    ask: "Four sentences are First Conditional and begin with “If” (If it rains, we will stay at home). Four sentences are Second Conditional and begin with “If” (If I had a car, I would drive to work). Put a comma after the first part.",
    build: [
      hide(
        new RegExp(`^If (?:he|she|it|the [a-z]+|my [a-z]+|[A-Z][a-z]+) (${any(Object.keys(THIRD))})\\b[^,]*,[^,]*\\bwill\\b`),
        (form) => [`will ${THIRD[form]}`, `would ${THIRD[form]}`, THIRD[form]],
        "After “if” use the Present Simple, not “will”.",
      ),
      hide(
        /^If (?![^,]*\b(?:had|were|was|would)\b)[^,]+, [^,]*?\b(will [a-z]+)\b/,
        (form) => [form.replace("will", "would"), form.replace("will", "will to"), afterModal(form)],
        "First Conditional: If + Present Simple, will + V1.",
      ),
      hide(
        new RegExp(`^If (?![^,]*\\bhad [a-z]+(?:ed|en)\\b)[^,]*\\b(?:were|${any(PAST)})\\b[^,]*, [^,]*?\\b(would (?!have\\b)[a-z]+)\\b`),
        (form) => [form.replace("would", "will"), form.replace("would", "would to"), afterModal(form)],
        "Second Conditional: If + Past Simple, would + V1.",
      ),
    ],
  },
  {
    is: /passive/i,
    ask: "Use the Passive Voice in every sentence: be + V3. Say what is done to somebody or something. Four sentences are like “The rooms are cleaned every day.” Four sentences are like “The bridge was built in 1990.”",
    build: [
      hide(
        new RegExp(
          `\\b((?:is|are|was|were) (?!excited|interested|tired|worried|surprised|bored|pleased|scared|located|need)${V3})\\b(?! to\\b)`,
        ),
        (form, _, sentence) => {
          const [be, v3] = form.split(" ");
          // "New tools are developing" is correct English too, so -ing and a bare V3 are wrong only with "by somebody".
          const byWhom = /\bby (?!the end|[a-z]+ing\b|\d)/.test(sentence);
          const has = be === "is" || be === "was" ? "have" : "has";
          return [`${swapBe[be]} ${v3}`, byWhom ? `${be} ${ingOf(v3)}` : `${be} been ${v3}`, byWhom ? v3 : `${has} ${v3}`];
        },
        (form) => `The passive needs “${form.split(" ")[0]}” and V3.`,
      ),
    ],
  },
  {
    is: /comparative/i,
    ask: "Four sentences compare two things with “than” (The train is faster than the bus). Four sentences use a superlative with “the” and “in” (She is the best player in the team).",
    build: [
      hide(
        /\b(more (?!than)[a-z]+) than\b/,
        (form) => [form.replace("more", "most"), form.replace("more ", ""), form.replace("more", "the most")],
        "A long adjective with “than” needs “more”.",
      ),
      hide(
        /\b((?!other|rather|sooner|another)[a-z]{2,}er) than\b/,
        (form) => {
          if (form === "better") return ["gooder", "more better", "best"];
          return [`more ${form}`, form.replace(/er$/, "est"), `the ${form.replace(/er$/, "est")}`];
        },
        "A short adjective with “than” takes -er, without “more”.",
      ),
      hide(
        /\b(the most [a-z]+)\b[^.]*\bin\b/,
        (form) => [form.replace("most", "more"), form.replace("the most", "more"), form.replace("most", "much")],
        "One of a whole group: “the most” + a long adjective.",
      ),
      hide(
        /\b(the (?!forest|interest|harvest|rest|test|west|guest|request|nest|latest)[a-z]+est)\b[^.]*\bin\b/,
        (form) => {
          if (form === "the best") return ["the better", "the most good", "the goodest"];
          return [form.replace(/est$/, "er"), form.replace("the ", "the most "), form.replace("the ", "a ")];
        },
        "One of a whole group: “the” + -est.",
      ),
    ],
  },
  {
    is: /article/i,
    ask: "Use “a”, “an” and “the” in a natural way. Some sentences say what somebody is or has (My aunt is an engineer. He has a bike). Some sentences use “the sun”, “the world”, “the internet”, “the same” or “the best … in”.",
    build: [
      hide(
        /\b(?:is|was|has|have|had|bought|saw|needs|wants|ate|became) (an?) ([a-z]+)\b/,
        (form) => [form === "a" ? "an" : "a", "no article"],
        (form, [noun]) => `One thing, and “${noun}” starts with a ${VOWEL_SOUND.test(noun) ? "vowel" : "consonant"} sound: ${form}.`,
      ),
      hide(
        // Not "the first": "a first lesson" can be right.
        /\b([Tt]he) (?:sun|moon|sky|world|internet|same|best [a-z]+ in)\b/,
        (form) => (form === "The" ? ["A", "An", "No article"] : ["a", "an", "no article"]),
        "There is only one, so use “the”.",
      ),
    ],
  },
  {
    is: /preposition/i,
    ask: "Use these phrases, one in each sentence: interested in, good at, afraid of, listen to, wait for, on Monday, in summer, at night, in the morning, famous for.",
    build: PREPOSITIONS.map(([pattern, wrong]) =>
      hide(
        pattern,
        (form) => (/^[A-Z]/.test(form) ? wrong.map(upper) : wrong),
        () => "It is a fixed phrase: learn the words together.",
      ),
    ),
  },
  {
    is: /modal/i,
    ask: "Every sentence has “must”, “should” or “can” with a verb (You should drink more water).",
    build: [
      hide(
        /\b((?:must|should|can|could) (?!be\b|not\b|also\b|always\b|never\b|help\b)[a-z]+)\b/,
        (form) => {
          const [modal, verb] = form.split(" ");
          return [`${modal} to ${verb}`, `${modal}s ${verb}`, afterModal(form)];
        },
        "A modal verb has no -s and no “to” after it.",
      ),
    ],
  },
  {
    is: /reported/i,
    ask: "Every sentence reports the words of a person. Four sentences have “said that” (Dana said that she was tired). Four sentences have “told me that” or “told us that” (He told me that he would call later).",
    build: [
      hide(
        /\b(told) (?:me|us|him|her|them|the [a-z]+|my [a-z]+|[A-Z][a-z]+) (?:that )?/,
        () => ["said", "spoke", "talked"],
        "With a person use “told”.",
      ),
      hide(/\b(said) that\b/, () => ["told", "spoke", "talked"], "Without a person use “said”."),
    ],
  },
  {
    is: /continuous/i,
    ask: "Four sentences are in the Present Continuous with “now” or “at the moment” (She is reading a book now). Four sentences are in the Present Simple with “every day”, “usually” or “always” and the subject he, she or it (He usually walks to school).",
    build: [
      hide(
        /\b((?:am|is|are) [a-z]{2,}ing)\b[^.]*\b(?:now|at the moment|right now|today)\b/,
        (form) => {
          const [be, ing] = form.split(" ");
          return [`${be === "are" ? "is" : "are"} ${ing}`, ing, `be ${ing}`];
        },
        "It is happening now: am, is or are + -ing.",
      ),
      hide(
        new RegExp(`\\b(?:he|she|it|my [a-z]+|[A-Z][a-z]+) (?:usually |always |often )?(${any(Object.keys(THIRD))})\\b`, "i"),
        (form) => [THIRD[form], VERBS[THIRD[form]][2], `is ${THIRD[form]}`],
        "A habit: with he, she and it the verb takes -s.",
      ),
    ],
  },
];

const builderFor = (rule: string) => BUILDERS.find((b) => b.is.test(rule));

/** Questions from sentences. A sentence that does not show the form clearly is skipped. */
export function questionsFrom(rule: string, sentences: string[]): Choice[] {
  const builder = builderFor(rule);
  if (!builder) return [];
  const out: Choice[] = [];
  for (const raw of sentences) {
    // A model sometimes labels its sentences: "(Second Conditional): If I had…".
    const sentence = raw.replace(/^\([^)]*\)[:.]?\s*/, "").trim();
    const length = wordCount(sentence);
    if (length < 4 || length > 20 || !/^[^.!?]+[.!?]$/.test(sentence) || checkText(sentence).issues.length > 0) continue;
    if (/\bago\b/.test(sentence) && !/\b(?:an?|one|two|three|four|five|six|ten|\d+|many|some|(?:a )?few) [a-z]+ ago\b/.test(sentence))
      continue;
    // The pattern used least so far goes first, so the questions are not all of one kind.
    const used = (build: Build) => out.filter((o) => build(o.question.replace("___", o.correct))).length;
    if (SAME_PLURAL.test(sentence) && /passive|perfect|continuous/i.test(rule)) continue;
    for (const build of [...builder.build].sort((a, b) => used(a) - used(b))) {
      const found = build(sentence);
      if (!found) continue;
      const question = `${sentence.slice(0, found.at)}___${sentence.slice(found.at + found.hide.length)}`;
      const wrong = [...new Set(found.wrong)].filter((w) => w && w.toLowerCase() !== found.correct.toLowerCase());
      if (wrong.length < 2 || out.some((o) => o.question === question)) continue;
      out.push({ question, correct: found.correct, wrong, why: found.why });
      break;
    }
  }
  return out;
}

export async function grammarQuestions(rule: string, topic: string, system: string, ask: Ask): Promise<Choice[]> {
  let found: Choice[] = [];
  for (let attempt = 0; attempt < 2 && found.length < 4; attempt++) {
    const { sentences } = await ask<{ sentences: string[] }>({
      system,
      prompt: `Write eight short correct sentences${attempt ? "" : ` about “${topic}”`}, 6–12 words each. ${builderFor(rule)!.ask} Every sentence is about a different thing. Do not number or label them.`,
      schema: object({ sentences: list(text, 8) }),
      maxTokens: 260,
      temperature: 0.4,
    });
    found = [...found, ...questionsFrom(rule, sentences)];
  }
  return stableShuffle(found, topic);
}
