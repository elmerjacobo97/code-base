---
title: Componentes vs @apply y @utility
description: Cuándo extraer componentes reales en lugar de usar @apply, cómo definir utilidades propias con @utility en v4 y mantener el marcado legible.
level: intermedio
tags: [tailwind, apply, utility, componentes, mantenibilidad]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Una de las dudas más frecuentes al usar Tailwind es qué hacer cuando repites la misma lista de clases en varios sitios. La respuesta casi siempre es **extraer un componente** (Astro, React, Vue, Blade), no envolver todas las utilidades dentro de `@apply`. Para utilidades CSS reutilizables reales, Tailwind v4 introduce **`@utility`**.

## Cómo funciona

```mermaid
flowchart TD
  R["Repites 8 clases en varios sitios"] --> Q{"¿Controlas el HTML<br/>con componentes?"}
  Q -- "Sí (Astro, React, Vue, Blade)" --> C["Extrae un componente<br/>&lt;Button /&gt;, &lt;Card /&gt;, &lt;Badge /&gt;"]:::ok
  Q -- "No (HTML de Markdown/CMS o librería externa)" --> A["CSS en @layer components o @tailwindcss/typography"]:::info
  Q -- "Necesitas una utilidad nueva con hover:/md:" --> U["Define @utility en CSS (v4)"]:::ok
  Q -- "Envuelves cada componente con @apply" --> ERR["Pierdes co-localización e inflas el CSS"]:::err
```

## Uso correcto

Crear una utilidad personalizada en Tailwind v4 con `@utility` — automáticamente soporta variantes como `hover:`, `md:` o `focus-visible:`:

```css
@utility scrollbar-none {
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}
}
```

Y para contenido generado desde Markdown/CMS donde no puedes poner clases en cada `<p>` o `<h2>`, usa `@layer components` con CSS limpio (o `@tailwindcss/typography`):

```css
@layer components {
	.prose h2 {
		margin-top: 2.5rem;
		font-size: 1.25rem;
		font-weight: 600;
		text-wrap: balance;
	}
}
```

## Ejemplo real

En lugar de crear `.btn-primary` en CSS con `@apply`, encapsula la lógica, accesibilidad y estilos juntos en un componente reutilizable:

```tsx
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'ghost';
};

const variants = {
	primary: 'bg-foreground text-surface hover:opacity-90',
	ghost: 'bg-transparent text-foreground hover:bg-surface-raised',
} as const;

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
	return (
		<button
			type="button"
			className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 ${variants[variant]} ${className}`}
			{...props}
		/>
	);
}
```

## Buenas prácticas

- **Extrae componentes, no clases `@apply`**: un componente encapsula HTML semántico, props, accesibilidad y estilos en un solo archivo; `@apply` solo oculta las utilidades en otra hoja CSS y dificulta borrar estilos muertos.
- Reserva `@layer components` o `@apply` estrictamente para **HTML que no controlas** (prosa generada desde Markdown/CMS, widgets de terceros) o estilos globales mínimos.
- Usa **`@utility`** (Tailwind v4) cuando necesites una utilidad CSS propia que además pueda combinarse con variantes (`md:scrollbar-none`, `hover:card-glow`).
- En frameworks con estilos _scoped_ (Vue `<style scoped>`, Svelte, Astro `<style>`), evita `@apply` si no has importado `@reference` explícitamente: en v4 cada bloque `<style>` se procesa aislado y `@apply` falla o duplica reglas si no se referencia el tema.

## Errores comunes

```css
/* Bad: recreating a traditional BEM stylesheet using @apply defeats the point of Tailwind */
.card {
	@apply flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm;
}
.card-title {
	@apply text-lg font-semibold text-zinc-100;
}
.card-body {
	@apply text-sm leading-relaxed text-zinc-400;
}

/* Good: create a <Card> component with semantic tokens and keep CSS free of @apply boilerplate */
```

```css
/* Bad: using @apply inside a scoped <style> block in v4 without @reference */
<style>
.badge {
	@apply rounded-md px-2 py-1; /* fails in Tailwind v4: unknown utility */
}
</style>

/* Good: put classes directly on the markup (or use @reference "../styles/global.css" only when unavoidable) */
```

## Seguridad y rendimiento

- Cada bloque `@apply` copia las declaraciones CSS dentro del nuevo selector; repetirlo en decenas de clases aumenta el tamaño del CSS final frente a reutilizar las mismas utilidades atómicas en el marcado.
- No uses `@import "tailwindcss";` dentro de múltiples archivos `<style>` de componentes: duplica toda la hoja base y multiplica el tiempo de build.

## Al revisar código de IA

- [ ] ¿La IA creó un archivo `components.css` lleno de `.btn`, `.card`, `.modal` usando `@apply` en vez de extraer componentes?
- [ ] ¿Usa `@apply` dentro de `<style>` de Astro/Vue/Svelte en Tailwind v4 sin `@reference` (o duplicando `@import "tailwindcss"`)?
- [ ] ¿Repite las mismas 15 clases en 6 sitios distintos del mismo archivo sin extraer un componente?
- [ ] ¿Escribe CSS manual para una utilidad reutilizable donde `@utility` en v4 daría soporte automático a variantes (`hover:`, `md:`)?

## Referencias

- [Tailwind CSS: Adding custom styles (@utility)](https://tailwindcss.com/docs/adding-custom-styles)
- [Tailwind CSS: Reusing styles](https://tailwindcss.com/docs/styling-with-utility-classes#managing-duplication)
