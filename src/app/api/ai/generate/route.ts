import { NextRequest, NextResponse } from "next/server";
import {
  generateDemoAssessment,
  generateDemoDifferentiation,
  generateDemoGame,
  generateDemoGrammar,
  generateDemoLessonPlan,
  generateDemoReading,
  generateDemoTest,
  generateDemoWorksheet,
} from "@/lib/ai-engine";
import { EnglishLevel, ExerciseType, GameOutput, GradeLevel } from "@/types";

async function callOpenAIJson(prompt: string): Promise<unknown | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are an expert English curriculum designer. Return strictly valid JSON matching the requested schema.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  return text ? JSON.parse(text) : null;
}

async function callGeminiJson(prompt: string): Promise<unknown | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  if (!res.ok) return null;
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? JSON.parse(text) : null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tool, params } = body as { tool: string; params: Record<string, unknown> };

    const grade = (Number(params?.grade) || 8) as GradeLevel;
    const level = ((params?.level as EnglishLevel) || "B1") as EnglishLevel;
    const topic = String(params?.topic || "Smart Green Cities");

    let demoData: unknown;
    switch (tool) {
      case "lesson-plan":
        demoData = generateDemoLessonPlan({
          grade,
          level,
          topic,
          duration: String(params?.duration || "45 minutes"),
          objectives: String(params?.objectives || ""),
          format: String(params?.format || "Communicative Task-Based"),
        });
        break;
      case "grammar":
        demoData = generateDemoGrammar({ topic, level });
        break;
      case "worksheet":
        demoData = generateDemoWorksheet({
          topic,
          grade,
          level,
          exerciseType: (params?.exerciseType as ExerciseType) || "Multiple Choice",
          questionCount: Number(params?.questionCount) || 5,
        });
        break;
      case "differentiation":
        demoData = generateDemoDifferentiation({ topic, grade });
        break;
      case "test":
        demoData = generateDemoTest({ topic, grade, level });
        break;
      case "reading":
        demoData = generateDemoReading({ topic, grade, level });
        break;
      case "game":
        demoData = generateDemoGame({
          topic,
          gameType: (params?.gameType as GameOutput["gameType"]) || "Word Matching",
          level,
        });
        break;
      case "assessment":
        demoData = generateDemoAssessment({ topic, grade, level });
        break;
      default:
        return NextResponse.json({ error: "Unsupported generator tool" }, { status: 400 });
    }

    // Attempt live AI generation only if server keys are configured
    if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
      const schemaPrompt = `Generate an English teaching resource for tool="${tool}", grade=${grade}, CEFR=${level}, topic="${topic}", extra=${JSON.stringify(
        params
      )}. Return a JSON object matching the exact keys and structure of this example: ${JSON.stringify(demoData)}`;

      try {
        const live = process.env.GEMINI_API_KEY
          ? await callGeminiJson(schemaPrompt)
          : await callOpenAIJson(schemaPrompt);
        if (live) {
          return NextResponse.json({ mode: "live", data: live });
        }
      } catch {
        // Fallback transparently to demo engine if live call fails
      }
    }

    return NextResponse.json({ mode: "demo", data: demoData });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
