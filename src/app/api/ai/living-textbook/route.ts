import { NextRequest, NextResponse } from "next/server";
import { generateLivingTextbookDemo } from "@/lib/ai-engine";
import { callStructuredJsonLLM } from "@/lib/llm-server";
import { EnglishLevel, GradeLevel, LivingTextbookLesson } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawText = String(formData.get("text") || "");
    const topicTitle = String(formData.get("title") || "");
    const grade = (Number(formData.get("grade")) || 8) as GradeLevel;
    const level = String(formData.get("level") || "B1") as EnglishLevel;

    let extractedText = rawText.trim();
    let sourceType: LivingTextbookLesson["sourceType"] = extractedText ? "text" : "topic";
    let sourceTitle = topicTitle.trim() || "Interactive Textbook Unit";
    let imageDataUrl: string | null = null;

    if (file) {
      sourceTitle = file.name.replace(/\.[^/.]+$/, "");
      const mime = file.type || "";
      if (mime.startsWith("image/")) {
        sourceType = "image";
        const buf = Buffer.from(await file.arrayBuffer());
        imageDataUrl = `data:${mime};base64,${buf.toString("base64")}`;
      } else if (mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        sourceType = "pdf";
        const buf = Buffer.from(await file.arrayBuffer());
        const rawPdf = buf.toString("latin1");
        const matches = rawPdf.match(/\(([^()]{4,120})\)/g) || [];
        const cleaned = matches
          .map((m) => m.slice(1, -1).replace(/\\[nrt]/g, " "))
          .filter((s) => /[a-zA-Z]{3,}/.test(s))
          .slice(0, 40)
          .join(" ");
        if (cleaned.length > 40) {
          extractedText = cleaned;
        }
      } else {
        sourceType = "text";
        extractedText = await file.text();
      }
    }

    const demoLesson = generateLivingTextbookDemo({
      sourceText: extractedText,
      sourceTitle,
      sourceType,
      grade,
      level,
    });

    const live = await callStructuredJsonLLM({
      systemPrompt:
        "You are the English AI Hub Living Textbook engine. Transform the provided textbook topic or passage into a complete interactive 8-tab JSON lesson calibrated to the requested Grade (5-11) and CEFR level (A1-B2). Include accurate Kazakh translations in vocabulary.translationKz. Return strictly valid JSON matching the template schema.",
      userPrompt: `Grade: ${grade}, CEFR Level: ${level}, Source Title: "${sourceTitle}".${
        extractedText ? `\n\nSource Textbook Content:\n${extractedText}` : ""
      }\n\nRequired JSON schema template:\n${JSON.stringify(demoLesson)}`,
      imageDataUrl,
    });

    if (live && typeof live.data === "object" && live.data !== null) {
      return NextResponse.json({
        ...(live.data as Record<string, unknown>),
        mode: "live",
        provider: live.provider,
      });
    }

    return NextResponse.json(demoLesson);
  } catch {
    return NextResponse.json({ error: "Failed to process Living Textbook input" }, { status: 400 });
  }
}
