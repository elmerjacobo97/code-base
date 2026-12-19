---
title: Scope y closures
description: Dónde vive una variable y por qué una función recuerda su entorno.
level: fundamento
tags: [scope, closures, let, const]
updatedOn: 2026-12-18
order: 2
---

## Qué es

El **scope** define desde dónde se puede acceder a una variable. Un **closure** es una función que recuerda las variables del scope donde fue creada, incluso cuando se ejecuta fuera de él.

## Cómo funciona

JavaScript usa **scope léxico**: lo que una función puede ver depende de dónde está escrita, no de dónde se llama. Cada bloque `{}` crea un scope para `let` y `const`; `var` solo respeta el scope de función.

```mermaid
flowchart TB
  G["Scope global<br/>const apiUrl"] --> F["function createCounter()<br/>let count = 0"]
  F --> I["() => ++count<br/>(closure: ve count y apiUrl)"]
```

Cuando JS busca una variable, sube por esta cadena de scopes hasta encontrarla o lanzar `ReferenceError`.

## Uso correcto

```js
function createCounter() {
	let count = 0; // private: only reachable through the returned functions
	return {
		increment: () => ++count,
		current: () => count,
	};
}

const counter = createCounter();
counter.increment();
counter.current(); // 1
```

## Ejemplo real

Un `debounce` depende de un closure que guarda el temporizador entre llamadas:

```js
function debounce(callback, delayMs) {
	let timeoutId;
	return (...args) => {
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => callback(...args), delayMs);
	};
}

searchInput.addEventListener('input', debounce(fetchResults, 300));
```

Los hooks de React (`useState`, `useEffect`) también funcionan gracias a closures.

## Buenas prácticas

- Usa `const` por defecto y `let` solo si reasignas. Evita `var`.
- Usa closures para encapsular estado privado en lugar de variables globales.
- Mantén los scopes pequeños: declara la variable lo más cerca posible de su uso.

## Errores comunes

```js
// Bad: var is function-scoped: every callback sees the same i
for (var i = 0; i < 3; i++) {
	setTimeout(() => console.log(i)); // 3, 3, 3
}

// Good: let creates a new binding per iteration
for (let i = 0; i < 3; i++) {
	setTimeout(() => console.log(i)); // 0, 1, 2
}
```

```js
// Bad: stale closure in React: count is frozen at the first render
useEffect(() => {
	const id = setInterval(() => setCount(count + 1), 1000);
	return () => clearInterval(id);
}, []);

// Good: functional update reads the latest value
useEffect(() => {
	const id = setInterval(() => setCount((previous) => previous + 1), 1000);
	return () => clearInterval(id);
}, []);
```

## Seguridad y rendimiento

- Nunca uses `eval()`, `new Function()` ni `setTimeout("código")` con strings: permiten ejecución arbitraria de código y rompen optimizaciones del motor.
- Un closure mantiene vivas en memoria las variables que referencia. Si guardas closures en listeners o caches globales sin limpiarlos, provocas **fugas de memoria**.
- Elimina listeners (`removeEventListener`) y temporizadores al desmontar componentes.

## Al revisar código de IA

- [ ] ¿Aparece `var`? Sustitúyelo por `let`/`const`.
- [ ] En React: ¿un `useEffect` o `useCallback` lee estado que no está en sus dependencias?
- [ ] ¿Se registran listeners o intervalos sin limpieza?

## Referencias

- [MDN: Closures](https://developer.mozilla.org/es/docs/Web/JavaScript/Closures)
- [MDN: let](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Statements/let)
