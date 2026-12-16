import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#05030A",
        surface: "#0A0812",
        card: "#110D1C",
        violet: {
          accent: "#A855F7",
          secondary: "#7E22CE",
          muted: "#3B1D5E",
        },
        text: {
          primary: "#F7F5FA",
          secondary: "#9D96AA",
        },
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
        "3xl": "20px",
      },
      boxShadow: {
        violet: "0 0 36px -6px rgba(168, 85, 247, 0.16)",
        "emerald-sm": "0 0 20px -4px rgba(168, 85, 247, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
