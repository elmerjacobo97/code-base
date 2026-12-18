---
title: Promesas
description: Qué es una Promise, sus estados y cómo combinar varias.
level: fundamento
tags: [promesas, asincronia]
updatedOn: 2026-12-18
order: 2
---

## Qué es

Una **Promise** representa un valor que estará disponible en el futuro. Empieza `pending` y termina una sola vez en `fulfilled` (con un valor) o `rejected` (con un error).

## Cómo funciona

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> fulfilled: resolve(valor)
  pending --> rejected: reject(error)
  fulfilled --> [*]
  rejected --> [*]
```

`.then()` y `.catch()` devuelven **una promesa nueva**, por eso se pueden encadenar. Sus callbacks siempre se ejecutan como microtasks, nunca de forma síncrona.

## Uso correcto

```js
fetch('/api/orders')
	.then((response) => {
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		return response.json(); // returning a promise chains it
	})
	.then((orders) => renderOrders(orders))
	.catch((error) => showError(error));
```

## Ejemplo real

Combinadores para varias promesas:

| Método               | Resuelve cuando...             | Rechaza cuando...            |
| -------------------- | ------------------------------ | ---------------------------- |
| `Promise.all`        | todas se cumplen               | la primera falla             |
| `Promise.allSettled` | todas terminan (éxito o error) | nunca                        |
| `Promise.race`       | la primera termina             | la primera termina con error |
| `Promise.any`        | la primera se cumple           | todas fallan                 |

```js
// Dashboard: load independent widgets in parallel, tolerate partial failures
const results = await Promise.allSettled([fetchSales(), fetchUsers(), fetchAlerts()]);
const failedWidgets = results.filter((result) => result.status === 'rejected');
```

## Buenas prácticas

- Siempre termina una cadena con `.catch()` o maneja el error con `try/catch` y `await`.
- Usa `Promise.all` para tareas independientes; no las encadenes una tras otra.
- Devuelve (`return`) la promesa dentro de `.then()` para no romper la cadena.

## Errores comunes

```js
// Bad: promise inside then not returned: the chain doesn't wait for it
.then((user) => { saveAudit(user); })

// Good
.then((user) => saveAudit(user))
```

```js
// Bad: "promise constructor anti-pattern": wrapping something that already returns a promise
return new Promise((resolve, reject) => {
	fetch(url).then(resolve).catch(reject);
});

// Good
return fetch(url);
```

```js
// Bad: fetch does not reject on 404/500, only on network errors
const data = await fetch(url).then((response) => response.json());

// Good: check response.ok
```

## Seguridad y rendimiento

- Una promesa rechazada sin manejar dispara `unhandledrejection`; en Node puede **terminar el proceso**.
- `Promise.all` sobre miles de peticiones puede saturar el servidor: limita la concurrencia (lotes o una librería como `p-limit`).

## Al revisar código de IA

- [ ] ¿Comprueba `response.ok` después de `fetch`?
- [ ] ¿Hay cadenas sin `.catch()` ni `try/catch`?
- [ ] ¿Envuelve en `new Promise` algo que ya devuelve una promesa?
- [ ] ¿Usa `Promise.all` cuando un fallo parcial debería tolerarse (`allSettled`)?

## Referencias

- [MDN: Promise](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN: Usar promesas](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide/Using_promises)
