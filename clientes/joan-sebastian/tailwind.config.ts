import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { obsidian: "#0b0b0c", ink: "#151517", ivory: "#f6f2ea", champagne: "#c9b08a", stone: "#8d8a84", sand: "#e8e1d3" },
      fontFamily: {
        serif: ["'Iowan Old Style'", "'Palatino Linotype'", "Palatino", "'Book Antiqua'", "Georgia", "serif"],
        sans: ["-apple-system", "BlinkMacSystemFont", "'SF Pro Text'", "'Helvetica Neue'", "Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: { wider2: "0.22em" },
    },
  },
  plugins: [],
} satisfies Config;
