---
name: tailwind-standards
description: Apply and audit opinionated Tailwind CSS standards (v4 CSS-first and v3 compatibility) from Code Base when writing, refactoring, or reviewing Tailwind utility classes, @theme tokens, @utility, cn() helpers, responsive/container layouts, dark mode, or UI accessibility. Complements css-standards without duplicating raw CSS fundamentals. Use for Tailwind implementation, UI refactoring, and PR audits (revisión de Tailwind, buenas prácticas Tailwind CSS, auditar clases Tailwind).
---

# Tailwind CSS Standards (Code Base)

Opinionated Tailwind CSS writing and review standards distilled from [Code Base](https://codebase.elmerjacobo.dev/tailwindcss/). Reply in the same language as the user.

## First check — Inspect the target repo

Before writing config or v4-specific utilities, check `package.json` and the main CSS entry:

- **Tailwind v4 (`tailwindcss` ^4.x):** use CSS-first setup (`@import "tailwindcss";`, `@theme` / `@theme inline`, `@custom-variant`, `@utility`, `@source`, `@tailwindcss/vite` or `@tailwindcss/postcss`), native container queries (`@container`, `@md:`), and v4 syntax (`bg-linear-to-*`, `bg-(--var)`, `shadow-xs`, `rounded-xs`, `size-*`). Never generate `tailwind.config.js` or `@tailwind base/components/utilities`.
- **Tailwind v3 (`tailwindcss` ^3.x):** respect `tailwind.config.*` and v3 syntax; do not inject v4-only directives (`@theme`, `@utility`, `bg-(--var)`).

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/tailwindcss.md` (every topic in one file).

## Blocking rules (never ship in production)

- **Static scanner safety:** never build class names via dynamic string interpolation (`bg-${color}-500`, `grid-cols-${n}`, `text-${size}`). Always write complete literal class strings inside typed lookup maps (`Record<Variant, string>` / `as const`), or pass true runtime values through validated CSS custom properties (`style="--brand: ..."` + `border-(--brand)`).
- **No unlayered resets in v4:** never write bare global resets (`* { margin: 0; padding: 0; }`) outside `@layer base` in Tailwind v4 — unlayered CSS overrides every utility class. Never put `@apply` inside scoped `<style>` blocks in v4 without `@reference` (and never duplicate `@import "tailwindcss";` across components).
- **Keyboard focus & accessibility:** never use `outline-none` / `focus:outline-none` without a clear `focus-visible:outline-2 focus-visible:outline-offset-2` (or `focus-visible:ring-2`) replacement; include `sr-only` / `aria-label` + `aria-hidden="true"` on icon-only buttons; enforce `min-h-11 min-w-11` (`44px`) touch targets on mobile; pair `animate-*` and movement transitions with `motion-reduce:`.
- **Layout & transition traps:** never use `transition-all` (use `transition-colors` / `transition-transform` / `transition-opacity`), never use `h-screen` where `min-h-svh` / `max-h-dvh` prevents mobile clipping, never pair `flex-1` + `truncate` without `min-w-0`, never put `overflow-hidden` on an ancestor of a `sticky` element (use `overflow-x-clip`), and never fix class conflicts with `!` important prefixes when `cn()` / `tailwind-merge` solves it cleanly.

## Day-to-day conventions (preferred defaults)

- **Semantic tokens over repetitive `dark:*`:** define semantic tokens in `@theme inline` (`--color-surface`, `--color-foreground`, `--color-muted`, `--color-border`) wired to theme CSS variables so components use `bg-surface text-foreground border-border` instead of repeating `bg-white dark:bg-zinc-950` on every element. Reserve `dark:` for targeted exceptions.
- **Components over `@apply`:** extract reusable framework components (`<Button>`, `<Card>`, `<Badge>`) instead of building BEM stylesheets with `@apply`. Reserve `@layer components` for HTML you don't control (Markdown/CMS prose) and `@utility` (v4) for genuinely reusable utilities that need variant support.
- **Safe class composition (`cn`):** use `cn()` (`clsx` + `tailwind-merge`) in reusable components that accept external `className` overrides; do not wrap static class strings that have no props or conditions.
- **Declarative state variants:** prefer `aria-[current=page]:*`, `aria-expanded:*`, `data-[state=open]:*`, `disabled:*`, `has-[...]:*`, `peer-*`, and named groups (`group/row` + `group-hover/row:*`) over deeply nested JS ternaries.
- **Clean utilities & typography:** write mobile-first (`sm:`, `md:`, `lg:`) for page layout and `@container` (`@sm:`, `@md:`) for reusable cards/widgets; prefer `gap-*` over `space-x-*`/`space-y-*`, `size-*` over `w-* h-*`, `shrink-0` on icons/avatars, `text-balance` on short headings, `max-w-prose` for reading blocks, and `tabular-nums` on numbers/metrics. Keep arbitrary values (`[...]`) for true one-offs; promote repeated arbitrary values to `@theme`.

## Pragmatic scope

- Respect the target repo's Tailwind version, existing token names, and utility helper (`cn`, `twMerge`, `cva`), staying strictly within the touched diff without rewriting unrelated components.

## Mode 1 — Writing or refactoring Tailwind CSS

Check `package.json` first for Tailwind version and installed helpers (`clsx`, `tailwind-merge`, `cva`), then apply all **Blocking rules** and **Day-to-day conventions** proactively while implementing.

## Mode 2 — Reviewing or auditing Tailwind CSS

When asked to review a diff, PR, or UI components:

1. Check `package.json` (Tailwind v3 vs v4) and read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything.
3. Report **only concrete findings**, grouped into two tiers:
   - **Blocking** (concatenated dynamic classes, unlayered resets in v4, broken `@apply` without `@reference`, stripped `focus:outline-none`, `transition-all`, `h-screen`/`min-w-0`/`overflow-hidden` sticky bugs, `!` conflict hacks, missing accessible names on icon buttons).
   - **Suggestion** (BEM stylesheets with `@apply`, missing `cn()` on overridable components, repetitive `dark:*` with forgotten children, repeated arbitrary values instead of `@theme`, nested ternary soups, unnamed nested `group`, v3 syntax in a v4 repo).
4. For each finding, give `path/to/file:line`, the violated rule, why it matters, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. If nothing violates the standards, state that concisely.
6. In review-only requests, report findings first without editing files unless asked to fix them.
