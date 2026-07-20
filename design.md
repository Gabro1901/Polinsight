---
version: alpha
name: Polymarket
description: "Polymarket is the world's largest prediction market, allowing you to stay informed and profit from your knowledge by trading on future events across various topics."

colors:
  text: "#0e0f11"
  accent: "#77808d"
  border: "#e6e8ea"
  primary: "#0e0f11"
  surface: "#e23939"
  background: "#ffffff"
  on-primary: "#ffffff"
  text-muted: "#77808d"

typography:
  display:
    fontFamily: "inter, inter Fallback"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.33
  heading:
    fontFamily: "inter, inter Fallback, sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.2px
  body:
    fontFamily: "inter, inter Fallback, sans-serif"
    fontSize: 13px
    fontWeight: 490
    lineHeight: 1.23
    letterSpacing: -0.1px

spacing:
  base: 1px
  scale: [1, 2, 4, 8, 10, 12, 14, 16, 20]

radius:
  lg: 9px
  md: 6px
  sm: 2px
  xl: 15px
  pill: 9999px

shadows:
  card: "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, oklab(0 0 0 / 0.04) 0px 8px 16px 0px"
  elevated: "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, oklab(0 0 0 / 0.04) 0px 8px 16px 0px"

motion:
  duration-fast: 120ms
  duration-base: 150ms
  duration-slow: 300ms
  easing: "cubic-bezier(0.4, 0, 0.2, 1)"

breakpoints: [600px, 768px, 1024px]
---

## Rationale

Measured design tokens extracted from https://polymarket.com/. The frontmatter above is the design system — real colors, type scale, spacing, radius, shadows, motion, and breakpoints read from the live page. Upgrade to Pro for the full written system (rationale, component guidance, and accessibility notes).
