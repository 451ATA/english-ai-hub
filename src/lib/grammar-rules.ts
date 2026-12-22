/**
 * Built-in checker for the mistakes Kazakh and Russian speakers make most often.
 * It needs no model and no internet. Every rule is written to stay silent when unsure:
 * a missed mistake is better than marking a correct sentence wrong.
 */
export type IssueType = "grammar" | "spelling" | "vocabulary" | "punctuation";

export interface Issue {
  original: string;
  suggestion: string;
  reason: string;
  type: IssueType;
}

/** base: [he/she form, past, -ing form] */
export const VERBS: Record<string, [string, string, string]> = {
  ask: ["asks", "asked", "asking"],
  become: ["becomes", "became", "becoming"],
  buy: ["buys", "bought", "buying"],
  come: ["comes", "came", "coming"],
  cook: ["cooks", "cooked", "cooking"],
  do: ["does", "did", "doing"],
  drink: ["drinks", "drank", "drinking"],
  drive: ["drives", "drove", "driving"],
  eat: ["eats", "ate", "eating"],
  enjoy: ["enjoys", "enjoyed", "enjoying"],
  feel: ["feels", "felt", "feeling"],
  find: ["finds", "found", "finding"],
  finish: ["finishes", "finished", "finishing"],
  forget: ["forgets", "forgot", "forgetting"],
  get: ["gets", "got", "getting"],
  give: ["gives", "gave", "giving"],
  go: ["goes", "went", "going"],
  have: ["has", "had", "having"],
  help: ["helps", "helped", "helping"],
  know: ["knows", "knew", "knowing"],
  learn: ["learns", "learned", "learning"],
  like: ["likes", "liked", "liking"],
  listen: ["listens", "listened", "listening"],
  live: ["lives", "lived", "living"],
  look: ["looks", "looked", "looking"],
  love: ["loves", "loved", "loving"],
  make: ["makes", "made", "making"],
  meet: ["meets", "met", "meeting"],
  need: ["needs", "needed", "needing"],
  play: ["plays", "played", "playing"],
  prefer: ["prefers", "preferred", "preferring"],
  read: ["reads", "read", "reading"],
  run: ["runs", "ran", "running"],
  say: ["says", "said", "saying"],
  see: ["sees", "saw", "seeing"],
  sleep: ["sleeps", "slept", "sleeping"],
  speak: ["speaks", "spoke", "speaking"],
  spend: ["spends", "spent", "spending"],
  start: ["starts", "started", "starting"],
  study: ["studies", "studied", "studying"],
  swim: ["swims", "swam", "swimming"],
  take: ["takes", "took", "taking"],
  talk: ["talks", "talked", "talking"],
  teach: ["teaches", "taught", "teaching"],
  tell: ["tells", "told", "telling"],
  think: ["thinks", "thought", "thinking"],
  travel: ["travels", "travelled", "travelling"],
  try: ["tries", "tried", "trying"],
  understand: ["understands", "understood", "understanding"],
  use: ["uses", "used", "using"],
  visit: ["visits", "visited", "visiting"],
  wait: ["waits", "waited", "waiting"],
  walk: ["walks", "walked", "walking"],
  want: ["wants", "wanted", "wanting"],
  watch: ["watches", "watched", "watching"],
  win: ["wins", "won", "winning"],
  work: ["works", "worked", "working"],
  write: ["writes", "wrote", "writing"],
};
const STATIVE = new Set(["have", "know", "like", "love", "need", "prefer", "understand", "want"]);

const BASE = Object.keys(VERBS).join("|");
const THIRD_TO_BASE = Object.fromEntries(Object.entries(VERBS).map(([b, f]) => [f[0], b]));
const PAST_TO_BASE = Object.fromEntries(
  Object.entries(VERBS)
    .filter(([b, f]) => f[1] !== b)
    .map(([b, f]) => [f[1], b])
);
const THIRD = Object.keys(THIRD_TO_BASE).join("|");
const PAST = Object.keys(PAST_TO_BASE).join("|");

const PERSON =
  "my (?:brother|sister|mother|father|mum|mom|dad|friend|teacher|cousin|uncle|aunt|grandmother|grandfather|cat|dog)";
/** After these words a bare verb is correct: "does she go", "let it go", "and he". */
const BARE_VERB_AFTER =
  /\b(?:do|does|did|don't|doesn't|didn't|can|can't|could|will|won't|would|should|must|may|might|shall|let|lets|make|makes|made|help|helps|helped|see|saw|watch|hear|heard|and|to|suggest|recommend|if)\s+$/i;
const PAST_TIME = /\b(?:yesterday|last (?:night|week|month|year|summer|winter|spring|autumn|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:day|days|week|weeks|month|months|year|years|hour|hours) ago)\b/i;

const PAST_VERB = new RegExp(`\\b(?:was|were|did|didn't|had|[a-z]{2,}ed|${PAST})\\b`, "i");

const keepCase = (from: string, to: string) =>
  /^[A-Z]/.test(from) ? to.charAt(0).toUpperCase() + to.slice(1) : to;
const isThird = (subject: string) => /^(?:he|she|it|my )/i.test(subject);

interface Rule {
  re: RegExp;
  type?: IssueType;
  why: string;
  /** Return null to leave the text as it is. */
  fix: string | ((groups: string[], before: string, sentence: string) => string | null);
}

const swap = (words: Record<string, string>, why: string, type: IssueType): Rule => ({
  re: new RegExp(`\\b(${Object.keys(words).join("|")})\\b`, "gi"),
  type,
  why,
  fix: ([word]) => keepCase(word, words[word.toLowerCase()]),
});

const RULES: Rule[] = [
  {
    re: /\b(I) am (not )?agree\b|\b(you|we|they) are (not )?agree\b/gi,
    why: "“Agree” is already a verb, so it needs no “am” or “are”.",
    fix: ([s1, n1, s2, n2]) => `${s1 ?? s2} ${n1 || n2 ? "don't agree" : "agree"}`,
  },
  {
    re: /\b(he|she) is (not )?agree\b/gi,
    why: "“Agree” is already a verb, so it needs no “is”.",
    fix: ([s, not]) => (not ? `${s} doesn't agree` : `${s} agrees`),
  },
  {
    re: /\b(I) have (\d{1,2}) years?(?: old)?\b(?! of| experience)/g,
    why: "In English age uses “be”: I am 14 years old.",
    fix: "$1 am $2 years old",
  },
  {
    re: new RegExp(`\\b(I|you|we|they) (?:did not|didn't) (${PAST})\\b|\\b(he|she|it) (?:did not|didn't) (${PAST})\\b`, "gi"),
    why: "After “didn't” use the base form of the verb.",
    fix: ([s1, v1, s2, v2]) => `${s1 ?? s2} didn't ${PAST_TO_BASE[(v1 ?? v2).toLowerCase()]}`,
  },
  {
    re: new RegExp(`\\b(I|you|he|she|it|we|they|${PERSON}) (am|is|are|${BASE}|${THIRD})\\b`, "gi"),
    why: "The time words show a finished past moment, so use the past simple.",
    fix: ([subject, verb], before, sentence) => {
      // "I think he came yesterday" is correct, so a past verb in the sentence means: do not touch.
      if (!PAST_TIME.test(sentence) || PAST_VERB.test(sentence) || BARE_VERB_AFTER.test(before)) return null;
      const v = verb.toLowerCase();
      if (/^(?:am|is|are)$/.test(v)) {
        return `${subject} ${/^(?:you|we|they)$/i.test(subject) ? "were" : "was"}`;
      }
      const base = VERBS[v] ? v : THIRD_TO_BASE[v];
      const past = VERBS[base][1];
      return past === v ? null : `${subject} ${past}`;
    },
  },
  {
    re: /\b(he|she|it) (don't|do not)\b/gi,
    why: "With he, she and it use “doesn't”.",
    fix: ([s], before) => (/\band\s+$/i.test(before) ? null : `${s} doesn't`),
  },
  {
    re: /\b(I|you|we|they) (?:doesn't|does not)\b/gi,
    why: "With I, you, we and they use “don't”.",
    fix: "$1 don't",
  },
  {
    re: new RegExp(`\\b(doesn't|don't|does not|do not) (${THIRD})\\b`, "gi"),
    why: "After “don't” and “doesn't” use the base form of the verb.",
    fix: ([aux, verb]) => `${aux} ${THIRD_TO_BASE[verb.toLowerCase()]}`,
  },
  {
    re: /\b(if|when) (I|you|we|they|he|she|it) will (\w+)\b/gi,
    why: "After “if” and “when” use the present simple, not “will”.",
    fix: ([word, subject, verb], before) => {
      // "I don't know if he will come" is correct.
      if (/\b(?:know|knows|wonder|ask|asked|tell|told|sure|see|say|remember|decide|idea|question)\b/i.test(before)) return null;
      const v = verb.toLowerCase();
      const third = VERBS[v]?.[0] ?? (v === "be" ? "is" : `${v}s`);
      if (v === "be") return `${word} ${subject} ${/^I$/.test(subject) ? "am" : isThird(subject) ? "is" : "are"}`;
      return `${word} ${subject} ${isThird(subject) ? third : v}`;
    },
  },
  {
    re: new RegExp(`\\b(he|she|it|${PERSON}) (${BASE})\\b`, "gi"),
    why: "With he, she and it the present simple verb takes -s.",
    fix: ([subject, verb], before, sentence) => {
      if (BARE_VERB_AFTER.test(before) || (/^it$/i.test(subject) && before.trim())) return null;
      // "My brother and I", "my cat play" is a mistake, but "read" may be past.
      if (verb.toLowerCase() === "read" && PAST_TIME.test(sentence)) return null;
      return `${subject} ${VERBS[verb.toLowerCase()][0]}`;
    },
  },
  {
    re: new RegExp(`\\b(I) am (${BASE})\\b`, "gi"),
    why: "“Am” goes with an -ing verb. For habits and feelings leave “am” out.",
    fix: ([subject, verb]) => {
      const v = verb.toLowerCase();
      return STATIVE.has(v) ? `${subject} ${v}` : `${subject} am ${VERBS[v][2]}`;
    },
  },
  {
    re: /\b(he|she) are\b/gi,
    why: "With he and she use “is”.",
    fix: ([s], before) => (/\band\s+$/i.test(before) ? null : `${s} is`),
  },
  { re: /\b(we|they) is\b/gi, why: "With we and they use “are”.", fix: "$1 are" },
  { re: /\b(you|we|they) was\b/gi, why: "With you, we and they use “were”.", fix: "$1 were" },
  { re: /\b(people|children) is\b/gi, why: "“People” and “children” are plural.", fix: "$1 are" },
  {
    re: /\bthere is (many|several|a few|two|three|four|five|six|seven|eight|nine|ten|\d{2,}|[2-9])\b/gi,
    why: "Use “there are” with more than one thing.",
    fix: "there are $1",
  },
  {
    re: /\b(can|can't|could|must|mustn't|should|shouldn't|may|might) to (?=[a-z])/gi,
    why: "After can, must and should the verb goes without “to”.",
    fix: "$1 ",
  },
  {
    re: new RegExp(`\\b(enjoy|enjoys|enjoyed|finish|finishes|finished|avoid|avoids|avoided) to (${BASE})\\b`, "gi"),
    why: "After enjoy, finish and avoid use the -ing form.",
    fix: ([first, verb]) => `${first} ${VERBS[verb.toLowerCase()][2]}`,
  },
  {
    re: new RegExp(`\\b(looking forward to) (${BASE})\\b`, "gi"),
    why: "After “looking forward to” use the -ing form.",
    fix: ([first, verb]) => `${first} ${VERBS[verb.toLowerCase()][2]}`,
  },
  {
    re: /\b(I|you|we|they) very (like|love|want|enjoy)\b/gi,
    why: "“Very” cannot go before a verb. Use “really”.",
    fix: "$1 really $2",
  },
  {
    re: /\bmore (better|worse|easier|bigger|faster|cheaper|older|younger|taller|smaller|stronger|nicer|happier|harder)\b/gi,
    why: "This word is already comparative, so “more” is not needed.",
    fix: "$1",
  },
  { re: /\bmost (best|worst)\b/gi, why: "This word is already superlative.", fix: "$1" },
  {
    re: /\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|several) (years|months|weeks|days|hours|minutes)\b(?! ago)/gi,
    why: "Use “for” with a length of time and “since” with a starting point.",
    fix: "for $1 $2",
  },
  {
    re: /\bmany (money|water|time|homework|information|advice)\b/gi,
    why: "This noun is uncountable, so use “much”.",
    fix: "much $1",
  },
  swap(
    {
      informations: "information",
      advices: "advice",
      homeworks: "homework",
      knowledges: "knowledge",
      equipments: "equipment",
      furnitures: "furniture",
      moneys: "money",
      peoples: "people",
      childrens: "children",
      womans: "women",
      mans: "men",
    },
    "This noun has no plural with -s.",
    "grammar"
  ),
  {
    re: /\b(I am|he is|she is|I'm|he's|she's) (student|pupil|teacher|doctor|nurse|programmer|driver|manager|lawyer|engineer|artist|actor)\b/gi,
    why: "Use “a” or “an” before a job or role.",
    fix: ([start, noun]) => `${start} ${/^[aeiou]/i.test(noun) ? "an" : "a"} ${noun}`,
  },
  {
    re: /\b(a) ((?!uni|use|usu|eu|one\b|once\b|ut)[aeiou][a-z]+)\b/g,
    why: "Use “an” before a vowel sound.",
    fix: "an $2",
  },
  {
    re: /\b(an) ((?!hour|hono|heir)[bcdfghjklmnpqrstvwxyz][a-z]+)\b/g,
    why: "Use “a” before a consonant sound.",
    fix: "a $2",
  },
  {
    re: /\blisten(s|ed|ing)? (music|songs|podcasts|the radio|the teacher|audiobooks)\b/gi,
    why: "We listen to something.",
    fix: ([ending, what]) => `listen${ending ?? ""} to ${what}`,
  },
  { re: /\bdepend(s|ed)? (?:from|of)\b/gi, why: "The verb is “depend on”.", fix: ([e]) => `depend${e ?? ""} on` },
  { re: /\b(go|goes|went|going|come|came) to home\b/gi, why: "“Home” needs no “to” here.", fix: "$1 home" },
  { re: /\bexplain(ed|s)? me\b/gi, why: "We explain something to someone.", fix: ([e]) => `explain${e ?? ""} to me` },
  { re: /\bdiscuss(ed|es|ing)? about\b/gi, why: "“Discuss” needs no “about”.", fix: ([e]) => `discuss${e ?? ""}` },
  {
    re: /\b(?:in|at) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
    why: "Use “on” with days of the week.",
    fix: ([day]) => `on ${day}`,
  },
  {
    re: /\bgood in (english|maths|math|sport|chess|football|drawing|singing)\b/gi,
    why: "We are good at something.",
    fix: "good at $1",
  },
  { re: /\binterested (?:on|with|by)\b/gi, why: "The phrase is “interested in”.", fix: "interested in" },
  { re: /\bafraid from\b/gi, why: "The phrase is “afraid of”.", fix: "afraid of" },
  { re: /\bmarried with\b/gi, why: "The phrase is “married to”.", fix: "married to" },
  { re: /\bin the internet\b/gi, why: "The phrase is “on the internet”.", fix: "on the internet" },
  { re: /\bon the picture\b/gi, why: "The phrase is “in the picture”.", fix: "in the picture" },
  {
    re: /\b(make|makes|made|making) ((?:my |his |her |our |their |your |the )?homework|sport)\b/gi,
    type: "vocabulary",
    why: "We do homework and do sport.",
    fix: ([verb, noun]) =>
      `${keepCase(verb, { make: "do", makes: "does", made: "did", making: "doing" }[verb.toLowerCase()]!)} ${noun}`,
  },
  {
    re: /\b(do|does|did|doing) (a mistake|mistakes)\b/gi,
    type: "vocabulary",
    why: "We make mistakes.",
    fix: ([verb, noun]) =>
      `${keepCase(verb, { do: "make", does: "makes", did: "made", doing: "making" }[verb.toLowerCase()]!)} ${noun}`,
  },
  {
    re: /\b(make|makes|made|making) (a photo|photos|a picture of)\b/gi,
    type: "vocabulary",
    why: "We take photos.",
    fix: ([verb, noun]) =>
      `${keepCase(verb, { make: "take", makes: "takes", made: "took", making: "taking" }[verb.toLowerCase()]!)} ${noun}`,
  },
  { re: /\bsay me\b/gi, type: "vocabulary", why: "Tell a person, say a thing.", fix: "tell me" },
  { re: /\bfeel(s)? myself (good|bad|well|happy|sad|tired)\b/gi, why: "“Feel” needs no “myself”.", fix: ([e, a]) => `feel${e ?? ""} ${a}` },
  {
    re: /\b(?!(?:had|that|very|really|so|no|bye|ha)\b)([a-z]+) \1\b/gi,
    why: "The word is written twice.",
    fix: "$1",
  },
  swap(
    {
      teh: "the",
      recieve: "receive",
      enviroment: "environment",
      beautifull: "beautiful",
      becouse: "because",
      becuase: "because",
      freind: "friend",
      freinds: "friends",
      wich: "which",
      untill: "until",
      tommorow: "tomorrow",
      tomorow: "tomorrow",
      definately: "definitely",
      goverment: "government",
      grammer: "grammar",
      intresting: "interesting",
      interessting: "interesting",
      languge: "language",
      writting: "writing",
      studing: "studying",
      alot: "a lot",
      realy: "really",
      diffrent: "different",
      adress: "address",
      begining: "beginning",
      beleive: "believe",
      knowlege: "knowledge",
      helpfull: "helpful",
      usefull: "useful",
      succesful: "successful",
      wether: "whether",
      yestarday: "yesterday",
      favorit: "favourite",
      techonology: "technology",
      sience: "science",
    },
    "Spelling.",
    "spelling"
  ),
  swap(
    {
      dont: "don't",
      doesnt: "doesn't",
      didnt: "didn't",
      cant: "can't",
      isnt: "isn't",
      arent: "aren't",
      wasnt: "wasn't",
      im: "I'm",
      ive: "I've",
    },
    "A short form needs an apostrophe.",
    "punctuation"
  ),
  {
    re: /(?<![.\w])i(?=['’\s,]|$)(?!\.e)/g,
    type: "punctuation",
    why: "The pronoun “I” is always a capital letter.",
    fix: "I",
  },
  {
    re: /\b(english|kazakh|russian|kazakhstan|astana|almaty|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december)\b/g,
    type: "punctuation",
    why: "Languages, places, days and months start with a capital letter.",
    fix: ([word]) => word.charAt(0).toUpperCase() + word.slice(1),
  },
];

/** Rules that only work once the grammar inside the sentence has been fixed. */
const CLOSING_RULES: Rule[] = [
  {
    re: /(^|(?<!\b[a-z]\.[a-z]|\betc|\bvs|\b[MD]rs?)[.!?]\s+)([a-z])/g,
    type: "punctuation",
    why: "A sentence starts with a capital letter.",
    fix: ([lead, letter]) => `${lead}${letter.toUpperCase()}`,
  },
];

const sentenceAt = (source: string, index: number) => {
  const start = Math.max(source.lastIndexOf(".", index - 1), source.lastIndexOf("!", index - 1), source.lastIndexOf("?", index - 1)) + 1;
  const rest = source.slice(index).search(/[.!?]/);
  return { start, sentence: source.slice(start, rest === -1 ? undefined : index + rest) };
};

export function checkText(input: string): { corrected: string; issues: Issue[] } {
  const issues: Issue[] = [];
  let current = input.trim().replace(/[ \t]+/g, " ");

  for (const rule of [...RULES, ...CLOSING_RULES]) {
    current = current.replace(rule.re, (...args) => {
      const match = args[0] as string;
      const source = args[args.length - 1] as string;
      const index = args[args.length - 2] as number;
      const groups = args.slice(1, -2) as string[];
      let next: string | null;
      if (typeof rule.fix === "string") {
        next = rule.fix.replace(/\$(\d)/g, (_, n) => groups[Number(n) - 1] ?? "");
      } else {
        const { start, sentence } = sentenceAt(source, index);
        next = rule.fix(groups, source.slice(start, index), sentence);
      }
      if (next === null || next === match) return match;
      next = keepCase(match, next);
      issues.push({ original: match.trim(), suggestion: next.trim(), reason: rule.why, type: rule.type ?? "grammar" });
      return next;
    });
  }

  if (current && current.split(/\s+/).length >= 3 && !/[.!?…"”)]$/.test(current)) {
    current += ".";
    issues.push({ original: "", suggestion: ".", reason: "End the sentence with a full stop.", type: "punctuation" });
  }
  return { corrected: current, issues };
}
