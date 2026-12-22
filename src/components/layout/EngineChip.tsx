"use client";

import Link from "next/link";
import { useHub } from "@/state/hub";

/** Shows who will answer right now and leads to the place where it can be changed. */
export function EngineChip() {
  const { t, engine } = useHub();
  if (!engine) return null;
  const { state, progress } = engine.local;
  const coming = state === "downloading" || (state === "loading" && engine.kind === "local");
  const label =
    state === "downloading"
      ? `${t.engine.downloading} ${progress ?? 0}%`
      : state === "loading" && engine.kind === "local"
        ? t.engine.loading
        : t.engine[engine.kind];
  return (
    <Link
      href="/settings#engine"
      className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-ink/[0.07] px-4 text-sm font-medium transition hover:bg-ink/[0.13]"
    >
      <span
        aria-hidden
        className={`size-2.5 rounded-full ${coming ? "animate-pulse bg-marker" : engine.kind === "builtin" ? "border-2 border-ink-soft" : "bg-leaf"}`}
      />
      {label}
    </Link>
  );
}
