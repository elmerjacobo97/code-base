---
title: Utilidades, layout y responsive
description: Mobile-first, Container Queries nativas (@container / @md:), sintaxis v4, valores arbitrarios y trampas comunes de layout.
level: fundamento
tags: [tailwind, layout, responsive, container-queries, arbitrary-values]
updatedOn: 2026-12-18
order: 3
---

## Qué es

Las utilidades de Tailwind traducen directamente el modelo de layout de CSS moderno: `flex`, `grid`, `gap-*`, `min-w-0`, `size-*`, breakpoints mobile-first (`sm:`, `md:`, `lg:`) y **Container Queries nativas** (`@container`, `@md:`) incluidas de serie en v4 sin plugins.

## Cómo funciona

Cada prefijo responsive es un `min-width` (mobile-first): sin prefijo aplica a móvil y hacia arriba; `md:` aplica desde `48rem` en adelante. Para componentes reutilizables, el prefijo `@` consulta al ancestro `@container` más cercano en lugar de al viewport.

```mermaid
flowchart TD
  L["Diseño responsive en Tailwind"] --> T{"¿Depende de la pantalla<br/>o del espacio del padre?"}
  T -- "Estructura de página" --> VP["Breakpoints de viewport<br/>grid-cols-1 md:grid-cols-3"]:::info
  T -- "Tarjeta / widget reutilizable" --> CQ["Padre @container + hijo @md:flex-row"]:::ok
  T -- "Valores mágicos repetidos [347px]" --> ERR["Rompe consistencia → mover a @theme"]:::err
```

## Uso correcto

Layout de documentación con sidebar fijo y contenido principal protegido contra overflow (`minmax(0, 1fr)` / `min-w-0`) y tarjeta con Container Query nativa de v4:

```html
<div class="grid min-h-svh grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)]">
	<aside class="border-border border-r p-4">Menú</aside>

	<main class="min-w-0 p-6">
		<div class="@container">
			<article class="flex flex-col gap-4 @md:flex-row @md:items-center">
				<img src="/cover.webp" alt="" class="size-24 shrink-0 rounded-lg object-cover" />
				<div class="min-w-0 flex-1">
					<h2 class="truncate text-lg font-medium">Título largo que no rompe el layout</h2>
					<p class="text-muted text-sm">Se adapta al ancho de su contenedor.</p>
				</div>
			</article>
		</div>
	</main>
</div>
```

## Ejemplo real

Diferencias importantes de sintaxis en **Tailwind v4** respecto a v3 que conviene conocer al escribir o revisar código:

| Concepto             | Tailwind v3 (legacy)        | Tailwind v4 (actual)                                     |
| -------------------- | --------------------------- | -------------------------------------------------------- |
| Gradiente lineal     | `bg-gradient-to-r`          | `bg-linear-to-r`                                         |
| Variable CSS         | `bg-[var(--brand)]`         | `bg-(--brand)`                                           |
| Ancho + alto iguales | `w-10 h-10`                 | `size-10`                                                |
| Sombra más suave     | `shadow-sm`                 | `shadow-xs` (`shadow-sm` creció)                         |
| Radio más suave      | `rounded-sm`                | `rounded-xs`                                             |
| Borde por defecto    | `border` (usaba `gray-200`) | `border` usa `currentColor` (define color)               |
| Ring por defecto     | `ring` (3px azul)           | `ring` (1px `currentColor`, usa `ring-2` si quieres 2px) |

## Buenas prácticas

- Diseña siempre **mobile-first**: clases base para móvil y añade `sm:`, `md:`, `lg:` solo donde cambia el layout.
- Usa **`@container`** + `@sm:`/`@md:`/`@lg:` en tarjetas y widgets reutilizables que puedan aparecer tanto en un sidebar estrecho como en la zona principal.
- Usa `min-w-0` en hijos `flex-1` con `truncate` o `<pre>`, `shrink-0` en iconos/avatares y `min-h-svh` / `min-h-dvh` en lugar de `h-screen` (`100vh`) para pantallas móviles.
- Usa `size-10` en lugar de `w-10 h-10`, `gap-*` en lugar de `space-x-*`/`space-y-*` (que inyectan márgenes con selectores hermanos), y `overflow-x-clip` en ancestros de elementos `sticky`.
- Reserva los valores arbitrarios (`w-[347px]`, `bg-[#123456]`) para excepciones reales de un solo uso (como el track de un layout `lg:grid-cols-[18rem_minmax(0,1fr)]`); si un valor aparece dos o más veces, conviértelo en token de `@theme`.

## Errores comunes

```html
<!-- Bad: h-screen cuts off on mobile, w-8 h-8 is redundant, truncate without min-w-0 overflows -->
<section class="flex h-screen items-center">
	<img src="/avatar.png" alt="" class="h-8 w-8" />
	<p class="flex-1 truncate">usuario-con-correo-muy-largo@ejemplo.com</p>
</section>

<!-- Good: min-h-svh, size-8 + shrink-0, min-w-0 on the truncated flex item -->
<section class="flex min-h-svh items-center gap-3">
	<img src="/avatar.png" alt="" class="size-8 shrink-0 rounded-full" />
	<p class="min-w-0 flex-1 truncate">usuario-con-correo-muy-largo@ejemplo.com</p>
</section>
```

```html
<!-- Bad: overriding utility conflicts with !important prefix everywhere -->
<button class="bg-blue-500 !bg-red-500 !p-4">Guardar</button>

<!-- Good: resolve conflicts cleanly via component variants or tailwind-merge (cn) -->
<button class="bg-red-500 p-4">Guardar</button>
```

## Seguridad y rendimiento

- Evita repetir clases contradictorias en el mismo elemento (`p-4 p-6`, `block flex`): el resultado depende del orden en la hoja generada, no del orden en que las escribiste en `class`.
- No uses `!` (`bg-red-500!` en v4 o `!bg-red-500` en v3) para tapar conflictos de clases entre un componente padre y su hijo: usa `tailwind-merge`.

## Al revisar código de IA

- [ ] ¿Usa `h-screen` en layouts principales o modales en lugar de `min-h-svh` / `max-h-dvh`?
- [ ] ¿Combina `flex-1` + `truncate` sin `min-w-0`, o pone un icono sin `shrink-0`?
- [ ] ¿Abusa de valores arbitrarios repetidos (`bg-[#1a1a1a]`, `text-[13px]`, `rounded-[11px]`) en lugar de tokens o escala estándar?
- [ ] ¿Usa `bg-gradient-to-*` o `bg-[var(--x)]` en un proyecto Tailwind v4 donde existen `bg-linear-to-*` y `bg-(--x)`?
- [ ] ¿Usa `overflow-hidden` en un ancestro de un elemento `sticky` en lugar de `overflow-x-clip`?

## Referencias

- [Tailwind CSS: Responsive design](https://tailwindcss.com/docs/responsive-design)
- [Tailwind CSS: Container queries](https://tailwindcss.com/docs/responsive-design#container-queries)
