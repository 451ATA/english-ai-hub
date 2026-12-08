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
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D0A] px-3 py-1.5 text-xs font-medium text-[#F5F7F5] hover:border-[#00E68A]/45 hover:text-[#00E68A] transition"
      >
        <FileDown className="h-3.5 w-3.5 text-[#00E68A]" />
        <span>Export PDF</span>
      </button>

      <button
        type="button"
        onClick={async () => {
          await exportToDocx(title, subtitle, sections, filename);
          notify("Downloaded DOCX document");
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D0A] px-3 py-1.5 text-xs font-medium text-[#F5F7F5] hover:border-[#00E68A]/45 hover:text-[#00E68A] transition"
      >
        <FileText className="h-3.5 w-3.5 text-[#00E68A]" />
        <span>Export DOCX</span>
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D0A] px-3 py-1.5 text-xs font-medium text-[#F5F7F5] hover:border-[#00E68A]/45 hover:text-[#00E68A] transition"
      >
        <Printer className="h-3.5 w-3.5 text-[#929D96]" />
        <span>Print</span>
      </button>

      <button
        type="button"
        onClick={handleSave}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#00E68A]/35 bg-[#00E68A]/10 px-3 py-1.5 text-xs font-semibold text-[#00E68A] hover:bg-[#00E68A]/20 transition"
      >
        {saved ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
        <span>{saved ? "Saved" : "Save"}</span>
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D0A] px-3 py-1.5 text-xs font-medium text-[#929D96] hover:text-[#F5F7F5] transition"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#00E68A]" /> : <Copy className="h-3.5 w-3.5" />}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
