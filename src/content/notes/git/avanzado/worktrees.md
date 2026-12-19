---
title: Git Worktrees
description: Trabajar en múltiples ramas simultáneamente desde un único repositorio sin usar stash ni clonar de nuevo, con convenciones de carpetas y limpieza.
level: intermedio
tags: [git, worktree, parallel, workflows, productivity]
updatedOn: 2026-12-18
order: 1
---

## Qué es

**`git worktree`** te permite tener **múltiples directorios de trabajo activos al mismo tiempo** conectados a una sola base de datos `.git`. En lugar de hacer `git stash`, cambiar de rama, reinstalar dependencias y perder el estado del editor cada vez que llega un hotfix o revisas un PR (o lanzas agentes en paralelo), abres una carpeta separada con su propia rama y su propio `HEAD`.

## Cómo funciona

El repositorio principal conserva el directorio `.git/` completo (objetos, historial, configuración y remotos). Cada _linked worktree_ solo contiene un pequeño archivo `.git` de texto que apunta a `.git/worktrees/<nombre>`, donde guarda su propio `HEAD` y su propio staging area (`index`).

```mermaid
flowchart TD
  DB["Repositorio compartido (.git/objects · refs · config)"]:::info
  DB --> W1["../app/<br/>rama: main"]:::ok
  DB --> W2["../app-hotfix/<br/>rama: fix/checkout"]:::ok
  DB --> W3["../app-review/<br/>detached HEAD / pr-142"]:::ok
```

Como todos los worktrees comparten objetos y referencias:

- Crear un worktree es instantáneo y apenas duplica espacio del historial.
- Un commit creado en un worktree es visible inmediatamente desde cualquier otro.
- **Restricción de seguridad**: Git impide tener la **misma rama** activa en dos worktrees a la vez (para que uno no sobrescriba el estado de la rama del otro). Si solo quieres inspeccionar una rama que ya está abierta, usa `--detach`.

## Uso correcto

Ciclo completo de creación, listado y eliminación usando carpetas hermanas fuera del repo principal:

```shell
# Create a new worktree with a brand-new branch based on origin/main
git worktree add -b fix/payment-timeout ../app-payment-timeout origin/main

# Create a worktree for an existing branch
git worktree add ../app-feat-search feat/search

# Open a read-only/inspection worktree on an already checked-out branch
git worktree add --detach ../app-main-check origin/main

# List all active worktrees, their paths, and current branches
git worktree list

# Cleanly remove the worktree directory and its Git metadata
git worktree remove ../app-payment-timeout
```

## Ejemplo real

Atender un bug urgente en producción o revisar un Pull Request mientras tienes cambios a medias (y un servidor dev corriendo) en tu feature principal:

```shell
# From ~/projects/shop (currently on feat/new-checkout with uncommitted edits)
git fetch origin
git worktree add -b hotfix/tax-rounding ../shop-hotfix origin/main

cd ../shop-hotfix
# Copy or link ignored local environment files (worktrees don't copy untracked files)
cp ../shop/.env.local .env.local
pnpm install --frozen-lockfile
pnpm test

# Fix, commit, and push independently without touching ~/projects/shop
git add src/lib/tax.ts src/lib/tax.test.ts
git commit -m "fix(tax): round half-even on multi-currency invoices"
git push -u origin hotfix/tax-rounding

# Clean up once merged
cd ../shop
git worktree remove ../shop-hotfix
git branch -d hotfix/tax-rounding
```

## Buenas prácticas

- **Usa carpetas hermanas (o un directorio contenedor dedicado)**: nunca crees un worktree _dentro_ de la carpeta del repositorio principal (salvo que esté explícitamente ignorado), porque contaminará `git status` y búsquedas del editor.
- **Nombra cada carpeta según su rama o tarea**: `../proyecto-fix-auth` o `../proyecto-pr-142` mantiene claro qué hace cada terminal.
- **Automatiza archivos ignorados**: archivos como `.env`, certificados locales o `node_modules/` no se copian automáticamente porque no están en Git. Un script pequeño de bootstrap (`pnpm setup` o `make worktree-init`) evita perder tiempo copiándolos a mano.
- **Borra siempre con `git worktree remove`**: si borraste la carpeta manualmente con `rm -rf`, ejecuta `git worktree prune` para limpiar las referencias huérfanas en `.git/worktrees/`.
- **Ideal para trabajo paralelo con agentes de IA**: asignar un worktree distinto a cada tarea paralela evita que editen los mismos archivos o pisen tu working tree.

## Errores comunes

```shell
# Bad: creating a worktree inside the tracked repository folder
git worktree add ./tmp-hotfix hotfix/login

# Good: place linked worktrees as sibling directories (or in a dedicated parent folder)
git worktree add ../my-app-hotfix hotfix/login
```

```shell
# Bad: deleting the folder with rm -rf leaves stale locks blocking that branch
rm -rf ../my-app-hotfix
git switch hotfix/login
# fatal: 'hotfix/login' is already used by worktree at '../my-app-hotfix'

# Good: remove through Git (or prune stale metadata if already deleted)
git worktree remove ../my-app-hotfix
# If already deleted manually:
git worktree prune
```

## Seguridad y rendimiento

- **Puertos y bases de datos compartidas**: dos worktrees del mismo proyecto que arrancan el servidor local a la vez pueden colisionar en el mismo puerto (`3000`/`4321`) o escribir en la misma base de datos SQLite/Postgres local. Asigna puertos o bases separadas si corres ambos en paralelo.
- **Nunca ejecutes herramientas que reescriben todo el historial (`git filter-repo`) con múltiples worktrees abiertos**: al cambiar todos los hashes del repositorio, los demás worktrees quedarán rotos apuntando a commits inexistentes. Elimina todos los worktrees antes de reescribir historial.
- Si usas `pnpm`, su almacén global con enlaces duros hace que `pnpm install` en un nuevo worktree tarde pocos segundos y apenas consuma disco extra.

## Al revisar código de IA

- [ ] ¿La IA intenta hacer `git worktree add` sobre una rama que ya está activa en otro worktree sin usar `-b` o `--detach`?
- [ ] ¿Crea el worktree dentro del directorio del repositorio actual sin estar en `.gitignore`?
- [ ] ¿Borra el directorio con `rm -rf` olvidando `git worktree remove` o `git worktree prune`?
- [ ] ¿Asume que `.env` o `node_modules/` ya existen automáticamente dentro del nuevo worktree?

## Referencias

- [Git Docs: git-worktree](https://git-scm.com/docs/git-worktree)
- [Git Docs: gitrepository-layout (worktrees)](https://git-scm.com/docs/gitrepository-layout)
