/**
 * Download one big file in several parts at once.
 * If it stops half way, the next start goes on from the same place.
 */
import { createHash } from "node:crypto";
import { createReadStream, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { mkdir, open, stat } from "node:fs/promises";
import { Agent, get } from "node:https";
import { dirname } from "node:path";

const PART = 8 * 1024 * 1024;
const CONNECTIONS = 8;
const ATTEMPTS = 6;
/** A part that brings nothing for this long is asked for again. */
const SILENCE_MS = 20_000;

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** `fetch` can put every request into one connection, and file hosts limit the speed of each connection. */
const agent = new Agent({ keepAlive: true, maxSockets: CONNECTIONS * 2 });

function request(url, headers, redirects = 5) {
  return new Promise((resolve, reject) => {
    const call = get(url, { agent, headers, timeout: SILENCE_MS }, (response) => {
      const { statusCode, headers: got } = response;
      if (statusCode >= 300 && statusCode < 400 && got.location && redirects) {
        response.resume();
        resolve(request(new URL(got.location, url), headers, redirects - 1));
      } else resolve(response);
    });
    call.on("timeout", () => call.destroy(new Error("no data")));
    call.on("error", reject);
  });
}

async function fetchPart(url, from, to, onBytes) {
  const response = await request(url, { Range: `bytes=${from}-${to}`, "User-Agent": "english-ai-hub-setup" });
  if (response.statusCode !== 206) {
    response.destroy();
    throw new Error(`the server answered ${response.statusCode}`);
  }
  const chunks = [];
  for await (const chunk of response) {
    chunks.push(chunk);
    onBytes(chunk.length);
  }
  const bytes = Buffer.concat(chunks);
  if (bytes.length !== to - from + 1) throw new Error("a part came incomplete");
  return bytes;
}

export async function sha256(path) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path, { highWaterMark: 4 * 1024 * 1024 })) hash.update(chunk);
  return hash.digest("hex");
}

/** @param {{ url: string, path: string, size: number, sha256: string, onProgress?: (p: { done: number, total: number, speed: number }) => void }} options */
export async function download({ url, path, size, sha256: expected, onProgress }) {
  if (existsSync(path) && (await stat(path)).size === size) return;
  await mkdir(dirname(path), { recursive: true });

  const partial = `${path}.part`;
  const journal = `${path}.part.json`;
  const count = Math.ceil(size / PART);
  let ready = new Set();
  try {
    const saved = JSON.parse(readFileSync(journal, "utf8"));
    if (saved.sha256 === expected && existsSync(partial)) ready = new Set(saved.parts);
  } catch {
    // Nothing saved: a fresh start.
  }

  const file = await open(partial, ready.size ? "r+" : "w+");
  try {
    const bytesIn = (part) => Math.min(size, (part + 1) * PART) - part * PART;
    let done = [...ready].reduce((sum, part) => sum + bytesIn(part), 0);
    const recent = [];
    const report = () => {
      const now = Date.now();
      recent.push([now, done]);
      while (recent.length > 2 && now - recent[0][0] > 10_000) recent.shift();
      const [then, before] = recent[0];
      onProgress?.({ done, total: size, speed: now > then ? ((done - before) * 1000) / (now - then) : 0 });
    };
    const ticker = setInterval(report, 500);
    const heartbeat = setInterval(() => keepJournal(), 3000);

    // The site reads this file to show the progress. It is replaced as a whole, so a sudden stop cannot spoil it.
    const keepJournal = () => {
      try {
        writeFileSync(`${journal}.new`, JSON.stringify({ sha256: expected, size, done, parts: [...ready] }));
        renameSync(`${journal}.new`, journal);
      } catch {
        // The site is reading it right now. The next write is in a moment.
      }
    };
    keepJournal();

    const waiting = Array.from({ length: count }, (_, i) => i).filter((part) => !ready.has(part));
    let failure = null;
    const worker = async () => {
      while (waiting.length && !failure) {
        const part = waiting.shift();
        const from = part * PART;
        for (let attempt = 1; ; attempt++) {
          let got = 0;
          try {
            const bytes = await fetchPart(url, from, from + bytesIn(part) - 1, (n) => {
              got += n;
              done += n;
            });
            await file.write(bytes, 0, bytes.length, from);
            ready.add(part);
            keepJournal();
            break;
          } catch (error) {
            done -= got;
            if (attempt === ATTEMPTS) {
              failure ??= error;
              return;
            }
            await pause(1000 * attempt);
          }
        }
      }
    };
    await Promise.all(Array.from({ length: CONNECTIONS }, worker));
    clearInterval(ticker);
    clearInterval(heartbeat);
    if (failure)
      throw new Error(
        `The download stopped: ${failure.cause?.message ?? failure.message}. Start again and it will go on from the same place.`,
      );
    report();
  } finally {
    await file.close();
  }

  if ((await sha256(partial)) !== expected) {
    rmSync(partial, { force: true });
    rmSync(journal, { force: true });
    throw new Error("The file came damaged and was removed. Start again.");
  }
  renameSync(partial, path);
  rmSync(journal, { force: true });
  rmSync(`${journal}.new`, { force: true });
}
