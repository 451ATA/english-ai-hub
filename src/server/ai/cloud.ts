/** Optional cloud models. Used when a key is set in .env.local or in the hosting settings. */
import type { AiRequest } from "./types.ts";

interface Provider {
  label: string;
  run: (request: AiRequest) => Promise<string>;
}

const TIMEOUT_MS = 55_000;
const env = (name: string, fallback = "") => process.env[name] || fallback;
const withTimeout = (signal?: AbortSignal) =>
  signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS);

const systemWithSchema = (request: AiRequest) => `${request.system}\nFollow this JSON schema exactly: ${JSON.stringify(request.schema)}`;

async function post(url: string, headers: Record<string, string>, body: unknown, signal?: AbortSignal) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: withTimeout(signal),
  });
  if (!response.ok) throw new Error(`The AI service answered with status ${response.status}`);
  return response.json();
}

const openAiStyle = (label: string, baseUrl: string, key: string, model: string): Provider => ({
  label,
  run: async (request) => {
    const json = await post(
      `${baseUrl.replace(/\/$/, "")}/chat/completions`,
      { Authorization: `Bearer ${key}` },
      {
        model,
        response_format: { type: "json_object" },
        temperature: request.temperature ?? 0.5,
        messages: [
          { role: "system", content: systemWithSchema(request) },
          ...(request.history ?? []).map((turn) => ({ role: turn.role, content: turn.text })),
          { role: "user", content: request.prompt },
        ],
      },
      request.signal,
    );
    return json?.choices?.[0]?.message?.content ?? "";
  },
});

async function callGemini(body: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
  const model = env("GEMINI_MODEL", "gemini-2.0-flash");
  const json = await post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { "x-goog-api-key": env("GEMINI_API_KEY") },
    body,
    signal,
  );
  return json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

const gemini = (): Provider => ({
  label: "Google Gemini",
  run: (request) =>
    callGemini(
      {
        systemInstruction: { parts: [{ text: systemWithSchema(request) }] },
        contents: [
          ...(request.history ?? []).map((turn) => ({
            role: turn.role === "user" ? "user" : "model",
            parts: [{ text: turn.text }],
          })),
          { role: "user", parts: [{ text: request.prompt }] },
        ],
        generationConfig: { responseMimeType: "application/json", temperature: request.temperature ?? 0.5 },
      },
      request.signal,
    ),
});

export function cloudProviders(): Provider[] {
  const providers: Provider[] = [];
  if (env("DEEPSEEK_API_KEY")) {
    providers.push(
      openAiStyle(
        "DeepSeek",
        env("DEEPSEEK_BASE_URL", "https://api.deepseek.com"),
        env("DEEPSEEK_API_KEY"),
        env("DEEPSEEK_MODEL", "deepseek-chat"),
      ),
    );
  }
  if (env("GEMINI_API_KEY")) providers.push(gemini());
  if (env("OPENAI_API_KEY")) {
    providers.push(openAiStyle("OpenAI", "https://api.openai.com/v1", env("OPENAI_API_KEY"), env("OPENAI_MODEL", "gpt-4o-mini")));
  }
  return providers;
}

export const canReadPhotosInCloud = () => Boolean(env("GEMINI_API_KEY")) && env("AI_PROVIDER") !== "local";

export const readPhotoInCloud = (mimeType: string, base64: string, signal?: AbortSignal) =>
  callGemini(
    {
      contents: [
        {
          parts: [
            { text: "Copy all the English text from this textbook page. Keep the paragraphs. Return only the text." },
            { inlineData: { mimeType, data: base64 } },
          ],
        },
      ],
    },
    signal,
  );
