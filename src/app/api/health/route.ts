import { NextResponse } from "next/server";
import { getConfiguredAiProvider } from "@/lib/llm-server";

export async function GET() {
  const status = getConfiguredAiProvider();
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  return NextResponse.json({
    ok: true,
    aiConfigured: status.configured,
    providerKey: status.providerKey,
    provider: status.label,
    supabaseConfigured: hasSupabase,
  });
}
