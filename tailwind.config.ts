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
        obsidian: "#030604",
        surface: "#080D0A",
        card: "#0D1511",
        emerald: {
          accent: "#00E68A",
          secondary: "#087A49",
          muted: "#174A32",
        },
        text: {
          primary: "#F5F7F5",
          secondary: "#929D96",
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
        emerald: "0 0 36px -6px rgba(0, 230, 138, 0.16)",
        "emerald-sm": "0 0 20px -4px rgba(0, 230, 138, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
