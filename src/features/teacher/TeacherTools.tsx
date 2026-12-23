"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getTool, initialOptions, isToolId, TOOLS } from "@/ai/tools";
import type { ToolOption, ToolRequest } from "@/ai/tools/types";
import { PageHead } from "@/components/layout/PageHead";
import { Sheet } from "@/components/sheet/Sheet";
import { SheetToolbar } from "@/components/sheet/SheetToolbar";
import { PAGE_ICONS, TOOL_ICONS } from "@/components/tool-icons";
import { Button, Labelled, Select } from "@/components/ui/controls";
import { useAi } from "@/lib/ai-client";
import { useHub } from "@/state/hub";
import type { ToolId } from "@/types";
import { ClassFields } from "./ClassFields";

const TOPICS = ["Healthy habits", "The Silk Road", "Space travel", "My home town"];

export function TeacherTools() {
  const { t, profile, setProfile, saveMaterial, notify, refreshEngine } = useHub();
  const router = useRouter();
  const wanted = useSearchParams().get("tool");
  const toolId: ToolId = isToolId(wanted) ? wanted : "lesson-plan";
  const tool = getTool(toolId)!;

  const [options, setOptions] = useState<Record<string, Record<string, string>>>({});
  const own = options[toolId] ?? initialOptions(tool);
  const [request, setRequest] = useState<ToolRequest | null>(null);
  const [showAnswers, setShowAnswers] = useState(true);
  const [needTopic, setNeedTopic] = useState(false);
  const { state, run, stop, reset } = useAi();
  const result = useRef<HTMLDivElement>(null);

  // A sheet belongs to the tool that made it.
  useEffect(() => {
    reset();
    setRequest(null);
  }, [toolId, reset]);

  const busy = state.status === "waiting" || state.status === "writing";
  const doc = request && state.data ? tool.toDoc(state.data, request) : null;

  const create = async (topic = profile.topic.trim()) => {
    if (!topic) return setNeedTopic(true);
    setNeedTopic(false);
    const next: ToolRequest = { grade: profile.grade, level: profile.level, topic, options: own };
    setRequest(next);
    if (window.innerWidth < 1024) result.current?.scrollIntoView();
    await run("/api/ai/generate", { tool: toolId, ...next });
    refreshEngine();
  };

  const save = () => {
    if (!doc || !request) return;
    saveMaterial({
      title: doc.title,
      tool: toolId,
      grade: request.grade,
      level: request.level,
      topic: request.topic,
      mode: state.engine?.kind === "builtin" ? "demo" : "live",
      summary: t.tools[toolId].text,
      content: { v: 2, doc },
    });
    notify(t.common.saved);
  };

  return (
    <>
      <PageHead title={t.teacher.title} lead={t.teacher.lead} icon={PAGE_ICONS.teacher} />
      <div className="wrap pb-10 print:p-0">
        <nav aria-label={t.teacher.title} className="mb-4 grid grid-cols-4 gap-2 xl:grid-cols-8 print:hidden">
          {TOOLS.map(({ id }) => {
            const Icon = TOOL_ICONS[id];
            const on = id === toolId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                title={t.tools[id].text}
                onClick={() => router.replace(`/teacher?tool=${id}`, { scroll: false })}
                className={`flex flex-col items-center gap-2 rounded-3xl px-1.5 py-3.5 text-center text-[0.72rem] font-semibold min-[420px]:text-[0.8rem] leading-tight transition sm:py-4 sm:text-[0.95rem] ${
                  on ? "bg-cobalt text-white" : "bg-paper hover:bg-ice"
                }`}
              >
                <Icon aria-hidden className="size-6" />
                {t.tools[id].name}
              </button>
            );
          })}
        </nav>
        <div className="grid items-start gap-4 lg:grid-cols-[21rem_minmax(0,1fr)] print:block">
          <div className="panel !p-6 lg:sticky lg:top-24 print:hidden">
            <p className="mb-6 text-ink-soft">{t.tools[toolId].text}</p>
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!busy) create();
              }}
            >
              <ClassFields />
              {tool.options.map((option) => (
                <OptionField
                  key={option.key}
                  option={option}
                  value={own[option.key]}
                  onChange={(value) => setOptions((prev) => ({ ...prev, [toolId]: { ...own, [option.key]: value } }))}
                />
              ))}
              {needTopic && !profile.topic.trim() && (
                <p role="alert" className="font-medium text-pen">
                  {t.teacher.needTopic}
                </p>
              )}
              {busy ? (
                <Button key="stop" variant="night" size="lg" className="w-full" onClick={stop}>
                  {t.common.stop}
                </Button>
              ) : (
                <Button key="create" type="submit" size="lg" className="w-full">
                  {t.common.create}
                </Button>
              )}
            </form>
          </div>

          <div ref={result} className="min-w-0 scroll-mt-24 space-y-3">
            {doc && (
              <SheetToolbar
                doc={doc}
                disabled={busy}
                onSave={save}
                answers={{ shown: showAnswers, toggle: () => setShowAnswers((v) => !v) }}
              />
            )}
            {doc ? (
              <Sheet doc={doc} showAnswers={showAnswers} writing={busy} status={<Status state={state} />} />
            ) : (
              <div className="sheet flex min-h-[32rem] flex-col justify-center px-6 py-14 sm:px-14">
                {state.status === "waiting" ? (
                  <p role="status" className="writing max-w-[40ch] font-hand text-2xl leading-snug text-accent">
                    {t.teacher.waiting}{" "}
                  </p>
                ) : state.status === "error" ? (
                  <p role="alert" className="max-w-[44ch] text-xl leading-relaxed text-pen">
                    {state.error === "needs-model" ? t.teacher.needsModel : state.error === "busy" ? t.common.tooMany : t.teacher.error}
                  </p>
                ) : (
                  <>
                    <h2 className="display text-[clamp(2.25rem,5vw,4rem)]">{t.teacher.emptyTitle}</h2>
                    <p className="mt-4 text-lg text-ink-soft">{t.teacher.emptyText}</p>
                    <div className="mt-7 flex flex-wrap gap-2.5">
                      {TOPICS.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => {
                            setProfile({ topic });
                            create(topic);
                          }}
                          className="rounded-full bg-marker px-5 py-2.5 text-lg font-semibold text-night transition hover:bg-[#FFE066] active:scale-[0.97]"
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function OptionField({ option, value, onChange }: { option: ToolOption; value: string; onChange: (value: string) => void }) {
  if (option.type === "select") return <Select label={option.label} value={value} options={option.choices} onChange={onChange} />;
  if (option.type === "number") {
    const numbers = Array.from({ length: option.max - option.min + 1 }, (_, i) => String(option.min + i));
    return <Select label={option.label} value={value} options={numbers} onChange={onChange} />;
  }
  return (
    <Labelled label={option.label}>
      {(id) => (
        <textarea
          id={id}
          rows={2}
          maxLength={400}
          value={value}
          placeholder={option.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="field py-3"
        />
      )}
    </Labelled>
  );
}

/** Always says who wrote the sheet. A template must not look like an AI answer. */
function Status({ state }: { state: ReturnType<typeof useAi>["state"] }) {
  const { t } = useHub();
  const { status, engine, failed } = state;
  if (!engine) return null;
  if (status === "waiting" || status === "writing") {
    return <p className="mb-3 font-medium text-ink-soft print:hidden">{`${t.teacher.writing}: ${engine.label}`}</p>;
  }
  if (engine.kind === "builtin") {
    return (
      <p role="status" className="mb-5 rounded-2xl bg-marker px-5 py-3.5 leading-snug text-night print:hidden">
        {failed ? t.teacher.failed : t.teacher.template}
      </p>
    );
  }
  return (
    <p role="status" className="mb-3 text-ink-soft print:hidden">
      {status === "stopped" ? t.teacher.stopped : `${engine.kind === "local" ? t.teacher.byLocal : t.teacher.byCloud} ${engine.label}. ${t.teacher.checkIt}`}
    </p>
  );
}
