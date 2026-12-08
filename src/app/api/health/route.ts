import { NextResponse } from "next/server";

export async function GET() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  return NextResponse.json({
    ok: true,
    aiConfigured: hasGemini || hasOpenAI,
    provider: hasGemini
      ? "Google Gemini API (Live)"
      : hasOpenAI
      ? "OpenAI API (Live)"
      : "Studio Demo Engine (No API Key Configured)",
    supabaseConfigured: hasSupabase,
  });
}
