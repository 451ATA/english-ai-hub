/**
 * One document format for everything the teacher tools produce.
 * The page, the PDF, the DOCX, the copied text and the library all read these blocks.
 */
export interface Word {
  word: string;
  pos?: string;
  definition?: string;
  kz?: string;
  /** True when the translation comes from the checked dictionary, not from a model. */
  kzChecked?: boolean;
  example?: string;
}

export type Block =
  | { t: "heading"; text: string }
  | { t: "text"; text: string }
  | { t: "list"; items: string[]; ordered?: boolean }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note"; text: string }
  | { t: "passage"; text: string }
  | { t: "words"; items: Word[] }
  | { t: "rule"; title: string; formula: string; note: string }
  | { t: "fix"; wrong: string; right: string; why: string }
  | { t: "question"; n: number; prompt: string; options?: string[]; answer: string; why?: string; lines?: number }
  | { t: "pairs"; left: string[]; right: string[]; key: string };

export interface LessonDoc {
  title: string;
  meta: string[];
  blocks: Block[];
}

/* Readers for data that may still be arriving, so nothing here ever throws. */
type Dict = Record<string, unknown>;
export const obj = (value: unknown): Dict =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Dict) : {};
export const arr = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
export const str = (value: unknown): string =>
  typeof value === "string" ? value : typeof value === "number" ? String(value) : "";
export const strings = (value: unknown): string[] => arr(value).map(str).filter(Boolean);

/** Blocks helper: a heading that only appears once there is something under it. */
export const section = (heading: string, ...blocks: (Block | false)[]): Block[] => {
  const body = blocks.filter((b): b is Block => Boolean(b) && !isEmpty(b as Block));
  return body.length ? [{ t: "heading", text: heading }, ...body] : [];
};

const isEmpty = (block: Block): boolean => {
  switch (block.t) {
    case "heading":
    case "text":
    case "note":
    case "passage":
      return !block.text;
    case "list":
    case "words":
      return block.items.length === 0;
    case "table":
      return block.rows.length === 0;
    case "pairs":
      return block.left.length === 0;
    default:
      return false;
  }
};

/** Shuffle that always gives the same order for the same text, so print and screen agree. */
export function stableShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9;
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const letter = (index: number) => String.fromCharCode(65 + index);

/** Answers go to the end, so the first pages can be handed to students. */
export function answerKey(doc: LessonDoc): string[] {
  const parts: { heading: string; lines: string[] }[] = [{ heading: "", lines: [] }];
  for (const b of doc.blocks) {
    const { lines } = parts[parts.length - 1];
    if (b.t === "heading") parts.push({ heading: b.text, lines: [] });
    else if (b.t === "question") lines.push(`${b.n}. ${b.answer}${b.why ? ` (${b.why})` : ""}`);
    else if (b.t === "pairs") lines.push(b.key);
  }
  const used = parts.filter((part) => part.lines.length > 0);
  // Numbers can start again in each part, so name the parts when there are several.
  return used.flatMap(({ heading, lines }) => (used.length > 1 && heading ? [`${heading}:`, ...lines] : lines));
}

/** A gap wide enough to write a word in by hand. */
const wideGap = (text: string) => text.replace(/_{3,}/g, "_".repeat(16));

export function blockToLines(block: Block): string[] {
  switch (block.t) {
    case "heading":
    case "text":
      return [block.text];
    case "passage":
      return block.text.split(/\n+/);
    case "note":
      return [`Teacher’s note: ${block.text}`];
    case "list":
      return block.items.map((item, i) => `${block.ordered ? `${i + 1}.` : "•"} ${item}`);
    case "table":
      return block.rows.map((row) => row.map((cell, i) => `${block.head[i]}: ${cell}`).join("; "));
    case "words":
      return block.items.map((w) =>
        [w.word, w.pos && ` (${w.pos})`, w.kz && ` [${w.kz}]`, w.definition && `: ${w.definition}`].filter(Boolean).join("")
      );
    case "rule":
      return [`${block.title}: ${block.formula}`, block.note];
    case "fix":
      return [`Wrong: ${block.wrong}`, `Right: ${block.right}`, block.why];
    case "question":
      return [
        `${block.n}. ${wideGap(block.prompt)}`,
        ...(block.options ?? []).map((o, i) => `    ${letter(i)}) ${o}`),
        ...Array.from({ length: block.lines ?? 0 }, () => "_".repeat(60)),
      ];
    case "pairs":
      return block.left.map((l, i) => `${i + 1}. ${l}    ${letter(i)}) ${block.right[i] ?? ""}`);
  }
}

export function docToText(doc: LessonDoc): string {
  const body = doc.blocks.map((b) => (b.t === "heading" ? `\n${b.text.toUpperCase()}` : blockToLines(b).join("\n")));
  const key = answerKey(doc);
  return [doc.title, doc.meta.join(", "), ...body, ...(key.length ? ["\nANSWERS", ...key] : [])].join("\n");
}

/** Show materials saved by the first version of the site, whatever their shape. */
export function docFromUnknown(title: string, meta: string[], content: unknown): LessonDoc {
  const source = obj(content);
  if (source.v === 2 && source.doc) return source.doc as LessonDoc;

  const label = (key: string) =>
    key.replace(/([A-Z])/g, " $1").replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());
  const flat = (value: unknown): string => {
    if (value === null || typeof value !== "object") return String(value ?? "");
    return Object.entries(value as Dict)
      .filter(([key]) => key !== "id")
      .map(([key, v]) => (Array.isArray(v) ? `${label(key)}: ${v.map(flat).join(" / ")}` : `${label(key)}: ${flat(v)}`))
      .join(". ");
  };

  const skip = new Set(["id", "title", "grade", "level", "mode", "sourceType", "sourceTitle"]);
  const blocks = Object.entries(source)
    .filter(([key]) => !skip.has(key))
    .flatMap(([key, value]): Block[] => {
      if (Array.isArray(value)) return section(label(key), { t: "list", items: value.map(flat) });
      return section(label(key), { t: "text", text: flat(value) });
    });
  return { title, meta, blocks };
}
