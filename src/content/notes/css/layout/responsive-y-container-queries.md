---
title: Responsive y Container Queries
description: Diseño mobile-first, sintaxis moderna de media queries, @container y escalas fluidas con clamp().
level: intermedio
tags: [responsive, container-queries, media-queries, clamp, mobile-first]
updatedOn: 2026-12-18
order: 3
---

## Qué es

El diseño **responsive** adapta el layout al espacio disponible. Con **Media Queries** (`@media`) reaccionas al ancho de la pantalla completa; con **Container Queries** (`@container`) un componente reacciona al ancho del **contenedor donde vive** (sidebar, modal o columna principal), haciéndolo verdaderamente reutilizable.

## Cómo funciona

Para usar `@container`, el elemento padre declara `container-type: inline-size` (y opcionalmente `container-name`). El navegador aplica contención de tamaño en el eje horizontal y evalúa las reglas `@container` de sus hijos según ese espacio real.

```mermaid
flowchart TD
  A["¿A qué debe adaptarse el estilo?"] --> B{"¿Layout global o componente?"}
  B -- "Layout de página" --> MQ["@media (width >= 48rem)<br/>Mobile-first en rem"]:::info
  B -- "Componente reutilizable" --> CQ["@container (width >= 26rem)<br/>con container-type: inline-size"]:::ok
  B -- "container-type: size" --> ERR["Colapsa altura a 0 sin height fijo"]:::err
```

## Uso correcto

Una misma tarjeta que pasa de vertical a horizontal según el ancho de su contenedor (funciona igual en un sidebar estrecho que en una página ancha):

```css
.card-slot {
	container-type: inline-size;
	container-name: card;
}

.product-card {
	display: grid;
	gap: 1rem;
}

@container card (width >= 26rem) {
	.product-card {
		grid-template-columns: 10rem minmax(0, 1fr);
		align-items: center;
	}
}
```

Y media query mobile-first con la sintaxis moderna de rangos:

```css
.page-layout {
	display: grid;
	gap: 1.5rem;
}

@media (width >= 60rem) {
	.page-layout {
		grid-template-columns: 18rem minmax(0, 1fr);
	}
}
```

## Ejemplo real

Tipografía y espaciado fluidos con `clamp()` combinados con breakpoints solo donde cambia la estructura real del layout:

```css
.hero-title {
	/* Never blocks zoom: rem + viewport mix keeps scaling accessible */
	font-size: clamp(1.75rem, 1.2rem + 2.5vw, 3.25rem);
	line-height: 1.1;
}

.section {
	padding-block: clamp(2.5rem, 6vw, 5rem);
}
```

## Buenas prácticas

- Escribe estilos **mobile-first** (`@media (width >= ...)`): la base es el caso más simple y solo añades complejidad al haber más espacio.
- Usa **`@media`** para el esqueleto global de la página (sidebar, columnas principales) y **`@container`** para componentes reutilizables (tarjetas, widgets, tablas).
- Define breakpoints según **dónde se rompe el contenido** (y en `rem`), nunca por modelos concretos de teléfonos (`375px`, `414px`).
- En `clamp()` para `font-size`, combina siempre `rem` con `vw`/`cqi` (`1.2rem + 2.5vw`) y nunca pongas solo `vw` puro (`5vw`), porque impide que el usuario haga zoom al texto.
- Evita `container-type: size` (que exige altura explícita y suele colapsar la altura a `0`); usa `container-type: inline-size`.

## Errores comunes

```css
/* Bad: pure vw font-size ignores browser zoom (fails WCAG 1.4.4) */
h1 {
	font-size: 4vw;
}

/* Good: bounded clamp() combining rem + vw scales with both viewport and user zoom */
h1 {
	font-size: clamp(1.75rem, 1.25rem + 2vw, 3rem);
}
```

```css
/* Bad: container-type: size collapses container height to 0 unless height is hardcoded */
.card-wrapper {
	container-type: size;
}

/* Good: inline-size only constrains width, letting height grow naturally */
.card-wrapper {
	container-type: inline-size;
}
```

## Seguridad y rendimiento

- Los `@container` queries no pueden consultar el propio elemento que declara `container-type`; siempre envuelve o aplica la regla a un hijo para evitar bucles de layout.
- Evita duplicar árboles enteros de HTML (`display: none` en móvil y otro bloque para escritorio): duplica DOM, memoria, peso HTML y enlaces para lectores de pantalla y SEO. Adapta un solo marcado con CSS Grid/Flexbox.

## Al revisar código de IA

- [ ] ¿Usa `@media (max-width: ...)` desktop-first con breakpoints mágicos de dispositivos en vez de mobile-first en `rem`?
- [ ] ¿Duplica componentes en el DOM ocultando uno con `display: none` en lugar de reordenar el layout con CSS?
- [ ] ¿Usa `font-size: 4vw` sin `rem` ni `clamp()`, rompiendo el zoom de accesibilidad?
- [ ] ¿Pone `container-type: size` donde corresponde `inline-size`?

## Referencias

- [MDN: CSS container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)
- [MDN: Using media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)
