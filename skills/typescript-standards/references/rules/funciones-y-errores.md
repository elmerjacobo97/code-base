# Funciones, callbacks y tipado de errores

Referencia: https://codebase.elmerjacobo.dev/typescript/funciones-y-errores/

## Buenas prácticas

- En callbacks usa `() => void` (no `() => undefined`): permite pasar arrow functions concisas (`() => list.push(x)`) sin errores artificiales.
- Prefiere parámetros con uniones (`number | string`) frente a sobrecargas cuando el tipo de retorno no dependa del parámetro.
- Aplica un enfoque híbrido de errores: usa `throw` con `Error` y `{ cause }` por defecto, y reserva una unión discriminada (`{ ok: true; data: T } | { ok: false; error: E }`) para fallos esperados de negocio (pagos, permisos, validación).
- Encadena siempre el error original con `new Error('contexto', { cause: error })` para no perder el stack trace real en producción.
- Crea subclases de `Error` (`class HttpError extends Error`) solo cuando el llamador necesite distinguirlas con `instanceof` o leer metadatos estructurados (`status`, `code`).

## Seguridad y rendimiento

- **Cross-realm `instanceof Error`**: si un error viene de un `iframe`, Worker o VM distinta, `error instanceof Error` puede devolver `false`. En ES2024+ existe `Error.isError(value)` (o comprobar `typeof value === 'object' && value !== null && 'message' in value`).
- Nunca devuelvas `error.stack` ni `error.cause` crudos en respuestas HTTP al cliente: expone rutas internas y detalles de infraestructura.

## Checklist de revisión

- [ ] ¿Usa `catch (error: any)` en lugar de hacer narrowing sobre `unknown`?
- [ ] ¿Re-lanza `throw new Error('Failed')` perdiendo el error original por omitir `{ cause: error }`?
- [ ] ¿Escribe 4 sobrecargas donde un parámetro con unión o genérico sería más claro y mantenible?
- [ ] ¿Declara callbacks con `Function` genérico (equivale a `any` en parámetros y retorno) en lugar de una firma concreta `(...args) => void`?
