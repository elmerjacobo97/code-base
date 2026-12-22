# Configuración v4 y @theme

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/fundamentos/configuracion-v4-y-theme/

## Buenas prácticas

- Comprueba `package.json` antes de configurar: en **Tailwind v4** usa `@import "tailwindcss";`, `@theme`, `@custom-variant` y `@tailwindcss/vite` (o `@tailwindcss/postcss`); reserva `tailwind.config.*` y `@tailwind base/components/utilities` solo para proyectos que sigan en **v3**.
- Usa `@theme inline` cuando un token de Tailwind apunte a una CSS variable que cambia según el tema (`:root` vs `[data-theme="dark"]` o `.dark`): evita que el valor quede resuelto de forma estática.
- Define tus **tokens semánticos** (`--color-surface`, `--color-foreground`, `--color-muted`, `--color-danger`) en `@theme` para no esparcir valores arbitrarios (`bg-[#141413]`) por los componentes.
- Personaliza estilos globales de etiquetas (`html`, `body`, `h1`) siempre dentro de `@layer base { ... }`, nunca fuera de capa (en v4 el CSS sin capa pisa todas las utilidades).

## Seguridad y rendimiento

- En Tailwind v4, `@tailwindcss/vite` compila mucho más rápido que el pipeline clásico de PostCSS y ya incluye transformación de sintaxis moderna (nesting, prefijos de navegador, `oklch` fallbacks) sin plugins adicionales.
- Evita usar `@import` de hojas CSS gigantes externas sin envolverlas en una capa si no controlas su especificidad.

## Checklist de revisión

- [ ] ¿La IA generó `tailwind.config.js` y `@tailwind base/components/utilities` en un proyecto con Tailwind v4?
- [ ] ¿Escribió resets globales (`* { margin: 0; padding: 0; }`) fuera de `@layer base`, rompiendo `p-*` y `m-*` en v4?
- [ ] ¿Referenció variables dinámicas de tema dentro de `@theme` sin `inline`, provocando que el cambio de tema no actualice el color?
- [ ] ¿Esparce colores hex arbitrarios (`bg-[#1a1a1a]`) en lugar de definir tokens semánticos en `@theme`?
