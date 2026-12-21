---
title: Color, contraste y movimiento
description: Contraste mínimo, no depender solo del color, tamaño de los objetivos, zoom y animaciones respetando las preferencias del usuario.
level: intermedio
tags: [contraste, color, movimiento, prefers-reduced-motion, zoom]
updatedOn: 2026-12-21
order: 1
---

## Qué es

El diseño visual es donde más fallos aparecen: el **texto con poco contraste** es el error de accesibilidad más común en la web (83.9 % de las páginas de inicio según WebAIM 2026). Aquí entran el **contraste**, el uso del **color**, el **tamaño de los objetivos**, el **zoom** y el **movimiento**.

## Cómo funciona

```mermaid
flowchart TD
  A["Decisión visual"] --> B["Contraste: 4.5:1 texto, 3:1 grande y UI"]
  A --> C["Color: nunca el único canal"]
  A --> D["Tamaño: objetivos >= 24 px (AA)"]
  A --> E["Zoom 200 % y reflow a 320 px"]
  A --> F["Movimiento: pausable y reducible"]
```

- **Contraste de texto (1.4.3, AA)**: 4.5:1; **texto grande** (18 pt, o 14 pt en negrita, aprox. 24 px o 18.66 px en negrita) 3:1. Los ratios son umbrales: 4.499:1 no cumple. Aplica también a `placeholder`, hover y foco.
- **Contraste no textual (1.4.11, AA)**: bordes de campos, íconos con significado y estados de UI, 3:1 contra lo adyacente.
- **Uso del color (1.4.1, A)**: el color no puede ser el único medio de transmitir información (error, estado, enlace dentro de texto).
- **Tamaño del objetivo**: 24×24 px CSS mínimo (2.5.8, AA); 44×44 px es el nivel AAA (2.5.5); en móvil conviene apuntar a unos 48 px.
- **Zoom y reflow**: el texto se puede ampliar al 200 % y el contenido se adapta a 320 px de ancho sin scroll en dos direcciones.
- **Movimiento (2.2.2, A)**: lo que se mueve solo y dura más de 5 segundos necesita un control para pausar, detener u ocultar. Nada debe parpadear más de 3 veces por segundo.

## Uso correcto

```css
:root {
	--text: #1f2937;       /* on white: 14.7:1 */
	--text-muted: #4b5563; /* on white: 7.56:1, still passes */
}

/* A state is never only color: add an icon or text */
.field[aria-invalid='true'] {
	border-color: #b91c1c;
	border-width: 2px;
}

/* Respect the user's preference */
@media (prefers-reduced-motion: reduce) {
	* {
		animation-duration: 0.01ms !important;
		animation-iteration-count: 1 !important;
		transition-duration: 0.01ms !important;
		scroll-behavior: auto !important;
	}
}
```

Objetivo táctil generoso sin agrandar el dibujo:

```css
.icon-button {
	min-inline-size: 24px;
	min-block-size: 24px;
	padding: 0.75rem;
}
@media (pointer: coarse) {
	.icon-button { min-inline-size: 48px; min-block-size: 48px; }
}
```

## Ejemplo real

Un estado de error comunicado con **texto, ícono y borde**, no solo con rojo:

```tsx
<p id="email-error" className="text-red-700">
	<AlertIcon aria-hidden="true" /> <strong>Error:</strong> Escribe un correo válido.
</p>
```

Un carrusel que se mueve solo, con control de pausa:

```tsx
<section aria-label="Novedades">
	<button type="button" onClick={() => setPlaying((value) => !value)}>
		{playing ? 'Pausar' : 'Reproducir'}
	</button>
	<Carousel autoplay={playing && !prefersReducedMotion} />
</section>
```

## Buenas prácticas

- **Comprueba el contraste en el diseño**, no al final; incluye `placeholder`, estados hover, foco y deshabilitado cuando transmiten información.
- **Dos canales para todo estado**: color + texto, ícono, forma o patrón. Los enlaces dentro de texto deben distinguirse más que por el color.
- **Define objetivos de al menos 24 px** con `min-block-size`/`padding` (no con `height` fijo) y mayores con `pointer: coarse`.
- **Usa unidades relativas** (`rem`, `em`) para texto y permite zoom; no deshabilites el escalado del viewport.
- **Respeta `prefers-reduced-motion`**, y deja una versión estática por defecto cuando el movimiento no aporta información.
- **Ofrece un botón de pausa** para cualquier movimiento automático de más de 5 s; `prefers-reduced-motion` no lo sustituye.
- **Soporta modo oscuro y alto contraste**: `prefers-color-scheme`, `prefers-contrast` y `forced-colors` (en ese modo las sombras y fondos degradados desaparecen: no los uses para transmitir bordes o estados).
- **Al desactivar una animación, el elemento queda en su estado final**, no oculto a `opacity: 0`.

## Errores comunes

```css
/* Bad: light gray text on white, ratio around 1.9:1 */
.muted { color: #bbbbbb; }

/* Good: at least 4.5:1 for normal text */
.muted { color: #595959; }
```

```tsx
// Bad: the only difference between valid and invalid is the color
<input className={valid ? 'border-green-500' : 'border-red-500'} />
```

```css
/* Bad: infinite animation with no reduced-motion variant or pause control */
.hero { animation: float 2s infinite; }
```

```html
<!-- Bad: blocks zoom -->
<meta name="viewport" content="width=device-width, maximum-scale=1, user-scalable=no">
```

## Seguridad y rendimiento

- Las animaciones que parpadean más de tres veces por segundo pueden provocar convulsiones: no las uses, **aunque el usuario no haya pedido reducir el movimiento**.
- Anima `transform` y `opacity` (compositor) en lugar de propiedades que fuerzan layout; mejora el rendimiento y reduce el mareo.
- `forced-color-adjust: none` solo donde el color sea información esencial (un selector de color), no por estética.

## Al revisar código de IA

- [ ] ¿Hay grises claros (`text-gray-400`, `#aaa`) sobre fondo blanco o textos pequeños con poco contraste?
- [ ] ¿Algún estado (error, éxito, activo) se comunica **solo** con color?
- [ ] ¿Los botones e íconos clicables miden al menos 24×24 px?
- [ ] ¿Las animaciones automáticas respetan `prefers-reduced-motion` y tienen pausa si duran más de 5 s?
- [ ] ¿El viewport o el CSS impiden hacer zoom?

## Referencias

- [WCAG 1.4.3 Contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [WCAG 1.4.1 Uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- [WCAG 2.5.8 Tamaño del objetivo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [web.dev: Accessible tap targets](https://web.dev/articles/accessible-tap-targets)
- [Nota de CSS: Accesibilidad y tipografía](/css/moderno/accesibilidad-y-tipografia/)
