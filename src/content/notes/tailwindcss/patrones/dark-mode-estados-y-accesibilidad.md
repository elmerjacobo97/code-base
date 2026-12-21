---
title: Dark mode, estados y accesibilidad en Tailwind
description: Tokens semánticos frente a dark:* repetitivo, focus-visible, motion-reduce, sr-only y objetivos táctiles accesibles.
level: fundamento
tags: [tailwind, dark-mode, accesibilidad, focus-visible, motion-reduce, wcag]
updatedOn: 2026-12-18
order: 3
---

## Qué es

En proyectos con Tailwind, la accesibilidad y el modo oscuro se rompen con facilidad por dos hábitos muy comunes: repetir `bg-white dark:bg-zinc-950` por todo el árbol (olvidando la mitad de las clases `dark:`) y poner `focus:outline-none` sin un reemplazo visible con `focus-visible:`.

## Cómo funciona

Si defines **tokens semánticos** en `@theme inline` ligados a variables CSS por tema (`bg-surface`, `text-foreground`, `border-border`), casi ningún componente necesita escribir `dark:*` a mano:

```mermaid
flowchart TD
  D["Estilos para tema claro y oscuro"] --> E{"¿Cómo aplicas colores?"}
  E -- "Tokens semánticos (bg-surface, text-foreground)" --> OK["1 sola clase por elemento<br/>→ cero olvidos al cambiar de tema"]:::ok
  E -- "bg-white dark:bg-zinc-950 en cada nodo" --> ERR["Duplica clases y deja contrastes rotos"]:::err
  D --> A["Accesibilidad: focus-visible + motion-reduce + sr-only"]:::info
```

## Uso correcto

Botón de solo icono accesible, con foco claro solo para teclado, área táctil de 44 px, contraste seguro y soporte de movimiento reducido:

```html
<button
	type="button"
	class="bg-surface text-foreground border-border hover:bg-surface-raised focus-visible:outline-accent inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
>
	<svg aria-hidden="true" class="size-5">...</svg>
	<span class="sr-only">Abrir menú de navegación</span>
</button>
```

## Ejemplo real

Tarjeta interactiva con enlace accesible, jerarquía clara, `tabular-nums` en métricas y sin `transition-all`:

```html
<article
	class="bg-surface border-border hover:border-foreground/30 rounded-xl border p-5 transition-colors duration-150 motion-reduce:transition-none"
>
	<p class="text-muted text-xs tracking-wider uppercase">Ingresos del mes</p>
	<p class="text-foreground mt-1 text-2xl font-semibold tabular-nums">$14,280.00</p>
	<a
		href="/billing"
		class="text-foreground focus-visible:outline-accent mt-4 inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2"
	>
		Ver detalle
	</a>
</article>
```

## Buenas prácticas

- Prefiere **tokens semánticos** (`bg-surface`, `text-foreground`, `text-muted`, `border-border`) sobre pares repetitivos `bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100`; reserva `dark:` para excepciones puntuales (sombras, opacidad de imágenes o bordes sutiles).
- **Nunca uses `outline-none` / `focus:outline-none`** sin añadir un indicador visible con `focus-visible:outline-2 focus-visible:outline-offset-2` o `focus-visible:ring-2`.
- Añade `motion-reduce:transition-none` o `motion-reduce:animate-none` en elementos con `animate-*` (`animate-bounce`, `animate-spin` decorativo, `animate-pulse`) o transiciones de movimiento (`translate-*`, `scale-*`).
- Usa `transition-colors`, `transition-opacity` o `transition-transform` en lugar de `transition-all`.
- Usa `sr-only` (o `aria-label`) en botones de solo icono y `aria-hidden="true"` en el `<svg>` decorativo; asegura `min-h-11 min-w-11` (`44px`) en controles táctiles de móvil.
- Usa `text-balance` en títulos cortos, `max-w-prose` (`65ch`) en lectura y `tabular-nums` en tablas y contadores.

## Errores comunes

```html
<!-- Bad: kills keyboard focus, uses transition-all, tiny touch target, missing accessible name -->
<button class="rounded p-1 transition-all focus:outline-none">
	<svg class="size-4">...</svg>
</button>

<!-- Good: keyboard focus ring, explicit transition, 44px touch target, sr-only label -->
<button
	type="button"
	class="focus-visible:outline-accent inline-flex min-h-11 min-w-11 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
>
	<svg aria-hidden="true" class="size-4">...</svg>
	<span class="sr-only">Cerrar diálogo</span>
</button>
```

```html
<!-- Bad: forgetting dark: on one child breaks contrast in dark mode -->
<div class="bg-white p-4 text-zinc-900 dark:bg-zinc-950">
	<p class="text-zinc-700">Texto casi invisible en modo oscuro</p>
</div>

<!-- Good: semantic tokens adapt together automatically -->
<div class="bg-surface text-foreground p-4">
	<p class="text-muted">Contraste garantizado en ambos temas</p>
</div>
```

## Seguridad y rendimiento

- `animate-pulse` o `animate-spin` corriendo indefinidamente en decenas de tarjetas ocultas consume batería y GPU; aplícalos solo a estados de carga reales y desactívalos con `motion-reduce:animate-none`.
- Mantén el contraste de colores `text-muted` / placeholders en ≥ 4.5:1 (por ejemplo `text-zinc-500` sobre `bg-white` suele quedarse justo en el límite; compruébalo en ambos temas).

## Al revisar código de IA

- [ ] ¿Pone `focus:outline-none` sin un reemplazo `focus-visible:outline-*` o `focus-visible:ring-*`?
- [ ] ¿Usa `transition-all` en lugar de `transition-colors` / `transition-transform` / `transition-opacity`?
- [ ] ¿Repite decenas de `bg-white dark:bg-zinc-900` olvidando el `dark:` en textos, bordes o hovers internos?
- [ ] ¿Usa `animate-bounce`/`animate-pulse` o desplazamientos sin `motion-reduce:`?
- [ ] ¿Deja botones solo-icono sin `sr-only`/`aria-label` o con áreas táctiles diminutas (`p-1`)?

## Referencias

- [Tailwind CSS: Dark mode](https://tailwindcss.com/docs/dark-mode)
- [Tailwind CSS: Forced colors and reduced motion](https://tailwindcss.com/docs/hover-focus-and-other-states#prefers-reduced-motion)
- [Sección de Accesibilidad: contraste, foco y movimiento](/accesibilidad/diseno/color-contraste-y-movimiento/)
