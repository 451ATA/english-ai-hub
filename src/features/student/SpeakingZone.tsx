"use client";

import { ArrowUp, Mic, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { firstQuestion, SPEAKING_TOPICS, type SpeakingResult } from "@/ai/student";
import { Bubble, Dots } from "@/components/chat/Bubble";
import { MarkedText, Reasons } from "@/components/marks/MarkedText";
import { Button, Choice } from "@/components/ui/controls";
import { useAi } from "@/lib/ai-client";
import { obj, str } from "@/lib/doc";
import { checkText } from "@/lib/grammar-rules";
import { percent } from "@/lib/progress";
import { canListen, canSpeak, listenOnce, speak, stopSpeaking } from "@/lib/speech";
import { useHub } from "@/state/hub";
import type { EngineKind } from "@/types";

type Checked = Pick<SpeakingResult, "corrected" | "issues">;
type Message = { role: "assistant"; text: string } | { role: "user"; text: string; result: Checked };

const TOPIC_OPTIONS = SPEAKING_TOPICS.map((topic) => ({ value: topic as string, label: topic as string }));

export function SpeakingZone() {
  const { t, profile, addResult, notify } = useHub();
  const [topic, setTopic] = useState<string>(SPEAKING_TOPICS[0]);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: firstQuestion(topic) }]);
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [engine, setEngine] = useState<EngineKind | null>(null);
  const [saved, setSaved] = useState(false);
  const stopListening = useRef<(() => void) | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const { state, run, reset } = useAi();
  const busy = state.status === "waiting" || state.status === "writing";
  // The marks of the model come before its reply.
  const partial = busy ? obj(state.data) : {};
  const coming = str(partial.reply);
  const marks = Array.isArray(partial.issues) ? (partial as unknown as Checked) : null;

  useEffect(
    () => () => {
      stopListening.current?.();
      stopSpeaking();
    },
    [],
  );
  useEffect(() => {
    if (messages.length > 1) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages.length, busy]);

  const start = (next: string) => {
    reset();
    stopSpeaking();
    setTopic(next);
    setMessages([{ role: "assistant", text: firstQuestion(next) }]);
    setSaved(false);
  };

  const send = async (value: string) => {
    const message = value.trim();
    if (!message || busy) return;
    const history = messages.map(({ role, text }) => ({ role, text }));
    // The rules mark the message at once. The model adds what they do not know.
    setMessages((prev) => [...prev, { role: "user", text: message, result: checkText(message) }]);
    setText("");
    setSaved(false);
    const answer = await run("/api/ai/student", {
      action: "speak",
      level: profile.level,
      topic,
      message,
      history,
      turn: messages.filter((m) => m.role === "user").length + 1,
    });
    if (!answer) return;
    const result = answer.data as SpeakingResult;
    setEngine(answer.kind);
    setMessages((prev) => [...prev.slice(0, -1), { role: "user", text: message, result }, { role: "assistant", text: result.reply }]);
    speak(result.reply);
  };

  const listen = () => {
    if (listening) return stopListening.current?.();
    setListening(true);
    stopListening.current = listenOnce({
      onText: send,
      onError: () => notify(t.student.micFailed),
      onEnd: () => setListening(false),
    });
  };

  const own = messages.filter((m) => m.role === "user");
  const clean = own.filter((m) => m.result.issues.length === 0).length;

  return (
    <div className="space-y-4">
      <Choice label={t.common.topic} hideLabel value={topic} options={TOPIC_OPTIONS} onChange={start} />

      <div className="panel flex min-h-[30rem] flex-col">
        <ol aria-live="polite" className="flex-1 space-y-4">
          {messages.map((message, i) => {
            const last = i === messages.length - 1;
            return message.role === "assistant" ? (
              <li key={i} className={i ? "arrive" : ""}>
                <Bubble
                  from="partner"
                  action={
                    canSpeak() && (
                      <button
                        type="button"
                        aria-label={t.common.listen}
                        onClick={() => speak(message.text)}
                        className="rounded-full p-2 text-accent hover:bg-ice"
                      >
                        <Volume2 aria-hidden className="size-5" />
                      </button>
                    )
                  }
                >
                  {message.text}
                </Bubble>
              </li>
            ) : (
              <li key={i} className="arrive">
                <Marked text={message.text} result={(last && marks) || message.result} sure={!busy || !last || Boolean(marks)} />
              </li>
            );
          })}
          {busy && (
            <li>
              <Bubble from="partner">{coming ? <span className="writing">{coming} </span> : <Dots label={t.student.thinking} />}</Bubble>
            </li>
          )}
          {state.status === "error" && (
            <li role="alert" className="text-pen">
              {t.student.failed}
            </li>
          )}
        </ol>
        <div ref={end} className="scroll-mb-8" />

        <form
          className="mt-6 flex items-center gap-2 rounded-full bg-canvas p-2 pl-6 ring-2 ring-transparent transition focus-within:ring-accent"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={t.student.chatPlaceholder}
            placeholder={t.student.chatPlaceholder}
            maxLength={1000}
            autoComplete="off"
            spellCheck={false}
            className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-ink-soft"
          />
          {canListen() && (
            <button
              type="button"
              aria-pressed={listening}
              aria-label={listening ? t.student.micStop : t.student.micStart}
              title={listening ? t.student.micStop : t.student.micStart}
              disabled={busy}
              onClick={listen}
              className={`grid size-12 shrink-0 place-items-center rounded-full transition disabled:opacity-45 ${listening ? "bg-marker text-night" : "hover:bg-ink/[0.07]"}`}
            >
              {listening ? <Square aria-hidden className="size-5" /> : <Mic aria-hidden className="size-5" />}
            </button>
          )}
          <button
            type="submit"
            aria-label={t.student.send}
            title={t.student.send}
            disabled={!text.trim() || busy}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-cobalt text-white transition hover:bg-cobalt-dark active:scale-95 disabled:opacity-45"
          >
            <ArrowUp aria-hidden className="size-6" />
          </button>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <div className="space-y-1 text-sm text-ink-soft">
          {engine === "builtin" && <p>{t.student.byRules}</p>}
          {canListen() && <p>{t.student.micHint}</p>}
        </div>
        {own.length >= 2 && (
          <div className="flex flex-wrap items-center gap-4">
            <p className="font-display text-lg font-extrabold tracking-tight">
              {clean} / {own.length} {t.student.cleanMessages}
            </p>
            <Button
              variant="night"
              size="sm"
              disabled={saved || busy}
              onClick={() => {
                addResult({ skill: "speaking", label: topic, score: percent(clean, own.length) });
                setSaved(true);
                notify(t.student.saved);
              }}
            >
              {t.student.finishTalk}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** A message with the marks on it. "No mistakes" appears only when somebody has really read it. */
function Marked({ text, result, sure }: { text: string; result: Checked; sure: boolean }) {
  const { t } = useHub();
  return (
    <Bubble from="student">
      <MarkedText before={text} after={result.corrected} />
      {result.issues.length > 0 ? (
        <div className="mt-2 text-[0.95rem]">
          <Reasons issues={result.issues} />
        </div>
      ) : (
        sure && <p className="font-hand text-base font-bold text-leaf">{t.common.noMistakes}</p>
      )}
    </Bubble>
  );
}
