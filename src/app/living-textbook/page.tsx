"use client";

import React, { useRef, useState } from "react";
import {
  Sparkles,
  Upload,
  FileText,
  Image as ImageIcon,
  Type,
  BookOpen,
  Layers,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Gamepad2,
  Headphones,
  Volume2,
  Square,
  Loader2,
  Eye,
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { ExportToolbar } from "@/components/ExportToolbar";
import { generateLivingTextbookDemo } from "@/lib/ai-engine";
import { EnglishLevel, GradeLevel, LivingTextbookLesson } from "@/types";

type TextbookTab =
  | "overview"
  | "vocabulary"
  | "grammar"
  | "reading"
  | "speaking"
  | "exercises"
  | "games"
  | "listening";

const tabs: { id: TextbookTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: Eye },
  { id: "vocabulary", label: "Vocabulary", icon: Layers },
  { id: "grammar", label: "Grammar", icon: BookOpen },
  { id: "reading", label: "Reading", icon: FileText },
  { id: "speaking", label: "Speaking", icon: MessageSquare },
  { id: "exercises", label: "Exercises", icon: CheckCircle2 },
  { id: "games", label: "Games", icon: Gamepad2 },
  { id: "listening", label: "Listening", icon: Headphones },
];

const samplePresets = [
  {
    title: "Unit 4: Smart Green Neighborhoods",
    grade: 8 as GradeLevel,
    level: "B1" as EnglishLevel,
    text: `Cities of the Future: Smart Green Neighborhoods\n\nAround the world, architects and students are reimagining how neighborhoods work. Instead of relying solely on fossil fuels, modern eco-districts combine solar rooftops, vertical gardens, and intelligent public transit. In Astana and Almaty, young engineers have begun testing energy-efficient school buildings that monitor air quality and reduce electricity waste by thirty percent.\n\nIf urban planners design walkable streets alongside clean energy networks, residents will enjoy healthier air and stronger community spaces. However, technology alone cannot create a sustainable city. Citizens must also adopt mindful habits—recycling materials, conserving water, and sharing green spaces responsibly.`,
  },
  {
    title: "Unit 6: Satellites & Earth Observation",
    grade: 9 as GradeLevel,
    level: "B1" as EnglishLevel,
    text: `Satellites Above Our Planet\n\nEvery day, hundreds of Earth observation satellites orbit silently above our atmosphere. Engineers have designed high-resolution sensors that monitor forest health, glacier melt, and agricultural soil moisture in real time. If researchers detect early signs of drought from orbit, local communities will prepare water reserves much earlier.\n\nStudents in STEM clubs can now analyze open satellite maps directly from classroom computers, turning global space science into local environmental action.`,
  },
  {
    title: "Unit 2: Silk Road Heritage & Modern Trade",
    grade: 10 as GradeLevel,
    level: "B2" as EnglishLevel,
    text: `From Ancient Caravans to Digital Corridors\n\nFor centuries, Central Asian oasis cities connected scholars, artisans, and merchants along the Silk Road. Manuscripts on astronomy, medicine, and poetry traveled alongside silk and ceramics. Today, a new digital corridor links universities and young innovators across continents. When learners preserve cultural heritage while embracing modern communication, historical wisdom reinforces future creativity.`,
  },
];

export default function LivingTextbookPage() {
  const { personalization, updatePersonalization, markWordMastered, recordQuizResult, notify } = useHub();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState(samplePresets[0].text);
  const [topicTitle, setTopicTitle] = useState(samplePresets[0].title);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TextbookTab>("overview");
  const [readingMode, setReadingMode] = useState<"original" | "simplified" | "advanced">("original");

  const [lesson, setLesson] = useState<LivingTextbookLesson>(() =>
    generateLivingTextbookDemo({
      sourceText: samplePresets[0].text,
      sourceTitle: samplePresets[0].title,
      sourceType: "topic",
      grade: personalization.grade,
      level: personalization.level,
    })
  );

  // Interactive grading states
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, string>>({});
  const [gapInputs, setGapInputs] = useState<Record<string, string>>({});
  const [gapChecked, setGapChecked] = useState<Record<string, boolean>>({});
  const [shortInputs, setShortInputs] = useState<Record<string, string>>({});
  const [shortChecked, setShortChecked] = useState<Record<string, boolean>>({});
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, string>>({});
  const [listeningAnswers, setListeningAnswers] = useState<Record<string, string>>({});
  const [gameAnswers, setGameAnswers] = useState<Record<string, string>>({});
  const [matchedGameWords, setMatchedGameWords] = useState<string[]>([]);
  const [activeMatchWord, setActiveMatchWord] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState(0.95);

  const handleFile = (file: File) => {
    setSelectedFile(file);
    setTopicTitle(file.name.replace(/\.[^/.]+$/, ""));
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
    notify(`Loaded "${file.name}" — click Transform into Interactive Lesson`);
  };

  const resetInteractionState = () => {
    setMcqAnswers({});
    setTfAnswers({});
    setGapInputs({});
    setGapChecked({});
    setShortInputs({});
    setShortChecked({});
    setGrammarAnswers({});
    setListeningAnswers({});
    setGameAnswers({});
    setMatchedGameWords([]);
    setActiveMatchWord(null);
  };

  const transformTextbook = async (overrideGrade?: GradeLevel, overrideLevel?: EnglishLevel) => {
    setLoading(true);
    const grade = overrideGrade ?? personalization.grade;
    const level = overrideLevel ?? personalization.level;

    try {
      const form = new FormData();
      if (selectedFile) form.append("file", selectedFile);
      form.append("text", pastedText);
      form.append("title", topicTitle);
      form.append("grade", String(grade));
      form.append("level", level);

      const res = await fetch("/api/ai/living-textbook", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as LivingTextbookLesson;
      if (data?.overview) {
        setLesson(data);
        resetInteractionState();
        notify(`Transformed "${data.sourceTitle}" for Grade ${grade} (${level})`);
      }
    } catch {
      notify("Failed to transform textbook material", "error");
    } finally {
      setLoading(false);
    }
  };

  const speakText = (txt: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      notify("Speech synthesis is unavailable in this browser", "info");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(txt);
    utter.lang = "en-US";
    utter.rate = speechRate;
    window.speechSynthesis.speak(utter);
  };

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Compute live Exercises score
  const totalExercises =
    lesson.exercises.mcq.length +
    lesson.exercises.trueFalse.length +
    lesson.exercises.gapFill.length +
    lesson.exercises.shortAnswer.length;

  let earnedPoints = 0;
  lesson.exercises.mcq.forEach((q) => {
    if (mcqAnswers[q.id] === q.answer) earnedPoints += 1;
  });
  lesson.exercises.trueFalse.forEach((q) => {
    if (tfAnswers[q.id] === q.answer) earnedPoints += 1;
  });
  lesson.exercises.gapFill.forEach((q) => {
    if (gapChecked[q.id] && gapInputs[q.id]?.trim().toLowerCase() === q.answer.toLowerCase()) {
      earnedPoints += 1;
    }
  });
  lesson.exercises.shortAnswer.forEach((q) => {
    if (shortChecked[q.id]) {
      const val = (shortInputs[q.id] || "").toLowerCase();
      if (q.keywords.some((kw) => val.includes(kw))) earnedPoints += 1;
    }
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Centerpiece Showcase Header */}
      <div className="rounded-[20px] border border-[#00E68A]/30 bg-gradient-to-br from-[#0D1511] via-[#080D0A] to-[#030604] p-6 sm:p-8 shadow-emerald">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full emerald-pill px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>SIGNATURE FEATURE • SEMINAR WORKFLOW</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F7F5]">
              AI Living Textbook
            </h1>
            <p className="text-sm sm:text-base text-[#929D96]">
              Upload a textbook page (JPG, PNG, PDF), paste a passage, or choose a sample unit. Transform it instantaneously into an 8-tab interactive lesson calibrated to Grade 5–11 and CEFR A1–B2.
            </p>
          </div>

          {/* Instant Level & Grade Adaptation Controls */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#030604]/80 p-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#929D96] mb-1">Grade</label>
              <select
                value={personalization.grade}
                onChange={(e) => {
                  const g = Number(e.target.value) as GradeLevel;
                  updatePersonalization({ grade: g });
                  transformTextbook(g, personalization.level);
                }}
                className="studio-input px-3 py-1.5 text-xs"
              >
                {[5, 6, 7, 8, 9, 10, 11].map((g) => (
                  <option key={g} value={g}>
                    Grade {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#929D96] mb-1">CEFR Level</label>
              <div className="flex gap-1">
                {(["A1", "A2", "B1", "B2"] as EnglishLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      updatePersonalization({ level: lvl });
                      transformTextbook(personalization.grade, lvl);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      personalization.level === lvl
                        ? "bg-[#00E68A] text-[#030604]"
                        : "border border-white/10 bg-[#0D1511] text-[#929D96] hover:text-[#F5F7F5]"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload & Input Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`lg:col-span-5 cursor-pointer rounded-[20px] border-2 border-dashed p-6 flex flex-col items-center justify-center text-center space-y-3 transition ${
            dragActive
              ? "border-[#00E68A] bg-[#00E68A]/10"
              : "border-white/15 bg-[#080D0A]/90 hover:border-[#00E68A]/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/png,image/jpeg,image/jpg,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Uploaded textbook preview"
              className="max-h-40 rounded-xl border border-white/10 object-contain"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00E68A]/30 bg-[#0D1511] text-[#00E68A]">
              <Upload className="h-5 w-5" />
            </div>
          )}
          <div className="space-y-1">
            <div className="font-display text-sm font-semibold text-[#F5F7F5]">
              {selectedFile ? selectedFile.name : "Drop Textbook Page (PDF, JPG, PNG)"}
            </div>
            <p className="text-xs text-[#929D96]">
              Drag and drop a textbook scan or click to browse files from your device.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#929D96]">
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="h-3.5 w-3.5 text-[#00E68A]" /> JPG / PNG
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-[#00E68A]" /> PDF
            </span>
            <span className="inline-flex items-center gap-1">
              <Type className="h-3.5 w-3.5 text-[#00E68A]" /> Text
            </span>
          </div>
        </div>

        {/* Passage / Topic + Seminar Presets */}
        <div className="lg:col-span-7 studio-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
              Seminar Quick-Load Units
            </span>
            <div className="flex flex-wrap gap-1.5">
              {samplePresets.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                    setTopicTitle(preset.title);
                    setPastedText(preset.text);
                    updatePersonalization({ grade: preset.grade, level: preset.level, topic: preset.title });
                  }}
                  className="rounded-lg border border-white/10 bg-[#080D0A] px-2.5 py-1 text-[11px] text-[#929D96] hover:border-[#00E68A]/40 hover:text-[#00E68A] transition"
                >
                  {preset.title.split(":")[0]}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            placeholder="Lesson topic or textbook unit title..."
            className="studio-input w-full px-3.5 py-2 text-sm"
          />

          <textarea
            rows={4}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste textbook text here (or upload a file on the left)..."
            className="studio-input w-full px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#929D96]">
              Analyzes topic, vocabulary + Kazakh, grammar, 3 reading levels & 5 exercise formats.
            </span>
            <button
              type="button"
              disabled={loading}
              onClick={() => transformTextbook()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-6 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] shadow-emerald-sm disabled:opacity-60 transition"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>Transform into Interactive Lesson</span>
            </button>
          </div>
        </div>
      </div>

      {/* AI Analysis Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Main Topic", val: lesson.analysis.mainTopic },
          { label: "Complexity", val: lesson.analysis.complexity },
          { label: "Key Vocabulary", val: `${lesson.analysis.vocabularyCount} terms + KZ` },
          { label: "Grammar Structures", val: `${lesson.analysis.keyStructuresCount} structures` },
          { label: "Mode", val: lesson.mode === "live" ? "Live AI Vision/LLM" : "Studio Demo Engine" },
        ].map((item) => (
          <div key={item.label} className="studio-card p-4">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#929D96]">{item.label}</div>
            <div className="font-display text-sm font-semibold text-[#00E68A] mt-1 truncate">{item.val}</div>
          </div>
        ))}
      </div>

      {/* 8-TAB INTERACTIVE TEXTBOOK SHELL */}
      <div className="studio-card p-4 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((tb) => {
              const active = activeTab === tb.id;
              return (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => setActiveTab(tb.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-[#00E68A] text-[#030604] font-semibold"
                      : "border border-white/10 bg-[#080D0A] text-[#929D96] hover:text-[#F5F7F5]"
                  }`}
                >
                  <tb.icon className="h-3.5 w-3.5" />
                  <span>{tb.label}</span>
                </button>
              );
            })}
          </div>

          <ExportToolbar
            title={lesson.sourceTitle}
            subtitle={`AI Living Textbook | Grade ${lesson.grade} | ${lesson.level}`}
            filename={`living-textbook-${lesson.sourceTitle}`}
            tool="living-textbook"
            summary={lesson.overview.summary}
            rawContent={lesson}
            sections={[
              { heading: "Overview Summary", lines: [lesson.overview.summary] },
              {
                heading: "Vocabulary",
                lines: lesson.vocabulary.map((v) => `${v.word} (${v.translationKz}): ${v.definition}`),
              },
              {
                heading: "Original Reading",
                lines: [lesson.reading.original],
              },
              {
                heading: "Exercises Answer Key",
                lines: [
                  ...lesson.exercises.mcq.map((m) => `${m.prompt} -> ${m.answer}`),
                  ...lesson.exercises.gapFill.map((g) => `${g.sentence} -> ${g.answer}`),
                ],
              },
            ]}
          />
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">{lesson.sourceTitle}</h2>
              <p className="text-sm sm:text-base text-[#929D96] leading-relaxed">{lesson.overview.summary}</p>
              <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">Main Ideas</div>
                <ul className="space-y-1.5 text-sm text-[#F5F7F5]">
                  {lesson.overview.mainIdeas.map((idea, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#00E68A] shrink-0 mt-0.5" />
                      <span>{idea}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                Learning Objectives (Grade {lesson.grade} • {lesson.level})
              </div>
              <ul className="space-y-2.5 text-sm text-[#F5F7F5]">
                {lesson.overview.objectives.map((obj, idx) => (
                  <li key={idx} className="rounded-xl border border-white/10 bg-[#0D1511] p-3">
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: VOCABULARY */}
        {activeTab === "vocabulary" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lesson.vocabulary.map((v) => (
              <div key={v.word} className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-lg font-bold text-[#F5F7F5]">{v.word}</div>
                    <div className="text-xs text-[#929D96]">
                      {v.phonetic} • {v.partOfSpeech}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(`${v.word}. ${v.example}`)}
                    className="rounded-lg border border-white/10 p-2 text-[#00E68A] hover:bg-[#00E68A]/10"
                    title="Pronounce"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="inline-block rounded-lg bg-[#00E68A]/10 border border-[#00E68A]/25 px-2.5 py-0.5 text-xs font-medium text-[#00E68A]">
                  ҚАЗ: {v.translationKz}
                </div>
                <p className="text-xs text-[#F5F7F5] leading-relaxed">{v.definition}</p>
                <p className="text-xs italic text-[#929D96]">&ldquo;{v.example}&rdquo;</p>
                <button
                  type="button"
                  onClick={() => {
                    markWordMastered(v.word);
                    notify(`Added "${v.word}" to mastered vocabulary`);
                  }}
                  className="text-[11px] font-semibold text-[#00E68A] hover:underline"
                >
                  + Mark Mastered
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: GRAMMAR */}
        {activeTab === "grammar" && (
          <div className="space-y-6">
            {lesson.grammar.map((g, gi) => (
              <div key={gi} className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#00E68A]">{g.structure}</h3>
                  <p className="text-sm text-[#929D96] mt-1">{g.explanation}</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {g.examples.map((ex, i) => (
                    <div key={i} className="rounded-xl border border-white/10 bg-[#0D1511] p-3 text-xs text-[#F5F7F5]">
                      &ldquo;{ex}&rdquo;
                    </div>
                  ))}
                </div>
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#929D96]">
                    Interactive Grammar Check
                  </div>
                  {g.practice.map((p) => {
                    const pick = grammarAnswers[p.id];
                    const ok = pick === p.answer;
                    return (
                      <div key={p.id} className="rounded-xl border border-white/10 bg-[#0D1511] p-4 space-y-2.5">
                        <div className="text-sm text-[#F5F7F5]">{p.prompt}</div>
                        <div className="flex flex-wrap gap-2">
                          {p.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setGrammarAnswers((prev) => ({ ...prev, [p.id]: opt }))}
                              className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                                pick === opt
                                  ? opt === p.answer
                                    ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                                    : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                                  : "border-white/10 bg-[#080D0A] text-[#929D96]"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {pick && (
                          <div className={`text-xs ${ok ? "text-[#00E68A]" : "text-amber-300"}`}>
                            {ok ? "Correct! " : `Correct answer: ${p.answer}. `}
                            {p.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: READING */}
        {activeTab === "reading" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(["original", "simplified", "advanced"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setReadingMode(mode)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
                      readingMode === mode
                        ? "bg-[#00E68A] text-[#030604]"
                        : "border border-white/10 bg-[#080D0A] text-[#929D96]"
                    }`}
                  >
                    {mode} Text
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => speakText(lesson.reading[readingMode])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D0A] px-3.5 py-2 text-xs text-[#00E68A]"
              >
                <Volume2 className="h-4 w-4" />
                <span>Read Aloud</span>
              </button>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-6 text-base leading-relaxed text-[#F5F7F5] whitespace-pre-line">
              {lesson.reading[readingMode]}
            </div>
          </div>
        )}

        {/* TAB 5: SPEAKING */}
        {activeTab === "speaking" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                  Discussion Questions
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-[#F5F7F5]">
                  {lesson.speaking.discussionQuestions.map((dq, i) => (
                    <li key={i}>{dq}</li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                  Retelling Keywords
                </div>
                <div className="flex flex-wrap gap-2">
                  {lesson.speaking.retellingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-xl border border-[#00E68A]/30 bg-[#00E68A]/10 px-3 py-1 text-xs font-medium text-[#00E68A]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                Roleplay Conversation Prompts
              </div>
              {lesson.speaking.conversationPrompts.map((cp, i) => (
                <div key={i} className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-2">
                  <div className="font-display text-sm font-bold text-[#F5F7F5]">{cp.scenario}</div>
                  <p className="text-xs text-[#00E68A]">{cp.roleA}</p>
                  <p className="text-xs text-[#929D96]">{cp.roleB}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: EXERCISES (INSTANT GRADING + EXPLANATION + SCORE) */}
        {activeTab === "exercises" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#00E68A]/30 bg-[#00E68A]/10 px-5 py-3">
              <div className="text-sm font-semibold text-[#F5F7F5]">
                Interactive Knowledge Check — Instant Grading
              </div>
              <div className="flex items-center gap-4">
                <span className="font-display text-base font-bold text-[#00E68A]">
                  Score: {earnedPoints} / {totalExercises}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    recordQuizResult(
                      `Living Textbook: ${lesson.sourceTitle}`,
                      Math.round((earnedPoints / Math.max(1, totalExercises)) * 100),
                      lesson.id
                    )
                  }
                  className="rounded-xl bg-[#00E68A] px-3.5 py-1.5 text-xs font-semibold text-[#030604]"
                >
                  Save Score to Progress
                </button>
              </div>
            </div>

            {/* Multiple Choice */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">1. Multiple Choice</div>
              {lesson.exercises.mcq.map((q) => {
                const pick = mcqAnswers[q.id];
                const ok = pick === q.answer;
                return (
                  <div key={q.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3">
                    <div className="text-sm font-medium text-[#F5F7F5]">{q.prompt}</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setMcqAnswers((p) => ({ ...p, [q.id]: opt }))}
                          className={`rounded-xl border p-3 text-left text-xs transition ${
                            pick === opt
                              ? opt === q.answer
                                ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                                : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                              : "border-white/10 bg-[#0D1511] text-[#929D96] hover:text-[#F5F7F5]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {pick && (
                      <div className={`flex items-start gap-2 text-xs ${ok ? "text-[#00E68A]" : "text-amber-300"}`}>
                        {ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                        <span>
                          <strong>{ok ? "Correct!" : `Correct answer: ${q.answer}.`}</strong> {q.explanation}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Fill in the Gap */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">2. Fill in the Gap</div>
              {lesson.exercises.gapFill.map((g) => {
                const checked = gapChecked[g.id];
                const val = gapInputs[g.id] || "";
                const ok = val.trim().toLowerCase() === g.answer.toLowerCase();
                return (
                  <div key={g.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3">
                    <div className="text-sm text-[#F5F7F5]">{g.sentence}</div>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setGapInputs((p) => ({ ...p, [g.id]: e.target.value }))}
                        placeholder={`Hint: ${g.blankHint}`}
                        className="studio-input px-3 py-1.5 text-xs w-64"
                      />
                      <button
                        type="button"
                        onClick={() => setGapChecked((p) => ({ ...p, [g.id]: true }))}
                        className="rounded-xl bg-[#00E68A] px-3.5 py-1.5 text-xs font-semibold text-[#030604]"
                      >
                        Check Answer
                      </button>
                    </div>
                    {checked && (
                      <div className={`text-xs ${ok ? "text-[#00E68A]" : "text-amber-300"}`}>
                        {ok ? "Correct! " : `Correct answer: ${g.answer}. `}
                        {g.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* True / False */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">3. True / False</div>
              {lesson.exercises.trueFalse.map((tf) => {
                const pick = tfAnswers[tf.id];
                const ok = pick === tf.answer;
                return (
                  <div key={tf.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2.5">
                    <div className="text-sm text-[#F5F7F5]">{tf.statement}</div>
                    <div className="flex gap-2">
                      {(["True", "False"] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setTfAnswers((p) => ({ ...p, [tf.id]: opt }))}
                          className={`rounded-xl border px-4 py-1.5 text-xs font-semibold ${
                            pick === opt
                              ? opt === tf.answer
                                ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                                : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                              : "border-white/10 bg-[#0D1511] text-[#929D96]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {pick && (
                      <div className={`text-xs ${ok ? "text-[#00E68A]" : "text-amber-300"}`}>
                        {ok ? "Correct! " : `Correct answer: ${tf.answer}. `}
                        {tf.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Short Answer */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">4. Short Answer</div>
              {lesson.exercises.shortAnswer.map((sa) => {
                const checked = shortChecked[sa.id];
                const val = shortInputs[sa.id] || "";
                const hasConcept = sa.keywords.some((kw) => val.toLowerCase().includes(kw));
                return (
                  <div key={sa.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3">
                    <div className="text-sm text-[#F5F7F5]">{sa.prompt}</div>
                    <textarea
                      rows={2}
                      value={val}
                      onChange={(e) => setShortInputs((p) => ({ ...p, [sa.id]: e.target.value }))}
                      placeholder="Write your 1–2 sentence response..."
                      className="studio-input w-full p-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShortChecked((p) => ({ ...p, [sa.id]: true }))}
                      className="rounded-xl bg-[#00E68A] px-4 py-1.5 text-xs font-semibold text-[#030604]"
                    >
                      Check Response
                    </button>
                    {checked && (
                      <div className="text-xs space-y-1">
                        <div className={hasConcept ? "text-[#00E68A]" : "text-amber-300"}>
                          {hasConcept ? "Strong response! Key concepts detected." : "Review key ideas and compare below."}
                        </div>
                        <div className="text-[#929D96]">Model Answer: {sa.sampleAnswer}</div>
                        <div className="text-[#929D96]">{sa.explanation}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 7: GAMES */}
        {activeTab === "games" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Vocabulary Matching */}
            <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                Vocabulary Matching
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  {lesson.games.matchingPairs.map((pair) => {
                    const done = matchedGameWords.includes(pair.word);
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={done}
                        onClick={() => setActiveMatchWord(pair.word)}
                        className={`w-full rounded-xl border p-3 text-left text-xs font-semibold ${
                          done
                            ? "border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A]"
                            : activeMatchWord === pair.word
                            ? "border-[#00E68A] bg-[#00E68A]/20 text-[#00E68A]"
                            : "border-white/10 bg-[#0D1511] text-[#F5F7F5]"
                        }`}
                      >
                        {pair.word}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  {[...lesson.games.matchingPairs].reverse().map((pair) => {
                    const done = matchedGameWords.includes(pair.word);
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          if (!activeMatchWord) return;
                          if (activeMatchWord === pair.word) {
                            setMatchedGameWords((p) => [...p, pair.word]);
                            setActiveMatchWord(null);
                            notify(`Matched "${pair.word}"!`);
                          } else {
                            notify("Try another definition!", "info");
                          }
                        }}
                        className={`w-full rounded-xl border p-3 text-left text-xs ${
                          done
                            ? "border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A]"
                            : "border-white/10 bg-[#0D1511] text-[#929D96] hover:text-[#F5F7F5]"
                        }`}
                      >
                        {pair.clue}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Rapid Quiz & Grammar Challenge */}
            <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                Grammar & Rapid Quiz Challenge
              </div>
              {[...lesson.games.grammarChallenge, ...lesson.games.rapidQuiz.map((r) => ({ ...r, prompt: r.question }))].map(
                (item) => {
                  const pick = gameAnswers[item.id];
                  const ok = pick === item.answer;
                  return (
                    <div key={item.id} className="rounded-xl border border-white/10 bg-[#0D1511] p-4 space-y-2">
                      <div className="text-xs font-medium text-[#F5F7F5]">{item.prompt}</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {item.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setGameAnswers((p) => ({ ...p, [item.id]: opt }))}
                            className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] ${
                              pick === opt
                                ? opt === item.answer
                                  ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                                  : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                                : "border-white/10 bg-[#080D0A] text-[#929D96]"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {pick && (
                        <div className={`text-[11px] ${ok ? "text-[#00E68A]" : "text-amber-300"}`}>
                          {ok ? "Correct! " : `Answer: ${item.answer}. `}
                          {item.explanation}
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        )}

        {/* TAB 8: LISTENING */}
        {activeTab === "listening" && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F5F7F5]">{lesson.listening.title}</h3>
                <p className="text-xs text-[#929D96]">Text-to-speech audio playback with speed control</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className="studio-input px-2.5 py-1.5 text-xs"
                >
                  <option value={0.85}>0.85x Slow</option>
                  <option value={0.95}>0.95x Normal</option>
                  <option value={1.1}>1.10x Fast</option>
                </select>
                <button
                  type="button"
                  onClick={() => speakText(lesson.listening.transcript)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E68A] px-4 py-2 text-xs font-semibold text-[#030604]"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Play Audio</span>
                </button>
                <button
                  type="button"
                  onClick={stopSpeech}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0D1511] px-3 py-2 text-xs text-[#929D96]"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 text-sm text-[#929D96] leading-relaxed">
              <div className="text-[11px] uppercase tracking-wider text-[#00E68A] mb-1">Transcript</div>
              {lesson.listening.transcript}
            </div>

            <div className="space-y-3">
              {lesson.listening.questions.map((lq) => {
                const pick = listeningAnswers[lq.id];
                const ok = pick === lq.answer;
                return (
                  <div key={lq.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2.5">
                    <div className="text-sm font-medium text-[#F5F7F5]">{lq.question}</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {lq.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setListeningAnswers((p) => ({ ...p, [lq.id]: opt }))}
                          className={`rounded-xl border p-3 text-left text-xs ${
                            pick === opt
                              ? opt === lq.answer
                                ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                                : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                              : "border-white/10 bg-[#0D1511] text-[#929D96]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {pick && (
                      <div className={`text-xs ${ok ? "text-[#00E68A]" : "text-amber-300"}`}>
                        {ok ? "Correct! " : `Correct answer: ${lq.answer}. `}
                        {lq.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
