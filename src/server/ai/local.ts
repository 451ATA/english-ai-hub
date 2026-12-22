/**
 * A language model that runs inside this Node process with llama.cpp.
 * No key, no account, no internet after the model file is downloaded (start.bat or npm run ai:setup).
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { parsePartialJson } from "../../lib/partial-json.ts";
import type { EngineStatus } from "../../types/index.ts";
import MODELS from "./local-models.json" with { type: "json" };
import { compactGrammar, describeShape } from "./compact-grammar.ts";
import type { AiRequest, OnText } from "./types.ts";

/* Only the parts of node-llama-cpp used here. The package is optional, so the
   project has to compile even where it is not installed. */
interface Session {
  setChatHistory(history: unknown[]): void;
  prompt(text: string, options: Record<string, unknown>): Promise<string>;
  dispose(options?: { disposeSequence?: boolean }): void;
}
interface Llama {
  loadModel(options: { modelPath: string }): Promise<{
    createContext(options: { contextSize: { min: number; max: number } }): Promise<{ getSequence(): unknown }>;
  }>;
  createGrammar(options: { grammar: string }): Promise<unknown>;
}
interface LlamaModule {
  getLlama(options: Record<string, unknown>): Promise<Llama>;
  resolveChatWrapper(model: unknown, options: Record<string, unknown>): unknown;
  LlamaChatSession: new (options: Record<string, unknown>) => Session;
}
interface Engine {
  module: LlamaModule;
  llama: Llama;
  sequence: unknown;
  chatWrapper: unknown;
}

interface State {
  engine: Promise<Engine> | null;
  loaded: boolean;
  error: string | null;
  queue: Promise<unknown>;
}

// Kept on globalThis so a hot reload in development does not load the model twice.
const store = globalThis as unknown as { __localAi?: State };
const state: State = (store.__localAi ??= { engine: null, loaded: false, error: null, queue: Promise.resolve() });

/** Serverless hosting has neither the disk nor the time for a local model. */
const supported = () => !process.env.VERCEL;
const modelDir = () => process.env.LOCAL_MODEL_DIR || join(homedir(), ".english-ai-hub", "models");

export function findModel(): { name: string; path: string } | null {
  if (!supported()) return null;
  const custom = process.env.LOCAL_MODEL_PATH;
  if (custom) return existsSync(custom) ? { name: basename(custom, ".gguf"), path: custom } : null;
  for (const model of MODELS) {
    const path = join(modelDir(), model.file);
    if (existsSync(path)) return { name: model.name, path };
  }
  return null;
}

let lastProgress = 0;
/** The start script downloads the model while the site is already open. Its journal shows how far it is. */
function downloadProgress(): number | null {
  for (const model of MODELS) {
    const journal = join(modelDir(), `${model.file}.part.json`);
    try {
      if (Date.now() - statSync(journal).mtimeMs > 60_000) continue; // Left from a download that was stopped.
    } catch {
      continue; // No download of this model.
    }
    try {
      const { done, size } = JSON.parse(readFileSync(journal, "utf8"));
      lastProgress = Math.floor((done / size) * 100) || 0;
    } catch {
      // The journal is being written at this very moment.
    }
    return lastProgress;
  }
  return null;
}

export function localStatus(): EngineStatus["local"] {
  const model = findModel();
  const base = { supported: supported(), model: model?.name ?? null };
  if (!model) {
    const progress = supported() ? downloadProgress() : null;
    return progress === null ? { ...base, state: "missing" } : { ...base, state: "downloading", progress };
  }
  if (state.error) return { ...base, state: "error", error: state.error };
  return { ...base, state: state.loaded ? "loaded" : state.engine ? "loading" : "ready" };
}

async function start(modelPath: string): Promise<Engine> {
  const name = "node-llama-cpp";
  const llamaModule = (await import(/* webpackIgnore: true */ name)) as LlamaModule;
  const llama = await llamaModule.getLlama({
    gpu: process.env.LOCAL_AI_GPU === "auto" ? "auto" : false,
    build: "never",
    logLevel: "error",
  });
  const model = await llama.loadModel({ modelPath });
  const context = await model.createContext({ contextSize: { min: 2048, max: 6144 } });
  // Answer at once. With reasoning on, the first characters of the JSON end up inside the hidden
  // thoughts and the answer cannot be read.
  const chatWrapper = llamaModule.resolveChatWrapper(model, {
    customWrapperSettings: { qwen: { thoughts: "discourage" }, gemma4: { reasoning: false } },
  });
  return { module: llamaModule, llama, sequence: context.getSequence(), chatWrapper };
}

async function getEngine(): Promise<Engine> {
  const model = findModel();
  if (!model) throw new Error("The local model file is not on this computer.");
  state.engine ??= start(model.path);
  try {
    const engine = await state.engine;
    state.loaded = true;
    state.error = null;
    return engine;
  } catch (error) {
    // Let the next request try again instead of failing forever.
    state.engine = null;
    state.error = error instanceof Error ? error.message : String(error);
    throw error;
  }
}

/** Load the model before the first question, so nobody waits for it. */
export function warmUp() {
  if (localStatus().state === "ready") getEngine().catch((error) => console.error("[ai] local model:", error.message));
}

/** One answer at a time: two at once would only make both slower. */
export function runLocal(request: AiRequest, onText: OnText): Promise<unknown> {
  const job = state.queue.then(() => answer(request, onText));
  state.queue = job.catch(() => undefined);
  return job;
}

async function answer(request: AiRequest, onText: OnText): Promise<unknown> {
  request.signal?.throwIfAborted();
  const { module, llama, sequence, chatWrapper } = await getEngine();
  const grammar = await llama.createGrammar({ grammar: compactGrammar(request.schema) });
  const session = new module.LlamaChatSession({
    contextSequence: sequence,
    chatWrapper,
    systemPrompt: request.system,
    autoDisposeSequence: false,
  });
  try {
    if (request.history?.length) {
      session.setChatHistory([
        { type: "system", text: request.system },
        ...request.history.map((turn) =>
          turn.role === "user" ? { type: "user", text: turn.text } : { type: "model", response: [turn.text] },
        ),
      ]);
    }
    const raw = await session.prompt(`${request.prompt}\n\nReply with JSON: ${describeShape(request.schema)}`, {
      grammar,
      maxTokens: request.maxTokens,
      temperature: request.temperature ?? 0.5,
      topP: 0.9,
      signal: request.signal,
      onTextChunk: onText,
    });
    // Reads a full answer and also one that was cut at the length limit.
    return parsePartialJson(raw);
  } finally {
    session.dispose({ disposeSequence: false });
  }
}
