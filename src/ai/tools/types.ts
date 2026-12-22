import type { LessonDoc } from "../../lib/doc.ts";
import type { JsonSchema } from "../../lib/schema.ts";
import type { Ask } from "../../server/ai/types.ts";
import type { ClassProfile, ToolId } from "../../types/index.ts";

export interface ToolRequest extends ClassProfile {
  options: Record<string, string>;
}

export type ToolOption = {
  key: string;
  label: string;
  initial: string;
} & ({ type: "select"; choices: string[] } | { type: "number"; min: number; max: number } | { type: "text"; placeholder: string });

/**
 * A teacher tool is data, not a page. To add one, write this object
 * and list it in ./index.ts. The form, the sheet, export and saving come for free.
 */
export interface Tool {
  id: ToolId;
  options: ToolOption[];
  /**
   * Make the content with a model. `ask` puts one question to it, `show` sends what is ready to the page.
   * A small model makes mistakes in exercises, so build them with the helpers of ../kit.ts.
   */
  compose: (request: ToolRequest, ask: Ask, show: (data: unknown) => void) => Promise<unknown>;
  /** Used when no model is available. Always labelled as a template on the page. */
  template: (request: ToolRequest) => unknown;
  /** Must accept half-finished data: the sheet is drawn while the model is writing. */
  toDoc: (data: unknown, request: ToolRequest) => LessonDoc;
}

/** For content that is one answer of the model. */
export const oneAnswer =
  (
    schema: (request: ToolRequest) => JsonSchema,
    prompt: (request: ToolRequest) => string,
    maxTokens: number,
    finish: (data: Record<string, unknown>, request: ToolRequest) => unknown = (data) => data,
  ): Tool["compose"] =>
  async (request, ask) =>
    finish(await ask({ system: systemPrompt(request), prompt: prompt(request), schema: schema(request), maxTokens }), request);

export const systemPrompt = ({ grade, level }: Pick<ClassProfile, "grade" | "level">) =>
  [
    `You are an experienced English teacher in Kazakhstan. You prepare material for grade ${grade} (age ${grade + 5}–${grade + 6}), CEFR level ${level}.`,
    `Write in British English. Use words and grammar a ${level} learner can follow.`,
    "Be concrete and stay on the topic. Keep every sentence short. Write only what you are sure is true.",
    "Reply with JSON only.",
  ].join(" ");

export const classMeta = ({ grade, level }: ClassProfile, ...rest: string[]) => [`Grade ${grade}`, level, ...rest];
