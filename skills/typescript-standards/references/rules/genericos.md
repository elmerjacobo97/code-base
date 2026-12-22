# Genéricos

Referencia: https://codebase.elmerjacobo.dev/typescript/genericos/

## Buenas prácticas

- Usa nombres descriptivos cuando haya más de uno: `<Item, Key extends keyof Item>` en lugar de `<T, U>`.
- Si el genérico aparece una sola vez en la firma, probablemente no lo necesitas.
- Deja que se infiera; pásalo explícito solo cuando no se pueda inferir.

## Seguridad y rendimiento

- Un genérico sobre `fetch` o `JSON.parse` da una falsa sensación de seguridad: el tipo es una promesa que nadie comprueba.
- Genéricos anidados y condicionales profundos degradan el rendimiento del compilador.

## Checklist de revisión

- [ ] ¿Hay genéricos usados una sola vez en la firma?
- [ ] ¿Se usa `getJson<T>` con datos externos sin validación?
- [ ] ¿Faltan restricciones (`extends`) que harían el código más seguro?
