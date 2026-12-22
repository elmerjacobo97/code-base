# Formateo, linting y análisis estático

Referencia: https://codebase.elmerjacobo.dev/conceptos/formateo-y-linting/

## Buenas prácticas

- **Un solo formateador por tipo de archivo**: nunca ejecutes Prettier y Biome (o ESLint con reglas de formato) sobre los mismos archivos; si usas Prettier + ESLint, desactiva las reglas de formato en ESLint (`eslint-config-prettier`).
- **Respeta siempre el tooling ya configurado en el repo** (`.prettierrc`, `biome.json`, `oxlintrc.json`, `pint.json`): no introduzcas una segunda herramienta en un PR de una feature.
- **Automatiza en CI y pre-commit**, no en revisiones humanas ni en prompts de IA: todo error mecánico (comillas, imports sin usar, indentación) debe vivir en el formateador/linter, no en `AGENTS.md` ni en comentarios de PR.
- Elige la herramienta según los archivos reales del proyecto: **Biome** (o **Oxlint + Oxfmt/Prettier**) para proyectos JS/TS modernos; **Prettier** cuando necesites soporte sólido para `.astro`, `.md` o templates; **Laravel Pint + Larastan** en Laravel/PHP.
- Incluye un archivo `.editorconfig` básico y los scripts `format` + `format:check` (o `--test`) para que tanto humanos como agentes verifiquen el formato con un único comando determinista.

## Seguridad y rendimiento

- **Formateo de golpe en repos existentes**: si cambias de formateador o de estilo en un proyecto en marcha, hazlo en un **commit aislado** y añádelo a `.git-blame-ignore-revs` para no ensuciar `git blame`.
- **Hooks rápidos**: limita `pre-commit` solo a archivos en _staging_ (`lint-staged` / `biome check --staged`) y deja el chequeo completo del repo para CI; si un hook tarda 30 segundos, el equipo acabará usando `--no-verify`.

## Checklist de revisión

- [ ] ¿La IA instaló un segundo formateador o linter (por ejemplo Prettier en un repo con `biome.json`, o ESLint en uno con Oxlint)?
- [ ] ¿Añadió `eslint-disable`, `biome-ignore` o `@ts-ignore` para callar un aviso real en lugar de arreglar el código?
- [ ] ¿Reformateó archivos no relacionados con el cambio actual ensuciando el diff?
- [ ] ¿Dejó sin ejecutar el comando de verificación del repo (`format:check`, `lint`, `pint --test`) antes de dar la tarea por terminada?
- [ ] ¿Escribió reglas cosméticas en `CLAUDE.md`/`AGENTS.md` que deberían ser configuración del formateador/linter?
