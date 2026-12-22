import { EXERCISE_POOL } from "../../content/exercise-pool.ts";
import { arr, obj, type Block } from "../../lib/doc.ts";
import { exerciseSet } from "../exercise-set.ts";
import { exerciseBlocks, newWordsBlocks } from "../exercises.ts";
import { classMeta, type Tool } from "./types.ts";

const TEST_SET = { choice: 4, trueFalse: 3, gap: 3, short: 1 };
const POINTS: Record<string, number> = { choice: 2, trueFalse: 1, gap: 2, short: 5 };
const inWords = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

export const test: Tool = {
  id: "test",
  options: [{ key: "duration", type: "select", label: "Time", initial: "30 minutes", choices: ["20 minutes", "30 minutes", "45 minutes"] }],
  compose: (request, ask, show) => exerciseSet(request, TEST_SET, ask, show),
  template: () => ({
    choice: EXERCISE_POOL.choice.slice(2, 6),
    trueFalse: EXERCISE_POOL.trueFalse.slice(0, 3),
    gap: EXERCISE_POOL.gap.slice(0, 3),
    short: EXERCISE_POOL.short.slice(0, 1),
  }),
  toDoc(data, request) {
    const d = obj(data);
    // Counted from the questions that are really on the sheet.
    const total = Object.entries(POINTS).reduce((sum, [kind, points]) => sum + arr(d[kind]).length * points, 0);
    const from = (share: number) => Math.ceil(total * share);
    return {
      title: `${request.topic}: test`,
      meta: classMeta(request, request.options.duration, ...(total ? [inWords(total)] : [])),
      blocks: [
        ...newWordsBlocks(data),
        ...exerciseBlocks(data, (count, kind) => inWords(count * POINTS[kind])),
        ...(arr(d.short).length
          ? ([
              { t: "heading", text: "Scoring" },
              {
                t: "table",
                head: ["Points", "Result"],
                rows: [
                  [`${from(0.85)}–${total}`, "Excellent: ready to move on"],
                  [`${from(0.65)}–${from(0.85) - 1}`, "Good: review the marked questions"],
                  [`${from(0.4)}–${from(0.65) - 1}`, "Satisfactory: repeat the topic with support"],
                  [`0–${from(0.4) - 1}`, "Teach the topic again"],
                ],
              },
            ] satisfies Block[])
          : []),
      ],
    };
  },
};
