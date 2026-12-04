import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--canvas)",
        foreground: "var(--ink)",
        black: "#11221E",
        brand: {
          50: "#EEF6F3",
          100: "#D5EAE3",
          200: "#ACD4C7",
          500: "#177A64",
          600: "#0F5243",
          700: "#0B4034",
          900: "#072A22",
          spruce: "#0F5243",
          copper: "#D95D39",
          ivory: "#FAF8F5",
          ink: "#11221E",
        },
        accent: {
          cyan: "#0D9488",
          violet: "#D95D39",
          emerald: "#0F5243",
          amber: "#D97706",
          copper: "#D95D39",
        },
        gray: {
          50: "#F7F4EF",
          100: "#EFEAE2",
          200: "#E3DDD3",
          300: "#CFC7BA",
          400: "#9A9184",
          500: "#6B6359",
          600: "#4F4941",
          700: "#37332D",
          800: "#22201C",
          900: "#171917",
          950: "#0D1714",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Bricolage Grotesque", "var(--font-sans)", "sans-serif"],
        heading: ["var(--font-display)", "Bricolage Grotesque", "var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "16px",
        "2xl": "20px",
        "3xl": "28px",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(17, 34, 30, 0.05), 0 1px 2px 0 rgba(17, 34, 30, 0.03)",
        "glass-hover": "0 12px 40px 0 rgba(17, 34, 30, 0.09), 0 2px 6px 0 rgba(17, 34, 30, 0.04)",
        "glow-sm": "0 0 20px -5px rgba(15, 82, 67, 0.25)",
        "glow-lg": "0 0 50px -10px rgba(15, 82, 67, 0.28)",
        soft: "0 2px 15px -3px rgba(17, 34, 30, 0.05), 0 4px 6px -2px rgba(17, 34, 30, 0.02)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(1deg)" },
        },
        "float-reverse": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(10px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.08)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "float-delayed": "float 6s ease-in-out 2s infinite",
        "float-slow": "float-slow 8s ease-in-out infinite",
        "float-reverse": "float-reverse 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 6s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
