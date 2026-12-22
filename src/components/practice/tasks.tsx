"use client";

import { Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { MarkedText } from "@/components/marks/MarkedText";
import { Button } from "@/components/ui/controls";
import { countCorrections, diffWords } from "@/lib/diff";
import { stableShuffle } from "@/lib/doc";
import { percent } from "@/lib/progress";
import { canSpeak, speak } from "@/lib/speech";
import { sameAnswer, wordCount, type Gap, type WordOrder } from "@/lib/text-tools";
import { useHub } from "@/state/hub";
import { Score } from "./Quiz";

type Finish = { onFinish?: (score: number) => void };

export function ListenButton({ text, rate, label }: { text: string; rate?: number; label?: string }) {
  const { t, notify } = useHub();
  return (
    <Button variant="quiet" size="sm" onClick={() => (canSpeak() ? speak(text, rate) : notify(t.common.noVoice))}>
      <Volume2 aria-hidden className="size-4" />
      {label ?? t.common.listen}
    </Button>
  );
}

/* ---------- Fill in the gaps ---------- */

export function GapTask({ items, onFinish }: { items: Gap[] } & Finish) {
  const { t } = useHub();
  const [given, setGiven] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const right = items.filter((item, i) => sameAnswer(given[i] ?? "", item.answer)).length;
  const bank = useMemo(
    () =>
      stableShuffle(
        items.map((i) => i.answer),
        items.map((i) => i.answer).join(),
      ),
    [items],
  );

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (checked) return;
        setChecked(true);
        onFinish?.(percent(right, items.length));
      }}
    >
      <p className="flex flex-wrap gap-x-4 gap-y-1 font-hand text-lg text-accent">
        {bank.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </p>
      <ol className="space-y-4">
        {items.map((item, i) => {
          const [before, after] = item.sentence.split("___");
          const ok = sameAnswer(given[i] ?? "", item.answer);
          return (
            <li key={item.full} className="text-lg leading-loose">
              <span className="font-semibold tabular-nums">{i + 1}.</span> {before}
              <input
                aria-label={`${t.common.answer} ${i + 1}`}
                value={given[i] ?? ""}
                readOnly={checked}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e) => setGiven((prev) => Object.assign([...prev], { [i]: e.target.value }))}
                className={`mx-1 w-36 border-b-2 bg-transparent px-1 text-center font-hand font-semibold focus:border-accent focus:outline-none ${
                  !checked ? "border-ink/50" : ok ? "border-leaf text-leaf" : "struck border-pen text-pen"
                }`}
              />
              {checked && !ok && <span className="font-hand font-bold text-pen">{item.answer} </span>}
              {after}
            </li>
          );
        })}
      </ol>
      {checked ? (
        <Score
          right={right}
          total={items.length}
          onAgain={() => {
            setGiven([]);
            setChecked(false);
          }}
        />
      ) : (
        <Button type="submit" disabled={!given.some(Boolean)}>
          {t.common.check}
        </Button>
      )}
    </form>
  );
}

/* ---------- Word order ---------- */

export function OrderTask({ item, onChecked }: { item: WordOrder; onChecked?: (right: boolean) => void }) {
  const { t } = useHub();
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const sentence = picked.map((i) => item.words[i]).join(" ");
  const right = sameAnswer(sentence, item.answer);
  const chip = "min-h-11 rounded-2xl border-2 px-3.5 text-lg font-medium transition-colors";

  return (
    <div>
      <div className="flex min-h-14 flex-wrap gap-2 border-b-2 border-ink/25 pb-2">
        {picked.map((index) => (
          <button
            key={index}
            type="button"
            disabled={checked}
            onClick={() => setPicked((prev) => prev.filter((i) => i !== index))}
            className={`${chip} ${!checked ? "border-cobalt bg-cobalt text-white" : right ? "border-leaf bg-leaf/10 text-leaf" : "border-pen bg-pen/5 text-pen"}`}
          >
            {item.words[index]}
          </button>
        ))}
      </div>
      {!checked && (
        <div className="mt-3 flex min-h-11 flex-wrap gap-2">
          {item.words.map(
            (word, index) =>
              !picked.includes(index) && (
                <button
                  key={index}
                  type="button"
                  onClick={() => setPicked((prev) => [...prev, index])}
                  className={`${chip} border-ink/20 bg-paper hover:border-accent`}
                >
                  {word}
                </button>
              ),
          )}
        </div>
      )}
      <div className="mt-4 flex min-h-11 flex-wrap items-center gap-3" aria-live="polite">
        {checked ? (
          <>
            <p className={`font-hand text-xl font-bold ${right ? "text-leaf" : "text-pen"}`}>{right ? t.common.correct : item.answer}</p>
            {!onChecked && (
              <Button
                variant="quiet"
                size="sm"
                onClick={() => {
                  setPicked([]);
                  setChecked(false);
                }}
              >
                {t.common.again}
              </Button>
            )}
          </>
        ) : (
          <Button
            disabled={picked.length < item.words.length}
            onClick={() => {
              setChecked(true);
              onChecked?.(right);
            }}
          >
            {t.common.check}
          </Button>
        )}
      </div>
    </div>
  );
}

/** Tasks one after another with a common result. */
function useSeries(total: number, onFinish?: (score: number) => void) {
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const answered = scores.length > index;
  return {
    index,
    scores,
    answered,
    finished: index >= total,
    add: (score: number) => {
      if (answered) return;
      const next = [...scores, score];
      setScores(next);
      if (next.length === total) onFinish?.(Math.round((next.reduce((a, b) => a + b, 0) / total) * 100));
    },
    next: () => setIndex((i) => i + 1),
    reset: () => {
      setIndex(0);
      setScores([]);
    },
  };
}

export function OrderSeries({ items, onFinish }: { items: WordOrder[] } & Finish) {
  const { t } = useHub();
  const series = useSeries(items.length, onFinish);
  if (series.finished) return <Score right={series.scores.filter((s) => s === 1).length} total={items.length} onAgain={series.reset} />;
  return (
    <div>
      <p className="mb-3 text-ink-soft">
        {series.index + 1} / {items.length}
      </p>
      <OrderTask key={series.index} item={items[series.index]} onChecked={(right) => series.add(right ? 1 : 0)} />
      {series.answered && (
        <Button className="mt-3" onClick={series.next}>
          {t.common.next}
        </Button>
      )}
    </div>
  );
}

/* ---------- Dictation ---------- */

export function Dictation({ sentences, onFinish }: { sentences: string[] } & Finish) {
  const { t } = useHub();
  const series = useSeries(sentences.length, onFinish);
  const [text, setText] = useState("");
  const sentence = sentences[series.index];

  if (series.finished) return <Score right={series.scores.filter((s) => s === 1).length} total={sentences.length} onAgain={series.reset} />;

  const check = () => {
    const mistakes = sameAnswer(text, sentence) ? 0 : countCorrections(diffWords(text.trim(), sentence));
    series.add(Math.max(0, 1 - mistakes / wordCount(sentence)));
  };

  return (
    <div className="space-y-4">
      <p className="text-ink-soft">
        {series.index + 1} / {sentences.length}. {t.student.listenTask}
      </p>
      <div className="flex gap-2">
        <ListenButton text={sentence} />
        <ListenButton text={sentence} rate={0.6} label={t.common.slower} />
      </div>
      {series.answered ? (
        <>
          <p className="text-xl" role="status">
            {sameAnswer(text, sentence) ? (
              <span className="font-hand font-bold text-leaf">
                {t.common.correct}. {sentence}
              </span>
            ) : (
              <MarkedText before={text.trim()} after={sentence} />
            )}
          </p>
          <Button
            onClick={() => {
              setText("");
              series.next();
            }}
          >
            {t.common.next}
          </Button>
        </>
      ) : (
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) check();
          }}
        >
          <input
            aria-label={t.student.listenTask}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="field h-11 flex-1 text-lg"
          />
          <Button type="submit" disabled={!text.trim()}>
            {t.common.check}
          </Button>
        </form>
      )}
    </div>
  );
}

/* ---------- Matching pairs ---------- */

export function PairsTask({ pairs, onFinish, onAgain }: { pairs: { word: string; definition: string }[]; onAgain?: () => void } & Finish) {
  const { t } = useHub();
  const [active, setActive] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const right = useMemo(() => stableShuffle(pairs, pairs.map((p) => p.word).join()), [pairs]);
  const done = matched.length === pairs.length;

  const choose = (word: string) => {
    if (!active) return;
    if (active === word) {
      const next = [...matched, word];
      setMatched(next);
      setActive(null);
      setWrong(null);
      if (next.length === pairs.length) onFinish?.(percent(pairs.length, pairs.length + misses));
    } else {
      setMisses((n) => n + 1);
      setWrong(word);
    }
  };
  const cell =
    "min-h-12 w-full rounded-2xl border-2 px-4 py-2 text-left transition-colors disabled:border-leaf disabled:bg-leaf/10 disabled:text-leaf";

  return (
    <div className="space-y-5">
      <p className="text-ink-soft">{t.student.pairsTask}</p>
      <div className="grid grid-cols-[2fr_3fr] gap-3 sm:gap-6">
        <div className="space-y-2">
          {pairs.map(({ word }) => (
            <button
              key={word}
              type="button"
              disabled={matched.includes(word)}
              aria-pressed={active === word}
              onClick={() => {
                setActive(word);
                setWrong(null);
              }}
              className={`${cell} font-semibold ${active === word ? "border-cobalt bg-cobalt text-white" : "border-ink/15 hover:border-accent"}`}
            >
              {word}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map(({ word, definition }) => (
            <button
              key={word}
              type="button"
              disabled={matched.includes(word)}
              onClick={() => choose(word)}
              className={`${cell} ${wrong === word ? "border-pen bg-pen/5 text-pen" : "border-ink/15 hover:border-accent"} ${active ? "" : "cursor-default"}`}
            >
              {definition}
            </button>
          ))}
        </div>
      </div>
      {done && <Score right={pairs.length} total={pairs.length + misses} onAgain={onAgain} />}
    </div>
  );
}
