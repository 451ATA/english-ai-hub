"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Layers,
  BookOpen,
  FileText,
  Sliders,
  CheckSquare,
  BookMarked,
  Gamepad2,
  ClipboardCheck,
  MessageSquare,
  PenTool,
  ArrowRight,
} from "lucide-react";
import { TeacherWorkspaceView, TeacherSectionId } from "@/components/teacher/TeacherWorkspaceView";

const quickCards: {
  id: TeacherSectionId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "lesson-plan", title: "AI Lesson Planner", desc: "Full 45–90 min classroom plans", icon: Layers },
  { id: "grammar", title: "Grammar Generator", desc: "Rules, tables & common mistakes", icon: BookOpen },
  { id: "worksheet", title: "Worksheet Generator", desc: "Printable exercises & keys", icon: FileText },
  { id: "differentiation", title: "Differentiation", desc: "3-tier Beginner to Advanced", icon: Sliders },
  { id: "test", title: "Test Generator", desc: "Multi-section summative exams", icon: CheckSquare },
  { id: "reading", title: "Reading Generator", desc: "Passages, vocab & questions", icon: BookMarked },
  { id: "game", title: "Game Generator", desc: "Playable classroom competitions", icon: Gamepad2 },
  { id: "assessment", title: "AI Assessment", desc: "Analytic rubrics & descriptors", icon: ClipboardCheck },
];

export default function ToolsWorkspacePage() {
  const [selectedTool, setSelectedTool] = useState<TeacherSectionId | null>(null);

  if (selectedTool) {
    return (
      <div className="space-y-4">
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSelectedTool(null)}
            className="rounded-xl border border-white/10 bg-[#0A0812] px-3.5 py-2 text-xs font-medium text-[#9D96AA] hover:text-[#A855F7] transition"
          >
            ← Back to AI Tools Directory
          </button>
        </div>
        <TeacherWorkspaceView key={selectedTool} initialTab={selectedTool} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
            AI TOOLS WORKSPACE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F5FA]">
            Every AI generator in one unified studio
          </h1>
          <p className="text-sm sm:text-base text-[#9D96AA]">
            Launch any specialized teacher generator, open the AI Living Textbook, or jump to student speaking and writing coaches.
          </p>
        </div>
        <Link
          href="/living-textbook"
          className="inline-flex items-center gap-2 rounded-xl bg-[#A855F7] px-5 py-3 text-sm font-semibold text-[#05030A] hover:bg-[#C084FC] shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>AI Living Textbook</span>
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {quickCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setSelectedTool(card.id)}
            className="studio-card p-6 text-left flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0A0812] text-[#A855F7]">
                <card.icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-base font-semibold text-[#F7F5FA] group-hover:text-[#A855F7] transition">
                {card.title}
              </h2>
              <p className="text-xs text-[#9D96AA]">{card.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A855F7]">
              <span>Launch Tool</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Link href="/student" className="studio-card p-6 flex items-center justify-between gap-4 group">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#A855F7]/30 bg-[#A855F7]/10 text-[#A855F7]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F7F5FA] group-hover:text-[#A855F7] transition">
                Student AI Speaking Partner
              </h3>
              <p className="text-xs text-[#9D96AA]">Interactive text & voice dialogues with live grammar corrections</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#A855F7]" />
        </Link>

        <Link href="/student" className="studio-card p-6 flex items-center justify-between gap-4 group">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#A855F7]/30 bg-[#A855F7]/10 text-[#A855F7]">
              <PenTool className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F7F5FA] group-hover:text-[#A855F7] transition">
                Student AI Writing Assistant
              </h3>
              <p className="text-xs text-[#9D96AA]">Grammar & spelling analysis plus vocabulary upgrades</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#A855F7]" />
        </Link>
      </div>
    </div>
  );
}
