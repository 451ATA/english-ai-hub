"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { firstQuestion } from "@/ai/student";
import { getTool, initialOptions, TOOLS } from "@/ai/tools";
import { Bubble } from "@/components/chat/Bubble";
import { MarkedText } from "@/components/marks/MarkedText";
import { OrderTask } from "@/components/practice/tasks";
import { HighlightedText } from "@/components/sheet/HighlightedText";
import { Sheet } from "@/components/sheet/Sheet";
import { TOOL_ICONS, ZONE_ICONS } from "@/components/tool-icons";
import { buttonClass } from "@/components/ui/controls";
import { SAMPLES } from "@/content/samples";
import { EngineTiers } from "@/features/settings/EngineTiers";
import { checkText } from "@/lib/grammar-rules";
import { scramble, wordsFromText } from "@/lib/text-tools";
import { useHub } from "@/state/hub";
import type { ZoneId } from "@/lib/i18n";
import type { ToolId } from "@/types";
import { SentenceChecker } from "./SentenceChecker";

const TEXT = SAMPLES[0].text.split("\n\n")[1];
const SHOWN = ["urban", "resident", "community", "sustainable", "adopt", "recycle", "conserve"];
const WORDS = wordsFromText(TEXT, 40).filter((w) => SHOWN.includes(w.word));
const ORDER = scramble("She is the best player in our team.");
const SAID = "Last summer I go to Astana by train.";

export function Home() {
  const { t, engine } = useHub();
  const title = "display text-[clamp(2.1rem,3.9vw,3.4rem)]";
  return (
    <div className="space-y-4 px-3 pt-4 sm:px-5">
      <Hero />
      <div className="mx-auto grid max-w-[82rem] gap-4 lg:grid-cols-12">
        <TeacherTile />

        <section className="flex flex-col rounded-hero bg-marker p-6 text-night sm:p-9 lg:col-span-5">
          <h2 className={title}>{t.home.studentTitle}</h2>
          <p className="mt-4 max-w-[44ch] text-lg">{t.home.studentText}</p>
          <div className="mt-8 rounded-panel bg-paper p-5 text-ink sm:p-6">
            <h3 className="mb-4 text-lg font-bold tracking-tight">{t.home.studentGame}</h3>
            <OrderTask item={ORDER} />
          </div>
          <ul className="mb-6 mt-5 flex flex-wrap gap-2">
            {(Object.keys(ZONE_ICONS) as ZoneId[]).map((zone) => {
              const Icon = ZONE_ICONS[zone];
              return (
                <li key={zone}>
                  <Link
                    href={`/student?zone=${zone}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-night/10 px-4 font-medium transition hover:bg-night hover:text-white"
                  >
                    <Icon aria-hidden className="size-4" />
                    {t.zones[zone].name}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/student" className={`${buttonClass("night", "lg")} mt-auto self-start`}>
            {t.home.studentCta}
          </Link>
        </section>

        <section className="flex flex-col rounded-hero bg-mint p-6 sm:p-9 lg:col-span-5">
          <h2 className={title}>{t.home.speakingTitle}</h2>
          <p className="mt-4 max-w-[44ch] text-lg">{t.home.speakingText}</p>
          <div className="mb-6 mt-8 space-y-3 rounded-panel bg-paper p-5">
            <Bubble from="partner">{firstQuestion("Travel")}</Bubble>
            <Bubble from="student">
              <MarkedText before={SAID} after={checkText(SAID).corrected} />
            </Bubble>
          </div>
          <Link href="/student?zone=speaking" className={`${buttonClass("night", "lg")} mt-auto self-start`}>
            {t.home.speakingCta}
          </Link>
        </section>

        <section className="grid gap-8 rounded-hero bg-sky p-6 sm:p-9 lg:col-span-7">
          <div>
            <h2 className={title}>{t.home.textbookTitle}</h2>
            <p className="mt-4 max-w-[56ch] text-lg">{t.home.textbookText}</p>
          </div>
          <div className="rounded-panel bg-paper p-5 sm:p-7">
            <HighlightedText text={TEXT} words={WORDS} hint={t.home.textbookTap} className="text-lg leading-[1.75]" />
          </div>
          <Link href="/living-textbook" className={`${buttonClass("night", "lg")} self-end justify-self-start`}>
            {t.home.textbookCta}
          </Link>
        </section>

        <section className="on-cobalt rounded-hero bg-night p-6 text-white ring-1 ring-white/10 sm:p-10 lg:col-span-12">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
            <h2 className={`${title} max-w-[18ch]`}>{t.home.engineTitle}</h2>
            <Link href="/settings#engine" className={buttonClass("marker", "lg")}>
              {engine?.kind === "local" ? t.nav.settings : t.home.engineCta}
            </Link>
          </div>
          <EngineTiers onDark />
        </section>
      </div>
    </div>
  );
}

function Hero() {
  const { t } = useHub();
  return (
    <section className="on-cobalt relative mx-auto max-w-[82rem] overflow-hidden rounded-hero bg-cobalt text-white">
      <div aria-hidden className="squared absolute inset-0" />
      <div className="relative px-6 pb-7 pt-9 sm:px-10 sm:pb-10 sm:pt-12">
        <h1 className="display text-[clamp(3.3rem,15.4vw,13.4rem)] font-black leading-none tracking-[-0.055em]">
          <span className="sr-only">English AI Hub</span>
          <span aria-hidden className="block whitespace-nowrap">
            I{" "}
            <span className="relative inline-block">
              am
              <svg
                viewBox="0 0 100 50"
                preserveAspectRatio="none"
                className="absolute -left-[6%] top-[27%] h-1/2 w-[112%] overflow-visible"
              >
                <path
                  d="M2 34 C 24 22, 40 36, 58 25 S 88 14, 99 17"
                  pathLength={1}
                  fill="none"
                  stroke="#FFD426"
                  strokeWidth={8}
                  strokeLinecap="round"
                  className="draw"
                />
              </svg>
              <span className="appear absolute left-0 top-[122%] origin-top-left -rotate-3 whitespace-nowrap font-hand text-[clamp(1.15rem,0.15em,2.25rem)] font-semibold leading-none tracking-normal text-marker sm:top-[103%]">
                {t.home.heroNote}
              </span>
            </span>{" "}
            agree
          </span>
        </h1>
        <div className="mt-16 grid items-end gap-8 lg:mt-20 lg:grid-cols-[5fr_6fr] lg:gap-14">
          <div>
            <p className="max-w-[40ch] text-xl leading-relaxed">{t.home.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/teacher" className={buttonClass("marker", "lg")}>
                {t.home.teacherCta}
              </Link>
              <Link
                href="/student"
                className="inline-flex h-14 items-center rounded-full bg-white/15 px-8 text-lg font-semibold transition hover:bg-white/25"
              >
                {t.home.studentCta}
              </Link>
            </div>
          </div>
          <SentenceChecker />
        </div>
      </div>
    </section>
  );
}

function TeacherTile() {
  const { t } = useHub();
  const [active, setActive] = useState<ToolId>("lesson-plan");
  const tool = getTool(active)!;
  const request = { grade: 8, level: "B1", topic: "Smart cities", options: initialOptions(tool) } as const;

  return (
    <section className="relative overflow-hidden rounded-hero bg-paper p-6 sm:p-9 lg:col-span-7">
      <h2 className="display text-[clamp(2.1rem,3.9vw,3.4rem)]">{t.home.teacherTitle}</h2>
      <p className="mt-4 max-w-[56ch] text-lg text-ink-soft">{t.home.teacherText}</p>
      <ul className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TOOLS.map(({ id }) => {
          const Icon = TOOL_ICONS[id];
          const on = active === id;
          return (
            <li key={id}>
              <Link
                href={`/teacher?tool=${id}`}
                onMouseEnter={() => setActive(id)}
                onFocus={() => setActive(id)}
                className={`group flex h-full flex-col gap-4 rounded-3xl p-4 transition ${on ? "bg-cobalt text-white" : "bg-canvas hover:bg-ice"}`}
              >
                <span className="flex items-start justify-between">
                  <Icon aria-hidden className="size-6" />
                  <ArrowUpRight aria-hidden className={`size-4 ${on ? "" : "opacity-0"}`} />
                </span>
                <span className="font-semibold leading-tight">{t.tools[id].name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {/* The top of a real sheet, so the tile shows what the chosen tool makes. */}
      <div aria-hidden inert className="mx-auto -mb-9 mt-7 hidden h-[19rem] overflow-hidden rounded-t-panel sm:block">
        <div className="rounded-t-panel ring-1 ring-ink/10">
          <Sheet doc={tool.toDoc(tool.template(request), request)} showAnswers />
        </div>
      </div>
    </section>
  );
}
