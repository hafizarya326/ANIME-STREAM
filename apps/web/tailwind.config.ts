import type { Config } from "tailwindcss";

/**
 * "Ink & Shu" design tokens — near-black ink base, a single vermilion accent
 * and manga-paper off-white. Legacy token names (canvas, card, brand.*,
 * shadow-brutal*) are kept as aliases so any un-migrated markup still renders
 * inside the new palette.
 */
const INK = "#0B0B0D";
const INK_2 = "#141417";
const INK_3 = "#1D1D22";
const LINE = "#2B2B32";
const PAPER = "#F2ECE0";
const MUTED = "#A19DA6";
const ACCENT = "#FF3B4A";
const ACCENT_HOVER = "#FF5A66";
const ACCENT_DEEP = "#C81E2E";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: INK, 2: INK_2, 3: INK_3 },
        line: LINE,
        paper: PAPER,
        muted: MUTED,
        accent: { DEFAULT: ACCENT, hover: ACCENT_HOVER, deep: ACCENT_DEEP },

        // ---- legacy aliases (mapped into the new palette) ----
        canvas: INK,
        card: INK_2,
        "card-hover": INK_3,
        "card-border": LINE,
        brand: {
          yellow: ACCENT,
          yellowHover: ACCENT_HOVER,
          coral: ACCENT_DEEP,
          cyan: PAPER,
          mint: PAPER,
          purple: INK_3,
        },
        primary: ACCENT,
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        jp: ["var(--font-jp)", "Hiragino Kaku Gothic ProN", "Yu Gothic", "sans-serif"],
      },
      borderWidth: { 3: "3px" },
      boxShadow: {
        sticker: `4px 4px 0 0 ${ACCENT}`,
        "sticker-lg": `7px 7px 0 0 ${ACCENT}`,
        "sticker-paper": `4px 4px 0 0 ${PAPER}`,
        "sticker-ink": `4px 4px 0 0 #000`,
        // legacy
        brutal: `3px 3px 0 0 #000`,
        "brutal-sm": `2px 2px 0 0 #000`,
        "brutal-lg": `5px 5px 0 0 #000`,
        "brutal-xl": `7px 7px 0 0 #000`,
        "brutal-yellow": `4px 4px 0 0 ${ACCENT}`,
        "brutal-cyan": `4px 4px 0 0 ${PAPER}`,
        "brutal-coral": `4px 4px 0 0 ${ACCENT_DEEP}`,
        "brutal-white": `3px 3px 0 0 ${PAPER}`,
        card: `3px 3px 0 0 #000`,
      },
      borderRadius: { brutal: "2px" },
      letterSpacing: { poster: "0.01em", label: "0.18em" },
      transitionTimingFunction: { snap: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    },
  },
  plugins: [],
};

export default config;
