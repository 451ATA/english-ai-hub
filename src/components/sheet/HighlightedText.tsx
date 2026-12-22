"use client";

import { useState } from "react";
import type { Word } from "@/lib/doc";
import { lemma } from "@/lib/text-tools";

const matchWord = (token: string, words: Word[]) => {
  const lower = token.toLowerCase();
  const base = lemma(token);
  return words.find((w) => {
    if (w.word === base || w.word === lower) return true;
    const stem = w.word.replace(/[ey]$/, "");
    return !w.kzChecked && stem.length > 3 && lower.startsWith(stem) && lower.length - stem.length <= 3;
  });
};

/** A text where the words to learn are marked. Choosing one opens its card. */
export function HighlightedText({ text, words, hint, className = "" }: { text: string; words: Word[]; hint: string; className?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const card = words.find((w) => w.word === open);

  return (
    <div>
      <div className={`space-y-4 ${className}`}>
        {text.split(/\n{2,}/).map((paragraph, p) => (
          <p key={p}>
            {paragraph.split(/([A-Za-z]+)/).map((token, i) => {
              const word = /^[A-Za-z]/.test(token) ? matchWord(token, words) : undefined;
              if (!word) return token;
              return (
                <button
                  key={i}
                  type="button"
                  aria-expanded={open === word.word}
                  onClick={() => setOpen(open === word.word ? null : word.word)}
                  className={`rounded-md px-1 transition ${open === word.word ? "bg-cobalt text-white" : "bg-marker text-night hover:bg-[#FFE066]"}`}
                >
                  {token}
                </button>
              );
            })}
          </p>
        ))}
      </div>
      <div aria-live="polite" className="mt-5 min-h-[5.5rem] border-t border-ink/15 pt-4">
        {card ? (
          <>
            <p>
              <span className="font-display text-xl font-bold">{card.word}</span> <span className="italic text-ink-soft">{card.pos}</span>{" "}
              <span lang="kk" className="text-lg font-semibold text-accent">
                {card.kz}
              </span>
            </p>
            <p>{card.definition}</p>
          </>
        ) : (
          <p className="text-ink-soft">{hint}</p>
        )}
      </div>
    </div>
  );
}
