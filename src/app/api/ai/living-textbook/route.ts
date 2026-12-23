import { SECTIONS, TEXTBOOK, type SectionId } from "@/ai/textbook";
import { systemPrompt } from "@/ai/tools/types";
import { badRequest, cleanText, readBody, streamAnswer } from "@/server/ai";
import { GRADES, LEVELS, type EnglishLevel, type GradeLevel } from "@/types";

export const maxDuration = 60;

/** One section of the lesson per request. The page asks for them one after another. */
export async function POST(request: Request) {
  const body = await readBody(request);
  if (body instanceof Response) return body;
  const id = body.section as SectionId;
  if (!SECTIONS.includes(id)) return badRequest("Unknown section");

  const source = cleanText(body.text, 6000);
  if (source.length < 40) return badRequest("The text is too short for a lesson");

  const grade = GRADES.includes(Number(body.grade) as GradeLevel) ? (Number(body.grade) as GradeLevel) : 8;
  const level = LEVELS.includes(body.level as EnglishLevel) ? (body.level as EnglishLevel) : "B1";
  const section = TEXTBOOK[id];

  return streamAnswer({
    signal: request.signal,
    compose: section.compose && ((ask, show) => section.compose!(source, systemPrompt({ grade, level }), ask, show)),
    builtin: () => section.builtin?.(source) ?? null,
  });
}
