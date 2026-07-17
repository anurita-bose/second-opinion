/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // ── ColorHunt palette: #800000 #982B1C #DAD4B5 #F2E8C6 ──
          primary:    "#800000",   // deep maroon — primary brand/CTA
          secondary:  "#982B1C",   // warm dark red — hover/secondary
          bg:         "#DAD4B5",   // neutral parchment — page background
          accent:     "#F2E8C6",   // light cream — highlights, borders

          // Semantic aliases (used throughout components)
          red:        "#800000",   // primary CTA / brand (was #F62440)
          redDark:    "#982B1C",   // deeper hover (was #C4132D)
          redLight:   "#B85C4A",   // subtle tint
          surface:    "#EDE7CC",   // mid-tone parchment for cards
          muted:      "#C5BEAA",   // muted text, borders

          // Legacy compat aliases
          blue:       "#800000",
          blueDark:   "#982B1C",
          blueLight:  "#B85C4A",
          blueMid:    "#800000",
          teal:       "#982B1C",
          tealLight:  "#800000",
          gray:       "#6B6357",
          grayLight:  "#EDE7CC",
        }
      },
      fontFamily: {
        sans:    ["Inter", "system-ui", "sans-serif"],
        display: ["Outfit", "Inter", "sans-serif"],
      },
      animation: {
        "fade-in":        "fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in-up":     "fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
        "slide-up":       "slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "slide-in-right": "slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "glide-in-left":  "glideInLeft 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
        "pulse-heart":    "pulseHeart 1.8s ease-in-out infinite",
        "float":          "float 4s ease-in-out infinite",
        "bounce-subtle":  "bounceSubtle 2s ease-in-out infinite",
        "shimmer":        "shimmer 1.5s infinite",
        "scale-in":       "scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both",
        "ecg-draw":       "ecgDraw 3s ease-in-out infinite",
        "ecg-glow":       "ecgGlow 3s ease-in-out infinite",
        "particle-drift": "particleDrift 8s ease-in-out infinite",
        "reveal":         "reveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) both",
        "glow-pulse":     "glowPulse 2.5s ease-in-out infinite",
        "heartbeat":       "heartbeat 1.2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: 0 },
          "100%": { opacity: 1 },
        },
        fadeInUp: {
          "0%":   { opacity: 0, transform: "translateY(24px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        slideUp: {
          "0%":   { opacity: 0, transform: "translateY(40px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        slideInRight: {
          "0%":   { opacity: 0, transform: "translateX(32px)" },
          "100%": { opacity: 1, transform: "translateX(0)" },
        },
        glideInLeft: {
          "0%":   { opacity: 0, transform: "translateX(-32px)" },
          "100%": { opacity: 1, transform: "translateX(0)" },
        },
        pulseHeart: {
          "0%, 100%": { transform: "scale(1)" },
          "50%":       { transform: "scale(1.12)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":       { transform: "translateY(-12px)" },
        },
        bounceSubtle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":       { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        scaleIn: {
          "0%":   { opacity: 0, transform: "scale(0.92)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        ecgDraw: {
          "0%":   { strokeDashoffset: "800" },
          "50%":  { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "-800" },
        },
        ecgGlow: {
          "0%, 100%": { opacity: 0.4 },
          "40%, 60%": { opacity: 1 },
        },
        particleDrift: {
          "0%":   { transform: "translateY(0px) translateX(0px)", opacity: 0 },
          "20%":  { opacity: 0.5 },
          "80%":  { opacity: 0.2 },
          "100%": { transform: "translateY(-140px) translateX(30px)", opacity: 0 },
        },
        reveal: {
          "0%":   { opacity: 0, transform: "translateY(32px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        heartbeat: {
          "0%, 100%": { transform: "scale(1)" },
          "14%":       { transform: "scale(1.08)" },
          "28%":       { transform: "scale(1)" },
          "42%":       { transform: "scale(1.05)" },
          "70%":       { transform: "scale(1)" },
        },
        glowPulse: {
          "0%, 100%": { filter: "drop-shadow(0 0 8px rgba(128, 0, 0, 0.3))" },
          "50%":       { filter: "drop-shadow(0 0 24px rgba(128, 0, 0, 0.7))" },
        },
      },
      boxShadow: {
        /* Layered card elevations */
        "card":         "0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(128,0,0,0.05), 0 16px 40px -8px rgba(128,0,0,0.06)",
        "card-hover":   "0 2px 8px rgba(0,0,0,0.05), 0 12px 32px rgba(128,0,0,0.10), 0 24px 56px -12px rgba(128,0,0,0.08)",
        "soft":         "0 2px 8px rgba(128,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04)",
        "form":         "0 4px 24px rgba(128,0,0,0.07), 0 1px 4px rgba(0,0,0,0.04)",
        "glow":         "0 0 0 3px rgba(128,0,0,0.06), 0 8px 32px rgba(128,0,0,0.20)",
        "glow-soft":    "0 0 0 2px rgba(128,0,0,0.05), 0 4px 16px rgba(128,0,0,0.12)",
        "glass":        "0 8px 32px rgba(128,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.75), inset 0 -1px 0 rgba(128,0,0,0.02)",
        "premium":      "0 4px 6px rgba(0,0,0,0.04), 0 16px 48px rgba(128,0,0,0.10), 0 40px 80px -16px rgba(128,0,0,0.08)",
        "warm":         "0 4px 24px rgba(152,43,28,0.09), 0 1px 4px rgba(0,0,0,0.04)",
        "inset-highlight": "inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(0,0,0,0.03)",
      },
      spacing: {
        "4.5": "1.125rem",
      },
      backgroundImage: {
        "hero-gradient":     "linear-gradient(160deg, #DAD4B5 0%, #E8DFC0 25%, #F2E8C6 50%, #FFFFFF 75%, #F8F4E8 100%)",
        "card-gradient":     "linear-gradient(160deg, #FFFFFF 0%, rgba(242,232,198,0.4) 100%)",
        "maroon-gradient":   "linear-gradient(135deg, #800000 0%, #982B1C 50%, #B85C4A 100%)",
        "maroon-deep":       "linear-gradient(135deg, #5C0000 0%, #800000 40%, #982B1C 100%)",
        "shimmer-gradient":  "linear-gradient(90deg, #EDE7CC 25%, #F5EFD8 50%, #EDE7CC 75%)",
        "dark-card":         "linear-gradient(145deg, #5C0000 0%, #800000 50%, #982B1C 100%)",
        "warm-section":      "linear-gradient(180deg, rgba(242,232,198,0.2) 0%, rgba(255,255,255,0.95) 40%, rgba(255,255,255,0.95) 60%, rgba(218,212,181,0.15) 100%)",
        "radial-glow":       "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(128,0,0,0.08) 0%, transparent 70%)",
        "subtle-noise":      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E\")",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
  ],
}
