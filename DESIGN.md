---
version: 1.0.0
name: Eskala Book Design System
description: Dark-default technical editorial system for a personal knowledge base — Eskala "Cobalto" palette, semantic status tokens, Geist Pixel + Geist Mono typography, concentric radii, and hairline border discipline.
---

## Overview

Eskala Book uses a **dark-default technical editorial system** built for long-form reading and fast scanning: a blue-black canvas (`#080b14`), subtle tonal surface elevation (`#0b0f1a`, `#0f1422`, `#151b2c`), cool chalk typography (`#eaf0ff`), a single cobalt accent (`#6b8aff`), and muted status hues (`success`, `danger`, `warning`, `info`) for note levels, callouts, and `// Good` / `// Bad` code diffs.

An explicit light theme (`:root[data-theme='light']`) preserves the same semantic structure, contrast hierarchy, typography, and geometry.

All CSS custom properties and Tailwind CSS v4 `@theme` tokens live in `src/styles/global.css`. Components consume semantic Tailwind utilities (`bg-canvas`, `text-foreground`, `text-secondary`, `text-muted`, `border-rule`, etc.), never raw scale tokens (`--ink-*`, `--chalk-*`, `--cobalt-*`, `--sage-*`, `--clay-*`, `--ochre-*`, `--steel-*`).

## Color System

### Semantic tokens (dark default vs light theme)

| Token                    | Dark (`:root`) | Light (`data-theme='light'`) | Role                                              |
| ------------------------ | -------------- | ---------------------------- | ------------------------------------------------- |
| `--color-canvas`         | `#080b14`      | `#f4f7ff`                    | Page background                                   |
| `--color-surface-inset`  | `#0b0f1a`      | `#e6ecfa`                    | Cards, sidebar, code blocks, callouts, search     |
| `--color-surface`        | `#0f1422`      | `#d9e2f6`                    | Interactive hover surface, nested containers      |
| `--color-surface-raised` | `#151b2c`      | `#ffffff`                    | Icon wells, Mermaid nodes, raised states          |
| `--color-rule`           | `#252e47`      | `#cbd5ec`                    | Hairline borders and structural dividers          |
| `--color-rule-strong`    | `#3a4566`      | `#8e9bc0`                    | Button borders, hover borders, table headers      |
| `--color-foreground`     | `#eaf0ff`      | `#080b14`                    | Primary headings and strong text                  |
| `--color-secondary`      | `#b4bfdb`      | `#2a3350`                    | Body prose, lead paragraphs                       |
| `--color-muted`          | `#7f8baa`      | `#4d5875`                    | Metadata, eyebrows, labels, inactive nav links    |
| `--color-accent`         | `#6b8aff`      | `#2f4be0`                    | Active nav links, icons, inline code, links hover |
| `--color-accent-fill`    | `#6b8aff`      | `#2f4be0`                    | Primary button fill, text selection fill          |
| `--color-on-accent`      | `#080b14`      | `#f4f7ff`                    | Text on `--color-accent-fill`                     |

### Status tokens

| Token             | Dark      | Light     | Role                                           |
| ----------------- | --------- | --------- | ---------------------------------------------- |
| `--color-success` | `#a3b88c` | `#3f6b35` | `fundamento` level badge, `// Good` code lines |
| `--color-danger`  | `#e08a6d` | `#a63d24` | `// Bad` code lines, errors                    |
| `--color-warning` | `#e0b866` | `#85600f` | `avanzado` level badge                         |
| `--color-info`    | `#93b4c8` | `#2f5f7a` | `intermedio` level badge                       |

Status tints derive from `--tint-strength` (`12%` in dark, `10%` in light) via `color-mix(in srgb, <tone> var(--tint-strength), ...)`.

### Canvas discipline

- Keep the canvas clean — no grid overlays or background textures.
- A single subtle radial wash (`.ambient`) may ground top-level hero sections.
- Interactive containers may use the subtle top hairline highlight (`.sheen`).

## Typography

Two companion self-hosted Geist typefaces (`src/styles/fonts.css`):

- **Display & UI (`--font-display`, `--font-sans`):** `Geist Pixel` for all headings, prose, labels, buttons, navigation, and Mermaid diagrams.
- **Technical Mono (`--font-mono`):** `Geist Mono` for code blocks, inline `<code>`, `<kbd>`, version tags, and tabular counts (`font-variant-numeric: tabular-nums`).

| Token            | Size                                 | Role                                                             |
| ---------------- | ------------------------------------ | ---------------------------------------------------------------- |
| `--text-display` | `clamp(2.75rem, 7vw, 6rem)`          | Home hero `<h1>`                                                 |
| `--text-h1`      | `clamp(2rem, 4vw, 3.25rem)`          | Note page `<h1>`                                                 |
| `--text-h2`      | `clamp(1.375rem, 2.2vw, 1.875rem)`   | Prose `<h2>`, Home section headings                              |
| `--text-h3`      | `clamp(1.125rem, 1.45vw, 1.375rem)`  | Section card titles                                              |
| `--text-lead`    | `clamp(1.0625rem, 1.5vw, 1.3125rem)` | Taglines and note descriptions                                   |
| `--text-body`    | `clamp(0.9375rem, 1vw, 1.0625rem)`   | Standard prose (`line-height: 1.65`)                             |
| `--text-meta`    | `0.8125rem` (13px)                   | Buttons, quick links, prose `<h3>` (`--tracking-meta: 0.12em`)   |
| `--text-micro`   | `0.6875rem` (11px)                   | Eyebrows, badges, dates, footer meta (`--tracking-micro: 0.2em`) |

## Concentric Radius Hierarchy

Corners follow a concentric scale — avoid `9999px` pill radii on buttons, badges, or cards:

| Token          | Value  | Usage                                                            |
| -------------- | ------ | ---------------------------------------------------------------- |
| `--radius-2xl` | `16px` | Major cards, topic panels, prev/next nav cards, unified strips   |
| `--radius-xl`  | `12px` | Nested containers, code blocks, callouts, icon wells, stat rails |
| `--radius-lg`  | `8px`  | Buttons, quick links, nav controls, search inputs                |
| `--radius-md`  | `6px`  | Compact chips, level/tag badges, inline code, `<kbd>`            |

## Border & Surface Discipline

- Separate major bands with a single hairline `1px solid var(--color-rule)` rule.
- Containers own a single `1px solid var(--color-rule)` border without drop shadows.
- Grids of adjacent cells inside a single container (such as stats rails or horizontal strips) use `gap: 1px; background: var(--color-rule)` so internal dividers never double up across responsive breakpoints.

## Layout & Breakpoints

| Token                  | Value                        | Role                                                  |
| ---------------------- | ---------------------------- | ----------------------------------------------------- |
| `--spacing-header`     | `4rem`                       | Sticky top bar (`h-header`, `top-header`)             |
| `--spacing-local-nav`  | `3rem`                       | Mobile bar (`Menú` + `En esta página`) below `lg`     |
| `--spacing-sidebar`    | `20rem`                      | Persistent left navigation sidebar                    |
| `--spacing-toc`        | `15rem`                      | Right "En esta página" TOC aside                      |
| `--container-content`  | `46rem`                      | Maximum reading measure for note prose (`max-w-content`) |
| `--container-page`     | `80rem`                      | Maximum container width on Home/standalone (`max-w-page`) |
| `--spacing-gutter`     | `clamp(1rem, 3.2vw, 2.5rem)` | Horizontal page padding (`px-gutter`)                 |

- `xl` (`>= 80rem`): 3-column note layout (sidebar + prose + TOC aside).
- `lg`–`xl` (`64rem`–`80rem`): 2-column layout (sidebar + prose; TOC hidden from aside).
- `< lg` (`< 64rem`): single-column layout; sidebar becomes a slide-over drawer triggered by `LocalNav`.

## Icons, Code, Diagrams & Search

- **Icons:** Lucide via `@lucide/astro`, imported individually (`@lucide/astro/icons/<name>`) and rendered through `src/components/Icon.astro` (default `size: 18`, `strokeWidth: 1.75` from `src/config/icons.ts`). Never use emoji or Unicode symbols as UI icons. Technology sections use monochrome brand logos from `simple-icons` (`siReact`, ...), passed to the same `Icon.astro` and filled with `currentColor`; keep Lucide for generic concepts.
- **Code blocks:** Shiki (`vesper` dark, `github-light` light) on `--color-surface-inset`. Comment lines beginning with `// Bad` or `// Good` are highlighted with `--color-danger` / `--color-success` by `src/lib/shiki-transformers.ts`.
- **Diagrams:** Mermaid (`astro-mermaid`) styled uniformly in `src/styles/global.css` across `flowchart`, `sequenceDiagram` and `stateDiagram-v2` (cool ink baseline, subtle cobalt emphasis on decision diamonds, semantic optional node classes `:::ok`, `:::err`, `:::info`). Prefer `flowchart TD` for chains of 4+ steps so diagrams stay readable inline; `src/components/DiagramZoom.astro` adds a hover-revealed expand button (`Maximize2`) opening a native `<dialog>` lightbox.
- **Search:** Native `<dialog>` modal (`src/components/Search.astro`) styled with Tailwind semantic utilities and powered by Pagefind's headless JS API (`/pagefind/pagefind.js`), with section/level filters (`data-pagefind-filter` in `NoteLayout.astro`), recent searches persisted in `localStorage` and keyboard navigation (`⌘K`, `↑`/`↓`, `↵`, `Esc`).

## Motion

- Easing: `--ease-motion: cubic-bezier(0.22, 1, 0.36, 1)`.
- Fast micro-interactions: `--default-transition-duration: 200ms` (hover borders, links, chevrons, copy state).
- Reduced motion: `@media (prefers-reduced-motion: reduce)` collapses transition durations to `0.001ms`.
