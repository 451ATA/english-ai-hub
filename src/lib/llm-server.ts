export type AiProviderKey = "deepseek" | "gemini" | "openai";

export interface AiProviderStatus {
  configured: boolean;
  providerKey: AiProviderKey | null;
  label: string;
}

export function getConfiguredAiProvider(): AiProviderStatus {
  if (process.env.DEEPSEEK_API_KEY) {
    return {
      configured: true,
      providerKey: "deepseek",
      label: `DeepSeek API (${process.env.DEEPSEEK_MODEL || "deepseek-chat"} • Live)`,
    };
  }
  if (process.env.GEMINI_API_KEY) {
    return {
      configured: true,
      providerKey: "gemini",
      label: "Google Gemini API (Live)",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      configured: true,
      providerKey: "openai",
      label: "OpenAI API (Live)",
    };
  }
  return {
    configured: false,
    providerKey: null,
    label: "Studio Demo Engine (No API Key Configured)",
  };
}

function parseJsonSafely(raw: string): unknown | null {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function callOpenAICompatibleJson(params: {
  endpoint: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<unknown | null> {
  const res = await fetch(params.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
    },
    body: JSON.stringify({
      model: params.model,
      response_format: { type: "json_object" },
      temperature: 0.4,
      messages: [
        { role: "system", content: params.systemPrompt },
        { role: "user", content: params.userPrompt },
      ],
    }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  return typeof content === "string" ? parseJsonSafely(content) : null;
}

async function callGeminiJson(params: {
  systemPrompt: string;
  userPrompt: string;
  imageDataUrl?: string | null;
}): Promise<unknown | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const parts: unknown[] = [{ text: `${params.systemPrompt}\n\n${params.userPrompt}` }];

  if (params.imageDataUrl) {
    const base64 = params.imageDataUrl.split(",")[1];
    const mimeType = params.imageDataUrl.split(";")[0].replace("data:", "");
    if (base64 && mimeType) {
      parts.push({ inlineData: { mimeType, data: base64 } });
    }
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  if (!res.ok) return null;
  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  return typeof text === "string" ? parseJsonSafely(text) : null;
}

export async function callStructuredJsonLLM(params: {
  systemPrompt: string;
  userPrompt: string;
  imageDataUrl?: string | null;
}): Promise<{ data: unknown; provider: AiProviderKey } | null> {
  try {
    if (params.imageDataUrl && process.env.GEMINI_API_KEY) {
      const data = await callGeminiJson(params);
      if (data) return { data, provider: "gemini" };
    }

    if (process.env.DEEPSEEK_API_KEY) {
      const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, "");
      const data = await callOpenAICompatibleJson({
        endpoint: `${baseUrl}/chat/completions`,
        apiKey: process.env.DEEPSEEK_API_KEY,
        model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
        systemPrompt: params.systemPrompt,
        userPrompt: params.userPrompt,
      });
      if (data) return { data, provider: "deepseek" };
    }

    if (process.env.GEMINI_API_KEY) {
      const data = await callGeminiJson(params);
      if (data) return { data, provider: "gemini" };
    }

    if (process.env.OPENAI_API_KEY) {
      const data = await callOpenAICompatibleJson({
        endpoint: "https://api.openai.com/v1/chat/completions",
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        systemPrompt: params.systemPrompt,
        userPrompt: params.userPrompt,
      });
      if (data) return { data, provider: "openai" };
    }
  } catch {
    // Transparent fallback handled by callers
  }

  return null;
}
