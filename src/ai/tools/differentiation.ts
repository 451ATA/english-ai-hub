import { arr, obj, section, str, type Block } from "../../lib/doc.ts";
import { list, object, text } from "../../lib/schema.ts";
import { gapsFromText } from "../../lib/text-tools.ts";
import { oneAnswer, type Tool } from "./types.ts";

const TIERS = [
  ["beginner", "Level 1: beginner", "A1–A2"],
  ["intermediate", "Level 2: intermediate", "B1"],
  ["advanced", "Level 3: advanced", "B2"],
] as const;

const tierSchema = object({ focus: text, passage: text, tasks: list(object({ prompt: text, answer: text }), 2) });
const INSTRUCTIONS: Record<string, string> = {
  beginner: "Read the text and complete the sentences.",
  intermediate: "Read the text and answer in full sentences.",
  advanced: "Read the text and write a short argument with reasons.",
};

export const differentiation: Tool = {
  id: "differentiation",
  options: [],
  compose: oneAnswer(
    () => object({ beginner: object({ focus: text, passage: text }), intermediate: tierSchema, advanced: tierSchema }),
    ({ topic }) =>
      [
        `Write the same material on “${topic}” for three groups in one class.`,
        "beginner: a passage of 4 very short sentences (A1–A2). intermediate: a passage of 4–5 sentences (B1). advanced: a passage of 4–5 complex sentences (B2).",
        "“focus” names the skill in a few words. The intermediate tasks are two questions that can be answered from the passage. The advanced tasks are two questions for an opinion with reasons. “answer” is a sample answer of one sentence.",
      ].join(" "),
    900,
    (data) =>
      Object.fromEntries(
        TIERS.map(([key]) => {
          const tier = obj(data[key]);
          // The tasks for beginners are made from the text itself, so the answers are always right.
          const tasks =
            key === "beginner" ? gapsFromText(str(tier.passage), 3).map((g) => ({ prompt: g.sentence, answer: g.answer })) : tier.tasks;
          return [key, { ...tier, instructions: INSTRUCTIONS[key], tasks }];
        }),
      ),
  ),
  template: ({ topic }) => ({
    beginner: {
      focus: "Key words and simple facts",
      instructions: "Read the text and complete the sentences.",
      passage: `Our topic today is ${topic}. We talk about it at school and at home. Small actions can help. Everyone can do something.`,
      tasks: [
        { prompt: "Small ___ can help. (actions / animals)", answer: "actions" },
        { prompt: "Write one thing you can do: I can ___.", answer: "Any correct sentence with “can”." },
      ],
    },
    intermediate: {
      focus: "Cause and result, modal verbs",
      instructions: "Read the text and answer in full sentences. Use “because” or “so”.",
      passage: `Many people have different opinions about ${topic}. Schools can play an important role because students share new ideas with their families. When a class works on one project together, the result is usually better.`,
      tasks: [
        { prompt: "Why can schools play an important role?", answer: "Because students share new ideas with their families." },
        { prompt: "What should your class do first, and why?", answer: "A suggestion with “should” and a reason." },
      ],
    },
    advanced: {
      focus: "Argument and evaluation",
      instructions: "Read the text and write a short argument with evidence.",
      passage: `Progress in ${topic} rarely comes from single actions alone. Individual habits matter, yet they have a lasting effect only when they are supported by clear rules and reliable information. Weighing both sides is therefore more useful than looking for one simple answer.`,
      tasks: [
        {
          prompt: "Compare the role of personal habits and clear rules in two sentences.",
          answer: "Habits start a change, whereas rules make it last.",
        },
        {
          prompt: "Suggest one project for your school and explain how you would measure the result.",
          answer: "A realistic project with a number or a fact to check.",
        },
      ],
    },
  }),
  toDoc(data, request) {
    const d = obj(data);
    return {
      title: `${request.topic}: three levels`,
      meta: [`Grade ${request.grade}`, "A1–B2"],
      blocks: TIERS.flatMap(([key, name, cefr]) => {
        const tier = obj(d[key]);
        return section(
          `${name}, ${cefr}`,
          { t: "note", text: str(tier.focus) },
          { t: "text", text: str(tier.instructions) },
          { t: "passage", text: str(tier.passage) },
          ...arr(tier.tasks)
            .map(obj)
            .map((task, i): Block => ({ t: "question", n: i + 1, prompt: str(task.prompt), answer: str(task.answer), lines: 1 })),
        );
      }),
    };
  },
};
