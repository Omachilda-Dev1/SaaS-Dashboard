import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        card: v("card"),
        subtle: v("subtle"),
        muted: v("muted"),
        border: v("border"),
        fg: { DEFAULT: v("fg"), muted: v("fg-muted") },
        primary: { DEFAULT: v("primary"), fg: v("primary-fg") },
        accent: { DEFAULT: v("accent"), fg: v("accent-fg") },
        good: { DEFAULT: v("good"), bg: v("good-bg") },
        warn: { DEFAULT: v("warn"), bg: v("warn-bg") },
        bad: { DEFAULT: v("bad"), bg: v("bad-bg") },
        info: v("info"),
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      boxShadow: {
        card: "0 1px 2px rgb(0 0 0 / 0.04)",
        pop: "0 12px 32px -8px rgb(0 0 0 / 0.18), 0 2px 6px rgb(0 0 0 / 0.06)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0", transform: "translateY(4px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        "fade-in": "fade-in 180ms ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
