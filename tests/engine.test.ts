/** The road from a request to the answer, with a stand-in for llama.cpp so no model file is needed. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { object, text } from "../src/lib/schema.ts";
import type { Ask } from "../src/server/ai/types.ts";

const calls: { history?: unknown[]; prompt: string; options: Record<string, unknown>; chatWrapper: unknown }[] = [];
let running = 0;
let mostAtOnce = 0;
let mode: "ok" | "crash" | "cut" = "ok";

class FakeSession {
  history: unknown[] | undefined;
  chatWrapper: unknown;
  constructor(options: { chatWrapper: unknown }) {
    this.chatWrapper = options.chatWrapper;
  }
  setChatHistory(history: unknown[]) {
    this.history = history;
  }
  async prompt(full: string, options: Record<string, unknown>) {
    const [prompt] = full.split("\n\nReply with JSON:");
    calls.push({ history: this.history, prompt: full, options, chatWrapper: this.chatWrapper });
    mostAtOnce = Math.max(mostAtOnce, ++running);
    try {
      for (const chunk of ['{"answer":', `"${prompt}`, '"}']) {
        await new Promise((r) => setTimeout(r, 5));
        (options.signal as AbortSignal | undefined)?.throwIfAborted();
        if (mode === "crash") throw new Error("out of memory");
        (options.onTextChunk as (s: string) => void)(chunk);
      }
      return mode === "cut" ? `{"answer":"${prompt}` : `{"answer":"${prompt}"}`;
    } finally {
      running--;
    }
  }
  dispose() {}
}

delete process.env.VERCEL;
for (const key of ["DEEPSEEK_API_KEY", "GEMINI_API_KEY", "OPENAI_API_KEY", "AI_PROVIDER"]) delete process.env[key];
process.env.LOCAL_MODEL_PATH = fileURLToPath(import.meta.url); // Any file that exists.
(globalThis as Record<string, unknown>).__localAi = {
  engine: Promise.resolve({
    module: { LlamaChatSession: FakeSession },
    llama: { createGrammar: async () => ({}) },
    sequence: {},
    chatWrapper: "answers at once",
  }),
  loaded: false,
  error: null,
  queue: Promise.resolve(),
};

const { engineStatus, streamAnswer } = await import("../src/server/ai/index.ts");

type Compose = NonNullable<Parameters<typeof streamAnswer>[0]["compose"]>;
const events = async (response: Response) =>
  (await response.text())
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
const request = (prompt: string, extra: object = {}) => ({
  system: "S",
  prompt,
  schema: object({ answer: text }),
  maxTokens: 10,
  ...extra,
});
const run = (compose: Compose | undefined, builtin: () => unknown = () => null, signal?: AbortSignal) =>
  events(streamAnswer({ compose, builtin, signal }));
const once =
  (prompt: string, extra?: object): Compose =>
  (ask: Ask) =>
    ask(request(prompt, extra));

test("the local model answers first and the text arrives in pieces", async () => {
  assert.equal(engineStatus().kind, "local");
  const got = await run(once("hello"));
  assert.deepEqual(
    got.map((e) => e.t),
    ["start", "part", "delta", "delta", "delta", "done"],
  );
  assert.equal(got[0].kind, "local");
  assert.deepEqual(got.at(-1).data, { answer: "hello" });
  assert.equal(calls[0].chatWrapper, "answers at once");
  assert.match(calls[0].prompt, /Reply with JSON: \{"answer": string\}$/);
});

test("the conversation is passed to the model", async () => {
  await run(
    once("again", {
      history: [
        { role: "assistant", text: "Q" },
        { role: "user", text: "A" },
      ],
    }),
  );
  assert.deepEqual(calls.at(-1)!.history, [
    { type: "system", text: "S" },
    { type: "model", response: ["Q"] },
    { type: "user", text: "A" },
  ]);
});

test("an answer in several steps shows what is ready and hides the checks", async () => {
  const got = await run(async (ask, show) => {
    const first = await ask(request("one"));
    show(first);
    await ask(request("check"), { hidden: true });
    return { ...first, second: (await ask(request("two"))).answer };
  });
  assert.deepEqual(
    got.map((e) => e.t),
    ["start", "part", "delta", "delta", "delta", "base", "part", "delta", "delta", "delta", "done"],
  );
  assert.deepEqual(got.find((e) => e.t === "base").data, { answer: "one" });
  assert.deepEqual(got.at(-1).data, { answer: "one", second: "two" });
});

test("an answer cut at the length limit is not lost", async () => {
  mode = "cut";
  assert.deepEqual((await run(once("half"))).at(-1).data, { answer: "half" });
  mode = "ok";
});

test("two requests wait for each other", async () => {
  const [a, b] = await Promise.all([run(once("one")), run(once("two"))]);
  assert.equal(mostAtOnce, 1);
  assert.deepEqual([a.at(-1).data.answer, b.at(-1).data.answer], ["one", "two"]);
});

test("a stopped request frees the model for the next one", async () => {
  const controller = new AbortController();
  const stopped = run(once("stop"), () => ({ answer: "template" }), controller.signal);
  setTimeout(() => controller.abort(), 7);
  assert.ok(!(await stopped).some((e) => e.t === "done"));
  assert.deepEqual((await run(once("next"))).at(-1).data, { answer: "next" });
});

test("if the model fails, the answer comes from the rules and says so", async () => {
  mode = "crash";
  const got = await run(once("x"), () => ({ answer: "template" }));
  assert.deepEqual(got.at(-1), { t: "done", kind: "builtin", label: "Built-in rules", data: { answer: "template" }, failed: true });
  assert.deepEqual((await run(once("x"))).at(-1), { t: "error", code: "failed" });
  mode = "ok";
});

test("a part that needs no model never asks it", async () => {
  const before = calls.length;
  assert.deepEqual(await run(undefined, () => ({ answer: "from the text" })), [
    { t: "done", kind: "builtin", label: "Built-in rules", data: { answer: "from the text" } },
  ]);
  assert.equal(calls.length, before);
});

test("no model and no template is a clear message, and hosting never uses the local model", async () => {
  process.env.VERCEL = "1";
  assert.equal(engineStatus().kind, "builtin");
  assert.equal(engineStatus().local.supported, false);
  assert.deepEqual(await run(once("x")), [{ t: "error", code: "needs-model" }]);
  delete process.env.VERCEL;
});
