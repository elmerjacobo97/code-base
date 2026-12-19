---
title: Staging, commits atómicos y mensajes
description: Selección granular con git add -p, Conventional Commits, .gitignore y .gitattributes para mantener un historial legible y seguro.
level: fundamento
tags: [git, commits, staging, conventional-commits, gitignore]
updatedOn: 2026-12-18
order: 2
---

## Qué es

Un **commit atómico** agrupa exactamente un cambio lógico completo y coherente —ni medio refactor ni tres tareas mezcladas— acompañado de un mensaje que explica **qué cambia y por qué**. El **staging area** existe precisamente para separar lo que editaste en disco de lo que merece formar parte de cada commit.

## Cómo funciona

Cuando editas varios bloques dentro de un mismo archivo, `git add -p` (_patch mode_) divide las diferencias en fragmentos (_hunks_) para que aceptes (`y`), rechaces (`n`) o dividas (`s`) cada bloque de forma independiente antes de confirmar.

```mermaid
flowchart TD
  A["Archivo con 2 cambios<br/>(bugfix + refactor)"] --> B["git add -p"]
  B -- "hunk 1: bugfix (y)" --> C["Commit 1<br/>fix(auth): validate expiry"]:::ok
  B -- "hunk 2: refactor (n → siguiente commit)" --> D["Commit 2<br/>refactor(auth): extract token parser"]:::info
```

Al mismo tiempo, dos archivos de control en la raíz protegen qué entra y cómo se almacena:

- **`.gitignore`**: excluye archivos **no rastreados** (_untracked_) como `.env`, `node_modules/` o `dist/`. No afecta a archivos que ya fueron comiteados antes.
- **`.gitattributes`**: normaliza finales de línea (`LF` frente a `CRLF`), marca archivos binarios para que Git no intente fusionarlos y oculta archivos generados en diffs de Pull Requests (`linguist-generated`).

## Uso correcto

Prepara solo los bloques relevantes y redacta el mensaje siguiendo **Conventional Commits** (`tipo(alcance): resumen en imperativo`):

```shell
# Stage changes hunk by hunk instead of whole files
git add -p src/lib/session.ts

# Review the exact staged diff before committing
git diff --staged

# Commit with clear intent (subject <= 72 chars + optional body explaining "why")
git commit -m "fix(auth): reject expired refresh tokens before rotation" \
  -m "Previously, clock skew allowed rotated tokens to extend expired sessions."
```

Si olvidaste añadir un archivo o quieres corregir el mensaje del **último commit local** (aún no publicado):

```shell
git add src/lib/session.test.ts
git commit --amend --no-edit
```

## Ejemplo real

Un `.gitattributes` mínimo y portable evita diffs gigantes causados por diferencias entre Windows (`CRLF`) y macOS/Linux (`LF`):

```ini
# Normalize text files to LF in the repository
* text=auto eol=lf

# Keep Windows scripts with CRLF
*.bat text eol=crlf
*.ps1 text eol=crlf

# Prevent diff/merge corruption on binary assets
*.png binary
*.webp binary
*.woff2 binary

# Collapse lockfiles in GitHub/GitLab pull request diffs
pnpm-lock.yaml linguist-generated=true
```

Y para dejar de rastrear un archivo que se coló antes de añadirlo a `.gitignore` sin borrarlo de tu disco:

```shell
# Remove from index only, keep local file on disk
git rm --cached .env.local
echo ".env.local" >> .gitignore
git add .gitignore
git commit -m "chore: stop tracking local env file"
```

## Buenas prácticas

- **Un commit = una intención revisable y revertible**: separa formateo, refactors y cambios de comportamiento. Si un cambio rompe producción, `git revert` solo deshará ese cambio sin arrastrar trabajo ajeno.
- **Conventional Commits consistentes**: usa tipos claros (`feat`, `fix`, `refactor`, `docs`, `test`, `perf`, `chore`, `ci`) y añade `!` (`feat!:`) o el pie `BREAKING CHANGE:` cuando rompas compatibilidad.
- **Explica el por qué en el cuerpo**: el diff ya muestra _qué_ líneas cambiaron; el cuerpo del commit debe explicar la restricción, el bug o la decisión de negocio que motivó el cambio.
- Usa `git commit --amend` únicamente sobre commits que **aún no existen en el remoto compartido**, porque genera un nuevo hash.

## Errores comunes

```shell
# Bad: blind staging mixes unrelated edits, debug logs, or untracked secrets
git add .
git commit -m "wip fixes"

# Good: inspect status, stage explicitly (or with -p), and describe the intent
git status --short
git add -p src/lib/pricing.ts
git add src/lib/pricing.test.ts
git commit -m "fix(pricing): round tax totals per invoice instead of per line"
```

```shell
# Bad: assuming adding a file to .gitignore untrack it automatically
echo "config/local.json" >> .gitignore

# Good: untrack it from the index as well, keeping your local copy
git rm --cached config/local.json
echo "config/local.json" >> .gitignore
```

## Seguridad y rendimiento

- **Nunca comitees secretos ni binarios pesados** (`.env`, certificados `.pem`, dumps `.sql`, vídeos): `.gitignore` evita accidentes, pero si un secreto llegó al historial remoto debes **rotar la credencial de inmediato**.
- Ignora archivos generados y cachés locales (`dist/`, `.astro/`, `coverage/`, `.DS_Store`): inflan el repositorio y generan conflictos inútiles en cada PR.
- Para ignorar archivos propios de tu entorno sin ensuciar el `.gitignore` del equipo, usa `.git/info/exclude` (solo este repo) o `core.excludesFile` (global).

## Al revisar código de IA

- [ ] ¿La IA ejecutó `git add .` o `git add -A` metiendo archivos temporales, capturas o cambios ajenos a la tarea?
- [ ] ¿El mensaje del commit es genérico (`"update files"`, `"fix stuff"`) o enumera nombres de archivo en lugar de explicar el propósito?
- [ ] ¿Mezcló un refactor de estilo con un fix de lógica en el mismo commit, dificultando la revisión?
- [ ] ¿Añadió un archivo ya rastreado a `.gitignore` olvidando `git rm --cached`?

## Referencias

- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/es/v1.0.0/)
- [Git Docs: git-add (Interactive mode)](https://git-scm.com/docs/git-add#_interactive_mode)
- [Git Docs: gitignore](https://git-scm.com/docs/gitignore)
- [Git Docs: gitattributes](https://git-scm.com/docs/gitattributes)
