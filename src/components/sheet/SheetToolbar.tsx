"use client";

import { Bookmark, Copy, Eye, EyeOff, FileText, Printer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/controls";
import { answerKey, docToText, type LessonDoc } from "@/lib/doc";
import { useHub } from "@/state/hub";

interface Props {
  doc: LessonDoc;
  disabled?: boolean;
  onSave?: () => void;
  /** Leave out when the page has no answers to hide. */
  answers?: { shown: boolean; toggle: () => void };
}

export function SheetToolbar({ doc, disabled, onSave, answers }: Props) {
  const { t, notify } = useHub();
  const [busy, setBusy] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(docToText(doc));
      notify(t.common.copied);
    } catch {
      notify(t.common.copyFailed);
    }
  };
  const download = async (kind: "exportPdf" | "exportDocx") => {
    setBusy(true);
    try {
      await (await import("@/lib/export"))[kind](doc);
    } catch (error) {
      console.error(error);
      notify(t.common.exportFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      {onSave && (
        <Button size="sm" disabled={disabled} onClick={onSave}>
          <Bookmark aria-hidden className="size-4" />
          {t.common.save}
        </Button>
      )}
      <Button size="sm" variant="paper" disabled={disabled || busy} onClick={() => download("exportPdf")}>
        <FileText aria-hidden className="size-4" />
        {t.common.pdf}
      </Button>
      <Button size="sm" variant="paper" disabled={disabled || busy} onClick={() => download("exportDocx")}>
        <FileText aria-hidden className="size-4" />
        {t.common.docx}
      </Button>
      <Button size="sm" variant="paper" disabled={disabled} onClick={() => window.print()}>
        <Printer aria-hidden className="size-4" />
        {t.common.print}
      </Button>
      <Button size="sm" variant="paper" disabled={disabled} onClick={copy}>
        <Copy aria-hidden className="size-4" />
        {t.common.copy}
      </Button>
      {answers && answerKey(doc).length > 0 && (
        <Button size="sm" variant="paper" aria-pressed={answers.shown} onClick={answers.toggle} className="sm:ml-auto">
          {answers.shown ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
          {answers.shown ? t.common.hideAnswers : t.common.showAnswers}
        </Button>
      )}
    </div>
  );
}
