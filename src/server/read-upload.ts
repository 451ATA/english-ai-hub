import { existsSync } from "node:fs";
import { join } from "node:path";
import { canReadPhotosInCloud, readPhotoInCloud } from "./ai/cloud.ts";
import { fileKind, pixels } from "./file-kind.ts";

export type UploadErrorCode = "too-big" | "wrong-type" | "no-text";

export class UploadError extends Error {
  code: UploadErrorCode;
  constructor(code: UploadErrorCode) {
    super(code);
    this.code = code;
  }
}

export const MAX_BYTES = 12 * 1024 * 1024;
const MAX_PIXELS = 60_000_000;
/** The page needs a few thousand letters, so a whole book is not read to the end. */
const PDF_PAGES = Array.from({ length: 30 }, (_, i) => i + 1);
const OCR_MS = 50_000;

/** Join lines that a page layout has broken, keep real paragraphs. */
export const tidyText = (raw: string) =>
  raw
    .replace(/\r/g, "")
    .replace(/(\w)-\n(\w)/g, "$1$2")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => /[A-Za-z]{2,}/.test(p))
    .join("\n\n");

async function readPhoto(type: string, bytes: Uint8Array, signal: AbortSignal): Promise<string> {
  if (canReadPhotosInCloud()) {
    try {
      return await readPhotoInCloud(type, Buffer.from(bytes).toString("base64"), signal);
    } catch (error) {
      console.error("[textbook] cloud reading failed, using local OCR:", error instanceof Error ? error.message : error);
    }
  }
  // The language data ships with the project, so this works without internet.
  const langPath = join(process.cwd(), "node_modules", "@tesseract.js-data", "eng", "4.0.0_best_int");
  if (!existsSync(langPath)) throw new Error("The data of the photo reader is missing");

  // The reader reports some errors only through this handler. Without it a broken photo stops the whole site.
  let fail!: (error: Error) => void;
  const failed = new Promise<never>((_, reject) => (fail = reject));
  failed.catch(() => {});
  const timer = setTimeout(() => fail(new Error("The photo takes too long to read")), OCR_MS);

  const { createWorker } = await import("tesseract.js");
  const starting = createWorker("eng", 1, { langPath, gzip: true, cacheMethod: "none", errorHandler: (error) => fail(new Error(String(error))) });
  try {
    const worker = await Promise.race([starting, failed]);
    const { data } = await Promise.race([worker.recognize(Buffer.from(bytes)), failed]);
    return data.text;
  } finally {
    clearTimeout(timer);
    starting.then((worker) => worker.terminate()).catch(() => {});
  }
}

async function readPdf(bytes: Uint8Array): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: false, pages: PDF_PAGES });
  return text.join("\n\n");
}

export async function readUpload(file: File, signal: AbortSignal): Promise<{ text: string; from: "photo" | "pdf" | "text" }> {
  if (file.size > MAX_BYTES) throw new UploadError("too-big");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const found = fileKind(bytes);
  if (!found) throw new UploadError("wrong-type");
  if (found.kind === "photo") {
    const size = pixels(bytes);
    if (size === null) throw new Error("The photo is broken");
    if (size > MAX_PIXELS) throw new UploadError("too-big");
  }

  const raw =
    found.kind === "pdf"
      ? await readPdf(bytes)
      : found.kind === "photo"
        ? await readPhoto(found.type, bytes, signal)
        : new TextDecoder().decode(bytes);
  const text = tidyText(raw);
  if (text.length < 20) throw new UploadError("no-text");
  return { text: text.slice(0, 6000), from: found.kind };
}
