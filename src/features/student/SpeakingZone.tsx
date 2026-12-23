"use client";

import { ArrowUp, Mic as MicIcon, Square, Volume2 } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { firstQuestion, MAX_MESSAGE, SPEAKING_TOPICS, type SpeakingResult } from "@/ai/student";
import { Bubble, Dots } from "@/components/chat/Bubble";
import { MarkedText, Reasons } from "@/components/marks/MarkedText";
import { Button, Choice } from "@/components/ui/controls";
import { useAi } from "@/lib/ai-client";
import { sameWords, withMarks } from "@/lib/diff";
import { obj, str } from "@/lib/doc";
import { checkText } from "@/lib/grammar-rules";
import { percent } from "@/lib/progress";
import { asWritten, canListen, canSpeak, listen, speak, stopSpeaking } from "@/lib/speech";
import { useHub } from "@/state/hub";
import type { EngineKind } from "@/types";
import { useEnterKey } from "./use-enter-key";

type Checked = Pick<SpeakingResult, "corrected" | "issues">;
type Own = { role: "user"; text: string; spoken: boolean; result: Checked };
type Message = { role: "assistant"; text: string } | Own;

/** Nobody can say a comma or a capital letter, so a spoken message gets them for free. Only its words are marked. */
const marked = (text: string, spoken: boolean, result: Checked): Own => {
  if (!spoken) return { role: "user", text, spoken, result };
  const issues = result.issues.filter((i) => i.type !== "punctuation" && !sameWords(i.original, i.suggestion));
  return { role: "user", text: withMarks(text, result.corrected), spoken, result: { ...result, issues } };
};

/** "closing": turned off, but the browser still writes down the last words. */
type Mic = "off" | "on" | "closing";

const TOPIC_OPTIONS = SPEAKING_TOPICS.map((topic) => ({ value: topic as string, label: topic as string }));

export function SpeakingZone() {
  const { t, profile, addResult, notify } = useHub();
  const [topic, setTopic] = useState<string>(SPEAKING_TOPICS[0]);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: firstQuestion(topic) }]);
  const [text, setText] = useState("");
  const [mic, setMic] = useState<Mic>("off");
  const [heard, setHeard] = useState("");
  const [engine, setEngine] = useState<EngineKind | null>(null);
  const [saved, setSaved] = useState(false);
  const recording = useRef<ReturnType<typeof listen> | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { state, run, reset } = useAi();
  const busy = state.status === "waiting" || state.status === "writing";
  // The marks of the model come before its reply.
  const partial = busy ? obj(state.data) : {};
  const coming = str(partial.reply);
  const marks = Array.isArray(partial.issues) ? (partial as unknown as Checked) : null;

  useEffect(
    () => () => {
      recording.current?.cancel();
      stopSpeaking();
    },
    [],
  );
  useEffect(() => {
    if (messages.length > 1) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages.length, busy]);

  // The newest words stay in view when the speech is longer than the field.
  useEffect(() => {
    if (input.current) input.current.scrollLeft = input.current.scrollWidth;
  }, [heard]);

  const start = (next: string) => {
    reset();
    stopSpeaking();
    recording.current?.cancel();
    setMic("off");
    setTopic(next);
    setMessages([{ role: "assistant", text: firstQuestion(next) }]);
    setSaved(false);
  };

  const send = async (value: string, spoken = false) => {
    const message = value.trim();
    if (!message || busy) return;
    const history = messages.map(({ role, text }) => ({ role, text }));
    // The rules mark the message at once. The model adds what they do not know.
    setMessages((prev) => [...prev, marked(message, spoken, checkText(message))]);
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
    setMessages((prev) => [...prev.slice(0, -1), marked(message, spoken, result), { role: "assistant", text: result.reply }]);
    speak(result.reply);
  };

  /** One button and one key for both: turn the microphone on, then turn it off and send. */
  const toggleMic = () => {
    if (mic === "closing") return;
    if (mic === "on") {
      setMic("closing");
      recording.current?.stop();
      return;
    }
    // The microphone must not hear the partner.
    stopSpeaking();
    const typed = text.trim();
    const whole = (spoken: string) => `${typed} ${spoken}`.trim();
    setHeard("");
    setMic("on");
    recording.current = listen({
      onText: (spoken) => {
        setHeard(spoken);
        if (whole(spoken).length < MAX_MESSAGE - 20) return;
        setMic("closing");
        recording.current?.stop();
      },
      onEnd: (spoken, why) => {
        setMic("off");
        const message = whole(asWritten(spoken));
        // Only the person decides to send. If the microphone stopped by itself, the words wait in the field.
        if (why === "stopped" && spoken) return send(message, true);
        setText(message);
        if (why === "failed") notify(t.student.micFailed);
        if (why === "quiet") notify(t.student.micQuiet);
      },
    });
  };
  useEnterKey(toggleMic, { enabled: canListen() && !busy && (mic !== "off" || !text.trim()), own: "[data-mic]" });

  const field = mic === "off" ? text : `${text.trim()} ${heard}`.trim();
  const micLabel = mic === "off" ? t.student.micStart : t.student.micStop;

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
                        disabled={mic !== "off"}
                        onClick={() => speak(message.text)}
                        className="rounded-full p-2 text-accent hover:bg-ice disabled:opacity-45"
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
                <Marked {...(last && marks ? marked(message.text, message.spoken, marks) : message)} sure={!busy || !last || Boolean(marks)} />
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
              {state.error === "busy" ? t.common.tooMany : t.student.failed}
            </li>
          )}
        </ol>
        <div ref={end} className="scroll-mb-44" />

        {/* Always on the screen, so the person sees whether the microphone is on. */}
        <div className="sticky bottom-0 -mb-5 rounded-b-panel bg-paper pb-5 pt-6 sm:-mb-8 sm:pb-6">
          <form
            className={`flex items-center gap-2 rounded-full bg-canvas p-2 pl-6 ring-2 transition ${mic === "on" ? "ring-marker" : "ring-transparent focus-within:ring-accent"}`}
            onSubmit={(e) => {
              e.preventDefault();
              if (mic === "off") send(text);
            }}
          >
            <input
              ref={input}
              data-mic
              value={field}
              readOnly={mic !== "off"}
              onChange={(e) => setText(e.target.value)}
              aria-label={t.student.chatPlaceholder}
              placeholder={mic === "off" ? t.student.chatPlaceholder : t.student.micSpeak}
              maxLength={MAX_MESSAGE}
              autoComplete="off"
              spellCheck={false}
              className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-ink-soft"
            />
            {canListen() && (
              <button
                type="button"
                data-mic
                aria-label={micLabel}
                title={micLabel}
                disabled={busy || mic === "closing"}
                onClick={toggleMic}
                className={`grid size-12 shrink-0 place-items-center rounded-full transition disabled:opacity-45 ${mic === "off" ? "hover:bg-ink/[0.07]" : "bg-marker text-night"}`}
              >
                {mic === "off" ? <MicIcon aria-hidden className="size-5" /> : <Square aria-hidden className="size-5" />}
              </button>
            )}
            <button
              type="submit"
              aria-label={t.student.send}
              title={t.student.send}
              disabled={!text.trim() || busy || mic !== "off"}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-cobalt text-white transition hover:bg-cobalt-dark active:scale-95 disabled:opacity-45"
            >
              <ArrowUp aria-hidden className="size-6" />
            </button>
          </form>
          {canListen() && <MicHint mic={mic} />}
        </div>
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

/** How to turn the microphone on and off: with a key at a computer, with a tap on a phone. */
function MicHint({ mic }: { mic: Mic }) {
  const { student } = useHub().t;
  const byKey = mic === "on" ? student.micKeyOff : student.micKeyOn;
  const byTap = mic === "on" ? student.micTapOff : student.micTapOn;
  return (
    <p role="status" className="mt-3 px-6 leading-relaxed">
      {mic === "closing" ? (
        student.micClosing
      ) : (
        <>
          <span className="[@media(pointer:coarse)]:hidden">
            {byKey.split("Enter").map((part, i) => (
              <Fragment key={i}>
                {i > 0 && <kbd className="rounded-md bg-ink/[0.09] px-2 py-0.5 font-sans text-[0.9em] font-semibold">Enter</kbd>}
                {part}
              </Fragment>
            ))}
          </span>
          <span className="hidden [@media(pointer:coarse)]:inline">{byTap}</span>
        </>
      )}
    </p>
  );
}

/** A message with the marks on it. "No mistakes" appears only when somebody has really read it. */
function Marked({ text, result, sure }: Own & { sure: boolean }) {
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
