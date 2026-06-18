import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      sm: "576px",
      // => @media (min-width: 640px) { ... }

      md: "768px",
      // => @media (min-width: 768px) { ... }

      lg: "992px",
      // => @media (min-width: 1024px) { ... }

      xl: "1200px",
      // => @media (min-width: 1280px) { ... }

      "2xl": "1380px",
      // => @media (min-width: 1536px) { ... }
    },
    container: {
      center: true,
      padding: "1rem",
      // screens: {
      //   "2xl": "1400px",
      // },
    },
    extend: {
      fontSize: {
        md: "1rem",
        body: ["0.75rem", { lineHeight: "1.5" }],
        button: ["0.8rem", { lineHeight: "1.4" }],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      backgroundImage: {
        "theme-gradient-and-image":
          "linear-gradient(to top, #1A1A1A77, #C6F85377), url('/img/auth/bg.png')",
      },
      colors: {
        "theme-green": "#C6F853",
        "theme-black": "#1A1A1A",
        "theme-black-light": "#1e1e1e",
        "theme-input-border": "#2F2F96",
        primaryColor: "#E3FF00",
        primaryBlack: "#020202",
        primaryGray: "#121212",
        primaryLight: "#F0F0F0",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        neutral_50: "#999999",
        neutral_300: "#2A2A2B",
        neutral_400: "#141414",
        neutral_500: "#1A1A1A",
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
      },
      fontFamily: {
        // Headers - Acid Grotesk Regular (All Caps)
        header: ["var(--font-acid-grotesk-regular)", "sans-serif"],
        // Pre and subheaders - NimbusSanCondD-Reg
        subheader: ["var(--font-nimbus-san-cond-reg)", "sans-serif"],
        // Body text - OpenSauceSans
        body: ["var(--font-open-sauce-sans-body)", "sans-serif"],
        // Buttons - StyreneA Regular (All Caps)
        button: ["var(--font-styrene-a-regular)", "sans-serif"],
      },
      animation: {
        marquee: "marquee var(--duration) linear infinite",
        "marquee-vertical": "marquee-vertical var(--duration) linear infinite",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(calc(-100% - var(--gap)))" },
        },
        "marquee-vertical": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(calc(-100% - var(--gap)))" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
