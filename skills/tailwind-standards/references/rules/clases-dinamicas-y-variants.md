# Clases dinámicas, cn() y variantes

Referencia: https://codebase.elmerjacobo.dev/tailwindcss/patrones/clases-dinamicas-y-variants/

## Buenas prácticas

- Usa **`cn()` (`clsx` + `tailwind-merge`)** en componentes reutilizables que acepten `className` o `class` externo; no hace falta envolver cada `<div>` estático que no recibe overrides.
- Modela variantes finitas con un diccionario `as const` / `Record<Variant, string>` o con `cva` (_class-variance-authority_) cuando el componente tenga múltiples ejes (por ejemplo `variant` × `size`).
- Estiliza estados de UI directamente desde atributos semánticos (`aria-[current=page]:*`, `aria-expanded:*`, `data-[state=open]:*`, `disabled:*`, `invalid:*`) en lugar de ternarios anidados en JS.
- Usa `group` / `group/nombre` (grupos nombrados) cuando anides componentes con `group-hover:` para que el hover del hijo no active estilos del padre por accidente.
- Si defines tokens personalizados en `@theme` con nombres ambiguos para `tailwind-merge` (por ejemplo `text-body` frente a `text-danger`), configura `extendTailwindMerge` o evita mezclar prefijos ambiguos.

## Seguridad y rendimiento

- `tailwind-merge` corre en runtime en el cliente (~7 KB gzip): es insignificante en componentes reutilizables, pero evita llamarlo miles de veces por frame en bucles de animaciones o tablas virtualizadas donde las clases son fijas.
- En listas grandes, recuerda usar **grupos nombrados** (`group/row` + `group-hover/row:opacity-100`) en lugar de `group` sin nombre para no acoplar contenedores anidados.

## Checklist de revisión

- [ ] ¿Acepta `className` en un componente reutilizable y lo concatena con `` `... ${className}` `` sin `cn()` / `tailwind-merge`?
- [ ] ¿Escribe ternarios anidados ilegibles para estados que `disabled:*`, `aria-*:` o `data-[state=*]:*` resuelven declarativamente?
- [ ] ¿Anida dos `group` sin nombre, provocando que el hover de un elemento padre dispare efectos en hijos no relacionados?
- [ ] ¿Envuelve en `cn()` cadenas completamente estáticas sin props ni condiciones?
