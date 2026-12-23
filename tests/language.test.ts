import assert from "node:assert/strict";
import { test } from "node:test";
import { countCorrections, diffWords, sameWords, withMarks } from "../src/lib/diff.ts";
import { checkText } from "../src/lib/grammar-rules.ts";
import { parsePartialJson } from "../src/lib/partial-json.ts";
import { gapsFromText, lemma, sameAnswer, scramble, splitSentences, wordsFromText } from "../src/lib/text-tools.ts";

const fixes: [string, string][] = [
  ["I am agree with you.", "I agree with you."],
  ["I am not agree.", "I don't agree."],
  ["She is agree with me.", "She agrees with me."],
  ["I have 14 years old.", "I am 14 years old."],
  ["He go to school every day.", "He goes to school every day."],
  ["My brother like football.", "My brother likes football."],
  ["Yesterday I go to the park.", "Yesterday I went to the park."],
  ["Last summer we visit Almaty.", "Last summer we visited Almaty."],
  ["She didn't went home.", "She didn't go home."],
  ["He don't like tea.", "He doesn't like tea."],
  ["She doesn't likes tea.", "She doesn't like tea."],
  ["If it will rain, we stay at home.", "If it rains, we stay at home."],
  ["I can to swim.", "I can swim."],
  ["This book is more better.", "This book is better."],
  ["I learn English since five years.", "I learn English for five years."],
  ["I very like music.", "I really like music."],
  ["There is many books here.", "There are many books here."],
  ["I am student.", "I am a student."],
  ["She is engineer.", "She is an engineer."],
  ["He gave me a apple and an book.", "He gave me an apple and a book."],
  ["I listen music in Monday.", "I listen to music on Monday."],
  ["It depends from the weather.", "It depends on the weather."],
  ["We discussed about the film.", "We discussed the film."],
  ["I made my homework.", "I did my homework."],
  ["Teh enviroment is important.", "The environment is important."],
  ["i speak english and kazakh", "I speak English and Kazakh."],
  ["I enjoy to read books.", "I enjoy reading books."],
  ["We was late.", "We were late."],
  ["He gave me informations.", "He gave me information."],
  ["i dont know", "I don't know."],
];

for (const [wrong, right] of fixes) {
  test(`fixes: ${wrong}`, () => assert.equal(checkText(wrong).corrected, right));
}

const correct = [
  "Does she go to school every day?",
  "Let it go.",
  "He can swim and she can read.",
  "My brother and I like football.",
  "I have 14 years of experience.",
  "She made him do his homework.",
  "The university is an hour from here.",
  "He has lived here since 2019.",
  "We are good at maths.",
  "My friend and she are in the same class.",
  "It makes me happy when they come home.",
  "Did he go home yesterday?",
  "If he comes, we will start.",
  "I read a book yesterday.",
  "He said that that was a useful idea.",
  "They didn't finish the work.",
  "People are different.",
  "She helped her mother cook dinner last night.",
  "We went to the park two days ago and it was fun.",
  "I'm a teacher and he's an engineer.",
  "Cities of the future will be green, i.e. clean and quiet.",
  "Make it work, please.",
  "I met him yesterday and he is nice.",
  "I think he came yesterday.",
  "I don't know if he will come.",
  "Many work in the city centre.",
  "What does he do after school?",
  "Does my brother like football?",
  "I have 10 years experience in teaching.",
  "It is very very cold today.",
];

for (const sentence of correct) {
  test(`leaves alone: ${sentence}`, () => {
    const result = checkText(sentence);
    assert.equal(result.corrected, sentence);
    assert.deepEqual(result.issues, []);
  });
}

test("a spoken sentence gets marks and capitals, but keeps its own words", () => {
  const cases = [
    ["yes we eat eggs", "Yes, we eat eggs.", "Yes, we eat eggs."],
    ["I go to school yesterday and he like it.", "I went to school yesterday, and he likes it.", "I go to school yesterday, and he like it."],
    [
      "I get up at seven my brother go school then I read",
      "I get up at seven. My brother goes to school. Then I read.",
      "I get up at seven. My brother go school. Then I read.",
    ],
    ["I am agree with my friend.", "I agree with my friend.", "I am agree with my friend."],
    ["Do you like tea.", "Do you like tea?", "Do you like tea?"],
    ["I don't know.", "I don't know.", "I don't know."],
  ];
  for (const [said, corrected, shown] of cases) assert.equal(withMarks(said, corrected), shown);
  assert.ok(sameWords("yes", "Yes,"));
  assert.ok(!sameWords("like", "likes"));
});

test("diff marks only what changed", () => {
  const parts = diffWords("I am agree with you.", "I agree with you.");
  assert.deepEqual(
    parts.filter((p) => p.type !== "same"),
    [{ type: "del", text: "am" }],
  );
  assert.equal(countCorrections(parts), 1);
});

test("diff can rebuild both texts", () => {
  const pairs: [string, string][] = [
    ["Yesterday I go to park with my freind.", "Yesterday I went to the park with my friend."],
    ["He go", "He goes to school"],
    ["the the cat", "the cat"],
    ["", "Hello"],
    ["Same.", "Same."],
  ];
  const squash = (s: string) => s.replace(/\s+/g, "");
  for (const [before, after] of pairs) {
    const parts = diffWords(before, after);
    assert.equal(
      squash(
        parts
          .filter((p) => p.type !== "ins")
          .map((p) => p.text)
          .join(""),
      ),
      squash(before),
    );
    assert.equal(
      squash(
        parts
          .filter((p) => p.type !== "del")
          .map((p) => p.text)
          .join(""),
      ),
      squash(after),
    );
  }
});

test("partial JSON grows without errors", () => {
  const full = JSON.stringify({ title: 'A "quoted" title', list: ["one", "two"], nested: { ok: true, n: 12 } });
  let last: unknown;
  for (let i = 1; i <= full.length; i++) last = parsePartialJson(full.slice(0, i)) ?? last;
  assert.deepEqual(last, JSON.parse(full));
  assert.deepEqual(parsePartialJson('{"title":"Smart ci'), { title: "Smart ci" });
  assert.deepEqual(parsePartialJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.equal(parsePartialJson("no json here"), undefined);
});

const TEXT =
  "Modern cities combine solar rooftops and gardens. Young engineers have begun testing new school buildings.\n\nCitizens must recycle materials and conserve water.";

test("text tools", () => {
  assert.equal(splitSentences(TEXT).length, 3);
  assert.equal(lemma("recycling"), "recycle");
  assert.equal(lemma("cities"), null);
  assert.ok(wordsFromText(TEXT).some((w) => w.word === "combine" && w.kz && w.example?.startsWith("Modern")));
  for (const gap of gapsFromText(TEXT)) assert.equal(gap.sentence.replace("___", gap.answer), gap.full);
  const order = scramble("She is the best player in our team.");
  assert.notEqual(order.words.join(" "), order.answer);
  assert.deepEqual([...order.words].sort(), order.answer.split(" ").sort());
  assert.ok(sameAnswer("  she IS the best player in our team", order.answer));
});
