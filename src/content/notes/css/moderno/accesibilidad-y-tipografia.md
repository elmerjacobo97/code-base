---
title: Accesibilidad visual y tipografía
description: Contraste WCAG, :focus-visible, prefers-reduced-motion, áreas táctiles, text-wrap balance/pretty y longitud de línea legible.
level: fundamento
tags: [accesibilidad, tipografia, focus-visible, contraste, wcag, reduced-motion]
updatedOn: 2026-12-18
order: 4
---

## Qué es

Un CSS bien hecho no solo se ve bien: permite navegar con teclado, leer sin fatiga visual, hacer zoom al 200 % sin romper el layout y usar la interfaz sin mareos por movimiento. La mayoría de fallos de accesibilidad en producción vienen de detalles simples en CSS (como `outline: none` o textos grises sin contraste).

## Cómo funciona

Cada usuario llega con preferencias de sistema y dispositivos distintos (teclado, pantalla táctil, alto contraste, texto ampliado, movimiento reducido). CSS expone media queries y pseudoclases nativas para adaptarse sin añadir JavaScript:

```mermaid
flowchart TD
  U["Estilos de accesibilidad"] --> F{"¿outline: none sin reemplazo?"}
  F -- "Sí" --> ERR["Rompe navegación por teclado"]:::err
  F -- "No" --> OK[":focus-visible + contraste WCAG AA (≥ 4.5:1)"]:::ok
  U --> M["prefers-reduced-motion + unidades rem/ch"]:::info
```

## Uso correcto

Base tipográfica y de accesibilidad limpia para cualquier aplicación web:

```css
:focus-visible {
	outline: 2px solid var(--color-accent);
	outline-offset: 2px;
}

.prose {
	font-size: 1rem;
	line-height: 1.65;
	max-inline-size: 65ch;
	text-wrap: pretty;
}

h1,
h2,
h3 {
	line-height: 1.2;
	text-wrap: balance;
}

.icon-button {
	min-inline-size: 2.75rem; /* 44px touch target */
	min-block-size: 2.75rem;
}

@media (prefers-reduced-motion: reduce) {
	*,
	*::before,
	*::after {
		animation-duration: 0.01ms !important;
		animation-iteration-count: 1 !important;
		transition-duration: 0.01ms !important;
		scroll-behavior: auto !important;
	}
}
```

## Ejemplo real

Clase `.sr-only` estándar para etiquetas accesibles de botones solo-icono y manejo correcto de texto truncado sin ocultar contenido crítico:

```css
.sr-only {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
	border: 0;
}

.metric-value {
	font-variant-numeric: tabular-nums; /* aligns digits vertically in tables and counters */
}
```

## Buenas prácticas

- **Nunca elimines el foco** (`outline: none` / `outline: 0`) sin proporcionar un indicador visible equivalente con `:focus-visible`.
- Garantiza contraste **WCAG AA** como mínimo: **4.5:1** en texto normal, **3:1** en texto grande (≥ 18pt / 14pt negrita) y en bordes de inputs/iconos interactivos.
- Limita los bloques de texto corrido a **`60ch`–`70ch`** con `line-height` entre `1.5` y `1.7` (sin unidad, para que escale con el tamaño de fuente).
- Usa `text-wrap: balance` en títulos cortos (`h1`–`h3`) para evitar líneas huérfanas, y `font-variant-numeric: tabular-nums` en tablas, precios y contadores.
- Asegura un área clicable/táctil mínima de **`44px × 44px`** (`2.75rem`) en botones e iconos interactivos en móvil (al menos `24px × 24px` WCAG AA en escritorio denso).
- Incluye una regla global para `@media (prefers-reduced-motion: reduce)`.

## Errores comunes

```css
/* Bad: removes keyboard focus completely, making navigation impossible without a mouse */
button:focus,
a:focus {
	outline: none;
}

/* Good: hide focus ring on mouse click, show a high-contrast ring on keyboard focus */
button:focus-visible,
a:focus-visible {
	outline: 2px solid var(--color-accent);
	outline-offset: 2px;
}
```

```css
/* Bad: fixed line-height in px breaks when font-size changes or zooms */
.article {
	font-size: 1rem;
	line-height: 24px;
}

/* Good: unitless line-height scales proportionally */
.article {
	font-size: 1rem;
	line-height: 1.6;
}
```

## Seguridad y rendimiento

- Evita `text-wrap: balance` en párrafos largos (más de 6 líneas): el navegador limita su efecto y añade coste de cálculo tipográfico; resérvalo para encabezados y subtítulos cortos (`text-wrap: pretty` para párrafos).
- Usa `font-display: swap` (o `optional`) en `@font-face` para evitar texto invisible (FOIT) mientras descargan fuentes web, y evita cargar pesos de fuente que no usas.

## Al revisar código de IA

- [ ] ¿Aparece `outline: none` o `outline: 0` sin un reemplazo claro con `:focus-visible`?
- [ ] ¿Hay texto secundario o placeholders con contraste inferior a 4.5:1 (por ejemplo gris claro sobre blanco)?
- [ ] ¿Los botones de solo icono tienen un área táctil menor a `44px × 44px` en móvil o carecen de texto accesible (`aria-label` / `.sr-only`)?
- [ ] ¿Se fija `line-height` en `px` o `user-scalable=no` en el viewport bloqueando el zoom?
- [ ] ¿Falta `@media (prefers-reduced-motion: reduce)` cuando el proyecto incluye animaciones?

## Referencias

- [W3C: WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [MDN: :focus-visible](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible)
- [MDN: text-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap)
- [Sección de Accesibilidad: principios, ARIA, teclado y formularios](/accesibilidad/)
