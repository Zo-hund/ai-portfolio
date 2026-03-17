import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ai: { bg: "#050914", card: "#0D1117", border: "#161B22", accent: "#6366F1", purple: "#8B5CF6", cyan: "#06B6D4" },
      },
    },
  },
  plugins: [],
} satisfies Config;
