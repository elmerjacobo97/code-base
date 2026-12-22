# Cascada, especificidad y @layer

Referencia: https://codebase.elmerjacobo.dev/css/fundamentos/cascada-especificidad-y-layers/

## Buenas prácticas

- Declara el orden de `@layer` en una sola línea al principio de tu CSS principal (`@layer reset, base, components, utilities;`).
- Mantén la especificidad plana: **una sola clase semántica** (`.card-title`) en lugar de cadenas largas (`.sidebar ul li a span`).
- Nunca uses selectores de ID (`#nav`) para dar estilos; reserva `id` para anclas, formularios (`for`) y atributos ARIA.
- Usa `:where()` en resets y estilos base para que cualquier clase de componente los sobreescriba sin pelear con la especificidad.
- Evita `!important` en código de aplicación: suele tapar un problema de orden de capas o de especificidad inflada (solo se justifica en utilidades muy concretas como `.sr-only` o `prefers-reduced-motion`).

## Seguridad y rendimiento

- Los estilos sin `@layer` siempre vencen a los estilos con `@layer`: al importar librerías de terceros, envuélvelas en `@import url('lib.css') layer(vendor);` para controlarlas sin `!important`.
- Recuerda que `!important` **invierte** el orden de `@layer`: un `!important` en una capa temprana (`reset`) gana a un `!important` en una capa tardía (`utilities`).

## Checklist de revisión

- [ ] ¿La IA metió `!important` para "arreglar" una propiedad que no se aplicaba?
- [ ] ¿Usa selectores de ID (`#header .btn`) o anidaciones de 4+ niveles?
- [ ] ¿Mezcla reglas sin `@layer` con `@layer utilities`, impidiendo que las utilidades sobreescriban componentes?
- [ ] ¿Duplica selectores complejos en vez de usar `@layer` o `:where()`?
