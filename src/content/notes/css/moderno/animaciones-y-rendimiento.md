---
title: Animaciones y rendimiento visual
description: Pipeline Layout → Paint → Composite, animar transform y opacity, will-change, content-visibility y transiciones seguras.
level: intermedio
tags: [animaciones, rendimiento, transform, opacity, content-visibility, cls]
updatedOn: 2026-12-18
order: 3
---

## Qué es

Cada cambio de estilo en el navegador pasa por distintas fases del pipeline de renderizado (**Style → Layout → Paint → Composite**). Animar propiedades que solo requieren **Composite** (`transform`, `opacity`) mantiene 60–120 fps fluidos en GPU; animar propiedades de **Layout** (`width`, `height`, `top`, `left`, `margin`) fuerza al navegador a recalcular toda la página en cada frame y provoca tirones.

## Cómo funciona

```mermaid
flowchart LR
  S["Style"] --> L["Layout<br/>(width, height, top, margin)"]:::err
  L --> P["Paint<br/>(background, box-shadow)"]:::info
  P --> C["Composite (GPU)<br/>(transform, opacity)"]:::ok
```

Cuanto más a la derecha entra una propiedad en esa cadena, menos trabajo realiza el hilo principal en cada fotograma.

## Uso correcto

Transición de tarjeta y aparición de elementos animando **solo** `transform` y `opacity`, con propiedades explícitas (nunca `transition: all`):

```css
.interactive-card {
	transition:
		transform 180ms cubic-bezier(0.2, 0, 0, 1),
		opacity 180ms ease;
}

.interactive-card:hover {
	transform: translateY(-2px);
}
```

Acelerar páginas largas (feeds, tablas, listados extensos) saltando el renderizado de bloques fuera de pantalla con `content-visibility: auto`:

```css
.feed-item {
	content-visibility: auto;
	contain-intrinsic-size: auto 12rem; /* reserves approximate height so the scrollbar stays stable */
}
```

## Ejemplo real

Acordeón animado hacia `height: auto` usando el patrón limpio con Grid (`0fr` → `1fr`) y respetando `prefers-reduced-motion`:

```css
.accordion-panel {
	display: grid;
	grid-template-rows: 0fr;
	transition: grid-template-rows 220ms ease;
}

.accordion-panel[data-open='true'] {
	grid-template-rows: 1fr;
}

.accordion-inner {
	overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
	.accordion-panel {
		transition: none;
	}
}
```

## Buenas prácticas

- Anima siempre `transform` y `opacity`; evita animar `top`, `left`, `width`, `height`, `margin` o `padding`.
- Lista explícitamente las propiedades en `transition` (`transition: transform 150ms ease, opacity 150ms ease`); nunca uses `transition: all`.
- Mantén las micro-interacciones de UI cortas (`120ms`–`250ms`): animaciones lentas hacen que la app se sienta pesada.
- Usa `content-visibility: auto` acompañado de `contain-intrinsic-size` en listas largas de elementos pesados fuera del viewport.
- Respeta siempre `@media (prefers-reduced-motion: reduce)` eliminando o reduciendo desplazamientos y animaciones continuas.

## Errores comunes

```css
/* Bad: transition: all animates unintended layout properties and causes jank */
.drawer {
	left: -20rem;
	transition: all 0.4s ease;
}

.drawer.open {
	left: 0;
}

/* Good: animate transform on the compositor with an explicit transition list */
.drawer {
	transform: translateX(-100%);
	transition: transform 220ms cubic-bezier(0.2, 0, 0, 1);
}

.drawer[data-open='true'] {
	transform: translateX(0);
}
```

```css
/* Bad: blanket will-change creates dozens of GPU layers and spikes memory usage */
* {
	will-change: transform, opacity;
}

/* Good: apply will-change only to a specific element right before a heavy animation, or omit it */
.hero-carousel-track[data-dragging='true'] {
	will-change: transform;
}
```

## Seguridad y rendimiento

- Abusar de `will-change` o `backdrop-filter: blur(...)` en decenas de tarjetas simultáneas dispara el consumo de memoria GPU y calienta móviles de gama media.
- Las animaciones que cambian el tamaño o posición de elementos en el flujo normal generan **CLS** (Cumulative Layout Shift) y penalizan Core Web Vitals.

## Al revisar código de IA

- [ ] ¿Usa `transition: all` en lugar de enumerar solo las propiedades necesarias?
- [ ] ¿Anima `top`/`left`/`margin`/`width`/`height` en lugar de `transform`?
- [ ] ¿Pone `will-change: transform` de forma permanente en clases genéricas o listas de tarjetas?
- [ ] ¿Falta el manejo de `@media (prefers-reduced-motion: reduce)` en animaciones o transiciones notables?

## Referencias

- [web.dev: Rendering performance](https://web.dev/articles/rendering-performance)
- [MDN: content-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/content-visibility)
