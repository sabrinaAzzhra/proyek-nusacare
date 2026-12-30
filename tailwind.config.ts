import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#3478F6",
          hover: "#2563EB",
          foreground: "#FFFFFF",
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          500: "#3478F6",
          600: "#2563EB",
          700: "#1D4ED8",
        },
        nc: {
          primary: "#3478F6",
          pink: {
            50: "#FDF2F8",
            100: "#FCE7F3",
            200: "#FBCFE8",
            500: "#E83E8C",
            600: "#D92E7D",
            700: "#BE185D",
          },
          blue: {
            50: "#EFF6FF",
            100: "#DBEAFE",
            200: "#BFDBFE",
            500: "#3478F6",
            600: "#2563EB",
            700: "#1D4ED8",
          },
          purple: {
            50: "#FAF5FF",
            100: "#F3E8FF",
            200: "#E9D5FF",
            500: "#A855F7",
            600: "#9333EA",
            700: "#7E22CE",
          },
          bg: "#F4F7FB",
          surface: "#FFFFFF",
          border: "#E2E8F0",
          navy: "#172554",
          slate: "#334155",
          gray: "#64748B",
          "light-gray": "#E2E8F0",
          lavender: "#F3E8FF",
          mint: "#D1FAE5",
          yellow: "#FDE68A",
          orange: "#FB923C",
          success: "#16A34A",
          critical: "#DC2626",
          pending: "#7C3AED",
          info: "#06B6D4",
          warning: "#F59E0B",
          additional: "#14B8A6",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-plus-jakarta)",
          "Plus Jakarta Sans",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        xs: "8px",
        sm: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        "2xl": "28px",
        pill: "999px",
        card: "20px",
        input: "14px",
      },
      boxShadow: {
        "nc-sm": "0 2px 12px rgba(23, 37, 84, 0.06)",
        "nc-md": "0 10px 30px rgba(23, 37, 84, 0.08)",
        "nc-lg": "0 18px 50px rgba(23, 37, 84, 0.12)",
        "nc-pink": "0 12px 32px rgba(232, 62, 140, 0.20)",
        "nc-blue": "0 12px 32px rgba(59, 130, 246, 0.18)",
      },
      backgroundImage: {
        "nc-gradient": "linear-gradient(135deg, #E83E8C 0%, #A855F7 50%, #3B82F6 100%)",
        "nc-gradient-soft": "linear-gradient(180deg, #FFFFFF 0%, #FAFBFF 100%)",
      },
      transitionTimingFunction: {
        "nc-standard": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
