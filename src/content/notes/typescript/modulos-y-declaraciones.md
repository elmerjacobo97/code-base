---
title: Módulos, import type y declaraciones .d.ts
description: Cómo separar tipos de código en runtime con import type, verbatimModuleSyntax y ampliar tipos externos con module augmentation.
level: intermedio
tags: [modulos, import-type, dts, verbatimModuleSyntax, augmentation]
updatedOn: 2026-12-18
order: 10
---

## Qué es

En TypeScript un `import` puede traer un **valor real** (que existe en runtime) o solo un **tipo** (que desaparece al compilar). Usar `import type` explícitamente (exigido por `verbatimModuleSyntax`) evita imports rotos en bundlers modernos (Vite, Astro, esbuild), y los archivos **`.d.ts`** permiten declarar o ampliar tipos de librerías externas sin recurrir a `@ts-ignore`.

## Cómo funciona

Los transpiladores rápidos (esbuild, SWC, Vite, Node `--experimental-strip-types`) compilan **archivo por archivo** sin analizar todo el proyecto. Si ven `import { User } from './types'`, no saben si `User` es una clase o una interfaz; si lo dejan en el JS resultante, el navegador lanza `SyntaxError: does not provide an export named 'User'`. Con `import type { User }`, el transpilador sabe al instante que debe borrarlo.

```mermaid
flowchart TD
  A["Archivo .ts"] --> B{"¿Cómo se importa?"}
  B -- "import type { User }" --> C["Eliminado 100% al compilar (seguro en ESM)"]:::ok
  B -- "import { User } (interfaz)" --> D{"verbatimModuleSyntax activo?"}
  D -- "Sí" --> E["Error inmediato en editor (te avisa antes)"]:::info
  D -- "No" --> F["Riesgo de import roto o side-effect en bundler"]:::err
```

## Uso correcto

Separar valores y tipos claramente con `import type` (o `type` inline):

```ts
// Type-only import: completely erased from JavaScript output
import type { User, Order } from '@/types/domain';

// Mixed value + type import from the same module
import { formatPrice, type Currency } from '@/lib/currency';

export function summarizeOrder(order: Order, user: User, currency: Currency): string {
	return `${user.name}: ${formatPrice(order.totalCents, currency)}`;
}
```

## Ejemplo real

Ampliar tipos de un módulo o del entorno global con un archivo `src/env.d.ts` (**module augmentation**), sin parchear `node_modules` ni usar `as any`:

```ts
// src/types/express.d.ts — augments Express Request with our authenticated user
import type { AuthUser } from '@/lib/auth';

declare module 'express-serve-static-core' {
	interface Request {
		currentUser?: AuthUser;
	}
}
```

Y declarar tipos para un paquete sin `@types/*` o para variables de entorno:

```ts
// src/env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_API_URL: string;
}
```

## Buenas prácticas

- Activa `"verbatimModuleSyntax": true` en `tsconfig.json`: garantiza que los tipos siempre se importen con `import type` y evita dependencias circulares fantasmas.
- Incluye siempre al menos un `import` o `export` en tus archivos de augmentación (`.d.ts`) cuando quieras que actúen como **módulos** y no contaminen el scope global accidentalmente.
- Si necesitas silenciar un error temporalmente por un bug real de terceros, usa `@ts-expect-error` con comentario explicativo (nunca `@ts-ignore`): cuando el problema se resuelva, TypeScript te avisará para borrar el comentario.

## Errores comunes

```ts
// Bad: silencing a real type error with @ts-ignore hides bugs forever
// @ts-ignore
const userId = req.currentUser.id;

// Good: augment the Request type properly in a .d.ts file and handle optionality
const userId = req.currentUser?.id;
```

```ts
// Bad: barrel re-export of a type without `export type` breaks isolatedModules / verbatimModuleSyntax
export { User } from './user';

// Good: explicit type re-export
export type { User } from './user';
```

## Seguridad y rendimiento

- **Eliminación garantizada en el bundle**: con `import type`, importar un tipo desde un módulo pesado (por ejemplo el SDK del servidor o un esquema grande) garantiza que **0 bytes** de ese módulo entren al bundle del cliente.
- **No pongas `declare module '*'` genérico**: convierte cualquier importación mal escrita en `any`, anulando la verificación de rutas y tipos en todo el proyecto.

## Al revisar código de IA

- [ ] ¿La IA metió `// @ts-ignore` o `// @ts-nocheck` en vez de tipar o corregir el problema?
- [ ] ¿Mezcla imports de tipos sin `import type` en un proyecto con Vite, Astro o `verbatimModuleSyntax`?
- [ ] ¿Creó un `declare module '*'` comodín que desactiva tipos para cualquier paquete?
- [ ] ¿Re-exporta tipos con `export { MyType }` en lugar de `export type { MyType }`?

## Referencias

- [TypeScript: verbatimModuleSyntax](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax)
- [TypeScript Handbook: Declaration Merging & Module Augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation)
