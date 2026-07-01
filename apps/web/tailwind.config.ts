import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#070b14",
        panel: "rgba(10, 15, 28, 0.72)",
        line: "rgba(148, 163, 184, 0.16)",
        accent: {
          DEFAULT: "#8b5cf6",
          cyan: "#22d3ee",
          lime: "#84cc16",
          amber: "#f59e0b",
          rose: "#f43f5e",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(139, 92, 246, 0.25), 0 20px 60px rgba(0, 0, 0, 0.45)",
      },
      backgroundImage: {
        aurora:
          "radial-gradient(circle at top left, rgba(34, 211, 238, 0.18), transparent 32%), radial-gradient(circle at top right, rgba(139, 92, 246, 0.18), transparent 28%), linear-gradient(180deg, rgba(7, 11, 20, 0.98), rgba(3, 6, 13, 1))",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
