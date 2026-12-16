"use client";

import React from "react";

export function GeometricBackdrop({ variant = "hero" }: { variant?: "hero" | "subtle" }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Top-right emerald corner bleed */}
      <div
        className="absolute -top-48 -right-40 h-[560px] w-[560px] rounded-full blur-[130px] opacity-35"
        style={{
          background:
            "radial-gradient(circle, rgba(168,85,247,0.42) 0%, rgba(126,34,206,0.22) 45%, rgba(5,3,10,0) 75%)",
        }}
      />
      {/* Bottom-left deep emerald bleed */}
      <div
        className="absolute -bottom-56 -left-44 h-[520px] w-[520px] rounded-full blur-[140px] opacity-30"
        style={{
          background:
            "radial-gradient(circle, rgba(126,34,206,0.45) 0%, rgba(59,29,94,0.25) 50%, rgba(5,3,10,0) 75%)",
        }}
      />

      {variant === "hero" && (
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[420px] w-[680px] rounded-full blur-[150px] opacity-15"
          style={{
            background: "radial-gradient(circle, rgba(168,85,247,0.35) 0%, rgba(5,3,10,0) 70%)",
          }}
        />
      )}

      {/* SIXTYSIX-inspired thin curved geometric lines */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.14]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M-120 180 C 320 40, 740 420, 1560 120"
          stroke="url(#purpleLine1)"
          strokeWidth="1"
        />
        <path
          d="M-80 620 C 420 340, 980 760, 1520 380"
          stroke="url(#purpleLine2)"
          strokeWidth="1"
        />
        <circle cx="1180" cy="210" r="290" stroke="rgba(168,85,247,0.16)" strokeWidth="0.75" />
        <circle cx="240" cy="760" r="340" stroke="rgba(255,255,255,0.08)" strokeWidth="0.75" />
        <defs>
          <linearGradient id="purpleLine1" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A855F7" stopOpacity="0" />
            <stop offset="0.45" stopColor="#A855F7" stopOpacity="0.65" />
            <stop offset="1" stopColor="#7E22CE" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="purpleLine2" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7E22CE" stopOpacity="0" />
            <stop offset="0.55" stopColor="#A855F7" stopOpacity="0.5" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.06" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
