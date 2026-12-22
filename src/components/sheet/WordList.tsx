"use client";

import type { Word } from "@/lib/doc";
import { useHub } from "@/state/hub";

/** A translation from a model is shown in handwriting with a hint, so it is not taken for a checked one. */
export function WordList({ words }: { words: Word[] }) {
  const { t } = useHub();
  return (
    <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
      {words.map((word) => (
        <div key={word.word}>
          <dt>
            <span className="font-display text-lg font-bold">{word.word}</span>{" "}
            {word.pos && <span className="text-sm italic text-ink-soft">{word.pos}</span>}
          </dt>
          {word.kz && (
            <dd lang="kk" className="font-medium text-accent">
              {word.kz}
              {!word.kzChecked && <span className="block text-sm font-normal text-pen">{t.textbook.unchecked}</span>}
            </dd>
          )}
          {word.definition && <dd>{word.definition}</dd>}
          {word.example && <dd className="mt-0.5 text-[0.95rem] text-ink-soft">{word.example}</dd>}
        </div>
      ))}
    </dl>
  );
}
