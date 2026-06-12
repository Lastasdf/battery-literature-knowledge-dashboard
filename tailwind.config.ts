import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#132033",
        line: "#cbd8e6",
        panel: "#ffffff",
        bench: "#eef4fa",
        navy: "#0e3157",
        steel: "#5f7188",
        ice: "#e6f3f6",
        note: "#f6f9fc",
        ledger: "#e9f1f7",
        graphite: "#3f5269",
        separator: "#168d8f",
      },
      fontFamily: {
        sans: [
          "Aptos",
          "Segoe UI Variable",
          "Microsoft YaHei",
          "Noto Sans CJK SC",
          "Arial",
          "sans-serif",
        ],
        mono: ["Cascadia Mono", "SFMono-Regular", "Consolas", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 rgba(19, 32, 51, 0.05), 0 18px 38px rgba(22, 58, 92, 0.075)",
      },
    },
  },
  plugins: [],
} satisfies Config;
