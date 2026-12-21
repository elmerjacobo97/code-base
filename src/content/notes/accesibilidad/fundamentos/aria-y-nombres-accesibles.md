---
title: ARIA y nombres accesibles
description: Cuándo usar atributos ARIA como aria-label, aria-labelledby y aria-describedby, y por qué "ningún ARIA es mejor que un ARIA incorrecto".
level: intermedio
tags: [aria, aria-label, nombre-accesible, aria-hidden, roles]
updatedOn: 2026-12-21
order: 3
---

## Qué es

**ARIA** son atributos HTML (`role`, `aria-label`, `aria-expanded`...) que añaden información de accesibilidad cuando el HTML nativo no alcanza. En React se escriben igual, con guion (`aria-label`), no en camelCase.

El **nombre accesible** es el texto que un lector de pantalla anuncia para un control. Un botón sin nombre se oye solo como "botón".

## Cómo funciona

```mermaid
flowchart TD
  A["¿Existe un elemento HTML nativo para esto?"] -- Sí --> B["Úsalo, sin ARIA"]
  A -- No --> C["Usa role + aria-* + teclado"]
  B --> D{"¿Tiene texto visible?"}
  D -- Sí --> E["Ese texto es su nombre"]
  D -- No --> F["aria-label o aria-labelledby"]
```

- **Regla de oro del W3C:** *ningún ARIA es mejor que un ARIA incorrecto*. Un `role` es una **promesa**: `role="button"` promete teclado y foco que debes programar tú.
- Reglas de uso de ARIA: usa el elemento nativo si existe; no cambies su semántica sin necesidad; todo control ARIA debe funcionar con teclado; **nunca** pongas `aria-hidden="true"` ni `role="presentation"` sobre algo enfocable.
- **Orden del nombre**: `aria-labelledby` → `aria-label` → contenido nativo (`<label>`, `alt`, `legend`, `caption`) → texto del contenido → `title`/`placeholder` (último recurso).
- `aria-describedby` aporta información **extra** (ayuda, error), que se anuncia después del nombre.

## Uso correcto

```tsx
// Icon-only control: no visible text, so aria-label gives it a name
<button type="button" aria-label="Cerrar" onClick={onClose}>
	<XIcon aria-hidden="true" />
</button>

// Visible label already exists: reference it instead of duplicating text
<h2 id="settings-title">Ajustes de cuenta</h2>
<section aria-labelledby="settings-title">...</section>

// Extra context announced after the name
<input id="pwd" type="password" aria-describedby="pwd-hint" />
<p id="pwd-hint">Mínimo 8 caracteres.</p>
```

Estado en controles personalizados:

```tsx
<button type="button" aria-expanded={isOpen} aria-controls="menu" onClick={toggle}>
	Menú
</button>
```

## Ejemplo real

Varios botones "Editar" iguales: el lector solo oye "Editar, botón" tres veces. Diferéncialos por su nombre:

```tsx
// Bad: indistinguishable for a screen reader
<button>Editar</button> {/* name */}
<button>Editar</button> {/* address */}

// Good: the accessible name includes the visible text plus context
<button aria-label="Editar nombre">Editar</button>
<button aria-label="Editar dirección">Editar</button>
```

El nombre accesible **debe contener el texto visible tal cual** (criterio 2.5.3): "Editar nombre" lo contiene; "Modificar nombre" no, y rompería el control por voz.

## Buenas prácticas

- **HTML nativo antes que ARIA**: `<button>` en vez de `<div role="button">`, `required` en vez de `aria-required` redundante.
- **`aria-labelledby` si ya hay texto visible**; `aria-label` solo si no lo hay.
- **No incluyas el rol en el nombre** ("Cerrar botón"): el lector ya dice "botón".
- **Comunica estado** con `aria-expanded`, `aria-pressed`, `aria-current`, `aria-invalid` cuando el HTML no lo expresa.
- **Decorativo oculto, informativo nombrado**: ícono decorativo con `aria-hidden="true"`; SVG informativo con `role="img"` y `<title>` o `aria-label`.
- **`disabled` vs `aria-disabled`**: `disabled` saca el control del orden de tabulación; `aria-disabled="true"` lo mantiene enfocable (y tú debes bloquear la acción).

## Errores comunes

```tsx
// Bad: aria-label on a button that already has visible text hides that text from assistive tech
<button aria-label="Enviar formulario de contacto de la página">Enviar</button>

// Good
<button type="submit">Enviar</button>
```

```tsx
// Bad: aria-hidden on something focusable (focus lands on something invisible to the reader)
<button aria-hidden="true">Comprar</button>
```

```tsx
// Bad: redundant or conflicting roles
<nav role="navigation">...</nav>
<ul role="list">...</ul>
<h2 role="tab">...</h2>
```

```tsx
// Bad: placeholder or title as the only name
<input placeholder="Email" />
<button title="Cerrar"><XIcon /></button>
```

## Seguridad y rendimiento

- WebAIM encontró que las páginas **con** ARIA tenían más errores de media (59.1 frente a 42) que las que no lo usaban. No prueba causalidad, pero sí que el ARIA mal puesto es muy común.
- `aria-label` **no se traduce solo**: si tu sitio es multilingüe, tradúcelo como cualquier otro texto.
- Un nombre accesible repetido para acciones distintas (varios "Editar") es un fallo del criterio 4.1.2.

## Al revisar código de IA

- [ ] ¿Hay `role="button"` en un `div`? Debería ser `<button>`.
- [ ] ¿Todo botón o enlace de solo ícono tiene `aria-label` (y el ícono `aria-hidden`)?
- [ ] ¿Hay `aria-label` que **sustituye** un texto visible distinto del que se ve?
- [ ] ¿Hay `aria-hidden="true"` sobre algo enfocable o que contiene enfocables?
- [ ] ¿Hay ARIA redundante (`role="navigation"` en `<nav>`, `aria-required` con `required`)?

## Referencias

- [APG: Read Me First](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)
- [APG: Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/)
- [MDN: aria-hidden](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-hidden)
- [WCAG 4.1.2 Nombre, rol y valor](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
