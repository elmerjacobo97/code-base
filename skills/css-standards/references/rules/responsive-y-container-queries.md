# Responsive y Container Queries

Referencia: https://codebase.elmerjacobo.dev/css/layout/responsive-y-container-queries/

## Buenas prácticas

- Escribe estilos **mobile-first** (`@media (width >= ...)`): la base es el caso más simple y solo añades complejidad al haber más espacio.
- Usa **`@media`** para el esqueleto global de la página (sidebar, columnas principales) y **`@container`** para componentes reutilizables (tarjetas, widgets, tablas).
- Define breakpoints según **dónde se rompe el contenido** (y en `rem`), nunca por modelos concretos de teléfonos (`375px`, `414px`).
- En `clamp()` para `font-size`, combina siempre `rem` con `vw`/`cqi` (`1.2rem + 2.5vw`) y nunca pongas solo `vw` puro (`5vw`), porque impide que el usuario haga zoom al texto.
- Evita `container-type: size` (que exige altura explícita y suele colapsar la altura a `0`); usa `container-type: inline-size`.

## Seguridad y rendimiento

- Los `@container` queries no pueden consultar el propio elemento que declara `container-type`; siempre envuelve o aplica la regla a un hijo para evitar bucles de layout.
- Evita duplicar árboles enteros de HTML (`display: none` en móvil y otro bloque para escritorio): duplica DOM, memoria, peso HTML y enlaces para lectores de pantalla y SEO. Adapta un solo marcado con CSS Grid/Flexbox.

## Checklist de revisión

- [ ] ¿Usa `@media (max-width: ...)` desktop-first con breakpoints mágicos de dispositivos en vez de mobile-first en `rem`?
- [ ] ¿Duplica componentes en el DOM ocultando uno con `display: none` en lugar de reordenar el layout con CSS?
- [ ] ¿Usa `font-size: 4vw` sin `rem` ni `clamp()`, rompiendo el zoom de accesibilidad?
- [ ] ¿Pone `container-type: size` donde corresponde `inline-size`?
