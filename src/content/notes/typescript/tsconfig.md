---
title: tsconfig
description: Las opciones del compilador que más importan y una base recomendada.
level: intermedio
tags: [tsconfig, compilador, configuracion]
updatedOn: 2026-12-18
order: 5
---

## Qué es

`tsconfig.json` configura el compilador: qué archivos incluye, qué tan estricto es y para qué entorno genera código. Un `tsconfig` laxo deja pasar la mayoría de los errores que TypeScript podría detectar.

## Cómo funciona

```mermaid
flowchart LR
  TS[".ts / .tsx"] --> TSC{"tsc / bundler"}
  CFG["tsconfig.json"] --> TSC
  TSC --> CHECK["Comprobación de tipos"]
  TSC --> JS[".js (si emite)"]
```

En proyectos con Vite, Next.js o Astro, el **bundler** transpila el código y `tsc` se usa solo para comprobar tipos (`noEmit: true`).

## Uso correcto

Base recomendada para un proyecto moderno con bundler:

```json
{
	"compilerOptions": {
		"target": "ES2022",
		"module": "ESNext",
		"moduleResolution": "Bundler",
		"strict": true,
		"noUncheckedIndexedAccess": true,
		"noImplicitOverride": true,
		"exactOptionalPropertyTypes": true,
		"verbatimModuleSyntax": true,
		"isolatedModules": true,
		"skipLibCheck": true,
		"noEmit": true
	}
}
```

| Opción                       | Qué evita                                                         |
| ---------------------------- | ----------------------------------------------------------------- |
| `strict`                     | Activa `strictNullChecks`, `noImplicitAny` y más. Imprescindible. |
| `noUncheckedIndexedAccess`   | `items[0]` es `T \| undefined`, no `T`.                           |
| `exactOptionalPropertyTypes` | Distingue "propiedad ausente" de "`undefined` explícito".         |
| `verbatimModuleSyntax`       | Obliga a `import type` para imports solo de tipos.                |

## Ejemplo real

Sin `noUncheckedIndexedAccess`, esto compila y falla en runtime:

```ts
const [firstOrder] = orders; // Order (it's a lie if orders is empty)
firstOrder.total; // TypeError on an empty array

// with noUncheckedIndexedAccess: firstOrder is Order | undefined
if (firstOrder) firstOrder.total;
```

## Buenas prácticas

- Empieza siempre con `strict: true`, `noUncheckedIndexedAccess: true` y `verbatimModuleSyntax: true`. Activarlos después en un proyecto grande es costoso.
- Extiende la base del framework (`astro/tsconfigs/strict`, `@tsconfig/node22`) en lugar de escribir todo a mano.
- Aplica rigor total en código de producción (`src/`) y criterio pragmático en tests o fixtures, sin relajar el `tsconfig` principal.
- Ejecuta la comprobación de tipos en CI (`tsc --noEmit`, `astro check`, `vue-tsc`).

## Errores comunes

```json
// Bad: turning off strictness to silence errors
{ "compilerOptions": { "strict": false, "noImplicitAny": false } }
```

```ts
// Bad: believing the dev server checks types: Vite/esbuild only strip them
// Good: run tsc --noEmit (or the framework's check command) in CI
```

## Seguridad y rendimiento

- `skipLibCheck: true` acelera mucho la compilación sin perder seguridad en tu código.
- `incremental: true` cachea resultados entre ejecuciones en proyectos grandes.

## Al revisar código de IA

- [ ] ¿Desactiva `strict` u opciones estrictas para que el código compile?
- [ ] ¿Usa `moduleResolution` antiguo (`node`) en un proyecto con bundler?
- [ ] ¿El proyecto comprueba tipos en CI o solo confía en el editor?

## Referencias

- [TSConfig Reference](https://www.typescriptlang.org/tsconfig/)
