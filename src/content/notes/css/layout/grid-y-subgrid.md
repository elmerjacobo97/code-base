---
title: Grid y subgrid
description: Layouts bidimensionales, fr, minmax(0, 1fr), auto-fit, áreas nombradas y alineación entre tarjetas con subgrid.
level: intermedio
tags: [grid, subgrid, layout, minmax, auto-fit]
updatedOn: 2026-12-18
order: 2
---

## Qué es

**CSS Grid** es un modelo de layout **bidimensional** (filas y columnas a la vez) controlado desde el contenedor. `subgrid` extiende ese control a los hijos para que elementos internos de tarjetas hermanas (títulos, descripciones, pies) queden perfectamente alineados entre sí.

## Cómo funciona

En Grid defines pistas (_tracks_) explícitas con `grid-template-columns` y `grid-template-rows`. La unidad `1fr` equivale a `minmax(auto, 1fr)`, por lo que — igual que en Flexbox — un contenido ancho puede expandir una columna más allá de lo esperado salvo que uses `minmax(0, 1fr)`.

```mermaid
flowchart TD
  G["Contenedor Grid"] --> C{"¿Columna fluida?"}
  C -- "1fr solo (minmax(auto, 1fr))" --> ERR["Contenido ancho rompe el viewport"]:::err
  C -- "minmax(0, 1fr)" --> OK["Encoge sin desbordar"]:::ok
  G --> R["repeat(auto-fit, minmax(min(18rem, 100%), 1fr))"]:::info
  G --> S["Hijos con grid-template-rows: subgrid<br/>alinean encabezados y pies"]:::ok
```

## Uso correcto

Cuadrícula responsive sin una sola media query, resistente incluso a pantallas de 320 px gracias a `min(18rem, 100%)`:

```css
.card-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
	gap: 1.25rem;
}
```

Layout de aplicación con sidebar fijo, contenido principal y TOC sin desbordamientos:

```css
.docs-shell {
	display: grid;
	grid-template-columns: 18rem minmax(0, 1fr) 15rem;
	gap: 2rem;
}
```

## Ejemplo real

Tarjetas con `subgrid` para que todos los títulos, cuerpos y botones de acción queden alineados en la misma línea horizontal aunque una tarjeta tenga un título de 3 líneas y otra de 1:

```css
.pricing-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
	gap: 1.5rem;
}

.pricing-card {
	display: grid;
	grid-row: span 3;
	grid-template-rows: subgrid;
	row-gap: 0.75rem;
	padding: 1.5rem;
	border: 1px solid var(--color-border);
}
```

## Buenas prácticas

- Usa **Grid** para la estructura de página, dashboards y cuadrículas de tarjetas; usa **Flexbox** para barras y alineaciones en un eje.
- Usa `minmax(0, 1fr)` en columnas fluidas que puedan alojar bloques de código, tablas o URLs largas.
- Envuelve el mínimo de `minmax()` con `min(18rem, 100%)` dentro de `repeat(auto-fit, ...)` para evitar scroll horizontal en móviles muy estrechos.
- Usa `subgrid` para alinear encabezados, contenidos y pies entre tarjetas hermanas en lugar de fijar `min-height` a ojo.
- Usa `auto-fit` cuando quieras que las columnas existentes se estiren para llenar la fila; usa `auto-fill` cuando quieras conservar columnas vacías y mantener el ancho uniforme.

## Errores comunes

```css
/* Bad: 1fr alone equals minmax(auto, 1fr) and expands past the viewport with wide <pre> blocks */
.layout {
	display: grid;
	grid-template-columns: 20rem 1fr;
}

/* Good: minmax(0, 1fr) allows the main column to shrink and scroll internally */
.layout {
	display: grid;
	grid-template-columns: 20rem minmax(0, 1fr);
}
```

```css
/* Bad: minmax(320px, 1fr) overflows viewports narrower than 320px + padding */
.grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
}

/* Good: clamp the minimum track width to 100% of the container */
.grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
}
```

## Seguridad y rendimiento

- Al igual que `order` en Flexbox, recolocar elementos con `grid-row`/`grid-column` en un orden distinto al del HTML desconecta el orden visual del orden de tabulación y lectura en lectores de pantalla.
- Evita usar `grid-template-rows` con miles de filas explícitas o animar `grid-template-columns` de forma continua en listas largas: fuerza recalcular el layout en cada frame.

## Al revisar código de IA

- [ ] ¿Usa `1fr` sin `minmax(0, 1fr)` en una columna principal que contiene código o tablas?
- [ ] ¿Usa `repeat(auto-fit, minmax(300px, 1fr))` sin `min(300px, 100%)`, causando overflow horizontal en móvil?
- [ ] ¿Fija `min-height` arbitrarios en tarjetas para alinear botones donde bastaría `subgrid`?
- [ ] ¿Escribe 4 media queries manuales para cambiar de 1 → 2 → 3 → 4 columnas cuando `auto-fit` lo resuelve en una línea?

## Referencias

- [MDN: CSS Grid Layout](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout)
- [MDN: Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid)
