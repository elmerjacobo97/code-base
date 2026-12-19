---
title: Flexbox
description: Eje principal y cruzado, gap, flex shorthand y por qué min-width 0 arregla desbordamientos y truncado.
level: fundamento
tags: [flexbox, layout, gap, min-width, overflow]
updatedOn: 2026-12-18
order: 1
---

## Qué es

**Flexbox** es un modelo de layout **unidimensional** (una fila o una columna) diseñado para distribuir espacio y alinear elementos cuyo tamaño depende de su contenido: barras de navegación, grupos de botones, filas de metadatos o tarjetas horizontales.

## Cómo funciona

Todo gira alrededor de dos ejes: el **eje principal** (`flex-direction: row | column`, controlado con `justify-content`) y el **eje cruzado** (controlado con `align-items`).

```mermaid
flowchart TD
  C["Flex item con texto largo o &lt;pre&gt;"] --> D{"¿Tiene min-width: 0?"}
  D -- "No (min-width: auto)" --> E["No encoge: provoca overflow horizontal"]:::err
  D -- "Sí (min-width: 0)" --> O["Encoge y aplica ellipsis / scroll interno"]:::ok
  O --> A["Alineación: justify-content + align-items + gap"]:::info
```

Un detalle que sorprende casi siempre: los flex items tienen por defecto `min-width: auto` (en fila) y `min-height: auto` (en columna). Eso significa que **se niegan a encogerse por debajo del tamaño mínimo de su contenido** (una URL larga o un bloque `<pre>`), empujando el layout fuera de la pantalla salvo que añadas `min-width: 0`.

## Uso correcto

Barra superior con texto truncable y acciones a la derecha sin desbordamiento:

```css
.toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
}

.toolbar-title {
	flex: 1 1 0%;
	min-inline-size: 0; /* allows text truncation inside a flex item */
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.toolbar-actions {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	flex-shrink: 0;
}
```

## Ejemplo real

Fila de usuario (avatar fijo + texto flexible + badge) donde el correo largo se trunca limpiamente en pantallas pequeñas sin aplastar el avatar:

```css
.user-row {
	display: flex;
	align-items: center;
	gap: 0.75rem;
}

.user-avatar {
	inline-size: 2.5rem;
	block-size: 2.5rem;
	flex-shrink: 0;
}

.user-info {
	flex: 1;
	min-inline-size: 0;
}

.user-email {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
```

## Buenas prácticas

- Usa Flexbox para distribución **en un solo eje** guiada por el contenido; si necesitas filas y columnas alineadas entre sí, usa **CSS Grid**.
- Usa `gap` (y `row-gap` / `column-gap`) en lugar de márgenes entre elementos hijos.
- Añade `min-inline-size: 0` (o `min-width: 0`) en cualquier flex item que contenga texto truncable, bloques de código o tablas con scroll horizontal.
- Marca con `flex-shrink: 0` iconos, avatares y botones fijos para que un texto largo adyacente no los aplaste.
- Prefiere `flex: 1` (`1 1 0%`) cuando quieras columnas iguales, o `flex: 1 1 auto` cuando deban partir del tamaño natural de su contenido.

## Errores comunes

```css
/* Bad: missing min-width: 0 prevents ellipsis and causes horizontal page overflow */
.file-name {
	flex: 1;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* Good: min-width: 0 lets the flex item shrink below its intrinsic content width */
.file-name {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
```

```css
/* Bad: forcing a 2D card grid with flex-wrap + calc(33.333% - 16px) */
.cards {
	display: flex;
	flex-wrap: wrap;
	gap: 1rem;
}
.cards > * {
	width: calc(33.333% - 0.67rem);
}

/* Good: use CSS Grid for multi-column tracks */
.cards {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));
	gap: 1rem;
}
```

## Seguridad y rendimiento

- Evita reordenar contenido interactivo con `order` cuando cambie el orden visual respecto al DOM: rompe la navegación por teclado (`Tab`) y la lectura en lectores de pantalla (WCAG).
- Evita `justify-content: center` sin `safe center` en contenedores con scroll: cuando el contenido supera al contenedor, el inicio queda inaccesible fuera del borde izquierdo/superior.

## Al revisar código de IA

- [ ] ¿Falta `min-width: 0` en un flex item con `text-overflow: ellipsis` o contenido ancho (`<pre>`, tablas)?
- [ ] ¿Usa `display: flex; flex-wrap: wrap` + `width: calc(...)` para montar una cuadrícula donde Grid sería más limpio?
- [ ] ¿Olvida `flex-shrink: 0` en iconos o avatares junto a textos largos?
- [ ] ¿Usa `order` alterando el orden de tabulación respecto al orden visual?

## Referencias

- [MDN: Basic concepts of Flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox)
- [Josh W. Comeau: An Interactive Guide to Flexbox](https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/)
