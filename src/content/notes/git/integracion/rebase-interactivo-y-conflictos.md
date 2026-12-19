---
title: Rebase interactivo y conflictos
description: Reescribir commits locales con rebase -i y --autosquash, resolver conflictos con zdiff3, automatizar con rerere y copiar commits con cherry-pick.
level: intermedio
tags: [git, rebase, conflicts, zdiff3, rerere, cherry-pick]
updatedOn: 2026-12-18
order: 2
---

## Qué es

El **rebase interactivo** (`git rebase -i`) permite editar, combinar, reordenar o eliminar tus commits locales antes de abrir un Pull Request para contar una historia clara al revisor. Cuando surgen **conflictos** durante un `merge`, `rebase` o `cherry-pick`, herramientas modernas como **`zdiff3`** y **`git rerere`** convierten la resolución en un proceso predecible y sin adivinanzas.

## Cómo funciona

Al ejecutar `git rebase -i origin/main`, Git abre una lista de instrucciones (_todo list_) con cada commit de tu rama. Puedes asignar una acción a cada uno (`pick`, `reword`, `edit`, `squash`, `fixup`, `drop`) y Git los aplica en orden.

Si dos cambios tocan las mismas líneas, Git se detiene y escribe marcadores en el archivo. Con **`merge.conflictStyle = zdiff3`**, además de tus cambios y los entrantes, Git incluye el **ancestro común (`|||||||`)** y saca fuera del bloque las líneas idénticas que ambos lados compartían:

```mermaid
flowchart TD
  A["Conflicto detectado<br/>(merge / rebase / cherry-pick)"] --> B["Leer bloque zdiff3<br/>ours · base · theirs"]
  B --> C["Editar archivo y probar<br/>(tests / build)"]
  C --> D["git add &lt;archivo&gt;"]
  D --> E["git rebase --continue<br/>(o git merge --continue)"]:::ok
  A -- "Demasiado complejo / error" --> F["git rebase --abort"]:::err
```

Si tienes **`rerere.enabled = true`** (_Reuse Recorded Resolution_), Git guarda la huella del conflicto y tu solución en `.git/rr-cache/`. Si ese mismo conflicto vuelve a aparecer más adelante (por ejemplo, al volver a rebasar), Git reaplica tu solución automáticamente.

## Uso correcto

Flujo con `--fixup` y `--autosquash` para corregir un commit anterior sin perder tiempo ordenando manualmente el rebase interactivo:

```shell
# View your branch commits to pick the target commit hash
git log --oneline origin/main..HEAD

# Stage a small fix and attach it automatically to commit 8f3a1c2
git add src/lib/rate-limit.ts
git commit --fixup 8f3a1c2

# Fold all fixup! commits into their targets cleanly before opening the PR
git rebase -i --autosquash origin/main
```

Activar `zdiff3` y `rerere` de forma global:

```shell
git config --global merge.conflictStyle zdiff3
git config --global rerere.enabled true
git config --global rerere.autoUpdate true
```

## Ejemplo real

Anatomía de un conflicto real mostrado con `zdiff3`. Ver el bloque base (`|||||||`) te permite saber qué existía antes y evitar borrar accidentalmente el cambio de tu compañero:

```ts
<<<<<<< HEAD
const timeoutMs = 15_000; // raised for slow payment webhooks
||||||| parent of 9c2e4b1 (feat: add retry backoff)
const timeoutMs = 5_000;
=======
const timeoutMs = 5_000;
const maxRetries = 3;
>>>>>>> 9c2e4b1 (feat: add retry backoff)
```

Sin `zdiff3` no sabrías si `5_000` era el valor original o un cambio intencional del otro commit. Viendo la base queda claro que el resultado correcto combina ambos cambios (`timeoutMs = 15_000` y `maxRetries = 3`).

Para aplicar un único bugfix urgente de `main` en una rama de soporte sin traer el resto de commits, usa **`git cherry-pick -x`** (añade la referencia al hash original en el mensaje):

```shell
git switch release/2.0
git cherry-pick -x 4d9e2a1
```

## Buenas prácticas

- **Entiende qué significa `ours` y `theirs` según el comando**: en `git merge`, `ours` es tu rama actual y `theirs` la que traes. En **`git rebase` se invierten**: `HEAD` (`ours`) es la rama base (`origin/main`) y `theirs` es el commit tuyo que Git está reaplicando.
- **No uses `git commit` dentro de un rebase pausado**: tras resolver el conflicto, haz `git add <archivo>` y continúa con `git rebase --continue` (usa `git merge --continue` para merges).
- **Ejecuta tests en cada paso crítico** con `git rebase -x "pnpm test" origin/main`: Git corre el comando tras cada commit y se detiene automáticamente si alguno rompe la suite.
- **Usa `cherry-pick` con moderación**: como crea un commit con otro hash, duplicar muchos commits entre ramas dificulta futuras fusiones. Úsalo para hotfixes puntuales hacia ramas de release.

## Errores comunes

```shell
# Bad: resolving conflicts blindly with --theirs or --ours without reading what gets discarded
git checkout --theirs src/routes/api.ts
git add src/routes/api.ts

# Good: inspect the 3-way conflict with zdiff3, merge both intentions, and verify with diff
git diff --check
git add src/routes/api.ts
git rebase --continue
```

```shell
# Bad: leaving conflict markers (<<<<<<<) committed inside a file
git add .
git rebase --continue

# Good: check for leftover conflict markers and whitespace issues before continuing
git diff --check
```

## Seguridad y rendimiento

- `git diff --check` devuelve código de salida distinto de cero si detecta marcadores de conflicto sin resolver (`<<<<<<<`, `=======`, `>>>>>>>`) o espacios sobrantes: úsalo antes de continuar un rebase o como chequeo en CI.
- Si `git rerere` grabó una resolución equivocada, bórrala con `git rerere forget <archivo>` para evitar que se vuelva a aplicar automáticamente.

## Al revisar código de IA

- [ ] ¿La IA confunde `ours` y `theirs` al explicar o resolver un conflicto durante un `rebase`?
- [ ] ¿Sugiere `git commit -m "..."` en medio de un rebase pausado en lugar de `git rebase --continue`?
- [ ] ¿Resuelve un conflicto descartando todo un bloque con `--ours`/`--theirs` sin comprobar si se pierden cambios de seguridad o validación del otro lado?
- [ ] ¿Quedaron marcadores `<<<<<<<` o código duplicado tras una resolución asistida por IA?

## Referencias

- [Git Docs: git-rebase (Interactive mode)](https://git-scm.com/docs/git-rebase#_interactive_mode)
- [Git Docs: git-rerere](https://git-scm.com/docs/git-rerere)
- [Git Docs: git-cherry-pick](https://git-scm.com/docs/git-cherry-pick)
- [Pro Git: Reescribiendo la Historia](https://git-scm.com/book/es/v2/Herramientas-de-Git-Reescribiendo-la-Historia)
