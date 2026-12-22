# Selectores modernos y nesting

Referencia: https://codebase.elmerjacobo.dev/css/moderno/selectores-modernos-y-nesting/

## Buenas prácticas

- Usa `:has()` para adaptar contenedores al estado o presencia de sus hijos (formularios, tarjetas con/sin imagen, cabeceras con menús abiertos) en lugar de sincronizar clases con JavaScript.
- Limita el **CSS Nesting nativo a máximo 2–3 niveles** (principalmente estados `&:hover`, `&:focus-visible`, `@media` y `@container`): anidar más profundo acopla el CSS a la estructura HTML y dispara la especificidad.
- Usa atributos de estado semánticos (`[aria-expanded="true"]`, `[aria-current="page"]`, `[data-state="open"]`) en lugar de clases arbitrarias `.is-open` que duplican accesibilidad y estilo.
- Prefiere `:user-invalid` frente a `:invalid` para no pintar formularios en rojo en cuanto carga la página.
- Usa `accent-color` para teñir checkboxes, radios y sliders nativos con el color de tu marca sin reescribirlos desde cero.

## Seguridad y rendimiento

- `:has()` es muy rápido en navegadores modernos, pero aplicarlo en `:root` o `body` combinado con selectores muy amplios (`*`) obliga a reevaluar subárboles grandes en cada mutación del DOM o `hover`. Acótalo siempre al componente más cercano.
- Recuerda que `&` en CSS Nesting adopta la especificidad más alta del selector padre (como `:is()`): si el padre tiene `#id, .clase`, toda la regla anidada hereda especificidad de ID.

## Checklist de revisión

- [ ] ¿Anida CSS 4+ niveles replicando toda la jerarquía HTML (`div > ul > li > a`)?
- [ ] ¿Usa JavaScript para añadir clases `.has-error` o `.has-image` donde `:has()` lo resuelve nativamente?
- [ ] ¿Usa `:invalid` (marcando errores antes de escribir) en lugar de `:user-invalid`?
- [ ] ¿Aplica un `:has()` global en `body` o `:root` sobre eventos frecuentes como `:hover`?
