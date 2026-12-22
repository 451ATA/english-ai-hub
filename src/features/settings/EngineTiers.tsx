"use client";

import { Cloud, Laptop, SpellCheck2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useHub } from "@/state/hub";
import type { EngineKind } from "@/types";

/** The three ways the site can answer, in the order it tries them. */
export function EngineTiers({ details, onDark }: { details?: Partial<Record<EngineKind, ReactNode>>; onDark?: boolean }) {
  const { t, engine } = useHub();
  const tiers: [EngineKind, LucideIcon, string, string][] = [
    ["local", Laptop, t.settings.localName, t.settings.localText],
    ["cloud", Cloud, t.settings.cloudName, t.settings.cloudText],
    ["builtin", SpellCheck2, t.settings.builtinName, t.settings.builtinText],
  ];
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {tiers.map(([kind, Icon, name, text]) => {
        const active = engine?.kind === kind;
        return (
          <div key={kind} className={`rounded-panel p-6 ${onDark ? "bg-white/[0.07]" : "bg-canvas"} ${active ? "ring-2 ring-marker" : ""}`}>
            <div className="flex min-h-8 items-center justify-between gap-3">
              <Icon aria-hidden className="size-7" />
              {active && <span className="rounded-full bg-marker px-3 py-1 text-sm font-semibold text-night">{t.settings.engineNow}</span>}
            </div>
            <h3 className="mt-5 text-2xl font-bold tracking-tight">{name}</h3>
            <p className="mt-2 leading-relaxed opacity-80">{text}</p>
            {details?.[kind]}
          </div>
        );
      })}
    </div>
  );
}
