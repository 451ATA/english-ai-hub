"use client";

import { Copy, Settings2 } from "lucide-react";
import { useState } from "react";
import { PageHead } from "@/components/layout/PageHead";
import { Button, Choice } from "@/components/ui/controls";
import { ClassFields } from "@/features/teacher/ClassFields";
import { useHub } from "@/state/hub";
import type { Language } from "@/types";
import { EngineTiers } from "./EngineTiers";

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "kz", label: "Қазақша" },
];

export function Settings() {
  const { t, lang, setLang, engine, refreshEngine, clearData, notify } = useHub();
  const [asking, setAsking] = useState(false);
  const s = t.settings;

  const localDetails = () => {
    if (!engine) return null;
    const { supported, state, model, error, progress } = engine.local;
    if (!supported) return <p className="mt-3 font-medium">{s.localHosted}</p>;
    if (state === "missing") {
      return (
        <div className="mt-4 space-y-3 font-medium">
          <p>{s.localMissing}</p>
          <Command text="npm run ai:setup" />
        </div>
      );
    }
    if (state === "downloading") {
      return (
        <div className="mt-5" role="status">
          <div className="h-3 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full rounded-full bg-cobalt transition-all duration-700" style={{ width: `${progress ?? 0}%` }} />
          </div>
          <p className="mt-2 font-medium">
            {s.localDownloading} {progress ?? 0}%
          </p>
        </div>
      );
    }
    return (
      <div className="mt-3 font-medium">
        <p>{model}</p>
        <p>
          {state === "error"
            ? `${s.localError} ${error}`
            : state === "loaded"
              ? s.localLoaded
              : state === "loading"
                ? s.localLoading
                : s.localReady}
        </p>
      </div>
    );
  };

  return (
    <>
      <PageHead title={s.title} icon={Settings2} tone="lilac" />
      <div className="wrap grid items-start gap-4 lg:grid-cols-2">
        <section className="panel">
          <h2 className="mb-5 text-2xl font-extrabold tracking-tight">{s.language}</h2>
          <Choice label={s.language} hideLabel value={lang} options={LANGUAGES} onChange={setLang} />
        </section>

        <section className="panel lg:row-span-2">
          <h2 className="text-2xl font-extrabold tracking-tight">{s.classTitle}</h2>
          <p className="mb-5 mt-1 text-ink-soft">{s.classText}</p>
          <div className="max-w-md">
            <ClassFields />
          </div>
        </section>

        <section id="engine" className="panel order-last lg:col-span-2">
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <h2 className="text-2xl font-extrabold tracking-tight">{s.engineTitle}</h2>
            <Button size="sm" variant="quiet" onClick={refreshEngine}>
              {s.refresh}
            </Button>
          </div>
          <EngineTiers
            details={{
              local: localDetails(),
              cloud: engine && (
                <p className="mt-3 font-medium">{engine.cloud.configured ? `${s.cloudOn} ${engine.cloud.label}` : s.cloudOff}</p>
              ),
            }}
          />
        </section>

        <section className="panel">
          <h2 className="text-2xl font-extrabold tracking-tight">{s.dataTitle}</h2>
          <p className="mb-5 mt-1 text-ink-soft">{s.dataText}</p>
          {asking ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-medium">{s.clearAsk}</p>
              <Button
                variant="night"
                size="sm"
                onClick={() => {
                  clearData();
                  setAsking(false);
                  notify(s.cleared);
                }}
              >
                {s.clearYes}
              </Button>
              <Button variant="quiet" size="sm" onClick={() => setAsking(false)}>
                {s.cancel}
              </Button>
            </div>
          ) : (
            <Button variant="quiet" onClick={() => setAsking(true)}>
              {s.clear}
            </Button>
          )}
        </section>
      </div>
    </>
  );
}

function Command({ text }: { text: string }) {
  const { t, notify } = useHub();
  return (
    <div className="flex max-w-sm items-center justify-between rounded-2xl bg-night py-1 pl-4 pr-1 text-white">
      <code className="select-all text-[0.95rem]">{text}</code>
      <button
        type="button"
        aria-label={`${t.common.copy}: ${text}`}
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => notify(t.common.copied),
            () => notify(t.common.copyFailed),
          )
        }
        className="rounded-xl p-2.5 hover:bg-white/15"
      >
        <Copy aria-hidden className="size-4" />
      </button>
    </div>
  );
}
