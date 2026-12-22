# ARIA y nombres accesibles

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/fundamentos/aria-y-nombres-accesibles/

## Buenas prácticas

- **HTML nativo antes que ARIA**: `<button>` en vez de `<div role="button">`, `required` en vez de `aria-required` redundante.
- **`aria-labelledby` si ya hay texto visible**; `aria-label` solo si no lo hay.
- **No incluyas el rol en el nombre** ("Cerrar botón"): el lector ya dice "botón".
- **Comunica estado** con `aria-expanded`, `aria-pressed`, `aria-current`, `aria-invalid` cuando el HTML no lo expresa.
- **Decorativo oculto, informativo nombrado**: ícono decorativo con `aria-hidden="true"`; SVG informativo con `role="img"` y `<title>` o `aria-label`.
- **`disabled` vs `aria-disabled`**: `disabled` saca el control del orden de tabulación; `aria-disabled="true"` lo mantiene enfocable (y tú debes bloquear la acción).

## Seguridad y rendimiento

- WebAIM encontró que las páginas **con** ARIA tenían más errores de media (59.1 frente a 42) que las que no lo usaban. No prueba causalidad, pero sí que el ARIA mal puesto es muy común.
- `aria-label` **no se traduce solo**: si tu sitio es multilingüe, tradúcelo como cualquier otro texto.
- Un nombre accesible repetido para acciones distintas (varios "Editar") es un fallo del criterio 4.1.2.

## Checklist de revisión

- [ ] ¿Hay `role="button"` en un `div`? Debería ser `<button>`.
- [ ] ¿Todo botón o enlace de solo ícono tiene `aria-label` (y el ícono `aria-hidden`)?
- [ ] ¿Hay `aria-label` que **sustituye** un texto visible distinto del que se ve?
- [ ] ¿Hay `aria-hidden="true"` sobre algo enfocable o que contiene enfocables?
- [ ] ¿Hay ARIA redundante (`role="navigation"` en `<nav>`, `aria-required` con `required`)?
