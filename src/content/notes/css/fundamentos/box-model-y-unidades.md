---
title: Box model y unidades modernas
description: border-box, colapso de márgenes, rem, ch, dvh/svh, clamp() y propiedades lógicas.
level: fundamento
tags: [box-model, unidades, rem, dvh, clamp, propiedades-logicas]
updatedOn: 2026-12-18
order: 1
---

## Qué es

Cada elemento en CSS es una **caja** compuesta por contenido, `padding`, `border` y `margin`. Elegir bien cómo se mide esa caja (`box-sizing: border-box`) y qué **unidades** usar (`rem`, `ch`, `dvh`, `clamp()`) evita la mayoría de overflows horizontales y layouts rotos en móvil.

## Cómo funciona

Con `content-box` (el valor por defecto histórico), `width: 200px` mide solo el contenido: si añades `padding: 16px` y `border: 1px`, la caja crece a `234px`. Con `border-box`, `width: 200px` incluye padding y borde.

```mermaid
flowchart TD
  W["width: 200px + padding: 16px + border: 1px"] --> B{"box-sizing?"}
  B -- "content-box (default)" --> ERR["Caja real = 234px (provoca overflow)"]:::err
  B -- "border-box" --> OK["Caja real = 200px exactos"]:::ok
  OK --> U["Unidades: rem / ch / svh / clamp()"]:::info
```

En móvil, `100vh` usa la altura máxima (con la barra de direcciones oculta) y corta contenido al entrar; `100dvh` (dinámico) o `100svh` (mínimo visible) se ajustan a la barra real del navegador.

## Uso correcto

Reset mínimo y unidades modernas que respetan el zoom del usuario y las barras del navegador móvil:

```css
*,
*::before,
*::after {
	box-sizing: border-box;
}

.page-shell {
	min-block-size: 100svh;
	padding-inline: clamp(1rem, 4vw, 2.5rem);
}

.prose {
	max-inline-size: 65ch;
	font-size: 1rem;
}
```

| Unidad / función       | Cuándo usarla                                                                   |
| ---------------------- | ------------------------------------------------------------------------------- |
| `rem`                  | Tipografía, espaciados y breakpoints (respeta el tamaño base del usuario).      |
| `em`                   | Espaciados ligados al tamaño de fuente del propio componente (botones, badges). |
| `ch`                   | Ancho máximo de bloques de texto legible (`60ch`–`70ch`).                       |
| `svh` / `dvh`          | Alturas de pantalla completa en móvil sin recortes tras la barra del navegador. |
| `px`                   | Bordes finos (`1px`), sombras y _hairlines_ que no deben escalar.               |
| `clamp(min, val, max)` | Tamaños fluidos acotados sin múltiples media queries.                           |

## Ejemplo real

Un modal con scroll interno seguro en móviles usando propiedades lógicas (`inline`/`block`), `dvh` y `padding-inline`:

```css
.modal {
	inline-size: min(32rem, 100% - 2rem);
	max-block-size: 85dvh;
	overflow-y: auto;
	padding-block: 1.5rem;
	padding-inline: 1.25rem;
	margin-inline: auto;
}
```

## Buenas prácticas

- Aplica `box-sizing: border-box` globalmente en tu capa base (`*, *::before, *::after`).
- Usa `rem` para tipografía y espaciados; reserva `px` para bordes (`1px`), radios muy pequeños o sombras.
- Usa `100svh` o `100dvh` en lugar de `100vh` para layouts de pantalla completa y modales en móvil.
- Prefiere `gap` en Flexbox/Grid sobre márgenes entre hermanos para evitar el **colapso de márgenes** y reglas `:last-child`.
- Usa propiedades lógicas (`margin-inline`, `padding-block`, `inset-inline-start`) cuando el componente pueda convivir con distintos modos de escritura o para expresar eje horizontal/vertical de forma concisa.

## Errores comunes

```css
/* Bad: 100vh overflows behind mobile browser chrome; fixed width breaks small viewports */
.hero {
	height: 100vh;
	width: 600px;
}

/* Good: adapts to mobile viewport and shrinks safely on small screens */
.hero {
	min-block-size: 100svh;
	inline-size: min(37.5rem, 100%);
}
```

```css
/* Bad: setting font-size in px ignores the user's browser font preference */
body {
	font-size: 16px;
}

/* Good: use rem so browser text-size preferences work automatically */
body {
	font-size: 1rem;
}
```

## Seguridad y rendimiento

- `100dvh` recalcula el layout al mostrarse u ocultarse la barra de direcciones al hacer scroll; para secciones grandes de fondo o héroes estáticos prefiere `100svh` para evitar saltos visuales (CLS) y repintados innecesarios.
- Usa `min-height` / `min-block-size` en lugar de `height` fijo en contenedores con texto: si el usuario aumenta el tamaño de fuente al 200 %, el texto no se desborda ni se corta.

## Al revisar código de IA

- [ ] ¿Usa `height: 100vh` en lugar de `min-height: 100svh` o `100dvh`?
- [ ] ¿Define tamaños de fuente o breakpoints críticos en `px` rígidos en lugar de `rem`?
- [ ] ¿Fija `width: 500px` o `height: 300px` rígidos en contenedores con texto dinámico que pueden desbordarse?
- [ ] ¿Reparte `margin-bottom` y `:last-child { margin-bottom: 0 }` donde bastaría `gap`?

## Referencias

- [MDN: The box model](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model)
- [web.dev: The large, small, and dynamic viewport units](https://web.dev/blog/viewport-units)
