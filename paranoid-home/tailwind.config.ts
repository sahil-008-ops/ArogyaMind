import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Gentle & Futuristic Core Palette
        blush: {
          50:  "#FFF5F8",
          100: "#FFE8F0",
          200: "#F8E1E9",
          300: "#F2C4D6",
          400: "#E89ABB",
          500: "#D96E9A",
        },
        sky: {
          50:  "#F0FAFF",
          100: "#E0F5FF",
          200: "#E0F2FE",
          300: "#BAE6FD",
          400: "#7DD3FC",
          500: "#38BDF8",
        },
        mint: {
          50:  "#F0FDF8",
          100: "#DCFCE7",
          200: "#D1FAE5",
          300: "#A7F3D0",
          400: "#6EE7B7",
          500: "#34D399",
        },
        cosmos: {
          900: "#060814",
          800: "#0D1025",
          700: "#121638",
          600: "#1A1F4A",
          500: "#252B60",
        },
        neon: {
          blue:  "#60A5FA",
          pink:  "#F472B6",
          mint:  "#34D399",
          purple:"#A78BFA",
        },
      },
      fontFamily: {
        display: ["'DM Serif Display'", "Georgia", "serif"],
        body:    ["'DM Sans'", "system-ui", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      letterSpacing: {
        "wider-2": "0.15em",
        "wider-3": "0.25em",
      },
      backgroundImage: {
        "cosmos-gradient": "radial-gradient(ellipse at 20% 20%, #1a1040 0%, #060814 50%, #0a1628 100%)",
        "blush-gradient":  "linear-gradient(135deg, #F8E1E9 0%, #E0F2FE 50%, #D1FAE5 100%)",
        "glass-light":     "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%)",
        "glass-dark":      "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
        "neon-glow-pink":  "linear-gradient(135deg, rgba(244,114,182,0.15) 0%, rgba(167,139,250,0.1) 100%)",
        "neon-glow-blue":  "linear-gradient(135deg, rgba(96,165,250,0.15) 0%, rgba(52,211,153,0.1) 100%)",
      },
      boxShadow: {
        "glass":      "0 8px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255,255,255,0.2)",
        "glass-lg":   "0 24px 64px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255,255,255,0.15)",
        "neon-pink":  "0 0 20px rgba(244,114,182,0.4), 0 0 60px rgba(244,114,182,0.15)",
        "neon-blue":  "0 0 20px rgba(96,165,250,0.4), 0 0 60px rgba(96,165,250,0.15)",
        "neon-mint":  "0 0 20px rgba(52,211,153,0.4), 0 0 60px rgba(52,211,153,0.15)",
        "neon-soft":  "0 0 40px rgba(167,139,250,0.2)",
        "calm":       "0 4px 24px rgba(0,0,0,0.06)",
        "calm-lg":    "0 12px 40px rgba(0,0,0,0.1)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      animation: {
        "breathe":       "breathe 4s ease-in-out infinite",
        "float":         "float 6s ease-in-out infinite",
        "orbit":         "orbit 8s linear infinite",
        "pulse-soft":    "pulseSoft 3s ease-in-out infinite",
        "glow-pulse":    "glowPulse 2s ease-in-out infinite",
        "star-twinkle":  "starTwinkle 3s ease-in-out infinite",
        "fade-in":       "fadeIn 0.6s ease-out forwards",
        "slide-up":      "slideUp 0.5s ease-out forwards",
        "slide-in-right":"slideInRight 0.4s ease-out forwards",
        "particle-float":"particleFloat 8s ease-in-out infinite",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.8" },
          "50%":      { transform: "scale(1.05)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-12px)" },
        },
        orbit: {
          "0%":   { transform: "rotate(0deg) translateX(60px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(60px) rotate(-360deg)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%":      { opacity: "1", transform: "scale(1.02)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(167,139,250,0.3)" },
          "50%":      { boxShadow: "0 0 40px rgba(167,139,250,0.6), 0 0 80px rgba(167,139,250,0.2)" },
        },
        starTwinkle: {
          "0%, 100%": { opacity: "0.3", transform: "scale(1)" },
          "50%":      { opacity: "1", transform: "scale(1.3)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%":   { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        particleFloat: {
          "0%":   { transform: "translateY(100vh) translateX(0px)", opacity: "0" },
          "10%":  { opacity: "1" },
          "90%":  { opacity: "1" },
          "100%": { transform: "translateY(-100px) translateX(30px)", opacity: "0" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
