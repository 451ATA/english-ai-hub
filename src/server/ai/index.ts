/**
 * The one place that decides who answers.
 * Order: the model on this computer, then a cloud key, then built-in rules and templates.
 */
import { parsePartialJson } from "../../lib/partial-json.ts";
import { conform } from "../../lib/schema.ts";
import type { EngineKind, EngineStatus } from "../../types/index.ts";
import { guard, readLimited, refuse } from "../guard.ts";
import { cloudProviders } from "./cloud.ts";
import { findModel, localStatus, runLocal, warmUp as warmUpLocal } from "./local.ts";
import type { AiRequest, Ask, OnText } from "./types.ts";

type Preference = "auto" | "local" | "cloud" | "off";
const preference = () => (process.env.AI_PROVIDER || "auto") as Preference;

const useLocal = () => ["auto", "local"].includes(preference()) && findModel() !== null;
const useCloud = () => (["auto", "cloud"].includes(preference()) ? cloudProviders() : []);

/** Load the local model early, but only if it is the one that will answer. */
export const warmUp = () => {
  if (useLocal()) warmUpLocal();
};

export function engineStatus(): EngineStatus {
  const local = localStatus();
  const cloud = useCloud();
  const base = { local, cloud: { configured: cloud.length > 0, label: cloud[0]?.label ?? null } };
  if (useLocal() && local.state !== "error") return { kind: "local", label: local.model!, ...base };
  if (cloud.length) return { kind: "cloud", label: cloud[0].label, ...base };
  return { kind: "builtin", label: "Built-in rules", ...base };
}

/** What the browser receives, one JSON object per line. */
export type StreamEvent =
  | { t: "start"; kind: EngineKind; label: string }
  /** The model begins the next piece of the answer. */
  | { t: "part" }
  | { t: "delta"; s: string }
  /** Everything known so far, already checked. The next pieces are added to it. */
  | { t: "base"; data: unknown }
  | { t: "done"; kind: EngineKind; label: string; data: unknown; failed?: boolean }
  | { t: "error"; code: "needs-model" | "failed" };

interface StreamOptions {
  signal?: AbortSignal;
  /** Build the answer. It may ask the model several times and check what came. Leave out if no model is needed. */
  compose?: (ask: Ask, show: (data: unknown) => void) => Promise<unknown>;
  /** The answer without any model. Return null if only a model can do this. */
  builtin: () => unknown;
}

export function streamAnswer({ signal, compose, builtin }: StreamOptions): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const send = (event: StreamEvent) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          open = false; // The page was closed.
        }
      };

      const attempts: { kind: EngineKind; label: string; run: (request: AiRequest, onText: OnText) => Promise<unknown> }[] = [];
      if (compose && useLocal()) attempts.push({ kind: "local", label: findModel()!.name, run: runLocal });
      for (const provider of compose ? useCloud() : []) {
        attempts.push({ kind: "cloud", label: provider.label, run: async (request) => parsePartialJson(await provider.run(request)) });
      }

      let failed = false;
      for (const { kind, label, run } of attempts) {
        if (signal?.aborted) break;
        send({ t: "start", kind, label });
        const ask: Ask = async (request, { hidden } = {}) => {
          if (!hidden) send({ t: "part" });
          const raw = await run({ ...request, signal }, (s) => !hidden && send({ t: "delta", s }));
          if (raw === undefined) throw new Error("The answer was not JSON");
          return conform(request.schema, raw) as never;
        };
        try {
          const data = await compose!(ask, (known) => send({ t: "base", data: known }));
          send({ t: "done", kind, label, data, ...(failed ? { failed } : {}) });
          controller.close();
          return;
        } catch (error) {
          if (signal?.aborted) break;
          failed = true;
          console.error(`[ai] ${label}:`, error instanceof Error ? error.message : error);
        }
      }

      if (!signal?.aborted) {
        const data = builtin();
        if (data === null) send({ t: "error", code: failed ? "failed" : "needs-model" });
        else send({ t: "done", kind: "builtin", label: "Built-in rules", data, ...(failed ? { failed } : {}) });
      }
      try {
        controller.close();
      } catch {
        // already closed by the browser
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}

export const badRequest = (message: string) => Response.json({ error: message }, { status: 400 });

const MAX_BODY = 256 * 1024;

/** Read a JSON body without trusting it. Returns a refusal if the request must not go on. */
export async function readBody(request: Request): Promise<Record<string, unknown> | Response> {
  const refusal = guard(request, "ai");
  if (refusal) return refusal;
  const bytes = await readLimited(request, MAX_BODY);
  if (!bytes) return refuse("too-big");
  try {
    const body = JSON.parse(new TextDecoder().decode(bytes));
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {
    // Not JSON.
  }
  return badRequest("Send JSON");
}

/** Trim user text and keep it to a length a small model can read. */
export const cleanText = (value: unknown, max: number) =>
  (typeof value === "string" ? value : "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, max);

/** For text that goes inside a sentence of the prompt. */
export const cleanLine = (value: unknown, max: number) =>
  cleanText(value, max)
    .replace(/[\s“”"]+/g, " ")
    .trim();
