"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  FileText,
  Sliders,
  CheckSquare,
  BookMarked,
  Gamepad2,
  ClipboardCheck,
  FolderOpen,
  Sparkles,
  Loader2,
  ArrowRight,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { PersonalizationBar } from "@/components/PersonalizationBar";
import { ExportToolbar } from "@/components/ExportToolbar";
import {
  AssessmentOutput,
  DifferentiationOutput,
  GameOutput,
  GrammarOutput,
  LessonPlanOutput,
  ReadingOutput,
  TestOutput,
  WorksheetOutput,
} from "@/types";
import {
  generateDemoAssessment,
  generateDemoDifferentiation,
  generateDemoGame,
  generateDemoGrammar,
  generateDemoLessonPlan,
  generateDemoReading,
  generateDemoTest,
  generateDemoWorksheet,
} from "@/lib/ai-engine";

export type TeacherSectionId =
  | "overview"
  | "lesson-plan"
  | "grammar"
  | "worksheet"
  | "differentiation"
  | "test"
  | "reading"
  | "game"
  | "assessment"
  | "resources";

const sidebarItems: { id: TeacherSectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "lesson-plan", label: "AI Lesson Planner", icon: Layers },
  { id: "grammar", label: "Grammar Generator", icon: BookOpen },
  { id: "worksheet", label: "Worksheet Generator", icon: FileText },
  { id: "differentiation", label: "Differentiation", icon: Sliders },
  { id: "test", label: "Test Generator", icon: CheckSquare },
  { id: "reading", label: "Reading Generator", icon: BookMarked },
  { id: "game", label: "Game Generator", icon: Gamepad2 },
  { id: "assessment", label: "AI Assessment", icon: ClipboardCheck },
  { id: "resources", label: "Teaching Resources", icon: FolderOpen },
];

export function TeacherWorkspaceView({ initialTab = "overview" }: { initialTab?: TeacherSectionId }) {
  const { personalization, savedMaterials, deleteMaterial, aiMode, notify } = useHub();
  const [activeTab, setActiveTab] = useState<TeacherSectionId>(initialTab);
  const [loading, setLoading] = useState(false);

  // Tool-specific form fields
  const [duration, setDuration] = useState("45 minutes");
  const [format, setFormat] = useState("Communicative Task-Based");
  const [objectives, setObjectives] = useState("");
  const [grammarTopic, setGrammarTopic] = useState("Present Perfect vs. Past Simple");
  const [gameType, setGameType] = useState<GameOutput["gameType"]>("Word Matching");

  // Generated outputs
  const [lessonPlan, setLessonPlan] = useState<LessonPlanOutput | null>(() =>
    generateDemoLessonPlan({
      grade: personalization.grade,
      level: personalization.level,
      topic: personalization.topic,
      duration: "45 minutes",
      objectives: "",
      format: "Communicative Task-Based",
    })
  );
  const [grammarOut, setGrammarOut] = useState<GrammarOutput | null>(() =>
    generateDemoGrammar({ topic: "Present Perfect vs. Past Simple", level: personalization.level })
  );
  const [worksheetOut, setWorksheetOut] = useState<WorksheetOutput | null>(() =>
    generateDemoWorksheet({
      topic: personalization.topic,
      grade: personalization.grade,
      level: personalization.level,
      exerciseType: personalization.exerciseType,
      questionCount: personalization.questionCount,
    })
  );
  const [diffOut, setDiffOut] = useState<DifferentiationOutput | null>(() =>
    generateDemoDifferentiation({ topic: personalization.topic, grade: personalization.grade })
  );
  const [testOut, setTestOut] = useState<TestOutput | null>(() =>
    generateDemoTest({ topic: personalization.topic, grade: personalization.grade, level: personalization.level })
  );
  const [readingOut, setReadingOut] = useState<ReadingOutput | null>(() =>
    generateDemoReading({ topic: personalization.topic, grade: personalization.grade, level: personalization.level })
  );
  const [gameOut, setGameOut] = useState<GameOutput | null>(() =>
    generateDemoGame({ topic: personalization.topic, gameType: "Word Matching", level: personalization.level })
  );
  const [assessmentOut, setAssessmentOut] = useState<AssessmentOutput | null>(() =>
    generateDemoAssessment({ topic: personalization.topic, grade: personalization.grade, level: personalization.level })
  );

  // Interactive game state inside Game Generator preview
  const [gameAnswers, setGameAnswers] = useState<Record<string, string>>({});

  async function runGenerator<T>(tool: string, params: Record<string, unknown>, setter: (d: T) => void) {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool, params }),
      });
      const json = await res.json();
      if (json?.data) {
        setter(json.data as T);
        notify(`Generated ${tool.replace("-", " ")} (${json.mode === "live" ? "Live AI" : "Studio Demo"})`);
      }
    } catch {
      notify("Generation failed — please try again", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#00E68A]">
            TEACHER AI STUDIO
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5] mt-1">
            Smart Teaching & Curriculum Workspace
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl border border-white/10 bg-[#0D1511] px-3 py-1.5 text-xs text-[#929D96]">
            Mode: <strong className="text-[#00E68A]">{aiMode === "live" ? "Live AI" : "Studio Demo"}</strong>
          </span>
          <Link
            href="/living-textbook"
            className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-4 py-2 text-xs font-semibold text-[#030604] hover:bg-[#19f59d] transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Open AI Living Textbook</span>
          </Link>
        </div>
      </div>

      {/* Shared Personalization Bar */}
      <PersonalizationBar />

      {/* Main Grid: Sidebar + Active Tool Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 studio-card p-3 space-y-1 no-print">
          <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#929D96]">
            Teacher Modules
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {sidebarItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition ${
                    active
                      ? "bg-[#00E68A]/14 text-[#00E68A] border border-[#00E68A]/30"
                      : "text-[#929D96] hover:bg-white/[0.04] hover:text-[#F5F7F5] border border-transparent"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Workspace Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="studio-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#00E68A] font-semibold">
                    Welcome Back, Educator
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
                    Ready to build your Grade {personalization.grade} ({personalization.level}) lesson?
                  </h2>
                  <p className="text-sm text-[#929D96] max-w-xl">
                    Select any AI generator on the left or start directly with the flagship AI Living Textbook to convert a textbook scan into a full interactive unit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("lesson-plan")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-3 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] shrink-0"
                >
                  <span>Create New Resource</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Quick AI Actions */}
              <div>
                <h3 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-[#929D96] mb-3">
                  Quick AI Actions
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { id: "lesson-plan" as const, title: "Plan 45-Min Lesson", desc: "Objectives, warm-up & tasks" },
                    { id: "differentiation" as const, title: "3-Tier Differentiation", desc: "Beginner to Advanced" },
                    { id: "test" as const, title: "Build Summative Test", desc: "MCQs, gap-fill & rubric" },
                    { id: "game" as const, title: "Create Class Game", desc: "Playable quiz & matching" },
                  ].map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveTab(q.id)}
                      className="studio-card p-4 text-left space-y-1.5 group"
                    >
                      <div className="font-display text-sm font-semibold text-[#F5F7F5] group-hover:text-[#00E68A] transition">
                        {q.title}
                      </div>
                      <div className="text-xs text-[#929D96]">{q.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent & Saved Materials */}
              <div className="studio-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#F5F7F5]">
                    Recent & Saved Materials ({savedMaterials.length})
                  </h3>
                  <Link href="/resources" className="text-xs font-semibold text-[#00E68A] hover:underline">
                    Open Full Library
                  </Link>
                </div>
                <div className="divide-y divide-white/10">
                  {savedMaterials.slice(0, 5).map((mat) => (
                    <div key={mat.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[#F5F7F5]">{mat.title}</div>
                        <div className="text-xs text-[#929D96]">
                          Grade {mat.grade} • {mat.level} • {mat.tool} • {mat.createdAt}
                        </div>
                      </div>
                      <span className="rounded-lg border border-[#00E68A]/25 bg-[#00E68A]/10 px-2.5 py-1 text-[11px] text-[#00E68A]">
                        {mat.mode === "live" ? "Live AI" : "Demo"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI LESSON PLANNER */}
          {activeTab === "lesson-plan" && (
            <div className="space-y-6">
              <div className="studio-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Lesson Planner</h2>
                    <p className="text-xs text-[#929D96]">
                      Generates structured objectives, warm-up, main activities, assessment, reflection, and homework.
                    </p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#929D96] mb-1">Lesson Duration</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="studio-input w-full px-3 py-2 text-sm"
                    >
                      <option>40 minutes</option>
                      <option>45 minutes</option>
                      <option>60 minutes</option>
                      <option>90 minutes (Double Block)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#929D96] mb-1">Lesson Format</label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="studio-input w-full px-3 py-2 text-sm"
                    >
                      <option>Communicative Task-Based</option>
                      <option>Flipped Classroom</option>
                      <option>Project & Inquiry Lab</option>
                      <option>Exam Preparation Workshop</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#929D96] mb-1">
                      Learning Objectives (optional — leave blank for AI auto-objectives)
                    </label>
                    <textarea
                      rows={2}
                      value={objectives}
                      onChange={(e) => setObjectives(e.target.value)}
                      placeholder="e.g. Students will compare renewable energy solutions using First Conditional."
                      className="studio-input w-full px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    runGenerator<LessonPlanOutput>(
                      "lesson-plan",
                      {
                        grade: personalization.grade,
                        level: personalization.level,
                        topic: personalization.topic,
                        duration,
                        objectives,
                        format,
                      },
                      setLessonPlan
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] disabled:opacity-60 transition"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate Lesson Plan</span>
                </button>
              </div>

              {lessonPlan && (
                <div className="studio-card p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{lessonPlan.title}</h3>
                      <p className="text-xs text-[#00E68A]">
                        Grade {lessonPlan.grade} • {lessonPlan.level} • {lessonPlan.duration} • {lessonPlan.format}
                      </p>
                    </div>
                    <ExportToolbar
                      title={lessonPlan.title}
                      subtitle={`Grade ${lessonPlan.grade} | ${lessonPlan.level} | ${lessonPlan.duration}`}
                      filename={`lesson-plan-${lessonPlan.title}`}
                      tool="lesson-plan"
                      summary={`${lessonPlan.duration} ${lessonPlan.format} lesson plan`}
                      rawContent={lessonPlan}
                      sections={[
                        { heading: "Learning Objectives", lines: lessonPlan.objectives.map((o) => `• ${o}`) },
                        { heading: "Introduction", lines: [lessonPlan.introduction] },
                        {
                          heading: `Warm-Up (${lessonPlan.warmUp.duration})`,
                          lines: [`${lessonPlan.warmUp.title}: ${lessonPlan.warmUp.instructions}`],
                        },
                        {
                          heading: "Main Learning Activities",
                          lines: lessonPlan.mainActivities.map(
                            (a) => `${a.step} (${a.duration}): ${a.description} [Tip: ${a.teacherTip}]`
                          ),
                        },
                        { heading: "Practice Tasks", lines: lessonPlan.practiceTasks.map((p, i) => `${i + 1}. ${p}`) },
                        { heading: "Assessment", lines: [lessonPlan.assessment] },
                        { heading: "Reflection", lines: [lessonPlan.reflection] },
                        { heading: "Homework", lines: [lessonPlan.homework] },
                      ]}
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                        Learning Objectives
                      </div>
                      <ul className="space-y-1.5 text-sm text-[#F5F7F5]">
                        {lessonPlan.objectives.map((obj, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[#00E68A] shrink-0 mt-0.5" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                        Warm-Up ({lessonPlan.warmUp.duration})
                      </div>
                      <div className="font-semibold text-sm text-[#F5F7F5]">{lessonPlan.warmUp.title}</div>
                      <p className="text-sm text-[#929D96]">{lessonPlan.warmUp.instructions}</p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Introduction</div>
                    <p className="text-sm text-[#F5F7F5] leading-relaxed">{lessonPlan.introduction}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                      Main Learning Activities
                    </div>
                    {lessonPlan.mainActivities.map((act, i) => (
                      <div key={i} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-display text-sm font-semibold text-[#F5F7F5]">{act.step}</span>
                          <span className="text-xs text-[#00E68A]">{act.duration}</span>
                        </div>
                        <p className="text-sm text-[#929D96]">{act.description}</p>
                        <p className="text-xs text-[#00E68A]/90 pt-1">Teacher Tip: {act.teacherTip}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                        Practice Tasks
                      </div>
                      <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#F5F7F5]">
                        {lessonPlan.practiceTasks.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ol>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3 text-sm">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Assessment</div>
                        <p className="text-[#F5F7F5] mt-1">{lessonPlan.assessment}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Reflection</div>
                        <p className="text-[#929D96] mt-1">{lessonPlan.reflection}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Homework</div>
                        <p className="text-[#929D96] mt-1">{lessonPlan.homework}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GRAMMAR GENERATOR */}
          {activeTab === "grammar" && (
            <div className="space-y-6">
              <div className="studio-card p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Grammar Generator</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={grammarTopic}
                    onChange={(e) => setGrammarTopic(e.target.value)}
                    placeholder="Enter grammar topic (e.g. Conditionals, Passive Voice, Present Perfect)"
                    className="studio-input flex-1 px-4 py-2.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      runGenerator<GrammarOutput>(
                        "grammar",
                        { topic: grammarTopic, level: personalization.level, grade: personalization.grade },
                        setGrammarOut
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] transition"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    <span>Generate Grammar Guide</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["Present Perfect vs. Past Simple", "First & Second Conditionals", "Passive Voice"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setGrammarTopic(preset);
                        runGenerator<GrammarOutput>(
                          "grammar",
                          { topic: preset, level: personalization.level, grade: personalization.grade },
                          setGrammarOut
                        );
                      }}
                      className="rounded-lg border border-white/10 bg-[#080D0A] px-3 py-1 text-xs text-[#929D96] hover:text-[#00E68A]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {grammarOut && (
                <div className="studio-card p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{grammarOut.topic}</h3>
                      <p className="text-xs text-[#00E68A]">{grammarOut.level} Explanation & Answer Key</p>
                    </div>
                    <ExportToolbar
                      title={`Grammar Guide: ${grammarOut.topic}`}
                      subtitle={`Level ${grammarOut.level}`}
                      filename={`grammar-${grammarOut.topic}`}
                      tool="grammar"
                      summary={grammarOut.overview}
                      rawContent={grammarOut}
                      sections={[
                        { heading: "Overview", lines: [grammarOut.overview] },
                        {
                          heading: "Rules & Formulas",
                          lines: grammarOut.rules.map((r) => `${r.title}: ${r.formula} — ${r.note}`),
                        },
                        {
                          heading: "Common Mistakes",
                          lines: grammarOut.commonMistakes.map(
                            (m) => `Wrong: ${m.incorrect} -> Right: ${m.correct} (${m.reason})`
                          ),
                        },
                        {
                          heading: "Practice & Answer Key",
                          lines: grammarOut.exercises.map(
                            (e, i) => `${i + 1}. ${e.prompt} | Answer: ${e.answer}`
                          ),
                        },
                      ]}
                    />
                  </div>

                  <p className="text-sm text-[#929D96]">{grammarOut.overview}</p>

                  <div className="grid gap-4 md:grid-cols-2">
                    {grammarOut.rules.map((r, i) => (
                      <div key={i} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1.5">
                        <div className="font-display text-sm font-semibold text-[#F5F7F5]">{r.title}</div>
                        <div className="rounded-lg bg-[#0D1511] px-3 py-1.5 text-xs font-mono text-[#00E68A]">
                          {r.formula}
                        </div>
                        <p className="text-xs text-[#929D96]">{r.note}</p>
                      </div>
                    ))}
                  </div>

                  {/* Comparison Table */}
                  <div className="overflow-x-auto rounded-2xl border border-white/10">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[#080D0A] text-[#00E68A]">
                        <tr>
                          <th className="px-4 py-3">Aspect</th>
                          <th className="px-4 py-3">Form A</th>
                          <th className="px-4 py-3">Form B</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {grammarOut.comparisonTable.map((row, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-3 font-medium text-[#F5F7F5]">{row.aspect}</td>
                            <td className="px-4 py-3 text-[#929D96]">{row.formA}</td>
                            <td className="px-4 py-3 text-[#929D96]">{row.formB}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Common Mistakes */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Common Mistakes</div>
                    {grammarOut.commonMistakes.map((m, idx) => (
                      <div key={idx} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 text-xs sm:text-sm space-y-1">
                        <div className="text-rose-400 line-through">{m.incorrect}</div>
                        <div className="text-[#00E68A] font-medium">{m.correct}</div>
                        <div className="text-[#929D96]">{m.reason}</div>
                      </div>
                    ))}
                  </div>

                  {/* Practice & Answer Key */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                      Practice Exercises & Answer Key
                    </div>
                    {grammarOut.exercises.map((ex, i) => (
                      <div key={ex.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1">
                        <div className="text-sm text-[#F5F7F5]">
                          {i + 1}. {ex.prompt}
                        </div>
                        <div className="text-xs text-[#00E68A]">
                          Answer: <strong>{ex.answer}</strong> — {ex.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* WORKSHEET GENERATOR */}
          {activeTab === "worksheet" && (
            <div className="space-y-6">
              <div className="studio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Worksheet Generator</h2>
                  <p className="text-xs text-[#929D96]">
                    Uses Grade {personalization.grade}, {personalization.level}, {personalization.exerciseType}, and{" "}
                    {personalization.questionCount} questions from your personalization bar above.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    runGenerator<WorksheetOutput>("worksheet", { ...personalization }, setWorksheetOut)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] shrink-0"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate Worksheet</span>
                </button>
              </div>

              {worksheetOut && (
                <div className="studio-card p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{worksheetOut.title}</h3>
                      <p className="text-xs text-[#00E68A]">
                        Grade {worksheetOut.grade} • {worksheetOut.level} • {worksheetOut.exerciseType}
                      </p>
                    </div>
                    <ExportToolbar
                      title={worksheetOut.title}
                      subtitle={`Grade ${worksheetOut.grade} | ${worksheetOut.level}`}
                      filename={`worksheet-${worksheetOut.title}`}
                      tool="worksheet"
                      summary={`${worksheetOut.questions.length} ${worksheetOut.exerciseType} questions`}
                      rawContent={worksheetOut}
                      sections={[
                        { heading: "Instructions", lines: [worksheetOut.instructions] },
                        {
                          heading: "Questions",
                          lines: worksheetOut.questions.map(
                            (q) =>
                              `${q.number}. ${q.prompt}${q.options ? ` [${q.options.join(" / ")}]` : ""}`
                          ),
                        },
                        {
                          heading: "Teacher Answer Key",
                          lines: worksheetOut.questions.map(
                            (q) => `${q.number}. ${q.answer} — ${q.explanation}`
                          ),
                        },
                      ]}
                    />
                  </div>
                  <p className="text-sm text-[#929D96]">{worksheetOut.instructions}</p>
                  <div className="space-y-3">
                    {worksheetOut.questions.map((q) => (
                      <div key={q.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                        <div className="text-sm font-medium text-[#F5F7F5]">
                          {q.number}. {q.prompt}
                        </div>
                        {q.options && (
                          <div className="grid sm:grid-cols-2 gap-2 text-xs text-[#929D96]">
                            {q.options.map((o, i) => (
                              <div key={i} className="rounded-lg border border-white/10 bg-[#0D1511] px-3 py-1.5">
                                {String.fromCharCode(65 + i)}) {o}
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="text-xs text-[#00E68A] pt-1">
                          Key: <strong>{q.answer}</strong> ({q.explanation})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DIFFERENTIATION */}
          {activeTab === "differentiation" && (
            <div className="space-y-6">
              <div className="studio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI 3-Tier Differentiation</h2>
                  <p className="text-xs text-[#929D96]">
                    Creates Level 1 (Beginner), Level 2 (Intermediate), and Level 3 (Advanced) versions of the same topic.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    runGenerator<DifferentiationOutput>(
                      "differentiation",
                      { topic: personalization.topic, grade: personalization.grade },
                      setDiffOut
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d]"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate 3 Tiers</span>
                </button>
              </div>

              {diffOut && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <ExportToolbar
                      title={`Differentiated Lesson: ${diffOut.topic}`}
                      subtitle={`Grade ${diffOut.grade} | 3 Proficiency Tiers`}
                      filename={`differentiation-${diffOut.topic}`}
                      tool="differentiation"
                      summary="Beginner, Intermediate, and Advanced differentiated tiers"
                      rawContent={diffOut}
                      sections={diffOut.tiers.map((tier) => ({
                        heading: `${tier.tier} (${tier.cefr})`,
                        lines: [
                          `Focus: ${tier.focus}`,
                          `Instructions: ${tier.instructions}`,
                          `Text: ${tier.passage}`,
                          ...tier.tasks.map((tk) => `${tk.prompt} -> ${tk.answer}`),
                        ],
                      }))}
                    />
                  </div>
                  <div className="grid gap-4 lg:grid-cols-3">
                    {diffOut.tiers.map((tier) => (
                      <div key={tier.tier} className="studio-card p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-display text-sm font-bold text-[#00E68A]">{tier.tier}</span>
                          <span className="rounded-md border border-white/10 bg-[#080D0A] px-2 py-0.5 text-xs">
                            {tier.cefr}
                          </span>
                        </div>
                        <div className="text-xs text-[#929D96]">{tier.focus}</div>
                        <div className="rounded-xl bg-[#080D0A] border border-white/10 p-3 text-xs leading-relaxed text-[#F5F7F5]">
                          {tier.passage}
                        </div>
                        <div className="space-y-2 pt-1">
                          {tier.tasks.map((tk, i) => (
                            <div key={i} className="text-xs space-y-0.5">
                              <div className="text-[#F5F7F5]">{tk.prompt}</div>
                              <div className="text-[#00E68A]">Answer: {tk.answer}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TEST GENERATOR */}
          {activeTab === "test" && (
            <div className="space-y-6">
              <div className="studio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Test Generator</h2>
                  <p className="text-xs text-[#929D96]">
                    Builds multi-part tests (Multiple Choice, True/False, Gap-Fill, Short Answer) with scoring bands.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runGenerator<TestOutput>("test", { ...personalization }, setTestOut)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d]"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate Test</span>
                </button>
              </div>

              {testOut && (
                <div className="studio-card p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{testOut.title}</h3>
                      <p className="text-xs text-[#00E68A]">
                        Grade {testOut.grade} • {testOut.level} • {testOut.totalPoints} pts • {testOut.duration}
                      </p>
                    </div>
                    <ExportToolbar
                      title={testOut.title}
                      subtitle={`Grade ${testOut.grade} | ${testOut.level} | ${testOut.totalPoints} points`}
                      filename={`test-${testOut.title}`}
                      tool="test"
                      summary={`${testOut.totalPoints}-point summative test with scoring guide`}
                      rawContent={testOut}
                      sections={[
                        ...testOut.sections.map((sec) => ({
                          heading: `${sec.sectionTitle} (${sec.pointsPerItem} pts/item)`,
                          lines: sec.items.map((it) => `${it.prompt} | Key: ${it.answer}`),
                        })),
                        {
                          heading: "Scoring Guide",
                          lines: testOut.scoringGuide.map((b) => `${b.band} (${b.range}): ${b.descriptor}`),
                        },
                      ]}
                    />
                  </div>

                  {testOut.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                        <span>{sec.sectionTitle}</span>
                        <span>{sec.pointsPerItem} pts / item</span>
                      </div>
                      {sec.items.map((item, j) => (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1.5">
                          <div className="text-sm text-[#F5F7F5]">
                            {j + 1}. {item.prompt}
                          </div>
                          {item.options && (
                            <div className="flex flex-wrap gap-2 text-xs text-[#929D96]">
                              {item.options.map((o) => (
                                <span key={o} className="rounded-lg border border-white/10 bg-[#0D1511] px-2.5 py-1">
                                  {o}
                                </span>
                              ))}
                            </div>
                          )}
                          <div className="text-xs text-[#00E68A]">
                            Answer: <strong>{item.answer}</strong> — {item.explanation}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}

                  <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Scoring System</div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {testOut.scoringGuide.map((band) => (
                        <div key={band.band} className="rounded-xl border border-white/10 bg-[#0D1511] p-3">
                          <div className="font-display text-sm font-semibold text-[#F5F7F5]">
                            {band.band} ({band.range})
                          </div>
                          <div className="text-xs text-[#929D96] mt-1">{band.descriptor}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* READING GENERATOR */}
          {activeTab === "reading" && (
            <div className="space-y-6">
              <div className="studio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Reading Generator</h2>
                  <p className="text-xs text-[#929D96]">
                    Generates leveled reading passages, target vocabulary, comprehension checks, and discussion prompts.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runGenerator<ReadingOutput>("reading", { ...personalization }, setReadingOut)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d]"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate Reading Unit</span>
                </button>
              </div>

              {readingOut && (
                <div className="studio-card p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{readingOut.title}</h3>
                      <p className="text-xs text-[#00E68A]">
                        Grade {readingOut.grade} • {readingOut.level} • {readingOut.wordCount} words
                      </p>
                    </div>
                    <ExportToolbar
                      title={readingOut.title}
                      subtitle={`Grade ${readingOut.grade} | ${readingOut.level}`}
                      filename={`reading-${readingOut.title}`}
                      tool="reading"
                      summary={`${readingOut.wordCount}-word leveled reading passage & comprehension`}
                      rawContent={readingOut}
                      sections={[
                        { heading: "Reading Passage", lines: readingOut.passage.split("\n\n") },
                        {
                          heading: "Vocabulary",
                          lines: readingOut.vocabulary.map(
                            (v) => `${v.word} (${v.partOfSpeech}): ${v.definition} — "${v.example}"`
                          ),
                        },
                        {
                          heading: "Comprehension Questions & Key",
                          lines: readingOut.comprehensionQuestions.map(
                            (q, i) => `${i + 1}. ${q.question} | Answer: ${q.answer}`
                          ),
                        },
                        { heading: "Discussion Questions", lines: readingOut.discussionQuestions },
                      ]}
                    />
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 text-sm leading-relaxed text-[#F5F7F5] whitespace-pre-line">
                    {readingOut.passage}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {readingOut.vocabulary.map((v) => (
                      <div key={v.word} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-display text-sm font-semibold text-[#F5F7F5]">{v.word}</span>
                          <span className="text-[11px] text-[#00E68A]">{v.partOfSpeech}</span>
                        </div>
                        <p className="text-xs text-[#929D96]">{v.definition}</p>
                        <p className="text-xs italic text-[#F5F7F5]/80">&ldquo;{v.example}&rdquo;</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                      Comprehension & Answer Key
                    </div>
                    {readingOut.comprehensionQuestions.map((q, i) => (
                      <div key={q.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1">
                        <div className="text-sm text-[#F5F7F5]">
                          {i + 1}. {q.question}
                        </div>
                        <div className="text-xs text-[#00E68A]">
                          Answer: <strong>{q.answer}</strong> — {q.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GAME GENERATOR */}
          {activeTab === "game" && (
            <div className="space-y-6">
              <div className="studio-card p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Classroom Game Generator</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={gameType}
                    onChange={(e) => setGameType(e.target.value as GameOutput["gameType"])}
                    className="studio-input flex-1 px-4 py-2.5 text-sm"
                  >
                    <option>Word Matching</option>
                    <option>Grammar Challenge</option>
                    <option>Vocabulary Quiz</option>
                    <option>Sentence Building</option>
                    <option>Guess the Word</option>
                    <option>Multiple-Choice Competition</option>
                  </select>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setGameAnswers({});
                      runGenerator<GameOutput>(
                        "game",
                        { topic: personalization.topic, gameType, level: personalization.level },
                        setGameOut
                      );
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d]"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gamepad2 className="h-4 w-4" />}
                    <span>Generate Playable Game</span>
                  </button>
                </div>
              </div>

              {gameOut && (
                <div className="studio-card p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{gameOut.title}</h3>
                      <p className="text-xs text-[#929D96]">{gameOut.rules}</p>
                    </div>
                    <ExportToolbar
                      title={gameOut.title}
                      subtitle={`${gameOut.gameType} | ${gameOut.level}`}
                      filename={`game-${gameOut.title}`}
                      tool="game"
                      summary={`${gameOut.gameType} classroom activity`}
                      rawContent={gameOut}
                      sections={[
                        {
                          heading: "Game Challenges",
                          lines: gameOut.items.map((it, i) => `${i + 1}. ${it.prompt} -> ${it.answer}`),
                        },
                      ]}
                    />
                  </div>

                  <div className="space-y-3">
                    {gameOut.items.map((item, idx) => {
                      const picked = gameAnswers[item.id];
                      const correct = picked === item.answer;
                      return (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3">
                          <div className="text-sm font-medium text-[#F5F7F5]">
                            Round {idx + 1}: {item.prompt}
                          </div>
                          {item.hint && <div className="text-xs text-[#929D96]">Hint: {item.hint}</div>}
                          {item.options && (
                            <div className="grid sm:grid-cols-2 gap-2">
                              {item.options.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setGameAnswers((p) => ({ ...p, [item.id]: opt }))}
                                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                                    picked === opt
                                      ? opt === item.answer
                                        ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                                        : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                                      : "border-white/10 bg-[#0D1511] text-[#929D96] hover:text-[#F5F7F5]"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                          {picked && (
                            <div className={`text-xs ${correct ? "text-[#00E68A]" : "text-amber-300"}`}>
                              {correct ? "Correct! " : `Correct answer: ${item.answer}. `}
                              {item.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI ASSESSMENT */}
          {activeTab === "assessment" && (
            <div className="space-y-6">
              <div className="studio-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Assessment & Rubric Builder</h2>
                  <p className="text-xs text-[#929D96]">
                    Generates analytic criteria, CEFR descriptors, and student evaluation templates.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    runGenerator<AssessmentOutput>("assessment", { ...personalization }, setAssessmentOut)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d]"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>Generate Rubric</span>
                </button>
              </div>

              {assessmentOut && (
                <div className="studio-card p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{assessmentOut.title}</h3>
                      <p className="text-xs text-[#00E68A]">
                        Grade {assessmentOut.grade} • {assessmentOut.level}
                      </p>
                    </div>
                    <ExportToolbar
                      title={assessmentOut.title}
                      subtitle={`Grade ${assessmentOut.grade} | ${assessmentOut.level}`}
                      filename={`rubric-${assessmentOut.title}`}
                      tool="assessment"
                      summary="4-criterion analytic rubric and student evaluation template"
                      rawContent={assessmentOut}
                      sections={[
                        { heading: "Learning Objectives", lines: assessmentOut.learningObjectives },
                        ...assessmentOut.criteria.map((c) => ({
                          heading: `${c.criterion} (${c.weight})`,
                          lines: [
                            `Excellent: ${c.descriptors.excellent}`,
                            `Proficient: ${c.descriptors.proficient}`,
                            `Developing: ${c.descriptors.developing}`,
                            `Beginning: ${c.descriptors.beginning}`,
                          ],
                        })),
                      ]}
                    />
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#080D0A] text-[#00E68A]">
                        <tr>
                          <th className="px-4 py-3">Criterion</th>
                          <th className="px-4 py-3">Excellent</th>
                          <th className="px-4 py-3">Proficient</th>
                          <th className="px-4 py-3">Developing</th>
                          <th className="px-4 py-3">Beginning</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {assessmentOut.criteria.map((c) => (
                          <tr key={c.criterion}>
                            <td className="px-4 py-3 font-semibold text-[#F5F7F5]">
                              {c.criterion}
                              <div className="text-[11px] text-[#00E68A]">{c.weight}</div>
                            </td>
                            <td className="px-4 py-3 text-[#929D96]">{c.descriptors.excellent}</td>
                            <td className="px-4 py-3 text-[#929D96]">{c.descriptors.proficient}</td>
                            <td className="px-4 py-3 text-[#929D96]">{c.descriptors.developing}</td>
                            <td className="px-4 py-3 text-[#929D96]">{c.descriptors.beginning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TEACHING RESOURCES */}
          {activeTab === "resources" && (
            <div className="studio-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Saved Teaching Resources</h2>
                  <p className="text-xs text-[#929D96]">Manage materials saved across your sessions.</p>
                </div>
                <Link
                  href="/resources"
                  className="rounded-xl border border-[#00E68A]/35 bg-[#00E68A]/10 px-4 py-2 text-xs font-semibold text-[#00E68A]"
                >
                  Open Resources Page
                </Link>
              </div>
              <div className="space-y-3">
                {savedMaterials.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#080D0A] p-4"
                  >
                    <div>
                      <div className="font-display text-sm font-semibold text-[#F5F7F5]">{item.title}</div>
                      <div className="text-xs text-[#929D96] mt-0.5">{item.summary}</div>
                      <div className="text-[11px] text-[#00E68A] mt-1">
                        Grade {item.grade} • {item.level} • {item.createdAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteMaterial(item.id)}
                      className="rounded-xl border border-white/10 p-2 text-[#929D96] hover:text-rose-400 hover:border-rose-400/40 transition"
                      aria-label="Delete material"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
