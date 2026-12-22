import assert from "node:assert/strict";
import { test } from "node:test";
import { TEXTBOOK } from "../src/ai/textbook.ts";
import { GRAMMAR_SETS, ORDER_SENTENCES, READINGS } from "../src/content/practice.ts";
import { SAMPLES } from "../src/content/samples.ts";
import { textbookToDoc } from "../src/features/textbook/to-doc.ts";
import { answerKey, docFromUnknown, docToText } from "../src/lib/doc.ts";
import { dictionaries } from "../src/lib/i18n.ts";
import { percent, skillAverage, streak } from "../src/lib/progress.ts";
import { gapsFromText, wordOrderFromText, wordsFromText } from "../src/lib/text-tools.ts";
import type { PracticeResult } from "../src/types/index.ts";

test("ready questions have one right answer and no repeated options", () => {
  for (const item of [...GRAMMAR_SETS, ...READINGS].flatMap((set) => set.items)) {
    assert.equal(item.options.length, 4, item.prompt);
    assert.equal(new Set(item.options).size, 4, item.prompt);
    assert.ok(item.options.includes(item.answer), item.prompt);
  }
  assert.equal(new Set(ORDER_SENTENCES).size, ORDER_SENTENCES.length);
});

test("every sample gives words, gaps and word order without a model", () => {
  for (const { title, text } of SAMPLES) {
    assert.ok(wordsFromText(text).length >= 5, title);
    assert.ok(gapsFromText(text).length >= 3, title);
    const lesson = { title, text, data: { vocabulary: TEXTBOOK.vocabulary.builtin!(text) as never } };
    const doc = textbookToDoc(lesson, ["Grade 8", "B1"]);
    assert.ok(answerKey(doc).length >= gapsFromText(text).length + wordOrderFromText(text).length);
    assert.ok(answerKey(doc).includes("Fill in the gaps:"));
    assert.ok(answerKey(doc).includes("Put the words in order:"));
    assert.doesNotMatch(docToText(doc), /undefined|\[object/);
  }
});

test("a lesson with only a text is still a document", () => {
  const doc = textbookToDoc({ title: "T", text: "One short sentence is here.", data: {} }, []);
  assert.match(docToText(doc), /One short sentence/);
});

test("sheets saved by the first version still open", () => {
  const doc = docFromUnknown("Old", ["Grade 9"], {
    title: "x",
    objectives: ["a", "b"],
    warmUp: { title: "Start", instructions: "Do it" },
    id: "1",
  });
  assert.match(docToText(doc), /OBJECTIVES\n• a\n• b/);
  assert.match(docToText(doc), /Title: Start/);
});

test("progress counts only real days", () => {
  const at = (day: number): PracticeResult => ({
    skill: "grammar",
    label: "",
    score: day * 10,
    at: new Date(2026, 11, day, 12).toISOString(),
  });
  const today = new Date(2026, 11, 8, 9);
  assert.equal(streak([], today), 0);
  assert.equal(streak([at(5), at(6), at(7)], today), 3);
  assert.equal(streak([at(4), at(6), at(8)], today), 1);
  assert.equal(streak([at(5)], today), 0);
  assert.equal(skillAverage([at(1), at(2), at(3), at(4), at(5), at(6)], "grammar"), 40);
  assert.equal(skillAverage([at(1)], "reading"), null);
  assert.equal(percent(0, 0), 0);
});

test("both languages are complete", () => {
  const walk = (a: unknown, b: unknown, path: string) => {
    if (typeof a === "string") return assert.ok(typeof b === "string" && b.trim(), path);
    for (const key of Object.keys(a as object)) walk((a as never)[key], (b as never)[key], `${path}.${key}`);
  };
  walk(dictionaries.en, dictionaries.kz, "kz");
});
