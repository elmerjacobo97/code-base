---
title: Merge frente a Rebase
description: Fast-forward, 3-way merge, squash merge, rebase lineal, la regla de oro de ramas compartidas y updateRefs para ramas apiladas.
level: intermedio
tags: [git, merge, rebase, fast-forward, stacked-branches]
updatedOn: 2026-12-18
order: 1
---

## Qué es

`git merge` y `git rebase` resuelven el mismo problema —integrar cambios de una rama en otra— con filosofías opuestas: **`merge`** preserva la historia real tal como ocurrió creando un commit de fusión, mientras que **`rebase`** reescribe tus commits encima de una nueva base para producir un historial lineal y fácil de leer.

## Cómo funciona

Al fusionar dos ramas divergentes, Git busca su ancestro común (_merge base_) y utiliza el motor **ORT** (único motor de fusión desde Git 2.50, más rápido y preciso con renombrados que el antiguo `recursive`).

```mermaid
flowchart TD
  A["¿La rama ya fue compartida<br/>con otras personas?"] -- "Sí (main, release, rama común)" --> B["Usa git merge<br/>(no reescribe hashes)"]:::ok
  A -- "No (tu rama local de feature)" --> C{"¿Qué historial buscas?"}
  C -- "Lineal y limpio antes del PR" --> D["git rebase origin/main"]:::info
  C -- "Preservar contexto de rama" --> E["git merge --no-ff"]:::ok
```

Existen tres estrategias principales de integración:

- **Fast-forward (`--ff-only`)**: si la rama destino no avanzó desde que creaste la rama, Git simplemente mueve el puntero hacia delante sin crear commit de fusión.
- **3-way merge (`--no-ff`)**: crea un commit con dos padres que agrupa explícitamente toda la feature. Facilita revertir una feature entera con `git revert -m 1`.
- **Rebase**: toma cada commit de tu rama local y lo vuelve a aplicar uno por uno sobre la nueva base, generando **nuevos hashes**. Si trabajas con ramas apiladas (_stacked branches_, donde `feat-b` nace de `feat-a`), `--update-refs` (o `rebase.updateRefs = true`) actualiza automáticamente los punteros de las ramas intermedias al rebasar la última.

## Uso correcto

Actualizar tu rama propia con los últimos cambios de `main` mediante `rebase`:

```shell
# Fetch latest remote refs without touching local branches
git fetch origin

# Replay your local feature commits on top of origin/main
git switch feat/search-filters
git rebase origin/main
```

Integrar una rama en `main` preservando el punto de fusión o asegurando avance limpio:

```shell
git switch main
git pull --ff-only origin main

# Option A: preserve feature grouping with a merge commit
git merge --no-ff feat/search-filters

# Option B: require strictly linear history (fails if branches diverged)
git merge --ff-only feat/search-filters
```

## Ejemplo real

Mover una subrama creada por error desde `feat/auth` hacia `main` con `git rebase --onto`, sin arrastrar los commits de `feat/auth`:

```shell
# Topology: main -> A -> B (feat/auth) -> C -> D (feat/profile)
# Move only commits after feat/auth (C and D) directly onto main
git rebase --onto main feat/auth feat/profile
```

Y con **ramas apiladas** (`main → feat/api → feat/ui`), rebasar la rama superior actualizando también la inferior en un solo paso:

```shell
git fetch origin
git switch feat/ui
git rebase --update-refs origin/main
```

## Buenas prácticas

- **La Regla de Oro del rebase**: nunca hagas `rebase` sobre commits que ya existen en una rama compartida (`main`, `develop` o una rama en la que trabaja otra persona). Reescribir hashes públicos obliga a todo el equipo a resolver historial duplicado.
- **Activa `rebase.autoStash = true` y `rebase.updateRefs = true`**: el primero guarda y restaura cambios locales automáticamente durante el rebase; el segundo evita dejar ramas apiladas huérfanas.
- **Squash merge en Pull Requests**: útil cuando la rama tiene commits de exploración (`wip`, ajustes de revisión) y quieres que `main` tenga un único commit limpio por PR. A cambio, pierdes el detalle de commits intermedios al usar `git bisect`.
- Si un rebase se complica demasiado, abórtalo limpiamente con `git rebase --abort`: volverás al estado exacto anterior.

## Errores comunes

```shell
# Bad: rebasing main onto a feature branch rewrites shared history
git switch main
git rebase feat/payments
git push --force origin main

# Good: rebase your feature branch onto origin/main, then merge into main
git switch feat/payments
git fetch origin
git rebase origin/main
```

```shell
# Bad: running plain git pull on a diverged branch creates noisy "Merge branch 'main' into feat" commits
git switch feat/payments
git pull origin main

# Good: rebase onto origin/main (or configure pull.rebase = true)
git fetch origin
git rebase origin/main
```

## Seguridad y rendimiento

- Tras rebasar tu rama propia ya subida a un PR, actualiza el remoto con `git push --force-with-lease --force-if-includes` en lugar de `--force` a ciegas: falla si alguien (o un bot de CI) subió commits que aún no has descargado.
- Un rebase sobre una rama muy larga (decenas de commits que tocan los mismos archivos) puede obligarte a resolver el mismo conflicto varias veces: en esos casos, un `merge` único o habilitar `git rerere` ahorra trabajo y errores.

## Al revisar código de IA

- [ ] ¿La IA sugiere hacer `git rebase` sobre `main` o sobre una rama compartida con el equipo?
- [ ] ¿Recomienda `git push --force` tras un rebase en lugar de `--force-with-lease`?
- [ ] ¿Propone crear un _squash_ sin advertir que destruye commits atómicos útiles para `git bisect` si el PR era grande?
- [ ] ¿Sugiere `git rebase -s recursive` cuando el motor moderno (y único desde Git 2.50) es `ort`?

## Referencias

- [Pro Git: Reorganizar el trabajo realizado (Rebase)](https://git-scm.com/book/es/v2/Ramificaciones-en-Git-Reorganizar-el-trabajo-realizado)
- [Git Docs: git-merge](https://git-scm.com/docs/git-merge)
- [Git Docs: git-rebase](https://git-scm.com/docs/git-rebase)
