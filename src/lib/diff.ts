export interface DiffPart {
  type: "same" | "del" | "ins";
  text: string;
}

const tokenize = (value: string) => value.match(/\s+|[\p{L}\p{N}'’-]+|[^\s\p{L}\p{N}]/gu) ?? [];

/** Word-level difference between what a student wrote and the corrected version. */
export function diffWords(before: string, after: string): DiffPart[] {
  const a = tokenize(before);
  const b = tokenize(after);
  const width = b.length + 1;
  const table = new Uint16Array((a.length + 1) * width);

  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }

  const parts: DiffPart[] = [];
  const push = (type: DiffPart["type"], text: string) => {
    const last = parts[parts.length - 1];
    if (last?.type === type) last.text += text;
    else parts.push({ type, text });
  };

  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push("same", a[i]);
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && table[(i + 1) * width + j] >= table[i * width + j + 1])) {
      push("del", a[i++]);
    } else {
      push("ins", b[j++]);
    }
  }
  return mergeAcrossSpaces(parts);
}

/** "am"+" "+"go" replaced by "went" should read as one correction, not two. */
function mergeAcrossSpaces(parts: DiffPart[]): DiffPart[] {
  const out: DiffPart[] = [];
  let del = "";
  let ins = "";
  const flush = () => {
    if (del.trim() || ins.trim()) {
      const lead = /^\s/.test(del) && /^\s/.test(ins) ? " " : "";
      if (lead) out.push({ type: "same", text: lead });
      if (del.trim()) out.push({ type: "del", text: del.trim() });
      if (ins.trim()) out.push({ type: "ins", text: ins.trim() });
      if (/\s$/.test(del) || /\s$/.test(ins)) out.push({ type: "same", text: " " });
      else if (!lead && (/^\s/.test(del) || /^\s/.test(ins))) {
        out.splice(out.length - (del.trim() && ins.trim() ? 2 : 1), 0, { type: "same", text: " " });
      }
    } else if (del || ins) out.push({ type: "same", text: " " });
    del = "";
    ins = "";
  };

  parts.forEach((part, index) => {
    if (part.type === "del") del += part.text;
    else if (part.type === "ins") ins += part.text;
    else if (/^\s+$/.test(part.text) && (del || ins) && index < parts.length - 1) {
      del += del ? part.text : "";
      ins += ins ? part.text : "";
      if (!del || !ins) {
        const only = del ? "del" : "ins";
        const value = (del || ins).trimEnd();
        if (value) out.push({ type: only, text: value });
        out.push({ type: "same", text: part.text });
        del = "";
        ins = "";
      }
    } else {
      flush();
      out.push({ ...part });
    }
  });
  flush();
  return out;
}

const bare = (value: string) =>
  value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const TAIL = /[^\p{L}\p{N}\s]*$/u;

/** The same words, only with other marks or capital letters. */
export const sameWords = (a: string, b: string) => bare(a) === bare(b);

/** The words of `before` with the marks and capital letters of `after`. */
export function withMarks(before: string, after: string): string {
  const parts = diffWords(before, after);
  return parts
    .map((part, i) => {
      if (part.type === "same") return part.text;
      if (part.type === "ins") return parts[i - 1]?.type === "del" || bare(part.text) ? "" : part.text;
      const now = parts[i + 1]?.type === "ins" ? parts[i + 1].text : null;
      if (now === null) return bare(part.text) ? part.text : "";
      return sameWords(part.text, now) ? now : part.text.replace(TAIL, "") + now.match(TAIL)![0];
    })
    .join("")
    .replace(/\s+/g, " ")
    .replace(/ ([.,!?;:])/g, "$1")
    .trim();
}

export const countCorrections = (parts: DiffPart[]) =>
  parts.filter((p, i) => p.type === "del" || (p.type === "ins" && parts[i - 1]?.type !== "del")).length;
