"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Compass,
  MessageSquare,
  BookOpen,
  Layers,
  PenTool,
  BookMarked,
  Headphones,
  Gamepad2,
  BarChart3,
  Mic,
  Volume2,
  Send,
  Sparkles,
  CheckCircle2,
  RotateCw,
  ArrowRight,
  Flame,
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { EnglishLevel } from "@/types";

type StudentTab =
  | "learning"
  | "speaking"
  | "grammar"
  | "vocabulary"
  | "writing"
  | "reading"
  | "listening"
  | "games"
  | "progress";

const studentNav: { id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "learning", label: "My Learning", icon: Compass },
  { id: "speaking", label: "AI Speaking Partner", icon: MessageSquare },
  { id: "grammar", label: "Grammar Zone", icon: BookOpen },
  { id: "vocabulary", label: "Vocabulary Zone", icon: Layers },
  { id: "writing", label: "Writing Assistant", icon: PenTool },
  { id: "reading", label: "Reading Zone", icon: BookMarked },
  { id: "listening", label: "Listening Zone", icon: Headphones },
  { id: "games", label: "Game Zone", icon: Gamepad2 },
  { id: "progress", label: "My Progress", icon: BarChart3 },
];

const speakingTopics = ["Daily Life", "Travel", "Education", "Technology", "Environment", "Hobbies"];

const vocabDeck = [
  {
    word: "sustainable",
    kz: "тұрақты",
    pos: "adjective",
    def: "able to continue long-term without harming resources",
    example: "Sustainable cities invest in clean transit and solar roofs.",
    visualTag: "Clean Energy & Nature",
  },
  {
    word: "resilient",
    kz: "төзімді, серпімді",
    pos: "adjective",
    def: "able to recover quickly from difficulties or adapt to change",
    example: "Resilient learners treat mistakes as helpful feedback.",
    visualTag: "Mindset & Growth",
  },
  {
    word: "collaborate",
    kz: "бірлесіп жұмыс істеу",
    pos: "verb",
    def: "to work together with others toward a shared goal",
    example: "Students collaborate on digital science posters.",
    visualTag: "Teamwork & Classroom",
  },
  {
    word: "comprehend",
    kz: "түсіну, ұғыну",
    pos: "verb",
    def: "to understand something deeply and clearly",
    example: "Context clues help readers comprehend new words.",
    visualTag: "Reading & Study",
  },
];

const readingLibrary: Record<
  EnglishLevel,
  { title: string; text: string; vocab: { word: string; note: string }[]; question: string; options: string[]; answer: string }
> = {
  A1: {
    title: "My Green School Day",
    text: "Every morning, Amina walks to her school with her friends. Their school has large windows and solar panels on the roof. In English class, students read short stories on tablets and practice new words together.",
    vocab: [
      { word: "solar panels", note: "devices that turn sunlight into electricity" },
      { word: "together", note: "with each other in a group" },
    ],
    question: "How does Amina go to school every morning?",
    options: ["She walks with her friends", "She takes an airplane", "She drives a truck", "She stays at home"],
    answer: "She walks with her friends",
  },
  A2: {
    title: "A Weekend Library Club",
    text: "Last Saturday, our English club organized a book exchange at the city library. Students brought favorite novels, wrote short recommendation cards, and discussed interesting characters in pairs.",
    vocab: [
      { word: "exchange", note: "giving one item and receiving another" },
      { word: "recommendation", note: "a suggestion that something is worth reading" },
    ],
    question: "What did students write during the book exchange?",
    options: ["Short recommendation cards", "Math tests", "Train tickets", "Shopping lists"],
    answer: "Short recommendation cards",
  },
  B1: {
    title: "How Smart Sensors Save Classroom Energy",
    text: "Across modern schools, engineers have installed smart sensors that measure classroom light and air quality automatically. If a room becomes empty after class, the lights dim smoothly, helping schools reduce electricity waste while keeping study spaces comfortable.",
    vocab: [
      { word: "automatically", note: "working by itself without manual control" },
      { word: "waste", note: "careless or unnecessary use of resources" },
    ],
    question: "What happens when a classroom becomes empty?",
    options: [
      "The lights dim smoothly to save electricity",
      "The windows lock for a week",
      "The computers erase files",
      "The alarm rings loudly",
    ],
    answer: "The lights dim smoothly to save electricity",
  },
  B2: {
    title: "Bilingual Thinking in a Connected Era",
    text: "Research in cognitive linguistics consistently demonstrates that switching thoughtfully between languages strengthens executive attention. Learners who connect English academic concepts with their native linguistic heritage often recall nuanced meanings more accurately over time.",
    vocab: [
      { word: "executive attention", note: "the brain's ability to focus and switch tasks purposefully" },
      { word: "nuanced", note: "having subtle, precise differences in meaning" },
    ],
    question: "According to the passage, what strengthens executive attention?",
    options: [
      "Switching thoughtfully between languages",
      "Avoiding all translation entirely",
      "Memorizing isolated lists without context",
      "Studying only one subject per year",
    ],
    answer: "Switching thoughtfully between languages",
  },
};

export function StudentWorkspaceView() {
  const { personalization, progress, recordQuizResult, markWordMastered, notify } = useHub();
  const [tab, setTab] = useState<StudentTab>("learning");

  // Speaking Partner state
  const [speakTopic, setSpeakTopic] = useState("Technology");
  const [speakLevel, setSpeakLevel] = useState<EnglishLevel>(personalization.level);
  const [speakInput, setSpeakInput] = useState("");
  const [speakingBusy, setSpeakingBusy] = useState(false);
  const [listeningMic, setListeningMic] = useState(false);
  const [chat, setChat] = useState<
    {
      sender: "ai" | "student";
      text: string;
      coaching?: string;
      corrections?: { issue: string; fix: string; explanation: string }[];
    }[]
  >([
    {
      sender: "ai",
      text: "Hello! I am your AI Speaking Partner. Pick a topic above and send a message—or tap the microphone to speak.",
      coaching: "Tip: Try answering in 2–3 complete sentences so I can give richer feedback.",
    },
  ]);

  // Grammar Zone state
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, string>>({});

  // Vocabulary Zone state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [matchSelectedWord, setMatchSelectedWord] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);

  // Writing Assistant state
  const [writingDraft, setWritingDraft] = useState(
    "I am agree that modern schools need clean energy. Digital tools are very good for students because teh lessons become interactive and interesting."
  );
  const [writingResult, setWritingResult] = useState<{
    score: number;
    summaryFeedback: string;
    issues: { original: string; suggestion: string; reason: string; type: string }[];
    vocabularyUpgrades: { basic: string; upgraded: string }[];
    improvedVersion: string;
  } | null>(null);
  const [writingBusy, setWritingBusy] = useState(false);

  // Reading Zone state
  const [readingLevel, setReadingLevel] = useState<EnglishLevel>(personalization.level);
  const [readingChoice, setReadingChoice] = useState<string | null>(null);

  // Listening Zone state
  const [showTranscript, setShowTranscript] = useState(false);
  const [listeningChoice, setListeningChoice] = useState<string | null>(null);
  const listeningScript =
    "Welcome to today's English listening lab. Scientists in Central Asia are testing solar-powered weather stations in mountain schools. Students read real temperature data in English and share weekly reports with partner classrooms abroad.";

  // Game Zone state
  const [gameStep, setGameStep] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [gamePicked, setGamePicked] = useState<string | null>(null);
  const gameRounds = [
    {
      prompt: "Unscramble: [learning / makes / interactive / AI / engaging]",
      options: [
        "AI makes learning interactive and engaging.",
        "Interactive learning AI makes engaging.",
        "Makes AI learning engaging interactive.",
      ],
      answer: "AI makes learning interactive and engaging.",
    },
    {
      prompt: "Pick the closest synonym for 'conserve':",
      options: ["protect and save", "spend rapidly", "break apart"],
      answer: "protect and save",
    },
    {
      prompt: "Complete: If she studies consistently, she ___ B2 fluency.",
      options: ["will reach", "reached", "reaching"],
      answer: "will reach",
    },
  ];

  const speakAloud = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      notify("Browser speech synthesis is unavailable here", "info");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const handleVoiceMic = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      notify("Voice input is not supported in this browser — type your message instead.", "info");
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRec as any)();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    setListeningMic(true);
    recognition.onresult = (event: { results: { transcript: string }[][] }) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setSpeakInput(transcript);
      setListeningMic(false);
    };
    recognition.onerror = () => setListeningMic(false);
    recognition.onend = () => setListeningMic(false);
    recognition.start();
  };

  const sendSpeakingMessage = async () => {
    if (!speakInput.trim() || speakingBusy) return;
    const userMsg = speakInput.trim();
    setSpeakInput("");
    setChat((prev) => [...prev, { sender: "student", text: userMsg }]);
    setSpeakingBusy(true);
    try {
      const res = await fetch("/api/ai/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "speak", message: userMsg, topic: speakTopic, level: speakLevel }),
      });
      const data = await res.json();
      setChat((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.reply,
          coaching: data.coachingNote,
          corrections: data.corrections,
        },
      ]);
    } catch {
      notify("Could not reach AI Speaking Partner", "error");
    } finally {
      setSpeakingBusy(false);
    }
  };

  const analyzeWriting = async () => {
    if (!writingDraft.trim()) return;
    setWritingBusy(true);
    try {
      const res = await fetch("/api/ai/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "write", text: writingDraft, level: personalization.level }),
      });
      const data = await res.json();
      setWritingResult(data);
      notify("Writing analysis complete");
    } catch {
      notify("Could not analyze writing", "error");
    } finally {
      setWritingBusy(false);
    }
  };

  const activeCard = vocabDeck[cardIdx];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#00E68A]">
            STUDENT LEARNING SPACE
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F7F5] mt-1">
            Personal English Practice Studio
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-[#00E68A]/30 bg-[#0D1511] px-3.5 py-2 text-xs">
            <Flame className="h-4 w-4 text-[#00E68A]" />
            <span>
              <strong className="text-[#F5F7F5]">{progress.streakDays}-Day</strong>{" "}
              <span className="text-[#929D96]">Streak</span>
            </span>
          </div>
          <Link
            href="/living-textbook"
            className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-4 py-2 text-xs font-semibold text-[#030604] hover:bg-[#19f59d] transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Open Living Textbook</span>
          </Link>
        </div>
      </div>

      {/* Horizontal / Wrap Compact Nav */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#080D0A] p-2">
        {studentNav.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                active
                  ? "bg-[#00E68A] text-[#030604] font-semibold"
                  : "text-[#929D96] hover:bg-white/[0.05] hover:text-[#F5F7F5]"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. MY LEARNING */}
      {tab === "learning" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Completed Lessons", val: String(progress.completedLessons) },
              { label: "Vocabulary Mastered", val: String(progress.vocabularyLearned) },
              { label: "Learning Streak", val: `${progress.streakDays} days` },
              { label: "Target Level", val: `CEFR ${personalization.level}` },
            ].map((stat) => (
              <div key={stat.label} className="studio-card p-5">
                <div className="text-xs text-[#929D96]">{stat.label}</div>
                <div className="font-display text-2xl font-bold text-[#00E68A] mt-1">{stat.val}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Practice Speaking with AI",
                desc: "Discuss daily topics or tech with instant grammar and vocabulary tips.",
                action: () => setTab("speaking"),
              },
              {
                title: "Review Flashcards",
                desc: "Flip interactive English–Kazakh vocabulary cards and match definitions.",
                action: () => setTab("vocabulary"),
              },
              {
                title: "Check Your Writing",
                desc: "Paste a paragraph to see grammar fixes and academic word upgrades.",
                action: () => setTab("writing"),
              },
            ].map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.action}
                className="studio-card p-6 text-left flex flex-col justify-between space-y-4 group"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F7F5] group-hover:text-[#00E68A] transition">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#929D96] mt-1">{card.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00E68A]">
                  <span>Start Practice</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. AI SPEAKING PARTNER */}
      {tab === "speaking" && (
        <div className="studio-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Speaking Partner</h2>
              <p className="text-xs text-[#929D96]">
                Select a topic and level. Receive natural follow-up questions plus grammar & vocabulary coaching.
              </p>
            </div>
            <select
              value={speakLevel}
              onChange={(e) => setSpeakLevel(e.target.value as EnglishLevel)}
              className="studio-input px-3 py-2 text-xs"
            >
              {(["A1", "A2", "B1", "B2"] as EnglishLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  Level {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {speakingTopics.map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setSpeakTopic(tp)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition ${
                  speakTopic === tp
                    ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                    : "border-white/10 bg-[#080D0A] text-[#929D96] hover:text-[#F5F7F5]"
                }`}
              >
                {tp}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {chat.map((msg, i) => (
              <div
                key={i}
                className={`rounded-2xl p-4 space-y-2 ${
                  msg.sender === "student"
                    ? "ml-auto max-w-xl bg-[#00E68A]/15 border border-[#00E68A]/30"
                    : "mr-auto max-w-2xl bg-[#080D0A] border border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#00E68A]">
                    {msg.sender === "ai" ? `AI Coach (${speakTopic})` : "You"}
                  </span>
                  {msg.sender === "ai" && (
                    <button
                      type="button"
                      onClick={() => speakAloud(msg.text)}
                      className="text-[#929D96] hover:text-[#00E68A]"
                      title="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-[#F5F7F5]">{msg.text}</p>
                {msg.coaching && <p className="text-xs text-[#929D96]">{msg.coaching}</p>}
                {msg.corrections && (
                  <div className="pt-2 border-t border-white/10 space-y-1">
                    {msg.corrections.map((c, idx) => (
                      <div key={idx} className="text-xs">
                        <span className="text-amber-300">{c.issue}</span> →{" "}
                        <span className="text-[#00E68A] font-medium">{c.fix}</span>{" "}
                        <span className="text-[#929D96]">({c.explanation})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleVoiceMic}
              className={`rounded-xl border px-3.5 py-2.5 transition ${
                listeningMic
                  ? "border-[#00E68A] bg-[#00E68A]/20 text-[#00E68A] animate-pulse"
                  : "border-white/10 bg-[#080D0A] text-[#929D96] hover:text-[#00E68A]"
              }`}
              title="Voice Input"
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={speakInput}
              onChange={(e) => setSpeakInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendSpeakingMessage()}
              placeholder={`Reply about ${speakTopic} in English...`}
              className="studio-input flex-1 px-4 py-2.5 text-sm"
            />
            <button
              type="button"
              disabled={speakingBusy}
              onClick={sendSpeakingMessage}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. GRAMMAR ZONE */}
      {tab === "grammar" && (
        <div className="studio-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Grammar Zone — Interactive Lab</h2>
            <p className="text-xs text-[#929D96]">
              Study the rule, inspect examples, and answer with instant verification.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
            <div className="font-display text-sm font-semibold text-[#00E68A]">
              Focus Rule: First Conditional & Present Perfect
            </div>
            <p className="text-sm text-[#F5F7F5]">
              Use <strong>If + Present Simple, will + Verb</strong> for real future results, and{" "}
              <strong>have / has + V3</strong> for experiences continuing to now.
            </p>
          </div>
          {[
            {
              id: "sg1",
              q: "If you ___ (practice) pronunciation for ten minutes daily, your speaking will sound clearer.",
              opts: ["practice", "will practice", "practiced"],
              ans: "practice",
              exp: "Real future condition uses Present Simple ('practice') in the if-clause.",
            },
            {
              id: "sg2",
              q: "Our class ___ (complete) three interactive textbook units this month.",
              opts: ["has completed", "completed", "completing"],
              ans: "has completed",
              exp: "'This month' is still ongoing -> Present Perfect ('has completed').",
            },
          ].map((item) => {
            const pick = grammarAnswers[item.id];
            return (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3">
                <div className="text-sm text-[#F5F7F5]">{item.q}</div>
                <div className="flex flex-wrap gap-2">
                  {item.opts.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setGrammarAnswers((p) => ({ ...p, [item.id]: opt }));
                        if (opt === item.ans) recordQuizResult("Grammar Zone Drill", 100, item.id);
                      }}
                      className={`rounded-xl border px-3.5 py-2 text-xs transition ${
                        pick === opt
                          ? opt === item.ans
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
                  <div className={`text-xs ${pick === item.ans ? "text-[#00E68A]" : "text-amber-300"}`}>
                    {pick === item.ans ? "Correct! " : `Correct answer: ${item.ans}. `}
                    {item.exp}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. VOCABULARY ZONE */}
      {tab === "vocabulary" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="studio-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Interactive Flashcards</h2>
              <span className="text-xs text-[#929D96]">
                {cardIdx + 1} / {vocabDeck.length}
              </span>
            </div>

            <div
              onClick={() => setFlipped(!flipped)}
              className="cursor-pointer rounded-2xl border border-[#00E68A]/30 bg-[#080D0A] p-8 min-h-[220px] flex flex-col justify-between transition hover:border-[#00E68A]"
            >
              <div className="flex items-center justify-between text-xs text-[#00E68A]">
                <span>{activeCard.visualTag}</span>
                <span>{flipped ? "Definition & Kazakh" : "Tap to flip"}</span>
              </div>
              {!flipped ? (
                <div className="text-center space-y-2 py-4">
                  <div className="font-display text-3xl font-bold text-[#F5F7F5]">{activeCard.word}</div>
                  <div className="text-xs uppercase tracking-widest text-[#929D96]">{activeCard.pos}</div>
                </div>
              ) : (
                <div className="space-y-2 py-2">
                  <div className="text-sm font-semibold text-[#00E68A]">Kazakh: {activeCard.kz}</div>
                  <p className="text-sm text-[#F5F7F5]">{activeCard.def}</p>
                  <p className="text-xs italic text-[#929D96]">&ldquo;{activeCard.example}&rdquo;</p>
                </div>
              )}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakAloud(activeCard.word);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#929D96] hover:text-[#00E68A]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Pronounce</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    markWordMastered(activeCard.word);
                    notify(`Marked "${activeCard.word}" as learned`);
                  }}
                  className="text-xs font-semibold text-[#00E68A] hover:underline"
                >
                  Mark Learned
                </button>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i - 1 + vocabDeck.length) % vocabDeck.length);
                }}
                className="rounded-xl border border-white/10 bg-[#080D0A] px-4 py-2 text-xs text-[#F5F7F5]"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setFlipped(!flipped)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D0A] px-4 py-2 text-xs text-[#00E68A]"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Flip Card</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => (i + 1) % vocabDeck.length);
                }}
                className="rounded-xl bg-[#00E68A] px-4 py-2 text-xs font-semibold text-[#030604]"
              >
                Next
              </button>
            </div>
          </div>

          {/* Interactive Matching Game */}
          <div className="studio-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Word Matching Mini-Game</h2>
            <p className="text-xs text-[#929D96]">Select a word on the left, then click its matching definition.</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                {vocabDeck.map((item) => {
                  const done = matchedWords.includes(item.word);
                  return (
                    <button
                      key={item.word}
                      type="button"
                      disabled={done}
                      onClick={() => setMatchSelectedWord(item.word)}
                      className={`w-full rounded-xl border p-3 text-left text-xs font-semibold transition ${
                        done
                          ? "border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A] opacity-70"
                          : matchSelectedWord === item.word
                          ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                          : "border-white/10 bg-[#080D0A] text-[#F5F7F5]"
                      }`}
                    >
                      {item.word}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                {[...vocabDeck].reverse().map((item) => {
                  const done = matchedWords.includes(item.word);
                  return (
                    <button
                      key={item.word}
                      type="button"
                      disabled={done}
                      onClick={() => {
                        if (!matchSelectedWord) return;
                        if (matchSelectedWord === item.word) {
                          setMatchedWords((p) => [...p, item.word]);
                          markWordMastered(item.word);
                          setMatchSelectedWord(null);
                          notify(`Matched "${item.word}"!`);
                        } else {
                          notify("Not quite — try matching a different definition", "info");
                        }
                      }}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                        done
                          ? "border-[#00E68A]/30 bg-[#00E68A]/10 text-[#00E68A]"
                          : "border-white/10 bg-[#080D0A] text-[#929D96] hover:text-[#F5F7F5]"
                      }`}
                    >
                      {item.def}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. WRITING ASSISTANT */}
      {tab === "writing" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="studio-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">AI Writing Assistant</h2>
            <p className="text-xs text-[#929D96]">
              Paste or write a paragraph. Get grammar & spelling diagnostics, vocabulary upgrades, and a polished rewrite.
            </p>
            <textarea
              rows={7}
              value={writingDraft}
              onChange={(e) => setWritingDraft(e.target.value)}
              className="studio-input w-full p-4 text-sm leading-relaxed"
              placeholder="Write or paste your English text here..."
            />
            <button
              type="button"
              disabled={writingBusy}
              onClick={analyzeWriting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-5 py-2.5 text-sm font-semibold text-[#030604] hover:bg-[#19f59d]"
            >
              <Sparkles className="h-4 w-4" />
              <span>{writingBusy ? "Analyzing..." : "Analyze & Improve Writing"}</span>
            </button>
          </div>

          <div className="studio-card p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#F5F7F5]">AI Feedback & Improved Draft</h3>
            {!writingResult ? (
              <p className="text-sm text-[#929D96]">
                Click &ldquo;Analyze &amp; Improve Writing&rdquo; to inspect detected corrections and upgraded phrasing.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-[#00E68A]/30 bg-[#00E68A]/10 px-4 py-2.5">
                  <span className="text-xs font-semibold text-[#00E68A]">Writing Clarity Score</span>
                  <span className="font-display text-lg font-bold text-[#00E68A]">{writingResult.score}/100</span>
                </div>
                <p className="text-xs text-[#929D96]">{writingResult.summaryFeedback}</p>
                <div className="space-y-2">
                  {writingResult.issues.map((iss, idx) => (
                    <div key={idx} className="rounded-xl border border-white/10 bg-[#080D0A] p-3 text-xs space-y-0.5">
                      <div>
                        <span className="uppercase text-[10px] text-[#00E68A] mr-2">{iss.type}</span>
                        <span className="text-rose-400 line-through">{iss.original}</span> →{" "}
                        <span className="text-[#00E68A] font-semibold">{iss.suggestion}</span>
                      </div>
                      <div className="text-[#929D96]">{iss.reason}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-1.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#00E68A]">
                    Improved Version
                  </div>
                  <p className="text-sm text-[#F5F7F5] leading-relaxed">{writingResult.improvedVersion}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. READING ZONE */}
      {tab === "reading" && (
        <div className="studio-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Leveled Reading Zone</h2>
            <div className="flex gap-1.5">
              {(["A1", "A2", "B1", "B2"] as EnglishLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setReadingLevel(lvl);
                    setReadingChoice(null);
                  }}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    readingLevel === lvl
                      ? "bg-[#00E68A] text-[#030604]"
                      : "border border-white/10 bg-[#080D0A] text-[#929D96]"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <h3 className="font-display text-lg font-semibold text-[#00E68A]">{readingLibrary[readingLevel].title}</h3>
          <p className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 text-sm leading-relaxed text-[#F5F7F5]">
            {readingLibrary[readingLevel].text}
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {readingLibrary[readingLevel].vocab.map((v) => (
              <div key={v.word} className="rounded-xl border border-white/10 bg-[#080D0A] p-3 text-xs">
                <strong className="text-[#00E68A]">{v.word}</strong>: <span className="text-[#929D96]">{v.note}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <div className="text-sm font-medium text-[#F5F7F5]">{readingLibrary[readingLevel].question}</div>
            <div className="grid sm:grid-cols-2 gap-2">
              {readingLibrary[readingLevel].options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setReadingChoice(opt);
                    if (opt === readingLibrary[readingLevel].answer) {
                      recordQuizResult(`Reading ${readingLevel}`, 100, `read-${readingLevel}`);
                    }
                  }}
                  className={`rounded-xl border p-3 text-left text-xs transition ${
                    readingChoice === opt
                      ? opt === readingLibrary[readingLevel].answer
                        ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                        : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                      : "border-white/10 bg-[#080D0A] text-[#929D96] hover:text-[#F5F7F5]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. LISTENING ZONE */}
      {tab === "listening" && (
        <div className="studio-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Listening Zone</h2>
              <p className="text-xs text-[#929D96]">Play the audio briefing, toggle transcript, and check comprehension.</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => speakAloud(listeningScript)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-4 py-2 text-xs font-semibold text-[#030604]"
              >
                <Volume2 className="h-4 w-4" />
                <span>Play Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTranscript(!showTranscript)}
                className="rounded-xl border border-white/10 bg-[#080D0A] px-4 py-2 text-xs text-[#F5F7F5]"
              >
                {showTranscript ? "Hide Transcript" : "Show Transcript"}
              </button>
            </div>
          </div>

          {showTranscript && (
            <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 text-sm text-[#929D96] leading-relaxed">
              {listeningScript}
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-3">
            <div className="text-sm font-medium text-[#F5F7F5]">
              What do students share with partner classrooms abroad?
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                "Weekly reports based on real temperature data",
                "Handwritten music sheets",
                "Sports scores from last winter",
                "History maps from ancient Rome",
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setListeningChoice(opt);
                    if (opt.startsWith("Weekly reports")) recordQuizResult("Listening Lab", 100, "listen-1");
                  }}
                  className={`rounded-xl border p-3 text-left text-xs transition ${
                    listeningChoice === opt
                      ? opt.startsWith("Weekly reports")
                        ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                        : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                      : "border-white/10 bg-[#0D1511] text-[#929D96]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. GAME ZONE */}
      {tab === "games" && (
        <div className="studio-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F5F7F5]">English Challenge Arena</h2>
              <p className="text-xs text-[#929D96]">Interactive rapid-fire rounds right in the browser.</p>
            </div>
            <div className="rounded-xl border border-[#00E68A]/30 bg-[#00E68A]/10 px-3.5 py-1.5 text-xs font-semibold text-[#00E68A]">
              Score: {gameScore} / {gameRounds.length}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#080D0A] p-5 space-y-4">
            <div className="text-xs text-[#00E68A] uppercase tracking-wider">
              Round {gameStep + 1} of {gameRounds.length}
            </div>
            <div className="text-base font-medium text-[#F5F7F5]">{gameRounds[gameStep].prompt}</div>
            <div className="space-y-2">
              {gameRounds[gameStep].options.map((opt) => {
                const isCorrect = opt === gameRounds[gameStep].answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (gamePicked) return;
                      setGamePicked(opt);
                      if (isCorrect) setGameScore((s) => s + 1);
                    }}
                    className={`w-full rounded-xl border p-3 text-left text-sm transition ${
                      gamePicked === opt
                        ? isCorrect
                          ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                          : "border-rose-400/50 bg-rose-500/10 text-rose-300"
                        : "border-white/10 bg-[#0D1511] text-[#F5F7F5] hover:border-[#00E68A]/40"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {gamePicked && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#00E68A]">
                  {gamePicked === gameRounds[gameStep].answer
                    ? "Spot on!"
                    : `Correct: ${gameRounds[gameStep].answer}`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (gameStep + 1 < gameRounds.length) {
                      setGameStep((s) => s + 1);
                      setGamePicked(null);
                    } else {
                      recordQuizResult("Game Zone Sprint", Math.round((gameScore / gameRounds.length) * 100));
                      setGameStep(0);
                      setGameScore(0);
                      setGamePicked(null);
                    }
                  }}
                  className="rounded-xl bg-[#00E68A] px-4 py-2 text-xs font-semibold text-[#030604]"
                >
                  {gameStep + 1 < gameRounds.length ? "Next Round" : "Finish & Save Score"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. MY PROGRESS */}
      {tab === "progress" && (
        <div className="studio-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#F5F7F5]">Skill Mastery Snapshot</h2>
            <Link href="/progress" className="text-xs font-semibold text-[#00E68A] hover:underline">
              Open Full Analytics Page
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(progress.skills).map(([skill, val]) => (
              <div key={skill} className="rounded-2xl border border-white/10 bg-[#080D0A] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="capitalize font-medium text-[#F5F7F5]">{skill}</span>
                  <span className="text-[#00E68A] font-semibold">{val}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-[#00E68A]" style={{ width: `${val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
