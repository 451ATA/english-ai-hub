"use client";

import React from "react";
import { ShieldCheck, Globe, UserCheck, Sliders } from "lucide-react";
import { useHub } from "@/context/HubContext";
import { PersonalizationBar } from "@/components/PersonalizationBar";

export default function SettingsPage() {
  const { role, setRole, language, setLanguage, aiMode, aiProviderLabel, notify } = useHub();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A855F7]">
          SETTINGS & PROFILE
        </span>
        <h1 className="font-display text-3xl font-bold text-[#F7F5FA] mt-1">
          Workspace Preferences & System Status
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Role Switcher */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F7F5FA]">
            <UserCheck className="h-4 w-4 text-[#A855F7]" />
            <span>Active Workspace Role</span>
          </div>
          <p className="text-xs text-[#9D96AA]">
            Select your primary role for personalized defaults across Teacher and Student studios.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(["teacher", "student"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRole(r);
                  notify(`Switched active role to ${r}`);
                }}
                className={`rounded-xl border p-3 text-sm font-semibold capitalize transition ${
                  role === r
                    ? "border-[#A855F7] bg-[#A855F7]/15 text-[#A855F7]"
                    : "border-white/10 bg-[#0A0812] text-[#9D96AA]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F7F5FA]">
            <Globe className="h-4 w-4 text-[#A855F7]" />
            <span>Interface Language</span>
          </div>
          <p className="text-xs text-[#9D96AA]">
            Toggle between English and Kazakh (Қазақ тілі) across platform navigation and headlines.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setLanguage("en");
                notify("Language set to English");
              }}
              className={`rounded-xl border p-3 text-sm font-semibold transition ${
                language === "en"
                  ? "border-[#A855F7] bg-[#A855F7]/15 text-[#A855F7]"
                  : "border-white/10 bg-[#0A0812] text-[#9D96AA]"
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage("kz");
                notify("Тіл қазақшаға ауыстырылды");
              }}
              className={`rounded-xl border p-3 text-sm font-semibold transition ${
                language === "kz"
                  ? "border-[#A855F7] bg-[#A855F7]/15 text-[#A855F7]"
                  : "border-white/10 bg-[#0A0812] text-[#9D96AA]"
              }`}
            >
              Қазақша (ҚАЗ)
            </button>
          </div>
        </div>
      </div>

      {/* Default Personalization */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F7F5FA]">
          <Sliders className="h-4 w-4 text-[#A855F7]" />
          <span>Curriculum Defaults</span>
        </div>
        <PersonalizationBar />
      </div>

      {/* AI & Supabase Integration Status */}
      <div className="studio-card p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F7F5FA]">
          <ShieldCheck className="h-4 w-4 text-[#A855F7]" />
          <span>Server-Side AI & Database Integration Status</span>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0A0812] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[#F7F5FA]">{aiProviderLabel}</div>
            <p className="text-xs text-[#9D96AA] mt-0.5">
              {aiMode === "live"
                ? "Server-side AI key detected. Requests route securely through Next.js API handlers."
                : "Running on transparent Studio Demo Engine. Configure DEEPSEEK_API_KEY (or GEMINI_API_KEY / OPENAI_API_KEY) and Supabase env vars in .env.local or Vercel Environment Variables to activate live cloud generation."}
            </p>
          </div>
          <span
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold shrink-0 ${
              aiMode === "live"
                ? "bg-[#A855F7]/15 text-[#A855F7] border border-[#A855F7]/35"
                : "bg-[#110D1C] text-[#9D96AA] border border-white/10"
            }`}
          >
            {aiMode === "live" ? "Live Mode" : "Demo Mode"}
          </span>
        </div>
      </div>
    </div>
  );
}
