"use client";

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Read English text aloud with a voice from the device. */
export function speak(text: string, rate = 0.95) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = rate;
  const english = synth.getVoices().filter((voice) => voice.lang.startsWith("en"));
  // A local voice works without internet.
  const voice = english.find((v) => v.localService) ?? english[0];
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

export const stopSpeaking = () => {
  if (canSpeak()) window.speechSynthesis.cancel();
};

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

const recognitionClass = () => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canListen = () => Boolean(recognitionClass());

/** "stopped": the person turned the microphone off. "quiet": nobody spoke for a minute. */
export type ListenEnd = "stopped" | "quiet" | "failed";

const QUIET_LIMIT = 60_000;
/** The browser sends the last words after stop. If it never does, do not wait longer than this. */
const LAST_WORDS = 4_000;

/**
 * Listen until `stop` is called. Browsers end a recognition by themselves after a pause,
 * so it starts again and the words from before the pause are kept.
 */
export function listen(handlers: { onText: (text: string) => void; onEnd: (text: string, why: ListenEnd) => void }) {
  let before = "";
  let now = "";
  let why: ListenEnd | null = null;
  let over = false;
  let heardAt = Date.now();
  let recognition: Recognition | undefined;

  const whole = () => `${before} ${now}`.trim();
  const end = (reason: ListenEnd) => {
    if (over) return;
    over = true;
    handlers.onEnd(whole(), reason);
  };

  const run = () => {
    const Recognition = recognitionClass();
    if (!Recognition) return end("failed");
    const startedAt = Date.now();
    recognition = new Recognition();
    recognition.lang = "en-US";
    // Chrome on Android repeats the same words in this mode.
    recognition.continuous = !/android/i.test(navigator.userAgent);
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      if (over) return;
      now = Array.from(event.results, (r) => r[0].transcript.trim())
        .filter(Boolean)
        .join(" ");
      heardAt = Date.now();
      handlers.onText(whole());
    };
    recognition.onerror = ({ error }) => {
      if (error !== "no-speech") why ??= "failed";
    };
    recognition.onend = () => {
      if (over) return;
      const brokeAtOnce = !now && Date.now() - startedAt < 300;
      before = whole();
      now = "";
      if (why) end(why);
      else if (brokeAtOnce) end("failed");
      else if (Date.now() - heardAt > QUIET_LIMIT) end("quiet");
      else run();
    };
    try {
      recognition.start();
    } catch {
      end("failed");
    }
  };
  run();

  return {
    stop() {
      if (over || why) return;
      why = "stopped";
      recognition?.stop();
      setTimeout(() => {
        if (over) return;
        end("stopped");
        recognition?.abort();
      }, LAST_WORDS);
    },
    /** Turn the microphone off and forget the words. */
    cancel() {
      over = true;
      recognition?.abort();
    },
  };
}

/** Nobody can say a capital letter or a full stop, so spoken words get them before the check. */
export function asWritten(spoken: string): string {
  const text = spoken.trim().replace(/\s+/g, " ");
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1) + (/[.!?]$/.test(text) ? "" : ".");
}
