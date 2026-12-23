"use client";

import { useState } from "react";
import { correctedSoFar, type WritingResult } from "@/ai/student";
import { Dots } from "@/components/chat/Bubble";
import { MarkedText, Reasons } from "@/components/marks/MarkedText";
import { Button } from "@/components/ui/controls";
import { useAi } from "@/lib/ai-client";
import { countCorrections, diffWords } from "@/lib/diff";
import { checkText } from "@/lib/grammar-rules";
import { plural } from "@/lib/i18n";
import { obj, str } from "@/lib/doc";
import { percent } from "@/lib/progress";
import { wordCount } from "@/lib/text-tools";
import { useHub } from "@/state/hub";

/** Share of sentences that needed no correction. A real count, not a mark invented by a model. */
function cleanSentences(before: string, after: string) {
  const split = (text: string) =>
    text
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
  const own = split(before);
  const corrected = new Set(split(after));
  return { clean: own.filter((s) => corrected.has(s)).length, total: own.length };
}

const counted = (n: number, forms: string) => `${n} ${plural(n, forms)}`;

interface Checked {
  source: string;
  result: Pick<WritingResult, "corrected" | "issues"> & Partial<WritingResult>;
  /** The model is still reading. Until then these are the marks of the rules. */
  first?: boolean;
  rulesOnly: boolean;
}

export function WritingZone() {
  const { t, profile, addResult } = useHub();
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<Checked | null>(null);
  const { state, run, stop } = useAi();
  const busy = state.status === "waiting" || state.status === "writing";

  const check = async () => {
    const source = text.trim();
    if (!source) return;
    const quick: Checked = { source, result: checkText(source), first: true, rulesOnly: true };
    setChecked(quick);
    const answer = await run("/api/ai/student", { action: "write", level: profile.level, text: source });
    const done: Checked = answer
      ? { source, result: answer.data as WritingResult, rulesOnly: answer.kind === "builtin" }
      : { ...quick, first: false };
    setChecked(done);
    const { clean, total } = cleanSentences(source, done.result.corrected);
    addResult({ skill: "writing", label: source.split(/\s+/).slice(0, 5).join(" "), score: percent(clean, total) });
  };

  const partial = busy ? obj(state.data) : {};
  const shown: Checked["result"] | null = !checked
    ? null
    : Array.isArray(partial.issues)
      ? (partial as unknown as WritingResult)
      : partial.corrected
        ? { ...checked.result, corrected: correctedSoFar(checked.source, str(partial.corrected)) }
        : checked.result;
  const summary = checked && shown && cleanSentences(checked.source, shown.corrected);
  const corrections = checked && shown ? countCorrections(diffWords(checked.source, shown.corrected)) : 0;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) check();
        }}
      >
        <textarea
          aria-label={t.zones.writing.name}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.student.writingPlaceholder}
          maxLength={4000}
          spellCheck={false}
          rows={11}
          className="field resize-y py-4 text-lg leading-relaxed"
        />
        <div className="mt-4 flex items-center gap-5">
          {busy ? (
            <Button key="stop" variant="night" size="lg" onClick={stop}>
              {t.common.stop}
            </Button>
          ) : (
            <Button key="check" type="submit" size="lg" disabled={!text.trim()}>
              {t.student.checkWriting}
            </Button>
          )}
          <span className="tabular-nums text-ink-soft">{counted(wordCount(text), t.student.words)}</span>
        </div>
      </form>

      <div aria-live="polite" className="panel min-h-[24rem]">
        {!checked && <p className="max-w-[36ch] text-lg text-ink-soft">{t.student.writingEmpty}</p>}
        {checked && shown && summary && (
          <div className="space-y-6">
            <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
              <p className="font-display text-2xl font-extrabold tracking-tight">
                {corrections === 0
                  ? checked.first
                    ? t.student.reading
                    : t.common.noMistakes
                  : `${counted(corrections, t.student.corrections)}, ${counted(wordCount(checked.source), t.student.words)}`}
              </p>
              {busy && <Dots label={t.student.thinking} />}
            </div>
            <p className="text-xl">
              <MarkedText before={checked.source} after={shown.corrected} />
            </p>
            {shown.issues.length > 0 && <Reasons issues={shown.issues} />}
            {shown.good && (
              <p>
                <span className="font-hand text-lg font-bold text-leaf">{t.student.good}.</span> {shown.good}
              </p>
            )}
            {shown.advice && (
              <p>
                <span className="font-hand text-lg font-bold text-accent">{t.student.advice}.</span> {shown.advice}
              </p>
            )}
            {!checked.first && (
              <p className="border-t border-ink/15 pt-4 font-medium">
                {summary.clean} / {summary.total} {t.student.cleanSentences}
              </p>
            )}
            {state.status === "error" && <p className="text-pen">{state.error === "busy" ? t.common.tooMany : t.student.failed}</p>}
            {checked.rulesOnly && <p className="text-sm text-ink-soft">{checked.first ? t.student.quickMarks : t.student.byRules}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
