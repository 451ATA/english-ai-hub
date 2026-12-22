/**
 * Exercise formats shared by worksheets, tests, readings, games and the textbook.
 * The right answer and the wrong ones are kept apart and mixed here,
 * so a question can never end up without a correct option.
 */
import { arr, letter, obj, section, stableShuffle, str, strings, type Block } from "../lib/doc.ts";
import { list, object, text } from "../lib/schema.ts";

export interface QuizItem {
  prompt: string;
  options: string[];
  answer: string;
  why: string;
}

export type Counts = Partial<Record<"choice" | "trueFalse" | "gap" | "short" | "pairs", number>>;

export const choiceSchema = object({ question: text, correct: text, wrong: list(text, 3), why: text });
export const shortSchema = object({ question: text, sampleAnswer: text });

export function readChoice(value: unknown): QuizItem {
  const q = obj(value);
  const answer = str(q.correct);
  const wrong = strings(q.wrong).filter((w) => w.toLowerCase() !== answer.toLowerCase());
  return {
    prompt: str(q.question),
    options: answer ? stableShuffle([answer, ...new Set(wrong)], str(q.question)) : [],
    answer,
    why: str(q.why),
  };
}

export const readChoices = (value: unknown): QuizItem[] =>
  arr(value)
    .map(readChoice)
    .filter((q) => q.prompt && q.options.length > 1);

export const readTrueFalse = (value: unknown): QuizItem[] =>
  arr(value)
    .map(obj)
    .filter((q) => str(q.statement) && typeof q.isTrue === "boolean")
    .map((q) => ({ prompt: str(q.statement), options: ["True", "False"], answer: q.isTrue ? "True" : "False", why: str(q.why) }));

/** Turn { choice, gap, trueFalse, short, pairs } into blocks with running numbers. */
export function exerciseBlocks(data: unknown, points?: (count: number, kind: string) => string): Block[] {
  const source = obj(data);
  let n = 0;
  const heading = (title: string, count: number, kind: string) => (points ? `${title} (${points(count, kind)})` : title);

  const choice = readChoices(source.choice).map((q): Block => ({
    t: "question",
    n: ++n,
    prompt: q.prompt,
    options: q.options,
    answer: `${letter(q.options.indexOf(q.answer))}) ${q.answer}`,
    why: q.why,
  }));
  const trueFalse = readTrueFalse(source.trueFalse).map((q): Block => ({
    t: "question",
    n: ++n,
    prompt: q.prompt,
    options: q.options,
    answer: q.answer,
    why: q.why,
  }));
  const gaps = arr(source.gap)
    .map(obj)
    .filter((g) => str(g.sentence));
  const gap = gaps.map((g): Block => ({ t: "question", n: ++n, prompt: str(g.sentence), answer: str(g.answer), why: str(g.why) }));
  // The words for the gaps, in another order than the sentences.
  const bank = source.bank
    ? stableShuffle(
        gaps.map((g) => str(g.answer).toLowerCase()),
        gaps.map((g) => str(g.answer)).join(),
      )
    : [];
  const short = arr(source.short)
    .map(obj)
    .filter((q) => str(q.question))
    .map((q): Block => ({ t: "question", n: ++n, prompt: str(q.question), answer: str(q.sampleAnswer), lines: 2 }));
  const pairs = pairsBlock(source.pairs);

  return [
    ...section(heading("Choose the correct answer", choice.length, "choice"), ...choice),
    ...section(heading("True or false?", trueFalse.length, "trueFalse"), ...trueFalse),
    ...section(heading("Fill in the gaps", gap.length, "gap"), bank.length > 0 && { t: "text", text: `Words: ${bank.join(", ")}` }, ...gap),
    ...section(heading("Match the words with their meanings", arr(source.pairs).length, "pairs"), pairs),
    ...section(heading("Answer in one or two sentences", short.length, "short"), ...short),
  ];
}

/** While a model is choosing words, the page shows them. When they have become exercises, the list is gone. */
export function newWordsBlocks(data: unknown): Block[] {
  const items = arr(obj(data).words)
    .map(obj)
    .filter((w) => str(w.word))
    .map((w) => ({ word: str(w.word), definition: str(w.meaning), example: str(w.example) }));
  return section("Choosing words for the exercises", { t: "words", items });
}

export const readPairs = (value: unknown) =>
  arr(value)
    .map(obj)
    .map((p) => ({ word: str(p.word), definition: str(p.definition) }))
    .filter((p) => p.word && p.definition);

export function pairsBlock(value: unknown): Block {
  const pairs = readPairs(value);
  const right = stableShuffle(
    pairs.map((p) => p.definition),
    pairs.map((p) => p.word).join(),
  );
  return {
    t: "pairs",
    left: pairs.map((p) => p.word),
    right,
    key: pairs.map((p, i) => `${i + 1}–${letter(right.indexOf(p.definition))}`).join(", "),
  };
}
