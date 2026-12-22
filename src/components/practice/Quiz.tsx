"use client";

import { useState } from "react";
import type { QuizItem } from "@/ai/exercises";
import { GapText } from "@/components/sheet/Sheet";
import { Button } from "@/components/ui/controls";
import { percent } from "@/lib/progress";
import { useHub } from "@/state/hub";

export function Score({ right, total, onAgain }: { right: number; total: number; onAgain?: () => void }) {
  const { t } = useHub();
  return (
    <div role="status" className="flex flex-wrap items-center gap-4 border-t border-ink/15 pt-5">
      <p className="font-display text-2xl font-extrabold tracking-tight">
        {t.common.result}: {right} / {total}
      </p>
      {onAgain && (
        <Button variant="quiet" size="sm" onClick={onAgain}>
          {t.common.again}
        </Button>
      )}
    </div>
  );
}

/** The first choice counts. The reason appears right after it. */
export function Quiz({ items, onFinish }: { items: QuizItem[]; onFinish?: (score: number) => void }) {
  const { t } = useHub();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const right = (given: Record<number, string>) => items.filter((item, i) => given[i] === item.answer).length;
  const done = Object.keys(answers).length === items.length;

  const choose = (index: number, option: string) => {
    if (index in answers) return;
    const next = { ...answers, [index]: option };
    setAnswers(next);
    if (Object.keys(next).length === items.length) onFinish?.(percent(right(next), items.length));
  };

  return (
    <div className="space-y-8">
      <ol className="space-y-8">
        {items.map((item, i) => {
          const given = answers[i];
          return (
            <li key={i}>
              <p className="text-lg font-medium leading-relaxed">
                <span className="tabular-nums">{i + 1}.</span> <GapText text={item.prompt} />
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {item.options.map((option) => {
                  const isAnswer = option === item.answer;
                  const state = !given
                    ? "border-ink/15 hover:border-accent hover:text-accent"
                    : isAnswer
                      ? "border-leaf bg-leaf/10 font-semibold text-leaf"
                      : option === given
                        ? "struck border-pen bg-pen/5 text-pen"
                        : "border-ink/10 text-ink-soft";
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-disabled={Boolean(given)}
                      aria-pressed={given === option}
                      onClick={() => choose(i, option)}
                      className={`min-h-11 rounded-2xl border-2 px-4 py-2 text-left transition-colors ${given ? "cursor-default" : ""} ${state}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {given && (
                <p role="status" className="mt-2 font-hand text-lg">
                  {given === item.answer ? <span className="font-bold text-leaf">{t.common.correct}. </span> : null}
                  <span className={given === item.answer ? "text-leaf" : "text-pen"}>
                    {item.why || (given === item.answer ? "" : item.answer)}
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {done && <Score right={right(answers)} total={items.length} onAgain={() => setAnswers({})} />}
    </div>
  );
}
