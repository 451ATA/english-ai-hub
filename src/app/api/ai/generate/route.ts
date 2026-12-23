import { getTool } from "@/ai/tools";
import type { Tool, ToolRequest } from "@/ai/tools/types";
import { badRequest, cleanLine, readBody, streamAnswer } from "@/server/ai";
import { GRADES, LEVELS, type EnglishLevel, type GradeLevel } from "@/types";

export const maxDuration = 60;

function cleanOptions(tool: Tool, raw: unknown): Record<string, string> {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return Object.fromEntries(
    tool.options.map((option) => {
      const value = cleanLine(String(source[option.key] ?? option.initial), 400);
      if (option.type === "select") return [option.key, option.choices.includes(value) ? value : option.initial];
      if (option.type === "number") {
        const n = Math.round(Number(value)) || Number(option.initial);
        return [option.key, String(Math.min(option.max, Math.max(option.min, n)))];
      }
      return [option.key, value];
    })
  );
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (body instanceof Response) return body;
  const tool = getTool(String(body.tool ?? ""));
  if (!tool) return badRequest("Unknown tool");

  const topic = cleanLine(body.topic, 160);
  if (!topic) return badRequest("Write a topic first");

  const input: ToolRequest = {
    topic,
    grade: GRADES.includes(Number(body.grade) as GradeLevel) ? (Number(body.grade) as GradeLevel) : 8,
    level: LEVELS.includes(body.level as EnglishLevel) ? (body.level as EnglishLevel) : "B1",
    options: cleanOptions(tool, body.options),
  };

  return streamAnswer({
    signal: request.signal,
    compose: (ask, show) => tool.compose(input, ask, show),
    builtin: () => tool.template(input),
  });
}
