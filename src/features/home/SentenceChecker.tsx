"use client";

import { useState } from "react";
import { MarkedText, Reasons } from "@/components/marks/MarkedText";
import { Button } from "@/components/ui/controls";
import { checkText } from "@/lib/grammar-rules";
import { useHub } from "@/state/hub";

const EXAMPLE = "My sister like to listen music in Sunday.";

export function SentenceChecker() {
  const { t } = useHub();
  const [text, setText] = useState(EXAMPLE);
  const [marked, setMarked] = useState<string | null>(null);
  const result = marked === null ? null : checkText(marked);

  return (
    <div className="rounded-panel bg-paper p-5 text-ink shadow-float sm:p-7">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) setMarked(text.trim());
        }}
      >
        <label htmlFor="sentence" className="font-display text-xl font-bold tracking-tight">
          {t.home.checkTitle}
        </label>
        <textarea
          id="sentence"
          rows={2}
          maxLength={400}
          value={text}
          spellCheck={false}
          onChange={(e) => {
            setText(e.target.value);
            setMarked(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          className="field mt-3 resize-none py-3 text-xl leading-relaxed"
        />
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Button type="submit" disabled={!text.trim()}>
            {t.home.checkButton}
          </Button>
          <p className="text-sm text-ink-soft">{t.home.checkHint}</p>
        </div>
      </form>
      <div aria-live="polite">
        {result && marked && (
          <div className="mt-5 arrive border-t border-ink/15 pt-4">
            {result.issues.length ? (
              <>
                <p className="text-2xl font-medium">
                  <MarkedText before={marked} after={result.corrected} />
                </p>
                <div className="mt-3">
                  <Reasons issues={result.issues} />
                </div>
              </>
            ) : (
              <p className="font-hand text-xl font-bold text-leaf">{t.common.noMistakes}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
