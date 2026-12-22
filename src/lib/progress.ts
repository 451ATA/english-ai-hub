import type { PracticeResult, Skill } from "../types/index.ts";

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** Days in a row with at least one result. Today may still be empty. */
export function streak(results: PracticeResult[], today = new Date()): number {
  const days = new Set(results.map((r) => dayKey(new Date(r.at))));
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/** Average of the last five results, so old mistakes stop counting. */
export function skillAverage(results: PracticeResult[], skill: Skill): number | null {
  const own = results.filter((r) => r.skill === skill).slice(-5);
  return own.length ? Math.round(own.reduce((sum, r) => sum + r.score, 0) / own.length) : null;
}

export const percent = (right: number, total: number) => (total ? Math.round((right / total) * 100) : 0);
