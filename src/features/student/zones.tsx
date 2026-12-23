"use client";

import { useState } from "react";
import { readChoices, type QuizItem } from "@/ai/exercises";
import { Quiz } from "@/components/practice/Quiz";
import { Dictation, ListenButton, OrderSeries, PairsTask } from "@/components/practice/tasks";
import { Button, Choice } from "@/components/ui/controls";
import { DICTIONARY } from "@/content/dictionary";
import { DICTATIONS, GRAMMAR_SETS, ORDER_SENTENCES, READINGS } from "@/content/practice";
import { useAi } from "@/lib/ai-client";
import { percent } from "@/lib/progress";
import { obj } from "@/lib/doc";
import { scramble } from "@/lib/text-tools";
import { useHub } from "@/state/hub";
import type { Skill } from "@/types";

/** Zones are shown only after the page has loaded, so a random choice is safe here. */
const sample = <T,>(items: readonly T[], count: number): T[] => {
  const pool = [...items];
  return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
};

function useRecord(skill: Skill, label: string) {
  const { addResult, notify, t } = useHub();
  return (score: number) => {
    addResult({ skill, label, score });
    notify(`${t.student.saved}: ${score}%`);
  };
}

/* ---------- Grammar ---------- */

export function GrammarZone() {
  const { t, engine, profile } = useHub();
  const [rule, setRule] = useState(GRAMMAR_SETS[0].rule);
  const [extra, setExtra] = useState<QuizItem[] | null>(null);
  const set = GRAMMAR_SETS.find((s) => s.rule === rule)!;
  const record = useRecord("grammar", rule);
  const { state, run, reset } = useAi();
  const busy = state.status === "waiting" || state.status === "writing";

  const more = async () => {
    const answer = await run("/api/ai/student", { action: "practice", rule, topic: profile.topic, level: profile.level });
    const items = readChoices(obj(answer?.data).questions);
    if (items.length) setExtra(items);
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="panel !p-5">
        <Choice
          label={t.zones.grammar.name}
          hideLabel
          value={rule}
          options={GRAMMAR_SETS.map((s) => ({ value: s.rule, label: s.rule }))}
          onChange={(next) => {
            reset();
            setExtra(null);
            setRule(next);
          }}
        />
      </div>
      <div className="panel">
        <p className="font-display text-2xl font-extrabold leading-relaxed tracking-tight">
          <span className="marked">{set.formula}</span>
        </p>
        <p className="mb-8 mt-3 max-w-[60ch] text-lg leading-relaxed">{set.note}</p>
        <Quiz key={`${rule}-${extra ? extra[0].prompt : "ready"}`} items={extra ?? set.items} onFinish={record} />
        <div className="mt-10 space-y-2">
          <Button variant="quiet" disabled={busy || engine?.kind === "builtin"} onClick={more}>
            {busy ? t.student.thinking : t.student.moreQuestions}
          </Button>
          {engine?.kind === "builtin" && <p className="text-sm text-ink-soft">{t.student.needsModel}</p>}
          {state.status === "error" && <p className="text-pen">{state.error === "busy" ? t.common.tooMany : t.student.failed}</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Words ---------- */

export function WordsZone() {
  const { t, progress, addWord } = useHub();
  const deal = () =>
    sample(
      Object.keys(DICTIONARY).filter((w) => !progress.words.includes(w)),
      8,
    );
  const [deck, setDeck] = useState(deal);
  const [total, setTotal] = useState(deck.length);
  const [shown, setShown] = useState(false);
  const [repeated, setRepeated] = useState<string[]>([]);
  const record = useRecord("vocabulary", t.zones.vocabulary.name);

  if (!deck.length) {
    return (
      <div className="panel space-y-5">
        <p className="display text-4xl">{t.student.cardsDone}</p>
        <Button
          onClick={() => {
            const next = deal();
            setDeck(next);
            setTotal(next.length);
            setRepeated([]);
          }}
        >
          {t.student.newCards}
        </Button>
      </div>
    );
  }

  const word = deck[0];
  const [pos, definition, kz] = DICTIONARY[word];
  const answer = (known: boolean) => {
    setShown(false);
    if (!known) {
      setRepeated((prev) => (prev.includes(word) ? prev : [...prev, word]));
      setDeck([...deck.slice(1), word]);
      return;
    }
    if (!repeated.includes(word)) addWord(word);
    if (deck.length === 1) record(percent(total - repeated.length, total));
    setDeck(deck.slice(1));
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div aria-hidden className="mb-4 h-2 overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-leaf transition-all duration-300"
          style={{ width: `${((total - deck.length) / total) * 100}%` }}
        />
      </div>
      <p className="sr-only">
        {total - deck.length} / {total}
      </p>
      <div key={word} className="arrive min-h-[19rem] rounded-hero bg-cobalt p-8 text-white shadow-float sm:p-10">
        <p className="display text-[clamp(2.5rem,8vw,4.5rem)]">{word}</p>
        <p className="mt-2 italic text-white/80">{pos}</p>
        <div aria-live="polite">
          {shown && (
            <>
              <p lang="kk" className="mt-6 text-2xl font-semibold text-marker">
                {kz}
              </p>
              <p className="mt-1 text-lg">{definition}</p>
            </>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {shown ? (
          <>
            <Button size="lg" onClick={() => answer(true)}>
              {t.student.know}
            </Button>
            <Button size="lg" variant="quiet" onClick={() => answer(false)}>
              {t.student.repeat}
            </Button>
          </>
        ) : (
          <Button size="lg" variant="marker" onClick={() => setShown(true)}>
            {t.student.showMeaning}
          </Button>
        )}
        <span className="self-center">
          <ListenButton text={word} />
        </span>
      </div>
    </div>
  );
}

/* ---------- Reading ---------- */

export function ReadingZone() {
  const { t, profile } = useHub();
  const [title, setTitle] = useState(() => (READINGS.find((r) => r.level === profile.level) ?? READINGS[0]).title);
  const reading = READINGS.find((r) => r.title === title)!;
  const record = useRecord("reading", title);
  return (
    <div className="space-y-4">
      <Choice
        label={t.zones.reading.name}
        hideLabel
        value={title}
        options={READINGS.map((r) => ({ value: r.title, label: `${r.title}, ${r.level}` }))}
        onChange={setTitle}
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <article className="panel">
          <h2 className="mb-5 text-3xl font-extrabold tracking-tight">{reading.title}</h2>
          <div className="max-w-[62ch] space-y-4 text-lg leading-[1.75]">
            {reading.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-5">
            <ListenButton text={reading.paragraphs.join(" ")} />
          </div>
        </article>
        <div className="panel">
          <Quiz key={title} items={reading.items} onFinish={record} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Listening ---------- */

const DICTATION_LEVELS = Object.keys(DICTATIONS).map((level) => ({ value: level, label: level }));

export function ListeningZone() {
  const { t, profile } = useHub();
  const [level, setLevel] = useState<string>(profile.level in DICTATIONS ? profile.level : "A2");
  const record = useRecord("listening", `${t.zones.listening.text}, ${level}`);
  return (
    <div className="space-y-4">
      <Choice label={t.common.level} hideLabel value={level} options={DICTATION_LEVELS} onChange={setLevel} />
      <div className="panel">
        <div className="max-w-3xl">
          <Dictation key={level} sentences={DICTATIONS[level]} onFinish={record} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Games ---------- */

const dealPairs = () => sample(Object.entries(DICTIONARY), 6).map(([word, [, definition]]) => ({ word, definition }));

export function GamesZone() {
  const { t } = useHub();
  const [game, setGame] = useState<"order" | "pairs">("order");
  const [items] = useState(() => sample(ORDER_SENTENCES, 5).map(scramble));
  const [pairs, setPairs] = useState(dealPairs);
  const recordOrder = useRecord("grammar", t.student.wordOrder);
  const recordPairs = useRecord("vocabulary", t.student.pairs);
  return (
    <div className="space-y-4">
      <Choice
        label={t.zones.games.name}
        hideLabel
        value={game}
        options={[
          { value: "order", label: t.student.wordOrder },
          { value: "pairs", label: t.student.pairs },
        ]}
        onChange={setGame}
      />
      <div className="panel">
        <div className="max-w-4xl">
          {game === "order" ? (
            <OrderSeries items={items} onFinish={recordOrder} />
          ) : (
            <PairsTask key={pairs[0].word} pairs={pairs} onFinish={recordPairs} onAgain={() => setPairs(dealPairs())} />
          )}
        </div>
      </div>
    </div>
  );
}
