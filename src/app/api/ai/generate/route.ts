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
import { callStructuredJsonLLM } from "@/lib/llm-server";
import { EnglishLevel, ExerciseType, GameOutput, GradeLevel } from "@/types";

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

    const liveResult = await callStructuredJsonLLM({
      systemPrompt:
        "You are an expert English curriculum designer for Grades 5-11 and CEFR A1-B2. Return strictly valid JSON matching the exact keys and types of the provided template.",
      userPrompt: `Generate an English teaching resource for tool="${tool}", grade=${grade}, CEFR=${level}, topic="${topic}", parameters=${JSON.stringify(
        params
      )}. Follow this exact JSON schema and populate fresh, classroom-ready English educational content: ${JSON.stringify(
        demoData
      )}`,
    });

    if (liveResult) {
      return NextResponse.json({
        mode: "live",
        provider: liveResult.provider,
        data: liveResult.data,
      });
    }

    return NextResponse.json({ mode: "demo", data: demoData });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
