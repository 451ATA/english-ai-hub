import assert from "node:assert/strict";
import { test } from "node:test";
import { readBody } from "../src/server/ai/index.ts";
import { fileKind, pixels } from "../src/server/file-kind.ts";
import { fromThisSite, limiter, readLimited, visitor } from "../src/server/guard.ts";
import { MAX_BYTES, readUpload } from "../src/server/read-upload.ts";

const ask = (headers: Record<string, string>, body: BodyInit = "{}") =>
  new Request("http://localhost:3000/api/ai/student", { method: "POST", headers, body });
const own = { host: "localhost:3000", origin: "http://localhost:3000" };
const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const png = (width: number, height: number, rest = 40) =>
  new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...u32(13), ...ascii("IHDR"), ...u32(width), ...u32(height), ...Array(rest).fill(7)]);

test("only the site itself may ask", () => {
  assert.ok(fromThisSite(ask(own)));
  assert.ok(fromThisSite(ask({ "sec-fetch-site": "same-origin" })));
  assert.ok(fromThisSite(ask({ host: "internal:8080", "x-forwarded-host": "hub.example", origin: "https://hub.example" })));

  assert.ok(!fromThisSite(ask({ host: "localhost:3000", origin: "https://evil.example" })));
  assert.ok(!fromThisSite(ask({ host: "localhost:3000", origin: "null", "sec-fetch-site": "cross-site" })));
  assert.ok(!fromThisSite(ask({ host: "localhost:3000" })));
});

test("a foreign page gets a refusal before its body is read", async () => {
  const request = ask({ host: "localhost:3000", origin: "https://evil.example" });
  const answer = await readBody(request);
  assert.ok(answer instanceof Response);
  assert.equal(answer.status, 403);
  assert.equal(request.bodyUsed, false);
});

test("a minute has a limit for each visitor", () => {
  const wait = limiter(3);
  const start = 1_000_000;
  assert.deepEqual([wait("a", start), wait("a", start), wait("a", start)], [0, 0, 0]);
  assert.equal(wait("a", start + 20_000), 40);
  assert.equal(wait("b", start + 20_000), 0);
  assert.equal(wait("a", start + 60_000), 0);
});

test("many invented addresses do not fill the memory", () => {
  const wait = limiter(1);
  for (let i = 0; i < 20_000; i++) assert.equal(wait(`address ${i}`, 5), 0);
});

test("the last hop is the visitor, not an invented one", () => {
  assert.equal(visitor(ask({ "x-forwarded-for": "1.1.1.1, 203.0.113.7" })), "203.0.113.7");
  assert.equal(visitor(ask({ "x-forwarded-for": "2001:db8:1:2:3:4:5:6" })), visitor(ask({ "x-forwarded-for": "2001:db8:1:2:ffff::1" })));
});

test("a large body is refused, with and without its length", async () => {
  assert.equal(await readLimited(ask({}, "x".repeat(101)), 100), null);
  assert.equal((await readLimited(ask({}, "x".repeat(100)), 100))?.length, 100);
  assert.equal(await readLimited(ask({ "content-length": "999" }, "x"), 100), null);

  const big = await readBody(ask(own, `{"text":"${"x".repeat(300_000)}"}`));
  assert.ok(big instanceof Response);
  assert.equal(big.status, 413);
});

test("a JSON body is an object or a refusal", async () => {
  assert.deepEqual(await readBody(ask(own, '{"a":1}')), { a: 1 });
  for (const body of ["[1]", "null", "5", "{", ""]) {
    const answer = await readBody(ask(own, body));
    assert.ok(answer instanceof Response, body);
    assert.equal(answer.status, 400);
  }
});

test("a file is known by its content", () => {
  assert.deepEqual(fileKind(new Uint8Array(ascii("%PDF-1.7 ..."))), { kind: "pdf" });
  assert.deepEqual(fileKind(png(10, 10)), { kind: "photo", type: "image/png" });
  assert.deepEqual(fileKind(new Uint8Array(ascii("Plain text about a school day."))), { kind: "text" });
  assert.equal(fileKind(new Uint8Array([...ascii("MZ"), 0, 0, 3, 0])), null);
  assert.equal(fileKind(new Uint8Array()), null);
});

test("the size of a photo is read before the photo is opened", () => {
  assert.equal(pixels(png(4000, 3000)), 12_000_000);
  const jpeg = [0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 1, 0xff, 0xc0, 0, 11, 8, ...[3000 >> 8, 3000 & 255], ...[4000 >> 8, 4000 & 255], 1, 1, 1, 1];
  assert.equal(pixels(new Uint8Array(jpeg)), 12_000_000);
  const webp = [...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBPVP8X"), 10, 0, 0, 0, 0, 0, 0, 0, 0x9f, 0x0f, 0, 0xb7, 0x0b, 0];
  assert.equal(pixels(new Uint8Array(webp)), 12_000_000);
  assert.equal(pixels(new Uint8Array(jpeg.slice(0, 12))), null);
});

test("dangerous files are refused with a reason", async () => {
  const send = (bytes: Uint8Array<ArrayBuffer>, name: string, type = "") => readUpload(new File([bytes], name, { type }), new AbortController().signal);
  await assert.rejects(send(png(60_000, 60_000), "bomb.png", "image/png"), { code: "too-big" });
  await assert.rejects(send(new Uint8Array([...ascii("MZ"), 0, 0, 3, 0]), "page.pdf", "application/pdf"), { code: "wrong-type" });
  await assert.rejects(send(new Uint8Array(MAX_BYTES + 1), "big.txt", "text/plain"), { code: "too-big" });
  assert.equal((await send(new Uint8Array(ascii("My sister goes to school every day.")), "a.txt")).from, "text");
});

test("a broken photo is an error and does not stop the site", async () => {
  await assert.rejects(readUpload(new File([png(200, 100, 500)], "a.png", { type: "image/png" }), new AbortController().signal));
  // The reader reports the same error once more, outside of the promise.
  await new Promise((done) => setTimeout(done, 300));
});
