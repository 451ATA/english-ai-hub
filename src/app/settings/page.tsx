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
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00E68A]">
          SETTINGS & PROFILE
        </span>
        <h1 className="font-display text-3xl font-bold text-[#F5F7F5] mt-1">
          Workspace Preferences & System Status
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Role Switcher */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7F5]">
            <UserCheck className="h-4 w-4 text-[#00E68A]" />
            <span>Active Workspace Role</span>
          </div>
          <p className="text-xs text-[#929D96]">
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
                    ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                    : "border-white/10 bg-[#080D0A] text-[#929D96]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7F5]">
            <Globe className="h-4 w-4 text-[#00E68A]" />
            <span>Interface Language</span>
          </div>
          <p className="text-xs text-[#929D96]">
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
                  ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                  : "border-white/10 bg-[#080D0A] text-[#929D96]"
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
                  ? "border-[#00E68A] bg-[#00E68A]/15 text-[#00E68A]"
                  : "border-white/10 bg-[#080D0A] text-[#929D96]"
              }`}
            >
              Қазақша (ҚАЗ)
            </button>
          </div>
        </div>
      </div>

      {/* Default Personalization */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7F5]">
          <Sliders className="h-4 w-4 text-[#00E68A]" />
          <span>Curriculum Defaults</span>
        </div>
        <PersonalizationBar />
      </div>

      {/* AI & Supabase Integration Status */}
      <div className="studio-card p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7F5]">
          <ShieldCheck className="h-4 w-4 text-[#00E68A]" />
          <span>Server-Side AI & Database Integration Status</span>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#080D0A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[#F5F7F5]">{aiProviderLabel}</div>
            <p className="text-xs text-[#929D96] mt-0.5">
              {aiMode === "live"
                ? "Server-side AI key detected. Requests route securely through Next.js API handlers."
                : "Running on transparent Studio Demo Engine. Configure DEEPSEEK_API_KEY (or GEMINI_API_KEY / OPENAI_API_KEY) and Supabase env vars in .env.local or Vercel Environment Variables to activate live cloud generation."}
            </p>
          </div>
          <span
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold shrink-0 ${
              aiMode === "live"
                ? "bg-[#00E68A]/15 text-[#00E68A] border border-[#00E68A]/35"
                : "bg-[#0D1511] text-[#929D96] border border-white/10"
            }`}
          >
            {aiMode === "live" ? "Live Mode" : "Demo Mode"}
          </span>
        </div>
      </div>
    </div>
  );
}
