"use client";

import { useHub } from "@/state/hub";

export function Toasts() {
  const { toasts } = useHub();
  return (
    <div
      aria-live="polite"
      className="on-cobalt pointer-events-none fixed inset-x-4 bottom-5 z-50 flex flex-col items-center gap-2 print:hidden"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="arrive pointer-events-auto flex max-w-md items-center gap-4 rounded-3xl bg-night px-6 py-3.5 text-white shadow-float ring-1 ring-white/15"
        >
          <span className="min-w-0 line-clamp-3">{toast.text}</span>
          {toast.action && (
            <button
              type="button"
              onClick={toast.action.run}
              className="shrink-0 rounded font-semibold text-marker underline-offset-4 hover:underline"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
