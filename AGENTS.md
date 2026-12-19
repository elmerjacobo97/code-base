## Project

Personal technical knowledge base built with plain Astro (no Starlight, no UI framework). Content in Spanish; code, identifiers and comments in English.

## Conventions

- Site settings live in `src/config/`; never hardcode them in components or `astro.config.mjs`.
- Every note follows `templates/note.md` and must pass `src/content/schemas/note.ts`.
- New topic folder → add one entry in `src/config/sidebar.ts`.
- Logic goes in `src/lib/`, markup in `src/components/` and `src/layouts/`, design tokens in `src/styles/global.css`.
- Import with the `@/` alias (maps to `src/`), except in `astro.config.mjs`.
- Design system is documented in `DESIGN.md` (obsidian + bone, dark by default, concentric radii `--radius-md/lg/xl/2xl`, status tokens `--color-success/danger/warning/info`).
- Components use semantic tokens (`--color-*`), never raw scales (`--ink-*`, `--bone-*`).
- Icons: Lucide via `@lucide/astro`, imported per icon (`@lucide/astro/icons/<name>`) and rendered through `src/components/Icon.astro` (stroke 1.75). No emoji or Unicode symbols as icons.
- Fonts: Geist Pixel for all text and diagrams, Geist Mono for code.
- Code examples: start comment lines with `// Bad` or `// Good`; `src/lib/shiki-transformers.ts` highlights them in red/green.
- Diagrams: ```mermaid code blocks (rendered client-side by `astro-mermaid`, which re-renders on `astro:after-swap`).
- Layout follows the Vue docs pattern: 20rem sidebar; below 60rem it becomes a drawer opened from `LocalNav` (Menú + "En esta página"); the TOC aside shows from 80rem.
- Navigation uses `<ClientRouter />` (no full reloads). Bundled `<script>`s run once: attach listeners with event delegation on `document` or inside `astro:page-load`. The sidebar is `transition:persist`; its scroll is saved/restored around swaps (browsers without `moveBefore()` reset it) and its active link is synced client-side. Do not persist the Pagefind search components (they break when moved).

- SEO lives in `SeoHead.astro` + `src/lib/seo.ts`; site URL and author in `src/config/site.ts`. New page types must pass `title`, `description` and, if relevant, `jsonLd` / `ogImage` to `BaseLayout`.
- Generated files (`/og/*.png`, `/icons/*.png`, `robots.txt`, `llms.txt`, `llms-full.txt`, `rules/<section>.md`, `site.webmanifest`) are endpoints in `src/pages/`; never commit them to `public/`.
- Agent skills live in `skills/<name>/SKILL.md` (installable via `npx skills@latest add elmerjacobo97/code-base`). Distilled `references/rules.md` files and `/rules/<section>.md` endpoints are configured in `src/config/skills.ts` and built from notes via `src/lib/rules.ts` (`pnpm skills:sync` / `pnpm skills:check`).

## Development

```
pnpm dev        # dev server (search only works after build)
pnpm check        # types + frontmatter
pnpm skills:sync  # regenerate skills/*/references/rules.md from notes
pnpm skills:check # verify skill rules are in sync with notes
pnpm build        # static build + Pagefind index
pnpm preview    # serve the build
pnpm format     # Prettier
```

## Git

```
Git workflow: direct
Git host: github
Base branch: main
```
