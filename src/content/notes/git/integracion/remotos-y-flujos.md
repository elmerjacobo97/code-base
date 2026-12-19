---
title: Remotos y flujos de trabajo
description: Fetch frente a pull, ramas de seguimiento, push seguro con --force-with-lease y comparación entre Trunk-Based Development, GitHub Flow y GitFlow.
level: intermedio
tags: [git, remotes, workflows, trunk-based, pull-requests]
updatedOn: 2026-12-18
order: 3
---

## Qué es

Un **remoto** (`origin`, `upstream`) es un repositorio en red con el que sincronizas commits y referencias. Un **flujo de trabajo** (_branching strategy_) define cómo el equipo nombra ramas, integra cambios y libera versiones para reducir conflictos de integración y acelerar despliegues.

## Cómo funciona

Git mantiene copias locales de solo lectura de las ramas remotas llamadas **remote-tracking branches** (`origin/main`). `git fetch` solo actualiza esas referencias locales sin tocar tu trabajo; `git pull` ejecuta `git fetch` seguido de `git merge` (o `git rebase` si está configurado).

```mermaid
flowchart TD
  R["Remoto (origin/main en servidor)"] -- "git fetch --prune" --> RT["Remote-tracking local<br/>refs/remotes/origin/main"]:::info
  RT -- "git merge --ff-only / rebase" --> L["Rama local<br/>refs/heads/main"]:::ok
  L -- "git push" --> R
```

Los tres flujos más comunes en equipos de software se diferencian por la vida útil de las ramas:

| Flujo                       | Ramas principales                                         | Cuándo encaja                                                                                 |
| --------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Trunk-Based Development** | Solo `main` + ramas efímeras (< 1-2 días) + feature flags | Despliegue continuo (CD), apps web/SaaS, equipos que priorizan feedback rápido                |
| **GitHub Flow**             | `main` siempre desplegable + ramas de feature vía PR      | La mayoría de proyectos web y equipos pequeños o medianos                                     |
| **GitFlow**                 | `main`, `develop`, `release/*`, `hotfix/*`                | Software con múltiples versiones en mantenimiento simultáneo (apps móviles, SDKs, on-premise) |

## Uso correcto

Sincronización predecible sin crear commits de fusión accidentales:

```shell
# Download remote updates and delete stale remote-tracking branches
git fetch --prune origin

# Update local main only if it can fast-forward cleanly
git switch main
git pull --ff-only origin main

# Push a new local branch and set upstream tracking
git switch -c feat/webhook-retries
git push -u origin feat/webhook-retries
```

Tras rebasar tu propia rama de PR, empuja con doble protección:

```shell
# Fails if the remote moved since your last fetch OR if remote commits aren't in your reflog
git push --force-with-lease --force-if-includes origin feat/webhook-retries
```

## Ejemplo real

Colaborar en un repositorio _forkeado_ (open source o multiproyecto) sincronizando `upstream` (repo original) y `origin` (tu fork):

```shell
# Register the original repository once
git remote add upstream https://github.com/org/project.git
git remote -v

# Keep your fork's main aligned with upstream
git fetch --prune upstream
git switch main
git merge --ff-only upstream/main
git push origin main

# Start your PR branch from the updated main
git switch -c fix/aria-label-modal
```

## Buenas prácticas

- **Prefiere ramas cortas y PRs pequeños** (< 300-400 líneas de cambio lógico): se revisan mejor, tienen menos conflictos y reducen el riesgo por despliegue.
- **Usa `git fetch --prune` (o `fetch.prune = true`)**: elimina referencias locales a ramas ya borradas en el servidor tras fusionar PRs.
- **Nunca uses `git push --force` a secas**: usa siempre `--force-with-lease` combinado con `--force-if-includes` (puedes fijar `push.useForceIfIncludes = true` en tu configuración global).
- **Activa `push.autoSetupRemote = true`**: evita tener que recordar `-u origin <rama>` en el primer `git push` de cada rama nueva.
- **No uses GitFlow por inercia en un SaaS con despliegue continuo**: mantener `develop` y `main` separados añade fricción, merges repetitivos y retrasa la entrega de valor sin aportar beneficio cuando solo existe una versión en producción.

## Errores comunes

```shell
# Bad: blind force push overwrites commits pushed by a teammate or CI bot
git push --force origin feat/checkout

# Good: refuse the push if the remote branch changed unexpectedly
git push --force-with-lease --force-if-includes origin feat/checkout
```

```shell
# Bad: working for 3 weeks on a long-lived branch without syncing main
git switch -c feat/redesign
# ...40 commits later: massive merge conflicts...

# Good: keep branches short, use feature flags for unfinished UI, and sync daily
git fetch origin
git rebase origin/main
```

## Seguridad y rendimiento

- **Protección de ramas (`main`, `release/*`)**: exige Pull Request aprobado, checks de CI en verde y bloquea `force push` y borrado desde la configuración del repositorio remoto.
- **Por qué `--force-with-lease` solo no siempre basta**: si un editor o plugin ejecuta `git fetch` en segundo plano automáticamente, actualiza `origin/<rama>` sin que tú hayas integrado esos commits. Añadir `--force-if-includes` cierra ese hueco verificando que el commit remoto pasó realmente por tu historial local (`reflog`).
- Revisa siempre `git remote -v` antes de hacer `push` en proyectos con múltiples remotos (`origin`, `upstream`, `staging`) para no publicar código privado en el remoto equivocado.

## Al revisar código de IA

- [ ] ¿La IA propone `git push -f` o `git push --force` en lugar de `--force-with-lease`?
- [ ] ¿Recomienda GitFlow complejo (`develop` + `release` + `hotfix`) para una aplicación web con un único entorno de producción?
- [ ] ¿Sugiere `git pull` directo sobre una rama sucia sin revisar `git status` ni usar `--ff-only` o `--rebase`?
- [ ] ¿Olvida `--prune` al sincronizar remotos, acumulando docenas de ramas `origin/*` inexistentes?

## Referencias

- [Git Docs: git-push (`--force-with-lease` y `--force-if-includes`)](https://git-scm.com/docs/git-push)
- [Git Docs: git-fetch](https://git-scm.com/docs/git-fetch)
- [Trunk-Based Development](https://trunkbaseddevelopment.com/)
- [GitHub Flow](https://docs.github.com/es/get-started/using-github/github-flow)
