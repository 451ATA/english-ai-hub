import { exerciseBlocks } from "../../ai/exercises.ts";
import type { TextbookData } from "../../ai/textbook.ts";
import { section, stableShuffle, type Block, type LessonDoc } from "../../lib/doc.ts";
import { gapsFromText, wordOrderFromText } from "../../lib/text-tools.ts";

export interface TextbookLesson {
  title: string;
  text: string;
  data: TextbookData;
}

/** The whole lesson as one sheet for printing, Word and the library. */
export function textbookToDoc({ title, text, data }: TextbookLesson, meta: string[]): LessonDoc {
  const { overview, vocabulary, quiz, grammar, speaking, levels } = data;
  const gaps = gapsFromText(text);
  const order = wordOrderFromText(text);

  return {
    title,
    meta,
    blocks: [
      ...(overview?.summary ? [{ t: "text", text: overview.summary } as Block] : []),
      ...section("Lesson goals", { t: "list", items: overview?.objectives ?? [] }),
      ...section("Text", { t: "passage", text }),
      ...section("Words", { t: "words", items: vocabulary?.words ?? [] }),
      ...exerciseBlocks(quiz),
      ...section(
        "Fill in the gaps",
        gaps.length > 0 && {
          t: "text",
          text: `Words: ${stableShuffle(
            gaps.map((g) => g.answer),
            text,
          ).join(", ")}`,
        },
        ...gaps.map((gap, i): Block => ({ t: "question", n: i + 1, prompt: gap.sentence, answer: gap.answer })),
      ),
      ...section(
        "Put the words in order",
        ...order.map((item, i): Block => ({ t: "question", n: i + 1, prompt: item.words.join("  /  "), answer: item.answer, lines: 1 })),
      ),
      ...(grammar?.structure
        ? section(
            "Grammar",
            { t: "rule", title: grammar.structure, formula: grammar.formula, note: grammar.explanation },
            { t: "list", items: grammar.examples },
            ...exerciseBlocks({ choice: grammar.practice }).slice(1),
          )
        : []),
      ...section(
        "Speaking",
        { t: "list", ordered: true, items: speaking?.questions ?? [] },
        { t: "text", text: speaking?.scene ? `Role play. ${speaking.scene} A: ${speaking.roleA} B: ${speaking.roleB}` : "" },
      ),
      ...section("Easier text, A2", { t: "passage", text: levels?.simple ?? "" }),
      ...section("Harder text, B2", { t: "passage", text: levels?.advanced ?? "" }),
    ],
  };
}
