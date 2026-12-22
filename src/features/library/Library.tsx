"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHead } from "@/components/layout/PageHead";
import { Sheet } from "@/components/sheet/Sheet";
import { SheetToolbar } from "@/components/sheet/SheetToolbar";
import { PAGE_ICONS } from "@/components/tool-icons";
import { buttonClass } from "@/components/ui/controls";
import { docFromUnknown, obj } from "@/lib/doc";
import { useHub } from "@/state/hub";
import type { SavedMaterial } from "@/types";

export function Library() {
  const { t, ready, lang, materials, deleteMaterial } = useHub();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState(true);

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? materials.filter((m) => `${m.title} ${m.topic}`.toLowerCase().includes(q)) : materials;
  }, [materials, query]);
  const open = materials.find((m) => m.id === openId) ?? null;
  const doc = open && docFromUnknown(open.title, [`Grade ${open.grade}`, open.level], open.content);
  const toolName = (tool: SavedMaterial["tool"]) => (tool === "living-textbook" ? t.nav.textbook : (t.tools[tool]?.name ?? tool));
  const date = (value: string) =>
    new Date(value).toLocaleDateString(lang === "kz" ? "kk-KZ" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <PageHead title={t.library.title} lead={t.library.lead} icon={PAGE_ICONS.library} tone="peach" />
      {ready && !materials.length ? (
        <div className="wrap">
          <div className="panel py-16 sm:px-12 sm:py-20">
            <h2 className="display text-4xl sm:text-5xl">{t.library.empty}</h2>
            <p className="mt-4 text-lg text-ink-soft">{t.library.emptyText}</p>
            <Link href="/teacher" className={`${buttonClass("primary", "lg")} mt-8`}>
              {t.home.teacherCta}
            </Link>
          </div>
        </div>
      ) : (
        <div>
          <div className="wrap grid items-start gap-4 lg:grid-cols-[21rem_minmax(0,1fr)] print:block print:p-0">
            <div className="panel !p-4 print:hidden">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t.library.search}
                placeholder={t.library.search}
                className="field h-12"
              />
              <ul className="mt-4 space-y-1">
                {found.map((m) => (
                  <li
                    key={m.id}
                    className={`flex items-start rounded-2xl transition ${m.id === openId ? "bg-cobalt text-white" : "hover:bg-ice"}`}
                  >
                    <button
                      type="button"
                      aria-pressed={m.id === openId}
                      onClick={() => setOpenId(m.id)}
                      className="min-w-0 flex-1 rounded-2xl px-4 py-3 text-left"
                    >
                      <span className="block font-semibold leading-snug">{m.title}</span>
                      <span className={`block text-sm ${m.id === openId ? "text-white/80" : "text-ink-soft"}`}>
                        {toolName(m.tool)}, {date(m.createdAt)}
                        {m.mode === "demo" && m.tool !== "living-textbook" ? `. ${t.library.template}` : ""}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`${t.common.delete}: ${m.title}`}
                      onClick={() => {
                        deleteMaterial(m.id);
                        if (openId === m.id) setOpenId(null);
                      }}
                      className="m-1.5 rounded-lg p-2 opacity-70 hover:opacity-100"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
              {ready && !found.length && <p className="mt-4 text-ink-soft">{t.library.nothing}</p>}
            </div>
            <div className="min-w-0 space-y-4">
              {doc && open ? (
                <>
                  <SheetToolbar doc={doc} answers={{ shown: showAnswers, toggle: () => setShowAnswers((v) => !v) }} />
                  {obj(open.content).lesson != null && (
                    <Link href={`/living-textbook?saved=${open.id}`} className={`${buttonClass("primary", "sm")} print:hidden`}>
                      {t.library.openLesson}
                    </Link>
                  )}
                  <Sheet doc={doc} showAnswers={showAnswers} />
                </>
              ) : (
                <p className="sheet hidden min-h-[24rem] place-items-center text-lg text-ink-soft lg:grid">{t.library.choose}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
