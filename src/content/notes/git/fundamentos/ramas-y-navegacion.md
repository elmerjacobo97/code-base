---
title: Ramas, HEAD y navegación moderna
description: Cómo funcionan las ramas y detached HEAD, cambiar con git switch, guardar trabajo temporal con stash y etiquetar versiones con tags.
level: fundamento
tags: [git, branches, switch, stash, tags]
updatedOn: 2026-12-18
order: 3
---

## Qué es

Una **rama** en Git es un puntero móvil a un commit concreto que avanza automáticamente con cada nuevo commit. Desde Git 2.23 existen dos comandos especializados —`git switch` para ramas y `git restore` para archivos— que reemplazan el uso ambiguo del antiguo `git checkout`.

## Cómo funciona

Normalmente `HEAD` apunta de forma simbólica a una rama (`HEAD → main → commit C3`). Cuando navegas directamente a un hash, una etiqueta o una rama remota sin crear una rama local, entras en **detached HEAD** (`HEAD → commit C2`): puedes inspeccionar y probar el código, pero cualquier commit nuevo quedará huérfano si vuelves a otra rama sin crear un puntero antes.

```mermaid
flowchart TD
  A["git switch"] --> B{"Destino"}
  B -- "Rama local (main / feat/...)" --> C["HEAD apunta a la rama<br/>los commits avanzan la rama"]:::ok
  B -- "Commit o tag (--detach)" --> D["Detached HEAD<br/>commits nuevos quedan sin rama"]:::info
  D -- "git switch -c rescate" --> C
```

Para guardar cambios a medio hacer sin crear commits sucios existe **`git stash`**, que apila una instantánea temporal (working tree + staging) y limpia el directorio de trabajo. Por otro lado, los **`tags`** fijan punteros inmutables sobre commits de lanzamiento (`v1.4.0`).

## Uso correcto

Operaciones diarias con `git switch` y gestión limpia de ramas:

```shell
# Create and switch to a new branch from current HEAD
git switch -c feat/export-csv

# Switch back to the previous branch (like cd -)
git switch -

# Create a local branch tracking a remote branch
git fetch origin
git switch --track origin/release/2.1

# Delete a branch already merged (safe: fails if unmerged)
git branch -d feat/export-csv
```

Guardar y recuperar trabajo temporal de forma explícita con `git stash`:

```shell
# Save tracked AND untracked files with a descriptive message
git stash push -u -m "wip: table pagination filters"

# Inspect saved stashes and their diff
git stash list
git stash show -p stash@{0}

# Reapply and keep the stash until verified (drop manually afterwards)
git stash apply stash@{0}
git stash drop stash@{0}
```

## Ejemplo real

Crear un **tag anotado** para una release siguiendo Versionado Semántico (SemVer) y publicarlo de forma explícita:

```shell
# Annotated tag: stores tagger, date, message, and optional signature
git tag -a v1.4.0 -m "Release v1.4.0: add Git knowledge section"

# Push only that specific tag (avoid pushing accidental local tags)
git push origin v1.4.0

# Inspect a past release without altering any branch
git switch --detach v1.4.0
# ...run checks or build...
git switch -
```

Si hiciste commits por accidente en estado _detached HEAD_, no se pierden: crea una rama en el sitio antes de marcharte:

```shell
git switch -c fix/recovered-from-detached
```

## Buenas prácticas

- **Usa `git switch` para ramas y `git restore` para archivos**: reduce errores fatales cuando una rama y un archivo se llaman parecido.
- **Nombra ramas con prefijo semántico y minúsculas**: `feat/oauth-pkce`, `fix/sidebar-scroll`, `chore/upgrade-astro`. Evita nombres vagos como `test`, `fix2` o `dev-final`.
- **Prefiere tags anotados (`-a`) para releases**: los tags ligeros (sin `-a`) solo son punteros sin metadatos y comandos como `git describe` los ignoran por defecto.
- **No uses `git stash` como almacén a largo plazo**: un stash olvidado durante semanas pierde contexto y genera conflictos al aplicarlo. Si el trabajo durará más de un día, crea una rama temporal.

## Errores comunes

```shell
# Bad: plain git stash ignores untracked new files and leaves no description
git stash

# Good: include untracked files (-u) and name what you parked
git stash push -u -m "wip: invoice pdf layout"
```

```shell
# Bad: force-deleting a branch without checking if commits were merged
git branch -D feat/billing

# Good: use -d first; Git protects you by refusing if work would be lost
git branch -d feat/billing
```

```shell
# Bad: git push --tags pushes every local temporary tag you ever created
git push --tags

# Good: push a specific release tag or enable push.followTags for annotated tags
git push origin v1.4.0
```

## Seguridad y rendimiento

- Borra ramas locales y remotas ya integradas (`git fetch --prune` + `git branch -d`): cientos de ramas obsoletas ralentizan el autocompletado y ensucian el grafo del equipo.
- `git stash pop` borra el stash en cuanto aplica limpiamente, pero si hay conflictos lo conserva; usar `apply` y luego `drop` tras verificar evita sorpresas si algo falla a mitad de camino.
- Activa reglas de protección de ramas (_branch protection_) en `main` en GitHub/GitLab para impedir borrados o `push --force` accidentales.

## Al revisar código de IA

- [ ] ¿La IA propone `git checkout -b` o `git checkout -- <archivo>` en lugar de los comandos modernos `git switch -c` y `git restore`?
- [ ] ¿Sugiere `git branch -D` por defecto cuando `-d` habría advertido de commits sin fusionar?
- [ ] ¿Usa `git stash` sin `-u` cuando acabas de crear archivos nuevos que quedarían sin guardar?
- [ ] ¿Recomienda `git push --tags` indiscriminadamente en lugar de publicar la etiqueta exacta de la release?

## Referencias

- [Git Docs: git-switch](https://git-scm.com/docs/git-switch)
- [Git Docs: git-stash](https://git-scm.com/docs/git-stash)
- [Git Docs: git-tag](https://git-scm.com/docs/git-tag)
- [Pro Git: Ramificaciones en Git](https://git-scm.com/book/es/v2/Ramificaciones-en-Git-%C2%BFQu%C3%A9-es-una-rama%3F)
