# Promesas

Referencia: https://codebase.elmerjacobo.dev/javascript/asincronia/promesas/

## Buenas prácticas

- Siempre termina una cadena con `.catch()` o maneja el error con `try/catch` y `await`.
- Usa `Promise.all` para tareas independientes; no las encadenes una tras otra.
- Devuelve (`return`) la promesa dentro de `.then()` para no romper la cadena.

## Seguridad y rendimiento

- Una promesa rechazada sin manejar dispara `unhandledrejection`; en Node puede **terminar el proceso**.
- `Promise.all` sobre miles de peticiones puede saturar el servidor: limita la concurrencia (lotes o una librería como `p-limit`).

## Checklist de revisión

- [ ] ¿Comprueba `response.ok` después de `fetch`?
- [ ] ¿Hay cadenas sin `.catch()` ni `try/catch`?
- [ ] ¿Envuelve en `new Promise` algo que ya devuelve una promesa?
- [ ] ¿Usa `Promise.all` cuando un fallo parcial debería tolerarse (`allSettled`)?
