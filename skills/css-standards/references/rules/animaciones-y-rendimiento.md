# Animaciones y rendimiento visual

Referencia: https://codebase.elmerjacobo.dev/css/moderno/animaciones-y-rendimiento/

## Buenas prácticas

- Anima siempre `transform` y `opacity`; evita animar `top`, `left`, `width`, `height`, `margin` o `padding`.
- Lista explícitamente las propiedades en `transition` (`transition: transform 150ms ease, opacity 150ms ease`); nunca uses `transition: all`.
- Mantén las micro-interacciones de UI cortas (`120ms`–`250ms`): animaciones lentas hacen que la app se sienta pesada.
- Usa `content-visibility: auto` acompañado de `contain-intrinsic-size` en listas largas de elementos pesados fuera del viewport.
- Respeta siempre `@media (prefers-reduced-motion: reduce)` eliminando o reduciendo desplazamientos y animaciones continuas.

## Seguridad y rendimiento

- Abusar de `will-change` o `backdrop-filter: blur(...)` en decenas de tarjetas simultáneas dispara el consumo de memoria GPU y calienta móviles de gama media.
- Las animaciones que cambian el tamaño o posición de elementos en el flujo normal generan **CLS** (Cumulative Layout Shift) y penalizan Core Web Vitals.

## Checklist de revisión

- [ ] ¿Usa `transition: all` en lugar de enumerar solo las propiedades necesarias?
- [ ] ¿Anima `top`/`left`/`margin`/`width`/`height` en lugar de `transform`?
- [ ] ¿Pone `will-change: transform` de forma permanente en clases genéricas o listas de tarjetas?
- [ ] ¿Falta el manejo de `@media (prefers-reduced-motion: reduce)` en animaciones o transiciones notables?
