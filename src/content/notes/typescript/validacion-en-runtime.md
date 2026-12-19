---
title: Validación en runtime y satisfies
description: Por qué los tipos desaparecen al compilar, cómo validar datos externos en el borde y la diferencia entre as y satisfies.
level: intermedio
tags: [validacion, runtime, zod, satisfies, type-assertions]
updatedOn: 2026-12-18
order: 7
---

## Qué es

TypeScript comprueba tipos **solo en compilación**. Al ejecutarse el JavaScript resultante, ninguna `interface` ni `type` existe: si una API, un formulario o `localStorage` devuelve datos corruptos, TypeScript no puede detenerlos. Por eso se valida en el borde con un **schema de runtime** (como Zod o Valibot) y se prefiere `satisfies` frente a las aserciones `as`.

## Cómo funciona

Los datos externos entran como `unknown`. Un schema valida su forma real en ejecución y devuelve un valor ya tipado — una sola fuente de verdad para el validador y el tipo estático.

```mermaid
flowchart TD
  A["Entrada externa<br/>API, JSON, env, form (unknown)"] --> B{"schema.safeParse(raw)"}
  B -- "success: false" --> C["Error controlado en el borde"]:::err
  B -- "success: true" --> D["Dato validado y tipado (z.infer)"]:::ok
```

A nivel estático, **`as`** le dice al compilador _"confía en mí, ignora tus comprobaciones"_, mientras que **`satisfies`** valida que un valor cumple una forma **sin perder los tipos literales específicos** que TypeScript infirió.

## Uso correcto

Derivar el tipo desde el schema de validación para no duplicar definiciones:

```ts
import { z } from 'zod';

const userSchema = z.object({
	id: z.string().uuid(),
	email: z.string().email(),
	role: z.enum(['member', 'admin']),
});

type User = z.infer<typeof userSchema>;

function parseUser(payload: unknown): User {
	return userSchema.parse(payload);
}
```

Y usar `satisfies` para validar configuración manteniendo autocompletado exacto:

```ts
type RouteConfig = Record<string, { path: string; public: boolean }>;

const routes = {
	home: { path: '/', public: true },
	billing: { path: '/billing', public: false },
} satisfies RouteConfig;

// TypeScript still knows routes.billing exists (not just string index)
const billingPath = routes.billing.path;
```

## Ejemplo real

Validar variables de entorno al arrancar la aplicación para fallar al instante si falta configuración, en lugar de descubrirlo en mitad de una petición:

```ts
import { z } from 'zod';

const envSchema = z.object({
	DATABASE_URL: z.string().url(),
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
	console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
	process.exit(1);
}

export const env = parsed.data;
```

## Buenas prácticas

- Trata cualquier `JSON.parse()`, `response.json()`, `process.env`, query param o mensaje de `postMessage` como `unknown` hasta que pase por un validador o type guard.
- Respeta el validador que ya use el repositorio (Zod, Valibot, ArkType…); si no hay ninguno, propón Zod y deriva los tipos desde el schema (`z.infer`).
- Usa `safeParse()` cuando el fallo es un flujo esperado (entrada de usuario o respuesta de API) y `parse()` cuando el fallo debe abortar el proceso (arranque).
- Prefiere `satisfies` sobre anotaciones amplias (`: Record<string, ...>`) y sobre aserciones (`as`).

## Errores comunes

```ts
// Bad: type assertion lies to the compiler; crashes at runtime if payload is malformed
const user = (await response.json()) as User;
console.log(user.email.toLowerCase());

// Good: validate at the boundary first
const raw: unknown = await response.json();
const result = userSchema.safeParse(raw);
if (!result.success) throw new Error('Invalid user payload');
console.log(result.data.email.toLowerCase());
```

```ts
// Bad: double assertion "as unknown as T" disables type safety completely
const config = rawConfig as unknown as AppConfig;

// Good: write a real type guard or schema validation
const config = appConfigSchema.parse(rawConfig);
```

## Seguridad y rendimiento

- **Confiar en `as` es un hueco de seguridad**: si un endpoint confía en `req.body as UpdateUserDto`, un atacante puede enviar tipos inesperados (objetos en lugar de strings, arrays gigantes, campos extra).
- Valida una sola vez en el borde de entrada (controller, loader, cliente HTTP); dentro del dominio ya puedes confiar en los tipos sin revalidar en cada función interna.

## Al revisar código de IA

- [ ] ¿Hay `await res.json() as MiTipo` o `JSON.parse(str) as MiTipo` sin validación real?
- [ ] ¿Aparece `as unknown as ...` o `as any` para silenciar un error del compilador?
- [ ] ¿Se duplican interfaces a mano que ya podrían derivarse con `z.infer<typeof schema>`?
- [ ] ¿Se leen `process.env.*` con `!` (`process.env.API_KEY!`) en lugar de validarlos al arrancar?

## Referencias

- [TypeScript 4.9: The satisfies Operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
- [Zod Documentation](https://zod.dev)
