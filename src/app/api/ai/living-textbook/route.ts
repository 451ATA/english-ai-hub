import { NextRequest, NextResponse } from "next/server";
import { generateLivingTextbookDemo } from "@/lib/ai-engine";
import { EnglishLevel, GradeLevel, LivingTextbookLesson } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawText = String(formData.get("text") || "");
    const topicTitle = String(formData.get("title") || "");
    const grade = (Number(formData.get("grade")) || 8) as GradeLevel;
    const level = (String(formData.get("level") || "B1") as EnglishLevel);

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
        // Lightweight server-side text extraction for uncompressed PDF text streams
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

    // If Vision/LLM API key is configured on server, transform via live model
    if (process.env.GEMINI_API_KEY) {
      try {
        const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
        const parts: unknown[] = [
          {
            text: `You are the English AI Hub Living Textbook engine. Analyze the provided textbook material (Grade ${grade}, CEFR ${level}, Title "${sourceTitle}") and output strictly valid JSON matching this schema: ${JSON.stringify(
              demoLesson
            )}. Ensure Kazakh translations in vocabulary.translationKz and accurate CEFR ${level} calibration.`,
          },
        ];
        if (extractedText) {
          parts.push({ text: `Source textbook text:\n${extractedText}` });
        }
        if (imageDataUrl) {
          const base64 = imageDataUrl.split(",")[1];
          const mimeType = imageDataUrl.split(";")[0].replace("data:", "");
          parts.push({ inlineData: { mimeType, data: base64 } });
        }

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );

        if (res.ok) {
          const json = await res.json();
          const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) {
            const parsed = JSON.parse(txt);
            return NextResponse.json({ ...parsed, mode: "live" });
          }
        }
      } catch {
        // Fall back gracefully to structured demo lesson
      }
    }

    return NextResponse.json(demoLesson);
  } catch {
    return NextResponse.json({ error: "Failed to process Living Textbook input" }, { status: 400 });
  }
}
