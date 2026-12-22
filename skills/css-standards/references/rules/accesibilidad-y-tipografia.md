# Accesibilidad visual y tipografía

Referencia: https://codebase.elmerjacobo.dev/css/moderno/accesibilidad-y-tipografia/

## Buenas prácticas

- **Nunca elimines el foco** (`outline: none` / `outline: 0`) sin proporcionar un indicador visible equivalente con `:focus-visible`.
- Garantiza contraste **WCAG AA** como mínimo: **4.5:1** en texto normal, **3:1** en texto grande (≥ 18pt / 14pt negrita) y en bordes de inputs/iconos interactivos.
- Limita los bloques de texto corrido a **`60ch`–`70ch`** con `line-height` entre `1.5` y `1.7` (sin unidad, para que escale con el tamaño de fuente).
- Usa `text-wrap: balance` en títulos cortos (`h1`–`h3`) para evitar líneas huérfanas, y `font-variant-numeric: tabular-nums` en tablas, precios y contadores.
- Asegura un área clicable/táctil mínima de **`44px × 44px`** (`2.75rem`) en botones e iconos interactivos en móvil (al menos `24px × 24px` WCAG AA en escritorio denso).
- Incluye una regla global para `@media (prefers-reduced-motion: reduce)`.

## Seguridad y rendimiento

- Evita `text-wrap: balance` en párrafos largos (más de 6 líneas): el navegador limita su efecto y añade coste de cálculo tipográfico; resérvalo para encabezados y subtítulos cortos (`text-wrap: pretty` para párrafos).
- Usa `font-display: swap` (o `optional`) en `@font-face` para evitar texto invisible (FOIT) mientras descargan fuentes web, y evita cargar pesos de fuente que no usas.

## Checklist de revisión

- [ ] ¿Aparece `outline: none` o `outline: 0` sin un reemplazo claro con `:focus-visible`?
- [ ] ¿Hay texto secundario o placeholders con contraste inferior a 4.5:1 (por ejemplo gris claro sobre blanco)?
- [ ] ¿Los botones de solo icono tienen un área táctil menor a `44px × 44px` en móvil o carecen de texto accesible (`aria-label` / `.sr-only`)?
- [ ] ¿Se fija `line-height` en `px` o `user-scalable=no` en el viewport bloqueando el zoom?
- [ ] ¿Falta `@media (prefers-reduced-motion: reduce)` cuando el proyecto incluye animaciones?
