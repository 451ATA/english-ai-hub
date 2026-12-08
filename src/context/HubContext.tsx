"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Language,
  PersonalizationConfig,
  SavedMaterial,
  StudentProgressState,
  UserRole,
} from "@/types";
import {
  generateDemoLessonPlan,
  generateDemoReading,
  generateLivingTextbookDemo,
} from "@/lib/ai-engine";

interface ToastMessage {
  id: string;
  title: string;
  tone: "success" | "info" | "error";
}

interface HubContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  personalization: PersonalizationConfig;
  updatePersonalization: (patch: Partial<PersonalizationConfig>) => void;
  savedMaterials: SavedMaterial[];
  saveMaterial: (item: Omit<SavedMaterial, "id" | "createdAt">) => void;
  deleteMaterial: (id: string) => void;
  progress: StudentProgressState;
  recordQuizResult: (label: string, score: number, moduleId?: string) => void;
  markWordMastered: (word: string) => void;
  aiMode: "demo" | "live";
  aiProviderLabel: string;
  notify: (title: string, tone?: ToastMessage["tone"]) => void;
  toasts: ToastMessage[];
}

const defaultPersonalization: PersonalizationConfig = {
  grade: 8,
  level: "B1",
  topic: "Smart Green Cities & Renewable Energy",
  exerciseType: "Multiple Choice",
  difficulty: "Intermediate",
  questionCount: 5,
};

const defaultProgress: StudentProgressState = {
  completedLessons: 14,
  quizScores: [
    { label: "Present Perfect", score: 88, date: "Mon" },
    { label: "Eco Reading B1", score: 92, date: "Tue" },
    { label: "Conditionals", score: 84, date: "Wed" },
    { label: "Listening Lab", score: 95, date: "Thu" },
    { label: "Living Textbook", score: 91, date: "Fri" },
  ],
  vocabularyLearned: 148,
  streakDays: 9,
  totalMinutes: 410,
  skills: {
    speaking: 82,
    grammar: 86,
    vocabulary: 91,
    reading: 89,
    listening: 84,
    writing: 79,
  },
  completedModuleIds: ["grammar-1", "reading-b1-1"],
  masteredWords: ["sustainable", "efficient", "conserve", "perspective"],
};

function createStarterLibrary(): SavedMaterial[] {
  return [
    {
      id: "seed-1",
      title: "Smart Green Neighborhoods — Living Textbook Unit",
      tool: "living-textbook",
      grade: 8,
      level: "B1",
      topic: "Smart Green Cities & Renewable Energy",
      createdAt: "2026-12-06",
      mode: "demo",
      summary: "Complete 8-tab interactive lesson with vocabulary, Kazakh translations, grammar, and listening.",
      content: generateLivingTextbookDemo({
        sourceText: "",
        sourceTitle: "Smart Green Neighborhoods & Innovation",
        sourceType: "topic",
        grade: 8,
        level: "B1",
      }),
    },
    {
      id: "seed-2",
      title: "Sustainable Cities — Grade 9 Interactive Lesson",
      tool: "lesson-plan",
      grade: 9,
      level: "B1",
      topic: "Sustainable Cities",
      createdAt: "2026-12-05",
      mode: "demo",
      summary: "45-minute communicative task-based lesson plan with warm-up, practice, and homework.",
      content: generateDemoLessonPlan({
        grade: 9,
        level: "B1",
        topic: "Sustainable Cities",
        duration: "45 minutes",
        objectives: "",
        format: "Communicative Task-Based",
      }),
    },
    {
      id: "seed-3",
      title: "The Silk Road & Modern Innovation",
      tool: "reading",
      grade: 10,
      level: "B2",
      topic: "The Silk Road & Modern Innovation",
      createdAt: "2026-12-04",
      mode: "demo",
      summary: "B2 reading passage with academic vocabulary, comprehension MCQs, and seminar discussion prompts.",
      content: generateDemoReading({
        topic: "The Silk Road & Modern Innovation",
        grade: 10,
        level: "B2",
      }),
    },
  ];
}

const HubContext = createContext<HubContextValue | null>(null);

export function HubProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [role, setRoleState] = useState<UserRole>("teacher");
  const [personalization, setPersonalization] = useState<PersonalizationConfig>(defaultPersonalization);
  const [savedMaterials, setSavedMaterials] = useState<SavedMaterial[]>(createStarterLibrary);
  const [progress, setProgress] = useState<StudentProgressState>(defaultProgress);
  const [aiMode, setAiMode] = useState<"demo" | "live">("demo");
  const [aiProviderLabel, setAiProviderLabel] = useState<string>("Studio Demo Engine (No API Key Configured)");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const storedLang = localStorage.getItem("eah_lang");
      if (storedLang === "en" || storedLang === "kz") setLanguageState(storedLang);
      const storedRole = localStorage.getItem("eah_role");
      if (storedRole === "teacher" || storedRole === "student") setRoleState(storedRole);
      const storedPref = localStorage.getItem("eah_pref");
      if (storedPref) setPersonalization(JSON.parse(storedPref));
      const storedMat = localStorage.getItem("eah_materials");
      if (storedMat) setSavedMaterials(JSON.parse(storedMat));
      const storedProg = localStorage.getItem("eah_progress");
      if (storedProg) setProgress(JSON.parse(storedProg));
    } catch {
      // ignore storage errors
    }

    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        if (data?.aiConfigured) {
          setAiMode("live");
          setAiProviderLabel(data.provider || "Live AI API");
        }
      })
      .catch(() => {});
  }, []);

  const notify = (title: string, tone: ToastMessage["tone"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("eah_lang", lang);
    } catch {}
  };

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
    try {
      localStorage.setItem("eah_role", nextRole);
    } catch {}
  };

  const updatePersonalization = (patch: Partial<PersonalizationConfig>) => {
    setPersonalization((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem("eah_pref", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const saveMaterial = (item: Omit<SavedMaterial, "id" | "createdAt">) => {
    const nextItem: SavedMaterial = {
      ...item,
      id: `mat-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setSavedMaterials((prev) => {
      const updated = [nextItem, ...prev];
      try {
        localStorage.setItem("eah_materials", JSON.stringify(updated));
      } catch {}
      return updated;
    });
    notify(`Saved "${item.title}" to Teaching Resources`);
  };

  const deleteMaterial = (id: string) => {
    setSavedMaterials((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      try {
        localStorage.setItem("eah_materials", JSON.stringify(updated));
      } catch {}
      return updated;
    });
    notify("Removed item from Teaching Resources", "info");
  };

  const recordQuizResult = (label: string, score: number, moduleId?: string) => {
    setProgress((prev) => {
      const completedModuleIds =
        moduleId && !prev.completedModuleIds.includes(moduleId)
          ? [...prev.completedModuleIds, moduleId]
          : prev.completedModuleIds;
      const updated: StudentProgressState = {
        ...prev,
        completedLessons: prev.completedLessons + 1,
        totalMinutes: prev.totalMinutes + 12,
        quizScores: [...prev.quizScores.slice(-6), { label, score, date: "Today" }],
        completedModuleIds,
        skills: {
          ...prev.skills,
          grammar: Math.min(100, Math.round((prev.skills.grammar + score) / 2)),
          reading: Math.min(100, prev.skills.reading + 1),
        },
      };
      try {
        localStorage.setItem("eah_progress", JSON.stringify(updated));
      } catch {}
      return updated;
    });
    notify(`Recorded ${score}% on "${label}"`);
  };

  const markWordMastered = (word: string) => {
    setProgress((prev) => {
      if (prev.masteredWords.includes(word)) return prev;
      const updated: StudentProgressState = {
        ...prev,
        vocabularyLearned: prev.vocabularyLearned + 1,
        masteredWords: [...prev.masteredWords, word],
        skills: { ...prev.skills, vocabulary: Math.min(100, prev.skills.vocabulary + 1) },
      };
      try {
        localStorage.setItem("eah_progress", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  return (
    <HubContext.Provider
      value={{
        language,
        setLanguage,
        role,
        setRole,
        personalization,
        updatePersonalization,
        savedMaterials,
        saveMaterial,
        deleteMaterial,
        progress,
        recordQuizResult,
        markWordMastered,
        aiMode,
        aiProviderLabel,
        notify,
        toasts,
      }}
    >
      {children}
    </HubContext.Provider>
  );
}

export function useHub() {
  const ctx = useContext(HubContext);
  if (!ctx) throw new Error("useHub must be used within HubProvider");
  return ctx;
}
