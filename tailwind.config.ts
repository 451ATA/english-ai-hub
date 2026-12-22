import type { Config } from "tailwindcss";

/** Colours live in globals.css, so the light and the dark theme change in one place. */
const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        canvas: color("canvas"),
        paper: color("paper"),
        ink: { DEFAULT: color("ink"), soft: color("ink-soft") },
        ice: color("ice"),
        /** Fills with white text on them. */
        cobalt: { DEFAULT: color("cobalt"), dark: color("cobalt-dark") },
        /** The same blue as text: lighter on a dark page. */
        accent: color("accent"),
        pen: color("pen"),
        leaf: color("leaf"),
        sky: color("sky"),
        mint: color("mint"),
        peach: color("peach"),
        lilac: color("lilac"),
        /** The same in both themes. `night` is also the text colour on `marker`. */
        marker: "#FFD426",
        night: { DEFAULT: "#0C1433", soft: "#1A2450" },
      },
      fontFamily: {
        display: ["Geologica Variable", "system-ui", "sans-serif"],
        sans: ["Golos Text Variable", "system-ui", "sans-serif"],
        hand: ["Shantell Sans Variable", "Segoe Print", "cursive"],
      },
      borderRadius: {
        panel: "1.75rem",
        hero: "2.5rem",
      },
      boxShadow: {
        sheet: "0 1px 2px rgb(var(--shade) / 0.06), 0 24px 48px -28px rgb(var(--shade) / 0.35)",
        float: "0 1px 2px rgb(var(--shade) / 0.08), 0 12px 32px -12px rgb(var(--shade) / 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
