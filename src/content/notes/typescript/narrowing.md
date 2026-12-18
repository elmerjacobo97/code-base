---
title: Narrowing
description: Cómo TypeScript reduce un tipo amplio a uno concreto mediante comprobaciones.
level: fundamento
tags: [narrowing, type-guards, uniones]
updatedOn: 2026-12-18
order: 2
---

## Qué es

**Narrowing** es el análisis que hace TypeScript del flujo del código para "estrechar" un tipo. Después de comprobar `typeof value === 'string'`, dentro de ese bloque `value` es `string`.

## Cómo funciona

```mermaid
flowchart TD
  A["value: string | number | null"] --> B{"value === null?"}
  B -- Sí --> C["null → return"]
  B -- No --> D{"typeof value === 'string'?"}
  D -- Sí --> E["value: string"]
  D -- No --> F["value: number"]
```

Comprobaciones que estrechan tipos: `typeof`, `instanceof`, `in`, igualdad (`===`), comprobaciones de truthiness, propiedades discriminantes y **type guards** propios (`value is Type`).

## Uso correcto

```ts
function formatId(id: string | number): string {
	if (typeof id === 'number') return id.toString().padStart(6, '0');
	return id.toUpperCase(); // id: string here
}
```

## Ejemplo real

Unión discriminada con comprobación de **exhaustividad**: si mañana añades un estado nuevo, el compilador te obliga a manejarlo.

```ts
type PaymentStatus =
	{ kind: 'pending' } | { kind: 'paid'; paidAt: Date } | { kind: 'failed'; reason: string };

function describePayment(status: PaymentStatus): string {
	switch (status.kind) {
		case 'pending':
			return 'Pendiente';
		case 'paid':
			return `Pagado el ${status.paidAt.toLocaleDateString('es-ES')}`;
		case 'failed':
			return `Falló: ${status.reason}`;
		default: {
			const unhandled: never = status; // compile error if a case is missing
			throw new Error(`Unhandled status: ${JSON.stringify(unhandled)}`);
		}
	}
}
```

Type guard propio:

```ts
function isApiError(value: unknown): value is { code: string; message: string } {
	return typeof value === 'object' && value !== null && 'code' in value && 'message' in value;
}
```

## Buenas prácticas

- Modela estados con **uniones discriminadas** (`kind`, `status`, `type`) en lugar de muchos campos opcionales.
- Añade el caso `never` en `switch` sobre uniones.
- Prefiere comprobaciones del lenguaje (`typeof`, `in`) a `as`.

## Errores comunes

```ts
// Bad: truthiness check drops valid values
function setVolume(level?: number) {
	if (!level) return; // 0 is ignored
}

// Good
function setVolume(level?: number) {
	if (level === undefined) return;
}
```

```ts
// Bad: type guard that doesn't really check (the compiler trusts it blindly)
function isUser(value: unknown): value is User {
	return true;
}
```

## Seguridad y rendimiento

- Un type guard mal escrito es tan peligroso como un `as`: el compilador confía en él. Para datos externos, usa un validador (Zod) en lugar de guards manuales.

## Al revisar código de IA

- [ ] ¿Usa `as` donde una comprobación con `typeof`/`in` bastaría?
- [ ] ¿Los `switch` sobre uniones tienen caso `never`?
- [ ] ¿Los type guards comprueban realmente todas las propiedades que prometen?
- [ ] ¿Usa `!` (non-null assertion) para callar errores de `null`?

## Referencias

- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
