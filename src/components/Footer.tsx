"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useHub } from "@/context/HubContext";
import { t } from "@/lib/i18n";

export function Footer() {
  const { language, aiMode, aiProviderLabel } = useHub();
  const copy = t(language);

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#05030A]/90 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#A855F7]/35 bg-[#110D1C]">
                <Sparkles className="h-4 w-4 text-[#A855F7]" />
              </div>
              <span className="font-display text-base font-semibold text-[#F7F5FA]">
                {copy.brand}
              </span>
            </div>
            <p className="text-sm text-[#9D96AA] leading-relaxed">
              Teach smarter. Learn better. Create with AI. Designed for English classrooms, Grades 5–11, and CEFR A1–B2 mastery.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0A0812] px-3 py-1.5 text-xs text-[#9D96AA]">
              <span className={`h-2 w-2 rounded-full ${aiMode === "live" ? "bg-[#A855F7]" : "bg-[#7E22CE]"}`} />
              <span>{aiProviderLabel}</span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9D96AA]">
              Workspaces
            </p>
            <ul className="space-y-2 text-sm text-[#9D96AA]">
              <li><Link href="/teacher" className="hover:text-[#A855F7] transition">Teacher AI Workspace</Link></li>
              <li><Link href="/student" className="hover:text-[#A855F7] transition">Student Learning Space</Link></li>
              <li><Link href="/living-textbook" className="hover:text-[#A855F7] transition">AI Living Textbook</Link></li>
              <li><Link href="/tools" className="hover:text-[#A855F7] transition">AI Tools Hub</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9D96AA]">
              Platform
            </p>
            <ul className="space-y-2 text-sm text-[#9D96AA]">
              <li><Link href="/resources" className="hover:text-[#A855F7] transition">Teaching Resources</Link></li>
              <li><Link href="/progress" className="hover:text-[#A855F7] transition">My Progress</Link></li>
              <li><Link href="/settings" className="hover:text-[#A855F7] transition">Settings & Profile</Link></li>
              <li><Link href="/about" className="hover:text-[#A855F7] transition">About & Architecture</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9D96AA]">
              Curriculum Calibration
            </p>
            <p className="text-sm text-[#9D96AA] leading-relaxed">
              Supports Grades 5–11, CEFR A1–B2, English & Kazakh bilingual workflows, and instant PDF/DOCX export.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9D96AA]">
          <span>© 2026 English AI Hub — Smart Teaching & Learning</span>
          <span>Obsidian & Violet Studio Edition</span>
        </div>
      </div>
    </footer>
  );
}
