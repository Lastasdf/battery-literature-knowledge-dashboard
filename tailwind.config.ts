import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        line: "#d7e1ec",
        panel: "#ffffff",
        bench: "#f3f7fb",
        navy: "#123a63",
        steel: "#64748b",
        ice: "#e8f3ff",
        note: "#f7faff",
        ledger: "#edf5fb",
        graphite: "#46566a",
        separator: "#2aa8a0",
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
        panel: "0 1px 0 rgba(22, 40, 68, 0.05), 0 14px 30px rgba(29, 64, 102, 0.055)",
      },
    },
  },
  plugins: [],
} satisfies Config;
