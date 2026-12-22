---
name: accessibility-standards
description: Apply and audit opinionated web accessibility standards (WCAG 2.2 level AA) from Code Base when generating, writing, or reviewing user interfaces — HTML structure, buttons/links/icons, forms and error messages, ARIA and accessible names, keyboard and focus, dialogs and live regions, color and contrast, motion, and clear UX copy. Use it for any UI work (components, pages, landing pages, forms, modals), AI-generated interfaces, accessibility audits, and PR reviews (accesibilidad, a11y, revisión de accesibilidad, lector de pantalla, contraste, aria-label).
---

# Accessibility Standards (Code Base)

Opinionated web accessibility standards distilled from [Code Base](https://codebase.elmerjacobo.dev/accesibilidad/), based on **WCAG 2.2 level AA**. Reply in the same language as the user.

AI-generated interfaces usually look good and fail the basics. Apply these rules **while generating UI**, not only when reviewing it.

## First check — Inspect the target repo

Before writing UI or reporting findings, look at the repo:

- **Platform:** these rules target the **web**. For native mobile (Flutter, React Native, SwiftUI, Kotlin), apply only the platform-independent principles (accessible names, tap targets, contrast, text scaling, no color-only signals, clear copy) and say that platform-specific guidance is outside this skill.
- **Component library:** if the repo uses accessible primitives (Radix, Base UI, React Aria, shadcn/ui, native `<dialog>`), reuse them instead of hand-rolling widgets; never replace them with `div` + ARIA.
- **Tooling:** check for `eslint-plugin-jsx-a11y`, axe, Lighthouse, or Testing Library. Reuse what exists; propose `jsx-a11y` only when none is installed.
- **Conformance target:** assume WCAG 2.2 AA unless the project states another level (AAA as a whole is not a sensible default).

## Rules source

1. Read `references/index.md` (next to this file): it lists every topic with a one-line description. Then open only the `references/rules/<topic>.md` files that match the code you are touching. Do not load every topic unless the user asks for a full audit.
2. If the user explicitly asks for the latest published version or the local file is missing, fetch `https://codebase.elmerjacobo.dev/rules/accesibilidad.md` (every topic in one file).

## Blocking rules (never ship)

- **Native elements and accessible names:** actions use `<button>`, navigation uses `<a href>`; never `div`/`span` with `onClick`, `role="button"`, or fake headings. Every interactive control has an accessible name: icon-only buttons and links get `aria-label` (icon `aria-hidden="true"`); no empty links or buttons. The accessible name must contain the visible text exactly; controls with different effects in the same view must not share a name.
- **Keyboard and focus:** everything is reachable and operable with the keyboard, in DOM order, with no keyboard traps. Never remove `outline` without a replacement indicator of at least 3:1 contrast (style `:focus-visible`). Never use positive `tabindex`, `tabindex="0"` on non-interactive elements, or `aria-hidden` / `role="presentation"` on focusable elements.
- **Forms:** every control has a visible `<label for>` (or `useId` association in React), never `placeholder` alone. Errors are text next to the field, linked with `aria-describedby`; `aria-invalid="true"` only when an error message exists. After a failed submit, move focus to an error summary or the first invalid field and do not clear what the user typed. Use correct `autocomplete` and never block paste. Always validate on the server too.
- **Images and media:** every `<img>` has `alt` (empty `alt=""` when decorative); informative SVGs have `role="img"` plus a name, decorative ones `aria-hidden="true"`; video has captions and a text alternative; never put essential text inside images.
- **Color and contrast:** text at least 4.5:1 (3:1 for large text), UI component boundaries, states and meaningful icons at least 3:1, including `placeholder`, hover, focus and disabled states that convey information. Color is never the only signal. Never disable zoom (`user-scalable=no`, `maximum-scale=1`).
- **Document structure:** `lang` on `<html>`, a unique and descriptive `<title>` per page (updated on SPA navigation), one `<main>`, landmarks, one `<h1>` and headings in order, a skip link before repeated navigation, no tables for layout.
- **Dynamic content and motion:** modals use `<dialog>` + `showModal()` (or `role="dialog"` + focus management + `inert` on the background), have an accessible name, close with Esc, and return focus to the trigger. Announce status changes with `role="status"` (polite) or `role="alert"` (only for critical issues), in regions that already exist in the DOM. Anything that moves on its own for more than 5 seconds needs a pause control; honor `prefers-reduced-motion`; nothing flashes more than three times per second.

## Day-to-day conventions (preferred defaults)

- **HTML before ARIA:** use ARIA only when no native element expresses the behavior; "no ARIA is better than bad ARIA"; prefer `aria-labelledby` when visible text exists, `aria-label` when it does not; do not add redundant roles (`<nav role="navigation">`) or include the role in the name.
- **Targets:** at least 24×24 CSS px (WCAG 2.5.8), sized with `min-block-size`/padding, and larger (about 44–48 px) for `pointer: coarse`.
- **WCAG 2.2 additions:** focused elements must not be hidden by sticky headers or banners; provide a non-drag alternative to drag interactions; do not ask for the same data twice in one flow; do not rely on memorizing, transcribing, or puzzles for authentication.
- **Clear UX copy:** buttons say the consequence ("Eliminar factura", not "Aceptar"); errors say what happened and how to fix it; empty, loading and success states are designed; destructive or financial actions confirm or allow undo; no jargon, no artificial time pressure.
- **Preferences:** support light/dark (`prefers-color-scheme`), `prefers-contrast` and `forced-colors` where relevant; do not rely on shadows or background images alone to convey borders or states.
- **Reuse over reinvent:** in React, use `useId` for label/description ids and `htmlFor`; keep dialogs, tabs and menus on the project's accessible primitives.

## Recommendations (optional, never blocking)

- Add `eslint-plugin-jsx-a11y` and axe checks in CI, but do not treat a perfect score as proof of accessibility.
- Test each new flow with keyboard only, 200 % zoom (and 320 px width), and one real screen reader pair (NVDA + Firefox, VoiceOver + Safari, TalkBack + Chrome).
- Include accessibility in acceptance criteria ("completable with keyboard only", "errors announced").
- Query by role and label in tests (`getByRole`, `getByLabelText`); a control that cannot be found that way is usually inaccessible.

## Pragmatic scope

- Apply full rigor to production UI. In throwaway prototypes and internal demos, report issues briefly but do not block.
- Respect the repo's design system and conventions, and stay within the touched diff; never restyle or refactor untouched screens without asking. When a rule conflicts with a brand color, propose the nearest compliant value instead of silently ignoring the rule.

## Mode 1 — Generating or writing UI

Apply every **Blocking rule** and **Day-to-day convention** proactively while generating components, pages and landing pages. Before delivering, run through the checklist mentally: names on every control, focus visible, labels, contrast, alt, heading order, keyboard flow. When a design choice would break a rule (low-contrast gray text, icon-only button), pick the accessible alternative and mention it in one line.

## Mode 2 — Reviewing or auditing UI

When asked to review a diff, PR, file, or screen:

1. Read `references/index.md`, open the topics relevant to the touched code, and run through their `Checklist de revisión` items.
2. Inspect the actual code (`git diff` or target files) before reporting anything; do not guess contrast or focus behavior from class names alone when real values or a running page are available.
3. Report **only concrete findings**, grouped into three tiers:
   - **Blocking** (a user cannot perceive, reach, operate, or understand something: missing names, keyboard traps, no focus indicator, unlabeled fields, failing contrast, unannounced errors).
   - **Suggestion** (WCAG 2.2 additions, target sizes, ARIA hygiene, clearer copy).
   - **Recommendation** (optional tooling and testing practices).
4. For each finding, give `path/to/file.tsx:line`, the violated rule (with the WCAG criterion when it applies), why it matters to a real user, and the minimal fix. Add the matching `Referencia:` link from the topic file when useful for learning.
5. Skip praise and irrelevant checklist items. State plainly what could **not** be verified (for example "contrast not measured, no rendered page available") instead of passing it.
6. In review-only requests, report findings first without editing files unless asked to fix them.
