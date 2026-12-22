---
name: css-standards
description: Apply and audit opinionated modern CSS standards from Code Base when writing, refactoring, or reviewing .css files, Astro/Vue/Svelte style blocks, design tokens, layouts, animations, or visual accessibility (Flexbox, Grid/subgrid, @layer, stacking contexts, container queries, custom properties, WCAG focus/contrast, prefers-reduced-motion). Framework-agnostic CSS standards (complements future Tailwind/framework skills). Use for CSS implementation, layout debugging, and UI code reviews (revisión de CSS, buenas prácticas CSS, auditar estilos).
---

# Modern CSS Standards (Code Base)

Opinionated modern CSS writing and review standards distilled from [Code Base](https://codebase.elmerjacobo.dev/css/). Applies to native CSS, CSS Modules, and component `<style>` blocks (and informs layout/rendering decisions in Tailwind projects without imposing Tailwind syntax). Reply in the same language as the user.

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/css.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Accessibility & keyboard focus:** never strip focus indicators (`outline: none` / `outline: 0`) without providing a clear `:focus-visible` replacement; enforce WCAG AA contrast (≥ 4.5:1 normal text, ≥ 3:1 large text and interactive UI borders); respect `@media (prefers-reduced-motion: reduce)`; never block zoom with pure `vw` `font-size` or `user-scalable=no`; never use `order` or grid placement to disconnect visual order from keyboard Tab order on interactive elements.
- **No layout breakage or overflow traps:** apply `box-sizing: border-box` in reset; use `min-inline-size: 0` / `min-width: 0` on flex items with truncation or wide content (`<pre>`, tables) and `minmax(0, 1fr)` on fluid grid columns; clamp `auto-fit` tracks with `min(Xrem, 100%)`; use `100svh`/`100dvh` instead of `100vh` for full-height mobile layouts; use `overflow-x: clip` (not `overflow: hidden`) on ancestors of `position: sticky` elements.
- **No cascade/z-index hacks or CSS injection:** never add `!important` or arbitrary `z-index: 9999` to mask specificity/stacking-context bugs; never interpolate unsanitized user input into inline `style` attributes.
- **No janky layout animations:** never use `transition: all` or animate layout-triggering properties (`top`, `left`, `width`, `height`, `margin`) when `transform` / `opacity` achieves the effect; never put blanket `will-change` on `*` or static card lists.

## Day-to-day conventions (preferred defaults)

- **Predictable cascade:** declare explicit `@layer` order up front (`@layer reset, tokens, base, components, utilities;`), use `:where()` for zero-specificity base/reset rules, keep selectors flat (single semantic class, avoid ID selectors for styling), and limit native CSS Nesting to 2–3 levels (states, `@media`, `@container`).
- **Right layout tool:** use **Grid** (and `subgrid` for aligned card internals) for 2D page structures and card grids; use **Flexbox** for 1D toolbars and content-driven alignment with `gap` and `flex-shrink: 0` on fixed icons/avatars.
- **Modern responsive & fluid scales:** write mobile-first `@media (width >= ...)` in `rem` for page layout and `@container` (`container-type: inline-size`, never `size`) for reusable components; use `clamp(min, rem + vw, max)` for fluid typography/spacing; never duplicate DOM trees with `display: none` to adapt layouts.
- **Two-layer design tokens & theming:** separate raw palette values in `:root` from semantic tokens (`--color-bg`, `--color-surface`, `--color-text`, `--color-border`) consumed by components; declare `color-scheme` so native controls match the theme; use `oklch()`, `color-mix(in oklch, ...)`, and `light-dark()` for consistent variants; scope frequently changing custom properties locally (never `:root` on `mousemove`/`scroll`).
- **Native UI primitives & clean selectors:** prefer `<dialog>.showModal()` and `popover` (browser top layer) plus `isolation: isolate` over `z-index` wars; prefer `:has()`, `:user-invalid`, and semantic state attributes (`[aria-current="page"]`, `[aria-expanded="true"]`, `[data-open="true"]`) over JS-synced classes.
- **Typography & polish:** use `rem` for typography/spacing (reserve `px` for `1px` borders/hairlines), unitless `line-height` (`1.5–1.7`), `60ch–70ch` prose measure, `text-wrap: balance` on short headings, `font-variant-numeric: tabular-nums` on numbers/tables, `44px × 44px` (`2.75rem`) touch targets on mobile, and `content-visibility: auto` + `contain-intrinsic-size` on very long off-screen lists.

## Pragmatic scope

- Respect the target repo's styling architecture (vanilla CSS, CSS Modules, Tailwind, Sass) and stay within the touched diff; never rewrite an existing design system or migrate a repo to `@layer` without asking.

## Mode 1 — Writing or refactoring CSS

Apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing or fixing styles.

## Mode 2 — Reviewing or auditing CSS

When asked to review a diff, PR, or stylesheets:

1. Read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual styles (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (stripped focus outline, low contrast, missing `prefers-reduced-motion`, `100vh`/overflow/sticky breakage, missing `min-width: 0`/`minmax(0, 1fr)`, `!important`/`z-index: 9999` hacks, `transition: all` / layout animations, CSS injection).
   - **Suggestion** (hardcoded colors instead of semantic tokens, missing `color-scheme`, deep nesting/ID selectors, duplicated responsive DOM, `flex-wrap` + `calc` instead of Grid, fixed `px` typography/line-height).
4. For each finding, give `path/to/file.css:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
