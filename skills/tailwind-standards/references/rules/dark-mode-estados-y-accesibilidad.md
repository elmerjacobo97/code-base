# Dark mode, estados y accesibilidad en Tailwind

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/patrones/dark-mode-estados-y-accesibilidad/

## Buenas prácticas

- Prefiere **tokens semánticos** (`bg-surface`, `text-foreground`, `text-muted`, `border-border`) sobre pares repetitivos `bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100`; reserva `dark:` para excepciones puntuales (sombras, opacidad de imágenes o bordes sutiles).
- **Nunca uses `outline-none` / `focus:outline-none`** sin añadir un indicador visible con `focus-visible:outline-2 focus-visible:outline-offset-2` o `focus-visible:ring-2`.
- Añade `motion-reduce:transition-none` o `motion-reduce:animate-none` en elementos con `animate-*` (`animate-bounce`, `animate-spin` decorativo, `animate-pulse`) o transiciones de movimiento (`translate-*`, `scale-*`).
- Usa `transition-colors`, `transition-opacity` o `transition-transform` en lugar de `transition-all`.
- Usa `sr-only` (o `aria-label`) en botones de solo icono y `aria-hidden="true"` en el `<svg>` decorativo; asegura `min-h-11 min-w-11` (`44px`) en controles táctiles de móvil.
- Usa `text-balance` en títulos cortos, `max-w-prose` (`65ch`) en lectura y `tabular-nums` en tablas y contadores.

## Seguridad y rendimiento

- `animate-pulse` o `animate-spin` corriendo indefinidamente en decenas de tarjetas ocultas consume batería y GPU; aplícalos solo a estados de carga reales y desactívalos con `motion-reduce:animate-none`.
- Mantén el contraste de colores `text-muted` / placeholders en ≥ 4.5:1 (por ejemplo `text-zinc-500` sobre `bg-white` suele quedarse justo en el límite; compruébalo en ambos temas).

## Checklist de revisión

- [ ] ¿Pone `focus:outline-none` sin un reemplazo `focus-visible:outline-*` o `focus-visible:ring-*`?
- [ ] ¿Usa `transition-all` en lugar de `transition-colors` / `transition-transform` / `transition-opacity`?
- [ ] ¿Repite decenas de `bg-white dark:bg-zinc-900` olvidando el `dark:` en textos, bordes o hovers internos?
- [ ] ¿Usa `animate-bounce`/`animate-pulse` o desplazamientos sin `motion-reduce:`?
- [ ] ¿Deja botones solo-icono sin `sr-only`/`aria-label` o con áreas táctiles diminutas (`p-1`)?
