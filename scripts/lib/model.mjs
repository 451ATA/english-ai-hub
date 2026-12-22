/** Which model file to use, where it lives and how to get it. */
import { existsSync, mkdirSync, readFileSync, statfsSync } from "node:fs";
import { homedir, totalmem } from "node:os";
import { join } from "node:path";
import { download } from "./download.mjs";

export const MODELS = JSON.parse(readFileSync(new URL("../../src/server/ai/local-models.json", import.meta.url), "utf8"));
/** In the home folder, so a second copy of the project does not download it again. The site looks in the same place. */
export const MODEL_DIR = process.env.LOCAL_MODEL_DIR || join(homedir(), ".english-ai-hub", "models");
const GB = 1024 ** 3;
/** The best model for the memory of this computer. Windows shows a little less than there is, so 8 GB count as 7. */
export const DEFAULT_MODEL = MODELS.find((m) => totalmem() / GB >= m.needsRamGB) ?? MODELS[MODELS.length - 1];

export function findModel() {
  const custom = process.env.LOCAL_MODEL_PATH;
  if (custom) return existsSync(custom) ? custom : null;
  return MODELS.map((m) => join(MODEL_DIR, m.file)).find((path) => existsSync(path)) ?? null;
}

/** A reason not to download, in plain words, or null. */
export function whyNoModel(model = DEFAULT_MODEL) {
  const memory = totalmem() / GB;
  if (memory < model.needsRamGB) {
    return {
      ru: `на компьютере ${memory.toFixed(0)} ГБ памяти, а нужно хотя бы ${model.needsRamGB}`,
      en: `this computer has ${memory.toFixed(0)} GB of memory and at least ${model.needsRamGB} is needed`,
    };
  }
  mkdirSync(MODEL_DIR, { recursive: true });
  const disk = statfsSync(MODEL_DIR);
  if (disk.bavail * disk.bsize < model.size + GB) {
    return { ru: "на диске не хватает места", en: "there is not enough free disk space" };
  }
  return null;
}

export async function downloadModel({ model = DEFAULT_MODEL, russian = false } = {}) {
  const path = join(MODEL_DIR, model.file);
  let lastLine = 0;
  await download({
    url: `https://huggingface.co/${model.repo}/resolve/${model.revision}/${model.file}`,
    path,
    size: model.size,
    sha256: model.sha256,
    onProgress({ done, total, speed }) {
      const percent = Math.floor((done / total) * 100);
      const minutes = speed ? Math.ceil((total - done) / speed / 60) : null;
      const left = minutes === null || done === total ? "" : russian ? `, осталось около ${minutes} мин` : `, about ${minutes} min left`;
      const line = `  ${model.name}: ${percent}% (${(done / GB).toFixed(2)} / ${(total / GB).toFixed(2)} GB)${left}`;
      if (process.stdout.isTTY) process.stdout.write(`\r${line.padEnd(74)}`);
      else if (Date.now() - lastLine > 15_000) {
        lastLine = Date.now();
        console.log(line);
      }
    },
  });
  if (process.stdout.isTTY) process.stdout.write("\n");
  return path;
}
