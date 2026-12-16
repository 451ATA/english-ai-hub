"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Globe,
  Menu,
  X,
  Settings,
  BarChart3,
  Cpu,
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { t } from "@/lib/i18n";

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, aiMode } = useHub();
  const copy = t(language);
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryLinks = [
    { href: "/", label: copy.nav.home },
    { href: "/teacher", label: copy.nav.teachers },
    { href: "/student", label: copy.nav.students },
    { href: "/living-textbook", label: copy.nav.livingTextbook, highlight: true },
    { href: "/resources", label: copy.nav.resources },
    { href: "/about", label: copy.nav.about },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05030A]/85 backdrop-blur-xl no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#A855F7]/40 bg-[#110D1C] shadow-purple-sm transition group-hover:border-[#A855F7]">
            <Sparkles className="h-4 w-4 text-[#A855F7]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-semibold tracking-tight text-[#F7F5FA]">
              {copy.brand}
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#9D96AA]">
              {copy.brandSub}
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {primaryLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-[#A855F7]/12 text-[#A855F7] border border-[#A855F7]/30"
                    : item.highlight
                    ? "text-[#F7F5FA] hover:text-[#A855F7] hover:bg-white/[0.04]"
                    : "text-[#9D96AA] hover:text-[#F7F5FA] hover:bg-white/[0.04]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            href="/settings"
            title={aiMode === "live" ? copy.common.liveBadge : copy.common.demoBadge}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A0812] px-2.5 py-1.5 text-[11px] font-medium text-[#9D96AA] hover:border-[#A855F7]/30 hover:text-[#F7F5FA] transition"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                aiMode === "live" ? "bg-[#A855F7] animate-pulse" : "bg-[#7E22CE]"
              }`}
            />
            <span>{aiMode === "live" ? "Live AI" : "Demo"}</span>
          </Link>

          <Link
            href="/tools"
            className="p-2 rounded-xl border border-white/10 bg-[#0A0812] text-[#9D96AA] hover:text-[#A855F7] hover:border-[#A855F7]/30 transition"
            title={copy.nav.tools}
          >
            <Cpu className="h-4 w-4" />
          </Link>
          <Link
            href="/progress"
            className="p-2 rounded-xl border border-white/10 bg-[#0A0812] text-[#9D96AA] hover:text-[#A855F7] hover:border-[#A855F7]/30 transition"
            title={copy.nav.progress}
          >
            <BarChart3 className="h-4 w-4" />
          </Link>
          <Link
            href="/settings"
            className="p-2 rounded-xl border border-white/10 bg-[#0A0812] text-[#9D96AA] hover:text-[#A855F7] hover:border-[#A855F7]/30 transition"
            title={copy.nav.settings}
          >
            <Settings className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "kz" : "en")}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A0812] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#F7F5FA] hover:border-[#A855F7]/40 transition"
          >
            <Globe className="h-3.5 w-3.5 text-[#A855F7]" />
            <span>{language === "en" ? "EN" : "ҚАЗ"}</span>
          </button>

          <Link
            href="/living-textbook"
            className="rounded-xl bg-[#A855F7] px-4 py-2 text-sm font-semibold text-[#05030A] transition hover:bg-[#C084FC] shadow-purple-sm"
          >
            {copy.nav.getStarted}
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "kz" : "en")}
            className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0A0812] px-2.5 py-1.5 text-xs font-semibold text-[#F7F5FA]"
          >
            <Globe className="h-3.5 w-3.5 text-[#A855F7]" />
            <span>{language === "en" ? "EN" : "ҚАЗ"}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="rounded-xl border border-white/10 bg-[#110D1C] p-2 text-[#F7F5FA]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#0A0812] px-4 py-4 space-y-2">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                isActive(item.href)
                  ? "bg-[#A855F7]/12 text-[#A855F7] border border-[#A855F7]/30"
                  : "text-[#F7F5FA] hover:bg-white/5"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
            <Link
              href="/tools"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-white/10 bg-[#110D1C] px-3 py-2 text-center text-xs text-[#9D96AA]"
            >
              {copy.nav.tools}
            </Link>
            <Link
              href="/progress"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-white/10 bg-[#110D1C] px-3 py-2 text-center text-xs text-[#9D96AA]"
            >
              {copy.nav.progress}
            </Link>
            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border border-white/10 bg-[#110D1C] px-3 py-2 text-center text-xs text-[#9D96AA]"
            >
              {copy.nav.settings}
            </Link>
          </div>
          <Link
            href="/living-textbook"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block w-full rounded-xl bg-[#A855F7] px-4 py-2.5 text-center text-sm font-semibold text-[#05030A]"
          >
            {copy.nav.getStarted}
          </Link>
        </div>
      )}
    </header>
  );
}
