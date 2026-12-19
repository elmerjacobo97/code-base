---
title: Formateo, linting y análisis estático
description: Diferencia entre formateadores, linters y type checkers; Biome, Oxlint/Oxfmt, Prettier, ESLint, Laravel Pint y automatización en CI.
level: fundamento
tags: [formateo, linting, prettier, biome, oxlint, eslint, pint, ci]
updatedOn: 2026-12-19
order: 6
---

## Qué es

La calidad mecánica del código se apoya en **tres capas distintas** que conviene no confundir: el **formateador** (estilo visual sin cambiar comportamiento), el **linter** (detecta bugs probables y malas prácticas) y el **análisis estático / type checker** (`tsc`, `astro check`, Larastan/PHPStan), que verifica tipos y contratos en todo el proyecto.

## Cómo funciona

El error clásico en proyectos JS/TS ha sido mezclar reglas de estilo dentro del linter y enfrentar dos herramientas sobre el mismo archivo. En el ecosistema moderno, herramientas nativas en Rust (**Biome**, **Oxlint / Oxfmt**) sustituyen cadenas lentas de plugins con una sola herramienta rápida, mientras **Prettier** y **ESLint** siguen vigentes cuando necesitas plugins de formatos concretos (`.astro`, `.vue`, `.md`, reglas _type-aware_).

```mermaid
flowchart TD
  C["Cambio en el código"] --> F["1. Formateador<br/>Biome / Prettier / Oxfmt / Pint"]:::info
  F --> L["2. Linter<br/>Biome / Oxlint / ESLint"]:::info
  L --> T["3. Type checker<br/>tsc / astro check / Larastan"]:::info
  T --> G{"¿Todo pasa en CI?"}
  G -- "Sí" --> OK["Código consistente sin debatir estilo en PRs"]:::ok
  G -- "No / dos formateadores chocan" --> ERR["Diffs ruidosos y merges rotos"]:::err
```

| Herramienta        | Rol                    | Ecosistema / Cuándo elegirla                                                           |
| ------------------ | ---------------------- | -------------------------------------------------------------------------------------- |
| **Biome**          | Formateador + Linter   | JS, TS, JSX, JSON, CSS. Muy rápido (Rust), cero peleas de plugins en proyectos nuevos. |
| **Oxlint / Oxfmt** | Linter (+ formateador) | JS/TS muy grandes o monorepos; ultrarrápido y combinable con ESLint/Prettier.          |
| **Prettier**       | Formateador            | El estándar cuando tu repo mezcla `.astro`, `.md`, `.vue`, `.svelte` o YAML.           |
| **ESLint**         | Linter                 | Cuando necesitas reglas _type-aware_ (`typescript-eslint`) o plugins específicos.      |
| **Laravel Pint**   | Formateador            | Estándar oficial en Laravel/PHP (sobre PHP-CS-Fixer, cero configuración inicial).      |
| **tsc / Larastan** | Análisis estático      | Comprobación profunda de tipos en TypeScript y Laravel/PHP.                            |

## Uso correcto

Configuración mínima y limpia con **Biome** para un proyecto moderno de TypeScript/React/Node (un solo archivo reemplaza `.prettierrc` + `eslint.config.*`):

```json
{
	"$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
	"formatter": {
		"indentStyle": "tab",
		"lineWidth": 100
	},
	"linter": {
		"enabled": true,
		"rules": {
			"recommended": true
		}
	},
	"javascript": {
		"formatter": {
			"quoteStyle": "single"
		}
	}
}
```

## Ejemplo real

Scripts simétricos en `package.json` (un comando que corrige en local y otro de solo lectura que bloquea en CI) y su equivalente en un proyecto **Laravel**:

```json
{
	"scripts": {
		"format": "biome format --write .",
		"format:check": "biome format .",
		"lint": "biome lint .",
		"check": "tsc --noEmit && biome check ."
	}
}
```

```bash
# Laravel (PHP): format locally, verify in CI without modifying files
vendor/bin/pint
vendor/bin/pint --test
vendor/bin/phpstan analyse
```

## Buenas prácticas

- **Un solo formateador por tipo de archivo**: nunca ejecutes Prettier y Biome (o ESLint con reglas de formato) sobre los mismos archivos; si usas Prettier + ESLint, desactiva las reglas de formato en ESLint (`eslint-config-prettier`).
- **Respeta siempre el tooling ya configurado en el repo** (`.prettierrc`, `biome.json`, `oxlintrc.json`, `pint.json`): no introduzcas una segunda herramienta en un PR de una feature.
- **Automatiza en CI y pre-commit**, no en revisiones humanas ni en prompts de IA: todo error mecánico (comillas, imports sin usar, indentación) debe vivir en el formateador/linter, no en `AGENTS.md` ni en comentarios de PR.
- Elige la herramienta según los archivos reales del proyecto: **Biome** (o **Oxlint + Oxfmt/Prettier**) para proyectos JS/TS modernos; **Prettier** cuando necesites soporte sólido para `.astro`, `.md` o templates; **Laravel Pint + Larastan** en Laravel/PHP.
- Incluye un archivo `.editorconfig` básico y los scripts `format` + `format:check` (o `--test`) para que tanto humanos como agentes verifiquen el formato con un único comando determinista.

## Errores comunes

```json
// Bad: running two formatters on the same files creates endless ping-pong diffs
{
	"scripts": {
		"format": "prettier --write . && biome format --write ."
	}
}

// Good: pick one formatter per file type and keep a read-only check for CI
{
	"scripts": {
		"format": "biome format --write .",
		"format:check": "biome format ."
	}
}
```

```ts
// Bad: disabling lint rules globally or sprinkling eslint-disable without explanation
/* eslint-disable */
export function parseData(x: any) {
	return x;
}

// Good: fix the underlying issue, or narrow the disable to one line with a clear reason
```

## Seguridad y rendimiento

- **Formateo de golpe en repos existentes**: si cambias de formateador o de estilo en un proyecto en marcha, hazlo en un **commit aislado** y añádelo a `.git-blame-ignore-revs` para no ensuciar `git blame`.
- **Hooks rápidos**: limita `pre-commit` solo a archivos en _staging_ (`lint-staged` / `biome check --staged`) y deja el chequeo completo del repo para CI; si un hook tarda 30 segundos, el equipo acabará usando `--no-verify`.

## Al revisar código de IA

- [ ] ¿La IA instaló un segundo formateador o linter (por ejemplo Prettier en un repo con `biome.json`, o ESLint en uno con Oxlint)?
- [ ] ¿Añadió `eslint-disable`, `biome-ignore` o `@ts-ignore` para callar un aviso real en lugar de arreglar el código?
- [ ] ¿Reformateó archivos no relacionados con el cambio actual ensuciando el diff?
- [ ] ¿Dejó sin ejecutar el comando de verificación del repo (`format:check`, `lint`, `pint --test`) antes de dar la tarea por terminada?
- [ ] ¿Escribió reglas cosméticas en `CLAUDE.md`/`AGENTS.md` que deberían ser configuración del formateador/linter?

## Referencias

- [Biome Documentation](https://biomejs.dev)
- [Oxc: Oxlint & Oxfmt](https://oxc.rs)
- [Prettier Documentation](https://prettier.io/docs/)
- [Laravel Pint](https://laravel.com/docs/pint)
