/** Exercises on a topic for worksheets, tests and games, made in a few short questions to the model. */
import { list, object } from "../lib/schema.ts";
import type { Ask } from "../server/ai/types.ts";
import { shortSchema, type Counts } from "./exercises.ts";
import {
  choicesFromWords,
  factsPrompt,
  factsSchema,
  gapsFromWords,
  goodWords,
  pairsFromWords,
  trueFalseFrom,
  wordsPrompt,
  wordsSchema,
  type KitWord,
} from "./kit.ts";
import { systemPrompt, type ToolRequest } from "./tools/types.ts";

/** Words on the topic with meanings and examples. One more than needed, in case one does not pass the checks. */
export async function topicWords(request: ToolRequest, count: number, ask: Ask, extra = ""): Promise<KitWord[]> {
  const wanted = Math.max(5, count) + 1;
  let good: KitWord[] = [];
  for (let attempt = 0; attempt < 2 && good.length < Math.max(4, count); attempt++) {
    const { words } = await ask<{ words: KitWord[] }>({
      system: systemPrompt(request),
      prompt: wordsPrompt(request.topic, wanted, good.length ? `${extra} Do not take: ${good.map((w) => w.word).join(", ")}.` : extra),
      schema: wordsSchema(wanted),
      maxTokens: wanted * 60,
    });
    good = goodWords([...good, ...words]);
  }
  if (good.length < 4) throw new Error("Too few words passed the checks");
  return good;
}

export async function exerciseSet(request: ToolRequest, counts: Counts, ask: Ask, show: (data: unknown) => void, extra = "") {
  const { choice = 0, gap = 0, trueFalse = 0, short = 0, pairs = 0 } = counts;
  const system = systemPrompt(request);
  const out: Record<string, unknown> = {};

  if (choice + gap + pairs > 0) {
    const words = await topicWords(request, Math.max(choice + gap, pairs), ask, extra);
    if (gap) {
      const chosen = words.slice(0, gap);
      out.gap = gapsFromWords(chosen);
      out.bank = gap > 2;
    }
    // The words in the gaps are not asked about again.
    if (choice) out.choice = choicesFromWords(words, words.slice(gap, gap + choice));
    if (pairs) out.pairs = pairsFromWords(words.slice(0, pairs));
    show(out);
  }
  if (trueFalse) {
    const wanted = trueFalse + 1;
    const { facts } = await ask<{ facts: { fact: string; mistake: string }[] }>({
      system,
      prompt: factsPrompt(request.topic, wanted),
      schema: factsSchema(wanted),
      maxTokens: wanted * 60,
    });
    out.trueFalse = (await trueFalseFrom(ask, facts)).slice(0, trueFalse);
    show(out);
  }
  if (short) {
    const answer = await ask<{ short: unknown[] }>({
      system,
      prompt: `Write ${short} open questions about “${request.topic}”. A student answers each one in one or two sentences from experience. “sampleAnswer” is a good answer of one sentence.`,
      schema: object({ short: list(shortSchema, short) }),
      maxTokens: short * 70,
    });
    out.short = answer.short;
  }
  return out;
}
