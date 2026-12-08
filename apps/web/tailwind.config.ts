import type { Config } from "tailwindcss";

/**
 * Koma & Gekijo tokens for ANIME-STREAM.
 * Values resolve to the OKLCH CSS custom properties in styles/globals.css `:root`.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "var(--color-paper)",
          2: "var(--color-paper-2)",
          3: "var(--color-paper-3)",
        },
        ink: {
          DEFAULT: "var(--color-ink)",
          2: "var(--color-ink-2)",
        },
        muted: "var(--color-muted)",
        line: "var(--color-rule)",
        frame: "var(--color-frame)",
        control: "var(--color-control-border)",
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          ink: "var(--color-accent-ink)",
          text: "var(--color-accent-text)",
        },
        signal: {
          DEFAULT: "var(--color-signal)",
          ink: "var(--color-signal-ink)",
        },
        obi: {
          DEFAULT: "var(--color-obi)",
          ink: "var(--color-obi-ink)",
          muted: "var(--color-obi-muted)",
        },
        focus: "var(--color-focus)",
        error: "var(--color-error)",
        success: "var(--color-success)",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-body)"],
        jp: ["var(--font-display)"],
      },
      borderRadius: {
        frame: "var(--radius-frame)",
        control: "var(--radius-control)",
        card: "var(--radius-frame)",
        well: "var(--radius-control)",
        pill: "var(--radius-control)",
      },
      letterSpacing: {
        display: "-0.02em",
      },
      transitionTimingFunction: {
        koma: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      maxWidth: {
        container: "1440px",
      },
    },
  },
  plugins: [],
};

export default config;
