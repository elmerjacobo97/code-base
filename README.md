# Eskala Book

Base de conocimiento técnico para desarrolladores, parte de [Eskala](https://eskala.dev), por Elmer Jacobo.

> La IA escribe código. Tú debes entenderlo.

Construido con [Astro](https://astro.build) (sin frameworks de UI). Contenido en español; código en inglés.

## Comandos

| Comando             | Acción                                                  |
| ------------------- | ------------------------------------------------------- |
| `pnpm install`      | Instala dependencias                                    |
| `pnpm dev`          | Servidor local en `localhost:4321` (sin búsqueda)       |
| `pnpm check`        | Valida tipos y frontmatter de las notas                 |
| `pnpm skills:sync`  | Regenera `skills/*/references/` desde las notas |
| `pnpm skills:check` | Verifica que las reglas de las skills estén al día      |
| `pnpm links:check`  | Busca enlaces internos rotos en `dist/` (tras el build) |
| `pnpm build`        | Build estático en `dist/` + índice de búsqueda          |
| `pnpm preview`      | Sirve el build localmente (con búsqueda)                |
| `pnpm format`       | Formatea con Biome                                      |
| `pnpm lint`         | Lintea con Biome (Astro + Tailwind)                     |
| `pnpm lint:fix`     | Formatea, lintea y ordena clases Tailwind con Biome     |

## Skills para agentes

Las reglas prácticas de cada sección (buenas prácticas, seguridad/rendimiento y checklists de revisión) se destilan automáticamente desde las notas para que agentes como Claude Code, Codex, OpenCode o Cursor apliquen el mismo criterio al escribir y revisar código sin cargar las explicaciones pedagógicas del manual.

```bash
npx skills@latest add elmerjacobo97/eskala-book
```

| Skill                | Alcance                                                           | Reglas web                |
| -------------------- | ----------------------------------------------------------------- | ------------------------- |
| `book-javascript`    | Runtime JS/Web en `.js`/`.mjs` y lógica runtime de `.ts`/`.tsx`   | `/rules/javascript.md`    |
| `book-typescript`    | Escritura y auditoría de `.ts`/`.tsx`, `.d.ts` y `tsconfig.json`  | `/rules/typescript.md`    |
| `book-css`           | CSS moderno: layout, `@layer`, tokens, rendimiento y WCAG         | `/rules/css.md`           |
| `book-tailwind`      | Tailwind CSS v4 (y v3): `@theme`, scanner, `cn()` y accesibilidad | `/rules/tailwindcss.md`   |
| `book-react`         | React 19: Efectos, Compiler, Actions y Server Functions           | `/rules/react.md`         |
| `book-nextjs`        | Next.js 16: Cache Components, Server Actions, seguridad y Proxy   | `/rules/nextjs.md`        |
| `book-accessibility` | Accesibilidad web (WCAG 2.2 AA): HTML, ARIA, teclado, formularios | `/rules/accesibilidad.md` |
| `book-laravel`       | Laravel (PHP): Eloquent, Policies, Form Requests, colas y tests   | `/rules/laravel.md`       |
| `book-postgres`      | PostgreSQL: modelado, índices, EXPLAIN, locks, migraciones y RLS  | `/rules/postgresql.md`    |
| `book-git`           | Git: commits, rebase, conflictos, rescate, worktrees y secretos   | `/rules/git.md`           |
| `book-engineering`   | Arquitectura, código limpio, APIs HTTP, seguridad, caché y SEO    | `/rules/conceptos.md`     |

Cada skill funciona offline: `references/index.md` lista los temas y `references/rules/<tema>.md` contiene las reglas de cada uno, para que el agente abra solo los que necesita. El sitio publica todas las reglas de una sección en un solo archivo en `/rules/<sección>.md`. Al editar notas, ejecuta `pnpm skills:sync` para mantener ambos sincronizados.

## Arquitectura

```
src/
  config/              # Single source of truth for site settings
    site.ts            # title, description, tagline, language
    sidebar.ts         # sidebar sections (label, icon, description, groups)
    icons.ts           # icon size and stroke defaults
    content.ts         # allowed note levels
    skills.ts          # sections distilled into agent skills and /rules/*.md
  content/
    schemas/note.ts    # frontmatter schema for notes (Zod)
    notes/             # Markdown content only, no logic
  content.config.ts    # "notes" collection (glob loader + schema)
  lib/
    notes.ts           # load, sort and link notes
    navigation.ts      # sidebar tree, breadcrumbs, previous/next links
    rules.ts           # distill actionable rules/checklists for agents
    shiki-transformers.ts # highlight // Bad and // Good lines
    toc.ts             # headings shown in "En esta página"
  layouts/
    BaseLayout.astro   # <html>, <head>, theme init, global styles
    NoteLayout.astro   # header + sidebar + note + table of contents
  components/          # Header, LocalNav (mobile bar), Sidebar (drawer < lg), Search, TocList...
  pages/
    index.astro        # home
    [...slug].astro    # one page per note
    rules/[section].md.ts # distilled rules endpoint for agents
    404.astro
  styles/              # global.css (tokens, prose) + fonts.css (@font-face)
  fonts/               # Geist Pixel, Sans & Mono (self-hosted, SIL OFL 1.1)
skills/                # installable agent skills (npx skills@latest add ...)
scripts/check-links.ts # finds broken internal links in dist/
scripts/sync-skills.ts # regenerates skills/*/references/ from notes
templates/note.md      # template for new notes
```

Flujo de datos: `notes/*.md` → colección `notes` (validada con `schemas/note.ts`) → `lib/navigation.ts` arma el sidebar desde `config/sidebar.ts` → `[...slug].astro` renderiza cada nota con `NoteLayout`.

- **Búsqueda**: [Pagefind](https://pagefind.app) indexa `dist/` tras el build (solo contenido dentro de `data-pagefind-body`).
- **Diagramas**: bloques ` ```mermaid ` renderizados por `astro-mermaid`.
- **Código**: Shiki con temas `github-light` / `vesper`. Las líneas `// Bad` y `// Good` se resaltan en rojo/verde.
- **Iconos**: [Lucide](https://lucide.dev) (`@lucide/astro`) a través de `components/Icon.astro`.
- **Diseño**: Tailwind CSS v4 (`@tailwindcss/vite`) sobre el sistema de diseño documentado en `DESIGN.md` y tokens en `styles/global.css` (paleta Almagre de Eskala, oscuro por defecto, colores de estado `success`, `danger`, `warning`, `info`).

## SEO y motores de IA

Todo se genera en el build a partir de `src/config/site.ts` y `src/config/seo.ts`:

- **Meta y Open Graph**: `components/SeoHead.astro` (canonical, OG, Twitter, `theme-color`, `noindex` en la 404).
- **Imágenes OG**: una PNG 1200×630 por nota en `/og/<nota>.png`, generada con Satori + resvg (`lib/og-image.ts`) con las mismas fuentes y paleta del sitio.
- **Datos estructurados**: JSON-LD `WebSite` en la portada; `TechArticle` + `BreadcrumbList` en cada nota (`lib/seo.ts`).
- **Indexación**: `sitemap-index.xml` (`@astrojs/sitemap`) y `robots.txt`, que permite de forma explícita los crawlers de IA.
- **Motores de IA**: `llms.txt` (índice en orden de lectura), `llms-full.txt` (todas las notas en Markdown) y `/rules/<sección>.md` (reglas destiladas para agentes), según [llmstxt.org](https://llmstxt.org).
- **Iconos**: `public/icon.svg` es la fuente única; `/icons/{180,192,512}.png` y `site.webmanifest` se generan a partir de ella.

## Añadir contenido

- **Nota nueva**: copia `templates/note.md` en la carpeta del tema.
- **Tema nuevo**: crea la carpeta en `src/content/notes/` y añade una entrada en `src/config/sidebar.ts`.

Guía completa: `src/content/notes/guia/como-escribir-una-nota.md`.

## Deploy

Vercel (`vercel.json`): build `pnpm build`, output `dist/`, barra final en las URLs y caché inmutable para `/_astro/*`. Dominio: `book.eskala.dev`.

## Licencia

[MIT](LICENSE). Las fuentes Geist (Pixel, Sans y Mono) conservan su licencia SIL OFL 1.1 (`src/fonts/*/OFL.txt`).
