---
title: Git y flujos de trabajo
description: Commits atómicos, Conventional Commits, merge frente a rebase, resolución de conflictos y rescate con reflog y bisect.
level: fundamento
tags: [git, conventional-commits, rebase, merge, bisect]
updatedOn: 2026-12-18
order: 6
---

## Qué es

**Git** es un sistema de control de versiones basado en instantáneas (commits) enlazadas en un grafo. Usarlo bien —commits pequeños con intención clara, ramas limpias y saber cuándo usar `merge` o `rebase`— convierte el historial en documentación viva y te permite revertir errores en segundos.

## Cómo funciona

Cada archivo pasa por tres zonas: el **directorio de trabajo**, el **staging area (index)** y el **historial de commits**. `git add` elige exactamente qué cambios entran en el siguiente commit (no tiene por qué ser todo el archivo).

```mermaid
flowchart TD
  W["Working directory<br/>archivos editados"] -- "git add <archivos>" --> S["Staging area<br/>(cambios seleccionados)"]
  S -- "git commit" --> L["Historial local<br/>(commits inmutables)"]:::info
  L -- "git push" --> R["Remoto (origin)"]:::ok
```

- **`merge`**: une dos ramas creando un commit de fusión sin reescribir el historial existente. Seguro siempre, incluso en ramas compartidas.
- **`rebase`**: recoloca tus commits locales encima de la punta actual de `main`, dejando un historial lineal. Reescribe hashes: **únicamente sobre ramas propias** antes de compartirlas.

## Uso correcto

Flujo limpio con commits atómicos siguiendo **Conventional Commits**:

```shell
# Create a focused branch from an updated main
git switch main
git pull --ff-only origin main
git switch -c fix/sidebar-scroll

# Stage only related files (never blind git add . when mixing tasks)
git add src/components/Sidebar.astro src/components/SidebarGroup.astro
git commit -m "fix(sidebar): collapse inactive groups and scroll active link into view"

# Push branch
git push -u origin fix/sidebar-scroll
```

## Ejemplo real

Encontrar el commit exacto que rompió una función usando `git bisect` (búsqueda binaria sobre el historial) o recuperar un commit borrado por error con `git reflog`:

```shell
# Binary search to find the commit that introduced a bug
git bisect start
git bisect bad                 # current commit is broken
git bisect good v1.0.0         # known working tag/commit
# Test each checkout and mark `git bisect good` or `git bisect bad`
git bisect reset               # return to your branch when done
```

```shell
# Rescue work after an accidental reset or deleted branch
git reflog -n 10
git switch -c rescue-branch HEAD@{2}
```

## Buenas prácticas

- **Un commit = un cambio lógico**: separa refactors, features y documentación en commits distintos para facilitar revisiones y `git revert`.
- **Conventional Commits**: usa prefijos consistentes (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`) describiendo el **por qué** o la intención, no una lista de archivos.
- Usa `git push --force-with-lease` en lugar de `--force` cuando necesites actualizar una rama propia tras un rebase: falla de forma segura si alguien más subió cambios.
- Revisa siempre `git diff --staged` antes de confirmar para detectar `console.log`, credenciales o archivos olvidados.

## Errores comunes

```shell
# Bad: blind staging mixes unrelated changes, temp files or .env secrets
git add .
git commit -m "wip fixes"

# Good: inspect status, stage explicitly and write an intentional message
git status --short
git add src/lib/auth.ts src/lib/auth.test.ts
git commit -m "fix(auth): regenerate session id after login"
```

```shell
# Bad: rebasing a shared branch (like main) rewrites history for the entire team
git checkout main
git rebase feature/login
git push --force origin main

# Good: rebase only your local feature branch onto updated main
git switch feature/login
git fetch origin
git rebase origin/main
```

## Seguridad y rendimiento

- **Nunca subas `.env`, claves privadas ni dumps de base de datos**: añade patrones en `.gitignore` desde el primer día. Si un secreto llegó al remoto, rótalo inmediatamente aunque lo borres del historial.
- **No comitees binarios grandes ni artefactos generados** (`dist/`, `node_modules/`, vídeos): inflan el repositorio para siempre.
- Evita `git reset --hard` sin comprobar primero `git status` o guardar un respaldo con `git stash push -u`.

## Al revisar código de IA

- [ ] ¿La IA sugirió `git push --force` o `git reset --hard` sin avisar de que destruye cambios?
- [ ] ¿Usó `git add .` o `git commit -am` incluyendo archivos sin relación o temporales?
- [ ] ¿El mensaje del commit es genérico (`"update files"`, `"fix bug"`) en vez de explicar qué y por qué?
- [ ] ¿Quedaron archivos generados (`dist/`, `.env`, cachés) sin ignorar en `.gitignore`?

## Referencias

- [Pro Git Book](https://git-scm.com/book/es/v2)
- [Conventional Commits](https://www.conventionalcommits.org/es/)
