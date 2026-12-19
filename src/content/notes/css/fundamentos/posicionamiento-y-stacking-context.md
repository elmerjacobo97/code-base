---
title: Posicionamiento y stacking context
description: relative, absolute, fixed, sticky, overflow clip, z-index, isolation y el top layer nativo.
level: intermedio
tags: [posicionamiento, sticky, z-index, stacking-context, isolation, dialog]
updatedOn: 2026-12-18
order: 3
---

## Qué es

`position` controla respecto a qué referencia se coloca una caja (`relative`, `absolute`, `fixed`, `sticky`), mientras que el **stacking context** define qué capa se pinta delante de cuál. Entender los stacking contexts explica por qué `z-index: 9999` a veces sigue quedando **detrás** de otro elemento.

## Cómo funciona

Un `z-index` **solo se compara entre hermanos dentro del mismo stacking context**. Propiedades como `opacity < 1`, `transform`, `filter`, `backdrop-filter`, `position: fixed/sticky` o `isolation: isolate` crean un contexto nuevo que "encierra" todos los `z-index` de sus hijos.

```mermaid
flowchart TD
  R["Root stacking context"] --> H["Header (z-index: 10)"]:::info
  R --> M["Main (transform → crea nuevo contexto)"]
  M --> D["Dropdown dentro de Main (z-index: 9999)"]:::err
  R --> TL["&lt;dialog&gt; / popover (Top layer nativo)"]:::ok
  H -. "Pinta encima de Main y de su Dropdown" .-> D
```

Por su parte, `<dialog>` abierto con `showModal()` y elementos con el atributo `popover` se renderizan en el **top layer** del navegador: siempre quedan por encima de todo el documento sin depender de `z-index`.

## Uso correcto

Aislar el contexto de un componente con `isolation: isolate`, usar `inset` en lugar de cuatro propiedades y usar `overflow-x: clip` para no romper `position: sticky`:

```css
.page {
	overflow-x: clip; /* prevents horizontal scroll without breaking sticky descendants */
}

.site-header {
	position: sticky;
	inset-block-start: 0;
	z-index: var(--z-header);
}

.card {
	position: relative;
	isolation: isolate; /* local z-index values stay contained inside the card */
}

.card-overlay {
	position: absolute;
	inset: 0;
	z-index: -1;
}
```

## Ejemplo real

Escala acotada de `z-index` mediante tokens y uso del _top layer_ nativo (`<dialog>`) para modales, eliminando las guerras de `z-index: 99999`:

```css
:root {
	--z-base: 0;
	--z-sticky: 10;
	--z-dropdown: 20;
	--z-drawer: 30;
	--z-toast: 40;
}

dialog.confirm-dialog::backdrop {
	background: rgb(0 0 0 / 0.6);
	backdrop-filter: blur(4px);
}
```

## Buenas prácticas

- Define una **escala pequeña y nombrada** de `z-index` en tokens (`10`, `20`, `30`, `40`); nunca inventes números mágicos (`9999`, `999999`).
- Usa `overflow: clip` en ancestros cuando solo quieres recortar desbordamiento horizontal sin romper `position: sticky`.
- Usa `isolation: isolate` en componentes con capas internas (`z-index: -1` o badges superpuestos) para que sus índices no se mezclen con el resto de la página.
- Usa `<dialog>` (`showModal()`) y la API `popover` para modales, menús y tooltips flotantes: el navegador gestiona el _top layer_, el foco y el cierre con `Escape`.
- Prefiere `inset` / `inset-block-start` en lugar de repetir `top: 0; right: 0; bottom: 0; left: 0;`.

## Errores comunes

```css
/* Bad: overflow: hidden on an ancestor silently disables position: sticky */
.layout {
	overflow-x: hidden;
}

.sidebar {
	position: sticky;
	top: 1rem; /* never sticks */
}

/* Good: overflow-x: clip clips visually without creating a scroll container */
.layout {
	overflow-x: clip;
}
```

```css
/* Bad: escalating z-index to fight an unseen stacking context */
.dropdown {
	position: absolute;
	z-index: 999999;
}

/* Good: use native popover/dialog or a named token in the right stacking context */
.dropdown {
	position: absolute;
	z-index: var(--z-dropdown);
}
```

## Seguridad y rendimiento

- `position: fixed` dentro de un ancestro con `transform`, `filter` o `perspective` **deja de fijarse al viewport** y pasa a posicionarse respecto a ese ancestro.
- En modales construidos con `div` + `fixed` + `z-index` es fácil olvidar atrapar el foco o bloquear el fondo (`inert`); `<dialog>.showModal()` resuelve foco, _top layer_ y accesibilidad de serie.

## Al revisar código de IA

- [ ] ¿Aparecen `z-index: 9999` o números arbitrarios en lugar de una escala de tokens o `<dialog>`/`popover`?
- [ ] ¿Hay un `overflow: hidden` en un contenedor padre rompiendo un `position: sticky` hijo?
- [ ] ¿Coloca un elemento `position: fixed` dentro de un padre con `transform` o `filter`?
- [ ] ¿Escribe `top: 0; right: 0; bottom: 0; left: 0;` donde basta `inset: 0;`?

## Referencias

- [MDN: The stacking context](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Understanding_z-index/Stacking_context)
- [MDN: Top layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer)
