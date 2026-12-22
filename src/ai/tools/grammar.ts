import { GRAMMAR_POINTS, grammarPoint } from "../../content/grammar-points.ts";
import { arr, obj, section, str, type Block } from "../../lib/doc.ts";
import { exerciseBlocks } from "../exercises.ts";
import { grammarQuestions } from "../grammar-questions.ts";
import { classMeta, systemPrompt, type Tool } from "./types.ts";

export const GRAMMAR_TOPICS = GRAMMAR_POINTS.map((p) => p.title);

/** The rule is written by hand. The model only adds sentences on the topic, and the code makes the questions from them. */
export const grammar: Tool = {
  id: "grammar",
  options: [{ key: "rule", type: "select", label: "Grammar point", initial: GRAMMAR_TOPICS[0], choices: GRAMMAR_TOPICS }],
  async compose(request, ask, show) {
    const point = grammarPoint(request.options.rule);
    show(point);
    const own = await grammarQuestions(point.title, request.topic, systemPrompt(request), ask);
    return { ...point, exercises: [...own, ...point.exercises].slice(0, 6) };
  },
  template: ({ options }) => grammarPoint(options.rule),
  toDoc(data, request) {
    const d = obj(data);
    const names = arr(d.formNames).map(str);
    return {
      title: request.options.rule,
      meta: classMeta(request),
      blocks: [
        { t: "text", text: str(d.overview) },
        ...arr(d.rules)
          .map(obj)
          .map((r): Block => ({ t: "rule", title: str(r.title), formula: str(r.formula), note: str(r.note) })),
        ...section("Examples", {
          t: "table",
          head: ["Sentence", "Why"],
          rows: arr(d.examples)
            .map(obj)
            .map((e) => [str(e.sentence), str(e.explanation)]),
        }),
        ...section("Compare", {
          t: "table",
          head: ["", names[0] || "Form A", names[1] || "Form B"],
          rows: arr(d.comparison)
            .map(obj)
            .map((c) => [str(c.aspect), str(c.formA), str(c.formB)]),
        }),
        ...section(
          "Common mistakes",
          ...arr(d.mistakes)
            .map(obj)
            .map((m): Block => ({ t: "fix", wrong: str(m.wrong), right: str(m.right), why: str(m.why) })),
        ),
        ...exerciseBlocks({ choice: d.exercises }),
      ],
    };
  },
};
