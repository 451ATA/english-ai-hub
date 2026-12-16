"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Sparkles,
  GraduationCap,
  Users,
  Layers,
  FileText,
  Mic,
  Gamepad2,
  CheckCircle2,
  Sliders,
  Upload,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { t } from "@/lib/i18n";
import { HeroWorkspacePreview } from "@/components/HeroWorkspacePreview";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5 },
};

export default function LandingPage() {
  const { language } = useHub();
  const copy = t(language);

  const aiToolsShowcase = [
    { title: "AI Lesson Planner", desc: "Structured 45-min lesson arcs calibrated for Grades 5–11.", icon: Layers },
    { title: "Grammar Generator", desc: "Rules, comparison tables, common mistakes & drills.", icon: BookOpen },
    { title: "Worksheet Generator", desc: "Printable exercises with instant answer keys.", icon: FileText },
    { title: "3-Tier Differentiation", desc: "Beginner, Intermediate, and Advanced versions of one text.", icon: Sliders },
    { title: "Test Generator", desc: "MCQs, True/False, gap-fill, matching & scoring rubrics.", icon: CheckCircle2 },
    { title: "Reading & Listening", desc: "Passages, comprehension checks & speech synthesis.", icon: Mic },
    { title: "Classroom Games", desc: "Word matching, sentence building & quiz competitions.", icon: Gamepad2 },
    { title: "AI Assessment", desc: "Descriptors, analytic rubrics & student evaluation templates.", icon: GraduationCap },
    { title: "AI Living Textbook", desc: "Convert any textbook page into an 8-tab interactive unit.", icon: Sparkles },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A855F7]/30 bg-[#110D1C]/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A855F7]" />
              <span>{copy.hero.badge}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#F7F5FA]">
              {copy.hero.headlineLine1}
              <br />
              <span className="text-[#A855F7]">{copy.hero.headlineLine2}</span>
              <br />
              {copy.hero.headlineLine3}
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#9D96AA]">
              {copy.hero.subtext}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/living-textbook"
                className="inline-flex items-center gap-2 rounded-xl bg-[#A855F7] px-6 py-3.5 text-sm font-semibold text-[#05030A] transition hover:bg-[#C084FC] shadow-purple"
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#110D1C] px-6 py-3.5 text-sm font-semibold text-[#F7F5FA] transition hover:border-[#A855F7]/45 hover:text-[#A855F7]"
              >
                <span>{copy.hero.secondaryCta}</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
              <div>
                <div className="font-display text-2xl font-bold text-[#F7F5FA]">5–11</div>
                <div className="text-xs text-[#9D96AA]">School Grades</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#A855F7]">A1–B2</div>
                <div className="text-xs text-[#9D96AA]">CEFR Levels</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#F7F5FA]">EN / ҚАЗ</div>
                <div className="text-xs text-[#9D96AA]">Bilingual Support</div>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <HeroWorkspacePreview />
          </div>
        </div>
      </section>

      {/* 1. PLATFORM INTRODUCTION */}
      <section className="border-t border-white/10 bg-[#0A0812]/75 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="max-w-3xl space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
              {copy.sections.introTag}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F5FA]">
              {copy.sections.introTitle}
            </h2>
            <p className="text-[#9D96AA] text-base leading-relaxed">
              English AI Hub unites curriculum authoring, adaptive student practice, and live textbook transformation inside one calm, obsidian-and-violet interface.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Unified Personalization",
                desc: "Set Grade (5–11), CEFR level (A1–B2), topic, and difficulty once—every generator respects your classroom profile.",
                icon: Sliders,
              },
              {
                title: "Instant Classroom Exports",
                desc: "Export polished lesson plans, worksheets, and tests directly to PDF, DOCX, or print-ready layouts.",
                icon: FileText,
              },
              {
                title: "Interactive Feedback Loop",
                desc: "Every exercise evaluates responses immediately with clear explanations, hints, and progress analytics.",
                icon: Zap,
              },
            ].map((item) => (
              <motion.div key={item.title} {...fadeUp} className="studio-card p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A855F7]/30 bg-[#A855F7]/10 text-[#A855F7]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#F7F5FA]">{item.title}</h3>
                <p className="text-sm text-[#9D96AA] leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FOR TEACHERS & 3. FOR STUDENTS */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-2">
          {/* For Teachers */}
          <motion.div {...fadeUp} className="studio-card p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
                <GraduationCap className="h-4 w-4" />
                <span>{copy.sections.teachersTag}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F5FA]">
                {copy.sections.teachersTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#9D96AA] leading-relaxed">
                Design full lesson plans, three-level differentiated readings, grammar tables, summative tests, classroom games, and analytic rubrics in one focused studio.
              </p>
              <ul className="grid grid-cols-2 gap-2.5 pt-2 text-sm text-[#F7F5FA]">
                {[
                  "AI Lesson Planner",
                  "3-Level Differentiation",
                  "Test & Rubric Builder",
                  "PDF & DOCX Export",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#A855F7] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Link
                href="/teacher"
                className="inline-flex items-center gap-2 rounded-xl bg-[#A855F7] px-5 py-3 text-sm font-semibold text-[#05030A] hover:bg-[#C084FC] transition"
              >
                <span>Open Teacher Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* For Students */}
          <motion.div {...fadeUp} className="studio-card p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
                <Users className="h-4 w-4" />
                <span>{copy.sections.studentsTag}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F5FA]">
                {copy.sections.studentsTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#9D96AA] leading-relaxed">
                Converse with an AI Speaking Partner, practice Writing with instant feedback, review Vocabulary flashcards, listen to audio briefings, and track every milestone.
              </p>
              <ul className="grid grid-cols-2 gap-2.5 pt-2 text-sm text-[#F7F5FA]">
                {[
                  "AI Speaking Partner",
                  "AI Writing Assistant",
                  "Vocabulary & Flashcards",
                  "Skill Progress Analytics",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#A855F7] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Link
                href="/student"
                className="inline-flex items-center gap-2 rounded-xl border border-[#A855F7]/40 bg-[#110D1C] px-5 py-3 text-sm font-semibold text-[#A855F7] hover:bg-[#A855F7]/10 transition"
              >
                <span>Open Student Space</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. SIGNATURE FEATURE — AI LIVING TEXTBOOK */}
      <section className="border-y border-white/10 bg-[#0A0812]/85 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="rounded-[20px] border border-[#A855F7]/30 bg-gradient-to-br from-[#110D1C] via-[#0A0812] to-[#05030A] p-8 sm:p-10 shadow-purple"
          >
            <div className="grid gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full purple-pill px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{copy.sections.textbookTag}</span>
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F5FA]">
                  {copy.sections.textbookTitle}
                </h2>
                <p className="text-base text-[#9D96AA] leading-relaxed">
                  Drop a textbook photo, PDF page, reading passage, or topic. English AI Hub extracts the main theme, key vocabulary with Kazakh equivalents, grammar structures, three reading levels, speaking prompts, interactive exercises, games, and spoken audio.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {["Overview", "Vocabulary", "Grammar", "Reading", "Speaking", "Exercises", "Games", "Listening"].map(
                    (tab) => (
                      <span
                        key={tab}
                        className="rounded-xl border border-white/10 bg-[#05030A] px-3 py-1.5 text-xs font-medium text-[#F7F5FA]"
                      >
                        {tab}
                      </span>
                    )
                  )}
                </div>
                <div className="pt-2">
                  <Link
                    href="/living-textbook"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#A855F7] px-6 py-3.5 text-sm font-semibold text-[#05030A] hover:bg-[#C084FC] transition shadow-purple-sm"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Launch AI Living Textbook</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                {[
                  { step: "01", title: "Upload Page / Paste Text", desc: "Drag & drop JPG, PNG, PDF or use a built-in textbook scan." },
                  { step: "02", title: "AI Structural Analysis", desc: "Identifies topic, CEFR complexity, grammar, and target words." },
                  { step: "03", title: "Interactive 8-Tab Lesson", desc: "Adapt instantly between A1, A2, B1, B2 and Grades 5–11." },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#05030A]/80 p-4"
                  >
                    <span className="font-display text-sm font-bold text-[#A855F7] pt-0.5">{s.step}</span>
                    <div>
                      <div className="font-display text-sm font-semibold text-[#F7F5FA]">{s.title}</div>
                      <div className="text-xs text-[#9D96AA] mt-0.5">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. AI TOOLS SHOWCASE */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
                {copy.sections.toolsTag}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F5FA]">
                {copy.sections.toolsTitle}
              </h2>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#A855F7] hover:underline"
            >
              <span>Explore All AI Tools</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {aiToolsShowcase.map((tool) => (
              <motion.div key={tool.title} {...fadeUp} className="studio-card p-6 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0A0812] text-[#A855F7]">
                  <tool.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#F7F5FA]">{tool.title}</h3>
                <p className="text-sm text-[#9D96AA] leading-relaxed">{tool.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="border-t border-white/10 bg-[#0A0812]/75 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="max-w-2xl space-y-2 mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
              {copy.sections.howTag}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F5FA]">
              {copy.sections.howTitle}
            </h2>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Set Class & Level",
                desc: "Choose Grade 5–11, CEFR A1–B2, and your lesson topic or upload a textbook page.",
              },
              {
                num: "02",
                title: "Generate & Adapt",
                desc: "Produce structured plans, differentiated tiers, quizzes, audio, and bilingual explanations.",
              },
              {
                num: "03",
                title: "Teach, Practice & Export",
                desc: "Run interactive checks live in class, assign student practice, or export PDF/DOCX.",
              },
            ].map((step) => (
              <motion.div key={step.num} {...fadeUp} className="studio-card p-6 space-y-3">
                <span className="font-display text-2xl font-bold text-[#A855F7]">{step.num}</span>
                <h3 className="font-display text-lg font-semibold text-[#F7F5FA]">{step.title}</h3>
                <p className="text-sm text-[#9D96AA] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY ENGLISH AI HUB */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="max-w-2xl space-y-2 mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
              {copy.sections.whyTag}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F7F5FA]">
              {copy.sections.whyTitle}
            </h2>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-4">
            {[
              { title: "Zero Clutter UI", desc: "Studio-grade typography and dark ergonomics built for long classroom sessions.", icon: Sparkles },
              { title: "EN / ҚАЗ Ready", desc: "Seamless interface switching and Kazakh vocabulary translations.", icon: BookOpen },
              { title: "Honest AI Status", desc: "Clear separation between live API generation and studio demonstration mode.", icon: ShieldCheck },
              { title: "Built for Seminars", desc: "One-click sample textbook scans and live grading ready for classroom demos.", icon: Zap },
            ].map((card) => (
              <motion.div key={card.title} {...fadeUp} className="studio-card p-6 space-y-3">
                <card.icon className="h-5 w-5 text-[#A855F7]" />
                <h3 className="font-display text-base font-semibold text-[#F7F5FA]">{card.title}</h3>
                <p className="text-sm text-[#9D96AA]">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="border-t border-white/10 bg-[#0A0812]/90 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F7F5FA]">
            {copy.sections.ctaTitle}
          </h2>
          <p className="text-base sm:text-lg text-[#9D96AA] max-w-2xl mx-auto">
            {copy.sections.ctaSub}
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/living-textbook"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A855F7] px-7 py-3.5 text-sm font-semibold text-[#05030A] hover:bg-[#C084FC] transition shadow-purple"
            >
              <span>Try AI Living Textbook</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/teacher"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#110D1C] px-7 py-3.5 text-sm font-semibold text-[#F7F5FA] hover:border-[#A855F7]/45 transition"
            >
              <span>Enter Teacher Workspace</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
