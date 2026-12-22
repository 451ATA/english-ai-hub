import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

/** One message of a talk. The partner is on the left, the student on the right. */
export function Bubble({ from, children, action }: { from: "partner" | "student"; children: ReactNode; action?: ReactNode }) {
  if (from === "student") {
    return <div className="ml-auto w-fit max-w-[min(38rem,88%)] rounded-3xl rounded-br-lg bg-ice px-5 py-3.5 text-lg">{children}</div>;
  }
  return (
    <div className="flex max-w-[min(42rem,94%)] items-end gap-2.5">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-cobalt text-white">
        <Sparkles className="size-[1.1rem]" />
      </span>
      <div className="w-fit rounded-3xl rounded-bl-lg bg-canvas px-5 py-3.5 text-lg leading-relaxed">{children}</div>
      {action}
    </div>
  );
}

export const Dots = ({ label }: { label: string }) => (
  <span role="status" aria-label={label} className="dots flex h-7 items-center gap-1.5">
    {[0, 1, 2].map((i) => (
      <span key={i} className="size-2.5 rounded-full bg-accent" />
    ))}
  </span>
);
