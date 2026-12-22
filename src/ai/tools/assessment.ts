import { arr, obj, section, str, strings } from "../../lib/doc.ts";
import { integer, list, object, text } from "../../lib/schema.ts";
import { classMeta, oneAnswer, type Tool } from "./types.ts";

export const ASSESSED = ["Speaking", "Writing", "Project", "Presentation"];

export const assessment: Tool = {
  id: "assessment",
  options: [{ key: "work", type: "select", label: "What you assess", initial: ASSESSED[0], choices: ASSESSED }],
  compose: oneAnswer(
    () =>
      object({
        objectives: list(text, 3),
        criteria: list(object({ name: text, weight: integer, excellent: text, good: text, developing: text, beginning: text }), 4),
        feedback: list(text, 3),
      }),
    ({ topic, options }) =>
      [
        `Write a rubric to assess student work: ${options.work.toLowerCase()} on “${topic}”.`,
        "Four criteria; the weights add up to 100. Describe each level in one short sentence that a teacher can see or hear.",
        "“feedback” is three sentence starters for a comment to the student.",
      ].join(" "),
    900,
  ),
  template: ({ topic }) => ({
    objectives: [
      `Share clear ideas about ${topic}.`,
      "Use the target words and grammar correctly.",
      "Organise the answer so it is easy to follow.",
    ],
    criteria: [
      {
        name: "Task and ideas",
        weight: 30,
        excellent: "Covers every part with good examples.",
        good: "Covers the main parts with some examples.",
        developing: "Stays on the topic, but examples are few.",
        beginning: "Only partly connected with the task.",
      },
      {
        name: "Vocabulary",
        weight: 25,
        excellent: "Uses many topic words exactly.",
        good: "Uses topic words with small slips.",
        developing: "Repeats simple words.",
        beginning: "Too few words to explain the idea.",
      },
      {
        name: "Grammar",
        weight: 25,
        excellent: "Simple and complex sentences, rare slips.",
        good: "Mistakes do not stop understanding.",
        developing: "Frequent mistakes in longer sentences.",
        beginning: "Mistakes make the meaning unclear.",
      },
      {
        name: "Structure and delivery",
        weight: 20,
        excellent: "Logical order, clear linking words.",
        good: "Clear order, simple linking words.",
        developing: "Ideas sometimes jump.",
        beginning: "No clear order.",
      },
    ],
    feedback: ["You did well when you …", "Next time, try to …", "To practise this, …"],
  }),
  toDoc(data, request) {
    const d = obj(data);
    const criteria = arr(d.criteria)
      .map(obj)
      .filter((c) => str(c.name));
    const total = criteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
    return {
      title: `${request.options.work} rubric: ${request.topic}`,
      meta: classMeta(request, "Name ______________________"),
      blocks: [
        ...section("What we assess", { t: "list", items: strings(d.objectives) }),
        ...section("Criteria", {
          t: "table",
          head: ["Criterion", "Excellent", "Good", "Developing", "Beginning"],
          rows: criteria.map((c) => [
            `${str(c.name)}, ${total ? Math.round(((Number(c.weight) || 0) / total) * 100) : 25}%`,
            str(c.excellent),
            str(c.good),
            str(c.developing),
            str(c.beginning),
          ]),
        }),
        ...section("Comment for the student", { t: "list", items: strings(d.feedback) }),
      ],
    };
  },
};
