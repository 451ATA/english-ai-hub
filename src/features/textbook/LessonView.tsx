"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { readChoices, readTrueFalse } from "@/ai/exercises";
import type { SectionId } from "@/ai/textbook";
import { PageHead } from "@/components/layout/PageHead";
import { Quiz } from "@/components/practice/Quiz";
import { Dictation, GapTask, ListenButton, OrderSeries } from "@/components/practice/tasks";
import { HighlightedText } from "@/components/sheet/HighlightedText";
import { SheetToolbar } from "@/components/sheet/SheetToolbar";
import { WordList } from "@/components/sheet/WordList";
import { PAGE_ICONS } from "@/components/tool-icons";
import { Button } from "@/components/ui/controls";
import { gapsFromText, splitSentences, wordOrderFromText } from "@/lib/text-tools";
import { useHub } from "@/state/hub";
import { textbookToDoc, type TextbookLesson } from "./to-doc";
import { useLesson, type SectionState } from "./use-lesson";

const ORDER = ["text", "vocabulary", "practice", "quiz", "grammar", "speaking", "levels"] as const;
type PartId = (typeof ORDER)[number];

export function LessonView({ title, text, saved, onClose }: { title: string; text: string; saved?: TextbookLesson; onClose: () => void }) {
  const { t, profile, saveMaterial, addResult, notify } = useHub();
  const { data, states, retry, busy } = useLesson(text, profile, saved?.data);
  const words = data.vocabulary?.words ?? [];

  const own = useMemo(
    () => ({
      gaps: gapsFromText(text),
      order: wordOrderFromText(text),
      dictation: splitSentences(text)
        .filter((s) => s.split(" ").length <= 22)
        .slice(0, 3),
    }),
    [text],
  );
  const quiz = useMemo(() => [...readChoices(data.quiz?.choice), ...readTrueFalse(data.quiz?.trueFalse)], [data.quiz]);
  const practice = useMemo(() => readChoices(data.grammar?.practice), [data.grammar]);

  const heading = data.overview?.title || title;
  const doc = textbookToDoc({ title: heading, text, data }, [`Grade ${profile.grade}`, profile.level]);
  const record = (skill: "reading" | "grammar" | "listening" | "vocabulary") => (score: number) => {
    addResult({ skill, label: heading, score });
    notify(`${t.student.saved}: ${score}%`);
  };

  const save = () => {
    saveMaterial({
      title: heading,
      tool: "living-textbook",
      grade: profile.grade,
      level: profile.level,
      topic: title,
      mode: Object.values(states).some((s) => s.kind && s.kind !== "builtin") ? "live" : "demo",
      summary: t.textbook.lead,
      content: { v: 2, doc, lesson: { title: heading, text, data } satisfies TextbookLesson },
    });
    notify(t.common.saved);
  };

  const parts: Record<PartId, { from?: SectionId; body: ReactNode }> = {
    text: {
      body: (
        <div className="space-y-8">
          {data.overview?.summary && <p className="max-w-[60ch] text-xl leading-relaxed">{data.overview.summary}</p>}
          <div>
            <HighlightedText text={text} words={words} hint={t.home.textbookTap} className="max-w-[65ch] text-lg leading-[1.8]" />
            <ListenButton text={text} />
          </div>
          <Bullets title={t.textbook.ideas} items={data.overview?.ideas} />
          <Bullets title={t.textbook.objectives} items={data.overview?.objectives} />
        </div>
      ),
    },
    vocabulary: {
      from: "vocabulary",
      body: words.length ? (
        <WordList words={words} />
      ) : states.vocabulary.status === "done" ? (
        <p className="text-ink-soft">{t.textbook.noWords}</p>
      ) : null,
    },
    quiz: { from: "quiz", body: states.quiz.status === "done" && quiz.length ? <Quiz items={quiz} onFinish={record("reading")} /> : null },
    practice: {
      body: (
        <div className="space-y-14">
          {own.gaps.length > 0 && (
            <Task title={t.textbook.gaps}>
              <GapTask items={own.gaps} onFinish={record("vocabulary")} />
            </Task>
          )}
          {own.order.length > 0 && (
            <Task title={t.textbook.order}>
              <OrderSeries items={own.order} onFinish={record("grammar")} />
            </Task>
          )}
          {own.dictation.length > 0 && (
            <Task title={t.textbook.dictation}>
              <Dictation sentences={own.dictation} onFinish={record("listening")} />
            </Task>
          )}
        </div>
      ),
    },
    grammar: {
      from: "grammar",
      body: data.grammar?.structure ? (
        <div className="space-y-6">
          <div>
            <p className="text-lg font-semibold">{data.grammar.structure}</p>
            <p className="my-2 font-display text-2xl font-extrabold tracking-tight">
              <span className="marked">{data.grammar.formula}</span>
            </p>
            <p className="max-w-[62ch] text-lg leading-relaxed">{data.grammar.explanation}</p>
          </div>
          <Bullets items={data.grammar.examples} />
          {states.grammar.status === "done" && practice.length > 0 && <Quiz items={practice} onFinish={record("grammar")} />}
        </div>
      ) : null,
    },
    speaking: {
      from: "speaking",
      body: data.speaking?.questions.length ? (
        <div className="space-y-8">
          <ol className="list-decimal space-y-2 pl-6 text-lg leading-relaxed marker:font-semibold marker:text-accent">
            {data.speaking.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          {data.speaking.scene && (
            <Task title={t.textbook.rolePlay}>
              <p className="max-w-[62ch] text-lg">{data.speaking.scene}</p>
              <p className="mt-3 text-lg">
                <b>A.</b> {data.speaking.roleA}
              </p>
              <p className="mt-1 text-lg">
                <b>B.</b> {data.speaking.roleB}
              </p>
            </Task>
          )}
          {(data.speaking.keywords?.length ?? 0) > 0 && (
            <Task title={t.textbook.keywords}>
              <p className="flex flex-wrap gap-x-5 gap-y-1 font-hand text-2xl font-semibold text-accent">
                {data.speaking.keywords!.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </p>
            </Task>
          )}
        </div>
      ) : null,
    },
    levels: {
      from: "levels",
      body: data.levels?.simple ? (
        <div className="grid gap-10 lg:grid-cols-2">
          {(["simple", "advanced"] as const).map((key) => (
            <Task key={key} title={t.textbook[key]}>
              <p className="whitespace-pre-line text-lg leading-[1.75]">{data.levels![key]}</p>
            </Task>
          ))}
        </div>
      ) : null,
    },
  };

  return (
    <>
      <PageHead title={heading} icon={PAGE_ICONS.textbook} tone="sky">
        <Button variant="paper" onClick={onClose}>
          {t.textbook.newText}
        </Button>
      </PageHead>
      <div className="wrap grid items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="space-y-4 self-start lg:sticky lg:top-24">
          <nav aria-label={heading} className="panel !p-3">
            <ul className="scroll-row lg:flex-col lg:gap-0.5">
              {ORDER.map((id) => {
                const state = parts[id].from ? states[parts[id].from] : null;
                return (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="flex items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2 font-medium transition hover:bg-ice"
                    >
                      {t.textbook.sections[id]}
                      {state?.status === "writing" && <span className="writing" aria-label={t.textbook.writing} />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <SheetToolbar doc={doc} disabled={busy} onSave={save} />
        </div>
        <div className="min-w-0 space-y-4">
          {ORDER.map((id) => {
            const { from, body } = parts[id];
            return (
              <section key={id} id={id} className="panel">
                <h2 className="mb-6 text-3xl font-extrabold tracking-tight">{t.textbook.sections[id]}</h2>
                {body}
                {from && <PartStatus state={states[from]} empty={!body} onRetry={() => retry(from)} />}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

function PartStatus({ state, empty, onRetry }: { state: SectionState; empty: boolean; onRetry: () => void }) {
  const { t } = useHub();
  if (state.status === "waiting") return <p className="text-ink-soft">{t.textbook.waiting}</p>;
  if (state.status === "writing" && empty) return <p className="writing font-hand text-xl text-accent">{t.textbook.writing} </p>;
  if (state.status === "needs-model") {
    return (
      <p className="max-w-[60ch] text-ink-soft">
        {t.textbook.needsModel}{" "}
        <Link href="/settings#engine" className="font-semibold text-accent underline underline-offset-4">
          {t.home.engineCta}
        </Link>
      </p>
    );
  }
  if (state.status === "failed") {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-pen">{t.textbook.failedPart}</p>
        <Button size="sm" variant="quiet" onClick={onRetry}>
          {t.textbook.retry}
        </Button>
      </div>
    );
  }
  return null;
}

function Task({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-xl font-bold tracking-tight">{title}</h3>
      {children}
    </div>
  );
}

function Bullets({ title, items }: { title?: string; items?: string[] }) {
  if (!items?.length) return null;
  const list = (
    <ul className="max-w-[62ch] list-disc space-y-1.5 pl-5 text-lg leading-relaxed marker:text-accent">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
  return title ? <Task title={title}>{list}</Task> : list;
}
