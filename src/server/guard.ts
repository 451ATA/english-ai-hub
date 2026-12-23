/**
 * The door of every POST route: only this site may ask, not too often and not too much.
 * The counters live in memory. A hosting service may run several copies of the site, and each copy counts for itself,
 * so a key for a cloud model also needs a spending limit at the AI service.
 */

export type GuardCode = "foreign" | "too-big" | "busy";

const STATUS: Record<GuardCode, number> = { foreign: 403, "too-big": 413, busy: 429 };
export const refuse = (code: GuardCode, headers?: Record<string, string>) => Response.json({ code }, { status: STATUS[code], headers });

/** Browsers say where a request comes from, and a page of another site cannot change these headers. */
export function fromThisSite(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "same-origin") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

/** The address of the visitor. The last hop is written by our own server, the ones before it can be invented. */
export function visitor(request: Request): string {
  const ip = (process.env.VERCEL && request.headers.get("x-real-ip")) || request.headers.get("x-forwarded-for")?.split(",").pop() || "";
  // One home gets a whole /64 network of version 6 addresses.
  return ip.includes(":") && !ip.includes(".") ? ip.trim().split(":").slice(0, 4).join(":") : ip.trim();
}

const WINDOW_MS = 60_000;
const MAX_VISITORS = 5000;

/** Counts requests of each visitor during a minute. Returns 0, or the seconds to wait. */
export function limiter(perMinute: number) {
  const seen = new Map<string, { count: number; until: number }>();
  return (who: string, now = Date.now()): number => {
    const entry = seen.get(who);
    if (entry && entry.until > now) {
      entry.count++;
      return entry.count > perMinute ? Math.ceil((entry.until - now) / 1000) : 0;
    }
    if (seen.size >= MAX_VISITORS) for (const [key, { until }] of seen) if (until <= now) seen.delete(key);
    // Many new addresses at once is an attack. The memory of the server matters more than exact counting.
    if (seen.size >= MAX_VISITORS) seen.clear();
    seen.set(who, { count: 1, until: now + WINDOW_MS });
    return 0;
  };
}

// A whole class sits behind one address, so the limits are for thirty students and not for one.
const LIMITS = { ai: limiter(150), upload: limiter(30) };

/** Returns the refusal, or null if the request may go on. */
export function guard(request: Request, kind: keyof typeof LIMITS): Response | null {
  if (!fromThisSite(request)) return refuse("foreign");
  const wait = LIMITS[kind](visitor(request));
  return wait ? refuse("busy", { "Retry-After": String(wait) }) : null;
}

/** Read a body and stop as soon as it is larger than allowed. Returns null if it is. */
export async function readLimited(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.length;
  }
  return all;
}
