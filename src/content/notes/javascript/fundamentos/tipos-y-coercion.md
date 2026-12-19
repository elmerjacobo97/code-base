---
title: Tipos y coerción
description: Los tipos primitivos de JavaScript y cómo convierte valores implícitamente.
level: fundamento
tags: [tipos, coercion, igualdad]
updatedOn: 2026-12-18
order: 1
---

## Qué es

JavaScript tiene **7 tipos primitivos** (`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`) y un tipo estructural: `object` (incluye arrays y funciones). La **coerción** es la conversión automática de un tipo a otro cuando operas con valores de tipos distintos.

## Cómo funciona

Los primitivos se copian **por valor**; los objetos se comparten **por referencia**.

```mermaid
flowchart LR
  subgraph Primitivo
    a["let a = 1"] --> b["let b = a (copia)"]
  end
  subgraph Objeto
    o1["const x = {n:1}"] --> ref(("{n:1} en memoria"))
    o2["const y = x"] --> ref
  end
```

Ante un operador con tipos mezclados, JS convierte siguiendo reglas fijas:

- `+` con un `string` → concatena: `1 + '2'` es `'12'`.
- `-`, `*`, `/` → convierten a número: `'6' / '2'` es `3`.
- `==` → convierte antes de comparar; `===` no convierte.
- Contexto booleano (`if`, `&&`, `||`) → evalúa **truthy/falsy**.

Valores **falsy**: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`. Todo lo demás es truthy, incluidos `[]`, `{}` y `'0'`.

## Uso correcto

```js
const quantity = Number(input.value); // explicit conversion
if (Number.isNaN(quantity)) throw new Error('Invalid quantity');

if (status === 'active') {
	/* strict comparison */
}

const pageSize = options.pageSize ?? 20; // only null/undefined fall back
```

## Ejemplo real

Un formulario siempre devuelve strings. Sumar sin convertir concatena:

```js
const subtotal = form.price.value + form.shipping.value; // '10' + '5' → '105'
const total = Number(form.price.value) + Number(form.shipping.value); // 15
```

## Buenas prácticas

- Usa siempre `===` y `!==`.
- Convierte de forma explícita con `Number()`, `String()`, `Boolean()`.
- Usa `??` para valores por defecto cuando `0` o `''` son válidos.
- Comprueba `NaN` con `Number.isNaN()`, nunca con `=== NaN`.

## Errores comunes

```js
// Bad: || treats 0 as missing
const retries = config.retries || 3; // retries: 0 → 3

// Good: ?? only replaces null/undefined
const retries = config.retries ?? 3;
```

```js
// Bad: typeof null is 'object' (historical bug)
if (typeof value === 'object') value.id;

// Good: rule out null explicitly
if (value !== null && typeof value === 'object') value.id;
```

```js
// Bad: floating point arithmetic
0.1 + 0.2 === 0.3; // false

// Good: work in integer cents for money
const totalCents = 10 + 20;
```

## Seguridad y rendimiento

- Nunca confíes en el tipo de datos externos (inputs, JSON, query params): valídalos en el borde (p. ej. con Zod).
- Envuelve `JSON.parse()` en `try/catch` cuando el origen no sea de confianza (`localStorage`, cookies, webhooks, payloads externos): un string truncado o corrupto lanza `SyntaxError` síncrono.
- Usa `crypto.randomUUID()` (o `crypto.getRandomValues`) para generar IDs o tokens; nunca uses `Math.random()`.
- Para dinero, usa enteros (céntimos) o `bigint`; los `number` son flotantes IEEE 754.
- `Number.MAX_SAFE_INTEGER` es `2^53 - 1`: IDs más grandes deben ir como `string` o `bigint`.

## Al revisar código de IA

- [ ] ¿Usa `==` en algún sitio? Cámbialo a `===`.
- [ ] ¿Usa `||` para valores por defecto donde `0`, `false` o `''` son válidos?
- [ ] ¿Opera con valores de formularios o query params sin convertirlos?
- [ ] ¿Calcula dinero con decimales?

## Referencias

- [MDN: Tipos de datos y estructuras](https://developer.mozilla.org/es/docs/Web/JavaScript/Data_structures)
- [MDN: Igualdad y similitud](https://developer.mozilla.org/es/docs/Web/JavaScript/Equality_comparisons_and_sameness)
