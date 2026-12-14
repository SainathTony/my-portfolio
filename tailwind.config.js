/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Stage colours: night (hero, AI, experience, contact) and washi paper (day sections)
        night: {
          950: "#07081A",
          900: "#0D0E2A",
          800: "#16163F",
          700: "#221F5C",
          600: "#2E2A78",
        },
        washi: {
          DEFAULT: "#FBF7F0",
          2: "#F4EDE1",
          3: "#E9E0D0",
        },
        ink: {
          DEFAULT: "#17152E",
          muted: "#5A5774",
          faint: "#8C89A3",
        },
        cream: {
          DEFAULT: "#FFF7EC",
          muted: "#BCB8DC",
          faint: "#8885B0",
        },
        // Origami papers: base + deep (light tints live in src/lib/palette.ts)
        coral: { DEFAULT: "#FF6B4A", deep: "#E0412C" },
        saffron: { DEFAULT: "#FFC23D", deep: "#F2911B" },
        jade: { DEFAULT: "#2FD1AE", deep: "#0E9C84" },
        azure: { DEFAULT: "#5B8CFF", deep: "#2F57E0" },
        violet: { DEFAULT: "#A07BFF", deep: "#6B43E8" },
        magenta: { DEFAULT: "#FF5FA2", deep: "#D93775" },
        leaf: { DEFAULT: "#9BDB5E", deep: "#4FAE3B" },
        sky: { DEFAULT: "#62CCF5", deep: "#1F9BD6" },
      },
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        sans: ['"IBM Plex Sans"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "Menlo", "monospace"],
        hand: ['"Kalam"', '"Comic Sans MS"', "cursive"],
      },
      maxWidth: {
        page: "1240px",
        prose: "62ch",
      },
      boxShadow: {
        paper: "0 1px 0 rgba(23,21,46,.05), 0 14px 28px -16px rgba(23,21,46,.35)",
        lifted: "0 2px 0 rgba(23,21,46,.04), 0 28px 48px -22px rgba(23,21,46,.45)",
        glow: "0 0 0 1px rgba(255,255,255,.06), 0 24px 60px -20px rgba(0,0,0,.65)",
      },
      transitionTimingFunction: {
        fold: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
