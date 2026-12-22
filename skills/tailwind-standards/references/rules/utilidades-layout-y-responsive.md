# Utilidades, layout y responsive

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/fundamentos/utilidades-layout-y-responsive/

## Buenas prácticas

- Diseña siempre **mobile-first**: clases base para móvil y añade `sm:`, `md:`, `lg:` solo donde cambia el layout.
- Usa **`@container`** + `@sm:`/`@md:`/`@lg:` en tarjetas y widgets reutilizables que puedan aparecer tanto en un sidebar estrecho como en la zona principal.
- Usa `min-w-0` en hijos `flex-1` con `truncate` o `<pre>`, `shrink-0` en iconos/avatares y `min-h-svh` / `min-h-dvh` en lugar de `h-screen` (`100vh`) para pantallas móviles.
- Usa `size-10` en lugar de `w-10 h-10`, `gap-*` en lugar de `space-x-*`/`space-y-*` (que inyectan márgenes con selectores hermanos), y `overflow-x-clip` en ancestros de elementos `sticky`.
- Reserva los valores arbitrarios (`w-[347px]`, `bg-[#123456]`) para excepciones reales de un solo uso (como el track de un layout `lg:grid-cols-[18rem_minmax(0,1fr)]`); si un valor aparece dos o más veces, conviértelo en token de `@theme`.

## Seguridad y rendimiento

- Evita repetir clases contradictorias en el mismo elemento (`p-4 p-6`, `block flex`): el resultado depende del orden en la hoja generada, no del orden en que las escribiste en `class`.
- No uses `!` (`bg-red-500!` en v4 o `!bg-red-500` en v3) para tapar conflictos de clases entre un componente padre y su hijo: usa `tailwind-merge`.

## Checklist de revisión

- [ ] ¿Usa `h-screen` en layouts principales o modales en lugar de `min-h-svh` / `max-h-dvh`?
- [ ] ¿Combina `flex-1` + `truncate` sin `min-w-0`, o pone un icono sin `shrink-0`?
- [ ] ¿Abusa de valores arbitrarios repetidos (`bg-[#1a1a1a]`, `text-[13px]`, `rounded-[11px]`) en lugar de tokens o escala estándar?
- [ ] ¿Usa `bg-gradient-to-*` o `bg-[var(--x)]` en un proyecto Tailwind v4 donde existen `bg-linear-to-*` y `bg-(--x)`?
- [ ] ¿Usa `overflow-hidden` en un ancestro de un elemento `sticky` en lugar de `overflow-x-clip`?
