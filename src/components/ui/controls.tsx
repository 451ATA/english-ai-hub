"use client";

import { ChevronDown } from "lucide-react";
import { useId, type ButtonHTMLAttributes, type ReactNode } from "react";

const VARIANTS = {
  primary: "bg-cobalt text-white hover:bg-cobalt-dark",
  marker: "bg-marker text-night hover:bg-[#FFE066]",
  night: "bg-night text-white hover:bg-night-soft",
  quiet: "bg-ink/[0.07] text-ink hover:bg-ink/[0.13]",
  /** For buttons that lie on the page itself, not on a panel. */
  paper: "bg-paper text-ink hover:bg-ice",
} as const;

export const buttonClass = (variant: keyof typeof VARIANTS = "primary", size: "md" | "lg" | "sm" = "md") =>
  `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${
    { sm: "h-9 px-4 text-sm", md: "h-11 px-6", lg: "h-14 px-8 text-lg" }[size]
  } ${VARIANTS[variant]}`;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; size?: "sm" | "md" | "lg" };

export function Button({ variant, size, className = "", type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant, size)} ${className}`} {...rest} />;
}

export function Labelled({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

export function Select<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <Labelled label={label}>
      {(id) => (
        <div className="relative">
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(options.find((o) => String(o) === e.target.value) ?? value)}
            className="field h-12 cursor-pointer appearance-none pr-10"
          >
            {options.map((option) => (
              <option key={option} className="bg-paper text-ink">
                {option}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-3.5 size-5 text-ink-soft" />
        </div>
      )}
    </Labelled>
  );
}

/** A few options side by side. */
export function Choice<T extends string>({
  label,
  hideLabel,
  even,
  value,
  options,
  onChange,
}: {
  label: string;
  hideLabel?: boolean;
  /** Equal narrow buttons in one row, for short labels. */
  even?: boolean;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div>
      <p id={id} className={hideLabel ? "sr-only" : "mb-1.5 text-sm font-semibold"}>
        {label}
      </p>
      <div
        role="group"
        aria-labelledby={id}
        className={even ? "grid h-12 auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-canvas p-1" : "flex flex-wrap gap-2"}
      >
        {options.map((option) => {
          const on = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(option.value)}
              className={`font-medium transition ${even ? "rounded-xl" : "min-h-11 rounded-full px-5"} ${
                on ? "bg-cobalt text-white" : even ? "hover:bg-ink/[0.07]" : "bg-ink/[0.07] hover:bg-ink/[0.13]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
