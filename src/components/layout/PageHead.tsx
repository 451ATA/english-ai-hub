import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Every section has its own colour, the same one as its tile on the home page. */
const TONES = {
  cobalt: "bg-cobalt text-white",
  marker: "bg-marker text-night",
  sky: "bg-sky",
  mint: "bg-mint",
  peach: "bg-peach",
  lilac: "bg-lilac",
} as const;

interface Props {
  title: string;
  lead?: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  children?: ReactNode;
}

export function PageHead({ title, lead, icon: Icon, tone = "cobalt", children }: Props) {
  return (
    <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-4 pb-7 pt-8 sm:pb-9 sm:pt-12 print:hidden">
      {Icon && (
        <span aria-hidden className={`grid size-16 shrink-0 place-items-center rounded-[1.35rem] sm:size-20 sm:rounded-3xl ${TONES[tone]}`}>
          <Icon className="size-8 sm:size-9" strokeWidth={2.1} />
        </span>
      )}
      <div className="min-w-0 flex-1 basis-72">
        <h1 className="display text-[clamp(2.25rem,5.2vw,3.9rem)]">{title}</h1>
        {lead && <p className="mt-2 max-w-[60ch] text-lg text-ink-soft">{lead}</p>}
      </div>
      {children}
    </div>
  );
}
