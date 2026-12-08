import { NextRequest, NextResponse } from "next/server";
import { EnglishLevel } from "@/types";

function buildDemoSpeakingReply(message: string, topic: string, level: EnglishLevel) {
  const trimmed = message.trim();
  const corrections: { issue: string; fix: string; explanation: string }[] = [];

  if (/\bi am agree\b/i.test(trimmed)) {
    corrections.push({
      issue: "I am agree",
      fix: "I agree",
      explanation: "'Agree' is already a verb, so it does not take 'am' before it.",
    });
  }
  if (/\bmore better\b/i.test(trimmed)) {
    corrections.push({
      issue: "more better",
      fix: "better / much better",
      explanation: "'Better' is already comparative; use 'much better' instead of 'more better'.",
    });
  }
  if (/\b(he|she|it)\s+(go|like|want|have)\b/i.test(trimmed)) {
    corrections.push({
      issue: "3rd person singular verb ending",
      fix: "Add -s / -es (or 'has')",
      explanation: "In Present Simple, he/she/it verbs end in -s (e.g., 'she likes', 'he goes').",
    });
  }
  if (/\byesterday\b.*\b(go|see|eat|have|is)\b/i.test(trimmed)) {
    corrections.push({
      issue: "Past time marker with present verb",
      fix: "Use Past Simple (went, saw, ate, had, was)",
      explanation: "'Yesterday' refers to a finished past time, so switch the verb to Past Simple.",
    });
  }

  const followUps: Record<string, string> = {
    "Daily Life": "That sounds like a meaningful routine! What part of your daily schedule helps you stay most focused?",
    Travel: "Great perspective on travel! If you could visit any city or national park next summer, where would you go and why?",
    Education: "I like how you framed that idea about learning. Which classroom activity helps you remember new English words best?",
    Technology: "Interesting point about technology! How do digital tools make studying English easier or more creative for you?",
    Environment: "Thank you for sharing your view on the environment. What small habit could students adopt at school this week?",
    Hobbies: "That is a wonderful hobby! How long have you enjoyed doing it, and what have you learned from it?",
  };

  const levelPraise: Record<EnglishLevel, string> = {
    A1: "Clear and friendly sentence! Keep using short, accurate phrases.",
    A2: "Nice communication! Try adding 'because' or 'for example' in your next reply.",
    B1: "Strong fluency and clarity! Try incorporating one conditional or Present Perfect phrase next.",
    B2: "Articulate response! Consider enriching your answer with an academic connector such as 'moreover' or 'consequently'.",
  };

  return {
    mode: "demo",
    reply: `${followUps[topic] || followUps["Daily Life"]}`,
    coachingNote: levelPraise[level],
    corrections:
      corrections.length > 0
        ? corrections
        : [
            {
              issue: "No major grammar errors detected",
              fix: "Natural phrasing!",
              explanation: `Vocabulary upgrade idea: try adding a connector like "in addition" or "from my perspective".`,
            },
          ],
  };
}

function buildDemoWritingFeedback(text: string, level: EnglishLevel) {
  const issues: { original: string; suggestion: string; reason: string; type: "grammar" | "spelling" | "vocabulary" }[] = [];

  const commonChecks: [RegExp, string, string, "grammar" | "spelling" | "vocabulary"][] = [
    [/\bteh\b/gi, "the", "Common typographical spelling swap.", "spelling"],
    [/\brecieve\b/gi, "receive", "Remember 'i before e except after c'.", "spelling"],
    [/\benviroment\b/gi, "environment", "Keep the silent 'n' in 'environment'.", "spelling"],
    [/\bi\b/g, "I", "Always capitalize the pronoun 'I'.", "grammar"],
    [/\bdont\b/gi, "don't", "Use an apostrophe in contractions ('don't' or 'do not').", "grammar"],
    [/\bvery good\b/gi, "effective / remarkable", "Upgrade 'very good' to stronger academic vocabulary.", "vocabulary"],
    [/\ba lot of\b/gi, "numerous / a wide range of", "More formal phrasing for academic writing.", "vocabulary"],
    [/\bi am agree\b/gi, "I agree", "'Agree' is a main verb and does not use 'am'.", "grammar"],
  ];

  let improved = text.trim();
  for (const [regex, replacement, reason, type] of commonChecks) {
    const match = improved.match(regex);
    if (match) {
      issues.push({ original: match[0], suggestion: replacement, reason, type });
      improved = improved.replace(regex, replacement.split(" / ")[0]);
    }
  }

  if (issues.length === 0) {
    issues.push({
      original: "very important",
      suggestion: "crucial / essential",
      reason: "Replacing general adjectives with precise terms strengthens academic tone.",
      type: "vocabulary",
    });
  }

  if (!/[.!?]$/.test(improved)) {
    improved += ".";
  }

  return {
    mode: "demo",
    score: Math.max(76, 94 - issues.filter((i) => i.type !== "vocabulary").length * 5),
    summaryFeedback: `Well-structured ${level} draft with clear intent. Focus on precise verb forms, spelling accuracy, and academic transitions.`,
    issues,
    vocabularyUpgrades: [
      { basic: "good", upgraded: "beneficial / impactful" },
      { basic: "big problem", upgraded: "pressing challenge" },
      { basic: "help", upgraded: "support / empower" },
    ],
    improvedVersion:
      improved.length > 12
        ? `${improved} Furthermore, consistent practice strengthens both accuracy and confidence.`
        : "Modern technology empowers students to practice English thoughtfully and build lasting confidence.",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, message, topic, level, text } = body as {
      action: "speak" | "write";
      message?: string;
      topic?: string;
      level?: EnglishLevel;
      text?: string;
    };

    const cefr = (level || "B1") as EnglishLevel;

    if (action === "speak") {
      const demo = buildDemoSpeakingReply(message || "", topic || "Daily Life", cefr);
      if (process.env.OPENAI_API_KEY) {
        try {
          const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
              model: process.env.OPENAI_MODEL || "gpt-4o-mini",
              response_format: { type: "json_object" },
              messages: [
                {
                  role: "system",
                  content: `You are a warm English Speaking Partner for CEFR ${cefr} on topic "${topic}". Reply with JSON: { "reply": string, "coachingNote": string, "corrections": [{"issue": string, "fix": string, "explanation": string}] }`,
                },
                { role: "user", content: message || "" },
              ],
            }),
          });
          if (res.ok) {
            const j = await res.json();
            const parsed = JSON.parse(j.choices[0].message.content);
            return NextResponse.json({ ...parsed, mode: "live" });
          }
        } catch {}
      }
      return NextResponse.json(demo);
    }

    if (action === "write") {
      const demo = buildDemoWritingFeedback(text || "", cefr);
      if (process.env.OPENAI_API_KEY) {
        try {
          const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
              model: process.env.OPENAI_MODEL || "gpt-4o-mini",
              response_format: { type: "json_object" },
              messages: [
                {
                  role: "system",
                  content: `You are an English Writing Assistant for CEFR ${cefr}. Analyze the student's writing and return JSON matching keys: score, summaryFeedback, issues ([{original, suggestion, reason, type}]), vocabularyUpgrades ([{basic, upgraded}]), improvedVersion.`,
                },
                { role: "user", content: text || "" },
              ],
            }),
          });
          if (res.ok) {
            const j = await res.json();
            const parsed = JSON.parse(j.choices[0].message.content);
            return NextResponse.json({ ...parsed, mode: "live" });
          }
        } catch {}
      }
      return NextResponse.json(demo);
    }

    return NextResponse.json({ error: "Invalid student action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to process student request" }, { status: 400 });
  }
}
