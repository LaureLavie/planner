---
name: "Au Fil de la Lune — Planner 2027"
description: "An editorial, botanical watercolor planner & bullet journal design system grounded in warm parchment surfaces, deep forest slate, terracotta ochre, and lunar gold."
---

## Overview

**Au Fil de la Lune** is a calm, tactile digital planner and bullet journal for 2027. Inspired by hand-painted botanical watercolors, forest wildlife, and lunar cycles, the interface evokes the feeling of opening an heirloom linen-bound paper notebook on a quiet morning desk.

- **Brand Personality:** Serene, poetic, grounded, and meticulously structured.
- **Target Audience:** Reflective planners, bullet-journal enthusiasts, and creative organizers who want ISO-8601 precision wrapped in seasonal warmth.
- **Design Style:** Editorial Minimalism with tactile paper-like tonal layering—warm ivory parchment surfaces (`#FDF9F1`), crisp hairline borders, generous whitespace, and watercolor artwork framed like bookplates.

## Colors

The palette pairs a deep **Forest Slate** primary (`#15332D`) for structure and focus, a warm **Terracotta Ochre** secondary (`#904B2E`) for seasonal highlights and holidays, and a **Lunar Gold** tertiary (`#3F2A00` / `#C89B4B`) for celestial markers and phases of the moon, all resting on warm **Moonlight Parchment** surfaces (`#FDF9F1`).

```yaml
colors:
  gold-accent: "#C89B4B"
  gold-soft: "#FFEED9"
  sage-soft: "#C8EAE0"
  light:
    primary: "#15332D"
    on-primary: "#FFFFFF"
    primary-container: "#2C4A43"
    on-primary-container: "#FFFFFF"
    secondary: "#904B2E"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBCE"
    on-secondary-container: "#561F05"
    tertiary: "#5F4100"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEED9"
    on-tertiary-container: "#422C00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#FDF9F1"
    on-background: "#1C1C17"
    surface: "#FDF9F1"
    surface-dim: "#DDDAD2"
    surface-bright: "#FDF9F1"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F3EB"
    surface-container: "#F1EDE6"
    surface-container-high: "#ECE8E0"
    surface-container-highest: "#E6E2DA"
    on-surface: "#1C1C17"
    surface-variant: "#DDE4E0"
    on-surface-variant: "#414846"
    outline: "#717976"
    outline-variant: "#C1C8C5"
    inverse-surface: "#31302B"
    inverse-on-surface: "#F4F0E8"
    inverse-primary: "#ACCDC4"
  dark:
    primary: "#ACCDC4"
    on-primary: "#17362F"
    primary-container: "#2C4A43"
    on-primary-container: "#F3FFFA"
    secondary: "#FFB598"
    on-secondary: "#561F05"
    secondary-container: "#76371B"
    on-secondary-container: "#FFEDE7"
    tertiary: "#F0BF6B"
    on-tertiary: "#422C00"
    tertiary-container: "#5C3F00"
    on-tertiary-container: "#FFEED9"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#14130F"
    on-background: "#E6E2DA"
    surface: "#14130F"
    surface-dim: "#14130F"
    surface-bright: "#3A3934"
    surface-container-lowest: "#0F0E0A"
    surface-container-low: "#1C1C17"
    surface-container: "#20201B"
    surface-container-high: "#2B2A25"
    surface-container-highest: "#363530"
    on-surface: "#E6E2DA"
    surface-variant: "#414846"
    on-surface-variant: "#C1C8C5"
    outline: "#8B928F"
    outline-variant: "#414846"
    inverse-surface: "#E6E2DA"
    inverse-on-surface: "#31302B"
    inverse-primary: "#46645D"
```

## Typography

A literary editorial pairing: **Playfair** brings graceful Didone serif character to seasonal titles, month headers, and quotes; **Poppins** provides crisp, geometric legibility for daily tasks, navigation, and calendar cells; **Red Hat Mono** anchors ISO week codes (`2027-W01`), dates, and lunar timestamps with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Playfair"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

The desktop web app uses a persistent **260px book-index sidebar** paired with a spacious **fluid main canvas** (max-width `1200px` centered inside the workspace), collapsing to a compact top bar on mobile/tablet. A strict `4px` / `8px` spacing rhythm keeps calendar grids, weekly spreads, and bullet-journal cards aligned.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal paper layering** (`surface` → `surface-container-low` → `surface-container-lowest`) and subtle `1px` `outline-variant` hairline borders, evoking printed stationery rather than floating plastic cards. Shadows are reserved strictly for modal overlays or bookplate artwork frames.

## Shapes

Soft, paper-card corners (`12px` for spread panels, `8px` for day cells and inputs, `9999px` for lunar badges and filter pills). Artwork plates use `16px` outer radii with gentle inner matting.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are unhurried and tactile—checking off a daily task or switching between months feels like turning a crisp vellum page. Only `transform`, `opacity`, and `color` animate.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language:** French (`fr-FR`), matching the 2027 planner JSON (`Janvier`, `Semaine S01`, `Pleine lune`, `Jours fériés`).
- **Tone:** Warm, literary, clear, and unhurried.
- **Dates & Numbers:** ISO-8601 weeks (`S01`–`S52`, Monday first), `DD/MM/YYYY` French dates, `tabular-nums` on all day numbers and lunar timestamps.
- **Do's and Don'ts:**
  - Do use light mode (`bg-light-surface`, `text-light-on-surface`) as the default paper aesthetic.
  - Do pair every `bg-light-*` surface with its matching `text-light-on-*` token.
  - Do not use `backdrop-blur` or neon/glassmorphic effects.
  - Do not use arbitrary hex values or generic Tailwind colors in HTML.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
