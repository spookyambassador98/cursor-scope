import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["IBM Plex Sans", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      colors: {
        ink: "#0b0d10",
        panel: "#12151a",
        line: "#232830",
        mute: "#8b949e",
        warn: "#f0a202",
        heat: "#ff5d3a",
        ok: "#3dd68c",
      },
    },
  },
  plugins: [],
};

export default config;
