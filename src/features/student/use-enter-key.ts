"use client";

import { useEffect, useRef } from "react";

const CONTROL = "a, button, input, select, textarea, summary, [contenteditable]";

/**
 * Enter works on the whole page, except on a control that needs it: a link or button reached with Tab, another field.
 * A button that was clicked with the mouse keeps the focus but does not need Enter.
 * `own` marks the controls for which the key does the same job.
 */
export function useEnterKey(onEnter: () => void, { enabled, own }: { enabled: boolean; own: string }) {
  const clicked = useRef<Element | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // A click made with the keyboard has no count.
      clicked.current = e.detail > 0 && e.target instanceof Element ? e.target.closest("a, button") : null;
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.isComposing || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      const control = e.target instanceof Element ? e.target.closest(CONTROL) : null;
      const free = !control || control.matches(own) || control === clicked.current || control.getAttribute("aria-pressed") === "true";
      if (!free) return;
      e.preventDefault();
      // A key that is held down repeats.
      if (!e.repeat) onEnter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
}
