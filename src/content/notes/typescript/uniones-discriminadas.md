---
title: Uniones discriminadas y exhaustividad
description: Modelar estados con un campo discriminante para hacer imposibles los estados inválidos y verificar todos los casos con never.
level: intermedio
tags: [uniones-discriminadas, exhaustividad, never, estados]
updatedOn: 2026-12-18
order: 6
---

## Qué es

Una **unión discriminada** es una unión de tipos objeto que comparten una propiedad literal común (el **discriminante**, como `status` o `type`). Al comprobar esa propiedad con `switch` o `if`, TypeScript estrecha automáticamente las propiedades exactas de esa rama y te avisa si te olvidas de manejar algún estado.

## Cómo funciona

En lugar de combinar banderas sueltas (`isLoading`, `error`, `data`) que permiten estados contradictorios (como estar cargando y tener error a la vez), cada estado es un miembro distinto de la unión. Si además añades una comprobación de **exhaustividad** con `never`, añadir un estado nuevo mañana provoca un error de compilación en todos los `switch` donde falte cubrirlo.

```mermaid
flowchart TD
  S["AsyncState&lt;User&gt;"] --> D{"switch (state.status)"}
  D -- "'idle' | 'loading'" --> L["Solo status"]
  D -- "'success'" --> OK["state.data disponible"]:::ok
  D -- "'error'" --> ERR["state.message disponible"]:::err
  D -- "default" --> N["assertNever(state) → error si falta un caso"]:::info
```

## Uso correcto

```ts
type RequestState<Data> =
	| { status: 'idle' }
	| { status: 'loading' }
	| { status: 'success'; data: Data }
	| { status: 'error'; message: string };

function assertNever(value: never): never {
	throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

function renderStatus(state: RequestState<string>): string {
	switch (state.status) {
		case 'idle':
			return 'Listo';
		case 'loading':
			return 'Cargando...';
		case 'success':
			return state.data;
		case 'error':
			return state.message;
		default:
			return assertNever(state);
	}
}
```

## Ejemplo real

Un tipo `Result<T, E>` para devolver éxito o fallo controlado sin depender de excepciones no tipadas:

```ts
type Result<Value, ErrorCode extends string = string> =
	{ ok: true; value: Value } | { ok: false; code: ErrorCode; message: string };

function parsePort(raw: string): Result<number, 'INVALID_NUMBER' | 'OUT_OF_RANGE'> {
	const parsed = Number(raw);
	if (!Number.isInteger(parsed)) {
		return { ok: false, code: 'INVALID_NUMBER', message: 'El puerto debe ser un entero.' };
	}
	if (parsed < 1 || parsed > 65535) {
		return { ok: false, code: 'OUT_OF_RANGE', message: 'El puerto debe estar entre 1 y 65535.' };
	}
	return { ok: true, value: parsed };
}

const port = parsePort(process.env.PORT ?? '3000');
if (port.ok) {
	startServer(port.value); // port.value is number
} else {
	console.error(port.code, port.message); // narrowed cleanly
}
```

## Buenas prácticas

- Usa un discriminante con nombres consistentes (`type`, `kind` o `status`) y valores literales (`'paid'`, `'refunded'`), nunca `string` genérico.
- Añade `assertNever` en el `default` de tus `switch` sobre dominios cerrados (eventos, pagos, pasos de un flujo).
- Si dos campos solo existen juntos (por ejemplo `discountCode` y `discountAmount`), agrúpalos en su propia rama en lugar de poner ambos como opcionales (`?`).

## Errores comunes

```ts
// Bad: bag of booleans allows impossible states (loading + error + data at once)
interface PaymentState {
	isLoading: boolean;
	error?: string;
	receiptId?: string;
}

// Good: each state carries only the fields that actually exist in it
type PaymentState =
	| { status: 'loading' }
	| { status: 'failed'; error: string }
	| { status: 'paid'; receiptId: string };
```

```ts
// Bad: silent default hides new union members added months later
switch (event.type) {
	case 'created':
		return handleCreated(event);
	default:
		return null; // if 'deleted' is added later, TS never warns you
}

// Good: exhaustive check forces updating every consumer
switch (event.type) {
	case 'created':
		return handleCreated(event);
	case 'deleted':
		return handleDeleted(event);
	default:
		return assertNever(event);
}
```

## Seguridad y rendimiento

- Cero coste en runtime: las uniones discriminadas se eliminan al compilar y evitan comprobaciones defensivas redundantes (`user?.profile?.email ?? ''`) repartidas por el código.
- En reglas de negocio sensibles (roles, estados de pago o suscripción), la exhaustividad impide que un estado nuevo caiga accidentalmente en un `else` permisivo.

## Al revisar código de IA

- [ ] ¿Modeló un flujo con 3+ booleanos (`isLoading`, `isError`, `isSuccess`) en vez de una unión discriminada?
- [ ] ¿Tiene interfaces llenas de propiedades opcionales (`?`) que en realidad dependen de un `type` o `status`?
- [ ] ¿El `switch` usa `default: return null` silencioso en lugar de comprobar exhaustividad con `never`?

## Referencias

- [TypeScript Handbook: Discriminated Unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
- [TypeScript Handbook: Exhaustiveness Checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)
