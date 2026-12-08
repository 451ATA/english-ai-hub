"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Trash2, FileDown, Eye, Sparkles } from "lucide-react";
import { useHub } from "@/context/HubContext";
import { exportToPdf } from "@/lib/export-utils";
import { SavedMaterial } from "@/types";

export default function ResourcesPage() {
  const { savedMaterials, deleteMaterial, notify } = useHub();
  const [query, setQuery] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("ALL");
  const [selected, setSelected] = useState<SavedMaterial | null>(null);

  const filtered = savedMaterials.filter((item) => {
    const matchesQuery =
      !query.trim() ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.topic.toLowerCase().includes(query.toLowerCase()) ||
      item.summary.toLowerCase().includes(query.toLowerCase());
    const matchesLevel = filterLevel === "ALL" || item.level === filterLevel;
    return matchesQuery && matchesLevel;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00E68A]">
            TEACHING RESOURCES LIBRARY
          </span>
          <h1 className="font-display text-3xl font-bold text-[#F5F7F5] mt-1">
            Saved Lessons, Worksheets & Living Units
          </h1>
        </div>
        <Link
          href="/teacher"
          className="inline-flex items-center gap-2 rounded-xl bg-[#00E68A] px-4 py-2.5 text-xs font-semibold text-[#030604] hover:bg-[#19f59d]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Create New Material</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="studio-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#929D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved lessons, topics, or levels..."
            className="studio-input w-full pl-10 pr-4 py-2 text-sm"
          />
        </div>
        <div className="flex gap-1.5">
          {["ALL", "A1", "A2", "B1", "B2"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setFilterLevel(lvl)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                filterLevel === lvl
                  ? "bg-[#00E68A] text-[#030604]"
                  : "border border-white/10 bg-[#080D0A] text-[#929D96]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Library Grid */}
      {filtered.length === 0 ? (
        <div className="studio-card p-10 text-center space-y-2">
          <p className="font-display text-lg text-[#F5F7F5]">No matching resources found</p>
          <p className="text-sm text-[#929D96]">Generate and save materials from the Teacher AI Workspace or AI Living Textbook.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className="studio-card p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="rounded-lg border border-[#00E68A]/30 bg-[#00E68A]/10 px-2.5 py-0.5 text-[#00E68A] uppercase">
                    {item.tool}
                  </span>
                  <span className="text-[#929D96]">
                    Grade {item.grade} • {item.level}
                  </span>
                </div>
                <h2 className="font-display text-lg font-semibold text-[#F5F7F5]">{item.title}</h2>
                <p className="text-xs text-[#929D96] leading-relaxed">{item.summary}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-[11px] text-[#929D96]">{item.createdAt}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    className="rounded-lg border border-white/10 bg-[#080D0A] p-2 text-[#929D96] hover:text-[#00E68A]"
                    title="Inspect Material"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportToPdf(
                        item.title,
                        `Grade ${item.grade} | ${item.level} | ${item.tool}`,
                        [
                          { heading: "Summary", lines: [item.summary] },
                          {
                            heading: "Structured Content",
                            lines: [JSON.stringify(item.content, null, 2)],
                          },
                        ],
                        item.title
                      );
                      notify("Exported PDF");
                    }}
                    className="rounded-lg border border-white/10 bg-[#080D0A] p-2 text-[#929D96] hover:text-[#00E68A]"
                    title="Export PDF"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMaterial(item.id)}
                    className="rounded-lg border border-white/10 bg-[#080D0A] p-2 text-[#929D96] hover:text-rose-400"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspector Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-[20px] border border-white/15 bg-[#080D0A] p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#F5F7F5]">{selected.title}</h3>
                <p className="text-xs text-[#00E68A]">
                  Grade {selected.grade} • {selected.level} • {selected.tool}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-[#929D96] hover:text-[#F5F7F5]"
              >
                Close
              </button>
            </div>
            <p className="text-sm text-[#929D96]">{selected.summary}</p>
            <pre className="rounded-2xl border border-white/10 bg-[#030604] p-4 text-xs text-[#F5F7F5] overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(selected.content, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
