---
title: Cascada, especificidad y @layer
description: Cómo decide el navegador qué regla gana, cálculo de especificidad, :where() y arquitectura con Cascade Layers.
level: fundamento
tags: [cascada, especificidad, layer, where, important]
updatedOn: 2026-12-18
order: 2
---

## Qué es

Cuando dos reglas CSS apuntan al mismo elemento y propiedad, el navegador resuelve el conflicto aplicando la **cascada**: evalúa en orden el origen, las capas (`@layer`), la **especificidad** del selector y finalmente el orden de aparición en el archivo.

## Cómo funciona

`@layer` se evalúa **antes** que la especificidad: una regla en una capa posterior gana siempre a una regla en una capa anterior, sin importar cuántos IDs o clases tenga la anterior.

```mermaid
flowchart TD
  A["Conflicto entre 2 reglas CSS"] --> B{"1. ¿Origen / !important?"}
  B -- "Distinto" --> R1["Gana prioridad de origen<br/>(!important invierte @layer)"]:::err
  B -- "Igual" --> C{"2. ¿Distinta @layer?"}
  C -- "Sí" --> R2["Gana la capa declarada más tarde<br/>(CSS sin capa gana a cualquier capa)"]:::ok
  C -- "No" --> D{"3. ¿Distinta especificidad?"}
  D -- "Sí" --> R3["Gana (ID, clase/atributo, elemento)"]:::info
  D -- "No" --> R4["Gana la última regla escrita"]:::ok
```

Cálculo de especificidad `(A, B, C)`:

- **A**: selectores de ID (`#header`)
- **B**: clases (`.btn`), atributos (`[disabled]`), pseudoclases (`:hover`)
- **C**: elementos (`button`), pseudoelementos (`::before`)

`:where(...)` aporta siempre especificidad `(0, 0, 0)` (ideal para resets y utilidades sobreescribibles), mientras que `:is(...)` toma la especificidad más alta de su lista.

## Uso correcto

Declarar explícitamente el orden de capas al inicio de la hoja de estilos (es el mismo mecanismo que usa Tailwind v4 internamente):

```css
@layer reset, tokens, base, components, utilities;

@layer reset {
	:where(*, *::before, *::after) {
		box-sizing: border-box;
	}
}

@layer components {
	.button {
		padding: 0.5rem 1rem;
		background: var(--color-surface);
	}
}

@layer utilities {
	.bg-accent {
		background: var(--color-accent); /* wins over .button even if .button had higher specificity */
	}
}
```

## Ejemplo real

Sobreescribir un componente con una clase modificadora limpia sin caer en selectores largos ni `!important`:

```css
@layer components {
	.card {
		padding: 1.5rem;
		border: 1px solid var(--color-border);
	}

	/* Zero-specificity base via :where() so any modifier overrides cleanly */
	:where(.card) a {
		color: var(--color-accent);
	}
}

@layer utilities {
	.p-compact {
		padding: 0.75rem;
	}
}
```

## Buenas prácticas

- Declara el orden de `@layer` en una sola línea al principio de tu CSS principal (`@layer reset, base, components, utilities;`).
- Mantén la especificidad plana: **una sola clase semántica** (`.card-title`) en lugar de cadenas largas (`.sidebar ul li a span`).
- Nunca uses selectores de ID (`#nav`) para dar estilos; reserva `id` para anclas, formularios (`for`) y atributos ARIA.
- Usa `:where()` en resets y estilos base para que cualquier clase de componente los sobreescriba sin pelear con la especificidad.
- Evita `!important` en código de aplicación: suele tapar un problema de orden de capas o de especificidad inflada (solo se justifica en utilidades muy concretas como `.sr-only` o `prefers-reduced-motion`).

## Errores comunes

```css
/* Bad: specificity war ending in !important */
#app .sidebar nav ul li.active > a {
	color: white !important;
}

/* Good: flat class selector inside a predictable layer */
@layer components {
	.nav-link[aria-current='page'] {
		color: var(--color-text);
	}
}
```

```css
/* Bad: unlayered CSS overrides every @layer unexpectedly */
@layer utilities {
	.hidden {
		display: none;
	}
}

.modal {
	display: flex; /* unlayered: beats @layer utilities and breaks .hidden */
}

/* Good: keep component styles inside @layer components */
@layer components {
	.modal {
		display: flex;
	}
}
```

## Seguridad y rendimiento

- Los estilos sin `@layer` siempre vencen a los estilos con `@layer`: al importar librerías de terceros, envuélvelas en `@import url('lib.css') layer(vendor);` para controlarlas sin `!important`.
- Recuerda que `!important` **invierte** el orden de `@layer`: un `!important` en una capa temprana (`reset`) gana a un `!important` en una capa tardía (`utilities`).

## Al revisar código de IA

- [ ] ¿La IA metió `!important` para "arreglar" una propiedad que no se aplicaba?
- [ ] ¿Usa selectores de ID (`#header .btn`) o anidaciones de 4+ niveles?
- [ ] ¿Mezcla reglas sin `@layer` con `@layer utilities`, impidiendo que las utilidades sobreescriban componentes?
- [ ] ¿Duplica selectores complejos en vez de usar `@layer` o `:where()`?

## Referencias

- [MDN: Cascade layers (@layer)](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer)
- [MDN: Specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity)
