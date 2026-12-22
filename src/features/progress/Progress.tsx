"use client";

import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { PAGE_ICONS, ZONE_ICONS } from "@/components/tool-icons";
import { buttonClass } from "@/components/ui/controls";
import { plural } from "@/lib/i18n";
import { skillAverage, streak } from "@/lib/progress";
import { useHub } from "@/state/hub";
import { SKILLS } from "@/types";

export function Progress() {
  const { t, ready, lang, progress } = useHub();
  const { results, words } = progress;
  const empty = !results.length && !words.length;
  const days = streak(results);

  return (
    <>
      <PageHead title={t.progress.title} lead={t.progress.lead} icon={PAGE_ICONS.progress} tone="mint" />
      {ready && empty && (
        <div className="wrap">
          <div className="panel py-16 sm:px-12 sm:py-20">
            <h2 className="display text-4xl sm:text-5xl">{t.progress.empty}</h2>
            <p className="mt-4 text-lg text-ink-soft">{t.progress.emptyText}</p>
            <Link href="/student" className={`${buttonClass("primary", "lg")} mt-8`}>
              {t.home.studentCta}
            </Link>
          </div>
        </div>
      )}
      {ready && !empty && (
        <div className="wrap grid items-start gap-4 lg:grid-cols-3">
          <Tile value={results.length} label={plural(results.length, t.progress.exercises)} tone="bg-marker text-night" />
          <Tile value={days} label={plural(days, t.progress.days)} tone="bg-peach" />
          <Tile value={words.length} label={plural(words.length, t.progress.learned)} tone="bg-lilac" />

          <section className={`panel ${results.length ? "lg:col-span-2" : "lg:col-span-3"}`}>
            <h2 className="mb-6 text-2xl font-extrabold tracking-tight">{t.progress.skills}</h2>
            <ul className="space-y-5">
              {SKILLS.map((skill) => {
                const average = skillAverage(results, skill);
                const Icon = ZONE_ICONS[skill];
                return (
                  <li key={skill} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-4">
                    <Link href={`/student?zone=${skill}`} className="flex items-center gap-2.5 rounded font-semibold hover:text-accent">
                      <Icon aria-hidden className="size-5 shrink-0 text-accent" />
                      {t.zones[skill].name}
                    </Link>
                    <span aria-hidden className="h-3.5 overflow-hidden rounded-full bg-ink/[0.08]">
                      <span className="block h-full rounded-full bg-cobalt" style={{ width: `${average ?? 0}%` }} />
                    </span>
                    <span className="min-w-[6.5rem] text-right tabular-nums">
                      {average === null ? <span className="text-ink-soft">{t.progress.notYet}</span> : <b>{average}%</b>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {results.length > 0 && (
            <section className="panel">
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">{t.progress.recent}</h2>
              <ul className="divide-y divide-ink/10">
                {results
                  .slice(-10)
                  .reverse()
                  .map((r) => (
                    <li key={r.at + r.label} className="grid grid-cols-[1fr_auto] gap-x-4 py-3">
                      <span className="font-semibold">{t.zones[r.skill].name}</span>
                      <span className="order-last col-span-2 text-sm text-ink-soft">
                        {r.label}, {new Date(r.at).toLocaleDateString(lang === "kz" ? "kk-KZ" : "en-GB", { day: "numeric", month: "long" })}
                      </span>
                      <span className="text-right font-bold tabular-nums">{r.score}%</span>
                    </li>
                  ))}
              </ul>
            </section>
          )}

          {words.length > 0 && (
            <section className="panel lg:col-span-3">
              <h2 className="mb-4 text-2xl font-extrabold tracking-tight">{t.progress.wordsTitle}</h2>
              <p className="flex flex-wrap gap-2 text-lg font-medium">
                {words.map((w) => (
                  <span key={w} className="rounded-full bg-lilac px-4 py-1.5">
                    {w}
                  </span>
                ))}
              </p>
            </section>
          )}
        </div>
      )}
    </>
  );
}

const Tile = ({ value, label, tone }: { value: number; label: string; tone: string }) => (
  <p className={`flex items-end justify-between gap-4 rounded-panel p-6 ${tone}`}>
    <b className="display text-6xl tabular-nums">{value}</b>
    <span className="max-w-[9rem] pb-1 text-right text-lg font-medium leading-tight">{label}</span>
  </p>
);
