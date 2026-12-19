---
title: Tipos básicos
description: Anotaciones, inferencia, interfaces, uniones y cuándo escribir tipos explícitos.
level: fundamento
tags: [tipos, interfaces, inferencia]
updatedOn: 2026-12-18
order: 1
---

## Qué es

TypeScript describe la **forma** de los datos: qué propiedades tiene un objeto, qué recibe y devuelve una función. Gran parte de los tipos se **infieren**; solo hace falta escribirlos en los límites (parámetros, retornos públicos, datos externos).

## Cómo funciona

El sistema de tipos es **estructural**: dos tipos son compatibles si tienen la misma forma, sin importar su nombre.

```mermaid
flowchart LR
  unknown["unknown<br/>(cualquier valor, hay que comprobarlo)"] --> string & number & obj["{ id: string }"]
  string & number & obj --> never["never<br/>(imposible)"]
```

- `unknown`: el tipo seguro para "no sé qué es". Obliga a comprobar antes de usar.
- `any`: desactiva el compilador. Evítalo.
- `never`: un valor que no puede existir (útil para comprobar exhaustividad).

## Uso correcto

```ts
interface User {
	id: string;
	email: string;
	role: 'admin' | 'editor' | 'viewer'; // union of literals
	deletedAt?: Date; // optional
}

function canEdit(user: User): boolean {
	return user.role !== 'viewer';
}

const admins = users.filter((user) => user.role === 'admin'); // inferred: User[]
```

## Ejemplo real

Respuesta de una API como unión discriminada: el compilador obliga a manejar cada caso.

```ts
type ApiResult<Data> = { status: 'success'; data: Data } | { status: 'error'; message: string };

function renderResult(result: ApiResult<User[]>) {
	if (result.status === 'error') return showError(result.message);
	renderTable(result.data);
}
```

## Buenas prácticas

- Deja que TypeScript infiera variables locales y funciones internas; anota parámetros y retornos de funciones exportadas.
- Usa `unknown` en lugar de `any` para datos de origen incierto.
- Usa uniones de literales (`'admin' | 'editor'`) en lugar de `string` genérico.
- Usa `type` por defecto para todo; reserva `interface` para _module augmentation_ o contratos extensibles de clases (evita _declaration merging_ accidental).
- Prefiere `undefined` en tu código propio y acepta `null` solo en fronteras externas (DB, APIs JSON, DOM).
- Usa `readonly` en estructuras compartidas o de configuración para evitar mutaciones accidentales, sin añadir ruido en variables internas triviales.

## Errores comunes

```ts
// Bad: any silences every error downstream
const data: any = await response.json();
data.usr.name; // typo, no error

// Good: unknown + validation
const data: unknown = await response.json();
const user = userSchema.parse(data); // e.g. Zod
```

```ts
// Bad: type assertion lies to the compiler
const user = {} as User;
user.email.toLowerCase(); // crashes at runtime

// Good: build a real value
const user: User = { id: '1', email: 'ana@example.com', role: 'viewer' };
```

## Seguridad y rendimiento

- Los tipos no protegen de inputs maliciosos: valida en runtime todo lo que entra (requests, formularios, JSON, variables de entorno).
- Tipos muy complejos (condicionales recursivos) ralentizan el editor y el build.

## Al revisar código de IA

- [ ] ¿Hay `any` o `as Tipo` para "hacer que compile"?
- [ ] ¿Se tipan respuestas de API sin validarlas?
- [ ] ¿Se usa `string` donde una unión de literales sería más precisa?
- [ ] ¿Usa `@ts-ignore`? Prefiere `@ts-expect-error` con un comentario del motivo, o mejor, arregla el tipo.

## Referencias

- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
