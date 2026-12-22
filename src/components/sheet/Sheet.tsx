import type { ReactNode } from "react";
import { MarkedText } from "@/components/marks/MarkedText";
import { letter, type Block, type LessonDoc } from "@/lib/doc";
import { WordList } from "./WordList";

/** Text with ___ drawn as a line to write on. */
export function GapText({ text }: { text: string }) {
  const parts = text.split(/_{2,}/);
  return parts.map((part, i) => (
    <span key={i}>
      {i > 0 && (
        <span className="gap-line">
          <span className="sr-only">gap</span>
        </span>
      )}
      {part}
    </span>
  ));
}

function Body({ block }: { block: Block }) {
  switch (block.t) {
    case "heading":
      return <h3 className="pt-5 text-xl font-bold tracking-tight">{block.text}</h3>;
    case "text":
      return <p className="max-w-[68ch] leading-relaxed">{block.text}</p>;
    case "passage":
      return (
        <div className="max-w-[65ch] space-y-3 text-lg leading-relaxed">
          {block.text.split(/\n+/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          className={`max-w-[68ch] space-y-1.5 pl-5 leading-relaxed marker:text-accent ${block.ordered ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              {item}
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-[0.95rem]">
            <thead>
              <tr>
                {block.head.map((cell, i) => (
                  <th key={i} scope="col" className="border-b-2 border-ink/40 py-2 pr-4 text-left align-bottom font-semibold">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (
                    <td key={i} className={`border-b border-ink/15 py-2.5 pr-4 align-top ${i === 0 ? "font-medium" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "words":
      return <WordList words={block.items} />;
    case "rule":
      return (
        <div>
          <p className="font-semibold">{block.title}</p>
          <p className="my-1 font-display text-xl font-bold">
            <span className="marked">{block.formula}</span>
          </p>
          <p className="max-w-[68ch] text-ink-soft">{block.note}</p>
        </div>
      );
    case "fix":
      return (
        <div>
          <p className="text-lg">
            <MarkedText before={block.wrong} after={block.right} />
          </p>
          <p className="text-ink-soft">{block.why}</p>
        </div>
      );
    case "question":
      return (
        <div className="flex gap-3">
          <span className="w-6 shrink-0 text-right font-semibold tabular-nums">{block.n}.</span>
          <div className="min-w-0 flex-1">
            <p className="leading-relaxed">
              <GapText text={block.prompt} />
            </p>
            {block.options && (
              <ul className="mt-1.5 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {block.options.map((option, i) => (
                  <li key={i}>
                    <span className="font-semibold text-accent">{letter(i)}</span> {option}
                  </li>
                ))}
              </ul>
            )}
            {Array.from({ length: block.lines ?? 0 }, (_, i) => (
              <div key={i} aria-hidden className="h-8 max-w-[34rem] border-b border-ink/30" />
            ))}
          </div>
        </div>
      );
    case "pairs":
      return (
        <ol className="grid max-w-[46rem] gap-y-1.5">
          {block.left.map((left, i) => (
            <li key={i} className="grid grid-cols-[minmax(7rem,1fr)_2fr] gap-4">
              <span>
                <span className="font-semibold">{i + 1}.</span> {left}
              </span>
              <span>
                <span className="font-semibold text-accent">{letter(i)}</span> {block.right[i]}
              </span>
            </li>
          ))}
        </ol>
      );
    case "note":
      return null;
  }
}

const answerOf = (block: Block) =>
  block.t === "question" ? { text: block.answer, why: block.why } : block.t === "pairs" ? { text: block.key, why: "" } : null;

/** Put a teacher's note next to the block it belongs to, not on a line of its own. */
function rows(blocks: Block[]) {
  const out: { block: Block; note?: string }[] = [];
  for (const block of blocks) {
    const last = out[out.length - 1];
    if (block.t === "note" && last) last.note = block.text;
    else if (block.t !== "note") out.push({ block });
  }
  return out;
}

export function Sheet({
  doc,
  showAnswers,
  writing,
  status,
}: {
  doc: LessonDoc;
  showAnswers?: boolean;
  writing?: boolean;
  status?: ReactNode;
}) {
  return (
    <article className="sheet pb-10 pt-8" aria-busy={writing}>
      <div className="sheet-row">
        <div className="sheet-margin" />
        <header className="sheet-body pb-2">
          {status}
          <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-accent sm:text-4xl">{doc.title}</h2>
          <p className="mt-2 text-ink-soft">{doc.meta.join(", ")}</p>
        </header>
      </div>
      {rows(doc.blocks).map(({ block, note }, i) => {
        const answer = showAnswers ? answerOf(block) : null;
        return (
          <div key={i} className="sheet-row">
            <aside className="sheet-margin">
              {note && <p className="py-2 text-accent">{note}</p>}
              {answer?.text && (
                <div className="py-2 text-pen">
                  <p className="font-bold">{answer.text}</p>
                  {answer.why && <p className="text-sm">{answer.why}</p>}
                </div>
              )}
            </aside>
            <div className="sheet-body py-2">
              <Body block={block} />
            </div>
          </div>
        );
      })}
      {writing && (
        <div className="sheet-row">
          <div className="sheet-margin" />
          <div className="sheet-body writing py-2" />
        </div>
      )}
    </article>
  );
}
