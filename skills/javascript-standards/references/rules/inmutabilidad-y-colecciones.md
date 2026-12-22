# Inmutabilidad y colecciones

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/inmutabilidad-y-colecciones/

## Buenas prácticas

- Prefiere `toSorted()`, `toReversed()` y `toSpliced()` en lugar de `sort()`, `reverse()` y `splice()` cuando no quieras alterar el origen.
- Usa `map` y `filter` para transformaciones simples, `for...of` cuando haya `await`, `return` temprano o lógica multi-paso, y `Object.groupBy()` o `Map` en lugar de `reduce` complejos.
- Usa `structuredClone()` para copias profundas de datos serializables (mantiene `Date`, `Map`, `Set`, `RegExp`; lanza error si hay funciones o nodos DOM).
- Usa `Set` para membresía (`has`) y deduplicación; usa `Map` cuando las claves son dinámicas, no son strings o se añaden/eliminan con frecuencia.

## Seguridad y rendimiento

- **Prototype pollution**: usar un objeto plano (`const cache = {}`) como diccionario con claves controladas por el usuario (`cache[key]`) expone propiedades heredadas como `__proto__` o `constructor`. Usa `new Map()` o `Object.create(null)`.
- No clones estructuras gigantes en cada iteración de un bucle (`reduce` con `{ ...acc, [k]: v }` convierte un proceso O(n) en **O(n²)**); muta un acumulador local recién creado y devuélvelo al final.

## Checklist de revisión

- [ ] ¿Se llama `.sort()`, `.reverse()` o `.splice()` directamente sobre un parámetro, prop o estado?
- [ ] ¿Usa `JSON.parse(JSON.stringify(...))` cuando `structuredClone()` es más seguro y exacto?
- [ ] ¿Hace `{ ...acc, [item.id]: item }` dentro de un `reduce` sobre listas grandes?
- [ ] ¿Usa un objeto `{}` como mapa de claves provenientes del usuario en lugar de `Map`?
