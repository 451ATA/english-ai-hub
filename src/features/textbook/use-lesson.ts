"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readSection, SECTIONS, type SectionId, type TextbookData } from "@/ai/textbook";
import { AiError, askAi } from "@/lib/ai-client";
import type { ClassProfile, EngineKind } from "@/types";

export interface SectionState {
  status: "waiting" | "writing" | "done" | "needs-model" | "failed";
  kind?: EngineKind;
}

const every = (status: SectionState["status"]) =>
  Object.fromEntries(SECTIONS.map((id) => [id, { status }])) as Record<SectionId, SectionState>;

/** Ask for the parts of a lesson one after another and keep what has already arrived. */
export function useLesson(text: string, profile: ClassProfile, saved?: TextbookData) {
  const [data, setData] = useState<TextbookData>(saved ?? {});
  const [states, setStates] = useState(() => {
    if (!saved) return every("waiting");
    const start = every("needs-model");
    for (const id of SECTIONS) if (saved[id]) start[id] = { status: "done" };
    return start;
  });
  const controller = useRef<AbortController | null>(null);
  const settings = useRef(profile);

  const load = useCallback(
    async (id: SectionId, signal: AbortSignal) => {
      const mark = (state: SectionState) => !signal.aborted && setStates((prev) => ({ ...prev, [id]: state }));
      const put = (value: unknown) => !signal.aborted && setData((prev) => ({ ...prev, [id]: readSection(id, value) }));
      mark({ status: "writing" });
      try {
        const { grade, level } = settings.current;
        const answer = await askAi("/api/ai/living-textbook", { section: id, text, grade, level }, { signal, onPartial: put });
        put(answer.data);
        mark({ status: "done", kind: answer.kind });
      } catch (error) {
        mark({ status: error instanceof AiError && error.code === "needs-model" ? "needs-model" : "failed" });
      }
    },
    [text],
  );

  useEffect(() => {
    const own = new AbortController();
    controller.current = own;
    if (!saved) {
      (async () => {
        for (const id of SECTIONS) {
          if (own.signal.aborted) return;
          await load(id, own.signal);
        }
      })();
    }
    return () => own.abort();
  }, [load, saved]);

  const retry = useCallback((id: SectionId) => controller.current && load(id, controller.current.signal), [load]);
  const busy = SECTIONS.some((id) => states[id].status === "waiting" || states[id].status === "writing");
  return { data, states, retry, busy };
}
