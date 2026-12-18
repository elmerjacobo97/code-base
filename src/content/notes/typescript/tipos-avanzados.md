---
title: Tipos avanzados (keyof, mapped, conditional)
description: Derivar tipos automáticamente con keyof, typeof, mapped types, conditional types y template literals sin caer en sobreingeniería.
level: avanzado
tags: [keyof, mapped-types, conditional-types, infer, template-literals]
updatedOn: 2026-12-18
order: 8
---

## Qué es

TypeScript permite **calcular tipos a partir de otros tipos** usando `keyof`, `typeof`, **mapped types**, **conditional types** (`T extends U ? X : Y`), `infer` y **template literal types**. Son los bloques con los que están construidos los utility types (`Pick`, `Partial`, `ReturnType`) y permiten mantener contratos sincronizados sin duplicarlos.

## Cómo funciona

En lugar de escribir a mano dos tipos que deben cambiar siempre juntos (por ejemplo, una lista de eventos y sus manejadores `onClick`, `onSubmit`), derivas uno del otro:

```mermaid
flowchart TD
  A["Fuente única<br/>const roles = ['admin', 'editor'] as const"] --> B["typeof + indexado<br/>type Role = (typeof roles)[number]"]
  B --> C["Mapped / Template literal<br/>Record&lt;`can_${Role}`, boolean&gt;"]:::ok
```

- `typeof valor`: extrae el tipo de una constante o función ya existente.
- `keyof T`: obtiene la unión de las claves de `T`.
- **Mapped type** (`{ [K in keyof T]: ... }`): transforma cada propiedad de un objeto.
- **Conditional type** (`T extends U ? A : B`): elige un tipo según una condición, y con `infer R` extrae una parte interna.

## Uso correcto

Derivar tipos desde constantes con `as const` y generar nombres de eventos con template literal types:

```ts
// Single source of truth for runtime values and static union
const HTTP_METHODS = ['GET', 'POST', 'PATCH', 'DELETE'] as const;
type HttpMethod = (typeof HTTP_METHODS)[number];

// Mapped type with key remapping (as) + template literal
type EventMap = {
	login: { userId: string };
	logout: { reason: string };
};

type EventHandlers = {
	[Event in keyof EventMap as `on${Capitalize<Event>}`]: (payload: EventMap[Event]) => void;
};
// Result: { onLogin: (payload: { userId: string }) => void; onLogout: ... }
```

## Ejemplo real

Extraer el tipo de retorno resuelto de una función asíncrona o el tipo de elemento de un array usando conditional types + `infer`:

```ts
// Unwrap element type from an array, otherwise keep T
type ElementOf<T> = T extends readonly (infer Item)[] ? Item : T;

type Tag = ElementOf<readonly ['ts', 'js', 'php']>; // 'ts' | 'js' | 'php'
type Single = ElementOf<number>; // number

// Safe getter constrained to real keys of an object
function pluck<Item, Key extends keyof Item>(items: readonly Item[], key: Key): Item[Key][] {
	return items.map((item) => item[key]);
}
```

## Buenas prácticas

- Usa `as const` + `(typeof LIST)[number]` en lugar de `enum` de TypeScript: no emite código extra y funciona igual en runtime y tipos.
- Comenta la intención de cualquier conditional type complejo y comprueba cómo se ve el tipo inferido al pasar el cursor en el editor.
- Regla práctica: si un tipo tarda más en entenderse que el problema que resuelve, escribe una interfaz explícita más simple.

## Errores comunes

```ts
// Bad: duplicating values in a runtime array and a manual union (they will drift apart)
const STATUSES = ['draft', 'published', 'archived'];
type Status = 'draft' | 'published'; // forgot 'archived'

// Good: derive the type from the runtime constant
const STATUSES = ['draft', 'published', 'archived'] as const;
type Status = (typeof STATUSES)[number];
```

```ts
// Bad: unreadable type gymnastics when a simple utility type already exists
type ExtractPromise<T> = T extends Promise<infer U> ? (U extends Promise<infer V> ? V : U) : T;

// Good: use the built-in Awaited<T>
type Resolved = Awaited<ReturnType<typeof fetchUser>>;
```

## Seguridad y rendimiento

- **Coste en el compilador y el IDE**: tipos condicionales recursivos profundos o template literals con combinaciones cartesianas grandes (`${A}-${B}-${C}`) ralentizan `tsc` y pueden disparar `TS2589: Type instantiation is excessively deep`.
- Si necesitas depurar un tipo complejo en tus tests de tipos, mantén pruebas de tipos simples (`satisfies`) en lugar de capas de helpers opacos.

## Al revisar código de IA

- [ ] ¿Reimplementa utility types que ya existen (`Awaited`, `ReturnType`, `Parameters`, `NonNullable`)?
- [ ] ¿Duplica listas de strings en una constante y en un `type` manual en vez de usar `as const`?
- [ ] ¿Hay tipos condicionales anidados de 4+ niveles difíciles de leer que pueden simplificarse?
- [ ] ¿Usa `enum` clásico donde un objeto `as const` o una unión literal sería más limpio?

## Referencias

- [TypeScript Handbook: Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
- [TypeScript Handbook: Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- [TypeScript Handbook: Template Literal Types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)
