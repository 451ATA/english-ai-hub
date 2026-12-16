"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Layers, ShieldCheck, Globe, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-4">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
          ABOUT ENGLISH AI HUB
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F7F5FA]">
          Precision technology for modern English teaching and learning.
        </h1>
        <p className="text-base sm:text-lg text-[#9D96AA] leading-relaxed">
          English AI Hub combines editorial clarity, bilingual English–Kazakh support, and structured AI workflows so teachers save preparation hours while students practice actively across speaking, reading, listening, grammar, vocabulary, and writing.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {[
          {
            icon: Sparkles,
            title: "AI Living Textbook Core",
            desc: "Turns static PDFs, textbook photos, or lesson topics into an interactive 8-tab digital unit with CEFR A1–B2 adaptation and instant answer feedback.",
          },
          {
            icon: Layers,
            title: "Teacher Studio Architecture",
            desc: "Eight specialized content generators share one personalization profile (Grades 5–11, CEFR A1–B2) with real PDF & DOCX export.",
          },
          {
            icon: Globe,
            title: "English & Kazakh Bilingualism",
            desc: "Switch UI navigation between English and Kazakh anytime, with Kazakh vocabulary translations embedded inside Living Textbook units.",
          },
          {
            icon: ShieldCheck,
            title: "Transparent AI Architecture",
            desc: "Server-side API routes keep secrets off the client and clearly label Studio Demo Mode versus Live AI API mode when environment keys are connected.",
          },
        ].map((item) => (
          <div key={item.title} className="studio-card p-6 space-y-3">
            <item.icon className="h-5 w-5 text-[#A855F7]" />
            <h2 className="font-display text-xl font-semibold text-[#F7F5FA]">{item.title}</h2>
            <p className="text-sm text-[#9D96AA] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="studio-card p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#F7F5FA]">
            Ready to test the seminar workflow?
          </h3>
          <p className="text-sm text-[#9D96AA] mt-1">
            Upload a textbook page or load a built-in Grade 8 unit in AI Living Textbook.
          </p>
        </div>
        <Link
          href="/living-textbook"
          className="inline-flex items-center gap-2 rounded-xl bg-[#A855F7] px-5 py-3 text-sm font-semibold text-[#05030A] hover:bg-[#C084FC] transition shrink-0"
        >
          <span>Open Living Textbook</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
