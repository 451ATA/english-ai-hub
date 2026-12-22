"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useHub } from "@/state/hub";
import type { Language } from "@/types";
import { EngineChip } from "./EngineChip";
import { Logo } from "./Logo";

export const NAV = [
  ["teacher", "/teacher"],
  ["student", "/student"],
  ["textbook", "/living-textbook"],
  ["library", "/resources"],
  ["progress", "/progress"],
] as const;

export function Header() {
  const { t } = useHub();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  const links = NAV.map(([key, href]) => {
    const current = path.startsWith(href);
    return (
      <Link
        key={key}
        href={href}
        aria-current={current ? "page" : undefined}
        className={`whitespace-nowrap rounded-full px-3.5 py-2 font-medium transition ${current ? "bg-cobalt text-white" : "hover:bg-ink/[0.07]"}`}
      >
        {t.nav[key]}
      </Link>
    );
  });

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 print:hidden">
      <div className="mx-auto max-w-[82rem] rounded-[1.75rem] bg-paper/85 p-2 shadow-float backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2.5 rounded-full pr-2">
            <Logo className="size-11" />
            <span className="whitespace-nowrap font-display text-lg font-extrabold tracking-tight">English AI Hub</span>
          </Link>
          <nav aria-label={t.nav.menu} className="ml-2 hidden items-center gap-0.5 text-[0.95rem] lg:flex">
            {links}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="hidden sm:block">
              <EngineChip />
            </div>
            <LanguageSwitch />
            <div className="hidden min-[420px]:block">
              <ThemeSwitch />
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? t.nav.close : t.nav.menu}
              className="grid size-10 place-items-center rounded-full hover:bg-ink/[0.07] lg:hidden"
            >
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
            </button>
          </div>
        </div>
        {open && (
          <nav aria-label={t.nav.menu} className="arrive flex flex-col gap-1 px-1 pb-2 pt-3 text-lg lg:hidden">
            {links}
            <div className="mt-2 flex items-center justify-between sm:hidden">
              <EngineChip />
              <div className="min-[420px]:hidden">
                <ThemeSwitch />
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

function ThemeSwitch() {
  const { t, theme, setTheme } = useHub();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      aria-label={dark ? t.nav.light : t.nav.dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-10 place-items-center rounded-full transition hover:bg-ink/[0.07]"
    >
      {dark ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </button>
  );
}

function LanguageSwitch() {
  const { lang, setLang } = useHub();
  const options: [Language, string, string][] = [
    ["en", "EN", "English"],
    ["kz", "ҚАЗ", "Қазақша"],
  ];
  return (
    <div className="flex h-10 rounded-full bg-ink/[0.07] p-1 text-sm font-semibold">
      {options.map(([code, short, full]) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          aria-label={full}
          onClick={() => setLang(code)}
          className={`rounded-full px-2.5 transition ${lang === code ? "bg-paper shadow-sm dark:bg-cobalt" : "text-ink-soft hover:text-ink"}`}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
