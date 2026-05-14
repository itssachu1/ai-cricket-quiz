import type { Config } from "tailwindcss/types/config";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#0f0f23",
          dark: "#1a1a3e",
          blue: "#1e3a8a",
          gold: "#f5a623",
          "gold-light": "#fbbf24",
          red: "#e63946",
          "red-dark": "#c0392b",
          green: "#22c55e",
          purple: "#7c3aed",
          cyan: "#06b6d4",
        },
      },
      fontFamily: {
        rajdhani: ["var(--font-rajdhani)", "sans-serif"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
      backgroundImage: {
        "ipl-gradient": "linear-gradient(135deg, #0f0f23 0%, #1a1a3e 40%, #1e1e4a 100%)",
        "gold-gradient": "linear-gradient(135deg, #f5a623, #fbbf24, #f59e0b)",
        "red-gradient": "linear-gradient(135deg, #e63946, #c0392b)",
        "hero-radial": "radial-gradient(ellipse at 60% 50%, rgba(245,166,35,0.12) 0%, transparent 70%)",
      },
      animation: {
        "spin-slow": "spin 8s linear infinite",
        "pulse-gold": "pulseGold 2s ease-in-out infinite",
        "bounce-in": "bounceIn 0.5s cubic-bezier(0.36,0.07,0.19,0.97)",
        "slide-up": "slideUp 0.4s ease-out",
        "slide-in-right": "slideInRight 0.4s ease-out",
        "timer-ring": "timerRing 1s linear forwards",
        "score-pop": "scorePop 0.6s cubic-bezier(0.36,0.07,0.19,0.97)",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
        "float": "float 3s ease-in-out infinite",
        "count-down": "countDown 1s steps(1) infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        pulseGold: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(245,166,35,0.4)" },
          "50%": { boxShadow: "0 0 0 12px rgba(245,166,35,0)" },
        },
        bounceIn: {
          "0%": { transform: "scale(0.3)", opacity: "0" },
          "50%": { transform: "scale(1.05)" },
          "70%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(30px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideInRight: {
          "0%": { transform: "translateX(40px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        scorePop: {
          "0%": { transform: "scale(1)" },
          "30%": { transform: "scale(1.4)" },
          "60%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)" },
        },
        glowPulse: {
          "0%,100%": { filter: "drop-shadow(0 0 8px rgba(245,166,35,0.6))" },
          "50%": { filter: "drop-shadow(0 0 20px rgba(245,166,35,1))" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
      },
      boxShadow: {
        "gold-glow": "0 0 20px rgba(245,166,35,0.5), 0 0 60px rgba(245,166,35,0.2)",
        "red-glow": "0 0 20px rgba(230,57,70,0.5)",
        "blue-glow": "0 0 20px rgba(30,58,138,0.8)",
        "card-hover": "0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(245,166,35,0.1)",
        "inner-glow": "inset 0 1px 0 rgba(255,255,255,0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
