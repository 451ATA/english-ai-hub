/** Exercises made directly from a text. No model is involved, so the answers are always right. */
import { DICTIONARY } from "../content/dictionary.ts";
import { stableShuffle, type Word } from "./doc.ts";

export const splitSentences = (source: string): string[] =>
  source
    .split(/\n{2,}/)
    .flatMap((block) => block.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z“"])/))
    .map((s) => s.trim())
    .filter((s) => /[.!?]["”]?$/.test(s) && s.split(" ").length >= 4);

export const wordCount = (source: string) => source.trim().split(/\s+/).filter(Boolean).length;

/** Find the dictionary form of a word from a text: "recycling" → "recycle". */
export function lemma(word: string): string | null {
  const w = word.toLowerCase();
  const stems = [
    w,
    w.replace(/ies$/, "y"),
    w.replace(/es$/, ""),
    w.replace(/s$/, ""),
    w.replace(/ied$/, "y"),
    w.replace(/ed$/, ""),
    w.replace(/d$/, ""),
    w.replace(/ing$/, ""),
    w.replace(/ing$/, "e"),
  ];
  return stems.find((s) => Object.hasOwn(DICTIONARY, s)) ?? null;
}

export function lookUp(word: string): Word | null {
  const base = lemma(word);
  if (!base) return null;
  const [pos, definition, kz] = DICTIONARY[base];
  return { word: base, pos, definition, kz, kzChecked: true };
}

/** Words worth teaching from a text, each with the sentence it came from. */
export function wordsFromText(source: string, limit = 8): Word[] {
  const found = new Map<string, Word>();
  for (const sentence of splitSentences(source)) {
    for (const token of sentence.match(/[A-Za-z]+/g) ?? []) {
      const entry = lookUp(token);
      if (entry && !found.has(entry.word)) found.set(entry.word, { ...entry, example: sentence });
    }
  }
  return [...found.values()].slice(0, limit);
}

export interface Gap {
  /** The sentence with ___ in place of the word. */
  sentence: string;
  answer: string;
  full: string;
}

/** Hide one useful word per sentence. */
export function gapsFromText(source: string, limit = 6): Gap[] {
  const used = new Set<string>();
  const gaps: Gap[] = [];
  for (const sentence of splitSentences(source)) {
    const words = sentence.match(/[A-Za-z]{4,}/g) ?? [];
    const pick =
      words.find((w) => lemma(w) && !used.has(w.toLowerCase())) ??
      [...words].sort((a, b) => b.length - a.length).find((w) => w === w.toLowerCase() && !used.has(w));
    if (!pick) continue;
    used.add(pick.toLowerCase());
    gaps.push({ sentence: sentence.replace(new RegExp(`\\b${pick}\\b`), "___"), answer: pick, full: sentence });
    if (gaps.length === limit) break;
  }
  return gaps;
}

export interface WordOrder {
  words: string[];
  answer: string;
}

const tidy = (sentence: string) => sentence.replace(/[“”"—–]/g, " ").replace(/\s+/g, " ").trim();

/** Mix up a sentence for a word-order exercise. */
export function scramble(sentence: string): WordOrder {
  const answer = tidy(sentence);
  const words = answer.split(" ");
  let mixed = stableShuffle(words, answer);
  if (mixed.join(" ") === answer && words.length > 1) mixed = [...words.slice(1), words[0]];
  return { words: mixed, answer };
}

export function wordOrderFromText(source: string, limit = 5): WordOrder[] {
  return splitSentences(source)
    .filter((s) => {
      const n = tidy(s).split(" ").length;
      return n >= 5 && n <= 14;
    })
    .slice(0, limit)
    .map(scramble);
}

/** Compare a typed answer kindly: case, spaces and the final full stop do not matter. */
export const sameAnswer = (given: string, expected: string) => {
  const clean = (v: string) => v.toLowerCase().replace(/[’]/g, "'").replace(/[.,!?;:"“”]/g, "").replace(/\s+/g, " ").trim();
  return clean(given) === clean(expected);
};
