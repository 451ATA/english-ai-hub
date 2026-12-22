import type { ReactNode } from "react";
import { diffWords } from "@/lib/diff";
import type { Issue } from "@/lib/grammar-rules";

/** The student's own text with the teacher's red pen over it. */
export function MarkedText({ before, after }: { before: string; after: string }) {
  const parts = diffWords(before, after);
  const out: ReactNode[] = [];
  parts.forEach((part, i) => {
    if (part.type === "same") out.push(part.text);
    else if (part.type === "del") {
      const next = parts[i + 1];
      out.push(
        next?.type === "ins" ? (
          <ruby key={i} className="fix">
            <del className="struck">{part.text}</del>
            <rt>
              <ins>{next.text}</ins>
            </rt>
          </ruby>
        ) : (
          <del key={i} className="struck">
            {part.text}
          </del>
        ),
      );
    } else if (parts[i - 1]?.type !== "del") {
      out.push(
        /^[^\p{L}\p{N}]+$/u.test(part.text) ? (
          <ins key={i} className="font-bold text-pen no-underline">
            {part.text}
          </ins>
        ) : (
          <ruby key={i} className="fix">
            <span aria-hidden className="text-pen">
              ‸
            </span>
            <rt>
              <ins>{part.text}</ins>
            </rt>
          </ruby>
        ),
      );
    }
  });
  return <span className="whitespace-pre-wrap leading-[2.1]">{out}</span>;
}

export function Reasons({ issues }: { issues: Issue[] }) {
  return (
    <ul className="space-y-1.5">
      {issues.map((issue, i) => (
        <li key={i}>
          {issue.original && <span className="struck text-ink-soft">{issue.original}</span>}{" "}
          <span className="font-semibold">{issue.suggestion}</span>
          {issue.reason && <span className="ml-1.5 text-ink-soft">{issue.reason}</span>}
        </li>
      ))}
    </ul>
  );
}
