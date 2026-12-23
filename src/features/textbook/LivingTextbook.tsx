"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { PageHead } from "@/components/layout/PageHead";
import { PAGE_ICONS } from "@/components/tool-icons";
import { Button } from "@/components/ui/controls";
import { SAMPLES } from "@/content/samples";
import { ClassFields } from "@/features/teacher/ClassFields";
import { obj, str } from "@/lib/doc";
import { splitSentences } from "@/lib/text-tools";
import { useHub } from "@/state/hub";
import { LessonView } from "./LessonView";
import type { TextbookLesson } from "./to-doc";

const MIN_LENGTH = 40;

const titleFrom = (text: string) => {
  const first = text.split("\n")[0].trim();
  if (first.length < 80 && !/[.!?]$/.test(first)) return first;
  return `${(splitSentences(text)[0] ?? first).split(" ").slice(0, 6).join(" ")}…`;
};

export function LivingTextbook() {
  const { t, ready, materials } = useHub();
  const savedId = useSearchParams().get("saved");
  const [lesson, setLesson] = useState<{ key: number; title: string; text: string; saved?: TextbookLesson } | null>(null);
  const [closedSaved, setClosedSaved] = useState(false);

  const savedLesson = obj(materials.find((m) => m.id === savedId)?.content).lesson as TextbookLesson | undefined;
  const open =
    lesson ?? (savedLesson && !closedSaved ? { key: 0, title: savedLesson.title, text: savedLesson.text, saved: savedLesson } : null);

  const head = <PageHead title={t.textbook.title} lead={t.textbook.lead} icon={PAGE_ICONS.textbook} tone="sky" />;
  if (!ready) return head;
  if (open) {
    return (
      <LessonView
        key={open.key}
        title={open.title}
        text={open.text}
        saved={open.saved}
        onClose={() => {
          setLesson(null);
          setClosedSaved(true);
          window.scrollTo(0, 0);
        }}
      />
    );
  }
  return (
    <>
      {head}
      <SourceForm
        onStart={(title, text) => {
          setLesson({ key: Date.now(), title, text });
          window.scrollTo(0, 0);
        }}
      />
    </>
  );
}

function SourceForm({ onStart }: { onStart: (title: string, text: string) => void }) {
  const { t } = useHub();
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<{ status: "reading" | "ready" | "error"; message: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const reading = file?.status === "reading";

  const read = async (chosen: File | undefined) => {
    if (!chosen || reading) return;
    setFile({ status: "reading", message: `${t.textbook.reading}: ${chosen.name}` });
    try {
      const form = new FormData();
      form.append("file", chosen);
      const response = await fetch("/api/textbook/extract", { method: "POST", body: form });
      if (!response.ok) {
        // A hosting service refuses a big file by itself, with a page instead of JSON.
        const code = response.status === 413 ? "too-big" : (await response.json().catch(() => null))?.code;
        setFile({ status: "error", message: code === "busy" ? t.common.tooMany : (t.textbook.errors[code] ?? t.textbook.errors.unreadable) });
        return;
      }
      const result = await response.json();
      setText(result.text);
      setTitle(chosen.name.replace(/\.[^.]+$/, ""));
      setFile({ status: "ready", message: t.textbook.fileReady });
    } catch {
      setFile({ status: "error", message: t.textbook.errors["no-file"] });
    }
  };

  return (
    <div>
      <div className="wrap grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <form
          id="source"
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const clean = text.trim();
            if (clean.length >= MIN_LENGTH) onStart(title || titleFrom(clean), clean);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            read(e.dataTransfer.files[0]);
          }}
        >
          <label htmlFor="page-text" className="font-display text-2xl font-bold tracking-tight">
            {t.textbook.paste}
          </label>
          <textarea
            id="page-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setTitle("");
            }}
            placeholder={t.textbook.pastePlaceholder}
            maxLength={6000}
            rows={14}
            className={`field mt-3 py-4 text-lg leading-relaxed ${dragging ? "!border-accent !bg-marker/30" : ""}`}
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button variant="quiet" size="lg" disabled={reading} onClick={() => input.current?.click()}>
              {t.textbook.upload}
            </Button>
            <p className="text-sm text-ink-soft">{t.textbook.uploadHint}</p>
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,text/plain"
              aria-label={t.textbook.upload}
              className="hidden"
              onChange={(e) => {
                read(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
          {file && (
            <p
              role="status"
              className={`mt-4 text-lg ${file.status === "error" ? "text-pen" : reading ? "writing font-hand text-accent" : "font-medium text-leaf"}`}
            >
              {file.message}{" "}
            </p>
          )}
        </form>

        <div className="panel space-y-7 !p-6">
          <div>
            <h2 className="mb-3 text-xl font-bold tracking-tight">{t.textbook.samples}</h2>
            <ul className="space-y-2">
              {SAMPLES.map((sample) => (
                <li key={sample.title}>
                  <button
                    type="button"
                    onClick={() => onStart(sample.title, sample.text)}
                    className="w-full rounded-2xl bg-sky/60 px-4 py-3 text-left font-medium leading-snug transition hover:bg-sky"
                  >
                    {sample.title}, {sample.level}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <ClassFields topic={false} />
          <Button type="submit" form="source" size="lg" className="w-full" disabled={text.trim().length < MIN_LENGTH || reading}>
            {t.textbook.make}
          </Button>
        </div>
      </div>
    </div>
  );
}
