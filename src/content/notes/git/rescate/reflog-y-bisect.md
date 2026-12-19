---
title: Rescate con reflog y depuración con bisect
description: Recuperar commits, ramas borradas o rebases fallidos con git reflog y aislar regresiones en O(log n) con git bisect y git bisect run.
level: intermedio
tags: [git, reflog, bisect, recovery, debugging]
updatedOn: 2026-12-18
order: 3
---

## Qué es

**`git reflog`** es el diario local de cada posición por la que pasó `HEAD` o cualquier rama: tu red de seguridad para rescatar trabajo tras un `reset --hard`, un rebase fallido o una rama borrada por error. **`git bisect`** aplica búsqueda binaria sobre el historial para encontrar en pocos pasos el commit exacto que introdujo un bug o regresión.

## Cómo funciona

Mientras un commit exista en `.git/objects` (por defecto Git retiene entradas alcanzables 90 días y no alcanzables 30 días antes de que `git gc` las purgue), `git reflog` guarda su hash con un índice relativo (`HEAD@{0}`, `HEAD@{1}`, `HEAD@{2}`...). Solo es **local** a tu máquina y nunca se sube al remoto.

Por su parte, `git bisect` parte de dos extremos —un commit roto (`bad`) y uno antiguo que funcionaba (`good`)— y divide el rango por la mitad en cada iteración: sobre **1.000 commits**, identifica el culpable en como máximo **10 pruebas** (`O(log n)`).

```mermaid
flowchart TD
  A["Regresión detectada<br/>bad = HEAD · good = v1.2.0"] --> B["git bisect elige el commit medio"]
  B --> C{"¿Pasa el test<br/>o reproducción?"}
  C -- "Sí (git bisect good)" --> D["Descarta la mitad antigua"]:::ok
  C -- "No (git bisect bad)" --> E["Descarta la mitad reciente"]:::err
  D --> F{"¿Queda 1 commit?"}
  E --> F
  F -- "No" --> B
  F -- "Sí" --> G["Commit culpable identificado<br/>→ git bisect reset"]:::info
```

## Uso correcto

Rescatar una rama borrada por error o revertir un `git reset --hard` accidental usando `git reflog`:

```shell
# List recent HEAD movements (commits, resets, rebases, switches)
git reflog -n 15

# Inspect the target state before restoring
git show HEAD@{3} --stat

# Recover by creating a new branch at that exact commit (safest approach)
git switch -c rescue/before-reset HEAD@{3}
```

Aislar una regresión de forma manual con `git bisect`:

```shell
git bisect start
git bisect bad HEAD            # current commit is broken
git bisect good v1.2.0         # known working tag or commit hash

# Repeat after testing each checked-out commit:
git bisect good                # or: git bisect bad
# Use `git bisect skip` if a commit does not compile

# Always return to your original branch when finished
git bisect reset
```

## Ejemplo real

Automatizar completamente la búsqueda con **`git bisect run`**: Git ejecuta un comando o script de test en cada commit intermedio y te entrega el culpable sin intervención humana.

```shell
git bisect start HEAD v1.2.0
git bisect run pnpm test src/lib/pricing.test.ts
# Git reports: "<hash> is the first bad commit"
git bisect reset
```

Si un script personalizado necesita saltar un commit que ni siquiera compila, debe devolver código de salida **`125`** (convención especial de `git bisect run`):

```shell
# Exit codes: 0 = good, 1..127 (except 125) = bad, 125 = skip
git bisect run sh -c 'pnpm build || exit 125; pnpm test -- --run pricing'
```

También puedes ver el reflog de una rama concreta (`git reflog show feat/auth`) o recuperar el estado exacto previo a un `rebase` usando la referencia automática `ORIG_HEAD`:

```shell
# Undo the most recent rebase/merge/reset if nothing else moved ORIG_HEAD
git reset --hard ORIG_HEAD
```

## Buenas prácticas

- **No entres en pánico tras un `reset --hard` o un rebase roto**: si los cambios estaban comiteados, siguen intactos en `.git/objects`. Ejecuta `git reflog` antes de ejecutar nada destructivo o `git gc`.
- **Crea una rama de rescate (`git switch -c rescue HEAD@{n}`)** en lugar de sobreescribir tu rama directamente: te permite comparar ambas versiones con `git diff` antes de decidir.
- **Escribe primero un test mínimo que reproduzca el bug** (fuera del seguimiento de Git o en `/tmp/repro.sh`) y pásalo a `git bisect run`: es más rápido y menos propenso a error humano que probar manualmente.
- **Commits atómicos y compilables multiplican el valor de `bisect`**: si cada commit pasa el build, casi nunca tendrás que usar `git bisect skip`.

## Errores comunes

```shell
# Bad: running git gc --prune=now while trying to "clean up" after an accidental reset
git gc --prune=now

# Good: inspect reflog first and anchor the lost commit with a branch immediately
git reflog -n 20
git switch -c rescue/lost-work HEAD@{4}
```

```shell
# Bad: forgetting to exit bisect leaves you in detached HEAD on an old commit
# (new commits end up detached in the middle of history)
git bisect bad

# Good: always close the session with reset as soon as the culprit is found
git bisect reset
```

## Seguridad y rendimiento

- **Qué NO puede rescatar `git reflog`**: archivos que editaste en el working tree y borraste con `git restore` o `git reset --hard` **sin haberlos comiteado nunca** (salvo si llegaron a pasar por `git add`, en cuyo caso sus blobs sueltos pueden rastrearse con `git fsck --lost-found`).
- Los términos de `bisect` pueden personalizarse (`git bisect start --term-old=fast --term-new=slow`) cuando investigas regresiones de rendimiento o el commit exacto en que se arregló un comportamiento.

## Al revisar código de IA

- [ ] ¿La IA afirma que un commit borrado con `git reset --hard` o `git branch -D` se perdió para siempre sin mencionar `git reflog`?
- [ ] ¿Olvida incluir `git bisect reset` al terminar una sesión de bisect?
- [ ] ¿Sugiere ejecutar `git gc --prune=now` como paso de diagnóstico cuando podría destruir objetos recuperables?
- [ ] ¿Propone recorrer commits manualmente uno por uno en vez de usar `git bisect run` cuando existe un test automatizable?

## Referencias

- [Git Docs: git-reflog](https://git-scm.com/docs/git-reflog)
- [Git Docs: git-bisect](https://git-scm.com/docs/git-bisect)
- [Pro Git: Depuración con Git](https://git-scm.com/book/es/v2/Herramientas-de-Git-Depuraci%C3%B3n-con-Git)
