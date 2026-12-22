# Tipos básicos

Referencia: https://codebase.elmerjacobo.dev/typescript/tipos-basicos/

## Buenas prácticas

- Deja que TypeScript infiera variables locales y funciones internas; anota parámetros y retornos de funciones exportadas.
- Usa `unknown` en lugar de `any` para datos de origen incierto.
- Usa uniones de literales (`'admin' | 'editor'`) en lugar de `string` genérico.
- Usa `type` por defecto para todo; reserva `interface` para _module augmentation_ o contratos extensibles de clases (evita _declaration merging_ accidental).
- Prefiere `undefined` en tu código propio y acepta `null` solo en fronteras externas (DB, APIs JSON, DOM).
- Usa `readonly` en estructuras compartidas o de configuración para evitar mutaciones accidentales, sin añadir ruido en variables internas triviales.

## Seguridad y rendimiento

- Los tipos no protegen de inputs maliciosos: valida en runtime todo lo que entra (requests, formularios, JSON, variables de entorno).
- Tipos muy complejos (condicionales recursivos) ralentizan el editor y el build.

## Checklist de revisión

- [ ] ¿Hay `any` o `as Tipo` para "hacer que compile"?
- [ ] ¿Se tipan respuestas de API sin validarlas?
- [ ] ¿Se usa `string` donde una unión de literales sería más precisa?
- [ ] ¿Usa `@ts-ignore`? Prefiere `@ts-expect-error` con un comentario del motivo, o mejor, arregla el tipo.
