"use client";

import Link from "next/link";
import { useHub } from "@/state/hub";
import { NAV } from "./Header";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useHub();
  return (
    <footer className="wrap flex flex-col gap-6 pb-10 pt-16 md:flex-row md:items-center md:justify-between print:hidden">
      <div className="flex items-center gap-3">
        <Logo className="size-10" />
        <div>
          <p className="font-display font-extrabold tracking-tight">English AI Hub</p>
          <p className="text-sm text-ink-soft">{t.footer}</p>
        </div>
      </div>
      <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] text-ink-soft">
        {[...NAV, ["settings", "/settings"] as const, ["about", "/about"] as const].map(([key, href]) => (
          <Link key={key} href={href} className="rounded underline-offset-4 hover:text-ink hover:underline">
            {t.nav[key]}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
