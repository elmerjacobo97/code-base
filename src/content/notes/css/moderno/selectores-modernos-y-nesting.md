---
title: Selectores modernos y nesting
description: :has(), CSS Nesting nativo, :is() frente a :where(), estados de formulario y cómo evitar selectores frágiles.
level: intermedio
tags: [selectores, has, nesting, focus-visible, is, where]
updatedOn: 2026-12-18
order: 2
---

## Qué es

CSS moderno incorpora selectores relacionales (`:has()`), agrupación limpia (`:is()`, `:where()`) y **CSS Nesting nativo** (`&`), eliminando muchos casos que antes obligaban a usar JavaScript o preprocesadores como Sass.

## Cómo funciona

`:has()` evalúa si un elemento **contiene** o **precede** a otro que cumple una condición: permite estilizar un padre según el estado de un hijo (un formulario con un input `:invalid`, una tarjeta que contiene una imagen o una página con un modal abierto).

```mermaid
flowchart TD
  P["Elemento padre (.field)"] --> H{":has(input:user-invalid)?"}
  H -- "Sí" --> E["Resalta label y borde en rojo sin JS"]:::err
  H -- "No" --> N["Estado normal (no marca error antes de interactuar)"]:::ok
```

En **CSS Nesting nativo**, las reglas hijas van dentro de la regla padre; el selector `&` referencia al selector padre (y equivale internamente a envolverlo con `:is(...)`).

## Uso correcto

Validación visual de un campo con `:has()` y `:user-invalid` (no marca error antes de que el usuario interactúe) usando Nesting nativo limpio:

```css
.field {
	display: grid;
	gap: 0.375rem;

	& label {
		font-size: 0.875rem;
		color: var(--color-text-muted);
	}

	&:has(input:user-invalid) {
		& label {
			color: var(--color-danger);
		}

		& input {
			border-color: var(--color-danger);
		}
	}
}
```

## Ejemplo real

Cambiar el layout de una tarjeta automáticamente si incluye una miniatura (`<img>`), sin pasar una prop booleana `hasImage` ni duplicar clases:

```css
.article-card {
	display: grid;
	gap: 1rem;
	padding: 1.25rem;
	border: 1px solid var(--color-border);

	&:has(> img) {
		grid-template-columns: 7rem minmax(0, 1fr);
		align-items: start;
	}
}
```

## Buenas prácticas

- Usa `:has()` para adaptar contenedores al estado o presencia de sus hijos (formularios, tarjetas con/sin imagen, cabeceras con menús abiertos) en lugar de sincronizar clases con JavaScript.
- Limita el **CSS Nesting nativo a máximo 2–3 niveles** (principalmente estados `&:hover`, `&:focus-visible`, `@media` y `@container`): anidar más profundo acopla el CSS a la estructura HTML y dispara la especificidad.
- Usa atributos de estado semánticos (`[aria-expanded="true"]`, `[aria-current="page"]`, `[data-state="open"]`) en lugar de clases arbitrarias `.is-open` que duplican accesibilidad y estilo.
- Prefiere `:user-invalid` frente a `:invalid` para no pintar formularios en rojo en cuanto carga la página.
- Usa `accent-color` para teñir checkboxes, radios y sliders nativos con el color de tu marca sin reescribirlos desde cero.

## Errores comunes

```css
/* Bad: deep nesting mirrors the whole DOM tree and breaks on any markup change */
.sidebar {
	.group {
		ul {
			li {
				a {
					span {
						color: var(--color-text-muted);
					}
				}
			}
		}
	}
}

/* Good: flat semantic class, nested only for its own states and queries */
.sidebar-link {
	color: var(--color-text-muted);

	&:hover,
	&[aria-current='page'] {
		color: var(--color-text);
	}
}
```

```css
/* Bad: broad :has() on :root or body watching every mutation */
body:has(.item:hover) .card {
	opacity: 0.8;
}

/* Good: scope :has() to the closest local container */
.card-list:has(.card:hover) .card:not(:hover) {
	opacity: 0.8;
}
```

## Seguridad y rendimiento

- `:has()` es muy rápido en navegadores modernos, pero aplicarlo en `:root` o `body` combinado con selectores muy amplios (`*`) obliga a reevaluar subárboles grandes en cada mutación del DOM o `hover`. Acótalo siempre al componente más cercano.
- Recuerda que `&` en CSS Nesting adopta la especificidad más alta del selector padre (como `:is()`): si el padre tiene `#id, .clase`, toda la regla anidada hereda especificidad de ID.

## Al revisar código de IA

- [ ] ¿Anida CSS 4+ niveles replicando toda la jerarquía HTML (`div > ul > li > a`)?
- [ ] ¿Usa JavaScript para añadir clases `.has-error` o `.has-image` donde `:has()` lo resuelve nativamente?
- [ ] ¿Usa `:invalid` (marcando errores antes de escribir) en lugar de `:user-invalid`?
- [ ] ¿Aplica un `:has()` global en `body` o `:root` sobre eventos frecuentes como `:hover`?

## Referencias

- [MDN: :has()](https://developer.mozilla.org/en-US/docs/Web/CSS/:has)
- [MDN: Using CSS nesting](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting/Using_CSS_nesting)
