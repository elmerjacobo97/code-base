---
title: this
description: Cómo se decide el valor de this según la forma en que se llama una función.
level: intermedio
tags: [this, arrow-functions, bind]
updatedOn: 2026-12-18
order: 3
---

## Qué es

`this` es una referencia al **contexto de ejecución** de una función. Su valor no depende de dónde se define la función, sino de **cómo se llama**. Las arrow functions son la excepción: heredan el `this` de su scope.

## Cómo funciona

```mermaid
flowchart TD
  A{"¿Arrow function?"} -- Sí --> B["this del scope donde se escribió"]
  A -- No --> C{"¿Llamada con new?"}
  C -- Sí --> D["this = objeto nuevo"]
  C -- No --> E{"¿call, apply o bind?"}
  E -- Sí --> F["this = argumento indicado"]
  E -- No --> G{"¿obj.metodo()?"}
  G -- Sí --> H["this = obj"]
  G -- No --> I["this = undefined (strict mode / módulos)"]
```

Los módulos ES y las clases siempre están en strict mode, así que una función suelta recibe `this = undefined`.

## Uso correcto

```js
class Timer {
	seconds = 0;

	start() {
		// arrow function keeps this pointing to the Timer instance
		setInterval(() => this.seconds++, 1000);
	}
}
```

## Ejemplo real

Pasar un método como callback pierde su contexto:

```js
class UserService {
	constructor(httpClient) {
		this.httpClient = httpClient;
	}

	fetchUser(id) {
		return this.httpClient.get(`/users/${id}`);
	}
}

const service = new UserService(httpClient);
ids.map(service.fetchUser); // Bad: this is undefined inside fetchUser
ids.map((id) => service.fetchUser(id)); // Good
```

## Buenas prácticas

- Usa arrow functions para callbacks dentro de métodos.
- Para pasar un método como callback, envuélvelo en una arrow function o usa `.bind(instance)`.
- No uses arrow functions como métodos de objetos literales si necesitas `this` del objeto.

## Errores comunes

```js
// Bad: arrow function as an object method: this is not the object
const cart = {
	items: [],
	count: () => this.items.length, // TypeError
};

// Good: method shorthand
const cart = {
	items: [],
	count() {
		return this.items.length;
	},
};
```

```js
// Bad: event handler loses this
button.addEventListener('click', this.handleClick);

// Good
button.addEventListener('click', () => this.handleClick());
```

## Seguridad y rendimiento

- Crear una arrow function en cada render (React) o cada iteración tiene un coste mínimo; prioriza claridad salvo que un profiler indique lo contrario.
- Guarda la referencia de `.bind()` si luego necesitas `removeEventListener`: cada `bind` crea una función nueva.

## Al revisar código de IA

- [ ] ¿Se pasa un método de clase como callback sin `bind` ni arrow function?
- [ ] ¿Hay arrow functions como métodos de objetos que usan `this`?
- [ ] ¿Usa `const self = this`? Es un patrón antiguo; una arrow function lo sustituye.

## Referencias

- [MDN: this](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/this)
