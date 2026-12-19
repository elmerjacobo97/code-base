---
title: Prototipos y clases
description: La herencia prototípica que hay debajo de la sintaxis class.
level: intermedio
tags: [prototipos, clases, herencia]
updatedOn: 2026-12-18
order: 4
---

## Qué es

En JavaScript cada objeto tiene un enlace interno a otro objeto: su **prototipo**. Si una propiedad no existe en el objeto, JS la busca en su prototipo, y así sucesivamente. La sintaxis `class` es una forma más legible de usar este mismo mecanismo.

## Cómo funciona

```mermaid
flowchart TD
  admin["admin<br/>{ name: 'Ana' }"] -- "[[Prototype]]" --> AP["Admin.prototype<br/>ban()"]
  AP -- "[[Prototype]]" --> UP["User.prototype<br/>greet()"]
  UP -- "[[Prototype]]" --> OP["Object.prototype<br/>toString()"]
  OP -- "[[Prototype]]" --> N["null"]
```

`admin.greet()` no existe en `admin`, así que JS recorre la **cadena de prototipos** hasta encontrarlo en `User.prototype`. Los métodos se comparten entre todas las instancias; los datos viven en cada instancia.

## Uso correcto

```js
class User {
	#passwordHash; // truly private field

	constructor(name, passwordHash) {
		this.name = name;
		this.#passwordHash = passwordHash;
	}

	greet() {
		return `Hola, ${this.name}`;
	}
}

class Admin extends User {
	ban(user) {
		return `${this.name} banned ${user.name}`;
	}
}
```

## Ejemplo real

Errores de dominio con `instanceof`, útiles para manejar fallos por tipo:

```js
class NotFoundError extends Error {
	constructor(resource) {
		super(`${resource} not found`);
		this.name = 'NotFoundError';
	}
}

try {
	await findOrder(orderId);
} catch (error) {
	if (error instanceof NotFoundError) return showEmptyState();
	throw error;
}
```

## Buenas prácticas

- Prefiere **funciones y módulos** por defecto; reserva `class` para subclases de `Error`, recursos con ciclo de vida propio o APIs que lo exijan (evita `this` frágil y mejora el tree-shaking).
- Cuando necesites instancias, usa `class` con campos privados `#` en lugar de manipular `prototype` a mano.
- Prefiere **composición** sobre herencia profunda: más de 2 niveles suele ser una señal de diseño frágil.

## Errores comunes

```js
// Bad: modifying built-in prototypes affects all code, including libraries
Array.prototype.last = function () {
	return this[this.length - 1];
};

// Good: plain helper function (or the built-in .at(-1))
const lastItem = items.at(-1);
```

```js
// Bad: forgetting super() in a subclass constructor
class Admin extends User {
	constructor(name) {
		this.role = 'admin'; // ReferenceError
	}
}
```

## Seguridad y rendimiento

- **Prototype pollution**: fusionar JSON externo en objetos (`merge(target, userInput)`) puede escribir en `__proto__` y alterar todos los objetos. Valida claves o usa `Object.create(null)` / `Map` para diccionarios.
- Usa `Object.hasOwn(obj, key)` en lugar de `key in obj` (que recorre la cadena de prototipos) o `obj.hasOwnProperty(key)` (que falla en objetos `Object.create(null)` o con claves sobreescritas).
- No cambies el prototipo de un objeto ya creado (`Object.setPrototypeOf`): los motores lo desoptimizan.

## Al revisar código de IA

- [ ] ¿Modifica prototipos nativos (`Array.prototype`, `String.prototype`)?
- [ ] ¿Hace deep merge de datos externos sin filtrar `__proto__`, `constructor`, `prototype`?
- [ ] ¿Crea jerarquías de herencia donde bastaría una función o composición?

## Referencias

- [MDN: Herencia y cadena de prototipos](https://developer.mozilla.org/es/docs/Web/JavaScript/Inheritance_and_the_prototype_chain)
- [MDN: Clases](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Classes)
