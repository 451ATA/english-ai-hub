import assert from "node:assert/strict";
import { test } from "node:test";
import { exerciseBlocks, readChoice } from "../src/ai/exercises.ts";
import { exerciseSet } from "../src/ai/exercise-set.ts";
import { questionsFrom } from "../src/ai/grammar-questions.ts";
import { choicesFromWords, gapsFromWords, goodWords, proofOf, sureChoices, trueFalseFrom, type KitWord } from "../src/ai/kit.ts";
import { builtinSpeaking, changesOf, checkWriting, composeWriting, correctedSoFar, safeCorrection } from "../src/ai/student.ts";
import { readSection, SECTIONS, TEXTBOOK } from "../src/ai/textbook.ts";
import { GAME_TYPES } from "../src/ai/tools/game.ts";
import { GRAMMAR_TOPICS } from "../src/ai/tools/grammar.ts";
import { initialOptions, TOOLS } from "../src/ai/tools/index.ts";
import { fitMinutes } from "../src/ai/tools/lesson-plan.ts";
import type { Tool, ToolRequest } from "../src/ai/tools/types.ts";
import { EXERCISE_TYPES } from "../src/ai/tools/worksheet.ts";
import { GRAMMAR_POINTS, grammarInText } from "../src/content/grammar-points.ts";
import { docToText } from "../src/lib/doc.ts";
import { checkText } from "../src/lib/grammar-rules.ts";
import { parsePartialJson } from "../src/lib/partial-json.ts";
import { list, object, text, type JsonSchema } from "../src/lib/schema.ts";
import { compactGrammar, describeShape } from "../src/server/ai/compact-grammar.ts";
import type { Ask } from "../src/server/ai/types.ts";

const variants: Record<string, { key: string; values: string[] }> = {
  worksheet: { key: "type", values: EXERCISE_TYPES },
  game: { key: "type", values: GAME_TYPES },
  grammar: { key: "rule", values: GRAMMAR_TOPICS },
};

const requests = (tool: Tool): ToolRequest[] => {
  const base = { grade: 8, level: "B1", topic: "Smart cities" } as const;
  const variant = variants[tool.id];
  return (variant?.values ?? [""]).map((value) => ({
    ...base,
    options: { ...initialOptions(tool), ...(variant ? { [variant.key]: value } : {}) },
  }));
};

for (const tool of TOOLS) {
  test(`${tool.id}: every template makes a full document`, () => {
    for (const request of requests(tool)) {
      const doc = tool.toDoc(tool.template(request), request);
      assert.ok(doc.title && doc.blocks.length >= 2);
      assert.doesNotMatch(docToText(doc), /undefined|NaN|\[object/);
    }
  });

  test(`${tool.id}: the document can be drawn at any moment of writing`, () => {
    const request = requests(tool)[0];
    const json = JSON.stringify({ ...(tool.template(request) as object), words: WORDS });
    for (let i = 0; i < json.length; i += 7) {
      const doc = tool.toDoc(parsePartialJson(json.slice(0, i)), request);
      assert.doesNotMatch(docToText(doc), /undefined|NaN|\[object/);
    }
  });
}

/* ---------- Exercises built by code ---------- */

const WORDS: KitWord[] = [
  { word: "Habit", meaning: "Something you do often.", example: "Reading before bed is a good habit." },
  { word: "a vitamin", meaning: "a substance in food that keeps you healthy", example: "Oranges have a lot of vitamins." },
  { word: "sleep", meaning: "to rest with your eyes closed", example: "Children sleep nine hours a night." },
  { word: "exercise", meaning: "movement that makes your body strong", example: "Exercise is good for the heart." },
  { word: "snack", meaning: "a small meal between big ones", example: "An apple is a healthy snack." },
  { word: "energy", meaning: "the energy to do things", example: "Breakfast gives you energy." }, // explains itself with itself
  { word: "diet", meaning: "the food that a person usually eats", example: "Fish is part of the menu." }, // not in its example
];

test("words that give themselves away or miss their example are dropped", () => {
  const good = goodWords(WORDS);
  assert.deepEqual(
    good.map((w) => w.word),
    ["habit", "vitamin", "sleep", "exercise", "snack"],
  );
  assert.equal(good[0].meaning, "something you do often");
});

test("questions from words have one right answer and three others", () => {
  const good = goodWords(WORDS);
  for (const item of choicesFromWords(good, good)) {
    assert.equal(new Set([item.correct, ...item.wrong]).size, 4);
    const [own] = good.filter((w) => [w.word, w.meaning].includes(item.correct));
    assert.ok(item.question.includes(own.word) || item.question.includes(own.meaning));
  }
  for (const gap of gapsFromWords(good)) assert.equal(gap.sentence.split("___").length, 2);
  assert.equal(gapsFromWords(good)[1].answer, "vitamins");
});

/** A model that gives prepared answers. */
const scripted =
  (answer: (prompt: string) => unknown): Ask =>
  async (request) =>
    answer(request.prompt) as never;

test("a statement stays only if the model agrees with it the second time", async () => {
  const facts = [
    { fact: "The Moon goes around the Earth.", mistake: "The Earth goes around the Moon." },
    { fact: "My town is small.", mistake: "My town is big." },
    { fact: "Ice is cold.", mistake: "Ice is hot." },
    { fact: "Whales are fish.", mistake: "Whales are birds." },
  ];
  const kept = await trueFalseFrom(
    scripted((p) => ({ answer: /cold|birds|The Moon goes/.test(p) ? "true" : "false" })),
    facts,
  );
  assert.deepEqual(
    kept.map((k) => [k.statement, k.isTrue]),
    [
      ["The Earth goes around the Moon.", false],
      ["Ice is cold.", true],
    ],
  );
});

test("a question that the model cannot solve again is dropped", async () => {
  const items = [
    { question: "What colour is snow?", correct: "white", wrong: ["black", "red", "green"], why: "" },
    { question: "How many legs has a cat?", correct: "five", wrong: ["four", "two", "six"], why: "" },
  ];
  const solve = scripted((p) => ({ answer: p.split("\n").find((line) => /white|four/.test(line))![0] }));
  assert.deepEqual(
    (await sureChoices(solve, items)).map((i) => i.correct),
    ["white"],
  );
});

test("the proof of an answer must be in the text", () => {
  const sentences = ["Honey bees live in groups called colonies.", "They collect nectar from flowers."];
  assert.equal(proofOf(sentences, 1, "colonies"), sentences[0]);
  assert.equal(proofOf(sentences, 1, "nectar from flowers"), sentences[1]);
  assert.equal(proofOf(sentences, 1, "in the ocean"), null);
});

test("a mixed worksheet has the promised number of tasks", async () => {
  const request = requests(TOOLS.find((t) => t.id === "worksheet")!)[5];
  const ask = scripted((p) =>
    p.includes("useful English words")
      ? { words: WORDS }
      : p.includes("facts")
        ? { facts: [{ fact: "Ice is cold.", mistake: "Ice is hot." }] }
        : p.includes("open questions")
          ? { short: [{ question: "What do you eat?", sampleAnswer: "I eat fruit." }] }
          : { answer: p.includes("hot") ? "false" : "true" },
  );
  const set = (await exerciseSet(request, { choice: 3, gap: 1, trueFalse: 1, short: 1 }, ask, () => {})) as Record<string, unknown[]>;
  assert.deepEqual([set.choice.length, set.gap.length, set.trueFalse.length, set.short.length], [3, 1, 1, 1]);
});

/* ---------- Grammar questions ---------- */

const SENTENCES: Record<string, [string, string][]> = {
  "Present Perfect and Past Simple": [
    ["We have lived here since 2015.", "have lived"],
    ["The city opened a new park last week.", "opened"],
    ["My friend wrote a letter two days ago.", "wrote"],
  ],
  Conditionals: [
    ["If she works hard, she will pass the exam.", "works"],
    ["If I had more time, I would read more.", "would read"],
  ],
  "Passive Voice": [["The bridge was built in 1990.", "was built"]],
  "Comparatives and superlatives": [
    ["The train is faster than the bus.", "faster"],
    ["This is the most interesting museum in the city.", "the most interesting"],
  ],
  Articles: [
    ["My aunt is an engineer.", "an"],
    ["The sun is very bright today.", "The"],
  ],
  Prepositions: [
    ["She is interested in old films.", "in"],
    ["We play football on Saturdays.", "on"],
  ],
  "Modal verbs: must, should, can": [["You should drink more water.", "should drink"]],
  "Reported speech": [
    ["He told me that he was tired.", "told"],
    ["Dana said that she was busy.", "said"],
  ],
  "Present Simple and Present Continuous": [
    ["She is reading a book now.", "is reading"],
    ["He usually walks to school.", "walks"],
  ],
};

test("each rule finds its form in a sentence, and no wrong option repeats the right one", () => {
  for (const [rule, cases] of Object.entries(SENTENCES)) {
    for (const [sentence, form] of cases) {
      const [question] = questionsFrom(rule, [sentence]);
      assert.ok(question, `${rule}: ${sentence}`);
      assert.equal(question.correct, form);
      assert.equal(question.question.replace("___", form), sentence);
      assert.ok(question.wrong.length >= 2 && !question.wrong.includes(form), sentence);
    }
  }
});

test("an option that could also be right in the sentence is never offered", () => {
  const options = (rule: string, sentence: string) => questionsFrom(rule, [sentence])[0]?.wrong ?? [];
  const open = options("Passive Voice", "New technologies are developed for space.");
  assert.ok(!open.includes("are developing") && !open.includes("developed"), open.join());
  assert.ok(options("Passive Voice", "The bridge was built by local people.").includes("built"));
  assert.deepEqual(options("Passive Voice", "The spacecraft is repaired regularly."), []);
  assert.ok(!options("Present Perfect and Past Simple", "We have watched dolphins for hours.").includes("are watching"));
  assert.deepEqual(options("Articles", "The first lesson is about animals."), []);
});

test("sentences with mistakes or without the form make no question", () => {
  assert.deepEqual(questionsFrom("Passive Voice", ["The lion is a powerful animal.", "Birds are singing."]), []);
  assert.deepEqual(questionsFrom("Modal verbs: must, should, can", ["You must to go home now."]), []);
  assert.deepEqual(questionsFrom("Present Perfect and Past Simple", ["A dog played with the ball ago."]), []);
});

test("the handwritten rules are correct English and find themselves in a text", () => {
  for (const point of GRAMMAR_POINTS) {
    for (const { question, correct, wrong } of point.exercises) {
      assert.equal(new Set([correct, ...wrong]).size, 4, question);
      if (!/article/i.test(correct)) assert.deepEqual(checkText(question.replace("___", correct)).issues, [], question);
    }
    for (const { right } of point.mistakes) assert.deepEqual(checkText(right).issues, [], right);
    assert.ok(
      point.examples.some((e) => point.inText.test(e.sentence)),
      point.title,
    );
  }
  assert.equal(grammarInText(["The bridge was built in 1990.", "It is used by many people."]).point.title, "Passive Voice");
});

/* ---------- Writing ---------- */

test("a rewritten sentence is replaced by the careful correction, the others stay", () => {
  const source = "I am agree with my teacher. My brother like tea.";
  assert.equal(
    safeCorrection(source, "Education is the key to a happy and successful life for everyone. My brother likes tea."),
    "I agree with my teacher. My brother likes tea.",
  );
  assert.equal(safeCorrection(source, "Something else entirely."), "I agree with my teacher. My brother likes tea.");
});

test("changes are named with their neighbours, and known ones get a reason from the rules", () => {
  const changes = changesOf(
    "My mother works like a doctor. He go home. I was first time there.",
    "My mother works as a doctor. He goes home. I was there for the first time.",
  );
  assert.deepEqual([changes[0].original, changes[0].suggestion], ["like", "as"]);
  assert.match(changes[1].reason, /-s/);
  const [added] = changesOf("It very beautiful.", "It is very beautiful.");
  assert.deepEqual([added.original, added.suggestion], ["It very", "It is very"]);
  assert.deepEqual(changesOf("Same text.", "Same text."), []);
});

test("while the model writes, finished sentences are its own and the rest comes from the rules", () => {
  const source = "I has a dog. He like meat. She go home.";
  assert.equal(correctedSoFar(source, "I have a dog. He li"), "I have a dog. He likes meat. She goes home.");
  assert.equal(correctedSoFar(source, ""), checkText(source).corrected);
});

test("writing: marks are shown before the reasons, and a reason stays with its change", async () => {
  const shown: unknown[] = [];
  const result = await composeWriting(
    "My mother works like a doctor. He go home.",
    "B1",
    scripted((p) =>
      p.startsWith("Student's text")
        ? { corrected: "My mother works as a doctor. He goes home." }
        : { reason1: "1. Use “as” for a job.", good: "Clear.", advice: "Write more." },
    ),
    (d) => shown.push(d),
  );
  assert.equal(shown.length, 1);
  assert.equal(result.issues.find((i) => i.suggestion === "as")?.reason, "Use “as” for a job.");
  assert.equal(result.advice, "Write more.");
});

/* ---------- The rest ---------- */

test("the right answer is always among the options", () => {
  const item = readChoice({ question: "Q?", correct: "yes", wrong: ["Yes", "no", "no", "maybe"], why: "" });
  assert.deepEqual([...item.options].sort(), ["maybe", "no", "yes"]);
  const [, block] = exerciseBlocks({ choice: [{ question: "Q?", correct: "yes", wrong: ["no", "maybe"] }] });
  assert.ok(block.t === "question" && block.answer.endsWith(") yes"));
});

test("the minutes of a lesson plan fit the lesson", () => {
  const total = (plan: ReturnType<typeof fitMinutes>) => [plan.warmUp, ...plan.activities].reduce((sum, p) => sum + p.minutes, 0);
  const plan = (warmUp: number, ...rest: number[]) => ({ warmUp: { minutes: warmUp }, activities: rest.map((minutes) => ({ minutes })) });
  for (const [length, p] of [
    [45, plan(10, 20, 20, 20)],
    [90, plan(5, 10, 10, 10)],
    [40, plan(0, 0, 0, 0)],
  ] as const) {
    assert.ok(Math.abs(total(fitMinutes(p, length)) - (length - 5)) <= 5, `${length}: ${total(fitMinutes(p, length))}`);
    assert.ok(total(fitMinutes(p, length)) <= length - 5);
  }
  assert.equal(total(fitMinutes(plan(5, 12, 14, 8), 45)), 39);
});

test("built-in partner corrects and asks something new each time", () => {
  const a = builtinSpeaking("I am agree with you about phones", "Technology", 1);
  const b = builtinSpeaking("I am agree with you about phones", "Technology", 2);
  assert.match(a.corrected, /^I agree/);
  assert.notEqual(a.reply, b.reply);
  assert.ok(checkWriting("It is very very good. It is very nice.").advice);
});

const SOURCE =
  "Modern cities combine solar rooftops and gardens. Engineers monitor air quality in schools.\n\nCitizens must recycle materials and conserve water.";

test("textbook sections work without a model where possible", () => {
  for (const id of SECTIONS) {
    const section = TEXTBOOK[id];
    if (section.builtin) assert.ok(readSection(id, section.builtin(SOURCE)));
    assert.ok(readSection(id, undefined));
    assert.ok(section.builtin || section.compose, id);
  }
});

test("translations come only from the checked dictionary and made-up words are dropped", async () => {
  const model = scripted(() => ({
    words: [
      { word: "recycle", partOfSpeech: "verb", definition: "use again" },
      { word: "dragon", partOfSpeech: "noun", definition: "a monster" },
      { word: "gardens", partOfSpeech: "noun", definition: "places with plants" },
    ],
  }));
  const { words } = (await TEXTBOOK.vocabulary.compose!(SOURCE, "", model, () => {})) as {
    words: { word: string; kz?: string; kzChecked?: boolean }[];
  };
  assert.equal(words[0].kz, "қайта өңдеу");
  assert.ok(!words.some((w) => w.word === "dragon"));
  assert.equal(words.find((w) => w.word === "gardens")?.kz, undefined);
});

test("the engine accepts the compact grammar", async (t) => {
  let llama;
  try {
    const { getLlama, LlamaLogLevel } = await import("node-llama-cpp");
    llama = await getLlama({ gpu: false, build: "never", logLevel: LlamaLogLevel.error });
  } catch {
    return t.skip("node-llama-cpp is not installed");
  }
  const schemas: JsonSchema[] = [
    object({ answer: { enum: ["true", "false"] } }),
    object({ words: list(object({ word: text, n: { type: "integer" }, ok: { type: "boolean" } }), 2, 3), rest: list(text, 0, 2) }),
  ];
  for (const schema of schemas) assert.ok(await llama.createGrammar({ grammar: compactGrammar(schema) }));
  assert.equal(
    describeShape(schemas[1]),
    '{"words": [{"word": string, "n": integer, "ok": boolean}, …] (2–3 items), "rest": [string, …] (0–2 items)}',
  );
  await llama.dispose();
});
