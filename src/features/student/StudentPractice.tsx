"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { ComponentType } from "react";
import { PageHead } from "@/components/layout/PageHead";
import { PAGE_ICONS, ZONE_ICONS } from "@/components/tool-icons";
import type { ZoneId } from "@/lib/i18n";
import { useHub } from "@/state/hub";
import { SpeakingZone } from "./SpeakingZone";
import { WritingZone } from "./WritingZone";
import { GamesZone, GrammarZone, ListeningZone, ReadingZone, WordsZone } from "./zones";

const ZONES: [ZoneId, ComponentType][] = [
  ["speaking", SpeakingZone],
  ["writing", WritingZone],
  ["grammar", GrammarZone],
  ["vocabulary", WordsZone],
  ["reading", ReadingZone],
  ["listening", ListeningZone],
  ["games", GamesZone],
];

export function StudentPractice() {
  const { t, ready } = useHub();
  const router = useRouter();
  const wanted = useSearchParams().get("zone");
  const [zone, Zone] = ZONES.find(([id]) => id === wanted) ?? ZONES[0];

  return (
    <>
      <PageHead title={t.student.title} lead={t.student.lead} icon={PAGE_ICONS.student} tone="marker" />
      <nav aria-label={t.student.title} className="wrap">
        <div className="scroll-row -mx-4 px-4 sm:-mx-6 sm:px-6 lg:grid lg:grid-cols-7">
          {ZONES.map(([id]) => {
            const Icon = ZONE_ICONS[id];
            const on = id === zone;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => router.replace(`/student?zone=${id}`, { scroll: false })}
                className={`flex shrink-0 items-center gap-3 rounded-3xl px-4 py-3 text-left transition ${on ? "bg-marker text-night" : "bg-paper hover:bg-ice"}`}
              >
                <Icon aria-hidden className="size-6 shrink-0" />
                <span>
                  <span className="block font-semibold leading-tight">{t.zones[id].name}</span>
                  <span className={`block whitespace-nowrap text-sm lg:whitespace-normal lg:leading-tight ${on ? "" : "text-ink-soft"}`}>
                    {t.zones[id].text}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      <div className="wrap min-h-[32rem] pt-4">{ready && <Zone key={zone} />}</div>
    </>
  );
}
