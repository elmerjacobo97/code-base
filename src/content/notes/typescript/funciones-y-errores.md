---
title: Funciones, callbacks y tipado de errores
description: void frente a undefined en callbacks, sobrecargas frente a uniones, unknown en bloques catch y Error con cause.
level: intermedio
tags: [funciones, callbacks, errores, void, overloads]
updatedOn: 2026-12-18
order: 9
---

## Qué es

En TypeScript las firmas de funciones tienen detalles sutiles que desconciertan incluso a desarrolladores con experiencia: el significado real de `void` en callbacks, cuándo una **unión** es mejor que una **sobrecarga (overload)**, y cómo tipar errores correctamente cuando `catch (error)` recibe `unknown`.

## Cómo funciona

En un bloque `catch (error)` cualquier cosa puede ser lanzada en JavaScript (`throw 'fallo'`, `throw null`, `throw new Error(...)`). Con `strict: true` (`useUnknownInCatchVariables`), TypeScript tipa `error` como `unknown` para obligarte a hacer **narrowing** antes de leer `error.message`.

```mermaid
flowchart TD
  A["catch (error: unknown)"] --> B{"error instanceof Error?"}
  B -- "Sí" --> C["Leer error.message, error.stack y error.cause"]:::ok
  B -- "No" --> D["Normalizar con new Error(String(error))"]:::info
```

Por su parte, un callback tipado como `() => void` **no prohíbe** devolver un valor; solo indica que quien llama al callback **ignorará el retorno**. Por eso `items.forEach((item) => result.push(item))` funciona aunque `push` devuelva un `number`.

## Uso correcto

Helper reutilizable para normalizar cualquier error capturado y preservar la cadena original mediante `{ cause }`:

```ts
export function toError(thrown: unknown): Error {
	if (thrown instanceof Error) return thrown;
	return new Error(typeof thrown === 'string' ? thrown : 'Unexpected error', {
		cause: thrown,
	});
}

async function loadProfile(userId: string): Promise<Profile> {
	try {
		return await fetchProfile(userId);
	} catch (error) {
		throw new Error(`Could not load profile ${userId}`, { cause: toError(error) });
	}
}
```

## Ejemplo real

Usar **uniones** en lugar de sobrecargas innecesarias, y reservar **sobrecargas** únicamente cuando el **tipo de retorno** depende del tipo de entrada:

```ts
// Union is enough: return type is always number
function toCents(amount: number | string): number {
	return Math.round(Number(amount) * 100);
}

// Overload makes sense: return type changes depending on input
function findElement(selector: string, required: true): Element;
function findElement(selector: string, required?: false): Element | null;
function findElement(selector: string, required = false): Element | null {
	const element = document.querySelector(selector);
	if (required && !element) {
		throw new Error(`Missing required element: ${selector}`);
	}
	return element;
}

const header = findElement('header', true); // Element (non-null)
const banner = findElement('.banner'); // Element | null
```

## Buenas prácticas

- En callbacks usa `() => void` (no `() => undefined`): permite pasar arrow functions concisas (`() => list.push(x)`) sin errores artificiales.
- Prefiere parámetros con uniones (`number | string`) frente a sobrecargas cuando el tipo de retorno no dependa del parámetro.
- Aplica un enfoque híbrido de errores: usa `throw` con `Error` y `{ cause }` por defecto, y reserva una unión discriminada (`{ ok: true; data: T } | { ok: false; error: E }`) para fallos esperados de negocio (pagos, permisos, validación).
- Encadena siempre el error original con `new Error('contexto', { cause: error })` para no perder el stack trace real en producción.
- Crea subclases de `Error` (`class HttpError extends Error`) solo cuando el llamador necesite distinguirlas con `instanceof` o leer metadatos estructurados (`status`, `code`).

## Errores comunes

```ts
// Bad: assuming catch variable is an Error without checking (crashes if a string/object is thrown)
try {
	await saveOrder(order);
} catch (error: any) {
	logger.error(error.message);
}

// Good: narrow unknown safely
try {
	await saveOrder(order);
} catch (error) {
	const err = toError(error);
	logger.error(err.message, { cause: err.cause });
}
```

```ts
// Bad: () => undefined rejects valid one-line callbacks that return a value
function onSave(callback: () => undefined) {
	callback();
}
onSave(() => savedIds.push(1)); // TS error: number is not assignable to undefined

// Good: () => void signals "return value is ignored"
function onSave(callback: () => void) {
	callback();
}
onSave(() => savedIds.push(1)); // works cleanly
```

## Seguridad y rendimiento

- **Cross-realm `instanceof Error`**: si un error viene de un `iframe`, Worker o VM distinta, `error instanceof Error` puede devolver `false`. En ES2024+ existe `Error.isError(value)` (o comprobar `typeof value === 'object' && value !== null && 'message' in value`).
- Nunca devuelvas `error.stack` ni `error.cause` crudos en respuestas HTTP al cliente: expone rutas internas y detalles de infraestructura.

## Al revisar código de IA

- [ ] ¿Usa `catch (error: any)` en lugar de hacer narrowing sobre `unknown`?
- [ ] ¿Re-lanza `throw new Error('Failed')` perdiendo el error original por omitir `{ cause: error }`?
- [ ] ¿Escribe 4 sobrecargas donde un parámetro con unión o genérico sería más claro y mantenible?
- [ ] ¿Declara callbacks con `Function` genérico (equivale a `any` en parámetros y retorno) en lugar de una firma concreta `(...args) => void`?

## Referencias

- [TypeScript Handbook: More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html)
- [MDN: Error cause](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause)
