import { builtinSpeaking, checkWriting, composePractice, composeSpeaking, composeWriting, MAX_MESSAGE } from "@/ai/student";
import { GRAMMAR_SETS } from "@/content/practice";
import { badRequest, cleanLine, cleanText, readBody, streamAnswer } from "@/server/ai";
import type { ChatTurn } from "@/server/ai/types";
import { LEVELS, type EnglishLevel } from "@/types";

export const maxDuration = 60;

const HISTORY_TURNS = 8;

function readHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-HISTORY_TURNS)
    .map((turn): ChatTurn => ({ role: turn?.role === "assistant" ? "assistant" : "user", text: cleanText(turn?.text, 600) }))
    .filter((turn) => turn.text);
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (body instanceof Response) return body;
  const level = LEVELS.includes(body.level as EnglishLevel) ? (body.level as EnglishLevel) : "B1";
  const signal = request.signal;

  if (body.action === "write") {
    const source = cleanText(body.text, 4000);
    if (!source) return badRequest("Write something first");
    return streamAnswer({
      signal,
      compose: (ask, show) => composeWriting(source, level, ask, show),
      builtin: () => checkWriting(source),
    });
  }

  if (body.action === "speak") {
    const message = cleanText(body.message, MAX_MESSAGE);
    if (!message) return badRequest("Write something first");
    const topic = cleanLine(body.topic, 80) || "Daily life";
    const turn = Math.max(1, Math.round(Number(body.turn)) || 1);
    return streamAnswer({
      signal,
      compose: (ask, show) => composeSpeaking({ message, level, topic, history: readHistory(body.history) }, ask, show),
      builtin: () => builtinSpeaking(message, topic, turn),
    });
  }

  if (body.action === "practice") {
    const set = GRAMMAR_SETS.find((s) => s.rule === body.rule);
    if (!set) return badRequest("Choose a rule first");
    const topic = cleanLine(body.topic, 160) || "school life";
    return streamAnswer({
      signal,
      compose: (ask) => composePractice({ rule: set.rule, topic, level }, ask),
      builtin: () => null,
    });
  }

  return badRequest("Unknown action");
}
