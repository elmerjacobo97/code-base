# Narrowing

Referencia: https://codebase.elmerjacobo.dev/typescript/narrowing/

## Buenas prácticas

- Modela estados con **uniones discriminadas** (`kind`, `status`, `type`) en lugar de muchos campos opcionales.
- Añade el caso `never` en `switch` sobre uniones.
- Prefiere comprobaciones del lenguaje (`typeof`, `in`) a `as`.

## Seguridad y rendimiento

- Un type guard mal escrito es tan peligroso como un `as`: el compilador confía en él. Para datos externos, usa un validador (Zod) en lugar de guards manuales.

## Checklist de revisión

- [ ] ¿Usa `as` donde una comprobación con `typeof`/`in` bastaría?
- [ ] ¿Los `switch` sobre uniones tienen caso `never`?
- [ ] ¿Los type guards comprueban realmente todas las propiedades que prometen?
- [ ] ¿Usa `!` (non-null assertion) para callar errores de `null`?
