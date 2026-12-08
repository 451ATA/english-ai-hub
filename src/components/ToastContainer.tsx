"use client";

import React from "react";
import { CheckCircle2, Info, AlertCircle } from "lucide-react";
import { useHub } from "@/context/HubContext";

export function ToastContainer() {
  const { toasts } = useHub();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm no-print">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0D1511]/95 px-4 py-3 shadow-emerald backdrop-blur-md text-sm text-[#F5F7F5]"
        >
          {toast.tone === "success" && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00E68A]" />}
          {toast.tone === "info" && <Info className="h-4 w-4 shrink-0 text-[#929D96]" />}
          {toast.tone === "error" && <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />}
          <span>{toast.title}</span>
        </div>
      ))}
    </div>
  );
}
