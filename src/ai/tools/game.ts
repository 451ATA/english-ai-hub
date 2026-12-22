import { EXERCISE_POOL } from "../../content/exercise-pool.ts";
import { obj, stableShuffle, str, strings, type Block } from "../../lib/doc.ts";
import { checkText } from "../../lib/grammar-rules.ts";
import { list, object, text } from "../../lib/schema.ts";
import { lookUp, scramble, wordCount, type WordOrder } from "../../lib/text-tools.ts";
import { topicWords } from "../exercise-set.ts";
import { exerciseBlocks, newWordsBlocks, pairsBlock, readChoices, readPairs, type QuizItem } from "../exercises.ts";
import { grammarQuestions } from "../grammar-questions.ts";
import { choicesFromWords, factsPrompt, factsSchema, pairsFromWords, trueFalseFrom, type Choice } from "../kit.ts";
import { GRAMMAR_TOPICS } from "./grammar.ts";
import { classMeta, systemPrompt, type Tool } from "./types.ts";

export const GAME_TYPES = ["Matching pairs", "Build the sentence", "Guess the word", "Grammar challenge", "Quiz for two teams"];

export type Play =
  | { kind: "pairs"; pairs: { word: string; definition: string }[] }
  | { kind: "order"; items: WordOrder[] }
  | { kind: "quiz"; items: QuizItem[] };

const RULES: Record<string, string> = {
  "Matching pairs": "Match each word with its meaning. The first pair to finish wins.",
  "Build the sentence": "Put the words in the right order. One point for each correct sentence.",
  "Guess the word": "The leader reads the meaning, the teams guess the word. One point for each word.",
  "Grammar challenge": "Choose the form that fits the sentence and say why. One point for the answer, one for the reason.",
  "Quiz for two teams": "Two teams answer in turn. One point for each correct answer.",
};
const ROUNDS = 5;

/** Statements as questions with two options, so a quiz can mix them with words. */
const asChoice = ({ statement, isTrue, why }: { statement: string; isTrue: boolean; why: string }): Choice => ({
  question: `True or false? ${statement}`,
  correct: isTrue ? "True" : "False",
  wrong: [isTrue ? "False" : "True"],
  why,
});

export const game: Tool = {
  id: "game",
  options: [{ key: "type", type: "select", label: "Game", initial: GAME_TYPES[0], choices: GAME_TYPES }],
  async compose(request, ask, show) {
    const { topic, options } = request;
    const rules = RULES[options.type];
    const system = systemPrompt(request);

    if (options.type === "Matching pairs") return { rules, pairs: pairsFromWords((await topicWords(request, 6, ask)).slice(0, 6)) };

    if (options.type === "Build the sentence") {
      const { sentences } = await ask<{ sentences: string[] }>({
        system,
        prompt: `Write seven correct sentences about “${topic}”, each with 6–10 words. Use different grammar in each one.`,
        schema: object({ sentences: list(text, 7) }),
        maxTokens: 220,
      });
      const good = sentences.filter((s) => wordCount(s) >= 5 && wordCount(s) <= 12 && checkText(s).issues.length === 0);
      if (good.length < 3) throw new Error("Too few sentences passed the checks");
      return { rules, sentences: good.slice(0, ROUNDS) };
    }

    if (options.type === "Grammar challenge") {
      // Two rules in one game. Which two depends on the topic, so different lessons get different games.
      const [first, second] = stableShuffle(
        GRAMMAR_TOPICS.filter((rule) => !/article/i.test(rule)),
        topic,
      );
      const one = (await grammarQuestions(first, topic, system, ask)).slice(0, 3);
      show({ rules, rounds: one });
      const two = (await grammarQuestions(second, topic, system, ask)).slice(0, 3);
      return { rules, rounds: [...one, ...two, ...EXERCISE_POOL.choice].slice(0, 6) };
    }

    const words = await topicWords(request, ROUNDS, ask);
    if (options.type === "Guess the word") {
      return { rules, rounds: choicesFromWords(words, words.slice(0, ROUNDS), "word") };
    }
    const fromWords = choicesFromWords(words, words.slice(0, 3));
    show({ rules, rounds: fromWords });
    const { facts } = await ask<{ facts: { fact: string; mistake: string }[] }>({
      system,
      prompt: factsPrompt(topic, 4),
      schema: factsSchema(4),
      maxTokens: 240,
    });
    return { rules, rounds: [...fromWords, ...(await trueFalseFrom(ask, facts)).slice(0, 3).map(asChoice)] };
  },
  template: ({ options }) => {
    const rules = RULES[options.type];
    if (options.type === "Matching pairs") {
      return {
        rules,
        pairs: ["protect", "discover", "journey", "habit", "reduce", "solution"].map((word) => ({
          word,
          definition: lookUp(word)!.definition,
        })),
      };
    }
    if (options.type === "Build the sentence") {
      return {
        rules,
        sentences: [
          "Our class has made a poster about nature.",
          "If it rains, we will stay at home.",
          "She is the best player in our team.",
          "They were reading when the teacher came in.",
          "How often do you speak English after school?",
        ],
      };
    }
    return {
      rules,
      rounds: [
        {
          question: "It moves around a planet and helps us with weather and maps.",
          correct: "satellite",
          wrong: ["statement", "strategy", "sculpture"],
          why: "Phones and forecasts use satellites.",
        },
        {
          question: "If our team ___ hard, we will win.",
          correct: "works",
          wrong: ["worked", "will work", "working"],
          why: "Present Simple after “if”.",
        },
        {
          question: "Which word is closest to “famous”?",
          correct: "well known",
          wrong: ["unusual", "very old", "friendly"],
          why: "Famous people are known by many.",
        },
        {
          question: "I have known her ___ five years.",
          correct: "for",
          wrong: ["since", "from", "during"],
          why: "“For” goes with a length of time.",
        },
        {
          question: "A person who buys and sells goods.",
          correct: "merchant",
          wrong: ["scholar", "engineer", "artisan"],
          why: "A merchant trades.",
        },
      ],
    };
  },
  toDoc(data, request) {
    const d = obj(data);
    const play = readPlay(data);
    const blocks: Block[] =
      play.kind === "pairs"
        ? [pairsBlock(d.pairs)]
        : play.kind === "order"
          ? play.items.map((item, i): Block => ({
              t: "question",
              n: i + 1,
              prompt: item.words.join("  /  "),
              answer: item.answer,
              lines: 1,
            }))
          : exerciseBlocks({ choice: d.rounds });
    return {
      title: `${request.options.type}: ${request.topic}`,
      meta: classMeta(request),
      blocks: [{ t: "text", text: str(d.rules) }, ...newWordsBlocks(data), ...blocks],
    };
  },
};

export function readPlay(data: unknown): Play {
  const d = obj(data);
  if ("pairs" in d) return { kind: "pairs", pairs: readPairs(d.pairs) };
  if ("sentences" in d)
    return {
      kind: "order",
      items: strings(d.sentences)
        .filter((s) => s.includes(" "))
        .map(scramble),
    };
  return { kind: "quiz", items: readChoices(d.rounds) };
}
