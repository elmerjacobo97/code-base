---
title: Genéricos
description: Funciones y tipos reutilizables que conservan la información de tipo.
level: intermedio
tags: [genericos, tipos]
updatedOn: 2026-12-18
order: 3
---

## Qué es

Un **genérico** es un parámetro de tipo: permite escribir una función o tipo que funciona con muchos tipos **sin perder** cuál es. Es la diferencia entre `any` (pierdes el tipo) y `<T>` (lo conservas).

## Cómo funciona

```mermaid
flowchart LR
  A["firstItem(['a','b'])"] --> B["TS infiere T = string"] --> C["devuelve string | undefined"]
  D["firstItem([1,2])"] --> E["TS infiere T = number"] --> F["devuelve number | undefined"]
```

TypeScript **infiere** `T` a partir de los argumentos. Con `extends` puedes **restringir** qué tipos se aceptan.

## Uso correcto

```ts
function firstItem<T>(items: T[]): T | undefined {
	return items[0];
}

// constraint: T must have an id
function indexById<T extends { id: string }>(items: T[]): Record<string, T> {
	return Object.fromEntries(items.map((item) => [item.id, item]));
}
```

## Ejemplo real

Cliente HTTP tipado reutilizable:

```ts
async function getJson<ResponseBody>(url: string, signal?: AbortSignal): Promise<ResponseBody> {
	const response = await fetch(url, { signal });
	if (!response.ok) throw new Error(`HTTP ${response.status} on ${url}`);
	return response.json() as Promise<ResponseBody>;
}

const orders = await getJson<Order[]>('/api/orders');
```

> **Cuidado**
>
> Aquí el genérico solo **declara** la forma esperada; no la valida. Para datos externos, combina con un schema: `orderListSchema.parse(await getJson<unknown>(url))`.

## Buenas prácticas

- Usa nombres descriptivos cuando haya más de uno: `<Item, Key extends keyof Item>` en lugar de `<T, U>`.
- Si el genérico aparece una sola vez en la firma, probablemente no lo necesitas.
- Deja que se infiera; pásalo explícito solo cuando no se pueda inferir.

## Errores comunes

```ts
// Bad: generic that adds nothing (used only once)
function logValue<T>(value: T): void {
	console.log(value);
}

// Good
function logValue(value: unknown): void {
	console.log(value);
}
```

```ts
// Bad: any loses the type
function wrap(value: any) {
	return { value };
}

// Good: generic keeps it
function wrap<T>(value: T) {
	return { value };
}
```

## Seguridad y rendimiento

- Un genérico sobre `fetch` o `JSON.parse` da una falsa sensación de seguridad: el tipo es una promesa que nadie comprueba.
- Genéricos anidados y condicionales profundos degradan el rendimiento del compilador.

## Al revisar código de IA

- [ ] ¿Hay genéricos usados una sola vez en la firma?
- [ ] ¿Se usa `getJson<T>` con datos externos sin validación?
- [ ] ¿Faltan restricciones (`extends`) que harían el código más seguro?

## Referencias

- [TypeScript Handbook: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
