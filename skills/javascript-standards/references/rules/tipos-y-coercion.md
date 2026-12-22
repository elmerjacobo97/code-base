# Tipos y coerción

Referencia: https://codebase.elmerjacobo.dev/javascript/fundamentos/tipos-y-coercion/

## Buenas prácticas

- Usa siempre `===` y `!==`.
- Convierte de forma explícita con `Number()`, `String()`, `Boolean()`.
- Usa `??` para valores por defecto cuando `0` o `''` son válidos.
- Comprueba `NaN` con `Number.isNaN()`, nunca con `=== NaN`.

## Seguridad y rendimiento

- Nunca confíes en el tipo de datos externos (inputs, JSON, query params): valídalos en el borde (p. ej. con Zod).
- Envuelve `JSON.parse()` en `try/catch` cuando el origen no sea de confianza (`localStorage`, cookies, webhooks, payloads externos): un string truncado o corrupto lanza `SyntaxError` síncrono.
- Usa `crypto.randomUUID()` (o `crypto.getRandomValues`) para generar IDs o tokens; nunca uses `Math.random()`.
- Para dinero, usa enteros (céntimos) o `bigint`; los `number` son flotantes IEEE 754.
- `Number.MAX_SAFE_INTEGER` es `2^53 - 1`: IDs más grandes deben ir como `string` o `bigint`.

## Checklist de revisión

- [ ] ¿Usa `==` en algún sitio? Cámbialo a `===`.
- [ ] ¿Usa `||` para valores por defecto donde `0`, `false` o `''` son válidos?
- [ ] ¿Opera con valores de formularios o query params sin convertirlos?
- [ ] ¿Calcula dinero con decimales?
