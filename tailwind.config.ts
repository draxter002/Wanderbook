import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        page: "var(--page)",
        card: "var(--card)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        border: "var(--border)",
        "chip-hover": "var(--chip-hover)",
        highlight: "var(--highlight)",
        paper: "var(--paper)",
        rule: "var(--rule)",
        "margin-line": "var(--margin-line)",
        "hand-ink": "var(--hand-ink)",
        desk: "var(--desk)",
        "desk-text": "var(--desk-text)",
        "desk-accent": "var(--desk-accent)",
        tape: "var(--tape)",
        "tape-alt": "var(--tape-alt)",
        sticky: "var(--sticky)",
        joyful: "#f2b84b",
        calm: "#7fb7a4",
        low: "#8fa3c8",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "serif"],
        handwriting: ["var(--font-caveat)", "cursive"],
        sans: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        polaroid: "0 8px 18px rgba(59,47,38,0.20)",
        "polaroid-hover": "0 18px 30px rgba(59,47,38,0.28)",
        book: "0 20px 40px -15px rgba(59,47,38,0.35)",
        card: "0 4px 12px rgba(59,47,38,0.08)",
      },
    },
  },
  plugins: [],
};
export default config;

