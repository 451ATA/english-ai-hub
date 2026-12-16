"use client";

import React, { useState } from "react";
import { FileDown, FileText, Printer, BookmarkPlus, Copy, Check } from "lucide-react";
import { ExportSection, exportToDocx, exportToPdf, formatPlainText } from "@/lib/export-utils";
import { useHub } from "@/context/HubContext";
import { SavedMaterial } from "@/types";

interface ExportToolbarProps {
  title: string;
  subtitle: string;
  sections: ExportSection[];
  filename: string;
  tool: SavedMaterial["tool"];
  summary: string;
  rawContent: unknown;
}

export function ExportToolbar({
  title,
  subtitle,
  sections,
  filename,
  tool,
  summary,
  rawContent,
}: ExportToolbarProps) {
  const { personalization, saveMaterial, aiMode, notify } = useHub();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatPlainText(title, subtitle, sections));
      setCopied(true);
      notify("Copied generated content to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify("Unable to access clipboard in this browser", "error");
    }
  };

  const handleSave = () => {
    saveMaterial({
      title,
      tool,
      grade: personalization.grade,
      level: personalization.level,
      topic: personalization.topic || title,
      mode: aiMode,
      summary,
      content: rawContent,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 no-print">
      <button
        type="button"
        onClick={() => {
          exportToPdf(title, subtitle, sections, filename);
          notify("Downloaded PDF document");
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A0812] px-3 py-1.5 text-xs font-medium text-[#F7F5FA] hover:border-[#A855F7]/45 hover:text-[#A855F7] transition"
      >
        <FileDown className="h-3.5 w-3.5 text-[#A855F7]" />
        <span>Export PDF</span>
      </button>

      <button
        type="button"
        onClick={async () => {
          await exportToDocx(title, subtitle, sections, filename);
          notify("Downloaded DOCX document");
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A0812] px-3 py-1.5 text-xs font-medium text-[#F7F5FA] hover:border-[#A855F7]/45 hover:text-[#A855F7] transition"
      >
        <FileText className="h-3.5 w-3.5 text-[#A855F7]" />
        <span>Export DOCX</span>
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A0812] px-3 py-1.5 text-xs font-medium text-[#F7F5FA] hover:border-[#A855F7]/45 hover:text-[#A855F7] transition"
      >
        <Printer className="h-3.5 w-3.5 text-[#9D96AA]" />
        <span>Print</span>
      </button>

      <button
        type="button"
        onClick={handleSave}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#A855F7]/35 bg-[#A855F7]/10 px-3 py-1.5 text-xs font-semibold text-[#A855F7] hover:bg-[#A855F7]/20 transition"
      >
        {saved ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
        <span>{saved ? "Saved" : "Save"}</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A0812] px-3 py-1.5 text-xs font-medium text-[#9D96AA] hover:text-[#F7F5FA] transition"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#A855F7]" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
