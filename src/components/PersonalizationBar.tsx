"use client";

import React from "react";
import { Sliders } from "lucide-react";
import { useHub } from "@/context/HubContext";
import { DifficultyLevel, EnglishLevel, ExerciseType, GradeLevel } from "@/types";

const GRADES: GradeLevel[] = [5, 6, 7, 8, 9, 10, 11];
const LEVELS: EnglishLevel[] = ["A1", "A2", "B1", "B2"];
const DIFFICULTIES: DifficultyLevel[] = ["Beginner", "Intermediate", "Advanced"];
const EXERCISE_TYPES: ExerciseType[] = [
  "Multiple Choice",
  "Fill in the Gap",
  "True / False",
  "Matching",
  "Short Answer",
  "Mixed",
];

export function PersonalizationBar({ compact = false }: { compact?: boolean }) {
  const { personalization, updatePersonalization } = useHub();

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0A0812]/90 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A855F7]">
          <Sliders className="h-3.5 w-3.5" />
          <span>Shared Personalization Profile</span>
        </div>
        <span className="text-[11px] text-[#9D96AA]">Synced across all AI tools</span>
      </div>

      <div className={`grid gap-3 ${compact ? "sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-6"}`}>
        <div>
          <label className="block text-[11px] text-[#9D96AA] mb-1">Grade (5–11)</label>
          <select
            value={personalization.grade}
            onChange={(e) => updatePersonalization({ grade: Number(e.target.value) as GradeLevel })}
            className="studio-input w-full px-3 py-2 text-xs"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                Grade {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-[#9D96AA] mb-1">English Level</label>
          <select
            value={personalization.level}
            onChange={(e) => updatePersonalization({ level: e.target.value as EnglishLevel })}
            className="studio-input w-full px-3 py-2 text-xs"
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div className={compact ? "" : "lg:col-span-2"}>
          <label className="block text-[11px] text-[#9D96AA] mb-1">Topic</label>
          <input
            type="text"
            value={personalization.topic}
            onChange={(e) => updatePersonalization({ topic: e.target.value })}
            placeholder="e.g. Smart Cities & Clean Energy"
            className="studio-input w-full px-3 py-2 text-xs"
          />
        </div>

        {!compact && (
          <>
            <div>
              <label className="block text-[11px] text-[#9D96AA] mb-1">Exercise Type</label>
              <select
                value={personalization.exerciseType}
                onChange={(e) => updatePersonalization({ exerciseType: e.target.value as ExerciseType })}
                className="studio-input w-full px-3 py-2 text-xs"
              >
                {EXERCISE_TYPES.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-[#9D96AA] mb-1">Difficulty</label>
                <select
                  value={personalization.difficulty}
                  onChange={(e) => updatePersonalization({ difficulty: e.target.value as DifficultyLevel })}
                  className="studio-input w-full px-2 py-2 text-xs"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#9D96AA] mb-1">Questions</label>
                <input
                  type="number"
                  min={3}
                  max={10}
                  value={personalization.questionCount}
                  onChange={(e) => updatePersonalization({ questionCount: Number(e.target.value) || 5 })}
                  className="studio-input w-full px-2.5 py-2 text-xs"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
