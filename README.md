# Code Base

Base de conocimiento técnico personal para desarrolladores.

> La IA escribe código. Tú debes entenderlo.

Construido con [Astro](https://astro.build) (sin frameworks de UI). Contenido en español; código en inglés.

## Comandos

| Comando        | Acción                                            |
| -------------- | ------------------------------------------------- |
| `pnpm install` | Instala dependencias                              |
| `pnpm dev`     | Servidor local en `localhost:4321` (sin búsqueda) |
| `pnpm check`   | Valida tipos y frontmatter de las notas           |
| `pnpm build`   | Build estático en `dist/` + índice de búsqueda    |
| `pnpm preview` | Sirve el build localmente (con búsqueda)          |
| `pnpm format`  | Formatea con Prettier                             |

## Arquitectura

```
src/
  config/              # Single source of truth for site settings
    site.ts            # title, description, tagline, language
    sidebar.ts         # sidebar sections (label, icon, description, groups)
    icons.ts           # icon size and stroke defaults
    content.ts         # allowed note levels
  content/
    schemas/note.ts    # frontmatter schema for notes (Zod)
    notes/             # Markdown content only, no logic
  content.config.ts    # "notes" collection (glob loader + schema)
  lib/
    notes.ts           # load, sort and link notes
    navigation.ts      # sidebar tree, breadcrumbs, previous/next links
    shiki-transformers.ts # highlight // Bad and // Good lines
    toc.ts             # headings shown in "En esta página"
  layouts/
    BaseLayout.astro   # <html>, <head>, theme init, global styles
    NoteLayout.astro   # header + sidebar + note + table of contents
  components/          # Header, LocalNav (mobile bar), Sidebar (drawer < 60rem), Search, TocList...
  pages/
    index.astro        # home
    [...slug].astro    # one page per note
    404.astro
  styles/              # global.css (tokens, prose) + fonts.css (@font-face)
  fonts/               # Geist Pixel (UI and text) + Geist Mono (code), OFL
templates/note.md      # template for new notes
```

Flujo de datos: `notes/*.md` → colección `notes` (validada con `schemas/note.ts`) → `lib/navigation.ts` arma el sidebar desde `config/sidebar.ts` → `[...slug].astro` renderiza cada nota con `NoteLayout`.

- **Búsqueda**: [Pagefind](https://pagefind.app) indexa `dist/` tras el build (solo contenido dentro de `data-pagefind-body`).
- **Diagramas**: bloques ` ```mermaid ` renderizados por `astro-mermaid`.
- **Código**: Shiki con temas `github-light` / `vesper`. Las líneas `// Bad` y `// Good` se resaltan en rojo/verde.
- **Iconos**: [Lucide](https://lucide.dev) (`@lucide/astro`) a través de `components/Icon.astro`.
- **Diseño**: sistema de diseño propio documentado en `DESIGN.md` y tokens en `styles/global.css` (obsidiana + hueso, oscuro por defecto, colores de estado `success`, `danger`, `warning`, `info`).

## SEO y motores de IA

Todo se genera en el build a partir de `src/config/site.ts` y `src/config/seo.ts`:

- **Meta y Open Graph**: `components/SeoHead.astro` (canonical, OG, Twitter, `theme-color`, `noindex` en la 404).
- **Imágenes OG**: una PNG 1200×630 por nota en `/og/<nota>.png`, generada con Satori + resvg (`lib/og-image.ts`) con las mismas fuentes y paleta del sitio.
- **Datos estructurados**: JSON-LD `WebSite` en la portada; `TechArticle` + `BreadcrumbList` en cada nota (`lib/seo.ts`).
- **Indexación**: `sitemap-index.xml` (`@astrojs/sitemap`) y `robots.txt`, que permite de forma explícita los crawlers de IA.
- **Motores de IA**: `llms.txt` (índice en orden de lectura) y `llms-full.txt` (todas las notas en Markdown), según [llmstxt.org](https://llmstxt.org).
- **Iconos**: `public/icon.svg` es la fuente única; `/icons/{180,192,512}.png` y `site.webmanifest` se generan a partir de ella.

## Añadir contenido

- **Nota nueva**: copia `templates/note.md` en la carpeta del tema.
- **Tema nuevo**: crea la carpeta en `src/content/notes/` y añade una entrada en `src/config/sidebar.ts`.

Guía completa: `src/content/notes/guia/como-escribir-una-nota.md`.

## Deploy

Vercel (`vercel.json`): build `pnpm build`, output `dist/`, barra final en las URLs y caché inmutable para `/_astro/*`. Dominio: `codebase.elmerjacobo.dev`.
