---
version: alpha
name: "StealThis Workbench + Motion"
description: "Dark, precise developer workbench for an open-source copy-and-paste resource library, with purposeful scroll-driven motion."
colors:
  background: "#0B1120"
  on-background: "#E8ECF4"
  surface: "#131B2E"
  on-surface: "#E8ECF4"
  surface-code: "#0E1526"
  outline: "#25304A"
  muted: "#8D99B3"
  primary: "#38BDF8"
  on-primary: "#0B1120"
  primary-hover: "#7DD3FC"
typography:
  display-xl:
    fontFamily: "Bricolage Grotesque"
    fontSize: 68px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.03em
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.4
  code-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.7
  code-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  section: 96px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: 10px 16px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
  code-panel:
    backgroundColor: "{colors.surface-code}"
    textColor: "{colors.on-surface}"
    typography: "{typography.code-md}"
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
---

## Overview

StealThis is a developer's workbench: dark, calm surfaces where live resource previews carry the colour. Motion is the personality layer — it shows the product (things you can steal move, react and respond) rather than decorating it. Every animation must either reveal content, give feedback, or demonstrate an interaction you could copy.

## Colors

Deep slate canvas (`background`) and raised `surface` cards separated by 1px `outline` hairlines. One accent: sky `primary` for active tabs, links, the scroll progress line and focus rings. Primary buttons use the brand gradient (sky #0EA5E9 → #38BDF8 → magenta #E879F9) and the rotating hero word keeps the per-word hue gradient from the original brand. The favicon stays amber as a deliberate brand mark. Body text is `on-background`; metadata is `muted`. Both clear WCAG AA on `background` and `surface`.

## Typography

Bricolage Grotesque for display and headlines (heavy, tight tracking), Instrument Sans for UI and body, JetBrains Mono only for code, keyboard hints, counts and technical metadata. The hero uses `display-xl` on desktop and drops to 44px on mobile.

## Layout & Spacing

12-column grid in a 1200px container with 24px gutters. 8px base unit; `section` (96px) between bands. The hero splits 5/7: copy on the left, live workbench on the right. Featured resources live in a horizontal rail.

## Elevation & Depth

Flat. Hierarchy comes from surface contrast and hairlines, never drop shadows, glows or backdrop blur. Depth is suggested only through motion: subtle 3D tilt on hover (max 4–8°).

## Shapes

`sm` 4px for tags, kbd and tabs; `md` 8px for buttons, inputs and category tiles; `lg` 12px for cards, the workbench and code panels.

## Motion

- Smooth scroll with Lenis (`lerp: 0.1`), driven by the GSAP ticker so ScrollTrigger stays in sync.
- Hero entrance: staggered fade-up (0.7s, `power3.out`) and animated counters.
- Rotating hero word: "Steal this [word]", localized, 2.4s cycle, `power3.inOut`.
- Featured rail pinned and scrubbed horizontally on desktop; native horizontal scroll with snap on touch.
- Scroll reveals: 32px fade-up once per element at 85% viewport.
- Feedback: tilt on cards, magnetic primary CTA, 120ms colour transitions on hover.
- A 1px sky progress line under the nav.
- `prefers-reduced-motion`: no Lenis, no reveals, no tilt; content renders in its final state.

## Components

Button (primary, ghost, text), card with live Lab iframe preview, category tile, code panel with language tabs and copy button, segmented tabs for MCP clients, playbook rows. Prototype: `redeisign_files/directions/b-workbench-motion/`.

## Do's and Don'ts

- Do let live previews provide colour; keep chrome quiet.
- Do use visible 2px sky `:focus-visible` outlines on every control.
- Do show real catalog numbers, never invented ones.
- Don't add gradient blobs, glows, blur, or a second accent colour.
- Don't animate layout or loop decorative motion; motion must serve content or feedback.
- Don't block content behind animations when reduced motion is requested.
