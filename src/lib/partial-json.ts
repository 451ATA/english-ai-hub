/**
 * Read JSON that is still being written. A local model needs up to a minute for a
 * full lesson plan, so the page renders whatever has arrived so far.
 * Returns undefined when nothing usable is there yet.
 */
export function parsePartialJson(raw: string): unknown {
  const start = raw.search(/[{[]/);
  if (start === -1) return undefined;
  const source = raw.slice(start);

  try {
    return JSON.parse(source);
  } catch {
    // Not finished: close what is still open and try again.
  }

  const closers: string[] = [];
  let inString = false;
  let escaped = false;
  /** Last position where the text could be cut and still be valid once closed. */
  let safeEnd = 0;
  let safeClosers: string[] = [];

  const markSafe = (end: number) => {
    safeEnd = end;
    safeClosers = [...closers];
  };

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{" || ch === "[") {
      closers.push(ch === "{" ? "}" : "]");
      markSafe(i + 1);
    } else if (ch === "}" || ch === "]") {
      closers.pop();
      markSafe(i + 1);
      if (closers.length === 0) break;
    } else if (ch === ",") markSafe(i);
  }

  const close = (body: string, open: string[]) => body + [...open].reverse().join("");

  // First try to keep the half-written string, then fall back to the last safe cut.
  const attempts = [
    inString ? close(`${escaped ? source.slice(0, -1) : source}"`, closers) : close(source, closers),
    close(source.slice(0, safeEnd), safeClosers),
  ];
  for (const attempt of attempts) {
    try {
      return JSON.parse(attempt);
    } catch {
      // try the next one
    }
  }
  return undefined;
}
