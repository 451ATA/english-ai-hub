"use client";

import React from "react";
import Link from "next/link";
import { Award, Flame, BookOpen, Clock, TrendingUp, ArrowRight } from "lucide-react";
import { useHub } from "@/context/HubContext";

export default function ProgressPage() {
  const { progress } = useHub();

  const skillEntries = Object.entries(progress.skills);
  const overallProgress = Math.round(
    skillEntries.reduce((acc, [, v]) => acc + v, 0) / Math.max(1, skillEntries.length)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00E68A]">
            MY PROGRESS & ANALYTICS
          </span>
          <h1 className="font-display text-3xl font-bold text-[#F5F7F5] mt-1">
            English Mastery Telemetry
          </h1>
        </div>
        <Link
          href="/student"
          className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-4 py-2.5 text-xs font-semibold text-[#030604] hover:bg-[#19f59d]"
        >
          <span>Continue Practicing</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Overall Mastery", val: `${overallProgress}%`, icon: TrendingUp },
          { label: "Completed Lessons", val: String(progress.completedLessons), icon: BookOpen },
          { label: "Vocabulary Learned", val: String(progress.vocabularyLearned), icon: Award },
          { label: "Learning Streak", val: `${progress.streakDays} Days`, icon: Flame },
        ].map((kpi) => (
          <div key={kpi.label} className="studio-card p-6 flex items-center justify-between">
            <div>
              <div className="text-xs text-[#929D96]">{kpi.label}</div>
              <div className="font-display text-3xl font-bold text-[#F5F7F5] mt-1">{kpi.val}</div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A]">
              <kpi.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Skill Development Bars */}
        <div className="lg:col-span-6 studio-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#F5F7F5]">Skill Development</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#929D96]">
              <Clock className="h-3.5 w-3.5 text-[#00E68A]" />
              {progress.totalMinutes} study mins
            </span>
          </div>
          <div className="space-y-4">
            {skillEntries.map(([skill, val]) => (
              <div key={skill} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="capitalize text-[#F5F7F5] font-medium">{skill}</span>
                  <span className="font-display font-semibold text-[#00E68A]">{val}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#087A49] to-[#00E68A] transition-all duration-500"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quiz Score Chart */}
        <div className="lg:col-span-6 studio-card p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#F5F7F5]">Recent Quiz Scores</h2>
          <div className="grid grid-cols-5 sm:grid-cols-6 gap-3 items-end h-52 pt-4">
            {progress.quizScores.slice(-6).map((q, idx) => (
              <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
                <span className="text-[11px] font-semibold text-[#00E68A]">{q.score}%</span>
                <div className="w-full max-w-[44px] rounded-t-xl bg-[#080D0A] border border-white/10 h-36 flex items-end overflow-hidden">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-[#087A49] to-[#00E68A]"
                    style={{ height: `${q.score}%` }}
                  />
                </div>
                <span className="text-[10px] text-[#929D96] text-center truncate w-full" title={q.label}>
                  {q.date}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-white/10">
            <div className="text-xs text-[#929D96] mb-2">Recently Mastered Words</div>
            <div className="flex flex-wrap gap-1.5">
              {progress.masteredWords.map((w) => (
                <span
                  key={w}
                  className="rounded-lg border border-[#00E68A]/25 bg-[#00E68A]/10 px-2.5 py-1 text-xs text-[#00E68A]"
                >
                  {w}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
