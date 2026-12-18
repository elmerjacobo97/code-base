---
title: Cómo escribir una nota
description: Pasos para añadir una nota nueva o una sección nueva al manual.
order: 2
---

## Añadir una nota

1. Copia `templates/note.md` en la carpeta del tema, por ejemplo `src/content/notes/javascript/fundamentos/hoisting.md`.
2. Rellena el frontmatter: `title`, `description`, `level`, `tags`, `updatedOn` y `order`.
3. Escribe cada sección. Si una no aplica, bórrala en lugar de dejarla vacía.
4. Ejecuta `pnpm check` y `pnpm build`: el build falla si el frontmatter no es válido.

El sidebar se genera solo a partir de las carpetas. Una subcarpeta solo aparece si está declarada en `groups` de `src/config/sidebar.ts`.

## Añadir una sección nueva

1. Crea la carpeta, por ejemplo `src/content/notes/react/`, con un `index.md`.
2. Añade una entrada en `src/config/sidebar.ts`:

```ts
{ label: 'React', directory: 'react' },
// with subfolders as nested groups:
{ label: 'React', directory: 'react', groups: [['Hooks', 'hooks']] },
```

## Reglas de estilo

- Texto en español; código, identificadores y comentarios en inglés.
- Ejemplos cortos y ejecutables. Mejor dos ejemplos pequeños que uno largo.
- Explica el **por qué**, no solo el **qué**.
- Enlaza a la documentación oficial (MDN, TypeScript Handbook) en lugar de copiarla.
- Actualiza `updatedOn` cuando revises una nota.

## Diagramas

Usa bloques ` ```mermaid `. Se renderizan con el tema claro u oscuro automáticamente.
