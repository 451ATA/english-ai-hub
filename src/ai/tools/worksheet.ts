import { EXERCISE_POOL } from "../../content/exercise-pool.ts";
import { obj, str } from "../../lib/doc.ts";
import { exerciseBlocks, newWordsBlocks, type Counts } from "../exercises.ts";
import { exerciseSet } from "../exercise-set.ts";
import { classMeta, type Tool, type ToolRequest } from "./types.ts";

export const EXERCISE_TYPES = ["Multiple choice", "Fill in the gaps", "True or false", "Matching", "Short answers", "Mixed"];

const COUNTS: Record<string, (n: number) => Counts> = {
  "Multiple choice": (n) => ({ choice: n }),
  "Fill in the gaps": (n) => ({ gap: n }),
  "True or false": (n) => ({ trueFalse: n }),
  Matching: (n) => ({ pairs: n }),
  "Short answers": (n) => ({ short: Math.min(n, 5) }),
  Mixed: (n) => {
    const each = Math.max(1, Math.floor(n / 4));
    return { choice: n - each * 3, gap: each, trueFalse: each, short: each };
  },
};

const countsFor = ({ options }: ToolRequest) => {
  const n = Math.min(10, Math.max(4, Number(options.count) || 6));
  return (COUNTS[options.type] ?? COUNTS.Mixed)(n);
};

const DIFFICULTY: Record<string, string> = {
  Easy: "Take common, concrete words.",
  Medium: "",
  Hard: "Take less common words that are worth learning at this level.",
};

const INSTRUCTIONS = "Read each task carefully and check your answers with a partner.";

export const worksheet: Tool = {
  id: "worksheet",
  options: [
    { key: "type", type: "select", label: "Exercise type", initial: "Mixed", choices: EXERCISE_TYPES },
    { key: "count", type: "number", label: "Number of questions", initial: "6", min: 4, max: 10 },
    { key: "difficulty", type: "select", label: "Difficulty", initial: "Medium", choices: ["Easy", "Medium", "Hard"] },
  ],
  compose: async (request, ask, show) => ({
    instructions: INSTRUCTIONS,
    ...(await exerciseSet(request, countsFor(request), ask, show, DIFFICULTY[request.options.difficulty])),
  }),
  template: (request) => ({
    instructions: INSTRUCTIONS,
    ...Object.fromEntries(
      Object.entries(countsFor(request)).map(([key, n]) => [key, EXERCISE_POOL[key as keyof typeof EXERCISE_POOL].slice(0, n)]),
    ),
  }),
  toDoc: (data, request) => ({
    title: `${request.topic}: worksheet`,
    meta: classMeta(request, "Name ______________________"),
    blocks: [{ t: "text", text: str(obj(data).instructions) }, ...newWordsBlocks(data), ...exerciseBlocks(data)],
  }),
};
