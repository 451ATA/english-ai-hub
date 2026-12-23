import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { asWritten, canListen, listen, type ListenEnd } from "../src/lib/speech.ts";

/** The speech service of a browser, driven by the test. */
class FakeRecognition {
  static all: FakeRecognition[] = [];
  static refuse = false;
  onresult: ((event: unknown) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  stopped = 0;
  aborted = 0;
  constructor() {
    FakeRecognition.all.push(this);
  }
  start() {
    if (FakeRecognition.refuse) throw new Error("InvalidStateError");
  }
  stop() {
    this.stopped++;
  }
  abort() {
    this.aborted++;
  }
  hear(...phrases: string[]) {
    this.onresult?.({ results: phrases.map((transcript) => [{ transcript }]) });
  }
}

const last = () => FakeRecognition.all[FakeRecognition.all.length - 1];

function record() {
  const live: string[] = [];
  const ends: [string, ListenEnd][] = [];
  const mic = listen({ onText: (text) => live.push(text), onEnd: (text, why) => ends.push([text, why]) });
  return { mic, live, ends };
}

beforeEach(() => {
  FakeRecognition.all = [];
  FakeRecognition.refuse = false;
  (globalThis as Record<string, unknown>).window = { webkitSpeechRecognition: FakeRecognition };
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
});
afterEach(() => {
  mock.timers.reset();
  delete (globalThis as Record<string, unknown>).window;
});

test("the microphone listens until it is turned off", () => {
  const { mic, live, ends } = record();
  last().hear("I get up");
  last().hear("I get up", " at seven");
  assert.deepEqual(live, ["I get up", "I get up at seven"]);
  assert.deepEqual(ends, []);

  mic.stop();
  mic.stop();
  assert.equal(last().stopped, 1);
  last().hear("I get up", "at seven", "o'clock");
  last().onend?.();
  assert.deepEqual(ends, [["I get up at seven o'clock", "stopped"]]);
});

test("a pause does not turn the microphone off and loses no words", () => {
  const { mic, ends } = record();
  last().hear("first part");
  mock.timers.tick(9_000);
  last().onerror?.({ error: "no-speech" });
  last().onend?.();
  assert.equal(FakeRecognition.all.length, 2);
  last().hear("second part");
  mic.stop();
  last().onend?.();
  assert.deepEqual(ends, [["first part second part", "stopped"]]);
});

test("a forgotten microphone turns itself off", () => {
  const { ends } = record();
  for (let i = 0; i < 20 && !ends.length; i++) {
    mock.timers.tick(8_000);
    last().onend?.();
  }
  assert.deepEqual(ends, [["", "quiet"]]);
  assert.equal(FakeRecognition.all.length, 8);
});

test("a refused microphone ends once and keeps what was said", () => {
  const { ends } = record();
  last().hear("hello");
  last().onerror?.({ error: "not-allowed" });
  last().onend?.();
  assert.deepEqual(ends, [["hello", "failed"]]);
  assert.equal(FakeRecognition.all.length, 1);
});

test("a service that breaks at once is not started again and again", () => {
  const { ends } = record();
  last().onend?.();
  assert.deepEqual(ends, [["", "failed"]]);

  FakeRecognition.refuse = true;
  assert.deepEqual(record().ends, [["", "failed"]]);
});

test("the last words do not keep the person waiting for ever", () => {
  const { mic, ends } = record();
  last().hear("I like music");
  mic.stop();
  mock.timers.tick(4_000);
  assert.deepEqual(ends, [["I like music", "stopped"]]);
  last().onend?.();
  assert.equal(ends.length, 1);
});

test("a cancelled recording says nothing", () => {
  const { mic, live, ends } = record();
  mic.cancel();
  last().hear("too late");
  last().onend?.();
  assert.deepEqual([live, ends, last().aborted], [[], [], 1]);
});

test("without a speech service there is no microphone", () => {
  (globalThis as Record<string, unknown>).window = {};
  assert.equal(canListen(), false);
  assert.deepEqual(record().ends, [["", "failed"]]);
});

test("spoken words are written as a sentence", () => {
  assert.equal(asWritten("  i like  music"), "I like music.");
  assert.equal(asWritten("Do you?"), "Do you?");
  assert.equal(asWritten(" "), "");
});
