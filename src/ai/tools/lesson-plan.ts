import { arr, obj, section, str, strings, type Block } from "../../lib/doc.ts";
import { integer, list, object, text } from "../../lib/schema.ts";
import { classMeta, oneAnswer, type Tool } from "./types.ts";

const minutes = (value: unknown) => (Number(value) > 0 ? ` (${Number(value)} min)` : "");

/** Five minutes stay for the start and the end. A model adds badly, so the minutes are fitted here. */
export function fitMinutes(plan: Record<string, unknown>, total: number) {
  const parts = [obj(plan.warmUp), ...arr(plan.activities).map(obj)];
  const given = parts.map((p) => Math.max(1, Number(p.minutes) || 10));
  const sum = given.reduce((a, b) => a + b, 0);
  const target = total - 5;
  const fitted = sum > target || sum < target - 5 ? given.map((m) => Math.max(3, Math.round((m * target) / sum))) : given;
  fitted[fitted.length - 1] += Math.min(0, target - fitted.reduce((a, b) => a + b, 0));
  const [warmUp, ...activities] = parts.map((p, i) => ({ ...p, minutes: fitted[i] }));
  return { ...plan, warmUp, activities };
}

export const lessonPlan: Tool = {
  id: "lesson-plan",
  options: [
    {
      key: "duration",
      type: "select",
      label: "Lesson length",
      initial: "45 minutes",
      choices: ["40 minutes", "45 minutes", "60 minutes", "90 minutes"],
    },
    {
      key: "format",
      type: "select",
      label: "Lesson type",
      initial: "Communicative tasks",
      choices: ["Communicative tasks", "Flipped classroom", "Project work", "Exam preparation"],
    },
    {
      key: "objectives",
      type: "text",
      label: "Your objectives (optional)",
      initial: "",
      placeholder: "Students compare two cities using comparatives",
    },
  ],
  compose: oneAnswer(
    () =>
      object({
        title: text,
        objectives: list(text, 3),
        introduction: text,
        warmUp: object({ title: text, minutes: integer, instructions: text }),
        activities: list(object({ title: text, minutes: integer, description: text, teacherTip: text }), 3),
        practice: list(text, 3),
        assessment: text,
        reflection: text,
        homework: text,
      }),
    ({ topic, options }) =>
      [
        `Write a lesson plan on “${topic}”. Length: ${options.duration}. Lesson type: ${options.format}.`,
        options.objectives && `Use these objectives: ${options.objectives}.`,
        "The warm-up takes about 5 minutes. The activities take the rest of the lesson. Say what students do, step by step.",
        "“teacherTip” is one practical tip in one sentence. Keep every description under 35 words and everything else under 20.",
      ]
        .filter(Boolean)
        .join(" "),
    1000,
    (data, { options }) => fitMinutes(data, parseInt(options.duration, 10) || 45),
  ),
  template: ({ topic, options, level }) => ({
    title: topic,
    objectives: options.objectives
      ? options.objectives
          .split(/\n|;/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 3)
      : [
          `Use 8–10 new words about ${topic} in speech and writing.`,
          "Use the target grammar correctly in guided tasks.",
          `Share and compare ideas about ${topic} in a group.`,
        ],
    introduction: `Show one picture connected with ${topic}. Ask what students already know and say what they will be able to do by the end of the lesson.`,
    warmUp: {
      title: "Three headlines",
      minutes: 6,
      instructions: `Write three short headlines about ${topic} on the board. In pairs, students predict five English words they expect to meet.`,
    },
    activities: [
      {
        title: "Meet the new words",
        minutes: 12,
        description: `Students read a short ${level} text about ${topic}, underline unknown words and guess the meaning from the sentence.`,
        teacherTip: "Let pairs guess before you give the definition.",
      },
      {
        title: "Work with the structure",
        minutes: 14,
        description: `Show the target structure in two sentences from the text. Groups fill in a table with causes, solutions or opinions about ${topic}.`,
        teacherTip: "Put sentence starters on the board for quieter students.",
      },
      {
        title: "Short interviews",
        minutes: 8,
        description: "Students interview a partner for three minutes, then report one interesting answer to the class.",
        teacherTip: "Note common mistakes and correct them together at the end.",
      },
    ],
    practice: [
      "Complete five sentences with the new words.",
      "Ask a partner three questions and write down the answers.",
      "Write a summary of the lesson in 4–6 sentences.",
    ],
    assessment: "Exit check: three quick questions on the new words and the structure. Partners check each other.",
    reflection: "Students name three new words, two ideas and one question they still have.",
    homework: `Write a short paragraph about ${topic} in your town. Use five words from the lesson.`,
  }),
  toDoc(data, request) {
    const d = obj(data);
    const warmUp = obj(d.warmUp);
    return {
      title: str(d.title) || request.topic,
      meta: classMeta(request, request.options.duration, request.options.format),
      blocks: [
        ...section("Objectives", { t: "list", items: strings(d.objectives) }),
        ...section("Introduction", { t: "text", text: str(d.introduction) }),
        ...section(`Warm-up${minutes(warmUp.minutes)}`, {
          t: "text",
          text: [str(warmUp.title), str(warmUp.instructions)].filter(Boolean).join(". "),
        }),
        ...arr(d.activities)
          .map(obj)
          .flatMap((a): Block[] =>
            section(
              `${str(a.title)}${minutes(a.minutes)}`,
              { t: "text", text: str(a.description) },
              { t: "note", text: str(a.teacherTip) },
            ),
          ),
        ...section("Practice", { t: "list", ordered: true, items: strings(d.practice) }),
        ...section("Assessment", { t: "text", text: str(d.assessment) }),
        ...section("Reflection", { t: "text", text: str(d.reflection) }),
        ...section("Homework", { t: "text", text: str(d.homework) }),
      ],
    };
  },
};
