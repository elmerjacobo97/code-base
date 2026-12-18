---
title: Utility types
description: Tipos incluidos en TypeScript para derivar tipos nuevos sin duplicarlos.
level: intermedio
tags: [utility-types, partial, pick, omit]
updatedOn: 2026-12-18
order: 4
---

## Qué es

Los **utility types** transforman un tipo existente en otro. Permiten tener **una sola fuente de verdad**: defines `User` una vez y derivas `UserPreview`, `UpdateUserInput`, etc.

## Cómo funciona

```mermaid
flowchart LR
  U["User<br/>id, email, name, passwordHash"] --> P["Pick#lt;User, 'id' | 'name'#gt;"]
  U --> O["Omit#lt;User, 'passwordHash'#gt;"]
  U --> PA["Partial#lt;User#gt;<br/>todo opcional"]
  U --> R["Readonly#lt;User#gt;"]
```

| Utility                 | Resultado                                  |
| ----------------------- | ------------------------------------------ |
| `Partial<T>`            | Todas las propiedades opcionales           |
| `Required<T>`           | Todas obligatorias                         |
| `Readonly<T>`           | Ninguna se puede reasignar                 |
| `Pick<T, Keys>`         | Solo esas propiedades                      |
| `Omit<T, Keys>`         | Todas menos esas                           |
| `Record<Keys, Value>`   | Objeto con esas claves y ese tipo de valor |
| `ReturnType<typeof fn>` | Tipo de retorno de una función             |
| `Awaited<T>`            | Tipo resuelto de una promesa               |
| `NonNullable<T>`        | Quita `null` y `undefined`                 |

## Uso correcto

```ts
interface User {
	id: string;
	email: string;
	name: string;
	passwordHash: string;
}

type PublicUser = Omit<User, 'passwordHash'>;
type UpdateUserInput = Partial<Pick<User, 'email' | 'name'>>;
```

## Ejemplo real

Derivar tipos de valores en lugar de escribirlos dos veces:

```ts
const orderStatuses = ['pending', 'paid', 'shipped'] as const;
type OrderStatus = (typeof orderStatuses)[number]; // 'pending' | 'paid' | 'shipped'

const statusLabels: Record<OrderStatus, string> = {
	pending: 'Pendiente',
	paid: 'Pagado',
	shipped: 'Enviado',
}; // compile error if a status is missing

type LoadedUser = Awaited<ReturnType<typeof loadUser>>;
```

## Buenas prácticas

- Deriva tipos en lugar de duplicarlos: si cambias `User`, todo lo derivado se actualiza.
- Usa `Record<Union, Value>` para mapas que deben cubrir todos los casos.
- Si usas Zod, deriva el tipo del schema con `z.infer<typeof schema>`: el schema es la fuente de verdad.

## Errores comunes

```ts
// Bad: duplicated type that drifts out of sync
interface UserResponse {
	id: string;
	email: string;
	name: string;
}

// Good
type UserResponse = Omit<User, 'passwordHash'>;
```

```ts
// Bad: Partial for something that is actually required
function createUser(input: Partial<User>) {
	/* id and email may be missing */
}
```

## Seguridad y rendimiento

- `Omit<User, 'passwordHash'>` evita exponer el campo **en tipos**, pero no en runtime: si devuelves el objeto completo de la base de datos, el hash viaja igual. Selecciona campos explícitamente al serializar.

## Al revisar código de IA

- [ ] ¿Hay interfaces casi idénticas que podrían derivarse de una sola?
- [ ] ¿Se usa `Partial` para "que compile" en funciones que necesitan campos obligatorios?
- [ ] ¿Se oculta un campo sensible solo a nivel de tipo, pero se envía igual?

## Referencias

- [TypeScript Handbook: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
