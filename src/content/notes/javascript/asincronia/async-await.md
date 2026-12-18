---
title: async / await
description: Sintaxis para escribir código asíncrono que se lee como síncrono.
level: fundamento
tags: [async, await, promesas]
updatedOn: 2026-12-18
order: 3
---

## Qué es

`async/await` es sintaxis sobre promesas. Una función `async` **siempre devuelve una promesa**. `await` pausa esa función (no el hilo) hasta que la promesa se resuelve, y devuelve su valor o lanza su error.

## Cómo funciona

```mermaid
sequenceDiagram
  participant Caller as Código que llama
  participant Fn as loadProfile()
  participant API as Servidor
  Caller->>Fn: loadProfile()
  Fn->>API: await fetch('/me')
  Fn-->>Caller: devuelve Promise (pending)
  Note over Caller: El hilo sigue libre
  API-->>Fn: respuesta
  Fn-->>Caller: Promise resuelta con el perfil
```

Todo lo que va después de un `await` se ejecuta como una microtask cuando la promesa se resuelve.

## Uso correcto

```js
async function loadProfile(userId) {
	const response = await fetch(`/api/users/${userId}`);
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return response.json();
}
```

## Ejemplo real

Peticiones independientes: en paralelo, no en serie.

```js
// Bad: sequential: total time = sum of both requests
const user = await fetchUser(id);
const orders = await fetchOrders(id);

// Good: parallel: total time = the slowest request
const [user, orders] = await Promise.all([fetchUser(id), fetchOrders(id)]);
```

## Buenas prácticas

- Usa `await` en serie solo cuando una petición depende del resultado de otra.
- Captura errores donde puedas **hacer algo** con ellos (mostrar un mensaje, reintentar), no en cada función.
- Usa `for...of` con `await` si necesitas procesar en orden; `Promise.all` + `map` si no.

## Errores comunes

```js
// Bad: forEach does not wait for async callbacks
items.forEach(async (item) => await save(item));
console.log('done'); // runs before anything is saved

// Good: sequential
for (const item of items) await save(item);

// Good: parallel
await Promise.all(items.map(save));
```

```js
// Bad: forgetting await: you get a Promise, not the data
const user = fetchUser(id);
user.name; // undefined

// Good
const user = await fetchUser(id);
```

```js
// Bad: return without await inside try: the rejection escapes the catch
try {
	return fetchUser(id);
} catch (error) {
	/* never runs for async errors */
}

// Good
try {
	return await fetchUser(id);
} catch (error) {
	/* handled */
}
```

## Seguridad y rendimiento

- Las cascadas de `await` innecesarias son una causa frecuente de lentitud en endpoints y Server Components.
- Añade un **timeout** a peticiones externas (`AbortSignal.timeout(5000)`) para que un servicio lento no bloquee tu función indefinidamente.

## Al revisar código de IA

- [ ] ¿Hay `await` en serie sobre peticiones independientes?
- [ ] ¿Usa `async` dentro de `forEach`?
- [ ] ¿Falta algún `await` (variables que son promesas sin querer)?
- [ ] ¿Las llamadas a servicios externos tienen timeout?

## Referencias

- [MDN: async function](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN: AbortSignal.timeout](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static)
