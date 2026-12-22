"use client";

import { Info } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/layout/PageHead";
import { buttonClass } from "@/components/ui/controls";
import { useHub } from "@/state/hub";

export function About() {
  const { t } = useHub();
  return (
    <>
      <PageHead title={t.about.title} lead={t.about.lead} icon={Info} tone="lilac" />
      <div className="wrap">
        <dl className="grid gap-4 md:grid-cols-2">
          {t.about.points.map(([title, text], i) => (
            <div key={title} className={`space-y-3 rounded-panel p-7 sm:p-9 ${["bg-paper", "bg-peach", "bg-mint", "bg-paper"][i]}`}>
              <dt className="font-display text-2xl font-bold leading-tight tracking-tight">{title}</dt>
              <dd className="text-lg leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
        <Link href="/living-textbook" className={`${buttonClass("primary", "lg")} mt-8`}>
          {t.home.textbookCta}
        </Link>
      </div>
    </>
  );
}

export function NotFound() {
  const { t } = useHub();
  return (
    <div className="wrap pt-6">
      <div className="panel py-20 sm:px-12">
        <h1 className="display text-5xl sm:text-7xl">{t.notFound.title}</h1>
        <p className="mt-5 text-lg text-ink-soft">{t.notFound.text}</p>
        <Link href="/" className={`${buttonClass("primary", "lg")} mt-8`}>
          {t.notFound.home}
        </Link>
      </div>
    </div>
  );
}
