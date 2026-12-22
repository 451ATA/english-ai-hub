import type { JsonSchema } from "../../lib/schema.ts";

export interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

export interface AiRequest {
  system: string;
  prompt: string;
  schema: JsonSchema;
  maxTokens: number;
  /** 0 for checking a text, more for writing one. */
  temperature?: number;
  history?: ChatTurn[];
  signal?: AbortSignal;
}

export type OnText = (chunk: string) => void;

/** One question to the model. A hidden one is a check whose answer the page does not show. */
export type Ask = <T = Record<string, unknown>>(request: Omit<AiRequest, "signal">, options?: { hidden?: boolean }) => Promise<T>;
