# Color, contraste y movimiento

Referencia: https://codebase.elmerjacobo.dev/accesibilidad/diseno/color-contraste-y-movimiento/

## Buenas prácticas

- **Comprueba el contraste en el diseño**, no al final; incluye `placeholder`, estados hover, foco y deshabilitado cuando transmiten información.
- **Dos canales para todo estado**: color + texto, ícono, forma o patrón. Los enlaces dentro de texto deben distinguirse más que por el color.
- **Define objetivos de al menos 24 px** con `min-block-size`/`padding` (no con `height` fijo) y mayores con `pointer: coarse`.
- **Usa unidades relativas** (`rem`, `em`) para texto y permite zoom; no deshabilites el escalado del viewport.
- **Respeta `prefers-reduced-motion`**, y deja una versión estática por defecto cuando el movimiento no aporta información.
- **Ofrece un botón de pausa** para cualquier movimiento automático de más de 5 s; `prefers-reduced-motion` no lo sustituye.
- **Soporta modo oscuro y alto contraste**: `prefers-color-scheme`, `prefers-contrast` y `forced-colors` (en ese modo las sombras y fondos degradados desaparecen: no los uses para transmitir bordes o estados).
- **Al desactivar una animación, el elemento queda en su estado final**, no oculto a `opacity: 0`.

## Seguridad y rendimiento

- Las animaciones que parpadean más de tres veces por segundo pueden provocar convulsiones: no las uses, **aunque el usuario no haya pedido reducir el movimiento**.
- Anima `transform` y `opacity` (compositor) en lugar de propiedades que fuerzan layout; mejora el rendimiento y reduce el mareo.
- `forced-color-adjust: none` solo donde el color sea información esencial (un selector de color), no por estética.

## Checklist de revisión

- [ ] ¿Hay grises claros (`text-gray-400`, `#aaa`) sobre fondo blanco o textos pequeños con poco contraste?
- [ ] ¿Algún estado (error, éxito, activo) se comunica **solo** con color?
- [ ] ¿Los botones e íconos clicables miden al menos 24×24 px?
- [ ] ¿Las animaciones automáticas respetan `prefers-reduced-motion` y tienen pausa si duran más de 5 s?
- [ ] ¿El viewport o el CSS impiden hacer zoom?
