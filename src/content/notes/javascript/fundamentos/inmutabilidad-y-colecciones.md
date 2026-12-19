---
title: Inmutabilidad y colecciones
description: Copia superficial frente a profunda, métodos que no mutan arrays y cuándo usar Map o Set.
level: fundamento
tags: [inmutabilidad, arrays, map, set, structuredClone]
updatedOn: 2026-12-18
order: 5
---

## Qué es

En JavaScript los objetos y arrays se pasan **por referencia**. Mutar una estructura compartida produce bugs silenciosos (componentes que no re-renderizan, estados corruptos o efectos colaterales entre módulos). La **inmutabilidad** consiste en crear nuevas versiones en lugar de alterar el original, y elegir **`Map`/`Set`** cuando necesitas búsquedas rápidas o claves dinámicas.

## Cómo funciona

El operador spread (`{ ...obj }`, `[...arr]`) hace una **copia superficial**: clona el primer nivel, pero los objetos anidados siguen apuntando a la misma dirección de memoria. Para clonar estructuras anidadas de verdad existe `structuredClone()`.

```mermaid
flowchart TD
  A["const copy = { ...user }"] --> B{"¿Nivel 1 o anidado?"}
  B -- "copy.name = 'Ana'" --> C["No afecta a user"]:::ok
  B -- "copy.address.city = 'Lima'" --> D["Muta user.address (misma referencia)"]:::err
```

Además, métodos clásicos de `Array` como `sort()`, `reverse()` y `splice()` **mutan el array original**. Sus equivalentes modernos (`toSorted()`, `toReversed()`, `toSpliced()`, `with()`) devuelven una copia nueva.

## Uso correcto

```js
const prices = [30, 10, 20];

// Non-mutating copy methods (ES2023+)
const ascending = prices.toSorted((a, b) => a - b); // [10, 20, 30]
const updated = prices.with(0, 35); // [35, 10, 20]
// prices is still [30, 10, 20]

// Deep clone without JSON.stringify hacks
const draft = structuredClone({ user: { name: 'Ana', tags: ['pro'] } });
draft.user.tags.push('beta'); // original remains intact
```

## Ejemplo real

Deduplicar elementos y consultar permisos en **O(1)** usando `Set` y `Map` en lugar de `array.includes()` o `array.find()` dentro de un bucle:

```js
const allowedIds = new Set(permissions.map((permission) => permission.resourceId));
const usersById = new Map(users.map((user) => [user.id, user]));

const visibleOrders = orders
	.filter((order) => allowedIds.has(order.resourceId))
	.map((order) => ({
		...order,
		ownerName: usersById.get(order.userId)?.name ?? 'Sin asignar',
	}));
```

## Buenas prácticas

- Prefiere `toSorted()`, `toReversed()` y `toSpliced()` en lugar de `sort()`, `reverse()` y `splice()` cuando no quieras alterar el origen.
- Usa `map` y `filter` para transformaciones simples, `for...of` cuando haya `await`, `return` temprano o lógica multi-paso, y `Object.groupBy()` o `Map` en lugar de `reduce` complejos.
- Usa `structuredClone()` para copias profundas de datos serializables (mantiene `Date`, `Map`, `Set`, `RegExp`; lanza error si hay funciones o nodos DOM).
- Usa `Set` para membresía (`has`) y deduplicación; usa `Map` cuando las claves son dinámicas, no son strings o se añaden/eliminan con frecuencia.

## Errores comunes

```js
// Bad: sort() mutates props/state in place and returns the same reference
function sortedUsers(users) {
	return users.sort((a, b) => a.name.localeCompare(b.name));
}

// Good: toSorted() returns a new array without touching the input
function sortedUsers(users) {
	return users.toSorted((a, b) => a.name.localeCompare(b.name));
}
```

```js
// Bad: JSON round-trip drops undefined, turns Date into string and fails on circular refs
const clone = JSON.parse(JSON.stringify(order));

// Good: structuredClone preserves Date, Map, Set and handles circular references
const clone = structuredClone(order);
```

```js
// Bad: O(n * m) nested lookup inside a loop
const active = orders.filter((order) => activeUserIds.includes(order.userId));

// Good: O(n + m) with Set
const activeIdSet = new Set(activeUserIds);
const active = orders.filter((order) => activeIdSet.has(order.userId));
```

## Seguridad y rendimiento

- **Prototype pollution**: usar un objeto plano (`const cache = {}`) como diccionario con claves controladas por el usuario (`cache[key]`) expone propiedades heredadas como `__proto__` o `constructor`. Usa `new Map()` o `Object.create(null)`.
- No clones estructuras gigantes en cada iteración de un bucle (`reduce` con `{ ...acc, [k]: v }` convierte un proceso O(n) en **O(n²)**); muta un acumulador local recién creado y devuélvelo al final.

## Al revisar código de IA

- [ ] ¿Se llama `.sort()`, `.reverse()` o `.splice()` directamente sobre un parámetro, prop o estado?
- [ ] ¿Usa `JSON.parse(JSON.stringify(...))` cuando `structuredClone()` es más seguro y exacto?
- [ ] ¿Hace `{ ...acc, [item.id]: item }` dentro de un `reduce` sobre listas grandes?
- [ ] ¿Usa un objeto `{}` como mapa de claves provenientes del usuario en lugar de `Map`?

## Referencias

- [MDN: structuredClone()](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone)
- [MDN: Map](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [MDN: Array.prototype.toSorted()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)
