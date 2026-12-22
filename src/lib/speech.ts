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
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

const recognitionClass = () => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canListen = () => Boolean(recognitionClass());

/** Listen to one phrase. Returns a function that stops listening. */
export function listenOnce(handlers: { onText: (text: string) => void; onError: () => void; onEnd: () => void }): () => void {
  const Recognition = recognitionClass();
  if (!Recognition) {
    handlers.onError();
    handlers.onEnd();
    return () => undefined;
  }
  const recognition = new Recognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.onresult = (event) => handlers.onText(Array.from(event.results, (r) => r[0].transcript).join(" "));
  recognition.onerror = handlers.onError;
  recognition.onend = handlers.onEnd;
  recognition.start();
  return () => recognition.stop();
}
