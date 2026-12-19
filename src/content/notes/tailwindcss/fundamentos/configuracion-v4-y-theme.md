---
title: Configuración v4 y @theme
description: Arquitectura CSS-first de Tailwind v4, @import tailwindcss, @theme vs @theme inline y @custom-variant.
level: intermedio
tags: [tailwind-v4, theme, tokens, custom-variant, css-first]
updatedOn: 2026-12-18
order: 2
---

## Qué es

En **Tailwind CSS v4**, `tailwind.config.js` desaparece como requisito: toda la configuración vive en tu hoja CSS mediante `@import "tailwindcss";` y el bloque **`@theme`**. Cada variable que declaras dentro de `@theme` genera automáticamente tanto una **Custom Property** en `:root` como sus **clases de utilidad** correspondientes (`bg-*`, `text-*`, `font-*`, `rounded-*`).

## Cómo funciona

Tailwind v4 mapea el prefijo de cada variable en `@theme` a una familia de utilidades (`--color-*`, `--font-*`, `--radius-*`, `--spacing-*`, `--breakpoint-*`):

```mermaid
flowchart TD
  T["@theme { --color-surface: ... }"] --> G{"¿Cómo se define el valor?"}
  G -- "Valor directo en @theme" --> V["Genera var(--color-surface)<br/>+ bg-surface / text-surface"]:::ok
  G -- "Referencia otra CSS var que cambia con el tema" --> I["Usar @theme inline<br/>para no congelar la referencia"]:::info
  G -- "tailwind.config.js sin necesidad en v4" --> E["Configuración legacy redundante"]:::err
```

## Uso correcto

Integrar un sistema de tokens semánticos con soporte de tema claro/oscuro en Tailwind v4 usando `@theme inline`:

```css
@import 'tailwindcss';

/* Switch dark: variant to attribute-based theme instead of prefers-color-scheme */
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));

:root {
	--surface: oklch(0.99 0.003 95);
	--surface-raised: oklch(0.96 0.005 95);
	--foreground: oklch(0.15 0.005 95);
	--border: oklch(0.88 0.005 95);
}

[data-theme='dark'] {
	--surface: oklch(0.14 0.004 95);
	--surface-raised: oklch(0.19 0.005 95);
	--foreground: oklch(0.95 0.01 95);
	--border: oklch(0.28 0.005 95);
}

@theme inline {
	--color-surface: var(--surface);
	--color-surface-raised: var(--surface-raised);
	--color-foreground: var(--foreground);
	--color-border: var(--border);
	--font-sans: 'Geist', system-ui, sans-serif;
	--font-mono: 'Geist Mono', ui-monospace, monospace;
}
```

Ahora tus componentes usan `bg-surface text-foreground border-border` y cambian de tema automáticamente sin repetir `dark:*` en cada elemento.

## Ejemplo real

Instalar Tailwind v4 en Vite / Astro usando el plugin oficial `@tailwindcss/vite` (sin PostCSS extra ni `autoprefixer` manual):

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [tailwindcss()],
});
```

Y si quieres restringir la paleta de colores únicamente a los tokens de tu sistema de diseño, resetea el namespace antes de definir los tuyos:

```css
@theme {
	--color-*: initial;
	--color-bg: #0a0a09;
	--color-fg: #f3f1ea;
	--color-accent: #e7e5dd;
}
```

## Buenas prácticas

- Comprueba `package.json` antes de configurar: en **Tailwind v4** usa `@import "tailwindcss";`, `@theme`, `@custom-variant` y `@tailwindcss/vite` (o `@tailwindcss/postcss`); reserva `tailwind.config.*` y `@tailwind base/components/utilities` solo para proyectos que sigan en **v3**.
- Usa `@theme inline` cuando un token de Tailwind apunte a una CSS variable que cambia según el tema (`:root` vs `[data-theme="dark"]` o `.dark`): evita que el valor quede resuelto de forma estática.
- Define tus **tokens semánticos** (`--color-surface`, `--color-foreground`, `--color-muted`, `--color-danger`) en `@theme` para no esparcir valores arbitrarios (`bg-[#141413]`) por los componentes.
- Personaliza estilos globales de etiquetas (`html`, `body`, `h1`) siempre dentro de `@layer base { ... }`, nunca fuera de capa (en v4 el CSS sin capa pisa todas las utilidades).

## Errores comunes

```css
/* Bad: unlayered reset in Tailwind v4 overrides p-4, m-2 and every utility class */
* {
	margin: 0;
	padding: 0;
}

/* Good: Tailwind v4 already includes Preflight; custom base rules must live in @layer base */
@layer base {
	body {
		background-color: var(--color-surface);
		color: var(--color-foreground);
	}
}
```

```css
/* Bad: mixing Tailwind v3 directives into a Tailwind v4 stylesheet */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Good: single v4 import */
@import 'tailwindcss';
```

## Seguridad y rendimiento

- En Tailwind v4, `@tailwindcss/vite` compila mucho más rápido que el pipeline clásico de PostCSS y ya incluye transformación de sintaxis moderna (nesting, prefijos de navegador, `oklch` fallbacks) sin plugins adicionales.
- Evita usar `@import` de hojas CSS gigantes externas sin envolverlas en una capa si no controlas su especificidad.

## Al revisar código de IA

- [ ] ¿La IA generó `tailwind.config.js` y `@tailwind base/components/utilities` en un proyecto con Tailwind v4?
- [ ] ¿Escribió resets globales (`* { margin: 0; padding: 0; }`) fuera de `@layer base`, rompiendo `p-*` y `m-*` en v4?
- [ ] ¿Referenció variables dinámicas de tema dentro de `@theme` sin `inline`, provocando que el cambio de tema no actualice el color?
- [ ] ¿Esparce colores hex arbitrarios (`bg-[#1a1a1a]`) en lugar de definir tokens semánticos en `@theme`?

## Referencias

- [Tailwind CSS v4: Theme variables (@theme)](https://tailwindcss.com/docs/theme)
- [Tailwind CSS v4: Upgrade guide](https://tailwindcss.com/docs/upgrade-guide)
