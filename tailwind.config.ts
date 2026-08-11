import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-fira-code)", "Menlo", "monospace"],
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        brand: {
          cyan: "hsl(var(--brand-cyan))",
          violet: "hsl(var(--brand-violet))",
          navy: "hsl(var(--brand-navy))",
          "navy-mid": "hsl(var(--brand-navy-mid))",
          "navy-light": "hsl(var(--brand-navy-light))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      animation: {
        "spin-slow": "spin 0.7s linear infinite",
        "pulse-glow": "pulse-glow 2.5s ease-in-out infinite",
        "fade-in": "fade-in 0.4s ease-out",
        "slide-up": "slide-up 0.4s ease-out",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 12px hsl(191 97% 57% / 0.3)" },
          "50%": { opacity: "0.75", boxShadow: "0 0 30px hsl(191 97% 57% / 0.6)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "gradient-brand": "linear-gradient(135deg, hsl(191 97% 57%), hsl(262 80% 65%))",
        "gradient-brand-subtle": "linear-gradient(135deg, hsl(191 97% 57% / 0.15), hsl(262 80% 65% / 0.15))",
        "grid-pattern": "linear-gradient(hsl(222 35% 16% / 0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(222 35% 16% / 0.4) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "32px 32px",
      },
      boxShadow: {
        "glow-cyan": "0 0 20px hsl(191 97% 57% / 0.3), 0 0 60px hsl(191 97% 57% / 0.1)",
        "glow-violet": "0 0 20px hsl(262 80% 65% / 0.3), 0 0 60px hsl(262 80% 65% / 0.1)",
        "card": "0 1px 3px hsl(0 0% 0% / 0.3), 0 4px 16px hsl(0 0% 0% / 0.2)",
        "card-hover": "0 2px 8px hsl(0 0% 0% / 0.4), 0 8px 32px hsl(0 0% 0% / 0.3)",
      },
    },
  },
  plugins: [],
};

export default config;
