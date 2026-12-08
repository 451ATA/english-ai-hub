"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Sparkles, CheckCircle2, Layers, Volume2 } from "lucide-react";

const previewTabs = ["Living Textbook", "Exercises", "Vocabulary", "Lesson Engine"] as const;

export function HeroWorkspacePreview() {
  const [activeTab, setActiveTab] = useState<(typeof previewTabs)[number]>("Living Textbook");
  const [selectedChoice, setSelectedChoice] = useState<string | null>("sustainable");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
      className="relative rounded-[20px] border border-white/12 bg-[#080D0A]/95 p-4 sm:p-5 shadow-emerald backdrop-blur-xl"
    >
      {/* Top studio bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00E68A]" />
          <span className="text-xs font-medium tracking-wide text-[#F5F7F5]">
            AI Living Textbook • Grade 8 • B1
          </span>
        </div>
        <span className="rounded-lg border border-[#00E68A]/30 bg-[#00E68A]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#00E68A]">
          Studio Preview
        </span>
      </div>

      {/* Mode tabs */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {previewTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              activeTab === tab
                ? "bg-[#00E68A] text-[#030604] font-semibold"
                : "bg-[#0D1511] text-[#929D96] border border-white/10 hover:text-[#F5F7F5]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Dynamic interactive preview body */}
      {activeTab === "Living Textbook" && (
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#0D1511] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#00E68A] font-semibold">
                Textbook Source Page
              </span>
              <BookOpen className="h-3.5 w-3.5 text-[#00E68A]" />
            </div>
            <p className="font-display text-sm font-semibold text-[#F5F7F5]">
              Unit 4: Smart Green Neighborhoods
            </p>
            <p className="text-xs leading-relaxed text-[#929D96]">
              Modern eco-districts combine solar rooftops and intelligent transit. If planners design walkable streets, communities thrive.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-[#00E68A]">
              <Volume2 className="h-3.5 w-3.5" />
              <span>Audio + A1/B1/B2 Adaptation Ready</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D1511] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#929D96] font-semibold">
                AI Lesson Extraction
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[#00E68A]" />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-[#080D0A] px-3 py-2 border border-white/5">
                <span className="text-[#929D96]">Grammar Focus</span>
                <span className="text-[#F5F7F5] font-medium">First Conditional</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#080D0A] px-3 py-2 border border-white/5">
                <span className="text-[#929D96]">Target Vocabulary</span>
                <span className="text-[#00E68A] font-medium">8 Terms + KZ</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#080D0A] px-3 py-2 border border-white/5">
                <span className="text-[#929D96]">Interactive Modules</span>
                <span className="text-[#F5F7F5] font-medium">8 Tabs Built</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Exercises" && (
        <div className="rounded-2xl border border-white/10 bg-[#0D1511] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#00E68A] font-semibold">
              Instant Comprehension Check
            </span>
            <span className="text-xs text-[#929D96]">1 / 5</span>
          </div>
          <p className="text-sm text-[#F5F7F5]">
            Solar panels provide ___ energy that supports long-term city growth.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {["sustainable", "temporary", "fragile", "outdated"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedChoice(opt)}
                className={`rounded-xl px-3 py-2 text-left text-xs border transition ${
                  selectedChoice === opt
                    ? opt === "sustainable"
                      ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                      : "border-amber-400/50 bg-amber-400/10 text-amber-300"
                    : "border-white/10 bg-[#080D0A] text-[#929D96] hover:text-[#F5F7F5]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {selectedChoice && (
            <div className="flex items-center gap-2 text-xs text-[#00E68A] pt-1">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                {selectedChoice === "sustainable"
                  ? "Correct — 'sustainable' refers to renewable, long-term balance."
                  : "Try 'sustainable' — it describes energy that continues without exhausting resources."}
              </span>
            </div>
          )}
        </div>
      )}

      {activeTab === "Vocabulary" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { word: "sustainable", kz: "тұрақты", def: "able to continue long-term without harming resources" },
            { word: "conserve", kz: "үнемдеу", def: "to protect and use valuable energy or water carefully" },
          ].map((card) => (
            <div key={card.word} className="rounded-2xl border border-white/10 bg-[#0D1511] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#F5F7F5]">{card.word}</span>
                <span className="rounded-md bg-[#00E68A]/10 px-2 py-0.5 text-[10px] text-[#00E68A]">
                  {card.kz}
                </span>
              </div>
              <p className="text-xs text-[#929D96] leading-relaxed">{card.def}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "Lesson Engine" && (
        <div className="rounded-2xl border border-white/10 bg-[#0D1511] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#00E68A]" />
              <span className="text-sm font-display font-semibold text-[#F5F7F5]">
                45-Min Teacher Plan Ready
              </span>
            </div>
            <span className="text-xs text-[#00E68A]">PDF • DOCX</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Warm-Up", val: "6 min" },
              { label: "Core Task", val: "26 min" },
              { label: "Assessment", val: "13 min" },
            ].map((block) => (
              <div key={block.label} className="rounded-xl bg-[#080D0A] border border-white/10 p-2.5">
                <div className="text-[11px] text-[#929D96]">{block.label}</div>
                <div className="font-display text-sm font-semibold text-[#F5F7F5]">{block.val}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
