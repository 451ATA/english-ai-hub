"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StreamEvent } from "@/server/ai";
import type { EngineKind } from "@/types";
import { parsePartialJson } from "./partial-json";

export interface Answer {
  data: unknown;
  kind: EngineKind;
  label: string;
  /** A model was tried first and did not answer. */
  failed: boolean;
}

/** "busy": too many requests from this network in a minute. */
export type AiErrorCode = "needs-model" | "failed" | "busy";

export class AiError extends Error {
  code: AiErrorCode;
  constructor(code: AiErrorCode) {
    super(code);
    this.code = code;
  }
}

interface StreamHandlers {
  signal?: AbortSignal;
  onStart?: (engine: { kind: EngineKind; label: string }) => void;
  onPartial?: (data: unknown) => void;
}

const REDRAW_MS = 90;

/** What is ready plus what is being written now. */
const merge = (base: unknown, next: unknown) => (next && typeof next === "object" ? { ...(base as object), ...next } : base);

/** Ask the server and read the answer while it is being written. */
export async function askAi(url: string, body: unknown, { signal, onStart, onPartial }: StreamHandlers = {}): Promise<Answer> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (response.status === 429) throw new AiError("busy");
  if (!response.ok || !response.body) throw new AiError("failed");

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let raw = "";
  let base: unknown;
  let drawnAt = 0;

  for (;;) {
    const { value, done } = await reader.read();
    buffer += value ?? "";
    const lines = buffer.split("\n");
    buffer = done ? "" : lines.pop()!;
    for (const line of lines) {
      if (!line) continue;
      const event = JSON.parse(line) as StreamEvent;
      if (event.t === "start") {
        raw = "";
        base = undefined;
        onStart?.({ kind: event.kind, label: event.label });
      } else if (event.t === "part") {
        base = merge(base, raw && parsePartialJson(raw));
        raw = "";
      } else if (event.t === "base") {
        base = event.data;
        raw = "";
        onPartial?.(base);
      } else if (event.t === "delta") {
        raw += event.s;
        if (onPartial && Date.now() - drawnAt > REDRAW_MS) {
          drawnAt = Date.now();
          onPartial(merge(base, parsePartialJson(raw)));
        }
      } else if (event.t === "done") {
        return { data: event.data, kind: event.kind, label: event.label, failed: Boolean(event.failed) };
      } else {
        throw new AiError(event.code);
      }
    }
    if (done) throw new AiError("failed");
  }
}

export interface AiState {
  status: "idle" | "waiting" | "writing" | "done" | "stopped" | "error";
  data?: unknown;
  engine?: { kind: EngineKind; label: string };
  failed?: boolean;
  error?: AiErrorCode;
}

/** One request at a time, with its state for the page. */
export function useAi() {
  const [state, setState] = useState<AiState>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  const run = useCallback(async (url: string, body: unknown): Promise<Answer | null> => {
    controller.current?.abort();
    const own = new AbortController();
    controller.current = own;
    const update = (next: AiState | ((prev: AiState) => AiState)) => {
      if (controller.current === own) setState(next);
    };
    update({ status: "waiting" });
    try {
      const answer = await askAi(url, body, {
        signal: own.signal,
        onStart: (engine) => update({ status: "waiting", engine }),
        onPartial: (data) => update((prev) => ({ ...prev, status: "writing", data })),
      });
      update({ status: "done", data: answer.data, engine: { kind: answer.kind, label: answer.label }, failed: answer.failed });
      return answer;
    } catch (error) {
      if (own.signal.aborted) update((prev) => ({ ...prev, status: prev.data ? "stopped" : "idle" }));
      else update({ status: "error", error: error instanceof AiError ? error.code : "failed" });
      return null;
    }
  }, []);

  const stop = useCallback(() => controller.current?.abort(), []);
  const reset = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setState({ status: "idle" });
  }, []);

  useEffect(() => () => controller.current?.abort(), []);
  return { state, run, stop, reset };
}
