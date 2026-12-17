import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  // hover: utilities only on devices that really hover (@media (hover: hover)), like .state-layer in index.css.
  // On iPhone a tap left buttons stuck in their hover color (Show less, 17 Dec).
  future: { hoverOnlyWhenSupported: true },
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        heading: ['"Space Grotesk"', '"Onest"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        "surface-elevated": "hsl(var(--surface-elevated))",
        // Redesign tokens (Figma "Tokens"): bg-canvas, bg-surface, text-tertiary, text-accent-text…
        canvas: "hsl(var(--bg-canvas) / <alpha-value>)",
        // Figma bg/overlay: lightbox / modal backdrop, gray/950 at 95% (used with a background blur)
        overlay: "hsl(var(--bg-canvas) / 0.95)",
        "sidebar-bg": "hsl(var(--bg-sidebar) / <alpha-value>)",
        surface: {
          DEFAULT: "hsl(var(--surface-default) / <alpha-value>)",
          raised: "hsl(var(--surface-raised) / <alpha-value>)",
          hover: "hsl(var(--surface-hover) / <alpha-value>)",
        },
        line: {
          DEFAULT: "hsl(var(--border-default) / <alpha-value>)",
          subtle: "hsl(var(--border-subtle) / 0.5)",
        },
        content: {
          primary: "hsl(var(--text-primary) / <alpha-value>)",
          secondary: "hsl(var(--text-secondary) / <alpha-value>)",
          tertiary: "hsl(var(--text-tertiary) / <alpha-value>)",
        },
        brand: {
          DEFAULT: "hsl(var(--accent-default) / <alpha-value>)",
          hover: "hsl(var(--accent-hover) / <alpha-value>)",
          pressed: "hsl(var(--accent-pressed) / <alpha-value>)",
          subtle: "hsl(var(--accent-default) / 0.16)",
          text: "hsl(var(--accent-text) / <alpha-value>)",
          "text-hover": "hsl(var(--accent-text-hover) / <alpha-value>)",
          "text-pressed": "hsl(var(--accent-text-pressed) / <alpha-value>)",
        },
        success: "hsl(var(--status-success) / <alpha-value>)",
        bezel: "hsl(var(--device-bezel) / <alpha-value>)",
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      // Figma radius/*: sm 8 · md 10 · lg 16 (cards lg, buttons and rows md, chips sm)
      borderRadius: {
        lg: "16px",
        md: "10px",
        sm: "8px",
      },
      // Figma text styles. Spacing needs nothing: Figma space/N = Tailwind N (×4 px), incl. 0.5 and 1.5.
      fontSize: {
        "page": ["32px", { lineHeight: "40px", fontWeight: "700" }],          // Heading/Page (Space Grotesk)
        "title": ["24px", { lineHeight: "32px", fontWeight: "700" }],         // Heading/Title
        "lead": ["18px", { lineHeight: "24px", fontWeight: "500" }],          // Heading/Lead
        "name": ["16px", { lineHeight: "20px", fontWeight: "700" }],          // Heading/Name
        "overline": ["12px", { lineHeight: "16px", fontWeight: "500", letterSpacing: "0.08em" }], // Label/Overline (+ uppercase)
        "button-s": ["13px", { lineHeight: "16px", fontWeight: "500" }],      // Label/Button S
        "button-m": ["14px", { lineHeight: "20px", fontWeight: "600" }],      // Label/Button M
        "logo": ["13px", { lineHeight: "16px", fontWeight: "700" }],          // Label/Logo (Space Grotesk)
        // Body/Large = text-base (16/24), Body/Default = text-sm (14/20), Body/Small = text-xs (12/16): Tailwind defaults
      },
      // Motion (11 Dec): one easing for the whole site, easeOutQuint. `transition-*` without an ease class uses it,
      // and so do tailwindcss-animate's animate-in/out (they read this scale). The sidebar width keeps its own ease-in-out (Figma Smart animate).
      transitionTimingFunction: {
        DEFAULT: "var(--ease-out)",
        out: "var(--ease-out)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s var(--ease-out)",
        "accordion-up": "accordion-up 0.2s var(--ease-out)",
        "fade-in": "fade-in 0.6s var(--ease-out) forwards",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
