# Flexbox

Referencia: https://codebase.elmerjacobo.dev/css/layout/flexbox/

## Buenas prácticas

- Usa Flexbox para distribución **en un solo eje** guiada por el contenido; si necesitas filas y columnas alineadas entre sí, usa **CSS Grid**.
- Usa `gap` (y `row-gap` / `column-gap`) en lugar de márgenes entre elementos hijos.
- Añade `min-inline-size: 0` (o `min-width: 0`) en cualquier flex item que contenga texto truncable, bloques de código o tablas con scroll horizontal.
- Marca con `flex-shrink: 0` iconos, avatares y botones fijos para que un texto largo adyacente no los aplaste.
- Prefiere `flex: 1` (`1 1 0%`) cuando quieras columnas iguales, o `flex: 1 1 auto` cuando deban partir del tamaño natural de su contenido.

## Seguridad y rendimiento

- Evita reordenar contenido interactivo con `order` cuando cambie el orden visual respecto al DOM: rompe la navegación por teclado (`Tab`) y la lectura en lectores de pantalla (WCAG).
- Evita `justify-content: center` sin `safe center` en contenedores con scroll: cuando el contenido supera al contenedor, el inicio queda inaccesible fuera del borde izquierdo/superior.

## Checklist de revisión

- [ ] ¿Falta `min-width: 0` en un flex item con `text-overflow: ellipsis` o contenido ancho (`<pre>`, tablas)?
- [ ] ¿Usa `display: flex; flex-wrap: wrap` + `width: calc(...)` para montar una cuadrícula donde Grid sería más limpio?
- [ ] ¿Olvida `flex-shrink: 0` en iconos o avatares junto a textos largos?
- [ ] ¿Usa `order` alterando el orden de tabulación respecto al orden visual?
