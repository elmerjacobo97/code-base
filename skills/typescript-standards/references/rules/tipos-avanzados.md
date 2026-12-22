# Tipos avanzados (keyof, mapped, conditional)

Referencia: https://codebase.elmerjacobo.dev/typescript/tipos-avanzados/

## Buenas prácticas

- Usa `as const` + `(typeof LIST)[number]` en lugar de `enum` de TypeScript: no emite código extra y funciona igual en runtime y tipos.
- Comenta la intención de cualquier conditional type complejo y comprueba cómo se ve el tipo inferido al pasar el cursor en el editor.
- Regla práctica: si un tipo tarda más en entenderse que el problema que resuelve, escribe una interfaz explícita más simple.

## Seguridad y rendimiento

- **Coste en el compilador y el IDE**: tipos condicionales recursivos profundos o template literals con combinaciones cartesianas grandes (`${A}-${B}-${C}`) ralentizan `tsc` y pueden disparar `TS2589: Type instantiation is excessively deep`.
- Si necesitas depurar un tipo complejo en tus tests de tipos, mantén pruebas de tipos simples (`satisfies`) en lugar de capas de helpers opacos.

## Checklist de revisión

- [ ] ¿Reimplementa utility types que ya existen (`Awaited`, `ReturnType`, `Parameters`, `NonNullable`)?
- [ ] ¿Duplica listas de strings en una constante y en un `type` manual en vez de usar `as const`?
- [ ] ¿Hay tipos condicionales anidados de 4+ niveles difíciles de leer que pueden simplificarse?
- [ ] ¿Usa `enum` clásico donde un objeto `as const` o una unión literal sería más limpio?
