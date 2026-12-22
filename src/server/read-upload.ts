import { join } from "node:path";
import { canReadPhotosInCloud, readPhotoInCloud } from "./ai/cloud.ts";

export type UploadErrorCode = "too-big" | "wrong-type" | "no-text";

export class UploadError extends Error {
  code: UploadErrorCode;
  constructor(code: UploadErrorCode) {
    super(code);
    this.code = code;
  }
}

const MAX_BYTES = 12 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Join lines that a page layout has broken, keep real paragraphs. */
export const tidyText = (raw: string) =>
  raw
    .replace(/\r/g, "")
    .replace(/(\w)-\n(\w)/g, "$1$2")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => /[A-Za-z]{2,}/.test(p))
    .join("\n\n");

async function readPhoto(file: File, bytes: Uint8Array, signal: AbortSignal): Promise<string> {
  if (canReadPhotosInCloud()) {
    try {
      return await readPhotoInCloud(file.type, Buffer.from(bytes).toString("base64"), signal);
    } catch (error) {
      console.error("[textbook] cloud reading failed, using local OCR:", error instanceof Error ? error.message : error);
    }
  }
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    // The language data ships with the project, so this works without internet.
    langPath: join(process.cwd(), "node_modules", "@tesseract.js-data", "eng", "4.0.0_best_int"),
    gzip: true,
    cacheMethod: "none",
  });
  try {
    const { data } = await worker.recognize(Buffer.from(bytes));
    return data.text;
  } finally {
    await worker.terminate();
  }
}

async function readPdf(bytes: Uint8Array): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: false });
  return text.join("\n\n");
}

export async function readUpload(file: File, signal: AbortSignal): Promise<{ text: string; from: "photo" | "pdf" | "text" }> {
  if (file.size > MAX_BYTES) throw new UploadError("too-big");
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  const isPhoto = PHOTO_TYPES.includes(file.type);
  const isText = file.type.startsWith("text/") || /\.txt$/i.test(file.name);
  if (!isPdf && !isPhoto && !isText) throw new UploadError("wrong-type");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const raw = isPdf ? await readPdf(bytes) : isPhoto ? await readPhoto(file, bytes, signal) : new TextDecoder().decode(bytes);
  const text = tidyText(raw);
  if (text.length < 20) throw new UploadError("no-text");
  return { text: text.slice(0, 6000), from: isPdf ? "pdf" : isPhoto ? "photo" : "text" };
}
