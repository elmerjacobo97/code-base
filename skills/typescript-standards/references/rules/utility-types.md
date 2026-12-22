# Utility types

Referencia: https://codebase.elmerjacobo.dev/typescript/utility-types/

## Buenas prácticas

- Deriva tipos en lugar de duplicarlos: si cambias `User`, todo lo derivado se actualiza.
- Usa `Record<Union, Value>` para mapas que deben cubrir todos los casos.
- Si usas Zod, deriva el tipo del schema con `z.infer<typeof schema>`: el schema es la fuente de verdad.

## Seguridad y rendimiento

- `Omit<User, 'passwordHash'>` evita exponer el campo **en tipos**, pero no en runtime: si devuelves el objeto completo de la base de datos, el hash viaja igual. Selecciona campos explícitamente al serializar.

## Checklist de revisión

- [ ] ¿Hay interfaces casi idénticas que podrían derivarse de una sola?
- [ ] ¿Se usa `Partial` para "que compile" en funciones que necesitan campos obligatorios?
- [ ] ¿Se oculta un campo sensible solo a nivel de tipo, pero se envía igual?
