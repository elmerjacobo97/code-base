## Project

Personal technical knowledge base built with plain Astro (no Starlight, no UI framework). Content in Spanish; code, identifiers and comments in English.

## Conventions

- Site settings live in `src/config/`; never hardcode them in components or `astro.config.mjs`.
- Every note follows `templates/note.md` and must pass `src/content/schemas/note.ts`.
- New topic folder → add one entry in `src/config/sidebar.ts`.
- Logic goes in `src/lib/`, markup in `src/components/` and `src/layouts/`, design tokens in `src/styles/global.css`.
- Import with the `@/` alias (maps to `src/`), except in `astro.config.mjs`.
- Design system is documented in `DESIGN.md` (Eskala "Almagre" palette, dark by default, concentric radii `--radius-md/lg/xl/2xl`, status tokens `--color-success/danger/warning/info`), styled with Tailwind CSS v4 (`@tailwindcss/vite`) and `@theme static` in `src/styles/global.css`.
- Components use Tailwind semantic utilities (`bg-canvas`, `bg-surface`, `text-foreground`, `text-secondary`, `text-muted`, `border-rule`, `text-accent`, etc.) instead of component `<style>` blocks or raw scales (`--ink-*`, `--almagre-*`). Native CSS in `src/styles/global.css` is reserved strictly for `@font-face`, theme tokens, minimal `@layer base`, `@utility` (`scrollbar-thin`), Markdown `.prose`, Shiki, and Mermaid.
- Icons: Lucide via `@lucide/astro`, imported per icon (`@lucide/astro/icons/<name>`) and rendered through `src/components/Icon.astro` (stroke 1.75). No emoji or Unicode symbols as icons. Technology/brand logos (sidebar sections) come from `simple-icons` (named imports like `siReact`) through the same `Icon.astro`; they are painted in their official color (`brandColors` in `src/config/icons.ts`).
- Fonts: three self-hosted Geist typefaces (`src/styles/fonts.css`): Geist Pixel Square (`--font-pixel`, weight 500 only, never synthesized bold) exclusively for titles `>= 24px` (`display`, `h1`, `h2`); Geist Sans (`--font-sans`, weights 400/500/600) for prose, small titles, UI, metadata (`tabular-nums` for dates/counts), and Mermaid diagrams; Geist Mono (`--font-mono`) only for code, commands, keys, IDs, and paths people type or copy.
- Code examples: start comment lines with `// Bad` or `// Good`; `src/lib/shiki-transformers.ts` highlights them in red/green.
- Diagrams: ```mermaid code blocks (rendered client-side by `astro-mermaid`, which re-renders on `astro:after-swap`).
- Layout follows the Vue docs pattern with standard Tailwind breakpoints: 20rem sidebar; below `lg` (`64rem`) it becomes a drawer opened from `LocalNav` (Menú + "En esta página"); the TOC aside shows from `xl` (`80rem`).
- "Notas relacionadas" is computed at build time from text similarity (`src/lib/related-notes.ts`, tuned in `relatedNotes` in `src/config/content.ts`); never list related notes by hand.
- Internal links inside notes end with `/` (`[x](/react/rendimiento/memoizacion-y-compiler/)`): `trailingSlash: 'always'` makes slashless paths 404 in dev.
- Navigation uses `<ClientRouter />` (no full reloads). Bundled `<script>`s run once: attach listeners with event delegation on `document` or inside `astro:page-load`. The sidebar is `transition:persist`; its scroll is saved/restored around swaps (browsers without `moveBefore()` reset it) and its active link is synced client-side. Do not persist the Pagefind search components (they break when moved).

- SEO lives in `SeoHead.astro` + `src/lib/seo.ts`; site URL and author in `src/config/site.ts`. New page types must pass `title`, `description` and, if relevant, `jsonLd` / `ogImage` to `BaseLayout`.
- Generated files (`/og/*.png`, `/icons/*.png`, `robots.txt`, `llms.txt`, `llms-full.txt`, `rules/<section>.md`, `site.webmanifest`) are endpoints in `src/pages/`; never commit them to `public/`.
- Agent skills live in `skills/<name>/SKILL.md` (installable via `npx skills@latest add elmerjacobo97/eskala-book`). Each skill ships `references/index.md` (topic list) plus one `references/rules/<topic>.md` per note, so agents open only what they need; note file names must be unique within a section. These generated files and the all-in-one `/rules/<section>.md` endpoints are configured in `src/config/skills.ts` and built from notes via `src/lib/rules.ts` (`pnpm skills:sync` / `pnpm skills:check`).

## Development

CI (`.github/workflows/ci.yml`) runs format, lint, types, skill sync, build and link checks on every push to `main` and on pull requests.

```
pnpm dev        # dev server (search only works after build)
pnpm check        # types + frontmatter
pnpm skills:sync  # regenerate skills/*/references/ from notes
pnpm skills:check # verify skill rules are in sync with notes
pnpm build        # static build + Pagefind index
pnpm links:check  # verify internal links in dist/ (run after build)
pnpm preview    # serve the build
pnpm format       # Biome formatter
pnpm lint         # Biome linter (Astro + Tailwind rules)
pnpm lint:fix     # Biome check --write (format + lint + Tailwind class sort)
```

## Git

```
Git workflow: direct
Git host: github
Base branch: main
```
