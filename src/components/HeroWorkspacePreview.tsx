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
      className="relative rounded-[20px] border border-white/12 bg-[#0A0812]/95 p-4 sm:p-5 shadow-purple backdrop-blur-xl"
    >
      {/* Top studio bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A855F7]" />
          <span className="text-xs font-medium tracking-wide text-[#F7F5FA]">
            AI Living Textbook • Grade 8 • B1
          </span>
        </div>
        <span className="rounded-lg border border-[#A855F7]/30 bg-[#A855F7]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#A855F7]">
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
                ? "bg-[#A855F7] text-[#05030A] font-semibold"
                : "bg-[#110D1C] text-[#9D96AA] border border-white/10 hover:text-[#F7F5FA]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Dynamic interactive preview body */}
      {activeTab === "Living Textbook" && (
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#110D1C] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#A855F7] font-semibold">
                Textbook Source Page
              </span>
              <BookOpen className="h-3.5 w-3.5 text-[#A855F7]" />
            </div>
            <p className="font-display text-sm font-semibold text-[#F7F5FA]">
              Unit 4: Smart Green Neighborhoods
            </p>
            <p className="text-xs leading-relaxed text-[#9D96AA]">
              Modern eco-districts combine solar rooftops and intelligent transit. If planners design walkable streets, communities thrive.
            </p>
            <div className="pt-1 flex items-center gap-2 text-[11px] text-[#A855F7]">
              <Volume2 className="h-3.5 w-3.5" />
              <span>Audio + A1/B1/B2 Adaptation Ready</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#110D1C] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#9D96AA] font-semibold">
                AI Lesson Extraction
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[#A855F7]" />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-[#0A0812] px-3 py-2 border border-white/5">
                <span className="text-[#9D96AA]">Grammar Focus</span>
                <span className="text-[#F7F5FA] font-medium">First Conditional</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#0A0812] px-3 py-2 border border-white/5">
                <span className="text-[#9D96AA]">Target Vocabulary</span>
                <span className="text-[#A855F7] font-medium">8 Terms + KZ</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#0A0812] px-3 py-2 border border-white/5">
                <span className="text-[#9D96AA]">Interactive Modules</span>
                <span className="text-[#F7F5FA] font-medium">8 Tabs Built</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Exercises" && (
        <div className="rounded-2xl border border-white/10 bg-[#110D1C] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#A855F7] font-semibold">
              Instant Comprehension Check
            </span>
            <span className="text-xs text-[#9D96AA]">1 / 5</span>
          </div>
          <p className="text-sm text-[#F7F5FA]">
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
                      ? "border-[#A855F7] bg-[#A855F7]/15 text-[#A855F7]"
                      : "border-amber-400/50 bg-amber-400/10 text-amber-300"
                    : "border-white/10 bg-[#0A0812] text-[#9D96AA] hover:text-[#F7F5FA]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {selectedChoice && (
            <div className="flex items-center gap-2 text-xs text-[#A855F7] pt-1">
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
            <div key={card.word} className="rounded-2xl border border-white/10 bg-[#110D1C] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#F7F5FA]">{card.word}</span>
                <span className="rounded-md bg-[#A855F7]/10 px-2 py-0.5 text-[10px] text-[#A855F7]">
                  {card.kz}
                </span>
              </div>
              <p className="text-xs text-[#9D96AA] leading-relaxed">{card.def}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "Lesson Engine" && (
        <div className="rounded-2xl border border-white/10 bg-[#110D1C] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#A855F7]" />
              <span className="text-sm font-display font-semibold text-[#F7F5FA]">
                45-Min Teacher Plan Ready
              </span>
            </div>
            <span className="text-xs text-[#A855F7]">PDF • DOCX</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Warm-Up", val: "6 min" },
              { label: "Core Task", val: "26 min" },
              { label: "Assessment", val: "13 min" },
            ].map((block) => (
              <div key={block.label} className="rounded-xl bg-[#0A0812] border border-white/10 p-2.5">
                <div className="text-[11px] text-[#9D96AA]">{block.label}</div>
                <div className="font-display text-sm font-semibold text-[#F7F5FA]">{block.val}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
