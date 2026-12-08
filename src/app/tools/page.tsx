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
            className="rounded-xl border border-white/10 bg-[#080D0A] px-3.5 py-2 text-xs font-medium text-[#929D96] hover:text-[#00E68A] transition"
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
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00E68A]">
            AI TOOLS WORKSPACE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F7F5]">
            Every AI generator in one unified studio
          </h1>
          <p className="text-sm sm:text-base text-[#929D96]">
            Launch any specialized teacher generator, open the AI Living Textbook, or jump to student speaking and writing coaches.
          </p>
        </div>
        <Link
          href="/living-textbook"
          className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-3 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] shrink-0"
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#080D0A] text-[#00E68A]">
                <card.icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-base font-semibold text-[#F5F7F5] group-hover:text-[#00E68A] transition">
                {card.title}
              </h2>
              <p className="text-xs text-[#929D96]">{card.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00E68A]">
              <span>Launch Tool</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Link href="/student" className="studio-card p-6 flex items-center justify-between gap-4 group">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F5F7F5] group-hover:text-[#00E68A] transition">
                Student AI Speaking Partner
              </h3>
              <p className="text-xs text-[#929D96]">Interactive text & voice dialogues with live grammar corrections</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#00E68A]" />
        </Link>

        <Link href="/student" className="studio-card p-6 flex items-center justify-between gap-4 group">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A]">
              <PenTool className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F5F7F5] group-hover:text-[#00E68A] transition">
                Student AI Writing Assistant
              </h3>
              <p className="text-xs text-[#929D96]">Grammar & spelling analysis plus vocabulary upgrades</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#00E68A]" />
        </Link>
      </div>
    </div>
  );
}
